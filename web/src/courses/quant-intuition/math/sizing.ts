/**
 * Lesson 8: Scientific Position Sizing — Continuous & Fractional Kelly,
 * Estimation Error Asymmetry, Multi-Asset Kelly, and Strict t-2 Volatility Targeting.
 *
 * Pure TypeScript — zero React/DOM dependencies.
 * Strictly aligned with Thorp (2006) [Doc04-Kelly] & Harvey et al. (2018) [Doc06-VolTgt].
 */

import {
  clamp,
  computeMaxDrawdown,
  computeSampleMoments,
  createNormalSampler,
  createRng,
  median,
  quantile,
} from './statsCore';

export interface KellyGrowthInput {
  /** Estimated annualized arithmetic drift m (e.g., 0.11). */
  driftMu: number;
  /** Annualized volatility s > 0 (e.g., 0.15). */
  volatilitySigma: number;
  /** Risk-free lending rate r (default 0). */
  riskFreeRate?: number;
  /** Borrowing rate r_b >= r when leverage f > 1 (defaults to riskFreeRate = ideal frictionless). */
  borrowingRate?: number;
  /** Kelly multiplier c = f / f* (default 1.0). Ignored if explicitLeverage is provided. */
  fractionMultiplier?: number;
  /** Explicit leverage f to evaluate directly (overrides fractionMultiplier if provided). */
  explicitLeverage?: number;
  /** Ratio of true excess drift to estimated excess drift alpha_m = (m_t - r)/(m_e - r) (default 1.0). */
  trueDriftRatio?: number;
}

export interface KellyGrowthResult {
  /** Frictionless theoretical full-Kelly leverage f*_ideal = (m - r) / s^2. */
  fStarIdeal: number;
  /** Borrowing-spread-adjusted optimal leverage f* (accounts for r_b > r kink at f = 1). */
  fStarWithBorrow: number;
  /** Evaluated leverage f. */
  leverage: number;
  /** Multiplier c = f / f*_est. */
  fractionMultiplier: number;
  /** Expected continuous log growth rate g(f) under estimated drift. */
  logGrowthEstimated: number;
  /** Expected continuous log growth rate g_true(f) under true drift ratio alpha_m. */
  logGrowthTrue: number;
  /** Excess log growth rate above risk-free rate under true drift. */
  excessLogGrowthTrue: number;
  /** Volatility drag term -0.5 * f^2 * s^2. */
  volatilityDrag: number;
  /** Annualized portfolio volatility |f| * s. */
  portfolioVolatility: number;
  /** Fraction of optimal excess log growth retained (when alpha_m = 1, equals c*(2-c)). */
  excessGrowthRetention: number;
  /** Standardized estimation-error growth rate 2*alpha_m*c - c^2 in units of (m_e-r)^2/(2s^2). */
  normalizedTrueGrowth: number;
  /** Perpetual probability of ever halving (r=0 diffusion benchmark): (0.5)^(2*g_excess / vol^2). */
  perpetualHalvingProb: number;
  /** Perpetual probability of doubling before halving (r=0 benchmark): (1 - 0.5^a) / (1 - 0.25^a). */
  probDoubleBeforeHalve: number;
  /** Years to reach 2-sigma non-loss confidence holding underlying asset (m, s) fixed (Doc04 Pitfall #11). */
  waitTime2SigmaFixedAssetYears: number;
  /** Years to reach 2-sigma non-loss confidence at the reference full-Kelly growth rate (Doc04 Ex 7.1 text). */
  waitTime2SigmaFixedGrowthYears: number;
}

/**
 * Evaluate continuous log growth rate g(f) with optional borrowing-rate kink at f = 1 (Doc04 Ex 7.2).
 */
export function evaluateContinuousLogGrowth(
  f: number,
  driftMu: number,
  volatilitySigma: number,
  riskFreeRate = 0,
  borrowingRate?: number,
): number {
  const rb = Math.max(riskFreeRate, borrowingRate ?? riskFreeRate);
  const s2 = volatilitySigma * volatilitySigma;
  if (f <= 1) {
    return riskFreeRate + f * (driftMu - riskFreeRate) - 0.5 * f * f * s2;
  }
  return rb + f * (driftMu - rb) - 0.5 * f * f * s2;
}

/**
 * Standardized estimation-error growth surface g_norm(c; alpha_m) = 2 * alpha_m * c - c^2
 * in units of m_e^2 / (2 * s^2) (Doc04 §7.3 Fig. 5).
 *
 * Benchmarks at alpha_m = 0.5 (true edge is half of estimated edge):
 * - Half-Kelly (c = 0.5): +0.25 (hits true optimum!)
 * - Full-Kelly (c = 1.0):  0.00 (stagnant wild oscillation)
 * - 1.5x Kelly (c = 1.5): -0.75 (asymptotic ruin!)
 */
