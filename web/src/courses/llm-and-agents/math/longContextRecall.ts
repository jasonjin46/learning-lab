/**
 * Lesson 06 Math Engine: Lost in the Middle, U-Shaped Recall Curve & Context Rot.
 *
 * Calibrated directly to Liu et al. (2023/2024) "Lost in the Middle: How Language Models Use Long Contexts"
 * and Anthropic's "Context Rot / Attention Budget" model:
 *  - GPT-3.5-Turbo 20-doc (~4K tokens): Pos 1 = 75.8%, Pos 5 = 57.2%, Pos 10 = 53.8% (< closed-book 56.1%!),
 *    Pos 15 = 55.4%, Pos 20 = 63.2% (and 30-doc mid trough drops to 50.5%).
 *  - Expanding window (4K -> 16K, 8K -> 100K) does NOT cure the U-shape.
 *  - Distractor count & context length L dilute attention signal-to-noise (Context Rot).
 *  - Reordering highest-relevance evidence to primacy/recency positions + pruning distractors rescues recall.
 */

import type { ChallengeCheckItem } from '../../../shell/types';

export interface LongContextInput {
  /** Number of retrieved/stuffed documents in the prompt (5 to 50) */
  numDocs: number;
  /** 1-indexed position of the true gold evidence document (1 .. numDocs) */
  goldPosition: number;
  /** Average tokens per document (e.g. 200 -> 20 docs = ~4K tokens; 1000 -> 30 docs = 30K tokens) */
  tokensPerDoc: number;
  /** Model context window size in tokens (e.g. 4096, 16384, 100000) */
  windowSizeTokens: number;
  /** Task type: 'multi-doc-qa' (semantic reasoning, strong U-drop) vs 'synthetic-kv' (NIAH extraction, masked) */
  taskMode: 'multi-doc-qa' | 'synthetic-kv';
  /** Whether Query-Aware Reordering (putting top evidence at edges) is enabled */
  reorderToEdges: boolean;
}

export interface PositionCurvePoint {
  position: number;
  relativeDepth: number;
  accuracyPct: number;
  isCurrentGoldPosition: boolean;
}

export interface LongContextResult {
  totalContextTokens: number;
  windowUtilizationPct: number;
  effectiveGoldPosition: number;
  closedBookBaselinePct: number;
  predictedAccuracyPct: number;
  /** Signal-to-noise ratio in attention budget (1 / effective noise dilution) */
  attentionSignalToNoise: number;
  /** Context Rot penalty in percentage points due to total token length & distractors */
  contextRotDropPctPts: number;
  /** Whether accuracy fell below closed-book (giving 0 docs!) */
  worseThanClosedBook: boolean;
  /** Full U-shaped curve across candidate positions for plotting */
  positionCurve: PositionCurvePoint[];
}

/**
 * Exact empirical anchor points from Liu et al. (2023) Table 1, Table 6 & Table 7 (GPT-3.5-Turbo).
 */
export const LIU_2023_BENCHMARKS = {
  closedBookPct: 56.1,
  oraclePct: 87.8,
  twentyDocs: [
    { pos: 1, pct: 75.8 },
    { pos: 5, pct: 57.2 },
    { pos: 10, pct: 53.8 },
    { pos: 15, pct: 55.4 },
    { pos: 20, pct: 63.2 },
  ],
  thirtyDocsMiddlePct: 50.5,
} as const;

/**
 * Compute positional recall accuracy (%) for a gold document at relative depth u in [0, 1]
 * given total document count `numDocs`, total context tokens `L`, and task mode.
 *
 * Calibrated to match Liu et al. (2023) 20-doc GPT-3.5 anchors within < 1 percentage point:
 *   u = 0 (pos 1): ~75.8%
 *   u = 0.47 (pos 10/20): ~53.8%
 *   u = 1.0 (pos 20): ~63.2%
 */
