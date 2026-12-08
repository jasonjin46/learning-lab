/**
 * Lesson 3 Math Engine: Continuous Piecewise-Linear Tiered Maintenance Margin,
 * Exact Linear & Inverse Liquidation Prices (Hyperliquid & Bybit UTA),
 * Cross-Margin Leverage Invariance, and Mark Price vs Last Price Wick Protection.
 *
 * Primary references:
 * - [Doc10-HL] Hyperliquid Official Perpetual Rules Specification (L14-L324, L547-L612)
 * - [Doc11-Bybit] Bybit Official USDT & Inverse Perpetual Rules Specification (L200-L525)
 * - [Doc09-LiqGEV] Cheng, Deng, Wang & Yu (2021), Section 2 & 4 (pp. 4-9)
 * - MASTER_KNOWLEDGE_BASE.md Module 3 & Section 11 (Sim 3)
 */

import { median } from './statsCore';

export interface MaintenanceTierSpec {
  /** Inclusive lower notional bound (in quote currency, e.g. USDC/USDT). First tier must be 0. */
  lowerBound: number;
  /** Maximum permitted initial leverage in this bracket. */
  maxLeverage: number;
  /** Optional explicit maintenance margin rate. Defaults to Hyperliquid rule 1 / (2 * maxLeverage). */
  mmr?: number;
}

export interface MaintenanceTier {
  tierIndex: number;
  lowerBound: number;
  upperBound: number;
  maxLeverage: number;
  mmr: number;
  /** Recursive maintenance deduction MD_n guaranteeing exact continuity of MM(V) across boundaries. */
  maintenanceDeduction: number;
}

/**
 * Construct a continuous piecewise-linear maintenance margin tier schedule:
 *   MMR_n = mmr_n ?? 1 / (2 * L_max,n)
 *   MD_0  = 0
 *   MD_n  = MD_{n-1} + B_n * (MMR_n - MMR_{n-1})
 *   MM(V) = V * MMR_n - MD_n
 */
export function buildMaintenanceTiers(specs: readonly MaintenanceTierSpec[]): MaintenanceTier[] {
  if (specs.length === 0) {
    throw new Error('At least one maintenance margin tier is required.');
  }
  const sorted = [...specs].sort((a, b) => a.lowerBound - b.lowerBound);
  const tiers: MaintenanceTier[] = [];

  for (let i = 0; i < sorted.length; i++) {
    const spec = sorted[i];
    const mmr = spec.mmr ?? 1 / (2 * spec.maxLeverage);
    const upperBound = i + 1 < sorted.length ? sorted[i + 1].lowerBound : Infinity;
    const md =
      i === 0
        ? 0
        : tiers[i - 1].maintenanceDeduction + spec.lowerBound * (mmr - tiers[i - 1].mmr);

    tiers.push({
      tierIndex: i,
      lowerBound: spec.lowerBound,
      upperBound,
      maxLeverage: spec.maxLeverage,
      mmr,
      maintenanceDeduction: md,
    });
  }
  return tiers;
}

/** Official Hyperliquid mainnet BTC perpetual margin tiers [Doc10-HL, L76-L120]. */
export const HYPERLIQUID_BTC_TIERS: readonly MaintenanceTier[] = buildMaintenanceTiers([
  { lowerBound: 0, maxLeverage: 40 }, // 0 - 150M: MMR 1.25%, MD 0
  { lowerBound: 150_000_000, maxLeverage: 20 }, // >150M: MMR 2.50%, MD 1,875,000
]);

/** Official Hyperliquid mainnet ETH perpetual margin tiers [Doc10-HL, L76-L120]. */
export const HYPERLIQUID_ETH_TIERS: readonly MaintenanceTier[] = buildMaintenanceTiers([
  { lowerBound: 0, maxLeverage: 25 }, // 0 - 100M: MMR 2.00%, MD 0
  { lowerBound: 100_000_000, maxLeverage: 15 }, // >100M: MMR 3.3333%, MD 1,333,333.33
]);

