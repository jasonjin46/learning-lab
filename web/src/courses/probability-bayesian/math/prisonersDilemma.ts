/**
 * Module 10 Math Engine: Iterated Prisoner's Dilemma, Echo Disaster, ESS Threshold & Replicator Ecology
 *
 * Primary-source anchoring:
 * - [Doc05-Axelrod1980, p.3-25]
 *   First tournament (14 rules + RANDOM, T=5, R=3, P=1, S=0, 200 steps x 5),
 *   niceness cliff, TIT FOR TAT's 4 traits, JOSS 10% sneaky defection causing 175-round (D,D) echo lock,
 *   counterfactual post-hoc winners including TIT FOR TWO TATS (TF2T).
 * - [Doc06-Axelrod1981, p.1390-1396]
 *   Second tournament (w=0.99654 -> expected 289 steps, median 200),
 *   Proposition 2 ESS condition: w >= max((T-R)/(T-P), (T-R)/(R-S)) = 2/3,
 *   cluster invasion & Ratchet Theorem against ALL D.
 */

import type { ChallengeCheckItem } from '../../../shell/types';
import { createPrng } from './llnRegression';

export const DEFAULT_L10_CHALLENGE_SEED = 20261005;

export type Action = 'C' | 'D';

export type StrategyId =
  | 'TFT'
  | 'ALL_D'
  | 'ALL_C'
  | 'GRIM'
  | 'JOSS'
  | 'TF2T'
  | 'GTFT'
  | 'PAVLOV'
  | 'RANDOM';

export interface StrategyMeta {
  id: StrategyId;
  name: string;
  shortName: string;
  isNice: boolean;
  isCooperativeFamily: boolean;
  description: string;
}

export const STRATEGY_CATALOG: Record<StrategyId, StrategyMeta> = {
  TFT: {
    id: 'TFT',
    name: '一报还一报 (Tit-for-Tat)',
    shortName: 'TFT',
    isNice: true,
    isCooperativeFamily: true,
    description: '首步合作，此后精确复制对手上一步动作（善良、可激怒、宽容、清晰）。',
  },
  TF2T: {
    id: 'TF2T',
    name: '一报还两报 (Tit-for-Two-Tats)',
    shortName: 'TF2T',
    isNice: true,
    isCooperativeFamily: true,
    description: '仅当对手连续两轮背叛时才报复，对偶发误判极具宽容度。',
  },
  GTFT: {
    id: 'GTFT',
    name: '宽容以牙还牙 (Generous TFT)',
    shortName: 'GTFT',
    isNice: true,
    isCooperativeFamily: true,
    description: '在复制对手背叛时以 1/3 概率主动原谅并合作，可打破噪声死锁。',
  },
  GRIM: {
    id: 'GRIM',
    name: '冷酷触发 (Grim Trigger)',
    shortName: 'GRIM',
    isNice: true,
    isCooperativeFamily: true,
    description: '首步合作，一旦遭对手背叛哪怕一次，此后永久背叛到底。',
  },
  PAVLOV: {
    id: 'PAVLOV',
    name: '赢留输变 (Win-Stay Lose-Shift)',
    shortName: 'PAVLOV',
    isNice: true,
    isCooperativeFamily: true,
    description: '上轮拿高分(R/T)则坚持原动作，拿低分(P/S)则切换动作。',
  },
  ALL_C: {
    id: 'ALL_C',
    name: '永远合作 (Always Cooperate)',
    shortName: 'ALL_C',
    isNice: true,
    isCooperativeFamily: true,
    description: '无条件永远合作，极易被背叛者剥削。',
  },
  ALL_D: {
    id: 'ALL_D',
    name: '永远背叛 (Always Defect)',
    shortName: 'ALL_D',
    isNice: false,
    isCooperativeFamily: false,
    description: '单次博弈占优策略，无条件永远背叛。',
  },
  JOSS: {
    id: 'JOSS',
    name: '偷袭者 (JOSS 10% 偷背叛)',
    shortName: 'JOSS',
    isNice: false,
    isCooperativeFamily: false,
    description: '表面模仿 TFT，但对手合作时有 10% 概率偷偷背叛，极易引发互抽死锁。',
  },
  RANDOM: {
    id: 'RANDOM',
    name: '随机乱出 (RANDOM 50/50)',
    shortName: 'RANDOM',
    isNice: false,
    isCooperativeFamily: false,
    description: '每轮以 50% 概率随机选择合作或背叛。',
  },
};

