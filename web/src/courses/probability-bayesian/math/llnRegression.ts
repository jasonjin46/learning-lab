/**
 * Module 6 Math Engine: Law of Large Numbers, Arcsine Law, Gambler's Fallacy & Regression to the Mean
 *
 * Primary-source anchoring:
 * - [Doc02-GrinsteadSnell, p.13-16, p.268, p.305-320, p.330, p.355-359, p.500-505]
 *   Chebyshev inequality, Weak LLN (O(1/sqrt(n)) convergence), Arcsine Law for lead times,
 *   Galton regression toward the mean.
 * - [Doc03-TK1974, p.1125-1127]
 *   Law of Small Numbers, Gambler's Fallacy, Israeli Air Force flight-instructor regression illusion.
 */

import type { ChallengeCheckItem } from '../../../shell/types';

export const DEFAULT_L06_CHALLENGE_SEED = 20260602;

/** Deterministic Mulberry32 PRNG returning values in [0, 1). */
export function createPrng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Standard normal draw via Box-Muller transform using deterministic PRNG. */
export function sampleNormal(rng: () => number, mean = 0, std = 1): number {
  const u1 = Math.max(1e-12, rng());
  const u2 = rng();
  const z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
  return mean + std * z;
}

export interface CoinFlipStep {
  step: number;
  outcome: 0 | 1;
  heads: number;
  tails: number;
  /** Signed lead: Heads - Tails */
  gap: number;
  /** Absolute lead: |Heads - Tails| */
  absGap: number;
  /** Running maximum of |Heads - Tails| observed up to this step */
  maxObservedAbsGap: number;
  headsRate: number;
  /** |headsRate - fairProb| */
  relError: number;
  /** Theoretical binomial proportion SE: sqrt(p*(1-p)/step) */
  theoreticalSe: number;
  /** True if Heads >= Tails at this step */
  isLeaderHeads: boolean;
  /** Cumulative count of steps where Heads > Tails (strict lead) */
  headsStrictLeadSteps: number;
}

export interface CoinFlipPathResult {
  seed: number;
  numFlips: number;
  fairProb: number;
  steps: CoinFlipStep[];
  finalHeads: number;
  finalTails: number;
  finalHeadsRate: number;
  finalGap: number;
  finalAbsGap: number;
  maxObservedAbsGap: number;
  finalRelError: number;
  /** Fraction of steps where Heads strictly led Tails */
  headsLeadFraction: number;
  longestSameSideStreak: number;
  endingStreak: number;
  endingStreakSide: 'H' | 'T';
  /** Exact conditional probability of Heads on next independent flip (always equals fairProb) */
  nextFlipConditionalProb: number;
}

/**
 * Exact conditional probability of Heads on the next independent coin flip
 * regardless of prior streak length (refutes Gambler's Fallacy [Doc03-TK1974, p.1125]).
 * Epistemic tag: [数学定理/算法定义]
 */
export function conditionalNextFlipProb(fairProb = 0.5, _priorTailsStreak = 0): number {
  if (!Number.isFinite(fairProb) || fairProb < 0 || fairProb > 1) {
    throw new RangeError('fairProb must be in [0, 1]');
  }
  return fairProb;
}

/**
 * Theoretical standard error of sample proportion p_hat = S_n / n: sqrt(p*(1-p)/n).
 * Decreasing error by 10x requires 100x samples [Doc02-GrinsteadSnell, p.268].
 */
export function theoreticalProportionSe(fairProb: number, n: number): number {
  if (!Number.isFinite(fairProb) || fairProb < 0 || fairProb > 1) {
    throw new RangeError('fairProb must be in [0, 1]');
  }
  if (!Number.isFinite(n) || n <= 0) {
    throw new RangeError('n must be > 0');
  }
  return Math.sqrt((fairProb * (1 - fairProb)) / n);
}

/**
 * Chebyshev upper bound on P(|S_n/n - mu| >= epsilon) <= variance / (n * epsilon^2)
 * [Doc02-GrinsteadSnell, p.330].
 */
