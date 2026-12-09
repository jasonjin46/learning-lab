/**
 * Module 3: Interest Rates as Financial Gravity — Multi-Period PDV, Gordon Perpetuity & Real Estate DCF
 *
 * Epistemic grounding:
 * - [会计/数学恒等式与央行硬机制] Standard financial mathematics deduction from compound future value
 *   inversion (`[Doc03-OpenStax-Macro3e, p.189-190, 360]`), equity/dividend discounting (`[Doc06, p.2]`),
 *   and Economic Value of Equity (`[Doc05-Fed-SVB2023, p.35, 75-76]`).
 */

export interface DiscountedCashFlowItem {
  period: number;
  cashFlow: number;
  discountFactor: number;
  pv: number;
  /** Fraction of total PV contributed by this period (0 when total PV <= 0). */
  weight: number;
}

export interface PresentValueResult {
  pv: number;
  /** Cash-flow PV-weighted average timing in periods (Macaulay duration). */
  macaulayDuration: number;
  /** First-order percentage sensitivity to discount rate: D_mac / (1 + r). */
  modifiedDuration: number;
  discountRate: number;
  discountedCashFlows: DiscountedCashFlowItem[];
}

export interface GordonPerpetuityResult {
  valid: boolean;
  reason: string | null;
  cf1: number;
  riskFreeRate: number;
  riskPremium: number;
  growthRate: number;
  discountRate: number;
  /** Denominator spread: r_f + RP - g. */
  spread: number;
  /** Perpetual present value CF1 / (r_f + RP - g), or null if singularity guard triggered. */
  pv: number | null;
  /** First-order semi-elasticity (1 / PV) * dPV / dr_f = -1 / (r - g), or null if invalid. */
  rateElasticity: number | null;
  /** Magnitude of implied modified duration 1 / (r - g), or null if invalid. */
  impliedDuration: number | null;
}

export type CanonicalAssetId =
  | 'cash-cow-3y'
  | 'level-10y'
  | 'backloaded-growth-10y'
  | 'gordon-perpetuity';

export interface AssetRateShockComparisonItem {
  id: CanonicalAssetId;
  label: string;
  baseDiscountRate: number;
  shockedDiscountRate: number;
  basePv: number | null;
  shockedPv: number | null;
  pctChange: number | null;
  macaulayDuration: number | null;
  valid: boolean;
}

export interface AssetRateShockComparison {
  baseRf: number;
  shockedRf: number;
  deltaRfBps: number;
  cashFlowBoostPct: number;
  assets: AssetRateShockComparisonItem[];
}

export interface AssetRateSweepPoint {
  riskFreeRate: number;
  cashCow3yPv: number;
  level10yPv: number;
  backloadedGrowth10yPv: number;
  gordonPerpetuityPv: number | null;
  /** Normalized to 100 at `baseRf` for clean multi-asset overlay charting. */
  cashCow3yIndexed: number;
  level10yIndexed: number;
  backloadedGrowth10yIndexed: number;
  gordonPerpetuityIndexed: number | null;
}

export interface RealEstateDcfParams {
  /** Annual Net Operating Income (Year 1). */
  annualNoi: number;
  /** Risk-free benchmark rate (e.g. 10Y Treasury yield). */
  riskFreeRate: number;
  /** Property risk & illiquidity premium above risk-free rate. */
  propertyRiskPremium: number;
  /** Expected annual NOI / rent growth rate g. */
  rentGrowthRate: number;
  /** Down payment fraction of property value (e.g. 0.20 for 20%). */
  downPaymentRatio?: number;
  /** Annual fixed mortgage interest rate (e.g. 0.065). */
  mortgageRate?: number;
  /** Mortgage amortization term in years (e.g. 30). */
  mortgageYears?: number;
  /** Optional fixed monthly payment budget to compute max affordable loan/price. */
  monthlyPaymentBudget?: number;
}

