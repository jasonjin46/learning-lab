import { FigureCard, FigureStack } from '../../../shell/ui/FigureCard';
import { simulateRebalancing } from '../math/rebalancing';

export function Fig06Rebalancing() {
  // Figure 1: 20-year equity weight drift (2002-2022 stylized cycle & pure long bull)
  const histBandCf = simulateRebalancing({
    targetEquityWeight: 0.6,
    policy: 'band-5',
    regime: 'historical-2002-2022',
    annualCashFlow: 4_000,
    useCashFlowRebalancing: true,
    sellFrictionRate: 0.012,
  });

  const bullDrift = simulateRebalancing({
    targetEquityWeight: 0.6,
    policy: 'never',
    regime: 'trending-bull',
    annualCashFlow: 4_000,
    useCashFlowRebalancing: false,
    sellFrictionRate: 0.012,
  });

  // Figure 2: Policy comparison on identical 20-year cycle (never, quarterly, annual, ±5% sell, ±5% + cash-flow)
  const policies = [
    {
      label: '不平衡（放任）',
      res: simulateRebalancing({
        targetEquityWeight: 0.6,
        policy: 'never',
        regime: 'historical-2002-2022',
        annualCashFlow: 4_000,
        useCashFlowRebalancing: false,
        sellFrictionRate: 0.012,
      }),
      color: 'var(--accent-danger)',
    },
    {
      label: '季度机械再平衡',
      res: simulateRebalancing({
        targetEquityWeight: 0.6,
        policy: 'quarterly',
        regime: 'historical-2002-2022',
        annualCashFlow: 4_000,
        useCashFlowRebalancing: false,
        sellFrictionRate: 0.012,
      }),
      color: 'var(--accent-warning)',
    },
    {
      label: '年度定期再平衡',
      res: simulateRebalancing({
        targetEquityWeight: 0.6,
        policy: 'annual',
        regime: 'historical-2002-2022',
        annualCashFlow: 4_000,
        useCashFlowRebalancing: false,
        sellFrictionRate: 0.012,
      }),
      color: 'var(--accent-primary)',
    },
    {
      label: '±5% 阈值（纯卖出）',
      res: simulateRebalancing({
        targetEquityWeight: 0.6,
        policy: 'band-5',
        regime: 'historical-2002-2022',
        annualCashFlow: 4_000,
        useCashFlowRebalancing: false,
        sellFrictionRate: 0.012,
      }),
      color: 'var(--accent-purple)',
    },
    {
      label: '±5% + 现金流补低配',
      res: histBandCf,
      color: 'var(--accent-positive)',
    },
  ];

  // Figure 1 geometry
  const pL = 58;
  const pR = 682;
  const pT = 36;
  const pB = 248;
  const pW = pR - pL;
  const pH = pB - pT;

  const px = (yr: number) => pL + (yr / 20) * pW;
  const py = (wtPct: number) => pB - ((wtPct - 45) / (90 - 45)) * pH;

  const histDriftLine = histBandCf.points
    .map((pt) => `${px(pt.year).toFixed(1)},${py(pt.driftingEquityWeight * 100).toFixed(1)}`)
    .join(' ');
  const bullDriftLine = bullDrift.points
    .map((pt) => `${px(pt.year).toFixed(1)},${py(pt.driftingEquityWeight * 100).toFixed(1)}`)
    .join(' ');
  const bandCfLine = histBandCf.points
    .map((pt) => `${px(pt.year).toFixed(1)},${py(pt.equityWeight * 100).toFixed(1)}`)
    .join(' ');

  const preCrisisPt = histBandCf.points[4]; // Year 4 (~2006)
  const finalHistPt = histBandCf.points[20];
  const finalBullPt = bullDrift.points[20];

  const maxTurnover = Math.max(...policies.map((p) => p.res.totalTurnoverPct), 60);
  const maxDrift = Math.max(...policies.map((p) => p.res.maxEquityDriftFromTargetPct), 25);

  return (
    <FigureStack>
      <FigureCard
        eyebrow="FIG 01 · 20-YEAR EQUITY WEIGHT DRIFT (60/40 PORTFOLIOS)"
        title="长期牛市中 60/40 不再平衡的股票权重漂移曲线（漂向 76%–80%+）"
        caption={
          <>
            从 <span className="mono">60/40</span> 起步放任不管：在 2002–2022 周期中，股票占比在第 4 年（危机前夜）即漂升至{' '}
            <span className="mono">{(preCrisisPt.driftingEquityWeight * 100).toFixed(1)}%</span>
            ，放大危机回撤至 <span className="mono">−{histBandCf.driftingMaxDrawdownPct.toFixed(1)}%</span>，第 20
            年漂移至 <span className="mono">{(finalHistPt.driftingEquityWeight * 100).toFixed(1)}%</span>（纯单边长牛更漂至{' '}
            <span className="mono">{(finalBullPt.driftingEquityWeight * 100).toFixed(1)}%</span>）。采用{' '}
            <span className="mono">±5%</span> 阈值叠加新增现金流补低配，则始终把仓位锁在{' '}
            <span className="mono">55%–65%</span> 风险带内，将最大回撤压低至{' '}
            <span className="mono">−{histBandCf.maxDrawdownPct.toFixed(1)}%</span>。
          </>
        }
        footnote="计算引擎：simulateRebalancing() 80 季度递推；历史对照：Vanguard 追踪 2002–2022 放任 60/40 于 2006 漂至 71/29（2008 回撤 −30%）、2022 漂至 76/24 [Vanguard-Principles, p.26-27]。"
      >
        <svg
          viewBox="0 0 720 326"
          role="img"
          aria-label="20年间60/40组合不再平衡的股票权重上漂曲线与±5%阈值再平衡控制带对比图"
        >
          {/* Plot background */}
          <rect
            x={pL}
            y={pT}
            width={pW}
            height={pH}
            fill="var(--bg-surface)"
            stroke="var(--border-subtle)"
            strokeWidth="1"
          />

          {/* Shaded ±5% tolerance band (55% to 65%) */}
          <rect
            x={pL}
            y={py(65)}
            width={pW}
            height={py(55) - py(65)}
            fill="var(--accent-positive-soft)"
            opacity="0.85"
          />
          <line x1={pL} y1={py(65)} x2={pR} y2={py(65)} stroke="var(--accent-positive-border)" strokeWidth="1" strokeDasharray="4 3" />
          <line x1={pL} y1={py(55)} x2={pR} y2={py(55)} stroke="var(--accent-positive-border)" strokeWidth="1" strokeDasharray="4 3" />

          {/* Grid & Y ticks */}
          {[50, 60, 70, 80, 90].map((v) => (
            <g key={v}>
              <line
                x1={pL}
                y1={py(v)}
                x2={pR}
                y2={py(v)}
                stroke={v === 60 ? 'var(--accent-positive)' : 'var(--chart-grid)'}
                strokeWidth={v === 60 ? '1.4' : '1'}
                strokeDasharray={v === 60 ? '5 3' : undefined}
              />
              <text
                x={pL - 8}
                y={py(v) + 4}
                textAnchor="end"
                fontSize="11"
                fontWeight={v === 60 ? '700' : '400'}
                fill={v === 60 ? 'var(--accent-positive)' : 'var(--ink-muted)'}
              >
                {v}%
              </text>
            </g>
          ))}

          {/* X grid & ticks */}
          {[0, 4, 6, 10, 15, 20].map((yr) => (
            <g key={yr}>
              <line x1={px(yr)} y1={pT} x2={px(yr)} y2={pB} stroke="var(--chart-grid)" strokeWidth="1" />
              <text
                x={px(yr)}
                y={pB + 17}
                textAnchor="middle"
                fontSize="11"
                fontWeight={yr === 6 ? '700' : '400'}
                fill={yr === 6 ? 'var(--accent-danger)' : 'var(--ink-muted)'}
              >
                {yr === 0 ? '起点' : yr === 6 ? '第6年(危机)' : `第${yr}年`}
              </text>
            </g>
          ))}
          <line x1={pL} y1={pB} x2={pR} y2={pB} stroke="var(--chart-axis)" strokeWidth="1.3" />

          {/* Crisis shaded strip (Year 5-6) */}
          <rect
            x={px(5)}
            y={pT}
            width={px(6) - px(5)}
            height={pH}
            fill="var(--accent-danger-soft)"
            opacity="0.55"
          />

          {/* Polylines */}
          <polyline
            fill="none"
            stroke="var(--accent-warning)"
            strokeWidth="2.2"
            strokeDasharray="6 4"
            points={bullDriftLine}
          />
          <polyline fill="none" stroke="var(--accent-danger)" strokeWidth="2.8" points={histDriftLine} />
          <polyline fill="none" stroke="var(--accent-positive)" strokeWidth="2.8" points={bandCfLine} />

          {/* Annotations */}
          <circle
            cx={px(4)}
            cy={py(preCrisisPt.driftingEquityWeight * 100)}
            r="4.5"
            fill="var(--accent-danger)"
            stroke="var(--bg-surface)"
            strokeWidth="1.6"
          />
          <text
            x={px(4)}
            y={py(preCrisisPt.driftingEquityWeight * 100) - 10}
            textAnchor="middle"
            fontSize="11"
            fontWeight="700"
            fill="var(--accent-danger)"
          >
            危机前漂至 {(preCrisisPt.driftingEquityWeight * 100).toFixed(0)}%
          </text>

          <circle
            cx={px(20)}
            cy={py(finalBullPt.driftingEquityWeight * 100)}
            r="4.5"
            fill="var(--accent-warning)"
            stroke="var(--bg-surface)"
            strokeWidth="1.6"
          />
          <text
            x={px(20) - 8}
            y={py(finalBullPt.driftingEquityWeight * 100) + 15}
            textAnchor="end"
            fontSize="11"
            fontWeight="700"
            fill="var(--accent-warning)"
          >
            单边长牛漂至 {(finalBullPt.driftingEquityWeight * 100).toFixed(1)}%
          </text>

          <circle
            cx={px(20)}
            cy={py(finalHistPt.driftingEquityWeight * 100)}
            r="4.5"
            fill="var(--accent-danger)"
            stroke="var(--bg-surface)"
            strokeWidth="1.6"
          />
          <text
            x={px(20) - 8}
            y={py(finalHistPt.driftingEquityWeight * 100) + 15}
            textAnchor="end"
            fontSize="11"
            fontWeight="700"
            fill="var(--accent-danger)"
          >
            2002–22 周期终值 {(finalHistPt.driftingEquityWeight * 100).toFixed(1)}%
          </text>

          <text x={px(15)} y={py(58)} textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--accent-positive)">
            ±5% 再平衡带（55%–65%）锁定风险
          </text>

          {/* Bottom Legend */}
          <line x1="36" y1="298" x2="62" y2="298" stroke="var(--accent-danger)" strokeWidth="2.8" />
          <text x="68" y="302" fontSize="11" fill="var(--ink-secondary)">
            2002–22 周期不平衡漂移
          </text>
          <line x1="230" y1="298" x2="256" y2="298" stroke="var(--accent-warning)" strokeWidth="2.2" strokeDasharray="6 4" />
          <text x="262" y="302" fontSize="11" fill="var(--ink-secondary)">
            单边长牛不平衡漂移
          </text>
          <line x1="418" y1="298" x2="444" y2="298" stroke="var(--accent-positive)" strokeWidth="2.8" />
          <text x="450" y="302" fontSize="11" fill="var(--ink-secondary)">
            ±5% 阈值 + 现金流补低配
          </text>
        </svg>
      </FigureCard>

      <FigureCard
        eyebrow="FIG 02 · CALENDAR VS ±5% BAND TURNOVER & RISK CONTROL"
        title="定期再平衡 vs ±5% 阈值带宽：风险偏离控制与换手税费对比"
        caption={
          <>
            五种纪律在 20 年同一行情下的量化对照：季度、年度与 <span className="mono">±5%</span>{' '}
            阈值在压缩最大回撤（均比放任漂移少跌约 <span className="mono">3–4 个百分点</span>
            ）方面几乎等价，但季度机械买卖产生了高达{' '}
            <span className="mono">{policies[1].res.totalTurnoverPct.toFixed(0)}%</span> 的换手率；而{' '}
            <strong>±5% 阈值 + 新增现金流优先补低配</strong> 将 20 年总换手压低至{' '}
            <span className="mono">{policies[4].res.totalTurnoverPct.toFixed(1)}%</span>，交易税耗仅{' '}
            <span className="mono">${Math.round(policies[4].res.totalTaxAndTradeCostDollars).toLocaleString('en-US')}</span>。
          </>
        }
        footnote="计算参数：初始 $100k (60/40)、年新增储蓄 $4k、卖出交易+资本利得综合摩擦 1.2%，由 simulateRebalancing() 精确计算。[Vanguard-Principles, p.26-28]。"
      >
        <svg
          viewBox="0 0 720 312"
          role="img"
          aria-label="左侧比较五种再平衡策略的最大股票权重偏离与危机最大回撤，右侧比较20年累计换手率与摩擦成本"
        >
          {/* LEFT PANEL: Risk Drift & Max Drawdown */}
          <rect
            x="14"
            y="14"
            width="340"
            height="284"
            rx="10"
            fill="var(--bg-surface)"
            stroke="var(--border-subtle)"
            strokeWidth="1"
          />
          <text x="28" y="36" fontSize="12" fontWeight="700" fill="var(--ink-primary)">
            A. 最大权重偏离 (pp) 与危机最大回撤
          </text>
          <text x="28" y="53" fontSize="10.5" fill="var(--ink-muted)">
            条形越短代表风险敞口越紧贴 60/40 预设目标
          </text>

          {policies.map((p, idx) => {
            const y = 70 + idx * 44;
            const driftW = Math.max(8, (p.res.maxEquityDriftFromTargetPct / (maxDrift * 1.15)) * 185);
            return (
              <g key={p.label}>
                <text x="28" y={y + 12} fontSize="11" fontWeight="700" fill="var(--ink-primary)">
                  {p.label}
                </text>
                <text x="342" y={y + 12} textAnchor="end" fontSize="10.5" fill="var(--ink-secondary)">
                  最大回撤 <tspan fontWeight="700" fill={idx === 0 ? 'var(--accent-danger)' : 'var(--ink-primary)'}>−{p.res.maxDrawdownPct.toFixed(1)}%</tspan>
                </text>
                <rect x="28" y={y + 19} width="220" height="13" rx="4" fill="var(--bg-subtle)" />
                <rect x="28" y={y + 19} width={driftW} height="13" rx="4" fill={p.color} />
                <text x={28 + driftW + 7} y={y + 29} fontSize="10.5" fontWeight="700" fill={p.color}>
                  ±{p.res.maxEquityDriftFromTargetPct.toFixed(1)} pp
                </text>
              </g>
            );
          })}

          {/* RIGHT PANEL: Turnover & Tax/Trade Friction */}
          <rect
            x="366"
            y="14"
            width="340"
            height="284"
            rx="10"
            fill="var(--bg-surface)"
            stroke="var(--border-subtle)"
            strokeWidth="1"
          />
          <text x="380" y="36" fontSize="12" fontWeight="700" fill="var(--ink-primary)">
            B. 20 年累计换手率 (%) 与税费摩擦
          </text>
          <text x="380" y="53" fontSize="10.5" fill="var(--ink-muted)">
            季频调仓未带来额外风控收益，却显著放大换手成本
          </text>

          {policies.map((p, idx) => {
            const y = 70 + idx * 44;
            const turnW = Math.max(4, (p.res.totalTurnoverPct / (maxTurnover * 1.15)) * 185);
            return (
              <g key={p.label}>
                <text x="380" y={y + 12} fontSize="11" fontWeight="700" fill="var(--ink-primary)">
                  {p.label}
                </text>
                <text x="694" y={y + 12} textAnchor="end" fontSize="10.5" fill="var(--ink-secondary)">
                  调仓 {p.res.rebalanceEventsCount} 次 · 摩擦{' '}
                  <tspan fontWeight="700" fill={p.color}>
                    ${Math.round(p.res.totalTaxAndTradeCostDollars).toLocaleString('en-US')}
                  </tspan>
                </text>
                <rect x="380" y={y + 19} width="220" height="13" rx="4" fill="var(--bg-subtle)" />
                <rect x="380" y={y + 19} width={turnW} height="13" rx="4" fill={p.color} />
                <text x={380 + turnW + 7} y={y + 29} fontSize="10.5" fontWeight="700" fill={p.color}>
                  {p.res.totalTurnoverPct.toFixed(1)}%
                </text>
              </g>
            );
          })}
        </svg>
      </FigureCard>
    </FigureStack>
  );
}
