/**
 * Lesson 3 Math Engine: Income Statement Anatomy, Margin Structures & Non-GAAP / EBITDA Traps
 *
 * Primary-source anchoring:
 * - [OPF, p.142-146] Income Statement waterfall (Gross Sales -> Net Sales -> Gross Profit -> EBIT -> Net Income),
 *   Clear Lake benchmark ($126k gross / $120k net / $60k GP / $43k EBIT / $35k NI), EBITDA definition.
 * - [OFA, p.656-658] CapEx vs OpEx boundary (WorldCom line-cost capitalization fraud).
 * - [DCF1, p.241-252] Stock-Based Compensation (SBC) & Adjusted EBITDA critique ("SBC is paid in equity, not free").
 * - [SEC-10K, p.4] Regulation G Non-GAAP reconciliation rule.
 *
 * Epistemic tag: [会计/数学恒等式与央行硬机制] & [学派争议/经验法则].
 */

import type { ChallengeCheckItem } from '../../../shell/types';

export type BusinessArchetype = 'saas' | 'retail' | 'manufacturing' | 'distorted';

export interface IncomeStatementInput {
  id: string;
  name: string;
  archetype: BusinessArchetype;
  revenue: number;
  cogsPct: number;
  rdPct: number;
  sgaPct: number;
  daPct: number;
  /** Recurring Stock-Based Compensation expense as % of revenue */
  sbcPct: number;
  /** Ongoing maintenance CapEx required to keep assets operating */
  maintenanceCapex: number;
  interestExpense: number;
  taxRate: number;
  /** Non-operating one-time asset sale / litigation gain (pre-tax) */
  oneTimeGain: number;
  /** Routine operating expenses improperly capitalized onto Balance Sheet (e.g. WorldCom trap) */
  capitalizedOpexDistortion: number;
  /** Management toggles whether Adjusted EBITDA excludes SBC */
  addBackSbcInAdjustedEbitda: boolean;
}

export interface IncomeStatementAnatomy {
  revenue: number;
  cogs: number;
  grossProfit: number;
  grossMargin: number;
  rdExpense: number;
  sgaExpense: number;
  daExpense: number;
  sbcExpense: number;
  trueTotalOpex: number;
  /** Reported GAAP Operating Income (inflated if routine OpEx was capitalized) */
  reportedGaapEbit: number;
  reportedGaapEbitMargin: number;
  /** Reported GAAP EBT & Net Income (also boosted by one-time gains) */
  reportedGaapEbt: number;
  reportedGaapTaxes: number;
  reportedGaapNetIncome: number;
  reportedGaapNetMargin: number;
  /** Reported GAAP EBITDA = reportedGaapEbit + daExpense */
  reportedEbitda: number;
  /** Management Non-GAAP Adjusted EBITDA = reportedEbitda + (addBackSbc ? sbcExpense : 0) */
  adjustedEbitda: number;
  /** Exact reconciliation delta: adjustedEbitda - reportedGaapEbit */
  ebitdaReconciliationDelta: number;
  /** True sustainable core EBIT after stripping one-time gains, re-expensing capitalized OpEx, and deducting SBC */
  trueCoreEbit: number;
  trueCoreEbitMargin: number;
  /** Approximate unlevered free cash flow after tax & maintenance CapEx (proving EBITDA != FCF) */
  trueUnleveredFcfApprox: number;
  /** Illusion gap = adjustedEbitda - trueUnleveredFcfApprox */
  ebitdaVsFcfIllusionGap: number;
  /** True if GAAP Net Income > 0 ONLY because of one-time gains or capitalized OpEx distortion */
  isFakeProfitTrap: boolean;
}

const EPS = 1e-9;

/**
 * Analyzes a company's Income Statement waterfall and reconciles Reported GAAP,
 * Non-GAAP Adjusted EBITDA, and True Sustainable Core Operating Margin.
 */
