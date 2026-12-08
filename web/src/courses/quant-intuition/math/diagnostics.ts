/**
 * Lesson 5 Math Engine: Non-Normal Sharpe Ratio Standard Error,
 * Probabilistic Sharpe Ratio (PSR), Minimum Track Record Length (MinTRL),
 * Two-Gaussian Mixture Exact Four Moments, and Blind-Test Strategy Diagnostics.
 *
 * STRICT CONVENTIONS (CONTROVERSIES_AND_BOUNDARIES.md Ch. 4 #1-#3):
 * 1. `rawKurtosis` is ALWAYS raw fourth central moment (Normal = 3.0, NEVER excess kurtosis = 0).
 * 2. `srPerPeriod` and `srRefPerPeriod` in core functions are ALWAYS non-annualized per-period SR.
 * 3. Pearson feasibility inequality: rawKurtosis >= skewness^2 + 1 guarantees positive variance.
 *
 * Primary references:
 * - [Doc05-PSR] Bailey & López de Prado (2012), The Sharpe Ratio Efficient Frontier (pp. 4-39)
 * - MASTER_KNOWLEDGE_BASE.md Module 5 & Section 11 (Sim 5)
 */

import {
  computeMaxDrawdown,
  computeSampleMoments,
  createNormalSampler,
  createRng,
  normalCdf,
  normalInvCdf,
} from './statsCore';

/** Check Pearson's universal moment bound: rawKurtosis >= skewness^2 + 1. */
export function isPearsonFeasible(skewness: number, rawKurtosis: number): boolean {
  return rawKurtosis >= skewness * skewness + 1 - 1e-12;
}

/** Project a (skewness, rawKurtosis) pair onto the Pearson-feasible domain for safe UI controls. */
export function clampToPearsonBound(skewness: number, rawKurtosis: number): number {
  return Math.max(rawKurtosis, skewness * skewness + 1.0001);
}

/**
 * Compute the non-normal moment multiplier inside the Mertens/Opdyke Sharpe variance:
 *   M(SR, gamma_3, gamma_4) = 1 - gamma_3 * SR + ((gamma_4 - 1) / 4) * SR^2
 * Strictly uses RAW kurtosis (Normal = 3 -> (3 - 1)/4 = 0.5) and NON-ANNUALIZED SR.
 */
export function sharpeVarianceFactor(
  srPerPeriod: number,
  skewness = 0,
  rawKurtosis = 3,
): number {
  return 1 - skewness * srPerPeriod + ((rawKurtosis - 1) / 4) * srPerPeriod * srPerPeriod;
}

/**
 * Non-normal Bessel-corrected standard error of the per-period Sharpe ratio [Doc05-PSR, Eq. 9]:
 *   sigma_SR = sqrt((1 - skew * sr + ((rawKurtosis - 1) / 4) * sr^2) / (n - 1))
 *
 * Under Normal returns (skew = 0, rawKurtosis = 3), reduces identically to Lo (2002):
 *   sqrt((1 + 0.5 * sr^2) / (n - 1)).
 */
export function sharpeStdError(
  srPerPeriod: number,
  n: number,
  skewness = 0,
  rawKurtosis = 3,
): number {
  if (n <= 1) {
    throw new RangeError(`Sample size n must be > 1 (received ${n}).`);
  }
  const factor = sharpeVarianceFactor(srPerPeriod, skewness, rawKurtosis);
  if (factor <= 0) {
    throw new RangeError(
      `Invalid non-positive Sharpe variance factor (${factor.toFixed(6)}). ` +
        `Ensure rawKurtosis uses Normal=3 (not excess=0) and obeys rawKurtosis >= skew^2 + 1.`,
    );
  }
  return Math.sqrt(factor / (n - 1));
}

