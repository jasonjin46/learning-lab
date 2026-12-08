/**
 * Lesson 7: Scientific Backtesting, Holdout Contamination, Walk-Forward Validation,
 * and Combinatorially Symmetric Cross-Validation (CSCV / PBO).
 *
 * Pure TypeScript — zero React/DOM dependencies.
 * Strictly aligned with Bailey, Borwein, Lopez de Prado & Zhu (2015) [Doc02-PBO Algorithm 2.3].
 */

import {
  binomialCoeff,
  clamp,
  computeMaxDrawdown,
  computeSampleMoments,
  createNormalSampler,
  median,
} from './statsCore';

/**
 * Deterministically generate all C(n, k) combinations of indices {0, ..., n-1}
 * in lexicographical order.
 */
export function generateCombinations(n: number, k: number): number[][] {
  if (k < 0 || k > n) return [];
  if (k === 0) return [[]];
  const results: number[][] = [];
  const current = new Array<number>(k);

  function backtrack(start: number, depth: number): void {
    if (depth === k) {
      results.push(current.slice());
      return;
    }
    const maxStart = n - (k - depth);
    for (let i = start; i <= maxStart; i++) {
      current[depth] = i;
      backtrack(i + 1, depth + 1);
    }
  }

  backtrack(0, 0);
  return results;
}

/**
 * Compute ascending ranks in [1, N] with average-rank tie handling.
 * Higher values receive higher ranks (best = N, worst = 1).
 */
function computeAscendingRanks(values: readonly number[]): number[] {
  const n = values.length;
  const order = new Array<number>(n);
  for (let i = 0; i < n; i++) order[i] = i;
  order.sort((a, b) => values[a] - values[b]);

  const ranks = new Array<number>(n);
  let i = 0;
  while (i < n) {
    let j = i;
    while (j + 1 < n && Math.abs(values[order[j + 1]] - values[order[i]]) <= 1e-12) {
      j += 1;
    }
    const avgRank = 0.5 * (i + j) + 1;
    for (let k = i; k <= j; k++) {
      ranks[order[k]] = avgRank;
    }
    i = j + 1;
  }
  return ranks;
}

function computeOls(xs: readonly number[], ys: readonly number[]): {
  alpha: number;
  beta: number;
  rSquared: number;
} {
  const n = Math.min(xs.length, ys.length);
  if (n < 2) return { alpha: 0, beta: 0, rSquared: 0 };
  let sumX = 0;
  let sumY = 0;
  for (let i = 0; i < n; i++) {
    sumX += xs[i];
    sumY += ys[i];
  }
  const meanX = sumX / n;
  const meanY = sumY / n;

  let sxx = 0;
  let sxy = 0;
  let syy = 0;
  for (let i = 0; i < n; i++) {
    const dx = xs[i] - meanX;
    const dy = ys[i] - meanY;
    sxx += dx * dx;
    sxy += dx * dy;
    syy += dy * dy;
  }
  if (sxx <= 1e-12) {
    return { alpha: meanY, beta: 0, rSquared: 0 };
  }
  const beta = sxy / sxx;
  const alpha = meanY - beta * meanX;
  const rSquared = syy > 1e-12 ? clamp((sxy * sxy) / (sxx * syy), 0, 1) : 0;
  return { alpha, beta, rSquared };
}

export interface CscvInput {
  /** Strategy return matrix M of shape T x N (T periods, N candidate strategies). */
  returnsMatrix: readonly (readonly number[])[];
  /** Number of chronological equal-sized partitions S (must be even >= 2, e.g., 4,6,8,10,12,16). */
  numSubsets: number;
  /** Periods per year for annualized Sharpe reporting (default 252). */
  periodsPerYear?: number;
  /** Evaluation metric for ranking strategies (default 'sharpe'). */
  metric?: 'sharpe' | 'mean';
  /** Number of bins for the logit distribution histogram (default 15). */
  histogramBins?: number;
}

export interface CscvPair {
  comboIndex: number;
  winnerIndex: number;
  isPerf: number;
  oosPerf: number;
  oosNonOptMean: number;
  oosRank: number;
  oosRankNorm: number;
  logit: number;
}

