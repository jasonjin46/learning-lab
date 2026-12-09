/**
 * Module 6 Math Engine: Yield Curve & Estrella-Mishkin (1996) 4-Quarter Recession Probit
 *
 * Primary-source anchoring:
 * - [Doc06-EstrellaMishkin, p.1-6] FRBNY Current Issues Vol. 2 No. 7 (June 1996)
 * - [Doc04-Fed-Explained, p.28-29, 36-37, 42] Term structure transmission & QE/forward guidance
 * - [Doc05-Fed-SVB2023, p.77-78] 2022 SVB misreading of yield-curve inversion (hedge removal)
 *
 * Epistemic classification:
 * - Yield-curve spread & expectations decomposition: [会计/数学恒等式与央行硬机制] / [学派争议/经验法则]
 * - Probit recession probability mapping (1960:Q1-1995:Q1): [实证统计规律]
 *   Note: The 6-page FRBNY brief did not print raw MLE coefficients; alpha & beta below are
 *   reconstructed from all 14 official published points in [Doc06, p.2] (max abs error < 0.13 pp).
 *   Spread MUST be in percentage points on a bond-equivalent basis (10Y Treasury minus 3M T-bill).
 */

import { normalCdf } from './bondCore';

export { normalCdf };

/** Fitted Probit intercept reconstructed from [Doc06-EstrellaMishkin, p.2] (14 official points). */
export const ESTRELLA_MISHKIN_PROBIT_ALPHA = -0.661683;

/** Fitted Probit slope reconstructed from [Doc06-EstrellaMishkin, p.2] (14 official points). */
export const ESTRELLA_MISHKIN_PROBIT_BETA = -0.810332;

/** Non-recession baseline probability ceiling noted in [Doc06-EstrellaMishkin, p.4]. */
export const NON_RECESSION_BASELINE_PROB = 0.10;

export type YieldCurveShape = 'steep' | 'normal' | 'flat' | 'inverted';
export type RecessionSignalLevel = 'baseline' | 'elevated' | 'warning' | 'high-alert';

export interface EstrellaMishkinRow {
  /** 10Y Treasury minus 3M T-bill (bond-equivalent basis), in percentage points */
  spreadPp: number;
  /** Official published 4-quarter-ahead recession probability in [0, 1] */
  officialProb: number;
  /** Official published probability in percent (0-100) */
  officialProbPct: number;
  /** Whether row comes from the 12-row lookup table or the 2 text examples in [Doc06, p.2] */
  kind: 'table' | 'historical-example';
  label: string;
  note: string;
}

/**
 * Exact 12 lookup rows + 2 historical text examples published in [Doc06-EstrellaMishkin, p.2].
 * Sample period: 1960:Q1 - 1995:Q1, k = 4 quarters ahead.
 */
export const ESTRELLA_MISHKIN_TABLE: readonly EstrellaMishkinRow[] = [
  {
    spreadPp: 2.74,
    officialProb: 0.002,
    officialProbPct: 0.2,
    kind: 'historical-example',
    label: '1994:Q3 算例',
    note: '极陡峭正向曲线，1995:Q3 确无衰退 [Doc06, p.2]',
  },
  {
    spreadPp: 1.21,
    officialProb: 0.05,
    officialProbPct: 5,
    kind: 'table',
    label: '官方表 5%',
    note: '正常正向曲线',
  },
  {
    spreadPp: 0.76,
    officialProb: 0.10,
    officialProbPct: 10,
    kind: 'table',
    label: '官方表 10%',
    note: '非衰退期常态基线上沿（通常 <10%）',
  },
  {
    spreadPp: 0.46,
    officialProb: 0.15,
    officialProbPct: 15,
    kind: 'table',
    label: '官方表 15%',
    note: '收益率曲线明显趋平',
  },
  {
    spreadPp: 0.22,
    officialProb: 0.20,
    officialProbPct: 20,
    kind: 'table',
    label: '官方表 20%',
    note: '接近平坦',
  },
  {
    spreadPp: 0.02,
    officialProb: 0.25,
    officialProbPct: 25,
    kind: 'table',
    label: '官方表 25%',
    note: '尚未倒挂，但已显著高于 <10% 非衰退基线 [Doc06, p.4]',
  },
  {
    spreadPp: -0.17,
    officialProb: 0.30,
    officialProbPct: 30,
    kind: 'table',
    label: '官方表 30%',
    note: '轻度倒挂',
  },
  {
    spreadPp: -0.50,
    officialProb: 0.40,
    officialProbPct: 40,
    kind: 'table',
    label: '官方表 40%',
    note: '中度倒挂（仍有 ~60% 概率 4Q 后未陷衰退）',
  },
  {
    spreadPp: -0.82,
    officialProb: 0.50,
    officialProbPct: 50,
    kind: 'table',
    label: '官方表 50%',
    note: '深度倒挂：50% 阈值在 -82 bps，而非 0 bps',
  },
  {
    spreadPp: -1.13,
    officialProb: 0.60,
    officialProbPct: 60,
    kind: 'table',
    label: '官方表 60%',
    note: '深度倒挂',
  },
  {
    spreadPp: -1.46,
    officialProb: 0.70,
    officialProbPct: 70,
    kind: 'table',
    label: '官方表 70%',
    note: '显著深度倒挂',
  },
  {
    spreadPp: -1.85,
    officialProb: 0.80,
    officialProbPct: 80,
    kind: 'table',
    label: '官方表 80%',
    note: '极端倒挂',
  },
  {
    spreadPp: -2.18,
    officialProb: 0.865,
    officialProbPct: 86.5,
    kind: 'historical-example',
    label: '1981:Q1 算例',
    note: '沃尔克紧缩深度倒挂，1982:Q1 确陷衰退 [Doc06, p.2]',
  },
  {
    spreadPp: -2.40,
    officialProb: 0.90,
    officialProbPct: 90,
    kind: 'table',
    label: '官方表 90%',
    note: '极端深度倒挂',
  },
] as const;

