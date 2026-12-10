/**
 * Module 7 Math Engine: Gaussian Thin Tails vs Pareto & Cauchy Fat Tails (Black Swans)
 *
 * Primary-source anchoring:
 * - [Doc02-GrinsteadSnell, p.226-227, p.331]
 *   Cauchy distribution (tan(U) and ratio of independent standard normals), infinite E[|X|],
 *   complete breakdown of LLN and CLT (sample mean of N Cauchy draws has exact same Cauchy law).
 * - [Doc07-Bubeck2012, p.28-31]
 *   Heavy-tailed reward distributions lacking exponential/Gaussian concentration (moments 1+eps).
 * - Boundary note (`MISSING_SOURCES.md`): Taleb (2001/2007) books are NOT ingested;
 *   all mathematical properties below derive strictly from Gaussian, Pareto Type I, and Cauchy laws.
 */

import type { ChallengeCheckItem } from '../../../shell/types';
import { createPrng, sampleNormal } from './llnRegression';

export const DEFAULT_L07_CHALLENGE_SEED = 20260738;

/**
 * High-precision complementary error function erfc(x) using Taylor series for |x| < 2
 * and continued fraction for |x| >= 2 (~1e-15 relative precision even at 10+ sigma).
 */
export function erfcExact(x: number): number {
  if (!Number.isFinite(x)) {
    return x > 0 ? 0 : 2;
  }
  if (x < 0) {
    return 2 - erfcExact(-x);
  }
  if (x === 0) return 1;

  if (x < 2) {
    // erf(x) Taylor series: 2/sqrt(pi) * sum_{n=0}^inf (-1)^n x^(2n+1) / (n! (2n+1))
    let term = x;
    let sum = x;
    const x2 = x * x;
    for (let n = 1; n <= 40; n++) {
      term *= -x2 / n;
      const contrib = term / (2 * n + 1);
      sum += contrib;
      if (Math.abs(contrib) <= 1e-16 * Math.abs(sum)) break;
    }
    const erf = (2 / Math.sqrt(Math.PI)) * sum;
    return Math.max(0, 1 - erf);
  }

  // Continued fraction for erfc(x), x >= 2 (modified Lentz's method):
  // erfc(x) = exp(-x^2)/sqrt(pi) * 1 / (x + (1/2)/(x + 1/(x + (3/2)/(x + ...))))
  const tiny = 1e-300;
  let b = x;
  let c = b;
  let d = 0;
  let h = x;
  // Evaluate CF for 1 / (x + a1/(x + a2/(x + ...))) with a_k = k/2
  c = 1 / tiny;
  d = 1 / x;
  h = d;
  for (let k = 1; k <= 60; k++) {
    const a = k * 0.5;
    b = x;
    d = b + a * d;
    if (Math.abs(d) < tiny) d = tiny;
    c = b + a / c;
    if (Math.abs(c) < tiny) c = tiny;
    d = 1 / d;
    const delta = c * d;
    h *= delta;
    if (Math.abs(delta - 1) < 1e-15) break;
  }
  return Math.exp(-x * x) * (h / Math.sqrt(Math.PI));
}

/** Standard normal CDF Phi(z) = P(Z <= z). */
export function normalCdf(z: number): number {
  return 0.5 * erfcExact(-z / Math.SQRT2);
}

/** Two-sided Gaussian tail probability P(|Z| > kSigma). */
export function gaussianTwoSidedTailProb(kSigma: number): number {
  if (!Number.isFinite(kSigma) || kSigma < 0) {
    throw new RangeError('kSigma must be >= 0');
  }
  return erfcExact(kSigma / Math.SQRT2);
}

/** One-sided Gaussian tail probability P(Z > kSigma). */
export function gaussianOneSidedTailProb(kSigma: number): number {
  if (!Number.isFinite(kSigma) || kSigma < 0) {
    throw new RangeError('kSigma must be >= 0');
  }
  return 0.5 * erfcExact(kSigma / Math.SQRT2);
}

/** Pareto Type I theoretical moments (P(X > x) = (xMin / x)^alpha for x >= xMin). */
export interface ParetoMoments {
  alpha: number;
  xMin: number;
  meanExists: boolean;
  varianceExists: boolean;
  mean: number | null;
  variance: number | null;
  stdDev: number | null;
}