export interface LogitHistogramBin {
  binStart: number;
  binEnd: number;
  binCenter: number;
  count: number;
  density: number;
}

export interface StochasticDominancePoint {
  x: number;
  cdfOptimized: number;
  cdfNonOptimized: number;
  sd1Diff: number;
  sd2: number;
}

export interface CscvResult {
  numSubsets: number;
  /** Exact number of combinations K = C(S, S/2) (e.g., S=16 -> 12,870). */
  numCombinations: number;
  numStrategies: number;
  observationsUsed: number;
  /** Probability of Backtest Overfitting phi = P(lambda_c < 0). */
  pbo: number;
  /** Inclusive PBO P(lambda_c <= 0) for odd-N median tie transparency. */
  pboInclusive: number;
  /** Probability that IS-optimal strategy loses money OOS: P(R_oos[n*] < 0). */
  probOosLoss: number;
  /** Median logit value across all K combinations. */
  medianLogit: number;
  /** Mean IS performance of the selected winner across all K combinations. */
  meanWinnerIsPerf: number;
  /** Mean OOS performance of the selected winner across all K combinations. */
  meanWinnerOosPerf: number;
  /** Mean OOS performance of random/equal-weight non-optimized selection. */
  meanNonOptOosPerf: number;
  logits: number[];
  logitHistogram: LogitHistogramBin[];
  isVsOosPairs: CscvPair[];
  degradationRegression: {
    alpha: number;
    beta: number;
    rSquared: number;
  };
  stochasticDominance: {
    points: StochasticDominancePoint[];
    minSd1Diff: number;
    minSd2: number;
    maxSd2: number;
    holdsSd1: boolean;
    holdsSd2: boolean;
  };
  /** Maximum discrepancy verifying IS/OOS multiset symmetry (should be ~0). */
  symmetryCheckMaxDiff: number;
}

/**
 * Exact Combinatorially Symmetric Cross-Validation (CSCV) / Probability of Backtest Overfitting (PBO)
 * implementing Bailey et al. (2015) Algorithm 2.3 [Doc02-PBO].
 *
 * Uses column-centered sufficient statistics per chronological block for fast, numerically exact
 * execution across S = 4, 6, 8, 10, 12, and even S = 16 (12,870 combinations).
 */
