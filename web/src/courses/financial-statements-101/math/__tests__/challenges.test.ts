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
  FS101_CHALLENGE_IDS,
  FS101_CHALLENGES,
  L03_DEFAULT_CHALLENGE_INPUT,
  L04_DEFAULT_CHALLENGE_INPUT,
  L06_DEFAULT_CHALLENGE_INPUT,
  L07_DEFAULT_CHALLENGE_INPUT,
  L08_DEFAULT_CHALLENGE_INPUT,
  L09_DEFAULT_CHALLENGE_INPUT,
  L10_DEFAULT_CHALLENGE_INPUT,
} from '../challenges';
import { DEFAULT_MILK_TEA_CRUNCH_ACTIONS, type MilkTeaTransactionInput } from '../accountingEquation';
import { DEFAULT_L02_CHALLENGE_INPUT } from '../accrualVsCash';
import { DEFAULT_L05_FAKE_CASH_COW } from '../cashFlowFcf';

describe('financial-statements-101 V2 Guided Challenges (L01-L10)', () => {
  it('registers all 10 unique challenge IDs and metadata entries cleanly', () => {
    expect(FS101_CHALLENGES).toHaveLength(10);
    expect(FS101_CHALLENGE_IDS).toHaveLength(10);
    const ids = new Set(FS101_CHALLENGES.map((c) => c.challengeId));
    const lessons = new Set(FS101_CHALLENGES.map((c) => c.lessonId));
    expect(ids.size).toBe(10);
    expect(lessons.size).toBe(10);

    FS101_CHALLENGES.forEach((meta, idx) => {
      expect(meta.lessonNumber).toBe(idx + 1);
      expect(meta.challengeId).toBe(FS101_CHALLENGE_IDS[idx]);
      expect(meta.title.length).toBeGreaterThan(5);
      expect(meta.goal.length).toBeGreaterThan(10);
      expect(meta.hint.length).toBeGreaterThan(10);
      expect(meta.insightSummary.length).toBeGreaterThan(10);
    });
  });

  it('L01 (ch-01-milk-tea-survival): default crunch fails, balanced cash-safe operations solve, mid-run cash < 0 fails, reset matches initial', () => {
    const resetInput = createL01DefaultChallengeInput();
    expect(resetInput.transactions).toEqual(DEFAULT_MILK_TEA_CRUNCH_ACTIONS);
    const def = evaluateL01Challenge(resetInput);
    expect(def.isSolved).toBe(false);

    const solvedTxs: MilkTeaTransactionInput[] = [
      { id: 's1', label: 'Raise Capital', type: 'raise_capital', amount: 35000 },
      { id: 's2', label: 'Equipment', type: 'buy_equipment', amount: 18000 },
      { id: 's3', label: 'Buy Inv Credit', type: 'buy_inventory_credit', amount: 12000 },
      { id: 's4', label: 'Sell Cash', type: 'sell_drinks_cash', amount: 40000, cogs: 10000 },
      { id: 's5', label: 'Pay AP', type: 'pay_ap', amount: 12000 },
      { id: 's6', label: 'Rent & Wages', type: 'pay_rent_wages', amount: 7000 },
      { id: 's7', label: 'Depreciation', type: 'record_depreciation', amount: 1000 },
    ];
    const solved = evaluateL01Challenge({ transactions: solvedTxs });
    expect(solved.isSolved).toBe(true);
    expect(solved.checklist.every((item) => item.met)).toBe(true);

    // Shortcut/boundary failure: ends with plenty of cash after collecting AR, yet cash dipped negative mid-run
    const midRunDip: MilkTeaTransactionInput[] = [
      { id: 'd1', label: 'Capital', type: 'raise_capital', amount: 25000 },
      { id: 'd2', label: 'Equipment', type: 'buy_equipment', amount: 28000 }, // cash drops to -3,000!
      { id: 'd3', label: 'Inv Credit', type: 'buy_inventory_credit', amount: 10000 },
      { id: 'd4', label: 'Sell Cash', type: 'sell_drinks_cash', amount: 40000, cogs: 10000 },
      { id: 'd5', label: 'OpEx', type: 'pay_rent_wages', amount: 5000 },
    ];
    const dipEval = evaluateL01Challenge({ transactions: midRunDip });
    expect(dipEval.simulation.final.balanceSheet.cash).toBeGreaterThanOrEqual(10000);
    expect(dipEval.simulation.final.incomeStatement.netIncome).toBeGreaterThanOrEqual(20000);
    expect(dipEval.isSolved).toBe(false);
  });

  it('L02 (ch-02-fix-cash-divergence): default growth bleed fails, working-capital discipline solves, zero-growth cheat fails, reset matches initial', () => {
    const resetInput = createL02DefaultChallengeInput();
    expect(resetInput).toEqual(DEFAULT_L02_CHALLENGE_INPUT);
    expect(evaluateL02Challenge(resetInput).isSolved).toBe(false);

    const solved = evaluateL02Challenge({
      ...resetInput,
      annualGrowthRate: 0.2,
      dso: 35,
      dio: 30,
      dpo: 45,
    });
    expect(solved.isSolved).toBe(true);
    expect(solved.checklist.every((item) => item.met)).toBe(true);

    // Anti-cheat failure: slashing revenue growth to 0%
    const zeroGrowthCheat = evaluateL02Challenge({
      ...resetInput,
      annualGrowthRate: 0,
      dso: 20,
      dio: 20,
    });
    expect(zeroGrowthCheat.isSolved).toBe(false);
  });

  it('L03 (ch-03-strip-one-time-fluff): default fails, full stripping + trap tagging solves, partial switches or false-flagging C fails, reset matches initial', () => {
    const resetInput = createL03DefaultChallengeInput();
    expect(resetInput).toEqual(L03_DEFAULT_CHALLENGE_INPUT);
    expect(evaluateL03Challenge(resetInput).isSolved).toBe(false);

    const solved = evaluateL03Challenge({
      selectedWinnerId: 'distorted-c',
      flaggedTrapIds: ['distorted-a', 'distorted-b'],
      strippedOneTimeGain: true,
      strippedSbcAddBack: true,
      reversedCapitalizedOpex: true,
    });
    expect(solved.isSolved).toBe(true);
    expect(solved.checklist.every((item) => item.met)).toBe(true);

    // Partial failure: forgetting one adjustment switch or falsely flagging C
    const missingSwitch = evaluateL03Challenge({
      selectedWinnerId: 'distorted-c',
      flaggedTrapIds: ['distorted-a', 'distorted-b'],
      strippedOneTimeGain: true,
      strippedSbcAddBack: false,
      reversedCapitalizedOpex: true,
    });
    expect(missingSwitch.isSolved).toBe(false);

    const falseFlag = evaluateL03Challenge({
      selectedWinnerId: 'distorted-c',
      flaggedTrapIds: ['distorted-a', 'distorted-b', 'distorted-c'],
      strippedOneTimeGain: true,
      strippedSbcAddBack: true,
      reversedCapitalizedOpex: true,
    });
    expect(falseFlag.isSolved).toBe(false);
  });

  it('L04 (ch-04-survive-liquidity-crunch): default stressed firm fails, equity+refi+paydown solves, zero-shock cheat fails, reset matches initial', () => {
    const resetInput = createL04DefaultChallengeInput();
    expect(resetInput).toEqual(L04_DEFAULT_CHALLENGE_INPUT);
    expect(evaluateL04Challenge(resetInput).isSolved).toBe(false);

    const solved = evaluateL04Challenge({
      action: {
        equityCashInjection: 320,
        refinanceShortToLong: 160,
        payDownDebtWithCash: 240,
      },
    });
    expect(solved.isSolved).toBe(true);
    expect(solved.checklist.every((item) => item.met)).toBe(true);

    // Anti-cheat failure: trying to turn off the stress shock
    const noShockCheat = evaluateL04Challenge({
      action: {
        equityCashInjection: 150,
        refinanceShortToLong: 150,
        payDownDebtWithCash: 100,
      },
      shock: {
        ebitShockPct: 0,
        interestRateJumpBps: 0,
        goodwillImpairmentPct: 0,
      },
    });
    expect(noShockCheat.isSolved).toBe(false);
  });

  it('L05 (ch-05-spot-fake-cash-cow): default fake cash cow fails, real sustainable cash cow solves, debt-funded payout fails, reset matches initial', () => {
    const resetInput = createL05DefaultChallengeInput();
    expect(resetInput).toEqual(DEFAULT_L05_FAKE_CASH_COW);
    expect(evaluateL05Challenge(resetInput).isSolved).toBe(false);

    const solved = evaluateL05Challenge({
      ebit: 220,
      interestExpense: 15,
      taxRate: 0.25,
      da: 80,
      capex: 90,
      deltaNwc: 10,
      maintenanceCapex: 80,
      netBorrowing: -10,
      dividendsPaid: 60,
      buybacks: 30,
      beginningCash: 50,
    });
    expect(solved.isSolved).toBe(true);
    expect(solved.checklist.every((item) => item.met)).toBe(true);

    // Boundary failure: adequate CapEx & payout <= FCFF, yet funded with net borrowing > 0
    const debtFunded = evaluateL05Challenge({
      ebit: 220,
      interestExpense: 15,
      taxRate: 0.25,
      da: 80,
      capex: 90,
      deltaNwc: 10,
      maintenanceCapex: 80,
      netBorrowing: 25,
      dividendsPaid: 60,
      buybacks: 30,
      beginningCash: 50,
    });
    expect(debtFunded.isSolved).toBe(false);
  });

  it('L06 (ch-06-healthy-roe-target): default over-leveraged state fails, operational excellence solves, debt-juicing fails, reset matches initial', () => {
    const resetInput = createL06DefaultChallengeInput();
    expect(resetInput).toEqual(L06_DEFAULT_CHALLENGE_INPUT);
    expect(evaluateL06Challenge(resetInput).isSolved).toBe(false);

    const solved = evaluateL06Challenge({
      ebitMargin: 0.16,
      assetTurnover: 1.35,
      debtToEquity: 0.8,
      kdPretax: 0.05,
      taxRate: 0.25,
    });
    expect(solved.isSolved).toBe(true);
    expect(solved.checklist.every((item) => item.met)).toBe(true);

    // Shortcut failure: juicing ROE via EM > 2.2x
    const debtJuiced = evaluateL06Challenge({
      ebitMargin: 0.14,
      assetTurnover: 1.3,
      debtToEquity: 1.5, // EM = 2.5x > 2.2x
      kdPretax: 0.05,
      taxRate: 0.25,
    });
    expect(debtJuiced.isSolved).toBe(false);
  });

  it('L07 (ch-07-tame-terminal-value): default high-TV story stock fails, grounded DCF solves, near-singularity fails, reset matches initial', () => {
    const resetInput = createL07DefaultChallengeInput();
    expect(resetInput).toEqual(L07_DEFAULT_CHALLENGE_INPUT);
    expect(evaluateL07Challenge(resetInput).isSolved).toBe(false);

    const solved = evaluateL07Challenge({
      ...resetInput,
      explicitGrowthRate: 0.08,
      wacc: 0.1,
      terminalGrowth: 0.025,
    });
    expect(solved.isSolved).toBe(true);
    expect(solved.checklist.every((item) => item.met)).toBe(true);

    // Boundary failure: WACC - g < 3.5%
    const tightSpread = evaluateL07Challenge({
      ...resetInput,
      explicitGrowthRate: 0.08,
      wacc: 0.075,
      terminalGrowth: 0.045,
    });
    expect(tightSpread.isSolved).toBe(false);
  });

  it('L08 (ch-08-avoid-cyclical-pe-trap): default fails, double diagnostic lenses + trap flagging + compounder pick solves, skipping lenses fails, reset matches initial', () => {
    const resetInput = createL08DefaultChallengeInput();
    expect(resetInput).toEqual(L08_DEFAULT_CHALLENGE_INPUT);
    expect(evaluateL08Challenge(resetInput).isSolved).toBe(false);

    const solved = evaluateL08Challenge({
      useNormalizedBasis: true,
      deductMaintCapex: true,
      selectedCandidateId: 'quality-compounder',
      flaggedTrapIds: ['cyclical-peak', 'marginless-ps'],
    });
    expect(solved.isSolved).toBe(true);
    expect(solved.checklist.every((item) => item.met)).toBe(true);

    // Shortcut failure: picking right stock without enabling diagnostic lenses or flagging traps
    const blindGuess = evaluateL08Challenge({
      useNormalizedBasis: false,
      deductMaintCapex: false,
      selectedCandidateId: 'quality-compounder',
      flaggedTrapIds: [],
    });
    expect(blindGuess.isSolved).toBe(false);
  });

  it('L09 (ch-09-escape-growth-trap): default value-destroying empire fails, ROIC > WACC + positive EVA solves, cutting growth alone fails, reset matches initial', () => {
    const resetInput = createL09DefaultChallengeInput();
    expect(resetInput).toEqual(L09_DEFAULT_CHALLENGE_INPUT);
    expect(evaluateL09Challenge(resetInput).isSolved).toBe(false);

    const solved = evaluateL09Challenge({
      ...resetInput,
      roicStage1: 0.15,
      roicTerminal: 0.14,
      growthStage1: 0.1,
      growthTerminal: 0.03,
    });
    expect(solved.isSolved).toBe(true);
    expect(solved.checklist.every((item) => item.met)).toBe(true);

    // Boundary failure: setting growth to 0 while ROIC stays at 6% < WACC 10%
    const stagnantDestruction = evaluateL09Challenge({
      ...resetInput,
      growthStage1: 0,
      growthTerminal: 0,
    });
    expect(stagnantDestruction.isSolved).toBe(false);
  });

  it('L10 (ch-10-audit-three-companies): default fails, accurate audit + calibrated cutoff + triggered probe solves, false-accusation cutoff fails, reset matches initial', () => {
    const resetInput = createL10DefaultChallengeInput();
    expect(resetInput).toEqual(L10_DEFAULT_CHALLENGE_INPUT);
    expect(evaluateL10Challenge(resetInput).isSolved).toBe(false);

    const solved = evaluateL10Challenge({
      classifications: {
        alpha: 'accrual-manipulator',
        beta: 'capex-distorted',
        gamma: 'clean-growth',
      },
      alertThreshold: -1.78,
      probeIndices: {
        dsri: 1.65,
        gmi: 1.2,
        aqi: 1.3,
        sgi: 1.28,
        depi: 1.1,
        sgai: 0.95,
        lvgi: 1.1,
        tata: 0.12,
      },
    });
    expect(solved.isSolved).toBe(true);
    expect(solved.checklist.every((item) => item.met)).toBe(true);

    // Boundary failure: cutoff too strict (-2.60) falsely flags Gamma
    const falseAccusation = evaluateL10Challenge({
      classifications: {
        alpha: 'accrual-manipulator',
        beta: 'capex-distorted',
        gamma: 'clean-growth',
      },
      alertThreshold: -2.6,
      probeIndices: {
        dsri: 1.65,
        gmi: 1.2,
        aqi: 1.3,
        sgi: 1.28,
        depi: 1.1,
        sgai: 0.95,
        lvgi: 1.1,
        tata: 0.12,
      },
    });
    expect(falseAccusation.isSolved).toBe(false);

    // Boundary failure: probe stays benign (M <= -1.78)
    const unflaggedProbe = evaluateL10Challenge({
      classifications: {
        alpha: 'accrual-manipulator',
        beta: 'capex-distorted',
        gamma: 'clean-growth',
      },
      alertThreshold: -1.78,
      probeIndices: { ...resetInput.probeIndices },
    });
    expect(unflaggedProbe.isSolved).toBe(false);
  });
});