export function paretoTheoreticalMoments(alpha: number, xMin = 1): ParetoMoments {
  if (!Number.isFinite(alpha) || alpha <= 0) {
    throw new RangeError('alpha must be > 0');
  }
  if (!Number.isFinite(xMin) || xMin <= 0) {
    throw new RangeError('xMin must be > 0');
  }
  const meanExists = alpha > 1;
  const varianceExists = alpha > 2;
  const mean = meanExists ? (alpha * xMin) / (alpha - 1) : null;
  const variance = varianceExists
    ? (xMin * xMin * alpha) / ((alpha - 1) * (alpha - 1) * (alpha - 2))
    : null;
  return {
    alpha,
    xMin,
    meanExists,
    varianceExists,
    mean,
    variance,
    stdDev: variance !== null ? Math.sqrt(variance) : null,
  };
}

/** Pareto Type I survival probability P(X > x) = min(1, (xMin / x)^alpha). */
export function paretoExceedanceProb(x: number, alpha: number, xMin = 1): number {
  if (!Number.isFinite(alpha) || alpha <= 0) {
    throw new RangeError('alpha must be > 0');
  }
  if (!Number.isFinite(xMin) || xMin <= 0) {
    throw new RangeError('xMin must be > 0');
  }
  if (x <= xMin) return 1;
  return Math.pow(xMin / x, alpha);
}

/** Cauchy exceedance probability P(|X - x0| > k * gamma) = 1 - (2/pi) * atan(k). */
export function cauchyTwoSidedExceedanceProb(kScale: number): number {
  if (!Number.isFinite(kScale) || kScale < 0) {
    throw new RangeError('kScale must be >= 0');
  }
  return 1 - (2 / Math.PI) * Math.atan(kScale);
}

export interface TailComparisonRow {
  kSigma: number;
  gaussianOneSidedProb: number;
  gaussianTwoSidedProb: number;
  /** Expected number of independent draws between one-sided >= kSigma events */
  gaussianExpectedReturnPeriod: number;
  /** Pareto exceedance at threshold x = xMin * (1 + kSigma) (scale-matched excursion) */
  paretoScaleMatchedProb: number;
  /** Ratio paretoScaleMatchedProb / gaussianOneSidedProb */
  paretoToGaussianRatio: number;
  cauchyTwoSidedProb: number;
}

/**
 * Builds log-scale comparison across 3-sigma, 5-sigma, 6-sigma, 10-sigma thresholds.
 * Demonstrates why "6-sigma is once in ~500 million" under Gaussian collapses under power-law tails.
 */
export function buildTailComparisonTable(
  paretoAlpha: number,
  kValues: number[] = [3, 4, 5, 6, 8, 10],
): TailComparisonRow[] {
  if (!Number.isFinite(paretoAlpha) || paretoAlpha <= 0) {
    throw new RangeError('paretoAlpha must be > 0');
  }
  return kValues.map((k) => {
    const gOne = gaussianOneSidedTailProb(k);
    const gTwo = gaussianTwoSidedTailProb(k);
    const paretoP = paretoExceedanceProb(1 + k, paretoAlpha, 1);
    const cauchyP = cauchyTwoSidedExceedanceProb(k);
    return {
      kSigma: k,
      gaussianOneSidedProb: gOne,
      gaussianTwoSidedProb: gTwo,
      gaussianExpectedReturnPeriod: gOne > 0 ? 1 / gOne : Infinity,
      paretoScaleMatchedProb: paretoP,
      paretoToGaussianRatio: gOne > 0 ? paretoP / gOne : Infinity,
      cauchyTwoSidedProb: cauchyP,
    };
  });
}

/** Inverse-transform sample from Pareto Type I(alpha, xMin). */
export function samplePareto(rng: () => number, alpha: number, xMin = 1): number {
  const u = Math.max(1e-12, 1 - rng());
  return xMin / Math.pow(u, 1 / alpha);
}

/** Inverse-transform sample from Cauchy(x0, gamma). */
export function sampleCauchy(rng: () => number, x0 = 0, gamma = 1): number {
  const u = Math.min(1 - 1e-12, Math.max(1e-12, rng()));
  return x0 + gamma * Math.tan(Math.PI * (u - 0.5));
}

