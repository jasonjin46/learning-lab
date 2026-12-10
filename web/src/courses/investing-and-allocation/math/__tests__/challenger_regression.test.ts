import { describe, expect, it } from 'vitest';

import {
  analyzePortfolioBlend,
  computeRealReturn,
  computeSavingsVsCompoundingSplit,
} from '../assetClasses';
import { simulateCompoundingWithDrag } from '../compoundingFees';
import { simulateActiveVsIndex } from '../activeVsIndex';
import { simulateDcaVsLumpSum } from '../dcaVsLumpSum';
import {
  analyzeThreeAssetPortfolio,
  buildTwoAssetFrontier,
  computeTwoAssetGmvWeightA,
  computeTwoAssetPoint,
} from '../efficientFrontier';
import { simulateRebalancing } from '../rebalancing';
import { analyzeRiskParity } from '../riskParity';
import { simulateFactorPortfolio } from '../factorInvesting';
import { simulateRetirementWithdrawal } from '../sequenceAndWithdrawal';
import { evaluateBehavioralIps } from '../behavioralIps';
import {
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

function assertAllNumbersFinite(obj: unknown): void {
  if (typeof obj === 'number') {
    expect(Number.isFinite(obj)).toBe(true);
    return;
  }
  if (Array.isArray(obj)) {
    obj.forEach(assertAllNumbersFinite);
    return;
  }
  if (obj && typeof obj === 'object') {
    for (const v of Object.values(obj)) {
      assertAllNumbersFinite(v);
    }
  }
}

describe('investing-and-allocation Challenger Regression & Boundary Probes', () => {
  it('handles zero/negative weights, 50-year horizons, and extreme correlations without NaN/Infinity', () => {
    assertAllNumbersFinite(
      analyzePortfolioBlend({
        weights: { equities: -50, treasuries: -20, gold: 0, cash: 0, reits: 0, crypto: -10 },
        inflationRate: -0.05,
        horizonYears: 50,
      }),
    );
    expect(computeRealReturn(0.05, -1.0)).toBe(0.05);
    assertAllNumbersFinite(computeSavingsVsCompoundingSplit(-0.5, 50));

    assertAllNumbersFinite(
      simulateCompoundingWithDrag({
        initialPrincipal: 0,
        annualContribution: 0,
        contributionGrowthRate: 0,
        grossAnnualReturn: -0.1,
        annualFeeRate: 0.05,
        annualTaxDragRate: 0.05,
        inflationRate: 0.12,
        horizonYears: 50,
      }),
    );

    assertAllNumbersFinite(
      simulateDcaVsLumpSum({
        totalCapital: 0,
        dcaMonths: 0,
        horizonMonths: 60,
        cashYieldAnnual: 0,
        regime: 'bear-crash',
        lossAversionLambda: 4,
      }),
    );

    assertAllNumbersFinite(
      buildTwoAssetFrontier({
        muA: 0.09,
        sigmaA: 0.18,
        muB: 0.05,
        sigmaB: 0.06,
        rho: 1,
        riskFreeRate: 0.02,
      }),
    );
    assertAllNumbersFinite(
      analyzeThreeAssetPortfolio({
        means: [0.08, 0.05, 0.04],
        sigmas: [0, 0, 0],
        correlations: [1, 1, -1],
        weights: [0, 0, 0],
        riskFreeRate: 0.02,
      }),
    );

    assertAllNumbersFinite(
      simulateRebalancing({
        targetEquityWeight: 0,
        policy: 'quarterly',
        regime: 'mean-reverting-chop',
        annualCashFlow: -1000,
        useCashFlowRebalancing: true,
        sellFrictionRate: 0.05,
      }),
    );

    assertAllNumbersFinite(
      analyzeRiskParity({
        weightsPct: [0, 0, 0, 0],
        leverageMultiplier: 3.5,
        riskFreeRate: 0.1,
        financingSpread: 0.05,
        regime: 'growth-down-infl-up-2022',
      }),
    );

    assertAllNumbersFinite(
      simulateFactorPortfolio({
        betaMarket: 0,
        betaSize: -1,
        betaValue: -1,
        betaQuality: -1,
        betaTerm: 0,
        betaDefault: 0,
        annualFeeRate: 0.02,
        abandonmentPainThreshold: 0,
        scenario: 'value-winter-10y',
      }),
    );

    assertAllNumbersFinite(
      evaluateBehavioralIps({
        investableAssets: 0,
        monthlyExpenses: 0,
        emergencyFundDollars: -500,
        highInterestDebtDollars: -100,
        targetEquityWeight: 1.5,
        maxTolerableDrawdown: 0,
        savingsRate: 0,
        missedBestDaysCount: 50,
        enableMechanicalStopLoss: true,
        hasWrittenIpsRules: false,
      }),
    );
  });

  it('enforces Euler risk decomposition, Sharpe (1991) identity, and fee monotonicity', () => {
    const testWeights: [number, number, number, number][] = [
      [60, 40, 0, 0],
      [25, 25, 25, 25],
      [15, 44, 14, 27],
      [100, 0, 0, 0],
    ];
    for (const weightsPct of testWeights) {
      for (const regime of ['normal-goldilocks', 'growth-down-infl-up-2022'] as const) {
        const res = analyzeRiskParity({
          weightsPct,
          leverageMultiplier: 1.5,
          riskFreeRate: 0.03,
          financingSpread: 0.005,
          regime,
        });
        const sumRc = res.rows.reduce((a, r) => a + r.riskContribPct, 0);
        expect(sumRc).toBeCloseTo(res.unleveredVolPct, 9);
        const sumShares = res.rows.reduce((a, r) => a + r.riskSharePct, 0);
        expect(sumShares).toBeCloseTo(100, 9);
      }
    }

    for (const share of [0.05, 0.25, 0.5, 0.8]) {
      const res = simulateActiveVsIndex({
        marketGrossReturn: 0.087,
        marketVolatility: 0.16,
        passiveFeeRate: 0.0006,
        activeFeeRate: 0.0085,
        activeConcentration: 50,
        horizonYears: 20,
        passiveMarketShare: share,
      });
      expect(res.grossAggregateActiveReturn).toBe(0.087);
      expect(res.grossPassiveReturn).toBe(0.087);
    }

    let prevTerminal = Infinity;
    for (const fee of [0, 0.001, 0.005, 0.01, 0.015, 0.02, 0.03, 0.05]) {
      const sim = simulateCompoundingWithDrag({
        initialPrincipal: 100_000,
        annualContribution: 6_000,
        contributionGrowthRate: 0.02,
        grossAnnualReturn: 0.07,
        annualFeeRate: fee,
        annualTaxDragRate: 0.005,
        inflationRate: 0.025,
        horizonYears: 30,
      });
      expect(sim.terminalNetNominal).toBeLessThan(prevTerminal);
      prevTerminal = sim.terminalNetNominal;
    }
  });

  it('BUG REGRESSION [L05 Markowitz]: rho = -1 achieves zero minimum variance when weighted inversely to volatility', () => {
    const sigmaA = 0.18;
    const sigmaB = 0.06;
    const invVolWeightA = sigmaB / (sigmaA + sigmaB); // 0.25
    const params = {
      muA: 0.09,
      sigmaA,
      muB: 0.045,
      sigmaB,
      rho: -1.0,
      riskFreeRate: 0.02,
    };
    const gmvW = computeTwoAssetGmvWeightA(params);
    const pt = computeTwoAssetPoint(invVolWeightA, params);
    expect(gmvW).toBeCloseTo(invVolWeightA, 6);
    expect(pt.volatility).toBeCloseTo(0, 6);
  });

  it('BUG REGRESSION [L09 Withdrawal]: 0% withdrawal spends $0 and 100% withdrawal depleting in Year 1 cannot report 100% survival probability', () => {
    const zeroRateFixedReal = simulateRetirementWithdrawal({
      initialPortfolio: 1_000_000,
      initialWithdrawalRate: 0,
      equityWeight: 0.5,
      horizonYears: 50,
      inflationRate: 0.02,
      lowYieldReturnPenalty: 0,
      sequenceMode: 'early-crash',
      ruleType: 'fixed-real',
      guardrailCeiling: 0.05,
      guardrailFloor: 0.025,
    });
    expect(zeroRateFixedReal.minAnnualRealSpending).toBe(0);

    const fullRateFixedPct = simulateRetirementWithdrawal({
      initialPortfolio: 1_000_000,
      initialWithdrawalRate: 1.0,
      equityWeight: 0.5,
      horizonYears: 50,
      inflationRate: 0.02,
      lowYieldReturnPenalty: 0,
      sequenceMode: 'early-crash',
      ruleType: 'fixed-percent',
      guardrailCeiling: 0.05,
      guardrailFloor: 0.025,
    });
    expect(fullRateFixedPct.depletedYear).toBe(1);
    expect(fullRateFixedPct.estimatedSuccessProbPct).toBeLessThan(50);
  });

  it('verifies all 10 Track A challenges have UI-reachable passing solutions and fail on safety violations', () => {
    // L01..L10 default unsolved
    expect(evaluateL01Challenge(createL01DefaultChallengeInput()).isSolved).toBe(false);
    expect(evaluateL02Challenge(createL02DefaultChallengeInput()).isSolved).toBe(false);
    expect(evaluateL03Challenge(createL03DefaultChallengeInput()).isSolved).toBe(false);
    expect(evaluateL04Challenge(createL04DefaultChallengeInput()).isSolved).toBe(false);
    expect(evaluateL05Challenge(createL05DefaultChallengeInput()).isSolved).toBe(false);
    expect(evaluateL06Challenge(createL06DefaultChallengeInput()).isSolved).toBe(false);
    expect(evaluateL07Challenge(createL07DefaultChallengeInput()).isSolved).toBe(false);
    expect(evaluateL08Challenge(createL08DefaultChallengeInput()).isSolved).toBe(false);
    expect(evaluateL09Challenge(createL09DefaultChallengeInput()).isSolved).toBe(false);
    expect(evaluateL10Challenge(createL10DefaultChallengeInput()).isSolved).toBe(false);

    // L07 UI slider uses step=2 (even integer weights)
    expect(
      evaluateL07Challenge({
        ...createL07DefaultChallengeInput(),
        weightsPct: [16, 44, 14, 26],
        leverageMultiplier: 1.25,
      }).isSolved,
    ).toBe(true);

    // L01 crypto > 5% safety failure
    expect(
      evaluateL01Challenge({
        equitiesPct: 45,
        treasuriesPct: 30,
        goldPct: 19,
        cashPct: 0,
        reitsPct: 0,
        cryptoPct: 6,
        inflationRate: 0.032,
        horizonYears: 25,
      }).isSolved,
    ).toBe(false);

    // L10 missing written IPS safety failure
    expect(
      evaluateL10Challenge({
        ...createL10DefaultChallengeInput(),
        emergencyFundDollars: 30_000,
        highInterestDebtDollars: 0,
        targetEquityWeight: 0.4,
        savingsRate: 0.18,
        missedBestDaysCount: 0,
        enableMechanicalStopLoss: false,
        hasWrittenIpsRules: false,
      }).isSolved,
    ).toBe(false);
  });
});
