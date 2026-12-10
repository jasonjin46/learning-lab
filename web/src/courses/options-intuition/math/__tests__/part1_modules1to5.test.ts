import { describe, expect, it } from 'vitest';
import { normalCdf, normalInvCdf, normalPdf } from '../normalDist';
import {
  type BsmParams,
  computePutCallParity,
  getEuropeanPriceBounds,
  priceBsmOption,
} from '../blackScholes';
import { solveImpliedVolatility } from '../impliedVol';
import { priceBinomialCRR } from '../binomialTree';
import { analyzeParityArbitrage, analyzeSingleLegPayoff } from '../payoffAndParity';

function assertNoNegativeZero(val: number) {
  expect(Number.isNaN(val)).toBe(false);
  expect(Number.isFinite(val)).toBe(true);
  expect(Object.is(val, -0)).toBe(false);
}

describe('normalDist.ts', () => {
  it('computes normalPdf accurately and symmetrically', () => {
    expect(normalPdf(0)).toBeCloseTo(0.3989422804014327, 12);
    for (const x of [0.25, 1, 2.5, 5, 10]) {
      expect(normalPdf(x)).toBeCloseTo(normalPdf(-x), 15);
    }
    expect(normalPdf(Infinity)).toBe(0);
    expect(normalPdf(-Infinity)).toBe(0);
    assertNoNegativeZero(normalPdf(100));
  });

  it('computes normalCdf with < 1e-10 precision, exact endpoints, and symmetry', () => {
    expect(normalCdf(0)).toBe(0.5);
    expect(normalCdf(-Infinity)).toBe(0);
    expect(normalCdf(Infinity)).toBe(1);
    expect(Math.abs(normalCdf(1) - 0.8413447460685429)).toBeLessThan(1e-10);
    expect(Math.abs(normalCdf(-1.959963984540054) - 0.025)).toBeLessThan(1e-10);
    expect(Math.abs(normalCdf(2.5758293035489004) - 0.995)).toBeLessThan(1e-10);

    for (const x of [0.01, 0.5, 1, 2, 3.5, 5, 8]) {
      expect(Math.abs(normalCdf(x) + normalCdf(-x) - 1)).toBeLessThan(1e-12);
    }
  });

  it('computes normalInvCdf round-trip cleanly without NaN/Infinity/-0', () => {
    expect(normalInvCdf(0.5)).toBe(0);
    expect(Math.abs(normalInvCdf(0.025) - -1.959963984540054)).toBeLessThan(1e-10);

    for (let x = -6; x <= 6; x += 0.5) {
      const roundTrip = normalInvCdf(normalCdf(x));
      expect(Math.abs(roundTrip - x)).toBeLessThan(1e-8);
      assertNoNegativeZero(roundTrip);
    }

    assertNoNegativeZero(normalInvCdf(0));
    assertNoNegativeZero(normalInvCdf(1));
    assertNoNegativeZero(normalInvCdf(1e-16));
  });
});

