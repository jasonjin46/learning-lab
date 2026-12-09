/**
 * Module 10 Math Engine: Macro Quadrant 1-Year Real Total Return Engine & Personal Balance-Sheet Audit
 *
 * Epistemic honesty declaration (Iron Law 2 & CONTROVERSIES Ch.7):
 * - The "Growth x Inflation" four-quadrant map is strictly tagged [学派争议/经验法则]
 *   (a heuristic intuition scaffold, NOT a theorem from Doc01-Doc06 and NOT citing unread Dalio 2018).
 * - Underneath the heuristic macro shocks, asset valuations are computed from exact financial math:
 *   Fisher deflation (Module 2), Gordon real DCF (Module 3), and 10Y->9Y exact bond pricing (bondCore.ts).
 * - Commodities and illustrative high-beta crypto sensitivities are explicitly tagged [学派争议/经验法则]
 *   (BoE [Doc02, p.6] & OpenStax [Doc03, p.366] classify crypto as a speculative asset, not modern money).
 * - Personal balance-sheet audit anchors directly to Fed SHED $400 emergency buffer [Doc04, p.128],
 *   household DSR monitoring [Doc04, p.55], and SVB liquidity/concentration lessons [Doc05, p.32-38].
 */

import { priceBondMetrics } from './bondCore';

export type MacroQuadrantId = 'Q1' | 'Q2' | 'Q3' | 'Q4';

export interface MacroShockInput {
  /** Growth surprise (decimal, e.g. +0.01 = +1.0 pp) */
  dg: number;
  /** Inflation surprise (decimal, e.g. +0.03 = +3.0 pp) */
  dpi: number;
  /** Real interest-rate shock (decimal, e.g. +0.0075 = +75 bps) */
  dr: number;
  /** Equity risk-premium shock (decimal, e.g. +0.01 = +100 bps) */
  derp: number;
}

export interface MacroQuadrantPreset extends MacroShockInput {
  id: MacroQuadrantId;
  name: string;
  subtitle: string;
  adAsDriver: string;
  citation: string;
  epistemicTag: '[学派争议/经验法则]';
}

export const MACRO_BASELINE = {
  pi0: 0.02,
  r0: 0.015,
  y0: (1 + 0.015) * (1 + 0.02) - 1, // 0.0353 (3.53%)
  erp0: 0.045,
  g0: 0.025,
} as const;

/**
 * Exact four canonical quadrant presets matching MASTER_KNOWLEDGE_BASE Section 11.10.
 */
export const MACRO_QUADRANT_PRESETS: Record<MacroQuadrantId, MacroQuadrantPreset> = {
  Q1: {
    id: 'Q1',
    name: 'Q1 复苏 / 金发姑娘',
    subtitle: '增长↑ · 通胀↓',
    adAsDriver: '正向供给红利（SRAS 右移）叠加温和需求复苏',
    dg: 0.01,
    dpi: -0.01,
    dr: -0.0025,
    derp: -0.0035,
    citation: '[Doc03-OpenStax-Macro3e, p.295-305; Doc04-Fed-Explained, p.30-31]',
    epistemicTag: '[学派争议/经验法则]',
  },
  Q2: {
    id: 'Q2',
    name: 'Q2 过热 / 再通胀',
    subtitle: '增长↑ · 通胀↑',
    adAsDriver: '正向总需求过热（AD 右移），央行被迫加息降温',
    dg: 0.01,
    dpi: 0.02,
    dr: 0.005,
    derp: -0.002,
    citation: '[Doc03-OpenStax-Macro3e, p.295-305; Doc04-Fed-Explained, p.30-31]',
    epistemicTag: '[学派争议/经验法则]',
  },
  Q3: {
    id: 'Q3',
    name: 'Q3 滞胀冲击',
    subtitle: '增长↓ · 通胀↑',
    adAsDriver: '负向总供给冲击（SRAS 左移），央行陷入抗通胀 vs 保就业两难',
    dg: -0.015,
    dpi: 0.03,
    dr: 0.0075,
    derp: 0.01,
    citation: '[Doc03-OpenStax-Macro3e, p.324-325; Doc04-Fed-Explained, p.31; Doc05, p.35-39]',
    epistemicTag: '[学派争议/经验法则]',
  },
  Q4: {
    id: 'Q4',
    name: 'Q4 衰退 / 通缩风险',
    subtitle: '增长↓ · 通胀↓',
    adAsDriver: '负向总需求坍塌（AD 左移），央行激进降息避险',
    dg: -0.02,
    dpi: -0.015,
    dr: -0.01,
    derp: 0.018,
    citation: '[Doc03-OpenStax-Macro3e, p.295-305, 389; Doc04-Fed-Explained, p.30-31]',
    epistemicTag: '[学派争议/经验法则]',
  },
};

