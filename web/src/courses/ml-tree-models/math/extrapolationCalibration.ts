/**
 * Module 10 (Sim 10): Tree Extrapolation Blind Spot, Piecewise-Linear Trees,
 *                     Probability Calibration & Asymmetric Cost Decision Engine
 *
 * Sub-engine A (Extrapolation & Distribution Shift):
 *   Fits 3 REAL models on x in [0, 10] and evaluates across x in [-4, 18]:
 *     1. Global OLS Linear Regression
 *     2. Standard Piecewise-Constant CART / GBDT (strictly flat zero slope outside support!)
 *     3. Piecewise-Linear Leaf Tree (simulating LightGBM `linear_tree=true` with ridge
 *        `linearLambda` per leaf, exposing both trend recovery & noisy edge explosion!)
 *
 * Sub-engine B (Calibration, `scale_pos_weight` Distortion & Asymmetric Cost):
 *   Computes exact Log-Loss, Brier Score, ECE & reliability diagram bins,
 *   exact tie-safe trapezoidal ROC AUC, temperature scaling (z / T),
 *   scale_pos_weight log-odds shift (z + ln(w+)), confusion matrix, expected cost,
 *   optimal Bayesian cost threshold t* = cFP / (cFP + cFN), and threshold-sweep curve.
 *
 * Zero React/DOM dependencies; deterministic via ./prng.
 */

import { clipProb, createRng, mean, sigmoid } from './prng';

// ---------------------------------------------------------------------------
// SUB-ENGINE A: Extrapolation & Covariate Shift (OLS vs Flat Tree vs Linear Tree)
// ---------------------------------------------------------------------------

export interface ExtrapolationConfig {
  nTrain?: number;
  trainMin?: number;
  trainMax?: number;
  evalMin?: number;
  evalMax?: number;
  evalSteps?: number;
  /** Linear trend slope a in y = a*x + b + c*sin(x) + eps */
  slope?: number;
  /** Intercept b */
  intercept?: number;
  /** Sinusoidal nonlinearity amplitude c */
  nonlinearity?: number;
  noiseStd?: number;
  /** Standard piecewise-constant tree/GBDT settings */
  treeMaxDepth?: number;
  treeMinSamplesLeaf?: number;
  gbdtRounds?: number;
  gbdtLearningRate?: number;
  /** Piecewise-linear leaf tree settings (simulating LightGBM linear_tree=true) */
  linearTreeMaxDepth?: number;
  linearTreeMinSamplesLeaf?: number;
  linearLambda?: number;
  seed?: number;
}

export interface OlsModel1d {
  intercept: number;
  slope: number;
  predict: (x: number) => number;
}

export interface FlatTreeNode1d {
  isLeaf: boolean;
  value: number;
  threshold: number;
  left: FlatTreeNode1d | null;
  right: FlatTreeNode1d | null;
}

export interface FlatGbdtModel1d {
  baseValue: number;
  learningRate: number;
  trees: FlatTreeNode1d[];
  trainXMin: number;
  trainXMax: number;
  predict: (x: number) => number;
}

export interface LinearLeafModel1d {
  xMin: number;
  xMax: number;
  xCenter: number;
  intercept: number;
  slope: number;
  sampleCount: number;
}

export interface LinearTreeNode1d {
  isLeaf: boolean;
  threshold: number;
  leaf: LinearLeafModel1d | null;
  left: LinearTreeNode1d | null;
  right: LinearTreeNode1d | null;
}

export interface LinearTreeModel1d {
  root: LinearTreeNode1d;
  leaves: LinearLeafModel1d[];
  predict: (x: number) => number;
}

export interface ExtrapolationEvalPoint {
  x: number;
  yTrue: number;
  olsPred: number;
  treePred: number;
  linearTreePred: number;
  inSupport: boolean;
}

export interface ExtrapolationDomainMetrics {
  olsMse: number;
  treeMse: number;
  linearTreeMse: number;
}

