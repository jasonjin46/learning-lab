/**
 * Sim 5 (Module 5): Friedman (2001) GBDT Function-Space Gradient Descent Stepper Engine.
 *
 * Implements exact step-by-step 1D Gradient Boosted Decision Trees supporting:
 *  - L2 (LS_TreeBoost): residual pseudo-residuals, mean leaf value
 *  - L1 (LAD_TreeBoost): sign pseudo-residuals, exact median leaf value
 *  - Huber (M_TreeBoost, Alg. 4): adaptive quantile delta_m, clipped pseudo-residuals,
 *    median-centered truncated one-step leaf value
 *  - Log-Loss (Binary Classification): full-logit Newton leaf weight sum(y-p)/(sum(p(1-p))+lambda)
 *    plus Friedman (2001) half-logit leaf helper verifying the exact 2x scaling identity
 *  - Stochastic subsampling (without replacement), shrinkage nu in (0, 2.5], depth 1..4
 *
 * Grounded in [Doc02-Friedman2001, Alg. 1–5, Eq. 9–38] and [Doc01-ISLP, Alg. 8.2].
 */

import { clipProb, createRng, mean, median, quantile, sigmoid } from './prng';
import { createLinearGrid, huberLoss, maeLoss, mseLoss } from './modelComplexity';

export type GbdtLossType = 'l2' | 'l1' | 'huber' | 'logloss';

export interface LogLossNewtonLeafResult {
  /** First-order gradient sum G = sum(p_i - y_i) */
  G: number;
  /** Second-order Hessian sum H = sum(p_i * (1 - p_i)) */
  H: number;
  /** Optimal Newton leaf weight w* = -G / (H + lambda) in full log-odds scale */
  weight: number;
}

/**
 * Exact second-order Newton-Raphson leaf weight for binary Log-Loss in standard {0, 1}
 * full log-odds parameterization: F = ln(p / (1 - p)), p = sigmoid(F).
 *   g_i = p_i - y_i,  h_i = p_i * (1 - p_i),  w* = -sum(g_i) / (sum(h_i) + lambda).
 */
export function computeLogLossNewtonLeaf(
  y: readonly number[],
  probs: readonly number[],
  lambda = 0,
): LogLossNewtonLeafResult {
  const n = Math.min(y.length, probs.length);
  let G = 0;
  let H = 0;
  for (let i = 0; i < n; i++) {
    const p = clipProb(probs[i], 1e-12);
    G += p - y[i];
    H += p * (1 - p);
  }
  const denom = H + Math.max(0, lambda);
  const weight = denom > 1e-15 ? -G / denom : 0;
  return { G, H, weight };
}

export interface FriedmanHalfLogitLeafResult {
  /** Friedman Eq. 30 pseudo-residuals: y_tilde_i = 2 * y_i / (1 + exp(2 * y_i * F_half_i)) */
  pseudoResiduals: number[];
  /** Friedman Eq. 34 / Alg. 5 Newton leaf step in half log-odds scale: gamma = sum(y_tilde) / sum(|y_tilde|*(2 - |y_tilde|)) */
  gamma: number;
}

/**
 * Exact Friedman (2001) Eq. 34 / Alg. 5 half log-odds Newton leaf update
 * for ySigned in {-1, +1} and F_half = 0.5 * ln(p / (1 - p)).
 * Satisfies exact identity: computeLogLossNewtonLeaf(y01, sigmoid(2*fHalf), 0).weight === 2 * gamma.
 */
export function computeFriedmanHalfLogitLeaf(
  ySigned: readonly number[],
  fHalf: readonly number[],
): FriedmanHalfLogitLeafResult {
  const n = Math.min(ySigned.length, fHalf.length);
  const pseudoResiduals = new Array<number>(n);
  let num = 0;
  let den = 0;

  for (let i = 0; i < n; i++) {
    const yi = ySigned[i] >= 0 ? 1 : -1;
    // 1 / (1 + exp(2 * yi * fHalf[i])) === sigmoid(-2 * yi * fHalf[i]), overflow-safe
    const yTilde = 2 * yi * sigmoid(-2 * yi * fHalf[i]);
    pseudoResiduals[i] = yTilde;
    const absY = Math.abs(yTilde);
    num += yTilde;
    den += absY * (2 - absY);
  }

  const gamma = den > 1e-15 ? num / den : 0;
  return { pseudoResiduals, gamma };
}

