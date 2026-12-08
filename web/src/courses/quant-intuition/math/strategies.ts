/**
 * Lesson 9: Strategy Families (Trend Following, Mean Reversion / Cointegration)
 * and Low-Correlation Portfolio Diversification.
 *
 * Pure TypeScript — zero React/DOM dependencies.
 * Strictly aligned with Lemperiere, Bouchaud et al. (2014) [Doc08-Trend] &
 * He et al. (2022/2026) [Doc07-PerpFund].
 */

import {
  clamp,
  computeMaxDrawdown,
  computeSampleMoments,
  createNormalSampler,
} from './statsCore';

export interface TrendSaturationParams {
  /** Baseline drift intercept a (Doc08 Eq. 3 default = 0.02). */
  a?: number;
  /** Origin linear slope b (Doc08 Eq. 3 default = 0.075). */
  b?: number;
  /** Saturation scale s* where value traders push back (Doc08 Eq. 3 default = 0.89). */
  sStar?: number;
}

/**
 * Trend-following nonlinear saturation curve (Lemperiere & Bouchaud, Doc08 Eq. 3):
 *   Delta(s) = a + b * s* * tanh(s / s*)
 *
 * Benchmarks (a = 0.02, b = 0.075, s* = 0.89):
 * - s = 0       -> 0.02
 * - s -> +Inf   -> 0.02 + 0.075 * 0.89 = 0.08675
 * - dDelta/ds|0 -> 0.075
 */
export function trendExpectedReturn(
  signal: number,
  params: TrendSaturationParams = {},
): number {
  const a = params.a ?? 0.02;
  const b = params.b ?? 0.075;
  const sStar = Math.max(1e-6, params.sStar ?? 0.89);
  return a + b * sStar * Math.tanh(signal / sStar);
}

/**
 * Compute causal CFM normalized EMA trend signals s_n(t) (Doc08 Eq. 1).
 * Strictly uses prices up to index t - 1 to determine signal for return r_t (zero lookahead).
 */
export function computeCfmTrendSignals(prices: readonly number[], lookbackN = 5): number[] {
  const n = prices.length;
  const signals = new Array<number>(n).fill(0);
  if (n < 3) return signals;

  const alpha = 2 / (Math.max(1, lookbackN) + 1);
  let emaPrice = prices[0];
  let emaAbsDiff = Math.abs(prices[1] - prices[0]) || 1e-6;

  for (let t = 2; t < n; t++) {
    const prevP = prices[t - 1];
    const prevDiff = Math.abs(prices[t - 1] - prices[t - 2]);
    emaPrice = alpha * prevP + (1 - alpha) * emaPrice;
    emaAbsDiff = alpha * prevDiff + (1 - alpha) * emaAbsDiff;
    signals[t] = emaAbsDiff > 1e-12 ? (prevP - emaPrice) / emaAbsDiff : 0;
  }
  return signals;
}

/**
 * Ornstein-Uhlenbeck / AR(1) mean-reversion half-life:
 *   tau = -ln(2) / ln(phi), for phi in (0, 1) (Doc03 Eq. 6.5 & Doc07 Table C.4).
 */
export function ouHalfLife(phi: number): number {
  if (phi <= 0) return 0;
  if (phi >= 1) return Infinity;
  return -Math.log(2) / Math.log(phi);
}

/** Inverse mapping: AR(1) persistence phi = 2^(-1 / halfLife). */
export function phiFromHalfLife(halfLife: number): number {
  if (halfLife <= 0) return 0;
  if (!Number.isFinite(halfLife)) return 1;
  return Math.pow(2, -1 / halfLife);
}

/** Empirical Binance perpetual-spot VECM basis half-lives in hours (Doc07 Table C.4). */
export const DOC07_BASIS_HALF_LIVES = {
  BTC: { symbol: 'BTC', halfLifeHours: 1.68, phiHourly: phiFromHalfLife(1.68) },
  ETH: { symbol: 'ETH', halfLifeHours: 2.34, phiHourly: phiFromHalfLife(2.34) },
  BNB: { symbol: 'BNB', halfLifeHours: 2.26, phiHourly: phiFromHalfLife(2.26) },
  ADA: { symbol: 'ADA', halfLifeHours: 4.91, phiHourly: phiFromHalfLife(4.91) },
  DOGE: { symbol: 'DOGE', halfLifeHours: 9.53, phiHourly: phiFromHalfLife(9.53) },
} as const;

