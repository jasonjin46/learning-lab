import { FigureCard, FigureStack } from '../../../shell/ui/FigureCard';
import {
  BENEISH_THRESHOLD_MANIPULATION,
  BENEISH_THRESHOLD_STRICT,
  computeMScoreFromIndices,
  FORENSIC_COMPANY_PRESETS,
  HISTORICAL_FORENSIC_CASES,
} from '../math/fraudMScore';

const ENRON_CASE = HISTORICAL_FORENSIC_CASES[0].mScoreWorkedExample;
const LUCKIN_CASE = HISTORICAL_FORENSIC_CASES[1].mScoreWorkedExample;
const NEUTRAL_CASE = computeMScoreFromIndices({
  dsri: 1,
  gmi: 1,
  aqi: 1,
  sgi: 1,
  depi: 1,
  sgai: 1,
  lvgi: 1,
  tata: 0,
});
const ALPHA_CASE = FORENSIC_COMPANY_PRESETS[0].mScoreResult;

const FACTOR_META: Record<
  string,
  { code: string; desc: string; neutral: number }
> = {
  dsri: { code: 'DSRI', desc: '应收账款天数指数', neutral: 1.0 },
  gmi: { code: 'GMI', desc: '毛利率恶化指数', neutral: 1.0 },
  aqi: { code: 'AQI', desc: '软资产扩张指数', neutral: 1.0 },
  sgi: { code: 'SGI', desc: '营收增速压力指数', neutral: 1.0 },
  depi: { code: 'DEPI', desc: '折旧放缓指数', neutral: 1.0 },
  sgai: { code: 'SGAI', desc: '销管费用占比指数', neutral: 1.0 },
  lvgi: { code: 'LVGI', desc: '财务杠杆指数', neutral: 1.0 },
  tata: { code: 'TATA', desc: '应计利润 / 总资产', neutral: 0.0 },
};

