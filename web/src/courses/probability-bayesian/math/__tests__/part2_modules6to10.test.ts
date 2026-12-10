import { describe, expect, it } from 'vitest';
import {
  DEFAULT_L06_CHALLENGE_SEED,
  chebyshevSampleMeanBound,
  conditionalNextFlipProb,
  evaluateL06Challenge,
  exactDiscreteArcsineProb,
  simulateArcsineLeadTimes,
  simulateCoinFlipPath,
  simulateRegressionToMean,
  theoreticalProportionSe,
} from '../llnRegression';
import {
  DEFAULT_L07_CHALLENGE_SEED,
  buildTailComparisonTable,
  cauchyTwoSidedExceedanceProb,
  erfcExact,
  evaluateL07Challenge,
  gaussianOneSidedTailProb,
  gaussianTwoSidedTailProb,
  paretoExceedanceProb,
  paretoTheoreticalMoments,
  simulateFatTailRace,
} from '../fatTails';
import {
  CANONICAL_CPT_PARAMS,
  CPT_SOURCE_BOUNDARY_NOTE,
  RATIONAL_EV_PARAMS,
  analyzeFourfoldPattern,
  evaluateBinaryProspect,
  evaluateL08Challenge,
  generateValueCurve,
  generateWeightingCurve,
  probabilityWeight,
  prospectValue,
} from '../prospectTheory';
import {
  DEFAULT_BANDIT_ARM_MEANS,
  DEFAULT_L09_CHALLENGE_SEED,
  createManualBanditSession,
  evaluateL09Challenge,
  generateRewardTable,
  runBanditArena,
  stepManualBandit,
} from '../multiArmedBandit';
import {
  AXELROD_PAYOFF_MATRIX,
  DEFAULT_L10_CHALLENGE_SEED,
  computeEssThreshold,
  evaluateL10Challenge,
  playIteratedMatch,
  runEcologicalTournament,
  validatePayoffMatrix,
} from '../prisonersDilemma';

