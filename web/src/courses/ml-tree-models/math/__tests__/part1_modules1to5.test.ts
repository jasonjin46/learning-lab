import { describe, expect, it } from 'vitest';

import {
  clipProb,
  createRng,
  mean,
  median,
  quantile,
  sigmoid,
  solveLinearSystem,
  variance,
} from '../prng';
import {
  computeResiduals,
  evaluateSignal,
  fitPolynomialRegression,
  fitRobustPolynomial,
  huberLoss,
  maeLoss,
  mseLoss,
  runModelComplexityExperiment,
} from '../modelComplexity';
import {
  predictKnn1D,
  runBiasVarianceDecomposition,
  runBiasVarianceSweep,
} from '../biasVariance';
import {
  buildDecisionTree2D,
  entropy,
  evaluateTree2D,
  generate2DDataset,
  getHeartRestEcgCounterexample,
  gini,
  misclassificationError,
  mse,
  runDecisionTree2DExperiment,
  splitImpurityGain,
  type Point2D,
} from '../decisionTree2d';
import {
  aggregateVotes,
  baggingVariance,
  compareBaggingVsRandomForest,
  generateForestDataset,
  runBaggingForest,
  theoreticalOobRate,
} from '../baggingForest';
import {
  computeFriedmanHalfLogitLeaf,
  computeLogLossNewtonLeaf,
  generateGbdt1DDataset,
  runGbdtStepper,
} from '../gbdtStepper';

// ============================================================================
// 0. PRNG & Numerical Primitives (Section 11.11)
// ============================================================================
describe('prng.ts — Determinism, Sigmoid Stability & Linear Solver', () => {
  it('produces bit-identical streams for the same seed and distinct streams for different seeds', () => {
    const a = createRng(12345);
    const b = createRng(12345);
    const c = createRng(54321);

    const seqA = Array.from({ length: 20 }, () => a.next());
    const seqB = Array.from({ length: 20 }, () => b.next());
    const seqC = Array.from({ length: 20 }, () => c.next());

    expect(seqA).toEqual(seqB);
    expect(seqA).not.toEqual(seqC);

    const normA = Array.from({ length: 10 }, () => a.normal());
    const normB = Array.from({ length: 10 }, () => b.normal());
    expect(normA).toEqual(normB);

    const sampleA = a.sampleWithoutReplacement(20, 7);
    const sampleB = b.sampleWithoutReplacement(20, 7);
    expect(sampleA).toEqual(sampleB);
    expect(new Set(sampleA).size).toBe(7);
  });

  it('evaluates sigmoid cleanly at extreme inputs without NaN or Infinity', () => {
    expect(sigmoid(0)).toBeCloseTo(0.5, 15);
    expect(sigmoid(1000)).toBe(1);
    expect(sigmoid(-1000)).toBe(0);
    expect(sigmoid(Infinity)).toBe(1);
    expect(sigmoid(-Infinity)).toBe(0);
    expect(Number.isFinite(sigmoid(1000))).toBe(true);
    expect(Number.isFinite(sigmoid(-1000))).toBe(true);

    expect(clipProb(-0.5, 1e-12)).toBe(1e-12);
    expect(clipProb(1.5, 1e-12)).toBe(1 - 1e-12);
    expect(clipProb(Number.NaN)).toBe(0.5);
  });

  it('solves well-conditioned linear systems accurately and stabilizes singular/ill-conditioned matrices without NaN', () => {
    // Exact 3x3 system
    const A = [
      [2, 1, -1],
      [-3, -1, 2],
      [-2, 1, 2],
    ];
    const b = [8, -11, -3];
    const x = solveLinearSystem(A, b);
    expect(x[0]).toBeCloseTo(2, 11);
    expect(x[1]).toBeCloseTo(3, 11);
    expect(x[2]).toBeCloseTo(-1, 11);

    // Exactly singular matrix (rank 1)
    const singular = [
      [1, 2, 3],
      [2, 4, 6],
      [3, 6, 9],
    ];
    const solSingular = solveLinearSystem(singular, [1, 2, 3]);
    expect(solSingular.every((v) => Number.isFinite(v))).toBe(true);

    // Ill-conditioned 10x10 Hilbert matrix
    const hilbert = Array.from({ length: 10 }, (_, i) =>
      Array.from({ length: 10 }, (_, j) => 1 / (i + j + 1)),
    );
    const rhs = Array.from({ length: 10 }, (_, i) => i + 1);
    const solHilbert = solveLinearSystem(hilbert, rhs);
    expect(solHilbert.every((v) => Number.isFinite(v))).toBe(true);

    // Basic stats helpers
    expect(mean([1, 2, 3, 4])).toBeCloseTo(2.5, 12);
    expect(variance([2, 2, 10, 10], 0)).toBeCloseTo(16, 12);
    expect(median([10, 2, 8, 4])).toBeCloseTo(6, 12);
    expect(quantile([0, 10, 20, 30, 40], 0.75)).toBeCloseTo(30, 12);
  });
});

