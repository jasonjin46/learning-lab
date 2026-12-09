/**
 * Module 7 (Sim 7): Low-SNR Small-Sample LightGBM Regularization Sandbox Engine
 *
 * Implements a controllable-SNR tabular dataset generator and a real parameterized
 * Leaf-wise second-order GBDT engine faithful to all 10 core LightGBM knobs:
 *   numLeaves, maxDepth, minDataInLeaf, minSumHessianInLeaf, lambdaL2,
 *   minGainToSplit, pathSmooth (active strictly when minDataInLeaf >= 2),
 *   featureFraction, baggingFraction + baggingFreq (without replacement,
 *   active strictly when baggingFreq > 0 && baggingFraction < 1),
 *   learningRate, nRounds.
 *
 * Zero React/DOM dependencies; deterministic via ./prng.
 */

import { createRng, mean, variance } from './prng';
import { computeLeafWeight, computeSplitGain } from './xgbLgbCore';

// ---------------------------------------------------------------------------
// 1. Controllable-SNR Tabular Generator
// ---------------------------------------------------------------------------

export interface SnrDatasetConfig {
  nTrain?: number;
  nTest?: number;
  nSignalFeatures?: number;
  nNoiseFeatures?: number;
  /** Exact signal-to-noise ratio Var(f(X)) / Var(eps) */
  snr?: number;
  seed?: number;
}

export interface SnrTabularDataset {
  XTrain: number[][];
  yTrain: number[];
  yTrainTrue: number[];
  XTest: number[][];
  yTest: number[];
  yTestTrue: number[];
  featureNames: string[];
  nSignalFeatures: number;
  nNoiseFeatures: number;
  targetSnr: number;
  signalVariance: number;
  noiseStd: number;
  irreducibleError: number;
}

function evaluateNonlinearSignal(
  x: readonly number[],
  nSignalFeatures: number,
): number {
  if (nSignalFeatures <= 0) return 0;
  let val = 1.6 * Math.sin(1.4 * x[0]) + 0.55 * x[0];
  if (nSignalFeatures >= 2) {
    val += 1.15 * x[1] * (x[0] > 0 ? 1 : -1) - 0.35 * x[1] * x[1];
  }
  if (nSignalFeatures >= 3) {
    val += 0.9 * (x[2] > 0.4 ? 1.2 : -0.7) + 0.4 * x[2];
  }
  for (let j = 3; j < nSignalFeatures; j++) {
    const sign = j % 2 === 0 ? 1 : -1;
    val += (0.7 / Math.sqrt(j)) * sign * Math.tanh(x[j]);
  }
  return val;
}

/**
 * Generate a tabular dataset with exact calibrated noise std = sqrt(Var(f(X)) / snr),
 * containing `nSignalFeatures` nonlinear/interactive features and `nNoiseFeatures`
 * pure i.i.d. N(0, 1) noise columns.
 */
export function generateSnrTabularData(
  config: SnrDatasetConfig = {},
): SnrTabularDataset {
  const nTrain = Math.max(20, Math.floor(config.nTrain ?? 240));
  const nTest = Math.max(20, Math.floor(config.nTest ?? 200));
  const nSignalFeatures = Math.max(1, Math.floor(config.nSignalFeatures ?? 3));
  const nNoiseFeatures = Math.max(0, Math.floor(config.nNoiseFeatures ?? 8));
  const snr = Math.max(1e-4, config.snr ?? 0.5);
  const seed = config.seed ?? 42;

  const p = nSignalFeatures + nNoiseFeatures;
  const rng = createRng(seed);

  const sampleFeatures = (n: number): number[][] => {
    const mat: number[][] = new Array(n);
    for (let i = 0; i < n; i++) {
      const row = new Array<number>(p);
      for (let j = 0; j < p; j++) {
        row[j] = rng.normal();
      }
      mat[i] = row;
    }
    return mat;
  };

  const XTrain = sampleFeatures(nTrain);
  const XTest = sampleFeatures(nTest);

  const yTrainTrue = XTrain.map((row) =>
    evaluateNonlinearSignal(row, nSignalFeatures),
  );
  const yTestTrue = XTest.map((row) =>
    evaluateNonlinearSignal(row, nSignalFeatures),
  );

  const allTrue = yTrainTrue.concat(yTestTrue);
  const signalVariance = Math.max(variance(allTrue, 0), 1e-12);
  const noiseStd = Math.sqrt(signalVariance / snr);
  const irreducibleError = noiseStd * noiseStd;

  const yTrain = yTrainTrue.map((yt) => yt + noiseStd * rng.normal());
  const yTest = yTestTrue.map((yt) => yt + noiseStd * rng.normal());

  const featureNames: string[] = [];
  for (let j = 0; j < nSignalFeatures; j++) {
    featureNames.push(`signal_${j + 1}`);
  }
  for (let j = 0; j < nNoiseFeatures; j++) {
    featureNames.push(`noise_${j + 1}`);
  }

  return {
    XTrain,
    yTrain,
    yTrainTrue,
    XTest,
    yTest,
    yTestTrue,
    featureNames,
    nSignalFeatures,
    nNoiseFeatures,
    targetSnr: snr,
    signalVariance,
    noiseStd,
    irreducibleError,
  };
}