export function predictPositionalAccuracyPct(params: {
  relativeDepth: number;
  numDocs: number;
  totalContextTokens: number;
  taskMode: 'multi-doc-qa' | 'synthetic-kv';
}): number {
  const u = Math.max(0, Math.min(1, params.relativeDepth));
  const docs = Math.max(2, params.numDocs);
  const tokens = Math.max(200, params.totalContextTokens);

  if (params.taskMode === 'synthetic-kv') {
    // Claude-1.3 / GPT-3.5-16K NIAH/KV retrieval: artificially near 98-100% except extreme middle at massive noise
    const mildDip = 4.5 * Math.exp(-Math.pow((u - 0.52) / 0.22, 2));
    const lenPenalty = Math.max(0, Math.log2(tokens / 4000)) * 1.1;
    return Math.max(70, Math.min(99.8, 99.2 - mildDip - lenPenalty));
  }

  // Asymmetric U-shaped curve calibrated to Liu et al. (2023) Table 6 & 7:
  //   u = 0 (pos 1): ~75.8%
  //   u = 9/19 (pos 10/20): ~53.9% (< closed-book 56.1%)
  //   u = 1 (pos 20): ~63.2%
  const primacy = 24.0 * Math.pow(1 - u, 4.2);
  const recency = 11.4 * Math.pow(u, 3.8);

  // Distractor dilution: moving from 5 docs -> 20 docs -> 50 docs lowers trough (Liu et al. Fig 3 & Table 7)
  // At 20 docs: troughBase = 51.8 -> pos 10 ~53.9%
  // At 30 docs: trough drops ~3.3 pts to ~50.6%
  const docDilution = 5.6 * Math.log2(docs / 20);
  // Context Rot from ultra-long sequences (beyond 4K tokens, attention budget dilutes smoothly)
  const tokenRot = Math.max(0, Math.log2(tokens / 4000)) * 2.4;

  const trough = 51.8 - docDilution - tokenRot;
  const raw = trough + primacy + recency;
  return Math.max(25, Math.min(92, raw));
}

export function simulateLongContextRecall(input: LongContextInput): LongContextResult {
  const numDocs = Math.max(2, Math.min(60, Math.round(input.numDocs)));
  const clampedGold = Math.max(1, Math.min(numDocs, Math.round(input.goldPosition)));
  const tokensPerDoc = Math.max(100, input.tokensPerDoc);
  const totalContextTokens = numDocs * tokensPerDoc;
  const windowSizeTokens = Math.max(1024, input.windowSizeTokens);
  const windowUtilizationPct = Math.min(100, (totalContextTokens / windowSizeTokens) * 100);

  // Query-aware reordering moves the gold/top-ranked chunk to position 1 (primacy edge)
  const effectiveGoldPosition = input.reorderToEdges ? 1 : clampedGold;

  const positionCurve: PositionCurvePoint[] = [];
  for (let pos = 1; pos <= numDocs; pos += 1) {
    const rel = numDocs > 1 ? (pos - 1) / (numDocs - 1) : 0;
    const acc = predictPositionalAccuracyPct({
      relativeDepth: rel,
      numDocs,
      totalContextTokens,
      taskMode: input.taskMode,
    });
    positionCurve.push({
      position: pos,
      relativeDepth: rel,
      accuracyPct: acc,
      isCurrentGoldPosition: pos === effectiveGoldPosition,
    });
  }

  const currentPoint = positionCurve[effectiveGoldPosition - 1];
  const predictedAccuracyPct = currentPoint?.accuracyPct ?? LIU_2023_BENCHMARKS.closedBookPct;

  // Baseline accuracy at 5 clean docs (200 tok/doc = 1K tokens) at same relative edge to quantify Context Rot
  const cleanEdgeAcc = predictPositionalAccuracyPct({
    relativeDepth: 0,
    numDocs: 5,
    totalContextTokens: 1000,
    taskMode: input.taskMode,
  });
  const contextRotDropPctPts = Math.max(0, cleanEdgeAcc - predictedAccuracyPct);

  // Signal-to-noise ratio decays with distractor count and middle burial
  const edgeBoost = effectiveGoldPosition <= 2 || effectiveGoldPosition >= numDocs - 1 ? 1.8 : 0.7;
  const attentionSignalToNoise = (10 * edgeBoost) / (numDocs * (1 + totalContextTokens / 16000));

  return {
    totalContextTokens,
    windowUtilizationPct,
    effectiveGoldPosition,
    closedBookBaselinePct: LIU_2023_BENCHMARKS.closedBookPct,
    predictedAccuracyPct,
    attentionSignalToNoise,
    contextRotDropPctPts,
    worseThanClosedBook: predictedAccuracyPct < LIU_2023_BENCHMARKS.closedBookPct,
    positionCurve,
  };
}

