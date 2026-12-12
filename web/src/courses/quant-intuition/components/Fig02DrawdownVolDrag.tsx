import { FigureCard, FigureStack } from '../../../shell/ui/FigureCard';
import {
  continuousLogGrowth,
  continuousVolDrag,
  requiredRecoveryReturn,
} from '../math/drawdown';

/**
 * Lesson 2 Static Figures:
 * 1) Asymmetric drawdown recovery cliff r = d / (1 - d)
 * 2) Arithmetic mean vs geometric compound growth g ≈ μ - σ²/2 (Volatility Drag)
 */
export function Fig02DrawdownVolDrag() {
  // === Figure 1: Drawdown recovery curve r = d / (1 - d) ===
  const w1 = 720;
  const h1 = 330;
  const pad1 = { l: 64, r: 36, t: 36, b: 54 };
  const plotW1 = w1 - pad1.l - pad1.r;
  const plotH1 = h1 - pad1.t - pad1.b;

  const dMax = 0.92;
  const rMax = 9.5; // +950%
  const x1 = (d: number) => pad1.l + (d / dMax) * plotW1;
  const y1 = (r: number) => pad1.t + plotH1 - (Math.min(r, rMax) / rMax) * plotH1;

  const curvePts1: string[] = [];
  for (let i = 0; i <= 180; i++) {
    const d = (i / 180) * 0.904;
    const r = requiredRecoveryReturn(d);
    if (Number.isFinite(r) && r <= rMax) {
      curvePts1.push(`${x1(d).toFixed(1)},${y1(r).toFixed(1)}`);
    }
  }

  const keyMarks1 = [
    {
      d: 0.1,
      label: '-10% → +11.1%',
      sub: '余 90%',
      dx: 0,
      dy: -44,
      anchor: 'middle' as const,
      color: 'var(--accent-positive)',
    },
    {
      d: 0.5,
      label: '-50% → +100%',
      sub: '余 50% · 须翻倍',
      dx: -12,
      dy: -34,
      anchor: 'end' as const,
      color: 'var(--accent-warning)',
    },
    {
      d: 0.8,
      label: '-80% → +400%',
      sub: '余 20% · 须涨至 5 倍',
      dx: -16,
      dy: -12,
      anchor: 'end' as const,
      color: 'var(--accent-danger)',
    },
    {
      d: 0.9,
      label: '-90% → +900%',
      sub: '余 10% · 须涨至 10 倍',
      dx: -18,
      dy: 6,
      anchor: 'end' as const,
      color: 'var(--accent-danger)',
    },
  ];

  // === Figure 2: Arithmetic mean μ vs geometric growth g ≈ μ - σ²/2 ===
  const w2 = 720;
  const h2 = 340;
  const pad2 = { l: 64, r: 190, t: 36, b: 54 };
  const plotW2 = w2 - pad2.l - pad2.r;
  const plotH2 = h2 - pad2.t - pad2.b;

  const mu = 0.15;
  const sigMax = 0.8;
  const gMin = -0.2;
  const gMax = 0.2;
  const x2 = (s: number) => pad2.l + (s / sigMax) * plotW2;
  const y2 = (g: number) => pad2.t + plotH2 - ((g - gMin) / (gMax - gMin)) * plotH2;

  const breakEvenSig = Math.sqrt(2 * mu); // ~54.77%
  const gCurvePts: string[] = [];
  const dragPosPoly: string[] = [];
  const dragNegPoly: string[] = [];

  for (let i = 0; i <= 100; i++) {
    const s = (i / 100) * sigMax;
    const g = continuousLogGrowth(mu, s, 1, 0);
    gCurvePts.push(`${x2(s).toFixed(1)},${y2(g).toFixed(1)}`);
  }

  // Shaded volatility tax area (positive-g region and negative-g region)
  dragPosPoly.push(`${x2(0).toFixed(1)},${y2(mu).toFixed(1)}`);
  for (let i = 0; i <= 60; i++) {
    const s = (i / 60) * breakEvenSig;
    const g = continuousLogGrowth(mu, s, 1, 0);
    dragPosPoly.push(`${x2(s).toFixed(1)},${y2(g).toFixed(1)}`);
  }
  dragPosPoly.push(`${x2(breakEvenSig).toFixed(1)},${y2(mu).toFixed(1)}`);

  dragNegPoly.push(`${x2(breakEvenSig).toFixed(1)},${y2(0).toFixed(1)}`);
  for (let i = 0; i <= 40; i++) {
    const s = breakEvenSig + (i / 40) * (sigMax - breakEvenSig);
    const g = continuousLogGrowth(mu, s, 1, 0);
    dragNegPoly.push(`${x2(s).toFixed(1)},${y2(g).toFixed(1)}`);
  }
  dragNegPoly.push(`${x2(sigMax).toFixed(1)},${y2(0).toFixed(1)}`);

  const lowSig = 0.15;
  const highSig = 0.6;
  const gLow = continuousLogGrowth(mu, lowSig, 1, 0);
  const gHigh = continuousLogGrowth(mu, highSig, 1, 0);
  const dragLow = continuousVolDrag(lowSig, 1);
  const dragHigh = continuousVolDrag(highSig, 1);
  const med10Low = Math.exp(10 * gLow);
  const med10High = Math.exp(10 * gHigh);

  return (
    <FigureStack>
      <FigureCard
        eyebrow="FIG 02-A · ASYMMETRIC RECOVERY CLIFF"
        title="回撤非对称性：底数收缩如何制造指数级回本悬崖"
        caption="账户跌去比例 d 后，剩余底数仅余 (1 − d)，回本所需后续涨幅按 r = d / (1 − d) 沿双曲线陡升。跨过 -50% 分水岭后，每多跌 10 个百分点，修复门槛都会成倍暴涨。"
        footnote="精确公式：r(d) = d / (1 − d)，虚线为线性直觉参照 r = d。数据来源：[Doc04-Kelly, p.22-24]。"
      >
        <svg viewBox={`0 0 ${w1} ${h1}`} role="img" aria-label="回撤非对称性恢复曲线 r = d / (1 - d)">
          {/* Risk zone shading */}
          <rect
            x={x1(0)}
            y={pad1.t}
            width={x1(0.2) - x1(0)}
            height={plotH1}
            fill="var(--accent-positive-soft)"
            opacity={0.55}
          />
          <rect
            x={x1(0.2)}
            y={pad1.t}
            width={x1(0.5) - x1(0.2)}
            height={plotH1}
            fill="var(--accent-warning-soft)"
            opacity={0.45}
          />
          <rect
            x={x1(0.5)}
            y={pad1.t}
            width={x1(dMax) - x1(0.5)}
            height={plotH1}
            fill="var(--accent-danger-soft)"
            opacity={0.5}
          />

          {/* Zone headers positioned cleanly above plot top edge */}
          <text
            x={(x1(0) + x1(0.2)) / 2}
            y={pad1.t - 12}
            textAnchor="middle"
            fontSize={11}
            fontWeight={600}
            fill="var(--accent-positive)"
          >
            可控波动区
          </text>
          <text
            x={(x1(0.2) + x1(0.5)) / 2}
            y={pad1.t - 12}
            textAnchor="middle"
            fontSize={11}
            fontWeight={600}
            fill="var(--accent-warning)"
          >
            深回撤消耗区
          </text>
          <text
            x={(x1(0.5) + x1(dMax)) / 2}
            y={pad1.t - 12}
            textAnchor="middle"
            fontSize={11}
            fontWeight={600}
            fill="var(--accent-danger)"
          >
            非线性修复悬崖区（d &gt; 50%）
          </text>

          {/* Horizontal grid */}
          {[0, 1, 2, 4, 6, 8, 9].map((rVal) => (
            <g key={rVal}>
              <line
                x1={pad1.l}
                y1={y1(rVal)}
                x2={w1 - pad1.r}
                y2={y1(rVal)}
                stroke="var(--chart-grid)"
                strokeWidth={1}
              />
              <text
                x={pad1.l - 8}
                y={y1(rVal) + 4}
                textAnchor="end"
                fontSize={11}
                fill="var(--ink-muted)"
              >
                +{rVal * 100}%
              </text>
            </g>
          ))}

          {/* Vertical grid */}
          {[0, 0.1, 0.2, 0.3, 0.5, 0.7, 0.8, 0.9].map((dVal) => (
            <g key={dVal}>
              <line
                x1={x1(dVal)}
                y1={pad1.t}
                x2={x1(dVal)}
                y2={pad1.t + plotH1}
                stroke="var(--chart-grid)"
                strokeDasharray={dVal === 0.5 ? '4 3' : undefined}
                strokeWidth={dVal === 0.5 ? 1.2 : 0.8}
              />
              <text
                x={x1(dVal)}
                y={pad1.t + plotH1 + 18}
                textAnchor="middle"
                fontSize={11}
                fill="var(--ink-muted)"
              >
                -{Math.round(dVal * 100)}%
              </text>
            </g>
          ))}

          {/* Axes */}
          <line
            x1={pad1.l}
            y1={pad1.t + plotH1}
            x2={w1 - pad1.r}
            y2={pad1.t + plotH1}
            stroke="var(--chart-axis)"
            strokeWidth={1.5}
          />
          <line
            x1={pad1.l}
            y1={pad1.t}
            x2={pad1.l}
            y2={pad1.t + plotH1}
            stroke="var(--chart-axis)"
            strokeWidth={1.5}
          />

          {/* Linear symmetry reference line r = d */}
          <line
            x1={x1(0)}
            y1={y1(0)}
            x2={x1(0.9)}
            y2={y1(0.9)}
            stroke="var(--ink-muted)"
            strokeWidth={1.5}
            strokeDasharray="5 4"
          />
          <text
            x={x1(0.72)}
            y={y1(0.72) + 14}
            textAnchor="middle"
            fontSize={11}
            fill="var(--ink-muted)"
          >
            线性直觉误判 r = d
          </text>

          {/* True hyperbolic curve r = d / (1 - d) */}
          <polyline
            fill="none"
            stroke="var(--accent-danger)"
            strokeWidth={2.8}
            strokeLinejoin="round"
            points={curvePts1.join(' ')}
          />

          {/* Highlighted anchor markers */}
          {keyMarks1.map((m) => {
            const rVal = requiredRecoveryReturn(m.d);
            const cx = x1(m.d);
            const cy = y1(rVal);
            const tx = cx + m.dx;
            const ty = cy + m.dy;
            const lineX2 = m.anchor === 'middle' ? tx : tx + (m.anchor === 'end' ? 4 : -4);
            const lineY2 = m.anchor === 'middle' ? ty + 18 : ty - 2;
            return (
              <g key={m.d}>
                <line
                  x1={cx}
                  y1={cy}
                  x2={lineX2}
                  y2={lineY2}
                  stroke={m.color}
                  strokeWidth={1.2}
                  strokeDasharray="2 2"
                />
                <circle
                  cx={cx}
                  cy={cy}
                  r={5}
                  fill={m.color}
                  stroke="var(--bg-surface)"
                  strokeWidth={2}
                />
                <text
                  x={tx}
                  y={ty}
                  textAnchor={m.anchor}
                  fontSize={12}
                  fontWeight={700}
                  fill={m.color}
                >
                  {m.label}
                </text>
                <text
                  x={tx}
                  y={ty + 14}
                  textAnchor={m.anchor}
                  fontSize={11}
                  fill="var(--ink-secondary)"
                >
                  {m.sub}
                </text>
              </g>
            );
          })}

          {/* Axis titles */}
          <text
            x={pad1.l + plotW1 / 2}
            y={h1 - 12}
            textAnchor="middle"
            fontSize={12}
            fontWeight={600}
            fill="var(--ink-secondary)"
          >
            账面最大回撤幅度 d
          </text>
          <text
            x={18}
            y={pad1.t + plotH1 / 2}
            textAnchor="middle"
            fontSize={12}
            fontWeight={600}
            fill="var(--ink-secondary)"
            transform={`rotate(-90 18 ${pad1.t + plotH1 / 2})`}
          >
            回本所需后续涨幅 r
          </text>
        </svg>
      </FigureCard>

      <FigureCard
        eyebrow="FIG 02-B · VOLATILITY DRAG CURVE"
        title="算术均值 μ vs 对数增速 g ≈ μ − σ²/2：相同期望如何被波动拖入负区间"
        caption="固定算术年化收益 μ = +15% 时，连续对数增速 g 沿抛物线随波动率平方下滑。一旦 σ 突破临界值 √(2μ) ≈ 54.8%，哪怕平均每年仍赚 +15%，长期复利中位数也会跌入负增长。"
        footnote="连续扩散公式：对数增速 g = μ − σ²/2（满仓无杠杆基准；10 年中位数终值 = exp(10·g)，对应右侧低波 vs 高波对照）。"
      >
        <svg viewBox={`0 0 ${w2} ${h2}`} role="img" aria-label="波动率税曲线：算术均值与几何复利增速对比">
          {/* Shaded volatility tax regions */}
          <polygon points={dragPosPoly.join(' ')} fill="var(--accent-warning-soft)" opacity={0.65} />
          <polygon points={dragNegPoly.join(' ')} fill="var(--accent-danger-soft)" opacity={0.7} />

          {/* Grid lines */}
          {[-0.2, -0.1, 0, 0.1, 0.15, 0.2].map((gv) => (
            <g key={gv}>
              <line
                x1={pad2.l}
                y1={y2(gv)}
                x2={w2 - pad2.r}
                y2={y2(gv)}
                stroke={gv === 0 ? 'var(--chart-axis)' : 'var(--chart-grid)'}
                strokeWidth={gv === 0 ? 1.6 : 1}
              />
              <text
                x={pad2.l - 8}
                y={y2(gv) + 4}
                textAnchor="end"
                fontSize={11}
                fontWeight={gv === 0 ? 700 : 400}
                fill={gv === 0 ? 'var(--ink-primary)' : 'var(--ink-muted)'}
              >
                {gv > 0 ? `+${Math.round(gv * 100)}%` : `${Math.round(gv * 100)}%`}
              </text>
            </g>
          ))}

          {[0, 0.15, 0.3, 0.45, 0.6, 0.75].map((sv) => (
            <g key={sv}>
              <line
                x1={x2(sv)}
                y1={pad2.t}
                x2={x2(sv)}
                y2={pad2.t + plotH2}
                stroke="var(--chart-grid)"
                strokeWidth={0.8}
              />
              <text
                x={x2(sv)}
                y={pad2.t + plotH2 + 18}
                textAnchor="middle"
                fontSize={11}
                fill="var(--ink-muted)"
              >
                {Math.round(sv * 100)}%
              </text>
            </g>
          ))}

          {/* Left Y axis */}
          <line
            x1={pad2.l}
            y1={pad2.t}
            x2={pad2.l}
            y2={pad2.t + plotH2}
            stroke="var(--chart-axis)"
            strokeWidth={1.5}
          />

          {/* Constant arithmetic mean line μ = +15% */}
          <line
            x1={x2(0)}
            y1={y2(mu)}
            x2={x2(sigMax)}
            y2={y2(mu)}
            stroke="var(--accent-primary)"
            strokeWidth={2}
            strokeDasharray="6 4"
          />
          <text
            x={x2(0.02)}
            y={y2(mu) - 8}
            fontSize={11.5}
            fontWeight={700}
            fill="var(--accent-primary)"
          >
            算术均值 μ = +15.0%（恒定）
          </text>

          {/* Geometric compound curve g(σ) */}
          <polyline
            fill="none"
            stroke="var(--ink-primary)"
            strokeWidth={2.8}
            strokeLinejoin="round"
            points={gCurvePts.join(' ')}
          />

          {/* Volatility drag vertical arrow at σ = 46% */}
          <line
            x1={x2(0.46)}
            y1={y2(mu) + 3}
            x2={x2(0.46)}
            y2={y2(continuousLogGrowth(mu, 0.46)) - 3}
            stroke="var(--accent-warning)"
            strokeWidth={1.8}
          />
          <text
            x={x2(0.46) + 8}
            y={y2(0.105)}
            textAnchor="start"
            fontSize={11}
            fontWeight={700}
            fill="var(--accent-warning)"
          >
            波动率税 −σ²/2
          </text>

          {/* Break-even point σ ≈ 54.8% */}
          <line
            x1={x2(breakEvenSig)}
            y1={y2(0)}
            x2={x2(breakEvenSig)}
            y2={pad2.t + plotH2}
            stroke="var(--accent-danger)"
            strokeDasharray="3 3"
            strokeWidth={1.2}
          />
          <circle
            cx={x2(breakEvenSig)}
            cy={y2(0)}
            r={4.5}
            fill="var(--accent-warning)"
            stroke="var(--bg-surface)"
            strokeWidth={1.8}
          />
          <text
            x={x2(breakEvenSig) - 6}
            y={y2(0) + 18}
            textAnchor="end"
            fontSize={11}
            fontWeight={700}
            fill="var(--accent-danger)"
          >
            归零临界 σ = 54.8%
          </text>

          {/* Low-vol benchmark point (σ = 15%) */}
          <line
            x1={x2(lowSig)}
            y1={y2(gLow) + 6}
            x2={x2(lowSig)}
            y2={y2(gLow) + 27}
            stroke="var(--accent-positive)"
            strokeWidth={1.2}
            strokeDasharray="2 2"
          />
          <circle
            cx={x2(lowSig)}
            cy={y2(gLow)}
            r={5.5}
            fill="var(--accent-positive)"
            stroke="var(--bg-surface)"
            strokeWidth={2}
          />
          <text
            x={pad2.l + 12}
            y={y2(gLow) + 40}
            fontSize={11.5}
            fontWeight={700}
            fill="var(--accent-positive)"
          >
            低波 σ=15% → g=+{(gLow * 100).toFixed(1)}%
          </text>

          {/* High-vol benchmark point (σ = 60%) */}
          <circle
            cx={x2(highSig)}
            cy={y2(gHigh)}
            r={5.5}
            fill="var(--accent-danger)"
            stroke="var(--bg-surface)"
            strokeWidth={2}
          />
          <text
            x={x2(highSig) - 8}
            y={y2(gHigh) + 28}
            textAnchor="end"
            fontSize={11.5}
            fontWeight={700}
            fill="var(--accent-danger)"
          >
            高波 σ=60% → g={(gHigh * 100).toFixed(1)}%
          </text>

          {/* Negative zone callout */}
          <text
            x={x2(0.74)}
            y={y2(-0.08)}
            textAnchor="middle"
            fontSize={11}
            fontWeight={700}
            fill="var(--accent-danger)"
          >
            负复利区
          </text>
          <text
            x={x2(0.74)}
            y={y2(-0.08) + 14}
            textAnchor="middle"
            fontSize={10.5}
            fill="var(--ink-secondary)"
          >
            (g &lt; 0)
          </text>

          {/* Right comparison summary cards */}
          <g transform={`translate(${w2 - pad2.r + 18}, ${pad2.t + 6})`}>
            <text x={0} y={12} fontSize={12} fontWeight={700} fill="var(--ink-primary)">
              10 年中位数终值对照
            </text>
            <text x={0} y={28} fontSize={11} fill="var(--ink-muted)">
              同为 μ = +15%/年
            </text>

            {/* Low-vol card */}
            <rect
              x={0}
              y={42}
              width={158}
              height={84}
              rx={8}
              fill="var(--accent-positive-soft)"
              stroke="var(--accent-positive-border)"
              strokeWidth={1.2}
            />
            <text x={10} y={62} fontSize={11.5} fontWeight={700} fill="var(--accent-positive)">
              低波策略（σ = 15%）
            </text>
            <text x={10} y={80} fontSize={11} fill="var(--ink-secondary)">
              方差税：−{(dragLow * 100).toFixed(1)}%/年
            </text>
            <text x={10} y={96} fontSize={11} fill="var(--ink-secondary)">
              对数增速 g：+{(gLow * 100).toFixed(1)}%/年
            </text>
            <text x={10} y={115} fontSize={12.5} fontWeight={700} fill="var(--accent-positive)">
              10 年中位数 ≈ {med10Low.toFixed(1)}×
            </text>

            {/* High-vol card */}
            <rect
              x={0}
              y={138}
              width={158}
              height={84}
              rx={8}
              fill="var(--accent-danger-soft)"
              stroke="var(--accent-danger-border)"
              strokeWidth={1.2}
            />
            <text x={10} y={158} fontSize={11.5} fontWeight={700} fill="var(--accent-danger)">
              高波策略（σ = 60%）
            </text>
            <text x={10} y={176} fontSize={11} fill="var(--ink-secondary)">
              方差税：−{(dragHigh * 100).toFixed(1)}%/年
            </text>
            <text x={10} y={192} fontSize={11} fill="var(--ink-secondary)">
              对数增速 g：{(gHigh * 100).toFixed(1)}%/年
            </text>
            <text x={10} y={211} fontSize={12.5} fontWeight={700} fill="var(--accent-danger)">
              10 年中位数 ≈ {med10High.toFixed(2)}×
            </text>
          </g>

          {/* Axis labels */}
          <text
            x={pad2.l + plotW2 / 2}
            y={h2 - 12}
            textAnchor="middle"
            fontSize={12}
            fontWeight={600}
            fill="var(--ink-secondary)"
          >
            策略年化波动率 σ
          </text>
          <text
            x={18}
            y={pad2.t + plotH2 / 2}
            textAnchor="middle"
            fontSize={12}
            fontWeight={600}
            fill="var(--ink-secondary)"
            transform={`rotate(-90 18 ${pad2.t + plotH2 / 2})`}
          >
            对数增速 g
          </text>
        </svg>
      </FigureCard>
    </FigureStack>
  );
}
