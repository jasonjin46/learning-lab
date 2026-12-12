import { describe, expect, it } from 'vitest';
import {
  DEFAULT_MILK_TEA_CRUNCH_ACTIONS,
  evaluateL01MilkTeaChallenge,
  simulateMilkTeaLedger,
  type MilkTeaTransactionInput,
} from '../accountingEquation';
import {
  CLEAR_LAKE_CASH_BUDGET_BENCHMARK,
  computeCashConversionCycle,
  computeTradeCreditAnnualCost,
  DEFAULT_L02_CHALLENGE_INPUT,
  evaluateL02CashDivergenceChallenge,
  FURNITURE_DIRECT_BAD_DEBT_BENCHMARK,
  simulateAccrualVsCash,
} from '../accrualVsCash';
import {
  analyzeIncomeStatement,
  CLEAR_LAKE_INCOME_BENCHMARK,
  DISTORTED_PNL_PROFILES,
  evaluateL03StripFluffChallenge,
  INCOME_STATEMENT_PRESETS,
} from '../incomeStatement';
import {
  applyBalanceSheetRestructuring,
  checkDebtCovenant,
  CLEAR_LAKE_BALANCE_SHEET_BENCHMARK,
  DEFAULT_L04_STRESSED_COMPANY,
  evaluateL04LiquidityCrunchChallenge,
  MANDATORY_L04_SHOCK,
  runBalanceSheetStressTest,
} from '../balanceSheetHealth';
import {
  classifyCashFlowLifecycle,
  CLEAR_LAKE_FCF_BENCHMARK,
  computeCashFlowAndFcf,
  computeIas7FcfShift,
  DEFAULT_L05_FAKE_CASH_COW,
  evaluateL05FakeCashCowChallenge,
  IAS7_WORLD_WIDE_CO_CASE,
  LEHMAN_2007_WARNING_CASE,
  LIFECYCLE_PATTERNS,
} from '../cashFlowFcf';