export function computeKellyEstimationError(
  fractionMultiplierC: number,
  trueDriftRatioAlphaM: number,
): number {
  return 2 * trueDriftRatioAlphaM * fractionMultiplierC - fractionMultiplierC * fractionMultiplierC;
}

/**
 * Compute continuous-time Kelly optimal leverage, fractional Kelly scaling,
 * borrowing spread compression (Doc04 Ex 7.2), estimation-error impact (Doc04 §7.3),
 * and perpetual drawdown/wait-time analytics (Doc04 §7.4 & Pitfall #11).
 */
export function computeKellyGrowth(input: KellyGrowthInput): KellyGrowthResult {
  const m = input.driftMu;
  const s = Math.max(1e-6, input.volatilitySigma);
  const s2 = s * s;
  const r = input.riskFreeRate ?? 0;
  const rb = Math.max(r, input.borrowingRate ?? r);
  const alphaM = input.trueDriftRatio ?? 1.0;

  const fStarIdeal = (m - r) / s2;

  let fStarWithBorrow: number;
  if (m - r <= s2) {
    fStarWithBorrow = (m - r) / s2;
  } else if (m - rb > s2) {
    fStarWithBorrow = (m - rb) / s2;
  } else {
    // Borrowing spread kink: optimal leverage pins exactly at f* = 1 (unlevered)
    fStarWithBorrow = 1.0;
  }

  const leverage =
    input.explicitLeverage !== undefined
      ? input.explicitLeverage
      : (input.fractionMultiplier ?? 1.0) * fStarWithBorrow;

  const fractionMultiplier =
    Math.abs(fStarWithBorrow) > 1e-12 ? leverage / fStarWithBorrow : 0;

  const logGrowthEstimated = evaluateContinuousLogGrowth(leverage, m, s, r, rb);
  const mTrue = r + alphaM * (m - r);
  const logGrowthTrue = evaluateContinuousLogGrowth(leverage, mTrue, s, r, rb);
  const excessLogGrowthTrue = logGrowthTrue - r;
  const volatilityDrag = -0.5 * leverage * leverage * s2;
  const portfolioVolatility = Math.abs(leverage) * s;

  const optimalTrueExcess =
    Math.max(0, evaluateContinuousLogGrowth(fStarWithBorrow, m, s, r, rb) - r);
  const excessGrowthRetention =
    optimalTrueExcess > 1e-12 ? (logGrowthEstimated - r) / optimalTrueExcess : 0;

  const cIdeal = Math.abs(fStarIdeal) > 1e-12 ? leverage / fStarIdeal : 0;
  const normalizedTrueGrowth = computeKellyEstimationError(cIdeal, alphaM);

  let perpetualHalvingProb = 1.0;
  let probDoubleBeforeHalve = 0.0;
  let waitTime2SigmaFixedAssetYears = Infinity;
  let waitTime2SigmaFixedGrowthYears = Infinity;

  if (excessLogGrowthTrue > 1e-12 && portfolioVolatility > 1e-12) {
    const a = (2 * excessLogGrowthTrue) / (portfolioVolatility * portfolioVolatility);
    perpetualHalvingProb = Math.pow(0.5, a);
    const num = 1 - Math.pow(0.5, a);
    const den = 1 - Math.pow(0.25, a);
    probDoubleBeforeHalve = den > 1e-12 ? num / den : 0.5;
    waitTime2SigmaFixedAssetYears =
      (4 * portfolioVolatility * portfolioVolatility) / (excessLogGrowthTrue * excessLogGrowthTrue);
  }

  const fullKellyExcess = Math.max(0, 0.5 * ((m - r) * (m - r)) / s2);
  if (cIdeal > 0 && cIdeal < 2 && fullKellyExcess > 1e-12) {
    // Doc04 Ex 7.1 fixed-growth interpretation: t * g = 4*c / (1 - c/2)
    waitTime2SigmaFixedGrowthYears = (4 * cIdeal) / ((1 - 0.5 * cIdeal) * fullKellyExcess);
  }

  return {
    fStarIdeal,
    fStarWithBorrow,
    leverage,
    fractionMultiplier,
    logGrowthEstimated,
    logGrowthTrue,
    excessLogGrowthTrue,
    volatilityDrag,
    portfolioVolatility,
    excessGrowthRetention,
    normalizedTrueGrowth,
    perpetualHalvingProb,
    probDoubleBeforeHalve,
    waitTime2SigmaFixedAssetYears,
    waitTime2SigmaFixedGrowthYears,
  };
}

