/**
 * Lesson 06 Math Engine: Portfolio Rebalancing, Weight Drift, Turnover & Volatility Harvesting.
 *
 * Grounded in:
 *  - Vanguard-Principles (p.26-28): 2002-2022 drifting 60/40 turning into 71/29 by 2006 (leading to
 *    -30% 2008 max drawdown) and 76/24 by 2022; primary goal of rebalancing is risk-control rather
 *    than return-maximization; annual/threshold (±5%) + cash-flow rebalancing to cut taxes/turnover.
 */

import type { ChallengeCheckItem } from '../../../shell/types';

export type RebalancePolicy =
  | 'never'
  | 'annual'
  | 'quarterly'
  | 'band-5'
  | 'band-10';

export type RebalanceRegime = 'historical-2002-2022' | 'mean-reverting-chop' | 'trending-bull';

export interface RebalancingInput {
  /** Target equity weight (0..1, e.g. 0.60) */
  targetEquityWeight: number;
  policy: RebalancePolicy;
  regime: RebalanceRegime;
  /** Annual new cash contribution relative to initial 100k portfolio (e.g. 4000 = $4k/yr) */
  annualCashFlow: number;
  /** Prioritize new cash flows to buy underweight asset before selling overweight asset */
  useCashFlowRebalancing: boolean;
  /** Transaction + tax friction rate on sold amount (decimal, e.g. 0.008 = 0.8%) */
  sellFrictionRate: number;
}

export interface RebalanceYearPoint {
  year: number;
  label: string;
  equityReturn: number;
  bondReturn: number;
  /** Rebalanced portfolio wealth ($) */
  wealth: number;
  /** Unrebalanced buy-and-hold drifting portfolio wealth ($) */
  driftingWealth: number;
  /** Equity weight after year-end before/after rebalance (0..1) */
  equityWeight: number;
  /** Unrebalanced equity weight (0..1) */
  driftingEquityWeight: number;
  /** Cumulative turnover fraction */
  rebalanceTradeAmount: number;
}

export interface RebalancingResult {
  points: RebalanceYearPoint[];
  terminalWealth: number;
  driftingTerminalWealth: number;
  cagrPct: number;
  driftingCagrPct: number;
  annualVolatilityPct: number;
  driftingAnnualVolatilityPct: number;
  maxDrawdownPct: number;
  driftingMaxDrawdownPct: number;
  finalEquityWeightPct: number;
  driftingFinalEquityWeightPct: number;
  maxEquityDriftFromTargetPct: number;
  totalTurnoverPct: number;
  totalTaxAndTradeCostDollars: number;
  /** Rebalanced CAGR minus Drifting CAGR (positive = rebalancing bonus, negative = trend drag) */
  rebalanceBonusCagrPct: number;
  rebalanceEventsCount: number;
}

/**
 * Quarterly return series (80 quarters = 20 years) for three regimes:
 *  - historical-2002-2022: stylized 20-year macro arc mirroring 2003-2007 bull -> 2008-09 GFC crash
 *    -> 2010-2021 bull -> 2022 shock (causing drifting 60/40 to hit ~71/29 before 2008 and ~76/24 by 2022)
 *  - mean-reverting-chop: high-volatility oscillating equity vs stable bonds (maximizes rebalancing bonus)
 *  - trending-bull: persistent equity outperformance (illustrates trend drag of frequent selling)
 */