// ---------------------------------------------------------------------------
// 2. Exact LightGBM Path Smoothing Helper
// ---------------------------------------------------------------------------

/**
 * LightGBM hierarchical leaf path smoothing (`[Doc07-LGBM-Params, L667-L679]`):
 *   w_smooth = (n * w_leaf + s * w_parent) / (n + s)
 *
 * Strictly active ONLY when `smooth > 0 && minDataInLeaf >= 2`.
 * Otherwise returns `leafWeight` unchanged.
 */
export function applyPathSmoothing(
  leafWeight: number,
  parentWeight: number,
  nLeaf: number,
  smooth: number,
  minDataInLeaf: number,
): number {
  if (smooth <= 0 || minDataInLeaf < 2 || nLeaf <= 0) {
    return leafWeight;
  }
  return (nLeaf * leafWeight + smooth * parentWeight) / (nLeaf + smooth);
}

// ---------------------------------------------------------------------------
// 3. Parameterized Leaf-wise Second-Order LightGBM Engine
// ---------------------------------------------------------------------------

export interface LgbSandboxParams {
  numLeaves?: number;
  /** -1 (or <= 0) means unlimited depth */
  maxDepth?: number;
  minDataInLeaf?: number;
  minSumHessianInLeaf?: number;
  lambdaL2?: number;
  minGainToSplit?: number;
  /** Active strictly when minDataInLeaf >= 2 */
  pathSmooth?: number;
  featureFraction?: number;
  baggingFraction?: number;
  /** Bagging active strictly when baggingFreq > 0 && baggingFraction < 1 */
  baggingFreq?: number;
  learningRate?: number;
  nRounds?: number;
  seed?: number;
}

export interface LgbRoundMetrics {
  round: number;
  trainMse: number;
  testMse: number;
  overfitGap: number;
  leafCount: number;
  maxDepth: number;
}

export interface LgbFeatureUsageSummary {
  signalSplitCount: number;
  noiseSplitCount: number;
  totalSplitCount: number;
  signalSplitShare: number;
  noiseSplitShare: number;
  signalGain: number;
  noiseGain: number;
  signalGainShare: number;
  noiseGainShare: number;
  perFeatureSplits: number[];
  perFeatureGains: number[];
}

export interface LgbSandboxResult {
  params: Required<LgbSandboxParams>;
  rounds: LgbRoundMetrics[];
  bestRound: number;
  bestTestMse: number;
  finalTrainMse: number;
  finalTestMse: number;
  finalOverfitGap: number;
  finalAvgLeaves: number;
  maxObservedDepth: number;
  minObservedLeafCount: number;
  minObservedLeafHessian: number;
  baggingTriggeredCount: number;
  irreducibleError: number;
  featureUsage: LgbFeatureUsageSummary;
}

interface FastLeafNode {
  id: number;
  depth: number;
  isLeaf: boolean;
  /** Per-feature sample index lists already sorted by X[idx][f] */
  sortedCols: Int32Array[];
  count: number;
  sumG: number;
  sumH: number;
  /** Effective weight (after optional path smoothing along parent path) */
  weight: number;
  splitFeature: number;
  splitThreshold: number;
  splitGain: number;
  leftId: number;
  rightId: number;
  bestSplit: FastSplitCandidate | null;
}

