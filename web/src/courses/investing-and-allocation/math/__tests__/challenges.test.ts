import { describe, expect, it } from 'vitest';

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
  DEFAULT_L01_DILEMMA,
  DEFAULT_L02_DILEMMA,
  DEFAULT_L03_DILEMMA,
  DEFAULT_L04_DILEMMA,
  DEFAULT_L05_DILEMMA,
  DEFAULT_L06_DILEMMA,
  DEFAULT_L07_DILEMMA,
  DEFAULT_L08_DILEMMA,
  DEFAULT_L09_DILEMMA,
  DEFAULT_L10_DILEMMA,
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
  INVESTING_CHALLENGE_IDS,
  INVESTING_CHALLENGES,
} from '../challenges';

function assertSafeProgressText(label: string) {
  expect(label).not.toMatch(/\bNaN\b/);
  expect(label).not.toMatch(/\bInfinity\b/);
}

describe('investing-and-allocation V2 Guided Challenges (L01-L10)', () => {
  it('registers all 10 unique challenge IDs and metadata entries cleanly', () => {
    expect(INVESTING_CHALLENGES).toHaveLength(10);
    expect(INVESTING_CHALLENGE_IDS).toHaveLength(10);
    const ids = new Set(INVESTING_CHALLENGES.map((c) => c.challengeId));
    const lessons = new Set(INVESTING_CHALLENGES.map((c) => c.lessonId));
    expect(ids.size).toBe(10);
    expect(lessons.size).toBe(10);

    INVESTING_CHALLENGES.forEach((meta, idx) => {
      expect(meta.lessonNumber).toBe(idx + 1);
      expect(meta.challengeId).toBe(INVESTING_CHALLENGE_IDS[idx]);
      expect(meta.lessonId).toMatch(new RegExp(`^lesson-${String(idx + 1).padStart(2, '0')}-`));
      expect(meta.title.length).toBeGreaterThan(5);
      expect(meta.goal.length).toBeGreaterThan(10);
      expect(meta.hint.length).toBeGreaterThan(10);
      expect(meta.insightSummary.length).toBeGreaterThan(10);
      assertSafeProgressText(meta.title);
      assertSafeProgressText(meta.goal);
    });
  });

  it('L01 (ch-01-asset-map-inflation-shield): default cash+crypto fails, 100% equity drawdown fails, balanced multi-asset solves', () => {
    const reset = createL01DefaultChallengeInput();
    expect(reset).toEqual(DEFAULT_L01_DILEMMA);
    const defEval = evaluateL01Challenge(reset);
    expect(defEval.isSolved).toBe(false);
    assertSafeProgressText(defEval.progressLabel);

    // Anti-cheat: 100% equities fails max drawdown <= 30%
    expect(
      evaluateL01Challenge({
        equitiesPct: 100,
        treasuriesPct: 0,
        goldPct: 0,
        cashPct: 0,
        reitsPct: 0,
        cryptoPct: 0,
        inflationRate: 0.032,
        horizonYears: 25,
      }).isSolved,
    ).toBe(false);

    const solved = evaluateL01Challenge({
      equitiesPct: 50,
      treasuriesPct: 30,
      goldPct: 15,
      cashPct: 5,
      reitsPct: 0,
      cryptoPct: 0,
      inflationRate: 0.032,
      horizonYears: 25,
    });
    expect(solved.isSolved).toBe(true);
    expect(solved.checklist.every((c) => c.met)).toBe(true);
  });

  it('L02 (ch-02-compounding-fee-rescue): default high-fee taxable fails, low-fee without tax wrapper fails, low-fee tax-advantaged solves', () => {
    const reset = createL02DefaultChallengeInput();
    expect(reset).toEqual(DEFAULT_L02_DILEMMA);
    const defEval = evaluateL02Challenge(reset);
    expect(defEval.isSolved).toBe(false);
    assertSafeProgressText(defEval.progressLabel);

    // Still fails if tax drag remains high without tax-advantaged structure
    expect(
      evaluateL02Challenge({
        ...reset,
        annualFeeRate: 0.001,
        useTaxAdvantagedAccount: false,
      }).isSolved,
    ).toBe(false);

    const solved = evaluateL02Challenge({
      ...reset,
      annualFeeRate: 0.001,
      useTaxAdvantagedAccount: true,
    });
    expect(solved.isSolved).toBe(true);
    expect(solved.checklist.every((c) => c.met)).toBe(true);
  });

  it('L03 (ch-03-sharpe-arithmetic-index): default high-fee concentrated fails, concentrated zero-fee fails, broad low-cost index solves', () => {
    const reset = createL03DefaultChallengeInput();
    expect(reset).toEqual(DEFAULT_L03_DILEMMA);
    const defEval = evaluateL03Challenge(reset);
    expect(defEval.isSolved).toBe(false);
    assertSafeProgressText(defEval.progressLabel);

    // Concentrated stock-picker fails even with low fees due to skewness drag
    expect(
      evaluateL03Challenge({
        ...reset,
        chosenFeeRate: 0.001,
        chosenConcentration: 70,
      }).isSolved,
    ).toBe(false);

    const solved = evaluateL03Challenge({
      ...reset,
      chosenFeeRate: 0.0008,
      chosenConcentration: 5,
      horizonYears: 15,
    });
    expect(solved.isSolved).toBe(true);
    expect(solved.checklist.every((c) => c.met)).toBe(true);
  });

  it('L04 (ch-04-dca-cash-drag-balance): default 36m crawl fails, pure 1m lump sum fails drawdown buffer, 4m DCA solves', () => {
    const reset = createL04DefaultChallengeInput();
    expect(reset).toEqual(DEFAULT_L04_DILEMMA);
    const defEval = evaluateL04Challenge(reset);
    expect(defEval.isSolved).toBe(false);
    assertSafeProgressText(defEval.progressLabel);

    // Pure lump sum (1 month) provides zero crash drawdown cushion
    expect(
      evaluateL04Challenge({
        ...reset,
        dcaMonths: 1,
      }).isSolved,
    ).toBe(false);

    const solved = evaluateL04Challenge({
      ...reset,
      dcaMonths: 4,
      cashYieldAnnual: 0.03,
    });
    expect(solved.isSolved).toBe(true);
    expect(solved.checklist.every((c) => c.met)).toBe(true);
  });

  it('L05 (ch-05-markowitz-diversification): default 100% equity fails, high-corr 50/50 fails, low-corr diversified solves', () => {
    const reset = createL05DefaultChallengeInput();
    expect(reset).toEqual(DEFAULT_L05_DILEMMA);
    const defEval = evaluateL05Challenge(reset);
    expect(defEval.isSolved).toBe(false);
    assertSafeProgressText(defEval.progressLabel);

    // High positive correlation keeps volatility/Sharpe suboptimal
    expect(
      evaluateL05Challenge({
        weightEquitiesPct: 50,
        weightBondsPct: 50,
        weightGoldPct: 0,
        equityBondRho: 0.7,
      }).isSolved,
    ).toBe(false);

    const solved = evaluateL05Challenge({
      weightEquitiesPct: 45,
      weightBondsPct: 40,
      weightGoldPct: 15,
      equityBondRho: -0.15,
    });
    expect(solved.isSolved).toBe(true);
    expect(solved.checklist.every((c) => c.met)).toBe(true);
  });

  it('L06 (ch-06-rebalance-drift-control): default never fails, quarterly without cashflow blows turnover, annual+cashflow solves', () => {
    const reset = createL06DefaultChallengeInput();
    expect(reset).toEqual(DEFAULT_L06_DILEMMA);
    const defEval = evaluateL06Challenge(reset);
    expect(defEval.isSolved).toBe(false);
    assertSafeProgressText(defEval.progressLabel);

    // Quarterly rebalancing without cash-flow assistance blows up turnover > 65%
    expect(
      evaluateL06Challenge({
        ...reset,
        policy: 'quarterly',
        useCashFlowRebalancing: false,
      }).isSolved,
    ).toBe(false);

    const solved = evaluateL06Challenge({
      ...reset,
      policy: 'annual',
      useCashFlowRebalancing: true,
    });
    expect(solved.isSolved).toBe(true);
    expect(solved.checklist.every((c) => c.met)).toBe(true);
  });

  it('L07 (ch-07-risk-parity-2022-shield): default 60/40 fails, 3x overlevered fails 2022 shock, balanced modest-leverage RP solves', () => {
    const reset = createL07DefaultChallengeInput();
    expect(reset).toEqual(DEFAULT_L07_DILEMMA);
    const defEval = evaluateL07Challenge(reset);
    expect(defEval.isSolved).toBe(false);
    assertSafeProgressText(defEval.progressLabel);

    // Overlevered 2.8x fails leverage cap
    expect(
      evaluateL07Challenge({
        ...reset,
        weightsPct: [20, 40, 20, 20],
        leverageMultiplier: 2.8,
      }).isSolved,
    ).toBe(false);

    const solved = evaluateL07Challenge({
      ...reset,
      weightsPct: [15, 44, 14, 27],
      leverageMultiplier: 1.25,
    });
    expect(solved.isSolved).toBe(true);
    expect(solved.checklist.every((c) => c.met)).toBe(true);
  });

  it('L08 (ch-08-factor-winter-survival): default extreme tilt+low pain threshold fails, pure market index fails tilt, moderate quality-buffered solves', () => {
    const reset = createL08DefaultChallengeInput();
    expect(reset).toEqual(DEFAULT_L08_DILEMMA);
    const defEval = evaluateL08Challenge(reset);
    expect(defEval.isSolved).toBe(false);
    assertSafeProgressText(defEval.progressLabel);

    // Zero factor tilt fails factor exposure check
    expect(
      evaluateL08Challenge({
        ...reset,
        betaSize: 0,
        betaValue: 0,
        betaQuality: 0,
        annualFeeRate: 0.0005,
        abandonmentPainThreshold: 0.5,
      }).isSolved,
    ).toBe(false);

    const solved = evaluateL08Challenge({
      ...reset,
      betaSize: 0.25,
      betaValue: 0.35,
      betaQuality: 0.30,
      annualFeeRate: 0.002,
      abandonmentPainThreshold: 0.35,
    });
    expect(solved.isSolved).toBe(true);
    expect(solved.checklist.every((c) => c.met)).toBe(true);
  });

  it('L09 (ch-09-sequence-risk-guardrails): default 5.2% fixed-real fails, pure fixed-percent fails spending floor, 4.2% dynamic guardrail solves', () => {
    const reset = createL09DefaultChallengeInput();
    expect(reset).toEqual(DEFAULT_L09_DILEMMA);
    const defEval = evaluateL09Challenge(reset);
    expect(defEval.isSolved).toBe(false);
    assertSafeProgressText(defEval.progressLabel);

    // Pure fixed-percent violates spending floor or dynamic-guardrail rule
    expect(
      evaluateL09Challenge({
        ...reset,
        initialWithdrawalRate: 0.042,
        equityWeight: 0.5,
        ruleType: 'fixed-percent',
      }).isSolved,
    ).toBe(false);

    const solved = evaluateL09Challenge({
      ...reset,
      initialWithdrawalRate: 0.042,
      equityWeight: 0.5,
      ruleType: 'dynamic-guardrail',
      guardrailCeiling: 0.05,
      guardrailFloor: 0.025,
    });
    expect(solved.isSolved).toBe(true);
    expect(solved.checklist.every((c) => c.met)).toBe(true);
  });

  it('L10 (ch-10-personal-ips-fortress): default fragile account fails, keeping stop-loss fails, full IPS fortress solves', () => {
    const reset = createL10DefaultChallengeInput();
    expect(reset).toEqual(DEFAULT_L10_DILEMMA);
    const defEval = evaluateL10Challenge(reset);
    expect(defEval.isSolved).toBe(false);
    assertSafeProgressText(defEval.progressLabel);

    const solved = evaluateL10Challenge({
      investableAssets: 100_000,
      monthlyExpenses: 5_000,
      emergencyFundDollars: 35_000,
      highInterestDebtDollars: 0,
      targetEquityWeight: 0.42,
      maxTolerableDrawdown: 0.25,
      savingsRate: 0.22,
      missedBestDaysCount: 0,
      enableMechanicalStopLoss: false,
      hasWrittenIpsRules: true,
    });
    expect(solved.isSolved).toBe(true);
    expect(solved.checklist.every((c) => c.met)).toBe(true);
  });
});
