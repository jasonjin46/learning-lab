import { useMemo, useState } from 'react';
import { Eye, GitBranch, RefreshCw, Scissors, Sparkles } from 'lucide-react';
import {
  evaluateSplitBreakdown,
  getHeartRestEcgCounterexample,
  runDecisionTree2DExperiment,
  type ClassificationCriterion,
  type Dataset2DPreset,
  type DecisionTree2DExperimentResult,
} from '../math/decisionTree2d';
import { MetricCard } from '../../../shell/ui/MetricCard';
import { SliderControl } from '../../../shell/ui/SliderControl';
import { ChallengeCard } from '../../../shell/ui/ChallengeCard';
import { evaluateL03CartChallenge } from '../math/challenges';

interface DatasetOption {
  id: Dataset2DPreset;
  label: string;
  desc: string;
}

const DATASET_OPTIONS: readonly DatasetOption[] = [
  { id: 'moons', label: '双月弯弯 (非线性)', desc: '两个互相嵌套的半月形分布，单棵浅树就能切出不错轮廓' },
  { id: 'diagonal_linear', label: '45° 对角线 (阶梯痛点)', desc: '真实边界是一条 45° 斜线，直击树模型轴对齐锯齿短板 (ISLP Fig. 8.7)' },
  { id: 'xor_quadrants', label: 'XOR 异或四象限 (贪心陷阱)', desc: '对角象限同类，单步沿任意轴切分增益都接近零，贪心树极易失手' },
  { id: 'noisy_clusters', label: '高噪重叠团块 (剪枝防过拟合)', desc: '两团样本边缘大面积交错，深树疯狂圈噪声，靠剪枝惩罚 α (ccpAlpha) 起死回生' },
];

const CRITERION_OPTIONS: ReadonlyArray<{ id: ClassificationCriterion; label: string }> = [
  { id: 'gini', label: '基尼指数 (Gini)' },
  { id: 'entropy', label: '交叉熵 (Entropy)' },
  { id: 'misclassification', label: '0-1 错误率 (Error)' },
];

function pct(v: number, digits = 1): string {
  return `${(v * 100).toFixed(digits)}%`;
}

function buildTreeInsight(
  exp: DecisionTree2DExperimentResult,
  preset: Dataset2DPreset,
  criterion: ClassificationCriterion,
  ccpAlpha: number,
): string {
  const trainAcc = exp.trainEval.accuracy;
  const testAcc = exp.testEval.accuracy;
  const gap = trainAcc - testAcc;
  const nLeaves = exp.tree.nLeaves;

  if (criterion === 'misclassification' && nLeaves <= 3) {
    return `看到了吗？你刚刚切换到了「0-1 分类错误率」作为生长尺子，树直接“懒得切分”停在区区 ${nLeaves} 个叶子！原因就在下方 Heart RestECG 解剖台里：只要切分后左右两边的多数类没发生翻转，0-1 错误率算出来的增益就严格等于 0，对节点提纯完全“失明”。快切回 Gini 或 Entropy 对比一下！`;
  }

  if (preset === 'diagonal_linear') {
    return `【轴对齐锯齿阶梯痛点（ISLP Fig. 8.7）】：注意图里那条虚线——真实世界只需要一条极简的 45° 斜线（x₁ + x₂ = 0）就能干脆利落地分开红蓝两类！但 CART 决策树“只许横切或竖切”，被迫切出 ${nLeaves} 块矩形拼成笨拙的锯齿楼梯（测试准确率 ${pct(testAcc)}）。试着把最大深度从 2 拖到 6，体会树模型在斜线边界上多么费劲！`;
  }

  if (preset === 'xor_quadrants') {
    if (nLeaves <= 2) {
      return `【局部贪心短视陷阱（XOR 异或）】：当前树停在了 ${nLeaves} 片叶子，测试准确率只有 ${pct(testAcc)}！因为在对称的四象限异或结构里，第一刀不管横着切还是竖着切，左右两半依然各占 50% 红和 50% 蓝，单步增益几乎为零——贪心算法“只看眼前一步”很容易迷路。把深度调到 3~4 或换个数据种子，观察它必须靠微小随机不对称侥幸劈开第一刀才能解开棋局！`;
    }
    return `【XOR 异或突破】：得益于有限样本的微小不对称，树在深度 ${exp.tree.maxObservedDepth}、${nLeaves} 片叶子下拼出了四象限棋盘（测试准确率 ${pct(testAcc)}）。但在高噪或严格对称分布下，只看一步增益的贪心树仍然非常脆弱。`;
  }

  if (gap >= 0.085) {
    return `【过拟合警报 · 碎片化圈地】：树长出了 ${nLeaves} 块细碎矩形！训练集准确率冲上 ${pct(trainAcc)}，但测试集却滑落到 ${pct(testAcc)}（训练-测试落差高达 +${(gap * 100).toFixed(1)} 个百分点）。那些极小的“孤岛方块”全是在围着单个噪声点画圈！试着把「成本复杂度剪枝 ccpAlpha」往右拖到 0.015~0.035，或把「叶节点最少样本」调到 8~12，看看测试集如何止跌回升。`;
  }

  if (ccpAlpha >= 0.04 && nLeaves <= 3) {
    return `【剪枝过猛 · 退化欠拟合】：当前惩罚系数 ccpAlpha = ${ccpAlpha.toFixed(3)} 太重，把有价值的分支也一刀剪秃了（仅剩 ${nLeaves} 片叶子，测试准确率 ${pct(testAcc)}）。把 ccpAlpha 往左回调到 0.005~0.020，在简洁与精准之间找黄金平衡。`;
  }

  return `【清晰分区状态】：当前树以 ${nLeaves} 片矩形叶子（实际深度 ${exp.tree.maxObservedDepth}）切分二维平面，训练集准确率 ${pct(trainAcc)}，独立测试集准确率 ${pct(testAcc)}（落差 ${(gap * 100).toFixed(1)} 个百分点），加权节点不纯度 ${exp.trainEval.weightedImpurity.toFixed(3)}。你可以拖动 ccpAlpha 滑块，盯住右图「最弱链接剪枝路径」观察叶数如何阶梯式坍缩！`;
}

