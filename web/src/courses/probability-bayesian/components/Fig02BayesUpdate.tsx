import { FigureCard, FigureStack } from '../../../shell/ui/FigureCard';
import { runSequentialBayes } from '../math/bayesUpdate';

// Figure 1: Sequential odds multiplication overturning 1% prior (1:99) -> >90%
const CHAIN_RESULT = runSequentialBayes({
  prior: 0.01,
  observations: [
    { label: '独立证据 1', likelihoodRatio: 10 },
    { label: '独立证据 2', likelihoodRatio: 10 },
    { label: '独立证据 3', likelihoodRatio: 9 },
  ],
});

// Figure 2: Strong skeptical prior (1:99 = 1%) vs Neutral prior (1:1 = 50%) under 6 independent LR=4 evidences
const SIX_OBS = Array.from({ length: 6 }, (_, i) => ({
  label: `E${i + 1}`,
  likelihoodRatio: 4,
}));
const STRONG_PRIOR_CURVE = runSequentialBayes({ prior: 0.01, observations: SIX_OBS });
const NEUTRAL_PRIOR_CURVE = runSequentialBayes({ prior: 0.5, observations: SIX_OBS });

function formatOdds(p: number): string {
  const odds = p / (1 - p);
  if (odds < 0.02) return '1 : 99';
  if (odds < 0.5) return `${(odds * 99).toFixed(0)} : 99`;
  if (odds < 1.5) return `${(odds * 99).toFixed(0)} : 99`;
  return `${odds.toFixed(1)} : 1`;
}