export function Fig10FraudMScore() {
  // Chart 1: 8-factor excess push bars for Enron benchmark + M-Score gauge (-3.2 to 0.0)
  const barZeroX = 338;
  const maxPush = 1.0;
  const barScale = 230 / maxPush;

  const gaugeL = 48;
  const gaugeR = 676;
  const gMin = -3.2;
  const gMax = 0.0;
  const gx = (m: number) =>
    gaugeL + ((Math.max(gMin, Math.min(gMax, m)) - gMin) / (gMax - gMin)) * (gaugeR - gaugeL);

  const strictX = gx(BENEISH_THRESHOLD_STRICT);
  const manipX = gx(BENEISH_THRESHOLD_MANIPULATION);

  const markers = [
    { label: `中性基准 ${NEUTRAL_CASE.mScore.toFixed(2)}`, val: NEUTRAL_CASE.mScore, yOff: -12, color: 'var(--accent-positive)' },
    { label: `瑞幸盲区 ${LUCKIN_CASE.mScore.toFixed(2)}`, val: LUCKIN_CASE.mScore, yOff: 28, color: 'var(--accent-warning)' },
    { label: `Alpha ${ALPHA_CASE.mScore.toFixed(2)}`, val: ALPHA_CASE.mScore, yOff: 28, color: 'var(--accent-danger)' },
    { label: `安然画像 ${ENRON_CASE.mScore.toFixed(2)}`, val: ENRON_CASE.mScore, yOff: -12, color: 'var(--accent-danger)' },
  ];

  return (
    <FigureStack>
      <FigureCard
        eyebrow="FIG 10-A · BENEISH M-SCORE 8-FACTOR STRUCTURE & THRESHOLD"
        title="Beneish M-Score 八大因子结构与 -1.78 红线阈值对照（含安然特征基准值）"
        caption={`以中性基线（M = ${NEUTRAL_CASE.mScore.toFixed(2)}）为原点，安然特征画像的营收翻倍（SGI 1.95）、应收膨胀（DSRI 1.48）、总应计背离（TATA +0.08，权重最高 +4.679）与软资产激增（AQI 1.62）四项因子合计将其 M-Score 推升至 ${ENRON_CASE.mScore.toFixed(2)}，远超 -1.78 预警线；而瑞幸式同步伪造现金与成本票据则落在安全区边界（${LUCKIN_CASE.mScore.toFixed(2)}，低于 -1.78 操纵红线），揭示单一模型的盲区。`}
        footnote="[外部学界通行排雷模型 — 原论文未落盘精读] M = −4.84 + 0.920·DSRI + 0.528·GMI + 0.404·AQI + 0.892·SGI + 0.115·DEPI − 0.172·SGAI + 4.679·TATA − 0.327·LVGI；安然与瑞幸为教学特征基准值。[MISSING_SOURCES.md]"
      >
        <svg viewBox="0 0 720 376" role="img" aria-label="Beneish M-Score八大因子贡献与-1.78红线阈值对照图">
          {/* Header Row */}
          <text x="20" y="22" fontSize="11.5" fontWeight="700" fill="var(--ink-primary)">
            因子代码与含义
          </text>
          <text x="195" y="22" textAnchor="end" fontSize="11" fontWeight="600" fill="var(--ink-muted)">
            模型系数
          </text>
          <text x="268" y="22" textAnchor="end" fontSize="11" fontWeight="600" fill="var(--ink-muted)">
            安然基准值
          </text>
          <text x={barZeroX} y="22" fontSize="11" fontWeight="700" fill="var(--ink-primary)">
            相对中性基线的风险推力（ΔM）
          </text>
          <line x1="20" y1="30" x2="700" y2="30" stroke="var(--border-strong)" strokeWidth="1" />

          {/* Zero Axis for ΔM */}
          <line
            x1={barZeroX}
            y1="34"
            x2={barZeroX}
            y2="246"
            stroke="var(--chart-axis)"
            strokeWidth="1.4"
          />

          {ENRON_CASE.contributions.map((c, idx) => {
            const meta = FACTOR_META[c.key];
            const y = 48 + idx * 25;
            const excess = c.coefficient * (c.value - meta.neutral);
            const barW = Math.min(Math.abs(excess) * barScale, 250);
            const isRisk = excess > 0.05;
            const barX = excess >= 0 ? barZeroX : barZeroX - barW;
            const barColor = isRisk
              ? 'var(--accent-danger)'
              : excess < 0
                ? 'var(--accent-positive)'
                : 'var(--accent-warning)';

            return (
              <g key={c.key}>
                <text x="20" y={y + 5} fontSize="11.5" fontWeight="700" fill="var(--ink-primary)">
                  {meta.code}
                </text>
                <text x="64" y={y + 5} fontSize="10.8" fill="var(--ink-secondary)">
                  {meta.desc}
                </text>
                <text x="195" y={y + 5} textAnchor="end" fontSize="10.8" fill="var(--ink-muted)">
                  {c.coefficient > 0 ? `+${c.coefficient.toFixed(3)}` : c.coefficient.toFixed(3)}
                </text>
                <text
                  x="268"
                  y={y + 5}
                  textAnchor="end"
                  fontSize="11"
                  fontWeight={c.redFlagTriggered ? 700 : 500}
                  fill={c.redFlagTriggered ? 'var(--accent-danger)' : 'var(--ink-secondary)'}
                >
                  {c.key === 'tata' ? `+${c.value.toFixed(2)}` : c.value.toFixed(2)}
                </text>

                <rect
                  x={barX}
                  y={y - 7}
                  width={Math.max(barW, 3)}
                  height="15"
                  rx="3.5"
                  fill={barColor}
                  opacity={isRisk ? 0.9 : 0.78}
                />
                <text
                  x={excess >= 0 ? barX + barW + 7 : barX - 7}
                  y={y + 4.5}
                  textAnchor={excess >= 0 ? 'start' : 'end'}
                  fontSize="10.5"
                  fontWeight="700"
                  fill={barColor}
                >
                  {excess >= 0 ? `+${excess.toFixed(2)}` : excess.toFixed(2)}
                </text>
              </g>
            );
          })}

          {/* Bottom Gauge Panel */}
          <line x1="20" y1="262" x2="700" y2="262" stroke="var(--border-strong)" strokeWidth="1" strokeDasharray="4 4" />
          <text x="20" y="282" fontSize="11.5" fontWeight="700" fill="var(--ink-primary)">
            M-Score 风险区间标尺（分数越高越接近操纵警戒带）
          </text>

          {/* 3 Colored Risk Bands */}
          <rect
            x={gaugeL}
            y="308"
            width={strictX - gaugeL}
            height="18"
            rx="4"
            fill="var(--accent-positive-soft)"
            stroke="var(--accent-positive-border)"
          />
          <rect
            x={strictX}
            y="308"
            width={manipX - strictX}
            height="18"
            fill="var(--accent-warning-soft)"
            stroke="var(--accent-warning-border)"
          />
          <rect
            x={manipX}
            y="308"
            width={gaugeR - manipX}
            height="18"
            rx="4"
            fill="var(--accent-danger-soft)"
            stroke="var(--accent-danger-border)"
          />

          {/* Threshold Vertical Redlines */}
          <line x1={strictX} y1="298" x2={strictX} y2="334" stroke="var(--accent-warning)" strokeWidth="1.8" strokeDasharray="3 2" />
          <text x={strictX} y="348" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="var(--accent-warning)">
            -2.22 观察线
          </text>
          <line x1={manipX} y1="294" x2={manipX} y2="334" stroke="var(--accent-danger)" strokeWidth="2.4" />
          <text x={manipX} y="348" textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--accent-danger)">
            -1.78 操纵红线
          </text>

          {/* Zone Labels inside bar */}
          <text x={(gaugeL + strictX) / 2} y="320.5" textAnchor="middle" fontSize="10" fontWeight="600" fill="var(--accent-positive)">
            低风险区（&lt; -2.22）
          </text>
          <text x={(manipX + gaugeR) / 2} y="320.5" textAnchor="middle" fontSize="10" fontWeight="700" fill="var(--accent-danger)">
            高盈余操纵风险区（&gt; -1.78）
          </text>

          {/* Case Dots */}
          {markers.map((m) => {
            const mx = gx(m.val);
            const isAbove = m.yOff < 0;
            return (
              <g key={m.label}>
                <circle
                  cx={mx}
                  cy="317"
                  r="4.8"
                  fill="var(--bg-surface)"
                  stroke={m.color}
                  strokeWidth="2.4"
                />
                <text
                  x={mx}
                  y={isAbove ? 300 : 366}
                  textAnchor="middle"
                  fontSize="10.2"
                  fontWeight="700"
                  fill={m.color}
                >
                  {m.label}
                </text>
              </g>
            );
          })}
        </svg>
      </FigureCard>

      <FigureCard
        eyebrow="FIG 10-B · FORM 10-K FOUR-STEP FORENSIC WORKFLOW"
        title="Form 10-K 年报四步法务排雷核验流程图（20 分钟首轮筛查）"
        caption="跳过营销式致股东信，优先锁定高信息密度红旗章节（Item 1B 未决监管问询、Item 9/9A 审计与内控异常），再沿经营叙事、三表附注与估值口径逐层闭环核验。"
        footnote="SEC 官方边界：SEC 至少每三年审查每家上市公司一次，但审查既不代表批准背书，也不保证财报无欺诈；SOX 302/906 要求 CEO 与 CFO 承担个人签字责任。[SEC-10K, p.1-6]"
      >
        <svg viewBox="0 0 720 296" role="img" aria-label="Form 10-K 年报四步法务排雷核验流程图">
          <defs>
            <marker
              id="fs-f10b-arrow"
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

          {[
            {
              step: 'STEP 1 · 3 分钟',
              title: '直奔红旗条款',
              items: ['Item 1B：SEC 未决问询', 'Item 9：突发换审计师', 'Item 9A：内控重大缺陷', 'Item 1A：公司特有风险'],
              accent: 'var(--accent-danger)',
              soft: 'var(--accent-danger-soft)',
              border: 'var(--accent-danger-border)',
            },
            {
              step: 'STEP 2 · 5 分钟',
              title: '核验经营叙事',
              items: ['Item 1：主营商业模式', 'Item 7：MD&A 经营拆解', '查 Non-GAAP 调节表', '排查连年“一次性”费用'],
              accent: 'var(--accent-warning)',
              soft: 'var(--accent-warning-soft)',
              border: 'var(--accent-warning-border)',
            },
            {
              step: 'STEP 3 · 7 分钟',
              title: '三表勾稽与附注',
              items: ['Item 8：CFO vs 净利润', '应收/存货 vs 营收增速', '商誉占比与表外租约', 'Exhibits 31/32 SOX 签字'],
              accent: 'var(--accent-primary)',
              soft: 'var(--accent-primary-soft)',
              border: 'var(--accent-primary-border)',
            },
            {
              step: 'STEP 4 · 5 分钟',
              title: '估值口径复核',
              items: ['FCFF/WACC 求偿对齐', '永续 g ≤ 无风险利率 rf', '校验内生再投资 g/ROC', '中位数与维护性 CapEx'],
              accent: 'var(--accent-positive)',
              soft: 'var(--accent-positive-soft)',
              border: 'var(--accent-positive-border)',
            },
          ].map((st, idx) => {
            const x = 18 + idx * 174;
            const w = 158;
            return (
              <g key={st.step}>
                <rect
                  x={x}
                  y="18"
                  width={w}
                  height="186"
                  rx="10"
                  fill="var(--bg-surface)"
                  stroke={st.border}
                  strokeWidth="1.5"
                />
                <rect x={x} y="18" width={w} height="28" rx="10" fill={st.soft} />
                <rect x={x} y="34" width={w} height="12" fill={st.soft} />
                <text x={x + w / 2} y="36" textAnchor="middle" fontSize="10.5" fontWeight="700" fill={st.accent}>
                  {st.step}
                </text>
                <text x={x + w / 2} y="66" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="var(--ink-primary)">
                  {st.title}
                </text>
                <line x1={x + 14} y1="76" x2={x + w - 14} y2="76" stroke="var(--chart-grid)" />

                {st.items.map((it, li) => (
                  <g key={it}>
                    <circle cx={x + 16} cy={96 + li * 26} r="2.6" fill={st.accent} />
                    <text x={x + 24} y={100 + li * 26} fontSize="10.6" fill="var(--ink-secondary)">
                      {it}
                    </text>
                  </g>
                ))}

                {idx < 3 && (
                  <line
                    x1={x + w + 2}
                    y1="110"
                    x2={x + 172}
                    y2="110"
                    stroke="var(--accent-primary)"
                    strokeWidth="2"
                    markerEnd="url(#fs-f10b-arrow)"
                  />
                )}
              </g>
            );
          })}

          {/* Bottom Boundary Banner */}
          <rect
            x="18"
            y="222"
            width="684"
            height="58"
            rx="10"
            fill="var(--bg-subtle)"
            stroke="var(--border-strong)"
          />
          <text x="34" y="244" fontSize="11.5" fontWeight="700" fill="var(--ink-primary)">
            法务交叉防线：量化筛查（M-Score）+ 现金流现实检验（CFO / FCF）+ 10-K 附注治理红旗
          </text>
          <text x="34" y="266" fontSize="10.8" fill="var(--ink-secondary)">
            单看评级机构会滞后（安然破产前 4 天才降级），单看 M-Score 会漏检闭环伪造现金（瑞幸），三轨联动方能识别系统性造假
          </text>
        </svg>
      </FigureCard>
    </FigureStack>
  );
}
