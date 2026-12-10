/**
 * Unified Pure-Math Guided Discovery Challenge Evaluators & Registry for `probability-bayesian` (L01-L10).
 *
 * Bridges Modules 1-5 (`baseRate`, `bayesUpdate`, `montyHall`, `survivorshipBias`, `simpsonParadox`)
 * and Modules 6-10 (`llnRegression`, `fatTails`, `prospectTheory`, `multiArmedBandit`, `prisonersDilemma`).
 *
 * Invariants:
 * 1) Default initial state for every challenge L01..L10 evaluates to `isSolved === false`.
 * 2) Deterministic default seeds guarantee reproducible solvability for stochastic/PRNG challenges (L03, L04, L06, L07, L09, L10).
 * 3) Two-phase challenges (L05, L08, L10) strictly enforce explicit Phase-1 observation flags.
 */

import type { ChallengeCheckItem } from '../../../shell/types';
import {
  DEFAULT_L01_CHALLENGE_INPUT,
  evaluateLesson01Challenge,
  type Lesson01ChallengeInput,
} from './baseRate';
import {
  DEFAULT_L02_CHALLENGE_INPUT,
  evaluateLesson02Challenge,
  type Lesson02ChallengeInput,
} from './bayesUpdate';
import {
  DEFAULT_L03_CHALLENGE_SEED,
  evaluateLesson03Challenge,
  type Lesson03ChallengeInput,
} from './montyHall';
import {
  DEFAULT_L04_ARMOR,
  DEFAULT_L04_FUND_INPUT,
  evaluateLesson04Challenge,
  type Lesson04ChallengeInput,
} from './survivorshipBias';
import {
  DEFAULT_L05_CHALLENGE_INPUT,
  evaluateLesson05Challenge,
  type Lesson05ChallengeInput,
} from './simpsonParadox';
import {
  DEFAULT_L06_CHALLENGE_SEED,
  evaluateL06Challenge,
  type L06ChallengeEvaluation,
  type L06ChallengeInput,
} from './llnRegression';
import {
  DEFAULT_L07_CHALLENGE_SEED,
  evaluateL07Challenge,
  type L07ChallengeEvaluation,
  type L07ChallengeInput,
} from './fatTails';
import {
  CANONICAL_CPT_PARAMS,
  evaluateL08Challenge,
  type L08ChallengeEvaluation,
  type L08ChallengeInput,
} from './prospectTheory';
import {
  DEFAULT_BANDIT_ARM_MEANS,
  DEFAULT_L09_CHALLENGE_SEED,
  evaluateL09Challenge,
  type L09ChallengeEvaluation,
  type L09ChallengeInput,
} from './multiArmedBandit';
import {
  DEFAULT_L10_CHALLENGE_SEED,
  evaluateL10Challenge,
  type L10ChallengeEvaluation,
  type L10ChallengeInput,
} from './prisonersDilemma';

export interface ChallengeEvaluation {
  challengeId: string;
  lessonId: string;
  isSolved: boolean;
  checklist: ChallengeCheckItem[];
  progressLabel: string;
}

export interface ChallengeMetadata {
  lessonNumber: number;
  lessonId: string;
  challengeId: string;
  title: string;
  goal: string;
  twoPhase: boolean;
  deterministicSeed?: number;
}

