/**
 * Lesson 05 Math Engine: Kaplan vs Chinchilla Scaling Laws, Quadratic Attention & KV-Cache VRAM Wall.
 *
 * Implements:
 *  1. Chinchilla (Hoffmann et al. 2022) risk decomposition loss:
 *     L(N, D) = 1.69 + 406.4 / N^0.34 + 410.7 / D^0.28
 *     and FLOPs budget C ≈ 6 N D, comparing Kaplan (N ~ C^0.73) vs Chinchilla (N ~ C^0.50, ~20 tok/param)
 *     plus Gopher 280B (300B tok) vs Chinchilla 70B (1.4T tok) benchmark.
 *  2. Exact KV-Cache memory formula:
 *     KV Bytes = 2 * n_layers * n_kv_heads * d_head * L * bytes_per_elem * batch_size
 *     comparing MHA vs GQA and FP16 / FP8 / INT4 quantization, plus quadratic Prefill FLOPs O(L^2 d).
 */

import type { ChallengeCheckItem } from '../../../shell/types';

export type KvQuantization = 'FP16' | 'FP8' | 'INT4';

export interface ScalingPlanInput {
  /** Model parameter count in Billions (e.g. 70 = 70B) */
  paramsBillions: number;
  /** Training tokens in Billions (e.g. 1400 = 1.4T tokens) */
  tokensBillions: number;
  /** Context length L in tokens */
  contextLength: number;
  /** Concurrent inference batch size */
  batchSize: number;
  /** Number of transformer layers */
  numLayers: number;
  /** Total query attention heads (MHA uses kvHeads = numQueryHeads) */
  numQueryHeads: number;
  /** KV attention heads (GQA uses smaller n_kv_heads, e.g. 8 vs 64) */
  numKvHeads: number;
  /** Per-head dimension */
  headDim: number;
  /** KV-cache element precision */
  kvQuantization: KvQuantization;
  /** Available GPU VRAM pool in GB (e.g. 80 GB for single A100/H100, 160 GB for 2x80GB) */
  gpuVramLimitGb: number;
}

export interface ScalingPlanResult {
  paramsBillions: number;
  tokensBillions: number;
  tokensPerParam: number;
  /** C ≈ 6 N D in FLOPs */
  trainingFlops: number;
  /** Hoffmann et al. (2022) Eq.(10) parametric loss prediction */
  chinchillaPredictedLoss: number;
  /** Chinchilla-optimal N_opt (B) and D_opt (B) at the SAME FLOPs budget C */
  chinchillaOptimalParamsB: number;
  chinchillaOptimalTokensB: number;
  chinchillaOptimalLoss: number;
  /** Kaplan (2020) allocation (N ~ C^0.73) loss evaluated under Hoffmann risk */
  kaplanParamsB: number;
  kaplanTokensB: number;
  /** Excess pretraining loss over Chinchilla compute-optimal frontier */
  lossGapVsOptimal: number;
  isComputeBalanced: boolean;
  /** Model weights footprint in FP16 (approx 2 bytes/param) + INT4 comparison */
  weightsFootprintGb: number;
  /** Exact KV-Cache bytes and GB */
  kvBytesPerTokenAllLayers: number;
  kvCacheBytes: number;
  kvCacheGb: number;
  totalInferenceVramGb: number;
  vramUtilizationPct: number;
  isOom: boolean;
  /** GQA compression ratio relative to full MHA */
  gqaCompressionRatio: number;
  /** Relative prefill attention FLOPs scaling vs L=4096 baseline */
  prefillAttentionFlopsRelativeTo4k: number;
}

export const KV_BYTES_MAP: Record<KvQuantization, number> = {
  FP16: 2,
  FP8: 1,
  INT4: 0.5,
};

export const HOFFMANN_BENCHMARKS = {
  gopher280B: {
    name: 'Gopher 280B (Kaplan 路线)',
    paramsB: 280,
    tokensB: 300,
    mmluPct: 60.0,
    bigBenchPct: 54.4,
  },
  chinchilla70B: {
    name: 'Chinchilla 70B (算力最优 1:1)',
    paramsB: 70,
    tokensB: 1400,
    mmluPct: 67.6,
    bigBenchPct: 65.1,
  },
} as const;

