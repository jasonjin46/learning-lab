/**
 * Lesson 2 Math Engine: Drawdown Asymmetry, Volatility Drag, Thorp Fractional-Kelly
 * Barrier Hitting Probabilities, Waiting Times, and Equal-Mean Volatility Comparison.
 *
 * Primary references:
 * - [Doc04-Kelly] Thorp (2006), Section 7 (pp. 22-31, 43)
 * - [Doc08-Trend] Lempérière, Bouchaud et al. (2014), Section 4.3 (pp. 11-12)
 * - MASTER_KNOWLEDGE_BASE.md Module 2 & Section 11 (Sim 2)
 */

import { computeMaxDrawdown, createNormalSampler, median, quantile } from './statsCore';

/**
 * Exact subsequent gain required to recover from a drawdown `d` in [0, 1):
 *   R_rec(d) = d / (1 - d)
 */
export function requiredRecoveryReturn(drawdown: number): number {
  if (drawdown <= 0) return 0;
  if (drawdown >= 1) return Infinity;
  return drawdown / (1 - drawdown);
}

export interface RecoveryTableRow {
  drawdown: number;
  recoveryReturn: number;
  remainingEquity: number;
}

/** Build a reference drawdown-to-recovery schedule. */
export function buildRecoveryTable(
  drawdowns: readonly number[] = [0.1, 0.2, 0.3, 0.5, 0.75, 0.8, 0.9],
): RecoveryTableRow[] {
  return drawdowns.map((d) => ({
    drawdown: d,
    recoveryReturn: requiredRecoveryReturn(d),
    remainingEquity: Math.max(0, 1 - d),
  }));
}

export interface SymmetricShockResult {
  shockRate: number;
  cycles: number;
  perCycleRetention: number;
  finalEquity: number;
  totalLossFraction: number;
  path: number[];
}

/**
 * Deterministic symmetric shock cycle: alternating +r and -r shocks.
 * Each pair retains exactly (1 + r)(1 - r) = 1 - r^2 regardless of order.
 */
export function symmetricShockCycle(
  shockRate: number,
  cycles = 1,
  upFirst = true,
): SymmetricShockResult {
  const r = Math.max(0, Math.min(1, Math.abs(shockRate)));
  const count = Math.max(0, Math.floor(cycles));
  const perCycleRetention = 1 - r * r;
  const path: number[] = [1];
  let eq = 1;

  for (let i = 0; i < count; i++) {
    if (upFirst) {
      eq *= 1 + r;
      path.push(eq);
      eq *= 1 - r;
      path.push(eq);
    } else {
      eq *= 1 - r;
      path.push(eq);
      eq *= 1 + r;
      path.push(eq);
    }
  }

  return {
    shockRate: r,
    cycles: count,
    perCycleRetention,
    finalEquity: eq,
    totalLossFraction: 1 - eq,
    path,
  };
}

/**
 * Continuous-time volatility drag magnitude: 0.5 * (f * sigma)^2.
 */
export function continuousVolDrag(sigma: number, leverage = 1): number {
  const effectiveVol = sigma * leverage;
  return 0.5 * effectiveVol * effectiveVol;
}

/**
 * Exact continuous diffusion instantaneous logarithmic growth rate (Thorp Eq. 7.1-7.2):
 *   g_inf(f) = r + f * (mu - r) - 0.5 * f^2 * sigma^2
 */
export function continuousLogGrowth(
  mu: number,
  sigma: number,
  leverage = 1,
  riskFreeRate = 0,
): number {
  return riskFreeRate + leverage * (mu - riskFreeRate) - continuousVolDrag(sigma, leverage);
}

/**
 * Continuous-time full Kelly leverage: f* = (mu - r) / sigma^2.
 */
export function continuousKellyFraction(
  mu: number,
  sigma: number,
  riskFreeRate = 0,
): number {
  if (sigma <= 0) return 0;
  return (mu - riskFreeRate) / (sigma * sigma);
}

/**
 * Perpetual probability of ever hitting equity multiple `x` in (0, 1) under
 * geometric Brownian motion with barrier exponent `a = 2 * g_inf / (f * sigma)^2`:
 *   P(hit x) = x^a   (for a > 0; equals 1 for a <= 0).
 */
export function perpetualDrawdownHitProb(equityFractionX: number, exponentA: number): number {
  if (equityFractionX <= 0) return 0;
  if (equityFractionX >= 1) return 1;
  if (exponentA <= 0) return 1;
  return Math.pow(equityFractionX, exponentA);
}

