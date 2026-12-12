import { useEffect, useMemo, useState } from 'react';
import {
  FastForward,
  Flame,
  Pause,
  Play,
  RefreshCw,
  RotateCcw,
  StepBack,
  StepForward,
  Target,
} from 'lucide-react';
import {
  generateGbdt1DDataset,
  runGbdtStepper,
  type Gbdt1DPreset,
  type GbdtLossType,
  type GbdtStepSnapshot,
  type GbdtStepperResult,
} from '../math/gbdtStepper';
import { MetricCard } from '../../../shell/ui/MetricCard';
import { SliderControl } from '../../../shell/ui/SliderControl';
import { LineChartSvg, type ChartSeries, type VerticalGuide } from '../../../shell/ui/SvgChart';
import { ChallengeCard } from '../../../shell/ui/ChallengeCard';
import { evaluateL05GbdtChallenge } from '../math/challenges';

type ScenarioId =
  | 'standard_slow'
  | 'outlier_trap'
  | 'overshoot_diverge'
  | 'overfit_inflection'
  | 'binary_logloss'
  | 'custom';

interface ScenarioPreset {
  id: Exclude<ScenarioId, 'custom'>;
  label: string;
  dataset: Gbdt1DPreset;
  loss: GbdtLossType;
  learningRate: number;
  maxDepth: number;
  nRounds: number;
  subsample: number;
  initialStep: number;
}

const SCENARIO_PRESETS: ScenarioPreset[] = [
  {
    id: 'standard_slow',
    label: '阶梯正弦波 · 标准慢学 (L2, ν=0.20)',
    dataset: 'step_sine',
    loss: 'l2',
    learningRate: 0.2,
    maxDepth: 2,
    nRounds: 30,
    subsample: 1.0,
    initialStep: 3,
  },
  {
    id: 'outlier_trap',
    label: '10% 离群尖峰 · L2 崩盘 vs Huber 救场',
    dataset: 'outlier_wave',
    loss: 'l2',
    learningRate: 0.25,
    maxDepth: 2,
    nRounds: 25,
    subsample: 1.0,
    initialStep: 12,
  },
  {
    id: 'overshoot_diverge',
    label: '步长过大发散警报 (ν=2.10 炸裂实验)',
    dataset: 'toy_step',
    loss: 'l2',
    learningRate: 2.1,
    maxDepth: 1,
    nRounds: 12,
    subsample: 1.0,
    initialStep: 6,
  },
  {
    id: 'overfit_inflection',
    label: '过拟合拐点实战 (ν=0.80, 深度 d=3)',
    dataset: 'step_sine',
    loss: 'l2',
    learningRate: 0.8,
    maxDepth: 3,
    nRounds: 35,
    subsample: 1.0,
    initialStep: 25,
  },
  {
    id: 'binary_logloss',
    label: '二分类概率拟合 (Log-Loss 牛顿步)',
    dataset: 'binary_sigmoid_wave',
    loss: 'logloss',
    learningRate: 0.25,
    maxDepth: 2,
    nRounds: 30,
    subsample: 1.0,
    initialStep: 8,
  },
];

const LOSS_OPTIONS: Array<{ id: GbdtLossType; label: string; shortDesc: string }> = [
  { id: 'l2', label: 'L2 平方损失', shortDesc: '伪残差 = y − F，叶值 = 残差均值' },
  { id: 'l1', label: 'L1 绝对损失', shortDesc: '伪残差 = sign(y − F)，叶值 = 残差中位数' },
  { id: 'huber', label: 'Huber 鲁棒损失', shortDesc: '大残差截断在 ±δ_m，抗离群点兼顾效率' },
  { id: 'logloss', label: 'Log-Loss 二分类', shortDesc: '伪残差 = y − p，叶值 = −Σg / (Σh + λ) 牛顿步' },
];

const DATASET_LABELS: Record<Gbdt1DPreset, string> = {
  step_sine: '阶梯正弦波',
  outlier_wave: '10% 输出离群尖峰波',
  binary_sigmoid_wave: '二分类 S 型概率波',
  toy_step: '4 点手算台阶 (y=[2,2,10,10])',
};

function formatCompact(v: number): string {
  if (!Number.isFinite(v)) return '∞';
  const abs = Math.abs(v);
  if (abs >= 1e5) return v.toExponential(1);
  if (abs >= 100) return v.toFixed(0);
  if (abs >= 10) return v.toFixed(1);
  return v.toFixed(3);
}

function formatAxisNum(v: number): string {
  if (!Number.isFinite(v)) return '—';
  const abs = Math.abs(v);
  if (abs >= 1e4) return v.toExponential(0);
  if (abs >= 100) return v.toFixed(0);
  if (abs >= 10) return v.toFixed(1);
  return v.toFixed(2);
}

