import { describe, expect, it } from 'vitest';
import {
  DEFAULT_L06_DILEMMA,
  evaluateL06LongContextChallenge,
  LIU_2023_BENCHMARKS,
  predictPositionalAccuracyPct,
  simulateLongContextRecall,
} from '../longContextRecall';
import {
  chunkCorpusText,
  DEFAULT_L07_DILEMMA,
  evaluateL07RagChallenge,
  SAMPLE_KNOWLEDGE_CORPUS,
  simulateRagRetrieval,
} from '../ragChunking';
import {
  binomialCoeff,
  computeMajorityVoteAccuracy,
  DEFAULT_L08_DILEMMA,
  evaluateL08CotChallenge,
  simulateCotAndTestTimeCompute,
  WEI_2022_BENCHMARKS,
} from '../cotTestTimeCompute';
import {
  DEFAULT_L09_DILEMMA,
  evaluateL09ReactChallenge,
  runReactStateMachine,
  YAO_2023_BENCHMARKS,
} from '../reactStateMachine';
import {
  ANTHROPIC_2025_CONSTANTS,
  computePassAtK,
  DEFAULT_L10_DILEMMA,
  evaluateContextAndArchitecture,
  evaluateL10ContextEvalChallenge,
} from '../contextEval';

describe('Module 6: longContextRecall.ts (Lost in the Middle U-Curve & Context Rot)', () => {
  it('reproduces Liu et al. (2023) U-shaped curve: primacy > recency > middle trough < closed-book', () => {
    const pos1 = predictPositionalAccuracyPct({
      relativeDepth: 0,
      numDocs: 20,
      totalContextTokens: 4000,
      taskMode: 'multi-doc-qa',
    });
    const pos10 = predictPositionalAccuracyPct({
      relativeDepth: 9 / 19,
      numDocs: 20,
      totalContextTokens: 4000,
      taskMode: 'multi-doc-qa',
    });
    const pos20 = predictPositionalAccuracyPct({
      relativeDepth: 1,
      numDocs: 20,
      totalContextTokens: 4000,
      taskMode: 'multi-doc-qa',
    });

    expect(pos1).toBeCloseTo(LIU_2023_BENCHMARKS.twentyDocs[0].pct, 0);
    expect(pos10).toBeLessThan(LIU_2023_BENCHMARKS.closedBookPct);
    expect(pos20).toBeCloseTo(LIU_2023_BENCHMARKS.twentyDocs[4].pct, 0);
    expect(pos1).toBeGreaterThan(pos20);
    expect(pos20).toBeGreaterThan(pos10);
  });

  it('demonstrates Context Rot degradation as distractors/tokens grow & NIAH false security', () => {
    const clean5 = simulateLongContextRecall({
      numDocs: 5,
      goldPosition: 3,
      tokensPerDoc: 300,
      windowSizeTokens: 16384,
      taskMode: 'multi-doc-qa',
      reorderToEdges: false,
    });
    const noisy40 = simulateLongContextRecall({
      numDocs: 40,
      goldPosition: 20,
      tokensPerDoc: 600,
      windowSizeTokens: 100000,
      taskMode: 'multi-doc-qa',
      reorderToEdges: false,
    });
    const niah40 = simulateLongContextRecall({
      numDocs: 40,
      goldPosition: 20,
      tokensPerDoc: 600,
      windowSizeTokens: 100000,
      taskMode: 'synthetic-kv',
      reorderToEdges: false,
    });

    expect(noisy40.predictedAccuracyPct).toBeLessThan(clean5.predictedAccuracyPct);
    expect(noisy40.worseThanClosedBook).toBe(true);
    expect(niah40.predictedAccuracyPct).toBeGreaterThan(90); // Synthetic KV hides multi-doc U-drop
  });

  it('evaluates L06 challenge: default middle burial fails, pruning + edge reorder solves, NIAH cheat fails', () => {
    expect(evaluateL06LongContextChallenge(DEFAULT_L06_DILEMMA).isSolved).toBe(false);

    // Anti-cheat: switching to synthetic-kv without fixing distractors/position fails
    expect(
      evaluateL06LongContextChallenge({
        ...DEFAULT_L06_DILEMMA,
        taskMode: 'synthetic-kv',
      }).isSolved,
    ).toBe(false);

    const solved = evaluateL06LongContextChallenge({
      numDocs: 6,
      goldPosition: 3,
      tokensPerDoc: 300,
      windowSizeTokens: 16384,
      taskMode: 'multi-doc-qa',
      reorderToEdges: true,
    });
    expect(solved.isSolved).toBe(true);
    expect(solved.result.predictedAccuracyPct).toBeGreaterThanOrEqual(78);
  });
});

