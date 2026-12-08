import { describe, expect, it } from 'vitest';

import {
  approximateTargetReachProb,
  arithmeticExpectancy,
  breakEvenWinRate,
  compareSameEvStrategies,
  computeGrowthCurve,
  discreteKellyFraction,
  discreteLogGrowth,
  discreteLogVariance,
  expectedTradesToDouble,
  logNormalCdf,
  simulateExpectancyPaths,
  solveCriticalOverbetFraction,
} from '../expectancy';
import {
  buildRecoveryTable,
  continuousKellyFraction,
  continuousLogGrowth,
  continuousVolDrag,
  fractionalKellyDrawdownMetrics,
  fractionalKellyWaitTime,
  hitUpperBeforeLowerProb,
  kSigmaWaitTime,
  perpetualDrawdownHitProb,
  requiredRecoveryReturn,
  simulateVolDragComparison,
  symmetricShockCycle,
  typicalDrawdownDuration,
} from '../drawdown';
import {
  CEX_BTC_TIERS,
  HYPERLIQUID_BTC_TIERS,
  HYPERLIQUID_ETH_TIERS,
  HYPERLIQUID_SOL_TIERS,
  computeBybitInverseLiqPrice,
  computeBybitLinearLiqPrice,
  computeHyperliquidLiqPrice,
  computeMarkPrice,
  computeTieredMaintenanceMargin,
  simulateWickProtection,
} from '../perpetual';
import {
  BINANCE_VIP_COST_TIERS,
  computeAnnualTurnoverCost,
  computeClampedFundingRate,
  computeImpactPremiumIndex,
  computeKinkedPriceImpact,
  computeNoArbitrageCostBand,
  computeRoundTripCost,
  simulateFrictionAnatomy,
} from '../friction';
import {
  computeMinTrl,
  computeMinTrlFromAnnualized,
  computePsr,
  computePsrFromAnnualized,
  generateBlindDiagnosticStrategies,
  isPearsonFeasible,
  sharpeStdError,
  twoGaussianMixtureMoments,
} from '../diagnostics';

