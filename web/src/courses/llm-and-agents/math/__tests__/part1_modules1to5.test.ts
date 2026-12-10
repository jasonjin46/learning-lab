import { describe, expect, it } from 'vitest';
import {
  compareBilingualTokenCost,
  countUtf8Bytes,
  DEFAULT_L01_DILEMMA,
  evaluateL01BpeChallenge,
  MAX_BPE_MERGE_STEPS,
  tokenizeBpe,
} from '../bpeTokenizer';
import {
  cosineSimilarity,
  DEFAULT_L02_DILEMMA,
  dotProduct,
  evaluateL02EmbeddingChallenge,
  l2Distance,
  normalizeVector,
  runVectorAnalogy,
  SEMANTIC_VOCABULARY,
  vectorNorm,
} from '../embeddingSpace';
import {
  computeSelfAttention,
  DEFAULT_L03_DILEMMA,
  DEMO_BASE_K,
  DEMO_BASE_Q,
  DEMO_BASE_V,
  DEMO_SENTENCE_TOKENS,
  evaluateL03AttentionChallenge,
  formatAttentionScore,
  stableSoftmaxRow,
} from '../selfAttention';
import {
  DECODING_PRESETS,
  DEFAULT_FACTUAL_LOGITS,
  DEFAULT_L04_DILEMMA,
  evaluateDecodingSampling,
  evaluateL04DecodingChallenge,
} from '../decodingSampling';
import {
  analyzeScalingAndKvCache,
  computeChinchillaLoss,
  computeKvCacheBytes,
  DEFAULT_L05_DILEMMA,
  evaluateL05ScalingChallenge,
  HOFFMANN_BENCHMARKS,
  KV_BYTES_MAP,
} from '../scalingKvCache';

describe('Module 1: bpeTokenizer.ts (Deterministic BPE, Strawberry Trap & Bilingual Billing)', () => {
  it('progressively merges "strawberry" into subwords hiding all 3 r characters', () => {
    const charLevel = tokenizeBpe('strawberry', { mode: 'byte-bpe', mergeSteps: 0 });
    expect(charLevel.tokenCount).toBe(10);
    expect(charLevel.strawberryAnalysis.actualRCount).toBe(3);
    expect(charLevel.strawberryAnalysis.visibleStandaloneRs).toBe(3);
    expect(charLevel.strawberryAnalysis.rHiddenInsideMergedTokens).toBe(false);

    const fullBpe = tokenizeBpe('strawberry', { mode: 'byte-bpe', mergeSteps: MAX_BPE_MERGE_STEPS });
    // Merges into ["str", "aw", "berry"] -> 3 tokens, 0 standalone 'r'
    expect(fullBpe.tokens.map((t) => t.text)).toEqual(['str', 'aw', 'berry']);
    expect(fullBpe.tokenCount).toBe(3);
    expect(fullBpe.strawberryAnalysis.visibleStandaloneRs).toBe(0);
    expect(fullBpe.strawberryAnalysis.rHiddenInsideMergedTokens).toBe(true);
  });

  it('exhibits monotonicity: increasing mergeSteps never increases English tokenCount', () => {
    const sample = 'the transformer model is thinking quickly and eating strawberry';
    let prevCount = Infinity;
    for (let s = 0; s <= MAX_BPE_MERGE_STEPS; s += 2) {
      const res = tokenizeBpe(sample, { mode: 'byte-bpe', mergeSteps: s });
      expect(res.tokenCount).toBeLessThanOrEqual(prevCount);
      prevCount = res.tokenCount;
    }
  });

  it('demonstrates UTF-8 byte inflation on Chinese under English-centric byte-BPE vs multilingual vocab', () => {
    const en = 'Large language models read subwords';
    const zh = '大语言模型阅读子词单元';
    const inflated = compareBilingualTokenCost(en, zh, {
      mode: 'byte-bpe',
      mergeSteps: 10,
      cjkByteExpansion: true,
    });
    const multilingual = compareBilingualTokenCost(en, zh, {
      mode: 'byte-bpe',
      mergeSteps: 22,
      cjkByteExpansion: true,
    });

    expect(countUtf8Bytes('大')).toBe(3);
    expect(inflated.chineseResult.tokenCount).toBe(33); // 11 chars * 3 UTF-8 bytes
    expect(multilingual.chineseResult.tokenCount).toBe(11); // 1 token per CJK char
    expect(inflated.tokenRatioZhToEn).toBeGreaterThan(multilingual.tokenRatioZhToEn);
    expect(inflated.kaplanReferenceTokensPerWord).toBe(1.4);
    expect(inflated.kaplanReferenceCharsPerToken).toBe(4.3);
  });

  it('handles empty string boundary without NaN', () => {
    const empty = tokenizeBpe('');
    expect(empty.tokenCount).toBe(0);
    expect(empty.tokensPerWord).toBe(0);
    expect(empty.charsPerToken).toBe(0);
    expect(Number.isNaN(empty.estimatedCostUsdPer1MCalls)).toBe(false);
  });

  it('evaluates L01 challenge default dilemma as unsolved and valid solution as solved', () => {
    expect(evaluateL01BpeChallenge(DEFAULT_L01_DILEMMA).isSolved).toBe(false);
    const solved = evaluateL01BpeChallenge({
      ...DEFAULT_L01_DILEMMA,
      mode: 'char-split',
      mergeSteps: 0,
      cjkByteExpansion: false,
    });
    expect(solved.isSolved).toBe(true);
  });
});

