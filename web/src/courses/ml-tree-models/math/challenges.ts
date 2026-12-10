/**
 * Pure-Math Guided Discovery Challenge Evaluators for `ml-tree-models` (L01–L10).
 *
 * Zero React/DOM dependencies. Every evaluator computes pass/fail and structured
 * checklist feedback strictly from the real underlying math engines.
 */

import type { ChallengeCheckItem } from '../../../shell/types';
import type { ModelComplexityResult } from './modelComplexity';
import type { BiasVarianceResult } from './biasVariance';
import type { ClassificationCriterion, DecisionTree2DExperimentResult } from './decisionTree2d';
import type { BaggingVsRfComparisonResult } from './baggingForest';
import type { GbdtStepperResult } from './gbdtStepper';
import type { SplitBinningMode, TreeGrowthStep } from './xgbLgbCore';
import {
  trainLightGbmSandbox,
  type LgbSandboxResult,
  type SnrTabularDataset,
} from './lgbRegularizationSandbox';
import type { TimeSeriesCvExperimentResult } from './timeSeriesCv';
import type { ImportanceDiagnosticResult, SmallTreeShapExplanation } from './importanceShap';
import type { CalibrationEvalResult, ExtrapolationComparisonResult } from './extrapolationCalibration';

export interface ChallengeEvaluation {
  isSolved: boolean;
  checklist: ChallengeCheckItem[];
  progressLabel: string;
}

// ---------------------------------------------------------------------------
// L01: Model Complexity & U-Curve Sweet Spot
// ---------------------------------------------------------------------------
export interface L01ChallengeInput {
  experiment: ModelComplexityResult;
  degree: number;
  outlierFraction: number;
}

export function evaluateL01ComplexityChallenge({
  experiment,
  degree,
  outlierFraction,
}: L01ChallengeInput): ChallengeEvaluation {
  const curr = experiment.sweep[Math.max(0, Math.min(experiment.sweep.length - 1, degree - 1))];
  const opt = experiment.sweep[Math.max(0, Math.min(experiment.sweep.length - 1, experiment.optimalDegree - 1))];

  const cleanData = outlierFraction === 0;
  const notMemorizing = curr.trainMse >= experiment.irreducibleError * 0.7;
  const nearValley = curr.testMse <= opt.testMse * 1.05;
  const hitOptimal = degree === experiment.optimalDegree;

  const isSolved = cleanData && notMemorizing && nearValley && hitOptimal;

  return {
    isSolved,
    progressLabel: `当前 d=${degree}（最优 d*=${experiment.optimalDegree}） · 测试 MSE ${curr.testMse.toFixed(3)} / 最优 ${opt.testMse.toFixed(3)}`,
    checklist: [
      {
        label: '在洁净分布上寻优（异常值比例 = 0%）',
        met: cleanData,
      },
      {
        label: `未在训练集背诵噪声（Train MSE ≥ ${(experiment.irreducibleError * 0.7).toFixed(3)}）`,
        met: notMemorizing,
      },
      {
        label: `复杂度精准踩在 U 型谷底 d* = ${experiment.optimalDegree}（测试 MSE ≤ ${(opt.testMse * 1.05).toFixed(3)}）`,
        met: hitOptimal && nearValley,
      },
    ],
  };
}

// ---------------------------------------------------------------------------
// L02: Bias-Variance Orthogonal Decomposition
// ---------------------------------------------------------------------------
export interface L02ChallengeInput {
  result: BiasVarianceResult;
}

export function evaluateL02BiasVarianceChallenge({
  result,
}: L02ChallengeInput): ChallengeEvaluation {
  const lowBias = result.biasSquared <= 0.025;
  const lowVar = result.variance <= 0.03;
  const mseTarget = result.irreducibleError + 0.04;
  const lowTotal = result.expectedTestMseExact <= mseTarget;

  return {
    isSolved: lowBias && lowVar && lowTotal,
    progressLabel: `Bias²=${result.biasSquared.toFixed(3)} · Var=${result.variance.toFixed(3)} · 期望MSE=${result.expectedTestMseExact.toFixed(3)}（目标 ≤ ${mseTarget.toFixed(3)}）`,
    checklist: [
      {
        label: '压低瞄准偏差（Bias² ≤ 0.025）',
        met: lowBias,
      },
      {
        label: '压低平行宇宙手抖方差（Variance ≤ 0.030）',
        met: lowVar,
      },
      {
        label: `总期望测试 MSE 逼近噪声极限（≤ σ² + 0.040 = ${mseTarget.toFixed(3)}）`,
        met: lowTotal,
      },
    ],
  };
}

