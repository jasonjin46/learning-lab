import { describe, expect, it } from 'vitest';
import {
  DEFAULT_L01_CHALLENGE_INPUT,
  DEFAULT_L02_CHALLENGE_INPUT,
  DEFAULT_L03_CHALLENGE_INPUT,
  DEFAULT_L04_CHALLENGE_INPUT,
  DEFAULT_L05_FULL_CHALLENGE_INPUT,
  DEFAULT_L06_CHALLENGE_INPUT,
  DEFAULT_L07_CHALLENGE_INPUT,
  DEFAULT_L08_CHALLENGE_INPUT,
  DEFAULT_L09_CHALLENGE_INPUT,
  DEFAULT_L10_CHALLENGE_INPUT,
  PB_CHALLENGES,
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
import { applyRctRandomization, DEFAULT_L05_CHALLENGE_INPUT } from '../simpsonParadox';
import { RATIONAL_EV_PARAMS, CANONICAL_CPT_PARAMS } from '../prospectTheory';
import { DEFAULT_L03_CHALLENGE_SEED } from '../montyHall';
import { DEFAULT_L06_CHALLENGE_SEED } from '../llnRegression';
import { DEFAULT_L07_CHALLENGE_SEED } from '../fatTails';
import { DEFAULT_L09_CHALLENGE_SEED } from '../multiArmedBandit';
import { DEFAULT_L10_CHALLENGE_SEED } from '../prisonersDilemma';

describe('probability-bayesian V2 Guided Challenges Registry & Evaluators (L01-L10)', () => {
  it('PB_CHALLENGES contains 10 unique sequential challenge definitions', () => {
    expect(PB_CHALLENGES).toHaveLength(10);
    const challengeIds = new Set(PB_CHALLENGES.map((c) => c.challengeId));
    const lessonIds = new Set(PB_CHALLENGES.map((c) => c.lessonId));
    expect(challengeIds.size).toBe(10);
    expect(lessonIds.size).toBe(10);
    expect(PB_CHALLENGES.map((c) => c.lessonNumber)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  });

  it('L01 (ch-01-push-ppv-above-80): default fails, confirmatory test / high specificity solves, inflating prevalence or dropping sensitivity fails', () => {
    const def = evaluateL01Challenge(DEFAULT_L01_CHALLENGE_INPUT);
    expect(def.challengeId).toBe('ch-01-push-ppv-above-80');
    expect(def.isSolved).toBe(false);

    // Valid solution: independent 2nd confirmatory test at 99% sens / 99% spec -> PPV ~ 90.7%, effSens ~ 98.0%
    const solved = evaluateL01Challenge({
      ...DEFAULT_L01_CHALLENGE_INPUT,
      confirmatoryTest: true,
    });
    expect(solved.isSolved).toBe(true);
    expect(solved.checklist.every((c) => c.met)).toBe(true);

    // Cheat: inflating prevalence to 20% violates rare-disease constraint
    const inflatePrevCheat = evaluateL01Challenge({
      prevalence: 0.2,
      sensitivity: 0.99,
      specificity: 0.99,
      confirmatoryTest: false,
    });
    expect(inflatePrevCheat.isSolved).toBe(false);

    // Boundary: dropping sensitivity below 95% fails even if PPV >= 80%
    const lowSensFail = evaluateL01Challenge({
      prevalence: 0.001,
      sensitivity: 0.85,
      specificity: 0.9999,
      confirmatoryTest: false,
    });
    expect(lowSensFail.isSolved).toBe(false);
  });

  it('L02 (ch-02-overturn-strong-prior): default fails, <= 6 legal LR steps solve, out-of-bounds LR or > 6 steps or easy prior fails', () => {
    const def = evaluateL02Challenge(DEFAULT_L02_CHALLENGE_INPUT);
    expect(def.challengeId).toBe('ch-02-overturn-strong-prior');
    expect(def.isSolved).toBe(false);

    // Valid solution: 4 strong observations with LR = 6.0 -> cumulative LR = 1296 >= 891 -> Posterior > 92.8%
    const solved = evaluateL02Challenge({
      prior: 0.01,
      observations: [
        { label: '线索 1', likelihoodRatio: 6.0 },
        { label: '线索 2', likelihoodRatio: 6.0 },
        { label: '线索 3', likelihoodRatio: 6.0 },
        { label: '线索 4', likelihoodRatio: 6.0 },
      ],
    });
    expect(solved.isSolved).toBe(true);
    expect(solved.checklist.every((c) => c.met)).toBe(true);

    // Cheat: boosting prior to 50% violates skeptical prior <= 2%
    const easyPriorCheat = evaluateL02Challenge({
      prior: 0.5,
      observations: [{ label: '弱证据', likelihoodRatio: 9.0 }],
    });
    expect(easyPriorCheat.isSolved).toBe(false);

    // Boundary: LR > 10.0 out of slider bounds fails
    const lrOverflowCheat = evaluateL02Challenge({
      prior: 0.01,
      observations: [{ label: '作弊似然比', likelihoodRatio: 1000 }],
    });
    expect(lrOverflowCheat.isSolved).toBe(false);

    // Boundary: 7 steps exceeds <= 6 step cap
    const tooManySteps = evaluateL02Challenge({
      prior: 0.01,
      observations: Array.from({ length: 7 }, (_, i) => ({
        label: `步 ${i + 1}`,
        likelihoodRatio: 3.0,
      })),
    });
    expect(tooManySteps.isSolved).toBe(false);
  });

  it('L03 (ch-03-monty-convergence): default fails, manual >= 5 + N >= 10 standard trials >= 200 solves, skipping manual or forgetful host fails', () => {
    const def = evaluateL03Challenge(DEFAULT_L03_CHALLENGE_INPUT);
    expect(def.challengeId).toBe('ch-03-monty-convergence');
    expect(def.isSolved).toBe(false);

    const solved = evaluateL03Challenge({
      manualRoundsPlayed: 5,
      numDoors: 10,
      openedDoors: 8,
      simulatedTrials: 300,
      variant: 'standard',
      seed: DEFAULT_L03_CHALLENGE_SEED,
    });
    expect(solved.isSolved).toBe(true);
    expect(solved.checklist.every((c) => c.met)).toBe(true);

    // Partial: skipping manual rounds fails
    const noManual = evaluateL03Challenge({
      manualRoundsPlayed: 2,
      numDoors: 10,
      openedDoors: 8,
      simulatedTrials: 300,
      variant: 'standard',
      seed: DEFAULT_L03_CHALLENGE_SEED,
    });
    expect(noManual.isSolved).toBe(false);

    // Boundary: forgetful host stays 50/50 and fails standard host requirement
    const forgetfulFail = evaluateL03Challenge({
      manualRoundsPlayed: 5,
      numDoors: 10,
      openedDoors: 8,
      simulatedTrials: 300,
      variant: 'forgetful',
      seed: DEFAULT_L03_CHALLENGE_SEED,
    });
    expect(forgetfulFail.isSolved).toBe(false);
  });

  it('L04 (ch-04-wald-armor-and-cohort): default fails, engine/cockpit armor + fund liquidation filter solves, over-budget or alpha cheat fails', () => {
    const def = evaluateL04Challenge(DEFAULT_L04_CHALLENGE_INPUT);
    expect(def.challengeId).toBe('ch-04-wald-armor-and-cohort');
    expect(def.isSolved).toBe(false);

    const solved = evaluateL04Challenge({
      armor: { engine: 2, cockpit: 2, fuselage: 0, tailWings: 0 },
      fundInput: {
        numFunds: 100,
        years: 10,
        trueAnnualAlpha: -0.02,
        annualVol: 0.28,
        survivalWealthCutoff: 0.7,
        seed: 1996,
      },
    });
    expect(solved.isSolved).toBe(true);
    expect(solved.checklist.every((c) => c.met)).toBe(true);

    // Cheat: exceeding 4 armor plates fails
    const overBudgetCheat = evaluateL04Challenge({
      armor: { engine: 3, cockpit: 3, fuselage: 0, tailWings: 0 },
      fundInput: {
        numFunds: 100,
        years: 10,
        trueAnnualAlpha: -0.02,
        annualVol: 0.28,
        survivalWealthCutoff: 0.7,
        seed: 1996,
      },
    });
    expect(overBudgetCheat.isSolved).toBe(false);

    // Boundary: zero survival filter exposes 0 gap and fails
    const noFilterFail = evaluateL04Challenge({
      armor: { engine: 2, cockpit: 2, fuselage: 0, tailWings: 0 },
      fundInput: {
        numFunds: 100,
        years: 10,
        trueAnnualAlpha: 0,
        annualVol: 0.28,
        survivalWealthCutoff: 0,
        seed: 1996,
      },
    });
    expect(noFilterFail.isSolved).toBe(false);
  });

  it('L05 (ch-05-trigger-and-cure-simpson): default fails, Phase-1 bypass fails, Phase 1 observed + RCT balance solves', () => {
    const def = evaluateL05Challenge(DEFAULT_L05_FULL_CHALLENGE_INPUT);
    expect(def.challengeId).toBe('ch-05-trigger-and-cure-simpson');
    expect(def.isSolved).toBe(false);

    const skewedReversal = {
      ...DEFAULT_L05_CHALLENGE_INPUT,
      nAMild: 20,
      nASevere: 180,
      nBMild: 180,
      nBSevere: 20,
    };
    const rctBalanced = applyRctRandomization(skewedReversal, 200);

    // Phase-1 bypass strictly fails even with RCT-balanced input
    const bypass = evaluateL05Challenge({
      ...rctBalanced,
      phase1ReversedObserved: false,
    });
    expect(bypass.isSolved).toBe(false);

    // Phase 1 observed without RCT cure (still reversed!) fails
    const uncured = evaluateL05Challenge({
      ...skewedReversal,
      phase1ReversedObserved: true,
    });
    expect(uncured.isSolved).toBe(false);

    // Both Phase 1 observed and Phase 2 RCT applied -> solves
    const solved = evaluateL05Challenge({
      ...rctBalanced,
      phase1ReversedObserved: true,
    });
    expect(solved.isSolved).toBe(true);
    expect(solved.checklist.every((c) => c.met)).toBe(true);
  });

  it('L06 (ch-06-bust-gambler-myth): default fails, deterministic seed N>=500 + high noise regression solves, unfair coin or low noise fails', () => {
    const def = evaluateL06Challenge(DEFAULT_L06_CHALLENGE_INPUT);
    expect(def.challengeId).toBe('ch-06-bust-gambler-myth');
    expect(def.isSolved).toBe(false);

    const solved = evaluateL06Challenge({
      numFlips: 500,
      seed: DEFAULT_L06_CHALLENGE_SEED,
      fairProb: 0.5,
      sigmaSkill: 10,
      sigmaNoise: 10,
    });
    expect(solved.isSolved).toBe(true);
    expect(solved.checklist.every((c) => c.met)).toBe(true);

    // Cheat: biased coin p=0.70 fails
    const unfairCheat = evaluateL06Challenge({
      numFlips: 500,
      seed: DEFAULT_L06_CHALLENGE_SEED,
      fairProb: 0.7,
      sigmaSkill: 10,
      sigmaNoise: 10,
    });
    expect(unfairCheat.isSolved).toBe(false);

    // Boundary: low noise (regression < 30%) fails
    const lowNoiseFail = evaluateL06Challenge({
      numFlips: 500,
      seed: DEFAULT_L06_CHALLENGE_SEED,
      fairProb: 0.5,
      sigmaSkill: 15,
      sigmaNoise: 3,
    });
    expect(lowNoiseFail.isSolved).toBe(false);
  });

  it('L07 (ch-07-break-sample-mean): default fails, deterministic seed alpha <= 1.2 & N >= 500 solves, thin tail or short sample fails', () => {
    const def = evaluateL07Challenge(DEFAULT_L07_CHALLENGE_INPUT);
    expect(def.challengeId).toBe('ch-07-break-sample-mean');
    expect(def.isSolved).toBe(false);

    const solved = evaluateL07Challenge({
      paretoAlpha: 1.1,
      numDraws: 600,
      seed: DEFAULT_L07_CHALLENGE_SEED,
    });
    expect(solved.isSolved).toBe(true);
    expect(solved.checklist.every((c) => c.met)).toBe(true);

    const thinTailFail = evaluateL07Challenge({
      paretoAlpha: 2.1,
      numDraws: 600,
      seed: DEFAULT_L07_CHALLENGE_SEED,
    });
    expect(thinTailFail.isSolved).toBe(false);

    const shortRunFail = evaluateL07Challenge({
      paretoAlpha: 1.0,
      numDraws: 300,
      seed: DEFAULT_L07_CHALLENGE_SEED,
    });
    expect(shortRunFail.isSolved).toBe(false);
  });

  it('L08 (ch-08-trigger-fourfold-reversal): default fails, Phase-1 bypass fails, Phase 1 + restoring lambda=1 & gamma>=0.95 solves', () => {
    const def = evaluateL08Challenge(DEFAULT_L08_CHALLENGE_INPUT);
    expect(def.challengeId).toBe('ch-08-trigger-fourfold-reversal');
    expect(def.isSolved).toBe(false);

    // Phase-1 bypass strictly fails
    const bypass = evaluateL08Challenge({
      params: RATIONAL_EV_PARAMS,
      phase1FourfoldObserved: false,
    });
    expect(bypass.isSolved).toBe(false);

    // Phase 1 observed without tuning lambda/gamma back to 1.0 fails
    const phase1Only = evaluateL08Challenge({
      params: CANONICAL_CPT_PARAMS,
      phase1FourfoldObserved: true,
    });
    expect(phase1Only.isSolved).toBe(false);

    // Full two-phase solve
    const solved = evaluateL08Challenge({
      params: { alpha: 0.88, beta: 0.88, lambda: 1.0, gammaGain: 1.0, gammaLoss: 1.0 },
      phase1FourfoldObserved: true,
    });
    expect(solved.isSolved).toBe(true);
    expect(solved.checklist.every((c) => c.met)).toBe(true);
  });

  it('L09 (ch-09-beat-greedy-regret): default fails, manual >= 20 + tuned exploration solves, skipping manual or greedy epsilon=0 fails', () => {
    const def = evaluateL09Challenge(DEFAULT_L09_CHALLENGE_INPUT);
    expect(def.challengeId).toBe('ch-09-beat-greedy-regret');
    expect(def.isSolved).toBe(false);

    const solved = evaluateL09Challenge({
      manualRounds: 20,
      strategy: 'ucb1',
      epsilon: 0.06,
      ucbC: 0.7,
      numRounds: 400,
      seed: DEFAULT_L09_CHALLENGE_SEED,
    });
    expect(solved.isSolved).toBe(true);
    expect(solved.checklist.every((c) => c.met)).toBe(true);

    const noManualFail = evaluateL09Challenge({
      manualRounds: 5,
      strategy: 'thompson',
      epsilon: 0.06,
      ucbC: 0.7,
      numRounds: 400,
      seed: DEFAULT_L09_CHALLENGE_SEED,
    });
    expect(noManualFail.isSolved).toBe(false);

    const pureGreedyFail = evaluateL09Challenge({
      manualRounds: 25,
      strategy: 'epsilon-greedy',
      epsilon: 0,
      ucbC: 0.7,
      numRounds: 400,
      seed: DEFAULT_L09_CHALLENGE_SEED,
    });
    expect(pureGreedyFail.isSolved).toBe(false);
  });

  it('L10 (ch-10-sustain-cooperation-under-noise): default fails, Phase-1 bypass fails, GTFT/TF2T or low-noise recovery solves', () => {
    const def = evaluateL10Challenge(DEFAULT_L10_CHALLENGE_INPUT);
    expect(def.challengeId).toBe('ch-10-sustain-cooperation-under-noise');
    expect(def.isSolved).toBe(false);

    // Phase-1 bypass strictly fails
    const bypass = evaluateL10Challenge({
      initialShares: { TFT: 0.15, GTFT: 0.25, TF2T: 0.15, ALL_D: 0.3, ALL_C: 0.15 },
      roundsPerMatch: 150,
      noise: 0.1,
      seed: DEFAULT_L10_CHALLENGE_SEED,
      phase1NoisyCollapseObserved: false,
    });
    expect(bypass.isSolved).toBe(false);

    // Phase 1 observed without recovery strategy fails
    const noRecoveryFail = evaluateL10Challenge({
      ...DEFAULT_L10_CHALLENGE_INPUT,
      phase1NoisyCollapseObserved: true,
    });
    expect(noRecoveryFail.isSolved).toBe(false);
    // Regression guard: DEFAULT_L10_CHALLENGE_INPUT must sustain ALL_D dominance through Gen 15 and Gen 30
    // so fast-forwarding directly to Gen 30 still observes the noisy collapse in Phase 1.
    expect(noRecoveryFail.tournament.timeline[15].allDefectShare).toBeGreaterThan(
      noRecoveryFail.tournament.timeline[15].cooperativeShare,
    );
    expect(noRecoveryFail.tournament.finalAllDefectShare).toBeGreaterThan(
      noRecoveryFail.tournament.finalCooperativeShare,
    );

    // Recovery Path A: generous GTFT/TF2T under 10% noise
    const solvedGenerous = evaluateL10Challenge({
      initialShares: { TFT: 0.15, GTFT: 0.25, TF2T: 0.15, ALL_D: 0.3, ALL_C: 0.15 },
      roundsPerMatch: 150,
      noise: 0.1,
      seed: DEFAULT_L10_CHALLENGE_SEED,
      phase1NoisyCollapseObserved: true,
    });
    expect(solvedGenerous.isSolved).toBe(true);
    expect(solvedGenerous.checklist.every((c) => c.met)).toBe(true);

    // Recovery Path B: low noise <= 2% & horizon >= 40
    const solvedLowNoise = evaluateL10Challenge({
      initialShares: { TFT: 0.4, ALL_D: 0.4, ALL_C: 0.2 },
      roundsPerMatch: 60,
      noise: 0.01,
      seed: DEFAULT_L10_CHALLENGE_SEED,
      phase1NoisyCollapseObserved: true,
    });
    expect(solvedLowNoise.isSolved).toBe(true);
    expect(solvedLowNoise.checklist.every((c) => c.met)).toBe(true);
  });
});
