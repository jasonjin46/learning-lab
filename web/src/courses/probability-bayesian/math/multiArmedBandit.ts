/**
 * Module 9 Math Engine: Multi-Armed Bandit & Exploration vs Exploitation
 *
 * Primary-source anchoring:
 * - [Doc07-Bubeck2012, p.5-28]
 *   Pseudo-regret vs true regret, Lai-Robbins logarithmic lower bound, UCB1 (Auer et al. 2002),
 *   and Thompson Sampling as a frequentist-Bayesian bridge.
 * - [Doc01-ThinkBayes2, Ch.10 L10000-L10400]
 *   Beta-Binomial Thompson Sampling (sampling from posterior Beta(alpha, beta) to allocate pulls).
 * - [Doc02-GrinsteadSnell, p.178-180]
 *   Greedy "Play-the-Best-Machine" suboptimal lock-in trap when an inferior arm wins early.
 */

import type { ChallengeCheckItem } from '../../../shell/types';
import { createPrng, sampleNormal } from './llnRegression';

export const DEFAULT_BANDIT_ARM_MEANS = [0.2, 0.4, 0.6, 0.85] as const;
export const DEFAULT_L09_CHALLENGE_SEED = 20260958;

export type BanditStrategyId = 'epsilon-greedy' | 'ucb1' | 'thompson';

/** Marsaglia & Tsang (2000) deterministic Gamma(shape, 1) sampler for shape > 0. */
export function sampleGamma(rng: () => number, shape: number): number {
  if (!Number.isFinite(shape) || shape <= 0) {
    throw new RangeError('Gamma shape must be > 0');
  }
  if (shape < 1) {
    const g = sampleGamma(rng, shape + 1);
    const u = Math.max(1e-12, rng());
    return g * Math.pow(u, 1 / shape);
  }
  const d = shape - 1 / 3;
  const c = 1 / Math.sqrt(9 * d);
  for (let iter = 0; iter < 1000; iter++) {
    let x: number;
    let v: number;
    do {
      x = sampleNormal(rng, 0, 1);
      v = 1 + c * x;
    } while (v <= 0);
    v = v * v * v;
    const u = Math.max(1e-12, rng());
    if (u < 1 - 0.0331 * x * x * x * x) {
      return d * v;
    }
    if (Math.log(u) < 0.5 * x * x + d * (1 - v + Math.log(v))) {
      return d * v;
    }
  }
  return d;
}

/** Deterministic Beta(alpha, beta) sampler via two independent Gamma draws. */
export function sampleBeta(rng: () => number, alpha: number, beta: number): number {
  const x = sampleGamma(rng, alpha);
  const y = sampleGamma(rng, beta);
  const sum = x + y;
  return sum > 0 ? x / sum : 0.5;
}

/**
 * Pre-generates a coupled (numRounds x K) Bernoulli reward matrix from a deterministic seed
 * so all strategies are evaluated against identical realized arm outcomes on every round.
 */
export function generateRewardTable(
  armMeans: readonly number[],
  numRounds: number,
  seed = DEFAULT_L09_CHALLENGE_SEED,
): number[][] {
  if (armMeans.length < 2) {
    throw new RangeError('Must provide at least 2 bandit arms');
  }
  for (const m of armMeans) {
    if (!Number.isFinite(m) || m < 0 || m > 1) {
      throw new RangeError('All armMeans must be in [0, 1]');
    }
  }
  if (!Number.isInteger(numRounds) || numRounds < 1 || numRounds > 10000) {
    throw new RangeError('numRounds must be an integer in [1, 10000]');
  }

  const rng = createPrng(seed);
  const table: number[][] = [];
  for (let t = 0; t < numRounds; t++) {
    const row: number[] = [];
    for (let k = 0; k < armMeans.length; k++) {
      row.push(rng() < armMeans[k] ? 1 : 0);
    }
    table.push(row);
  }
  return table;
}

export interface BanditRoundStep {
  round: number;
  chosenArm: number;
  reward: number;
  cumulativeReward: number;
  /** Cumulative pseudo-regret sum_{s=1..t} (mu* - mu_{A_s}) */
  cumulativeRegret: number;
  avgRegretPerRound: number;
  armPullCounts: number[];
  empiricalMeans: number[];
}

