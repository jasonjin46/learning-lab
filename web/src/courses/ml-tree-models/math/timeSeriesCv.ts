/**
 * Module 8 (Sim 8): Time-Series Autocorrelation Leakage, Purged Walk-Forward CV & FWER Engine
 *
 * Implements:
 *  - Stationary AR(1) latent-regime + multi-horizon forward-return generator
 *  - Three real CV splitters: Random K-Fold, Naive Walk-Forward (gap = 0),
 *    and Purged + Embargoed Walk-Forward (strictly enforcing max(train) + h + e <= min(val))
 *  - Real regression tree (small GBDT) & Ridge learners evaluated side-by-side
 *    against an untouched future holdout block to quantify exact CV optimism bias
 *  - Exact multiple-testing FWER formula: 1 - (1 - alpha)^m ([Doc01-ISLP, Ch.13])
 *
 * Zero React/DOM dependencies; deterministic via ./prng.
 */

import { createRng, mean, solveLinearSystem } from './prng';

// ---------------------------------------------------------------------------
// 1. Multiple-Testing Family-Wise Error Rate (ISLP Ch.13)
// ---------------------------------------------------------------------------

/**
 * Exact Family-Wise Error Rate under m independent true-null tests at level alpha:
 *   FWER(alpha, m) = 1 - (1 - alpha)^m
 */
export function computeFwer(alpha: number, m: number): number {
  if (m <= 0 || alpha <= 0) return 0;
  if (alpha >= 1) return 1;
  return 1 - Math.pow(1 - alpha, m);
}

// ---------------------------------------------------------------------------
// 2. AR(1) Latent-Regime + Multi-Horizon Forward Return Series Generator
// ---------------------------------------------------------------------------

export interface TimeSeriesConfig {
  /** Number of usable labeled observations (t = 0 .. T - 1) */
  T?: number;
  /** AR(1) persistence parameter phi in [0, 0.98] */
  phi?: number;
  /** Forward return accumulation horizon h >= 1 (y_t = sum_{k=1..h} r_{t+k}) */
  horizon?: number;
  /** Per-step idiosyncratic return noise std */
  noiseStd?: number;
  /** Predictive loading of latent state z_t onto next-step return */
  signalStrength?: number;
  /** Number of lagged state features z_t, z_{t-1}, ... */
  nLags?: number;
  seed?: number;
}

export interface TimeSeriesDataset {
  X: number[][];
  y: number[];
  /** Discrete sample timestamps 0 .. T - 1 */
  timestamps: number[];
  /** Latent AR(1) state aligned with timestamps */
  latentState: number[];
  /** Single-step return aligned with timestamps */
  singleReturns: number[];
  /** Label end timestamp t + horizon for each sample */
  labelEndTime: number[];
  featureNames: string[];
  T: number;
  phi: number;
  horizon: number;
  noiseStd: number;
  /** Empirical lag-1 autocorrelation of the target series y_t */
  targetLag1Autocorr: number;
  /** Empirical lag-1 autocorrelation of latent state z_t */
  stateLag1Autocorr: number;
}

function sampleLag1Autocorr(values: readonly number[]): number {
  const n = values.length;
  if (n < 3) return 0;
  const m = mean(values);
  let num = 0;
  let den = 0;
  for (let i = 0; i < n; i++) {
    const d = values[i] - m;
    den += d * d;
    if (i < n - 1) {
      num += d * (values[i + 1] - m);
    }
  }
  return den > 1e-15 ? num / den : 0;
}

/**
 * Generate a causal time-series regression dataset with stationary AR(1)
 * latent state z_t and multi-horizon forward return labels y_t = sum_{k=1..h} r_{t+k}.
 * All features at index t use strictly historical information <= t.
 */
