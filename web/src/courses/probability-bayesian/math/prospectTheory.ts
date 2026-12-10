/**
 * Module 8 Math Engine: Prospect Theory (K&T 1979) & CPT Parameterized Curves (T&K 1992)
 *
 * Source Honesty & Methodological Boundary (Iron Law 2 / MISSING_SOURCES.md):
 * 1) INGESTED PRIMARY SOURCE — [Doc04-KT1979] Kahneman & Tversky (1979), "Prospect Theory:
 *    An Analysis of Decision under Risk", Econometrica 47(2), pp.263-291:
 *    - Empirical choice Problems 3, 3', 4, 4', 11, 12, 14, 14' (Certainty, Reflection, Isolation effects).
 *    - Qualitative axioms & hand-drawn Figures 3-4 for S-shaped value v(x) (concave gains, convex losses,
 *      steeper at losses) and probability weighting pi(p) (small-p overweighting, subcertainty, subproportionality).
 *    - Evaluation Equations (1)-(2) for at most two nonzero outcomes.
 *    - IMPORTANT: The 1979 paper does NOT specify closed-form power exponents or numerical lambda/gamma parameters.
 * 2) UNINGESTED EXTERNAL EVOLUTION — Tversky & Kahneman (1992), "Advances in Prospect Theory:
 *    Cumulative Representation of Uncertainty", J. Risk & Uncertainty 5(4), pp.297-323 (explicitly logged
 *    in `sources/probability-bayesian/MISSING_SOURCES.md`):
 *    - Closed-form power value function v(x) = x^alpha (x >= 0), -lambda*(-x)^beta (x < 0),
 *      median empirical parameters alpha = beta = 0.88, lambda = 2.25;
 *    - Inverse-S probability weighting w(p) = p^gamma / (p^gamma + (1-p)^gamma)^(1/gamma),
 *      median parameters gammaGain = 0.61, gammaLoss = 0.69.
 */

import type { ChallengeCheckItem } from '../../../shell/types';

export const CPT_SOURCE_BOUNDARY_NOTE =
  '定性 S 型公理与实验题 (Problems 3/3\'/4/14/14\') 源自已完整通读的 Kahneman & Tversky (1979) [Doc04-KT1979]；闭式幂函数与概率权重参数 (α=β=0.88, λ=2.25, γ+=0.61, γ-=0.69) 源自未入库的 Tversky & Kahneman (1992) CPT 论文（已登记于 MISSING_SOURCES.md）。';

export interface ProspectParams {
  /** Gain curvature exponent (T&K 1992 canonical: 0.88; rational linear: 1.0) */
  alpha: number;
  /** Loss curvature exponent (T&K 1992 canonical: 0.88; rational linear: 1.0) */
  beta: number;
  /** Loss aversion multiplier (T&K 1992 canonical: 2.25; neutral: 1.0) */
  lambda: number;
  /** Gain probability weighting curvature (T&K 1992 canonical: 0.61; linear: 1.0) */
  gammaGain: number;
  /** Loss probability weighting curvature (T&K 1992 canonical: 0.69; linear: 1.0) */
  gammaLoss: number;
}

/** T&K (1992) CPT canonical median estimates (uningested 1992 source; see MISSING_SOURCES.md). */
export const CANONICAL_CPT_PARAMS: ProspectParams = {
  alpha: 0.88,
  beta: 0.88,
  lambda: 2.25,
  gammaGain: 0.61,
  gammaLoss: 0.69,
};

/** Rational Expected Value baseline (linear value & linear probability weights). */
export const RATIONAL_EV_PARAMS: ProspectParams = {
  alpha: 1.0,
  beta: 1.0,
  lambda: 1.0,
  gammaGain: 1.0,
  gammaLoss: 1.0,
};

function validateProspectParams(params: ProspectParams): void {
  const { alpha, beta, lambda, gammaGain, gammaLoss } = params;
  if (!Number.isFinite(alpha) || alpha <= 0 || alpha > 2) {
    throw new RangeError('alpha must be in (0, 2]');
  }
  if (!Number.isFinite(beta) || beta <= 0 || beta > 2) {
    throw new RangeError('beta must be in (0, 2]');
  }
  if (!Number.isFinite(lambda) || lambda < 0.1 || lambda > 10) {
    throw new RangeError('lambda must be in [0.1, 10]');
  }
  if (!Number.isFinite(gammaGain) || gammaGain <= 0.28 || gammaGain > 2) {
    throw new RangeError('gammaGain must be in (0.28, 2]');
  }
  if (!Number.isFinite(gammaLoss) || gammaLoss <= 0.28 || gammaLoss > 2) {
    throw new RangeError('gammaLoss must be in (0.28, 2]');
  }
}

