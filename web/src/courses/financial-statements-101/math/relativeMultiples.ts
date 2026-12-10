/**
 * Lesson 8: Relative Valuation Multiples, Companion Variables & Valuation Traps
 *
 * Epistemic grounding:
 * - [会计/数学恒等式与制度硬规则] DCF-derived Justified Multiples (`P/E`, `P/B`, `P/S`,
 *   `EV/EBITDA`, `PEG`) and numerator/denominator claim consistency (`[REL2, p.7-55]`).
 * - [实证统计规律] US equity P/E right-skewed distribution (5,994 stocks: arithmetic mean
 *   `72.19` vs median `18.65`, >50% excluded for losses, `[REL2, p.13-16]`), 2-stage PEG = `1.94`
 *   counterexample (`[REL2, p.37-42]`), and Ryder Trucking `EV/EBITDA = 2.81x` vs `5.61x`
 *   capital-intensity trap (`[REL2, p.73-77]`).
 */

import type { ChallengeCheckItem } from '../../../shell/types';

export const MULTIPLE_MIN_SPREAD = 0.0025;

export interface JustifiedMultiplesInputs {
  /** Expected sustainable net profit margin (Net Income / Sales). */
  netMargin: number;
  /** Return on Equity (ROE). */
  roe: number;
  /** Dividend + Buyback payout ratio (if omitted, derived as 1 - growthRate / roe when roe > 0). */
  payoutRatio?: number;
  /** Expected perpetual/steady-state growth rate g. */
  growthRate: number;
  /** Cost of equity Ke. */
  costOfEquity: number;
  /** Effective tax rate for EV/EBITDA derivation. */
  taxRate: number;
  /** Depreciation & Amortization as a fraction of EBITDA. */
  daToEbitda: number;
  /** CapEx + working capital reinvestment as a fraction of EBITDA. */
  reinvestmentToEbitda: number;
  /** Weighted Average Cost of Capital (WACC) for EV/EBITDA. */
  wacc: number;
}

export interface JustifiedMultiplesResult {
  valid: boolean;
  reason: string | null;
  effectivePayoutRatio: number;
  justifiedPe: number | null;
  justifiedForwardPe: number | null;
  justifiedPs: number | null;
  justifiedPb: number | null;
  justifiedPeg: number | null;
  justifiedEvToEbitda: number | null;
  /** Share of EBITDA converted to FCFF after tax and reinvestment. */
  ebitdaToFcffMargin: number;
}

/**
 * Computes theoretical DCF-derived Justified Multiples:
 * - Justified P/E = Payout * (1 + g) / (Ke - g)
 * - Justified P/S = NetMargin * Payout * (1 + g) / (Ke - g) === NetMargin * Justified P/E
 * - Justified P/B = (ROE - g) / (Ke - g)
 * - Justified EV/EBITDA = [((1 - t)*(1 - DA/EBITDA) + DA/EBITDA - Reinv/EBITDA) * (1 + g)] / (WACC - g)
 */