export function generateTimeSeriesData(
  config: TimeSeriesConfig = {},
): TimeSeriesDataset {
  const T = Math.max(60, Math.floor(config.T ?? 260));
  const phi = Math.max(0, Math.min(0.98, config.phi ?? 0.9));
  const horizon = Math.max(1, Math.floor(config.horizon ?? 10));
  const noiseStd = Math.max(0.05, config.noiseStd ?? 1.0);
  const signalStrength = config.signalStrength ?? 0.25;
  const nLags = Math.max(2, Math.floor(config.nLags ?? 3));
  const seed = config.seed ?? 42;

  const rng = createRng(seed);
  const warmup = Math.max(nLags + 5, 10);
  const totalRaw = warmup + T + horizon + 2;

  const zRaw = new Float64Array(totalRaw);
  const rRaw = new Float64Array(totalRaw);
  const innovScale = Math.sqrt(Math.max(1 - phi * phi, 1e-6));

  zRaw[0] = rng.normal();
  rRaw[0] = noiseStd * rng.normal();
  for (let t = 1; t < totalRaw; t++) {
    zRaw[t] = phi * zRaw[t - 1] + innovScale * rng.normal();
    rRaw[t] = signalStrength * zRaw[t - 1] + noiseStd * rng.normal();
  }

  const featureNames: string[] = [];
  for (let lag = 0; lag < nLags; lag++) {
    featureNames.push(lag === 0 ? 'z_t' : `z_t-${lag}`);
  }
  featureNames.push('r_t', 'rolling_ret_5', 'rolling_vol_5');

  const X: number[][] = new Array(T);
  const y: number[] = new Array(T);
  const timestamps: number[] = new Array(T);
  const latentState: number[] = new Array(T);
  const singleReturns: number[] = new Array(T);
  const labelEndTime: number[] = new Array(T);

  for (let i = 0; i < T; i++) {
    const tRaw = warmup + i;
    const row: number[] = [];
    for (let lag = 0; lag < nLags; lag++) {
      row.push(zRaw[tRaw - lag]);
    }
    row.push(rRaw[tRaw]);

    let retSum5 = 0;
    for (let k = 0; k < 5; k++) {
      retSum5 += rRaw[tRaw - k];
    }
    const retMean5 = retSum5 / 5;
    let volSq = 0;
    for (let k = 0; k < 5; k++) {
      const d = rRaw[tRaw - k] - retMean5;
      volSq += d * d;
    }
    row.push(retSum5, Math.sqrt(volSq / 5));

    let fwdReturn = 0;
    for (let k = 1; k <= horizon; k++) {
      fwdReturn += rRaw[tRaw + k];
    }

    X[i] = row;
    y[i] = fwdReturn;
    timestamps[i] = i;
    latentState[i] = zRaw[tRaw];
    singleReturns[i] = rRaw[tRaw];
    labelEndTime[i] = i + horizon;
  }

  return {
    X,
    y,
    timestamps,
    latentState,
    singleReturns,
    labelEndTime,
    featureNames,
    T,
    phi,
    horizon,
    noiseStd,
    targetLag1Autocorr: sampleLag1Autocorr(y),
    stateLag1Autocorr: sampleLag1Autocorr(latentState),
  };
}

// ---------------------------------------------------------------------------
// 3. Three Real CV Splitters with Exact Leakage Auditing
// ---------------------------------------------------------------------------

export interface CvFold {
  foldIndex: number;
  trainIndices: number[];
  valIndices: number[];
  /** Training rows located strictly after min(valIndices) */
  futureTrainCount: number;
  /** Training rows whose forward label [t+1, t+h] overlaps any val row's [v+1, v+h] */
  overlapTrainCount: number;
  /** Unique training rows with either future or horizon-overlap leakage */
  leakedTrainCount: number;
}

function auditFoldLeakage(
  trainIndices: readonly number[],
  valIndices: readonly number[],
  horizon: number,
): {
  futureTrainCount: number;
  overlapTrainCount: number;
  leakedTrainCount: number;
} {
  if (trainIndices.length === 0 || valIndices.length === 0) {
    return { futureTrainCount: 0, overlapTrainCount: 0, leakedTrainCount: 0 };
  }
  let valMin = valIndices[0];
  for (let i = 1; i < valIndices.length; i++) {
    if (valIndices[i] < valMin) valMin = valIndices[i];
  }

  const h = Math.max(1, Math.floor(horizon));
  let futureTrainCount = 0;
  let overlapTrainCount = 0;
  let leakedTrainCount = 0;

  for (let i = 0; i < trainIndices.length; i++) {
    const ti = trainIndices[i];
    const isFuture = ti > valMin;
    let isOverlap = false;
    for (let j = 0; j < valIndices.length; j++) {
      const vi = valIndices[j];
      // Label intervals [ti + 1, ti + h] and [vi + 1, vi + h] overlap iff |ti - vi| < h
      if (Math.abs(ti - vi) < h) {
        isOverlap = true;
        break;
      }
    }
    if (isFuture) futureTrainCount++;
    if (isOverlap) overlapTrainCount++;
    if (isFuture || isOverlap) leakedTrainCount++;
  }

  return { futureTrainCount, overlapTrainCount, leakedTrainCount };
}

