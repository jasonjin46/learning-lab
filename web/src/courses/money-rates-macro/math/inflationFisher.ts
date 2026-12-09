/**
 * Module 2: Inflation, Deflation, Exact Fisher Equation & After-Tax Real Returns
 *
 * Epistemic grounding:
 * - [会计/数学恒等式与央行硬机制] Compound purchasing power erosion `PP(T) = M0 / (1 + pi)^T`,
 *   exact Fisher identity `1 + r = (1 + i) / (1 + pi)`, and nominal-interest tax distortion
 *   `r_after = (1 + i*(1 - tau)) / (1 + pi) - 1`:
 *   OpenStax Principles of Macroeconomics 3e (`[Doc03-OpenStax-Macro3e, p.160-165, 248-249, 259, 389]`).
 */

export interface FisherRealRateResult {
  nominalRate: number;
  inflationRate: number;
  /** Exact Fisher real rate: (1 + i) / (1 + pi) - 1. */
  exact: number;
  /** Linear Fisher approximation: i - pi. */
  approx: number;
  /** Approximation error: exact - approx (negative when i > 0 and pi > 0). */
  approxError: number;
}

export interface AfterTaxRealRateResult {
  nominalRate: number;
  inflationRate: number;
  taxRate: number;
  /** Nominal yield remaining after tax: i * (1 - tau). */
  afterTaxNominal: number;
  /** Pre-tax exact real return: (1 + i) / (1 + pi) - 1. */
  preTaxRealExact: number;
  /** Exact after-tax real return: (1 + i * (1 - tau)) / (1 + pi) - 1. */
  exact: number;
  /** Linear approximation: i * (1 - tau) - pi. */
  approx: number;
  /** Approximation error: exact - approx. */
  approxError: number;
  /** Real return lost purely to nominal-interest taxation: exact - preTaxRealExact (<= 0 when i >= 0). */
  taxInflationWedge: number;
  /** Effective tax rate on REAL return (1 - exact / preTaxRealExact), or null if pre-tax real return <= 0. */
  effectiveRealTaxRate: number | null;
}

export interface PurchasingPowerPoint {
  year: number;
  priceLevelIndex: number;
  nominalCash: number;
  realCashPower: number;
  cashRealChangePct: number;
  nominalAccountPreTax: number;
  realAccountPreTax: number;
  nominalAccountAfterTax: number;
  realAccountAfterTax: number;
}

export interface PurchasingPowerSeriesParams {
  initialAmount: number;
  annualInflation: number;
  years: number;
  nominalInterestRate?: number;
  taxRate?: number;
}

export interface PurchasingPowerSeriesResult {
  params: Required<PurchasingPowerSeriesParams>;
  points: PurchasingPowerPoint[];
  finalRealCashPower: number;
  finalRealPreTax: number;
  finalRealAfterTax: number;
  /** Years until purchasing power halves (ln 2 / ln(1 + pi)), or null when inflation <= 0. */
  halfLifeYears: number | null;
}

export interface InflationRegimeComparison {
  id: string;
  label: string;
  annualInflation: number;
  finalPurchasingPower: number;
  realChangePct: number;
  halfLifeYears: number | null;
  series: PurchasingPowerPoint[];
}

export interface RosalieBenchmarkResult {
  initialAnnualPension: number;
  annualInflation: number;
  years: number;
  finalRealPension: number;
  purchasingPowerLossPct: number;
  series: PurchasingPowerPoint[];
}

/**
 * OpenStax Ch. 9 Rosalie fixed-pension anchor (`[Doc03-OpenStax-Macro3e, p.259]`):
 * $20,000/yr fixed pension eroded by 6% annual inflation over 16 years -> $7,872.93.
 */
export const ROSALIE_PENSION_BENCHMARK = {
  initialAnnualPension: 20000,
  annualInflation: 0.06,
  years: 16,
} as const;

export const CANONICAL_INFLATION_REGIMES = [
  { id: 'target-2', label: '2% Central Bank Target', annualInflation: 0.02 },
  { id: 'moderate-3', label: '3% Historical Moderate', annualInflation: 0.03 },
  { id: 'elevated-5', label: '5% Elevated Inflation', annualInflation: 0.05 },
  { id: 'high-8', label: '8% High Inflation', annualInflation: 0.08 },
  { id: 'deflation-neg3', label: '-3% Deflation', annualInflation: -0.03 },
] as const;