export function computeJustifiedMultiples(
  inputs: JustifiedMultiplesInputs,
): JustifiedMultiplesResult {
  const {
    netMargin,
    roe,
    payoutRatio,
    growthRate,
    costOfEquity,
    taxRate,
    daToEbitda,
    reinvestmentToEbitda,
    wacc,
  } = inputs;

  if (
    !Number.isFinite(netMargin) ||
    !Number.isFinite(roe) ||
    !Number.isFinite(growthRate) ||
    !Number.isFinite(costOfEquity) ||
    !Number.isFinite(taxRate) ||
    !Number.isFinite(daToEbitda) ||
    !Number.isFinite(reinvestmentToEbitda) ||
    !Number.isFinite(wacc)
  ) {
    throw new Error('All justified multiple inputs must be finite');
  }

  const effectivePayoutRatio =
    payoutRatio !== undefined
      ? payoutRatio
      : roe > 1e-6
        ? Math.max(0, 1 - growthRate / roe)
        : 0;

  const keSpread = costOfEquity - growthRate;
  const waccSpread = wacc - growthRate;

  // FCFF / EBITDA = EBIT*(1 - t)/EBITDA + DA/EBITDA - Reinv/EBITDA
  const ebitToEbitda = 1 - daToEbitda;
  const ebitdaToFcffMargin = ebitToEbitda * (1 - taxRate) + daToEbitda - reinvestmentToEbitda;

  if (keSpread < MULTIPLE_MIN_SPREAD - 1e-12 || waccSpread < MULTIPLE_MIN_SPREAD - 1e-12) {
    return {
      valid: false,
      reason: '折现率（Ke 或 WACC）必须严格高于增长率 g 至少 0.25%，否则理论倍数分母奇异。',
      effectivePayoutRatio,
      justifiedPe: null,
      justifiedForwardPe: null,
      justifiedPs: null,
      justifiedPb: null,
      justifiedPeg: null,
      justifiedEvToEbitda: null,
      ebitdaToFcffMargin,
    };
  }

  const justifiedPe = (effectivePayoutRatio * (1 + growthRate)) / keSpread;
  const justifiedForwardPe = effectivePayoutRatio / keSpread;
  const justifiedPs = (netMargin * effectivePayoutRatio * (1 + growthRate)) / keSpread;
  const justifiedPb = (roe - growthRate) / keSpread;
  const justifiedPeg = growthRate > 1e-6 ? justifiedPe / (growthRate * 100) : null;
  const justifiedEvToEbitda = (ebitdaToFcffMargin * (1 + growthRate)) / waccSpread;

  return {
    valid: true,
    reason: null,
    effectivePayoutRatio,
    justifiedPe,
    justifiedForwardPe,
    justifiedPs,
    justifiedPb,
    justifiedPeg,
    justifiedEvToEbitda,
    ebitdaToFcffMargin,
  };
}

export interface TwoStagePegInputs {
  highGrowthRate: number;
  highGrowthYears: number;
  highGrowthPayout: number;
  stableGrowthRate: number;
  stablePayout: number;
  costOfEquity: number;
}

export interface TwoStagePegResult {
  valid: boolean;
  reason: string | null;
  justifiedPe: number | null;
  justifiedPeg: number | null;
}

/**
 * Exact 2-stage DDM P/E and PEG model reproducing Damodaran's `[REL2, p.37-42]` counterexample:
 * (`g1 = 15%, n = 5, payout1 = 25%, g2 = 1.5%, payout2 = 92.5%, Ke = 6.5%` => `PE = 29.15, PEG = 1.94`).
 */
export function computeTwoStageJustifiedPeg(inputs: TwoStagePegInputs): TwoStagePegResult {
  const {
    highGrowthRate,
    highGrowthYears,
    highGrowthPayout,
    stableGrowthRate,
    stablePayout,
    costOfEquity,
  } = inputs;

  if (costOfEquity - stableGrowthRate < MULTIPLE_MIN_SPREAD - 1e-12) {
    return {
      valid: false,
      reason: 'Ke must exceed stableGrowthRate by at least 0.25%.',
      justifiedPe: null,
      justifiedPeg: null,
    };
  }

  const n = Math.max(1, Math.round(highGrowthYears));
  let pvStage1 = 0;
  let eps = 1;
  for (let t = 1; t <= n; t++) {
    eps *= 1 + highGrowthRate;
    const div = eps * highGrowthPayout;
    pvStage1 += div / Math.pow(1 + costOfEquity, t);
  }
  const epsTerminalNext = eps * (1 + stableGrowthRate);
  const divTerminalNext = epsTerminalNext * stablePayout;
  const tv = divTerminalNext / (costOfEquity - stableGrowthRate);
  const pvTerminal = tv / Math.pow(1 + costOfEquity, n);
  const justifiedPe = pvStage1 + pvTerminal;
  const justifiedPeg = highGrowthRate > 1e-6 ? justifiedPe / (highGrowthRate * 100) : null;

  return {
    valid: true,
    reason: null,
    justifiedPe,
    justifiedPeg,
  };
}

export interface CapitalStructureFirmParams {
  enterpriseValue: number;
  ebitda: number;
  depreciation: number;
  debt: number;
  cash: number;
  interestRate: number;
  taxRate: number;
}

export interface CapitalStructureMultiplesResult {
  marketCap: number;
  netDebt: number;
  ebit: number;
  netIncome: number;
  peRatio: number | null;
  evToEbitda: number;
  evToEbit: number | null;
}

