/**
 * Lesson 1 Math Engine: Win Rate, Payoff Ratio, Arithmetic vs Geometric Expectancy,
 * Discrete Kelly Criterion, Critical Over-Betting Ruin Boundary, and Monte Carlo Paths.
 *
 * Primary references:
 * - [Doc04-Kelly] Thorp (2006), Sections 2-3 & Appendices B-C (pp. 4-15, 37-43)
 * - MASTER_KNOWLEDGE_BASE.md Module 1 & Section 11 (Sim 1)
 */

import { computeMaxDrawdown, createRng, median, normalCdf, quantile } from './statsCore';

/**
 * Natural logarithm of the standard normal CDF, ln(Phi(z)), computed without
 * underflow for extreme negative z via the Laplace continued fraction for
 * the Mills ratio. Prevents `Infinity * 0 = NaN` in first-passage formulas.
 */
export function logNormalCdf(z: number): number {
  if (!Number.isFinite(z)) return z > 0 ? 0 : -Infinity;
  if (z >= -6) {
    return Math.log(normalCdf(z));
  }
  const x = -z;
  let cf = 0;
  for (let k = 24; k >= 1; k--) {
    cf = k / (x + cf);
  }
  const millsRatio = 1 / (x + cf);
  return -0.5 * x * x - 0.5 * Math.log(2 * Math.PI) + Math.log(millsRatio);
}

/**
 * Arithmetic expected value per unit risked: EV = p * b - (1 - p) * a.
 * When `lossRatio = 1` (default), this is the classic R-multiple expectancy `p * b - q`.
 */
export function arithmeticExpectancy(
  winRate: number,
  payoffRatio: number,
  lossRatio = 1,
): number {
  const q = 1 - winRate;
  return winRate * payoffRatio - q * lossRatio;
}

/**
 * Minimum win rate required to achieve zero arithmetic expected value: a / (a + b).
 * When `lossRatio = 1`, reduces to `1 / (1 + b)`.
 */
export function breakEvenWinRate(payoffRatio: number, lossRatio = 1): number {
  if (payoffRatio <= 0 || lossRatio <= 0) return 1;
  return lossRatio / (lossRatio + payoffRatio);
}

/**
 * Exact discrete Kelly optimal bet fraction for general asymmetric payoff (win b, lose a):
 *   f* = (p * b - q * a) / (a * b) = p / a - q / b
 * Returns 0 if arithmetic expectancy <= 0.
 * Reduces to `p - q / b` when `a = 1`, and `p - q` when `a = b = 1`.
 */
export function discreteKellyFraction(
  winRate: number,
  payoffRatio: number,
  lossRatio = 1,
): number {
  if (winRate <= 0 || payoffRatio <= 0 || lossRatio <= 0) return 0;
  if (winRate >= 1) return 1 / lossRatio;
  const ev = arithmeticExpectancy(winRate, payoffRatio, lossRatio);
  if (ev <= 0) return 0;
  return ev / (lossRatio * payoffRatio);
}

/**
 * Exact expected single-step logarithmic growth rate:
 *   g(f) = p * ln(1 + b * f) + (1 - p) * ln(1 - a * f)
 * Domain: p in [0, 1], a > 0, b > 0, f in [0, 1/a).
 */
export function discreteLogGrowth(
  winRate: number,
  payoffRatio: number,
  betFraction: number,
  lossRatio = 1,
): number {
  if (betFraction <= 0) return 0;
  const q = 1 - winRate;
  const winFactor = 1 + payoffRatio * betFraction;
  const lossFactor = 1 - lossRatio * betFraction;

  if (winFactor <= 0) return -Infinity;
  if (q <= 0) return Math.log(winFactor);
  if (lossFactor <= 0) return -Infinity;
  if (winRate <= 0) return Math.log(lossFactor);

  return winRate * Math.log(winFactor) + q * Math.log(lossFactor);
}

/**
 * Exact single-step logarithmic return variance for binary payoff (win b, lose a):
 *   s^2 = p * q * [ln((1 + b * f) / (1 - a * f))]^2
 */
export function discreteLogVariance(
  winRate: number,
  payoffRatio: number,
  betFraction: number,
  lossRatio = 1,
): number {
  if (betFraction <= 0 || winRate <= 0 || winRate >= 1) return 0;
  const winFactor = 1 + payoffRatio * betFraction;
  const lossFactor = 1 - lossRatio * betFraction;
  if (winFactor <= 0 || lossFactor <= 0) return Infinity;
  const spread = Math.log(winFactor / lossFactor);
  return winRate * (1 - winRate) * spread * spread;
}