function buildQuarterlyReturns(regime: RebalanceRegime): Array<{ eq: number; bd: number }> {
  const quarters: Array<{ eq: number; bd: number }> = [];
  if (regime === 'historical-2002-2022') {
    for (let q = 1; q <= 80; q += 1) {
      const yearIdx = Math.ceil(q / 4); // 1..20 (2003..2022)
      if (yearIdx <= 4) {
        // 2003-2006 expansion: drifting 60/40 rises toward ~71/29
        quarters.push({ eq: 0.042 + Math.sin(q) * 0.015, bd: 0.008 + Math.cos(q) * 0.004 });
      } else if (yearIdx === 5) {
        // 2007 peak plateau
        quarters.push({ eq: 0.015 + Math.sin(q) * 0.02, bd: 0.014 });
      } else if (yearIdx === 6) {
        // 2008 GFC crash (-36% equity, +6% Treasuries)
        quarters.push({ eq: -0.105, bd: 0.016 });
      } else if (yearIdx <= 19) {
        // 2009-2021 post-GFC equity bull run with mild 2011/2018 dips
        const dip = yearIdx === 9 || yearIdx === 16 ? -0.028 : 0.033;
        quarters.push({ eq: dip + Math.sin(q * 0.8) * 0.02, bd: 0.009 });
      } else {
        // 2022 inflation/rate shock
        quarters.push({ eq: -0.045, bd: -0.032 });
      }
    }
  } else if (regime === 'mean-reverting-chop') {
    for (let q = 1; q <= 80; q += 1) {
      // Oscillates sharply every 2 quarters around modest positive mean
      const eq = Math.sin((q * Math.PI) / 2) * 0.13 + 0.015;
      const bd = 0.01 + Math.cos((q * Math.PI) / 3) * 0.01;
      quarters.push({ eq, bd });
    }
  } else {
    // trending-bull: persistent strong equity trend with rare pullbacks
    for (let q = 1; q <= 80; q += 1) {
      quarters.push({ eq: 0.032 + Math.sin(q * 0.7) * 0.012, bd: 0.007 });
    }
  }
  return quarters;
}

function calcStatsFromYearlyReturns(yearlyReturns: number[], yearlyWealths: number[]): {
  volPct: number;
  maxDdPct: number;
} {
  if (yearlyReturns.length === 0) return { volPct: 0, maxDdPct: 0 };
  const mean = yearlyReturns.reduce((a, b) => a + b, 0) / yearlyReturns.length;
  const variance =
    yearlyReturns.reduce((acc, r) => acc + (r - mean) * (r - mean), 0) /
    Math.max(1, yearlyReturns.length - 1);
  const volPct = Math.sqrt(Math.max(0, variance)) * 100;

  let peak = yearlyWealths[0] ?? 1;
  let maxDd = 0;
  for (const w of yearlyWealths) {
    if (w > peak) peak = w;
    const dd = peak > 0 ? (peak - w) / peak : 0;
    if (dd > maxDd) maxDd = dd;
  }
  return { volPct, maxDdPct: maxDd * 100 };
}