/**
 * Demonstrates how changing debt/equity shifts `P/E` while `EV/EBITDA` remains invariant
 * for the same operating enterprise value (`[REL2, p.7-12, p.48-55]`).
 */
export function evaluateCapitalStructureMultiples(
  params: CapitalStructureFirmParams,
): CapitalStructureMultiplesResult {
  const { enterpriseValue, ebitda, depreciation, debt, cash, interestRate, taxRate } = params;
  if (ebitda <= 0 || enterpriseValue <= 0) {
    throw new Error('enterpriseValue and ebitda must be > 0');
  }

  const netDebt = debt - cash;
  const marketCap = enterpriseValue - netDebt;
  const ebit = ebitda - depreciation;
  const interest = debt * interestRate;
  const netIncome = (ebit - interest) * (1 - taxRate);

  return {
    marketCap,
    netDebt,
    ebit,
    netIncome,
    peRatio: marketCap > 0 && netIncome > 0 ? marketCap / netIncome : null,
    evToEbitda: enterpriseValue / ebitda,
    evToEbit: ebit > 0 ? enterpriseValue / ebit : null,
  };
}

export interface CyclicalPeAnalysis {
  stockPrice: number;
  peakEps: number;
  midCycleEps: number;
  troughEps: number;
  peakPe: number;
  normalizedPe: number;
  troughPe: number | null;
  isLowPePeakTrap: boolean;
}

/**
 * Cyclical stock peak-earnings P/E trap analyzer: shows why a "cheap" 5x peak P/E
 * corresponds to an expensive 15x–20x mid-cycle normalized P/E (`[DCF1, p.343; REL2]`).
 */
export function analyzeCyclicalPeTrap(
  stockPrice: number,
  peakEps: number,
  midCycleEps: number,
  troughEps: number,
): CyclicalPeAnalysis {
  if (stockPrice <= 0 || peakEps <= 0 || midCycleEps <= 0) {
    throw new Error('stockPrice, peakEps, and midCycleEps must be > 0');
  }
  const peakPe = stockPrice / peakEps;
  const normalizedPe = stockPrice / midCycleEps;
  const troughPe = troughEps > 0 ? stockPrice / troughEps : null;

  return {
    stockPrice,
    peakEps,
    midCycleEps,
    troughEps,
    peakPe,
    normalizedPe,
    troughPe,
    isLowPePeakTrap: peakPe < 8 && normalizedPe > peakPe * 1.8,
  };
}

export const RYDER_TRUCKING_BENCHMARK = {
  company: 'Ryder System (44 家美国货运与卡车样本)',
  citation: '[REL2, p.73-74]',
  enterpriseValueM: 5158.04,
  ebitdaM: 1838.26,
  reportedEvToEbitda: 5158.04 / 1838.26, // ~2.81x
  industryAvgEvToEbitda: 5.61,
} as const;

export interface CapexEbitdaTrapResult {
  evToEbitda: number;
  ebit: number;
  evToEbit: number | null;
  fcfProxyBeforeTax: number;
  evToEbitdaMinusCapex: number | null;
  capexConsumeRatio: number;
}

/**
 * Exposes the Ryder capital-intensity EV/EBITDA trap by contrasting headline EV/EBITDA
 * with CapEx-adjusted `EV / (EBITDA - MaintCapEx)`.
 */
export function analyzeCapexEbitdaTrap(
  enterpriseValue: number,
  ebitda: number,
  depreciation: number,
  maintenanceCapex: number,
): CapexEbitdaTrapResult {
  if (enterpriseValue <= 0 || ebitda <= 0) {
    throw new Error('enterpriseValue and ebitda must be > 0');
  }
  const ebit = ebitda - depreciation;
  const fcfProxyBeforeTax = ebitda - maintenanceCapex;
  return {
    evToEbitda: enterpriseValue / ebitda,
    ebit,
    evToEbit: ebit > 0 ? enterpriseValue / ebit : null,
    fcfProxyBeforeTax,
    evToEbitdaMinusCapex: fcfProxyBeforeTax > 0 ? enterpriseValue / fcfProxyBeforeTax : null,
    capexConsumeRatio: maintenanceCapex / ebitda,
  };
}

