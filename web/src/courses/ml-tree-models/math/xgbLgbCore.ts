/**
 * Module 6 (Sim 6): XGBoost & LightGBM Core Algorithms Engine
 *
 * Implements exact second-order leaf weight / objective / split gain (XGBoost Eq. 5-7),
 * unified Level-wise vs Leaf-wise second-order tree growth with Exact vs Histogram binning,
 * Histogram Subtraction acceleration, corrected GOSS variance gain estimation,
 * and corrected EFB greedy bundling (Alg. 3) + invertible bin-offset merging (Alg. 4).
 *
 * Zero React/DOM dependencies; deterministic via ./prng.
 */

import { createRng, mean } from './prng';

// ---------------------------------------------------------------------------
// 1. XGBoost Second-Order Leaf Weight, Objective & Split Gain
// ---------------------------------------------------------------------------

/**
 * Exact XGBoost optimal leaf weight: w* = -G / (H + lambda)
 * Requires local convexity H + lambda > 0.
 */
export function computeLeafWeight(G: number, H: number, lambda = 0): number {
  const denom = H + lambda;
  if (!Number.isFinite(denom) || denom <= 1e-15) return 0;
  return -G / denom;
}

/**
 * Exact XGBoost single-leaf second-order objective contribution:
 *   Obj(G, H, lambda, gamma) = -0.5 * G^2 / (H + lambda) + gamma
 *
 * When gamma = 0 (default):
 *   Gain === computeLeafObj(G, H, lambda)
 *            - (computeLeafObj(GL, HL, lambda) + computeLeafObj(GR, HR, lambda))
 *            - gamma
 * When gamma is passed to computeLeafObj for parent and both children:
 *   Gain === computeLeafObj(G, H, lambda, gamma)
 *            - (computeLeafObj(GL, HL, lambda, gamma) + computeLeafObj(GR, HR, lambda, gamma))
 */
export function computeLeafObj(
  G: number,
  H: number,
  lambda = 0,
  gamma = 0,
): number {
  const denom = H + lambda;
  if (!Number.isFinite(denom) || denom <= 1e-15) return gamma;
  return -0.5 * ((G * G) / denom) + gamma;
}

/**
 * Total tree second-order objective across all current leaves:
 *   Obj(q) = -0.5 * sum_j (G_j^2 / (H_j + lambda)) + gamma * T
 */
export function computeTreeObj(
  leaves: readonly { sumG: number; sumH: number }[],
  lambda = 0,
  gamma = 0,
): number {
  let total = 0;
  for (let i = 0; i < leaves.length; i++) {
    total += computeLeafObj(leaves[i].sumG, leaves[i].sumH, lambda, gamma);
  }
  return total;
}

/**
 * Exact XGBoost split gain (Eq. 7):
 *   Gain = 0.5 * [ GL^2/(HL+lambda) + GR^2/(HR+lambda) - (GL+GR)^2/(HL+HR+lambda) ] - gamma
 */
export function computeSplitGain(
  GL: number,
  HL: number,
  GR: number,
  HR: number,
  lambda = 0,
  gamma = 0,
): number {
  const GP = GL + GR;
  const HP = HL + HR;
  const objP = computeLeafObj(GP, HP, lambda, 0);
  const objL = computeLeafObj(GL, HL, lambda, 0);
  const objR = computeLeafObj(GR, HR, lambda, 0);
  return objP - (objL + objR) - gamma;
}

// ---------------------------------------------------------------------------
// 2. Histogram Binning & Histogram Subtraction Acceleration
// ---------------------------------------------------------------------------

export interface FeatureBinning {
  numBins: number;
  /** Length numBins - 1; bin b contains values <= edges[b] and > edges[b-1] */
  edges: number[];
  /** Per-sample discrete bin index in [0, numBins - 1] */
  binIds: Int32Array;
}

export interface HistogramBin {
  binIndex: number;
  sumG: number;
  sumH: number;
  count: number;
  /** Upper split threshold for this bin (NaN / Infinity for the rightmost bin) */
  upperEdge: number;
}

export interface HistogramSubtractionResult {
  leftHist: HistogramBin[];
  rightHist: HistogramBin[];
  smallSide: 'left' | 'right';
  samplesScanned: number;
  samplesSaved: number;
  totalParentSamples: number;
  speedupRatio: number;
}

/**
 * Discretize a continuous feature into at most `maxBins` ordered bins.
 * Split thresholds are placed at midpoints between adjacent distinct values
 * so bin-based routing (`binId <= b`) and raw threshold routing (`x <= edges[b]`)
 * are 100% consistent.
 */