export interface FatTailDrawStep {
  step: number;
  gaussianDraw: number;
  gaussianRunningMean: number;
  paretoDraw: number;
  paretoRunningMean: number;
  cauchyDraw: number;
  cauchyRunningMean: number;
  paretoStepJumpPct: number;
  gaussianStepJumpPct: number;
}

export interface FatTailRaceParams {
  numDraws: number;
  paretoAlpha: number;
  paretoXMin?: number;
  gaussianMu?: number;
  gaussianSigma?: number;
  cauchyX0?: number;
  cauchyGamma?: number;
  seed?: number;
  lateWindowStart?: number;
}

export interface FatTailRaceResult {
  seed: number;
  numDraws: number;
  paretoAlpha: number;
  paretoXMin: number;
  gaussianMu: number;
  gaussianSigma: number;
  lateWindowStart: number;
  steps: FatTailDrawStep[];
  finalGaussianMean: number;
  finalParetoMean: number;
  finalCauchyMean: number;
  /** Maximum single-step relative running-mean jump for Pareto at t >= lateWindowStart */
  paretoLateMaxJumpPct: number;
  paretoLateMaxJumpStep: number;
  /** Maximum single-step relative running-mean jump for Gaussian at t >= lateWindowStart */
  gaussianLateMaxJumpPct: number;
  /** Total range (max - min) of Cauchy running mean for t >= lateWindowStart */
  cauchyLateMeanRange: number;
  paretoMoments: ParetoMoments;
}

/**
 * Runs a coupled step-by-step sample-mean race among Gaussian, Pareto, and Cauchy draws.
 * Shows Gaussian settling smoothly (O(1/sqrt(N))), while Pareto (alpha <= 1.2) experiences
 * violent late black-swan jumps and Cauchy never converges regardless of N [Doc02-GrinsteadSnell, p.331].
 * Epistemic tag: [数学定理/算法定义]
 */
export function simulateFatTailRace(params: FatTailRaceParams): FatTailRaceResult {
  const numDraws = params.numDraws;
  const paretoAlpha = params.paretoAlpha;
  const paretoXMin = params.paretoXMin ?? 1;
  const gaussianMu = params.gaussianMu ?? 5;
  const gaussianSigma = params.gaussianSigma ?? 1;
  const cauchyX0 = params.cauchyX0 ?? 0;
  const cauchyGamma = params.cauchyGamma ?? 1;
  const seed = params.seed ?? DEFAULT_L07_CHALLENGE_SEED;
  const lateWindowStart = params.lateWindowStart ?? 200;

  if (!Number.isInteger(numDraws) || numDraws < 1 || numDraws > 10000) {
    throw new RangeError('numDraws must be an integer in [1, 10000]');
  }
  if (!Number.isFinite(paretoAlpha) || paretoAlpha <= 0.2 || paretoAlpha > 10) {
    throw new RangeError('paretoAlpha must be in (0.2, 10]');
  }
  if (!Number.isFinite(paretoXMin) || paretoXMin <= 0) {
    throw new RangeError('paretoXMin must be > 0');
  }
  if (!Number.isFinite(gaussianSigma) || gaussianSigma <= 0) {
    throw new RangeError('gaussianSigma must be > 0');
  }
  if (!Number.isFinite(cauchyGamma) || cauchyGamma <= 0) {
    throw new RangeError('cauchyGamma must be > 0');
  }

  // Independent PRNG streams per distribution so tuning paretoAlpha does not perturb Gaussian/Cauchy draws.
  const rngG = createPrng(seed ^ 0x13579bdf);
  const rngP = createPrng(seed ^ 0x2468ace1);
  const rngC = createPrng(seed ^ 0x9e3779b9);

  let sumG = 0;
  let sumP = 0;
  let sumC = 0;
  let prevMeanG = gaussianMu;
  let prevMeanP = paretoXMin;

  let paretoLateMaxJumpPct = 0;
  let paretoLateMaxJumpStep = lateWindowStart;
  let gaussianLateMaxJumpPct = 0;
  let cauchyLateMin = Infinity;
  let cauchyLateMax = -Infinity;

  const steps: FatTailDrawStep[] = [];

  for (let t = 1; t <= numDraws; t++) {
    const gDraw = sampleNormal(rngG, gaussianMu, gaussianSigma);
    const pDraw = samplePareto(rngP, paretoAlpha, paretoXMin);
    const cDraw = sampleCauchy(rngC, cauchyX0, cauchyGamma);

    sumG += gDraw;
    sumP += pDraw;
    sumC += cDraw;

    const meanG = sumG / t;
    const meanP = sumP / t;
    const meanC = sumC / t;

    const jumpG =
      t > 1 ? Math.abs(meanG - prevMeanG) / Math.max(Math.abs(prevMeanG), gaussianSigma) : 0;
    const jumpP = t > 1 ? Math.abs(meanP - prevMeanP) / Math.max(Math.abs(prevMeanP), 1e-9) : 0;

    if (t >= lateWindowStart) {
      if (jumpP > paretoLateMaxJumpPct) {
        paretoLateMaxJumpPct = jumpP;
        paretoLateMaxJumpStep = t;
      }
      if (jumpG > gaussianLateMaxJumpPct) {
        gaussianLateMaxJumpPct = jumpG;
      }
      if (meanC < cauchyLateMin) cauchyLateMin = meanC;
      if (meanC > cauchyLateMax) cauchyLateMax = meanC;
    }

    prevMeanG = meanG;
    prevMeanP = meanP;

    steps.push({
      step: t,
      gaussianDraw: gDraw,
      gaussianRunningMean: meanG,
      paretoDraw: pDraw,
      paretoRunningMean: meanP,
      cauchyDraw: cDraw,
      cauchyRunningMean: meanC,
      paretoStepJumpPct: jumpP,
      gaussianStepJumpPct: jumpG,
    });
  }

  const last = steps[steps.length - 1];
  return {
    seed,
    numDraws,
    paretoAlpha,
    paretoXMin,
    gaussianMu,
    gaussianSigma,
    lateWindowStart,
    steps,
    finalGaussianMean: last.gaussianRunningMean,
    finalParetoMean: last.paretoRunningMean,
    finalCauchyMean: last.cauchyRunningMean,
    paretoLateMaxJumpPct,
    paretoLateMaxJumpStep,
    gaussianLateMaxJumpPct,
    cauchyLateMeanRange: numDraws >= lateWindowStart ? cauchyLateMax - cauchyLateMin : 0,
    paretoMoments: paretoTheoreticalMoments(paretoAlpha, paretoXMin),
  };
}

