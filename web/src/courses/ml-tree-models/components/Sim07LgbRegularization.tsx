import { useMemo, useState } from 'react';
import { AlertTriangle, Dices, RefreshCw, ShieldAlert, ShieldCheck, SlidersHorizontal } from 'lucide-react';
import {
  applyPathSmoothing,
  generateSnrTabularData,
  trainLightGbmSandbox,
  type LgbSandboxResult,
} from '../math/lgbRegularizationSandbox';
import { MetricCard } from '../../../shell/ui/MetricCard';
import { SliderControl } from '../../../shell/ui/SliderControl';
import {
  LineChartSvg,
  type ChartSeries,
  type HorizontalGuide,
  type VerticalGuide,
} from '../../../shell/ui/SvgChart';
import { ChallengeCard } from '../../../shell/ui/ChallengeCard';
import { evaluateL07LgbRegChallenge } from '../math/challenges';

type PresetId = 'nuke' | 'safe' | 'bagging-bug' | 'depth-ratio' | 'custom';

interface SandboxPreset {
  id: Exclude<PresetId, 'custom'>;
  label: string;
  snr: number;
  nNoiseFeatures: number;
  numLeaves: number;
  maxDepth: number; // 0 represents -1 (unlimited)
  minDataInLeaf: number;
  lambdaL2: number;
  pathSmooth: number;
  featureFraction: number;
  baggingFraction: number;
  baggingFreq: number;
  learningRate: number;
}

const PRESETS: SandboxPreset[] = [
  {
    id: 'nuke',
    label: '低信噪比默认参数核爆 (leaves=31, depth=-1, L2=0)',
    snr: 0.3,
    nNoiseFeatures: 8,
    numLeaves: 31,
    maxDepth: 0,
    minDataInLeaf: 2,
    lambdaL2: 0,
    pathSmooth: 0,
    featureFraction: 1.0,
    baggingFraction: 1.0,
    baggingFreq: 0,
    learningRate: 0.12,
  },
  {
    id: 'safe',
    label: '保守保命配置 (leaves=7, depth=3, min_data=20, L2=10)',
    snr: 0.3,
    nNoiseFeatures: 8,
    numLeaves: 7,
    maxDepth: 3,
    minDataInLeaf: 20,
    lambdaL2: 10,
    pathSmooth: 5,
    featureFraction: 0.8,
    baggingFraction: 0.8,
    baggingFreq: 1,
    learningRate: 0.08,
  },
  {
    id: 'bagging-bug',
    label: '静默 Bug：bagging_freq=0 陷阱 (设了 0.5 却空转!)',
    snr: 0.3,
    nNoiseFeatures: 8,
    numLeaves: 23,
    maxDepth: 5,
    minDataInLeaf: 4,
    lambdaL2: 0,
    pathSmooth: 0,
    featureFraction: 1.0,
    baggingFraction: 0.5,
    baggingFreq: 0,
    learningRate: 0.1,
  },
  {
    id: 'depth-ratio',
    label: '满叶越界对照 (depth=4 硬塞 16 满叶)',
    snr: 0.3,
    nNoiseFeatures: 8,
    numLeaves: 16,
    maxDepth: 4,
    minDataInLeaf: 4,
    lambdaL2: 0,
    pathSmooth: 0,
    featureFraction: 1.0,
    baggingFraction: 1.0,
    baggingFreq: 0,
    learningRate: 0.12,
  },
];