describe('Module 1: accountingEquation.ts (Double-Entry Milk-Tea Ledger)', () => {
  it('maintains Assets === Liabilities + Equity, cash reconciliation, and equity reconciliation at every step', () => {
    const txs: MilkTeaTransactionInput[] = [
      { id: '1', label: 'Capital', type: 'raise_capital', amount: 50000 },
      { id: '2', label: 'Loan', type: 'borrow_loan', amount: 20000 },
      { id: '3', label: 'Equipment', type: 'buy_equipment', amount: 18000 },
      { id: '4', label: 'Inv Credit', type: 'buy_inventory_credit', amount: 12000 },
      { id: '5', label: 'Sell Cash', type: 'sell_drinks_cash', amount: 28000, cogs: 7000 },
      { id: '6', label: 'Sell Credit', type: 'sell_drinks_credit', amount: 16000, cogs: 4000 },
      { id: '7', label: 'Collect AR', type: 'collect_ar', amount: 10000 },
      { id: '8', label: 'Pay AP', type: 'pay_ap', amount: 6000 },
      { id: '9', label: 'Rent & Wages', type: 'pay_rent_wages', amount: 8000 },
      { id: '10', label: 'Dep', type: 'record_depreciation', amount: 1500 },
      { id: '11', label: 'Interest', type: 'pay_interest', amount: 500 },
      { id: '12', label: 'Repay Loan', type: 'repay_loan', amount: 5000 },
      { id: '13', label: 'Dividend', type: 'pay_dividend', amount: 2000 },
    ];

    const sim = simulateMilkTeaLedger(txs);
    expect(sim.allStepsBalanced).toBe(true);
    expect(sim.allCashReconciled).toBe(true);
    expect(sim.allEquityReconciled).toBe(true);
    for (const step of sim.steps) {
      expect(Math.abs(step.balanceSheet.balanceDiff)).toBeLessThan(1e-9);
    }
    // NI = 28000 + 16000 - 11000 - 8000 - 1500 - 500 = 23000
    expect(sim.final.incomeStatement.netIncome).toBe(23000);
    // Ending Equity = 50000 + 23000 - 2000 = 71000
    expect(sim.final.balanceSheet.totalEquity).toBe(71000);
    expect(sim.cashWentNegative).toBe(false);
  });

  it('reproduces profitable-on-paper startup running out of cash mid-run (L01 default challenge fails)', () => {
    const evalDefault = evaluateL01MilkTeaChallenge(DEFAULT_MILK_TEA_CRUNCH_ACTIONS);
    expect(evalDefault.simulation.allStepsBalanced).toBe(true);
    // Net income = 36000 - 9000 - 7000 - 1000 = 19000 (< 20000) and cash = 30000 - 24000 - 10000 - 7000 = -11000
    expect(evalDefault.simulation.final.incomeStatement.netIncome).toBe(19000);
    expect(evalDefault.simulation.cashWentNegative).toBe(true);
    expect(evalDefault.isSolved).toBe(false);
  });

  it('solves L01 challenge when financing, cash sales, and credit discipline avoid cash crunch', () => {
    const solvedActions: MilkTeaTransactionInput[] = [
      { id: '1', label: 'Raise Capital', type: 'raise_capital', amount: 35000 },
      { id: '2', label: 'Equipment', type: 'buy_equipment', amount: 18000 },
      { id: '3', label: 'Buy Inv on Credit', type: 'buy_inventory_credit', amount: 12000 },
      { id: '4', label: 'Sell Cash', type: 'sell_drinks_cash', amount: 40000, cogs: 10000 },
      { id: '5', label: 'Pay AP', type: 'pay_ap', amount: 12000 },
      { id: '6', label: 'Pay OpEx', type: 'pay_rent_wages', amount: 7000 },
      { id: '7', label: 'Depreciation', type: 'record_depreciation', amount: 1000 },
    ];
    const res = evaluateL01MilkTeaChallenge(solvedActions);
    expect(res.simulation.final.incomeStatement.netIncome).toBe(22000);
    expect(res.simulation.final.balanceSheet.cash).toBe(38000);
    expect(res.simulation.minCashReached).toBeGreaterThanOrEqual(0);
    const minAfterFunding = Math.min(...res.simulation.steps.slice(1).map((s) => s.balanceSheet.cash));
    expect(minAfterFunding).toBeGreaterThanOrEqual(17000);
    expect(res.isSolved).toBe(true);
  });
});