describe('Module 2: embeddingSpace.ts (Cosine Similarity, MIPS Equivalence & Vector Arithmetic)', () => {
  it('verifies exact geometric identity ||u - v||^2 === 2 - 2*cos(θ) on L2-normalized vectors', () => {
    const king = normalizeVector(SEMANTIC_VOCABULARY.find((w) => w.id === 'king')!.vector);
    const queen = normalizeVector(SEMANTIC_VOCABULARY.find((w) => w.id === 'queen')!.vector);
    const tech = normalizeVector(SEMANTIC_VOCABULARY.find((w) => w.id === 'transformer')!.vector);

    expect(vectorNorm(king)).toBeCloseTo(1, 9);
    const cosKQ = cosineSimilarity(king, queen);
    const distKQ = l2Distance(king, queen);
    expect(distKQ * distKQ).toBeCloseTo(2 - 2 * cosKQ, 9);

    const cosKT = cosineSimilarity(king, tech);
    const distKT = l2Distance(king, tech);
    expect(distKT * distKT).toBeCloseTo(2 - 2 * cosKT, 9);
    expect(cosineSimilarity(king, king)).toBeCloseTo(1, 9);
    expect(cosineSimilarity([0, 0, 0], king)).toBe(0);
  });

  it('reproduces monarch magnitude hijack without L2 normalization and queen rank #1 with L2 normalization', () => {
    const rawDot = runVectorAnalogy({
      baseWordId: 'king',
      subtractWordId: 'man',
      addWordId: 'woman',
      addScale: 1.0,
      useL2Normalization: false,
      metric: 'dot',
    });
    expect(rawDot.topHitId).toBe('monarch');
    expect(rawDot.queenRank).toBeGreaterThan(1);

    const normalized = runVectorAnalogy({
      baseWordId: 'king',
      subtractWordId: 'man',
      addWordId: 'woman',
      addScale: 1.0,
      useL2Normalization: true,
      metric: 'cosine',
    });
    expect(normalized.topHitId).toBe('queen');
    expect(normalized.queenRank).toBe(1);
    expect(normalized.queenMarginOverSecond).toBeGreaterThan(0.1);
    for (const n of normalized.rankedNeighbors) {
      expect(n.normalizedL2SquaredIdentityError).toBeLessThan(1e-9);
    }
    // Antonym trap: love & hate share strong contextual cosine despite opposite valence
    expect(normalized.loveHateCosine).toBeGreaterThan(0.8);
  });

  it('evaluates L02 default dilemma vs solved state cleanly', () => {
    expect(evaluateL02EmbeddingChallenge(DEFAULT_L02_DILEMMA).isSolved).toBe(false);
    expect(dotProduct([1, 2, 3], [4, 5, 6])).toBe(32);

    const solved = evaluateL02EmbeddingChallenge({
      baseWordId: 'king',
      subtractWordId: 'man',
      addWordId: 'woman',
      addScale: 1.0,
      useL2Normalization: true,
      metric: 'cosine',
    });
    expect(solved.isSolved).toBe(true);
  });
});

