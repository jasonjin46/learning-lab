import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Dices,
  RefreshCw,
  ShieldAlert,
  SlidersHorizontal,
} from 'lucide-react';
import {
  computeFwer,
  runTimeSeriesCvExperiment,
  type EvaluatedFold,
  type TimeSeriesCvExperimentResult,
} from '../math/timeSeriesCv';
import { MetricCard } from '../../../shell/ui/MetricCard';
import { SliderControl } from '../../../shell/ui/SliderControl';
import {
  BarChartSvg,
  LineChartSvg,
  type ChartSeries,
  type HorizontalGuide,
  type VerticalGuide,
} from '../../../shell/ui/SvgChart';
import { ChallengeCard } from '../../../shell/ui/ChallengeCard';
import {
  evaluateL08TimeSeriesCvChallenge,
  type CvMethodChoice,
} from '../math/challenges';

type PresetId = 'leak-disaster' | 'naive-overlap' | 'near-iid' | 'custom';

interface CvPreset {
  id: Exclude<PresetId, 'custom'>;
  label: string;
  phi: number;
  horizon: number;
  embargo: number;
  modelType: 'tree' | 'ridge';
}

const PRESETS: CvPreset[] = [
  {
    id: 'leak-disaster',
    label: '高自相关 + 10期前瞻灾难 (φ=0.90, h=10, e=3)',
    phi: 0.9,
    horizon: 10,
    embargo: 3,
    modelType: 'tree',
  },
  {
    id: 'naive-overlap',
    label: '仅顺序切分仍偷看未来 (φ=0.85, h=15, e=0)',
    phi: 0.85,
    horizon: 15,
    embargo: 0,
    modelType: 'tree',
  },
  {
    id: 'near-iid',
    label: '边界对照：近独立白噪声 (φ=0.05, h=1, e=0)',
    phi: 0.05,
    horizon: 1,
    embargo: 0,
    modelType: 'tree',
  },
];

function classifyTrainLeaks(
  fold: EvaluatedFold,
  horizon: number,
): { futureSet: Set<number>; overlapSet: Set<number>; valSet: Set<number> } {
  const valSet = new Set(fold.valIndices);
  const futureSet = new Set<number>();
  const overlapSet = new Set<number>();
  if (fold.valIndices.length === 0) return { futureSet, overlapSet, valSet };

  let valMin = fold.valIndices[0];
  for (let i = 1; i < fold.valIndices.length; i++) {
    if (fold.valIndices[i] < valMin) valMin = fold.valIndices[i];
  }

  for (const ti of fold.trainIndices) {
    if (ti > valMin) futureSet.add(ti);
    for (let j = 0; j < fold.valIndices.length; j++) {
      if (Math.abs(ti - fold.valIndices[j]) < horizon) {
        overlapSet.add(ti);
        break;
      }
    }
  }
  return { futureSet, overlapSet, valSet };
}

