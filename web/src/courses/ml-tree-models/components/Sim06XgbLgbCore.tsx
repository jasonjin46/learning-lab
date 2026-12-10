import { useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Cpu,
  Dices,
  GitBranch,
  Layers,
  Package,
  RefreshCw,
  SkipBack,
  SkipForward,
  SlidersHorizontal,
} from 'lucide-react';
import {
  buildHistogram,
  buildSecondOrderL2Tree,
  computeGossVarianceGain,
  computeLeafWeight,
  computeSplitGain,
  decodeEfbValue,
  deriveChildHistogramsBySubtraction,
  generateGrowthComparisonDataset,
  quantizeFeature,
  runEfbBundling,
  verifyEfbBundleInvertibility,
  type EfbBundle,
  type SecondOrderTreeNode,
  type SplitBinningMode,
  type TreeGrowthStep,
} from '../math/xgbLgbCore';
import { MetricCard } from '../../../shell/ui/MetricCard';
import { SliderControl } from '../../../shell/ui/SliderControl';
import { BarChartSvg, LineChartSvg, type ChartSeries, type VerticalGuide } from '../../../shell/ui/SvgChart';
import { ChallengeCard } from '../../../shell/ui/ChallengeCard';
import { evaluateL06XgbLgbChallenge } from '../math/challenges';

type MainTab = 'growth' | 'goss-efb';
type GrowthPresetId = 'asymmetric' | 'histogram' | 'regularized' | 'depth-capped' | 'custom';
type GossPresetId = 'textbook' | 'longtail' | 'uniform';
type EfbPresetId = 'sparse-pair' | 'mixed-four' | 'dense-letor';

interface GrowthPreset {
  id: Exclude<GrowthPresetId, 'custom'>;
  label: string;
  maxLeaves: number;
  maxDepth: number; // 0 represents -1 (unlimited)
  lambda: number;
  gamma: number;
  binning: SplitBinningMode;
  maxBins: number;
  initialStep?: number;
}

const GROWTH_PRESETS: GrowthPreset[] = [
  {
    id: 'asymmetric',
    label: '非对称深枝对照 (Leaf-wise 钻深)',
    maxLeaves: 8,
    maxDepth: 0,
    lambda: 1,
    gamma: 0.2,
    binning: 'exact',
    maxBins: 16,
  },
  {
    id: 'histogram',
    label: '直方图分桶 + 作差砍半扫描',
    maxLeaves: 8,
    maxDepth: 0,
    lambda: 1,
    gamma: 0.2,
    binning: 'histogram',
    maxBins: 16,
  },
  {
    id: 'depth-capped',
    label: '深度封顶 max_depth=3（仍为 Leaf-wise!）',
    maxLeaves: 8,
    maxDepth: 3,
    lambda: 1,
    gamma: 0.2,
    binning: 'exact',
    maxBins: 16,
    initialStep: 4,
  },
  {
    id: 'regularized',
    label: '高正则刹车 (λ=15, γ=35 拦截弱分裂)',
    maxLeaves: 8,
    maxDepth: 0,
    lambda: 15,
    gamma: 35,
    binning: 'exact',
    maxBins: 16,
  },
];

// Deterministic GOSS datasets
function buildGossDataset(preset: GossPresetId): {
  x: number[];
  g: number[];
  threshold: number;
  defaultA: number;
  defaultB: number;
  explicitB?: number[];
  description: string;
} {
  if (preset === 'textbook') {
    return {
      x: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
      g: [-5.0, -0.5, -0.5, -0.5, -0.5, 0.5, 0.5, 0.5, 0.5, 5.0],
      threshold: 5,
      defaultA: 0.2,
      defaultB: 0.4,
      explicitB: [1, 2, 5, 6],
      description:
        '教科书精确校验例（n=10，阈值 d=5）：A 保留 2 个大梯度 [-5, +5]；Aᶜ 含左 4 个 -0.5、右 4 个 +0.5。均衡抽样下重加权 GOSS 精确复原 1.9600，忘记乘 (1-a)/b 则塌陷到 1.4400！',
    };
  }
  if (preset === 'longtail') {
    const n = 80;
    const x: number[] = [];
    const g: number[] = [];
    for (let i = 0; i < n; i++) {
      const xi = i + 1;
      x.push(xi);
      const side = xi <= 40 ? -1 : 1;
      // Top 15% carry steep large gradients; the remaining 85% are well-fitted small gradients
      const isLarge = i < 6 || i >= n - 6;
      const mag = isLarge ? 6.5 + (i % 3) * 0.8 : 0.28 + ((i * 7) % 5) * 0.05;
      g.push(side * mag);
    }
    return {
      x,
      g,
      threshold: 40,
      defaultA: 0.15,
      defaultB: 0.2,
      description:
        '大样本长尾梯度场景（n=80）：仅 15% 难拟合样本承载大梯度（|g|≈7），其余 85% 已接近拟合（|g|≈0.3）。GOSS 仅扫描 35% 样本即可贴近全量精确增益。',
    };
  }
  // Uniform gradient counterexample (Theorem 3.2 boundary: alpha_a ~ 1)
  const n = 40;
  const x: number[] = [];
  const g: number[] = [];
  for (let i = 0; i < n; i++) {
    const xi = i + 1;
    x.push(xi);
    const side = xi <= 20 ? -1 : 1;
    const mag = 1.0 + ((i * 11) % 7) * 0.03; // almost uniform |g| in [1.0, 1.18]
    g.push(side * mag);
  }
  return {
    x,
    g,
    threshold: 20,
    defaultA: 0.2,
    defaultB: 0.2,
    description:
      'Theorem 3.2 失效边界反例（n=40，均匀无长尾梯度）：所有样本 |g| 几乎相等（α_a ≈ 1.18），大梯度集 A 并无信息优势，GOSS 的估计波动反而显著放大！',
  };
}

// Deterministic EFB datasets
const EFB_PRESETS: Record<
  EfbPresetId,
  {
    label: string;
    featureNames: string[];
    binCounts: number[];
    matrix: number[][];
    defaultK: number;
    note: string;
  }
> = {
  'sparse-pair': {
    label: '稀疏互斥双特征 (A[0..9] + B[0..19] → 2合1)',
    featureNames: ['特征 A (0..9)', '特征 B (0..19)'],
    binCounts: [10, 20],
    matrix: [
      [0, 0],
      [3, 0],
      [9, 0],
      [0, 1],
      [0, 12],
      [0, 19],
      [7, 0],
      [0, 5],
    ],
    defaultK: 0,
    note: '两列从不同时非零（0 冲突）：给 B 的非零桶加上偏置 +10，完美无损压进 1 列 [0, 30)，可 100% 精确反解！',
  },
  'mixed-four': {
    label: '混合 4 特征 (3 One-Hot + 1 稠密 → 4合2)',
    featureNames: ['渠道_搜索', '渠道_推荐', '渠道_广告', '日活时长(稠密)'],
    binCounts: [4, 4, 4, 4],
    matrix: [
      [1, 0, 0, 2],
      [0, 2, 0, 1],
      [0, 0, 3, 2],
      [2, 0, 0, 1],
      [0, 1, 0, 3],
      [0, 0, 1, 2],
    ],
    defaultK: 0,
    note: '前 3 个稀疏互斥特征被贪心算法无损打成 1 个 Bundle，稠密特征因与前 3 列每行冲突被独立保留，4 列安全压成 2 列！',
  },
  'dense-letor': {
    label: '反例：稠密金融因子矩阵 (LETOR 现实：无法打包!)',
    featureNames: ['动量_20d', '波动率_20d', '换手率', '估值PE'],
    binCounts: [5, 5, 5, 5],
    matrix: [
      [2, 3, 1, 4],
      [4, 2, 3, 1],
      [1, 4, 2, 3],
      [3, 1, 4, 2],
      [2, 2, 3, 4],
      [4, 3, 1, 2],
    ],
    defaultK: 0,
    note: '稠密表格每行几乎全非零！K=0 时 4 列只能分成 4 束（压缩比 1.00x，对应论文 LETOR 仅 1.07x 提速）；若强行调大容忍冲突 K，合并将直接覆写原始值造成不可逆失真！',
  },
};