export function computeCscvPbo(input: CscvInput): CscvResult {
  const { returnsMatrix, numSubsets } = input;
  const periodsPerYear = Math.max(1, input.periodsPerYear ?? 252);
  const sqrtFreq = Math.sqrt(periodsPerYear);
  const metric = input.metric ?? 'sharpe';
  const histogramBins = Math.max(5, Math.floor(input.histogramBins ?? 15));

  const totalRows = returnsMatrix.length;
  const numStrategies = totalRows > 0 ? returnsMatrix[0].length : 0;

  if (numSubsets < 2 || numSubsets % 2 !== 0 || !Number.isInteger(numSubsets)) {
    throw new Error(`CSCV numSubsets S must be an even integer >= 2, received ${numSubsets}`);
  }
  if (numStrategies < 2) {
    throw new Error(`CSCV requires at least 2 candidate strategies, received ${numStrategies}`);
  }
  if (totalRows < numSubsets * 2) {
    throw new Error(
      `CSCV requires at least 2 observations per subset (T >= 2*S), received T=${totalRows}, S=${numSubsets}`,
    );
  }

  const blockLen = Math.floor(totalRows / numSubsets);
  const observationsUsed = blockLen * numSubsets;
  const halfS = numSubsets / 2;
  const halfT = halfS * blockLen;

  // Step 1: Center each strategy column by its global mean over observationsUsed
  // to eliminate floating-point cancellation in block sum-of-squares.
  const colMean = new Float64Array(numStrategies);
  for (let t = 0; t < observationsUsed; t++) {
    const row = returnsMatrix[t];
    for (let n = 0; n < numStrategies; n++) {
      colMean[n] += row[n];
    }
  }
  for (let n = 0; n < numStrategies; n++) {
    colMean[n] /= observationsUsed;
  }

  // Step 2: Precompute block sufficient statistics (centered sum & centered sum-of-squares)
  const blockSum = Array.from({ length: numSubsets }, () => new Float64Array(numStrategies));
  const blockSumSq = Array.from({ length: numSubsets }, () => new Float64Array(numStrategies));
  const totalCenteredSum = new Float64Array(numStrategies);
  const totalCenteredSumSq = new Float64Array(numStrategies);

  for (let s = 0; s < numSubsets; s++) {
    const startRow = s * blockLen;
    const endRow = startRow + blockLen;
    const bSum = blockSum[s];
    const bSq = blockSumSq[s];
    for (let t = startRow; t < endRow; t++) {
      const row = returnsMatrix[t];
      for (let n = 0; n < numStrategies; n++) {
        const d = row[n] - colMean[n];
        bSum[n] += d;
        bSq[n] += d * d;
      }
    }
    for (let n = 0; n < numStrategies; n++) {
      totalCenteredSum[n] += bSum[n];
      totalCenteredSumSq[n] += bSq[n];
    }
  }

  // Step 3: Enumerate all K = C(S, S/2) combinations
  const combinations = generateCombinations(numSubsets, halfS);
  const numCombinations = combinations.length;
  const expectedComb = binomialCoeff(numSubsets, halfS);
  if (numCombinations !== expectedComb) {
    throw new Error(`Combination count mismatch: ${numCombinations} !== ${expectedComb}`);
  }

  const logits = new Array<number>(numCombinations);
  const isVsOosPairs = new Array<CscvPair>(numCombinations);
  const winnerIsArr = new Array<number>(numCombinations);
  const winnerOosArr = new Array<number>(numCombinations);
  const nonOptOosArr = new Array<number>(numCombinations);

  const isPerfBuf = new Array<number>(numStrategies);
  const oosPerfBuf = new Array<number>(numStrategies);

  // Track exact symmetry between IS and OOS performance multisets across all combinations
  const isStrategySum = new Float64Array(numStrategies);
  const oosStrategySum = new Float64Array(numStrategies);

  let pboCountStrict = 0;
  let pboCountInclusive = 0;
  let oosLossCount = 0;
  let sumWinnerIs = 0;
  let sumWinnerOos = 0;
  let sumNonOptOos = 0;

  for (let c = 0; c < numCombinations; c++) {
    const combo = combinations[c];
    let bestIsIdx = 0;
    let bestIsVal = -Infinity;
    let oosRowMeanSum = 0;

    for (let n = 0; n < numStrategies; n++) {
      let cIsSum = 0;
      let cIsSq = 0;
      for (let k = 0; k < halfS; k++) {
        const b = combo[k];
        cIsSum += blockSum[b][n];
        cIsSq += blockSumSq[b][n];
      }
      const cOosSum = totalCenteredSum[n] - cIsSum;
      const cOosSq = totalCenteredSumSq[n] - cIsSq;

      const isMean = colMean[n] + cIsSum / halfT;
      const oosMean = colMean[n] + cOosSum / halfT;

      let isMetricVal: number;
      let oosMetricVal: number;

      if (metric === 'mean') {
        isMetricVal = isMean * periodsPerYear;
        oosMetricVal = oosMean * periodsPerYear;
      } else {
        const isVar = Math.max(0, (cIsSq - (cIsSum * cIsSum) / halfT) / (halfT - 1));
        const oosVar = Math.max(0, (cOosSq - (cOosSum * cOosSum) / halfT) / (halfT - 1));
        const isStd = Math.sqrt(isVar);
        const oosStd = Math.sqrt(oosVar);
        isMetricVal = isStd > 1e-12 ? (isMean / isStd) * sqrtFreq : 0;
        oosMetricVal = oosStd > 1e-12 ? (oosMean / oosStd) * sqrtFreq : 0;
      }

      isPerfBuf[n] = isMetricVal;
      oosPerfBuf[n] = oosMetricVal;
      isStrategySum[n] += isMetricVal;
      oosStrategySum[n] += oosMetricVal;
      oosRowMeanSum += oosMetricVal;

      if (isMetricVal > bestIsVal) {
        bestIsVal = isMetricVal;
        bestIsIdx = n;
      }
    }

    const oosRanks = computeAscendingRanks(oosPerfBuf);
    const oosRank = oosRanks[bestIsIdx];
    const oosRankNorm = oosRank / (numStrategies + 1);
    const logit = Math.log(oosRankNorm / (1 - oosRankNorm));

    const winnerOos = oosPerfBuf[bestIsIdx];
    const oosNonOptMean = oosRowMeanSum / numStrategies;

    if (logit < -1e-12) pboCountStrict += 1;
    if (logit <= 1e-12) pboCountInclusive += 1;
    if (winnerOos < 0) oosLossCount += 1;

    logits[c] = logit;
    winnerIsArr[c] = bestIsVal;
    winnerOosArr[c] = winnerOos;
    nonOptOosArr[c] = oosNonOptMean;
    sumWinnerIs += bestIsVal;
    sumWinnerOos += winnerOos;
    sumNonOptOos += oosNonOptMean;

    isVsOosPairs[c] = {
      comboIndex: c,
      winnerIndex: bestIsIdx,
      isPerf: bestIsVal,
      oosPerf: winnerOos,
      oosNonOptMean,
      oosRank,
      oosRankNorm,
      logit,
    };
  }

  let symmetryCheckMaxDiff = 0;
  for (let n = 0; n < numStrategies; n++) {
    const diff = Math.abs(isStrategySum[n] - oosStrategySum[n]) / numCombinations;
    if (diff > symmetryCheckMaxDiff) symmetryCheckMaxDiff = diff;
  }

  // Step 4: Build logit histogram symmetrically around 0 so even bin counts align 0 on an exact bin edge
  let minLogit = Infinity;
  let maxLogit = -Infinity;
  for (let i = 0; i < logits.length; i++) {
    if (logits[i] < minLogit) minLogit = logits[i];
    if (logits[i] > maxLogit) maxLogit = logits[i];
  }
  const maxAbsLogit = Math.max(Math.abs(minLogit), Math.abs(maxLogit));
  const halfRange = Math.max(2.5, Math.ceil(maxAbsLogit * 2) / 2);
  const histLo = -halfRange;
  const histHi = halfRange;
  const binWidth = (histHi - histLo) / histogramBins;
  const binCounts = new Array<number>(histogramBins).fill(0);
  for (let i = 0; i < logits.length; i++) {
    const idx = clamp(Math.floor((logits[i] - histLo) / binWidth), 0, histogramBins - 1);
    binCounts[idx] += 1;
  }
  const logitHistogram: LogitHistogramBin[] = binCounts.map((count, idx) => {
    const binStart = histLo + idx * binWidth;
    const binEnd = binStart + binWidth;
    return {
      binStart,
      binEnd,
      binCenter: 0.5 * (binStart + binEnd),
      count,
      density: count / (numCombinations * binWidth),
    };
  });

  // Step 5: Compute SD1 and SD2 (Doc02 §3.4)
  const sortedOpt = [...winnerOosArr].sort((a, b) => a - b);
  const sortedNonOpt = [...nonOptOosArr].sort((a, b) => a - b);
  const gridMin = Math.min(sortedOpt[0], sortedNonOpt[0]);
  const gridMax = Math.max(sortedOpt[sortedOpt.length - 1], sortedNonOpt[sortedNonOpt.length - 1]);
  const gridCount = 48;
  const stepX = gridMax > gridMin ? (gridMax - gridMin) / (gridCount - 1) : 1;

  const empiricalCdf = (sortedArr: readonly number[], x: number): number => {
    let lo = 0;
    let hi = sortedArr.length;
    while (lo < hi) {
      const mid = (lo + hi) >>> 1;
      if (sortedArr[mid] <= x) lo = mid + 1;
      else hi = mid;
    }
    return lo / sortedArr.length;
  };

  const sdPoints: StochasticDominancePoint[] = [];
  let runningSd2 = 0;
  let prevDiff = 0;
  let minSd1Diff = Infinity;
  let minSd2 = Infinity;
  let maxSd2 = -Infinity;

  for (let g = 0; g < gridCount; g++) {
    const x = gridMin + g * stepX;
    const cdfOptimized = empiricalCdf(sortedOpt, x);
    const cdfNonOptimized = empiricalCdf(sortedNonOpt, x);
    const sd1Diff = cdfNonOptimized - cdfOptimized;
    if (g > 0) {
      runningSd2 += 0.5 * (prevDiff + sd1Diff) * stepX;
    }
    prevDiff = sd1Diff;
    if (sd1Diff < minSd1Diff) minSd1Diff = sd1Diff;
    if (runningSd2 < minSd2) minSd2 = runningSd2;
    if (runningSd2 > maxSd2) maxSd2 = runningSd2;
    sdPoints.push({ x, cdfOptimized, cdfNonOptimized, sd1Diff, sd2: runningSd2 });
  }

  return {
    numSubsets,
    numCombinations,
    numStrategies,
    observationsUsed,
    pbo: pboCountStrict / numCombinations,
    pboInclusive: pboCountInclusive / numCombinations,
    probOosLoss: oosLossCount / numCombinations,
    medianLogit: median(logits),
    meanWinnerIsPerf: sumWinnerIs / numCombinations,
    meanWinnerOosPerf: sumWinnerOos / numCombinations,
    meanNonOptOosPerf: sumNonOptOos / numCombinations,
    logits,
    logitHistogram,
    isVsOosPairs,
    degradationRegression: computeOls(winnerIsArr, winnerOosArr),
    stochasticDominance: {
      points: sdPoints,
      minSd1Diff,
      minSd2,
      maxSd2,
      holdsSd1: minSd1Diff >= -1e-9,
      holdsSd2: minSd2 >= -1e-9,
    },
    symmetryCheckMaxDiff,
  };
}

