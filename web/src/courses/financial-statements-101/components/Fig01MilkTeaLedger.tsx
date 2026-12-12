import { FigureCard, FigureStack } from '../../../shell/ui/FigureCard';
import {
  DEFAULT_MILK_TEA_CRUNCH_ACTIONS,
  simulateMilkTeaLedger,
} from '../math/accountingEquation';

const FIRST_FIVE_ACTIONS = DEFAULT_MILK_TEA_CRUNCH_ACTIONS.slice(0, 5);
const LEDGER_SIM = simulateMilkTeaLedger(FIRST_FIVE_ACTIONS);
const FULL_SIX_SIM = simulateMilkTeaLedger(DEFAULT_MILK_TEA_CRUNCH_ACTIONS);

const STEP_LABELS = [
  '期初',
  '① 股东出资\n+¥30k',
  '② 购萃茶机\n-¥24k',
  '③ 现购原料\n-¥10k',
  '④ 赊销奶茶\n+¥36k/-¥9k',
  '⑤ 租金薪酬\n-¥7k',
];

function fmtK(v: number): string {
  const k = v / 1000;
  const absK = Math.abs(k);
  const sign = k > 0 ? '+' : k < 0 ? '-' : '';
  return `${sign}¥${Number.isInteger(absK) ? absK : absK.toFixed(1)}k`;
}