/**
 * Standard i.i.d. Random K-Fold splitter (leaky on autocorrelated time series!).
 */
export function randomKFoldSplits(
  n: number,
  k = 5,
  seed = 42,
  horizon = 1,
): CvFold[] {
  const numFolds = Math.max(2, Math.min(n, Math.floor(k)));
  const rng = createRng(seed);
  const shuffled = rng.shuffle(Array.from({ length: n }, (_, i) => i));

  const foldBuckets: number[][] = Array.from({ length: numFolds }, () => []);
  for (let i = 0; i < n; i++) {
    foldBuckets[i % numFolds].push(shuffled[i]);
  }

  const folds: CvFold[] = [];
  for (let f = 0; f < numFolds; f++) {
    const valIndices = foldBuckets[f].slice().sort((a, b) => a - b);
    const valSet = new Set(valIndices);
    const trainIndices: number[] = [];
    for (let i = 0; i < n; i++) {
      if (!valSet.has(i)) trainIndices.push(i);
    }
    const audit = auditFoldLeakage(trainIndices, valIndices, horizon);
    folds.push({
      foldIndex: f,
      trainIndices,
      valIndices,
      ...audit,
    });
  }
  return folds;
}

/**
 * Naive Walk-Forward expanding-window splitter with ZERO purge gap (`gap = 0`).
 * Respects chronological order (`futureTrainCount = 0`), but leaks the last
 * `horizon - 1` training labels directly into the validation period when `horizon > 1`.
 */
export function naiveWalkForwardSplits(
  n: number,
  nSplits = 4,
  horizon = 1,
): CvFold[] {
  const splits = Math.max(1, Math.min(Math.floor(n / 2), Math.floor(nSplits)));
  const blockSize = Math.floor(n / (splits + 1));
  const folds: CvFold[] = [];

  for (let f = 0; f < splits; f++) {
    const valStart = (f + 1) * blockSize;
    const valEnd = f === splits - 1 ? n : valStart + blockSize;
    if (valStart <= 0 || valEnd <= valStart) continue;

    const trainIndices = Array.from({ length: valStart }, (_, i) => i);
    const valIndices = Array.from(
      { length: valEnd - valStart },
      (_, i) => valStart + i,
    );
    const audit = auditFoldLeakage(trainIndices, valIndices, horizon);
    folds.push({
      foldIndex: f,
      trainIndices,
      valIndices,
      ...audit,
    });
  }
  return folds;
}

/**
 * Purged & Embargoed Walk-Forward expanding-window splitter.
 * Strictly guarantees for every fold:
 *   max(trainIndices) + purgeHorizon + embargo <= min(valIndices)
 * and zero intersection between trainIndices and valIndices.
 */
export function purgedWalkForwardSplits(
  n: number,
  nSplits = 4,
  purgeHorizon = 1,
  embargo = 0,
): CvFold[] {
  const h = Math.max(0, Math.floor(purgeHorizon));
  const e = Math.max(0, Math.floor(embargo));
  const gap = h + e;
  const splits = Math.max(1, Math.floor(nSplits));

  // Ensure even the first fold has a reasonable training window before the purge+embargo gap
  const defaultBlock = Math.floor(n / (splits + 1));
  const minInitialTrain = Math.max(1, Math.min(12, Math.floor((n - gap - splits) / 2)));
  const firstValStart = Math.max(
    defaultBlock,
    minInitialTrain + Math.max(1, gap),
  );

  if (firstValStart >= n) {
    throw new Error(
      `Series length n=${n} is too short for purgeHorizon=${h}, embargo=${e}, nSplits=${splits}`,
    );
  }

  const remaining = n - firstValStart;
  const effectiveSplits = Math.max(1, Math.min(splits, remaining));
  const valBlock = Math.floor(remaining / effectiveSplits);

  const folds: CvFold[] = [];
  for (let f = 0; f < effectiveSplits; f++) {
    const valStart = firstValStart + f * valBlock;
    const valEnd = f === effectiveSplits - 1 ? n : valStart + valBlock;
    // Enforce both maxTrainIdx <= valStart - gap AND strict disjointness maxTrainIdx <= valStart - 1
    const maxTrainIdx = Math.min(valStart - 1, valStart - gap);
    if (maxTrainIdx < 0 || valEnd <= valStart) continue;

    const trainIndices = Array.from({ length: maxTrainIdx + 1 }, (_, i) => i);
    const valIndices = Array.from(
      { length: valEnd - valStart },
      (_, i) => valStart + i,
    );
    const audit = auditFoldLeakage(trainIndices, valIndices, Math.max(1, h));
    folds.push({
      foldIndex: f,
      trainIndices,
      valIndices,
      ...audit,
    });
  }
  return folds;
}

