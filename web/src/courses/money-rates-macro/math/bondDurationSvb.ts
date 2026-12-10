/**
 * Module 5: Fixed-Income Duration, Convexity & 2023 Silicon Valley Bank (SVB) Stress Sandbox
 *
 * Epistemic grounding:
 * - [会计/数学恒等式与央行硬机制] Exact discrete bond pricing, Macaulay/Modified duration & convexity
 *   (imported & re-exported from `./bondCore`).
 * - [实证统计规律] + [会计/数学恒等式与央行硬机制] SVBFG 2022:Q4 balance sheet, AFS AOCI opt-out
 *   counterfactual (Table 14-15), HTM 6.2Y duration & tainting lock-in, and 94% uninsured deposit run:
 *   Federal Reserve SVB Review (April 28, 2023) (`[Doc05-Fed-SVB2023, p.18, 35-39, 75-78, 103]`).
 */

import { priceBondMetrics } from './bondCore';
import type { BondMetrics } from './bondCore';

export { priceBondMetrics };
export type { BondMetrics };

export interface BondYieldCurvePoint {
  ytm: number;
  deltaY: number;
  exactPrice: number;
  tangentPrice: number;
  secondOrderPrice: number;
  exactPctChange: number;
  tangentPctChange: number;
}

export interface YieldShockApproximationResult {
  face: number;
  couponRate: number;
  ytm0: number;
  ytm1: number;
  deltaY: number;
  years: number;
  freq: number;
  baseMetrics: BondMetrics;
  shockedMetrics: BondMetrics;
  basePrice: number;
  exactPrice: number;
  exactPriceChange: number;
  exactPctChange: number;
  /** First-order modified duration linear approximation: -D_mod * deltaY. */
  firstOrderPct: number;
  firstOrderPrice: number;
  /** Second-order duration + convexity approximation: -D_mod * deltaY + 0.5 * Conv * deltaY^2. */
  secondOrderPct: number;
  secondOrderPrice: number;
  /** Positive convexity protection cushion: exactPctChange - firstOrderPct (>= 0 for option-free bonds). */
  convexityCushion: number;
  /** Remaining higher-order residual: exactPctChange - secondOrderPct. */
  secondOrderError: number;
  /** Yield-vs-price curve data comparing exact curved bond price vs straight tangent line. */
  curvePoints: BondYieldCurvePoint[];
}

export type SvbSolvencyStatus =
  | 'solvent'
  | 'accounting-illusion-insolvent'
  | 'undercapitalized'
  | 'insolvent';

export type SvbLiquidityStatus = 'liquid' | 'strained' | 'run-failure';

export interface SvbStressTestResult {
  rateShockBps: number;
  depositOutflowBillions: number;
  applyAociRemoval: boolean;
  taintHtmInput: boolean;
  /** True if deposit run exhausts Cash + AFS buffer and involuntarily forces HTM liquidation/tainting. */
  autoTaintedByRun: boolean;
  isHtmTainted: boolean;

  /** Accounting illusion: reported 2022:Q4 CET1 ($13.697B / 12.10%). */
  reportedCet1Billions: number;
  reportedCet1Ratio: number;

  /** Official Table 15 counterfactual: removing AOCI opt-out deducts -$1.880B AFS loss -> $11.817B (10.44%). */
  aociCet1HitBillions: number;
  aociAdjustedCet1Billions: number;
  aociAdjustedCet1Ratio: number;

  /** First-order MTM loss on implied $90.86B HTM book @ 6.2Y duration under `rateShockBps`. */
  htmMtmLossBillions: number;
  /** Positive ratio of |HTM MTM loss| to reported CET1 (at +300 bps: 1.2338 = 123.4%). */
  htmLossPctOfCet1: number;

  /** Effective regulatory CET1 given `applyAociRemoval` and `isHtmTainted`. */
  effectiveCet1Billions: number;
  effectiveCet1Ratio: number;

  /** True economic mark-to-market equity regardless of accounting opt-outs: CET1 + AOCI hit + HTM MTM loss. */
  economicMtmEquityBillions: number;
  economicMtmCet1Ratio: number;

