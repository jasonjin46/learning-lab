import { useMemo, useState } from 'react';
import { Eye, Layers, RefreshCw, Scale, Sparkles, Trees } from 'lucide-react';
import {
  aggregateVotes,
  baggingVariance,
  compareBaggingVsRandomForest,
  theoreticalOobRate,
  type BaggingVsRfComparisonResult,
  type ForestDatasetPreset,
  type ForestTask,
} from '../math/baggingForest';
import { MetricCard } from '../../../shell/ui/MetricCard';
import { SliderControl } from '../../../shell/ui/SliderControl';
import { LineChartSvg, type ChartSeries, type HorizontalGuide } from '../../../shell/ui/SvgChart';
import { ChallengeCard } from '../../../shell/ui/ChallengeCard';
import { evaluateL04ForestChallenge } from '../math/challenges';

interface DatasetPresetMeta {
  id: ForestDatasetPreset;
  label: string;
  nFeatures: number;
  defaultRfMReg: number;
  defaultRfMCls: number;
  summary: string;
}

const DATASET_PRESETS: DatasetPresetMeta[] = [
  {
    id: 'high_dim_correlated',
    label: '高维双因子冗余 (p=16 · Khan 类场景)',
    nFeatures: 16,
    defaultRfMReg: 4,
    defaultRfMCls: 4,
    summary: '2 条隐藏主规律分散在 12 个彼此相关的特征里 + 4 个纯噪声列；随机抽特征（m=4）可充分发掘替补信号，在回归与分类下均显著拉低树间雷同度 ρ̂ 并击败 Bagging。',
  },
  {
    id: 'dominant_correlated',
    label: '强主导特征 + 替身兄弟 (p=12)',
    nFeatures: 12,
    defaultRfMReg: 5,
    defaultRfMCls: 3,
    summary: 'x1 强主导，且 x2–x4 是与它高度同步的“替身兄弟”（共线性）；适度屏蔽主导特征（如回归 m=5）可降低树间预测雷同度，但 m 过小也会伤害独立强特征。',
  },
  {
    id: 'compact_signal',
    label: '少而精核心特征 (p=6 · Boston 类反例)',
    nFeatures: 6,
    defaultRfMReg: 2,
    defaultRfMCls: 2,
    summary: '真实信号高度集中在 x1、x2 两个特征上！若把 m 缩得太小（如 m=1~2），很多节点抽不到真信号，随机森林反而输给纯 Bagging。',
  },
];

interface VotePresetMeta {
  id: 'islp_ex5' | 'unanimous_pos' | 'reverse_flip';
  label: string;
  probs: number[];
  note: string;
}

const VOTE_PRESETS: VotePresetMeta[] = [
  {
    id: 'islp_ex5',
    label: 'ISLP 习题 5 经典反转 (6/10→正 vs 0.45→负)',
    probs: [0.1, 0.15, 0.2, 0.2, 0.55, 0.6, 0.6, 0.65, 0.7, 0.75],
    note: '4 棵树极其笃定是负类（0.10–0.20），6 棵树仅勉强倾向正类（0.55–0.75）——硬投票无视置信度差距导致结论反转！',
  },
  {
    id: 'unanimous_pos',
    label: '置信度一致（两者同判正类）',
    probs: [0.3, 0.35, 0.58, 0.68, 0.74, 0.78, 0.82, 0.86, 0.9, 0.92],
    note: '多数树高置信支持正类，硬投票与平均概率达成一致。',
  },
  {
    id: 'reverse_flip',
    label: '镜像反转 (6/10→负 vs 0.55→正)',
    probs: [0.25, 0.3, 0.35, 0.4, 0.4, 0.45, 0.8, 0.8, 0.85, 0.9],
    note: '6 棵树微弱倾向负类，但 4 棵树拉响强烈正类警报（0.80–0.90），硬投票会彻底漏掉高置信风险信号！',
  },
];

function formatError(val: number, task: ForestTask): string {
  if (!Number.isFinite(val)) return '—';
  return task === 'classification' ? `${(val * 100).toFixed(1)}%` : val.toFixed(2);
}