const FEAT_COLORS = ['var(--accent-primary)', 'var(--accent-positive)', 'var(--accent-warning)', 'var(--accent-purple)'];

interface PositionedNode {
  node: SecondOrderTreeNode;
  x: number;
  y: number;
}

/**
 * Compute clean non-overlapping SVG coordinates for a binary tree snapshot.
 * Terminal leaves are spaced evenly along X in left-to-right DFS order,
 * and every internal node sits centered over its left and right subtrees.
 */
function layoutBinaryTree(
  nodes: readonly SecondOrderTreeNode[],
  width: number,
  height: number,
  maxDepthForScale: number,
): PositionedNode[] {
  if (nodes.length === 0) return [];

  const padX = 36;
  const padTop = 30;
  const padBottom = 30;
  const plotW = width - padX * 2;
  const plotH = height - padTop - padBottom;

  const leafOrder: number[] = [];
  const collectLeaves = (id: number) => {
    const nd = nodes[id];
    if (!nd) return;
    if (nd.isLeaf || nd.leftChildId === null || nd.rightChildId === null) {
      leafOrder.push(id);
      return;
    }
    collectLeaves(nd.leftChildId);
    collectLeaves(nd.rightChildId);
  };
  collectLeaves(0);

  const xMap = new Map<number, number>();
  const leafCount = Math.max(1, leafOrder.length);
  leafOrder.forEach((id, idx) => {
    const frac = leafCount === 1 ? 0.5 : idx / (leafCount - 1);
    xMap.set(id, padX + frac * plotW);
  });

  const assignX = (id: number): number => {
    if (xMap.has(id)) return xMap.get(id)!;
    const nd = nodes[id];
    if (!nd || nd.leftChildId === null || nd.rightChildId === null) {
      xMap.set(id, width / 2);
      return width / 2;
    }
    const lx = assignX(nd.leftChildId);
    const rx = assignX(nd.rightChildId);
    const cx = 0.5 * (lx + rx);
    xMap.set(id, cx);
    return cx;
  };
  assignX(0);

  const depthSpan = Math.max(1, maxDepthForScale);
  return nodes.map((nd) => ({
    node: nd,
    x: xMap.get(nd.id) ?? width / 2,
    y: padTop + (nd.depth / depthSpan) * plotH,
  }));
}

function TreeDiagramSvg({
  title,
  accentColor,
  stepData,
  maxDepthScale,
}: {
  title: string;
  accentColor: string;
  stepData: TreeGrowthStep;
  maxDepthScale: number;
}) {
  const width = 360;
  const height = 258;
  const positioned = useMemo(
    () => layoutBinaryTree(stepData.nodes, width, height, maxDepthScale),
    [stepData.nodes, maxDepthScale],
  );
  const byId = useMemo(() => {
    const map = new Map<number, PositionedNode>();
    for (const p of positioned) map.set(p.node.id, p);
    return map;
  }, [positioned]);

  const chosenParentId = stepData.chosenNodeId;
  const chosenParent = chosenParentId !== null ? stepData.nodes[chosenParentId] : null;
  const newLeftId = chosenParent?.leftChildId ?? null;
  const newRightId = chosenParent?.rightChildId ?? null;

  const depthSpan = Math.max(1, maxDepthScale);
  const padTop = 30;
  const plotH = height - 60;

  return (
    <div className="chart-frame" style={{ padding: '0.65rem 0.7rem' }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '0.5rem',
          marginBottom: '0.35rem',
          flexWrap: 'wrap',
        }}
      >
        <span style={{ fontWeight: 700, fontSize: '0.84rem', color: accentColor }}>{title}</span>
        <span
          className="mono"
          style={{ fontSize: '0.73rem', color: 'var(--ink-muted)' }}
        >
          叶数 {stepData.leafCount} · 最大深度 d={stepData.maxObservedDepth}
        </span>
      </div>
      <svg
        className="chart-svg"
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label={`${title} 树结构图`}
      >
        {/* Depth horizontal guide lines */}
        {Array.from({ length: maxDepthScale + 1 }, (_, d) => {
          const y = padTop + (d / depthSpan) * plotH;
          return (
            <g key={d}>
              <line
                x1={22}
                y1={y}
                x2={width - 8}
                y2={y}
                stroke="var(--chart-grid)"
                strokeWidth={0.9}
                strokeDasharray="3 3"
              />
              <text
                x={4}
                y={y + 3}
                fontSize={8.5}
                fill="var(--ink-faint)"
                fontFamily="var(--font-mono)"
              >
                d{d}
              </text>
            </g>
          );
        })}

        {/* Edges */}
        {positioned.map(({ node, x, y }) => {
          if (node.parentId === null) return null;
          const parent = byId.get(node.parentId);
          if (!parent) return null;
          const isNewEdge = node.id === newLeftId || node.id === newRightId;
          return (
            <line
              key={`edge-${node.id}`}
              x1={parent.x}
              y1={parent.y}
              x2={x}
              y2={y}
              stroke={isNewEdge ? accentColor : 'var(--chart-axis)'}
              strokeWidth={isNewEdge ? 2.2 : 1.3}
            />
          );
        })}

        {/* Nodes */}
        {positioned.map(({ node, x, y }) => {
          const isChosen = node.id === chosenParentId;
          const isNewChild = node.id === newLeftId || node.id === newRightId;

          if (!node.isLeaf) {
            const boxW = 62;
            const boxH = 24;
            return (
              <g key={`nd-${node.id}`}>
                <rect
                  x={x - boxW / 2}
                  y={y - boxH / 2}
                  width={boxW}
                  height={boxH}
                  rx={6}
                  fill={isChosen ? 'var(--accent-primary-soft)' : 'var(--bg-surface)'}
                  stroke={isChosen ? accentColor : 'var(--border-strong)'}
                  strokeWidth={isChosen ? 2 : 1.2}
                />
                <text
                  x={x}
                  y={y - 1}
                  textAnchor="middle"
                  fontSize={8.5}
                  fontWeight={700}
                  fill={isChosen ? accentColor : 'var(--chart-label-strong)'}
                  fontFamily="var(--font-mono)"
                >
                  {`x${node.splitFeature ?? 0}≤${(node.splitThreshold ?? 0).toFixed(1)}`}
                </text>
                <text
                  x={x}
                  y={y + 9}
                  textAnchor="middle"
                  fontSize={7.5}
                  fill="var(--chart-label)"
                  fontFamily="var(--font-mono)"
                >
                  {`+${(node.splitGain ?? 0).toFixed(0)}`}
                </text>
              </g>
            );
          }

          // Terminal leaf pill
          const wColor = node.weight >= 0 ? 'var(--accent-positive)' : 'var(--accent-danger)';
          return (
            <g key={`nd-${node.id}`}>
              <circle
                cx={x}
                cy={y}
                r={isNewChild ? 15 : 13}
                fill={isNewChild ? 'var(--accent-warning-soft)' : 'var(--chart-surface)'}
                stroke={isNewChild ? 'var(--accent-warning)' : wColor}
                strokeWidth={isNewChild ? 2.2 : 1.5}
              />
              <text
                x={x}
                y={y - 1}
                textAnchor="middle"
                fontSize={8}
                fontWeight={700}
                fill={wColor}
                fontFamily="var(--font-mono)"
              >
                {node.weight >= 0 ? `+${node.weight.toFixed(0)}` : node.weight.toFixed(0)}
              </text>
              <text
                x={x}
                y={y + 8.5}
                textAnchor="middle"
                fontSize={7}
                fill="var(--chart-label)"
                fontFamily="var(--font-mono)"
              >
                n={node.sampleCount}
              </text>
            </g>
          );
        })}
      </svg>
      <div
        className="mono"
        style={{
          marginTop: '0.3rem',
          fontSize: '0.73rem',
          color: 'var(--ink-secondary)',
          display: 'flex',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '0.4rem',
        }}
      >
        <span>总二阶目标 Obj: {stepData.totalObj.toFixed(1)}</span>
        <span>
          本步增益:{' '}
          {stepData.step === 0 ? '— (根节点)' : `+${stepData.chosenGain.toFixed(1)}`}
        </span>
      </div>
    </div>
  );
}

