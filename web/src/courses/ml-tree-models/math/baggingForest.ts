/**
 * Sim 4 (Module 4): Bagging, Out-of-Bag (OOB) Estimation & Random Forest Decorrelation Engine.
 *
 * Implements:
 *  - Exact analytical bagging variance formula: rho * sigma^2 + ((1 - rho) / B) * sigma^2
 *  - Exact analytical bootstrap OOB probability: (1 - 1/n)^n -> e^-1
 *  - Exact classification vote aggregation (Majority Vote vs Average Probability, reproducing ISLP Ch.8 Ex.5)
 *  - Real multi-feature Bootstrap + Random Subspace CART Forest engine supporting both regression and classification
 *  - Real-time OOB error curve, test error curve, empirical pairwise tree correlation & tree variance
 *
 * Grounded in [Doc01-ISLP, §5.2, §8.2.1–8.2.2, Ch.5 Ex.2, Ch.8 Ex.5, Fig. 8.8–8.10].
 */

import { createRng, mean, sigmoid, type SeededRng } from './prng';

export type ForestTask = 'regression' | 'classification';

/**
 * Exact correlated ensemble variance formula [Doc01-ISLP, §8.2.1–8.2.2]:
 *   Var( (1/B) * sum_{b=1}^B f_b(x) ) = rho * sigma2 + ((1 - rho) / B) * sigma2
 */
export function baggingVariance(sigma2: number, rho: number, B: number): number {
  const safeB = Math.max(1, B);
  return rho * sigma2 + ((1 - rho) / safeB) * sigma2;
}

/**
 * Exact probability that a given training observation is omitted from a single
 * bootstrap sample of size n drawn with replacement: (1 - 1/n)^n -> e^{-1} ≈ 0.367879.
 */
export function theoreticalOobRate(n: number): number {
  if (n <= 1) return 0;
  return Math.pow(1 - 1 / n, n);
}

export interface VoteAggregationResult {
  majorityVoteClass: 0 | 1;
  majorityVotesFor1: number;
  totalVotes: number;
  averageProb: number;
  averageProbClass: 0 | 1;
  disagrees: boolean;
}

/**
 * Compare Majority Vote vs Average Probability classification aggregation.
 * Reproduces ISLP Ch.8 Ex.5 reversal on [0.1, 0.15, 0.2, 0.2, 0.55, 0.6, 0.6, 0.65, 0.7, 0.75].
 */
export function aggregateVotes(
  probs: readonly number[],
  threshold = 0.5,
): VoteAggregationResult {
  const totalVotes = probs.length;
  if (totalVotes === 0) {
    return {
      majorityVoteClass: 0,
      majorityVotesFor1: 0,
      totalVotes: 0,
      averageProb: 0,
      averageProbClass: 0,
      disagrees: false,
    };
  }

  let votesFor1 = 0;
  let sumProb = 0;
  for (let i = 0; i < totalVotes; i++) {
    const p = probs[i];
    sumProb += p;
    if (p > threshold) votesFor1 += 1;
  }

  const averageProb = sumProb / totalVotes;
  const majorityVoteClass: 0 | 1 = votesFor1 > totalVotes / 2 ? 1 : 0;
  const averageProbClass: 0 | 1 = averageProb > threshold ? 1 : 0;

  return {
    majorityVoteClass,
    majorityVotesFor1: votesFor1,
    totalVotes,
    averageProb,
    averageProbClass,
    disagrees: majorityVoteClass !== averageProbClass,
  };
}

// ---------------------------------------------------------------------------
// Real Multi-Feature Tabular CART Tree with Random Feature Subspace Selection
// ---------------------------------------------------------------------------

interface MultiFeatureTreeNode {
  isLeaf: boolean;
  /** Mean y for regression, or P(Y=1) for binary classification */
  value: number;
  featureIndex?: number;
  threshold?: number;
  left?: MultiFeatureTreeNode;
  right?: MultiFeatureTreeNode;
}

