/**
 * Lesson 10: Extreme Value Theory (Coles Frechet GEV) Optimal Margin,
 * Implied Liquidation Leverage, Cascade Simulation, and Black Swan Risk Guardrails Cockpit.
 *
 * Pure TypeScript — zero React/DOM dependencies.
 * Strictly aligned with Cheng, Deng, Wang & Yu (2021) [Doc09-LiqGEV],
 * Hyperliquid Official Rules [Doc10-HL], and Bybit Official Rules [Doc11-Bybit].
 *
 * CRITICAL ERRATUM ENFORCED (Pitfall #5):
 * Uses the Coles Frechet GEV parameterization verified numerically against Doc09 Tables 2 & 3:
 *   MD_GEV(p) = mu + (sigma / tau) * ((-ln(1 - p))^(-tau) - 1),  for |tau| > 1e-8
 * NOT the misprinted Jenkinson negative-sign formula in Doc09 Eqs. (2.3)-(2.6).
 */

import { clamp, computeMaxDrawdown, normalInvCdf } from './statsCore';

export interface GevMarginInput {
  /** GEV location parameter mu (percentage points, e.g., 3.8108 for 1d inverse long). */
  mu: number;
  /** GEV scale parameter sigma > 0 (percentage points, e.g., 2.8165). */
  sigma: number;
  /** GEV shape parameter tau (Coles convention: tau > 0 = heavy-tailed Frechet, tau = 0 = Gumbel). */
  tau: number;
  /** Block exceedance / liquidation probability p in (0, 1) (e.g., 0.1, 0.05, 0.01, 0.001). */
  exceedanceProb: number;
}

export interface GevMarginResult {
  /** Optimal margin level in percentage points (e.g., 32.56 means 32.56%). */
  marginPct: number;
  /** Corresponding maximum safe leverage L_max = 100 / marginPct. */
  maxSafeLeverage: number;
  /** Tail classification under Coles sign convention. */
  tailType: 'frechet' | 'gumbel' | 'weibull';
  exceedanceProb: number;
}

/**
 * Compute Coles Frechet GEV optimal margin MD_GEV(p) reproducing Doc09 Tables 2 & 3.
 *
 * Verified Benchmarks:
 * - 1d Inverse Long (mu=3.8108, sigma=2.8165, tau=0.3102):
 *   p=0.1 -> 12.98%, p=0.05 -> 17.55%, p=0.01 -> 32.56%, p=0.001 -> 72.11% (Table: 72.10%)
 * - 1d Inverse Short (mu=4.3345, sigma=2.5662, tau=0.1424):
 *   p=0.1 -> 11.14%, p=0.05 -> 13.82%, p=0.01 -> 21.01%, p=0.001 -> 34.50%
 */
export function computeGevMargin(input: GevMarginInput): GevMarginResult {
  const sigma = Math.max(1e-8, input.sigma);
  const p = clamp(input.exceedanceProb, 1e-12, 1 - 1e-12);
  const u = -Math.log(1 - p);

  let marginPct: number;
  let tailType: 'frechet' | 'gumbel' | 'weibull';

  if (Math.abs(input.tau) > 1e-8) {
    marginPct = input.mu + (sigma / input.tau) * (Math.pow(u, -input.tau) - 1);
    tailType = input.tau > 0 ? 'frechet' : 'weibull';
  } else {
    marginPct = input.mu - sigma * Math.log(u);
    tailType = 'gumbel';
  }

  const safeMarginPct = Math.max(0, marginPct);
  const maxSafeLeverage = safeMarginPct > 1e-8 ? 100 / safeMarginPct : Infinity;

  return {
    marginPct: safeMarginPct,
    maxSafeLeverage,
    tailType,
    exceedanceProb: p,
  };
}

