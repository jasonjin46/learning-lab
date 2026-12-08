/**
 * Lesson 6: Multiple Testing, Deflated Sharpe Ratio (DSR), Minimum Backtest Length (MinBTL),
 * and Memory-Induced Overfitting Reversal ("Loss Maximization").
 *
 * Pure TypeScript — zero React/DOM dependencies.
 * Conventions (strictly aligned with Doc01-DSR, Doc03-Pseudo, Doc05-PSR):
 * - Raw Kurtosis (gamma_4): Normal distribution = 3.0 (NOT excess kurtosis = 0).
 * - Internal DSR / PSR equations operate strictly on NON-ANNUALIZED per-period Sharpe & variance.
 * - N <= 1 singularity in E[max_N] explicitly guarded -> returns 0.
 */

import {
  EULER_MASCHERONI,
  clamp,
  computeMaxDrawdown,
  computeSampleMoments,
  createNormalSampler,
  normalCdf,
  normalInvCdf,
} from './statsCore';

/**
 * Expected maximum of N i.i.d. standard normal variables N(0, 1)
 * via Fisher-Tippett-Gnedenko / Resnick (1987) Gumbel approximation
 * (Bailey & Lopez de Prado, Doc01 Eq. 1 & Doc03 Prop. 2.1).
 *
 * Guard: returns 0 when N <= 1 (avoids normalInvCdf(0) = -Infinity singularity).
 */
export function expectedMaxSharpeNull(numTrials: number): number {
  if (!Number.isFinite(numTrials) || numTrials <= 1) {
    return 0;
  }
  const p1 = 1 - 1 / numTrials;
  const p2 = 1 - 1 / (numTrials * Math.E);
  return (1 - EULER_MASCHERONI) * normalInvCdf(p1) + EULER_MASCHERONI * normalInvCdf(p2);
}

/**
 * Analytical upper bound sqrt(2 * ln(N)) for E[max_N] (Embrechts et al. / Doc03).
 */
export function expectedMaxSharpeUpperBound(numTrials: number): number {
  if (!Number.isFinite(numTrials) || numTrials <= 1) {
    return 0;
  }
  return Math.sqrt(2 * Math.log(numTrials));
}

/**
 * General expected maximum Sharpe across N i.i.d. trials with mean `meanSr` and variance `varSr`.
 */
export function expectedMaxSharpe(numTrials: number, meanSr: number, varSr: number): number {
  const safeVar = Math.max(0, varSr);
  return meanSr + Math.sqrt(safeVar) * expectedMaxSharpeNull(numTrials);
}

/**
 * Effective number of independent trials from M correlated trials with average pairwise
 * correlation rho (Doc01 Eq. 9).
 *
 * Clamps avgCorr into [0, 1] per Pitfall #10 to prevent N_eff > M when avgCorr < 0.
 */
export function effectiveTrials(numCorrelatedTrials: number, avgPairwiseCorr: number): number {
  const m = Math.max(1, numCorrelatedTrials);
  const rho = clamp(avgPairwiseCorr, 0, 1);
  return rho + (1 - rho) * m;
}

export interface EffectiveTrialsDiagnostic {
  effectiveN: number;
  clampedRho: number;
  isCorrelationMatrixIllConditioned: boolean;
  minRequiredObservations: number;
}

/**
 * Extended effective-trials diagnostic checking Doc01's T < M(M-1)/2 singularity warning.
 */
export function diagnoseEffectiveTrials(
  numCorrelatedTrials: number,
  avgPairwiseCorr: number,
  numObservations?: number,
): EffectiveTrialsDiagnostic {
  const m = Math.max(1, numCorrelatedTrials);
  const clampedRho = clamp(avgPairwiseCorr, 0, 1);
  const effectiveN = clampedRho + (1 - clampedRho) * m;
  const minRequiredObservations = Math.ceil(0.5 * m * (m - 1));
  const isCorrelationMatrixIllConditioned =
    numObservations !== undefined && m > 1 && numObservations < minRequiredObservations;

  return {
    effectiveN,
    clampedRho,
    isCorrelationMatrixIllConditioned,
    minRequiredObservations,
  };
}

