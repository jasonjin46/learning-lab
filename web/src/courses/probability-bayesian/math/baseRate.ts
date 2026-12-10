/**
 * Pure TypeScript mathematical engine for Lesson 01:
 * Base Rate Fallacy, Natural Frequencies, Screening PPV & T&K (1974) Priors.
 *
 * Grounded in:
 * - [Doc02-GrinsteadSnell, p.155-156] Example 4.17 (P(C)=0.001, sens=0.99, spec=0.95 -> PPV=0.0194)
 * - [Doc03-TK1974, p.1124-1125] Engineer/Lawyer 70/30 vs 30/70 base-rate neglect benchmark
 * - [Doc01-ThinkBayes2, Ch.1-2] Natural frequency tables & prior/likelihood decomposition
 */

import type { ChallengeCheckItem } from '../../../shell/types';

export interface ChallengeEvaluation {
  challengeId: string;
  lessonId: string;
  isSolved: boolean;
  checklist: ChallengeCheckItem[];
  progressLabel: string;
}

export interface ScreeningInput {
  /** True disease/condition prevalence in target population, in [0, 1] */
  prevalence: number;
  /** Test 1 sensitivity P(+ | Disease), in [0, 1] */
  sensitivity: number;
  /** Test 1 specificity P(- | Healthy), in [0, 1] */
  specificity: number;
  /** Population size for natural-frequency dot-matrix grid (default 10,000) */
  populationSize?: number;
  /** Whether an independent 2nd confirmatory test is run on Test-1 positives */
  confirmatoryTest?: boolean;
  /** Optional 2nd test sensitivity (defaults to `sensitivity`) */
  confirmatorySensitivity?: number;
  /** Optional 2nd test specificity (defaults to `specificity`) */
  confirmatorySpecificity?: number;
}

export interface ScreeningCounts {
  populationSize: number;
  sickTotal: number;
  healthyTotal: number;
  tp: number;
  fn: number;
  fp: number;
  tn: number;
}

export interface ScreeningAnalysis {
  /** Exact continuous Bayes PPV after Test 1 */
  singleTestPpv: number;
  /** Exact continuous Bayes NPV after Test 1 */
  singleTestNpv: number;
  /** Exact probability of testing positive on Test 1 */
  singleTestPositiveRate: number;
  /** Share of Test 1 positives that are false positives (1 - singleTestPpv) */
  singleTestFalsePositiveShare: number;
  /** Effective PPV (equals singleTestPpv if confirmatoryTest=false, else joint P(D | +1, +2)) */
  effectivePpv: number;
  /** Effective sensitivity (equals sensitivity if confirmatoryTest=false, else sens1 * sens2) */
  effectiveSensitivity: number;
  /** Effective false positive rate (equals 1-spec1, or (1-spec1)*(1-spec2) if confirmatory) */
  effectiveFalsePositiveRate: number;
  /** Exact natural-frequency integer counts for Test 1 (sum === populationSize) */
  singleCounts: ScreeningCounts;
  /** Exact natural-frequency integer counts after confirmatory workflow (sum === populationSize) */
  effectiveCounts: ScreeningCounts;
}

export type PopulationCellStatus = 'TP' | 'FP' | 'FN' | 'TN';

export interface PopulationGridCell {
  index: number;
  row: number;
  col: number;
  status: PopulationCellStatus;
}

export interface EngineerLawyerInput {
  /** Prior proportion of engineers (e.g. 0.70 or 0.30) */
  engineerBaseRate: number;
  /** Likelihood ratio P(description | Engineer) / P(description | Lawyer); 1.0 = uninformative */
  likelihoodRatio: number;
}

export interface EngineerLawyerResult {
  engineerBaseRate: number;
  lawyerBaseRate: number;
  likelihoodRatio: number;
  bayesianPosteriorEngineer: number;
  typicalHeuristicAnchor: number;
  baseRateErrorPp: number;
}

function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(1, value));
}

/**
 * Allocates non-negative integer counts summing strictly to `total`
 * using largest-remainder rounding to preserve conservation invariants.
 */