export function Sim06XgbLgbCore() {
  const [activeTab, setActiveTab] = useState<MainTab>('growth');

  // --- Tab 1: Level-wise vs Leaf-wise + Histogram Subtraction ---
  const [growthPreset, setGrowthPreset] = useState<GrowthPresetId>('asymmetric');
  const [maxLeaves, setMaxLeaves] = useState(8);
  const [maxDepthSlider, setMaxDepthSlider] = useState(0); // 0 => -1 (unlimited)
  const [lambda, setLambda] = useState(1);
  const [gamma, setGamma] = useState(0.2);
  const [binning, setBinning] = useState<SplitBinningMode>('exact');
  const [maxBins, setMaxBins] = useState(16);
  const [seed, setSeed] = useState(42);
  const [stepIdx, setStepIdx] = useState(7);

  // --- Tab 2A: GOSS ---
  const [gossPreset, setGossPreset] = useState<GossPresetId>('textbook');
  const [topRate, setTopRate] = useState(0.2);
  const [otherRate, setOtherRate] = useState(0.4);
  const [useBalancedTextbook, setUseBalancedTextbook] = useState(true);
  const [gossSeed, setGossSeed] = useState(17);

  // --- Tab 2B: EFB ---
  const [efbPreset, setEfbPreset] = useState<EfbPresetId>('sparse-pair');
  const [maxConflictK, setMaxConflictK] = useState(0);
  const [inspectRow, setInspectRow] = useState(5);

  const applyGrowthPreset = (p: GrowthPreset) => {
    setGrowthPreset(p.id);
    setMaxLeaves(p.maxLeaves);
    setMaxDepthSlider(p.maxDepth);
    setLambda(p.lambda);
    setGamma(p.gamma);
    setBinning(p.binning);
    setMaxBins(p.maxBins);
    setStepIdx(p.initialStep ?? p.maxLeaves - 1);
  };

  const applyGossPreset = (id: GossPresetId) => {
    setGossPreset(id);
    const ds = buildGossDataset(id);
    setTopRate(ds.defaultA);
    setOtherRate(ds.defaultB);
    setUseBalancedTextbook(id === 'textbook');
  };

  const applyEfbPreset = (id: EfbPresetId) => {
    setEfbPreset(id);
    setMaxConflictK(EFB_PRESETS[id].defaultK);
    setInspectRow(Math.min(2, EFB_PRESETS[id].matrix.length - 1));
  };

  // Build real Level-wise & Leaf-wise trees on the exact same dataset
  const growthData = useMemo(() => generateGrowthComparisonDataset(160, seed), [seed]);
  const effectiveMaxDepth = maxDepthSlider === 0 ? -1 : maxDepthSlider;

  const { levelTree, leafTree } = useMemo(() => {
    const opts = {
      binning,
      maxLeaves,
      maxDepth: effectiveMaxDepth,
      lambda,
      gamma,
      maxBins,
      minDataInLeaf: 2,
    };
    return {
      levelTree: buildSecondOrderL2Tree(growthData.X, growthData.y, {
        ...opts,
        growth: 'level-wise',
      }),
      leafTree: buildSecondOrderL2Tree(growthData.X, growthData.y, {
        ...opts,
        growth: 'leaf-wise',
      }),
    };
  }, [growthData, binning, maxLeaves, effectiveMaxDepth, lambda, gamma, maxBins]);

  const maxStepAvailable = Math.max(levelTree.steps.length - 1, leafTree.steps.length - 1);
  const clampedStep = Math.min(stepIdx, maxStepAvailable);
  const levelStep = levelTree.steps[Math.min(clampedStep, levelTree.steps.length - 1)];
  const leafStep = leafTree.steps[Math.min(clampedStep, leafTree.steps.length - 1)];
  const maxDepthScale = Math.max(
    2,
    levelTree.maxObservedDepth,
    leafTree.maxObservedDepth,
  );

  // Objective drop curves across steps
  const objCurveSeries: ChartSeries[] = useMemo(() => {
    const len = Math.max(levelTree.steps.length, leafTree.steps.length);
    const levelVals = Array.from({ length: len }, (_, i) => {
      const s = levelTree.steps[Math.min(i, levelTree.steps.length - 1)];
      return s.totalObj;
    });
    const leafVals = Array.from({ length: len }, (_, i) => {
      const s = leafTree.steps[Math.min(i, leafTree.steps.length - 1)];
      return s.totalObj;
    });
    return [
      {
        id: 'level-obj',
        label: 'Level-wise（按层平衡）',
        color: 'var(--accent-positive)',
        values: levelVals,
        strokeWidth: 2.4,
        dashed: true,
      },
      {
        id: 'leaf-obj',
        label: 'Leaf-wise（最大增益优先）',
        color: 'var(--accent-primary)',
        values: leafVals,
        strokeWidth: 2.8,
      },
    ];
  }, [levelTree, leafTree]);

  const objVerticalGuides: VerticalGuide[] = useMemo(
    () => [{ xIndex: clampedStep, label: `当前第 ${clampedStep} 步`, color: 'var(--accent-warning)' }],
    [clampedStep],
  );

  // Real Histogram Subtraction demonstration on feature x0 at the root split
  const histSubtractionDemo = useMemo(() => {
    const x0 = growthData.X.map((row) => row[0]);
    const yMean = growthData.y.reduce((s, v) => s + v, 0) / growthData.y.length;
    const g = growthData.y.map((yi) => yMean - yi);
    const h = new Array<number>(growthData.y.length).fill(1);
    const bins = quantizeFeature(x0, Math.min(maxBins, 12));
    const allIdx = Array.from({ length: x0.length }, (_, i) => i);
    const parentHist = buildHistogram(bins.binIds, g, h, allIdx, bins.numBins, bins.edges);

    // Split asymmetrically around x0 <= 7.0 so one child is clearly smaller
    const splitVal = 7.0;
    const leftIdx = allIdx.filter((i) => x0[i] <= splitVal);
    const rightIdx = allIdx.filter((i) => x0[i] > splitVal);
    const sub = deriveChildHistogramsBySubtraction(
      parentHist,
      bins.binIds,
      g,
      h,
      leftIdx,
      rightIdx,
      bins.edges,
    );
    return { parentHist, sub, splitVal };
  }, [growthData, maxBins]);

  // XGBoost classic hand-checked 2nd-order gain readout tied to current lambda & gamma
  const newtonDemo = useMemo(() => {
    const GL = -3;
    const HL = 2;
    const GR = 3;
    const HR = 2;
    return {
      wL: computeLeafWeight(GL, HL, lambda),
      wR: computeLeafWeight(GR, HR, lambda),
      gain: computeSplitGain(GL, HL, GR, HR, lambda, gamma),
    };
  }, [lambda, gamma]);

  // --- Tab 2A: GOSS calculations ---
  const gossDataset = useMemo(() => buildGossDataset(gossPreset), [gossPreset]);
  const safeOtherRate = Math.max(0.05, Math.min(otherRate, Number((0.95 - topRate).toFixed(2))));

  const gossResult = useMemo(() => {
    const useExplicit =
      gossPreset === 'textbook' &&
      useBalancedTextbook &&
      Math.abs(topRate - 0.2) < 1e-6 &&
      Math.abs(safeOtherRate - 0.4) < 1e-6;
    return computeGossVarianceGain(gossDataset.x, gossDataset.g, gossDataset.threshold, {
      topRate,
      otherRate: safeOtherRate,
      seed: gossSeed,
      explicitBIndices: useExplicit ? gossDataset.explicitB : undefined,
    });
  }, [gossDataset, gossPreset, topRate, safeOtherRate, gossSeed, useBalancedTextbook]);

  const gossBarItems = useMemo(
    () => [
      {
        label: '全量精确增益',
        subLabel: 'Exact V_j(d)',
        value: gossResult.exactGain,
        color: 'var(--accent-positive)',
      },
      {
        label: 'GOSS 无偏重加权',
        subLabel: `小梯度 ×${gossResult.fact.toFixed(2)}`,
        value: gossResult.gossGain,
        color: 'var(--accent-primary)',
      },
      {
        label: '忘记重加权陷阱',
        subLabel: '乘数 = 1.00 (有偏!)',
        value: gossResult.unweightedGossGain,
        color: 'var(--accent-danger)',
      },
    ],
    [gossResult],
  );

  // --- Tab 2B: EFB calculations ---
  const currentEfbSpec = EFB_PRESETS[efbPreset];
  const efbResult = useMemo(
    () => runEfbBundling(currentEfbSpec.matrix, currentEfbSpec.binCounts, maxConflictK),
    [currentEfbSpec, maxConflictK],
  );
  const clampedInspectRow = Math.min(inspectRow, currentEfbSpec.matrix.length - 1);

  const scanSavingPct =
    leafStep.naiveSampleScans > 0
      ? ((leafStep.naiveSampleScans - leafStep.histogramSampleScans) / leafStep.naiveSampleScans) *
        100
      : 0;

  return (
    <section className="sim-card" aria-label="XGBoost 与 LightGBM 核心算法实验室">
      <div className="sim-header">
        <div className="sim-title-group">
          <span className="sim-eyebrow">INTERACTIVE LAB 06 · XGBOOST 2ND-ORDER &amp; LIGHTGBM ENGINE</span>
          <h3 className="sim-title">
            {activeTab === 'growth'
              ? 'Level-wise vs Leaf-wise 同步生长剧场 + 直方图作差引擎'
              : 'GOSS 无偏重加权 & EFB 互斥特征捆绑检验台'}
          </h3>
        </div>
        <div className="pill-group" role="tablist" aria-label="模块 6 实验室分页">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'growth'}
            className={`pill-btn ${activeTab === 'growth' ? 'active' : ''}`}
            onClick={() => setActiveTab('growth')}
          >
            <GitBranch size={14} style={{ verticalAlign: '-2px', marginRight: 5 }} />
            1. 树生长剧场 &amp; 直方图作差
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'goss-efb'}
            className={`pill-btn ${activeTab === 'goss-efb' ? 'active' : ''}`}
            onClick={() => setActiveTab('goss-efb')}
          >
            <Package size={14} style={{ verticalAlign: '-2px', marginRight: 5 }} />
            2. GOSS 重加权 &amp; EFB 捆绑
          </button>
        </div>
      </div>

      <div className="sim-body">
        {activeTab === 'growth' ? (
          <>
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
              先点「非对称深枝对照 (Leaf-wise 钻深)」，把「同步分裂步进（第 k 次分裂）」拉回 0 再逐步拖到 7——亲眼看相同叶数预算下，右图
              <strong> Leaf-wise</strong> 如何一头扎进右半区高收益角落（深度迅速飙到 d4–d5）把目标函数压得更低，而左图
              <strong> Level-wise</strong> 却被迫把预算花在左侧低收益对称分裂上！再点「直方图分桶 + 作差砍半扫描」看作差省了多少扫描。
            </div>

            {/* Presets + Binning toggle + Reseed */}
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '0.6rem',
              }}
            >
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
                <div className="pill-group" role="group" aria-label="树生长预设剧本">
                  {GROWTH_PRESETS.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      className={`pill-btn ${growthPreset === p.id ? 'active' : ''}`}
                      onClick={() => applyGrowthPreset(p)}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', alignItems: 'center' }}>
                <button
                  type="button"
                  className={`toggle-chip ${binning === 'histogram' ? 'positive-on' : ''}`}
                  onClick={() => {
                    setBinning((b) => (b === 'exact' ? 'histogram' : 'exact'));
                    setGrowthPreset('custom');
                  }}
                >
                  <Layers size={14} />
                  <span>{binning === 'histogram' ? '分桶模式：直方图 + 作差' : '分桶模式：精确预排序'}</span>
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

            {/* Step Playback Bar */}
            <div
              style={{
                background: 'var(--bg-subtle)',
                border: '1px solid var(--border-subtle)',
                borderRadius: 'var(--radius-md)',
                padding: '0.8rem 1rem',
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                gap: '0.75rem',
              }}
            >
              <div style={{ display: 'flex', gap: '0.35rem', alignItems: 'center' }}>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setStepIdx(0)}
                  disabled={clampedStep <= 0}
                  aria-label="回到根节点第 0 步"
                >
                  <SkipBack size={14} />
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setStepIdx((s) => Math.max(0, s - 1))}
                  disabled={clampedStep <= 0}
                  aria-label="上一步分裂"
                >
                  <ChevronLeft size={14} />
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setStepIdx((s) => Math.min(maxStepAvailable, s + 1))}
                  disabled={clampedStep >= maxStepAvailable}
                  aria-label="下一步分裂"
                >
                  <ChevronRight size={14} />
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setStepIdx(maxStepAvailable)}
                  disabled={clampedStep >= maxStepAvailable}
                  aria-label="跳至最终步"
                >
                  <SkipForward size={14} />
                </button>
              </div>
              <div style={{ flex: '1 1 220px' }}>
                <SliderControl
                  id="sim06-step"
                  label="同步分裂步进（第 k 次分裂）"
                  value={clampedStep}
                  min={0}
                  max={Math.max(1, maxStepAvailable)}
                  step={1}
                  formatValue={(v) => `第 ${v} / ${maxStepAvailable} 次分裂`}
                  onChange={setStepIdx}
                />
              </div>
            </div>

            {/* Hyperparameter Sliders */}
            <div className="sim-controls-grid">
              <SliderControl
                id="sim06-maxleaves"
                label="最大叶数预算 num_leaves"
                value={maxLeaves}
                min={2}
                max={10}
                step={1}
                formatValue={(v) => `${v} 片叶`}
                helpText="两条树共享完全相同的叶数预算"
                onChange={(v) => {
                  setMaxLeaves(v);
                  setStepIdx((prev) => Math.min(prev, v - 1));
                  setGrowthPreset('custom');
                }}
              />
              <SliderControl
                id="sim06-maxdepth"
                label="最大深度限制 max_depth"
                value={maxDepthSlider}
                min={0}
                max={6}
                step={1}
                formatValue={(v) => (v === 0 ? '-1（不限制）' : `≤ ${v} 层`)}
                helpText="限深后右图仍按 Leaf-wise 挑最大增益叶"
                onChange={(v) => {
                  setMaxDepthSlider(v);
                  setGrowthPreset('custom');
                }}
              />
              <SliderControl
                id="sim06-lambda"
                label="L2 叶权正则 λ (reg_lambda / lambda_l2)"
                value={lambda}
                min={0}
                max={25}
                step={0.5}
                formatValue={(v) => v.toFixed(1)}
                helpText="进入分母 w* = −G / (H + λ)，压制小叶爆冲"
                onChange={(v) => {
                  setLambda(v);
                  setGrowthPreset('custom');
                }}
              />
              <SliderControl
                id="sim06-gamma"
                label="分裂门槛 γ (gamma / min_gain_to_split)"
                value={gamma}
                min={0}
                max={50}
                step={0.5}
                formatValue={(v) => v.toFixed(1)}
                helpText="增益 ΔL ≤ γ 直接拒绝分裂（预剪枝）"
                onChange={(v) => {
                  setGamma(v);
                  setGrowthPreset('custom');
                }}
              />
              {binning === 'histogram' && (
                <SliderControl
                  id="sim06-maxbins"
                  label="直方图分桶数 max_bin"
                  value={maxBins}
                  min={4}
                  max={64}
                  step={4}
                  formatValue={(v) => `${v} 桶`}
                  helpText="LightGBM 默认 255 桶（仅占 uint8 1 字节）"
                  onChange={(v) => {
                    setMaxBins(v);
                    setGrowthPreset('custom');
                  }}
                />
              )}
            </div>

            {/* Side-by-side Live SVG Trees */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))',
                gap: '0.9rem',
              }}
            >
              <TreeDiagramSvg
                title="Level-wise（按层对称 · 传统 XGBoost）"
                accentColor="var(--accent-positive)"
                stepData={levelStep}
                maxDepthScale={maxDepthScale}
              />
              <TreeDiagramSvg
                title="Leaf-wise（最大增益优先 · LightGBM）"
                accentColor="var(--accent-primary)"
                stepData={leafStep}
                maxDepthScale={maxDepthScale}
              />
            </div>

            {/* Synchronized Objective Drop Curve */}
            <div className="chart-frame">
              <LineChartSvg
                series={objCurveSeries}
                verticalGuides={objVerticalGuides}
                height={220}
                yFormat={(v) => v.toFixed(0)}
                xLabels={(idx) => `第${idx}步`}
                ariaLabel="Level-wise 与 Leaf-wise 逐分裂步总二阶目标函数下降对比曲线"
              />
              <div className="chart-legend">
                <span className="legend-item">
                  <span className="legend-swatch" style={{ background: 'var(--accent-positive)' }} />
                  Level-wise 目标函数 Obj（当前 {levelStep.totalObj.toFixed(1)}）
                </span>
                <span className="legend-item">
                  <span className="legend-swatch" style={{ background: 'var(--accent-primary)' }} />
                  Leaf-wise 目标函数 Obj（当前 {leafStep.totalObj.toFixed(1)}，越低越好）
                </span>
              </div>
            </div>

            {/* Histogram Subtraction Strip (active in histogram mode) */}
            {binning === 'histogram' && (
              <div
                style={{
                  background: 'var(--accent-positive-soft)',
                  border: '1px solid var(--accent-positive-border)',
                  borderRadius: 'var(--radius-md)',
                  padding: '0.95rem 1.05rem',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '0.5rem',
                    marginBottom: '0.6rem',
                  }}
                >
                  <strong style={{ color: 'var(--accent-positive)', fontSize: '0.88rem' }}>
                    直方图作差加速透视：H_大儿子 = H_父节点 − H_小儿子（无需扫描大儿子！）
                  </strong>
                  <span className="mono" style={{ fontSize: '0.76rem', color: 'var(--ink-secondary)' }}>
                    切分 x₀ ≤ {histSubtractionDemo.splitVal.toFixed(1)}：只扫 {histSubtractionDemo.sub.samplesScanned} 条小儿子，省掉{' '}
                    {histSubtractionDemo.sub.samplesSaved} 条大儿子（单步提速 {histSubtractionDemo.sub.speedupRatio.toFixed(2)}x）
                  </span>
                </div>
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 190px), 1fr))',
                    gap: '0.65rem',
                  }}
                >
                  {[
                    {
                      label: `父节点直方图 (${histSubtractionDemo.sub.totalParentSamples} 条)`,
                      bins: histSubtractionDemo.parentHist,
                      color: 'var(--ink-secondary)',
                    },
                    {
                      label: `直接扫描小儿子 (${histSubtractionDemo.sub.samplesScanned} 条)`,
                      bins:
                        histSubtractionDemo.sub.smallSide === 'left'
                          ? histSubtractionDemo.sub.leftHist
                          : histSubtractionDemo.sub.rightHist,
                      color: 'var(--accent-warning)',
                    },
                    {
                      label: `作差秒得大儿子 (${histSubtractionDemo.sub.samplesSaved} 条，0 次扫描!)`,
                      bins:
                        histSubtractionDemo.sub.smallSide === 'left'
                          ? histSubtractionDemo.sub.rightHist
                          : histSubtractionDemo.sub.leftHist,
                      color: 'var(--accent-positive)',
                    },
                  ].map((panel) => {
                    const maxCnt = Math.max(1, ...histSubtractionDemo.parentHist.map((b) => b.count));
                    return (
                      <div
                        key={panel.label}
                        style={{
                          background: 'var(--bg-surface)',
                          border: '1px solid var(--border-subtle)',
                          borderRadius: 'var(--radius-sm)',
                          padding: '0.55rem 0.65rem',
                        }}
                      >
                        <div
                          style={{
                            fontSize: '0.74rem',
                            fontWeight: 600,
                            color: panel.color,
                            marginBottom: '0.35rem',
                          }}
                        >
                          {panel.label}
                        </div>
                        <svg viewBox="0 0 220 56" style={{ width: '100%', height: 'auto', display: 'block' }}>
                          {panel.bins.map((b, i) => {
                            const slotW = 210 / Math.max(1, panel.bins.length);
                            const barH = (b.count / maxCnt) * 40;
                            return (
                              <g key={b.binIndex}>
                                <rect
                                  x={5 + i * slotW + 1}
                                  y={44 - barH}
                                  width={Math.max(4, slotW - 2)}
                                  height={Math.max(1.5, barH)}
                                  rx={2}
                                  fill={panel.color}
                                  opacity={b.count > 0 ? 0.85 : 0.15}
                                />
                                <text
                                  x={5 + i * slotW + slotW / 2}
                                  y={54}
                                  textAnchor="middle"
                                  fontSize={7.5}
                                  fill="var(--chart-label)"
                                  fontFamily="var(--font-mono)"
                                >
                                  {b.count}
                                </text>
                              </g>
                            );
                          })}
                        </svg>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Live Metrics */}
            <div className="sim-metrics-grid">
              <MetricCard
                label="Leaf-wise vs Level-wise 目标差"
                value={`${(leafStep.totalObj - levelStep.totalObj).toFixed(1)}`}
                hint={
                  leafStep.totalObj < levelStep.totalObj - 1e-6
                    ? '负值 = 同叶数下 Leaf-wise 训练损失更低'
                    : '当前步数两者目标持平'
                }
                tone={leafStep.totalObj < levelStep.totalObj - 1e-6 ? 'positive' : 'neutral'}
              />
              <MetricCard
                label="最大深度对比 (Leaf / Level)"
                value={`d=${leafStep.maxObservedDepth} / d=${levelStep.maxObservedDepth}`}
                hint={
                  leafStep.maxObservedDepth > levelStep.maxObservedDepth
                    ? 'Leaf-wise 已长出非对称深枝！'
                    : '深度暂未拉开差距'
                }
                tone={leafStep.maxObservedDepth > levelStep.maxObservedDepth + 1 ? 'warning' : 'neutral'}
              />
              <MetricCard
                label="累计扫描次数 (含作差优化)"
                value={
                  binning === 'histogram'
                    ? `${leafStep.histogramSampleScans.toLocaleString()} 次`
                    : `${leafStep.naiveSampleScans.toLocaleString()} 次`
                }
                hint={
                  binning === 'histogram'
                    ? `相比朴素扫描 (${leafStep.naiveSampleScans.toLocaleString()}) 节省 ${scanSavingPct.toFixed(1)}%`
                    : '切换「直方图模式」体验作差砍半扫描'
                }
                tone={binning === 'histogram' ? 'positive' : 'neutral'}
              />
              <MetricCard
                label="牛顿公式实时试算 (G=±3, H=2)"
                value={`w* = ±${Math.abs(newtonDemo.wL).toFixed(2)}`}
                hint={`当前 λ=${lambda.toFixed(1)}, γ=${gamma.toFixed(1)} ⇒ Gain = ${newtonDemo.gain.toFixed(2)}`}
                tone={newtonDemo.gain > 0 ? 'positive' : 'danger'}
              />
            </div>

            <div className="sim-insight">
              <strong>实时直觉解读：</strong>
              在第 {clampedStep} 步分裂（两者均为 {leafStep.leafCount} 片叶 / {levelStep.leafCount} 片叶）时，
              <strong>Leaf-wise</strong> 总目标函数为 <code>{leafStep.totalObj.toFixed(1)}</code>（深度{' '}
              <code>d={leafStep.maxObservedDepth}</code>），<strong>Level-wise</strong> 为{' '}
              <code>{levelStep.totalObj.toFixed(1)}</code>（深度 <code>d={levelStep.maxObservedDepth}</code>）。
              {effectiveMaxDepth > 0
                ? ` 注意你已开启 max_depth=${effectiveMaxDepth}：Leaf-wise 被硬拦在深度 ${effectiveMaxDepth} 以内，但它依然按“全局最大增益优先”挑叶子，并未变成 Level-wise！`
                : leafStep.maxObservedDepth > levelStep.maxObservedDepth
                  ? ' Leaf-wise 把分裂名额全部砸进高误差的右半区深枝，训练误差降得极快——但如果在低信噪比小样本里，这根“针状深枝”正是过拟合核爆的源头（下一课立刻解剖）！'
                  : ' 试着把「第 k 次分裂」往右拖，或在预设里点「非对称深枝对照」看两棵树如何分道扬镳。'}
            </div>
          </>
        ) : (
          <>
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
              ① 在检验台 A 先核对蓝柱 <code>1.96</code>（无偏重加权）vs 红柱 <code>1.44</code>（忘记乘倍率塌陷），再点「反例：均匀无长尾梯度」看误差放大；
              ② 下滑到检验台 B，先点击表格任意行验证「稀疏互斥双特征」100% 无损反解，再切到「反例：稠密金融因子矩阵」把最大允许冲突数 <code>K</code> 拉大触发红字覆盖警报！
            </div>

            {/* TAB 2A: GOSS Lab */}
            <div
              style={{
                border: '1px solid var(--border-subtle)',
                borderRadius: 'var(--radius-md)',
                padding: '1rem 1.1rem',
                background: 'var(--bg-page)',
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
                  <Cpu size={16} color="var(--accent-primary)" />
                  <strong style={{ fontSize: '0.95rem', color: 'var(--ink-primary)' }}>
                    检验台 A：GOSS 单边采样与 (1−a)/b 无偏重加权
                  </strong>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                  {gossPreset === 'textbook' && (
                    <button
                      type="button"
                      className={`toggle-chip ${useBalancedTextbook ? 'positive-on' : ''}`}
                      onClick={() => setUseBalancedTextbook((v) => !v)}
                    >
                      <SlidersHorizontal size={13} />
                      <span>{useBalancedTextbook ? '均衡抽样校验 (精确 1.96)' : '随机抽样模式'}</span>
                    </button>
                  )}
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => {
                      setUseBalancedTextbook(false);
                      setGossSeed((s) => s + 1);
                    }}
                  >
                    <RefreshCw size={13} />
                    <span>重抽小梯度 B (#{gossSeed})</span>
                  </button>
                </div>
              </div>

              <div className="pill-group" role="group" aria-label="GOSS 实验场景">
                <button
                  type="button"
                  className={`pill-btn ${gossPreset === 'textbook' ? 'active' : ''}`}
                  onClick={() => applyGossPreset('textbook')}
                >
                  教科书精确算例 (1.96 vs 1.44)
                </button>
                <button
                  type="button"
                  className={`pill-btn ${gossPreset === 'longtail' ? 'active' : ''}`}
                  onClick={() => applyGossPreset('longtail')}
                >
                  大样本长尾梯度 (GOSS 主场)
                </button>
                <button
                  type="button"
                  className={`pill-btn ${gossPreset === 'uniform' ? 'active' : ''}`}
                  onClick={() => applyGossPreset('uniform')}
                >
                  反例：均匀无长尾梯度 (Thm 3.2 边界)
                </button>
              </div>

              <p style={{ margin: 0, fontSize: '0.83rem', color: 'var(--ink-secondary)' }}>
                {gossDataset.description}
              </p>

              <div className="sim-controls-grid">
                <SliderControl
                  id="sim06-goss-a"
                  label="大梯度保留比例 a (top_rate)"
                  value={topRate}
                  min={0.1}
                  max={0.5}
                  step={0.05}
                  formatValue={(v) => `${(v * 100).toFixed(0)}% (|A|=${gossResult.topIndices.length})`}
                  helpText="按 |g_i| 降序无损保留最难拟合的样本"
                  onChange={(nextA) => {
                    setTopRate(nextA);
                    if (nextA + otherRate > 0.95) {
                      setOtherRate(Math.max(0.05, Number((0.95 - nextA).toFixed(2))));
                    }
                  }}
                />
                <SliderControl
                  id="sim06-goss-b"
                  label="小梯度抽样比例 b (other_rate)"
                  value={safeOtherRate}
                  min={0.1}
                  max={Math.max(0.1, Number((0.95 - topRate).toFixed(2)))}
                  step={0.05}
                  formatValue={(v) =>
                    `${(v * 100).toFixed(0)}% (|B|=${gossResult.sampledSmallIndices.length})`
                  }
                  helpText={`强制约束 a + b ≤ 1 · 重加权放大因子 (1−a)/b = ${gossResult.fact.toFixed(2)}x`}
                  onChange={setOtherRate}
                />
              </div>

              {/* Visual Sample Gradient Strip + 3-Bar Comparison */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))',
                  gap: '0.9rem',
                  alignItems: 'stretch',
                }}
              >
                {/* Sample strip */}
                <div className="chart-frame" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                  <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--ink-primary)', marginBottom: '0.3rem' }}>
                    样本梯度保留透视图（切分阈值 d = {gossDataset.threshold}）
                  </div>
                  <svg viewBox="0 0 340 155" className="chart-svg" role="img" aria-label="GOSS 样本梯度与采样可视化">
                    {/* Zero baseline */}
                    <line x1={18} y1={82} x2={326} y2={82} stroke="var(--chart-axis)" strokeWidth={1} />
                    {/* Split line */}
                    {(() => {
                      const n = gossDataset.x.length;
                      const splitFrac = gossResult.nLeft / Math.max(1, n);
                      const sx = 20 + splitFrac * 304;
                      return (
                        <g>
                          <line
                            x1={sx}
                            y1={14}
                            x2={sx}
                            y2={140}
                            stroke="var(--accent-purple)"
                            strokeWidth={1.5}
                            strokeDasharray="4 3"
                          />
                          <text
                            x={sx}
                            y={10}
                            textAnchor="middle"
                            fontSize={9}
                            fontWeight={700}
                            fill="var(--accent-purple)"
                            fontFamily="var(--font-mono)"
                          >
                            切分 d={gossDataset.threshold}
                          </text>
                        </g>
                      );
                    })()}
                    {(() => {
                      const topSet = new Set(gossResult.topIndices);
                      const smallSet = new Set(gossResult.sampledSmallIndices);
                      const maxG = Math.max(1, ...gossDataset.g.map((v) => Math.abs(v)));
                      const n = gossDataset.g.length;
                      const slot = 304 / n;
                      return gossDataset.g.map((gi, idx) => {
                        const isTop = topSet.has(idx);
                        const isSmallPicked = smallSet.has(idx);
                        const cx = 20 + idx * slot + slot / 2;
                        const h = (Math.abs(gi) / maxG) * 56;
                        const y = gi >= 0 ? 82 - h : 82;
                        const fill = isTop
                          ? 'var(--accent-primary)'
                          : isSmallPicked
                            ? 'var(--accent-warning)'
                            : 'var(--bg-muted)';
                        return (
                          <rect
                            key={idx}
                            x={cx - Math.max(1.5, slot * 0.36)}
                            y={y}
                            width={Math.max(3, slot * 0.72)}
                            height={Math.max(2, h)}
                            rx={1.5}
                            fill={fill}
                            opacity={isTop || isSmallPicked ? 0.92 : 0.45}
                          />
                        );
                      });
                    })()}
                    <text x={22} y={150} fontSize={8.5} fill="var(--chart-label)" fontFamily="var(--font-sans)">
                      左叶样本 (n_L={gossResult.nLeft})
                    </text>
                    <text x={324} y={150} textAnchor="end" fontSize={8.5} fill="var(--chart-label)" fontFamily="var(--font-sans)">
                      右叶样本 (n_R={gossResult.nRight})
                    </text>
                  </svg>
                  <div className="chart-legend" style={{ marginTop: '0.3rem' }}>
                    <span className="legend-item">
                      <span className="legend-swatch" style={{ background: 'var(--accent-primary)' }} />大梯度全留 A
                    </span>
                    <span className="legend-item">
                      <span className="legend-swatch" style={{ background: 'var(--accent-warning)' }} />小梯度抽中 B (×{gossResult.fact.toFixed(2)})
                    </span>
                    <span className="legend-item">
                      <span className="legend-swatch" style={{ background: 'var(--bg-muted)' }} />未抽中跳过
                    </span>
                  </div>
                </div>

                {/* 3-Bar Gain Comparison */}
                <div className="chart-frame">
                  <BarChartSvg
                    items={gossBarItems}
                    width={360}
                    height={195}
                    yFormat={(v) => v.toFixed(2)}
                    ariaLabel="精确增益 vs GOSS 重加权增益 vs 未重加权陷阱对比柱状图"
                  />
                </div>
              </div>

              <div className="sim-metrics-grid">
                <MetricCard
                  label="精确方差增益 Exact"
                  value={gossResult.exactGain.toFixed(4)}
                  hint={`全量扫描 ${gossResult.nTotal} 条样本`}
                  tone="positive"
                />
                <MetricCard
                  label="GOSS 无偏重加权增益"
                  value={gossResult.gossGain.toFixed(4)}
                  hint={`绝对误差 ${gossResult.absError.toFixed(4)}（仅用 ${((topRate + safeOtherRate) * 100).toFixed(0)}% 样本）`}
                  tone={gossResult.absError < 0.08 * Math.max(1, gossResult.exactGain) ? 'positive' : 'warning'}
                />
                <MetricCard
                  label="忘记乘 (1−a)/b 误差"
                  value={gossResult.unweightedGossGain.toFixed(4)}
                  hint={`严重低估 −${gossResult.unweightedAbsError.toFixed(4)}（分布扭曲!）`}
                  tone="danger"
                />
                <MetricCard
                  label="小梯度放大倍率 (1−a)/b"
                  value={`${gossResult.fact.toFixed(2)}x`}
                  hint="抵消丢弃小梯度样本带来的梯度和萎缩"
                />
              </div>
            </div>

            {/* TAB 2B: EFB Bundling & Offset Decoder */}
            <div
              style={{
                border: '1px solid var(--border-subtle)',
                borderRadius: 'var(--radius-md)',
                padding: '1rem 1.1rem',
                background: 'var(--bg-page)',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.95rem',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                <Package size={16} color="var(--accent-positive)" />
                <strong style={{ fontSize: '0.95rem', color: 'var(--ink-primary)' }}>
                  检验台 B：EFB 互斥特征捆绑（Alg. 3 贪心分束 + Alg. 4 桶偏置解码）
                </strong>
              </div>

              <div className="pill-group" role="group" aria-label="EFB 实验矩阵">
                {(Object.keys(EFB_PRESETS) as EfbPresetId[]).map((id) => (
                  <button
                    key={id}
                    type="button"
                    className={`pill-btn ${efbPreset === id ? 'active' : ''}`}
                    onClick={() => applyEfbPreset(id)}
                  >
                    {EFB_PRESETS[id].label}
                  </button>
                ))}
              </div>

              <p style={{ margin: 0, fontSize: '0.83rem', color: 'var(--ink-secondary)' }}>
                {currentEfbSpec.note}
              </p>

              <div className="sim-controls-grid">
                <SliderControl
                  id="sim06-efb-k"
                  label="每束最大允许冲突数 K (max_conflict_count)"
                  value={maxConflictK}
                  min={0}
                  max={6}
                  step={1}
                  formatValue={(v) => (v === 0 ? 'K = 0（严格无损）' : `K ≤ ${v} 次冲突`)}
                  helpText="K > 0 时允许少量冲突换更高压缩比，但同行多非零会被后者覆盖！"
                  onChange={setMaxConflictK}
                />
                <SliderControl
                  id="sim06-efb-row"
                  label="点击/拖动检验单行偏置解码"
                  value={clampedInspectRow}
                  min={0}
                  max={currentEfbSpec.matrix.length - 1}
                  step={1}
                  formatValue={(v) => `第 ${v + 1} 行样本`}
                  helpText="点击表格任意一行或拖动滑块，实时把合并桶号反解回原特征与原始桶号"
                  onChange={setInspectRow}
                />
              </div>

              {/* Matrix -> Bundles Table */}
              <div className="data-table-wrap" style={{ margin: 0 }}>
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>样本行</th>
                      {currentEfbSpec.featureNames.map((fn, idx) => (
                        <th key={fn} className="num" style={{ color: FEAT_COLORS[idx % FEAT_COLORS.length] }}>
                          {fn}
                        </th>
                      ))}
                      {efbResult.bundles.map((b) => (
                        <th
                          key={`bh-${b.bundleId}`}
                          className="num"
                          style={{ background: 'var(--accent-primary-soft)', color: 'var(--accent-primary)' }}
                        >
                          捆绑列 #{b.bundleId + 1} ({b.featureIndices.map((f) => `F${f + 1}`).join('+')})
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {currentEfbSpec.matrix.map((row, rIdx) => {
                      const isInspected = rIdx === clampedInspectRow;
                      return (
                        <tr
                          key={rIdx}
                          onClick={() => setInspectRow(rIdx)}
                          style={{
                            cursor: 'pointer',
                            background: isInspected ? 'var(--accent-warning-soft)' : undefined,
                          }}
                        >
                          <td className="mono" style={{ fontWeight: isInspected ? 700 : 400 }}>
                            Row {rIdx + 1} {isInspected ? '◀' : ''}
                          </td>
                          {row.map((val, cIdx) => (
                            <td
                              key={cIdx}
                              className="num"
                              style={{
                                color: val === 0 ? 'var(--ink-faint)' : FEAT_COLORS[cIdx % FEAT_COLORS.length],
                                fontWeight: val === 0 ? 400 : 700,
                              }}
                            >
                              {val}
                            </td>
                          ))}
                          {efbResult.bundles.map((b) => {
                            const mv = b.mergedValues[rIdx];
                            const nonZeroCountInBundle = b.featureIndices.filter((f) => row[f] !== 0).length;
                            const isConflict = nonZeroCountInBundle > 1;
                            return (
                              <td
                                key={`bv-${b.bundleId}-${rIdx}`}
                                className="num"
                                style={{
                                  fontWeight: 700,
                                  color: isConflict
                                    ? 'var(--accent-danger)'
                                    : mv === 0
                                      ? 'var(--ink-faint)'
                                      : 'var(--accent-primary)',
                                }}
                              >
                                {mv}
                                {isConflict ? ' ⚠冲突覆盖' : ''}
                              </td>
                            );
                          })}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Bundle Offset Ruler + Row Decoder Readout */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))',
                  gap: '0.75rem',
                }}
              >
                {efbResult.bundles.map((b: EfbBundle) => {
                  const lossless = verifyEfbBundleInvertibility(currentEfbSpec.matrix, b);
                  const mv = b.mergedValues[clampedInspectRow];
                  const decoded = decodeEfbValue(mv, b);
                  return (
                    <div
                      key={b.bundleId}
                      style={{
                        background: 'var(--bg-surface)',
                        border: `1px solid ${lossless ? 'var(--accent-positive-border)' : 'var(--accent-danger-border)'}`,
                        borderRadius: 'var(--radius-sm)',
                        padding: '0.7rem 0.85rem',
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          fontSize: '0.78rem',
                          fontWeight: 700,
                          marginBottom: '0.45rem',
                        }}
                      >
                        <span>
                          捆绑列 Bundle #{b.bundleId + 1} · 总桶宽 [0, {b.totalBins})
                        </span>
                        <span style={{ color: lossless ? 'var(--accent-positive)' : 'var(--accent-danger)' }}>
                          {lossless ? '100% 无损可逆 ✓' : `冲突覆写 ${b.conflictRows} 行 ✗`}
                        </span>
                      </div>
                      {/* Offset visual segments */}
                      <div
                        style={{
                          display: 'flex',
                          height: '22px',
                          borderRadius: '5px',
                          overflow: 'hidden',
                          border: '1px solid var(--border-subtle)',
                          marginBottom: '0.45rem',
                        }}
                      >
                        {b.featureIndices.map((fIdx, k) => {
                          const widthBins = b.binRanges[k + 1] - b.binRanges[k];
                          const pct = (widthBins / Math.max(1, b.totalBins)) * 100;
                          return (
                            <div
                              key={fIdx}
                              style={{
                                width: `${pct}%`,
                                background: FEAT_COLORS[fIdx % FEAT_COLORS.length],
                                color: 'var(--badge-solid-fg)',
                                fontSize: '0.68rem',
                                fontFamily: 'var(--font-mono)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                whiteSpace: 'nowrap',
                                overflow: 'hidden',
                              }}
                              title={`${currentEfbSpec.featureNames[fIdx]}: [${b.binRanges[k]}, ${b.binRanges[k + 1]})`}
                            >
                              F{fIdx + 1} (+{b.binRanges[k]})
                            </div>
                          );
                        })}
                      </div>
                      <div className="mono" style={{ fontSize: '0.74rem', color: 'var(--ink-secondary)' }}>
                        Row {clampedInspectRow + 1} 合并值 = <strong>{mv}</strong> ⇒ 解码：
                        {decoded.featureIndex === null
                          ? '全零 (0)'
                          : `${currentEfbSpec.featureNames[decoded.featureIndex]} = ${decoded.originalValue}`}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="sim-metrics-grid">
                <MetricCard
                  label="原始特征数 → 捆绑后束数"
                  value={`${efbResult.originalFeatureCount} → ${efbResult.bundleCount}`}
                  hint={`压缩倍率 ${efbResult.compressionRatio.toFixed(2)}x`}
                  tone={efbResult.compressionRatio > 1.2 ? 'positive' : 'warning'}
                />
                <MetricCard
                  label="全矩阵无损还原检查"
                  value={
                    efbResult.bundles.every((b) => verifyEfbBundleInvertibility(currentEfbSpec.matrix, b))
                      ? '全部无损 ✓'
                      : '存在冲突覆盖 ⚠'
                  }
                  hint={
                    efbPreset === 'dense-letor' && maxConflictK === 0
                      ? '稠密特征 0 压缩（对应 LETOR 仅 1.07x 提速！）'
                      : '偏置段互不重叠即可 100% 反解'
                  }
                  tone={
                    efbResult.bundles.every((b) => verifyEfbBundleInvertibility(currentEfbSpec.matrix, b))
                      ? 'positive'
                      : 'danger'
                  }
                />
              </div>
            </div>
          </>
        )}

        {/* Guided Discovery Challenge (visible across both tabs) */}
        {(() => {
          const challengeEval = evaluateL06XgbLgbChallenge({
            binning,
            lambda,
            newtonGain: newtonDemo.gain,
            levelStep,
            leafStep,
          });
          return (
            <ChallengeCard
              courseSlug="ml-tree-models"
              lessonId="lesson-06-xgboost-lightgbm-core"
              challengeId="ch-06-xgb-lgb-core"
              title="开启直方图作差砍半扫描 + 调高二阶 L2 正则 λ"
              goal={
                activeTab === 'growth'
                  ? '目前处于精确扫描且 λ=1.0 偏弱。请把分桶方式切换为「直方图 + 作差」省下 ≥ 25% 扫描，同时把 L2 正则 λ 调至 ≥ 3.0 且保持牛顿分裂增益为正、叶子 ≥ 5。'
                  : '当前闯关控制台位于「① 分裂引擎 & 直方图」标签页（可随时切回调节滑块，进度已实时保存）。'
              }
              isSolved={challengeEval.isSolved}
              checklist={challengeEval.checklist}
              progressLabel={challengeEval.progressLabel}
              hint="切到「① Level-wise vs Leaf-wise & 直方图」标签页，把分裂扫描开关切到「直方图 + 作差」并把「二阶 L2 正则 λ」拉到 3.0~6.0（别让 γ 太大把分裂全部锁死）。"
              insightSummary="XGBoost 用二阶泰勒展开（带 λ 阻尼与 γ 门限）精确防过拟合；LightGBM 则靠直方图分桶 + 父减子作差砍半扫描、Leaf-wise 最大增益生长、GOSS 重加权和 EFB 捆绑将大表算力开销打下一两个数量级。"
              onResetChallenge={() => {
                setActiveTab('growth');
                setSeed(42);
                applyGrowthPreset(GROWTH_PRESETS[0]);
              }}
            />
          );
        })()}
      </div>
    </section>
  );
}
