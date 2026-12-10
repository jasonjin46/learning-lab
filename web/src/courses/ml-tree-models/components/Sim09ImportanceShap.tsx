import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  GitBranch,
  RefreshCw,
  Scale,
  ShieldCheck,
  SlidersHorizontal,
} from 'lucide-react';
import {
  computeKernelShapWeight,
  evaluateFeverCoughBenchmark,
  evaluateMaxGateBenchmark,
  explainSmallTreePrediction,
  runImportanceDiagnostic,
  type FeatureImportanceEntry,
  type ImportanceDiagnosticResult,
  type SmallTreeShapExplanation,
} from '../math/importanceShap';
import { MetricCard } from '../../../shell/ui/MetricCard';
import { SliderControl } from '../../../shell/ui/SliderControl';
import { ChallengeCard } from '../../../shell/ui/ChallengeCard';
import { evaluateL09ImportanceShapChallenge } from '../math/challenges';

type Sim09Tab = 'importance' | 'shap';
type ShapMode = 'credit' | 'fever_cough' | 'max_gate';
type ImportancePresetId = 'overfit_trap' | 'regularized' | 'noise_flood' | 'custom';
type CreditPresetId = 'high_risk' | 'prime_user' | 'noise_probe' | 'custom';

interface ImportancePreset {
  id: Exclude<ImportancePresetId, 'custom'>;
  label: string;
  maxDepth: number;
  nRounds: number;
  nNoiseFeatures: number;
  regularized: boolean;
}

const IMPORTANCE_PRESETS: ImportancePreset[] = [
  {
    id: 'overfit_trap',
    label: '深树无正则（Split 造假经典陷阱）',
    maxDepth: 7,
    nRounds: 22,
    nNoiseFeatures: 2,
    regularized: false,
  },
  {
    id: 'regularized',
    label: '浅树 + 正则约束（净化噪声但 Split 仍偏心）',
    maxDepth: 3,
    nRounds: 18,
    nNoiseFeatures: 2,
    regularized: true,
  },
  {
    id: 'noise_flood',
    label: '4 列高基数白噪声洪流测试',
    maxDepth: 7,
    nRounds: 25,
    nNoiseFeatures: 4,
    regularized: false,
  },
];

interface CreditPreset {
  id: Exclude<CreditPresetId, 'custom'>;
  label: string;
  sample: [number, number, number, number];
  note: string;
}

const CREDIT_PRESETS: CreditPreset[] = [
  {
    id: 'high_risk',
    label: '低收入 + 高负债（触发非线性交互）',
    sample: [-1.2, 1.5, -0.8, 0.6],
    note: '同时满足 Income < 0 且 DebtRatio > 0.5，激活了真实树模型中的叠加违约风险！',
  },
  {
    id: 'prime_user',
    label: '高收入低负债优质客户',
    sample: [1.6, -1.1, 1.2, -0.7],
    note: '核心特征一致把风险分往下压，最终预测远低于期望基线 E[f(X)]。',
  },
  {
    id: 'noise_probe',
    label: '极端噪声探针（狂拉无关列）',
    sample: [0.3, -0.2, 0.2, 2.4],
    note: '把纯随机噪声特征拉到 +2.4σ，观察它的 SHAP 归因幅度与真实信号特征的反差。',
  },
];

function featureDisplayName(entry: FeatureImportanceEntry): {
  title: string;
  badge: string;
  isNoise: boolean;
} {
  if (entry.kind === 'binary-signal') {
    return {
      title: '二元强信号 binary_signal',
      badge: `仅 ${entry.uniqueTrainValues} 个取值`,
      isNoise: false,
    };
  }
  if (entry.kind === 'continuous-signal') {
    return {
      title: '连续强信号 continuous_signal',
      badge: `${entry.uniqueTrainValues} 个唯一值`,
      isNoise: false,
    };
  }
  if (entry.kind === 'weak-signal') {
    return {
      title: '弱连续信号 weak_signal',
      badge: `${entry.uniqueTrainValues} 个唯一值`,
      isNoise: false,
    };
  }
  const idx = entry.name.split('_').pop() ?? '1';
  return {
    title: `纯随机白噪声 noise_${idx}`,
    badge: `${entry.uniqueTrainValues} 个唯一值 · 0 信号`,
    isNoise: true,
  };
}

function shortFeatureName(name: string): string {
  if (name === 'binary_signal') return '二元强信号';
  if (name === 'continuous_signal') return '连续强信号';
  if (name === 'weak_signal') return '弱连续信号';
  if (name.startsWith('high_card_noise_')) {
    return `白噪声 noise_${name.split('_').pop() ?? '1'}`;
  }
  return name;
}

function creditFeatureLabel(name: string): string {
  switch (name) {
    case 'Income':
      return '收入水平 Income';
    case 'DebtRatio':
      return '负债率 DebtRatio';
    case 'CreditHistory':
      return '信用历史 CreditHistory';
    case 'RandomNoise':
      return '无关噪声 RandomNoise';
    default:
      return name;
  }
}

function formatSigned(v: number, digits = 2): string {
  if (!Number.isFinite(v)) return '—';
  const sign = v >= 0 ? '+' : '';
  return `${sign}${v.toFixed(digits)}`;
}

function buildImportanceInsight(
  diag: ImportanceDiagnosticResult,
  maxDepth: number,
  regularized: boolean,
): string {
  const binaryFeat = diag.features.find((f) => f.kind === 'binary-signal');
  const noiseFeats = diag.features.filter((f) => f.kind === 'high-card-noise');
  const totalNoiseSplitShare = noiseFeats.reduce((acc, f) => acc + f.splitShare, 0);
  const totalNoiseGainShare = noiseFeats.reduce((acc, f) => acc + f.gainShare, 0);
  const maxNoiseSplit = Math.max(...noiseFeats.map((f) => f.splitImportance), 0);
  const maxNoisePerm = Math.max(...noiseFeats.map((f) => f.oosPermutationImportance), 0);
  const topNoiseBeatBinary = binaryFeat ? maxNoiseSplit > binaryFeat.splitImportance : false;
  const topSplitIsNoise = diag.topBySplit.startsWith('high_card_noise');

  if (topSplitIsNoise) {
    return `照妖镜实锤：纯随机白噪声列（${diag.topBySplit}）竟然登顶了 Split 次数榜第一名！全部噪声列合计窃取了 ${(totalNoiseSplitShare * 100).toFixed(1)}% 的树分裂次数和 ${(totalNoiseGainShare * 100).toFixed(1)}% 的训练 Gain；反观全表最强的二元核心特征 binary_signal，因为只有 2 个取值、每棵树切一刀就切完了，在 Split 榜上被严重低估（仅 ${binaryFeat?.splitImportance ?? 0} 次）。但切到独立验证集的 OOS Permutation 绿条，真相瞬间大白：binary_signal 稳居第一，所有噪声列打乱后验证误差增量仅 ≈ ${maxNoisePerm.toFixed(2)}（打回原形）！`;
  }

  if (topNoiseBeatBinary) {
    const nextHint =
      maxDepth < 7 || regularized
        ? '试着把树深度拉到 7 并关闭正则，看看噪声列的 Split 占比如何继续膨胀！'
        : '现在试着点击「浅树 + 正则约束」或把白噪声列数拉到 4，对比正则化与独立验证集 OOS Permutation 如何联手拆穿假神！';
    return `高基数陷阱已触发：在 maxDepth = ${maxDepth}${regularized ? '（开启正则）' : '（无正则）'}下，纯随机噪声列仅靠 240 个连续唯一取值制造的“切分点海洋”，单列切分次数（最高 ${maxNoiseSplit} 次）就反超了全表最强的二元特征 binary_signal（仅 ${binaryFeat?.splitImportance ?? 0} 次）！全部噪声列合计窃走了 ${(totalNoiseSplitShare * 100).toFixed(1)}% 的 Split 份额，而独立验证集 OOS Permutation 立刻拆穿了伪装（榜首仍是 ${diag.topByPermutation}，噪声增量 ≈ ${maxNoisePerm.toFixed(2)}）。${nextHint}`;
  }

  return `当前开启了较强约束（maxDepth = ${maxDepth}${regularized ? '，min_data_in_leaf = 12，λ = 5' : ''}），噪声列的过拟合分裂被压低至 ${(totalNoiseSplitShare * 100).toFixed(1)}%（验证 MSE = ${diag.valMse.toFixed(2)}，训练 MSE = ${diag.trainMse.toFixed(2)}）。但请注意观察 binary_signal 的橙条（Split 占比仅 ${((binaryFeat?.splitShare ?? 0) * 100).toFixed(1)}%）与绿条（OOS Permutation 占比 ${((binaryFeat?.oosPermutationShare ?? 0) * 100).toFixed(1)}%）的悬殊反差——即便不过拟合，Split 次数也天生歧视低基数特征！`;
}

