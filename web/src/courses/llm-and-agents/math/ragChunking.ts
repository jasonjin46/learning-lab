/**
 * Lesson 07 Math Engine: Deterministic RAG Chunking, Hybrid BM25 + Semantic Search & Retrieval Metrics.
 *
 * Implements:
 *  - Deterministic sliding-window chunker (`chunkSize`, `overlap`, `splitMode`: `'fixed-char'` vs `'sentence'`)
 *  - Deterministic lexical BM25-style keyword score + semantic concept similarity (`hybridAlpha`)
 *  - Top-K Recall@K, Context Precision@K, and Answer Integrity (whether key entity + numeric fact
 *    stay together in the SAME retrieved chunk rather than being severed across chunk boundaries!)
 *  - Explicitly reproduces a split-sentence failure under small blind fixed-char chunks (`chunkSize=60, overlap=0`),
 *    and solves it with sentence-boundary alignment + proper chunk size/overlap + hybrid search + Top-K.
 */

import type { ChallengeCheckItem } from '../../../shell/types';

export type ChunkSplitMode = 'fixed-char' | 'sentence';

export interface RagChunk {
  index: number;
  startChar: number;
  endChar: number;
  text: string;
  charLength: number;
  /** BM25-style lexical match score against query */
  bm25Score: number;
  /** Semantic concept similarity against query */
  semanticScore: number;
  /** Blended hybrid score = (1 - alpha) * bm25 + alpha * semantic */
  hybridScore: number;
  containsEntityAnchor: boolean;
  containsNumericFact: boolean;
  isCompleteGoldEvidence: boolean;
}

export interface RagSimulationInput {
  chunkSize: number;
  overlap: number;
  splitMode: ChunkSplitMode;
  /** 0 = pure BM25 lexical keyword match, 1 = pure Dense Semantic embedding, 0.5 = Hybrid */
  hybridAlpha: number;
  topK: number;
}

export interface RagSimulationResult {
  input: RagSimulationInput;
  totalChunks: number;
  chunks: RagChunk[];
  topKChunks: RagChunk[];
  /** Whether the critical entity ("星云芯片 X9-Pro") & numeric fact ("34.8%") survived together in >=1 chunk */
  hasUnbrokenGoldChunkInIndex: boolean;
  /** Recall@K: 1 if an unbroken gold chunk is retrieved in Top-K, 0.5 if split parts only, 0 if missed */
  recallAtK: number;
  /** Precision@K: fraction of Top-K chunks containing relevant evidence */
  precisionAtK: number;
  /** Whether the exact unbroken answer (both entity code X9-Pro AND value 34.8%) appears in >=1 Top-K chunk */
  answerIntegritySolved: boolean;
  splitFailureDetected: boolean;
}

/**
 * Curated corporate knowledge base document (~273 Chinese+alphanumeric chars).
 * Sentence 3 contains the crucial query target with BOTH an exact product code ("X9-Pro")
 * and an exact numeric specification ("34.8%") separated by ~52 characters — so a blind
 * fixed 55-char / 0-overlap chunker slices right between "星云芯片 X9-Pro" and "34.8%"!
 */
export const SAMPLE_KNOWLEDGE_CORPUS =
  '2024年年度硬件供应链备忘录第一部分说明了常规办公笔记本与边缘网关的标准采购流程，其中基础型号A100与A200系列主要面向日常行政办公使用，功耗控制保持在常规水平。' +
  '第二部分聚焦数据中心核心算力模块：旗舰级推理加速卡星云芯片 X9-Pro 在2024年第三季度完成架构升级并大规模量产，其峰值能效比相比上一代直接提升了 34.8%。' +
  '第三部分补充了售后质保条款与物流配送周期，标准三年质保覆盖全国三十余个核心城市备件库，紧急替换响应时间不超过二十四小时。' +
  '第四部分总结了下一财年的研发预算分配原则，优先保障编译器工具链与低功耗存储控制器的持续迭代。';

export const SAMPLE_RAG_QUERY = {
  text: '星云芯片 X9-Pro 2024年能效比提升了多少？',
  exactKeyword: 'X9-Pro',
  entityAnchor: '星云芯片 X9-Pro',
  numericFact: '34.8%',
  semanticKeywords: ['能效', '推理', '加速卡', '提升', '架构', '算力'],
  lexicalKeywords: ['X9-Pro', '星云芯片', '34.8%', '能效比', '提升'],
} as const;

function splitIntoSentences(text: string): string[] {
  const parts = text.match(/[^。！？；]+[。！？；]?/g);
  return parts ? parts.map((s) => s.trim()).filter((s) => s.length > 0) : [text];
}

