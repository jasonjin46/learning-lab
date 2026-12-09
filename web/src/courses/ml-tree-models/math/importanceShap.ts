/**
 * Module 9 (Sim 9): Feature Importance Traps (Split vs Gain vs OOS Permutation)
 *                   & Exact Shapley / Kernel SHAP Engine
 *
 * Implements:
 *  - Three-track importance diagnostic exposing the high-cardinality noise trap
 *    (Split count vs Train Gain vs Out-of-Sample Permutation Importance)
 *  - Exact Shapley value solver (corrected [Doc05-SHAP, Eq. 8] factorial weights)
 *  - Exact Kernel SHAP solver ([Doc05-SHAP, Theorem 2] U-shaped kernel weights +
 *    exact equality-constrained weighted least squares via solveLinearSystem)
 *  - Official [Doc05-SHAP, Fig. 4A] Fever/Cough AND gate & [Fig. 4B] Max(5, 4, 0) benchmarks
 *  - Real 4-feature credit-risk small-tree waterfall SHAP explainer
 *
 * Zero React/DOM dependencies; deterministic via ./prng.
 */

import { createRng, mean, solveLinearSystem } from './prng';

// ---------------------------------------------------------------------------
// 1. Three-Track Feature Importance Diagnostic (Split vs Gain vs OOS Perm)
// ---------------------------------------------------------------------------

export interface ImportanceDiagnosticConfig {
  nTrain?: number;
  nVal?: number;
  /** Number of pure high-cardinality random noise features (default 2) */
  nNoiseFeatures?: number;
  /** Tree max depth (larger values exacerbate high-cardinality noise splits) */
  maxDepth?: number;
  minDataInLeaf?: number;
  nTrees?: number;
  learningRate?: number;
  lambdaL2?: number;
  /** Number of independent column shuffles per feature for OOS permutation */
  nPermutations?: number;
  noiseStd?: number;
  seed?: number;
}

export interface FeatureImportanceEntry {
  featureIndex: number;
  name: string;
  kind: 'binary-signal' | 'continuous-signal' | 'weak-signal' | 'high-card-noise';
  uniqueTrainValues: number;
  splitImportance: number;
  splitShare: number;
  gainImportance: number;
  /** Friedman square-root importance I_j = sqrt(Gain_j) */
  sqrtGainImportance: number;
  gainShare: number;
  oosPermutationImportance: number;
  oosPermutationStd: number;
  oosPermutationShare: number;
}

export interface ImportanceDiagnosticResult {
  features: FeatureImportanceEntry[];
  trainMse: number;
  valMse: number;
  totalSplits: number;
  totalGain: number;
  topBySplit: string;
  topByGain: string;
  topByPermutation: string;
}

interface DiagTreeNode {
  isLeaf: boolean;
  value: number;
  feature: number;
  threshold: number;
  left: DiagTreeNode | null;
  right: DiagTreeNode | null;
}

