import { describe, expect, it } from 'vitest';

import {
  buildHistogram,
  buildSecondOrderL2Tree,
  buildSecondOrderTree,
  computeExactVarianceGain,
  computeGossVarianceGain,
  computeLeafObj,
  computeLeafWeight,
  computeSplitGain,
  computeTreeObj,
  decodeEfbValue,
  deriveChildHistogramsBySubtraction,
  generateGrowthComparisonDataset,
  predictSecondOrderTree,
  quantizeFeature,
  runEfbBundling,
  subtractHistograms,
  verifyEfbBundleInvertibility,
} from '../xgbLgbCore';

import {
  applyPathSmoothing,
  generateSnrTabularData,
  trainLightGbmSandbox,
} from '../lgbRegularizationSandbox';

import {
  computeFwer,
  generateTimeSeriesData,
  naiveWalkForwardSplits,
  purgedWalkForwardSplits,
  randomKFoldSplits,
  runTimeSeriesCvExperiment,
} from '../timeSeriesCv';

import {
  computeExactShapley,
  computeKernelShapWeight,
  evaluateFeverCoughBenchmark,
  evaluateFig4ASicknessScore,
  evaluateMaxGateBenchmark,
  explainSmallTreePrediction,
  runImportanceDiagnostic,
  solveKernelShap,
} from '../importanceShap';

import {
  applyLogitTransform,
  computeBrierScore,
  computeConfusionAndCost,
  computeLogLoss,
  computeOptimalThreshold,
  computeReliabilityAndEce,
  computeRocAuc,
  evaluateCalibrationAndCost,
  fitPiecewiseLinearTree1d,
  generateCalibrationDataset,
  runExtrapolationComparison,
} from '../extrapolationCalibration';