describe('Module 3: selfAttention.ts (QK^T / sqrt(d_k), Causal Masking & Softmax Saturation)', () => {
  it('ensures row-wise softmax sums to 1.0 and obeys strict upper-triangular causal zeroing', () => {
    const masked = computeSelfAttention({
      tokens: DEMO_SENTENCE_TOKENS,
      Q: DEMO_BASE_Q,
      K: DEMO_BASE_K,
      V: DEMO_BASE_V,
      dk: 64,
      applyScaling: true,
      applyCausalMask: true,
    });

    expect(masked.hasFutureLeak).toBe(false);
    expect(masked.scaleFactor).toBe(8);
    for (let i = 0; i < masked.seqLen; i += 1) {
      const rowSum = masked.weights[i].reduce((a, b) => a + b, 0);
      expect(rowSum).toBeCloseTo(1.0, 9);
      for (let j = i + 1; j < masked.seqLen; j += 1) {
        expect(masked.weights[i][j]).toBe(0);
        expect(masked.maskedScores[i][j]).toBe(-Infinity);
        expect(formatAttentionScore(masked.maskedScores[i][j])).toBe('−∞');
      }
    }

    // Extreme values in stableSoftmaxRow never produce NaN
    const extreme = stableSoftmaxRow([1000, 1001, -Infinity]);
    expect(extreme.every((v) => Number.isFinite(v))).toBe(true);
    expect(extreme[2]).toBe(0);
    expect(extreme[0] + extreme[1]).toBeCloseTo(1, 9);
  });

  it('demonstrates Vaswani et al. (2017) Footnote 4 scaling collapse at d_k=512 without 1/sqrt(d_k)', () => {
    const unscaled = computeSelfAttention({
      tokens: DEMO_SENTENCE_TOKENS,
      Q: DEMO_BASE_Q,
      K: DEMO_BASE_K,
      V: DEMO_BASE_V,
      dk: 512,
      applyScaling: false,
      applyCausalMask: true,
    });
    const scaled = computeSelfAttention({
      tokens: DEMO_SENTENCE_TOKENS,
      Q: DEMO_BASE_Q,
      K: DEMO_BASE_K,
      V: DEMO_BASE_V,
      dk: 512,
      applyScaling: true,
      applyCausalMask: true,
    });

    expect(unscaled.isSaturated).toBe(true);
    expect(unscaled.meanMaxWeight).toBeGreaterThan(0.95);
    expect(unscaled.meanSoftmaxJacobianPeak).toBeLessThan(0.05);
    expect(unscaled.meanEntropy).toBeLessThan(scaled.meanEntropy);

    expect(scaled.isSaturated).toBe(false);
    expect(scaled.meanSoftmaxJacobianPeak).toBeGreaterThan(0.15);
  });

  it('evaluates L03 challenge default dilemma and solved state', () => {
    expect(evaluateL03AttentionChallenge(DEFAULT_L03_DILEMMA).isSolved).toBe(false);
    const solved = evaluateL03AttentionChallenge({
      dk: 512,
      applyScaling: true,
      applyCausalMask: true,
    });
    expect(solved.isSolved).toBe(true);
  });
});

describe('Module 4: decodingSampling.ts (Temperature, Top-K, Top-P Renormalization & Entropy)', () => {
  it('conserves probability mass sum === 1.0 across extreme temperatures, Top-K, and Top-P', () => {
    const configs = [
      DECODING_PRESETS.greedy.params,
      DECODING_PRESETS['factual-qa'].params,
      DECODING_PRESETS['cot-sc-diverse'].params,
      DECODING_PRESETS['runaway-creative'].params,
      { temperature: 0.01, topK: 1, topP: 0.05 },
      { temperature: 3.0, topK: 10, topP: 1.0 },
    ];
    for (const cfg of configs) {
      const res = evaluateDecodingSampling(cfg, DEFAULT_FACTUAL_LOGITS);
      const totalProb = res.candidates.reduce((acc, c) => acc + c.finalProb, 0);
      expect(totalProb).toBeCloseTo(1.0, 9);
      expect(res.factualMass + res.plausibleMass + res.hallucinationTailRisk).toBeCloseTo(1.0, 9);
      expect(res.shannonEntropyBits).toBeGreaterThanOrEqual(0);
    }
  });

  it('exhibits monotonicity: higher temperature raises entropy and hallucination tail when unfiltered', () => {
    const lowT = evaluateDecodingSampling({ temperature: 0.3, topK: 10, topP: 1.0 });
    const midT = evaluateDecodingSampling({ temperature: 1.0, topK: 10, topP: 1.0 });
    const highT = evaluateDecodingSampling({ temperature: 2.0, topK: 10, topP: 1.0 });

    expect(lowT.shannonEntropyBits).toBeLessThan(midT.shannonEntropyBits);
    expect(midT.shannonEntropyBits).toBeLessThan(highT.shannonEntropyBits);
    expect(lowT.hallucinationTailRisk).toBeLessThan(highT.hallucinationTailRisk);
  });

  it('evaluates L04 challenge: high-T dilemma fails, greedy collapses entropy, balanced sampling solves', () => {
    expect(evaluateL04DecodingChallenge(DEFAULT_L04_DILEMMA).isSolved).toBe(false);
    // Greedy T=0.05 fails diversity check
    expect(evaluateL04DecodingChallenge(DECODING_PRESETS.greedy.params).isSolved).toBe(false);
    // Balanced factual sampling solves
    expect(evaluateL04DecodingChallenge(DECODING_PRESETS['factual-qa'].params).isSolved).toBe(true);
  });
});