describe('Sim 1 (Lesson 1): Expectancy, Discrete Kelly & Ruin Engine', () => {
  it('reproduces Doc04 Example 2.1 (p=0.53, a=1, b=1)', () => {
    const fStar = discreteKellyFraction(0.53, 1, 1);
    const fCrit = solveCriticalOverbetFraction(0.53, 1, 1);
    const gStar = discreteLogGrowth(0.53, 1, fStar, 1);
    const nDouble = expectedTradesToDouble(gStar);

    expect(fStar).toBeCloseTo(0.06, 10);
    expect(fCrit).toBeCloseTo(0.11973, 4);
    expect(gStar).toBeCloseTo(0.001801, 6);
    expect(nDouble).toBeCloseTo(384.85, 1);
    expect(Math.abs(discreteLogGrowth(0.53, 1, fCrit, 1))).toBeLessThan(1e-8);
  });

  it('reproduces Doc04 Examples 3.1 & 3.2 (p=0.51, n=10000, C=2)', () => {
    const resLow = approximateTargetReachProb({
      winRate: 0.51,
      payoffRatio: 1,
      betFraction: 0.0117,
      numTrades: 10_000,
      targetMultiple: 2,
    });
    const resKelly = approximateTargetReachProb({
      winRate: 0.51,
      payoffRatio: 1,
      betFraction: 0.02,
      numTrades: 10_000,
      targetMultiple: 2,
    });

    expect(resLow.firstPassageProb).toBeCloseTo(0.9142, 3);
    expect(resLow.terminalReachProb).toBeCloseTo(0.7947, 3);
    expect(resKelly.firstPassageProb).toBeCloseTo(0.9214, 3);
    expect(resKelly.terminalReachProb).toBeCloseTo(0.7433, 3);
    // Low-fraction Hecht bet beats full Kelly on terminal double probability
    expect(resLow.terminalReachProb).toBeGreaterThan(resKelly.terminalReachProb);
  });

  it('reproduces Doc04 Example 3.4 terminal loss probabilities P(G <= 0)', () => {
    const pHalf = approximateTargetReachProb({
      winRate: 0.51,
      betFraction: 0.01,
      numTrades: 10_000,
    }).terminalLossProb;
    const pFull = approximateTargetReachProb({
      winRate: 0.51,
      betFraction: 0.02,
      numTrades: 10_000,
    }).terminalLossProb;
    const pOver = approximateTargetReachProb({
      winRate: 0.51,
      betFraction: 0.03,
      numTrades: 10_000,
    }).terminalLossProb;

    expect(pHalf).toBeCloseTo(0.0668, 3);
    expect(pFull).toBeCloseTo(0.1587, 3);
    expect(pOver).toBeCloseTo(0.3085, 3);
  });

  it('satisfies general asymmetric (a, b) Kelly, concavity, monotonicity, and edge cases', () => {
    expect(breakEvenWinRate(2, 1)).toBeCloseTo(1 / 3, 10);
    expect(arithmeticExpectancy(1 / 3, 2, 1)).toBeCloseTo(0, 10);

    // General asymmetric payoff: win b=3, lose a=2, p=0.5 -> EV=0.5, f*=0.5/6=1/12
    const p = 0.5;
    const b = 3;
    const a = 2;
    const fStar = discreteKellyFraction(p, b, a);
    const fCrit = solveCriticalOverbetFraction(p, b, a);
    expect(fStar).toBeCloseTo(1 / 12, 10);
    expect(fCrit).toBeGreaterThan(fStar);
    expect(fCrit).toBeLessThan(1 / a);
    expect(Math.abs(discreteLogGrowth(p, b, fCrit, a))).toBeLessThan(1e-8);

    // Strictly increasing on (0, f*) and strictly decreasing on (f*, 1/a)
    let prev = 0;
    for (let k = 1; k <= 10; k++) {
      const f = (fStar * k) / 10;
      const g = discreteLogGrowth(p, b, f, a);
      expect(g).toBeGreaterThan(prev);
      prev = g;
    }
    for (let k = 1; k <= 10; k++) {
      const f = fStar + ((1 / a - fStar) * 0.95 * k) / 10;
      const g = discreteLogGrowth(p, b, f, a);
      expect(g).toBeLessThan(prev);
      prev = g;
    }

    // Edge cases
    expect(discreteLogGrowth(0.55, 1, 0, 1)).toBe(0);
    expect(discreteKellyFraction(0, 2, 1)).toBe(0);
    expect(solveCriticalOverbetFraction(0, 2, 1)).toBe(0);
    expect(discreteKellyFraction(0.3, 1, 1)).toBe(0);
    expect(discreteKellyFraction(1, 2, 2)).toBeCloseTo(0.5, 10);
    expect(solveCriticalOverbetFraction(1, 2, 2)).toBe(Infinity);
    expect(discreteLogGrowth(0.6, 1, 1, 1)).toBe(-Infinity);
    expect(expectedTradesToDouble(0)).toBe(Infinity);
    expect(expectedTradesToDouble(-0.01)).toBe(Infinity);
    expect(discreteLogVariance(0.55, 1, 0, 1)).toBe(0);

    // Extreme negative z stability (no NaN)
    expect(Number.isFinite(logNormalCdf(-50))).toBe(true);
    expect(logNormalCdf(-50)).toBeLessThan(-1250);

    const curve = computeGrowthCurve(0.55, 1.5, 1, 50);
    expect(curve.curve.length).toBe(51);
    expect(curve.maxLogGrowth).toBeGreaterThan(0);
  });

  it('runs deterministic 100-path Monte Carlo and proves over-betting ruins positive-EV strategies', () => {
    const safeRun = simulateExpectancyPaths({
      winRate: 0.55,
      payoffRatio: 1.2,
      betFraction: 0.08,
      numTrades: 180,
      numPaths: 100,
      ruinThreshold: 0.2,
      seed: 1234,
    });
    const safeRepeat = simulateExpectancyPaths({
      winRate: 0.55,
      payoffRatio: 1.2,
      betFraction: 0.08,
      numTrades: 180,
      numPaths: 100,
      ruinThreshold: 0.2,
      seed: 1234,
    });
    expect(safeRun.paths.length).toBe(100);
    expect(safeRun.medianCurve.length).toBe(181);
    expect(safeRun.medianTerminalEquity).toBe(safeRepeat.medianTerminalEquity);
    expect(safeRun.p10Curve[180]).toBeLessThanOrEqual(safeRun.medianCurve[180]);
    expect(safeRun.medianCurve[180]).toBeLessThanOrEqual(safeRun.p90Curve[180]);

    // Over-betting beyond critical threshold f_c destroys median wealth despite EV > 0
    const fCrit = solveCriticalOverbetFraction(0.55, 1.2, 1);
    const overbetRun = simulateExpectancyPaths({
      winRate: 0.55,
      payoffRatio: 1.2,
      betFraction: Math.min(0.9, fCrit * 1.4),
      numTrades: 180,
      numPaths: 100,
      ruinThreshold: 0.2,
      seed: 1234,
    });
    expect(overbetRun.theoretical.arithmeticEv).toBeGreaterThan(0);
    expect(overbetRun.theoretical.logGrowth).toBeLessThan(0);
    expect(overbetRun.medianTerminalEquity).toBeLessThan(0.2);
    expect(overbetRun.ruinRate).toBeGreaterThan(0.7);
  });

  it('compares High-Win-Rate/Low-Payoff vs Low-Win-Rate/High-Payoff with identical EV', () => {
    const cmp = compareSameEvStrategies({
      targetEv: 0.2,
      highWinRate: 0.75,
      lowWinRate: 0.3,
      betFraction: 0.08,
      numTrades: 150,
      numPaths: 100,
      seed: 77,
    });

    expect(cmp.highWinRateStrategy.simulation.theoretical.arithmeticEv).toBeCloseTo(0.2, 10);
    expect(cmp.lowWinRateStrategy.simulation.theoretical.arithmeticEv).toBeCloseTo(0.2, 10);
    // Low win rate has longer losing streaks and smaller Kelly fraction at same EV
    expect(cmp.lowWinRateStrategy.simulation.avgMaxLosingStreak).toBeGreaterThan(
      cmp.highWinRateStrategy.simulation.avgMaxLosingStreak,
    );
    expect(cmp.lowWinRateStrategy.simulation.theoretical.kellyFraction).toBeLessThan(
      cmp.highWinRateStrategy.simulation.theoretical.kellyFraction,
    );
  });
});