export type SyntheticMatrixMode = 'pure_noise' | 'dominant_alpha' | 'all_good';

export interface SyntheticMatrixInput {
  numPeriods: number;
  numStrategies: number;
  mode: SyntheticMatrixMode;
  periodsPerYear?: number;
  annualVol?: number;
  /** Annualized Sharpe of dominant strategy (in 'dominant_alpha') or all strategies (in 'all_good'). */
  alphaSharpeAnn?: number;
  seed?: number;
}

/**
 * Generates deterministic synthetic T x N strategy return matrices for CSCV interactive exploration
 * and automated boundary testing (pure noise, dominant alpha, and Doc02's "all-good pool" paradox).
 */
export function generateSyntheticStrategyMatrix(input: SyntheticMatrixInput): number[][] {
  const numPeriods = Math.max(16, Math.floor(input.numPeriods));
  const numStrategies = Math.max(2, Math.floor(input.numStrategies));
  const periodsPerYear = Math.max(1, input.periodsPerYear ?? 252);
  const annualVol = Math.max(0.01, input.annualVol ?? 0.15);
  const sigma = annualVol / Math.sqrt(periodsPerYear);
  const alphaSharpeAnn = input.alphaSharpeAnn ?? 2.2;
  const alphaDrift = (alphaSharpeAnn / Math.sqrt(periodsPerYear)) * sigma;
  const randNorm = createNormalSampler(input.seed ?? 101);

  const matrix: number[][] = Array.from({ length: numPeriods }, () =>
    new Array<number>(numStrategies),
  );

  for (let n = 0; n < numStrategies; n++) {
    let drift = 0;
    if (input.mode === 'dominant_alpha') {
      drift = n === 0 ? alphaDrift : 0;
    } else if (input.mode === 'all_good') {
      drift = alphaDrift;
    }
    for (let t = 0; t < numPeriods; t++) {
      matrix[t][n] = drift + sigma * randNorm();
    }
  }
  return matrix;
}