interface FastSplitCandidate {
  nodeId: number;
  feature: number;
  threshold: number;
  gain: number;
}

function mseOfPredictions(
  y: readonly number[],
  preds: ArrayLike<number>,
): number {
  const n = y.length;
  if (n === 0) return 0;
  let sum = 0;
  for (let i = 0; i < n; i++) {
    const d = y[i] - preds[i];
    sum += d * d;
  }
  return sum / n;
}

function findBestSplitPresorted(
  node: FastLeafNode,
  candidateFeatures: readonly number[],
  X: readonly (readonly number[])[],
  g: ArrayLike<number>,
  h: ArrayLike<number>,
  lambdaL2: number,
  minGainToSplit: number,
  minDataInLeaf: number,
  minSumHessianInLeaf: number,
  maxDepth: number,
): FastSplitCandidate | null {
  if (maxDepth > 0 && node.depth >= maxDepth) return null;
  const m = node.count;
  if (m < 2 * minDataInLeaf) return null;

  let best: FastSplitCandidate | null = null;
  for (let cf = 0; cf < candidateFeatures.length; cf++) {
    const f = candidateFeatures[cf];
    const col = node.sortedCols[f];
    let GL = 0;
    let HL = 0;
    for (let i = 0; i < m - 1; i++) {
      const idx = col[i];
      GL += g[idx];
      HL += h[idx];
      const leftCount = i + 1;
      const rightCount = m - leftCount;
      const nextIdx = col[i + 1];
      if (X[idx][f] === X[nextIdx][f]) continue;
      if (leftCount < minDataInLeaf || rightCount < minDataInLeaf) continue;

      const GR = node.sumG - GL;
      const HR = node.sumH - HL;
      if (HL < minSumHessianInLeaf || HR < minSumHessianInLeaf) continue;

      const gain = computeSplitGain(GL, HL, GR, HR, lambdaL2, minGainToSplit);
      if (gain > 1e-12 && (best === null || gain > best.gain + 1e-15)) {
        best = {
          nodeId: node.id,
          feature: f,
          threshold: 0.5 * (X[idx][f] + X[nextIdx][f]),
          gain,
        };
      }
    }
  }
  return best;
}

function predictFastTree(
  nodes: readonly FastLeafNode[],
  x: readonly number[],
): number {
  let curr = nodes[0];
  while (!curr.isLeaf) {
    curr =
      x[curr.splitFeature] <= curr.splitThreshold
        ? nodes[curr.leftId]
        : nodes[curr.rightId];
  }
  return curr.weight;
}

/**
 * Train a real Leaf-wise second-order GBDT implementing all 10 LightGBM
 * regularization knobs and report round-by-round generalization diagnostics.
 */