describe('blackScholes.ts', () => {
  it('matches Textbook Benchmark B1 (S=42, K=40, T=0.5, r=0.10, vol=0.20) to >= 6 decimals', () => {
    const params: BsmParams = {
      spot: 42,
      strike: 40,
      timeYears: 0.5,
      rate: 0.1,
      vol: 0.2,
    };
    const call = priceBsmOption('call', params);
    const put = priceBsmOption('put', params);

    expect(call.d1).toBeCloseTo(0.7692626281, 6);
    expect(call.d2).toBeCloseTo(0.6278412719, 6);
    expect(call.price).toBeCloseTo(4.7594223929, 6);
    expect(put.price).toBeCloseTo(0.8085993729, 6);

    expect(call.delta).toBeCloseTo(0.7791312909, 6);
    expect(put.delta).toBeCloseTo(-0.2208687091, 6);
    expect(call.gamma).toBeCloseTo(0.0499626704, 6);
    expect(put.gamma).toBeCloseTo(0.0499626704, 6);

    expect(call.vegaAnnual).toBeCloseTo(8.8134150596, 6);
    expect(call.vega).toBeCloseTo(0.0881341506, 6);
    expect(put.vega).toBeCloseTo(call.vega, 10);

    expect(call.thetaAnnual).toBeCloseTo(-4.5590921946, 6);
    expect(call.thetaPerDay).toBeCloseTo(-0.0124906635, 6);
    expect(put.thetaAnnual).toBeCloseTo(-0.7541744966, 6);
    expect(put.thetaPerDay).toBeCloseTo(-0.0020662315, 6);

    expect(call.rho).toBeCloseTo(0.1398204591, 6);
    expect(put.rho).toBeCloseTo(-0.0504254258, 6);
    expect(call.vanna).toBeCloseTo(-0.9316006786, 6);
    expect(put.vanna).toBeCloseTo(-0.9316006786, 6);
    expect(call.volga).toBeCloseTo(21.283288061, 6);
    expect(put.volga).toBeCloseTo(21.283288061, 6);
  });

  it('matches Derman-Kamal 1998 Benchmark B2 (S=100, K=100, T=1/12, r=0.05, vol=0.20)', () => {
    const params: BsmParams = {
      spot: 100,
      strike: 100,
      timeYears: 1 / 12,
      rate: 0.05,
      vol: 0.2,
    };
    const call = priceBsmOption('call', params);
    const put = priceBsmOption('put', params);

    expect(call.d1).toBeCloseTo(0.1010362971, 6);
    expect(call.d2).toBeCloseTo(0.0433012702, 6);
    expect(call.price).toBeCloseTo(2.512067086, 6);
    expect(put.price).toBeCloseTo(2.0962672706, 6);
    expect(call.vegaAnnual).toBeCloseTo(11.45783942, 6);
    expect(call.vega).toBeCloseTo(0.1145783942, 6);
    expect(call.gamma).toBeCloseTo(0.0687470365, 6);
  });

  it('matches Dividend Benchmark B3 (S=100, K=100, T=1, r=0.05, q=0.03, vol=0.25)', () => {
    const params: BsmParams = {
      spot: 100,
      strike: 100,
      timeYears: 1.0,
      rate: 0.05,
      divYield: 0.03,
      vol: 0.25,
    };
    const call = priceBsmOption('call', params);
    const put = priceBsmOption('put', params);

    expect(call.d1).toBeCloseTo(0.205, 8);
    expect(call.d2).toBeCloseTo(-0.045, 8);
    expect(call.price).toBeCloseTo(10.5492849343, 6);
    expect(put.price).toBeCloseTo(8.6276740296, 6);
    expect(call.delta).toBeCloseTo(0.5640364697, 6);
    expect(put.delta).toBeCloseTo(-0.4064090639, 6);
    expect(call.delta - put.delta).toBeCloseTo(Math.exp(-0.03), 10);
    expect(call.vanna).toBeCloseTo(0.0682382882, 6);
    expect(call.volga).toBeCloseTo(-1.3988849078, 6);
  });

  it('verifies ALL Greeks against central finite differences across ITM/ATM/OTM', () => {
    const cases: BsmParams[] = [
      { spot: 85, strike: 100, timeYears: 0.4, rate: 0.04, vol: 0.3, divYield: 0.01 },
      { spot: 100, strike: 100, timeYears: 0.75, rate: 0.06, vol: 0.22, divYield: 0 },
      { spot: 120, strike: 100, timeYears: 0.25, rate: 0.03, vol: 0.35, divYield: 0.02 },
    ];

    for (const p of cases) {
      for (const type of ['call', 'put'] as const) {
        const res = priceBsmOption(type, p);

        const hS = p.spot * 1e-4;
        const pUpS = priceBsmOption(type, { ...p, spot: p.spot + hS });
        const pDnS = priceBsmOption(type, { ...p, spot: p.spot - hS });
        const fdDelta = (pUpS.price - pDnS.price) / (2 * hS);
        const fdGamma = (pUpS.price - 2 * res.price + pDnS.price) / (hS * hS);

        const hV = 1e-4;
        const pUpV = priceBsmOption(type, { ...p, vol: p.vol + hV });
        const pDnV = priceBsmOption(type, { ...p, vol: p.vol - hV });
        const fdVega = (pUpV.price - pDnV.price) / (2 * hV);
        const fdVolga = (pUpV.price - 2 * res.price + pDnV.price) / (hV * hV);
        const fdVanna = (pUpV.delta - pDnV.delta) / (2 * hV);

        const hT = 1e-5;
        const pCloser = priceBsmOption(type, { ...p, timeYears: p.timeYears - hT });
        const pFurther = priceBsmOption(type, { ...p, timeYears: p.timeYears + hT });
        const fdTheta = (pCloser.price - pFurther.price) / (2 * hT);

        const hR = 1e-5;
        const pUpR = priceBsmOption(type, { ...p, rate: p.rate + hR });
        const pDnR = priceBsmOption(type, { ...p, rate: p.rate - hR });
        const fdRho = (pUpR.price - pDnR.price) / (2 * hR);

        expect(Math.abs(res.delta - fdDelta)).toBeLessThan(1e-5);
        expect(Math.abs(res.gamma - fdGamma)).toBeLessThan(1e-5);
        expect(Math.abs(res.vegaAnnual - fdVega)).toBeLessThan(1e-4);
        expect(Math.abs(res.thetaAnnual - fdTheta)).toBeLessThan(1e-4);
        expect(Math.abs(res.rhoAnnual - fdRho)).toBeLessThan(1e-4);
        expect(Math.abs(res.vanna - fdVanna)).toBeLessThan(1e-4);
        expect(Math.abs(res.volga - fdVolga)).toBeLessThan(1e-3);
      }
    }
  });

  it('satisfies Put-Call Parity < 1e-11 across broad parameter grid', () => {
    const spots = [50, 100, 150];
    const strikes = [60, 100, 140];
    const times = [0, 1 / 365, 0.25, 2.0];
    const rates = [-0.01, 0, 0.05, 0.12];
    const divs = [0, 0.04];
    const vols = [0, 0.05, 0.25, 1.5];

    for (const spot of spots) {
      for (const strike of strikes) {
        for (const timeYears of times) {
          for (const rate of rates) {
            for (const divYield of divs) {
              for (const vol of vols) {
                const parity = computePutCallParity({
                  spot,
                  strike,
                  timeYears,
                  rate,
                  divYield,
                  vol,
                });
                expect(parity.discrepancy).toBeLessThan(1e-11);
              }
            }
          }
        }
      }
    }
  });

  it('handles degenerate T<=1e-9, vol<=1e-8, deep ITM negative put timeValue, and European bounds cleanly', () => {
    // Expired ITM call
    const expItmCall = priceBsmOption('call', {
      spot: 110,
      strike: 100,
      timeYears: 0,
      rate: 0.05,
      vol: 0.2,
    });
    expect(expItmCall.price).toBe(10);
    expect(expItmCall.delta).toBe(1);
    expect(expItmCall.probItmRiskNeutral).toBe(1);

    // Expired OTM call
    const expOtmCall = priceBsmOption('call', {
      spot: 90,
      strike: 100,
      timeYears: 0,
      rate: 0.05,
      vol: 0.2,
    });
    expect(expOtmCall.price).toBe(0);
    expect(expOtmCall.delta).toBe(0);
    expect(expOtmCall.probItmRiskNeutral).toBe(0);

    // Expired ATM put
    const expAtmPut = priceBsmOption('put', {
      spot: 100,
      strike: 100,
      timeYears: 1e-12,
      rate: 0.05,
      vol: 0.2,
    });
    expect(expAtmPut.delta).toBe(-0.5);
    expect(expAtmPut.probItmRiskNeutral).toBe(0.5);

    // Zero vol forward ITM put & OTM call
    const zeroVolPut = priceBsmOption('put', {
      spot: 60,
      strike: 100,
      timeYears: 1.0,
      rate: 0.08,
      vol: 0,
    });
    expect(zeroVolPut.probItmRiskNeutral).toBe(1);
    expect(zeroVolPut.delta).toBe(-1);
    // Deep ITM European Put with r > 0 has negative timeValue vs spot intrinsic
    expect(zeroVolPut.timeValue).toBeLessThan(0);

    const zeroVolOtmCall = priceBsmOption('call', {
      spot: 60,
      strike: 100,
      timeYears: 1.0,
      rate: 0.05,
      vol: 1e-10,
    });
    expect(zeroVolOtmCall.probItmRiskNeutral).toBe(0);
    expect(zeroVolOtmCall.delta).toBe(0);

    // Bounds check
    const bounds = getEuropeanPriceBounds('put', {
      spot: 60,
      strike: 100,
      timeYears: 1.0,
      rate: 0.05,
      divYield: 0.02,
    });
    expect(bounds.lower).toBeCloseTo(100 * Math.exp(-0.05) - 60 * Math.exp(-0.02), 12);
    expect(bounds.upper).toBeCloseTo(100 * Math.exp(-0.05), 12);

    // Deep OTM |d1| > 40 safety
    const extreme = priceBsmOption('call', {
      spot: 1,
      strike: 1000,
      timeYears: 0.01,
      rate: 0.05,
      vol: 0.05,
    });
    assertNoNegativeZero(extreme.price);
    assertNoNegativeZero(extreme.vanna);
    assertNoNegativeZero(extreme.volga);
  });
});