function assertValidInflation(inflationRate: number): void {
  if (!Number.isFinite(inflationRate) || inflationRate <= -1) {
    throw new Error('inflationRate must be finite and strictly greater than -1 (-100%)');
  }
}

/**
 * Exact compound real purchasing power of a fixed nominal amount after `years`
 * at constant annual inflation rate `annualInflation`:
 *   PP(T) = M0 / (1 + pi)^T
 */
export function purchasingPower(
  initialAmount: number,
  annualInflation: number,
  years: number,
): number {
  if (!Number.isFinite(initialAmount) || initialAmount < 0) {
    throw new Error('initialAmount must be a finite number >= 0');
  }
  assertValidInflation(annualInflation);
  if (!Number.isFinite(years) || years < 0) {
    throw new Error('years must be a finite number >= 0');
  }
  return initialAmount / Math.pow(1 + annualInflation, years);
}

/**
 * Exact vs. approximate Fisher real interest rate equation:
 *   r_exact = (1 + i) / (1 + pi) - 1
 *   r_approx = i - pi
 */
export function fisherRealRate(
  nominalRate: number,
  inflationRate: number,
): FisherRealRateResult {
  if (!Number.isFinite(nominalRate)) {
    throw new Error('nominalRate must be finite');
  }
  assertValidInflation(inflationRate);

  const exact = (1 + nominalRate) / (1 + inflationRate) - 1;
  const approx = nominalRate - inflationRate;
  const approxError = exact - approx;

  return {
    nominalRate,
    inflationRate,
    exact,
    approx,
    approxError,
  };
}

/**
 * After-tax real return under nominal-interest taxation (`[Doc03-OpenStax-Macro3e, p.248]`):
 *   i_after = i * (1 - tau)
 *   r_after_exact = (1 + i * (1 - tau)) / (1 + pi) - 1
 */
export function afterTaxRealRate(
  nominalRate: number,
  inflationRate: number,
  taxRate: number,
): AfterTaxRealRateResult {
  if (!Number.isFinite(nominalRate)) {
    throw new Error('nominalRate must be finite');
  }
  assertValidInflation(inflationRate);
  if (!Number.isFinite(taxRate) || taxRate < 0 || taxRate > 1) {
    throw new Error('taxRate must be finite and within [0, 1]');
  }

  const afterTaxNominal = nominalRate * (1 - taxRate);
  const preTaxRealExact = (1 + nominalRate) / (1 + inflationRate) - 1;
  const exact = (1 + afterTaxNominal) / (1 + inflationRate) - 1;
  const approx = afterTaxNominal - inflationRate;
  const approxError = exact - approx;
  const taxInflationWedge = exact - preTaxRealExact;
  const effectiveRealTaxRate =
    preTaxRealExact > 1e-12 ? 1 - exact / preTaxRealExact : null;

  return {
    nominalRate,
    inflationRate,
    taxRate,
    afterTaxNominal,
    preTaxRealExact,
    exact,
    approx,
    approxError,
    taxInflationWedge,
    effectiveRealTaxRate,
  };
}

/**
 * Year-by-year path comparing zero-interest cash vs. pre-tax and after-tax interest-bearing accounts
 * in both nominal and real (inflation-adjusted) terms.
 */