export function quantizeFeature(
  values: readonly number[],
  maxBins = 255,
): FeatureBinning {
  const n = values.length;
  const clampedMaxBins = Math.max(2, Math.floor(maxBins));
  const binIds = new Int32Array(n);
  if (n === 0) {
    return { numBins: 1, edges: [], binIds };
  }

  const sorted = values.slice().sort((a, b) => a - b);
  const unique: number[] = [sorted[0]];
  for (let i = 1; i < n; i++) {
    if (sorted[i] > unique[unique.length - 1]) {
      unique.push(sorted[i]);
    }
  }

  if (unique.length <= 1) {
    return { numBins: 1, edges: [], binIds };
  }

  const edges: number[] = [];
  if (unique.length <= clampedMaxBins) {
    for (let i = 0; i < unique.length - 1; i++) {
      edges.push(0.5 * (unique[i] + unique[i + 1]));
    }
  } else {
    // Quantile-based edges over the sorted sample distribution, deduplicated
    for (let b = 1; b < clampedMaxBins; b++) {
      const idx = Math.floor((b * n) / clampedMaxBins);
      const clampedIdx = Math.max(1, Math.min(n - 1, idx));
      // Find nearest distinct boundary around clampedIdx
      let lo = clampedIdx - 1;
      let hi = clampedIdx;
      while (hi < n && sorted[hi] === sorted[lo]) {
        hi++;
      }
      if (hi < n) {
        const edge = 0.5 * (sorted[lo] + sorted[hi]);
        if (edges.length === 0 || edge > edges[edges.length - 1]) {
          edges.push(edge);
        }
      }
    }
    if (edges.length === 0) {
      edges.push(0.5 * (unique[0] + unique[unique.length - 1]));
    }
  }

  const numBins = edges.length + 1;
  for (let i = 0; i < n; i++) {
    const v = values[i];
    // Binary search for first edge >= v
    let lo = 0;
    let hi = edges.length;
    while (lo < hi) {
      const mid = (lo + hi) >>> 1;
      if (v <= edges[mid]) {
        hi = mid;
      } else {
        lo = mid + 1;
      }
    }
    binIds[i] = lo;
  }

  return { numBins, edges, binIds };
}

/**
 * Build a gradient/hessian histogram for a subset of sample indices.
 */
export function buildHistogram(
  binIds: ArrayLike<number>,
  g: readonly number[],
  h: readonly number[],
  indices: readonly number[],
  numBins: number,
  edges?: readonly number[],
): HistogramBin[] {
  const hist: HistogramBin[] = Array.from({ length: numBins }, (_, b) => ({
    binIndex: b,
    sumG: 0,
    sumH: 0,
    count: 0,
    upperEdge:
      edges && b < edges.length ? edges[b] : Number.POSITIVE_INFINITY,
  }));

  for (let k = 0; k < indices.length; k++) {
    const idx = indices[k];
    const b = binIds[idx];
    const bucket = hist[b];
    bucket.sumG += g[idx];
    bucket.sumH += h[idx];
    bucket.count += 1;
  }
  return hist;
}

/**
 * Histogram subtraction trick: H_large = H_parent - H_small (O(#bins)).
 */
export function subtractHistograms(
  parent: readonly HistogramBin[],
  smallChild: readonly HistogramBin[],
): HistogramBin[] {
  const numBins = parent.length;
  const out: HistogramBin[] = new Array(numBins);
  for (let b = 0; b < numBins; b++) {
    out[b] = {
      binIndex: parent[b].binIndex,
      sumG: parent[b].sumG - smallChild[b].sumG,
      sumH: parent[b].sumH - smallChild[b].sumH,
      count: parent[b].count - smallChild[b].count,
      upperEdge: parent[b].upperEdge,
    };
  }
  return out;
}

/**
 * Given a parent histogram and child sample index sets, construct ONLY the smaller
 * child's histogram directly and derive the sibling via histogram subtraction.
 */
export function deriveChildHistogramsBySubtraction(
  parentHist: readonly HistogramBin[],
  binIds: ArrayLike<number>,
  g: readonly number[],
  h: readonly number[],
  leftIndices: readonly number[],
  rightIndices: readonly number[],
  edges?: readonly number[],
): HistogramSubtractionResult {
  const numBins = parentHist.length;
  const totalParentSamples = leftIndices.length + rightIndices.length;
  const smallIsLeft = leftIndices.length <= rightIndices.length;
  const smallIndices = smallIsLeft ? leftIndices : rightIndices;
  const largeIndices = smallIsLeft ? rightIndices : leftIndices;

  const smallHist = buildHistogram(binIds, g, h, smallIndices, numBins, edges);
  const largeHist = subtractHistograms(parentHist, smallHist);

  const samplesScanned = smallIndices.length;
  const samplesSaved = largeIndices.length;
  const speedupRatio =
    samplesScanned > 0 ? totalParentSamples / samplesScanned : 1;

  return {
    leftHist: smallIsLeft ? smallHist : largeHist,
    rightHist: smallIsLeft ? largeHist : smallHist,
    smallSide: smallIsLeft ? 'left' : 'right',
    samplesScanned,
    samplesSaved,
    totalParentSamples,
    speedupRatio,
  };
}

// ---------------------------------------------------------------------------
// 3. Unified Level-wise vs Leaf-wise Second-Order Tree Builder
// ---------------------------------------------------------------------------

export type TreeGrowthStrategy = 'level-wise' | 'leaf-wise';
export type SplitBinningMode = 'exact' | 'histogram';

export interface SecondOrderTreeOptions {
  growth: TreeGrowthStrategy;
  binning?: SplitBinningMode;
  maxLeaves?: number;
  /** -1 or <= 0 means unlimited depth */
  maxDepth?: number;
  lambda?: number;
  gamma?: number;
  maxBins?: number;
  minDataInLeaf?: number;
  minSumHessianInLeaf?: number;
}