// ============================================================================
// Module 6: Law of Large Numbers, Arcsine Law & Regression to the Mean
// ============================================================================
describe('L06: llnRegression', () => {
  it('refutes Gambler Fallacy: next independent flip probability stays exactly fairProb', () => {
    expect(conditionalNextFlipProb(0.5, 0)).toBe(0.5);
    expect(conditionalNextFlipProb(0.5, 10)).toBe(0.5);
    expect(conditionalNextFlipProb(0.5, 26)).toBe(0.5); // 1913 Monte Carlo Casino 26 blacks
  });

  it('standard error decays as O(1/sqrt(N)) and Chebyshev bound shrinks monotonically', () => {
    const se100 = theoreticalProportionSe(0.5, 100);
    const se10000 = theoreticalProportionSe(0.5, 10000);
    expect(se100).toBeCloseTo(0.05, 10);
    expect(se10000).toBeCloseTo(0.005, 10);
    expect(se100 / se10000).toBeCloseTo(10, 10); // 100x samples -> 10x smaller error

    expect(chebyshevSampleMeanBound(0.25, 1000, 0.05)).toBeLessThan(
      chebyshevSampleMeanBound(0.25, 100, 0.05),
    );
  });

  it('deterministic default challenge seed hits maxObservedAbsGap >= 10 and converges within ±3% by N=500', () => {
    const res = simulateCoinFlipPath(500, DEFAULT_L06_CHALLENGE_SEED, 0.5);
    expect(res.finalHeads + res.finalTails).toBe(500);
    expect(res.maxObservedAbsGap).toBeGreaterThanOrEqual(10);
    expect(res.finalRelError).toBeLessThanOrEqual(0.03);
    expect(res.nextFlipConditionalProb).toBe(0.5);

    // Deterministic repeatability
    const res2 = simulateCoinFlipPath(500, DEFAULT_L06_CHALLENGE_SEED, 0.5);
    expect(res2.finalHeads).toBe(res.finalHeads);
    expect(res2.maxObservedAbsGap).toBe(res.maxObservedAbsGap);
  });

  it('exact discrete Arcsine Law for 2m=40 steps has U-shape minimum at k=10 (50/50 split) and sums to 1', () => {
    const probs = Array.from({ length: 21 }, (_, k) => exactDiscreteArcsineProb(20, k));
    const total = probs.reduce((a, b) => a + b, 0);
    expect(total).toBeCloseTo(1.0, 10);
    expect(probs[0]).toBeCloseTo(0.12537, 4);
    expect(probs[20]).toBeCloseTo(0.12537, 4);
    expect(probs[10]).toBeCloseTo(0.031045, 5);
    expect(probs[0]).toBeGreaterThan(probs[10] * 3);

    const bins = simulateArcsineLeadTimes(20, 2000, DEFAULT_L06_CHALLENGE_SEED);
    expect(bins.length).toBe(21);
    const empSum = bins.reduce((acc, b) => acc + b.empiricalProb, 0);
    expect(empSum).toBeCloseTo(1.0, 10);
    expect(bins[0].empiricalProb + bins[20].empiricalProb).toBeGreaterThan(
      bins[10].empiricalProb * 4,
    );
  });

  it('flight-instructor regression to the mean exhibits pure-noise retest shrinkage without skill change', () => {
    const lowNoise = simulateRegressionToMean({ sigmaSkill: 15, sigmaNoise: 3, numSubjects: 400 });
    const highNoise = simulateRegressionToMean({ sigmaSkill: 10, sigmaNoise: 10, numSubjects: 400 });

    expect(lowNoise.theoreticalReliability).toBeGreaterThan(0.95);
    expect(highNoise.theoreticalReliability).toBeCloseTo(0.5, 10);
    expect(highNoise.theoreticalRegressionPct).toBeCloseTo(0.5, 10);
    expect(highNoise.topCohortRound2Mean).toBeLessThan(highNoise.topCohortRound1Mean);
    expect(highNoise.bottomCohortRound2Mean).toBeGreaterThan(highNoise.bottomCohortRound1Mean);
    expect(highNoise.topCohortRegressionPct).toBeGreaterThanOrEqual(0.35);
    expect(highNoise.theoreticalRegressionPct).toBeGreaterThan(lowNoise.theoreticalRegressionPct);
  });

  it('L06 challenge evaluator fails default/cheat states and passes realistic solved params', () => {
    // Default initial state fails
    const initial = evaluateL06Challenge({
      numFlips: 20,
      sigmaSkill: 15,
      sigmaNoise: 3,
    });
    expect(initial.isSolved).toBe(false);

    // Unfair coin cheat fails
    const cheat = evaluateL06Challenge({
      numFlips: 600,
      fairProb: 0.7,
      sigmaSkill: 10,
      sigmaNoise: 10,
    });
    expect(cheat.isSolved).toBe(false);

    // Solved state passes
    const solved = evaluateL06Challenge({
      numFlips: 500,
      sigmaSkill: 10,
      sigmaNoise: 10,
    });
    expect(solved.isSolved).toBe(true);
  });
});