export interface RealEstateDcfResult {
  valid: boolean;
  reason: string | null;
  /** Implied cap rate = r_f + propertyRiskPremium - rentGrowthRate. */
  capRate: number;
  /** Fair property value = annualNoi / capRate (null if capRate <= 0.005). */
  propertyValue: number | null;
  /** Valuation sensitivity -1 / capRate. */
  rateElasticity: number | null;
  loanAmount: number | null;
  monthlyMortgagePayment: number | null;
  annualDebtService: number | null;
  /** Debt service coverage ratio (annualNoi / annualDebtService). */
  dscr: number | null;
  /** Max affordable loan under monthlyPaymentBudget at mortgageRate, if budget supplied. */
  maxAffordableLoan: number | null;
  /** Max affordable home price given monthlyPaymentBudget and downPaymentRatio. */
  maxAffordableHomePrice: number | null;
}

/** Minimum allowable Gordon denominator `r_f + RP - g` (50 bps) to prevent near-singularity blow-up. */
export const GORDON_MIN_SPREAD = 0.005;

export const CANONICAL_CASH_FLOWS = {
  cashCow3y: [100, 100, 100] as readonly number[],
  level10y: [100, 100, 100, 100, 100, 100, 100, 100, 100, 100] as readonly number[],
  backloadedGrowth10y: [0, 0, 0, 0, 0, 20, 40, 80, 120, 180] as readonly number[],
  gordon: {
    cf1: 100,
    growthRate: 0.03,
    riskPremium: 0.04,
  },
} as const;

/**
 * Exact discrete multi-period present value and PV-weighted cash-flow duration:
 *   PV = sum_{t=1}^n CF_t / (1 + r)^t
 */
export function presentValueCashFlows(
  cashFlows: readonly number[],
  discountRate: number,
): PresentValueResult {
  if (!Number.isFinite(discountRate) || discountRate <= -1) {
    throw new Error('discountRate must be finite and strictly greater than -1');
  }

  const onePlusR = 1 + discountRate;
  let pv = 0;
  let weightedTimeSum = 0;

  const rawItems: Array<{ period: number; cashFlow: number; discountFactor: number; pv: number }> = [];
  let factorPow = onePlusR;

  for (let i = 0; i < cashFlows.length; i++) {
    const cf = cashFlows[i];
    if (!Number.isFinite(cf)) {
      throw new Error(`cashFlows[${i}] must be finite`);
    }
    const period = i + 1;
    const discountFactor = 1 / factorPow;
    const itemPv = cf * discountFactor;
    pv += itemPv;
    weightedTimeSum += period * itemPv;
    rawItems.push({ period, cashFlow: cf, discountFactor, pv: itemPv });
    factorPow *= onePlusR;
  }

  const discountedCashFlows: DiscountedCashFlowItem[] = rawItems.map((item) => ({
    ...item,
    weight: pv > 0 ? item.pv / pv : 0,
  }));

  const macaulayDuration = pv > 0 ? weightedTimeSum / pv : 0;
  const modifiedDuration = macaulayDuration / onePlusR;

  return {
    pv,
    macaulayDuration,
    modifiedDuration,
    discountRate,
    discountedCashFlows,
  };
}

/**
 * Gordon Growth Perpetuity Valuation with strict singularity guard (`r_f + RP - g > 0.005`):
 *   PV_inf = CF1 / (r_f + RP - g)
 *   dPV / (PV * dr_f) = -1 / (r_f + RP - g)
 */