export interface ExtrapolationComparisonResult {
  trainPoints: { x: number; y: number; yTrue: number }[];
  trainXMin: number;
  trainXMax: number;
  evalCurve: ExtrapolationEvalPoint[];
  inDomainMetrics: ExtrapolationDomainMetrics;
  outDomainMetrics: ExtrapolationDomainMetrics;
  olsModel: OlsModel1d;
  flatTreeModel: FlatGbdtModel1d;
  linearTreeModel: LinearTreeModel1d;
}

/** Fit exact 1D Ordinary Least Squares regression y = intercept + slope * x */
export function fitOls1d(
  x: readonly number[],
  y: readonly number[],
): OlsModel1d {
  const n = x.length;
  if (n === 0) return { intercept: 0, slope: 0, predict: () => 0 };
  const mx = mean(x);
  const my = mean(y);
  let sxx = 0;
  let sxy = 0;
  for (let i = 0; i < n; i++) {
    const dx = x[i] - mx;
    sxx += dx * dx;
    sxy += dx * (y[i] - my);
  }
  const slope = sxx > 1e-15 ? sxy / sxx : 0;
  const intercept = my - slope * mx;
  return {
    intercept,
    slope,
    predict: (xv: number) => intercept + slope * xv,
  };
}

function fitFlatTreeNode1d(
  x: readonly number[],
  y: readonly number[],
  sortedIdx: readonly number[],
  depth: number,
  maxDepth: number,
  minSamplesLeaf: number,
): FlatTreeNode1d {
  const n = sortedIdx.length;
  let sumY = 0;
  for (let i = 0; i < n; i++) sumY += y[sortedIdx[i]];
  const leafMean = n > 0 ? sumY / n : 0;

  if (depth >= maxDepth || n < 2 * minSamplesLeaf) {
    return {
      isLeaf: true,
      value: leafMean,
      threshold: 0,
      left: null,
      right: null,
    };
  }

  const parentScore = (sumY * sumY) / n;
  let bestGain = 1e-12;
  let bestSplitPos = -1;
  let bestThreshold = 0;
  let sumL = 0;

  for (let i = 0; i < n - 1; i++) {
    const idx = sortedIdx[i];
    sumL += y[idx];
    const nL = i + 1;
    const nR = n - nL;
    const nextIdx = sortedIdx[i + 1];
    if (x[idx] === x[nextIdx]) continue;
    if (nL < minSamplesLeaf || nR < minSamplesLeaf) continue;

    const sumR = sumY - sumL;
    const gain = (sumL * sumL) / nL + (sumR * sumR) / nR - parentScore;
    if (gain > bestGain) {
      bestGain = gain;
      bestSplitPos = i + 1;
      bestThreshold = 0.5 * (x[idx] + x[nextIdx]);
    }
  }

  if (bestSplitPos === -1) {
    return {
      isLeaf: true,
      value: leafMean,
      threshold: 0,
      left: null,
      right: null,
    };
  }

  return {
    isLeaf: false,
    value: leafMean,
    threshold: bestThreshold,
    left: fitFlatTreeNode1d(
      x,
      y,
      sortedIdx.slice(0, bestSplitPos),
      depth + 1,
      maxDepth,
      minSamplesLeaf,
    ),
    right: fitFlatTreeNode1d(
      x,
      y,
      sortedIdx.slice(bestSplitPos),
      depth + 1,
      maxDepth,
      minSamplesLeaf,
    ),
  };
}

function predictFlatNode1d(node: FlatTreeNode1d, x: number): number {
  let curr = node;
  while (!curr.isLeaf) {
    curr = x <= curr.threshold ? curr.left! : curr.right!;
  }
  return curr.value;
}

/**
 * Fit a real standard piecewise-constant 1D GBDT (or single CART if nRounds = 1).
 * Guaranteed strictly flat (zero slope) outside [min(xTrain), max(xTrain)].
 */