/** Mean binary log-loss: -(1/n) * sum [y_i ln(p_i) + (1 - y_i) ln(1 - p_i)] */
export function binaryLogLoss(
  y: readonly number[],
  logits: readonly number[],
): number {
  const n = Math.min(y.length, logits.length);
  if (n === 0) return 0;
  let sum = 0;
  for (let i = 0; i < n; i++) {
    const p = clipProb(sigmoid(logits[i]), 1e-15);
    sum -= y[i] * Math.log(p) + (1 - y[i]) * Math.log(1 - p);
  }
  return sum / n;
}

// ---------------------------------------------------------------------------
// Internal 1D MSE Regression Tree for Pseudo-Residual Fitting + Per-Leaf Optimal Values
// ---------------------------------------------------------------------------

export interface GbdtSplitThreshold {
  depth: number;
  threshold: number;
}

interface Tree1DNode {
  isLeaf: boolean;
  value: number;
  threshold?: number;
  depth: number;
  left?: Tree1DNode;
  right?: Tree1DNode;
}

function fit1DWeakTree(
  xs: readonly number[],
  yTrue: readonly number[],
  prevPred: readonly number[],
  pseudoTargets: readonly number[],
  activeIndices: readonly number[],
  loss: GbdtLossType,
  maxDepth: number,
  minSamplesLeaf: number,
  huberDelta: number,
  lambda: number,
): { root: Tree1DNode; splits: GbdtSplitThreshold[] } {
  const splits: GbdtSplitThreshold[] = [];

  const computeLeafOptimalValue = (indices: readonly number[]): number => {
    const m = indices.length;
    if (m === 0) return 0;

    switch (loss) {
      case 'l2': {
        let sum = 0;
        for (let i = 0; i < m; i++) {
          const idx = indices[i];
          sum += yTrue[idx] - prevPred[idx];
        }
        return sum / m;
      }
      case 'l1': {
        const res = indices.map((idx) => yTrue[idx] - prevPred[idx]);
        return median(res);
      }
      case 'huber': {
        // Friedman (2001) Alg. 4 exact per-leaf Huber M-estimator step
        const res = indices.map((idx) => yTrue[idx] - prevPred[idx]);
        const rMed = median(res);
        let sum = 0;
        for (let i = 0; i < m; i++) {
          const diff = res[i] - rMed;
          const sign = diff > 0 ? 1 : diff < 0 ? -1 : 0;
          sum += sign * Math.min(huberDelta, Math.abs(diff));
        }
        return rMed + sum / m;
      }
      case 'logloss': {
        const ys = indices.map((idx) => yTrue[idx]);
        const ps = indices.map((idx) => sigmoid(prevPred[idx]));
        return computeLogLossNewtonLeaf(ys, ps, lambda).weight;
      }
    }
  };

  const build = (indices: readonly number[], depth: number): Tree1DNode => {
    const n = indices.length;
    const leafVal = computeLeafOptimalValue(indices);

    if (depth >= maxDepth || n < 2 * minSamplesLeaf) {
      return { isLeaf: true, value: leafVal, depth };
    }

    // Fit tree splits by exact 1D least-squares (MSE) on pseudo-residuals [Doc02-Friedman2001, Eq. 11]
    let sumT = 0;
    for (let i = 0; i < n; i++) sumT += pseudoTargets[indices[i]];
    const meanT = sumT / n;

    let parentVar = 0;
    for (let i = 0; i < n; i++) {
      const d = pseudoTargets[indices[i]] - meanT;
      parentVar += d * d;
    }
    if (parentVar <= 1e-12) {
      return { isLeaf: true, value: leafVal, depth };
    }

    const sorted = indices.slice().sort((a, b) => xs[a] - xs[b]);
    let bestGain = 1e-12;
    let bestThreshold = 0;
    let found = false;

    let leftCenteredSum = 0;
    for (let i = 0; i < n - 1; i++) {
      leftCenteredSum += pseudoTargets[sorted[i]] - meanT;
      const xCurr = xs[sorted[i]];
      const xNext = xs[sorted[i + 1]];
      if (xNext - xCurr <= 1e-12) continue;

      const leftN = i + 1;
      const rightN = n - leftN;
      if (leftN < minSamplesLeaf || rightN < minSamplesLeaf) continue;

      const gain =
        (leftCenteredSum * leftCenteredSum) * (1 / leftN + 1 / rightN) / n;

      if (gain > bestGain + 1e-14) {
        bestGain = gain;
        bestThreshold = 0.5 * (xCurr + xNext);
        found = true;
      }
    }

    if (!found) {
      return { isLeaf: true, value: leafVal, depth };
    }

    const leftIdx: number[] = [];
    const rightIdx: number[] = [];
    for (let i = 0; i < n; i++) {
      const idx = indices[i];
      if (xs[idx] <= bestThreshold) leftIdx.push(idx);
      else rightIdx.push(idx);
    }

    if (leftIdx.length < minSamplesLeaf || rightIdx.length < minSamplesLeaf) {
      return { isLeaf: true, value: leafVal, depth };
    }

    splits.push({ depth, threshold: bestThreshold });
    return {
      isLeaf: false,
      value: leafVal,
      threshold: bestThreshold,
      depth,
      left: build(leftIdx, depth + 1),
      right: build(rightIdx, depth + 1),
    };
  };

  const root = build(activeIndices, 0);
  splits.sort((a, b) => (a.depth !== b.depth ? a.depth - b.depth : a.threshold - b.threshold));
  return { root, splits };
}

