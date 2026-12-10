/**
 * Lesson 6: DuPont Decomposition, ROE Quality & Financial Leverage Reversal
 *
 * Epistemic grounding:
 * - [会计/数学恒等式与制度硬规则] 3-factor and 5-factor DuPont identities and exact
 *   accounting return decomposition (`[OPF, p.193-196]`, `[OFA, Appendix A]`).
 * - [会计/数学恒等式与制度硬规则] Consistent tax-basis financial leverage identity:
 *     ROE = (1 - t) * [ROA_pretax + (D / E) * (ROA_pretax - Kd_pretax)]
 *         = ROA_aftertax_unlevered + (D / E) * (ROA_aftertax_unlevered - Kd_aftertax)
 * - [实证统计规律] Damodaran 2020 US industry ROE dispersion (`[OPF, Table 6.1, p.194-195]`).
 */

import type { ChallengeCheckItem } from '../../../shell/types';

export interface DupointCompanyInputs {
  sales: number;
  ebit: number;
  interestExpense: number;
  /** Effective tax rate in [0, 1). */
  taxRate: number;
  totalAssets: number;
  totalDebt: number;
  equity: number;
}

export interface DupontDecompositionResult {
  valid: boolean;
  reason: string | null;
  sales: number;
  ebit: number;
  interestExpense: number;
  ebt: number;
  taxes: number;
  netIncome: number;
  totalAssets: number;
  totalDebt: number;
  equity: number;
  debtToEquity: number;
  /** Direct Net Income / Equity. */
  roeDirect: number | null;
  /** 3-Factor DuPont components. */
  netMargin: number | null;
  assetTurnover: number | null;
  equityMultiplier: number | null;
  roe3Factor: number | null;
  /** 5-Factor DuPont components. */
  taxBurden: number | null;
  interestBurden: number | null;
  ebitMargin: number | null;
  roe5Factor: number | null;
  /** Consistent tax-basis leverage mechanics. */
  roaNetIncome: number | null;
  roaPretax: number | null;
  roaAfterTaxUnlevered: number | null;
  kdPretax: number | null;
  kdAfterTax: number | null;
  /** True iff ROA_pretax > Kd_pretax (equivalently ROA_aftertax_unlevered > Kd_aftertax). */
  leverageAccretive: boolean | null;
  /** ROE implied by the leverage identity (1 - t) * [ROA_pretax + (D/E)*(ROA_pretax - Kd_pretax)]. */
  roeLeverageIdentity: number | null;
  interestCoverage: number | null;
  equityWipedOut: boolean;
}

export interface DupontPresetProfile {
  id: string;
  name: string;
  subtitle: string;
  citation: string;
  inputs: DupointCompanyInputs;
}

export interface IndustryRoeBenchmark {
  industry: string;
  roePct: number;
  note: string;
}

/**
 * Damodaran (2020) US Industry ROE Benchmarks (`[OPF, Table 6.1, p.194-195]`).
 */
export const DAMODARAN_2020_INDUSTRY_ROE: readonly IndustryRoeBenchmark[] = [
  { industry: 'Hospitals / Health Care Facilities', roePct: 70.64, note: '极高资本效率与行业结构分化' },
  { industry: 'Financial Services (Nonbanking)', roePct: 64.28, note: '轻资产手续费或高杠杆结构' },
  { industry: 'Retail (Grocery)', roePct: 30.63, note: '薄利高频周转典范' },
  { industry: 'Software (Systems & Applications)', roePct: 28.09, note: '高毛利、轻有形资产' },
  { industry: 'Retail (Online)', roePct: 27.05, note: 'Clear Lake 精确对标参照之一' },
  { industry: 'Retail (General)', roePct: 20.64, note: '综合零售平均水平' },
  { industry: 'Recreational Products', roePct: 12.56, note: '宽泛大类（易造成误判冠军的“软基准”）' },
  { industry: 'Banking', roePct: 8.22, note: '极高权益乘数但受低资产收益率与拨备拖累' },
  { industry: 'Air Transportation', roePct: -47.03, note: '重资产+高固定成本+高杠杆在冲击下的负向放大' },
] as const;

