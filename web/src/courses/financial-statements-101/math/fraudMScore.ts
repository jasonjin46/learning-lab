/**
 * Lesson 10: Forensic Financial Screening — Beneish 8-Variable M-Score & Audit Dossiers
 *
 * SOURCE HONESTY & EPISTEMIC STATUS:
 * - [外部学界通行排雷模型 — 原论文未落盘精读]:
 *   The 8-variable Probit M-Score coefficients and thresholds (-2.22 / -1.78) below implement the
 *   widely used standard academic definition from Messod D. Beneish (1999), "The Detection of
 *   Earnings Manipulation". Because the original journal PDF is paywalled / HTTP 403 restricted,
 *   the original paper was NOT ingested into `sources/financial-statements-101/` and is
 *   transparently logged in `sources/financial-statements-101/MISSING_SOURCES.md`.
 * - [会计/数学恒等式与制度硬规则] SEC 10-K audit boundaries & Non-GAAP reconciliation rules
 *   (`[SEC-10K, p.1-6]`, `[SEC-BG, L125-170]`).
 */

import type { ChallengeCheckItem } from '../../../shell/types';

export const BENEISH_MODEL_METADATA = {
  epistemicTag: '外部学界通行排雷模型 — 原论文未落盘精读',
  citationNote:
    'Beneish (1999) 8-variable Probit M-Score 标准学界公开模型定义；原论文 PDF 因付费墙/403 阻断未落盘，已按铁律 2 如实登记于 sources/financial-statements-101/MISSING_SOURCES.md。',
  strictWatchCutoff: -2.22,
  manipulationCutoff: -1.78,
} as const;

export const BENEISH_THRESHOLD_STRICT = -2.22;
export const BENEISH_THRESHOLD_MANIPULATION = -1.78;

export const BENEISH_COEFFICIENTS = {
  intercept: -4.84,
  dsri: 0.92,
  gmi: 0.528,
  aqi: 0.404,
  sgi: 0.892,
  depi: 0.115,
  sgai: -0.172,
  tata: 4.679,
  lvgi: -0.327,
} as const;

export interface BeneishIndices {
  /** Days Sales in Receivables Index: (AR_t / Sales_t) / (AR_{t-1} / Sales_{t-1}) */
  dsri: number;
  /** Gross Margin Index: GM_{t-1} / GM_t */
  gmi: number;
  /** Asset Quality Index: [1 - (CA_t + PPE_t)/TA_t] / [1 - (CA_{t-1} + PPE_{t-1})/TA_{t-1}] */
  aqi: number;
  /** Sales Growth Index: Sales_t / Sales_{t-1} */
  sgi: number;
  /** Depreciation Index: DeprRate_{t-1} / DeprRate_t */
  depi: number;
  /** SG&A Expense Index: (SGA_t / Sales_t) / (SGA_{t-1} / Sales_{t-1}) */
  sgai: number;
  /** Leverage Index: [(LTD_t + CL_t)/TA_t] / [(LTD_{t-1} + CL_{t-1})/TA_{t-1}] */
  lvgi: number;
  /** Total Accruals to Total Assets: (IncomeFromContOps_t - CFO_t) / TA_t */
  tata: number;
}

export interface BeneishFinancialInputs {
  salesCurr: number;
  salesPrev: number;
  receivablesCurr: number;
  receivablesPrev: number;
  cogsCurr: number;
  cogsPrev: number;
  currentAssetsCurr: number;
  currentAssetsPrev: number;
  ppeCurr: number;
  ppePrev: number;
  totalAssetsCurr: number;
  totalAssetsPrev: number;
  depreciationCurr: number;
  depreciationPrev: number;
  sgaCurr: number;
  sgaPrev: number;
  ltDebtCurr: number;
  ltDebtPrev: number;
  currentLiabilitiesCurr: number;
  currentLiabilitiesPrev: number;
  incomeFromContinuingOpsCurr: number;
  cfoCurr: number;
  capexCurr?: number;
}

export type BeneishRiskBand = 'low-risk' | 'watch-zone' | 'high-manipulation-risk';

export interface BeneishContributionItem {
  key: keyof BeneishIndices;
  label: string;
  value: number;
  coefficient: number;
  contribution: number;
  redFlagTriggered: boolean;
}

