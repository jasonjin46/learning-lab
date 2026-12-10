/**
 * Lesson 03 Math Engine: Scaled Dot-Product Self-Attention, Causal Masking & Scaling Collapse.
 *
 * Implements real matrix multiplication S = (Q K^T) / scale, optional causal masking (-Infinity),
 * numerically stable row-wise softmax(S), weighted output A · V, Shannon entropy of attention weights,
 * and demonstrates Vaswani et al. (2017) Footnote 4: why unscaled dot products at large d_k (64/512)
 * inflate variance to d_k, driving softmax into saturation with near-zero entropy and vanishing gradients.
 */

import type { ChallengeCheckItem } from '../../../shell/types';

export interface AttentionInput {
  tokens: readonly string[];
  /** Query matrix [seqLen x d_model] */
  Q: readonly (readonly number[])[];
  /** Key matrix [seqLen x d_model] */
  K: readonly (readonly number[])[];
  /** Value matrix [seqLen x d_v] */
  V: readonly (readonly number[])[];
  /** Effective head dimension d_k used for scaling variance simulation */
  dk: number;
  /** Whether to divide QK^T by sqrt(d_k) */
  applyScaling: boolean;
  /** Whether to apply autoregressive upper-triangular causal mask (j > i -> -∞) */
  applyCausalMask: boolean;
}

export interface AttentionOutput {
  tokens: readonly string[];
  seqLen: number;
  dk: number;
  scaleFactor: number;
  rawScores: number[][];
  scaledScores: number[][];
  /** Masked scores (uses -Infinity internally, never format as literal 'Infinity' in UI strings) */
  maskedScores: number[][];
  /** Attention weight matrix A = softmax(maskedScores), every row sums to 1.0 */
  weights: number[][];
  /** Weighted output matrix O = A · V */
  output: number[][];
  /** Per-row Shannon entropy in bits */
  rowEntropies: number[];
  meanEntropy: number;
  /** Max attention weight in each row (approaches 1.0 under softmax saturation) */
  rowMaxWeights: number[];
  meanMaxWeight: number;
  /** Approximate gradient health: max(A_ij * (1 - A_ij)) averaged over rows; near 0 = vanished gradient */
  meanSoftmaxJacobianPeak: number;
  isSaturated: boolean;
  hasFutureLeak: boolean;
}

export const DEMO_SENTENCE_TOKENS = ['猫', '追逐', '了', '那只', '老鼠'] as const;

/**
 * Deterministic 4D semantic Q/K/V vectors for the 5-token sentence ["猫", "追逐", "了", "那只", "老鼠"].
 * When scaled by sqrt(d_k) = sqrt(4) = 2 (or high-d amplified variance), "老鼠" attends cleanly to "追逐" & "猫".
 * When `dk = 512` and `applyScaling = false`, variance inflates by sqrt(512 / 4) = sqrt(128) ≈ 11.31x,
 * reproducing the exact Vaswani et al. (2017) Footnote 4 softmax saturation!
 */
export const DEMO_BASE_Q: readonly (readonly number[])[] = [
  [1.1, 0.2, -0.4, 0.3],  // 猫
  [0.8, 1.3, 0.5, -0.2],  // 追逐
  [0.2, 0.7, 0.9, 0.1],   // 了
  [-0.1, 0.3, 0.6, 1.0],  // 那只
  [0.9, 1.1, -0.2, 1.2],  // 老鼠
];

export const DEMO_BASE_K: readonly (readonly number[])[] = [
  [1.2, 0.5, -0.3, 0.4],  // 猫 (strong subject)
  [0.6, 1.4, 0.4, -0.1],  // 追逐 (action verb)
  [0.1, 0.5, 1.0, 0.2],   // 了
  [-0.2, 0.2, 0.7, 1.1],  // 那只
  [1.3, 1.5, 0.1, 1.4],   // 老鼠 (high norm/future token -> leaks strongly if unmasked!)
];

