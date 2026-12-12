import { FigureCard, FigureStack } from '../../../shell/ui/FigureCard';
import { analyticalSharpeMultiplier } from '../math/strategies';

function gaussianPdf(x: number, mu: number, sigma: number): number {
  const z = (x - mu) / sigma;
  return Math.exp(-0.5 * z * z) / (sigma * Math.sqrt(2 * Math.PI));
}

/**
 * Lesson 9 Static Figures:
 * 1) Strategy family payoff profiles: Trend Following (positive skew right tail) vs Mean Reversion (negative skew left tail)
 * 2) Low-correlation multi-strategy Sharpe multiplier curve M(N, ρ) = √(N / (1 + (N-1)ρ)) for ρ = 0, 0.3, 0.8
 */
export function Fig09StrategyPortfolio() {
  // === Figure 1: Payoff distribution shapes (viewBox 720x330) ===
  const w1 = 720;
  const h1 = 330;

  // Compute smooth skewed densities via two-Gaussian mixtures representing structural payoff shapes
  const trendBox = { x0: 40, x1: 334, y0: 66, y1: 214 };
  const mrBox = { x0: 390, x1: 686, y0: 66, y1: 214 };
  const xMin1 = -4.2;
  const xMax1 = 4.8;

  const tx = (v: number) => trendBox.x0 + ((v - xMin1) / (xMax1 - xMin1)) * (trendBox.x1 - trendBox.x0);
  const mx = (v: number) => mrBox.x0 + ((v - (-4.8)) / (4.2 - (-4.8))) * (mrBox.x1 - mrBox.x0);

  // Trend Following: clipped left stop-loss peak around -0.45 + fat positive right tail
  const trendPdf = (x: number) =>
    0.68 * gaussianPdf(x, -0.45, 0.55) + 0.32 * gaussianPdf(x, 1.85, 1.35);
  // Mean Reversion / Carry: high win-rate narrow positive peak + long crash left tail
  const mrPdf = (x: number) =>
    0.72 * gaussianPdf(x, 0.55, 0.52) + 0.28 * gaussianPdf(x, -1.75, 1.35);

  const maxPdf1 = 0.6;
  const ty = (d: number) => trendBox.y1 - (Math.min(d, maxPdf1) / maxPdf1) * (trendBox.y1 - trendBox.y0);
  const my = (d: number) => mrBox.y1 - (Math.min(d, maxPdf1) / maxPdf1) * (mrBox.y1 - mrBox.y0);

  const trendPoly: string[] = [`${tx(xMin1).toFixed(1)},${trendBox.y1.toFixed(1)}`];
  const trendRightTail: string[] = [`${tx(1.1).toFixed(1)},${trendBox.y1.toFixed(1)}`];
  for (let i = 0; i <= 140; i++) {
    const xv = xMin1 + (i / 140) * (xMax1 - xMin1);
    const d = trendPdf(xv);
    trendPoly.push(`${tx(xv).toFixed(1)},${ty(d).toFixed(1)}`);
    if (xv >= 1.1) {
      trendRightTail.push(`${tx(xv).toFixed(1)},${ty(d).toFixed(1)}`);
    }
  }
  trendPoly.push(`${tx(xMax1).toFixed(1)},${trendBox.y1.toFixed(1)}`);
  trendRightTail.push(`${tx(xMax1).toFixed(1)},${trendBox.y1.toFixed(1)}`);

  const mrPoly: string[] = [`${mx(-4.8).toFixed(1)},${mrBox.y1.toFixed(1)}`];
  const mrLeftTail: string[] = [`${mx(-4.8).toFixed(1)},${mrBox.y1.toFixed(1)}`];
  for (let i = 0; i <= 140; i++) {
    const xv = -4.8 + (i / 140) * 9.0;
    const d = mrPdf(xv);
    mrPoly.push(`${mx(xv).toFixed(1)},${my(d).toFixed(1)}`);
    if (xv <= -1.0) {
      mrLeftTail.push(`${mx(xv).toFixed(1)},${my(d).toFixed(1)}`);
    }
  }
  mrPoly.push(`${mx(4.2).toFixed(1)},${mrBox.y1.toFixed(1)}`);
  mrLeftTail.push(`${mx(-1.0).toFixed(1)},${mrBox.y1.toFixed(1)}`);

  // === Figure 2: Multi-strategy Sharpe multiplier curve (viewBox 720x335) ===
  const w2 = 720;
  const h2 = 335;
  const pad2 = { l: 64, r: 168, t: 36, b: 54 };
  const plotW2 = w2 - pad2.l - pad2.r;
  const plotH2 = h2 - pad2.t - pad2.b;

  const nMax = 12;
  const mMin = 1.0;
  const mMax = 3.6;
  const x2 = (n: number) => pad2.l + ((n - 1) / (nMax - 1)) * plotW2;
  const y2 = (m: number) => pad2.t + plotH2 - ((m - mMin) / (mMax - mMin)) * plotH2;

  const rhos = [
    {
      rho: 0.0,
      label: 'ρ = 0.0（零相关真分散）',
      color: 'var(--accent-positive)',
      capLabel: '无上限（按 √N 递增）',
    },
    {
      rho: 0.3,
      label: 'ρ = 0.3（低相关实用区）',
      color: 'var(--accent-primary)',
      cap: 1 / Math.sqrt(0.3),
      capLabel: '上限 1/√0.3 = 1.83×',
    },
    {
      rho: 0.8,
      label: 'ρ = 0.8（高相关假分散）',
      color: 'var(--accent-danger)',
      cap: 1 / Math.sqrt(0.8),
      capLabel: '上限 1/√0.8 = 1.12×',
    },
  ];

  const buildCurve = (rho: number) => {
    const pts: string[] = [];
    for (let i = 0; i <= 110; i++) {
      const n = 1 + (i / 110) * (nMax - 1);
      const m = Math.sqrt(n / (1 + (n - 1) * rho));
      pts.push(`${x2(n).toFixed(1)},${y2(m).toFixed(1)}`);
    }
    return pts.join(' ');
  };

  const m4Zero = analyticalSharpeMultiplier(4, 0);
  const m4Low = analyticalSharpeMultiplier(4, 0.3);
  const m4High = analyticalSharpeMultiplier(4, 0.8);

  return (
    <FigureStack>
      <FigureCard
        eyebrow="FIG 09-A · STRATEGY FAMILY PAYOFF PROFILES"
        title="两大原生策略家族收益形态：正偏右尾 vs 负偏左尾"
        caption="趋势跟踪与均值回归天生互为镜像：趋势跟踪用止损截断左尾、在单边与危机中收获肥厚右尾（Crisis Alpha）；均值回归与吃息套利在箱体横盘中高频小赢，却须严防单边破位的深渊左尾。"
        footnote="实证参考：CFM 两百年趋势跟踪 [Doc08-Trend200] 与 Binance 永续-现货 VECM 半衰期实证 [Doc07-PerpFund, Table C.4]。"
      >
        <svg viewBox={`0 0 ${w1} ${h1}`} role="img" aria-label="两大策略家族收益分布形态对比图">
          {/* Left card: Trend Following */}
          <rect
            x={14}
            y={12}
            width={338}
            height={306}
            rx={10}
            fill="var(--bg-surface)"
            stroke="var(--border-subtle)"
          />
          {/* Right card: Mean Reversion */}
          <rect
            x={366}
            y={12}
            width={340}
            height={306}
            rx={10}
            fill="var(--bg-surface)"
            stroke="var(--border-subtle)"
          />

          {/* === LEFT: Trend Following === */}
          <text x={28} y={36} fontSize={13} fontWeight={700} fill="var(--accent-positive)">
            A. 趋势跟踪（正偏右尾 · 截断左尾）
          </text>
          <text x={28} y={53} fontSize={11} fill="var(--ink-muted)">
            胜率常 &lt; 50%，靠单边与危机右尾赚大钱
          </text>

          {/* Zero line & baseline */}
          <line
            x1={tx(0)}
            y1={trendBox.y0}
            x2={tx(0)}
            y2={trendBox.y1}
            stroke="var(--chart-axis)"
            strokeDasharray="4 3"
          />
          <line
            x1={trendBox.x0}
            y1={trendBox.y1}
            x2={trendBox.x1}
            y2={trendBox.y1}
            stroke="var(--chart-axis)"
            strokeWidth={1.4}
          />
          <text x={tx(0)} y={trendBox.y1 + 15} textAnchor="middle" fontSize={10.5} fill="var(--ink-muted)">
            0
          </text>
          <text x={trendBox.x0 + 8} y={trendBox.y1 + 15} fontSize={10.5} fill="var(--ink-muted)">
            亏损 ←
          </text>
          <text x={trendBox.x1 - 8} y={trendBox.y1 + 15} textAnchor="end" fontSize={10.5} fill="var(--accent-positive)">
            → 暴涨右尾
          </text>

          {/* Stop-loss cutoff wall */}
          <line
            x1={tx(-1.6)}
            y1={trendBox.y0 + 10}
            x2={tx(-1.6)}
            y2={trendBox.y1}
            stroke="var(--accent-warning)"
            strokeWidth={1.5}
            strokeDasharray="3 3"
          />
          <text x={tx(-1.6) - 4} y={trendBox.y0 + 24} textAnchor="end" fontSize={10} fontWeight={700} fill="var(--accent-warning)">
            止损截断
          </text>

          {/* Main shape + highlighted right tail */}
          <polygon
            points={trendPoly.join(' ')}
            fill="var(--bg-subtle)"
            stroke="var(--accent-positive)"
            strokeWidth={2.3}
          />
          <polygon points={trendRightTail.join(' ')} fill="var(--accent-positive-soft)" />
          <text
            x={tx(2.6)}
            y={ty(0.18) - 10}
            textAnchor="middle"
            fontSize={11}
            fontWeight={700}
            fill="var(--accent-positive)"
          >
            危机红利右尾
          </text>
          <text
            x={tx(-0.45)}
            y={ty(0.51) - 8}
            textAnchor="middle"
            fontSize={10.5}
            fill="var(--ink-secondary)"
          >
            高频小止损
          </text>

          {/* Summary bullets */}
          <rect
            x={28}
            y={238}
            width={310}
            height={68}
            rx={8}
            fill="var(--accent-positive-soft)"
            stroke="var(--accent-positive-border)"
          />
          <text x={38} y={257} fontSize={11} fontWeight={700} fill="var(--accent-positive)">
            两百年实证特征（1800–2013 CFM）：
          </text>
          <text x={38} y={274} fontSize={10.5} fill="var(--ink-secondary)">
            • 毛 SR = 0.72 (t=9.8)，滚动十年 100% 为正
          </text>
          <text x={38} y={291} fontSize={10.5} fill="var(--ink-secondary)">
            • 与纯多头相关仅 +15%；强信号按 tanh(s/0.89) 饱和
          </text>

          {/* === RIGHT: Mean Reversion / Carry === */}
          <text x={380} y={36} fontSize={13} fontWeight={700} fill="var(--accent-danger)">
            B. 均值回归 / 吃息（负偏左尾 · 怕破位）
          </text>
          <text x={380} y={53} fontSize={11} fill="var(--ink-muted)">
            常态高胜率稳收小利，惧怕单边破位不回头
          </text>

          {/* Zero line & baseline */}
          <line
            x1={mx(0)}
            y1={mrBox.y0}
            x2={mx(0)}
            y2={mrBox.y1}
            stroke="var(--chart-axis)"
            strokeDasharray="4 3"
          />
          <line
            x1={mrBox.x0}
            y1={mrBox.y1}
            x2={mrBox.x1}
            y2={mrBox.y1}
            stroke="var(--chart-axis)"
            strokeWidth={1.4}
          />
          <text x={mx(0)} y={mrBox.y1 + 15} textAnchor="middle" fontSize={10.5} fill="var(--ink-muted)">
            0
          </text>
          <text x={mrBox.x0 + 8} y={mrBox.y1 + 15} fontSize={10.5} fill="var(--accent-danger)">
            破位左尾 ←
          </text>
          <text x={mrBox.x1 - 8} y={mrBox.y1 + 15} textAnchor="end" fontSize={10.5} fill="var(--ink-muted)">
            → 封顶小盈
          </text>

          {/* Main shape + highlighted left tail */}
          <polygon
            points={mrPoly.join(' ')}
            fill="var(--bg-subtle)"
            stroke="var(--accent-primary)"
            strokeWidth={2.3}
          />
          <polygon points={mrLeftTail.join(' ')} fill="var(--accent-danger-soft)" stroke="var(--accent-danger)" strokeWidth={1.8} />
          <text
            x={mx(-2.7)}
            y={my(0.18) - 10}
            textAnchor="middle"
            fontSize={11}
            fontWeight={700}
            fill="var(--accent-danger)"
          >
            单边破位深渊左尾
          </text>
          <text
            x={mx(0.65)}
            y={my(0.55) - 6}
            textAnchor="middle"
            fontSize={10.5}
            fontWeight={600}
            fill="var(--accent-primary)"
          >
            高频小利主峰
          </text>

          {/* Summary bullets */}
          <rect
            x={380}
            y={238}
            width={312}
            height={68}
            rx={8}
            fill="var(--accent-danger-soft)"
            stroke="var(--accent-danger-border)"
          />
          <text x={390} y={257} fontSize={11} fontWeight={700} fill="var(--accent-danger)">
            协整套利实证特征（Binance VECM）：
          </text>
          <text x={390} y={274} fontSize={10.5} fill="var(--ink-secondary)">
            • 基差半衰期：BTC 1.68h / ETH 2.34h / DOGE 9.53h
          </text>
          <text x={390} y={291} fontSize={10.5} fill="var(--ink-secondary)">
            • 须设硬止损，并与趋势跟踪互补对冲体制切换
          </text>
        </svg>
      </FigureCard>

      <FigureCard
        eyebrow="FIG 09-B · LOW-CORRELATION SHARPE MULTIPLIER"
        title="多策略组合夏普放大曲线：相关性 ρ 如何决定分散化天花板"
        caption="等权合并 N 个独立策略，组合夏普按 SR_p = SR_i · √(N / (1 + (N−1)ρ)) 放大。零相关（ρ=0）下 4 个普通策略即可将夏普精确翻倍（2.00×）；而高相关（ρ=0.8）的假分散被死锁在 1.12× 渐近天花板下，堆砌再多同源变体也徒劳。"
        footnote="数学定理：M(N, ρ) = √(N / (1 + (N − 1)ρ))，N → ∞ 渐近上限 1 / √ρ（ρ > 0）。危机期同源资产相关性常飙升向 +1.0。"
      >
        <svg viewBox={`0 0 ${w2} ${h2}`} role="img" aria-label="低相关性多策略组合夏普放大曲线">
          {/* Horizontal grid */}
          {[1.0, 1.5, 2.0, 2.5, 3.0, 3.5].map((mv) => (
            <g key={mv}>
              <line
                x1={pad2.l}
                y1={y2(mv)}
                x2={w2 - pad2.r}
                y2={y2(mv)}
                stroke="var(--chart-grid)"
                strokeWidth={0.9}
              />
              <text
                x={pad2.l - 8}
                y={y2(mv) + 4}
                textAnchor="end"
                fontSize={11}
                fill="var(--ink-muted)"
              >
                {mv.toFixed(1)}×
              </text>
            </g>
          ))}

          {/* Vertical grid */}
          {[1, 2, 4, 6, 8, 10, 12].map((nv) => (
            <g key={nv}>
              <line
                x1={x2(nv)}
                y1={pad2.t}
                x2={x2(nv)}
                y2={pad2.t + plotH2}
                stroke={nv === 4 ? 'var(--border-strong)' : 'var(--chart-grid)'}
                strokeDasharray={nv === 4 ? '4 3' : undefined}
                strokeWidth={nv === 4 ? 1.3 : 0.8}
              />
              <text
                x={x2(nv)}
                y={pad2.t + plotH2 + 18}
                textAnchor="middle"
                fontSize={11}
                fontWeight={nv === 4 ? 700 : 400}
                fill={nv === 4 ? 'var(--ink-primary)' : 'var(--ink-muted)'}
              >
                N={nv}
              </text>
            </g>
          ))}

          {/* Axes */}
          <line
            x1={pad2.l}
            y1={pad2.t + plotH2}
            x2={w2 - pad2.r}
            y2={pad2.t + plotH2}
            stroke="var(--chart-axis)"
            strokeWidth={1.5}
          />
          <line
            x1={pad2.l}
            y1={pad2.t}
            x2={pad2.l}
            y2={pad2.t + plotH2}
            stroke="var(--chart-axis)"
            strokeWidth={1.5}
          />

          {/* Asymptote dashed lines for ρ=0.3 and ρ=0.8 */}
          <line
            x1={pad2.l}
            y1={y2(1 / Math.sqrt(0.3))}
            x2={w2 - pad2.r}
            y2={y2(1 / Math.sqrt(0.3))}
            stroke="var(--accent-primary)"
            strokeWidth={1.1}
            strokeDasharray="5 4"
            opacity={0.75}
          />
          <line
            x1={pad2.l}
            y1={y2(1 / Math.sqrt(0.8))}
            x2={w2 - pad2.r}
            y2={y2(1 / Math.sqrt(0.8))}
            stroke="var(--accent-danger)"
            strokeWidth={1.1}
            strokeDasharray="5 4"
            opacity={0.75}
          />

          {/* Three curves */}
          {rhos.map((r) => (
            <polyline
              key={r.rho}
              fill="none"
              stroke={r.color}
              strokeWidth={2.7}
              strokeLinejoin="round"
              points={buildCurve(r.rho)}
            />
          ))}

          {/* Highlighted N=4 vertical slice dots */}
          <circle cx={x2(4)} cy={y2(m4Zero)} r={5} fill="var(--accent-positive)" stroke="var(--bg-surface)" strokeWidth={2} />
          <text x={x2(4) - 6} y={y2(m4Zero) - 10} textAnchor="end" fontSize={11.5} fontWeight={700} fill="var(--accent-positive)">
            N=4: {m4Zero.toFixed(2)}×
          </text>

          <circle cx={x2(4)} cy={y2(m4Low)} r={5} fill="var(--accent-primary)" stroke="var(--bg-surface)" strokeWidth={2} />
          <text x={x2(4) + 8} y={y2(m4Low) - 6} fontSize={11} fontWeight={700} fill="var(--accent-primary)">
            {m4Low.toFixed(2)}×
          </text>

          <circle cx={x2(4)} cy={y2(m4High)} r={5} fill="var(--accent-danger)" stroke="var(--bg-surface)" strokeWidth={2} />
          <text x={x2(4) + 8} y={y2(m4High) + 14} fontSize={11} fontWeight={700} fill="var(--accent-danger)">
            {m4High.toFixed(2)}×
          </text>

          {/* Right legend & asymptote column */}
          <g transform={`translate(${w2 - pad2.r + 14}, ${pad2.t + 2})`}>
            <text x={0} y={12} fontSize={11.5} fontWeight={700} fill="var(--ink-primary)">
              相关性情景与渐近上限
            </text>

            <rect x={0} y={24} width={144} height={54} rx={7} fill="var(--accent-positive-soft)" stroke="var(--accent-positive-border)" />
            <text x={8} y={42} fontSize={11} fontWeight={700} fill="var(--accent-positive)">
              ρ = 0.0（零相关）
            </text>
            <text x={8} y={58} fontSize={10} fill="var(--ink-secondary)">
              N=4 翻倍至 2.00×
            </text>
            <text x={8} y={71} fontSize={10} fill="var(--ink-muted)">
              N=12 达 {analyticalSharpeMultiplier(12, 0).toFixed(2)}×
            </text>

            <rect x={0} y={88} width={144} height={54} rx={7} fill="var(--accent-primary-soft)" stroke="var(--accent-primary-border)" />
            <text x={8} y={106} fontSize={11} fontWeight={700} fill="var(--accent-primary)">
              ρ = 0.3（低相关）
            </text>
            <text x={8} y={122} fontSize={10} fill="var(--ink-secondary)">
              N=4 得 {m4Low.toFixed(2)}×，边际递减
            </text>
            <text x={8} y={135} fontSize={10} fill="var(--ink-muted)">
              上限 1/√0.3 = 1.83×
            </text>

            <rect x={0} y={152} width={144} height={66} rx={7} fill="var(--accent-danger-soft)" stroke="var(--accent-danger-border)" />
            <text x={8} y={170} fontSize={11} fontWeight={700} fill="var(--accent-danger)">
              ρ = 0.8（假分散）
            </text>
            <text x={8} y={186} fontSize={10} fill="var(--ink-secondary)">
              N=4 仅 {m4High.toFixed(2)}×
            </text>
            <text x={8} y={199} fontSize={10} fill="var(--ink-secondary)">
              硬天花板 = 1.12×
            </text>
            <text x={8} y={212} fontSize={9.5} fill="var(--ink-muted)">
              堆 100 个同源策略无效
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
            等权组合策略数量 N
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
            组合夏普放大倍数 M(N, ρ)
          </text>
        </svg>
      </FigureCard>
    </FigureStack>
  );
}