// ---------------------------------------------------------------------------
// L03: CART 2D Splitting, Impurity & Cost-Complexity Pruning
// ---------------------------------------------------------------------------
export interface L03ChallengeInput {
  experiment: DecisionTree2DExperimentResult;
  criterion: ClassificationCriterion;
}

export function evaluateL03CartChallenge({
  experiment,
  criterion,
}: L03ChallengeInput): ChallengeEvaluation {
  const trainAcc = experiment.trainEval.accuracy;
  const testAcc = experiment.testEval.accuracy;
  const gap = trainAcc - testAcc;
  const nLeaves = experiment.tree.nLeaves;

  const validCriterion = criterion !== 'misclassification';
  const compactTree = nLeaves >= 3 && nLeaves <= 8;
  const highTestAcc = testAcc >= 0.85;
  const lowOverfitGap = gap <= 0.06;

  return {
    isSolved: validCriterion && compactTree && highTestAcc && lowOverfitGap,
    progressLabel: `叶数 ${nLeaves}（目标 3–8） · 测试准确率 ${(testAcc * 100).toFixed(1)}%（目标 ≥ 85%） · 落差 ${(gap * 100).toFixed(1)}%`,
    checklist: [
      {
        label: '使用严格凹生长尺子（基尼 Gini 或 交叉熵 Entropy）',
        met: validCriterion,
      },
      {
        label: '靠剪枝/叶底线控制树简洁度（3 ≤ 叶子数 ≤ 8）',
        met: compactTree,
      },
      {
        label: '测试集准确率 ≥ 85.0% 且训练-测试落差 ≤ 6.0 个百分点',
        met: highTestAcc && lowOverfitGap,
      },
    ],
  };
}

// ---------------------------------------------------------------------------
// L04: Bagging vs Random Forest Decorrelation
// ---------------------------------------------------------------------------
export interface L04ChallengeInput {
  comparison: BaggingVsRfComparisonResult;
  nTrees: number;
  maxDepth: number;
}

export function evaluateL04ForestChallenge({
  comparison,
  nTrees,
  maxDepth,
}: L04ChallengeInput): ChallengeEvaluation {
  const { bagging, randomForest, dataset } = comparison;
  const subspaced =
    randomForest.maxFeatures >= 2 && randomForest.maxFeatures < dataset.nFeatures;
  const enoughTreesAndDepth = nTrees >= 40 && maxDepth >= 6;
  const decorrelated = randomForest.empiricalRho < bagging.empiricalRho - 0.03;
  const singleReduction =
    bagging.singleTreeAvgTestError > 1e-9
      ? (bagging.singleTreeAvgTestError - randomForest.finalTestError) /
        bagging.singleTreeAvgTestError
      : 0;
  const beatsBaggingAndSingle =
    randomForest.finalTestError < bagging.finalTestError - 1e-4 &&
    singleReduction >= 0.25;

  return {
    isSolved: subspaced && enoughTreesAndDepth && decorrelated && beatsBaggingAndSingle,
    progressLabel: `m=${randomForest.maxFeatures}/${dataset.nFeatures} · ρ̂: Bag ${bagging.empiricalRho.toFixed(2)} → RF ${randomForest.empiricalRho.toFixed(2)} · 降幅 ${(singleReduction * 100).toFixed(1)}%`,
    checklist: [
      {
        label: `开启特征随机子空间去相关（2 ≤ m < ${dataset.nFeatures}）`,
        met: subspaced,
      },
      {
        label: '保持深树低偏差（maxDepth ≥ 6）与足量集成（B ≥ 40 棵）',
        met: enoughTreesAndDepth,
      },
      {
        label: '实证相关性显著下降（ρ̂_RF < ρ̂_Bag − 0.03）并击败 Bagging 与单棵树（降幅 ≥ 25%）',
        met: decorrelated && beatsBaggingAndSingle,
      },
    ],
  };
}

// ---------------------------------------------------------------------------
// L05: GBDT Stepper Shrinkage & Early-Stop Convergence
// ---------------------------------------------------------------------------
export interface L05ChallengeInput {
  result: GbdtStepperResult;
  currentStep: number;
}