export interface DsrInput {
  /** Non-annualized observed Sharpe ratio (preferred when known directly). */
  srPerPeriod?: number;
  /** Annualized observed Sharpe ratio (converted via / sqrt(periodsPerYear) if srPerPeriod omitted). */
  srAnnualized?: number;
  /** Non-annualized cross-trial variance of Sharpe ratios V[{SR_n}]. */
  srTrialsVarPerPeriod?: number;
  /** Annualized cross-trial variance of Sharpe ratios (converted via / periodsPerYear if per-period omitted). */
  srTrialsVarAnnualized?: number;
  /** Number of independent trials N (or effective independent trials N_hat). */
  numTrials: number;
  /** Number of return observations T (must be > 1). */
  numObservations: number;
  /** Sampling frequency per year (default 250, matching Doc01 Treasury Auction benchmark). */
  periodsPerYear?: number;
  /** Sample skewness gamma_3 (Normal = 0). */
  skewness?: number;
  /** Sample RAW kurtosis gamma_4 (Normal = 3, NOT excess kurtosis = 0). */
  rawKurtosis?: number;
}

export interface DsrResult {
  /** Deflated Sharpe Ratio = PSR(SR_0) in [0, 1]. */
  dsr: number;
  /** Probabilistic Sharpe Ratio against zero benchmark PSR(0) in [0, 1]. */
  psrZero: number;
  /** Multiple-testing null benchmark SR_0 (non-annualized per period). */
  sr0PerPeriod: number;
  /** Multiple-testing null benchmark SR_0 (annualized). */
  sr0Annualized: number;
  /** Non-annualized observed Sharpe ratio used internally. */
  srPerPeriod: number;
  /** Annualized observed Sharpe ratio. */
  srAnnualized: number;
  /** Non-annualized cross-trial variance V[{SR_n}] used internally. */
  srTrialsVarPerPeriod: number;
  /** Non-normal standard error of per-period Sharpe ratio. */
  srStdErrorPerPeriod: number;
  /** Non-normal variance multiplier 1 - gamma_3 * SR + ((gamma_4 - 1)/4) * SR^2. */
  nonNormalFactor: number;
  /** Standardized z-score (SR - SR_0) / sigma_SR. */
  zScore: number;
  /** True if rawKurtosis < skewness^2 + 1 (mathematically impossible Pearson region). */
  pearsonBoundViolated: boolean;
}

/**
 * Compute Deflated Sharpe Ratio (DSR) strictly following Bailey & Lopez de Prado (2014) Eq. (2).
 *
 * Reproduces Doc01 Treasury Auction benchmarks:
 * - SR_ann=2.5, V_ann=0.5, freq=250, T=1250, skew=-3, rawKurt=10, N=100 => SR0≈0.1132, DSR≈0.9004
 * - Same with N=46 => DSR≈0.9505
 * - Normal (skew=0, rawKurt=3) with N=88 => DSR≈0.9505
 */