export interface PsrParams {
  /** Observed NON-ANNUALIZED per-period Sharpe ratio. */
  srPerPeriod: number;
  /** Benchmark NON-ANNUALIZED per-period Sharpe ratio SR* (default 0). */
  srRefPerPeriod?: number;
  /** Number of return observations n > 1. */
  n: number;
  /** Sample skewness gamma_3 (Normal = 0). */
  skewness?: number;
  /** Sample RAW kurtosis gamma_4 (Normal = 3, NOT excess kurtosis = 0). */
  rawKurtosis?: number;
}

export interface PsrResult {
  psr: number;
  zScore: number;
  stdError: number;
  /** Counterfactual PSR assuming Normal returns (skew = 0, rawKurtosis = 3). */
  normalPsr: number;
  normalStdError: number;
  /** True when rawKurtosis >= skewness^2 + 1. */
  pearsonFeasible: boolean;
  /** Warning flag: CLT asymptotic approximation requires n > 30 [Doc05-PSR, p. 11]. */
  belowCltThreshold: boolean;
}

/**
 * Probabilistic Sharpe Ratio (PSR) [Doc05-PSR, Eq. 11]:
 *   PSR(SR*) = Phi((SR - SR*) / sigma_SR)
 */
export function computePsr(params: PsrParams): PsrResult {
  const {
    srPerPeriod,
    srRefPerPeriod = 0,
    n,
    skewness = 0,
    rawKurtosis = 3,
  } = params;

  const stdError = sharpeStdError(srPerPeriod, n, skewness, rawKurtosis);
  const zScore = (srPerPeriod - srRefPerPeriod) / stdError;
  const psr = normalCdf(zScore);

  const normalStdError = sharpeStdError(srPerPeriod, n, 0, 3);
  const normalPsr = normalCdf((srPerPeriod - srRefPerPeriod) / normalStdError);

  return {
    psr,
    zScore,
    stdError,
    normalPsr,
    normalStdError,
    pearsonFeasible: isPearsonFeasible(skewness, rawKurtosis),
    belowCltThreshold: n <= 30,
  };
}

/**
 * Convenience wrapper that safely converts annualized Sharpe ratios to per-period
 * scale before calling `computePsr`, eliminating annualization-scale bugs.
 */
export function computePsrFromAnnualized(params: {
  srAnnualized: number;
  srRefAnnualized?: number;
  periodsPerYear: number;
  n: number;
  skewness?: number;
  rawKurtosis?: number;
}): PsrResult {
  const scale = Math.sqrt(params.periodsPerYear);
  return computePsr({
    srPerPeriod: params.srAnnualized / scale,
    srRefPerPeriod: (params.srRefAnnualized ?? 0) / scale,
    n: params.n,
    skewness: params.skewness ?? 0,
    rawKurtosis: params.rawKurtosis ?? 3,
  });
}

export interface MinTrlParams {
  /** Observed NON-ANNUALIZED per-period Sharpe ratio. */
  srPerPeriod: number;
  /** Benchmark NON-ANNUALIZED per-period Sharpe ratio SR* (default 0). */
  srRefPerPeriod?: number;
  /** One-sided significance level alpha (default 0.05 -> 95% confidence). */
  alpha?: number;
  /** Sample skewness (Normal = 0). */
  skewness?: number;
  /** Sample RAW kurtosis (Normal = 3). */
  rawKurtosis?: number;
  /** Sampling frequency per year used to report `years = observations / periodsPerYear` (default 12). */
  periodsPerYear?: number;
}

export interface MinTrlResult {
  /** Minimum required number of return observations n*. */
  observations: number;
  /** Minimum track record length expressed in calendar years (observations / periodsPerYear). */
  years: number;
  /** Counterfactual observations assuming Normal returns (skew = 0, rawKurtosis = 3). */
  normalObservations: number;
  /** Counterfactual years assuming Normal returns. */
  normalYears: number;
  zAlpha: number;
  /** True if n* <= 30, where Hogg & Tanis CLT heuristic advises caution. */
  belowCltThreshold: boolean;
}

/**
 * Minimum Track Record Length (MinTRL) [Doc05-PSR, Eq. 13]:
 *   MinTRL = 1 + [1 - skew * sr + ((rawKurtosis - 1) / 4) * sr^2] * (Z_{1-alpha} / (sr - sr*))^2
 */