export interface NormalMarginInput {
  /** Single-period mean return in percentage points (e.g., -0.132 for Doc09 1d inverse long). */
  meanPct: number;
  /** Single-period return std dev in percentage points (e.g., 4.766). */
  stdPct: number;
  /** Target exceedance probability p in (0, 1). */
  exceedanceProb: number;
  /**
   * Number of periods in the monitoring block (default 1 = single-period matching Doc09 Table 3
   * parentheses; set blockPeriods = 10 to align 10-day GEV blocks per Pitfall #6!).
   */
  blockPeriods?: number;
  /** Position direction ('long' measures left-tail loss -r; 'short' measures right-tail loss +r). */
  side?: 'long' | 'short';
}

export interface NormalMarginResult {
  /** Normal VaR margin in percentage points. */
  marginPct: number;
  maxSafeLeverage: number;
  /** Single-period effective exceedance probability p_1 = 1 - (1 - p)^(1 / blockPeriods). */
  effectiveSinglePeriodProb: number;
}

/**
 * Compute Gaussian VaR margin for side-by-side comparison against GEV optimal margin.
 * Supports both single-period and multi-period block-aligned exceedance probabilities (Pitfall #6).
 */
export function computeNormalMargin(input: NormalMarginInput): NormalMarginResult {
  const p = clamp(input.exceedanceProb, 1e-12, 1 - 1e-12);
  const blockPeriods = Math.max(1, input.blockPeriods ?? 1);
  const pEff = blockPeriods === 1 ? p : 1 - Math.pow(1 - p, 1 / blockPeriods);
  const z = normalInvCdf(1 - pEff);
  const side = input.side ?? 'long';

  const rawMargin =
    side === 'long' ? -input.meanPct + input.stdPct * z : input.meanPct + input.stdPct * z;
  const marginPct = Math.max(0, rawMargin);
  const maxSafeLeverage = marginPct > 1e-8 ? 100 / marginPct : Infinity;

  return {
    marginPct,
    maxSafeLeverage,
    effectiveSinglePeriodProb: pEff,
  };
}

/** Verified Doc09 (BitMEX 2017-2021) 1-day GEV & Normal benchmark parameter presets (Tables 2 & 3). */
export const DOC09_GEV_PRESETS = {
  '1d_inverse_long': {
    label: '1d Inverse Perpetual — Long',
    side: 'long' as const,
    mu: 3.8108,
    sigma: 2.8165,
    tau: 0.3102,
    blockPeriods: 10,
    normalMeanPct: -0.132,
    normalStdPct: 4.766,
  },
  '1d_inverse_short': {
    label: '1d Inverse Perpetual — Short',
    side: 'short' as const,
    mu: 4.3345,
    sigma: 2.5662,
    tau: 0.1424,
    blockPeriods: 10,
    normalMeanPct: -0.148,
    normalStdPct: 4.766,
  },
  '1d_standard_short': {
    label: '1d Standard Linear Futures — Short',
    side: 'short' as const,
    mu: 4.5184,
    sigma: 2.8115,
    tau: 0.2097,
    blockPeriods: 10,
    // Doc09 Table 1 (p.18): Standard Linear Futures 1d ΔF has Mean +0.35%, S.D. 4.46%.
    // Doc09 Table 3 (p.20, Panel A Short parentheses): 5.37 / 6.99 / 10.02 / 13.43% = -0.35 + 4.46*z(1-p).
    normalMeanPct: -0.35,
    normalStdPct: 4.46,
  },
  '1d_inverse_common': {
    label: '1d Inverse Perpetual — Pooled Common',
    side: 'long' as const,
    mu: 4.074,
    sigma: 2.727,
    tau: 0.2255,
    blockPeriods: 10,
    normalMeanPct: 0.0,
    normalStdPct: 4.766,
  },
} as const;

export interface ImpliedMinLeverageResult {
  rawLeverage: number;
  cappedLeverage: number;
}

