/**
 * Sim 2 (Module 2): Bias-Variance Orthogonal Resampling Decomposition Engine.
 *
 * Implements real multi-round (R rounds) resampling decomposition for both:
 *  - 1D Polynomial Regression (degree = 1..12, optional ridge lambda)
 *  - 1D KNN Regressor (k = 1..nTrain)
 *
 * Satisfies the exact Pythagorean identity to machine precision (< 1e-12):
 *   Bias^2(x) + Var(x) + sigma^2 === ExpectedTestMSE_exact(x)
 *
 * Grounded in [Doc01-ISLP, Eq. 2.7, Fig. 2.12, Fig. 2.14–2.17].
 */

import { createRng, mean } from './prng';
import {
  createLinearGrid,
  evaluateSignal,
  fitPolynomialRegression,
  type SignalPreset,
} from './modelComplexity';

export type BiasVarianceModelType = 'poly' | 'knn';

export type BiasVariancePreset = SignalPreset | 'sine';

export function evaluateBvSignal(
  preset: BiasVariancePreset,
  x: number,
  customFn?: (x: number) => number,
): number {
  if (customFn) return customFn(x);
  if (preset === 'sine') return Math.sin(Math.PI * x);
  return evaluateSignal(preset, x);
}

/** Exact 1D K-Nearest Neighbors regressor */
export function predictKnn1D(
  trainX: readonly number[],
  trainY: readonly number[],
  queryX: number,
  k: number,
): number {
  const n = trainX.length;
  if (n === 0) return 0;
  const effK = Math.max(1, Math.min(n, Math.floor(k)));

  // Compute squared/absolute distances with deterministic index tie-breaker
  const pairs: Array<{ dist: number; idx: number }> = new Array(n);
  for (let i = 0; i < n; i++) {
    pairs[i] = { dist: Math.abs(trainX[i] - queryX), idx: i };
  }
  pairs.sort((a, b) => (a.dist !== b.dist ? a.dist - b.dist : a.idx - b.idx));

  let sum = 0;
  for (let i = 0; i < effK; i++) {
    sum += trainY[pairs[i].idx];
  }
  return sum / effK;
}

export function predictKnn1DMany(
  trainX: readonly number[],
  trainY: readonly number[],
  queries: readonly number[],
  k: number,
): number[] {
  return queries.map((q) => predictKnn1D(trainX, trainY, q, k));
}

export interface PointBiasVariance {
  x: number;
  trueY: number;
  meanPred: number;
  bias: number;
  biasSquared: number;
  variance: number;
  irreducibleError: number;
  expectedTestMseExact: number;
}

export interface BullseyeDart {
  x: number;
  y: number;
  round: number;
}

export interface BullseyeProjection {
  /** Exact systematic offset (RMS bias) vector from target origin (0, 0) */
  biasCenterX: number;
  biasCenterY: number;
  biasMagnitude: number;
  /** Exact dispersion std = sqrt(variance) */
  stdMagnitude: number;
  /** Individual 2D dart positions whose centroid sits at (biasCenterX, biasCenterY) and RMS spread equals stdMagnitude */
  darts: BullseyeDart[];
}

export interface BiasVarianceConfig {
  modelType: BiasVarianceModelType;
  /** Polynomial degree (1..12) when modelType === 'poly' */
  degree?: number;
  /** Optional ridge penalty when modelType === 'poly' */
  lambda?: number;
  /** Number of nearest neighbors (1..nTrain) when modelType === 'knn' */
  k?: number;
  preset?: BiasVariancePreset;
  /** Optional custom ground-truth function overriding preset */
  trueFn?: (x: number) => number;
  nTrain?: number;
  nRounds?: number;
  noiseStd?: number;
  nGrid?: number;
  gridRange?: [number, number];
  maxSampleCurves?: number;
  samplingMode?: 'stratified' | 'uniform';
  seed?: number;
}

export interface BiasVarianceResult {
  modelType: BiasVarianceModelType;
  complexity: number;
  nTrain: number;
  nRounds: number;
  noiseStd: number;
  gridX: number[];
  trueCurve: number[];
  meanCurve: number[];
  sampleCurves: number[][];
  perPoint: PointBiasVariance[];
  /** Grid-averaged exact decomposition terms */
  biasSquared: number;
  variance: number;
  irreducibleError: number;
  expectedTestMseExact: number;
  /** Exact 2D dartboard visualization preserving Bias^2 and Variance */
  bullseye: BullseyeProjection;
}

/**
 * Construct an isometric 2D dartboard projection preserving exact
 * biasMagnitude = sqrt(biasSquared) and stdMagnitude = sqrt(variance).
 */
