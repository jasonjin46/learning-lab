import { describe, expect, it } from 'vitest';
import { priceBsmOption } from '../blackScholes';
import { analyzeMultiLegPortfolio } from '../multiLeg';
import {
  buildImpliedVolSmile,
  computeModelFreeVixApprox,
} from '../skewAndVix';
import { simulateDeltaHedging } from '../deltaHedging';
import { simulateTailStress } from '../tailStress';

function assertCleanNumber(val: number | null) {
  if (val === null) return;
  expect(Number.isNaN(val)).toBe(false);
  expect(Number.isFinite(val)).toBe(true);
  expect(Object.is(val, -0)).toBe(false);
}

describe('multiLeg.ts', () => {
  it('computes exact Bull Call Spread payoff, capped extrema, breakeven, T+0/midLife curves, and Greeks', () => {
    const kLow = 95;
    const kHigh = 105;
    const t = 30 / 365;
    const vol = 0.25;
    const r = 0.05;

    const cLow = priceBsmOption('call', {
      spot: 100,
      strike: kLow,
      timeYears: t,
      rate: r,
      vol,
    });
    const cHigh = priceBsmOption('call', {
      spot: 100,
      strike: kHigh,
      timeYears: t,
      rate: r,
      vol,
    });

    const res = analyzeMultiLegPortfolio({
      spot: 100,
      rate: r,
      legs: [
        { id: 'c1', type: 'call', side: 'long', strike: kLow, qty: 1, timeYears: t, vol },
        { id: 'c2', type: 'call', side: 'short', strike: kHigh, qty: 1, timeYears: t, vol },
      ],
    });

    const expectedDebit = cLow.price - cHigh.price;
    expect(res.netEntryCost).toBeCloseTo(expectedDebit, 10);
    expect(res.isUncappedProfit).toBe(false);
    expect(res.isUncappedLoss).toBe(false);
    expect(res.maxProfit).toBeCloseTo(kHigh - kLow - expectedDebit, 10);
    expect(res.maxLoss).toBeCloseTo(-expectedDebit, 10);
    expect(res.breakevens).toHaveLength(1);
    expect(res.breakevens[0]).toBeCloseTo(kLow + expectedDebit, 8);
    expect(res.netDelta).toBeCloseTo(cLow.delta - cHigh.delta, 10);
    expect(res.netGamma).toBeCloseTo(cLow.gamma - cHigh.gamma, 10);
    expect(res.netVega).toBeCloseTo(cLow.vega - cHigh.vega, 10);
    expect(res.netThetaPerDay).toBeCloseTo(cLow.thetaPerDay - cHigh.thetaPerDay, 10);
    expect(res.netRho).toBeCloseTo(cLow.rho - cHigh.rho, 10);
    expect(res.probOfProfit).toBeGreaterThan(0);
    expect(res.probOfProfit).toBeLessThan(1);

    // At current spot = 100, t0Pnl should be ~0
    const midIdx = res.spotGrid.findIndex((s) => Math.abs(s - 100) < 1e-6);
    if (midIdx >= 0) {
      expect(res.t0Pnl[midIdx]).toBeCloseTo(0, 8);
    }
  });

  it('detects analytical uncapped profit/loss independent of spotGrid viewport', () => {
    const longCall = analyzeMultiLegPortfolio({
      spot: 100,
      rate: 0.05,
      spotMin: 90,
      spotMax: 110,
      legs: [{ id: 'lc', type: 'call', side: 'long', strike: 120, qty: 1, timeYears: 0.25, vol: 0.25 }],
    });
    expect(longCall.isUncappedProfit).toBe(true);
    expect(longCall.maxProfit).toBeNull();
    expect(longCall.isUncappedLoss).toBe(false);
    expect(longCall.maxLoss).toBeLessThan(0);

    const shortCall = analyzeMultiLegPortfolio({
      spot: 100,
      rate: 0.05,
      spotMin: 90,
      spotMax: 110,
      legs: [{ id: 'sc', type: 'call', side: 'short', strike: 120, qty: 2, timeYears: 0.25, vol: 0.25 }],
    });
    expect(shortCall.isUncappedProfit).toBe(false);
    expect(shortCall.maxProfit).toBeGreaterThan(0);
    expect(shortCall.isUncappedLoss).toBe(true);
    expect(shortCall.maxLoss).toBeNull();

    // Ratio backspread (+2 Call 110, -1 Call 100) has netCallQty = +1 -> uncapped profit, capped loss at K=110
    const backspread = analyzeMultiLegPortfolio({
      spot: 100,
      rate: 0.05,
      spotMin: 80,
      spotMax: 105,
      legs: [
        { id: 'sc', type: 'call', side: 'short', strike: 100, qty: 1, timeYears: 0.25, vol: 0.25 },
        { id: 'lc', type: 'call', side: 'long', strike: 110, qty: 2, timeYears: 0.25, vol: 0.25 },
      ],
    });
    expect(backspread.isUncappedProfit).toBe(true);
    expect(backspread.maxProfit).toBeNull();
    expect(backspread.isUncappedLoss).toBe(false);
    // Max loss happens at K=110 (outside viewport [80, 105]!), analytical vertex check must find it
    expect(backspread.maxLoss).toBeCloseTo(-10 - backspread.netEntryCost, 10);
  });

  it('models 4-leg Iron Condor with capped wings, positive theta, 2 breakevens, and high PoP', () => {
    const t = 30 / 365;
    const condor = analyzeMultiLegPortfolio({
      spot: 100,
      rate: 0.05,
      legs: [
        { id: 'p-long', type: 'put', side: 'long', strike: 88, qty: 1, timeYears: t, vol: 0.25 },
        { id: 'p-short', type: 'put', side: 'short', strike: 94, qty: 1, timeYears: t, vol: 0.25 },
        { id: 'c-short', type: 'call', side: 'short', strike: 106, qty: 1, timeYears: t, vol: 0.25 },
        { id: 'c-long', type: 'call', side: 'long', strike: 112, qty: 1, timeYears: t, vol: 0.25 },
      ],
    });

    expect(condor.isUncappedProfit).toBe(false);
    expect(condor.isUncappedLoss).toBe(false);
    expect(condor.netEntryCost).toBeLessThan(0); // Net credit
    expect(condor.maxProfit).toBeCloseTo(-condor.netEntryCost, 10);
    expect(condor.maxLoss).toBeCloseTo(-(6 - -condor.netEntryCost), 10);
    expect(condor.breakevens).toHaveLength(2);
    expect(condor.breakevens[0]).toBeGreaterThan(88);
    expect(condor.breakevens[0]).toBeLessThan(94);
    expect(condor.breakevens[1]).toBeGreaterThan(106);
    expect(condor.breakevens[1]).toBeLessThan(112);
    expect(condor.netThetaPerDay).toBeGreaterThan(0);
    expect(Math.abs(condor.netDelta)).toBeLessThan(0.1);
    expect(condor.probOfProfit).toBeGreaterThan(0.62);
    assertCleanNumber(condor.maxProfit);
    assertCleanNumber(condor.maxLoss);
  });

  it('handles empty legs cleanly without NaN/Infinity/-0', () => {
    const empty = analyzeMultiLegPortfolio({ spot: 100, rate: 0.05, legs: [] });
    expect(empty.maxProfit).toBe(0);
    expect(empty.maxLoss).toBe(0);
    expect(empty.probOfProfit).toBe(0);
    empty.expirationPnl.forEach(assertCleanNumber);
  });
});

