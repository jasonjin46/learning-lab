/**
 * Sim 1 (Module 1): Model Complexity, Irreducible Error, Overfitting & Loss Robustness Engine.
 *
 * Implements real polynomial regression / ridge regression (via centered Chebyshev
 * polynomial basis on x normalized to [-1, 1] and Gaussian elimination with partial pivoting),
 * real IRLS robust regression for L1 and Huber losses, and exact error decomposition.
 *
 * Grounded in [Doc01-ISLP, Eq. 2.1–2.6, Fig. 2.9–2.11] and [Doc02-Friedman2001, Eq. 14–22].
 */

import { createRng, solveLinearSystem } from './prng';

export type SignalPreset = 'sine_quad' | 'linear' | 'step_wave';

export interface SignalPresetInfo {
  id: SignalPreset;
  label: string;
  formula: string;
  description: string;
}

export const SIGNAL_PRESETS: readonly SignalPresetInfo[] = [
  {
    id: 'sine_quad',
    label: '平滑非线性 (Sin + 二次项)',
    formula: 'f(x) = sin(πx) + 0.3x²',
    description: '典型平滑非线性规律，适合观察从欠拟合到最优再到高次震荡过拟合的经典 U 型曲线。',
  },
  {
    id: 'linear',
    label: '纯线性规律',
    formula: 'f(x) = 1.5x + 0.4',
    description: '真实规律就是一条直线，高次多项式毫无偏差红利，只会白白放大方差。',
  },
  {
    id: 'step_wave',
    label: '阶跃波动信号',
    formula: 'f(x) = step(x) + 0.25·sin(2πx)',
    description: '含局部跳变的非平滑规律，低次多项式欠拟合、高次多项式在跳变附近剧烈振铃。',
  },
];

export function evaluateSignal(preset: SignalPreset, x: number): number {
  switch (preset) {
    case 'sine_quad':
      return Math.sin(Math.PI * x) + 0.3 * x * x;
    case 'linear':
      return 1.5 * x + 0.4;
    case 'step_wave': {
      const step = x < -0.3 ? -0.9 : x < 0.35 ? 0.15 : 1.05;
      return step + 0.25 * Math.sin(2 * Math.PI * x);
    }
  }
}

/** Compute residuals r_i = y_i - yHat_i */
export function computeResiduals(
  yTrue: readonly number[],
  yPred: readonly number[],
): number[] {
  const n = Math.min(yTrue.length, yPred.length);
  const res = new Array<number>(n);
  for (let i = 0; i < n; i++) {
    res[i] = yTrue[i] - yPred[i];
  }
  return res;
}

/** Exact Mean Squared Error: (1/n) * sum(r_i^2) */
export function mseLoss(residuals: readonly number[]): number {
  if (residuals.length === 0) return 0;
  let sum = 0;
  for (let i = 0; i < residuals.length; i++) {
    const r = residuals[i];
    sum += r * r;
  }
  return sum / residuals.length;
}

/** Exact Mean Absolute Error: (1/n) * sum(|r_i|) */
export function maeLoss(residuals: readonly number[]): number {
  if (residuals.length === 0) return 0;
  let sum = 0;
  for (let i = 0; i < residuals.length; i++) {
    sum += Math.abs(residuals[i]);
  }
  return sum / residuals.length;
}

/** Single-point Huber M-loss: 0.5*r^2 if |r| <= delta, else delta*(|r| - delta/2) */
export function huberElementLoss(r: number, delta: number): number {
  const absR = Math.abs(r);
  const d = Math.max(delta, 1e-12);
  if (absR <= d) {
    return 0.5 * r * r;
  }
  return d * (absR - 0.5 * d);
}

/** Exact Mean Huber Loss across residuals [Doc02-Friedman2001, Eq. 19] */
export function huberLoss(residuals: readonly number[], delta: number): number {
  if (residuals.length === 0) return 0;
  let sum = 0;
  for (let i = 0; i < residuals.length; i++) {
    sum += huberElementLoss(residuals[i], delta);
  }
  return sum / residuals.length;
}

