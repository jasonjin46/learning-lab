/**
 * Lesson 02 Math Engine: Embedding Space, Cosine Similarity, L2/MIPS Equivalence & Vector Arithmetic.
 *
 * Demonstrates:
 *  - High-dimensional (8D) semantic vector geometry & 2D PCA-like projection coordinates
 *  - Exact cosine similarity cos(θ) = (u · v) / (||u|| ||v||) vs raw dot product & L2 distance
 *  - Equivalence on L2-normalized vectors: ||u - v||^2 = 2 - 2 cos(θ)
 *  - Linear semantic analogy arithmetic (king - man + woman ≈ queen)
 *  - Boundary failures: unnormalized vector length bias, antonym high-similarity trap, & lexical mismatch
 */

import type { ChallengeCheckItem } from '../../../shell/types';

export interface SemanticWord {
  id: string;
  label: string;
  zhLabel: string;
  category: 'royalty' | 'gender' | 'tech' | 'antonym-trap';
  /** 8D semantic vector: [royalty, male, female, tech, positive, negative, concrete, abstract] */
  vector: readonly number[];
}

/**
 * Hand-crafted, mathematically consistent 8D semantic space where:
 *  - `king - man + woman` aligns tightly with `queen`
 *  - `love` and `hate` share strong emotion/context axes (illustrating the antonym high-cosine trap)
 *  - Raw unnormalized magnitudes vary intentionally so learners see why L2 normalization matters for MIPS vs Cosine.
 */
export const SEMANTIC_VOCABULARY: readonly SemanticWord[] = [
  { id: 'king', label: 'king', zhLabel: '国王', category: 'royalty', vector: [0.95, 0.90, -0.85, 0.05, 0.30, 0.00, 0.40, 0.50] },
  { id: 'queen', label: 'queen', zhLabel: '王后', category: 'royalty', vector: [0.95, -0.85, 0.90, 0.05, 0.35, 0.00, 0.40, 0.50] },
  { id: 'prince', label: 'prince', zhLabel: '王子', category: 'royalty', vector: [0.35, 0.55, -0.50, 0.05, 0.25, 0.00, 0.85, -0.35] },
  { id: 'princess', label: 'princess', zhLabel: '公主', category: 'royalty', vector: [0.35, -0.50, 0.55, 0.05, 0.28, 0.00, 0.85, -0.35] },
  { id: 'man', label: 'man', zhLabel: '男人', category: 'gender', vector: [0.05, 0.92, -0.88, 0.02, 0.10, 0.00, 0.70, 0.15] },
  { id: 'woman', label: 'woman', zhLabel: '女人', category: 'gender', vector: [0.05, -0.88, 0.92, 0.02, 0.15, 0.00, 0.70, 0.15] },
  { id: 'duke', label: 'duke', zhLabel: '公爵', category: 'royalty', vector: [0.68, 0.75, -0.70, 0.02, 0.20, 0.00, 0.42, 0.40] },
  { id: 'monarch', label: 'monarch', zhLabel: '君主', category: 'royalty', vector: [2.60, 0.10, 0.10, 0.00, 0.60, 0.00, 0.80, 1.30] }, // Intentionally larger norm for MIPS vs Cosine demo
  { id: 'transformer', label: 'transformer', zhLabel: 'Transformer', category: 'tech', vector: [0.00, 0.00, 0.00, 0.98, 0.40, 0.00, 0.20, 0.85] },
  { id: 'attention', label: 'attention', zhLabel: '注意力机制', category: 'tech', vector: [0.00, 0.00, 0.00, 0.92, 0.35, 0.00, 0.15, 0.88] },
  { id: 'love', label: 'love', zhLabel: '热爱', category: 'antonym-trap', vector: [0.10, 0.00, 0.00, 0.05, 0.90, 0.15, 0.20, 0.92] },
  { id: 'hate', label: 'hate', zhLabel: '憎恨', category: 'antonym-trap', vector: [0.10, 0.00, 0.00, 0.05, 0.55, 0.55, 0.20, 0.90] }, // High contextual overlap with 'love' -> high cosine despite opposite meaning!
];

export function dotProduct(a: readonly number[], b: readonly number[]): number {
  const len = Math.min(a.length, b.length);
  let sum = 0;
  for (let i = 0; i < len; i += 1) {
    sum += a[i] * b[i];
  }
  return sum;
}

export function vectorNorm(v: readonly number[]): number {
  return Math.sqrt(dotProduct(v, v));
}

export function normalizeVector(v: readonly number[]): number[] {
  const norm = vectorNorm(v);
  if (norm === 0) return v.map(() => 0);
  return v.map((x) => x / norm);
}

