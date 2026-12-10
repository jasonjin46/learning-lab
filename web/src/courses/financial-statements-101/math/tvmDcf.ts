/**
 * Lesson 7: Time Value of Money, WACC & 10-Year Intrinsic DCF with Endogenous Terminal Value
 *
 * Epistemic grounding:
 * - [会计/数学恒等式与制度硬规则] TVM compounding, EAR, and Exact Fisher Effect
 *   (`[OPF, p.203-262]`), Bottom-Up Beta & Market-Value WACC (`[OPF, p.510-530; DCF1, p.30-112]`).
 * - [会计/数学恒等式与制度硬规则] Endogenous terminal reinvestment `ReinvestmentRate = g / ROC_terminal`
 *   and `g_terminal < WACC` / `g_terminal <= r_f` boundary constraints (`[DCF1, p.161-216]`).
 * - [实证统计规律] 2008 Lehman / 3M Implied ERP shock (`4.20% -> 6.39%`, WACC `7.88% -> 10.27%`,
 *   intrinsic price `$83.55 -> $60.53`, `[ERP, p.59-60; DCF1, p.274-288]`).
 */

import type { ChallengeCheckItem } from '../../../shell/types';

export const DCF_MIN_SPREAD = 0.0025; // 25 bps minimum (WACC - g_terminal) guard

export function computeEffectiveAnnualRate(
  apr: number,
  compoundingPeriodsPerYear: number,
): number {
  if (!Number.isFinite(apr) || apr < 0) {
    throw new Error('apr must be >= 0');
  }
  if (!Number.isFinite(compoundingPeriodsPerYear) || compoundingPeriodsPerYear <= 0) {
    throw new Error('compoundingPeriodsPerYear must be > 0');
  }
  return Math.pow(1 + apr / compoundingPeriodsPerYear, compoundingPeriodsPerYear) - 1;
}

export function computeExactFisherRealRate(
  nominalRate: number,
  inflationRate: number,
): { exact: number; naive: number; approximationError: number } {
  if (!Number.isFinite(nominalRate) || !Number.isFinite(inflationRate) || inflationRate <= -1) {
    throw new Error('Invalid nominalRate or inflationRate');
  }
  const exact = (1 + nominalRate) / (1 + inflationRate) - 1;
  const naive = nominalRate - inflationRate;
  return {
    exact,
    naive,
    approximationError: naive - exact,
  };
}

export function computePresentValue(
  futureValue: number,
  discountRate: number,
  periods: number,
): number {
  if (!Number.isFinite(futureValue) || !Number.isFinite(discountRate) || !Number.isFinite(periods)) {
    throw new Error('All TVM inputs must be finite');
  }
  if (discountRate <= -1 || periods < 0) {
    throw new Error('discountRate must be > -1 and periods >= 0');
  }
  return futureValue / Math.pow(1 + discountRate, periods);
}

export function computeAnnuityPv(
  payment: number,
  rate: number,
  periods: number,
  timing: 'end' | 'begin' = 'end',
): number {
  if (!Number.isFinite(payment) || !Number.isFinite(rate) || !Number.isFinite(periods)) {
    throw new Error('All annuity inputs must be finite');
  }
  if (rate <= -1 || periods < 0) {
    throw new Error('rate must be > -1 and periods >= 0');
  }
  if (periods === 0) return 0;
  const ordinaryPv =
    Math.abs(rate) < 1e-12
      ? payment * periods
      : (payment * (1 - Math.pow(1 + rate, -periods))) / rate;
  return timing === 'begin' ? ordinaryPv * (1 + rate) : ordinaryPv;
}

export interface WaccInputs {
  /** Currency-matched risk-free rate (sovereign yield minus sovereign default spread if applicable). */
  riskFreeRate: number;
  unleveredBeta: number;
  matureMarketErp: number;
  countryRiskPremium?: number;
  /** Company exposure lambda to country risk premium (default 0). */
  countryExposureLambda?: number;
  kdPretax: number;
  taxRate: number;
  marketValueEquity: number;
  marketValueDebt: number;
}

export interface WaccResult {
  leveredBeta: number;
  totalErp: number;
  costOfEquity: number;
  afterTaxCostOfDebt: number;
  equityWeight: number;
  debtWeight: number;
  debtToEquity: number;
  wacc: number;
}