export function chunkCorpusText(
  corpus: string,
  chunkSize: number,
  overlap: number,
  splitMode: ChunkSplitMode,
): Array<{ startChar: number; endChar: number; text: string }> {
  const safeSize = Math.max(30, Math.min(400, Math.round(chunkSize)));
  const safeOverlap = Math.max(0, Math.min(safeSize - 10, Math.round(overlap)));

  if (splitMode === 'fixed-char') {
    const step = Math.max(10, safeSize - safeOverlap);
    const chunks: Array<{ startChar: number; endChar: number; text: string }> = [];
    let start = 0;
    while (start < corpus.length) {
      const end = Math.min(corpus.length, start + safeSize);
      chunks.push({
        startChar: start,
        endChar: end,
        text: corpus.slice(start, end),
      });
      if (end >= corpus.length) break;
      start += step;
    }
    return chunks;
  }

  // Sentence-aware chunking: packs complete sentences up to safeSize, carrying trailing overlap sentence(s)
  const sentences = splitIntoSentences(corpus);
  const chunks: Array<{ startChar: number; endChar: number; text: string }> = [];
  let idx = 0;
  let cursorOffset = 0;

  while (idx < sentences.length) {
    let currentText = '';
    const startIdx = idx;
    const chunkStartOffset = cursorOffset;

    while (idx < sentences.length) {
      const nextSent = sentences[idx];
      if (currentText.length === 0 || currentText.length + nextSent.length <= safeSize) {
        currentText += nextSent;
        cursorOffset += nextSent.length;
        idx += 1;
      } else {
        break;
      }
    }

    chunks.push({
      startChar: chunkStartOffset,
      endChar: chunkStartOffset + currentText.length,
      text: currentText,
    });

    if (idx >= sentences.length) break;

    // Backtrack by at least 1 sentence if overlap > 0 and chunk had >= 2 sentences
    if (safeOverlap > 0 && idx - startIdx > 1) {
      const lastSentLen = sentences[idx - 1].length;
      if (lastSentLen <= safeOverlap + 35) {
        idx -= 1;
        cursorOffset -= lastSentLen;
      }
    }
  }

  return chunks;
}

function scoreChunkBm25(text: string): number {
  // Rewards exact product code ("X9-Pro") and exact lexical matches heavily (BM25 strength from Lewis et al. FEVER finding)
  let score = 0;
  if (text.includes(SAMPLE_RAG_QUERY.exactKeyword)) score += 0.55;
  if (text.includes('星云芯片')) score += 0.2;
  if (text.includes('34.8%')) score += 0.15;
  if (text.includes('能效比')) score += 0.08;
  if (text.includes('提升')) score += 0.05;
  // Normalize with gentle length penalty (BM25 b=0.75 intuition)
  const lenPenalty = 1 + 0.15 * Math.max(0, (text.length - 140) / 140);
  return Math.min(1, score / lenPenalty);
}

function scoreChunkSemantic(text: string): number {
  let hits = 0;
  for (const kw of SAMPLE_RAG_QUERY.semanticKeywords) {
    if (text.includes(kw)) hits += 1;
  }
  const base = hits / SAMPLE_RAG_QUERY.semanticKeywords.length;
  // Dense semantic models capture paraphrased concept density well, slightly penalized if fragment has noise
  const fragmentBoost = text.includes('数据中心') || text.includes('算力') ? 0.12 : 0;
  // Slightly down-weight if chunk is cluttered with unrelated boilerplate sections
  const clutterPenalty =
    (text.includes('行政办公') ? 0.08 : 0) + (text.includes('售后质保') ? 0.08 : 0);
  return Math.max(0, Math.min(1, base * 0.88 + fragmentBoost - clutterPenalty));
}