function buildStepInsight(
  result: GbdtStepperResult,
  snap: GbdtStepSnapshot,
  datasetPreset: Gbdt1DPreset,
): string {
  const { loss, learningRate, bestTestStep, minTestLoss, steps } = result;
  const initLoss = steps[0].trainLoss;
  const m = snap.step;

  if (learningRate >= 2.0) {
    const mult = Math.pow(1 - learningRate, 2);
    return `指数发散警报（ν = ${learningRate.toFixed(2)} ≥ 2.0）！对于 L2 回归，单树精准拟合残差后，下一步残差乘以 (1 − ν) = ${(1 - learningRate).toFixed(2)}，MSE 放大为 (1 − ν)² = ${mult.toFixed(2)} 倍！你正在亲眼看到训练损失从初始 ${formatCompact(initLoss)} 飙升到第 ${m} 轮的 ${formatCompact(snap.trainLoss)}——步长跨过 2.0 后，梯度下降彻底变成“反向加速炸机”。把 ν 拉回 1.5 看过冲震荡，再拉回 0.2 恢复平稳！`;
  }

  if (learningRate > 1.0) {
    return `过冲震荡区（1.0 < ν = ${learningRate.toFixed(2)} < 2.0）：每棵新树都在“用力过猛、矫枉过正”！连续点「+1 棵树」盯紧下方残差图，你会看到同一批点的残差正负号反复翻转，像弹簧一样来回震荡、收敛变慢且测试集极易剧烈抖动。试着把 ν 推到 2.10 直接触发指数爆炸，或降回 0.15 体验稳健慢学。`;
  }

  if (datasetPreset === 'outlier_wave' && loss === 'l2') {
    return `离群点惨案现场（L2 平方损失）：数据里混入了 10% 的极端输出异常点（图中带红圈的点）。因为 L2 损失对残差做平方惩罚，这几个极端点产生了巨大的伪残差尖峰，硬生生把蓝线拽离真实绿色虚线！立刻点上方「Huber 鲁棒损失」或「L1 绝对损失」按钮，看一刀截断梯度如何瞬间救场！`;
  }

  if (datasetPreset === 'outlier_wave' && (loss === 'huber' || loss === 'l1')) {
    const mechanism =
      loss === 'huber'
        ? `Huber 自适应截断线 ±δ_m = ±${snap.huberDelta.toFixed(2)} 把离群点梯度强行封顶，同时保留正常样本的精确 L2 残差`
        : `L1 损失把全部伪残差压平为 ±1 符号并取叶内残差中位数，彻底剥夺离群点的拉扯权`;
    return `抗离群点救场成功（${loss === 'huber' ? 'Huber' : 'L1'}）！${mechanism}。对比上方蓝线与真实规律虚线，即便红圈离群点偏离 ±5 个单位，拟合曲线依然稳稳贴合主干信号（当前测试损失 ${formatCompact(snap.testLoss)}，最佳测试轮 m* = ${bestTestStep}）。`;
  }

  if (m === 0) {
    const f0Desc =
      loss === 'l2'
        ? '样本均值 mean(y)'
        : loss === 'logloss'
          ? '全局对数几率 ln(p̄/(1−p̄))'
          : '样本中位数 median(y)';
    return `第 0 轮起点 F₀(x)：还没有任何决策树，模型只能给所有样本猜同一个常数（当前为 ${f0Desc}）。下方画板里高低起伏的竖棒，就是留给第 1 棵弱树去消灭的原始伪残差——点「+1 棵树」或「自动播放」，启动残差接力！`;
  }

  if (m > bestTestStep + 2 && snap.testLoss > minTestLoss * 1.04) {
    return `过拟合拐点已越过！测试损失早在第 m* = ${bestTestStep} 轮就已触底（${formatCompact(minTestLoss)}），此刻停在第 ${m} 轮时，训练损失仍在下降（${formatCompact(snap.trainLoss)}），但测试损失已反弹至 ${formatCompact(snap.testLoss)}（恶化 +${(((snap.testLoss - minTestLoss) / Math.max(minTestLoss, 1e-9)) * 100).toFixed(1)}%）。和第 4 课随机森林截然不同，GBDT 树太多会把训练噪声逐轮刻进模型，必须依赖验证集早停！`;
  }

  if (loss === 'logloss') {
    return `第 ${m} 轮二分类 Log-Loss 接力：上方蓝线是经 Sigmoid 映射后的预测概率 p(x) = σ(F_${m}(x))；下方伪残差恰好等于真实标签与上轮预测概率之差 (yᵢ − pᵢ)，新树用 MSE 切分拟合这些概率误差后，在每个叶子里用牛顿步长 −Σg / (Σh + λ) 更新对数几率，再乘以收缩率 ν = ${learningRate.toFixed(2)} 平缓推进（最佳测试 Log-Loss 在 m* = ${bestTestStep} 轮）。`;
  }

  return `第 ${m} 轮残差接力（ν = ${learningRate.toFixed(2)}，深度 d = ${result.maxDepth}）：上方浅橙虚线是上一步预测 F_${m - 1}(x)，蓝实线是加上下方青色新树 ν·h_${m}(x) 后的新预测 F_${m}(x)。剩余残差均方根 (RMS) 已从第 0 轮的 ${steps[0].residualNorm.toFixed(2)} 降至 ${snap.residualNorm.toFixed(2)}；在独立测试集上，最佳早停轮数为第 m* = ${bestTestStep} 轮（最低测试损失 ${formatCompact(minTestLoss)}）。`;
}