/**
 * Two-barrier hitting probability (Thorp Eq. 7.12):
 * Probability of reaching upper equity multiple `y > 1` BEFORE hitting lower
 * equity multiple `x in (0, 1)`:
 *   P(y before x) = (1 - x^a) / (1 - (x / y)^a)
 * Smoothly handles the a -> 0 martingale limit `ln(1 / x) / ln(y / x)`.
 */
export function hitUpperBeforeLowerProb(
  upperY: number,
  lowerX: number,
  exponentA: number,
): number {
  if (upperY <= 1) return 1;
  if (lowerX >= 1) return 0;
  if (lowerX <= 0) return exponentA >= 0 ? 1 : 0;

  if (Math.abs(exponentA) < 1e-10) {
    return Math.log(1 / lowerX) / Math.log(upperY / lowerX);
  }
  const num = 1 - Math.pow(lowerX, exponentA);
  const den = 1 - Math.pow(lowerX / upperY, exponentA);
  if (Math.abs(den) < 1e-15) {
    return Math.log(1 / lowerX) / Math.log(upperY / lowerX);
  }
  return Math.max(0, Math.min(1, num / den));
}

export interface FractionalKellyDrawdownMetrics {
  kellyMultipleC: number;
  exponentA: number;
  /** Fraction of full-Kelly excess log growth retained: c * (2 - c). */
  growthRetentionRatio: number;
  /** Volatility relative to full Kelly: c. */
  volatilityRatio: number;
  /** Variance relative to full Kelly: c^2. */
  varianceRatio: number;
  /** Perpetual probability of ever losing 50% from initial capital (x = 0.5). */
  halveProb: number;
  /** Perpetual probability of ever losing 80% from initial capital (x = 0.2). */
  drawdown80Prob: number;
  /** Probability of doubling (2x) before halving (0.5x). */
  doubleBeforeHalveProb: number;
  /** Custom lower-barrier hitting probability. */
  customHitLowerProb: number;
  /** Custom upper-before-lower probability. */
  customUpperBeforeLowerProb: number;
}

/**
 * Fractional-Kelly drawdown and barrier hitting analytics (Thorp Section 7.4, Doc04 pp. 29-31).
 * When `riskFreeRate = 0` (default), `a = 2/c - 1` is independent of asset (mu, sigma).
 * When `riskFreeRate > 0` and `(mu, sigma)` are provided, includes the exact risk-free protection boost.
 */
export function fractionalKellyDrawdownMetrics(
  kellyMultipleC: number,
  options?: {
    mu?: number;
    sigma?: number;
    riskFreeRate?: number;
    lowerX?: number;
    upperY?: number;
  },
): FractionalKellyDrawdownMetrics {
  const c = kellyMultipleC;
  const lowerX = options?.lowerX ?? 0.5;
  const upperY = options?.upperY ?? 2.0;
  const r = options?.riskFreeRate ?? 0;

  let exponentA: number;
  if (c <= 0) {
    exponentA = Infinity;
  } else if (r > 0 && options?.mu !== undefined && options?.sigma !== undefined && options.mu > r) {
    const fStar = continuousKellyFraction(options.mu, options.sigma, r);
    const f = c * fStar;
    const gInf = continuousLogGrowth(options.mu, options.sigma, f, r);
    const vol = options.sigma * f;
    exponentA = (2 * gInf) / (vol * vol);
  } else {
    exponentA = 2 / c - 1;
  }

  const halveProb = Number.isFinite(exponentA) ? perpetualDrawdownHitProb(0.5, exponentA) : 0;
  const drawdown80Prob = Number.isFinite(exponentA) ? perpetualDrawdownHitProb(0.2, exponentA) : 0;
  const doubleBeforeHalveProb = Number.isFinite(exponentA)
    ? hitUpperBeforeLowerProb(2, 0.5, exponentA)
    : 1;
  const customHitLowerProb = Number.isFinite(exponentA)
    ? perpetualDrawdownHitProb(lowerX, exponentA)
    : 0;
  const customUpperBeforeLowerProb = Number.isFinite(exponentA)
    ? hitUpperBeforeLowerProb(upperY, lowerX, exponentA)
    : 1;

  return {
    kellyMultipleC: c,
    exponentA,
    growthRetentionRatio: c * (2 - c),
    volatilityRatio: Math.abs(c),
    varianceRatio: c * c,
    halveProb,
    drawdown80Prob,
    doubleBeforeHalveProb,
    customHitLowerProb,
    customUpperBeforeLowerProb,
  };
}