// ============================================================================
// L07 Challenge Evaluator
// ============================================================================

export interface L07ChallengeInput {
  paretoAlpha: number;
  numDraws: number;
  seed?: number;
  paretoXMin?: number;
}

export interface L07ChallengeEvaluation {
  challengeId: string;
  lessonId: string;
  isSolved: boolean;
  checklist: ChallengeCheckItem[];
  progressLabel: string;
  raceResult: FatTailRaceResult;
}

export function evaluateL07Challenge(input: L07ChallengeInput): L07ChallengeEvaluation {
  const raceResult = simulateFatTailRace({
    numDraws: input.numDraws,
    paretoAlpha: input.paretoAlpha,
    paretoXMin: input.paretoXMin ?? 1,
    seed: input.seed ?? DEFAULT_L07_CHALLENGE_SEED,
  });

  const alphaMet = input.paretoAlpha <= 1.2;
  const drawsMet = input.numDraws >= 500;
  const blackSwanMet = raceResult.paretoLateMaxJumpPct >= 0.25;
  const gaussianStableMet = raceResult.gaussianLateMaxJumpPct < 0.02;

  const isSolved = alphaMet && drawsMet && blackSwanMet && gaussianStableMet;

  return {
    challengeId: 'ch-07-break-sample-mean',
    lessonId: 'lesson-07-normal-vs-fat-tail',
    isSolved,
    checklist: [
      { label: '将帕累托尾部指数调至肥尾重灾区 α ≤ 1.2', met: alphaMet },
      { label: '累计抽样规模 N ≥ 500 次', met: drawsMet },
      {
        label: '在 t ≥ 200 后期观测到单次黑天鹅将样本均值拉偏 ≥ 25%（而正态波动 < 2%）',
        met: blackSwanMet && gaussianStableMet,
      },
    ],
    progressLabel: `α=${input.paretoAlpha.toFixed(2)} · N=${input.numDraws} · 帕累托后期最大跳变=${(raceResult.paretoLateMaxJumpPct * 100).toFixed(1)}% · 正态=${(raceResult.gaussianLateMaxJumpPct * 100).toFixed(2)}%`,
    raceResult,
  };
}