export interface PolyFitModel {
  degree: number;
  lambda: number;
  xMin: number;
  xMax: number;
  /** Column means of non-intercept Chebyshev basis T_1..T_d (for unpenalized intercept) */
  basisMeans: number[];
  /** Coefficients [c_0, c_1, ..., c_d] in the centered Chebyshev basis */
  coeffs: number[];
  predict: (x: number) => number;
  predictMany: (xs: readonly number[]) => number[];
}

/**
 * Evaluate Chebyshev polynomials T_0(u) .. T_d(u) on u in [-1, 1].
 * Spans the exact polynomial space of degree <= d while remaining
 * numerically well-conditioned up to high degrees (d = 15+).
 */
function chebyshevBasisRow(u: number, degree: number): number[] {
  const row = new Array<number>(degree + 1);
  row[0] = 1;
  if (degree >= 1) row[1] = u;
  for (let k = 2; k <= degree; k++) {
    row[k] = 2 * u * row[k - 1] - row[k - 2];
  }
  return row;
}

function normalizeToUnit(x: number, xMin: number, xMax: number): number {
  const span = xMax - xMin;
  if (span <= 1e-15) return 0;
  return (2 * (x - xMin)) / span - 1;
}

/**
 * Build centered standardized Chebyshev Vandermonde design matrix Phi (n x (d+1)).
 * Column 0 is the constant intercept 1; columns 1..d are centered T_k(u) - mean(T_k(u)).
 * Centering decouples the intercept from ridge regularization so the intercept is never penalized.
 */
function buildDesignMatrix(
  xs: readonly number[],
  degree: number,
  xMin: number,
  xMax: number,
): { phi: number[][]; basisMeans: number[] } {
  const n = xs.length;
  const cols = degree + 1;
  const phi: number[][] = new Array(n);
  const basisMeans = new Array<number>(cols).fill(0);

  for (let i = 0; i < n; i++) {
    const u = normalizeToUnit(xs[i], xMin, xMax);
    const row = chebyshevBasisRow(u, degree);
    phi[i] = row;
    for (let j = 1; j < cols; j++) {
      basisMeans[j] += row[j];
    }
  }

  if (n > 0) {
    for (let j = 1; j < cols; j++) {
      basisMeans[j] /= n;
    }
    for (let i = 0; i < n; i++) {
      for (let j = 1; j < cols; j++) {
        phi[i][j] -= basisMeans[j];
      }
    }
  }

  return { phi, basisMeans };
}

function solveWeightedRidge(
  phi: readonly (readonly number[])[],
  ys: readonly number[],
  weights: readonly number[] | null,
  lambda: number,
): number[] {
  const n = phi.length;
  if (n === 0) return [];
  const p = phi[0].length;
  const A: number[][] = Array.from({ length: p }, () => new Array<number>(p).fill(0));
  const b = new Array<number>(p).fill(0);

  for (let i = 0; i < n; i++) {
    const row = phi[i];
    const w = weights ? weights[i] : 1;
    const wy = w * ys[i];
    for (let j = 0; j < p; j++) {
      const wRowJ = w * row[j];
      b[j] += row[j] * wy;
      for (let k = j; k < p; k++) {
        A[j][k] += wRowJ * row[k];
      }
    }
  }

  for (let j = 0; j < p; j++) {
    for (let k = 0; k < j; k++) {
      A[j][k] = A[k][j];
    }
    // Never penalize intercept (j === 0)
    if (j > 0 && lambda > 0) {
      A[j][j] += lambda;
    }
  }

  return solveLinearSystem(A, b);
}

function makePolyModel(
  degree: number,
  lambda: number,
  xMin: number,
  xMax: number,
  basisMeans: number[],
  coeffs: number[],
): PolyFitModel {
  const predict = (x: number): number => {
    const u = normalizeToUnit(x, xMin, xMax);
    const row = chebyshevBasisRow(u, degree);
    let yHat = coeffs[0] ?? 0;
    for (let j = 1; j < coeffs.length; j++) {
      yHat += coeffs[j] * (row[j] - basisMeans[j]);
    }
    return yHat;
  };

  const predictMany = (xs: readonly number[]): number[] => xs.map(predict);

  return { degree, lambda, xMin, xMax, basisMeans, coeffs, predict, predictMany };
}