// ===========================================================================
// MODULE 6 (Sim 6): xgbLgbCore.ts
// ===========================================================================
describe('Module 6 (xgbLgbCore): XGBoost 2nd-Order, Histograms, GOSS & EFB', () => {
  it('matches exact XGBoost leaf weight, split gain & Obj_parent - (Obj_L + Obj_R) - gamma identity', () => {
    // Master Knowledge Base Sec. 11.6 benchmark:
    // g = [-2, -1, 1, 2], h = [1, 1, 1, 1], L={0,1}, R={2,3}
    const GL = -3;
    const HL = 2;
    const GR = 3;
    const HR = 2;
    const GP = GL + GR;
    const HP = HL + HR;

    // Case 1: lambda = 0, gamma = 0
    expect(computeLeafWeight(GL, HL, 0)).toBeCloseTo(1.5, 10);
    expect(computeLeafWeight(GR, HR, 0)).toBeCloseTo(-1.5, 10);
    expect(computeSplitGain(GL, HL, GR, HR, 0, 0)).toBeCloseTo(4.5, 10);

    // Case 2: lambda = 1, gamma = 0
    expect(computeLeafWeight(GL, HL, 1)).toBeCloseTo(1.0, 10);
    expect(computeLeafWeight(GR, HR, 1)).toBeCloseTo(-1.0, 10);
    expect(computeSplitGain(GL, HL, GR, HR, 1, 0)).toBeCloseTo(3.0, 10);

    // Case 3: lambda = 1, gamma = 0.5
    expect(computeLeafWeight(GL, HL, 1)).toBeCloseTo(1.0, 10);
    expect(computeLeafWeight(GR, HR, 1)).toBeCloseTo(-1.0, 10);
    const gain3 = computeSplitGain(GL, HL, GR, HR, 1, 0.5);
    expect(gain3).toBeCloseTo(2.5, 10);

    // Exact objective reduction identity (both without-gamma and with-gamma forms)
    const objP0 = computeLeafObj(GP, HP, 1);
    const objL0 = computeLeafObj(GL, HL, 1);
    const objR0 = computeLeafObj(GR, HR, 1);
    expect(objP0 - (objL0 + objR0) - 0.5).toBeCloseTo(gain3, 12);

    const objPG = computeLeafObj(GP, HP, 1, 0.5);
    const objLG = computeLeafObj(GL, HL, 1, 0.5);
    const objRG = computeLeafObj(GR, HR, 1, 0.5);
    expect(objPG - (objLG + objRG)).toBeCloseTo(gain3, 12);
    expect(
      computeTreeObj([{ sumG: GP, sumH: HP }], 1, 0.5) -
        computeTreeObj(
          [
            { sumG: GL, sumH: HL },
            { sumG: GR, sumH: HR },
          ],
          1,
          0.5,
        ),
    ).toBeCloseTo(gain3, 12);

    // General asymmetric tuple check
    const gAsym = computeSplitGain(-4.2, 3.1, 1.7, 5.4, 2.5, 0.8);
    const expectedAsym =
      computeLeafObj(-2.5, 8.5, 2.5, 0.8) -
      (computeLeafObj(-4.2, 3.1, 2.5, 0.8) + computeLeafObj(1.7, 5.4, 2.5, 0.8));
    expect(Math.abs(gAsym - expectedAsym)).toBeLessThan(1e-12);
  });

  it('verifies histogram subtraction identity < 1e-12 and scan-count savings', () => {
    const x = Array.from({ length: 120 }, (_, i) => ((i * 37) % 100) / 10);
    const g = Array.from({ length: 120 }, (_, i) => Math.sin(i * 0.3) * 2.5);
    const h = Array.from({ length: 120 }, (_, i) => 0.2 + ((i * 13) % 10) * 0.1);

    const binning = quantizeFeature(x, 16);
    const allIdx = Array.from({ length: 120 }, (_, i) => i);
    const parentHist = buildHistogram(
      binning.binIds,
      g,
      h,
      allIdx,
      binning.numBins,
      binning.edges,
    );

    const leftIdx = allIdx.filter((i) => x[i] <= 2.7);
    const rightIdx = allIdx.filter((i) => x[i] > 2.7);
    expect(leftIdx.length).toBeLessThan(rightIdx.length);

    const sub = deriveChildHistogramsBySubtraction(
      parentHist,
      binning.binIds,
      g,
      h,
      leftIdx,
      rightIdx,
      binning.edges,
    );

    // Direct reference histograms from scratch
    const directLeft = buildHistogram(
      binning.binIds,
      g,
      h,
      leftIdx,
      binning.numBins,
      binning.edges,
    );
    const directRight = buildHistogram(
      binning.binIds,
      g,
      h,
      rightIdx,
      binning.numBins,
      binning.edges,
    );
    const manualSub = subtractHistograms(parentHist, directLeft);

    expect(sub.smallSide).toBe('left');
    expect(sub.samplesScanned).toBe(leftIdx.length);
    expect(sub.samplesSaved).toBe(rightIdx.length);
    expect(sub.speedupRatio).toBeCloseTo(120 / leftIdx.length, 10);

    for (let b = 0; b < binning.numBins; b++) {
      expect(Math.abs(sub.leftHist[b].sumG - directLeft[b].sumG)).toBeLessThan(
        1e-12,
      );
      expect(Math.abs(sub.rightHist[b].sumG - directRight[b].sumG)).toBeLessThan(
        1e-12,
      );
      expect(Math.abs(sub.rightHist[b].sumH - directRight[b].sumH)).toBeLessThan(
        1e-12,
      );
      expect(sub.rightHist[b].count).toBe(directRight[b].count);
      expect(Math.abs(manualSub[b].sumG - directRight[b].sumG)).toBeLessThan(
        1e-12,
      );
    }
  });

  it('builds Level-wise vs Leaf-wise trees with exact per-step gain accounting and faster Leaf-wise loss drop', () => {
    const { X, y } = generateGrowthComparisonDataset(180, 42);

    const leafWise = buildSecondOrderL2Tree(X, y, {
      growth: 'leaf-wise',
      binning: 'exact',
      maxLeaves: 6,
      maxDepth: -1,
      lambda: 1.0,
      gamma: 0.2,
    });

    const levelWise = buildSecondOrderL2Tree(X, y, {
      growth: 'level-wise',
      binning: 'exact',
      maxLeaves: 6,
      maxDepth: -1,
      lambda: 1.0,
      gamma: 0.2,
    });

    expect(leafWise.finalLeafCount).toBe(6);
    expect(levelWise.finalLeafCount).toBe(6);
    expect(leafWise.steps.length).toBe(6); // step 0 (root) + 5 splits
    expect(levelWise.steps.length).toBe(6);

    // Every single split step must reduce totalObj by EXACTLY chosenGain (within float64 ULP)
    for (const res of [leafWise, levelWise]) {
      for (let s = 1; s < res.steps.length; s++) {
        const drop = res.steps[s - 1].totalObj - res.steps[s].totalObj;
        const tol = 1e-12 * Math.max(1, Math.abs(res.steps[s].totalObj));
        expect(Math.abs(drop - res.steps[s].chosenGain)).toBeLessThan(tol);
      }
    }

    // At equal leaf budget (6 leaves), Leaf-wise focuses on the high-variance right half
    // achieving strictly lower training objective and strictly deeper asymmetric branch
    expect(leafWise.finalObj).toBeLessThan(levelWise.finalObj);
    expect(leafWise.maxObservedDepth).toBeGreaterThan(
      levelWise.maxObservedDepth,
    );

    // Histogram mode should also run cleanly with subtraction scan savings
    const histLeafWise = buildSecondOrderL2Tree(X, y, {
      growth: 'leaf-wise',
      binning: 'histogram',
      maxBins: 16,
      maxLeaves: 6,
      lambda: 1.0,
      gamma: 0.2,
    });
    const lastHistStep = histLeafWise.steps[histLeafWise.steps.length - 1];
    expect(lastHistStep.histogramSampleScans).toBeLessThan(
      lastHistStep.naiveSampleScans,
    );

    // Predictions are finite and match leaf weights
    const pred0 = predictSecondOrderTree(
      leafWise.nodes,
      X[0],
      leafWise.basePrediction,
    );
    expect(Number.isFinite(pred0)).toBe(true);

    // Direct buildSecondOrderTree check with synthetic g, h
    const toyTree = buildSecondOrderTree(
      [[1], [2], [3], [4]],
      [-2, -1, 1, 2],
      [1, 1, 1, 1],
      { growth: 'leaf-wise', maxLeaves: 2, lambda: 1, gamma: 0.5 },
    );
    expect(toyTree.steps[1].chosenGain).toBeCloseTo(2.5, 10);
  });

  it('matches exact GOSS unbiased benchmark (1.96) vs unweighted downward bias (1.44)', () => {
    // Master Knowledge Base Sec. 11.6 item 3 benchmark:
    // n = 10; A: [-5 (x=1), +5 (x=10)] (a=0.2);
    // A^c: 4 left (-0.5) at x=2,3,4,5 and 4 right (+0.5) at x=6,7,8,9;
    // b = 0.4 => |B| = 4, fact = (1 - 0.2)/0.4 = 2.0
    const x = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    const g = [-5.0, -0.5, -0.5, -0.5, -0.5, 0.5, 0.5, 0.5, 0.5, 5.0];

    const exact = computeExactVarianceGain(x, g, 5);
    expect(exact).toBeCloseTo(1.96, 10);

    // Balanced draw from A^c: 2 left (indices 1,2) and 2 right (indices 5,6)
    const balancedWeighted = computeGossVarianceGain(x, g, 5, {
      topRate: 0.2,
      otherRate: 0.4,
      explicitBIndices: [1, 2, 5, 6],
    });
    expect(balancedWeighted.fact).toBeCloseTo(2.0, 12);
    expect(balancedWeighted.exactGain).toBeCloseTo(1.96, 10);
    expect(balancedWeighted.gossGain).toBeCloseTo(1.96, 10);
    expect(balancedWeighted.absError).toBeLessThan(1e-12);
    expect(balancedWeighted.unweightedGossGain).toBeCloseTo(1.44, 10);

    // Unweighted mode explicitly demonstrates severe downward bias
    const balancedUnweighted = computeGossVarianceGain(x, g, 5, {
      topRate: 0.2,
      otherRate: 0.4,
      unweighted: true,
      explicitBIndices: [1, 2, 5, 6],
    });
    expect(balancedUnweighted.gossGain).toBeCloseTo(1.44, 10);
    expect(balancedUnweighted.gossGain).toBeLessThan(exact);

    // Monte Carlo check: average over 200 seeds tracks exact gain much better than unweighted
    let sumWeighted = 0;
    let sumUnweighted = 0;
    const trials = 200;
    for (let s = 1; s <= trials; s++) {
      const r = computeGossVarianceGain(x, g, 5, {
        topRate: 0.2,
        otherRate: 0.4,
        seed: s,
      });
      sumWeighted += r.gossGain;
      sumUnweighted += r.unweightedGossGain;
    }
    expect(Math.abs(sumWeighted / trials - exact)).toBeLessThan(0.08);
    expect(sumUnweighted / trials).toBeLessThan(exact - 0.3);

    // Guard invalid GOSS rates a + b > 1
    expect(() =>
      computeGossVarianceGain(x, g, 5, { topRate: 0.6, otherRate: 0.5 }),
    ).toThrow();
    // Guard non-convex / zero-Hessian leaf weight & constant feature quantization
    expect(computeLeafWeight(5, 0, 0)).toBe(0);
    expect(quantizeFeature([3, 3, 3, 3], 16).numBins).toBe(1);
  });

  it('executes corrected EFB greedy bundling & strictly invertible bin-offset merging', () => {
    // Master Knowledge Base Sec. 11.6 item 4 benchmark:
    // Feature A in [0, 10), Feature B in [0, 20), zero conflict => totalBins = 30, B offset = +10
    const matrix = [
      [0, 0],
      [3, 0],
      [9, 0],
      [0, 1],
      [0, 12],
      [0, 19],
      [7, 0],
      [0, 5],
    ];
    const efb = runEfbBundling(matrix, [10, 20], 0);
    expect(efb.bundleCount).toBe(1);
    expect(efb.compressionRatio).toBeCloseTo(2.0, 10);

    const bundle = efb.bundles[0];
    expect(bundle.featureIndices).toEqual([0, 1]);
    expect(bundle.binRanges).toEqual([0, 10, 30]);
    expect(bundle.totalBins).toBe(30);
    expect(bundle.conflictCount).toBe(0);
    expect(bundle.conflictRows).toBe(0);
    // A unchanged, B shifted by +10, all-zero stays 0
    expect(bundle.mergedValues).toEqual([0, 3, 9, 11, 22, 29, 7, 15]);
    expect(verifyEfbBundleInvertibility(matrix, bundle)).toBe(true);
    expect(decodeEfbValue(29, bundle)).toEqual({
      featureIndex: 1,
      originalValue: 19,
    });
    expect(decodeEfbValue(0, bundle)).toEqual({
      featureIndex: null,
      originalValue: 0,
    });

    // Multi-bundle test with 3 mutually exclusive one-hot features + 1 dense conflicting feature
    const sparseMat = [
      [1, 0, 0, 2],
      [0, 2, 0, 1],
      [0, 0, 3, 2],
      [2, 0, 0, 1],
      [0, 1, 0, 3],
      [0, 0, 1, 2],
    ];
    const multi = runEfbBundling(sparseMat, [4, 4, 4, 4], 0);
    expect(multi.bundleCount).toBe(2); // {0,1,2} bundled together, {3} separate
    for (const b of multi.bundles) {
      expect(verifyEfbBundleInvertibility(sparseMat, b)).toBe(true);
    }
  });
});

