/**
 * Lesson 4 Math Engine: Balance Sheet Health, Liquidity Ratios, Goodwill Impairment & Solvency Stress Test
 *
 * Primary-source anchoring:
 * - [OFA, p.669-672] Goodwill impairment irreversibility under US GAAP (Microsoft/LinkedIn $25B/$21B goodwill).
 * - [OPF, p.176-186] Liquidity ratios (Current, Quick), Clear Lake high Current/Quick (2.0 / 1.6) vs 243-day
 *   inventory turnover trap (1.6x), Debt-to-Equity & Debt Covenant breach (0.33 -> 0.56 > 0.50 cap), TIE.
 *
 * Epistemic tag: [会计/数学恒等式与央行硬机制].
 */

import type { ChallengeCheckItem } from '../../../shell/types';

export interface BalanceSheetHealthInput {
  cash: number;
  marketableSecurities: number;
  ar: number;
  inventory: number;
  otherCurrentAssets: number;
  ppeNet: number;
  goodwill: number;
  otherLongTermAssets: number;
  shortTermDebt: number;
  ap: number;
  otherCurrentLiabilities: number;
  longTermDebt: number;
  /** Annual operating income (EBIT) before stress */
  ebit: number;
  /** Annual Depreciation & Amortization */
  da: number;
  /** Annual Cost of Goods Sold (optional; used for inventory days calculation) */
  cogs?: number;
  /** Weighted-average effective interest rate on total debt (e.g. 0.06 = 6%) */
  interestRate: number;
}

export interface BalanceSheetStressShock {
  /** Relative EBIT change (e.g. -0.25 = -25% EBIT shock) */
  ebitShockPct: number;
  /** Interest rate jump in basis points (e.g. 200 = +2.00% on total debt) */
  interestRateJumpBps: number;
  /** Goodwill impairment ratio in [0, 1] (e.g. 0.30 = 30% goodwill write-down) */
  goodwillImpairmentPct: number;
}

export interface BalanceSheetHealthMetrics {
  currentAssets: number;
  nonCurrentAssets: number;
  totalAssets: number;
  currentLiabilities: number;
  totalLiabilities: number;
  totalDebt: number;
  netDebt: number;
  equity: number;
  goodwill: number;
  ebit: number;
  ebitda: number;
  interestExpense: number;
  currentRatio: number;
  quickRatio: number;
  /** Debt-to-Equity = Total Liabilities / Equity (Infinity if equity <= 0) */
  debtToEquity: number;
  /** Financial Debt / Equity (Infinity if equity <= 0) */
  financialDebtToEquity: number;
  /** Interest Coverage = EBIT / Interest Expense */
  interestCoverage: number;
  /** Total Debt / EBITDA */
  totalDebtToEbitda: number;
  /** Goodwill / Equity (Infinity if equity <= 0) */
  goodwillToEquity: number;
  /** Inventory days = (inventory / cogs) * 365 if cogs > 0 */
  inventoryDays: number | null;
  isInsolvent: boolean;
  isCoverageRedline: boolean;
  balanceDiff: number;
}

export interface BalanceSheetStressResult {
  baseline: BalanceSheetHealthMetrics;
  stressed: BalanceSheetHealthMetrics;
  goodwillWriteDown: number;
  /** Verifies |deltaAssets - deltaEquity| < 1e-9 */
  writeDownConservationError: number;
  /** Equity loss percentage caused by goodwill impairment */
  equityDrawdownPct: number;
}

export interface BalanceSheetRestructuringAction {
  /** Fresh equity cash injection raised before stress (increases Cash and Equity 1:1) */
  equityCashInjection: number;
  /** Amount of short-term debt refinanced into long-term debt (capped at shortTermDebt) */
  refinanceShortToLong: number;
  /** Amount of excess/new debt retired using existing/injected cash (capped at cash and totalDebt) */
  payDownDebtWithCash: number;
}

const EPS = 1e-9;