export function computeDsr(input: DsrInput): DsrResult {
  const periodsPerYear = Math.max(1, input.periodsPerYear ?? 250);
  const sqrtFreq = Math.sqrt(periodsPerYear);

  const srPerPeriod =
    input.srPerPeriod !== undefined
      ? input.srPerPeriod
      : (input.srAnnualized ?? 0) / sqrtFreq;
  const srAnnualized = srPerPeriod * sqrtFreq;

  const srTrialsVarPerPeriod = Math.max(
    0,
    input.srTrialsVarPerPeriod !== undefined
      ? input.srTrialsVarPerPeriod
      : (input.srTrialsVarAnnualized ?? 0) / periodsPerYear,
  );

  const skewness = input.skewness ?? 0;
  const rawKurtosis = input.rawKurtosis ?? 3;
  const pearsonBoundViolated = rawKurtosis < skewness * skewness + 1 - 1e-9;

  const eMax = expectedMaxSharpeNull(input.numTrials);
  const sr0PerPeriod = Math.sqrt(srTrialsVarPerPeriod) * eMax;
  const sr0Annualized = sr0PerPeriod * sqrtFreq;

  const rawNonNormalFactor =
    1 - skewness * srPerPeriod + ((rawKurtosis - 1) / 4) * srPerPeriod * srPerPeriod;
  const nonNormalFactor = Math.max(1e-12, rawNonNormalFactor);

  const denomT = Math.max(1, input.numObservations - 1);
  const srStdErrorPerPeriod = Math.sqrt(nonNormalFactor / denomT);

  const zScore =
    input.numObservations <= 1 ? 0 : (srPerPeriod - sr0PerPeriod) / srStdErrorPerPeriod;
  const zZero = input.numObservations <= 1 ? 0 : srPerPeriod / srStdErrorPerPeriod;

  return {
    dsr: normalCdf(zScore),
    psrZero: normalCdf(zZero),
    sr0PerPeriod,
    sr0Annualized,
    srPerPeriod,
    srAnnualized,
    srTrialsVarPerPeriod,
    srStdErrorPerPeriod,
    nonNormalFactor,
    zScore,
    pearsonBoundViolated,
  };
}

export interface MinBtlResult {
  numTrials: number;
  targetMaxExpectedSharpe: number;
  /** Exact Gumbel-approximation MinBTL in calendar years (Doc03 Theorem 3.1). */
  minBtlYears: number;
  /** Analytical upper bound 2 * ln(N) / E_max^2 in calendar years. */
  upperBoundYears: number;
  /** Expected max standardized Sharpe for a 1-year backtest E[max_N]. */
  expectedMaxSharpe1Yr: number;
}

/**
 * Compute Minimum Backtest Length (MinBTL) in calendar years (Doc03 Theorem 3.1).
 *
 * Benchmarks (targetMaxExpectedSharpe = 1.0):
 * - N = 7    -> ~1.923 yrs
 * - N = 45   -> ~4.998 yrs
 * - N = 100  -> ~6.404 yrs
 * - N = 1000 -> ~10.596 yrs
 */
export function computeMinBtlYears(
  numTrials: number,
  targetMaxExpectedSharpe = 1.0,
): MinBtlResult {
  const safeTarget = Math.max(1e-6, targetMaxExpectedSharpe);
  const eMax = expectedMaxSharpeNull(numTrials);
  const minBtlYears = numTrials <= 1 ? 0 : (eMax / safeTarget) ** 2;
  const upperBoundYears =
    numTrials <= 1 ? 0 : (2 * Math.log(numTrials)) / (safeTarget * safeTarget);

  return {
    numTrials,
    targetMaxExpectedSharpe: safeTarget,
    minBtlYears,
    upperBoundYears,
    expectedMaxSharpe1Yr: eMax,
  };
}

/**
 * AR(1) mean-reversion half-life tau = -ln(2) / ln(phi) (Doc03 Eq. 6.5).
 * Strictly includes the negative sign (fixes Doc03 Eq. 10.8 typo).
 */
export function ar1HalfLife(phi: number): number {
  if (phi <= 0) return 0;
  if (phi >= 1) return Infinity;
  return -Math.log(2) / Math.log(phi);
}

export type NoiseMemoryMode = 'random_walk' | 'global_demeaned' | 'ar1';

export interface NoiseOverfittingInput {
  /** Number of zero-skill candidate trials N to search across. */
  numTrials: number;
  /** In-sample length (number of bars). */
  isLength: number;
  /** Out-of-sample length (number of bars). */
  oosLength: number;
  /** Sampling frequency per year (default 250). */
  periodsPerYear?: number;
  /** Per-trial annualized volatility (default 0.15). */
  annualVolatility?: number;
  /** Process memory mode per Doc03 §5-6 (default 'random_walk'). */
  memoryMode?: NoiseMemoryMode;
  /** AR(1) persistence parameter phi in (0, 1) used when memoryMode === 'ar1' (default 0.995). */
  ar1Phi?: number;
  /** Deterministic PRNG seed (default 42). */
  seed?: number;
  /** Maximum number of background trial curves to keep for chart rendering (default 20). */
  maxSampleCurves?: number;
}