/**
 * Hoffmann et al. (2022) fitted parametric loss:
 *   L(N, D) = 1.69 + 406.4 / N^0.34 + 410.7 / D^0.28
 * where N and D are raw counts (not billions).
 */
export function computeChinchillaLoss(paramsBillions: number, tokensBillions: number): number {
  const N = Math.max(0.01, paramsBillions) * 1e9;
  const D = Math.max(0.01, tokensBillions) * 1e9;
  return 1.69 + 406.4 / Math.pow(N, 0.34) + 410.7 / Math.pow(D, 0.28);
}

/**
 * Exact KV-cache size in bytes:
 *   2 (K & V) * n_layers * n_kv_heads * d_head * L * bytesPerElem * batch
 */
export function computeKvCacheBytes(params: {
  numLayers: number;
  numKvHeads: number;
  headDim: number;
  contextLength: number;
  bytesPerElem: number;
  batchSize: number;
}): number {
  return (
    2 *
    Math.max(1, params.numLayers) *
    Math.max(1, params.numKvHeads) *
    Math.max(1, params.headDim) *
    Math.max(1, params.contextLength) *
    Math.max(0.25, params.bytesPerElem) *
    Math.max(1, params.batchSize)
  );
}

export function analyzeScalingAndKvCache(input: ScalingPlanInput): ScalingPlanResult {
  const N_B = Math.max(0.5, input.paramsBillions);
  const D_B = Math.max(10, input.tokensBillions);
  const N = N_B * 1e9;
  const D = D_B * 1e9;
  const trainingFlops = 6 * N * D;

  const chinchillaPredictedLoss = computeChinchillaLoss(N_B, D_B);

  // At fixed C = 6 N D, Chinchilla optimal follows ~20 tokens per param: D_opt = 20 N_opt => N_opt = sqrt(C / 120)
  const chinchillaOptimalParamsB = Math.sqrt(trainingFlops / 120) / 1e9;
  const chinchillaOptimalTokensB = 20 * chinchillaOptimalParamsB;
  const chinchillaOptimalLoss = computeChinchillaLoss(
    chinchillaOptimalParamsB,
    chinchillaOptimalTokensB,
  );

  // Kaplan et al. (2020) power-law allocation reference normalized to Chinchilla anchor at 1e23 FLOPs
  const cNorm = trainingFlops / 5.88e23; // ~70B * 1.4T * 6
  const kaplanParamsB = 280 * Math.pow(Math.max(1e-6, cNorm), 0.73);
  const kaplanTokensB = trainingFlops / (6 * kaplanParamsB * 1e9) / 1e9;

  const tokensPerParam = D_B / N_B;
  const lossGapVsOptimal = Math.max(0, chinchillaPredictedLoss - chinchillaOptimalLoss);
  const isComputeBalanced = tokensPerParam >= 15 && tokensPerParam <= 35;

  const bytesPerElem = KV_BYTES_MAP[input.kvQuantization];
  const safeNumLayers = Math.max(1, input.numLayers);
  const safeHeadDim = Math.max(1, input.headDim);
  const safeQueryHeads = Math.max(1, Math.round(input.numQueryHeads));
  const safeKvHeads = Math.max(1, Math.round(input.numKvHeads));
  const effectiveKvHeads = Math.min(safeQueryHeads, safeKvHeads);
  const kvBytesPerTokenAllLayers =
    2 * safeNumLayers * effectiveKvHeads * safeHeadDim * bytesPerElem;
  const kvCacheBytes = computeKvCacheBytes({
    numLayers: safeNumLayers,
    numKvHeads: effectiveKvHeads,
    headDim: safeHeadDim,
    contextLength: input.contextLength,
    bytesPerElem,
    batchSize: input.batchSize,
  });

  const GB = 1024 ** 3;
  const kvCacheGb = kvCacheBytes / GB;
  // Model weight storage in FP16 ~ 2 bytes/param (or quantized deployment ~0.65 bytes/param if INT4 KV is paired, keep explicit FP16 weights for transparent arithmetic: 2 GB per B params)
  const weightsFootprintGb = (N * 2) / GB;
  const totalInferenceVramGb = weightsFootprintGb + kvCacheGb;
  const vramLimit = Math.max(1, input.gpuVramLimitGb);
  const vramUtilizationPct = (totalInferenceVramGb / vramLimit) * 100;
  const isOom = totalInferenceVramGb > vramLimit;

  const gqaCompressionRatio = safeQueryHeads / effectiveKvHeads;
  const prefillAttentionFlopsRelativeTo4k = Math.pow(input.contextLength / 4096, 2);

  return {
    paramsBillions: N_B,
    tokensBillions: D_B,
    tokensPerParam,
    trainingFlops,
    chinchillaPredictedLoss,
    chinchillaOptimalParamsB,
    chinchillaOptimalTokensB,
    chinchillaOptimalLoss,
    kaplanParamsB,
    kaplanTokensB,
    lossGapVsOptimal,
    isComputeBalanced,
    weightsFootprintGb,
    kvBytesPerTokenAllLayers,
    kvCacheBytes,
    kvCacheGb,
    totalInferenceVramGb,
    vramUtilizationPct,
    isOom,
    gqaCompressionRatio,
    prefillAttentionFlopsRelativeTo4k,
  };
}