describe('Module 2: accrualVsCash.ts (CCC, Accrual-Cash Divergence & Unwind Identity)', () => {
  it('computes CCC and exact 2/10 net 30 annualized trade credit cost (36.73%)', () => {
    expect(computeCashConversionCycle(45, 60, 30)).toBe(75);
    const cost = computeTradeCreditAnnualCost(0.02, 10, 30);
    expect(cost).toBeCloseTo(0.3673469, 5);
    expect(CLEAR_LAKE_CASH_BUDGET_BENCHMARK.fullYearExpectedNetIncome).toBe(47653);
    expect(CLEAR_LAKE_CASH_BUDGET_BENCHMARK.marchCashDeficit).toBe(-13000);
    expect(FURNITURE_DIRECT_BAD_DEBT_BENCHMARK.incomeStatementPctOfSales).toBe(67500);
  });

  it('satisfies exact cumulative identity sum(CFO) === sum(NI) + sum(D&A) when NWC unwinds to zero', () => {
    const sim = simulateAccrualVsCash({
      initialRevenue: 1000,
      annualGrowthRate: 0.2,
      grossMargin: 0.5,
      cashOpexRatio: 0.2,
      annualDa: 40,
      annualCapex: 40,
      taxRate: 0.25,
      dso: 90,
      dio: 60,
      dpo: 30,
      badDebtRate: 0.02,
      periods: 5,
      unwindFinalPeriod: true,
    });
    expect(sim.cumulative.deltaNwc).toBeCloseTo(0, 9);
    expect(sim.cumulative.identityError).toBeLessThan(1e-9);
    expect(sim.cumulative.cfo).toBeCloseTo(sim.cumulative.netIncome + sim.cumulative.da, 9);
    // Since annualCapex === annualDa in every active period, sum(FCF) === sum(NI)
    expect(sim.cumulative.fcf).toBeCloseTo(sim.cumulative.netIncome, 9);
  });

  it('exhibits strict monotonicity: longer DSO or DIO reduces CFO and widens (NI - CFO)', () => {
    const base = simulateAccrualVsCash({ ...DEFAULT_L02_CHALLENGE_INPUT, dso: 30, dio: 30 });
    const slowerAr = simulateAccrualVsCash({ ...DEFAULT_L02_CHALLENGE_INPUT, dso: 90, dio: 30 });
    const slowerInv = simulateAccrualVsCash({ ...DEFAULT_L02_CHALLENGE_INPUT, dso: 30, dio: 90 });

    expect(slowerAr.cumulative.cfo).toBeLessThan(base.cumulative.cfo);
    expect(slowerAr.cumulative.niMinusCfo).toBeGreaterThan(base.cumulative.niMinusCfo);
    expect(slowerInv.cumulative.cfo).toBeLessThan(base.cumulative.cfo);
    expect(slowerInv.cumulative.niMinusCfo).toBeGreaterThan(base.cumulative.niMinusCfo);
  });

  it('keeps netAr >= 0 under short DSO + high badDebtRate, monotonically lowers cumulative CFO as badDebtRate rises, and preserves unwind conservation', () => {
    const baseShortDso = {
      ...DEFAULT_L02_CHALLENGE_INPUT,
      dso: 15,
      dio: 30,
      dpo: 30,
      periods: 5,
    };

    const bd0 = simulateAccrualVsCash({ ...baseShortDso, badDebtRate: 0 });
    const bd2 = simulateAccrualVsCash({ ...baseShortDso, badDebtRate: 0.02 });
    const bd8 = simulateAccrualVsCash({ ...baseShortDso, badDebtRate: 0.08 });

    for (const p of bd8.periods) {
      expect(p.netAr).toBeGreaterThanOrEqual(0);
      expect(p.allowance).toBeCloseTo(p.grossAr * 0.08, 9);
    }

    expect(bd2.cumulative.cfo).toBeLessThan(bd0.cumulative.cfo);
    expect(bd8.cumulative.cfo).toBeLessThan(bd2.cumulative.cfo);

    const bd8Unwind = simulateAccrualVsCash({
      ...baseShortDso,
      badDebtRate: 0.08,
      unwindFinalPeriod: true,
    });
    expect(bd8Unwind.periods[bd8Unwind.periods.length - 1].grossAr).toBe(0);
    expect(bd8Unwind.periods[bd8Unwind.periods.length - 1].netAr).toBe(0);
    expect(bd8Unwind.cumulative.deltaNwc).toBeCloseTo(0, 9);
    expect(bd8Unwind.cumulative.identityError).toBeLessThan(1e-9);
    expect(bd8Unwind.cumulative.cfo).toBeCloseTo(
      bd8Unwind.cumulative.netIncome + bd8Unwind.cumulative.da,
      9,
    );
  });

  it('evaluates L02 challenge: default aggressive growth bleeds cash (fails), tightening terms solves, zeroing growth fails', () => {
    const defEval = evaluateL02CashDivergenceChallenge(DEFAULT_L02_CHALLENGE_INPUT);
    expect(defEval.simulation.cumulative.netIncome).toBeGreaterThan(0);
    expect(defEval.simulation.cumulative.cfo).toBeLessThan(0);
    expect(defEval.isSolved).toBe(false);

    // Zeroing growth should fail anti-cheat check
    const cheatZeroGrowth = evaluateL02CashDivergenceChallenge({
      ...DEFAULT_L02_CHALLENGE_INPUT,
      annualGrowthRate: 0,
      dso: 15,
      dio: 15,
    });
    expect(cheatZeroGrowth.isSolved).toBe(false);

    // Realistic solution: keep 20% growth while tightening DSO=35, DIO=30, DPO=45
    const solved = evaluateL02CashDivergenceChallenge({
      ...DEFAULT_L02_CHALLENGE_INPUT,
      annualGrowthRate: 0.2,
      dso: 35,
      dio: 30,
      dpo: 45,
    });
    expect(solved.isSolved).toBe(true);
    expect(solved.simulation.cumulative.cfoToNi).toBeGreaterThanOrEqual(0.85);
  });
});