describe('skewAndVix.ts', () => {
  it('recovers flat BSM benchmark when skew/curvature/tail are zero and bends Put Skew under crash tail fear', () => {
    const strikes = [75, 80, 85, 90, 95, 100, 105, 110, 115, 120, 125];
    const flat = buildImpliedVolSmile({
      spot: 100,
      atmVol: 0.2,
      skewSlope: 0,
      smileCurvature: 0,
      crashTailIntensity: 0,
      strikes,
      timeYears: 30 / 365,
      rate: 0.05,
    });

    for (const pt of flat.points) {
      expect(pt.marketVol).toBeCloseTo(0.2, 12);
      expect(pt.putPriceDiff).toBeCloseTo(0, 12);
    }
    expect(Math.abs(flat.putSkew25d)).toBeLessThan(1e-12);

    const skewed = buildImpliedVolSmile({
      spot: 100,
      atmVol: 0.18,
      skewSlope: 0.4,
      smileCurvature: 0.25,
      crashTailIntensity: 1.2,
      strikes,
      timeYears: 30 / 365,
      rate: 0.05,
    });

    const p80 = skewed.points.find((p) => p.strike === 80)!;
    const p100 = skewed.points.find((p) => p.strike === 100)!;
    expect(p100.marketVol).toBeCloseTo(0.18, 12);
    expect(p80.marketVol).toBeGreaterThan(p100.marketVol + 0.15);
    expect(p80.marketPutPrice).toBeGreaterThan(p80.flatPutPrice);
    expect(skewed.putSkew25d).toBeGreaterThanOrEqual(0.1);
  });

  it('computes Cboe VIX formula accurately on flat-20% BSM chain and demonstrates 1/K^2 OTM Put dominance under skew', () => {
    const spot = 100;
    const rate = 0.05;
    const timeYears = 30 / 365;
    const strikes: number[] = [];
    for (let k = 60; k <= 150; k += 2.5) {
      strikes.push(k);
    }

    const callPrices = strikes.map(
      (strike) => priceBsmOption('call', { spot, strike, timeYears, rate, vol: 0.2 }).price,
    );
    const putPrices = strikes.map(
      (strike) => priceBsmOption('put', { spot, strike, timeYears, rate, vol: 0.2 }).price,
    );

    const vixFlat = computeModelFreeVixApprox({
      spot,
      rate,
      timeYears,
      strikes,
      callPrices,
      putPrices,
    });

    // MASTER_KNOWLEDGE_BASE §11.2 Vector Group D benchmark:
    expect(vixFlat.forward).toBeCloseTo(100.411804, 4);
    expect(vixFlat.k0).toBe(100);
    expect(vixFlat.vixIndex).toBeCloseTo(20.3167, 2);

    // Skewed crash smile pushes VIX above 30 and increases OTM put weight share via 1/K^2
    const smile = buildImpliedVolSmile({
      spot,
      atmVol: 0.18,
      skewSlope: 0.45,
      smileCurvature: 0.3,
      crashTailIntensity: 1.5,
      strikes,
      timeYears,
      rate,
    });
    const vixSkew = computeModelFreeVixApprox({
      spot,
      rate,
      timeYears,
      strikes: smile.points.map((p) => p.strike),
      callPrices: smile.points.map((p) => p.marketCallPrice),
      putPrices: smile.points.map((p) => p.marketPutPrice),
    });
    expect(vixSkew.vixIndex).toBeGreaterThanOrEqual(30);
    expect(vixSkew.totalPutWeightPct).toBeGreaterThan(vixFlat.totalPutWeightPct);
    expect(vixSkew.totalPutWeightPct).toBeGreaterThan(60);
  });
});

