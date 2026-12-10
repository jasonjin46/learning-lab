/**
 * Pure TypeScript mathematical engine for Lesson 03:
 * Conditional Probability, Monty Hall (3-Door & N-Door), and Host Variants.
 *
 * Grounded in:
 * - [Doc02-GrinsteadSnell, p.145-147] Standard 2/3, Tree Measure, and Biased Host 4/7 variant
 * - [Doc02-GrinsteadSnell, p.169] Granberg Forgetful Monty Hall (1/2)
 * - [Doc01-ThinkBayes2, Ch.2 L910-L1020] Bayes Table derivation
 */

import type { ChallengeCheckItem } from '../../../shell/types';

export interface ChallengeEvaluation {
  challengeId: string;
  lessonId: string;
  isSolved: boolean;
  checklist: ChallengeCheckItem[];
  progressLabel: string;
}

export type MontyHostVariant = 'standard' | 'biased' | 'forgetful';

export interface MontyTheoryInput {
  numDoors: number;
  openedDoors: number;
  variant: MontyHostVariant;
  /** Probability biased host opens Door 3 (instead of Door 2) when car=1 & pick=1 (default 0.75) */
  hostBias?: number;
}

export interface MontyTheoryResult {
  numDoors: number;
  openedDoors: number;
  variant: MontyHostVariant;
  hostBias: number;
  /** Theoretical P(win | Stay) */
  stayProb: number;
  /** Theoretical P(win | Switch) */
  switchProb: number;
  /** For 'biased' variant: unconditional Switch strategy win rate (always 2/3) */
  unconditionalSwitchProb: number;
}

export interface MontyTrialPoint {
  trial: number;
  stayWinRate: number;
  switchWinRate: number;
}

export interface MontySimInput extends MontyTheoryInput {
  trials: number;
  seed?: number;
}

export interface MontySimResult {
  theory: MontyTheoryResult;
  requestedTrials: number;
  validTrials: number;
  hostRevealedCarCount: number;
  stayWins: number;
  switchWins: number;
  stayWinRate: number;
  switchWinRate: number;
  /** Conditional subset for 'biased' variant (pick=1 & host opens 3) */
  biasedSubsetTrials: number;
  biasedSubsetSwitchWinRate: number;
  runningPath: MontyTrialPoint[];
}

export interface ManualRoundOutcome {
  carDoor: number;
  pickedDoor: number;
  openedDoors: number[];
  hostRevealedCar: boolean;
  switchedDoor: number;
  stayWon: boolean;
  switchWon: boolean;
}

/** Deterministic Mulberry32 PRNG returning U[0, 1). */
export function createMontyRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function clampBias(bias: number | undefined): number {
  if (bias === undefined || !Number.isFinite(bias)) return 0.75;
  return Math.max(0.01, Math.min(0.99, bias));
}

function normalizeDoors(numDoors: number, openedDoors: number): { n: number; opened: number } {
  const n = Math.max(3, Math.round(Number.isFinite(numDoors) ? numDoors : 3));
  const maxOpened = Math.max(1, n - 2);
  const opened = Math.max(1, Math.min(maxOpened, Math.round(Number.isFinite(openedDoors) ? openedDoors : 1)));
  return { n, opened };
}

/**
 * Computes exact conditional probabilities for 3-door and N-door Monty Hall across all three host variants:
 * - standard: stay = 1/N, switch = (N - 1) / (N * (N - 1 - opened))
 * - biased (N=3, pick 1 & open 3): stay = b/(1+b), switch = 1/(1+b) (4/7 when b=3/4)
 * - forgetful (conditioned on host not revealing car): stay = switch = 1 / (N - opened)
 */
export function computeMontyTheory(input: MontyTheoryInput): MontyTheoryResult {
  const { n, opened } = normalizeDoors(input.numDoors, input.openedDoors);
  const hostBias = clampBias(input.hostBias);

  if (input.variant === 'biased') {
    // Classic Grinstead & Snell p.146-147 3-door conditional variant (conditioned on pick=1, open=3)
    const stayProb = hostBias / (1 + hostBias);
    const switchProb = 1 / (1 + hostBias);
    return {
      numDoors: 3,
      openedDoors: 1,
      variant: 'biased',
      hostBias,
      stayProb,
      switchProb,
      unconditionalSwitchProb: 2 / 3,
    };
  }

  if (input.variant === 'forgetful') {
    const equalProb = 1 / (n - opened);
    return {
      numDoors: n,
      openedDoors: opened,
      variant: 'forgetful',
      hostBias,
      stayProb: equalProb,
      switchProb: equalProb,
      unconditionalSwitchProb: equalProb,
    };
  }

  const stayProb = 1 / n;
  const switchProb = (n - 1) / (n * (n - 1 - opened));
  return {
    numDoors: n,
    openedDoors: opened,
    variant: 'standard',
    hostBias,
    stayProb,
    switchProb,
    unconditionalSwitchProb: switchProb,
  };
}

