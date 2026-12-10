/**
 * Pure TypeScript mathematical engine for Lesson 05:
 * Simpson's Paradox, Confounding Weights & RCT Balance Cure.
 *
 * Grounded in:
 * - [Doc02-GrinsteadSnell, p.162] Exercise 30 Luxco light bulbs (.2% < .25%, .55% < .6%, pooled .43% > .37%)
 * - [Doc03-TK1974] Causal vs correlational inference
 * - Empirical benchmark: Kidney Stone Treatment (Charig et al., 1986) & UC Berkeley 1973 (Bickel et al., 1975)
 */

import type { ChallengeCheckItem } from '../../../shell/types';

export interface ChallengeEvaluation {
  challengeId: string;
  lessonId: string;
  isSolved: boolean;
  checklist: ChallengeCheckItem[];
  progressLabel: string;
}

export interface SimpsonSubgroupInput {
  /** Group A subgroup 1 (Mild / Small / Regular / Dept A) sample size */
  nAMild: number;
  /** Group A subgroup 2 (Severe / Large / Soft-Glow / Dept B) sample size */
  nASevere: number;
  /** Group B subgroup 1 sample size */
  nBMild: number;
  /** Group B subgroup 2 sample size */
  nBSevere: number;
  /** Success rate of A in subgroup 1, in [0, 1] */
  rateAMild: number;
  /** Success rate of A in subgroup 2, in [0, 1] */
  rateASevere: number;
  /** Success rate of B in subgroup 1, in [0, 1] */
  rateBMild: number;
  /** Success rate of B in subgroup 2, in [0, 1] */
  rateBSevere: number;
}

export interface SimpsonAnalysis {
  nAMild: number;
  nASevere: number;
  nATotal: number;
  nBMild: number;
  nBSevere: number;
  nBTotal: number;
  shareASevere: number;
  shareBSevere: number;
  rateAMild: number;
  rateASevere: number;
  rateBMild: number;
  rateBSevere: number;
  pooledRateA: number;
  pooledRateB: number;
  diffMild: number;
  diffSevere: number;
  diffPooled: number;
  aWinsBothSubgroups: boolean;
  bWinsBothSubgroups: boolean;
  isSimpsonReversal: boolean;
  isRctBalanced: boolean;
}

function clamp01(val: number): number {
  if (!Number.isFinite(val)) return 0;
  return Math.max(0, Math.min(1, val));
}

function safeCount(val: number): number {
  if (!Number.isFinite(val)) return 1;
  return Math.max(1, Math.round(val));
}

/**
 * Evaluates subgroup rates vs exact weighted pooled rates and detects Simpson's Reversal.
 */
export function analyzeSimpsonParadox(input: SimpsonSubgroupInput): SimpsonAnalysis {
  const nAMild = safeCount(input.nAMild);
  const nASevere = safeCount(input.nASevere);
  const nBMild = safeCount(input.nBMild);
  const nBSevere = safeCount(input.nBSevere);

  const nATotal = nAMild + nASevere;
  const nBTotal = nBMild + nBSevere;

  const rateAMild = clamp01(input.rateAMild);
  const rateASevere = clamp01(input.rateASevere);
  const rateBMild = clamp01(input.rateBMild);
  const rateBSevere = clamp01(input.rateBSevere);

  const pooledRateA = (nAMild * rateAMild + nASevere * rateASevere) / nATotal;
  const pooledRateB = (nBMild * rateBMild + nBSevere * rateBSevere) / nBTotal;

  const diffMild = rateAMild - rateBMild;
  const diffSevere = rateASevere - rateBSevere;
  const diffPooled = pooledRateA - pooledRateB;

  const aWinsBothSubgroups = diffMild > 1e-9 && diffSevere > 1e-9;
  const bWinsBothSubgroups = diffMild < -1e-9 && diffSevere < -1e-9;
  const isSimpsonReversal =
    (aWinsBothSubgroups && diffPooled < -1e-9) || (bWinsBothSubgroups && diffPooled > 1e-9);

  const shareASevere = nASevere / nATotal;
  const shareBSevere = nBSevere / nBTotal;
  const isRctBalanced =
    Math.abs(shareASevere - 0.5) <= 0.02 + 1e-9 && Math.abs(shareBSevere - 0.5) <= 0.02 + 1e-9;

  return {
    nAMild,
    nASevere,
    nATotal,
    nBMild,
    nBSevere,
    nBTotal,
    shareASevere,
    shareBSevere,
    rateAMild,
    rateASevere,
    rateBMild,
    rateBSevere,
    pooledRateA,
    pooledRateB,
    diffMild,
    diffSevere,
    diffPooled,
    aWinsBothSubgroups,
    bWinsBothSubgroups,
    isSimpsonReversal,
    isRctBalanced,
  };
}

/**
 * Simulates an idealized Randomized Controlled Trial (RCT) that balances severity 50/50
 * across Treatment A and Treatment B while preserving intrinsic subgroup efficacy.
 */