export interface BeneishMScoreResult {
  indices: BeneishIndices;
  mScore: number;
  riskBand: BeneishRiskBand;
  exceedsStrictWatch: boolean;
  exceedsManipulationCutoff: boolean;
  contributions: BeneishContributionItem[];
  topRiskDriver: keyof BeneishIndices;
  guardWarnings: string[];
}

function safeRatio(
  numerator: number,
  denominator: number,
  fallback: number,
  warningLabel: string,
  warnings: string[],
): number {
  if (!Number.isFinite(denominator) || Math.abs(denominator) < 1e-9) {
    warnings.push(`${warningLabel} 分母为零或近零，已触发除零安全回退 (${fallback})。`);
    return fallback;
  }
  const val = numerator / denominator;
  if (!Number.isFinite(val)) {
    warnings.push(`${warningLabel} 计算结果非有限值，已安全回退 (${fallback})。`);
    return fallback;
  }
  return val;
}

/**
 * Computes the Beneish 8-variable Probit M-Score directly from 8 index values.
 */
export function computeMScoreFromIndices(
  indices: BeneishIndices,
  guardWarnings: string[] = [],
): BeneishMScoreResult {
  const keys: Array<{ key: keyof BeneishIndices; label: string; coeff: number; redFlag: boolean }> =
    [
      { key: 'dsri', label: 'DSRI 应收账款天数指数', coeff: BENEISH_COEFFICIENTS.dsri, redFlag: indices.dsri > 1.3 },
      { key: 'gmi', label: 'GMI 毛利率恶化指数', coeff: BENEISH_COEFFICIENTS.gmi, redFlag: indices.gmi > 1.15 },
      { key: 'aqi', label: 'AQI 资产质量/软资产指数', coeff: BENEISH_COEFFICIENTS.aqi, redFlag: indices.aqi > 1.25 },
      { key: 'sgi', label: 'SGI 营收增速指数', coeff: BENEISH_COEFFICIENTS.sgi, redFlag: indices.sgi > 1.25 },
      { key: 'depi', label: 'DEPI 折旧放缓指数', coeff: BENEISH_COEFFICIENTS.depi, redFlag: indices.depi > 1.15 },
      { key: 'sgai', label: 'SGAI 销管费用指数', coeff: BENEISH_COEFFICIENTS.sgai, redFlag: false },
      { key: 'tata', label: 'TATA 总应计项占总资产', coeff: BENEISH_COEFFICIENTS.tata, redFlag: indices.tata > 0.05 },
      { key: 'lvgi', label: 'LVGI 杠杆指数', coeff: BENEISH_COEFFICIENTS.lvgi, redFlag: indices.lvgi > 1.15 },
    ];

  let mScore = BENEISH_COEFFICIENTS.intercept;
  const contributions: BeneishContributionItem[] = keys.map((item) => {
    const value = indices[item.key];
    if (!Number.isFinite(value)) {
      throw new Error(`Beneish index ${item.key} must be finite`);
    }
    const contribution = item.coeff * value;
    mScore += contribution;
    return {
      key: item.key,
      label: item.label,
      value,
      coefficient: item.coeff,
      contribution,
      redFlagTriggered: item.redFlag,
    };
  });

  // Identify largest positive push toward manipulation relative to a neutral 1.0 (or 0.0 for TATA) baseline
  let topRiskDriver: keyof BeneishIndices = 'dsri';
  let maxExcessPush = -Infinity;
  for (const c of contributions) {
    const neutralBaseline = c.key === 'tata' ? 0 : 1;
    const excessPush = c.coefficient * (c.value - neutralBaseline);
    if (excessPush > maxExcessPush) {
      maxExcessPush = excessPush;
      topRiskDriver = c.key;
    }
  }

  const exceedsManipulationCutoff = mScore > BENEISH_THRESHOLD_MANIPULATION;
  const exceedsStrictWatch = mScore > BENEISH_THRESHOLD_STRICT;
  const riskBand: BeneishRiskBand = exceedsManipulationCutoff
    ? 'high-manipulation-risk'
    : exceedsStrictWatch
      ? 'watch-zone'
      : 'low-risk';

  return {
    indices: { ...indices },
    mScore,
    riskBand,
    exceedsStrictWatch,
    exceedsManipulationCutoff,
    contributions,
    topRiskDriver,
    guardWarnings,
  };
}