function computeMetrics(
  input: BalanceSheetHealthInput,
  ebitOverride?: number,
  interestRateOverride?: number,
  goodwillOverride?: number,
): BalanceSheetHealthMetrics {
  const cash = input.cash;
  const mkt = input.marketableSecurities;
  const ar = input.ar;
  const inv = input.inventory;
  const oca = input.otherCurrentAssets;
  const goodwill = goodwillOverride ?? input.goodwill;

  const currentAssets = cash + mkt + ar + inv + oca;
  const nonCurrentAssets = input.ppeNet + goodwill + input.otherLongTermAssets;
  const totalAssets = currentAssets + nonCurrentAssets;

  const currentLiabilities = input.shortTermDebt + input.ap + input.otherCurrentLiabilities;
  const totalLiabilities = currentLiabilities + input.longTermDebt;
  const totalDebt = input.shortTermDebt + input.longTermDebt;
  const netDebt = totalDebt - (cash + mkt);
  const equity = totalAssets - totalLiabilities;

  const ebit = ebitOverride ?? input.ebit;
  const ebitda = ebit + input.da;
  const rate = interestRateOverride ?? input.interestRate;
  const interestExpense = totalDebt * rate;

  const currentRatio = currentLiabilities > EPS ? currentAssets / currentLiabilities : Infinity;
  const quickRatio = currentLiabilities > EPS ? (cash + mkt + ar) / currentLiabilities : Infinity;
  const debtToEquity = equity > EPS ? totalLiabilities / equity : Infinity;
  const financialDebtToEquity = equity > EPS ? totalDebt / equity : Infinity;
  const interestCoverage = interestExpense > EPS ? ebit / interestExpense : Infinity;
  const totalDebtToEbitda = ebitda > EPS ? totalDebt / ebitda : Infinity;
  const goodwillToEquity = equity > EPS ? goodwill / equity : Infinity;
  const inventoryDays = input.cogs && input.cogs > EPS ? (inv / input.cogs) * 365 : null;

  return {
    currentAssets,
    nonCurrentAssets,
    totalAssets,
    currentLiabilities,
    totalLiabilities,
    totalDebt,
    netDebt,
    equity,
    goodwill,
    ebit,
    ebitda,
    interestExpense,
    currentRatio,
    quickRatio,
    debtToEquity,
    financialDebtToEquity,
    interestCoverage,
    totalDebtToEbitda,
    goodwillToEquity,
    inventoryDays,
    isInsolvent: equity <= EPS,
    isCoverageRedline: interestCoverage < 1.5,
    balanceDiff: totalAssets - (totalLiabilities + equity),
  };
}

/**
 * Evaluates Balance Sheet liquidity & solvency before and after EBIT, interest rate,
 * and goodwill impairment stress shocks.
 * Invariant: goodwill write-down reduces Assets and Equity 1:1 (Assets === Liabilities + Equity preserved).
 */
export function runBalanceSheetStressTest(
  input: BalanceSheetHealthInput,
  shock: BalanceSheetStressShock,
): BalanceSheetStressResult {
  if (shock.goodwillImpairmentPct < 0 || shock.goodwillImpairmentPct > 1) {
    throw new RangeError('goodwillImpairmentPct must be in [0, 1]');
  }
  if (shock.ebitShockPct <= -1) {
    throw new RangeError('ebitShockPct must be > -1');
  }
  if (input.interestRate < 0) {
    throw new RangeError('interestRate must be >= 0');
  }

  const baseline = computeMetrics(input);
  const goodwillWriteDown = input.goodwill * shock.goodwillImpairmentPct;
  const stressedGoodwill = input.goodwill - goodwillWriteDown;
  const stressedEbit = input.ebit * (1 + shock.ebitShockPct);
  const stressedRate = Math.max(0, input.interestRate + shock.interestRateJumpBps / 10000);

  const stressed = computeMetrics(input, stressedEbit, stressedRate, stressedGoodwill);

  const deltaAssets = baseline.totalAssets - stressed.totalAssets;
  const deltaEquity = baseline.equity - stressed.equity;
  const writeDownConservationError = Math.abs(deltaAssets - deltaEquity);
  const equityDrawdownPct = baseline.equity > EPS ? deltaEquity / baseline.equity : 1;

  return {
    baseline,
    stressed,
    goodwillWriteDown,
    writeDownConservationError,
    equityDrawdownPct,
  };
}

/**
 * Applies balance-sheet restructuring actions (equity cash raise, short->long debt refi, debt paydown)
 * while strictly conserving Assets = Liabilities + Equity.
 */
export function applyBalanceSheetRestructuring(
  base: BalanceSheetHealthInput,
  action: BalanceSheetRestructuringAction,
): BalanceSheetHealthInput {
  if (
    action.equityCashInjection < 0 ||
    action.refinanceShortToLong < 0 ||
    action.payDownDebtWithCash < 0
  ) {
    throw new RangeError('Restructuring amounts must be >= 0');
  }

  let cash = base.cash + action.equityCashInjection;
  const refi = Math.min(action.refinanceShortToLong, base.shortTermDebt);
  let shortTermDebt = base.shortTermDebt - refi;
  let longTermDebt = base.longTermDebt + refi;

  const payDown = Math.min(action.payDownDebtWithCash, cash, shortTermDebt + longTermDebt);
  cash -= payDown;
  // Retire short-term debt first, then long-term debt
  const stPaid = Math.min(payDown, shortTermDebt);
  shortTermDebt -= stPaid;
  longTermDebt -= payDown - stPaid;

  return {
    ...base,
    cash,
    shortTermDebt,
    longTermDebt,
  };
}

