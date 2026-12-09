/**
 * Sim 3 (Module 3): Real 2D CART Decision Tree Splitting, Impurity & Cost-Complexity Pruning Engine.
 *
 * Implements exact Gini, natural-log Cross-Entropy, Misclassification Error, and MSE impurities,
 * greedy axis-aligned 2D CART classification & regression trees, weakest-link cost-complexity
 * pruning (ccpAlpha), exact 2D leaf bounding boxes and SVG split segments, 2D synthetic datasets,
 * and the exact ISLP Heart RestECG same-class split counterexample.
 *
 * Grounded in [Doc01-ISLP, Ch. 8, Eq. 8.1–8.9, Alg. 8.1, Fig. 8.6–8.7].
 */

import { createRng, mean } from './prng';

export type ClassificationCriterion = 'gini' | 'entropy' | 'misclassification';
export type TreeTask = 'classification' | 'regression';

/** Exact Gini impurity: 1 - sum_k p_k^2 */
export function gini(counts: readonly number[]): number {
  let total = 0;
  for (let i = 0; i < counts.length; i++) {
    if (counts[i] > 0) total += counts[i];
  }
  if (total <= 0) return 0;
  let sumSq = 0;
  for (let i = 0; i < counts.length; i++) {
    if (counts[i] > 0) {
      const p = counts[i] / total;
      sumSq += p * p;
    }
  }
  return Math.max(0, 1 - sumSq);
}

/** Exact Cross-Entropy (natural logarithm, strictly matching ISLP Eq. 8.7): -sum_{p_k > 0} p_k ln(p_k) */
export function entropy(counts: readonly number[]): number {
  let total = 0;
  for (let i = 0; i < counts.length; i++) {
    if (counts[i] > 0) total += counts[i];
  }
  if (total <= 0) return 0;
  let h = 0;
  for (let i = 0; i < counts.length; i++) {
    if (counts[i] > 0) {
      const p = counts[i] / total;
      h -= p * Math.log(p);
    }
  }
  return Math.max(0, h);
}

/** Exact Classification Error Rate (ISLP Eq. 8.5): 1 - max_k p_k */
export function misclassificationError(counts: readonly number[]): number {
  let total = 0;
  let maxCount = 0;
  for (let i = 0; i < counts.length; i++) {
    const c = counts[i];
    if (c > 0) {
      total += c;
      if (c > maxCount) maxCount = c;
    }
  }
  if (total <= 0) return 0;
  return Math.max(0, 1 - maxCount / total);
}

/** Exact Node MSE: (1/n) * sum_i (y_i - y_bar)^2 */
export function mse(values: readonly number[]): number {
  const n = values.length;
  if (n === 0) return 0;
  const m = mean(values);
  let sumSq = 0;
  for (let i = 0; i < n; i++) {
    const d = values[i] - m;
    sumSq += d * d;
  }
  return sumSq / n;
}

export function computeClassificationImpurity(
  counts: readonly number[],
  criterion: ClassificationCriterion,
): number {
  switch (criterion) {
    case 'gini':
      return gini(counts);
    case 'entropy':
      return entropy(counts);
    case 'misclassification':
      return misclassificationError(counts);
  }
}

export interface SplitImpurityBreakdown {
  criterion: ClassificationCriterion;
  parentCount: number;
  leftCount: number;
  rightCount: number;
  parentImpurity: number;
  leftImpurity: number;
  rightImpurity: number;
  weightedChildImpurity: number;
  gain: number;
}

export function evaluateSplitBreakdown(
  parentCounts: readonly number[],
  leftCounts: readonly number[],
  rightCounts: readonly number[],
  criterion: ClassificationCriterion,
): SplitImpurityBreakdown {
  let parentCount = 0;
  for (let i = 0; i < parentCounts.length; i++) parentCount += Math.max(0, parentCounts[i]);
  let leftCount = 0;
  for (let i = 0; i < leftCounts.length; i++) leftCount += Math.max(0, leftCounts[i]);
  let rightCount = 0;
  for (let i = 0; i < rightCounts.length; i++) rightCount += Math.max(0, rightCounts[i]);

  const parentImpurity = computeClassificationImpurity(parentCounts, criterion);
  const leftImpurity = computeClassificationImpurity(leftCounts, criterion);
  const rightImpurity = computeClassificationImpurity(rightCounts, criterion);

  const totalChildren = leftCount + rightCount;
  const weightedChildImpurity =
    totalChildren > 0
      ? (leftCount / totalChildren) * leftImpurity + (rightCount / totalChildren) * rightImpurity
      : parentImpurity;

  const gain = parentImpurity - weightedChildImpurity;

  return {
    criterion,
    parentCount,
    leftCount,
    rightCount,
    parentImpurity,
    leftImpurity,
    rightImpurity,
    weightedChildImpurity,
    gain,
  };
}

