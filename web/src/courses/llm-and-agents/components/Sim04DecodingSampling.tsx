import { useMemo, useState } from 'react';
import { Dices, RotateCcw } from 'lucide-react';
import { DECODING_PRESETS } from '../math/decodingSampling';
import {
  createL04DefaultChallengeInput,
  evaluateL04Challenge,
  LLM_CHALLENGES,
  type L04ChallengeInput,
} from '../math/challenges';
import { ChallengeCard } from '../../../shell/ui/ChallengeCard';
import { MetricCard } from '../../../shell/ui/MetricCard';
import { SliderControl } from '../../../shell/ui/SliderControl';

const CHALLENGE_META = LLM_CHALLENGES[3];

/** Deterministic quasi-random sequence in (0, 1) for SSR-safe step sampling playback */
const QUASI_ROLL_SEQ = [0.64, 0.18, 0.91, 0.42, 0.77, 0.09, 0.84, 0.33, 0.96, 0.53] as const;

const TIER_LABEL = {
  factual: '准确事实',
  plausible: '合理同义',
  'hallucination-tail': '幻觉长尾',
} as const;

const TIER_COLOR = {
  factual: 'var(--accent-positive)',
  plausible: 'var(--accent-primary)',
  'hallucination-tail': 'var(--accent-danger)',
} as const;