function buildBullseyeProjection(
  biasSquared: number,
  varianceVal: number,
  nDarts: number,
  seed: number,
): BullseyeProjection {
  const biasMagnitude = Math.sqrt(Math.max(0, biasSquared));
  const stdMagnitude = Math.sqrt(Math.max(0, varianceVal));
  const angle = Math.PI / 5; // 36 deg offset for clear visual readability
  const biasCenterX = biasMagnitude * Math.cos(angle);
  const biasCenterY = biasMagnitude * Math.sin(angle);

  const count = Math.max(4, Math.floor(nDarts));
  const rng = createRng((seed ^ 0x9e3779b9) >>> 0);

  const rawX = new Array<number>(count);
  const rawY = new Array<number>(count);
  for (let i = 0; i < count; i++) {
    rawX[i] = rng.normal();
    rawY[i] = rng.normal();
  }

  // Zero-center raw offsets so dart centroid sits at exact (biasCenterX, biasCenterY)
  const mx = mean(rawX);
  const my = mean(rawY);
  let meanSqRadius = 0;
  for (let i = 0; i < count; i++) {
    rawX[i] -= mx;
    rawY[i] -= my;
    meanSqRadius += rawX[i] * rawX[i] + rawY[i] * rawY[i];
  }
  meanSqRadius /= count;

  const scale = meanSqRadius > 1e-15 ? stdMagnitude / Math.sqrt(meanSqRadius) : 0;
  const darts: BullseyeDart[] = new Array(count);
  for (let i = 0; i < count; i++) {
    darts[i] = {
      x: biasCenterX + rawX[i] * scale,
      y: biasCenterY + rawY[i] * scale,
      round: i,
    };
  }

  return {
    biasCenterX,
    biasCenterY,
    biasMagnitude,
    stdMagnitude,
    darts,
  };
}

/**
 * Run exact multi-round resampling Bias-Variance decomposition.
 */
export function runBiasVarianceDecomposition(
  config: BiasVarianceConfig,
): BiasVarianceResult {
  const modelType = config.modelType;
  const preset: BiasVariancePreset = config.preset ?? 'sine_quad';
  const nTrain = Math.max(4, Math.floor(config.nTrain ?? 30));
  const nRounds = Math.max(1, Math.floor(config.nRounds ?? 50));
  const noiseStd = Math.max(0, config.noiseStd ?? 0.35);
  const nGrid = Math.max(11, Math.floor(config.nGrid ?? 61));
  const [gMin, gMax] = config.gridRange ?? [-0.92, 0.92];
  const maxSampleCurves = Math.max(1, Math.floor(config.maxSampleCurves ?? 20));
  const samplingMode = config.samplingMode ?? 'stratified';
  const seed = config.seed ?? 101;
  const lambda = Math.max(0, config.lambda ?? 0);

  const degree = Math.max(1, Math.min(12, Math.floor(config.degree ?? 3)));
  const k = Math.max(1, Math.min(nTrain, Math.floor(config.k ?? 5)));
  const complexity = modelType === 'poly' ? degree : k;

  const rng = createRng(seed);
  const gridX = createLinearGrid(gMin, gMax, nGrid);
  const trueCurve = gridX.map((x) => evaluateBvSignal(preset, x, config.trueFn));

  const allPreds: number[][] = new Array(nRounds);
  const trainX = new Array<number>(nTrain);
  const trainY = new Array<number>(nTrain);

  for (let r = 0; r < nRounds; r++) {
    for (let i = 0; i < nTrain; i++) {
      const x =
        samplingMode === 'stratified'
          ? -1 + (2 * (i + rng.next())) / nTrain
          : -1 + 2 * rng.next();
      trainX[i] = x;
      trainY[i] = evaluateBvSignal(preset, x, config.trueFn) + noiseStd * rng.normal();
    }

    if (modelType === 'poly') {
      const model = fitPolynomialRegression(trainX, trainY, degree, lambda);
      allPreds[r] = model.predictMany(gridX);
    } else {
      allPreds[r] = predictKnn1DMany(trainX, trainY, gridX, k);
    }
  }

  const irreducibleError = noiseStd * noiseStd;
  const perPoint: PointBiasVariance[] = new Array(nGrid);
  const meanCurve = new Array<number>(nGrid);

  let sumBiasSq = 0;
  let sumVar = 0;
  let sumExpectedMse = 0;

  for (let g = 0; g < nGrid; g++) {
    const fTrue = trueCurve[g];
    let sumPred = 0;
    for (let r = 0; r < nRounds; r++) {
      sumPred += allPreds[r][g];
    }
    const meanPred = sumPred / nRounds;
    meanCurve[g] = meanPred;

    const bias = meanPred - fTrue;
    const biasSquared = bias * bias;

    let sumSqDev = 0;
    let sumSqTrueErr = 0;
    for (let r = 0; r < nRounds; r++) {
      const pred = allPreds[r][g];
      const dev = pred - meanPred;
      const err = pred - fTrue;
      sumSqDev += dev * dev;
      sumSqTrueErr += err * err;
    }

    const varianceVal = sumSqDev / nRounds;
    const expectedTestMseExact = sumSqTrueErr / nRounds + irreducibleError;

    sumBiasSq += biasSquared;
    sumVar += varianceVal;
    sumExpectedMse += expectedTestMseExact;

    perPoint[g] = {
      x: gridX[g],
      trueY: fTrue,
      meanPred,
      bias,
      biasSquared,
      variance: varianceVal,
      irreducibleError,
      expectedTestMseExact,
    };
  }

  const biasSquared = sumBiasSq / nGrid;
  const varianceVal = sumVar / nGrid;
  const expectedTestMseExact = sumExpectedMse / nGrid;

  const sampleCurves = allPreds.slice(0, Math.min(maxSampleCurves, nRounds));
  const bullseye = buildBullseyeProjection(
    biasSquared,
    varianceVal,
    Math.min(24, Math.max(12, nRounds)),
    seed + complexity * 17,
  );

  return {
    modelType,
    complexity,
    nTrain,
    nRounds,
    noiseStd,
    gridX,
    trueCurve,
    meanCurve,
    sampleCurves,
    perPoint,
    biasSquared,
    variance: varianceVal,
    irreducibleError,
    expectedTestMseExact,
    bullseye,
  };
}