  /** Liquidity coverage under deposit run (Cash + AFS Fair Value = $39.869B before touching HTM). */
  immediateLiquidBufferBillions: number;
  uninsuredDepositsBillions: number;
  depositOutflowPctOfDeposits: number;
  htmRequiredToLiquidateBillions: number;
  liquidityShortfallBillions: number;
  /** Immediate buffer / deposit outflow (null when outflow is 0). */
  liquidityCoverageRatio: number | null;

  solvencyStatus: SvbSolvencyStatus;
  liquidityStatus: SvbLiquidityStatus;
}

/**
 * Exact SVBFG 2022:Q4 regulatory & balance-sheet baseline from `[Doc05-Fed-SVB2023]`
 * (Table 1 p.37, p.35, and Tables 14–15 p.103). All dollar amounts in $ billions.
 */
export const SVB_2022Q4_BASELINE = {
  totalAssetsB: 211.8,
  /** Securities = 55% of total assets (~$116.49B), of which 78% is HTM (~$90.86B). */
  securitiesShareOfAssets: 0.55,
  htmShareOfSecurities: 0.78,
  impliedHtmBookB: 90.86,
  htmDurationYears: 6.2,
  /** Table 14 (p.103): AFS amortized cost $28,602M, fair value $26,069M, unrealized loss -$2,533M. */
  afsAmortizedCostB: 28.602,
  afsFairValueB: 26.069,
  afsUnrealizedLossB: -2.533,
  /** Table 15 (p.103): AOCI opt-out removal reduces CET1 by $1,880M ($13,697M -> $11,817M; 12.1% -> 10.4%). */
  aociCet1HitB: -1.88,
  reportedCet1B: 13.697,
  reportedCet1Ratio: 0.121,
  rwaB: 113.1983,
  cet1MinimumWithCcb: 0.07,
  /**
   * Deposits calibrated to ~$173.1B (SVB 2022:Q4 10-K / Table 1 ratio: 89% of liabilities),
   * with 94% uninsured (`[Doc05, p.35, 37]`).
   */
  totalDepositsB: 173.1,
  uninsuredDepositRatio: 0.94,
  /**
   * Cash & cash equivalents calibrated to ~$13.8B (2022:Q4 10-K) + Table 14 AFS fair value ($26.069B)
   * = $39.869B pre-HTM immediate liquid buffer.
   */
  cashAndEquivalentsB: 13.8,
} as const;

/**
 * Compares exact bond re-pricing after a yield shock `deltaY` against
 * first-order duration (tangent line) and second-order duration + convexity approximations,
 * and generates full curve arrays for plotting curved bond prices vs. linear duration tangent.
 */
export function compareYieldShockApproximations(
  face: number,
  couponRate: number,
  ytm0: number,
  deltaY: number,
  years: number,
  freq = 2,
): YieldShockApproximationResult {
  if (!Number.isFinite(deltaY)) {
    throw new Error('deltaY must be finite');
  }
  const ytm1 = ytm0 + deltaY;
  if (ytm1 <= -freq) {
    throw new Error('Shocked yield (ytm0 + deltaY) must be strictly greater than -freq');
  }

  const baseMetrics = priceBondMetrics(face, couponRate, ytm0, years, freq);
  const shockedMetrics = priceBondMetrics(face, couponRate, ytm1, years, freq);

  const basePrice = baseMetrics.price;
  const exactPrice = shockedMetrics.price;
  const exactPriceChange = exactPrice - basePrice;
  const exactPctChange = basePrice > 0 ? exactPriceChange / basePrice : 0;

  const firstOrderPct = -baseMetrics.modifiedDuration * deltaY;
  const firstOrderPrice = basePrice * (1 + firstOrderPct);

  const secondOrderPct =
    -baseMetrics.modifiedDuration * deltaY +
    0.5 * baseMetrics.convexity * deltaY * deltaY;
  const secondOrderPrice = basePrice * (1 + secondOrderPct);

  const convexityCushion = exactPctChange - firstOrderPct;
  const secondOrderError = exactPctChange - secondOrderPct;

  // Build curve spanning both base yield and shocked yield with visual padding
  const minYield = Math.max(0.0005, Math.min(ytm0, ytm1) - 0.02);
  const maxYield = Math.max(ytm0, ytm1) + 0.025;
  const numPts = 41;
  const curvePoints: BondYieldCurvePoint[] = [];

  for (let i = 0; i < numPts; i++) {
    const y = minYield + ((maxYield - minYield) * i) / (numPts - 1);
    const dy = y - ytm0;
    const pExact = priceBondMetrics(face, couponRate, y, years, freq).price;
    const tanPct = -baseMetrics.modifiedDuration * dy;
    const quadPct = tanPct + 0.5 * baseMetrics.convexity * dy * dy;

    curvePoints.push({
      ytm: y,
      deltaY: dy,
      exactPrice: pExact,
      tangentPrice: Math.max(0, basePrice * (1 + tanPct)),
      secondOrderPrice: Math.max(0, basePrice * (1 + quadPct)),
      exactPctChange: basePrice > 0 ? (pExact - basePrice) / basePrice : 0,
      tangentPctChange: tanPct,
    });
  }

  return {
    face,
    couponRate,
    ytm0,
    ytm1,
    deltaY,
    years,
    freq,
    baseMetrics,
    shockedMetrics,
    basePrice,
    exactPrice,
    exactPriceChange,
    exactPctChange,
    firstOrderPct,
    firstOrderPrice,
    secondOrderPct,
    secondOrderPrice,
    convexityCushion,
    secondOrderError,
    curvePoints,
  };
}