export function computeWacc(inputs: WaccInputs): WaccResult {
  const {
    riskFreeRate,
    unleveredBeta,
    matureMarketErp,
    countryRiskPremium = 0,
    countryExposureLambda = 0,
    kdPretax,
    taxRate,
    marketValueEquity,
    marketValueDebt,
  } = inputs;

  if (marketValueEquity <= 0 || marketValueDebt < 0) {
    throw new Error('marketValueEquity must be > 0 and marketValueDebt >= 0');
  }
  if (taxRate < 0 || taxRate >= 1) {
    throw new Error('taxRate must be in [0, 1)');
  }

  const debtToEquity = marketValueDebt / marketValueEquity;
  const leveredBeta = unleveredBeta * (1 + (1 - taxRate) * debtToEquity);
  const totalErp = matureMarketErp + countryExposureLambda * countryRiskPremium;
  const costOfEquity = riskFreeRate + leveredBeta * totalErp;
  const afterTaxCostOfDebt = kdPretax * (1 - taxRate);

  const totalCapital = marketValueEquity + marketValueDebt;
  const equityWeight = marketValueEquity / totalCapital;
  const debtWeight = marketValueDebt / totalCapital;
  const wacc = equityWeight * costOfEquity + debtWeight * afterTaxCostOfDebt;

  return {
    leveredBeta,
    totalErp,
    costOfEquity,
    afterTaxCostOfDebt,
    equityWeight,
    debtWeight,
    debtToEquity,
    wacc,
  };
}

export interface DcfValuationInputs {
  /** Base Year 0 revenue (e.g., $1,000M). */
  baseRevenue: number;
  /** Explicit stage Year 1 revenue growth rate; smoothly fades toward terminalGrowth if fadeToTerminal is true. */
  explicitGrowthRate: number;
  /** Whether explicit growth fades linearly from Year 1 to Year N toward terminalGrowth (default true). */
  fadeToTerminal?: boolean;
  /** Explicit stage operating margin (EBIT / Revenue). */
  ebitMargin: number;
  /** Effective marginal tax rate in [0, 1). */
  taxRate: number;
  /** Explicit stage incremental ROIC used to endogenize explicit reinvestment = g_t / roicExplicit. */
  roicExplicit: number;
  /** Terminal steady-state ROIC used to endogenize terminal reinvestment = terminalGrowth / roicTerminal. */
  roicTerminal: number;
  /** Weighted Average Cost of Capital. */
  wacc: number;
  /** Perpetual terminal growth rate g_terminal. */
  terminalGrowth: number;
  /** Risk-free rate benchmark (used to flag g > r_f economic ceiling warning). */
  riskFreeRate?: number;
  /** Net debt (Total Debt incl. Leases - Cash). */
  netDebt?: number;
  /** Diluted/issued shares outstanding for per-share implied price. */
  sharesOutstanding?: number;
  /** Explicit projection horizon (default 10 years). */
  explicitYears?: number;
}

export interface DcfYearlyProjection {
  year: number;
  growthRate: number;
  revenue: number;
  ebit: number;
  nopat: number;
  reinvestmentRate: number;
  reinvestment: number;
  fcff: number;
  discountFactor: number;
  pvFcff: number;
}

export interface DcfValuationResult {
  valid: boolean;
  reason: string | null;
  wacc: number;
  terminalGrowth: number;
  spread: number;
  roicTerminal: number;
  terminalReinvestmentRate: number | null;
  terminalNopatNext: number;
  terminalFcffNext: number | null;
  projections: DcfYearlyProjection[];
  pvExplicitFcff: number;
  terminalValue: number | null;
  pvTerminalValue: number | null;
  enterpriseValue: number | null;
  netDebt: number;
  equityValue: number | null;
  valuePerShare: number | null;
  /** PV(Terminal Value) / Enterprise Value. */
  tvShare: number | null;
  explicitShare: number | null;
  growthExceedsRiskFreeWarning: boolean;
}

/**
 * Computes a 10-year explicit FCFF DCF model with strictly endogenous reinvestment
 * (`ReinvestmentRate = g / ROIC`) and singularity protection (`WACC - g_terminal >= 25 bps`).
 */