describe('impliedVol.ts', () => {
  it('round-trips BSM prices within < 1e-6 across vols [0.05, 2.5] and moneyness [0.5, 1.8]', () => {
    const spot = 100;
    const vols = [0.05, 0.2, 0.65, 1.5, 2.5];
    const strikes = [50, 80, 100, 130, 180];

    for (const type of ['call', 'put'] as const) {
      for (const strike of strikes) {
        for (const vol of vols) {
          const base = { spot, strike, timeYears: 0.5, rate: 0.04, divYield: 0.01 };
          const bsm = priceBsmOption(type, { ...base, vol });
          const { lower } = getEuropeanPriceBounds(type, base);
          const res = solveImpliedVolatility(type, bsm.price, base);
          expect(res.status).toBe('converged');
          expect(res.iv).not.toBeNull();
          if (bsm.price - lower > 1e-10) {
            expect(Math.abs((res.iv as number) - vol)).toBeLessThan(1e-6);
          } else {
            // 20-sigma deep ITM/OTM has zero float64 time value above lowerBound -> iv: 0
            expect(res.iv).toBe(0);
          }
          expect(res.residual).toBeLessThan(1e-8);
        }
      }
    }

    // Also test full [0.5, 1.8] moneyness with T=1.0 and vol in [0.15, 2.5] where all points have non-zero vega
    for (const type of ['call', 'put'] as const) {
      for (const strike of [50, 75, 100, 135, 180]) {
        for (const vol of [0.15, 0.35, 1.0, 2.5]) {
          const base = { spot, strike, timeYears: 1.0, rate: 0.04, divYield: 0.01 };
          const price = priceBsmOption(type, { ...base, vol }).price;
          const res = solveImpliedVolatility(type, price, base);
          expect(res.status).toBe('converged');
          expect(Math.abs((res.iv as number) - vol)).toBeLessThan(1e-6);
        }
      }
    }
  });

  it('recovers short-DTE high-vol options cleanly up to default maxVol=20.0', () => {
    const base = { spot: 100, strike: 105, timeYears: 1 / 365, rate: 0.05 };
    const trueVol = 5.5;
    const price = priceBsmOption('call', { ...base, vol: trueVol }).price;
    const res = solveImpliedVolatility('call', price, base);
    expect(res.status).toBe('converged');
    expect(Math.abs((res.iv as number) - trueVol)).toBeLessThan(1e-6);
  });

  it('handles lowerBound (iv=0), below_intrinsic, above_upper_bound, above_max_vol, expired, invalid_input', () => {
    const base = { spot: 100, strike: 90, timeYears: 0.5, rate: 0.05, divYield: 0 };
    const { lower, upper } = getEuropeanPriceBounds('call', base);

    const atLower = solveImpliedVolatility('call', lower, base);
    expect(atLower.status).toBe('converged');
    expect(atLower.iv).toBe(0);

    const below = solveImpliedVolatility('call', lower - 0.05, base);
    expect(below.status).toBe('below_intrinsic');
    expect(below.iv).toBeNull();

    const aboveUpper = solveImpliedVolatility('call', upper, base);
    expect(aboveUpper.status).toBe('above_upper_bound');
    expect(aboveUpper.iv).toBeNull();

    // True vol 0.80, but maxVol capped at 0.40 -> must return above_max_vol, never clamped converged
    const highPrice = priceBsmOption('call', { ...base, vol: 0.8 }).price;
    const capped = solveImpliedVolatility('call', highPrice, base, { maxVol: 0.4 });
    expect(capped.status).toBe('above_max_vol');
    expect(capped.iv).toBeNull();

    // Default maxVol = 20.0 overflow test
    const ultraHighPrice = upper - 1e-6;
    const overMax = solveImpliedVolatility('call', ultraHighPrice, {
      spot: 100,
      strike: 100,
      timeYears: 0.01,
      rate: 0.05,
    });
    expect(overMax.status).toBe('above_max_vol');
    expect(overMax.iv).toBeNull();

    const expired = solveImpliedVolatility('put', 5, { ...base, timeYears: 0 });
    expect(expired.status).toBe('expired');
    expect(expired.iv).toBeNull();

    const invalid = solveImpliedVolatility('call', Number.NaN, base);
    expect(invalid.status).toBe('invalid_input');
    expect(invalid.iv).toBeNull();
  });
});