/**
 * Computes all 8 Beneish indices and M-Score from two consecutive years of financial statements,
 * with strict zero-division guards on all prior-year denominators.
 */
export function computeBeneishMScore(inputs: BeneishFinancialInputs): BeneishMScoreResult {
  const warnings: string[] = [];

  const arSalesCurr = safeRatio(
    inputs.receivablesCurr,
    inputs.salesCurr,
    0,
    'Current AR/Sales',
    warnings,
  );
  const arSalesPrev = safeRatio(
    inputs.receivablesPrev,
    inputs.salesPrev,
    0,
    'Prior AR/Sales',
    warnings,
  );
  const dsri = safeRatio(arSalesCurr, arSalesPrev, 1.0, 'DSRI', warnings);

  const gmPrev = safeRatio(
    inputs.salesPrev - inputs.cogsPrev,
    inputs.salesPrev,
    0,
    'Prior Gross Margin',
    warnings,
  );
  const gmCurr = safeRatio(
    inputs.salesCurr - inputs.cogsCurr,
    inputs.salesCurr,
    0,
    'Current Gross Margin',
    warnings,
  );
  const gmi = safeRatio(gmPrev, gmCurr, 1.0, 'GMI', warnings);

  const hardAssetRatioCurr = safeRatio(
    inputs.currentAssetsCurr + inputs.ppeCurr,
    inputs.totalAssetsCurr,
    1.0,
    'Current Hard Assets/TA',
    warnings,
  );
  const hardAssetRatioPrev = safeRatio(
    inputs.currentAssetsPrev + inputs.ppePrev,
    inputs.totalAssetsPrev,
    1.0,
    'Prior Hard Assets/TA',
    warnings,
  );
  const softAssetCurr = Math.max(0, 1 - hardAssetRatioCurr);
  const softAssetPrev = Math.max(0, 1 - hardAssetRatioPrev);
  const aqi =
    softAssetPrev < 1e-9
      ? softAssetCurr < 1e-9
        ? 1.0
        : 1.0
      : safeRatio(softAssetCurr, softAssetPrev, 1.0, 'AQI', warnings);
  if (softAssetPrev < 1e-9 && softAssetCurr >= 1e-9) {
    warnings.push('上期非流动软资产比例为零，AQI 已安全回退为 1.0。');
  }

  const sgi = safeRatio(inputs.salesCurr, inputs.salesPrev, 1.0, 'SGI', warnings);

  const deprRatePrev = safeRatio(
    inputs.depreciationPrev,
    inputs.depreciationPrev + inputs.ppePrev,
    0,
    'Prior Depreciation Rate',
    warnings,
  );
  const deprRateCurr = safeRatio(
    inputs.depreciationCurr,
    inputs.depreciationCurr + inputs.ppeCurr,
    0,
    'Current Depreciation Rate',
    warnings,
  );
  const depi = safeRatio(deprRatePrev, deprRateCurr, 1.0, 'DEPI', warnings);

  const sgaSalesCurr = safeRatio(inputs.sgaCurr, inputs.salesCurr, 0, 'Current SGA/Sales', warnings);
  const sgaSalesPrev = safeRatio(inputs.sgaPrev, inputs.salesPrev, 0, 'Prior SGA/Sales', warnings);
  const sgai = safeRatio(sgaSalesCurr, sgaSalesPrev, 1.0, 'SGAI', warnings);

  const levCurr = safeRatio(
    inputs.ltDebtCurr + inputs.currentLiabilitiesCurr,
    inputs.totalAssetsCurr,
    0,
    'Current Leverage',
    warnings,
  );
  const levPrev = safeRatio(
    inputs.ltDebtPrev + inputs.currentLiabilitiesPrev,
    inputs.totalAssetsPrev,
    0,
    'Prior Leverage',
    warnings,
  );
  const lvgi = safeRatio(levCurr, levPrev, 1.0, 'LVGI', warnings);

  const tata = safeRatio(
    inputs.incomeFromContinuingOpsCurr - inputs.cfoCurr,
    inputs.totalAssetsCurr,
    0,
    'TATA',
    warnings,
  );

  return computeMScoreFromIndices(
    { dsri, gmi, aqi, sgi, depi, sgai, lvgi, tata },
    warnings,
  );
}