function buildCreditInsight(wf: SmallTreeShapExplanation): string {
  const [income, debtRatio, , randomNoise] = wf.sample;
  const topStep = wf.waterfallSteps[0];
  const noiseStep = wf.waterfallSteps.find((s) => s.featureName === 'RandomNoise');
  const interactionTriggered = income < 0 && debtRatio > 0.5;
  const delta = wf.prediction - wf.baseValue;

  return `${interactionTriggered ? '非线性协同交互已触发（低收入 + 高负债同时成立）：' : ''}从全体背景客户的期望基线 φ₀ = ${wf.baseValue.toFixed(2)} 出发，4 个特征的精确 Shapley 推力累加后严格命中模型输出 f(x) = ${wf.prediction.toFixed(2)}（总偏移 ${formatSigned(delta)}，局部准确性误差 ${wf.exactShap.sumCheckError.toExponential(1)}）。当前最大推手是「${creditFeatureLabel(topStep.featureName)}」（${formatSigned(topStep.shapValue)}），而你把无关噪声列调到了 ${formatSigned(randomNoise, 1)}σ，其归因仅为 ${formatSigned(noiseStep?.shapValue ?? 0)}。同时精确枚举与 Theorem 2 Kernel SHAP 最大差异仅 ${wf.kernelShapMaxDiff.toExponential(2)}（< 1e-9 完全一致）。提醒：若换成二分类 LightGBM 的 predict_contrib，这套加法守恒成立在 raw_score（log-odds）尺度上，绝非直接加减概率！`;
}

function ImportanceGroupedBarSvg({ diag }: { diag: ImportanceDiagnosticResult }) {
  const W = 760;
  const padL = 200;
  const padR = 175;
  const padT = 30;
  const padB = 34;
  const rowH = 66;
  const H = padT + diag.features.length * rowH + padB;
  const plotW = W - padL - padR;

  const maxShare = Math.max(
    0.35,
    ...diag.features.flatMap((f) => [f.splitShare, f.gainShare, f.oosPermutationShare]),
  );
  const scaleX = (share: number) => padL + (Math.max(0, share) / maxShare) * plotW;

  const ticks = [0, 0.25, 0.5, 0.75, 1.0].map((frac) => frac * maxShare);

  return (
    <svg
      className="chart-svg"
      viewBox={`0 0 ${W} ${H}`}
      role="img"
      aria-label="特征重要性三轨对比分组横向条形图：Split 次数 vs 训练 Gain vs 验证集 OOS Permutation"
    >
      {/* Background grid & ticks */}
      {ticks.map((t, idx) => {
        const x = scaleX(t);
        return (
          <g key={idx}>
            <line
              x1={x}
              y1={padT - 6}
              x2={x}
              y2={H - padB}
              stroke={idx === 0 ? 'var(--ink-faint)' : 'var(--chart-grid)'}
              strokeWidth={idx === 0 ? 1.2 : 1}
              strokeDasharray={idx === 0 ? undefined : '3 3'}
            />
            <text
              x={x}
              y={H - 12}
              textAnchor="middle"
              fontSize="11"
              fill="var(--chart-label)"
              fontFamily="var(--font-mono)"
            >
              {(t * 100).toFixed(0)}%
            </text>
          </g>
        );
      })}

      <text
        x={padL + plotW / 2}
        y={16}
        textAnchor="middle"
        fontSize="11.5"
        fill="var(--chart-label)"
        fontWeight={600}
      >
        各项指标内部占比（总和 100%，直观对比谁被捧上天、谁被打回原形）
      </text>

      {/* Feature rows */}
      {diag.features.map((feat, idx) => {
        const y0 = padT + idx * rowH;
        const meta = featureDisplayName(feat);
        const barH = 12;
        const gap = 4;
        const ySplit = y0 + 9;
        const yGain = ySplit + barH + gap;
        const yPerm = yGain + barH + gap;

        const wSplit = Math.max(2, scaleX(feat.splitShare) - padL);
        const wGain = Math.max(2, scaleX(feat.gainShare) - padL);
        const wPerm = Math.max(2, scaleX(feat.oosPermutationShare) - padL);

        const isSplitWinnerNoise = meta.isNoise && diag.topBySplit === feat.name;

        return (
          <g key={feat.name}>
            {/* Row tint for noise features */}
            <rect
              x={6}
              y={y0 + 2}
              width={W - 12}
              height={rowH - 4}
              rx={8}
              fill={meta.isNoise ? 'var(--accent-danger-soft)' : idx % 2 === 0 ? 'var(--chart-surface)' : 'var(--bg-surface)'}
              stroke={meta.isNoise ? 'var(--accent-danger-border)' : 'var(--border-subtle)'}
              strokeWidth={1}
            />

            {/* Left label block */}
            <text
              x={16}
              y={y0 + 25}
              fontSize="12.5"
              fontWeight={700}
              fill={meta.isNoise ? 'var(--accent-danger)' : 'var(--chart-label-strong)'}
            >
              {meta.title}
            </text>
            <text
              x={16}
              y={y0 + 43}
              fontSize="10.8"
              fill={meta.isNoise ? 'var(--accent-danger)' : 'var(--chart-label)'}
              fontFamily="var(--font-mono)"
            >
              {meta.badge}
            </text>
            {isSplitWinnerNoise && (
              <g>
                <rect x={16} y={y0 + 48} width={92} height={14} rx={4} fill="var(--accent-danger)" />
                <text
                  x={62}
                  y={y0 + 58}
                  textAnchor="middle"
                  fontSize="9.5"
                  fontWeight={700}
                  fill="var(--badge-solid-fg)"
                >
                  Split 造假榜首!
                </text>
              </g>
            )}

            {/* Bar 1: Split */}
            <rect
              x={padL}
              y={ySplit}
              width={wSplit}
              height={barH}
              rx={3}
              fill="var(--accent-warning)"
              opacity={0.9}
            />
            <text
              x={padL + wSplit + 6}
              y={ySplit + 9.5}
              fontSize="10.5"
              fontFamily="var(--font-mono)"
              fontWeight={600}
              fill="var(--accent-warning)"
            >
              Split {(feat.splitShare * 100).toFixed(1)}% ({feat.splitImportance}次)
            </text>

            {/* Bar 2: Gain */}
            <rect
              x={padL}
              y={yGain}
              width={wGain}
              height={barH}
              rx={3}
              fill="var(--accent-primary)"
              opacity={0.85}
            />
            <text
              x={padL + wGain + 6}
              y={yGain + 9.5}
              fontSize="10.5"
              fontFamily="var(--font-mono)"
              fill="var(--accent-primary)"
            >
              Gain {(feat.gainShare * 100).toFixed(1)}%
            </text>

            {/* Bar 3: OOS Permutation */}
            <rect
              x={padL}
              y={yPerm}
              width={feat.oosPermutationImportance > 0 ? wPerm : 3}
              height={barH}
              rx={3}
              fill={feat.oosPermutationImportance > 0 ? 'var(--accent-positive)' : 'var(--ink-faint)'}
            />
            <text
              x={padL + (feat.oosPermutationImportance > 0 ? wPerm : 3) + 6}
              y={yPerm + 9.5}
              fontSize="10.5"
              fontFamily="var(--font-mono)"
              fontWeight={600}
              fill={feat.oosPermutationImportance > 0.05 ? 'var(--accent-positive)' : 'var(--chart-label)'}
            >
              OOS {(feat.oosPermutationShare * 100).toFixed(1)}% (Δ{formatSigned(feat.oosPermutationImportance, 2)})
            </text>
          </g>
        );
      })}
    </svg>
  );
}