export function computeMinTrl(params: MinTrlParams): MinTrlResult {
  const {
    srPerPeriod,
    srRefPerPeriod = 0,
    alpha = 0.05,
    skewness = 0,
    rawKurtosis = 3,
    periodsPerYear = 12,
  } = params;

  const zAlpha = normalInvCdf(1 - alpha);
  const diff = srPerPeriod - srRefPerPeriod;

  if (diff <= 0) {
    return {
      observations: Infinity,
      years: Infinity,
      normalObservations: Infinity,
      normalYears: Infinity,
      zAlpha,
      belowCltThreshold: false,
    };
  }

  const factor = sharpeVarianceFactor(srPerPeriod, skewness, rawKurtosis);
  if (factor <= 0) {
    throw new RangeError(
      `Invalid non-positive Sharpe variance factor (${factor.toFixed(6)}). Check rawKurtosis >= skew^2 + 1.`,
    );
  }

  const ratioSq = (zAlpha / diff) * (zAlpha / diff);
  const observations = 1 + factor * ratioSq;
  const normalFactor = sharpeVarianceFactor(srPerPeriod, 0, 3);
  const normalObservations = 1 + normalFactor * ratioSq;

  return {
    observations,
    years: observations / periodsPerYear,
    normalObservations,
    normalYears: normalObservations / periodsPerYear,
    zAlpha,
    belowCltThreshold: observations <= 30,
  };
}

/**
 * Safe annualized-input wrapper for `computeMinTrl`.
 */
export function computeMinTrlFromAnnualized(params: {
  srAnnualized: number;
  srRefAnnualized?: number;
  alpha?: number;
  skewness?: number;
  rawKurtosis?: number;
  periodsPerYear: number;
}): MinTrlResult {
  const scale = Math.sqrt(params.periodsPerYear);
  return computeMinTrl({
    srPerPeriod: params.srAnnualized / scale,
    srRefPerPeriod: (params.srRefAnnualized ?? 0) / scale,
    alpha: params.alpha ?? 0.05,
    skewness: params.skewness ?? 0,
    rawKurtosis: params.rawKurtosis ?? 3,
    periodsPerYear: params.periodsPerYear,
  });
}

export interface TwoGaussianMixtureParams {
  mu1: number;
  mu2: number;
  sigma1: number;
  sigma2: number;
  /** Probability weight of Gaussian component 1 (component 2 has weight 1 - p). */
  p: number;
  riskFree?: number;
}

export interface TwoGaussianMixtureMoments {
  mean: number;
  variance: number;
  std: number;
  skewness: number;
  rawKurtosis: number;
  excessKurtosis: number;
  sharpe: number;
}

/**
 * Closed-form first four moments and Sharpe ratio of a two-Gaussian mixture [Doc05-PSR, Eqs. 21-31]:
 *   X ~ p * N(mu1, sigma1^2) + (1 - p) * N(mu2, sigma2^2)
 */
export function twoGaussianMixtureMoments(
  params: TwoGaussianMixtureParams,
): TwoGaussianMixtureMoments {
  const { mu1, mu2, sigma1, sigma2, p, riskFree = 0 } = params;
  const q = 1 - p;
  const s1Sq = sigma1 * sigma1;
  const s2Sq = sigma2 * sigma2;

  const mean = p * mu1 + q * mu2;
  const d1 = mu1 - mean;
  const d2 = mu2 - mean;

  const m2 = p * (s1Sq + d1 * d1) + q * (s2Sq + d2 * d2);
  const m3 = p * (d1 * d1 * d1 + 3 * d1 * s1Sq) + q * (d2 * d2 * d2 + 3 * d2 * s2Sq);
  const m4 =
    p * (d1 ** 4 + 6 * d1 * d1 * s1Sq + 3 * s1Sq * s1Sq) +
    q * (d2 ** 4 + 6 * d2 * d2 * s2Sq + 3 * s2Sq * s2Sq);

  const std = Math.sqrt(m2);
  const skewness = std > 1e-12 ? m3 / (std * std * std) : 0;
  const rawKurtosis = m2 > 1e-12 ? m4 / (m2 * m2) : 3;

  return {
    mean,
    variance: m2,
    std,
    skewness,
    rawKurtosis,
    excessKurtosis: rawKurtosis - 3,
    sharpe: std > 1e-12 ? (mean - riskFree) / std : 0,
  };
}