export interface BanditRunResult {
  strategy: BanditStrategyId;
  label: string;
  armMeans: number[];
  bestArmIndex: number;
  bestArmMean: number;
  numRounds: number;
  totalReward: number;
  cumulativeRegret: number;
  avgRegretPerRound: number;
  armPullCounts: number[];
  bestArmShare: number;
  empiricalMeans: number[];
  steps: BanditRoundStep[];
}

export interface BanditAlgorithmOptions {
  epsilon?: number;
  ucbC?: number;
  priorAlpha?: number;
  priorBeta?: number;
  seed?: number;
}

/**
 * Runs a single bandit strategy over a pre-generated reward table.
 * Epistemic tag: [数学定理/算法定义]
 */
export function runBanditStrategy(
  strategy: BanditStrategyId,
  armMeans: readonly number[],
  rewardTable: readonly number[][],
  options: BanditAlgorithmOptions = {},
): BanditRunResult {
  const numArms = armMeans.length;
  const numRounds = rewardTable.length;
  const bestArmMean = Math.max(...armMeans);
  const bestArmIndex = armMeans.indexOf(bestArmMean);

  const epsilon = options.epsilon ?? 0.1;
  const ucbC = options.ucbC ?? 0.8;
  const priorAlpha = options.priorAlpha ?? 1;
  const priorBeta = options.priorBeta ?? 1;
  const seed = options.seed ?? DEFAULT_L09_CHALLENGE_SEED;

  if (!Number.isFinite(epsilon) || epsilon < 0 || epsilon > 1) {
    throw new RangeError('epsilon must be in [0, 1]');
  }
  if (!Number.isFinite(ucbC) || ucbC < 0 || ucbC > 5) {
    throw new RangeError('ucbC must be in [0, 5]');
  }

  const algoRng = createPrng(
    seed ^ (strategy === 'epsilon-greedy' ? 0x31415926 : strategy === 'ucb1' ? 0x27182818 : 0x16180339),
  );

  const pulls = new Array<number>(numArms).fill(0);
  const sumRewards = new Array<number>(numArms).fill(0);
  const empiricalMeans = new Array<number>(numArms).fill(0);

  let cumulativeReward = 0;
  let cumulativeRegret = 0;
  const steps: BanditRoundStep[] = [];

  for (let t = 1; t <= numRounds; t++) {
    let chosenArm = 0;

    if (strategy === 'epsilon-greedy') {
      if (algoRng() < epsilon) {
        chosenArm = Math.floor(algoRng() * numArms);
      } else {
        // Argmax empiricalMean (tie-break to lowest index: exposes Play-the-Best-Machine lock-in!)
        let bestVal = -Infinity;
        for (let k = 0; k < numArms; k++) {
          if (empiricalMeans[k] > bestVal) {
            bestVal = empiricalMeans[k];
            chosenArm = k;
          }
        }
      }
    } else if (strategy === 'ucb1') {
      // Pull each arm once first, then pick argmax(Q_t(a) + c * sqrt(ln(t) / N_t(a)))
      const unpulled = pulls.findIndex((c) => c === 0);
      if (unpulled !== -1) {
        chosenArm = unpulled;
      } else {
        let bestUcb = -Infinity;
        const lnT = Math.log(t);
        for (let k = 0; k < numArms; k++) {
          const score = empiricalMeans[k] + ucbC * Math.sqrt(lnT / pulls[k]);
          if (score > bestUcb) {
            bestUcb = score;
            chosenArm = k;
          }
        }
      }
    } else {
      // Thompson Sampling: draw theta_k ~ Beta(priorAlpha + successes_k, priorBeta + failures_k)
      let bestSample = -Infinity;
      for (let k = 0; k < numArms; k++) {
        const successes = sumRewards[k];
        const failures = pulls[k] - successes;
        const sample = sampleBeta(algoRng, priorAlpha + successes, priorBeta + failures);
        if (sample > bestSample) {
          bestSample = sample;
          chosenArm = k;
        }
      }
    }

    const reward = rewardTable[t - 1][chosenArm];
    pulls[chosenArm]++;
    sumRewards[chosenArm] += reward;
    empiricalMeans[chosenArm] = sumRewards[chosenArm] / pulls[chosenArm];

    cumulativeReward += reward;
    cumulativeRegret += bestArmMean - armMeans[chosenArm];

    steps.push({
      round: t,
      chosenArm,
      reward,
      cumulativeReward,
      cumulativeRegret,
      avgRegretPerRound: cumulativeRegret / t,
      armPullCounts: [...pulls],
      empiricalMeans: [...empiricalMeans],
    });
  }

  const label =
    strategy === 'epsilon-greedy'
      ? epsilon === 0
        ? '纯贪心 (ε=0)'
        : `ε-贪心 (ε=${epsilon.toFixed(2)})`
      : strategy === 'ucb1'
        ? `UCB1 (c=${ucbC.toFixed(2)})`
        : '汤普森采样 (Thompson)';

  return {
    strategy,
    label,
    armMeans: [...armMeans],
    bestArmIndex,
    bestArmMean,
    numRounds,
    totalReward: cumulativeReward,
    cumulativeRegret,
    avgRegretPerRound: cumulativeRegret / numRounds,
    armPullCounts: pulls,
    bestArmShare: pulls[bestArmIndex] / numRounds,
    empiricalMeans,
    steps,
  };
}