/**
 * Implied minimal leverage required for an intraday liquidation in an inverse perpetual
 * assuming entry at 0:00 UTC (Doc09 Eq. 4.3):
 * - Long (intraday min return r < 0): L_long  = -(1 + r) / r
 * - Short (intraday max return r > 0): L_short =  (1 + r) / r
 *
 * Benchmarks:
 * - Long, r = -0.0164 -> rawLeverage ≈ 59.98x
 * - Long, r = -0.50   -> rawLeverage = 1.00x (1x inverse long gets wiped out at -50%!)
 */
export function impliedMinLeverage(
  extremeReturn: number,
  side: 'long' | 'short',
  exchangeMaxLeverage = 100,
): ImpliedMinLeverageResult {
  let rawLeverage: number;
  if (side === 'long') {
    if (extremeReturn >= 0) {
      rawLeverage = Infinity;
    } else if (extremeReturn <= -1) {
      rawLeverage = 0;
    } else {
      rawLeverage = -(1 + extremeReturn) / extremeReturn;
    }
  } else {
    if (extremeReturn <= 0) {
      rawLeverage = Infinity;
    } else {
      rawLeverage = (1 + extremeReturn) / extremeReturn;
    }
  }

  const cappedLeverage = Math.min(exchangeMaxLeverage, Math.max(0, rawLeverage));
  return { rawLeverage, cappedLeverage };
}

export interface LeverageBucket {
  leverage: number;
  /** Fraction of total initial open interest in this leverage tier (normalized internally). */
  notionalShare: number;
}

export interface LiquidationCascadeInput {
  buckets: readonly LeverageBucket[];
  /** Initial exogenous price drop fraction (negative, e.g., -0.10 for -10%). */
  initialShockPct: number;
  /** Orderbook price impact per 100% of OI liquidated (e.g., 0.35). */
  impactCoeff?: number;
  /** Maintenance margin ratio (default 0.005 = 0.5%). */
  mmr?: number;
  /** ADL trigger threshold: if cumulative liquidated OI ratio exceeds this (default 0.60) or price drop > 45%. */
  adlThresholdOiRatio?: number;
}

export interface CascadeRound {
  round: number;
  priceLevel: number;
  cumulativeDropPct: number;
  liquidatedOiShareThisRound: number;
  cumulativeLiquidatedOiRatio: number;
  triggeredLeverages: number[];
}

export interface LiquidationCascadeResult {
  rounds: CascadeRound[];
  finalPriceLevel: number;
  finalPriceDropPct: number;
  totalLiquidatedOiRatio: number;
  adlTriggered: boolean;
  survivingLeverageMax: number;
}

/**
 * Iterative Liquidation Cascade Engine (Section 11 Sim 10):
 * Models forced market liquidations smashing a thin orderbook and triggering lower-leverage tiers.
 */