export interface HistogramBin {
  binStart: number;
  binEnd: number;
  binMid: number;
  count: number;
  frequency: number;
}

/** Build an equal-width return distribution histogram for UI visualization. */
export function buildReturnHistogram(
  returns: readonly number[],
  numBins = 14,
): HistogramBin[] {
  if (returns.length === 0 || numBins <= 0) return [];
  let minVal = returns[0];
  let maxVal = returns[0];
  for (let i = 1; i < returns.length; i++) {
    if (returns[i] < minVal) minVal = returns[i];
    if (returns[i] > maxVal) maxVal = returns[i];
  }
  const pad = Math.max(1e-4, (maxVal - minVal) * 0.02);
  const lo = minVal - pad;
  const hi = maxVal + pad;
  const width = (hi - lo) / numBins;

  const counts = new Array<number>(numBins).fill(0);
  for (let i = 0; i < returns.length; i++) {
    const idx = Math.min(numBins - 1, Math.max(0, Math.floor((returns[i] - lo) / width)));
    counts[idx] += 1;
  }

  return counts.map((count, i) => {
    const binStart = lo + i * width;
    const binEnd = binStart + width;
    return {
      binStart,
      binEnd,
      binMid: 0.5 * (binStart + binEnd),
      count,
      frequency: count / returns.length,
    };
  });
}

export interface BlindDiagnosticStrategy {
  id: 'A' | 'B' | 'C';
  blindLabel: string;
  revealedArchetype: string;
  summaryTag: string;
  returns: number[];
  equityCurve: number[];
  histogram: HistogramBin[];
  n: number;
  periodsPerYear: number;
  annualizedReturn: number;
  annualizedVol: number;
  annualizedSharpe: number;
  perPeriodSharpe: number;
  maxDrawdown: number;
  worstPeriodReturn: number;
  bestPeriodReturn: number;
  winRate: number;
  skewness: number;
  rawKurtosis: number;
  /** PSR vs benchmark srRefAnnualized assuming naive Normal returns. */
  normalPsr: number;
  /** True Non-Normal PSR vs benchmark srRefAnnualized. */
  truePsr: number;
  /** True Non-Normal PSR vs SR* = 0. */
  truePsrZero: number;
  /** Naive Normal PSR vs SR* = 0. */
  normalPsrZero: number;
  /** Minimum track record length (years) assuming Normal returns. */
  normalMinTrlYears: number;
  /** True Non-Normal minimum track record length (years). */
  trueMinTrlYears: number;
}

export interface BlindDiagnosticParams {
  /** Number of monthly periods (default 36 = 3 years). */
  numPeriods?: number;
  /** Sampling frequency per year (default 12 = monthly). */
  periodsPerYear?: number;
  /** Benchmark annualized Sharpe SR* for PSR / MinTRL audit (default 0.5). */
  srRefAnnualized?: number;
  /** Significance level alpha for MinTRL (default 0.05 = 95% confidence). */
  alpha?: number;
  seed?: number;
}

/**
 * Exact shift-and-scale affine calibration preserving sample skewness and raw kurtosis
 * identically while targeting an exact sample mean and sample standard deviation.
 */
function calibrateSeries(raw: readonly number[], targetMean: number, targetStdSample: number): number[] {
  const m = computeSampleMoments(raw);
  const scale = m.stdSample > 1e-12 ? targetStdSample / m.stdSample : 0;
  return raw.map((x) => targetMean + (x - m.mean) * scale);
}