export interface NoiseTrialSummary {
  index: number;
  isSharpeAnn: number;
  oosSharpeAnn: number;
  isSharpePerPeriod: number;
  oosSharpePerPeriod: number;
}

export interface NoiseOverfittingResult {
  memoryMode: NoiseMemoryMode;
  numTrials: number;
  isLength: number;
  oosLength: number;
  splitIndex: number;
  periodsPerYear: number;
  winner: {
    index: number;
    isSharpeAnn: number;
    oosSharpeAnn: number;
    isSharpePerPeriod: number;
    oosSharpePerPeriod: number;
    isSkewness: number;
    isRawKurtosis: number;
    dsr: number;
    psrZero: number;
    sr0Annualized: number;
    equityCurve: number[];
    isMaxDrawdown: number;
    oosMaxDrawdown: number;
  };
  /** Cross-trial empirical variance of IS annualized Sharpe ratios. */
  srTrialsVarAnn: number;
  /** Cross-trial empirical variance of IS per-period Sharpe ratios. */
  srTrialsVarPerPeriod: number;
  /** Theoretical null expected max annualized Sharpe for IS length y = isLength / periodsPerYear. */
  theoreticalExpectedMaxSharpeAnn: number;
  /** Mean OOS annualized Sharpe across all N trials. */
  meanOosSharpeAnn: number;
  /** OLS regression OOS_SR = alpha + beta * IS_SR across all N trials. */
  regression: {
    alpha: number;
    beta: number;
    rSquared: number;
  };
  /** Fraction of top-decile (or all when N < 10) IS trials whose OOS Sharpe is negative. */
  topDecileOosNegativeRate: number;
  trials: NoiseTrialSummary[];
  sampleCurves: { index: number; isWinner: boolean; equityCurve: number[] }[];
}

function computeOlsRegression(xs: readonly number[], ys: readonly number[]): {
  alpha: number;
  beta: number;
  rSquared: number;
} {
  const n = Math.min(xs.length, ys.length);
  if (n < 2) {
    return { alpha: 0, beta: 0, rSquared: 0 };
  }
  let sumX = 0;
  let sumY = 0;
  for (let i = 0; i < n; i++) {
    sumX += xs[i];
    sumY += ys[i];
  }
  const meanX = sumX / n;
  const meanY = sumY / n;

  let sxx = 0;
  let sxy = 0;
  let syy = 0;
  for (let i = 0; i < n; i++) {
    const dx = xs[i] - meanX;
    const dy = ys[i] - meanY;
    sxx += dx * dx;
    sxy += dx * dy;
    syy += dy * dy;
  }

  if (sxx <= 1e-12) {
    return { alpha: meanY, beta: 0, rSquared: 0 };
  }
  const beta = sxy / sxx;
  const alpha = meanY - beta * meanX;
  const rSquared = syy > 1e-12 ? clamp((sxy * sxy) / (sxx * syy), 0, 1) : 0;
  return { alpha, beta, rSquared };
}

function buildEquityCurve(returns: readonly number[]): number[] {
  const curve = new Array<number>(returns.length + 1);
  curve[0] = 1.0;
  for (let i = 0; i < returns.length; i++) {
    curve[i + 1] = curve[i] * Math.max(0.05, 1 + returns[i]);
  }
  return curve;
}