export const PB_CHALLENGES: readonly ChallengeMetadata[] = [
  {
    lessonNumber: 1,
    lessonId: 'lesson-01-base-rate-fallacy',
    challengeId: 'ch-01-push-ppv-above-80',
    title: '闯关任务：破解千分之一罕见病假阳性灾难',
    goal: '保持患病率 ≤ 0.5%、综合灵敏度 ≥ 95%，通过提高特异度或增加独立复检将 PPV 推高至 ≥ 80%',
    twoPhase: false,
  },
  {
    lessonNumber: 2,
    lessonId: 'lesson-02-bayesian-updating',
    challengeId: 'ch-02-overturn-strong-prior',
    title: '闯关任务：用序贯证据逆转 1% 怀疑先验',
    goal: '从先验 P(H) ≤ 2%（默认 1%）出发，在 ≤ 6 步合法证据（LR ∈ [1.0, 10.0]）内将后验推翻至 ≥ 90%',
    twoPhase: false,
  },
  {
    lessonNumber: 3,
    lessonId: 'lesson-03-monty-hall',
    challengeId: 'ch-03-monty-convergence',
    title: '闯关任务：亲测 N 门蒙提霍尔收敛法则',
    goal: '完成 ≥ 5 局手玩，并在标准主持人 N ≥ 10 扇门（打开 N-2 扇空门）下模拟 ≥ 200 局，使换门胜率收敛到理论 (N-1)/N ±4% 内且领先不换 ≥ 25 pp',
    twoPhase: false,
    deterministicSeed: DEFAULT_L03_CHALLENGE_SEED,
  },
  {
    lessonNumber: 4,
    lessonId: 'lesson-04-survivorship-bias',
    challengeId: 'ch-04-wald-armor-and-cohort',
    title: '闯关任务：Wald 装甲分配与基金墓地照妖镜',
    goal: '在 4 块装甲预算内将轰炸机坠毁率降至 ≤ 18%，并在 ≥ 50 支基金中开启淘汰阈值暴露出 ≥ +8.0 pp 幸存者虚高偏差',
    twoPhase: false,
    deterministicSeed: 1943,
  },
  {
    lessonNumber: 5,
    lessonId: 'lesson-05-simpson-paradox',
    challengeId: 'ch-05-trigger-and-cure-simpson',
    title: '闯关任务：先亲手制造辛普森悖论，再用 RCT 治愈它',
    goal: '阶段 1 构造“A 在轻/重症均胜 ≥ 5 pp 但总计反输 B ≥ 5 pp”；阶段 2 执行 50/50 随机均衡配比消除反转并恢复总计 A > B',
    twoPhase: true,
  },
  {
    lessonNumber: 6,
    lessonId: 'lesson-06-lln-reversion-gambler',
    challengeId: 'ch-06-bust-gambler-myth',
    title: '闯关任务：500 步击碎赌徒谬误与均值回归标定',
    goal: '保持 p=0.50 跑满 ≥ 500 步观测到 max|正-反| ≥ 10 且频率误差 ≤ 3%，同时在零技能变化下调高噪声比使前 10% 复测回落 ≥ 30%',
    twoPhase: false,
    deterministicSeed: DEFAULT_L06_CHALLENGE_SEED,
  },
  {
    lessonNumber: 7,
    lessonId: 'lesson-07-normal-vs-fat-tail',
    challengeId: 'ch-07-break-sample-mean',
    title: '闯关任务：用肥尾黑天鹅击穿大数定律样本均值',
    goal: '将帕累托尾指数调至 α ≤ 1.2 并抽样 ≥ 500 次，在 t ≥ 200 后期观测到单次黑天鹅将样本均值拉偏 ≥ 25%（正态波动 < 2%）',
    twoPhase: false,
    deterministicSeed: DEFAULT_L07_CHALLENGE_SEED,
  },
  {
    lessonNumber: 8,
    lessonId: 'lesson-08-prospect-theory',
    challengeId: 'ch-08-trigger-fourfold-reversal',
    title: '闯关任务：触发前景理论四重反射，再回归理性期望值',
    goal: '阶段 1 在典型损失厌恶与概率扭曲下观测收益/损失四重风险反转；阶段 2 将 λ 调回 1.0 (±0.10) 且 γ⁺/γ⁻ ≥ 0.95 恢复 EV 一致性',
    twoPhase: true,
  },
  {
    lessonNumber: 9,
    lessonId: 'lesson-09-multi-armed-bandit',
    challengeId: 'ch-09-beat-greedy-regret',
    title: '闯关任务：逃离纯贪心陷阱，把每轮遗憾压到 0.05 以下',
    goal: '手玩 ≥ 20 轮后在 ≥ 200 轮算法竞技中调优探索参数，使平均每轮遗憾 ≤ 0.05 且总收益超越纯贪心 (ε=0) ≥ 20%',
    twoPhase: false,
    deterministicSeed: DEFAULT_L09_CHALLENGE_SEED,
  },
  {
    lessonNumber: 10,
    lessonId: 'lesson-10-iterated-prisoners-dilemma',
    challengeId: 'ch-10-sustain-cooperation-under-noise',
    title: '闯关任务：观测噪声回声崩溃，并用宽容/低噪重建合作生态',
    goal: '阶段 1 在 10% 噪声下观测纯 TFT 崩溃；阶段 2 引入宽容策略 (GTFT/TF2T ≥ 15%) 或将噪声降至 ≤ 2%（轮数 ≥ 40），使末代合作占比 ≥ 75%',
    twoPhase: true,
    deterministicSeed: DEFAULT_L10_CHALLENGE_SEED,
  },
];