function fitDiagTree(
  X: readonly (readonly number[])[],
  residuals: readonly number[],
  indices: readonly number[],
  depth: number,
  maxDepth: number,
  minDataInLeaf: number,
  lambdaL2: number,
  splitCounts: number[],
  gainTotals: number[],
): DiagTreeNode {
  const n = indices.length;
  let sumR = 0;
  for (let i = 0; i < n; i++) sumR += residuals[indices[i]];
  const leafValue = sumR / (n + lambdaL2);

  if (depth >= maxDepth || n < 2 * minDataInLeaf) {
    return {
      isLeaf: true,
      value: leafValue,
      feature: -1,
      threshold: 0,
      left: null,
      right: null,
    };
  }

  const p = X[0].length;
  const parentScore = (sumR * sumR) / (n + lambdaL2);
  let bestGain = 1e-12;
  let bestFeature = -1;
  let bestThreshold = 0;

  const order = indices.slice();
  for (let f = 0; f < p; f++) {
    order.sort((a, b) => X[a][f] - X[b][f]);
    let sumL = 0;
    for (let i = 0; i < n - 1; i++) {
      const idx = order[i];
      sumL += residuals[idx];
      const nL = i + 1;
      const nR = n - nL;
      if (X[idx][f] === X[order[i + 1]][f]) continue;
      if (nL < minDataInLeaf || nR < minDataInLeaf) continue;

      const sumRight = sumR - sumL;
      const gain =
        0.5 *
        ((sumL * sumL) / (nL + lambdaL2) +
          (sumRight * sumRight) / (nR + lambdaL2) -
          parentScore);
      if (gain > bestGain) {
        bestGain = gain;
        bestFeature = f;
        bestThreshold = 0.5 * (X[idx][f] + X[order[i + 1]][f]);
      }
    }
  }

  if (bestFeature === -1) {
    return {
      isLeaf: true,
      value: leafValue,
      feature: -1,
      threshold: 0,
      left: null,
      right: null,
    };
  }

  splitCounts[bestFeature] += 1;
  gainTotals[bestFeature] += bestGain;

  const leftIdx: number[] = [];
  const rightIdx: number[] = [];
  for (let i = 0; i < n; i++) {
    const idx = indices[i];
    if (X[idx][bestFeature] <= bestThreshold) leftIdx.push(idx);
    else rightIdx.push(idx);
  }

  return {
    isLeaf: false,
    value: leafValue,
    feature: bestFeature,
    threshold: bestThreshold,
    left: fitDiagTree(
      X,
      residuals,
      leftIdx,
      depth + 1,
      maxDepth,
      minDataInLeaf,
      lambdaL2,
      splitCounts,
      gainTotals,
    ),
    right: fitDiagTree(
      X,
      residuals,
      rightIdx,
      depth + 1,
      maxDepth,
      minDataInLeaf,
      lambdaL2,
      splitCounts,
      gainTotals,
    ),
  };
}

function predictDiagTree(node: DiagTreeNode, x: readonly number[]): number {
  let curr = node;
  while (!curr.isLeaf) {
    curr = x[curr.feature] <= curr.threshold ? curr.left! : curr.right!;
  }
  return curr.value;
}

/**
 * Run a real three-track importance diagnostic on a synthetic dataset combining:
 *   - Feature 0: Binary strong signal (only 2 unique values -> capped split count!)
 *   - Feature 1: Continuous strong signal
 *   - Feature 2: Moderate continuous signal
 *   - Features 3..: High-cardinality pure white-noise columns (nTrain unique floats)
 */