// ============================================================================
// 1. Module 1: modelComplexity.ts (Section 11.1)
// ============================================================================
describe('modelComplexity.ts — Complexity Sweep, Irreducible Error & Loss Robustness', () => {
  it('matches exact L2, L1, and Huber(delta=1.0) benchmarks on single-outlier residuals [0, 0, 0, 10]', () => {
    const r = [0, 0, 0, 10];
    expect(mseLoss(r)).toBeCloseTo(25.0, 12);
    expect(maeLoss(r)).toBeCloseTo(2.5, 12);
    expect(huberLoss(r, 1.0)).toBeCloseTo(2.375, 12);
  });

  it('has strictly non-increasing training MSE across polynomial degrees d = 1..15 (lambda = 0) with zero NaN', () => {
    const res = runModelComplexityExperiment({
      preset: 'sine_quad',
      nTrain: 30,
      nTest: 600,
      noiseStd: 0.3,
      outlierFraction: 0,
      maxDegree: 15,
      lambda: 0,
      seed: 42,
    });

    expect(res.sweep).toHaveLength(15);
    for (let i = 0; i < res.sweep.length; i++) {
      const entry = res.sweep[i];
      expect(Number.isFinite(entry.trainMse)).toBe(true);
      expect(Number.isFinite(entry.testMse)).toBe(true);
      expect(Number.isFinite(entry.reducibleError)).toBe(true);
      expect(entry.fittedCurve.every((v) => Number.isFinite(v))).toBe(true);
      // Exact population decomposition identity
      expect(entry.expectedTestMse).toBeCloseTo(
        entry.reducibleError + entry.irreducibleError,
        12,
      );
      if (i > 0) {
        expect(entry.trainMse).toBeLessThanOrEqual(res.sweep[i - 1].trainMse + 1e-10);
      }
    }
  });

  it('converges to orthogonal error decomposition testMse ≈ reducibleError + sigma^2 on large independent test sets', () => {
    const sigma = 0.4;
    const res = runModelComplexityExperiment({
      preset: 'sine_quad',
      nTrain: 35,
      nTest: 4000,
      noiseStd: sigma,
      outlierFraction: 0,
      maxDegree: 8,
      lambda: 0,
      seed: 99,
    });

    const deg3 = res.sweep[2];
    expect(deg3.irreducibleError).toBeCloseTo(sigma * sigma, 12);
    expect(Math.abs(deg3.testMse - (deg3.reducibleError + sigma * sigma))).toBeLessThan(0.025);
  });

  it('never penalizes the intercept under strong Ridge regularization', () => {
    const xs = [-1, -0.5, 0, 0.5, 1];
    const ys = xs.map((x) => 10 + 2 * x + 0.5 * x * x);
    const yBar = mean(ys);

    const model = fitPolynomialRegression(xs, ys, 4, 1e9);
    for (const x of xs) {
      expect(model.predict(x)).toBeCloseTo(yBar, 4);
    }
  });

  it('demonstrates L1 and Huber robustness over L2 when heavy outliers are injected', () => {
    const res = runModelComplexityExperiment({
      preset: 'linear',
      nTrain: 36,
      nTest: 300,
      noiseStd: 0.15,
      outlierFraction: 0.15,
      outlierMagnitude: 8.0,
      maxDegree: 6,
      robustDegree: 1,
      huberDelta: 0.4,
      seed: 17,
    });

    const l2 = res.robustComparison.find((c) => c.loss === 'l2')!;
    const huber = res.robustComparison.find((c) => c.loss === 'huber')!;
    const l1 = res.robustComparison.find((c) => c.loss === 'l1')!;

    expect(huber.reducibleError).toBeLessThan(l2.reducibleError);
    expect(l1.reducibleError).toBeLessThan(l2.reducibleError);

    // Verify all signal presets & direct robust fitting API
    for (const preset of ['sine_quad', 'linear', 'step_wave'] as const) {
      expect(Number.isFinite(evaluateSignal(preset, 0.25))).toBe(true);
    }
    const directHuber = fitRobustPolynomial([-1, 0, 1], [0, 0, 10], 1, 'huber');
    expect(computeResiduals([0, 0, 10], directHuber.predictMany([-1, 0, 1]))).toHaveLength(3);

    // Underdetermined high-degree case (nTrain < degree + 1) remains finite
    const underdet = fitPolynomialRegression([-1, -0.5, 0, 0.5, 1], [1, 0, -1, 0, 1], 12, 0);
    expect(underdet.predictMany([-0.75, 0.25, 0.9]).every((v) => Number.isFinite(v))).toBe(true);
  });
});