/**
 * Pure Random Noise "Fake Holy Grail" Simulator (Lesson 6).
 *
 * Generates N zero-edge candidate strategies over IS + OOS bars under one of three regimes:
 * - 'random_walk': memoryless i.i.d. Gaussian noise (OOS collapses toward ~0, slope ~0).
 * - 'global_demeaned': single global mean constraint (Doc03 Eq. 6.1 -> OOS turns negative, slope ~ -0.97).
 * - 'ar1': weakly mean-reverting cumulative PnL process m_t = phi * m_{t-1} + eps_t
 *   (Doc03 Eq. 6.4, default phi=0.995 -> OOS turns systematically negative, slope ~ -0.85!).
 */
export function simulateNoiseOverfitting(input: NoiseOverfittingInput): NoiseOverfittingResult {
  const numTrials = Math.max(1, Math.floor(input.numTrials));
  const isLength = Math.max(10, Math.floor(input.isLength));
  const oosLength = Math.max(10, Math.floor(input.oosLength));
  const totalLength = isLength + oosLength;
  const periodsPerYear = Math.max(1, input.periodsPerYear ?? 250);
  const sqrtFreq = Math.sqrt(periodsPerYear);
  const annualVolatility = Math.max(0.01, input.annualVolatility ?? 0.15);
  const sigmaPerPeriod = annualVolatility / sqrtFreq;
  const memoryMode: NoiseMemoryMode = input.memoryMode ?? 'random_walk';
  const ar1Phi = clamp(input.ar1Phi ?? 0.995, 0.5, 0.9999);
  const maxSampleCurves = Math.max(1, input.maxSampleCurves ?? 20);

  const randNorm = createNormalSampler(input.seed ?? 42);

  const trials: NoiseTrialSummary[] = [];
  const isSharpesPerPeriod: number[] = [];
  const isSharpesAnn: number[] = [];
  const oosSharpesAnn: number[] = [];

  let winnerIndex = 0;
  let bestIsSharpeAnn = -Infinity;
  let winnerReturns: number[] = [];
  let winnerIsMoments = computeSampleMoments([]);

  const savedReturns = new Map<number, number[]>();
  const sampleStride = Math.max(1, Math.floor(numTrials / maxSampleCurves));

  for (let trial = 0; trial < numTrials; trial++) {
    const returns = new Array<number>(totalLength);

    if (memoryMode === 'random_walk') {
      for (let t = 0; t < totalLength; t++) {
        returns[t] = sigmaPerPeriod * randNorm();
      }
    } else if (memoryMode === 'global_demeaned') {
      let sum = 0;
      for (let t = 0; t < totalLength; t++) {
        const r = sigmaPerPeriod * randNorm();
        returns[t] = r;
        sum += r;
      }
      const mean = sum / totalLength;
      for (let t = 0; t < totalLength; t++) {
        returns[t] -= mean;
      }
    } else {
      // Stationary AR(1) cumulative PnL level m_t = phi * m_{t-1} + sigma * eps_t (Doc03 Eq. 6.4)
      let prevM = 0;
      for (let t = 0; t < totalLength; t++) {
        const nextM = ar1Phi * prevM + sigmaPerPeriod * randNorm();
        returns[t] = nextM - prevM;
        prevM = nextM;
      }
    }

    const isSlice = returns.slice(0, isLength);
    const oosSlice = returns.slice(isLength);
    const isMoments = computeSampleMoments(isSlice);
    const oosMoments = computeSampleMoments(oosSlice);

    const isSrAnn = isMoments.sharpePerPeriod * sqrtFreq;
    const oosSrAnn = oosMoments.sharpePerPeriod * sqrtFreq;

    trials.push({
      index: trial,
      isSharpeAnn: isSrAnn,
      oosSharpeAnn: oosSrAnn,
      isSharpePerPeriod: isMoments.sharpePerPeriod,
      oosSharpePerPeriod: oosMoments.sharpePerPeriod,
    });
    isSharpesPerPeriod.push(isMoments.sharpePerPeriod);
    isSharpesAnn.push(isSrAnn);
    oosSharpesAnn.push(oosSrAnn);

    if (trial % sampleStride === 0 && savedReturns.size < maxSampleCurves) {
      savedReturns.set(trial, returns);
    }

    if (isSrAnn > bestIsSharpeAnn) {
      bestIsSharpeAnn = isSrAnn;
      winnerIndex = trial;
      winnerReturns = returns;
      winnerIsMoments = isMoments;
    }
  }

  const trialPerPeriodMoments = computeSampleMoments(isSharpesPerPeriod);
  const trialAnnMoments = computeSampleMoments(isSharpesAnn);
  const isYears = isLength / periodsPerYear;
  const fallbackVarPerPeriod = 1 / isLength;
  const srTrialsVarPerPeriod =
    numTrials > 1 ? trialPerPeriodMoments.varianceSample : fallbackVarPerPeriod;
  const srTrialsVarAnn = numTrials > 1 ? trialAnnMoments.varianceSample : 1 / isYears;

  const winnerTrial = trials[winnerIndex];
  const dsrOut = computeDsr({
    srPerPeriod: winnerTrial.isSharpePerPeriod,
    srTrialsVarPerPeriod,
    numTrials,
    numObservations: isLength,
    periodsPerYear,
    skewness: winnerIsMoments.skewness,
    rawKurtosis: winnerIsMoments.rawKurtosis,
  });

  const winnerEquity = buildEquityCurve(winnerReturns);
  const isEquity = winnerEquity.slice(0, isLength + 1);
  const oosEquity = winnerEquity.slice(isLength);
  const isMaxDrawdown = computeMaxDrawdown(isEquity).maxDrawdown;
  const oosMaxDrawdown = computeMaxDrawdown(oosEquity).maxDrawdown;

  const regression = computeOlsRegression(isSharpesAnn, oosSharpesAnn);

  let oosSum = 0;
  for (let i = 0; i < oosSharpesAnn.length; i++) oosSum += oosSharpesAnn[i];
  const meanOosSharpeAnn = oosSum / numTrials;

  const sortedByIs = [...trials].sort((a, b) => b.isSharpeAnn - a.isSharpeAnn);
  const topCount = Math.max(1, Math.ceil(numTrials * 0.1));
  let negCount = 0;
  for (let i = 0; i < topCount; i++) {
    if (sortedByIs[i].oosSharpeAnn < 0) negCount += 1;
  }

  savedReturns.set(winnerIndex, winnerReturns);
  const sampleCurves: { index: number; isWinner: boolean; equityCurve: number[] }[] = [];
  for (const [idx, rets] of savedReturns.entries()) {
    sampleCurves.push({
      index: idx,
      isWinner: idx === winnerIndex,
      equityCurve: idx === winnerIndex ? winnerEquity : buildEquityCurve(rets),
    });
  }

  return {
    memoryMode,
    numTrials,
    isLength,
    oosLength,
    splitIndex: isLength,
    periodsPerYear,
    winner: {
      index: winnerIndex,
      isSharpeAnn: winnerTrial.isSharpeAnn,
      oosSharpeAnn: winnerTrial.oosSharpeAnn,
      isSharpePerPeriod: winnerTrial.isSharpePerPeriod,
      oosSharpePerPeriod: winnerTrial.oosSharpePerPeriod,
      isSkewness: winnerIsMoments.skewness,
      isRawKurtosis: winnerIsMoments.rawKurtosis,
      dsr: dsrOut.dsr,
      psrZero: dsrOut.psrZero,
      sr0Annualized: dsrOut.sr0Annualized,
      equityCurve: winnerEquity,
      isMaxDrawdown,
      oosMaxDrawdown,
    },
    srTrialsVarAnn,
    srTrialsVarPerPeriod,
    theoreticalExpectedMaxSharpeAnn: expectedMaxSharpeNull(numTrials) / Math.sqrt(isYears),
    meanOosSharpeAnn,
    regression,
    topDecileOosNegativeRate: negCount / topCount,
    trials,
    sampleCurves,
  };
}