export function simulateLiquidationCascade(
  input: LiquidationCascadeInput,
): LiquidationCascadeResult {
  const impactCoeff = Math.max(0, input.impactCoeff ?? 0.35);
  const mmr = clamp(input.mmr ?? 0.005, 0, 0.2);
  const adlThresholdOiRatio = clamp(input.adlThresholdOiRatio ?? 0.6, 0.1, 1.0);

  const totalShare = input.buckets.reduce((acc, b) => acc + Math.max(0, b.notionalShare), 0);
  const normalized = input.buckets.map((b) => ({
    leverage: Math.max(1, b.leverage),
    share: totalShare > 1e-12 ? Math.max(0, b.notionalShare) / totalShare : 0,
    liquidated: false,
  }));

  const shock = Math.min(0, input.initialShockPct);
  let priceLevel = Math.max(0.01, 1 + shock);
  let cumLiqRatio = 0;
  const rounds: CascadeRound[] = [];

  for (let round = 1; round <= 20; round++) {
    const cumDrop = 1 - priceLevel;
    let roundLiqShare = 0;
    const triggered: number[] = [];

    for (const bucket of normalized) {
      if (bucket.liquidated) continue;
      // Approximate linear long liquidation drop threshold: 1 / L - MMR
      const liqDropThreshold = Math.max(0.002, 1 / bucket.leverage - mmr);
      if (cumDrop >= liqDropThreshold) {
        bucket.liquidated = true;
        roundLiqShare += bucket.share;
        triggered.push(bucket.leverage);
      }
    }

    cumLiqRatio += roundLiqShare;
    rounds.push({
      round,
      priceLevel,
      cumulativeDropPct: -cumDrop,
      liquidatedOiShareThisRound: roundLiqShare,
      cumulativeLiquidatedOiRatio: cumLiqRatio,
      triggeredLeverages: triggered,
    });

    if (roundLiqShare <= 1e-12 || priceLevel <= 0.01) {
      break;
    }

    // Secondary market-sell orderbook impact
    const secondaryDrop = impactCoeff * roundLiqShare;
    priceLevel = Math.max(0.01, priceLevel * (1 - clamp(secondaryDrop, 0, 0.8)));
  }

  let survivingLeverageMax = 0;
  for (const b of normalized) {
    if (!b.liquidated && b.leverage > survivingLeverageMax) {
      survivingLeverageMax = b.leverage;
    }
  }

  const finalPriceDropPct = priceLevel - 1;
  const adlTriggered = cumLiqRatio >= adlThresholdOiRatio || finalPriceDropPct <= -0.45;

  return {
    rounds,
    finalPriceLevel: priceLevel,
    finalPriceDropPct,
    totalLiquidatedOiRatio: cumLiqRatio,
    adlTriggered,
    survivingLeverageMax,
  };
}

export type CockpitScenario = 'black_thursday_50' | 'flash_crash_30' | 'grinding_bear_60';

export interface RiskGuardrailsConfig {
  /** Guardrail 1: Hard leverage cap (e.g., max 3x grounded in Doc09 1d GEV p=0.01). */
  hardLeverageCap: {
    enabled: boolean;
    maxLeverage?: number;
  };
  /** Guardrail 2: Daily (rolling 24h) loss kill-switch (e.g., 0.05 = -5% equity loss). */
  dailyLossKillSwitch: {
    enabled: boolean;
    maxDailyLossPct?: number;
  };
  /** Guardrail 3: Drawdown de-risking ladder (e.g., cut size 50% at -10% DD, 75% at -18% DD). */
  drawdownDeriskLadder: {
    enabled: boolean;
    tier1Dd?: number;
    tier1Scale?: number;
    tier2Dd?: number;
    tier2Scale?: number;
  };
  /**
   * Guardrail 4: Exchange-side native Reduce-Only stop & disconnect protection.
   * Fires natively on the exchange matching engine even during an API/browser outage,
   * preventing paralysis or runaway re-entry / accidental flip on reconnect.
   */
  exchangeReduceOnlyStop: {
    enabled: boolean;
    /** Underlying adverse price move from entry/peak triggering native reduce-only stop (default 0.08 = -8%). */
    stopLossMovePct?: number;
  };
}

export interface RiskCockpitInput {
  /** Starting account equity in USD (default 100,000). */
  initialCapital?: number;
  /** User's base/desired leverage before guardrails (e.g., 1..25, default 15). */
  desiredLeverage: number;
  /** Stress scenario to replay (default 'black_thursday_50' modeled on 2020-03-12). */
  scenario?: CockpitScenario;
  /** Optional override for the API disconnect / liquidity gap bar window. */
  disconnectWindow?: { startBar: number; endBar: number };
  /** Maintenance margin rate (default 0.005 = 0.5%). */
  mmr?: number;
  guardrails: RiskGuardrailsConfig;
}

export type GuardrailEventType =
  | 'hard_leverage_cap'
  | 'daily_kill_switch'
  | 'drawdown_derisk'
  | 'exchange_reduce_only'
  | 'disconnect_blocked'
  | 'liquidation';

export interface GuardrailEvent {
  bar: number;
  guardrail: GuardrailEventType;
  message: string;
  equityAtEvent: number;
  leverageAfter: number;
}