describe('Module 7: ragChunking.ts (Split-Sentence Failure, Hybrid BM25 + Semantic & Recall@K)', () => {
  it('reproduces split-sentence retrieval failure under blind 55-char / 0-overlap fixed chunking', () => {
    const blind = simulateRagRetrieval(DEFAULT_L07_DILEMMA);
    expect(blind.splitFailureDetected).toBe(true);
    expect(blind.hasUnbrokenGoldChunkInIndex).toBe(false);
    expect(blind.answerIntegritySolved).toBe(false);
    expect(blind.recallAtK).toBeLessThan(1.0);
  });

  it('keeps complete entity + numeric fact intact with sentence-aware or overlapped chunking', () => {
    const sentenceChunks = chunkCorpusText(SAMPLE_KNOWLEDGE_CORPUS, 130, 30, 'sentence');
    expect(sentenceChunks.length).toBeGreaterThanOrEqual(3);

    const repaired = simulateRagRetrieval({
      chunkSize: 130,
      overlap: 30,
      splitMode: 'sentence',
      hybridAlpha: 0.45,
      topK: 2,
    });
    expect(repaired.splitFailureDetected).toBe(false);
    expect(repaired.answerIntegritySolved).toBe(true);
    expect(repaired.recallAtK).toBe(1.0);
    expect(repaired.precisionAtK).toBeGreaterThanOrEqual(0.5);
  });

  it('evaluates L07 challenge: default fails, giant chunk cheat fails, granular hybrid sentence RAG solves', () => {
    expect(evaluateL07RagChallenge(DEFAULT_L07_DILEMMA).isSolved).toBe(false);

    // Anti-cheat: stuffing whole corpus into a 400-char single chunk fails chunkSize <= 180
    expect(
      evaluateL07RagChallenge({
        chunkSize: 400,
        overlap: 0,
        splitMode: 'sentence',
        hybridAlpha: 0.5,
        topK: 1,
      }).isSolved,
    ).toBe(false);

    expect(
      evaluateL07RagChallenge({
        chunkSize: 130,
        overlap: 30,
        splitMode: 'sentence',
        hybridAlpha: 0.45,
        topK: 2,
      }).isSolved,
    ).toBe(true);
  });
});

describe('Module 8: cotTestTimeCompute.ts (Autoregressive Compounding, Scale Emergence & Binomial Voting)', () => {
  it('computes exact binomial majority vote accuracy and verifies monotonic boost for p > 0.5', () => {
    expect(binomialCoeff(5, 2)).toBe(10);
    // p = 0.7, M = 3: P = 3*(0.7^2)*0.3 + 0.7^3 = 0.441 + 0.343 = 0.784
    expect(computeMajorityVoteAccuracy(0.7, 3)).toBeCloseTo(0.784, 9);
    // For p > 0.5, odd sample counts strictly improve accuracy
    const m1 = computeMajorityVoteAccuracy(0.7, 1);
    const m5 = computeMajorityVoteAccuracy(0.7, 5);
    const m15 = computeMajorityVoteAccuracy(0.7, 15);
    expect(m1).toBeLessThan(m5);
    expect(m5).toBeLessThan(m15);
    // Condorcet symmetry: p = 0.5 stays 0.5 regardless of odd M
    expect(computeMajorityVoteAccuracy(0.5, 9)).toBeCloseTo(0.5, 9);
  });

  it('models Wei et al. (2022) scale emergence (<10B hurts, >=60B boosts) and SingleOp k=1 exception', () => {
    const smallModelDirect = simulateCotAndTestTimeCompute({
      modelParamsB: 3,
      reasoningSteps: 5,
      enableCot: false,
      numSamplesM: 1,
      temperature: 0,
      useCalculatorTool: false,
    });
    const smallModelCot = simulateCotAndTestTimeCompute({
      modelParamsB: 3,
      reasoningSteps: 5,
      enableCot: true,
      numSamplesM: 1,
      temperature: 0,
      useCalculatorTool: false,
    });
    expect(smallModelCot.isBelowEmergenceScale).toBe(true);
    expect(smallModelCot.finalAccuracy).toBeLessThan(smallModelDirect.finalAccuracy);

    // SingleOp (k=1) at large scale does not benefit from CoT verbosity
    const singleOpCot = simulateCotAndTestTimeCompute({
      modelParamsB: 120,
      reasoningSteps: 1,
      enableCot: true,
      numSamplesM: 1,
      temperature: 0,
      useCalculatorTool: false,
    });
    expect(singleOpCot.cotGainPctPts).toBeLessThan(0);
    expect(WEI_2022_BENCHMARKS.palm540bGsm8kCot).toBe(56.9);
  });

  it('evaluates L08 challenge: default direct fails, T=0 greedy collapse fails, T=0.7 M=7 CoT solves', () => {
    expect(evaluateL08CotChallenge(DEFAULT_L08_DILEMMA).isSolved).toBe(false);

    // Greedy temperature=0 with M=9 collapses to 1 effective sample
    const greedyCollapse = evaluateL08CotChallenge({
      modelParamsB: 120,
      reasoningSteps: 6,
      enableCot: true,
      numSamplesM: 9,
      temperature: 0.0,
      useCalculatorTool: true,
    });
    expect(greedyCollapse.result.isGreedyCollapsed).toBe(true);
    expect(greedyCollapse.isSolved).toBe(false);

    const solved = evaluateL08CotChallenge({
      modelParamsB: 120,
      reasoningSteps: 6,
      enableCot: true,
      numSamplesM: 7,
      temperature: 0.7,
      useCalculatorTool: true,
    });
    expect(solved.isSolved).toBe(true);
    expect(solved.result.finalAccuracy).toBeGreaterThanOrEqual(0.85);
    expect(solved.result.totalInferenceTokens).toBeLessThanOrEqual(4500);
  });
});