export function fitPiecewiseConstantGbdt1d(
  x: readonly number[],
  y: readonly number[],
  options: {
    maxDepth?: number;
    minSamplesLeaf?: number;
    nRounds?: number;
    learningRate?: number;
  } = {},
): FlatGbdtModel1d {
  const n = x.length;
  const maxDepth = Math.max(1, Math.floor(options.maxDepth ?? 4));
  const minSamplesLeaf = Math.max(1, Math.floor(options.minSamplesLeaf ?? 4));
  const nRounds = Math.max(1, Math.floor(options.nRounds ?? 20));
  const learningRate = options.learningRate ?? 0.15;

  const sortedIdx = Array.from({ length: n }, (_, i) => i).sort(
    (a, b) => x[a] - x[b],
  );
  const trainXMin = n > 0 ? x[sortedIdx[0]] : 0;
  const trainXMax = n > 0 ? x[sortedIdx[n - 1]] : 0;

  const baseValue = mean(y);
  const residuals = y.map((yi) => yi - baseValue);
  const trees: FlatTreeNode1d[] = [];

  for (let m = 0; m < nRounds; m++) {
    const tree = fitFlatTreeNode1d(
      x,
      residuals,
      sortedIdx,
      0,
      maxDepth,
      minSamplesLeaf,
    );
    trees.push(tree);
    for (let i = 0; i < n; i++) {
      residuals[i] -= learningRate * predictFlatNode1d(tree, x[i]);
    }
  }

  return {
    baseValue,
    learningRate,
    trees,
    trainXMin,
    trainXMax,
    predict: (xv: number) => {
      let pred = baseValue;
      for (let m = 0; m < trees.length; m++) {
        pred += learningRate * predictFlatNode1d(trees[m], xv);
      }
      return pred;
    },
  };
}

function fitLocalRidgeLeaf(
  x: readonly number[],
  y: readonly number[],
  sortedIdx: readonly number[],
  linearLambda: number,
): { leaf: LinearLeafModel1d; sse: number } {
  const n = sortedIdx.length;
  if (n === 0) {
    return {
      leaf: {
        xMin: 0,
        xMax: 0,
        xCenter: 0,
        intercept: 0,
        slope: 0,
        sampleCount: 0,
      },
      sse: 0,
    };
  }

  let sx = 0;
  let sy = 0;
  for (let i = 0; i < n; i++) {
    sx += x[sortedIdx[i]];
    sy += y[sortedIdx[i]];
  }
  const xCenter = sx / n;
  const yCenter = sy / n;

  let sxx = 0;
  let sxy = 0;
  for (let i = 0; i < n; i++) {
    const dx = x[sortedIdx[i]] - xCenter;
    sxx += dx * dx;
    sxy += dx * (y[sortedIdx[i]] - yCenter);
  }
  const denom = sxx + Math.max(0, linearLambda);
  const slope = denom > 1e-15 ? sxy / denom : 0;
  const intercept = yCenter;

  let sse = 0;
  for (let i = 0; i < n; i++) {
    const idx = sortedIdx[i];
    const pred = intercept + slope * (x[idx] - xCenter);
    const err = y[idx] - pred;
    sse += err * err;
  }

  return {
    leaf: {
      xMin: x[sortedIdx[0]],
      xMax: x[sortedIdx[n - 1]],
      xCenter,
      intercept,
      slope,
      sampleCount: n,
    },
    sse,
  };
}

