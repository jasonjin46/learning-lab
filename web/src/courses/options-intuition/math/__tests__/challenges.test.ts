import { describe, expect, it } from 'vitest';
import {
  OPTIONS_CHALLENGE_IDS,
  OPTIONS_CHALLENGES,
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

function assertSafeProgressText(label: string) {
  expect(label).not.toMatch(/\bNaN\b/);
  expect(label).not.toMatch(/\bInfinity\b/);
}

describe('options-intuition V2 Guided Challenges (L01-L10)', () => {
  it('registers all 10 unique challenge IDs and metadata entries cleanly', () => {
    expect(OPTIONS_CHALLENGES).toHaveLength(10);
    expect(OPTIONS_CHALLENGE_IDS).toHaveLength(10);

    const ids = new Set(OPTIONS_CHALLENGES.map((c) => c.challengeId));
    const lessons = new Set(OPTIONS_CHALLENGES.map((c) => c.lessonId));
    expect(ids.size).toBe(10);
    expect(lessons.size).toBe(10);

    OPTIONS_CHALLENGES.forEach((meta, idx) => {
      expect(meta.lessonNumber).toBe(idx + 1);
      expect(meta.challengeId).toBe(OPTIONS_CHALLENGE_IDS[idx]);
      expect(meta.lessonId).toMatch(
        new RegExp(`^lesson-${String(idx + 1).padStart(2, '0')}-`),
      );
      expect(meta.title.length).toBeGreaterThan(5);
      expect(meta.goal.length).toBeGreaterThan(10);
      expect(meta.hint.length).toBeGreaterThan(10);
      expect(meta.insightSummary.length).toBeGreaterThan(10);
      assertSafeProgressText(meta.title);
      assertSafeProgressText(meta.goal);
    });
  });

  it('L01 (ch-01-payoff-asymmetry-escape): default naked short put fails, oversized premium fails, long call solves', () => {
    const def = createL01DefaultChallengeInput();
    const defEval = evaluateL01Challenge(def);
    expect(defEval.isSolved).toBe(false);
    assertSafeProgressText(defEval.progressLabel);

    // Anti-cheat: short call fails
    expect(
      evaluateL01Challenge({ ...def, type: 'call', side: 'short' }).isSolved,
    ).toBe(false);

    // Anti-cheat: long call with huge premium > 15% of spot fails
    expect(
      evaluateL01Challenge({ ...def, type: 'call', side: 'long', premium: 20 }).isSolved,
    ).toBe(false);

    const solved = evaluateL01Challenge({
      ...def,
      type: 'call',
      side: 'long',
      premium: 3.5,
    });
    expect(solved.isSolved).toBe(true);
    expect(solved.checklist.every((c) => c.met)).toBe(true);
  });

  it('L02 (ch-02-parity-arbitrage-lock): default no-arbitrage fails, wrong direction fails, exact parity arb solves', () => {
    const def = createL02DefaultChallengeInput();
    const defEval = evaluateL02Challenge(def);
    expect(defEval.isSolved).toBe(false);
    assertSafeProgressText(defEval.progressLabel);

    // Anti-cheat: wrong arbitrage direction
    expect(
      evaluateL02Challenge({
        ...def,
        chosenDirection: 'buy-call-sell-put-short-stock-lend-pvK',
      }).isSolved,
    ).toBe(false);

    const solved = evaluateL02Challenge({
      ...def,
      chosenDirection: 'sell-call-buy-put-buy-stock-borrow-pvK',
    });
    expect(solved.isSolved).toBe(true);
    expect(solved.checklist.every((c) => c.met)).toBe(true);
  });

  it('L03 (ch-03-binomial-no-arb-invariance): default European Put fails, American Call fails, American Put + invariance solves', () => {
    const def = createL03DefaultChallengeInput();
    const defEval = evaluateL03Challenge(def);
    expect(defEval.isSolved).toBe(false);
    assertSafeProgressText(defEval.progressLabel);

    // Anti-cheat: American Call has 0 early exercise premium when divYield=0
    expect(
      evaluateL03Challenge({
        ...def,
        type: 'call',
        style: 'american',
        verifiedLowPReal: true,
        verifiedHighPReal: true,
      }).isSolved,
    ).toBe(false);

    // Anti-cheat: haven't verified both pReal extremes
    expect(
      evaluateL03Challenge({
        ...def,
        type: 'put',
        style: 'american',
        pReal: 0.2,
        verifiedLowPReal: true,
        verifiedHighPReal: false,
      }).isSolved,
    ).toBe(false);

    const solved = evaluateL03Challenge({
      ...def,
      type: 'put',
      style: 'american',
      pReal: 0.8,
      verifiedLowPReal: true,
      verifiedHighPReal: true,
    });
    expect(solved.isSolved).toBe(true);
    expect(solved.checklist.every((c) => c.met)).toBe(true);
  });

  it('L04 (ch-04-bsm-time-convergence): default 180d fails, high-vol short-DTE fails timeValue floor, 1d ATM normal vol solves', () => {
    const def = createL04DefaultChallengeInput();
    const defEval = evaluateL04Challenge(def);
    expect(defEval.isSolved).toBe(false);
    assertSafeProgressText(defEval.progressLabel);

    // Anti-cheat: 5d with 80% vol keeps high timeValue > 0.60
    expect(
      evaluateL04Challenge({ ...def, timeYears: 5 / 365, vol: 0.8 }).isSolved,
    ).toBe(false);

    const solved = evaluateL04Challenge({
      ...def,
      timeYears: 1 / 365,
      vol: 0.25,
      spot: 100,
    });
    expect(solved.isSolved).toBe(true);
    expect(solved.checklist.every((c) => c.met)).toBe(true);
  });

  it('L05 (ch-05-gamma-explosion): default 30d OTM fails, T=0 expired fails, 1d ATM Gamma >= 0.08 solves', () => {
    const def = createL05DefaultChallengeInput();
    const defEval = evaluateL05Challenge(def);
    expect(defEval.isSolved).toBe(false);
    assertSafeProgressText(defEval.progressLabel);

    // Anti-cheat: T=0 expired has gamma = 0
    expect(
      evaluateL05Challenge({ ...def, spot: 100, timeYears: 0 }).isSolved,
    ).toBe(false);

    const solved = evaluateL05Challenge({
      ...def,
      spot: 100,
      timeYears: 1 / 365,
    });
    expect(solved.isSolved).toBe(true);
    expect(solved.checklist.every((c) => c.met)).toBe(true);
  });

  it('L06 (ch-06-earnings-iv-crush): default OTM call loses despite +4% rally, turning off IV crush fails, Bull Call Spread solves', () => {
    const def = createL06DefaultChallengeInput();
    const defEval = evaluateL06Challenge(def);
    expect(defEval.isSolved).toBe(false);
    expect(defEval.postEarningsPnl).toBeLessThan(0);
    assertSafeProgressText(defEval.progressLabel);

    // Anti-cheat: turning off IV crush
    expect(
      evaluateL06Challenge({ ...def, ivPost: 0.85 }).isSolved,
    ).toBe(false);

    // Anti-cheat: exaggerating stock move to +25%
    expect(
      evaluateL06Challenge({ ...def, spotMovePct: 0.25 }).isSolved,
    ).toBe(false);

    const solved = evaluateL06Challenge({
      ...def,
      strike: 100,
      spreadUpperStrike: 104,
      strategy: 'bull-call-spread',
    });
    expect(solved.isSolved).toBe(true);
    expect(solved.postEarningsPnl).toBeGreaterThan(0.25);
    expect(solved.checklist.every((c) => c.met)).toBe(true);
  });

  it('L07 (ch-07-skew-vix-panic): default flat vol fails, cranking atmVol > 30% fails, tail skew + VIX >= 30 solves', () => {
    const def = createL07DefaultChallengeInput();
    const defEval = evaluateL07Challenge(def);
    expect(defEval.isSolved).toBe(false);
    assertSafeProgressText(defEval.progressLabel);

    // Anti-cheat: raising atmVol to 0.45 without real skew
    expect(
      evaluateL07Challenge({ ...def, atmVol: 0.45 }).isSolved,
    ).toBe(false);

    const solved = evaluateL07Challenge({
      ...def,
      atmVol: 0.2,
      skewSlope: 0.4,
      smileCurvature: 0.25,
      crashTailIntensity: 1.35,
    });
    expect(solved.isSolved).toBe(true);
    expect(solved.putSkew25d).toBeGreaterThanOrEqual(0.1);
    expect(solved.vixIndex).toBeGreaterThanOrEqual(30);
    expect(solved.checklist.every((c) => c.met)).toBe(true);
  });

  it('L08 (ch-08-multileg-iron-condor): default naked short straddle fails, 1-leg fails, 4-leg Iron Condor solves', () => {
    const def = createL08DefaultChallengeInput();
    const defEval = evaluateL08Challenge(def);
    expect(defEval.isSolved).toBe(false);
    assertSafeProgressText(defEval.progressLabel);

    // Anti-cheat: single leg short put fails leg count & delta neutrality
    expect(
      evaluateL08Challenge({ ...def, legs: [def.legs[1]] }).isSolved,
    ).toBe(false);

    const t = 30 / 365;
    const solved = evaluateL08Challenge({
      spot: 100,
      rate: 0.05,
      legs: [
        { id: 'p-long', type: 'put', side: 'long', strike: 88, qty: 1, timeYears: t, vol: 0.25 },
        { id: 'p-short', type: 'put', side: 'short', strike: 94, qty: 1, timeYears: t, vol: 0.25 },
        { id: 'c-short', type: 'call', side: 'short', strike: 106, qty: 1, timeYears: t, vol: 0.25 },
        { id: 'c-long', type: 'call', side: 'long', strike: 112, qty: 1, timeYears: t, vol: 0.25 },
      ],
    });
    expect(solved.isSolved).toBe(true);
    expect(solved.checklist.every((c) => c.met)).toBe(true);
  });

  it('L09 (ch-09-delta-hedging-scalp): default unhedged fails, switching to steady-trend fails, every-step or delta-band solves', () => {
    const def = createL09DefaultChallengeInput();
    const defEval = evaluateL09Challenge(def);
    expect(defEval.isSolved).toBe(false);
    assertSafeProgressText(defEval.progressLabel);

    // Anti-cheat: switching scenario away from choppy-high-rv
    expect(
      evaluateL09Challenge({
        ...def,
        scenario: 'steady-trend',
        rebalanceMode: 'every-step',
      }).isSolved,
    ).toBe(false);

    const solved = evaluateL09Challenge({
      ...def,
      rebalanceMode: 'delta-band',
      deltaBand: 0.08,
      feeBps: 5,
    });
    expect(solved.isSolved).toBe(true);
    expect(solved.checklist.every((c) => c.met)).toBe(true);
  });

  it('L10 (ch-10-tail-survival): default overleveraged naked put liquidates, 0 contracts fails, sized defined-risk spread solves', () => {
    const def = createL10DefaultChallengeInput();
    const defEval = evaluateL10Challenge(def);
    expect(defEval.isSolved).toBe(false);
    assertSafeProgressText(defEval.progressLabel);

    // Anti-cheat: 0 contracts fails
    expect(
      evaluateL10Challenge({
        ...def,
        strategy: 'bull-put-spread',
        contracts: 0,
      }).isSolved,
    ).toBe(false);

    // Anti-cheat: inverse-coin collateral fails safe margin mode
    expect(
      evaluateL10Challenge({
        ...def,
        strategy: 'bull-put-spread',
        contracts: 1,
        marginMode: 'inverse-coin',
      }).isSolved,
    ).toBe(false);

    // Anti-cheat: oversized spread (450 contracts -> > 30% drawdown) fails
    expect(
      evaluateL10Challenge({
        ...def,
        strategy: 'bull-put-spread',
        contracts: 450,
      }).isSolved,
    ).toBe(false);

    const solved = evaluateL10Challenge({
      ...def,
      strategy: 'bull-put-spread',
      contracts: 200,
      marginMode: 'linear-usd',
    });
    expect(solved.isSolved).toBe(true);
    expect(solved.checklist.every((c) => c.met)).toBe(true);
  });
});