export interface ValidationComparisonInput {
  /** Number of candidate strategy attempts K tested during research (e.g., 1..150). */
  peekAttempts: number;
  /** True annualized Sharpe edge of candidate strategies (default 0 = pure noise). */
  trueEdgeSharpeAnn?: number;
  /** Optional strategy pool regime ('pure_noise' | 'dominant_alpha' | 'all_good'). */
  poolMode?: SyntheticMatrixMode;
  /** Length of initial in-sample training block (default 280). */
  isLength?: number;
  /** Length of holdout / validation block (default 200). */
  testLength?: number;
  /** Length of truly unseen future live block (default 240). */
  liveLength?: number;
  /** Walk-forward rolling train window length (default 160). */
  wfTrainLength?: number;
  /** Walk-forward step / test fold length (default 80). */
  wfStepLength?: number;
  /** Number of CSCV subsets S for PBO audit (default 8, must be even). */
  cscvSubsets?: number;
  periodsPerYear?: number;
  annualVol?: number;
  seed?: number;
}

export interface WalkForwardWindow {
  fold: number;
  trainStart: number;
  trainEnd: number;
  testStart: number;
  testEnd: number;
  winnerIndex: number;
  trainSharpeAnn: number;
  testSharpeAnn: number;
}

export interface ParadigmMetrics {
  selectedStrategyIndex: number;
  isSharpeAnn: number;
  testSharpeAnn: number;
  liveSharpeAnn: number;
  isMaxDrawdown: number;
  testMaxDrawdown: number;
  liveMaxDrawdown: number;
  /** Full timeline equity curve from t = 0 .. totalLength. */
  equityCurve: number[];
}