function fitLinearTreeNode1d(
  x: readonly number[],
  y: readonly number[],
  sortedIdx: readonly number[],
  depth: number,
  maxDepth: number,
  minSamplesLeaf: number,
  linearLambda: number,
  leavesOut: LinearLeafModel1d[],
): LinearTreeNode1d {
  const n = sortedIdx.length;
  const parentFit = fitLocalRidgeLeaf(x, y, sortedIdx, linearLambda);

  if (depth >= maxDepth || n < 2 * minSamplesLeaf) {
    leavesOut.push(parentFit.leaf);
    return {
      isLeaf: true,
      threshold: 0,
      leaf: parentFit.leaf,
      left: null,
      right: null,
    };
  }

  let bestGain = 1e-12;
  let bestSplitPos = -1;
  let bestThreshold = 0;

  for (let i = minSamplesLeaf - 1; i < n - minSamplesLeaf; i++) {
    const idx = sortedIdx[i];
    const nextIdx = sortedIdx[i + 1];
    if (x[idx] === x[nextIdx]) continue;

    const leftFit = fitLocalRidgeLeaf(
      x,
      y,
      sortedIdx.slice(0, i + 1),
      linearLambda,
    );
    const rightFit = fitLocalRidgeLeaf(
      x,
      y,
      sortedIdx.slice(i + 1),
      linearLambda,
    );
    const gain = parentFit.sse - (leftFit.sse + rightFit.sse);
    if (gain > bestGain) {
      bestGain = gain;
      bestSplitPos = i + 1;
      bestThreshold = 0.5 * (x[idx] + x[nextIdx]);
    }
  }

  if (bestSplitPos === -1) {
    leavesOut.push(parentFit.leaf);
    return {
      isLeaf: true,
      threshold: 0,
      leaf: parentFit.leaf,
      left: null,
      right: null,
    };
  }

  const left = fitLinearTreeNode1d(
    x,
    y,
    sortedIdx.slice(0, bestSplitPos),
    depth + 1,
    maxDepth,
    minSamplesLeaf,
    linearLambda,
    leavesOut,
  );
  const right = fitLinearTreeNode1d(
    x,
    y,
    sortedIdx.slice(bestSplitPos),
    depth + 1,
    maxDepth,
    minSamplesLeaf,
    linearLambda,
    leavesOut,
  );

  return {
    isLeaf: false,
    threshold: bestThreshold,
    leaf: null,
    left,
    right,
  };
}

/**
 * Fit a piecewise-linear leaf regression tree simulating LightGBM `linear_tree=true`
 * with ridge slope penalty `linearLambda`.
 */
export function fitPiecewiseLinearTree1d(
  x: readonly number[],
  y: readonly number[],
  options: {
    maxDepth?: number;
    minSamplesLeaf?: number;
    linearLambda?: number;
  } = {},
): LinearTreeModel1d {
  const n = x.length;
  const maxDepth = Math.max(1, Math.floor(options.maxDepth ?? 3));
  const minSamplesLeaf = Math.max(2, Math.floor(options.minSamplesLeaf ?? 10));
  const linearLambda = Math.max(0, options.linearLambda ?? 0.01);

  const sortedIdx = Array.from({ length: n }, (_, i) => i).sort(
    (a, b) => x[a] - x[b],
  );
  const leaves: LinearLeafModel1d[] = [];
  const root = fitLinearTreeNode1d(
    x,
    y,
    sortedIdx,
    0,
    maxDepth,
    minSamplesLeaf,
    linearLambda,
    leaves,
  );

  const predict = (xv: number): number => {
    let curr = root;
    while (!curr.isLeaf) {
      curr = xv <= curr.threshold ? curr.left! : curr.right!;
    }
    const lf = curr.leaf!;
    return lf.intercept + lf.slope * (xv - lf.xCenter);
  };

  return { root, leaves, predict };
}

/**
 * Run the full Module 10 Extrapolation & Drift comparison across x in [evalMin, evalMax].
 */
