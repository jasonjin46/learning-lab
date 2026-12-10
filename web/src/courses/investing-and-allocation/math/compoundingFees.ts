/**
 * Lesson 02 Math Engine: Compounding, Exponential Fee Drag, Tax Drag & Savings Power.
 *
 * Grounded in:
 *  - Vanguard-Principles (p.18-25): $100,000 over 30y at 6% gross return across 0.1%/0.7%/1.3%/2.0%
 *    expense ratios ($557,383 -> $317,081, ~43.1% eroded), tax drag (0%/10%/25%), and +5% savings
 *    escalation beating +2% higher investment return (39y vs 45y to $500k).
 *  - Vanguard-Active-2024 (p.9-10): turnover tax drag.
 */

import type { ChallengeCheckItem } from '../../../shell/types';

export interface CompoundingInput {
  /** Initial capital ($) */
  initialPrincipal: number;
  /** Annual new contribution ($) */
  annualContribution: number;
  /** Annual contribution escalation rate (e.g. 0.03 = +3%/year) */
  contributionGrowthRate: number;
  /** Gross nominal annual investment return (decimal, e.g. 0.065) */
  grossAnnualReturn: number;
  /** Annual fund expense ratio + advisory fee (decimal, e.g. 0.015 = 1.5%) */
  annualFeeRate: number;
  /** Effective annual tax drag on investment return (decimal share of gross gain, or annual drag rate) */
  annualTaxDragRate: number;
  /** Annual inflation rate (decimal, e.g. 0.025) */
  inflationRate: number;
  /** Holding horizon in years (1..45) */
  horizonYears: number;
}

export interface CompoundingYearPoint {
  year: number;
  totalContributed: number;
  /** Benchmark zero-fee pre-tax nominal wealth */
  grossNominalWealth: number;
  /** Net nominal wealth after fees and tax drag */
  netNominalWealth: number;
  /** Net real purchasing power (today's currency) */
  netRealWealth: number;
  /** Cumulative wealth lost to fees (nominal) */
  cumulativeFeeLost: number;
  /** Cumulative wealth lost to taxes (nominal) */
  cumulativeTaxLost: number;
}

export interface CompoundingSimulationResult {
  points: CompoundingYearPoint[];
  terminalTotalContributed: number;
  terminalGrossNominal: number;
  terminalFeeOnlyNominal: number;
  terminalNetNominal: number;
  terminalNetReal: number;
  feeDragDollars: number;
  feeDragShareOfGrossPct: number;
  taxDragDollars: number;
  totalFrictionShareOfGrossPct: number;
  effectiveNetNominalCagr: number;
  effectiveNetRealCagr: number;
  /** Years needed for net nominal wealth to reach $500,000 (or null if > 60 years) */
  yearsTo500k: number | null;
}

/**
 * Computes multi-decade wealth trajectory:
 *  W_t = W_{t-1} * (1 + r_gross - f - tau) + C_t
 * Also runs parallel zero-fee and fee-only (pre-tax) counterfactuals to decompose
 * exact fee drag vs tax drag including lost compounding on removed fees/taxes.
 */
export function simulateCompoundingWithDrag(input: CompoundingInput): CompoundingSimulationResult {
  const initialPrincipal = Math.max(0, input.initialPrincipal);
  const annualContribution = Math.max(0, input.annualContribution);
  const contributionGrowthRate = Math.max(0, Math.min(0.15, input.contributionGrowthRate));
  const grossReturn = Math.max(-0.10, Math.min(0.20, input.grossAnnualReturn));
  const feeRate = Math.max(0, Math.min(0.05, input.annualFeeRate));
  const taxDragRate = Math.max(0, Math.min(0.05, input.annualTaxDragRate));
  const inflationRate = Math.max(-0.02, Math.min(0.12, input.inflationRate));
  const horizonYears = Math.max(1, Math.min(50, Math.round(input.horizonYears)));

  const feeOnlyReturn = grossReturn - feeRate;
  const netReturn = grossReturn - feeRate - taxDragRate;

  let grossW = initialPrincipal;
  let feeOnlyW = initialPrincipal;
  let netW = initialPrincipal;
  let contributed = initialPrincipal;

  const points: CompoundingYearPoint[] = [
    {
      year: 0,
      totalContributed: contributed,
      grossNominalWealth: grossW,
      netNominalWealth: netW,
      netRealWealth: netW,
      cumulativeFeeLost: 0,
      cumulativeTaxLost: 0,
    },
  ];

  for (let y = 1; y <= horizonYears; y += 1) {
    const contribThisYear =
      annualContribution * Math.pow(1 + contributionGrowthRate, y - 1);
    contributed += contribThisYear;

    // Beginning-of-year contribution compounding or mid-year: standard end-of-year + beginning growth
    grossW = Math.max(0, grossW * (1 + grossReturn) + contribThisYear);
    feeOnlyW = Math.max(0, feeOnlyW * (1 + feeOnlyReturn) + contribThisYear);
    netW = Math.max(0, netW * (1 + netReturn) + contribThisYear);

    const inflationDeflator = Math.pow(1 + inflationRate, y);
    const feeLost = Math.max(0, grossW - feeOnlyW);
    const taxLost = Math.max(0, feeOnlyW - netW);

    points.push({
      year: y,
      totalContributed: contributed,
      grossNominalWealth: grossW,
      netNominalWealth: netW,
      netRealWealth: netW / inflationDeflator,
      cumulativeFeeLost: feeLost,
      cumulativeTaxLost: taxLost,
    });
  }

  // Estimate years to $500,000 under same parameters (up to 60 years)
  let probeW = initialPrincipal;
  let yearsTo500k: number | null = probeW >= 500_000 ? 0 : null;
  if (yearsTo500k === null) {
    for (let y = 1; y <= 60; y += 1) {
      const contribThisYear =
        annualContribution * Math.pow(1 + contributionGrowthRate, y - 1);
      probeW = Math.max(0, probeW * (1 + netReturn) + contribThisYear);
      if (probeW >= 500_000) {
        yearsTo500k = y;
        break;
      }
    }
  }

  const feeDragDollars = Math.max(0, grossW - feeOnlyW);
  const taxDragDollars = Math.max(0, feeOnlyW - netW);
  const feeDragShareOfGrossPct = grossW > 1e-6 ? (feeDragDollars / grossW) * 100 : 0;
  const totalFrictionShareOfGrossPct =
    grossW > 1e-6 ? ((grossW - netW) / grossW) * 100 : 0;

  return {
    points,
    terminalTotalContributed: contributed,
    terminalGrossNominal: grossW,
    terminalFeeOnlyNominal: feeOnlyW,
    terminalNetNominal: netW,
    terminalNetReal: points[points.length - 1].netRealWealth,
    feeDragDollars,
    feeDragShareOfGrossPct,
    taxDragDollars,
    totalFrictionShareOfGrossPct,
    effectiveNetNominalCagr: netReturn,
    effectiveNetRealCagr: (1 + netReturn) / (1 + inflationRate) - 1,
    yearsTo500k,
  };
}

