import { describe, expect, it } from 'vitest';

import {
  compareBaggingVsRandomForest,
  evaluateCalibrationAndCost,
  evaluateL01ComplexityChallenge,
  evaluateL02BiasVarianceChallenge,
  evaluateL03CartChallenge,
  evaluateL04ForestChallenge,
  evaluateL05GbdtChallenge,
  evaluateL06XgbLgbChallenge,
  evaluateL07LgbRegChallenge,
  evaluateL08TimeSeriesCvChallenge,
  evaluateL09ImportanceShapChallenge,
  evaluateL10ExtrapolationCalibrationChallenge,
  explainSmallTreePrediction,
  generateCalibrationDataset,
  generateGbdt1DDataset,
  generateGrowthComparisonDataset,
  generateSnrTabularData,
  buildSecondOrderL2Tree,
  computeSplitGain,
  runBiasVarianceDecomposition,
  runDecisionTree2DExperiment,
  runExtrapolationComparison,
  runGbdtStepper,
  runImportanceDiagnostic,
  runModelComplexityExperiment,
  runTimeSeriesCvExperiment,
  trainLightGbmSandbox,
} from '../index';

describe('ml-tree-models V2 Guided Challenges (L01–L10)', () => {
  // -------------------------------------------------------------------------
  // L01
  // -------------------------------------------------------------------------
  it('L01: default overfit state is unsolved; optimal degree passes; underfit/outlier boundaries fail', () => {
    const exp = runModelComplexityExperiment({
      preset: 'sine_quad',
      nTrain: 32,
      nTest: 400,
      noiseStd: 0.35,
      outlierFraction: 0,
      outlierMagnitude: 4.5,
      maxDegree: 15,
      lambda: 0,
      huberDelta: 0.6,
      robustDegree: 13,
      nGrid: 101,
      seed: 42,
    });

    // Default initial state in Sim01 (overfit_memo, d=13)
    const defaultEval = evaluateL01ComplexityChallenge({
      experiment: exp,
      degree: 13,
      outlierFraction: 0,
    });
    expect(defaultEval.isSolved).toBe(false);

    // Realistic solvable state: optimal degree d*
    const solvedEval = evaluateL01ComplexityChallenge({
      experiment: exp,
      degree: exp.optimalDegree,
      outlierFraction: 0,
    });
    expect(solvedEval.isSolved).toBe(true);

    // Boundary failure: underfit d=1
    const underfitEval = evaluateL01ComplexityChallenge({
      experiment: exp,
      degree: 1,
      outlierFraction: 0,
    });
    expect(underfitEval.isSolved).toBe(false);

    // Boundary failure: contaminated outliers
    const outlierEval = evaluateL01ComplexityChallenge({
      experiment: exp,
      degree: exp.optimalDegree,
      outlierFraction: 0.15,
    });
    expect(outlierEval.isSolved).toBe(false);
  });

  // -------------------------------------------------------------------------
  // L02
  // -------------------------------------------------------------------------
  it('L02: default high-variance state is unsolved; balanced complexity passes; high-bias boundary fails', () => {
    const defaultRes = runBiasVarianceDecomposition({
      modelType: 'poly',
      degree: 10,
      preset: 'sine_quad',
      nTrain: 30,
      nRounds: 45,
      noiseStd: 0.35,
      nGrid: 61,
      maxSampleCurves: 22,
      samplingMode: 'stratified',
      seed: 101,
    });
    expect(evaluateL02BiasVarianceChallenge({ result: defaultRes }).isSolved).toBe(false);

    // Solvable: sweet spot d=3
    const solvedRes = runBiasVarianceDecomposition({
      modelType: 'poly',
      degree: 3,
      preset: 'sine_quad',
      nTrain: 30,
      nRounds: 45,
      noiseStd: 0.35,
      nGrid: 61,
      maxSampleCurves: 22,
      samplingMode: 'stratified',
      seed: 101,
    });
    expect(evaluateL02BiasVarianceChallenge({ result: solvedRes }).isSolved).toBe(true);

    // Boundary failure: high bias d=1
    const biasRes = runBiasVarianceDecomposition({
      modelType: 'poly',
      degree: 1,
      preset: 'sine_quad',
      nTrain: 30,
      nRounds: 45,
      noiseStd: 0.35,
      nGrid: 61,
      maxSampleCurves: 22,
      samplingMode: 'stratified',
      seed: 101,
    });
    expect(evaluateL02BiasVarianceChallenge({ result: biasRes }).isSolved).toBe(false);
  });

  // -------------------------------------------------------------------------
  // L03
  // -------------------------------------------------------------------------
  it('L03: default unpruned deep moons tree is unsolved; pruned balanced tree passes; 0-1 error & over-pruned fail', () => {
    // Default initial state in Sim03: moons, depth=6, minLeaf=1, ccpAlpha=0
    const defaultExp = runDecisionTree2DExperiment({
      preset: 'moons',
      criterion: 'gini',
      maxDepth: 6,
      minSamplesLeaf: 1,
      ccpAlpha: 0,
      nTrain: 160,
      nTest: 240,
      noiseStd: 0.22,
      seed: 73,
    });
    expect(
      evaluateL03CartChallenge({ experiment: defaultExp, criterion: 'gini' }).isSolved,
    ).toBe(false);

    // Solvable: ccpAlpha=0.015 + minSamplesLeaf=4
    const solvedExp = runDecisionTree2DExperiment({
      preset: 'moons',
      criterion: 'gini',
      maxDepth: 6,
      minSamplesLeaf: 4,
      ccpAlpha: 0.015,
      nTrain: 160,
      nTest: 240,
      noiseStd: 0.22,
      seed: 73,
    });
    const l03Res = evaluateL03CartChallenge({ experiment: solvedExp, criterion: 'gini' });
    expect(l03Res).toEqual({ ...l03Res, isSolved: true });

    // Boundary failure: 0-1 misclassification criterion
    const misclassExp = runDecisionTree2DExperiment({
      preset: 'moons',
      criterion: 'misclassification',
      maxDepth: 6,
      minSamplesLeaf: 4,
      ccpAlpha: 0.015,
      nTrain: 160,
      nTest: 240,
      noiseStd: 0.22,
      seed: 73,
    });
    expect(
      evaluateL03CartChallenge({
        experiment: misclassExp,
        criterion: 'misclassification',
      }).isSolved,
    ).toBe(false);

    // Boundary failure: over-pruned stump (ccpAlpha=0.10 -> 1 or 2 leaves)
    const overPrunedExp = runDecisionTree2DExperiment({
      preset: 'moons',
      criterion: 'gini',
      maxDepth: 6,
      minSamplesLeaf: 4,
      ccpAlpha: 0.1,
      nTrain: 160,
      nTest: 240,
      noiseStd: 0.22,
      seed: 73,
    });
    expect(
      evaluateL03CartChallenge({ experiment: overPrunedExp, criterion: 'gini' }).isSolved,
    ).toBe(false);
  });

  // -------------------------------------------------------------------------
  // L04
  // -------------------------------------------------------------------------
  it('L04: default degraded Bagging (m=p, B=15) is unsolved; tuned RF passes; shallow/over-small-m fail', () => {
    const defaultCmp = compareBaggingVsRandomForest({
      preset: 'high_dim_correlated',
      task: 'regression',
      nTrain: 160,
      nTest: 180,
      noiseStd: 0.9,
      nTrees: 15,
      rfMaxFeatures: 16,
      maxDepth: 10,
      minSamplesLeaf: 2,
      seed: 2025,
    });
    expect(
      evaluateL04ForestChallenge({
        comparison: defaultCmp,
        nTrees: 15,
        maxDepth: 10,
      }).isSolved,
    ).toBe(false);

    // Solvable: B=50, m=4, maxDepth=10
    const solvedCmp = compareBaggingVsRandomForest({
      preset: 'high_dim_correlated',
      task: 'regression',
      nTrain: 160,
      nTest: 180,
      noiseStd: 0.9,
      nTrees: 50,
      rfMaxFeatures: 4,
      maxDepth: 10,
      minSamplesLeaf: 2,
      seed: 2025,
    });
    expect(
      evaluateL04ForestChallenge({
        comparison: solvedCmp,
        nTrees: 50,
        maxDepth: 10,
      }).isSolved,
    ).toBe(true);

    // Boundary failure: shallow trees maxDepth=2
    const shallowCmp = compareBaggingVsRandomForest({
      preset: 'high_dim_correlated',
      task: 'regression',
      nTrain: 160,
      nTest: 180,
      noiseStd: 0.9,
      nTrees: 50,
      rfMaxFeatures: 4,
      maxDepth: 2,
      minSamplesLeaf: 2,
      seed: 2025,
    });
    expect(
      evaluateL04ForestChallenge({
        comparison: shallowCmp,
        nTrees: 50,
        maxDepth: 2,
      }).isSolved,
    ).toBe(false);
  });

  // -------------------------------------------------------------------------
  // L05
  // -------------------------------------------------------------------------
  it('L05: default early step & lr=0.20 is unsolved; slow shrinkage + converged step passes; lr>=1.5 fails', () => {
    const ds = generateGbdt1DDataset('step_sine', {
      nTrain: 50,
      nTest: 120,
      noiseStd: 0.25,
      seed: 77,
    });

    const defaultRes = runGbdtStepper({
      xTrain: ds.xTrain,
      yTrain: ds.yTrain,
      xTest: ds.xTest,
      yTest: ds.yTest,
      gridX: ds.gridX,
      loss: 'l2',
      learningRate: 0.2,
      maxDepth: 2,
      nRounds: 30,
      huberAlpha: 0.85,
      lambda: 0,
      subsample: 1.0,
      minSamplesLeaf: 2,
      seed: 90,
    });
    expect(evaluateL05GbdtChallenge({ result: defaultRes, currentStep: 3 }).isSolved).toBe(
      false,
    );

    // Solvable: learningRate=0.10, nRounds=35, step=bestTestStep
    const solvedRes = runGbdtStepper({
      xTrain: ds.xTrain,
      yTrain: ds.yTrain,
      xTest: ds.xTest,
      yTest: ds.yTest,
      gridX: ds.gridX,
      loss: 'l2',
      learningRate: 0.1,
      maxDepth: 2,
      nRounds: 35,
      huberAlpha: 0.85,
      lambda: 0,
      subsample: 1.0,
      minSamplesLeaf: 2,
      seed: 90,
    });
    expect(solvedRes.bestTestStep).toBeGreaterThanOrEqual(20);
    expect(
      evaluateL05GbdtChallenge({
        result: solvedRes,
        currentStep: solvedRes.bestTestStep,
      }).isSolved,
    ).toBe(true);

    // Boundary failure: overshoot lr=1.5
    const overshootRes = runGbdtStepper({
      xTrain: ds.xTrain,
      yTrain: ds.yTrain,
      xTest: ds.xTest,
      yTest: ds.yTest,
      gridX: ds.gridX,
      loss: 'l2',
      learningRate: 1.5,
      maxDepth: 2,
      nRounds: 35,
      huberAlpha: 0.85,
      lambda: 0,
      subsample: 1.0,
      minSamplesLeaf: 2,
      seed: 90,
    });
    expect(
      evaluateL05GbdtChallenge({
        result: overshootRes,
        currentStep: overshootRes.bestTestStep,
      }).isSolved,
    ).toBe(false);
  });

  // -------------------------------------------------------------------------
  // L06
  // -------------------------------------------------------------------------
  it('L06: default exact/low-lambda state is unsolved; histogram + lambda>=3 + Leaf-wise passes; over-gamma fails', () => {
    const data = generateGrowthComparisonDataset(160, 42);

    const runPair = (
      binning: 'exact' | 'histogram',
      lambda: number,
      gamma: number,
      maxBins = 16,
      targetStep = 7,
    ) => {
      const opts = {
        binning,
        maxLeaves: 8,
        maxDepth: -1,
        lambda,
        gamma,
        maxBins,
        minDataInLeaf: 2,
      };
      const levelTree = buildSecondOrderL2Tree(data.X, data.y, {
        ...opts,
        growth: 'level-wise',
      });
      const leafTree = buildSecondOrderL2Tree(data.X, data.y, {
        ...opts,
        growth: 'leaf-wise',
      });
      const stepIdx = Math.min(targetStep, levelTree.steps.length - 1, leafTree.steps.length - 1);
      return {
        levelStep: levelTree.steps[stepIdx],
        leafStep: leafTree.steps[stepIdx],
        newtonGain: computeSplitGain(-3, 2, 3, 2, lambda, gamma),
      };
    };

    // Default initial state: exact, lambda=1, gamma=0.2
    const def = runPair('exact', 1, 0.2, 16, 7);
    expect(
      evaluateL06XgbLgbChallenge({
        binning: 'exact',
        lambda: 1,
        newtonGain: def.newtonGain,
        levelStep: def.levelStep,
        leafStep: def.leafStep,
      }).isSolved,
    ).toBe(false);

    // Solvable: histogram, lambda=4, gamma=0.2, maxBins=32 (or step 5 with maxBins=16)
    const solved = runPair('histogram', 4, 0.2, 32, 7);
    const l06Res = evaluateL06XgbLgbChallenge({
      binning: 'histogram',
      lambda: 4,
      newtonGain: solved.newtonGain,
      levelStep: solved.levelStep,
      leafStep: solved.leafStep,
    });
    expect(l06Res).toEqual({ ...l06Res, isSolved: true });

    // Boundary failure: gamma=50 blocks Newton split gain
    const overGamma = runPair('histogram', 4, 50, 32, 7);
    expect(
      evaluateL06XgbLgbChallenge({
        binning: 'histogram',
        lambda: 4,
        newtonGain: overGamma.newtonGain,
        levelStep: overGamma.levelStep,
        leafStep: overGamma.leafStep,
      }).isSolved,
    ).toBe(false);
  });

  // -------------------------------------------------------------------------
  // L07 (Explicitly Required: Low-SNR LightGBM Regularization)
  // -------------------------------------------------------------------------
  it('L07: default nuke state is unsolved; regularized LightGBM with bagging_freq>=1 beats nuke baseline; silent bagging_freq=0 fails', () => {
    const dataset = generateSnrTabularData({
      nTrain: 220,
      nTest: 220,
      nSignalFeatures: 3,
      nNoiseFeatures: 8,
      snr: 0.3,
      seed: 42,
    });

    // Default 'nuke' preset
    const nukeRes = trainLightGbmSandbox(dataset, {
      numLeaves: 31,
      maxDepth: -1,
      minDataInLeaf: 2,
      lambdaL2: 0,
      pathSmooth: 0,
      featureFraction: 1.0,
      baggingFraction: 1.0,
      baggingFreq: 0,
      learningRate: 0.12,
      nRounds: 45,
      seed: 142,
    });
    expect(
      evaluateL07LgbRegChallenge({
        dataset,
        result: nukeRes,
        baselineResult: nukeRes,
      }).isSolved,
    ).toBe(false);

    // Solvable 'safe' regularized configuration
    const safeRes = trainLightGbmSandbox(dataset, {
      numLeaves: 7,
      maxDepth: 3,
      minDataInLeaf: 20,
      lambdaL2: 10,
      pathSmooth: 5,
      featureFraction: 0.8,
      baggingFraction: 0.8,
      baggingFreq: 1,
      learningRate: 0.08,
      nRounds: 45,
      seed: 142,
    });
    expect(
      evaluateL07LgbRegChallenge({
        dataset,
        result: safeRes,
        baselineResult: nukeRes,
      }).isSolved,
    ).toBe(true);

    // Boundary failure: silent bagging bug (bagging_fraction=0.8 but bagging_freq=0)
    const silentBugRes = trainLightGbmSandbox(dataset, {
      numLeaves: 7,
      maxDepth: 3,
      minDataInLeaf: 20,
      lambdaL2: 10,
      pathSmooth: 5,
      featureFraction: 0.8,
      baggingFraction: 0.8,
      baggingFreq: 0,
      learningRate: 0.08,
      nRounds: 45,
      seed: 142,
    });
    expect(
      evaluateL07LgbRegChallenge({
        dataset,
        result: silentBugRes,
        baselineResult: nukeRes,
      }).isSolved,
    ).toBe(false);

    // Boundary failure: full-binary leaves violation (maxDepth=3, numLeaves=8 >= 2^3)
    const fullLeavesRes = trainLightGbmSandbox(dataset, {
      numLeaves: 8,
      maxDepth: 3,
      minDataInLeaf: 20,
      lambdaL2: 10,
      pathSmooth: 5,
      featureFraction: 0.8,
      baggingFraction: 0.8,
      baggingFreq: 1,
      learningRate: 0.08,
      nRounds: 45,
      seed: 142,
    });
    expect(
      evaluateL07LgbRegChallenge({
        dataset,
        result: fullLeavesRes,
        baselineResult: nukeRes,
      }).isSolved,
    ).toBe(false);
  });

  // -------------------------------------------------------------------------
  // L08
  // -------------------------------------------------------------------------
  it('L08: default random-kfold is unsolved; purged-walk-forward with embargo>=2 passes; embargo=0 fails', () => {
    const exp = runTimeSeriesCvExperiment({
      T: 260,
      phi: 0.9,
      horizon: 10,
      embargo: 3,
      noiseStd: 1.0,
      signalStrength: 0.25,
      kFolds: 5,
      nSplits: 4,
      holdoutFraction: 0.25,
      modelType: 'tree',
      treeMaxDepth: 5,
      nTrees: 12,
      learningRate: 0.2,
      ridgeLambda: 1.0,
      seed: 42,
    });

    // Default initial selection: random-kfold
    expect(
      evaluateL08TimeSeriesCvChallenge({
        experiment: exp,
        selectedMethod: 'random-kfold',
        phi: 0.9,
        horizon: 10,
        embargo: 3,
      }).isSolved,
    ).toBe(false);

    // Solvable: purged-walk-forward with embargo >= 2
    expect(
      evaluateL08TimeSeriesCvChallenge({
        experiment: exp,
        selectedMethod: 'purged-walk-forward',
        phi: 0.9,
        horizon: 10,
        embargo: 3,
      }).isSolved,
    ).toBe(true);

    // Boundary failure: naive-walk-forward
    expect(
      evaluateL08TimeSeriesCvChallenge({
        experiment: exp,
        selectedMethod: 'naive-walk-forward',
        phi: 0.9,
        horizon: 10,
        embargo: 3,
      }).isSolved,
    ).toBe(false);

    // Boundary failure: embargo=0
    expect(
      evaluateL08TimeSeriesCvChallenge({
        experiment: exp,
        selectedMethod: 'purged-walk-forward',
        phi: 0.9,
        horizon: 10,
        embargo: 0,
      }).isSolved,
    ).toBe(false);
  });

  // -------------------------------------------------------------------------
  // L09
  // -------------------------------------------------------------------------
  it('L09: default overfit_trap is unsolved; regularized + binary_signal identification passes; picking noise fails', () => {
    const creditExp = explainSmallTreePrediction([-1.2, 1.5, -0.8, 0.6]);

    const overfitDiag = runImportanceDiagnostic({
      nTrain: 240,
      nVal: 240,
      nNoiseFeatures: 2,
      maxDepth: 7,
      minDataInLeaf: 2,
      nTrees: 22,
      learningRate: 0.15,
      lambdaL2: 0,
      nPermutations: 16,
      seed: 42,
    });

    // Default initial state
    expect(
      evaluateL09ImportanceShapChallenge({
        diag: overfitDiag,
        creditExplanation: creditExp,
        selectedTopFeature: '',
      }).isSolved,
    ).toBe(false);

    // Regularized state
    const regDiag = runImportanceDiagnostic({
      nTrain: 240,
      nVal: 240,
      nNoiseFeatures: 2,
      maxDepth: 3,
      minDataInLeaf: 12,
      nTrees: 18,
      learningRate: 0.15,
      lambdaL2: 5,
      nPermutations: 16,
      seed: 42,
    });

    // Solvable
    expect(
      evaluateL09ImportanceShapChallenge({
        diag: regDiag,
        creditExplanation: creditExp,
        selectedTopFeature: 'binary_signal',
      }).isSolved,
    ).toBe(true);

    // Boundary failure: user picks high_card_noise_1 instead of binary_signal
    expect(
      evaluateL09ImportanceShapChallenge({
        diag: regDiag,
        creditExplanation: creditExp,
        selectedTopFeature: 'high_card_noise_1',
      }).isSolved,
    ).toBe(false);
  });

  // -------------------------------------------------------------------------
  // L10
  // -------------------------------------------------------------------------
  it('L10: default naive threshold t=0.50 is unsolved; aligned t*=0.20 + w+=1 passes; scale_pos_weight=10 fails', () => {
    const extrapComp = runExtrapolationComparison({
      nTrain: 80,
      trainMin: 0,
      trainMax: 10,
      evalMin: -4,
      evalMax: 18,
      evalSteps: 111,
      slope: 1.8,
      intercept: 1.0,
      nonlinearity: 0.6,
      noiseStd: 0.3,
      treeMaxDepth: 4,
      treeMinSamplesLeaf: 4,
      gbdtRounds: 20,
      gbdtLearningRate: 0.15,
      linearTreeMaxDepth: 3,
      linearTreeMinSamplesLeaf: 10,
      linearLambda: 0.05,
      seed: 43,
    });

    const calibDataset = generateCalibrationDataset({
      n: 1500,
      priorLogit: -2.2,
      signalStd: 1.85,
      seed: 42,
    });

    // Default initial state: threshold=0.50, costFn=4 -> optimalThreshold=0.20
    const defaultCalib = evaluateCalibrationAndCost(
      calibDataset.y,
      calibDataset.rawLogOdds,
      {
        temperature: 1.0,
        scalePosWeight: 1.0,
        threshold: 0.5,
        costFp: 1,
        costFn: 4,
        nBins: 10,
        sweepPoints: 65,
      },
    );
    expect(
      evaluateL10ExtrapolationCalibrationChallenge({
        extrapComp,
        linearLambda: 0.05,
        calibRes: defaultCalib,
      }).isSolved,
    ).toBe(false);

    // Solvable: threshold aligned to 0.20, scalePosWeight=1.0, temperature=1.0
    const solvedCalib = evaluateCalibrationAndCost(
      calibDataset.y,
      calibDataset.rawLogOdds,
      {
        temperature: 1.0,
        scalePosWeight: 1.0,
        threshold: 0.2,
        costFp: 1,
        costFn: 4,
        nBins: 10,
        sweepPoints: 65,
      },
    );
    const l10Res = evaluateL10ExtrapolationCalibrationChallenge({
      extrapComp,
      linearLambda: 0.05,
      calibRes: solvedCalib,
    });
    expect(l10Res).toEqual({ ...l10Res, isSolved: true });

    // Boundary failure: scale_pos_weight=10 destroys calibration even if t=0.20
    const spwCalib = evaluateCalibrationAndCost(
      calibDataset.y,
      calibDataset.rawLogOdds,
      {
        temperature: 1.0,
        scalePosWeight: 10.0,
        threshold: 0.2,
        costFp: 1,
        costFn: 4,
        nBins: 10,
        sweepPoints: 65,
      },
    );
    expect(
      evaluateL10ExtrapolationCalibrationChallenge({
        extrapComp,
        linearLambda: 0.05,
        calibRes: spwCalib,
      }).isSolved,
    ).toBe(false);
  });
});