// ===========================================================================
// MODULE 7 (Sim 7): lgbRegularizationSandbox.ts
// ===========================================================================
describe('Module 7 (lgbRegularizationSandbox): Low-SNR LightGBM Regularization', () => {
  it('verifies exact path_smooth shrinkage benchmarks and minDataInLeaf >= 2 gate', () => {
    // Master Knowledge Base Sec. 11.7 item 1:
    // w_leaf = 10.0, w_parent = 0.0, s = 10.0
    expect(applyPathSmoothing(10.0, 0.0, 2, 10.0, 2)).toBeCloseTo(
      1.666667,
      5,
    );
    expect(applyPathSmoothing(10.0, 0.0, 20, 10.0, 2)).toBeCloseTo(
      6.666667,
      5,
    );
    expect(applyPathSmoothing(10.0, 0.0, 100, 10.0, 2)).toBeCloseTo(
      9.090909,
      5,
    );

    // Strictly inactive when minDataInLeaf < 2 ([Doc07-LGBM-Params, L675])
    expect(applyPathSmoothing(10.0, 0.0, 2, 10.0, 1)).toBeCloseTo(10.0, 12);
    // Inactive when smooth === 0
    expect(applyPathSmoothing(10.0, 0.0, 2, 0.0, 10)).toBeCloseTo(10.0, 12);
  });

  it('calibrates exact SNR and enforces maxDepth, minSumHessianInLeaf & baggingFreq === 0 gate', () => {
    const ds = generateSnrTabularData({
      nTrain: 200,
      nTest: 150,
      nSignalFeatures: 3,
      nNoiseFeatures: 6,
      snr: 0.4,
      seed: 123,
    });
    expect(ds.signalVariance / (ds.noiseStd * ds.noiseStd)).toBeCloseTo(
      0.4,
      10,
    );

    // Hard bounds check: maxDepth = 3, minSumHessianInLeaf = 15, even with huge numLeaves = 63
    const bounded = trainLightGbmSandbox(ds, {
      numLeaves: 63,
      maxDepth: 3,
      minDataInLeaf: 12,
      minSumHessianInLeaf: 15,
      lambdaL2: 1.0,
      nRounds: 20,
      seed: 7,
    });
    expect(bounded.maxObservedDepth).toBeLessThanOrEqual(3);
    expect(bounded.minObservedLeafCount).toBeGreaterThanOrEqual(12);
    expect(bounded.minObservedLeafHessian).toBeGreaterThanOrEqual(15);

    // Critical LightGBM quirk: baggingFreq === 0 MUST NOT trigger bagging even if baggingFraction = 0.5
    const noBagFull = trainLightGbmSandbox(ds, {
      numLeaves: 15,
      maxDepth: 4,
      minDataInLeaf: 10,
      baggingFraction: 1.0,
      baggingFreq: 0,
      nRounds: 15,
      seed: 99,
    });
    const noBagHalf = trainLightGbmSandbox(ds, {
      numLeaves: 15,
      maxDepth: 4,
      minDataInLeaf: 10,
      baggingFraction: 0.5,
      baggingFreq: 0,
      nRounds: 15,
      seed: 99,
    });
    expect(noBagHalf.baggingTriggeredCount).toBe(0);
    expect(noBagHalf.finalTrainMse).toBe(noBagFull.finalTrainMse);
    expect(noBagHalf.finalTestMse).toBe(noBagFull.finalTestMse);

    // Enabling baggingFreq = 2 with baggingFraction = 0.6 triggers ceil(15/2) = 8 times
    const withBag = trainLightGbmSandbox(ds, {
      numLeaves: 15,
      maxDepth: 4,
      minDataInLeaf: 10,
      baggingFraction: 0.6,
      baggingFreq: 2,
      nRounds: 15,
      seed: 99,
    });
    expect(withBag.baggingTriggeredCount).toBe(8);
    expect(withBag.finalTrainMse).not.toBe(noBagFull.finalTrainMse);
  });

  it('shows dramatic low-SNR overfitting reduction from aggressive default to conservative regularization', () => {
    // Master Knowledge Base Sec. 11.7 item 3 regression benchmark
    const ds = generateSnrTabularData({
      nTrain: 240,
      nTest: 240,
      nSignalFeatures: 3,
      nNoiseFeatures: 8,
      snr: 0.3,
      seed: 42,
    });

    const aggressive = trainLightGbmSandbox(ds, {
      numLeaves: 31,
      maxDepth: -1,
      minDataInLeaf: 2,
      lambdaL2: 0,
      learningRate: 0.12,
      nRounds: 45,
      seed: 42,
    });

    const conservative = trainLightGbmSandbox(ds, {
      numLeaves: 7,
      maxDepth: 3,
      minDataInLeaf: 20,
      lambdaL2: 10,
      pathSmooth: 5,
      featureFraction: 0.8,
      learningRate: 0.08,
      nRounds: 45,
      seed: 42,
    });

    expect(aggressive.finalOverfitGap).toBeGreaterThan(
      conservative.finalOverfitGap,
    );
    expect(aggressive.finalTestMse).toBeGreaterThan(conservative.finalTestMse);
    expect(conservative.featureUsage.signalSplitShare).toBeGreaterThan(
      aggressive.featureUsage.signalSplitShare,
    );

    // Extreme minGainToSplit blocks all splits -> single-leaf trees
    const pruned = trainLightGbmSandbox(ds, {
      numLeaves: 31,
      minGainToSplit: 1e9,
      nRounds: 5,
      seed: 42,
    });
    expect(pruned.finalAvgLeaves).toBe(1);
    expect(pruned.maxObservedDepth).toBe(0);
  });
});

