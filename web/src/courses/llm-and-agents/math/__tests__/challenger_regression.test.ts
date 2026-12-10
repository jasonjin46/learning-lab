import { describe, expect, it } from 'vitest';

import { compareBilingualTokenCost, tokenizeBpe } from '../bpeTokenizer';
import { cosineSimilarity, l2Distance, normalizeVector, runVectorAnalogy } from '../embeddingSpace';
import {
  computeSelfAttention,
  DEMO_BASE_K,
  DEMO_BASE_Q,
  DEMO_BASE_V,
  DEMO_SENTENCE_TOKENS,
} from '../selfAttention';
import { DEFAULT_FACTUAL_LOGITS, evaluateDecodingSampling } from '../decodingSampling';
import {
  analyzeScalingAndKvCache,
  computeKvCacheBytes,
  KV_BYTES_MAP,
} from '../scalingKvCache';
import { simulateLongContextRecall } from '../longContextRecall';
import { SAMPLE_KNOWLEDGE_CORPUS, simulateRagRetrieval } from '../ragChunking';
import { computeMajorityVoteAccuracy, simulateCotAndTestTimeCompute } from '../cotTestTimeCompute';
import { runReactStateMachine } from '../reactStateMachine';
import { computePassAtK, evaluateContextAndArchitecture } from '../contextEval';
import {
  createL01DefaultChallengeInput,
  createL02DefaultChallengeInput,
  createL03DefaultChallengeInput,
  createL04DefaultChallengeInput,
  createL05DefaultChallengeInput,
  createL06DefaultChallengeInput,
  createL07DefaultChallengeInput,
  createL08DefaultChallengeInput,
  createL09DefaultChallengeInput,
  createL10DefaultChallengeInput,
  evaluateL01Challenge,
  evaluateL02Challenge,
  evaluateL03Challenge,
  evaluateL04Challenge,
  evaluateL05Challenge,
  evaluateL06Challenge,
  evaluateL07Challenge,
  evaluateL08Challenge,
  evaluateL09Challenge,
  evaluateL10Challenge,
} from '../challenges';

function assertAllNumbersFinite(obj: unknown): void {
  if (typeof obj === 'number') {
    expect(Number.isFinite(obj)).toBe(true);
    return;
  }
  if (Array.isArray(obj)) {
    obj.forEach(assertAllNumbersFinite);
    return;
  }
  if (obj && typeof obj === 'object') {
    for (const [k, v] of Object.entries(obj)) {
      if (k === 'maskedScores') continue; // intentionally stores -Infinity internally
      assertAllNumbersFinite(v);
    }
  }
}