export interface HistoricalCurvePreset {
  id: 'volcker_1981_q1' | 'weak_signal_1990_91' | 'steep_1994_q3' | 'svb_misread_2022_23';
  title: string;
  period: string;
  /** 3M T-bill bond-equivalent yield (percentage points) */
  shortRate3m: number;
  /** Expected short-rate path shift from 3M to 10Y (percentage points) */
  expectedPathShift: number;
  /** 10Y term premium component (percentage points) */
  termPremium: number;
  /** Exact target 10Y - 3M spread = expectedPathShift + termPremium (percentage points) */
  referenceSpreadPp: number;
  /** Official or illustrative 4Q probability (%) */
  referenceProbPct: number;
  epistemicTag: '[实证统计规律]' | '[跨文献推论]';
  citation: string;
  summary: string;
  caution: string;
}

/**
 * Curated historical presets strictly grounded in verified Doc03/Doc04/Doc05/Doc06 sources.
 * Iron Law 2 compliance: never fabricates 1966-67 as a [Doc06] citation.
 */
export const HISTORICAL_CURVE_PRESETS: readonly HistoricalCurvePreset[] = [
  {
    id: 'volcker_1981_q1',
    title: '1981:Q1 沃尔克深度倒挂',
    period: '1981:Q1',
    shortRate3m: 15.10,
    expectedPathShift: -2.58,
    termPremium: 0.40,
    referenceSpreadPp: -2.18,
    referenceProbPct: 86.5,
    epistemicTag: '[实证统计规律]',
    citation: '[Doc06-EstrellaMishkin, p.2; Doc03-OpenStax-Macro3e, p.386]',
    summary: '强紧缩货币政策将短端推高至两位数，10Y−3M 深度倒挂至 -2.18 pp，模型提前 4 季度给出 86.5% 衰退概率，1982:Q1 确陷衰退。',
    caution: '即使在强信号样本中，利差也曾在 1981–82 衰退阴影区之前过早触发 ~60% 警报 [Doc06, p.3-4]。',
  },
  {
    id: 'weak_signal_1990_91',
    title: '1990–91 非货币衰退弱信号',
    period: '1989:Q4 → 1990:Q4',
    shortRate3m: 7.90,
    expectedPathShift: -0.48,
    termPremium: 0.50,
    referenceSpreadPp: 0.02,
    referenceProbPct: 25.0,
    epistemicTag: '[实证统计规律]',
    citation: '[Doc06-EstrellaMishkin, p.2, 4]',
    summary: '货币紧缩并非此次衰退主因，且 1990s 利差波动率下降；曲线仅走平至 +0.02 pp（4Q 峰值信号 ~25%），虽远低于 1970s/80s 的 90%+，但仍显著高于 <10% 的常态基线。',
    caution: '切忌把 50% 当成唯一预警线；同时 Stock-Watson 先行指数完全漏报了 1990–91 衰退 [Doc06, p.4]。',
  },
  {
    id: 'steep_1994_q3',
    title: '1994:Q3 陡峭曲线与软着陆',
    period: '1994:Q3',
    shortRate3m: 4.60,
    expectedPathShift: 1.54,
    termPremium: 1.20,
    referenceSpreadPp: 2.74,
    referenceProbPct: 0.2,
    epistemicTag: '[实证统计规律]',
    citation: '[Doc06-EstrellaMishkin, p.2; Doc03-OpenStax-Macro3e, p.386]',
    summary: '10Y−3M 利差高达 +2.74 pp，4 季度前瞻衰退概率仅 0.2%，1995:Q3 美国经济实现罕见软着陆、确无衰退。',
    caution: '陡峭曲线反映低短期衰退概率，但不能预测突发外生冲击。',
  },
  {
    id: 'svb_misread_2022_23',
    title: '2022–23 倒挂滞后与 SVB 误读警示',
    period: '2022–2023',
    shortRate3m: 4.85,
    expectedPathShift: -1.45,
    termPremium: 0.15,
    referenceSpreadPp: -1.30,
    referenceProbPct: 65.2,
    epistemicTag: '[跨文献推论]',
    citation: '[Doc05-Fed-SVB2023, p.77-78; Doc04-Fed-Explained, p.36-37, 42; Doc06, p.4-5]',
    summary: '倒挂后衰退通常滞后 4 个季度甚至更长，期间短端利率仍可能继续暴力上行；2022 年 SVB 管理层因看到曲线倒挂赌降息、于 3 月和 7 月清空防加息对冲，最终在 2023 年 3 月崩盘。',
    caution: '此外，2008 年后央行 QE 与前瞻指引系统性压低长端期限溢价，基于 1960–1995 样本拟合的固定阈值存在体制漂移风险 [跨文献推论]。',
  },
] as const;

