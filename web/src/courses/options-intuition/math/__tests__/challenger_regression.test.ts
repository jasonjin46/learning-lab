import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { AcademyContext, type AcademyContextValue } from '../../../../shell/AcademyContext';
import { optionsIntuitionCourse } from '../../index';
import { priceBinomialCRR } from '../binomialTree';
import {
  type BsmParams,
  computePutCallParity,
  getEuropeanPriceBounds,
  priceBsmOption,
} from '../blackScholes';
import {
  OPTIONS_CHALLENGE_IDS,
  createL01DefaultChallengeInput,
  createL02DefaultChallengeInput,
  createL03DefaultChallengeInput,
  createL04DefaultChallengeInput,
  createL05DefaultChallengeInput,
  createL06DefaultChallengeInput,
  createL07DefaultChallengeInput,
  createL08DefaultChallengeInput,
  createL09DefaultChallengeInput,
  createL10DefaultChallengeInput,
  evaluateL01Challenge,
  evaluateL02Challenge,
  evaluateL03Challenge,
  evaluateL04Challenge,
  evaluateL05Challenge,
  evaluateL06Challenge,
  evaluateL07Challenge,
  evaluateL08Challenge,
  evaluateL09Challenge,
  evaluateL10Challenge,
} from '../challenges';
import { simulateDeltaHedging } from '../deltaHedging';
import { solveImpliedVolatility } from '../impliedVol';
import { analyzeMultiLegPortfolio } from '../multiLeg';
import { normalCdf, normalInvCdf, normalPdf } from '../normalDist';
import { analyzeParityArbitrage, analyzeSingleLegPayoff } from '../payoffAndParity';
import { buildImpliedVolSmile, computeModelFreeVixApprox } from '../skewAndVix';
import { simulateTailStress } from '../tailStress';

function assertCleanFinite(val: number, label = 'value') {
  expect(Number.isNaN(val), `${label} is NaN`).toBe(false);
  expect(Number.isFinite(val), `${label} is not finite (${val})`).toBe(true);
  expect(Object.is(val, -0), `${label} is -0`).toBe(false);
}

function assertCleanNullable(val: number | null, label = 'value') {
  if (val === null) return;
  assertCleanFinite(val, label);
}