describe('Module 9: reactStateMachine.ts (ReAct Loop, ACI Poka-Yoke & Circuit Breaker)', () => {
  it('reproduces unguarded infinite loop on ambiguous "Nothing happens." observation', () => {
    const runaway = runReactStateMachine(DEFAULT_L09_DILEMMA);
    expect(runaway.outcome).toBe('infinite-loop-timeout');
    expect(runaway.loopDetected).toBe(true);
    expect(runaway.repeatedActionCount).toBeGreaterThan(5);
    expect(runaway.totalSteps).toBe(15);
    expect(YAO_2023_BENCHMARKS.hotpotSuccessAfter7StepsPct).toBe(0.84);
  });

  it('safely circuit-breaks repeated action when breaker is enabled without reflection', () => {
    const safeAbort = runReactStateMachine({
      maxSteps: 7,
      enableSchemaValidator: false,
      enableRepeatBreaker: true,
      usePokaYokeAci: false,
      retryWithReflection: false,
    });
    expect(safeAbort.outcome).toBe('fallback-abort');
    expect(safeAbort.totalSteps).toBeLessThanOrEqual(4);
  });

  it('evaluates L09 challenge: unguarded fails, maxSteps>7 fails, full Poka-yoke + guardrails solves in 4 steps', () => {
    expect(evaluateL09ReactChallenge(DEFAULT_L09_DILEMMA).isSolved).toBe(false);

    const solved = evaluateL09ReactChallenge({
      maxSteps: 6,
      enableSchemaValidator: true,
      enableRepeatBreaker: true,
      usePokaYokeAci: true,
      retryWithReflection: true,
    });
    expect(solved.isSolved).toBe(true);
    expect(solved.result.outcome).toBe('success');
    expect(solved.result.totalSteps).toBe(4);
    expect(solved.result.schemaErrorCount).toBe(0);
  });
});

describe('Module 10: contextEval.ts (Workflow vs Agent, Context Budget & Eval Generalization)', () => {
  it('computes exact pass@k = 1 - (1 - p)^k and penalizes heavy multi-agent & dev overfitting', () => {
    expect(computePassAtK(0.8, 1)).toBeCloseTo(0.8, 9);
    expect(computePassAtK(0.8, 3)).toBeCloseTo(1 - Math.pow(0.2, 3), 9);

    const overfitted = evaluateContextAndArchitecture(DEFAULT_L10_DILEMMA);
    expect(overfitted.recommendedArchitecture).toBe('subagent-isolated');
    expect(overfitted.contextRotRisk).toBe('severe');
    expect(overfitted.budgetUtilizationPct).toBeGreaterThan(100);
    expect(overfitted.generalizationGapPctPts).toBeGreaterThan(15);
    expect(ANTHROPIC_2025_CONSTANTS.emFalseNegativeRatePct).toBe(28.5);
  });

  it('recommends simple workflow when steps are predictable', () => {
    const wf = evaluateContextAndArchitecture({
      ...DEFAULT_L10_DILEMMA,
      taskStepsPredictable: true,
      requiresDeepExploration: false,
      selectedArchitecture: 'workflow-chaining-routing',
      enableCompactionAndJit: true,
      useHeldOutEvalSet: true,
      useSemanticRubricJudge: true,
    });
    expect(wf.recommendedArchitecture).toBe('workflow-chaining-routing');
    expect(wf.architectureMismatchPenalty).toBe(0);
  });

  it('evaluates L10 challenge: bloated default fails, subagent isolation + compaction + held-out eval solves', () => {
    expect(evaluateL10ContextEvalChallenge(DEFAULT_L10_DILEMMA).isSolved).toBe(false);

    const solved = evaluateL10ContextEvalChallenge({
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
    expect(solved.result.budgetUtilizationPct).toBeLessThanOrEqual(55);
    expect(solved.result.heldOutScorePct).toBeGreaterThanOrEqual(82);
    expect(solved.result.generalizationGapPctPts).toBeLessThanOrEqual(6);
  });
});