export function gordonPerpetuityValue(
  cf1: number,
  riskFreeRate: number,
  riskPremium: number,
  growthRate: number,
): GordonPerpetuityResult {
  if (
    !Number.isFinite(cf1) ||
    !Number.isFinite(riskFreeRate) ||
    !Number.isFinite(riskPremium) ||
    !Number.isFinite(growthRate)
  ) {
    throw new Error('Gordon perpetuity parameters must all be finite numbers');
  }
  if (cf1 < 0) {
    throw new Error('cf1 must be >= 0');
  }

  const discountRate = riskFreeRate + riskPremium;
  const spread = discountRate - growthRate;

  if (spread <= GORDON_MIN_SPREAD + 1e-12) {
    return {
      valid: false,
      reason:
        spread <= 1e-12
          ? 'Discount rate (r_f + RP) must strictly exceed perpetual growth rate g; otherwise infinite present value singularity occurs.'
          : 'Spread (r_f + RP - g) must strictly exceed 0.50% (0.005) to avoid near-singularity valuation explosion.',
      cf1,
      riskFreeRate,
      riskPremium,
      growthRate,
      discountRate,
      spread,
      pv: null,
      rateElasticity: null,
      impliedDuration: null,
    };
  }

  const pv = cf1 / spread;
  const rateElasticity = -1 / spread;

  return {
    valid: true,
    reason: null,
    cf1,
    riskFreeRate,
    riskPremium,
    growthRate,
    discountRate,
    spread,
    pv,
    rateElasticity,
    impliedDuration: 1 / spread,
  };
}

/**
 * Compares the four canonical Lesson 3 assets under a risk-free rate shock (`baseRf -> shockedRf`),
 * with optional `cashFlowBoostPct` to demonstrate the numerator-vs-denominator counterexample
 * (earnings growth offsetting higher discount rates).
 */
export function compareAssetRateShock(
  baseRf: number,
  shockedRf: number,
  options: { cashFlowBoostPct?: number } = {},
): AssetRateShockComparison {
  const cashFlowBoostPct = options.cashFlowBoostPct ?? 0;
  if (!Number.isFinite(cashFlowBoostPct) || cashFlowBoostPct <= -1) {
    throw new Error('cashFlowBoostPct must be finite and > -1');
  }
  const cfScale = 1 + cashFlowBoostPct;

  const scaleCfs = (cfs: readonly number[]) => cfs.map((c) => c * cfScale);

  const cowBase = presentValueCashFlows(CANONICAL_CASH_FLOWS.cashCow3y, baseRf);
  const cowShock = presentValueCashFlows(scaleCfs(CANONICAL_CASH_FLOWS.cashCow3y), shockedRf);

  const levelBase = presentValueCashFlows(CANONICAL_CASH_FLOWS.level10y, baseRf);
  const levelShock = presentValueCashFlows(scaleCfs(CANONICAL_CASH_FLOWS.level10y), shockedRf);

  const growthBase = presentValueCashFlows(CANONICAL_CASH_FLOWS.backloadedGrowth10y, baseRf);
  const growthShock = presentValueCashFlows(scaleCfs(CANONICAL_CASH_FLOWS.backloadedGrowth10y), shockedRf);

  const { cf1, growthRate, riskPremium } = CANONICAL_CASH_FLOWS.gordon;
  const gordonBase = gordonPerpetuityValue(cf1, baseRf, riskPremium, growthRate);
  const gordonShock = gordonPerpetuityValue(cf1 * cfScale, shockedRf, riskPremium, growthRate);

  const pct = (b: number | null, s: number | null): number | null =>
    b !== null && s !== null && b > 0 ? (s - b) / b : null;

  const assets: AssetRateShockComparisonItem[] = [
    {
      id: 'cash-cow-3y',
      label: '3Y Cash Cow [100×3]',
      baseDiscountRate: baseRf,
      shockedDiscountRate: shockedRf,
      basePv: cowBase.pv,
      shockedPv: cowShock.pv,
      pctChange: pct(cowBase.pv, cowShock.pv),
      macaulayDuration: cowBase.macaulayDuration,
      valid: true,
    },
    {
      id: 'level-10y',
      label: '10Y Level [100×10]',
      baseDiscountRate: baseRf,
      shockedDiscountRate: shockedRf,
      basePv: levelBase.pv,
      shockedPv: levelShock.pv,
      pctChange: pct(levelBase.pv, levelShock.pv),
      macaulayDuration: levelBase.macaulayDuration,
      valid: true,
    },
    {
      id: 'backloaded-growth-10y',
      label: '10Y Back-Loaded Growth',
      baseDiscountRate: baseRf,
      shockedDiscountRate: shockedRf,
      basePv: growthBase.pv,
      shockedPv: growthShock.pv,
      pctChange: pct(growthBase.pv, growthShock.pv),
      macaulayDuration: growthBase.macaulayDuration,
      valid: true,
    },
    {
      id: 'gordon-perpetuity',
      label: 'Gordon Perpetuity (g=3%, ERP=4%)',
      baseDiscountRate: gordonBase.discountRate,
      shockedDiscountRate: gordonShock.discountRate,
      basePv: gordonBase.pv,
      shockedPv: gordonShock.pv,
      pctChange: pct(gordonBase.pv, gordonShock.pv),
      macaulayDuration: gordonBase.impliedDuration,
      valid: gordonBase.valid && gordonShock.valid,
    },
  ];

  return {
    baseRf,
    shockedRf,
    deltaRfBps: Math.round((shockedRf - baseRf) * 10000),
    cashFlowBoostPct,
    assets,
  };
}