export function cosineSimilarity(a: readonly number[], b: readonly number[]): number {
  const na = vectorNorm(a);
  const nb = vectorNorm(b);
  if (na === 0 || nb === 0) return 0;
  const raw = dotProduct(a, b) / (na * nb);
  return Math.max(-1, Math.min(1, raw));
}

export function l2Distance(a: readonly number[], b: readonly number[]): number {
  const len = Math.min(a.length, b.length);
  let sq = 0;
  for (let i = 0; i < len; i += 1) {
    const d = a[i] - b[i];
    sq += d * d;
  }
  return Math.sqrt(sq);
}

export function addVectors(a: readonly number[], b: readonly number[]): number[] {
  return a.map((val, idx) => val + (b[idx] ?? 0));
}

export function subtractVectors(a: readonly number[], b: readonly number[]): number[] {
  return a.map((val, idx) => val - (b[idx] ?? 0));
}

export function scaleVector(v: readonly number[], scalar: number): number[] {
  return v.map((val) => val * scalar);
}

/**
 * Deterministic 2D projection of an 8D vector for interactive visualization:
 *  - X axis: Royalty / Abstractness vs Concrete Tech
 *  - Y axis: Female - Male gender axis (+ subtle tech separation)
 */
export function projectTo2D(v: readonly number[]): { x: number; y: number } {
  const royalty = v[0] ?? 0;
  const male = v[1] ?? 0;
  const female = v[2] ?? 0;
  const tech = v[3] ?? 0;
  const abstractness = v[7] ?? 0;

  return {
    x: Number((royalty * 0.9 + abstractness * 0.3 - tech * 0.85).toFixed(4)),
    y: Number(((female - male) * 0.55 + tech * 0.25).toFixed(4)),
  };
}

export interface AnalogyNeighbor {
  word: SemanticWord;
  cosineSimilarity: number;
  rawDotProduct: number;
  l2Distance: number;
  /** On normalized vectors: ||u - v||^2 should equal 2 - 2*cos(θ) */
  normalizedL2SquaredIdentityError: number;
  projected2D: { x: number; y: number };
}

export interface AnalogySearchResult {
  baseWordId: string;
  subtractWordId: string;
  addWordId: string;
  addScale: number;
  useL2Normalization: boolean;
  metric: 'cosine' | 'dot';
  targetVector: number[];
  target2D: { x: number; y: number };
  rankedNeighbors: AnalogyNeighbor[];
  topHitId: string;
  topHitScore: number;
  queenRank: number;
  queenMarginOverSecond: number;
  loveHateCosine: number;
}