/**
 * S-shaped Prospect Value Function v(x) using T&K (1992) power parameterization:
 * v(x) = x^alpha for x >= 0; v(x) = -lambda * (-x)^beta for x < 0.
 * Satisfies K&T (1979) qualitative axioms [Doc04-KT1979, p.277-280]:
 * - v(0) = 0 (reference dependence)
 * - concave for gains (alpha < 1) & convex for losses (beta < 1)
 * - loss aversion |v(-x)| > v(x) when lambda > 1 and beta >= alpha.
 * Epistemic tag: [实证统计规律] (1992 parameterization) / [Doc04-KT1979] (qualitative S-shape)
 */
export function prospectValue(x: number, params: ProspectParams = CANONICAL_CPT_PARAMS): number {
  validateProspectParams(params);
  if (!Number.isFinite(x)) {
    throw new RangeError('x must be finite');
  }
  if (x === 0) return 0;
  if (x > 0) {
    return Math.pow(x, params.alpha);
  }
  return -params.lambda * Math.pow(-x, params.beta);
}

/**
 * Inverse-S Probability Weighting Function w(p) from T&K (1992) CPT:
 * w(p) = p^gamma / (p^gamma + (1 - p)^gamma)^(1 / gamma).
 * Captures K&T (1979) qualitative properties [Doc04-KT1979, p.280-284]:
 * w(0)=0, w(1)=1, overweighting of small p (w(p) > p), subcertainty (w(p)+w(1-p) < 1 for gamma < 1).
 */
export function probabilityWeight(p: number, gamma: number): number {
  if (!Number.isFinite(p) || p < 0 || p > 1) {
    throw new RangeError('p must be in [0, 1]');
  }
  if (!Number.isFinite(gamma) || gamma <= 0.28 || gamma > 2) {
    throw new RangeError('gamma must be in (0.28, 2]');
  }
  if (p === 0) return 0;
  if (p === 1) return 1;
  const pg = Math.pow(p, gamma);
  const qg = Math.pow(1 - p, gamma);
  return pg / Math.pow(pg + qg, 1 / gamma);
}

export interface BinaryProspect {
  /** Primary nonzero outcome x1 */
  x1: number;
  p1: number;
  /** Secondary outcome x2 (often 0, or smaller same-sign floor) */
  x2: number;
  p2: number;
  label?: string;
}

export interface ProspectEvaluation {
  expectedValue: number;
  /** Subjective Prospect value V(prospect) */
  prospectValue: number;
  /** Certainty equivalent under v^-1(V) (approximate money-equivalent value of prospect) */
  certaintyEquivalent: number;
  /** Rational Expected Utility E[ln(initialWealth + x)] */
  expectedLogUtility: number;
}

/**
 * Evaluates a binary prospect (x1, p1; x2, p2) with p1 + p2 = 1 (or <= 1 with residual 0).
 * Implements K&T (1979) Eq.(1) for mixed/zero-containing prospects and Eq.(2) segregation
 * when p1 + p2 === 1 and outcomes are strictly same-sign nonzero [Doc04-KT1979, p.276].
 */