export interface BanditArenaParams {
  armMeans?: readonly number[];
  numRounds: number;
  epsilon: number;
  ucbC: number;
  seed?: number;
}

export interface BanditArenaResult {
  seed: number;
  armMeans: number[];
  numRounds: number;
  pureGreedy: BanditRunResult;
  epsilonGreedy: BanditRunResult;
  ucb1: BanditRunResult;
  thompson: BanditRunResult;
  oracleExpectedReward: number;
}

/**
 * Runs Pure Greedy (epsilon=0), Tuned Epsilon-Greedy, UCB1, and Thompson Sampling side-by-side
 * on the exact same deterministic reward realizations.
 */
export function runBanditArena(params: BanditArenaParams): BanditArenaResult {
  const armMeans = [...(params.armMeans ?? DEFAULT_BANDIT_ARM_MEANS)];
  const seed = params.seed ?? DEFAULT_L09_CHALLENGE_SEED;
  const rewardTable = generateRewardTable(armMeans, params.numRounds, seed);
  const bestArmMean = Math.max(...armMeans);

  return {
    seed,
    armMeans,
    numRounds: params.numRounds,
    pureGreedy: runBanditStrategy('epsilon-greedy', armMeans, rewardTable, { epsilon: 0, seed }),
    epsilonGreedy: runBanditStrategy('epsilon-greedy', armMeans, rewardTable, {
      epsilon: params.epsilon,
      seed,
    }),
    ucb1: runBanditStrategy('ucb1', armMeans, rewardTable, { ucbC: params.ucbC, seed }),
    thompson: runBanditStrategy('thompson', armMeans, rewardTable, { seed }),
    oracleExpectedReward: bestArmMean * params.numRounds,
  };
}

// ============================================================================
// Interactive Human Manual Play Session (Pure Immutable State Machine)
// ============================================================================

export interface ManualBanditHistoryEntry {
  round: number;
  chosenArm: number;
  reward: number;
  regretAdded: number;
  cumulativeReward: number;
  cumulativeRegret: number;
}

export interface ManualBanditState {
  seed: number;
  armMeans: number[];
  bestArmIndex: number;
  bestArmMean: number;
  maxRounds: number;
  round: number;
  pulls: number[];
  successes: number[];
  totalReward: number;
  cumulativeRegret: number;
  history: ManualBanditHistoryEntry[];
  rewardTable: number[][];
}

export function createManualBanditSession(
  armMeans: readonly number[] = DEFAULT_BANDIT_ARM_MEANS,
  maxRounds = 500,
  seed = DEFAULT_L09_CHALLENGE_SEED,
): ManualBanditState {
  const means = [...armMeans];
  const bestArmMean = Math.max(...means);
  const bestArmIndex = means.indexOf(bestArmMean);
  return {
    seed,
    armMeans: means,
    bestArmIndex,
    bestArmMean,
    maxRounds,
    round: 0,
    pulls: new Array<number>(means.length).fill(0),
    successes: new Array<number>(means.length).fill(0),
    totalReward: 0,
    cumulativeRegret: 0,
    history: [],
    rewardTable: generateRewardTable(means, maxRounds, seed),
  };
}