function FoldTimelineRow({
  title,
  badgeText,
  badgeTone,
  fold,
  totalT,
  devSize,
  holdoutStartIdx,
  horizon,
  embargo,
  isPurged,
}: {
  title: string;
  badgeText: string;
  badgeTone: 'danger' | 'warning' | 'positive';
  fold: EvaluatedFold;
  totalT: number;
  devSize: number;
  holdoutStartIdx: number;
  horizon: number;
  embargo: number;
  isPurged: boolean;
}) {
  const width = 720;
  const height = 42;
  const padL = 8;
  const padR = 8;
  const plotW = width - padL - padR;
  const cellW = plotW / Math.max(1, totalT);

  const { futureSet, overlapSet, valSet } = useMemo(
    () => classifyTrainLeaks(fold, horizon),
    [fold, horizon],
  );
  const trainSet = useMemo(() => new Set(fold.trainIndices), [fold.trainIndices]);

  const maxTrain = fold.trainIndices.length > 0 ? fold.trainIndices[fold.trainIndices.length - 1] : -1;
  const minVal = fold.valIndices.length > 0 ? fold.valIndices[0] : -1;

  const badgeColor =
    badgeTone === 'danger'
      ? 'var(--accent-danger)'
      : badgeTone === 'warning'
        ? 'var(--accent-warning)'
        : 'var(--accent-positive)';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.28rem' }}>
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'baseline',
          gap: '0.4rem',
        }}
      >
        <span style={{ fontSize: '0.81rem', fontWeight: 700, color: 'var(--ink-primary)' }}>{title}</span>
        <span className="mono" style={{ fontSize: '0.73rem', fontWeight: 600, color: badgeColor }}>
          {badgeText}
        </span>
      </div>

      <svg viewBox={`0 0 ${width} ${height}`} className="chart-svg" role="img" aria-label={`${title} 时间轴示意图`}>
        {/* Base timeline rail */}
        <rect x={padL} y={6} width={plotW} height={22} rx={4} fill="var(--slider-track)" />

        {/* Purge + Embargo safe buffer band when applicable */}
        {isPurged && maxTrain >= 0 && minVal > maxTrain + 1 && (
          <>
            <rect
              x={padL + (maxTrain + 1) * cellW}
              y={6}
              width={Math.min(horizon, minVal - maxTrain - 1) * cellW}
              height={22}
              fill="var(--accent-warning-soft)"
              stroke="var(--accent-warning)"
              strokeWidth={0.9}
              strokeDasharray="3 2"
            />
            {embargo > 0 && minVal - maxTrain - 1 > horizon && (
              <rect
                x={padL + (maxTrain + 1 + horizon) * cellW}
                y={6}
                width={(minVal - maxTrain - 1 - horizon) * cellW}
                height={22}
                fill="var(--accent-purple-soft)"
                stroke="var(--accent-purple)"
                strokeWidth={0.9}
                strokeDasharray="2 2"
              />
            )}
          </>
        )}

        {/* Dev gap between devSize and holdoutStartIdx */}
        {holdoutStartIdx > devSize && (
          <rect
            x={padL + devSize * cellW}
            y={6}
            width={(holdoutStartIdx - devSize) * cellW}
            height={22}
            fill="var(--bg-subtle)"
            stroke="var(--ink-faint)"
            strokeWidth={0.8}
            strokeDasharray="2 2"
          />
        )}

        {/* Individual timestamp blocks for dev set */}
        {Array.from({ length: devSize }, (_, t) => {
          let fill: string | null = null;
          let isLeak = false;
          if (valSet.has(t)) {
            fill = 'var(--accent-positive)'; // Validation
          } else if (trainSet.has(t)) {
            if (overlapSet.has(t) || futureSet.has(t)) {
              fill = 'var(--accent-danger)'; // Leaked train sample!
              isLeak = true;
            } else {
              fill = 'var(--accent-primary)'; // Clean train sample
            }
          }
          if (!fill) return null;
          return (
            <rect
              key={t}
              x={padL + t * cellW}
              y={6}
              width={Math.max(1.2, cellW + 0.15)}
              height={22}
              fill={fill}
              opacity={isLeak ? 0.94 : 0.86}
            />
          );
        })}

        {/* Untouched Future Holdout Block */}
        <rect
          x={padL + holdoutStartIdx * cellW}
          y={6}
          width={(totalT - holdoutStartIdx) * cellW}
          height={22}
          rx={3}
          fill="var(--bg-muted)"
          stroke="var(--border-strong)"
          strokeWidth={0.9}
        />
        <text
          x={padL + (holdoutStartIdx + (totalT - holdoutStartIdx) / 2) * cellW}
          y={20}
          textAnchor="middle"
          fontSize={9}
          fontWeight={600}
          fill="var(--ink-primary)"
          fontFamily="var(--font-sans)"
        >
          未来留出集 Holdout
        </text>

        {/* Bottom annotations */}
        <text x={padL} y={39} fontSize={8.5} fill="var(--chart-label)" fontFamily="var(--font-mono)">
          t=0
        </text>
        <text x={padL + devSize * cellW} y={39} textAnchor="middle" fontSize={8.5} fill="var(--chart-label)" fontFamily="var(--font-mono)">
          开发段终点 t={devSize - 1}
        </text>
        <text x={width - padR} y={39} textAnchor="end" fontSize={8.5} fill="var(--chart-label)" fontFamily="var(--font-mono)">
          t={totalT - 1}
        </text>
      </svg>
    </div>
  );
}