function buildRandomSubspaceTree(
  X: readonly (readonly number[])[],
  y: readonly number[],
  sampleIndices: readonly number[],
  nFeatures: number,
  maxFeatures: number,
  task: ForestTask,
  maxDepth: number,
  minSamplesLeaf: number,
  rng: SeededRng,
): MultiFeatureTreeNode {
  const effMaxFeatures = Math.max(1, Math.min(nFeatures, Math.floor(maxFeatures)));

  const buildNode = (indices: readonly number[], depth: number): MultiFeatureTreeNode => {
    const n = indices.length;
    let sumY = 0;
    for (let i = 0; i < n; i++) sumY += y[indices[i]];
    const avgY = n > 0 ? sumY / n : 0;

    if (depth >= maxDepth || n < 2 * minSamplesLeaf) {
      return { isLeaf: true, value: avgY };
    }

    // Check if pure / zero variance
    let parentImpurity = 0;
    if (task === 'classification') {
      parentImpurity = 2 * avgY * (1 - avgY);
    } else {
      let ss = 0;
      for (let i = 0; i < n; i++) {
        const d = y[indices[i]] - avgY;
        ss += d * d;
      }
      parentImpurity = ss / n;
    }

    if (parentImpurity <= 1e-12) {
      return { isLeaf: true, value: avgY };
    }

    // Random feature subset at EVERY node split (core Random Forest decorrelation mechanism!)
    const candidateFeatures =
      effMaxFeatures === nFeatures
        ? Array.from({ length: nFeatures }, (_, j) => j)
        : rng.sampleWithoutReplacement(nFeatures, effMaxFeatures);

    let bestGain = 1e-12;
    let bestFeature = -1;
    let bestThreshold = 0;

    const totalC1 = task === 'classification' ? Math.round(sumY) : 0;

    for (let fi = 0; fi < candidateFeatures.length; fi++) {
      const feat = candidateFeatures[fi];
      const sorted = indices.slice().sort((a, b) => X[a][feat] - X[b][feat]);

      if (task === 'classification') {
        let leftC1 = 0;
        for (let i = 0; i < n - 1; i++) {
          if (y[sorted[i]] >= 0.5) leftC1 += 1;
          const vCurr = X[sorted[i]][feat];
          const vNext = X[sorted[i + 1]][feat];
          if (vNext - vCurr <= 1e-12) continue;

          const leftN = i + 1;
          const rightN = n - leftN;
          if (leftN < minSamplesLeaf || rightN < minSamplesLeaf) continue;

          const rightC1 = totalC1 - leftC1;
          const pL = leftC1 / leftN;
          const pR = rightC1 / rightN;
          const weightedGini =
            (leftN / n) * (2 * pL * (1 - pL)) + (rightN / n) * (2 * pR * (1 - pR));
          const gain = parentImpurity - weightedGini;

          if (gain > bestGain + 1e-14) {
            bestGain = gain;
            bestFeature = feat;
            bestThreshold = 0.5 * (vCurr + vNext);
          }
        }
      } else {
        // Numerically stable centered sum reduction: gain = (sumL_c^2 / nL + sumR_c^2 / nR) / n
        let leftCenteredSum = 0;
        for (let i = 0; i < n - 1; i++) {
          leftCenteredSum += y[sorted[i]] - avgY;
          const vCurr = X[sorted[i]][feat];
          const vNext = X[sorted[i + 1]][feat];
          if (vNext - vCurr <= 1e-12) continue;

          const leftN = i + 1;
          const rightN = n - leftN;
          if (leftN < minSamplesLeaf || rightN < minSamplesLeaf) continue;

          const gain =
            (leftCenteredSum * leftCenteredSum) * (1 / leftN + 1 / rightN) / n;

          if (gain > bestGain + 1e-14) {
            bestGain = gain;
            bestFeature = feat;
            bestThreshold = 0.5 * (vCurr + vNext);
          }
        }
      }
    }

    if (bestFeature < 0) {
      return { isLeaf: true, value: avgY };
    }

    const leftIdx: number[] = [];
    const rightIdx: number[] = [];
    for (let i = 0; i < n; i++) {
      const idx = indices[i];
      if (X[idx][bestFeature] <= bestThreshold) {
        leftIdx.push(idx);
      } else {
        rightIdx.push(idx);
      }
    }

    if (leftIdx.length < minSamplesLeaf || rightIdx.length < minSamplesLeaf) {
      return { isLeaf: true, value: avgY };
    }

    return {
      isLeaf: false,
      value: avgY,
      featureIndex: bestFeature,
      threshold: bestThreshold,
      left: buildNode(leftIdx, depth + 1),
      right: buildNode(rightIdx, depth + 1),
    };
  };

  return buildNode(sampleIndices, 0);
}