export function chebyshevSampleMeanBound(
  singleTrialVariance: number,
  n: number,
  epsilon: number,
): number {
  if (!Number.isFinite(singleTrialVariance) || singleTrialVariance < 0) {
    throw new RangeError('singleTrialVariance must be >= 0');
  }
  if (!Number.isFinite(n) || n <= 0) {
    throw new RangeError('n must be > 0');
  }
  if (!Number.isFinite(epsilon) || epsilon <= 0) {
    throw new RangeError('epsilon must be > 0');
  }
  return Math.min(1, singleTrialVariance / (n * epsilon * epsilon));
}

/**
 * Simulates a deterministic sequence of independent coin flips up to `numFlips` (e.g., 500..2000),
 * tracking both relative convergence (Heads/N -> p) and absolute lead wandering (|Heads - Tails|).
 * Epistemic tag: [数学定理/算法定义]
 */
export function simulateCoinFlipPath(
  numFlips: number,
  seed = DEFAULT_L06_CHALLENGE_SEED,
  fairProb = 0.5,
): CoinFlipPathResult {
  if (!Number.isInteger(numFlips) || numFlips < 1 || numFlips > 10000) {
    throw new RangeError('numFlips must be an integer in [1, 10000]');
  }
  if (!Number.isFinite(fairProb) || fairProb < 0 || fairProb > 1) {
    throw new RangeError('fairProb must be in [0, 1]');
  }

  const rng = createPrng(seed);
  const steps: CoinFlipStep[] = [];
  let heads = 0;
  let tails = 0;
  let maxObservedAbsGap = 0;
  let headsStrictLeadSteps = 0;
  let currentStreak = 0;
  let longestStreak = 0;
  let lastSide: 0 | 1 | null = null;
  let prevGap = 0;

  for (let i = 1; i <= numFlips; i++) {
    const outcome: 0 | 1 = rng() < fairProb ? 1 : 0;
    if (outcome === 1) {
      heads++;
    } else {
      tails++;
    }

    if (lastSide === outcome) {
      currentStreak++;
    } else {
      currentStreak = 1;
      lastSide = outcome;
    }
    if (currentStreak > longestStreak) {
      longestStreak = currentStreak;
    }

    const gap = heads - tails;
    const absGap = Math.abs(gap);
    if (absGap > maxObservedAbsGap) {
      maxObservedAbsGap = absGap;
    }

    // Standard Arcsine lead convention [Doc02-GrinsteadSnell, p.14, p.501]:
    // Step i is counted as Heads leading if gap > 0, or gap === 0 and prevGap > 0.
    if (gap > 0 || (gap === 0 && prevGap > 0)) {
      headsStrictLeadSteps++;
    }
    prevGap = gap;

    const headsRate = heads / i;
    steps.push({
      step: i,
      outcome,
      heads,
      tails,
      gap,
      absGap,
      maxObservedAbsGap,
      headsRate,
      relError: Math.abs(headsRate - fairProb),
      theoreticalSe: Math.sqrt((fairProb * (1 - fairProb)) / i),
      isLeaderHeads: gap >= 0,
      headsStrictLeadSteps,
    });
  }

  const last = steps[steps.length - 1];
  return {
    seed,
    numFlips,
    fairProb,
    steps,
    finalHeads: heads,
    finalTails: tails,
    finalHeadsRate: last.headsRate,
    finalGap: last.gap,
    finalAbsGap: last.absGap,
    maxObservedAbsGap,
    finalRelError: last.relError,
    headsLeadFraction: headsStrictLeadSteps / numFlips,
    longestSameSideStreak: longestStreak,
    endingStreak: currentStreak,
    endingStreakSide: lastSide === 1 ? 'H' : 'T',
    nextFlipConditionalProb: conditionalNextFlipProb(fairProb, currentStreak),
  };
}