export function simulateRebalancing(input: RebalancingInput): RebalancingResult {
  const targetEq = Math.max(0.1, Math.min(0.95, input.targetEquityWeight));
  const initialCapital = 100_000;
  const quarterlyCashFlow = Math.max(0, input.annualCashFlow) / 4;
  const friction = Math.max(0, Math.min(0.05, input.sellFrictionRate));
  const quarters = buildQuarterlyReturns(input.regime);

  let eqVal = initialCapital * targetEq;
  let bdVal = initialCapital * (1 - targetEq);

  // Drifting benchmark receives identical cash flows proportionally to current weights (or target)
  let driftEq = initialCapital * targetEq;
  let driftBd = initialCapital * (1 - targetEq);

  let totalSoldAmount = 0;
  let totalFrictionCost = 0;
  let rebalanceEventsCount = 0;
  let maxDriftAbs = 0;

  const points: RebalanceYearPoint[] = [
    {
      year: 0,
      label: '起点',
      equityReturn: 0,
      bondReturn: 0,
      wealth: initialCapital,
      driftingWealth: initialCapital,
      equityWeight: targetEq,
      driftingEquityWeight: targetEq,
      rebalanceTradeAmount: 0,
    },
  ];

  const rebAnnualReturns: number[] = [];
  const driftAnnualReturns: number[] = [];
  const rebQuarterlyWealths: number[] = [initialCapital];
  const driftQuarterlyWealths: number[] = [initialCapital];

  let prevYearRebWealth = initialCapital;
  let prevYearDriftWealth = initialCapital;
  let yearEqFactor = 1;
  let yearBdFactor = 1;
  let yearTradeAmt = 0;
  let totalContributions = 0;

  for (let q = 1; q <= quarters.length; q += 1) {
    const { eq: rEq, bd: rBd } = quarters[q - 1];
    yearEqFactor *= 1 + rEq;
    yearBdFactor *= 1 + rBd;

    // Grow assets
    eqVal *= 1 + rEq;
    bdVal *= 1 + rBd;
    driftEq *= 1 + rEq;
    driftBd *= 1 + rBd;

    // Add quarterly cash flow
    if (quarterlyCashFlow > 0) {
      totalContributions += quarterlyCashFlow;
      if (input.useCashFlowRebalancing && input.policy !== 'never') {
        const totalBeforeCf = eqVal + bdVal + quarterlyCashFlow;
        const desiredEq = totalBeforeCf * targetEq;
        const eqShortfall = Math.max(0, desiredEq - eqVal);
        const toEq = Math.min(quarterlyCashFlow, eqShortfall);
        const toBd = quarterlyCashFlow - toEq;
        eqVal += toEq;
        bdVal += toBd;
      } else {
        eqVal += quarterlyCashFlow * targetEq;
        bdVal += quarterlyCashFlow * (1 - targetEq);
      }
      // Drifting benchmark invests new cash at initial target split without selling winners
      driftEq += quarterlyCashFlow * targetEq;
      driftBd += quarterlyCashFlow * (1 - targetEq);
    }

    const totalValBeforeReb = eqVal + bdVal;
    const preRebEqWeight = totalValBeforeReb > 0 ? eqVal / totalValBeforeReb : targetEq;
    const preRebDrift = Math.abs(preRebEqWeight - targetEq);

    const isYearEnd = q % 4 === 0;
    let shouldRebalance = false;
    if (input.policy === 'quarterly') shouldRebalance = true;
    else if (input.policy === 'annual' && isYearEnd) shouldRebalance = true;
    else if (input.policy === 'band-5' && preRebDrift >= 0.05) shouldRebalance = true;
    else if (input.policy === 'band-10' && preRebDrift >= 0.10) shouldRebalance = true;

    if (shouldRebalance && totalValBeforeReb > 0) {
      const targetEqVal = totalValBeforeReb * targetEq;
      const diff = eqVal - targetEqVal; // >0 means sell equity, <0 means sell bond
      if (Math.abs(diff) > 10) {
        const tradeAmt = Math.abs(diff);
        const cost = tradeAmt * friction;
        totalSoldAmount += tradeAmt;
        totalFrictionCost += cost;
        yearTradeAmt += tradeAmt;
        rebalanceEventsCount += 1;

        eqVal = targetEqVal - cost * targetEq;
        bdVal = totalValBeforeReb - targetEqVal - cost * (1 - targetEq);
      }
    }

    const totalValAfterReb = eqVal + bdVal;
    const postRebEqWeight = totalValAfterReb > 0 ? eqVal / totalValAfterReb : targetEq;
    const postRebDrift = Math.abs(postRebEqWeight - targetEq);
    if (postRebDrift > maxDriftAbs) maxDriftAbs = postRebDrift;

    rebQuarterlyWealths.push(eqVal + bdVal);
    driftQuarterlyWealths.push(driftEq + driftBd);

    if (isYearEnd) {
      const yr = q / 4;
      const wReb = eqVal + bdVal;
      const wDrift = driftEq + driftBd;

      // Approximate year return net of yearly cashflow
      const yrCf = quarterlyCashFlow * 4;
      rebAnnualReturns.push((wReb - yrCf / 2) / Math.max(1, prevYearRebWealth + yrCf / 2) - 1);
      driftAnnualReturns.push(
        (wDrift - yrCf / 2) / Math.max(1, prevYearDriftWealth + yrCf / 2) - 1,
      );

      prevYearRebWealth = wReb;
      prevYearDriftWealth = wDrift;

      points.push({
        year: yr,
        label: `第${yr}年`,
        equityReturn: yearEqFactor - 1,
        bondReturn: yearBdFactor - 1,
        wealth: wReb,
        driftingWealth: wDrift,
        equityWeight: wReb > 0 ? eqVal / wReb : targetEq,
        driftingEquityWeight: wDrift > 0 ? driftEq / wDrift : targetEq,
        rebalanceTradeAmount: yearTradeAmt,
      });

      yearEqFactor = 1;
      yearBdFactor = 1;
      yearTradeAmt = 0;
    }
  }

  const finalPoint = points[points.length - 1];
  const rebStats = calcStatsFromYearlyReturns(rebAnnualReturns, rebQuarterlyWealths);
  const driftStats = calcStatsFromYearlyReturns(driftAnnualReturns, driftQuarterlyWealths);

  const avgWealth = 0.5 * (initialCapital + finalPoint.wealth);
  const totalTurnoverPct = avgWealth > 0 ? (totalSoldAmount / avgWealth) * 100 : 0;

  const baseForCagr = initialCapital + totalContributions * 0.5;
  const cagrPct =
    (Math.pow(Math.max(0.01, finalPoint.wealth / Math.max(1, baseForCagr)), 1 / 20) - 1) * 100;
  const driftingCagrPct =
    (Math.pow(Math.max(0.01, finalPoint.driftingWealth / Math.max(1, baseForCagr)), 1 / 20) - 1) *
    100;

  return {
    points,
    terminalWealth: finalPoint.wealth,
    driftingTerminalWealth: finalPoint.driftingWealth,
    cagrPct,
    driftingCagrPct,
    annualVolatilityPct: rebStats.volPct,
    driftingAnnualVolatilityPct: driftStats.volPct,
    maxDrawdownPct: rebStats.maxDdPct,
    driftingMaxDrawdownPct: driftStats.maxDdPct,
    finalEquityWeightPct: finalPoint.equityWeight * 100,
    driftingFinalEquityWeightPct: finalPoint.driftingEquityWeight * 100,
    maxEquityDriftFromTargetPct: maxDriftAbs * 100,
    totalTurnoverPct,
    totalTaxAndTradeCostDollars: totalFrictionCost,
    rebalanceBonusCagrPct: cagrPct - driftingCagrPct,
    rebalanceEventsCount,
  };
}