export function computeDcfValuation(inputs: DcfValuationInputs): DcfValuationResult {
  const {
    baseRevenue,
    explicitGrowthRate,
    fadeToTerminal = true,
    ebitMargin,
    taxRate,
    roicExplicit,
    roicTerminal,
    wacc,
    terminalGrowth,
    riskFreeRate = 0.04,
    netDebt = 0,
    sharesOutstanding = 100,
    explicitYears = 10,
  } = inputs;

  if (
    !Number.isFinite(baseRevenue) ||
    !Number.isFinite(explicitGrowthRate) ||
    !Number.isFinite(ebitMargin) ||
    !Number.isFinite(taxRate) ||
    !Number.isFinite(roicExplicit) ||
    !Number.isFinite(roicTerminal) ||
    !Number.isFinite(wacc) ||
    !Number.isFinite(terminalGrowth) ||
    !Number.isFinite(netDebt) ||
    !Number.isFinite(sharesOutstanding)
  ) {
    throw new Error('All DCF valuation inputs must be finite numbers');
  }
  if (baseRevenue <= 0 || sharesOutstanding <= 0) {
    throw new Error('baseRevenue and sharesOutstanding must be > 0');
  }
  if (taxRate < 0 || taxRate >= 1) {
    throw new Error('taxRate must be in [0, 1)');
  }
  if (wacc <= -1) {
    throw new Error('wacc must be > -1');
  }

  const years = Math.max(1, Math.min(30, Math.round(explicitYears)));
  const projections: DcfYearlyProjection[] = [];
  let prevRevenue = baseRevenue;
  let pvExplicitFcff = 0;

  for (let year = 1; year <= years; year++) {
    const fadeWeight = years > 1 && fadeToTerminal ? (year - 1) / (years - 1) : 0;
    const growthRate = explicitGrowthRate * (1 - fadeWeight) + terminalGrowth * fadeWeight;
    const revenue = prevRevenue * (1 + growthRate);
    const ebit = revenue * ebitMargin;
    const nopat = ebit * (1 - taxRate);

    // Endogenous reinvestment: g / ROIC_explicit (capped reasonably only if roic <= 0)
    const reinvestmentRate =
      roicExplicit > 1e-6 ? growthRate / roicExplicit : growthRate > 0 ? 1 : 0;
    const reinvestment = nopat * reinvestmentRate;
    const fcff = nopat - reinvestment;
    const discountFactor = 1 / Math.pow(1 + wacc, year);
    const pvFcff = fcff * discountFactor;

    pvExplicitFcff += pvFcff;
    projections.push({
      year,
      growthRate,
      revenue,
      ebit,
      nopat,
      reinvestmentRate,
      reinvestment,
      fcff,
      discountFactor,
      pvFcff,
    });
    prevRevenue = revenue;
  }

  const lastProj = projections[projections.length - 1];
  const terminalNopatNext = lastProj.nopat * (1 + terminalGrowth);
  const spread = wacc - terminalGrowth;
  const growthExceedsRiskFreeWarning = terminalGrowth > riskFreeRate + 1e-9;

  if (roicTerminal <= 1e-6) {
    return {
      valid: false,
      reason: '稳态资本回报率 ROC_terminal 必须大于 0，否则无法支撑内生化再投资。',
      wacc,
      terminalGrowth,
      spread,
      roicTerminal,
      terminalReinvestmentRate: null,
      terminalNopatNext,
      terminalFcffNext: null,
      projections,
      pvExplicitFcff,
      terminalValue: null,
      pvTerminalValue: null,
      enterpriseValue: null,
      netDebt,
      equityValue: null,
      valuePerShare: null,
      tvShare: null,
      explicitShare: null,
      growthExceedsRiskFreeWarning,
    };
  }

  if (spread < DCF_MIN_SPREAD - 1e-12) {
    return {
      valid: false,
      reason:
        spread <= 0
          ? '触发永续奇异点（WACC ≤ g_terminal）：分母为零或负，DCF 终值失去数学意义。'
          : '利差 (WACC - g_terminal) 低于 0.25% 安全保护阈值，终值趋于无穷大失真。',
      wacc,
      terminalGrowth,
      spread,
      roicTerminal,
      terminalReinvestmentRate: terminalGrowth / roicTerminal,
      terminalNopatNext,
      terminalFcffNext: null,
      projections,
      pvExplicitFcff,
      terminalValue: null,
      pvTerminalValue: null,
      enterpriseValue: null,
      netDebt,
      equityValue: null,
      valuePerShare: null,
      tvShare: null,
      explicitShare: null,
      growthExceedsRiskFreeWarning,
    };
  }

  const terminalReinvestmentRate = terminalGrowth / roicTerminal;
  const terminalFcffNext = terminalNopatNext * (1 - terminalReinvestmentRate);
  const terminalValue = terminalFcffNext / spread;
  const pvTerminalValue = terminalValue / Math.pow(1 + wacc, years);
  const enterpriseValue = pvExplicitFcff + pvTerminalValue;
  const equityValue = enterpriseValue - netDebt;
  const valuePerShare = equityValue / sharesOutstanding;
  const tvShare = enterpriseValue > 0 ? pvTerminalValue / enterpriseValue : null;
  const explicitShare = enterpriseValue > 0 ? pvExplicitFcff / enterpriseValue : null;

  return {
    valid: true,
    reason: null,
    wacc,
    terminalGrowth,
    spread,
    roicTerminal,
    terminalReinvestmentRate,
    terminalNopatNext,
    terminalFcffNext,
    projections,
    pvExplicitFcff,
    terminalValue,
    pvTerminalValue,
    enterpriseValue,
    netDebt,
    equityValue,
    valuePerShare,
    tvShare,
    explicitShare,
    growthExceedsRiskFreeWarning,
  };
}