export interface BasisMeanReversionInput {
  halfLifeSteps: number;
  equilibriumBps?: number;
  shockStdBps?: number;
  initialDeviationBps?: number;
  numSteps?: number;
  seed?: number;
}

export interface BasisMeanReversionResult {
  phi: number;
  halfLifeSteps: number;
  /** Deterministic expected decay curve from initialDeviationBps. */
  expectedPathBps: number[];
  /** Stochastic AR(1) simulated basis path in bps. */
  simulatedPathBps: number[];
}

/**
 * Simulates a cointegrated AR(1) / discrete OU basis process b_t = mu + phi*(b_{t-1} - mu) + eps_t.
 */
export function simulateBasisMeanReversion(
  input: BasisMeanReversionInput,
): BasisMeanReversionResult {
  const halfLifeSteps = Math.max(0.1, input.halfLifeSteps);
  const phi = phiFromHalfLife(halfLifeSteps);
  const mu = input.equilibriumBps ?? 0;
  const shockStd = Math.max(0, input.shockStdBps ?? 8);
  const initDev = input.initialDeviationBps ?? 40;
  const numSteps = Math.max(10, Math.floor(input.numSteps ?? 72));
  const randNorm = createNormalSampler(input.seed ?? 901);

  const expectedPathBps = new Array<number>(numSteps + 1);
  const simulatedPathBps = new Array<number>(numSteps + 1);
  expectedPathBps[0] = mu + initDev;
  simulatedPathBps[0] = mu + initDev;

  for (let t = 1; t <= numSteps; t++) {
    expectedPathBps[t] = mu + phi * (expectedPathBps[t - 1] - mu);
    simulatedPathBps[t] = mu + phi * (simulatedPathBps[t - 1] - mu) + shockStd * randNorm();
  }

  return { phi, halfLifeSteps, expectedPathBps, simulatedPathBps };
}

export type MarketRegime = 'trending' | 'choppy_range' | 'crash_whipsaw' | 'mixed_cycle';

export interface StrategyRegimesInput {
  regime: MarketRegime;
  numBars?: number;
  periodsPerYear?: number;
  /** One-way trading cost in bps per unit turnover (default 2 bps). */
  feeBps?: number;
  /** Trend weight in combined portfolio (default 0.5). */
  trendWeight?: number;
  seed?: number;
}

export interface StrategyPerformance {
  equityCurve: number[];
  returns: number[];
  positions: number[];
  sharpeAnn: number;
  totalReturn: number;
  annualVol: number;
  maxDrawdown: number;
  winRate: number;
}

export interface StrategyRegimesResult {
  regime: MarketRegime;
  numBars: number;
  prices: number[];
  regimeLabels: string[];
  trend: StrategyPerformance;
  meanReversion: StrategyPerformance;
  combined: StrategyPerformance;
  buyAndHold: StrategyPerformance;
  /** Realized correlation between Trend Following and Mean Reversion returns. */
  trendMrCorrelation: number;
}

function pearsonCorr(a: readonly number[], b: readonly number[]): number {
  const n = Math.min(a.length, b.length);
  if (n < 3) return 0;
  let sa = 0;
  let sb = 0;
  for (let i = 0; i < n; i++) {
    sa += a[i];
    sb += b[i];
  }
  const ma = sa / n;
  const mb = sb / n;
  let saa = 0;
  let sbb = 0;
  let sab = 0;
  for (let i = 0; i < n; i++) {
    const da = a[i] - ma;
    const db = b[i] - mb;
    saa += da * da;
    sbb += db * db;
    sab += da * db;
  }
  const den = Math.sqrt(saa * sbb);
  return den > 1e-12 ? sab / den : 0;
}

function evaluateStrategyReturns(
  assetReturns: readonly number[],
  positions: readonly number[],
  feeRate: number,
  periodsPerYear: number,
): StrategyPerformance {
  const n = assetReturns.length;
  const returns = new Array<number>(n);
  const equityCurve = new Array<number>(n + 1);
  equityCurve[0] = 1.0;

  let prevPos = 0;
  let wins = 0;
  let activeBars = 0;

  for (let t = 0; t < n; t++) {
    const pos = positions[t];
    const turnover = Math.abs(pos - prevPos);
    const r = pos * assetReturns[t] - turnover * feeRate;
    returns[t] = r;
    equityCurve[t + 1] = equityCurve[t] * Math.max(0.05, 1 + r);
    if (Math.abs(pos) > 1e-4) {
      activeBars += 1;
      if (r > 0) wins += 1;
    }
    prevPos = pos;
  }

  const moments = computeSampleMoments(returns);
  const sqrtFreq = Math.sqrt(periodsPerYear);

  return {
    equityCurve,
    returns,
    positions: [...positions],
    sharpeAnn: moments.sharpePerPeriod * sqrtFreq,
    totalReturn: equityCurve[n] - 1,
    annualVol: moments.stdSample * sqrtFreq,
    maxDrawdown: computeMaxDrawdown(equityCurve).maxDrawdown,
    winRate: activeBars > 0 ? wins / activeBars : 0,
  };
}