export interface CockpitAccountResult {
  equityCurve: number[];
  leverageCurve: number[];
  finalEquity: number;
  returnPct: number;
  maxDrawdown: number;
  liquidated: boolean;
  liquidationBar: number | null;
  survivalVerdict: 'survived_intact' | 'survived_bruised' | 'critical_damage' | 'liquidated';
  adlCascadeHazard: boolean;
}

export interface RiskCockpitResult {
  scenario: CockpitScenario;
  initialCapital: number;
  desiredLeverage: number;
  prices: number[];
  barHours: number[];
  disconnectWindow: { startBar: number; endBar: number };
  naked: CockpitAccountResult;
  protected: CockpitAccountResult;
  /** Additional USD capital preserved by guardrails vs naked account. */
  capitalSaved: number;
  triggeredEvents: GuardrailEvent[];
}

function buildScenarioPrices(scenario: CockpitScenario): {
  prices: number[];
  disconnectWindow: { startBar: number; endBar: number };
} {
  if (scenario === 'black_thursday_50') {
    // 48-hour deterministic stress path modeled after 2020-03-12 Black Thursday (-50.5% peak-to-trough + bounce)
    const multipliers = [
      1.000, 1.006, 1.012, 1.008, 1.002, 0.996, 1.004, 0.995, // Bars 0-7: pre-crash calm
      0.978, 0.952, 0.920, 0.880,                             // Bars 8-11: initial selloff (-12%)
      0.815, 0.735, 0.650, 0.580, 0.525, 0.495, 0.515, 0.540, // Bars 12-19: API disconnect & liquidation cascade (-50.5%)
      0.590, 0.625, 0.575, 0.545, 0.595, 0.635, 0.610, 0.650, // Bars 20-27: violent dead-cat whipsaw
      0.675, 0.655, 0.690, 0.710, 0.695, 0.720, 0.715, 0.735, // Bars 28-35: volatile recovery
      0.725, 0.740, 0.750, 0.742, 0.758, 0.765, 0.755, 0.768, // Bars 36-43: stabilization
      0.772, 0.766, 0.775, 0.780,                             // Bars 44-47
    ];
    return {
      prices: multipliers.map((m) => Math.round(7900 * m * 100) / 100),
      disconnectWindow: { startBar: 12, endBar: 19 },
    };
  }

  if (scenario === 'flash_crash_30') {
    const multipliers = [
      1.000, 1.004, 1.010, 1.015, 1.012, 1.008, 1.005, 0.998,
      0.985, 0.960, 0.910, 0.820, 0.710, 0.700, 0.745, 0.790,
      0.830, 0.855, 0.840, 0.870, 0.895, 0.910, 0.905, 0.920,
      0.935, 0.930, 0.945, 0.955, 0.950, 0.960, 0.965, 0.970,
      0.972, 0.968, 0.975, 0.980,
    ];
    return {
      prices: multipliers.map((m) => Math.round(60000 * m * 100) / 100),
      disconnectWindow: { startBar: 10, endBar: 14 },
    };
  }

  // grinding_bear_60: relentless multi-day bleed with sudden air-pockets (-60% total)
  const multipliers: number[] = [];
  let p = 1.0;
  for (let i = 0; i < 48; i++) {
    if (i < 5) p *= 1.003;
    else if (i >= 18 && i <= 23) p *= 0.94; // sharp disconnect air-pocket
    else if (i % 5 === 0) p *= 1.015;       // brief relief bounce
    else p *= 0.978;
    multipliers.push(Math.max(0.38, p));
  }
  return {
    prices: multipliers.map((m) => Math.round(50000 * m * 100) / 100),
    disconnectWindow: { startBar: 18, endBar: 23 },
  };
}

function classifySurvival(
  liquidated: boolean,
  finalEquity: number,
  initialCapital: number,
): CockpitAccountResult['survivalVerdict'] {
  if (liquidated || finalEquity <= 0) return 'liquidated';
  const ratio = finalEquity / initialCapital;
  if (ratio >= 0.80) return 'survived_intact';
  if (ratio >= 0.50) return 'survived_bruised';
  return 'critical_damage';
}

