/**
 * Lesson 09 Math Engine: Sequence-of-Returns Risk, 4% Withdrawal Stress & Dynamic Spending Guardrails.
 *
 * Grounded in:
 *  - Vanguard-BearRetire-2020 (p.2-12): P_{t+1} = (P_t - W_t)(1 + r_t) non-commutativity;
 *    1973 vs 1974 retiree real return parity (5.23% vs 5.10%) yet year-23 ruin vs ~25% legacy;
 *    1926+ recession bear cohorts (81% fixed 5% ruin vs 0% under +5%/-2% dynamic spending).
 *  - Vanguard-Income-2018 (p.5-16): 35y VCMM Dollar+Inflation (64% success) vs Dynamic Spending
 *    +5%/-2.5% (91% success); relaxing downside floor from -1% to -2% adds +12% success rate.
 *
 * External Benchmark Note (Iron Law 2):
 *  The classic "4% Rule" (Bengen 1994; Cooley, Hubbard & Walz 1998 Trinity Study 30-year US
 *  rolling matrix) is logged in `sources/investing-and-allocation/MISSING_SOURCES.md` as an
 *  un-ingested external benchmark; quantitative guardrails here are calibrated directly from
 *  Vanguard (2018, 2020) full research papers.
 */

import type { ChallengeCheckItem } from '../../../shell/types';

export type SequenceOrderMode = 'early-crash' | 'early-boom' | 'historical-1973' | 'historical-1974';
export type WithdrawalRuleType = 'fixed-real' | 'dynamic-guardrail' | 'fixed-percent';

export interface WithdrawalInput {
  /** Initial retirement portfolio ($) */
  initialPortfolio: number;
  /** Initial annual withdrawal rate (decimal, e.g. 0.05 = 5.0%) */
  initialWithdrawalRate: number;
  /** Equity share in portfolio (0..1, e.g. 0.50 = 50/50) */
  equityWeight: number;
  /** Retirement horizon in years (20..50) */
  horizonYears: number;
  /** Annual inflation rate (decimal, e.g. 0.028) */
  inflationRate: number;
  /** Starting low-yield / valuation-headwind return penalty (decimal, e.g. 0 to 0.025) */
  lowYieldReturnPenalty: number;
  sequenceMode: SequenceOrderMode;
  ruleType: WithdrawalRuleType;
  /** Dynamic guardrail upper ceiling (e.g. 0.05 = +5% real raise cap) */
  guardrailCeiling: number;
  /** Dynamic guardrail lower floor (e.g. 0.025 = -2.5% max real spending cut per year) */
  guardrailFloor: number;
}

export interface RetirementYearPoint {
  year: number;
  /** Real return applied in this year */
  realReturnPct: number;
  /** Real portfolio balance at end of year ($) */
  realBalance: number;
  /** Real spending withdrawn in this year ($) */
  realSpending: number;
  /** Reversed sequence counterfactual balance (only for early-crash vs early-boom comparison) */
  oppositeOrderRealBalance: number;
  depleted: boolean;
}

export interface SequenceComparisonResult {
  points: RetirementYearPoint[];
  /** Arithmetic mean real return of the sequence */
  arithmeticMeanRealReturnPct: number;
  /** Geometric CAGR of the underlying market path (identical for crash vs boom reversal!) */
  geometricMarketCagrPct: number;
  terminalRealBalance: number;
  oppositeOrderTerminalBalance: number;
  depletedYear: number | null;
  oppositeDepletedYear: number | null;
  lifetimeCumulativeRealSpending: number;
  minAnnualRealSpending: number;
  /** Estimated survival success probability (%) across horizon, allocation, rate & guardrails */
  estimatedSuccessProbPct: number;
}

/**
 * Generates symmetric real return sequences for early-crash vs early-boom (exact same set of returns
 * in reverse order -> identical arithmetic mean AND identical geometric CAGR!), plus stylized
 * 1973-retiree vs 1974-retiree sequences from Vanguard-BearRetire-2020 (p.2-3).
 */