/**
 * Multi-Regime Market + Strategy Family Simulator (Lesson 9).
 *
 * Strictly causal signals (positions[t] depend ONLY on prices[0..t-1]):
 * - 'trending': persistent bull & bear macro waves -> Trend wins cleanly, Mean Reversion bleeds.
 * - 'choppy_range': OU mean-reverting range -> Mean Reversion wins cleanly, Trend bleeds in chop.
 * - 'crash_whipsaw': calm bull -> cascading -45% crash -> Trend flips short for Crisis Alpha while MR & B&H blow up.
 * - 'mixed_cycle': cycles through trend, chop, and crash -> Combined portfolio smooths drawdowns and boosts Sharpe.
 */
export function simulateStrategyRegimes(input: StrategyRegimesInput): StrategyRegimesResult {
  const numBars = Math.max(120, Math.floor(input.numBars ?? 480));
  const periodsPerYear = Math.max(1, input.periodsPerYear ?? 250);
  const feeRate = Math.max(0, (input.feeBps ?? 2) / 10_000);
  const trendWeight = clamp(input.trendWeight ?? 0.5, 0, 1);
  const mrWeight = 1 - trendWeight;
  const randNorm = createNormalSampler(input.seed ?? 909);

  const prices = new Array<number>(numBars + 1);
  const assetReturns = new Array<number>(numBars);
  const regimeLabels = new Array<string>(numBars);
  prices[0] = 100;

  let logPrice = Math.log(100);
  let anchorLog = logPrice;
  let momentumState = 0;

  for (let t = 0; t < numBars; t++) {
    const frac = t / numBars;
    const z = randNorm();
    let dLog = 0;

    if (input.regime === 'trending') {
      // Sustained macro bull trend followed by sustained macro bear trend
      const targetDrift = frac < 0.52 ? 0.0028 : -0.0030;
      momentumState = 0.85 * momentumState + 0.15 * targetDrift;
      dLog = momentumState + 0.0095 * z;
      regimeLabels[t] = frac < 0.52 ? 'Bull Trend' : 'Bear Trend';
    } else if (input.regime === 'choppy_range') {
      // Stationary OU oscillations around anchorLog (fast mean reversion, false breakouts)
      const phi = 0.72;
      const dev = logPrice - anchorLog;
      dLog = (phi - 1) * dev + 0.0155 * z;
      regimeLabels[t] = 'Choppy Range';
    } else if (input.regime === 'crash_whipsaw') {
      if (frac < 0.35) {
        dLog = 0.0014 + 0.008 * z;
        regimeLabels[t] = 'Calm Rally';
      } else if (frac < 0.58) {
        // Cascading crisis crash (~ -45% to -55% drawdown)
        dLog = -0.0085 + 0.018 * z;
        regimeLabels[t] = 'Crisis Crash';
      } else if (frac < 0.78) {
        // Post-crash choppy bottoming
        anchorLog = frac < 0.59 ? logPrice : anchorLog;
        dLog = -0.22 * (logPrice - anchorLog) + 0.014 * z;
        regimeLabels[t] = 'Post-Crash Chop';
      } else {
        dLog = 0.0024 + 0.010 * z;
        regimeLabels[t] = 'Recovery Trend';
      }
    } else {
      // mixed_cycle: Bull Trend -> Choppy Range -> Crisis Crash -> Choppy Range -> Bull Trend
      if (frac < 0.24) {
        dLog = 0.0026 + 0.009 * z;
        regimeLabels[t] = 'Bull Trend';
      } else if (frac < 0.48) {
        if (t === Math.floor(numBars * 0.24)) anchorLog = logPrice;
        dLog = -0.26 * (logPrice - anchorLog) + 0.015 * z;
        regimeLabels[t] = 'Choppy Range';
      } else if (frac < 0.64) {
        dLog = -0.0075 + 0.016 * z;
        regimeLabels[t] = 'Crisis Crash';
      } else if (frac < 0.82) {
        if (t === Math.floor(numBars * 0.64)) anchorLog = logPrice;
        dLog = -0.26 * (logPrice - anchorLog) + 0.014 * z;
        regimeLabels[t] = 'Choppy Range';
      } else {
        dLog = 0.0028 + 0.009 * z;
        regimeLabels[t] = 'Recovery Trend';
      }
    }

    logPrice += clamp(dLog, -0.18, 0.15);
    const nextPrice = Math.exp(logPrice);
    assetReturns[t] = nextPrice / prices[t] - 1;
    prices[t + 1] = nextPrice;
  }

  // Strictly causal signals: position[t] uses ONLY prices[0..t] (which are known BEFORE assetReturns[t] = prices[t+1]/prices[t] - 1!)
  const trendPositions = new Array<number>(numBars).fill(0);
  const mrPositions = new Array<number>(numBars).fill(0);
  const bhPositions = new Array<number>(numBars).fill(1);

  const fastAlpha = 2 / (8 + 1);
  const slowAlpha = 2 / (28 + 1);
  let fastEma = Math.log(prices[0]);
  let slowEma = Math.log(prices[0]);
  let ewmaAbsRet = 0.01;
  const mrLookback = 12;

  for (let t = 0; t < numBars; t++) {
    const lp = Math.log(prices[t]);
    if (t > 0) {
      const prevRet = Math.abs(Math.log(prices[t] / prices[t - 1]));
      ewmaAbsRet = 0.1 * prevRet + 0.9 * ewmaAbsRet;
    }
    fastEma = fastAlpha * lp + (1 - fastAlpha) * fastEma;
    slowEma = slowAlpha * lp + (1 - slowAlpha) * slowEma;

    if (t >= 10) {
      // Normalized trend signal saturated via Doc08 tanh(s / s*)
      const rawTrendSig = (fastEma - slowEma) / Math.max(0.004, ewmaAbsRet * Math.sqrt(10));
      trendPositions[t] = Math.tanh(rawTrendSig / 0.89);
    }

    if (t >= mrLookback) {
      let sumLp = 0;
      for (let k = t - mrLookback + 1; k <= t; k++) sumLp += Math.log(prices[k]);
      const meanLp = sumLp / mrLookback;
      let varLp = 0;
      for (let k = t - mrLookback + 1; k <= t; k++) {
        const d = Math.log(prices[k]) - meanLp;
        varLp += d * d;
      }
      const stdLp = Math.sqrt(varLp / mrLookback);
      const zScore = stdLp > 1e-6 ? (lp - meanLp) / stdLp : 0;
      // Contrarian mean-reversion position capped in [-1, 1]
      mrPositions[t] = -Math.tanh(zScore / 1.25);
    }
  }

  const trend = evaluateStrategyReturns(assetReturns, trendPositions, feeRate, periodsPerYear);
  const meanReversion = evaluateStrategyReturns(assetReturns, mrPositions, feeRate, periodsPerYear);
  const buyAndHold = evaluateStrategyReturns(assetReturns, bhPositions, feeRate, periodsPerYear);

  // Combined multi-strategy portfolio: volatility-normalized blend of Trend & Mean Reversion
  const combinedPositions = new Array<number>(numBars);
  for (let t = 0; t < numBars; t++) {
    combinedPositions[t] = trendWeight * trendPositions[t] + mrWeight * mrPositions[t];
  }
  const combined = evaluateStrategyReturns(assetReturns, combinedPositions, feeRate, periodsPerYear);

  return {
    regime: input.regime,
    numBars,
    prices,
    regimeLabels,
    trend,
    meanReversion,
    combined,
    buyAndHold,
    trendMrCorrelation: pearsonCorr(trend.returns, meanReversion.returns),
  };
}