// ============================================================================
// Module 7: Gaussian Thin Tails vs Pareto & Cauchy Fat Tails
// ============================================================================
describe('L07: fatTails', () => {
  it('computes high-precision Gaussian tail probabilities up to 6-sigma and 10-sigma', () => {
    expect(erfcExact(0)).toBe(1);
    expect(gaussianTwoSidedTailProb(3)).toBeCloseTo(0.002699796, 7);
    expect(gaussianTwoSidedTailProb(5)).toBeCloseTo(5.73303e-7, 10);
    expect(gaussianTwoSidedTailProb(6)).toBeCloseTo(1.973175e-9, 12);
    expect(gaussianOneSidedTailProb(6)).toBeLessThan(1.0e-9);
    expect(cauchyTwoSidedExceedanceProb(6)).toBeGreaterThan(0.1);
  });

  it('Pareto moments exist strictly iff alpha > 1 (mean) and alpha > 2 (variance)', () => {
    const m1 = paretoTheoreticalMoments(1.0, 1);
    expect(m1.meanExists).toBe(false);
    expect(m1.varianceExists).toBe(false);
    expect(m1.mean).toBeNull();

    const m15 = paretoTheoreticalMoments(1.5, 1);
    expect(m15.meanExists).toBe(true);
    expect(m15.varianceExists).toBe(false);
    expect(m15.mean).toBeCloseTo(3.0, 10);
    expect(m15.variance).toBeNull();

    const m3 = paretoTheoreticalMoments(3.0, 1);
    expect(m3.meanExists).toBe(true);
    expect(m3.varianceExists).toBe(true);
    expect(m3.mean).toBeCloseTo(1.5, 10);
    expect(m3.variance).toBeCloseTo(0.75, 10);

    expect(paretoExceedanceProb(10, 1.2, 1)).toBeCloseTo(Math.pow(0.1, 1.2), 10);
    const table = buildTailComparisonTable(1.2);
    const sixSigmaRow = table.find((r) => r.kSigma === 6)!;
    expect(sixSigmaRow.paretoToGaussianRatio).toBeGreaterThan(1e7);
  });

  it('deterministic challenge seed triggers >= 25% late Pareto mean jump while Gaussian stays < 2% and Cauchy wanders', () => {
    const race = simulateFatTailRace({
      numDraws: 600,
      paretoAlpha: 1.1,
      seed: DEFAULT_L07_CHALLENGE_SEED,
    });
    expect(race.gaussianLateMaxJumpPct).toBeLessThan(0.02);
    expect(race.paretoLateMaxJumpPct).toBeGreaterThanOrEqual(0.25);
    expect(race.paretoLateMaxJumpStep).toBeGreaterThanOrEqual(200);
    // Cauchy running mean fails to stabilize
    expect(race.cauchyLateMeanRange).toBeGreaterThan(1.0);
  });

  it('L07 challenge evaluator fails default/thin-tail/short-run states and passes solved state across alpha <= 1.2', () => {
    const initial = evaluateL07Challenge({ paretoAlpha: 3.0, numDraws: 100 });
    expect(initial.isSolved).toBe(false);

    const tooThin = evaluateL07Challenge({ paretoAlpha: 1.8, numDraws: 600 });
    expect(tooThin.isSolved).toBe(false);

    const tooShort = evaluateL07Challenge({ paretoAlpha: 1.0, numDraws: 250 });
    expect(tooShort.isSolved).toBe(false);

    const solvedAt12 = evaluateL07Challenge({ paretoAlpha: 1.2, numDraws: 500 });
    expect(solvedAt12.isSolved).toBe(true);

    const solvedAt10 = evaluateL07Challenge({ paretoAlpha: 1.0, numDraws: 800 });
    expect(solvedAt10.isSolved).toBe(true);
  });
});