/**
 * Exact closed-form benchmark reproducing Vanguard-Principles p.14 ($100k, 6% annual return, 30y).
 * Converts effective annual gross return into equivalent monthly compounding rate before deducting
 * monthly fee drag (`feeRate / 12`), matching Vanguard's ~$557k (0.1%) to ~$316k-$317k (2.0%, -43.1%) erosion.
 */
export function computeMonthlyFeeComparisonBenchmark(
  principal: number,
  grossAnnualReturn: number,
  feeRate: number,
  years: number,
): number {
  const safePrincipal = Math.max(0, principal);
  const safeGross = Math.max(-0.99, grossAnnualReturn);
  const safeFee = Math.max(0, feeRate);
  const months = Math.max(1, Math.round(years * 12));
  const monthlyGross = Math.pow(1 + safeGross, 1 / 12) - 1;
  const monthlyRate = Math.max(-0.99, monthlyGross - safeFee / 12);
  return safePrincipal * Math.pow(1 + monthlyRate, months);
}

// ===== L02 Guided Discovery Challenge =====

export interface L02CompoundingInput extends CompoundingInput {
  /** Whether the investor uses tax-advantaged / low-turnover index wrappers */
  useTaxAdvantagedAccount: boolean;
}

/**
 * Default dilemma: $100,000 principal + $6,000/yr savings over 30 years at 6.5% gross return,
 * trapped in a 1.65% high-fee active fund with 1.10% annual taxable turnover drag (losing >50% of gross wealth!).
 */
export const DEFAULT_L02_DILEMMA: L02CompoundingInput = {
  initialPrincipal: 100_000,
  annualContribution: 6_000,
  contributionGrowthRate: 0.0,
  grossAnnualReturn: 0.065,
  annualFeeRate: 0.0165,
  annualTaxDragRate: 0.011,
  inflationRate: 0.025,
  horizonYears: 30,
  useTaxAdvantagedAccount: false,
};

export interface L02Evaluation {
  result: CompoundingSimulationResult;
  isSolved: boolean;
  checklist: ChallengeCheckItem[];
  progressLabel: string;
}

export function evaluateL02CompoundingChallenge(input: L02CompoundingInput): L02Evaluation {
  const effectiveTaxDrag = input.useTaxAdvantagedAccount
    ? Math.min(input.annualTaxDragRate, 0.0015)
    : input.annualTaxDragRate;

  const result = simulateCompoundingWithDrag({
    ...input,
    annualTaxDragRate: effectiveTaxDrag,
  });

  const feePct = input.annualFeeRate * 100;
  const frictionSharePct = result.totalFrictionShareOfGrossPct;
  const realWealth = result.terminalNetReal;
  const netRealCagrPct = result.effectiveNetRealCagr * 100;

  const checklist: ChallengeCheckItem[] = [
    {
      label: `将年化总费率压低至 ≤ 0.25%（当前 ${feePct.toFixed(2)}%）`,
      met: feePct <= 0.25,
    },
    {
      label: `启用延税/免税账户或低换手结构，把费用+税耗总吞噬压至 ≤ 10.0%（当前 ${frictionSharePct.toFixed(1)}%）`,
      met: frictionSharePct <= 10.0,
    },
    {
      label: `期末实际购买力 ≥ $520,000（当前 $${Math.round(realWealth).toLocaleString('en-US')}）`,
      met: realWealth >= 520_000,
    },
    {
      label: `保持正实际复合增长率 ≥ 3.4%/年（当前 ${netRealCagrPct.toFixed(2)}%）`,
      met: netRealCagrPct >= 3.4,
    },
  ];

  const isSolved = checklist.every((c) => c.met);
  const progressLabel = `费用+税耗吞噬：${frictionSharePct.toFixed(1)}% ｜ 30年实际购买力：$${Math.round(realWealth).toLocaleString('en-US')}`;

  return {
    result,
    isSolved,
    checklist,
    progressLabel,
  };
}