/**
 * Fit exact L2 polynomial regression (or Ridge regression with lambda > 0).
 * Normalizes x to [-1, 1] internally so degrees d = 1..15 stay numerically stable.
 */
export function fitPolynomialRegression(
  xs: readonly number[],
  ys: readonly number[],
  degree: number,
  lambda = 0,
): PolyFitModel {
  const clampedDegree = Math.max(0, Math.min(20, Math.floor(degree)));
  const safeLambda = Math.max(0, lambda);
  if (xs.length === 0) {
    return makePolyModel(clampedDegree, safeLambda, -1, 1, new Array(clampedDegree + 1).fill(0), new Array(clampedDegree + 1).fill(0));
  }

  let xMin = xs[0];
  let xMax = xs[0];
  for (let i = 1; i < xs.length; i++) {
    if (xs[i] < xMin) xMin = xs[i];
    if (xs[i] > xMax) xMax = xs[i];
  }

  const { phi, basisMeans } = buildDesignMatrix(xs, clampedDegree, xMin, xMax);
  const coeffs = solveWeightedRidge(phi, ys, null, safeLambda);
  return makePolyModel(clampedDegree, safeLambda, xMin, xMax, basisMeans, coeffs);
}

export type RobustLossType = 'l2' | 'l1' | 'huber';

/**
 * Fit polynomial regression under L2 (exact OLS/Ridge), L1 (IRLS), or Huber (IRLS).
 * Allows learners to directly observe how L1 and Huber resist extreme outliers compared to L2.
 */
export function fitRobustPolynomial(
  xs: readonly number[],
  ys: readonly number[],
  degree: number,
  loss: RobustLossType,
  options?: { lambda?: number; huberDelta?: number; maxIter?: number },
): PolyFitModel {
  const safeLambda = Math.max(0, options?.lambda ?? 0);
  if (loss === 'l2') {
    return fitPolynomialRegression(xs, ys, degree, safeLambda);
  }

  const clampedDegree = Math.max(0, Math.min(20, Math.floor(degree)));
  if (xs.length === 0) {
    return fitPolynomialRegression(xs, ys, clampedDegree, safeLambda);
  }

  let xMin = xs[0];
  let xMax = xs[0];
  for (let i = 1; i < xs.length; i++) {
    if (xs[i] < xMin) xMin = xs[i];
    if (xs[i] > xMax) xMax = xs[i];
  }

  const { phi, basisMeans } = buildDesignMatrix(xs, clampedDegree, xMin, xMax);
  const n = xs.length;
  const huberDelta = Math.max(options?.huberDelta ?? 0.6, 1e-4);
  const maxIter = options?.maxIter ?? 30;
  // Tiny stabilizing ridge during IRLS iterations prevents degenerate singular weights
  const irlsLambda = safeLambda > 0 ? safeLambda : 1e-8;

  let coeffs = solveWeightedRidge(phi, ys, null, irlsLambda);
  const weights = new Array<number>(n).fill(1);

  for (let iter = 0; iter < maxIter; iter++) {
    for (let i = 0; i < n; i++) {
      let pred = 0;
      for (let j = 0; j < coeffs.length; j++) {
        pred += phi[i][j] * coeffs[j];
      }
      const absR = Math.abs(ys[i] - pred);
      if (loss === 'l1') {
        weights[i] = 1 / Math.max(absR, 1e-4);
      } else {
        weights[i] = absR <= huberDelta ? 1 : huberDelta / absR;
      }
    }

    const nextCoeffs = solveWeightedRidge(phi, ys, weights, irlsLambda);
    let maxDiff = 0;
    for (let j = 0; j < nextCoeffs.length; j++) {
      const diff = Math.abs(nextCoeffs[j] - coeffs[j]);
      if (diff > maxDiff) maxDiff = diff;
    }
    coeffs = nextCoeffs;
    if (maxDiff < 1e-7) break;
  }

  return makePolyModel(clampedDegree, safeLambda, xMin, xMax, basisMeans, coeffs);
}