// ============================================================================
// Module 8: Prospect Theory (K&T 1979 + T&K 1992 CPT Parameterization)
// ============================================================================
describe('L08: prospectTheory', () => {
  it('explicitly documents K&T 1979 vs uningested T&K 1992 CPT boundary', () => {
    expect(CPT_SOURCE_BOUNDARY_NOTE).toContain('1979');
    expect(CPT_SOURCE_BOUNDARY_NOTE).toContain('1992');
    expect(CPT_SOURCE_BOUNDARY_NOTE).toContain('MISSING_SOURCES.md');
  });

  it('satisfies S-shaped value curvature and strict loss aversion |v(-x)| > v(x)', () => {
    expect(prospectValue(0, CANONICAL_CPT_PARAMS)).toBe(0);
    const v1000 = prospectValue(1000, CANONICAL_CPT_PARAMS);
    const v2000 = prospectValue(2000, CANONICAL_CPT_PARAMS);
    const vNeg1000 = prospectValue(-1000, CANONICAL_CPT_PARAMS);
    const vNeg2000 = prospectValue(-2000, CANONICAL_CPT_PARAMS);

    // Concave gains, convex losses, loss aversion factor 2.25
    expect(v2000).toBeLessThan(2 * v1000);
    expect(Math.abs(vNeg2000)).toBeLessThan(2 * Math.abs(vNeg1000));
    expect(Math.abs(vNeg1000) / v1000).toBeCloseTo(2.25, 10);

    expect(generateValueCurve(CANONICAL_CPT_PARAMS, 1000, 100).length).toBe(21);
  });

  it('inverse-S probability weighting overweights small p and exhibits subcertainty w(p)+w(1-p)<1', () => {
    expect(probabilityWeight(0, 0.61)).toBe(0);
    expect(probabilityWeight(1, 0.61)).toBe(1);
    expect(probabilityWeight(0.01, 0.61)).toBeGreaterThan(0.01);
    expect(probabilityWeight(0.8, 0.61)).toBeLessThan(0.8);
    expect(probabilityWeight(0.8, 0.61) + probabilityWeight(0.2, 0.61)).toBeLessThan(1.0);
    expect(generateWeightingCurve(0.61, 0.69, 20).length).toBe(21);
  });

  it('reproduces all 4 quadrants of K&T 1979 Fourfold Pattern + Allais Problem 3/4 reversal and reverts under linear EV', () => {
    const cpt = analyzeFourfoldPattern(CANONICAL_CPT_PARAMS);
    expect(cpt.gainHighProbRiskAverse).toBe(true); // Problem 3: sure +3000 > 80% +4000
    expect(cpt.lossHighProbRiskSeeking).toBe(true); // Problem 3': 80% -4000 > sure -3000
    expect(cpt.gainLowProbRiskSeeking).toBe(true); // Problem 14: 0.1% +5000 > sure +5
    expect(cpt.lossLowProbRiskAverse).toBe(true); // Problem 14': sure -5 > 0.1% -5000
    expect(cpt.allaisReversalObserved).toBe(true); // Problem 3 sure + Problem 4 risky
    expect(cpt.isFourfoldActive).toBe(true);
    expect(cpt.matchesEvRationality).toBe(false);

    // K&T 1979 Eq.(2) segregation for strictly same-sign certain prospects
    const seg = evaluateBinaryProspect(
      { x1: 200, p1: 0.5, x2: 100, p2: 0.5 },
      CANONICAL_CPT_PARAMS,
    );
    expect(seg.expectedValue).toBeCloseTo(150, 10);
    expect(seg.certaintyEquivalent).toBeGreaterThan(100);
    expect(seg.certaintyEquivalent).toBeLessThan(200);

    const ev = analyzeFourfoldPattern(RATIONAL_EV_PARAMS);
    expect(ev.isFourfoldActive).toBe(false);
    expect(ev.matchesEvRationality).toBe(true);
  });

  it('L08 two-phase challenge enforces Phase-1 observation before Phase-2 EV restoration', () => {
    // Initial default state fails
    const initial = evaluateL08Challenge({
      params: CANONICAL_CPT_PARAMS,
      phase1FourfoldObserved: false,
    });
    expect(initial.isSolved).toBe(false);

    // Bypassing Phase 1 directly to rational params fails
    const bypass = evaluateL08Challenge({
      params: RATIONAL_EV_PARAMS,
      phase1FourfoldObserved: false,
    });
    expect(bypass.isSolved).toBe(false);

    // Observing Phase 1 alone without restoring lambda=1, gamma=1 fails
    const phase1Only = evaluateL08Challenge({
      params: CANONICAL_CPT_PARAMS,
      phase1FourfoldObserved: true,
    });
    expect(phase1Only.isSolved).toBe(false);

    // Phase 1 observed + Phase 2 tuned lambda/gamma -> 1.0 passes
    const solved = evaluateL08Challenge({
      params: { alpha: 0.88, beta: 0.88, lambda: 1.0, gammaGain: 1.0, gammaLoss: 1.0 },
      phase1FourfoldObserved: true,
    });
    expect(solved.isSolved).toBe(true);
  });
});