// ============================================================================
// 2. Module 2: biasVariance.ts (Section 11.2)
// ============================================================================
describe('biasVariance.ts — Orthogonal Bias-Variance Resampling Decomposition', () => {
  it('satisfies exact Pythagorean identity Bias^2 + Var + sigma^2 === ExpectedTestMSE to < 1e-12 for Poly and KNN', () => {
    const configs = [
      { modelType: 'poly' as const, degree: 1, nRounds: 1, noiseStd: 0.3 },
      { modelType: 'poly' as const, degree: 5, nRounds: 45, noiseStd: 0.4 },
      { modelType: 'poly' as const, degree: 10, nRounds: 35, noiseStd: 0.25 },
      { modelType: 'knn' as const, k: 1, nRounds: 40, noiseStd: 0.35 },
      { modelType: 'knn' as const, k: 12, nRounds: 40, noiseStd: 0.35 },
    ];

    for (const cfg of configs) {
      const res = runBiasVarianceDecomposition({
        ...cfg,
        preset: 'sine_quad',
        nTrain: 30,
        nGrid: 41,
        seed: 202,
      });

      // Grid-averaged exact identity
      const sumAvg = res.biasSquared + res.variance + res.irreducibleError;
      expect(Math.abs(sumAvg - res.expectedTestMseExact)).toBeLessThan(1e-12);

      // Every single grid point exact identity
      for (const pt of res.perPoint) {
        const ptSum = pt.biasSquared + pt.variance + pt.irreducibleError;
        expect(Math.abs(ptSum - pt.expectedTestMseExact)).toBeLessThan(1e-12);
      }

      // Isometric bullseye 2D dartboard projection preserves exact Bias^2 and Var
      const meanDartX = mean(res.bullseye.darts.map((d) => d.x));
      const meanDartY = mean(res.bullseye.darts.map((d) => d.y));
      const dartBiasSq = meanDartX * meanDartX + meanDartY * meanDartY;
      const dartVar = mean(
        res.bullseye.darts.map(
          (d) => (d.x - meanDartX) ** 2 + (d.y - meanDartY) ** 2,
        ),
      );
      expect(Math.abs(dartBiasSq - res.biasSquared)).toBeLessThan(1e-12);
      expect(Math.abs(dartVar - res.variance)).toBeLessThan(1e-12);
    }
  });

  it('achieves zero Bias^2 and zero Variance on noiseless linear ground truth f(x)=2x+1 with d=1', () => {
    const res = runBiasVarianceDecomposition({
      modelType: 'poly',
      degree: 1,
      trueFn: (x) => 2 * x + 1,
      noiseStd: 0,
      nTrain: 25,
      nRounds: 30,
      nGrid: 31,
      seed: 7,
    });

    expect(res.biasSquared).toBeLessThan(1e-12);
    expect(res.variance).toBeLessThan(1e-12);
    expect(res.irreducibleError).toBe(0);
    expect(res.expectedTestMseExact).toBeLessThan(1e-12);
  });

  it('exhibits classic KNN tradeoff on f(x)=sin(pi*x): Var(K=1) > Var(K=15) and Bias^2(K=1) < Bias^2(K=15)', () => {
    const k1 = runBiasVarianceDecomposition({
      modelType: 'knn',
      k: 1,
      preset: 'sine',
      noiseStd: 0.35,
      nTrain: 35,
      nRounds: 60,
      seed: 55,
    });
    const k15 = runBiasVarianceDecomposition({
      modelType: 'knn',
      k: 15,
      preset: 'sine',
      noiseStd: 0.35,
      nTrain: 35,
      nRounds: 60,
      seed: 55,
    });

    expect(k1.variance).toBeGreaterThan(k15.variance);
    expect(k1.biasSquared).toBeLessThan(k15.biasSquared);
    expect(predictKnn1D([0, 1, 2], [10, 20, 30], 0.9, 1)).toBe(20);
  });

  it('produces complete complexity sweep curves for both poly and knn', () => {
    const polySweep = runBiasVarianceSweep({
      modelType: 'poly',
      complexities: [1, 2, 3, 5, 8],
      preset: 'sine_quad',
      nTrain: 30,
      nRounds: 30,
      noiseStd: 0.3,
      seed: 123,
    });
    expect(polySweep.points).toHaveLength(5);
    expect(polySweep.points[0].biasSquared).toBeGreaterThan(polySweep.points[2].biasSquared);
    expect(polySweep.points[4].variance).toBeGreaterThan(polySweep.points[0].variance);

    const knnSweep = runBiasVarianceSweep({
      modelType: 'knn',
      complexities: [1, 5, 15],
      preset: 'sine',
      nTrain: 30,
      nRounds: 30,
      noiseStd: 0.3,
      seed: 123,
    });
    expect(knnSweep.points).toHaveLength(3);
    expect(knnSweep.points[0].variance).toBeGreaterThan(knnSweep.points[2].variance);
  });

  it('regression: Sim02 poly presets cleanly separate high-bias (d=1), sweet-spot (d=3), and high-variance (d=10)', () => {
    const shared = {
      modelType: 'poly' as const,
      preset: 'sine_quad' as const,
      nTrain: 30,
      nRounds: 45,
      noiseStd: 0.35,
      seed: 101,
    };
    const highBias = runBiasVarianceDecomposition({ ...shared, degree: 1 });
    const sweetSpot = runBiasVarianceDecomposition({ ...shared, degree: 3 });
    const highVar = runBiasVarianceDecomposition({ ...shared, degree: 10 });

    // d=1 triggers high-bias insight (Bias^2 > 2.2 * Var && Bias^2 > 0.06)
    expect(highBias.biasSquared).toBeGreaterThan(highBias.variance * 2.2);
    expect(highBias.biasSquared).toBeGreaterThan(0.06);

    // d=3 stays inside sweet-spot (neither high-bias nor high-variance threshold)
    expect(sweetSpot.biasSquared).toBeLessThan(0.06);
    expect(sweetSpot.variance).toBeLessThan(0.03);

    // d=10 triggers high-variance insight (Var > 2.2 * Bias^2 && Var > 0.03)
    expect(highVar.variance).toBeGreaterThan(highVar.biasSquared * 2.2);
    expect(highVar.variance).toBeGreaterThan(0.03);
  });
});