export function analyzeIncomeStatement(input: IncomeStatementInput): IncomeStatementAnatomy {
  if (!Number.isFinite(input.revenue) || input.revenue <= 0) {
    throw new RangeError('revenue must be finite and > 0');
  }
  if (input.taxRate < 0 || input.taxRate > 1) {
    throw new RangeError('taxRate must be in [0, 1]');
  }
  if (input.maintenanceCapex < 0) {
    throw new RangeError('maintenanceCapex must be >= 0');
  }

  const rev = input.revenue;
  const cogs = rev * input.cogsPct;
  const grossProfit = rev - cogs;
  const grossMargin = grossProfit / rev;

  const rdExpense = rev * input.rdPct;
  const sgaExpense = rev * input.sgaPct;
  const daExpense = rev * input.daPct;
  const sbcExpense = rev * input.sbcPct;
  const trueTotalOpex = rdExpense + sgaExpense + daExpense + sbcExpense;

  // Reported GAAP EBIT removes capitalized OpEx distortion from OpEx (WorldCom effect)
  const reportedOpex = Math.max(0, trueTotalOpex - input.capitalizedOpexDistortion);
  const reportedGaapEbit = grossProfit - reportedOpex;
  const reportedGaapEbitMargin = reportedGaapEbit / rev;

  const reportedGaapEbt = reportedGaapEbit - input.interestExpense + input.oneTimeGain;
  const reportedGaapTaxes = reportedGaapEbt > 0 ? reportedGaapEbt * input.taxRate : 0;
  const reportedGaapNetIncome = reportedGaapEbt - reportedGaapTaxes;
  const reportedGaapNetMargin = reportedGaapNetIncome / rev;

  const reportedEbitda = reportedGaapEbit + daExpense;
  const sbcAddBack = input.addBackSbcInAdjustedEbitda ? sbcExpense : 0;
  const adjustedEbitda = reportedEbitda + sbcAddBack;
  const ebitdaReconciliationDelta = adjustedEbitda - reportedGaapEbit;

  // True sustainable core operating profit strips capitalized OpEx trick & keeps SBC as real cost
  const trueCoreEbit = grossProfit - trueTotalOpex;
  const trueCoreEbitMargin = trueCoreEbit / rev;

  const trueNopat = trueCoreEbit * (1 - input.taxRate);
  const trueUnleveredFcfApprox = trueNopat + daExpense - input.maintenanceCapex;
  const ebitdaVsFcfIllusionGap = adjustedEbitda - trueUnleveredFcfApprox;

  const coreNetBeforeOneTime =
    (trueCoreEbit - input.interestExpense) *
    (1 - (trueCoreEbit - input.interestExpense > 0 ? input.taxRate : 0));
  const isFakeProfitTrap = reportedGaapNetIncome > EPS && coreNetBeforeOneTime <= 0;

  return {
    revenue: rev,
    cogs,
    grossProfit,
    grossMargin,
    rdExpense,
    sgaExpense,
    daExpense,
    sbcExpense,
    trueTotalOpex,
    reportedGaapEbit,
    reportedGaapEbitMargin,
    reportedGaapEbt,
    reportedGaapTaxes,
    reportedGaapNetIncome,
    reportedGaapNetMargin,
    reportedEbitda,
    adjustedEbitda,
    ebitdaReconciliationDelta,
    trueCoreEbit,
    trueCoreEbitMargin,
    trueUnleveredFcfApprox,
    ebitdaVsFcfIllusionGap,
    isFakeProfitTrap,
  };
}

/**
 * Three canonical business-model margin presets (SaaS vs Retail vs Manufacturing).
 */