export interface KSigmaWaitResult {
  /** Years required for E[ln(V/V0)] >= k * Sdev(ln(V/V0)). */
  years: number;
  /** Required cumulative expected log growth t_k * g_inf. */
  logGrowthTarget: number;
  /** Median wealth multiple exp(t_k * g_inf) at that waiting horizon. */
  medianMultipleAtWait: number;
  /** Instantaneous annual log growth rate g_inf(f). */
  annualLogGrowth: number;
}

/**
 * Waiting time to be k standard deviations above break-even (Thorp Eq. 7.3 & 7.6, Doc04 pp. 23-25):
 *   t_k = (k^2 * s^2 * f^2) / g_inf(f)^2
 */
export function kSigmaWaitTime(
  mu: number,
  sigma: number,
  leverage: number,
  k = 2,
  riskFreeRate = 0,
): KSigmaWaitResult {
  const g = continuousLogGrowth(mu, sigma, leverage, riskFreeRate);
  if (g <= 0) {
    return {
      years: Infinity,
      logGrowthTarget: Infinity,
      medianMultipleAtWait: Infinity,
      annualLogGrowth: g,
    };
  }
  const vol2 = sigma * sigma * leverage * leverage;
  const years = (k * k * vol2) / (g * g);
  const logGrowthTarget = years * g;
  return {
    years,
    logGrowthTarget,
    medianMultipleAtWait: Math.exp(logGrowthTarget),
    annualLogGrowth: g,
  };
}

/**
 * Fractional-Kelly k-sigma waiting time under `r = 0`, clarifying the two conventions
 * audited in CONTROVERSIES_AND_BOUNDARIES.md Ch. 4 (#11):
 * - `mode = 'fixed_underlying'`: underlying asset (m, s) fixed so full Kelly achieves `fullKellyGrowthRate`
 *   (half Kelly grows at `0.75 * fullKellyGrowthRate` -> 35.56 yrs when g* = 10%, k = 2).
 * - `mode = 'fixed_target_growth'`: investor maintains `targetGrowthRate` directly at fraction c
 *   (half Kelly at 10% own growth -> 26.67 yrs, Doc04 Ex 7.1 text convention).
 */
export function fractionalKellyWaitTime(
  kellyMultipleC: number,
  referenceGrowthRate: number,
  k = 2,
  mode: 'fixed_underlying' | 'fixed_target_growth' = 'fixed_underlying',
): KSigmaWaitResult {
  if (kellyMultipleC <= 0 || kellyMultipleC >= 2 || referenceGrowthRate <= 0) {
    return {
      years: Infinity,
      logGrowthTarget: Infinity,
      medianMultipleAtWait: Infinity,
      annualLogGrowth: 0,
    };
  }
  const logGrowthTarget = (k * k * kellyMultipleC) / (1 - 0.5 * kellyMultipleC);
  const annualLogGrowth =
    mode === 'fixed_underlying'
      ? referenceGrowthRate * kellyMultipleC * (2 - kellyMultipleC)
      : referenceGrowthRate;
  const years = logGrowthTarget / annualLogGrowth;
  return {
    years,
    logGrowthTarget,
    medianMultipleAtWait: Math.exp(logGrowthTarget),
    annualLogGrowth,
  };
}

/**
 * Lempérière / Bouchaud characteristic underwater drawdown duration scale (Doc08 Section 4.3):
 *   tau_DD = 1 / S^2   (in years, where S is annualized Sharpe ratio > 0).
 */
export function typicalDrawdownDuration(annualSharpe: number): number {
  if (annualSharpe <= 0) return Infinity;
  return 1 / (annualSharpe * annualSharpe);
}

export interface VolDragComparisonParams {
  /** Shared annual arithmetic mean return (e.g. 0.12 = 12%/yr). */
  arithmeticMean: number;
  sigmaLow: number;
  sigmaHigh: number;
  years?: number;
  stepsPerYear?: number;
  numPaths?: number;
  seed?: number;
}