export function runExtrapolationComparison(
  config: ExtrapolationConfig = {},
): ExtrapolationComparisonResult {
  const nTrain = Math.max(16, Math.floor(config.nTrain ?? 80));
  const trainMin = config.trainMin ?? 0;
  const trainMax = config.trainMax ?? 10;
  const evalMin = config.evalMin ?? -4;
  const evalMax = config.evalMax ?? 18;
  const evalSteps = Math.max(20, Math.floor(config.evalSteps ?? 111));
  const slope = config.slope ?? 1.8;
  const intercept = config.intercept ?? 1.0;
  const nonlinearity = config.nonlinearity ?? 1.2;
  const noiseStd = Math.max(0, config.noiseStd ?? 0.6);
  const seed = config.seed ?? 42;

  const trueFn = (x: number): number =>
    slope * x + intercept + nonlinearity * Math.sin(x);

  const rng = createRng(seed);
  const xTrain: number[] = new Array(nTrain);
  const yTrain: number[] = new Array(nTrain);
  const trainPoints: { x: number; y: number; yTrue: number }[] = new Array(
    nTrain,
  );

  for (let i = 0; i < nTrain; i++) {
    // Stratified jitter across [trainMin, trainMax] for clean domain coverage
    const u = (i + 0.15 + 0.7 * rng.next()) / nTrain;
    const x = trainMin + u * (trainMax - trainMin);
    const yTrue = trueFn(x);
    const y = yTrue + noiseStd * rng.normal();
    xTrain[i] = x;
    yTrain[i] = y;
    trainPoints[i] = { x, y, yTrue };
  }

  const trainXMin = Math.min(...xTrain);
  const trainXMax = Math.max(...xTrain);

  const olsModel = fitOls1d(xTrain, yTrain);
  const flatTreeModel = fitPiecewiseConstantGbdt1d(xTrain, yTrain, {
    maxDepth: config.treeMaxDepth ?? 4,
    minSamplesLeaf: config.treeMinSamplesLeaf ?? 4,
    nRounds: config.gbdtRounds ?? 20,
    learningRate: config.gbdtLearningRate ?? 0.15,
  });
  const linearTreeModel = fitPiecewiseLinearTree1d(xTrain, yTrain, {
    maxDepth: config.linearTreeMaxDepth ?? 3,
    minSamplesLeaf: config.linearTreeMinSamplesLeaf ?? 10,
    linearLambda: config.linearLambda ?? 0.01,
  });

  const evalCurve: ExtrapolationEvalPoint[] = new Array(evalSteps);
  let inCount = 0;
  let inOlsSq = 0;
  let inTreeSq = 0;
  let inLinSq = 0;
  let outCount = 0;
  let outOlsSq = 0;
  let outTreeSq = 0;
  let outLinSq = 0;

  for (let i = 0; i < evalSteps; i++) {
    const x =
      evalSteps > 1
        ? evalMin + (i / (evalSteps - 1)) * (evalMax - evalMin)
        : evalMin;
    const yTrue = trueFn(x);
    const olsPred = olsModel.predict(x);
    const treePred = flatTreeModel.predict(x);
    const linearTreePred = linearTreeModel.predict(x);
    const inSupport = x >= trainXMin && x <= trainXMax;

    evalCurve[i] = { x, yTrue, olsPred, treePred, linearTreePred, inSupport };

    const eOls = (olsPred - yTrue) ** 2;
    const eTree = (treePred - yTrue) ** 2;
    const eLin = (linearTreePred - yTrue) ** 2;
    if (inSupport) {
      inCount++;
      inOlsSq += eOls;
      inTreeSq += eTree;
      inLinSq += eLin;
    } else {
      outCount++;
      outOlsSq += eOls;
      outTreeSq += eTree;
      outLinSq += eLin;
    }
  }

  return {
    trainPoints,
    trainXMin,
    trainXMax,
    evalCurve,
    inDomainMetrics: {
      olsMse: inCount > 0 ? inOlsSq / inCount : 0,
      treeMse: inCount > 0 ? inTreeSq / inCount : 0,
      linearTreeMse: inCount > 0 ? inLinSq / inCount : 0,
    },
    outDomainMetrics: {
      olsMse: outCount > 0 ? outOlsSq / outCount : 0,
      treeMse: outCount > 0 ? outTreeSq / outCount : 0,
      linearTreeMse: outCount > 0 ? outLinSq / outCount : 0,
    },
    olsModel,
    flatTreeModel,
    linearTreeModel,
  };
}

// ---------------------------------------------------------------------------
// SUB-ENGINE B: Probability Calibration, scale_pos_weight & Asymmetric Cost
// ---------------------------------------------------------------------------

/**
 * Per-sample binary Log-Loss (Binary Cross-Entropy, natural log):
 *   -(1/n) * sum [ y_i ln(p_i) + (1 - y_i) ln(1 - p_i) ]
 */
export function computeLogLoss(
  y: readonly number[],
  probs: readonly number[],
): number {
  const n = y.length;
  if (n === 0) return 0;
  let sum = 0;
  for (let i = 0; i < n; i++) {
    const p = clipProb(probs[i]);
    sum -= y[i] * Math.log(p) + (1 - y[i]) * Math.log(1 - p);
  }
  return sum / n;
}

