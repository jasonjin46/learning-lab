/**
 * Lesson 5 Math Engine: Cash Flow Statement Lifecycle (8 Sign Patterns), FCFF & FCFE
 *
 * Primary-source anchoring:
 * - [DCF1, p.145-156] Exact FCFF & FCFE equivalence:
 *     FCFF = EBIT*(1 - t) + D&A - CapEx - DeltaNWC = CFO + Interest*(1 - t) - CapEx
 *     FCFE = FCFF - Interest*(1 - t) + NetBorrowing = CFO - CapEx + NetBorrowing
 * - [OFA, p.900-903] Lehman Brothers 2005-2007 warning ($3.1B->$4.1B NI, $7.2B cash yet negative FCF);
 *   GAAP vs IFRS (IAS 7) FCF distortion on World-Wide Co. ($1.50M -> $1.71M, +14%).
 * - [OPF, p.156-160] Clear Lake CFO ($53,600), CapEx ($13,600), FCFF ($40,000).
 *
 * Epistemic tag: [会计/数学恒等式与央行硬机制] & [实战经验法则].
 */

import type { ChallengeCheckItem } from '../../../shell/types';

export type SignChar = '+' | '-';

export type LifecyclePatternId =
  | 'cash-cow'
  | 'high-growth'
  | 'startup-builder'
  | 'restructuring'
  | 'distress-lifeline'
  | 'liquidation-workout'
  | 'war-chest'
  | 'cash-burn-spiral';

export interface LifecycleArchetype {
  id: LifecyclePatternId;
  pattern: string;
  cfoSign: SignChar;
  cfiSign: SignChar;
  cffSign: SignChar;
  label: string;
  intuition: string;
  riskWarning: string;
}

export interface CashFlowFcfInput {
  ebit: number;
  interestExpense: number;
  taxRate: number;
  da: number;
  capex: number;
  deltaNwc: number;
  /** Ongoing maintenance CapEx needed just to prevent asset shrinkage */
  maintenanceCapex?: number;
  assetSalesProceeds?: number;
  acquisitions?: number;
  /** Net Debt Issued - Debt Repaid */
  netBorrowing: number;
  equityIssued?: number;
  dividendsPaid: number;
  buybacks?: number;
  beginningCash?: number;
}

export interface CashFlowFcfResult {
  netIncome: number;
  nopat: number;
  cfo: number;
  cfi: number;
  cff: number;
  netCashChange: number;
  endingCash: number;
  /** FCFF computed directly from operating profit: EBIT*(1-t) + D&A - CapEx - DeltaNWC */
  fcff: number;
  /** FCFF reconciled from CFO: CFO + Interest*(1-t) - CapEx */
  fcffFromCfo: number;
  fcffReconciliationError: number;
  /** FCFE computed from FCFF: FCFF - Interest*(1-t) + NetBorrowing */
  fcfe: number;
  /** FCFE computed from CFO: CFO - CapEx + NetBorrowing */
  fcfeFromCfo: number;
  fcfeReconciliationError: number;
  totalShareholderPayout: number;
  isUnderInvestingTrap: boolean;
  lifecycle: LifecycleArchetype;
}

const EPS = 1e-9;