describe('Gate 2 Challenger Regression Suite — options-intuition', () => {
  describe('1. BSM Put-Call Parity across extreme grids', () => {
    it('satisfies Put-Call Parity (< 1e-6 and < 1e-11) across extreme S, K, T, q, r, vol', () => {
      const spots = [1, 10, 100, 1000, 10000];
      const strikeRatios = [0.25, 1.0, 2.5];
      const times = [1e-5, 1 / 365, 0.25, 1.0, 10.0];
      const divs = [0, 0.05, 0.1];
      const rates = [-0.03, 0, 0.08, 0.25];
      const vols = [0.001, 0.2, 1.5, 3.0];

      for (const spot of spots) {
        for (const ratio of strikeRatios) {
          const strike = Math.max(0.5, spot * ratio);
          for (const timeYears of times) {
            for (const divYield of divs) {
              for (const rate of rates) {
                for (const vol of vols) {
                  const parity = computePutCallParity({
                    spot,
                    strike,
                    timeYears,
                    rate,
                    divYield,
                    vol,
                  });
                  assertCleanFinite(parity.callPrice, 'callPrice');
                  assertCleanFinite(parity.putPrice, 'putPrice');
                  assertCleanFinite(parity.discrepancy, 'discrepancy');
                  expect(parity.discrepancy).toBeLessThan(1e-6);
                  expect(parity.discrepancy).toBeLessThan(1e-11);
                }
              }
            }
          }
        }
      }
    });
  });

  describe('2. Degenerate BSM & NormalDist branches', () => {
    it('handles T=0, T=1e-12, vol=0, vol=1e-10, and |d1| > 40 with exact probItmRiskNeutral and zero NaN/Infinity/-0', () => {
      // normalDist extreme bounds
      expect(normalCdf(-Infinity)).toBe(0);
      expect(normalCdf(Infinity)).toBe(1);
      expect(normalCdf(0)).toBe(0.5);
      expect(normalPdf(100)).toBe(0);
      expect(normalPdf(-100)).toBe(0);
      assertCleanFinite(normalPdf(-100));
      assertCleanFinite(normalInvCdf(0.5));

      const degenerateCases: Array<{
        label: string;
        type: 'call' | 'put';
        params: BsmParams;
        expectedProbItm: number;
        expectedPrice?: number;
      }> = [
        {
          label: 'T=0 ITM call',
          type: 'call',
          params: { spot: 120, strike: 100, timeYears: 0, rate: 0.05, vol: 0.3 },
          expectedProbItm: 1,
          expectedPrice: 20,
        },
        {
          label: 'T=0 OTM call',
          type: 'call',
          params: { spot: 80, strike: 100, timeYears: 0, rate: 0.05, vol: 0.3 },
          expectedProbItm: 0,
          expectedPrice: 0,
        },
        {
          label: 'T=0 ATM call',
          type: 'call',
          params: { spot: 100, strike: 100, timeYears: 0, rate: 0.05, vol: 0.3 },
          expectedProbItm: 0.5,
          expectedPrice: 0,
        },
        {
          label: 'T=1e-12 ITM put',
          type: 'put',
          params: { spot: 90, strike: 100, timeYears: 1e-12, rate: 0.05, vol: 0.3 },
          expectedProbItm: 1,
          expectedPrice: 10,
        },
        {
          label: 'T=1e-12 OTM put',
          type: 'put',
          params: { spot: 110, strike: 100, timeYears: 1e-12, rate: 0.05, vol: 0.3 },
          expectedProbItm: 0,
          expectedPrice: 0,
        },
        {
          label: 'T=1e-12 ATM put',
          type: 'put',
          params: { spot: 100, strike: 100, timeYears: 1e-12, rate: 0.05, vol: 0.3 },
          expectedProbItm: 0.5,
          expectedPrice: 0,
        },
        {
          label: 'vol=0 forward ITM call',
          type: 'call',
          params: { spot: 100, strike: 95, timeYears: 1.0, rate: 0.05, vol: 0, divYield: 0 },
          expectedProbItm: 1,
        },
        {
          label: 'vol=0 forward OTM put',
          type: 'put',
          params: { spot: 100, strike: 95, timeYears: 1.0, rate: 0.05, vol: 0, divYield: 0 },
          expectedProbItm: 0,
        },
        {
          label: 'vol=1e-10 forward ATM call (r=q, fwdS === discK)',
          type: 'call',
          params: {
            spot: 100,
            strike: 100,
            timeYears: 1.0,
            rate: 0.05,
            vol: 1e-10,
            divYield: 0.05,
          },
          expectedProbItm: 0.5,
        },
        {
          label: 'vol=1e-10 forward ATM put (r=0, q=0, fwdS === discK)',
          type: 'put',
          params: {
            spot: 100,
            strike: 100,
            timeYears: 1.0,
            rate: 0,
            vol: 1e-10,
            divYield: 0,
          },
          expectedProbItm: 0.5,
        },
        {
          label: 'deep ITM |d1| > 40 call',
          type: 'call',
          params: { spot: 5000, strike: 1, timeYears: 0.01, rate: 0.05, vol: 0.05 },
          expectedProbItm: 1,
        },
        {
          label: 'deep OTM |d1| > 40 call',
          type: 'call',
          params: { spot: 1, strike: 5000, timeYears: 0.01, rate: 0.05, vol: 0.05 },
          expectedProbItm: 0,
        },
        {
          label: 'deep ITM |d1| > 40 put',
          type: 'put',
          params: { spot: 1, strike: 5000, timeYears: 0.01, rate: 0.05, vol: 0.05 },
          expectedProbItm: 1,
        },
        {
          label: 'deep OTM |d1| > 40 put',
          type: 'put',
          params: { spot: 5000, strike: 1, timeYears: 0.01, rate: 0.05, vol: 0.05 },
          expectedProbItm: 0,
        },
      ];

      for (const tc of degenerateCases) {
        const res = priceBsmOption(tc.type, tc.params);
        for (const [key, val] of Object.entries(res)) {
          if (typeof val === 'number') {
            assertCleanFinite(val, `${tc.label}.${key}`);
          }
        }
        expect(res.probItmRiskNeutral, `${tc.label} probItmRiskNeutral`).toBe(tc.expectedProbItm);
        if (tc.expectedPrice !== undefined) {
          expect(res.price, `${tc.label} price`).toBe(tc.expectedPrice);
        }
        expect(res.gamma, `${tc.label} gamma`).toBe(0);
        expect(res.vega, `${tc.label} vega`).toBe(0);
        expect(res.vanna, `${tc.label} vanna`).toBe(0);
        expect(res.volga, `${tc.label} volga`).toBe(0);
      }
    });
  });

  describe('3. solveImpliedVolatility extreme & edge cases', () => {
    it('solves 1-day (1/365) 800% (vol=8.0) options for both Call and Put', () => {
      const base = { spot: 100, strike: 105, timeYears: 1 / 365, rate: 0.05, divYield: 0.01 };
      for (const type of ['call', 'put'] as const) {
        const targetVol = 8.0;
        const price = priceBsmOption(type, { ...base, vol: targetVol }).price;
        const solved = solveImpliedVolatility(type, price, base);
        expect(solved.status).toBe('converged');
        expect(solved.iv).not.toBeNull();
        expect(Math.abs((solved.iv as number) - targetVol)).toBeLessThan(1e-6);
        assertCleanFinite(solved.residual, `${type} 800% residual`);
      }
    });

    it('enforces exact lowerBound (iv=0), below_intrinsic, above_upper_bound, above_max_vol, and T=0', () => {
      const base = { spot: 100, strike: 92, timeYears: 0.25, rate: 0.05, divYield: 0.02 };

      for (const type of ['call', 'put'] as const) {
        const { lower, upper } = getEuropeanPriceBounds(type, base);

        const atLower = solveImpliedVolatility(type, lower, base);
        expect(atLower.status).toBe('converged');
        expect(atLower.iv).toBe(0);

        const below = solveImpliedVolatility(type, lower - 1e-4, base);
        expect(below.status).toBe('below_intrinsic');
        expect(below.iv).toBeNull();

        const atUpper = solveImpliedVolatility(type, upper, base);
        expect(atUpper.status).toBe('above_upper_bound');
        expect(atUpper.iv).toBeNull();

        const aboveUpper = solveImpliedVolatility(type, upper + 0.5, base);
        expect(aboveUpper.status).toBe('above_upper_bound');
        expect(aboveUpper.iv).toBeNull();
      }

      // Price requiring vol > 20 (maxVol = 20.0) on short DTE
      const shortBase = { spot: 100, strike: 100, timeYears: 1 / 365, rate: 0.05 };
      const priceAtVol25 = priceBsmOption('call', { ...shortBase, vol: 25.0 }).price;
      const aboveMax = solveImpliedVolatility('call', priceAtVol25, shortBase);
      expect(aboveMax.status).toBe('above_max_vol');
      expect(aboveMax.iv).toBeNull();

      // T = 0 expired
      const expired = solveImpliedVolatility('call', 8, { ...base, timeYears: 0 });
      expect(expired.status).toBe('expired');
      expect(expired.iv).toBeNull();
    });
  });

  describe('4. priceBinomialCRR convergence, American rules & N=5 replication', () => {
    it('converges European CRR to BSM monotonically as N = 50 -> 200 -> 400', () => {
      const base = {
        spot: 100,
        strike: 100,
        timeYears: 0.5,
        rate: 0.05,
        divYield: 0.01,
        vol: 0.25,
        style: 'european' as const,
      };
      for (const type of ['call', 'put'] as const) {
        const r50 = priceBinomialCRR(type, { ...base, steps: 50 });
        const r200 = priceBinomialCRR(type, { ...base, steps: 200 });
        const r400 = priceBinomialCRR(type, { ...base, steps: 400 });

        expect(r200.convergenceError).toBeLessThan(r50.convergenceError);
        expect(r400.convergenceError).toBeLessThan(r200.convergenceError);
        expect(r400.convergenceError).toBeLessThan(0.005);
      }
    });

    it('enforces American Call (q=0, r>0) === European Call, American Put > European Put (r>0), and American Call > European Call (high q>0)', () => {
      const amerCallNoDiv = priceBinomialCRR('call', {
        spot: 110,
        strike: 100,
        timeYears: 1.0,
        rate: 0.08,
        divYield: 0,
        vol: 0.25,
        steps: 200,
        style: 'american',
      });
      expect(amerCallNoDiv.earlyExercisePremium).toBeCloseTo(0, 12);
      expect(amerCallNoDiv.americanPrice).toBeCloseTo(amerCallNoDiv.europeanPrice, 12);
      expect(amerCallNoDiv.earlyExerciseCount).toBe(0);

      const amerPut = priceBinomialCRR('put', {
        spot: 90,
        strike: 100,
        timeYears: 1.0,
        rate: 0.08,
        divYield: 0,
        vol: 0.25,
        steps: 200,
        style: 'american',
      });
      expect(amerPut.americanPrice).toBeGreaterThan(amerPut.europeanPrice);
      expect(amerPut.earlyExercisePremium).toBeGreaterThan(0);
      expect(amerPut.earlyExerciseCount).toBeGreaterThan(0);

      const amerCallHighDiv = priceBinomialCRR('call', {
        spot: 120,
        strike: 100,
        timeYears: 1.0,
        rate: 0.02,
        divYield: 0.12,
        vol: 0.22,
        steps: 200,
        style: 'american',
      });
      expect(amerCallHighDiv.americanPrice).toBeGreaterThan(amerCallHighDiv.europeanPrice);
      expect(amerCallHighDiv.earlyExercisePremium).toBeGreaterThan(0);
      expect(amerCallHighDiv.earlyExerciseCount).toBeGreaterThan(0);
    });

    it('verifies replicating portfolio (Delta, B) exactness at every non-terminal node for N = 5', () => {
      const r = 0.05;
      const T = 0.5;
      const N = 5;
      const dt = T / N;
      const res = priceBinomialCRR('call', {
        spot: 100,
        strike: 98,
        timeYears: T,
        rate: r,
        divYield: 0,
        vol: 0.3,
        steps: N,
        style: 'european',
      });

      expect(res.nodes).toBeDefined();
      const nodes = res.nodes!;
      expect(nodes).toHaveLength(N + 1);

      for (let i = 0; i < N; i += 1) {
        for (let j = 0; j <= i; j += 1) {
          const node = nodes[i][j];
          const up = nodes[i + 1][j + 1];
          const dn = nodes[i + 1][j];
          expect(node.deltaHedge).not.toBeNull();
          expect(node.cashBond).not.toBeNull();
          const delta = node.deltaHedge!;
          const bond = node.cashBond!;

          expect(delta * up.spot + bond * Math.exp(r * dt)).toBeCloseTo(up.optionValue, 11);
          expect(delta * dn.spot + bond * Math.exp(r * dt)).toBeCloseTo(dn.optionValue, 11);
          expect(delta * node.spot + bond).toBeCloseTo(node.continuationValue, 11);
        }
      }
    });
  });

  describe('5. analyzeMultiLegPortfolio & analyzeSingleLegPayoff structural invariants', () => {
    const t = 30 / 365;

    it('models Iron Condor, Butterfly, Box Spread, Straddle, Naked Short Call, and Long Call accurately', () => {
      // 1. Iron Condor (88P / 94P / 106C / 112C)
      const condor = analyzeMultiLegPortfolio({
        spot: 100,
        rate: 0.05,
        legs: [
          { id: 'p1', type: 'put', side: 'long', strike: 88, qty: 1, timeYears: t, vol: 0.25 },
          { id: 'p2', type: 'put', side: 'short', strike: 94, qty: 1, timeYears: t, vol: 0.25 },
          { id: 'c1', type: 'call', side: 'short', strike: 106, qty: 1, timeYears: t, vol: 0.25 },
          { id: 'c2', type: 'call', side: 'long', strike: 112, qty: 1, timeYears: t, vol: 0.25 },
        ],
      });
      expect(condor.isUncappedProfit).toBe(false);
      expect(condor.isUncappedLoss).toBe(false);
      expect(condor.maxProfit).toBeGreaterThan(0);
      expect(condor.maxLoss).toBeLessThan(0);
      expect(condor.probOfProfit).toBeGreaterThanOrEqual(0);
      expect(condor.probOfProfit).toBeLessThanOrEqual(1);

      // 2. Long Call Butterfly (+1 90C, -2 100C, +1 110C)
      const butterfly = analyzeMultiLegPortfolio({
        spot: 100,
        rate: 0.05,
        legs: [
          { id: 'b1', type: 'call', side: 'long', strike: 90, qty: 1, timeYears: t, vol: 0.25 },
          { id: 'b2', type: 'call', side: 'short', strike: 100, qty: 2, timeYears: t, vol: 0.25 },
          { id: 'b3', type: 'call', side: 'long', strike: 110, qty: 1, timeYears: t, vol: 0.25 },
        ],
      });
      expect(butterfly.isUncappedProfit).toBe(false);
      expect(butterfly.isUncappedLoss).toBe(false);
      expect(butterfly.maxProfit).toBeCloseTo(10 - butterfly.netEntryCost, 10);
      expect(butterfly.maxLoss).toBeCloseTo(-butterfly.netEntryCost, 10);
      expect(butterfly.breakevens).toHaveLength(2);
      expect(butterfly.probOfProfit).toBeGreaterThan(0);
      expect(butterfly.probOfProfit).toBeLessThan(1);

      // 3. Box Spread (K1 = 90 < K2 = 110): expiration payoff = K2 - K1 = 20 EVERYWHERE!
      const k1 = 90;
      const k2 = 110;
      const rBox = 0.05;
      const tBox = 0.5;
      const box = analyzeMultiLegPortfolio({
        spot: 100,
        rate: rBox,
        legs: [
          { id: 'lc1', type: 'call', side: 'long', strike: k1, qty: 1, timeYears: tBox, vol: 0.25 },
          { id: 'sc2', type: 'call', side: 'short', strike: k2, qty: 1, timeYears: tBox, vol: 0.25 },
          { id: 'lp2', type: 'put', side: 'long', strike: k2, qty: 1, timeYears: tBox, vol: 0.25 },
          { id: 'sp1', type: 'put', side: 'short', strike: k1, qty: 1, timeYears: tBox, vol: 0.25 },
        ],
      });
      const expectedBoxCost = (k2 - k1) * Math.exp(-rBox * tBox);
      const expectedBoxPnl = k2 - k1 - expectedBoxCost;
      expect(box.netEntryCost).toBeCloseTo(expectedBoxCost, 10);
      expect(box.isUncappedProfit).toBe(false);
      expect(box.isUncappedLoss).toBe(false);
      expect(box.maxProfit).toBeCloseTo(expectedBoxPnl, 10);
      expect(box.maxLoss).toBeCloseTo(expectedBoxPnl, 10);
      expect(box.breakevens).toEqual([]);
      expect(box.probOfProfit).toBeCloseTo(1, 10);
      for (const pnl of box.expirationPnl) {
        // Payoff = pnl + netEntryCost = K2 - K1 everywhere
        expect(pnl + box.netEntryCost).toBeCloseTo(k2 - k1, 10);
      }

      // 4. Long Straddle & Short Straddle
      const longStraddle = analyzeMultiLegPortfolio({
        spot: 100,
        rate: 0.05,
        legs: [
          { id: 'lc', type: 'call', side: 'long', strike: 100, qty: 1, timeYears: t, vol: 0.25 },
          { id: 'lp', type: 'put', side: 'long', strike: 100, qty: 1, timeYears: t, vol: 0.25 },
        ],
      });
      expect(longStraddle.isUncappedProfit).toBe(true);
      expect(longStraddle.maxProfit).toBeNull();
      expect(longStraddle.isUncappedLoss).toBe(false);
      expect(longStraddle.maxLoss).toBeLessThan(0);
      expect(longStraddle.breakevens).toHaveLength(2);
      expect(longStraddle.probOfProfit).toBeGreaterThanOrEqual(0);
      expect(longStraddle.probOfProfit).toBeLessThanOrEqual(1);

      const shortStraddle = analyzeMultiLegPortfolio({
        spot: 100,
        rate: 0.05,
        legs: [
          { id: 'sc', type: 'call', side: 'short', strike: 100, qty: 1, timeYears: t, vol: 0.25 },
          { id: 'sp', type: 'put', side: 'short', strike: 100, qty: 1, timeYears: t, vol: 0.25 },
        ],
      });
      expect(shortStraddle.isUncappedProfit).toBe(false);
      expect(shortStraddle.maxProfit).toBeGreaterThan(0);
      expect(shortStraddle.isUncappedLoss).toBe(true);
      expect(shortStraddle.maxLoss).toBeNull();
      expect(shortStraddle.probOfProfit + longStraddle.probOfProfit).toBeCloseTo(1, 10);

      // 5. Naked Short Call
      const nakedShortCall = analyzeMultiLegPortfolio({
        spot: 100,
        rate: 0.05,
        legs: [
          { id: 'sc', type: 'call', side: 'short', strike: 105, qty: 1, timeYears: t, vol: 0.25 },
        ],
      });
      expect(nakedShortCall.isUncappedLoss).toBe(true);
      expect(nakedShortCall.maxLoss).toBeNull();
      expect(nakedShortCall.isUncappedProfit).toBe(false);
      expect(nakedShortCall.maxProfit).toBeGreaterThan(0);
      nakedShortCall.expirationPnl.forEach((v) => assertCleanFinite(v));
      nakedShortCall.t0Pnl.forEach((v) => assertCleanFinite(v));
      nakedShortCall.midLifePnl.forEach((v) => assertCleanFinite(v));

      // 6. Long Call
      const longCall = analyzeMultiLegPortfolio({
        spot: 100,
        rate: 0.05,
        legs: [
          { id: 'lc', type: 'call', side: 'long', strike: 105, qty: 1, timeYears: t, vol: 0.25 },
        ],
      });
      expect(longCall.isUncappedProfit).toBe(true);
      expect(longCall.maxProfit).toBeNull();
      expect(longCall.isUncappedLoss).toBe(false);
      expect(longCall.maxLoss).toBeLessThan(0);
      expect(longCall.probOfProfit).toBeGreaterThanOrEqual(0);
      expect(longCall.probOfProfit).toBeLessThanOrEqual(1);
    });

    it('handles Box Spread at r=0 and single-leg put with premium > strike cleanly', () => {
      const boxZeroR = analyzeMultiLegPortfolio({
        spot: 100,
        rate: 0,
        legs: [
          { id: 'lc1', type: 'call', side: 'long', strike: 90, qty: 1, timeYears: 0.5, vol: 0.25 },
          { id: 'sc2', type: 'call', side: 'short', strike: 110, qty: 1, timeYears: 0.5, vol: 0.25 },
          { id: 'lp2', type: 'put', side: 'long', strike: 110, qty: 1, timeYears: 0.5, vol: 0.25 },
          { id: 'sp1', type: 'put', side: 'short', strike: 90, qty: 1, timeYears: 0.5, vol: 0.25 },
        ],
      });
      expect(boxZeroR.maxProfit).toBeCloseTo(0, 10);
      expect(boxZeroR.maxLoss).toBeCloseTo(0, 10);
      expect(boxZeroR.probOfProfit).toBe(0);
      assertCleanNullable(boxZeroR.maxProfit);
      assertCleanNullable(boxZeroR.maxLoss);

      const overpaidPut = analyzeSingleLegPayoff({
        type: 'put',
        side: 'long',
        strike: 10,
        spot: 10,
        premium: 15,
        vol: 0.3,
        timeYears: 0.5,
        rate: 0.05,
      });
      expect(overpaidPut.probOfProfit).toBe(0);
      expect(overpaidPut.maxProfit).toBe(-5);
      expect(overpaidPut.maxLoss).toBe(-15);
    });
  });

  describe('6. simulateDeltaHedging sign intuition, fee monotonicity & unhedged contract', () => {
    it('captures RV > IV vs RV < IV signs for long & short positions', () => {
      const longHighRv = simulateDeltaHedging({
        spot0: 100,
        strike: 100,
        timeYears: 30 / 365,
        rate: 0.05,
        impliedVol: 0.2,
        realizedVol: 0.4,
        scenario: 'choppy-high-rv',
        rebalanceMode: 'every-step',
        feeBps: 0,
        optionSide: 'long',
        optionType: 'call',
        steps: 30,
      });
      expect(longHighRv.theoreticalVarPnl).toBeGreaterThan(0);
      expect(longHighRv.hedgedPnl).toBeGreaterThan(0);

      const longLowRv = simulateDeltaHedging({
        spot0: 100,
        strike: 100,
        timeYears: 30 / 365,
        rate: 0.05,
        impliedVol: 0.35,
        realizedVol: 0.12,
        scenario: 'calm-low-rv',
        rebalanceMode: 'every-step',
        feeBps: 0,
        optionSide: 'long',
        optionType: 'call',
        steps: 30,
      });
      expect(longLowRv.theoreticalVarPnl).toBeLessThan(0);
      expect(longLowRv.hedgedPnl).toBeLessThan(0);

      const shortLowRv = simulateDeltaHedging({
        spot0: 100,
        strike: 100,
        timeYears: 30 / 365,
        rate: 0.05,
        impliedVol: 0.35,
        realizedVol: 0.12,
        scenario: 'calm-low-rv',
        rebalanceMode: 'every-step',
        feeBps: 0,
        optionSide: 'short',
        optionType: 'put',
        steps: 30,
      });
      expect(shortLowRv.theoreticalVarPnl).toBeGreaterThan(0);
      expect(shortLowRv.hedgedPnl).toBeGreaterThan(0);

      const shortHighRv = simulateDeltaHedging({
        spot0: 100,
        strike: 100,
        timeYears: 30 / 365,
        rate: 0.05,
        impliedVol: 0.2,
        realizedVol: 0.4,
        scenario: 'choppy-high-rv',
        rebalanceMode: 'every-step',
        feeBps: 0,
        optionSide: 'short',
        optionType: 'put',
        steps: 30,
      });
      expect(shortHighRv.theoreticalVarPnl).toBeLessThan(0);
      expect(shortHighRv.hedgedPnl).toBeLessThan(0);
    });

    it('enforces 0 bps vs 100 bps fee monotonicity and unhedged rebalanceCount===0 / totalFees===0', () => {
      const base = {
        spot0: 100,
        strike: 100,
        timeYears: 30 / 365,
        rate: 0.05,
        impliedVol: 0.2,
        realizedVol: 0.4,
        scenario: 'choppy-high-rv' as const,
        optionSide: 'long' as const,
        optionType: 'call' as const,
        steps: 30,
      };

      const zeroFee = simulateDeltaHedging({ ...base, rebalanceMode: 'every-step', feeBps: 0 });
      const highFee = simulateDeltaHedging({ ...base, rebalanceMode: 'every-step', feeBps: 100 });
      expect(zeroFee.totalFees).toBe(0);
      expect(highFee.totalFees).toBeGreaterThan(0);
      expect(highFee.hedgedPnl).toBeLessThan(zeroFee.hedgedPnl);

      const unhedged = simulateDeltaHedging({ ...base, rebalanceMode: 'unhedged', feeBps: 100 });
      expect(unhedged.rebalanceCount).toBe(0);
      expect(unhedged.totalFees).toBe(0);
    });
  });

  describe('7. simulateTailStress inverse-coin, definedRiskComparison & spread bounds', () => {
    it('returns 0% coin loss with >0% USD loss for 0 contracts in inverse-coin crash', () => {
      const res = simulateTailStress({
        accountEquity: 5,
        spot0: 60000,
        strike: 55000,
        timeYears: 30 / 365,
        rate: 0.05,
        iv0: 0.55,
        strategy: 'naked-short-put',
        contracts: 0,
        shockScenario: 'crypto-inverse-crash',
        marginMode: 'inverse-coin',
      });
      expect(res.equityLossPct).toBe(0);
      expect(res.peakDrawdownPct).toBe(0);
      expect(res.endingEquity).toBe(5);
      expect(res.usdEquivalentLossPct).toBeCloseTo(50, 8);
      expect(res.liquidated).toBe(false);
    });

    it('keeps definedRiskComparison unliquidated at conservative sizing across all crash scenarios', () => {
      const scenarios = [
        '1998-ltcm',
        '2018-volmageddon',
        '2020-covid-crash',
        'crypto-inverse-crash',
      ] as const;

      for (const shockScenario of scenarios) {
        const res = simulateTailStress({
          accountEquity: 10000,
          spot0: 100,
          strike: 95,
          timeYears: 30 / 365,
          rate: 0.05,
          iv0: 0.22,
          strategy: 'naked-short-put',
          contracts: 30,
          shockScenario,
          marginMode: 'linear-usd',
          spreadWidthPct: 0.1,
        });
        expect(res.definedRiskComparison.liquidated).toBe(false);
        expect(res.definedRiskComparison.maxTheoreticalLoss).not.toBeNull();
        assertCleanFinite(res.definedRiskComparison.minMarginRatio);
      }
    });

    it('sets maxTheoreticalLoss === null while keeping usdMaxTheoreticalLoss finite in inverse-coin spreads', () => {
      for (const strategy of ['bull-put-spread', 'iron-condor'] as const) {
        const res = simulateTailStress({
          accountEquity: 10,
          spot0: 50000,
          strike: 45000,
          timeYears: 30 / 365,
          rate: 0.05,
          iv0: 0.6,
          strategy,
          contracts: 1,
          shockScenario: 'crypto-inverse-crash',
          marginMode: 'inverse-coin',
          spreadWidthPct: 0.1,
        });
        expect(res.maxTheoreticalLoss).toBeNull();
        expect(res.usdMaxTheoreticalLoss).not.toBeNull();
        assertCleanFinite(res.usdMaxTheoreticalLoss!, `${strategy} usdMaxTheoreticalLoss`);
        expect(res.usdMaxTheoreticalLoss!).toBeGreaterThan(0);
      }
    });
  });

  describe('8. skewAndVix boundary stability', () => {
    it('handles empty strikes and zero prices without NaN/Infinity/-0', () => {
      const emptySmile = buildImpliedVolSmile({
        spot: 100,
        atmVol: 0.2,
        skewSlope: 0.2,
        smileCurvature: 0.1,
        crashTailIntensity: 0.5,
        strikes: [],
        timeYears: 30 / 365,
        rate: 0.05,
      });
      expect(emptySmile.points).toEqual([]);
      assertCleanFinite(emptySmile.putSkew25d);

      const zeroVix = computeModelFreeVixApprox({
        spot: 100,
        rate: 0.05,
        timeYears: 30 / 365,
        strikes: [90, 100, 110],
        callPrices: [0, 0, 0],
        putPrices: [0, 0, 0],
      });
      assertCleanFinite(zeroVix.vixIndex);
      expect(zeroVix.vixIndex).toBe(0);
    });
  });

  describe('9. React/SSR Smoke Probe across all 10 lessons & ChallengeCards', () => {
    it('renders all 10 lessons via renderToStaticMarkup with zero NaN/Infinity/undefined and valid ChallengeCards', () => {
      const contextValue: AcademyContextValue = {
        storage: { version: 1, courses: {} },
        markChallengeCompleted: () => {},
      };

      expect(optionsIntuitionCourse.lessons).toHaveLength(10);

      optionsIntuitionCourse.lessons.forEach((lesson, idx) => {
        const html = renderToStaticMarkup(
          createElement(AcademyContext.Provider, { value: contextValue }, lesson.renderBody()),
        );

        expect(html.trim().length, `${lesson.id} empty HTML`).toBeGreaterThan(0);
        expect(html, `${lesson.id} leaked NaN`).not.toMatch(/\bNaN\b/);
        expect(html, `${lesson.id} leaked Infinity`).not.toMatch(/\bInfinity\b/);
        expect(html, `${lesson.id} leaked undefined in text`).not.toMatch(/>undefined</);
        expect(html, `${lesson.id} leaked undefined in attr`).not.toMatch(/="undefined"/);

        if (lesson.visualMode === 'diagram') {
          expect(html, `${lesson.id} missing static figure-card`).toContain('class="figure-card"');
          expect(html, `${lesson.id} missing SVG diagram`).toContain('<svg');
        } else {
          const expectedChallengeId = OPTIONS_CHALLENGE_IDS[idx];
          expect(
            html,
            `${lesson.id} missing data-challenge-id="${expectedChallengeId}"`,
          ).toContain(`data-challenge-id="${expectedChallengeId}"`);
        }
      });
    });

    it('verifies every L01-L10 default challenge input fails (isSolved=false) and realistic target solves (isSolved=true)', () => {
      const pairs = [
        {
          id: 'L01',
          def: evaluateL01Challenge(createL01DefaultChallengeInput()),
          target: evaluateL01Challenge({
            ...createL01DefaultChallengeInput(),
            type: 'put',
            side: 'long',
            premium: 3.5,
          }),
        },
        {
          id: 'L02',
          def: evaluateL02Challenge(createL02DefaultChallengeInput()),
          target: evaluateL02Challenge({
            ...createL02DefaultChallengeInput(),
            chosenDirection: 'sell-call-buy-put-buy-stock-borrow-pvK',
          }),
        },
        {
          id: 'L03',
          def: evaluateL03Challenge(createL03DefaultChallengeInput()),
          target: evaluateL03Challenge({
            ...createL03DefaultChallengeInput(),
            type: 'put',
            style: 'american',
            verifiedLowPReal: true,
            verifiedHighPReal: true,
          }),
        },
        {
          id: 'L04',
          def: evaluateL04Challenge(createL04DefaultChallengeInput()),
          target: evaluateL04Challenge({
            ...createL04DefaultChallengeInput(),
            timeYears: 1 / 365,
          }),
        },
        {
          id: 'L05',
          def: evaluateL05Challenge(createL05DefaultChallengeInput()),
          target: evaluateL05Challenge({
            ...createL05DefaultChallengeInput(),
            spot: 100,
            timeYears: 1 / 365,
          }),
        },
        {
          id: 'L06',
          def: evaluateL06Challenge(createL06DefaultChallengeInput()),
          target: evaluateL06Challenge({
            ...createL06DefaultChallengeInput(),
            strategy: 'bull-call-spread',
            strike: 100,
            spreadUpperStrike: 104,
          }),
        },
        {
          id: 'L07',
          def: evaluateL07Challenge(createL07DefaultChallengeInput()),
          target: evaluateL07Challenge({
            ...createL07DefaultChallengeInput(),
            atmVol: 0.2,
            skewSlope: 0.42,
            smileCurvature: 0.25,
            crashTailIntensity: 1.35,
          }),
        },
        {
          id: 'L08',
          def: evaluateL08Challenge(createL08DefaultChallengeInput()),
          target: evaluateL08Challenge({
            spot: 100,
            rate: 0.05,
            legs: [
              { id: 'p1', type: 'put', side: 'long', strike: 88, qty: 1, timeYears: 30 / 365, vol: 0.25 },
              { id: 'p2', type: 'put', side: 'short', strike: 94, qty: 1, timeYears: 30 / 365, vol: 0.25 },
              { id: 'c1', type: 'call', side: 'short', strike: 106, qty: 1, timeYears: 30 / 365, vol: 0.25 },
              { id: 'c2', type: 'call', side: 'long', strike: 112, qty: 1, timeYears: 30 / 365, vol: 0.25 },
            ],
          }),
        },
        {
          id: 'L09',
          def: evaluateL09Challenge(createL09DefaultChallengeInput()),
          target: evaluateL09Challenge({
            ...createL09DefaultChallengeInput(),
            rebalanceMode: 'every-step',
            feeBps: 5,
          }),
        },
        {
          id: 'L10',
          def: evaluateL10Challenge(createL10DefaultChallengeInput()),
          target: evaluateL10Challenge({
            ...createL10DefaultChallengeInput(),
            strategy: 'iron-condor',
            contracts: 150,
            marginMode: 'linear-usd',
          }),
        },
      ];

      for (const pair of pairs) {
        expect(pair.def.isSolved, `${pair.id} default must be false`).toBe(false);
        expect(pair.target.isSolved, `${pair.id} target must be true`).toBe(true);
      }

      // Also verify L02 Parity Arbitrage detector symmetry for negative gap
      const base = {
        spot: 100,
        strike: 100,
        timeYears: 0.5,
        rate: 0.05,
        divYield: 0,
      };
      const fairCall = priceBsmOption('call', { ...base, vol: 0.25 }).price;
      const fairPut = priceBsmOption('put', { ...base, vol: 0.25 }).price;
      const putRich = analyzeParityArbitrage({
        ...base,
        marketCallPrice: fairCall,
        marketPutPrice: fairPut + 2.0,
      });
      expect(putRich.arbitrageDirection).toBe('buy-call-sell-put-short-stock-lend-pvK');
      expect(putRich.lockedArbitrageProfit).toBeCloseTo(2.0, 12);

      // Verify L06 prose numbers match live evaluator
      const l06Def = evaluateL06Challenge(createL06DefaultChallengeInput());
      expect(l06Def.postEarningsPnl).toBeCloseTo(-0.64, 2);
      const l06Spread = evaluateL06Challenge({
        ...createL06DefaultChallengeInput(),
        strategy: 'bull-call-spread',
        strike: 100,
        spreadUpperStrike: 104,
      });
      expect(l06Spread.postEarningsPnl).toBeCloseTo(1.35, 2);

      // Verify L09 90 bps fee drag prose numbers match live simulator
      const l09Zero = simulateDeltaHedging({
        ...createL09DefaultChallengeInput(),
        rebalanceMode: 'every-step',
        feeBps: 0,
      });
      expect(l09Zero.hedgedPnl).toBeCloseTo(4.9, 1);
      const l09Fee90 = simulateDeltaHedging({
        ...createL09DefaultChallengeInput(),
        rebalanceMode: 'every-step',
        feeBps: 90,
      });
      expect(l09Fee90.totalFees).toBeCloseTo(6.23, 1);
      expect(l09Fee90.hedgedPnl).toBeCloseTo(-1.34, 1);
    });
  });
});