/**
 * Brier Score (strictly proper scoring rule):
 *   (1/n) * sum (p_i - y_i)^2
 */
export function computeBrierScore(
  y: readonly number[],
  probs: readonly number[],
): number {
  const n = y.length;
  if (n === 0) return 0;
  let sum = 0;
  for (let i = 0; i < n; i++) {
    const d = probs[i] - y[i];
    sum += d * d;
  }
  return sum / n;
}

export interface ReliabilityBin {
  binIndex: number;
  binStart: number;
  binEnd: number;
  count: number;
  meanConfidence: number;
  meanAccuracy: number;
  absGap: number;
}

export interface ReliabilityResult {
  ece: number;
  bins: ReliabilityBin[];
}

/**
 * Reliability diagram & Expected Calibration Error (ECE) over `nBins` equal-width bins in [0, 1].
 */
export function computeReliabilityAndEce(
  y: readonly number[],
  probs: readonly number[],
  nBins = 10,
): ReliabilityResult {
  const n = y.length;
  const K = Math.max(2, Math.floor(nBins));
  const counts = new Int32Array(K);
  const sumConf = new Float64Array(K);
  const sumAcc = new Float64Array(K);

  for (let i = 0; i < n; i++) {
    const p = Math.max(0, Math.min(1, probs[i]));
    const b = p >= 1 ? K - 1 : Math.floor(p * K);
    counts[b] += 1;
    sumConf[b] += p;
    sumAcc[b] += y[i];
  }

  const bins: ReliabilityBin[] = new Array(K);
  let ece = 0;
  for (let b = 0; b < K; b++) {
    const count = counts[b];
    const binStart = b / K;
    const binEnd = (b + 1) / K;
    const meanConfidence = count > 0 ? sumConf[b] / count : 0.5 * (binStart + binEnd);
    const meanAccuracy = count > 0 ? sumAcc[b] / count : 0;
    const absGap = count > 0 ? Math.abs(meanAccuracy - meanConfidence) : 0;
    if (n > 0 && count > 0) {
      ece += (count / n) * absGap;
    }
    bins[b] = {
      binIndex: b,
      binStart,
      binEnd,
      count,
      meanConfidence,
      meanAccuracy,
      absGap,
    };
  }

  return { ece, bins };
}

/**
 * Exact tie-safe trapezoidal ROC AUC.
 * Strictly invariant to any strictly increasing monotonic transform of `scores`.
 */
export function computeRocAuc(
  y: readonly number[],
  scores: readonly number[],
): number {
  const n = y.length;
  if (n === 0) return 0.5;
  let totalPos = 0;
  let totalNeg = 0;
  for (let i = 0; i < n; i++) {
    if (y[i] >= 0.5) totalPos++;
    else totalNeg++;
  }
  if (totalPos === 0 || totalNeg === 0) return 0.5;

  const order = Array.from({ length: n }, (_, i) => i).sort(
    (a, b) => scores[b] - scores[a],
  );

  let tp = 0;
  let area = 0;
  let i = 0;
  while (i < n) {
    const currentScore = scores[order[i]];
    let dTp = 0;
    let dFp = 0;
    while (i < n && scores[order[i]] === currentScore) {
      if (y[order[i]] >= 0.5) dTp++;
      else dFp++;
      i++;
    }
    const prevTp = tp;
    tp += dTp;
    // Exact trapezoid area in (FP, TP) space: dFp * (prevTp + tp) / 2
    area += dFp * 0.5 * (prevTp + tp);
  }

  return area / (totalPos * totalNeg);
}

/**
 * Transform raw log-odds z via temperature scaling T and positive class weight w+:
 *   z'_i = z_i / T + ln(w+),   p_i = sigmoid(z'_i)
 */