export interface MacroAssetReturns {
  /** Zero-yield cash 1Y real return: 1 / (1 + pi1) - 1 */
  cash: number;
  /** Short-term T-bill / MMF 1Y real return: (1 + 0.5*(y0 + y1)) / (1 + pi1) - 1 */
  tbill: number;
  /** 10Y Sovereign Bond rolled to 9Y (exact bondCore pricing + coupon, deflated by 1 + pi1) */
  bond10y: number;
  /** Broad Equity 1Y real total return via real Gordon DCF */
  equity: number;
  /** Heuristic commodity / inflation-hedge response [学派争议/经验法则] */
  commodities: number;
  /**
   * Optional illustrative high-beta speculative crypto sensitivity [学派争议/经验法则].
   * Explicitly separated from contractual cash-flow assets [Doc02, p.6; Doc03, p.366].
   */
  cryptoIllustrative: number;
}

export interface MacroQuadrantSimulationResult {
  quadrantId: MacroQuadrantId | 'CUSTOM';
  inferredQuadrant: MacroQuadrantId;
  shock: MacroShockInput;
  macroState: {
    pi0: number;
    pi1: number;
    r0: number;
    r1: number;
    y0: number;
    y1: number;
    erp0: number;
    erp1: number;
    g0: number;
    g1: number;
    bondPriceAtYear1: number;
    bondModifiedDurationAtYear1: number;
    gordonCapApplied: boolean;
  };
  /** 1-year real total returns as decimals (e.g., 0.3415 = +34.15%) */
  returns: MacroAssetReturns;
  /** True when both 10Y sovereign bonds and equities suffer negative real returns ("股债双杀") */
  stockBondDoubleKill: boolean;
  /** True when positive inflation shock threatens stock-bond diversification (Q2 / Q3) */
  stockBondCorrelationWarning: boolean;
  epistemicNotices: {
    framework: '[学派争议/经验法则]';
    commodities: '[学派争议/经验法则]';
    cryptoIllustrative: '[学派争议/经验法则]';
    valuationMechanics: '[会计/数学恒等式与央行硬机制]';
  };
}

function inferQuadrantFromShock(dg: number, dpi: number): MacroQuadrantId {
  if (dg >= 0 && dpi <= 0) return 'Q1';
  if (dg >= 0 && dpi > 0) return 'Q2';
  if (dg < 0 && dpi > 0) return 'Q3';
  return 'Q4';
}

/**
 * Simulates 1-year real total returns across Cash, T-Bills, 10Y Sovereign Bonds (rolled to 9Y via bondCore),
 * Broad Equities (real Gordon DCF), Commodities (heuristic), and illustrative Crypto sensitivity.
 *
 * Accepts either a preset quadrant key ('Q1' | 'Q2' | 'Q3' | 'Q4') or a custom MacroShockInput.
 */