export type ForensicClassification =
  | 'accrual-manipulator'
  | 'capex-distorted'
  | 'clean-growth';

export interface ForensicCompanyPreset {
  id: 'company-alpha' | 'company-beta' | 'company-gamma';
  name: string;
  anonymousLabel: string;
  trueClassification: ForensicClassification;
  narrativeClues: string[];
  inputs: BeneishFinancialInputs;
  fcfCurr: number;
  mScoreResult: BeneishMScoreResult;
}

function buildPreset(
  id: ForensicCompanyPreset['id'],
  name: string,
  anonymousLabel: string,
  trueClassification: ForensicClassification,
  narrativeClues: string[],
  inputs: BeneishFinancialInputs,
): ForensicCompanyPreset {
  const mScoreResult = computeBeneishMScore(inputs);
  const fcfCurr = inputs.cfoCurr - (inputs.capexCurr ?? 0);
  return {
    id,
    name,
    anonymousLabel,
    trueClassification,
    narrativeClues,
    inputs,
    fcfCurr,
    mScoreResult,
  };
}

/**
 * Three anonymized forensic company dossiers for Lesson 10:
 * - Company Alpha: Channel-stuffing & receivable accrual manipulator (M > -1.78)
 * - Company Beta: Capitalized OpEx / stretched depreciation distortion (watch-zone M + severe FCF deficit)
 * - Company Gamma: Genuine fast grower with strong cash conversion (M < -2.22)
 */
export const FORENSIC_COMPANY_PRESETS: readonly ForensicCompanyPreset[] = [
  buildPreset(
    'company-alpha',
    'Company Alpha（匿名公司 A）',
    '表面营收 +28%、净利润 $160M，但应收账款翻倍且 CFO 为负',
    'accrual-manipulator',
    [
      '营收同比增长 28%（SGI = 1.28），但应收账款从 $120M 暴涨 113% 至 $256M（DSRI = 1.67）',
      '毛利率从 40% 跌至 32%（GMI = 1.25），暗示靠激进降价与向渠道压货冲业绩',
      '净利润高达 +$160M，经营现金流 CFO 却为 -$55M（TATA = +0.139），利润全停在白条里',
    ],
    {
      salesCurr: 1280,
      salesPrev: 1000,
      receivablesCurr: 256,
      receivablesPrev: 120,
      cogsCurr: 870.4,
      cogsPrev: 600,
      currentAssetsCurr: 550,
      currentAssetsPrev: 400,
      ppeCurr: 700,
      ppePrev: 650,
      totalAssetsCurr: 1550,
      totalAssetsPrev: 1200,
      depreciationCurr: 60,
      depreciationPrev: 65,
      sgaCurr: 217.6,
      sgaPrev: 180,
      ltDebtCurr: 480,
      ltDebtPrev: 300,
      currentLiabilitiesCurr: 280,
      currentLiabilitiesPrev: 200,
      incomeFromContinuingOpsCurr: 160,
      cfoCurr: -55,
      capexCurr: 70,
    },
  ),
  buildPreset(
    'company-beta',
    'Company Beta（匿名公司 B）',
    '表面毛利率上升且 CFO 为正，但递延资产激增、折旧放缓、CapEx 吞噬巨额现金',
    'capex-distorted',
    [
      '非流动软资产/递延项目激增（AQI = 2.06），疑似模仿 WorldCom 将日常成本塞入资本化账户',
      '固定资产折旧率从 10.9% 骤降至 7.1%（DEPI = 1.54），疑似效仿 Waste Management 拉长折旧年限',
      'M-Score = -1.80 踩入严格警戒区（>-2.22），且当年 CapEx $410M 远超折旧 $85M，真实 FCF = -$300M',
    ],
    {
      salesCurr: 1120,
      salesPrev: 1000,
      receivablesCurr: 162.4,
      receivablesPrev: 140,
      cogsCurr: 705.6,
      cogsPrev: 650,
      currentAssetsCurr: 360,
      currentAssetsPrev: 350,
      ppeCurr: 1120,
      ppePrev: 900,
      totalAssetsCurr: 1900,
      totalAssetsPrev: 1400,
      depreciationCurr: 85,
      depreciationPrev: 110,
      sgaCurr: 156.8,
      sgaPrev: 160,
      ltDebtCurr: 680,
      ltDebtPrev: 400,
      currentLiabilitiesCurr: 240,
      currentLiabilitiesPrev: 180,
      incomeFromContinuingOpsCurr: 155,
      cfoCurr: 110,
      capexCurr: 410,
    },
  ),
  buildPreset(
    'company-gamma',
    'Company Gamma（匿名公司 C）',
    '营收同样 +28% 高增长，但回款更快、CFO 高于净利且 FCF 充沛',
    'clean-growth',
    [
      '营收同比 +28%（SGI = 1.28），但应收占营收比反降（DSRI = 0.96），回款健康',
      '毛利率稳中有升（38% → 39%，GMI = 0.97），折旧政策一贯（DEPI = 0.96）',
      '经营现金流 CFO +$210M 大幅高于净利润 +$145M（TATA = -0.049），自由现金流 +$130M',
    ],
    {
      salesCurr: 1280,
      salesPrev: 1000,
      receivablesCurr: 184.32,
      receivablesPrev: 150,
      cogsCurr: 780.8,
      cogsPrev: 620,
      currentAssetsCurr: 560,
      currentAssetsPrev: 450,
      ppeCurr: 590,
      ppePrev: 500,
      totalAssetsCurr: 1320,
      totalAssetsPrev: 1100,
      depreciationCurr: 68,
      depreciationPrev: 55,
      sgaCurr: 217.6,
      sgaPrev: 170,
      ltDebtCurr: 240,
      ltDebtPrev: 220,
      currentLiabilitiesCurr: 210,
      currentLiabilitiesPrev: 180,
      incomeFromContinuingOpsCurr: 145,
      cfoCurr: 210,
      capexCurr: 80,
    },
  ),
] as const;