export interface SecondOrderTreeNode {
  id: number;
  parentId: number | null;
  depth: number;
  isLeaf: boolean;
  sampleCount: number;
  sumG: number;
  sumH: number;
  weight: number;
  /** Single-leaf objective including +gamma */
  leafObj: number;
  splitFeature: number | null;
  splitThreshold: number | null;
  splitGain: number | null;
  leftChildId: number | null;
  rightChildId: number | null;
}

export interface SplitCandidate {
  nodeId: number;
  depth: number;
  feature: number;
  threshold: number;
  gain: number;
  leftCount: number;
  rightCount: number;
}

export interface TreeGrowthStep {
  step: number;
  chosenNodeId: number | null;
  chosenFeature: number | null;
  chosenThreshold: number | null;
  chosenGain: number;
  candidateSplits: SplitCandidate[];
  nodes: SecondOrderTreeNode[];
  leafCount: number;
  maxObservedDepth: number;
  /** Total objective sum(-0.5 * G^2/(H+lambda)) + gamma * leafCount */
  totalObj: number;
  /** Pure second-order structure score sum(-0.5 * G^2/(H+lambda)) without gamma */
  totalStructureObj: number;
  /** Cumulative sample-feature histogram builds performed (using subtraction) */
  histogramSampleScans: number;
  /** Cumulative sample-feature scans without subtraction (or exact scans) */
  naiveSampleScans: number;
}

export interface SecondOrderTreeResult {
  growth: TreeGrowthStrategy;
  binning: SplitBinningMode;
  nodes: SecondOrderTreeNode[];
  steps: TreeGrowthStep[];
  finalLeafCount: number;
  maxObservedDepth: number;
  finalObj: number;
  finalStructureObj: number;
  basePrediction: number;
}

interface InternalNodeState {
  node: SecondOrderTreeNode;
  indices: number[];
  /** Per-feature histograms cached for histogram mode */
  histograms: HistogramBin[][] | null;
  bestCandidate: SplitCandidate | null;
}

function findBestSplitExact(
  nodeId: number,
  depth: number,
  indices: readonly number[],
  sumG: number,
  sumH: number,
  X: readonly (readonly number[])[],
  g: readonly number[],
  h: readonly number[],
  nFeatures: number,
  lambda: number,
  gamma: number,
  minDataInLeaf: number,
  minSumHessianInLeaf: number,
): SplitCandidate | null {
  const m = indices.length;
  if (m < 2 * minDataInLeaf) return null;

  let best: SplitCandidate | null = null;
  const order = indices.slice();

  for (let f = 0; f < nFeatures; f++) {
    order.sort((a, b) => X[a][f] - X[b][f]);
    let GL = 0;
    let HL = 0;
    for (let i = 0; i < m - 1; i++) {
      const idx = order[i];
      GL += g[idx];
      HL += h[idx];
      const leftCount = i + 1;
      const rightCount = m - leftCount;
      const nextIdx = order[i + 1];
      if (X[idx][f] === X[nextIdx][f]) continue;
      if (leftCount < minDataInLeaf || rightCount < minDataInLeaf) continue;

      const GR = sumG - GL;
      const HR = sumH - HL;
      if (HL < minSumHessianInLeaf || HR < minSumHessianInLeaf) continue;

      const gain = computeSplitGain(GL, HL, GR, HR, lambda, gamma);
      if (gain > 1e-12 && (best === null || gain > best.gain + 1e-15)) {
        best = {
          nodeId,
          depth,
          feature: f,
          threshold: 0.5 * (X[idx][f] + X[nextIdx][f]),
          gain,
          leftCount,
          rightCount,
        };
      }
    }
  }
  return best;
}

function findBestSplitFromHistograms(
  nodeId: number,
  depth: number,
  histograms: readonly (readonly HistogramBin[])[],
  sumG: number,
  sumH: number,
  totalCount: number,
  lambda: number,
  gamma: number,
  minDataInLeaf: number,
  minSumHessianInLeaf: number,
): SplitCandidate | null {
  if (totalCount < 2 * minDataInLeaf) return null;

  let best: SplitCandidate | null = null;
  for (let f = 0; f < histograms.length; f++) {
    const hist = histograms[f];
    let GL = 0;
    let HL = 0;
    let leftCount = 0;
    for (let b = 0; b < hist.length - 1; b++) {
      GL += hist[b].sumG;
      HL += hist[b].sumH;
      leftCount += hist[b].count;
      const rightCount = totalCount - leftCount;
      if (leftCount < minDataInLeaf || rightCount < minDataInLeaf) continue;
      const GR = sumG - GL;
      const HR = sumH - HL;
      if (HL < minSumHessianInLeaf || HR < minSumHessianInLeaf) continue;

      const gain = computeSplitGain(GL, HL, GR, HR, lambda, gamma);
      if (gain > 1e-12 && (best === null || gain > best.gain + 1e-15)) {
        best = {
          nodeId,
          depth,
          feature: f,
          threshold: hist[b].upperEdge,
          gain,
          leftCount,
          rightCount,
        };
      }
    }
  }
  return best;
}

/**
 * Build a single second-order boosted tree using either Level-wise or Leaf-wise
 * growth and either Exact or Histogram (+ Subtraction) split finding.
 * Records every split step for step-by-step interactive UI animation.
 */
