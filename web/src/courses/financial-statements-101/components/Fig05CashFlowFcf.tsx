import { FigureCard, FigureStack } from '../../../shell/ui/FigureCard';
import {
  computeCashFlowAndFcf,
  computeIas7FcfShift,
  IAS7_WORLD_WIDE_CO_CASE,
  LIFECYCLE_PATTERNS,
  type LifecyclePatternId,
} from '../math/cashFlowFcf';

// Exact benchmark matching Lesson 5 Q2: CFO = 1000, CapEx = 300, Interest = 80 (t = 25% -> 60 after-tax), NetBorrowing = 100
// EBIT = 1280, Interest = 80, t = 0.25 => NI = 900; D&A = 100, ΔNWC = 0 => CFO = 1000
const BRIDGE_RESULT = computeCashFlowAndFcf({
  ebit: 1280,
  interestExpense: 80,
  taxRate: 0.25,
  da: 100,
  capex: 300,
  deltaNwc: 0,
  netBorrowing: 100,
  dividendsPaid: 200,
});

const IAS7_SHIFT = computeIas7FcfShift({
  usGaapCfo: 2.0,
  capex: 0.5,
  interestPaidReclassifiedToCff: IAS7_WORLD_WIDE_CO_CASE.interestPaidReclassifiedToCff,
  interestDividendsRecdReclassifiedToCfi:
    IAS7_WORLD_WIDE_CO_CASE.interestDividendsRecdReclassifiedToCfi,
  investmentTaxReclassifiedToCfi: IAS7_WORLD_WIDE_CO_CASE.investmentTaxReclassifiedToCfi,
});

const MATRIX_LAYOUT: Array<{
  id: LifecyclePatternId;
  shortTitle: string;
  line1: string;
  line2: string;
  statusTag: string;
  tone: 'positive' | 'primary' | 'warning' | 'danger';
}> = [
  // Top row: CFO > 0
  {
    id: 'cash-cow',
    shortTitle: '成熟现金牛',
    line1: '主业稳定造血 · 适度维护',
    line2: '盈余用于还债、分红或回购',
    statusTag: '健康基准',
    tone: 'positive',
  },
  {
    id: 'high-growth',
    shortTitle: '扩张成长期',
    line1: '主业正向产现 · 大举扩产',
    line2: '外部融资补足资本开支缺口',
    statusTag: '核查 ROIC',
    tone: 'primary',
  },
  {
    id: 'restructuring',
    shortTitle: '剥离重整期',
    line1: '主业尚存正现金流',
    line2: '变卖非核心资产集中去杠杆',
    statusTag: '收缩转型',
    tone: 'warning',
  },
  {
    id: 'war-chest',
    shortTitle: '囤现备战期',
    line1: '经营、卖产与融资三路进现',
    line2: '多见于大型并购前夜或囤现',
    statusTag: '排查闲置',
    tone: 'warning',
  },
  // Bottom row: CFO < 0
  {
    id: 'startup-builder',
    shortTitle: '初创投入期',
    line1: '主业未盈利且持续铺设产能',
    line2: '完全依赖股权或债权融资输血',
    statusTag: '紧盯跑道',
    tone: 'primary',
  },
  {
    id: 'distress-lifeline',
    shortTitle: '困境续命期',
    line1: '主业持续失血（CFO < 0）',
    line2: '边贱卖资产边借新还旧续命',
    statusTag: '高危预警',
    tone: 'danger',
  },
  {
    id: 'liquidation-workout',
    shortTitle: '清算缩表期',
    line1: '主业失血 · 被迫清仓资产',
    line2: '处置所得优先偿还刚性债务',
    statusTag: '末期警报',
    tone: 'danger',
  },
  {
    id: 'cash-burn-spiral',
    shortTitle: '现金黑洞螺旋',
    line1: '主业失血仍继续建厂与还债',
    line2: '三路同步净流出、坐吃老本',
    statusTag: '极度危险',
    tone: 'danger',
  },
];

function toneVars(tone: 'positive' | 'primary' | 'warning' | 'danger') {
  return {
    fg: `var(--accent-${tone})`,
    soft: `var(--accent-${tone}-soft)`,
    border: `var(--accent-${tone}-border)`,
  };
}