describe('binomialTree.ts', () => {
  it('matches CRR (1979) Table 1 single-step replicating portfolio benchmark exactly', () => {
    const res = priceBinomialCRR('call', {
      spot: 50,
      strike: 50,
      timeYears: 1,
      rate: Math.log(1.25),
      vol: Math.log(2),
      steps: 1,
      style: 'european',
    });

    expect(res.u).toBeCloseTo(2, 12);
    expect(res.d).toBeCloseTo(0.5, 12);
    expect(res.pRiskNeutral).toBeCloseTo(0.5, 12);
    expect(res.arbitrageFree).toBe(true);
    expect(res.europeanPrice).toBeCloseTo(20.0, 12);
    expect(res.nodes?.[0]?.[0]?.deltaHedge).toBeCloseTo(2 / 3, 12);
    expect(res.nodes?.[0]?.[0]?.cashBond).toBeCloseTo(-40 / 3, 12);
  });

  it('verifies replicating portfolio identity at every non-terminal node', () => {
    const r = 0.06;
    const T = 0.8;
    const steps = 4;
    const dt = T / steps;
    const res = priceBinomialCRR('put', {
      spot: 100,
      strike: 105,
      timeYears: T,
      rate: r,
      vol: 0.28,
      steps,
      style: 'european',
    });

    expect(res.nodes).toBeDefined();
    const nodes = res.nodes!;
    for (let i = 0; i < steps; i += 1) {
      for (let j = 0; j <= i; j += 1) {
        const node = nodes[i][j];
        const up = nodes[i + 1][j + 1];
        const dn = nodes[i + 1][j];
        const delta = node.deltaHedge!;
        const bond = node.cashBond!;

        expect(delta * up.spot + Math.exp(r * dt) * bond).toBeCloseTo(up.optionValue, 11);
        expect(delta * dn.spot + Math.exp(r * dt) * bond).toBeCloseTo(dn.optionValue, 11);
        expect(delta * node.spot + bond).toBeCloseTo(node.continuationValue, 11);
      }
    }
  });

  it('matches CRR (1979) Table 2 convergence to BSM', () => {
    const base = {
      spot: 40,
      strike: 40,
      timeYears: 7 / 12,
      rate: Math.log(1.05),
      vol: 0.4,
      style: 'european' as const,
    };

    const r5 = priceBinomialCRR('call', { ...base, steps: 5 });
    const r20 = priceBinomialCRR('call', { ...base, steps: 20 });
    const r50 = priceBinomialCRR('call', { ...base, steps: 50 });
    const r150 = priceBinomialCRR('call', { ...base, steps: 150 });
    const r400 = priceBinomialCRR('call', { ...base, steps: 400 });

    expect(r5.europeanPrice).toBeCloseTo(5.606637, 5);
    expect(r20.europeanPrice).toBeCloseTo(5.310226, 5);
    expect(r50.europeanPrice).toBeCloseTo(5.345947, 5);
    expect(r150.europeanPrice).toBeCloseTo(5.361918, 5);
    expect(r400.europeanPrice).toBeCloseTo(5.36692, 5);
    expect(r400.bsmReferencePrice).toBeCloseTo(5.369924, 5);
    expect(r400.convergenceError).toBeLessThan(0.005);
    expect(r400.nodes).toBeUndefined();
  });

  it('prices American Put > European Put when r > 0 and handles steps up to 500', () => {
    const res = priceBinomialCRR('put', {
      spot: 100,
      strike: 100,
      timeYears: 1.0,
      rate: 0.05,
      divYield: 0,
      vol: 0.2,
      steps: 200,
      style: 'american',
    });

    expect(res.europeanPrice).toBeCloseTo(5.563534, 5);
    expect(res.americanPrice).toBeCloseTo(6.086383, 5);
    expect(res.earlyExercisePremium).toBeCloseTo(0.522849, 5);
    expect(res.earlyExercisePremium).toBeGreaterThan(0);
    expect(res.earlyExerciseCount).toBe(8986);

    // Zero-dividend American Call has zero early exercise premium
    const amerCall = priceBinomialCRR('call', {
      spot: 100,
      strike: 100,
      timeYears: 1.0,
      rate: 0.05,
      divYield: 0,
      vol: 0.2,
      steps: 500,
      style: 'american',
    });
    expect(amerCall.earlyExercisePremium).toBe(0);
    expect(amerCall.earlyExerciseCount).toBe(0);
    expect(amerCall.convergenceError).toBeLessThan(0.005);
  });
});