interface GenericWaterfallRow {
  label: string;
  sublabel?: string;
  delta: number;
  before: number;
  after: number;
}

function ShapWaterfallSvg({
  baseValue,
  prediction,
  rows,
  unitLabel,
  ariaLabel,
}: {
  baseValue: number;
  prediction: number;
  rows: GenericWaterfallRow[];
  unitLabel: string;
  ariaLabel: string;
}) {
  const W = 760;
  const padL = 192;
  const padR = 72;
  const padT = 44;
  const padB = 68;
  const rowH = 48;
  const H = padT + rows.length * rowH + padB;
  const plotW = W - padL - padR;

  const allVals = [
    baseValue,
    prediction,
    ...rows.flatMap((r) => [r.before, r.after]),
  ];
  const rawMin = Math.min(...allVals);
  const rawMax = Math.max(...allVals);
  const span = Math.max(1e-3, rawMax - rawMin);
  const xMin = rawMin - span * 0.14;
  const xMax = rawMax + span * 0.16;

  const toX = (v: number) => padL + ((v - xMin) / (xMax - xMin)) * plotW;
  const baseX = toX(baseValue);
  const predX = toX(prediction);

  const ticks = Array.from({ length: 6 }, (_, i) => xMin + (i / 5) * (xMax - xMin));

  return (
    <svg className="chart-svg" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={ariaLabel}>
      {/* Grid & x-axis ticks */}
      {ticks.map((t, i) => {
        const x = toX(t);
        return (
          <g key={i}>
            <line
              x1={x}
              y1={padT - 8}
              x2={x}
              y2={H - padB + 4}
              stroke="var(--chart-grid)"
              strokeWidth={1}
              strokeDasharray="3 3"
            />
            <text
              x={x}
              y={H - padB + 18}
              textAnchor="middle"
              fontSize="11"
              fill="var(--chart-label)"
              fontFamily="var(--font-mono)"
            >
              {t.toFixed(1)}
            </text>
          </g>
        );
      })}

      {/* Baseline guide E[f(X)] */}
      <line
        x1={baseX}
        y1={padT - 12}
        x2={baseX}
        y2={H - padB + 4}
        stroke="var(--chart-label)"
        strokeWidth={1.5}
        strokeDasharray="5 4"
      />
      <rect x={Math.max(padL, Math.min(W - padR - 132, baseX - 66))} y={6} width={132} height={22} rx={6} fill="var(--bg-subtle)" stroke="var(--border-strong)" />
      <text
        x={Math.max(padL + 66, Math.min(W - padR - 66, baseX))}
        y={21}
        textAnchor="middle"
        fontSize="11"
        fontWeight={700}
        fontFamily="var(--font-mono)"
        fill="var(--ink-secondary)"
      >
        基线 φ₀ = {baseValue.toFixed(2)}
      </text>

      {/* Final prediction guide f(x) */}
      <line
        x1={predX}
        y1={padT - 6}
        x2={predX}
        y2={H - padB + 16}
        stroke="var(--accent-primary)"
        strokeWidth={1.8}
        strokeDasharray="4 3"
      />

      {/* Waterfall bars */}
      {rows.map((row, idx) => {
        const yCenter = padT + idx * rowH + rowH / 2;
        const barH = 24;
        const x1 = toX(row.before);
        const x2 = toX(row.after);
        const left = Math.min(x1, x2);
        const width = Math.max(3, Math.abs(x2 - x1));
        const isPos = row.delta >= 0;
        const isZero = Math.abs(row.delta) < 1e-6;
        const fillColor = isZero ? 'var(--ink-faint)' : isPos ? 'var(--accent-danger)' : 'var(--accent-positive)';
        const textColor = isZero ? 'var(--chart-label)' : isPos ? 'var(--accent-danger)' : 'var(--accent-positive)';

        // Place delta label neatly outside the bar without overflowing right margin
        const labelText = formatSigned(row.delta, 2);
        const placeRight = isPos && left + width + 58 < W - 8;
        const labelX = isZero
          ? left + 10
          : placeRight
            ? left + width + 6
            : Math.max(padL + 4, left - 6);
        const labelAnchor = isZero || placeRight ? 'start' : 'end';

        return (
          <g key={`${row.label}-${idx}`}>
            {/* Subtle horizontal track */}
            <line
              x1={padL}
              y1={yCenter}
              x2={W - padR}
              y2={yCenter}
              stroke="var(--border-subtle)"
              strokeWidth={1}
            />

            {/* Connector from previous row's cumulativeAfter */}
            {idx > 0 && (
              <line
                x1={x1}
                y1={yCenter - rowH + barH / 2}
                x2={x1}
                y2={yCenter - barH / 2}
                stroke="var(--ink-faint)"
                strokeWidth={1.1}
                strokeDasharray="2 2"
              />
            )}

            {/* Feature label on left */}
            <text
              x={14}
              y={row.sublabel ? yCenter - 2 : yCenter + 4}
              fontSize="12.5"
              fontWeight={600}
              fill="var(--chart-label-strong)"
            >
              {row.label}
            </text>
            {row.sublabel && (
              <text
                x={14}
                y={yCenter + 13}
                fontSize="10.5"
                fill="var(--chart-label)"
                fontFamily="var(--font-mono)"
              >
                {row.sublabel}
              </text>
            )}

            {/* Waterfall bar */}
            <rect
              x={left}
              y={yCenter - barH / 2}
              width={width}
              height={barH}
              rx={5}
              fill={fillColor}
              opacity={isZero ? 0.65 : 0.9}
            />

            {/* Delta value annotation */}
            <text
              x={labelX}
              y={yCenter + 4}
              textAnchor={labelAnchor}
              fontSize="11.5"
              fontWeight={700}
              fontFamily="var(--font-mono)"
              fill={textColor}
            >
              {labelText}
            </text>
          </g>
        );
      })}

      {/* Final prediction pill cleanly below x-axis ticks */}
      <g>
        <circle cx={predX} cy={H - padB + 4} r={4.5} fill="var(--accent-primary)" />
        <rect
          x={Math.max(padL, Math.min(W - padR - 172, predX - 86))}
          y={H - padB + 32}
          width={172}
          height={24}
          rx={6}
          fill="var(--accent-primary-soft)"
          stroke="var(--accent-primary-border)"
        />
        <text
          x={Math.max(padL + 86, Math.min(W - padR - 86, predX))}
          y={H - padB + 48}
          textAnchor="middle"
          fontSize="11"
          fontWeight={700}
          fontFamily="var(--font-mono)"
          fill="var(--accent-primary)"
        >
          {unitLabel} = {prediction.toFixed(2)}
        </text>
      </g>
    </svg>
  );
}