export interface BiasVarianceSweepPoint {
  complexity: number;
  /** Flexibility index: degree for poly, 1/k for KNN (higher = more flexible) */
  flexibility: number;
  label: string;
  biasSquared: number;
  variance: number;
  irreducibleError: number;
  expectedTestMseExact: number;
}

export interface BiasVarianceSweepConfig {
  modelType: BiasVarianceModelType;
  complexities?: readonly number[];
  preset?: BiasVariancePreset;
  trueFn?: (x: number) => number;
  nTrain?: number;
  nRounds?: number;
  noiseStd?: number;
  lambda?: number;
  nGrid?: number;
  samplingMode?: 'stratified' | 'uniform';
  seed?: number;
}

export interface BiasVarianceSweepResult {
  modelType: BiasVarianceModelType;
  points: BiasVarianceSweepPoint[];
  optimalComplexity: number;
}

/**
 * Sweep model complexity (polynomial degrees 1..10 or KNN K values) using
 * identical resampled datasets (common random numbers) for smooth U-shaped curves.
 */
export function runBiasVarianceSweep(
  config: BiasVarianceSweepConfig,
): BiasVarianceSweepResult {
  const nTrain = Math.max(4, Math.floor(config.nTrain ?? 30));
  const defaultComplexities =
    config.modelType === 'poly'
      ? [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
      : [1, 2, 3, 5, 8, 12, 18, 25].filter((k) => k <= nTrain);

  const complexities = (config.complexities ?? defaultComplexities).map((c) =>
    config.modelType === 'poly'
      ? Math.max(1, Math.min(12, Math.floor(c)))
      : Math.max(1, Math.min(nTrain, Math.floor(c))),
  );

  const seed = config.seed ?? 101;
  const points: BiasVarianceSweepPoint[] = complexities.map((c) => {
    const res = runBiasVarianceDecomposition({
      modelType: config.modelType,
      degree: config.modelType === 'poly' ? c : undefined,
      k: config.modelType === 'knn' ? c : undefined,
      lambda: config.lambda,
      preset: config.preset,
      trueFn: config.trueFn,
      nTrain,
      nRounds: config.nRounds ?? 40,
      noiseStd: config.noiseStd ?? 0.35,
      nGrid: config.nGrid ?? 41,
      samplingMode: config.samplingMode,
      maxSampleCurves: 1,
      seed,
    });
    return {
      complexity: c,
      flexibility: config.modelType === 'poly' ? c : 1 / c,
      label: config.modelType === 'poly' ? `d=${c}` : `K=${c}`,
      biasSquared: res.biasSquared,
      variance: res.variance,
      irreducibleError: res.irreducibleError,
      expectedTestMseExact: res.expectedTestMseExact,
    };
  });

  let optimalComplexity = points[0]?.complexity ?? 1;
  let bestMse = points[0]?.expectedTestMseExact ?? Infinity;
  for (let i = 1; i < points.length; i++) {
    if (points[i].expectedTestMseExact < bestMse) {
      bestMse = points[i].expectedTestMseExact;
      optimalComplexity = points[i].complexity;
    }
  }

  return {
    modelType: config.modelType,
    points,
    optimalComplexity,
  };
}