export function simulateMacroQuadrantReturns(
  input: MacroQuadrantId | MacroShockInput,
): MacroQuadrantSimulationResult {
  const isPreset = typeof input === 'string';
  const shock: MacroShockInput = isPreset ? MACRO_QUADRANT_PRESETS[input] : input;

  const { dg, dpi, dr, derp } = shock;
  if (!Number.isFinite(dg) || !Number.isFinite(dpi) || !Number.isFinite(dr) || !Number.isFinite(derp)) {
    throw new RangeError('all macro shock inputs (dg, dpi, dr, derp) must be finite numbers');
  }

  const { pi0, r0, y0, erp0, g0 } = MACRO_BASELINE;
  const pi1 = pi0 + dpi;
  const r1 = r0 + dr;
  const erp1 = erp0 + derp;

  if (1 + pi1 <= 0.1) {
    throw new RangeError('shocked inflation pi1 is too negative (1 + pi1 <= 0.1)');
  }

  const y1 = (1 + r1) * (1 + pi1) - 1;
  if (y1 <= -1.9) {
    throw new RangeError('shocked nominal yield y1 violates semiannual bond pricing domain');
  }

  // 1. Cash (0% nominal yield)
  const cash = 1 / (1 + pi1) - 1;

  // 2. Short-term T-bill / MMF (fast repricing average yield)
  const tbill = (1 + 0.5 * (y0 + y1)) / (1 + pi1) - 1;

  // 3. 10Y Sovereign Bond bought at par (coupon = y0), rolled down to 9Y at yield y1
  const rolledBond = priceBondMetrics(100, y0, y1, 9, 2);
  const bondNominalTotalFactor = (rolledBond.price + 100 * y0) / 100;
  const bond10y = bondNominalTotalFactor / (1 + pi1) - 1;

  // 4. Broad Equity (Real Gordon DCF with permanent-growth pass-through 0.15 * dg & denominator guard >= 1%)
  const rawG1 = g0 + 0.15 * dg;
  const maxAllowedG1 = r1 + erp1 - 0.01;
  const g1 = Math.min(rawG1, maxAllowedG1);
  const gordonCapApplied = rawG1 > maxAllowedG1;

  const p0 = 1 / (r0 + erp0 - g0);
  const p1 = (1 + g1) / (r1 + erp1 - g1);
  const equity = (p1 + 1) / p0 - 1;

  // 5. Commodities / real inflation-hedge heuristic [学派争议/经验法则]
  const commodities = 2.5 * dg + 4.0 * dpi - 2.0 * dr;

  // 6. Illustrative high-beta liquidity/risk-appetite crypto proxy [学派争议/经验法则]
  // Bounded below at -0.95 (cannot lose more than 100% unlevered)
  const cryptoIllustrative = Math.max(-0.95, 4.0 * dg - 18.0 * dr - 15.0 * derp);

  const inferredQuadrant = isPreset ? input : inferQuadrantFromShock(dg, dpi);
  const stockBondDoubleKill = bond10y < -0.02 && equity < -0.02;
  const stockBondCorrelationWarning =
    stockBondDoubleKill || inferredQuadrant === 'Q2' || inferredQuadrant === 'Q3';

  return {
    quadrantId: isPreset ? input : 'CUSTOM',
    inferredQuadrant,
    shock: { dg, dpi, dr, derp },
    macroState: {
      pi0,
      pi1,
      r0,
      r1,
      y0,
      y1,
      erp0,
      erp1,
      g0,
      g1,
      bondPriceAtYear1: rolledBond.price,
      bondModifiedDurationAtYear1: rolledBond.modifiedDuration,
      gordonCapApplied,
    },
    returns: {
      cash,
      tbill,
      bond10y,
      equity,
      commodities,
      cryptoIllustrative,
    },
    stockBondDoubleKill,
    stockBondCorrelationWarning,
    epistemicNotices: {
      framework: '[学派争议/经验法则]',
      commodities: '[学派争议/经验法则]',
      cryptoIllustrative: '[学派争议/经验法则]',
      valuationMechanics: '[会计/数学恒等式与央行硬机制]',
    },
  };
}

export interface PortfolioWeights {
  cash: number;
  tbill: number;
  bond10y: number;
  equity: number;
  commodities: number;
  cryptoIllustrative?: number;
}

