/**
 * Pure TypeScript mathematical engine for Lesson 02:
 * Sequential Bayesian Updating (Discrete Odds / Log-Odds & Beta-Binomial Conjugate).
 *
 * Grounded in:
 * - [Doc01-ThinkBayes2, Ch.2, Ch.4, Ch.6] Bayes Table, Odds form, Swamping Priors
 * - [Doc02-GrinsteadSnell, p.153-154, p.176-179] Bayes Formula & Beta-Binomial Conjugate
 */

import type { ChallengeCheckItem } from '../../../shell/types';

export interface ChallengeEvaluation {
  challengeId: string;
  lessonId: string;
  isSolved: boolean;
  checklist: ChallengeCheckItem[];
  progressLabel: string;
}

export interface EvidenceStepInput {
  id?: string;
  label?: string;
  /** Direct likelihood ratio P(E | H1) / P(E | H0), in [1.0, 10.0] for positive evidence (or > 0) */
  likelihoodRatio?: number;
  /** Optional explicit likelihood under H1; used with likelihoodH0 if likelihoodRatio not given */
  likelihoodH1?: number;
  /** Optional explicit likelihood under H0 */
  likelihoodH0?: number;
}

export interface SequentialBayesStep {
  stepIndex: number;
  label: string;
  priorH1: number;
  posteriorH1: number;
  posteriorH0: number;
  stepBayesFactor: number;
  cumulativeBayesFactor: number;
  logOddsBefore: number;
  logOddsAfter: number;
  decibansAdded: number;
}

export interface SequentialBayesInput {
  /** Prior probability P(H1) in (0, 1) */
  prior: number;
  observations: EvidenceStepInput[];
}

export interface SequentialBayesResult {
  initialPrior: number;
  finalPosteriorH1: number;
  finalPosteriorH0: number;
  cumulativeBayesFactor: number;
  initialLogOdds: number;
  finalLogOdds: number;
  steps: SequentialBayesStep[];
  /** Posterior trajectory including step 0 (prior) */
  posteriorHistory: number[];
}

export interface BetaBinomialInput {
  alphaPrior: number;
  betaPrior: number;
  /** Sequence of Bernoulli outcomes: true/1 = success, false/0 = failure */
  outcomes: Array<boolean | 0 | 1>;
  gridPoints?: number;
}

export interface BetaGridPoint {
  x: number;
  priorDensity: number;
  posteriorDensity: number;
}

export interface BetaBinomialStep {
  stepIndex: number;
  success: boolean;
  alpha: number;
  beta: number;
  posteriorMean: number;
  posteriorStd: number;
}

export interface BetaBinomialResult {
  alphaPrior: number;
  betaPrior: number;
  alphaPosterior: number;
  betaPosterior: number;
  trials: number;
  successes: number;
  failures: number;
  priorMean: number;
  posteriorMean: number;
  posteriorMode: number | null;
  posteriorStd: number;
  /** Equal-tailed 90% credible interval [q05, q95] computed via exact grid CDF */
  credibleInterval90: [number, number];
  grid: BetaGridPoint[];
  stepHistory: BetaBinomialStep[];
}

export const MIN_EVIDENCE_LR = 1.0;
export const MAX_EVIDENCE_LR = 10.0;

function clampOpen01(p: number): number {
  if (!Number.isFinite(p)) return 0.5;
  return Math.max(1e-9, Math.min(1 - 1e-9, p));
}

function resolveLikelihoodRatio(obs: EvidenceStepInput): number {
  if (obs.likelihoodRatio !== undefined && Number.isFinite(obs.likelihoodRatio)) {
    return Math.max(1e-9, obs.likelihoodRatio);
  }
  const h1 = obs.likelihoodH1 ?? 1;
  const h0 = obs.likelihoodH0 ?? 1;
  if (!Number.isFinite(h1) || !Number.isFinite(h0) || h0 <= 0) return 1;
  return Math.max(1e-9, h1 / h0);
}

/**
 * Exact log-gamma via Lanczos approximation (accurate to ~15 digits for z > 0).
 */
export function logGamma(z: number): number {
  const g = 7;
  const coeffs = [
    0.99999999999980993,
    676.5203681218851,
    -1259.1392167224028,
    771.32342877765313,
    -176.61502916214059,
    12.507343278686905,
    -0.13857109526572012,
    9.9843695780195716e-6,
    1.5056327351493116e-7,
  ];
  if (z < 0.5) {
    return Math.log(Math.PI / Math.sin(Math.PI * z)) - logGamma(1 - z);
  }
  const zm1 = z - 1;
  let x = coeffs[0];
  for (let i = 1; i < g + 2; i++) {
    x += coeffs[i] / (zm1 + i);
  }
  const t = zm1 + g + 0.5;
  return 0.5 * Math.log(2 * Math.PI) + (zm1 + 0.5) * Math.log(t) - t + Math.log(x);
}