export function simulatePurchasingPowerSeries(
  params: PurchasingPowerSeriesParams,
): PurchasingPowerSeriesResult {
  const {
    initialAmount,
    annualInflation,
    years,
    nominalInterestRate = 0,
    taxRate = 0,
  } = params;

  if (!Number.isFinite(initialAmount) || initialAmount < 0) {
    throw new Error('initialAmount must be a finite number >= 0');
  }
  assertValidInflation(annualInflation);
  if (!Number.isFinite(years) || years < 0) {
    throw new Error('years must be a finite number >= 0');
  }
  if (!Number.isFinite(nominalInterestRate) || nominalInterestRate <= -1) {
    throw new Error('nominalInterestRate must be finite and > -1');
  }
  if (!Number.isFinite(taxRate) || taxRate < 0 || taxRate > 1) {
    throw new Error('taxRate must be within [0, 1]');
  }

  const wholeYears = Math.max(0, Math.round(years));
  const afterTaxNominal = nominalInterestRate * (1 - taxRate);
  const points: PurchasingPowerPoint[] = [];

  for (let y = 0; y <= wholeYears; y++) {
    const deflator = Math.pow(1 + annualInflation, y);
    const realCashPower = initialAmount / deflator;
    const nominalAccountPreTax = initialAmount * Math.pow(1 + nominalInterestRate, y);
    const realAccountPreTax = nominalAccountPreTax / deflator;
    const nominalAccountAfterTax = initialAmount * Math.pow(1 + afterTaxNominal, y);
    const realAccountAfterTax = nominalAccountAfterTax / deflator;

    points.push({
      year: y,
      priceLevelIndex: 100 * deflator,
      nominalCash: initialAmount,
      realCashPower,
      cashRealChangePct:
        initialAmount > 0 ? (realCashPower - initialAmount) / initialAmount : 0,
      nominalAccountPreTax,
      realAccountPreTax,
      nominalAccountAfterTax,
      realAccountAfterTax,
    });
  }

  const last = points[points.length - 1];
  const halfLifeYears =
    annualInflation > 0 ? Math.log(2) / Math.log(1 + annualInflation) : null;

  return {
    params: {
      initialAmount,
      annualInflation,
      years: wholeYears,
      nominalInterestRate,
      taxRate,
    },
    points,
    finalRealCashPower: last.realCashPower,
    finalRealPreTax: last.realAccountPreTax,
    finalRealAfterTax: last.realAccountAfterTax,
    halfLifeYears,
  };
}

/**
 * Multi-decade comparison across canonical inflation/deflation regimes
 * (2%, 3%, 5%, 8%, and -3% deflation by default).
 */
export function compareInflationRegimes(
  initialAmount = 100,
  years = 30,
  regimes: ReadonlyArray<{ id: string; label: string; annualInflation: number }> = CANONICAL_INFLATION_REGIMES,
): InflationRegimeComparison[] {
  return regimes.map((regime) => {
    const sim = simulatePurchasingPowerSeries({
      initialAmount,
      annualInflation: regime.annualInflation,
      years,
    });
    return {
      id: regime.id,
      label: regime.label,
      annualInflation: regime.annualInflation,
      finalPurchasingPower: sim.finalRealCashPower,
      realChangePct:
        initialAmount > 0
          ? (sim.finalRealCashPower - initialAmount) / initialAmount
          : 0,
      halfLifeYears: sim.halfLifeYears,
      series: sim.points,
    };
  });
}

/**
 * Computes the exact OpenStax Rosalie fixed-pension benchmark (`[Doc03, p.259]`):
 * $20,000/yr at 6% annual inflation for 16 years -> $7,872.93 (-60.64%).
 */
export function computeRosaliePensionBenchmark(): RosalieBenchmarkResult {
  const { initialAnnualPension, annualInflation, years } = ROSALIE_PENSION_BENCHMARK;
  const sim = simulatePurchasingPowerSeries({
    initialAmount: initialAnnualPension,
    annualInflation,
    years,
  });
  return {
    initialAnnualPension,
    annualInflation,
    years,
    finalRealPension: sim.finalRealCashPower,
    purchasingPowerLossPct:
      (sim.finalRealCashPower - initialAnnualPension) / initialAnnualPension,
    series: sim.points,
  };
}

/**
 * Exact multiplicative decomposition of cumulative real growth vs. naive subtraction
 * (`[Doc03-OpenStax-Macro3e, p.160-165]`):
 *   g_real = (1 + g_nom) / (1 + pi_cum) - 1
 */
export function exactCumulativeRealGrowth(
  nominalCumulativeGrowth: number,
  priceCumulativeGrowth: number,
): { exactRealGrowth: number; naiveDifference: number; error: number } {
  assertValidInflation(priceCumulativeGrowth);
  if (!Number.isFinite(nominalCumulativeGrowth)) {
    throw new Error('nominalCumulativeGrowth must be finite');
  }
  const exactRealGrowth = (1 + nominalCumulativeGrowth) / (1 + priceCumulativeGrowth) - 1;
  const naiveDifference = nominalCumulativeGrowth - priceCumulativeGrowth;
  return {
    exactRealGrowth,
    naiveDifference,
    error: exactRealGrowth - naiveDifference,
  };
}