// ===========================================================================
// MODULE 8 (Sim 8): timeSeriesCv.ts
// ===========================================================================
describe('Module 8 (timeSeriesCv): Autocorrelation Leakage, Purged Walk-Forward & FWER', () => {
  it('enforces exact zero-leakage index invariant max(train) + h + e <= min(val) on Purged Walk-Forward', () => {
    const cases = [
      { n: 200, nSplits: 4, h: 10, e: 5 },
      { n: 150, nSplits: 5, h: 1, e: 0 },
      { n: 240, nSplits: 4, h: 15, e: 10 },
    ];

    for (const c of cases) {
      const folds = purgedWalkForwardSplits(c.n, c.nSplits, c.h, c.e);
      expect(folds.length).toBeGreaterThan(0);

      for (const fold of folds) {
        expect(fold.trainIndices.length).toBeGreaterThan(0);
        expect(fold.valIndices.length).toBeGreaterThan(0);

        const maxTrain = Math.max(...fold.trainIndices);
        const minVal = Math.min(...fold.valIndices);
        expect(maxTrain + c.h + c.e).toBeLessThanOrEqual(minVal);

        // Strictly disjoint
        const valSet = new Set(fold.valIndices);
        for (const ti of fold.trainIndices) {
          expect(valSet.has(ti)).toBe(false);
        }
        expect(fold.futureTrainCount).toBe(0);
        expect(fold.overlapTrainCount).toBe(0);
        expect(fold.leakedTrainCount).toBe(0);
      }
    }

    // Naive walk-forward with h = 10 has 0 future rows but exactly h - 1 = 9 overlapping label rows
    const naiveFolds = naiveWalkForwardSplits(200, 4, 10);
    for (const fold of naiveFolds) {
      expect(fold.futureTrainCount).toBe(0);
      expect(fold.overlapTrainCount).toBe(9);
      expect(fold.leakedTrainCount).toBe(9);
    }

    // Random K-Fold has heavy future & overlap leakage
    const randFolds = randomKFoldSplits(200, 5, 42, 10);
    for (const fold of randFolds) {
      expect(fold.futureTrainCount).toBeGreaterThan(100);
      expect(fold.leakedTrainCount).toBeGreaterThan(100);
    }
  });

  it('exposes severe Random K-Fold optimism bias on autocorrelated multi-horizon series (phi=0.9, h=10)', () => {
    const exp = runTimeSeriesCvExperiment({
      T: 260,
      phi: 0.9,
      horizon: 10,
      noiseStd: 1.0,
      kFolds: 5,
      nSplits: 4,
      embargo: 3,
      modelType: 'tree',
      treeMaxDepth: 5,
      nTrees: 14,
      seed: 42,
    });

    // Target series with h=10 has very strong lag-1 autocorrelation
    expect(exp.dataset.targetLag1Autocorr).toBeGreaterThan(0.7);
    // Random K-Fold drastically underestimates error relative to Purged Walk-Forward & True Future
    expect(exp.randomKFold.cvMse).toBeLessThan(exp.purgedWalkForward.cvMse);
    expect(exp.randomKFold.optimismBias).toBeGreaterThan(0);
    expect(exp.randomKFold.optimismBias).toBeGreaterThan(
      exp.purgedWalkForward.optimismBias,
    );
    expect(exp.purgedWalkForward.avgLeakedTrainCount).toBe(0);

    // Ridge learner path also runs cleanly
    const ridgeExp = runTimeSeriesCvExperiment({
      T: 180,
      phi: 0.85,
      horizon: 8,
      modelType: 'ridge',
      seed: 42,
    });
    expect(Number.isFinite(ridgeExp.purgedWalkForward.cvMse)).toBe(true);

    // Standalone generator verification
    const ts = generateTimeSeriesData({ T: 120, phi: 0.9, horizon: 5, seed: 7 });
    expect(ts.X.length).toBe(120);
    expect(ts.labelEndTime[10]).toBe(15);
  });

  it('matches exact ISLP Ch.13 FWER multiple-testing benchmarks', () => {
    expect(computeFwer(0.05, 1)).toBeCloseTo(0.05, 6);
    expect(computeFwer(0.05, 20)).toBeCloseTo(0.641514, 6);
    expect(computeFwer(0.05, 100)).toBeCloseTo(0.994079, 6);
    expect(computeFwer(0.05, 0)).toBe(0);
  });
});

