/**
 * Lesson 04 Math Engine: Autoregressive Decoding, Temperature Scaling, Top-K & Top-P (Nucleus) Sampling.
 *
 * Implements the exact next-token probability pipeline:
 *   logits z_i -> temperature scaling (z_i / T) -> softmax -> Top-K filter -> Top-P nucleus cutoff -> renormalize
 * Computes Shannon entropy, factual/faithful probability mass vs hallucination-tail risk,
 * greedy-loop rigidity risk, and provides deterministic sampling presets.
 */

import type { ChallengeCheckItem } from '../../../shell/types';

export type TokenSafetyTier = 'factual' | 'plausible' | 'hallucination-tail';

export interface CandidateLogit {
  token: string;
  zhNote: string;
  logit: number;
  tier: TokenSafetyTier;
}

export interface DecodingParams {
  temperature: number;
  topK: number;
  topP: number;
}

export interface ProcessedCandidate extends CandidateLogit {
  baseProb: number;
  tempProb: number;
  keptAfterTopK: boolean;
  keptAfterTopP: boolean;
  finalProb: number;
  cumulativeProbAfterTemp: number;
}

export interface DecodingDistributionResult {
  params: DecodingParams;
  candidates: ProcessedCandidate[];
  keptCount: number;
  shannonEntropyBits: number;
  maxProb: number;
  factualMass: number;
  plausibleMass: number;
  hallucinationTailRisk: number;
  greedyLoopRiskScore: number;
  topToken: string;
}

/**
 * Realistic candidate logits for completing:
 * "根据财报第 12 页，该公司 2024 年研发费用占营收比例为 ____"
 * - Factual answer tokens ("18.4%", "约18%") sit at the top
 * - Plausible paraphrases ("近两成", "接近20%") sit in the middle
 * - Unrelated / fabricated long-tail tokens sit in the lower logits, which explode when T > 1.2 without Top-P/Top-K!
 */
export const DEFAULT_FACTUAL_LOGITS: readonly CandidateLogit[] = [
  { token: '18.4%', zhNote: '准确原值', logit: 6.2, tier: 'factual' },
  { token: '约18%', zhNote: '忠实概数', logit: 5.5, tier: 'factual' },
  { token: '近两成', zhNote: '语义相近表述', logit: 4.1, tier: 'plausible' },
  { token: '接近20%', zhNote: '略微四舍五入', logit: 3.4, tier: 'plausible' },
  { token: '25.0%', zhNote: '错位数字幻觉', logit: 2.3, tier: 'hallucination-tail' },
  { token: '12.0%', zhNote: '混入页码数字', logit: 2.1, tier: 'hallucination-tail' },
  { token: '行业领先', zhNote: '空洞套话偏移', logit: 1.8, tier: 'hallucination-tail' },
  { token: '31.5%', zhNote: '完全捏造数值', logit: 1.4, tier: 'hallucination-tail' },
  { token: '显著翻倍', zhNote: '过度夸大幻觉', logit: 1.1, tier: 'hallucination-tail' },
  { token: '未知数据', zhNote: '无依据拒答噪声', logit: 0.7, tier: 'hallucination-tail' },
];

export const DECODING_PRESETS: Record<
  'greedy' | 'factual-qa' | 'cot-sc-diverse' | 'runaway-creative',
  { label: string; params: DecodingParams; note: string }
> = {
  greedy: {
    label: 'Greedy (T≈0)',
    params: { temperature: 0.05, topK: 1, topP: 1.0 },
    note: '确定性最大概率，适合严格提取；但在 ReAct 工具无返回时易死循环重复同一步。',
  },
  'factual-qa': {
    label: '严谨事实采样',
    params: { temperature: 0.48, topK: 4, topP: 0.88 },
    note: '低温度收紧分布 + Top-P 截断长尾幻觉，保留极少忠实同义表达。',
  },
  'cot-sc-diverse': {
    label: 'CoT-SC 多路径 (T=0.7)',
    params: { temperature: 0.7, topK: 5, topP: 0.9 },
    note: 'Yao/Wei 等人在 Self-Consistency 常用的温和多样性温度，用于生成独立推理路径后投票。',
  },
  'runaway-creative': {
    label: '高温无护栏 (发散幻觉)',
    params: { temperature: 1.8, topK: 10, topP: 1.0 },
    note: '高温拉平长尾，未开 Top-K/Top-P 截断导致胡编数字概率飙升。',
  },
};

function softmaxWithTemperature(logits: readonly number[], temperature: number): number[] {
  const safeT = Math.max(0.01, temperature);
  const scaled = logits.map((z) => z / safeT);
  const maxZ = Math.max(...scaled);
  const exps = scaled.map((z) => Math.exp(z - maxZ));
  const sum = exps.reduce((a, b) => a + b, 0);
  return exps.map((e) => (sum > 0 ? e / sum : 0));
}