function allocateExactCounts(total: number, probs: [number, number, number, number]): [number, number, number, number] {
  const safeTotal = Math.max(0, Math.round(total));
  const sumP = probs[0] + probs[1] + probs[2] + probs[3];
  const norm = sumP > 0 ? probs.map((p) => (p / sumP) * safeTotal) : [0, 0, 0, safeTotal];

  const floors = norm.map((x) => Math.floor(x)) as [number, number, number, number];
  let remainder = safeTotal - (floors[0] + floors[1] + floors[2] + floors[3]);

  const order = norm
    .map((val, idx) => ({ idx, frac: val - floors[idx] }))
    .sort((a, b) => b.frac - a.frac);

  for (let i = 0; i < order.length && remainder > 0; i++) {
    floors[order[i].idx] += 1;
    remainder -= 1;
  }
  return floors;
}

/**
 * Exact Bayesian and natural-frequency screening calculator.
 */
export function computeScreeningBayes(input: ScreeningInput): ScreeningAnalysis {
  const prev = clamp01(input.prevalence);
  const sens1 = clamp01(input.sensitivity);
  const spec1 = clamp01(input.specificity);
  const fpr1 = 1 - spec1;
  const pop = Math.max(100, Math.round(input.populationSize ?? 10000));

  const pTp1 = prev * sens1;
  const pFn1 = prev * (1 - sens1);
  const pFp1 = (1 - prev) * fpr1;
  const pTn1 = (1 - prev) * spec1;

  const pPos1 = pTp1 + pFp1;
  const pNeg1 = pFn1 + pTn1;

  const singleTestPpv = pPos1 > 0 ? pTp1 / pPos1 : 0;
  const singleTestNpv = pNeg1 > 0 ? pTn1 / pNeg1 : 1;

  const [tp1, fp1, fn1, tn1] = allocateExactCounts(pop, [pTp1, pFp1, pFn1, pTn1]);
  const singleCounts: ScreeningCounts = {
    populationSize: pop,
    sickTotal: tp1 + fn1,
    healthyTotal: fp1 + tn1,
    tp: tp1,
    fn: fn1,
    fp: fp1,
    tn: tn1,
  };

  const useConfirmatory = Boolean(input.confirmatoryTest);
  const sens2 = clamp01(input.confirmatorySensitivity ?? sens1);
  const spec2 = clamp01(input.confirmatorySpecificity ?? spec1);
  const fpr2 = 1 - spec2;

  const effectiveSensitivity = useConfirmatory ? sens1 * sens2 : sens1;
  const effectiveFalsePositiveRate = useConfirmatory ? fpr1 * fpr2 : fpr1;

  const pTpEff = prev * effectiveSensitivity;
  const pFnEff = prev * (1 - effectiveSensitivity);
  const pFpEff = (1 - prev) * effectiveFalsePositiveRate;
  const pTnEff = (1 - prev) * (1 - effectiveFalsePositiveRate);

  const pPosEff = pTpEff + pFpEff;
  const effectivePpv = pPosEff > 0 ? pTpEff / pPosEff : 0;

  const [tpEff, fpEff, fnEff, tnEff] = allocateExactCounts(pop, [pTpEff, pFpEff, pFnEff, pTnEff]);
  const effectiveCounts: ScreeningCounts = {
    populationSize: pop,
    sickTotal: tpEff + fnEff,
    healthyTotal: fpEff + tnEff,
    tp: tpEff,
    fn: fnEff,
    fp: fpEff,
    tn: tnEff,
  };

  return {
    singleTestPpv,
    singleTestNpv,
    singleTestPositiveRate: pPos1,
    singleTestFalsePositiveShare: 1 - singleTestPpv,
    effectivePpv,
    effectiveSensitivity,
    effectiveFalsePositiveRate,
    singleCounts,
    effectiveCounts,
  };
}

/**
 * Generates an ordered 100x100 (or N-cell) dot-matrix grid for natural-frequency visualization.
 * Groups TP, FP, FN, TN cleanly so learners can visually compare TP vs FP area at a glance.
 */
export function generatePopulationGrid(
  counts: ScreeningCounts,
  cols = 100
): PopulationGridCell[] {
  const safeCols = Math.max(1, Math.round(cols));
  const total = counts.tp + counts.fp + counts.fn + counts.tn;
  const cells: PopulationGridCell[] = new Array(total);

  let cursor = 0;
  const pushBatch = (count: number, status: PopulationCellStatus) => {
    for (let i = 0; i < count; i++) {
      cells[cursor] = {
        index: cursor,
        row: Math.floor(cursor / safeCols),
        col: cursor % safeCols,
        status,
      };
      cursor += 1;
    }
  };

  pushBatch(counts.tp, 'TP');
  pushBatch(counts.fn, 'FN');
  pushBatch(counts.fp, 'FP');
  pushBatch(counts.tn, 'TN');

  return cells;
}

