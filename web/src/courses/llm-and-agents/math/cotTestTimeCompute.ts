/**
 * Lesson 08 Math Engine: Chain-of-Thought Decomposition, Scale Emergence & Self-Consistency Test-Time Compute.
 *
 * Implements:
 *  - Autoregressive multi-step error compounding: single-shot direct guess vs k-step CoT decomposition (p_step^k)
 *  - Wei et al. (2022) scale emergence (~10B+ threshold where CoT flips from harmful to beneficial)
 *  - Exact binomial majority-vote Self-Consistency accuracy across M samples:
 *      P_sc = sum_{j > M/2} C(M, j) p^j (1-p)^(M-j)  (+ 0.5 * tie probability when M is even)
 *  - Optional external Python/calculator offload boost (eliminating arithmetic slip inside steps)
 *  - Token & latency cost vs accuracy Pareto curve across M = 1..31.
 */

import type { ChallengeCheckItem } from '../../../shell/types';

export interface CotSimulationInput {
  /** Model size in Billions (1B to 540B; Wei et al. shows emergence around >= 10B-60B) */
  modelParamsB: number;
  /** Number of reasoning steps required by the task (1 to 12; k=1 represents SingleOp) */
  reasoningSteps: number;
  /** Whether Chain-of-Thought prompting is enabled */
  enableCot: boolean;
  /** Number of Self-Consistency sampled reasoning paths M (1 to 31) */
  numSamplesM: number;
  /** Sampling temperature (0 = deterministic greedy -> M samples collapse to 1 effective vote!) */
  temperature: number;
  /** Whether arithmetic steps are offloaded to an external Python calculator */
  useCalculatorTool: boolean;
}

export interface CotFrontierPoint {
  samplesM: number;
  accuracyPct: number;
  totalTokens: number;
  relativeLatencyMs: number;
}

export interface CotSimulationResult {
  input: CotSimulationInput;
  /** Direct single-shot accuracy without intermediate CoT steps */
  directAccuracy: number;
  /** Per-step reliability when using CoT */
  perStepReliability: number;
  /** Single-path CoT accuracy = p_step^k */
  singlePathCotAccuracy: number;
  /** Effective independent sample count (collapses to 1 if temperature ≈ 0!) */
  effectiveSamples: number;
  /** Final Self-Consistency accuracy after M-way majority vote */
  finalAccuracy: number;
  /** Gain vs direct answering (in percentage points) */
  cotGainPctPts: number;
  /** Total tokens consumed (prompt + M * reasoning_tokens) */
  totalInferenceTokens: number;
  /** Estimated latency (with batch parallelization overhead) */
  estimatedLatencySec: number;
  isBelowEmergenceScale: boolean;
  isGreedyCollapsed: boolean;
  frontierCurve: CotFrontierPoint[];
}

export const WEI_2022_BENCHMARKS = {
  palm540bGsm8kStandard: 17.9,
  palm540bGsm8kCot: 56.9,
  codexGsm8kCot: 63.1,
  palm540bMultiArithStandard: 42.2,
  palm540bMultiArithCot: 94.7,
  /** Yao et al. (2023) Table 1: CoT greedy 29.4 -> CoT-SC (M=21, T=0.7) 33.4 on HotpotQA */
  hotpotCotGreedy: 29.4,
  hotpotCotSc21: 33.4,
} as const;

/**
 * Exact log-space binomial coefficient C(n, k) to avoid overflow up to M=60.
 */
export function binomialCoeff(n: number, k: number): number {
  if (k < 0 || k > n) return 0;
  if (k === 0 || k === n) return 1;
  const m = Math.min(k, n - k);
  let res = 1;
  for (let i = 1; i <= m; i += 1) {
    res = (res * (n - m + i)) / i;
  }
  return res;
}

/**
 * Exact binomial majority-vote accuracy across M independent trials each succeeding with probability p.
 * For even M, ties at j = M/2 resolve correctly 50% of the time.
 */