export function betaPdf(x: number, alpha: number, beta: number): number {
  if (x <= 0 || x >= 1) {
    if (x === 0 && alpha === 1) return beta;
    if (x === 1 && beta === 1) return alpha;
    if (x === 0 && alpha < 1) return 1e6;
    if (x === 1 && beta < 1) return 1e6;
    return 0;
  }
  const logB = logGamma(alpha) + logGamma(beta) - logGamma(alpha + beta);
  return Math.exp((alpha - 1) * Math.log(x) + (beta - 1) * Math.log(1 - x) - logB);
}

/**
 * Runs sequential binary Bayesian updating in both probability and log-odds space.
 * Order-invariant for conditionally independent observations.
 */
export function runSequentialBayes(input: SequentialBayesInput): SequentialBayesResult {
  const initialPrior = clampOpen01(input.prior);
  const initialLogOdds = Math.log(initialPrior / (1 - initialPrior));

  let currentPosterior = initialPrior;
  let currentLogOdds = initialLogOdds;
  let cumulativeBayesFactor = 1;

  const steps: SequentialBayesStep[] = [];
  const posteriorHistory: number[] = [initialPrior];

  input.observations.forEach((obs, idx) => {
    const lr = resolveLikelihoodRatio(obs);
    const priorH1 = currentPosterior;
    const logOddsBefore = currentLogOdds;

    // Exact log-odds addition prevents overflow/underflow
    const logLr = Math.log(lr);
    const logOddsAfter = logOddsBefore + logLr;
    const oddsAfter = Math.exp(Math.min(50, Math.max(-50, logOddsAfter)));
    const posteriorH1 = oddsAfter / (1 + oddsAfter);
    const posteriorH0 = 1 - posteriorH1;

    cumulativeBayesFactor *= lr;
    // Alan Turing's Banburismus deciban scale: 10 * log10(LR)
    const decibansAdded = 10 * Math.log10(lr);

    steps.push({
      stepIndex: idx + 1,
      label: obs.label ?? `证据 #${idx + 1}`,
      priorH1,
      posteriorH1,
      posteriorH0,
      stepBayesFactor: lr,
      cumulativeBayesFactor,
      logOddsBefore,
      logOddsAfter,
      decibansAdded,
    });

    currentPosterior = posteriorH1;
    currentLogOdds = logOddsAfter;
    posteriorHistory.push(posteriorH1);
  });

  return {
    initialPrior,
    finalPosteriorH1: currentPosterior,
    finalPosteriorH0: 1 - currentPosterior,
    cumulativeBayesFactor,
    initialLogOdds,
    finalLogOdds: currentLogOdds,
    steps,
    posteriorHistory,
  };
}

/**
 * Multi-hypothesis discrete Bayes table update.
 * Guarantees exact normalization: sum(posteriors) === 1.0 (within machine precision).
 */
export function updateDiscreteHypotheses(priors: number[], likelihoods: number[]): number[] {
  if (priors.length !== likelihoods.length || priors.length === 0) {
    throw new Error('priors and likelihoods must be non-empty arrays of identical length');
  }
  const unnormalized = priors.map((p, i) => Math.max(0, p) * Math.max(0, likelihoods[i]));
  const total = unnormalized.reduce((acc, v) => acc + v, 0);
  if (total <= 0) {
    const priorSum = priors.reduce((acc, v) => acc + Math.max(0, v), 0);
    return priorSum > 0
      ? priors.map((p) => Math.max(0, p) / priorSum)
      : priors.map(() => 1 / priors.length);
  }
  return unnormalized.map((v) => v / total);
}

/**
 * Beta-Binomial conjugate sequential updater (Grinstead & Snell p.176-179, Think Bayes 2e Ch.4 & Ch.18).
 */