export interface HistoricalForensicCase {
  id: string;
  company: string;
  period: string;
  mScoreWorkedExample: BeneishMScoreResult;
  lessonLearned: string;
  citation: string;
}

/**
 * Historical calibration illustrations (stylized ratio benchmarks for pedagogy):
 * 1. Enron (2000): M-Score flagged manipulation well before rating agencies downgraded on Nov 28, 2001.
 * 2. Luckin Coffee (2019-2020 $310M fabricated sales/cash): illustrates M-Score blind spot when both
 *    revenue and cash receipts/costs are fabricated simultaneously off-ledger.
 */
export const HISTORICAL_FORENSIC_CASES: readonly HistoricalForensicCase[] = [
  {
    id: 'enron-2000',
    company: '安然（Enron）违约前夕特征画像',
    period: '2000–2001（三大评级机构迟至 2001-11-28 才降至垃圾级，4 天后破产）',
    mScoreWorkedExample: computeMScoreFromIndices({
      dsri: 1.48,
      gmi: 1.18,
      aqi: 1.62,
      sgi: 1.95,
      depi: 1.08,
      sgai: 0.85,
      lvgi: 1.24,
      tata: 0.08,
    }),
    lessonLearned:
      '营收翻倍飙升（SGI）叠加表外/软资产膨胀（AQI）与应收激增（DSRI），使 M-Score 远超 -1.78 警戒线，早于信用评级机构发出预警。',
    citation: '[OPF, p.64-66, p.311-312]；外部模型边界说明见 MISSING_SOURCES.md',
  },
  {
    id: 'luckin-2020-blindspot',
    company: '瑞幸咖啡式“伪造现金+虚构成本”盲区示意',
    period: '2020 年披露约 $310M 虚构交易（模型局限性警示）',
    mScoreWorkedExample: computeMScoreFromIndices({
      dsri: 1.02,
      gmi: 1.01,
      aqi: 1.03,
      sgi: 1.35,
      depi: 1.0,
      sgai: 1.02,
      lvgi: 0.98,
      tata: -0.02,
    }),
    lessonLearned:
      '若造假方同时虚构现金回款与虚构广告/原料费用（而非留存在应收账款或应计利润里），DSRI 与 TATA 可能看起来完全正常（M < -2.22）——证明 M-Score 只是辅助雷达，绝不能替代银行函证与审计底稿核查！',
    citation: '[SEC-10K, p.2-6]；外部模型局限性声明见 CONTROVERSIES_AND_BOUNDARIES.md §6',
  },
] as const;