/** Official Hyperliquid mainnet SOL perpetual margin tiers [Doc10-HL, L76-L120]. */
export const HYPERLIQUID_SOL_TIERS: readonly MaintenanceTier[] = buildMaintenanceTiers([
  { lowerBound: 0, maxLeverage: 20 }, // 0 - 70M: MMR 2.50%, MD 0
  { lowerBound: 70_000_000, maxLeverage: 10 }, // >70M: MMR 5.00%, MD 1,750,000
]);

/** Standard multi-bracket CEX BTCUSDT perpetual risk-limit schedule for educational exploration. */
export const CEX_BTC_TIERS: readonly MaintenanceTier[] = buildMaintenanceTiers([
  { lowerBound: 0, maxLeverage: 100, mmr: 0.005 },
  { lowerBound: 2_000_000, maxLeverage: 50, mmr: 0.01 },
  { lowerBound: 10_000_000, maxLeverage: 25, mmr: 0.025 },
  { lowerBound: 50_000_000, maxLeverage: 10, mmr: 0.05 },
]);

export interface TieredMarginResult {
  notionalValue: number;
  maintenanceMargin: number;
  tierIndex: number;
  mmr: number;
  maintenanceDeduction: number;
  maxLeverage: number;
  /** Effective average maintenance rate MM(V) / V. */
  effectiveMmrRate: number;
}

/**
 * Evaluate the continuous piecewise-linear maintenance margin MM(V) = V * MMR_n - MD_n.
 */
export function computeTieredMaintenanceMargin(
  notionalValue: number,
  tiers: readonly MaintenanceTier[] = HYPERLIQUID_BTC_TIERS,
): TieredMarginResult {
  const v = Math.max(0, notionalValue);
  let active = tiers[0];
  for (let i = tiers.length - 1; i >= 0; i--) {
    if (v >= tiers[i].lowerBound) {
      active = tiers[i];
      break;
    }
  }
  const mm = Math.max(0, v * active.mmr - active.maintenanceDeduction);
  return {
    notionalValue: v,
    maintenanceMargin: mm,
    tierIndex: active.tierIndex,
    mmr: active.mmr,
    maintenanceDeduction: active.maintenanceDeduction,
    maxLeverage: active.maxLeverage,
    effectiveMmrRate: v > 0 ? mm / v : active.mmr,
  };
}

export interface HyperliquidLiqParams {
  /** +1 for Long, -1 for Short. */
  side: 1 | -1;
  /** Position quantity Q in base asset units (positive). */
  size: number;
  /** Current mark price P. */
  currentPrice: number;
  /** Margin mode: cross uses `accountValue` (leverage-invariant); isolated uses `isolatedMargin` or `Q*P/nominalLeverage`. */
  mode?: 'cross' | 'isolated';
  /** Total cross account equity (used when mode = 'cross'). */
  accountValue?: number;
  /** Isolated margin allocated to this position (optional override when mode = 'isolated'). */
  isolatedMargin?: number;
  /** Nominal leverage setting (affects isolated initial margin ONLY; strictly ignored in cross mode). */
  nominalLeverage?: number;
  /** Maintenance tier schedule (defaults to HYPERLIQUID_BTC_TIERS if mmr not given). */
  tiers?: readonly MaintenanceTier[];
  /** Optional flat MMR override (constructs a single-tier schedule with MD = 0). */
  mmr?: number;
}

export interface HyperliquidLiqResult {
  liqPrice: number;
  effectiveEquity: number;
  currentNotional: number;
  currentMaintenanceMargin: number;
  marginAvailable: number;
  /** Signed percentage move from currentPrice to liqPrice: (liqPrice - currentPrice) / currentPrice. */
  distancePct: number;
  liqTierIndex: number;
  liqMmr: number;
  alreadyLiquidated: boolean;
}

/**
 * Exact Hyperliquid linear perpetual liquidation price with multi-tier fixed-point resolution:
 *   P_liq = P - side * margin_available / (Q * (1 - l * side))
 *
 * Key invariant [Doc10-HL, L202-L221]:
 * In `'cross'` mode, changing `nominalLeverage` while holding `accountValue` constant
 * leaves `liqPrice` strictly unchanged (difference === 0).
 */