export interface TwoAssetKellyInput {
  mu1: number;
  mu2: number;
  sigma1: number;
  sigma2: number;
  correlation: number;
  riskFreeRate?: number;
  /** Optional L1 gross leverage cap sum(|f_i|) <= maxGrossLeverage (e.g., 2.0 for 50% Reg-T margin). */
  maxGrossLeverage?: number;
}

export interface TwoAssetKellyResult {
  isSingular: boolean;
  determinant: number;
  unconstrainedWeights: [number, number];
  constrainedWeights: [number, number];
  grossLeverage: number;
  logGrowth: number;
}

/**
 * Two-asset continuous Kelly F* = C^{-1}(M - R) with collinearity singularity guard
 * (Doc04 §8 BRK.A / BRK.B pitfall) and optional L1 gross leverage projection.
 */
export function computeTwoAssetKelly(input: TwoAssetKellyInput): TwoAssetKellyResult {
  const r = input.riskFreeRate ?? 0;
  const s1 = Math.max(1e-8, input.sigma1);
  const s2 = Math.max(1e-8, input.sigma2);
  const rho = clamp(input.correlation, -1, 1);

  const c11 = s1 * s1;
  const c22 = s2 * s2;
  const c12 = rho * s1 * s2;
  const det = c11 * c22 - c12 * c12;

  if (Math.abs(det) < 1e-10) {
    return {
      isSingular: true,
      determinant: det,
      unconstrainedWeights: [0, 0],
      constrainedWeights: [0, 0],
      grossLeverage: 0,
      logGrowth: r,
    };
  }

  const e1 = input.mu1 - r;
  const e2 = input.mu2 - r;
  const f1 = (c22 * e1 - c12 * e2) / det;
  const f2 = (-c12 * e1 + c11 * e2) / det;

  let cf1 = f1;
  let cf2 = f2;
  const gross = Math.abs(f1) + Math.abs(f2);
  if (input.maxGrossLeverage !== undefined && gross > input.maxGrossLeverage && gross > 1e-12) {
    const scale = Math.max(0, input.maxGrossLeverage) / gross;
    cf1 = f1 * scale;
    cf2 = f2 * scale;
  }

  const portVar = cf1 * cf1 * c11 + 2 * cf1 * cf2 * c12 + cf2 * cf2 * c22;
  const logGrowth = r + cf1 * e1 + cf2 * e2 - 0.5 * portVar;

  return {
    isSingular: false,
    determinant: det,
    unconstrainedWeights: [f1, f2],
    constrainedWeights: [cf1, cf2],
    grossLeverage: Math.abs(cf1) + Math.abs(cf2),
    logGrowth,
  };
}

/**
 * Exact discrete two-coin symmetric Kelly optimal per-coin fraction (Doc04 Ex 6.1 & 6.2).
 * Each coin pays +1 with prob (1+m)/2 and -1 with prob (1-m)/2, pairwise correlation rho.
 *
 * Benchmarks (m = 0.1):
 * - Independent (rho = 0): f* = m / (1 + m^2) = 0.09901
 * - Perfectly correlated (rho = 1): f* = m / 2 = 0.05
 */
export function computeTwoCoinKelly(edgeM: number, correlationRho: number): number {
  const m = clamp(edgeM, 0, 0.9999);
  if (m <= 0) return 0;
  const minFeasibleRho = -(1 - m) / (1 + m);
  const rho = clamp(correlationRho, minFeasibleRho, 1);
  // Joint both-lose probability c = ((1-m)^2 + rho*(1-m^2)) / 4
  const cBothLose = ((1 - m) * (1 - m) + rho * (1 - m * m)) / 4;
  return m / (2 * (2 * cBothLose + m));
}

export interface KellySurvivalInput {
  /** Estimated win probability for a 1:1 (or winPayoff:lossPayoff) bet (default 0.55). */
  estimatedWinProb?: number;
  /** Actual true win probability (defaults to estimatedWinProb; lower to model overestimation!). */
  trueWinProb?: number;
  /** Profit multiple per unit risked on a win (default 1.0). */
  winPayoff?: number;
  /** Loss multiple per unit risked on a loss (default 1.0). */
  lossPayoff?: number;
  /** Number of rounds per trial (default 500). */
  numRounds?: number;
  /** Number of Monte Carlo trials (default 200). */
  numTrials?: number;
  /** Kelly multipliers to compare (default [0.25, 0.5, 1.0, 1.5, 2.2]). */
  multipliers?: readonly number[];
  /** Deterministic PRNG seed (default 2026). */
  seed?: number;
}