export function Sim03DecisionTree2D() {
  const [preset, setPreset] = useState<Dataset2DPreset>('moons');
  const [criterion, setCriterion] = useState<ClassificationCriterion>('gini');
  const [maxDepth, setMaxDepth] = useState(6);
  const [minSamplesLeaf, setMinSamplesLeaf] = useState(1);
  const [ccpAlpha, setCcpAlpha] = useState(0);
  const [noiseStd, setNoiseStd] = useState(0.22);
  const [showTestPoints, setShowTestPoints] = useState(false);
  const [seed, setSeed] = useState(73);

  // Interactive Heart RestECG mini-lab state (exact ISLP default: parent [16,4] -> left [7,4], right [9,0])
  const [heartRightYes, setHeartRightYes] = useState(9);

  const exp = useMemo(
    () =>
      runDecisionTree2DExperiment({
        preset,
        criterion,
        maxDepth,
        minSamplesLeaf,
        ccpAlpha,
        nTrain: 160,
        nTest: 240,
        noiseStd,
        seed,
      }),
    [preset, criterion, maxDepth, minSamplesLeaf, ccpAlpha, noiseStd, seed],
  );

  const exactHeart = useMemo(() => getHeartRestEcgCounterexample(), []);
  const liveHeart = useMemo(() => {
    const parent: [number, number] = [16, 4];
    const rYes = Math.max(1, Math.min(11, heartRightYes));
    const left: [number, number] = [16 - rYes, 4];
    const right: [number, number] = [rYes, 0];
    return {
      parent,
      left,
      right,
      gini: evaluateSplitBreakdown(parent, left, right, 'gini'),
      entropy: evaluateSplitBreakdown(parent, left, right, 'entropy'),
      misclassification: evaluateSplitBreakdown(parent, left, right, 'misclassification'),
    };
  }, [heartRightYes]);

  // ===== Left SVG: 2D CART Partition Map =====
  const mapGeom = useMemo(() => {
    const W = 430;
    const H = 350;
    const pad = { top: 18, right: 16, bottom: 32, left: 40 };
    const plotW = W - pad.left - pad.right;
    const plotH = H - pad.top - pad.bottom;
    const b = exp.tree.bounds;

    const mapX = (x0: number) => pad.left + ((x0 - b.x0Min) / (b.x0Max - b.x0Min)) * plotW;
    const mapY = (x1: number) => pad.top + plotH * (1 - (x1 - b.x1Min) / (b.x1Max - b.x1Min));

    const xTicks = [0, 0.25, 0.5, 0.75, 1].map((t) => b.x0Min + t * (b.x0Max - b.x0Min));
    const yTicks = [0, 0.25, 0.5, 0.75, 1].map((t) => b.x1Min + t * (b.x1Max - b.x1Min));

    return { W, H, pad, plotW, plotH, b, mapX, mapY, xTicks, yTicks };
  }, [exp.tree.bounds]);

  // ===== Right SVG: Cost-Complexity Pruning Path =====
  const pruneGeom = useMemo(() => {
    const W = 360;
    const H = 205;
    const pad = { top: 20, right: 16, bottom: 30, left: 42 };
    const plotW = W - pad.left - pad.right;
    const plotH = H - pad.top - pad.bottom;

    const path = exp.tree.pruningPath;
    const maxAlpha = Math.max(0.12, ...path.map((s) => s.alpha), ccpAlpha);
    const maxLeaves = Math.max(2, ...path.map((s) => s.nLeaves));

    const mapX = (a: number) => pad.left + (Math.min(a, maxAlpha) / maxAlpha) * plotW;
    const mapY = (leaves: number) => pad.top + plotH * (1 - leaves / maxLeaves);

    // Build step-function polyline for nLeaves vs alpha
    const stepCoords: string[] = [];
    for (let i = 0; i < path.length; i++) {
      const curr = path[i];
      const xStart = mapX(curr.alpha);
      const yCurr = mapY(curr.nLeaves);
      stepCoords.push(`${xStart.toFixed(1)},${yCurr.toFixed(1)}`);
      const nextAlpha = i + 1 < path.length ? path[i + 1].alpha : maxAlpha;
      stepCoords.push(`${mapX(nextAlpha).toFixed(1)},${yCurr.toFixed(1)}`);
    }

    return { W, H, pad, plotW, plotH, maxAlpha, maxLeaves, mapX, mapY, stepPath: stepCoords.join(' ') };
  }, [exp.tree.pruningPath, ccpAlpha]);

  // ===== Mini Binary Impurity Concavity SVG (for Heart Lab) =====
  const concavityGeom = useMemo(() => {
    const W = 280;
    const H = 155;
    const pad = { top: 16, right: 14, bottom: 26, left: 36 };
    const plotW = W - pad.left - pad.right;
    const plotH = H - pad.top - pad.bottom;

    const ps = Array.from({ length: 51 }, (_, i) => i / 50);
    const mapX = (p: number) => pad.left + p * plotW;
    const mapY = (v: number) => pad.top + plotH * (1 - v / 0.75);

    const giniLine = ps.map((p) => `${mapX(p).toFixed(1)},${mapY(2 * p * (1 - p)).toFixed(1)}`).join(' ');
    const entLine = ps
      .map((p) => {
        const h = p <= 1e-9 || p >= 1 - 1e-9 ? 0 : -(p * Math.log(p) + (1 - p) * Math.log(1 - p));
        return `${mapX(p).toFixed(1)},${mapY(h).toFixed(1)}`;
      })
      .join(' ');
    const errLine = ps.map((p) => `${mapX(p).toFixed(1)},${mapY(1 - Math.max(p, 1 - p)).toFixed(1)}`).join(' ');

    const pParent = liveHeart.parent[0] / (liveHeart.parent[0] + liveHeart.parent[1]);
    const pLeft = liveHeart.left[0] / (liveHeart.left[0] + liveHeart.left[1]);
    const pRight = liveHeart.right[0] / (liveHeart.right[0] + liveHeart.right[1]);

    return { W, H, pad, plotW, plotH, mapX, mapY, giniLine, entLine, errLine, pParent, pLeft, pRight };
  }, [liveHeart]);

  const topSplits = useMemo(
    () => exp.tree.splits.slice().sort((a, b) => a.depth - b.depth || b.gain - a.gain).slice(0, 5),
    [exp.tree.splits],
  );

  const accGap = exp.trainEval.accuracy - exp.testEval.accuracy;
  const activeDatasetInfo = DATASET_OPTIONS.find((d) => d.id === preset)!;

  return (
    <section className="sim-card" aria-label="二维 CART 决策树切分与剪枝模拟器">
      <div className="sim-header">
        <div className="sim-title-group">
          <span className="sim-eyebrow">INTERACTIVE LAB 03 · 2D CART PARTITION &amp; PRUNING</span>
          <h3 className="sim-title">2D 决策树切分、不纯度准则与成本复杂度剪枝实验室</h3>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', alignItems: 'center' }}>
          <button
            type="button"
            className={`toggle-chip ${showTestPoints ? 'positive-on' : ''}`}
            onClick={() => setShowTestPoints((v) => !v)}
          >
            <Eye size={14} />
            <span>{showTestPoints ? '叠加测试集点：开' : '叠加测试集点：关'}</span>
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => setSeed((s) => s + 1)}
          >
            <RefreshCw size={14} />
            <span>换一批样本 (#{seed})</span>
          </button>
        </div>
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
          <strong style={{ color: 'var(--accent-primary)' }}>推荐这样动手玩：</strong>
          ① 先切到「45° 对角线 (阶梯痛点)」把「最大树深 maxDepth」拉到 5~6，亲眼见识树模型只能拼“锯齿楼梯”的轴对齐痛点；
          ② 再切到「高噪重叠团块 (剪枝防过拟合)」（自动设为深度 6 制造碎片），然后向右拖动「成本复杂度剪枝 ccpAlpha (α)」把假枝剪掉；
          ③ 最后拉到最下方解剖台，亲眼验证 ISLP 著名的 Heart <code>RestECG</code> 0-1 错误率“失明”反例！
        </div>

        {/* Dataset Presets */}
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
            <GitBranch size={14} />
            2D 场景：
          </span>
          <div className="pill-group" role="group" aria-label="二维数据集预设">
            {DATASET_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                className={`pill-btn ${preset === opt.id ? 'active' : ''}`}
                onClick={() => {
                  setPreset(opt.id);
                  if (opt.id === 'noisy_clusters') {
                    setMaxDepth(6);
                    setMinSamplesLeaf(1);
                    setCcpAlpha(0);
                    setNoiseStd(0.32);
                  } else if (opt.id === 'diagonal_linear') {
                    setMaxDepth(4);
                    setMinSamplesLeaf(3);
                    setCcpAlpha(0);
                    setNoiseStd(0.15);
                  } else if (opt.id === 'xor_quadrants') {
                    setMaxDepth(4);
                    setMinSamplesLeaf(3);
                    setCcpAlpha(0);
                    setNoiseStd(0.18);
                  } else {
                    setMaxDepth(4);
                    setMinSamplesLeaf(3);
                    setCcpAlpha(0);
                    setNoiseStd(0.22);
                  }
                }}
              >
                {opt.label}
              </button>
            ))}
          </div>
          <span style={{ fontSize: '0.76rem', color: 'var(--ink-muted)' }}>{activeDatasetInfo.desc}</span>
        </div>

        {/* Criterion Toggle */}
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
            <Scissors size={14} />
            切分尺子（不纯度准则）：
          </span>
          <div className="pill-group" role="group" aria-label="不纯度切分准则">
            {CRITERION_OPTIONS.map((c) => (
              <button
                key={c.id}
                type="button"
                className={`pill-btn ${criterion === c.id ? 'active' : ''}`}
                onClick={() => setCriterion(c.id)}
              >
                {c.label}
              </button>
            ))}
          </div>
        </div>

        {/* Sliders */}
        <div className="sim-controls-grid">
          <SliderControl
            id="sim03-depth"
            label="最大树深 maxDepth"
            value={maxDepth}
            min={1}
            max={6}
            step={1}
            formatValue={(v) => `深度 ${v}`}
            helpText={`理论最多 2^${maxDepth} = ${Math.pow(2, maxDepth)} 叶 · 当前 ${exp.tree.nLeaves} 叶`}
            onChange={setMaxDepth}
          />
          <SliderControl
            id="sim03-minleaf"
            label="叶节点最少样本 minSamplesLeaf"
            value={minSamplesLeaf}
            min={1}
            max={20}
            step={1}
            formatValue={(v) => `${v} 个`}
            helpText="越大越禁止孤岛碎片，但过大会欠拟合"
            onChange={setMinSamplesLeaf}
          />
          <SliderControl
            id="sim03-ccp"
            label="成本复杂度剪枝 ccpAlpha (α)"
            value={ccpAlpha}
            min={0}
            max={0.1}
            step={0.005}
            formatValue={(v) => `α = ${v.toFixed(3)}`}
            helpText={`越大剪枝越狠（每多 1 片叶子须抵扣 α 风险 · 剪枝路径共 ${exp.tree.pruningPath.length} 步）`}
            onChange={setCcpAlpha}
          />
          <SliderControl
            id="sim03-noise"
            label="样本分布噪声 σ"
            value={noiseStd}
            min={0.05}
            max={0.45}
            step={0.05}
            formatValue={(v) => `σ = ${v.toFixed(2)}`}
            helpText="噪声越大，无剪枝深树越容易把边界切碎"
            onChange={setNoiseStd}
          />
        </div>

        {/* Main 2-column Visual: 2D Partition Map + Pruning Path & Rules */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 295px), 1fr))',
            gap: '0.9rem',
            alignItems: 'start',
          }}
        >
          {/* Left: 2D CART Decision Regions SVG */}
          <div className="chart-frame">
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'baseline',
                marginBottom: '0.35rem',
                fontSize: '0.8rem',
                fontWeight: 600,
                color: 'var(--ink-primary)',
              }}
            >
              <span>2D 决策树矩形切分图（只许横切或竖切）</span>
              <span className="mono" style={{ fontSize: '0.73rem', color: 'var(--ink-muted)' }}>
                {exp.tree.nLeaves} 叶 · 深度 {exp.tree.maxObservedDepth}
              </span>
            </div>
            <svg
              className="chart-svg"
              viewBox={`0 0 ${mapGeom.W} ${mapGeom.H}`}
              role="img"
              aria-label="二维特征空间中的 CART 决策树矩形分区与散点图"
            >
              <defs>
                <clipPath id="sim03-2d-clip">
                  <rect
                    x={mapGeom.pad.left}
                    y={mapGeom.pad.top}
                    width={mapGeom.plotW}
                    height={mapGeom.plotH}
                  />
                </clipPath>
              </defs>

              {/* Leaf rectangular partitions */}
              <g clipPath="url(#sim03-2d-clip)">
                {exp.tree.leaves.map((leaf) => {
                  const x = mapGeom.mapX(leaf.bounds.x0Min);
                  const w = mapGeom.mapX(leaf.bounds.x0Max) - x;
                  const y = mapGeom.mapY(leaf.bounds.x1Max);
                  const h = mapGeom.mapY(leaf.bounds.x1Min) - y;
                  const p0 = leaf.classProbs?.[0] ?? (leaf.prediction === 0 ? 1 : 0);
                  const p1 = leaf.classProbs?.[1] ?? (leaf.prediction === 1 ? 1 : 0);
                  const conf = Math.max(p0, p1);
                  const fillOpacity = 0.12 + (conf - 0.5) * 0.42;
                  const fillColor = leaf.prediction === 0 ? 'var(--accent-primary)' : 'var(--accent-danger)';
                  return (
                    <rect
                      key={leaf.nodeId}
                      x={x}
                      y={y}
                      width={Math.max(0, w)}
                      height={Math.max(0, h)}
                      fill={fillColor}
                      fillOpacity={Math.max(0.08, Math.min(0.36, fillOpacity))}
                    />
                  );
                })}

                {/* Diagonal ground truth reference for diagonal_linear */}
                {preset === 'diagonal_linear' && (
                  <g>
                    <line
                      x1={mapGeom.mapX(-1.5)}
                      y1={mapGeom.mapY(1.5)}
                      x2={mapGeom.mapX(1.5)}
                      y2={mapGeom.mapY(-1.5)}
                      stroke="var(--accent-positive)"
                      strokeWidth={2}
                      strokeDasharray="6 4"
                    />
                    <text
                      x={mapGeom.mapX(-1.32)}
                      y={mapGeom.mapY(1.36)}
                      fontSize={9.5}
                      fontWeight={700}
                      fill="var(--accent-positive)"
                      fontFamily="var(--font-sans)"
                    >
                      真实 45° 斜线边界
                    </text>
                  </g>
                )}

                {/* Exact CART Guillotine Split Lines */}
                {exp.tree.splits.map((sp) => {
                  const strokeW = sp.depth === 0 ? 2.2 : sp.depth === 1 ? 1.6 : 1.1;
                  const strokeOpacity = sp.depth <= 1 ? 0.85 : 0.55;
                  if (sp.axis === 0) {
                    const x = mapGeom.mapX(sp.threshold);
                    return (
                      <line
                        key={sp.nodeId}
                        x1={x}
                        y1={mapGeom.mapY(sp.bounds.x1Min)}
                        x2={x}
                        y2={mapGeom.mapY(sp.bounds.x1Max)}
                        stroke="var(--ink-primary)"
                        strokeWidth={strokeW}
                        strokeOpacity={strokeOpacity}
                      />
                    );
                  }
                  const y = mapGeom.mapY(sp.threshold);
                  return (
                    <line
                      key={sp.nodeId}
                      x1={mapGeom.mapX(sp.bounds.x0Min)}
                      y1={y}
                      x2={mapGeom.mapX(sp.bounds.x0Max)}
                      y2={y}
                      stroke="var(--ink-primary)"
                      strokeWidth={strokeW}
                      strokeOpacity={strokeOpacity}
                    />
                  );
                })}

                {/* Optional test points (hollow rings) */}
                {showTestPoints &&
                  exp.dataset.test.slice(0, 140).map((pt, i) => (
                    <circle
                      key={`t-${i}`}
                      cx={mapGeom.mapX(pt.x0)}
                      cy={mapGeom.mapY(pt.x1)}
                      r={2.8}
                      fill="none"
                      stroke={pt.y === 0 ? 'var(--accent-primary)' : 'var(--accent-danger)'}
                      strokeWidth={1.1}
                      strokeOpacity={0.5}
                    />
                  ))}

                {/* Training points */}
                {exp.dataset.train.map((pt, i) => (
                  <circle
                    key={`tr-${i}`}
                    cx={mapGeom.mapX(pt.x0)}
                    cy={mapGeom.mapY(pt.x1)}
                    r={3.4}
                    fill={pt.y === 0 ? 'var(--accent-primary)' : 'var(--accent-danger)'}
                    stroke="var(--chart-surface)"
                    strokeWidth={0.95}
                  />
                ))}
              </g>

              {/* Plot border & ticks */}
              <rect
                x={mapGeom.pad.left}
                y={mapGeom.pad.top}
                width={mapGeom.plotW}
                height={mapGeom.plotH}
                fill="none"
                stroke="var(--chart-axis)"
                strokeWidth={1}
              />
              {mapGeom.xTicks.map((v, i) => (
                <text
                  key={i}
                  x={mapGeom.mapX(v)}
                  y={mapGeom.H - 11}
                  textAnchor="middle"
                  fontSize={9.5}
                  fill="var(--chart-label)"
                  fontFamily="var(--font-mono)"
                >
                  {v.toFixed(1)}
                </text>
              ))}
              {mapGeom.yTicks.map((v, i) => (
                <text
                  key={i}
                  x={mapGeom.pad.left - 6}
                  y={mapGeom.mapY(v) + 3.5}
                  textAnchor="end"
                  fontSize={9.5}
                  fill="var(--chart-label)"
                  fontFamily="var(--font-mono)"
                >
                  {v.toFixed(1)}
                </text>
              ))}
              <text
                x={mapGeom.pad.left + mapGeom.plotW / 2}
                y={mapGeom.H - 1}
                textAnchor="middle"
                fontSize={9.5}
                fill="var(--ink-secondary)"
                fontFamily="var(--font-mono)"
              >
                特征 x₁
              </text>
            </svg>
            <div className="chart-legend">
              <span className="legend-item">
                <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--accent-primary)', display: 'inline-block' }} />
                类别 0（蓝色底色越深 = 叶子越纯）
              </span>
              <span className="legend-item">
                <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--accent-danger)', display: 'inline-block' }} />
                类别 1（红色底色越深 = 叶子越纯）
              </span>
              <span className="legend-item">
                <span className="legend-swatch" style={{ background: 'var(--ink-primary)' }} />
                主轴线 = 贪心切分刀口
              </span>
            </div>
          </div>

          {/* Right Column: Pruning Path SVG + Top Splits List */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            <div className="chart-frame">
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'baseline',
                  marginBottom: '0.3rem',
                  fontSize: '0.79rem',
                  fontWeight: 600,
                  color: 'var(--ink-primary)',
                }}
              >
                <span>最弱链接剪枝路径（α ↑ ⇒ 叶子数阶梯收缩）</span>
                <span className="mono" style={{ fontSize: '0.72rem', color: 'var(--accent-primary)' }}>
                  α={ccpAlpha.toFixed(3)}
                </span>
              </div>
              <svg
                className="chart-svg"
                viewBox={`0 0 ${pruneGeom.W} ${pruneGeom.H}`}
                role="img"
                aria-label="成本复杂度剪枝惩罚系数与叶子数量的阶梯曲线"
              >
                {[0, 0.5, 1].map((t) => {
                  const val = Math.round(t * pruneGeom.maxLeaves);
                  const y = pruneGeom.mapY(val);
                  return (
                    <g key={t}>
                      <line
                        x1={pruneGeom.pad.left}
                        y1={y}
                        x2={pruneGeom.W - pruneGeom.pad.right}
                        y2={y}
                        stroke="var(--chart-grid)"
                        strokeWidth={1}
                      />
                      <text
                        x={pruneGeom.pad.left - 6}
                        y={y + 3.5}
                        textAnchor="end"
                        fontSize={9.5}
                        fill="var(--chart-label)"
                        fontFamily="var(--font-mono)"
                      >
                        {val}叶
                      </text>
                    </g>
                  );
                })}

                {/* Step curve */}
                <polyline
                  fill="none"
                  stroke="var(--accent-positive)"
                  strokeWidth={2.3}
                  points={pruneGeom.stepPath}
                />

                {/* Active alpha vertical line */}
                <line
                  x1={pruneGeom.mapX(ccpAlpha)}
                  y1={pruneGeom.pad.top}
                  x2={pruneGeom.mapX(ccpAlpha)}
                  y2={pruneGeom.pad.top + pruneGeom.plotH}
                  stroke="var(--accent-warning)"
                  strokeWidth={1.7}
                  strokeDasharray="4 3"
                />
                <circle
                  cx={pruneGeom.mapX(ccpAlpha)}
                  cy={pruneGeom.mapY(exp.tree.nLeaves)}
                  r={4.2}
                  fill="var(--accent-warning)"
                  stroke="var(--chart-surface)"
                  strokeWidth={1.4}
                />

                <line
                  x1={pruneGeom.pad.left}
                  y1={pruneGeom.pad.top + pruneGeom.plotH}
                  x2={pruneGeom.W - pruneGeom.pad.right}
                  y2={pruneGeom.pad.top + pruneGeom.plotH}
                  stroke="var(--chart-axis)"
                  strokeWidth={1}
                />
                {[0, 0.5, 1].map((t) => {
                  const aVal = t * pruneGeom.maxAlpha;
                  return (
                    <text
                      key={t}
                      x={pruneGeom.mapX(aVal)}
                      y={pruneGeom.H - 10}
                      textAnchor={t === 0 ? 'start' : t === 1 ? 'end' : 'middle'}
                      fontSize={9.5}
                      fill="var(--chart-label)"
                      fontFamily="var(--font-mono)"
                    >
                      α={aVal.toFixed(2)}
                    </text>
                  );
                })}
              </svg>
            </div>

            {/* Top Splits Human-Readable Rules */}
            <div
              style={{
                background: 'var(--bg-page)',
                border: '1px solid var(--border-subtle)',
                borderRadius: 'var(--radius-md)',
                padding: '0.75rem 0.9rem',
              }}
            >
              <div
                style={{
                  fontSize: '0.78rem',
                  fontWeight: 700,
                  color: 'var(--ink-primary)',
                  marginBottom: '0.45rem',
                }}
              >
                前 {topSplits.length} 刀核心切分规则（“20 问”真实轨迹）
              </div>
              {topSplits.length === 0 ? (
                <div style={{ fontSize: '0.78rem', color: 'var(--ink-muted)' }}>
                  当前树未发生任何分裂（仅剩 1 个根节点，全体预测为多数类）。
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.32rem' }}>
                  {topSplits.map((sp, i) => (
                    <div
                      key={sp.nodeId}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        fontSize: '0.77rem',
                        padding: '0.26rem 0.5rem',
                        borderRadius: '6px',
                        background: 'var(--bg-surface)',
                        border: '1px solid var(--border-subtle)',
                      }}
                    >
                      <span className="mono" style={{ color: 'var(--ink-primary)' }}>
                        #{i + 1} [层{sp.depth}] 若 {sp.axis === 0 ? 'x₁' : 'x₂'} ≤ {sp.threshold.toFixed(2)}
                      </span>
                      <span className="mono" style={{ color: 'var(--accent-positive)', fontWeight: 600 }}>
                        增益 +{sp.gain.toFixed(3)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Live Metrics */}
        <div className="sim-metrics-grid">
          <MetricCard
            label="训练集准确率"
            value={pct(exp.trainEval.accuracy)}
            hint={`训练错分率 ${pct(exp.trainEval.errorRate)}`}
            tone="neutral"
          />
          <MetricCard
            label="测试集准确率（新样本）"
            value={pct(exp.testEval.accuracy)}
            hint={`测试错分率 ${pct(exp.testEval.errorRate)}`}
            tone={exp.testEval.accuracy >= 0.85 ? 'positive' : exp.testEval.accuracy >= 0.72 ? 'warning' : 'danger'}
          />
          <MetricCard
            label="叶子数 / 实际树深"
            value={`${exp.tree.nLeaves} 叶 / 深 ${exp.tree.maxObservedDepth}`}
            hint={`切分尺子：${criterion === 'gini' ? '基尼指数 (Gini)' : criterion === 'entropy' ? '交叉熵 (Entropy)' : '0-1 错误率'}`}
            tone="neutral"
          />
          <MetricCard
            label="叶节点加权不纯度"
            value={exp.trainEval.weightedImpurity.toFixed(3)}
            hint="越接近 0 表示各矩形内越纯"
            tone={exp.trainEval.weightedImpurity <= 0.15 ? 'positive' : 'neutral'}
          />
          <MetricCard
            label="泛化落差（训练 − 测试）"
            value={`${accGap >= 0 ? '+' : ''}${(accGap * 100).toFixed(1)} 个百分点`}
            hint={accGap >= 0.085 ? '明显过拟合：可增大剪枝力度' : '泛化表现健康'}
            tone={accGap >= 0.085 ? 'danger' : accGap >= 0.045 ? 'warning' : 'positive'}
          />
        </div>

        {/* Dynamic Insight */}
        <div className="sim-insight">
          <strong>实时直觉解读：</strong>
          {buildTreeInsight(exp, preset, criterion, ccpAlpha)}
        </div>

        {/* Guided Discovery Challenge */}
        {(() => {
          const challengeEval = evaluateL03CartChallenge({
            experiment: exp,
            criterion,
          });
          return (
            <ChallengeCard
              courseSlug="ml-tree-models"
              lessonId="lesson-03-decision-tree-cart"
              challengeId="ch-03-cart-pruning"
              title="给满地碎片的深树做「最弱链接剪枝」，守住 ≥ 85% 测试准确率"
              goal="当前未剪枝的 6 层深树（minSamplesLeaf=1）切出了十几个碎矩形死记训练噪声。请保持 Gini 或 Entropy 严格凹尺子，通过增大 ccpAlpha（或适度抬高叶样本下限）精简到 ≤ 10 片叶，同时让测试准确率 ≥ 85%。"
              isSolved={challengeEval.isSolved}
              checklist={challengeEval.checklist}
              progressLabel={challengeEval.progressLabel}
              hint="尝试把「成本复杂度剪枝惩罚 ccpAlpha」向右拖到 0.015~0.025（或把叶节点最少样本调到 4~6），注意不要切换到会「失明」的 0-1 错误率。"
              insightSummary="剪枝不是偷懒，而是把那些只靠切出 1~2 个孤岛噪声点换来微弱收益的弱分支剪掉（Cost-Complexity Pruning）；同时必须依赖严格凹的 Gini/Entropy，才能在同类别纯化分裂时不迷失方向。"
              onResetChallenge={() => {
                setPreset('moons');
                setCriterion('gini');
                setMaxDepth(6);
                setMinSamplesLeaf(1);
                setCcpAlpha(0);
                setNoiseStd(0.22);
                setSeed(73);
              }}
            />
          );
        })()}

        {/* Dedicated Interactive Mini-Lab: Exact ISLP Heart RestECG Counterexample */}
        <div
          style={{
            border: '1px solid var(--accent-warning-border)',
            background: 'var(--accent-warning-soft)',
            borderRadius: 'var(--radius-md)',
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
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '0.5rem',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontWeight: 700, color: 'var(--accent-warning)', fontSize: '0.9rem' }}>
              <Sparkles size={16} />
              <span>互动解剖台：ISLP Heart RestECG 经典同类别分裂反例（为什么 0-1 错误率会“失明”？）</span>
            </div>
            {heartRightYes !== exactHeart.rightCounts[0] && (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setHeartRightYes(exactHeart.rightCounts[0])}
              >
                还原 ISLP 原书精确值 [7,4] &amp; [9,0]
              </button>
            )}
          </div>

          <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--ink-secondary)', lineHeight: 1.6 }}>
            父节点里有 <strong>16 个患病 (Yes)、4 个健康 (No)</strong>。一刀切下去，右侧分出了一个{' '}
            <strong>100% 纯患病（{liveHeart.right[0]} Yes, 0 No）</strong>的黄金纯叶，左侧留下{' '}
            <strong>({liveHeart.left[0]} Yes, 4 No)</strong>。因为两边的多数类<strong>依然都是 Yes</strong>，看看三把尺子怎么打分：
          </p>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 250px), 1fr))',
              gap: '0.85rem',
              alignItems: 'center',
            }}
          >
            {/* Left: Interactive slider + exact breakdown table */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              <SliderControl
                id="sim03-heart-ryes"
                label="右叶切出的纯患病人数（ISLP 原书 = 9）"
                value={heartRightYes}
                min={2}
                max={11}
                step={1}
                formatValue={(v) => `右叶 [${v} Yes, 0 No]`}
                helpText={`左叶剩余 [${liveHeart.left[0]} Yes, 4 No]（多数类仍为 Yes！）`}
                onChange={setHeartRightYes}
              />

              <div className="data-table-wrap" style={{ margin: 0, background: 'var(--bg-surface)', borderRadius: '8px', border: '1px solid var(--border-subtle)' }}>
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>切分尺子</th>
                      <th className="num">父 [16,4]</th>
                      <th className="num">子加权</th>
                      <th className="num">纯度增益 Δ</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td><strong>0-1 错误率</strong></td>
                      <td className="num">{liveHeart.misclassification.parentImpurity.toFixed(4)}</td>
                      <td className="num">{liveHeart.misclassification.weightedChildImpurity.toFixed(4)}</td>
                      <td className="num" style={{ color: 'var(--accent-danger)', fontWeight: 700 }}>
                        +{(Math.abs(liveHeart.misclassification.gain) < 1e-12 ? 0 : liveHeart.misclassification.gain).toFixed(4)}（失明！）
                      </td>
                    </tr>
                    <tr>
                      <td><strong>基尼 Gini</strong></td>
                      <td className="num">{liveHeart.gini.parentImpurity.toFixed(4)}</td>
                      <td className="num">{liveHeart.gini.weightedChildImpurity.toFixed(4)}</td>
                      <td className="num" style={{ color: 'var(--accent-positive)', fontWeight: 700 }}>
                        +{liveHeart.gini.gain.toFixed(4)}
                      </td>
                    </tr>
                    <tr>
                      <td><strong>交叉熵 Entropy</strong></td>
                      <td className="num">{liveHeart.entropy.parentImpurity.toFixed(4)}</td>
                      <td className="num">{liveHeart.entropy.weightedChildImpurity.toFixed(4)}</td>
                      <td className="num" style={{ color: 'var(--accent-primary)', fontWeight: 700 }}>
                        +{liveHeart.entropy.gain.toFixed(4)}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* Right: Strict Concavity Geometric Intuition SVG */}
            <div
              style={{
                background: 'var(--bg-surface)',
                border: '1px solid var(--border-subtle)',
                borderRadius: '8px',
                padding: '0.6rem 0.7rem',
              }}
            >
              <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--ink-primary)', marginBottom: '0.2rem' }}>
                几何一眼懂：向上拱起的弧线 vs 笔直斜坡
              </div>
              <svg
                className="chart-svg"
                viewBox={`0 0 ${concavityGeom.W} ${concavityGeom.H}`}
                role="img"
                aria-label="二分类基尼指数、交叉熵与0-1错误率随类别占比p变化的严格凹性对比图"
              >
                <line
                  x1={concavityGeom.pad.left}
                  y1={concavityGeom.pad.top + concavityGeom.plotH}
                  x2={concavityGeom.W - concavityGeom.pad.right}
                  y2={concavityGeom.pad.top + concavityGeom.plotH}
                  stroke="var(--chart-axis)"
                />
                <line
                  x1={concavityGeom.mapX(0.5)}
                  y1={concavityGeom.pad.top}
                  x2={concavityGeom.mapX(0.5)}
                  y2={concavityGeom.pad.top + concavityGeom.plotH}
                  stroke="var(--chart-grid)"
                  strokeDasharray="3 3"
                />

                <polyline fill="none" stroke="var(--accent-primary)" strokeWidth={2} points={concavityGeom.entLine} />
                <polyline fill="none" stroke="var(--accent-positive)" strokeWidth={2} points={concavityGeom.giniLine} />
                <polyline fill="none" stroke="var(--accent-danger)" strokeWidth={2} strokeDasharray="4 3" points={concavityGeom.errLine} />

                {/* Mark p_Left, p_Parent, p_Right along p >= 0.5 straight ramp of 0-1 Error */}
                {[
                  { p: concavityGeom.pLeft, label: 'L' },
                  { p: concavityGeom.pParent, label: 'P' },
                  { p: concavityGeom.pRight, label: 'R' },
                ].map(({ p, label }) => {
                  const errY = 1 - Math.max(p, 1 - p);
                  return (
                    <g key={label}>
                      <circle
                        cx={concavityGeom.mapX(p)}
                        cy={concavityGeom.mapY(errY)}
                        r={3.5}
                        fill="var(--accent-danger)"
                        stroke="var(--chart-surface)"
                        strokeWidth={1}
                      />
                      <text
                        x={concavityGeom.mapX(p)}
                        y={concavityGeom.mapY(errY) - 6}
                        textAnchor="middle"
                        fontSize={8.5}
                        fontWeight={700}
                        fill="var(--accent-danger)"
                        fontFamily="var(--font-mono)"
                      >
                        {label}
                      </text>
                    </g>
                  );
                })}

                {[0, 0.5, 1].map((p) => (
                  <text
                    key={p}
                    x={concavityGeom.mapX(p)}
                    y={concavityGeom.H - 6}
                    textAnchor={p === 0 ? 'start' : p === 1 ? 'end' : 'middle'}
                    fontSize={9}
                    fill="var(--chart-label)"
                    fontFamily="var(--font-mono)"
                  >
                    p={p}
                  </text>
                ))}
                <text x={concavityGeom.pad.left - 5} y={concavityGeom.pad.top + 8} textAnchor="end" fontSize={8.5} fill="var(--chart-label)" fontFamily="var(--font-mono)">
                  0.75
                </text>
                <text x={concavityGeom.pad.left - 5} y={concavityGeom.pad.top + concavityGeom.plotH} textAnchor="end" fontSize={8.5} fill="var(--chart-label)" fontFamily="var(--font-mono)">
                  0
                </text>
              </svg>
              <div style={{ fontSize: '0.72rem', color: 'var(--ink-muted)', lineHeight: 1.45, marginTop: '0.2rem' }}>
                红虚线在 <code>p ≥ 0.5</code> 是一条直斜坡，<code>L·P·R</code> 三点共线所以加权平均高度一分不降；蓝/绿线向上拱起，连线永远落在拱顶下方，立刻奖励提纯！
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
