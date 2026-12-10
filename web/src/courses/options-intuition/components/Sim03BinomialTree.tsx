import { useMemo, useState } from 'react';
import { GitFork, RotateCcw } from 'lucide-react';
import { type BinomialNode, priceBinomialCRR } from '../math/binomialTree';
import {
  createL03DefaultChallengeInput,
  evaluateL03Challenge,
  type L03ChallengeInput,
  OPTIONS_CHALLENGES,
} from '../math/challenges';
import { ChallengeCard } from '../../../shell/ui/ChallengeCard';
import { MetricCard } from '../../../shell/ui/MetricCard';
import { SliderControl } from '../../../shell/ui/SliderControl';

const CHALLENGE_META = OPTIONS_CHALLENGES[2];

function TreeLatticeSvg({
  nodes,
  selectedKey,
  onSelectNode,
}: {
  nodes: BinomialNode[][];
  selectedKey: string;
  onSelectNode: (step: number, upMoves: number) => void;
}) {
  const N = Math.max(1, nodes.length - 1);
  const width = 760;
  const height = 340;
  const padX = 72;
  const padY = 44;
  const plotW = width - padX * 2;
  const plotH = height - padY * 2;

  const getPos = (i: number, j: number) => {
    const x = padX + (i / N) * plotW;
    // j = i is top (all up moves), j = 0 is bottom (all down moves)
    const ySpan = plotH * 0.88;
    const centerY = height / 2;
    const offset = (j - i / 2) * (ySpan / Math.max(1, N));
    const y = centerY - offset;
    return { x, y };
  };

  return (
    <svg
      className="chart-svg"
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label="CRR 二叉树价格与对冲节点图"
    >
      {/* Edges */}
      {nodes.slice(0, N).map((level, i) =>
        level.map((_node, j) => {
          const from = getPos(i, j);
          const toUp = getPos(i + 1, j + 1);
          const toDown = getPos(i + 1, j);
          return (
            <g key={`edge-${i}-${j}`}>
              <line
                x1={from.x}
                y1={from.y}
                x2={toUp.x}
                y2={toUp.y}
                stroke="var(--chart-axis)"
                strokeWidth={1.4}
              />
              <line
                x1={from.x}
                y1={from.y}
                x2={toDown.x}
                y2={toDown.y}
                stroke="var(--chart-axis)"
                strokeWidth={1.4}
                strokeDasharray="4 3"
              />
            </g>
          );
        }),
      )}

      {/* Nodes */}
      {nodes.map((level, i) =>
        level.map((node, j) => {
          const { x, y } = getPos(i, j);
          const key = `${i}-${j}`;
          const isSelected = key === selectedKey;
          const isEarly = node.earlyExerciseOptimal;
          const boxW = N >= 5 ? 82 : 94;
          const boxH = N >= 5 ? 36 : 40;
          const fill = isSelected
            ? 'var(--accent-primary-soft)'
            : isEarly
              ? 'var(--accent-warning-soft)'
              : 'var(--bg-surface)';
          const stroke = isSelected
            ? 'var(--accent-primary)'
            : isEarly
              ? 'var(--accent-warning)'
              : 'var(--border-strong)';

          return (
            <g
              key={key}
              onClick={() => onSelectNode(i, j)}
              style={{ cursor: 'pointer' }}
            >
              <rect
                x={x - boxW / 2}
                y={y - boxH / 2}
                width={boxW}
                height={boxH}
                rx={8}
                fill={fill}
                stroke={stroke}
                strokeWidth={isSelected ? 2.2 : 1.3}
              />
              <text
                x={x}
                y={y - 3}
                textAnchor="middle"
                fontSize={N >= 5 ? 9.5 : 10.5}
                fontWeight={600}
                fill="var(--ink-secondary)"
                fontFamily="var(--font-mono)"
              >
                S=${node.spot.toFixed(1)}
              </text>
              <text
                x={x}
                y={y + 11}
                textAnchor="middle"
                fontSize={N >= 5 ? 10 : 11}
                fontWeight={700}
                fill={isEarly ? 'var(--accent-warning)' : 'var(--accent-primary)'}
                fontFamily="var(--font-mono)"
              >
                V=${node.optionValue.toFixed(2)}
                {isEarly ? ' ★' : ''}
              </text>
            </g>
          );
        }),
      )}
    </svg>
  );
}