// ===========================================================================
// MODULE 9 (Sim 9): importanceShap.ts
// ===========================================================================
describe('Module 9 (importanceShap): Importance Traps, Exact Shapley & Kernel SHAP', () => {
  it('satisfies Local Accuracy, Missingness & Consistency Shapley axioms < 1e-10', () => {
    // General 4-feature nonlinear cooperative game with feature 3 as a strict dummy
    const v = (p: readonly boolean[]): number => {
      const a = p[0] ? 2.5 : 0;
      const b = p[1] ? 1.5 : 0;
      const c = p[2] ? 1.0 : 0;
      const ab = p[0] && p[1] ? 3.0 : 0;
      const bc = p[1] && p[2] ? -0.8 : 0;
      return 10.0 + a + b + c + ab + bc; // p[3] never used!
    };

    const res = computeExactShapley(4, v);
    const fullPred = v([true, true, true, true]);
    const baseVal = v([false, false, false, false]);

    // Axiom 1: Local Accuracy (Efficiency)
    const sumPhi = res.values.reduce((acc, x) => acc + x, 0);
    expect(Math.abs(baseVal + sumPhi - fullPred)).toBeLessThan(1e-10);
    expect(res.sumCheckError).toBeLessThan(1e-10);

    // Axiom 2: Missingness / Dummy feature strictly 0
    expect(Math.abs(res.values[3])).toBeLessThan(1e-10);

    // Axiom 3: Consistency (Monotonicity)
    // Construct vPrime where adding feature 0 yields >= marginal contribution in every coalition
    const vPrime = (p: readonly boolean[]): number =>
      v(p) + (p[0] ? 1.2 : 0) + (p[0] && p[2] ? 2.0 : 0);
    const resPrime = computeExactShapley(4, vPrime);
    expect(resPrime.values[0]).toBeGreaterThanOrEqual(res.values[0] - 1e-10);
    expect(resPrime.values[0]).toBeGreaterThan(res.values[0] + 1.0);
  });

  it('matches official [Doc05-SHAP, Fig. 4A & 4B] benchmarks and Kernel SHAP equivalence < 1e-9', () => {
    // Regression check: Fig. 4A is Lundberg & Lee's non-monotonic sickness rule
    // f(∅)=0, f({F})=5, f({C})=5, f({F,C})=2, Congestion irrelevant (NOT a [0,0,2] AND gate!)
    expect(evaluateFig4ASicknessScore([false, false, false])).toBe(0.0);
    expect(evaluateFig4ASicknessScore([true, false, false])).toBe(5.0);
    expect(evaluateFig4ASicknessScore([false, true, false])).toBe(5.0);
    expect(evaluateFig4ASicknessScore([true, true, false])).toBe(2.0);
    expect(evaluateFig4ASicknessScore([false, false, true])).toBe(0.0);
    expect(evaluateFig4ASicknessScore([true, false, true])).toBe(5.0);
    expect(evaluateFig4ASicknessScore([false, true, true])).toBe(5.0);
    expect(evaluateFig4ASicknessScore([true, true, true])).toBe(2.0);

    // Exact SHAP: 0.5*(5-0) + 0.5*(2-5) = +1.0 for Fever and Cough, 0.0 for Congestion
    const fig4A = evaluateFeverCoughBenchmark();
    expect(fig4A.exact.baseValue).toBeCloseTo(0.0, 12);
    expect(fig4A.exact.prediction).toBeCloseTo(2.0, 12);
    expect(fig4A.exact.values[0]).toBeCloseTo(1.0, 10);
    expect(fig4A.exact.values[1]).toBeCloseTo(1.0, 10);
    expect(fig4A.exact.values[2]).toBeCloseTo(0.0, 10);
    expect(fig4A.maxAbsDiff).toBeLessThan(1e-9);

    // Fig. 4B: max(5, 4, 0) => [3.0, 2.0, 0.0], sum = 5.0
    const fig4B = evaluateMaxGateBenchmark([5, 4, 0]);
    expect(fig4B.exact.baseValue).toBeCloseTo(0.0, 12);
    expect(fig4B.exact.prediction).toBeCloseTo(5.0, 12);
    expect(fig4B.exact.values[0]).toBeCloseTo(3.0, 10);
    expect(fig4B.exact.values[1]).toBeCloseTo(2.0, 10);
    expect(fig4B.exact.values[2]).toBeCloseTo(0.0, 10);
    expect(fig4B.maxAbsDiff).toBeLessThan(1e-9);

    // Kernel SHAP U-shaped Theorem 2 weights
    expect(computeKernelShapWeight(3, 1)).toBeCloseTo(1 / 3, 10);
    expect(computeKernelShapWeight(3, 2)).toBeCloseTo(1 / 3, 10);
    expect(computeKernelShapWeight(4, 1)).toBeCloseTo(0.25, 10);
    expect(computeKernelShapWeight(4, 2)).toBeCloseTo(0.125, 10);
    expect(computeKernelShapWeight(4, 3)).toBeCloseTo(0.25, 10);
    expect(computeKernelShapWeight(4, 0)).toBe(Number.POSITIVE_INFINITY);
    expect(computeKernelShapWeight(4, 4)).toBe(Number.POSITIVE_INFINITY);

    // 5-feature arbitrary nonlinear interaction game: Kernel SHAP matches Exact < 1e-9
    const v5 = (p: readonly boolean[]): number =>
      (p[0] ? 1.4 : 0) +
      (p[1] ? -2.2 : 0) +
      (p[0] && p[2] ? 3.7 : 0) +
      (p[1] && p[3] && p[4] ? 5.1 : 0) -
      (p[2] && p[4] ? 1.9 : 0);
    const exact5 = computeExactShapley(5, v5);
    const kernel5 = solveKernelShap(5, v5);
    for (let i = 0; i < 5; i++) {
      expect(Math.abs(exact5.values[i] - kernel5.values[i])).toBeLessThan(1e-9);
    }

    // Real 4-feature credit-risk tree waterfall explanation
    const wf = explainSmallTreePrediction([-0.9, 1.4, -0.5, 0.8]);
    expect(wf.kernelShapMaxDiff).toBeLessThan(1e-9);
    expect(wf.exactShap.sumCheckError).toBeLessThan(1e-10);
    expect(wf.waterfallSteps.length).toBe(4);
    expect(wf.waterfallSteps[3].cumulativeAfter).toBeCloseTo(wf.prediction, 10);
  });

  it('exposes the high-cardinality noise Split trap while OOS Permutation clears the noise', () => {
    // Master Knowledge Base Sec. 11.9 item 5 assertion
    const diag = runImportanceDiagnostic({
      nTrain: 240,
      nVal: 240,
      nNoiseFeatures: 2,
      maxDepth: 7,
      minDataInLeaf: 2,
      nTrees: 22,
      learningRate: 0.15,
      lambdaL2: 0,
      nPermutations: 20,
      seed: 42,
    });

    const binaryFeat = diag.features.find((f) => f.kind === 'binary-signal')!;
    const noiseFeats = diag.features.filter((f) => f.kind === 'high-card-noise');
    const maxPerm = Math.max(
      ...diag.features.map((f) => f.oosPermutationImportance),
    );

    expect(binaryFeat.uniqueTrainValues).toBe(2);
    expect(diag.topByPermutation).toBe('binary_signal');

    for (const nf of noiseFeats) {
      // High-cardinality random noise gets heavily split in overfit trees (more splits than binary signal!)
      expect(nf.splitImportance).toBeGreaterThan(0);
      expect(nf.splitImportance).toBeGreaterThan(binaryFeat.splitImportance);
      // Yet OOS Permutation immediately unmasks it (<= 5% of top permutation importance)
      expect(nf.oosPermutationImportance).toBeLessThanOrEqual(0.05 * maxPerm);
    }
  });
});

