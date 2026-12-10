/**
 * Lesson 01 Math Engine: Deterministic BPE Tokenizer, Subword Blindness & Multilingual Billing.
 *
 * Implements a real deterministic Byte-Pair Encoding (BPE) merge-table engine operating on
 * UTF-8 bytes / characters / subwords, demonstrating:
 *  - Why `"strawberry"` splits into subwords (`["str", "aw", "berry"]`), hiding internal `'r'` counts
 *  - Why English vs Chinese token multipliers diverge under byte/subword BPE vocabularies
 *  - How merge vocabulary depth (`mergeSteps`: 0 = char/UTF-8 byte level -> full BPE) trades off
 *    sequence length (API cost & context window consumption) vs character-level visibility.
 */

import type { ChallengeCheckItem } from '../../../shell/types';

export type TokenizerMode = 'byte-bpe' | 'char-split';

export interface BpeMergeRule {
  id: number;
  pair: [string, string];
  merged: string;
  note: string;
}

export interface BpeTokenDetail {
  index: number;
  text: string;
  tokenId: number;
  utf8Bytes: number;
  isMultiCharSubword: boolean;
  rCountInside: number;
}

export interface BpeTokenizationResult {
  inputText: string;
  mode: TokenizerMode;
  mergeStepsApplied: number;
  maxMergeSteps: number;
  tokens: BpeTokenDetail[];
  tokenCount: number;
  charCount: number;
  wordCount: number;
  utf8ByteCount: number;
  tokensPerWord: number;
  charsPerToken: number;
  estimatedCostUsdPer1MCalls: number;
  strawberryAnalysis: {
    hasStrawberry: boolean;
    actualRCount: number;
    atomicSubwordCount: number;
    rHiddenInsideMergedTokens: boolean;
    visibleStandaloneRs: number;
  };
}

export interface BilingualCostComparison {
  englishText: string;
  chineseText: string;
  englishResult: BpeTokenizationResult;
  chineseResult: BpeTokenizationResult;
  tokenRatioZhToEn: number;
  costMultiplierZhToEn: number;
  /** Kaplan et al. (2020) WebText2 reference: ~1.4 tokens/word, ~4.3 chars/token */
  kaplanReferenceTokensPerWord: number;
  kaplanReferenceCharsPerToken: number;
}

/**
 * Deterministic BPE merge table ordered by frequency/priority.
 * Designed so partial merge steps illustrate progressive subword formation
 * on English words (including "strawberry"), punctuation, and common UTF-8 patterns.
 */
export const DETERMINISTIC_BPE_MERGES: readonly BpeMergeRule[] = [
  { id: 1, pair: ['i', 'n'], merged: 'in', note: '高频英文前缀/词根 in' },
  { id: 2, pair: ['t', 'h'], merged: 'th', note: '高频辅音组合 th' },
  { id: 3, pair: ['s', 't'], merged: 'st', note: '高频辅音簇 st' },
  { id: 4, pair: ['a', 'w'], merged: 'aw', note: '合并 a + w -> aw（尚未吞掉 r）' },
  { id: 5, pair: ['e', 'r'], merged: 'er', note: '高频英文后缀 er（开始吞掉第 2 个 r！）' },
  { id: 6, pair: ['st', 'r'], merged: 'str', note: '合并 st + r -> str（吞掉第 1 个 r！）' },
  { id: 7, pair: ['b', 'er'], merged: 'ber', note: '合并 b + er -> ber' },
  { id: 8, pair: ['r', 'y'], merged: 'ry', note: '合并 r + y -> ry（吞掉第 3 个 r！）' },
  { id: 9, pair: ['ber', 'ry'], merged: 'berry', note: '合并 ber + ry -> berry（两个 r 被锁进完整词根）' },
  { id: 10, pair: ['th', 'e'], merged: 'the', note: '高频冠词 the' },
  { id: 11, pair: ['in', 'g'], merged: 'ing', note: '高频进行时后缀 ing' },
  { id: 12, pair: ['t', 'o'], merged: 'to', note: '高频介词 to' },
  { id: 13, pair: ['a', 'n'], merged: 'an', note: '高频组合 an' },
  { id: 14, pair: ['an', 'd'], merged: 'and', note: '高频连词 and' },
  { id: 15, pair: ['o', 'f'], merged: 'of', note: '高频介词 of' },
  { id: 16, pair: ['i', 's'], merged: 'is', note: '高频系动词 is' },
  { id: 17, pair: ['r', 'e'], merged: 're', note: '高频前缀 re' },
  { id: 18, pair: ['o', 'n'], merged: 'on', note: '高频组合 on' },
  { id: 19, pair: ['a', 't'], merged: 'at', note: '高频介词 at' },
  { id: 20, pair: ['l', 'y'], merged: 'ly', note: '高频副词后缀 ly' },
  { id: 21, pair: ['e', 'd'], merged: 'ed', note: '高频过去式后缀 ed' },
  { id: 22, pair: ['t', 'i'], merged: 'ti', note: '词根片段 ti' },
  { id: 23, pair: ['ti', 'on'], merged: 'tion', note: '高频名词后缀 tion' },
];