export function evaluateBinaryProspect(
  prospect: BinaryProspect,
  params: ProspectParams = CANONICAL_CPT_PARAMS,
  initialWealth = 10000,
): ProspectEvaluation {
  validateProspectParams(params);
  const { x1, p1, x2, p2 } = prospect;
  if (p1 < 0 || p2 < 0 || p1 + p2 > 1 + 1e-9) {
    throw new RangeError('probabilities must be non-negative and sum to <= 1');
  }

  const expectedValue = x1 * p1 + x2 * p2;
  const p0 = Math.max(0, 1 - p1 - p2);

  // Determine whether strictly same-sign & certain (K&T 1979 Eq. 2 segregation)
  let pv: number;
  const eps = 1e-9;
  const bothPos = x1 > 0 && x2 > 0 && Math.abs(p1 + p2 - 1) < eps;
  const bothNeg = x1 < 0 && x2 < 0 && Math.abs(p1 + p2 - 1) < eps;

  if (bothPos) {
    // Segregate sure minimum y, risk excess (x - y) with prob of higher gain
    const [hi, pHi, lo] = x1 >= x2 ? [x1, p1, x2] : [x2, p2, x1];
    pv = prospectValue(lo, params) + probabilityWeight(pHi, params.gammaGain) * (prospectValue(hi, params) - prospectValue(lo, params));
  } else if (bothNeg) {
    // Segregate sure minimum loss (closest to 0), risk extra loss with prob of larger loss
    const [worse, pWorse, milder] = x1 <= x2 ? [x1, p1, x2] : [x2, p2, x1];
    pv = prospectValue(milder, params) + probabilityWeight(pWorse, params.gammaLoss) * (prospectValue(worse, params) - prospectValue(milder, params));
  } else {
    // Regular prospect Eq.(1): V = pi(p1)*v(x1) + pi(p2)*v(x2)
    const w1 = x1 >= 0 ? probabilityWeight(p1, params.gammaGain) : probabilityWeight(p1, params.gammaLoss);
    const w2 = x2 >= 0 ? probabilityWeight(p2, params.gammaGain) : probabilityWeight(p2, params.gammaLoss);
    pv = w1 * prospectValue(x1, params) + w2 * prospectValue(x2, params);
  }

  // Invert v(CE) = pv
  const certaintyEquivalent =
    pv >= 0
      ? Math.pow(pv, 1 / params.alpha)
      : -Math.pow(-pv / params.lambda, 1 / params.beta);

  const safeLog = (w: number) => Math.log(Math.max(1, w));
  const expectedLogUtility =
    p1 * safeLog(initialWealth + x1) +
    p2 * safeLog(initialWealth + x2) +
    p0 * safeLog(initialWealth);

  return {
    expectedValue,
    prospectValue: pv,
    certaintyEquivalent,
    expectedLogUtility,
  };
}

export interface ClassicKtChoiceResult {
  problemId: '3' | '3_prime' | '4' | '14' | '14_prime';
  domain: 'gain' | 'loss';
  probabilityRegime: 'high' | 'low';
  description: string;
  empiricalMajorityPct: number;
  riskyOption: BinaryProspect;
  sureOrSaferOption: BinaryProspect;
  riskyEval: ProspectEvaluation;
  saferEval: ProspectEvaluation;
  chosenByProspect: 'risky' | 'safer';
  chosenByEv: 'risky' | 'safer';
  attitudeByProspect: 'risk-averse' | 'risk-seeking' | 'neutral';
}

/**
 * Classic Kahneman & Tversky (1979) Fourfold Risk-Attitude Problems + Certainty Effect:
 * - Problem 3  (Table I, N=95, 80% empirical): +4000 (.80) vs +3000 (1.0) -> Gain / High-p -> Risk Averse
 * - Problem 3' (Table I, N=95, 92% empirical): -4000 (.80) vs -3000 (1.0) -> Loss / High-p -> Risk Seeking
 * - Problem 4  (Table I, N=95, 65% empirical): +4000 (.20) vs +3000 (.25) -> Allais reversal
 * - Problem 14 (p.281, N=72, 72% empirical):  +5000 (.001) vs +5 (1.0)    -> Gain / Low-p  -> Risk Seeking (Lottery)
 * - Problem 14'(p.281, N=72, 83% empirical):  -5000 (.001) vs -5 (1.0)    -> Loss / Low-p  -> Risk Averse (Insurance)
 * [Doc04-KT1979, pp.266-269, p.281]
 */