export function evaluateL05GbdtChallenge({
  result,
  currentStep,
}: L05ChallengeInput): ChallengeEvaluation {
  const safeStep = Math.max(0, Math.min(result.steps.length - 1, currentStep));
  const snap = result.steps[safeStep];
  const goodShrinkage = result.learningRate >= 0.05 && result.learningRate <= 0.15;
  const enoughSteps = safeStep >= 20;
  const lowTestLoss =
    snap.testLoss <= result.minTestLoss * 1.05 && snap.testLoss <= 0.14;

  return {
    isSolved: goodShrinkage && enoughSteps && lowTestLoss,
    progressLabel: `ν=${result.learningRate.toFixed(2)} · 第 ${safeStep} 轮 · 测试损失=${snap.testLoss.toFixed(3)}（目标 ≤ 0.140）`,
    checklist: [
      {
        label: '启用稳健慢学收缩（0.05 ≤ 学习率 ν ≤ 0.15）',
        met: goodShrinkage,
      },
      {
        label: '推进步进至中后期（当前轮数 m ≥ 20）',
        met: enoughSteps,
      },
      {
        label: '测试损失 ≤ 0.140 且紧贴本配置最优谷底（≤ 1.05 × minTestLoss）',
        met: lowTestLoss,
      },
    ],
  };
}

// ---------------------------------------------------------------------------
// L06: XGBoost 2nd-Order Regularization & LightGBM Histogram + Leaf-wise
// ---------------------------------------------------------------------------
export interface L06ChallengeInput {
  binning: SplitBinningMode;
  lambda: number;
  newtonGain: number;
  levelStep: TreeGrowthStep;
  leafStep: TreeGrowthStep;
}

export function evaluateL06XgbLgbChallenge({
  binning,
  lambda,
  newtonGain,
  levelStep,
  leafStep,
}: L06ChallengeInput): ChallengeEvaluation {
  const scanSavingPct =
    leafStep.naiveSampleScans > 0
      ? ((leafStep.naiveSampleScans - leafStep.histogramSampleScans) /
          leafStep.naiveSampleScans) *
        100
      : 0;

  const histogramActive = binning === 'histogram' && scanSavingPct >= 25;
  const regularizedNewton = lambda >= 3.0 && newtonGain > 0;
  const leafWiseAdvantage =
    leafStep.leafCount >= 5 && leafStep.totalObj <= levelStep.totalObj + 1e-6;

  return {
    isSolved: histogramActive && regularizedNewton && leafWiseAdvantage,
    progressLabel: `扫描节省 ${scanSavingPct.toFixed(1)}% · λ=${lambda.toFixed(1)} · Leaf Obj ${leafStep.totalObj.toFixed(1)} vs Level ${levelStep.totalObj.toFixed(1)}`,
    checklist: [
      {
        label: '开启「直方图 + 作差」分桶模式且累计扫描节省 ≥ 25%',
        met: histogramActive,
      },
      {
        label: '设置稳健二阶 L2 正则（λ ≥ 3.0）并保持牛顿分裂增益 > 0',
        met: regularizedNewton,
      },
      {
        label: '分裂 ≥ 5 片叶且展现 Leaf-wise 目标优势或非对称深枝（Obj_leaf ≤ Obj_level）',
        met: leafWiseAdvantage,
      },
    ],
  };
}

// ---------------------------------------------------------------------------
// L07: Low-SNR LightGBM Regularization (Beats Aggressive Overfit Baseline)
// ---------------------------------------------------------------------------
export interface L07ChallengeInput {
  dataset: SnrTabularDataset;
  result: LgbSandboxResult;
  baselineResult?: LgbSandboxResult;
}