export const LIFECYCLE_PATTERNS: readonly LifecycleArchetype[] = [
  {
    id: 'cash-cow',
    pattern: '(+, -, -)',
    cfoSign: '+',
    cfiSign: '-',
    cffSign: '-',
    label: '成熟现金牛（Cash Cow）',
    intuition: '主业稳定造血（CFO>0），适度再投资更新产能（CFI<0），并用盈余还债、分红或回购（CFF<0）。',
    riskWarning: '需警惕是否通过压低维护性资本开支（CapEx < Maintenance）制造“伪现金牛”。',
  },
  {
    id: 'high-growth',
    pattern: '(+, -, +)',
    cfoSign: '+',
    cfiSign: '-',
    cffSign: '+',
    label: '高速扩张成长期（High-Growth Scaler）',
    intuition: '主业已能赚取正经营现金，但因扩产并购胃口更大（CFI<<0），仍需外部融资补足扩张缺口。',
    riskWarning: '盯紧 ROIC 是否高于 WACC；若低效扩产，借钱扩张只会加速毁灭价值。',
  },
  {
    id: 'startup-builder',
    pattern: '(-, -, +)',
    cfoSign: '-',
    cfiSign: '-',
    cffSign: '+',
    label: '初创烧钱建设期（Startup / Early Builder）',
    intuition: '产品尚未规模盈利且在铺设产能（CFO<0, CFI<0），完全依靠股权增发或创投/举债输血（CFF>0）。',
    riskWarning: '融资窗口一旦关闭，现金消耗率（Burn Rate）将直接决定生死。',
  },
  {
    id: 'restructuring',
    pattern: '(+, +, -)',
    cfoSign: '+',
    cfiSign: '+',
    cffSign: '-',
    label: '成熟收缩/剥离重整期（Restructuring）',
    intuition: '经营尚有正向现金，同时变卖非核心资产回血（CFI>0），集中力量去杠杆还债（CFF<0）。',
    riskWarning: '剥离资产不可持续，需验证剩余核心业务能否独立维持造血。',
  },
  {
    id: 'distress-lifeline',
    pattern: '(-, +, +)',
    cfoSign: '-',
    cfiSign: '+',
    cffSign: '+',
    label: '困境续命期（Distress Lifeline）',
    intuition: '主业持续失血（CFO<0），只能一边贱卖资产（CFI>0）一边借新还旧/紧急募资（CFF>0）勉强续命。',
    riskWarning: '高危预警信号：一旦无资产可卖或债市关门，极易触发违约重组。',
  },
  {
    id: 'liquidation-workout',
    pattern: '(-, +, -)',
    cfoSign: '-',
    cfiSign: '+',
    cffSign: '-',
    label: '清算偿债缩表期（Liquidation / Debt Workout）',
    intuition: '主业失血（CFO<0），被迫清仓处置固定资产或子公司（CFI>0），所得现金被债权人划走还债（CFF<0）。',
    riskWarning: '通常处于破产清算或强行缩表末期，股权残余价值极度脆弱。',
  },
  {
    id: 'war-chest',
    pattern: '(+, +, +)',
    cfoSign: '+',
    cfiSign: '+',
    cffSign: '+',
    label: '大举囤现备战期（War-Chest Accumulation）',
    intuition: '经营造血、处置资产与外部融资三路现金同时涌入账户（如大型并购前夜或高位圈钱囤现金）。',
    riskWarning: '需排查是否盲目举债囤现或面临重大或有赔付风险；闲置超额现金会拉低整体资本回报率。',
  },
  {
    id: 'cash-burn-spiral',
    pattern: '(-, -, -)',
    cfoSign: '-',
    cfiSign: '-',
    cffSign: '-',
    label: '现金黑洞螺旋期（Cash-Burn Spiral / Value Trap）',
    intuition: '主业失血（CFO<0），还要继续投钱建厂（CFI<0），同时还在硬着头皮还债或派息（CFF<0），全靠吃老本现金。',
    riskWarning: '最危险的失血模式之一：若不及时扭转主业或停掉资本开支，存量现金将迅速归零。',
  },
];

/**
 * Classifies any (CFO, CFI, CFF) tuple into one of the 8 canonical corporate lifecycle patterns.
 */
export function classifyCashFlowLifecycle(
  cfo: number,
  cfi: number,
  cff: number,
): LifecycleArchetype {
  const s1: SignChar = cfo >= 0 ? '+' : '-';
  const s2: SignChar = cfi >= 0 ? '+' : '-';
  const s3: SignChar = cff >= 0 ? '+' : '-';
  const found = LIFECYCLE_PATTERNS.find(
    (p) => p.cfoSign === s1 && p.cfiSign === s2 && p.cffSign === s3,
  );
  // Exhaustive across all 2^3 = 8 combinations
  return found!;
}