function predictRandomSubspaceTree(
  root: MultiFeatureTreeNode,
  row: readonly number[],
): number {
  let curr = root;
  while (
    !curr.isLeaf &&
    curr.left &&
    curr.right &&
    curr.featureIndex !== undefined &&
    curr.threshold !== undefined
  ) {
    curr = row[curr.featureIndex] <= curr.threshold ? curr.left : curr.right;
  }
  return curr.value;
}

// ---------------------------------------------------------------------------
// Synthetic Multi-Feature Tabular Datasets
// ---------------------------------------------------------------------------

export type ForestDatasetPreset =
  | 'dominant_correlated'
  | 'high_dim_correlated'
  | 'compact_signal';

export interface ForestDataset {
  preset: ForestDatasetPreset;
  task: ForestTask;
  nFeatures: number;
  featureNames: string[];
  xTrain: number[][];
  yTrain: number[];
  trueTrainY: number[];
  xTest: number[][];
  yTest: number[];
  trueTestY: number[];
}

export function generateForestDataset(
  preset: ForestDatasetPreset = 'dominant_correlated',
  options?: {
    task?: ForestTask;
    nTrain?: number;
    nTest?: number;
    noiseStd?: number;
    seed?: number;
  },
): ForestDataset {
  const task: ForestTask = options?.task ?? 'regression';
  const nTrain = Math.max(30, Math.floor(options?.nTrain ?? 160));
  const nTest = Math.max(40, Math.floor(options?.nTest ?? 180));
  const noiseStd = Math.max(0, options?.noiseStd ?? 0.9);
  const seed = options?.seed ?? 2025;
  const rng = createRng(seed);

  const nFeatures =
    preset === 'high_dim_correlated' ? 16 : preset === 'compact_signal' ? 6 : 12;

  const featureNames = Array.from({ length: nFeatures }, (_, j) => `x${j + 1}`);

  const sampleSplit = (n: number): { X: number[][]; y: number[]; trueY: number[] } => {
    const X: number[][] = new Array(n);
    const y: number[] = new Array(n);
    const trueY: number[] = new Array(n);

    for (let i = 0; i < n; i++) {
      const row = new Array<number>(nFeatures);
      let signal = 0;

      if (preset === 'dominant_correlated') {
        // 1 dominant feature + 4 correlated sibling signals + 3 independent signals + 4 pure noise
        const latent = rng.normal();
        row[0] = latent + 0.15 * rng.normal(); // dominant proxy
        row[1] = 0.85 * latent + 0.52 * rng.normal();
        row[2] = 0.8 * latent + 0.6 * rng.normal();
        row[3] = 0.75 * latent + 0.66 * rng.normal();
        for (let j = 4; j < nFeatures; j++) {
          row[j] = rng.normal();
        }
        signal =
          1.45 * row[0] +
          0.95 * row[1] +
          0.8 * row[2] +
          0.65 * Math.sin(row[4]) +
          0.7 * row[5] * row[6] +
          0.6 * row[7];
      } else if (preset === 'high_dim_correlated') {
        // 2 latent factors spread across 12 correlated features + 4 noise features
        const z1 = rng.normal();
        const z2 = rng.normal();
        for (let j = 0; j < 6; j++) {
          row[j] = 0.85 * z1 + 0.52 * rng.normal();
        }
        for (let j = 6; j < 12; j++) {
          row[j] = 0.85 * z2 + 0.52 * rng.normal();
        }
        for (let j = 12; j < nFeatures; j++) {
          row[j] = rng.normal();
        }
        signal =
          0.5 * (row[0] + row[1] + row[2] + row[3] + row[4] + row[5]) -
          0.45 * (row[6] + row[7] + row[8] + row[9]) +
          0.5 * z1 * z2;
      } else {
        // compact_signal: 6 features, strong nonlinear concentration in x1 & x2
        for (let j = 0; j < nFeatures; j++) {
          row[j] = rng.normal();
        }
        signal = 2.1 * row[0] + 1.6 * Math.sin(1.4 * row[1]) + 0.9 * row[0] * row[1];
      }

      X[i] = row;
      if (task === 'regression') {
        trueY[i] = signal;
        y[i] = signal + noiseStd * rng.normal();
      } else {
        const prob = sigmoid(signal / Math.max(0.5, 0.7 + noiseStd * 0.5));
        trueY[i] = prob;
        y[i] = rng.next() < prob ? 1 : 0;
      }
    }

    return { X, y, trueY };
  };

  const train = sampleSplit(nTrain);
  const test = sampleSplit(nTest);

  return {
    preset,
    task,
    nFeatures,
    featureNames,
    xTrain: train.X,
    yTrain: train.y,
    trueTrainY: train.trueY,
    xTest: test.X,
    yTest: test.y,
    trueTestY: test.trueY,
  };
}