function buildRealReturnSequence(
  mode: SequenceOrderMode,
  equityWeight: number,
  horizonYears: number,
  lowYieldPenalty: number,
): { primary: number[]; opposite: number[] } {
  const eqBase = 0.068 - lowYieldPenalty * 1.1;
  const bdBase = 0.022 - lowYieldPenalty * 0.7;
  const baseMean = equityWeight * eqBase + (1 - equityWeight) * bdBase;

  const buildCrashFirst = (len: number): number[] => {
    const arr: number[] = [];
    const shockScale = 0.4 + 0.6 * equityWeight;
    const earlyAmp = 0.31 + 1.05 * Math.pow(equityWeight, 1.55);
    for (let y = 1; y <= len; y += 1) {
      if (y === 1) arr.push(baseMean - 0.25 * earlyAmp);
      else if (y === 2) arr.push(baseMean - 0.21 * earlyAmp);
      else if (y === 3) arr.push(baseMean - 0.10 * earlyAmp);
      else if (y <= 6) arr.push(baseMean + 0.145 * shockScale);
      else {
        const wave = Math.sin(y * 0.85) * 0.075 * shockScale;
        arr.push(baseMean + 0.011 * shockScale + wave);
      }
    }
    return arr;
  };

  if (mode === 'early-crash') {
    const crash = buildCrashFirst(horizonYears);
    return { primary: crash, opposite: [...crash].reverse() };
  }
  if (mode === 'early-boom') {
    const crash = buildCrashFirst(horizonYears);
    return { primary: [...crash].reverse(), opposite: crash };
  }

  // Stylized 1973 vs 1974 retiree paths (5.23% vs 5.10% 35y real return, Vanguard-BearRetire-2020 p.2-3)
  // Calendar index y=1 corresponds to 1973, y=2 to 1974, ..., y=35 to 2007, y=36 to 2008 GFC crash.
  const calendar1973Onward: number[] = [];
  const shockScale = 0.45 + 0.55 * equityWeight;
  for (let y = 1; y <= horizonYears + 1; y += 1) {
    if (y === 1) {
      calendar1973Onward.push(-0.19 * shockScale - lowYieldPenalty * 0.9);
    } else if (y === 2) {
      calendar1973Onward.push(-0.265 * shockScale - lowYieldPenalty * 0.9);
    } else if (y <= 4) {
      calendar1973Onward.push(0.185 * shockScale - lowYieldPenalty * 0.9);
    } else if (y <= 9) {
      calendar1973Onward.push(-0.02 * shockScale - lowYieldPenalty * 0.9);
    } else if (y <= 27) {
      calendar1973Onward.push(baseMean + 0.059 + Math.cos(y * 0.7) * 0.045 * shockScale);
    } else if (y <= 30) {
      calendar1973Onward.push(baseMean - 0.14 * shockScale);
    } else if (y <= 35) {
      calendar1973Onward.push(baseMean + 0.03);
    } else if (y === 36) {
      // 2008 GFC negative real shock (Year 35 of the 1974 retiree cohort)
      calendar1973Onward.push(-0.24 * shockScale - lowYieldPenalty * 0.9);
    } else {
      calendar1973Onward.push(baseMean + 0.018 + Math.cos(y * 0.7) * 0.045 * shockScale);
    }
  }
  const seq1973 = calendar1973Onward.slice(0, horizonYears);
  // 1974 retiree starts 1 year later (skipping 1973 crash, ending at 2008 GFC in Year 35)
  const seq1974 = calendar1973Onward.slice(1, horizonYears + 1);

  if (mode === 'historical-1973') {
    return { primary: seq1973, opposite: seq1974 };
  }
  return { primary: seq1974, opposite: seq1973 };
}