/** Exact split impurity reduction: I(P) - (n_L/n_P)*I(L) - (n_R/n_P)*I(R) */
export function splitImpurityGain(
  parentCounts: readonly number[],
  leftCounts: readonly number[],
  rightCounts: readonly number[],
  criterion: ClassificationCriterion,
): number {
  return evaluateSplitBreakdown(parentCounts, leftCounts, rightCounts, criterion).gain;
}

export interface HeartCounterexampleResult {
  parentCounts: [number, number];
  leftCounts: [number, number];
  rightCounts: [number, number];
  gini: SplitImpurityBreakdown;
  entropy: SplitImpurityBreakdown;
  misclassification: SplitImpurityBreakdown;
}

/**
 * Exact ISLP Ch.8 Fig. 8.6 Heart `RestECG` counterexample:
 * Parent [16 Yes, 4 No] -> Left [7 Yes, 4 No], Right [9 Yes, 0 No].
 * Both leaves predict majority class Yes, so Misclassification Error gain === 0,
 * while Gini (+0.065455) and Cross-Entropy (+0.139887) strongly reward the pure right leaf.
 */
export function getHeartRestEcgCounterexample(): HeartCounterexampleResult {
  const parentCounts: [number, number] = [16, 4];
  const leftCounts: [number, number] = [7, 4];
  const rightCounts: [number, number] = [9, 0];
  return {
    parentCounts,
    leftCounts,
    rightCounts,
    gini: evaluateSplitBreakdown(parentCounts, leftCounts, rightCounts, 'gini'),
    entropy: evaluateSplitBreakdown(parentCounts, leftCounts, rightCounts, 'entropy'),
    misclassification: evaluateSplitBreakdown(
      parentCounts,
      leftCounts,
      rightCounts,
      'misclassification',
    ),
  };
}

export interface Point2D {
  x0: number;
  x1: number;
  y: number;
}

export interface Bounds2D {
  x0Min: number;
  x0Max: number;
  x1Min: number;
  x1Max: number;
}

export interface TreeNode2D {
  id: number;
  depth: number;
  bounds: Bounds2D;
  sampleCount: number;
  impurity: number;
  /** Weighted node risk (sampleCount / totalSamples) * impurity, used in cost-complexity pruning */
  nodeRisk: number;
  /** Majority class index (classification) or mean y (regression) */
  prediction: number;
  classCounts?: number[];
  classProbs?: number[];
  isLeaf: boolean;
  splitAxis?: 0 | 1;
  splitThreshold?: number;
  splitGain?: number;
  left?: TreeNode2D;
  right?: TreeNode2D;
}

export interface LeafRegion2D {
  nodeId: number;
  depth: number;
  bounds: Bounds2D;
  sampleCount: number;
  prediction: number;
  impurity: number;
  classCounts?: number[];
  classProbs?: number[];
}

export interface SplitLine2D {
  nodeId: number;
  depth: number;
  axis: 0 | 1;
  threshold: number;
  bounds: Bounds2D;
  gain: number;
}

export interface PruningStep {
  alpha: number;
  nLeaves: number;
  totalRisk: number;
}

export interface BuildTree2DOptions {
  task?: TreeTask;
  criterion?: ClassificationCriterion;
  maxDepth?: number;
  minSamplesLeaf?: number;
  ccpAlpha?: number;
  nClasses?: number;
  bounds?: Bounds2D;
}

export interface DecisionTree2DResult {
  task: TreeTask;
  criterion: ClassificationCriterion | 'mse';
  root: TreeNode2D;
  leaves: LeafRegion2D[];
  splits: SplitLine2D[];
  nLeaves: number;
  maxObservedDepth: number;
  bounds: Bounds2D;
  pruningPath: PruningStep[];
}