export interface PayoffMatrix {
  /** Temptation to defect when opponent cooperates (default 5) */
  T: number;
  /** Reward for mutual cooperation (default 3) */
  R: number;
  /** Punishment for mutual defection (default 1) */
  P: number;
  /** Sucker's payoff when cooperating against defection (default 0) */
  S: number;
}

export const AXELROD_PAYOFF_MATRIX: PayoffMatrix = {
  T: 5,
  R: 3,
  P: 1,
  S: 0,
};

export function validatePayoffMatrix(m: PayoffMatrix): void {
  const { T, R, P, S } = m;
  if (!(T > R && R > P && P > S)) {
    throw new RangeError('Prisoner Dilemma requires strict ordering T > R > P > S');
  }
  if (!(2 * R > T + S)) {
    throw new RangeError('Iterated Prisoner Dilemma requires 2R > T + S');
  }
}

export function singleRoundPayoffs(
  a: Action,
  b: Action,
  m: PayoffMatrix = AXELROD_PAYOFF_MATRIX,
): [number, number] {
  if (a === 'C' && b === 'C') return [m.R, m.R];
  if (a === 'C' && b === 'D') return [m.S, m.T];
  if (a === 'D' && b === 'C') return [m.T, m.S];
  return [m.P, m.P];
}

export interface EssAnalysis {
  /** Minimum continuation probability w required for TFT to be an ESS */
  wThreshold: number;
  tTerm: number;
  rTerm: number;
  isTftEss: boolean;
  expectedGameLength: number;
  medianGameLength: number;
}

/**
 * Exact Axelrod & Hamilton (1981) Proposition 2 ESS threshold for Tit-for-Tat:
 * w >= max((T - R) / (T - P), (T - R) / (R - S))
 * Under (5, 3, 1, 0): max(2/4, 2/3) = 2/3 [Doc06-Axelrod1981, p.1392].
 * Also computes geometric expected length 1/(1-w) vs median length -ln(2)/ln(w)
 * (addressing Footnote 23 erratum in CONTROVERSIES_AND_BOUNDARIES.md).
 * Epistemic tag: [数学定理/算法定义]
 */
export function computeEssThreshold(
  continuationW: number,
  matrix: PayoffMatrix = AXELROD_PAYOFF_MATRIX,
): EssAnalysis {
  validatePayoffMatrix(matrix);
  if (!Number.isFinite(continuationW) || continuationW <= 0 || continuationW >= 1) {
    throw new RangeError('continuationW must be in (0, 1)');
  }
  const tTerm = (matrix.T - matrix.R) / (matrix.T - matrix.P);
  const rTerm = (matrix.T - matrix.R) / (matrix.R - matrix.S);
  const wThreshold = Math.max(tTerm, rTerm);
  return {
    wThreshold,
    tTerm,
    rTerm,
    isTftEss: continuationW >= wThreshold - 1e-12,
    expectedGameLength: 1 / (1 - continuationW),
    medianGameLength: Math.log(0.5) / Math.log(continuationW),
  };
}

interface StrategyInternalState {
  opponentEverDefected: boolean;
  ownLastActual: Action | null;
  ownLastPayoff: number | null;
  oppHistory: Action[];
}

function decideAction(
  strategy: StrategyId,
  state: StrategyInternalState,
  rng: () => number,
  matrix: PayoffMatrix,
): Action {
  const oppHist = state.oppHistory;
  const n = oppHist.length;
  const oppLast = n > 0 ? oppHist[n - 1] : null;

  switch (strategy) {
    case 'ALL_C':
      return 'C';
    case 'ALL_D':
      return 'D';
    case 'RANDOM':
      return rng() < 0.5 ? 'C' : 'D';
    case 'TFT':
      return oppLast === null ? 'C' : oppLast;
    case 'TF2T':
      if (n >= 2 && oppHist[n - 1] === 'D' && oppHist[n - 2] === 'D') {
        return 'D';
      }
      return 'C';
    case 'GTFT': {
      if (oppLast === null || oppLast === 'C') return 'C';
      const forgiveProb = Math.min(0.35, 1 - (matrix.T - matrix.R) / (matrix.R - matrix.S));
      return rng() < Math.max(0.33, forgiveProb) ? 'C' : 'D';
    }
    case 'GRIM':
      return state.opponentEverDefected ? 'D' : 'C';
    case 'JOSS':
      if (oppLast === null || oppLast === 'C') {
        return rng() < 0.1 ? 'D' : 'C';
      }
      return 'D';
    case 'PAVLOV':
      if (state.ownLastActual === null || state.ownLastPayoff === null) return 'C';
      // Win-Stay (R or T), Lose-Shift (P or S)
      if (state.ownLastPayoff >= matrix.R) {
        return state.ownLastActual;
      }
      return state.ownLastActual === 'C' ? 'D' : 'C';
  }
}