export interface PortfolioSimulationResult {
  normalizedWeights: Required<PortfolioWeights>;
  totalInputWeight: number;
  weightedRealReturn: number;
  contributions: Required<PortfolioWeights>;
  stockBondDoubleKill: boolean;
  stockBondCorrelationWarning: boolean;
}

/**
 * Evaluates a user-allocated multi-asset portfolio under a MacroQuadrantSimulationResult,
 * automatically flagging Q2/Q3 positive stock-bond correlation risk ("股债双杀").
 */
export function evaluateMacroPortfolio(
  simulation: MacroQuadrantSimulationResult,
  weights: PortfolioWeights,
): PortfolioSimulationResult {
  const raw: Required<PortfolioWeights> = {
    cash: weights.cash,
    tbill: weights.tbill,
    bond10y: weights.bond10y,
    equity: weights.equity,
    commodities: weights.commodities,
    cryptoIllustrative: weights.cryptoIllustrative ?? 0,
  };

  for (const [k, v] of Object.entries(raw)) {
    if (!Number.isFinite(v) || v < 0) {
      throw new RangeError(`portfolio weight "${k}" must be finite and non-negative`);
    }
  }

  const totalInputWeight =
    raw.cash + raw.tbill + raw.bond10y + raw.equity + raw.commodities + raw.cryptoIllustrative;
  if (totalInputWeight <= 0) {
    throw new RangeError('sum of portfolio weights must be strictly positive');
  }

  const normalizedWeights: Required<PortfolioWeights> = {
    cash: raw.cash / totalInputWeight,
    tbill: raw.tbill / totalInputWeight,
    bond10y: raw.bond10y / totalInputWeight,
    equity: raw.equity / totalInputWeight,
    commodities: raw.commodities / totalInputWeight,
    cryptoIllustrative: raw.cryptoIllustrative / totalInputWeight,
  };

  const r = simulation.returns;
  const contributions: Required<PortfolioWeights> = {
    cash: normalizedWeights.cash * r.cash,
    tbill: normalizedWeights.tbill * r.tbill,
    bond10y: normalizedWeights.bond10y * r.bond10y,
    equity: normalizedWeights.equity * r.equity,
    commodities: normalizedWeights.commodities * r.commodities,
    cryptoIllustrative: normalizedWeights.cryptoIllustrative * r.cryptoIllustrative,
  };

  const weightedRealReturn =
    contributions.cash +
    contributions.tbill +
    contributions.bond10y +
    contributions.equity +
    contributions.commodities +
    contributions.cryptoIllustrative;

  return {
    normalizedWeights,
    totalInputWeight,
    weightedRealReturn,
    contributions,
    stockBondDoubleKill: simulation.stockBondDoubleKill,
    stockBondCorrelationWarning: simulation.stockBondCorrelationWarning,
  };
}

export type AuditSeverity = 'low' | 'moderate' | 'high';

export interface PersonalBalanceSheetInput {
  monthlyExpense: number;
  liquidCash: number;
  monthlyIncome: number;
  monthlyDebtPayment: number;
  /** Fraction of total debt on variable/floating interest rate (0..1) */
  variableRateDebtRatio: number;
  /** Fraction of liquid deposits exceeding deposit-insurance cap or concentrated in one institution (0..1) */
  uninsuredDepositRatio: number;
  /** Procyclical correlation between career/industry income and investment portfolio (0..1) */
  jobAssetCorrelation: number;
  /** Optional explicit total debt stock for exact interest-shock calculation */
  totalDebt?: number;
  /** Optional baseline average borrowing rate (default 0.05 = 5%) */
  currentDebtRate?: number;
  /** Rate hike stress scenario in bps (default +300 bps) */
  rateShockBps?: number;
  /** Income contraction stress scenario fraction (default -0.20 = -20%) */
  incomeShockPct?: number;
}

export interface AuditDimensionResult {
  id: 'emergency' | 'debt-stress' | 'liquidity-concentration' | 'job-asset-correlation';
  label: string;
  score: number; // 0..25
  maxScore: 25;
  severity: AuditSeverity;
  metricValue: number;
  metricSummary: string;
  citation: string;
}