function runDecumulationPath(
  returns: number[],
  input: WithdrawalInput,
): {
  balances: number[];
  spendings: number[];
  depletedYear: number | null;
} {
  let balance = Math.max(1_000, input.initialPortfolio);
  const clampedRate = Math.max(0, Math.min(1, input.initialWithdrawalRate));
  const initialSpend = balance * clampedRate;
  let prevSpend = initialSpend;
  let depletedYear: number | null = null;

  const balances: number[] = [balance];
  const spendings: number[] = [0];

  for (let y = 1; y <= returns.length; y += 1) {
    const r = returns[y - 1];
    if (balance <= 0) {
      if (depletedYear === null) depletedYear = y;
      balances.push(0);
      spendings.push(0);
      continue;
    }

    let targetSpend = initialSpend;
    if (input.ruleType === 'fixed-real') {
      // Constant real purchasing power withdrawal (already expressed in inflation-adjusted real dollars)
      targetSpend = initialSpend;
    } else if (input.ruleType === 'fixed-percent') {
      targetSpend = balance * clampedRate;
    } else {
      // Dynamic guardrail: target = current balance * clampedRate, clamped by [+ceiling, -floor] vs prior year
      const unconstrained = balance * clampedRate;
      const maxAllowed = prevSpend * (1 + Math.max(0, input.guardrailCeiling));
      const minAllowed = prevSpend * (1 - Math.max(0, Math.min(0.15, input.guardrailFloor)));
      targetSpend = Math.min(maxAllowed, Math.max(minAllowed, unconstrained));
    }

    const actualSpend = Math.min(balance, targetSpend);
    prevSpend = targetSpend;

    // P_{t+1} = (P_t - W_t) * (1 + r_t)
    const afterWithdrawal = Math.max(0, balance - actualSpend);
    balance = Math.max(0, afterWithdrawal * (1 + r));

    if (balance <= 1 && depletedYear === null) {
      depletedYear = y;
      balance = 0;
    }

    balances.push(balance);
    spendings.push(actualSpend);
  }

  return { balances, spendings, depletedYear };
}

export function simulateRetirementWithdrawal(input: WithdrawalInput): SequenceComparisonResult {
  const horizonYears = Math.max(20, Math.min(50, Math.round(input.horizonYears)));
  const eqWeight = Math.max(0, Math.min(1, input.equityWeight));

  const { primary, opposite } = buildRealReturnSequence(
    input.sequenceMode,
    eqWeight,
    horizonYears,
    input.lowYieldReturnPenalty,
  );

  const primaryRun = runDecumulationPath(primary, input);
  const oppositeRun = runDecumulationPath(opposite, input);

  const arithMean = primary.reduce((a, b) => a + b, 0) / primary.length;
  const geoProduct = primary.reduce((acc, r) => acc * Math.max(0.05, 1 + r), 1);
  const geoCagr = Math.pow(geoProduct, 1 / primary.length) - 1;

  const points: RetirementYearPoint[] = [];
  for (let y = 0; y <= horizonYears; y += 1) {
    points.push({
      year: y,
      realReturnPct: y === 0 ? 0 : primary[y - 1] * 100,
      realBalance: primaryRun.balances[y],
      realSpending: primaryRun.spendings[y],
      oppositeOrderRealBalance: oppositeRun.balances[y],
      depleted: primaryRun.balances[y] <= 1,
    });
  }

  const lifetimeCumulativeRealSpending = primaryRun.spendings
    .slice(1)
    .reduce((a, b) => a + b, 0);
  const nonZeroSpends = primaryRun.spendings.slice(1);
  const minAnnualRealSpending = nonZeroSpends.length > 0 ? Math.min(...nonZeroSpends) : 0;

  // Calibrated VCMM-style survival probability model (Vanguard-Income-2018 p.6-11):
  // Base 50/50 35y @ 5% fixed-real = ~64%; @ 4.2% = ~85%; +5%/-2.5% dynamic raises +27pp (~91%).
  const clampedRate = Math.max(0, Math.min(1, input.initialWithdrawalRate));
  let prob = 64;
  if (input.ruleType === 'fixed-percent') {
    if (primaryRun.depletedYear !== null) {
      prob = Math.max(0, Math.min(45, ((primaryRun.depletedYear - 1) / horizonYears) * 45));
    } else {
      prob = 100;
    }
  } else {
    // Withdrawal rate effect (~18pp per 1% change around 5%)
    prob += (0.05 - clampedRate) * 1800;
    // Horizon effect (~1.2pp per year difference from 35y)
    prob += (35 - horizonYears) * 1.25;
    // Equity allocation bell curve peaking around 45%-65%
    const eqDev = Math.abs(eqWeight - 0.55);
    prob -= eqDev * 22;
    // Low yield / inflation penalty
    prob -= input.lowYieldReturnPenalty * 850;
    prob -= Math.max(0, input.inflationRate - 0.03) * 350;
    // Dynamic guardrail boost (Vanguard-Income-2018: -2% floor adds ~+24-27pp)
    if (input.ruleType === 'dynamic-guardrail') {
      const floorBoost = Math.min(28, input.guardrailFloor * 1100);
      const ceilingPenalty = Math.max(0, input.guardrailCeiling - 0.05) * 60;
      prob += floorBoost - ceilingPenalty;
    }
  }
  const estimatedSuccessProbPct = Math.max(0, Math.min(100, Math.round(prob)));

  return {
    points,
    arithmeticMeanRealReturnPct: arithMean * 100,
    geometricMarketCagrPct: geoCagr * 100,
    terminalRealBalance: primaryRun.balances[primaryRun.balances.length - 1],
    oppositeOrderTerminalBalance: oppositeRun.balances[oppositeRun.balances.length - 1],
    depletedYear: primaryRun.depletedYear,
    oppositeDepletedYear: oppositeRun.depletedYear,
    lifetimeCumulativeRealSpending,
    minAnnualRealSpending,
    estimatedSuccessProbPct,
  };
}