function buildCvInsight(exp: TimeSeriesCvExperimentResult, phi: number, horizon: number, embargo: number): string {
  const rk = exp.randomKFold;
  const nw = exp.naiveWalkForward;
  const pw = exp.purgedWalkForward;
  const rkPct = (rk.optimismRatio * 100).toFixed(1);

  if (phi <= 0.15 && horizon === 1) {
    return `近独立边界对照（目标滞后-1自相关仅 ${exp.dataset.targetLag1Autocorr.toFixed(2)}）：当序列几乎没有自相关且仅预测单期（h=1）时，数据逼近 i.i.d. 条件，随机 K-Fold（MSE ${rk.cvMse.toFixed(2)}）与 Purged Walk-Forward（${pw.cvMse.toFixed(2)}）的差距明显收窄。这反过来证明：随机 K-Fold 失效的根源正是“自相关 + 多期标签重叠”打破了 i.i.d. 假设！`;
  }

  return `泄密铁证曝光！在 φ=${phi.toFixed(2)}、h=${horizon} 期前瞻（目标序列滞后-1自相关高达 ${exp.dataset.targetLag1Autocorr.toFixed(2)}）下：随机 K-Fold 每折平均把 ${rk.avgLeakedTrainCount.toFixed(0)} 条未来或重叠训练样本塞进训练集，报出极其诱人的虚假 CV MSE = ${rk.cvMse.toFixed(2)}，比真实未来留出集（${exp.trueFutureMse.toFixed(2)}）乐观低估了 ${rkPct}%！朴素顺序切分虽然杜绝了“未来点”，但因为 gap=0 仍让最后 ${nw.avgOverlapTrainCount.toFixed(0)} 条训练标签直接重叠偷看验证期；只有 Purged+Embargo（gap = ${horizon} + ${embargo} = ${horizon + embargo}）严格守住 max(train)+h+e ≤ min(val)，把泄露样本清零（CV MSE = ${pw.cvMse.toFixed(2)}），才真实反映未来上线难度！`;
}