export interface YieldCurvePoint {
  tenor: '3M' | '6M' | '1Y' | '2Y' | '5Y' | '10Y' | '30Y';
  years: number;
  /** Total annualized yield (percentage points) */
  yieldPp: number;
  /** Expectations-hypothesis path contribution relative to 3M (percentage points) */
  expectedRateComponentPp: number;
  /** Term-premium contribution relative to 3M (percentage points) */
  termPremiumComponentPp: number;
}

export interface ProbitCurvePoint {
  spreadPp: number;
  probability: number;
  probabilityPct: number;
}

export interface StylizedYieldCurveResult {
  points: YieldCurvePoint[];
  yield3mPp: number;
  yield2yPp: number;
  yield10yPp: number;
  yield30yPp: number;
  /** Exact 10Y - 3M spread in percentage points (= expectedPathShift + termPremium) */
  spread10y3m: number;
  /** Illustrative 10Y - 2Y spread in percentage points */
  spread10y2y: number;
  curveShape: YieldCurveShape;
  /** 4-quarter-ahead recession probability in (0, 1) */
  recessionProb4Q: number;
  /** 4-quarter-ahead recession probability in percent (0, 100) */
  recessionProb4QPct: number;
  signalLevel: RecessionSignalLevel;
  aboveNonRecessionBaseline: boolean;
  /** Full Probit probability curve across spread [-3.0, +3.5] pp */
  probabilityCurve: ProbitCurvePoint[];
}

const TENOR_SPECS: ReadonlyArray<{ tenor: YieldCurvePoint['tenor']; years: number }> = [
  { tenor: '3M', years: 0.25 },
  { tenor: '6M', years: 0.5 },
  { tenor: '1Y', years: 1 },
  { tenor: '2Y', years: 2 },
  { tenor: '5Y', years: 5 },
  { tenor: '10Y', years: 10 },
  { tenor: '30Y', years: 30 },
];

const EXP_MEAN_REVERSION_LAMBDA = 0.35;
const TP_DECAY_KAPPA = 0.22;

function rawExpectationWeight(years: number): number {
  const lt = EXP_MEAN_REVERSION_LAMBDA * years;
  return 1 - (1 - Math.exp(-lt)) / lt;
}

const W_EXP_3M = rawExpectationWeight(0.25);
const W_EXP_10Y = rawExpectationWeight(10);

function normalizedExpectationWeight(years: number): number {
  return (rawExpectationWeight(years) - W_EXP_3M) / (W_EXP_10Y - W_EXP_3M);
}

const W_TP_10Y = 1 - Math.exp(-TP_DECAY_KAPPA * (10 - 0.25));

function normalizedTermPremiumWeight(years: number): number {
  return (1 - Math.exp(-TP_DECAY_KAPPA * (years - 0.25))) / W_TP_10Y;
}

/**
 * Computes the 4-quarter-ahead U.S. recession probability from the 10Y - 3M Treasury spread
 * (bond-equivalent basis, percentage points) using the Estrella & Mishkin (1996) Probit fit:
 *   P(R_{t+4} = 1 | S_t) = Phi(-0.661683 - 0.810332 * S_t)
 *
 * Returns a strictly bounded probability in (0, 1).
 */
export function recessionProbability4Q(spread10yMinus3mPp: number): number {
  if (!Number.isFinite(spread10yMinus3mPp)) {
    throw new RangeError('spread10yMinus3mPp must be a finite number');
  }
  const z =
    ESTRELLA_MISHKIN_PROBIT_ALPHA + ESTRELLA_MISHKIN_PROBIT_BETA * spread10yMinus3mPp;
  const raw = normalCdf(z);
  return Math.min(1 - 1e-12, Math.max(1e-12, raw));
}