export interface MultipleCandidateProfile {
  id: 'cyclical-peak' | 'marginless-ps' | 'capex-heavy-ryder' | 'quality-compounder';
  name: string;
  sector: string;
  headlineTag: string;
  pricePerShare: number;
  reportedEps: number;
  normalizedEps: number;
  salesPerShare: number;
  bookValuePerShare: number;
  netMargin: number;
  roe: number;
  roic: number;
  wacc: number;
  expectedGrowth: number;
  enterpriseValue: number;
  ebitda: number;
  normalizedEbit: number;
  maintenanceCapex: number;
  netDebt: number;
  headlinePe: number;
  normalizedPe: number;
  psRatio: number;
  pbRatio: number;
  headlineEvEbitda: number;
  capexAdjustedEvMultiple: number;
  normalizedEvEbit: number;
  isTrap: boolean;
  trapReason: string;
}

export const MULTIPLE_TRAP_CANDIDATES: readonly MultipleCandidateProfile[] = [
  {
    id: 'cyclical-peak',
    name: '海运周期巨头 A（峰值盈利陷阱）',
    sector: '大宗商品/周期航运',
    headlineTag: '表面 P/E 仅 4.8x（看似白菜价）',
    pricePerShare: 48,
    reportedEps: 10.0,
    normalizedEps: 2.5,
    salesPerShare: 40,
    bookValuePerShare: 22,
    netMargin: 0.25,
    roe: 0.45,
    roic: 0.08,
    wacc: 0.095,
    expectedGrowth: 0.02,
    enterpriseValue: 5_400,
    ebitda: 1_200,
    normalizedEbit: 330,
    maintenanceCapex: 550,
    netDebt: 600,
    headlinePe: 4.8,
    normalizedPe: 19.2,
    psRatio: 1.2,
    pbRatio: 2.18,
    headlineEvEbitda: 4.5,
    capexAdjustedEvMultiple: 8.31,
    normalizedEvEbit: 16.36,
    isTrap: true,
    trapReason: '景气顶点 EPS $10 属不可持续周期峰值，按中周期 EPS $2.5 正常化后 P/E 高达 19.2x、EV/EBIT 16.4x，且长期 ROIC < WACC。',
  },
  {
    id: 'marginless-ps',
    name: '烧钱电商平台 B（低 P/S 净利率盲区）',
    sector: '低毛利电商/零售',
    headlineTag: '表面 P/S 仅 0.45x（看似极度低估）',
    pricePerShare: 18,
    reportedEps: 0.2,
    normalizedEps: 0.2,
    salesPerShare: 40,
    bookValuePerShare: 9,
    netMargin: 0.005,
    roe: 0.022,
    roic: 0.03,
    wacc: 0.1,
    expectedGrowth: 0.12,
    enterpriseValue: 2_100,
    ebitda: 110,
    normalizedEbit: 35,
    maintenanceCapex: 95,
    netDebt: 300,
    headlinePe: 90.0,
    normalizedPe: 90.0,
    psRatio: 0.45,
    pbRatio: 2.0,
    headlineEvEbitda: 19.09,
    capexAdjustedEvMultiple: 140.0,
    normalizedEvEbit: 60.0,
    isTrap: true,
    trapReason: '0.45x P/S 看似便宜，但净利率仅 0.5%、ROIC 仅 3% << WACC 10%，理论合理 P/S 仅约 0.05x，盲比 P/S 相当于以 90x PE 买微利股。',
  },
  {
    id: 'capex-heavy-ryder',
    name: '重资产物流车队 C（Ryder 式 EV/EBITDA 陷阱）',
    sector: '重资产卡车运输',
    headlineTag: '表面 EV/EBITDA 仅 2.9x（看似半价）',
    pricePerShare: 29,
    reportedEps: 1.8,
    normalizedEps: 1.7,
    salesPerShare: 38,
    bookValuePerShare: 20,
    netMargin: 0.047,
    roe: 0.09,
    roic: 0.065,
    wacc: 0.085,
    expectedGrowth: 0.02,
    enterpriseValue: 5_220,
    ebitda: 1_800,
    normalizedEbit: 360,
    maintenanceCapex: 1_350,
    netDebt: 2_320,
    headlinePe: 16.11,
    normalizedPe: 17.06,
    psRatio: 0.76,
    pbRatio: 1.45,
    headlineEvEbitda: 2.9,
    capexAdjustedEvMultiple: 11.6,
    normalizedEvEbit: 14.5,
    isTrap: true,
    trapReason: '车队老旧重资产行业每年维护性 CapEx 吞噬 75% EBITDA，扣除 CapEx 后 EV/(EBITDA−CapEx) 高达 11.6x，自由现金流枯竭。',
  },
  {
    id: 'quality-compounder',
    name: '精密仪器复利股 D（真正低估的稳健标的）',
    sector: '工业仪器/专精制造',
    headlineTag: '表面 P/E 14.5x（不最便宜但基本面过硬）',
    pricePerShare: 58,
    reportedEps: 4.0,
    normalizedEps: 4.0,
    salesPerShare: 25,
    bookValuePerShare: 18,
    netMargin: 0.16,
    roe: 0.222,
    roic: 0.18,
    wacc: 0.09,
    expectedGrowth: 0.06,
    enterpriseValue: 5_600,
    ebitda: 680,
    normalizedEbit: 550,
    maintenanceCapex: 130,
    netDebt: -200,
    headlinePe: 14.5,
    normalizedPe: 14.5,
    psRatio: 2.32,
    pbRatio: 3.22,
    headlineEvEbitda: 8.24,
    capexAdjustedEvMultiple: 10.18,
    normalizedEvEbit: 10.18,
    isTrap: false,
    trapReason: 'ROIC (18%) 显著高于 WACC (9%)，净利率 16%，净现金且维护性 CapEx 仅占 EBITDA 的 19%；按归一化 EV/EBIT (10.2x) 与合理 PE (>20x) 实为真正低估。',
  },
] as const;