export interface KellyMultiplierOutcome {
  multiplier: number;
  label: string;
  betFraction: number;
  theoreticalLogGrowthPerRound: number;
  medianFinalWealth: number;
  meanFinalWealth: number;
  p10FinalWealth: number;
  p90FinalWealth: number;
  /** Fraction of trials whose equity ever dropped below 0.5x starting wealth. */
  halvingRate: number;
  /** Fraction of trials whose peak-to-trough max drawdown exceeded 50%. */
  drawdownOver50Rate: number;
  /** Fraction of trials whose equity ever dropped below 0.10x starting wealth (near-ruin). */
  ruinRate: number;
  medianMaxDrawdown: number;
  meanMaxDrawdown: number;
  /** Representative (median-ending) equity curve of length numRounds + 1. */
  representativeCurve: number[];
}

export interface KellySurvivalResult {
  estimatedWinProb: number;
  trueWinProb: number;
  estimatedFullKellyFraction: number;
  trueFullKellyFraction: number;
  numRounds: number;
  numTrials: number;
  outcomes: KellyMultiplierOutcome[];
}

/**
 * 500-Round Multi-Multiplier Kelly Survival Experiment (Lesson 8).
 *
 * Uses common random numbers (Doc04 Case 1) so every multiplier (0.25x, 0.5x, 1.0x, 1.5x, 2.2x)
 * experiences the exact same sequence of wins and losses on every trial.
 */
export function simulateKellySurvival(input: KellySurvivalInput = {}): KellySurvivalResult {
  const pEst = clamp(input.estimatedWinProb ?? 0.55, 0.01, 0.99);
  const pTrue = clamp(input.trueWinProb ?? pEst, 0.01, 0.99);
  const b = Math.max(0.01, input.winPayoff ?? 1.0);
  const a = Math.max(0.01, input.lossPayoff ?? 1.0);
  const numRounds = Math.max(10, Math.floor(input.numRounds ?? 500));
  const numTrials = Math.max(10, Math.floor(input.numTrials ?? 200));
  const multipliers = input.multipliers ?? [0.25, 0.5, 1.0, 1.5, 2.2];

  const fEstStar = Math.max(0, (b * pEst - a * (1 - pEst)) / (a * b));
  const fTrueStar = Math.max(0, (b * pTrue - a * (1 - pTrue)) / (a * b));

  // Pre-generate common binary outcomes (numTrials x numRounds)
  const rng = createRng(input.seed ?? 2026);
  const winMatrix: Uint8Array[] = Array.from({ length: numTrials }, () => {
    const arr = new Uint8Array(numRounds);
    for (let r = 0; r < numRounds; r++) {
      arr[r] = rng() < pTrue ? 1 : 0;
    }
    return arr;
  });

  const outcomes: KellyMultiplierOutcome[] = multipliers.map((mult) => {
    const betFraction = clamp(mult * fEstStar, 0, 0.999 / a);
    const theoGrowth =
      betFraction * a >= 1
        ? -Infinity
        : pTrue * Math.log(1 + b * betFraction) + (1 - pTrue) * Math.log(1 - a * betFraction);

    const finals = new Array<number>(numTrials);
    const maxDds = new Array<number>(numTrials);
    let halvedCount = 0;
    let dd50Count = 0;
    let ruinCount = 0;

    for (let t = 0; t < numTrials; t++) {
      const wins = winMatrix[t];
      let equity = 1.0;
      let peak = 1.0;
      let maxDd = 0;
      let minEq = 1.0;

      for (let r = 0; r < numRounds; r++) {
        equity *= wins[r] === 1 ? 1 + b * betFraction : Math.max(1e-12, 1 - a * betFraction);
        if (equity > peak) peak = equity;
        const dd = peak > 0 ? (peak - equity) / peak : 1;
        if (dd > maxDd) maxDd = dd;
        if (equity < minEq) minEq = equity;
      }

      finals[t] = equity;
      maxDds[t] = maxDd;
      if (minEq <= 0.5) halvedCount += 1;
      if (maxDd >= 0.5) dd50Count += 1;
      if (minEq <= 0.1) ruinCount += 1;
    }

    const medWealth = median(finals);
    // Pick the trial whose terminal wealth is closest to median for a faithful representative path
    let repTrialIdx = 0;
    let bestDist = Infinity;
    for (let t = 0; t < numTrials; t++) {
      const dist = Math.abs(Math.log(Math.max(1e-12, finals[t])) - Math.log(Math.max(1e-12, medWealth)));
      if (dist < bestDist) {
        bestDist = dist;
        repTrialIdx = t;
      }
    }

    const repCurve = new Array<number>(numRounds + 1);
    repCurve[0] = 1.0;
    const repWins = winMatrix[repTrialIdx];
    for (let r = 0; r < numRounds; r++) {
      repCurve[r + 1] =
        repCurve[r] * (repWins[r] === 1 ? 1 + b * betFraction : Math.max(1e-12, 1 - a * betFraction));
    }

    let meanWealthSum = 0;
    let meanDdSum = 0;
    for (let t = 0; t < numTrials; t++) {
      meanWealthSum += finals[t];
      meanDdSum += maxDds[t];
    }

    const label =
      mult === 0.5
        ? '0.5x Half-Kelly'
        : mult === 1.0
          ? '1.0x Full Kelly'
          : `${mult.toFixed(2).replace(/\.00$/, '')}x Kelly`;

    return {
      multiplier: mult,
      label,
      betFraction,
      theoreticalLogGrowthPerRound: theoGrowth,
      medianFinalWealth: medWealth,
      meanFinalWealth: meanWealthSum / numTrials,
      p10FinalWealth: quantile(finals, 0.1),
      p90FinalWealth: quantile(finals, 0.9),
      halvingRate: halvedCount / numTrials,
      drawdownOver50Rate: dd50Count / numTrials,
      ruinRate: ruinCount / numTrials,
      medianMaxDrawdown: median(maxDds),
      meanMaxDrawdown: meanDdSum / numTrials,
      representativeCurve: repCurve,
    };
  });

  return {
    estimatedWinProb: pEst,
    trueWinProb: pTrue,
    estimatedFullKellyFraction: fEstStar,
    trueFullKellyFraction: fTrueStar,
    numRounds,
    numTrials,
    outcomes,
  };
}