// ===========================================================================
// MODULE 10 (Sim 10): extrapolationCalibration.ts
// ===========================================================================
describe('Module 10 (extrapolationCalibration): Extrapolation, Calibration & Asymmetric Cost', () => {
  it('enforces strictly zero slope (< 1e-12) for standard trees outside training support and validates linear_tree', () => {
    const comp = runExtrapolationComparison({
      nTrain: 80,
      trainMin: 0,
      trainMax: 10,
      evalMin: -4,
      evalMax: 18,
      slope: 2.0,
      intercept: 1.0,
      nonlinearity: 0.0,
      noiseStd: 0.1,
      linearLambda: 0.01,
      seed: 42,
    });

    const { flatTreeModel, linearTreeModel, trainXMin, trainXMax } = comp;

    // Strictly flat above trainXMax (zero slope < 1e-12)
    const pHi1 = flatTreeModel.predict(trainXMax + 0.5);
    const pHi2 = flatTreeModel.predict(trainXMax + 5.0);
    const pHi3 = flatTreeModel.predict(trainXMax + 100.0);
    expect(Math.abs(pHi1 - pHi2)).toBeLessThan(1e-12);
    expect(Math.abs(pHi2 - pHi3)).toBeLessThan(1e-12);

    // Strictly flat below trainXMin (zero slope < 1e-12)
    const pLo1 = flatTreeModel.predict(trainXMin - 0.5);
    const pLo2 = flatTreeModel.predict(trainXMin - 5.0);
    const pLo3 = flatTreeModel.predict(trainXMin - 100.0);
    expect(Math.abs(pLo1 - pLo2)).toBeLessThan(1e-12);
    expect(Math.abs(pLo2 - pLo3)).toBeLessThan(1e-12);

    // On clean linear trend, both OLS and piecewise-linear tree extrapolate accurately,
    // massively beating the flat-top clamped tree out-of-domain
    expect(comp.outDomainMetrics.olsMse).toBeLessThan(
      comp.outDomainMetrics.treeMse * 0.01,
    );
    expect(comp.outDomainMetrics.linearTreeMse).toBeLessThan(
      comp.outDomainMetrics.treeMse * 0.05,
    );
    expect(Math.abs(linearTreeModel.predict(18) - 37.0)).toBeLessThan(2.0);
    expect(Math.abs(flatTreeModel.predict(18) - 37.0)).toBeGreaterThan(15.0);

    // Zero-noise exact recovery by piecewise-linear leaf tree (linearLambda = 0)
    const noiseless = runExtrapolationComparison({
      nTrain: 60,
      slope: 2.0,
      intercept: 1.0,
      nonlinearity: 0.0,
      noiseStd: 0.0,
      linearLambda: 0.0,
      seed: 42,
    });
    expect(noiseless.linearTreeModel.predict(18)).toBeCloseTo(37.0, 8);
    expect(noiseless.linearTreeModel.predict(-4)).toBeCloseTo(-7.0, 8);

    // Ridge penalty linearLambda shrinks local leaf slope magnitude on noisy data
    const noisyX = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
    const noisyY = [0, 4, -2, 6, 1, 8, 3, 12, 2, 18];
    const ltLowLam = fitPiecewiseLinearTree1d(noisyX, noisyY, {
      maxDepth: 1,
      minSamplesLeaf: 5,
      linearLambda: 0.001,
    });
    const ltHighLam = fitPiecewiseLinearTree1d(noisyX, noisyY, {
      maxDepth: 1,
      minSamplesLeaf: 5,
      linearLambda: 100.0,
    });
    const maxSlopeLow = Math.max(
      ...ltLowLam.leaves.map((lf) => Math.abs(lf.slope)),
    );
    const maxSlopeHigh = Math.max(
      ...ltHighLam.leaves.map((lf) => Math.abs(lf.slope)),
    );
    expect(maxSlopeHigh).toBeLessThan(maxSlopeLow);
  });

  it('matches exact strictly proper scoring rule benchmarks (Brier & Log-Loss)', () => {
    // Master Knowledge Base Sec. 11.10 item 1:
    // Case 1: Well-calibrated [0.8, 0.8, 0.2, 0.2] vs [1, 1, 0, 0]
    expect(computeBrierScore([1, 1, 0, 0], [0.8, 0.8, 0.2, 0.2])).toBeCloseTo(
      0.04,
      6,
    );
    expect(computeLogLoss([1, 1, 0, 0], [0.8, 0.8, 0.2, 0.2])).toBeCloseTo(
      0.223144,
      6,
    );

    // Case 2: Constant 0.5 baseline
    expect(computeBrierScore([1, 1, 0, 0], [0.5, 0.5, 0.5, 0.5])).toBeCloseTo(
      0.25,
      6,
    );
    expect(computeLogLoss([1, 1, 0, 0], [0.5, 0.5, 0.5, 0.5])).toBeCloseTo(
      0.693147,
      6,
    );

    // Case 3: 1 overconfident miss [0.99, 0.99, 0.01, 0.01] vs [1, 0, 0, 0]
    const overBrier = computeBrierScore([1, 0, 0, 0], [0.99, 0.99, 0.01, 0.01]);
    const overLogLoss = computeLogLoss([1, 0, 0, 0], [0.99, 0.99, 0.01, 0.01]);
    expect(overBrier).toBeCloseTo(0.2451, 6);
    expect(overLogLoss).toBeCloseTo(1.15883, 5);
    expect(overLogLoss).toBeGreaterThan(0.693147);
  });

  it('proves scale_pos_weight keeps ROC AUC strictly invariant (< 1e-12) while destroying ECE & Brier', () => {
    const ds = generateCalibrationDataset({
      n: 1500,
      priorLogit: -2.2,
      signalStd: 1.8,
      seed: 42,
    });

    const baseline = evaluateCalibrationAndCost(ds.y, ds.rawLogOdds, {
      temperature: 1.0,
      scalePosWeight: 1.0,
      threshold: 0.5,
      costFp: 1,
      costFn: 4,
    });

    const distorted = evaluateCalibrationAndCost(ds.y, ds.rawLogOdds, {
      temperature: 1.0,
      scalePosWeight: 10.0,
      threshold: 0.5,
      costFp: 1,
      costFn: 4,
    });

    // AUC strictly invariant to z -> z + ln(10) (both via logits and directly via probabilities)
    expect(Math.abs(distorted.auc - baseline.auc)).toBeLessThan(1e-12);
    const { probs: origProbs } = applyLogitTransform(ds.rawLogOdds, 1.0, 1.0);
    const { probs: shiftProbs } = applyLogitTransform(ds.rawLogOdds, 1.0, 10.0);
    expect(
      Math.abs(computeRocAuc(ds.y, shiftProbs) - computeRocAuc(ds.y, origProbs)),
    ).toBeLessThan(1e-12);

    // Calibration severely worsens under scale_pos_weight = 10
    expect(distorted.ece).toBeGreaterThan(baseline.ece + 0.15);
    expect(distorted.brierScore).toBeGreaterThan(baseline.brierScore);
    expect(distorted.logLoss).toBeGreaterThan(baseline.logLoss);

    // Overconfident temperature scaling (T = 0.35) also preserves AUC < 1e-12 while harming Log-Loss & ECE
    const overconfident = evaluateCalibrationAndCost(ds.y, ds.rawLogOdds, {
      temperature: 0.35,
      scalePosWeight: 1.0,
      threshold: 0.5,
      costFp: 1,
      costFn: 4,
    });
    expect(Math.abs(overconfident.auc - baseline.auc)).toBeLessThan(1e-12);
    expect(overconfident.logLoss).toBeGreaterThan(baseline.logLoss);
    expect(overconfident.ece).toBeGreaterThan(baseline.ece);

    // Reliability bins sum to total sample count
    const { bins } = computeReliabilityAndEce(ds.y, origProbs, 10);
    expect(bins.reduce((s, b) => s + b.count, 0)).toBe(ds.y.length);
  });

  it('matches exact asymmetric cost optimal threshold t* = cFP / (cFP + cFN) and lowers expected cost', () => {
    // Master Knowledge Base Sec. 11.10 item 3
    expect(computeOptimalThreshold(1, 1)).toBeCloseTo(0.5, 10);
    expect(computeOptimalThreshold(1, 4)).toBeCloseTo(0.2, 10);
    expect(computeOptimalThreshold(1, 9)).toBeCloseTo(0.1, 10);

    // Calibrated Default-like dataset with cFP = 1, cFN = 4 => t* = 0.20 beats naive t = 0.50
    const ds = generateCalibrationDataset({
      n: 2000,
      priorLogit: -2.8,
      signalStd: 1.9,
      seed: 101,
    });
    const evalRes = evaluateCalibrationAndCost(ds.y, ds.rawLogOdds, {
      temperature: 1.0,
      scalePosWeight: 1.0,
      threshold: 0.5,
      costFp: 1,
      costFn: 4,
    });

    expect(evalRes.optimalThreshold).toBeCloseTo(0.2, 10);
    expect(evalRes.optimalConfusion.expectedCost).toBeLessThan(
      evalRes.confusion.expectedCost,
    );
    expect(evalRes.optimalConfusion.fnRate).toBeLessThan(
      evalRes.confusion.fnRate,
    );
    expect(evalRes.thresholdSweep.length).toBeGreaterThan(20);

    // Direct confusion check
    const cm = computeConfusionAndCost([1, 1, 0, 0], [0.8, 0.3, 0.4, 0.1], 0.5, 1, 4);
    expect(cm.tp).toBe(1);
    expect(cm.fn).toBe(1);
    expect(cm.fp).toBe(0);
    expect(cm.tn).toBe(2);
    expect(cm.expectedCost).toBeCloseTo(1.0, 10); // (0*1 + 1*4)/4
  });

  it('regression: Sim10 default seed=43 satisfies all three extrapolation preset regimes', () => {
    const shared = {
      nTrain: 80,
      trainMin: 0,
      trainMax: 10,
      evalMin: -4,
      evalMax: 18,
      evalSteps: 111,
      intercept: 1.0,
      treeMaxDepth: 4,
      treeMinSamplesLeaf: 4,
      gbdtRounds: 20,
      gbdtLearningRate: 0.15,
      linearTreeMaxDepth: 3,
      linearTreeMinSamplesLeaf: 10,
      seed: 43,
    };

    // Preset 1: clean_trend => linear_tree drastically beats flat GBDT out-of-domain
    const clean = runExtrapolationComparison({
      ...shared,
      slope: 1.8,
      nonlinearity: 0.6,
      noiseStd: 0.3,
      linearLambda: 0.05,
    });
    expect(clean.outDomainMetrics.linearTreeMse).toBeLessThan(
      clean.outDomainMetrics.treeMse * 0.2,
    );

    // Preset 2: noisy_explosion => linear_tree explodes strictly worse than flat GBDT
    const noisy = runExtrapolationComparison({
      ...shared,
      slope: 1.4,
      nonlinearity: 1.2,
      noiseStd: 3.0,
      linearLambda: 0.001,
    });
    expect(noisy.outDomainMetrics.linearTreeMse).toBeGreaterThan(
      noisy.outDomainMetrics.treeMse * 1.15,
    );
    expect(noisy.outDomainMetrics.linearTreeMse).toBeGreaterThan(25);

    // Preset 3: nonlinear_trend => standard GBDT wins in-domain vs OLS, loses out-of-domain vs OLS
    const nonlin = runExtrapolationComparison({
      ...shared,
      slope: 1.2,
      nonlinearity: 3.0,
      noiseStd: 0.5,
      linearLambda: 0.2,
    });
    expect(nonlin.inDomainMetrics.treeMse).toBeLessThan(
      nonlin.inDomainMetrics.olsMse * 0.5,
    );
    expect(nonlin.outDomainMetrics.olsMse).toBeLessThan(
      nonlin.outDomainMetrics.treeMse * 0.5,
    );
  });
});