/**
 * Black Swan & Disconnect Risk Cockpit Simulator (Lesson 10).
 *
 * Replays a severe crypto cascade + API disconnect window comparing a Naked leveraged account
 * against a Guardrail-Protected account with 4 independently toggleable defenses:
 * 1. Hard Leverage Cap (e.g., max 3x per Doc09 EVT)
 * 2. Daily Loss Kill-Switch (e.g., -5% rolling 24h loss stop)
 * 3. Drawdown De-Risking Ladder (cut size 50% at -10% DD, 75% at -18% DD)
 * 4. Exchange-Side Reduce-Only Stop & Disconnect Protection
 */
export function simulateRiskCockpit(input: RiskCockpitInput): RiskCockpitResult {
  const initialCapital = Math.max(100, input.initialCapital ?? 100_000);
  const desiredLeverage = clamp(input.desiredLeverage, 1, 100);
  const scenario: CockpitScenario = input.scenario ?? 'black_thursday_50';
  const mmr = clamp(input.mmr ?? 0.005, 0.001, 0.1);

  const built = buildScenarioPrices(scenario);
  const prices = built.prices;
  const disconnectWindow = input.disconnectWindow ?? built.disconnectWindow;
  const numBars = prices.length;
  const barHours = Array.from({ length: numBars }, (_, i) => i);

  const runAccount = (applyGuardrails: boolean): {
    account: CockpitAccountResult;
    events: GuardrailEvent[];
  } => {
    const events: GuardrailEvent[] = [];
    const equityCurve = new Array<number>(numBars);
    const leverageCurve = new Array<number>(numBars);

    const g = input.guardrails;
    const capLev = Math.max(1, g.hardLeverageCap.maxLeverage ?? 3.0);
    const dailyMaxLoss = clamp(g.dailyLossKillSwitch.maxDailyLossPct ?? 0.05, 0.01, 0.5);
    const ddTier1 = clamp(g.drawdownDeriskLadder.tier1Dd ?? 0.10, 0.02, 0.5);
    const ddTier1Scale = clamp(g.drawdownDeriskLadder.tier1Scale ?? 0.50, 0.1, 1.0);
    const ddTier2 = clamp(g.drawdownDeriskLadder.tier2Dd ?? 0.18, ddTier1 + 0.01, 0.8);
    const ddTier2Scale = clamp(g.drawdownDeriskLadder.tier2Scale ?? 0.25, 0.05, ddTier1Scale);
    const exStopMove = clamp(g.exchangeReduceOnlyStop.stopLossMovePct ?? 0.08, 0.01, 0.5);

    let baseLeverage = desiredLeverage;
    if (applyGuardrails && g.hardLeverageCap.enabled && desiredLeverage > capLev) {
      baseLeverage = capLev;
      events.push({
        bar: 0,
        guardrail: 'hard_leverage_cap',
        message: `Hard Leverage Cap reduced exposure from ${desiredLeverage.toFixed(1)}x to ${capLev.toFixed(1)}x (EVT safety ceiling).`,
        equityAtEvent: initialCapital,
        leverageAfter: baseLeverage,
      });
    }

    let equity = initialCapital;
    let peakEquity = initialCapital;
    let entryOrPeakPrice = prices[0];
    // Real perpetual position holds fixed contract quantity Q (NOT auto-rebalanced continuously!)
    // Effective leverage rises naturally during drawdowns unless a guardrail actively reduces Q.
    let positionQty = (initialCapital * baseLeverage) / prices[0];
    let liquidated = false;
    let liquidationBar: number | null = null;
    let killSwitchTriggered = false;
    let exchangeStopTriggered = false;
    let ladderTier = 0; // 0 = full, 1 = 50% cut, 2 = 75% cut
    let disconnectWarned = false;
    let adlCascadeHazard = desiredLeverage >= 10 && (!applyGuardrails || !g.hardLeverageCap.enabled);

    equityCurve[0] = equity;
    leverageCurve[0] = (positionQty * prices[0]) / equity;

    for (let t = 1; t < numBars; t++) {
      if (liquidated) {
        equityCurve[t] = 0;
        leverageCurve[t] = 0;
        continue;
      }

      const prevP = prices[t - 1];
      const currP = prices[t];
      const inDisconnect = t >= disconnectWindow.startBar && t <= disconnectWindow.endBar;

      // Track peak price while holding a live position
      if (positionQty > 0 && currP > entryOrPeakPrice) {
        entryOrPeakPrice = currP;
      }

      // Check exchange-native Reduce-Only Stop BEFORE applying the full bar gap!
      // Because it lives on the exchange matching engine, it executes even during API disconnect
      // (with modest 1.2% cascade gap slippage instead of suffering the entire unhedged crash).
      if (
        applyGuardrails &&
        g.exchangeReduceOnlyStop.enabled &&
        !exchangeStopTriggered &&
        positionQty > 0
      ) {
        const stopTriggerPrice = entryOrPeakPrice * (1 - exStopMove);
        if (currP <= stopTriggerPrice) {
          // Fill at stop price with realistic liquidity gap slippage, never worse than currP
          const fillPrice = Math.max(currP, stopTriggerPrice * 0.988);
          const pnl = positionQty * (fillPrice - prevP);
          const nextEq = equity + pnl;
          const mm = positionQty * fillPrice * mmr;

          if (nextEq <= mm) {
            equity = 0;
            positionQty = 0;
            liquidated = true;
            liquidationBar = t;
            adlCascadeHazard = true;
            events.push({
              bar: t,
              guardrail: 'liquidation',
              message: `Gap breached maintenance margin before exchange stop could fill at bar ${t}h.`,
              equityAtEvent: 0,
              leverageAfter: 0,
            });
          } else {
            equity = nextEq;
            positionQty = 0;
            exchangeStopTriggered = true;
            events.push({
              bar: t,
              guardrail: 'exchange_reduce_only',
              message: `Exchange-side Reduce-Only stop fired${inDisconnect ? ' natively during API disconnect' : ''} at $${fillPrice.toFixed(0)}, flattening to 0x without flip risk.`,
              equityAtEvent: equity,
              leverageAfter: 0,
            });
          }

          equityCurve[t] = equity;
          leverageCurve[t] = 0;
          continue;
        }
      }

      // Standard bar mark-to-market P&L on fixed contract quantity Q
      const barRet = currP / prevP - 1;
      const pnl = positionQty * (currP - prevP);
      const nextEq = equity + pnl;
      const notionalNow = positionQty * currP;
      const mm = notionalNow * mmr;

      if (positionQty > 0 && nextEq <= mm) {
        equity = 0;
        positionQty = 0;
        liquidated = true;
        liquidationBar = t;
        adlCascadeHazard = true;
        if (applyGuardrails) {
          events.push({
            bar: t,
            guardrail: 'liquidation',
            message: `Account liquidated at bar ${t}h ($${currP.toFixed(0)}); equity fell below maintenance margin.`,
            equityAtEvent: 0,
            leverageAfter: 0,
          });
        }
        equityCurve[t] = 0;
        leverageCurve[t] = 0;
        continue;
      }

      equity = nextEq;
      if (equity > peakEquity) peakEquity = equity;

      let effectiveLev = equity > 1e-8 ? (positionQty * currP) / equity : 0;
      if (effectiveLev >= 6 && barRet <= -0.08) {
        adlCascadeHazard = true;
      }

      // Evaluate client-side guardrails (Daily Loss Kill-Switch & Drawdown De-Risking Ladder)
      if (applyGuardrails && positionQty > 0) {
        const dayStartIdx = Math.max(0, t - 24);
        const dayRefEquity = Math.max(equityCurve[dayStartIdx], initialCapital);
        const rollingDailyLoss = (dayRefEquity - equity) / dayRefEquity;
        const ddFromPeak = peakEquity > 0 ? (peakEquity - equity) / peakEquity : 0;

        const wantsDailyKill =
          g.dailyLossKillSwitch.enabled && !killSwitchTriggered && rollingDailyLoss >= dailyMaxLoss;
        const wantsTier2 =
          g.drawdownDeriskLadder.enabled && ladderTier < 2 && ddFromPeak >= ddTier2;
        const wantsTier1 =
          g.drawdownDeriskLadder.enabled && ladderTier < 1 && ddFromPeak >= ddTier1;

        if (inDisconnect) {
          // Local client-side bots CANNOT send orders during an API outage!
          // Only pre-placed exchange-native Reduce-Only stops can fire during disconnect.
          if ((wantsDailyKill || wantsTier1 || wantsTier2) && !disconnectWarned) {
            disconnectWarned = true;
            events.push({
              bar: t,
              guardrail: 'disconnect_blocked',
              message: `API disconnect blocked local risk orders at bar ${t}h ($${currP.toFixed(0)}); effective leverage surged to ${effectiveLev.toFixed(1)}x!`,
              equityAtEvent: equity,
              leverageAfter: effectiveLev,
            });
          }
        } else {
          if (wantsDailyKill) {
            killSwitchTriggered = true;
            positionQty = 0;
            effectiveLev = 0;
            events.push({
              bar: t,
              guardrail: 'daily_kill_switch',
              message: `Daily Loss Kill-Switch tripped at -${(rollingDailyLoss * 100).toFixed(1)}% daily loss (bar ${t}h); flattened to 0x.`,
              equityAtEvent: equity,
              leverageAfter: 0,
            });
          } else if (wantsTier2) {
            ladderTier = 2;
            const targetLev = baseLeverage * ddTier2Scale;
            positionQty = (equity * targetLev) / currP;
            effectiveLev = targetLev;
            events.push({
              bar: t,
              guardrail: 'drawdown_derisk',
              message: `Drawdown Ladder Tier 2 (-${(ddFromPeak * 100).toFixed(1)}% DD) cut leverage to ${effectiveLev.toFixed(2)}x.`,
              equityAtEvent: equity,
              leverageAfter: effectiveLev,
            });
          } else if (wantsTier1) {
            ladderTier = 1;
            const targetLev = baseLeverage * ddTier1Scale;
            positionQty = (equity * targetLev) / currP;
            effectiveLev = targetLev;
            events.push({
              bar: t,
              guardrail: 'drawdown_derisk',
              message: `Drawdown Ladder Tier 1 (-${(ddFromPeak * 100).toFixed(1)}% DD) cut leverage to ${effectiveLev.toFixed(2)}x.`,
              equityAtEvent: equity,
              leverageAfter: effectiveLev,
            });
          }
        }
      }

      equityCurve[t] = equity;
      leverageCurve[t] = effectiveLev;
    }

    const finalEquity = equityCurve[numBars - 1];
    const maxDrawdown = liquidated ? 1.0 : computeMaxDrawdown(equityCurve).maxDrawdown;

    return {
      account: {
        equityCurve,
        leverageCurve,
        finalEquity,
        returnPct: (finalEquity - initialCapital) / initialCapital,
        maxDrawdown,
        liquidated,
        liquidationBar,
        survivalVerdict: classifySurvival(liquidated, finalEquity, initialCapital),
        adlCascadeHazard,
      },
      events,
    };
  };

  const nakedRes = runAccount(false);
  const protectedRes = runAccount(true);

  return {
    scenario,
    initialCapital,
    desiredLeverage,
    prices,
    barHours,
    disconnectWindow,
    naked: nakedRes.account,
    protected: protectedRes.account,
    capitalSaved: protectedRes.account.finalEquity - nakedRes.account.finalEquity,
    triggeredEvents: protectedRes.events,
  };
}