/**
 * 2023 Silicon Valley Bank (SVB) capital, HTM tainting & digital bank-run stress simulator,
 * calibrated strictly to `[Doc05-Fed-SVB2023]` 2022:Q4 baselines.
 *
 * Key calibrated checkpoints:
 * - Removing AOCI opt-out alone (`rateShockBps = 0, applyAociRemoval = true, taintHtm = false`):
 *   CET1 = $13.697B - $1.880B = $11.817B -> 10.44% (matches Table 15 official 10.4%).
 * - +300 bps shock on $90.86B HTM @ 6.2Y duration:
 *   First-order MTM loss = -$16.90B (123.4% of CET1), driving true economic equity below zero.
 * - Deposit outflow > $39.869B (Cash + AFS FV, e.g. March 9 >$40B run) forces HTM liquidation,
 *   involuntarily tainting the entire HTM portfolio and exposing insolvency.
 */
export function simulateSvbStressTest(
  rateShockBps: number,
  depositOutflowBillions: number,
  applyAociRemoval: boolean,
  taintHtm: boolean,
): SvbStressTestResult {
  if (!Number.isFinite(rateShockBps)) {
    throw new Error('rateShockBps must be finite');
  }
  if (!Number.isFinite(depositOutflowBillions) || depositOutflowBillions < 0) {
    throw new Error('depositOutflowBillions must be a finite number >= 0');
  }

  const {
    reportedCet1B,
    aociCet1HitB,
    rwaB,
    cet1MinimumWithCcb,
    impliedHtmBookB,
    htmDurationYears,
    afsFairValueB,
    cashAndEquivalentsB,
    totalDepositsB,
    uninsuredDepositRatio,
  } = SVB_2022Q4_BASELINE;

  const deltaY = rateShockBps / 10000;
  // First-order duration MTM impact on the $90.86B HTM book (capped so loss cannot exceed book value)
  const rawHtmMtmDelta = -impliedHtmBookB * htmDurationYears * deltaY;
  const htmMtmLossBillions = Math.max(-impliedHtmBookB, rawHtmMtmDelta);
  const htmLossPctOfCet1 =
    htmMtmLossBillions < 0 ? Math.abs(htmMtmLossBillions) / reportedCet1B : 0;

  const reportedCet1Ratio = reportedCet1B / rwaB;
  const aociAdjustedCet1Billions = reportedCet1B + aociCet1HitB;
  const aociAdjustedCet1Ratio = aociAdjustedCet1Billions / rwaB;

  const immediateLiquidBufferBillions = cashAndEquivalentsB + afsFairValueB;
  const uninsuredDepositsBillions = totalDepositsB * uninsuredDepositRatio;
  const depositOutflowPctOfDeposits = depositOutflowBillions / totalDepositsB;

  const htmRequiredToLiquidateBillions = Math.max(
    0,
    depositOutflowBillions - immediateLiquidBufferBillions,
  );
  const autoTaintedByRun = htmRequiredToLiquidateBillions > 0;
  const isHtmTainted = taintHtm || autoTaintedByRun;

  // Accounting vs. economic equity:
  // - Removing AOCI opt-out deducts the AFS after-tax AOCI hit (-$1.880B).
  // - If a deposit run breaches Cash + AFS (`autoTaintedByRun`), 100% of AFS has been liquidated
  //   (realizing the -$1.880B AFS loss even if AOCI opt-out was originally enabled) AND the forced
  //   sale of HTM taints the entire HTM portfolio to mark-to-market.
  const isAfsLossRecognized = applyAociRemoval || autoTaintedByRun;
  const effectiveCet1Billions =
    reportedCet1B +
    (isAfsLossRecognized ? aociCet1HitB : 0) +
    (isHtmTainted ? htmMtmLossBillions : 0);
  const effectiveCet1Ratio = effectiveCet1Billions / rwaB;

  // True mark-to-market economic equity always reflects both AFS AOCI hit and HTM MTM loss
  const economicMtmEquityBillions =
    reportedCet1B + aociCet1HitB + htmMtmLossBillions;
  const economicMtmCet1Ratio = economicMtmEquityBillions / rwaB;

  let solvencyStatus: SvbSolvencyStatus;
  if (effectiveCet1Billions <= 0) {
    solvencyStatus = 'insolvent';
  } else if (effectiveCet1Ratio < cet1MinimumWithCcb) {
    solvencyStatus = 'undercapitalized';
  } else if (economicMtmEquityBillions <= 0) {
    solvencyStatus = 'accounting-illusion-insolvent';
  } else {
    solvencyStatus = 'solvent';
  }

  const liquidityShortfallBillions = htmRequiredToLiquidateBillions;
  const liquidityCoverageRatio =
    depositOutflowBillions > 0
      ? immediateLiquidBufferBillions / depositOutflowBillions
      : null;

  let liquidityStatus: SvbLiquidityStatus;
  if (liquidityShortfallBillions > 0) {
    liquidityStatus = 'run-failure';
  } else if (depositOutflowBillions > immediateLiquidBufferBillions * 0.6) {
    liquidityStatus = 'strained';
  } else {
    liquidityStatus = 'liquid';
  }

  return {
    rateShockBps,
    depositOutflowBillions,
    applyAociRemoval,
    taintHtmInput: taintHtm,
    autoTaintedByRun,
    isHtmTainted,
    reportedCet1Billions: reportedCet1B,
    reportedCet1Ratio,
    aociCet1HitBillions: aociCet1HitB,
    aociAdjustedCet1Billions,
    aociAdjustedCet1Ratio,
    htmMtmLossBillions,
    htmLossPctOfCet1,
    effectiveCet1Billions,
    effectiveCet1Ratio,
    economicMtmEquityBillions,
    economicMtmCet1Ratio,
    immediateLiquidBufferBillions,
    uninsuredDepositsBillions,
    depositOutflowPctOfDeposits,
    htmRequiredToLiquidateBillions,
    liquidityShortfallBillions,
    liquidityCoverageRatio,
    solvencyStatus,
    liquidityStatus,
  };
}