/**
 * Tversky & Kahneman (1974, p.1124-1125) Engineer vs Lawyer base-rate neglect benchmark.
 * With neutral/diagnostic-free sketch (LR = 1), Bayesian posterior strictly equals prior (0.70 or 0.30),
 * whereas empirical human medians collapsed to 0.50 in both conditions.
 */
export function computeEngineerLawyerPosterior(input: EngineerLawyerInput): EngineerLawyerResult {
  const engineerBaseRate = clamp01(input.engineerBaseRate);
  const lawyerBaseRate = 1 - engineerBaseRate;
  const lr = Math.max(0, Number.isFinite(input.likelihoodRatio) ? input.likelihoodRatio : 1);

  const priorOdds = lawyerBaseRate > 0 ? engineerBaseRate / lawyerBaseRate : Infinity;
  const postOdds = Number.isFinite(priorOdds) ? priorOdds * lr : Infinity;
  const bayesianPosteriorEngineer = Number.isFinite(postOdds) ? postOdds / (1 + postOdds) : 1;

  // T&K 1974 observed human median anchored to 0.50 under neutral sketch regardless of 70/30 vs 30/70
  const typicalHeuristicAnchor = 0.5;
  return {
    engineerBaseRate,
    lawyerBaseRate,
    likelihoodRatio: lr,
    bayesianPosteriorEngineer,
    typicalHeuristicAnchor,
    baseRateErrorPp: Math.abs(typicalHeuristicAnchor - bayesianPosteriorEngineer) * 100,
  };
}

/** Reference textbook preset: Grinstead & Snell Example 4.17 (PPV ≈ 0.0194) */
export const GRINSTEAD_EXAMPLE_4_17_INPUT: ScreeningInput = {
  prevalence: 0.001,
  sensitivity: 0.99,
  specificity: 0.95,
  populationSize: 10000,
  confirmatoryTest: false,
};

/** Default Lesson 01 Challenge initial state (isSolved === false) */
export const DEFAULT_L01_CHALLENGE_INPUT: ScreeningInput = {
  prevalence: 0.001,
  sensitivity: 0.99,
  specificity: 0.99,
  populationSize: 10000,
  confirmatoryTest: false,
};

export interface Lesson01ChallengeInput extends ScreeningInput {
  analysis?: ScreeningAnalysis;
}

/**
 * L01 Guided Discovery Challenge (`ch-01-push-ppv-above-80`):
 * Starting from 0.1% prevalence & 99% single-test accuracy (PPV ≈ 9.0%),
 * push PPV >= 80% without artificially inflating prevalence (> 0.5%) or sacrificing sensitivity (< 95%).
 */
export function evaluateLesson01Challenge(input: Lesson01ChallengeInput): ChallengeEvaluation {
  const analysis = input.analysis ?? computeScreeningBayes(input);
  const rareDiseaseKept = input.prevalence > 0 && input.prevalence <= 0.005 + 1e-12;
  const sensitivityKept = analysis.effectiveSensitivity >= 0.95 - 1e-9;
  const ppvTargetMet = analysis.effectivePpv >= 0.80 - 1e-9;

  return {
    challengeId: 'ch-01-push-ppv-above-80',
    lessonId: 'lesson-01-base-rate-fallacy',
    isSolved: rareDiseaseKept && sensitivityKept && ppvTargetMet,
    checklist: [
      { label: '保持罕见病前提（患病率 ≤ 0.5%，不通过调高患病率作弊）', met: rareDiseaseKept },
      { label: '保持高检出率（综合灵敏度 ≥ 95%，不漏检真患者）', met: sensitivityKept },
      { label: '阳性预测值 PPV ≥ 80%（通过提高特异度或开启独立复检）', met: ppvTargetMet },
    ],
    progressLabel: `PPV ${(analysis.effectivePpv * 100).toFixed(1)}%（目标 ≥ 80%）· 综合灵敏度 ${(analysis.effectiveSensitivity * 100).toFixed(1)}% · TP=${analysis.effectiveCounts.tp} / FP=${analysis.effectiveCounts.fp}`,
  };
}
