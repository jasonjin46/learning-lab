/**
 * Lesson 04 Math Engine: Lump Sum (LS) vs Dollar-Cost Averaging (DCA) vs Peak-Timing & Cash Drag.
 *
 * Grounded in:
 *  - Vanguard-CA-2023 (p.2-10): Opportunity cost of holding cash in positive-drift markets;
 *    1976-2022 MSCI World 1-year LS win rate 68% (65% incl. 3m T-bill cash yield);
 *    100% equity 5th-percentile tail ($85,906 CA vs $82,947 LS);
 *    Prospect-theory loss aversion lambda = 2.50, gamma = 6 reversing certainty equivalent (1.0102 vs 1.0100);
 *    Recommended short deployment window <= 3-12 months when overcoming paralysis.
 */

import type { ChallengeCheckItem } from '../../../shell/types';

export type MarketPathRegime = 'bull-drift' | 'bear-crash' | 'v-recovery' | 'sideways-chop';

export interface DcaVsLumpSumInput {
  /** Total initial windfall capital ($) */
  totalCapital: number;
  /** Number of months over which DCA deploys cash (1 = Lump Sum, 2..36 = phased DCA) */
  dcaMonths: number;
  /** Total evaluation horizon in months (12..60) */
  horizonMonths: number;
  /** Annual cash/money-market yield earned on uninvested DCA cash (decimal, e.g. 0.03) */
  cashYieldAnnual: number;
  /** Market scenario regime */
  regime: MarketPathRegime;
  /** Prospect-theory loss aversion coefficient lambda (1.0 = risk-neutral, 2.5 = Kahneman-Tversky) */
  lossAversionLambda: number;
}

export interface MonthlyPathPoint {
  month: number;
  indexLevel: number;
  lumpSumWealth: number;
  dcaWealth: number;
  topBuyerWealth: number;
  cashOnlyWealth: number;
  dcaDeployedPct: number;
}

export interface StrategyMetrics {
  terminalWealth: number;
  totalReturnPct: number;
  annualizedIrrPct: number;
  maxDrawdownPct: number;
  /** Prospect-theory behavioral utility score (penalizes downside drawdowns by lambda) */
  behavioralUtilityScore: number;
  /** Sleep-well score [0..100] */
  sleepWellScore: number;
}

export interface DcaVsLumpSumResult {
  points: MonthlyPathPoint[];
  lumpSum: StrategyMetrics;
  dca: StrategyMetrics;
  topBuyer: StrategyMetrics;
  cashOnly: StrategyMetrics;
  /** LS terminal wealth minus DCA terminal wealth */
  lsMinusDcaDollars: number;
  /** Average cash fraction left idle during the deployment phase */
  averageIdleCashPct: number;
  /** Historical MSCI World 1y LS win-rate anchor from Vanguard-CA-2023 */
  historicalLsWinRatePct: number;
}

/**
 * Deterministic monthly return sequences calibrated to realistic market cycles:
 *  - bull-drift: steady +9.5% annualized drift with modest dips
 *  - bear-crash: sharp -32% early drawdown followed by slow partial stabilization
 *  - v-recovery: -28% sudden crash in months 1-6 followed by strong recovery
 *  - sideways-chop: volatile range-bound swings (-18% to +20%) ending modestly positive
 */
function buildMonthlyReturnSeries(regime: MarketPathRegime, horizonMonths: number): number[] {
  const returns: number[] = [];
  for (let m = 1; m <= horizonMonths; m += 1) {
    if (regime === 'bull-drift') {
      const cycle = Math.sin(m * 0.7) * 0.016;
      returns.push(0.0082 + cycle);
    } else if (regime === 'bear-crash') {
      if (m <= 9) {
        returns.push(-0.042 + Math.sin(m * 1.1) * 0.015);
      } else if (m <= 18) {
        returns.push(0.006 + Math.sin(m * 0.9) * 0.02);
      } else {
        returns.push(0.011 + Math.sin(m * 0.6) * 0.015);
      }
    } else if (regime === 'v-recovery') {
      if (m <= 5) {
        returns.push(-0.062);
      } else if (m <= 14) {
        returns.push(0.046);
      } else {
        returns.push(0.0085 + Math.sin(m * 0.8) * 0.016);
      }
    } else {
      // sideways-chop
      const wave = Math.sin((m / 6) * Math.PI) * 0.048;
      returns.push(0.0025 + wave);
    }
  }
  return returns;
}