export interface MatchRoundRecord {
  round: number;
  intendedA: Action;
  intendedB: Action;
  actualA: Action;
  actualB: Action;
  payoffA: number;
  payoffB: number;
  cumulativeA: number;
  cumulativeB: number;
}

export interface IteratedMatchResult {
  strategyA: StrategyId;
  strategyB: StrategyId;
  rounds: number;
  noise: number;
  history: MatchRoundRecord[];
  totalA: number;
  totalB: number;
  avgA: number;
  avgB: number;
  mutualCoopRate: number;
  mutualDefectRate: number;
}

/**
 * Plays a single repeated Prisoner's Dilemma match between `strategyA` and `strategyB`
 * for `rounds` steps under execution-slip noise probability `noise` (an intended 'C'
 * accidentally slips into 'D' with probability `noise`, while intentional 'D' stays 'D').
 */
export function playIteratedMatch(
  strategyA: StrategyId,
  strategyB: StrategyId,
  rounds: number,
  noise = 0,
  seed = DEFAULT_L10_CHALLENGE_SEED,
  matrix: PayoffMatrix = AXELROD_PAYOFF_MATRIX,
): IteratedMatchResult {
  validatePayoffMatrix(matrix);
  if (!Number.isInteger(rounds) || rounds < 1 || rounds > 2000) {
    throw new RangeError('rounds must be an integer in [1, 2000]');
  }
  if (!Number.isFinite(noise) || noise < 0 || noise > 0.5) {
    throw new RangeError('noise must be in [0, 0.5]');
  }

  const rng = createPrng(seed);
  const stateA: StrategyInternalState = {
    opponentEverDefected: false,
    ownLastActual: null,
    ownLastPayoff: null,
    oppHistory: [],
  };
  const stateB: StrategyInternalState = {
    opponentEverDefected: false,
    ownLastActual: null,
    ownLastPayoff: null,
    oppHistory: [],
  };

  let totalA = 0;
  let totalB = 0;
  let mutualCoopCount = 0;
  let mutualDefectCount = 0;
  const history: MatchRoundRecord[] = [];

  for (let r = 1; r <= rounds; r++) {
    const intendedA = decideAction(strategyA, stateA, rng, matrix);
    const intendedB = decideAction(strategyB, stateB, rng, matrix);

    const actualA: Action =
      noise > 0 && intendedA === 'C' && rng() < noise ? 'D' : intendedA;
    const actualB: Action =
      noise > 0 && intendedB === 'C' && rng() < noise ? 'D' : intendedB;

    const [payoffA, payoffB] = singleRoundPayoffs(actualA, actualB, matrix);
    totalA += payoffA;
    totalB += payoffB;

    if (actualA === 'C' && actualB === 'C') mutualCoopCount++;
    if (actualA === 'D' && actualB === 'D') mutualDefectCount++;

    stateA.oppHistory.push(actualB);
    if (actualB === 'D') stateA.opponentEverDefected = true;
    stateA.ownLastActual = actualA;
    stateA.ownLastPayoff = payoffA;

    stateB.oppHistory.push(actualA);
    if (actualA === 'D') stateB.opponentEverDefected = true;
    stateB.ownLastActual = actualB;
    stateB.ownLastPayoff = payoffB;

    history.push({
      round: r,
      intendedA,
      intendedB,
      actualA,
      actualB,
      payoffA,
      payoffB,
      cumulativeA: totalA,
      cumulativeB: totalB,
    });
  }

  return {
    strategyA,
    strategyB,
    rounds,
    noise,
    history,
    totalA,
    totalB,
    avgA: totalA / rounds,
    avgB: totalB / rounds,
    mutualCoopRate: mutualCoopCount / rounds,
    mutualDefectRate: mutualDefectCount / rounds,
  };
}

export interface EcologicalGenerationRow {
  generation: number;
  shares: Record<StrategyId, number>;
  fitness: Record<StrategyId, number>;
  meanPopulationPayoff: number;
  /** Sum of shares of cooperative-family strategies (TFT, TF2T, GTFT, GRIM, PAVLOV, ALL_C) */
  cooperativeShare: number;
  /** Share of pure ALL_D */
  allDefectShare: number;
}

