import { describe, expect, it } from 'vitest';
import {
  computeScreeningBayes,
  generatePopulationGrid,
  computeEngineerLawyerPosterior,
  GRINSTEAD_EXAMPLE_4_17_INPUT,
  DEFAULT_L01_CHALLENGE_INPUT,
  evaluateLesson01Challenge,
} from '../baseRate';
import {
  runSequentialBayes,
  updateDiscreteHypotheses,
  runBetaBinomialUpdate,
  DEFAULT_L02_CHALLENGE_INPUT,
  evaluateLesson02Challenge,
} from '../bayesUpdate';
import {
  computeMontyTheory,
  simulateMontyHallTrials,
  playManualMontyRound,
  DEFAULT_L03_CHALLENGE_SEED,
  evaluateLesson03Challenge,
} from '../montyHall';
import {
  simulateBomberSurvivorship,
  simulateFundCohort,
  DEFAULT_L04_ARMOR,
  DEFAULT_L04_FUND_INPUT,
  evaluateLesson04Challenge,
} from '../survivorshipBias';
import {
  analyzeSimpsonParadox,
  applyRctRandomization,
  isStrongSimpsonReversal,
  KIDNEY_STONE_PRESET,
  LUXCO_BULB_PRESET,
  DEFAULT_L05_CHALLENGE_INPUT,
  evaluateLesson05Challenge,
} from '../simpsonParadox';

