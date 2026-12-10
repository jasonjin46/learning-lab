/**
 * Lesson 2 Math Engine: Accrual vs Cash Flow, Working Capital & Cash Conversion Cycle (CCC)
 *
 * Primary-source anchoring:
 * - [OFA, p.195-210, 545-578, 881-887] Accrual vs cash, matching principle, allowance vs direct write-off,
 *   Furniture Direct bad-debt comparison ($67,500 / $59,600 / $58,250), Amazon negative NWC.
 * - [OPF, p.546-559, 571-580] Clear Lake monthly cash budget ($47,653 NI vs -$13,000 March cash deficit;
 *   recession -40% sales -> $16,391 NI), Cash Conversion Cycle (DIO + DSO - DPO), 2/10 net 30 = 36.73%.
 *
 * Epistemic tag: [会计/数学恒等式与央行硬机制] (with empirical textbook cases tagged clearly).
 */

import type { ChallengeCheckItem } from '../../../shell/types';

export interface AccrualVsCashInput {
  /** Initial annual revenue (e.g. 1000) */
  initialRevenue: number;
  /** Annual revenue growth rate (e.g. 0.25 = +25%/yr) */
  annualGrowthRate: number;
  /** Gross margin in [0, 1] (e.g. 0.45) */
  grossMargin: number;
  /** Cash operating expenses (SG&A ex-D&A) as % of revenue */
  cashOpexRatio: number;
  /** Annual non-cash Depreciation & Amortization */
  annualDa: number;
  /** Annual Capital Expenditures */
  annualCapex: number;
  /** Effective corporate tax rate in [0, 1] */
  taxRate: number;
  /** Days Sales Outstanding (AR collection period in days) */
  dso: number;
  /** Days Inventory Outstanding (inventory holding period in days) */
  dio: number;
  /** Days Payable Outstanding (AP payment period in days) */
  dpo: number;
  /** Annual bad-debt allowance provision as % of revenue (non-cash charge added to Allowance) */
  badDebtRate?: number;
  /** Number of simulation periods (default 5) */
  periods?: number;
  /**
   * If true, on the final period working capital unwinds completely to zero (AR=0, Inv=0, AP=0),
   * proving the exact cumulative identity: sum(CFO) === sum(NI) + sum(D&A) when sum(DeltaNWC) === 0.
   */
  unwindFinalPeriod?: boolean;
}

export interface AccrualCashPeriodPoint {
  period: number;
  revenue: number;
  cogs: number;
  grossProfit: number;
  cashOpex: number;
  da: number;
  badDebtExpense: number;
  ebit: number;
  taxes: number;
  netIncome: number;
  grossAr: number;
  allowance: number;
  netAr: number;
  inventory: number;
  ap: number;
  nwc: number;
  deltaNwc: number;
  cfo: number;
  fcf: number;
  cfoToNi: number;
  niMinusCfo: number;
}

export interface AccrualVsCashResult {
  ccc: number;
  periods: AccrualCashPeriodPoint[];
  cumulative: {
    revenue: number;
    netIncome: number;
    da: number;
    deltaNwc: number;
    cfo: number;
    capex: number;
    fcf: number;
    cfoToNi: number;
    niMinusCfo: number;
    /** Identity check: |sumCfo - (sumNi + sumDa - sumDeltaNwc)| */
    identityError: number;
  };
}

const EPS = 1e-9;

/**
 * Computes Cash Conversion Cycle: CCC = DSO + DIO - DPO [OPF, p.573-577].
 * Epistemic tag: [会计/数学恒等式与央行硬机制].
 */
export function computeCashConversionCycle(dso: number, dio: number, dpo: number): number {
  if (!Number.isFinite(dso) || dso < 0) throw new RangeError('dso must be >= 0');
  if (!Number.isFinite(dio) || dio < 0) throw new RangeError('dio must be >= 0');
  if (!Number.isFinite(dpo) || dpo < 0) throw new RangeError('dpo must be >= 0');
  return dso + dio - dpo;
}

/**
 * Computes annualized implicit interest cost of skipping an early-payment trade credit discount.
 * Formula: (discountPct / (1 - discountPct)) * (daysInYear / (creditDays - discountDays)) [OPF, p.578-579].
 * OpenStax Finance uses the standard 360-day commercial banking year:
 *   2/10, net 30 => (0.02/0.98) * (360/20) = 36.7347%.
 */