export interface SvbRescuePortfolioParams {
  /** Interest rate shock in basis points (e.g. 400 for +400 bps). */
  rateShockBps: number;
  /** Deposit run outflow in $ billions (e.g. 42 for March 9 run). */
  depositOutflowBillions: number;
  /** Weighted duration of remaining non-cash securities book in years (SVB baseline = 6.2Y). */
  portfolioDurationYears: number;
  /** Total Cash + short-bond immediate liquid buffer in $ billions (SVB baseline = $39.87B). */
  liquidBufferBillions: number;
}

export interface SvbRescuePortfolioResult {
  rateShockBps: number;
  depositOutflowBillions: number;
  portfolioDurationYears: number;
  liquidBufferBillions: number;
  /** Remaining duration-bearing bond book ($B) after reallocating into cash/short-term bills. */
  bondBookBillions: number;
  /** Mark-to-market loss ($B, <= 0 when rateShockBps >= 0) on the bond book + residual AFS AOCI hit. */
  bondMtmLossBillions: number;
  /** Post-shock mark-to-market economic CET1 capital ($B). */
  postShockCet1Billions: number;
  /** Post-shock mark-to-market CET1 ratio (= postShockCet1Billions / rwaB). */
  postShockCet1Ratio: number;
  /** Remaining liquid buffer after covering depositOutflowBillions ($B; negative = run failure). */
  postRunLiquidSurplusBillions: number;
  /** True iff liquidBufferBillions covers depositOutflowBillions (no forced fire sale). */
  liquiditySurvived: boolean;
  /** True iff postShockCet1Ratio >= 0.07 (CET1 >= 7.0% CCB minimum). */
  cet1AboveMinimum: boolean;
  /** True iff rate shock >= +400 bps, outflow >= $42B, CET1 >= 7%, and liquidity survived. */
  isRescueSolved: boolean;
}