describe('deltaHedging.ts', () => {
  it('captures positive Gamma scalping PnL when RV > IV in choppy-high-rv and beats unhedged', () => {
    const sim = simulateDeltaHedging({
      spot0: 100,
      strike: 100,
      timeYears: 30 / 365,
      rate: 0.05,
      impliedVol: 0.2,
      realizedVol: 0.4,
      scenario: 'choppy-high-rv',
      rebalanceMode: 'every-step',
      feeBps: 5,
      optionSide: 'long',
      optionType: 'call',
      steps: 30,
    });

    expect(sim.realizedVolActual).toBeCloseTo(0.4, 2);
    expect(sim.rebalanceCount).toBe(30);
    expect(sim.theoreticalVarPnl).toBeGreaterThan(0);
    expect(sim.hedgedPnl).toBeGreaterThan(0);
    expect(sim.hedgedPnl).toBeGreaterThan(sim.unhedgedPnl);
    expect(sim.dermanKamalStdErr).toBeGreaterThan(0);
    sim.steps.forEach((s) => {
      assertCleanNumber(s.cumulativeHedgedPnl);
      assertCleanNumber(s.cumulativeUnhedgedPnl);
    });
  });

  it('reduces turnover via delta-band and confirms fees erode excessive rebalancing', () => {
    const common = {
      spot0: 100,
      strike: 100,
      timeYears: 30 / 365,
      rate: 0.05,
      impliedVol: 0.2,
      realizedVol: 0.4,
      scenario: 'choppy-high-rv' as const,
      feeBps: 50,
      optionSide: 'long' as const,
      optionType: 'call' as const,
      steps: 30,
    };

    const everyStep = simulateDeltaHedging({ ...common, rebalanceMode: 'every-step' });
    const band = simulateDeltaHedging({ ...common, rebalanceMode: 'delta-band', deltaBand: 0.15 });
    const unhedged = simulateDeltaHedging({ ...common, rebalanceMode: 'unhedged' });

    expect(band.rebalanceCount).toBeLessThan(everyStep.rebalanceCount);
    expect(band.totalFees).toBeLessThan(everyStep.totalFees);
    expect(unhedged.rebalanceCount).toBe(0);
    expect(unhedged.totalFees).toBe(0);
  });

  it('models calm-low-rv, crash-gap, and steady-trend cleanly for long and short options', () => {
    const calmShort = simulateDeltaHedging({
      spot0: 100,
      strike: 100,
      timeYears: 30 / 365,
      rate: 0.05,
      impliedVol: 0.28,
      realizedVol: 0.1,
      scenario: 'calm-low-rv',
      rebalanceMode: 'every-step',
      feeBps: 2,
      optionSide: 'short',
      optionType: 'put',
      steps: 30,
    });
    expect(calmShort.hedgedPnl).toBeGreaterThan(0);
    expect(calmShort.theoreticalVarPnl).toBeGreaterThan(0);

    const crash = simulateDeltaHedging({
      spot0: 100,
      strike: 100,
      timeYears: 30 / 365,
      rate: 0.05,
      impliedVol: 0.2,
      realizedVol: 0.25,
      scenario: 'crash-gap',
      rebalanceMode: 'every-3-steps',
      feeBps: 5,
      optionSide: 'short',
      optionType: 'put',
      steps: 30,
    });
    expect(crash.hedgedPnl).toBeLessThan(0);

    const trend = simulateDeltaHedging({
      spot0: 100,
      strike: 100,
      timeYears: 30 / 365,
      rate: 0.05,
      impliedVol: 0.2,
      realizedVol: 0.15,
      scenario: 'steady-trend',
      rebalanceMode: 'every-step',
      feeBps: 2,
      optionSide: 'long',
      optionType: 'call',
      steps: 30,
    });
    expect(trend.unhedgedPnl).toBeGreaterThan(trend.hedgedPnl);
  });
});