export interface VolTargetOptions {
  /** Target annualized volatility (e.g., 0.10 = 10%). */
  targetAnnualVol?: number;
  /** EWMA half-life in trading periods (default 20 days per Doc06 main benchmark). */
  ewmaHalfLife?: number;
  /** Maximum leverage cap w_max (default 3.0). */
  maxLeverage?: number;
  /** Prior annualized volatility used strictly for t = 0 and t = 1 before t - 2 exists (default 0.15). */
  initialAnnualVol?: number;
  /** Trading periods per year (default 252). */
  periodsPerYear?: number;
}

export interface VolTargetSeriesResult {
  /** Strict t-2 causal weights w_t applied to r_t (depends ONLY on returns[0..t-2]). */
  weights: number[];
  /** Zero-mean EWMA annualized volatility estimate computed at each bar t using returns[0..t]. */
  ewmaVolAnn: number[];
  /** Vol-targeted returns w_t * r_t. */
  scaledReturns: number[];
}

/**
 * Pure zero-lookahead t-2 EWMA Volatility Targeting filter (Doc06 Eq. 1).
 *
 * STRICT CAUSALITY INVARIANT:
 * - Zero-mean EWMA variance: sigma_t^2 = lambda * sigma_{t-1}^2 + (1 - lambda) * r_t^2
 * - Weight w_t applied to return r_t uses ONLY sigma_{t-2} (24-hour execution lag):
 *   mutating r_{t-1}, r_t, or any future return leaves w_t bit-for-bit unchanged!
 */
export function applyVolTargeting(
  returns: readonly number[],
  options: VolTargetOptions = {},
): VolTargetSeriesResult {
  const targetAnnualVol = Math.max(0.01, options.targetAnnualVol ?? 0.10);
  const ewmaHalfLife = Math.max(1, options.ewmaHalfLife ?? 20);
  const maxLeverage = Math.max(0.1, options.maxLeverage ?? 3.0);
  const initialAnnualVol = Math.max(0.01, options.initialAnnualVol ?? 0.15);
  const periodsPerYear = Math.max(1, options.periodsPerYear ?? 252);

  const lambda = Math.pow(2, -1 / ewmaHalfLife);
  const initDailyVar = (initialAnnualVol * initialAnnualVol) / periodsPerYear;
  const n = returns.length;

  const ewmaVolAnn = new Array<number>(n);
  const weights = new Array<number>(n);
  const scaledReturns = new Array<number>(n);

  let prevVar = initDailyVar;
  for (let t = 0; t < n; t++) {
    // 1) Determine w_t BEFORE observing r_{t-1} or r_t!
    const volForWeight = t >= 2 ? ewmaVolAnn[t - 2] : initialAnnualVol;
    const rawW = volForWeight > 1e-8 ? targetAnnualVol / volForWeight : 1.0;
    const w = clamp(rawW, 0, maxLeverage);
    weights[t] = w;
    scaledReturns[t] = w * returns[t];

    // 2) Update zero-mean EWMA variance at end of day t (only available to day t+2 onward)
    const r = returns[t];
    const nextVar = lambda * prevVar + (1 - lambda) * r * r;
    ewmaVolAnn[t] = Math.sqrt(Math.max(1e-12, nextVar) * periodsPerYear);
    prevVar = nextVar;
  }

  return { weights, ewmaVolAnn, scaledReturns };
}