function computeMaxDrawdownPct(series: number[]): number {
  let peak = series[0] ?? 1;
  let maxDd = 0;
  for (const v of series) {
    if (v > peak) peak = v;
    const dd = peak > 0 ? (peak - v) / peak : 0;
    if (dd > maxDd) maxDd = dd;
  }
  return maxDd * 100;
}

/**
 * Computes annualized IRR via bisection for dated monthly cashflows (cf_m at month m, terminal W at M).
 * Guarantees convergence without NaN/Infinity.
 */
export function computeMonthlyIrrAnnualizedPct(
  cashflows: number[],
  terminalWealth: number,
  horizonMonths: number,
): number {
  const totalIn = cashflows.reduce((a, b) => a + b, 0);
  if (totalIn <= 0 || terminalWealth <= 0) return 0;

  const npv = (monthlyRate: number): number => {
    let val = 0;
    for (let m = 0; m < cashflows.length; m += 1) {
      val -= cashflows[m] / Math.pow(1 + monthlyRate, m);
    }
    val += terminalWealth / Math.pow(1 + monthlyRate, horizonMonths);
    return val;
  };

  let lo = -0.5;
  let hi = 0.5;
  for (let iter = 0; iter < 50; iter += 1) {
    const mid = 0.5 * (lo + hi);
    if (npv(mid) > 0) {
      lo = mid;
    } else {
      hi = mid;
    }
  }
  const monthlyIrr = 0.5 * (lo + hi);
  return (Math.pow(1 + monthlyIrr, 12) - 1) * 100;
}

