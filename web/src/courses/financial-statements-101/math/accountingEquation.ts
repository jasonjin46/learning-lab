/**
 * Lesson 1 Math Engine: Accounting Equation & Three-Statement Linkage (Virtual Milk-Tea Shop)
 *
 * Primary-source anchoring:
 * - [OFA, p.108-135, 195-210, 267-284] Assets = Liabilities + Equity; double-entry debits/credits;
 *   permanent vs temporary accounts; closing process linking Income Statement -> Retained Earnings.
 * - [OPF, p.142-160] Income Statement waterfall, Classified Balance Sheet & Statement of Cash Flows.
 * - [SEC-BG, L25-120] Four core SEC financial statements.
 *
 * Epistemic tag: [会计/数学恒等式与央行硬机制]
 */

import type { ChallengeCheckItem } from '../../../shell/types';

export type MilkTeaActionType =
  | 'raise_capital'
  | 'borrow_loan'
  | 'buy_equipment'
  | 'buy_inventory_cash'
  | 'buy_inventory_credit'
  | 'sell_drinks_cash'
  | 'sell_drinks_credit'
  | 'collect_ar'
  | 'pay_ap'
  | 'pay_rent_wages'
  | 'record_depreciation'
  | 'pay_interest'
  | 'repay_loan'
  | 'pay_dividend';

export interface MilkTeaTransactionInput {
  id: string;
  label: string;
  type: MilkTeaActionType;
  /** Primary dollar/RMB amount (for sales: revenue amount) */
  amount: number;
  /** Cost of goods sold for drink sales (must be >= 0 and <= inventory when selling) */
  cogs?: number;
}

export interface BalanceSheetSnapshot {
  cash: number;
  ar: number;
  inventory: number;
  equipmentGross: number;
  accumDep: number;
  equipmentNet: number;
  totalAssets: number;
  ap: number;
  debt: number;
  totalLiabilities: number;
  paidInCapital: number;
  beginningRetainedEarnings: number;
  endingRetainedEarnings: number;
  totalEquity: number;
  balanceDiff: number;
  isBalanced: boolean;
}

export interface IncomeStatementSnapshot {
  revenue: number;
  cogs: number;
  grossProfit: number;
  opex: number;
  depreciationExpense: number;
  operatingIncome: number;
  interestExpense: number;
  netIncome: number;
}

export interface CashFlowSnapshot {
  beginningCash: number;
  cfo: number;
  cfi: number;
  cff: number;
  netCashFlow: number;
  endingCash: number;
  cashReconciles: boolean;
}

export interface MilkTeaStepSnapshot {
  stepIndex: number;
  transaction: MilkTeaTransactionInput | null;
  debitSummary: string;
  creditSummary: string;
  balanceSheet: BalanceSheetSnapshot;
  incomeStatement: IncomeStatementSnapshot;
  cashFlow: CashFlowSnapshot;
  equityReconciles: boolean;
}

export interface MilkTeaSimulationResult {
  steps: MilkTeaStepSnapshot[];
  final: MilkTeaStepSnapshot;
  allStepsBalanced: boolean;
  allCashReconciled: boolean;
  allEquityReconciled: boolean;
  minCashReached: number;
  cashWentNegative: boolean;
}

export interface MilkTeaInitialState {
  cash?: number;
  ar?: number;
  inventory?: number;
  equipmentGross?: number;
  accumDep?: number;
  ap?: number;
  debt?: number;
  paidInCapital?: number;
  retainedEarnings?: number;
}

const EPS = 1e-9;

/**
 * Simulates a step-by-step double-entry milk-tea shop ledger where every transaction
 * updates Balance Sheet, Income Statement, and Cash Flow Statement simultaneously.
 * Epistemic tag: [会计/数学恒等式与央行硬机制] ([OFA, p.108-135, p.267-284]).
 */