describe('probability-bayesian math modules 1–5', () => {
  // =========================================================================
  // L01: Base Rate Fallacy & Screening PPV
  // =========================================================================
  describe('L01 baseRate.ts', () => {
    it('reproduces Grinstead & Snell Example 4.17 exactly (PPV ≈ 0.0194)', () => {
      const res = computeScreeningBayes(GRINSTEAD_EXAMPLE_4_17_INPUT);
      expect(res.singleTestPositiveRate).toBeCloseTo(0.05094, 5);
      expect(res.singleTestPpv).toBeCloseTo(0.00099 / 0.05094, 6);
      expect(res.singleTestPpv).toBeCloseTo(0.01943, 4);
      expect(res.singleTestFalsePositiveShare).toBeCloseTo(0.98057, 4);
    });

    it('reproduces 0.1% prevalence & 99% specificity natural frequency counts (TP=10, FP=100)', () => {
      const res = computeScreeningBayes(DEFAULT_L01_CHALLENGE_INPUT);
      expect(res.singleCounts.tp).toBe(10);
      expect(res.singleCounts.fp).toBe(100);
      expect(res.singleCounts.fn).toBe(0);
      expect(res.singleCounts.tn).toBe(9890);
      expect(
        res.singleCounts.tp + res.singleCounts.fp + res.singleCounts.fn + res.singleCounts.tn
      ).toBe(10000);
      expect(res.singleTestPpv).toBeCloseTo(0.09016, 4);

      const grid = generatePopulationGrid(res.singleCounts, 100);
      expect(grid).toHaveLength(10000);
      expect(grid.filter((c) => c.status === 'TP')).toHaveLength(10);
      expect(grid.filter((c) => c.status === 'FP')).toHaveLength(100);
    });

    it('satisfies PPV monotonicity w.r.t. prevalence and specificity', () => {
      const lowPrev = computeScreeningBayes({ prevalence: 0.001, sensitivity: 0.99, specificity: 0.95 });
      const highPrev = computeScreeningBayes({ prevalence: 0.05, sensitivity: 0.99, specificity: 0.95 });
      expect(highPrev.singleTestPpv).toBeGreaterThan(lowPrev.singleTestPpv);

      const highSpec = computeScreeningBayes({ prevalence: 0.001, sensitivity: 0.99, specificity: 0.999 });
      expect(highSpec.singleTestPpv).toBeGreaterThan(lowPrev.singleTestPpv);
    });

    it('models T&K 1974 Engineer/Lawyer prior retention under neutral sketch (LR=1)', () => {
      const e70 = computeEngineerLawyerPosterior({ engineerBaseRate: 0.7, likelihoodRatio: 1.0 });
      const e30 = computeEngineerLawyerPosterior({ engineerBaseRate: 0.3, likelihoodRatio: 1.0 });
      expect(e70.bayesianPosteriorEngineer).toBeCloseTo(0.7, 9);
      expect(e30.bayesianPosteriorEngineer).toBeCloseTo(0.3, 9);
    });

    it('L01 challenge fails initially, solves via confirmatory test or high specificity, and blocks cheats', () => {
      expect(evaluateLesson01Challenge(DEFAULT_L01_CHALLENGE_INPUT).isSolved).toBe(false);

      const solvedConfirmatory = evaluateLesson01Challenge({
        ...DEFAULT_L01_CHALLENGE_INPUT,
        confirmatoryTest: true,
      });
      expect(solvedConfirmatory.isSolved).toBe(true);

      const solvedHighSpec = evaluateLesson01Challenge({
        ...DEFAULT_L01_CHALLENGE_INPUT,
        specificity: 0.9998,
      });
      expect(solvedHighSpec.isSolved).toBe(true);

      // Cheat by inflating prevalence or crushing sensitivity
      expect(
        evaluateLesson01Challenge({
          prevalence: 0.5,
          sensitivity: 0.99,
          specificity: 0.99,
          confirmatoryTest: false,
        }).isSolved
      ).toBe(false);
      expect(
        evaluateLesson01Challenge({
          prevalence: 0.001,
          sensitivity: 0.2,
          specificity: 0.9999,
          confirmatoryTest: false,
        }).isSolved
      ).toBe(false);
    });
  });

  // =========================================================================
  // L02: Sequential Bayesian Updating & Beta-Binomial
  // =========================================================================
  describe('L02 bayesUpdate.ts', () => {
    it('preserves probability conservation and order-invariance in sequential Bayes updates', () => {
      const obsA = [
        { label: 'clue1', likelihoodRatio: 3.0 },
        { label: 'clue2', likelihoodRatio: 5.0 },
        { label: 'clue3', likelihoodRatio: 0.5 },
      ];
      const obsB = [obsA[2], obsA[0], obsA[1]];

      const resA = runSequentialBayes({ prior: 0.1, observations: obsA });
      const resB = runSequentialBayes({ prior: 0.1, observations: obsB });

      expect(resA.finalPosteriorH1 + resA.finalPosteriorH0).toBeCloseTo(1.0, 12);
      expect(resA.finalPosteriorH1).toBeCloseTo(resB.finalPosteriorH1, 10);
      expect(resA.cumulativeBayesFactor).toBeCloseTo(7.5, 9);

      const multi = updateDiscreteHypotheses([0.2, 0.5, 0.3], [0.8, 0.4, 0.1]);
      expect(multi.reduce((a, b) => a + b, 0)).toBeCloseTo(1.0, 12);
    });

    it('updates Beta-Binomial conjugates identically to analytical Beta(alpha+k, beta+n-k)', () => {
      const res = runBetaBinomialUpdate({
        alphaPrior: 1,
        betaPrior: 1,
        outcomes: [1, 1, 0, 1],
      });
      expect(res.alphaPosterior).toBe(4);
      expect(res.betaPosterior).toBe(2);
      expect(res.posteriorMean).toBeCloseTo(4 / 6, 9);
      expect(res.posteriorMode).toBeCloseTo(3 / 4, 9);
      expect(res.credibleInterval90[0]).toBeGreaterThan(0.2);
      expect(res.credibleInterval90[1]).toBeLessThan(0.99);
    });

    it('L02 challenge fails initially, overturns 1% prior to >=90% within 6 steps (LR <= 10), and blocks cheats', () => {
      expect(evaluateLesson02Challenge(DEFAULT_L02_CHALLENGE_INPUT).isSolved).toBe(false);

      const solved = evaluateLesson02Challenge({
        prior: 0.01,
        observations: [
          { likelihoodRatio: 4.0 },
          { likelihoodRatio: 4.0 },
          { likelihoodRatio: 4.0 },
          { likelihoodRatio: 4.0 },
          { likelihoodRatio: 4.0 },
        ],
      });
      expect(solved.isSolved).toBe(true);

      // Exactly 6 steps at LR = 3.5 -> BF = 1838.26 -> posterior ~ 94.9%
      const solvedSix = evaluateLesson02Challenge({
        prior: 0.01,
        observations: Array.from({ length: 6 }, () => ({ likelihoodRatio: 3.5 })),
      });
      expect(solvedSix.isSolved).toBe(true);

      // Cheat via high prior or >6 steps or LR > 10
      expect(
        evaluateLesson02Challenge({
          prior: 0.5,
          observations: [{ likelihoodRatio: 9.0 }],
        }).isSolved
      ).toBe(false);
      expect(
        evaluateLesson02Challenge({
          prior: 0.01,
          observations: Array.from({ length: 7 }, () => ({ likelihoodRatio: 3.5 })),
        }).isSolved
      ).toBe(false);
      expect(
        evaluateLesson02Challenge({
          prior: 0.01,
          observations: [{ likelihoodRatio: 1000 }],
        }).isSolved
      ).toBe(false);
    });
  });

  // =========================================================================
  // L03: Monty Hall (3-Door, N-Door, Biased & Forgetful Variants)
  // =========================================================================
  describe('L03 montyHall.ts', () => {
    it('matches exact theoretical probabilities for 3-door, N-door, biased (4/7), and forgetful (1/2)', () => {
      const std3 = computeMontyTheory({ numDoors: 3, openedDoors: 1, variant: 'standard' });
      expect(std3.stayProb).toBeCloseTo(1 / 3, 9);
      expect(std3.switchProb).toBeCloseTo(2 / 3, 9);

      const std10All = computeMontyTheory({ numDoors: 10, openedDoors: 8, variant: 'standard' });
      expect(std10All.stayProb).toBeCloseTo(0.1, 9);
      expect(std10All.switchProb).toBeCloseTo(0.9, 9);

      const std10Partial = computeMontyTheory({ numDoors: 10, openedDoors: 3, variant: 'standard' });
      expect(std10Partial.switchProb).toBeCloseTo(9 / (10 * 6), 9);

      const biased = computeMontyTheory({
        numDoors: 3,
        openedDoors: 1,
        variant: 'biased',
        hostBias: 0.75,
      });
      expect(biased.switchProb).toBeCloseTo(4 / 7, 9);
      expect(biased.unconditionalSwitchProb).toBeCloseTo(2 / 3, 9);

      const forgetful = computeMontyTheory({ numDoors: 3, openedDoors: 1, variant: 'forgetful' });
      expect(forgetful.stayProb).toBeCloseTo(0.5, 9);
      expect(forgetful.switchProb).toBeCloseTo(0.5, 9);
    });

    it('converges deterministically in Monte Carlo simulations across all 3 variants', () => {
      const simStd = simulateMontyHallTrials({
        numDoors: 3,
        openedDoors: 1,
        trials: 1000,
        variant: 'standard',
        seed: 2026,
      });
      expect(simStd.runningPath).toHaveLength(1000);
      expect(simStd.switchWinRate).toBeCloseTo(2 / 3, 1);
      expect(simStd.stayWinRate).toBeCloseTo(1 / 3, 1);

      const simBiased = simulateMontyHallTrials({
        numDoors: 3,
        openedDoors: 1,
        trials: 2000,
        variant: 'biased',
        hostBias: 0.75,
        seed: 2026,
      });
      expect(simBiased.biasedSubsetSwitchWinRate).toBeCloseTo(4 / 7, 1);
      expect(simBiased.switchWinRate).toBeCloseTo(2 / 3, 1);

      const simForgetful = simulateMontyHallTrials({
        numDoors: 3,
        openedDoors: 1,
        trials: 2000,
        variant: 'forgetful',
        seed: 2026,
      });
      expect(simForgetful.hostRevealedCarCount).toBeGreaterThan(500);
      expect(Math.abs(simForgetful.switchWinRate - 0.5)).toBeLessThan(0.05);
      expect(Math.abs(simForgetful.stayWinRate - 0.5)).toBeLessThan(0.05);

      const round = playManualMontyRound({
        numDoors: 3,
        openedDoors: 1,
        pickedDoor: 0,
        variant: 'standard',
        seed: 7,
      });
      expect(round.openedDoors).toHaveLength(1);
      expect(round.stayWon !== round.switchWon || !round.stayWon).toBe(true);
    });

    it('L03 challenge fails initially, solves deterministically at N=10/200+ trials/5 manual rounds, and blocks cheats', () => {
      expect(
        evaluateLesson03Challenge({
          manualRoundsPlayed: 0,
          numDoors: 3,
          openedDoors: 1,
          simulatedTrials: 0,
          variant: 'standard',
        }).isSolved
      ).toBe(false);

      const solved = evaluateLesson03Challenge({
        manualRoundsPlayed: 5,
        numDoors: 10,
        openedDoors: 8,
        simulatedTrials: 250,
        variant: 'standard',
        seed: DEFAULT_L03_CHALLENGE_SEED,
      });
      expect(solved.isSolved).toBe(true);

      // Cannot solve on forgetful host or N < 10
      expect(
        evaluateLesson03Challenge({
          manualRoundsPlayed: 5,
          numDoors: 10,
          openedDoors: 8,
          simulatedTrials: 250,
          variant: 'forgetful',
          seed: DEFAULT_L03_CHALLENGE_SEED,
        }).isSolved
      ).toBe(false);
    });
  });

  // =========================================================================
  // L04: Survivorship Bias (Wald Bomber & Fund Graveyard)
  // =========================================================================
  describe('L04 survivorshipBias.ts', () => {
    it('proves returning planes undercount vital engine/cockpit hits and Wald armor beats naive armor', () => {
      const naive = simulateBomberSurvivorship({
        armor: DEFAULT_L04_ARMOR, // { engine: 0, cockpit: 0, fuselage: 2, tailWings: 2 }
        numPlanes: 500,
        hitsPerPlane: 2,
        seed: 1943,
      });
      expect(naive.observedReturningVitalHitRate).toBeLessThan(naive.trueVitalHitRate);
      expect(naive.crashProbability).toBeGreaterThan(0.25);

      const wald = simulateBomberSurvivorship({
        armor: { engine: 2, cockpit: 2, fuselage: 0, tailWings: 0 },
        numPlanes: 500,
        hitsPerPlane: 2,
        seed: 1943,
      });
      expect(wald.crashProbability).toBeLessThanOrEqual(0.18);
      expect(wald.theoreticalCrashProbability).toBeLessThan(naive.theoreticalCrashProbability);
    });

    it('proves fund survival filtering strictly inflates survivor mean over full cohort mean', () => {
      const noFilter = simulateFundCohort(DEFAULT_L04_FUND_INPUT);
      expect(noFilter.deadCount).toBe(0);
      expect(noFilter.survivorshipInflationGap).toBeCloseTo(0, 9);
      const oneYearOnly = simulateFundCohort({ ...DEFAULT_L04_FUND_INPUT, years: 1 });
      expect(noFilter.yearlyTrajectory[0].cohortMeanAnnualReturn).toBeCloseTo(
        oneYearOnly.cohortMeanAnnualReturn,
        9,
      );

      const filtered = simulateFundCohort({
        ...DEFAULT_L04_FUND_INPUT,
        survivalWealthCutoff: 0.75,
      });
      expect(filtered.deadCount).toBeGreaterThan(20);
      expect(filtered.survivorMeanAnnualReturn).toBeGreaterThan(filtered.cohortMeanAnnualReturn);
      expect(filtered.survivorshipInflationGap).toBeGreaterThanOrEqual(0.08);
      expect(filtered.yearlyTrajectory).toHaveLength(10);
    });

    it('L04 challenge fails initially, solves with Wald armor + fund cutoff, and blocks budget/alpha cheats', () => {
      expect(
        evaluateLesson04Challenge({
          armor: DEFAULT_L04_ARMOR,
          fundInput: DEFAULT_L04_FUND_INPUT,
        }).isSolved
      ).toBe(false);

      expect(
        evaluateLesson04Challenge({
          armor: { engine: 2, cockpit: 2, fuselage: 0, tailWings: 0 },
          fundInput: { ...DEFAULT_L04_FUND_INPUT, survivalWealthCutoff: 0.75 },
        }).isSolved
      ).toBe(true);

      // Over-budget armor cheat fails
      expect(
        evaluateLesson04Challenge({
          armor: { engine: 3, cockpit: 3, fuselage: 0, tailWings: 0 },
          fundInput: { ...DEFAULT_L04_FUND_INPUT, survivalWealthCutoff: 0.75 },
        }).isSolved
      ).toBe(false);
    });
  });

  // =========================================================================
  // L05: Simpson's Paradox & Two-Phase RCT Challenge
  // =========================================================================
  describe('L05 simpsonParadox.ts', () => {
    it('reproduces Charig Kidney Stone and Grinstead & Snell Luxco Light Bulb paradoxes', () => {
      const kidney = analyzeSimpsonParadox(KIDNEY_STONE_PRESET);
      expect(kidney.aWinsBothSubgroups).toBe(true);
      expect(kidney.pooledRateA).toBeLessThan(kidney.pooledRateB);
      expect(kidney.isSimpsonReversal).toBe(true);
      expect(kidney.pooledRateA).toBeCloseTo(273 / 350, 4);
      expect(kidney.pooledRateB).toBeCloseTo(289 / 350, 4);

      const luxco = analyzeSimpsonParadox(LUXCO_BULB_PRESET);
      expect(luxco.aWinsBothSubgroups).toBe(true);
      expect(luxco.pooledRateA).toBeLessThan(luxco.pooledRateB);
      expect(luxco.isSimpsonReversal).toBe(true);
    });

    it('eliminates Simpson reversal strictly when RCT 50/50 balance is applied', () => {
      const rct = applyRctRandomization(KIDNEY_STONE_PRESET, 200);
      const rctAnalysis = analyzeSimpsonParadox(rct);
      expect(rctAnalysis.isRctBalanced).toBe(true);
      expect(rctAnalysis.isSimpsonReversal).toBe(false);
      expect(rctAnalysis.pooledRateA).toBeGreaterThan(rctAnalysis.pooledRateB);
    });

    it('L05 two-phase challenge cannot be solved on frame 1 and solves only after Phase 1 reversal + Phase 2 RCT cure', () => {
      // Frame 1: balanced starting point without Phase 1 observed -> false
      expect(
        evaluateLesson05Challenge({
          ...DEFAULT_L05_CHALLENGE_INPUT,
          phase1ReversedObserved: false,
        }).isSolved
      ).toBe(false);

      // Phase 1: construct strong Simpson reversal
      const reversedInput = {
        ...DEFAULT_L05_CHALLENGE_INPUT,
        nAMild: 20,
        nASevere: 180,
        nBMild: 180,
        nBSevere: 20,
      };
      const revAnalysis = analyzeSimpsonParadox(reversedInput);
      expect(isStrongSimpsonReversal(revAnalysis)).toBe(true);
      expect(
        evaluateLesson05Challenge({
          ...reversedInput,
          phase1ReversedObserved: true,
        }).isSolved
      ).toBe(false);

      // Phase 2: apply RCT balance while keeping phase1ReversedObserved = true -> solved!
      const curedInput = applyRctRandomization(reversedInput, 200);
      expect(
        evaluateLesson05Challenge({
          ...curedInput,
          phase1ReversedObserved: true,
        }).isSolved
      ).toBe(true);
    });
  });
});