export function buildSecondOrderTree(
  X: readonly (readonly number[])[],
  g: readonly number[],
  h: readonly number[],
  options: SecondOrderTreeOptions,
  basePrediction = 0,
): SecondOrderTreeResult {
  const n = X.length;
  const nFeatures = n > 0 ? X[0].length : 0;
  const growth = options.growth;
  const binning: SplitBinningMode = options.binning ?? 'exact';
  const maxLeaves = Math.max(1, Math.floor(options.maxLeaves ?? 8));
  const maxDepth = options.maxDepth ?? -1;
  const lambda = Math.max(0, options.lambda ?? 1.0);
  const gamma = Math.max(0, options.gamma ?? 0.0);
  const maxBins = Math.max(2, Math.floor(options.maxBins ?? 32));
  const minDataInLeaf = Math.max(1, Math.floor(options.minDataInLeaf ?? 1));
  const minSumHessianInLeaf = Math.max(0, options.minSumHessianInLeaf ?? 1e-3);

  const binnings: FeatureBinning[] | null =
    binning === 'histogram'
      ? Array.from({ length: nFeatures }, (_, f) =>
          quantizeFeature(
            X.map((row) => row[f]),
            maxBins,
          ),
        )
      : null;

  const allIndices = Array.from({ length: n }, (_, i) => i);
  let rootG = 0;
  let rootH = 0;
  for (let i = 0; i < n; i++) {
    rootG += g[i];
    rootH += h[i];
  }

  let histogramSampleScans = 0;
  let naiveSampleScans = 0;

  const rootHistograms =
    binnings !== null
      ? binnings.map((fb) => {
          histogramSampleScans += n;
          naiveSampleScans += n;
          return buildHistogram(fb.binIds, g, h, allIndices, fb.numBins, fb.edges);
        })
      : null;

  if (binning === 'exact') {
    naiveSampleScans += n * nFeatures;
  }

  const canSplitDepth = (depth: number): boolean =>
    maxDepth <= 0 || depth < maxDepth;

  const computeCandidateForNode = (
    nodeId: number,
    depth: number,
    indices: readonly number[],
    sumG: number,
    sumH: number,
    histograms: HistogramBin[][] | null,
  ): SplitCandidate | null => {
    if (!canSplitDepth(depth)) return null;
    if (binning === 'histogram' && histograms !== null) {
      return findBestSplitFromHistograms(
        nodeId,
        depth,
        histograms,
        sumG,
        sumH,
        indices.length,
        lambda,
        gamma,
        minDataInLeaf,
        minSumHessianInLeaf,
      );
    }
    return findBestSplitExact(
      nodeId,
      depth,
      indices,
      sumG,
      sumH,
      X,
      g,
      h,
      nFeatures,
      lambda,
      gamma,
      minDataInLeaf,
      minSumHessianInLeaf,
    );
  };

  const rootNode: SecondOrderTreeNode = {
    id: 0,
    parentId: null,
    depth: 0,
    isLeaf: true,
    sampleCount: n,
    sumG: rootG,
    sumH: rootH,
    weight: computeLeafWeight(rootG, rootH, lambda),
    leafObj: computeLeafObj(rootG, rootH, lambda, gamma),
    splitFeature: null,
    splitThreshold: null,
    splitGain: null,
    leftChildId: null,
    rightChildId: null,
  };

  const states: InternalNodeState[] = [
    {
      node: rootNode,
      indices: allIndices,
      histograms: rootHistograms,
      bestCandidate: computeCandidateForNode(
        0,
        0,
        allIndices,
        rootG,
        rootH,
        rootHistograms,
      ),
    },
  ];

  const snapshotNodes = (): SecondOrderTreeNode[] =>
    states.map((st) => ({ ...st.node }));

  const summarizeTree = (): {
    leafCount: number;
    maxObservedDepth: number;
    totalObj: number;
    totalStructureObj: number;
  } => {
    let leafCount = 0;
    let maxObsDepth = 0;
    let totalObj = 0;
    let totalStructureObj = 0;
    for (let i = 0; i < states.length; i++) {
      const nd = states[i].node;
      if (nd.depth > maxObsDepth) maxObsDepth = nd.depth;
      if (nd.isLeaf) {
        leafCount++;
        totalObj += nd.leafObj;
        totalStructureObj += computeLeafObj(nd.sumG, nd.sumH, lambda, 0);
      }
    }
    return { leafCount, maxObservedDepth: maxObsDepth, totalObj, totalStructureObj };
  };

  const getCandidates = (): SplitCandidate[] => {
    const cands: SplitCandidate[] = [];
    for (let i = 0; i < states.length; i++) {
      if (states[i].node.isLeaf && states[i].bestCandidate !== null) {
        cands.push({ ...states[i].bestCandidate! });
      }
    }
    return cands;
  };

  const steps: TreeGrowthStep[] = [];
  const initSummary = summarizeTree();
  steps.push({
    step: 0,
    chosenNodeId: null,
    chosenFeature: null,
    chosenThreshold: null,
    chosenGain: 0,
    candidateSplits: getCandidates(),
    nodes: snapshotNodes(),
    leafCount: initSummary.leafCount,
    maxObservedDepth: initSummary.maxObservedDepth,
    totalObj: initSummary.totalObj,
    totalStructureObj: initSummary.totalStructureObj,
    histogramSampleScans,
    naiveSampleScans,
  });

  let leafCount = 1;
  let stepNum = 0;

  while (leafCount < maxLeaves) {
    const candidates = getCandidates();
    if (candidates.length === 0) break;

    // Choose which leaf to split next according to growth strategy
    let chosen: SplitCandidate;
    if (growth === 'leaf-wise') {
      chosen = candidates[0];
      for (let i = 1; i < candidates.length; i++) {
        if (
          candidates[i].gain > chosen.gain + 1e-15 ||
          (Math.abs(candidates[i].gain - chosen.gain) <= 1e-15 &&
            candidates[i].nodeId < chosen.nodeId)
        ) {
          chosen = candidates[i];
        }
      }
    } else {
      // Level-wise: always split lowest depth first; tie-break by nodeId (BFS order)
      chosen = candidates[0];
      for (let i = 1; i < candidates.length; i++) {
        if (
          candidates[i].depth < chosen.depth ||
          (candidates[i].depth === chosen.depth &&
            candidates[i].nodeId < chosen.nodeId)
        ) {
          chosen = candidates[i];
        }
      }
    }

    const parentState = states[chosen.nodeId];
    const leftIndices: number[] = [];
    const rightIndices: number[] = [];
    let GL = 0;
    let HL = 0;
    let GR = 0;
    let HR = 0;

    for (let i = 0; i < parentState.indices.length; i++) {
      const idx = parentState.indices[i];
      if (X[idx][chosen.feature] <= chosen.threshold) {
        leftIndices.push(idx);
        GL += g[idx];
        HL += h[idx];
      } else {
        rightIndices.push(idx);
        GR += g[idx];
        HR += h[idx];
      }
    }

    const leftId = states.length;
    const rightId = states.length + 1;
    const childDepth = parentState.node.depth + 1;

    parentState.node.isLeaf = false;
    parentState.node.splitFeature = chosen.feature;
    parentState.node.splitThreshold = chosen.threshold;
    parentState.node.splitGain = chosen.gain;
    parentState.node.leftChildId = leftId;
    parentState.node.rightChildId = rightId;
    parentState.bestCandidate = null;

    let leftHistograms: HistogramBin[][] | null = null;
    let rightHistograms: HistogramBin[][] | null = null;

    if (binnings !== null && parentState.histograms !== null) {
      leftHistograms = new Array(nFeatures);
      rightHistograms = new Array(nFeatures);
      for (let f = 0; f < nFeatures; f++) {
        const sub = deriveChildHistogramsBySubtraction(
          parentState.histograms[f],
          binnings[f].binIds,
          g,
          h,
          leftIndices,
          rightIndices,
          binnings[f].edges,
        );
        leftHistograms[f] = sub.leftHist;
        rightHistograms[f] = sub.rightHist;
        histogramSampleScans += sub.samplesScanned;
        naiveSampleScans += leftIndices.length + rightIndices.length;
      }
    } else {
      naiveSampleScans += (leftIndices.length + rightIndices.length) * nFeatures;
    }

    const leftNode: SecondOrderTreeNode = {
      id: leftId,
      parentId: chosen.nodeId,
      depth: childDepth,
      isLeaf: true,
      sampleCount: leftIndices.length,
      sumG: GL,
      sumH: HL,
      weight: computeLeafWeight(GL, HL, lambda),
      leafObj: computeLeafObj(GL, HL, lambda, gamma),
      splitFeature: null,
      splitThreshold: null,
      splitGain: null,
      leftChildId: null,
      rightChildId: null,
    };

    const rightNode: SecondOrderTreeNode = {
      id: rightId,
      parentId: chosen.nodeId,
      depth: childDepth,
      isLeaf: true,
      sampleCount: rightIndices.length,
      sumG: GR,
      sumH: HR,
      weight: computeLeafWeight(GR, HR, lambda),
      leafObj: computeLeafObj(GR, HR, lambda, gamma),
      splitFeature: null,
      splitThreshold: null,
      splitGain: null,
      leftChildId: null,
      rightChildId: null,
    };

    states.push({
      node: leftNode,
      indices: leftIndices,
      histograms: leftHistograms,
      bestCandidate: computeCandidateForNode(
        leftId,
        childDepth,
        leftIndices,
        GL,
        HL,
        leftHistograms,
      ),
    });

    states.push({
      node: rightNode,
      indices: rightIndices,
      histograms: rightHistograms,
      bestCandidate: computeCandidateForNode(
        rightId,
        childDepth,
        rightIndices,
        GR,
        HR,
        rightHistograms,
      ),
    });

    leafCount += 1;
    stepNum += 1;

    const summary = summarizeTree();
    steps.push({
      step: stepNum,
      chosenNodeId: chosen.nodeId,
      chosenFeature: chosen.feature,
      chosenThreshold: chosen.threshold,
      chosenGain: chosen.gain,
      candidateSplits: candidates,
      nodes: snapshotNodes(),
      leafCount: summary.leafCount,
      maxObservedDepth: summary.maxObservedDepth,
      totalObj: summary.totalObj,
      totalStructureObj: summary.totalStructureObj,
      histogramSampleScans,
      naiveSampleScans,
    });
  }

  const finalSummary = summarizeTree();
  return {
    growth,
    binning,
    nodes: snapshotNodes(),
    steps,
    finalLeafCount: finalSummary.leafCount,
    maxObservedDepth: finalSummary.maxObservedDepth,
    finalObj: finalSummary.totalObj,
    finalStructureObj: finalSummary.totalStructureObj,
    basePrediction,
  };
}