export const CLASSIC_KT1979_PROBLEMS: Array<{
  problemId: '3' | '3_prime' | '4' | '14' | '14_prime';
  domain: 'gain' | 'loss';
  probabilityRegime: 'high' | 'low';
  description: string;
  empiricalMajorityPct: number;
  riskyOption: BinaryProspect;
  sureOrSaferOption: BinaryProspect;
}> = [
  {
    problemId: '3',
    domain: 'gain',
    probabilityRegime: 'high',
    description: '高概率收益 (Problem 3)：80% 赢 ¥4,000 vs 确定赢 ¥3,000',
    empiricalMajorityPct: 80,
    riskyOption: { x1: 4000, p1: 0.8, x2: 0, p2: 0.2, label: '80% 赢 4000' },
    sureOrSaferOption: { x1: 3000, p1: 1.0, x2: 0, p2: 0, label: '确定赢 3000' },
  },
  {
    problemId: '3_prime',
    domain: 'loss',
    probabilityRegime: 'high',
    description: '高概率损失 (Problem 3\')：80% 亏 ¥4,000 vs 确定亏 ¥3,000',
    empiricalMajorityPct: 92,
    riskyOption: { x1: -4000, p1: 0.8, x2: 0, p2: 0.2, label: '80% 亏 4000' },
    sureOrSaferOption: { x1: -3000, p1: 1.0, x2: 0, p2: 0, label: '确定亏 3000' },
  },
  {
    problemId: '4',
    domain: 'gain',
    probabilityRegime: 'low',
    description: 'Allais 缩放效应 (Problem 4)：20% 赢 ¥4,000 vs 25% 赢 ¥3,000',
    empiricalMajorityPct: 65,
    riskyOption: { x1: 4000, p1: 0.2, x2: 0, p2: 0.8, label: '20% 赢 4000' },
    sureOrSaferOption: { x1: 3000, p1: 0.25, x2: 0, p2: 0.75, label: '25% 赢 3000' },
  },
  {
    problemId: '14',
    domain: 'gain',
    probabilityRegime: 'low',
    description: '极小概率收益/彩票 (Problem 14)：0.1% 赢 ¥5,000 vs 确定赢 ¥5',
    empiricalMajorityPct: 72,
    riskyOption: { x1: 5000, p1: 0.001, x2: 0, p2: 0.999, label: '0.1% 赢 5000' },
    sureOrSaferOption: { x1: 5, p1: 1.0, x2: 0, p2: 0, label: '确定赢 5' },
  },
  {
    problemId: '14_prime',
    domain: 'loss',
    probabilityRegime: 'low',
    description: '极小概率损失/保险 (Problem 14\')：0.1% 亏 ¥5,000 vs 确定亏 ¥5',
    empiricalMajorityPct: 83,
    riskyOption: { x1: -5000, p1: 0.001, x2: 0, p2: 0.999, label: '0.1% 亏 5000' },
    sureOrSaferOption: { x1: -5, p1: 1.0, x2: 0, p2: 0, label: '确定亏 5' },
  },
];

export interface FourfoldPatternAnalysis {
  problems: ClassicKtChoiceResult[];
  /** Problem 3: prefers sure +3000 over 80% +4000 */
  gainHighProbRiskAverse: boolean;
  /** Problem 3': prefers 80% -4000 over sure -3000 */
  lossHighProbRiskSeeking: boolean;
  /** Problem 14: prefers 0.1% +5000 over sure +5 */
  gainLowProbRiskSeeking: boolean;
  /** Problem 14': prefers sure -5 over 0.1% -5000 */
  lossLowProbRiskAverse: boolean;
  /** Problem 3 prefers safer AND Problem 4 flips to risky */
  allaisReversalObserved: boolean;
  /** All 4 quadrants match Prospect Theory fourfold pattern */
  isFourfoldActive: boolean;
  /** Problem 3 chooses higher-EV +4000(.80) AND Problem 3' chooses higher-EV -3000(1.0) */
  matchesEvRationality: boolean;
}

export function analyzeFourfoldPattern(
  params: ProspectParams = CANONICAL_CPT_PARAMS,
): FourfoldPatternAnalysis {
  validateProspectParams(params);

  const problems: ClassicKtChoiceResult[] = CLASSIC_KT1979_PROBLEMS.map((item) => {
    const riskyEval = evaluateBinaryProspect(item.riskyOption, params);
    const saferEval = evaluateBinaryProspect(item.sureOrSaferOption, params);

    const chosenByProspect: 'risky' | 'safer' =
      riskyEval.prospectValue > saferEval.prospectValue ? 'risky' : 'safer';
    const chosenByEv: 'risky' | 'safer' =
      riskyEval.expectedValue >= saferEval.expectedValue ? 'risky' : 'safer';

    let attitudeByProspect: 'risk-averse' | 'risk-seeking' | 'neutral' = 'neutral';
    if (Math.abs(riskyEval.prospectValue - saferEval.prospectValue) > 1e-6) {
      attitudeByProspect = chosenByProspect === 'safer' ? 'risk-averse' : 'risk-seeking';
    }

    return {
      ...item,
      riskyEval,
      saferEval,
      chosenByProspect,
      chosenByEv,
      attitudeByProspect,
    };
  });

  const p3 = problems.find((p) => p.problemId === '3')!;
  const p3p = problems.find((p) => p.problemId === '3_prime')!;
  const p4 = problems.find((p) => p.problemId === '4')!;
  const p14 = problems.find((p) => p.problemId === '14')!;
  const p14p = problems.find((p) => p.problemId === '14_prime')!;

  const gainHighProbRiskAverse = p3.chosenByProspect === 'safer';
  const lossHighProbRiskSeeking = p3p.chosenByProspect === 'risky';
  const gainLowProbRiskSeeking = p14.chosenByProspect === 'risky';
  const lossLowProbRiskAverse = p14p.chosenByProspect === 'safer';
  const allaisReversalObserved = p3.chosenByProspect === 'safer' && p4.chosenByProspect === 'risky';

  const isFourfoldActive =
    gainHighProbRiskAverse &&
    lossHighProbRiskSeeking &&
    gainLowProbRiskSeeking &&
    lossLowProbRiskAverse;

  // Under EV rationality, Problem 3 chooses risky (+3200 > +3000) and Problem 3' chooses safer (-3000 > -3200).
  const matchesEvRationality =
    p3.chosenByProspect === 'risky' && p3p.chosenByProspect === 'safer';

  return {
    problems,
    gainHighProbRiskAverse,
    lossHighProbRiskSeeking,
    gainLowProbRiskSeeking,
    lossLowProbRiskAverse,
    allaisReversalObserved,
    isFourfoldActive,
    matchesEvRationality,
  };
}

