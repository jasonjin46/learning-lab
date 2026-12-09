/**
 * Module 7 Math Engine: Endogenous Credit Cycle, Debt Service Ratio (DSR) & Deleveraging Spiral
 *
 * Primary-source anchoring:
 * - [Doc01-BoE-Creation, p.3-7] Lending creates deposits, repayment destroys broad money,
 *   collective bank expansion & "risk illusion" (Tucker 2009 / Haldane 2009)
 * - [Doc03-OpenStax-Macro3e, p.361-363, 389, 392-393] Leverage cycle, asset bubbles & deflationary debt trap
 * - [Doc04-Fed-Explained, p.53-61] Four structural financial-stability vulnerabilities & CCyB
 * - [Doc05-Fed-SVB2023, p.2, 18, 35-38] Procyclical deposit surge & run dynamics
 *
 * Iron Law 2 compliance: strictly grounded in verified public sources above;
 * does NOT fabricate citations from unread copyrighted books (Dalio 2018 / Marks 2018).
 */

export interface DebtServiceMetrics {
  /** Debt service ratio: ((interestRate + amortRate) * debt) / income */
  dsr: number;
  /** Leverage ratio: debt / income */
  debtToIncome: number;
  /** Annual interest payment: debt * interestRate */
  annualInterest: number;
  /** Annual principal amortization: debt * amortRate */
  annualAmort: number;
  /** Total annual debt service: annualInterest + annualAmort */
  totalService: number;
}

/**
 * Computes exact Debt Service Ratio (DSR) and debt-to-income balance-sheet metrics.
 * Epistemic tag: [会计/数学恒等式与央行硬机制] (standard balance-sheet accounting identity,
 * aligned with [Doc04-Fed-Explained, p.55] debt service burden monitoring).
 */
export function computeDebtServiceRatio(
  debt: number,
  income: number,
  interestRate: number,
  amortRate = 0.05,
): DebtServiceMetrics {
  if (!Number.isFinite(debt) || debt < 0) {
    throw new RangeError('debt must be a finite non-negative number');
  }
  if (!Number.isFinite(income) || income <= 0) {
    throw new RangeError('income must be a finite positive number');
  }
  if (!Number.isFinite(interestRate) || interestRate < 0) {
    throw new RangeError('interestRate must be a finite non-negative number');
  }
  if (!Number.isFinite(amortRate) || amortRate < 0 || amortRate > 1) {
    throw new RangeError('amortRate must be in [0, 1]');
  }

  const debtToIncome = debt / income;
  const annualInterest = debt * interestRate;
  const annualAmort = debt * amortRate;
  const totalService = annualInterest + annualAmort;
  const dsr = totalService / income;

  return {
    dsr,
    debtToIncome,
    annualInterest,
    annualAmort,
    totalService,
  };
}

export interface CreditCycleParams {
  /** Initial debt stock D0 (default 80) */
  initialDebt?: number;
  /** Initial nominal income Y0 (default 100) */
  initialIncome?: number;
  /** Years of credit boom expansion (default 5) */
  boomYears?: number;
  /** Annual nominal debt growth rate during boom (default 0.15 = +15%/yr) */
  boomDebtGrowth?: number;
  /** Annual nominal income growth rate during boom (default 0.04 = +4%/yr) */
  boomIncomeGrowth?: number;
  /** Low-rate boom borrowing interest rate (default 0.03 = 3%) */
  initialRate?: number;
  /** Tightening / crisis borrowing interest rate (default 0.07 = 7%) */
  shockedRate?: number;
  /** Annual principal amortization rate (default 0.05 = 5%) */
  amortRate?: number;
  /** Years of post-peak deleveraging simulation (default 5) */
  deleverageYears?: number;
  /** Deflationary hard deleveraging annual debt change (default -0.05 = -5%/yr, destroys broad money) */
  hardDebtGrowth?: number;
  /** Deflationary hard deleveraging annual nominal income change (default -0.05 = -5%/yr) */
  hardIncomeGrowth?: number;
  /** Borrowing rate during deflationary hard deleveraging (defaults to shockedRate) */
  hardRate?: number;
  /** Nominal-growth soft deleveraging annual debt growth (default 0.01 = +1%/yr) */
  softDebtGrowth?: number;
  /** Nominal-growth soft deleveraging annual nominal income growth (default 0.06 = +6%/yr) */
  softIncomeGrowth?: number;
  /** Borrowing rate during nominal-growth soft deleveraging (default 0.04 = 4%) */
  softRate?: number;
}

