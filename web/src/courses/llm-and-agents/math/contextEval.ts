/**
 * Lesson 10 Math Engine: Context Engineering, Workflow-vs-Agent Selector & Eval Harness.
 *
 * Implements:
 *  1. Anthropic "Building Effective Agents" complexity & architecture scorer:
 *     Evaluates path predictability, step budget uncertainty, latency tolerance, and verification ease
 *     to distinguish when to use a deterministic Workflow (Chaining / Routing / Parallel / Evaluator-Optimizer)
 *     vs an autonomous Agent vs Sub-Agent Context Isolation.
 *  2. Context Window Token Budget Allocator (System Prompt, Tool Definitions, Structured Memory,
 *     Retrieved Chunks, Conversation History) with Compaction & Just-in-Time cleanup modeling.
 *  3. Eval Harness: pass@k = 1 - (1 - p)^k, train-set prompt overfitting vs held-out generalization gap,
 *     and Exact Match false-negative distortion (Yao et al. 2023: ~28-29% in HotpotQA).
 */

import type { ChallengeCheckItem } from '../../../shell/types';

export type ArchitectureChoice =
  | 'single-augmented-llm'
  | 'workflow-chaining-routing'
  | 'autonomous-agent'
  | 'subagent-isolated'
  | 'heavy-multi-agent-chat';

export interface ContextEvalInput {
  /** Task profile: whether steps are predictable ahead of time */
  taskStepsPredictable: boolean;
  /** Whether the task requires open-ended multi-round exploration consuming >20K raw tool tokens */
  requiresDeepExploration: boolean;
  /** Selected orchestration architecture */
  selectedArchitecture: ArchitectureChoice;
  /** Context budget allocations (in tokens) inside a 32,000-token active attention budget */
  contextBudgetLimit: number;
  systemPromptTokens: number;
  toolDefinitionsTokens: number;
  retrievedChunksTokens: number;
  historyTokens: number;
  /** Whether Just-in-Time / Compaction (Tool Result Clearing) is enabled */
  enableCompactionAndJit: boolean;
  /** Whether Sub-agent returns only a 1,500-token condensed summary instead of full raw logs */
  isolateSubagentOutputs: boolean;
  /** Eval engineering practices */
  promptTuningIterationsOnDevSet: number;
  useHeldOutEvalSet: boolean;
  useSemanticRubricJudge: boolean;
  /** Sampling attempts k for pass@k metric (1 to 10) */
  passAtK: number;
}

export interface ContextEvalResult {
  recommendedArchitecture: ArchitectureChoice;
  architectureMismatchPenalty: number;
  effectiveToolDefinitionsTokens: number;
  effectiveRetrievedTokens: number;
  effectiveHistoryTokens: number;
  totalUsedTokens: number;
  headroomTokens: number;
  budgetUtilizationPct: number;
  contextRotRisk: 'low' | 'moderate' | 'severe';
  /** Per-attempt success probability p on held-out production distribution */
  heldOutSinglePassProb: number;
  /** Apparent accuracy on overfitted dev-set prompts */
  devSetApparentScorePct: number;
  /** Real held-out production accuracy (pass@1) */
  heldOutScorePct: number;
  /** Generalization gap = devSetApparentScorePct - heldOutScorePct */
  generalizationGapPctPts: number;
  /** pass@k probability = 1 - (1 - p)^k */
  passAtKProbPct: number;
  /** Expected latency multiplier & token cost multiplier from architecture choice */
  costMultiplier: number;
}

export const ANTHROPIC_2025_CONSTANTS = {
  subagentReturnTokensMin: 1000,
  subagentReturnTokensMax: 2000,
  /** Yao et al. (2023) HotpotQA EM false-negative rate on valid semantic answers */
  emFalseNegativeRatePct: 28.5,
} as const;

export function computePassAtK(singlePassProb: number, k: number): number {
  const p = Math.max(0, Math.min(1, singlePassProb));
  const safeK = Math.max(1, Math.round(k));
  return 1 - Math.pow(1 - p, safeK);
}