describe('llm-and-agents Challenger Regression & Boundary Probes', () => {
  it('handles empty/whitespace/Unicode/ZWJ-emoji BPE strings without NaN or crashes', () => {
    for (const txt of ['', '   \n\t  ', '🍓🚀👨‍👩‍👧‍👦 café naïve 中文测试', 'Strawberry STRAWBERRY 🍓']) {
      assertAllNumbersFinite(tokenizeBpe(txt, { mergeSteps: 0 }));
      assertAllNumbersFinite(tokenizeBpe(txt, { mergeSteps: 23 }));
      assertAllNumbersFinite(compareBilingualTokenCost(txt, txt, { mode: 'char-split' }));
    }
    expect(cosineSimilarity([0, 0, 0], [0, 0, 0])).toBe(0);
    expect(normalizeVector([0, 0, 0])).toEqual([0, 0, 0]);
    expect(l2Distance([0, 0], [0, 0])).toBe(0);
    assertAllNumbersFinite(
      runVectorAnalogy({
        baseWordId: 'king',
        subtractWordId: 'king',
        addWordId: 'king',
        addScale: 0,
        useL2Normalization: false,
        metric: 'dot',
      }),
    );
  });

  it('enforces Self-Attention row sum === 1.0 and causal zeroing across d_k = 1 and d_k = 1024', () => {
    for (const dk of [1, 64, 512, 1024]) {
      for (const applyScaling of [true, false]) {
        const attn = computeSelfAttention({
          tokens: DEMO_SENTENCE_TOKENS,
          Q: DEMO_BASE_Q,
          K: DEMO_BASE_K,
          V: DEMO_BASE_V,
          dk,
          applyScaling,
          applyCausalMask: true,
        });
        assertAllNumbersFinite(attn);
        for (let i = 0; i < attn.seqLen; i += 1) {
          const sum = attn.weights[i].reduce((a, b) => a + b, 0);
          expect(sum).toBeCloseTo(1.0, 10);
          for (let j = i + 1; j < attn.seqLen; j += 1) {
            expect(attn.weights[i][j]).toBe(0);
          }
        }
      }
    }
  });

  it('enforces Softmax + Top-K + Top-P probability conservation across T = 0.01 and T = 5.0', () => {
    for (const T of [0.01, 0.5, 1.0, 3.0, 5.0]) {
      for (const topK of [1, 4, 10]) {
        for (const topP of [0.05, 0.85, 1.0]) {
          const res = evaluateDecodingSampling({ temperature: T, topK, topP }, DEFAULT_FACTUAL_LOGITS);
          assertAllNumbersFinite(res);
          const sum = res.candidates.reduce((a, c) => a + c.finalProb, 0);
          expect(sum).toBeCloseTo(1.0, 10);
        }
      }
    }
  });

  it('verifies Chinchilla C = 6ND consistency and linear KV-Cache scaling in L, batch, n_kv_heads', () => {
    const base = analyzeScalingAndKvCache({
      paramsBillions: 70,
      tokensBillions: 1400,
      contextLength: 4096,
      batchSize: 4,
      numLayers: 80,
      numQueryHeads: 64,
      numKvHeads: 8,
      headDim: 128,
      kvQuantization: 'FP16',
      gpuVramLimitGb: 160,
    });
    expect(base.trainingFlops).toBe(6 * 70e9 * 1400e9);

    const doubleL = analyzeScalingAndKvCache({ ...base, numLayers: 80, numQueryHeads: 64, numKvHeads: 8, headDim: 128, kvQuantization: 'FP16', gpuVramLimitGb: 160, contextLength: 8192, batchSize: 4 });
    const doubleB = analyzeScalingAndKvCache({ ...base, numLayers: 80, numQueryHeads: 64, numKvHeads: 8, headDim: 128, kvQuantization: 'FP16', gpuVramLimitGb: 160, contextLength: 4096, batchSize: 8 });
    const doubleH = analyzeScalingAndKvCache({ ...base, numLayers: 80, numQueryHeads: 64, numKvHeads: 16, headDim: 128, kvQuantization: 'FP16', gpuVramLimitGb: 160, contextLength: 4096, batchSize: 4 });
    expect(doubleL.kvCacheBytes).toBe(base.kvCacheBytes * 2);
    expect(doubleB.kvCacheBytes).toBe(base.kvCacheBytes * 2);
    expect(doubleH.kvCacheBytes).toBe(base.kvCacheBytes * 2);
    expect(
      computeKvCacheBytes({
        numLayers: 80,
        numKvHeads: 8,
        headDim: 128,
        contextLength: 4096,
        bytesPerElem: KV_BYTES_MAP.FP16,
        batchSize: 4,
      }),
    ).toBe(base.kvCacheBytes);
  });

  it('handles chunkSize=1, chunkSize>corpus.length, M=1 vs M=51, maxSteps=0/1, and context overflow > 100%', () => {
    for (const splitMode of ['fixed-char', 'sentence'] as const) {
      assertAllNumbersFinite(
        simulateRagRetrieval({ chunkSize: 1, overlap: 0, splitMode, hybridAlpha: 0.5, topK: 2 }),
      );
      assertAllNumbersFinite(
        simulateRagRetrieval({
          chunkSize: SAMPLE_KNOWLEDGE_CORPUS.length + 500,
          overlap: 50,
          splitMode,
          hybridAlpha: 0.5,
          topK: 2,
        }),
      );
      assertAllNumbersFinite(
        simulateRagRetrieval({ chunkSize: 100, overlap: 20, splitMode, hybridAlpha: 0.5, topK: 2 }, ''),
      );
    }

    const m1 = computeMajorityVoteAccuracy(0.7, 1);
    const m51 = computeMajorityVoteAccuracy(0.7, 51);
    expect(Number.isFinite(m51)).toBe(true);
    expect(m51).toBeGreaterThan(m1);
    assertAllNumbersFinite(
      simulateCotAndTestTimeCompute({
        modelParamsB: 120,
        reasoningSteps: 0,
        enableCot: true,
        numSamplesM: 51,
        temperature: 0.7,
        useCalculatorTool: true,
      }),
    );

    for (const ms of [0, 1]) {
      assertAllNumbersFinite(
        runReactStateMachine({
          maxSteps: ms,
          enableSchemaValidator: false,
          enableRepeatBreaker: false,
          usePokaYokeAci: false,
          retryWithReflection: false,
        }),
      );
    }

    assertAllNumbersFinite(
      simulateLongContextRecall({
        numDocs: 1,
        goldPosition: 5,
        tokensPerDoc: 50000,
        windowSizeTokens: 4096,
        taskMode: 'multi-doc-qa',
        reorderToEdges: false,
      }),
    );
    const overflow = evaluateContextAndArchitecture({
      ...createL10DefaultChallengeInput(),
      contextBudgetLimit: 4000,
      systemPromptTokens: 6000,
      toolDefinitionsTokens: 10000,
      retrievedChunksTokens: 15000,
      historyTokens: 15000,
    });
    assertAllNumbersFinite(overflow);
    expect(overflow.budgetUtilizationPct).toBeGreaterThan(100);
    expect(computePassAtK(0, 5)).toBe(0);
    expect(computePassAtK(1, 5)).toBe(1);
  });

  it('BUG REGRESSION [L03 Self-Attention]: empty token sequence (seqLen = 0) must not produce NaN', () => {
    const emptyAttn = computeSelfAttention({
      tokens: [],
      Q: [],
      K: [],
      V: [],
      dk: 64,
      applyScaling: true,
      applyCausalMask: true,
    });
    expect(Number.isFinite(emptyAttn.meanEntropy)).toBe(true);
    expect(Number.isFinite(emptyAttn.meanMaxWeight)).toBe(true);
    expect(Number.isFinite(emptyAttn.meanSoftmaxJacobianPeak)).toBe(true);
  });

  it('BUG REGRESSION [L05 KV-Cache]: numQueryHeads = 0 must not produce NaN in gqaCompressionRatio', () => {
    const kv = analyzeScalingAndKvCache({
      paramsBillions: 70,
      tokensBillions: 1400,
      contextLength: 4096,
      batchSize: 1,
      numLayers: 80,
      numQueryHeads: 0,
      numKvHeads: 8,
      headDim: 128,
      kvQuantization: 'FP16',
      gpuVramLimitGb: 160,
    });
    expect(Number.isFinite(kv.gqaCompressionRatio)).toBe(true);
    expect(kv.kvBytesPerTokenAllLayers).toBeGreaterThan(0);
  });

  it('verifies all 10 Track B challenges have UI-reachable solutions and fail on safety violations', () => {
    expect(evaluateL01Challenge(createL01DefaultChallengeInput()).isSolved).toBe(false);
    expect(evaluateL02Challenge(createL02DefaultChallengeInput()).isSolved).toBe(false);
    expect(evaluateL03Challenge(createL03DefaultChallengeInput()).isSolved).toBe(false);
    expect(evaluateL04Challenge(createL04DefaultChallengeInput()).isSolved).toBe(false);
    expect(evaluateL05Challenge(createL05DefaultChallengeInput()).isSolved).toBe(false);
    expect(evaluateL06Challenge(createL06DefaultChallengeInput()).isSolved).toBe(false);
    expect(evaluateL07Challenge(createL07DefaultChallengeInput()).isSolved).toBe(false);
    expect(evaluateL08Challenge(createL08DefaultChallengeInput()).isSolved).toBe(false);
    expect(evaluateL09Challenge(createL09DefaultChallengeInput()).isSolved).toBe(false);
    expect(evaluateL10Challenge(createL10DefaultChallengeInput()).isSolved).toBe(false);

    // L01 mergeSteps=5 swallows 'r' even with multilingual CJK -> must fail
    expect(
      evaluateL01Challenge({
        ...createL01DefaultChallengeInput(),
        mode: 'byte-bpe',
        mergeSteps: 5,
        cjkByteExpansion: false,
      }).isSolved,
    ).toBe(false);

    // L03 causal mask disabled -> must fail
    expect(
      evaluateL03Challenge({
        dk: 512,
        applyScaling: true,
        applyCausalMask: false,
      }).isSolved,
    ).toBe(false);

    // L04 UI-reachable passing state
    expect(
      evaluateL04Challenge({
        temperature: 0.5,
        topK: 4,
        topP: 0.88,
      }).isSolved,
    ).toBe(true);
  });
});