// ===== L08 Challenge Evaluator =====

export interface L08ChallengeInput {
  useNormalizedBasis: boolean;
  deductMaintCapex: boolean;
  selectedCandidateId: MultipleCandidateProfile['id'];
  flaggedTrapIds: MultipleCandidateProfile['id'][];
}

export interface L08ChallengeEvaluation {
  isSolved: boolean;
  checklist: ChallengeCheckItem[];
  progressLabel: string;
  selectedCandidate: MultipleCandidateProfile;
}

export const L08_DEFAULT_CHALLENGE_INPUT: L08ChallengeInput = {
  useNormalizedBasis: false,
  deductMaintCapex: false,
  selectedCandidateId: 'cyclical-peak',
  flaggedTrapIds: [],
};

export function evaluateL08Challenge(input: L08ChallengeInput): L08ChallengeEvaluation {
  const selectedCandidate =
    MULTIPLE_TRAP_CANDIDATES.find((c) => c.id === input.selectedCandidateId) ??
    MULTIPLE_TRAP_CANDIDATES[0];

  const diagnosticLensesActive = input.useNormalizedBasis && input.deductMaintCapex;
  const trueValuePicked =
    selectedCandidate.id === 'quality-compounder' &&
    selectedCandidate.roic > selectedCandidate.wacc;
  const trapsFlaggedCount = input.flaggedTrapIds.filter(
    (id) => id !== 'quality-compounder',
  ).length;
  const cleanNotFalselyFlagged = !input.flaggedTrapIds.includes('quality-compounder');
  const trapsIdentified = trapsFlaggedCount >= 2 && cleanNotFalselyFlagged;

  const isSolved = diagnosticLensesActive && trueValuePicked && trapsIdentified;

  return {
    isSolved,
    selectedCandidate,
    checklist: [
      {
        label: '同时开启「中周期正常化盈利」与「扣除维护性 CapEx」排雷透视镜',
        met: diagnosticLensesActive,
      },
      {
        label: '识破并标记至少 2 家倍数陷阱公司（且不误杀稳健复利股）',
        met: trapsIdentified,
      },
      {
        label: '选中真正低估的 ROIC > WACC 稳健复利股（精密仪器 D）',
        met: trueValuePicked,
      },
    ],
    progressLabel: `已标记陷阱：${trapsFlaggedCount}/3 · 当前选择：${selectedCandidate.name}（正常化 EV/EBIT：${selectedCandidate.normalizedEvEbit.toFixed(1)}x）`,
  };
}
