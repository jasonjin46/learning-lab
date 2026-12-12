import { FigureCard, FigureStack } from '../../../shell/ui/FigureCard';
import {
  computeTextbookMultiplier,
  simulateBankLoanCreation,
  simulateQeNonBankPurchase,
} from '../math/moneyCreation';

const INITIAL_BANK = { reserves: 20, loans: 80, deposits: 90, equity: 10 };

export function Fig01MoneyCreation() {
  // Exact double-entry verification via pure math engine
  const loanRes = simulateBankLoanCreation(INITIAL_BANK, 100, 0, 0);
  const repayRes = simulateBankLoanCreation(INITIAL_BANK, 100, 0, 1.0);
  const qeRes = simulateQeNonBankPurchase(INITIAL_BANK, 10);

  // Compute exact multiplier curves: m_ideal = 1/rr vs m_leak = (1+c)/(rr+e+c)
  const rrMin = 0;
  const rrMax = 0.25;
  const mMax = 25;

  const plotL = 64;
  const plotR = 682;
  const plotT = 32;
  const plotB = 296;
  const plotW = plotR - plotL;
  const plotH = plotB - plotT;

  const xOfRr = (rr: number) => plotL + ((rr - rrMin) / (rrMax - rrMin)) * plotW;
  const yOfM = (m: number) => plotB - (Math.min(mMax, Math.max(0, m)) / mMax) * plotH;

  // Ideal 1/rr curve for rr in [0.04, 0.25] (at rr=0.04, m=25x hits top boundary cleanly)
  const idealPts: string[] = [];
  for (let i = 0; i <= 70; i++) {
    const rr = 0.04 + (0.21 * i) / 70;
    const res = computeTextbookMultiplier(10, rr, 0, 0, 1);
    if (res.multiplier !== null && Number.isFinite(res.multiplier)) {
      idealPts.push(`${xOfRr(rr).toFixed(1)},${yOfM(res.multiplier).toFixed(1)}`);
    }
  }

  // Realistic leakage curve (e = 5%, c = 10%) defined across [0, 0.25]
  const leakPts: string[] = [];
  for (let i = 0; i <= 75; i++) {
    const rr = (0.25 * i) / 75;
    const res = computeTextbookMultiplier(10, rr, 0.05, 0.1, 1);
    if (res.multiplier !== null && Number.isFinite(res.multiplier)) {
      leakPts.push(`${xOfRr(rr).toFixed(1)},${yOfM(res.multiplier).toFixed(1)}`);
    }
  }

  const singletonIdeal = computeTextbookMultiplier(10, 0.1, 0, 0, 1);
  const singletonLeak = computeTextbookMultiplier(10, 0.1, 0.05, 0.1, 1);
  const zeroRrLeak = computeTextbookMultiplier(10, 0, 0.05, 0.1, 1);
  const zeroRrGuard = computeTextbookMultiplier(10, 0, 0, 0, 1);

  const rrTicks = [0, 0.05, 0.1, 0.15, 0.2, 0.25];
  const mTicks = [0, 5, 10, 15, 20, 25];

  return (
    <FigureStack>
      <FigureCard
        eyebrow="FIG 01 · DOUBLE-ENTRY MONEY CREATION & THREE-SECTOR QE"
        title="现代复式记账放贷创币 / 还贷毁币与 BoE 三部门 QE 账本流向"
        caption={
          <>
            商业银行批准贷款瞬间同步记增资产（贷款）与负债（存款），股东权益变动严格为{' '}
            <span className="mono">{loanRes.equityDelta}</span>；还贷时两者等额注销（净变动{' '}
            <span className="mono">{repayRes.broadMoneyDelta}</span>）。常规 QE
            向养老基金购债，商业银行仅作清算通道：准备金与存款同增{' '}
            <span className="mono">+£{qeRes.qeAmount}亿</span>，股东权益同样严格为{' '}
            <span className="mono">±{qeRes.bankDelta.equity}</span>。
          </>
        }
        footnote="来源：Bank of England QB 2014 Q1 [Doc01-BoE-Creation, p.3-4, 10-12 Fig. 3]；复式记账恒等式 Assets ≡ Liabilities + Equity 逐项校验通过。"
      >
        <svg
          viewBox="0 0 720 370"
          role="img"
          aria-label="现代商业银行复式记账放贷创币、还贷毁币及英格兰银行三部门量化宽松账本流向图"
        >
          <defs>
            <marker
              id="mrm-f01a-arrow-pri"
              viewBox="0 0 10 10"
              refX="8.5"
              refY="5"
              markerWidth="6.5"
              markerHeight="6.5"
              orient="auto-start-reverse"
            >
              <path d="M 1 1.5 L 9 5 L 1 8.5 z" fill="var(--accent-primary)" />
            </marker>
            <marker
              id="mrm-f01a-arrow-pos"
              viewBox="0 0 10 10"
              refX="8.5"
              refY="5"
              markerWidth="6.5"
              markerHeight="6.5"
              orient="auto-start-reverse"
            >
              <path d="M 1 1.5 L 9 5 L 1 8.5 z" fill="var(--accent-positive)" />
            </marker>
            <marker
              id="mrm-f01a-arrow-warn"
              viewBox="0 0 10 10"
              refX="8.5"
              refY="5"
              markerWidth="6.5"
              markerHeight="6.5"
              orient="auto-start-reverse"
            >
              <path d="M 1 1.5 L 9 5 L 1 8.5 z" fill="var(--accent-warning)" />
            </marker>
          </defs>

          {/* Top Section Title */}
          <text x="18" y="22" fontSize="12" fontWeight="700" fill="var(--ink-primary)">
            上半部分 · 商业银行 T 型账本：放贷同步创币 vs 还贷同步毁币
          </text>

          {/* Left T-Account: Loan Origination */}
          <rect
            x="18"
            y="32"
            width="326"
            height="128"
            rx="10"
            fill="var(--bg-surface)"
            stroke="var(--accent-positive-border)"
            strokeWidth="1.5"
          />
          <rect x="18" y="32" width="326" height="28" rx="10" fill="var(--accent-positive-soft)" />
          <rect x="18" y="48" width="326" height="12" fill="var(--accent-positive-soft)" />
          <text x="32" y="51" fontSize="12" fontWeight="700" fill="var(--accent-positive)">
            放贷创币 · 银行扩表
          </text>
          <text
            x="332"
            y="51"
            textAnchor="end"
            fontSize="11"
            fontWeight="600"
            fill="var(--accent-positive)"
          >
            ΔM_broad = +{loanRes.broadMoneyDelta}万
          </text>

          {/* T divider */}
          <line x1="181" y1="66" x2="181" y2="128" stroke="var(--border-strong)" strokeWidth="1.2" />
          <text x="99" y="80" textAnchor="middle" fontSize="11" fontWeight="600" fill="var(--ink-muted)">
            资产端（Assets）
          </text>
          <text x="262" y="80" textAnchor="middle" fontSize="11" fontWeight="600" fill="var(--ink-muted)">
            负债与权益（Liab + Eq）
          </text>
          <rect x="30" y="88" width="140" height="32" rx="6" fill="var(--accent-positive-soft)" />
          <text x="100" y="108" textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--accent-positive)">
            新增贷款 +100万
          </text>
          <rect x="192" y="88" width="140" height="32" rx="6" fill="var(--accent-primary-soft)" />
          <text x="262" y="108" textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--accent-primary)">
            活期存款 +100万
          </text>
          <text x="181" y="148" textAnchor="middle" fontSize="11" fill="var(--ink-secondary)">
            股东权益变动 ±0 · 不挪用储户既有存款或准备金
          </text>

          {/* Center reversible arrows */}
          <line
            x1="348"
            y1="88"
            x2="372"
            y2="88"
            stroke="var(--accent-primary)"
            strokeWidth="1.8"
            markerEnd="url(#mrm-f01a-arrow-pri)"
          />
          <line
            x1="372"
            y1="106"
            x2="348"
            y2="106"
            stroke="var(--accent-warning)"
            strokeWidth="1.8"
            markerEnd="url(#mrm-f01a-arrow-warn)"
          />

          {/* Right T-Account: Reflux Repayment */}
          <rect
            x="376"
            y="32"
            width="326"
            height="128"
            rx="10"
            fill="var(--bg-surface)"
            stroke="var(--accent-danger-border)"
            strokeWidth="1.5"
          />
          <rect x="376" y="32" width="326" height="28" rx="10" fill="var(--accent-danger-soft)" />
          <rect x="376" y="48" width="326" height="12" fill="var(--accent-danger-soft)" />
          <text x="390" y="51" fontSize="12" fontWeight="700" fill="var(--accent-danger)">
            还贷毁币 · 回流缩表
          </text>
          <text
            x="690"
            y="51"
            textAnchor="end"
            fontSize="11"
            fontWeight="600"
            fill="var(--accent-danger)"
          >
            ΔM_broad = −100万
          </text>

          <line x1="539" y1="66" x2="539" y2="128" stroke="var(--border-strong)" strokeWidth="1.2" />
          <text x="457" y="80" textAnchor="middle" fontSize="11" fontWeight="600" fill="var(--ink-muted)">
            资产端（Assets）
          </text>
          <text x="620" y="80" textAnchor="middle" fontSize="11" fontWeight="600" fill="var(--ink-muted)">
            负债与权益（Liab + Eq）
          </text>
          <rect x="388" y="88" width="140" height="32" rx="6" fill="var(--accent-danger-soft)" />
          <text x="458" y="108" textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--accent-danger)">
            贷款本金 −100万
          </text>
          <rect x="550" y="88" width="140" height="32" rx="6" fill="var(--accent-danger-soft)" />
          <text x="620" y="108" textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--accent-danger)">
            活期存款 −100万
          </text>
          <text x="539" y="148" textAnchor="middle" fontSize="11" fill="var(--ink-secondary)">
            股东权益变动 ±0 · 债权债务同步抵销、货币消失
          </text>

          {/* Divider */}
          <line
            x1="18"
            y1="176"
            x2="702"
            y2="176"
            stroke="var(--chart-grid)"
            strokeWidth="1.2"
            strokeDasharray="4 4"
          />

          {/* Bottom Section Title */}
          <text x="18" y="198" fontSize="12" fontWeight="700" fill="var(--ink-primary)">
            下半部分 · BoE Fig. 3 三部门 QE 资产置换（向养老基金购入 £10 亿长期国债）
          </text>

          {/* Box 1: Central Bank */}
          <rect
            x="18"
            y="212"
            width="202"
            height="112"
            rx="10"
            fill="var(--bg-surface)"
            stroke="var(--accent-primary-border)"
            strokeWidth="1.5"
          />
          <rect x="18" y="212" width="202" height="26" rx="10" fill="var(--accent-primary-soft)" />
          <rect x="18" y="226" width="202" height="12" fill="var(--accent-primary-soft)" />
          <text x="119" y="230" textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--accent-primary)">
            ① 中央银行（Central Bank）
          </text>
          <text x="30" y="257" fontSize="11.5" fill="var(--ink-secondary)">
            资产：长期国债{' '}
            <tspan fontWeight="700" fill="var(--accent-positive)">
              +£{qeRes.centralBankDelta.bonds}亿
            </tspan>
          </text>
          <text x="30" y="279" fontSize="11.5" fill="var(--ink-secondary)">
            负债：银行准备金{' '}
            <tspan fontWeight="700" fill="var(--accent-primary)">
              +£{qeRes.centralBankDelta.reservesIssued}亿
            </tspan>
          </text>
          <text x="30" y="305" fontSize="11" fill="var(--ink-muted)">
            基础货币 B：+£{qeRes.baseMoneyDelta}亿
          </text>

          {/* Arrow 1 -> 2 */}
          <line
            x1="222"
            y1="268"
            x2="255"
            y2="268"
            stroke="var(--accent-primary)"
            strokeWidth="2"
            markerEnd="url(#mrm-f01a-arrow-pri)"
          />
          <text x="238" y="258" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="var(--accent-primary)">
            贷记
          </text>
          <text x="238" y="284" textAnchor="middle" fontSize="10.5" fill="var(--ink-muted)">
            准备金
          </text>

          {/* Box 2: Commercial Bank */}
          <rect
            x="259"
            y="212"
            width="202"
            height="112"
            rx="10"
            fill="var(--bg-surface)"
            stroke="var(--border-strong)"
            strokeWidth="1.5"
          />
          <rect x="259" y="212" width="202" height="26" rx="10" fill="var(--bg-subtle)" />
          <rect x="259" y="226" width="202" height="12" fill="var(--bg-subtle)" />
          <text x="360" y="230" textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--ink-primary)">
            ② 商业银行（清算通道）
          </text>
          <text x="271" y="257" fontSize="11.5" fill="var(--ink-secondary)">
            资产：央行准备金{' '}
            <tspan fontWeight="700" fill="var(--accent-primary)">
              +£{qeRes.bankDelta.reserves}亿
            </tspan>
          </text>
          <text x="271" y="279" fontSize="11.5" fill="var(--ink-secondary)">
            负债：养老金存款{' '}
            <tspan fontWeight="700" fill="var(--accent-positive)">
              +£{qeRes.bankDelta.deposits}亿
            </tspan>
          </text>
          <rect x="271" y="292" width="178" height="22" rx="5" fill="var(--accent-warning-soft)" />
          <text x="360" y="307" textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--accent-warning)">
            股东权益 ±0（零免费利润）
          </text>

          {/* Arrow 2 -> 3 */}
          <line
            x1="463"
            y1="268"
            x2="496"
            y2="268"
            stroke="var(--accent-positive)"
            strokeWidth="2"
            markerEnd="url(#mrm-f01a-arrow-pos)"
          />
          <text x="479" y="258" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="var(--accent-positive)">
            入账
          </text>
          <text x="479" y="284" textAnchor="middle" fontSize="10.5" fill="var(--ink-muted)">
            存款
          </text>

          {/* Box 3: Pension Fund (Non-bank) */}
          <rect
            x="500"
            y="212"
            width="202"
            height="112"
            rx="10"
            fill="var(--bg-surface)"
            stroke="var(--accent-positive-border)"
            strokeWidth="1.5"
          />
          <rect x="500" y="212" width="202" height="26" rx="10" fill="var(--accent-positive-soft)" />
          <rect x="500" y="226" width="202" height="12" fill="var(--accent-positive-soft)" />
          <text x="601" y="230" textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--accent-positive)">
            ③ 养老基金（非银私营）
          </text>
          <text x="512" y="257" fontSize="11.5" fill="var(--ink-secondary)">
            资产：长期国债{' '}
            <tspan fontWeight="700" fill="var(--accent-danger)">
              −£{Math.abs(qeRes.nonBankDelta.bonds)}亿
            </tspan>
          </text>
          <text x="512" y="279" fontSize="11.5" fill="var(--ink-secondary)">
            资产：银行存款{' '}
            <tspan fontWeight="700" fill="var(--accent-positive)">
              +£{qeRes.nonBankDelta.bankDeposits}亿
            </tspan>
          </text>
          <text x="512" y="305" fontSize="11" fontWeight="600" fill="var(--accent-positive)">
            广义货币 M：+£{qeRes.broadMoneyDelta}亿 · 净资产 ±0
          </text>

          {/* Return bond flow underneath */}
          <path
            d="M 601 324 L 601 348 L 119 348 L 119 327"
            fill="none"
            stroke="var(--accent-warning)"
            strokeWidth="1.6"
            strokeDasharray="5 3"
            markerEnd="url(#mrm-f01a-arrow-warn)"
          />
          <rect x="248" y="337" width="224" height="22" rx="5" fill="var(--chart-surface)" />
          <text x="360" y="352" textAnchor="middle" fontSize="11" fontWeight="600" fill="var(--accent-warning)">
            交付 £10 亿长期国债（压低长端收益率）
          </text>
        </svg>
      </FigureCard>

      <FigureCard
        eyebrow="FIG 02 · LIMITED-RESERVES MULTIPLIER VS 2020 ZERO-RR BOUNDARY"
        title="传统有限准备金 1/rr 乘数曲线 vs 2020 年 rr = 0% 奇点失效边界"
        caption={
          <>
            在法定准备金率 <span className="mono">rr = 10%</span> 时，理想教科书公式{' '}
            <span className="mono">1/rr</span> 给出{' '}
            <span className="mono">{singletonIdeal.multiplier?.toFixed(1)}x</span>（Singleton 银行{' '}
            <span className="mono">$10M → $100M</span>），而计入银行超额准备金{' '}
            <span className="mono">e = 5%</span> 与现金漏出 <span className="mono">c = 10%</span>{' '}
            后即衰减至 <span className="mono">{singletonLeak.multiplier?.toFixed(2)}x</span>。2020 年 3
            月美国法定准备金率降至 <span className="mono">0%</span> 后，机械{' '}
            <span className="mono">1/rr</span> 陷入除以零无定义奇点（
            <span className="mono">{zeroRrGuard.regime}</span>），现代央行改为直接锚定政策利率。
          </>
        }
        footnote="数学计算：computeTextbookMultiplier() 精确曲线；含漏损曲线固定 e = 5%, c = 10%，在 rr = 0% 处收敛至 7.33x。来源：[Doc03-OpenStax-Macro3e, p.363-366]；[Doc04-Fed-Explained, p.39, 43]。"
      >
        <svg
          viewBox="0 0 720 356"
          role="img"
          aria-label="传统有限准备金货币乘数 1/rr 与含漏损乘数曲线及 2020 年零准备金率奇点边界数据图"
        >
          {/* Plot background */}
          <rect
            x={plotL}
            y={plotT}
            width={plotW}
            height={plotH}
            fill="var(--bg-surface)"
            stroke="var(--border-subtle)"
            strokeWidth="1"
          />

          {/* Singularity danger zone: rr in [0%, 4%] */}
          <rect
            x={xOfRr(0)}
            y={plotT}
            width={xOfRr(0.04) - xOfRr(0)}
            height={plotH}
            fill="var(--accent-danger-soft)"
          />
          <line
            x1={xOfRr(0)}
            y1={plotT}
            x2={xOfRr(0)}
            y2={plotB}
            stroke="var(--accent-danger)"
            strokeWidth="2.5"
          />
          <line
            x1={xOfRr(0.04)}
            y1={plotT}
            x2={xOfRr(0.04)}
            y2={plotB}
            stroke="var(--accent-danger-border)"
            strokeWidth="1.2"
            strokeDasharray="4 3"
          />
          <text
            x={(xOfRr(0) + xOfRr(0.04)) / 2}
            y="84"
            textAnchor="middle"
            fontSize="10.5"
            fontWeight="700"
            fill="var(--accent-danger)"
          >
            rr &lt; 4% 奇点区
          </text>
          <text
            x={(xOfRr(0) + xOfRr(0.04)) / 2}
            y="100"
            textAnchor="middle"
            fontSize="10.5"
            fill="var(--accent-danger)"
          >
            1 / rr → ∞
          </text>

          {/* Horizontal Grid & Y Ticks */}
          {mTicks.map((m) => {
            const y = yOfM(m);
            return (
              <g key={m}>
                <line
                  x1={plotL}
                  y1={y}
                  x2={plotR}
                  y2={y}
                  stroke="var(--chart-grid)"
                  strokeWidth="1"
                />
                <text
                  x={plotL - 10}
                  y={y + 4}
                  textAnchor="end"
                  fontSize="11"
                  fill="var(--ink-muted)"
                >
                  {m}x
                </text>
              </g>
            );
          })}

          {/* Vertical Grid & X Ticks */}
          {rrTicks.map((rr) => {
            const x = xOfRr(rr);
            return (
              <g key={rr}>
                <line
                  x1={x}
                  y1={plotT}
                  x2={x}
                  y2={plotB}
                  stroke="var(--chart-grid)"
                  strokeWidth="1"
                />
                <text
                  x={x}
                  y={plotB + 18}
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight={rr === 0 || rr === 0.1 ? '700' : '400'}
                  fill={rr === 0 ? 'var(--accent-danger)' : 'var(--ink-muted)'}
                >
                  {(rr * 100).toFixed(0)}%
                </text>
              </g>
            );
          })}

          {/* Axes */}
          <line x1={plotL} y1={plotB} x2={plotR} y2={plotB} stroke="var(--chart-axis)" strokeWidth="1.4" />
          <text
            x={(plotL + plotR) / 2}
            y={plotB + 38}
            textAnchor="middle"
            fontSize="12"
            fontWeight="600"
            fill="var(--ink-secondary)"
          >
            法定准备金率 rr（Required Reserve Ratio）
          </text>
          <text
            x="18"
            y={(plotT + plotB) / 2}
            textAnchor="middle"
            fontSize="12"
            fontWeight="600"
            fill="var(--ink-secondary)"
            transform={`rotate(-90 18 ${(plotT + plotB) / 2})`}
          >
            理论货币乘数 m
          </text>

          {/* Curve 1: Ideal 1/rr */}
          <polyline
            fill="none"
            stroke="var(--accent-warning)"
            strokeWidth="2.8"
            points={idealPts.join(' ')}
          />

          {/* Curve 2: Realistic leakage (1+c)/(rr+e+c) */}
          <polyline
            fill="none"
            stroke="var(--accent-primary)"
            strokeWidth="2.8"
            points={leakPts.join(' ')}
          />

          {/* Vertical guide at rr = 10% between the two curves */}
          <line
            x1={xOfRr(0.1)}
            y1={yOfM(singletonIdeal.multiplier ?? 10)}
            x2={xOfRr(0.1)}
            y2={yOfM(singletonLeak.multiplier ?? 4.4)}
            stroke="var(--ink-muted)"
            strokeWidth="1.1"
            strokeDasharray="3 3"
          />

          {/* Highlight points */}
          {/* rr = 10% ideal (callout placed cleanly above Curve 1 with leader line) */}
          <line
            x1={xOfRr(0.1) + 4}
            y1={yOfM(singletonIdeal.multiplier ?? 10) - 4}
            x2="336"
            y2="162"
            stroke="var(--accent-warning)"
            strokeWidth="1.3"
            strokeDasharray="3 2"
          />
          <circle
            cx={xOfRr(0.1)}
            cy={yOfM(singletonIdeal.multiplier ?? 10)}
            r="5.5"
            fill="var(--accent-warning)"
            stroke="var(--bg-surface)"
            strokeWidth="2"
          />
          <rect
            x="336"
            y="128"
            width="196"
            height="40"
            rx="6"
            fill="var(--accent-warning-soft)"
            stroke="var(--accent-warning-border)"
            strokeWidth="1"
          />
          <text x="346" y="145" fontSize="11" fontWeight="700" fill="var(--accent-warning)">
            Singleton 基准：10.0x
          </text>
          <text x="346" y="161" fontSize="10.5" fill="var(--ink-secondary)">
            rr=10%, e=0, c=0（理想上限）
          </text>

          {/* rr = 10% realistic leakage (callout placed cleanly below Curve 2 with leader line) */}
          <line
            x1={xOfRr(0.1)}
            y1={yOfM(singletonLeak.multiplier ?? 4.4) + 5.5}
            x2="302"
            y2="268"
            stroke="var(--accent-primary)"
            strokeWidth="1.3"
            strokeDasharray="3 2"
          />
          <circle
            cx={xOfRr(0.1)}
            cy={yOfM(singletonLeak.multiplier ?? 4.4)}
            r="5.5"
            fill="var(--accent-primary)"
            stroke="var(--bg-surface)"
            strokeWidth="2"
          />
          <rect
            x="206"
            y="268"
            width="168"
            height="22"
            rx="5"
            fill="var(--bg-surface)"
            stroke="var(--accent-primary-border)"
            strokeWidth="1"
          />
          <text
            x="290"
            y="283"
            textAnchor="middle"
            fontSize="10.5"
            fontWeight="700"
            fill="var(--accent-primary)"
          >
            含漏损：{(singletonLeak.multiplier ?? 4.4).toFixed(2)}x（衰减 56%）
          </text>

          {/* rr = 0% leakage point (callout placed cleanly above Curve 2 with leader line) */}
          <line
            x1={xOfRr(0) + 4}
            y1={yOfM(zeroRrLeak.multiplier ?? 7.33) - 4}
            x2="92"
            y2="190"
            stroke="var(--accent-primary)"
            strokeWidth="1.3"
            strokeDasharray="3 2"
          />
          <circle
            cx={xOfRr(0)}
            cy={yOfM(zeroRrLeak.multiplier ?? 7.33)}
            r="5.5"
            fill="var(--accent-primary)"
            stroke="var(--bg-surface)"
            strokeWidth="2"
          />
          <rect
            x="80"
            y="166"
            width="132"
            height="24"
            rx="5"
            fill="var(--bg-surface)"
            stroke="var(--accent-primary-border)"
            strokeWidth="1"
          />
          <text
            x="146"
            y="182"
            textAnchor="middle"
            fontSize="11"
            fontWeight="700"
            fill="var(--accent-primary)"
          >
            rr=0% 含漏损 {(zeroRrLeak.multiplier ?? 7.33).toFixed(2)}x
          </text>

          {/* Zero-RR singularity callout (upper open area, completely clear of Curve 1) */}
          <rect
            x="222"
            y="44"
            width="222"
            height="58"
            rx="7"
            fill="var(--accent-danger-soft)"
            stroke="var(--accent-danger-border)"
            strokeWidth="1.2"
          />
          <text x="232" y="63" fontSize="11.5" fontWeight="700" fill="var(--accent-danger)">
            2020.03 起美国 rr = 0% 奇点
          </text>
          <text x="232" y="80" fontSize="11" fill="var(--ink-secondary)">
            1 / 0 无定义，机械乘数失效
          </text>
          <text x="232" y="95" fontSize="10.5" fill="var(--ink-muted)">
            改由 IORB / ON RRP 与资本约束放贷
          </text>

          {/* Legend Box (upper right, aligned with singularity callout) */}
          <rect
            x="458"
            y="44"
            width="214"
            height="58"
            rx="8"
            fill="var(--bg-subtle)"
            stroke="var(--border-subtle)"
            strokeWidth="1"
          />
          <line x1="470" y1="63" x2="496" y2="63" stroke="var(--accent-warning)" strokeWidth="2.8" />
          <text x="504" y="67" fontSize="11.5" fontWeight="600" fill="var(--ink-primary)">
            理想乘数 m = 1 / rr
          </text>
          <line x1="470" y1="86" x2="496" y2="86" stroke="var(--accent-primary)" strokeWidth="2.8" />
          <text x="504" y="90" fontSize="11.5" fontWeight="600" fill="var(--ink-primary)">
            含漏损 (1+c)/(rr+e+c)
          </text>
        </svg>
      </FigureCard>
    </FigureStack>
  );
}
