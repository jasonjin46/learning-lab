/**
 * Module 9 Math Engine: Saving-Investment Identity, Uncovered Interest Parity (UIP)
 * & Emerging-Market Currency Mismatch Stress Test
 *
 * Primary-source anchoring:
 * - [Doc03-OpenStax-Macro3e, p.262-279, 401-424, 454-460, 485-486]
 *   National Saving & Investment Identity, FX market supply-demand, Figure 16.9 Thai bank insolvency
 *
 * Errata explicitly avoided (MASTER_KNOWLEDGE_BASE Section 0.4 E-05, E-06 & CONTROVERSIES Ch.8 #4):
 * - Explicit quote convention everywhere: FX = local (foreign) currency per 1 domestic (USD) unit.
 *   Therefore a Fed rate hike raises E_spot (e.g., 18.89 -> 19.63 MXN/USD = USD appreciation,
 *   fixing OpenStax Fig.16.7 typo that moved 10 -> 9 pesos/USD).
 * - Reports BOTH quote-side percentage changes to eliminate base-direction confusion:
 *   USD appreciation = (E1 - E0) / E0, while local-currency depreciation in USD terms = 1 - E0 / E1.
 */

export interface SavingInvestmentInput {
  /** Private domestic saving S */
  privateSaving: number;
  /** Government fiscal balance T - G (positive = budget surplus, negative = budget deficit) */
  publicSurplus: number;
  /** Domestic private physical investment I */
  privateInvestment: number;
}

export interface SavingInvestmentIdentityResult {
  privateSaving: number;
  publicSurplus: number;
  /** National saving = S + (T - G) */
  nationalSaving: number;
  privateInvestment: number;
  /** Net exports NX = X - M = S + (T - G) - I */
  netExports: number;
  /** Trade deficit = M - X = -NX */
  tradeDeficit: number;
  /** Net foreign financial capital inflow = M - X = -NX */
  foreignCapitalInflow: number;
  /** Accounting check: [S + (T - G) + (M - X)] - I, strictly 0 */
  identityResidual: number;
  tradeBalanceStatus: 'surplus' | 'balanced' | 'deficit';
}

/**
 * Solves the National Saving & Investment Identity:
 *   S + (T - G) + (M - X) === I   <=>   NX = X - M = S + (T - G) - I
 *
 * Epistemic tag: [会计/数学恒等式与央行硬机制] [Doc03-OpenStax-Macro3e, p.272-275, 454-456].
 * Note: An accounting identity always holds ex post, but does NOT imply 1:1 "twin deficits"
 * (budget & trade deficits are "more like cousins than twins" [Doc03, p.457-458]).
 */
export function checkSavingInvestmentIdentity(
  input: SavingInvestmentInput,
): SavingInvestmentIdentityResult {
  const { privateSaving, publicSurplus, privateInvestment } = input;
  if (
    !Number.isFinite(privateSaving) ||
    !Number.isFinite(publicSurplus) ||
    !Number.isFinite(privateInvestment)
  ) {
    throw new RangeError('saving-investment identity inputs must be finite numbers');
  }

  const nationalSaving = privateSaving + publicSurplus;
  const netExports = nationalSaving - privateInvestment;
  const tradeDeficit = -netExports;
  const foreignCapitalInflow = tradeDeficit;
  const identityResidual = nationalSaving + foreignCapitalInflow - privateInvestment;

  const tradeBalanceStatus =
    Math.abs(netExports) < 1e-9 ? 'balanced' : netExports > 0 ? 'surplus' : 'deficit';

  return {
    privateSaving,
    publicSurplus,
    nationalSaving,
    privateInvestment,
    netExports,
    tradeDeficit,
    foreignCapitalInflow,
    identityResidual,
    tradeBalanceStatus,
  };
}

export interface SolveInvestmentInput {
  /** Private domestic saving S */
  privateSaving: number;
  /** Government fiscal balance T - G (positive = surplus, negative = deficit) */
  publicSurplus: number;
  /** Net exports NX = X - M (positive = trade surplus, negative = trade deficit) */
  netExports: number;
}

/**
 * Helper solving implied private investment I from S, (T - G), and NX = X - M:
 *   I = S + (T - G) - (X - M) = S + (T - G) + (M - X)
 * Directly reproduces OpenStax Ch.18 Q1 (S=600, T-G=200, X-M=100 => I=700).
 */
export function solveInvestmentFromIdentity(
  input: SolveInvestmentInput,
): SavingInvestmentIdentityResult {
  const { privateSaving, publicSurplus, netExports } = input;
  if (
    !Number.isFinite(privateSaving) ||
    !Number.isFinite(publicSurplus) ||
    !Number.isFinite(netExports)
  ) {
    throw new RangeError('inputs must be finite numbers');
  }
  const privateInvestment = privateSaving + publicSurplus - netExports;
  return checkSavingInvestmentIdentity({
    privateSaving,
    publicSurplus,
    privateInvestment,
  });
}