export function computeHyperliquidLiqPrice(params: HyperliquidLiqParams): HyperliquidLiqResult {
  const {
    side,
    size,
    currentPrice,
    mode = 'cross',
    accountValue,
    isolatedMargin,
    nominalLeverage = 10,
    tiers: inputTiers,
    mmr,
  } = params;

  const q = Math.abs(size);
  const p = Math.max(0, currentPrice);
  const currentNotional = q * p;

  const tiers: readonly MaintenanceTier[] =
    mmr !== undefined
      ? buildMaintenanceTiers([{ lowerBound: 0, maxLeverage: 1 / (2 * mmr), mmr }])
      : (inputTiers ?? HYPERLIQUID_BTC_TIERS);

  // Cross margin strictly ignores nominalLeverage; isolated uses explicit margin or Q*P/L.
  const effectiveEquity =
    mode === 'cross'
      ? (accountValue ?? (nominalLeverage > 0 ? currentNotional / nominalLeverage : 0))
      : (isolatedMargin ?? (nominalLeverage > 0 ? currentNotional / nominalLeverage : 0));

  const currentTier = computeTieredMaintenanceMargin(currentNotional, tiers);
  const marginAvailable = effectiveEquity - currentTier.maintenanceMargin;
  const alreadyLiquidated = effectiveEquity <= currentTier.maintenanceMargin;

  if (q <= 0 || p <= 0) {
    return {
      liqPrice: 0,
      effectiveEquity,
      currentNotional,
      currentMaintenanceMargin: currentTier.maintenanceMargin,
      marginAvailable,
      distancePct: 0,
      liqTierIndex: 0,
      liqMmr: tiers[0].mmr,
      alreadyLiquidated,
    };
  }

  // For a Long position, if equity >= notional value, even P -> 0 leaves non-negative equity.
  if (side === 1 && effectiveEquity >= currentNotional) {
    return {
      liqPrice: 0,
      effectiveEquity,
      currentNotional,
      currentMaintenanceMargin: currentTier.maintenanceMargin,
      marginAvailable,
      distancePct: -1,
      liqTierIndex: 0,
      liqMmr: tiers[0].mmr,
      alreadyLiquidated: false,
    };
  }

  // Solve exact tier fixed point:
  // Equity(P_liq) = effectiveEquity + side * Q * (P_liq - P) = Q * P_liq * l_k - MD_k
  // Equivalent to Hyperliquid's P_liq = P - side * (equity - (Q*P*l_k - MD_k)) / (Q * (1 - l_k * side)).
  let chosenPrice: number | null = null;
  let chosenTier = currentTier;

  for (let i = 0; i < tiers.length; i++) {
    const tier = tiers[i];
    const l = tier.mmr;
    const md = tier.maintenanceDeduction;
    const tierMarginAvail = effectiveEquity - (currentNotional * l - md);
    const denom = q * (1 - l * side);
    if (Math.abs(denom) < 1e-15) continue;

    const candidatePrice = p - (side * tierMarginAvail) / denom;
    const candidateNotional = q * candidatePrice;
    const tol = 1e-6 * Math.max(1, tier.lowerBound);

    if (
      candidatePrice >= 0 &&
      candidateNotional >= tier.lowerBound - tol &&
      candidateNotional <= tier.upperBound + tol
    ) {
      chosenPrice = candidatePrice;
      chosenTier = {
        ...currentTier,
        tierIndex: tier.tierIndex,
        mmr: tier.mmr,
        maintenanceDeduction: tier.maintenanceDeduction,
      };
      break;
    }
  }

  if (chosenPrice === null) {
    const l = currentTier.mmr;
    const denom = q * (1 - l * side);
    chosenPrice = Math.max(0, p - (side * marginAvailable) / denom);
  }

  return {
    liqPrice: chosenPrice,
    effectiveEquity,
    currentNotional,
    currentMaintenanceMargin: currentTier.maintenanceMargin,
    marginAvailable,
    distancePct: p > 0 ? (chosenPrice - p) / p : 0,
    liqTierIndex: chosenTier.tierIndex,
    liqMmr: chosenTier.mmr,
    alreadyLiquidated,
  };
}

