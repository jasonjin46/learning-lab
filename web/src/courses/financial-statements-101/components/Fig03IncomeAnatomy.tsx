import { FigureCard, FigureStack } from '../../../shell/ui/FigureCard';
import {
  analyzeIncomeStatement,
  DISTORTED_PNL_PROFILES,
  INCOME_STATEMENT_PRESETS,
} from '../math/incomeStatement';

const ARCHETYPE_ROWS = [
  {
    key: 'saas' as const,
    label: '云端 SaaS 软件',
    sub: '高毛利 · 高研发与 SBC',
    anatomy: analyzeIncomeStatement(INCOME_STATEMENT_PRESETS.saas),
    maintCapexPct:
      (INCOME_STATEMENT_PRESETS.saas.maintenanceCapex / INCOME_STATEMENT_PRESETS.saas.revenue) *
      100,
  },
  {
    key: 'retail' as const,
    label: '仓储会员零售',
    sub: '薄毛利 · 极低费用高周转',
    anatomy: analyzeIncomeStatement(INCOME_STATEMENT_PRESETS.retail),
    maintCapexPct:
      (INCOME_STATEMENT_PRESETS.retail.maintenanceCapex /
        INCOME_STATEMENT_PRESETS.retail.revenue) *
      100,
  },
  {
    key: 'manufacturing' as const,
    label: '精密设备制造',
    sub: '中毛利 · 重折旧高 CapEx',
    anatomy: analyzeIncomeStatement(INCOME_STATEMENT_PRESETS.manufacturing),
    maintCapexPct:
      (INCOME_STATEMENT_PRESETS.manufacturing.maintenanceCapex /
        INCOME_STATEMENT_PRESETS.manufacturing.revenue) *
      100,
  },
];

// Company B from DISTORTED_PNL_PROFILES: Revenue 1000, True Core EBIT = 30, Capitalized OpEx = +120,
// Reported GAAP EBIT = 150, D&A = +50 -> GAAP EBITDA = 200, SBC add-back = +80 -> Adj EBITDA = 280,
// True Unlevered FCF approx = 12.5
const DISTORTED_B_INPUT = DISTORTED_PNL_PROFILES[1].profile;
const DISTORTED_B = analyzeIncomeStatement(DISTORTED_B_INPUT);