// ============================================================================
// 3. Module 3: decisionTree2d.ts (Section 11.3)
// ============================================================================
describe('decisionTree2d.ts — Impurity Functions, Heart Counterexample, 2D CART & Pruning', () => {
  it('matches exact binary 50/50 and pure-node impurity benchmarks', () => {
    expect(gini([5, 5])).toBeCloseTo(0.5, 12);
    expect(entropy([5, 5])).toBeCloseTo(Math.LN2, 6);
    expect(misclassificationError([5, 5])).toBeCloseTo(0.5, 12);

    expect(gini([10, 0])).toBeCloseTo(0.0, 12);
    expect(entropy([10, 0])).toBeCloseTo(0.0, 12);
    expect(misclassificationError([10, 0])).toBeCloseTo(0.0, 12);
  });

  it('reproduces ISLP Heart RestECG counterexample [16, 4] -> [7, 4] & [9, 0] to 1e-6', () => {
    const ex = getHeartRestEcgCounterexample();

    expect(ex.gini.parentImpurity).toBeCloseTo(0.32, 6);
    expect(ex.gini.weightedChildImpurity).toBeCloseTo(0.254545, 6);
    expect(ex.gini.gain).toBeCloseTo(0.065455, 6);

    expect(ex.entropy.parentImpurity).toBeCloseTo(0.500402, 6);
    expect(ex.entropy.weightedChildImpurity).toBeCloseTo(0.360515, 6);
    expect(ex.entropy.gain).toBeCloseTo(0.139887, 6);

    expect(ex.misclassification.parentImpurity).toBeCloseTo(0.2, 6);
    expect(ex.misclassification.weightedChildImpurity).toBeCloseTo(0.2, 6);
    expect(ex.misclassification.gain).toBeCloseTo(0.0, 12);

    // Direct splitImpurityGain consistency
    expect(splitImpurityGain([16, 4], [7, 4], [9, 0], 'gini')).toBeCloseTo(0.065455, 6);
    expect(splitImpurityGain([16, 4], [7, 4], [9, 0], 'entropy')).toBeCloseTo(0.139887, 6);
    expect(splitImpurityGain([16, 4], [7, 4], [9, 0], 'misclassification')).toBeCloseTo(0, 12);
  });

  it('matches exact regression single-split benchmark x=[1,2,3,4], y=[2,2,10,10]', () => {
    expect(mse([2, 2, 10, 10])).toBeCloseTo(16.0, 12);

    const pts: Point2D[] = [
      { x0: 1, x1: 0, y: 2 },
      { x0: 2, x1: 0, y: 2 },
      { x0: 3, x1: 0, y: 10 },
      { x0: 4, x1: 0, y: 10 },
    ];
    const tree = buildDecisionTree2D(pts, {
      task: 'regression',
      maxDepth: 1,
      minSamplesLeaf: 1,
    });

    expect(tree.root.isLeaf).toBe(false);
    expect(tree.root.splitAxis).toBe(0);
    expect(tree.root.splitThreshold).toBeCloseTo(2.5, 12);
    expect(tree.root.impurity).toBeCloseTo(16.0, 12);
    expect(tree.root.splitGain).toBeCloseTo(16.0, 12);
    expect(tree.root.left?.prediction).toBeCloseTo(2.0, 12);
    expect(tree.root.right?.prediction).toBeCloseTo(10.0, 12);

    const ev = evaluateTree2D(tree, pts);
    expect(ev.mse).toBeCloseTo(0.0, 12);
  });

  it('enforces minSamplesLeaf, maxDepth, exact 2D bounding-box partition conservation, and ccpAlpha pruning', () => {
    const exp = runDecisionTree2DExperiment({
      preset: 'moons',
      criterion: 'gini',
      maxDepth: 5,
      minSamplesLeaf: 6,
      ccpAlpha: 0,
      nTrain: 150,
      nTest: 150,
      seed: 42,
    });

    // Hard structural invariants
    expect(exp.tree.maxObservedDepth).toBeLessThanOrEqual(5);
    let totalSamples = 0;
    let totalArea = 0;
    for (const leaf of exp.tree.leaves) {
      expect(leaf.sampleCount).toBeGreaterThanOrEqual(6);
      expect(leaf.depth).toBeLessThanOrEqual(5);
      totalSamples += leaf.sampleCount;
      totalArea +=
        (leaf.bounds.x0Max - leaf.bounds.x0Min) *
        (leaf.bounds.x1Max - leaf.bounds.x1Min);
    }
    const fullArea =
      (exp.tree.bounds.x0Max - exp.tree.bounds.x0Min) *
      (exp.tree.bounds.x1Max - exp.tree.bounds.x1Min);
    expect(totalSamples).toBe(150);
    expect(totalArea).toBeCloseTo(fullArea, 10);
    expect(exp.trainEval.accuracy).toBeGreaterThan(0.8);
    expect(exp.testEval.accuracy).toBeGreaterThan(0.75);

    // Cost-complexity pruning monotonically reduces leaves
    const midPruned = buildDecisionTree2D(exp.dataset.train, {
      task: 'classification',
      criterion: 'gini',
      maxDepth: 5,
      minSamplesLeaf: 6,
      ccpAlpha: 0.03,
      bounds: exp.dataset.bounds,
    });
    const fullPruned = buildDecisionTree2D(exp.dataset.train, {
      task: 'classification',
      criterion: 'gini',
      maxDepth: 5,
      minSamplesLeaf: 6,
      ccpAlpha: 1.0,
      bounds: exp.dataset.bounds,
    });

    expect(midPruned.nLeaves).toBeLessThanOrEqual(exp.tree.nLeaves);
    expect(fullPruned.nLeaves).toBe(1);
    expect(exp.tree.pruningPath[exp.tree.pruningPath.length - 1].nLeaves).toBe(1);

    // All 4 synthetic 2D dataset presets generate clean non-empty splits
    for (const preset of ['moons', 'xor_quadrants', 'diagonal_linear', 'noisy_clusters'] as const) {
      const ds = generate2DDataset(preset, { nTrain: 80, nTest: 80, seed: 11 });
      expect(ds.train).toHaveLength(80);
      expect(ds.test).toHaveLength(80);
    }

    // Edge cases: empty points and maxDepth = 0
    const emptyTree = buildDecisionTree2D([], { task: 'classification', maxDepth: 3 });
    expect(emptyTree.nLeaves).toBe(1);
    const depth0Tree = buildDecisionTree2D(exp.dataset.train, { maxDepth: 0 });
    expect(depth0Tree.nLeaves).toBe(1);
    expect(depth0Tree.splits).toHaveLength(0);
  });
});