export function runImportanceDiagnostic(
  config: ImportanceDiagnosticConfig = {},
): ImportanceDiagnosticResult {
  const nTrain = Math.max(40, Math.floor(config.nTrain ?? 240));
  const nVal = Math.max(40, Math.floor(config.nVal ?? 240));
  const nNoiseFeatures = Math.max(1, Math.floor(config.nNoiseFeatures ?? 2));
  const maxDepth = Math.max(1, Math.floor(config.maxDepth ?? 7));
  const minDataInLeaf = Math.max(1, Math.floor(config.minDataInLeaf ?? 2));
  const nTrees = Math.max(1, Math.floor(config.nTrees ?? 22));
  const learningRate = config.learningRate ?? 0.15;
  const lambdaL2 = Math.max(0, config.lambdaL2 ?? 0);
  const nPermutations = Math.max(3, Math.floor(config.nPermutations ?? 20));
  const noiseStd = Math.max(0.1, config.noiseStd ?? 1.2);
  const seed = config.seed ?? 42;

  const rng = createRng(seed);
  const p = 3 + nNoiseFeatures;

  const genSet = (n: number): { X: number[][]; y: number[] } => {
    const X: number[][] = new Array(n);
    const y: number[] = new Array(n);
    for (let i = 0; i < n; i++) {
      const bin = rng.next() < 0.5 ? 0 : 1;
      const cont = rng.normal();
      const weak = rng.normal();
      const row = [bin, cont, weak];
      for (let k = 0; k < nNoiseFeatures; k++) {
        row.push(rng.normal());
      }
      const signal =
        3.2 * (bin === 1 ? 1 : -1) +
        2.1 * Math.sin(1.25 * cont) +
        0.75 * cont +
        0.85 * weak;
      X[i] = row;
      y[i] = signal + noiseStd * rng.normal();
    }
    return { X, y };
  };

  const train = genSet(nTrain);
  const val = genSet(nVal);

  const f0 = mean(train.y);
  const trainPreds = new Float64Array(nTrain).fill(f0);
  const residuals = new Array<number>(nTrain);
  const allTrainIdx = Array.from({ length: nTrain }, (_, i) => i);

  const splitCounts = new Array<number>(p).fill(0);
  const gainTotals = new Array<number>(p).fill(0);
  const trees: DiagTreeNode[] = [];

  for (let m = 0; m < nTrees; m++) {
    for (let i = 0; i < nTrain; i++) {
      residuals[i] = train.y[i] - trainPreds[i];
    }
    const tree = fitDiagTree(
      train.X,
      residuals,
      allTrainIdx,
      0,
      maxDepth,
      minDataInLeaf,
      lambdaL2,
      splitCounts,
      gainTotals,
    );
    trees.push(tree);
    for (let i = 0; i < nTrain; i++) {
      trainPreds[i] += learningRate * predictDiagTree(tree, train.X[i]);
    }
  }

  const predictEnsemble = (x: readonly number[]): number => {
    let pred = f0;
    for (let m = 0; m < trees.length; m++) {
      pred += learningRate * predictDiagTree(trees[m], x);
    }
    return pred;
  };

  const computeMse = (
    X: readonly (readonly number[])[],
    y: readonly number[],
  ): number => {
    let sum = 0;
    for (let i = 0; i < X.length; i++) {
      const d = y[i] - predictEnsemble(X[i]);
      sum += d * d;
    }
    return sum / X.length;
  };

  const trainMse = computeMse(train.X, train.y);
  const valMse = computeMse(val.X, val.y);

  // Out-of-sample permutation importance on independent validation set
  const permMeans = new Array<number>(p).fill(0);
  const permStds = new Array<number>(p).fill(0);
  const permRng = createRng(seed + 999);
  const valCopy = val.X.map((row) => row.slice());

  for (let f = 0; f < p; f++) {
    const origCol = val.X.map((row) => row[f]);
    const deltas: number[] = new Array(nPermutations);
    for (let r = 0; r < nPermutations; r++) {
      const shuffledCol = permRng.shuffle(origCol);
      for (let i = 0; i < nVal; i++) {
        valCopy[i][f] = shuffledCol[i];
      }
      const permMse = computeMse(valCopy, val.y);
      deltas[r] = permMse - valMse;
    }
    // Restore original column
    for (let i = 0; i < nVal; i++) {
      valCopy[i][f] = origCol[i];
    }
    const avgDelta = mean(deltas);
    let sq = 0;
    for (let r = 0; r < nPermutations; r++) {
      const d = deltas[r] - avgDelta;
      sq += d * d;
    }
    permMeans[f] = avgDelta;
    permStds[f] = Math.sqrt(sq / nPermutations);
  }

  const totalSplits = splitCounts.reduce((a, b) => a + b, 0);
  const totalGain = gainTotals.reduce((a, b) => a + b, 0);
  const totalPosPerm = permMeans.reduce((a, b) => a + Math.max(0, b), 0);

  const features: FeatureImportanceEntry[] = [];
  for (let f = 0; f < p; f++) {
    const uniqueVals = new Set<number>();
    for (let i = 0; i < nTrain; i++) uniqueVals.add(train.X[i][f]);

    let name: string;
    let kind: FeatureImportanceEntry['kind'];
    if (f === 0) {
      name = 'binary_signal';
      kind = 'binary-signal';
    } else if (f === 1) {
      name = 'continuous_signal';
      kind = 'continuous-signal';
    } else if (f === 2) {
      name = 'weak_signal';
      kind = 'weak-signal';
    } else {
      name = `high_card_noise_${f - 2}`;
      kind = 'high-card-noise';
    }

    features.push({
      featureIndex: f,
      name,
      kind,
      uniqueTrainValues: uniqueVals.size,
      splitImportance: splitCounts[f],
      splitShare: totalSplits > 0 ? splitCounts[f] / totalSplits : 0,
      gainImportance: gainTotals[f],
      sqrtGainImportance: Math.sqrt(Math.max(0, gainTotals[f])),
      gainShare: totalGain > 0 ? gainTotals[f] / totalGain : 0,
      oosPermutationImportance: permMeans[f],
      oosPermutationStd: permStds[f],
      oosPermutationShare:
        totalPosPerm > 0 ? Math.max(0, permMeans[f]) / totalPosPerm : 0,
    });
  }

  const bestName = (selector: (e: FeatureImportanceEntry) => number): string => {
    let best = features[0];
    for (let i = 1; i < features.length; i++) {
      if (selector(features[i]) > selector(best)) best = features[i];
    }
    return best.name;
  };

  return {
    features,
    trainMse,
    valMse,
    totalSplits,
    totalGain,
    topBySplit: bestName((e) => e.splitImportance),
    topByGain: bestName((e) => e.gainImportance),
    topByPermutation: bestName((e) => e.oosPermutationImportance),
  };
}