export const INCOME_STATEMENT_PRESETS: Record<'saas' | 'retail' | 'manufacturing', IncomeStatementInput> = {
  saas: {
    id: 'preset-saas',
    name: '云端 SaaS 软件公司（高毛利 / 高研发 / 高 SBC）',
    archetype: 'saas',
    revenue: 1000,
    cogsPct: 0.2,
    rdPct: 0.25,
    sgaPct: 0.26,
    daPct: 0.04,
    sbcPct: 0.1,
    maintenanceCapex: 45,
    interestExpense: 5,
    taxRate: 0.21,
    oneTimeGain: 0,
    capitalizedOpexDistortion: 0,
    addBackSbcInAdjustedEbitda: true,
  },
  retail: {
    id: 'preset-retail',
    name: '仓储会员零售商（低毛利 / 高周转低费用）',
    archetype: 'retail',
    revenue: 1000,
    cogsPct: 0.85,
    rdPct: 0,
    sgaPct: 0.095,
    daPct: 0.015,
    sbcPct: 0.002,
    maintenanceCapex: 18,
    interestExpense: 4,
    taxRate: 0.25,
    oneTimeGain: 0,
    capitalizedOpexDistortion: 0,
    addBackSbcInAdjustedEbitda: false,
  },
  manufacturing: {
    id: 'preset-mfg',
    name: '精密设备制造商（中等毛利 / 重折旧与高资本开支）',
    archetype: 'manufacturing',
    revenue: 1000,
    cogsPct: 0.62,
    rdPct: 0.06,
    sgaPct: 0.11,
    daPct: 0.08,
    sbcPct: 0.01,
    maintenanceCapex: 95,
    interestExpense: 15,
    taxRate: 0.25,
    oneTimeGain: 0,
    capitalizedOpexDistortion: 0,
    addBackSbcInAdjustedEbitda: false,
  },
};

export const CLEAR_LAKE_INCOME_BENCHMARK = {
  grossSales: 126000,
  salesReturnsAndAllowances: 6000,
  netSales: 120000,
  cogs: 60000,
  grossProfit: 60000,
  operatingExpenses: 17000,
  operatingIncome: 43000,
  netIncome: 35000,
  citation: '[OPF, p.142-146]',
} as const;

export interface DistortedPnlProfile {
  profile: IncomeStatementInput;
  description: string;
  trueCoreIsHealthy: boolean;
}

/**
 * Three distorted P&L profiles for Lesson 3 Challenge (`ch-03-strip-one-time-fluff`):
 * - Profile A: Looks profitable via one-time asset sale (+180), actually bleeding core losses (-6% EBIT margin)
 * - Profile B: Looks great on "Adjusted EBITDA" (+22%) & capitalized OpEx (+120), actually barely profitable (+3% core EBIT margin)
 * - Profile C: Clean genuine compounder with noisy one-time litigation cost or modest SBC, true core EBIT margin = 15% >= 12%
 */
export const DISTORTED_PNL_PROFILES: readonly DistortedPnlProfile[] = [
  {
    profile: {
      id: 'distorted-a',
      name: '甲公司：卖厂扭亏的“纸面盈利王”',
      archetype: 'distorted',
      revenue: 1000,
      cogsPct: 0.72,
      rdPct: 0.04,
      sgaPct: 0.23,
      daPct: 0.05,
      sbcPct: 0.02,
      maintenanceCapex: 55,
      interestExpense: 20,
      taxRate: 0.25,
      oneTimeGain: 180,
      capitalizedOpexDistortion: 0,
      addBackSbcInAdjustedEbitda: true,
    },
    description: 'GAAP 净利润高达 +75，但含 180 万元一次性卖地利得，核心营业利润率仅 -6%。',
    trueCoreIsHealthy: false,
  },
  {
    profile: {
      id: 'distorted-b',
      name: '乙公司：把日常费用塞进资产负债表的“Adj-EBITDA 魔术师”',
      archetype: 'distorted',
      revenue: 1000,
      cogsPct: 0.52,
      rdPct: 0.14,
      sgaPct: 0.18,
      daPct: 0.05,
      sbcPct: 0.08,
      maintenanceCapex: 60,
      interestExpense: 15,
      taxRate: 0.25,
      oneTimeGain: 0,
      capitalizedOpexDistortion: 120,
      addBackSbcInAdjustedEbitda: true,
    },
    description: 'Adjusted EBITDA 率高达 28%，但剔除虚构资本化费用与股权激励后核心营业利润率仅 3%。',
    trueCoreIsHealthy: false,
  },
  {
    profile: {
      id: 'distorted-c',
      name: '丙公司：被真实费用遮住的“稳健核心造血者”',
      archetype: 'distorted',
      revenue: 1000,
      cogsPct: 0.48,
      rdPct: 0.12,
      sgaPct: 0.16,
      daPct: 0.05,
      sbcPct: 0.04,
      maintenanceCapex: 50,
      interestExpense: 10,
      taxRate: 0.25,
      oneTimeGain: 0,
      capitalizedOpexDistortion: 0,
      addBackSbcInAdjustedEbitda: true,
    },
    description: '未玩资本化魔术、无一次性卖资产粉饰，扣完研发与 SBC 后真实核心营业利润率仍有 15%。',
    trueCoreIsHealthy: true,
  },
];