/**
 * Computes exact three-section cash flows, FCFF (via both EBIT and CFO routes),
 * FCFE (via both FCFF and CFO routes), and lifecycle diagnosis.
 *
 * Algebraic invariants verified to < 1e-9:
 * - DeltaCash === CFO + CFI + CFF
 * - FCFF = EBIT*(1-t) + D&A - CapEx - DeltaNWC === CFO + Interest*(1-t) - CapEx
 * - FCFE = FCFF - Interest*(1-t) + NetBorrowing === CFO - CapEx + NetBorrowing
 */
export function computeCashFlowAndFcf(input: CashFlowFcfInput): CashFlowFcfResult {
  if (input.taxRate < 0 || input.taxRate > 1) {
    throw new RangeError('taxRate must be in [0, 1]');
  }
  if (input.capex < 0) {
    throw new RangeError('capex magnitude must be >= 0');
  }
  if (input.dividendsPaid < 0) {
    throw new RangeError('dividendsPaid must be >= 0');
  }

  const maint = input.maintenanceCapex ?? input.capex;
  const assetSales = input.assetSalesProceeds ?? 0;
  const acquisitions = input.acquisitions ?? 0;
  const equityIssued = input.equityIssued ?? 0;
  const buybacks = input.buybacks ?? 0;
  const begCash = input.beginningCash ?? 0;

  const nopat = input.ebit * (1 - input.taxRate);
  const netIncome = (input.ebit - input.interestExpense) * (1 - input.taxRate);
  const cfo = netIncome + input.da - input.deltaNwc;
  const cfi = -input.capex + assetSales - acquisitions;
  const cff = input.netBorrowing + equityIssued - input.dividendsPaid - buybacks;
  const netCashChange = cfo + cfi + cff;
  const endingCash = begCash + netCashChange;

  const fcff = nopat + input.da - input.capex - input.deltaNwc;
  const afterTaxInterest = input.interestExpense * (1 - input.taxRate);
  const fcffFromCfo = cfo + afterTaxInterest - input.capex;
  const fcffReconciliationError = Math.abs(fcff - fcffFromCfo);

  const fcfe = fcff - afterTaxInterest + input.netBorrowing;
  const fcfeFromCfo = cfo - input.capex + input.netBorrowing;
  const fcfeReconciliationError = Math.abs(fcfe - fcfeFromCfo);

  const totalShareholderPayout = input.dividendsPaid + buybacks;
  const isUnderInvestingTrap = input.capex < maint - EPS;
  const lifecycle = classifyCashFlowLifecycle(cfo, cfi, cff);

  return {
    netIncome,
    nopat,
    cfo,
    cfi,
    cff,
    netCashChange,
    endingCash,
    fcff,
    fcffFromCfo,
    fcffReconciliationError,
    fcfe,
    fcfeFromCfo,
    fcfeReconciliationError,
    totalShareholderPayout,
    isUnderInvestingTrap,
    lifecycle,
  };
}

/**
 * Computes IFRS (IAS 7) vs US GAAP FCF shift (`World-Wide Co.` textbook case [OFA, p.902-903]).
 * Under IFRS IAS 7, reclassifying interest paid to CFF, dividends/interest received to CFI,
 * and investment-related taxes to CFI increases reported CFO & FCF without creating $1 of real cash.
 */
export function computeIas7FcfShift(params: {
  usGaapCfo: number;
  capex: number;
  interestPaidReclassifiedToCff: number;
  interestDividendsRecdReclassifiedToCfi: number;
  investmentTaxReclassifiedToCfi: number;
}): { usGaapFcf: number; ifrsFcf: number; pctShift: number } {
  const usGaapFcf = params.usGaapCfo - params.capex;
  const ifrsCfo =
    params.usGaapCfo +
    params.interestPaidReclassifiedToCff -
    params.interestDividendsRecdReclassifiedToCfi +
    params.investmentTaxReclassifiedToCfi;
  const ifrsFcf = ifrsCfo - params.capex;
  const pctShift = Math.abs(usGaapFcf) > EPS ? (ifrsFcf - usGaapFcf) / usGaapFcf : 0;
  return { usGaapFcf, ifrsFcf, pctShift };
}