export interface DcfSensitivityCell {
  wacc: number;
  terminalGrowth: number;
  valid: boolean;
  enterpriseValue: number | null;
  equityValue: number | null;
  valuePerShare: number | null;
  tvShare: number | null;
}

export interface DcfSensitivityMatrix {
  waccValues: number[];
  growthValues: number[];
  cells: DcfSensitivityCell[][];
}

/**
 * Builds a 2D (WACC x g_terminal) sensitivity matrix for DCF valuation.
 */
export function buildDcfSensitivityMatrix(
  baseInputs: DcfValuationInputs,
  waccValues: readonly number[],
  growthValues: readonly number[],
): DcfSensitivityMatrix {
  const cells: DcfSensitivityCell[][] = waccValues.map((w) =>
    growthValues.map((g) => {
      const res = computeDcfValuation({
        ...baseInputs,
        wacc: w,
        terminalGrowth: g,
      });
      return {
        wacc: w,
        terminalGrowth: g,
        valid: res.valid,
        enterpriseValue: res.enterpriseValue,
        equityValue: res.equityValue,
        valuePerShare: res.valuePerShare,
        tvShare: res.tvShare,
      };
    }),
  );

  return {
    waccValues: [...waccValues],
    growthValues: [...growthValues],
    cells,
  };
}

export interface ErpShockScenarioResult {
  label: string;
  baseErp: number;
  shockedErp: number;
  baseWacc: number;
  shockedWacc: number;
  baseEv: number | null;
  shockedEv: number | null;
  evPctChange: number | null;
  baseSharePrice: number | null;
  shockedSharePrice: number | null;
  sharePricePctChange: number | null;
}

/**
 * Applies an implied Equity Risk Premium (ERP) shock (default reproducing the 2008 3M shock:
 * ERP jumping +200 bps from 4.0% to 6.0% / 4.20% to 6.39% `[ERP, p.59-60; DCF1, p.274-288]`).
 */