function inferBounds(points: readonly Point2D[]): Bounds2D {
  if (points.length === 0) {
    return { x0Min: -1, x0Max: 1, x1Min: -1, x1Max: 1 };
  }
  let x0Min = points[0].x0;
  let x0Max = points[0].x0;
  let x1Min = points[0].x1;
  let x1Max = points[0].x1;
  for (let i = 1; i < points.length; i++) {
    const p = points[i];
    if (p.x0 < x0Min) x0Min = p.x0;
    if (p.x0 > x0Max) x0Max = p.x0;
    if (p.x1 < x1Min) x1Min = p.x1;
    if (p.x1 > x1Max) x1Max = p.x1;
  }
  const pad0 = Math.max((x0Max - x0Min) * 0.08, 0.25);
  const pad1 = Math.max((x1Max - x1Min) * 0.08, 0.25);
  return {
    x0Min: x0Min - pad0,
    x0Max: x0Max + pad0,
    x1Min: x1Min - pad1,
    x1Max: x1Max + pad1,
  };
}

function cloneNode(node: TreeNode2D): TreeNode2D {
  return {
    ...node,
    bounds: { ...node.bounds },
    classCounts: node.classCounts ? node.classCounts.slice() : undefined,
    classProbs: node.classProbs ? node.classProbs.slice() : undefined,
    left: node.left ? cloneNode(node.left) : undefined,
    right: node.right ? cloneNode(node.right) : undefined,
  };
}

function subtreeStats(node: TreeNode2D): { leaves: number; risk: number } {
  if (node.isLeaf || !node.left || !node.right) {
    return { leaves: 1, risk: node.nodeRisk };
  }
  const l = subtreeStats(node.left);
  const r = subtreeStats(node.right);
  return { leaves: l.leaves + r.leaves, risk: l.risk + r.risk };
}

function collectInternalNodes(node: TreeNode2D, out: TreeNode2D[]): void {
  if (node.isLeaf || !node.left || !node.right) return;
  out.push(node);
  collectInternalNodes(node.left, out);
  collectInternalNodes(node.right, out);
}

/**
 * Compute full weakest-link cost-complexity pruning path [Doc01-ISLP, Alg. 8.1],
 * and prune `root` in-place to the subtree corresponding to `ccpAlpha`.
 */
function pruneCostComplexity(root: TreeNode2D, ccpAlpha: number): PruningStep[] {
  const pathTree = cloneNode(root);
  const path: PruningStep[] = [];
  const initStats = subtreeStats(pathTree);
  path.push({ alpha: 0, nLeaves: initStats.leaves, totalRisk: initStats.risk });

  while (!pathTree.isLeaf) {
    const internals: TreeNode2D[] = [];
    collectInternalNodes(pathTree, internals);
    if (internals.length === 0) break;

    let minEffAlpha = Infinity;
    const effAlphas: number[] = new Array(internals.length);
    for (let i = 0; i < internals.length; i++) {
      const node = internals[i];
      const st = subtreeStats(node);
      const denom = Math.max(1, st.leaves - 1);
      const eff = Math.max(0, (node.nodeRisk - st.risk) / denom);
      effAlphas[i] = eff;
      if (eff < minEffAlpha) minEffAlpha = eff;
    }

    for (let i = 0; i < internals.length; i++) {
      if (effAlphas[i] <= minEffAlpha + 1e-12) {
        const node = internals[i];
        node.isLeaf = true;
        node.splitAxis = undefined;
        node.splitThreshold = undefined;
        node.splitGain = undefined;
        node.left = undefined;
        node.right = undefined;
      }
    }

    const st = subtreeStats(pathTree);
    path.push({ alpha: minEffAlpha, nLeaves: st.leaves, totalRisk: st.risk });
  }

  // Apply actual pruning to `root` for requested ccpAlpha
  if (ccpAlpha > 0) {
    while (!root.isLeaf) {
      const internals: TreeNode2D[] = [];
      collectInternalNodes(root, internals);
      if (internals.length === 0) break;

      let minEffAlpha = Infinity;
      const effAlphas: number[] = new Array(internals.length);
      for (let i = 0; i < internals.length; i++) {
        const node = internals[i];
        const st = subtreeStats(node);
        const denom = Math.max(1, st.leaves - 1);
        const eff = Math.max(0, (node.nodeRisk - st.risk) / denom);
        effAlphas[i] = eff;
        if (eff < minEffAlpha) minEffAlpha = eff;
      }

      if (minEffAlpha > ccpAlpha + 1e-12) break;

      for (let i = 0; i < internals.length; i++) {
        if (effAlphas[i] <= minEffAlpha + 1e-12) {
          const node = internals[i];
          node.isLeaf = true;
          node.splitAxis = undefined;
          node.splitThreshold = undefined;
          node.splitGain = undefined;
          node.left = undefined;
          node.right = undefined;
        }
      }
    }
  }

  return path;
}