// ============================================================================
// 4. Module 4: baggingForest.ts (Section 11.4)
// ============================================================================
describe('baggingForest.ts — OOB Rate, Correlated Variance Formula, Vote Reversal & Real RF', () => {
  it('matches theoretical Bootstrap OOB coverage rate convergence to e^-1', () => {
    expect(theoreticalOobRate(10)).toBeCloseTo(0.348678, 5);
    expect(theoreticalOobRate(100)).toBeCloseTo(0.366032, 5);
    expect(theoreticalOobRate(1000)).toBeCloseTo(0.367695, 5);
    expect(theoreticalOobRate(100000)).toBeCloseTo(Math.exp(-1), 5);
  });

  it('matches correlated ensemble variance formula and irreducible rho*sigma^2 floor', () => {
    // rho = 0.0
    expect(baggingVariance(1, 0.0, 1)).toBeCloseTo(1.0, 12);
    expect(baggingVariance(1, 0.0, 10)).toBeCloseTo(0.1, 12);
    expect(baggingVariance(1, 0.0, 100)).toBeCloseTo(0.01, 12);

    // rho = 0.5 -> floor 0.5
    expect(baggingVariance(1, 0.5, 1)).toBeCloseTo(1.0, 12);
    expect(baggingVariance(1, 0.5, 10)).toBeCloseTo(0.55, 12);
    expect(baggingVariance(1, 0.5, 100)).toBeCloseTo(0.505, 12);
    expect(baggingVariance(1, 0.5, 1000)).toBeCloseTo(0.5005, 12);
    expect(baggingVariance(1, 0.5, 1e7)).toBeGreaterThan(0.5);

    // rho = 0.8
    expect(baggingVariance(1, 0.8, 1000)).toBeCloseTo(0.8002, 12);
  });

  it('reproduces ISLP Ch.8 Ex.5 Majority Vote vs Average Probability reversal', () => {
    const probs = [0.1, 0.15, 0.2, 0.2, 0.55, 0.6, 0.6, 0.65, 0.7, 0.75];
    const agg = aggregateVotes(probs);
    expect(agg.totalVotes).toBe(10);
    expect(agg.majorityVotesFor1).toBe(6);
    expect(agg.majorityVoteClass).toBe(1);
    expect(agg.averageProb).toBeCloseTo(0.45, 12);
    expect(agg.averageProbClass).toBe(0);
    expect(agg.disagrees).toBe(true);
  });

  it('runs real multi-feature Bagging vs Random Forest showing OOB ~ e^-1, variance collapse, exact formula closure, and lower RF correlation', () => {
    const cmp = compareBaggingVsRandomForest({
      preset: 'dominant_correlated',
      task: 'regression',
      nTrain: 150,
      nTest: 150,
      noiseStd: 0.8,
      nTrees: 35,
      rfMaxFeatures: 4,
      maxDepth: 9,
      minSamplesLeaf: 2,
      seed: 2025,
    });

    // OOB fraction approximates e^-1 ≈ 0.368
    expect(cmp.bagging.empiricalOobFraction).toBeGreaterThan(0.32);
    expect(cmp.bagging.empiricalOobFraction).toBeLessThan(0.42);
    expect(cmp.randomForest.empiricalOobFraction).toBeGreaterThan(0.32);
    expect(cmp.randomForest.empiricalOobFraction).toBeLessThan(0.42);

    // Ensemble collapses single-tree error substantially
    expect(cmp.bagging.finalTestError).toBeLessThan(cmp.bagging.singleTreeAvgTestError);
    expect(cmp.randomForest.finalTestError).toBeLessThan(cmp.randomForest.singleTreeAvgTestError);

    // Random Forest decorrelates trees relative to pure Bagging
    expect(cmp.randomForest.empiricalRho).toBeLessThan(cmp.bagging.empiricalRho);
    expect(cmp.randomForest.pairwisePredCorr).toBeLessThan(cmp.bagging.pairwisePredCorr);

    // Exact algebraic closure of baggingVariance(empiricalTreeVar, empiricalRho, B) with empirical ensemble reducible MSE
    const B = cmp.randomForest.nTrees;
    const ensPreds = Array.from({ length: cmp.dataset.xTest.length }, (_, i) => {
      let s = 0;
      for (let b = 0; b < B; b++) s += cmp.randomForest.treeTestPreds[b][i];
      return s / B;
    });
    const ensReducibleMse = mean(
      ensPreds.map((p, i) => (p - cmp.dataset.trueTestY[i]) ** 2),
    );
    const predictedByFormula = baggingVariance(
      cmp.randomForest.empiricalTreeVar,
      cmp.randomForest.empiricalRho,
      B,
    );
    expect(predictedByFormula).toBeCloseTo(ensReducibleMse, 10);

    // Classification forest also runs cleanly and beats single tree
    const clsDs = generateForestDataset('dominant_correlated', {
      task: 'classification',
      nTrain: 140,
      nTest: 140,
      noiseStd: 0.5,
      seed: 88,
    });
    const clsRf = runBaggingForest({
      xTrain: clsDs.xTrain,
      yTrain: clsDs.yTrain,
      xTest: clsDs.xTest,
      yTest: clsDs.yTest,
      trueTestY: clsDs.trueTestY,
      task: 'classification',
      nTrees: 25,
      maxFeatures: 3,
      maxDepth: 8,
      seed: 89,
    });
    expect(clsRf.oobErrorCurve).toHaveLength(25);
    expect(clsRf.testErrorCurve).toHaveLength(25);
    expect(clsRf.finalTestError).toBeLessThanOrEqual(clsRf.singleTreeAvgTestError);

    // Other dataset presets stay finite and properly shaped
    for (const preset of ['high_dim_correlated', 'compact_signal'] as const) {
      const ds = generateForestDataset(preset, { nTrain: 60, nTest: 60, seed: 77 });
      expect(ds.xTrain).toHaveLength(60);
      expect(ds.xTest).toHaveLength(60);
    }
  });
});