function buildInsight(
  res: LgbSandboxResult,
  effectiveDepth: number,
  baggingSilentBug: boolean,
  pathSmoothBlocked: boolean,
  leavesExceedRule: boolean,
): string {
  if (baggingSilentBug) {
    return `发现 LightGBM 头号静默 Bug！你虽然把 bagging_fraction 调到了 ${res.params.baggingFraction.toFixed(2)}，但因为 bagging_freq = 0，行采样触发次数严格为 0 / ${res.params.nRounds} 轮（100% 空转，等价于没开！）。把下方「bagging_freq」滑块拨到 1 以上，才能激活无放回行子采样。`;
  }
  if (pathSmoothBlocked) {
    return `触发官方硬约束拦截：你把 path_smooth 调到了 ${res.params.pathSmooth.toFixed(0)}，但当前 min_data_in_leaf = ${res.params.minDataInLeaf} < 2！LightGBM 官方规定启用路径平滑必须满足 min_data_in_leaf ≥ 2，否则 path_smooth 自动失效。`;
  }
  const noisePct = (res.featureUsage.noiseSplitShare * 100).toFixed(1);
  const gapRatio = res.finalOverfitGap / Math.max(res.irreducibleError, 1e-6);

  if (gapRatio > 0.65 || res.finalTestMse > res.bestTestMse * 1.12) {
    const ruleTip = leavesExceedRule
      ? `另外注意 num_leaves (${res.params.numLeaves}) 已触及 2^${effectiveDepth} = ${Math.pow(2, effectiveDepth)} 满二叉树上限，违反官方“num_leaves < 2^max_depth”铁律！`
      : '';
    return `过拟合核爆警报：训练 MSE 被一路压低到 ${res.finalTrainMse.toFixed(2)}（甚至远低于不可约噪声地板 ${res.irreducibleError.toFixed(2)}！），但测试 MSE 却在第 ${res.bestRound} 轮见底（${res.bestTestMse.toFixed(2)}）后飙升至 ${res.finalTestMse.toFixed(2)}，过拟合缺口高达 +${res.finalOverfitGap.toFixed(2)}。更扎心的是：整整 ${noisePct}% 的树分裂都浪费在了纯随机噪声列上！${ruleTip}试着点「保守保命配置」，看看把容量、min_data_in_leaf 与 L2 联手拉紧后的剧变。`;
  }

  return `健康正则化区间：测试 MSE 在第 ${res.bestRound} 轮触达 ${res.bestTestMse.toFixed(2)}（终轮 ${res.finalTestMse.toFixed(2)}），紧贴不可约噪声下限 ${res.irreducibleError.toFixed(2)}；过拟合缺口被压制在 +${res.finalOverfitGap.toFixed(2)}，真实信号特征占据了 ${(res.featureUsage.signalSplitShare * 100).toFixed(1)}% 的分裂份额（增益占比 ${(res.featureUsage.signalGainShare * 100).toFixed(1)}%）。记住：低信噪比下在期望意义上测试误差不可能低于不可约噪声地板 Var(ε)（有限测试集上偶尔会有轻微随机起伏），能紧贴地板就是天花板！`;
}