/**
 * Numerical bisection solver for the critical over-betting threshold f_c in (f*, 1/a)
 * where g(f_c) = 0. Betting f > f_c leads to almost-sure ruin despite positive EV.
 */
export function solveCriticalOverbetFraction(
  winRate: number,
  payoffRatio: number,
  lossRatio = 1,
  tol = 1e-9,
): number {
  if (lossRatio <= 0 || payoffRatio <= 0) return 0;
  if (winRate >= 1) return Infinity;
  const fStar = discreteKellyFraction(winRate, payoffRatio, lossRatio);
  if (fStar <= 0) return 0;

  const upperLimit = 1 / lossRatio;
  let lo = fStar;
  let eps = (upperLimit - fStar) * 0.5;
  let hi = upperLimit - eps;

  // Shrink gap to upperLimit until g(hi) < 0
  let guard = 0;
  while (discreteLogGrowth(winRate, payoffRatio, hi, lossRatio) >= 0 && guard < 100) {
    eps *= 0.5;
    hi = upperLimit - eps;
    guard += 1;
  }

  for (let i = 0; i < 120; i++) {
    const mid = 0.5 * (lo + hi);
    if (hi - lo <= tol) return mid;
    const gMid = discreteLogGrowth(winRate, payoffRatio, mid, lossRatio);
    if (gMid > 0) {
      lo = mid;
    } else {
      hi = mid;
    }
  }
  return 0.5 * (lo + hi);
}

/** Expected number of trades required to double equity: ln(2) / g(f). */
export function expectedTradesToDouble(logGrowthPerTrade: number): number {
  if (logGrowthPerTrade <= 0) return Infinity;
  return Math.LN2 / logGrowthPerTrade;
}

/** Expected number of trades required to reach target multiple C > 1: ln(C) / g(f). */
export function expectedTradesToTarget(
  logGrowthPerTrade: number,
  targetMultiple: number,
): number {
  if (targetMultiple <= 1) return 0;
  if (logGrowthPerTrade <= 0) return Infinity;
  return Math.log(targetMultiple) / logGrowthPerTrade;
}

export interface TargetReachResult {
  logGrowth: number;
  logStd: number;
  /** Probability of reaching targetMultiple at least once within n trades (Tucker Eq. 3.1). */
  firstPassageProb: number;
  /** Probability of finishing at or above targetMultiple at trade n (Eq. 3.3). */
  terminalReachProb: number;
  /** Probability of finishing at or below initial equity after n trades: P(G <= 0). */
  terminalLossProb: number;
}

/**
 * Continuous Brownian approximation (Thorp/Tucker Eq. 3.1 & 3.3, Doc04 pp. 8-13)
 * for reaching target multiple C > 1 within n independent trades, and terminal loss probability.
 */
export function approximateTargetReachProb(params: {
  winRate: number;
  payoffRatio?: number;
  lossRatio?: number;
  betFraction: number;
  numTrades: number;
  targetMultiple?: number;
}): TargetReachResult {
  const {
    winRate,
    payoffRatio = 1,
    lossRatio = 1,
    betFraction,
    numTrades,
    targetMultiple = 2,
  } = params;

  const g = discreteLogGrowth(winRate, payoffRatio, betFraction, lossRatio);
  const s2 = discreteLogVariance(winRate, payoffRatio, betFraction, lossRatio);
  const s = Math.sqrt(s2);

  if (numTrades <= 0 || s <= 1e-15 || !Number.isFinite(g) || !Number.isFinite(s)) {
    const reach = targetMultiple <= 1 ? 1 : 0;
    return {
      logGrowth: g,
      logStd: s,
      firstPassageProb: reach,
      terminalReachProb: reach,
      terminalLossProb: g < 0 ? 1 : g > 0 ? 0 : 0.5,
    };
  }

  const sqrtN = Math.sqrt(numTrades);
  const alpha = (-g * sqrtN) / s;
  const beta = Math.log(Math.max(1, targetMultiple)) / (s * sqrtN);

  const terminalReachProb = normalCdf(-alpha - beta);
  const terminalLossProb = normalCdf(alpha);

  let firstPassageProb: number;
  if (targetMultiple <= 1) {
    firstPassageProb = 1;
  } else {
    const logTerm = (2 * g * Math.log(targetMultiple)) / s2 + logNormalCdf(alpha - beta);
    const reflectionTerm = logTerm < -700 ? 0 : Math.exp(logTerm);
    firstPassageProb = Math.min(1, Math.max(terminalReachProb, terminalReachProb + reflectionTerm));
  }

  return {
    logGrowth: g,
    logStd: s,
    firstPassageProb,
    terminalReachProb,
    terminalLossProb,
  };
}

