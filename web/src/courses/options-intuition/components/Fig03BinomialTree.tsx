import { FigureCard, FigureStack } from '../../../shell/ui/FigureCard';

/**
 * Lesson 3 Static Figures:
 * 1) One-step CRR binomial tree & no-arbitrage replication portfolio (S0=50 -> 100/25, Δ=2/3, B=-$13.33 -> C0=$20.00)
 * 2) Subjective probability invariance: real probability p varies while risk-neutral p*=0.5 & fair price stay flat at $20.00
 */
export function Fig03BinomialTree() {
  // === Figure 1: One-step CRR tree & replication portfolio (viewBox 720x335) ===
  const w1 = 720;
  const h1 = 335;

  // === Figure 2: Real subjective p vs Risk-neutral p*=0.5 & Fair Price $20 (viewBox 720x330) ===
  const w2 = 720;
  const h2 = 330;
  const p2 = { x0: 62, x1: 444, y0: 44, y1: 268 };
  const pMin = 0.05;
  const pMax = 0.95;
  const vMin = 0;
  const vMax = 44;

  const x2 = (p: number) => p2.x0 + ((p - pMin) / (pMax - pMin)) * (p2.x1 - p2.x0);
  const y2 = (v: number) => p2.y1 - ((v - vMin) / (vMax - vMin)) * (p2.y1 - p2.y0);

  // Naive discounted subjective expectation E_real[C_T] / R = (50 * p) / 1.25 = 40 * p
  const naiveVal = (p: number) => (50 * p) / 1.25;
  const fairVal = 20.0; // Exact CRR price: (50 * 0.5 + 0 * 0.5) / 1.25

  const naivePts: string[] = [];
  for (let i = 0; i <= 45; i++) {
    const p = pMin + (i / 45) * (pMax - pMin);
    naivePts.push(`${x2(p).toFixed(1)},${y2(naiveVal(p)).toFixed(1)}`);
  }

  return (
    <FigureStack>
      <FigureCard
        eyebrow="FIG 03-A · ONE-STEP CRR BINOMIAL REPLICATION TREE"
        title="单步 CRR 二叉树与无套利复制组合（S₀=$50 → $100 / $25，唯一公平价 $20.00）"
        caption="不猜测涨跌概率，仅用 Δ = 2/3 股股票（$33.33）加借入 B = $13.33 现金（到期还 $16.67），即可在涨跌两种结局下与行权价 $50 的 Call 终值完全重合。复制建造成本 $20.00 由此成为市场唯一无套利价格。"
        footnote="经典算例来源：Cox, Ross & Rubinstein (1979) [Doc03-CRR79, p.3–10]。无风险本息倍数 R = 1.25（r = 25%），u = 2.0, d = 0.5。"
      >
        <svg viewBox={`0 0 ${w1} ${h1}`} role="img" aria-label="单步 CRR 二叉树与无套利复制组合图解">
          <defs>
            <marker
              id="opt-f03a-arrow-up"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6.5"
              markerHeight="6.5"
              orient="auto"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent-positive)" />
            </marker>
            <marker
              id="opt-f03a-arrow-dn"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6.5"
              markerHeight="6.5"
              orient="auto"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent-danger)" />
            </marker>
          </defs>

          {/* Left tree area container */}
          <rect
            x={12}
            y={10}
            width={464}
            height={314}
            rx={10}
            fill="var(--bg-surface)"
            stroke="var(--border-subtle)"
          />
          <text x={26} y={32} fontSize={12.5} fontWeight={700} fill="var(--ink-primary)">
            A. 单步二叉树终值对齐（K = $50，R = 1.25）
          </text>

          {/* Branches from t=0 to t=1 */}
          <line
            x1={164}
            y1={148}
            x2={252}
            y2={94}
            stroke="var(--accent-positive)"
            strokeWidth={2.4}
            markerEnd="url(#opt-f03a-arrow-up)"
          />
          <text x={200} y={108} textAnchor="middle" fontSize={11} fontWeight={700} fill="var(--accent-positive)">
            u = 2.0 (涨)
          </text>

          <line
            x1={164}
            y1={168}
            x2={252}
            y2={224}
            stroke="var(--accent-danger)"
            strokeWidth={2.4}
            markerEnd="url(#opt-f03a-arrow-dn)"
          />
          <text x={200} y={214} textAnchor="middle" fontSize={11} fontWeight={700} fill="var(--accent-danger)">
            d = 0.5 (跌)
          </text>

          {/* Root node t = 0 */}
          <rect
            x={24}
            y={94}
            width={138}
            height={128}
            rx={10}
            fill="var(--accent-primary-soft)"
            stroke="var(--accent-primary)"
            strokeWidth={1.8}
          />
          <text x={93} y={115} textAnchor="middle" fontSize={11} fontWeight={700} fill="var(--accent-primary)">
            今日 t = 0
          </text>
          <text x={93} y={136} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--ink-primary)">
            S₀ = $50.00
          </text>
          <text x={93} y={156} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--accent-primary)">
            C₀ = $20.00
          </text>
          <line x1={34} y1={166} x2={152} y2={166} stroke="var(--accent-primary-border)" />
          <text x={93} y={182} textAnchor="middle" fontSize={10} fontWeight={600} fill="var(--ink-secondary)">
            买 Δ = 2/3 股 ($33.33)
          </text>
          <text x={93} y={197} textAnchor="middle" fontSize={10} fontWeight={600} fill="var(--ink-secondary)">
            借现金 B = −$13.33
          </text>
          <text x={93} y={212} textAnchor="middle" fontSize={10.5} fontWeight={700} fill="var(--accent-primary)">
            净出资 = $20.00
          </text>

          {/* Upper node t = 1 */}
          <rect
            x={260}
            y={48}
            width={202}
            height={110}
            rx={10}
            fill="var(--accent-positive-soft)"
            stroke="var(--accent-positive-border)"
            strokeWidth={1.6}
          />
          <text x={274} y={68} fontSize={11.5} fontWeight={700} fill="var(--accent-positive)">
            上行结局：S_u = $100.00
          </text>
          <text x={274} y={87} fontSize={11.5} fontWeight={700} fill="var(--ink-primary)">
            Call 终值 C_u = $50.00
          </text>
          <line x1={272} y1={96} x2={450} y2={96} stroke="var(--accent-positive-border)" />
          <text x={274} y={113} fontSize={10.5} fill="var(--ink-secondary)">
            复制组合：(2/3)×$100 = $66.67
          </text>
          <text x={274} y={129} fontSize={10.5} fill="var(--ink-secondary)">
            还债本息：$13.33 × 1.25 = $16.67
          </text>
          <text x={274} y={146} fontSize={11} fontWeight={700} fill="var(--accent-positive)">
            净终值 = $50.00（精确重合）
          </text>

          {/* Lower node t = 1 */}
          <rect
            x={260}
            y={178}
            width={202}
            height={110}
            rx={10}
            fill="var(--bg-subtle)"
            stroke="var(--border-strong)"
            strokeWidth={1.4}
          />
          <text x={274} y={198} fontSize={11.5} fontWeight={700} fill="var(--accent-danger)">
            下行结局：S_d = $25.00
          </text>
          <text x={274} y={217} fontSize={11.5} fontWeight={700} fill="var(--ink-primary)">
            Call 终值 C_d = $0.00
          </text>
          <line x1={272} y1={226} x2={450} y2={226} stroke="var(--border-subtle)" />
          <text x={274} y={243} fontSize={10.5} fill="var(--ink-secondary)">
            复制组合：(2/3)×$25 = $16.67
          </text>
          <text x={274} y={259} fontSize={10.5} fill="var(--ink-secondary)">
            还债本息：$13.33 × 1.25 = $16.67
          </text>
          <text x={274} y={276} fontSize={11} fontWeight={700} fill="var(--accent-primary)">
            净终值 = $0.00（精确重合）
          </text>

          {/* Bottom Delta formula */}
          <text x={244} y={310} textAnchor="middle" fontSize={10.5} fontWeight={600} fill="var(--ink-secondary)">
            对冲比率 Δ = (C_u − C_d) / (S_u − S_d) = (50 − 0) / (100 − 25) = 2/3
          </text>

          {/* Right panel: No-arbitrage enforcement */}
          <rect
            x={488}
            y={10}
            width={220}
            height={314}
            rx={10}
            fill="var(--bg-surface)"
            stroke="var(--border-subtle)"
          />
          <text x={502} y={32} fontSize={12.5} fontWeight={700} fill="var(--ink-primary)">
            B. 无套利锁死唯一价格
          </text>

          <rect x={500} y={48} width={196} height={78} rx={8} fill="var(--accent-danger-soft)" stroke="var(--accent-danger-border)" />
          <text x={510} y={67} fontSize={11} fontWeight={700} fill="var(--accent-danger)">
            若市场高估报 $22.00：
          </text>
          <text x={510} y={84} fontSize={10.5} fill="var(--ink-secondary)">
            • 卖出 1 份 Call 收 $22.00
          </text>
          <text x={510} y={100} fontSize={10.5} fill="var(--ink-secondary)">
            • 花 $20.00 建复制组合完全对冲
          </text>
          <text x={510} y={116} fontSize={10.5} fontWeight={700} fill="var(--accent-danger)">
            → 期初白赚 +$2.00 无风险利润
          </text>

          <rect x={500} y={136} width={196} height={78} rx={8} fill="var(--accent-positive-soft)" stroke="var(--accent-positive-border)" />
          <text x={510} y={155} fontSize={11} fontWeight={700} fill="var(--accent-positive)">
            若市场低估报 $18.00：
          </text>
          <text x={510} y={172} fontSize={10.5} fill="var(--ink-secondary)">
            • 花 $18.00 买入 1 份 Call
          </text>
          <text x={510} y={188} fontSize={10.5} fill="var(--ink-secondary)">
            • 做空复制组合回笼 $20.00
          </text>
          <text x={510} y={204} fontSize={10.5} fontWeight={700} fill="var(--accent-positive)">
            → 期初同样锁定 +$2.00 利润
          </text>

          <rect x={500} y={226} width={196} height={84} rx={8} fill="var(--bg-subtle)" stroke="var(--border-subtle)" />
          <text x={510} y={246} fontSize={11} fontWeight={700} fill="var(--ink-primary)">
            整理为风险中性折现形式：
          </text>
          <text x={510} y={265} fontSize={10.5} fontWeight={700} fill="var(--accent-primary)">
            p* = (R − d) / (u − d) = 0.50
          </text>
          <text x={510} y={283} fontSize={10.5} fill="var(--ink-secondary)">
            C₀ = (0.5×$50 + 0.5×$0) / 1.25
          </text>
          <text x={510} y={299} fontSize={11} fontWeight={700} fill="var(--accent-primary)">
            = $20.00（不含任何主观概率）
          </text>
        </svg>
      </FigureCard>

      <FigureCard
        eyebrow="FIG 03-B · SUBJECTIVE PROBABILITY INVARIANCE"
        title="主观涨跌概率无关性：无论看涨 20% 还是 80%，理论期权价纹丝不动"
        caption="左图：若按个人主观上涨概率直接折现（灰虚线），悲观者（20%）算出 $8、乐观者（80%）算出 $32；但在完备无套利市场中，复制成本锁死风险中性权重 p* = 0.50，真实无套利理论价是一条恒定于 $20.00 的水平直线。"
        footnote="注意：风险中性权重 p* 仅用于无套利折现定价，并不意味期权真实预期收益率等于无风险利率 r。来源：[Doc03-CRR79, p.8, 21–33]。"
      >
        <svg viewBox={`0 0 ${w2} ${h2}`} role="img" aria-label="主观概率变化而风险中性概率与期权价不变的机制图">
          {/* Left chart container */}
          <rect
            x={12}
            y={10}
            width={446}
            height={308}
            rx={10}
            fill="var(--bg-surface)"
            stroke="var(--border-subtle)"
          />
          <text x={26} y={32} fontSize={12.5} fontWeight={700} fill="var(--ink-primary)">
            A. 主观上涨概率 p_real 变化 vs 唯一无套利价格
          </text>

          {/* Grid */}
          {[0, 10, 20, 30, 40].map((v) => (
            <g key={v}>
              <line x1={p2.x0} y1={y2(v)} x2={p2.x1} y2={y2(v)} stroke="var(--chart-grid)" strokeWidth={0.85} />
              <text x={p2.x0 - 6} y={y2(v) + 4} textAnchor="end" fontSize={10.5} fill="var(--ink-muted)">
                ${v}
              </text>
            </g>
          ))}
          {[0.2, 0.5, 0.8].map((pv) => (
            <g key={pv}>
              <line
                x1={x2(pv)}
                y1={p2.y0}
                x2={x2(pv)}
                y2={p2.y1}
                stroke={pv === 0.5 ? 'var(--accent-primary-border)' : 'var(--chart-grid)'}
                strokeDasharray="4 3"
                strokeWidth={pv === 0.5 ? 1.4 : 0.9}
              />
              <text
                x={x2(pv)}
                y={p2.y1 + 16}
                textAnchor="middle"
                fontSize={10.5}
                fontWeight={pv === 0.5 ? 700 : 600}
                fill={pv === 0.5 ? 'var(--accent-primary)' : 'var(--ink-secondary)'}
              >
                {Math.round(pv * 100)}%{pv === 0.5 ? ' (p*)' : ''}
              </text>
            </g>
          ))}
          <line x1={p2.x0} y1={p2.y1} x2={p2.x1} y2={p2.y1} stroke="var(--chart-axis)" strokeWidth={1.4} />
          <line x1={p2.x0} y1={p2.y0} x2={p2.x0} y2={p2.y1} stroke="var(--chart-axis)" strokeWidth={1.4} />

          {/* Naive subjective expected value line */}
          <polyline
            fill="none"
            stroke="var(--ink-muted)"
            strokeWidth={2}
            strokeDasharray="6 4"
            points={naivePts.join(' ')}
          />
          <text x={x2(0.88)} y={y2(37)} textAnchor="end" fontSize={10.5} fill="var(--ink-muted)">
            错误直觉：按主观 p 直接折现
          </text>

          {/* True flat no-arbitrage price line C0 = $20 */}
          <line
            x1={x2(pMin)}
            y1={y2(fairVal)}
            x2={x2(pMax)}
            y2={y2(fairVal)}
            stroke="var(--accent-primary)"
            strokeWidth={3}
          />
          <text x={x2(0.5)} y={y2(fairVal) - 10} textAnchor="middle" fontSize={11.5} fontWeight={700} fill="var(--accent-primary)">
            无套利理论价恒定 C₀ = $20.00（p* 锁死 0.50）
          </text>

          {/* Pessimist (20%) & Optimist (80%) comparison vertical connectors */}
          <line x1={x2(0.2)} y1={y2(naiveVal(0.2))} x2={x2(0.2)} y2={y2(fairVal)} stroke="var(--accent-danger)" strokeWidth={1.6} strokeDasharray="3 2" />
          <circle cx={x2(0.2)} cy={y2(naiveVal(0.2))} r={4} fill="var(--ink-muted)" />
          <circle cx={x2(0.2)} cy={y2(fairVal)} r={5} fill="var(--accent-primary)" stroke="var(--bg-surface)" strokeWidth={1.8} />
          <text x={x2(0.2) + 6} y={y2(naiveVal(0.2)) + 14} fontSize={10.5} fill="var(--ink-secondary)">
            悲观者 20%：主观 $8 → 须报 $20
          </text>

          <line x1={x2(0.8)} y1={y2(fairVal)} x2={x2(0.8)} y2={y2(naiveVal(0.8))} stroke="var(--accent-positive)" strokeWidth={1.6} strokeDasharray="3 2" />
          <circle cx={x2(0.8)} cy={y2(naiveVal(0.8))} r={4} fill="var(--ink-muted)" />
          <circle cx={x2(0.8)} cy={y2(fairVal)} r={5} fill="var(--accent-primary)" stroke="var(--bg-surface)" strokeWidth={1.8} />
          <text x={x2(0.8) - 6} y={y2(naiveVal(0.8)) - 8} textAnchor="end" fontSize={10.5} fill="var(--ink-secondary)">
            乐观者 80%：主观 $32 → 须报 $20
          </text>

          <text x={(p2.x0 + p2.x1) / 2} y={304} textAnchor="middle" fontSize={11} fill="var(--ink-secondary)">
            交易员主观估计的真实上涨概率 p_real
          </text>

          {/* Right mechanism & boundaries card */}
          <rect
            x={470}
            y={10}
            width={238}
            height={308}
            rx={10}
            fill="var(--bg-surface)"
            stroke="var(--border-subtle)"
          />
          <text x={484} y={32} fontSize={12.5} fontWeight={700} fill="var(--ink-primary)">
            B. 机制辨析与三大边界
          </text>

          <rect x={482} y={46} width={214} height={78} rx={8} fill="var(--accent-primary-soft)" stroke="var(--accent-primary-border)" />
          <text x={492} y={65} fontSize={11} fontWeight={700} fill="var(--accent-primary)">
            1. 真实回报率 ≠ 无风险利率
          </text>
          <text x={492} y={82} fontSize={10.5} fill="var(--ink-secondary)">
            p* 仅用于消元定价；买 Call 复制
          </text>
          <text x={492} y={98} fontSize={10.5} fill="var(--ink-secondary)">
            组合实质是借钱加杠杆买股，真实
          </text>
          <text x={492} y={113} fontSize={10.5} fill="var(--ink-secondary)">
            预期回报仍取决于真实概率 p_real
          </text>

          <rect x={482} y={134} width={214} height={78} rx={8} fill="var(--accent-positive-soft)" stroke="var(--accent-positive-border)" />
          <text x={492} y={153} fontSize={11} fontWeight={700} fill="var(--accent-positive)">
            2. 多步收敛与美式 Put 溢价
          </text>
          <text x={492} y={170} fontSize={10.5} fill="var(--ink-secondary)">
            CRR 5 步 $5.61 → 150 步收敛 BSM
          </text>
          <text x={492} y={186} fontSize={10.5} fill="var(--ink-secondary)">
            $5.37；正利率下深实值美式 Put
          </text>
          <text x={492} y={201} fontSize={10.5} fill="var(--ink-secondary)">
            早拿现金生息，严格贵于欧式 Put
          </text>

          <rect x={482} y={222} width={214} height={82} rx={8} fill="var(--accent-warning-soft)" stroke="var(--accent-warning-border)" />
          <text x={492} y={241} fontSize={11} fontWeight={700} fill="var(--accent-warning)">
            3. 不完备市场边界（三叉树）
          </text>
          <text x={492} y={258} fontSize={10.5} fill="var(--ink-secondary)">
            若单步存在大涨/横盘/大跌 3 状态，
          </text>
          <text x={492} y={274} fontSize={10.5} fill="var(--ink-secondary)">
            股票+债券 2 种工具无法解出 3 方程，
          </text>
          <text x={492} y={290} fontSize={10.5} fill="var(--ink-secondary)">
            隔夜跳空由此打破静态精确复制
          </text>
        </svg>
      </FigureCard>
    </FigureStack>
  );
}