/**
 * Analytical Sharpe multiplier for K equal-weight, equal-vol strategies with
 * average pairwise correlation rho:
 *   M(K, rho) = sqrt(K / (1 + (K - 1) * rho))
 */
export function analyticalSharpeMultiplier(numStrategies: number, pairwiseCorr: number): number {
  const k = Math.max(1, Math.floor(numStrategies));
  if (k === 1) return 1;
  const minRho = -1 / (k - 1) + 1e-6;
  const rho = clamp(pairwiseCorr, minRho, 1);
  return Math.sqrt(k / (1 + (k - 1) * rho));
}

/**
 * General multi-strategy portfolio Sharpe ratio SR_p = (w^T mu) / sqrt(w^T Sigma w).
 */
export function generalPortfolioSharpe(
  weights: readonly number[],
  expectedReturns: readonly number[],
  covMatrix: readonly (readonly number[])[],
): number {
  const k = weights.length;
  let portMean = 0;
  let portVar = 0;
  for (let i = 0; i < k; i++) {
    portMean += weights[i] * expectedReturns[i];
    for (let j = 0; j < k; j++) {
      portVar += weights[i] * covMatrix[i][j] * weights[j];
    }
  }
  const portStd = Math.sqrt(Math.max(0, portVar));
  return portStd > 1e-12 ? portMean / portStd : 0;
}