export interface BybitLinearLiqParams {
  /** +1 for Long, -1 for Short. */
  side: 1 | -1;
  /** Position quantity Q in base asset units (e.g. BTC). */
  size: number;
  /** Entry price in quote currency (USDT/USDC). */
  entryPrice: number;
  /** Selected leverage L (used in isolated mode; ignored in cross mode). */
  leverage: number;
  /** Extra isolated margin added manually (M_extra, default 0). */
  extraMargin?: number;
  /** Maintenance margin rate (default 0.005 = 0.5%). */
  mmr?: number;
  /** Maintenance deduction MD in quote currency (default 0). */
  maintenanceDeduction?: number;
  /** Non-VIP taker closing fee buffer (default 0.00055 = 0.055%). */
  takerFeeRate?: number;
  /** Margin mode: isolated (default) or cross. */
  mode?: 'isolated' | 'cross';
  /** Total wallet balance backing the position (used only in cross mode). */
  walletBalance?: number;
}

/**
 * Exact Bybit UTA Linear (USDT / USDC) Perpetual Liquidation Price [Doc11-Bybit, L335-L443]:
 * Isolated Long:
 *   P_liq = [P_entry * Q - (P_entry * Q) / L - M_extra / (1 - f_taker) - MD] / [Q * (1 - MMR)]
 * Isolated Short:
 *   P_liq = [P_entry * Q + (P_entry * Q) / L + M_extra / (1 + f_taker) + MD] / [Q * (1 + MMR)]
 * Cross mode uses total `walletBalance` and is strictly invariant to the `leverage` slider.
 */
export function computeBybitLinearLiqPrice(params: BybitLinearLiqParams): number {
  const {
    side,
    size,
    entryPrice,
    leverage,
    extraMargin = 0,
    mmr = 0.005,
    maintenanceDeduction = 0,
    takerFeeRate = 0.00055,
    mode = 'isolated',
    walletBalance,
  } = params;

  const q = Math.abs(size);
  if (q <= 0 || entryPrice <= 0) return 0;

  if (mode === 'cross' && walletBalance !== undefined) {
    if (side === 1) {
      const denom = q * (1 - mmr - takerFeeRate);
      if (denom <= 0) return 0;
      return Math.max(0, (entryPrice * q - walletBalance - maintenanceDeduction) / denom);
    }
    const denom = q * (1 + mmr + takerFeeRate);
    return (entryPrice * q + walletBalance + maintenanceDeduction) / denom;
  }

  const notional = entryPrice * q;
  const im = leverage > 0 ? notional / leverage : 0;

  if (side === 1) {
    const adjustedExtra = extraMargin / (1 - takerFeeRate);
    const num = notional - im - adjustedExtra - maintenanceDeduction;
    return Math.max(0, num / (q * (1 - mmr)));
  }

  const adjustedExtra = extraMargin / (1 + takerFeeRate);
  const num = notional + im + adjustedExtra + maintenanceDeduction;
  return num / (q * (1 + mmr));
}

export interface BybitInverseLiqParams {
  /** +1 for Long, -1 for Short. */
  side: 1 | -1;
  /** Contract quantity Q in USD (face value, e.g. 30,000 USD). */
  quantityUsd: number;
  /** Entry price in USD per coin (e.g. 60,000). */
  entryPrice: number;
  /** Leverage L. */
  leverage: number;
  /** Extra margin added in coin units (e.g. BTC, default 0). */
  extraMarginCoin?: number;
  /** Maintenance margin rate (default 0.005 = 0.5%). */
  mmr?: number;
  /** Maintenance deduction in coin units (default 0). */
  maintenanceDeductionCoin?: number;
  /** Non-VIP taker fee rate (default 0.00055). */
  takerFeeRate?: number;
}

/**
 * Exact Bybit Inverse (Coin-Margined) Perpetual Liquidation Price [Doc11-Bybit, L364-L366]:
 * Long:
 *   P_liq = Q * (1 + MMR) / [Q / P_entry + Q / (P_entry * L) + M_extra / (1 + f_taker) + MD]
 * Short:
 *   P_liq = Q * (1 - MMR) / [Q / P_entry - Q / (P_entry * L) - M_extra / (1 - f_taker) - MD]
 *   (Returns Infinity if denominator <= 0, e.g. 1x Inverse Short -> never liquidates!)
 */