/**
 * Build a real greedy 2D CART classification or regression tree with exact
 * bounding-box partitioning and weakest-link cost-complexity pruning.
 */
export function buildDecisionTree2D(
  points: readonly Point2D[],
  options: BuildTree2DOptions = {},
): DecisionTree2DResult {
  const task: TreeTask = options.task ?? 'classification';
  const criterion: ClassificationCriterion = options.criterion ?? 'gini';
  const maxDepth = Math.max(0, Math.min(12, Math.floor(options.maxDepth ?? 4)));
  const minSamplesLeaf = Math.max(1, Math.floor(options.minSamplesLeaf ?? 1));
  const ccpAlpha = Math.max(0, options.ccpAlpha ?? 0);
  const bounds = options.bounds ? { ...options.bounds } : inferBounds(points);
  const totalN = Math.max(1, points.length);

  let nClasses = options.nClasses ?? 2;
  if (task === 'classification' && options.nClasses === undefined) {
    let maxClass = 1;
    for (let i = 0; i < points.length; i++) {
      const c = Math.floor(points[i].y);
      if (c > maxClass) maxClass = c;
    }
    nClasses = maxClass + 1;
  }

  let nextId = 0;

  const makeNode = (
    subset: readonly Point2D[],
    depth: number,
    nodeBounds: Bounds2D,
  ): TreeNode2D => {
    const id = nextId++;
    const n = subset.length;

    let impurity = 0;
    let prediction = 0;
    let classCounts: number[] | undefined;
    let classProbs: number[] | undefined;

    if (task === 'classification') {
      classCounts = new Array<number>(nClasses).fill(0);
      for (let i = 0; i < n; i++) {
        const cls = Math.max(0, Math.min(nClasses - 1, Math.round(subset[i].y)));
        classCounts[cls] += 1;
      }
      classProbs = classCounts.map((c) => (n > 0 ? c / n : 0));
      let bestCls = 0;
      for (let k = 1; k < nClasses; k++) {
        if (classCounts[k] > classCounts[bestCls]) bestCls = k;
      }
      prediction = bestCls;
      impurity = computeClassificationImpurity(classCounts, criterion);
    } else {
      const ys = subset.map((p) => p.y);
      prediction = mean(ys);
      impurity = mse(ys);
    }

    const nodeRisk = (n / totalN) * impurity;

    const leafNode: TreeNode2D = {
      id,
      depth,
      bounds: { ...nodeBounds },
      sampleCount: n,
      impurity,
      nodeRisk,
      prediction,
      classCounts,
      classProbs,
      isLeaf: true,
    };

    if (depth >= maxDepth || n < 2 * minSamplesLeaf || impurity <= 1e-12) {
      return leafNode;
    }

    let bestGain = 1e-12;
    let bestAxis: 0 | 1 | null = null;
    let bestThreshold = 0;

    for (const axis of [0, 1] as const) {
      const sorted = subset
        .slice()
        .sort((a, b) => (axis === 0 ? a.x0 - b.x0 : a.x1 - b.x1));

      if (task === 'classification') {
        const leftCounts = new Array<number>(nClasses).fill(0);
        const rightCounts = classCounts!.slice();

        for (let i = 0; i < n - 1; i++) {
          const cls = Math.max(0, Math.min(nClasses - 1, Math.round(sorted[i].y)));
          leftCounts[cls] += 1;
          rightCounts[cls] -= 1;

          const vCurr = axis === 0 ? sorted[i].x0 : sorted[i].x1;
          const vNext = axis === 0 ? sorted[i + 1].x0 : sorted[i + 1].x1;
          if (vNext - vCurr <= 1e-12) continue;

          const leftN = i + 1;
          const rightN = n - leftN;
          if (leftN < minSamplesLeaf || rightN < minSamplesLeaf) continue;

          const gain =
            impurity -
            (leftN / n) * computeClassificationImpurity(leftCounts, criterion) -
            (rightN / n) * computeClassificationImpurity(rightCounts, criterion);

          if (gain > bestGain + 1e-14) {
            bestGain = gain;
            bestAxis = axis;
            bestThreshold = 0.5 * (vCurr + vNext);
          }
        }
      } else {
        // Centered prefix sums for numerically exact MSE reduction
        const mu = prediction;
        let leftSum = 0;
        let leftSqSum = 0;
        let totalSqSum = 0;
        for (let i = 0; i < n; i++) {
          const d = sorted[i].y - mu;
          totalSqSum += d * d;
        }

        for (let i = 0; i < n - 1; i++) {
          const d = sorted[i].y - mu;
          leftSum += d;
          leftSqSum += d * d;

          const vCurr = axis === 0 ? sorted[i].x0 : sorted[i].x1;
          const vNext = axis === 0 ? sorted[i + 1].x0 : sorted[i + 1].x1;
          if (vNext - vCurr <= 1e-12) continue;

          const leftN = i + 1;
          const rightN = n - leftN;
          if (leftN < minSamplesLeaf || rightN < minSamplesLeaf) continue;

          const rightSum = -leftSum; // Because centered sum across all n is 0
          const leftRss = Math.max(0, leftSqSum - (leftSum * leftSum) / leftN);
          const rightSqSum = totalSqSum - leftSqSum;
          const rightRss = Math.max(0, rightSqSum - (rightSum * rightSum) / rightN);
          const gain = impurity - (leftRss + rightRss) / n;

          if (gain > bestGain + 1e-14) {
            bestGain = gain;
            bestAxis = axis;
            bestThreshold = 0.5 * (vCurr + vNext);
          }
        }
      }
    }

    if (bestAxis === null) {
      return leafNode;
    }

    const leftSubset: Point2D[] = [];
    const rightSubset: Point2D[] = [];
    for (let i = 0; i < n; i++) {
      const val = bestAxis === 0 ? subset[i].x0 : subset[i].x1;
      if (val <= bestThreshold) {
        leftSubset.push(subset[i]);
      } else {
        rightSubset.push(subset[i]);
      }
    }

    if (leftSubset.length < minSamplesLeaf || rightSubset.length < minSamplesLeaf) {
      return leafNode;
    }

    const leftBounds: Bounds2D = { ...nodeBounds };
    const rightBounds: Bounds2D = { ...nodeBounds };
    if (bestAxis === 0) {
      leftBounds.x0Max = bestThreshold;
      rightBounds.x0Min = bestThreshold;
    } else {
      leftBounds.x1Max = bestThreshold;
      rightBounds.x1Min = bestThreshold;
    }

    const leftChild = makeNode(leftSubset, depth + 1, leftBounds);
    const rightChild = makeNode(rightSubset, depth + 1, rightBounds);

    return {
      ...leafNode,
      isLeaf: false,
      splitAxis: bestAxis,
      splitThreshold: bestThreshold,
      splitGain: bestGain,
      left: leftChild,
      right: rightChild,
    };
  };

  const root = makeNode(points, 0, bounds);
  const pruningPath = pruneCostComplexity(root, ccpAlpha);

  const leaves: LeafRegion2D[] = [];
  const splits: SplitLine2D[] = [];
  let maxObservedDepth = 0;

  const traverse = (node: TreeNode2D): void => {
    if (node.depth > maxObservedDepth) maxObservedDepth = node.depth;
    if (node.isLeaf || !node.left || !node.right) {
      leaves.push({
        nodeId: node.id,
        depth: node.depth,
        bounds: { ...node.bounds },
        sampleCount: node.sampleCount,
        prediction: node.prediction,
        impurity: node.impurity,
        classCounts: node.classCounts?.slice(),
        classProbs: node.classProbs?.slice(),
      });
      return;
    }
    splits.push({
      nodeId: node.id,
      depth: node.depth,
      axis: node.splitAxis!,
      threshold: node.splitThreshold!,
      bounds: { ...node.bounds },
      gain: node.splitGain ?? 0,
    });
    traverse(node.left);
    traverse(node.right);
  };

  traverse(root);

  return {
    task,
    criterion: task === 'classification' ? criterion : 'mse',
    root,
    leaves,
    splits,
    nLeaves: leaves.length,
    maxObservedDepth,
    bounds,
    pruningPath,
  };
}