export function applyRctRandomization(
  input: SimpsonSubgroupInput,
  perArmSize = 200
): SimpsonSubgroupInput {
  const half = Math.max(10, Math.round(perArmSize / 2));
  return {
    ...input,
    nAMild: half,
    nASevere: half,
    nBMild: half,
    nBSevere: half,
  };
}

/**
 * Checks whether a strong Simpson Reversal is observed (A beats B in both Mild & Severe by >= 5 pp,
 * yet B beats A overall by >= 5 pp). Used by L05 UI to set `phase1ReversedObserved = true`.
 */
export function isStrongSimpsonReversal(analysis: SimpsonAnalysis): boolean {
  return (
    analysis.diffMild >= 0.05 - 1e-9 &&
    analysis.diffSevere >= 0.05 - 1e-9 &&
    analysis.diffPooled <= -0.05 + 1e-9
  );
}

/** Charig et al. (1986) Kidney Stone Treatment benchmark: A wins both 93%>87% & 73%>69%, loses pooled 78% < 83% */
export const KIDNEY_STONE_PRESET: SimpsonSubgroupInput = {
  nAMild: 87,
  nASevere: 263,
  nBMild: 270,
  nBSevere: 80,
  rateAMild: 81 / 87, // 0.9310
  rateASevere: 192 / 263, // 0.7300
  rateBMild: 234 / 270, // 0.8667
  rateBSevere: 55 / 80, // 0.6875
};

/** Grinstead & Snell [p.162] Exercise 30 Luxco light bulbs (non-defect rate = 1 - defectRate) */
export const LUXCO_BULB_PRESET: SimpsonSubgroupInput = {
  nAMild: 1000, // Regular
  nASevere: 2000, // Soft-Glow
  nBMild: 2000, // Regular
  nBSevere: 1000, // Soft-Glow
  rateAMild: 1 - 0.002, // 0.9980 (2 bad / 1000)
  rateASevere: 1 - 0.0055, // 0.9945 (11 bad / 2000)
  rateBMild: 1 - 0.0025, // 0.9975 (5 bad / 2000)
  rateBSevere: 1 - 0.006, // 0.9940 (6 bad / 1000)
};

/** Default L05 challenge initial state (non-reversed balanced starting point -> isSolved === false) */
export const DEFAULT_L05_CHALLENGE_INPUT: SimpsonSubgroupInput = {
  nAMild: 100,
  nASevere: 100,
  nBMild: 100,
  nBSevere: 100,
  rateAMild: 0.92,
  rateASevere: 0.68,
  rateBMild: 0.84,
  rateBSevere: 0.60,
};

export interface Lesson05ChallengeInput extends SimpsonSubgroupInput {
  /** Explicitly tracked in UI state when user triggers a valid strong Simpson reversal in Phase 1 */
  phase1ReversedObserved: boolean;
  analysis?: SimpsonAnalysis;
}

/**
 * L05 Guided Discovery Challenge (`ch-05-trigger-and-cure-simpson`, Two-Phase):
 * - Phase 1: Observe a strong Simpson Reversal (A beats B in both Mild & Severe by >= 5 pp,
 *            yet B beats A overall by >= 5 pp) -> sets `phase1ReversedObserved = true`.
 * - Phase 2: Apply RCT 50/50 severity balance to cure confounding and restore true causal ranking (A > B overall).
 */
export function evaluateLesson05Challenge(input: Lesson05ChallengeInput): ChallengeEvaluation {
  const analysis = input.analysis ?? analyzeSimpsonParadox(input);

  const phase1Met = Boolean(input.phase1ReversedObserved);
  const subgroupAdvantageMet =
    analysis.diffMild >= 0.05 - 1e-9 && analysis.diffSevere >= 0.05 - 1e-9;
  const rctBalancedMet = analysis.isRctBalanced;
  const causalRestoredMet = analysis.diffPooled >= 0.05 - 1e-9 && !analysis.isSimpsonReversal;

  return {
    challengeId: 'ch-05-trigger-and-cure-simpson',
    lessonId: 'lesson-05-simpson-paradox',
    isSolved: phase1Met && subgroupAdvantageMet && rctBalancedMet && causalRestoredMet,
    checklist: [
      {
        label: '阶段 1：通过调整分组人数权重制造辛普森反转（A 两亚组均胜 ≥ 5 pp，但总计反而输 B ≥ 5 pp）',
        met: phase1Met,
      },
      {
        label: '保持 A 在轻症与重症两组均优于 B（各领先 ≥ 5 pp）',
        met: subgroupAdvantageMet,
      },
      {
        label: '阶段 2：执行 RCT 50/50 随机均衡配比，彻底消除反转并恢复总计 A > B（≥ 5 pp）',
        met: rctBalancedMet && causalRestoredMet,
      },
    ],
    progressLabel: `阶段1已触发=${phase1Met ? '是' : '否'} · 轻症差 ${(analysis.diffMild * 100).toFixed(1)}pp · 重症差 ${(analysis.diffSevere * 100).toFixed(1)}pp · 总计差 ${(analysis.diffPooled * 100).toFixed(1)}pp`,
  };
}