export function runBetaBinomialUpdate(input: BetaBinomialInput): BetaBinomialResult {
  const alphaPrior = Math.max(0.1, Number.isFinite(input.alphaPrior) ? input.alphaPrior : 1);
  const betaPrior = Math.max(0.1, Number.isFinite(input.betaPrior) ? input.betaPrior : 1);
  const gridPoints = Math.max(51, Math.round(input.gridPoints ?? 201));

  let a = alphaPrior;
  let b = betaPrior;
  let successes = 0;
  let failures = 0;

  const stepHistory: BetaBinomialStep[] = [];
  input.outcomes.forEach((outcome, idx) => {
    const isSuccess = outcome === true || outcome === 1;
    if (isSuccess) {
      a += 1;
      successes += 1;
    } else {
      b += 1;
      failures += 1;
    }
    const totalParam = a + b;
    const mean = a / totalParam;
    const std = Math.sqrt((a * b) / (totalParam * totalParam * (totalParam + 1)));
    stepHistory.push({
      stepIndex: idx + 1,
      success: isSuccess,
      alpha: a,
      beta: b,
      posteriorMean: mean,
      posteriorStd: std,
    });
  });

  const grid: BetaGridPoint[] = [];
  const rawPostWeights: number[] = [];
  for (let i = 0; i < gridPoints; i++) {
    // Keep x strictly inside (0, 1) on interior grid for smooth density evaluation
    const x = (i + 0.5) / gridPoints;
    const priorD = betaPdf(x, alphaPrior, betaPrior);
    const postD = betaPdf(x, a, b);
    grid.push({
      x,
      priorDensity: priorD,
      posteriorDensity: postD,
    });
    rawPostWeights.push(postD);
  }

  const weightSum = rawPostWeights.reduce((acc, w) => acc + w, 0);
  let cdf = 0;
  let q05 = 0;
  let q95 = 1;
  let found05 = false;
  let found95 = false;
  for (let i = 0; i < grid.length; i++) {
    cdf += weightSum > 0 ? rawPostWeights[i] / weightSum : 1 / grid.length;
    if (!found05 && cdf >= 0.05) {
      q05 = grid[i].x;
      found05 = true;
    }
    if (!found95 && cdf >= 0.95) {
      q95 = grid[i].x;
      found95 = true;
    }
  }

  const posteriorTotal = a + b;
  const posteriorMean = a / posteriorTotal;
  const posteriorStd = Math.sqrt((a * b) / (posteriorTotal * posteriorTotal * (posteriorTotal + 1)));
  const posteriorMode = a > 1 && b > 1 ? (a - 1) / (a + b - 2) : null;

  return {
    alphaPrior,
    betaPrior,
    alphaPosterior: a,
    betaPosterior: b,
    trials: successes + failures,
    successes,
    failures,
    priorMean: alphaPrior / (alphaPrior + betaPrior),
    posteriorMean,
    posteriorMode,
    posteriorStd,
    credibleInterval90: [q05, q95],
    grid,
    stepHistory,
  };
}

/** Default L02 challenge starting state: 1% skeptical prior + 1 weak observation (isSolved === false) */
export const DEFAULT_L02_CHALLENGE_INPUT: SequentialBayesInput = {
  prior: 0.01,
  observations: [{ label: '初步线索', likelihoodRatio: 2.0 }],
};

export interface Lesson02ChallengeInput extends SequentialBayesInput {
  result?: SequentialBayesResult;
}

/**
 * L02 Guided Discovery Challenge (`ch-02-overturn-strong-prior`):
 * Starting with a skeptical prior P(H) <= 0.02 (default 0.01),
 * design/feed sequential evidence with LR in [1.0, 10.0] in <= 6 steps
 * to overturn the prior to Posterior >= 90%.
 */
export function evaluateLesson02Challenge(input: Lesson02ChallengeInput): ChallengeEvaluation {
  const result = input.result ?? runSequentialBayes(input);
  const strongPriorKept = input.prior > 0 && input.prior <= 0.02 + 1e-12;
  const stepCountValid = input.observations.length >= 1 && input.observations.length <= 6;
  const lrInBounds =
    input.observations.length > 0 &&
    input.observations.every((obs) => {
      const lr = resolveLikelihoodRatio(obs);
      return lr >= MIN_EVIDENCE_LR - 1e-9 && lr <= MAX_EVIDENCE_LR + 1e-9;
    });
  const posteriorTargetMet = result.finalPosteriorH1 >= 0.90 - 1e-9;

  return {
    challengeId: 'ch-02-overturn-strong-prior',
    lessonId: 'lesson-02-bayesian-updating',
    isSolved: strongPriorKept && stepCountValid && lrInBounds && posteriorTargetMet,
    checklist: [
      { label: '保持强怀疑先验（P(H) ≤ 2%，默认 1%）', met: strongPriorKept },
      { label: '证据步数在 1～6 步内，且单步似然比 LR ∈ [1.0, 10.0]', met: stepCountValid && lrInBounds },
      { label: '最终后验信念逆转至 ≥ 90%（累计 Bayes 因子 ≥ 891）', met: posteriorTargetMet },
    ],
    progressLabel: `先验 ${(result.initialPrior * 100).toFixed(1)}% → 后验 ${(result.finalPosteriorH1 * 100).toFixed(1)}%（目标 ≥ 90%）· ${input.observations.length}/6 步 · 累计 LR=${result.cumulativeBayesFactor.toFixed(1)}x`,
  };
}