describe('Module 3: incomeStatement.ts (Margin Anatomy & Non-GAAP / SBC Traps)', () => {
  it('verifies SaaS, Retail, and Manufacturing presets and Clear Lake benchmark', () => {
    const saas = analyzeIncomeStatement(INCOME_STATEMENT_PRESETS.saas);
    const retail = analyzeIncomeStatement(INCOME_STATEMENT_PRESETS.retail);
    const mfg = analyzeIncomeStatement(INCOME_STATEMENT_PRESETS.manufacturing);

    expect(saas.grossMargin).toBeCloseTo(0.8, 9);
    expect(retail.grossMargin).toBeCloseTo(0.15, 9);
    expect(mfg.grossMargin).toBeCloseTo(0.38, 9);
    // SaaS Adjusted EBITDA exceeds trueCoreEbit by D&A + SBC
    expect(saas.adjustedEbitda - saas.trueCoreEbit).toBeCloseTo(saas.daExpense + saas.sbcExpense, 9);
    // Manufacturing EBITDA > FCF due to maintenance CapEx > D&A and taxes
    expect(mfg.ebitdaVsFcfIllusionGap).toBeGreaterThan(0);
    expect(CLEAR_LAKE_INCOME_BENCHMARK.operatingIncome).toBe(43000);
  });

  it('detects one-time gain fake-profit trap and capitalized OpEx inflation across distorted profiles', () => {
    const a = analyzeIncomeStatement(DISTORTED_PNL_PROFILES[0].profile);
    const b = analyzeIncomeStatement(DISTORTED_PNL_PROFILES[1].profile);
    const c = analyzeIncomeStatement(DISTORTED_PNL_PROFILES[2].profile);

    expect(a.reportedGaapNetIncome).toBeGreaterThan(0);
    expect(a.trueCoreEbitMargin).toBeCloseTo(-0.06, 9);
    expect(a.isFakeProfitTrap).toBe(true);

    expect(b.adjustedEbitda / 1000).toBeCloseTo(0.28, 9);
    expect(b.trueCoreEbitMargin).toBeCloseTo(0.03, 9);

    expect(c.trueCoreEbitMargin).toBeCloseTo(0.15, 9);
    expect(c.isFakeProfitTrap).toBe(false);
  });

  it('validates L03 challenge default failure and exact solution', () => {
    const defaultFail = evaluateL03StripFluffChallenge({
      selectedWinnerId: 'distorted-a',
      flaggedTrapIds: [],
      strippedOneTimeGain: false,
      strippedSbcAddBack: false,
      reversedCapitalizedOpex: false,
    });
    expect(defaultFail.isSolved).toBe(false);

    const solved = evaluateL03StripFluffChallenge({
      selectedWinnerId: 'distorted-c',
      flaggedTrapIds: ['distorted-a', 'distorted-b'],
      strippedOneTimeGain: true,
      strippedSbcAddBack: true,
      reversedCapitalizedOpex: true,
    });
    expect(solved.isSolved).toBe(true);
    expect(solved.winnerCoreMargin).toBeCloseTo(0.15, 9);
  });
});

