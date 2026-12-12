import { FigureCard, FigureStack } from '../../../shell/ui/FigureCard';
import { priceBsmOption } from '../math/blackScholes';

/**
 * Lesson 5 Static Figures:
 * 1) BSM Delta S-curve steepening & ATM Gamma singularity spike across 90d / 30d / 3d
 * 2) 2021 GME Gamma Squeeze market-maker negative-Gamma mechanical buying feedback loop
 */
export function Fig05DeltaGamma() {
  // === Figure 1: Dual charts for Delta & Gamma across 90d, 30d, 3d (K=100, r=5%, vol=25%) ===
  const w1 = 720;
  const h1 = 345;
  const sMin = 76;
  const sMax = 124;
  const K = 100;
  const vol = 0.25;
  const rate = 0.05;

  const maturities = [
    {
      days: 90,
      label: '90 天（平缓）',
      color: 'var(--accent-primary)',
      dash: '6 3',
      width: 2.1,
    },
    {
      days: 30,
      label: '30 天（常规）',
      color: 'var(--accent-warning)',
      dash: undefined,
      width: 2.3,
    },
    {
      days: 3,
      label: '3 天（临期尖峰）',
      color: 'var(--accent-danger)',
      dash: undefined,
      width: 2.8,
    },
  ];

  // Left chart: Delta in [0, 1]
  const dBox = { x0: 54, x1: 338, y0: 66, y1: 274 };
  const dx = (s: number) => dBox.x0 + ((s - sMin) / (sMax - sMin)) * (dBox.x1 - dBox.x0);
  const dy = (val: number) => dBox.y1 - val * (dBox.y1 - dBox.y0);

  // Right chart: Gamma in [0, gMax]
  const gBox = { x0: 414, x1: 696, y0: 66, y1: 274 };
  const gx = (s: number) => gBox.x0 + ((s - sMin) / (sMax - sMin)) * (gBox.x1 - gBox.x0);

  const atmGamma90 = priceBsmOption('call', { spot: K, strike: K, timeYears: 90 / 365, rate, vol }).gamma;
  const atmGamma30 = priceBsmOption('call', { spot: K, strike: K, timeYears: 30 / 365, rate, vol }).gamma;
  const atmGamma3 = priceBsmOption('call', { spot: K, strike: K, timeYears: 3 / 365, rate, vol }).gamma;
  const gMax = Math.ceil(atmGamma3 * 1.12 * 25) / 25; // clean round upper bound (~0.20)
  const gy = (val: number) => gBox.y1 - (Math.min(val, gMax) / gMax) * (gBox.y1 - gBox.y0);

  const series = maturities.map((m) => {
    const T = m.days / 365;
    const deltaPts: string[] = [];
    const gammaPts: string[] = [];
    for (let i = 0; i <= 120; i++) {
      const s = sMin + (i / 120) * (sMax - sMin);
      const res = priceBsmOption('call', { spot: s, strike: K, timeYears: T, rate, vol });
      deltaPts.push(`${dx(s).toFixed(1)},${dy(res.delta).toFixed(1)}`);
      gammaPts.push(`${gx(s).toFixed(1)},${gy(res.gamma).toFixed(1)}`);
    }
    return { ...m, deltaPts: deltaPts.join(' '), gammaPts: gammaPts.join(' ') };
  });

  // === Figure 2: 2021 GME Gamma Squeeze positive-feedback loop (viewBox 720x346) ===
  const w2 = 720;
  const h2 = 346;

  return (
    <FigureStack>
      <FigureCard
        eyebrow="FIG 05-A · BSM DELTA STEEPENING & GAMMA SINGULARITY"
        title="不同剩余期限（90 天 / 30 天 / 3 天）下的 Delta 陡化与平值 Gamma 奇点"
        caption="由真实正态 CDF / PDF（BSM 闭式解）精确绘制：随着剩余期限从 90 天压缩至 3 天，左图 Call Delta 从平缓 S 型收缩为行权价 K = $100 处的近垂直阶跃；右图平值 Gamma 按 1/√T 飙升至 5.48 倍（0.032 → 0.176），微小价格抖动即可触发巨幅 Delta 跳变。"
        footnote="计算参数：K = $100, r = 5%, σ = 25%。公式：Δ_C = N(d₁)，Γ = n(d₁) / (S·σ·√T)（欧式 Call 与 Put 的 Gamma 严格相等）。"
      >
        <svg viewBox={`0 0 ${w1} ${h1}`} role="img" aria-label="不同剩余期限下 BSM Delta 与 Gamma 曲线图">
          {/* Top shared legend */}
          <line x1={22} y1={18} x2={44} y2={18} stroke="var(--accent-primary)" strokeWidth={2.2} strokeDasharray="6 3" />
          <text x={50} y={22} fontSize={11} fontWeight={600} fill="var(--ink-secondary)">
            90 天（平缓）
          </text>
          <line x1={152} y1={18} x2={174} y2={18} stroke="var(--accent-warning)" strokeWidth={2.3} />
          <text x={180} y={22} fontSize={11} fontWeight={600} fill="var(--ink-secondary)">
            30 天（常规）
          </text>
          <line x1={282} y1={18} x2={304} y2={18} stroke="var(--accent-danger)" strokeWidth={2.8} />
          <text x={310} y={22} fontSize={11} fontWeight={700} fill="var(--accent-danger)">
            3 天（临期奇点，Γ 放大 √30 = 5.48×）
          </text>

          {/* Left panel: Delta */}
          <rect x={12} y={34} width={342} height={298} rx={10} fill="var(--bg-surface)" stroke="var(--border-subtle)" />
          <text x={26} y={55} fontSize={12.5} fontWeight={700} fill="var(--ink-primary)">
            A. Call Delta (Δ = ∂V/∂S) 临期阶跃陡化
          </text>

          {[0, 0.25, 0.5, 0.75, 1.0].map((v) => (
            <g key={v}>
              <line
                x1={dBox.x0}
                y1={dy(v)}
                x2={dBox.x1}
                y2={dy(v)}
                stroke={v === 0.5 ? 'var(--border-strong)' : 'var(--chart-grid)'}
                strokeDasharray={v === 0.5 ? '4 3' : undefined}
                strokeWidth={0.9}
              />
              <text x={dBox.x0 - 6} y={dy(v) + 4} textAnchor="end" fontSize={10} fill="var(--ink-muted)">
                {v.toFixed(2)}
              </text>
            </g>
          ))}
          {[80, 90, 100, 110, 120].map((s) => (
            <g key={s}>
              <line
                x1={dx(s)}
                y1={dBox.y0}
                x2={dx(s)}
                y2={dBox.y1}
                stroke={s === 100 ? 'var(--border-strong)' : 'var(--chart-grid)'}
                strokeDasharray={s === 100 ? '4 3' : undefined}
                strokeWidth={s === 100 ? 1.2 : 0.7}
              />
              <text x={dx(s)} y={dBox.y1 + 15} textAnchor="middle" fontSize={10} fontWeight={s === 100 ? 700 : 400} fill={s === 100 ? 'var(--ink-primary)' : 'var(--ink-muted)'}>
                ${s}
              </text>
            </g>
          ))}
          <line x1={dBox.x0} y1={dBox.y1} x2={dBox.x1} y2={dBox.y1} stroke="var(--chart-axis)" strokeWidth={1.3} />
          <line x1={dBox.x0} y1={dBox.y0} x2={dBox.x0} y2={dBox.y1} stroke="var(--chart-axis)" strokeWidth={1.3} />

          {series.map((s) => (
            <polyline
              key={`d-${s.days}`}
              fill="none"
              stroke={s.color}
              strokeWidth={s.width}
              strokeDasharray={s.dash}
              points={s.deltaPts}
            />
          ))}

          <circle cx={dx(100)} cy={dy(0.5)} r={4.2} fill="var(--ink-primary)" stroke="var(--bg-surface)" strokeWidth={1.8} />
          <text x={dx(100) + 10} y={dy(0.5) + 16} fontSize={10.5} fontWeight={700} fill="var(--accent-danger)">
            临期 3 天：在 K=$100
          </text>
          <text x={dx(100) + 10} y={dy(0.5) + 30} fontSize={10} fill="var(--ink-secondary)">
            0 → 1 剧烈跳变（Pin Risk）
          </text>
          <text x={(dBox.x0 + dBox.x1) / 2} y={318} textAnchor="middle" fontSize={11} fill="var(--ink-secondary)">
            标的价格 S（行权价 K = $100）
          </text>

          {/* Right panel: Gamma */}
          <rect x={366} y={34} width={342} height={298} rx={10} fill="var(--bg-surface)" stroke="var(--border-subtle)" />
          <text x={380} y={55} fontSize={12.5} fontWeight={700} fill="var(--ink-primary)">
            B. Gamma (Γ = ∂²V/∂S²) 平值奇点尖峰
          </text>

          {[0, 0.05, 0.1, 0.15, 0.2].filter((v) => v <= gMax + 1e-6).map((v) => (
            <g key={v}>
              <line x1={gBox.x0} y1={gy(v)} x2={gBox.x1} y2={gy(v)} stroke="var(--chart-grid)" strokeWidth={0.9} />
              <text x={gBox.x0 - 6} y={gy(v) + 4} textAnchor="end" fontSize={10} fill="var(--ink-muted)">
                {v.toFixed(2)}
              </text>
            </g>
          ))}
          {[80, 90, 100, 110, 120].map((s) => (
            <g key={s}>
              <line
                x1={gx(s)}
                y1={gBox.y0}
                x2={gx(s)}
                y2={gBox.y1}
                stroke={s === 100 ? 'var(--border-strong)' : 'var(--chart-grid)'}
                strokeDasharray={s === 100 ? '4 3' : undefined}
                strokeWidth={s === 100 ? 1.2 : 0.7}
              />
              <text x={gx(s)} y={gBox.y1 + 15} textAnchor="middle" fontSize={10} fontWeight={s === 100 ? 700 : 400} fill={s === 100 ? 'var(--ink-primary)' : 'var(--ink-muted)'}>
                ${s}
              </text>
            </g>
          ))}
          <line x1={gBox.x0} y1={gBox.y1} x2={gBox.x1} y2={gBox.y1} stroke="var(--chart-axis)" strokeWidth={1.3} />
          <line x1={gBox.x0} y1={gBox.y0} x2={gBox.x0} y2={gBox.y1} stroke="var(--chart-axis)" strokeWidth={1.3} />

          {series.map((s) => (
            <polyline
              key={`g-${s.days}`}
              fill="none"
              stroke={s.color}
              strokeWidth={s.width}
              strokeDasharray={s.dash}
              points={s.gammaPts}
            />
          ))}

          {/* Exact ATM Gamma callouts placed in clear whitespace with leader lines */}
          <line
            x1={gx(100) + 5}
            y1={gy(atmGamma3)}
            x2={gx(100) + 26}
            y2={gy(atmGamma3)}
            stroke="var(--accent-danger)"
            strokeWidth={1.1}
            strokeDasharray="3 2"
          />
          <circle cx={gx(100)} cy={gy(atmGamma3)} r={4.5} fill="var(--accent-danger)" stroke="var(--bg-surface)" strokeWidth={1.8} />
          <text x={gx(100) + 29} y={gy(atmGamma3) + 4} fontSize={10.5} fontWeight={700} fill="var(--accent-danger)">
            3天峰值 {atmGamma3.toFixed(3)}
          </text>

          <polyline
            points={`${gx(100) - 48},170 ${gx(100) - 31},170 ${gx(100) - 3},${gy(atmGamma30) - 3}`}
            fill="none"
            stroke="var(--accent-warning)"
            strokeWidth={1.1}
            strokeDasharray="3 2"
          />
          <circle cx={gx(100)} cy={gy(atmGamma30)} r={4} fill="var(--accent-warning)" stroke="var(--bg-surface)" strokeWidth={1.6} />
          <text x={gx(100) - 51} y={174} textAnchor="end" fontSize={10.5} fontWeight={700} fill="var(--accent-warning)">
            30天 {atmGamma30.toFixed(3)}
          </text>

          <polyline
            points={`${gx(100) + 52},182 ${gx(100) + 35},182 ${gx(100) + 3},${gy(atmGamma90) - 3}`}
            fill="none"
            stroke="var(--accent-primary)"
            strokeWidth={1.1}
            strokeDasharray="3 2"
          />
          <circle cx={gx(100)} cy={gy(atmGamma90)} r={3.8} fill="var(--accent-primary)" stroke="var(--bg-surface)" strokeWidth={1.6} />
          <text x={gx(100) + 55} y={186} fontSize={10.5} fontWeight={700} fill="var(--accent-primary)">
            90天 {atmGamma90.toFixed(3)}
          </text>

          <text x={(gBox.x0 + gBox.x1) / 2} y={318} textAnchor="middle" fontSize={11} fill="var(--ink-secondary)">
            标的价格 S（两翼虚实值 Gamma 迅速归零）
          </text>
        </svg>
      </FigureCard>

      <FigureCard
        eyebrow="FIG 05-B · 2021 GME GAMMA SQUEEZE FEEDBACK LOOP"
        title="2021 年 GME 轧空（Gamma Squeeze）：做市商负 Gamma 机械追买正反馈闭环"
        caption="当大量散户集中买入近月虚值 Call，做市商作为对手盘被迫持有剧烈的负 Gamma。股价每上涨一截，做市商的负 Delta 缺口便急剧扩大，量化风控不得不机械买入正股回补，反向助推股价继续飙升（$20 → $483）。"
        footnote="机制对照：买方正 Gamma 顺势自动加仓、逆势减仓（凸性增益 ½·Γ·(ΔS)²）；卖方负 Gamma 方向相反，暴涨逼空时被迫高位追买。"
      >
        <svg viewBox={`0 0 ${w2} ${h2}`} role="img" aria-label="2021 GME 轧空做市商负 Gamma 机械追买正反馈闭环图">
          <defs>
            <marker
              id="opt-f05b-arrow"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="7"
              markerHeight="7"
              orient="auto"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent-danger)" />
            </marker>
          </defs>

          {/* Center Core Event Emblem */}
          <rect
            x={268}
            y={104}
            width={184}
            height={78}
            rx={14}
            fill="var(--accent-danger-soft)"
            stroke="var(--accent-danger)"
            strokeWidth={2}
          />
          <text x={360} y={128} textAnchor="middle" fontSize={12} fontWeight={700} fill="var(--accent-danger)">
            Gamma Squeeze 正反馈
          </text>
          <text x={360} y={149} textAnchor="middle" fontSize={14} fontWeight={700} fill="var(--ink-primary)">
            GME：$20 → $483
          </text>
          <text x={360} y={168} textAnchor="middle" fontSize={10.5} fill="var(--ink-secondary)">
            2021 年 1 月数个交易日
          </text>

          {/* Node 1: Top */}
          <rect
            x={210}
            y={14}
            width={300}
            height={58}
            rx={10}
            fill="var(--bg-surface)"
            stroke="var(--accent-primary)"
            strokeWidth={1.7}
          />
          <text x={360} y={36} textAnchor="middle" fontSize={12} fontWeight={700} fill="var(--accent-primary)">
            ① 散户集中抢购近月虚值 Call
          </text>
          <text x={360} y={56} textAnchor="middle" fontSize={10.5} fill="var(--ink-secondary)">
            廉价权利金撬动极高临期正 Gamma，买盘涌入期权链
          </text>

          {/* Node 2: Right */}
          <rect
            x={494}
            y={104}
            width={212}
            height={78}
            rx={10}
            fill="var(--bg-surface)"
            stroke="var(--accent-warning)"
            strokeWidth={1.7}
          />
          <text x={600} y={126} textAnchor="middle" fontSize={12} fontWeight={700} fill="var(--accent-warning)">
            ② 做市商被迫卖 Call
          </text>
          <text x={600} y={146} textAnchor="middle" fontSize={10.5} fill="var(--ink-secondary)">
            充当对手盘累积巨额负 Gamma
          </text>
          <text x={600} y={164} textAnchor="middle" fontSize={10.5} fill="var(--ink-muted)">
            初始须买入少量正股对冲 Delta
          </text>

          {/* Node 3: Bottom */}
          <rect
            x={210}
            y={212}
            width={300}
            height={58}
            rx={10}
            fill="var(--bg-surface)"
            stroke="var(--accent-danger)"
            strokeWidth={1.7}
          />
          <text x={360} y={234} textAnchor="middle" fontSize={12} fontWeight={700} fill="var(--accent-danger)">
            ③ 股价急涨 → 负 Delta 缺口剧增
          </text>
          <text x={360} y={254} textAnchor="middle" fontSize={10.5} fill="var(--ink-secondary)">
            虚值 Call 迅速转实值，做市商空头 Δ 从 −0.15 扩至 −0.75
          </text>

          {/* Node 4: Left */}
          <rect
            x={14}
            y={104}
            width={212}
            height={78}
            rx={10}
            fill="var(--bg-surface)"
            stroke="var(--accent-danger)"
            strokeWidth={1.7}
          />
          <text x={120} y={126} textAnchor="middle" fontSize={12} fontWeight={700} fill="var(--accent-danger)">
            ④ 现货市场机械追买正股
          </text>
          <text x={120} y={146} textAnchor="middle" fontSize={10.5} fill="var(--ink-secondary)">
            风控引擎不计成本买股补齐 Δ≈0
          </text>
          <text x={120} y={164} textAnchor="middle" fontSize={10.5} fontWeight={700} fill="var(--accent-danger)">
            买盘推升股价 → 触发下一轮追买
          </text>

          {/* Curved clockwise feedback arrows */}
          {/* 1 -> 2 */}
          <path
            d="M 514 44 C 578 44, 600 66, 600 98"
            fill="none"
            stroke="var(--accent-danger)"
            strokeWidth={2.2}
            markerEnd="url(#opt-f05b-arrow)"
          />
          {/* 2 -> 3 */}
          <path
            d="M 600 184 C 600 224, 574 242, 516 242"
            fill="none"
            stroke="var(--accent-danger)"
            strokeWidth={2.2}
            markerEnd="url(#opt-f05b-arrow)"
          />
          {/* 3 -> 4 */}
          <path
            d="M 206 242 C 146 242, 120 224, 120 188"
            fill="none"
            stroke="var(--accent-danger)"
            strokeWidth={2.2}
            markerEnd="url(#opt-f05b-arrow)"
          />
          {/* 4 -> 1 (closing the loop) */}
          <path
            d="M 120 100 C 120 62, 146 44, 204 44"
            fill="none"
            stroke="var(--accent-danger)"
            strokeWidth={2.2}
            markerEnd="url(#opt-f05b-arrow)"
          />

          {/* Bottom exchange rule strip (2 centered lines, strictly inside viewBox) */}
          <rect
            x={14}
            y={284}
            width={692}
            height={50}
            rx={8}
            fill="var(--bg-subtle)"
            stroke="var(--border-subtle)"
          />
          <text x={360} y={304} textAnchor="middle" fontSize={11} fill="var(--ink-secondary)">
            <tspan fontWeight={700} fill="var(--ink-primary)">
              交易所防踩踏机制（Pin Risk）：
            </tspan>
            Deribit 在交割前最后 30 分钟（07:30–08:00 UTC）
          </text>
          <text x={360} y={322} textAnchor="middle" fontSize={11} fill="var(--ink-secondary)">
            按 (1 − t/30) 线性衰减推送 Delta，缓和临期盘口剧烈来回对冲
          </text>
        </svg>
      </FigureCard>
    </FigureStack>
  );
}