describe('tailStress.ts', () => {
  it('liquidates over-leveraged naked short put in 2020-covid-crash while defined-risk spread survives', () => {
    const naked = simulateTailStress({
      accountEquity: 10000,
      spot0: 100,
      strike: 95,
      timeYears: 30 / 365,
      rate: 0.05,
      iv0: 0.22,
      strategy: 'naked-short-put',
      contracts: 250,
      shockScenario: '2020-covid-crash',
      marginMode: 'linear-usd',
      spreadWidthPct: 0.1,
    });

    expect(naked.liquidated).toBe(true);
    expect(naked.equityLossPct).toBeGreaterThan(30);
    expect(naked.usdEquivalentEndingEquity).toBe(naked.endingEquity);
    expect(naked.usdEquivalentLossPct).toBe(naked.equityLossPct);

    // Comparison defined-risk spread with same 250 contracts survives cleanly
    const spread = simulateTailStress({
      accountEquity: 10000,
      spot0: 100,
      strike: 95,
      timeYears: 30 / 365,
      rate: 0.05,
      iv0: 0.22,
      strategy: 'bull-put-spread',
      contracts: 250,
      shockScenario: '2020-covid-crash',
      marginMode: 'linear-usd',
      spreadWidthPct: 0.1,
    });

    expect(spread.liquidated).toBe(false);
    expect(spread.equityLossPct).toBeLessThanOrEqual(30);
    expect(spread.maxTheoreticalLoss).not.toBeNull();
    expect(spread.marginRequirement).toBeLessThanOrEqual(spread.maxTheoreticalLoss! + 1e-9);
  });

  it('enforces inverse-coin denomination (0 contracts -> 0% coin loss + 50% USD loss) and uncapped coin spiral', () => {
    const zeroPos = simulateTailStress({
      accountEquity: 2,
      spot0: 50000,
      strike: 45000,
      timeYears: 30 / 365,
      rate: 0.05,
      iv0: 0.6,
      strategy: 'naked-short-put',
      contracts: 0,
      shockScenario: 'crypto-inverse-crash',
      marginMode: 'inverse-coin',
    });

    expect(zeroPos.endingEquity).toBe(2);
    expect(zeroPos.equityLossPct).toBe(0);
    expect(zeroPos.peakDrawdownPct).toBe(0);
    expect(zeroPos.liquidated).toBe(false);
    expect(zeroPos.usdEquivalentEndingEquity).toBeCloseTo(2 * 25000, 6);
    expect(zeroPos.usdEquivalentLossPct).toBeCloseTo(50, 6);
    assertCleanNumber(zeroPos.minMarginRatio);

    const nakedInverse = simulateTailStress({
      accountEquity: 2,
      spot0: 50000,
      strike: 45000,
      timeYears: 30 / 365,
      rate: 0.05,
      iv0: 0.6,
      strategy: 'naked-short-put',
      contracts: 1.5,
      shockScenario: 'crypto-inverse-crash',
      marginMode: 'inverse-coin',
    });

    expect(nakedInverse.liquidated).toBe(true);
    expect(nakedInverse.endingEquity).toBeGreaterThan(0);
    expect(nakedInverse.maxTheoreticalLoss).toBeNull();
    expect(nakedInverse.usdEquivalentLossPct).toBeGreaterThan(nakedInverse.equityLossPct);

    // Inverse defined-risk spread: USD max loss is finite, but coin-denominated max loss is null (unbounded as S -> 0)
    const spreadInverse = simulateTailStress({
      accountEquity: 2,
      spot0: 50000,
      strike: 45000,
      timeYears: 30 / 365,
      rate: 0.05,
      iv0: 0.6,
      strategy: 'bull-put-spread',
      contracts: 1,
      shockScenario: 'crypto-inverse-crash',
      marginMode: 'inverse-coin',
      spreadWidthPct: 0.1,
    });
    expect(spreadInverse.maxTheoreticalLoss).toBeNull();
    expect(spreadInverse.usdMaxTheoreticalLoss).not.toBeNull();
    expect(spreadInverse.usdMaxTheoreticalLoss).toBeGreaterThan(0);
    expect(spreadInverse.usdMaxTheoreticalLoss).toBeLessThan(5000);
  });

  it('handles 1998-ltcm and 2018-volmageddon straddle IV spikes cleanly', () => {
    const volmageddon = simulateTailStress({
      accountEquity: 10000,
      spot0: 100,
      strike: 100,
      timeYears: 30 / 365,
      rate: 0.05,
      iv0: 0.15,
      strategy: 'naked-short-straddle',
      contracts: 350,
      shockScenario: '2018-volmageddon',
      marginMode: 'linear-usd',
    });
    expect(volmageddon.maxTheoreticalLoss).toBeNull();
    expect(volmageddon.liquidated).toBe(true);
    expect(volmageddon.definedRiskComparison.maxTheoreticalLoss).not.toBeNull();
  });
});
