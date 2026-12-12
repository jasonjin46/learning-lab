import { FigureCard, FigureStack } from '../../../shell/ui/FigureCard';
import {
  computeMissedBestDaysTerminalWealth,
  DEFAULT_L10_DILEMMA,
  evaluateBehavioralIps,
} from '../math/behavioralIps';

export function Fig10BehavioralIps() {
  // Figure 1: Exact 20-year behavioral drag waterfall from missing top rebound days
  const stay0 = computeMissedBestDaysTerminalWealth(100_000, 0, 20);
  const miss5 = computeMissedBestDaysTerminalWealth(100_000, 5, 20);
  const miss10 = computeMissedBestDaysTerminalWealth(100_000, 10, 20);
  const miss20 = computeMissedBestDaysTerminalWealth(100_000, 20, 20);
  const miss30 = computeMissedBestDaysTerminalWealth(100_000, 30, 20);

  const missedBars = [
    { label: '全程持有', sub: '基金净值', wealth: stay0.afterMissing, lossPct: 0, color: 'var(--accent-positive)' },
    { label: '错过 5 天', sub: '−' + miss5.lossPct.toFixed(0) + '%', wealth: miss5.afterMissing, lossPct: miss5.lossPct, color: 'var(--accent-primary)' },
    { label: '错过 10 天', sub: '−' + miss10.lossPct.toFixed(0) + '%', wealth: miss10.afterMissing, lossPct: miss10.lossPct, color: 'var(--accent-warning)' },
    { label: '错过 20 天', sub: '−' + miss20.lossPct.toFixed(0) + '%', wealth: miss20.afterMissing, lossPct: miss20.lossPct, color: 'var(--accent-danger)' },
    { label: '错过 30 天', sub: '−' + miss30.lossPct.toFixed(0) + '%', wealth: miss30.afterMissing, lossPct: miss30.lossPct, color: 'var(--accent-danger)' },
  ];

  // Figure 2: Before vs After 4-pillar Personal IPS resilience score
  const fragileIps = evaluateBehavioralIps(DEFAULT_L10_DILEMMA);
  const disciplinedIps = evaluateBehavioralIps({
    investableAssets: 100_000,
    monthlyExpenses: 5_000,
    emergencyFundDollars: 36_000,
    highInterestDebtDollars: 0,
    targetEquityWeight: 0.5,
    maxTolerableDrawdown: 0.28,
    savingsRate: 0.2,
    missedBestDaysCount: 0,
    enableMechanicalStopLoss: false,
    hasWrittenIpsRules: true,
  });

  const maxBarH = 178;
  const maxVal = stay0.stayInvested * 1.08;

  const pillars = [
    {
      num: '支柱 ①',
      en: 'Goals',
      title: '目标与生活防波堤',
      accent: 'var(--accent-primary)',
      soft: 'var(--accent-primary-soft)',
      border: 'var(--accent-primary-border)',
      lines: ['备足 ≥6 个月应急现金', '清零高息消费/融资债', '储蓄率拉升至 18%–20%+', '人力资本托底长期复利'],
    },
    {
      num: '支柱 ②',
      en: 'Balance',
      title: '仓位匹配回撤承受',
      accent: 'var(--accent-positive)',
      soft: 'var(--accent-positive-soft)',
      border: 'var(--accent-positive-border)',
      lines: ['按最深危机回撤定股债比', '承受 ≤25% 回撤选 50/50', '拒绝牛市高估情绪耐受', '跨股债及抗通胀资产分散'],
    },
    {
      num: '支柱 ③',
      en: 'Cost',
      title: '锁死低成本底座',
      accent: 'var(--accent-warning)',
      soft: 'var(--accent-warning-soft)',
      border: 'var(--accent-warning-border)',
      lines: ['宽基指数费率 6–15 bps', '拒绝高费高换手追热点', '善用延税/免税账户位置', '省下每 1% 皆为确定复利'],
    },
    {
      num: '支柱 ④',
      en: 'Discipline',
      title: '书面规则防毁约',
      accent: 'var(--accent-purple)',
      soft: 'var(--accent-purple-soft)',
      border: 'var(--accent-purple)',
      lines: ['写明年度或 ±5% 再平衡', '禁用宽基机械止损清仓', '退休期引入动态消费护栏', '冷静期签约，恐慌期禁改'],
    },
  ];

  return (
    <FigureStack>
      <FigureCard
        eyebrow="FIG 01 · FUND RETURN VS INVESTOR BEHAVIORAL GAP"
        title="基金净值回报 vs 投资者到手回报：错过最佳反弹日与 2020 恐慌踏空瀑布"
        caption={
          <>
            最强单日反弹高度集中于熊市底部剧烈震荡期。20 年 <span className="mono">$100k</span> 全程持有增至{' '}
            <span className="mono">${Math.round(stay0.stayInvested).toLocaleString('en-US')}</span>
            ，一旦因恐慌或机械止损错失最好的 <strong>10 个交易日</strong>，终值即骤降至{' '}
            <span className="mono">${Math.round(miss10.afterMissing).toLocaleString('en-US')}</span>（蒸发{' '}
            <span className="mono">{miss10.lossPct.toFixed(1)}%</span>）。右侧 2020 年 3–7 月实证显示，低点清仓令 60/40
            投资者在 4 个月内直接落后坚守者 <strong>23 个百分点</strong>（<span className="mono">−2% vs +21%</span>）。
          </>
        }
        footnote="计算引擎：computeMissedBestDaysTerminalWealth(100_000, N, 20)；2020 疫情踏空与 5% vs 20% 储蓄率成功率来自 [Vanguard-Principles, p.29] 与 [Vanguard-VLCM-2025, p.11-14]。"
      >
        <svg
          viewBox="0 0 720 326"
          role="img"
          aria-label="左侧为20年错过最好5至30个交易日导致的复利终值瀑布衰减图，右侧为2020年3至7月恐慌清仓踏空23个百分点与VLCM储蓄率成功率对比"
        >
          {/* LEFT PANEL: Missed Best Days Waterfall */}
          <rect
            x="14"
            y="14"
            width="414"
            height="298"
            rx="10"
            fill="var(--bg-surface)"
            stroke="var(--border-subtle)"
            strokeWidth="1"
          />
          <text x="28" y="36" fontSize="12" fontWeight="700" fill="var(--ink-primary)">
            A. 20 年 $100k 复利终值：错过最佳反弹日的行为损耗
          </text>

          {/* Horizontal baseline & grid */}
          {[0, 200_000, 400_000, 600_000].map((v) => {
            const y = 258 - (v / maxVal) * maxBarH;
            return (
              <g key={v}>
                <line x1="56" y1={y} x2="414" y2={y} stroke="var(--chart-grid)" strokeWidth="1" />
                <text x="51" y={y + 4} textAnchor="end" fontSize="10" fill="var(--ink-muted)">
                  ${v / 1000}k
                </text>
              </g>
            );
          })}
          <line x1="56" y1="258" x2="414" y2="258" stroke="var(--chart-axis)" strokeWidth="1.2" />

          {missedBars.map((b, idx) => {
            const bx = 68 + idx * 69;
            const bh = (b.wealth / maxVal) * maxBarH;
            const by = 258 - bh;
            return (
              <g key={b.label}>
                {/* Lost gap ghost bar above for missed days */}
                {idx > 0 ? (
                  <rect
                    x={bx}
                    y={258 - (stay0.stayInvested / maxVal) * maxBarH}
                    width="46"
                    height={(stay0.stayInvested / maxVal) * maxBarH - bh}
                    rx="4"
                    fill="var(--accent-danger-soft)"
                    stroke="var(--accent-danger-border)"
                    strokeWidth="1"
                    strokeDasharray="3 2"
                  />
                ) : null}
                <rect x={bx} y={by} width="46" height={bh} rx="4" fill={b.color} />
                <text
                  x={bx + 23}
                  y={by - 6}
                  textAnchor="middle"
                  fontSize="10.5"
                  fontWeight="700"
                  fill="var(--ink-primary)"
                >
                  ${Math.round(b.wealth / 1000)}k
                </text>
                <text x={bx + 23} y="276" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="var(--ink-primary)">
                  {b.label}
                </text>
                <text
                  x={bx + 23}
                  y="293"
                  textAnchor="middle"
                  fontSize="10.5"
                  fontWeight="600"
                  fill={idx === 0 ? 'var(--accent-positive)' : 'var(--accent-danger)'}
                >
                  {b.sub}
                </text>
              </g>
            );
          })}

          {/* RIGHT PANEL: 2020 Real Gap + VLCM Savings Dominance */}
          <rect
            x="440"
            y="14"
            width="266"
            height="144"
            rx="10"
            fill="var(--bg-surface)"
            stroke="var(--accent-danger-border)"
            strokeWidth="1.4"
          />
          <text x="454" y="36" fontSize="12" fontWeight="700" fill="var(--accent-danger)">
            B. 2020 年 3–7 月实证：踏空 23 pp
          </text>
          <text x="454" y="55" fontSize="10.5" fill="var(--ink-muted)">
            60/40 组合在疫情熔断后四个月的真实分叉
          </text>

          {/* Stay invested +21% */}
          <text x="454" y="79" fontSize="11" fontWeight="600" fill="var(--ink-primary)">
            留在场内（基金净值）
          </text>
          <text x="692" y="79" textAnchor="end" fontSize="11.5" fontWeight="700" fill="var(--accent-positive)">
            +21%
          </text>
          <rect x="454" y="85" width="238" height="14" rx="4" fill="var(--bg-subtle)" />
          <rect x="488" y="85" width="184" height="14" rx="4" fill="var(--accent-positive)" />

          {/* Panic sell -2% */}
          <text x="454" y="119" fontSize="11" fontWeight="600" fill="var(--ink-primary)">
            谷底清仓换现金（到手）
          </text>
          <text x="692" y="119" textAnchor="end" fontSize="11.5" fontWeight="700" fill="var(--accent-danger)">
            −2%
          </text>
          <rect x="454" y="125" width="238" height="14" rx="4" fill="var(--bg-subtle)" />
          <rect x="468" y="125" width="20" height="14" rx="4" fill="var(--accent-danger)" />
          <line x1="488" y1="81" x2="488" y2="143" stroke="var(--ink-primary)" strokeWidth="1.3" />
          <text x="488" y="154" textAnchor="middle" fontSize="10.5" fill="var(--ink-muted)">
            0%
          </text>

          {/* Bottom-Right Card: VLCM Savings Rate Dominance */}
          <rect
            x="440"
            y="170"
            width="266"
            height="142"
            rx="10"
            fill="var(--bg-surface)"
            stroke="var(--accent-positive-border)"
            strokeWidth="1.4"
          />
          <text x="454" y="192" fontSize="12" fontWeight="700" fill="var(--accent-positive)">
            C. VLCM 储蓄率杠杆（55 岁早退）
          </text>
          <text x="454" y="211" fontSize="10.5" fill="var(--ink-muted)">
            提高可控储蓄率远胜押注热门资产或短期择时
          </text>

          <text x="454" y="236" fontSize="11" fill="var(--ink-secondary)">
            储蓄率 5% → 成功率仅 3%–9%
          </text>
          <rect x="454" y="242" width="238" height="13" rx="4" fill="var(--bg-subtle)" />
          <rect x="454" y="242" width="21" height="13" rx="4" fill="var(--accent-danger)" />

          <text x="454" y="276" fontSize="11" fontWeight="700" fill="var(--ink-primary)">
            储蓄率 20% → 成功率跃升至 91%–94%
          </text>
          <rect x="454" y="282" width="238" height="13" rx="4" fill="var(--bg-subtle)" />
          <rect x="454" y="282" width="222" height="13" rx="4" fill="var(--accent-positive)" />
        </svg>
      </FigureCard>

      <FigureCard
        eyebrow="FIG 02 · PERSONAL IPS FOUR-PILLAR PRE-COMMITMENT ARCHITECTURE"
        title="个人投资政策说明书（IPS）四支柱事前约束架构"
        caption={
          <>
            在市场平静期将四支柱写入个人 IPS 契约，可从源头消除流动性断链与情绪化择时。以本课压力测试引擎校验：未设防脆态组合（仅{' '}
            <span className="mono">{fragileIps.emergencyMonths.toFixed(1)}</span> 个月现金、高息债、95% 偏股、开启止损）韧性仅{' '}
            <span className="mono">{fragileIps.ipsResilienceScore}/100</span>；落实四支柱 IPS 后韧性跃升至{' '}
            <span className="mono">{disciplinedIps.ipsResilienceScore}/100</span>（{disciplinedIps.forcedLiquidationRisk}）。
          </>
        }
        footnote="框架来源：Vanguard 四大核心原则（Goals / Balance / Cost / Discipline）[Vanguard-Principles, p.3-30]；韧性评分由 evaluateBehavioralIps() 计算。"
      >
        <svg
          viewBox="0 0 720 340"
          role="img"
          aria-label="个人投资政策说明书四支柱建筑蓝图，包含Goals目标防波堤、Balance仓位匹配、Cost低成本底座与Discipline书面纪律，以及实施前后韧性评分对比"
        >
          {/* Roof / Header Beam */}
          <rect
            x="16"
            y="14"
            width="688"
            height="42"
            rx="10"
            fill="var(--bg-subtle)"
            stroke="var(--border-strong)"
            strokeWidth="1.5"
          />
          <text x="360" y="33" textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--ink-primary)">
            个人投资政策说明书（Personal IPS）—— 平静期写就的事前约束宪法
          </text>
          <text x="360" y="49" textAnchor="middle" fontSize="10.5" fill="var(--ink-muted)">
            禁止在狂热牛市或暴跌恐慌期临时修改仓位、费率底线与再平衡触发规则
          </text>

          {/* Four Architectural Pillars */}
          {pillars.map((p, idx) => {
            const x = 16 + idx * 174;
            return (
              <g key={p.en}>
                <rect
                  x={x}
                  y="68"
                  width="164"
                  height="194"
                  rx="10"
                  fill="var(--bg-surface)"
                  stroke={p.border}
                  strokeWidth="1.5"
                />
                <rect x={x} y="68" width="164" height="46" rx="10" fill={p.soft} />
                <rect x={x} y="102" width="164" height="12" fill={p.soft} />
                <text x={x + 82} y="86" textAnchor="middle" fontSize="11" fontWeight="700" fill={p.accent}>
                  {p.num} · {p.en}
                </text>
                <text x={x + 82} y="105" textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--ink-primary)">
                  {p.title}
                </text>

                {p.lines.map((ln, lIdx) => (
                  <g key={ln}>
                    <circle cx={x + 15} cy={134 + lIdx * 31} r="2.8" fill={p.accent} />
                    <text x={x + 24} y={138 + lIdx * 31} fontSize="10.5" fill="var(--ink-secondary)">
                      {ln}
                    </text>
                  </g>
                ))}
              </g>
            );
          })}

          {/* Foundation Strip: Before vs After IPS Resilience Score */}
          <rect
            x="16"
            y="274"
            width="688"
            height="54"
            rx="10"
            fill="var(--bg-surface)"
            stroke="var(--border-strong)"
            strokeWidth="1.3"
          />
          {/* Left half: Fragile */}
          <rect x="26" y="284" width="322" height="34" rx="7" fill="var(--accent-danger-soft)" />
          <text x="38" y="305" fontSize="11.5" fontWeight="700" fill="var(--accent-danger)">
            无 IPS 脆态样本：{fragileIps.ipsResilienceScore}/100（{fragileIps.forcedLiquidationRisk}）
          </text>

          {/* Center arrow text */}
          <text x="360" y="306" textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--ink-primary)">
            →
          </text>

          {/* Right half: Disciplined */}
          <rect x="372" y="284" width="322" height="34" rx="7" fill="var(--accent-positive-soft)" />
          <text x="384" y="305" fontSize="11.5" fontWeight="700" fill="var(--accent-positive)">
            落实四支柱 IPS：{disciplinedIps.ipsResilienceScore}/100（{disciplinedIps.forcedLiquidationRisk}）
          </text>
        </svg>
      </FigureCard>
    </FigureStack>
  );
}