describe('Module 5: scalingKvCache.ts (Chinchilla 1:1 Optimal Balance, O(L^2) & KV-Cache Bytes)', () => {
  it('matches Hoffmann et al. (2022) Chinchilla 70B vs Gopher 280B compute-optimal insight', () => {
    const gopherLoss = computeChinchillaLoss(
      HOFFMANN_BENCHMARKS.gopher280B.paramsB,
      HOFFMANN_BENCHMARKS.gopher280B.tokensB,
    );
    const chinchillaLoss = computeChinchillaLoss(
      HOFFMANN_BENCHMARKS.chinchilla70B.paramsB,
      HOFFMANN_BENCHMARKS.chinchilla70B.tokensB,
    );
    // At roughly matched ~5e23 FLOPs, Chinchilla 70B (1.4T tok) beats Gopher 280B (300B tok)
    expect(chinchillaLoss).toBeLessThan(gopherLoss);

    const chinPlan = analyzeScalingAndKvCache({
      paramsBillions: 70,
      tokensBillions: 1400,
      contextLength: 4096,
      batchSize: 1,
      numLayers: 80,
      numQueryHeads: 64,
      numKvHeads: 64,
      headDim: 128,
      kvQuantization: 'FP16',
      gpuVramLimitGb: 160,
    });
    expect(chinPlan.tokensPerParam).toBe(20);
    expect(chinPlan.isComputeBalanced).toBe(true);
    expect(chinPlan.trainingFlops).toBeCloseTo(6 * 70e9 * 1400e9, -18);
  });

  it('computes exact KV-Cache bytes 2 * L_layers * n_kv_heads * d_head * L * bytes * batch and GQA/quant savings', () => {
    const exactMhaFp16 = computeKvCacheBytes({
      numLayers: 80,
      numKvHeads: 64,
      headDim: 128,
      contextLength: 32768,
      bytesPerElem: KV_BYTES_MAP.FP16,
      batchSize: 8,
    });
    expect(exactMhaFp16).toBe(2 * 80 * 64 * 128 * 32768 * 2 * 8);

    const gqaFp8 = computeKvCacheBytes({
      numLayers: 80,
      numKvHeads: 8,
      headDim: 128,
      contextLength: 32768,
      bytesPerElem: KV_BYTES_MAP.FP8,
      batchSize: 8,
    });
    // 8x GQA reduction * 2x FP8 reduction = 16x exact compression
    expect(exactMhaFp16 / gqaFp8).toBe(16);
  });

  it('evaluates L05 challenge: default 280B MHA FP16 OOMs, balanced 40B-65B + GQA + FP8/INT4 solves', () => {
    const defEval = evaluateL05ScalingChallenge(DEFAULT_L05_DILEMMA);
    expect(defEval.result.isOom).toBe(true);
    expect(defEval.isSolved).toBe(false);

    const solved = evaluateL05ScalingChallenge({
      paramsBillions: 50,
      tokensBillions: 1000, // 20 tok/param
      contextLength: 32768,
      batchSize: 8,
      numLayers: 80,
      numQueryHeads: 64,
      numKvHeads: 8,
      headDim: 128,
      kvQuantization: 'FP8',
      gpuVramLimitGb: 160,
    });
    expect(solved.result.isOom).toBe(false);
    expect(solved.isSolved).toBe(true);
    expect(solved.result.prefillAttentionFlopsRelativeTo4k).toBe(64); // (32768/4096)^2 = 64x
  });
});