// ===== L06 Guided Discovery Challenge =====

export type L06LongContextInput = LongContextInput;

/**
 * Default dilemma:
 *  - 30 docs stuffed into a 16K window (~24K? no, 30 * 400 = 12,000 tokens inside 16,384 window)
 *  - Gold evidence sits right in the middle (#15 of 30)
 *  - Result: Accuracy crashes to ~46-48%, well BELOW closed-book (56.1%)!
 */
export const DEFAULT_L06_DILEMMA: L06LongContextInput = {
  numDocs: 30,
  goldPosition: 15,
  tokensPerDoc: 400,
  windowSizeTokens: 16384,
  taskMode: 'multi-doc-qa',
  reorderToEdges: false,
};

export interface L06Evaluation {
  result: LongContextResult;
  isSolved: boolean;
  checklist: ChallengeCheckItem[];
  progressLabel: string;
}

/**
 * L06 Challenge Goal:
 * Rescue the Multi-Doc QA accuracy from Lost-in-the-Middle & Context Rot:
 *  1. Stay on realistic `'multi-doc-qa'` mode (don't cheat by switching to synthetic NIAH!)
 *  2. Prune distractors (`numDocs <= 8`) AND place/reorder key evidence to the primacy/recency edge
 *  3. Beat closed-book baseline by wide margin: `predictedAccuracyPct >= 78.0%`
 */
export function evaluateL06LongContextChallenge(input: L06LongContextInput): L06Evaluation {
  const result = simulateLongContextRecall(input);

  const isRealTask = input.taskMode === 'multi-doc-qa';
  const prunedDistractors = input.numDocs <= 8;
  const edgePlaced =
    result.effectiveGoldPosition === 1 || result.effectiveGoldPosition === input.numDocs;
  const highAccuracy = result.predictedAccuracyPct >= 78.0;

  const checklist: ChallengeCheckItem[] = [
    {
      label: '保持真实多文档语义推理任务（不可切到合成 NIAH 提取测试掩耳盗铃）',
      met: isRealTask,
    },
    {
      label: `精简干扰文档至 ≤ 8 篇（当前 ${input.numDocs} 篇，压缩无效 Context Rot）`,
      met: prunedDistractors,
    },
    {
      label: `将核心证据重排至首/尾注意力优势区（当前有效位置 #${result.effectiveGoldPosition}/${input.numDocs}）`,
      met: edgePlaced,
    },
    {
      label: `问答准确率 ≥ 78.0%（当前 ${result.predictedAccuracyPct.toFixed(1)}%，闭卷基线 56.1%）`,
      met: highAccuracy,
    },
  ];

  const isSolved = checklist.every((c) => c.met);
  const progressLabel = `准确率 ${result.predictedAccuracyPct.toFixed(1)}%（闭卷 56.1%）｜ 有效位置 #${result.effectiveGoldPosition}/${input.numDocs}`;

  return {
    result,
    isSolved,
    checklist,
    progressLabel,
  };
}