function buildForestInsight(
  cmp: BaggingVsRfComparisonResult,
  preset: ForestDatasetPreset,
  maxDepth: number,
): string {
  const { bagging, randomForest, dataset } = cmp;
  const isCls = dataset.task === 'classification';
  const metricName = isCls ? '测试错误率' : '测试 MSE';
  const diff = bagging.finalTestError - randomForest.finalTestError;
  const relDiffPct =
    bagging.finalTestError > 1e-9 ? (diff / bagging.finalTestError) * 100 : 0;

  if (maxDepth <= 3) {
    return `浅树高偏差警报（maxDepth = ${maxDepth}）：虽然集成了 ${randomForest.nTrees} 棵树，但每棵单树都太浅、欠拟合严重，Bagging（${formatError(bagging.finalTestError, dataset.task)}）和随机森林（${formatError(randomForest.finalTestError, dataset.task)}）都被卡在高偏差地板上。记住铁律：Bagging/RF 是“降方差器”，单树必须长得足够深（试着把深度拖回 8~10）！`;
  }

  if (randomForest.maxFeatures === dataset.nFeatures) {
    return `当前设置 m = p = ${dataset.nFeatures}，随机森林在每个节点都能看到全部特征，已严格退化为纯 Bagging（两条测试误差曲线完全重合，实证相关性 ρ̂ = ${bagging.empiricalRho.toFixed(2)}）。试着把候选特征数 m 往左拉到 ${Math.max(1, Math.round(dataset.nFeatures / 3))} 附近，观察去相关威力！`;
  }

  if (preset === 'compact_signal' && diff < -1e-4) {
    return `反洗脑名场面（复现 ISLP Boston 反转）！在只有 p = ${dataset.nFeatures} 个特征且信号高度集中在 x1、x2 的场景里，把候选特征压到 m = ${randomForest.maxFeatures} 导致许多节点根本抽不到核心信号，虽然树间相关性 ρ̂ 从 ${bagging.empiricalRho.toFixed(2)} 降到了 ${randomForest.empiricalRho.toFixed(2)}，但注入的额外偏差盖过了方差收益——随机森林 ${metricName}（${formatError(randomForest.finalTestError, dataset.task)}）反而输给纯 Bagging（${formatError(bagging.finalTestError, dataset.task)}）！试着把 m 调大到 4 或 5 看看。`;
  }

  if (diff > 1e-4) {
    return `去相关生效！随机森林每次分裂只看 m = ${randomForest.maxFeatures}/${dataset.nFeatures} 个随机特征（平均屏蔽 ${(((dataset.nFeatures - randomForest.maxFeatures) / dataset.nFeatures) * 100).toFixed(0)}% 特征），把树间实证相关性 ρ̂ 从 Bagging 的 ${bagging.empiricalRho.toFixed(2)} 拉低到 ${randomForest.empiricalRho.toFixed(2)}，${metricName} 由 ${formatError(bagging.finalTestError, dataset.task)} 降至 ${formatError(randomForest.finalTestError, dataset.task)}（相对降幅 ${relDiffPct.toFixed(1)}%），相比单棵树平均误差（${formatError(bagging.singleTreeAvgTestError, dataset.task)}）更是大幅坍缩！同时袋外 OOB 真实占比为 ${(randomForest.empiricalOobFraction * 100).toFixed(1)}%（理论极限 36.8%），不切验证集也能免费追踪泛化曲线。`;
  }

  return `当前配置下随机森林（${formatError(randomForest.finalTestError, dataset.task)}）与 Bagging（${formatError(bagging.finalTestError, dataset.task)}）相差不大（ρ̂：${bagging.empiricalRho.toFixed(2)} → ${randomForest.empiricalRho.toFixed(2)}）。说明候选特征数 m 并非越小越好，而是存在“降相关性 ρ vs 保留有效特征信号”的甜蜜点——拖动 m 滑块或切换「少而精核心特征」数据集亲自寻找拐点！`;
}