export function Fig01MilkTeaLedger() {
  // Chart 2 coordinate mapping (viewBox 0 0 720 330)
  const plotL = 74;
  const plotR = 682;
  const plotT = 46;
  const plotB = 248;
  const minVal = -15000;
  const maxVal = 35000;

  const xAt = (idx: number) =>
    plotL + (idx / (LEDGER_SIM.steps.length - 1)) * (plotR - plotL);
  const yAt = (val: number) =>
    plotB - ((val - minVal) / (maxVal - minVal)) * (plotB - plotT);

  const zeroY = yAt(0);
  const yTicks = [30000, 20000, 10000, 0, -10000];

  const cashPts = LEDGER_SIM.steps
    .map((s, i) => `${xAt(i).toFixed(1)},${yAt(s.balanceSheet.cash).toFixed(1)}`)
    .join(' ');
  const niPts = LEDGER_SIM.steps
    .map((s, i) => `${xAt(i).toFixed(1)},${yAt(s.incomeStatement.netIncome).toFixed(1)}`)
    .join(' ');

  const finalStep = LEDGER_SIM.final;
  const finalCash = finalStep.balanceSheet.cash;
  const finalNi = finalStep.incomeStatement.netIncome;
  const gap = finalNi - finalCash;
  const fullSixNi = FULL_SIX_SIM.final.incomeStatement.netIncome;

  return (
    <FigureStack>
      <FigureCard
        eyebrow="FIG 01-A · THREE-STATEMENT LINKAGE MAP"
        title="会计恒等式与三张核心报表勾稽地图"
        caption="利润表与现金流量表记录“一段时期”的流量，期末通过两条硬接口汇入资产负债表：净利润扣除分红后滚入留存收益，净现金变动叠加期初现金形成期末现金余额。"
        footnote="恒等基础：Assets ≡ Liabilities + Equity；期末留存收益 = 期初留存收益 + Net Income − Dividends；期末现金 = 期初现金 + CFO + CFI + CFF。[OFA, p.108-135, p.267-284]"
      >
        <svg viewBox="0 0 720 350" role="img" aria-label="会计恒等式与三张核心报表勾稽地图">
          <defs>
            <marker
              id="fs-f01a-arrow-pri"
              viewBox="0 0 10 10"
              refX="8.5"
              refY="5"
              markerWidth="6.5"
              markerHeight="6.5"
              orient="auto-start-reverse"
            >
              <path d="M 0 1.2 L 9 5 L 0 8.8 z" fill="var(--accent-primary)" />
            </marker>
            <marker
              id="fs-f01a-arrow-pos"
              viewBox="0 0 10 10"
              refX="8.5"
              refY="5"
              markerWidth="6.5"
              markerHeight="6.5"
              orient="auto-start-reverse"
            >
              <path d="M 0 1.2 L 9 5 L 0 8.8 z" fill="var(--accent-positive)" />
            </marker>
            <marker
              id="fs-f01a-arrow-warn"
              viewBox="0 0 10 10"
              refX="8.5"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1.2 L 9 5 L 0 8.8 z" fill="var(--accent-warning)" />
            </marker>
          </defs>

          {/* Left Top: Cash Flow Statement */}
          <rect
            x="18"
            y="20"
            width="228"
            height="134"
            rx="10"
            fill="var(--bg-surface)"
            stroke="var(--accent-positive-border)"
            strokeWidth="1.5"
          />
          <rect x="18" y="20" width="228" height="30" rx="10" fill="var(--accent-positive-soft)" />
          <rect x="18" y="38" width="228" height="12" fill="var(--accent-positive-soft)" />
          <text x="32" y="40" fontSize="12.5" fontWeight="700" fill="var(--accent-positive)">
            ③ 现金流量表 · 期间流量
          </text>
          <text x="234" y="40" textAnchor="end" fontSize="10.5" fill="var(--ink-muted)">
            收付实录
          </text>
          <text x="32" y="72" fontSize="11.5" fill="var(--ink-secondary)">
            CFO 经营活动现金流（主业收付）
          </text>
          <text x="32" y="92" fontSize="11.5" fill="var(--ink-secondary)">
            CFI 投资活动现金流（设备购置）
          </text>
          <text x="32" y="112" fontSize="11.5" fill="var(--ink-secondary)">
            CFF 筹资活动现金流（出资/借款）
          </text>
          <rect
            x="30"
            y="122"
            width="204"
            height="24"
            rx="5"
            fill="var(--accent-positive-soft)"
            stroke="var(--accent-positive-border)"
          />
          <text x="132" y="138" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="var(--accent-positive)">
            = 净现金变动 ΔCash
          </text>

          {/* Left Bottom: Income Statement */}
          <rect
            x="18"
            y="196"
            width="228"
            height="134"
            rx="10"
            fill="var(--bg-surface)"
            stroke="var(--accent-primary-border)"
            strokeWidth="1.5"
          />
          <rect x="18" y="196" width="228" height="30" rx="10" fill="var(--accent-primary-soft)" />
          <rect x="18" y="214" width="228" height="12" fill="var(--accent-primary-soft)" />
          <text x="32" y="216" fontSize="12.5" fontWeight="700" fill="var(--accent-primary)">
            ② 利润表 · 期间流量
          </text>
          <text x="234" y="216" textAnchor="end" fontSize="10.5" fill="var(--ink-muted)">
            期末归零
          </text>
          <text x="32" y="248" fontSize="11.5" fill="var(--ink-secondary)">
            营业收入（按交货履约确认）
          </text>
          <text x="32" y="268" fontSize="11.5" fill="var(--ink-secondary)">
            − 销货成本 COGS 与营业费用
          </text>
          <text x="32" y="288" fontSize="11.5" fill="var(--ink-secondary)">
            − 非现金折旧 D&amp;A 与税息
          </text>
          <rect
            x="30"
            y="298"
            width="204"
            height="24"
            rx="5"
            fill="var(--accent-primary-soft)"
            stroke="var(--accent-primary-border)"
          />
          <text x="132" y="314" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="var(--accent-primary)">
            = 净利润 Net Income
          </text>

          {/* Dashed bridge between IS and CFS */}
          <line
            x1="132"
            y1="196"
            x2="132"
            y2="156"
            stroke="var(--accent-warning)"
            strokeWidth="1.6"
            strokeDasharray="4 3"
            markerEnd="url(#fs-f01a-arrow-warn)"
          />
          <rect
            x="38"
            y="165"
            width="188"
            height="20"
            rx="10"
            fill="var(--accent-warning-soft)"
            stroke="var(--accent-warning-border)"
          />
          <text x="132" y="179" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="var(--accent-warning)">
            加回非现金折旧 · 剥离应收/存货
          </text>

          {/* Right Panel: Balance Sheet */}
          <rect
            x="348"
            y="20"
            width="354"
            height="282"
            rx="12"
            fill="var(--bg-surface)"
            stroke="var(--border-strong)"
            strokeWidth="1.6"
          />
          <rect x="348" y="20" width="354" height="36" rx="12" fill="var(--bg-subtle)" />
          <rect x="348" y="42" width="354" height="14" fill="var(--bg-subtle)" />
          <text x="364" y="43" fontSize="13" fontWeight="700" fill="var(--ink-primary)">
            ① 资产负债表 · 时点存量
          </text>
          <text x="688" y="43" textAnchor="end" fontSize="11" fill="var(--ink-muted)">
            永久账户 · 按流动性排序
          </text>

          {/* Accounting Equation Bar */}
          <rect
            x="362"
            y="64"
            width="326"
            height="26"
            rx="6"
            fill="var(--bg-subtle)"
            stroke="var(--border-strong)"
          />
          <text x="525" y="81" textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--ink-primary)">
            资产 Assets  ≡  负债 Liabilities  +  所有者权益 Equity
          </text>

          {/* Assets Column (Cash at top = highest liquidity) */}
          <rect
            x="362"
            y="98"
            width="154"
            height="190"
            rx="8"
            fill="var(--chart-surface)"
            stroke="var(--border-strong)"
          />
          <text x="439" y="116" textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--ink-primary)">
            资产（流动性由高到低）
          </text>
          <rect
            x="372"
            y="124"
            width="134"
            height="54"
            rx="6"
            fill="var(--accent-positive-soft)"
            stroke="var(--accent-positive)"
            strokeWidth="1.5"
          />
          <text x="439" y="146" textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--accent-positive)">
            期末现金 Cash
          </text>
          <text x="439" y="164" textAnchor="middle" fontSize="10.5" fill="var(--ink-secondary)">
            期初现金 + ΔCash
          </text>
          <rect
            x="372"
            y="186"
            width="134"
            height="42"
            rx="6"
            fill="var(--bg-surface)"
            stroke="var(--border-strong)"
          />
          <text x="439" y="211" textAnchor="middle" fontSize="11" fill="var(--ink-secondary)">
            应收 AR · 存货 Inv
          </text>
          <rect
            x="372"
            y="236"
            width="134"
            height="42"
            rx="6"
            fill="var(--bg-surface)"
            stroke="var(--border-strong)"
          />
          <text x="439" y="261" textAnchor="middle" fontSize="11" fill="var(--ink-secondary)">
            固定资产净值 PP&amp;E
          </text>

          {/* Liabilities + Equity Column */}
          <rect
            x="534"
            y="98"
            width="154"
            height="68"
            rx="8"
            fill="var(--chart-surface)"
            stroke="var(--border-strong)"
          />
          <text x="611" y="116" textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--ink-primary)">
            负债（债权来源）
          </text>
          <text x="611" y="137" textAnchor="middle" fontSize="11" fill="var(--ink-secondary)">
            应付 AP · 预收账款
          </text>
          <text x="611" y="154" textAnchor="middle" fontSize="11" fill="var(--ink-secondary)">
            短期 / 长期有息借款
          </text>

          <rect
            x="534"
            y="174"
            width="154"
            height="114"
            rx="8"
            fill="var(--chart-surface)"
            stroke="var(--border-strong)"
          />
          <text x="611" y="193" textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--ink-primary)">
            所有者权益（股东）
          </text>
          <rect
            x="544"
            y="202"
            width="134"
            height="28"
            rx="5"
            fill="var(--bg-surface)"
            stroke="var(--border-strong)"
          />
          <text x="611" y="220" textAnchor="middle" fontSize="11" fill="var(--ink-secondary)">
            实收资本 Paid-in
          </text>
          <rect
            x="544"
            y="236"
            width="134"
            height="44"
            rx="6"
            fill="var(--accent-primary-soft)"
            stroke="var(--accent-primary)"
            strokeWidth="1.5"
          />
          <text x="611" y="255" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="var(--accent-primary)">
            留存收益 RE
          </text>
          <text x="611" y="271" textAnchor="middle" fontSize="10.2" fill="var(--ink-secondary)">
            期初 + 净利 − 分红
          </text>

          {/* Connector 1 (Top): Net Cash Flow -> Ending Cash (straight horizontal) */}
          <path
            d="M 246 134 L 308 134 L 308 151 L 369 151"
            fill="none"
            stroke="var(--accent-positive)"
            strokeWidth="2.2"
            markerEnd="url(#fs-f01a-arrow-pos)"
          />
          <rect
            x="255"
            y="102"
            width="84"
            height="26"
            rx="6"
            fill="var(--bg-surface)"
            stroke="var(--accent-positive-border)"
          />
          <text x="297" y="119" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="var(--accent-positive)">
            现金对账接口
          </text>

          {/* Connector 2 (Bottom): Net Income -> Retained Earnings (clean under-route, zero crossings) */}
          <path
            d="M 246 314 L 611 314 L 611 283"
            fill="none"
            stroke="var(--accent-primary)"
            strokeWidth="2.2"
            markerEnd="url(#fs-f01a-arrow-pri)"
          />
          <rect
            x="336"
            y="302"
            width="210"
            height="24"
            rx="6"
            fill="var(--bg-surface)"
            stroke="var(--accent-primary-border)"
          />
          <text x="441" y="318" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="var(--accent-primary)">
            期末结账闭环：净利润 − 分红 → 留存收益
          </text>

          {/* Bottom note */}
          <text x="360" y="344" textAnchor="middle" fontSize="10.8" fill="var(--ink-muted)">
            复式记账恒等守恒 ∑Debits ≡ ∑Credits：每笔业务同时触发至少两个科目，资产负债表时刻平账
          </text>
        </svg>
      </FigureCard>

      <FigureCard
        eyebrow="FIG 01-B · MILK-TEA SHOP DUAL LEDGER DIVERGENCE"
        title="奶茶店首月 5 笔交易双账本对照：为何盈利两万元却现金透支"
        caption="由本课纯会计引擎实时演算：前 5 笔交易结束后，账面累计净利润达 +¥20,000，期末现金余额却跌至 -¥11,000（资金缺口 ¥31,000）。根源在于第 ② 笔买设备消耗现金但不进利润表，第 ④ 笔赊销推高毛利却未收回货款。"
        footnote={`第 5 步期末平账校验：总资产 ¥${(finalStep.balanceSheet.totalAssets / 1000).toFixed(0)}k（现金 -¥11k + 应收 ¥36k + 存货 ¥1k + 设备 ¥24k）≡ 负债 ¥0 + 权益 ¥${(finalStep.balanceSheet.totalEquity / 1000).toFixed(0)}k；若继续计提第 ⑥ 笔非现金折旧 ¥1k，净利降至 +¥${(fullSixNi / 1000).toFixed(0)}k 而现金仍为 -¥11k。`}
      >
        <svg viewBox="0 0 720 330" role="img" aria-label="奶茶店首月五笔交易账面利润与现金余额走势背离对照图">
          {/* Legend */}
          <rect x="74" y="12" width="14" height="4" rx="2" fill="var(--accent-primary)" />
          <text x="94" y="18" fontSize="11.5" fontWeight="600" fill="var(--ink-primary)">
            累计净利润（利润表）
          </text>
          <rect x="234" y="12" width="14" height="4" rx="2" fill="var(--accent-danger)" />
          <text x="254" y="18" fontSize="11.5" fontWeight="600" fill="var(--ink-primary)">
            银行现金余额（资产负债表）
          </text>
          <rect x="424" y="9" width="14" height="10" rx="2" fill="var(--accent-danger-soft)" stroke="var(--accent-danger-border)" />
          <text x="444" y="18" fontSize="11" fill="var(--ink-secondary)">
            现金透支区（&lt; ¥0）
          </text>

          {/* Negative cash zone shading */}
          <rect
            x={plotL}
            y={zeroY}
            width={plotR - plotL}
            height={plotB - zeroY}
            fill="var(--accent-danger-soft)"
            opacity="0.7"
          />

          {/* Horizontal Gridlines & Y labels */}
          {yTicks.map((tv) => {
            const y = yAt(tv);
            const isZero = tv === 0;
            return (
              <g key={tv}>
                <line
                  x1={plotL}
                  y1={y}
                  x2={plotR}
                  y2={y}
                  stroke={isZero ? 'var(--chart-axis)' : 'var(--chart-grid)'}
                  strokeWidth={isZero ? 1.6 : 1}
                  strokeDasharray={isZero ? undefined : '3 3'}
                />
                <text
                  x={plotL - 10}
                  y={y + 4}
                  textAnchor="end"
                  fontSize="11"
                  fill={isZero ? 'var(--ink-primary)' : 'var(--ink-muted)'}
                  fontWeight={isZero ? 700 : 400}
                >
                  {tv === 0 ? '¥0' : fmtK(tv)}
                </text>
              </g>
            );
          })}

          {/* Vertical guide lines & X step labels */}
          {LEDGER_SIM.steps.map((s, idx) => {
            const x = xAt(idx);
            const lines = STEP_LABELS[idx].split('\n');
            return (
              <g key={s.stepIndex}>
                <line
                  x1={x}
                  y1={plotT}
                  x2={x}
                  y2={plotB}
                  stroke="var(--chart-grid)"
                  strokeWidth="1"
                  opacity="0.6"
                />
                {lines.map((ln, li) => (
                  <text
                    key={li}
                    x={x}
                    y={plotB + 18 + li * 14}
                    textAnchor="middle"
                    fontSize={li === 0 ? 11 : 10.5}
                    fontWeight={li === 0 ? 600 : 400}
                    fill={li === 0 ? 'var(--ink-primary)' : 'var(--ink-muted)'}
                  >
                    {ln}
                  </text>
                ))}
              </g>
            );
          })}

          {/* Divergence bracket at step 5 */}
          <line
            x1={xAt(5)}
            y1={yAt(finalNi) + 8}
            x2={xAt(5)}
            y2={yAt(finalCash) - 8}
            stroke="var(--accent-warning)"
            strokeWidth="2.5"
            strokeDasharray="4 3"
          />
          <rect
            x={xAt(5) - 118}
            y={(yAt(finalNi) + yAt(finalCash)) / 2 - 14}
            width="108"
            height="28"
            rx="6"
            fill="var(--accent-warning-soft)"
            stroke="var(--accent-warning-border)"
          />
          <text
            x={xAt(5) - 64}
            y={(yAt(finalNi) + yAt(finalCash)) / 2 + 4}
            textAnchor="middle"
            fontSize="11"
            fontWeight="700"
            fill="var(--accent-warning)"
          >
            剪刀差 {fmtK(gap)}
          </text>

          {/* Polylines */}
          <polyline
            fill="none"
            stroke="var(--accent-primary)"
            strokeWidth="2.8"
            points={niPts}
          />
          <polyline
            fill="none"
            stroke="var(--accent-danger)"
            strokeWidth="2.8"
            points={cashPts}
          />

          {/* Data Points & Value Callouts */}
          {LEDGER_SIM.steps.map((s, idx) => {
            const x = xAt(idx);
            const yNi = yAt(s.incomeStatement.netIncome);
            const yCash = yAt(s.balanceSheet.cash);
            const niLabelY = idx === 4 ? yNi - 13 : idx === 5 ? yNi - 12 : yNi + 16;
            const cashLabelY =
              idx === 1 ? yCash - 11 : idx === 2 ? yCash - 11 : idx === 5 ? yCash + 17 : yCash + 16;

            return (
              <g key={idx}>
                <circle
                  cx={x}
                  cy={yNi}
                  r="4.5"
                  fill="var(--bg-surface)"
                  stroke="var(--accent-primary)"
                  strokeWidth="2.4"
                />
                {idx >= 4 && (
                  <text
                    x={x}
                    y={niLabelY}
                    textAnchor="middle"
                    fontSize="11"
                    fontWeight="700"
                    fill="var(--accent-primary)"
                  >
                    {fmtK(s.incomeStatement.netIncome)}
                  </text>
                )}

                <circle
                  cx={x}
                  cy={yCash}
                  r="4.5"
                  fill="var(--bg-surface)"
                  stroke="var(--accent-danger)"
                  strokeWidth="2.4"
                />
                {idx >= 1 && (
                  <text
                    x={x}
                    y={cashLabelY}
                    textAnchor="middle"
                    fontSize="11"
                    fontWeight="700"
                    fill="var(--accent-danger)"
                  >
                    {fmtK(s.balanceSheet.cash)}
                  </text>
                )}
              </g>
            );
          })}

          {/* Key annotation callouts */}
          <rect
            x={xAt(2) - 64}
            y={plotT - 4}
            width="126"
            height="34"
            rx="6"
            fill="var(--bg-surface)"
            stroke="var(--border-strong)"
          />
          <text x={xAt(2) - 1} y={plotT + 10} textAnchor="middle" fontSize="10.5" fontWeight="600" fill="var(--ink-primary)">
            购设备属资产置换
          </text>
          <text x={xAt(2) - 1} y={plotT + 24} textAnchor="middle" fontSize="10" fill="var(--ink-muted)">
            CFI -¥24k，利润仍 ¥0
          </text>

          <line
            x1={xAt(4) - 28}
            y1={plotT + 22}
            x2={xAt(4) - 6.5}
            y2={yAt(LEDGER_SIM.steps[4].incomeStatement.netIncome) - 1.5}
            stroke="var(--accent-primary)"
            strokeWidth="1.4"
            strokeDasharray="3 3"
          />
          <rect
            x={xAt(4) - 166}
            y={plotT - 4}
            width="138"
            height="34"
            rx="6"
            fill="var(--bg-surface)"
            stroke="var(--accent-primary-border)"
          />
          <text x={xAt(4) - 97} y={plotT + 10} textAnchor="middle" fontSize="10.5" fontWeight="600" fill="var(--accent-primary)">
            赊销确认毛利 +¥27k
          </text>
          <text x={xAt(4) - 97} y={plotT + 24} textAnchor="middle" fontSize="10" fill="var(--ink-muted)">
            货款挂应收 AR，现金未增
          </text>

          {/* Bottom Summary Strip */}
          <rect
            x="74"
            y="296"
            width="608"
            height="24"
            rx="6"
            fill="var(--bg-subtle)"
            stroke="var(--border-strong)"
          />
          <text x="378" y="312" textAnchor="middle" fontSize="11" fontWeight="600" fill="var(--ink-secondary)">
            第 5 步总资产 ¥50k（现金 -¥11k + 应收 ¥36k + 存货 ¥1k + 设备 ¥24k）≡ 负债 ¥0 + 权益 ¥50k（实收 ¥30k + 留存 ¥20k）
          </text>
        </svg>
      </FigureCard>
    </FigureStack>
  );
}