function sampleWithoutReplacement(pool: number[], k: number, rng: () => number): number[] {
  const arr = pool.slice();
  const count = Math.min(k, arr.length);
  for (let i = 0; i < count; i++) {
    const j = i + Math.floor(rng() * (arr.length - i));
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr.slice(0, count);
}

/**
 * Runs deterministic seeded Monte Carlo trials up to N=1000+ rounds.
 */
export function simulateMontyHallTrials(input: MontySimInput): MontySimResult {
  const theory = computeMontyTheory(input);
  const n = theory.numDoors;
  const opened = theory.openedDoors;
  const requestedTrials = Math.max(0, Math.round(Number.isFinite(input.trials) ? input.trials : 0));
  const rng = createMontyRng(input.seed ?? 2026);

  let validTrials = 0;
  let hostRevealedCarCount = 0;
  let stayWins = 0;
  let switchWins = 0;
  let biasedSubsetTrials = 0;
  let biasedSubsetSwitchWins = 0;

  const runningPath: MontyTrialPoint[] = [];

  for (let t = 1; t <= requestedTrials; t++) {
    if (input.variant === 'biased') {
      // Simulate contestant picking Door 0 (Door 1 in 1-indexed notation) uniformly over car positions {0,1,2}
      const car = Math.floor(rng() * 3);
      const pick = 0;
      let hostOpen: number;
      if (car === 0) {
        hostOpen = rng() < theory.hostBias ? 2 : 1;
      } else if (car === 1) {
        hostOpen = 2;
      } else {
        hostOpen = 1;
      }
      const switchDoor = hostOpen === 1 ? 2 : 1;
      const stayWon = car === pick;
      const switchWon = car === switchDoor;

      validTrials += 1;
      if (stayWon) stayWins += 1;
      if (switchWon) switchWins += 1;

      if (hostOpen === 2) {
        biasedSubsetTrials += 1;
        if (switchWon) biasedSubsetSwitchWins += 1;
      }

      const subStayRate = biasedSubsetTrials > 0 ? 1 - biasedSubsetSwitchWins / biasedSubsetTrials : 0;
      const subSwitchRate = biasedSubsetTrials > 0 ? biasedSubsetSwitchWins / biasedSubsetTrials : 0;
      runningPath.push({
        trial: t,
        stayWinRate: biasedSubsetTrials > 0 ? subStayRate : stayWins / validTrials,
        switchWinRate: biasedSubsetTrials > 0 ? subSwitchRate : switchWins / validTrials,
      });
      continue;
    }

    const car = Math.floor(rng() * n);
    const pick = Math.floor(rng() * n);
    const otherDoors: number[] = [];
    for (let d = 0; d < n; d++) {
      if (d !== pick) otherDoors.push(d);
    }

    if (input.variant === 'forgetful') {
      const openedSet = new Set(sampleWithoutReplacement(otherDoors, opened, rng));
      if (openedSet.has(car)) {
        hostRevealedCarCount += 1;
        continue;
      }
      const remainingChoices = otherDoors.filter((d) => !openedSet.has(d));
      const switchDoor = remainingChoices[Math.floor(rng() * remainingChoices.length)];
      validTrials += 1;
      if (car === pick) stayWins += 1;
      if (car === switchDoor) switchWins += 1;
      runningPath.push({
        trial: validTrials,
        stayWinRate: stayWins / validTrials,
        switchWinRate: switchWins / validTrials,
      });
      continue;
    }

    // Standard omniscient host
    const goatOthers = otherDoors.filter((d) => d !== car);
    const openedSet = new Set(sampleWithoutReplacement(goatOthers, opened, rng));
    const remainingChoices = otherDoors.filter((d) => !openedSet.has(d));
    const switchDoor = remainingChoices[Math.floor(rng() * remainingChoices.length)];

    validTrials += 1;
    if (car === pick) stayWins += 1;
    if (car === switchDoor) switchWins += 1;
    runningPath.push({
      trial: validTrials,
      stayWinRate: stayWins / validTrials,
      switchWinRate: switchWins / validTrials,
    });
  }

  const stayWinRate = validTrials > 0 ? stayWins / validTrials : 0;
  const switchWinRate = validTrials > 0 ? switchWins / validTrials : 0;
  const biasedSubsetSwitchWinRate =
    biasedSubsetTrials > 0 ? biasedSubsetSwitchWins / biasedSubsetTrials : 0;

  return {
    theory,
    requestedTrials,
    validTrials,
    hostRevealedCarCount,
    stayWins,
    switchWins,
    stayWinRate,
    switchWinRate,
    biasedSubsetTrials,
    biasedSubsetSwitchWinRate,
    runningPath,
  };
}

/**
 * Plays a single manual interactive round for the UI door component.
 */
export function playManualMontyRound(params: {
  numDoors: number;
  openedDoors: number;
  pickedDoor: number;
  variant: MontyHostVariant;
  hostBias?: number;
  seed: number;
}): ManualRoundOutcome {
  const { n, opened } = normalizeDoors(params.numDoors, params.openedDoors);
  const hostBias = clampBias(params.hostBias);
  const rng = createMontyRng(params.seed);

  const carDoor = Math.floor(rng() * n);
  const pickedDoor = Math.max(0, Math.min(n - 1, Math.round(params.pickedDoor)));
  const otherDoors: number[] = [];
  for (let d = 0; d < n; d++) {
    if (d !== pickedDoor) otherDoors.push(d);
  }

  let openedList: number[];
  let hostRevealedCar = false;

  if (params.variant === 'biased' && n === 3) {
    if (carDoor === pickedDoor) {
      openedList = [rng() < hostBias ? otherDoors[1] : otherDoors[0]];
    } else {
      openedList = [otherDoors.find((d) => d !== carDoor) ?? otherDoors[0]];
    }
  } else if (params.variant === 'forgetful') {
    openedList = sampleWithoutReplacement(otherDoors, opened, rng);
    hostRevealedCar = openedList.includes(carDoor);
  } else {
    const goatOthers = otherDoors.filter((d) => d !== carDoor);
    openedList = sampleWithoutReplacement(goatOthers, opened, rng);
  }

  const openedSet = new Set(openedList);
  const remaining = otherDoors.filter((d) => !openedSet.has(d));
  const switchedDoor = remaining.length > 0 ? remaining[Math.floor(rng() * remaining.length)] : pickedDoor;

  return {
    carDoor,
    pickedDoor,
    openedDoors: openedList,
    hostRevealedCar,
    switchedDoor,
    stayWon: !hostRevealedCar && carDoor === pickedDoor,
    switchWon: !hostRevealedCar && carDoor === switchedDoor,
  };
}

export const DEFAULT_L03_CHALLENGE_SEED = 42;

export interface Lesson03ChallengeInput {
  manualRoundsPlayed: number;
  numDoors: number;
  openedDoors: number;
  simulatedTrials: number;
  variant: MontyHostVariant;
  seed?: number;
  simResult?: MontySimResult;
}

/**
 * L03 Guided Discovery Challenge (`ch-03-monty-convergence`):
 * 1) Play >= 5 manual hands-on rounds;
 * 2) Run >= 200 simulated trials on standard host with N >= 10 doors & opened = N - 2;
 * 3) Verify Switch win rate converges within +/-4% of theoretical (N-1)/N and beats Stay by >= 25 pp.
 */
export function evaluateLesson03Challenge(input: Lesson03ChallengeInput): ChallengeEvaluation {
  const simResult =
    input.simResult ??
    simulateMontyHallTrials({
      numDoors: input.numDoors,
      openedDoors: input.openedDoors,
      trials: input.simulatedTrials,
      variant: input.variant,
      seed: input.seed ?? DEFAULT_L03_CHALLENGE_SEED,
    });

  const manualMet = input.manualRoundsPlayed >= 5;
  const nDoorsMet =
    simResult.theory.variant === 'standard' &&
    simResult.theory.numDoors >= 10 &&
    simResult.theory.openedDoors === simResult.theory.numDoors - 2;
  const trialsMet = simResult.validTrials >= 200;
  const convergenceMet =
    trialsMet &&
    Math.abs(simResult.switchWinRate - simResult.theory.switchProb) <= 0.04 + 1e-9 &&
    simResult.switchWinRate - simResult.stayWinRate >= 0.25 - 1e-9;

  return {
    challengeId: 'ch-03-monty-convergence',
    lessonId: 'lesson-03-monty-hall',
    isSolved: manualMet && nDoorsMet && trialsMet && convergenceMet,
    checklist: [
      { label: '亲手完成至少 5 局交互选门实验', met: manualMet },
      { label: '在标准主持人下测试 N ≥ 10 扇门且打开 N - 2 扇空门', met: nDoorsMet },
      {
        label: '模拟 ≥ 200 局，换门胜率收敛至理论 (N-1)/N 的 ±4% 内且领先不换 ≥ 25 pp',
        met: trialsMet && convergenceMet,
      },
    ],
    progressLabel: `手玩 ${input.manualRoundsPlayed}/5 局 · N=${simResult.theory.numDoors} 门（开 ${simResult.theory.openedDoors}）· 换门 ${(simResult.switchWinRate * 100).toFixed(1)}% vs 理论 ${(simResult.theory.switchProb * 100).toFixed(1)}%`,
  };
}