export interface EcologicalTournamentParams {
  initialShares: Partial<Record<StrategyId, number>>;
  roundsPerMatch: number;
  noise: number;
  generations?: number;
  trialsPerPair?: number;
  seed?: number;
  matrix?: PayoffMatrix;
}

export interface EcologicalTournamentResult {
  activeStrategies: StrategyId[];
  roundsPerMatch: number;
  noise: number;
  generations: number;
  pairwiseAvgPayoffs: Record<StrategyId, Record<StrategyId, number>>;
  timeline: EcologicalGenerationRow[];
  finalShares: Record<StrategyId, number>;
  finalCooperativeShare: number;
  finalAllDefectShare: number;
  finalTftShare: number;
}

const ALL_STRATEGIES: StrategyId[] = [
  'TFT',
  'TF2T',
  'GTFT',
  'GRIM',
  'PAVLOV',
  'ALL_C',
  'ALL_D',
  'JOSS',
  'RANDOM',
];

function emptyShareRecord(): Record<StrategyId, number> {
  return {
    TFT: 0,
    TF2T: 0,
    GTFT: 0,
    GRIM: 0,
    PAVLOV: 0,
    ALL_C: 0,
    ALL_D: 0,
    JOSS: 0,
    RANDOM: 0,
  };
}

/**
 * Runs a discrete-time replicator-dynamics ecological tournament over `generations` steps.
 * Population shares strictly sum to 1.0 in every generation.
 * Epistemic tag: [数学定理/算法定义] (replicator dynamics) & [实证统计规律] (Axelrod ecology).
 */
export function runEcologicalTournament(
  params: EcologicalTournamentParams,
): EcologicalTournamentResult {
  const matrix = params.matrix ?? AXELROD_PAYOFF_MATRIX;
  validatePayoffMatrix(matrix);
  const roundsPerMatch = params.roundsPerMatch;
  const noise = params.noise;
  const generations = params.generations ?? 30;
  const trialsPerPair = params.trialsPerPair ?? 12;
  const seed = params.seed ?? DEFAULT_L10_CHALLENGE_SEED;

  if (!Number.isInteger(generations) || generations < 1 || generations > 200) {
    throw new RangeError('generations must be an integer in [1, 200]');
  }

  // Normalize initial shares
  let initialSum = 0;
  const currentShares = emptyShareRecord();
  for (const id of ALL_STRATEGIES) {
    const val = params.initialShares[id] ?? 0;
    if (!Number.isFinite(val) || val < 0) {
      throw new RangeError(`Initial share for ${id} must be >= 0`);
    }
    currentShares[id] = val;
    initialSum += val;
  }
  if (initialSum <= 0) {
    throw new RangeError('At least one strategy must have positive initial share');
  }
  for (const id of ALL_STRATEGIES) {
    currentShares[id] /= initialSum;
  }

  const activeStrategies = ALL_STRATEGIES.filter((id) => currentShares[id] > 0);

  // Compute deterministic pairwise expected payoff matrix (averaged over trialsPerPair)
  const pairwiseAvgPayoffs = {} as Record<StrategyId, Record<StrategyId, number>>;
  for (const s of ALL_STRATEGIES) {
    pairwiseAvgPayoffs[s] = emptyShareRecord();
  }

  for (let i = 0; i < activeStrategies.length; i++) {
    for (let j = i; j < activeStrategies.length; j++) {
      const sA = activeStrategies[i];
      const sB = activeStrategies[j];
      const isStochastic =
        noise > 0 ||
        sA === 'JOSS' ||
        sA === 'GTFT' ||
        sA === 'RANDOM' ||
        sB === 'JOSS' ||
        sB === 'GTFT' ||
        sB === 'RANDOM';
      const numTrials = isStochastic ? trialsPerPair : 1;

      let sumAvgA = 0;
      let sumAvgB = 0;
      for (let t = 0; t < numTrials; t++) {
        const pairSeed = (seed + i * 131 + j * 977 + t * 7919) >>> 0;
        const match = playIteratedMatch(sA, sB, roundsPerMatch, noise, pairSeed, matrix);
        sumAvgA += match.avgA;
        sumAvgB += match.avgB;
      }
      pairwiseAvgPayoffs[sA][sB] = sumAvgA / numTrials;
      pairwiseAvgPayoffs[sB][sA] = sumAvgB / numTrials;
    }
  }

  const computeRow = (gen: number, shares: Record<StrategyId, number>): EcologicalGenerationRow => {
    const fitness = emptyShareRecord();
    let meanPopulationPayoff = 0;
    let cooperativeShare = 0;
    for (const sA of activeStrategies) {
      let f = 0;
      for (const sB of activeStrategies) {
        f += shares[sB] * pairwiseAvgPayoffs[sA][sB];
      }
      fitness[sA] = f;
      meanPopulationPayoff += shares[sA] * f;
      if (STRATEGY_CATALOG[sA].isCooperativeFamily) {
        cooperativeShare += shares[sA];
      }
    }
    return {
      generation: gen,
      shares: { ...shares },
      fitness,
      meanPopulationPayoff,
      cooperativeShare,
      allDefectShare: shares.ALL_D,
    };
  };

  const timeline: EcologicalGenerationRow[] = [computeRow(0, currentShares)];
  let workingShares = { ...currentShares };

  for (let g = 1; g <= generations; g++) {
    const prevRow = timeline[timeline.length - 1];
    const nextShares = emptyShareRecord();
    let totalWeighted = 0;

    for (const s of activeStrategies) {
      const w = workingShares[s] * Math.max(1e-9, prevRow.fitness[s]);
      nextShares[s] = w;
      totalWeighted += w;
    }
    for (const s of activeStrategies) {
      nextShares[s] = totalWeighted > 0 ? nextShares[s] / totalWeighted : workingShares[s];
    }

    workingShares = nextShares;
    timeline.push(computeRow(g, workingShares));
  }

  const last = timeline[timeline.length - 1];
  return {
    activeStrategies,
    roundsPerMatch,
    noise,
    generations,
    pairwiseAvgPayoffs,
    timeline,
    finalShares: last.shares,
    finalCooperativeShare: last.cooperativeShare,
    finalAllDefectShare: last.allDefectShare,
    finalTftShare: last.shares.TFT,
  };
}