export const DUPONT_INDUSTRY_PRESETS: readonly DupontPresetProfile[] = [
  {
    id: 'clear-lake',
    name: 'Clear Lake Sporting Goods',
    subtitle: 'OpenStax 基准零售案例：ROE 26.4%（净利率 29.2% × 周转 0.53x × 杠杆 1.70x）',
    citation: '[OPF, p.142-158, p.186, p.192-194]',
    inputs: {
      sales: 120_000,
      ebit: 43_000,
      interestExpense: 2_000,
      taxRate: 6_000 / 41_000,
      totalAssets: 225_000,
      totalDebt: 92_500,
      equity: 132_500,
    },
  },
  {
    id: 'luxury-moat',
    name: '高毛利护城河型（奢侈品/软件）',
    subtitle: '靠定价权与高净利率驱动，几乎不依赖财务杠杆',
    citation: '[OPF, p.193-195]',
    inputs: {
      sales: 1_000,
      ebit: 340,
      interestExpense: 12,
      taxRate: 0.25,
      totalAssets: 1_150,
      totalDebt: 300,
      equity: 850,
    },
  },
  {
    id: 'costco-turnover',
    name: '薄利高周转型（会员制仓储零售）',
    subtitle: '净利率仅 ~2.8%，全靠 3.3x 高资产周转与负营运资本支撑高 ROE',
    citation: '[OPF, p.193-195]',
    inputs: {
      sales: 3_800,
      ebit: 155,
      interestExpense: 15,
      taxRate: 0.24,
      totalAssets: 1_150,
      totalDebt: 750,
      equity: 400,
    },
  },
  {
    id: 'lehman-leverage',
    name: '极高杠杆危机型（31x 权益乘数警示）',
    subtitle: '低资产收益率仅靠 31x 杠杆硬撑出 18.8% 表面 ROE，资产跌 3.5% 即资不抵债',
    citation: '[OFA, p.900-901; OPF, p.193-196]',
    inputs: {
      sales: 600,
      ebit: 165,
      interestExpense: 140,
      taxRate: 0.25,
      totalAssets: 3_100,
      totalDebt: 3_000,
      equity: 100,
    },
  },
] as const;

/**
 * Computes exact 3-factor DuPont, 5-factor DuPont, and consistent tax-basis leverage equation.
 */
export function decomposeDupontRoe(inputs: DupointCompanyInputs): DupontDecompositionResult {
  const { sales, ebit, interestExpense, taxRate, totalAssets, totalDebt, equity } = inputs;
  if (
    !Number.isFinite(sales) ||
    !Number.isFinite(ebit) ||
    !Number.isFinite(interestExpense) ||
    !Number.isFinite(taxRate) ||
    !Number.isFinite(totalAssets) ||
    !Number.isFinite(totalDebt) ||
    !Number.isFinite(equity)
  ) {
    throw new Error('All DuPont inputs must be finite numbers');
  }
  if (taxRate < 0 || taxRate >= 1) {
    throw new Error('taxRate must be in [0, 1)');
  }
  if (sales <= 0 || totalAssets <= 0 || equity <= 0 || totalDebt < 0) {
    return {
      valid: false,
      reason: 'Sales, totalAssets, and equity must be strictly positive, and totalDebt >= 0.',
      sales,
      ebit,
      interestExpense,
      ebt: ebit - interestExpense,
      taxes: 0,
      netIncome: 0,
      totalAssets,
      totalDebt,
      equity,
      debtToEquity: equity > 0 ? totalDebt / equity : 0,
      roeDirect: null,
      netMargin: null,
      assetTurnover: null,
      equityMultiplier: null,
      roe3Factor: null,
      taxBurden: null,
      interestBurden: null,
      ebitMargin: null,
      roe5Factor: null,
      roaNetIncome: null,
      roaPretax: null,
      roaAfterTaxUnlevered: null,
      kdPretax: null,
      kdAfterTax: null,
      leverageAccretive: null,
      roeLeverageIdentity: null,
      interestCoverage: null,
      equityWipedOut: equity <= 0,
    };
  }

  const ebt = ebit - interestExpense;
  // Consistent linear tax rate across positive & loss-carryback tax shield EBT so the
  // analytical leverage identity ROE = (1-t)*[ROA_pretax + (D/E)*(ROA_pretax - Kd_pretax)] holds identically.
  const taxes = ebt * taxRate;
  const netIncome = ebt - taxes;

  const debtToEquity = totalDebt / equity;
  const roeDirect = netIncome / equity;
  const netMargin = netIncome / sales;
  const assetTurnover = sales / totalAssets;
  const equityMultiplier = totalAssets / equity;
  const roe3Factor = netMargin * assetTurnover * equityMultiplier;

  const ebitMargin = ebit / sales;
  const interestBurden = Math.abs(ebit) > 1e-12 ? ebt / ebit : null;
  const taxBurden = Math.abs(ebt) > 1e-12 ? netIncome / ebt : null;
  const roe5Factor =
    taxBurden !== null && interestBurden !== null
      ? taxBurden * interestBurden * ebitMargin * assetTurnover * equityMultiplier
      : null;

  const roaNetIncome = netIncome / totalAssets;
  const roaPretax = ebit / totalAssets;
  const roaAfterTaxUnlevered = roaPretax * (1 - taxRate);
  const kdPretax = totalDebt > 0 ? interestExpense / totalDebt : 0;
  const kdAfterTax = kdPretax * (1 - taxRate);

  const leverageAccretive = totalDebt > 0 ? roaPretax > kdPretax : null;
  // Exact when totalAssets === totalDebt + equity; we measure debt-funded leverage on totalAssets = debt + equity
  // or using actual (totalAssets - equity)/equity when non-debt liabilities are 0.
  const implicitLeverageRatio = (totalAssets - equity) / equity;
  const effectiveKdPretax = totalAssets - equity > 0 ? interestExpense / (totalAssets - equity) : 0;
  const roeLeverageIdentity =
    (1 - taxRate) * (roaPretax + implicitLeverageRatio * (roaPretax - effectiveKdPretax));

  const interestCoverage = interestExpense > 0 ? ebit / interestExpense : null;
  const equityWipedOut = equity + netIncome <= 0;

  return {
    valid: true,
    reason: null,
    sales,
    ebit,
    interestExpense,
    ebt,
    taxes,
    netIncome,
    totalAssets,
    totalDebt,
    equity,
    debtToEquity,
    roeDirect,
    netMargin,
    assetTurnover,
    equityMultiplier,
    roe3Factor,
    taxBurden,
    interestBurden,
    ebitMargin,
    roe5Factor,
    roaNetIncome,
    roaPretax,
    roaAfterTaxUnlevered,
    kdPretax,
    kdAfterTax,
    leverageAccretive,
    roeLeverageIdentity,
    interestCoverage,
    equityWipedOut,
  };
}