export function Sim04DecodingSampling() {
  const [input, setInput] = useState<L04ChallengeInput>(() => createL04DefaultChallengeInput());
  const [rollIdx, setRollIdx] = useState<number>(0);

  const evaluation = useMemo(() => evaluateL04Challenge(input), [input]);
  const res = evaluation.result;

  // Determine which token the current deterministic roll u hits on the final CDF
  const sampledEvent = useMemo(() => {
    const u = QUASI_ROLL_SEQ[rollIdx % QUASI_ROLL_SEQ.length];
    let acc = 0;
    let picked = res.candidates[0];
    for (const c of res.candidates) {
      if (c.finalProb <= 0) continue;
      acc += c.finalProb;
      if (u <= acc + 1e-9) {
        picked = c;
        break;
      }
    }
    return { u, picked, trialNumber: rollIdx + 1 };
  }, [res.candidates, rollIdx]);

  const handleReset = () => {
    setRollIdx(0);
    setInput(createL04DefaultChallengeInput());
  };

  // SVG bar + cumulative probability chart geometry
  const svgW = 700;
  const svgH = 290;
  const pad = { top: 28, right: 48, bottom: 54, left: 48 };
  const plotW = svgW - pad.left - pad.right;
  const plotH = svgH - pad.top - pad.bottom;
  const n = res.candidates.length;
  const slotW = plotW / Math.max(1, n);
  const barW = Math.min(38, slotW * 0.62);
  const maxYProb = Math.max(0.4, ...res.candidates.map((c) => Math.max(c.finalProb, c.tempProb))) * 1.08;
  const mapY = (p: number) => pad.top + plotH * (1 - Math.min(1, p / maxYProb));
  const mapCumY = (cum: number) => pad.top + plotH * (1 - Math.min(1, cum));

  const cutoffIndex = res.candidates.reduce(
    (last, c, idx) => (c.keptAfterTopP ? idx : last),
    0,
  );

  return (
    <section className="sim-card" aria-label="自回归解码与 Temperature / Top-K / Top-P 采样实验室">
      <div className="sim-header">
        <div className="sim-title-group">
          <span className="sim-eyebrow">INTERACTIVE LAB 04 · DECODING &amp; NUCLEUS SAMPLING</span>
          <h3 className="sim-title">解码采样漏斗：Temperature 塑性与 Top-K / Top-P 物理断尾</h3>
        </div>
        <div className="pill-group" role="group" aria-label="解码预设策略">
          {(Object.keys(DECODING_PRESETS) as Array<keyof typeof DECODING_PRESETS>).map((key) => {
            const p = DECODING_PRESETS[key];
            const isMatch =
              Math.abs(input.temperature - p.params.temperature) < 0.06 &&
              input.topK === p.params.topK &&
              Math.abs(input.topP - p.params.topP) < 0.03;
            return (
              <button
                key={key}
                type="button"
                className={`pill-btn ${isMatch ? 'active' : ''}`}
                onClick={() => setInput({ ...p.params })}
              >
                {p.label}
              </button>
            );
          })}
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
          情景：模型正在续写<code>「根据财报第 12 页，该公司 2024 年研发费用占营收比例为 ____」</code>。
          默认 <code>T=1.75</code> 让右侧红色“胡编数字长尾”拿到约 17% 概率！试着把温度降回温和区间（如 0.45）、用 Top-P 截掉长尾，但注意别把 Top-K 锁死成 1（否则会退化成死板贪心复读）。
        </div>

        {/* Sliders */}
        <div className="sim-controls-grid">
          <SliderControl
            id="sim04-temp"
            label="Temperature (温度系数 T)"
            value={input.temperature}
            min={0.05}
            max={2.5}
            step={0.05}
            formatValue={(v) => `T = ${v.toFixed(2)}`}
            helpText="T 越小分布越陡峭集中；T > 1 拉平分布，把低分垃圾词抬进候选池"
            onChange={(v) => setInput((p) => ({ ...p, temperature: v }))}
          />
          <SliderControl
            id="sim04-topk"
            label="Top-K (硬截断保留个数)"
            value={input.topK}
            min={1}
            max={10}
            step={1}
            formatValue={(v) => `Top-${v}`}
            helpText="无论概率多分散，最多只准前 K 个高分词进入采样池（K=1 等价贪心）"
            onChange={(v) => setInput((p) => ({ ...p, topK: v }))}
          />
          <SliderControl
            id="sim04-topp"
            label="Top-P (Nucleus 核采样累积阈值)"
            value={input.topP}
            min={0.1}
            max={1.0}
            step={0.02}
            formatValue={(v) => `P = ${v.toFixed(2)}`}
            helpText="按概率从高到低累加，一旦跨过 P 就一刀砍断后面所有长尾词"
            onChange={(v) => setInput((p) => ({ ...p, topP: v }))}
          />
        </div>

        {/* Interactive Roll / Step Sampler */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.6rem',
            padding: '0.65rem 0.9rem',
            borderRadius: 'var(--radius-md)',
            background:
              sampledEvent.picked?.tier === 'hallucination-tail'
                ? 'var(--accent-danger-soft)'
                : 'var(--bg-subtle)',
            border: `1px solid ${
              sampledEvent.picked?.tier === 'hallucination-tail'
                ? 'var(--accent-danger-border)'
                : 'var(--border-subtle)'
            }`,
          }}
        >
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.5rem' }}>
            <button
              type="button"
              className="btn btn-sm btn-primary"
              onClick={() => setRollIdx((i) => i + 1)}
            >
              <Dices size={14} />
              <span>模拟下一轮随机采样 (第 {sampledEvent.trialNumber} 次)</span>
            </button>
            <button
              type="button"
              className="btn btn-sm btn-secondary"
              onClick={() => setRollIdx(0)}
              disabled={rollIdx === 0}
            >
              <RotateCcw size={13} />
              <span>重置轮次</span>
            </button>
          </div>

          <div className="mono" style={{ fontSize: '0.82rem', color: 'var(--ink-primary)' }}>
            抽奖分位随机数 u={sampledEvent.u.toFixed(2)} → 抽中词元：
            <strong
              style={{
                marginLeft: '0.35rem',
                color: TIER_COLOR[sampledEvent.picked?.tier ?? 'factual'],
              }}
            >
              「{sampledEvent.picked?.token}」({TIER_LABEL[sampledEvent.picked?.tier ?? 'factual']})
            </strong>
          </div>
        </div>

        {/* Metrics */}
        <div className="sim-metrics-grid">
          <MetricCard
            label="准确事实概率质量"
            value={`${(res.factualMass * 100).toFixed(1)}%`}
            hint="18.4% + 约18% 合计占比（目标 ≥ 85.0%）"
            tone={res.factualMass >= 0.85 ? 'positive' : 'warning'}
          />
          <MetricCard
            label="长尾幻觉总风险"
            value={`${(res.hallucinationTailRisk * 100).toFixed(1)}%`}
            hint="捏造数值与跑题套话总概率（目标 ≤ 3.0%）"
            tone={res.hallucinationTailRisk <= 0.03 ? 'positive' : 'danger'}
          />
          <MetricCard
            label="保留候选词 / 信息熵"
            value={`${res.keptCount} 词 · ${res.shannonEntropyBits.toFixed(2)} bits`}
            hint="需 ≥ 2 词且熵 ≥ 0.45 bits 防贪心死板"
            tone={res.keptCount >= 2 && res.shannonEntropyBits >= 0.45 ? 'positive' : 'danger'}
          />
          <MetricCard
            label="贪心复读僵化度"
            value={`${(res.greedyLoopRiskScore * 100).toFixed(0)}%`}
            hint="Top-1 概率 > 85% 后急剧升高，ReAct 中易死循环"
            tone={res.greedyLoopRiskScore > 0.5 ? 'warning' : 'neutral'}
          />
        </div>

        {/* SVG Distribution + Cutoff Chart */}
        <div className="chart-frame">
          <svg
            className="chart-svg"
            viewBox={`0 0 ${svgW} ${svgH}`}
            role="img"
            aria-label="候选词元概率分布与 Top-K Top-P 截断可视化"
          >
            {/* Grid lines */}
            {[0, 0.25, 0.5, 0.75, 1].map((frac) => {
              const pVal = maxYProb * frac;
              const y = mapY(pVal);
              return (
                <g key={frac}>
                  <line
                    x1={pad.left}
                    y1={y}
                    x2={svgW - pad.right}
                    y2={y}
                    stroke="var(--chart-grid)"
                  />
                  <text
                    x={pad.left - 6}
                    y={y + 4}
                    textAnchor="end"
                    fontSize={10}
                    fill="var(--chart-label)"
                    fontFamily="var(--font-mono)"
                  >
                    {(pVal * 100).toFixed(0)}%
                  </text>
                </g>
              );
            })}

            {/* Right axis ticks for cumulative probability line (0..100%) */}
            {[0, 0.5, 1].map((cumFrac) => {
              const y = mapCumY(cumFrac);
              return (
                <text
                  key={`cum-${cumFrac}`}
                  x={svgW - pad.right + 6}
                  y={y + 4}
                  textAnchor="start"
                  fontSize={9.5}
                  fontWeight={600}
                  fill="var(--accent-purple)"
                  fontFamily="var(--font-mono)"
                >
                  {(cumFrac * 100).toFixed(0)}%
                </text>
              );
            })}

            {/* Cutoff vertical boundary */}
            {cutoffIndex < n - 1 && (
              <g>
                <line
                  x1={pad.left + slotW * (cutoffIndex + 1)}
                  y1={pad.top - 8}
                  x2={pad.left + slotW * (cutoffIndex + 1)}
                  y2={pad.top + plotH}
                  stroke="var(--accent-warning)"
                  strokeWidth={1.8}
                  strokeDasharray="5 3"
                />
                <text
                  x={pad.left + slotW * (cutoffIndex + 1) + 5}
                  y={pad.top + 6}
                  fontSize={10}
                  fontWeight={700}
                  fill="var(--accent-warning)"
                >
                  截断线 (留 {res.keptCount} 词) → 右侧清零
                </text>
              </g>
            )}

            {/* Bars: dashed tempProb ghost + solid finalProb */}
            {res.candidates.map((c, idx) => {
              const cx = pad.left + slotW * (idx + 0.5);
              const x = cx - barW / 2;
              const yTemp = mapY(c.tempProb);
              const hTemp = Math.max(2, pad.top + plotH - yTemp);
              const yFinal = mapY(c.finalProb);
              const hFinal = c.finalProb > 0 ? Math.max(2, pad.top + plotH - yFinal) : 0;

              return (
                <g key={c.token}>
                  {/* Pre-cutoff Temperature probability ghost outline */}
                  <rect
                    x={x}
                    y={yTemp}
                    width={barW}
                    height={hTemp}
                    rx={4}
                    fill="none"
                    stroke="var(--border-strong)"
                    strokeDasharray="3 2"
                  />
                  {/* Post-cutoff renormalized probability bar */}
                  {c.finalProb > 0 && (
                    <rect
                      x={x}
                      y={yFinal}
                      width={barW}
                      height={hFinal}
                      rx={4}
                      fill={TIER_COLOR[c.tier]}
                      opacity={0.88}
                    />
                  )}
                  <text
                    x={cx}
                    y={c.finalProb > 0 ? Math.max(14, yFinal - 5) : pad.top + plotH - 6}
                    textAnchor="middle"
                    fontSize={9.5}
                    fontWeight={600}
                    fill={c.finalProb > 0 ? 'var(--ink-primary)' : 'var(--ink-faint)'}
                    fontFamily="var(--font-mono)"
                  >
                    {c.finalProb > 0 ? `${(c.finalProb * 100).toFixed(1)}%` : '0%'}
                  </text>
                  <text
                    x={cx}
                    y={pad.top + plotH + 16}
                    textAnchor="middle"
                    fontSize={10}
                    fontWeight={600}
                    fill="var(--ink-secondary)"
                    fontFamily="var(--font-mono)"
                  >
                    {c.token}
                  </text>
                  <text
                    x={cx}
                    y={pad.top + plotH + 31}
                    textAnchor="middle"
                    fontSize={8.8}
                    fill="var(--ink-muted)"
                  >
                    {c.zhNote}
                  </text>
                </g>
              );
            })}

            {/* Cumulative temperature probability line (right axis 0..100%) */}
            <polyline
              fill="none"
              stroke="var(--accent-purple)"
              strokeWidth={2}
              strokeDasharray="4 3"
              points={res.candidates
                .map((c, idx) => {
                  const cx = pad.left + slotW * (idx + 0.5);
                  return `${cx.toFixed(1)},${mapCumY(c.cumulativeProbAfterTemp).toFixed(1)}`;
                })
                .join(' ')}
            />
          </svg>

          <div className="chart-legend">
            <span className="legend-item">
              <span className="legend-swatch" style={{ background: 'var(--accent-positive)' }} />
              准确事实词元
            </span>
            <span className="legend-item">
              <span className="legend-swatch" style={{ background: 'var(--accent-primary)' }} />
              合理同义表达
            </span>
            <span className="legend-item">
              <span className="legend-swatch" style={{ background: 'var(--accent-danger)' }} />
              长尾幻觉词元
            </span>
            <span className="legend-item">
              <span className="legend-swatch" style={{ background: 'var(--accent-purple)' }} />
              截断前累积概率 (Top-P 依据)
            </span>
          </div>
        </div>

        {/* Breakdown table */}
        <div className="data-table-wrap">
          <table className="data-table" style={{ fontSize: '0.8rem' }}>
            <thead>
              <tr>
                <th>候选 Token</th>
                <th>语义类别</th>
                <th className="num">原始 Logit</th>
                <th className="num">温度缩放后 P</th>
                <th className="num">累积概率</th>
                <th>Top-K / Top-P</th>
                <th className="num">最终重归一化概率</th>
              </tr>
            </thead>
            <tbody>
              {res.candidates.map((c) => (
                <tr key={c.token} style={{ opacity: c.keptAfterTopP ? 1 : 0.55 }}>
                  <td className="mono">
                    <strong>{c.token}</strong>{' '}
                    <span style={{ color: 'var(--ink-muted)', fontSize: '0.75rem' }}>({c.zhNote})</span>
                  </td>
                  <td>
                    <span
                      className={`badge ${
                        c.tier === 'factual'
                          ? 'badge-verified'
                          : c.tier === 'plausible'
                          ? 'badge-info'
                          : 'badge-warn'
                      }`}
                    >
                      {TIER_LABEL[c.tier]}
                    </span>
                  </td>
                  <td className="num mono">{c.logit.toFixed(1)}</td>
                  <td className="num mono">{(c.tempProb * 100).toFixed(1)}%</td>
                  <td className="num mono">{(c.cumulativeProbAfterTemp * 100).toFixed(1)}%</td>
                  <td>
                    {c.keptAfterTopP ? (
                      <span className="badge badge-verified">保留入池</span>
                    ) : !c.keptAfterTopK ? (
                      <span className="badge badge-neutral">Top-K 淘汰</span>
                    ) : (
                      <span className="badge badge-neutral">Top-P 断尾</span>
                    )}
                  </td>
                  <td className="num mono">
                    <strong>{(c.finalProb * 100).toFixed(1)}%</strong>
                  </td>
                </tr>
              ))}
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