describe('Module 4: balanceSheetHealth.ts (Liquidity Ratios, Goodwill Write-Down & Solvency Stress)', () => {
  it('preserves Assets === Liabilities + Equity 1:1 under goodwill impairment and checks Clear Lake & debt covenants', () => {
    const stress = runBalanceSheetStressTest(DEFAULT_L04_STRESSED_COMPANY, MANDATORY_L04_SHOCK);
    expect(stress.writeDownConservationError).toBeLessThan(1e-9);
    expect(Math.abs(stress.stressed.balanceDiff)).toBeLessThan(1e-9);
    expect(stress.goodwillWriteDown).toBeCloseTo(135, 9); // 30% * 450
    // Initial Equity = 900 - 710 = 190; Stressed Equity = 190 - 135 = 55; D/E jumps sharply
    expect(stress.baseline.equity).toBeCloseTo(190, 9);
    expect(stress.stressed.equity).toBeCloseTo(55, 9);
    expect(stress.stressed.debtToEquity).toBeGreaterThan(stress.baseline.debtToEquity * 3);

    // Textbook Debt Covenant example: $2.4M assets, $600k debt, $1.8M equity -> +$400k debt breaches 0.50 cap
    const cov = checkDebtCovenant(600000, 1800000, 400000, 0.5);
    expect(cov.newDebtToEquity).toBeCloseTo(1000000 / 1800000, 9);
    expect(cov.isBreached).toBe(true);

    // Clear Lake 243.3 ending inventory days
    expect(CLEAR_LAKE_BALANCE_SHEET_BENCHMARK.exactEndingInventoryDays).toBeCloseTo(243.3333, 3);
  });

  it('handles extreme zero-equity insolvency cleanly without NaN', () => {
    const wipeout = runBalanceSheetStressTest(DEFAULT_L04_STRESSED_COMPANY, {
      ebitShockPct: -0.5,
      interestRateJumpBps: 300,
      goodwillImpairmentPct: 0.5,
    });
    expect(wipeout.stressed.equity).toBeLessThan(0);
    expect(wipeout.stressed.isInsolvent).toBe(true);
    expect(wipeout.stressed.debtToEquity).toBe(Infinity);
  });

  it('evaluates L04 challenge: default fails, zero-shock cheat fails, restructuring solves', () => {
    const defEval = evaluateL04LiquidityCrunchChallenge({
      equityCashInjection: 0,
      refinanceShortToLong: 0,
      payDownDebtWithCash: 0,
    });
    expect(defEval.isSolved).toBe(false);

    // Cheat attempt: turning off stress shock must fail
    const cheatZeroShock = evaluateL04LiquidityCrunchChallenge(
      { equityCashInjection: 200, refinanceShortToLong: 150, payDownDebtWithCash: 150 },
      { ebitShockPct: 0, interestRateJumpBps: 0, goodwillImpairmentPct: 0 },
    );
    expect(cheatZeroShock.isSolved).toBe(false);

    // Genuine rescue: inject 320 equity cash, refi 160 ST->LT, pay down 240 debt
    const restructured = applyBalanceSheetRestructuring(DEFAULT_L04_STRESSED_COMPANY, {
      equityCashInjection: 320,
      refinanceShortToLong: 160,
      payDownDebtWithCash: 240,
    });
    expect(restructured.cash).toBe(120);
    const solved = evaluateL04LiquidityCrunchChallenge({
      equityCashInjection: 320,
      refinanceShortToLong: 160,
      payDownDebtWithCash: 240,
    });
    expect(solved.isSolved).toBe(true);
  });
});