// ===== L05 Guided Discovery Challenge =====

export type L05ScalingInput = ScalingPlanInput;

/**
 * Default dilemma (Gopher-style over-sized model + full MHA FP16 KV-Cache at 32K context):
 *  - 280B params / 300B tokens (only 1.07 tok/param -> severely undertrained & 521 GB weights alone!)
 *  - MHA (64 KV heads) + FP16 + batch=8 at 32K context -> KV-Cache explodes to 640 GB -> massive OOM on 2x80GB (160 GB) GPU cluster!
 */
export const DEFAULT_L05_DILEMMA: L05ScalingInput = {
  paramsBillions: 280,
  tokensBillions: 300,
  contextLength: 32768,
  batchSize: 8,
  numLayers: 80,
  numQueryHeads: 64,
  numKvHeads: 64, // Full MHA (no GQA)
  headDim: 128,
  kvQuantization: 'FP16',
  gpuVramLimitGb: 160, // 2x 80GB H100 node
};

export interface L05Evaluation {
  result: ScalingPlanResult;
  isSolved: boolean;
  checklist: ChallengeCheckItem[];
  progressLabel: string;
}

/**
 * L05 Challenge Goal:
 * Redesign the model & KV-cache setup for a 2x80GB (160GB) GPU node serving 32K context at batch >= 8:
 *  1. Keep context >= 32,768 and batch >= 8 (no cheating by dropping context/batch!)
 *  2. Reach Chinchilla compute-optimal balance (15 <= tokens/param <= 35, and params >= 30B for strong capacity)
 *  3. Apply GQA (numKvHeads <= 16) + KV quantization (FP8 or INT4) so total VRAM (Weights + KV) <= 160 GB (no OOM)
 */
export function evaluateL05ScalingChallenge(input: L05ScalingInput): L05Evaluation {
  const result = analyzeScalingAndKvCache(input);

  const checklist: ChallengeCheckItem[] = [
    {
      label: `保持长上下文并发硬要求（L ≥ 32,768 且 batch ≥ 8，当前 L=${input.contextLength}, B=${input.batchSize}）`,
      met: input.contextLength >= 32768 && input.batchSize >= 8,
    },
    {
      label: `Chinchilla 算力均衡：参数 ≥ 30B 且每参数训练量 15–35 tokens（当前 ${result.paramsBillions.toFixed(0)}B / ${result.tokensPerParam.toFixed(1)} tok/param）`,
      met: result.paramsBillions >= 30 && result.isComputeBalanced,
    },
    {
      label: `启用 GQA 分组查询（n_kv_heads ≤ 16，当前 ${input.numKvHeads}）与 KV 量化（FP8/INT4，当前 ${input.kvQuantization}）`,
      met: input.numKvHeads <= 16 && input.kvQuantization !== 'FP16',
    },
    {
      label: `推理总显存 ≤ 160 GB 不爆显存 OOM（当前 ${result.totalInferenceVramGb.toFixed(1)} GB，其中 KV ${result.kvCacheGb.toFixed(1)} GB）`,
      met: !result.isOom,
    },
  ];

  const isSolved = checklist.every((c) => c.met);
  const progressLabel = `总显存 ${result.totalInferenceVramGb.toFixed(1)} / ${input.gpuVramLimitGb} GB ｜ 比例 ${result.tokensPerParam.toFixed(1)} tok/param`;

  return {
    result,
    isSolved,
    checklist,
    progressLabel,
  };
}
