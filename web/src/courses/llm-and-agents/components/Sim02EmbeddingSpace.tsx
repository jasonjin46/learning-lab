import { useMemo, useState } from 'react';
import { Compass, Scale } from 'lucide-react';
import {
  projectTo2D,
  SEMANTIC_VOCABULARY,
  type SemanticWord,
} from '../math/embeddingSpace';
import {
  createL02DefaultChallengeInput,
  evaluateL02Challenge,
  LLM_CHALLENGES,
  type L02ChallengeInput,
} from '../math/challenges';
import { ChallengeCard } from '../../../shell/ui/ChallengeCard';
import { MetricCard } from '../../../shell/ui/MetricCard';
import { SliderControl } from '../../../shell/ui/SliderControl';

const CHALLENGE_META = LLM_CHALLENGES[1];

const CATEGORY_COLOR: Record<SemanticWord['category'], string> = {
  royalty: 'var(--accent-purple)',
  gender: 'var(--accent-primary)',
  tech: 'var(--accent-positive)',
  'antonym-trap': 'var(--accent-danger)',
};

const CATEGORY_LABEL: Record<SemanticWord['category'], string> = {
  royalty: '皇室/权力词簇',
  gender: '性别轴词簇',
  tech: 'AI 技术词簇',
  'antonym-trap': '反义词高余弦陷阱',
};