export function evaluateL07LgbRegChallenge({
  dataset,
  result,
  baselineResult,
}: L07ChallengeInput): ChallengeEvaluation {
  const nukeBaseline =
    baselineResult ??
    trainLightGbmSandbox(dataset, {
      numLeaves: 31,
      maxDepth: -1,
      minDataInLeaf: 2,
      lambdaL2: 0,
      pathSmooth: 0,
      featureFraction: 1.0,
      baggingFraction: 1.0,
      baggingFreq: 0,
      learningRate: 0.12,
      nRounds: result.params.nRounds,
      seed: result.params.seed,
    });

  const p = result.params;
  const lowSnrRegime = dataset.targetSnr <= 0.35 && dataset.nNoiseFeatures >= 8;
  const capacityCapped =
    p.numLeaves <= 15 &&
    p.maxDepth > 0 &&
    p.maxDepth <= 5 &&
    p.numLeaves < Math.pow(2, p.maxDepth);
  const leafFloorSafe = p.minDataInLeaf >= 12;
  const l2AndBaggingActive =
    p.lambdaL2 >= 5 &&
    p.baggingFraction < 1.0 &&
    p.baggingFreq >= 1 &&
    result.baggingTriggeredCount > 0;
  const noPathSmoothTrap = !(p.pathSmooth > 0 && p.minDataInLeaf < 2);
  const beatsNuke =
    result.finalTestMse <= nukeBaseline.finalTestMse * 0.85 &&
    result.finalOverfitGap < nukeBaseline.finalOverfitGap * 0.55;

  return {
    isSolved:
      lowSnrRegime &&
      capacityCapped &&
      leafFloorSafe &&
      l2AndBaggingActive &&
      noPathSmoothTrap &&
      beatsNuke,
    progressLabel: `Test MSE ${result.finalTestMse.toFixed(2)} vs 核爆基线 ${nukeBaseline.finalTestMse.toFixed(2)} · 缺口 +${result.finalOverfitGap.toFixed(2)}`,
    checklist: [
      {
        label: '处于低信噪比高噪声环境（SNR ≤ 0.35 且噪声特征 ≥ 8 列）',
        met: lowSnrRegime,
      },
      {
        label: '限制树容量（num_leaves ≤ 15、1 ≤ max_depth ≤ 5 且 num_leaves < 2^max_depth）与 min_data_in_leaf ≥ 12',
        met: capacityCapped && leafFloorSafe,
      },
      {
        label: '开启 L2 正则（λ ≥ 5）与真实生效的行采样（bagging_fraction < 1 且 bagging_freq ≥ 1，无静默 Bug）',
        met: l2AndBaggingActive && noPathSmoothTrap,
      },
      {
        label: `终轮 Test MSE 击败核爆基线 ≥ 15%（≤ ${(nukeBaseline.finalTestMse * 0.85).toFixed(2)}）且过拟合缺口大幅收敛`,
        met: beatsNuke,
      },
    ],
  };
}

// ---------------------------------------------------------------------------
// L08: Time-Series Leakage Elimination via Purged + Embargo CV
// ---------------------------------------------------------------------------
export type CvMethodChoice = 'random-kfold' | 'naive-walk-forward' | 'purged-walk-forward';

export interface L08ChallengeInput {
  experiment: TimeSeriesCvExperimentResult;
  selectedMethod: CvMethodChoice;
  phi: number;
  horizon: number;
  embargo: number;
}

export function evaluateL08TimeSeriesCvChallenge({
  experiment,
  selectedMethod,
  phi,
  horizon,
  embargo,
}: L08ChallengeInput): ChallengeEvaluation {
  const autocorrelatedRegime = phi >= 0.6 && horizon >= 5;
  const usesPurged = selectedMethod === 'purged-walk-forward';
  const validGapAndZeroLeak =
    embargo >= 2 &&
    experiment.purgedWalkForward.avgLeakedTrainCount === 0 &&
    Math.abs(experiment.purgedWalkForward.optimismBias) <
      Math.abs(experiment.randomKFold.optimismBias);

  return {
    isSolved: autocorrelatedRegime && usesPurged && validGapAndZeroLeak,
    progressLabel: `当前方案：${selectedMethod} · 隔离带 gap=${horizon + embargo} · Purged 泄露=${experiment.purgedWalkForward.avgLeakedTrainCount} 条`,
    checklist: [
      {
        label: '处于强自相关多期时序环境（φ ≥ 0.60 且前瞻跨度 h ≥ 5）',
        met: autocorrelatedRegime,
      },
      {
        label: '关闭随机打乱与朴素零间隔切分，改用 Purged + Embargo Walk-Forward',
        met: usesPurged,
      },
      {
        label: '设置足够禁运缓冲（Embargo e ≥ 2），实现 0 条样本泄露并显著消除虚假乐观偏差',
        met: validGapAndZeroLeak,
      },
    ],
  };
}