/**
 * Convenience wrapper to build a second-order L2 tree directly from targets y
 * around initial constant prediction F0 = mean(y), where g_i = F0 - y_i, h_i = 1.
 */
export function buildSecondOrderL2Tree(
  X: readonly (readonly number[])[],
  y: readonly number[],
  options: SecondOrderTreeOptions,
): SecondOrderTreeResult {
  const f0 = mean(y);
  const g = y.map((yi) => f0 - yi);
  const h = new Array<number>(y.length).fill(1.0);
  return buildSecondOrderTree(X, g, h, options, f0);
}

/**
 * Predict output for a single sample using a constructed SecondOrderTreeNode array.
 */
export function predictSecondOrderTree(
  nodes: readonly SecondOrderTreeNode[],
  x: readonly number[],
  basePrediction = 0,
): number {
  if (nodes.length === 0) return basePrediction;
  let curr = nodes[0];
  while (!curr.isLeaf && curr.splitFeature !== null && curr.splitThreshold !== null) {
    const goLeft = x[curr.splitFeature] <= curr.splitThreshold;
    const nextId = goLeft ? curr.leftChildId : curr.rightChildId;
    if (nextId === null || nextId < 0 || nextId >= nodes.length) break;
    curr = nodes[nextId];
  }
  return basePrediction + curr.weight;
}