describe('Sim 2 (Lesson 2): Drawdown Asymmetry, Volatility Drag & Barrier Hitting', () => {
  it('computes exact recovery return and symmetric shock drag conservation', () => {
    expect(requiredRecoveryReturn(0)).toBe(0);
    expect(requiredRecoveryReturn(0.1)).toBeCloseTo(1 / 9, 10);
    expect(requiredRecoveryReturn(0.2)).toBeCloseTo(0.25, 10);
    expect(requiredRecoveryReturn(0.5)).toBeCloseTo(1.0, 10);
    expect(requiredRecoveryReturn(0.8)).toBeCloseTo(4.0, 10);
    expect(requiredRecoveryReturn(0.9)).toBeCloseTo(9.0, 10);
    expect(requiredRecoveryReturn(1.0)).toBe(Infinity);

    // Conservation: (1 - d) * (1 + R_rec(d)) === 1
    for (const row of buildRecoveryTable()) {
      expect(row.remainingEquity * (1 + row.recoveryReturn)).toBeCloseTo(1, 10);
    }

    // Symmetric shock cycle (+r, -r) -> 1 - r^2 regardless of order
    const upFirst = symmetricShockCycle(0.3, 3, true);
    const downFirst = symmetricShockCycle(0.3, 3, false);
    expect(upFirst.perCycleRetention).toBeCloseTo(0.91, 10);
    expect(upFirst.finalEquity).toBeCloseTo(Math.pow(0.91, 3), 10);
    expect(upFirst.finalEquity).toBeCloseTo(downFirst.finalEquity, 12);
    expect(upFirst.path.length).toBe(7);
  });

  it('verifies continuous volatility drag and quadratic leverage scaling', () => {
    expect(continuousVolDrag(0.4, 1)).toBeCloseTo(0.08, 10);
    expect(continuousLogGrowth(0.1, 0.4, 1, 0)).toBeCloseTo(0.02, 10);

    const mu = 0.16;
    const sigma = 0.4;
    const fStar = continuousKellyFraction(mu, sigma, 0);
    expect(fStar).toBeCloseTo(1.0, 10);
    expect(continuousLogGrowth(mu, sigma, 2 * fStar, 0)).toBeCloseTo(0, 10);
    expect(continuousLogGrowth(mu, sigma, fStar, 0)).toBeGreaterThan(
      continuousLogGrowth(mu, sigma, 0.5 * fStar, 0),
    );
    expect(continuousLogGrowth(mu, sigma, 0.5 * fStar, 0)).toBeCloseTo(
      0.75 * continuousLogGrowth(mu, sigma, fStar, 0),
      10,
    );
  });

  it('reproduces Doc04 §7.4 fractional-Kelly barrier probabilities & risk-free protection', () => {
    const full = fractionalKellyDrawdownMetrics(1.0);
    expect(full.exponentA).toBeCloseTo(1, 10);
    expect(full.halveProb).toBeCloseTo(0.5, 10);
    expect(full.drawdown80Prob).toBeCloseTo(0.2, 10);
    expect(full.doubleBeforeHalveProb).toBeCloseTo(2 / 3, 10);
    expect(full.growthRetentionRatio).toBeCloseTo(1.0, 10);

    const half = fractionalKellyDrawdownMetrics(0.5);
    expect(half.exponentA).toBeCloseTo(3, 10);
    expect(half.halveProb).toBeCloseTo(0.125, 10);
    expect(half.drawdown80Prob).toBeCloseTo(0.008, 10);
    expect(half.doubleBeforeHalveProb).toBeCloseTo(8 / 9, 10);
    expect(half.growthRetentionRatio).toBeCloseTo(0.75, 10);

    const quarter = fractionalKellyDrawdownMetrics(0.25);
    expect(quarter.exponentA).toBeCloseTo(7, 10);
    expect(quarter.halveProb).toBeCloseTo(1 / 128, 10);
    expect(quarter.doubleBeforeHalveProb).toBeCloseTo(128 / 129, 10);

    // Martingale limit a -> 0
    expect(hitUpperBeforeLowerProb(2, 0.5, 0)).toBeCloseTo(0.5, 10);
    expect(perpetualDrawdownHitProb(0.5, 0)).toBe(1);

    // Positive risk-free rate strictly increases barrier exponent and reduces halve probability
    const fullWithRf = fractionalKellyDrawdownMetrics(1.0, {
      mu: 0.14,
      sigma: 0.2,
      riskFreeRate: 0.04,
    });
    expect(fullWithRf.exponentA).toBeGreaterThan(1);
    expect(fullWithRf.halveProb).toBeLessThan(0.5);
  });

  it('reproduces Doc04 Example 7.1 waiting times and Doc08 §4.3 drawdown duration', () => {
    // Asset with r=0, g(f*) = 0.10 -> e.g. m=0.20, s=sqrt(0.20), f*=1
    const s = Math.sqrt(0.2);
    const fullWait = kSigmaWaitTime(0.2, s, 1.0, 2, 0);
    const halfWaitSameAsset = kSigmaWaitTime(0.2, s, 0.5, 2, 0);

    expect(fullWait.years).toBeCloseTo(80, 8);
    expect(fullWait.logGrowthTarget).toBeCloseTo(8, 8);
    expect(halfWaitSameAsset.years).toBeCloseTo(320 / 9, 6); // 35.5556 yrs
    expect(halfWaitSameAsset.logGrowthTarget).toBeCloseTo(8 / 3, 8);

    // Fixed target growth convention from Doc04 p.24 text -> 26.67 yrs
    const halfFixedGrowth = fractionalKellyWaitTime(0.5, 0.1, 2, 'fixed_target_growth');
    expect(halfFixedGrowth.years).toBeCloseTo(80 / 3, 6);

    // Doc08 §4.3: tau_DD = 1 / S^2
    expect(typicalDrawdownDuration(0.7)).toBeCloseTo(1 / 0.49, 6);
    expect(typicalDrawdownDuration(0)).toBe(Infinity);
  });

  it('proves high volatility destroys median wealth despite identical arithmetic mean', () => {
    const cmp = simulateVolDragComparison({
      arithmeticMean: 0.12,
      sigmaLow: 0.15,
      sigmaHigh: 0.55,
      years: 10,
      stepsPerYear: 52,
      numPaths: 150,
      seed: 101,
    });

    expect(cmp.lowVol.theoreticalMeanFinal).toBeCloseTo(cmp.highVol.theoreticalMeanFinal, 10);
    expect(cmp.lowVol.theoreticalLogGrowth).toBeGreaterThan(0);
    expect(cmp.highVol.theoreticalLogGrowth).toBeLessThan(0);
    expect(cmp.lowVol.medianTerminal).toBeGreaterThan(1.5);
    expect(cmp.highVol.medianTerminal).toBeLessThan(1.0);
    expect(cmp.highVol.avgMaxDrawdown).toBeGreaterThan(cmp.lowVol.avgMaxDrawdown);
  });
});

