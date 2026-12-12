import { FigureCard, FigureStack } from '../../../shell/ui/FigureCard';
import {
  auditPersonalBalanceSheet,
  MACRO_QUADRANT_PRESETS,
  simulateMacroQuadrantReturns,
  type MacroQuadrantId,
} from '../math/macroQuadrants';

export function Fig10MacroQuadrants() {
  // Figure 1: Exact 1Y real returns across the 4 macro quadrants
  const simMap: Record<MacroQuadrantId, ReturnType<typeof simulateMacroQuadrantReturns>> = {
    Q1: simulateMacroQuadrantReturns('Q1'),
    Q2: simulateMacroQuadrantReturns('Q2'),
    Q3: simulateMacroQuadrantReturns('Q3'),
    Q4: simulateMacroQuadrantReturns('Q4'),
  };

  // Figure 2: Exact personal balance-sheet stress test matching lesson10 case samples
  const fragileAudit = auditPersonalBalanceSheet({
    monthlyExpense: 18000,
    liquidCash: 30000,
    monthlyIncome: 35000,
    monthlyDebtPayment: 13500,
    variableRateDebtRatio: 0.8,
    uninsuredDepositRatio: 0.35,
    jobAssetCorrelation: 0.85,
  });

  const resilientAudit = auditPersonalBalanceSheet({
    monthlyExpense: 12000,
    liquidCash: 96000,
    monthlyIncome: 28000,
    monthlyDebtPayment: 5600,
    variableRateDebtRatio: 0.25,
    uninsuredDepositRatio: 0,
    jobAssetCorrelation: 0.2,
  });

  const quadrantCards: Array<{
    id: MacroQuadrantId;
    x: number;
    y: number;
    border: string;
    soft: string;
    accent: string;
    shortDriver: string;
  }> = [
    {
      id: 'Q3',
      x: 20,
      y: 34,
      border: 'var(--accent-danger-border)',
      soft: 'var(--accent-danger-soft)',
      accent: 'var(--accent-danger)',
      shortDriver: 'SRAS 左移 · 股债双杀',
    },
    {
      id: 'Q2',
      x: 374,
      y: 34,
      border: 'var(--accent-warning-border)',
      soft: 'var(--accent-warning-soft)',
      accent: 'var(--accent-warning)',
      shortDriver: 'AD 右移 · 央行加息',
    },
    {
      id: 'Q4',
      x: 20,
      y: 214,
      border: 'var(--accent-primary-border)',
      soft: 'var(--accent-primary-soft)',
      accent: 'var(--accent-primary)',
      shortDriver: 'AD 左移 · 央行降息',
    },
    {
      id: 'Q1',
      x: 374,
      y: 214,
      border: 'var(--accent-positive-border)',
      soft: 'var(--accent-positive-soft)',
      accent: 'var(--accent-positive)',
      shortDriver: 'SRAS 右移 · 温和复苏',
    },
  ];

  const assetRows: Array<{
    key: 'equity' | 'bond10y' | 'tbill' | 'commodities';
    label: string;
  }> = [
    { key: 'equity', label: '宽基股票' },
    { key: 'bond10y', label: '10Y 国债' },
    { key: 'tbill', label: '短期国库券' },
    { key: 'commodities', label: '大宗商品*' },
  ];

  const formatPct = (v: number) => `${v >= 0 ? '+' : ''}${(v * 100).toFixed(1)}%`;

  return (
    <FigureStack>
      <FigureCard
        eyebrow="FIG 01 · GROWTH × INFLATION MACRO QUADRANTS (AD-AS MAP)"
        title="增长 × 通胀宏观四象限（AD-AS 冲击分叉）与大类资产 1 年真实回报矩阵"
        caption={
          <>
            需求冲击（<span className="mono">AD</span> 移动）使增长与通胀同向变动（Q2 过热 / Q4 衰退），央行目标一致；负向供给冲击（
            <span className="mono">SRAS</span> 左移）触发左上角 <strong>Q3 滞胀</strong>，迫使央行加息抗通胀，导致 10Y 国债（
            <span className="mono">{formatPct(simMap.Q3.returns.bond10y)}</span>）与宽基股票（
            <span className="mono">{formatPct(simMap.Q3.returns.equity)}</span>）同步重挫——传统股债负相关失效。
          </>
        }
        footnote="认识论声明：宏观四象限属 [学派争议/经验法则] 启发式教学地图；现金/短债/10Y 国债/宽基权益由精确费雪折算、久期定价与真实 Gordon DCF 计算，大宗商品* 为线性敏感度示意。"
      >
        <svg
          viewBox="0 0 720 384"
          role="img"
          aria-label="增长与通胀二维四象限矩阵图，展示Q1复苏、Q2过热、Q3滞胀双杀与Q4衰退四象限下股票、长债、短债与商品的真实回报"
        >
          {/* Axis labels on perimeter */}
          <text x="360" y="18" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="var(--accent-danger)">
            ▲ 通胀上行（Δπ &gt; 0）
          </text>
          <text x="360" y="376" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="var(--accent-positive)">
            ▼ 通胀下行（Δπ &lt; 0）
          </text>

          {/* Cross axes */}
          <line x1="360" y1="24" x2="360" y2="360" stroke="var(--chart-axis)" strokeWidth="1.4" strokeDasharray="4 3" />
          <line x1="14" y1="196" x2="706" y2="196" stroke="var(--chart-axis)" strokeWidth="1.4" strokeDasharray="4 3" />

          {/* Left / Right growth labels sitting cleanly on center line */}
          <rect x="20" y="185" width="114" height="22" rx="11" fill="var(--bg-subtle)" stroke="var(--border-strong)" strokeWidth="1" />
          <text x="77" y="200" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="var(--ink-secondary)">
            ◀ 增长下行 (Δg&lt;0)
          </text>
          <rect x="586" y="185" width="114" height="22" rx="11" fill="var(--bg-subtle)" stroke="var(--border-strong)" strokeWidth="1" />
          <text x="643" y="200" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="var(--ink-secondary)">
            增长上行 (Δg&gt;0) ▶
          </text>

          {/* 4 Quadrant Cards */}
          {quadrantCards.map((q) => {
            const sim = simMap[q.id];
            const preset = MACRO_QUADRANT_PRESETS[q.id];
            const cardW = 326;
            const cardH = 144;
            const zeroX = q.x + 178; // center of bar area [q.x+92 .. q.x+264]
            const maxBarHalf = 74; // represents 36%

            return (
              <g key={q.id}>
                <rect
                  x={q.x}
                  y={q.y}
                  width={cardW}
                  height={cardH}
                  rx="10"
                  fill="var(--bg-surface)"
                  stroke={q.border}
                  strokeWidth="1.5"
                />
                <rect x={q.x} y={q.y} width={cardW} height="30" rx="10" fill={q.soft} />
                <rect x={q.x} y={q.y + 18} width={cardW} height="12" fill={q.soft} />
                <text x={q.x + 12} y={q.y + 20} fontSize="12" fontWeight="700" fill={q.accent}>
                  {preset.name}
                </text>
                <text x={q.x + cardW - 12} y={q.y + 20} textAnchor="end" fontSize="10.5" fontWeight="600" fill="var(--ink-secondary)">
                  {q.shortDriver}
                </text>

                {/* Vertical zero axis inside quadrant bar chart */}
                <line
                  x1={zeroX}
                  y1={q.y + 38}
                  x2={zeroX}
                  y2={q.y + 134}
                  stroke="var(--chart-axis)"
                  strokeWidth="1"
                />

                {assetRows.map((row, rIdx) => {
                  const val = sim.returns[row.key];
                  const ry = q.y + 44 + rIdx * 23;
                  const barW = Math.min(maxBarHalf, (Math.abs(val) / 0.36) * maxBarHalf);
                  const bx = val >= 0 ? zeroX : zeroX - barW;
                  const barColor =
                    val >= 0.01
                      ? 'var(--accent-positive)'
                      : val <= -0.02
                        ? 'var(--accent-danger)'
                        : 'var(--ink-muted)';
                  return (
                    <g key={row.key}>
                      <text x={q.x + 12} y={ry + 11} fontSize="11" fill="var(--ink-secondary)">
                        {row.label}
                      </text>
                      <rect
                        x={q.x + 98}
                        y={ry + 2}
                        width={maxBarHalf * 2 + 12}
                        height="12"
                        rx="3"
                        fill="var(--bg-subtle)"
                      />
                      <rect x={bx} y={ry + 2} width={Math.max(2, barW)} height="12" rx="3" fill={barColor} />
                      <text
                        x={q.x + cardW - 10}
                        y={ry + 12}
                        textAnchor="end"
                        fontSize="11"
                        fontWeight="700"
                        fill={barColor}
                      >
                        {formatPct(val)}
                      </text>
                    </g>
                  );
                })}
              </g>
            );
          })}
        </svg>
      </FigureCard>

      <FigureCard
        eyebrow="FIG 02 · THREE-TIER HOUSEHOLD LIQUIDITY & DURATION DEFENSE"
        title="个人资产负债表三层流动性与久期防线（含加息 + 降薪压测对照）"
        caption={
          <>
            左侧将家庭财富按流动性与久期切分为三道防线，分别隔离流动性挤兑、债务期限错配与行业同源风险。右侧对照正文两户家庭在{' '}
            <span className="mono">+300 bps</span> 加息与 <span className="mono">−20%</span> 降薪下的压测结果：高薪脆弱样本极限{' '}
            <span className="mono">DSR</span> 飙升至{' '}
            <span className="mono">{(fragileAudit.metrics.combinedStressedDsr * 100).toFixed(1)}%</span>
            （总评分 <span className="mono">{fragileAudit.score}/100</span>），而稳健抗震样本极限{' '}
            <span className="mono">DSR</span> 仅{' '}
            <span className="mono">{(resilientAudit.metrics.combinedStressedDsr * 100).toFixed(1)}%</span>
            （总评分 <span className="mono">{resilientAudit.score}/100</span>）。
          </>
        }
        footnote="计算引擎：auditPersonalBalanceSheet() 精确压测。实证锚点：美联储 2019 SHED $400 应急调查 [Doc04, p.128]、家庭 DSR [Doc04, p.55] 与 SVB 期限错配复盘 [Doc05, p.32-38]。"
      >
        <svg
          viewBox="0 0 720 342"
          role="img"
          aria-label="左侧为家庭财务三层流动性与久期防线架构图，右侧为高薪脆弱家庭与稳健抗震家庭在加息和降薪压测下的DSR与评分对比"
        >
          {/* Left Side: Three Defense Tiers (x=14..446) */}
          <text x="18" y="24" fontSize="12" fontWeight="700" fill="var(--ink-primary)">
            家庭资产负债表三层防线架构（按久期与流动性分层）
          </text>

          {/* Tier 1: Liquidity Buffer */}
          <rect
            x="14"
            y="36"
            width="430"
            height="88"
            rx="10"
            fill="var(--bg-surface)"
            stroke="var(--accent-positive-border)"
            strokeWidth="1.5"
          />
          <rect x="14" y="36" width="8" height="88" rx="4" fill="var(--accent-positive)" />
          <text x="34" y="57" fontSize="12.5" fontWeight="700" fill="var(--accent-positive)">
            第一层 · 高流动性应急垫（0–6 个月 · 零久期）
          </text>
          <text x="34" y="77" fontSize="11" fill="var(--ink-primary)">
            配置：3–6 个月刚性开支的受保存款 / 短期国库券，分拆超保资金
          </text>
          <text x="34" y="96" fontSize="10.5" fill="var(--ink-secondary)">
            阻断风险：SHED $400 现金断裂（37% 脆弱人群）与 2020.03 流动性黑洞
          </text>
          <text x="34" y="114" fontSize="10.5" fill="var(--ink-muted)">
            核心底线：绝不被迫在市场谷底割肉风险资产换现
          </text>

          {/* Tier 2: Debt & Duration Match */}
          <rect
            x="14"
            y="138"
            width="430"
            height="92"
            rx="10"
            fill="var(--bg-surface)"
            stroke="var(--accent-primary-border)"
            strokeWidth="1.5"
          />
          <rect x="14" y="138" width="8" height="92" rx="4" fill="var(--accent-primary)" />
          <text x="34" y="159" fontSize="12.5" fontWeight="700" fill="var(--accent-primary)">
            第二层 · 债务与期限匹配层（1–5 年 · 中短久期）
          </text>
          <text x="34" y="179" fontSize="11" fill="var(--ink-primary)">
            配置：首付/学费等刚需匹配短久期；负债经 +300 bps &amp; −20% 降薪压测
          </text>
          <text x="34" y="198" fontSize="10.5" fill="var(--ink-secondary)">
            阻断风险：SVB 式短钱长配久期错配、浮息月供击穿（DSR &gt; 40%）
          </text>
          <text x="34" y="216" fontSize="10.5" fill="var(--ink-muted)">
            核心底线：本币收入绝不借外币杠杆，规避 1997 货币错配破产算术
          </text>

          {/* Tier 3: Long-term Compounding & Diversification */}
          <rect
            x="14"
            y="244"
            width="430"
            height="86"
            rx="10"
            fill="var(--bg-surface)"
            stroke="var(--accent-purple)"
            strokeWidth="1.4"
          />
          <rect x="14" y="244" width="8" height="86" rx="4" fill="var(--accent-purple)" />
          <text x="34" y="265" fontSize="12.5" fontWeight="700" fill="var(--accent-purple)">
            第三层 · 长期复利与职业分散层（5 年+ · 跨周期）
          </text>
          <text x="34" y="285" fontSize="11" fill="var(--ink-primary)">
            配置：与自身行业低相关的全球宽基资产，按税后真实回报 r_after 核算
          </text>
          <text x="34" y="304" fontSize="10.5" fill="var(--ink-secondary)">
            阻断风险：重仓雇主或同行业股票引发“裁员 + 股价腰斩”顺周期共振
          </text>
          <text x="34" y="320" fontSize="10.5" fill="var(--ink-muted)">
            核心底线：用时间穿越周期波动，不靠短期宏观择时赌方向
          </text>

          {/* Right Side: Stress Test Comparison Box (x=460..706) */}
          <rect
            x="460"
            y="36"
            width="246"
            height="294"
            rx="12"
            fill="var(--bg-surface)"
            stroke="var(--border-strong)"
            strokeWidth="1.4"
          />
          <text x="474" y="58" fontSize="12" fontWeight="700" fill="var(--ink-primary)">
            压测对照：+300bp 加息 &amp; −20% 降薪
          </text>

          {/* Fragile Household Card */}
          <rect
            x="472"
            y="70"
            width="222"
            height="118"
            rx="8"
            fill="var(--accent-danger-soft)"
            stroke="var(--accent-danger-border)"
            strokeWidth="1.2"
          />
          <text x="484" y="89" fontSize="11.5" fontWeight="700" fill="var(--accent-danger)">
            高薪脆弱样本（评分 {fragileAudit.score}/100）
          </text>
          <text x="484" y="107" fontSize="10.5" fill="var(--ink-secondary)">
            月入 ¥35k · 现金 {fragileAudit.metrics.emergencyMonths.toFixed(1)} 个月 · 浮息 80%
          </text>
          <text x="484" y="126" fontSize="10.5" fill="var(--ink-primary)">
            基准 DSR {(fragileAudit.metrics.currentDsr * 100).toFixed(1)}% → 极限{' '}
            <tspan fontWeight="700" fill="var(--accent-danger)">
              {(fragileAudit.metrics.combinedStressedDsr * 100).toFixed(1)}%
            </tspan>
          </text>
          {/* DSR bar */}
          <rect x="484" y="136" width="198" height="14" rx="4" fill="var(--bg-surface)" />
          <rect
            x="484"
            y="136"
            width={Math.min(198, (fragileAudit.metrics.combinedStressedDsr / 0.7) * 198)}
            height="14"
            rx="4"
            fill="var(--accent-danger)"
          />
          {/* 40% Redline marker */}
          <line
            x1={484 + (0.4 / 0.7) * 198}
            y1="133"
            x2={484 + (0.4 / 0.7) * 198}
            y2="153"
            stroke="var(--ink-primary)"
            strokeWidth="1.5"
          />
          <text x="484" y="168" fontSize="10" fill="var(--accent-danger)">
            大幅击穿 40% 红线 + 同业股票集中 85%
          </text>
          <text x="484" y="181" fontSize="10" fill="var(--ink-muted)">
            冲击下被迫在谷底割肉续命
          </text>

          {/* Resilient Household Card */}
          <rect
            x="472"
            y="198"
            width="222"
            height="118"
            rx="8"
            fill="var(--accent-positive-soft)"
            stroke="var(--accent-positive-border)"
            strokeWidth="1.2"
          />
          <text x="484" y="217" fontSize="11.5" fontWeight="700" fill="var(--accent-positive)">
            稳健抗震样本（评分 {resilientAudit.score}/100）
          </text>
          <text x="484" y="235" fontSize="10.5" fill="var(--ink-secondary)">
            月入 ¥28k · 现金 {resilientAudit.metrics.emergencyMonths.toFixed(1)} 个月 · 浮息 25%
          </text>
          <text x="484" y="254" fontSize="10.5" fill="var(--ink-primary)">
            基准 DSR {(resilientAudit.metrics.currentDsr * 100).toFixed(1)}% → 极限{' '}
            <tspan fontWeight="700" fill="var(--accent-positive)">
              {(resilientAudit.metrics.combinedStressedDsr * 100).toFixed(1)}%
            </tspan>
          </text>
          <rect x="484" y="264" width="198" height="14" rx="4" fill="var(--bg-surface)" />
          <rect
            x="484"
            y="264"
            width={Math.min(198, (resilientAudit.metrics.combinedStressedDsr / 0.7) * 198)}
            height="14"
            rx="4"
            fill="var(--accent-positive)"
          />
          <line
            x1={484 + (0.4 / 0.7) * 198}
            y1="261"
            x2={484 + (0.4 / 0.7) * 198}
            y2="281"
            stroke="var(--ink-primary)"
            strokeWidth="1.5"
          />
          <text x="484" y="296" fontSize="10" fill="var(--accent-positive)">
            远低于 40% 红线 · 行业同源度仅 20%
          </text>
          <text x="484" y="309" fontSize="10" fill="var(--ink-muted)">
            寒冬期现金流从容，保有逆向配置余地
          </text>
        </svg>
      </FigureCard>
    </FigureStack>
  );
}