export function predictLeaf2D(root: TreeNode2D, x0: number, x1: number): TreeNode2D {
  let curr = root;
  while (!curr.isLeaf && curr.left && curr.right && curr.splitAxis !== undefined && curr.splitThreshold !== undefined) {
    const val = curr.splitAxis === 0 ? x0 : x1;
    curr = val <= curr.splitThreshold ? curr.left : curr.right;
  }
  return curr;
}

export function predictPoint2D(root: TreeNode2D, x0: number, x1: number): number {
  return predictLeaf2D(root, x0, x1).prediction;
}

export interface Tree2DEvaluation {
  nSamples: number;
  accuracy: number;
  errorRate: number;
  mse: number;
  weightedImpurity: number;
}

/**
 * Evaluate a built 2D tree on any set of points (training or independent test set),
 * computing both accuracy/errorRate/MSE and average leaf impurity on the evaluated points.
 */
export function evaluateTree2D(
  tree: DecisionTree2DResult,
  points: readonly Point2D[],
): Tree2DEvaluation {
  const n = points.length;
  if (n === 0) {
    return { nSamples: 0, accuracy: 0, errorRate: 0, mse: 0, weightedImpurity: 0 };
  }

  let correct = 0;
  let sumSqErr = 0;
  const leafBuckets = new Map<number, number[]>();

  for (let i = 0; i < n; i++) {
    const p = points[i];
    const leaf = predictLeaf2D(tree.root, p.x0, p.x1);
    if (tree.task === 'classification') {
      if (Math.round(leaf.prediction) === Math.round(p.y)) correct += 1;
    }
    const err = p.y - leaf.prediction;
    sumSqErr += err * err;

    let bucket = leafBuckets.get(leaf.id);
    if (!bucket) {
      bucket = [];
      leafBuckets.set(leaf.id, bucket);
    }
    bucket.push(p.y);
  }

  let weightedImpurity = 0;
  if (tree.task === 'classification') {
    const nClasses = tree.root.classCounts?.length ?? 2;
    const crit = tree.criterion === 'mse' ? 'gini' : tree.criterion;
    for (const ys of leafBuckets.values()) {
      const counts = new Array<number>(nClasses).fill(0);
      for (let i = 0; i < ys.length; i++) {
        const cls = Math.max(0, Math.min(nClasses - 1, Math.round(ys[i])));
        counts[cls] += 1;
      }
      weightedImpurity += (ys.length / n) * computeClassificationImpurity(counts, crit);
    }
  } else {
    for (const ys of leafBuckets.values()) {
      weightedImpurity += (ys.length / n) * mse(ys);
    }
  }

  const accuracy = tree.task === 'classification' ? correct / n : 0;
  return {
    nSamples: n,
    accuracy,
    errorRate: tree.task === 'classification' ? 1 - accuracy : 0,
    mse: sumSqErr / n,
    weightedImpurity,
  };
}