// ===== L06 Guided Discovery Challenge =====

export interface L06RebalancingInput {
  targetEquityWeight: number;
  policy: RebalancePolicy;
  regime: RebalanceRegime;
  annualCashFlow: number;
  useCashFlowRebalancing: boolean;
  sellFrictionRate: number;
}

/**
 * Default dilemma: Investor sets 60/40 in 2002-2022 historical cycle, NEVER rebalances (`policy: 'never'`),
 * ignores cash-flow rebalancing, and faces 1.2% taxable selling friction — letting equity weight
 * drift past 75%+ and deepening crisis max drawdown!
 */
export const DEFAULT_L06_DILEMMA: L06RebalancingInput = {
  targetEquityWeight: 0.60,
  policy: 'never',
  regime: 'historical-2002-2022',
  annualCashFlow: 4_000,
  useCashFlowRebalancing: false,
  sellFrictionRate: 0.012,
};

export interface L06Evaluation {
  histResult: RebalancingResult;
  chopResult: RebalancingResult;
  isSolved: boolean;
  checklist: ChallengeCheckItem[];
  progressLabel: string;
}

export function evaluateL06RebalancingChallenge(input: L06RebalancingInput): L06Evaluation {
  const histResult = simulateRebalancing({ ...input, regime: 'historical-2002-2022' });
  const chopResult = simulateRebalancing({ ...input, regime: 'mean-reverting-chop' });

  const ddSavedPp = Math.max(0, histResult.driftingMaxDrawdownPct - histResult.maxDrawdownPct);

  const checklist: ChallengeCheckItem[] = [
    {
      label: `启用再平衡纪律（不可选择“躺平不平衡”，建议年度或 ±5% 阈值，当前：${input.policy}）`,
      met: input.policy !== 'never',
    },
    {
      label: `把股票权重最大偏离锁在 ≤ 9.6 个百分点以内（当前最大偏离 ${histResult.maxEquityDriftFromTargetPct.toFixed(1)} pp）`,
      met: histResult.maxEquityDriftFromTargetPct <= 9.6,
    },
    {
      label: `危机期最大回撤比躺平组合降低 ≥ 2.5 个百分点（当前减震 ${ddSavedPp.toFixed(1)} pp）`,
      met: ddSavedPp >= 2.5,
    },
    {
      label: `开启“新增现金流优先补低配”以控制总换手 ≤ 65%（当前换手 ${histResult.totalTurnoverPct.toFixed(1)}%）`,
      met: input.useCashFlowRebalancing && histResult.totalTurnoverPct <= 65.0,
    },
  ];

  const isSolved = checklist.every((c) => c.met);
  const progressLabel = `最大权重漂移：${histResult.maxEquityDriftFromTargetPct.toFixed(1)} pp ｜ 回撤减震：-${ddSavedPp.toFixed(1)} pp ｜ 总换手：${histResult.totalTurnoverPct.toFixed(1)}%`;

  return {
    histResult,
    chopResult,
    isSolved,
    checklist,
    progressLabel,
  };
}