export function runVectorAnalogy(params: {
  baseWordId: string;
  subtractWordId: string;
  addWordId: string;
  /** Weight on (addWord - subtractWord), 1.0 = canonical full analogy */
  addScale?: number;
  /** Whether operand vectors are L2-normalized before arithmetic & scoring */
  useL2Normalization?: boolean;
  /** Similarity metric: 'cosine' (angle) vs 'dot' (MIPS; biased by magnitude if unnormalized) */
  metric?: 'cosine' | 'dot';
  excludeInputs?: boolean;
}): AnalogySearchResult {
  const findWord = (id: string) =>
    SEMANTIC_VOCABULARY.find((w) => w.id === id) ?? SEMANTIC_VOCABULARY[0];

  const baseW = findWord(params.baseWordId);
  const subW = findWord(params.subtractWordId);
  const addW = findWord(params.addWordId);
  const addScale = params.addScale ?? 1.0;
  const useL2 = params.useL2Normalization ?? true;
  const metric = params.metric ?? 'cosine';
  const excludeInputs = params.excludeInputs ?? true;

  const prep = (v: readonly number[]) => (useL2 ? normalizeVector(v) : [...v]);
  const vBase = prep(baseW.vector);
  const vSub = prep(subW.vector);
  const vAdd = prep(addW.vector);

  const delta = scaleVector(subtractVectors(vAdd, vSub), addScale);
  const rawTarget = addVectors(vBase, delta);
  const targetVector = useL2 ? normalizeVector(rawTarget) : rawTarget;

  const excluded = new Set(excludeInputs ? [baseW.id, subW.id, addW.id] : []);

  const candidates = SEMANTIC_VOCABULARY.filter((w) => !excluded.has(w.id)).map((w) => {
    const wVec = prep(w.vector);
    const cos = cosineSimilarity(targetVector, wVec);
    const dot = dotProduct(targetVector, wVec);
    const dist = l2Distance(targetVector, wVec);
    const normT = normalizeVector(targetVector);
    const normW = normalizeVector(wVec);
    const normL2Sq = Math.pow(l2Distance(normT, normW), 2);
    const identityError = Math.abs(normL2Sq - (2 - 2 * cos));

    return {
      word: w,
      cosineSimilarity: cos,
      rawDotProduct: dot,
      l2Distance: dist,
      normalizedL2SquaredIdentityError: identityError,
      projected2D: projectTo2D(wVec),
    };
  });

  candidates.sort((a, b) => {
    const sa = metric === 'cosine' ? a.cosineSimilarity : a.rawDotProduct;
    const sb = metric === 'cosine' ? b.cosineSimilarity : b.rawDotProduct;
    return sb - sa;
  });

  const queenIdx = candidates.findIndex((c) => c.word.id === 'queen');
  const topHit = candidates[0];
  const secondHit = candidates[1];
  const scoreOf = (c: AnalogyNeighbor) =>
    metric === 'cosine' ? c.cosineSimilarity : c.rawDotProduct;

  const queenItem = candidates[queenIdx];
  const nextNonQueen = candidates.find((c) => c.word.id !== 'queen');
  const queenMarginOverSecond =
    queenItem && nextNonQueen ? scoreOf(queenItem) - scoreOf(nextNonQueen) : 0;

  const loveVec = findWord('love').vector;
  const hateVec = findWord('hate').vector;

  return {
    baseWordId: baseW.id,
    subtractWordId: subW.id,
    addWordId: addW.id,
    addScale,
    useL2Normalization: useL2,
    metric,
    targetVector,
    target2D: projectTo2D(targetVector),
    rankedNeighbors: candidates,
    topHitId: topHit?.word.id ?? '',
    topHitScore: topHit ? scoreOf(topHit) : 0,
    queenRank: queenIdx >= 0 ? queenIdx + 1 : candidates.length,
    queenMarginOverSecond: secondHit ? queenMarginOverSecond : 0,
    loveHateCosine: cosineSimilarity(loveVec, hateVec),
  };
}

// ===== L02 Guided Discovery Challenge =====

export interface L02EmbeddingInput {
  baseWordId: string;
  subtractWordId: string;
  addWordId: string;
  addScale: number;
  useL2Normalization: boolean;
  metric: 'cosine' | 'dot';
}

/**
 * Default dilemma:
 *  - Unnormalized raw dot-product MIPS causes high-norm `monarch` (norm ~2.08) to hijack Rank #1
 *  - Plus `addScale = 0.25` keeps vector near `king` / `prince` instead of crossing to `queen`!
 */
export const DEFAULT_L02_DILEMMA: L02EmbeddingInput = {
  baseWordId: 'king',
  subtractWordId: 'man',
  addWordId: 'woman',
  addScale: 0.25,
  useL2Normalization: false,
  metric: 'dot',
};

export interface L02Evaluation {
  result: AnalogySearchResult;
  isSolved: boolean;
  checklist: ChallengeCheckItem[];
  progressLabel: string;
}

export function evaluateL02EmbeddingChallenge(input: L02EmbeddingInput): L02Evaluation {
  const result = runVectorAnalogy({
    ...input,
    excludeInputs: true,
  });

  const validAnalogyFormula =
    input.baseWordId === 'king' && input.subtractWordId === 'man' && input.addWordId === 'woman';
  const queenEntry = result.rankedNeighbors.find((n) => n.word.id === 'queen');
  const queenCos = queenEntry?.cosineSimilarity ?? 0;

  const checklist: ChallengeCheckItem[] = [
    {
      label: '构造正确类比表达式（king − man + woman）',
      met: validAnalogyFormula,
    },
    {
      label: '开启 L2 向量单位化（消除模长偏差，使内积等价余弦）',
      met: input.useL2Normalization,
    },
    {
      label: `最近邻第 1 名命中 queen（当前第 ${result.queenRank} 名，Top1=${result.topHitId}）`,
      met: result.topHitId === 'queen' && result.queenRank === 1,
    },
    {
      label: `queen 余弦相似度 ≥ 0.95 且领先第 2 名 ≥ 0.10（当前 ${queenCos.toFixed(3)}，优势 ${result.queenMarginOverSecond.toFixed(3)}）`,
      met: queenCos >= 0.95 && result.queenMarginOverSecond >= 0.10,
    },
  ];

  const isSolved = checklist.every((c) => c.met);
  const progressLabel = `Top1=${result.topHitId} ｜ queen 排名 #${result.queenRank}（cos=${queenCos.toFixed(3)}）`;

  return {
    result,
    isSolved,
    checklist,
    progressLabel,
  };
}