// ---------------------------------------------------------------------------
// 2. Exact Shapley Value Solver (Corrected Eq. 8) & Kernel SHAP (Theorem 2)
// ---------------------------------------------------------------------------

export interface ShapleyResult {
  /** Expected baseline phi_0 = v(empty) */
  baseValue: number;
  /** Feature attributions phi_1 .. phi_M */
  values: number[];
  /** Full coalition output v(N) */
  prediction: number;
  /** Local accuracy residual |baseValue + sum(values) - prediction| */
  sumCheckError: number;
}

export type CoalitionValueFn = (present: readonly boolean[]) => number;

function factorialTable(maxN: number): number[] {
  const fact = new Array<number>(maxN + 1).fill(1);
  for (let i = 2; i <= maxN; i++) {
    fact[i] = fact[i - 1] * i;
  }
  return fact;
}

function binomial(n: number, k: number, fact: readonly number[]): number {
  if (k < 0 || k > n) return 0;
  return fact[n] / (fact[k] * fact[n - k]);
}

function maskToBooleans(mask: number, M: number): boolean[] {
  const arr = new Array<boolean>(M);
  for (let i = 0; i < M; i++) {
    arr[i] = ((mask >>> i) & 1) === 1;
  }
  return arr;
}

function popcount(mask: number): number {
  let c = 0;
  let v = mask;
  while (v > 0) {
    v &= v - 1;
    c++;
  }
  return c;
}

/**
 * Exact Shapley value solver for M <= 12 (designed for M <= 8 interactive models),
 * implementing the corrected [Doc05-SHAP, Eq. 8] factorial weights:
 *   phi_i = sum_{S subseteq N\{i}} [ |S|! * (M - |S| - 1)! / M! ] * [ v(S U {i}) - v(S) ]
 */
export function computeExactShapley(
  M: number,
  valueFn: CoalitionValueFn,
): ShapleyResult {
  const numFeats = Math.floor(M);
  if (numFeats < 0 || numFeats > 12) {
    throw new Error(`computeExactShapley supports 0 <= M <= 12 (got M=${M})`);
  }
  if (numFeats === 0) {
    const v0 = valueFn([]);
    return { baseValue: v0, values: [], prediction: v0, sumCheckError: 0 };
  }

  const totalMasks = 1 << numFeats;
  const vCache = new Float64Array(totalMasks);
  for (let mask = 0; mask < totalMasks; mask++) {
    vCache[mask] = valueFn(maskToBooleans(mask, numFeats));
  }

  const fact = factorialTable(numFeats);
  const denom = fact[numFeats];
  const values = new Array<number>(numFeats).fill(0);

  for (let i = 0; i < numFeats; i++) {
    const bit = 1 << i;
    let phi = 0;
    for (let mask = 0; mask < totalMasks; mask++) {
      if ((mask & bit) !== 0) continue; // Only iterate S not containing i
      const s = popcount(mask);
      const weight = (fact[s] * fact[numFeats - s - 1]) / denom;
      phi += weight * (vCache[mask | bit] - vCache[mask]);
    }
    values[i] = phi;
  }

  const baseValue = vCache[0];
  const prediction = vCache[totalMasks - 1];
  const sumVals = values.reduce((a, b) => a + b, 0);

  return {
    baseValue,
    values,
    prediction,
    sumCheckError: Math.abs(baseValue + sumVals - prediction),
  };
}

/**
 * Exact Kernel SHAP U-shaped weighting kernel ([Doc05-SHAP, Theorem 2]):
 *   pi(s) = (M - 1) / [ C(M, s) * s * (M - s) ]   for 1 <= s <= M - 1
 *   pi(0) = pi(M) = Infinity  (enforcing exact baseline & efficiency constraints)
 */