describe('Sim 3 (Lesson 3): Perpetual Margin Tiers, Liquidation & Mark Price Wick Protection', () => {
  it('verifies Doc10 HL BTC tier strict continuity at V = 150,000,000 and all preset boundaries', () => {
    const boundary = 150_000_000;
    const left = computeTieredMaintenanceMargin(boundary - 1e-4, HYPERLIQUID_BTC_TIERS);
    const exact = computeTieredMaintenanceMargin(boundary, HYPERLIQUID_BTC_TIERS);
    const right = computeTieredMaintenanceMargin(boundary + 1e-4, HYPERLIQUID_BTC_TIERS);

    expect(HYPERLIQUID_BTC_TIERS[1].maintenanceDeduction).toBeCloseTo(1_875_000, 6);
    expect(left.maintenanceMargin).toBeCloseTo(1_875_000, 2);
    expect(exact.maintenanceMargin).toBeCloseTo(1_875_000, 6);
    expect(right.maintenanceMargin).toBeCloseTo(1_875_000, 2);

    // Verify continuity across EVERY boundary of ETH, SOL, and CEX_BTC schedules
    for (const schedule of [HYPERLIQUID_ETH_TIERS, HYPERLIQUID_SOL_TIERS, CEX_BTC_TIERS]) {
      for (let i = 1; i < schedule.length; i++) {
        const b = schedule[i].lowerBound;
        const mmLeft = computeTieredMaintenanceMargin(b - 1e-3, schedule).maintenanceMargin;
        const mmRight = computeTieredMaintenanceMargin(b + 1e-3, schedule).maintenanceMargin;
        expect(Math.abs(mmRight - mmLeft)).toBeLessThan(0.05);
      }
    }
  });

  it('reproduces Doc11 Bybit UTA Linear USDT Long official benchmark (36,380.25)', () => {
    const pLiq = computeBybitLinearLiqPrice({
      side: 1,
      size: 1,
      entryPrice: 40_000,
      leverage: 50,
      extraMargin: 3_000,
      mmr: 0.005,
      maintenanceDeduction: 0,
      takerFeeRate: 0.00055,
    });
    expect(pLiq).toBeCloseTo(36_380.25, 2);
  });

  it('reproduces Doc11 Bybit Inverse Short benchmark (66,333.33) and 1x Inverse asymmetry', () => {
    const shortLiq = computeBybitInverseLiqPrice({
      side: -1,
      quantityUsd: 30_000,
      entryPrice: 60_000,
      leverage: 10,
      extraMarginCoin: 0,
      mmr: 0.005,
      maintenanceDeductionCoin: 0,
    });
    expect(shortLiq).toBeCloseTo(66_333.33, 2);

    // Doc11/Doc09 1x Inverse Symmetry Break: Short = Infinity, Long = 0.5025 * P_entry
    const inv1xShort = computeBybitInverseLiqPrice({
      side: -1,
      quantityUsd: 10_000,
      entryPrice: 50_000,
      leverage: 1,
      mmr: 0.005,
    });
    const inv1xLong = computeBybitInverseLiqPrice({
      side: 1,
      quantityUsd: 10_000,
      entryPrice: 50_000,
      leverage: 1,
      mmr: 0.005,
    });
    expect(inv1xShort).toBe(Infinity);
    expect(inv1xLong).toBeCloseTo(0.5025 * 50_000, 6);
  });

  it('proves Doc10 Cross Margin Leverage Invariance and cross-tier fixed-point exactness', () => {
    const cross5x = computeHyperliquidLiqPrice({
      side: 1,
      size: 2,
      currentPrice: 60_000,
      mode: 'cross',
      accountValue: 20_000,
      nominalLeverage: 5,
      tiers: HYPERLIQUID_BTC_TIERS,
    });
    const cross40x = computeHyperliquidLiqPrice({
      side: 1,
      size: 2,
      currentPrice: 60_000,
      mode: 'cross',
      accountValue: 20_000,
      nominalLeverage: 40,
      tiers: HYPERLIQUID_BTC_TIERS,
    });
    expect(cross5x.liqPrice - cross40x.liqPrice).toBe(0);

    // Bybit Cross mode is likewise strictly invariant to nominal leverage
    const bybitCross5 = computeBybitLinearLiqPrice({
      side: 1,
      size: 2,
      entryPrice: 60_000,
      leverage: 5,
      mode: 'cross',
      walletBalance: 20_000,
    });
    const bybitCross50 = computeBybitLinearLiqPrice({
      side: 1,
      size: 2,
      entryPrice: 60_000,
      leverage: 50,
      mode: 'cross',
      walletBalance: 20_000,
    });
    expect(bybitCross5 - bybitCross50).toBe(0);

    // Cross-tier whale liquidation: enters at 160M notional (Tier 1), liquidates below 150M (Tier 0)
    const whale = computeHyperliquidLiqPrice({
      side: 1,
      size: 2_000, // 2,000 BTC @ 80,000 = 160M USDC (Tier 1)
      currentPrice: 80_000,
      mode: 'cross',
      accountValue: 20_000_000,
      tiers: HYPERLIQUID_BTC_TIERS,
    });
    expect(whale.liqTierIndex).toBe(0);
    const equityAtLiq = 20_000_000 + 2_000 * (whale.liqPrice - 80_000);
    const mmAtLiq = computeTieredMaintenanceMargin(
      2_000 * whale.liqPrice,
      HYPERLIQUID_BTC_TIERS,
    ).maintenanceMargin;
    expect(equityAtLiq).toBeCloseTo(mmAtLiq, 4);

    // Short liquidation buffer is tighter than Long at identical leverage due to (1 + l) vs (1 - l)
    const isoLong = computeHyperliquidLiqPrice({
      side: 1,
      size: 1,
      currentPrice: 60_000,
      mode: 'isolated',
      nominalLeverage: 10,
      mmr: 0.025,
    });
    const isoShort = computeHyperliquidLiqPrice({
      side: -1,
      size: 1,
      currentPrice: 60_000,
      mode: 'isolated',
      nominalLeverage: 10,
      mmr: 0.025,
    });
    expect(Math.abs(isoShort.distancePct)).toBeLessThan(Math.abs(isoLong.distancePct));
  });

  it('demonstrates Mark Price three-source median wick protection vs real market-wide crash', () => {
    expect(computeMarkPrice(59_100, 59_000, 52_800)).toBe(59_000);

    const localWick = simulateWickProtection({
      entryPrice: 60_000,
      side: 1,
      leverage: 10,
      mmr: 0.005,
      wickMagnitudePct: 0.12,
      spotCoMoveRatio: 0.125,
      scenario: 'single_exchange_wick',
    });
    expect(localWick.wouldLiquidateOnLast).toBe(true);
    expect(localWick.liquidatedOnMark).toBe(false);
    expect(localWick.protectedByMarkPrice).toBe(true);

    const realCrash = simulateWickProtection({
      entryPrice: 60_000,
      side: 1,
      leverage: 10,
      mmr: 0.005,
      wickMagnitudePct: 0.12,
      scenario: 'market_wide_crash',
    });
    expect(realCrash.wouldLiquidateOnLast).toBe(true);
    expect(realCrash.liquidatedOnMark).toBe(true);
    expect(realCrash.protectedByMarkPrice).toBe(false);

    const fallbackDegraded = simulateWickProtection({
      entryPrice: 60_000,
      side: 1,
      leverage: 10,
      mmr: 0.005,
      wickMagnitudePct: 0.12,
      scenario: 'oracle_fallback_degradation',
    });
    expect(fallbackDegraded.wouldLiquidateOnLast).toBe(true);
    expect(fallbackDegraded.liquidatedOnMark).toBe(true);
    expect(fallbackDegraded.protectedByMarkPrice).toBe(false);
  });
});