export interface VolDragSeriesSummary {
  sigma: number;
  theoreticalVolDrag: number;
  theoreticalLogGrowth: number;
  theoreticalMedianFinal: number;
  theoreticalMeanFinal: number;
  paths: number[][];
  medianCurve: number[];
  p10Curve: number[];
  p90Curve: number[];
  meanCurve: number[];
  medianTerminal: number;
  meanTerminal: number;
  avgMaxDrawdown: number;
  losingPathRate: number;
  avgLongestUnderwaterYears: number;
}

export interface VolDragComparisonResult {
  arithmeticMean: number;
  years: number;
  stepsPerYear: number;
  lowVol: VolDragSeriesSummary;
  highVol: VolDragSeriesSummary;
}

/**
 * Seeded Monte Carlo comparison of two strategies with IDENTICAL arithmetic mean `mu`
 * but different volatilities `sigmaLow` vs `sigmaHigh` (sharing identical Gaussian shocks
 * for fair common-random-numbers comparison). Proves high volatility destroys median wealth.
 */
export function simulateVolDragComparison(
  params: VolDragComparisonParams,
): VolDragComparisonResult {
  const {
    arithmeticMean,
    sigmaLow,
    sigmaHigh,
    years = 10,
    stepsPerYear = 52,
    numPaths = 100,
    seed = 101,
  } = params;

  const totalSteps = Math.max(1, Math.round(years * stepsPerYear));
  const dt = 1 / stepsPerYear;
  const sqrtDt = Math.sqrt(dt);
  const sampleNormal = createNormalSampler(seed);

  // Pre-generate shared standard normal shock matrix Z[path][step]
  const shocks: number[][] = new Array(numPaths);
  for (let p = 0; p < numPaths; p++) {
    const row = new Array<number>(totalSteps);
    for (let t = 0; t < totalSteps; t++) {
      row[t] = sampleNormal();
    }
    shocks[p] = row;
  }

  const runForSigma = (sigma: number): VolDragSeriesSummary => {
    const volDrag = continuousVolDrag(sigma, 1);
    const logGrowth = arithmeticMean - volDrag;
    const driftStep = logGrowth * dt;
    const volStep = sigma * sqrtDt;

    const paths: number[][] = new Array(numPaths);
    let sumMaxDd = 0;
    let sumUnderwater = 0;
    let losingCount = 0;

    for (let p = 0; p < numPaths; p++) {
      const path = new Array<number>(totalSteps + 1);
      let eq = 1;
      path[0] = 1;
      const zRow = shocks[p];

      for (let t = 1; t <= totalSteps; t++) {
        eq *= Math.exp(driftStep + volStep * zRow[t - 1]);
        path[t] = eq;
      }
      paths[p] = path;
      if (eq < 1) losingCount += 1;
      const ddStats = computeMaxDrawdown(path);
      sumMaxDd += ddStats.maxDrawdown;
      sumUnderwater += ddStats.longestUnderwaterBars / stepsPerYear;
    }

    const medianCurve = new Array<number>(totalSteps + 1);
    const p10Curve = new Array<number>(totalSteps + 1);
    const p90Curve = new Array<number>(totalSteps + 1);
    const meanCurve = new Array<number>(totalSteps + 1);
    const slice = new Array<number>(numPaths);

    for (let t = 0; t <= totalSteps; t++) {
      let sum = 0;
      for (let p = 0; p < numPaths; p++) {
        const v = paths[p][t];
        slice[p] = v;
        sum += v;
      }
      medianCurve[t] = median(slice);
      p10Curve[t] = quantile(slice, 0.1);
      p90Curve[t] = quantile(slice, 0.9);
      meanCurve[t] = numPaths > 0 ? sum / numPaths : 1;
    }

    return {
      sigma,
      theoreticalVolDrag: volDrag,
      theoreticalLogGrowth: logGrowth,
      theoreticalMedianFinal: Math.exp(logGrowth * years),
      theoreticalMeanFinal: Math.exp(arithmeticMean * years),
      paths,
      medianCurve,
      p10Curve,
      p90Curve,
      meanCurve,
      medianTerminal: medianCurve[totalSteps],
      meanTerminal: meanCurve[totalSteps],
      avgMaxDrawdown: numPaths > 0 ? sumMaxDd / numPaths : 0,
      losingPathRate: numPaths > 0 ? losingCount / numPaths : 0,
      avgLongestUnderwaterYears: numPaths > 0 ? sumUnderwater / numPaths : 0,
    };
  };

  return {
    arithmeticMean,
    years,
    stepsPerYear,
    lowVol: runForSigma(sigmaLow),
    highVol: runForSigma(sigmaHigh),
  };
}