export function Sim08TimeSeriesCv() {
  // Part A: Time-Series CV Leakage Lab
  const [preset, setPreset] = useState<PresetId>('leak-disaster');
  const [phi, setPhi] = useState(0.9);
  const [horizon, setHorizon] = useState(10);
  const [embargo, setEmbargo] = useState(3);
  const [modelType, setModelType] = useState<'tree' | 'ridge'>('tree');
  const [seed, setSeed] = useState(42);
  const [selectedFoldIdx, setSelectedFoldIdx] = useState(2);
  const [selectedCvMethod, setSelectedCvMethod] = useState<CvMethodChoice>('random-kfold');

  // Part B: Multiple-Testing FWER Calculator
  const [fwerM, setFwerM] = useState(100);
  const [fwerAlpha, setFwerAlpha] = useState(0.05);

  const applyPreset = (p: CvPreset) => {
    setPreset(p.id);
    setPhi(p.phi);
    setHorizon(p.horizon);
    setEmbargo(p.embargo);
    setModelType(p.modelType);
  };

  const experiment = useMemo(
    () =>
      runTimeSeriesCvExperiment({
        T: 260,
        phi,
        horizon,
        embargo,
        noiseStd: 1.0,
        signalStrength: 0.25,
        kFolds: 5,
        nSplits: 4,
        holdoutFraction: 0.25,
        modelType,
        treeMaxDepth: 5,
        nTrees: 12,
        learningRate: 0.2,
        ridgeLambda: 1.0,
        seed,
      }),
    [phi, horizon, embargo, modelType, seed],
  );

  const wfFoldCount = Math.min(
    experiment.naiveWalkForward.folds.length,
    experiment.purgedWalkForward.folds.length,
  );
  const clampedFoldIdx = Math.max(0, Math.min(selectedFoldIdx, Math.max(0, wfFoldCount - 1)));

  const randomFoldToShow = experiment.randomKFold.folds[clampedFoldIdx % experiment.randomKFold.folds.length];
  const naiveFoldToShow = experiment.naiveWalkForward.folds[clampedFoldIdx];
  const purgedFoldToShow = experiment.purgedWalkForward.folds[clampedFoldIdx];

  const mseComparisonBars = useMemo(
    () => [
      {
        label: '随机 K-Fold',
        subLabel: `泄露 ${experiment.randomKFold.avgLeakedTrainCount.toFixed(0)} 条/折`,
        value: experiment.randomKFold.cvMse,
        color: 'var(--accent-danger)',
      },
      {
        label: '朴素顺序切分',
        subLabel: `重叠 ${experiment.naiveWalkForward.avgOverlapTrainCount.toFixed(0)} 条/折`,
        value: experiment.naiveWalkForward.cvMse,
        color: 'var(--accent-warning)',
      },
      {
        label: 'Purged+Embargo',
        subLabel: '零泄露 (gap=h+e)',
        value: experiment.purgedWalkForward.cvMse,
        color: 'var(--accent-positive)',
      },
      {
        label: '真实未来留出集',
        subLabel: '未触碰真实未来',
        value: experiment.trueFutureMse,
        color: 'var(--accent-primary)',
      },
    ],
    [experiment],
  );

  // Part B: FWER curve & live stats
  const fwerValue = computeFwer(fwerAlpha, fwerM);
  const fwerCurveMaxM = Math.max(120, Math.min(250, fwerM));
  const fwerCurve = useMemo(() => {
    const step = fwerM > 250 ? Math.ceil(fwerM / 120) : 1;
    const maxK = fwerM > 250 ? fwerM : fwerCurveMaxM;
    const ks: number[] = [];
    const vals: number[] = [];
    for (let k = 0; k <= maxK; k += step) {
      ks.push(k);
      vals.push(computeFwer(fwerAlpha, k) * 100);
    }
    if (ks[ks.length - 1] !== maxK) {
      ks.push(maxK);
      vals.push(computeFwer(fwerAlpha, maxK) * 100);
    }
    let nearestIdx = 0;
    let bestDiff = Infinity;
    for (let i = 0; i < ks.length; i++) {
      const diff = Math.abs(ks[i] - fwerM);
      if (diff < bestDiff) {
        bestDiff = diff;
        nearestIdx = i;
      }
    }
    const series: ChartSeries[] = [
      {
        id: 'fwer-pct',
        label: `FWER (α=${(fwerAlpha * 100).toFixed(1)}%)`,
        color: 'var(--accent-danger)',
        values: vals,
        strokeWidth: 2.6,
      },
    ];
    const hGuides: HorizontalGuide[] = [
      { y: 50, label: '50% 抛硬币线', color: 'var(--accent-warning)', dashed: true },
      { y: 95, label: '95% 几乎必中假阳性', color: 'var(--accent-danger)', dashed: true },
    ];
    const vGuides: VerticalGuide[] = [
      {
        xIndex: nearestIdx,
        label: `m=${fwerM} ⇒ ${(fwerValue * 100).toFixed(1)}%`,
        color: 'var(--accent-primary)',
      },
    ];
    return { series, hGuides, vGuides, ks };
  }, [fwerAlpha, fwerM, fwerCurveMaxM, fwerValue]);

  const purgedMaxTrain =
    purgedFoldToShow.trainIndices.length > 0
      ? purgedFoldToShow.trainIndices[purgedFoldToShow.trainIndices.length - 1]
      : 0;
  const purgedMinVal = purgedFoldToShow.valIndices.length > 0 ? purgedFoldToShow.valIndices[0] : 0;

  return (
    <section className="sim-card" aria-label="时间序列防泄露交叉验证与多重检验实验室">
      <div className="sim-header">
        <div className="sim-title-group">
          <span className="sim-eyebrow">INTERACTIVE LAB 08 · TIME-SERIES LEAKAGE &amp; MULTIPLE TESTING</span>
          <h3 className="sim-title">时间序列 CV 泄密对比实验室 &amp; 多重检验 FWER 计算器</h3>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', alignItems: 'center' }}>
          <button
            type="button"
            className={`toggle-chip ${modelType === 'tree' ? 'on' : ''}`}
            onClick={() => {
              setModelType((m) => (m === 'tree' ? 'ridge' : 'tree'));
              setPreset('custom');
            }}
          >
            <SlidersHorizontal size={14} />
            <span>学习器：{modelType === 'tree' ? 'GBDT 树集成' : '岭回归 Ridge'}</span>
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => setSeed((s) => s + 1)}
          >
            <RefreshCw size={14} />
            <span>重生成时序 (#{seed})</span>
          </button>
        </div>
      </div>

      <div className="sim-body">
        {/* PART A: Time-Series CV Leakage Lab */}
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
          <strong style={{ color: 'var(--accent-primary)' }}>动手实验指引：</strong>
          观察默认「高自相关 + 10 期前瞻灾难」下，时间轴上密密麻麻的<strong>鲜红色泄露区块</strong>如何把随机 K-Fold 的验证误差压得远低于蓝色「真实未来留出集」；再把「前瞻跨度 h」拖到 15，看看朴素顺序 Walk-Forward 边缘如何依然露出红边，唯有 <strong>Purged + Embargo</strong> 实现零泄露！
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
          <div className="pill-group" role="group" aria-label="时间序列交叉验证预设">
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

        {/* Sliders */}
        <div className="sim-controls-grid">
          <SliderControl
            id="sim08-phi"
            label="时序前后粘连度 φ（AR(1) 自相关）"
            value={phi}
            min={0}
            max={0.96}
            step={0.02}
            formatValue={(v) => `φ = ${v.toFixed(2)}`}
            helpText={`越接近 1 今天越像昨天 · 实测目标滞后-1 自相关：${experiment.dataset.targetLag1Autocorr.toFixed(2)}`}
            onChange={(v) => {
              setPhi(v);
              setPreset('custom');
            }}
          />
          <SliderControl
            id="sim08-horizon"
            label="多期前瞻标签跨度 h"
            value={horizon}
            min={1}
            max={20}
            step={1}
            formatValue={(v) => `h = ${v} 期`}
            helpText={`预测未来 ${horizon} 期累计收益 · 朴素切分边界重叠 ${horizon - 1} 条`}
            onChange={(v) => {
              setHorizon(v);
              setPreset('custom');
            }}
          />
          <SliderControl
            id="sim08-embargo"
            label="禁运缓冲隔离带 Embargo e"
            value={embargo}
            min={0}
            max={10}
            step={1}
            formatValue={(v) => `e = ${v} 期`}
            helpText={`总隔离跨度 gap = h + e = ${horizon + embargo} 期`}
            onChange={(v) => {
              setEmbargo(v);
              setPreset('custom');
            }}
          />
        </div>

        {/* Visual 1: Fold Timeline Map */}
        <div
          className="chart-frame"
          style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', padding: '0.95rem 1rem' }}
        >
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '0.5rem',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
              <Clock size={15} color="var(--accent-primary)" />
              <strong style={{ fontSize: '0.86rem', color: 'var(--ink-primary)' }}>
                三种切分策略的时间轴解剖（红区 = 偷看未来或重叠标签的泄露训练样本！）
              </strong>
            </div>
            <div className="pill-group" role="group" aria-label="选择观察的折号">
              {Array.from({ length: wfFoldCount }, (_, idx) => (
                <button
                  key={idx}
                  type="button"
                  className={`pill-btn ${clampedFoldIdx === idx ? 'active' : ''}`}
                  onClick={() => setSelectedFoldIdx(idx)}
                >
                  第 {idx + 1} 折
                </button>
              ))}
            </div>
          </div>

          <FoldTimelineRow
            title={`1. 随机 K-Fold（随机打乱 · 第 ${clampedFoldIdx + 1} 折）`}
            badgeText={`⚠ 泄露训练点 ${randomFoldToShow.leakedTrainCount} 条（未来点 ${randomFoldToShow.futureTrainCount} · 标签重叠 ${randomFoldToShow.overlapTrainCount}）`}
            badgeTone="danger"
            fold={randomFoldToShow}
            totalT={experiment.dataset.T}
            devSize={experiment.devSize}
            holdoutStartIdx={experiment.holdoutStartIdx}
            horizon={horizon}
            embargo={0}
            isPurged={false}
          />

          <FoldTimelineRow
            title={`2. 朴素顺序 Walk-Forward（gap = 0 · 第 ${clampedFoldIdx + 1} 折）`}
            badgeText={
              naiveFoldToShow.overlapTrainCount > 0
                ? `⚠ 未来点 0，但边界重叠泄露 ${naiveFoldToShow.overlapTrainCount} 条训练标签！`
                : 'h = 1 时边界无重叠（0 泄露）'
            }
            badgeTone={naiveFoldToShow.overlapTrainCount > 0 ? 'warning' : 'positive'}
            fold={naiveFoldToShow}
            totalT={experiment.dataset.T}
            devSize={experiment.devSize}
            holdoutStartIdx={experiment.holdoutStartIdx}
            horizon={horizon}
            embargo={0}
            isPurged={false}
          />

          <FoldTimelineRow
            title={`3. Purged + Embargo Walk-Forward（工程防泄露规程 · 第 ${clampedFoldIdx + 1} 折）`}
            badgeText={`✓ 零泄露：max(train)=${purgedMaxTrain} + ${horizon} + ${embargo} = ${purgedMaxTrain + horizon + embargo} ≤ min(val)=${purgedMinVal}`}
            badgeTone="positive"
            fold={purgedFoldToShow}
            totalT={experiment.dataset.T}
            devSize={experiment.devSize}
            holdoutStartIdx={experiment.holdoutStartIdx}
            horizon={horizon}
            embargo={embargo}
            isPurged={true}
          />

          <div className="chart-legend" style={{ marginTop: 0 }}>
            <span className="legend-item">
              <span className="legend-swatch" style={{ background: 'var(--accent-primary)' }} />干净训练集
            </span>
            <span className="legend-item">
              <span className="legend-swatch" style={{ background: 'var(--accent-danger)' }} />泄露训练样本（未来/重叠）
            </span>
            <span className="legend-item">
              <span className="legend-swatch" style={{ background: 'var(--accent-warning)' }} />Purge 净化带 (h={horizon})
            </span>
            <span className="legend-item">
              <span className="legend-swatch" style={{ background: 'var(--accent-purple)' }} />Embargo 禁运带 (e={embargo})
            </span>
            <span className="legend-item">
              <span className="legend-swatch" style={{ background: 'var(--accent-positive)' }} />验证集（模拟考）
            </span>
            <span className="legend-item">
              <span className="legend-swatch" style={{ background: 'var(--border-strong)' }} />未触碰未来终考 (Holdout)
            </span>
          </div>
        </div>

        {/* Visual 2: CV MSE vs True Future Holdout MSE Bar Chart */}
        <div className="chart-frame">
          <div style={{ fontSize: '0.84rem', fontWeight: 700, color: 'var(--ink-primary)', marginBottom: '0.25rem' }}>
            交叉验证 MSE vs 真实未来留出集 MSE（柱子越矮于蓝柱，说明 CV 虚假乐观越严重！）
          </div>
          <BarChartSvg
            items={mseComparisonBars}
            width={720}
            height={225}
            yFormat={(v) => v.toFixed(2)}
            ariaLabel="随机 K-Fold、朴素顺序 WF、Purged+Embargo WF 与真实未来留出集 MSE 柱状对比图"
          />
        </div>

        {/* Part A Metrics */}
        <div className="sim-metrics-grid">
          <MetricCard
            label="随机 K-Fold 虚假乐观偏差"
            value={`${experiment.randomKFold.optimismBias >= 0 ? '+' : ''}${experiment.randomKFold.optimismBias.toFixed(2)}`}
            hint={`低估真实误差 ${(experiment.randomKFold.optimismRatio * 100).toFixed(1)}%（平均泄露 ${experiment.randomKFold.avgLeakedTrainCount.toFixed(0)} 条/折）`}
            tone={experiment.randomKFold.optimismRatio > 0.15 ? 'danger' : 'warning'}
          />
          <MetricCard
            label="朴素顺序切分重叠泄露"
            value={`${experiment.naiveWalkForward.avgOverlapTrainCount.toFixed(0)} 条/折`}
            hint={`CV MSE = ${experiment.naiveWalkForward.cvMse.toFixed(2)}（偏差 ${experiment.naiveWalkForward.optimismBias >= 0 ? '+' : ''}${experiment.naiveWalkForward.optimismBias.toFixed(2)}）`}
            tone={experiment.naiveWalkForward.avgOverlapTrainCount > 0 ? 'warning' : 'positive'}
          />
          <MetricCard
            label="净化+禁运防泄露评估 (Purged)"
            value={experiment.purgedWalkForward.cvMse.toFixed(2)}
            hint={`泄露样本严格为 ${experiment.purgedWalkForward.avgLeakedTrainCount} 条 ✓`}
            tone="positive"
          />
          <MetricCard
            label="真实未来 Holdout MSE"
            value={experiment.trueFutureMse.toFixed(2)}
            hint={`独立测试最后 ${experiment.holdoutSize} 期未见未来`}
            tone="neutral"
          />
        </div>

        <div className="sim-insight">
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontWeight: 700, marginRight: 4 }}>
            {experiment.randomKFold.optimismRatio > 0.15 ? (
              <ShieldAlert size={15} color="var(--accent-danger)" />
            ) : (
              <CheckCircle2 size={15} color="var(--accent-positive)" />
            )}
            实时审计结论：
          </span>
          {buildCvInsight(experiment, phi, horizon, embargo)}
        </div>

        {/* Production CV Protocol Selector + Guided Discovery Challenge */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.5rem',
            padding: '0.7rem 0.9rem',
            background: 'var(--bg-page)',
            border: '1px solid var(--border-subtle)',
            borderRadius: 'var(--radius-md)',
          }}
        >
          <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--ink-primary)' }}>
            选择你要上线部署的交叉验证方案：
          </span>
          <div className="pill-group" role="group" aria-label="选择上线交叉验证方案">
            {(
              [
                { id: 'random-kfold', label: '1. 随机 K-Fold' },
                { id: 'naive-walk-forward', label: '2. 朴素顺序 Walk-Forward' },
                { id: 'purged-walk-forward', label: '3. Purged + Embargo Walk-Forward' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                className={`pill-btn ${selectedCvMethod === opt.id ? 'active' : ''}`}
                onClick={() => setSelectedCvMethod(opt.id)}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {(() => {
          const challengeEval = evaluateL08TimeSeriesCvChallenge({
            experiment,
            selectedMethod: selectedCvMethod,
            phi,
            horizon,
            embargo,
          });
          return (
            <ChallengeCard
              courseSlug="ml-tree-models"
              lessonId="lesson-08-timeseries-cv-leakage"
              challengeId="ch-08-timeseries-cv"
              title="识破随机 K-Fold 虚假低误差，选出零泄露时序审计方案"
              goal="在高自相关（φ ≥ 0.70）且多期前瞻（h ≥ 5）的非独立时序环境里，对比三种时间轴切分结果，选择真正零样本泄露、能诚实反映未来留出集误差的验证规程，并配置有效 Embargo 禁运缓冲带（e ≥ 2）。"
              isSolved={challengeEval.isSolved}
              checklist={challengeEval.checklist}
              progressLabel={challengeEval.progressLabel}
              hint="观察上方三条时间轴与 MSE 柱状图：随机 K-Fold 和朴素顺序切分都有红条（泄露样本），把上线方案切换为「3. Purged + Embargo Walk-Forward」并确保 Embargo e ≥ 2。"
              insightSummary="时序建模最致命的错觉是“随机 K-Fold 报出的极低 MSE”。只要存在自相关 φ 和多期预测跨度 h，就必须按时间排序并加上 Purge (h) + Embargo (e) 隔离带，再用 FWER 防多重试探假阳性。"
              onResetChallenge={() => {
                setSeed(42);
                applyPreset(PRESETS[0]);
                setSelectedCvMethod('random-kfold');
              }}
            />
          );
        })()}

        {/* Divider & PART B: Interactive Multiple-Testing FWER Calculator */}
        <div
          style={{
            borderTop: '2px dashed var(--border-strong)',
            paddingTop: '1.15rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.95rem',
          }}
        >
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '0.5rem',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
              <AlertTriangle size={17} color="var(--accent-danger)" />
              <strong style={{ fontSize: '0.96rem', color: 'var(--ink-primary)' }}>
                附设验真器：多重检验假阳性雪崩计算器 · FWER = 1 − (1 − α)^m（ISLP Ch.13）
              </strong>
            </div>
            <div className="pill-group" role="group" aria-label="多重检验经典快捷值">
              {[
                { label: '单次检验 (m=1)', m: 1 },
                { label: '试 20 组超参 (m=20)', m: 20 },
                { label: '挖 100 个因子 (m=100)', m: 100 },
                { label: '股票信骗局 (m=1024)', m: 1024 },
              ].map((item) => (
                <button
                  key={item.m}
                  type="button"
                  className={`pill-btn ${fwerM === item.m ? 'active' : ''}`}
                  onClick={() => setFwerM(item.m)}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div
            style={{
              padding: '0.5rem 0.85rem',
              borderRadius: 'var(--radius-md)',
              background: 'var(--accent-warning-soft)',
              fontSize: '0.8rem',
              color: 'var(--ink-secondary)',
              lineHeight: 1.55,
            }}
          >
            <strong style={{ color: 'var(--accent-warning)' }}>推荐先这样玩：</strong>
            依次点击上方「单次检验 → 试 20 组超参 → 挖 100 个因子 → 股票信骗局」，感受“连抽 100 次盲盒”怎样让纯靠运气撞出假神模型的概率一路狂飙到 <strong>99.41%</strong>！
          </div>

          <div className="sim-controls-grid">
            <SliderControl
              id="sim08-fwer-m"
              label="尝试过的独立策略 / 特征 / 超参组数 m"
              value={Math.min(fwerM, 200)}
              min={1}
              max={200}
              step={1}
              formatValue={() => `${fwerM} 次试探`}
              helpText="哪怕全部候选策略都是纯抛硬币（零真实信号）！"
              onChange={setFwerM}
            />
            <SliderControl
              id="sim08-fwer-alpha"
              label="单次显著性门槛 α (p-value 阈值)"
              value={fwerAlpha}
              min={0.005}
              max={0.1}
              step={0.005}
              formatValue={(v) => `${(v * 100).toFixed(1)}%`}
              helpText="传统统计默认 α = 5.0%（p < 0.05）"
              onChange={setFwerAlpha}
            />
          </div>

          <div className="chart-frame">
            <LineChartSvg
              series={fwerCurve.series}
              horizontalGuides={fwerCurve.hGuides}
              verticalGuides={fwerCurve.vGuides}
              yMin={0}
              yMax={102}
              height={195}
              yFormat={(v) => `${v.toFixed(0)}%`}
              xLabels={(idx) => `m=${fwerCurve.ks[Math.min(idx, fwerCurve.ks.length - 1)] ?? idx}`}
              ariaLabel="多重检验假阳性概率 FWER 随试探次数 m 的指数增长曲线"
            />
          </div>

          <div className="sim-metrics-grid">
            <MetricCard
              label="至少挖出 1 个“假神模型”概率 (FWER)"
              value={`${(fwerValue * 100).toFixed(2)}%`}
              hint={`1 − (1 − ${fwerAlpha.toFixed(3)})^${fwerM}`}
              tone={fwerValue >= 0.5 ? 'danger' : fwerValue >= 0.15 ? 'warning' : 'positive'}
            />
            <MetricCard
              label="纯运气下期望假阳性个数 (m·α)"
              value={`${(fwerM * fwerAlpha).toFixed(2)} 个`}
              hint="即便所有特征全是白噪声也会冒出这么多“显著”胜者"
              tone={fwerM * fwerAlpha >= 1 ? 'danger' : 'neutral'}
            />
            <MetricCard
              label="Bonferroni 保守校正单次门槛"
              value={`${((fwerAlpha / fwerM) * 100).toFixed(fwerM >= 100 ? 4 : 3)}%`}
              hint={`即 α/m = ${(fwerAlpha / fwerM).toExponential(2)}，门槛比单次严苛 ${fwerM} 倍`}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