export type VolTargetAssetRegime = 'risk_asset' | 'non_risk_asset';

export interface VolTargetSimulationInput extends VolTargetOptions {
  /**
   * Asset regime (Doc06 core contrast):
   * - 'risk_asset': Equity/Crypto with leverage effect (vol spikes accompany crashes -> higher Sharpe + lower MaxDD)
   * - 'non_risk_asset': Bond/Commodity with no leverage effect & low-vol bear segment (cuts Vol-of-Vol & tails without guaranteeing higher Sharpe)
   */
  assetRegime: VolTargetAssetRegime;
  /** Number of evaluation trading days (default 1260 = 5 years). */
  numDays?: number;
  /** EWMA warmup days prepended prior to evaluation (default 270 per Doc06). */
  warmupDays?: number;
  /** Deterministic PRNG seed (default 777). */
  seed?: number;
}

export interface VolTargetPerformanceStats {
  sharpeAnn: number;
  annualReturn: number;
  realizedVolAnn: number;
  /** Standard deviation of rolling 63-day annualized realized volatility (Vol of Vol). */
  volOfVolAnn: number;
  maxDrawdown: number;
  /** 5% Mean Shortfall (average of worst 5% daily returns, negative value). */
  cvar5Pct: number;
  skewness: number;
  rawKurtosis: number;
  annualTurnover: number;
  avgLeverage: number;
  equityCurve: number[];
}

export interface VolTargetSimulationResult {
  assetRegime: VolTargetAssetRegime;
  targetAnnualVol: number;
  ewmaHalfLife: number;
  /** Realized correlation between daily return r_t and change in conditional variance (negative = leverage effect). */
  leverageEffectCorr: number;
  /** Correlation between trailing 21d return and 1/sigma_{t-2} weight (positive = implicit momentum, negative = mean reversion). */
  implicitMomentumCorr: number;
  unscaled: VolTargetPerformanceStats;
  volTargeted: VolTargetPerformanceStats;
  weights: number[];
  ewmaVolAnn: number[];
}

function pearsonCorr(a: readonly number[], b: readonly number[]): number {
  const n = Math.min(a.length, b.length);
  if (n < 3) return 0;
  let sumA = 0;
  let sumB = 0;
  for (let i = 0; i < n; i++) {
    sumA += a[i];
    sumB += b[i];
  }
  const mA = sumA / n;
  const mB = sumB / n;
  let sAA = 0;
  let sBB = 0;
  let sAB = 0;
  for (let i = 0; i < n; i++) {
    const da = a[i] - mA;
    const db = b[i] - mB;
    sAA += da * da;
    sBB += db * db;
    sAB += da * db;
  }
  const denom = Math.sqrt(sAA * sBB);
  return denom > 1e-12 ? sAB / denom : 0;
}

function summarizeVolStats(
  returns: readonly number[],
  weights: readonly number[],
  periodsPerYear: number,
): VolTargetPerformanceStats {
  const moments = computeSampleMoments(returns);
  const sqrtFreq = Math.sqrt(periodsPerYear);

  const equityCurve = new Array<number>(returns.length + 1);
  equityCurve[0] = 1.0;
  for (let i = 0; i < returns.length; i++) {
    equityCurve[i + 1] = equityCurve[i] * Math.max(0.05, 1 + returns[i]);
  }
  const maxDrawdown = computeMaxDrawdown(equityCurve).maxDrawdown;

  // 5% Mean Shortfall (CVaR)
  const sorted = [...returns].sort((a, b) => a - b);
  const tailCount = Math.max(1, Math.floor(sorted.length * 0.05));
  let tailSum = 0;
  for (let i = 0; i < tailCount; i++) tailSum += sorted[i];
  const cvar5Pct = tailSum / tailCount;

  // Rolling 63-day realized vol -> Vol of Vol
  const rollWin = Math.min(63, Math.max(10, Math.floor(returns.length / 5)));
  const rollingVols: number[] = [];
  for (let i = rollWin; i <= returns.length; i++) {
    const winSlice = returns.slice(i - rollWin, i);
    rollingVols.push(computeSampleMoments(winSlice).stdSample * sqrtFreq);
  }
  const volOfVolAnn = rollingVols.length > 1 ? computeSampleMoments(rollingVols).stdSample : 0;

  let turnSum = 0;
  let levSum = 0;
  for (let i = 0; i < weights.length; i++) {
    levSum += weights[i];
    if (i > 0) turnSum += Math.abs(weights[i] - weights[i - 1]);
  }
  const years = Math.max(1 / periodsPerYear, returns.length / periodsPerYear);

  return {
    sharpeAnn: moments.sharpePerPeriod * sqrtFreq,
    annualReturn: moments.mean * periodsPerYear,
    realizedVolAnn: moments.stdSample * sqrtFreq,
    volOfVolAnn,
    maxDrawdown,
    cvar5Pct,
    skewness: moments.skewness,
    rawKurtosis: moments.rawKurtosis,
    annualTurnover: turnSum / years,
    avgLeverage: weights.length > 0 ? levSum / weights.length : 1,
    equityCurve,
  };
}