export interface ArcsineBin {
  /** Number of steps spent in the lead (2*k out of 2*m) */
  leadSteps: number;
  leadFraction: number;
  theoreticalProb: number;
  empiricalProb: number;
}

/**
 * Exact log-binomial coefficient ln(C(n, k)) computed via log-gamma summation.
 */
function logChoose(n: number, k: number): number {
  if (k < 0 || k > n) return -Infinity;
  if (k === 0 || k === n) return 0;
  let sum = 0;
  const m = Math.min(k, n - k);
  for (let i = 1; i <= m; i++) {
    sum += Math.log(n - m + i) - Math.log(i);
  }
  return sum;
}

/**
 * Exact discrete Arcsine Law probability P(L_{2m} = 2k) = C(2k, k) * C(2m-2k, m-k) * 2^{-2m}
 * [Doc02-GrinsteadSnell, p.501-504].
 */
export function exactDiscreteArcsineProb(halfSteps: number, k: number): number {
  if (!Number.isInteger(halfSteps) || halfSteps < 1) {
    throw new RangeError('halfSteps must be an integer >= 1');
  }
  if (!Number.isInteger(k) || k < 0 || k > halfSteps) {
    throw new RangeError('k must be an integer in [0, halfSteps]');
  }
  const logP =
    logChoose(2 * k, k) +
    logChoose(2 * (halfSteps - k), halfSteps - k) -
    2 * halfSteps * Math.LN2;
  return Math.exp(logP);
}

/**
 * Simulates `numTrials` random walks of length `2 * halfSteps` (default 40 steps, as in
 * Grinstead & Snell HTSimulation p.14-15) and compares empirical lead-time U-shape against
 * the exact discrete Arcsine Law.
 */
export function simulateArcsineLeadTimes(
  halfSteps = 20,
  numTrials = 1000,
  seed = DEFAULT_L06_CHALLENGE_SEED,
): ArcsineBin[] {
  if (!Number.isInteger(halfSteps) || halfSteps < 1 || halfSteps > 200) {
    throw new RangeError('halfSteps must be an integer in [1, 200]');
  }
  if (!Number.isInteger(numTrials) || numTrials < 1 || numTrials > 20000) {
    throw new RangeError('numTrials must be an integer in [1, 20000]');
  }

  const rng = createPrng(seed);
  const counts = new Array<number>(halfSteps + 1).fill(0);
  const totalSteps = 2 * halfSteps;

  for (let trial = 0; trial < numTrials; trial++) {
    let pos = 0;
    let leadSteps = 0;
    for (let s = 1; s <= totalSteps; s++) {
      const prev = pos;
      pos += rng() < 0.5 ? 1 : -1;
      if (pos > 0 || (pos === 0 && prev > 0)) {
        leadSteps++;
      }
    }
    const bin = Math.round(leadSteps / 2);
    counts[Math.max(0, Math.min(halfSteps, bin))]++;
  }

  const bins: ArcsineBin[] = [];
  for (let k = 0; k <= halfSteps; k++) {
    bins.push({
      leadSteps: 2 * k,
      leadFraction: k / halfSteps,
      theoreticalProb: exactDiscreteArcsineProb(halfSteps, k),
      empiricalProb: counts[k] / numTrials,
    });
  }
  return bins;
}

export interface RegressionSubject {
  id: number;
  trueSkill: number;
  round1Score: number;
  round2Score: number;
  round1Delta: number;
  round2Delta: number;
  cohort: 'top10' | 'bottom10' | 'middle';
}

export interface RegressionToMeanParams {
  populationMean?: number;
  sigmaSkill: number;
  sigmaNoise: number;
  numSubjects?: number;
  seed?: number;
}