export function simulateDcaVsLumpSum(input: DcaVsLumpSumInput): DcaVsLumpSumResult {
  const totalCapital = Math.max(1_000, input.totalCapital);
  const horizonMonths = Math.max(12, Math.min(60, Math.round(input.horizonMonths)));
  const dcaMonths = Math.max(1, Math.min(horizonMonths, Math.round(input.dcaMonths)));
  const cashMonthlyRate = Math.pow(1 + Math.max(0, Math.min(0.10, input.cashYieldAnnual)), 1 / 12) - 1;
  const lambda = Math.max(1, Math.min(4, input.lossAversionLambda));

  const monthlyReturns = buildMonthlyReturnSeries(input.regime, horizonMonths);

  // Track unit index level starting at 100
  const indexLevels: number[] = [100];
  for (let m = 0; m < horizonMonths; m += 1) {
    indexLevels.push(indexLevels[m] * (1 + monthlyReturns[m]));
  }

  // 1. Lump Sum: invests 100% at month 0
  const lsSeries: number[] = [totalCapital];
  for (let m = 0; m < horizonMonths; m += 1) {
    lsSeries.push(lsSeries[m] * (1 + monthlyReturns[m]));
  }

  // 2. Cash-only baseline
  const cashSeries: number[] = [totalCapital];
  for (let m = 0; m < horizonMonths; m += 1) {
    cashSeries.push(cashSeries[m] * (1 + cashMonthlyRate));
  }

  // 3. DCA: splits totalCapital into `dcaMonths` equal tranches deployed at months 0..dcaMonths-1
  const dcaSeries: number[] = [];
  const dcaCashflows: number[] = new Array(horizonMonths).fill(0);
  const tranche = totalCapital / dcaMonths;
  let dcaInvested = tranche;
  let dcaIdleCash = totalCapital - tranche;
  dcaCashflows[0] = tranche;
  dcaSeries.push(dcaInvested + dcaIdleCash);

  const dcaDeployedPcts: number[] = [100 / dcaMonths];

  for (let m = 1; m <= horizonMonths; m += 1) {
    // Existing invested grows by market return; idle cash earns cashMonthlyRate
    dcaInvested *= 1 + monthlyReturns[m - 1];
    dcaIdleCash *= 1 + cashMonthlyRate;

    if (m < dcaMonths) {
      const deploy = Math.min(dcaIdleCash, totalCapital / dcaMonths);
      dcaInvested += deploy;
      dcaIdleCash -= deploy;
      dcaCashflows[m] = deploy;
    }
    dcaSeries.push(dcaInvested + dcaIdleCash);
    dcaDeployedPcts.push(Math.min(100, (Math.min(m + 1, dcaMonths) / dcaMonths) * 100));
  }

  // 4. "Worst-Timing Top-Buyer": waits in cash and only deploys when index hits a local/new peak
  // (models behavioral FOMO buyer who freezes in dips and buys only at euphoric highs)
  const topSeries: number[] = [];
  let topInvested = 0;
  let topCash = totalCapital;
  let runningPeak = indexLevels[0];
  let tranchesLeft = 3;
  // First tranche bought at month 0 peak
  const topSlice = totalCapital / 3;
  topInvested += topSlice;
  topCash -= topSlice;
  tranchesLeft -= 1;
  topSeries.push(topInvested + topCash);

  for (let m = 1; m <= horizonMonths; m += 1) {
    topInvested *= 1 + monthlyReturns[m - 1];
    topCash *= 1 + cashMonthlyRate;
    if (indexLevels[m] >= runningPeak * 1.01 && tranchesLeft > 0) {
      runningPeak = indexLevels[m];
      const deploy = tranchesLeft === 1 ? topCash : Math.min(topCash, topSlice);
      topInvested += deploy;
      topCash -= deploy;
      tranchesLeft -= 1;
    } else if (indexLevels[m] > runningPeak) {
      runningPeak = indexLevels[m];
    }
    topSeries.push(topInvested + topCash);
  }

  const points: MonthlyPathPoint[] = [];
  for (let m = 0; m <= horizonMonths; m += 1) {
    points.push({
      month: m,
      indexLevel: indexLevels[m],
      lumpSumWealth: lsSeries[m],
      dcaWealth: dcaSeries[m],
      topBuyerWealth: topSeries[m],
      cashOnlyWealth: cashSeries[m],
      dcaDeployedPct: dcaDeployedPcts[m],
    });
  }

  const buildMetrics = (series: number[], cashflowsForIrr: number[]): StrategyMetrics => {
    const terminal = series[series.length - 1];
    const totalReturnPct = ((terminal - totalCapital) / totalCapital) * 100;
    const maxDrawdownPct = computeMaxDrawdownPct(series);
    const annualizedIrrPct = computeMonthlyIrrAnnualizedPct(
      cashflowsForIrr,
      terminal,
      horizonMonths,
    );
    // Prospect theory penalty: gains weighted 1x, max drawdown pain weighted by lambda
    const gainPct = Math.max(0, totalReturnPct);
    const lossPain = maxDrawdownPct * lambda * 0.65;
    const behavioralUtilityScore = Math.round((gainPct - lossPain) * 10) / 10;
    const sleepWellScore = Math.max(0, Math.min(100, Math.round(100 - maxDrawdownPct * (1.1 + lambda * 0.35))));
    return {
      terminalWealth: terminal,
      totalReturnPct,
      annualizedIrrPct,
      maxDrawdownPct,
      behavioralUtilityScore,
      sleepWellScore,
    };
  };

  const fullCfs = new Array(horizonMonths).fill(0);
  fullCfs[0] = totalCapital;

  const lumpSum = buildMetrics(lsSeries, fullCfs);
  const dca = buildMetrics(dcaSeries, dcaCashflows);
  const topBuyer = buildMetrics(topSeries, fullCfs);
  const cashOnly = buildMetrics(cashSeries, fullCfs);

  const averageIdleCashPct = ((dcaMonths - 1) / (2 * dcaMonths)) * 100;

  return {
    points,
    lumpSum,
    dca,
    topBuyer,
    cashOnly,
    lsMinusDcaDollars: lumpSum.terminalWealth - dca.terminalWealth,
    averageIdleCashPct,
    historicalLsWinRatePct: input.cashYieldAnnual > 0.005 ? 65 : 68,
  };
}