export function computeKernelShapWeight(
  M: number,
  coalitionSize: number,
): number {
  const numFeats = Math.floor(M);
  const s = Math.floor(coalitionSize);
  if (numFeats <= 0) return 0;
  if (s <= 0 || s >= numFeats) return Number.POSITIVE_INFINITY;
  const fact = factorialTable(numFeats);
  const comb = binomial(numFeats, s, fact);
  return (numFeats - 1) / (comb * s * (numFeats - s));
}

/**
 * Exact Kernel SHAP solver using Theorem 2 U-shaped weights and algebraic
 * equality-constraint elimination solved via `solveLinearSystem`.
 * Recovers exact Shapley values to < 1e-12 (well within the < 1e-9 requirement).
 */
export function solveKernelShap(
  M: number,
  valueFn: CoalitionValueFn,
): ShapleyResult {
  const numFeats = Math.floor(M);
  if (numFeats < 0 || numFeats > 12) {
    throw new Error(`solveKernelShap supports 0 <= M <= 12 (got M=${M})`);
  }
  if (numFeats === 0) {
    const v0 = valueFn([]);
    return { baseValue: v0, values: [], prediction: v0, sumCheckError: 0 };
  }

  const totalMasks = 1 << numFeats;
  const vCache = new Float64Array(totalMasks);
  for (let mask = 0; mask < totalMasks; mask++) {
    vCache[mask] = valueFn(maskToBooleans(mask, numFeats));
  }

  const baseValue = vCache[0];
  const prediction = vCache[totalMasks - 1];
  const totalDelta = prediction - baseValue;

  if (numFeats === 1) {
    return {
      baseValue,
      values: [totalDelta],
      prediction,
      sumCheckError: 0,
    };
  }

  // Eliminate phi_{M-1} = totalDelta - sum_{j=0..M-2} phi_j
  // Reduced normal equations over all interior coalitions 1 <= |z| <= M - 1:
  //   zTilde_j = z_j - z_{M-1},  yTilde(z) = v(z) - baseValue - z_{M-1} * totalDelta
  const dim = numFeats - 1;
  const A: number[][] = Array.from({ length: dim }, () =>
    new Array<number>(dim).fill(0),
  );
  const b = new Array<number>(dim).fill(0);
  const zTilde = new Float64Array(dim);

  // Precompute U-shaped kernel weight per coalition size s = 1 .. M - 1
  const weightBySize = new Float64Array(numFeats);
  for (let s = 1; s < numFeats; s++) {
    weightBySize[s] = computeKernelShapWeight(numFeats, s);
  }

  const lastBit = 1 << (numFeats - 1);
  for (let mask = 1; mask < totalMasks - 1; mask++) {
    const s = popcount(mask);
    const w = weightBySize[s];
    const zLast = (mask & lastBit) !== 0 ? 1 : 0;
    const yTilde = vCache[mask] - baseValue - zLast * totalDelta;

    for (let j = 0; j < dim; j++) {
      const zj = ((mask >>> j) & 1) === 1 ? 1 : 0;
      zTilde[j] = zj - zLast;
    }

    for (let i = 0; i < dim; i++) {
      const wi = w * zTilde[i];
      b[i] += wi * yTilde;
      for (let j = i; j < dim; j++) {
        A[i][j] += wi * zTilde[j];
      }
    }
  }

  for (let i = 0; i < dim; i++) {
    for (let j = 0; j < i; j++) {
      A[i][j] = A[j][i];
    }
  }

  const solvedPrefix = solveLinearSystem(A, b);
  let prefixSum = 0;
  for (let j = 0; j < dim; j++) prefixSum += solvedPrefix[j];
  const values = [...solvedPrefix, totalDelta - prefixSum];
  const sumVals = values.reduce((acc, v) => acc + v, 0);

  return {
    baseValue,
    values,
    prediction,
    sumCheckError: Math.abs(baseValue + sumVals - prediction),
  };
}

// ---------------------------------------------------------------------------
// 3. Official [Doc05-SHAP, Fig. 4A & 4B] Benchmarks & Real 4-Feature Waterfall
// ---------------------------------------------------------------------------