export const DEMO_BASE_V: readonly (readonly number[])[] = [
  [1.0, 0.0, 0.2],
  [0.2, 1.0, 0.4],
  [0.1, 0.4, 0.9],
  [0.3, 0.2, 0.7],
  [0.9, 0.8, 0.1],
];

/**
 * Numerically stable row-wise softmax supporting -Infinity masked entries.
 */
export function stableSoftmaxRow(row: readonly number[]): number[] {
  let maxVal = -Infinity;
  for (const x of row) {
    if (Number.isFinite(x) && x > maxVal) {
      maxVal = x;
    }
  }
  if (!Number.isFinite(maxVal)) {
    return row.map(() => 0);
  }
  const exps = row.map((x) => (x === -Infinity ? 0 : Math.exp(x - maxVal)));
  const sumExp = exps.reduce((acc, v) => acc + v, 0);
  if (sumExp <= 0) {
    return row.map(() => 0);
  }
  return exps.map((e) => e / sumExp);
}

export function computeSelfAttention(input: AttentionInput): AttentionOutput {
  const seqLen = input.tokens.length;
  const dk = Math.max(1, input.dk);
  const baseDim = Math.max(1, input.Q[0]?.length ?? 1);

  // To faithfully model variance scaling with head dimension d_k while keeping 4D interpretable vectors:
  // Var(q · k) scales linearly with d_k, so dot product std scales by sqrt(dk / baseDim).
  const varianceAmplifier = Math.sqrt(dk / baseDim);
  const scaleFactor = input.applyScaling ? Math.sqrt(dk) : 1;

  const rawScores: number[][] = [];
  const scaledScores: number[][] = [];
  const maskedScores: number[][] = [];
  const weights: number[][] = [];

  for (let i = 0; i < seqLen; i += 1) {
    const rawRow: number[] = [];
    const scaledRow: number[] = [];
    const maskedRow: number[] = [];
    for (let j = 0; j < seqLen; j += 1) {
      let dot = 0;
      for (let m = 0; m < baseDim; m += 1) {
        dot += (input.Q[i]?.[m] ?? 0) * (input.K[j]?.[m] ?? 0);
      }
      const amplifiedDot = dot * varianceAmplifier;
      rawRow.push(amplifiedDot);
      const sVal = amplifiedDot / scaleFactor;
      scaledRow.push(sVal);
      maskedRow.push(input.applyCausalMask && j > i ? -Infinity : sVal);
    }
    rawScores.push(rawRow);
    scaledScores.push(scaledRow);
    maskedScores.push(maskedRow);
    weights.push(stableSoftmaxRow(maskedRow));
  }

  const dv = input.V[0]?.length ?? 1;
  const output: number[][] = [];
  for (let i = 0; i < seqLen; i += 1) {
    const outRow = new Array<number>(dv).fill(0);
    for (let j = 0; j < seqLen; j += 1) {
      const w = weights[i][j];
      for (let m = 0; m < dv; m += 1) {
        outRow[m] += w * (input.V[j]?.[m] ?? 0);
      }
    }
    output.push(outRow);
  }

  const rowEntropies = weights.map((row) => {
    let ent = 0;
    for (const p of row) {
      if (p > 1e-12) {
        ent -= p * Math.log2(p);
      }
    }
    return ent;
  });

  const rowMaxWeights = weights.map((row) => Math.max(...row));
  const rowJacobianPeaks = weights.map((row) =>
    Math.max(...row.map((p) => p * (1 - p))),
  );

  // Exclude row 0 (which trivially has 100% weight on token 0 when causally masked) when assessing saturation
  const evalIndices =
    seqLen === 0
      ? []
      : seqLen > 1
        ? Array.from({ length: seqLen - 1 }, (_, idx) => idx + 1)
        : [0];
  const meanEntropy =
    evalIndices.length === 0
      ? 0
      : evalIndices.reduce((acc, idx) => acc + rowEntropies[idx], 0) / evalIndices.length;
  const meanMaxWeight =
    evalIndices.length === 0
      ? 0
      : evalIndices.reduce((acc, idx) => acc + rowMaxWeights[idx], 0) / evalIndices.length;
  const meanSoftmaxJacobianPeak =
    evalIndices.length === 0
      ? 0
      : evalIndices.reduce((acc, idx) => acc + rowJacobianPeaks[idx], 0) / evalIndices.length;

  const isSaturated =
    seqLen > 0 && (meanMaxWeight > 0.92 || meanSoftmaxJacobianPeak < 0.06);

  let hasFutureLeak = false;
  for (let i = 0; i < seqLen; i += 1) {
    for (let j = i + 1; j < seqLen; j += 1) {
      if (weights[i][j] > 1e-9) {
        hasFutureLeak = true;
      }
    }
  }

  return {
    tokens: input.tokens,
    seqLen,
    dk,
    scaleFactor,
    rawScores,
    scaledScores,
    maskedScores,
    weights,
    output,
    rowEntropies,
    meanEntropy,
    rowMaxWeights,
    meanMaxWeight,
    meanSoftmaxJacobianPeak,
    isSaturated,
    hasFutureLeak,
  };
}