export function Fig03IncomeAnatomy() {
  // Chart 1 geometry (stacked 100% revenue breakdown)
  const barX = 148;
  const barW = 390;
  const barH = 34;

  // Chart 2 waterfall geometry (viewBox 0 0 720 340)
  const wfL = 56;
  const wfT = 48;
  const wfB = 250;
  const wfMax = 300;
  const yWf = (v: number) => wfB - (v / wfMax) * (wfB - wfT);

  const wfSteps = [
    {
      label: '真实核心\nEBIT',
      start: 0,
      end: DISTORTED_B.trueCoreEbit,
      value: DISTORTED_B.trueCoreEbit,
      color: 'var(--accent-positive)',
      soft: 'var(--accent-positive-soft)',
      isTotal: true,
    },
    {
      label: '+ 违规资本化\n日常费用',
      start: DISTORTED_B.trueCoreEbit,
      end: DISTORTED_B.reportedGaapEbit,
      value: DISTORTED_B_INPUT.capitalizedOpexDistortion,
      color: 'var(--accent-danger)',
      soft: 'var(--accent-danger-soft)',
      isTotal: false,
    },
    {
      label: '表观 GAAP\n营业利润',
      start: 0,
      end: DISTORTED_B.reportedGaapEbit,
      value: DISTORTED_B.reportedGaapEbit,
      color: 'var(--accent-primary)',
      soft: 'var(--accent-primary-soft)',
      isTotal: true,
    },
    {
      label: '+ 非现金\n折旧 D&A',
      start: DISTORTED_B.reportedGaapEbit,
      end: DISTORTED_B.reportedEbitda,
      value: DISTORTED_B.daExpense,
      color: 'var(--accent-warning)',
      soft: 'var(--accent-warning-soft)',
      isTotal: false,
    },
    {
      label: '+ 股权激励\nSBC 加回',
      start: DISTORTED_B.reportedEbitda,
      end: DISTORTED_B.adjustedEbitda,
      value: DISTORTED_B.sbcExpense,
      color: 'var(--accent-purple)',
      soft: 'var(--accent-purple-soft)',
      isTotal: false,
    },
    {
      label: 'Adjusted\nEBITDA',
      start: 0,
      end: DISTORTED_B.adjustedEbitda,
      value: DISTORTED_B.adjustedEbitda,
      color: 'var(--accent-danger)',
      soft: 'var(--accent-danger-soft)',
      isTotal: true,
    },
    {
      label: '扣税与维保\n真实 FCF',
      start: 0,
      end: DISTORTED_B.trueUnleveredFcfApprox,
      value: DISTORTED_B.trueUnleveredFcfApprox,
      color: 'var(--accent-positive)',
      soft: 'var(--accent-positive-soft)',
      isTotal: true,
    },
  ];

  const colStep = 91;
  const colW = 60;

  return (
    <FigureStack>
      <FigureCard
        eyebrow="FIG 03-A · COST STRUCTURE ACROSS BUSINESS MODELS"
        title="三类商业模式利润表成本结构对比（按营收 100% 归一化）"
        caption="不同行业把成本配置在利润表的不同层级：SaaS 毛利率高达 80%，但研发、获客与股权激励占去 61% 营收；仓储零售毛利率仅 15%，靠极低费率盈利；重资产制造的 EBITDA 率虽达 20%，扣除维护性 CapEx（9.5%）与税负后真实无杠杆 FCF 率仅 7.5%。"
        footnote="基于本课 INCOME_STATEMENT_PRESETS 纯数学引擎实时测算（营收基准 = 1,000；Unlevered FCF ≈ Core EBIT × (1 − t) + D&A − Maintenance CapEx）。[OPF, p.142-146]"
      >
        <svg viewBox="0 0 720 310" role="img" aria-label="三类商业模式利润表成本结构对比图">
          {/* Legend Row */}
          {[
            { label: 'COGS 销货成本', fill: 'var(--ink-muted)' },
            { label: 'R&D 研发', fill: 'var(--accent-primary)' },
            { label: 'SG&A 销管', fill: 'var(--accent-warning)' },
            { label: 'D&A 折旧摊销', fill: 'var(--accent-danger)' },
            { label: 'SBC 股权激励', fill: 'var(--accent-purple)' },
            { label: '核心 EBIT', fill: 'var(--accent-positive)' },
          ].map((item, idx) => {
            const lx = 26 + idx * 114;
            return (
              <g key={item.label}>
                <rect x={lx} y="16" width="11" height="11" rx="2.5" fill={item.fill} />
                <text x={lx + 16} y="25.5" fontSize="11" fill="var(--ink-secondary)">
                  {item.label}
                </text>
              </g>
            );
          })}

          {/* Column Header for right-side metric comparison */}
          <text x="554" y="54" fontSize="11" fontWeight="700" fill="var(--ink-muted)">
            Adj EBITDA
          </text>
          <text x="700" y="54" textAnchor="end" fontSize="11" fontWeight="700" fill="var(--accent-positive)">
            真实 FCF
          </text>
          <line x1="148" y1="62" x2="700" y2="62" stroke="var(--border-strong)" strokeWidth="1" />

          {ARCHETYPE_ROWS.map((row, rIdx) => {
            const y = 84 + rIdx * 74;
            const a = row.anatomy;
            const rev = a.revenue;
            const segs = [
              { key: 'cogs', pct: a.cogs / rev, fill: 'var(--ink-muted)', opacity: 0.72 },
              { key: 'rd', pct: a.rdExpense / rev, fill: 'var(--accent-primary)', opacity: 0.85 },
              { key: 'sga', pct: a.sgaExpense / rev, fill: 'var(--accent-warning)', opacity: 0.85 },
              { key: 'da', pct: a.daExpense / rev, fill: 'var(--accent-danger)', opacity: 0.85 },
              { key: 'sbc', pct: a.sbcExpense / rev, fill: 'var(--accent-purple)', opacity: 0.88 },
              { key: 'ebit', pct: a.trueCoreEbit / rev, fill: 'var(--accent-positive)', opacity: 0.92 },
            ];

            let cursor = barX;
            const adjEbitdaPct = (a.adjustedEbitda / rev) * 100;
            const fcfPct = (a.trueUnleveredFcfApprox / rev) * 100;

            return (
              <g key={row.key}>
                <text x="18" y={y + 14} fontSize="12.5" fontWeight="700" fill="var(--ink-primary)">
                  {row.label}
                </text>
                <text x="18" y={y + 31} fontSize="10.5" fill="var(--ink-muted)">
                  {row.sub}
                </text>

                {segs.map((seg) => {
                  const w = seg.pct * barW;
                  const x0 = cursor;
                  cursor += w;
                  if (w < 0.5) return null;
                  const pctText = `${(seg.pct * 100).toFixed(seg.pct * 100 >= 10 ? 0 : 1)}%`;
                  return (
                    <g key={seg.key}>
                      <rect
                        x={x0}
                        y={y}
                        width={Math.max(w - 1, 1)}
                        height={barH}
                        rx="3"
                        fill={seg.fill}
                        opacity={seg.opacity}
                      />
                      {w >= 30 && (
                        <text
                          x={x0 + w / 2}
                          y={y + 21}
                          textAnchor="middle"
                          fontSize="10.5"
                          fontWeight="700"
                          fill="var(--badge-solid-fg)"
                        >
                          {pctText}
                        </text>
                      )}
                    </g>
                  );
                })}

                {/* Sub-caption line under bar */}
                <text x={barX} y={y + 50} fontSize="10.5" fill="var(--ink-muted)">
                  毛利率 {(a.grossMargin * 100).toFixed(0)}% · 核心 EBIT {(a.trueCoreEbitMargin * 100).toFixed(1)}% · 维护性 CapEx {row.maintCapexPct.toFixed(1)}%
                </text>

                {/* Right-side EBITDA vs FCF box */}
                <rect
                  x="554"
                  y={y - 2}
                  width="146"
                  height={barH + 4}
                  rx="7"
                  fill="var(--bg-surface)"
                  stroke="var(--border-strong)"
                />
                <text x="566" y={y + 20} fontSize="12" fontWeight="700" fill="var(--accent-danger)">
                  {adjEbitdaPct.toFixed(1)}%
                </text>
                <text x="624" y={y + 20} textAnchor="middle" fontSize="11" fill="var(--ink-muted)">
                  →
                </text>
                <text x="688" y={y + 20} textAnchor="end" fontSize="12" fontWeight="700" fill="var(--accent-positive)">
                  {fcfPct.toFixed(1)}%
                </text>
              </g>
            );
          })}

          {/* Bottom Axis Reference */}
          <line x1={barX} y1="292" x2={barX + barW} y2="292" stroke="var(--chart-axis)" strokeWidth="1.2" />
          {[0, 25, 50, 75, 100].map((p) => {
            const tx = barX + (p / 100) * barW;
            return (
              <g key={p}>
                <line x1={tx} y1="288" x2={tx} y2="296" stroke="var(--chart-axis)" strokeWidth="1.2" />
                <text x={tx} y="307" textAnchor="middle" fontSize="10.5" fill="var(--ink-muted)">
                  {p}%
                </text>
              </g>
            );
          })}
        </svg>
      </FigureCard>

      <FigureCard
        eyebrow="FIG 03-B · NON-GAAP ADJUSTED EBITDA DISTORTION WATERFALL"
        title="从真实核心利润到 Adjusted EBITDA：常见加回项失真拆解（乙公司算例）"
        caption="同一家营收 1,000 的公司，剔除失真后的真实核心 EBIT 仅 30（3%），扣税与维护性 CapEx 后真实 FCF 仅 12.5；经违规资本化费用（+120）、加回折旧（+50）与加回员工股权激励 SBC（+80）三层叠加后，管理层口径 Adjusted EBITDA 膨胀至 280（28%），为真实 FCF 的 22.4 倍。"
        footnote="基于本课 DISTORTED_PNL_PROFILES[1] 纯数学引擎精确对账；SEC Regulation G 要求披露 Non-GAAP 指标时必须附与 GAAP 的逐项定量调节表。[SEC-10K, p.4; DCF1, p.241-252]"
      >
        <svg viewBox="0 0 720 330" role="img" aria-label="GAAP营业利润到Adjusted EBITDA加回项失真拆解瀑布图">
          {/* Y-axis gridlines */}
          {[0, 100, 200, 300].map((v) => {
            const y = yWf(v);
            return (
              <g key={v}>
                <line
                  x1={wfL}
                  y1={y}
                  x2="700"
                  y2={y}
                  stroke={v === 0 ? 'var(--chart-axis)' : 'var(--chart-grid)'}
                  strokeWidth={v === 0 ? 1.5 : 1}
                  strokeDasharray={v === 0 ? undefined : '3 3'}
                />
                <text x={wfL - 10} y={y + 4} textAnchor="end" fontSize="11" fill="var(--ink-muted)">
                  {v}
                </text>
              </g>
            );
          })}

          {/* Separator between Adjusted EBITDA and True FCF */}
          <line
            x1={wfL + 5 * colStep + colW + 15}
            y1={wfT - 6}
            x2={wfL + 5 * colStep + colW + 15}
            y2={wfB + 46}
            stroke="var(--border-strong)"
            strokeWidth="1.2"
            strokeDasharray="4 4"
          />

          {/* Illusion Gap Bracket */}
          <rect
            x="456"
            y="14"
            width="240"
            height="24"
            rx="12"
            fill="var(--accent-danger-soft)"
            stroke="var(--accent-danger-border)"
          />
          <text x="576" y="30" textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--accent-danger)">
            Adj EBITDA 与真实 FCF 鸿沟：+{DISTORTED_B.ebitdaVsFcfIllusionGap.toFixed(1)}
          </text>

          {/* Waterfall Bars */}
          {wfSteps.map((st, idx) => {
            const x = wfL + 12 + idx * colStep;
            const yTop = yWf(Math.max(st.start, st.end));
            const yBot = yWf(Math.min(st.start, st.end));
            const h = Math.max(yBot - yTop, 4);
            const lines = st.label.split('\n');
            const valLabel = st.isTotal
              ? `${Number.isInteger(st.value) ? st.value : st.value.toFixed(1)}`
              : `+${st.value}`;

            // Connector line from previous bar end to this bar start (for steps 0..4)
            const nextStep = idx < 5 ? wfSteps[idx + 1] : null;
            const nextX = wfL + 12 + (idx + 1) * colStep;

            return (
              <g key={idx}>
                {nextStep && (
                  <line
                    x1={x + colW}
                    y1={yWf(st.end)}
                    x2={nextX}
                    y2={yWf(st.end)}
                    stroke="var(--border-strong)"
                    strokeWidth="1.2"
                    strokeDasharray="3 2"
                  />
                )}
                <rect
                  x={x}
                  y={yTop}
                  width={colW}
                  height={h}
                  rx="5"
                  fill={st.isTotal ? st.color : st.soft}
                  stroke={st.color}
                  strokeWidth={st.isTotal ? 1 : 1.8}
                />
                <text
                  x={x + colW / 2}
                  y={yTop - 7}
                  textAnchor="middle"
                  fontSize="11.5"
                  fontWeight="700"
                  fill={st.color}
                >
                  {valLabel}
                </text>
                {lines.map((ln, li) => (
                  <text
                    key={li}
                    x={x + colW / 2}
                    y={wfB + 18 + li * 14}
                    textAnchor="middle"
                    fontSize="10.8"
                    fontWeight={st.isTotal && li === 0 ? 700 : 500}
                    fill={st.isTotal ? 'var(--ink-primary)' : 'var(--ink-secondary)'}
                  >
                    {ln}
                  </text>
                ))}
              </g>
            );
          })}

          {/* Bottom takeaway note */}
          <rect
            x="56"
            y="296"
            width="644"
            height="24"
            rx="6"
            fill="var(--bg-subtle)"
            stroke="var(--border-strong)"
          />
          <text x="378" y="312" textAnchor="middle" fontSize="11" fill="var(--ink-secondary)">
            核心排雷：SBC（80）是以增发股票替代现金的真实人力成本；维护性 CapEx（60）与所得税不可跳过
          </text>
        </svg>
      </FigureCard>
    </FigureStack>
  );
}