export function Sim03BinomialTree() {
  const [input, setInput] = useState<L03ChallengeInput>(() => createL03DefaultChallengeInput());
  const [selectedNodeCoord, setSelectedNodeCoord] = useState<{ i: number; j: number }>({
    i: 0,
    j: 0,
  });

  const crr = useMemo(() => priceBinomialCRR(input.type, input), [input]);

  // Keep interactive tree visual <= 5 steps for clean readability even when convergence N=25..100
  const treeSteps = Math.min(5, Math.max(1, input.steps));
  const visualCrr = useMemo(
    () =>
      input.steps <= 5 && crr.nodes
        ? crr
        : priceBinomialCRR(input.type, { ...input, steps: treeSteps }),
    [input, crr, treeSteps],
  );

  const evaluation = useMemo(() => evaluateL03Challenge(input), [input]);

  const visualNodes = visualCrr.nodes ?? [];
  const safeI = Math.min(selectedNodeCoord.i, Math.max(0, visualNodes.length - 2));
  const safeJ = Math.min(selectedNodeCoord.j, safeI);
  const activeNode = visualNodes[safeI]?.[safeJ];
  const childUp = visualNodes[safeI + 1]?.[safeJ + 1];
  const childDown = visualNodes[safeI + 1]?.[safeJ];

  const updatePReal = (nextP: number) => {
    setInput((prev) => ({
      ...prev,
      pReal: nextP,
      verifiedLowPReal: prev.verifiedLowPReal || nextP <= 0.25,
      verifiedHighPReal: prev.verifiedHighPReal || nextP >= 0.75,
    }));
  };

  const handleReset = () => {
    setSelectedNodeCoord({ i: 0, j: 0 });
    setInput(createL03DefaultChallengeInput());
  };

  // Real-world discounted expected payoff at active node (for contrast with no-arb price)
  const realWorldDiscounted =
    activeNode && childUp && childDown
      ? Math.exp(-input.rate * visualCrr.dt) *
        (input.pReal * childUp.optionValue + (1 - input.pReal) * childDown.optionValue)
      : crr.price;

  const repCheckUp =
    activeNode && childUp && activeNode.deltaHedge !== null && activeNode.cashBond !== null
      ? activeNode.deltaHedge * childUp.spot +
        activeNode.cashBond * Math.exp(input.rate * visualCrr.dt)
      : 0;
  const repCheckDown =
    activeNode && childDown && activeNode.deltaHedge !== null && activeNode.cashBond !== null
      ? activeNode.deltaHedge * childDown.spot +
        activeNode.cashBond * Math.exp(input.rate * visualCrr.dt)
      : 0;

  return (
    <section className="sim-card" aria-label="CRR 二叉树复制组合与美式提前行权模拟器">
      <div className="sim-header">
        <div className="sim-title-group">
          <span className="sim-eyebrow">INTERACTIVE LAB 03 · CRR BINOMIAL REPLICATION</span>
          <h3 className="sim-title">CRR 二叉树实验室：无套利复制 vs 主观涨跌概率</h3>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', alignItems: 'center' }}>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => updatePReal(0.2)}
          >
            悲观测试 p=20%
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => updatePReal(0.8)}
          >
            乐观测试 p=80%
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() =>
              setInput((prev) => ({
                ...prev,
                type: 'put',
                style: 'american',
              }))
            }
          >
            切换美式 Put
          </button>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={handleReset}
            title="重置挑战初始状态"
          >
            <RotateCcw size={14} />
            <span>重置</span>
          </button>
        </div>
      </div>

      <div className="sim-body">
        {/* Toggles */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'center' }}>
          <div className="pill-group" role="group" aria-label="期权类型">
            <button
              type="button"
              className={`pill-btn ${input.type === 'call' ? 'active' : ''}`}
              onClick={() => setInput((prev) => ({ ...prev, type: 'call' }))}
            >
              看涨 Call
            </button>
            <button
              type="button"
              className={`pill-btn ${input.type === 'put' ? 'active' : ''}`}
              onClick={() => setInput((prev) => ({ ...prev, type: 'put' }))}
            >
              看跌 Put
            </button>
          </div>

          <div className="pill-group" role="group" aria-label="行权方式">
            <button
              type="button"
              className={`pill-btn ${input.style === 'european' ? 'active' : ''}`}
              onClick={() => setInput((prev) => ({ ...prev, style: 'european' }))}
            >
              欧式 European
            </button>
            <button
              type="button"
              className={`pill-btn ${input.style === 'american' ? 'active' : ''}`}
              onClick={() => setInput((prev) => ({ ...prev, style: 'american' }))}
            >
              美式 American
            </button>
          </div>

          <div className="pill-group" role="group" aria-label="二叉树步数">
            {[1, 3, 5, 25, 100].map((n) => (
              <button
                key={n}
                type="button"
                className={`pill-btn ${input.steps === n ? 'active' : ''}`}
                onClick={() => setInput((prev) => ({ ...prev, steps: n }))}
              >
                {n} 步
              </button>
            ))}
          </div>
        </div>

        {/* Sliders */}
        <div className="sim-controls-grid">
          <SliderControl
            id="sim03-preal"
            label="你的主观真实上涨概率 p_real"
            value={Math.round(input.pReal * 100)}
            min={10}
            max={90}
            step={5}
            formatValue={(v) => `${v}%`}
            helpText={`风险中性概率 p* 锁定为 ${(crr.pRiskNeutral * 100).toFixed(1)}%（与 p_real 无关！）`}
            onChange={(v) => updatePReal(v / 100)}
          />
          <SliderControl
            id="sim03-spot"
            label="标的现价 S"
            value={input.spot}
            min={70}
            max={130}
            step={2}
            formatValue={(v) => `$${v}`}
            onChange={(v) => setInput((prev) => ({ ...prev, spot: v }))}
          />
          <SliderControl
            id="sim03-rate"
            label="无风险利率 r"
            value={Math.round(input.rate * 100)}
            min={0}
            max={12}
            step={1}
            formatValue={(v) => `${v}%`}
            helpText="r > 0 时深实值美式 Put 才愿提前拿现金生息"
            onChange={(v) => setInput((prev) => ({ ...prev, rate: v / 100 }))}
          />
          <SliderControl
            id="sim03-vol"
            label="年化波动率 σ"
            value={Math.round(input.vol * 100)}
            min={10}
            max={60}
            step={2}
            formatValue={(v) => `${v}%`}
            helpText={`上涨因子 u=${crr.u.toFixed(3)}, 下跌 d=${crr.d.toFixed(3)}`}
            onChange={(v) => setInput((prev) => ({ ...prev, vol: v / 100 }))}
          />
        </div>

        {/* Lattice Visualization */}
        <div className="chart-frame">
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '0.5rem',
              marginBottom: '0.4rem',
              fontSize: '0.8rem',
              color: 'var(--ink-secondary)',
            }}
          >
            <span>
              <GitFork size={14} style={{ verticalAlign: 'middle', marginRight: 5 }} />
              点击树上任意非终点节点查看复制组合 (Δ, B)；带 <strong>★</strong> 为美式最优提前行权节点
            </span>
            {input.steps > 5 && (
              <span className="badge badge-info">
                当前展示前 {treeSteps} 步示意网格（下方定价按 N={input.steps} 步精确计算）
              </span>
            )}
          </div>
          <TreeLatticeSvg
            nodes={visualNodes}
            selectedKey={`${safeI}-${safeJ}`}
            onSelectNode={(i, j) => {
              if (i < visualNodes.length - 1) {
                setSelectedNodeCoord({ i, j });
              }
            }}
          />
        </div>

        {/* Metrics */}
        <div className="sim-metrics-grid">
          <MetricCard
            label={`CRR ${input.steps} 步期权价格`}
            value={`$${crr.price.toFixed(3)}`}
            hint={`连续极限 BSM 欧式价：$${crr.bsmReferencePrice.toFixed(3)}（收敛差 $${crr.convergenceError.toFixed(4)}）`}
            tone={crr.arbitrageFree ? 'positive' : 'danger'}
          />
          <MetricCard
            label="美式提前行权溢价"
            value={`+$${crr.earlyExercisePremium.toFixed(3)}`}
            hint={`欧式 $${crr.europeanPrice.toFixed(3)} vs 美式 $${crr.americanPrice.toFixed(3)}`}
            tone={crr.earlyExercisePremium > 0 ? 'warning' : 'neutral'}
          />
          <MetricCard
            label="无套利状态校验"
            value={crr.arbitrageFree ? '成立 (d < R < u)' : '破坏无套利！'}
            hint={`d=${crr.d.toFixed(3)} < R=${Math.exp(input.rate * crr.dt).toFixed(3)} < u=${crr.u.toFixed(3)}`}
            tone={crr.arbitrageFree ? 'positive' : 'danger'}
          />
          <MetricCard
            label="主观期望折现 vs 唯一复制价"
            value={`$${realWorldDiscounted.toFixed(2)} vs $${(activeNode?.optionValue ?? crr.price).toFixed(2)}`}
            hint="不管你赌涨概率是 20% 还是 80%，复制成本纹丝不动"
            tone="neutral"
          />
        </div>

        {/* Active Node Replication Proof */}
        {activeNode && childUp && childDown && (
          <div className="sim-insight">
            <strong>节点 (步 {safeI}, 涨 {safeJ} 次) 复制组合验算：</strong>
            <br />
            当前股价 <code>${activeNode.spot.toFixed(2)}</code>，下一步可能涨至{' '}
            <code>${childUp.spot.toFixed(2)}</code>（期权值 <code>${childUp.optionValue.toFixed(2)}</code>）或跌至{' '}
            <code>${childDown.spot.toFixed(2)}</code>（期权值 <code>${childDown.optionValue.toFixed(2)}</code>）。
            <br />
            只需持有{' '}
            <code>
              Δ = {(activeNode.deltaHedge ?? 0).toFixed(4)} 股
            </code>{' '}
            + 无风险债券{' '}
            <code>
              B = {(activeNode.cashBond ?? 0) >= 0 ? '+' : '-'}$
              {Math.abs(activeNode.cashBond ?? 0).toFixed(2)}
            </code>
            ：上涨时组合值 <code>${repCheckUp.toFixed(2)}</code>，下跌时组合值{' '}
            <code>${repCheckDown.toFixed(2)}</code>——<strong>100% 精准咬合两分支，与主观概率 p_real 无关！</strong>
          </div>
        )}

        <ChallengeCard
          courseSlug="options-intuition"
          lessonId={CHALLENGE_META.lessonId}
          challengeId={CHALLENGE_META.challengeId}
          title={CHALLENGE_META.title}
          goal={CHALLENGE_META.goal}
          isSolved={evaluation.isSolved}
          hint={CHALLENGE_META.hint}
          insightSummary={CHALLENGE_META.insightSummary}
          checklist={evaluation.checklist}
          progressLabel={evaluation.progressLabel}
          onResetChallenge={handleReset}
        />
      </div>
    </section>
  );
}