/** Lower-triangular Cholesky factor L of symmetric positive-definite matrix A (L * L^T = A). */
function choleskyDecomposition(matrix: readonly (readonly number[])[]): number[][] {
  const n = matrix.length;
  const L: number[][] = Array.from({ length: n }, () => new Array<number>(n).fill(0));
  for (let i = 0; i < n; i++) {
    for (let j = 0; j <= i; j++) {
      let sum = 0;
      for (let k = 0; k < j; k++) {
        sum += L[i][k] * L[j][k];
      }
      if (i === j) {
        L[i][j] = Math.sqrt(Math.max(1e-12, matrix[i][i] - sum));
      } else {
        L[i][j] = (matrix[i][j] - sum) / L[j][j];
      }
    }
  }
  return L;
}

export interface CorrelationPortfolioInput {
  /** Number of strategies K (typically 1..8). */
  numStrategies: number;
  /** Pairwise correlation rho in (-1/(K-1), 1] (e.g., -0.3 to +1.0). */
  pairwiseCorr: number;
  /** Annualized Sharpe of each individual strategy (default 0.6). */
  singleSharpeAnn?: number;
  /** Annualized volatility of each individual strategy (default 0.15). */
  singleVolAnn?: number;
  /** Number of simulated bars (default 750 = 3 years). */
  numBars?: number;
  periodsPerYear?: number;
  seed?: number;
}

export interface CorrelationPortfolioResult {
  numStrategies: number;
  requestedPairwiseCorr: number;
  effectivePairwiseCorr: number;
  minFeasibleCorr: number;
  analyticalMultiplier: number;
  analyticalPortfolioSharpe: number;
  analyticalPortfolioVol: number;
  asymptoticSharpeCap: number;
  singleStrategies: {
    index: number;
    sharpeAnn: number;
    maxDrawdown: number;
    equityCurve: number[];
  }[];
  portfolio: {
    sharpeAnn: number;
    annualReturn: number;
    annualVol: number;
    maxDrawdown: number;
    equityCurve: number[];
  };
  avgSingleSharpeAnn: number;
  avgSingleMaxDrawdown: number;
  /** Fractional reduction in MaxDD: (avgSingleMaxDD - portfolioMaxDD) / avgSingleMaxDD. */
  maxDrawdownReductionPct: number;
  /** Precomputed analytical curve for k = 1..max(8, K) at effectivePairwiseCorr. */
  curveByK: { k: number; multiplier: number; portfolioSharpe: number }[];
}

/**
 * Low-Correlation Multi-Strategy Portfolio Combiner (Lesson 9).
 *
 * Uses exact Cholesky factorization of the K x K equicorrelation matrix so both negative
 * correlations (down to -1/(K-1)) and positive correlations up to +1.0 are simulated accurately.
 */