// ============================================================================
// Module 9: Multi-Armed Bandit & Exploration vs Exploitation
// ============================================================================
describe('L09: multiArmedBandit', () => {
  it('generates deterministic coupled reward table where arm 0 starts with 1 (greedy trap)', () => {
    const table = generateRewardTable(DEFAULT_BANDIT_ARM_MEANS, 500, DEFAULT_L09_CHALLENGE_SEED);
    expect(table.length).toBe(500);
    expect(table[0][0]).toBe(1);
    for (const row of table) {
      expect(row.length).toBe(4);
      for (const r of row) {
        expect(r === 0 || r === 1).toBe(true);
      }
    }
  });

  it('maintains monotone cumulative regret and proves UCB1/Thompson/Epsilon-Greedy crush pure greedy trap', () => {
    const arena = runBanditArena({
      numRounds: 400,
      epsilon: 0.06,
      ucbC: 0.7,
      seed: DEFAULT_L09_CHALLENGE_SEED,
    });

    // Pure greedy locks onto arm 0 (mean 0.20 vs 0.85) -> huge regret >= 0.55/round
    expect(arena.pureGreedy.armPullCounts[0]).toBe(400);
    expect(arena.pureGreedy.avgRegretPerRound).toBeCloseTo(0.65, 5);

    for (const run of [arena.epsilonGreedy, arena.ucb1, arena.thompson]) {
      const sumPulls = run.armPullCounts.reduce((a, b) => a + b, 0);
      expect(sumPulls).toBe(400);
      for (let i = 1; i < run.steps.length; i++) {
        expect(run.steps[i].cumulativeRegret).toBeGreaterThanOrEqual(
          run.steps[i - 1].cumulativeRegret - 1e-12,
        );
      }
      expect(run.avgRegretPerRound).toBeLessThanOrEqual(0.05);
      expect(run.totalReward).toBeGreaterThan(arena.pureGreedy.totalReward * 1.5);
    }
  });

  it('supports pure immutable manual bandit session play', () => {
    let session = createManualBanditSession(DEFAULT_BANDIT_ARM_MEANS, 100, DEFAULT_L09_CHALLENGE_SEED);
    expect(session.round).toBe(0);
    for (let i = 0; i < 20; i++) {
      session = stepManualBandit(session, i % 4);
    }
    expect(session.round).toBe(20);
    expect(session.pulls).toEqual([5, 5, 5, 5]);
    expect(session.history.length).toBe(20);
    expect(session.cumulativeRegret).toBeGreaterThan(0);
  });

  it('L09 challenge evaluator requires >= 20 manual rounds, T >= 200, avgRegret <= 0.05, and +20% over greedy', () => {
    const initial = evaluateL09Challenge({
      manualRounds: 0,
      strategy: 'epsilon-greedy',
      epsilon: 0,
      ucbC: 0.7,
      numRounds: 50,
    });
    expect(initial.isSolved).toBe(false);

    // Without 20 manual rounds fails
    const noManual = evaluateL09Challenge({
      manualRounds: 10,
      strategy: 'thompson',
      epsilon: 0.06,
      ucbC: 0.7,
      numRounds: 400,
    });
    expect(noManual.isSolved).toBe(false);

    // Pure greedy fails even with 20 manual rounds
    const greedy = evaluateL09Challenge({
      manualRounds: 20,
      strategy: 'epsilon-greedy',
      epsilon: 0,
      ucbC: 0.7,
      numRounds: 400,
    });
    expect(greedy.isSolved).toBe(false);

    // Solved via Thompson Sampling at T=200
    const solvedThompson = evaluateL09Challenge({
      manualRounds: 20,
      strategy: 'thompson',
      epsilon: 0.06,
      ucbC: 0.7,
      numRounds: 200,
    });
    expect(solvedThompson.isSolved).toBe(true);

    // Solved via UCB1 at T=400
    const solvedUcb = evaluateL09Challenge({
      manualRounds: 25,
      strategy: 'ucb1',
      epsilon: 0.06,
      ucbC: 0.7,
      numRounds: 400,
    });
    expect(solvedUcb.isSolved).toBe(true);

    // Solved via tuned Epsilon-Greedy at T=400
    const solvedEps = evaluateL09Challenge({
      manualRounds: 20,
      strategy: 'epsilon-greedy',
      epsilon: 0.06,
      ucbC: 0.7,
      numRounds: 400,
    });
    expect(solvedEps.isSolved).toBe(true);
  });
});