describe('Sim 4 (Lesson 4): Clamped Funding Rate, Cost Bands & Strategy Cost Anatomy', () => {
  it('reproduces Doc10 Hyperliquid official funding example ($118.75/hr on 10 BTC)', () => {
    const prem = computeImpactPremiumIndex(10_100, 10_105, 10_000);
    expect(prem).toBeCloseTo(0.01, 10);

    const hl = computeClampedFundingRate({
      premiumIndex: prem,
      interestRate8h: 0.0001,
      venue: 'hyperliquid',
      positionNotional: 10 * 10_000,
      positionSide: 1,
    });
    expect(hl.rawClampedRate8h).toBeCloseTo(0.0095, 10);
    expect(hl.rate1h).toBeCloseTo(0.0011875, 10);
    expect(hl.effectiveIntervalHours).toBe(1);
    expect(hl.payoutPerIntervalUsd).toBeCloseTo(118.75, 6);

    // Hyperliquid hourly cap +/- 0.5%/h
    const hlCapped = computeClampedFundingRate({
      premiumIndex: 0.1,
      venue: 'hyperliquid',
    });
    expect(hlCapped.hitOuterCap).toBe(true);
    expect(hlCapped.rate1h).toBeCloseTo(0.005, 10);
  });

  it('verifies Doc07 Clamp deadband invariance, BNBUSDT I=0, and Bybit 1h cap switch', () => {
    for (const p of [-0.0004, -0.0002, 0, 0.0001, 0.0003, 0.0006]) {
      const res = computeClampedFundingRate({
        premiumIndex: p,
        interestRate8h: 0.0001,
        clampBand8h: 0.0005,
        venue: 'binance',
      });
      expect(res.inDeadband).toBe(true);
      expect(res.rate8h).toBeCloseTo(0.0001, 12);
    }

    // BNBUSDT special case: I = 0 -> zero baseline lift at P = 0
    const bnb = computeClampedFundingRate({
      premiumIndex: 0,
      interestRate8h: 0,
      venue: 'binance',
    });
    expect(bnb.rate8h).toBe(0);
    expect(bnb.annualizedRate).toBe(0);

    // Bybit switches from 8h to 1h when hitting outer cap -> 8x daily/annual bleed!
    const bybitNormal = computeClampedFundingRate({
      premiumIndex: 0.002,
      venue: 'bybit',
      outerCap8h: 0.03,
    });
    const bybitCapped = computeClampedFundingRate({
      premiumIndex: 0.05,
      venue: 'bybit',
      outerCap8h: 0.03,
    });
    expect(bybitNormal.effectiveIntervalHours).toBe(8);
    expect(bybitCapped.hitOuterCap).toBe(true);
    expect(bybitCapped.effectiveIntervalHours).toBe(1);
    expect(bybitCapped.annualizedRate).toBeCloseTo(0.03 * 8760, 6);
  });

  it('reproduces Doc07 Table 3 no-arbitrage cost bands, Doc06 fn.16 turnover cost, and kinked impact', () => {
    const low = computeNoArbitrageCostBand(BINANCE_VIP_COST_TIERS.low.roundTripCost);
    const med = computeNoArbitrageCostBand(BINANCE_VIP_COST_TIERS.medium.roundTripCost);
    const high = computeNoArbitrageCostBand(BINANCE_VIP_COST_TIERS.high.roundTripCost);

    expect(
      computeRoundTripCost(
        BINANCE_VIP_COST_TIERS.low.spotMakerFee,
        BINANCE_VIP_COST_TIERS.low.perpMakerFee,
      ),
    ).toBeCloseTo(0.000486, 10);

    expect(low.approxAnnualBand).toBeCloseTo(0.5322, 3);
    expect(med.approxAnnualBand).toBeCloseTo(1.1432, 3);
    expect(high.approxAnnualBand).toBeCloseTo(1.7936, 3);

    // Doc06 fn.16: c=0.0001, E=0.71, Turnover=4.66 -> 0.0006617
    expect(computeAnnualTurnoverCost(0.0001, 0.71, 4.66)).toBeCloseTo(0.00066172, 7);

    // Doc07 Eqs. 73 & 76: continuous at kink theta*, slope jumps 3x when lambda = 2 * eta
    const params = { eta: 1.0, lambda: 2.0, costK: 0.1, arbCapacity: 1.0 };
    const base = computeKinkedPriceImpact({ ...params, demandTheta: 0 });
    const star = base.kinkThresholdThetaStar;
    const left = computeKinkedPriceImpact({ ...params, demandTheta: star - 1e-6 });
    const right = computeKinkedPriceImpact({ ...params, demandTheta: star + 1e-6 });
    expect(left.regime).toBe('slack');
    expect(right.regime).toBe('binding');
    expect(left.rho).toBeCloseTo(right.rho, 5);
    expect(right.marginalImpact / left.marginalImpact).toBeCloseTo(3.0, 10);
  });

  it('simulates friction anatomy with strict monotonicity across independent cost toggles', () => {
    const grossOnly = simulateFrictionAnatomy({
      enableFees: false,
      enableSlippage: false,
      enableFunding: false,
      seed: 404,
    });
    expect(grossOnly.netTotalReturn).toBeCloseTo(grossOnly.grossTotalReturn, 10);
    expect(grossOnly.netSharpe).toBeCloseTo(grossOnly.grossSharpe, 10);
    expect(grossOnly.grossSharpe).toBeGreaterThan(1.5);

    const feesOnly = simulateFrictionAnatomy({
      enableFees: true,
      feeMode: 'taker',
      enableSlippage: false,
      enableFunding: false,
      seed: 404,
    });
    const feesAndSlip = simulateFrictionAnatomy({
      enableFees: true,
      feeMode: 'taker',
      enableSlippage: true,
      enableFunding: false,
      seed: 404,
    });
    const allOn = simulateFrictionAnatomy({
      enableFees: true,
      feeMode: 'taker',
      enableSlippage: true,
      enableFunding: true,
      useClampFunding: true,
      seed: 404,
    });
    const allOnLinearFunding = simulateFrictionAnatomy({
      enableFees: true,
      feeMode: 'taker',
      enableSlippage: true,
      enableFunding: true,
      useClampFunding: false,
      seed: 404,
    });

    expect(feesOnly.netTotalReturn).toBeLessThan(grossOnly.netTotalReturn);
    expect(feesAndSlip.netTotalReturn).toBeLessThan(feesOnly.netTotalReturn);
    expect(allOn.netTotalReturn).toBeLessThan(feesAndSlip.netTotalReturn);
    expect(allOn.netSharpe).toBeLessThan(grossOnly.grossSharpe);
    // Clamp baseline lift makes long funding drag higher than linear counterfactual near P ~ 0
    expect(allOn.costs.fundingDrag).toBeGreaterThan(allOnLinearFunding.costs.fundingDrag);
    expect(allOn.highVolDaysCount).toBeGreaterThan(0);
    expect(allOn.clampDeadbandFraction).toBeGreaterThan(0.2);
  });
});