export interface L03ChallengeInput {
  /** Selected sustainable winner profile id */
  selectedWinnerId: string;
  /** Profile ids flagged by the learner as fake-profit / accounting-distortion traps */
  flaggedTrapIds: readonly string[];
  /** Whether the learner stripped one-time gains, SBC add-backs, and capitalized OpEx in the inspector */
  strippedOneTimeGain: boolean;
  strippedSbcAddBack: boolean;
  reversedCapitalizedOpex: boolean;
}

export interface L03ChallengeEvaluation {
  isSolved: boolean;
  checklist: ChallengeCheckItem[];
  progressLabel: string;
  winnerCoreMargin: number;
}

/**
 * Evaluator for Lesson 3 Challenge (`ch-03-strip-one-time-fluff`).
 */
export function evaluateL03StripFluffChallenge(input: L03ChallengeInput): L03ChallengeEvaluation {
  const analyses = DISTORTED_PNL_PROFILES.map((p) => ({
    id: p.profile.id,
    anatomy: analyzeIncomeStatement(p.profile),
  }));
  const byId = new Map(analyses.map((a) => [a.id, a.anatomy]));

  const filtersApplied =
    input.strippedOneTimeGain && input.strippedSbcAddBack && input.reversedCapitalizedOpex;
  const flaggedA = input.flaggedTrapIds.includes('distorted-a');
  const flaggedB = input.flaggedTrapIds.includes('distorted-b');
  const noFalseFlagC = !input.flaggedTrapIds.includes('distorted-c');
  const trapsFlaggedMet = flaggedA && flaggedB && noFalseFlagC;

  const pickedAnatomy = byId.get(input.selectedWinnerId);
  const winnerCoreMargin = pickedAnatomy ? pickedAnatomy.trueCoreEbitMargin : 0;
  const winnerMet = input.selectedWinnerId === 'distorted-c' && winnerCoreMargin >= 0.12;

  const isSolved = filtersApplied && trapsFlaggedMet && winnerMet;

  return {
    isSolved,
    checklist: [
      { label: '开启三大挤水分开关（剔除一次性利得 + 还原 SBC 费用 + 还原资本化费用）', met: filtersApplied },
      { label: '精准标记甲（一次性卖产伪盈利）与乙（资本化/Adj-EBITDA 幻术）为排雷陷阱，不误杀丙', met: trapsFlaggedMet },
      { label: '选出真实可持续核心营业利润率 ≥ 12% 的健康公司', met: winnerMet },
    ],
    progressLabel: `已选公司真实核心营业利润率 ${(winnerCoreMargin * 100).toFixed(1)}%（目标 ≥ 12%）`,
    winnerCoreMargin,
  };
}