export interface GrowthCurvePoint {
  betFraction: number;
  logGrowth: number;
}

/**
 * Sample the concave log-growth curve g(f) across [0, maxFraction] for plotting.
 */
export function computeGrowthCurve(
  winRate: number,
  payoffRatio: number,
  lossRatio = 1,
  points = 80,
): {
  curve: GrowthCurvePoint[];
  kellyFraction: number;
  criticalFraction: number;
  maxLogGrowth: number;
} {
  const kellyFraction = discreteKellyFraction(winRate, payoffRatio, lossRatio);
  const criticalFraction = solveCriticalOverbetFraction(winRate, payoffRatio, lossRatio);
  const maxLogGrowth = discreteLogGrowth(winRate, payoffRatio, kellyFraction, lossRatio);

  const upperLimit = 1 / lossRatio;
  const fMax =
    Number.isFinite(criticalFraction) && criticalFraction > 0
      ? Math.min(upperLimit * 0.98, criticalFraction * 1.25)
      : Math.min(upperLimit * 0.95, 0.5);

  const curve: GrowthCurvePoint[] = [];
  for (let i = 0; i <= points; i++) {
    const f = (fMax * i) / points;
    curve.push({
      betFraction: f,
      logGrowth: discreteLogGrowth(winRate, payoffRatio, f, lossRatio),
    });
  }

  return { curve, kellyFraction, criticalFraction, maxLogGrowth };
}

export interface ExpectancySimParams {
  winRate: number;
  payoffRatio: number;
  lossRatio?: number;
  betFraction: number;
  numTrades?: number;
  numPaths?: number;
  initialEquity?: number;
  /** Fraction of initial equity at or below which a path is counted as ruined (default 0.2 = -80% DD). */
  ruinThreshold?: number;
  seed?: number;
}

export interface ExpectancyTheoreticalStats {
  arithmeticEv: number;
  breakEvenWinRate: number;
  kellyFraction: number;
  criticalFraction: number;
  logGrowth: number;
  logStd: number;
  expectedTradesToDouble: number;
  kellyMultiple: number;
}

export interface ExpectancySimResult {
  paths: number[][];
  medianCurve: number[];
  p10Curve: number[];
  p90Curve: number[];
  meanCurve: number[];
  ruinCount: number;
  ruinRate: number;
  losingPathCount: number;
  losingPathRate: number;
  avgMaxDrawdown: number;
  avgMaxLosingStreak: number;
  medianTerminalEquity: number;
  meanTerminalEquity: number;
  theoretical: ExpectancyTheoreticalStats;
}

/**
 * Deterministic seeded Monte Carlo equity path simulator (default 100 paths).
 */