/**
 * Pure portfolio-restructuring evaluator for Lesson 5 SVB Rescue Challenge:
 * Keeps the original 4-arg `simulateSvbStressTest` untouched while allowing learners
 * to shorten bond duration and enlarge the cash/short-bond liquid buffer under a
 * +400 bps rate shock + >= $42B deposit run.
 */
export function evaluateSvbRescuePortfolio(
  params: SvbRescuePortfolioParams,
): SvbRescuePortfolioResult {
  const {
    rateShockBps,
    depositOutflowBillions,
    portfolioDurationYears,
    liquidBufferBillions,
  } = params;

  if (!Number.isFinite(rateShockBps)) {
    throw new Error('rateShockBps must be finite');
  }
  if (!Number.isFinite(depositOutflowBillions) || depositOutflowBillions < 0) {
    throw new Error('depositOutflowBillions must be finite and >= 0');
  }
  if (!Number.isFinite(portfolioDurationYears) || portfolioDurationYears < 0) {
    throw new Error('portfolioDurationYears must be finite and >= 0');
  }
  if (!Number.isFinite(liquidBufferBillions) || liquidBufferBillions < 0) {
    throw new Error('liquidBufferBillions must be finite and >= 0');
  }

  const {
    reportedCet1B,
    aociCet1HitB,
    rwaB,
    cet1MinimumWithCcb,
    impliedHtmBookB,
    afsFairValueB,
    cashAndEquivalentsB,
  } = SVB_2022Q4_BASELINE;

  const baselineImmediateBuffer = cashAndEquivalentsB + afsFairValueB; // $39.869B
  const totalCashAndSecPool = baselineImmediateBuffer + impliedHtmBookB; // $130.729B

  // Shifting long bonds into cash/short bills shrinks the duration-bearing bond book 1:1
  const bondBookBillions = Math.max(0, totalCashAndSecPool - liquidBufferBillions);
  const deltaY = rateShockBps / 10000;
  const rawBondMtm = -bondBookBillions * portfolioDurationYears * deltaY;
  const bondMtmLossBillions = Math.max(-bondBookBillions, rawBondMtm);

  // When liquidBuffer stays at/below baseline AFS+Cash, full -$1.88B AFS AOCI hit persists;
  // shifting AFS into cash/short bills above baseline linearly retires that legacy AFS loss.
  const legacyAfsFraction =
    liquidBufferBillions <= baselineImmediateBuffer
      ? 1
      : Math.max(0, 1 - (liquidBufferBillions - baselineImmediateBuffer) / afsFairValueB);
  const residualAfsHit = aociCet1HitB * legacyAfsFraction;

  const postShockCet1Billions = reportedCet1B + residualAfsHit + bondMtmLossBillions;
  const postShockCet1Ratio = postShockCet1Billions / rwaB;
  const postRunLiquidSurplusBillions = liquidBufferBillions - depositOutflowBillions;

  const liquiditySurvived = postRunLiquidSurplusBillions >= 0;
  const cet1AboveMinimum = postShockCet1Ratio >= cet1MinimumWithCcb;
  const isRescueSolved =
    rateShockBps >= 400 &&
    depositOutflowBillions >= 42 &&
    liquiditySurvived &&
    cet1AboveMinimum;

  return {
    rateShockBps,
    depositOutflowBillions,
    portfolioDurationYears,
    liquidBufferBillions,
    bondBookBillions,
    bondMtmLossBillions,
    postShockCet1Billions,
    postShockCet1Ratio,
    postRunLiquidSurplusBillions,
    liquiditySurvived,
    cet1AboveMinimum,
    isRescueSolved,
  };
}