export interface AuditWarning {
  dimension: AuditDimensionResult['id'];
  severity: Exclude<AuditSeverity, 'low'>;
  title: string;
  detail: string;
  action: string;
  citation: string;
}

export interface PersonalBalanceSheetAuditResult {
  /** Composite resilience score from 0 (fragile) to 100 (resilient) */
  score: number;
  overallSeverity: AuditSeverity;
  hasHighRiskAlert: boolean;
  metrics: {
    emergencyMonths: number;
    coversShed400Threshold: boolean;
    currentDsr: number;
    /** DSR after +rateShockBps hike on floating debt */
    rateStressedDsr: number;
    /** DSR after simultaneous +rateShockBps hike AND incomeShockPct drop */
    combinedStressedDsr: number;
    stressedMonthlyDebtPayment: number;
    stressedMonthlyIncome: number;
    uninsuredDepositRatio: number;
    jobAssetCorrelation: number;
  };
  dimensions: AuditDimensionResult[];
  warnings: AuditWarning[];
}

/**
 * Quantitative 4-dimension personal balance-sheet resilience audit:
 * 1. Emergency liquidity buffer vs Fed SHED $400 fragility [Doc04, p.128] & 3-6 month guardrail
 * 2. Current DSR + +300 bps rate-hike & -20% income contraction stress test [Doc04, p.55; Doc03, p.603]
 * 3. Deposit insurance / single-institution liquidity concentration [Doc05, p.35-38]
 * 4. Job-income vs financial-asset procyclical concentration [Doc05, p.32-35]
 */