export function evaluateContextAndArchitecture(input: ContextEvalInput): ContextEvalResult {
  const budgetLimit = Math.max(4000, input.contextBudgetLimit);

  // Determine Anthropic-recommended architecture
  let recommendedArchitecture: ArchitectureChoice = 'workflow-chaining-routing';
  if (!input.taskStepsPredictable && input.requiresDeepExploration) {
    recommendedArchitecture = 'subagent-isolated';
  } else if (!input.taskStepsPredictable) {
    recommendedArchitecture = 'autonomous-agent';
  } else {
    recommendedArchitecture = 'workflow-chaining-routing';
  }

  // Architecture mismatch penalty & cost multiplier
  let architectureMismatchPenalty = 0;
  let costMultiplier = 1.0;

  if (input.selectedArchitecture === 'heavy-multi-agent-chat') {
    // Role-playing multi-agent debate adds huge latency/token overhead and hidden failure modes
    architectureMismatchPenalty = 0.14;
    costMultiplier = 4.2;
  } else if (input.taskStepsPredictable && input.selectedArchitecture === 'autonomous-agent') {
    // Using open-ended autonomous agent for a predictable pipeline wastes turns & reliability
    architectureMismatchPenalty = 0.08;
    costMultiplier = 2.4;
  } else if (
    !input.taskStepsPredictable &&
    (input.selectedArchitecture === 'single-augmented-llm' ||
      input.selectedArchitecture === 'workflow-chaining-routing')
  ) {
    architectureMismatchPenalty = 0.18;
    costMultiplier = 1.0;
  } else if (input.selectedArchitecture === 'subagent-isolated') {
    costMultiplier = 1.45;
  }

  // Compaction & JiT reduce bloated tool schemas and stale history while preserving signal
  const effectiveToolDefinitionsTokens = input.enableCompactionAndJit
    ? Math.round(input.toolDefinitionsTokens * 0.45)
    : input.toolDefinitionsTokens;

  const effectiveRetrievedTokens = input.enableCompactionAndJit
    ? Math.round(input.retrievedChunksTokens * 0.65)
    : input.retrievedChunksTokens;

  let effectiveHistoryTokens = input.enableCompactionAndJit
    ? Math.round(input.historyTokens * 0.42)
    : input.historyTokens;

  // If subagent isolation is active under deep exploration, raw exploration logs collapse into ~1,500 token summary
  if (input.isolateSubagentOutputs && input.selectedArchitecture === 'subagent-isolated') {
    effectiveHistoryTokens = Math.min(effectiveHistoryTokens, 1600);
  }

  const totalUsedTokens =
    input.systemPromptTokens +
    effectiveToolDefinitionsTokens +
    effectiveRetrievedTokens +
    effectiveHistoryTokens;

  const headroomTokens = budgetLimit - totalUsedTokens;
  const budgetUtilizationPct = (totalUsedTokens / budgetLimit) * 100;

  let contextRotRisk: ContextEvalResult['contextRotRisk'] = 'low';
  if (budgetUtilizationPct > 80) contextRotRisk = 'severe';
  else if (budgetUtilizationPct > 65) contextRotRisk = 'moderate';

  // Eval & Prompt Overfitting model:
  // Iterating dozens of times against the same dev set without a held-out set inflates dev score while hurting generalization!
  const iters = Math.max(0, Math.min(50, input.promptTuningIterationsOnDevSet));
  const overfitDrift = input.useHeldOutEvalSet
    ? Math.max(0, iters - 15) * 0.0015
    : Math.max(0, iters - 3) * 0.0065;

  const contextRotPenalty =
    budgetUtilizationPct > 60 ? ((budgetUtilizationPct - 60) / 40) * 0.22 : 0;

  // Exact Match alone suffers ~10-15% measurement penalty from valid paraphrases (Yao et al. 28.5% error share)
  const evalMeasurementNoise = input.useSemanticRubricJudge ? 0 : 0.09;

  const baseCapability = 0.89;
  const devSetApparentScore = Math.min(
    0.98,
    baseCapability + (input.useHeldOutEvalSet ? 0.01 : iters * 0.0025) - evalMeasurementNoise * 0.4,
  );

  const heldOutSinglePassProb = Math.max(
    0.2,
    Math.min(
      0.96,
      baseCapability - architectureMismatchPenalty - contextRotPenalty - overfitDrift - evalMeasurementNoise,
    ),
  );

  const devSetApparentScorePct = devSetApparentScore * 100;
  const heldOutScorePct = heldOutSinglePassProb * 100;
  const generalizationGapPctPts = Math.max(0, devSetApparentScorePct - heldOutScorePct);
  const passAtKProbPct = computePassAtK(heldOutSinglePassProb, input.passAtK) * 100;

  return {
    recommendedArchitecture,
    architectureMismatchPenalty,
    effectiveToolDefinitionsTokens,
    effectiveRetrievedTokens,
    effectiveHistoryTokens,
    totalUsedTokens,
    headroomTokens,
    budgetUtilizationPct,
    contextRotRisk,
    heldOutSinglePassProb,
    devSetApparentScorePct,
    heldOutScorePct,
    generalizationGapPctPts,
    passAtKProbPct,
    costMultiplier,
  };
}