export interface BenchmarkShapComparison {
  name: string;
  featureNames: string[];
  exact: ShapleyResult;
  kernel: ShapleyResult;
  maxAbsDiff: number;
}

/**
 * [Doc05-SHAP, Fig. 4A] Non-monotonic sickness score benchmark:
 *   f(empty) = 0, f({Fever}) = 5, f({Cough}) = 5, f({Fever, Cough}) = 2,
 *   Congestion is completely irrelevant (f(S U {Cong}) = f(S)).
 *   At x = {Fever, Cough, Congestion} (output 2.0):
 *     phi_Fever = phi_Cough = 0.5*(5 - 0) + 0.5*(2 - 5) = +1.0, phi_Congestion = 0.0.
 *   Note: Local 1-bit perturbation around {Fever, Cough} jumps 2 -> 5 (local slope -3),
 *   which is why LIME outputs negative weights (~ -1.15) in Fig. 4A.
 */
export function evaluateFig4ASicknessScore(present: readonly boolean[]): number {
  if (present[0] && present[1]) return 2.0;
  if (present[0] || present[1]) return 5.0;
  return 0.0;
}

export function evaluateFeverCoughBenchmark(): BenchmarkShapComparison {
  const valueFn: CoalitionValueFn = evaluateFig4ASicknessScore;
  const exact = computeExactShapley(3, valueFn);
  const kernel = solveKernelShap(3, valueFn);
  const maxAbsDiff = Math.max(
    ...exact.values.map((v, i) => Math.abs(v - kernel.values[i])),
  );
  return {
    name: 'SHAP Fig. 4A: Non-Monotonic Sickness Score (Fever / Cough)',
    featureNames: ['Fever', 'Cough', 'Congestion'],
    exact,
    kernel,
    maxAbsDiff,
  };
}

/**
 * [Doc05-SHAP, Fig. 4B] Max(x1, x2, x3) benchmark (default inputs [5, 4, 0]):
 *   v(S) = max_{i in S} x_i (with v(empty) = 0).
 *   For [5, 4, 0]: Exact SHAP = [3.0, 2.0, 0.0], sum = 5.0.
 */
export function evaluateMaxGateBenchmark(
  inputs: readonly [number, number, number] = [5, 4, 0],
): BenchmarkShapComparison {
  const valueFn: CoalitionValueFn = (present) => {
    let m = 0;
    for (let i = 0; i < 3; i++) {
      if (present[i] && inputs[i] > m) m = inputs[i];
    }
    return m;
  };
  const exact = computeExactShapley(3, valueFn);
  const kernel = solveKernelShap(3, valueFn);
  const maxAbsDiff = Math.max(
    ...exact.values.map((v, i) => Math.abs(v - kernel.values[i])),
  );
  return {
    name: `SHAP Fig. 4B: max(${inputs.join(', ')})`,
    featureNames: ['x1', 'x2', 'x3'],
    exact,
    kernel,
    maxAbsDiff,
  };
}

export interface WaterfallStep {
  featureIndex: number;
  featureName: string;
  featureValue: number;
  shapValue: number;
  cumulativeBefore: number;
  cumulativeAfter: number;
}

export interface SmallTreeShapExplanation {
  featureNames: string[];
  sample: number[];
  baseValue: number;
  prediction: number;
  exactShap: ShapleyResult;
  kernelShap: ShapleyResult;
  kernelShapMaxDiff: number;
  waterfallSteps: WaterfallStep[];
  kernelWeightsBySize: { coalitionSize: number; weight: number }[];
}

export interface SmallTreeExplainerConfig {
  nBackground?: number;
  maxDepth?: number;
  nTrees?: number;
  seed?: number;
}

/**
 * Train a real 4-feature credit-risk small GBDT on synthetic background data
 * and compute an exact interventional Shapley + Kernel SHAP waterfall explanation
 * for any user-selected 4-feature sample `[income, debtRatio, creditHistory, randomNoise]`.
 */
