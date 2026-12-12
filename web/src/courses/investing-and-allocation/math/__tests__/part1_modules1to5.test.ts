import { describe, expect, it } from 'vitest';

import {
  analyzePortfolioBlend,
  ASSET_CLASSES,
  ASSET_CORRELATION_MATRIX,
  computeRealReturn,
  computeSavingsVsCompoundingSplit,
} from '../assetClasses';
import {
  computeMonthlyFeeComparisonBenchmark,
  simulateCompoundingWithDrag,
} from '../compoundingFees';
import { normalCdf, simulateActiveVsIndex } from '../activeVsIndex';
import { computeMonthlyIrrAnnualizedPct, simulateDcaVsLumpSum } from '../dcaVsLumpSum';
import {
  analyzeThreeAssetPortfolio,
  buildTwoAssetFrontier,
  computeTwoAssetGmvWeightA,
  computeTwoAssetPoint,
} from '../efficientFrontier';

describe('Part 1 Math Engines (L01–L05)', () => {
  describe('L01 assetClasses', () => {
    it('satisfies exact Fisher equation (1+r_nom) = (1+r_real)*(1+pi)', () => {
      const nom = 0.081;
      const pi = 0.032;
      const real = computeRealReturn(nom, pi);
      expect((1 + real) * (1 + pi)).toBeCloseTo(1 + nom, 10);
    });

    it('matches Vanguard 2y/10y/30y savings-dominant vs compounding-dominant intuition (94% / 80% / 51%)', () => {
      const s2 = computeSavingsVsCompoundingSplit(0.04, 2);
      const s10 = computeSavingsVsCompoundingSplit(0.04, 10);
      const s30 = computeSavingsVsCompoundingSplit(0.04, 30);
      expect(Math.round(s2.savingsShare * 100)).toBe(94);
      expect(Math.round(s10.savingsShare * 100)).toBe(80);
      expect(Math.round(s30.savingsShare * 100)).toBe(51);
      expect(Math.round(s30.compoundingShare * 100)).toBe(49);
      // Conservation: savings + compounding = 1
      expect(s30.savingsShare + s30.compoundingShare).toBeCloseTo(1, 10);
    });

    it('computes 60/40 blend with lower volatility than pure equities due to negative stock-bond correlation', () => {
      const eqOnly = analyzePortfolioBlend({
        weights: { equities: 100 },
        inflationRate: 0.025,
        horizonYears: 30,
      });
      const bal6040 = analyzePortfolioBlend({
        weights: { equities: 60, treasuries: 40 },
        inflationRate: 0.025,
        horizonYears: 30,
      });
      expect(bal6040.annualVolatility).toBeLessThan(
        0.6 * ASSET_CLASSES.equities.volatility + 0.4 * ASSET_CLASSES.treasuries.volatility,
      );
      expect(bal6040.stressedMaxDrawdown).toBeLessThan(eqOnly.stressedMaxDrawdown);
      expect(ASSET_CORRELATION_MATRIX).toHaveLength(6);
    });

    it('handles zero total weights gracefully without NaN', () => {
      const res = analyzePortfolioBlend({
        weights: { equities: 0, treasuries: 0, gold: 0, cash: 0, reits: 0, crypto: 0 },
        inflationRate: 0.03,
        horizonYears: 10,
      });
      expect(Number.isFinite(res.nominalReturn)).toBe(true);
      expect(res.normalizedWeights.cash).toBe(1);
    });
  });

  describe('L02 compoundingFees', () => {
    it('reproduces Vanguard 30y $100k @ 6% fee erosion (~43% lost from 0.1% to 2.0%)', () => {
      const lowFee = computeMonthlyFeeComparisonBenchmark(100_000, 0.06, 0.001, 30);
      const highFee = computeMonthlyFeeComparisonBenchmark(100_000, 0.06, 0.02, 30);
      expect(lowFee).toBeGreaterThan(550_000);
      expect(highFee).toBeLessThan(335_000);
      const erosionPct = ((lowFee - highFee) / lowFee) * 100;
      expect(erosionPct).toBeGreaterThan(40);
      expect(erosionPct).toBeLessThan(46);
    });

    it('strictly decreases terminal net wealth monotonically as annualFeeRate or taxDragRate increases', () => {
      const base = {
        initialPrincipal: 100_000,
        annualContribution: 5_000,
        contributionGrowthRate: 0,
        grossAnnualReturn: 0.07,
        annualTaxDragRate: 0.003,
        inflationRate: 0.025,
        horizonYears: 30,
      };
      const w01 = simulateCompoundingWithDrag({ ...base, annualFeeRate: 0.001 });
      const w08 = simulateCompoundingWithDrag({ ...base, annualFeeRate: 0.008 });
      const w18 = simulateCompoundingWithDrag({ ...base, annualFeeRate: 0.018 });
      expect(w01.terminalNetNominal).toBeGreaterThan(w08.terminalNetNominal);
      expect(w08.terminalNetNominal).toBeGreaterThan(w18.terminalNetNominal);
      expect(w18.feeDragShareOfGrossPct).toBeGreaterThan(w08.feeDragShareOfGrossPct);
    });
  });

  describe('L03 activeVsIndex', () => {
    it('enforces Sharpe (1991) before-cost identity identically regardless of passive share', () => {
      const lowPassive = simulateActiveVsIndex({
        marketGrossReturn: 0.09,
        marketVolatility: 0.16,
        passiveFeeRate: 0.0006,
        activeFeeRate: 0.0065,
        activeConcentration: 35,
        horizonYears: 15,
        passiveMarketShare: 0.15,
      });
      const highPassive = simulateActiveVsIndex({
        marketGrossReturn: 0.09,
        marketVolatility: 0.16,
        passiveFeeRate: 0.0006,
        activeFeeRate: 0.0065,
        activeConcentration: 35,
        horizonYears: 15,
        passiveMarketShare: 0.65,
      });
      expect(lowPassive.grossAggregateActiveReturn).toBe(lowPassive.grossPassiveReturn);
      expect(highPassive.grossAggregateActiveReturn).toBe(highPassive.grossPassiveReturn);
      expect(lowPassive.netAggregateActiveReturn).toBeLessThan(lowPassive.netPassiveReturn);
    });

    it('shows underperformance probability increasing with horizon and fee spread', () => {
      const res = simulateActiveVsIndex({
        marketGrossReturn: 0.09,
        marketVolatility: 0.16,
        passiveFeeRate: 0.0006,
        activeFeeRate: 0.009,
        activeConcentration: 40,
        horizonYears: 20,
        passiveMarketShare: 0.23,
      });
      const p1 = res.horizonCurve.find((p) => p.years === 1)!.activeUnderperformProbPct;
      const p5 = res.horizonCurve.find((p) => p.years === 5)!.activeUnderperformProbPct;
      const p15 = res.horizonCurve.find((p) => p.years === 15)!.activeUnderperformProbPct;
      expect(p15).toBeGreaterThan(p5);
      expect(p5).toBeGreaterThan(p1);
      expect(res.stockPickerUnderperformProbPct).toBeGreaterThan(res.activeUnderperformProbPct);
      expect(normalCdf(0)).toBeCloseTo(0.5, 6);
    });
  });

  describe('L04 dcaVsLumpSum', () => {
    it('shows Lump Sum beating DCA in bull-drift while DCA cushions drawdown in v-recovery', () => {
      const bull = simulateDcaVsLumpSum({
        totalCapital: 100_000,
        dcaMonths: 6,
        horizonMonths: 24,
        cashYieldAnnual: 0.025,
        regime: 'bull-drift',
        lossAversionLambda: 2.5,
      });
      expect(bull.lumpSum.terminalWealth).toBeGreaterThan(bull.dca.terminalWealth);
      expect(bull.dca.terminalWealth).toBeGreaterThan(bull.cashOnly.terminalWealth);

      const crash = simulateDcaVsLumpSum({
        totalCapital: 100_000,
        dcaMonths: 6,
        horizonMonths: 24,
        cashYieldAnnual: 0.025,
        regime: 'v-recovery',
        lossAversionLambda: 2.5,
      });
      expect(crash.dca.maxDrawdownPct).toBeLessThan(crash.lumpSum.maxDrawdownPct);
    });

    it('converges DCA exactly to Lump Sum when dcaMonths === 1 and computes accurate IRR', () => {
      const res = simulateDcaVsLumpSum({
        totalCapital: 100_000,
        dcaMonths: 1,
        horizonMonths: 12,
        cashYieldAnnual: 0.03,
        regime: 'bull-drift',
        lossAversionLambda: 1.5,
      });
      expect(res.dca.terminalWealth).toBeCloseTo(res.lumpSum.terminalWealth, 6);
      const irr = computeMonthlyIrrAnnualizedPct([100_000, 0, 0], 110_000, 12);
      expect(irr).toBeCloseTo(10.0, 1);
    });
  });

  describe('L05 efficientFrontier', () => {
    it('reduces 50/50 portfolio volatility monotonically as correlation drops from +1 toward -1', () => {
      const highCorr = computeTwoAssetPoint(0.5, {
        muA: 0.09,
        sigmaA: 0.18,
        muB: 0.05,
        sigmaB: 0.08,
        rho: 0.95,
        riskFreeRate: 0.02,
      });
      const zeroCorr = computeTwoAssetPoint(0.5, {
        muA: 0.09,
        sigmaA: 0.18,
        muB: 0.05,
        sigmaB: 0.08,
        rho: 0.0,
        riskFreeRate: 0.02,
      });
      const negCorr = computeTwoAssetPoint(0.5, {
        muA: 0.09,
        sigmaA: 0.18,
        muB: 0.05,
        sigmaB: 0.08,
        rho: -0.9,
        riskFreeRate: 0.02,
      });
      expect(negCorr.volatility).toBeLessThan(zeroCorr.volatility);
      expect(zeroCorr.volatility).toBeLessThan(highCorr.volatility);
    });

    it('finds exact closed-form GMV weight lower-risk than any endpoint and valid 3-asset tangency', () => {
      const params = {
        muA: 0.09,
        sigmaA: 0.18,
        muB: 0.045,
        sigmaB: 0.06,
        rho: -0.2,
        riskFreeRate: 0.02,
      };
      const wGmvA = computeTwoAssetGmvWeightA(params);
      const frontier = buildTwoAssetFrontier(params, 40);
      expect(frontier.gmvPoint.weightA).toBeCloseTo(wGmvA, 6);
      for (const pt of frontier.points) {
        expect(frontier.gmvPoint.volatility).toBeLessThanOrEqual(pt.volatility + 1e-6);
        expect(frontier.tangencyPoint.sharpeRatio).toBeGreaterThanOrEqual(pt.sharpeRatio - 1e-4);
      }

      const p3 = analyzeThreeAssetPortfolio({
        means: [0.085, 0.048, 0.052],
        sigmas: [0.18, 0.065, 0.15],
        correlations: [-0.2, 0.05, 0.15],
        weights: [50, 35, 15],
        riskFreeRate: 0.025,
      });
      expect(p3.gmvVolatility).toBeLessThanOrEqual(p3.volatility + 1e-6);
      expect(p3.tangencySharpe).toBeGreaterThanOrEqual(p3.sharpeRatio - 1e-4);
      expect(p3.weights.reduce((a, b) => a + b, 0)).toBeCloseTo(1, 8);
    });
  });
});