export interface ValidationComparisonResult {
  peekAttempts: number;
  trueEdgeSharpeAnn: number;
  boundaries: {
    isStart: number;
    isEnd: number;
    testStart: number;
    testEnd: number;
    liveStart: number;
    liveEnd: number;
  };
  /** Paradigm 1: Repeatedly peeking & tuning on the same Holdout set -> illusory Test Sharpe that crashes Live. */
  contaminatedHoldout: ParadigmMetrics;
  /** Paradigm 2: Strictly single clean Holdout (zero peeking) -> immediately exposes IS overfitting. */
  singleCleanHoldout: ParadigmMetrics;
  /** Paradigm 3: Strictly causal rolling Walk-Forward validation across sequential train/test folds. */
  walkForward: {
    windows: WalkForwardWindow[];
    avgTrainSharpeAnn: number;
    stitchedOosSharpeAnn: number;
    liveSharpeAnn: number;
    liveMaxDrawdown: number;
    stitchedOosEquityCurve: number[];
    liveEquityCurve: number[];
  };
  /** CSCV PBO audit over the pre-live [IS + Test] strategy matrix. */
  pboAudit: {
    pbo: number;
    probOosLoss: number;
    numSubsets: number;
    numCombinations: number;
    degradationSlope: number;
  };
}

function buildEquity(returns: readonly number[], startEquity = 1.0): number[] {
  const eq = new Array<number>(returns.length + 1);
  eq[0] = startEquity;
  for (let i = 0; i < returns.length; i++) {
    eq[i + 1] = eq[i] * Math.max(0.05, 1 + returns[i]);
  }
  return eq;
}

function sliceSharpeAnn(
  returns: readonly number[],
  start: number,
  end: number,
  sqrtFreq: number,
): number {
  const slice = returns.slice(start, end);
  return computeSampleMoments(slice).sharpePerPeriod * sqrtFreq;
}

/**
 * Timeline Split & Peek-Contamination Simulator (Lesson 7).
 *
 * Compares on the exact same candidate pool across [IS | Holdout Test | Unseen Future Live]:
 * 1. Contaminated Repeated Holdout (peeking K times at Test to select a winner that looks great in both IS & Test)
 * 2. Single Clean Holdout (lock #1 IS winner with zero Test peeking, evaluate once on Test, deploy Live)
 * 3. Rolling Walk-Forward Validation (causal rolling train/test folds -> stitched OOS + Live)
 * Also runs CSCV PBO on the pre-live matrix so the learner sees all diagnostics side-by-side.
 */