function summarizeStrategy(
  id: 'A' | 'B' | 'C',
  blindLabel: string,
  revealedArchetype: string,
  summaryTag: string,
  returns: number[],
  periodsPerYear: number,
  srRefAnnualized: number,
  alpha: number,
): BlindDiagnosticStrategy {
  const moments = computeSampleMoments(returns);
  const sqrtQ = Math.sqrt(periodsPerYear);
  const equityCurve: number[] = [1];
  let eq = 1;
  let wins = 0;
  let worst = Infinity;
  let best = -Infinity;

  for (let i = 0; i < returns.length; i++) {
    const r = returns[i];
    eq = Math.max(1e-6, eq * (1 + r));
    equityCurve.push(eq);
    if (r > 0) wins += 1;
    if (r < worst) worst = r;
    if (r > best) best = r;
  }

  const dd = computeMaxDrawdown(equityCurve).maxDrawdown;
  const srRefPerPeriod = srRefAnnualized / sqrtQ;

  const psrBench = computePsr({
    srPerPeriod: moments.sharpePerPeriod,
    srRefPerPeriod,
    n: returns.length,
    skewness: moments.skewness,
    rawKurtosis: moments.rawKurtosis,
  });

  const psrZero = computePsr({
    srPerPeriod: moments.sharpePerPeriod,
    srRefPerPeriod: 0,
    n: returns.length,
    skewness: moments.skewness,
    rawKurtosis: moments.rawKurtosis,
  });

  const minTrl = computeMinTrl({
    srPerPeriod: moments.sharpePerPeriod,
    srRefPerPeriod,
    alpha,
    skewness: moments.skewness,
    rawKurtosis: moments.rawKurtosis,
    periodsPerYear,
  });

  const years = returns.length / periodsPerYear;
  const cagr = years > 0 ? Math.pow(eq, 1 / years) - 1 : 0;

  return {
    id,
    blindLabel,
    revealedArchetype,
    summaryTag,
    returns,
    equityCurve,
    histogram: buildReturnHistogram(returns, 12),
    n: returns.length,
    periodsPerYear,
    annualizedReturn: cagr,
    annualizedVol: moments.stdSample * sqrtQ,
    annualizedSharpe: moments.sharpePerPeriod * sqrtQ,
    perPeriodSharpe: moments.sharpePerPeriod,
    maxDrawdown: dd,
    worstPeriodReturn: worst,
    bestPeriodReturn: best,
    winRate: returns.length > 0 ? wins / returns.length : 0,
    skewness: moments.skewness,
    rawKurtosis: moments.rawKurtosis,
    normalPsr: psrBench.normalPsr,
    truePsr: psrBench.psr,
    normalPsrZero: psrZero.normalPsr,
    truePsrZero: psrZero.psr,
    normalMinTrlYears: minTrl.normalYears,
    trueMinTrlYears: minTrl.years,
  };
}

/**
 * Generate three blind-test strategies with nearly identical headline annualized Sharpe (~1.48-1.56)
 * to expose why point-estimate Sharpe is blind to skew, fat tails, and volatility scale:
 * - Strategy A ("Smooth Penny-Picker / Short-Vol Crash Mixture", Doc05 Eq. 6):
 *   Highest headline SR (~1.56), high win rate, smooth upward slope, severe left-tail cliff
 *   (skew ~ -2.4, rawKurt ~ 10+): passes naive Normal PSR but FAILS True Non-Normal PSR!
 * - Strategy B ("Steady Positive-Skew Trend"):
 *   Slightly lower headline SR (~1.48), lower win rate, positive skew (> +1.0), clean tails:
 *   True Non-Normal PSR EXCEEDS Normal PSR and beats Strategy A cleanly!
 * - Strategy C ("High-Vol Rollercoaster / Near-Normal"):
 *   Headline SR (~1.50), near-Gaussian moments (skew ~ 0, rawKurt ~ 3), high volatility (~32%):
 *   Normal PSR ~ True PSR, yet much deeper drawdowns than Strategy B despite identical Sharpe.
 */