export function Fig02BayesUpdate() {
  // Chart 1 data nodes
  const chainNodes = [
    {
      step: '起点 · 先验',
      prob: CHAIN_RESULT.initialPrior,
      oddsLabel: '1 : 99',
      db: 10 * Math.log10(CHAIN_RESULT.initialPrior / (1 - CHAIN_RESULT.initialPrior)),
      lrFromPrev: null as number | null,
      dbAdd: null as number | null,
    },
    ...CHAIN_RESULT.steps.map((s) => ({
      step: `第 ${s.stepIndex} 步后验`,
      prob: s.posteriorH1,
      oddsLabel: formatOdds(s.posteriorH1),
      db: 10 * Math.log10(s.posteriorH1 / (1 - s.posteriorH1)),
      lrFromPrev: s.stepBayesFactor,
      dbAdd: s.decibansAdded,
    })),
  ];

  // Chart 2 coordinates (viewBox 0 0 720 326)
  const plotL = 68;
  const plotR = 678;
  const plotT = 44;
  const plotB = 252;
  const xAt = (k: number) => plotL + (k / 6) * (plotR - plotL);
  const yAt = (p: number) => plotB - p * (plotB - plotT);

  const neutralPts = NEUTRAL_PRIOR_CURVE.posteriorHistory
    .map((p, k) => `${xAt(k).toFixed(1)},${yAt(p).toFixed(1)}`)
    .join(' ');
  const strongPts = STRONG_PRIOR_CURVE.posteriorHistory
    .map((p, k) => `${xAt(k).toFixed(1)},${yAt(p).toFixed(1)}`)
    .join(' ');

  // Shaded polygon between neutral and strong prior curves
  const gapPolygon = [
    ...NEUTRAL_PRIOR_CURVE.posteriorHistory.map((p, k) => `${xAt(k).toFixed(1)},${yAt(p).toFixed(1)}`),
    ...[...STRONG_PRIOR_CURVE.posteriorHistory]
      .reverse()
      .map((p, ri) => `${xAt(6 - ri).toFixed(1)},${yAt(p).toFixed(1)}`),
  ].join(' ');

  return (
    <FigureStack>
      <FigureCard
        eyebrow="FIG 02-A · SEQUENTIAL ODDS MULTIPLICATION & TURING DECIBANS"
        title="贝叶斯赔率连乘链：后验赔率 = 先验赔率 × LR₁ × LR₂ × LR₃"
        caption={`将 1% 强怀疑先验（赔率 1:99，对数赔率 -20.0 dB）逆转至 90% 以上，累计似然比至少需达 891 倍（+29.5 dB）。在概率空间中跃迁呈非线性 S 型（1.0% → 9.2% → 50.3% → 90.1%），而在图灵分贝空间中每条独立证据仅是等距线性相加。`}
        footnote="公式：Odds(H₁ | E₁…Eₙ) = Odds(H₁) × ∏ LRᵢ；图灵分贝 ΔdB = 10·log₁₀(LRᵢ)。前提：各条证据在给定假设下条件独立。[Doc01-ThinkBayes2, Ch.2 & Ch.6]"
      >
        <svg viewBox="0 0 720 320" role="img" aria-label="贝叶斯赔率形式连乘链与图灵分贝序贯更新阶梯图">
          <defs>
            <marker
              id="pb-f02a-arrow"
              viewBox="0 0 10 10"
              refX="8.5"
              refY="5"
              markerWidth="6.5"
              markerHeight="6.5"
              orient="auto-start-reverse"
            >
              <path d="M 0 1.2 L 9 5 L 0 8.8 z" fill="var(--accent-primary)" />
            </marker>
          </defs>

          {/* Top Section: 4 Odds Multiplication Step Cards */}
          {chainNodes.map((node, i) => {
            const bx = 18 + i * 176;
            const bw = 152;
            const isFinal = i === 3;
            const stroke = isFinal
              ? 'var(--accent-positive)'
              : i === 0
                ? 'var(--border-strong)'
                : 'var(--accent-primary-border)';
            const headerFill = isFinal
              ? 'var(--accent-positive-soft)'
              : i === 0
                ? 'var(--bg-subtle)'
                : 'var(--accent-primary-soft)';
            const headerFg = isFinal
              ? 'var(--accent-positive)'
              : i === 0
                ? 'var(--ink-secondary)'
                : 'var(--accent-primary)';

            return (
              <g key={node.step}>
                <rect
                  x={bx}
                  y="24"
                  width={bw}
                  height="118"
                  rx="10"
                  fill="var(--bg-surface)"
                  stroke={stroke}
                  strokeWidth="1.5"
                />
                <rect x={bx} y="24" width={bw} height="26" rx="10" fill={headerFill} />
                <rect x={bx} y="38" width={bw} height="12" fill={headerFill} />
                <text x={bx + bw / 2} y="41" textAnchor="middle" fontSize="10.8" fontWeight="700" fill={headerFg}>
                  {node.step}
                </text>

                <text x={bx + bw / 2} y="74" textAnchor="middle" fontSize="17" fontWeight="700" fill={isFinal ? 'var(--accent-positive)' : 'var(--ink-primary)'}>
                  {(node.prob * 100).toFixed(1)}%
                </text>
                <text x={bx + bw / 2} y="97" textAnchor="middle" fontSize="11.2" fontWeight="600" fill="var(--ink-secondary)">
                  赔率 {node.oddsLabel}
                </text>
                <rect
                  x={bx + 18}
                  y="108"
                  width={bw - 36}
                  height="22"
                  rx="11"
                  fill="var(--bg-subtle)"
                  stroke="var(--border-strong)"
                />
                <text x={bx + bw / 2} y="123" textAnchor="middle" fontSize="10.5" fontWeight="700" fill={node.db >= 0 ? 'var(--accent-positive)' : 'var(--ink-muted)'}>
                  {node.db >= 0 ? `+${node.db.toFixed(1)} dB` : `${node.db.toFixed(1)} dB`}
                </text>

                {/* Arrow from previous node */}
                {i > 0 && node.lrFromPrev !== null && (
                  <g>
                    <line
                      x1={bx - 24}
                      y1="82"
                      x2={bx - 3}
                      y2="82"
                      stroke="var(--accent-primary)"
                      strokeWidth="2"
                      markerEnd="url(#pb-f02a-arrow)"
                    />
                    <rect
                      x={bx - 42}
                      y="2"
                      width="60"
                      height="20"
                      rx="10"
                      fill="var(--accent-warning-soft)"
                      stroke="var(--accent-warning-border)"
                    />
                    <text x={bx - 12} y="15.5" textAnchor="middle" fontSize="10.2" fontWeight="700" fill="var(--accent-warning)">
                      ×LR {node.lrFromPrev}
                    </text>
                  </g>
                )}
              </g>
            );
          })}

          {/* Bottom Panel: Dual Scale Comparison (Log-Odds Step Ladder vs Probability Bar) */}
          <rect
            x="18"
            y="162"
            width="684"
            height="142"
            rx="10"
            fill="var(--bg-surface)"
            stroke="var(--border-strong)"
          />
          <text x="34" y="185" fontSize="12" fontWeight="700" fill="var(--ink-primary)">
            图灵分贝尺（对数赔率等距推进）vs 概率尺（非线性跃迁）
          </text>

          {/* Deciban axis (-20 dB to +15 dB) */}
          <text x="34" y="218" fontSize="11" fontWeight="600" fill="var(--accent-primary)">
            对数赔率（dB）
          </text>
          <line x1="146" y1="214" x2="676" y2="214" stroke="var(--chart-axis)" strokeWidth="2" />
          {/* 0 dB (50%) tick */}
          <line x1={146 + ((0 - -22) / 36) * 530} y1="202" x2={146 + ((0 - -22) / 36) * 530} y2="226" stroke="var(--border-strong)" strokeDasharray="3 2" />
          {chainNodes.map((n, idx) => {
            const cx = 146 + ((n.db - -22) / 36) * 530;
            const prevCx = idx > 0 ? 146 + ((chainNodes[idx - 1].db - -22) / 36) * 530 : cx;
            return (
              <g key={`db-${idx}`}>
                {idx > 0 && (
                  <line
                    x1={prevCx}
                    y1="214"
                    x2={cx}
                    y2="214"
                    stroke="var(--accent-primary)"
                    strokeWidth="4.5"
                  />
                )}
                <circle cx={cx} cy="214" r="5" fill="var(--bg-surface)" stroke="var(--accent-primary)" strokeWidth="2.4" />
                <text x={cx} y="236" textAnchor="middle" fontSize="10.2" fontWeight="700" fill="var(--accent-primary)">
                  {n.db >= 0 ? `+${n.db.toFixed(1)}` : n.db.toFixed(1)}
                </text>
                {idx > 0 && n.dbAdd !== null && (
                  <text x={(prevCx + cx) / 2} y="204" textAnchor="middle" fontSize="9.8" fontWeight="600" fill="var(--accent-warning)">
                    +{n.dbAdd.toFixed(1)} dB
                  </text>
                )}
              </g>
            );
          })}

          {/* Probability axis (0% to 100%) */}
          <text x="34" y="274" fontSize="11" fontWeight="600" fill="var(--accent-positive)">
            后验概率（%）
          </text>
          <line x1="146" y1="270" x2="676" y2="270" stroke="var(--chart-axis)" strokeWidth="2" />
          {chainNodes.map((n, idx) => {
            const cx = 146 + n.prob * 530;
            const prevCx = idx > 0 ? 146 + chainNodes[idx - 1].prob * 530 : cx;
            return (
              <g key={`p-${idx}`}>
                {idx > 0 && (
                  <line
                    x1={prevCx}
                    y1="270"
                    x2={cx}
                    y2="270"
                    stroke="var(--accent-positive)"
                    strokeWidth="4.5"
                  />
                )}
                <circle cx={cx} cy="270" r="5" fill="var(--bg-surface)" stroke="var(--accent-positive)" strokeWidth="2.4" />
                <text
                  x={idx === 0 ? cx + 4 : cx}
                  y="291"
                  textAnchor="middle"
                  fontSize="10.2"
                  fontWeight="700"
                  fill="var(--accent-positive)"
                >
                  {(n.prob * 100).toFixed(1)}%
                </text>
              </g>
            );
          })}
        </svg>
      </FigureCard>

      <FigureCard
        eyebrow="FIG 02-B · STRONG PRIOR VS NEUTRAL PRIOR CONVERGENCE"
        title="强怀疑先验（1:99）vs 中性先验（1:1）：连续独立证据下的后验收敛曲线"
        caption={`每条独立证据具有相同区分力度（LR = 4，即支持假设下出现概率为对照的 4 倍）：中性先验（50%）仅需 2 条证据即跨越 90%（94.1%），而强怀疑先验（1%）需累积 5 条独立证据（总 LR = 1,024）方能跨过 90%（91.2%）；至第 6 条证据时，两者分歧由 49.0 个百分点收窄至仅 2.4 个百分点，直观呈现“数据淹没先验”。`}
        footnote="由本课 runSequentialBayes 纯数学引擎实时计算；先验相差 99 倍赔率时，强怀疑方需要额外 log₄(99) ≈ 3.32 条同等强度的独立证据追平中性先验。[Doc01-ThinkBayes2, Ch.4]"
      >
        <svg viewBox="0 0 720 326" role="img" aria-label="强先验与中性先验在连续独立证据下的后验概率收敛曲线">
          {/* Legend */}
          <rect x="68" y="13" width="16" height="4" rx="2" fill="var(--accent-primary)" />
          <text x="90" y="19" fontSize="11.5" fontWeight="600" fill="var(--ink-primary)">
            中性先验 50%（1 : 1）
          </text>
          <rect x="242" y="13" width="16" height="4" rx="2" fill="var(--accent-warning)" />
          <text x="264" y="19" fontSize="11.5" fontWeight="600" fill="var(--ink-primary)">
            强怀疑先验 1%（1 : 99）
          </text>
          <line x1="436" y1="15" x2="456" y2="15" stroke="var(--accent-positive)" strokeWidth="1.8" strokeDasharray="4 3" />
          <text x="462" y="19" fontSize="11" fill="var(--accent-positive)" fontWeight="600">
            90% 高置信门槛
          </text>

          {/* Gridlines & Y labels */}
          {[0, 0.25, 0.5, 0.75, 0.9, 1.0].map((p) => {
            const y = yAt(p);
            const is90 = Math.abs(p - 0.9) < 1e-6;
            return (
              <g key={p}>
                <line
                  x1={plotL}
                  y1={y}
                  x2={plotR}
                  y2={y}
                  stroke={is90 ? 'var(--accent-positive)' : p === 0 ? 'var(--chart-axis)' : 'var(--chart-grid)'}
                  strokeWidth={is90 ? 1.6 : p === 0 ? 1.5 : 1}
                  strokeDasharray={is90 ? '5 4' : p === 0 ? undefined : '3 3'}
                />
                <text
                  x={plotL - 10}
                  y={y + 4}
                  textAnchor="end"
                  fontSize="10.8"
                  fontWeight={is90 ? 700 : 400}
                  fill={is90 ? 'var(--accent-positive)' : 'var(--ink-muted)'}
                >
                  {(p * 100).toFixed(0)}%
                </text>
              </g>
            );
          })}

          {/* Shaded Prior Disagreement Band */}
          <polygon points={gapPolygon} fill="var(--accent-primary-soft)" opacity="0.65" />

          {/* Vertical gridlines & X labels */}
          {Array.from({ length: 7 }, (_, k) => {
            const x = xAt(k);
            const cumLr = Math.pow(4, k);
            return (
              <g key={k}>
                <line x1={x} y1={plotT} x2={x} y2={plotB} stroke="var(--chart-grid)" strokeWidth="1" opacity="0.6" />
                <text x={x} y={plotB + 18} textAnchor="middle" fontSize="11" fontWeight="600" fill="var(--ink-primary)">
                  {k === 0 ? '先验 k=0' : `k=${k}`}
                </text>
                <text x={x} y={plotB + 33} textAnchor="middle" fontSize="10" fill="var(--ink-muted)">
                  {k === 0 ? '累计 LR=1' : `×${cumLr.toLocaleString()}`}
                </text>
              </g>
            );
          })}

          {/* Curves */}
          <polyline fill="none" stroke="var(--accent-primary)" strokeWidth="2.8" points={neutralPts} />
          <polyline fill="none" stroke="var(--accent-warning)" strokeWidth="2.8" points={strongPts} />

          {/* Data Points & Labels */}
          {NEUTRAL_PRIOR_CURVE.posteriorHistory.map((p, k) => {
            const x = xAt(k);
            const y = yAt(p);
            const showLabel = k === 0 || k === 1 || k === 2 || k === 6;
            return (
              <g key={`n-${k}`}>
                <circle cx={x} cy={y} r="4.5" fill="var(--bg-surface)" stroke="var(--accent-primary)" strokeWidth="2.3" />
                {showLabel && (
                  <text
                    x={k === 6 ? x - 4 : x}
                    y={y - 10}
                    textAnchor={k === 6 ? 'end' : 'middle'}
                    fontSize="10.5"
                    fontWeight="700"
                    fill="var(--accent-primary)"
                  >
                    {(p * 100).toFixed(1)}%
                  </text>
                )}
              </g>
            );
          })}

          {STRONG_PRIOR_CURVE.posteriorHistory.map((p, k) => {
            const x = xAt(k);
            const y = yAt(p);
            const showLabel = k === 0 || k === 2 || k === 3 || k === 4 || k === 5 || k === 6;
            const yOff = k === 0 ? -11 : k === 6 ? 16 : k === 5 ? 17 : 16;
            return (
              <g key={`s-${k}`}>
                <circle cx={x} cy={y} r="4.5" fill="var(--bg-surface)" stroke="var(--accent-warning)" strokeWidth="2.3" />
                {showLabel && (
                  <text
                    x={k === 6 ? x - 4 : k === 0 ? x + 8 : x}
                    y={y + yOff}
                    textAnchor={k === 6 ? 'end' : k === 0 ? 'start' : 'middle'}
                    fontSize="10.5"
                    fontWeight="700"
                    fill="var(--accent-warning)"
                  >
                    {(p * 100).toFixed(1)}%
                  </text>
                )}
              </g>
            );
          })}

          {/* Callout Annotation inside Shaded Gap */}
          <rect
            x="234"
            y="112"
            width="150"
            height="42"
            rx="7"
            fill="var(--bg-surface)"
            stroke="var(--border-strong)"
          />
          <text x="309" y="130" textAnchor="middle" fontSize="10.8" fontWeight="700" fill="var(--ink-primary)">
            先验分歧带宽
          </text>
          <text x="309" y="146" textAnchor="middle" fontSize="10.2" fill="var(--ink-muted)">
            随独立证据增多逐步收窄
          </text>

          {/* Bottom Summary Bar */}
          <rect x="68" y="295" width="610" height="24" rx="6" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
          <text x="373" y="311" textAnchor="middle" fontSize="10.8" fill="var(--ink-secondary)">
            每步独立证据 LR = 4（+6.0 dB）：强怀疑先验不会被锁死，但跨越 90% 门槛需要比中性先验多 3 步独立证据
          </text>
        </svg>
      </FigureCard>
    </FigureStack>
  );
}