export interface ValueCurvePoint {
  x: number;
  prospectValue: number;
  linearValue: number;
}

export function generateValueCurve(
  params: ProspectParams = CANONICAL_CPT_PARAMS,
  maxAbsX = 1000,
  step = 50,
): ValueCurvePoint[] {
  validateProspectParams(params);
  const points: ValueCurvePoint[] = [];
  for (let x = -maxAbsX; x <= maxAbsX; x += step) {
    points.push({
      x,
      prospectValue: prospectValue(x, params),
      linearValue: x,
    });
  }
  return points;
}

export interface WeightingCurvePoint {
  p: number;
  wGain: number;
  wLoss: number;
  linear: number;
}

export function generateWeightingCurve(
  gammaGain = CANONICAL_CPT_PARAMS.gammaGain,
  gammaLoss = CANONICAL_CPT_PARAMS.gammaLoss,
  steps = 40,
): WeightingCurvePoint[] {
  const points: WeightingCurvePoint[] = [];
  for (let i = 0; i <= steps; i++) {
    const p = i / steps;
    points.push({
      p,
      wGain: probabilityWeight(p, gammaGain),
      wLoss: probabilityWeight(p, gammaLoss),
      linear: p,
    });
  }
  return points;
}

// ============================================================================
// L08 Challenge Evaluator (Two-Phase)
// ============================================================================

export interface L08ChallengeInput {
  params: ProspectParams;
  /** Explicit Phase-1 completion boolean tracked in UI state and reset by onResetChallenge */
  phase1FourfoldObserved: boolean;
}

export interface L08ChallengeEvaluation {
  challengeId: string;
  lessonId: string;
  isSolved: boolean;
  checklist: ChallengeCheckItem[];
  progressLabel: string;
  analysis: FourfoldPatternAnalysis;
}

export function evaluateL08Challenge(input: L08ChallengeInput): L08ChallengeEvaluation {
  const analysis = analyzeFourfoldPattern(input.params);
  const { lambda, gammaGain, gammaLoss } = input.params;

  const phase1ReadyNow =
    analysis.gainHighProbRiskAverse && analysis.lossHighProbRiskSeeking && analysis.isFourfoldActive;
  const phase1Done = input.phase1FourfoldObserved;

  const lossAversionNeutralized = Math.abs(lambda - 1.0) <= 0.1;
  const weightingNeutralized = gammaGain >= 0.95 && gammaLoss >= 0.95;
  const phase2EvRestored =
    lossAversionNeutralized && weightingNeutralized && analysis.matchesEvRationality;

  const isSolved = phase1Done && phase2EvRestored;

  return {
    challengeId: 'ch-08-trigger-fourfold-reversal',
    lessonId: 'lesson-08-prospect-theory',
    isSolved,
    checklist: [
      {
        label: '阶段 1：开启典型损失厌恶与概率扭曲，在收益/损失区触发“四重反射模式”并记录观测',
        met: phase1Done,
      },
      {
        label: '阶段 2：将损失厌恶 λ 调回 1.0 (±0.10) 且概率权重曲率 γ⁺/γ⁻ ≥ 0.95',
        met: lossAversionNeutralized && weightingNeutralized,
      },
      {
        label: '阶段 2：Problem 3 与 3\' 恢复为与期望值 (EV) 一致的选择（+4000×0.8 与确定 -3000）',
        met: analysis.matchesEvRationality,
      },
    ],
    progressLabel: `阶段1观测：${phase1Done ? '已完成' : phase1ReadyNow ? '当前已触发四重模式（待锁定）' : '未完成'} · λ=${lambda.toFixed(2)} · γ⁺=${gammaGain.toFixed(2)}`,
    analysis,
  };
}