/**
 * Simulate strict t-2 EWMA Volatility Targeting across Risk Assets (leverage effect)
 * vs Non-Risk Assets (Bond/Commodity low-vol bear regime per Doc06).
 */
export function simulateVolTargeting(input: VolTargetSimulationInput): VolTargetSimulationResult {
  const periodsPerYear = Math.max(1, input.periodsPerYear ?? 252);
  const targetAnnualVol = Math.max(0.02, input.targetAnnualVol ?? 0.10);
  const ewmaHalfLife = Math.max(2, input.ewmaHalfLife ?? 20);
  const maxLeverage = Math.max(0.5, input.maxLeverage ?? 3.0);
  const evalDays = Math.max(120, Math.floor(input.numDays ?? 1260));
  const warmupDays = Math.max(30, Math.floor(input.warmupDays ?? 270));
  const totalDays = warmupDays + evalDays;
  const randNorm = createNormalSampler(input.seed ?? 100);

  const rawReturns = new Array<number>(totalDays);
  const condVars = new Array<number>(totalDays);

  if (input.assetRegime === 'risk_asset') {
    // Equity / Crypto risk-asset regime calibrated to Doc06 US Equity (1927-2017) Exhibits 4, 18 & 19:
    // - Calm bull regimes (~84% of time): low vol (~10.5%), steady positive drift (~+14%/yr).
    // - Crisis selloff regimes (~16% of time): asymmetric downside shocks (negative skewness)
    //   trigger Black (1976) leverage-effect volatility surge (~38-45% vol) alongside negative drift,
    //   producing negative Corr(r, dVar), positive implicit momentum Corr(R_21d, 1/sigma),
    //   unscaled SR ~ 0.40, and robust Sharpe + MaxDD + Vol-of-Vol improvement under strict t-2 vol targeting.
    const baseDailyVol = 0.105 / Math.sqrt(periodsPerYear);
    const omega = 0.06 * baseDailyVol * baseDailyVol;
    const alphaPos = 0.01;
    const gammaNeg = 0.22;
    const beta = 0.85;

    let sigma2 = baseDailyVol * baseDailyVol;
    for (let t = 0; t < totalDays; t++) {
      const evalIdx = t - warmupDays;
      const inStress1 =
        evalIdx >= Math.floor(evalDays * 0.22) && evalIdx < Math.floor(evalDays * 0.30);
      const inStress2 =
        evalIdx >= Math.floor(evalDays * 0.66) && evalIdx < Math.floor(evalDays * 0.74);

      if (inStress1 || inStress2) {
        const stressTargetVar = (0.40 * 0.40) / periodsPerYear;
        sigma2 = 0.84 * sigma2 + 0.16 * stressTargetVar;
      }

      const annVolNow = Math.sqrt(sigma2 * periodsPerYear);
      const driftAnn =
        inStress1 || inStress2 ? -0.32 : annVolNow > 0.25 ? -0.02 : 0.145;

      const z = randNorm();
      // Zero-mean negatively skewed equity innovations: E[aPos*max(Z,0) + aNeg*min(Z,0)] = (aPos - aNeg)/sqrt(2*pi)
      const aPos = inStress1 || inStress2 ? 0.75 : 0.92;
      const aNeg = inStress1 || inStress2 ? 1.25 : 1.08;
      const asymMean = (aPos - aNeg) / Math.sqrt(2 * Math.PI);
      const asymZ = (z >= 0 ? z * aPos : z * aNeg) - asymMean;
      const sigma = Math.sqrt(sigma2);
      const r = clamp(driftAnn / periodsPerYear + sigma * asymZ, -0.22, 0.15);
      rawReturns[t] = r;
      condVars[t] = sigma2;

      const negIndicator = r < 0 ? 1 : 0;
      sigma2 = clamp(
        omega + (alphaPos + gammaNeg * negIndicator) * r * r + beta * sigma2,
        (0.07 * 0.07) / periodsPerYear,
        (0.85 * 0.85) / periodsPerYear,
      );
    }
  } else {
    // Non-risk asset (Bond/Commodity inspired by Doc06 1964-1980 Treasury & Exhibit 10/19):
    // NO leverage effect: quiet low-vol grinding bear regime + high-vol rebound rally,
    // so 1/sigma over-levers the quiet bear and under-levers the high-vol rally!
    let sigma2 = (0.08 * 0.08) / periodsPerYear;
    for (let t = 0; t < totalDays; t++) {
      const evalIdx = t - warmupDays;
      const frac = evalIdx / evalDays;
      let targetRegimeVolAnn = 0.085;
      let driftAnn = 0.035;

      if (evalIdx >= 0) {
        if (frac >= 0.15 && frac < 0.45) {
          // 1964-1980 style low-volatility grinding bear market
          targetRegimeVolAnn = 0.045;
          driftAnn = -0.055;
        } else if (frac >= 0.45 && frac < 0.72) {
          // High-volatility reflationary / rate-cut rally (positive ret + higher vol)
          targetRegimeVolAnn = 0.175;
          driftAnn = 0.16;
        } else {
          targetRegimeVolAnn = 0.09;
          driftAnn = 0.04;
        }
      }

      const targetDailyVar = (targetRegimeVolAnn * targetRegimeVolAnn) / periodsPerYear;
      const z = randNorm();
      const sigma = Math.sqrt(sigma2);
      const r = clamp(driftAnn / periodsPerYear + sigma * z, -0.15, 0.15);
      rawReturns[t] = r;
      condVars[t] = sigma2;

      // Positive shock slightly raises vol (inverse of equity leverage effect)
      const posBoost = r > 0 ? 0.08 * r * r : 0.015 * r * r;
      sigma2 = clamp(
        0.90 * sigma2 + 0.10 * targetDailyVar + posBoost,
        (0.03 * 0.03) / periodsPerYear,
        (0.35 * 0.35) / periodsPerYear,
      );
    }
  }

  const initialAnnualVol = input.assetRegime === 'risk_asset' ? 0.15 : 0.085;
  const fullFiltered = applyVolTargeting(rawReturns, {
    targetAnnualVol,
    ewmaHalfLife,
    maxLeverage,
    initialAnnualVol,
    periodsPerYear,
  });

  // Slice evaluation window (discard warmup period)
  const evalRaw = rawReturns.slice(warmupDays);
  const evalScaled = fullFiltered.scaledReturns.slice(warmupDays);
  const evalWeights = fullFiltered.weights.slice(warmupDays);
  const evalEwmaVol = fullFiltered.ewmaVolAnn.slice(warmupDays);
  const evalVars = condVars.slice(warmupDays);

  // Also scale unscaled benchmark by constant static leverage matching targetAnnualVol?
  // Keep raw unscaled at constant w = 1.0 (just like Doc06 Exhibit 2 raw vs scaled, Sharpe is invariant to static constant scaling).
  const ones = new Array<number>(evalDays).fill(1.0);
  const unscaled = summarizeVolStats(evalRaw, ones, periodsPerYear);
  const volTargeted = summarizeVolStats(evalScaled, evalWeights, periodsPerYear);

  // Measure realized leverage effect Corr(r_t, deltaVar_{t+1}) and implicit momentum Corr(R_21d, w_t)
  const retForLev: number[] = [];
  const dVarForLev: number[] = [];
  for (let i = 0; i < evalDays - 1; i++) {
    retForLev.push(evalRaw[i]);
    dVarForLev.push(evalVars[i + 1] - evalVars[i]);
  }
  const leverageEffectCorr = pearsonCorr(retForLev, dVarForLev);

  const trail21: number[] = [];
  const wForMom: number[] = [];
  for (let i = 22; i < evalDays; i++) {
    let cum = 0;
    for (let j = i - 22; j < i - 1; j++) cum += evalRaw[j];
    trail21.push(cum);
    wForMom.push(evalWeights[i]);
  }
  const implicitMomentumCorr = pearsonCorr(trail21, wForMom);

  return {
    assetRegime: input.assetRegime,
    targetAnnualVol,
    ewmaHalfLife,
    leverageEffectCorr,
    implicitMomentumCorr,
    unscaled,
    volTargeted,
    weights: evalWeights,
    ewmaVolAnn: evalEwmaVol,
  };
}