export interface CreditCycleYearPoint extends DebtServiceMetrics {
  year: number;
  phase: 'start' | 'boom' | 'hard-deleveraging' | 'soft-deleveraging';
  debt: number;
  income: number;
  interestRate: number;
  /** Net credit creation (>0 creates deposits) or repayment (<0 destroys broad money) [Doc01, p.3-4] */
  broadMoneyDelta: number;
  /** Cumulative net broad-money creation/destruction since year 0 */
  cumulativeMoneyDelta: number;
}

export interface CreditCycleComparisonRow {
  year: number;
  stage: 'boom' | 'deleveraging';
  hard: CreditCycleYearPoint;
  soft: CreditCycleYearPoint;
}

export interface PeakRateShockSnapshot {
  year: number;
  debt: number;
  income: number;
  debtToIncome: number;
  beforeRateHike: DebtServiceMetrics & { interestRate: number };
  afterRateHike: DebtServiceMetrics & { interestRate: number };
  /** Immediate DSR surge in percentage points (e.g., +5.29 pp) */
  dsrJumpPp: number;
}

export interface CreditCycleSummary {
  initialDti: number;
  initialDsr: number;
  peakDti: number;
  peakDsrPreShock: number;
  peakDsrPostShock: number;
  /** Year boomYears+1 Debt/Income ratio under hard deleveraging (verifies Case 7C trap) */
  hardFirstYearDti: number;
  /** Terminal Debt/Income ratio under deflationary hard deleveraging */
  hardTerminalDti: number;
  /** Terminal Debt/Income ratio under nominal-growth soft deleveraging */
  softTerminalDti: number;
  /** Terminal DSR under hard deleveraging */
  hardTerminalDsr: number;
  /** Terminal DSR under soft deleveraging */
  softTerminalDsr: number;
  /** True when repaying debt shrinks nominal income at least as fast, preventing D/Y from falling */
  isDeflationaryDebtTrap: boolean;
  /** Total broad money destroyed during the hard deleveraging phase (positive magnitude) */
  hardBroadMoneyDestroyed: number;
}

export interface CreditCycleSimulationResult {
  params: Required<CreditCycleParams>;
  boomPath: CreditCycleYearPoint[];
  peakRateShock: PeakRateShockSnapshot;
  /** Full 0..totalYears trajectory for deflationary hard deleveraging */
  hardDeleveragingPath: CreditCycleYearPoint[];
  /** Full 0..totalYears trajectory for nominal-growth soft deleveraging */
  softDeleveragingPath: CreditCycleYearPoint[];
  /** Year-by-year aligned side-by-side comparison */
  comparisonSeries: CreditCycleComparisonRow[];
  summary: CreditCycleSummary;
}

export interface FedStabilityVulnerability {
  id: 'valuation' | 'private-borrowing' | 'financial-leverage' | 'funding-risk';
  title: string;
  mechanism: string;
  citation: string;
}

/**
 * The Federal Reserve's four core structural financial-stability vulnerabilities [Doc04, p.53-56].
 */
export const FED_STABILITY_VULNERABILITIES: readonly FedStabilityVulnerability[] = [
  {
    id: 'valuation',
    title: '资产估值压力（Valuation Pressures）',
    mechanism: '繁荣期风险偏好亢奋与风险错觉推高抵押品价格，一旦逆转引发急跌。',
    citation: '[Doc04-Fed-Explained, p.53-54; Doc01-BoE-Creation, p.6-7]',
  },
  {
    id: 'private-borrowing',
    title: '家庭与企业高举债（Private Sector Borrowing）',
    mechanism: '高 D/Y 叠加加息推升 DSR，挤压消费投资并诱发违约浪潮。',
    citation: '[Doc04-Fed-Explained, p.55]',
  },
  {
    id: 'financial-leverage',
    title: '金融部门高杠杆（Financial Leverage）',
    mechanism: '资产跌价迅速侵蚀资本金，迫使机构贱卖资产（fire sales）形成跨市场传染。',
    citation: '[Doc04-Fed-Explained, p.54-55]',
  },
  {
    id: 'funding-risk',
    title: '融资风险与期限错配（Funding Risk）',
    mechanism: '短融长配与高比例未投保存款制造“先跑优势”，极易引爆挤兑螺旋。',
    citation: '[Doc04-Fed-Explained, p.55-56; Doc05-Fed-SVB2023, p.2, 18, 35-38]',
  },
] as const;