// ---------------------------------------------------------------------------
// 4. Real Learners (Shallow CART/GBDT & Ridge) & Side-by-Side CV Experiment
// ---------------------------------------------------------------------------

interface SimpleRegNode {
  isLeaf: boolean;
  value: number;
  feature: number;
  threshold: number;
  left: SimpleRegNode | null;
  right: SimpleRegNode | null;
}

function fitSimpleCartTree(
  X: readonly (readonly number[])[],
  y: readonly number[],
  indices: readonly number[],
  depth: number,
  maxDepth: number,
  minSamplesLeaf: number,
  lambdaL2: number,
): SimpleRegNode {
  const n = indices.length;
  let sumY = 0;
  for (let i = 0; i < n; i++) sumY += y[indices[i]];
  const leafValue = sumY / (n + lambdaL2);

  if (depth >= maxDepth || n < 2 * minSamplesLeaf) {
    return {
      isLeaf: true,
      value: leafValue,
      feature: -1,
      threshold: 0,
      left: null,
      right: null,
    };
  }

  const p = X[0].length;
  const parentScore = (sumY * sumY) / (n + lambdaL2);
  let bestGain = 1e-12;
  let bestFeature = -1;
  let bestThreshold = 0;

  const order = indices.slice();
  for (let f = 0; f < p; f++) {
    order.sort((a, b) => X[a][f] - X[b][f]);
    let sumL = 0;
    for (let i = 0; i < n - 1; i++) {
      const idx = order[i];
      sumL += y[idx];
      const nL = i + 1;
      const nR = n - nL;
      if (X[idx][f] === X[order[i + 1]][f]) continue;
      if (nL < minSamplesLeaf || nR < minSamplesLeaf) continue;
      const sumR = sumY - sumL;
      const gain =
        (sumL * sumL) / (nL + lambdaL2) +
        (sumR * sumR) / (nR + lambdaL2) -
        parentScore;
      if (gain > bestGain) {
        bestGain = gain;
        bestFeature = f;
        bestThreshold = 0.5 * (X[idx][f] + X[order[i + 1]][f]);
      }
    }
  }

  if (bestFeature === -1) {
    return {
      isLeaf: true,
      value: leafValue,
      feature: -1,
      threshold: 0,
      left: null,
      right: null,
    };
  }

  const leftIdx: number[] = [];
  const rightIdx: number[] = [];
  for (let i = 0; i < n; i++) {
    const idx = indices[i];
    if (X[idx][bestFeature] <= bestThreshold) leftIdx.push(idx);
    else rightIdx.push(idx);
  }

  return {
    isLeaf: false,
    value: leafValue,
    feature: bestFeature,
    threshold: bestThreshold,
    left: fitSimpleCartTree(
      X,
      y,
      leftIdx,
      depth + 1,
      maxDepth,
      minSamplesLeaf,
      lambdaL2,
    ),
    right: fitSimpleCartTree(
      X,
      y,
      rightIdx,
      depth + 1,
      maxDepth,
      minSamplesLeaf,
      lambdaL2,
    ),
  };
}

function predictSimpleCart(node: SimpleRegNode, x: readonly number[]): number {
  let curr = node;
  while (!curr.isLeaf) {
    curr = x[curr.feature] <= curr.threshold ? curr.left! : curr.right!;
  }
  return curr.value;
}

interface FittedLearner {
  predict: (x: readonly number[]) => number;
}