export function applyDcfErpShock(
  baseInputs: DcfValuationInputs,
  options: {
    baseErp?: number;
    shockedErp?: number;
    beta?: number;
    equityWeight?: number;
    label?: string;
  } = {},
): ErpShockScenarioResult {
  const baseErp = options.baseErp ?? 0.04;
  const shockedErp = options.shockedErp ?? 0.06;
  const beta = options.beta ?? 1.1;
  const equityWeight = options.equityWeight ?? 0.85;
  const deltaWacc = (shockedErp - baseErp) * beta * equityWeight;

  const baseRes = computeDcfValuation(baseInputs);
  const shockedRes = computeDcfValuation({
    ...baseInputs,
    wacc: baseInputs.wacc + deltaWacc,
  });

  const evPctChange =
    baseRes.enterpriseValue && shockedRes.enterpriseValue
      ? (shockedRes.enterpriseValue - baseRes.enterpriseValue) / baseRes.enterpriseValue
      : null;

  const sharePricePctChange =
    baseRes.valuePerShare && shockedRes.valuePerShare
      ? (shockedRes.valuePerShare - baseRes.valuePerShare) / baseRes.valuePerShare
      : null;

  return {
    label: options.label ?? '隐含 ERP 宏观恐慌冲击（如 2008 年 3M 案例）',
    baseErp,
    shockedErp,
    baseWacc: baseInputs.wacc,
    shockedWacc: baseInputs.wacc + deltaWacc,
    baseEv: baseRes.enterpriseValue,
    shockedEv: shockedRes.enterpriseValue,
    evPctChange,
    baseSharePrice: baseRes.valuePerShare,
    shockedSharePrice: shockedRes.valuePerShare,
    sharePricePctChange,
  };
}

// ===== L07 Challenge Evaluator =====

export type L07ChallengeInput = DcfValuationInputs;

export interface L07ChallengeEvaluation {
  isSolved: boolean;
  checklist: ChallengeCheckItem[];
  progressLabel: string;
  dcf: DcfValuationResult;
  shockedEvRatio: number | null;
}

/**
 * Initial L07 dilemma: 2021-style aggressive "story stock" DCF where low WACC (6.5%)
 * and inflated perpetual growth (5.0%) push Terminal Value share > 85% and collapse > 30%
 * under a modest +100 bps WACC shock.
 */
export const L07_DEFAULT_CHALLENGE_INPUT: L07ChallengeInput = {
  baseRevenue: 1_000,
  explicitGrowthRate: 0.18,
  fadeToTerminal: true,
  ebitMargin: 0.16,
  taxRate: 0.25,
  roicExplicit: 0.18,
  roicTerminal: 0.14,
  wacc: 0.065,
  terminalGrowth: 0.05,
  riskFreeRate: 0.04,
  netDebt: 200,
  sharesOutstanding: 100,
  explicitYears: 10,
};

export function evaluateL07Challenge(input: L07ChallengeInput): L07ChallengeEvaluation {
  const dcf = computeDcfValuation(input);
  const shocked = computeDcfValuation({
    ...input,
    wacc: input.wacc + 0.01, // +100 bps discount rate stress
  });

  const spreadOk = dcf.valid && dcf.spread >= 0.035 - 1e-9;
  const tvShareOk = dcf.valid && dcf.tvShare !== null && dcf.tvShare <= 0.65 + 1e-9;
  const shockedEvRatio =
    dcf.valid &&
    shocked.valid &&
    dcf.enterpriseValue !== null &&
    shocked.enterpriseValue !== null &&
    dcf.enterpriseValue > 0
      ? shocked.enterpriseValue / dcf.enterpriseValue
      : null;
  const resilienceOk = shockedEvRatio !== null && shockedEvRatio >= 0.75 - 1e-9;

  const isSolved = spreadOk && tvShareOk && resilienceOk;

  return {
    isSolved,
    dcf,
    shockedEvRatio,
    checklist: [
      {
        label: '安全估值利差：保持 WACC − g_terminal ≥ 3.5%（远离奇异点）',
        met: spreadOk,
      },
      {
        label: '驯服终值依赖：永续终值占比 PV(TV)/EV ≤ 65.0%',
        met: tvShareOk,
      },
      {
        label: '利率抗压：WACC 上升 +100 bps 后，企业价值仍保住 ≥ 75.0%',
        met: resilienceOk,
      },
    ],
    progressLabel: dcf.valid
      ? `终值占比：${((dcf.tvShare ?? 0) * 100).toFixed(1)}%（≤ 65%） · WACC−g：${(dcf.spread * 100).toFixed(2)}% · +100bp 抗压留存：${shockedEvRatio !== null ? `${(shockedEvRatio * 100).toFixed(1)}%` : '—'}`
      : `触发估值边界警告：${dcf.reason}`,
  };
}