function predict1DTree(root: Tree1DNode, x: number): number {
  let curr = root;
  while (!curr.isLeaf && curr.left && curr.right && curr.threshold !== undefined) {
    curr = x <= curr.threshold ? curr.left : curr.right;
  }
  return curr.value;
}

function computePseudoResiduals(
  y: readonly number[],
  pred: readonly number[],
  loss: GbdtLossType,
  huberAlpha: number,
): { pseudoResiduals: number[]; huberDelta: number } {
  const n = y.length;
  const out = new Array<number>(n);

  switch (loss) {
    case 'l2': {
      for (let i = 0; i < n; i++) out[i] = y[i] - pred[i];
      return { pseudoResiduals: out, huberDelta: 0 };
    }
    case 'l1': {
      for (let i = 0; i < n; i++) {
        const r = y[i] - pred[i];
        out[i] = r > 0 ? 1 : r < 0 ? -1 : 0;
      }
      return { pseudoResiduals: out, huberDelta: 0 };
    }
    case 'huber': {
      const absRes = new Array<number>(n);
      for (let i = 0; i < n; i++) absRes[i] = Math.abs(y[i] - pred[i]);
      const delta = Math.max(quantile(absRes, huberAlpha), 1e-12);
      for (let i = 0; i < n; i++) {
        const r = y[i] - pred[i];
        if (Math.abs(r) <= delta) {
          out[i] = r;
        } else {
          out[i] = delta * (r > 0 ? 1 : -1);
        }
      }
      return { pseudoResiduals: out, huberDelta: delta };
    }
    case 'logloss': {
      for (let i = 0; i < n; i++) {
        out[i] = y[i] - sigmoid(pred[i]);
      }
      return { pseudoResiduals: out, huberDelta: 0 };
    }
  }
}

function computeObjectiveLoss(
  y: readonly number[],
  pred: readonly number[],
  loss: GbdtLossType,
  huberEvalDelta: number,
): number {
  if (y.length === 0) return 0;
  switch (loss) {
    case 'l2': {
      const res = y.map((yi, i) => yi - pred[i]);
      return mseLoss(res);
    }
    case 'l1': {
      const res = y.map((yi, i) => yi - pred[i]);
      return maeLoss(res);
    }
    case 'huber': {
      const res = y.map((yi, i) => yi - pred[i]);
      return huberLoss(res, huberEvalDelta);
    }
    case 'logloss':
      return binaryLogLoss(y, pred);
  }
}

function computeRmsNorm(values: readonly number[]): number {
  if (values.length === 0) return 0;
  let sumSq = 0;
  for (let i = 0; i < values.length; i++) sumSq += values[i] * values[i];
  return Math.sqrt(sumSq / values.length);
}

// ---------------------------------------------------------------------------
// Public Step-by-Step GBDT Engine
// ---------------------------------------------------------------------------