export function simulateRagRetrieval(
  input: RagSimulationInput,
  corpus: string = SAMPLE_KNOWLEDGE_CORPUS,
): RagSimulationResult {
  const safeTopK = Math.max(1, Math.min(8, Math.round(input.topK)));
  const alpha = Math.max(0, Math.min(1, input.hybridAlpha));

  const rawChunks = chunkCorpusText(corpus, input.chunkSize, input.overlap, input.splitMode);

  const chunks: RagChunk[] = rawChunks.map((rc, idx) => {
    const bm25Score = scoreChunkBm25(rc.text);
    const semanticScore = scoreChunkSemantic(rc.text);
    const hybridScore = (1 - alpha) * bm25Score + alpha * semanticScore;
    const containsEntityAnchor = rc.text.includes(SAMPLE_RAG_QUERY.entityAnchor);
    const containsNumericFact = rc.text.includes(SAMPLE_RAG_QUERY.numericFact);
    const isCompleteGoldEvidence = containsEntityAnchor && containsNumericFact;

    return {
      index: idx,
      startChar: rc.startChar,
      endChar: rc.endChar,
      text: rc.text,
      charLength: rc.text.length,
      bm25Score,
      semanticScore,
      hybridScore,
      containsEntityAnchor,
      containsNumericFact,
      isCompleteGoldEvidence,
    };
  });

  const ranked = [...chunks].sort((a, b) => b.hybridScore - a.hybridScore);
  const topKChunks = ranked.slice(0, safeTopK);

  const hasUnbrokenGoldChunkInIndex = chunks.some((c) => c.isCompleteGoldEvidence);
  const topKHasCompleteGold = topKChunks.some((c) => c.isCompleteGoldEvidence);
  const topKHasEntity = topKChunks.some((c) => c.containsEntityAnchor);
  const topKHasFact = topKChunks.some((c) => c.containsNumericFact);

  let recallAtK = 0;
  if (topKHasCompleteGold) {
    recallAtK = 1.0;
  } else if (topKHasEntity && topKHasFact) {
    // Both pieces retrieved in separate fragments, risky for generation
    recallAtK = 0.6;
  } else if (topKHasEntity || topKHasFact) {
    recallAtK = 0.35;
  }

  const relevantCountInTopK = topKChunks.filter(
    (c) => c.isCompleteGoldEvidence || (c.containsEntityAnchor && c.semanticScore > 0.3),
  ).length;
  const precisionAtK = topKChunks.length > 0 ? relevantCountInTopK / topKChunks.length : 0;

  return {
    input: {
      ...input,
      topK: safeTopK,
      hybridAlpha: alpha,
    },
    totalChunks: chunks.length,
    chunks,
    topKChunks,
    hasUnbrokenGoldChunkInIndex,
    recallAtK,
    precisionAtK,
    answerIntegritySolved: topKHasCompleteGold,
    splitFailureDetected: !hasUnbrokenGoldChunkInIndex,
  };
}

// ===== L07 Guided Discovery Challenge =====

export type L07RagInput = RagSimulationInput;

/**
 * Default dilemma:
 *  - Blind fixed-char `chunkSize: 55`, `overlap: 0` cuts `"星云芯片 X9-Pro ... 34.8%"` right in half!
 *  - Pure semantic (`hybridAlpha: 1.0`) & `topK: 1` misses exact product code `"X9-Pro"` or only grabs partial fragment!
 */
export const DEFAULT_L07_DILEMMA: L07RagInput = {
  chunkSize: 55,
  overlap: 0,
  splitMode: 'fixed-char',
  hybridAlpha: 1.0,
  topK: 1,
};

export interface L07Evaluation {
  result: RagSimulationResult;
  isSolved: boolean;
  checklist: ChallengeCheckItem[];
  progressLabel: string;
}

/**
 * L07 Challenge Goal:
 * Fix the RAG chunking & retrieval pipeline WITHOUT stuffing the entire document into one giant chunk:
 *  1. Keep granular chunking (`chunkSize <= 180` chars) so retrieval stays focused
 *  2. Use Hybrid search (`0.2 <= hybridAlpha <= 0.75`) combining BM25 exact code match + semantic meaning
 *  3. Keep `answerIntegritySolved === true` (complete unbroken evidence in Top-K) with `recallAtK === 1.0`
 *  4. Keep Top-K compact (`topK <= 3`) and `precisionAtK >= 0.33`
 */
export function evaluateL07RagChallenge(input: L07RagInput): L07Evaluation {
  const result = simulateRagRetrieval(input);

  const checklist: ChallengeCheckItem[] = [
    {
      label: `保持精细切片粒度（chunkSize ≤ 180 字，当前 ${input.chunkSize} 字，禁止整篇硬塞）`,
      met: input.chunkSize <= 180,
    },
    {
      label: `启用混合检索（Hybrid α ∈ [0.20, 0.75] 兼顾词法 X9-Pro 与语义，当前 α=${input.hybridAlpha.toFixed(2)}）`,
      met: input.hybridAlpha >= 0.2 && input.hybridAlpha <= 0.75,
    },
    {
      label: '完整证据无撕裂召回（单个 Top-K 切片同时包含“星云芯片 X9-Pro”与“34.8%”，Recall@K = 100%）',
      met: result.answerIntegritySolved && result.recallAtK === 1.0,
    },
    {
      label: `精简 Top-K ≤ 3 且上下文信噪比 Precision@K ≥ 33%（当前 K=${result.input.topK}, Prec=${(result.precisionAtK * 100).toFixed(0)}%）`,
      met: result.input.topK <= 3 && result.precisionAtK >= 0.33,
    },
  ];

  const isSolved = checklist.every((c) => c.met);
  const progressLabel = `Recall@K ${(result.recallAtK * 100).toFixed(0)}% ｜ 证据完整性：${result.answerIntegritySolved ? '完整' : '被切断/漏检'}`;

  return {
    result,
    isSolved,
    checklist,
    progressLabel,
  };
}