// ---------------------------------------------------------------------------
// Bagging & Random Forest Training + OOB + Empirical Correlation Diagnostics
// ---------------------------------------------------------------------------

export interface BaggingForestConfig {
  xTrain: readonly (readonly number[])[];
  yTrain: readonly number[];
  xTest: readonly (readonly number[])[];
  yTest: readonly number[];
  /** Optional noiseless ground truth on test set for exact reducible-error correlation decomposition */
  trueTestY?: readonly number[];
  task?: ForestTask;
  nTrees?: number;
  /** Number of candidate features sampled at each node split (m = p is Bagging, m < p is Random Forest) */
  maxFeatures?: number;
  maxDepth?: number;
  minSamplesLeaf?: number;
  seed?: number;
}

export interface BaggingForestResult {
  task: ForestTask;
  nTrees: number;
  nFeatures: number;
  maxFeatures: number;
  /** Running OOB error (MSE for regression, error rate for classification) for b = 1..B */
  oobErrorCurve: number[];
  /** Running test error (MSE for regression, average-prob error rate for classification) for b = 1..B */
  testErrorCurve: number[];
  /** Running test error using majority vote (classification; mirrors testErrorCurve for regression) */
  majorityVoteTestErrorCurve: number[];
  finalOobError: number;
  finalTestError: number;
  finalMajorityVoteTestError: number;
  /** Average test error of an individual un-ensembled bootstrap tree */
  singleTreeAvgTestError: number;
  /** Actual observed average OOB fraction across all B trees */
  empiricalOobFraction: number;
  /** Theoretical OOB rate (1 - 1/n)^n */
  theoreticalOobFraction: number;
  /**
   * Empirical pairwise tree error correlation rho_hat on the test set:
   * satisfies baggingVariance(empiricalTreeVar, empiricalRho, B) === ensembleReducibleMse
   */
  empiricalRho: number;
  /** Empirical single-tree mean squared prediction error (sigma^2_tree) */
  empiricalTreeVar: number;
  /** Average pairwise Pearson correlation between individual tree prediction vectors on xTest */
  pairwisePredCorr: number;
  /** Mean across test points of within-forest variance Var_b(f_b(x)) (tree diversity) */
  treeDisagreementVar: number;
  /** Predicted theoretical ensemble error curve from baggingVariance(empiricalTreeVar, empiricalRho, b) */
  theoreticalVarianceCurve: number[];
  /** Per-tree test predictions matrix [B][nTest] */
  treeTestPreds: number[][];
}