export interface GbdtStepSnapshot {
  step: number;
  /** Predictions on training points BEFORE adding step m's tree (for step 0, equals initial F_0) */
  prevPredTrain: number[];
  /** Negative-gradient pseudo-residuals at prevPredTrain (what step m's tree fits; at step 0, residuals at F_0) */
  pseudoResiduals: number[];
  /** Unscaled tree output h_m(x_train) (all zeros at step 0) */
  treeRawPredTrain: number[];
  /** Unscaled tree output h_m(gridX) (all zeros at step 0) */
  treeRawPredGrid: number[];
  /** Updated cumulative predictions F_m(x_train) = prevPredTrain + nu * treeRawPredTrain */
  predTrain: number[];
  /** Updated cumulative predictions F_m(gridX) */
  predGrid: number[];
  /** For logloss, sigmoid(predGrid) probabilities; for regression, mirrors predGrid */
  displayGrid: number[];
  trainLoss: number;
  testLoss: number;
  /** RMS norm of residuals (y - predTrain for regression; y - sigmoid(predTrain) for logloss) AFTER step m */
  residualNorm: number;
  /** Active Huber threshold delta_m for this step (0 for non-Huber losses) */
  huberDelta: number;
  /** Split thresholds of the weak tree built at this step */
  splitThresholds: GbdtSplitThreshold[];
}

export interface GbdtStepperConfig {
  xTrain: readonly number[];
  yTrain: readonly number[];
  xTest?: readonly number[];
  yTest?: readonly number[];
  gridX?: readonly number[];
  loss?: GbdtLossType;
  learningRate?: number;
  maxDepth?: number;
  nRounds?: number;
  huberAlpha?: number;
  lambda?: number;
  subsample?: number;
  minSamplesLeaf?: number;
  seed?: number;
}

export interface GbdtStepperResult {
  loss: GbdtLossType;
  learningRate: number;
  maxDepth: number;
  nRounds: number;
  huberAlpha: number;
  lambda: number;
  subsample: number;
  xTrain: number[];
  yTrain: number[];
  gridX: number[];
  /** Complete history of length nRounds + 1 (step = 0 .. nRounds) */
  steps: GbdtStepSnapshot[];
  bestTestStep: number;
  minTestLoss: number;
}

/**
 * Run exact step-by-step 1D GBDT recording every step m = 0..nRounds.
 */