function fitLearner(
  X: readonly (readonly number[])[],
  y: readonly number[],
  trainIndices: readonly number[],
  modelType: 'tree' | 'ridge',
  treeMaxDepth: number,
  nTrees: number,
  learningRate: number,
  ridgeLambda: number,
): FittedLearner {
  const n = trainIndices.length;
  if (n === 0) return { predict: () => 0 };

  if (modelType === 'ridge') {
    const p = X[0].length;
    const dim = p + 1; // intercept + p features
    const A: number[][] = Array.from({ length: dim }, () =>
      new Array<number>(dim).fill(0),
    );
    const b = new Array<number>(dim).fill(0);

    for (let k = 0; k < n; k++) {
      const idx = trainIndices[k];
      const row = X[idx];
      const yi = y[idx];
      const phi = [1, ...row];
      for (let i = 0; i < dim; i++) {
        b[i] += phi[i] * yi;
        for (let j = i; j < dim; j++) {
          A[i][j] += phi[i] * phi[j];
        }
      }
    }
    for (let i = 0; i < dim; i++) {
      for (let j = 0; j < i; j++) {
        A[i][j] = A[j][i];
      }
      if (i > 0) A[i][i] += ridgeLambda;
    }
    const weights = solveLinearSystem(A, b);
    return {
      predict: (x: readonly number[]) => {
        let sum = weights[0];
        for (let j = 0; j < p; j++) sum += weights[j + 1] * x[j];
        return sum;
      },
    };
  }

  // Real small GBDT ensemble on trainIndices
  const subY = trainIndices.map((idx) => y[idx]);
  const f0 = mean(subY);
  const residuals = new Float64Array(X.length);
  for (let k = 0; k < n; k++) {
    const idx = trainIndices[k];
    residuals[idx] = y[idx] - f0;
  }

  const trees: SimpleRegNode[] = [];
  const resArr = Array.from(residuals);

  for (let m = 0; m < nTrees; m++) {
    const tree = fitSimpleCartTree(
      X,
      resArr,
      trainIndices,
      0,
      treeMaxDepth,
      2,
      0.5,
    );
    trees.push(tree);
    for (let k = 0; k < n; k++) {
      const idx = trainIndices[k];
      resArr[idx] -= learningRate * predictSimpleCart(tree, X[idx]);
    }
  }

  return {
    predict: (x: readonly number[]) => {
      let pred = f0;
      for (let m = 0; m < trees.length; m++) {
        pred += learningRate * predictSimpleCart(trees[m], x);
      }
      return pred;
    },
  };
}

function evalIndicesMse(
  learner: FittedLearner,
  X: readonly (readonly number[])[],
  y: readonly number[],
  indices: readonly number[],
): number {
  if (indices.length === 0) return 0;
  let sum = 0;
  for (let i = 0; i < indices.length; i++) {
    const idx = indices[i];
    const diff = y[idx] - learner.predict(X[idx]);
    sum += diff * diff;
  }
  return sum / indices.length;
}

export interface EvaluatedFold extends CvFold {
  trainMse: number;
  valMse: number;
}

export interface CvMethodSummary {
  method: 'random-kfold' | 'naive-walk-forward' | 'purged-walk-forward';
  cvMse: number;
  trueFutureMse: number;
  /** Positive optimismBias means CV underestimates true out-of-sample error */
  optimismBias: number;
  /** Relative underestimation (trueFutureMse - cvMse) / trueFutureMse */
  optimismRatio: number;
  folds: EvaluatedFold[];
  avgLeakedTrainCount: number;
  avgOverlapTrainCount: number;
  avgFutureTrainCount: number;
}

export interface TimeSeriesCvExperimentConfig extends TimeSeriesConfig {
  kFolds?: number;
  nSplits?: number;
  embargo?: number;
  holdoutFraction?: number;
  modelType?: 'tree' | 'ridge';
  treeMaxDepth?: number;
  nTrees?: number;
  learningRate?: number;
  ridgeLambda?: number;
}

export interface TimeSeriesCvExperimentResult {
  dataset: TimeSeriesDataset;
  devSize: number;
  holdoutStartIdx: number;
  holdoutSize: number;
  trueFutureMse: number;
  randomKFold: CvMethodSummary;
  naiveWalkForward: CvMethodSummary;
  purgedWalkForward: CvMethodSummary;
}

/**
 * Run a full controlled comparison of Random K-Fold vs Naive Walk-Forward vs
 * Purged+Embargoed Walk-Forward against an untouched future holdout block.
 */