/**
 * Generate an asymmetric 2D dataset where the left half has only mild local variation
 * (small positive split gains) while the right half contains steep multi-level nested
 * steps (large split gains), cleanly contrasting Level-wise (balanced) vs Leaf-wise
 * (focused deep asymmetric branch) tree growth at equal leaf budgets.
 */
export function generateGrowthComparisonDataset(
  n = 160,
  seed = 42,
): { X: number[][]; y: number[] } {
  const rng = createRng(seed);
  const X: number[][] = [];
  const y: number[] = [];
  for (let i = 0; i < n; i++) {
    const x0 = rng.next() * 10;
    const x1 = rng.next() * 10;
    let signal = 0;
    if (x0 < 5.0) {
      // Left half: modest positive-gain local structure (Level-wise spends splits here)
      signal = -8.0 + (x1 < 5.0 ? -3.5 : 3.5) + (x0 < 2.5 ? -2.5 : 2.5);
    } else if (x1 < 5.0) {
      signal = 14.0 + (x0 < 7.5 ? -2.5 : 2.5);
    } else if (x0 < 7.0) {
      signal = 16.0;
    } else if (x0 < 8.2) {
      signal = 38.0;
    } else if (x0 < 9.1) {
      signal = 75.0;
    } else {
      // Deep nested high-gain corner that Leaf-wise drills straight into
      signal = x1 < 7.5 ? 110.0 : 195.0;
    }
    X.push([x0, x1]);
    y.push(signal + 0.35 * rng.normal());
  }
  return { X, y };
}

// ---------------------------------------------------------------------------
// 4. Exact GOSS Variance Gain Estimator (Corrected LightGBM Eq. 1 & Alg. 2)
// ---------------------------------------------------------------------------

export interface GossOptions {
  /** Top large-gradient retention fraction a in (0, 1) */
  topRate: number;
  /** Random small-gradient sampling fraction b in (0, 1 - a] (|B| = floor(b * n)) */
  otherRate: number;
  /** Deterministic RNG seed when sampling B automatically */
  seed?: number;
  /**
   * If true, omit the (1 - a) / b correction factor (uses multiplier 1.0)
   * to demonstrate severe downward bias when forgetting reweighting.
   */
  unweighted?: boolean;
  /**
   * Optional explicit sample indices for subset B (must lie inside A^c),
   * enabling exact analytical verification on balanced draws.
   */
  explicitBIndices?: readonly number[];
}

export interface GossVarianceGainResult {
  exactGain: number;
  gossGain: number;
  unweightedGossGain: number;
  absError: number;
  unweightedAbsError: number;
  /** Magnification factor (1 - a) / b */
  fact: number;
  topIndices: number[];
  sampledSmallIndices: number[];
  nTotal: number;
  nLeft: number;
  nRight: number;
}

/**
 * Exact variance gain V_j(d) for split x_i <= threshold (LightGBM Eq. 1):
 *   V_j(d) = (1/n) * [ (sum_{x_i <= d} g_i)^2 / n_l + (sum_{x_i > d} g_i)^2 / n_r ]
 */
export function computeExactVarianceGain(
  x: readonly number[],
  g: readonly number[],
  threshold: number,
): number {
  const n = x.length;
  if (n === 0) return 0;
  let sumL = 0;
  let sumR = 0;
  let nL = 0;
  let nR = 0;
  for (let i = 0; i < n; i++) {
    if (x[i] <= threshold) {
      sumL += g[i];
      nL++;
    } else {
      sumR += g[i];
      nR++;
    }
  }
  if (nL === 0 || nR === 0) return 0;
  return ((sumL * sumL) / nL + (sumR * sumR) / nR) / n;
}