export function runGbdtStepper(config: GbdtStepperConfig): GbdtStepperResult {
  const loss: GbdtLossType = config.loss ?? 'l2';
  const learningRate = Math.max(0.001, Math.min(2.5, config.learningRate ?? 0.2));
  const maxDepth = Math.max(1, Math.min(4, Math.floor(config.maxDepth ?? 2)));
  const nRounds = Math.max(1, Math.min(60, Math.floor(config.nRounds ?? 20)));
  const huberAlpha = Math.max(0.5, Math.min(0.95, config.huberAlpha ?? 0.9));
  const lambda = Math.max(0, config.lambda ?? 0);
  const subsample = Math.max(0.2, Math.min(1.0, config.subsample ?? 1.0));
  const minSamplesLeaf = Math.max(1, Math.floor(config.minSamplesLeaf ?? 1));
  const seed = config.seed ?? 42;

  const xTrain = config.xTrain.slice();
  const yTrain = config.yTrain.slice();
  const xTest = config.xTest ? config.xTest.slice() : xTrain.slice();
  const yTest = config.yTest ? config.yTest.slice() : yTrain.slice();
  const nTrain = xTrain.length;

  let gridX: number[];
  if (config.gridX && config.gridX.length > 0) {
    gridX = config.gridX.slice();
  } else if (nTrain > 0) {
    let minX = xTrain[0];
    let maxX = xTrain[0];
    for (let i = 1; i < nTrain; i++) {
      if (xTrain[i] < minX) minX = xTrain[i];
      if (xTrain[i] > maxX) maxX = xTrain[i];
    }
    const span = Math.max(maxX - minX, 1e-6);
    gridX = createLinearGrid(minX - span * 0.02, maxX + span * 0.02, 101);
  } else {
    gridX = createLinearGrid(-1, 1, 101);
  }

  const rng = createRng(seed);

  // Step 0: Optimal constant initialization F_0
  let f0 = 0;
  if (nTrain > 0) {
    if (loss === 'l2') {
      f0 = mean(yTrain);
    } else if (loss === 'l1' || loss === 'huber') {
      f0 = median(yTrain);
    } else {
      const pBar = clipProb(mean(yTrain), 1e-6);
      f0 = Math.log(pBar / (1 - pBar));
    }
  }

  let curTrain = new Array<number>(nTrain).fill(f0);
  let curTest = new Array<number>(xTest.length).fill(f0);
  let curGrid = new Array<number>(gridX.length).fill(f0);

  // Fixed evaluation delta for Huber loss tracking across rounds (computed at step 0)
  const initPseudo = computePseudoResiduals(yTrain, curTrain, loss, huberAlpha);
  const huberEvalDelta = Math.max(initPseudo.huberDelta, 1e-6);

  const initResidualsAfter = yTrain.map((yi, i) =>
    loss === 'logloss' ? yi - sigmoid(curTrain[i]) : yi - curTrain[i],
  );

  const steps: GbdtStepSnapshot[] = [];
  steps.push({
    step: 0,
    prevPredTrain: curTrain.slice(),
    pseudoResiduals: initPseudo.pseudoResiduals,
    treeRawPredTrain: new Array<number>(nTrain).fill(0),
    treeRawPredGrid: new Array<number>(gridX.length).fill(0),
    predTrain: curTrain.slice(),
    predGrid: curGrid.slice(),
    displayGrid:
      loss === 'logloss' ? curGrid.map((z) => sigmoid(z)) : curGrid.slice(),
    trainLoss: computeObjectiveLoss(yTrain, curTrain, loss, huberEvalDelta),
    testLoss: computeObjectiveLoss(yTest, curTest, loss, huberEvalDelta),
    residualNorm: computeRmsNorm(initResidualsAfter),
    huberDelta: initPseudo.huberDelta,
    splitThresholds: [],
  });

  const allIndices = Array.from({ length: nTrain }, (_, i) => i);

  for (let m = 1; m <= nRounds; m++) {
    const prevPredTrain = curTrain.slice();
    const { pseudoResiduals, huberDelta } = computePseudoResiduals(
      yTrain,
      prevPredTrain,
      loss,
      huberAlpha,
    );

    const activeIndices =
      subsample < 1 - 1e-9
        ? rng.sampleWithoutReplacement(
            nTrain,
            Math.max(2 * minSamplesLeaf, Math.round(subsample * nTrain)),
          )
        : allIndices;

    const { root, splits } = fit1DWeakTree(
      xTrain,
      yTrain,
      prevPredTrain,
      pseudoResiduals,
      activeIndices,
      loss,
      maxDepth,
      minSamplesLeaf,
      huberDelta,
      lambda,
    );

    const treeRawPredTrain = xTrain.map((x) => predict1DTree(root, x));
    const treeRawPredTest = xTest.map((x) => predict1DTree(root, x));
    const treeRawPredGrid = gridX.map((x) => predict1DTree(root, x));

    curTrain = prevPredTrain.map((p, i) => p + learningRate * treeRawPredTrain[i]);
    curTest = curTest.map((p, i) => p + learningRate * treeRawPredTest[i]);
    curGrid = curGrid.map((p, i) => p + learningRate * treeRawPredGrid[i]);

    const residualsAfter = yTrain.map((yi, i) =>
      loss === 'logloss' ? yi - sigmoid(curTrain[i]) : yi - curTrain[i],
    );

    steps.push({
      step: m,
      prevPredTrain,
      pseudoResiduals,
      treeRawPredTrain,
      treeRawPredGrid,
      predTrain: curTrain.slice(),
      predGrid: curGrid.slice(),
      displayGrid:
        loss === 'logloss' ? curGrid.map((z) => sigmoid(z)) : curGrid.slice(),
      trainLoss: computeObjectiveLoss(yTrain, curTrain, loss, huberEvalDelta),
      testLoss: computeObjectiveLoss(yTest, curTest, loss, huberEvalDelta),
      residualNorm: computeRmsNorm(residualsAfter),
      huberDelta,
      splitThresholds: splits,
    });
  }

  let bestTestStep = 0;
  let minTestLoss = steps[0].testLoss;
  for (let m = 1; m < steps.length; m++) {
    if (steps[m].testLoss < minTestLoss) {
      minTestLoss = steps[m].testLoss;
      bestTestStep = m;
    }
  }

  return {
    loss,
    learningRate,
    maxDepth,
    nRounds,
    huberAlpha,
    lambda,
    subsample,
    xTrain,
    yTrain,
    gridX,
    steps,
    bestTestStep,
    minTestLoss,
  };
}