export function computeTradeCreditAnnualCost(
  discountPct: number,
  discountDays: number,
  creditDays: number,
  daysInYear = 360,
): number {
  if (discountPct < 0 || discountPct >= 1) {
    throw new RangeError('discountPct must be in [0, 1)');
  }
  if (creditDays <= discountDays || discountDays < 0) {
    throw new RangeError('creditDays must be strictly greater than discountDays >= 0');
  }
  if (!Number.isFinite(daysInYear) || daysInYear <= 0) {
    throw new RangeError('daysInYear must be > 0');
  }
  return (discountPct / (1 - discountPct)) * (daysInYear / (creditDays - discountDays));
}

/**
 * Simulates multi-period Accrual Net Income vs Operating Cash Flow (CFO) driven by
 * revenue growth and working capital days (DSO, DIO, DPO).
 *
 * Strictly satisfies:
 *   CFO_t = NetIncome_t + DA_t - DeltaNWC_t
 * and when starting NWC = 0 and final period unwinds NWC -> 0:
 *   sum(DeltaNWC) === 0  ==>  sum(CFO) === sum(NetIncome) + sum(D&A)
 *   and if sum(CapEx) === sum(D&A)  ==>  sum(FCF) === sum(NetIncome)
 */
export function simulateAccrualVsCash(input: AccrualVsCashInput): AccrualVsCashResult {
  const numPeriods = input.periods ?? 5;
  const badDebtRate = input.badDebtRate ?? 0;
  const unwind = input.unwindFinalPeriod ?? false;

  if (!Number.isFinite(input.initialRevenue) || input.initialRevenue < 0) {
    throw new RangeError('initialRevenue must be >= 0');
  }
  if (!Number.isFinite(input.annualGrowthRate) || input.annualGrowthRate <= -1) {
    throw new RangeError('annualGrowthRate must be > -1');
  }
  if (input.grossMargin < 0 || input.grossMargin > 1) {
    throw new RangeError('grossMargin must be in [0, 1]');
  }
  if (input.taxRate < 0 || input.taxRate > 1) {
    throw new RangeError('taxRate must be in [0, 1]');
  }
  if (numPeriods < 1 || !Number.isInteger(numPeriods)) {
    throw new RangeError('periods must be a positive integer');
  }

  const ccc = computeCashConversionCycle(input.dso, input.dio, input.dpo);
  const periods: AccrualCashPeriodPoint[] = [];

  let prevNwc = 0;
  let cumAllowance = 0;

  let sumRevenue = 0;
  let sumNi = 0;
  let sumDa = 0;
  let sumDeltaNwc = 0;
  let sumCfo = 0;
  let sumCapex = 0;
  let sumFcf = 0;

  for (let t = 1; t <= numPeriods; t++) {
    const isFinalUnwind = unwind && t === numPeriods;
    const revenue = isFinalUnwind
      ? 0
      : input.initialRevenue * Math.pow(1 + input.annualGrowthRate, t - 1);
    const cogs = revenue * (1 - input.grossMargin);
    const grossProfit = revenue - cogs;
    const cashOpex = revenue * input.cashOpexRatio;
    const da = isFinalUnwind ? 0 : input.annualDa;
    const badDebtExpense = revenue * badDebtRate;
    const ebit = grossProfit - cashOpex - da - badDebtExpense;
    const taxes = ebit > 0 ? ebit * input.taxRate : 0;
    const netIncome = ebit - taxes;

    let grossAr = (revenue * input.dso) / 365;
    let inventory = (cogs * input.dio) / 365;
    let ap = (cogs * input.dpo) / 365;

    if (isFinalUnwind) {
      grossAr = 0;
      cumAllowance = 0;
      inventory = 0;
      ap = 0;
    } else {
      cumAllowance += badDebtExpense;
    }

    const netAr = grossAr - cumAllowance;
    const nwc = netAr + inventory - ap;
    const deltaNwc = nwc - prevNwc;
    const cfo = netIncome + da - deltaNwc;
    const periodCapex = isFinalUnwind ? 0 : input.annualCapex;
    const fcf = cfo - periodCapex;
    const cfoToNi = Math.abs(netIncome) > EPS ? cfo / netIncome : 0;
    const niMinusCfo = netIncome - cfo;

    periods.push({
      period: t,
      revenue,
      cogs,
      grossProfit,
      cashOpex,
      da,
      badDebtExpense,
      ebit,
      taxes,
      netIncome,
      grossAr,
      allowance: cumAllowance,
      netAr,
      inventory,
      ap,
      nwc,
      deltaNwc,
      cfo,
      fcf,
      cfoToNi,
      niMinusCfo,
    });

    prevNwc = nwc;
    sumRevenue += revenue;
    sumNi += netIncome;
    sumDa += da;
    sumDeltaNwc += deltaNwc;
    sumCfo += cfo;
    sumCapex += periodCapex;
    sumFcf += fcf;
  }

  const identityError = Math.abs(sumCfo - (sumNi + sumDa - sumDeltaNwc));

  return {
    ccc,
    periods,
    cumulative: {
      revenue: sumRevenue,
      netIncome: sumNi,
      da: sumDa,
      deltaNwc: sumDeltaNwc,
      cfo: sumCfo,
      capex: sumCapex,
      fcf: sumFcf,
      cfoToNi: Math.abs(sumNi) > EPS ? sumCfo / sumNi : 0,
      niMinusCfo: sumNi - sumCfo,
      identityError,
    },
  };
}