export function computeBybitInverseLiqPrice(params: BybitInverseLiqParams): number {
  const {
    side,
    quantityUsd,
    entryPrice,
    leverage,
    extraMarginCoin = 0,
    mmr = 0.005,
    maintenanceDeductionCoin = 0,
    takerFeeRate = 0.00055,
  } = params;

  const q = Math.abs(quantityUsd);
  if (q <= 0 || entryPrice <= 0 || leverage <= 0) return 0;

  if (side === 1) {
    const denom =
      q / entryPrice +
      q / (entryPrice * leverage) +
      extraMarginCoin / (1 + takerFeeRate) +
      maintenanceDeductionCoin;
    if (denom <= 0) return 0;
    return (q * (1 + mmr)) / denom;
  }

  const denom =
    q / entryPrice -
    q / (entryPrice * leverage) -
    extraMarginCoin / (1 - takerFeeRate) -
    maintenanceDeductionCoin;
  if (denom <= 1e-15) return Infinity;
  return (q * (1 - mmr)) / denom;
}

/**
 * Three-component median Mark Price filter [Doc10-HL, L298-L324; Doc11-Bybit, L463-L471]:
 *   MarkPrice = Median(Price1, Price2, LastPrice)
 */
export function computeMarkPrice(price1: number, price2: number, lastPrice: number): number {
  return median([price1, price2, lastPrice]);
}

export type WickScenario =
  | 'single_exchange_wick'
  | 'market_wide_crash'
  | 'oracle_fallback_degradation';

export interface WickSimulationParams {
  entryPrice?: number;
  side?: 1 | -1;
  leverage?: number;
  mmr?: number;
  /** Fractional magnitude of the flash move against the position (e.g. 0.12 = 12% adverse spike). */
  wickMagnitudePct?: number;
  /** Fraction of the wick echoed by the multi-exchange spot index during a single-exchange wick (default 0.125 -> 1.5% for 12% wick). */
  spotCoMoveRatio?: number;
  /** Number of 1-minute bars (default 40). */
  numSteps?: number;
  /** Bar index where the flash wick peaks (default 20). */
  wickPeakStep?: number;
  scenario?: WickScenario;
}

export interface WickStepPoint {
  step: number;
  spotIndex: number;
  price1: number;
  price2: number;
  lastPrice: number;
  markPrice: number;
  liqPrice: number;
  breachedLast: boolean;
  breachedMark: boolean;
}

export interface WickSimulationResult {
  scenario: WickScenario;
  entryPrice: number;
  side: 1 | -1;
  leverage: number;
  liqPrice: number;
  series: WickStepPoint[];
  minLastPrice: number;
  maxLastPrice: number;
  minMarkPrice: number;
  maxMarkPrice: number;
  wouldLiquidateOnLast: boolean;
  liquidatedOnMark: boolean;
  protectedByMarkPrice: boolean;
  firstLastBreachStep: number | null;
  firstMarkBreachStep: number | null;
}

/**
 * Mark Price vs Last Traded Price flash-wick protection simulator.
 * Demonstrates:
 * 1. `single_exchange_wick`: local order book wicks -12% while multi-exchange Spot Index moves -1.5%
 *    -> Median(Price1, Price2, Last) rejects the local outlier and protects the trader.
 * 2. `market_wide_crash`: all spot venues plunge -12% simultaneously
 *    -> Spot Index, Price1, Price2, and Mark Price all plunge -> Mark Price DOES liquidate.
 * 3. `oracle_fallback_degradation`: Spot Index feed fails during a local wick (Doc11 L468-471)
 *    -> Bybit Mark Price degrades directly to local LTP -> wick protection fails.
 */