export function explainSmallTreePrediction(
  sample: readonly [number, number, number, number] = [1.2, 0.8, 1.0, 0.5],
  config: SmallTreeExplainerConfig = {},
): SmallTreeShapExplanation {
  const nBg = Math.max(40, Math.floor(config.nBackground ?? 120));
  const maxDepth = Math.max(2, Math.floor(config.maxDepth ?? 3));
  const nTrees = Math.max(1, Math.floor(config.nTrees ?? 8));
  const seed = config.seed ?? 77;
  const featureNames = ['Income', 'DebtRatio', 'CreditHistory', 'RandomNoise'];

  const rng = createRng(seed);
  const XBg: number[][] = new Array(nBg);
  const yBg: number[] = new Array(nBg);

  for (let i = 0; i < nBg; i++) {
    const income = rng.normal(); // higher income -> lower risk
    const debtRatio = rng.normal(); // higher debt ratio -> higher risk
    const creditHistory = rng.normal(); // better history -> lower risk
    const randomNoise = rng.normal(); // pure irrelevant noise
    XBg[i] = [income, debtRatio, creditHistory, randomNoise];
    // Nonlinear interaction risk score
    const trueRisk =
      50 -
      10 * income +
      12 * debtRatio -
      8 * creditHistory +
      6 * (debtRatio > 0.5 && income < 0 ? 1 : 0) +
      2.0 * rng.normal();
    yBg[i] = trueRisk;
  }

  const f0 = mean(yBg);
  const preds = new Float64Array(nBg).fill(f0);
  const residuals = new Array<number>(nBg);
  const allIdx = Array.from({ length: nBg }, (_, i) => i);
  const dummySplits = [0, 0, 0, 0];
  const dummyGains = [0, 0, 0, 0];
  const lr = 0.25;
  const trees: DiagTreeNode[] = [];

  for (let m = 0; m < nTrees; m++) {
    for (let i = 0; i < nBg; i++) residuals[i] = yBg[i] - preds[i];
    const tree = fitDiagTree(
      XBg,
      residuals,
      allIdx,
      0,
      maxDepth,
      6,
      2.0,
      dummySplits,
      dummyGains,
    );
    trees.push(tree);
    for (let i = 0; i < nBg; i++) {
      preds[i] += lr * predictDiagTree(tree, XBg[i]);
    }
  }

  const predictModel = (x: readonly number[]): number => {
    let out = f0;
    for (let m = 0; m < trees.length; m++) {
      out += lr * predictDiagTree(trees[m], x);
    }
    return out;
  };

  // Interventional marginal coalition value v(S) = E_{X_bg}[ f(sample_S, X_bg_{~S}) ]
  const hybrid = [0, 0, 0, 0];
  const valueFn: CoalitionValueFn = (present) => {
    let sum = 0;
    for (let b = 0; b < nBg; b++) {
      const bgRow = XBg[b];
      for (let j = 0; j < 4; j++) {
        hybrid[j] = present[j] ? sample[j] : bgRow[j];
      }
      sum += predictModel(hybrid);
    }
    return sum / nBg;
  };

  const exactShap = computeExactShapley(4, valueFn);
  const kernelShap = solveKernelShap(4, valueFn);
  const kernelShapMaxDiff = Math.max(
    ...exactShap.values.map((v, i) => Math.abs(v - kernelShap.values[i])),
  );

  // Order waterfall by descending |shapValue| for clean visual reading
  const order = [0, 1, 2, 3].sort(
    (a, b) => Math.abs(exactShap.values[b]) - Math.abs(exactShap.values[a]),
  );
  const waterfallSteps: WaterfallStep[] = [];
  let running = exactShap.baseValue;
  for (let k = 0; k < order.length; k++) {
    const fIdx = order[k];
    const delta = exactShap.values[fIdx];
    const nextVal = running + delta;
    waterfallSteps.push({
      featureIndex: fIdx,
      featureName: featureNames[fIdx],
      featureValue: sample[fIdx],
      shapValue: delta,
      cumulativeBefore: running,
      cumulativeAfter: nextVal,
    });
    running = nextVal;
  }

  const kernelWeightsBySize = [1, 2, 3].map((s) => ({
    coalitionSize: s,
    weight: computeKernelShapWeight(4, s),
  }));

  return {
    featureNames,
    sample: [...sample],
    baseValue: exactShap.baseValue,
    prediction: exactShap.prediction,
    exactShap,
    kernelShap,
    kernelShapMaxDiff,
    waterfallSteps,
    kernelWeightsBySize,
  };
}