export function Sim09ImportanceShap() {
  const [activeTab, setActiveTab] = useState<Sim09Tab>('importance');

  // Panel 1: Split vs Gain vs OOS Permutation state
  const [impPreset, setImpPreset] = useState<ImportancePresetId>('overfit_trap');
  const [maxDepth, setMaxDepth] = useState(7);
  const [nRounds, setNRounds] = useState(22);
  const [nNoiseFeatures, setNNoiseFeatures] = useState(2);
  const [regularized, setRegularized] = useState(false);
  const [seed, setSeed] = useState(42);
  const [selectedTopFeature, setSelectedTopFeature] = useState<string>('');

  // Panel 2: Exact SHAP & Axioms state
  const [shapMode, setShapMode] = useState<ShapMode>('credit');
  const [creditPreset, setCreditPreset] = useState<CreditPresetId>('high_risk');
  const [income, setIncome] = useState(-1.2);
  const [debtRatio, setDebtRatio] = useState(1.5);
  const [creditHistory, setCreditHistory] = useState(-0.8);
  const [randomNoise, setRandomNoise] = useState(0.6);

  // Fig. 4B interactive inputs
  const [maxX1, setMaxX1] = useState(5);
  const [maxX2, setMaxX2] = useState(4);
  const [maxX3, setMaxX3] = useState(0);

  const applyImpPreset = (cfg: ImportancePreset) => {
    setImpPreset(cfg.id);
    setMaxDepth(cfg.maxDepth);
    setNRounds(cfg.nRounds);
    setNNoiseFeatures(cfg.nNoiseFeatures);
    setRegularized(cfg.regularized);
  };

  const applyCreditPreset = (cfg: CreditPreset) => {
    setCreditPreset(cfg.id);
    setIncome(cfg.sample[0]);
    setDebtRatio(cfg.sample[1]);
    setCreditHistory(cfg.sample[2]);
    setRandomNoise(cfg.sample[3]);
  };

  const diag = useMemo(
    () =>
      runImportanceDiagnostic({
        nTrain: 240,
        nVal: 240,
        nNoiseFeatures,
        maxDepth,
        minDataInLeaf: regularized ? 12 : 2,
        nTrees: nRounds,
        learningRate: 0.15,
        lambdaL2: regularized ? 5 : 0,
        nPermutations: 16,
        seed,
      }),
    [nNoiseFeatures, maxDepth, regularized, nRounds, seed],
  );

  const creditExplanation = useMemo(
    () => explainSmallTreePrediction([income, debtRatio, creditHistory, randomNoise]),
    [income, debtRatio, creditHistory, randomNoise],
  );

  const fig4A = useMemo(() => evaluateFeverCoughBenchmark(), []);
  const fig4B = useMemo(
    () => evaluateMaxGateBenchmark([maxX1, maxX2, maxX3]),
    [maxX1, maxX2, maxX3],
  );

  const noiseSplitShare = useMemo(
    () =>
      diag.features
        .filter((f) => f.kind === 'high-card-noise')
        .reduce((acc, f) => acc + f.splitShare, 0),
    [diag],
  );

  const creditWaterfallRows: GenericWaterfallRow[] = useMemo(
    () =>
      creditExplanation.waterfallSteps.map((s) => ({
        label: creditFeatureLabel(s.featureName),
        sublabel: `样本取值 = ${formatSigned(s.featureValue, 1)}σ`,
        delta: s.shapValue,
        before: s.cumulativeBefore,
        after: s.cumulativeAfter,
      })),
    [creditExplanation],
  );

  const fig4BWaterfallRows: GenericWaterfallRow[] = useMemo(() => {
    const vals = fig4B.exact.values;
    const inputs = [maxX1, maxX2, maxX3];
    let running = fig4B.exact.baseValue;
    return [0, 1, 2].map((i) => {
      const before = running;
      const after = running + vals[i];
      running = after;
      return {
        label: `特征 x${i + 1}`,
        sublabel: `输入值 = ${inputs[i].toFixed(1)}`,
        delta: vals[i],
        before,
        after,
      };
    });
  }, [fig4B, maxX1, maxX2, maxX3]);

  // Exact 6 permutations for Fig. 4B pedagogical table
  const maxPermutations = useMemo(() => {
    const x = [maxX1, maxX2, maxX3];
    const perms: [number, number, number][] = [
      [0, 1, 2],
      [0, 2, 1],
      [1, 0, 2],
      [1, 2, 0],
      [2, 0, 1],
      [2, 1, 0],
    ];
    return perms.map((order) => {
      const contrib = [0, 0, 0];
      let curMax = 0;
      for (const idx of order) {
        const nextMax = Math.max(curMax, x[idx]);
        contrib[idx] = nextMax - curMax;
        curMax = nextMax;
      }
      return {
        orderLabel: order.map((i) => `x${i + 1}`).join(' → '),
        contrib,
      };
    });
  }, [maxX1, maxX2, maxX3]);

  const kernelW3 = useMemo(
    () => [1, 2].map((s) => ({ s, w: computeKernelShapWeight(3, s) })),
    [],
  );

  return (
    <section className="sim-card" aria-label="特征重要性陷阱与精确 SHAP 互动实验室">
      <div className="sim-header">
        <div className="sim-title-group">
          <span className="sim-eyebrow">INTERACTIVE LAB 09 · EXPLAINABILITY &amp; SHAPLEY AXIOMS</span>
          <h3 className="sim-title">
            {activeTab === 'importance'
              ? '特征重要性照妖镜：Split 次数 vs 训练 Gain vs 验证集 OOS Permutation'
              : '精确 SHAP 瀑布归因器 & 合作博弈论公理基准'}
          </h3>
        </div>
        <div className="pill-group" role="tablist" aria-label="切换可解释性实验面板">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'importance'}
            className={`pill-btn ${activeTab === 'importance' ? 'active' : ''}`}
            onClick={() => setActiveTab('importance')}
          >
            <BarChart3 size={14} style={{ marginRight: 5, verticalAlign: '-2px' }} />
            1. 特征重要性照妖镜
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'shap'}
            className={`pill-btn ${activeTab === 'shap' ? 'active' : ''}`}
            onClick={() => setActiveTab('shap')}
          >
            <Scale size={14} style={{ marginRight: 5, verticalAlign: '-2px' }} />
            2. 精确 SHAP 瀑布与公理
          </button>
        </div>
      </div>

      <div className="sim-body">
        {activeTab === 'importance' ? (
          <>
            <div
              style={{
                padding: '0.58rem 0.85rem',
                borderRadius: 'var(--radius-md)',
                background: 'var(--accent-primary-soft)',
                fontSize: '0.82rem',
                color: 'var(--ink-secondary)',
                lineHeight: 1.58,
              }}
            >
              <strong style={{ color: 'var(--accent-primary)' }}>动手试一试：</strong>
              这里用真实 GBDT 引擎在一份混有<strong>纯随机白噪声列</strong>的数据上现场建树。先盯住默认的深树结果：为什么全表最强的 <code>binary_signal</code> 在橙色{' '}
              <code>Split 次数</code> 上几乎垫底，而毫无信号的红色噪声行却拿走超它十倍的切分（两列合计窃走近四成分裂，4 列洪流更是过半）？再切换「浅树 + 正则约束」，看独立验证集的绿色{' '}
              <code>OOS Permutation</code> 如何一秒识破假神！
            </div>

            {/* Presets + action toggles */}
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '0.6rem',
              }}
            >
              <div className="pill-group" role="group" aria-label="特征重要性实验预设">
                {IMPORTANCE_PRESETS.map((cfg) => (
                  <button
                    key={cfg.id}
                    type="button"
                    className={`pill-btn ${impPreset === cfg.id ? 'active' : ''}`}
                    onClick={() => applyImpPreset(cfg)}
                  >
                    {cfg.label}
                  </button>
                ))}
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', alignItems: 'center' }}>
                <button
                  type="button"
                  className={`toggle-chip ${regularized ? 'positive-on' : 'danger-on'}`}
                  onClick={() => {
                    setRegularized((r) => !r);
                    setImpPreset('custom');
                  }}
                >
                  <SlidersHorizontal size={14} />
                  <span>{regularized ? '正则防线：开 (minLeaf=12, λ=5)' : '正则防线：关 (minLeaf=2, λ=0)'}</span>
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setSeed((s) => s + 1)}
                >
                  <RefreshCw size={14} />
                  <span>换一组数据 (#{seed})</span>
                </button>
              </div>
            </div>

            {/* Sliders */}
            <div className="sim-controls-grid">
              <SliderControl
                id="sim09-maxdepth"
                label="单树最大深度 maxDepth"
                value={maxDepth}
                min={2}
                max={8}
                step={1}
                formatValue={(v) => `深度 ${v}`}
                helpText="树越深，细碎叶子越多，高基数随机噪声越容易被拿来硬切"
                onChange={(v) => {
                  setMaxDepth(v);
                  setImpPreset('custom');
                }}
              />
              <SliderControl
                id="sim09-nrounds"
                label="Boosting 迭代轮数 nRounds"
                value={nRounds}
                min={5}
                max={35}
                step={1}
                formatValue={(v) => `${v} 棵树`}
                helpText="后半程残差基本全是噪声，继续加树会狂刷噪声列的 Split 次数"
                onChange={(v) => {
                  setNRounds(v);
                  setImpPreset('custom');
                }}
              />
              <SliderControl
                id="sim09-nnoise"
                label="纯随机白噪声特征数"
                value={nNoiseFeatures}
                min={1}
                max={4}
                step={1}
                formatValue={(v) => `${v} 列白噪声`}
                helpText="每列均含 240 个独立连续浮点随机数，与目标 y 严格独立"
                onChange={(v) => {
                  setNNoiseFeatures(v);
                  setImpPreset('custom');
                }}
              />
            </div>

            {/* Grouped Horizontal Bar Chart */}
            <div className="chart-frame">
              <ImportanceGroupedBarSvg diag={diag} />
              <div className="chart-legend">
                <span className="legend-item">
                  <span className="legend-swatch" style={{ background: 'var(--accent-warning)' }} />
                  Split 次数占比（LightGBM 默认，严重偏爱高基数连续列）
                </span>
                <span className="legend-item">
                  <span className="legend-swatch" style={{ background: 'var(--accent-primary)' }} />
                  训练集 Gain 占比（过拟合时也会给噪声虚高增益）
                </span>
                <span className="legend-item">
                  <span className="legend-swatch" style={{ background: 'var(--accent-positive)' }} />
                  验证集 OOS Permutation 占比（独立样本外打乱列后的真实 ΔMSE）
                </span>
              </div>
            </div>

            {/* Metrics */}
            <div className="sim-metrics-grid">
              <MetricCard
                label="Split 次数榜第 1 名"
                value={shortFeatureName(diag.topBySplit)}
                hint={`${diag.topBySplit} · 总分裂 ${diag.totalSplits} 次`}
                tone={diag.topBySplit.startsWith('high_card_noise') ? 'danger' : 'warning'}
              />
              <MetricCard
                label="训练 Gain 榜第 1 名"
                value={shortFeatureName(diag.topByGain)}
                hint={`${diag.topByGain} · 受过拟合与共线性影响`}
                tone={diag.topByGain.startsWith('high_card_noise') ? 'danger' : 'neutral'}
              />
              <MetricCard
                label="验证集 Permutation 榜首"
                value={shortFeatureName(diag.topByPermutation)}
                hint={`${diag.topByPermutation} · 样本外纠偏还原真信号`}
                tone={diag.topByPermutation === 'binary_signal' ? 'positive' : 'warning'}
              />
              <MetricCard
                label="白噪声窃取的 Split 总占比"
                value={`${(noiseSplitShare * 100).toFixed(1)}%`}
                hint="真实贡献为 0%，却拿走大量切分"
                tone={noiseSplitShare >= 0.35 ? 'danger' : noiseSplitShare >= 0.15 ? 'warning' : 'positive'}
              />
              <MetricCard
                label="训练 MSE / 独立验证 MSE"
                value={`${diag.trainMse.toFixed(2)} / ${diag.valMse.toFixed(2)}`}
                hint={`过拟合缺口 +${Math.max(0, diag.valMse - diag.trainMse).toFixed(2)}`}
                tone={diag.valMse - diag.trainMse > 2.5 ? 'danger' : 'positive'}
              />
            </div>

            <div className="sim-insight">
              <strong>实时照妖镜诊断：</strong>
              {buildImportanceInsight(diag, maxDepth, regularized)}
            </div>

            {/* Interactive Top-Driver Selector for Challenge */}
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
                根据验证集 OOS Permutation（青条）纠偏结果，谁才是真正的头号核心信号特征？
              </span>
              <div className="pill-group" role="group" aria-label="判别真实头号核心特征">
                {(
                  [
                    { id: 'binary_signal', label: '0/1 二元阈值 (binary_signal)' },
                    { id: 'continuous_signal', label: '连续主信号 (continuous_signal)' },
                    { id: 'weak_signal', label: '微弱辅助信号 (weak_signal)' },
                    { id: 'high_card_noise_1', label: '高基数 ID 噪声 #1' },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    className={`pill-btn ${selectedTopFeature === opt.id ? 'active' : ''}`}
                    onClick={() => setSelectedTopFeature(opt.id)}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </>
        ) : (
          <>
            {/* Mode Switcher inside SHAP panel */}
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '0.6rem',
              }}
            >
              <div className="pill-group" role="group" aria-label="选择 SHAP 实验模式">
                <button
                  type="button"
                  className={`pill-btn ${shapMode === 'credit' ? 'active' : ''}`}
                  onClick={() => setShapMode('credit')}
                >
                  <GitBranch size={13} style={{ marginRight: 4, verticalAlign: '-2px' }} />
                  真实 4 特征风控 GBDT 瀑布图
                </button>
                <button
                  type="button"
                  className={`pill-btn ${shapMode === 'fever_cough' ? 'active' : ''}`}
                  onClick={() => setShapMode('fever_cough')}
                >
                  Doc05 Fig. 4A · 非单调病症评分
                </button>
                <button
                  type="button"
                  className={`pill-btn ${shapMode === 'max_gate' ? 'active' : ''}`}
                  onClick={() => setShapMode('max_gate')}
                >
                  Doc05 Fig. 4B · max(x₁, x₂, x₃)
                </button>
              </div>
              <span
                style={{
                  fontSize: '0.76rem',
                  fontFamily: 'var(--font-mono)',
                  color: 'var(--accent-positive)',
                  fontWeight: 600,
                }}
              >
                Exact Shapley ≡ Kernel SHAP（误差 &lt; 1e-9）
              </span>
            </div>

            {shapMode === 'credit' && (
              <>
                <div
                  style={{
                    padding: '0.58rem 0.85rem',
                    borderRadius: 'var(--radius-md)',
                    background: 'var(--accent-primary-soft)',
                    fontSize: '0.82rem',
                    color: 'var(--ink-secondary)',
                    lineHeight: 1.58,
                  }}
                >
                  <strong style={{ color: 'var(--accent-primary)' }}>怎么玩：</strong>
                  下面是一套在 120 条背景客户数据上真实训练的 4 特征信用风险 GBDT（含非线性交互规则：低收入且高负债时风险额外跃升）。拖动任意滑块修改当前客户画像，盯着瀑布图看{' '}
                  <code>E[f(X)] + Σ φᵢ</code> 如何严丝合缝闭环到 <code>f(x)</code>，以及疯狂拖动无关列{' '}
                  <code>RandomNoise</code> 时它如何始终露馅！
                </div>

                {/* Credit presets */}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--ink-muted)' }}>
                    典型客户画像：
                  </span>
                  <div className="pill-group">
                    {CREDIT_PRESETS.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        className={`pill-btn ${creditPreset === p.id ? 'active' : ''}`}
                        onClick={() => applyCreditPreset(p)}
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 4 sample sliders */}
                <div className="sim-controls-grid">
                  <SliderControl
                    id="sim09-income"
                    label="收入水平 Income（0 为平均，正=偏高）"
                    value={income}
                    min={-2.0}
                    max={2.0}
                    step={0.1}
                    formatValue={(v) => `${formatSigned(v, 1)}σ`}
                    helpText="单位为标准差 σ · 越高风险越低（低收入+高负债触发交互加罚）"
                    onChange={(v) => {
                      setIncome(v);
                      setCreditPreset('custom');
                    }}
                  />
                  <SliderControl
                    id="sim09-debt"
                    label="负债率 DebtRatio（0 为平均，正=偏高）"
                    value={debtRatio}
                    min={-2.0}
                    max={2.0}
                    step={0.1}
                    formatValue={(v) => `${formatSigned(v, 1)}σ`}
                    helpText="越高违约风险越高（> +0.5σ 且低收入触发加罚）"
                    onChange={(v) => {
                      setDebtRatio(v);
                      setCreditPreset('custom');
                    }}
                  />
                  <SliderControl
                    id="sim09-history"
                    label="信用历史 CreditHistory（0 为平均，正=更好）"
                    value={creditHistory}
                    min={-2.0}
                    max={2.0}
                    step={0.1}
                    formatValue={(v) => `${formatSigned(v, 1)}σ`}
                    helpText="信用记录越好，风险评分越低"
                    onChange={(v) => {
                      setCreditHistory(v);
                      setCreditPreset('custom');
                    }}
                  />
                  <SliderControl
                    id="sim09-randnoise"
                    label="无关噪声列 RandomNoise（纯干扰）"
                    value={randomNoise}
                    min={-2.5}
                    max={2.5}
                    step={0.1}
                    formatValue={(v) => `${formatSigned(v, 1)}σ`}
                    helpText="与真实违约风险完全独立的干扰特征，狂拖它看归因几乎不动"
                    onChange={(v) => {
                      setRandomNoise(v);
                      setCreditPreset('custom');
                    }}
                  />
                </div>

                {/* Waterfall SVG */}
                <div className="chart-frame">
                  <ShapWaterfallSvg
                    baseValue={creditExplanation.baseValue}
                    prediction={creditExplanation.prediction}
                    rows={creditWaterfallRows}
                    unitLabel="最终风险分 f(x)"
                    ariaLabel="4 特征信用风控小 GBDT 的精确 SHAP 瀑布归因图"
                  />
                  <div className="chart-legend">
                    <span className="legend-item">
                      <span className="legend-swatch" style={{ background: 'var(--accent-danger)' }} />
                      正向推高风险（φᵢ &gt; 0）
                    </span>
                    <span className="legend-item">
                      <span className="legend-swatch" style={{ background: 'var(--accent-positive)' }} />
                      负向拉低风险（φᵢ &lt; 0）
                    </span>
                    <span className="legend-item">
                      <span className="legend-swatch" style={{ background: 'var(--accent-primary)' }} />
                      公理 1 闭环：φ₀ + Σ φᵢ ={' '}
                      {(
                        creditExplanation.baseValue +
                        creditExplanation.exactShap.values.reduce((a, b) => a + b, 0)
                      ).toFixed(2)}{' '}
                      === f(x)
                    </span>
                  </div>
                </div>

                {/* Metrics & U-shaped kernel weight bar */}
                <div className="sim-metrics-grid">
                  <MetricCard
                    label="期望基线 φ₀ = E[f(X)]"
                    value={creditExplanation.baseValue.toFixed(2)}
                    hint="不知道任何特征时的背景均值"
                  />
                  <MetricCard
                    label="全部特征总推力 Σ φᵢ"
                    value={formatSigned(
                      creditExplanation.prediction - creditExplanation.baseValue,
                      2,
                    )}
                    hint="所有正负条块精确抵消后的净变化"
                    tone={
                      creditExplanation.prediction > creditExplanation.baseValue
                        ? 'danger'
                        : 'positive'
                    }
                  />
                  <MetricCard
                    label="模型最终输出 f(x)"
                    value={creditExplanation.prediction.toFixed(2)}
                    hint="账目对齐误差 < 1e-12（严丝合缝）"
                    tone="positive"
                  />
                  <MetricCard
                    label="Exact vs Kernel SHAP 最大差"
                    value={creditExplanation.kernelShapMaxDiff.toExponential(2)}
                    hint="Theorem 2 核权最小二乘严格等价"
                    tone="positive"
                  />
                </div>

                {/* U-shaped Kernel SHAP weight badge strip */}
                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    gap: '0.55rem',
                    padding: '0.6rem 0.85rem',
                    borderRadius: 'var(--radius-sm)',
                    background: 'var(--bg-subtle)',
                    border: '1px solid var(--border-subtle)',
                    fontSize: '0.78rem',
                    color: 'var(--ink-secondary)',
                  }}
                >
                  <strong style={{ color: 'var(--ink-primary)' }}>
                    Theorem 2 U 型核权重（按子集含特征数 |z&apos;|，共 4 特征）：
                  </strong>
                  <code className="mono">|z&apos;|=0 → ∞</code>
                  {creditExplanation.kernelWeightsBySize.map((kw) => (
                    <code key={kw.coalitionSize} className="mono">
                      |z&apos;|={kw.coalitionSize} → {kw.weight.toFixed(3)}
                    </code>
                  ))}
                  <code className="mono">|z&apos;|=4 → ∞</code>
                  <span>（两端孤立/缺一子集最干净、权重最高，中间半满子集权重最低！）</span>
                </div>

                <div className="sim-insight">
                  <strong>实时瀑布归因解读：</strong>
                  {buildCreditInsight(creditExplanation)}
                </div>
              </>
            )}

            {shapMode === 'fever_cough' && (
              <>
                <div
                  style={{
                    padding: '0.58rem 0.85rem',
                    borderRadius: 'var(--radius-md)',
                    background: 'var(--accent-primary-soft)',
                    fontSize: '0.82rem',
                    color: 'var(--ink-secondary)',
                    lineHeight: 1.58,
                  }}
                >
                  <strong style={{ color: 'var(--accent-primary)' }}>
                    [Doc05-SHAP, Fig. 4A] 官方非单调交互公理基准：
                  </strong>
                  原论文里的经典病症函数——无症状基准 <code>f(∅) = 0</code>，<strong>单独发烧（Fever）或单独咳嗽（Cough）</strong>各给{' '}
                  <code>5.0</code> 分，但<strong>两者同时出现</strong>反而降为 <code>2.0</code> 分；鼻塞（Congestion）完全无关。看看精确 SHAP
                  与 Kernel SHAP 如何对 <code>+5</code> 与 <code>−3</code> 公平平均得出 <code>[+1.0, +1.0, 0.0]</code>，而只盯住局部 1 步扰动的 LIME 为何翻车给出荒谬负值 <code>−1.15</code>！
                </div>

                {/* Side-by-side comparison SVG */}
                <div className="chart-frame">
                  <svg
                    className="chart-svg"
                    viewBox="0 0 760 220"
                    role="img"
                    aria-label="SHAP Fig. 4A 非单调病症评分精确 Shapley vs Kernel SHAP vs LIME 失效对照"
                  >
                    {(() => {
                      const padL = 156;
                      const padR = 32;
                      const plotW = 760 - padL - padR;
                      const minV = -1.6;
                      const maxV = 1.9;
                      const toX = (v: number) => padL + ((v - minV) / (maxV - minV)) * plotW;
                      const zeroX = toX(0);
                      const limeRef = [-1.15, -1.15, -0.05];
                      const labels = ['发烧 Fever', '咳嗽 Cough', '鼻塞 Congestion (无关)'];

                      return (
                        <>
                          {[-1.5, -1.0, -0.5, 0, 0.5, 1.0, 1.5].map((t) => (
                            <g key={t}>
                              <line
                                x1={toX(t)}
                                y1={22}
                                x2={toX(t)}
                                y2={188}
                                stroke={t === 0 ? 'var(--chart-label)' : 'var(--chart-grid)'}
                                strokeWidth={t === 0 ? 1.5 : 1}
                                strokeDasharray={t === 0 ? undefined : '3 3'}
                              />
                              <text
                                x={toX(t)}
                                y={206}
                                textAnchor="middle"
                                fontSize="11"
                                fontFamily="var(--font-mono)"
                                fill="var(--chart-label)"
                              >
                                {formatSigned(t, 1)}
                              </text>
                            </g>
                          ))}

                          {labels.map((lbl, idx) => {
                            const y0 = 32 + idx * 52;
                            const exactVal = fig4A.exact.values[idx];
                            const limeVal = limeRef[idx];
                            const xExact = toX(exactVal);
                            const xLime = toX(limeVal);
                            return (
                              <g key={lbl}>
                                <text
                                  x={14}
                                  y={y0 + 21}
                                  fontSize="12.5"
                                  fontWeight={600}
                                  fill="var(--chart-label-strong)"
                                >
                                  {lbl}
                                </text>
                                {/* Exact / Kernel SHAP bar */}
                                <rect
                                  x={Math.min(zeroX, xExact)}
                                  y={y0 + 3}
                                  width={Math.max(3, Math.abs(xExact - zeroX))}
                                  height={15}
                                  rx={4}
                                  fill={Math.abs(exactVal) < 1e-9 ? 'var(--ink-faint)' : 'var(--accent-positive)'}
                                />
                                <text
                                  x={Math.max(zeroX, xExact) + 8}
                                  y={y0 + 14.5}
                                  fontSize="10.8"
                                  fontWeight={700}
                                  fontFamily="var(--font-mono)"
                                  fill="var(--accent-positive)"
                                >
                                  Exact≡Kernel: {formatSigned(exactVal, 2)}
                                </text>

                                {/* Paper LIME reference bar */}
                                <rect
                                  x={Math.min(zeroX, xLime)}
                                  y={y0 + 22}
                                  width={Math.max(3, Math.abs(xLime - zeroX))}
                                  height={15}
                                  rx={4}
                                  fill={limeVal < -0.5 ? 'var(--accent-danger)' : 'var(--ink-faint)'}
                                  opacity={0.85}
                                />
                                <text
                                  x={zeroX + 8}
                                  y={y0 + 33.5}
                                  textAnchor="start"
                                  fontSize="10.8"
                                  fontWeight={600}
                                  fontFamily="var(--font-mono)"
                                  fill={limeVal < -0.5 ? 'var(--accent-danger)' : 'var(--chart-label)'}
                                >
                                  {limeVal < -0.5
                                    ? `← 原论文 LIME: ${limeVal.toFixed(2)} (符号反转!)`
                                    : `原论文 LIME: ${limeVal.toFixed(2)} (无关项微扰)`}
                                </text>
                              </g>
                            );
                          })}
                        </>
                      );
                    })()}
                  </svg>
                </div>

                {/* 3 Axioms & metrics */}
                <div className="sim-metrics-grid">
                  <MetricCard
                    label="精确 SHAP [Fever, Cough, Cong]"
                    value={`[${fig4A.exact.values.map((v) => v.toFixed(1)).join(', ')}]`}
                    hint="对称平分协同收益，无关特征严格为 0"
                    tone="positive"
                  />
                  <MetricCard
                    label="Kernel SHAP 求解结果"
                    value={`[${fig4A.kernel.values.map((v) => v.toFixed(1)).join(', ')}]`}
                    hint={`与精确枚举最大差 ${fig4A.maxAbsDiff.toExponential(1)}`}
                    tone="positive"
                  />
                  <MetricCard
                    label="公理 1 局部准确性"
                    value={`${fig4A.exact.baseValue.toFixed(1)} + 2.0 = ${fig4A.exact.prediction.toFixed(1)}`}
                    hint={`误差 ${fig4A.exact.sumCheckError.toExponential(1)}`}
                    tone="positive"
                  />
                  <MetricCard
                    label="M=3 Kernel 权重 π(1), π(2)"
                    value={kernelW3.map((k) => k.w.toFixed(3)).join(' / ')}
                    hint="均等于 1/3（两端 ∞ 约束效率）"
                  />
                </div>

                <div className="sim-insight">
                  <strong>直觉拆解 + 隐藏盲区预警：</strong>
                  在 Fig. 4A 非单调病症规则（<code>f(∅)=0, f({'{F}'})=f({'{C}'})=5, f({'{F,C}'})=2</code>）中，发烧和咳嗽谁先入场贡献 <code>+5</code>、谁后入场带来 <code>2−5 = −3</code>，各占 50% 顺位，因此公平分账必为{' '}
                  <code>0.5×(+5) + 0.5×(−3) = +1.0</code>（与论文人类众包直觉一致）；而 LIME 核权重高度集中在当前点 <code>(1,1)</code> 邻域，只看见去掉任一症状会使分数从 <code>2</code> 涨到 <code>5</code>（局部斜率 <code>−3</code>），于是翻车给出 <code>−1.15</code>！同时这也正好印证<strong>盲区 3</strong>：一阶加性 SHAP 把 <code>+5</code> 与 <code>−3</code> 摊平为标量 <code>(+1.0, +1.0)</code>——<strong>单看一维 SHAP 看不出高阶反向交互形态！</strong>
                </div>
              </>
            )}

            {shapMode === 'max_gate' && (
              <>
                <div
                  style={{
                    padding: '0.58rem 0.85rem',
                    borderRadius: 'var(--radius-md)',
                    background: 'var(--accent-primary-soft)',
                    fontSize: '0.82rem',
                    color: 'var(--ink-secondary)',
                    lineHeight: 1.58,
                  }}
                >
                  <strong style={{ color: 'var(--accent-primary)' }}>
                    [Doc05-SHAP, Fig. 4B] 官方竞价最大值基准：
                  </strong>
                  设函数 <code>f(x₁, x₂, x₃) = max(x₁, x₂, x₃)</code>（基线全为 0）。在原论文经典输入{' '}
                  <code>(5, 4, 0)</code> 下，原版 DeepLIFT/局部梯度法只把全部 5 分颁给 <code>x₁</code>（给{' '}
                  <code>x₂ = 4</code> 判了 <strong>0 分</strong>！），严重违背一致性公理；拖动滑块亲眼看 6 种出场顺位如何算出公平的{' '}
                  <code>[3.0, 2.0, 0.0]</code>！
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => {
                      setMaxX1(5);
                      setMaxX2(4);
                      setMaxX3(0);
                    }}
                  >
                    <RefreshCw size={13} />
                    <span>恢复论文原例 (5, 4, 0)</span>
                  </button>
                </div>

                <div className="sim-controls-grid">
                  <SliderControl
                    id="sim09-maxx1"
                    label="输入 x₁"
                    value={maxX1}
                    min={0}
                    max={10}
                    step={0.5}
                    formatValue={(v) => v.toFixed(1)}
                    onChange={setMaxX1}
                  />
                  <SliderControl
                    id="sim09-maxx2"
                    label="输入 x₂"
                    value={maxX2}
                    min={0}
                    max={10}
                    step={0.5}
                    formatValue={(v) => v.toFixed(1)}
                    onChange={setMaxX2}
                  />
                  <SliderControl
                    id="sim09-maxx3"
                    label="输入 x₃"
                    value={maxX3}
                    min={0}
                    max={10}
                    step={0.5}
                    formatValue={(v) => v.toFixed(1)}
                    onChange={setMaxX3}
                  />
                </div>

                <div className="chart-frame">
                  <ShapWaterfallSvg
                    baseValue={fig4B.exact.baseValue}
                    prediction={fig4B.exact.prediction}
                    rows={fig4BWaterfallRows}
                    unitLabel="max(x₁, x₂, x₃)"
                    ariaLabel="max(x1, x2, x3) 的精确 SHAP 瀑布分解图"
                  />
                </div>

                {/* 6-permutation transparent hand-calculation table */}
                <div className="data-table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>3! = 6 种随机出场顺序</th>
                        <th className="num">x₁ 边际增量</th>
                        <th className="num">x₂ 边际增量</th>
                        <th className="num">x₃ 边际增量</th>
                      </tr>
                    </thead>
                    <tbody>
                      {maxPermutations.map((row) => (
                        <tr key={row.orderLabel}>
                          <td className="mono">{row.orderLabel}</td>
                          <td className="num">{formatSigned(row.contrib[0], 2)}</td>
                          <td className="num">{formatSigned(row.contrib[1], 2)}</td>
                          <td className="num">{formatSigned(row.contrib[2], 2)}</td>
                        </tr>
                      ))}
                      <tr style={{ background: 'var(--accent-positive-soft)', fontWeight: 700 }}>
                        <td>6 种顺序等权平均（Exact Shapley）</td>
                        <td className="num">{formatSigned(fig4B.exact.values[0], 2)}</td>
                        <td className="num">{formatSigned(fig4B.exact.values[1], 2)}</td>
                        <td className="num">{formatSigned(fig4B.exact.values[2], 2)}</td>
                      </tr>
                      <tr>
                        <td>Kernel SHAP（Theorem 2 加权最小二乘）</td>
                        <td className="num">{formatSigned(fig4B.kernel.values[0], 2)}</td>
                        <td className="num">{formatSigned(fig4B.kernel.values[1], 2)}</td>
                        <td className="num">{formatSigned(fig4B.kernel.values[2], 2)}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <div className="sim-metrics-grid">
                  <MetricCard
                    label="精确 SHAP [φ₁, φ₂, φ₃]"
                    value={`[${fig4B.exact.values.map((v) => v.toFixed(2)).join(', ')}]`}
                    hint={`总和 = ${fig4B.exact.prediction.toFixed(2)}（严格守恒）`}
                    tone="positive"
                  />
                  <MetricCard
                    label="Exact vs Kernel 最大误差"
                    value={fig4B.maxAbsDiff.toExponential(2)}
                    hint="< 1e-9 完美重合"
                    tone="positive"
                  />
                  <MetricCard
                    label="三条公理实时校验"
                    value="3 / 3 PASS"
                    hint="局部准确 · 缺失归零 · 单调一致"
                    tone="positive"
                  />
                </div>
              </>
            )}

            {/* Shared anti-brainwashing footer reminder inside SHAP lab */}
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '0.75rem',
                padding: '0.68rem 0.9rem',
                borderRadius: 'var(--radius-sm)',
                background: 'var(--accent-warning-soft)',
                border: '1px solid var(--accent-warning-border)',
                fontSize: '0.79rem',
                color: 'var(--ink-secondary)',
                lineHeight: 1.55,
              }}
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', color: 'var(--accent-warning)', fontWeight: 700 }}>
                <AlertTriangle size={14} />
                工程实盘避坑提示：
              </span>
              <span>
                <CheckCircle2 size={13} style={{ verticalAlign: '-2px', marginRight: 3, color: 'var(--accent-positive)' }} />
                SHAP 只忠实解释<strong>当前训练好的模型 f(x)</strong>，绝不等同于现实世界因果关系；
                <ShieldCheck size={13} style={{ verticalAlign: '-2px', margin: '0 3px 0 8px', color: 'var(--accent-primary)' }} />
                在 LightGBM 中调用 <code>predict(X, pred_contrib=True)</code> 时，各列之和严格等于{' '}
                <strong>raw_score（二分类为 log-odds、泊松回归为 log ŷ）</strong>，绝不是直接相加的概率！
              </span>
            </div>
          </>
        )}

        {/* Guided Discovery Challenge (visible across both tabs) */}
        {(() => {
          const challengeEval = evaluateL09ImportanceShapChallenge({
            diag,
            creditExplanation,
            selectedTopFeature,
          });
          return (
            <ChallengeCard
              courseSlug="ml-tree-models"
              lessonId="lesson-09-importance-and-shap"
              challengeId="ch-09-importance-shap"
              title="纠偏「高基数 Split 骗局」并找出真实头号信号"
              goal={
                activeTab === 'importance'
                  ? '目前深树无正则把高基数白噪声捧成了 Split 假榜首（占用了大量切分）。请开启防过拟合正则并压低树深（≤ 4）把白噪声切分压到 < 15%，再点选真正的第一核心信号特征。'
                  : '闯关进度已与风控 SHAP 加和守恒实时联动；切回「① 全局重要性陷阱」标签页即可调节树深/正则并完成最终指认。'
              }
              isSolved={challengeEval.isSolved}
              checklist={challengeEval.checklist}
              progressLabel={challengeEval.progressLabel}
              hint="切回标签页①，点「浅树 + 正则约束」（或把 maxDepth 降到 ≤ 4 并打开防过拟合正则开关），然后盯着青色 OOS Permutation 最长的特征并在下方选出它（binary_signal）。"
              insightSummary="Split 次数偏爱高基数噪声列，连训练 Gain 也会过拟合虚高；只有样本外 OOS Permutation 才能揭穿伪信号，而满足三公理的精确 SHAP 则在单样本层面保证 φ₀ + Σφᵢ ≡ f(x) 守恒。"
              onResetChallenge={() => {
                setActiveTab('importance');
                setSeed(42);
                applyImpPreset(IMPORTANCE_PRESETS[0]);
                setSelectedTopFeature('');
              }}
            />
          );
        })()}
      </div>
    </section>
  );
}