export interface RegressionToMeanResult {
  populationMean: number;
  sigmaSkill: number;
  sigmaNoise: number;
  numSubjects: number;
  /** Theoretical correlation / slope r = varSkill / (varSkill + varNoise) */
  theoreticalReliability: number;
  /** Theoretical regression fraction toward mean = 1 - r = varNoise / (varSkill + varNoise) */
  theoreticalRegressionPct: number;
  /** Mean Round-1 score of top 10% performers */
  topCohortRound1Mean: number;
  /** Mean Round-2 score of the same top 10% performers (zero skill change!) */
  topCohortRound2Mean: number;
  /** Empirical regression fraction of top 10% toward population mean */
  topCohortRegressionPct: number;
  /** Mean Round-1 score of bottom 10% performers */
  bottomCohortRound1Mean: number;
  /** Mean Round-2 score of the same bottom 10% performers (zero skill change!) */
  bottomCohortRound2Mean: number;
  /** Empirical regression fraction of bottom 10% toward population mean */
  bottomCohortRegressionPct: number;
  subjects: RegressionSubject[];
}

/**
 * Flight-instructor / Galton Regression-to-the-Mean simulator:
 * Score_t = mu + TrueSkill + Noise_t (zero true skill change between Round 1 and Round 2).
 * Demonstrates why praising top performers is followed by decline and scolding bottom performers
 * is followed by improvement purely due to statistical noise [Doc03-TK1974, p.1126-1127].
 * Epistemic tag: [数学定理/算法定义]
 */
export function simulateRegressionToMean(
  params: RegressionToMeanParams,
): RegressionToMeanResult {
  const populationMean = params.populationMean ?? 75;
  const sigmaSkill = params.sigmaSkill;
  const sigmaNoise = params.sigmaNoise;
  const numSubjects = params.numSubjects ?? 300;
  const seed = params.seed ?? DEFAULT_L06_CHALLENGE_SEED;

  if (!Number.isFinite(sigmaSkill) || sigmaSkill <= 0) {
    throw new RangeError('sigmaSkill must be > 0');
  }
  if (!Number.isFinite(sigmaNoise) || sigmaNoise < 0) {
    throw new RangeError('sigmaNoise must be >= 0');
  }
  if (!Number.isInteger(numSubjects) || numSubjects < 20 || numSubjects > 5000) {
    throw new RangeError('numSubjects must be an integer in [20, 5000]');
  }

  const varSkill = sigmaSkill * sigmaSkill;
  const varNoise = sigmaNoise * sigmaNoise;
  const theoreticalReliability = varSkill / (varSkill + varNoise);
  const theoreticalRegressionPct = 1 - theoreticalReliability;

  const rng = createPrng(seed ^ 0x517cc1b7);
  const raw: Array<{ id: number; trueSkill: number; round1Score: number; round2Score: number }> = [];

  for (let i = 0; i < numSubjects; i++) {
    const skill = sampleNormal(rng, 0, sigmaSkill);
    const n1 = sampleNormal(rng, 0, sigmaNoise);
    const n2 = sampleNormal(rng, 0, sigmaNoise);
    raw.push({
      id: i + 1,
      trueSkill: populationMean + skill,
      round1Score: populationMean + skill + n1,
      round2Score: populationMean + skill + n2,
    });
  }

  const sortedByRound1 = [...raw].sort((a, b) => b.round1Score - a.round1Score);
  const cohortSize = Math.max(2, Math.floor(numSubjects * 0.1));
  const topIds = new Set(sortedByRound1.slice(0, cohortSize).map((s) => s.id));
  const bottomIds = new Set(sortedByRound1.slice(-cohortSize).map((s) => s.id));

  const subjects: RegressionSubject[] = raw.map((s) => ({
    id: s.id,
    trueSkill: s.trueSkill,
    round1Score: s.round1Score,
    round2Score: s.round2Score,
    round1Delta: s.round1Score - populationMean,
    round2Delta: s.round2Score - populationMean,
    cohort: topIds.has(s.id) ? 'top10' : bottomIds.has(s.id) ? 'bottom10' : 'middle',
  }));

  const topGroup = subjects.filter((s) => s.cohort === 'top10');
  const bottomGroup = subjects.filter((s) => s.cohort === 'bottom10');

  const avg = (arr: number[]) => arr.reduce((acc, v) => acc + v, 0) / arr.length;
  const topR1 = avg(topGroup.map((s) => s.round1Score));
  const topR2 = avg(topGroup.map((s) => s.round2Score));
  const botR1 = avg(bottomGroup.map((s) => s.round1Score));
  const botR2 = avg(bottomGroup.map((s) => s.round2Score));

  const topExcess = topR1 - populationMean;
  const botDeficit = populationMean - botR1;
  const topCohortRegressionPct = topExcess > 1e-9 ? (topR1 - topR2) / topExcess : 0;
  const bottomCohortRegressionPct = botDeficit > 1e-9 ? (botR2 - botR1) / botDeficit : 0;

  return {
    populationMean,
    sigmaSkill,
    sigmaNoise,
    numSubjects,
    theoreticalReliability,
    theoreticalRegressionPct,
    topCohortRound1Mean: topR1,
    topCohortRound2Mean: topR2,
    topCohortRegressionPct,
    bottomCohortRound1Mean: botR1,
    bottomCohortRound2Mean: botR2,
    bottomCohortRegressionPct,
    subjects,
  };
}