// ============================================================================
// Module 10: Iterated Prisoner's Dilemma, ESS & Replicator Ecology
// ============================================================================
describe('L10: prisonersDilemma', () => {
  it('validates Axelrod payoff matrix and computes exact ESS threshold w >= 2/3 & Footnote 23 lengths', () => {
    expect(() => validatePayoffMatrix(AXELROD_PAYOFF_MATRIX)).not.toThrow();
    expect(() => validatePayoffMatrix({ T: 5, R: 2, P: 1, S: 0 })).toThrow(); // 2R <= T+S

    const essBelow = computeEssThreshold(0.65);
    expect(essBelow.wThreshold).toBeCloseTo(2 / 3, 12);
    expect(essBelow.isTftEss).toBe(false);

    const essAbove = computeEssThreshold(0.7);
    expect(essAbove.isTftEss).toBe(true);

    // Axelrod & Hamilton (1981) Footnote 23 erratum verification: w = 0.99654
    const axelrodW = computeEssThreshold(0.99654);
    expect(axelrodW.expectedGameLength).toBeCloseTo(289.0, 0);
    expect(axelrodW.medianGameLength).toBeCloseTo(200.0, 0);
  });

  it('reproduces Axelrod 1980 match dynamics: TFT cooperates cleanly, JOSS triggers echo collapse', () => {
    const tftMirror = playIteratedMatch('TFT', 'TFT', 200, 0);
    expect(tftMirror.avgA).toBe(3);
    expect(tftMirror.mutualCoopRate).toBe(1);

    // ALL_D vs TFT: ALL_D gets 5 once + 199*1 = 204; TFT gets 0 + 199*1 = 199
    const allDvsTft = playIteratedMatch('ALL_D', 'TFT', 200, 0);
    expect(allDvsTft.totalA).toBe(204);
    expect(allDvsTft.totalB).toBe(199);

    // JOSS 10% sneaky defection vs TFT triggers mutual defection echo disaster
    const jossVsTft = playIteratedMatch('JOSS', 'TFT', 200, 0, DEFAULT_L10_CHALLENGE_SEED);
    expect(jossVsTft.totalA).toBeLessThan(tftMirror.totalA);
    expect(jossVsTft.mutualDefectRate).toBeGreaterThan(0.5);

    // TF2T survives JOSS's 10% sneaky defection without echo death spiral!
    const jossVsTf2t = playIteratedMatch('JOSS', 'TF2T', 200, 0, DEFAULT_L10_CHALLENGE_SEED);
    expect(jossVsTf2t.avgB).toBeGreaterThan(jossVsTft.avgB);
  });

  it('replicator dynamics preserves sum(shares) === 1.0 and demonstrates 10% noise collapse vs GTFT/TF2T rescue', () => {
    const noisyCollapse = runEcologicalTournament({
      initialShares: { TFT: 0.25, ALL_D: 0.45, ALL_C: 0.3 },
      roundsPerMatch: 150,
      noise: 0.1,
      generations: 30,
    });

    for (const row of noisyCollapse.timeline) {
      const sum = Object.values(row.shares).reduce((a, b) => a + b, 0);
      expect(sum).toBeCloseTo(1.0, 9);
    }
    // Under 10% execution-slip noise without forgiveness, TFT collapses and ALL_D dominates!
    expect(noisyCollapse.finalAllDefectShare).toBeGreaterThan(0.6);
    expect(noisyCollapse.finalCooperativeShare).toBeLessThan(0.4);

    // Adding GTFT / TF2T restores cooperation even under 10% noise!
    const noisyRescue = runEcologicalTournament({
      initialShares: { TFT: 0.15, GTFT: 0.25, TF2T: 0.15, ALL_D: 0.3, ALL_C: 0.15 },
      roundsPerMatch: 150,
      noise: 0.1,
      generations: 30,
    });
    expect(noisyRescue.finalCooperativeShare).toBeGreaterThanOrEqual(0.75);
    expect(noisyRescue.finalCooperativeShare).toBeGreaterThan(noisyRescue.finalAllDefectShare);
  });

  it('L10 two-phase challenge enforces Phase-1 noisy collapse before Phase-2 recovery', () => {
    const initial = evaluateL10Challenge({
      initialShares: { TFT: 0.4, ALL_D: 0.4, ALL_C: 0.2 },
      roundsPerMatch: 50,
      noise: 0.1,
      phase1NoisyCollapseObserved: false,
    });
    expect(initial.isSolved).toBe(false);

    // Bypassing Phase 1 fails
    const bypass = evaluateL10Challenge({
      initialShares: { TFT: 0.2, GTFT: 0.3, TF2T: 0.2, ALL_D: 0.2, ALL_C: 0.1 },
      roundsPerMatch: 50,
      noise: 0.1,
      phase1NoisyCollapseObserved: false,
    });
    expect(bypass.isSolved).toBe(false);

    // Path A: Introduce GTFT/TF2T >= 15% under 10% noise
    const solvedByGenerosity = evaluateL10Challenge({
      initialShares: { TFT: 0.2, GTFT: 0.3, TF2T: 0.2, ALL_D: 0.2, ALL_C: 0.1 },
      roundsPerMatch: 50,
      noise: 0.1,
      phase1NoisyCollapseObserved: true,
    });
    expect(solvedByGenerosity.isSolved).toBe(true);

    // Path B: Reduce noise <= 2% with horizon >= 40
    const solvedByLowNoise = evaluateL10Challenge({
      initialShares: { TFT: 0.5, ALL_D: 0.3, ALL_C: 0.2 },
      roundsPerMatch: 60,
      noise: 0.01,
      phase1NoisyCollapseObserved: true,
    });
    expect(solvedByLowNoise.isSolved).toBe(true);
  });
});