// ============================================================================
// Canonical Default Initial Challenge Inputs (ALL evaluate to isSolved === false)
// ============================================================================

export const DEFAULT_L03_CHALLENGE_INPUT: Lesson03ChallengeInput = {
  manualRoundsPlayed: 0,
  numDoors: 3,
  openedDoors: 1,
  simulatedTrials: 50,
  variant: 'standard',
  seed: DEFAULT_L03_CHALLENGE_SEED,
};

export const DEFAULT_L04_CHALLENGE_INPUT: Lesson04ChallengeInput = {
  armor: DEFAULT_L04_ARMOR,
  fundInput: DEFAULT_L04_FUND_INPUT,
};

export const DEFAULT_L05_FULL_CHALLENGE_INPUT: Lesson05ChallengeInput = {
  ...DEFAULT_L05_CHALLENGE_INPUT,
  phase1ReversedObserved: false,
};

export const DEFAULT_L06_CHALLENGE_INPUT: L06ChallengeInput = {
  numFlips: 20,
  seed: DEFAULT_L06_CHALLENGE_SEED,
  fairProb: 0.5,
  sigmaSkill: 15,
  sigmaNoise: 3,
};

export const DEFAULT_L07_CHALLENGE_INPUT: L07ChallengeInput = {
  paretoAlpha: 3.0,
  numDraws: 100,
  seed: DEFAULT_L07_CHALLENGE_SEED,
};

export const DEFAULT_L08_CHALLENGE_INPUT: L08ChallengeInput = {
  params: CANONICAL_CPT_PARAMS,
  phase1FourfoldObserved: false,
};

export const DEFAULT_L09_CHALLENGE_INPUT: L09ChallengeInput = {
  manualRounds: 0,
  strategy: 'epsilon-greedy',
  epsilon: 0,
  ucbC: 0.7,
  numRounds: 50,
  seed: DEFAULT_L09_CHALLENGE_SEED,
  armMeans: DEFAULT_BANDIT_ARM_MEANS,
};

export const DEFAULT_L10_CHALLENGE_INPUT: L10ChallengeInput = {
  initialShares: { TFT: 0.25, ALL_D: 0.45, ALL_C: 0.3 },
  roundsPerMatch: 150,
  noise: 0.1,
  generations: 30,
  seed: DEFAULT_L10_CHALLENGE_SEED,
  phase1NoisyCollapseObserved: false,
};

// ============================================================================
// Unified L01-L10 Challenge Evaluator Exports
// ============================================================================

export function evaluateL01Challenge(input: Lesson01ChallengeInput): ChallengeEvaluation {
  return evaluateLesson01Challenge(input);
}

export function evaluateL02Challenge(input: Lesson02ChallengeInput): ChallengeEvaluation {
  return evaluateLesson02Challenge(input);
}

export function evaluateL03Challenge(input: Lesson03ChallengeInput): ChallengeEvaluation {
  return evaluateLesson03Challenge(input);
}

export function evaluateL04Challenge(input: Lesson04ChallengeInput): ChallengeEvaluation {
  return evaluateLesson04Challenge(input);
}

export function evaluateL05Challenge(input: Lesson05ChallengeInput): ChallengeEvaluation {
  return evaluateLesson05Challenge(input);
}

export {
  DEFAULT_L01_CHALLENGE_INPUT,
  DEFAULT_L02_CHALLENGE_INPUT,
  DEFAULT_L05_CHALLENGE_INPUT,
  evaluateL06Challenge,
  evaluateL07Challenge,
  evaluateL08Challenge,
  evaluateL09Challenge,
  evaluateL10Challenge,
  type L06ChallengeEvaluation,
  type L06ChallengeInput,
  type L07ChallengeEvaluation,
  type L07ChallengeInput,
  type L08ChallengeEvaluation,
  type L08ChallengeInput,
  type L09ChallengeEvaluation,
  type L09ChallengeInput,
  type L10ChallengeEvaluation,
  type L10ChallengeInput,
  type Lesson01ChallengeInput,
  type Lesson02ChallengeInput,
  type Lesson03ChallengeInput,
  type Lesson04ChallengeInput,
  type Lesson05ChallengeInput,
};