// ============================================================================
// L06 Challenge Evaluator
// ============================================================================

export interface L06ChallengeInput {
  numFlips: number;
  seed?: number;
  fairProb?: number;
  sigmaSkill: number;
  sigmaNoise: number;
  numSubjects?: number;
  regressionSeed?: number;
}

export interface L06ChallengeEvaluation {
  challengeId: string;
  lessonId: string;
  isSolved: boolean;
  checklist: ChallengeCheckItem[];
  progressLabel: string;
  coinResult: CoinFlipPathResult;
  regressionResult: RegressionToMeanResult;
}

export function evaluateL06Challenge(input: L06ChallengeInput): L06ChallengeEvaluation {
  const fairProb = input.fairProb ?? 0.5;
  const coinResult = simulateCoinFlipPath(
    input.numFlips,
    input.seed ?? DEFAULT_L06_CHALLENGE_SEED,
    fairProb,
  );
  const regressionResult = simulateRegressionToMean({
    sigmaSkill: input.sigmaSkill,
    sigmaNoise: input.sigmaNoise,
    numSubjects: input.numSubjects ?? 300,
    seed: input.regressionSeed ?? DEFAULT_L06_CHALLENGE_SEED,
  });

  const isFairCoin = Math.abs(fairProb - 0.5) < 1e-9;
  const flipsMet = input.numFlips >= 500;
  const gapMet = coinResult.maxObservedAbsGap >= 10;
  const relErrorMet = coinResult.finalRelError <= 0.03;
  const regressionMet =
    regressionResult.theoreticalRegressionPct >= 0.3 &&
    regressionResult.topCohortRegressionPct >= 0.3;

  const isSolved = isFairCoin && flipsMet && gapMet && relErrorMet && regressionMet;

  return {
    challengeId: 'ch-06-bust-gambler-myth',
    lessonId: 'lesson-06-lln-reversion-gambler',
    isSolved,
    checklist: [
      { label: '保持公平硬币 p = 0.50 且累积抛掷 N ≥ 500 次', met: isFairCoin && flipsMet },
      { label: '亲眼观测绝对领先差 max|正-反| ≥ 10（彻底击碎赌徒谬误）', met: gapMet },
      { label: '相对频率误差 |Heads/N - 0.50| ≤ 3.0%（大数定律收敛）', met: relErrorMet },
      {
        label: '在零技能变化下调高噪声比，使前 10% 学员复测向均值回落 ≥ 30%',
        met: regressionMet,
      },
    ],
    progressLabel: `N=${input.numFlips} · max|差值|=${coinResult.maxObservedAbsGap} · 频率误差=${(coinResult.finalRelError * 100).toFixed(2)}% · 均值回落=${(regressionResult.topCohortRegressionPct * 100).toFixed(1)}%`,
    coinResult,
    regressionResult,
  };
}