export function auditPersonalBalanceSheet(
  input: PersonalBalanceSheetInput,
): PersonalBalanceSheetAuditResult {
  const {
    monthlyExpense,
    liquidCash,
    monthlyIncome,
    monthlyDebtPayment,
    variableRateDebtRatio,
    uninsuredDepositRatio,
    jobAssetCorrelation,
  } = input;

  const currentDebtRate = input.currentDebtRate ?? 0.05;
  const rateShockBps = input.rateShockBps ?? 300;
  const incomeShockPct = input.incomeShockPct ?? -0.2;

  if (!Number.isFinite(monthlyExpense) || monthlyExpense <= 0) {
    throw new RangeError('monthlyExpense must be positive');
  }
  if (!Number.isFinite(liquidCash) || liquidCash < 0) {
    throw new RangeError('liquidCash must be non-negative');
  }
  if (!Number.isFinite(monthlyIncome) || monthlyIncome <= 0) {
    throw new RangeError('monthlyIncome must be positive');
  }
  if (!Number.isFinite(monthlyDebtPayment) || monthlyDebtPayment < 0) {
    throw new RangeError('monthlyDebtPayment must be non-negative');
  }
  for (const [name, val] of [
    ['variableRateDebtRatio', variableRateDebtRatio],
    ['uninsuredDepositRatio', uninsuredDepositRatio],
    ['jobAssetCorrelation', jobAssetCorrelation],
  ] as const) {
    if (!Number.isFinite(val) || val < 0 || val > 1) {
      throw new RangeError(`${name} must be in [0, 1]`);
    }
  }
  if (!Number.isFinite(currentDebtRate) || currentDebtRate < 0) {
    throw new RangeError('currentDebtRate must be non-negative');
  }
  if (!Number.isFinite(rateShockBps) || rateShockBps < 0) {
    throw new RangeError('rateShockBps must be non-negative');
  }
  if (!Number.isFinite(incomeShockPct) || incomeShockPct <= -0.95 || incomeShockPct > 0) {
    throw new RangeError('incomeShockPct must be in (-0.95, 0]');
  }

  // 1. Emergency months
  const emergencyMonths = liquidCash / monthlyExpense;
  const coversShed400Threshold = liquidCash >= 400;
  const emergencySeverity: AuditSeverity =
    emergencyMonths < 3 ? 'high' : emergencyMonths < 6 ? 'moderate' : 'low';
  const emergencyScore = Math.round(Math.min(1, emergencyMonths / 6) * 25);

  // 2. DSR & rate/income stress test
  const currentDsr = monthlyDebtPayment / monthlyIncome;
  const rateShockDecimal = rateShockBps / 10000;
  // Assume 5% annual amortization constant when totalDebt is not explicitly passed
  const impliedDebt =
    input.totalDebt !== undefined
      ? Math.max(0, input.totalDebt)
      : (monthlyDebtPayment * 12) / (currentDebtRate + 0.05);
  const extraMonthlyInterest = (impliedDebt * variableRateDebtRatio * rateShockDecimal) / 12;
  const stressedMonthlyDebtPayment = monthlyDebtPayment + extraMonthlyInterest;
  const stressedMonthlyIncome = monthlyIncome * (1 + incomeShockPct);

  const rateStressedDsr = stressedMonthlyDebtPayment / monthlyIncome;
  const combinedStressedDsr = stressedMonthlyDebtPayment / stressedMonthlyIncome;

  const debtSeverity: AuditSeverity =
    currentDsr > 0.4 || rateStressedDsr > 0.4 || combinedStressedDsr > 0.5
      ? 'high'
      : rateStressedDsr > 0.3 || combinedStressedDsr > 0.38
        ? 'moderate'
        : 'low';
  const debtScore = Math.round(
    Math.max(0, Math.min(1, 1 - Math.max(rateStressedDsr, combinedStressedDsr * 0.8) / 0.55)) * 25,
  );

  // 3. Uninsured / concentrated deposit risk
  const liquiditySeverity: AuditSeverity =
    uninsuredDepositRatio > 0.3 ? 'high' : uninsuredDepositRatio > 0.1 ? 'moderate' : 'low';
  const liquidityScore = Math.round(Math.max(0, 1 - uninsuredDepositRatio / 0.6) * 25);

  // 4. Job-asset procyclical correlation
  const correlationSeverity: AuditSeverity =
    jobAssetCorrelation > 0.65 ? 'high' : jobAssetCorrelation > 0.35 ? 'moderate' : 'low';
  const correlationScore = Math.round(Math.max(0, 1 - jobAssetCorrelation) * 25);

  const dimensions: AuditDimensionResult[] = [
    {
      id: 'emergency',
      label: '应急现金安全垫',
      score: emergencyScore,
      maxScore: 25,
      severity: emergencySeverity,
      metricValue: emergencyMonths,
      metricSummary: `${emergencyMonths.toFixed(1)} 个月生活费`,
      citation: '[Doc04-Fed-Explained, p.128]',
    },
    {
      id: 'debt-stress',
      label: '偿债率（DSR）抗加息压测',
      score: debtScore,
      maxScore: 25,
      severity: debtSeverity,
      metricValue: rateStressedDsr,
      metricSummary: `当前 ${(currentDsr * 100).toFixed(1)}% → 加息后 ${(rateStressedDsr * 100).toFixed(1)}% → 叠加减薪 ${(combinedStressedDsr * 100).toFixed(1)}%`,
      citation: '[Doc04-Fed-Explained, p.55; Doc03-OpenStax-Macro3e, p.249, 603]',
    },
    {
      id: 'liquidity-concentration',
      label: '流动资金与未投保集中度',
      score: liquidityScore,
      maxScore: 25,
      severity: liquiditySeverity,
      metricValue: uninsuredDepositRatio,
      metricSummary: `未投保/单一机构集中占比 ${(uninsuredDepositRatio * 100).toFixed(0)}%`,
      citation: '[Doc05-Fed-SVB2023, p.35-38]',
    },
    {
      id: 'job-asset-correlation',
      label: '收入与资产顺周期同源风险',
      score: correlationScore,
      maxScore: 25,
      severity: correlationSeverity,
      metricValue: jobAssetCorrelation,
      metricSummary: `行业同源度 ${(jobAssetCorrelation * 100).toFixed(0)}%`,
      citation: '[Doc05-Fed-SVB2023, p.32-35]',
    },
  ];

  const warnings: AuditWarning[] = [];

  if (emergencySeverity !== 'low') {
    warnings.push({
      dimension: 'emergency',
      severity: emergencySeverity,
      title:
        emergencySeverity === 'high'
          ? '高危：应急现金不足 3 个月生活费'
          : '提示：应急现金低于 6 个月稳健目标',
      detail: `当前高流动性现金仅覆盖 ${emergencyMonths.toFixed(1)} 个月支出（美联储 2019 SHED 显示缺乏现金缓冲的家庭在冲击下被迫借高息债或在低点割肉资产）。`,
      action: '优先在活期、受保存款或短期国债货基中补足 3–6 个月刚性生活开支。',
      citation: '[Doc04-Fed-Explained, p.128]',
    });
  }

  if (debtSeverity !== 'low') {
    warnings.push({
      dimension: 'debt-stress',
      severity: debtSeverity,
      title:
        debtSeverity === 'high'
          ? '高危：加息或收入下滑将击穿偿债红线（DSR > 40%）'
          : '提示：浮动利率与偿债压力需提前留出余量',
      detail: `基准 DSR 为 ${(currentDsr * 100).toFixed(1)}%；在 +${rateShockBps} bps 加息下升至 ${(rateStressedDsr * 100).toFixed(1)}%，若叠加 ${(incomeShockPct * 100).toFixed(0)}% 收入缩水则飙升至 ${(combinedStressedDsr * 100).toFixed(1)}%。`,
      action: '降低杠杆、优先偿还浮动利率高息债，或将核心按揭锁定为可承受的固定利率结构。',
      citation: '[Doc04-Fed-Explained, p.55; Doc03-OpenStax-Macro3e, p.603]',
    });
  }

  if (liquiditySeverity !== 'low') {
    warnings.push({
      dimension: 'liquidity-concentration',
      severity: liquiditySeverity,
      title:
        liquiditySeverity === 'high'
          ? '高危：未投保存款或单一机构集中度过高'
          : '提示：存在部分超出存款保险上限的集中资金',
      detail: `约 ${(uninsuredDepositRatio * 100).toFixed(0)}% 的流动资金暴露于未投保或单一中小机构风险（2023 SVB 94% 未投保存款 48 小时挤兑揭示了流动性错配风险）。`,
      action: '将大额流动资金分散至多家受保银行账户或高流动性短期国债工具，杜绝短钱长配。',
      citation: '[Doc05-Fed-SVB2023, p.35-38]',
    });
  }

  if (correlationSeverity !== 'low') {
    warnings.push({
      dimension: 'job-asset-correlation',
      severity: correlationSeverity,
      title:
        correlationSeverity === 'high'
          ? '高危：职业收入与金融资产高度绑定同一顺周期行业'
          : '提示：人力资本与金融资产存在明显同源暴露',
      detail: `收入—资产同源度达 ${(jobAssetCorrelation * 100).toFixed(0)}%，一旦行业与利率周期反转，可能同时遭遇裁员、公司股票腰斩与房贷挤压三重打击。`,
      action: '逐步减持单一雇主/同行业股票集中仓位，将金融资产分散配置至与自身行业低相关的宽基与稳健资产。',
      citation: '[Doc05-Fed-SVB2023, p.32-35]',
    });
  }

  const hasHighRiskAlert = dimensions.some((d) => d.severity === 'high');
  const hasModerateAlert = dimensions.some((d) => d.severity === 'moderate');
  const overallSeverity: AuditSeverity = hasHighRiskAlert
    ? 'high'
    : hasModerateAlert
      ? 'moderate'
      : 'low';
  const score = dimensions.reduce((acc, d) => acc + d.score, 0);

  return {
    score,
    overallSeverity,
    hasHighRiskAlert,
    metrics: {
      emergencyMonths,
      coversShed400Threshold,
      currentDsr,
      rateStressedDsr,
      combinedStressedDsr,
      stressedMonthlyDebtPayment,
      stressedMonthlyIncome,
      uninsuredDepositRatio,
      jobAssetCorrelation,
    },
    dimensions,
    warnings,
  };
}