export function generateBlindDiagnosticStrategies(
  params: BlindDiagnosticParams = {},
): BlindDiagnosticStrategy[] {
  const {
    numPeriods = 36,
    periodsPerYear = 12,
    srRefAnnualized = 0.5,
    alpha = 0.05,
    seed = 505,
  } = params;

  const n = Math.max(12, Math.floor(numPeriods));
  const sqrtQ = Math.sqrt(periodsPerYear);

  // Strategy A: Doc05 Eq. 6 Short-Vol / Crash Mixture (smooth monthly gains + rare cliff crash)
  const sampleA = createNormalSampler(seed);
  const rawA = new Array<number>(n);
  const crashIdx1 = Math.floor(n * 0.44);
  const crashIdx2 = Math.floor(n * 0.83);
  for (let i = 0; i < n; i++) {
    rawA[i] = 0.85 + 0.35 * sampleA();
  }
  // Inject two left-tail crash draws matching Doc05 Eq. 6 short-vol crash mixture
  rawA[crashIdx1] = -2.0;
  rawA[crashIdx2] = -5.4;
  const stdA = 0.14 / sqrtQ; // 14% annualized vol
  const meanA = (1.56 / sqrtQ) * stdA; // 1.56 annualized SR (highest headline SR!)
  const returnsA = calibrateSeries(rawA, meanA, stdA);

  // Strategy B: Positive-Skew Trend Follower (modest choppy base + crisp right-tail breakouts)
  const sampleB = createNormalSampler(seed + 111);
  const rawB = new Array<number>(n);
  for (let i = 0; i < n; i++) {
    const z = sampleB();
    // Smooth exponential tilt (lognormal-like right skew with controlled moderate kurtosis)
    rawB[i] = Math.exp(0.58 * z) - 1;
  }
  const stdB = 0.14 / sqrtQ; // 14% annualized vol
  const meanB = (1.48 / sqrtQ) * stdB; // 1.48 annualized SR (slightly lower than A!)
  const returnsB = calibrateSeries(rawB, meanB, stdB);

  // Strategy C: High-Vol Near-Gaussian Rollercoaster (symmetric normal, high drawdown scale)
  const sampleC = createNormalSampler(seed + 222);
  const rawC = new Array<number>(n);
  // Antithetic pairing ensures near-zero skewness and near-3 raw kurtosis for any sample size n
  const half = Math.floor(n / 2);
  for (let i = 0; i < half; i++) {
    const z = sampleC();
    rawC[2 * i] = z;
    rawC[2 * i + 1] = -z;
  }
  if (n % 2 === 1) rawC[n - 1] = 0;
  // Deterministic Fisher-Yates shuffle (exact bijection for any n, preserving exact symmetry)
  const rngC = createRng(seed + 333);
  const permC = [...rawC];
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(rngC() * (i + 1));
    const tmp = permC[i];
    permC[i] = permC[j];
    permC[j] = tmp;
  }
  const stdC = 0.32 / sqrtQ; // 32% annualized vol (rollercoaster)
  const meanC = (1.5 / sqrtQ) * stdC; // 1.50 annualized SR
  const returnsC = calibrateSeries(permC, meanC, stdC);

  return [
    summarizeStrategy(
      'A',
      '策略 A',
      '压路机前捡硬币（卖波动率 / 崩盘混合型）',
      '高表观夏普 · 强负偏厚尾 · 伪稳健陷阱',
      returnsA,
      periodsPerYear,
      srRefAnnualized,
      alpha,
    ),
    summarizeStrategy(
      'B',
      '策略 B',
      '正偏趋势跟随（截断亏损 / 放飞右尾型）',
      '正偏厚右尾 · 非正态 PSR 反超 · 最短验证期',
      returnsB,
      periodsPerYear,
      srRefAnnualized,
      alpha,
    ),
    summarizeStrategy(
      'C',
      '策略 C',
      '高波动过山车（近正态对称型）',
      '分布干净对称 · 但高波动带来深度回撤煎熬',
      returnsC,
      periodsPerYear,
      srRefAnnualized,
      alpha,
    ),
  ];
}