export function trainLightGbmSandbox(
  dataset: SnrTabularDataset,
  rawParams: LgbSandboxParams = {},
): LgbSandboxResult {
  const params: Required<LgbSandboxParams> = {
    numLeaves: Math.max(2, Math.floor(rawParams.numLeaves ?? 31)),
    maxDepth: rawParams.maxDepth ?? -1,
    minDataInLeaf: Math.max(1, Math.floor(rawParams.minDataInLeaf ?? 20)),
    minSumHessianInLeaf: Math.max(0, rawParams.minSumHessianInLeaf ?? 1e-3),
    lambdaL2: Math.max(0, rawParams.lambdaL2 ?? 0),
    minGainToSplit: Math.max(0, rawParams.minGainToSplit ?? 0),
    pathSmooth: Math.max(0, rawParams.pathSmooth ?? 0),
    featureFraction: Math.max(
      1e-3,
      Math.min(1.0, rawParams.featureFraction ?? 1.0),
    ),
    baggingFraction: Math.max(
      1e-3,
      Math.min(1.0, rawParams.baggingFraction ?? 1.0),
    ),
    baggingFreq: Math.max(0, Math.floor(rawParams.baggingFreq ?? 0)),
    learningRate: Math.max(1e-4, rawParams.learningRate ?? 0.1),
    nRounds: Math.max(1, Math.floor(rawParams.nRounds ?? 60)),
    seed: rawParams.seed ?? 42,
  };

  const { XTrain, yTrain, XTest, yTest, nSignalFeatures, irreducibleError } =
    dataset;
  const nTrain = XTrain.length;
  const nTest = XTest.length;
  const p = nTrain > 0 ? XTrain[0].length : 0;

  const rng = createRng(params.seed);

  // Pre-sort each feature column once for exact O(p * |node|) split scanning
  const fullSortedCols: Int32Array[] = Array.from({ length: p }, (_, f) => {
    const arr = Array.from({ length: nTrain }, (_, i) => i);
    arr.sort((a, b) => XTrain[a][f] - XTrain[b][f]);
    return Int32Array.from(arr);
  });

  const allFeatureIndices = Array.from({ length: p }, (_, f) => f);
  const baggingEnabled =
    params.baggingFreq > 0 && params.baggingFraction < 1.0;

  const f0 = mean(yTrain);
  const trainPreds = new Float64Array(nTrain).fill(f0);
  const testPreds = new Float64Array(nTest).fill(f0);
  const g = new Float64Array(nTrain);
  const h = new Float64Array(nTrain).fill(1.0);

  const perFeatureSplits = new Array<number>(p).fill(0);
  const perFeatureGains = new Array<number>(p).fill(0);

  const rounds: LgbRoundMetrics[] = [];
  let bestRound = 1;
  let bestTestMse = Number.POSITIVE_INFINITY;
  let totalLeavesAcrossRounds = 0;
  let maxObservedDepth = 0;
  let minObservedLeafCount = Number.POSITIVE_INFINITY;
  let minObservedLeafHessian = Number.POSITIVE_INFINITY;
  let baggingTriggeredCount = 0;

  let activeRowMask: Uint8Array | null = null;
  let activeSortedCols: Int32Array[] = fullSortedCols;
  let activeCount = nTrain;

  for (let round = 0; round < params.nRounds; round++) {
    // 1. Update L2 gradients g_i = pred_i - y_i, h_i = 1
    for (let i = 0; i < nTrain; i++) {
      g[i] = trainPreds[i] - yTrain[i];
    }

    // 2. Row bagging (WITHOUT replacement), strictly active ONLY when
    //    baggingFreq > 0 && baggingFraction < 1.0
    if (baggingEnabled) {
      if (round % params.baggingFreq === 0) {
        baggingTriggeredCount++;
        const subN = Math.max(1, Math.round(nTrain * params.baggingFraction));
        const sampled = rng.sampleWithoutReplacement(nTrain, subN);
        activeRowMask = new Uint8Array(nTrain);
        for (let i = 0; i < sampled.length; i++) {
          activeRowMask[sampled[i]] = 1;
        }
        activeCount = sampled.length;
        activeSortedCols = new Array(p);
        for (let f = 0; f < p; f++) {
          const fullCol = fullSortedCols[f];
          const subCol = new Int32Array(activeCount);
          let pos = 0;
          for (let i = 0; i < nTrain; i++) {
            const idx = fullCol[i];
            if (activeRowMask[idx] === 1) {
              subCol[pos++] = idx;
            }
          }
          activeSortedCols[f] = subCol;
        }
      }
    } else {
      activeSortedCols = fullSortedCols;
      activeCount = nTrain;
    }

    // 3. Tree-level feature fraction subsampling (without replacement)
    let candidateFeatures: number[];
    if (params.featureFraction < 1.0) {
      const kFeat = Math.max(1, Math.round(p * params.featureFraction));
      candidateFeatures = rng.sampleWithoutReplacement(p, kFeat);
    } else {
      candidateFeatures = allFeatureIndices;
    }

    // 4. Build Leaf-wise second-order tree
    let rootG = 0;
    let rootH = 0;
    const refCol = activeSortedCols[0];
    for (let i = 0; i < activeCount; i++) {
      const idx = refCol[i];
      rootG += g[idx];
      rootH += h[idx];
    }

    const rootNode: FastLeafNode = {
      id: 0,
      depth: 0,
      isLeaf: true,
      sortedCols: activeSortedCols,
      count: activeCount,
      sumG: rootG,
      sumH: rootH,
      weight: computeLeafWeight(rootG, rootH, params.lambdaL2),
      splitFeature: -1,
      splitThreshold: 0,
      splitGain: 0,
      leftId: -1,
      rightId: -1,
      bestSplit: null,
    };
    rootNode.bestSplit = findBestSplitPresorted(
      rootNode,
      candidateFeatures,
      XTrain,
      g,
      h,
      params.lambdaL2,
      params.minGainToSplit,
      params.minDataInLeaf,
      params.minSumHessianInLeaf,
      params.maxDepth,
    );

    const nodes: FastLeafNode[] = [rootNode];
    let leafCount = 1;
    let treeMaxDepth = 0;

    while (leafCount < params.numLeaves) {
      let bestNode: FastLeafNode | null = null;
      for (let i = 0; i < nodes.length; i++) {
        const nd = nodes[i];
        if (!nd.isLeaf || nd.bestSplit === null) continue;
        if (
          bestNode === null ||
          nd.bestSplit.gain > bestNode.bestSplit!.gain + 1e-15
        ) {
          bestNode = nd;
        }
      }
      if (bestNode === null || bestNode.bestSplit === null) break;

      const split = bestNode.bestSplit;
      const fBest = split.feature;
      const thresh = split.threshold;

      // Count left/right and accumulate G, H using one pass over ref column
      let leftCount = 0;
      let GL = 0;
      let HL = 0;
      const parentRef = bestNode.sortedCols[0];
      for (let i = 0; i < bestNode.count; i++) {
        const idx = parentRef[i];
        if (XTrain[idx][fBest] <= thresh) {
          leftCount++;
          GL += g[idx];
          HL += h[idx];
        }
      }
      const rightCount = bestNode.count - leftCount;
      const GR = bestNode.sumG - GL;
      const HR = bestNode.sumH - HL;

      // Partition every feature's presorted column in O(|node|)
      const leftCols: Int32Array[] = new Array(p);
      const rightCols: Int32Array[] = new Array(p);
      for (let f = 0; f < p; f++) {
        const pCol = bestNode.sortedCols[f];
        const lCol = new Int32Array(leftCount);
        const rCol = new Int32Array(rightCount);
        let lp = 0;
        let rp = 0;
        for (let i = 0; i < bestNode.count; i++) {
          const idx = pCol[i];
          if (XTrain[idx][fBest] <= thresh) {
            lCol[lp++] = idx;
          } else {
            rCol[rp++] = idx;
          }
        }
        leftCols[f] = lCol;
        rightCols[f] = rCol;
      }

      const leftId = nodes.length;
      const rightId = nodes.length + 1;
      const childDepth = bestNode.depth + 1;
      if (childDepth > treeMaxDepth) treeMaxDepth = childDepth;

      bestNode.isLeaf = false;
      bestNode.splitFeature = fBest;
      bestNode.splitThreshold = thresh;
      bestNode.splitGain = split.gain;
      bestNode.leftId = leftId;
      bestNode.rightId = rightId;
      bestNode.bestSplit = null;
      // Free parent's presorted index arrays after split
      bestNode.sortedCols = [];

      // Record feature split & gain usage
      perFeatureSplits[fBest] += 1;
      perFeatureGains[fBest] += split.gain;

      const rawLeftWeight = computeLeafWeight(GL, HL, params.lambdaL2);
      const rawRightWeight = computeLeafWeight(GR, HR, params.lambdaL2);
      const leftWeight = applyPathSmoothing(
        rawLeftWeight,
        bestNode.weight,
        leftCount,
        params.pathSmooth,
        params.minDataInLeaf,
      );
      const rightWeight = applyPathSmoothing(
        rawRightWeight,
        bestNode.weight,
        rightCount,
        params.pathSmooth,
        params.minDataInLeaf,
      );

      const leftNode: FastLeafNode = {
        id: leftId,
        depth: childDepth,
        isLeaf: true,
        sortedCols: leftCols,
        count: leftCount,
        sumG: GL,
        sumH: HL,
        weight: leftWeight,
        splitFeature: -1,
        splitThreshold: 0,
        splitGain: 0,
        leftId: -1,
        rightId: -1,
        bestSplit: null,
      };
      const rightNode: FastLeafNode = {
        id: rightId,
        depth: childDepth,
        isLeaf: true,
        sortedCols: rightCols,
        count: rightCount,
        sumG: GR,
        sumH: HR,
        weight: rightWeight,
        splitFeature: -1,
        splitThreshold: 0,
        splitGain: 0,
        leftId: -1,
        rightId: -1,
        bestSplit: null,
      };

      leftNode.bestSplit = findBestSplitPresorted(
        leftNode,
        candidateFeatures,
        XTrain,
        g,
        h,
        params.lambdaL2,
        params.minGainToSplit,
        params.minDataInLeaf,
        params.minSumHessianInLeaf,
        params.maxDepth,
      );
      rightNode.bestSplit = findBestSplitPresorted(
        rightNode,
        candidateFeatures,
        XTrain,
        g,
        h,
        params.lambdaL2,
        params.minGainToSplit,
        params.minDataInLeaf,
        params.minSumHessianInLeaf,
        params.maxDepth,
      );

      nodes.push(leftNode, rightNode);
      leafCount += 1;
    }

    // Track leaf count / depth / Hessian bounds across all terminal leaves
    if (treeMaxDepth > maxObservedDepth) maxObservedDepth = treeMaxDepth;
    totalLeavesAcrossRounds += leafCount;
    for (let i = 0; i < nodes.length; i++) {
      if (nodes[i].isLeaf) {
        if (nodes[i].count < minObservedLeafCount) {
          minObservedLeafCount = nodes[i].count;
        }
        if (nodes[i].sumH < minObservedLeafHessian) {
          minObservedLeafHessian = nodes[i].sumH;
        }
      }
    }

    // 5. Update train & test predictions with learning rate shrinkage
    const lr = params.learningRate;
    for (let i = 0; i < nTrain; i++) {
      trainPreds[i] += lr * predictFastTree(nodes, XTrain[i]);
    }
    for (let i = 0; i < nTest; i++) {
      testPreds[i] += lr * predictFastTree(nodes, XTest[i]);
    }

    const trainMse = mseOfPredictions(yTrain, trainPreds);
    const testMse = mseOfPredictions(yTest, testPreds);
    const overfitGap = testMse - trainMse;
    const roundNum = round + 1;

    if (testMse < bestTestMse) {
      bestTestMse = testMse;
      bestRound = roundNum;
    }

    rounds.push({
      round: roundNum,
      trainMse,
      testMse,
      overfitGap,
      leafCount,
      maxDepth: treeMaxDepth,
    });
  }

  // Feature usage breakdown: signal vs noise
  let signalSplitCount = 0;
  let noiseSplitCount = 0;
  let signalGain = 0;
  let noiseGain = 0;
  for (let f = 0; f < p; f++) {
    if (f < nSignalFeatures) {
      signalSplitCount += perFeatureSplits[f];
      signalGain += perFeatureGains[f];
    } else {
      noiseSplitCount += perFeatureSplits[f];
      noiseGain += perFeatureGains[f];
    }
  }
  const totalSplitCount = signalSplitCount + noiseSplitCount;
  const totalGain = signalGain + noiseGain;

  const last = rounds[rounds.length - 1];
  return {
    params,
    rounds,
    bestRound,
    bestTestMse,
    finalTrainMse: last.trainMse,
    finalTestMse: last.testMse,
    finalOverfitGap: last.overfitGap,
    finalAvgLeaves: totalLeavesAcrossRounds / params.nRounds,
    maxObservedDepth,
    minObservedLeafCount: Number.isFinite(minObservedLeafCount)
      ? minObservedLeafCount
      : 0,
    minObservedLeafHessian: Number.isFinite(minObservedLeafHessian)
      ? minObservedLeafHessian
      : 0,
    baggingTriggeredCount,
    irreducibleError,
    featureUsage: {
      signalSplitCount,
      noiseSplitCount,
      totalSplitCount,
      signalSplitShare:
        totalSplitCount > 0 ? signalSplitCount / totalSplitCount : 0,
      noiseSplitShare:
        totalSplitCount > 0 ? noiseSplitCount / totalSplitCount : 0,
      signalGain,
      noiseGain,
      signalGainShare: totalGain > 0 ? signalGain / totalGain : 0,
      noiseGainShare: totalGain > 0 ? noiseGain / totalGain : 0,
      perFeatureSplits,
      perFeatureGains,
    },
  };
}