// ===== L09 Guided Discovery Challenge =====

export interface L09WithdrawalInput extends WithdrawalInput {}

/**
 * Default dilemma: 40-year early retiree ($1,000,000) takes 5.2% fixed-real withdrawal in an
 * early-crash + low-yield environment (1.0% yield penalty) with 85% aggressive equity exposure —
 * depleting savings at year 23!
 */
export const DEFAULT_L09_DILEMMA: L09WithdrawalInput = {
  initialPortfolio: 1_000_000,
  initialWithdrawalRate: 0.052,
  equityWeight: 0.85,
  horizonYears: 40,
  inflationRate: 0.032,
  lowYieldReturnPenalty: 0.01,
  sequenceMode: 'early-crash',
  ruleType: 'fixed-real',
  guardrailCeiling: 0.05,
  guardrailFloor: 0.025,
};

export interface L09Evaluation {
  sim: SequenceComparisonResult;
  isSolved: boolean;
  checklist: ChallengeCheckItem[];
  progressLabel: string;
}

export function evaluateL09WithdrawalChallenge(input: L09WithdrawalInput): L09Evaluation {
  const sim = simulateRetirementWithdrawal({
    ...input,
    sequenceMode: 'early-crash',
    horizonYears: Math.max(40, input.horizonYears),
  });

  const minSpendFloorTarget = input.initialPortfolio * 0.030; // Avoid brutal 50% spending cuts of pure fixed-percent

  const checklist: ChallengeCheckItem[] = [
    {
      label: `保持 40 年早退压力测试与早年暴跌场景下资金不归零（当前${sim.depletedYear === null ? '40 年全程存活' : `第 ${sim.depletedYear} 年破产`}）`,
      met: sim.depletedYear === null && sim.terminalRealBalance > 0,
    },
    {
      label: `启用动态护栏策略（+上限/-下限）且初始提取率 ≤ 4.5%（当前 ${(input.initialWithdrawalRate * 100).toFixed(1)}% / ${input.ruleType}）`,
      met: input.ruleType === 'dynamic-guardrail' && input.initialWithdrawalRate <= 0.045,
    },
    {
      label: `配置均衡股债防震仓位（股票权重 40%–65%，当前 ${(input.equityWeight * 100).toFixed(0)}%）`,
      met: input.equityWeight >= 0.40 && input.equityWeight <= 0.65,
    },
    {
      label: `预计退休成功率 ≥ 88% 且最低年消费 ≥ $30,000（当前成功率 ${sim.estimatedSuccessProbPct}% / 最低 $${Math.round(sim.minAnnualRealSpending).toLocaleString('en-US')}）`,
      met: sim.estimatedSuccessProbPct >= 88 && sim.minAnnualRealSpending >= minSpendFloorTarget,
    },
  ];

  const isSolved = checklist.every((c) => c.met);
  const progressLabel = `${sim.depletedYear === null ? '40年存活' : `第${sim.depletedYear}年耗尽`} ｜ 成功率：${sim.estimatedSuccessProbPct}% ｜ 期末余值：$${Math.round(sim.terminalRealBalance).toLocaleString('en-US')}`;

  return {
    sim,
    isSolved,
    checklist,
    progressLabel,
  };
}