export function simulateMilkTeaLedger(
  transactions: readonly MilkTeaTransactionInput[],
  initial: MilkTeaInitialState = {},
): MilkTeaSimulationResult {
  const begCash = initial.cash ?? 0;
  const begAr = initial.ar ?? 0;
  const begInv = initial.inventory ?? 0;
  const begEquip = initial.equipmentGross ?? 0;
  const begAccumDep = initial.accumDep ?? 0;
  const begAp = initial.ap ?? 0;
  const begDebt = initial.debt ?? 0;
  const begPaidIn = initial.paidInCapital ?? 0;
  const begRe = initial.retainedEarnings ?? 0;

  let cash = begCash;
  let ar = begAr;
  let inventory = begInv;
  let equipmentGross = begEquip;
  let accumDep = begAccumDep;
  let ap = begAp;
  let debt = begDebt;
  let paidInCapital = begPaidIn;

  let revenue = 0;
  let cogs = 0;
  let opex = 0;
  let depreciationExpense = 0;
  let interestExpense = 0;
  let dividends = 0;

  let cfo = 0;
  let cfi = 0;
  let cff = 0;

  const begEquity = begPaidIn + begRe;

  const buildSnapshot = (
    stepIndex: number,
    tx: MilkTeaTransactionInput | null,
    debitSummary: string,
    creditSummary: string,
  ): MilkTeaStepSnapshot => {
    const grossProfit = revenue - cogs;
    const operatingIncome = grossProfit - opex - depreciationExpense;
    const netIncome = operatingIncome - interestExpense;
    const endingRetainedEarnings = begRe + netIncome - dividends;

    const equipmentNet = equipmentGross - accumDep;
    const totalAssets = cash + ar + inventory + equipmentNet;
    const totalLiabilities = ap + debt;
    const totalEquity = paidInCapital + endingRetainedEarnings;
    const balanceDiff = totalAssets - (totalLiabilities + totalEquity);
    const isBalanced = Math.abs(balanceDiff) < EPS;

    const netCashFlow = cfo + cfi + cff;
    const cashReconciles = Math.abs(cash - (begCash + netCashFlow)) < EPS;

    const capitalAdded = paidInCapital - begPaidIn;
    const expectedEquity = begEquity + capitalAdded + netIncome - dividends;
    const equityReconciles = Math.abs(totalEquity - expectedEquity) < EPS;

    return {
      stepIndex,
      transaction: tx,
      debitSummary,
      creditSummary,
      balanceSheet: {
        cash,
        ar,
        inventory,
        equipmentGross,
        accumDep,
        equipmentNet,
        totalAssets,
        ap,
        debt,
        totalLiabilities,
        paidInCapital,
        beginningRetainedEarnings: begRe,
        endingRetainedEarnings,
        totalEquity,
        balanceDiff,
        isBalanced,
      },
      incomeStatement: {
        revenue,
        cogs,
        grossProfit,
        opex,
        depreciationExpense,
        operatingIncome,
        interestExpense,
        netIncome,
      },
      cashFlow: {
        beginningCash: begCash,
        cfo,
        cfi,
        cff,
        netCashFlow,
        endingCash: cash,
        cashReconciles,
      },
      equityReconciles,
    };
  };

  const steps: MilkTeaStepSnapshot[] = [
    buildSnapshot(0, null, '期初余额', '期初资产 = 期初负债 + 期初权益'),
  ];

  for (let i = 0; i < transactions.length; i++) {
    const tx = transactions[i];
    if (!Number.isFinite(tx.amount) || tx.amount < 0) {
      throw new RangeError(`Transaction ${tx.id} amount must be finite and >= 0`);
    }
    const amt = tx.amount;
    const txCogs = tx.cogs ?? 0;
    if (!Number.isFinite(txCogs) || txCogs < 0) {
      throw new RangeError(`Transaction ${tx.id} cogs must be finite and >= 0`);
    }

    let debitSummary = '';
    let creditSummary = '';

    switch (tx.type) {
      case 'raise_capital':
        cash += amt;
        paidInCapital += amt;
        cff += amt;
        debitSummary = `借 Cash +${amt}`;
        creditSummary = `贷 Paid-in Capital +${amt}`;
        break;
      case 'borrow_loan':
        cash += amt;
        debt += amt;
        cff += amt;
        debitSummary = `借 Cash +${amt}`;
        creditSummary = `贷 Notes Payable +${amt}`;
        break;
      case 'buy_equipment':
        equipmentGross += amt;
        cash -= amt;
        cfi -= amt;
        debitSummary = `借 Equipment +${amt}`;
        creditSummary = `贷 Cash -${amt}`;
        break;
      case 'buy_inventory_cash':
        inventory += amt;
        cash -= amt;
        cfo -= amt;
        debitSummary = `借 Inventory +${amt}`;
        creditSummary = `贷 Cash -${amt}`;
        break;
      case 'buy_inventory_credit':
        inventory += amt;
        ap += amt;
        debitSummary = `借 Inventory +${amt}`;
        creditSummary = `贷 Accounts Payable +${amt}`;
        break;
      case 'sell_drinks_cash':
        cash += amt;
        revenue += amt;
        cfo += amt;
        inventory -= txCogs;
        cogs += txCogs;
        debitSummary = `借 Cash +${amt} / COGS +${txCogs}`;
        creditSummary = `贷 Revenue +${amt} / Inventory -${txCogs}`;
        break;
      case 'sell_drinks_credit':
        ar += amt;
        revenue += amt;
        inventory -= txCogs;
        cogs += txCogs;
        debitSummary = `借 Accounts Receivable +${amt} / COGS +${txCogs}`;
        creditSummary = `贷 Revenue +${amt} / Inventory -${txCogs}`;
        break;
      case 'collect_ar':
        cash += amt;
        ar -= amt;
        cfo += amt;
        debitSummary = `借 Cash +${amt}`;
        creditSummary = `贷 Accounts Receivable -${amt}`;
        break;
      case 'pay_ap':
        ap -= amt;
        cash -= amt;
        cfo -= amt;
        debitSummary = `借 Accounts Payable -${amt}`;
        creditSummary = `贷 Cash -${amt}`;
        break;
      case 'pay_rent_wages':
        opex += amt;
        cash -= amt;
        cfo -= amt;
        debitSummary = `借 Operating Expenses +${amt}`;
        creditSummary = `贷 Cash -${amt}`;
        break;
      case 'record_depreciation':
        depreciationExpense += amt;
        accumDep += amt;
        debitSummary = `借 Depreciation Expense +${amt}`;
        creditSummary = `贷 Accumulated Depreciation +${amt}`;
        break;
      case 'pay_interest':
        interestExpense += amt;
        cash -= amt;
        cfo -= amt;
        debitSummary = `借 Interest Expense +${amt}`;
        creditSummary = `贷 Cash -${amt}`;
        break;
      case 'repay_loan':
        debt -= amt;
        cash -= amt;
        cff -= amt;
        debitSummary = `借 Notes Payable -${amt}`;
        creditSummary = `贷 Cash -${amt}`;
        break;
      case 'pay_dividend':
        dividends += amt;
        cash -= amt;
        cff -= amt;
        debitSummary = `借 Retained Earnings (Dividends) -${amt}`;
        creditSummary = `贷 Cash -${amt}`;
        break;
    }

    steps.push(buildSnapshot(i + 1, tx, debitSummary, creditSummary));
  }

  const final = steps[steps.length - 1];
  const minCashReached = Math.min(...steps.map((s) => s.balanceSheet.cash));

  return {
    steps,
    final,
    allStepsBalanced: steps.every((s) => s.balanceSheet.isBalanced),
    allCashReconciled: steps.every((s) => s.cashFlow.cashReconciles),
    allEquityReconciled: steps.every((s) => s.equityReconciles),
    minCashReached,
    cashWentNegative: minCashReached < -EPS,
  };
}