export function stepManualBandit(state: ManualBanditState, chosenArm: number): ManualBanditState {
  if (chosenArm < 0 || chosenArm >= state.armMeans.length || !Number.isInteger(chosenArm)) {
    throw new RangeError(`Invalid arm index: ${chosenArm}`);
  }
  if (state.round >= state.maxRounds) {
    return state;
  }

  const nextRound = state.round + 1;
  const reward = state.rewardTable[state.round][chosenArm];
  const regretAdded = state.bestArmMean - state.armMeans[chosenArm];

  const pulls = [...state.pulls];
  const successes = [...state.successes];
  pulls[chosenArm]++;
  successes[chosenArm] += reward;

  const totalReward = state.totalReward + reward;
  const cumulativeRegret = state.cumulativeRegret + regretAdded;

  return {
    ...state,
    round: nextRound,
    pulls,
    successes,
    totalReward,
    cumulativeRegret,
    history: [
      ...state.history,
      {
        round: nextRound,
        chosenArm,
        reward,
        regretAdded,
        cumulativeReward: totalReward,
        cumulativeRegret,
      },
    ],
  };
}

// ============================================================================
// L09 Challenge Evaluator
// ============================================================================

export interface L09ChallengeInput {
  manualRounds: number;
  strategy: BanditStrategyId;
  epsilon: number;
  ucbC: number;
  numRounds: number;
  seed?: number;
  armMeans?: readonly number[];
}

export interface L09ChallengeEvaluation {
  challengeId: string;
  lessonId: string;
  isSolved: boolean;
  checklist: ChallengeCheckItem[];
  progressLabel: string;
  arena: BanditArenaResult;
  selectedResult: BanditRunResult;
}

export function evaluateL09Challenge(input: L09ChallengeInput): L09ChallengeEvaluation {
  const arena = runBanditArena({
    armMeans: input.armMeans ?? DEFAULT_BANDIT_ARM_MEANS,
    numRounds: input.numRounds,
    epsilon: input.epsilon,
    ucbC: input.ucbC,
    seed: input.seed ?? DEFAULT_L09_CHALLENGE_SEED,
  });

  const selectedResult =
    input.strategy === 'epsilon-greedy'
      ? arena.epsilonGreedy
      : input.strategy === 'ucb1'
        ? arena.ucb1
        : arena.thompson;

  const manualMet = input.manualRounds >= 20;
  const horizonMet = input.numRounds >= 200;
  const lowRegretMet = selectedResult.avgRegretPerRound <= 0.05;
  const beatGreedyMet =
    arena.pureGreedy.totalReward > 0
      ? selectedResult.totalReward >= arena.pureGreedy.totalReward * 1.2
      : selectedResult.totalReward > 0;

  const isSolved = manualMet && horizonMet && lowRegretMet && beatGreedyMet;

  const improvementPct =
    arena.pureGreedy.totalReward > 0
      ? ((selectedResult.totalReward - arena.pureGreedy.totalReward) / arena.pureGreedy.totalReward) *
        100
      : 0;

  return {
    challengeId: 'ch-09-beat-greedy-regret',
    lessonId: 'lesson-09-multi-armed-bandit',
    isSolved,
    checklist: [
      { label: '亲自上手试玩老虎机 ≥ 20 轮（体验探索与锁死风险）', met: manualMet },
      { label: '算法竞技轮数 T ≥ 200 轮', met: horizonMet },
      {
        label: '当前策略平均每轮遗憾 ≤ 0.05（避免早期锁死在劣臂）',
        met: lowRegretMet,
      },
      {
        label: '累积总收益超越纯贪心 (ε=0) ≥ 20%',
        met: beatGreedyMet,
      },
    ],
    progressLabel: `手玩 ${input.manualRounds}/20 轮 · ${selectedResult.label} 轮均遗憾=${selectedResult.avgRegretPerRound.toFixed(3)}（目标 ≤ 0.050） · 领先纯贪心 ${improvementPct >= 0 ? '+' : ''}${improvementPct.toFixed(1)}%`,
    arena,
    selectedResult,
  };
}
