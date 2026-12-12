import { describe, expect, it } from 'vitest';

import { simulateRebalancing } from '../rebalancing';
import {
  analyzeRiskParity,
  decomposePortfolioRisk,
  solveEqualRiskContributionWeights,
} from '../riskParity';
import { simulateFactorPortfolio } from '../factorInvesting';
import { simulateRetirementWithdrawal } from '../sequenceAndWithdrawal';
import { computeMissedBestDaysTerminalWealth, evaluateBehavioralIps } from '../behavioralIps';

describe('Part 2 Math Engines (L06–L10)', () => {
  describe('L06 rebalancing', () => {
    it('reproduces 60/40 equity drift past 74%+ when never rebalanced vs bounded drift under annual/band-5', () => {
      const drifted = simulateRebalancing({
        targetEquityWeight: 0.6,
        policy: 'never',
        regime: 'historical-2002-2022',
        annualCashFlow: 0,
        useCashFlowRebalancing: false,
        sellFrictionRate: 0.005,
      });
      const annualReb = simulateRebalancing({
        targetEquityWeight: 0.6,
        policy: 'annual',
        regime: 'historical-2002-2022',
        annualCashFlow: 4_000,
        useCashFlowRebalancing: true,
        sellFrictionRate: 0.005,
      });

      expect(drifted.driftingFinalEquityWeightPct).toBeGreaterThan(72);
      expect(annualReb.maxEquityDriftFromTargetPct).toBeLessThan(10);
      expect(annualReb.maxDrawdownPct).toBeLessThan(drifted.driftingMaxDrawdownPct);
    });

    it('generates positive rebalancing bonus in mean-reverting chop and cuts turnover via cash-flow rebalancing', () => {
      const noCf = simulateRebalancing({
        targetEquityWeight: 0.5,
        policy: 'annual',
        regime: 'mean-reverting-chop',
        annualCashFlow: 5_000,
        useCashFlowRebalancing: false,
        sellFrictionRate: 0.002,
      });
      const withCf = simulateRebalancing({
        targetEquityWeight: 0.5,
        policy: 'annual',
        regime: 'mean-reverting-chop',
        annualCashFlow: 5_000,
        useCashFlowRebalancing: true,
        sellFrictionRate: 0.002,
      });
      expect(noCf.rebalanceBonusCagrPct).toBeGreaterThan(0);
      expect(withCf.totalTurnoverPct).toBeLessThan(noCf.totalTurnoverPct);
    });
  });

  describe('L07 riskParity', () => {
    it('satisfies Euler risk decomposition identity Sum(RC_i) === sigma_p and exposes ~90% equity risk in 60/40', () => {
      const rp6040 = analyzeRiskParity({
        weightsPct: [60, 40, 0, 0],
        leverageMultiplier: 1.0,
        riskFreeRate: 0.02,
        financingSpread: 0.005,
        regime: 'normal-goldilocks',
      });
      const sumRc = rp6040.rows.reduce((acc, r) => acc + r.riskContribPct, 0);
      expect(sumRc).toBeCloseTo(rp6040.unleveredVolPct, 6);
      expect(rp6040.equityRiskSharePct).toBeGreaterThan(88);
    });

    it('solves Equal Risk Contribution weights equalizing risk contributions across all 4 assets', () => {
      const cov = [
        [0.18 * 0.18, -0.22 * 0.18 * 0.055, 0.12 * 0.18 * 0.155, -0.1 * 0.18 * 0.068],
        [-0.22 * 0.18 * 0.055, 0.055 * 0.055, -0.05 * 0.055 * 0.155, 0.68 * 0.055 * 0.068],
        [0.12 * 0.18 * 0.155, -0.05 * 0.055 * 0.155, 0.155 * 0.155, 0.25 * 0.155 * 0.068],
        [-0.1 * 0.18 * 0.068, 0.68 * 0.055 * 0.068, 0.25 * 0.155 * 0.068, 0.068 * 0.068],
      ];
      const ercW = solveEqualRiskContributionWeights(cov);
      const decomp = decomposePortfolioRisk(ercW, cov);
      expect(ercW.reduce((a, b) => a + b, 0)).toBeCloseTo(1, 8);
      for (const share of decomp.riskShares) {
        expect(share).toBeCloseTo(0.25, 2);
      }
    });

    it('penalizes excessive leverage under 2022 rate-hike & inflation shock', () => {
      const modest = analyzeRiskParity({
        weightsPct: [20, 40, 20, 20],
        leverageMultiplier: 1.2,
        riskFreeRate: 0.045,
        financingSpread: 0.01,
        regime: 'growth-down-infl-up-2022',
      });
      const overlevered = analyzeRiskParity({
        weightsPct: [20, 40, 20, 20],
        leverageMultiplier: 3.0,
        riskFreeRate: 0.045,
        financingSpread: 0.01,
        regime: 'growth-down-infl-up-2022',
      });
      expect(overlevered.regimePortfolioReturnPct).toBeLessThan(modest.regimePortfolioReturnPct);
      expect(overlevered.financingCostDragPct).toBeGreaterThan(modest.financingCostDragPct);
    });
  });

  describe('L08 factorInvesting', () => {
    it('computes exact Fama-French additive expected excess return minus fee drag', () => {
      const res = simulateFactorPortfolio({
        betaMarket: 1.0,
        betaSize: 0.5,
        betaValue: 0.5,
        betaQuality: 0.25,
        betaTerm: 0,
        betaDefault: 0,
        annualFeeRate: 0.002,
        abandonmentPainThreshold: 1.0,
        scenario: 'long-run-equilibrium',
      });
      const expectedSum =
        res.attribution.marketExcessPct +
        res.attribution.sizePremiumPct +
        res.attribution.valuePremiumPct +
        res.attribution.qualityPremiumPct +
        res.attribution.bondFactorPct -
        res.attribution.feeDragPct;
      expect(res.attribution.totalExpectedExcessPct).toBeCloseTo(expectedSum, 8);
      expect(res.trackingErrorAnnualPct).toBeGreaterThan(4);
    });

    it('quantifies behavioral abandonment penalty when selling at the factor winter trough', () => {
      const res = simulateFactorPortfolio({
        betaMarket: 1.0,
        betaSize: 0.9,
        betaValue: 0.9,
        betaQuality: 0,
        betaTerm: 0,
        betaDefault: 0,
        annualFeeRate: 0.003,
        abandonmentPainThreshold: 0.12,
        scenario: 'value-winter-10y',
      });
      expect(res.didInvestorAbandon).toBe(true);
      expect(res.abandonmentPenaltyDollars).toBeGreaterThan(10_000);
      expect(res.behavioralTerminalWealth).toBeLessThan(res.disciplinedTerminalWealth);
    });
  });

  describe('L09 sequenceAndWithdrawal', () => {
    it('demonstrates identical market CAGR with opposite terminal wealth under early-crash vs early-boom', () => {
      const base = {
        initialPortfolio: 1_000_000,
        initialWithdrawalRate: 0.05,
        equityWeight: 0.6,
        horizonYears: 35,
        inflationRate: 0.025,
        lowYieldReturnPenalty: 0.005,
        ruleType: 'fixed-real' as const,
        guardrailCeiling: 0.05,
        guardrailFloor: 0.025,
      };
      const earlyCrash = simulateRetirementWithdrawal({ ...base, sequenceMode: 'early-crash' });
      const earlyBoom = simulateRetirementWithdrawal({ ...base, sequenceMode: 'early-boom' });

      // Underlying market path has identical arithmetic mean and geometric CAGR!
      expect(earlyCrash.arithmeticMeanRealReturnPct).toBeCloseTo(
        earlyBoom.arithmeticMeanRealReturnPct,
        8,
      );
      expect(earlyCrash.geometricMarketCagrPct).toBeCloseTo(earlyBoom.geometricMarketCagrPct, 8);
      // Yet decumulation outcomes diverge dramatically
      expect(earlyCrash.terminalRealBalance).toBeLessThan(earlyBoom.terminalRealBalance);
    });

    it('improves survival probability substantially with dynamic guardrails vs rigid fixed-real spending', () => {
      const common = {
        initialPortfolio: 1_000_000,
        initialWithdrawalRate: 0.05,
        equityWeight: 0.5,
        horizonYears: 35,
        inflationRate: 0.028,
        lowYieldReturnPenalty: 0.005,
        sequenceMode: 'early-crash' as const,
        guardrailCeiling: 0.05,
        guardrailFloor: 0.025,
      };
      const fixed = simulateRetirementWithdrawal({ ...common, ruleType: 'fixed-real' });
      const dynamic = simulateRetirementWithdrawal({ ...common, ruleType: 'dynamic-guardrail' });
      expect(dynamic.estimatedSuccessProbPct).toBeGreaterThan(fixed.estimatedSuccessProbPct + 15);
    });

    it('reproduces Vanguard 1973 vs 1974 sequence paradox (50/50, 35y, 5% fixed-real) and constant real spending without upward drift', () => {
      const vanguardBase = {
        initialPortfolio: 1_000_000,
        initialWithdrawalRate: 0.05,
        equityWeight: 0.5,
        horizonYears: 35,
        inflationRate: 0.04,
        lowYieldReturnPenalty: 0,
        ruleType: 'fixed-real' as const,
        guardrailCeiling: 0.05,
        guardrailFloor: 0.025,
      };
      const r1973 = simulateRetirementWithdrawal({
        ...vanguardBase,
        sequenceMode: 'historical-1973',
      });
      const r1974 = simulateRetirementWithdrawal({
        ...vanguardBase,
        sequenceMode: 'historical-1974',
      });

      // Year 0 has not withdrawn yet; fixed-real holds constant $50,000 real spending while solvent
      expect(r1974.points[0].realSpending).toBe(0);
      for (let y = 1; y <= 35; y += 1) {
        expect(r1974.points[y].realSpending).toBeCloseTo(50_000, 6);
      }

      // 1973 retiree has slightly higher 35-year geometric real return (~5.23% vs ~5.10%)
      expect(r1973.geometricMarketCagrPct).toBeGreaterThan(r1974.geometricMarketCagrPct);
      expect(r1973.geometricMarketCagrPct).toBeCloseTo(5.23, 1);
      expect(r1974.geometricMarketCagrPct).toBeCloseTo(5.1, 1);

      // Yet 1973 depletes around Year 23 while 1974 survives with ~20%-30% initial real wealth
      expect(r1973.depletedYear).toBe(23);
      expect(r1973.terminalRealBalance).toBe(0);
      expect(r1974.depletedYear).toBeNull();
      expect(r1974.terminalRealBalance).toBeGreaterThanOrEqual(200_000);
      expect(r1974.terminalRealBalance).toBeLessThanOrEqual(300_000);
    });
  });

  describe('L10 behavioralIps', () => {
    it('shows monotonic compounding destruction as missedBestDays increases', () => {
      const m0 = computeMissedBestDaysTerminalWealth(100_000, 0, 20);
      const m10 = computeMissedBestDaysTerminalWealth(100_000, 10, 20);
      const m25 = computeMissedBestDaysTerminalWealth(100_000, 25, 20);
      expect(m0.afterMissing).toBeCloseTo(m0.stayInvested, 6);
      expect(m10.afterMissing).toBeLessThan(m0.afterMissing);
      expect(m25.afterMissing).toBeLessThan(m10.afterMissing);
      expect(m10.lossPct).toBeGreaterThan(30);
    });

    it('rewards higher savings rate, 6m emergency buffer, zero toxic debt, and written IPS rules', () => {
      const fragile = evaluateBehavioralIps({
        investableAssets: 100_000,
        monthlyExpenses: 5_000,
        emergencyFundDollars: 5_000,
        highInterestDebtDollars: 25_000,
        targetEquityWeight: 0.95,
        maxTolerableDrawdown: 0.25,
        savingsRate: 0.05,
        missedBestDaysCount: 15,
        enableMechanicalStopLoss: true,
        hasWrittenIpsRules: false,
      });
      const fortress = evaluateBehavioralIps({
        investableAssets: 100_000,
        monthlyExpenses: 5_000,
        emergencyFundDollars: 35_000,
        highInterestDebtDollars: 0,
        targetEquityWeight: 0.45,
        maxTolerableDrawdown: 0.28,
        savingsRate: 0.22,
        missedBestDaysCount: 0,
        enableMechanicalStopLoss: false,
        hasWrittenIpsRules: true,
      });
      expect(fragile.ipsResilienceScore).toBeLessThan(35);
      expect(fortress.ipsResilienceScore).toBeGreaterThan(90);
      expect(fortress.retirementReadinessScore).toBeGreaterThan(fragile.retirementReadinessScore);
    });
  });
});