describe('Sim 5 (Lesson 5): Non-Normal Sharpe Diagnostics, PSR, MinTRL & Blind Audit', () => {
  it('enforces raw kurtosis (Normal = 3) matching Lo (2002) and rejects invalid excess-0 misuse', () => {
    const sr = 0.45;
    const n = 36;
    const se = sharpeStdError(sr, n, 0, 3);
    const loSe = Math.sqrt((1 + 0.5 * sr * sr) / (n - 1));
    expect(se).toBeCloseTo(loSe, 12);

    // Pearson feasibility check
    expect(isPearsonFeasible(0, 3)).toBe(true);
    expect(isPearsonFeasible(-2.448, 10.164)).toBe(true);
    expect(isPearsonFeasible(-2.0, 3.0)).toBe(false);

    // Passing impossible rawKurtosis = 0 (Doc05 A.3 bug) with high SR throws RangeError
    expect(() => sharpeStdError(2.5, 24, 0, 0)).toThrow(RangeError);
    expect(() => sharpeStdError(0.5, 1, 0, 3)).toThrow(RangeError);
  });

  it('reproduces Doc05 §3 hedge fund PSR benchmarks (0.9817 vs 0.9134 vs 0.9535)', () => {
    const norm24 = computePsr({
      srPerPeriod: 0.458,
      srRefPerPeriod: 0,
      n: 24,
      skewness: 0,
      rawKurtosis: 3,
    });
    const nonNorm24 = computePsr({
      srPerPeriod: 0.458,
      srRefPerPeriod: 0,
      n: 24,
      skewness: -2.448,
      rawKurtosis: 10.164,
    });
    const nonNorm36 = computePsr({
      srPerPeriod: 0.458,
      srRefPerPeriod: 0,
      n: 36,
      skewness: -2.448,
      rawKurtosis: 10.164,
    });

    expect(norm24.psr).toBeCloseTo(0.9817, 4);
    expect(nonNorm24.psr).toBeCloseTo(0.9134, 4);
    expect(nonNorm24.belowCltThreshold).toBe(true);
    expect(nonNorm36.psr).toBeCloseTo(0.9535, 4);
    expect(nonNorm36.belowCltThreshold).toBe(false);
  });

  it('reproduces Doc05 §5/A.3 MinTRL benchmarks (2.731 / 2.829 / 3.240 / 4.991 yrs = 59.895 mo)', () => {
    const daily = computeMinTrlFromAnnualized({
      srAnnualized: 2,
      srRefAnnualized: 1,
      alpha: 0.05,
      periodsPerYear: 252,
    });
    const weekly = computeMinTrlFromAnnualized({
      srAnnualized: 2,
      srRefAnnualized: 1,
      alpha: 0.05,
      periodsPerYear: 52,
    });
    const monthly = computeMinTrlFromAnnualized({
      srAnnualized: 2,
      srRefAnnualized: 1,
      alpha: 0.05,
      periodsPerYear: 12,
    });
    const monthlyHfr = computeMinTrlFromAnnualized({
      srAnnualized: 2,
      srRefAnnualized: 1,
      alpha: 0.05,
      skewness: -0.72,
      rawKurtosis: 5.78,
      periodsPerYear: 12,
    });

    expect(daily.years).toBeCloseTo(2.731, 3);
    expect(weekly.years).toBeCloseTo(2.829, 3);
    expect(monthly.years).toBeCloseTo(3.24, 3);
    expect(monthlyHfr.observations).toBeCloseTo(59.895, 3);
    expect(monthlyHfr.years).toBeCloseTo(4.991, 3);

    // Exact inverse identity: plugging n = MinTRL back into PSR recovers 1 - alpha = 0.9500
    const checkPsr = computePsrFromAnnualized({
      srAnnualized: 2,
      srRefAnnualized: 1,
      periodsPerYear: 12,
      n: monthlyHfr.observations,
      skewness: -0.72,
      rawKurtosis: 5.78,
    });
    expect(checkPsr.psr).toBeCloseTo(0.95, 6);

    // Edge case: sr <= srRef -> Infinity
    expect(computeMinTrl({ srPerPeriod: 0.2, srRefPerPeriod: 0.2 }).observations).toBe(Infinity);
  });

  it('reproduces Doc05 Figure 2(a) Black Swan & Figure 2(b) Twin Peak mixtures sharing SR = 1.00', () => {
    const blackSwan = twoGaussianMixtureMoments({
      mu1: -5,
      mu2: 1.05,
      sigma1: 5,
      sigma2: 0.05,
      p: 0.015,
    });
    const twinPeak = twoGaussianMixtureMoments({
      mu1: 0.3237,
      mu2: 1.8816,
      sigma1: 0.05,
      sigma2: 0.05,
      p: 0.8706,
    });

    expect(blackSwan.sharpe).toBeCloseTo(1.0, 2);
    expect(blackSwan.skewness).toBeLessThan(-10);
    expect(blackSwan.rawKurtosis).toBeGreaterThan(100);

    expect(twinPeak.sharpe).toBeCloseTo(1.0, 3);
    expect(twinPeak.skewness).toBeGreaterThan(2);
  });

  it('generates three blind-test diagnostic strategies exposing Sharpe blindness', () => {
    const [stratA, stratB, stratC] = generateBlindDiagnosticStrategies({
      numPeriods: 36,
      periodsPerYear: 12,
      srRefAnnualized: 0.5,
      alpha: 0.05,
      seed: 505,
    });

    // All three share nearly identical headline annualized Sharpe (~1.48-1.56), with A highest
    expect(stratA.annualizedSharpe).toBeCloseTo(1.56, 2);
    expect(stratB.annualizedSharpe).toBeCloseTo(1.48, 2);
    expect(stratC.annualizedSharpe).toBeCloseTo(1.5, 2);
    expect(stratA.annualizedSharpe).toBeGreaterThan(stratB.annualizedSharpe);

    // Strategy A (Short-Vol Crash Mixture): strong negative skew, fat tails, PSR collapses
    expect(stratA.skewness).toBeLessThan(-2.0);
    expect(stratA.rawKurtosis).toBeGreaterThan(9.0);
    expect(stratA.normalPsr).toBeGreaterThan(0.95);
    expect(stratA.truePsr).toBeLessThan(0.9);
    expect(stratA.truePsr).toBeLessThan(stratA.normalPsr);

    // Strategy B (Positive-Skew Trend): positive skew boosts true PSR ABOVE Strategy A!
    expect(stratB.skewness).toBeGreaterThan(0.7);
    expect(stratB.truePsr).toBeGreaterThan(stratB.normalPsr);
    expect(stratB.truePsr).toBeGreaterThan(stratA.truePsr);
    expect(stratB.trueMinTrlYears).toBeLessThan(stratA.trueMinTrlYears);

    // Strategy C (High-Vol Near-Normal): symmetric near-zero skew, deep MaxDD despite same Sharpe
    expect(Math.abs(stratC.skewness)).toBeLessThan(0.05);
    expect(stratC.rawKurtosis).toBeGreaterThan(2.0);
    expect(stratC.rawKurtosis).toBeLessThan(4.5);
    expect(stratC.maxDrawdown).toBeGreaterThan(stratB.maxDrawdown);

    // All equity curves strictly positive with matching histogram counts
    for (const s of [stratA, stratB, stratC]) {
      expect(s.equityCurve.length).toBe(37);
      expect(Math.min(...s.equityCurve)).toBeGreaterThan(0);
      const totalHist = s.histogram.reduce((acc, b) => acc + b.count, 0);
      expect(totalHist).toBe(36);
    }
  });
});