export function evaluateDecodingSampling(
  params: DecodingParams,
  candidates: readonly CandidateLogit[] = DEFAULT_FACTUAL_LOGITS,
): DecodingDistributionResult {
  const safeTemp = Math.max(0.01, Math.min(3.0, params.temperature));
  const safeTopK = Math.max(1, Math.min(candidates.length, Math.round(params.topK)));
  const safeTopP = Math.max(0.05, Math.min(1.0, params.topP));

  const sorted = [...candidates].sort((a, b) => b.logit - a.logit);
  const baseProbs = softmaxWithTemperature(
    sorted.map((c) => c.logit),
    1.0,
  );
  const tempProbs = softmaxWithTemperature(
    sorted.map((c) => c.logit),
    safeTemp,
  );

  let cumulative = 0;
  let nucleusCutoffReached = false;

  const intermediate = sorted.map((c, idx) => {
    const tempProb = tempProbs[idx];
    const keptAfterTopK = idx < safeTopK;
    cumulative += tempProb;

    // Standard Top-P (nucleus): always keep at least the top-1 token, keep adding until cumulative >= topP
    let keptAfterTopP = false;
    if (keptAfterTopK && !nucleusCutoffReached) {
      keptAfterTopP = true;
      if (cumulative >= safeTopP) {
        nucleusCutoffReached = true;
      }
    }

    return {
      ...c,
      baseProb: baseProbs[idx],
      tempProb,
      keptAfterTopK,
      keptAfterTopP,
      cumulativeProbAfterTemp: Math.min(1, cumulative),
    };
  });

  const keptSum = intermediate.reduce(
    (acc, item) => acc + (item.keptAfterTopP ? item.tempProb : 0),
    0,
  );

  const processed: ProcessedCandidate[] = intermediate.map((item) => ({
    ...item,
    finalProb: item.keptAfterTopP && keptSum > 0 ? item.tempProb / keptSum : 0,
  }));

  let entropy = 0;
  let factualMass = 0;
  let plausibleMass = 0;
  let hallucinationTailRisk = 0;

  for (const item of processed) {
    if (item.finalProb > 1e-12) {
      entropy -= item.finalProb * Math.log2(item.finalProb);
    }
    if (item.tier === 'factual') factualMass += item.finalProb;
    else if (item.tier === 'plausible') plausibleMass += item.finalProb;
    else hallucinationTailRisk += item.finalProb;
  }

  const maxProb = processed[0]?.finalProb ?? 0;
  const keptCount = processed.filter((p) => p.finalProb > 0).length;
  // High rigidity / loop risk when distribution collapses to a single deterministic token
  const greedyLoopRiskScore = Math.max(0, Math.min(1, (maxProb - 0.85) / 0.15));

  return {
    params: { temperature: safeTemp, topK: safeTopK, topP: safeTopP },
    candidates: processed,
    keptCount,
    shannonEntropyBits: entropy,
    maxProb,
    factualMass,
    plausibleMass,
    hallucinationTailRisk,
    greedyLoopRiskScore,
    topToken: processed[0]?.token ?? '',
  };
}

// ===== L04 Guided Discovery Challenge =====

export type L04DecodingInput = DecodingParams;

/**
 * Default dilemma: High temperature (T=1.75) + wide open Top-K (10) & Top-P (1.0)
 * flattens the softmax distribution, creating a ~17% hallucination-tail risk!
 */
export const DEFAULT_L04_DILEMMA: L04DecodingInput = {
  temperature: 1.75,
  topK: 10,
  topP: 1.0,
};

export interface L04Evaluation {
  result: DecodingDistributionResult;
  isSolved: boolean;
  checklist: ChallengeCheckItem[];
  progressLabel: string;
}

/**
 * L04 Challenge Goal:
 * Calibrate decoding parameters for a balanced "Verified Synthesis" regime:
 *  - Factual probability mass >= 85% (eliminate fabricated numbers)
 *  - Hallucination tail risk <= 3%
 *  - Maintain healthy controlled diversity (entropy >= 0.45 bits, keptCount >= 2)
 *    so it doesn't collapse into a brittle T=0 greedy loop!
 */
export function evaluateL04DecodingChallenge(input: L04DecodingInput): L04Evaluation {
  const result = evaluateDecodingSampling(input);

  const checklist: ChallengeCheckItem[] = [
    {
      label: `准确事实概率质量 ≥ 85.0%（当前 ${(result.factualMass * 100).toFixed(1)}%）`,
      met: result.factualMass >= 0.85,
    },
    {
      label: `长尾幻觉概率 ≤ 3.0%（当前 ${(result.hallucinationTailRisk * 100).toFixed(1)}%）`,
      met: result.hallucinationTailRisk <= 0.03,
    },
    {
      label: `保留适度合法表达弹性（保留词数 ≥ 2 且信息熵 ≥ 0.45 bits，当前 ${result.keptCount} 词 / ${result.shannonEntropyBits.toFixed(2)} bits，避免死板贪心复读）`,
      met: result.keptCount >= 2 && result.shannonEntropyBits >= 0.45,
    },
  ];

  const isSolved = checklist.every((c) => c.met);
  const progressLabel = `事实命中 ${(result.factualMass * 100).toFixed(1)}% ｜ 幻觉尾风险 ${(result.hallucinationTailRisk * 100).toFixed(1)}% ｜ 熵 ${result.shannonEntropyBits.toFixed(2)} bits`;

  return {
    result,
    isSolved,
    checklist,
    progressLabel,
  };
}