export function Sim07LgbRegularization() {
  const [preset, setPreset] = useState<PresetId>('nuke');
  const [seed, setSeed] = useState(42);
  const nRounds = 45;

  // Data environment knobs
  const [snr, setSnr] = useState(0.3);
  const [nNoiseFeatures, setNNoiseFeatures] = useState(8);

  // Tree capacity knobs
  const [numLeaves, setNumLeaves] = useState(31);
  const [maxDepthSlider, setMaxDepthSlider] = useState(0); // 0 => -1 (unlimited)
  const [minDataInLeaf, setMinDataInLeaf] = useState(2);

  // Regularization, sampling & step size knobs
  const [lambdaL2, setLambdaL2] = useState(0);
  const [pathSmooth, setPathSmooth] = useState(0);
  const [featureFraction, setFeatureFraction] = useState(1.0);
  const [baggingFraction, setBaggingFraction] = useState(1.0);
  const [baggingFreq, setBaggingFreq] = useState(0);
  const [learningRate, setLearningRate] = useState(0.12);

  const applyPreset = (p: SandboxPreset) => {
    setPreset(p.id);
    setSnr(p.snr);
    setNNoiseFeatures(p.nNoiseFeatures);
    setNumLeaves(p.numLeaves);
    setMaxDepthSlider(p.maxDepth);
    setMinDataInLeaf(p.minDataInLeaf);
    setLambdaL2(p.lambdaL2);
    setPathSmooth(p.pathSmooth);
    setFeatureFraction(p.featureFraction);
    setBaggingFraction(p.baggingFraction);
    setBaggingFreq(p.baggingFreq);
    setLearningRate(p.learningRate);
  };

  const dataset = useMemo(
    () =>
      generateSnrTabularData({
        nTrain: 220,
        nTest: 220,
        nSignalFeatures: 3,
        nNoiseFeatures,
        snr,
        seed,
      }),
    [nNoiseFeatures, snr, seed],
  );

  const effectiveMaxDepth = maxDepthSlider === 0 ? -1 : maxDepthSlider;

  const result = useMemo(
    () =>
      trainLightGbmSandbox(dataset, {
        numLeaves,
        maxDepth: effectiveMaxDepth,
        minDataInLeaf,
        lambdaL2,
        pathSmooth,
        featureFraction,
        baggingFraction,
        baggingFreq,
        learningRate,
        nRounds,
        seed: seed + 100,
      }),
    [
      dataset,
      numLeaves,
      effectiveMaxDepth,
      minDataInLeaf,
      lambdaL2,
      pathSmooth,
      featureFraction,
      baggingFraction,
      baggingFreq,
      learningRate,
      seed,
    ],
  );

  const nukeBaselineResult = useMemo(
    () =>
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
        nRounds,
        seed: seed + 100,
      }),
    [dataset, seed],
  );

  const challengeEval = useMemo(
    () =>
      evaluateL07LgbRegChallenge({
        dataset,
        result,
        baselineResult: nukeBaselineResult,
      }),
    [dataset, result, nukeBaselineResult],
  );

  // Official LightGBM trap detectors
  const baggingSilentBug = baggingFraction < 0.999 && baggingFreq === 0;
  const pathSmoothBlocked = pathSmooth > 0 && minDataInLeaf < 2;
  const fullBinaryLeaves = effectiveMaxDepth > 0 ? Math.pow(2, effectiveMaxDepth) : null;
  const leavesExceedRule = fullBinaryLeaves !== null && numLeaves >= fullBinaryLeaves;

  // Chart data
  const chartData = useMemo(() => {
    const trainSeries = result.rounds.map((r) => r.trainMse);
    const testSeries = result.rounds.map((r) => r.testMse);

    const series: ChartSeries[] = [
      {
        id: 'train-mse',
        label: '训练集 MSE',
        color: 'var(--accent-positive)',
        values: trainSeries,
        strokeWidth: 2.3,
        dashed: true,
      },
      {
        id: 'test-mse',
        label: '独立测试集 MSE',
        color: 'var(--accent-danger)',
        values: testSeries,
        strokeWidth: 2.8,
      },
    ];

    const guides: HorizontalGuide[] = [
      {
        y: result.irreducibleError,
        label: `不可约噪声地板 Var(ε) = ${result.irreducibleError.toFixed(2)}`,
        color: 'var(--chart-label)',
        dashed: true,
      },
    ];

    const vGuides: VerticalGuide[] = [
      {
        xIndex: Math.max(0, result.bestRound - 1),
        label: `早停最优点 #${result.bestRound} (${result.bestTestMse.toFixed(2)})`,
        color: 'var(--accent-primary)',
      },
    ];

    const peakY = Math.max(result.irreducibleError * 1.25, ...testSeries, ...trainSeries);
    return { series, guides, vGuides, yMax: peakY * 1.08 };
  }, [result]);

  // Live path_smooth shrinkage demonstration using real engine helper
  const pathSmoothDemo = useMemo(
    () => [
      { n: 2, label: '极小叶 (n=2)', val: applyPathSmoothing(10, 0, 2, pathSmooth, minDataInLeaf) },
      { n: 20, label: '中等叶 (n=20)', val: applyPathSmoothing(10, 0, 20, pathSmooth, minDataInLeaf) },
      { n: 100, label: '大样本叶 (n=100)', val: applyPathSmoothing(10, 0, 100, pathSmooth, minDataInLeaf) },
    ],
    [pathSmooth, minDataInLeaf],
  );

  const signalSplitPct = result.featureUsage.signalSplitShare * 100;
  const noiseSplitPct = result.featureUsage.noiseSplitShare * 100;
  const signalGainPct = result.featureUsage.signalGainShare * 100;
  const noiseGainPct = result.featureUsage.noiseGainShare * 100;

  return (
    <section className="sim-card" aria-label="低信噪比小样本 LightGBM 保命调参沙盒">
      <div className="sim-header">
        <div className="sim-title-group">
          <span className="sim-eyebrow">INTERACTIVE LAB 07 · LOW-SNR LIGHTGBM SURVIVAL COCKPIT</span>
          <h3 className="sim-title">低信噪比小样本 LightGBM 正则化保命驾驶舱（10 旋钮真实引擎）</h3>
        </div>
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={() => setSeed((s) => s + 1)}
        >
          <RefreshCw size={14} />
          <span>重生成小样本数据集 (#{seed})</span>
        </button>
      </div>

      <div className="sim-body">
        <div
          style={{
            padding: '0.55rem 0.85rem',
            borderRadius: 'var(--radius-md)',
            background: 'var(--accent-primary-soft)',
            fontSize: '0.82rem',
            color: 'var(--ink-secondary)',
            lineHeight: 1.55,
          }}
        >
          <strong style={{ color: 'var(--accent-primary)' }}>推荐先这样玩：</strong>
          先看默认「低信噪比默认参数核爆」里红线（测试 MSE）如何与绿线（训练 MSE）撕开巨大缺口、纯噪声列抢走超半数分裂；再点「保守保命配置」看缺口瞬间收敛；最后点「静默 Bug：bagging_freq=0 陷阱 (设了 0.5 却空转!)」，亲手点一键修复或拨动 <code>bagging_freq</code> 解除空转！
        </div>

        {/* Presets */}
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.5rem' }}>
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
            <Dices size={14} />
            典型剧本：
          </span>
          <div className="pill-group" role="group" aria-label="LightGBM 正则化预设场景">
            {PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                className={`pill-btn ${preset === p.id ? 'active' : ''}`}
                onClick={() => applyPreset(p)}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        {/* Dynamic Trap Alerts */}
        {baggingSilentBug && (
          <div
            style={{
              background: 'var(--accent-danger-soft)',
              border: '1px solid var(--accent-danger-border)',
              borderRadius: 'var(--radius-md)',
              padding: '0.75rem 0.95rem',
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '0.6rem',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem', flex: '1 1 280px' }}>
              <ShieldAlert size={18} color="var(--accent-danger)" style={{ flexShrink: 0, marginTop: 2 }} />
              <div style={{ fontSize: '0.83rem', color: 'var(--ink-primary)', lineHeight: 1.5 }}>
                <strong style={{ color: 'var(--accent-danger)' }}>静默失效警告（官方规范 Doc07）：</strong>
                当前 <code>bagging_fraction = {baggingFraction.toFixed(2)}</code> 但 <code>bagging_freq = 0</code>，引擎实际触发行采样{' '}
                <strong>0 / {nRounds} 次</strong>——你的行采样正在彻底空转！
              </div>
            </div>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => {
                setBaggingFreq(1);
                setPreset('custom');
              }}
            >
              一键把 bagging_freq 改为 1
            </button>
          </div>
        )}

        {pathSmoothBlocked && (
          <div
            style={{
              background: 'var(--accent-warning-soft)',
              border: '1px solid var(--accent-warning-border)',
              borderRadius: 'var(--radius-md)',
              padding: '0.7rem 0.95rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              fontSize: '0.82rem',
              color: 'var(--ink-primary)',
            }}
          >
            <AlertTriangle size={17} color="var(--accent-warning)" style={{ flexShrink: 0 }} />
            <span>
              <strong style={{ color: 'var(--accent-warning)' }}>path_smooth 被官方门禁锁死（官方规范 Doc07）：</strong>
              启用 <code>path_smooth &gt; 0</code> 必须满足 <code>min_data_in_leaf ≥ 2</code>，当前为{' '}
              <code>{minDataInLeaf}</code>，平滑项已静默跳过！
            </span>
          </div>
        )}

        {leavesExceedRule && (
          <div
            style={{
              background: 'var(--accent-warning-soft)',
              border: '1px solid var(--accent-warning-border)',
              borderRadius: 'var(--radius-md)',
              padding: '0.65rem 0.95rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              fontSize: '0.82rem',
              color: 'var(--ink-primary)',
            }}
          >
            <AlertTriangle size={17} color="var(--accent-warning)" style={{ flexShrink: 0 }} />
            <span>
              <strong style={{ color: 'var(--accent-warning)' }}>违反 num_leaves &lt; 2^max_depth 铁律（官方调参指南）：</strong>
              深度 <code>max_depth = {effectiveMaxDepth}</code> 的满二叉树最多只有{' '}
              <code>2^{effectiveMaxDepth} = {fullBinaryLeaves}</code> 片叶，而你设了 <code>num_leaves = {numLeaves}</code>，极易引发深层过拟合！
            </span>
          </div>
        )}

        {/* Controls Grid */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '0.9rem',
          }}
        >
          {/* Row 1: Data Environment + Tree Structure */}
          <div className="sim-controls-grid">
            <SliderControl
              id="sim07-snr"
              label="数据信噪比 SNR（信号 ÷ 噪声）"
              value={snr}
              min={0.1}
              max={2.0}
              step={0.05}
              formatValue={(v) => v.toFixed(2)}
              helpText={`越小杂音越吵（n=220 · 噪声地板 Var(ε)=${dataset.irreducibleError.toFixed(2)}）`}
              onChange={(v) => {
                setSnr(v);
                setPreset('custom');
              }}
            />
            <SliderControl
              id="sim07-noise"
              label="纯白噪声特征数"
              value={nNoiseFeatures}
              min={0}
              max={16}
              step={1}
              formatValue={(v) => `${v} 列`}
              helpText="搭配 3 列真信号，模拟现实表格中的无关垃圾因子"
              onChange={(v) => {
                setNNoiseFeatures(v);
                setPreset('custom');
              }}
            />
            <SliderControl
              id="sim07-leaves"
              label="单树最大叶数 num_leaves"
              value={numLeaves}
              min={2}
              max={31}
              step={1}
              formatValue={(v) => `${v} 叶`}
              helpText={
                fullBinaryLeaves !== null
                  ? `当前 depth=${effectiveMaxDepth} 满树为 ${fullBinaryLeaves} 叶，建议 < ${Math.max(2, Math.floor(fullBinaryLeaves * 0.7))}`
                  : 'LightGBM 默认 31 叶（小样本极易爆！）'
              }
              onChange={(v) => {
                setNumLeaves(v);
                setPreset('custom');
              }}
            />
            <SliderControl
              id="sim07-depth"
              label="最大深度 max_depth"
              value={maxDepthSlider}
              min={0}
              max={7}
              step={1}
              formatValue={(v) => (v === 0 ? '-1（不限制!）' : `${v} 层`)}
              helpText="设正值仍按 Leaf-wise 生长，只截断深枝"
              onChange={(v) => {
                setMaxDepthSlider(v);
                setPreset('custom');
              }}
            />
          </div>

          {/* Row 2: Leaf Floor + L2 + Path Smooth + Sampling + LR */}
          <div className="sim-controls-grid">
            <SliderControl
              id="sim07-mindata"
              label="最小叶样本 min_data_in_leaf"
              value={minDataInLeaf}
              min={1}
              max={40}
              step={1}
              formatValue={(v) => `${v} 条`}
              helpText="每片叶至少装多少样本（底层按 Hessian 近似检查）"
              onChange={(v) => {
                setMinDataInLeaf(v);
                setPreset('custom');
              }}
            />
            <SliderControl
              id="sim07-l2"
              label="叶权 L2 正则 lambda_l2"
              value={lambdaL2}
              min={0}
              max={30}
              step={0.5}
              formatValue={(v) => v.toFixed(1)}
              helpText="LightGBM 默认 0.0（XGBoost 默认 1.0!）"
              onChange={(v) => {
                setLambdaL2(v);
                setPreset('custom');
              }}
            />
            <SliderControl
              id="sim07-smooth"
              label="路径平滑 path_smooth"
              value={pathSmooth}
              min={0}
              max={25}
              step={1}
              formatValue={(v) => v.toFixed(0)}
              helpText="向父叶收缩 (n·w + s·w_p)/(n+s)，需 min_data≥2"
              onChange={(v) => {
                setPathSmooth(v);
                setPreset('custom');
              }}
            />
            <SliderControl
              id="sim07-ff"
              label="列采样 feature_fraction"
              value={featureFraction}
              min={0.3}
              max={1.0}
              step={0.1}
              formatValue={(v) => `${(v * 100).toFixed(0)}%`}
              helpText="每棵树随机抽选特征比例，降低树间相关"
              onChange={(v) => {
                setFeatureFraction(v);
                setPreset('custom');
              }}
            />
            <SliderControl
              id="sim07-bf"
              label="行采样 bagging_fraction"
              value={baggingFraction}
              min={0.4}
              max={1.0}
              step={0.1}
              formatValue={(v) => `${(v * 100).toFixed(0)}%`}
              helpText="无放回随机抽样（必须配 bagging_freq > 0!）"
              onChange={(v) => {
                setBaggingFraction(v);
                setPreset('custom');
              }}
            />
            <SliderControl
              id="sim07-bfreq"
              label="行采样频次 bagging_freq"
              value={baggingFreq}
              min={0}
              max={5}
              step={1}
              formatValue={(v) => (v === 0 ? '0（关闭行采样!）' : `每 ${v} 轮重抽`)}
              helpText={`已触发 ${result.baggingTriggeredCount} / ${nRounds} 轮`}
              onChange={(v) => {
                setBaggingFreq(v);
                setPreset('custom');
              }}
            />
            <SliderControl
              id="sim07-lr"
              label="学习率 learning_rate"
              value={learningRate}
              min={0.02}
              max={0.25}
              step={0.01}
              formatValue={(v) => v.toFixed(2)}
              helpText="小学习率配合验证集早停防震荡过冲"
              onChange={(v) => {
                setLearningRate(v);
                setPreset('custom');
              }}
            />
          </div>
        </div>

        {/* Main Train vs Test MSE Curve */}
        <div className="chart-frame">
          <LineChartSvg
            series={chartData.series}
            horizontalGuides={chartData.guides}
            verticalGuides={chartData.vGuides}
            yMin={0}
            yMax={chartData.yMax}
            height={270}
            yFormat={(v) => v.toFixed(2)}
            xLabels={(idx) => `第${idx + 1}轮`}
            ariaLabel="LightGBM 训练集 MSE 与独立测试集 MSE 逐轮演化曲线"
          />
          <div className="chart-legend">
            <span className="legend-item">
              <span className="legend-swatch" style={{ background: 'var(--accent-positive)' }} />
              训练集 Train MSE（终轮 {result.finalTrainMse.toFixed(2)}）
            </span>
            <span className="legend-item">
              <span className="legend-swatch" style={{ background: 'var(--accent-danger)' }} />
              独立测试 Test MSE（最优 {result.bestTestMse.toFixed(2)} @ 第 {result.bestRound} 轮，终轮{' '}
              {result.finalTestMse.toFixed(2)}）
            </span>
            <span className="legend-item">
              <span className="legend-swatch" style={{ background: 'var(--chart-label)' }} />
              不可约误差下限 Var(ε) = {result.irreducibleError.toFixed(2)}
            </span>
          </div>
        </div>

        {/* Signal vs Noise Split Share Bar + path_smooth micro-inspector */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 290px), 1fr))',
            gap: '0.9rem',
          }}
        >
          {/* Signal vs Noise Split Share */}
          <div
            style={{
              background: 'var(--bg-page)',
              border: '1px solid var(--border-subtle)',
              borderRadius: 'var(--radius-md)',
              padding: '0.85rem 1rem',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.6rem',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <strong style={{ fontSize: '0.84rem', color: 'var(--ink-primary)' }}>
                树分裂被谁抢走了？真实信号 vs 纯噪声列
              </strong>
              <span className="mono" style={{ fontSize: '0.73rem', color: 'var(--ink-muted)' }}>
                总分裂 {result.featureUsage.totalSplitCount} 次
              </span>
            </div>

            {/* Split count stacked bar */}
            <div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: '0.75rem',
                  marginBottom: '0.25rem',
                }}
              >
                <span style={{ color: 'var(--accent-positive)', fontWeight: 600 }}>
                  真实信号 (3 列) 分裂占比：{signalSplitPct.toFixed(1)}%
                </span>
                <span style={{ color: 'var(--accent-danger)', fontWeight: 600 }}>
                  纯噪声 ({nNoiseFeatures} 列) 窃取：{noiseSplitPct.toFixed(1)}%
                </span>
              </div>
              <svg viewBox="0 0 320 22" style={{ width: '100%', height: 22, display: 'block' }}>
                <rect x={0} y={2} width={320} height={18} rx={5} fill="var(--slider-track)" />
                <rect
                  x={0}
                  y={2}
                  width={(signalSplitPct / 100) * 320}
                  height={18}
                  rx={5}
                  fill="var(--accent-positive)"
                />
                <rect
                  x={(signalSplitPct / 100) * 320}
                  y={2}
                  width={(noiseSplitPct / 100) * 320}
                  height={18}
                  rx={signalSplitPct < 1 ? 5 : 0}
                  fill="var(--accent-danger)"
                  opacity={0.85}
                />
              </svg>
            </div>

            {/* Gain share stacked bar */}
            <div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: '0.75rem',
                  marginBottom: '0.25rem',
                }}
              >
                <span style={{ color: 'var(--accent-positive)' }}>
                  真实信号训练增益占比：{signalGainPct.toFixed(1)}%
                </span>
                <span style={{ color: 'var(--accent-danger)' }}>
                  纯噪声虚假增益占比：{noiseGainPct.toFixed(1)}%
                </span>
              </div>
              <svg viewBox="0 0 320 14" style={{ width: '100%', height: 14, display: 'block' }}>
                <rect x={0} y={1} width={320} height={12} rx={4} fill="var(--slider-track)" />
                <rect x={0} y={1} width={(signalGainPct / 100) * 320} height={12} rx={4} fill="var(--accent-positive)" opacity={0.8} />
                <rect
                  x={(signalGainPct / 100) * 320}
                  y={1}
                  width={(noiseGainPct / 100) * 320}
                  height={12}
                  fill="var(--accent-danger)"
                  opacity={0.7}
                />
              </svg>
            </div>
          </div>

          {/* path_smooth Live Formula Inspector */}
          <div
            style={{
              background: 'var(--bg-page)',
              border: '1px solid var(--border-subtle)',
              borderRadius: 'var(--radius-md)',
              padding: '0.85rem 1rem',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.5rem',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <strong style={{ fontSize: '0.84rem', color: 'var(--ink-primary)', display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                <SlidersHorizontal size={14} color="var(--accent-primary)" />
                path_smooth 实时收缩透视（示例：子叶 10、父叶 0）
              </strong>
              <span
                className="mono"
                style={{
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  color: pathSmooth > 0 && minDataInLeaf >= 2 ? 'var(--accent-positive)' : 'var(--ink-muted)',
                }}
              >
                {pathSmooth === 0
                  ? '关闭 (s=0)'
                  : minDataInLeaf < 2
                    ? '被 min_data<2 阻断!'
                    : `生效中 (s=${pathSmooth})`}
              </span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.38rem' }}>
              {pathSmoothDemo.map((item) => (
                <div key={item.n} style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
                  <span style={{ fontSize: '0.75rem', width: 96, color: 'var(--ink-secondary)', flexShrink: 0 }}>
                    {item.label}
                  </span>
                  <div
                    style={{
                      flex: 1,
                      height: 12,
                      background: 'var(--bg-muted)',
                      borderRadius: 4,
                      overflow: 'hidden',
                    }}
                  >
                    <div
                      style={{
                        width: `${Math.min(100, (item.val / 10) * 100)}%`,
                        height: '100%',
                        background: item.n === 2 ? 'var(--accent-primary)' : item.n === 20 ? 'var(--accent-positive)' : 'var(--ink-muted)',
                        transition: 'width 0.15s ease',
                      }}
                    />
                  </div>
                  <span className="mono" style={{ fontSize: '0.76rem', fontWeight: 700, width: 42, textAlign: 'right' }}>
                    {item.val.toFixed(2)}
                  </span>
                </div>
              ))}
            </div>
            <div style={{ fontSize: '0.72rem', color: 'var(--ink-muted)' }}>
              观察：<code>path_smooth</code> 专砍小样本叶子的极端跳变（n=2 强力拉回父叶），却几乎不伤大样本稳定叶（n=100）！
            </div>
          </div>
        </div>

        {/* Live Metrics */}
        <div className="sim-metrics-grid">
          <MetricCard
            label="早停最优 / 终轮测试 MSE"
            value={`${result.bestTestMse.toFixed(2)} / ${result.finalTestMse.toFixed(2)}`}
            hint={`最优出现在第 ${result.bestRound} 轮（地板 ${result.irreducibleError.toFixed(2)}）`}
            tone={
              result.finalTestMse <= result.irreducibleError * 1.25
                ? 'positive'
                : result.finalTestMse >= result.irreducibleError * 1.5
                  ? 'danger'
                  : 'warning'
            }
          />
          <MetricCard
            label="过拟合缺口（测试 − 训练）"
            value={`+${result.finalOverfitGap.toFixed(2)}`}
            hint={`Train MSE = ${result.finalTrainMse.toFixed(2)}`}
            tone={
              result.finalOverfitGap < result.irreducibleError * 0.35
                ? 'positive'
                : result.finalOverfitGap > result.irreducibleError * 0.7
                  ? 'danger'
                  : 'warning'
            }
          />
          <MetricCard
            label="实测最大深度 / 平均叶数"
            value={`d=${result.maxObservedDepth} / ${result.finalAvgLeaves.toFixed(1)} 叶`}
            hint={`最小实测叶样本 ${result.minObservedLeafCount} 条`}
            tone={result.maxObservedDepth >= 8 || leavesExceedRule ? 'warning' : 'neutral'}
          />
          <MetricCard
            label="纯噪声特征分裂占比"
            value={`${noiseSplitPct.toFixed(1)}%`}
            hint={`${result.featureUsage.noiseSplitCount} / ${result.featureUsage.totalSplitCount} 次分裂砸在垃圾列`}
            tone={noiseSplitPct <= 25 ? 'positive' : noiseSplitPct >= 50 ? 'danger' : 'warning'}
          />
          <MetricCard
            label="行采样实际触发轮数"
            value={`${result.baggingTriggeredCount} / ${nRounds} 轮`}
            hint={
              baggingSilentBug
                ? '⚠ bagging_freq=0 导致静默空转！'
                : result.baggingTriggeredCount > 0
                  ? `无放回抽取 ${(baggingFraction * 100).toFixed(0)}% 行`
                  : '未启用行采样（100% 全量行）'
            }
            tone={baggingSilentBug ? 'danger' : result.baggingTriggeredCount > 0 ? 'positive' : 'neutral'}
          />
          <MetricCard
            label="早停反弹幅度"
            value={`+${Math.max(0, result.finalTestMse - result.bestTestMse).toFixed(2)}`}
            hint={
              result.finalTestMse - result.bestTestMse > 0.35
                ? '晚停已严重过拟合，急需早停或缩容量'
                : '终轮紧贴早停最优点 ✓'
            }
            tone={
              result.finalTestMse - result.bestTestMse < 0.15
                ? 'positive'
                : result.finalTestMse - result.bestTestMse > 0.45
                  ? 'danger'
                  : 'warning'
            }
          />
        </div>

        <div className="sim-insight">
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontWeight: 700, marginRight: 4 }}>
            {baggingSilentBug || result.finalOverfitGap > result.irreducibleError * 0.65 ? (
              <ShieldAlert size={15} color="var(--accent-danger)" />
            ) : (
              <ShieldCheck size={15} color="var(--accent-positive)" />
            )}
            实时诊断：
          </span>
          {buildInsight(result, effectiveMaxDepth, baggingSilentBug, pathSmoothBlocked, leavesExceedRule)}
        </div>

        {/* Guided Discovery Challenge */}
        <ChallengeCard
          courseSlug="ml-tree-models"
          lessonId="lesson-07-lightgbm-regularization"
          challengeId="ch-07-lgb-regularization"
          title="在 SNR=0.3 低信噪比陷阱中，用四道阀门逆袭默认核爆基线"
          goal="当前默认 LightGBM 参数（31 叶、不限深、min_data=2、L2=0、bagging_freq=0）在 8 个纯噪声特征里疯狂钻牛角尖。请同时约束叶子/深度容量、抬高最小叶样本、启用 L2 正则并激活有效 bagging_freq ≥ 1（杜绝静默失效），在独立测试集击败核爆基线！"
          isSolved={challengeEval.isSolved}
          checklist={challengeEval.checklist}
          progressLabel={challengeEval.progressLabel}
          hint="参照「保守保命配置」把 num_leaves 压到 ≤ 15（如 7）、限制 max_depth ≤ 5（如 3 或 4）、min_data_in_leaf ≥ 15、lambda_l2 ≥ 5；若下调 bagging_fraction < 1.0，务必把 bagging_freq 设为 ≥ 1！"
          insightSummary="低信噪比（如金融、风控）使用 LightGBM 绝不能直接用默认 leaves=31：先锁容量（num_leaves + max_depth 协同防 2^d 失衡），再加叶门限与 L2 阻尼（或 path_smooth 需配合 min_data_in_leaf≥2），最后别踩 bagging_freq=0 的静默坑！"
          onResetChallenge={() => {
            setSeed(42);
            applyPreset(PRESETS[0]);
          }}
        />
      </div>
    </section>
  );
}