export interface LeverageSweepParams {
  totalAssets: number;
  roaPretax: number;
  kdPretax: number;
  taxRate: number;
  debtToEquityValues?: readonly number[];
}

export interface LeverageSweepPoint {
  debtToEquity: number;
  equityMultiplier: number;
  debt: number;
  equity: number;
  ebit: number;
  interestExpense: number;
  netIncome: number;
  roe: number;
  roaAfterTaxUnlevered: number;
  kdAfterTax: number;
  leverageAccretive: boolean;
}

/**
 * Generates a clean consistent-tax-basis leverage curve showing:
 * - ROE increases linearly with D/E iff ROA_pretax > Kd_pretax (ROA_aftertax_unlevered > Kd_aftertax).
 * - ROE collapses linearly with D/E iff ROA_pretax < Kd_pretax.
 */
export function simulateLeverageReversalCurve(params: LeverageSweepParams): LeverageSweepPoint[] {
  const { totalAssets, roaPretax, kdPretax, taxRate } = params;
  if (totalAssets <= 0 || !Number.isFinite(totalAssets)) {
    throw new Error('totalAssets must be > 0');
  }
  if (taxRate < 0 || taxRate >= 1) {
    throw new Error('taxRate must be in [0, 1)');
  }
  const deList = params.debtToEquityValues ?? [0, 0.5, 1.0, 1.5, 2.0, 3.0, 4.0, 5.0];
  const roaAfterTaxUnlevered = roaPretax * (1 - taxRate);
  const kdAfterTax = kdPretax * (1 - taxRate);
  const accretive = roaPretax > kdPretax;

  return deList.map((de) => {
    const safeDe = Math.max(0, de);
    const equityMultiplier = 1 + safeDe;
    const equity = totalAssets / equityMultiplier;
    const debt = totalAssets - equity;
    const ebit = totalAssets * roaPretax;
    const interestExpense = debt * kdPretax;
    const netIncome = (ebit - interestExpense) * (1 - taxRate);
    const roe = (1 - taxRate) * (roaPretax + safeDe * (roaPretax - kdPretax));

    return {
      debtToEquity: safeDe,
      equityMultiplier,
      debt,
      equity,
      ebit,
      interestExpense,
      netIncome,
      roe,
      roaAfterTaxUnlevered,
      kdAfterTax,
      leverageAccretive: accretive,
    };
  });
}

export interface DupontOperatingDriverParams {
  sales: number;
  ebitMargin: number;
  assetTurnover: number;
  /** D/E ratio where EquityMultiplier = 1 + debtToEquity (assuming capital = Debt + Equity). */
  debtToEquity: number;
  kdPretax: number;
  taxRate: number;
}