function pearsonCorrelation(a: readonly number[], b: readonly number[]): number {
  const n = a.length;
  if (n < 2) return 0;
  const ma = mean(a);
  const mb = mean(b);
  let num = 0;
  let denA = 0;
  let denB = 0;
  for (let i = 0; i < n; i++) {
    const da = a[i] - ma;
    const db = b[i] - mb;
    num += da * db;
    denA += da * da;
    denB += db * db;
  }
  const denom = Math.sqrt(denA * denB);
  return denom > 1e-15 ? num / denom : 0;
}

/**
 * Train a real Bagging (maxFeatures = p) or Random Forest (maxFeatures < p) ensemble
 * using bootstrap resampling with replacement and random feature subsampling at every split.
 */
export function runBaggingForest(config: BaggingForestConfig): BaggingForestResult {
  const task: ForestTask = config.task ?? 'regression';
  const xTrain = config.xTrain;
  const yTrain = config.yTrain;
  const xTest = config.xTest;
  const yTest = config.yTest;
  const nTrain = xTrain.length;
  const nTest = xTest.length;
  const nFeatures = nTrain > 0 ? xTrain[0].length : 0;

  const nTrees = Math.max(1, Math.min(200, Math.floor(config.nTrees ?? 40)));
  const maxFeatures = Math.max(
    1,
    Math.min(nFeatures, Math.floor(config.maxFeatures ?? nFeatures)),
  );
  const maxDepth = Math.max(1, Math.min(14, Math.floor(config.maxDepth ?? 10)));
  const minSamplesLeaf = Math.max(1, Math.floor(config.minSamplesLeaf ?? 2));
  const seed = config.seed ?? 314;

  const rng = createRng(seed);

  const oobSumPred = new Array<number>(nTrain).fill(0);
  const oobVotesFor1 = new Array<number>(nTrain).fill(0);
  const oobCount = new Array<number>(nTrain).fill(0);

  const runningTestSum = new Array<number>(nTest).fill(0);
  const runningTestVotesFor1 = new Array<number>(nTest).fill(0);

  const oobErrorCurve = new Array<number>(nTrees).fill(0);
  const testErrorCurve = new Array<number>(nTrees).fill(0);
  const majorityVoteTestErrorCurve = new Array<number>(nTrees).fill(0);
  const treeTestPreds: number[][] = new Array(nTrees);

  let sumSingleTreeTestErr = 0;
  let totalOobSlots = 0;

  for (let b = 0; b < nTrees; b++) {
    // 1. Real bootstrap sample WITH replacement of size nTrain
    const bootIndices = new Array<number>(nTrain);
    const inBag = new Uint8Array(nTrain);
    for (let i = 0; i < nTrain; i++) {
      const idx = rng.int(nTrain);
      bootIndices[i] = idx;
      inBag[idx] = 1;
    }

    // 2. Grow real multi-feature CART tree with random feature subset per split
    const tree = buildRandomSubspaceTree(
      xTrain,
      yTrain,
      bootIndices,
      nFeatures,
      maxFeatures,
      task,
      maxDepth,
      minSamplesLeaf,
      rng,
    );

    // 3. Update OOB accumulators ONLY on samples omitted from this bootstrap draw
    for (let i = 0; i < nTrain; i++) {
      if (inBag[i] === 0) {
        totalOobSlots += 1;
        const pred = predictRandomSubspaceTree(tree, xTrain[i]);
        oobSumPred[i] += pred;
        if (pred > 0.5) oobVotesFor1[i] += 1;
        oobCount[i] += 1;
      }
    }

    // Compute running OOB error across all samples that have been OOB at least once
    let oobErrSum = 0;
    let oobEvaluated = 0;
    for (let i = 0; i < nTrain; i++) {
      if (oobCount[i] > 0) {
        oobEvaluated += 1;
        const avgPred = oobSumPred[i] / oobCount[i];
        if (task === 'regression') {
          const d = yTrain[i] - avgPred;
          oobErrSum += d * d;
        } else {
          const predCls = avgPred > 0.5 ? 1 : 0;
          if (predCls !== Math.round(yTrain[i])) oobErrSum += 1;
        }
      }
    }
    oobErrorCurve[b] = oobEvaluated > 0 ? oobErrSum / oobEvaluated : 0;

    // 4. Evaluate on independent test set
    const predsB = new Array<number>(nTest);
    let singleErrSum = 0;
    let ensErrSum = 0;
    let majErrSum = 0;
    const countTrees = b + 1;

    for (let i = 0; i < nTest; i++) {
      const p = predictRandomSubspaceTree(tree, xTest[i]);
      predsB[i] = p;
      runningTestSum[i] += p;
      if (p > 0.5) runningTestVotesFor1[i] += 1;

      const avgP = runningTestSum[i] / countTrees;
      if (task === 'regression') {
        const ds = yTest[i] - p;
        const de = yTest[i] - avgP;
        singleErrSum += ds * ds;
        ensErrSum += de * de;
      } else {
        const yt = Math.round(yTest[i]);
        if ((p > 0.5 ? 1 : 0) !== yt) singleErrSum += 1;
        if ((avgP > 0.5 ? 1 : 0) !== yt) ensErrSum += 1;
        if ((runningTestVotesFor1[i] > countTrees / 2 ? 1 : 0) !== yt) majErrSum += 1;
      }
    }

    treeTestPreds[b] = predsB;
    sumSingleTreeTestErr += nTest > 0 ? singleErrSum / nTest : 0;
    testErrorCurve[b] = nTest > 0 ? ensErrSum / nTest : 0;
    majorityVoteTestErrorCurve[b] =
      task === 'classification'
        ? nTest > 0
          ? majErrSum / nTest
          : 0
        : testErrorCurve[b];
  }

  // 5. Empirical tree variance, pairwise correlation & diversity decomposition
  const refY = config.trueTestY ?? yTest;
  const errVectors: number[][] = treeTestPreds.map((preds) =>
    preds.map((p, i) => p - refY[i]),
  );

  let sumTreeErrSq = 0;
  for (let b = 0; b < nTrees; b++) {
    let s = 0;
    for (let i = 0; i < nTest; i++) {
      const e = errVectors[b][i];
      s += e * e;
    }
    sumTreeErrSq += nTest > 0 ? s / nTest : 0;
  }
  const empiricalTreeVar = sumTreeErrSq / nTrees;

  let sumOffDiagCov = 0;
  let sumPairwisePredCorr = 0;
  let nPairs = 0;

  for (let a = 0; a < nTrees; a++) {
    for (let b = a + 1; b < nTrees; b++) {
      let dot = 0;
      for (let i = 0; i < nTest; i++) {
        dot += errVectors[a][i] * errVectors[b][i];
      }
      sumOffDiagCov += nTest > 0 ? dot / nTest : 0;
      sumPairwisePredCorr += pearsonCorrelation(treeTestPreds[a], treeTestPreds[b]);
      nPairs += 1;
    }
  }

  const avgOffDiagCov = nPairs > 0 ? sumOffDiagCov / nPairs : empiricalTreeVar;
  const empiricalRho =
    empiricalTreeVar > 1e-12
      ? Math.max(-1, Math.min(1, avgOffDiagCov / empiricalTreeVar))
      : 0;
  const pairwisePredCorr = nPairs > 0 ? sumPairwisePredCorr / nPairs : 1;

  // Within-forest tree disagreement variance averaged over test points
  let sumDisagreement = 0;
  for (let i = 0; i < nTest; i++) {
    const ensMean = runningTestSum[i] / nTrees;
    let v = 0;
    for (let b = 0; b < nTrees; b++) {
      const d = treeTestPreds[b][i] - ensMean;
      v += d * d;
    }
    sumDisagreement += v / nTrees;
  }
  const treeDisagreementVar = nTest > 0 ? sumDisagreement / nTest : 0;

  const theoreticalVarianceCurve = Array.from({ length: nTrees }, (_, idx) =>
    baggingVariance(empiricalTreeVar, empiricalRho, idx + 1),
  );

  return {
    task,
    nTrees,
    nFeatures,
    maxFeatures,
    oobErrorCurve,
    testErrorCurve,
    majorityVoteTestErrorCurve,
    finalOobError: oobErrorCurve[nTrees - 1],
    finalTestError: testErrorCurve[nTrees - 1],
    finalMajorityVoteTestError: majorityVoteTestErrorCurve[nTrees - 1],
    singleTreeAvgTestError: sumSingleTreeTestErr / nTrees,
    empiricalOobFraction: nTrain > 0 ? totalOobSlots / (nTrees * nTrain) : 0,
    theoreticalOobFraction: theoreticalOobRate(nTrain),
    empiricalRho,
    empiricalTreeVar,
    pairwisePredCorr,
    treeDisagreementVar,
    theoreticalVarianceCurve,
    treeTestPreds,
  };
}