export function simulateExpectancyPaths(params: ExpectancySimParams): ExpectancySimResult {
  const {
    winRate,
    payoffRatio,
    lossRatio = 1,
    betFraction,
    numTrades = 150,
    numPaths = 100,
    initialEquity = 1,
    ruinThreshold = 0.2,
    seed = 42,
  } = params;

  const rng = createRng(seed);
  const ruinLevel = initialEquity * ruinThreshold;
  const winMultiplier = Math.max(0, 1 + payoffRatio * betFraction);
  const lossMultiplier = Math.max(0, 1 - lossRatio * betFraction);

  const paths: number[][] = new Array(numPaths);
  let ruinCount = 0;
  let losingPathCount = 0;
  let sumMaxDd = 0;
  let sumMaxStreak = 0;

  for (let pIdx = 0; pIdx < numPaths; pIdx++) {
    const path = new Array<number>(numTrades + 1);
    let eq = initialEquity;
    path[0] = eq;
    let ruined = false;
    let curStreak = 0;
    let maxStreak = 0;

    for (let t = 1; t <= numTrades; t++) {
      if (rng() < winRate) {
        eq *= winMultiplier;
        curStreak = 0;
      } else {
        eq *= lossMultiplier;
        curStreak += 1;
        if (curStreak > maxStreak) maxStreak = curStreak;
      }
      if (eq <= ruinLevel) ruined = true;
      path[t] = eq;
    }

    paths[pIdx] = path;
    if (ruined) ruinCount += 1;
    if (eq < initialEquity) losingPathCount += 1;
    sumMaxDd += computeMaxDrawdown(path).maxDrawdown;
    sumMaxStreak += maxStreak;
  }

  const medianCurve = new Array<number>(numTrades + 1);
  const p10Curve = new Array<number>(numTrades + 1);
  const p90Curve = new Array<number>(numTrades + 1);
  const meanCurve = new Array<number>(numTrades + 1);
  const slice = new Array<number>(numPaths);

  for (let t = 0; t <= numTrades; t++) {
    let sum = 0;
    for (let pIdx = 0; pIdx < numPaths; pIdx++) {
      const v = paths[pIdx][t];
      slice[pIdx] = v;
      sum += v;
    }
    medianCurve[t] = median(slice);
    p10Curve[t] = quantile(slice, 0.1);
    p90Curve[t] = quantile(slice, 0.9);
    meanCurve[t] = numPaths > 0 ? sum / numPaths : initialEquity;
  }

  const ev = arithmeticExpectancy(winRate, payoffRatio, lossRatio);
  const kellyFraction = discreteKellyFraction(winRate, payoffRatio, lossRatio);
  const criticalFraction = solveCriticalOverbetFraction(winRate, payoffRatio, lossRatio);
  const logGrowth = discreteLogGrowth(winRate, payoffRatio, betFraction, lossRatio);
  const logStd = Math.sqrt(discreteLogVariance(winRate, payoffRatio, betFraction, lossRatio));

  return {
    paths,
    medianCurve,
    p10Curve,
    p90Curve,
    meanCurve,
    ruinCount,
    ruinRate: numPaths > 0 ? ruinCount / numPaths : 0,
    losingPathCount,
    losingPathRate: numPaths > 0 ? losingPathCount / numPaths : 0,
    avgMaxDrawdown: numPaths > 0 ? sumMaxDd / numPaths : 0,
    avgMaxLosingStreak: numPaths > 0 ? sumMaxStreak / numPaths : 0,
    medianTerminalEquity: medianCurve[numTrades],
    meanTerminalEquity: meanCurve[numTrades],
    theoretical: {
      arithmeticEv: ev,
      breakEvenWinRate: breakEvenWinRate(payoffRatio, lossRatio),
      kellyFraction,
      criticalFraction,
      logGrowth,
      logStd,
      expectedTradesToDouble: expectedTradesToDouble(logGrowth),
      kellyMultiple: kellyFraction > 0 ? betFraction / kellyFraction : 0,
    },
  };
}

export interface SameEvComparisonParams {
  /** Shared arithmetic EV per unit risked (default +0.20R). */
  targetEv?: number;
  highWinRate?: number;
  lowWinRate?: number;
  /** Shared risk fraction per trade (default 0.08 = 8% of equity). */
  betFraction?: number;
  numTrades?: number;
  numPaths?: number;
  ruinThreshold?: number;
  seed?: number;
}

export interface SameEvStrategyProfile {
  label: string;
  winRate: number;
  payoffRatio: number;
  simulation: ExpectancySimResult;
}

export interface SameEvComparisonResult {
  targetEv: number;
  betFraction: number;
  highWinRateStrategy: SameEvStrategyProfile;
  lowWinRateStrategy: SameEvStrategyProfile;
}

/**
 * Comparative mode demonstrating "High Win Rate / Low Payoff" vs "Low Win Rate / High Payoff"
 * calibrated to the exact same arithmetic expected value per trade.
 */
export function compareSameEvStrategies(
  params: SameEvComparisonParams = {},
): SameEvComparisonResult {
  const {
    targetEv = 0.2,
    highWinRate = 0.75,
    lowWinRate = 0.3,
    betFraction = 0.08,
    numTrades = 150,
    numPaths = 100,
    ruinThreshold = 0.2,
    seed = 77,
  } = params;

  const highWinPayoff = (targetEv + (1 - highWinRate)) / highWinRate;
  const lowWinPayoff = (targetEv + (1 - lowWinRate)) / lowWinRate;

  const highSim = simulateExpectancyPaths({
    winRate: highWinRate,
    payoffRatio: highWinPayoff,
    lossRatio: 1,
    betFraction,
    numTrades,
    numPaths,
    ruinThreshold,
    seed,
  });

  const lowSim = simulateExpectancyPaths({
    winRate: lowWinRate,
    payoffRatio: lowWinPayoff,
    lossRatio: 1,
    betFraction,
    numTrades,
    numPaths,
    ruinThreshold,
    seed: seed + 1000,
  });

  return {
    targetEv,
    betFraction,
    highWinRateStrategy: {
      label: '高胜率 / 低赔率',
      winRate: highWinRate,
      payoffRatio: highWinPayoff,
      simulation: highSim,
    },
    lowWinRateStrategy: {
      label: '低胜率 / 高赔率',
      winRate: lowWinRate,
      payoffRatio: lowWinPayoff,
      simulation: lowSim,
    },
  };
}