export function computeMajorityVoteAccuracy(singlePathProb: number, numSamplesM: number): number {
  const p = Math.max(0, Math.min(1, singlePathProb));
  const M = Math.max(1, Math.round(numSamplesM));
  if (M === 1) return p;

  let prob = 0;
  const strictMajority = Math.floor(M / 2) + 1;
  for (let j = strictMajority; j <= M; j += 1) {
    prob += binomialCoeff(M, j) * Math.pow(p, j) * Math.pow(1 - p, M - j);
  }
  if (M % 2 === 0) {
    const half = M / 2;
    prob += 0.5 * binomialCoeff(M, half) * Math.pow(p, half) * Math.pow(1 - p, half);
  }
  return Math.max(0, Math.min(1, prob));
}

/**
 * Compute per-step reliability and direct accuracy grounded in Wei et al. (2022) scale emergence:
 *  - Below ~10B, models struggle with fluent intermediate reasoning (CoT hurts vs direct!)
 *  - Above 60B-540B, decomposing a k-step problem into local transitions raises effective success sharply
 *    except at k=1 (SingleOp), where CoT adds unnecessary surface tokens.
 */
export function simulateCotAndTestTimeCompute(input: CotSimulationInput): CotSimulationResult {
  const paramsB = Math.max(1, Math.min(1000, input.modelParamsB));
  const steps = Math.max(1, Math.min(12, Math.round(input.reasoningSteps)));
  const M = Math.max(1, Math.min(31, Math.round(input.numSamplesM)));
  const temp = Math.max(0, Math.min(1.5, input.temperature));

  // Scale factor sigmoid around emergence threshold (~15B-60B)
  const logScale = Math.log10(paramsB); // 1B -> 0, 10B -> 1, 100B -> 2, 540B -> 2.73
  const scaleQuality = 1 / (1 + Math.exp(-(logScale - 1.25) * 3.1));

  // Direct single-shot guessing drops exponentially as compositional steps increase
  const baseDirectSingle = 0.52 + 0.36 * scaleQuality; // ~0.53 at 1B, ~0.87 at 540B for 1 step
  const directStepDecay = 0.64 + 0.14 * scaleQuality;
  const directAccuracy = Math.max(
    0.04,
    Math.min(0.95, baseDirectSingle * Math.pow(directStepDecay, steps - 1)),
  );

  // CoT per-step reliability: below emergence scale (< 10B), incoherent steps hurt accuracy!
  const isBelowEmergenceScale = paramsB < 10;
  let perStepReliability = isBelowEmergenceScale
    ? 0.58 + 0.14 * scaleQuality
    : 0.78 + 0.16 * scaleQuality;

  // Calculator tool prevents arithmetic slips inside intermediate reasoning steps
  if (input.useCalculatorTool && input.enableCot) {
    perStepReliability = Math.min(0.985, perStepReliability + 0.045);
  }
  // Overly high temperature (>= 1.0) introduces noisy step drift
  if (temp > 0.85) {
    perStepReliability = Math.max(0.35, perStepReliability - (temp - 0.85) * 0.22);
  }

  // At k=1 (SingleOp), CoT verbosity slightly hurts vs direct answer (Wei et al. Table 3)
  const singlePathCotAccuracy =
    steps === 1
      ? Math.max(0.05, directAccuracy - 0.025)
      : Math.max(0.03, Math.min(0.97, Math.pow(perStepReliability, steps)));

  const basePathAccuracy = input.enableCot ? singlePathCotAccuracy : directAccuracy;

  // If temperature < 0.15, all M samples produce the identical greedy trajectory -> effectiveSamples = 1
  const isGreedyCollapsed = input.enableCot && M > 1 && temp < 0.15;
  const effectiveSamples = !input.enableCot
    ? 1
    : temp < 0.15
      ? 1
      : M;

  const finalAccuracy = computeMajorityVoteAccuracy(basePathAccuracy, effectiveSamples);
  const cotGainPctPts = (finalAccuracy - directAccuracy) * 100;

  const promptTokens = 320;
  const tokensPerSample = input.enableCot ? 45 + steps * 38 : 18;
  const totalInferenceTokens = promptTokens + M * tokensPerSample;
  const estimatedLatencySec = 0.4 + (input.enableCot ? steps * 0.22 : 0.15) + Math.log2(M) * 0.35;

  const frontierMs = [1, 3, 5, 9, 15, 21, 31];
  const frontierCurve: CotFrontierPoint[] = frontierMs.map((m) => {
    const effM = !input.enableCot || temp < 0.15 ? 1 : m;
    const acc = computeMajorityVoteAccuracy(basePathAccuracy, effM) * 100;
    return {
      samplesM: m,
      accuracyPct: acc,
      totalTokens: promptTokens + m * tokensPerSample,
      relativeLatencyMs: Math.round((0.4 + (input.enableCot ? steps * 0.22 : 0.15) + Math.log2(m) * 0.35) * 1000),
    };
  });

  return {
    input: { ...input, reasoningSteps: steps, numSamplesM: M, temperature: temp },
    directAccuracy,
    perStepReliability,
    singlePathCotAccuracy,
    effectiveSamples,
    finalAccuracy,
    cotGainPctPts,
    totalInferenceTokens,
    estimatedLatencySec,
    isBelowEmergenceScale,
    isGreedyCollapsed,
    frontierCurve,
  };
}

