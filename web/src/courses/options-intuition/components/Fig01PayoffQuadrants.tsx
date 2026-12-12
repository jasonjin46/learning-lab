import { FigureCard, FigureStack } from '../../../shell/ui/FigureCard';
import { priceBsmOption } from '../math/blackScholes';
import { analyzeSingleLegPayoff } from '../math/payoffAndParity';

/**
 * Lesson 1 Static Figures:
 * 1) Four basic option payoff quadrants at expiration (Long/Short Call & Put)
 * 2) Linear spot vs convex option asymmetry structure
 */
export function Fig01PayoffQuadrants() {
  // === Figure 1: Four quadrants (K = 100, premium = 5, S_T in [75, 125]) ===
  const w1 = 720;
  const h1 = 380;
  const K = 100;
  const prem = 5;
  const sMin1 = 75;
  const sMax1 = 125;
  const yMin1 = -22;
  const yMax1 = 22;

  const quads: Array<{
    type: 'call' | 'put';
    side: 'long' | 'short';
    title: string;
    role: string;
    maxGain: string;
    maxLoss: string;
    beLabel: string;
    accent: string;
    col: number;
    row: number;
  }> = [
    {
      type: 'call',
      side: 'long',
      title: '买 Call（Long Call）',
      role: '看涨 · 正凸性',
      maxGain: '最大盈利：+∞',
      maxLoss: '最大亏损：−$5（封顶）',
      beLabel: 'BE = $105',
      accent: 'var(--accent-positive)',
      col: 0,
      row: 0,
    },
    {
      type: 'call',
      side: 'short',
      title: '卖 Call（Short Call）',
      role: '看跌/横盘 · 负凸性',
      maxGain: '最大盈利：+$5（封顶）',
      maxLoss: '最大亏损：−∞（无上限）',
      beLabel: 'BE = $105',
      accent: 'var(--accent-danger)',
      col: 1,
      row: 0,
    },
    {
      type: 'put',
      side: 'long',
      title: '买 Put（Long Put）',
      role: '看跌保险 · 正凸性',
      maxGain: '最大盈利：$95 (K−V₀)',
      maxLoss: '最大亏损：−$5（封顶）',
      beLabel: 'BE = $95',
      accent: 'var(--accent-primary)',
      col: 0,
      row: 1,
    },
    {
      type: 'put',
      side: 'short',
      title: '卖 Put（Short Put）',
      role: '看不跌 · 负凸性接盘',
      maxGain: '最大盈利：+$5（封顶）',
      maxLoss: '最大亏损：−$95 (V₀−K)',
      beLabel: 'BE = $95',
      accent: 'var(--accent-warning)',
      col: 1,
      row: 1,
    },
  ];

  // === Figure 2: Linear Spot vs Convex Option Asymmetry ===
  const w2 = 720;
  const h2 = 335;
  const p2 = { x0: 58, x1: 444, y0: 42, y1: 278 };
  const sMin2 = 70;
  const sMax2 = 130;
  const pnlMin2 = -30;
  const pnlMax2 = 30;
  const x2 = (s: number) => p2.x0 + ((s - sMin2) / (sMax2 - sMin2)) * (p2.x1 - p2.x0);
  const y2 = (v: number) => p2.y1 - ((v - pnlMin2) / (pnlMax2 - pnlMin2)) * (p2.y1 - p2.y0);

  const bsmAtm = priceBsmOption('call', {
    spot: 100,
    strike: 100,
    timeYears: 30 / 365,
    rate: 0.05,
    vol: 0.3,
  });
  const callPrem = bsmAtm.price; // ~$3.62

  const spotLinePts: string[] = [];
  const callExpPts: string[] = [];
  const callT0Pts: string[] = [];
  const shieldPoly: string[] = [];

  for (let i = 0; i <= 120; i++) {
    const s = sMin2 + (i / 120) * (sMax2 - sMin2);
    const spotPnl = s - 100;
    const expPnl = Math.max(s - 100, 0) - callPrem;
    const t0Pnl =
      priceBsmOption('call', {
        spot: s,
        strike: 100,
        timeYears: 30 / 365,
        rate: 0.05,
        vol: 0.3,
      }).price - callPrem;

    spotLinePts.push(`${x2(s).toFixed(1)},${y2(spotPnl).toFixed(1)}`);
    callExpPts.push(`${x2(s).toFixed(1)},${y2(expPnl).toFixed(1)}`);
    callT0Pts.push(`${x2(s).toFixed(1)},${y2(t0Pnl).toFixed(1)}`);
  }

  // Shaded downside protection area between Call payoff and Linear Spot for S < 100 - callPrem
  const crossS = 100 - callPrem;
  for (let i = 0; i <= 40; i++) {
    const s = sMin2 + (i / 40) * (crossS - sMin2);
    shieldPoly.push(`${x2(s).toFixed(1)},${y2(-callPrem).toFixed(1)}`);
  }
  for (let i = 40; i >= 0; i--) {
    const s = sMin2 + (i / 40) * (crossS - sMin2);
    shieldPoly.push(`${x2(s).toFixed(1)},${y2(s - 100).toFixed(1)}`);
  }

  return (
    <FigureStack>
      <FigureCard
        eyebrow="FIG 01-A · FOUR BASIC OPTION PAYOFF QUADRANTS"
        title="期权四大基础头寸到期损益四象限（K = $100，权利金 V₀ = $5）"
        caption="每一张期权在行权价 K 处把线性盈亏折弯为两段：左列买方用有限权利金（−$5）锁定亏损下限并享有向上弯曲的正凸性；右列卖方用 +$5 封顶收益换取高胜率，却必须承接越过盈亏平衡点后的线性乃至无限尾部亏损。"
        footnote="到期净盈亏精确由 analyzeSingleLegPayoff 计算。绿色区域为盈利区（PnL > 0），红色区域为亏损区（PnL < 0）。"
      >
        <svg viewBox={`0 0 ${w1} ${h1}`} role="img" aria-label="期权四大基础头寸到期损益四象限图">
          {quads.map((q) => {
            const cardW = 342;
            const cardH = 176;
            const cx0 = 14 + q.col * 352;
            const cy0 = 10 + q.row * 186;
            const gx0 = cx0 + 38;
            const gx1 = cx0 + cardW - 18;
            const gy0 = cy0 + 44;
            const gy1 = cy0 + cardH - 36;

            const sx = (s: number) => gx0 + ((s - sMin1) / (sMax1 - sMin1)) * (gx1 - gx0);
            const sy = (v: number) => {
              const clamped = Math.max(yMin1, Math.min(yMax1, v));
              return gy1 - ((clamped - yMin1) / (yMax1 - yMin1)) * (gy1 - gy0);
            };

            const res = analyzeSingleLegPayoff({
              type: q.type,
              side: q.side,
              strike: K,
              spot: K,
              premium: prem,
              vol: 0.25,
              timeYears: 30 / 365,
              rate: 0.05,
              spotGridMin: sMin1,
              spotGridMax: sMax1,
              gridPoints: 51,
            });

            const linePts = res.spots
              .map((s, i) => `${sx(s).toFixed(1)},${sy(res.pnl[i]).toFixed(1)}`)
              .join(' ');

            // Positive & negative fill polygons relative to PnL = 0
            const posPolyPts: string[] = [`${sx(sMin1).toFixed(1)},${sy(0).toFixed(1)}`];
            const negPolyPts: string[] = [`${sx(sMin1).toFixed(1)},${sy(0).toFixed(1)}`];
            res.spots.forEach((s, i) => {
              const p = res.pnl[i];
              posPolyPts.push(`${sx(s).toFixed(1)},${sy(Math.max(0, p)).toFixed(1)}`);
              negPolyPts.push(`${sx(s).toFixed(1)},${sy(Math.min(0, p)).toFixed(1)}`);
            });
            posPolyPts.push(`${sx(sMax1).toFixed(1)},${sy(0).toFixed(1)}`);
            negPolyPts.push(`${sx(sMax1).toFixed(1)},${sy(0).toFixed(1)}`);

            const premY = q.side === 'long' ? -prem : prem;

            return (
              <g key={`${q.side}-${q.type}`}>
                <rect
                  x={cx0}
                  y={cy0}
                  width={cardW}
                  height={cardH}
                  rx={10}
                  fill="var(--bg-surface)"
                  stroke="var(--border-subtle)"
                />
                <text x={cx0 + 14} y={cy0 + 22} fontSize={12.5} fontWeight={700} fill={q.accent}>
                  {q.title}
                </text>
                <text
                  x={cx0 + cardW - 14}
                  y={cy0 + 22}
                  textAnchor="end"
                  fontSize={10.5}
                  fill="var(--ink-muted)"
                >
                  {q.role}
                </text>

                {/* Shaded profit/loss areas */}
                <polygon points={posPolyPts.join(' ')} fill="var(--accent-positive-soft)" opacity={0.75} />
                <polygon points={negPolyPts.join(' ')} fill="var(--accent-danger-soft)" opacity={0.75} />

                {/* Zero horizontal axis & strike vertical line */}
                <line x1={gx0} y1={sy(0)} x2={gx1} y2={sy(0)} stroke="var(--chart-axis)" strokeWidth={1.3} />
                <line
                  x1={sx(K)}
                  y1={gy0}
                  x2={sx(K)}
                  y2={gy1}
                  stroke="var(--border-strong)"
                  strokeDasharray="3 3"
                  strokeWidth={1.1}
                />
                <line x1={gx0} y1={gy0} x2={gx0} y2={gy1} stroke="var(--chart-axis)" strokeWidth={1.1} />

                {/* Y ticks */}
                <text x={gx0 - 5} y={sy(0) + 3.5} textAnchor="end" fontSize={10} fill="var(--ink-muted)">
                  0
                </text>
                <text x={gx0 - 5} y={sy(premY) + 3.5} textAnchor="end" fontSize={10} fontWeight={700} fill={q.accent}>
                  {premY > 0 ? '+$5' : '−$5'}
                </text>

                {/* Payoff polyline */}
                <polyline
                  fill="none"
                  stroke={q.accent}
                  strokeWidth={2.6}
                  strokeLinejoin="round"
                  points={linePts}
                />

                {/* Strike K & Breakeven dots */}
                <circle cx={sx(K)} cy={sy(premY)} r={3.8} fill={q.accent} />
                <circle
                  cx={sx(res.breakeven)}
                  cy={sy(0)}
                  r={4.2}
                  fill="var(--bg-surface)"
                  stroke="var(--ink-primary)"
                  strokeWidth={2}
                />
                <text
                  x={sx(K)}
                  y={gy1 + 12}
                  textAnchor="middle"
                  fontSize={10}
                  fill="var(--ink-muted)"
                >
                  K=$100
                </text>
                <text
                  x={q.type === 'call' ? sx(res.breakeven) + 4 : sx(res.breakeven) - 4}
                  y={q.side === 'long' ? sy(0) - 7 : sy(0) + 14}
                  textAnchor={q.type === 'call' ? 'start' : 'end'}
                  fontSize={10}
                  fontWeight={700}
                  fill="var(--ink-primary)"
                >
                  {q.beLabel}
                </text>

                {/* Bottom max gain / max loss footer strip */}
                <text x={cx0 + 14} y={cy0 + cardH - 10} fontSize={10.5} fontWeight={600} fill="var(--accent-positive)">
                  {q.maxGain}
                </text>
                <text
                  x={cx0 + cardW - 14}
                  y={cy0 + cardH - 10}
                  textAnchor="end"
                  fontSize={10.5}
                  fontWeight={600}
                  fill="var(--accent-danger)"
                >
                  {q.maxLoss}
                </text>
              </g>
            );
          })}
        </svg>
      </FigureCard>

      <FigureCard
        eyebrow="FIG 01-B · LINEAR SPOT VS CONVEX OPTION ASYMMETRY"
        title="线性现货 vs 凸性期权：收益曲线为何弯曲，卖方高胜率陷阱何在"
        caption="持有正股（灰色虚线）盈亏呈 1:1 对称直线；买入平值 Call（实线与虚线折角）则借由有限赔付在左侧截断下跌亏损，在右侧完整保留上行斜率，令期权价值关于标的价格严格呈向上弯曲的凸函数（Merton Theorem IV）。"
        footnote="左图 BSM 现价曲线参数：S₀=$100, K=$100, T=30 天, r=5%, σ=30%（权利金 V₀ ≈ $3.62）。案例来源：[Doc02-Merton71]、[Doc06-CboeMargin, p.31]。"
      >
        <svg viewBox={`0 0 ${w2} ${h2}`} role="img" aria-label="线性现货与凸性期权收益不对称结构对比图">
          {/* Left panel container */}
          <rect
            x={12}
            y={10}
            width={444}
            height={314}
            rx={10}
            fill="var(--bg-surface)"
            stroke="var(--border-subtle)"
          />
          <text x={26} y={32} fontSize={12.5} fontWeight={700} fill="var(--ink-primary)">
            A. 现货直线 vs 买 Call 正凸性曲线（S₀ = K = $100）
          </text>

          {/* Downside shield polygon */}
          <polygon points={shieldPoly.join(' ')} fill="var(--accent-positive-soft)" opacity={0.7} />

          {/* Grid */}
          {[-20, -10, 0, 10, 20].map((v) => (
            <g key={v}>
              <line
                x1={p2.x0}
                y1={y2(v)}
                x2={p2.x1}
                y2={y2(v)}
                stroke={v === 0 ? 'var(--chart-axis)' : 'var(--chart-grid)'}
                strokeWidth={v === 0 ? 1.5 : 0.8}
              />
              <text x={p2.x0 - 6} y={y2(v) + 4} textAnchor="end" fontSize={10.5} fill="var(--ink-muted)">
                {v > 0 ? `+$${v}` : v < 0 ? `−$${Math.abs(v)}` : '$0'}
              </text>
            </g>
          ))}
          {[75, 85, 100, 115, 125].map((s) => (
            <g key={s}>
              <line
                x1={x2(s)}
                y1={p2.y0}
                x2={x2(s)}
                y2={p2.y1}
                stroke={s === 100 ? 'var(--border-strong)' : 'var(--chart-grid)'}
                strokeDasharray={s === 100 ? '4 3' : undefined}
                strokeWidth={s === 100 ? 1.2 : 0.7}
              />
              <text x={x2(s)} y={p2.y1 + 15} textAnchor="middle" fontSize={10.5} fill="var(--ink-muted)">
                ${s}
              </text>
            </g>
          ))}
          <line x1={p2.x0} y1={p2.y0} x2={p2.x0} y2={p2.y1} stroke="var(--chart-axis)" strokeWidth={1.3} />

          {/* Linear spot */}
          <polyline
            fill="none"
            stroke="var(--ink-muted)"
            strokeWidth={1.8}
            strokeDasharray="6 4"
            points={spotLinePts.join(' ')}
          />
          <text x={x2(124)} y={y2(24) - 8} textAnchor="end" fontSize={10.5} fontWeight={600} fill="var(--ink-muted)">
            线性现货 (斜率恒为 1)
          </text>

          {/* Call expiration piecewise */}
          <polyline
            fill="none"
            stroke="var(--accent-primary)"
            strokeWidth={2.2}
            strokeDasharray="4 3"
            points={callExpPts.join(' ')}
          />
          {/* Call T+0 smooth convex curve */}
          <polyline
            fill="none"
            stroke="var(--accent-positive)"
            strokeWidth={2.8}
            points={callT0Pts.join(' ')}
          />

          {/* Callout labels */}
          <text x={x2(81)} y={y2(-14)} textAnchor="middle" fontSize={11} fontWeight={700} fill="var(--accent-positive)">
            下行亏损封顶 (−${callPrem.toFixed(2)})
          </text>
          <text x={x2(81)} y={y2(-14) + 14} textAnchor="middle" fontSize={10} fill="var(--ink-secondary)">
            现货跌 −$30 时，买 Call 免受尾部击穿
          </text>
          <text x={x2(117)} y={y2(12) + 12} textAnchor="middle" fontSize={10.5} fontWeight={700} fill="var(--accent-positive)">
            T+0 凸性现价曲线
          </text>
          <text x={x2(119)} y={y2(10) + 28} textAnchor="middle" fontSize={10} fill="var(--accent-primary)">
            虚线：到期折线
          </text>

          <text x={(p2.x0 + p2.x1) / 2} y={312} textAnchor="middle" fontSize={11} fill="var(--ink-secondary)">
            标的资产价格 S
          </text>

          {/* Right comparison panel */}
          <rect
            x={466}
            y={10}
            width={242}
            height={314}
            rx={10}
            fill="var(--bg-surface)"
            stroke="var(--border-subtle)"
          />
          <text x={480} y={32} fontSize={12.5} fontWeight={700} fill="var(--ink-primary)">
            B. 凸性方向与实证警钟
          </text>

          <rect
            x={478}
            y={46}
            width={218}
            height={82}
            rx={8}
            fill="var(--accent-positive-soft)"
            stroke="var(--accent-positive-border)"
          />
          <text x={488} y={66} fontSize={11.5} fontWeight={700} fill="var(--accent-positive)">
            买方（正凸性 · 向上弯曲）
          </text>
          <text x={488} y={84} fontSize={10.5} fill="var(--ink-secondary)">
            • 亏损封顶于权利金，盈利随波动扩张
          </text>
          <text x={488} y={101} fontSize={10.5} fill="var(--ink-secondary)">
            • 虚值买方胜率常仅 15%–35%，
          </text>
          <text x={488} y={116} fontSize={10.5} fill="var(--ink-secondary)">
            　须防横盘与高 IV 耗尽本金
          </text>

          <rect
            x={478}
            y={138}
            width={218}
            height={88}
            rx={8}
            fill="var(--accent-danger-soft)"
            stroke="var(--accent-danger-border)"
          />
          <text x={488} y={158} fontSize={11.5} fontWeight={700} fill="var(--accent-danger)">
            裸卖方（负凸性 · 高胜率陷阱）
          </text>
          <text x={488} y={176} fontSize={10.5} fill="var(--ink-secondary)">
            • 胜率 70%–85%，但尾部亏损按 1:1 扩张
          </text>
          <text x={488} y={193} fontSize={10.5} fill="var(--ink-secondary)">
            • Cboe 案例：收 $10 权利金冻 $4,100
          </text>
          <text x={488} y={210} fontSize={10.5} fill="var(--ink-secondary)">
            • 1995 巴林银行裸卖跨式巨亏 $13 亿
          </text>

          <rect
            x={478}
            y={236}
            width={218}
            height={74}
            rx={8}
            fill="var(--bg-subtle)"
            stroke="var(--border-subtle)"
          />
          <text x={488} y={255} fontSize={11} fontWeight={700} fill="var(--ink-primary)">
            Merton (1971) 奇异合约边界
          </text>
          <text x={488} y={272} fontSize={10.5} fill="var(--ink-secondary)">
            向下敲出看涨期权（Down-and-Out）
          </text>
          <text x={488} y={288} fontSize={10.5} fill="var(--ink-secondary)">
            贴近障碍线时呈严格凹函数，
          </text>
          <text x={488} y={303} fontSize={10.5} fill="var(--ink-muted)">
            不可将香草期权凸性外推至障碍合约
          </text>
        </svg>
      </FigureCard>
    </FigureStack>
  );
}