// ============================================================================
// 5. Module 5: gbdtStepper.ts (Section 11.5)
// ============================================================================
describe('gbdtStepper.ts — Friedman GBDT Stepper, Shrinkage Oscillation & Log-Loss Newton Equivalence', () => {
  it('matches exact toy step benchmarks across nu in {0.1, 0.5, 1.0, 1.5, 2.1}', () => {
    const xTrain = [1, 2, 3, 4];
    const yTrain = [2, 2, 10, 10];

    const cases = [
      { nu: 0.1, expectedF1: [5.6, 5.6, 6.4, 6.4], expectedMse1: 12.96 },
      { nu: 0.5, expectedF1: [4.0, 4.0, 8.0, 8.0], expectedMse1: 4.0 },
      { nu: 1.0, expectedF1: [2.0, 2.0, 10.0, 10.0], expectedMse1: 0.0 },
      { nu: 1.5, expectedF1: [0.0, 0.0, 12.0, 12.0], expectedMse1: 4.0 },
      { nu: 2.1, expectedF1: [-2.4, -2.4, 14.4, 14.4], expectedMse1: 19.36 },
    ];

    for (const { nu, expectedF1, expectedMse1 } of cases) {
      const res = runGbdtStepper({
        xTrain,
        yTrain,
        loss: 'l2',
        learningRate: nu,
        maxDepth: 1,
        nRounds: 2,
      });

      // Step 0 exact check
      const s0 = res.steps[0];
      expect(s0.predTrain).toEqual([6, 6, 6, 6]);
      expect(s0.trainLoss).toBeCloseTo(16.0, 12);
      expect(s0.pseudoResiduals).toEqual([-4, -4, 4, 4]);

      // Step 1 exact check
      const s1 = res.steps[1];
      expect(s1.splitThresholds).toHaveLength(1);
      expect(s1.splitThresholds[0].threshold).toBeCloseTo(2.5, 12);
      for (let i = 0; i < 4; i++) {
        expect(s1.predTrain[i]).toBeCloseTo(expectedF1[i], 10);
      }
      expect(s1.trainLoss).toBeCloseTo(expectedMse1, 10);

      // Overshoot sign flip check for nu = 1.5
      if (nu === 1.5) {
        const s2 = res.steps[2];
        expect(s2.pseudoResiduals[0]).toBeCloseTo(2, 10);
        expect(s2.pseudoResiduals[2]).toBeCloseTo(-2, 10);
      }
      // Divergence check for nu = 2.1
      if (nu === 2.1) {
        expect(s1.trainLoss).toBeGreaterThan(s0.trainLoss);
      }
    }
  });

  it('matches exact binary Log-Loss Newton leaf step and 2x Friedman half-logit equivalence', () => {
    // 3 positives, 1 negative at p = 0.5
    const y01 = [1, 1, 1, 0];
    const probs = [0.5, 0.5, 0.5, 0.5];

    const unreg = computeLogLossNewtonLeaf(y01, probs, 0);
    expect(unreg.G).toBeCloseTo(-1.0, 12);
    expect(unreg.H).toBeCloseTo(1.0, 12);
    expect(unreg.weight).toBeCloseTo(1.0, 12);

    const reg = computeLogLossNewtonLeaf(y01, probs, 1.0);
    expect(reg.weight).toBeCloseTo(0.5, 12);

    const friedman = computeFriedmanHalfLogitLeaf([1, 1, 1, -1], [0, 0, 0, 0]);
    expect(friedman.gamma).toBeCloseTo(0.5, 12);
    expect(unreg.weight).toBeCloseTo(2 * friedman.gamma, 12);

    // Verify 2x identity for arbitrary heterogeneous logits
    const ySignedArb = [1, -1, 1, 1, -1, -1];
    const y01Arb = ySignedArb.map((v) => (v > 0 ? 1 : 0));
    const fHalfArb = [0.35, -0.8, 1.15, -0.45, 0.2, -1.3];
    const probsArb = fHalfArb.map((f) => sigmoid(2 * f));

    const fullStep = computeLogLossNewtonLeaf(y01Arb, probsArb, 0);
    const halfStep = computeFriedmanHalfLogitLeaf(ySignedArb, fHalfArb);
    expect(fullStep.weight).toBeCloseTo(2 * halfStep.gamma, 12);
  });

  it('converges across l2, l1, huber, and logloss modes including stochastic subsampling and outlier resilience', () => {
    const waveDs = generateGbdt1DDataset('step_sine', { nTrain: 50, nTest: 80, seed: 31 });
    for (const loss of ['l2', 'l1', 'huber'] as const) {
      const res = runGbdtStepper({
        xTrain: waveDs.xTrain,
        yTrain: waveDs.yTrain,
        xTest: waveDs.xTest,
        yTest: waveDs.yTest,
        gridX: waveDs.gridX,
        loss,
        learningRate: 0.2,
        maxDepth: 2,
        nRounds: 20,
        huberAlpha: 0.85,
        subsample: 0.8,
        seed: 32,
      });

      expect(res.steps).toHaveLength(21);
      expect(res.steps[20].trainLoss).toBeLessThan(res.steps[0].trainLoss);
      expect(res.steps[20].predGrid.every((v) => Number.isFinite(v))).toBe(true);
    }

    // Binary logloss mode
    const clsDs = generateGbdt1DDataset('binary_sigmoid_wave', { nTrain: 60, nTest: 80, seed: 41 });
    const clsRes = runGbdtStepper({
      xTrain: clsDs.xTrain,
      yTrain: clsDs.yTrain,
      xTest: clsDs.xTest,
      yTest: clsDs.yTest,
      gridX: clsDs.gridX,
      loss: 'logloss',
      learningRate: 0.2,
      maxDepth: 2,
      nRounds: 15,
      lambda: 1.0,
      seed: 42,
    });
    expect(clsRes.steps[15].trainLoss).toBeLessThan(clsRes.steps[0].trainLoss);
    expect(clsRes.steps[15].displayGrid.every((p) => p > 0 && p < 1)).toBe(true);

    // Outlier resilience: Huber & L1 beat L2 on test MAE under heavy outliers
    const outDs = generateGbdt1DDataset('outlier_wave', { nTrain: 60, nTest: 100, seed: 51 });
    const l2Out = runGbdtStepper({
      xTrain: outDs.xTrain,
      yTrain: outDs.yTrain,
      xTest: outDs.xTest,
      yTest: outDs.yTest,
      loss: 'l2',
      learningRate: 0.15,
      maxDepth: 2,
      nRounds: 25,
      seed: 52,
    });
    const huberOut = runGbdtStepper({
      xTrain: outDs.xTrain,
      yTrain: outDs.yTrain,
      xTest: outDs.xTest,
      yTest: outDs.yTest,
      loss: 'huber',
      learningRate: 0.15,
      maxDepth: 2,
      nRounds: 25,
      huberAlpha: 0.8,
      seed: 52,
    });
    const l1Out = runGbdtStepper({
      xTrain: outDs.xTrain,
      yTrain: outDs.yTrain,
      xTest: outDs.xTest,
      yTest: outDs.yTest,
      loss: 'l1',
      learningRate: 0.15,
      maxDepth: 2,
      nRounds: 25,
      seed: 52,
    });

    // Evaluate test MAE of final curves against clean test points
    const evalNearestMae = (gridX: number[], predGrid: number[]) => {
      const errs = outDs.xTest.map((x, i) => {
        // Interpolate / nearest grid point
        let bestIdx = 0;
        let bestDist = Infinity;
        for (let g = 0; g < gridX.length; g++) {
          const d = Math.abs(gridX[g] - x);
          if (d < bestDist) {
            bestDist = d;
            bestIdx = g;
          }
        }
        return outDs.yTest[i] - predGrid[bestIdx];
      });
      return maeLoss(errs);
    };

    const maeL2 = evalNearestMae(l2Out.gridX, l2Out.steps[25].predGrid);
    const maeHuber = evalNearestMae(huberOut.gridX, huberOut.steps[25].predGrid);
    const maeL1 = evalNearestMae(l1Out.gridX, l1Out.steps[25].predGrid);
    expect(maeHuber).toBeLessThan(maeL2);
    expect(maeL1).toBeLessThan(maeL2);

    // Toy step preset & degenerate all-positive logloss edge case
    const toyDs = generateGbdt1DDataset('toy_step');
    expect(toyDs.xTrain).toEqual([1, 2, 3, 4]);
    const allPosLogloss = runGbdtStepper({
      xTrain: [0, 1, 2, 3],
      yTrain: [1, 1, 1, 1],
      loss: 'logloss',
      nRounds: 3,
      lambda: 1,
    });
    expect(allPosLogloss.steps.every((s) => Number.isFinite(s.trainLoss))).toBe(true);
  });
});