export function applyLogitTransform(
  logOdds: readonly number[],
  temperature = 1.0,
  scalePosWeight = 1.0,
): { adjustedLogOdds: number[]; probs: number[] } {
  const T = Math.max(1e-4, temperature);
  const wPos = Math.max(1e-6, scalePosWeight);
  const shift = Math.log(wPos);
  const n = logOdds.length;
  const adjustedLogOdds = new Array<number>(n);
  const probs = new Array<number>(n);
  for (let i = 0; i < n; i++) {
    const zPrime = logOdds[i] / T + shift;
    adjustedLogOdds[i] = zPrime;
    probs[i] = sigmoid(zPrime);
  }
  return { adjustedLogOdds, probs };
}

/**
 * Exact Bayesian optimal decision threshold under asymmetric misclassification costs:
 *   t* = cFP / (cFP + cFN)
 */
export function computeOptimalThreshold(costFp: number, costFn: number): number {
  const cfp = Math.max(0, costFp);
  const cfn = Math.max(0, costFn);
  const sum = cfp + cfn;
  if (sum <= 0) return 0.5;
  return cfp / sum;
}

export interface ConfusionAndCostMetrics {
  threshold: number;
  tp: number;
  fp: number;
  tn: number;
  fn: number;
  accuracy: number;
  errorRate: number;
  /** False Negative Rate = FN / (TP + FN) (missed-positive rate) */
  fnRate: number;
  /** False Positive Rate = FP / (FP + TN) */
  fpRate: number;
  precision: number;
  recall: number;
  totalCost: number;
  expectedCost: number;
}

/**
 * Compute confusion matrix and expected misclassification cost at threshold `t`.
 */
export function computeConfusionAndCost(
  y: readonly number[],
  probs: readonly number[],
  threshold: number,
  costFp: number,
  costFn: number,
): ConfusionAndCostMetrics {
  const n = y.length;
  let tp = 0;
  let fp = 0;
  let tn = 0;
  let fn = 0;
  for (let i = 0; i < n; i++) {
    const predPos = probs[i] >= threshold;
    const isPos = y[i] >= 0.5;
    if (predPos && isPos) tp++;
    else if (predPos && !isPos) fp++;
    else if (!predPos && isPos) fn++;
    else tn++;
  }
  const totalPos = tp + fn;
  const totalNeg = tn + fp;
  const totalPredPos = tp + fp;
  const totalCost = fp * costFp + fn * costFn;

  return {
    threshold,
    tp,
    fp,
    tn,
    fn,
    accuracy: n > 0 ? (tp + tn) / n : 0,
    errorRate: n > 0 ? (fp + fn) / n : 0,
    fnRate: totalPos > 0 ? fn / totalPos : 0,
    fpRate: totalNeg > 0 ? fp / totalNeg : 0,
    precision: totalPredPos > 0 ? tp / totalPredPos : 0,
    recall: totalPos > 0 ? tp / totalPos : 0,
    totalCost,
    expectedCost: n > 0 ? totalCost / n : 0,
  };
}

export interface CalibrationDataset {
  y: number[];
  rawLogOdds: number[];
  trueProbs: number[];
  positiveRate: number;
}

/**
 * Generate a genuinely calibrated binary classification dataset (e.g., credit default)
 * where y_i ~ Bernoulli(sigmoid(z_i)), so T = 1 and scalePosWeight = 1 sit cleanly
 * on the 45-degree reliability diagonal.
 */
export function generateCalibrationDataset(
  options: {
    n?: number;
    /** Prior log-odds intercept (e.g. -2.2 gives ~10% positive rate; -3.3 gives ~3.5%) */
    priorLogit?: number;
    signalStd?: number;
    seed?: number;
  } = {},
): CalibrationDataset {
  const n = Math.max(50, Math.floor(options.n ?? 1200));
  const priorLogit = options.priorLogit ?? -2.0;
  const signalStd = Math.max(0.2, options.signalStd ?? 1.9);
  const seed = options.seed ?? 42;

  const rng = createRng(seed);
  const y = new Array<number>(n);
  const rawLogOdds = new Array<number>(n);
  const trueProbs = new Array<number>(n);
  let posCount = 0;

  for (let i = 0; i < n; i++) {
    const z = priorLogit + signalStd * rng.normal();
    const p = sigmoid(z);
    const label = rng.next() < p ? 1 : 0;
    rawLogOdds[i] = z;
    trueProbs[i] = p;
    y[i] = label;
    posCount += label;
  }

  return {
    y,
    rawLogOdds,
    trueProbs,
    positiveRate: posCount / n,
  };
}