export interface DupontStressComparison {
  baseline: DupontDecompositionResult;
  stressed: DupontDecompositionResult;
  ebitShockPct: number;
}

/**
 * Evaluates a company defined by operating drivers (EBIT margin, asset turnover, D/E)
 * both in baseline and under an EBIT shock (e.g. -30% recession).
 */
export function evaluateOperatingDupontWithShock(
  params: DupontOperatingDriverParams,
  ebitShockPct = -0.3,
): DupontStressComparison {
  if (params.assetTurnover <= 0 || params.sales <= 0) {
    throw new Error('sales and assetTurnover must be > 0');
  }
  if (params.debtToEquity < 0) {
    throw new Error('debtToEquity must be >= 0');
  }

  const totalAssets = params.sales / params.assetTurnover;
  const equity = totalAssets / (1 + params.debtToEquity);
  const totalDebt = totalAssets - equity;
  const baseEbit = params.sales * params.ebitMargin;
  const interestExpense = totalDebt * params.kdPretax;

  const baseline = decomposeDupontRoe({
    sales: params.sales,
    ebit: baseEbit,
    interestExpense,
    taxRate: params.taxRate,
    totalAssets,
    totalDebt,
    equity,
  });

  const stressed = decomposeDupontRoe({
    sales: params.sales * (1 + ebitShockPct * 0.5),
    ebit: baseEbit * (1 + ebitShockPct),
    interestExpense,
    taxRate: params.taxRate,
    totalAssets,
    totalDebt,
    equity,
  });

  return {
    baseline,
    stressed,
    ebitShockPct,
  };
}

// ===== L06 Challenge Evaluator =====

export interface L06ChallengeInput {
  ebitMargin: number;
  assetTurnover: number;
  debtToEquity: number;
  kdPretax: number;
  taxRate: number;
}

export interface L06ChallengeEvaluation {
  isSolved: boolean;
  checklist: ChallengeCheckItem[];
  progressLabel: string;
  baselineRoe: number;
  stressedRoe: number;
  equityMultiplier: number;
}

/**
 * Initial L06 dilemma: superficially elevated ROE built on heavy leverage (3.5x EM)
 * with mediocre margins and turnover; crashes below 10% under a -30% EBIT shock.
 */
export const L06_DEFAULT_CHALLENGE_INPUT: L06ChallengeInput = {
  ebitMargin: 0.09,
  assetTurnover: 0.9,
  debtToEquity: 2.5, // EquityMultiplier = 3.5x > 2.2x
  kdPretax: 0.06,
  taxRate: 0.25,
};

export function evaluateL06Challenge(input: L06ChallengeInput): L06ChallengeEvaluation {
  const { baseline, stressed } = evaluateOperatingDupontWithShock(
    {
      sales: 1000,
      ebitMargin: input.ebitMargin,
      assetTurnover: input.assetTurnover,
      debtToEquity: input.debtToEquity,
      kdPretax: input.kdPretax,
      taxRate: input.taxRate,
    },
    -0.3,
  );

  const baselineRoe = baseline.roe3Factor ?? 0;
  const stressedRoe = stressed.roe3Factor ?? 0;
  const equityMultiplier = baseline.equityMultiplier ?? 1 + input.debtToEquity;

  const roeTargetMet = baselineRoe >= 0.18 - 1e-9;
  const leverageDisciplined = equityMultiplier <= 2.2 + 1e-9;
  const stressResilient = stressedRoe >= 0.10 - 1e-9;

  const isSolved = roeTargetMet && leverageDisciplined && stressResilient;

  return {
    isSolved,
    baselineRoe,
    stressedRoe,
    equityMultiplier,
    checklist: [
      {
        label: '靠经营效率与盈利能力把基准 ROE 提升至 ≥ 18.0%',
        met: roeTargetMet,
      },
      {
        label: '拒绝借债注水：保持权益乘数 Equity Multiplier ≤ 2.20x（D/E ≤ 1.20）',
        met: leverageDisciplined,
      },
      {
        label: '抗压测试通过：EBIT 下滑 -30% 后 ROE 仍稳守 ≥ 10.0%',
        met: stressResilient,
      },
    ],
    progressLabel: `基准 ROE：${(baselineRoe * 100).toFixed(1)}%（目标 ≥ 18%） · 权益乘数：${equityMultiplier.toFixed(2)}x（≤ 2.20x） · -30% 压测 ROE：${(stressedRoe * 100).toFixed(1)}%`,
  };
}