/**
 * Exact corrected GOSS variance gain estimator:
 *   |A| = floor(a * n), |B| = floor(b * n) drawn uniformly without replacement from A^c,
 *   fact = (1 - a) / b  (requires a + b <= 1, b > 0).
 *
 * Returns both properly reweighted GOSS gain and unweighted (fact = 1) gain for comparison.
 */
export function computeGossVarianceGain(
  x: readonly number[],
  g: readonly number[],
  threshold: number,
  options: GossOptions,
): GossVarianceGainResult {
  const n = x.length;
  const a = options.topRate;
  const b = options.otherRate;
  if (a < 0 || b <= 0 || a + b > 1 + 1e-12) {
    throw new Error(
      `Invalid GOSS rates: require a >= 0, b > 0, and a + b <= 1 (got a=${a}, b=${b})`,
    );
  }

  let nL = 0;
  let nR = 0;
  for (let i = 0; i < n; i++) {
    if (x[i] <= threshold) nL++;
    else nR++;
  }
  const exactGain = computeExactVarianceGain(x, g, threshold);

  // Sort indices by descending |g_i| (stable tie-break by original index)
  const sortedByAbsG = Array.from({ length: n }, (_, i) => i).sort((i, j) => {
    const diff = Math.abs(g[j]) - Math.abs(g[i]);
    return diff !== 0 ? diff : i - j;
  });

  const topN = Math.floor(a * n);
  const randN = Math.floor(b * n);
  const topIndices = sortedByAbsG.slice(0, topN);
  const smallPool = sortedByAbsG.slice(topN);

  let sampledSmallIndices: number[];
  if (options.explicitBIndices !== undefined) {
    sampledSmallIndices = options.explicitBIndices.slice();
  } else {
    const rng = createRng(options.seed ?? 42);
    const drawCount = Math.min(randN, smallPool.length);
    const picked = rng.sampleWithoutReplacement(smallPool.length, drawCount);
    sampledSmallIndices = picked.map((pIdx) => smallPool[pIdx]);
  }

  const fact = (1 - a) / b;

  let sumAL = 0;
  let sumAR = 0;
  for (let i = 0; i < topIndices.length; i++) {
    const idx = topIndices[i];
    if (x[idx] <= threshold) sumAL += g[idx];
    else sumAR += g[idx];
  }

  let sumBL = 0;
  let sumBR = 0;
  for (let i = 0; i < sampledSmallIndices.length; i++) {
    const idx = sampledSmallIndices[i];
    if (x[idx] <= threshold) sumBL += g[idx];
    else sumBR += g[idx];
  }

  const evalWithMultiplier = (mult: number): number => {
    if (nL === 0 || nR === 0 || n === 0) return 0;
    const estL = sumAL + mult * sumBL;
    const estR = sumAR + mult * sumBR;
    return ((estL * estL) / nL + (estR * estR) / nR) / n;
  };

  const weightedGain = evalWithMultiplier(fact);
  const unweightedGain = evalWithMultiplier(1.0);
  const reportedGain = options.unweighted ? unweightedGain : weightedGain;

  return {
    exactGain,
    gossGain: reportedGain,
    unweightedGossGain: unweightedGain,
    absError: Math.abs(reportedGain - exactGain),
    unweightedAbsError: Math.abs(unweightedGain - exactGain),
    fact,
    topIndices,
    sampledSmallIndices,
    nTotal: n,
    nLeft: nL,
    nRight: nR,
  };
}

// ---------------------------------------------------------------------------
// 5. EFB Greedy Bundling (Corrected Alg. 3) & Bin-Offset Merging (Alg. 4)
// ---------------------------------------------------------------------------

export interface EfbBundle {
  bundleId: number;
  featureIndices: number[];
  /** Accumulated conflict count within this bundle */
  conflictCount: number;
  /** Bin offsets for each feature in featureIndices; length === featureIndices.length + 1 */
  binRanges: number[];
  /** Total merged bin width across features in this bundle */
  totalBins: number;
  /** Merged single-column integer bin values (length n) */
  mergedValues: number[];
  /** Number of rows where >= 2 features in this bundle were simultaneously non-zero */
  conflictRows: number;
}

export interface EfbResult {
  originalFeatureCount: number;
  bundleCount: number;
  compressionRatio: number;
  maxConflictCount: number;
  searchOrder: number[];
  bundles: EfbBundle[];
  /** Pairwise conflict count matrix (p x p) */
  conflictMatrix: number[][];
}

export interface DecodedEfbEntry {
  /** Index of active original feature (null if merged value === 0, meaning all zero) */
  featureIndex: number | null;
  /** Original non-zero bin value (0 if all features are zero) */
  originalValue: number;
}

/**
 * EFB Greedy Bundling (LightGBM Alg. 3, corrected to use `bundlesConflict[j]`
 * and sorted by descending non-zero count) + Bin-Offset Merging (Alg. 4).
 *
 * Each feature `f` is assumed to hold integer bin values in `[0, featureBinCounts[f] - 1]`,
 * where `0` is the default/sparse value.
 */