/**
 * Default "Profitable-on-Paper, Cash-Crunch Mid-Run" milk-tea shop scenario.
 * Shows how buying heavy equipment + selling on credit can push cash below 0 even when NI > 0.
 */
export const DEFAULT_MILK_TEA_CRUNCH_ACTIONS: readonly MilkTeaTransactionInput[] = [
  { id: 't1', label: '股东出资启动资金', type: 'raise_capital', amount: 30000 },
  { id: 't2', label: '全款购置萃茶机与封口设备', type: 'buy_equipment', amount: 24000 },
  { id: 't3', label: '现款采购首批茶叶奶源原料', type: 'buy_inventory_cash', amount: 10000 },
  { id: 't4', label: '企业团餐赊销奶茶（收入 ¥36,000，成本 ¥9,000）', type: 'sell_drinks_credit', amount: 36000, cogs: 9000 },
  { id: 't5', label: '支付首月门店租金与店员薪酬', type: 'pay_rent_wages', amount: 7000 },
  { id: 't6', label: '计提本月设备折旧（非现金）', type: 'record_depreciation', amount: 1000 },
];

export interface L01ChallengeEvaluation {
  isSolved: boolean;
  checklist: ChallengeCheckItem[];
  progressLabel: string;
  simulation: MilkTeaSimulationResult;
}

/**
 * Evaluator for Lesson 1 Challenge (`ch-01-milk-tea-survival`).
 * Goal: Reach cumulative Net Income >= 20,000, Ending Cash >= 10,000,
 * never let Cash drop below 0 mid-run, and preserve Assets === Liabilities + Equity at every step.
 */
export function evaluateL01MilkTeaChallenge(
  transactions: readonly MilkTeaTransactionInput[],
  initial: MilkTeaInitialState = {},
): L01ChallengeEvaluation {
  const sim = simulateMilkTeaLedger(transactions, initial);
  const netIncome = sim.final.incomeStatement.netIncome;
  const endingCash = sim.final.balanceSheet.cash;

  const profitMet = netIncome >= 20000 - EPS;
  const endingCashMet = endingCash >= 10000 - EPS;
  const noCashCrunchMet = !sim.cashWentNegative;
  const balanceMet = sim.allStepsBalanced && sim.allCashReconciled && sim.allEquityReconciled;

  const isSolved = profitMet && endingCashMet && noCashCrunchMet && balanceMet;

  return {
    isSolved,
    checklist: [
      { label: '累计净利润 ≥ ¥20,000', met: profitMet },
      { label: '期末现金余额 ≥ ¥10,000', met: endingCashMet },
      { label: '全程任何单步现金流不断裂（最低现金 ≥ ¥0）', met: noCashCrunchMet },
      { label: '每一步严格保持 资产 = 负债 + 所有者权益', met: balanceMet },
    ],
    progressLabel: `净利润 ¥${Math.round(netIncome).toLocaleString()} / 期末现金 ¥${Math.round(endingCash).toLocaleString()} / 过程最低现金 ¥${Math.round(sim.minCashReached).toLocaleString()}`,
    simulation: sim,
  };
}