/**
 * Verified textbook benchmarks from OpenStax Accounting & Finance:
 * - Clear Lake monthly budget paradox [OPF, p.546-556]
 * - Furniture Direct 3 bad-debt allowance methods [OFA, p.570-571]
 */
export const CLEAR_LAKE_CASH_BUDGET_BENCHMARK = {
  fullYearExpectedNetIncome: 47653,
  marchCashDeficit: -13000,
  arDays: 90,
  apDays: 30,
  recessionSalesRatio: 0.6,
  recessionNetIncome: 16391,
  citation: '[OPF, p.546-556]',
} as const;

export const FURNITURE_DIRECT_BAD_DEBT_BENCHMARK = {
  incomeStatementPctOfSales: 67500,
  balanceSheetPctOfAr: 59600,
  balanceSheetAging: 58250,
  citation: '[OFA, p.570-571]',
} as const;

/**
 * Default Lesson 2 Challenge state: aggressive revenue growth with bloated DSO (135d) & DIO (110d)
 * where cumulative Net Income > 0 yet cumulative CFO < 0 (bleeding cash despite paper profits).
 */
export const DEFAULT_L02_CHALLENGE_INPUT: AccrualVsCashInput = {
  initialRevenue: 1000,
  annualGrowthRate: 0.3,
  grossMargin: 0.45,
  cashOpexRatio: 0.25,
  annualDa: 30,
  annualCapex: 30,
  taxRate: 0.25,
  dso: 135,
  dio: 110,
  dpo: 30,
  periods: 4,
};

export interface L02ChallengeEvaluation {
  isSolved: boolean;
  checklist: ChallengeCheckItem[];
  progressLabel: string;
  simulation: AccrualVsCashResult;
}

/**
 * Evaluator for Lesson 2 Challenge (`ch-02-fix-cash-divergence`).
 * Goal: Starting from an aggressive-growth baseline where NI > 0 yet CFO < 0,
 * tighten credit terms (DSO) and inventory turnover (DIO) so cumulative CFO / NI >= 0.85
 * and final-year CFO > 0 without slashing revenue growth below 5% (not killing growth to zero).
 */
export function evaluateL02CashDivergenceChallenge(
  input: AccrualVsCashInput,
): L02ChallengeEvaluation {
  const sim = simulateAccrualVsCash(input);
  const cumNi = sim.cumulative.netIncome;
  const cumCfo = sim.cumulative.cfo;
  const finalCfo = sim.periods[sim.periods.length - 1].cfo;
  const ratio = sim.cumulative.cfoToNi;

  const positiveNi = cumNi > 0;
  const positiveCfo = cumCfo > 0 && finalCfo > 0;
  const cashConversionMet = ratio >= 0.85;
  const growthPreserved = input.annualGrowthRate >= 0.05;

  const isSolved = positiveNi && positiveCfo && cashConversionMet && growthPreserved;

  return {
    isSolved,
    checklist: [
      { label: '保持健康增长（年营收增速 ≥ 5%，不靠躺平零增长凑现金）', met: growthPreserved },
      { label: '累计净利润 > 0 且期末经营现金流 CFO > 0', met: positiveNi && positiveCfo },
      { label: '现金含金量达标（累计 CFO / 净利润 ≥ 0.85）', met: cashConversionMet },
    ],
    progressLabel: `CCC ${Math.round(sim.ccc)} 天 | 累计 CFO/NI = ${ratio.toFixed(2)}x | 末期 CFO = ${Math.round(finalCfo)}`,
    simulation: sim,
  };
}