describe('Module 5: cashFlowFcf.ts (8 Lifecycle Sign Patterns, Exact FCFF/FCFE & IAS 7)', () => {
  it('covers all 8 (CFO, CFI, CFF) sign combinations exhaustively', () => {
    const seen = new Set<string>();
    for (const cfo of [10, -10]) {
      for (const cfi of [10, -10]) {
        for (const cff of [10, -10]) {
          const arch = classifyCashFlowLifecycle(cfo, cfi, cff);
          seen.add(arch.id);
        }
      }
    }
    expect(seen.size).toBe(8);
    expect(LIFECYCLE_PATTERNS).toHaveLength(8);
  });

  it('proves exact FCFF and FCFE algebraic equivalences (< 1e-9) and Clear Lake / IAS 7 benchmarks', () => {
    const res = computeCashFlowAndFcf({
      ebit: 200,
      interestExpense: 30,
      taxRate: 0.25,
      da: 40,
      capex: 60,
      deltaNwc: 15,
      netBorrowing: 20,
      dividendsPaid: 50,
      buybacks: 10,
      beginningCash: 100,
    });

    expect(res.fcffReconciliationError).toBeLessThan(1e-9);
    expect(res.fcfeReconciliationError).toBeLessThan(1e-9);
    expect(res.netCashChange).toBeCloseTo(res.cfo + res.cfi + res.cff, 9);
    // When interest === 0, CFO - CapEx === FCFF exactly
    const zeroDebt = computeCashFlowAndFcf({
      ebit: 200,
      interestExpense: 0,
      taxRate: 0.25,
      da: 40,
      capex: 60,
      deltaNwc: 15,
      netBorrowing: 0,
      dividendsPaid: 50,
    });
    expect(zeroDebt.cfo - 60).toBeCloseTo(zeroDebt.fcff, 9);

    // Higher CapEx & DeltaNWC strictly reduce FCFF
    const higherCapex = computeCashFlowAndFcf({
      ebit: 200,
      interestExpense: 30,
      taxRate: 0.25,
      da: 40,
      capex: 90,
      deltaNwc: 25,
      netBorrowing: 20,
      dividendsPaid: 50,
    });
    expect(higherCapex.fcff).toBeLessThan(res.fcff);

    // World-Wide Co. IAS 7 FCF shift: $1.50M -> $1.71M (+14.0%)
    const ias7 = computeIas7FcfShift({
      usGaapCfo: 2.0,
      capex: 0.5,
      interestPaidReclassifiedToCff: IAS7_WORLD_WIDE_CO_CASE.interestPaidReclassifiedToCff,
      interestDividendsRecdReclassifiedToCfi:
        IAS7_WORLD_WIDE_CO_CASE.interestDividendsRecdReclassifiedToCfi,
      investmentTaxReclassifiedToCfi: IAS7_WORLD_WIDE_CO_CASE.investmentTaxReclassifiedToCfi,
    });
    expect(ias7.usGaapFcf).toBeCloseTo(1.5, 9);
    expect(ias7.ifrsFcf).toBeCloseTo(1.71, 9);
    expect(ias7.pctShift).toBeCloseTo(0.14, 9);

    expect(CLEAR_LAKE_FCF_BENCHMARK.fcf).toBe(40000);
    expect(LEHMAN_2007_WARNING_CASE.netIncome2007).toBe(4.1e9);
  });

  it('evaluates L05 challenge: under-investing fake cash cow fails, sustainable cash cow solves', () => {
    const defFail = evaluateL05FakeCashCowChallenge(DEFAULT_L05_FAKE_CASH_COW);
    expect(defFail.analysis.isUnderInvestingTrap).toBe(true);
    expect(defFail.isSolved).toBe(false);

    // Genuine sustainable cash cow: CapEx >= maintenance (80), pay down debt (-10), payout <= FCFF
    const solved = evaluateL05FakeCashCowChallenge({
      ebit: 220,
      interestExpense: 15,
      taxRate: 0.25,
      da: 80,
      capex: 90,
      deltaNwc: 10,
      maintenanceCapex: 80,
      netBorrowing: -10,
      dividendsPaid: 60,
      buybacks: 30,
      beginningCash: 50,
    });
    expect(solved.analysis.lifecycle.id).toBe('cash-cow');
    expect(solved.analysis.fcff).toBeCloseTo(145, 9);
    expect(solved.isSolved).toBe(true);
  });
});