// ===== L08 Guided Discovery Challenge =====

export type L08CotInput = CotSimulationInput;

/**
 * Default dilemma:
 *  - A 6-step compositional math/logic task on a 120B model WITHOUT CoT (`enableCot: false`, `M: 1`)
 *  - Direct accuracy is only ~23.1%!
 *  - Even turning on CoT with 1 sample only reaches ~58-63%.
 */
export const DEFAULT_L08_DILEMMA: L08CotInput = {
  modelParamsB: 120,
  reasoningSteps: 6,
  enableCot: false,
  numSamplesM: 1,
  temperature: 0.0,
  useCalculatorTool: false,
};

export interface L08Evaluation {
  result: CotSimulationResult;
  isSolved: boolean;
  checklist: ChallengeCheckItem[];
  progressLabel: string;
}

/**
 * L08 Challenge Goal:
 * Solve the 6-step compositional task under a strict inference token budget:
 *  1. Keep `reasoningSteps >= 6` and `modelParamsB <= 120` (can't cheat by simplifying task or throwing 540B at it!)
 *  2. Enable CoT + Self-Consistency diversity (`temperature >= 0.4 && temperature <= 0.85`, `M >= 5`)
 *  3. Reach `finalAccuracy >= 85.0%` while staying under `totalInferenceTokens <= 4500`
 */
export function evaluateL08CotChallenge(input: L08CotInput): L08Evaluation {
  const result = simulateCotAndTestTimeCompute(input);

  const validConstraints = input.reasoningSteps >= 6 && input.modelParamsB <= 120;
  const cotWithDiverseVoting =
    input.enableCot &&
    result.effectiveSamples >= 5 &&
    input.temperature >= 0.4 &&
    input.temperature <= 0.85;
  const highAccuracy = result.finalAccuracy >= 0.85;
  const withinBudget = result.totalInferenceTokens <= 4500;

  const checklist: ChallengeCheckItem[] = [
    {
      label: `保持 6 步难题与 ≤120B 模型约束（当前 ${input.reasoningSteps} 步 / ${input.modelParamsB}B）`,
      met: validConstraints,
    },
    {
      label: `开启思维链 + 有效多路径投票（T ∈ [0.40, 0.85] 且有效样本 ≥ 5，当前 T=${input.temperature.toFixed(2)}, 有效 M=${result.effectiveSamples}）`,
      met: cotWithDiverseVoting,
    },
    {
      label: `最终准确率 ≥ 85.0%（当前 ${(result.finalAccuracy * 100).toFixed(1)}%）`,
      met: highAccuracy,
    },
    {
      label: `总推理预算 ≤ 4,500 tokens（当前 ${result.totalInferenceTokens} tokens，避免盲目采样爆炸）`,
      met: withinBudget,
    },
  ];

  const isSolved = checklist.every((c) => c.met);
  const progressLabel = `准确率 ${(result.finalAccuracy * 100).toFixed(1)}% ｜ 消耗 ${result.totalInferenceTokens} tokens`;

  return {
    result,
    isSolved,
    checklist,
    progressLabel,
  };
}
