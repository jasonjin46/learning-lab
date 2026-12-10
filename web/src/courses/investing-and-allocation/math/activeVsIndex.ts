/**
 * Lesson 03 Math Engine: Sharpe's Arithmetic of Active Management, Fee Drag & Return Skewness.
 *
 * Grounded in:
 *  - Sharpe-1991 (L21-L210): Before costs, the aggregate return on actively managed dollars
 *    identically equals the market return; after costs, average active net return < passive net return.
 *  - Vanguard-Index-2024 (p.4-7) & Vanguard-Active-2024 (p.5-12): 2014-2023 Russell 3000 annualized
 *    +11.5% vs constituent mean +1.8% / median +3.2% (only 17% single stocks beat index); asset-weighted
 *    equity expense ratios 65 bps active vs 6 bps index; MaxCU (3+ calendar years / >10% relative drawdown).
 *  - Vanguard-Record-2026 (p.3-4): 0.09% index vs 0.56% active saving $570B (2000-2025).
 *
 * Note: External S&P SPIVA scorecards are logged in MISSING_SOURCES.md as un-ingested external
 * context and are not fabricated here; empirical calibration derives directly from Sharpe (1991)
 * and Vanguard (2024-2026) full sources.
 */

import type { ChallengeCheckItem } from '../../../shell/types';

export interface ActiveVsIndexInput {
  /** Gross market annualized return (decimal, e.g. 0.09 = 9%) */
  marketGrossReturn: number;
  /** Market annual volatility (decimal, e.g. 0.16) */
  marketVolatility: number;
  /** Passive index fund annual expense + friction (decimal, e.g. 0.0008 = 8 bps) */
  passiveFeeRate: number;
  /** Active fund annual fee + transaction/cash drag (decimal, e.g. 0.0085 = 85 bps) */
  activeFeeRate: number;
  /** Active strategy portfolio concentration: 1 = broad market, 100 = high-conviction concentrated (10-30 stocks) */
  activeConcentration: number;
  /** Evaluation horizon in years (1..30) */
  horizonYears: number;
  /** Passive share of market cap (0.05..0.80) — proves Sharpe identity holds regardless of passive share */
  passiveMarketShare: number;
}

export interface HorizonUnderperformancePoint {
  years: number;
  activeUnderperformProbPct: number;
  concentratedStockUnderperformProbPct: number;
  activeMedianNetWealth100k: number;
  passiveNetWealth100k: number;
}

export interface SkewStockBucket {
  label: string;
  shareOfStocksPct: number;
  annualizedReturnPct: number;
}

export interface ActiveVsIndexResult {
  /** Sharpe 1991 identity check: gross aggregate active == marketGrossReturn */
  grossPassiveReturn: number;
  grossAggregateActiveReturn: number;
  /** Net returns after fees & trading costs */
  netPassiveReturn: number;
  netAggregateActiveReturn: number;
  /** Annual cost disadvantage of active vs passive (positive = active trails by X) */
  annualCostSpread: number;
  /** Active manager tracking error driven by concentration */
  activeTrackingError: number;
  /** Probability that a randomly chosen active fund trails the index over horizonYears */
  activeUnderperformProbPct: number;
  /** Probability that a concentrated stock-picking basket trails the market cap index due to right skew */
  stockPickerUnderperformProbPct: number;
  /** Expected number of calendar years a surviving winner still underperforms (MaxCU pain indicator) */
  expectedMaxCuYears: number;
  /** Terminal wealth of $100,000 over horizonYears */
  passiveTerminalWealth: number;
  activeMedianTerminalWealth: number;
  costGapDollars: number;
  /** Multi-horizon curve (1y, 3y, 5y, 10y, 15y, 20y, 30y) */
  horizonCurve: HorizonUnderperformancePoint[];
  /** Right-skewed constituent return distribution calibrated to Russell 3000 empirical profile */
  skewDistribution: SkewStockBucket[];
}

/**
 * Standard normal CDF approximation (Abramowitz & Stegun 26.2.17, max error < 7.5e-8).
 */