export type Dataset2DPreset =
  | 'moons'
  | 'xor_quadrants'
  | 'diagonal_linear'
  | 'noisy_clusters';

export interface Dataset2DResult {
  preset: Dataset2DPreset;
  train: Point2D[];
  test: Point2D[];
  bounds: Bounds2D;
  nClasses: number;
}

/**
 * Generate clean deterministic 2D classification datasets demonstrating
 * nonlinear boundaries, XOR greedy failure, diagonal staircase boundaries, and overfitting.
 */
export function generate2DDataset(
  preset: Dataset2DPreset,
  options?: { nTrain?: number; nTest?: number; noiseStd?: number; seed?: number },
): Dataset2DResult {
  const nTrain = Math.max(16, Math.floor(options?.nTrain ?? 160));
  const nTest = Math.max(40, Math.floor(options?.nTest ?? 240));
  const noiseStd = Math.max(0, options?.noiseStd ?? 0.22);
  const seed = options?.seed ?? 73;
  const rng = createRng(seed);

  const samplePoints = (count: number): Point2D[] => {
    const pts: Point2D[] = new Array(count);
    for (let i = 0; i < count; i++) {
      switch (preset) {
        case 'moons': {
          const cls = i % 2;
          const theta = rng.next() * Math.PI;
          let x0 = cls === 0 ? Math.cos(theta) : 1 - Math.cos(theta);
          let x1 = cls === 0 ? Math.sin(theta) : 0.45 - Math.sin(theta);
          x0 = x0 - 0.5 + noiseStd * rng.normal();
          x1 = x1 - 0.1 + noiseStd * rng.normal();
          pts[i] = { x0, x1, y: cls };
          break;
        }
        case 'xor_quadrants': {
          const q = i % 4;
          const s0 = q === 0 || q === 3 ? 1 : -1;
          const s1 = q === 0 || q === 1 ? 1 : -1;
          const x0 = s0 * (0.25 + 0.75 * rng.next()) + noiseStd * 0.6 * rng.normal();
          const x1 = s1 * (0.25 + 0.75 * rng.next()) + noiseStd * 0.6 * rng.normal();
          const y = (s0 > 0) !== (s1 > 0) ? 1 : 0;
          pts[i] = { x0, x1, y };
          break;
        }
        case 'diagonal_linear': {
          const x0 = -1.2 + 2.4 * rng.next();
          const x1 = -1.2 + 2.4 * rng.next();
          const score = x0 + x1 + noiseStd * rng.normal();
          pts[i] = { x0, x1, y: score > 0 ? 1 : 0 };
          break;
        }
        case 'noisy_clusters': {
          const cls = i % 2;
          const centerX0 = cls === 0 ? -0.45 : 0.45;
          const centerX1 = cls === 0 ? -0.35 : 0.35;
          const spread = 0.42 + noiseStd;
          const x0 = centerX0 + spread * rng.normal();
          const x1 = centerX1 + spread * rng.normal();
          pts[i] = { x0, x1, y: cls };
          break;
        }
      }
    }
    return pts;
  };

  const train = samplePoints(nTrain);
  const test = samplePoints(nTest);
  const bounds: Bounds2D =
    preset === 'moons'
      ? { x0Min: -2.0, x0Max: 2.0, x1Min: -1.4, x1Max: 1.6 }
      : preset === 'noisy_clusters'
        ? { x0Min: -2.2, x0Max: 2.2, x1Min: -2.2, x1Max: 2.2 }
        : { x0Min: -1.5, x0Max: 1.5, x1Min: -1.5, x1Max: 1.5 };

  return { preset, train, test, bounds, nClasses: 2 };
}