export interface DataPoint1D {
  x: number;
  y: number;
  trueY: number;
  isOutlier: boolean;
}

export interface DegreeSweepEntry {
  degree: number;
  trainMse: number;
  testMse: number;
  reducibleError: number;
  irreducibleError: number;
  expectedTestMse: number;
  trainMae: number;
  testMae: number;
  trainHuber: number;
  testHuber: number;
  fittedCurve: number[];
}

export interface RobustFitComparisonEntry {
  loss: RobustLossType;
  label: string;
  fittedCurve: number[];
  reducibleError: number;
  trainMse: number;
  trainMae: number;
  trainHuber: number;
  testMse: number;
  testMae: number;
  testHuber: number;
}

export interface ModelComplexityConfig {
  preset?: SignalPreset;
  nTrain?: number;
  nTest?: number;
  noiseStd?: number;
  outlierFraction?: number;
  outlierMagnitude?: number;
  maxDegree?: number;
  lambda?: number;
  huberDelta?: number;
  robustDegree?: number;
  nGrid?: number;
  seed?: number;
}

export interface ModelComplexityResult {
  preset: SignalPreset;
  noiseStd: number;
  irreducibleError: number;
  lambda: number;
  huberDelta: number;
  trainPoints: DataPoint1D[];
  testPoints: DataPoint1D[];
  gridX: number[];
  trueCurve: number[];
  sweep: DegreeSweepEntry[];
  optimalDegree: number;
  robustDegree: number;
  robustComparison: RobustFitComparisonEntry[];
}

export function createLinearGrid(min: number, max: number, count: number): number[] {
  const n = Math.max(2, Math.floor(count));
  const step = (max - min) / (n - 1);
  return Array.from({ length: n }, (_, i) => min + i * step);
}

/**
 * Run a complete single-pass model complexity sweep (d = 1..maxDegree)
 * plus L2 vs L1 vs Huber outlier robustness comparison.
 */