export function runTimeSeriesCvExperiment(
  config: TimeSeriesCvExperimentConfig = {},
): TimeSeriesCvExperimentResult {
  const dataset = generateTimeSeriesData(config);
  const { X, y, T, horizon } = dataset;

  const kFolds = Math.max(2, Math.floor(config.kFolds ?? 5));
  const nSplits = Math.max(2, Math.floor(config.nSplits ?? 4));
  const embargo = Math.max(0, Math.floor(config.embargo ?? 2));
  const holdoutFraction = Math.max(
    0.15,
    Math.min(0.4, config.holdoutFraction ?? 0.25),
  );
  const modelType = config.modelType ?? 'tree';
  const treeMaxDepth = Math.max(1, Math.floor(config.treeMaxDepth ?? 5));
  const nTrees = Math.max(1, Math.floor(config.nTrees ?? 12));
  const learningRate = config.learningRate ?? 0.2;
  const ridgeLambda = config.ridgeLambda ?? 1.0;
  const seed = config.seed ?? 42;

  const gap = horizon + embargo;
  const rawHoldout = Math.max(20, Math.floor(T * holdoutFraction));
  const devSize = Math.max(40, T - rawHoldout - gap);
  const holdoutStartIdx = Math.min(T - 10, devSize + gap);
  const holdoutIndices = Array.from(
    { length: T - holdoutStartIdx },
    (_, i) => holdoutStartIdx + i,
  );
  const devAllIndices = Array.from({ length: devSize }, (_, i) => i);

  // Fit on full development block and test on untouched strictly future holdout
  const holdoutModel = fitLearner(
    X,
    y,
    devAllIndices,
    modelType,
    treeMaxDepth,
    nTrees,
    learningRate,
    ridgeLambda,
  );
  const trueFutureMse = evalIndicesMse(holdoutModel, X, y, holdoutIndices);

  const evaluateStrategy = (
    method: CvMethodSummary['method'],
    rawFolds: CvFold[],
  ): CvMethodSummary => {
    const evaluatedFolds: EvaluatedFold[] = [];
    let weightedValSq = 0;
    let totalValCount = 0;
    let sumLeaked = 0;
    let sumOverlap = 0;
    let sumFuture = 0;

    for (let i = 0; i < rawFolds.length; i++) {
      const fold = rawFolds[i];
      const model = fitLearner(
        X,
        y,
        fold.trainIndices,
        modelType,
        treeMaxDepth,
        nTrees,
        learningRate,
        ridgeLambda,
      );
      const trainMse = evalIndicesMse(model, X, y, fold.trainIndices);
      const valMse = evalIndicesMse(model, X, y, fold.valIndices);
      evaluatedFolds.push({ ...fold, trainMse, valMse });

      weightedValSq += valMse * fold.valIndices.length;
      totalValCount += fold.valIndices.length;
      sumLeaked += fold.leakedTrainCount;
      sumOverlap += fold.overlapTrainCount;
      sumFuture += fold.futureTrainCount;
    }

    const cvMse = totalValCount > 0 ? weightedValSq / totalValCount : 0;
    const optimismBias = trueFutureMse - cvMse;
    const optimismRatio =
      trueFutureMse > 1e-12 ? optimismBias / trueFutureMse : 0;
    const fCount = Math.max(1, evaluatedFolds.length);

    return {
      method,
      cvMse,
      trueFutureMse,
      optimismBias,
      optimismRatio,
      folds: evaluatedFolds,
      avgLeakedTrainCount: sumLeaked / fCount,
      avgOverlapTrainCount: sumOverlap / fCount,
      avgFutureTrainCount: sumFuture / fCount,
    };
  };

  const randomFolds = randomKFoldSplits(devSize, kFolds, seed + 101, horizon);
  const naiveFolds = naiveWalkForwardSplits(devSize, nSplits, horizon);
  const purgedFolds = purgedWalkForwardSplits(
    devSize,
    nSplits,
    horizon,
    embargo,
  );

  return {
    dataset,
    devSize,
    holdoutStartIdx,
    holdoutSize: holdoutIndices.length,
    trueFutureMse,
    randomKFold: evaluateStrategy('random-kfold', randomFolds),
    naiveWalkForward: evaluateStrategy('naive-walk-forward', naiveFolds),
    purgedWalkForward: evaluateStrategy('purged-walk-forward', purgedFolds),
  };
}