// ===== L10 Challenge Evaluator =====

export interface L10ChallengeInput {
  classifications: {
    alpha: ForensicClassification | null;
    beta: ForensicClassification | null;
    gamma: ForensicClassification | null;
  };
  /** User-calibrated M-Score alert cutoff (valid disciplined range: [-2.22, -1.78]). */
  alertThreshold: number;
  /** Interactive 8-index diagnostic probe tuned by learner to catch Alpha-style manipulation. */
  probeIndices: BeneishIndices;
}

export interface L10ChallengeEvaluation {
  isSolved: boolean;
  checklist: ChallengeCheckItem[];
  progressLabel: string;
  probeResult: BeneishMScoreResult;
  correctCount: number;
  alphaCaughtByThreshold: boolean;
  gammaZeroFalsePositive: boolean;
}

export const L10_DEFAULT_PROBE_INDICES: BeneishIndices = {
  dsri: 1.0,
  gmi: 1.0,
  aqi: 1.0,
  sgi: 1.15,
  depi: 1.0,
  sgai: 1.0,
  lvgi: 1.0,
  tata: -0.02,
};

export const L10_DEFAULT_CHALLENGE_INPUT: L10ChallengeInput = {
  classifications: {
    alpha: null,
    beta: null,
    gamma: null,
  },
  alertThreshold: -0.5, // Too permissive: misses Alpha (-0.65)!
  probeIndices: { ...L10_DEFAULT_PROBE_INDICES },
};

export function evaluateL10Challenge(input: L10ChallengeInput): L10ChallengeEvaluation {
  const alphaPreset = FORENSIC_COMPANY_PRESETS.find((p) => p.id === 'company-alpha')!;
  const betaPreset = FORENSIC_COMPANY_PRESETS.find((p) => p.id === 'company-beta')!;
  const gammaPreset = FORENSIC_COMPANY_PRESETS.find((p) => p.id === 'company-gamma')!;

  const alphaOk = input.classifications.alpha === alphaPreset.trueClassification;
  const betaOk = input.classifications.beta === betaPreset.trueClassification;
  const gammaOk = input.classifications.gamma === gammaPreset.trueClassification;
  const correctCount = [alphaOk, betaOk, gammaOk].filter(Boolean).length;
  const allClassified = alphaOk && betaOk && gammaOk;

  const thresholdInAcademicBand =
    input.alertThreshold >= BENEISH_THRESHOLD_STRICT - 1e-9 &&
    input.alertThreshold <= BENEISH_THRESHOLD_MANIPULATION + 1e-9;

  const alphaCaughtByThreshold = alphaPreset.mScoreResult.mScore > input.alertThreshold;
  const gammaZeroFalsePositive = gammaPreset.mScoreResult.mScore <= input.alertThreshold;
  const thresholdCalibrated =
    thresholdInAcademicBand && alphaCaughtByThreshold && gammaZeroFalsePositive;

  const probeResult = computeMScoreFromIndices(input.probeIndices);
  const probeTriggeredManipulation = probeResult.mScore > BENEISH_THRESHOLD_MANIPULATION;

  const isSolved = allClassified && thresholdCalibrated && probeTriggeredManipulation;

  return {
    isSolved,
    probeResult,
    correctCount,
    alphaCaughtByThreshold,
    gammaZeroFalsePositive,
    checklist: [
      {
        label: '准确诊断全部 3 家匿名公司档案（Alpha 应计造假 / Beta 资本化扭曲 / Gamma 稳健真成长）',
        met: allClassified,
      },
      {
        label: '将预警红线校准在学界区间 [-2.22, -1.78]，精准捕获 Alpha 且对 Gamma 零误杀',
        met: thresholdCalibrated,
      },
      {
        label: '在 8 因子雷达诊断台拉出触发操纵告警的组合（探针 M-Score > -1.78）',
        met: probeTriggeredManipulation,
      },
    ],
    progressLabel: `档案判定：${correctCount}/3 · 预警线：${input.alertThreshold.toFixed(2)} · 探针 M-Score：${probeResult.mScore.toFixed(2)}（需 > -1.78）`,
  };
}
