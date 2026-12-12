import { FigureCard, FigureStack } from '../../../shell/ui/FigureCard';
import { priceBsmOption } from '../math/blackScholes';

/**
 * Lesson 2 Static Figures:
 * 1) Option total price = Intrinsic Value + Time Value decomposition (ATM peak & negative time value on deep-ITM European Put)
 * 2) Put-Call Parity C - P = S - K·e^(-rT) synthetic replication & no-arbitrage scale
 */
export function Fig02IntrinsicAndParity() {
  // === Figure 1: Dual panel decomposition (Call left, European Put with negative TV right) ===
  const w1 = 720;
  const h1 = 345;

  // Left: Call (K=100, r=5%, T=0.5, sigma=25%) over S in [65, 135]
  const lBox = { x0: 54, x1: 338, y0: 62, y1: 256 };
  const lsMin = 65;
  const lsMax = 135;
  const lvMax = 42;
  const lx = (s: number) => lBox.x0 + ((s - lsMin) / (lsMax - lsMin)) * (lBox.x1 - lBox.x0);
  const ly = (v: number) => lBox.y1 - (Math.min(v, lvMax) / lvMax) * (lBox.y1 - lBox.y0);

  const callTotalPts: string[] = [];
  const callIntrPts: string[] = [];
  const callTvTop: string[] = [];
  const callTvBot: string[] = [];

  for (let i = 0; i <= 70; i++) {
    const s = lsMin + (i / 70) * (lsMax - lsMin);
    const res = priceBsmOption('call', {
      spot: s,
      strike: 100,
      timeYears: 0.5,
      rate: 0.05,
      vol: 0.25,
    });
    callTotalPts.push(`${lx(s).toFixed(1)},${ly(res.price).toFixed(1)}`);
    callIntrPts.push(`${lx(s).toFixed(1)},${ly(res.intrinsicValue).toFixed(1)}`);
    callTvTop.push(`${lx(s).toFixed(1)},${ly(res.price).toFixed(1)}`);
    callTvBot.unshift(`${lx(s).toFixed(1)},${ly(res.intrinsicValue).toFixed(1)}`);
  }
  const callAtm = priceBsmOption('call', {
    spot: 100,
    strike: 100,
    timeYears: 0.5,
    rate: 0.05,
    vol: 0.25,
  });

  // Right: European Put (exact lesson example: K=100, r=8%, T=1.0, sigma=15%) over S in [45, 130]
  const rBox = { x0: 410, x1: 694, y0: 62, y1: 256 };
  const rsMin = 45;
  const rsMax = 130;
  const rvMax = 58;
  const rx = (s: number) => rBox.x0 + ((s - rsMin) / (rsMax - rsMin)) * (rBox.x1 - rBox.x0);
  const ry = (v: number) => rBox.y1 - (Math.min(v, rvMax) / rvMax) * (rBox.y1 - rBox.y0);

  const putTotalPts: string[] = [];
  const putIntrPts: string[] = [];
  const negTvTop: string[] = [];
  const negTvBot: string[] = [];
  const posTvTop: string[] = [];
  const posTvBot: string[] = [];

  for (let i = 0; i <= 85; i++) {
    const s = rsMin + (i / 85) * (rsMax - rsMin);
    const res = priceBsmOption('put', {
      spot: s,
      strike: 100,
      timeYears: 1.0,
      rate: 0.08,
      vol: 0.15,
    });
    putTotalPts.push(`${rx(s).toFixed(1)},${ry(res.price).toFixed(1)}`);
    putIntrPts.push(`${rx(s).toFixed(1)},${ry(res.intrinsicValue).toFixed(1)}`);
    if (res.price < res.intrinsicValue) {
      negTvTop.push(`${rx(s).toFixed(1)},${ry(res.intrinsicValue).toFixed(1)}`);
      negTvBot.unshift(`${rx(s).toFixed(1)},${ry(res.price).toFixed(1)}`);
    } else {
      posTvTop.push(`${rx(s).toFixed(1)},${ry(res.price).toFixed(1)}`);
      posTvBot.unshift(`${rx(s).toFixed(1)},${ry(res.intrinsicValue).toFixed(1)}`);
    }
  }
  const put65 = priceBsmOption('put', {
    spot: 65,
    strike: 100,
    timeYears: 1.0,
    rate: 0.08,
    vol: 0.15,
  }); // price = $27.35, intrinsic = $35.00, timeValue = -$7.65

  // === Figure 2: Put-Call Parity Scale Diagram (viewBox 720x330) ===
  const w2 = 720;
  const h2 = 330;

  return (
    <FigureStack>
      <FigureCard
        eyebrow="FIG 02-A · INTRINSIC VALUE VS TIME VALUE DECOMPOSITION"
        title="期权总价 = 内在价值 + 时间价值：平值达峰与深度实值欧式 Put 负时间价值"
        caption="左图：无分红欧式 Call 的总价始终高于内在价值折线，时间价值在平值 S = K = $100 处达到峰值。右图：在正利率 r = 8%、T = 1 年下，欧式 Put 持有人被迫延迟 1 年收取 $100 现金，深度实值区总价跌破内在价值，S = $65 时时间价值低至 −$7.65。"
        footnote="由 priceBsmOption 实时计算：右图完全对应正文算例 S=$65, K=$100, r=8%, T=1年, σ=15%（内在 $35.00 vs 理论价 $27.35）。"
      >
        <svg viewBox={`0 0 ${w1} ${h1}`} role="img" aria-label="期权内在价值与时间价值分解曲线">
          {/* Two cards */}
          <rect
            x={12}
            y={10}
            width={342}
            height={324}
            rx={10}
            fill="var(--bg-surface)"
            stroke="var(--border-subtle)"
          />
          <rect
            x={366}
            y={10}
            width={342}
            height={324}
            rx={10}
            fill="var(--bg-surface)"
            stroke="var(--border-subtle)"
          />

          {/* === LEFT: European Call === */}
          <text x={26} y={33} fontSize={12.5} fontWeight={700} fill="var(--accent-primary)">
            A. 欧式 Call 分解（K=$100, r=5%, T=0.5年）
          </text>
          <text x={26} y={49} fontSize={10.5} fill="var(--ink-muted)">
            时间价值恒为正，在平值 S = K 处达到最大
          </text>

          {/* Grid */}
          {[0, 10, 20, 30, 40].map((v) => (
            <g key={v}>
              <line x1={lBox.x0} y1={ly(v)} x2={lBox.x1} y2={ly(v)} stroke="var(--chart-grid)" strokeWidth={0.8} />
              <text x={lBox.x0 - 6} y={ly(v) + 3.5} textAnchor="end" fontSize={10} fill="var(--ink-muted)">
                ${v}
              </text>
            </g>
          ))}
          {[70, 85, 100, 115, 130].map((s) => (
            <g key={s}>
              <line
                x1={lx(s)}
                y1={lBox.y0}
                x2={lx(s)}
                y2={lBox.y1}
                stroke={s === 100 ? 'var(--border-strong)' : 'var(--chart-grid)'}
                strokeDasharray={s === 100 ? '4 3' : undefined}
                strokeWidth={s === 100 ? 1.2 : 0.7}
              />
              <text x={lx(s)} y={lBox.y1 + 15} textAnchor="middle" fontSize={10} fill="var(--ink-muted)">
                ${s}
              </text>
            </g>
          ))}
          <line x1={lBox.x0} y1={lBox.y1} x2={lBox.x1} y2={lBox.y1} stroke="var(--chart-axis)" strokeWidth={1.3} />
          <line x1={lBox.x0} y1={lBox.y0} x2={lBox.x0} y2={lBox.y1} stroke="var(--chart-axis)" strokeWidth={1.3} />

          {/* Time value shaded band */}
          <polygon points={[...callTvTop, ...callTvBot].join(' ')} fill="var(--accent-primary-soft)" opacity={0.85} />
          {/* Intrinsic dashed */}
          <polyline fill="none" stroke="var(--ink-muted)" strokeWidth={1.8} strokeDasharray="5 3" points={callIntrPts.join(' ')} />
          {/* Total price solid */}
          <polyline fill="none" stroke="var(--accent-primary)" strokeWidth={2.6} points={callTotalPts.join(' ')} />

          {/* ATM Peak marker */}
          <line
            x1={lx(100)}
            y1={ly(0)}
            x2={lx(100)}
            y2={ly(callAtm.price)}
            stroke="var(--accent-positive)"
            strokeWidth={2.2}
          />
          <circle cx={lx(100)} cy={ly(callAtm.price)} r={4.5} fill="var(--accent-positive)" stroke="var(--bg-surface)" strokeWidth={1.8} />
          <text x={lx(100) - 8} y={ly(callAtm.price) - 10} textAnchor="end" fontSize={11} fontWeight={700} fill="var(--accent-positive)">
            平值达峰 TV=${callAtm.timeValue.toFixed(2)}
          </text>
          <text x={lx(122)} y={ly(22) + 22} textAnchor="middle" fontSize={10} fill="var(--ink-muted)">
            内在价值 max(S−K, 0)
          </text>

          {/* Bottom legend strip */}
          <rect x={26} y={282} width={314} height={40} rx={7} fill="var(--bg-subtle)" stroke="var(--border-subtle)" />
          <text x={36} y={299} fontSize={10.5} fontWeight={600} fill="var(--ink-primary)">
            虚值区 (S&lt;K) · 平值峰值 (S=K) · 实值区 (S&gt;K)
          </text>
          <text x={36} y={314} fontSize={10} fill="var(--ink-muted)">
            推迟支付 K 省利息，无分红 Call 总价严格高于内在价值
          </text>

          {/* === RIGHT: European Put with Negative TV === */}
          <text x={380} y={33} fontSize={12.5} fontWeight={700} fill="var(--accent-danger)">
            B. 欧式 Put 分解（K=$100, r=8%, T=1年, σ=15%）
          </text>
          <text x={380} y={49} fontSize={10.5} fill="var(--ink-muted)">
            正利率下深实值欧式 Put 出现负时间价值区
          </text>

          {[0, 15, 30, 45].map((v) => (
            <g key={v}>
              <line x1={rBox.x0} y1={ry(v)} x2={rBox.x1} y2={ry(v)} stroke="var(--chart-grid)" strokeWidth={0.8} />
              <text x={rBox.x0 - 6} y={ry(v) + 3.5} textAnchor="end" fontSize={10} fill="var(--ink-muted)">
                ${v}
              </text>
            </g>
          ))}
          {[50, 65, 85, 100, 120].map((s) => (
            <g key={s}>
              <line
                x1={rx(s)}
                y1={rBox.y0}
                x2={rx(s)}
                y2={rBox.y1}
                stroke={s === 100 || s === 65 ? 'var(--border-strong)' : 'var(--chart-grid)'}
                strokeDasharray={s === 100 || s === 65 ? '4 3' : undefined}
                strokeWidth={s === 100 || s === 65 ? 1.2 : 0.7}
              />
              <text x={rx(s)} y={rBox.y1 + 15} textAnchor="middle" fontSize={10} fontWeight={s === 65 ? 700 : 400} fill={s === 65 ? 'var(--accent-danger)' : 'var(--ink-muted)'}>
                ${s}
              </text>
            </g>
          ))}
          <line x1={rBox.x0} y1={rBox.y1} x2={rBox.x1} y2={rBox.y1} stroke="var(--chart-axis)" strokeWidth={1.3} />
          <line x1={rBox.x0} y1={rBox.y0} x2={rBox.x0} y2={rBox.y1} stroke="var(--chart-axis)" strokeWidth={1.3} />

          {/* Negative & Positive TV bands */}
          <polygon points={[...negTvTop, ...negTvBot].join(' ')} fill="var(--accent-danger-soft)" opacity={0.9} />
          <polygon points={[...posTvTop, ...posTvBot].join(' ')} fill="var(--accent-positive-soft)" opacity={0.85} />

          {/* Intrinsic dashed */}
          <polyline fill="none" stroke="var(--ink-muted)" strokeWidth={1.8} strokeDasharray="5 3" points={putIntrPts.join(' ')} />
          {/* European Put total solid */}
          <polyline fill="none" stroke="var(--accent-danger)" strokeWidth={2.6} points={putTotalPts.join(' ')} />

          {/* S = 65 negative TV callout */}
          <line x1={rx(65)} y1={ry(put65.intrinsicValue)} x2={rx(65)} y2={ry(put65.price)} stroke="var(--accent-danger)" strokeWidth={2.2} />
          <circle cx={rx(65)} cy={ry(put65.intrinsicValue)} r={3.8} fill="var(--ink-muted)" />
          <circle cx={rx(65)} cy={ry(put65.price)} r={4.5} fill="var(--accent-danger)" stroke="var(--bg-surface)" strokeWidth={1.8} />
          <text x={rx(65) + 8} y={ry(put65.intrinsicValue) - 4} fontSize={10.5} fontWeight={700} fill="var(--ink-secondary)">
            内在 ${put65.intrinsicValue.toFixed(0)}
          </text>
          <text x={rx(65) + 8} y={ry(put65.price) + 14} fontSize={11} fontWeight={700} fill="var(--accent-danger)">
            欧式价 ${put65.price.toFixed(2)} (TV=${put65.timeValue.toFixed(2)})
          </text>
          <text x={rx(104)} y={ry(8) - 8} fontSize={10} fontWeight={700} fill="var(--accent-positive)">
            正 TV 区
          </text>

          {/* Bottom note */}
          <rect x={380} y={282} width={314} height={40} rx={7} fill="var(--accent-danger-soft)" stroke="var(--accent-danger-border)" />
          <text x={390} y={299} fontSize={10.5} fontWeight={700} fill="var(--accent-danger)">
            为什么深实值欧式 Put 低于内在价值？
          </text>
          <text x={390} y={314} fontSize={10} fill="var(--ink-secondary)">
            无法提前行权，被迫延迟 1 年拿 $100 现金损失贴现利息
          </text>
        </svg>
      </FigureCard>

      <FigureCard
        eyebrow="FIG 02-B · PUT-CALL PARITY NO-ARBITRAGE SCALE"
        title="看涨-看跌平价恒等式：合成复制与无套利天平（不依赖任何波动率模型）"
        caption="只要两套资产组合在到期日任何股价下终值恒等，无套利原则就强制它们今日建造成本相等。偏离即存在静态复制套利，但在现实中受美式提前行权与难借股融券费约束。"
        footnote="无股息形式：C + K·e^(−rT) = S + P ⇒ C − P = S − K·e^(−rT)。连续股息率 q 下将 S 换为 S·e^(−qT)。来源：[Doc02-Merton71, p.37–47]。"
      >
        <svg viewBox={`0 0 ${w2} ${h2}`} role="img" aria-label="看涨看跌平价恒等式合成复制与无套利天平图">
          {/* Fulcrum & Balance beam */}
          <line x1={170} y1={182} x2={550} y2={182} stroke="var(--chart-axis)" strokeWidth={3} strokeLinecap="round" />
          <polygon points="360,184 344,212 376,212" fill="var(--accent-primary)" />
          <circle cx={360} cy={182} r={6} fill="var(--bg-surface)" stroke="var(--accent-primary)" strokeWidth={2.5} />
          <text x={360} y={204} textAnchor="middle" fontSize={10.5} fontWeight={700} fill="var(--badge-solid-fg)">
            =
          </text>

          {/* Left Pan: Portfolio A */}
          <line x1={170} y1={164} x2={170} y2={182} stroke="var(--accent-primary)" strokeWidth={2} />
          <rect
            x={20}
            y={16}
            width={300}
            height={148}
            rx={11}
            fill="var(--bg-surface)"
            stroke="var(--accent-primary-border)"
            strokeWidth={1.8}
          />
          <rect x={20} y={16} width={300} height={36} rx={11} fill="var(--accent-primary-soft)" />
          <text x={170} y={39} textAnchor="middle" fontSize={12.5} fontWeight={700} fill="var(--accent-primary)">
            组合 A：买入 Call + 折现现金 K·e^(−rT)
          </text>

          <rect x={34} y={64} width={272} height={36} rx={6} fill="var(--bg-subtle)" />
          <text x={44} y={80} fontSize={11} fontWeight={700} fill="var(--ink-primary)">
            若到期 S_T &gt; K：
          </text>
          <text x={144} y={80} fontSize={11} fill="var(--ink-secondary)">
            付 $K 行权买入标的 → 得 S_T
          </text>
          <text x={44} y={94} fontSize={10} fill="var(--ink-muted)">
            现金到期恰增至 $K，刚好覆盖行权款
          </text>

          <rect x={34} y={108} width={272} height={36} rx={6} fill="var(--bg-subtle)" />
          <text x={44} y={124} fontSize={11} fontWeight={700} fill="var(--ink-primary)">
            若到期 S_T ≤ K：
          </text>
          <text x={144} y={124} fontSize={11} fill="var(--ink-secondary)">
            放弃 Call 保留现金 → 得 K
          </text>
          <text x={44} y={138} fontSize={10.5} fontWeight={700} fill="var(--accent-primary)">
            到期终值恒等于 max(S_T, K)
          </text>

          {/* Right Pan: Portfolio B */}
          <line x1={550} y1={164} x2={550} y2={182} stroke="var(--accent-positive)" strokeWidth={2} />
          <rect
            x={400}
            y={16}
            width={300}
            height={148}
            rx={11}
            fill="var(--bg-surface)"
            stroke="var(--accent-positive-border)"
            strokeWidth={1.8}
          />
          <rect x={400} y={16} width={300} height={36} rx={11} fill="var(--accent-positive-soft)" />
          <text x={550} y={39} textAnchor="middle" fontSize={12.5} fontWeight={700} fill="var(--accent-positive)">
            组合 B：买入现货 S + 买入欧式 Put
          </text>

          <rect x={414} y={64} width={272} height={36} rx={6} fill="var(--bg-subtle)" />
          <text x={424} y={80} fontSize={11} fontWeight={700} fill="var(--ink-primary)">
            若到期 S_T &gt; K：
          </text>
          <text x={524} y={80} fontSize={11} fill="var(--ink-secondary)">
            Put 作废保留现货 → 得 S_T
          </text>
          <text x={424} y={94} fontSize={10} fill="var(--ink-muted)">
            若含股息 q，期初购 e^(−qT) 股再投资恰成 1 股
          </text>

          <rect x={414} y={108} width={272} height={36} rx={6} fill="var(--bg-subtle)" />
          <text x={424} y={124} fontSize={11} fontWeight={700} fill="var(--ink-primary)">
            若到期 S_T ≤ K：
          </text>
          <text x={524} y={124} fontSize={11} fill="var(--ink-secondary)">
            行使 Put 按 $K 卖出 → 得 K
          </text>
          <text x={424} y={138} fontSize={10.5} fontWeight={700} fill="var(--accent-positive)">
            到期终值同样恒等于 max(S_T, K)
          </text>

          {/* Center Core Equation Banner */}
          <rect
            x={160}
            y={222}
            width={400}
            height={36}
            rx={8}
            fill="var(--bg-surface)"
            stroke="var(--accent-primary)"
            strokeWidth={1.6}
          />
          <text x={360} y={245} textAnchor="middle" fontSize={13.5} fontWeight={700} fill="var(--ink-primary)">
            C − P = S − K·e^(−rT)　（合成远期多头恒等式）
          </text>

          {/* Bottom two practical takeaway cards */}
          <rect
            x={20}
            y={268}
            width={334}
            height={50}
            rx={8}
            fill="var(--accent-positive-soft)"
            stroke="var(--accent-positive-border)"
          />
          <text x={32} y={287} fontSize={11} fontWeight={700} fill="var(--accent-positive)">
            正向套利（当 C − P &gt; S − PV(K)）：
          </text>
          <text x={32} y={305} fontSize={10.5} fill="var(--ink-secondary)">
            卖 Call + 买 Put + 买正股 + 借 PV(K)，锁定无风险价差
          </text>

          <rect
            x={366}
            y={268}
            width={334}
            height={50}
            rx={8}
            fill="var(--accent-warning-soft)"
            stroke="var(--accent-warning-border)"
          />
          <text x={378} y={287} fontSize={11} fontWeight={700} fill="var(--accent-warning)">
            现实套利边界（美式行权与难借股摩擦）：
          </text>
          <text x={378} y={305} fontSize={10.5} fill="var(--ink-secondary)">
            美式退化为不等式；高借券费（如 2000 Palm）阻断反向套利
          </text>
        </svg>
      </FigureCard>
    </FigureStack>
  );
}