// ===== L10 Guided Discovery Challenge =====

export type L10ContextEvalInput = ContextEvalInput;

/**
 * Default dilemma:
 *  - An open-ended deep-research task (`taskStepsPredictable: false, requiresDeepExploration: true`)
 *    stuffed into a bloated `heavy-multi-agent-chat` architecture!
 *  - Context window at 32,000 limit is >100% overflowed (`system=4500, tools=8000, chunks=12000, history=11000` -> 35,500 tokens!)
 *  - 28 iterations of dev-set prompt hacking WITHOUT held-out eval -> huge overfitting gap & Context Rot!
 */
export const DEFAULT_L10_DILEMMA: L10ContextEvalInput = {
  taskStepsPredictable: false,
  requiresDeepExploration: true,
  selectedArchitecture: 'heavy-multi-agent-chat',
  contextBudgetLimit: 32000,
  systemPromptTokens: 4500,
  toolDefinitionsTokens: 8000,
  retrievedChunksTokens: 12000,
  historyTokens: 11000,
  enableCompactionAndJit: false,
  isolateSubagentOutputs: false,
  promptTuningIterationsOnDevSet: 28,
  useHeldOutEvalSet: false,
  useSemanticRubricJudge: false,
  passAtK: 3,
};

export interface L10Evaluation {
  result: ContextEvalResult;
  isSolved: boolean;
  checklist: ChallengeCheckItem[];
  progressLabel: string;
}

/**
 * L10 Challenge Goal:
 * Architect a production-grade deep-research Agent with disciplined Context Engineering & Eval:
 *  1. Choose `'subagent-isolated'` with `isolateSubagentOutputs: true` (Anthropic context isolation pattern)
 *  2. Enable `enableCompactionAndJit: true` and trim bloated system/tool budget so `budgetUtilizationPct <= 55%` (low Context Rot, >=45% headroom)
 *  3. Enable Held-Out Eval Set + Semantic Rubric Judge (`useHeldOutEvalSet && useSemanticRubricJudge`)
 *  4. Reach `heldOutScorePct >= 82.0%` and `generalizationGapPctPts <= 6.0`
 */
export function evaluateL10ContextEvalChallenge(input: L10ContextEvalInput): L10Evaluation {
  const result = evaluateContextAndArchitecture(input);

  const rightArch =
    input.selectedArchitecture === 'subagent-isolated' && input.isolateSubagentOutputs;
  const cleanContextBudget =
    input.enableCompactionAndJit &&
    result.budgetUtilizationPct <= 55.0 &&
    result.contextRotRisk === 'low';
  const rigorousEval = input.useHeldOutEvalSet && input.useSemanticRubricJudge;
  const highGeneralization =
    result.heldOutScorePct >= 82.0 && result.generalizationGapPctPts <= 6.0;

  const checklist: ChallengeCheckItem[] = [
    {
      label: '选用 Sub-agent 上下文隔离架构（开启仅回传 1,000–2,000 token 浓缩摘要）',
      met: rightArch,
    },
    {
      label: `开启 Compaction + JiT 按需加载，将上下文占用压至 ≤ 55%（当前 ${result.budgetUtilizationPct.toFixed(1)}%）`,
      met: cleanContextBudget,
    },
    {
      label: '启用独立留出集（Held-out）与语义裁判（非仅靠字面 EM 与训练集刷榜）',
      met: rigorousEval,
    },
    {
      label: `留出集真实 pass@1 ≥ 82.0% 且泛化落差 ≤ 6.0 个百分点（当前 ${result.heldOutScorePct.toFixed(1)}% / 落差 ${result.generalizationGapPctPts.toFixed(1)}）`,
      met: highGeneralization,
    },
  ];

  const isSolved = checklist.every((c) => c.met);
  const progressLabel = `上下文占用 ${result.budgetUtilizationPct.toFixed(1)}% ｜ 留出集 ${result.heldOutScorePct.toFixed(1)}%（落差 ${result.generalizationGapPctPts.toFixed(1)}）`;

  return {
    result,
    isSolved,
    checklist,
    progressLabel,
  };
}