/**
 * Generates a full risk-free rate sweep across the 4 canonical assets for SVG multi-curve plotting.
 */
export function generateAssetRateSweep(
  rfMin = 0.005,
  rfMax = 0.08,
  steps = 31,
  baseRf = 0.02,
): AssetRateSweepPoint[] {
  if (!Number.isFinite(rfMin) || !Number.isFinite(rfMax) || rfMax <= rfMin) {
    throw new Error('rfMax must be strictly greater than rfMin');
  }
  const safeSteps = Math.max(2, Math.min(200, Math.round(steps)));

  const baseComp = compareAssetRateShock(baseRf, baseRf);
  const baseCow = baseComp.assets[0].basePv!;
  const baseLevel = baseComp.assets[1].basePv!;
  const baseGrowth = baseComp.assets[2].basePv!;
  const baseGordon = baseComp.assets[3].basePv;

  const { cf1, growthRate, riskPremium } = CANONICAL_CASH_FLOWS.gordon;
  const points: AssetRateSweepPoint[] = [];

  for (let i = 0; i < safeSteps; i++) {
    const rf = rfMin + ((rfMax - rfMin) * i) / (safeSteps - 1);
    const cow = presentValueCashFlows(CANONICAL_CASH_FLOWS.cashCow3y, rf).pv;
    const level = presentValueCashFlows(CANONICAL_CASH_FLOWS.level10y, rf).pv;
    const growth = presentValueCashFlows(CANONICAL_CASH_FLOWS.backloadedGrowth10y, rf).pv;
    const gordon = gordonPerpetuityValue(cf1, rf, riskPremium, growthRate).pv;

    points.push({
      riskFreeRate: rf,
      cashCow3yPv: cow,
      level10yPv: level,
      backloadedGrowth10yPv: growth,
      gordonPerpetuityPv: gordon,
      cashCow3yIndexed: (cow / baseCow) * 100,
      level10yIndexed: (level / baseLevel) * 100,
      backloadedGrowth10yIndexed: (growth / baseGrowth) * 100,
      gordonPerpetuityIndexed:
        gordon !== null && baseGordon !== null ? (gordon / baseGordon) * 100 : null,
    });
  }

  return points;
}

/**
 * Exact standard fixed-rate monthly mortgage payment:
 *   M = P * r_m * (1 + r_m)^N / ((1 + r_m)^N - 1)
 */
