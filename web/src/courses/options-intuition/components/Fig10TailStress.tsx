import { FigureCard, FigureStack } from '../../../shell/ui/FigureCard';
import { priceBsmOption } from '../math/blackScholes';

/**
 * Lesson 10 Static Figures:
 * 1) Naked Short Put Margin Cliff (10% OTM floor -> 15-20% jump + panic MV surge -> premature liquidation redline)
 * 2) Cross-market institutional blind spots: Deribit Inverse Put 1/S death spiral & SPX A.M. SOQ gap (30% outside intraday range)
 */
export function Fig10TailStress() {
  // === Figure 1: Naked Short Put Margin Cliff vs Defined-Risk Spread (viewBox 720x340) ===
  const w1 = 720;
  const h1 = 340;
  const p1 = { x0: 62, x1: 506, y0: 42, y1: 274 };

  // Underlying crash from 0% (S=100) to -40% (S=60), K=90 (10% OTM initially), T=25/365, r=4%
  // Panic IV escalates linearly from 20% at S=100 to 60% (3x) at S=65
  const K = 90;
  const T = 25 / 365;
  const r = 0.04;
  const initEquity = 24.0; // 2.3x initial margin (~$10.3), looks comfortable in calm regime!
  const initMv = priceBsmOption('put', { spot: 100, strike: K, timeYears: T, rate: r, vol: 0.2 }).price;
  const spreadWidth = 10; // Bull Put Spread K=90/80
  const initSpreadCredit =
    initMv - priceBsmOption('put', { spot: 100, strike: K - spreadWidth, timeYears: T, rate: r, vol: 0.2 }).price;
  const spreadMargin = spreadWidth - initSpreadCredit; // flat ~$9.78

  const dropMax = 40; // 0% to -40%
  const yMax1 = 48; // $48 per share
  const x1 = (dropPct: number) => p1.x0 + (dropPct / dropMax) * (p1.x1 - p1.x0);
  const y1 = (usd: number) => p1.y1 - (Math.max(0, Math.min(usd, yMax1)) / yMax1) * (p1.y1 - p1.y0);

  const mmPts: string[] = [];
  const mvPts: string[] = [];
  const eqPts: string[] = [];
  const liqZoneTop: string[] = [];
  const liqZoneBot: string[] = [];

  let liqDrop = -1;
  let liqEq = 0;

  for (let i = 0; i <= 80; i++) {
    const dropPct = (i / 80) * dropMax;
    const S = 100 * (1 - dropPct / 100);
    const iv = 0.2 + 0.4 * Math.min(1, dropPct / 35);
    const mv = priceBsmOption('put', { spot: S, strike: K, timeYears: T, rate: r, vol: iv }).price;
    const otm = Math.max(0, S - K);
    const baseReq = Math.max(0.1 * K, 0.2 * S - otm);
    const mm = mv + baseReq;
    const eq = Math.max(0, initEquity + initMv - mv);

    mmPts.push(`${x1(dropPct).toFixed(1)},${y1(mm).toFixed(1)}`);
    mvPts.push(`${x1(dropPct).toFixed(1)},${y1(mv).toFixed(1)}`);
    eqPts.push(`${x1(dropPct).toFixed(1)},${y1(eq).toFixed(1)}`);

    if (liqDrop < 0 && eq <= mm) {
      liqDrop = dropPct;
      liqEq = eq;
    }
    if (eq <= mm) {
      liqZoneTop.push(`${x1(dropPct).toFixed(1)},${y1(mm).toFixed(1)}`);
      liqZoneBot.unshift(`${x1(dropPct).toFixed(1)},${y1(eq).toFixed(1)}`);
    }
  }

  // === Figure 2: Cross-Market Institutional Blind Spots (viewBox 720x345) ===
  const w2 = 720;
  const h2 = 345;

  // Left panel: Deribit Inverse Put 1/S payoff & margin vs Linear Put (normalized S/K from 1.0 down to 0.25)
  const iBox = { x0: 54, x1: 338, y0: 66, y1: 254 };
  const dropInvMax = 75; // 0% to -75% drop (S/K from 1.0 to 0.25)
  const coinMax = 3.4;
  const ix = (dropPct: number) => iBox.x0 + (dropPct / dropInvMax) * (iBox.x1 - iBox.x0);
  const iy = (coins: number) => iBox.y1 - (Math.min(coins, coinMax) / coinMax) * (iBox.y1 - iBox.y0);

  const invPayoffPts: string[] = [];
  const invMmPts: string[] = [];
  const linPayoffPts: string[] = [];

  for (let i = 0; i <= 75; i++) {
    const dropPct = i; // S/K = 1 - dropPct/100
    const sRatio = 1 - dropPct / 100;
    const coinPayoff = (1 - sRatio) / sRatio; // (K - S) / S
    const mmCoin = Math.max(0.075, 0.075 * coinPayoff) + coinPayoff; // Deribit formula
    const linNorm = 1 - sRatio; // Linear USD payoff / K (capped at 1.0)
    invPayoffPts.push(`${ix(dropPct).toFixed(1)},${iy(coinPayoff).toFixed(1)}`);
    invMmPts.push(`${ix(dropPct).toFixed(1)},${iy(mmCoin).toFixed(1)}`);
    linPayoffPts.push(`${ix(dropPct).toFixed(1)},${iy(linNorm).toFixed(1)}`);
  }

  return (
    <FigureStack>
      <FigureCard
        eyebrow="FIG 10-A · NAKED SHORT PUT MARGIN CLIFF"
        title="裸卖空 Put 保证金悬崖（个股 20% 档）：平稳期 10% 地板 → 跌穿跳升 20% 叠加 MV 倍增的强平红线"
        caption="开仓时账户权益（$24）高达初始保证金（$10.3）的 2.3 倍，看似充裕；但标的仅下跌约 11% 击穿行权价 K = $90 后，虚值抵扣归零且恐慌 IV 飙升推高空头市值 MV，维持保证金骤升与权益线交叉——在账户本金尚余逾 $20、远未归零时即被强平出局。绿色水平线则显示有限风险价差（Bull Put Spread）的恒定封顶保证金。"
        footnote="主曲线按 Cboe 个股/窄基/VIX 20% 档公式实时计算：MM = MV + max(10%·K, 20%·S − OTM)（宽基股指如 SPX 为 15%·S 档），K=$90, S₀=$100, T=25天, IV 随下跌由 20% 升至 60%。来源：[Doc06-CboeMargin]。"
      >
        <svg viewBox={`0 0 ${w1} ${h1}`} role="img" aria-label="裸卖空 Put 保证金悬崖与强平红线曲线图">
          {/* Left chart container */}
          <rect x={12} y={10} width={508} height={320} rx={10} fill="var(--bg-surface)" stroke="var(--border-subtle)" />
          <text x={26} y={32} fontSize={12.5} fontWeight={700} fill="var(--ink-primary)">
            A. 裸卖空维持保证金悬崖 vs 账户权益（个股 20% 档，K = $90 Put）
          </text>

          {/* Liquidation danger zone fill */}
          {liqZoneTop.length > 0 && (
            <polygon
              points={[...liqZoneTop, ...liqZoneBot].join(' ')}
              fill="var(--accent-danger-soft)"
              opacity={0.78}
            />
          )}

          {/* Grid */}
          {[0, 10, 20, 30, 40].map((v) => (
            <g key={v}>
              <line x1={p1.x0} y1={y1(v)} x2={p1.x1} y2={y1(v)} stroke="var(--chart-grid)" strokeWidth={0.85} />
              <text x={p1.x0 - 6} y={y1(v) + 4} textAnchor="end" fontSize={10.5} fill="var(--ink-muted)">
                ${v}
              </text>
            </g>
          ))}
          {[0, 10, 20, 30, 40].map((d) => (
            <g key={d}>
              <line
                x1={x1(d)}
                y1={p1.y0}
                x2={x1(d)}
                y2={p1.y1}
                stroke={d === 10 ? 'var(--accent-warning)' : 'var(--chart-grid)'}
                strokeDasharray={d === 10 ? '4 3' : undefined}
                strokeWidth={d === 10 ? 1.3 : 0.8}
              />
              <text
                x={d === 40 ? x1(d) + 4 : x1(d)}
                y={p1.y1 + 15}
                textAnchor={d === 40 ? 'end' : 'middle'}
                fontSize={10.5}
                fontWeight={d === 10 ? 700 : 400}
                fill={d === 10 ? 'var(--accent-warning)' : 'var(--ink-muted)'}
              >
                {d === 0 ? '0% ($100)' : `−${d}% ($${100 - d})`}
              </text>
            </g>
          ))}
          <line x1={p1.x0} y1={p1.y1} x2={p1.x1} y2={p1.y1} stroke="var(--chart-axis)" strokeWidth={1.4} />
          <line x1={p1.x0} y1={p1.y0} x2={p1.x0} y2={p1.y1} stroke="var(--chart-axis)" strokeWidth={1.4} />

          {/* Defined-risk spread flat capped margin */}
          <line
            x1={p1.x0}
            y1={y1(spreadMargin)}
            x2={p1.x1}
            y2={y1(spreadMargin)}
            stroke="var(--accent-positive)"
            strokeWidth={2.2}
            strokeDasharray="6 3"
          />
          <text x={p1.x1 - 4} y={y1(spreadMargin) - 6} textAnchor="end" fontSize={10.5} fontWeight={700} fill="var(--accent-positive)">
            价差/铁鹰封顶保证金（恒定 ${spreadMargin.toFixed(1)}）
          </text>

          {/* Put Market Value MV surge (dashed muted) */}
          <polyline fill="none" stroke="var(--accent-warning)" strokeWidth={1.8} strokeDasharray="4 3" points={mvPts.join(' ')} />

          {/* Naked Short Put Maintenance Margin MM */}
          <polyline fill="none" stroke="var(--accent-danger)" strokeWidth={2.8} points={mmPts.join(' ')} />

          {/* Account Equity */}
          <polyline fill="none" stroke="var(--accent-primary)" strokeWidth={2.6} points={eqPts.join(' ')} />

          {/* Strike breach label */}
          <text x={x1(10) - 4} y={p1.y0 + 14} textAnchor="end" fontSize={10} fontWeight={700} fill="var(--accent-warning)">
            跌穿 K=$90
          </text>
          <text x={x1(10) - 4} y={p1.y0 + 27} textAnchor="end" fontSize={9.5} fill="var(--ink-muted)">
            虚值抵扣归零
          </text>

          {/* Liquidation crossover marker */}
          {liqDrop >= 0 && (
            <g>
              <circle
                cx={x1(liqDrop)}
                cy={y1(liqEq)}
                r={5.5}
                fill="var(--accent-danger)"
                stroke="var(--bg-surface)"
                strokeWidth={2}
              />
              <text
                x={x1(liqDrop) + 8}
                y={y1(liqEq) - 10}
                fontSize={11}
                fontWeight={700}
                fill="var(--accent-danger)"
              >
                强平红线交叉点（跌 −{liqDrop.toFixed(0)}%）
              </text>
              <text
                x={x1(liqDrop) + 8}
                y={y1(liqEq) + 4}
                fontSize={10}
                fill="var(--ink-secondary)"
              >
                权益尚余 ${liqEq.toFixed(1)}，远未归零即强平
              </text>
            </g>
          )}

          {/* Curve tags at right */}
          <text x={x1(38)} y={y1(41.5)} textAnchor="end" fontSize={10.5} fontWeight={700} fill="var(--accent-danger)">
            裸卖 MM = MV + 基础计提
          </text>
          <text x={x1(38)} y={y1(26)} textAnchor="end" fontSize={10} fontWeight={600} fill="var(--accent-warning)">
            合约市值 MV 随 IV 倍增
          </text>
          <text x={x1(24)} y={y1(13.5)} textAnchor="middle" fontSize={10.5} fontWeight={700} fill="var(--accent-danger)">
            强平缺口区 (Equity &lt; MM)
          </text>

          <text x={(p1.x0 + p1.x1) / 2} y={316} textAnchor="middle" fontSize={11} fill="var(--ink-secondary)">
            标的暴跌幅度（伴随恐慌 IV 从 20% 跃升至 60%）
          </text>

          {/* Right legend & case box */}
          <rect x={530} y={10} width={178} height={320} rx={10} fill="var(--bg-surface)" stroke="var(--border-subtle)" />
          <text x={542} y={32} fontSize={12} fontWeight={700} fill="var(--ink-primary)">
            B. 曲线图例与实证
          </text>

          <line x1={542} y1={52} x2={564} y2={52} stroke="var(--accent-danger)" strokeWidth={2.8} />
          <text x={570} y={56} fontSize={10.5} fontWeight={700} fill="var(--accent-danger)">
            裸卖维持保证金 MM
          </text>

          <line x1={542} y1={74} x2={564} y2={74} stroke="var(--accent-primary)" strokeWidth={2.6} />
          <text x={570} y={78} fontSize={10.5} fontWeight={700} fill="var(--accent-primary)">
            账户实时净权益
          </text>

          <line x1={542} y1={96} x2={564} y2={96} stroke="var(--accent-warning)" strokeWidth={1.8} strokeDasharray="4 3" />
          <text x={570} y={100} fontSize={10.5} fontWeight={600} fill="var(--accent-warning)">
            空头合约市值 MV
          </text>

          <line x1={542} y1={118} x2={564} y2={118} stroke="var(--accent-positive)" strokeWidth={2.2} strokeDasharray="6 3" />
          <text x={570} y={122} fontSize={10.5} fontWeight={700} fill="var(--accent-positive)">
            Bull Put 价差保证金
          </text>

          <rect x={540} y={134} width={158} height={84} rx={8} fill="var(--accent-danger-soft)" stroke="var(--accent-danger-border)" />
          <text x={548} y={152} fontSize={10.5} fontWeight={700} fill="var(--accent-danger)">
            2018 Volmageddon
          </text>
          <text x={548} y={168} fontSize={10} fill="var(--ink-secondary)">
            VIX 单日暴涨 +115.6%
          </text>
          <text x={548} y={184} fontSize={10} fill="var(--ink-secondary)">
            (17.31 → 37.32)，做空
          </text>
          <text x={548} y={200} fontSize={10} fill="var(--ink-secondary)">
            波动率 XIV 一夜 −90%
          </text>

          <rect x={540} y={226} width={158} height={96} rx={8} fill="var(--bg-subtle)" stroke="var(--border-subtle)" />
          <text x={548} y={244} fontSize={10.5} fontWeight={700} fill="var(--ink-primary)">
            Cboe 宽基指 Put (410×)
          </text>
          <text x={548} y={260} fontSize={9.5} fill="var(--ink-secondary)">
            S=445.35 卖 K=410 Put
          </text>
          <text x={548} y={275} fontSize={9.5} fill="var(--ink-secondary)">
            15% 档触发 10%·K 地板：
          </text>
          <text x={548} y={291} fontSize={9.5} fill="var(--ink-secondary)">
            仅收 $10 权利金，却须
          </text>
          <text x={548} y={307} fontSize={10} fontWeight={700} fill="var(--accent-warning)">
            冻结 $4,100 保证金
          </text>
        </svg>
      </FigureCard>

      <FigureCard
        eyebrow="FIG 10-B · CROSS-MARKET INSTITUTIONAL BLIND SPOTS"
        title="跨市场制度性死角双图：Deribit 币本位反向 1/S 双杀 & SPX 周五早盘 SOQ 跳空"
        caption="左图：币本位反向 Put 赔付按 (K−S)/S 呈双曲线发散，跌穿 K/2 后单张赔付超 1 枚币并触发 1.075×Mark 保证金惩罚，同时抵押币美元价值腰斩。右图：第三周五传统 SPX 期权周四收盘停盘、周五按 500 只成分股开盘集合竞价 SOQ (SET) 结算，约 30% 季度到期日跳出当日高低区间。"
        footnote="来源：Deribit 反向与组合保证金官方规范 [Doc05-Deribit, L69–L105, L329] 及 Cboe 2009–2024 年 61 个季度到期日统计 [Doc07-SPX-SOQ]。"
      >
        <svg viewBox={`0 0 ${w2} ${h2}`} role="img" aria-label="Deribit 币本位反向 Put 双杀曲线与 SPX 早盘 SOQ 跳空示意图">
          {/* Two cards */}
          <rect x={12} y={10} width={342} height={324} rx={10} fill="var(--bg-surface)" stroke="var(--border-subtle)" />
          <rect x={366} y={10} width={342} height={324} rx={10} fill="var(--bg-surface)" stroke="var(--border-subtle)" />

          {/* === LEFT PANEL: Deribit Inverse Put 1/S Spiral === */}
          <text x={26} y={33} fontSize={12.5} fontWeight={700} fill="var(--accent-danger)">
            A. Deribit 币本位反向 Put：1/S 双杀曲线
          </text>
          <text x={26} y={49} fontSize={10.5} fill="var(--ink-muted)">
            赔付币数 (K−S)/S 无上限爆发 + 抵押币美元贬值
          </text>

          {/* Grid */}
          {[0, 1, 2, 3].map((c) => (
            <g key={c}>
              <line
                x1={iBox.x0}
                y1={iy(c)}
                x2={iBox.x1}
                y2={iy(c)}
                stroke={c === 1 ? 'var(--accent-warning)' : 'var(--chart-grid)'}
                strokeDasharray={c === 1 ? '4 3' : undefined}
                strokeWidth={c === 1 ? 1.2 : 0.8}
              />
              <text x={iBox.x0 - 6} y={iy(c) + 4} textAnchor="end" fontSize={10} fill="var(--ink-muted)">
                {c.toFixed(0)} 币
              </text>
            </g>
          ))}
          {[0, 25, 50, 75].map((d) => (
            <g key={d}>
              <line
                x1={ix(d)}
                y1={iBox.y0}
                x2={ix(d)}
                y2={iBox.y1}
                stroke={d === 50 ? 'var(--accent-danger-border)' : 'var(--chart-grid)'}
                strokeDasharray={d === 50 ? '4 3' : undefined}
                strokeWidth={d === 50 ? 1.3 : 0.7}
              />
              <text x={ix(d)} y={iBox.y1 + 15} textAnchor="middle" fontSize={10} fontWeight={d === 50 ? 700 : 400} fill={d === 50 ? 'var(--accent-danger)' : 'var(--ink-muted)'}>
                {d === 0 ? 'S=K' : `−${d}%`}
              </text>
            </g>
          ))}
          <line x1={iBox.x0} y1={iBox.y1} x2={iBox.x1} y2={iBox.y1} stroke="var(--chart-axis)" strokeWidth={1.3} />
          <line x1={iBox.x0} y1={iBox.y0} x2={iBox.x0} y2={iBox.y1} stroke="var(--chart-axis)" strokeWidth={1.3} />

          {/* Linear USD Put reference (capped at 1.0) */}
          <polyline fill="none" stroke="var(--accent-positive)" strokeWidth={2} strokeDasharray="5 3" points={linPayoffPts.join(' ')} />
          <text x={ix(72)} y={iy(0.75) + 14} textAnchor="end" fontSize={10} fontWeight={600} fill="var(--accent-positive)">
            线性 USDC 封顶 ≤1.0×K
          </text>

          {/* Inverse MM (1.075 * Mark) */}
          <polyline fill="none" stroke="var(--accent-warning)" strokeWidth={2} strokeDasharray="3 2" points={invMmPts.join(' ')} />
          {/* Inverse coin payoff (K-S)/S */}
          <polyline fill="none" stroke="var(--accent-danger)" strokeWidth={2.8} points={invPayoffPts.join(' ')} />

          {/* K/2 critical point */}
          <circle cx={ix(50)} cy={iy(1.0)} r={4.8} fill="var(--accent-danger)" stroke="var(--bg-surface)" strokeWidth={1.8} />
          <text x={ix(50) - 8} y={iy(1.0) - 10} textAnchor="end" fontSize={10.5} fontWeight={700} fill="var(--accent-danger)">
            跌至 K/2 (−50%)：赔付 = 1 币
          </text>
          <text x={ix(50) - 8} y={iy(1.0) + 14} textAnchor="end" fontSize={9.5} fill="var(--accent-warning)">
            MM 切至 1.075 × Mark
          </text>

          <circle cx={ix(75)} cy={iy(3.0)} r={4.5} fill="var(--accent-danger)" />
          <text x={ix(75) - 8} y={iy(3.0) + 4} textAnchor="end" fontSize={10.5} fontWeight={700} fill="var(--accent-danger)">
            跌 75% → 赔 3.0 币
          </text>

          <rect x={26} y={280} width={314} height={42} rx={7} fill="var(--accent-danger-soft)" stroke="var(--accent-danger-border)" />
          <text x={36} y={297} fontSize={10.5} fontWeight={700} fill="var(--accent-danger)">
            双重击穿机制（vs USDC 线性合约）：
          </text>
          <text x={36} y={313} fontSize={10} fill="var(--ink-secondary)">
            需赔币数按 1/S 激增 + 抵押币美元净值同步暴跌
          </text>

          {/* === RIGHT PANEL: SPX A.M. SOQ Gap Schematic === */}
          <text x={380} y={33} fontSize={12.5} fontWeight={700} fill="var(--accent-primary)">
            B. SPX 周五早盘 SOQ（SET）集合竞价缺口
          </text>
          <text x={380} y={49} fontSize={10.5} fill="var(--ink-muted)">
            周四 4:15 p.m. 停盘后无法平仓，早盘竞价可跳出日内区间
          </text>

          {/* Schematic price plot area */}
          <rect x={382} y={62} width={310} height={188} rx={8} fill="var(--chart-surface)" stroke="var(--border-subtle)" />

          {/* Strike K = 5,000 horizontal dashed redline */}
          <line x1={392} y1={154} x2={682} y2={154} stroke="var(--accent-danger)" strokeWidth={1.6} strokeDasharray="5 3" />
          <text x={396} y={148} fontSize={10} fontWeight={700} fill="var(--accent-danger)">
            空头 Put 行权价 K = 5,000
          </text>

          {/* Thursday Close 5,020 */}
          <circle cx={434} cy={112} r={5} fill="var(--accent-positive)" stroke="var(--bg-surface)" strokeWidth={2} />
          <text x={434} y={96} textAnchor="middle" fontSize={10.5} fontWeight={700} fill="var(--accent-positive)">
            周四收盘 5,020
          </text>
          <text x={434} y={128} textAnchor="middle" fontSize={9.5} fill="var(--ink-muted)">
            4:15 p.m. 停盘
          </text>

          {/* Overnight untradeable blackout band */}
          <rect x={474} y={70} width={76} height={172} fill="var(--bg-muted)" opacity={0.65} />
          <text x={512} y={102} textAnchor="middle" fontSize={10} fontWeight={700} fill="var(--ink-secondary)">
            隔夜空窗
          </text>
          <text x={512} y={117} textAnchor="middle" fontSize={9.5} fill="var(--ink-muted)">
            不可平仓
          </text>

          {/* Friday Intraday High-Low Range bar (4,995 - 5,028) */}
          <rect x={578} y={98} width={28} height={68} rx={4} fill="var(--accent-primary-soft)" stroke="var(--accent-primary)" strokeWidth={1.6} />
          <text x={592} y={88} textAnchor="middle" fontSize={10} fontWeight={700} fill="var(--accent-primary)">
            周五日内区间
          </text>
          <text x={614} y={106} fontSize={9.5} fill="var(--ink-secondary)">
            日高 5,028
          </text>
          <text x={614} y={166} fontSize={9.5} fill="var(--ink-secondary)">
            日低 4,995
          </text>

          {/* Friday A.M. SOQ (SET) outside intraday range (4,978) */}
          <line x1={556} y1={212} x2={644} y2={212} stroke="var(--accent-danger)" strokeWidth={2.2} />
          <circle cx={592} cy={212} r={5.5} fill="var(--accent-danger)" stroke="var(--bg-surface)" strokeWidth={2} />
          <text x={592} y={230} textAnchor="middle" fontSize={10.5} fontWeight={700} fill="var(--accent-danger)">
            早盘 SOQ (SET) = 4,978（跳出日低外）
          </text>
          {/* Gap brace arrow */}
          <line x1={592} y1={168} x2={592} y2={204} stroke="var(--accent-danger)" strokeWidth={1.6} strokeDasharray="2 2" />
          <text x={600} y={190} fontSize={9.5} fontWeight={700} fill="var(--accent-danger)">
            集合竞价失衡缺口
          </text>

          {/* Bottom empirical + PM summary box */}
          <rect x={380} y={260} width={314} height={62} rx={7} fill="var(--accent-warning-soft)" stroke="var(--accent-warning-border)" />
          <text x={390} y={278} fontSize={10.5} fontWeight={700} fill="var(--accent-warning)">
            Cboe 统计 &amp; 组合保证金 (PM) 红线：
          </text>
          <text x={390} y={295} fontSize={10} fill="var(--ink-secondary)">
            • 2009–2024 季度到期日约 30% 的 SOQ 跳出当日高低区
          </text>
          <text x={390} y={311} fontSize={10} fill="var(--ink-secondary)">
            • Deribit PM 仅 20% 缓冲（0.80×IM），无追保宽限期
          </text>
        </svg>
      </FigureCard>
    </FigureStack>
  );
}