/**
 * Format masked score safely without ever emitting literal 'Infinity' string.
 */
export function formatAttentionScore(score: number): string {
  if (score === -Infinity) return '−∞';
  if (score === Infinity) return '∞';
  if (!Number.isFinite(score)) return '0.00';
  return score.toFixed(2);
}

// ===== L03 Guided Discovery Challenge =====

export interface L03AttentionInput {
  dk: number;
  applyScaling: boolean;
  applyCausalMask: boolean;
}

/**
 * Default dilemma:
 *  - High dimension d_k = 512 WITHOUT sqrt(d_k) scaling -> Softmax saturates (entropy collapses, Jacobian ~0)
 *  - Causal mask OFF -> earlier tokens peek at future token "老鼠" (hasFutureLeak = true)
 */
export const DEFAULT_L03_DILEMMA: L03AttentionInput = {
  dk: 512,
  applyScaling: false,
  applyCausalMask: false,
};

export interface L03Evaluation {
  attention: AttentionOutput;
  isSolved: boolean;
  checklist: ChallengeCheckItem[];
  progressLabel: string;
}

export function evaluateL03AttentionChallenge(input: L03AttentionInput): L03Evaluation {
  const attention = computeSelfAttention({
    tokens: DEMO_SENTENCE_TOKENS,
    Q: DEMO_BASE_Q,
    K: DEMO_BASE_K,
    V: DEMO_BASE_V,
    dk: input.dk,
    applyScaling: input.applyScaling,
    applyCausalMask: input.applyCausalMask,
  });

  const checklist: ChallengeCheckItem[] = [
    {
      label: `保持高维模型规格 d_k ≥ 64（当前 d_k=${attention.dk}，不可靠缩小维度偷懒）`,
      met: attention.dk >= 64,
    },
    {
      label: '启用 1/√d_k 缩放消除方差爆炸',
      met: input.applyScaling,
    },
    {
      label: '启用因果掩码（Causal Mask），严禁偷看未来 Token',
      met: !attention.hasFutureLeak && input.applyCausalMask,
    },
    {
      label: `消除 Softmax 饱和与梯度消失（均最大权重 ≤ 0.85 且梯度峰值 ≥ 0.12，当前权重 ${attention.meanMaxWeight.toFixed(2)}，梯度 ${attention.meanSoftmaxJacobianPeak.toFixed(3)}）`,
      met: !attention.isSaturated && attention.meanMaxWeight <= 0.85 && attention.meanSoftmaxJacobianPeak >= 0.12,
    },
  ];

  const isSolved = checklist.every((c) => c.met);
  const progressLabel = `最大权重均值 ${attention.meanMaxWeight.toFixed(2)} ｜ 梯度峰值 ${attention.meanSoftmaxJacobianPeak.toFixed(3)} ｜ 未来泄漏：${attention.hasFutureLeak ? '有' : '无'}`;

  return {
    attention,
    isSolved,
    checklist,
    progressLabel,
  };
}