export interface UipSpotResult {
  /** Implied spot exchange rate E_spot (foreign currency per 1 domestic unit, e.g., MXN/USD) */
  spotRate: number;
  /** Expected future spot rate E^e (foreign currency per 1 domestic unit) */
  expectedSpot: number;
  domesticRate: number;
  foreignRate: number;
  /** Interest-rate spread i_dom - i_for */
  rateDifferential: number;
  /** Exact expected future domestic appreciation (E^e / E_spot - 1) */
  impliedExpectedChangePct: number;
  quoteConvention: 'foreign-per-domestic';
}

/**
 * Uncovered Interest Parity (UIP) spot exchange rate equilibrium:
 *   E_spot = E^e * (1 + i_dom) / (1 + i_for)
 *
 * Quote convention: E is units of foreign currency per 1 unit of domestic currency (e.g., MXN per 1 USD).
 * Higher E_spot means domestic currency (USD) APPRECIATES and foreign currency DEPRECIATES.
 *
 * Epistemic tag: [学派争议/经验法则] (risk-neutral theoretical equilibrium; real-world UIP
 * deviates due to risk premia & carry trades; CIP with forward lock-in is no-arbitrage).
 */
export function uipSpotRate(
  expectedSpotForeignPerDom: number,
  domesticRate: number,
  foreignRate: number,
): UipSpotResult {
  if (!Number.isFinite(expectedSpotForeignPerDom) || expectedSpotForeignPerDom <= 0) {
    throw new RangeError('expectedSpotForeignPerDom must be a finite positive number');
  }
  if (!Number.isFinite(domesticRate) || 1 + domesticRate <= 0) {
    throw new RangeError('domesticRate must satisfy 1 + domesticRate > 0');
  }
  if (!Number.isFinite(foreignRate) || 1 + foreignRate <= 0) {
    throw new RangeError('foreignRate must satisfy 1 + foreignRate > 0');
  }

  const spotRate = expectedSpotForeignPerDom * ((1 + domesticRate) / (1 + foreignRate));
  const rateDifferential = domesticRate - foreignRate;
  const impliedExpectedChangePct = (expectedSpotForeignPerDom / spotRate - 1) * 100;

  return {
    spotRate,
    expectedSpot: expectedSpotForeignPerDom,
    domesticRate,
    foreignRate,
    rateDifferential,
    impliedExpectedChangePct,
    quoteConvention: 'foreign-per-domestic',
  };
}

export interface UipRateSweepPoint {
  domesticRate: number;
  rateDifferential: number;
  spotRate: number;
  /** Spot appreciation relative to baseDomesticRate (%) */
  usdAppreciationVsBasePct: number;
  /** Implied capital-outflow pressure index (positive when domesticRate rises above base) */
  emCapitalOutflowPressureBps: number;
}

export interface UipRateSweepParams {
  expectedSpotForeignPerDom: number;
  foreignRate: number;
  minDomesticRate?: number;
  maxDomesticRate?: number;
  step?: number;
  baseDomesticRate?: number;
}

/**
 * Generates a domestic (e.g., Fed) interest-rate sweep curve illustrating how rate hikes
 * strengthen the domestic currency (USD) and intensify capital-outflow pressure on EM currencies.
 */
export function buildUipRateSweep(params: UipRateSweepParams): UipRateSweepPoint[] {
  const minDomesticRate = params.minDomesticRate ?? 0.0;
  const maxDomesticRate = params.maxDomesticRate ?? 0.08;
  const step = params.step ?? 0.005;
  const baseDomesticRate = params.baseDomesticRate ?? 0.02;

  if (!Number.isFinite(step) || step <= 0 || maxDomesticRate <= minDomesticRate) {
    throw new RangeError('invalid UIP sweep bounds or step');
  }

  const baseSpot = uipSpotRate(
    params.expectedSpotForeignPerDom,
    baseDomesticRate,
    params.foreignRate,
  ).spotRate;

  const points: UipRateSweepPoint[] = [];
  const count = Math.round((maxDomesticRate - minDomesticRate) / step);
  for (let i = 0; i <= count; i++) {
    const domesticRate = Number((minDomesticRate + i * step).toFixed(6));
    if (domesticRate > maxDomesticRate + 1e-9) break;
    const res = uipSpotRate(params.expectedSpotForeignPerDom, domesticRate, params.foreignRate);
    points.push({
      domesticRate,
      rateDifferential: res.rateDifferential,
      spotRate: res.spotRate,
      usdAppreciationVsBasePct: ((res.spotRate - baseSpot) / baseSpot) * 100,
      emCapitalOutflowPressureBps: (domesticRate - baseDomesticRate) * 10000,
    });
  }
  return points;
}