export function Sim02EmbeddingSpace() {
  const [input, setInput] = useState<L02ChallengeInput>(() => createL02DefaultChallengeInput());
  const [showAntonymLines, setShowAntonymLines] = useState(true);

  const evaluation = useMemo(() => evaluateL02Challenge(input), [input]);
  const res = evaluation.result;

  const queenEntry = res.rankedNeighbors.find((n) => n.word.id === 'queen');
  const monarchEntry = res.rankedNeighbors.find((n) => n.word.id === 'monarch');
  const maxIdentityErr = useMemo(
    () => Math.max(...res.rankedNeighbors.map((n) => n.normalizedL2SquaredIdentityError)),
    [res.rankedNeighbors],
  );

  // 2D projection coordinates for SVG plot
  const plotData = useMemo(() => {
    const baseWord = SEMANTIC_VOCABULARY.find((w) => w.id === input.baseWordId) ?? SEMANTIC_VOCABULARY[0];
    const subWord = SEMANTIC_VOCABULARY.find((w) => w.id === input.subtractWordId) ?? SEMANTIC_VOCABULARY[4];
    const addWord = SEMANTIC_VOCABULARY.find((w) => w.id === input.addWordId) ?? SEMANTIC_VOCABULARY[5];

    const points = SEMANTIC_VOCABULARY.map((w) => ({
      word: w,
      pos: projectTo2D(w.vector),
    }));

    const basePos = projectTo2D(baseWord.vector);
    const subPos = projectTo2D(subWord.vector);
    const addPos = projectTo2D(addWord.vector);
    const targetPos = res.target2D;
    const topHitItem = points.find((p) => p.word.id === res.topHitId);

    const allX = [...points.map((p) => p.pos.x), targetPos.x];
    const allY = [...points.map((p) => p.pos.y), targetPos.y];
    const minX = Math.min(-1.2, ...allX) - 0.25;
    const maxX = Math.max(2.6, ...allX) + 0.35;
    const minY = Math.min(-1.2, ...allY) - 0.25;
    const maxY = Math.max(1.2, ...allY) + 0.25;

    const svgW = 660;
    const svgH = 340;
    const pad = { top: 24, right: 32, bottom: 28, left: 42 };
    const mapX = (x: number) =>
      pad.left + ((x - minX) / Math.max(0.01, maxX - minX)) * (svgW - pad.left - pad.right);
    const mapY = (y: number) =>
      pad.top + (1 - (y - minY) / Math.max(0.01, maxY - minY)) * (svgH - pad.top - pad.bottom);

    return {
      svgW,
      svgH,
      pad,
      points,
      baseWord,
      subWord,
      addWord,
      basePos,
      subPos,
      addPos,
      targetPos,
      topHitItem,
      mapX,
      mapY,
    };
  }, [input.baseWordId, input.subtractWordId, input.addWordId, res.target2D, res.topHitId]);

  const handleReset = () => {
    setInput(createL02DefaultChallengeInput());
  };

  const applyPreset = (kind: 'dilemma' | 'solved' | 'tech-demo') => {
    if (kind === 'dilemma') {
      setInput(createL02DefaultChallengeInput());
    } else if (kind === 'solved') {
      setInput({
        baseWordId: 'king',
        subtractWordId: 'man',
        addWordId: 'woman',
        addScale: 1.0,
        useL2Normalization: true,
        metric: 'cosine',
      });
    } else {
      setInput({
        baseWordId: 'prince',
        subtractWordId: 'man',
        addWordId: 'woman',
        addScale: 1.0,
        useL2Normalization: true,
        metric: 'cosine',
      });
    }
  };

  return (
    <section className="sim-card" aria-label="词向量语义空间与余弦相似度实验室">
      <div className="sim-header">
        <div className="sim-title-group">
          <span className="sim-eyebrow">INTERACTIVE LAB 02 · EMBEDDING GEOMETRY &amp; MIPS</span>
          <h3 className="sim-title">语义几何实验室：向量代数、模长劫持与反义词陷阱</h3>
        </div>
        <div className="pill-group" role="group" aria-label="场景预设">
          <button
            type="button"
            className={`pill-btn ${
              !input.useL2Normalization && input.metric === 'dot' && input.addScale < 0.5 ? 'active' : ''
            }`}
            onClick={() => applyPreset('dilemma')}
          >
            默认翻车态 (monarch 劫持)
          </button>
          <button
            type="button"
            className={`pill-btn ${
              input.useL2Normalization && input.baseWordId === 'king' && input.addScale === 1 ? 'active' : ''
            }`}
            onClick={() => applyPreset('solved')}
          >
            单位化精准命中 queen
          </button>
          <button
            type="button"
            className={`pill-btn ${input.baseWordId === 'prince' ? 'active' : ''}`}
            onClick={() => applyPreset('tech-demo')}
          >
            类比探索 (prince → princess)
          </button>
        </div>
      </div>

      <div className="sim-body">
        <div
          style={{
            padding: '0.65rem 0.9rem',
            borderRadius: 'var(--radius-md)',
            background: 'var(--accent-primary-soft)',
            border: '1px solid var(--accent-primary-border)',
            fontSize: '0.84rem',
            color: 'var(--ink-secondary)',
            lineHeight: 1.55,
          }}
        >
          <strong style={{ color: 'var(--accent-primary)' }}>推荐先这样玩：</strong>
          先看为什么当前 Top-1 居然被 <code>monarch</code>（模长超大）抢走！试着把「偏移向量权重 (addScale)」推到 <code>1.00×</code> 并点击开启「L2 向量单位化」，观察目标红星如何跨过性别轴精准落到 <code>queen</code> 身上，同时留意图表右下角 <code>love</code> 与 <code>hate</code> 的余弦分数有多惊人。
        </div>

        {/* Formula selector */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            gap: '0.5rem',
            padding: '0.7rem 0.9rem',
            borderRadius: 'var(--radius-md)',
            background: 'var(--bg-subtle)',
            border: '1px solid var(--border-subtle)',
          }}
        >
          <span className="mono" style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--ink-primary)' }}>
            语义运算：
          </span>
          <select
            aria-label="基准词 Base"
            value={input.baseWordId}
            onChange={(e) => setInput((p) => ({ ...p, baseWordId: e.target.value }))}
            style={{
              padding: '0.32rem 0.5rem',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--border-strong)',
              background: 'var(--bg-surface)',
              color: 'var(--ink-primary)',
              fontFamily: 'var(--font-mono)',
              fontSize: '0.82rem',
            }}
          >
            {SEMANTIC_VOCABULARY.map((w) => (
              <option key={w.id} value={w.id}>
                {w.label} ({w.zhLabel})
              </option>
            ))}
          </select>
          <span className="mono" style={{ fontWeight: 700, color: 'var(--accent-danger)' }}>−</span>
          <select
            aria-label="减去词 Subtract"
            value={input.subtractWordId}
            onChange={(e) => setInput((p) => ({ ...p, subtractWordId: e.target.value }))}
            style={{
              padding: '0.32rem 0.5rem',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--border-strong)',
              background: 'var(--bg-surface)',
              color: 'var(--ink-primary)',
              fontFamily: 'var(--font-mono)',
              fontSize: '0.82rem',
            }}
          >
            {SEMANTIC_VOCABULARY.map((w) => (
              <option key={w.id} value={w.id}>
                {w.label} ({w.zhLabel})
              </option>
            ))}
          </select>
          <span className="mono" style={{ fontWeight: 700, color: 'var(--accent-positive)' }}>+</span>
          <select
            aria-label="加上词 Add"
            value={input.addWordId}
            onChange={(e) => setInput((p) => ({ ...p, addWordId: e.target.value }))}
            style={{
              padding: '0.32rem 0.5rem',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--border-strong)',
              background: 'var(--bg-surface)',
              color: 'var(--ink-primary)',
              fontFamily: 'var(--font-mono)',
              fontSize: '0.82rem',
            }}
          >
            {SEMANTIC_VOCABULARY.map((w) => (
              <option key={w.id} value={w.id}>
                {w.label} ({w.zhLabel})
              </option>
            ))}
          </select>
        </div>

        {/* Sliders & Toggles */}
        <div className="sim-controls-grid">
          <SliderControl
            id="sim02-add-scale"
            label="偏移向量权重 (addScale)"
            value={input.addScale}
            min={0}
            max={1.5}
            step={0.05}
            formatValue={(v) => `${v.toFixed(2)}×`}
            helpText="1.00× 代表完整加上 (woman − man) 的性别偏移向量"
            onChange={(v) => setInput((p) => ({ ...p, addScale: v }))}
          />

          <div className="slider-field" style={{ justifyContent: 'center', gap: '0.5rem' }}>
            <span className="slider-label">距离度量与归一化开关</span>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
              <button
                type="button"
                className={`toggle-chip ${input.useL2Normalization ? 'positive-on' : 'danger-on'}`}
                onClick={() => setInput((p) => ({ ...p, useL2Normalization: !p.useL2Normalization }))}
              >
                <Scale size={14} />
                <span>
                  {input.useL2Normalization ? 'L2 向量单位化：已开启 (‖v‖=1)' : 'L2 向量单位化：关闭 (受模长影响)'}
                </span>
              </button>

              <div className="pill-group" role="group" aria-label="相似度指标">
                <button
                  type="button"
                  className={`pill-btn ${input.metric === 'cosine' ? 'active' : ''}`}
                  onClick={() => setInput((p) => ({ ...p, metric: 'cosine' }))}
                >
                  Cosine 余弦夹角
                </button>
                <button
                  type="button"
                  className={`pill-btn ${input.metric === 'dot' ? 'active' : ''}`}
                  onClick={() => setInput((p) => ({ ...p, metric: 'dot' }))}
                >
                  Dot 内积 (MIPS)
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Live Metrics */}
        <div className="sim-metrics-grid">
          <MetricCard
            label="最近邻第 1 名 (Top-1)"
            value={res.topHitId}
            hint={`queen 当前排第 ${res.queenRank} 名`}
            tone={res.topHitId === 'queen' ? 'positive' : 'danger'}
          />
          <MetricCard
            label="queen 余弦相似度"
            value={(queenEntry?.cosineSimilarity ?? 0).toFixed(3)}
            hint={`领先第 2 名优势：${res.queenMarginOverSecond >= 0 ? '+' : ''}${res.queenMarginOverSecond.toFixed(3)}`}
            tone={(queenEntry?.cosineSimilarity ?? 0) >= 0.95 && res.queenMarginOverSecond >= 0.1 ? 'positive' : 'warning'}
          />
          <MetricCard
            label="反义词陷阱：love vs hate"
            value={`cos = ${res.loveHateCosine.toFixed(3)}`}
            hint="语境高度共现导致方向接近，但语义完全相反"
            tone="warning"
          />
          <MetricCard
            label="L2² = 2 − 2cos(θ) 误差"
            value={maxIdentityErr.toExponential(1)}
            hint="单位球面上 MIPS 与最小欧氏距离严格等价"
            tone="neutral"
          />
        </div>

        {/* Interactive 2D Semantic Projection Map */}
        <div className="chart-frame">
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '0.5rem',
              marginBottom: '0.4rem',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem', fontWeight: 700, color: 'var(--ink-primary)' }}>
              <Compass size={15} />
              <span>8 维语义空间 2D 投影图（横轴：皇室/抽象 vs 技术；纵轴：性别轴）</span>
            </div>
            <button
              type="button"
              className={`toggle-chip ${showAntonymLines ? 'on' : ''}`}
              onClick={() => setShowAntonymLines((v) => !v)}
            >
              <span>{showAntonymLines ? '高亮 love/hate 反义陷阱：开' : '高亮 love/hate 反义陷阱：关'}</span>
            </button>
          </div>

          <svg
            className="chart-svg"
            viewBox={`0 0 ${plotData.svgW} ${plotData.svgH}`}
            role="img"
            aria-label="词向量语义空间二维投影与向量运算轨迹"
          >
            <defs>
              <marker id="sim02-arrow" markerWidth="8" markerHeight="8" refX="7" refY="3.5" orient="auto">
                <polygon points="0 0, 8 3.5, 0 7" fill="var(--accent-primary)" />
              </marker>
            </defs>

            {/* Axis zero lines */}
            <line
              x1={plotData.pad.left}
              y1={plotData.mapY(0)}
              x2={plotData.svgW - plotData.pad.right}
              y2={plotData.mapY(0)}
              stroke="var(--chart-grid)"
              strokeDasharray="4 4"
            />
            <line
              x1={plotData.mapX(0)}
              y1={plotData.pad.top}
              x2={plotData.mapX(0)}
              y2={plotData.svgH - plotData.pad.bottom}
              stroke="var(--chart-grid)"
              strokeDasharray="4 4"
            />

            {/* Antonym trap highlight */}
            {showAntonymLines && (() => {
              const lovePt = plotData.points.find((p) => p.word.id === 'love');
              const hatePt = plotData.points.find((p) => p.word.id === 'hate');
              if (!lovePt || !hatePt) return null;
              const mx = (plotData.mapX(lovePt.pos.x) + plotData.mapX(hatePt.pos.x)) / 2;
              const my = (plotData.mapY(lovePt.pos.y) + plotData.mapY(hatePt.pos.y)) / 2;
              const badgeX = mx + 26;
              return (
                <g>
                  <line
                    x1={plotData.mapX(lovePt.pos.x)}
                    y1={plotData.mapY(lovePt.pos.y)}
                    x2={plotData.mapX(hatePt.pos.x)}
                    y2={plotData.mapY(hatePt.pos.y)}
                    stroke="var(--accent-danger)"
                    strokeWidth={2}
                    strokeDasharray="3 3"
                  />
                  <line
                    x1={mx + 6}
                    y1={my}
                    x2={badgeX - 3}
                    y2={my}
                    stroke="var(--accent-danger)"
                    strokeWidth={1.2}
                    strokeDasharray="2 2"
                  />
                  <rect
                    x={badgeX - 4}
                    y={my - 9}
                    width={92}
                    height={17}
                    rx={4}
                    fill="var(--chart-surface)"
                    stroke="var(--accent-danger-border)"
                    strokeWidth={1}
                  />
                  <text
                    x={badgeX + 1}
                    y={my + 3}
                    fontSize={10}
                    fontWeight={600}
                    fill="var(--accent-danger)"
                  >
                    反义高余弦 {res.loveHateCosine.toFixed(2)}
                  </text>
                </g>
              );
            })()}

            {/* Gender analogy reference dashed vector (man -> woman) */}
            <line
              x1={plotData.mapX(plotData.subPos.x)}
              y1={plotData.mapY(plotData.subPos.y)}
              x2={plotData.mapX(plotData.addPos.x)}
              y2={plotData.mapY(plotData.addPos.y)}
              stroke="var(--accent-positive)"
              strokeWidth={1.6}
              strokeDasharray="5 3"
              opacity={0.75}
            />

            {/* Active arithmetic vector from base -> target */}
            <line
              x1={plotData.mapX(plotData.basePos.x)}
              y1={plotData.mapY(plotData.basePos.y)}
              x2={plotData.mapX(plotData.targetPos.x)}
              y2={plotData.mapY(plotData.targetPos.y)}
              stroke="var(--accent-primary)"
              strokeWidth={2.5}
              markerEnd="url(#sim02-arrow)"
            />

            {/* Top-hit dashed halo */}
            {plotData.topHitItem && (
              <circle
                cx={plotData.mapX(plotData.topHitItem.pos.x)}
                cy={plotData.mapY(plotData.topHitItem.pos.y)}
                r={15}
                fill="none"
                stroke={res.topHitId === 'queen' ? 'var(--accent-positive)' : 'var(--accent-danger)'}
                strokeWidth={2}
                strokeDasharray="3 2"
              />
            )}

            {/* Vocabulary points */}
            {plotData.points.map(({ word, pos }) => {
              const cx = plotData.mapX(pos.x);
              const cy = plotData.mapY(pos.y);
              const isMonarch = word.id === 'monarch';
              const r = isMonarch && !input.useL2Normalization ? 9 : 6;
              const labelOffset: Record<string, { dx: number; dy: number; anchor?: 'start' | 'middle' | 'end' }> = {
                transformer: { dx: 0, dy: -12, anchor: 'middle' },
                attention: { dx: 4, dy: 18, anchor: 'start' },
                love: { dx: 0, dy: -12, anchor: 'middle' },
                hate: { dx: 0, dy: 18, anchor: 'middle' },
                monarch: { dx: -12, dy: 4, anchor: 'end' },
                duke: { dx: -9, dy: 4, anchor: 'end' },
                king: { dx: 9, dy: 5, anchor: 'start' },
              };
              const off = labelOffset[word.id] ?? { dx: 8, dy: 3, anchor: 'start' as const };
              return (
                <g key={word.id}>
                  <circle
                    cx={cx}
                    cy={cy}
                    r={r}
                    fill={CATEGORY_COLOR[word.category]}
                    stroke="var(--bg-surface)"
                    strokeWidth={1.5}
                  />
                  <text
                    x={cx + off.dx}
                    y={cy + off.dy}
                    textAnchor={off.anchor ?? 'start'}
                    fontSize={11}
                    fontWeight={word.id === res.topHitId || word.id === 'queen' ? 700 : 500}
                    fill="var(--ink-primary)"
                    fontFamily="var(--font-mono)"
                  >
                    {word.label}
                  </text>
                </g>
              );
            })}

            {/* Computed Target Vector marker */}
            <g>
              <circle
                cx={plotData.mapX(plotData.targetPos.x)}
                cy={plotData.mapY(plotData.targetPos.y)}
                r={6.5}
                fill="var(--accent-warning)"
                stroke="var(--ink-primary)"
                strokeWidth={1.5}
              />
              <text
                x={plotData.mapX(plotData.targetPos.x) - 8}
                y={plotData.mapY(plotData.targetPos.y) - 10}
                textAnchor="end"
                fontSize={11}
                fontWeight={700}
                fill="var(--accent-warning)"
              >
                计算目标向量★
              </text>
            </g>
          </svg>

          <div className="chart-legend">
            {(Object.keys(CATEGORY_COLOR) as Array<SemanticWord['category']>).map((cat) => (
              <span key={cat} className="legend-item">
                <span className="legend-swatch" style={{ background: CATEGORY_COLOR[cat] }} />
                {CATEGORY_LABEL[cat]}
              </span>
            ))}
            <span className="legend-item">
              <span className="legend-swatch" style={{ background: 'var(--accent-warning)' }} />
              算术目标向量
            </span>
          </div>
        </div>

        {/* Nearest neighbor table */}
        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>排名</th>
                <th>候选词</th>
                <th className="num">Cosine 相似度</th>
                <th className="num">Dot 内积 (MIPS)</th>
                <th className="num">L2 欧氏距离</th>
                <th>状态诊断</th>
              </tr>
            </thead>
            <tbody>
              {res.rankedNeighbors.slice(0, 6).map((item, idx) => {
                const isTop = idx === 0;
                const isQueen = item.word.id === 'queen';
                const isMonarchTrap = item.word.id === 'monarch' && isTop && !input.useL2Normalization;
                return (
                  <tr
                    key={item.word.id}
                    style={{
                      background: isQueen && isTop
                        ? 'var(--accent-positive-soft)'
                        : isMonarchTrap
                        ? 'var(--accent-danger-soft)'
                        : undefined,
                    }}
                  >
                    <td className="mono">#{idx + 1}</td>
                    <td>
                      <strong className="mono">{item.word.label}</strong>{' '}
                      <span style={{ fontSize: '0.78rem', color: 'var(--ink-muted)' }}>
                        ({item.word.zhLabel})
                      </span>
                    </td>
                    <td className="num mono">{item.cosineSimilarity.toFixed(4)}</td>
                    <td className="num mono">{item.rawDotProduct.toFixed(4)}</td>
                    <td className="num mono">{item.l2Distance.toFixed(4)}</td>
                    <td>
                      {isQueen && isTop ? (
                        <span className="badge badge-verified">精准命中</span>
                      ) : isMonarchTrap ? (
                        <span className="badge badge-warn">
                          模长过大劫持排名 (Dot={monarchEntry?.rawDotProduct.toFixed(2)})
                        </span>
                      ) : item.word.category === 'antonym-trap' ? (
                        <span className="badge badge-neutral">情感词簇</span>
                      ) : (
                        <span style={{ fontSize: '0.78rem', color: 'var(--ink-muted)' }}>候选近邻</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <ChallengeCard
          courseSlug="llm-and-agents"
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