export function runEfbBundling(
  matrix: readonly (readonly number[])[],
  featureBinCounts: readonly number[],
  maxConflictCount = 0,
): EfbResult {
  const n = matrix.length;
  const p = featureBinCounts.length;
  const K = Math.max(0, Math.floor(maxConflictCount));

  // Count non-zeros per feature and pairwise conflict matrix
  const nonzeroCounts = new Array<number>(p).fill(0);
  const conflictMatrix: number[][] = Array.from({ length: p }, () =>
    new Array<number>(p).fill(0),
  );

  for (let i = 0; i < n; i++) {
    const row = matrix[i];
    const active: number[] = [];
    for (let f = 0; f < p; f++) {
      if (row[f] !== 0) {
        nonzeroCounts[f]++;
        active.push(f);
      }
    }
    for (let a = 0; a < active.length; a++) {
      for (let b = a + 1; b < active.length; b++) {
        const u = active[a];
        const v = active[b];
        conflictMatrix[u][v]++;
        conflictMatrix[v][u]++;
      }
    }
  }

  // Sort features by descending non-zero count (tie-break by feature index)
  const searchOrder = Array.from({ length: p }, (_, f) => f).sort((a, b) => {
    const diff = nonzeroCounts[b] - nonzeroCounts[a];
    return diff !== 0 ? diff : a - b;
  });

  // Alg. 3: Greedy Bundling using corrected `bundlesConflict[j]`
  const rawBundles: number[][] = [];
  const bundlesConflict: number[] = [];

  for (let s = 0; s < searchOrder.length; s++) {
    const feat = searchOrder[s];
    let needNew = true;

    for (let j = 0; j < rawBundles.length; j++) {
      // Count rows where `feat` conflicts with any existing feature in rawBundles[j]
      let cnt = 0;
      const existing = rawBundles[j];
      for (let i = 0; i < n; i++) {
        if (matrix[i][feat] === 0) continue;
        let hasExistingNz = false;
        for (let k = 0; k < existing.length; k++) {
          if (matrix[i][existing[k]] !== 0) {
            hasExistingNz = true;
            break;
          }
        }
        if (hasExistingNz) cnt++;
      }

      if (cnt + bundlesConflict[j] <= K) {
        existing.push(feat);
        bundlesConflict[j] += cnt;
        needNew = false;
        break;
      }
    }

    if (needNew) {
      rawBundles.push([feat]);
      bundlesConflict.push(0);
    }
  }

  // Alg. 4: Merge Exclusive Features with non-overlapping bin offsets
  const bundles: EfbBundle[] = rawBundles.map((featureIndices, bundleId) => {
    // Keep feature order deterministic inside each bundle (ascending feature index
    // preserves intuitive offset order when user inspects e.g. [A, B])
    const orderedFeats = featureIndices.slice().sort((a, b) => a - b);
    const binRanges: number[] = [0];
    let totalBins = 0;
    for (let k = 0; k < orderedFeats.length; k++) {
      totalBins += featureBinCounts[orderedFeats[k]];
      binRanges.push(totalBins);
    }

    const mergedValues = new Array<number>(n).fill(0);
    let conflictRows = 0;

    for (let i = 0; i < n; i++) {
      let activeCount = 0;
      let val = 0;
      for (let k = 0; k < orderedFeats.length; k++) {
        const f = orderedFeats[k];
        const raw = matrix[i][f];
        if (raw !== 0) {
          activeCount++;
          // First active feature (or deterministic write) offset by binRanges[k]
          val = raw + binRanges[k];
        }
      }
      if (activeCount > 1) conflictRows++;
      mergedValues[i] = val;
    }

    return {
      bundleId,
      featureIndices: orderedFeats,
      conflictCount: bundlesConflict[bundleId],
      binRanges,
      totalBins,
      mergedValues,
      conflictRows,
    };
  });

  return {
    originalFeatureCount: p,
    bundleCount: bundles.length,
    compressionRatio: bundles.length > 0 ? p / bundles.length : 1,
    maxConflictCount: K,
    searchOrder,
    bundles,
    conflictMatrix,
  };
}

/**
 * Invertibly decode a merged EFB bin value back to its original `(featureIndex, originalValue)`.
 * Guaranteed 100% lossless whenever the bundle has zero conflicts (`conflictRows === 0`)
 * and all non-zero values satisfy `1 <= value < featureBinCounts[f]`.
 */
export function decodeEfbValue(
  mergedValue: number,
  bundle: Pick<EfbBundle, 'featureIndices' | 'binRanges'>,
): DecodedEfbEntry {
  if (mergedValue === 0) {
    return { featureIndex: null, originalValue: 0 };
  }
  const { featureIndices, binRanges } = bundle;
  for (let k = 0; k < featureIndices.length; k++) {
    const start = binRanges[k];
    const end = binRanges[k + 1];
    if (mergedValue > start && mergedValue < end) {
      return {
        featureIndex: featureIndices[k],
        originalValue: mergedValue - start,
      };
    }
  }
  return { featureIndex: null, originalValue: 0 };
}

/**
 * Verify whether an EFB bundle losslessly reconstructs every original column entry.
 */
export function verifyEfbBundleInvertibility(
  matrix: readonly (readonly number[])[],
  bundle: EfbBundle,
): boolean {
  for (let i = 0; i < matrix.length; i++) {
    const decoded = decodeEfbValue(bundle.mergedValues[i], bundle);
    for (let k = 0; k < bundle.featureIndices.length; k++) {
      const f = bundle.featureIndices[k];
      const expected = matrix[i][f];
      const reconstructed =
        decoded.featureIndex === f ? decoded.originalValue : 0;
      if (expected !== reconstructed) return false;
    }
  }
  return true;
}