export function Sim04BaggingForest() {
  const [preset, setPreset] = useState<ForestDatasetPreset>('high_dim_correlated');
  const [task, setTask] = useState<ForestTask>('regression');
  const [nTrees, setNTrees] = useState(15);
  const [rfMaxFeatures, setRfMaxFeatures] = useState(16);
  const [maxDepth, setMaxDepth] = useState(10);
  const [showOob, setShowOob] = useState(true);
  const [seed, setSeed] = useState(2025);

  // Sub-lab A: Analytical variance floor explorer
  const [analyticRho, setAnalyticRho] = useState(0.65);
  const [analyticSigma2, setAnalyticSigma2] = useState(2.0);

  // Sub-lab B: ISLP Ch.8 Ex.5 vote aggregation explorer
  const [votePresetId, setVotePresetId] = useState<VotePresetMeta['id']>('islp_ex5');
  const [voteThreshold, setVoteThreshold] = useState(0.5);

  const activeMeta = useMemo(
    () => DATASET_PRESETS.find((d) => d.id === preset) ?? DATASET_PRESETS[0],
    [preset],
  );

  const clampedRfM = Math.max(1, Math.min(activeMeta.nFeatures, rfMaxFeatures));

  const handleSelectPreset = (nextPreset: ForestDatasetPreset) => {
    const meta = DATASET_PRESETS.find((d) => d.id === nextPreset) ?? DATASET_PRESETS[0];
    setPreset(nextPreset);
    setRfMaxFeatures(task === 'regression' ? meta.defaultRfMReg : meta.defaultRfMCls);
  };

  const handleToggleTask = (nextTask: ForestTask) => {
    if (nextTask === task) return;
    setTask(nextTask);
    setRfMaxFeatures(nextTask === 'regression' ? activeMeta.defaultRfMReg : activeMeta.defaultRfMCls);
  };

  // Real multi-feature Bagging vs Random Forest comparison
  const comparison = useMemo(
    () =>
      compareBaggingVsRandomForest({
        preset,
        task,
        nTrain: 160,
        nTest: 180,
        noiseStd: 0.9,
        nTrees,
        rfMaxFeatures: clampedRfM,
        maxDepth,
        minSamplesLeaf: 2,
        seed,
      }),
    [preset, task, nTrees, clampedRfM, maxDepth, seed],
  );

  const { bagging, randomForest, dataset } = comparison;
  const exactOobTheory = useMemo(
    () => theoreticalOobRate(dataset.xTrain.length),
    [dataset.xTrain.length],
  );

  // Main error curves for LineChartSvg
  const mainChart = useMemo(() => {
    const series: ChartSeries[] = [
      {
        id: 'bag-test',
        label: 'Bagging 测试误差',
        color: 'var(--accent-warning)',
        values: bagging.testErrorCurve,
        strokeWidth: 2.3,
      },
      {
        id: 'rf-test',
        label: '随机森林 测试误差',
        color: 'var(--accent-primary)',
        values: randomForest.testErrorCurve,
        strokeWidth: 2.8,
      },
    ];

    if (showOob) {
      series.push(
        {
          id: 'bag-oob',
          label: 'Bagging OOB 误差',
          color: 'var(--accent-warning)',
          values: bagging.oobErrorCurve,
          strokeWidth: 1.7,
          opacity: 0.65,
          dashed: true,
        },
        {
          id: 'rf-oob',
          label: '随机森林 OOB 误差',
          color: 'var(--accent-positive)',
          values: randomForest.oobErrorCurve,
          strokeWidth: 1.9,
          opacity: 0.85,
          dashed: true,
        },
      );
    }

    const guides: HorizontalGuide[] = [
      {
        y: bagging.singleTreeAvgTestError,
        label: `单棵树平均测试误差 (${formatError(bagging.singleTreeAvgTestError, task)})`,
        color: 'var(--accent-danger)',
        dashed: true,
      },
    ];

    const allVals = [
      ...bagging.testErrorCurve,
      ...randomForest.testErrorCurve,
      ...(showOob ? [...bagging.oobErrorCurve, ...randomForest.oobErrorCurve] : []),
      bagging.singleTreeAvgTestError,
    ].filter(Number.isFinite);

    const minV = Math.min(...allVals);
    const maxV = Math.max(...allVals);
    const span = Math.max(maxV - minV, 0.05);

    return {
      series,
      guides,
      yMin: Math.max(0, minV - span * 0.14),
      yMax: maxV + span * 0.12,
    };
  }, [bagging, randomForest, showOob, task]);

  // Analytical variance floor SVG geometry (b = 1..60)
  const variancePlot = useMemo(() => {
    const bMax = 60;
    const width = 720;
    const height = 195;
    const pad = { top: 22, right: 20, bottom: 32, left: 56 };
    const plotW = width - pad.left - pad.right;
    const plotH = height - pad.top - pad.bottom;

    const floor = analyticRho * analyticSigma2;
    const yMax = Math.max(analyticSigma2 * 1.08, 0.5);

    const mapX = (b: number) => pad.left + ((b - 1) / (bMax - 1)) * plotW;
    const mapY = (v: number) => pad.top + plotH * (1 - Math.max(0, Math.min(1, v / yMax)));

    const totalPts: string[] = [];
    const indepPts: string[] = [];
    const wedgePolygon: string[] = [];

    for (let b = 1; b <= bMax; b++) {
      const vTotal = baggingVariance(analyticSigma2, analyticRho, b);
      const vIndep = baggingVariance(analyticSigma2, 0, b);
      totalPts.push(`${mapX(b).toFixed(1)},${mapY(vTotal).toFixed(1)}`);
      indepPts.push(`${mapX(b).toFixed(1)},${mapY(vIndep).toFixed(1)}`);
      wedgePolygon.push(`${mapX(b).toFixed(1)},${mapY(vTotal).toFixed(1)}`);
    }
    const floorY = mapY(floor);
    wedgePolygon.push(`${mapX(bMax).toFixed(1)},${floorY.toFixed(1)}`);
    wedgePolygon.push(`${mapX(1).toFixed(1)},${floorY.toFixed(1)}`);

    return {
      width,
      height,
      pad,
      plotW,
      plotH,
      bMax,
      floor,
      yMax,
      floorY,
      mapX,
      mapY,
      totalPts: totalPts.join(' '),
      indepPts: indepPts.join(' '),
      wedgePoints: wedgePolygon.join(' '),
      v1: baggingVariance(analyticSigma2, analyticRho, 1),
      v10: baggingVariance(analyticSigma2, analyticRho, 10),
      v50: baggingVariance(analyticSigma2, analyticRho, 50),
    };
  }, [analyticRho, analyticSigma2]);

  // Vote aggregation sub-lab
  const activeVotePreset = useMemo(
    () => VOTE_PRESETS.find((v) => v.id === votePresetId) ?? VOTE_PRESETS[0],
    [votePresetId],
  );
  const voteResult = useMemo(
    () => aggregateVotes(activeVotePreset.probs, voteThreshold),
    [activeVotePreset, voteThreshold],
  );

  const rfWins = randomForest.finalTestError < bagging.finalTestError - 1e-4;
  const rfLoses = randomForest.finalTestError > bagging.finalTestError + 1e-4;
  const relGainPct =
    bagging.finalTestError > 1e-9
      ? ((bagging.finalTestError - randomForest.finalTestError) / bagging.finalTestError) * 100
      : 0;
  const singleReductionPct =
    bagging.singleTreeAvgTestError > 1e-9
      ? ((bagging.singleTreeAvgTestError - randomForest.finalTestError) /
          bagging.singleTreeAvgTestError) *
        100
      : 0;

  return (
    <section className="sim-card" aria-label="Bagging、OOB 与随机森林多特征互动模拟器">
      <div className="sim-header">
        <div className="sim-title-group">
          <span className="sim-eyebrow">INTERACTIVE LAB 04 · BAGGING · OOB · RANDOM FOREST</span>
          <h3 className="sim-title">Bagging vs 随机森林：真实多特征去相关与方差地板实验室</h3>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'center' }}>
          <div className="pill-group" role="group" aria-label="任务类型切换">
            <button
              type="button"
              className={`pill-btn ${task === 'regression' ? 'active' : ''}`}
              onClick={() => handleToggleTask('regression')}
            >
              回归 (MSE)
            </button>
            <button
              type="button"
              className={`pill-btn ${task === 'classification' ? 'active' : ''}`}
              onClick={() => handleToggleTask('classification')}
            >
              分类 (错误率)
            </button>
          </div>
          <button
            type="button"
            className={`toggle-chip ${showOob ? 'positive-on' : ''}`}
            onClick={() => setShowOob((v) => !v)}
          >
            <Eye size={14} />
            <span>{showOob ? '袋外 OOB 曲线：开' : '袋外 OOB 曲线：关'}</span>
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => setSeed((s) => s + 17)}
          >
            <RefreshCw size={14} />
            <span>换一批随机样本 (#{seed})</span>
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
          ① 在默认的「高维双因子冗余 (p=16)」上观察蓝线（随机森林）如何压低树间相关性 ρ̂、击败橙线（Bagging），切到右上角「分类 (错误率)」差距更震撼；
          ② 切到「少而精核心特征 (Boston 类反例)」，把 <code>m</code> 留在 <code>1~2</code>，亲眼看随机森林反被 Bagging 反杀；
          ③ 再拖下方公式台的 <code>ρ</code> 滑块和 ISLP 习题 5 投票器！
        </div>

        {/* Dataset preset pills */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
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
              <Trees size={14} />
              多特征数据场景：
            </span>
            <div className="pill-group" role="group" aria-label="多特征数据集预设">
              {DATASET_PRESETS.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  className={`pill-btn ${preset === d.id ? 'active' : ''}`}
                  onClick={() => handleSelectPreset(d.id)}
                >
                  {d.label}
                </button>
              ))}
            </div>
          </div>
          <div style={{ fontSize: '0.78rem', color: 'var(--ink-muted)', lineHeight: 1.5 }}>
            {activeMeta.summary}
          </div>
        </div>

        {/* Sliders */}
        <div className="sim-controls-grid">
          <SliderControl
            id="sim04-ntrees"
            label="树的数量 B（并行自助树）"
            value={nTrees}
            min={10}
            max={80}
            step={5}
            formatValue={(v) => `${v} 棵`}
            helpText="观察 B 增大后误差趋于平稳（不会随 B 反弹过拟合）"
            onChange={setNTrees}
          />
          <SliderControl
            id="sim04-maxfeatures"
            label={`随机森林每节点候选特征数 m（共 p=${activeMeta.nFeatures}）`}
            value={clampedRfM}
            min={1}
            max={activeMeta.nFeatures}
            step={1}
            formatValue={(v) => `${v} / ${activeMeta.nFeatures}`}
            helpText={
              clampedRfM === activeMeta.nFeatures
                ? 'm = p：已退化为纯 Bagging（不再随机丢弃特征）'
                : `每次分裂随机屏蔽 ${(((activeMeta.nFeatures - clampedRfM) / activeMeta.nFeatures) * 100).toFixed(0)}% 特征以强行去相关`
            }
            onChange={setRfMaxFeatures}
          />
          <SliderControl
            id="sim04-maxdepth"
            label="单棵树最大深度 maxDepth"
            value={maxDepth}
            min={2}
            max={10}
            step={1}
            formatValue={(v) => `深度 ${v}`}
            helpText="Bagging/RF 需要深树（低偏差）+ 平均（降方差）；拉到 2 可看高偏差瓶颈"
            onChange={setMaxDepth}
          />
        </div>

        {/* Main Forest Learning Curve SVG */}
        <div className="chart-frame">
          <LineChartSvg
            series={mainChart.series}
            horizontalGuides={mainChart.guides}
            yMin={mainChart.yMin}
            yMax={mainChart.yMax}
            height={280}
            yFormat={(v) => formatError(v, task)}
            xLabels={(idx) => `B=${idx + 1}`}
            ariaLabel="Bagging 与随机森林测试误差及袋外 OOB 误差随树数量 B 变化曲线"
          />
          <div className="chart-legend">
            <span className="legend-item">
              <span className="legend-swatch" style={{ background: 'var(--accent-primary)' }} />
              随机森林 测试误差 (m={clampedRfM}：{formatError(randomForest.finalTestError, task)})
            </span>
            <span className="legend-item">
              <span className="legend-swatch" style={{ background: 'var(--accent-warning)' }} />
              Bagging 测试误差 (m={dataset.nFeatures}：{formatError(bagging.finalTestError, task)})
            </span>
            {showOob && (
              <>
                <span className="legend-item">
                  <span
                    className="legend-swatch"
                    style={{ background: 'var(--accent-positive)', opacity: 0.85 }}
                  />
                  随机森林 OOB 误差 ({formatError(randomForest.finalOobError, task)})
                </span>
                <span className="legend-item">
                  <span
                    className="legend-swatch"
                    style={{ background: 'var(--accent-warning)', opacity: 0.65 }}
                  />
                  Bagging OOB 误差 ({formatError(bagging.finalOobError, task)})
                </span>
              </>
            )}
            <span className="legend-item">
              <span className="legend-swatch" style={{ background: 'var(--accent-danger)' }} />
              单棵树平均测试误差 ({formatError(bagging.singleTreeAvgTestError, task)})
            </span>
          </div>
        </div>

        {/* Live Metrics */}
        <div className="sim-metrics-grid">
          <MetricCard
            label={task === 'regression' ? '随机森林 vs Bagging 测试 MSE' : '随机森林 vs Bagging 错误率'}
            value={`${formatError(randomForest.finalTestError, task)} vs ${formatError(bagging.finalTestError, task)}`}
            hint={
              rfWins
                ? `RF 领先 ${relGainPct.toFixed(1)}%`
                : rfLoses
                  ? `警告：RF 落后 ${Math.abs(relGainPct).toFixed(1)}%`
                  : '两者持平'
            }
            tone={rfWins ? 'positive' : rfLoses ? 'warning' : 'neutral'}
          />
          <MetricCard
            label="树间雷同度 ρ̂ (Bag→RF)"
            value={`${bagging.empiricalRho.toFixed(2)} → ${randomForest.empiricalRho.toFixed(2)}`}
            hint={`两棵树预测值相似度：${bagging.pairwisePredCorr.toFixed(2)} → ${randomForest.pairwisePredCorr.toFixed(2)}`}
            tone={randomForest.empiricalRho < bagging.empiricalRho - 0.03 ? 'positive' : 'neutral'}
          />
          <MetricCard
            label="袋外 OOB 真实留出比例"
            value={`${(randomForest.empiricalOobFraction * 100).toFixed(1)}%`}
            hint={`理论值 (1−1/n)ⁿ = ${(exactOobTheory * 100).toFixed(1)}%（n=${dataset.xTrain.length}）`}
            tone="neutral"
          />
          <MetricCard
            label="相对单棵树平均误差降幅"
            value={`${singleReductionPct >= 0 ? '-' : '+'}${Math.abs(singleReductionPct).toFixed(1)}%`}
            hint={`单树 ${formatError(bagging.singleTreeAvgTestError, task)} → RF ${formatError(randomForest.finalTestError, task)}`}
            tone={singleReductionPct >= 15 ? 'positive' : 'warning'}
          />
          <MetricCard
            label="免费 OOB 误差 vs 独立测试集"
            value={`${formatError(randomForest.finalOobError, task)} / ${formatError(randomForest.finalTestError, task)}`}
            hint="无需额外划分验证集即可估算泛化误差"
            tone="neutral"
          />
          <MetricCard
            label="树间意见分歧度 (Bag→RF)"
            value={`${bagging.treeDisagreementVar.toFixed(2)} → ${randomForest.treeDisagreementVar.toFixed(2)}`}
            hint="各棵树对同一样本的看法差异（越大越不像复读机）"
            tone={randomForest.treeDisagreementVar > bagging.treeDisagreementVar ? 'positive' : 'neutral'}
          />
        </div>

        {/* Dynamic Insight */}
        <div className="sim-insight">
          <strong>实时直觉解读：</strong>
          {buildForestInsight(comparison, preset, maxDepth)}
        </div>

        {/* Guided Discovery Challenge */}
        {(() => {
          const challengeEval = evaluateL04ForestChallenge({
            comparison,
            nTrees,
            maxDepth,
          });
          return (
            <ChallengeCard
              courseSlug="ml-tree-models"
              lessonId="lesson-04-bagging-random-forest"
              challengeId="ch-04-bagging-rf"
              title="打破 Bagging 复读机地板：用特征随机去相关把测试误差再压低 ≥ 10%"
              goal="当前初始设置为 m = p = 16 且只有 15 棵树，所有树长得太像（退化成了纯 Bagging）。请保持深树低偏差基础，调大树数量并缩小每节点候选特征数 m，让随机森林把树间相关性 ρ̂ 降下来并在测试集大幅甩开 Bagging。"
              isSolved={challengeEval.isSolved}
              checklist={challengeEval.checklist}
              progressLabel={challengeEval.progressLabel}
              hint="先把「树的数量 B」拉到 40~60，再把「每节点候选特征数 m」从 16 往左拉到 4~6（约 p/3），注意保留单棵树 maxDepth ≥ 7。"
              insightSummary="Bagging 只能靠自助重采样降一部分方差，碰到强主特征时每棵树依然像复读机一样在顶层抢同一个特征；随机森林通过每节点只抽 m < p 个特征强行“遮眼”，打破树间相关性 ρ，击穿 ρ·σ² 方差天花板。"
              onResetChallenge={() => {
                setPreset('high_dim_correlated');
                setTask('regression');
                setNTrees(15);
                setRfMaxFeatures(16);
                setMaxDepth(10);
                setSeed(2025);
              }}
            />
          );
        })()}

        {/* Sub-Lab A: Analytical Variance-Floor Explorer */}
        <div
          style={{
            border: '1px solid var(--border-subtle)',
            borderRadius: 'var(--radius-md)',
            background: 'var(--bg-page)',
            padding: '1rem 1.1rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.85rem',
          }}
        >
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '0.6rem',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
              <Layers size={16} color="var(--accent-primary)" />
              <strong style={{ fontSize: '0.94rem' }}>
                公式解剖台：集成方差 <code>ρ·σ² + ((1 − ρ)/B)·σ²</code> 硬地板探测器
              </strong>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() =>
                  setAnalyticRho(Math.max(0, Math.min(0.95, Number(bagging.empiricalRho.toFixed(2)))))
                }
              >
                <Sparkles size={13} />
                <span>代入上方 Bagging ρ̂ ({bagging.empiricalRho.toFixed(2)})</span>
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() =>
                  setAnalyticRho(
                    Math.max(0, Math.min(0.95, Number(randomForest.empiricalRho.toFixed(2)))),
                  )
                }
              >
                <Sparkles size={13} />
                <span>代入上方 RF ρ̂ ({randomForest.empiricalRho.toFixed(2)})</span>
              </button>
            </div>
          </div>

          <div style={{ fontSize: '0.79rem', color: 'var(--ink-muted)', lineHeight: 1.5 }}>
            <strong style={{ color: 'var(--accent-primary)' }}>怎么玩：</strong>
            先依次点右上角「代入上方 Bagging ρ̂」和「代入上方 RF ρ̂」，再把 <code>ρ</code> 滑块往左拖到 <code>0</code>，亲眼看红色水泥硬地板如何向下塌陷！
          </div>

          <div className="sim-controls-grid">
            <SliderControl
              id="sim04-analytic-rho"
              label="任意两棵树的相关系数 ρ"
              value={analyticRho}
              min={0}
              max={0.95}
              step={0.01}
              formatValue={(v) => v.toFixed(2)}
              helpText={
                analyticRho === 0
                  ? 'ρ = 0：完全独立，方差按 σ²/B 趋近 0'
                  : `即使 B → ∞，方差也永远卡死在硬地板 ${(analyticRho * analyticSigma2).toFixed(2)}`
              }
              onChange={setAnalyticRho}
            />
            <SliderControl
              id="sim04-analytic-sigma2"
              label="单棵树预测方差 σ²"
              value={analyticSigma2}
              min={0.5}
              max={4.0}
              step={0.1}
              formatValue={(v) => v.toFixed(1)}
              helpText="单棵未剪枝深树的高方差基准（B=1 起点）"
              onChange={setAnalyticSigma2}
            />
          </div>

          <div className="chart-frame" style={{ background: 'var(--bg-surface)' }}>
            <svg
              className="chart-svg"
              viewBox={`0 0 ${variancePlot.width} ${variancePlot.height}`}
              role="img"
              aria-label="相关集成方差随树数量 B 趋近于硬地板 ρ·σ² 的解析曲线图"
            >
              {/* Y Grid ticks */}
              {[0, 0.25, 0.5, 0.75, 1].map((frac, idx) => {
                const val = frac * variancePlot.yMax;
                const y = variancePlot.mapY(val);
                return (
                  <g key={idx}>
                    <line
                      x1={variancePlot.pad.left}
                      y1={y}
                      x2={variancePlot.width - variancePlot.pad.right}
                      y2={y}
                      stroke="var(--chart-grid)"
                      strokeWidth={1}
                    />
                    <text
                      x={variancePlot.pad.left - 8}
                      y={y + 4}
                      textAnchor="end"
                      fontSize={10}
                      fill="var(--chart-label)"
                      fontFamily="var(--font-mono)"
                    >
                      {val.toFixed(2)}
                    </text>
                  </g>
                );
              })}

              {/* Irreducible correlation floor band (0 to rho*sigma2) */}
              <rect
                x={variancePlot.pad.left}
                y={variancePlot.floorY}
                width={variancePlot.plotW}
                height={Math.max(
                  0,
                  variancePlot.pad.top + variancePlot.plotH - variancePlot.floorY,
                )}
                fill="var(--accent-danger)"
                fillOpacity={0.09}
              />

              {/* Collapsible ((1-rho)/B)*sigma2 wedge */}
              <polygon points={variancePlot.wedgePoints} fill="var(--accent-primary)" fillOpacity={0.11} />

              {/* Independent trees ideal curve (rho = 0) */}
              <polyline
                fill="none"
                stroke="var(--accent-positive)"
                strokeWidth={1.7}
                strokeDasharray="5 4"
                opacity={0.75}
                points={variancePlot.indepPts}
              />

              {/* Floor dashed line */}
              <line
                x1={variancePlot.pad.left}
                y1={variancePlot.floorY}
                x2={variancePlot.width - variancePlot.pad.right}
                y2={variancePlot.floorY}
                stroke="var(--accent-danger)"
                strokeWidth={1.6}
                strokeDasharray="6 4"
              />
              <text
                x={variancePlot.width - variancePlot.pad.right - 6}
                y={Math.max(variancePlot.pad.top + 13, variancePlot.floorY - 6)}
                textAnchor="end"
                fontSize={10.5}
                fontWeight={600}
                fill="var(--accent-danger)"
                fontFamily="var(--font-sans)"
              >
                相关性硬地板 ρ·σ² = {variancePlot.floor.toFixed(2)}（堆再多树也击不穿！）
              </text>

              {/* Actual correlated ensemble variance curve */}
              <polyline
                fill="none"
                stroke="var(--accent-primary)"
                strokeWidth={2.7}
                strokeLinejoin="round"
                points={variancePlot.totalPts}
              />

              {/* X Axis */}
              <line
                x1={variancePlot.pad.left}
                y1={variancePlot.pad.top + variancePlot.plotH}
                x2={variancePlot.width - variancePlot.pad.right}
                y2={variancePlot.pad.top + variancePlot.plotH}
                stroke="var(--chart-axis)"
                strokeWidth={1}
              />
              {[1, 10, 20, 30, 45, 60].map((b) => (
                <text
                  key={b}
                  x={variancePlot.mapX(b)}
                  y={variancePlot.height - 9}
                  textAnchor={b === 1 ? 'start' : b === 60 ? 'end' : 'middle'}
                  fontSize={10}
                  fill="var(--chart-label)"
                  fontFamily="var(--font-mono)"
                >
                  B={b}
                </text>
              ))}
            </svg>
            <div className="chart-legend" style={{ justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.85rem' }}>
                <span className="legend-item">
                  <span className="legend-swatch" style={{ background: 'var(--accent-primary)' }} />
                  实际集成方差 ρ·σ² + ((1−ρ)/B)·σ²
                </span>
                <span className="legend-item">
                  <span className="legend-swatch" style={{ background: 'var(--accent-danger)' }} />
                  无法随 B 消除的相关性地板 ρ·σ²
                </span>
                <span className="legend-item">
                  <span className="legend-swatch" style={{ background: 'var(--accent-positive)' }} />
                  理想完全独立树极限 σ²/B (ρ=0)
                </span>
              </div>
              <span className="mono" style={{ fontSize: '0.76rem', color: 'var(--ink-primary)' }}>
                B=1: {variancePlot.v1.toFixed(2)} → B=10: {variancePlot.v10.toFixed(2)} → B=50:{' '}
                {variancePlot.v50.toFixed(2)} → B→∞: {variancePlot.floor.toFixed(2)}
              </span>
            </div>
          </div>
        </div>

        {/* Sub-Lab B: ISLP Ch.8 Ex.5 Majority Vote vs Average Probability Toggle */}
        <div
          style={{
            border: '1px solid var(--border-subtle)',
            borderRadius: 'var(--radius-md)',
            background: 'var(--bg-page)',
            padding: '1rem 1.1rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.8rem',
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
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
              <Scale size={16} color="var(--accent-warning)" />
              <strong style={{ fontSize: '0.94rem' }}>
                分类聚合陷阱（ISLP 第 8 章习题 5）：多数投票 vs 平均概率反转器
              </strong>
            </div>
            <span
              className={`badge ${voteResult.disagrees ? 'badge-warn' : 'badge-verified'}`}
            >
              {voteResult.disagrees ? '两种聚合规则结论完全相反！' : '两种聚合规则结论一致'}
            </span>
          </div>

          <div style={{ fontSize: '0.79rem', color: 'var(--ink-muted)', lineHeight: 1.5 }}>
            <strong style={{ color: 'var(--accent-warning)' }}>怎么玩：</strong>
            默认即 ISLP 习题 5 经典反转（6 票过线却均分 0.45）：试着拖动「分类判定阈值 τ」或切换上方三组预设，感受“数人头硬投票”如何丢掉置信度轻重！
          </div>

          <div className="pill-group" role="group" aria-label="10 棵分类树概率预设">
            {VOTE_PRESETS.map((vp) => (
              <button
                key={vp.id}
                type="button"
                className={`pill-btn ${votePresetId === vp.id ? 'active' : ''}`}
                onClick={() => {
                  setVotePresetId(vp.id);
                  setVoteThreshold(0.5);
                }}
              >
                {vp.label}
              </button>
            ))}
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 240px), 1fr))',
              gap: '0.9rem',
              alignItems: 'center',
            }}
          >
            {/* 10-tree probability bar SVG */}
            <div className="chart-frame" style={{ background: 'var(--bg-surface)', padding: '0.65rem' }}>
              <svg
                className="chart-svg"
                viewBox="0 0 420 155"
                role="img"
                aria-label="10 棵分类树输出正类概率柱状图与判定阈值线"
              >
                {/* Threshold line */}
                {(() => {
                  const pad = { top: 20, right: 12, bottom: 26, left: 32 };
                  const plotW = 420 - pad.left - pad.right;
                  const plotH = 155 - pad.top - pad.bottom;
                  const mapY = (p: number) => pad.top + plotH * (1 - p);
                  const thY = mapY(voteThreshold);
                  const avgY = mapY(voteResult.averageProb);
                  const slot = plotW / activeVotePreset.probs.length;
                  const barW = slot * 0.62;
                  return (
                    <>
                      {[0, 0.5, 1].map((t) => (
                        <g key={t}>
                          <line
                            x1={pad.left}
                            y1={mapY(t)}
                            x2={420 - pad.right}
                            y2={mapY(t)}
                            stroke="var(--chart-grid)"
                            strokeWidth={1}
                          />
                          <text
                            x={pad.left - 5}
                            y={mapY(t) + 3.5}
                            textAnchor="end"
                            fontSize={9.5}
                            fill="var(--chart-label)"
                            fontFamily="var(--font-mono)"
                          >
                            {t.toFixed(1)}
                          </text>
                        </g>
                      ))}
                      {activeVotePreset.probs.map((p, i) => {
                        const cx = pad.left + slot * (i + 0.5);
                        const yTop = mapY(p);
                        const isPos = p > voteThreshold;
                        return (
                          <g key={i}>
                            <rect
                              x={cx - barW / 2}
                              y={yTop}
                              width={barW}
                              height={Math.max(2, pad.top + plotH - yTop)}
                              rx={3}
                              fill={isPos ? 'var(--accent-primary)' : 'var(--accent-warning)'}
                              opacity={0.85}
                            />
                            <text
                              x={cx}
                              y={yTop - 4}
                              textAnchor="middle"
                              fontSize={8.5}
                              fontWeight={600}
                              fill="var(--chart-label-strong)"
                              fontFamily="var(--font-mono)"
                            >
                              {p.toFixed(2)}
                            </text>
                            <text
                              x={cx}
                              y={155 - 8}
                              textAnchor="middle"
                              fontSize={8.5}
                              fill="var(--chart-label)"
                              fontFamily="var(--font-mono)"
                            >
                              T{i + 1}
                            </text>
                          </g>
                        );
                      })}
                      {/* Decision threshold line */}
                      <line
                        x1={pad.left}
                        y1={thY}
                        x2={420 - pad.right}
                        y2={thY}
                        stroke="var(--accent-danger)"
                        strokeWidth={1.5}
                        strokeDasharray="4 3"
                      />
                      <g>
                        <rect
                          x={pad.left + 3}
                          y={Math.max(pad.top + 2, thY - 15)}
                          width={74}
                          height={13}
                          rx={3}
                          fill="var(--accent-danger-soft)"
                          stroke="var(--accent-danger-border)"
                          strokeWidth={0.7}
                        />
                        <text
                          x={pad.left + 7}
                          y={Math.max(pad.top + 11.5, thY - 5.5)}
                          textAnchor="start"
                          fontSize={8.8}
                          fontWeight={600}
                          fill="var(--accent-danger)"
                          fontFamily="var(--font-sans)"
                        >
                          阈值 τ={voteThreshold.toFixed(2)}
                        </text>
                      </g>
                      {/* Average probability line */}
                      <line
                        x1={pad.left}
                        y1={avgY}
                        x2={420 - pad.right}
                        y2={avgY}
                        stroke="var(--accent-positive)"
                        strokeWidth={1.6}
                      />
                      <text
                        x={pad.left + 4}
                        y={Math.min(pad.top + plotH - 4, avgY + 11)}
                        textAnchor="start"
                        fontSize={9}
                        fontWeight={600}
                        fill="var(--accent-positive)"
                        fontFamily="var(--font-sans)"
                      >
                        平均概率 = {voteResult.averageProb.toFixed(2)}
                      </text>
                    </>
                  );
                })()}
              </svg>
            </div>

            {/* Verdict + Threshold slider */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              <SliderControl
                id="sim04-vote-threshold"
                label="分类判定阈值 τ"
                value={voteThreshold}
                min={0.3}
                max={0.7}
                step={0.05}
                formatValue={(v) => v.toFixed(2)}
                helpText="高于 τ 记为正类 (1)，低于或等于 τ 记为负类 (0)"
                onChange={setVoteThreshold}
              />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.55rem' }}>
                <MetricCard
                  label="规则 A：多数硬投票"
                  value={voteResult.majorityVoteClass === 1 ? '判为正类 (1)' : '判为负类 (0)'}
                  hint={`${voteResult.majorityVotesFor1} / ${voteResult.totalVotes} 棵树 > ${voteThreshold.toFixed(2)}`}
                  tone={voteResult.disagrees ? 'warning' : 'positive'}
                />
                <MetricCard
                  label="规则 B：平均概率"
                  value={voteResult.averageProbClass === 1 ? '判为正类 (1)' : '判为负类 (0)'}
                  hint={`10 棵树均值 = ${voteResult.averageProb.toFixed(3)}`}
                  tone={voteResult.disagrees ? 'danger' : 'positive'}
                />
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--ink-secondary)', lineHeight: 1.5 }}>
                {activeVotePreset.note}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