export const MAX_BPE_MERGE_STEPS = DETERMINISTIC_BPE_MERGES.length;

/**
 * Deterministic vocabulary ID hash for stable display (pure arithmetic, no randomness).
 */
function deterministicTokenId(token: string): number {
  let hash = 2166136261;
  for (let i = 0; i < token.length; i += 1) {
    hash ^= token.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (Math.abs(hash) % 49900) + 100;
}

/**
 * Count UTF-8 bytes of a string without relying on Node-only Buffer or DOM globals.
 */
export function countUtf8Bytes(text: string): number {
  const encoder = new TextEncoder();
  return encoder.encode(text).length;
}

/**
 * Split a segment into initial atomic units:
 * - ASCII characters remain single characters
 * - Non-ASCII characters (e.g. CJK) are represented at UTF-8 byte granularity when
 *   `byteLevelCjk` is enabled and `mergeSteps` is low, then progressively merge into whole CJK
 *   characters once `mergeSteps >= cjkMergeThreshold` (simulating English-centric vs multilingual BPE).
 */
function initializeWordUnits(
  segment: string,
  mode: TokenizerMode,
  mergeSteps: number,
  cjkByteExpansion: boolean,
): string[] {
  const units: string[] = [];
  const encoder = new TextEncoder();

  for (const ch of segment) {
    const code = ch.codePointAt(0) ?? 0;
    if (mode === 'char-split') {
      units.push(ch);
      continue;
    }
    if (code > 127 && cjkByteExpansion) {
      const byteLen = encoder.encode(ch).length;
      // Under early/English-centric BPE vocabularies (< 18 merge steps), CJK chars fragment into UTF-8 bytes
      if (mergeSteps < 18) {
        for (let b = 0; b < byteLen; b += 1) {
          units.push(b === 0 ? `${ch}[B0]` : `[B${b}]`);
        }
      } else if (mergeSteps < 22) {
        // Partially merged: 2 sub-byte tokens for 3-byte UTF-8 CJK characters
        if (byteLen >= 3) {
          units.push(`${ch}[B0-1]`, `[B2]`);
        } else {
          units.push(ch);
        }
      } else {
        units.push(ch);
      }
    } else {
      units.push(ch);
    }
  }
  return units;
}

function applyBpeMergesToUnits(initialUnits: string[], mergeSteps: number): string[] {
  let seq = [...initialUnits];
  const activeRules = DETERMINISTIC_BPE_MERGES.slice(0, Math.max(0, mergeSteps));

  for (const rule of activeRules) {
    if (seq.length < 2) break;
    const nextSeq: string[] = [];
    let i = 0;
    while (i < seq.length) {
      if (i + 1 < seq.length && seq[i] === rule.pair[0] && seq[i + 1] === rule.pair[1]) {
        nextSeq.push(rule.merged);
        i += 2;
      } else {
        nextSeq.push(seq[i]);
        i += 1;
      }
    }
    seq = nextSeq;
  }
  return seq;
}

export interface TokenizeOptions {
  mode?: TokenizerMode;
  /** Number of BPE merge rules to apply (0 = character/byte level, MAX = full BPE) */
  mergeSteps?: number;
  /** Whether CJK characters split into UTF-8 sub-bytes at low merge counts (models English-centric BPE) */
  cjkByteExpansion?: boolean;
  /** API price in USD per 1M input tokens (default $2.50 / 1M tokens) */
  pricePer1MTokensUsd?: number;
}

export function tokenizeBpe(text: string, options: TokenizeOptions = {}): BpeTokenizationResult {
  const mode: TokenizerMode = options.mode ?? 'byte-bpe';
  const mergeSteps = Math.max(0, Math.min(MAX_BPE_MERGE_STEPS, Math.round(options.mergeSteps ?? MAX_BPE_MERGE_STEPS)));
  const cjkByteExpansion = options.cjkByteExpansion ?? true;
  const pricePer1M = Math.max(0, options.pricePer1MTokensUsd ?? 2.5);

  const rawTokens: string[] = [];
  // Split into whitespace-preserving segments so spaces stay clean
  const segments = text.match(/\S+|\s+/g) ?? [];

  for (const seg of segments) {
    if (/^\s+$/.test(seg)) {
      // Collapse or emit each whitespace unit
      for (const ws of seg) {
        rawTokens.push(ws === ' ' ? 'Ġ' : ws);
      }
      continue;
    }
    // Lowercase lookup for English BPE merge match while preserving punctuation splits
    const subParts = seg.match(/[A-Za-z]+|[^A-Za-z]+/g) ?? [seg];
    for (const part of subParts) {
      if (/^[A-Za-z]+$/.test(part)) {
        const lowerUnits = initializeWordUnits(part.toLowerCase(), mode, mergeSteps, cjkByteExpansion);
        const merged = mode === 'char-split' ? lowerUnits : applyBpeMergesToUnits(lowerUnits, mergeSteps);
        rawTokens.push(...merged);
      } else {
        const units = initializeWordUnits(part, mode, mergeSteps, cjkByteExpansion);
        rawTokens.push(...units);
      }
    }
  }

  const tokens: BpeTokenDetail[] = rawTokens.map((tok, idx) => {
    const cleanText = tok === 'Ġ' ? ' ' : tok;
    const rCount = (cleanText.match(/r/gi) ?? []).length;
    return {
      index: idx,
      text: tok,
      tokenId: deterministicTokenId(tok),
      utf8Bytes: countUtf8Bytes(cleanText),
      isMultiCharSubword: tok.length > 1 && !tok.includes('[B') && tok !== 'Ġ',
      rCountInside: rCount,
    };
  });

  const charCount = [...text].length;
  const wordCount = Math.max(1, (text.trim().match(/\S+/g) ?? []).length);
  const tokenCount = tokens.length;
  const utf8ByteCount = countUtf8Bytes(text);
  const tokensPerWord = text.trim().length === 0 ? 0 : tokenCount / wordCount;
  const charsPerToken = tokenCount === 0 ? 0 : charCount / tokenCount;
  // Cost for 1,000,000 requests of this prompt length
  const estimatedCostUsdPer1MCalls = tokenCount * pricePer1M;

  const hasStrawberry = /strawberry/i.test(text);
  const actualRCount = (text.match(/r/gi) ?? []).length;
  const visibleStandaloneRs = tokens.filter((t) => t.text.toLowerCase() === 'r').length;
  const rHiddenInsideMergedTokens = tokens.some(
    (t) => t.isMultiCharSubword && t.rCountInside > 0,
  );

  return {
    inputText: text,
    mode,
    mergeStepsApplied: mode === 'char-split' ? 0 : mergeSteps,
    maxMergeSteps: MAX_BPE_MERGE_STEPS,
    tokens,
    tokenCount,
    charCount,
    wordCount,
    utf8ByteCount,
    tokensPerWord,
    charsPerToken,
    estimatedCostUsdPer1MCalls,
    strawberryAnalysis: {
      hasStrawberry,
      actualRCount,
      atomicSubwordCount: tokens.filter((t) => t.rCountInside > 0).length,
      rHiddenInsideMergedTokens,
      visibleStandaloneRs,
    },
  };
}

export function compareBilingualTokenCost(
  englishText: string,
  chineseText: string,
  options: TokenizeOptions = {},
): BilingualCostComparison {
  const englishResult = tokenizeBpe(englishText, options);
  const chineseResult = tokenizeBpe(chineseText, options);
  const tokenRatioZhToEn =
    englishResult.tokenCount > 0 ? chineseResult.tokenCount / englishResult.tokenCount : 0;

  return {
    englishText,
    chineseText,
    englishResult,
    chineseResult,
    tokenRatioZhToEn,
    costMultiplierZhToEn: tokenRatioZhToEn,
    kaplanReferenceTokensPerWord: 1.4,
    kaplanReferenceCharsPerToken: 4.3,
  };
}

// ===== L01 Guided Discovery Challenge =====

export interface L01BpeInput {
  text: string;
  mode: TokenizerMode;
  mergeSteps: number;
  cjkByteExpansion: boolean;
  /** Target bilingual Chinese comparison prompt */
  chineseSample: string;
}

export const DEFAULT_L01_DILEMMA: L01BpeInput = {
  text: 'Count r in strawberry',
  mode: 'byte-bpe',
  mergeSteps: 10, // Merges strawberry -> ["str", "aw", "berry"], hiding all 3 'r's inside subwords, and fragments CJK into 3 UTF-8 bytes/char!
  cjkByteExpansion: true,
  chineseSample: '大语言模型为什么数不清草莓里的字母',
};

export interface L01Evaluation {
  englishResult: BpeTokenizationResult;
  comparison: BilingualCostComparison;
  isSolved: boolean;
  checklist: ChallengeCheckItem[];
  progressLabel: string;
}

/**
 * L01 Challenge Goal:
 * Solve the dual tokenization dilemma:
 *  1. Inspect/expose all 3 standalone `'r'` characters in `"strawberry"` OR use char-split mode
 *     WAIT — if you simply set `mergeSteps = 0`, Chinese characters blow up into 3x UTF-8 bytes!
 *     Wait: let's look closely at the two levers:
 *     - In `char-split` mode (character-level tokenization without UTF-8 byte fragmentation) OR
 *       when `cjkByteExpansion === false` (multilingual CJK vocab) + `mergeSteps <= 4` (before `st+r -> str` and `b+er -> ber` swallow `'r'`),
 *       EVERY `'r'` in `strawberry` stays visible as a standalone `'r'` token (visibleStandaloneRs === 3)
 *       AND Chinese token multiplier stays <= 1.25 tokens/char (no 3x byte-BPE inflation)!
 */
export function evaluateL01BpeChallenge(input: L01BpeInput): L01Evaluation {
  const englishResult = tokenizeBpe(input.text, {
    mode: input.mode,
    mergeSteps: input.mergeSteps,
    cjkByteExpansion: input.cjkByteExpansion,
  });
  const comparison = compareBilingualTokenCost(input.text, input.chineseSample, {
    mode: input.mode,
    mergeSteps: input.mergeSteps,
    cjkByteExpansion: input.cjkByteExpansion,
  });

  const zhCharLen = Math.max(1, [...input.chineseSample.replace(/\s+/g, '')].length);
  const zhTokensPerChar = comparison.chineseResult.tokenCount / zhCharLen;

  const hasStrawberry = englishResult.strawberryAnalysis.hasStrawberry;
  const allThreeRsExposed =
    englishResult.strawberryAnalysis.actualRCount >= 3 &&
    englishResult.strawberryAnalysis.visibleStandaloneRs >= 3 &&
    !englishResult.strawberryAnalysis.rHiddenInsideMergedTokens;
  const cjkNotInflated = zhTokensPerChar <= 1.25;
  const reasonableEnglishCompactness = englishResult.tokenCount <= 28;

  const checklist: ChallengeCheckItem[] = [
    {
      label: '测试词包含 strawberry（3 个字母 r）',
      met: hasStrawberry,
    },
    {
      label: `所有 'r' 均未被子词吞并（当前独立可见 ${englishResult.strawberryAnalysis.visibleStandaloneRs}/3 个）`,
      met: allThreeRsExposed,
    },
    {
      label: `消除中文 UTF-8 字节膨胀（当前 ${zhTokensPerChar.toFixed(2)} tokens/字，目标 ≤ 1.25）`,
      met: cjkNotInflated,
    },
    {
      label: `控制英文总序列长度 ≤ 28 tokens（当前 ${englishResult.tokenCount} tokens）`,
      met: reasonableEnglishCompactness,
    },
  ];

  const isSolved = checklist.every((c) => c.met);
  const progressLabel = `可见 'r'：${englishResult.strawberryAnalysis.visibleStandaloneRs}/3 ｜ 中文膨胀率：${zhTokensPerChar.toFixed(2)} tok/字`;

  return {
    englishResult,
    comparison,
    isSolved,
    checklist,
    progressLabel,
  };
}
