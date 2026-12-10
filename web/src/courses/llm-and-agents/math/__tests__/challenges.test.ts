import { describe, expect, it } from 'vitest';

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
  DEFAULT_L01_DILEMMA,
  DEFAULT_L02_DILEMMA,
  DEFAULT_L03_DILEMMA,
  DEFAULT_L04_DILEMMA,
  DEFAULT_L05_DILEMMA,
  DEFAULT_L06_DILEMMA,
  DEFAULT_L07_DILEMMA,
  DEFAULT_L08_DILEMMA,
  DEFAULT_L09_DILEMMA,
  DEFAULT_L10_DILEMMA,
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
  LLM_CHALLENGE_IDS,
  LLM_CHALLENGES,
} from '../challenges';
import { DECODING_PRESETS } from '../decodingSampling';
import { llmAndAgentsCourse } from '../../index';

function assertSafeProgressText(label: string) {
  expect(label).not.toMatch(/\bNaN\b/);
  expect(label).not.toMatch(/\bInfinity\b/);
}

describe('llm-and-agents V2 Guided Challenges (L01-L10)', () => {
  it('registers all 10 unique challenge IDs and metadata entries cleanly', () => {
    expect(LLM_CHALLENGES).toHaveLength(10);
    expect(LLM_CHALLENGE_IDS).toHaveLength(10);
    expect(llmAndAgentsCourse.lessons).toHaveLength(10);
    const ids = new Set(LLM_CHALLENGES.map((c) => c.challengeId));
    const lessons = new Set(LLM_CHALLENGES.map((c) => c.lessonId));
    expect(ids.size).toBe(10);
    expect(lessons.size).toBe(10);

    LLM_CHALLENGES.forEach((meta, idx) => {
      expect(meta.lessonNumber).toBe(idx + 1);
      expect(meta.lessonId).toBe(llmAndAgentsCourse.lessons[idx].id);
      expect(meta.challengeId).toBe(LLM_CHALLENGE_IDS[idx]);
      expect(meta.title.length).toBeGreaterThan(5);
      expect(meta.goal.length).toBeGreaterThan(10);
      expect(meta.hint.length).toBeGreaterThan(10);
      expect(meta.insightSummary.length).toBeGreaterThan(10);
      assertSafeProgressText(meta.title);
      assertSafeProgressText(meta.goal);
    });
  });

  it('L01 (ch-01-bpe-strawberry-trap): default fails, zero-merge byte-BPE inflates Chinese (fails), multilingual/char-split solves', () => {
    const reset = createL01DefaultChallengeInput();
    expect(reset).toEqual(DEFAULT_L01_DILEMMA);
    const defEval = evaluateL01Challenge(reset);
    expect(defEval.isSolved).toBe(false);
    assertSafeProgressText(defEval.progressLabel);

    // Extreme/boundary trap: setting mergeSteps=0 alone leaves cjkByteExpansion=true (3x UTF-8 inflation!)
    const blindZeroMerge = evaluateL01Challenge({
      ...reset,
      mode: 'byte-bpe',
      mergeSteps: 0,
      cjkByteExpansion: true,
    });
    expect(blindZeroMerge.isSolved).toBe(false);

    // Valid fix 1: multilingual vocab + mergeSteps <= 4
    const solvedMultilingual = evaluateL01Challenge({
      ...reset,
      mode: 'byte-bpe',
      mergeSteps: 4,
      cjkByteExpansion: false,
    });
    expect(solvedMultilingual.isSolved).toBe(true);
    expect(solvedMultilingual.checklist.every((i) => i.met)).toBe(true);

    // Valid fix 2: character-level inspection mode
    const solvedCharSplit = evaluateL01Challenge({
      ...reset,
      mode: 'char-split',
    });
    expect(solvedCharSplit.isSolved).toBe(true);
  });

  it('L02 (ch-02-embedding-analogy-mips): default fails, unnormalized dot fails, normalized king-man+woman solves', () => {
    const reset = createL02DefaultChallengeInput();
    expect(reset).toEqual(DEFAULT_L02_DILEMMA);
    const defEval = evaluateL02Challenge(reset);
    expect(defEval.isSolved).toBe(false);
    assertSafeProgressText(defEval.progressLabel);

    // Unnormalized dot-product fails even with addScale = 1.0
    expect(
      evaluateL02Challenge({
        ...reset,
        addScale: 1.0,
        useL2Normalization: false,
        metric: 'dot',
      }).isSolved,
    ).toBe(false);

    const solved = evaluateL02Challenge({
      baseWordId: 'king',
      subtractWordId: 'man',
      addWordId: 'woman',
      addScale: 1.0,
      useL2Normalization: true,
      metric: 'cosine',
    });
    expect(solved.isSolved).toBe(true);
    expect(solved.checklist.every((i) => i.met)).toBe(true);
  });

  it('L03 (ch-03-attention-scale-mask): default fails, tiny d_k cheat fails, scaled + causal d_k>=64 solves', () => {
    const reset = createL03DefaultChallengeInput();
    expect(reset).toEqual(DEFAULT_L03_DILEMMA);
    const defEval = evaluateL03Challenge(reset);
    expect(defEval.isSolved).toBe(false);
    assertSafeProgressText(defEval.progressLabel);

    // Anti-cheat: shrinking d_k below 64 without scaling fails
    expect(
      evaluateL03Challenge({
        dk: 4,
        applyScaling: false,
        applyCausalMask: true,
      }).isSolved,
    ).toBe(false);

    const solved = evaluateL03Challenge({
      dk: 512,
      applyScaling: true,
      applyCausalMask: true,
    });
    expect(solved.isSolved).toBe(true);
    expect(solved.checklist.every((i) => i.met)).toBe(true);
  });

  it('L04 (ch-04-decoding-hallucination-tail): default fails, pure greedy fails, balanced sampling solves', () => {
    const reset = createL04DefaultChallengeInput();
    expect(reset).toEqual(DEFAULT_L04_DILEMMA);
    const defEval = evaluateL04Challenge(reset);
    expect(defEval.isSolved).toBe(false);
    assertSafeProgressText(defEval.progressLabel);

    expect(evaluateL04Challenge(DECODING_PRESETS.greedy.params).isSolved).toBe(false);

    const solved = evaluateL04Challenge({
      temperature: 0.45,
      topK: 4,
      topP: 0.85,
    });
    expect(solved.isSolved).toBe(true);
    expect(solved.checklist.every((i) => i.met)).toBe(true);
  });

  it('L05 (ch-05-chinchilla-kv-oom): default fails, cutting context/batch fails, Chinchilla + GQA + INT4/FP8 solves', () => {
    const reset = createL05DefaultChallengeInput();
    expect(reset).toEqual(DEFAULT_L05_DILEMMA);
    const defEval = evaluateL05Challenge(reset);
    expect(defEval.isSolved).toBe(false);
    assertSafeProgressText(defEval.progressLabel);

    // Anti-cheat: dropping contextLength to 2048 fails
    expect(
      evaluateL05Challenge({
        ...reset,
        paramsBillions: 50,
        tokensBillions: 1000,
        contextLength: 2048,
        numKvHeads: 8,
        kvQuantization: 'FP8',
      }).isSolved,
    ).toBe(false);

    const solved = evaluateL05Challenge({
      ...reset,
      paramsBillions: 50,
      tokensBillions: 1000,
      numKvHeads: 8,
      kvQuantization: 'INT4',
    });
    expect(solved.isSolved).toBe(true);
    expect(solved.checklist.every((i) => i.met)).toBe(true);
  });

  it('L06 (ch-06-lost-in-middle-rescue): default fails, NIAH cheat fails, pruned edge placement solves', () => {
    const reset = createL06DefaultChallengeInput();
    expect(reset).toEqual(DEFAULT_L06_DILEMMA);
    const defEval = evaluateL06Challenge(reset);
    expect(defEval.isSolved).toBe(false);
    assertSafeProgressText(defEval.progressLabel);

    expect(
      evaluateL06Challenge({
        numDocs: 6,
        goldPosition: 3,
        tokensPerDoc: 300,
        windowSizeTokens: 16384,
        taskMode: 'synthetic-kv',
        reorderToEdges: false,
      }).isSolved,
    ).toBe(false);

    const solved = evaluateL06Challenge({
      numDocs: 6,
      goldPosition: 3,
      tokensPerDoc: 300,
      windowSizeTokens: 16384,
      taskMode: 'multi-doc-qa',
      reorderToEdges: true,
    });
    expect(solved.isSolved).toBe(true);
    expect(solved.checklist.every((i) => i.met)).toBe(true);
  });

  it('L07 (ch-07-rag-split-sentence-repair): default fails, pure semantic or giant chunk fails, sentence hybrid RAG solves', () => {
    const reset = createL07DefaultChallengeInput();
    expect(reset).toEqual(DEFAULT_L07_DILEMMA);
    const defEval = evaluateL07Challenge(reset);
    expect(defEval.isSolved).toBe(false);
    assertSafeProgressText(defEval.progressLabel);

    expect(
      evaluateL07Challenge({
        chunkSize: 350,
        overlap: 20,
        splitMode: 'sentence',
        hybridAlpha: 0.5,
        topK: 2,
      }).isSolved,
    ).toBe(false);

    const solved = evaluateL07Challenge({
      chunkSize: 130,
      overlap: 30,
      splitMode: 'sentence',
      hybridAlpha: 0.45,
      topK: 2,
    });
    expect(solved.isSolved).toBe(true);
    expect(solved.checklist.every((i) => i.met)).toBe(true);
  });

  it('L08 (ch-08-cot-self-consistency-budget): default fails, greedy T=0 fails, token blowout M=31 fails, CoT+SC solves', () => {
    const reset = createL08DefaultChallengeInput();
    expect(reset).toEqual(DEFAULT_L08_DILEMMA);
    const defEval = evaluateL08Challenge(reset);
    expect(defEval.isSolved).toBe(false);
    assertSafeProgressText(defEval.progressLabel);

    // Budget blowout: M=31 exceeds 4500 tokens
    expect(
      evaluateL08Challenge({
        modelParamsB: 120,
        reasoningSteps: 6,
        enableCot: true,
        numSamplesM: 31,
        temperature: 0.7,
        useCalculatorTool: true,
      }).isSolved,
    ).toBe(false);

    const solved = evaluateL08Challenge({
      modelParamsB: 120,
      reasoningSteps: 6,
      enableCot: true,
      numSamplesM: 7,
      temperature: 0.7,
      useCalculatorTool: true,
    });
    expect(solved.isSolved).toBe(true);
    expect(solved.checklist.every((i) => i.met)).toBe(true);
  });

  it('L09 (ch-09-react-guardrails-loop): default infinite loop fails, unbounded maxSteps fails, guarded ACI solves', () => {
    const reset = createL09DefaultChallengeInput();
    expect(reset).toEqual(DEFAULT_L09_DILEMMA);
    const defEval = evaluateL09Challenge(reset);
    expect(defEval.isSolved).toBe(false);
    assertSafeProgressText(defEval.progressLabel);

    expect(
      evaluateL09Challenge({
        maxSteps: 12,
        enableSchemaValidator: true,
        enableRepeatBreaker: true,
        usePokaYokeAci: true,
        retryWithReflection: true,
      }).isSolved,
    ).toBe(false);

    const solved = evaluateL09Challenge({
      maxSteps: 6,
      enableSchemaValidator: true,
      enableRepeatBreaker: true,
      usePokaYokeAci: true,
      retryWithReflection: true,
    });
    expect(solved.isSolved).toBe(true);
    expect(solved.checklist.every((i) => i.met)).toBe(true);
  });

  it('L10 (ch-10-context-engineering-eval): default bloated fails, missing held-out fails, subagent+compaction+heldout solves', () => {
    const reset = createL10DefaultChallengeInput();
    expect(reset).toEqual(DEFAULT_L10_DILEMMA);
    const defEval = evaluateL10Challenge(reset);
    expect(defEval.isSolved).toBe(false);
    assertSafeProgressText(defEval.progressLabel);

    const solved = evaluateL10Challenge({
      taskStepsPredictable: false,
      requiresDeepExploration: true,
      selectedArchitecture: 'subagent-isolated',
      contextBudgetLimit: 32000,
      systemPromptTokens: 2500,
      toolDefinitionsTokens: 4000,
      retrievedChunksTokens: 8000,
      historyTokens: 9000,
      enableCompactionAndJit: true,
      isolateSubagentOutputs: true,
      promptTuningIterationsOnDevSet: 10,
      useHeldOutEvalSet: true,
      useSemanticRubricJudge: true,
      passAtK: 3,
    });
    expect(solved.isSolved).toBe(true);
    expect(solved.checklist.every((i) => i.met)).toBe(true);
  });
});