// ---------------------------------------------------------------------------
// 1D GBDT Dataset Presets for Interactive Playground
// ---------------------------------------------------------------------------

export type Gbdt1DPreset =
  | 'step_sine'
  | 'outlier_wave'
  | 'binary_sigmoid_wave'
  | 'toy_step';

export interface Gbdt1DDataset {
  preset: Gbdt1DPreset;
  xTrain: number[];
  yTrain: number[];
  xTest: number[];
  yTest: number[];
  gridX: number[];
  trueGrid: number[];
  recommendedLoss: GbdtLossType;
}

export function generateGbdt1DDataset(
  preset: Gbdt1DPreset = 'step_sine',
  options?: { nTrain?: number; nTest?: number; noiseStd?: number; seed?: number },
): Gbdt1DDataset {
  if (preset === 'toy_step') {
    const xTrain = [1, 2, 3, 4];
    const yTrain = [2, 2, 10, 10];
    const gridX = createLinearGrid(0.5, 4.5, 81);
    const trueGrid = gridX.map((x) => (x <= 2.5 ? 2 : 10));
    return {
      preset,
      xTrain,
      yTrain,
      xTest: xTrain.slice(),
      yTest: yTrain.slice(),
      gridX,
      trueGrid,
      recommendedLoss: 'l2',
    };
  }

  const nTrain = Math.max(16, Math.floor(options?.nTrain ?? 50));
  const nTest = Math.max(40, Math.floor(options?.nTest ?? 120));
  const noiseStd = Math.max(0, options?.noiseStd ?? 0.25);
  const seed = options?.seed ?? 77;
  const rng = createRng(seed);

  const trueFn = (x: number): number => {
    if (preset === 'binary_sigmoid_wave') {
      return sigmoid(2.8 * Math.sin(Math.PI * x) + 0.6 * x);
    }
    if (preset === 'outlier_wave') {
      return Math.sin(Math.PI * x) + 0.35 * x;
    }
    return (x < -0.25 ? -0.8 : x < 0.35 ? 0.2 : 1.0) + 0.45 * Math.sin(2 * Math.PI * x);
  };

  const xTrain: number[] = [];
  const yTrain: number[] = [];
  const outlierIndices =
    preset === 'outlier_wave'
      ? new Set(rng.sampleWithoutReplacement(nTrain, Math.max(3, Math.round(nTrain * 0.1))))
      : new Set<number>();

  for (let i = 0; i < nTrain; i++) {
    const x = -1 + (2 * (i + 0.15 + 0.7 * rng.next())) / nTrain;
    xTrain.push(x);
    if (preset === 'binary_sigmoid_wave') {
      yTrain.push(rng.next() < trueFn(x) ? 1 : 0);
    } else {
      let y = trueFn(x) + noiseStd * rng.normal();
      if (outlierIndices.has(i)) {
        y += (rng.next() < 0.5 ? -1 : 1) * 5.0;
      }
      yTrain.push(y);
    }
  }

  const xTest: number[] = [];
  const yTest: number[] = [];
  for (let i = 0; i < nTest; i++) {
    const x = -1 + 2 * rng.next();
    xTest.push(x);
    if (preset === 'binary_sigmoid_wave') {
      yTest.push(rng.next() < trueFn(x) ? 1 : 0);
    } else {
      yTest.push(trueFn(x) + noiseStd * rng.normal());
    }
  }

  const gridX = createLinearGrid(-1, 1, 101);
  const trueGrid = gridX.map(trueFn);

  return {
    preset,
    xTrain,
    yTrain,
    xTest,
    yTest,
    gridX,
    trueGrid,
    recommendedLoss:
      preset === 'binary_sigmoid_wave'
        ? 'logloss'
        : preset === 'outlier_wave'
          ? 'huber'
          : 'l2',
  };
}