export function Fig05CashFlowFcf() {
  const byId = new Map(LIFECYCLE_PATTERNS.map((p) => [p.id, p]));
  const afterTaxInterest = 80 * (1 - 0.25);

  return (
    <FigureStack>
      <FigureCard
        eyebrow="FIG 05-A · 8 CORPORATE CASH-FLOW LIFECYCLE PATTERNS"
        title="企业现金流量表 8 种生命周期画像矩阵（CFO / CFI / CFF 符号组合）"
        caption="上排 4 类均为经营现金流为正（CFO > 0），主业具备自我造血能力；下排 4 类主业持续失血（CFO < 0），除早期初创投入外，一旦同时伴随变卖资产（CFI > 0）或耗尽融资渠道，即进入偿债高危区。"
        footnote="注意防范“伪现金牛”：若管理层将维护性 CapEx 削减至设备折旧底线以下并借债分红，报表也会暂时呈现 (+, -, -) 表象。[OFA, p.900-901; OPF, p.156-160]"
      >
        <svg viewBox="0 0 720 340" role="img" aria-label="企业现金流量表八种生命周期画像矩阵图">
          {/* Row 1 Banner */}
          <rect
            x="16"
            y="14"
            width="688"
            height="24"
            rx="6"
            fill="var(--accent-positive-soft)"
            stroke="var(--accent-positive-border)"
          />
          <text x="30" y="30" fontSize="11.5" fontWeight="700" fill="var(--accent-positive)">
            上排 · 主业正向造血（CFO &gt; 0）：经营活动能独立产生现金流
          </text>

          {/* Row 2 Banner */}
          <rect
            x="16"
            y="174"
            width="688"
            height="24"
            rx="6"
            fill="var(--accent-danger-soft)"
            stroke="var(--accent-danger-border)"
          />
          <text x="30" y="190" fontSize="11.5" fontWeight="700" fill="var(--accent-danger)">
            下排 · 主业持续失血（CFO &lt; 0）：高度依赖外部融资输血、变卖资产或消耗存量现金
          </text>

          {MATRIX_LAYOUT.map((item, idx) => {
            const p = byId.get(item.id)!;
            const row = idx < 4 ? 0 : 1;
            const col = idx % 4;
            const x = 16 + col * 174;
            const y = row === 0 ? 46 : 206;
            const w = 166;
            const h = 116;
            const tv = toneVars(item.tone);
            const signs = [
              { lbl: 'CFO', val: p.cfoSign },
              { lbl: 'CFI', val: p.cfiSign },
              { lbl: 'CFF', val: p.cffSign },
            ];

            return (
              <g key={item.id}>
                <rect
                  x={x}
                  y={y}
                  width={w}
                  height={h}
                  rx="9"
                  fill="var(--bg-surface)"
                  stroke={tv.border}
                  strokeWidth="1.4"
                />
                {/* Top Status Pill & Title */}
                <text x={x + 10} y={y + 22} fontSize="12.5" fontWeight="700" fill="var(--ink-primary)">
                  {item.shortTitle}
                </text>
                <rect x={x + w - 62} y={y + 9} width="54" height="18" rx="9" fill={tv.soft} />
                <text x={x + w - 35} y={y + 21.5} textAnchor="middle" fontSize="9.8" fontWeight="700" fill={tv.fg}>
                  {item.statusTag}
                </text>

                {/* 3 Sign Pills */}
                {signs.map((s, si) => {
                  const sx = x + 10 + si * 50;
                  const isPlus = s.val === '+';
                  return (
                    <g key={s.lbl}>
                      <rect
                        x={sx}
                        y={y + 34}
                        width="44"
                        height="34"
                        rx="6"
                        fill={isPlus ? 'var(--accent-positive-soft)' : 'var(--accent-warning-soft)'}
                        stroke={isPlus ? 'var(--accent-positive-border)' : 'var(--accent-warning-border)'}
                      />
                      <text x={sx + 22} y={y + 47} textAnchor="middle" fontSize="9.2" fill="var(--ink-muted)">
                        {s.lbl}
                      </text>
                      <text
                        x={sx + 22}
                        y={y + 62}
                        textAnchor="middle"
                        fontSize="13.5"
                        fontWeight="700"
                        fill={isPlus ? 'var(--accent-positive)' : 'var(--accent-warning)'}
                      >
                        {s.val}
                      </text>
                    </g>
                  );
                })}

                {/* Mechanism summary */}
                <text x={x + 10} y={y + 89} fontSize="10.2" fill="var(--ink-secondary)">
                  {item.line1}
                </text>
                <text x={x + 10} y={y + 104} fontSize="10.2" fill="var(--ink-muted)">
                  {item.line2}
                </text>
              </g>
            );
          })}
        </svg>
      </FigureCard>

      <FigureCard
        eyebrow="FIG 05-B · FCFF / FCFE BRIDGE & US GAAP VS IFRS (IAS 7)"
        title="从 CFO 到 FCFF / FCFE 的精确桥接与 US GAAP vs IFRS 利息分类对照"
        caption={`上半图演示有息负债企业的双路径自由现金流转换（误差 < 10⁻⁹）：US GAAP 的 CFO（$${BRIDGE_RESULT.cfo} 万）已提前扣除税后利息 $${afterTaxInterest} 万，因此换算全资本口径 FCFF（$${BRIDGE_RESULT.fcff} 万）须加回税后利息。下半图还原 World-Wide Co. 案例：IFRS（IAS 7）仅凭重分类利息与股利，就在真实总现金分文未变的情况下令表观 FCF 高出 +${(IAS7_SHIFT.pctShift * 100).toFixed(0)}%。`}
        footnote="估值匹配纪律：FCFF 必须配 WACC，FCFE 必须配股权成本 Ke；跨国比较美股（US GAAP）与欧/港股（IFRS）自由现金流前须拉平利息归类口径。[DCF1, p.145-156; OFA, p.902-903]"
      >
        <svg viewBox="0 0 720 356" role="img" aria-label="从CFO到FCFF和FCFE桥接图与GAAP和IFRS分类对照图">
          <defs>
            <marker
              id="fs-f05b-arrow-pos"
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
              id="fs-f05b-arrow-pri"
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

          {/* ===== TOP HALF: CFO -> FCFF / FCFE Bridge ===== */}
          <text x="20" y="24" fontSize="12.5" fontWeight="700" fill="var(--ink-primary)">
            A. 从 US GAAP 经营现金流（CFO）双向导出 FCFF 与 FCFE（单位：$万，有效税率 25%）
          </text>

          {/* Left Anchor Box: CFO */}
          <rect
            x="20"
            y="60"
            width="168"
            height="82"
            rx="9"
            fill="var(--bg-surface)"
            stroke="var(--border-strong)"
            strokeWidth="1.6"
          />
          <text x="104" y="83" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="var(--ink-primary)">
            US GAAP 经营现金流
          </text>
          <text x="104" y="107" textAnchor="middle" fontSize="16" fontWeight="700" fill="var(--ink-primary)">
            CFO = ${BRIDGE_RESULT.cfo}
          </text>
          <text x="104" y="128" textAnchor="middle" fontSize="10.2" fill="var(--ink-muted)">
            已扣税后利息 $60 [80×75%]
          </text>

          {/* Upper Branch: FCFF */}
          <path
            d="M 188 84 L 222 84 L 222 66 L 456 66"
            fill="none"
            stroke="var(--accent-positive)"
            strokeWidth="2.2"
            markerEnd="url(#fs-f05b-arrow-pos)"
          />
          <rect
            x="230"
            y="42"
            width="212"
            height="42"
            rx="7"
            fill="var(--accent-positive-soft)"
            stroke="var(--accent-positive-border)"
          />
          <text x="336" y="60" textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--accent-positive)">
            + 税后利息 $60 − CapEx $300
          </text>
          <text x="336" y="76" textAnchor="middle" fontSize="10" fill="var(--ink-secondary)">
            还原为息前口径，匹配全体资本提供者
          </text>

          <rect
            x="462"
            y="38"
            width="238"
            height="56"
            rx="9"
            fill="var(--bg-surface)"
            stroke="var(--accent-positive)"
            strokeWidth="1.6"
          />
          <text x="476" y="60" fontSize="12" fontWeight="700" fill="var(--accent-positive)">
            FCFF = ${BRIDGE_RESULT.fcff}（配 WACC）
          </text>
          <text x="476" y="80" fontSize="10.5" fill="var(--ink-secondary)">
            ≡ EBIT(1−t) + D&amp;A − CapEx − ΔNWC
          </text>

          {/* Lower Branch: FCFE */}
          <path
            d="M 188 122 L 222 122 L 222 136 L 456 136"
            fill="none"
            stroke="var(--accent-primary)"
            strokeWidth="2.2"
            markerEnd="url(#fs-f05b-arrow-pri)"
          />
          <rect
            x="230"
            y="112"
            width="212"
            height="42"
            rx="7"
            fill="var(--accent-primary-soft)"
            stroke="var(--accent-primary-border)"
          />
          <text x="336" y="130" textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--accent-primary)">
            − CapEx $300 + 净举债 $100
          </text>
          <text x="336" y="146" textAnchor="middle" fontSize="10" fill="var(--ink-secondary)">
            保留扣息后结果，加计净新增债务
          </text>

          <rect
            x="462"
            y="108"
            width="238"
            height="56"
            rx="9"
            fill="var(--bg-surface)"
            stroke="var(--accent-primary)"
            strokeWidth="1.6"
          />
          <text x="476" y="130" fontSize="12" fontWeight="700" fill="var(--accent-primary)">
            FCFE = ${BRIDGE_RESULT.fcfe}（配股权成本 Ke）
          </text>
          <text x="476" y="150" fontSize="10.5" fill="var(--ink-secondary)">
            ≡ FCFF − Interest(1−t) + NetBorrowing
          </text>

          {/* Divider */}
          <line x1="20" y1="182" x2="700" y2="182" stroke="var(--border-strong)" strokeWidth="1.2" strokeDasharray="4 4" />

          {/* ===== BOTTOM HALF: US GAAP vs IFRS (IAS 7) ===== */}
          <text x="20" y="206" fontSize="12.5" fontWeight="700" fill="var(--ink-primary)">
            B. US GAAP vs IFRS（IAS 7）利息与股利归类差异：World-Wide Co. 实证对照
          </text>

          {/* Left Comparison Table Box */}
          <rect
            x="20"
            y="220"
            width="382"
            height="120"
            rx="9"
            fill="var(--bg-surface)"
            stroke="var(--border-strong)"
          />
          {/* Table Header */}
          <rect x="20" y="220" width="382" height="28" rx="9" fill="var(--bg-subtle)" />
          <rect x="20" y="236" width="382" height="12" fill="var(--bg-subtle)" />
          <text x="34" y="239" fontSize="11" fontWeight="700" fill="var(--ink-primary)">
            现金流项目
          </text>
          <text x="202" y="239" textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--accent-primary)">
            US GAAP（强制）
          </text>
          <text x="328" y="239" textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--accent-warning)">
            IFRS / IAS 7（可选）
          </text>

          {[
            { item: '支付现金利息', gaap: 'CFO（扣减经营流）', ifrs: 'CFO 或 CFF（移出 CFO）' },
            { item: '收到利息与股利', gaap: 'CFO（计入经营流）', ifrs: 'CFO 或 CFI' },
            { item: '支付现金股利', gaap: 'CFF（筹资流出）', ifrs: 'CFF 或 CFO' },
          ].map((row, ri) => {
            const ry = 272 + ri * 28;
            return (
              <g key={row.item}>
                {ri > 0 && <line x1="28" y1={ry - 17} x2="394" y2={ry - 17} stroke="var(--chart-grid)" />}
                <text x="34" y={ry} fontSize="11" fontWeight="600" fill="var(--ink-primary)">
                  {row.item}
                </text>
                <text x="202" y={ry} textAnchor="middle" fontSize="10.6" fill="var(--ink-secondary)">
                  {row.gaap}
                </text>
                <text x="328" y={ry} textAnchor="middle" fontSize="10.6" fontWeight="600" fill="var(--accent-warning)">
                  {row.ifrs}
                </text>
              </g>
            );
          })}

          {/* Right Bar Comparison: World-Wide Co. FCF Shift */}
          <rect
            x="418"
            y="220"
            width="282"
            height="120"
            rx="9"
            fill="var(--bg-surface)"
            stroke="var(--accent-warning-border)"
            strokeWidth="1.4"
          />
          <text x="432" y="241" fontSize="11.5" fontWeight="700" fill="var(--ink-primary)">
            World-Wide Co. 表观 FCF 对比（同家公司）
          </text>

          {/* Bar 1: US GAAP */}
          <text x="432" y="268" fontSize="10.8" fill="var(--ink-secondary)">
            US GAAP
          </text>
          <rect x="498" y="255" width="132" height="20" rx="4" fill="var(--accent-primary)" />
          <text x="638" y="269" fontSize="11.5" fontWeight="700" fill="var(--accent-primary)">
            ${IAS7_SHIFT.usGaapFcf.toFixed(2)}M
          </text>

          {/* Bar 2: IFRS */}
          <text x="432" y="300" fontSize="10.8" fill="var(--ink-secondary)">
            IFRS 分类
          </text>
          <rect x="498" y="287" width={132 * (IAS7_SHIFT.ifrsFcf / IAS7_SHIFT.usGaapFcf)} height="20" rx="4" fill="var(--accent-warning)" />
          <text x="656" y="301" fontSize="11.5" fontWeight="700" fill="var(--accent-warning)">
            ${IAS7_SHIFT.ifrsFcf.toFixed(2)}M
          </text>

          <text x="432" y="328" fontSize="10.4" fontWeight="600" fill="var(--accent-danger)">
            表观高出 +{(IAS7_SHIFT.pctShift * 100).toFixed(0)}%，但总净现金变动 ΔCash 严格相等
          </text>
        </svg>
      </FigureCard>
    </FigureStack>
  );
}