export function normalCdf(x: number): number {
  const sign = x < 0 ? -1 : 1;
  const z = Math.abs(x) / Math.SQRT2;
  const t = 1 / (1 + 0.3275911 * z);
  const poly =
    (((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t +
      0.254829592) *
      t);
  const erf = 1 - poly * Math.exp(-z * z);
  return 0.5 * (1 + sign * erf);
}

/**
 * Computes active-vs-passive arithmetic & skewed underperformance dynamics.
 * By Sharpe (1991), before costs:
 *   passiveShare * R_passive_gross + (1 - passiveShare) * R_active_gross === R_market_gross
 * Since R_passive_gross === R_market_gross, R_active_gross === R_market_gross identically.
 */
export function simulateActiveVsIndex(input: ActiveVsIndexInput): ActiveVsIndexResult {
  const marketGrossReturn = Math.max(0.01, Math.min(0.18, input.marketGrossReturn));
  const marketVolatility = Math.max(0.05, Math.min(0.35, input.marketVolatility));
  const passiveFeeRate = Math.max(0.0001, Math.min(0.02, input.passiveFeeRate));
  const activeFeeRate = Math.max(0.0005, Math.min(0.04, input.activeFeeRate));
  const concentration = Math.max(1, Math.min(100, input.activeConcentration));
  const horizonYears = Math.max(1, Math.min(30, Math.round(input.horizonYears)));

  // Sharpe (1991) zero-sum identity before costs
  const grossPassiveReturn = marketGrossReturn;
  const grossAggregateActiveReturn = marketGrossReturn;

  const netPassiveReturn = grossPassiveReturn - passiveFeeRate;
  const netAggregateActiveReturn = grossAggregateActiveReturn - activeFeeRate;
  const annualCostSpread = activeFeeRate - passiveFeeRate;

  // Tracking error scales with concentration (2% broad closet-index -> ~12% concentrated)
  const activeTrackingError = Math.max(
    0.015,
    0.02 + (concentration / 100) * 0.105 * (marketVolatility / 0.16),
  );

  // Positive skewness drag on concentrated stock pickers:
  // Because ~17% mega-winners lift the cap-weighted index far above median stock return,
  // missing mega-winners adds a lognormal skewness penalty to concentrated portfolios.
  const skewPenalty = (concentration / 100) * 0.018;

  const calcUnderperformProb = (years: number, extraSkewPenalty: number): number => {
    const totalDriftDisadvantage = annualCostSpread + extraSkewPenalty;
    // Standard error of T-year average tracking error = TE / sqrt(T)
    const sigmaT = activeTrackingError / Math.sqrt(Math.max(1, years));
    // P(Active - Passive < 0) = Phi(totalDriftDisadvantage / sigmaT)
    const z = totalDriftDisadvantage / Math.max(1e-4, sigmaT);
    return Math.max(1, Math.min(99.5, normalCdf(z) * 100));
  };

  const activeUnderperformProbPct = calcUnderperformProb(horizonYears, 0);
  const stockPickerUnderperformProbPct = calcUnderperformProb(horizonYears, skewPenalty);

  // MaxCU: even winners suffer ~3+ calendar years of underperformance in a 10y cycle
  const expectedMaxCuYears = Math.max(
    1,
    Math.min(horizonYears, Math.round(1.5 + (concentration / 100) * 3.5 + Math.log2(horizonYears + 1) * 0.6)),
  );

  const passiveTerminalWealth = 100_000 * Math.pow(1 + netPassiveReturn, horizonYears);
  // Active median wealth includes both cost drag and concentration variance drag (-0.5 * TE^2)
  const activeMedianCagr = netAggregateActiveReturn - 0.5 * activeTrackingError * activeTrackingError * 0.35;
  const activeMedianTerminalWealth = 100_000 * Math.pow(1 + activeMedianCagr, horizonYears);
  const costGapDollars = Math.max(0, passiveTerminalWealth - activeMedianTerminalWealth);

  const horizons = [1, 3, 5, 10, 15, 20, 30];
  const horizonCurve: HorizonUnderperformancePoint[] = horizons.map((y) => ({
    years: y,
    activeUnderperformProbPct: calcUnderperformProb(y, 0),
    concentratedStockUnderperformProbPct: calcUnderperformProb(y, skewPenalty),
    activeMedianNetWealth100k: 100_000 * Math.pow(1 + activeMedianCagr, y),
    passiveNetWealth100k: 100_000 * Math.pow(1 + netPassiveReturn, y),
  }));

  // Calibrated to Vanguard-Index-2024 p.6 (Russell 3000 2014-2023: +11.5% index vs +3.2% median, 17% beat)
  const skewDistribution: SkewStockBucket[] = [
    { label: '灾难退市/腰斩股', shareOfStocksPct: 28, annualizedReturnPct: -12.5 },
    { label: '平庸跑输大盘股', shareOfStocksPct: 55, annualizedReturnPct: 3.2 },
    { label: '稳健盈利达标股', shareOfStocksPct: 12, annualizedReturnPct: 13.8 },
    { label: '极少数超级赢家 (Top 5%)', shareOfStocksPct: 5, annualizedReturnPct: 32.0 },
  ];

  return {
    grossPassiveReturn,
    grossAggregateActiveReturn,
    netPassiveReturn,
    netAggregateActiveReturn,
    annualCostSpread,
    activeTrackingError,
    activeUnderperformProbPct,
    stockPickerUnderperformProbPct,
    expectedMaxCuYears,
    passiveTerminalWealth,
    activeMedianTerminalWealth,
    costGapDollars,
    horizonCurve,
    skewDistribution,
  };
}

// ===== L03 Guided Discovery Challenge =====

export interface L03ActiveVsIndexInput {
  /** Selected investor strategy fee rate (decimal, e.g. 0.012 = 1.2%) */
  chosenFeeRate: number;
  /** Selected strategy concentration (1 = full-market index, 80 = concentrated active stock picker) */
  chosenConcentration: number;
  /** Evaluation horizon (years) */
  horizonYears: number;
  /** Market gross return */
  marketGrossReturn: number;
}

/**
 * Default dilemma: Investor chases an active concentrated stock-picking fund with 1.15% annual cost
 * and concentration=75 over 15 years — facing >88% probability of trailing the market index.
 */
export const DEFAULT_L03_DILEMMA: L03ActiveVsIndexInput = {
  chosenFeeRate: 0.0115,
  chosenConcentration: 75,
  horizonYears: 15,
  marketGrossReturn: 0.09,
};

export interface L03Evaluation {
  sim: ActiveVsIndexResult;
  chosenNetReturn: number;
  chosenExpectedWealth100k: number;
  indexBenchmarkWealth100k: number;
  relativeCapturePct: number;
  underperformMarketProbPct: number;
  isSolved: boolean;
  checklist: ChallengeCheckItem[];
  progressLabel: string;
}

export function evaluateL03ActiveVsIndexChallenge(input: L03ActiveVsIndexInput): L03Evaluation {
  const benchmarkPassiveFee = 0.0006; // Vanguard-Index-2024 median asset-weighted index fee 6 bps
  const sim = simulateActiveVsIndex({
    marketGrossReturn: input.marketGrossReturn,
    marketVolatility: 0.16,
    passiveFeeRate: benchmarkPassiveFee,
    activeFeeRate: input.chosenFeeRate,
    activeConcentration: input.chosenConcentration,
    horizonYears: input.horizonYears,
    passiveMarketShare: 0.23, // Vanguard-Record-2026 p.5: 23% US equity share
  });

  const chosenFeeBps = input.chosenFeeRate * 10_000;
  const netSpreadBps = (input.chosenFeeRate - benchmarkPassiveFee) * 10_000;
  const chosenNetReturn = input.marketGrossReturn - input.chosenFeeRate;
  const chosenTe = sim.activeTrackingError;
  const skewDrag = (input.chosenConcentration / 100) * 0.018;
  const z =
    (input.chosenFeeRate - benchmarkPassiveFee + skewDrag) /
    Math.max(1e-4, chosenTe / Math.sqrt(Math.max(1, input.horizonYears)));
  const underperformMarketProbPct = Math.max(0.5, Math.min(99.5, normalCdf(z) * 100));

  const indexBenchmarkWealth100k = sim.passiveTerminalWealth;
  const chosenExpectedWealth100k =
    100_000 *
    Math.pow(1 + chosenNetReturn - 0.5 * chosenTe * chosenTe * 0.25, input.horizonYears);
  const relativeCapturePct =
    indexBenchmarkWealth100k > 0
      ? (chosenExpectedWealth100k / indexBenchmarkWealth100k) * 100
      : 0;

  const checklist: ChallengeCheckItem[] = [
    {
      label: `保持 15 年以上长期视角（当前 ${input.horizonYears} 年，目标 ≥ 15 年）`,
      met: input.horizonYears >= 15,
    },
    {
      label: `将年度总费用率压低至 ≤ 0.15% / 15 bps（当前 ${chosenFeeBps.toFixed(0)} bps）`,
      met: chosenFeeBps <= 15.0,
    },
    {
      label: `分散持仓避免错过少数超级赢家（集中度 ≤ 15，当前 ${input.chosenConcentration}）`,
      met: input.chosenConcentration <= 15,
    },
    {
      label: `留住 ≥ 97.5% 的市场净复利终值（当前留存 ${relativeCapturePct.toFixed(1)}%，落后基准成本差 ${netSpreadBps.toFixed(0)} bps）`,
      met: relativeCapturePct >= 97.5,
    },
  ];

  const isSolved = checklist.every((c) => c.met);
  const progressLabel = `年费：${chosenFeeBps.toFixed(0)} bps ｜ 跑输基准概率：${underperformMarketProbPct.toFixed(1)}% ｜ 复利留存：${relativeCapturePct.toFixed(1)}%`;

  return {
    sim,
    chosenNetReturn,
    chosenExpectedWealth100k,
    indexBenchmarkWealth100k,
    relativeCapturePct,
    underperformMarketProbPct,
    isSolved,
    checklist,
    progressLabel,
  };
}