export const IAS7_WORLD_WIDE_CO_CASE = {
  usGaapFcf: 1.5,
  ifrsFcf: 1.71,
  interestPaidReclassifiedToCff: 0.2,
  interestDividendsRecdReclassifiedToCfi: 0.05,
  investmentTaxReclassifiedToCfi: 0.06,
  pctIncrease: 0.14,
  citation: '[OFA, p.902-903]',
} as const;

export const LEHMAN_2007_WARNING_CASE = {
  netIncome2005: 3.1e9,
  netIncome2007: 4.1e9,
  endingCash2007: 7.2e9,
  citation: '[OFA, p.900-901]',
} as const;

export const CLEAR_LAKE_FCF_BENCHMARK = {
  cfo: 53600,
  capex: 13600,
  fcf: 40000,
  citation: '[OPF, p.156-160]',
} as const;

/**
 * Default Lesson 5 Challenge state: A "fake cash cow" starving CapEx (CapEx=25 < Maintenance=80)
 * and paying out more dividends+buybacks (110) than its true sustainable FCFF, financed via borrowing.
 */
export const DEFAULT_L05_FAKE_CASH_COW: CashFlowFcfInput = {
  ebit: 140,
  interestExpense: 20,
  taxRate: 0.25,
  da: 70,
  capex: 25,
  deltaNwc: 15,
  maintenanceCapex: 80,
  netBorrowing: 40,
  dividendsPaid: 70,
  buybacks: 40,
  beginningCash: 50,
};

export interface L05ChallengeEvaluation {
  isSolved: boolean;
  checklist: ChallengeCheckItem[];
  progressLabel: string;
  analysis: CashFlowFcfResult;
}

/**
 * Evaluator for Lesson 5 Challenge (`ch-05-spot-fake-cash-cow`).
 * Goal: Transform/configure a genuinely sustainable Cash Cow:
 *  - Lifecycle pattern (+, -, -): CFO > 0, CFI < 0, CFF < 0
 *  - No under-investing trap: CapEx >= maintenanceCapex
 *  - True payout discipline: FCFF >= Dividends + Buybacks (never funding payouts via debt)
 */
export function evaluateL05FakeCashCowChallenge(
  input: CashFlowFcfInput,
): L05ChallengeEvaluation {
  const analysis = computeCashFlowAndFcf(input);
  const maint = input.maintenanceCapex ?? 80;

  const isCashCowPattern = analysis.lifecycle.id === 'cash-cow';
  const capexAdequate = input.capex >= maint - EPS && !analysis.isUnderInvestingTrap;
  const payoutCoveredByFcff = analysis.fcff >= analysis.totalShareholderPayout - EPS;
  const noDebtFundedPayout = input.netBorrowing <= 0;

  const isSolved = isCashCowPattern && capexAdequate && payoutCoveredByFcff && noDebtFundedPayout;

  return {
    isSolved,
    checklist: [
      { label: '现金流画像符合健康现金牛 (+, -, -)：CFO > 0, CFI < 0, CFF < 0', met: isCashCowPattern },
      { label: `拒绝“砍维保扮现金牛”陷阱：CapEx ≥ 维护性资本开支 (${maint})`, met: capexAdequate },
      { label: '真实派息与回购全额被 FCFF 覆盖且不靠净举债分红', met: payoutCoveredByFcff && noDebtFundedPayout },
    ],
    progressLabel: `画像 ${analysis.lifecycle.pattern} | FCFF=${Math.round(analysis.fcff)} vs 分红回购=${Math.round(analysis.totalShareholderPayout)} | CapEx=${Math.round(input.capex)}/${maint}`,
    analysis,
  };
}