/**
 * Checks whether taking incremental debt breaches a Debt-to-Equity covenant cap [OPF, p.182-184].
 */
export function checkDebtCovenant(
  totalLiabilities: number,
  equity: number,
  incrementalDebt: number,
  covenantMaxDe: number,
): { newDebtToEquity: number; isBreached: boolean } {
  if (equity <= EPS) return { newDebtToEquity: Infinity, isBreached: true };
  const newDebtToEquity = (totalLiabilities + incrementalDebt) / equity;
  return {
    newDebtToEquity,
    isBreached: newDebtToEquity > covenantMaxDe + EPS,
  };
}

/**
 * Clear Lake liquidity vs efficiency paradox benchmark [OPF, p.177-186]:
 * Current Ratio = 2.0, Quick Ratio = 1.6, yet ending inventory ($40k) vs COGS ($60k) = 243.3 days!
 */
export const CLEAR_LAKE_BALANCE_SHEET_BENCHMARK = {
  endingInventory: 40000,
  cogs: 60000,
  currentRatio: 2.0,
  quickRatio: 1.6,
  inventoryTurnover: 1.6,
  reportedInventoryDays: 243,
  exactEndingInventoryDays: (40000 / 60000) * 365,
  tie: 21.5,
  citation: '[OPF, p.177-186]',
} as const;

/**
 * Default Lesson 4 Challenge baseline: Over-leveraged, goodwill-heavy retailer
 * that breaks under -25% EBIT shock + 30% goodwill write-down + +150bps rate jump.
 */
export const DEFAULT_L04_STRESSED_COMPANY: BalanceSheetHealthInput = {
  cash: 40,
  marketableSecurities: 10,
  ar: 70,
  inventory: 120,
  otherCurrentAssets: 10,
  ppeNet: 180,
  goodwill: 450,
  otherLongTermAssets: 20,
  shortTermDebt: 240,
  ap: 60,
  otherCurrentLiabilities: 20,
  longTermDebt: 390,
  ebit: 100,
  da: 30,
  cogs: 400,
  interestRate: 0.065,
};

export const MANDATORY_L04_SHOCK: BalanceSheetStressShock = {
  ebitShockPct: -0.25,
  interestRateJumpBps: 150,
  goodwillImpairmentPct: 0.3,
};

export interface L04ChallengeEvaluation {
  isSolved: boolean;
  checklist: ChallengeCheckItem[];
  progressLabel: string;
  stressResult: BalanceSheetStressResult;
}

/**
 * Evaluator for Lesson 4 Challenge (`ch-04-survive-liquidity-crunch`).
 * Forces at least the mandatory stress scenario (-25% EBIT, +150 bps rate, 30% goodwill impairment)
 * so learners cannot cheat by zeroing out the shock.
 */
export function evaluateL04LiquidityCrunchChallenge(
  action: BalanceSheetRestructuringAction,
  shock: BalanceSheetStressShock = MANDATORY_L04_SHOCK,
  base: BalanceSheetHealthInput = DEFAULT_L04_STRESSED_COMPANY,
): L04ChallengeEvaluation {
  const restructured = applyBalanceSheetRestructuring(base, action);
  const stressResult = runBalanceSheetStressTest(restructured, shock);
  const s = stressResult.stressed;

  const shockEnforced =
    shock.ebitShockPct <= -0.25 + EPS &&
    shock.goodwillImpairmentPct >= 0.3 - EPS &&
    shock.interestRateJumpBps >= 150 - EPS;

  const quickMet = s.quickRatio >= 1.0;
  const coverageMet = s.interestCoverage >= 2.0;
  const equityMet = s.equity > 0;
  const leverageMet = s.totalDebtToEbitda <= 4.0;

  const isSolved = shockEnforced && quickMet && coverageMet && equityMet && leverageMet;

  return {
    isSolved,
    checklist: [
      { label: '保持全额压力测试（EBIT -25%、商誉减值 30%、利率 +150bp 不作弊）', met: shockEnforced },
      { label: '抗压后速动比率 Quick Ratio ≥ 1.0x', met: quickMet },
      { label: '抗压后利息保障倍数 TIE ≥ 2.0x', met: coverageMet },
      { label: '抗压后总债务 / EBITDA ≤ 4.0x 且股东权益 > 0', met: leverageMet && equityMet },
    ],
    progressLabel: `抗压后 Quick=${s.quickRatio.toFixed(2)}x | TIE=${s.interestCoverage.toFixed(2)}x | Debt/EBITDA=${Number.isFinite(s.totalDebtToEbitda) ? s.totalDebtToEbitda.toFixed(2) : '∞'}x | Equity=${Math.round(s.equity)}`,
    stressResult,
  };
}