/**
 * Classifies yield-curve slope (10Y - 3M spread in percentage points).
 */
export function classifyYieldCurveShape(spread10y3mPp: number): YieldCurveShape {
  if (spread10y3mPp < 0) return 'inverted';
  if (spread10y3mPp < 0.5) return 'flat';
  if (spread10y3mPp < 2.0) return 'normal';
  return 'steep';
}

/**
 * Classifies 4Q recession probability relative to the <10% non-recession baseline [Doc06, p.4].
 */
export function classifyRecessionSignal(prob: number): RecessionSignalLevel {
  if (prob < NON_RECESSION_BASELINE_PROB) return 'baseline';
  if (prob < 0.25) return 'elevated';
  if (prob < 0.5) return 'warning';
  return 'high-alert';
}

/**
 * Generates the smooth Probit recession probability curve across a spread range (default [-3.0, +3.5] pp).
 */
export function buildProbitProbabilityCurve(
  minSpreadPp = -3.0,
  maxSpreadPp = 3.5,
  stepPp = 0.25,
): ProbitCurvePoint[] {
  if (!Number.isFinite(minSpreadPp) || !Number.isFinite(maxSpreadPp) || !Number.isFinite(stepPp)) {
    throw new RangeError('spread curve bounds and step must be finite numbers');
  }
  if (stepPp <= 0 || maxSpreadPp <= minSpreadPp) {
    throw new RangeError('stepPp must be positive and maxSpreadPp must exceed minSpreadPp');
  }

  const points: ProbitCurvePoint[] = [];
  const steps = Math.round((maxSpreadPp - minSpreadPp) / stepPp);
  for (let i = 0; i <= steps; i++) {
    const spreadPp = Number((minSpreadPp + i * stepPp).toFixed(4));
    if (spreadPp > maxSpreadPp + 1e-9) break;
    const probability = recessionProbability4Q(spreadPp);
    points.push({
      spreadPp,
      probability,
      probabilityPct: probability * 100,
    });
  }
  return points;
}

/**
 * Builds a stylized expectations-hypothesis + term-premium yield curve across
 * 3M, 6M, 1Y, 2Y, 5Y, 10Y, and 30Y tenors.
 *
 * All inputs are in percentage points (e.g., shortRate3m = 5.0 means 5.0%):
 * - shortRate3m: current 3-month T-bill yield (bond-equivalent basis)
 * - expectedPathShift: market-expected shift in average short rate by the 10Y horizon
 * - termPremium: 10-year term premium compensating duration & inflation uncertainty
 *
 * By construction:
 *   yield(3M)  === shortRate3m
 *   yield(10Y) === shortRate3m + expectedPathShift + termPremium
 *   spread10y3m === expectedPathShift + termPremium
 */
export function buildStylizedYieldCurve(
  shortRate3m: number,
  expectedPathShift: number,
  termPremium: number,
): StylizedYieldCurveResult {
  if (
    !Number.isFinite(shortRate3m) ||
    !Number.isFinite(expectedPathShift) ||
    !Number.isFinite(termPremium)
  ) {
    throw new RangeError('yield curve inputs must be finite numbers');
  }

  const points: YieldCurvePoint[] = TENOR_SPECS.map(({ tenor, years }) => {
    const expectedRateComponentPp = expectedPathShift * normalizedExpectationWeight(years);
    const termPremiumComponentPp = termPremium * normalizedTermPremiumWeight(years);
    const yieldPp = shortRate3m + expectedRateComponentPp + termPremiumComponentPp;
    return {
      tenor,
      years,
      yieldPp,
      expectedRateComponentPp,
      termPremiumComponentPp,
    };
  });

  const yield3mPp = points[0].yieldPp;
  const yield2yPp = points[3].yieldPp;
  const yield10yPp = points[5].yieldPp;
  const yield30yPp = points[6].yieldPp;
  const spread10y3m = yield10yPp - yield3mPp;
  const spread10y2y = yield10yPp - yield2yPp;

  const recessionProb4Q = recessionProbability4Q(spread10y3m);

  return {
    points,
    yield3mPp,
    yield2yPp,
    yield10yPp,
    yield30yPp,
    spread10y3m,
    spread10y2y,
    curveShape: classifyYieldCurveShape(spread10y3m),
    recessionProb4Q,
    recessionProb4QPct: recessionProb4Q * 100,
    signalLevel: classifyRecessionSignal(recessionProb4Q),
    aboveNonRecessionBaseline: recessionProb4Q >= NON_RECESSION_BASELINE_PROB,
    probabilityCurve: buildProbitProbabilityCurve(-3.0, 3.5, 0.25),
  };
}