export function simulateValidationComparison(
  input: ValidationComparisonInput,
): ValidationComparisonResult {
  const peekAttempts = Math.max(2, Math.floor(input.peekAttempts));
  const trueEdgeSharpeAnn = input.trueEdgeSharpeAnn ?? 0;
  const isLength = Math.max(60, Math.floor(input.isLength ?? 280));
  const testLength = Math.max(60, Math.floor(input.testLength ?? 200));
  const liveLength = Math.max(60, Math.floor(input.liveLength ?? 240));
  const preLiveLength = isLength + testLength;
  const totalLength = preLiveLength + liveLength;

  const periodsPerYear = Math.max(1, input.periodsPerYear ?? 252);
  const sqrtFreq = Math.sqrt(periodsPerYear);
  const annualVol = Math.max(0.02, input.annualVol ?? 0.16);
  const sigma = annualVol / sqrtFreq;
  const driftPerBar = (trueEdgeSharpeAnn / sqrtFreq) * sigma;

  const randNorm = createNormalSampler(input.seed ?? 2026);

  // Generate K candidate strategy return streams over [0, totalLength)
  // Include slight common market factor (beta=0.25) plus strategy-specific idiosyncratic returns.
  const marketFactor = new Array<number>(totalLength);
  for (let t = 0; t < totalLength; t++) {
    marketFactor[t] = randNorm();
  }
  const factorWeight = 0.2;
  const idioWeight = Math.sqrt(1 - factorWeight * factorWeight);

  const strategyReturns: number[][] = Array.from({ length: peekAttempts }, () =>
    new Array<number>(totalLength),
  );
  for (let k = 0; k < peekAttempts; k++) {
    const arr = strategyReturns[k];
    // Pool regime determines whether all strategies share true alpha ('all_good') or only strategy 0 dominates
    const stratEdge =
      trueEdgeSharpeAnn > 0
        ? input.poolMode === 'all_good'
          ? driftPerBar
          : k === 0
            ? driftPerBar
            : driftPerBar * 0.25
        : 0;
    for (let t = 0; t < totalLength; t++) {
      arr[t] = stratEdge + sigma * (factorWeight * marketFactor[t] + idioWeight * randNorm());
    }
  }

  // Paradigm 2: Single Clean Holdout — select #1 on IS ONLY (zero Test peeking)
  let cleanWinnerIdx = 0;
  let cleanBestIs = -Infinity;
  for (let k = 0; k < peekAttempts; k++) {
    const isSr = sliceSharpeAnn(strategyReturns[k], 0, isLength, sqrtFreq);
    if (isSr > cleanBestIs) {
      cleanBestIs = isSr;
      cleanWinnerIdx = k;
    }
  }

  // Paradigm 1: Contaminated Repeated Holdout — researcher peeks at Test across all K attempts,
  // cherry-picking the candidate that looks strongest across IS AND Holdout Test!
  let contamWinnerIdx = 0;
  let contamBestScore = -Infinity;
  for (let k = 0; k < peekAttempts; k++) {
    const isSr = sliceSharpeAnn(strategyReturns[k], 0, isLength, sqrtFreq);
    const testSr = sliceSharpeAnn(strategyReturns[k], isLength, preLiveLength, sqrtFreq);
    // Researcher requires decent IS and maximizes Test Sharpe (classic holdout leakage/peeking)
    const score = 0.35 * isSr + 0.65 * testSr;
    if (score > contamBestScore) {
      contamBestScore = score;
      contamWinnerIdx = k;
    }
  }

  const buildParadigm = (idx: number): ParadigmMetrics => {
    const rets = strategyReturns[idx];
    const eq = buildEquity(rets, 1.0);
    return {
      selectedStrategyIndex: idx,
      isSharpeAnn: sliceSharpeAnn(rets, 0, isLength, sqrtFreq),
      testSharpeAnn: sliceSharpeAnn(rets, isLength, preLiveLength, sqrtFreq),
      liveSharpeAnn: sliceSharpeAnn(rets, preLiveLength, totalLength, sqrtFreq),
      isMaxDrawdown: computeMaxDrawdown(eq.slice(0, isLength + 1)).maxDrawdown,
      testMaxDrawdown: computeMaxDrawdown(eq.slice(isLength, preLiveLength + 1)).maxDrawdown,
      liveMaxDrawdown: computeMaxDrawdown(eq.slice(preLiveLength)).maxDrawdown,
      equityCurve: eq,
    };
  };

  // Paradigm 3: Rolling Walk-Forward Validation across [0, preLiveLength)
  const wfTrainLength = clamp(
    Math.floor(input.wfTrainLength ?? Math.floor(preLiveLength * 0.4)),
    40,
    preLiveLength - 20,
  );
  const wfStepLength = clamp(
    Math.floor(input.wfStepLength ?? Math.floor((preLiveLength - wfTrainLength) / 4)),
    20,
    preLiveLength - wfTrainLength,
  );

  const wfWindows: WalkForwardWindow[] = [];
  const stitchedOosReturns: number[] = [];
  let fold = 0;
  let cursor = wfTrainLength;
  let lastFoldWinnerIdx = cleanWinnerIdx;

  while (cursor < preLiveLength) {
    const trainStart = cursor - wfTrainLength;
    const trainEnd = cursor;
    const testStart = cursor;
    const testEnd = Math.min(preLiveLength, cursor + wfStepLength);

    let bestFoldIdx = 0;
    let bestFoldTrainSr = -Infinity;
    for (let k = 0; k < peekAttempts; k++) {
      const sr = sliceSharpeAnn(strategyReturns[k], trainStart, trainEnd, sqrtFreq);
      if (sr > bestFoldTrainSr) {
        bestFoldTrainSr = sr;
        bestFoldIdx = k;
      }
    }

    const foldTestSr = sliceSharpeAnn(strategyReturns[bestFoldIdx], testStart, testEnd, sqrtFreq);
    for (let t = testStart; t < testEnd; t++) {
      stitchedOosReturns.push(strategyReturns[bestFoldIdx][t]);
    }

    wfWindows.push({
      fold,
      trainStart,
      trainEnd,
      testStart,
      testEnd,
      winnerIndex: bestFoldIdx,
      trainSharpeAnn: bestFoldTrainSr,
      testSharpeAnn: foldTestSr,
    });

    lastFoldWinnerIdx = bestFoldIdx;
    cursor = testEnd;
    fold += 1;
  }

  // Final model chosen on the latest rolling train window [preLiveLength - wfTrainLength, preLiveLength)
  let finalWfIdx = lastFoldWinnerIdx;
  let bestFinalTrainSr = -Infinity;
  for (let k = 0; k < peekAttempts; k++) {
    const sr = sliceSharpeAnn(
      strategyReturns[k],
      preLiveLength - wfTrainLength,
      preLiveLength,
      sqrtFreq,
    );
    if (sr > bestFinalTrainSr) {
      bestFinalTrainSr = sr;
      finalWfIdx = k;
    }
  }

  const wfLiveReturns = strategyReturns[finalWfIdx].slice(preLiveLength, totalLength);
  const stitchedOosEquityCurve = buildEquity(stitchedOosReturns, 1.0);
  const liveEquityCurve = buildEquity(
    wfLiveReturns,
    stitchedOosEquityCurve[stitchedOosEquityCurve.length - 1],
  );
  const avgTrainSharpeAnn =
    wfWindows.length > 0
      ? wfWindows.reduce((acc, w) => acc + w.trainSharpeAnn, 0) / wfWindows.length
      : 0;

  // CSCV PBO audit over the pre-live [0, preLiveLength) T x K matrix
  const cscvSubsets = input.cscvSubsets ?? 8;
  const preLiveMatrix: number[][] = Array.from({ length: preLiveLength }, (_, t) => {
    const row = new Array<number>(peekAttempts);
    for (let k = 0; k < peekAttempts; k++) {
      row[k] = strategyReturns[k][t];
    }
    return row;
  });

  const cscv = computeCscvPbo({
    returnsMatrix: preLiveMatrix,
    numSubsets: cscvSubsets,
    periodsPerYear,
  });

  return {
    peekAttempts,
    trueEdgeSharpeAnn,
    boundaries: {
      isStart: 0,
      isEnd: isLength,
      testStart: isLength,
      testEnd: preLiveLength,
      liveStart: preLiveLength,
      liveEnd: totalLength,
    },
    contaminatedHoldout: buildParadigm(contamWinnerIdx),
    singleCleanHoldout: buildParadigm(cleanWinnerIdx),
    walkForward: {
      windows: wfWindows,
      avgTrainSharpeAnn,
      stitchedOosSharpeAnn: computeSampleMoments(stitchedOosReturns).sharpePerPeriod * sqrtFreq,
      liveSharpeAnn: computeSampleMoments(wfLiveReturns).sharpePerPeriod * sqrtFreq,
      liveMaxDrawdown: computeMaxDrawdown(liveEquityCurve).maxDrawdown,
      stitchedOosEquityCurve,
      liveEquityCurve,
    },
    pboAudit: {
      pbo: cscv.pbo,
      probOosLoss: cscv.probOosLoss,
      numSubsets: cscv.numSubsets,
      numCombinations: cscv.numCombinations,
      degradationSlope: cscv.degradationRegression.beta,
    },
  };
}