export interface BaggingVsRfComparisonConfig {
  preset?: ForestDatasetPreset;
  task?: ForestTask;
  nTrain?: number;
  nTest?: number;
  noiseStd?: number;
  nTrees?: number;
  rfMaxFeatures?: number;
  maxDepth?: number;
  minSamplesLeaf?: number;
  seed?: number;
}

export interface BaggingVsRfComparisonResult {
  dataset: ForestDataset;
  bagging: BaggingForestResult;
  randomForest: BaggingForestResult;
}

/**
 * Side-by-side comparison of Bagging (m = p) vs Random Forest (m < p) on identical data.
 */
export function compareBaggingVsRandomForest(
  config: BaggingVsRfComparisonConfig = {},
): BaggingVsRfComparisonResult {
  const task: ForestTask = config.task ?? 'regression';
  const seed = config.seed ?? 2025;
  const dataset = generateForestDataset(config.preset ?? 'dominant_correlated', {
    task,
    nTrain: config.nTrain,
    nTest: config.nTest,
    noiseStd: config.noiseStd,
    seed,
  });

  const defaultRfM =
    task === 'regression'
      ? Math.max(1, Math.round(dataset.nFeatures / 3))
      : Math.max(1, Math.round(Math.sqrt(dataset.nFeatures)));
  const rfMaxFeatures = Math.max(
    1,
    Math.min(dataset.nFeatures, Math.floor(config.rfMaxFeatures ?? defaultRfM)),
  );

  const shared = {
    xTrain: dataset.xTrain,
    yTrain: dataset.yTrain,
    xTest: dataset.xTest,
    yTest: dataset.yTest,
    trueTestY: dataset.trueTestY,
    task,
    nTrees: config.nTrees ?? 45,
    maxDepth: config.maxDepth ?? 10,
    minSamplesLeaf: config.minSamplesLeaf ?? 2,
  };

  const bagging = runBaggingForest({
    ...shared,
    maxFeatures: dataset.nFeatures,
    seed: seed + 11,
  });

  const randomForest = runBaggingForest({
    ...shared,
    maxFeatures: rfMaxFeatures,
    seed: seed + 11,
  });

  return { dataset, bagging, randomForest };
}