export function Sim05GbdtStepper() {
  const [scenario, setScenario] = useState<ScenarioId>('standard_slow');
  const [datasetPreset, setDatasetPreset] = useState<Gbdt1DPreset>('step_sine');
  const [loss, setLoss] = useState<GbdtLossType>('l2');
  const [learningRate, setLearningRate] = useState(0.2);
  const [maxDepth, setMaxDepth] = useState(2);
  const [nRounds, setNRounds] = useState(30);
  const [subsample, setSubsample] = useState(1.0);
  const [seed, setSeed] = useState(77);

  const [currentStep, setCurrentStep] = useState(3);
  const [isPlaying, setIsPlaying] = useState(false);

  // Stop auto-play cleanly when stepping completes
  useEffect(() => {
    if (!isPlaying) return;
    if (currentStep >= nRounds) {
      setIsPlaying(false);
      return;
    }
    const timer = window.setInterval(() => {
      setCurrentStep((prev) => {
        if (prev >= nRounds) {
          setIsPlaying(false);
          return nRounds;
        }
        return prev + 1;
      });
    }, 420);
    return () => window.clearInterval(timer);
  }, [isPlaying, currentStep, nRounds]);

  const applyScenario = (sc: ScenarioPreset) => {
    setIsPlaying(false);
    setScenario(sc.id);
    setDatasetPreset(sc.dataset);
    setLoss(sc.loss);
    setLearningRate(sc.learningRate);
    setMaxDepth(sc.maxDepth);
    setNRounds(sc.nRounds);
    setSubsample(sc.subsample);
    setCurrentStep(sc.initialStep);
  };

  const handleSelectLoss = (nextLoss: GbdtLossType) => {
    setIsPlaying(false);
    setScenario('custom');
    setLoss(nextLoss);
    if (nextLoss === 'logloss' && datasetPreset !== 'binary_sigmoid_wave') {
      setDatasetPreset('binary_sigmoid_wave');
      setCurrentStep(Math.min(currentStep, nRounds));
    } else if (nextLoss !== 'logloss' && datasetPreset === 'binary_sigmoid_wave') {
      setDatasetPreset('step_sine');
    }
  };

  const handleSelectDataset = (nextDataset: Gbdt1DPreset) => {
    setIsPlaying(false);
    setScenario('custom');
    setDatasetPreset(nextDataset);
    if (nextDataset === 'binary_sigmoid_wave') {
      setLoss('logloss');
    } else if (loss === 'logloss') {
      setLoss(nextDataset === 'outlier_wave' ? 'huber' : 'l2');
    }
  };

  // Real 1D dataset + exact Friedman (2001) GBDT stepper run
  const dataset = useMemo(
    () =>
      generateGbdt1DDataset(datasetPreset, {
        nTrain: 50,
        nTest: 120,
        noiseStd: 0.25,
        seed,
      }),
    [datasetPreset, seed],
  );

  const stepperResult = useMemo(
    () =>
      runGbdtStepper({
        xTrain: dataset.xTrain,
        yTrain: dataset.yTrain,
        xTest: dataset.xTest,
        yTest: dataset.yTest,
        gridX: dataset.gridX,
        loss,
        learningRate,
        maxDepth,
        nRounds,
        huberAlpha: 0.85,
        lambda: loss === 'logloss' ? 0.5 : 0,
        subsample,
        minSamplesLeaf: datasetPreset === 'toy_step' ? 1 : 2,
        seed: seed + 13,
      }),
    [dataset, datasetPreset, loss, learningRate, maxDepth, nRounds, subsample, seed],
  );

  const safeStep = Math.max(0, Math.min(nRounds, currentStep));
  const snap = stepperResult.steps[safeStep];
  const prevSnap = safeStep > 0 ? stepperResult.steps[safeStep - 1] : null;

  // Identify true outlier points on outlier_wave for clear visual rings
  const outlierMask = useMemo(() => {
    if (datasetPreset !== 'outlier_wave') return dataset.xTrain.map(() => false);
    return dataset.xTrain.map((x, i) => {
      const trueVal = Math.sin(Math.PI * x) + 0.35 * x;
      return Math.abs(dataset.yTrain[i] - trueVal) > 2.4;
    });
  }, [dataset, datasetPreset]);

  // Synchronized X domain for Top & Bottom SVGs
  const svgWidth = 720;
  const padLeft = 56;
  const padRight = 20;
  const plotW = svgWidth - padLeft - padRight;
  const xMin = dataset.gridX[0];
  const xMax = dataset.gridX[dataset.gridX.length - 1];
  const mapX = (x: number) => padLeft + ((x - xMin) / Math.max(xMax - xMin, 1e-9)) * plotW;

  // Top Chart Geometry: F_m(x) vs true points + F_{m-1}(x)
  const topChart = useMemo(() => {
    const height = 248;
    const padTop = 22;
    const padBottom = 28;
    const plotH = height - padTop - padBottom;

    let yMin: number;
    let yMax: number;
    let exploded = false;

    if (loss === 'logloss') {
      yMin = -0.08;
      yMax = 1.08;
    } else {
      const baseVals = [...dataset.yTrain, ...dataset.trueGrid];
      const baseMin = Math.min(...baseVals);
      const baseMax = Math.max(...baseVals);
      const baseSpan = Math.max(baseMax - baseMin, 1);

      const curFinite = snap.displayGrid.filter(Number.isFinite);
      const curMin = curFinite.length ? Math.min(...curFinite) : baseMin;
      const curMax = curFinite.length ? Math.max(...curFinite) : baseMax;

      const capLo = baseMin - baseSpan * 2.4;
      const capHi = baseMax + baseSpan * 2.4;
      if (curMin < capLo || curMax > capHi) {
        exploded = true;
      }
      const rawLo = Math.max(capLo, Math.min(baseMin, curMin));
      const rawHi = Math.min(capHi, Math.max(baseMax, curMax));
      const span = Math.max(rawHi - rawLo, 1);
      yMin = rawLo - span * 0.08;
      yMax = rawHi + span * 0.1;
    }

    const mapY = (y: number) => {
      const clamped = Math.max(yMin, Math.min(yMax, Number.isFinite(y) ? y : yMax));
      return padTop + plotH * (1 - (clamped - yMin) / Math.max(yMax - yMin, 1e-9));
    };

    const toPolyline = (vals: readonly number[]) =>
      dataset.gridX
        .map((x, idx) => `${mapX(x).toFixed(1)},${mapY(vals[idx]).toFixed(1)}`)
        .join(' ');

    const yTicks =
      loss === 'logloss'
        ? [0, 0.25, 0.5, 0.75, 1]
        : [0, 0.25, 0.5, 0.75, 1].map((f) => yMin + f * (yMax - yMin));

    return {
      height,
      padTop,
      padBottom,
      plotH,
      yMin,
      yMax,
      exploded,
      mapY,
      yTicks,
      truePts: toPolyline(dataset.trueGrid),
      curPts: toPolyline(snap.displayGrid),
      prevPts: prevSnap ? toPolyline(prevSnap.displayGrid) : null,
    };
  }, [dataset, loss, snap, prevSnap, xMin, xMax]);

  // Bottom Chart Geometry: Pseudo-Residuals r_i^(m) + scaled weak tree nu * h_m(x)
  const bottomChart = useMemo(() => {
    const height = 200;
    const padTop = 22;
    const padBottom = 30;
    const plotH = height - padTop - padBottom;

    const scaledTreeGrid = snap.treeRawPredGrid.map((v) => learningRate * v);
    const allVals = [
      0,
      ...snap.pseudoResiduals,
      ...scaledTreeGrid,
      ...(snap.huberDelta > 0 ? [snap.huberDelta, -snap.huberDelta] : []),
    ].filter(Number.isFinite);

    let maxAbs = Math.max(0.5, ...allVals.map((v) => Math.abs(v)));
    const clipped = maxAbs > 35;
    if (clipped) maxAbs = 35;
    maxAbs *= 1.14;

    const mapY = (v: number) => {
      const c = Math.max(-maxAbs, Math.min(maxAbs, Number.isFinite(v) ? v : maxAbs));
      return padTop + plotH * (1 - (c + maxAbs) / (2 * maxAbs));
    };

    const toPolyline = (vals: readonly number[]) =>
      dataset.gridX
        .map((x, idx) => `${mapX(x).toFixed(1)},${mapY(vals[idx]).toFixed(1)}`)
        .join(' ');

    return {
      height,
      padTop,
      padBottom,
      plotH,
      maxAbs,
      clipped,
      zeroY: mapY(0),
      mapY,
      yTicks: [-maxAbs * 0.8, 0, maxAbs * 0.8],
      scaledTreePts: toPolyline(scaledTreeGrid),
      rawTreePts: toPolyline(snap.treeRawPredGrid),
    };
  }, [dataset.gridX, snap, learningRate, xMin, xMax]);

  // Trajectory Chart: Train Loss vs Test Loss across m = 0..M
  const lossTrajectory = useMemo(() => {
    const rawTrain = stepperResult.steps.map((s) => s.trainLoss);
    const rawTest = stepperResult.steps.map((s) => s.testLoss);
    const initMax = Math.max(rawTrain[0], rawTest[0], 0.1);
    const cap = learningRate >= 2.0 ? Math.max(initMax * 12, ...rawTrain.slice(0, 6)) : undefined;

    const trainVals = cap ? rawTrain.map((v) => Math.min(v, cap)) : rawTrain;
    const testVals = cap ? rawTest.map((v) => Math.min(v, cap)) : rawTest;

    const series: ChartSeries[] = [
      {
        id: 'train-loss',
        label: '训练损失 Train',
        color: 'var(--accent-primary)',
        values: trainVals,
        strokeWidth: 2.3,
      },
      {
        id: 'test-loss',
        label: '测试损失 Test',
        color: 'var(--accent-danger)',
        values: testVals,
        strokeWidth: 2.7,
      },
    ];

    const verticalGuides: VerticalGuide[] =
      safeStep === stepperResult.bestTestStep
        ? [
            {
              xIndex: safeStep,
              label: `当前 m = 最佳 m* = ${safeStep}`,
              color: 'var(--accent-positive)',
            },
          ]
        : [
            {
              xIndex: stepperResult.bestTestStep,
              label: `最佳测试 m*=${stepperResult.bestTestStep}`,
              color: 'var(--accent-positive)',
            },
            {
              xIndex: safeStep,
              label: `当前 m=${safeStep}`,
              color: 'var(--accent-warning)',
            },
          ];

    return { series, verticalGuides };
  }, [stepperResult, safeStep, learningRate]);

  const isDiverging = learningRate >= 2.0;
  const isOvershooting = learningRate > 1.0 && learningRate < 2.0;
  const isOverfittingNow =
    !isDiverging &&
    safeStep > stepperResult.bestTestStep + 2 &&
    snap.testLoss > stepperResult.minTestLoss * 1.04;

  const xTicks = useMemo(() => {
    return [0, 0.25, 0.5, 0.75, 1].map((f) => xMin + f * (xMax - xMin));
  }, [xMin, xMax]);

  return (
    <section className="sim-card" aria-label="GBDT 函数空间梯度下降步进模拟器">
      <div className="sim-header">
        <div className="sim-title-group">
          <span className="sim-eyebrow">INTERACTIVE LAB 05 · FRIEDMAN (2001) GBDT STEPPER</span>
          <h3 className="sim-title">GBDT 逐轮步进器：亲眼看伪残差接力、学习率收缩与过拟合拐点</h3>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', alignItems: 'center' }}>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => {
              setIsPlaying(false);
              setSeed((s) => s + 19);
            }}
          >
            <RefreshCw size={14} />
            <span>重抽数据 (#{seed})</span>
          </button>
        </div>
      </div>

      <div className="sim-body">
        {/* Guided onboarding bar */}
        <div
          style={{
            padding: '0.58rem 0.88rem',
            borderRadius: 'var(--radius-md)',
            background: 'var(--accent-primary-soft)',
            fontSize: '0.82rem',
            color: 'var(--ink-secondary)',
            lineHeight: 1.58,
          }}
        >
          <strong style={{ color: 'var(--accent-primary)' }}>推荐先这样玩：</strong>
          ① 狂点下方 <strong>「+1 棵树」</strong> 或 <strong>「自动播放」</strong>，对照上下两张图看每棵青色新树怎么把残差尖峰削平；
          ② 点剧本「<strong>10% 离群尖峰 · L2 崩盘 vs Huber 救场</strong>」，再一键从 <code>L2 平方损失</code> 切到 <code>Huber 鲁棒损失</code> 或 <code>L1 绝对损失</code> 体验截断救场；
          ③ 点剧本「<strong>步长过大发散警报 (ν=2.10 炸裂实验)</strong>」，看学习率跨过 2.0 怎么瞬间炸机！
        </div>

        {/* Scenario presets */}
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.45rem' }}>
          <span
            style={{
              fontSize: '0.78rem',
              fontWeight: 600,
              color: 'var(--ink-muted)',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.3rem',
            }}
          >
            <Flame size={14} />
            经典实验剧本：
          </span>
          <div className="pill-group" role="group" aria-label="GBDT 经典实验剧本">
            {SCENARIO_PRESETS.map((sc) => (
              <button
                key={sc.id}
                type="button"
                className={`pill-btn ${scenario === sc.id ? 'active' : ''}`}
                onClick={() => applyScenario(sc)}
              >
                {sc.label}
              </button>
            ))}
          </div>
        </div>

        {/* Loss selector + Dataset selector */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))',
            gap: '0.75rem',
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
            <span style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--ink-muted)' }}>
              目标损失函数 L(y, F)：
            </span>
            <div className="pill-group" role="group" aria-label="GBDT 损失函数选择">
              {LOSS_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  className={`pill-btn ${loss === opt.id ? 'active' : ''}`}
                  onClick={() => handleSelectLoss(opt.id)}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            <span style={{ fontSize: '0.74rem', color: 'var(--ink-muted)' }}>
              {LOSS_OPTIONS.find((o) => o.id === loss)?.shortDesc}
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
            <span style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--ink-muted)' }}>
              一维数据集形态：
            </span>
            <div className="pill-group" role="group" aria-label="GBDT 一维数据集选择">
              {(['step_sine', 'outlier_wave', 'binary_sigmoid_wave', 'toy_step'] as Gbdt1DPreset[]).map(
                (ds) => (
                  <button
                    key={ds}
                    type="button"
                    className={`pill-btn ${datasetPreset === ds ? 'active' : ''}`}
                    onClick={() => handleSelectDataset(ds)}
                  >
                    {DATASET_LABELS[ds]}
                  </button>
                ),
              )}
            </div>
          </div>
        </div>

        {/* Interactive Stepper Transport Bar */}
        <div
          style={{
            background: 'var(--bg-subtle)',
            border: '1px solid var(--border-subtle)',
            borderRadius: 'var(--radius-md)',
            padding: '0.85rem 1rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.7rem',
          }}
        >
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '0.55rem',
            }}
          >
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', alignItems: 'center' }}>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  setIsPlaying(false);
                  setCurrentStep(0);
                }}
                disabled={safeStep === 0}
              >
                <RotateCcw size={14} />
                <span>重置 (m=0)</span>
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  setIsPlaying(false);
                  setCurrentStep((s) => Math.max(0, s - 1));
                }}
                disabled={safeStep === 0}
              >
                <StepBack size={14} />
                <span>-1 棵树</span>
              </button>
              <button
                type="button"
                className="btn btn-accent btn-sm"
                onClick={() => {
                  setIsPlaying(false);
                  setCurrentStep((s) => Math.min(nRounds, s + 1));
                }}
                disabled={safeStep >= nRounds}
              >
                <StepForward size={14} />
                <span>+1 棵树</span>
              </button>
              <button
                type="button"
                className={`toggle-chip ${isPlaying ? 'on' : ''}`}
                onClick={() => {
                  if (safeStep >= nRounds) {
                    setCurrentStep(0);
                    setIsPlaying(true);
                  } else {
                    setIsPlaying((p) => !p);
                  }
                }}
              >
                {isPlaying ? <Pause size={14} /> : <Play size={14} />}
                <span>{isPlaying ? '暂停播放' : '自动播放'}</span>
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  setIsPlaying(false);
                  setCurrentStep(stepperResult.bestTestStep);
                }}
              >
                <Target size={14} />
                <span>跳到最佳验证轮 (m*={stepperResult.bestTestStep})</span>
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  setIsPlaying(false);
                  setCurrentStep(nRounds);
                }}
                disabled={safeStep >= nRounds}
              >
                <FastForward size={14} />
                <span>跳到第 {nRounds} 轮</span>
              </button>
            </div>
            <span className="badge badge-info mono">
              当前状态：F_{safeStep}(x) · 共 {nRounds} 轮
            </span>
          </div>

          <SliderControl
            id="sim05-step-scrubber"
            label="拖动进度条直接预览任意迭代轮数 m"
            value={safeStep}
            min={0}
            max={nRounds}
            step={1}
            formatValue={(v) => `第 ${v} / ${nRounds} 轮`}
            onChange={(v) => {
              setIsPlaying(false);
              setCurrentStep(v);
            }}
          />
        </div>

        {/* Hyperparameter Sliders */}
        <div className="sim-controls-grid">
          <SliderControl
            id="sim05-lr"
            label="学习率 / 收缩率 ν"
            value={learningRate}
            min={0.05}
            max={2.2}
            step={0.05}
            formatValue={(v) => v.toFixed(2)}
            helpText={
              learningRate >= 2.0
                ? '警告：ν ≥ 2.0 触发指数级数值发散！'
                : learningRate > 1.0
                  ? '警告：1 < ν < 2 进入过冲震荡区（残差反复变号）'
                  : learningRate <= 0.15
                    ? '慢学正则化甜点区（ν ≤ 0.15）：泛化更稳'
                    : '步长越大收敛越快，但也越早触发过拟合'
            }
            onChange={(v) => {
              setIsPlaying(false);
              setScenario('custom');
              setLearningRate(v);
            }}
          />
          <SliderControl
            id="sim05-depth"
            label="单棵弱树最大深度 maxDepth"
            value={maxDepth}
            min={1}
            max={4}
            step={1}
            formatValue={(v) => `深度 ${v} (至多 ${Math.pow(2, v)} 叶)`}
            helpText={
              maxDepth === 1
                ? 'depth=1（决策桩 J=2）：严格纯加性无交互'
                : '深度越深单轮拟合越激进，更易快速过拟合噪声'
            }
            onChange={(v) => {
              setIsPlaying(false);
              setScenario('custom');
              setMaxDepth(v);
            }}
          />
          <SliderControl
            id="sim05-rounds"
            label="总迭代轮数 M"
            value={nRounds}
            min={10}
            max={50}
            step={5}
            formatValue={(v) => `${v} 轮`}
            helpText="GBDT 迭代过多会过拟合，需结合下方测试损失早停"
            onChange={(v) => {
              setIsPlaying(false);
              setScenario('custom');
              setNRounds(v);
              setCurrentStep((prev) => Math.min(prev, v));
            }}
          />
          <SliderControl
            id="sim05-subsample"
            label="随机行子采样比例 subsample"
            value={subsample}
            min={0.3}
            max={1.0}
            step={0.1}
            formatValue={(v) => `${(v * 100).toFixed(0)}%`}
            helpText={
              subsample < 1
                ? '随机梯度提升：每轮只无放回抽取部分样本建树，防过拟合'
                : '100% 全量样本参与每轮建树（标准梯度提升）'
            }
            onChange={(v) => {
              setIsPlaying(false);
              setScenario('custom');
              setSubsample(v);
            }}
          />
        </div>

        {/* Dual Synchronized SVG Charts */}
        <div className="chart-frame" style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
          {/* TOP SVG: Cumulative F_m(x) */}
          <div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '0.4rem',
                marginBottom: '0.3rem',
              }}
            >
              <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--ink-primary)' }}>
                上图：{loss === 'logloss' ? `累计概率预测 σ(F_${safeStep}(x))` : `累计集成函数 F_${safeStep}(x)`} vs 真实数据与上轮 F_{Math.max(0, safeStep - 1)}(x)
              </span>
              {topChart.exploded && (
                <span className="badge badge-warn">数值剧烈发散，纵轴已自动截断保护</span>
              )}
            </div>

            <svg
              className="chart-svg"
              viewBox={`0 0 ${svgWidth} ${topChart.height}`}
              role="img"
              aria-label="GBDT 当前累计预测函数与真实训练点对比图"
            >
              {/* Y Grid */}
              {topChart.yTicks.map((val, idx) => {
                const y = topChart.mapY(val);
                return (
                  <g key={idx}>
                    <line
                      x1={padLeft}
                      y1={y}
                      x2={svgWidth - padRight}
                      y2={y}
                      stroke="var(--chart-grid)"
                      strokeWidth={1}
                    />
                    <text
                      x={padLeft - 8}
                      y={y + 4}
                      textAnchor="end"
                      fontSize={10}
                      fill="var(--chart-label)"
                      fontFamily="var(--font-mono)"
                    >
                      {formatAxisNum(val)}
                    </text>
                  </g>
                );
              })}

              {/* Synchronized vertical split thresholds from current tree m */}
              {snap.splitThresholds.map((sp, idx) => {
                const sx = mapX(sp.threshold);
                return (
                  <line
                    key={idx}
                    x1={sx}
                    y1={topChart.padTop}
                    x2={sx}
                    y2={topChart.padTop + topChart.plotH}
                    stroke="var(--accent-purple)"
                    strokeWidth={1.1}
                    strokeDasharray="3 3"
                    opacity={0.45}
                  />
                );
              })}

              {/* Ground truth curve */}
              <polyline
                fill="none"
                stroke="var(--accent-positive)"
                strokeWidth={1.7}
                strokeDasharray="4 4"
                opacity={0.68}
                points={topChart.truePts}
              />

              {/* Previous round F_{m-1}(x) */}
              {topChart.prevPts && (
                <polyline
                  fill="none"
                  stroke="var(--accent-warning)"
                  strokeWidth={1.8}
                  strokeDasharray="6 4"
                  opacity={0.78}
                  points={topChart.prevPts}
                />
              )}

              {/* Training points */}
              {dataset.xTrain.map((x, i) => {
                const cx = mapX(x);
                const cy = topChart.mapY(dataset.yTrain[i]);
                const isOutlier = outlierMask[i];
                return (
                  <g key={i}>
                    {isOutlier && (
                      <circle
                        cx={cx}
                        cy={cy}
                        r={7}
                        fill="var(--accent-danger)"
                        fillOpacity={0.14}
                        stroke="var(--accent-danger)"
                        strokeWidth={1.4}
                      />
                    )}
                    <circle
                      cx={cx}
                      cy={cy}
                      r={datasetPreset === 'toy_step' ? 5 : 3.2}
                      fill={isOutlier ? 'var(--accent-danger)' : 'var(--ink-secondary)'}
                      opacity={isOutlier ? 0.95 : 0.72}
                    />
                  </g>
                );
              })}

              {/* Current cumulative ensemble F_m(x) */}
              <polyline
                fill="none"
                stroke="var(--accent-primary)"
                strokeWidth={2.8}
                strokeLinejoin="round"
                points={topChart.curPts}
              />

              {/* X Axis */}
              <line
                x1={padLeft}
                y1={topChart.padTop + topChart.plotH}
                x2={svgWidth - padRight}
                y2={topChart.padTop + topChart.plotH}
                stroke="var(--chart-axis)"
                strokeWidth={1}
              />
              {xTicks.map((xv, i) => (
                <text
                  key={i}
                  x={mapX(xv)}
                  y={topChart.height - 8}
                  textAnchor={i === 0 ? 'start' : i === xTicks.length - 1 ? 'end' : 'middle'}
                  fontSize={10}
                  fill="var(--chart-label)"
                  fontFamily="var(--font-mono)"
                >
                  x={xv.toFixed(2)}
                </text>
              ))}
            </svg>
          </div>

          <hr style={{ border: 'none', borderTop: '1px dashed var(--border-strong)', margin: '0.1rem 0' }} />

          {/* BOTTOM SVG: Negative-Gradient Pseudo-Residuals & Weak Tree nu*h_m(x) */}
          <div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '0.4rem',
                marginBottom: '0.3rem',
              }}
            >
              <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--ink-primary)' }}>
                下图（与上图 x 轴严格对齐）：第 {safeStep} 轮负梯度“伪残差” rᵢ 与新拟合弱树 ν·h_{safeStep}(x)
              </span>
              {loss === 'huber' && snap.huberDelta > 0 && (
                <span className="badge badge-verified mono">
                  Huber 截断阈值 ±δ = ±{snap.huberDelta.toFixed(2)}
                </span>
              )}
              {bottomChart.clipped && (
                <span className="badge badge-warn">残差已超越 ±35 发散边界</span>
              )}
            </div>

            <svg
              className="chart-svg"
              viewBox={`0 0 ${svgWidth} ${bottomChart.height}`}
              role="img"
              aria-label="当前迭代轮次的负梯度伪残差与弱决策树拟合阶梯图"
            >
              {/* Y Grid */}
              {bottomChart.yTicks.map((val, idx) => {
                const y = bottomChart.mapY(val);
                return (
                  <g key={idx}>
                    <line
                      x1={padLeft}
                      y1={y}
                      x2={svgWidth - padRight}
                      y2={y}
                      stroke={Math.abs(val) < 1e-9 ? 'var(--ink-faint)' : 'var(--chart-grid)'}
                      strokeWidth={Math.abs(val) < 1e-9 ? 1.3 : 1}
                    />
                    <text
                      x={padLeft - 8}
                      y={y + 4}
                      textAnchor="end"
                      fontSize={10}
                      fill="var(--chart-label)"
                      fontFamily="var(--font-mono)"
                    >
                      {formatAxisNum(val)}
                    </text>
                  </g>
                );
              })}

              {/* Huber +-delta clip lines */}
              {loss === 'huber' && snap.huberDelta > 0 && (
                <>
                  <line
                    x1={padLeft}
                    y1={bottomChart.mapY(snap.huberDelta)}
                    x2={svgWidth - padRight}
                    y2={bottomChart.mapY(snap.huberDelta)}
                    stroke="var(--accent-warning)"
                    strokeWidth={1.3}
                    strokeDasharray="5 3"
                  />
                  <line
                    x1={padLeft}
                    y1={bottomChart.mapY(-snap.huberDelta)}
                    x2={svgWidth - padRight}
                    y2={bottomChart.mapY(-snap.huberDelta)}
                    stroke="var(--accent-warning)"
                    strokeWidth={1.3}
                    strokeDasharray="5 3"
                  />
                  <text
                    x={svgWidth - padRight - 4}
                    y={Math.max(bottomChart.padTop + 10, bottomChart.mapY(snap.huberDelta) - 4)}
                    textAnchor="end"
                    fontSize={9.5}
                    fontWeight={600}
                    fill="var(--accent-warning)"
                    fontFamily="var(--font-sans)"
                  >
                    +δ 截断线
                  </text>
                </>
              )}

              {/* Synchronized split thresholds */}
              {snap.splitThresholds.map((sp, idx) => {
                const sx = mapX(sp.threshold);
                return (
                  <line
                    key={idx}
                    x1={sx}
                    y1={bottomChart.padTop}
                    x2={sx}
                    y2={bottomChart.padTop + bottomChart.plotH}
                    stroke="var(--accent-purple)"
                    strokeWidth={1.2}
                    strokeDasharray="3 3"
                    opacity={0.55}
                  />
                );
              })}

              {/* Pseudo-residual stems & dots */}
              {dataset.xTrain.map((x, i) => {
                const r = snap.pseudoResiduals[i];
                const cx = mapX(x);
                const cy = bottomChart.mapY(r);
                const col = r >= 0 ? 'var(--accent-positive)' : 'var(--accent-danger)';
                return (
                  <g key={i}>
                    <line
                      x1={cx}
                      y1={bottomChart.zeroY}
                      x2={cx}
                      y2={cy}
                      stroke={col}
                      strokeWidth={1.4}
                      opacity={0.55}
                    />
                    <circle cx={cx} cy={cy} r={2.8} fill={col} opacity={0.85} />
                  </g>
                );
              })}

              {/* Unscaled weak tree h_m(x) dashed */}
              {safeStep > 0 && Math.abs(learningRate - 1) > 1e-6 && (
                <polyline
                  fill="none"
                  stroke="var(--accent-purple)"
                  strokeWidth={1.4}
                  strokeDasharray="4 4"
                  opacity={0.62}
                  points={bottomChart.rawTreePts}
                />
              )}

              {/* Scaled weak tree nu * h_m(x) solid */}
              {safeStep > 0 && (
                <polyline
                  fill="none"
                  stroke="var(--accent-positive)"
                  strokeWidth={2.6}
                  strokeLinejoin="round"
                  points={bottomChart.scaledTreePts}
                />
              )}

              {/* X Axis */}
              <line
                x1={padLeft}
                y1={bottomChart.padTop + bottomChart.plotH}
                x2={svgWidth - padRight}
                y2={bottomChart.padTop + bottomChart.plotH}
                stroke="var(--chart-axis)"
                strokeWidth={1}
              />
              {xTicks.map((xv, i) => (
                <text
                  key={i}
                  x={mapX(xv)}
                  y={bottomChart.height - 9}
                  textAnchor={i === 0 ? 'start' : i === xTicks.length - 1 ? 'end' : 'middle'}
                  fontSize={10}
                  fill="var(--chart-label)"
                  fontFamily="var(--font-mono)"
                >
                  x={xv.toFixed(2)}
                </text>
              ))}
            </svg>
          </div>

          <div className="chart-legend">
            <span className="legend-item">
              <span className="legend-swatch" style={{ background: 'var(--accent-primary)' }} />
              当前累计预测 F_{safeStep}(x)
            </span>
            <span className="legend-item">
              <span className="legend-swatch" style={{ background: 'var(--accent-warning)' }} />
              上轮预测 F_{Math.max(0, safeStep - 1)}(x)（虚线）
            </span>
            <span className="legend-item">
              <span className="legend-swatch" style={{ background: 'var(--accent-positive)' }} />
              上图虚线=真实规律 / 下图实线=收缩后新树 ν·h_{safeStep}(x)
            </span>
            <span className="legend-item">
              <span className="legend-swatch" style={{ background: 'var(--accent-purple)' }} />
              紫色虚线=本轮分裂阈值 / 未收缩原树 h_{safeStep}(x)
            </span>
            {datasetPreset === 'outlier_wave' && (
              <span className="legend-item">
                <span className="legend-swatch" style={{ background: 'var(--accent-danger)' }} />
                红圈=±5.0 极端输出离群点
              </span>
            )}
          </div>
        </div>

        {/* Train Loss vs Test Loss Trajectory SVG */}
        <div className="chart-frame">
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '0.4rem',
              marginBottom: '0.3rem',
            }}
          >
            <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--ink-primary)' }}>
              全过程损失轨迹：训练损失 vs 独立测试损失（{loss === 'l2' ? 'L2 平方' : loss === 'l1' ? 'L1 绝对' : loss === 'huber' ? 'Huber 鲁棒' : '二分类 Log-Loss'}）
            </span>
            <span style={{ fontSize: '0.75rem', color: 'var(--ink-muted)' }}>
              绿虚线 = 最佳测试早停轮 m*={stepperResult.bestTestStep} · 橙虚线 = 当前轮 m={safeStep}
            </span>
          </div>
          <LineChartSvg
            series={lossTrajectory.series}
            verticalGuides={lossTrajectory.verticalGuides}
            height={205}
            yMin={0}
            yFormat={formatAxisNum}
            xLabels={(idx) => `m=${idx}`}
            ariaLabel="GBDT 训练损失与测试损失随迭代轮数变化曲线"
          />
          <div className="chart-legend">
            <span className="legend-item">
              <span className="legend-swatch" style={{ background: 'var(--accent-primary)' }} />
              训练损失 Train（第 {safeStep} 轮：{formatCompact(snap.trainLoss)}）
            </span>
            <span className="legend-item">
              <span className="legend-swatch" style={{ background: 'var(--accent-danger)' }} />
              测试损失 Test（第 {safeStep} 轮：{formatCompact(snap.testLoss)}，最低 {formatCompact(stepperResult.minTestLoss)}）
            </span>
          </div>
        </div>

        {/* Live Metrics */}
        <div className="sim-metrics-grid">
          <MetricCard
            label="当前轮数 / 最佳测试轮"
            value={`m = ${safeStep} / m* = ${stepperResult.bestTestStep}`}
            hint={`总预设 ${nRounds} 轮`}
            tone={isOverfittingNow ? 'warning' : 'neutral'}
          />
          <MetricCard
            label="当前训练损失"
            value={formatCompact(snap.trainLoss)}
            hint={`第 0 轮起点：${formatCompact(stepperResult.steps[0].trainLoss)}`}
            tone={isDiverging ? 'danger' : 'neutral'}
          />
          <MetricCard
            label="当前测试损失"
            value={formatCompact(snap.testLoss)}
            hint={`全过程最低：${formatCompact(stepperResult.minTestLoss)} (m*=${stepperResult.bestTestStep})`}
            tone={
              isDiverging
                ? 'danger'
                : isOverfittingNow
                  ? 'warning'
                  : snap.testLoss <= stepperResult.minTestLoss * 1.03
                    ? 'positive'
                    : 'neutral'
            }
          />
          <MetricCard
            label="剩余残差均方根 (RMS)"
            value={formatCompact(snap.residualNorm)}
            hint={`起点残差：${formatCompact(stepperResult.steps[0].residualNorm)}（越小越干净）`}
            tone={isDiverging ? 'danger' : 'neutral'}
          />
          <MetricCard
            label="步长收缩状态 (ν)"
            value={`ν = ${learningRate.toFixed(2)}`}
            hint={
              isDiverging
                ? '指数发散！(1−ν)² ≥ 1'
                : isOvershooting
                  ? '过冲震荡区 (1 < ν < 2)'
                  : learningRate <= 0.15
                    ? '健康慢学正则化区'
                    : '标准梯度步长'
            }
            tone={isDiverging ? 'danger' : isOvershooting ? 'warning' : 'positive'}
          />
          <MetricCard
            label="本轮分裂与叶权机制"
            value={`${snap.splitThresholds.length} 次切分`}
            hint={
              loss === 'huber'
                ? `自适应截断 δ = ${snap.huberDelta.toFixed(2)}`
                : loss === 'l1'
                  ? '叶权 = 残差中位数'
                  : loss === 'logloss'
                    ? '叶权 = −Σg / (Σh + λ)'
                    : '叶权 = 残差均值'
            }
            tone="neutral"
          />
        </div>

        {/* Dynamic Insight */}
        <div className="sim-insight">
          <strong>实时直觉解读：</strong>
          {buildStepInsight(stepperResult, snap, datasetPreset)}
        </div>

        {/* Guided Discovery Challenge */}
        {(() => {
          const challengeEval = evaluateL05GbdtChallenge({
            result: stepperResult,
            currentStep: safeStep,
          });
          return (
            <ChallengeCard
              courseSlug="ml-tree-models"
              lessonId="lesson-05-gbdt-gradient-boosting"
              challengeId="ch-05-gbdt-stepper"
              title="调小学习率并逐步接力至早停谷底（m* 附近）"
              goal="当前只跑了第 3 轮残差接力，且默认步长 ν = 0.20 偏急。请启用小步慢学（学习率 ν ≤ 0.15），并按单步推进或自动播放把残差接力走到最佳测试损失谷底附近（≤ 0.140）。"
              isSolved={challengeEval.isSolved}
              checklist={challengeEval.checklist}
              progressLabel={challengeEval.progressLabel}
              hint="把「学习率 shrinkage ν」拉到 0.10（总轮数保持 30 左右，若有需要可拉到 40~50），然后点击「自动播放」或拖动轮数滑块停在绿虚线 m* 附近。"
              insightSummary="GBDT 的秘诀是“每次只咬一小口”：把新树的预测乘上极小学习率 ν（如 0.05~0.10），再配合多轮残差接力与早停轮数 m*，既能精准逼近复杂波浪，又不会像 ν ≥ 1.5 那样一步跨过头并指数爆炸。"
              onResetChallenge={() => {
                setSeed(77);
                applyScenario(SCENARIO_PRESETS[0]);
              }}
            />
          );
        })()}
      </div>
    </section>
  );
}