export function simulateWickProtection(params: WickSimulationParams = {}): WickSimulationResult {
  const {
    entryPrice = 60_000,
    side = 1,
    leverage = 10,
    mmr = 0.005,
    wickMagnitudePct = 0.12,
    spotCoMoveRatio = 0.125,
    numSteps = 40,
    wickPeakStep = 20,
    scenario = 'single_exchange_wick',
  } = params;

  const liqPrice = computeHyperliquidLiqPrice({
    side,
    size: 1,
    currentPrice: entryPrice,
    mode: 'isolated',
    nominalLeverage: leverage,
    mmr,
  }).liqPrice;

  // Direction of adverse shock: downward (-1) for Long, upward (+1) for Short.
  const shockSign = side === 1 ? -1 : 1;
  const series: WickStepPoint[] = [];
  const basisHistory: number[] = [];

  let minLastPrice = Infinity;
  let maxLastPrice = -Infinity;
  let minMarkPrice = Infinity;
  let maxMarkPrice = -Infinity;
  let firstLastBreachStep: number | null = null;
  let firstMarkBreachStep: number | null = null;

  for (let step = 0; step < numSteps; step++) {
    // Gentle deterministic background market ripple (+/- 0.25%)
    const ambientMove = 0.0025 * Math.sin(step * 0.45);

    // Sharp 3-bar flash wick envelope centered at wickPeakStep
    const dist = Math.abs(step - wickPeakStep);
    let wickFactor = 0;
    if (dist === 0) wickFactor = 1.0;
    else if (dist === 1) wickFactor = 0.42;
    else if (dist === 2) wickFactor = 0.12;

    const localShock = shockSign * wickMagnitudePct * wickFactor;
    const spotShock =
      scenario === 'market_wide_crash' ? localShock : localShock * spotCoMoveRatio;

    const spotIndex = entryPrice * (1 + ambientMove + spotShock);
    const lastPrice = entryPrice * (1 + ambientMove + localShock);

    // Price1: Spot Index adjusted by mild decaying funding basis (+0.01% * remaining/8)
    const fundingBasis = 0.0001 * ((numSteps - step) / numSteps);
    const price1 = spotIndex * (1 + fundingBasis);

    // Price2: Spot Index + 5-bar moving average of (Last - SpotIndex) (smoothed basis proxy for 2.5m MA)
    const rawBasis = lastPrice - spotIndex;
    basisHistory.push(rawBasis);
    const windowStart = Math.max(0, basisHistory.length - 5);
    let basisSum = 0;
    for (let j = windowStart; j < basisHistory.length; j++) {
      basisSum += basisHistory[j];
    }
    const maBasis = basisSum / (basisHistory.length - windowStart);
    const price2 = spotIndex + maBasis * 0.35;

    // Under Bybit oracle fallback degradation during the spike, Mark Price falls back to local LTP.
    const markPrice =
      scenario === 'oracle_fallback_degradation' && dist <= 1
        ? lastPrice
        : computeMarkPrice(price1, price2, lastPrice);

    const breachedLast = side === 1 ? lastPrice <= liqPrice : lastPrice >= liqPrice;
    const breachedMark = side === 1 ? markPrice <= liqPrice : markPrice >= liqPrice;

    if (breachedLast && firstLastBreachStep === null) firstLastBreachStep = step;
    if (breachedMark && firstMarkBreachStep === null) firstMarkBreachStep = step;

    if (lastPrice < minLastPrice) minLastPrice = lastPrice;
    if (lastPrice > maxLastPrice) maxLastPrice = lastPrice;
    if (markPrice < minMarkPrice) minMarkPrice = markPrice;
    if (markPrice > maxMarkPrice) maxMarkPrice = markPrice;

    series.push({
      step,
      spotIndex,
      price1,
      price2,
      lastPrice,
      markPrice,
      liqPrice,
      breachedLast,
      breachedMark,
    });
  }

  const wouldLiquidateOnLast = firstLastBreachStep !== null;
  const liquidatedOnMark = firstMarkBreachStep !== null;

  return {
    scenario,
    entryPrice,
    side,
    leverage,
    liqPrice,
    series,
    minLastPrice,
    maxLastPrice,
    minMarkPrice,
    maxMarkPrice,
    wouldLiquidateOnLast,
    liquidatedOnMark,
    protectedByMarkPrice: wouldLiquidateOnLast && !liquidatedOnMark,
    firstLastBreachStep,
    firstMarkBreachStep,
  };
}