/**
 * Simulates a multi-year credit boom -> rate-hike DSR squeeze -> side-by-side comparison of:
 * 1) Deflationary hard deleveraging (repaying debt destroys broad money while nominal income contracts)
 * 2) Nominal-growth soft deleveraging (nominal income outpaces debt growth, easing D/Y and DSR)
 *
 * Default parameters exactly reproduce Cases 7A, 7B, and 7C from MASTER_KNOWLEDGE_BASE Section 11.7.
 */
export function simulateCreditCyclePath(
  input: CreditCycleParams = {},
): CreditCycleSimulationResult {
  const shockedRate = input.shockedRate ?? 0.07;
  const params: Required<CreditCycleParams> = {
    initialDebt: input.initialDebt ?? 80,
    initialIncome: input.initialIncome ?? 100,
    boomYears: input.boomYears ?? 5,
    boomDebtGrowth: input.boomDebtGrowth ?? 0.15,
    boomIncomeGrowth: input.boomIncomeGrowth ?? 0.04,
    initialRate: input.initialRate ?? 0.03,
    shockedRate,
    amortRate: input.amortRate ?? 0.05,
    deleverageYears: input.deleverageYears ?? 5,
    hardDebtGrowth: input.hardDebtGrowth ?? -0.05,
    hardIncomeGrowth: input.hardIncomeGrowth ?? -0.05,
    hardRate: input.hardRate ?? shockedRate,
    softDebtGrowth: input.softDebtGrowth ?? 0.01,
    softIncomeGrowth: input.softIncomeGrowth ?? 0.06,
    softRate: input.softRate ?? 0.04,
  };

  if (!Number.isInteger(params.boomYears) || params.boomYears < 1) {
    throw new RangeError('boomYears must be an integer >= 1');
  }
  if (!Number.isInteger(params.deleverageYears) || params.deleverageYears < 1) {
    throw new RangeError('deleverageYears must be an integer >= 1');
  }
  for (const [name, g] of [
    ['boomDebtGrowth', params.boomDebtGrowth],
    ['boomIncomeGrowth', params.boomIncomeGrowth],
    ['hardDebtGrowth', params.hardDebtGrowth],
    ['hardIncomeGrowth', params.hardIncomeGrowth],
    ['softDebtGrowth', params.softDebtGrowth],
    ['softIncomeGrowth', params.softIncomeGrowth],
  ] as const) {
    if (!Number.isFinite(g) || g <= -0.95) {
      throw new RangeError(`${name} must be finite and > -0.95`);
    }
  }

  // Validate base metrics & rates upfront via computeDebtServiceRatio
  const startMetrics = computeDebtServiceRatio(
    params.initialDebt,
    params.initialIncome,
    params.initialRate,
    params.amortRate,
  );
  computeDebtServiceRatio(params.initialDebt, params.initialIncome, params.shockedRate, params.amortRate);
  computeDebtServiceRatio(params.initialDebt, params.initialIncome, params.hardRate, params.amortRate);
  computeDebtServiceRatio(params.initialDebt, params.initialIncome, params.softRate, params.amortRate);

  const boomPath: CreditCycleYearPoint[] = [
    {
      year: 0,
      phase: 'start',
      debt: params.initialDebt,
      income: params.initialIncome,
      interestRate: params.initialRate,
      broadMoneyDelta: 0,
      cumulativeMoneyDelta: 0,
      ...startMetrics,
    },
  ];

  let prevDebt = params.initialDebt;
  let prevIncome = params.initialIncome;
  let cumMoney = 0;

  for (let y = 1; y <= params.boomYears; y++) {
    const debt = prevDebt * (1 + params.boomDebtGrowth);
    const income = prevIncome * (1 + params.boomIncomeGrowth);
    const broadMoneyDelta = debt - prevDebt;
    cumMoney += broadMoneyDelta;
    const metrics = computeDebtServiceRatio(debt, income, params.initialRate, params.amortRate);
    boomPath.push({
      year: y,
      phase: 'boom',
      debt,
      income,
      interestRate: params.initialRate,
      broadMoneyDelta,
      cumulativeMoneyDelta: cumMoney,
      ...metrics,
    });
    prevDebt = debt;
    prevIncome = income;
  }

  const peakPoint = boomPath[boomPath.length - 1];
  const afterShockMetrics = computeDebtServiceRatio(
    peakPoint.debt,
    peakPoint.income,
    params.shockedRate,
    params.amortRate,
  );

  const peakRateShock: PeakRateShockSnapshot = {
    year: peakPoint.year,
    debt: peakPoint.debt,
    income: peakPoint.income,
    debtToIncome: peakPoint.debtToIncome,
    beforeRateHike: {
      interestRate: params.initialRate,
      dsr: peakPoint.dsr,
      debtToIncome: peakPoint.debtToIncome,
      annualInterest: peakPoint.annualInterest,
      annualAmort: peakPoint.annualAmort,
      totalService: peakPoint.totalService,
    },
    afterRateHike: {
      interestRate: params.shockedRate,
      ...afterShockMetrics,
    },
    dsrJumpPp: (afterShockMetrics.dsr - peakPoint.dsr) * 100,
  };

  const hardDeleveragingPath: CreditCycleYearPoint[] = [...boomPath];
  const softDeleveragingPath: CreditCycleYearPoint[] = [...boomPath];

  let hardDebt = peakPoint.debt;
  let hardIncome = peakPoint.income;
  let hardCumMoney = peakPoint.cumulativeMoneyDelta;
  let hardBroadMoneyDestroyed = 0;

  let softDebt = peakPoint.debt;
  let softIncome = peakPoint.income;
  let softCumMoney = peakPoint.cumulativeMoneyDelta;

  for (let k = 1; k <= params.deleverageYears; k++) {
    const year = params.boomYears + k;

    const nextHardDebt = hardDebt * (1 + params.hardDebtGrowth);
    const nextHardIncome = hardIncome * (1 + params.hardIncomeGrowth);
    const hardDelta = nextHardDebt - hardDebt;
    hardCumMoney += hardDelta;
    if (hardDelta < 0) hardBroadMoneyDestroyed += -hardDelta;
    const hardMetrics = computeDebtServiceRatio(
      nextHardDebt,
      nextHardIncome,
      params.hardRate,
      params.amortRate,
    );
    hardDeleveragingPath.push({
      year,
      phase: 'hard-deleveraging',
      debt: nextHardDebt,
      income: nextHardIncome,
      interestRate: params.hardRate,
      broadMoneyDelta: hardDelta,
      cumulativeMoneyDelta: hardCumMoney,
      ...hardMetrics,
    });
    hardDebt = nextHardDebt;
    hardIncome = nextHardIncome;

    const nextSoftDebt = softDebt * (1 + params.softDebtGrowth);
    const nextSoftIncome = softIncome * (1 + params.softIncomeGrowth);
    const softDelta = nextSoftDebt - softDebt;
    softCumMoney += softDelta;
    const softMetrics = computeDebtServiceRatio(
      nextSoftDebt,
      nextSoftIncome,
      params.softRate,
      params.amortRate,
    );
    softDeleveragingPath.push({
      year,
      phase: 'soft-deleveraging',
      debt: nextSoftDebt,
      income: nextSoftIncome,
      interestRate: params.softRate,
      broadMoneyDelta: softDelta,
      cumulativeMoneyDelta: softCumMoney,
      ...softMetrics,
    });
    softDebt = nextSoftDebt;
    softIncome = nextSoftIncome;
  }

  const comparisonSeries: CreditCycleComparisonRow[] = hardDeleveragingPath.map((hardPt, idx) => ({
    year: hardPt.year,
    stage: hardPt.year <= params.boomYears ? 'boom' : 'deleveraging',
    hard: hardPt,
    soft: softDeleveragingPath[idx],
  }));

  const hardFirstYear = hardDeleveragingPath[params.boomYears + 1];
  const hardTerminal = hardDeleveragingPath[hardDeleveragingPath.length - 1];
  const softTerminal = softDeleveragingPath[softDeleveragingPath.length - 1];

  return {
    params,
    boomPath,
    peakRateShock,
    hardDeleveragingPath,
    softDeleveragingPath,
    comparisonSeries,
    summary: {
      initialDti: startMetrics.debtToIncome,
      initialDsr: startMetrics.dsr,
      peakDti: peakPoint.debtToIncome,
      peakDsrPreShock: peakPoint.dsr,
      peakDsrPostShock: afterShockMetrics.dsr,
      hardFirstYearDti: hardFirstYear.debtToIncome,
      hardTerminalDti: hardTerminal.debtToIncome,
      softTerminalDti: softTerminal.debtToIncome,
      hardTerminalDsr: hardTerminal.dsr,
      softTerminalDsr: softTerminal.dsr,
      isDeflationaryDebtTrap:
        params.hardDebtGrowth < 0 && params.hardIncomeGrowth <= params.hardDebtGrowth + 1e-12,
      hardBroadMoneyDestroyed,
    },
  };
}