export function computeMonthlyMortgagePayment(
  principal: number,
  annualMortgageRate: number,
  years = 30,
): number {
  if (!Number.isFinite(principal) || principal < 0) {
    throw new Error('principal must be >= 0');
  }
  if (!Number.isFinite(annualMortgageRate) || annualMortgageRate < 0) {
    throw new Error('annualMortgageRate must be >= 0');
  }
  if (!Number.isFinite(years) || years <= 0) {
    throw new Error('years must be > 0');
  }

  const n = Math.round(years * 12);
  if (annualMortgageRate === 0) {
    return principal / n;
  }
  const rm = annualMortgageRate / 12;
  const factor = Math.pow(1 + rm, n);
  return (principal * rm * factor) / (factor - 1);
}

/**
 * Inverse mortgage formula: maximum loan affordable given a fixed monthly payment budget.
 */
export function computeMaxAffordableLoan(
  monthlyPaymentBudget: number,
  annualMortgageRate: number,
  years = 30,
): number {
  if (!Number.isFinite(monthlyPaymentBudget) || monthlyPaymentBudget < 0) {
    throw new Error('monthlyPaymentBudget must be >= 0');
  }
  if (!Number.isFinite(annualMortgageRate) || annualMortgageRate < 0) {
    throw new Error('annualMortgageRate must be >= 0');
  }
  if (!Number.isFinite(years) || years <= 0) {
    throw new Error('years must be > 0');
  }

  const n = Math.round(years * 12);
  if (annualMortgageRate === 0) {
    return monthlyPaymentBudget * n;
  }
  const rm = annualMortgageRate / 12;
  const factor = Math.pow(1 + rm, n);
  return (monthlyPaymentBudget * (factor - 1)) / (rm * factor);
}

/**
 * Real-estate cap-rate DCF + fixed-rate mortgage affordability valuation simulator.
 */
export function valueRealEstateDcf(params: RealEstateDcfParams): RealEstateDcfResult {
  const {
    annualNoi,
    riskFreeRate,
    propertyRiskPremium,
    rentGrowthRate,
    downPaymentRatio = 0.2,
    mortgageRate = riskFreeRate + 0.02,
    mortgageYears = 30,
    monthlyPaymentBudget,
  } = params;

  if (!Number.isFinite(downPaymentRatio) || downPaymentRatio < 0 || downPaymentRatio >= 1) {
    throw new Error('downPaymentRatio must be within [0, 1)');
  }

  const gordon = gordonPerpetuityValue(
    annualNoi,
    riskFreeRate,
    propertyRiskPremium,
    rentGrowthRate,
  );
  const capRate = gordon.spread;

  const maxAffordableLoan =
    monthlyPaymentBudget !== undefined
      ? computeMaxAffordableLoan(monthlyPaymentBudget, Math.max(0, mortgageRate), mortgageYears)
      : null;
  const maxAffordableHomePrice =
    maxAffordableLoan !== null ? maxAffordableLoan / (1 - downPaymentRatio) : null;

  if (!gordon.valid || gordon.pv === null) {
    return {
      valid: false,
      reason: gordon.reason,
      capRate,
      propertyValue: null,
      rateElasticity: null,
      loanAmount: null,
      monthlyMortgagePayment: null,
      annualDebtService: null,
      dscr: null,
      maxAffordableLoan,
      maxAffordableHomePrice,
    };
  }

  const propertyValue = gordon.pv;
  const loanAmount = propertyValue * (1 - downPaymentRatio);
  const monthlyMortgagePayment = computeMonthlyMortgagePayment(
    loanAmount,
    Math.max(0, mortgageRate),
    mortgageYears,
  );
  const annualDebtService = monthlyMortgagePayment * 12;
  const dscr = annualDebtService > 0 ? annualNoi / annualDebtService : null;

  return {
    valid: true,
    reason: null,
    capRate,
    propertyValue,
    rateElasticity: gordon.rateElasticity,
    loanAmount,
    monthlyMortgagePayment,
    annualDebtService,
    dscr,
    maxAffordableLoan,
    maxAffordableHomePrice,
  };
}