describe('payoffAndParity.ts', () => {
  it('computes 4-quadrant single-leg payoffs, capped/uncapped bounds, and PoP correctly', () => {
    const base = {
      strike: 100,
      spot: 100,
      premium: 5,
      vol: 0.2,
      timeYears: 0.25,
      rate: 0.05,
    };

    const lc = analyzeSingleLegPayoff({ ...base, type: 'call', side: 'long' });
    expect(lc.breakeven).toBe(105);
    expect(lc.isUncappedProfit).toBe(true);
    expect(lc.maxProfit).toBeNull();
    expect(lc.isUncappedLoss).toBe(false);
    expect(lc.maxLoss).toBe(-5);
    expect(lc.probOfProfit).toBeLessThan(0.5);

    const sc = analyzeSingleLegPayoff({ ...base, type: 'call', side: 'short' });
    expect(sc.breakeven).toBe(105);
    expect(sc.isUncappedProfit).toBe(false);
    expect(sc.maxProfit).toBe(5);
    expect(sc.isUncappedLoss).toBe(true);
    expect(sc.maxLoss).toBeNull();
    expect(sc.probOfProfit + lc.probOfProfit).toBeCloseTo(1, 12);

    const lp = analyzeSingleLegPayoff({ ...base, type: 'put', side: 'long' });
    expect(lp.breakeven).toBe(95);
    expect(lp.isUncappedProfit).toBe(false);
    expect(lp.maxProfit).toBe(95);
    expect(lp.isUncappedLoss).toBe(false);
    expect(lp.maxLoss).toBe(-5);

    const sp = analyzeSingleLegPayoff({ ...base, type: 'put', side: 'short' });
    expect(sp.breakeven).toBe(95);
    expect(sp.maxProfit).toBe(5);
    expect(sp.maxLoss).toBe(-95);
    expect(sp.probOfProfit).toBeGreaterThan(0.5);
    expect(sp.probOfProfit + lp.probOfProfit).toBeCloseTo(1, 12);
    expect(sp.expectedPayoffVsPremium).toBeCloseTo(5 - sp.bsmFairPrice, 12);
  });

  it('detects Put-Call Parity violations and builds exact risk-free arbitrage legs', () => {
    const common = {
      spot: 100,
      strike: 100,
      timeYears: 0.5,
      rate: 0.05,
      divYield: 0.02,
      volForReference: 0.25,
    };
    const fairCall = priceBsmOption('call', { ...common, vol: 0.25 }).price;
    const fairPut = priceBsmOption('put', { ...common, vol: 0.25 }).price;

    // 1. Fair market -> no-arbitrage
    const noArb = analyzeParityArbitrage({
      ...common,
      marketCallPrice: fairCall,
      marketPutPrice: fairPut,
    });
    expect(noArb.arbitrageDirection).toBe('no-arbitrage');
    expect(noArb.lockedArbitrageProfit).toBe(0);
    expect(noArb.absGap).toBeLessThan(1e-12);

    // 2. Overpriced Call by $2.00
    const overCall = analyzeParityArbitrage({
      ...common,
      marketCallPrice: fairCall + 2.0,
      marketPutPrice: fairPut,
    });
    expect(overCall.arbitrageDirection).toBe('sell-call-buy-put-buy-stock-borrow-pvK');
    expect(overCall.lockedArbitrageProfit).toBeCloseTo(2.0, 12);
    expect(overCall.netDeltaAtEntry).toBe(0);
    const sumT0Over = overCall.syntheticLegs.reduce((acc, l) => acc + l.cashFlowAtT0, 0);
    expect(sumT0Over).toBeCloseTo(2.0, 12);

    // 3. Underpriced Call / Overpriced Put by $1.50 with txCost = 0.25
    const underCall = analyzeParityArbitrage({
      ...common,
      marketCallPrice: fairCall,
      marketPutPrice: fairPut + 1.5,
      txCost: 0.25,
    });
    expect(underCall.arbitrageDirection).toBe('buy-call-sell-put-short-stock-lend-pvK');
    expect(underCall.lockedArbitrageProfit).toBeCloseTo(1.25, 12);
    const sumT0Under = underCall.syntheticLegs.reduce((acc, l) => acc + l.cashFlowAtT0, 0);
    expect(sumT0Under).toBeCloseTo(1.5, 12);
  });
});