// ===== L04 Guided Discovery Challenge =====

export interface L04DcaChallengeInput {
  totalCapital: number;
  dcaMonths: number;
  horizonMonths: number;
  cashYieldAnnual: number;
  regime: MarketPathRegime;
  lossAversionLambda: number;
}

/**
 * Default dilemma: Anxious loss-averse investor (lambda = 2.5) stretches a $120,000 windfall
 * across 36 months of ultra-slow DCA in a bull-drift market (horizon 36 months) —
 * idling nearly half the capital in low-yield cash and losing massive market compounding!
 */
export const DEFAULT_L04_DILEMMA: L04DcaChallengeInput = {
  totalCapital: 120_000,
  dcaMonths: 36,
  horizonMonths: 36,
  cashYieldAnnual: 0.025,
  regime: 'bull-drift',
  lossAversionLambda: 2.5,
};

export interface L04Evaluation {
  bullSim: DcaVsLumpSumResult;
  crashSim: DcaVsLumpSumResult;
  dcaVsLsCapturePct: number;
  crashDrawdownSavedPct: number;
  isSolved: boolean;
  checklist: ChallengeCheckItem[];
  progressLabel: string;
}

/**
 * L04 Challenge Goal (Vanguard-CA-2023 practical rule):
 * When holding a windfall with loss aversion (lambda = 2.5), avoid both extremes:
 *  - Do NOT drag DCA over 24-36 months (too much cash drag in normal bull drift)
 *  - Do NOT drop to 1-month pure Lump Sum if you cannot stomach a V-crash unbuffered;
 *    instead use a disciplined 3 to 6 month phased DCA (with cash yield >= 2.0%) so you
 *    capture >= 95% of Lump Sum's 3-year bull-drift wealth while still cushioning a V-crash!
 */
export function evaluateL04DcaChallenge(input: L04DcaChallengeInput): L04Evaluation {
  const bullSim = simulateDcaVsLumpSum({ ...input, regime: 'bull-drift' });
  const crashSim = simulateDcaVsLumpSum({ ...input, regime: 'v-recovery' });

  const dcaVsLsCapturePct =
    bullSim.lumpSum.terminalWealth > 0
      ? (bullSim.dca.terminalWealth / bullSim.lumpSum.terminalWealth) * 100
      : 0;
  const crashDrawdownSavedPct = Math.max(
    0,
    crashSim.lumpSum.maxDrawdownPct - crashSim.dca.maxDrawdownPct,
  );

  const checklist: ChallengeCheckItem[] = [
    {
      label: `拒绝“24–36 个月超长现金拖累”，把分批建仓周期控制在 3–6 个月（当前 ${input.dcaMonths} 个月）`,
      met: input.dcaMonths >= 3 && input.dcaMonths <= 6,
    },
    {
      label: `正收益市场下留住 ≥ 95.0% 的一次性投入终值（当前 ${dcaVsLsCapturePct.toFixed(1)}%）`,
      met: dcaVsLsCapturePct >= 95.0,
    },
    {
      label: `在 V 型闪崩情景中相对梭哈降低最大回撤 ≥ 4.0 个百分点（当前缓冲 ${crashDrawdownSavedPct.toFixed(1)} pp）`,
      met: crashDrawdownSavedPct >= 4.0,
    },
    {
      label: `确保投资总视野 ≥ 24 个月并让待投入现金吃货币利息 ≥ 2.0%（当前 ${input.horizonMonths} 月 / ${(input.cashYieldAnnual * 100).toFixed(1)}%）`,
      met: input.horizonMonths >= 24 && input.cashYieldAnnual >= 0.02,
    },
  ];

  const isSolved = checklist.every((c) => c.met);
  const progressLabel = `定投周期：${input.dcaMonths}月 ｜ 牛市留存：${dcaVsLsCapturePct.toFixed(1)}% ｜ 崩盘回撤缓冲：-${crashDrawdownSavedPct.toFixed(1)}pp`;

  return {
    bullSim,
    crashSim,
    dcaVsLsCapturePct,
    crashDrawdownSavedPct,
    isSolved,
    checklist,
    progressLabel,
  };
}