export interface DecisionTree2DExperimentConfig {
  preset?: Dataset2DPreset;
  criterion?: ClassificationCriterion;
  maxDepth?: number;
  minSamplesLeaf?: number;
  ccpAlpha?: number;
  nTrain?: number;
  nTest?: number;
  noiseStd?: number;
  seed?: number;
}

export interface DecisionTree2DExperimentResult {
  dataset: Dataset2DResult;
  tree: DecisionTree2DResult;
  trainEval: Tree2DEvaluation;
  testEval: Tree2DEvaluation;
}

export function runDecisionTree2DExperiment(
  config: DecisionTree2DExperimentConfig = {},
): DecisionTree2DExperimentResult {
  const dataset = generate2DDataset(config.preset ?? 'moons', {
    nTrain: config.nTrain,
    nTest: config.nTest,
    noiseStd: config.noiseStd,
    seed: config.seed,
  });

  const tree = buildDecisionTree2D(dataset.train, {
    task: 'classification',
    criterion: config.criterion ?? 'gini',
    maxDepth: config.maxDepth ?? 4,
    minSamplesLeaf: config.minSamplesLeaf ?? 3,
    ccpAlpha: config.ccpAlpha ?? 0,
    nClasses: dataset.nClasses,
    bounds: dataset.bounds,
  });

  const trainEval = evaluateTree2D(tree, dataset.train);
  const testEval = evaluateTree2D(tree, dataset.test);

  return { dataset, tree, trainEval, testEval };
}