// ============================================================================
// L10 Challenge Evaluator (Two-Phase)
// ============================================================================

export interface L10ChallengeInput {
  initialShares: Partial<Record<StrategyId, number>>;
  roundsPerMatch: number;
  noise: number;
  generations?: number;
  seed?: number;
  /** Explicit Phase-1 completion boolean tracked in UI state and reset by onResetChallenge */
  phase1NoisyCollapseObserved: boolean;
}

export interface L10ChallengeEvaluation {
  challengeId: string;
  lessonId: string;
  isSolved: boolean;
  checklist: ChallengeCheckItem[];
  progressLabel: string;
  tournament: EcologicalTournamentResult;
}

export function evaluateL10Challenge(input: L10ChallengeInput): L10ChallengeEvaluation {
  const tournament = runEcologicalTournament({
    initialShares: input.initialShares,
    roundsPerMatch: input.roundsPerMatch,
    noise: input.noise,
    generations: input.generations ?? 30,
    seed: input.seed ?? DEFAULT_L10_CHALLENGE_SEED,
  });

  const tf2tInit = input.initialShares.TF2T ?? 0;
  const gtftInit = input.initialShares.GTFT ?? 0;
  const generousAdded = tf2tInit + gtftInit >= 0.15;
  const noiseReduced = input.noise <= 0.02;
  const horizonMet = input.roundsPerMatch >= 40;

  const phase1Done = input.phase1NoisyCollapseObserved;
  const recoveryStrategyMet = (generousAdded || noiseReduced) && horizonMet;
  const coopDominanceMet =
    tournament.finalCooperativeShare >= 0.75 &&
    tournament.finalCooperativeShare > tournament.finalAllDefectShare;

  const isSolved = phase1Done && recoveryStrategyMet && coopDominanceMet;

  return {
    challengeId: 'ch-10-sustain-cooperation-under-noise',
    lessonId: 'lesson-10-iterated-prisoners-dilemma',
    isSolved,
    checklist: [
      {
        label: '阶段 1：运行 10% 误判噪声场景，亲眼观测纯 TFT 因“回声复仇”被背叛者击溃',
        met: phase1Done,
      },
      {
        label: '阶段 2：引入宽容策略 (GTFT / TF2T ≥ 15%) 或降低噪声 ≤ 2%，且保证对局轮数 ≥ 40',
        met: recoveryStrategyMet,
      },
      {
        label: '阶段 2：末代合作阵营总占比 ≥ 75% 且击败永远背叛 (ALL D)',
        met: coopDominanceMet,
      },
    ],
    progressLabel: `阶段1观测：${phase1Done ? '已完成' : '未完成'} · 末代合作占比=${(tournament.finalCooperativeShare * 100).toFixed(1)}%（目标 ≥ 75%） · ALL_D=${(tournament.finalAllDefectShare * 100).toFixed(1)}%`,
    tournament,
  };
}