// ---------------------------------------------------------------------------
// L09: Feature Importance Trap vs OOS Permutation & SHAP Identification
// ---------------------------------------------------------------------------
export interface L09ChallengeInput {
  diag: ImportanceDiagnosticResult;
  creditExplanation: SmallTreeShapExplanation;
  selectedTopFeature: string;
}

export function evaluateL09ImportanceShapChallenge({
  diag,
  creditExplanation,
  selectedTopFeature,
}: L09ChallengeInput): ChallengeEvaluation {
  const noiseSplitShare = diag.features
    .filter((f) => f.kind === 'high-card-noise')
    .reduce((acc, f) => acc + f.splitShare, 0);

  const noiseSuppressed = noiseSplitShare < 0.15 && diag.valMse < 3.6;
  const identifiedTrueDriver =
    selectedTopFeature.length > 0 &&
    selectedTopFeature === diag.topByPermutation &&
    diag.topByPermutation === 'binary_signal';
  const shapExact =
    creditExplanation.exactShap.sumCheckError < 1e-9 &&
    creditExplanation.kernelShapMaxDiff < 1e-9;

  return {
    isSolved: noiseSuppressed && identifiedTrueDriver && shapExact,
    progressLabel: `白噪声 Split 占比 ${(noiseSplitShare * 100).toFixed(1)}%（目标 < 15%） · 验证 MSE ${diag.valMse.toFixed(2)} · 已识别：${selectedTopFeature || '未选择'}`,
    checklist: [
      {
        label: '开启正则或压低树深，将纯噪声列 Split 占比压低至 < 15%（且 Val MSE < 3.60）',
        met: noiseSuppressed,
      },
      {
        label: '依据验证集 OOS 置换重要性识破假神，选出真实头号驱动特征 (binary_signal)',
        met: identifiedTrueDriver,
      },
      {
        label: 'SHAP 加法闭环与 Theorem 2 Kernel SHAP 一致性校验（误差 < 1e-9）',
        met: shapExact,
      },
    ],
  };
}

// ---------------------------------------------------------------------------
// L10: Extrapolation Awareness & Probability Calibration + Optimal Threshold
// ---------------------------------------------------------------------------
export interface L10ChallengeInput {
  extrapComp: ExtrapolationComparisonResult;
  linearLambda: number;
  calibRes: CalibrationEvalResult;
}

export function evaluateL10ExtrapolationCalibrationChallenge({
  extrapComp,
  linearLambda,
  calibRes,
}: L10ChallengeInput): ChallengeEvaluation {
  const uncorruptedProbs =
    Math.abs(calibRes.scalePosWeight - 1.0) < 1e-6 &&
    calibRes.temperature >= 0.85 &&
    calibRes.temperature <= 1.15;
  const wellCalibrated = calibRes.ece < 0.03 && calibRes.brierScore <= 0.115;
  const thresholdAligned =
    Math.abs(calibRes.confusion.threshold - calibRes.optimalThreshold) <= 0.03 &&
    calibRes.confusion.expectedCost <= calibRes.optimalConfusion.expectedCost + 0.008;
  const linearExtrapolates =
    linearLambda >= 0.05 &&
    extrapComp.outDomainMetrics.linearTreeMse < extrapComp.outDomainMetrics.treeMse * 0.4;

  return {
    isSolved: uncorruptedProbs && wellCalibrated && thresholdAligned && linearExtrapolates,
    progressLabel: `ECE=${calibRes.ece.toFixed(3)} · Brier=${calibRes.brierScore.toFixed(3)} · t=${calibRes.confusion.threshold.toFixed(2)}（最优 t*=${calibRes.optimalThreshold.toFixed(2)}）`,
    checklist: [
      {
        label: '保持概率原貌未失真（scale_pos_weight = 1.0 且温度 0.85 ≤ T ≤ 1.15）',
        met: uncorruptedProbs,
      },
      {
        label: '维持高精度校准（ECE < 0.030 且 Brier Score ≤ 0.115）',
        met: wellCalibrated,
      },
      {
        label: `下游决策阈值对齐贝叶斯最优 t* = ${calibRes.optimalThreshold.toFixed(2)}（|t − t*| ≤ 0.03，代价贴近最低谷）`,
        met: thresholdAligned,
      },
      {
        label: '在越界外推区保持分段线性树（linear_lambda ≥ 0.05）显著优于平顶标准树',
        met: linearExtrapolates,
      },
    ],
  };
}