export function simulateCorrelationPortfolio(
  input: CorrelationPortfolioInput,
): CorrelationPortfolioResult {
  const k = clamp(Math.floor(input.numStrategies), 1, 16);
  const singleSharpeAnn = input.singleSharpeAnn ?? 0.6;
  const singleVolAnn = Math.max(0.01, input.singleVolAnn ?? 0.15);
  const numBars = Math.max(60, Math.floor(input.numBars ?? 750));
  const periodsPerYear = Math.max(1, input.periodsPerYear ?? 250);
  const sqrtFreq = Math.sqrt(periodsPerYear);

  const minFeasibleCorr = k > 1 ? -1 / (k - 1) + 1e-4 : -1;
  const effectiveRho = k > 1 ? clamp(input.pairwiseCorr, minFeasibleCorr, 1) : 1;

  const multiplier = analyticalSharpeMultiplier(k, effectiveRho);
  const analyticalPortfolioSharpe = singleSharpeAnn * multiplier;
  const analyticalPortfolioVol = singleVolAnn / multiplier;
  const asymptoticSharpeCap =
    effectiveRho > 1e-9 ? singleSharpeAnn / Math.sqrt(effectiveRho) : Infinity;

  // Construct exact K x K equicorrelation matrix & Cholesky factor
  const corrMat: number[][] = Array.from({ length: k }, (_, i) =>
    Array.from({ length: k }, (_, j) => (i === j ? 1 : effectiveRho)),
  );
  // Handle exact rho = 1 cleanly without Cholesky division by 0
  const isPerfectCorr = k > 1 && effectiveRho >= 1 - 1e-9;
  const L = isPerfectCorr ? [] : choleskyDecomposition(corrMat);

  const sigmaBar = singleVolAnn / sqrtFreq;
  const muBar = (singleSharpeAnn * singleVolAnn) / periodsPerYear;
  const randNorm = createNormalSampler(input.seed ?? 999);

  const stratReturns: number[][] = Array.from({ length: k }, () => new Array<number>(numBars));
  const portReturns = new Array<number>(numBars);
  const zBuf = new Array<number>(k);

  for (let t = 0; t < numBars; t++) {
    let portR = 0;
    if (isPerfectCorr) {
      const z0 = randNorm();
      const r = muBar + sigmaBar * z0;
      for (let i = 0; i < k; i++) {
        stratReturns[i][t] = r;
      }
      portR = r;
    } else {
      for (let i = 0; i < k; i++) zBuf[i] = randNorm();
      for (let i = 0; i < k; i++) {
        let corrZ = 0;
        const rowL = L[i];
        for (let j = 0; j <= i; j++) corrZ += rowL[j] * zBuf[j];
        const r = muBar + sigmaBar * corrZ;
        stratReturns[i][t] = r;
        portR += r / k;
      }
    }
    portReturns[t] = portR;
  }

  const buildEq = (rets: readonly number[]): number[] => {
    const eq = new Array<number>(rets.length + 1);
    eq[0] = 1.0;
    for (let i = 0; i < rets.length; i++) {
      eq[i + 1] = eq[i] * Math.max(0.05, 1 + rets[i]);
    }
    return eq;
  };

  let sumSingleSr = 0;
  let sumSingleDd = 0;
  const singleStrategies = stratReturns.map((rets, index) => {
    const eq = buildEq(rets);
    const sr = computeSampleMoments(rets).sharpePerPeriod * sqrtFreq;
    const dd = computeMaxDrawdown(eq).maxDrawdown;
    sumSingleSr += sr;
    sumSingleDd += dd;
    return { index, sharpeAnn: sr, maxDrawdown: dd, equityCurve: eq };
  });

  const portEq = buildEq(portReturns);
  const portMoments = computeSampleMoments(portReturns);
  const portDd = computeMaxDrawdown(portEq).maxDrawdown;
  const avgSingleMaxDrawdown = sumSingleDd / k;

  const maxK = Math.max(8, k);
  const curveByK: { k: number; multiplier: number; portfolioSharpe: number }[] = [];
  for (let kk = 1; kk <= maxK; kk++) {
    const m = analyticalSharpeMultiplier(kk, input.pairwiseCorr);
    curveByK.push({ k: kk, multiplier: m, portfolioSharpe: singleSharpeAnn * m });
  }

  return {
    numStrategies: k,
    requestedPairwiseCorr: input.pairwiseCorr,
    effectivePairwiseCorr: effectiveRho,
    minFeasibleCorr,
    analyticalMultiplier: multiplier,
    analyticalPortfolioSharpe,
    analyticalPortfolioVol,
    asymptoticSharpeCap,
    singleStrategies,
    portfolio: {
      sharpeAnn: portMoments.sharpePerPeriod * sqrtFreq,
      annualReturn: portMoments.mean * periodsPerYear,
      annualVol: portMoments.stdSample * sqrtFreq,
      maxDrawdown: portDd,
      equityCurve: portEq,
    },
    avgSingleSharpeAnn: sumSingleSr / k,
    avgSingleMaxDrawdown,
    maxDrawdownReductionPct:
      avgSingleMaxDrawdown > 1e-12 ? (avgSingleMaxDrawdown - portDd) / avgSingleMaxDrawdown : 0,
    curveByK,
  };
}