export interface CalibrationEvalOptions {
  temperature?: number;
  scalePosWeight?: number;
  threshold?: number;
  costFp?: number;
  costFn?: number;
  nBins?: number;
  sweepPoints?: number;
}

export interface ThresholdSweepPoint {
  threshold: number;
  expectedCost: number;
  fnRate: number;
  fpRate: number;
  errorRate: number;
}

export interface CalibrationEvalResult {
  temperature: number;
  scalePosWeight: number;
  adjustedLogOdds: number[];
  probs: number[];
  logLoss: number;
  brierScore: number;
  ece: number;
  reliabilityBins: ReliabilityBin[];
  auc: number;
  confusion: ConfusionAndCostMetrics;
  optimalThreshold: number;
  optimalConfusion: ConfusionAndCostMetrics;
  thresholdSweep: ThresholdSweepPoint[];
  meanPredictedProb: number;
  empiricalPositiveRate: number;
}

/**
 * Full Module 10 Sub-engine B evaluator: applies temperature scaling and
 * `scale_pos_weight` distortion to raw log-odds, returning calibration metrics,
 * reliability diagram bins, exact AUC, confusion/cost at current & optimal thresholds,
 * and a full threshold-sweep cost curve.
 */
export function evaluateCalibrationAndCost(
  y: readonly number[],
  rawLogOdds: readonly number[],
  options: CalibrationEvalOptions = {},
): CalibrationEvalResult {
  const temperature = Math.max(1e-4, options.temperature ?? 1.0);
  const scalePosWeight = Math.max(1e-6, options.scalePosWeight ?? 1.0);
  const costFp = Math.max(0, options.costFp ?? 1.0);
  const costFn = Math.max(0, options.costFn ?? 4.0);
  const threshold = Math.max(0, Math.min(1, options.threshold ?? 0.5));
  const nBins = Math.max(2, Math.floor(options.nBins ?? 10));
  const sweepPoints = Math.max(11, Math.floor(options.sweepPoints ?? 49));

  const { adjustedLogOdds, probs } = applyLogitTransform(
    rawLogOdds,
    temperature,
    scalePosWeight,
  );
  const logLoss = computeLogLoss(y, probs);
  const brierScore = computeBrierScore(y, probs);
  const { ece, bins: reliabilityBins } = computeReliabilityAndEce(
    y,
    probs,
    nBins,
  );
  // Compute ROC AUC on adjustedLogOdds (strictly monotonic with probs, immune to float64 sigmoid saturation)
  const auc = computeRocAuc(y, adjustedLogOdds);

  const optimalThreshold = computeOptimalThreshold(costFp, costFn);
  const confusion = computeConfusionAndCost(y, probs, threshold, costFp, costFn);
  const optimalConfusion = computeConfusionAndCost(
    y,
    probs,
    optimalThreshold,
    costFp,
    costFn,
  );

  const thresholdSweep: ThresholdSweepPoint[] = new Array(sweepPoints);
  for (let i = 0; i < sweepPoints; i++) {
    const t = 0.02 + (i / (sweepPoints - 1)) * 0.96;
    const c = computeConfusionAndCost(y, probs, t, costFp, costFn);
    thresholdSweep[i] = {
      threshold: t,
      expectedCost: c.expectedCost,
      fnRate: c.fnRate,
      fpRate: c.fpRate,
      errorRate: c.errorRate,
    };
  }

  return {
    temperature,
    scalePosWeight,
    adjustedLogOdds,
    probs,
    logLoss,
    brierScore,
    ece,
    reliabilityBins,
    auc,
    confusion,
    optimalThreshold,
    optimalConfusion,
    thresholdSweep,
    meanPredictedProb: mean(probs),
    empiricalPositiveRate: mean(y),
  };
}