export function runModelComplexityExperiment(
  config: ModelComplexityConfig = {},
): ModelComplexityResult {
  const preset: SignalPreset = config.preset ?? 'sine_quad';
  const nTrain = Math.max(8, Math.floor(config.nTrain ?? 32));
  const nTest = Math.max(50, Math.floor(config.nTest ?? 400));
  const noiseStd = Math.max(0, config.noiseStd ?? 0.35);
  const outlierFraction = Math.max(0, Math.min(0.4, config.outlierFraction ?? 0));
  const outlierMagnitude = Math.max(0, config.outlierMagnitude ?? 4.0);
  const maxDegree = Math.max(1, Math.min(15, Math.floor(config.maxDegree ?? 12)));
  const lambda = Math.max(0, config.lambda ?? 0);
  const huberDelta = Math.max(0.05, config.huberDelta ?? 0.6);
  const nGrid = Math.max(21, Math.floor(config.nGrid ?? 101));
  const seed = config.seed ?? 42;

  const rng = createRng(seed);

  // Stratified jittered training x on [-1, 1] for stable coverage across the domain
  const trainPoints: DataPoint1D[] = [];
  const nOutliers = Math.round(nTrain * outlierFraction);
  const outlierSet = new Set<number>(
    nOutliers > 0 ? rng.sampleWithoutReplacement(nTrain, nOutliers) : [],
  );

  for (let i = 0; i < nTrain; i++) {
    const x = -1 + (2 * (i + 0.15 + 0.7 * rng.next())) / nTrain;
    const trueY = evaluateSignal(preset, x);
    let y = trueY + noiseStd * rng.normal();
    const isOutlier = outlierSet.has(i);
    if (isOutlier) {
      const sign = rng.next() < 0.5 ? -1 : 1;
      y += sign * outlierMagnitude;
    }
    trainPoints.push({ x, y, trueY, isOutlier });
  }

  // Independent clean-distribution test set with Gaussian noise N(0, noiseStd^2)
  const testPoints: DataPoint1D[] = [];
  for (let i = 0; i < nTest; i++) {
    const x = -1 + 2 * rng.next();
    const trueY = evaluateSignal(preset, x);
    const y = trueY + noiseStd * rng.normal();
    testPoints.push({ x, y, trueY, isOutlier: false });
  }

  const gridX = createLinearGrid(-1, 1, nGrid);
  const trueCurve = gridX.map((x) => evaluateSignal(preset, x));

  const trainX = trainPoints.map((p) => p.x);
  const trainY = trainPoints.map((p) => p.y);
  const testX = testPoints.map((p) => p.x);
  const testY = testPoints.map((p) => p.y);
  const testTrueY = testPoints.map((p) => p.trueY);

  const irreducibleError = noiseStd * noiseStd;
  const sweep: DegreeSweepEntry[] = [];

  for (let degree = 1; degree <= maxDegree; degree++) {
    const model = fitPolynomialRegression(trainX, trainY, degree, lambda);
    const trainPred = model.predictMany(trainX);
    const testPred = model.predictMany(testX);
    const fittedCurve = model.predictMany(gridX);

    const trainRes = computeResiduals(trainY, trainPred);
    const testRes = computeResiduals(testY, testPred);
    const reducibleRes = computeResiduals(testTrueY, testPred);

    const trainMse = mseLoss(trainRes);
    const testMse = mseLoss(testRes);
    const reducibleError = mseLoss(reducibleRes);
    const expectedTestMse = reducibleError + irreducibleError;

    sweep.push({
      degree,
      trainMse,
      testMse,
      reducibleError,
      irreducibleError,
      expectedTestMse,
      trainMae: maeLoss(trainRes),
      testMae: maeLoss(testRes),
      trainHuber: huberLoss(trainRes, huberDelta),
      testHuber: huberLoss(testRes, huberDelta),
      fittedCurve,
    });
  }

  let optimalDegree = sweep[0].degree;
  let bestExpected = sweep[0].expectedTestMse;
  for (let i = 1; i < sweep.length; i++) {
    if (sweep[i].expectedTestMse < bestExpected) {
      bestExpected = sweep[i].expectedTestMse;
      optimalDegree = sweep[i].degree;
    }
  }

  const robustDegree = Math.max(
    1,
    Math.min(maxDegree, Math.floor(config.robustDegree ?? Math.min(3, maxDegree))),
  );

  const lossSpecs: Array<{ loss: RobustLossType; label: string }> = [
    { loss: 'l2', label: 'L2 平方损失 (MSE)' },
    { loss: 'huber', label: `Huber 混合损失 (δ=${huberDelta.toFixed(2)})` },
    { loss: 'l1', label: 'L1 绝对损失 (MAE)' },
  ];

  const robustComparison: RobustFitComparisonEntry[] = lossSpecs.map(({ loss, label }) => {
    const model = fitRobustPolynomial(trainX, trainY, robustDegree, loss, {
      lambda,
      huberDelta,
    });
    const trainPred = model.predictMany(trainX);
    const testPred = model.predictMany(testX);
    const fittedCurve = model.predictMany(gridX);
    const trainRes = computeResiduals(trainY, trainPred);
    const testRes = computeResiduals(testY, testPred);
    const reducibleRes = computeResiduals(testTrueY, testPred);

    return {
      loss,
      label,
      fittedCurve,
      reducibleError: mseLoss(reducibleRes),
      trainMse: mseLoss(trainRes),
      trainMae: maeLoss(trainRes),
      trainHuber: huberLoss(trainRes, huberDelta),
      testMse: mseLoss(testRes),
      testMae: maeLoss(testRes),
      testHuber: huberLoss(testRes, huberDelta),
    };
  });

  return {
    preset,
    noiseStd,
    irreducibleError,
    lambda,
    huberDelta,
    trainPoints,
    testPoints,
    gridX,
    trueCurve,
    sweep,
    optimalDegree,
    robustDegree,
    robustComparison,
  };
}