export interface CurrencyMismatchStressResult {
  usdDebtMillions: number;
  initialFxLocalPerUsd: number;
  shockedFxLocalPerUsd: number;
  domesticDefaultRate: number;
  /** Domestic-currency loans originated = usdDebtMillions * initialFxLocalPerUsd (millions local) */
  localLoans: number;
  /** Domestic-currency repayments collected = localLoans * (1 - domesticDefaultRate) (millions local) */
  recoveredLocal: number;
  /** USD value recovered after FX conversion = recoveredLocal / shockedFxLocalPerUsd (millions USD) */
  recoveredUsd: number;
  /** Net profit/loss in millions USD = recoveredUsd - usdDebtMillions */
  netPnlUsd: number;
  /** Signed return fraction = netPnlUsd / usdDebtMillions (e.g., -0.20 = -20%) */
  pnlPct: number;
  /** Non-negative loss magnitude fraction = max(0, -netPnlUsd / usdDebtMillions) (e.g., 0.20 = 20% loss) */
  lossPct: number;
  /** Pure FX-mismatch loss component (even if domesticDefaultRate === 0), in millions USD */
  fxOnlyPnlUsd: number;
  /** Additional USD loss caused by domestic loan defaults, in millions USD */
  additionalCreditLossUsd: number;
  /** USD appreciation vs local currency: (E1 - E0) / E0 */
  usdAppreciationPct: number;
  /** Local currency depreciation in USD terms: 1 - E0 / E1 (e.g., 40->80 = 50% drop) */
  localDepreciationVsUsdPct: number;
  /** Initial equity buffer in millions USD = usdDebtMillions * initialEquityBufferPct */
  initialEquityUsd: number;
  /** Remaining bank equity after shock in millions USD */
  postShockEquityUsd: number;
  /** True when postShockEquityUsd <= 0 (bank is insolvent) */
  equityWipedOut: boolean;
}

/**
 * Reproduces the Emerging-Market bank currency-mismatch insolvency mechanism from
 * [Doc03-OpenStax-Macro3e, p.413-414 Figure 16.9] (1997 Thai bank borrowing USD & lending Baht).
 *
 * Epistemic tag: [会计/数学恒等式与央行硬机制] (exact balance-sheet FX accounting).
 */
export function emCurrencyMismatchStress(
  usdDebtMillions: number,
  initialFxLocalPerUsd: number,
  shockedFxLocalPerUsd: number,
  domesticDefaultRate = 0,
  initialEquityBufferPct = 0.12,
): CurrencyMismatchStressResult {
  if (!Number.isFinite(usdDebtMillions) || usdDebtMillions <= 0) {
    throw new RangeError('usdDebtMillions must be a finite positive number');
  }
  if (!Number.isFinite(initialFxLocalPerUsd) || initialFxLocalPerUsd <= 0) {
    throw new RangeError('initialFxLocalPerUsd must be a finite positive number');
  }
  if (!Number.isFinite(shockedFxLocalPerUsd) || shockedFxLocalPerUsd <= 0) {
    throw new RangeError('shockedFxLocalPerUsd must be a finite positive number');
  }
  if (
    !Number.isFinite(domesticDefaultRate) ||
    domesticDefaultRate < 0 ||
    domesticDefaultRate > 1
  ) {
    throw new RangeError('domesticDefaultRate must be in [0, 1]');
  }
  if (!Number.isFinite(initialEquityBufferPct) || initialEquityBufferPct < 0) {
    throw new RangeError('initialEquityBufferPct must be a finite non-negative number');
  }

  const localLoans = usdDebtMillions * initialFxLocalPerUsd;
  const recoveredLocal = localLoans * (1 - domesticDefaultRate);
  const recoveredUsd = recoveredLocal / shockedFxLocalPerUsd;
  const netPnlUsd = recoveredUsd - usdDebtMillions;
  const pnlPct = netPnlUsd / usdDebtMillions;
  const lossPct = Math.max(0, -pnlPct);

  const fxOnlyRecoveredUsd = localLoans / shockedFxLocalPerUsd;
  const fxOnlyPnlUsd = fxOnlyRecoveredUsd - usdDebtMillions;
  const additionalCreditLossUsd = recoveredUsd - fxOnlyRecoveredUsd;

  const usdAppreciationPct =
    (shockedFxLocalPerUsd - initialFxLocalPerUsd) / initialFxLocalPerUsd;
  const localDepreciationVsUsdPct = 1 - initialFxLocalPerUsd / shockedFxLocalPerUsd;

  const initialEquityUsd = usdDebtMillions * initialEquityBufferPct;
  const postShockEquityUsd = initialEquityUsd + netPnlUsd;
  const equityWipedOut = postShockEquityUsd <= 1e-12;

  return {
    usdDebtMillions,
    initialFxLocalPerUsd,
    shockedFxLocalPerUsd,
    domesticDefaultRate,
    localLoans,
    recoveredLocal,
    recoveredUsd,
    netPnlUsd,
    pnlPct,
    lossPct,
    fxOnlyPnlUsd,
    additionalCreditLossUsd,
    usdAppreciationPct,
    localDepreciationVsUsdPct,
    initialEquityUsd,
    postShockEquityUsd,
    equityWipedOut,
  };
}
