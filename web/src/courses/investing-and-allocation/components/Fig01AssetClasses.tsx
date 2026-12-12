import { FigureCard, FigureStack } from '../../../shell/ui/FigureCard';
import {
  ASSET_CLASSES,
  analyzePortfolioBlend,
  computeRealReturn,
  computeSavingsVsCompoundingSplit,
} from '../math/assetClasses';

export function Fig01AssetClasses() {
  const inflation = 0.03;
  const bal6040 = analyzePortfolioBlend({
    weights: { equities: 60, treasuries: 40 },
    inflationRate: inflation,
    horizonYears: 30,
  });

  // Figure 1 rows: grounded in DMS 1901-2022 & ASSET_CLASSES math module
  const assetRows = [
    {
      name: '全球股票',
      sub: '名义 8.1%',
      realRetPct: computeRealReturn(ASSET_CLASSES.equities.nominalReturn, inflation) * 100,
      maxDdPct: ASSET_CLASSES.equities.historicalMaxDrawdown * 100,
      barColor: 'var(--accent-primary)',
    },
    {
      name: '60/40 平衡组合',
      sub: '名义 6.7% (DMS 7.1%)',
      realRetPct: bal6040.realReturn * 100,
      maxDdPct: bal6040.stressedMaxDrawdown * 100,
      barColor: 'var(--accent-positive)',
    },
    {
      name: '黄金',
      sub: '名义 4.8% · 抗通胀',
      realRetPct: computeRealReturn(ASSET_CLASSES.gold.nominalReturn, inflation) * 100,
      maxDdPct: ASSET_CLASSES.gold.historicalMaxDrawdown * 100,
      barColor: 'var(--accent-warning)',
    },
    {
      name: '中长期国债',
      sub: '名义 4.7%',
      realRetPct: computeRealReturn(ASSET_CLASSES.treasuries.nominalReturn, inflation) * 100,
      maxDdPct: ASSET_CLASSES.treasuries.historicalMaxDrawdown * 100,
      barColor: 'var(--accent-purple)',
    },
    {
      name: '现金 / 短期国库券',
      sub: '名义 3.2%',
      realRetPct: computeRealReturn(ASSET_CLASSES.cash.nominalReturn, inflation) * 100,
      maxDdPct: ASSET_CLASSES.cash.historicalMaxDrawdown * 100,
      barColor: 'var(--ink-muted)',
    },
  ];

  // Figure 2: Rolling annualized real return convergence funnel (1Y to 20Y) for Global Equities
  // Geometric real return ~4.95%, annual log volatility = 17.5% (matches DMS 1Y 5th-pct ~-21.8%)
  const muLn = Math.log(1 + computeRealReturn(ASSET_CLASSES.equities.nominalReturn, inflation));
  const sigma = ASSET_CLASSES.equities.volatility;
  const z90 = 1.64485; // 5th to 95th percentile (90% band)
  const z50 = 0.67449; // 25th to 75th percentile (50% IQR band)

  const bandAtT = (t: number) => {
    const se = sigma / Math.sqrt(t);
    return {
      t,
      p95: (Math.exp(muLn + z90 * se) - 1) * 100,
      p75: (Math.exp(muLn + z50 * se) - 1) * 100,
      med: (Math.exp(muLn) - 1) * 100,
      p25: (Math.exp(muLn - z50 * se) - 1) * 100,
      p05: (Math.exp(muLn - z90 * se) - 1) * 100,
    };
  };

  const horizons = Array.from({ length: 20 }, (_, i) => bandAtT(i + 1));
  const h1 = horizons[0];
  const h5 = horizons[4];
  const h20 = horizons[19];

  const fL = 62;
  const fR = 682;
  const fT = 36;
  const fB = 228;
  const fW = fR - fL;
  const fH = fB - fT;
  const fx = (t: number) => fL + ((t - 1) / 19) * fW;
  const fy = (pct: number) => fB - ((pct - -26) / (44 - -26)) * fH;

  const upper95 = horizons.map((h) => `${fx(h.t).toFixed(1)},${fy(h.p95).toFixed(1)}`);
  const lower05 = [...horizons].reverse().map((h) => `${fx(h.t).toFixed(1)},${fy(h.p05).toFixed(1)}`);
  const poly90 = [...upper95, ...lower05].join(' ');

  const upper75 = horizons.map((h) => `${fx(h.t).toFixed(1)},${fy(h.p75).toFixed(1)}`);
  const lower25 = [...horizons].reverse().map((h) => `${fx(h.t).toFixed(1)},${fy(h.p25).toFixed(1)}`);
  const poly50 = [...upper75, ...lower25].join(' ');

  const split2 = computeSavingsVsCompoundingSplit(0.04, 2);
  const split10 = computeSavingsVsCompoundingSplit(0.04, 10);
  const split30 = computeSavingsVsCompoundingSplit(0.04, 30);

  return (
    <FigureStack>
      <FigureCard
        eyebrow="FIG 01 · LONG-RUN REAL RETURN VS EXTREME DRAWDOWN"
        title="百年大类资产长期实际回报（扣 3% 通胀）与历史极端最大回撤对比"
        caption={
          <>
            以精确费雪方程扣除 <span className="mono">3.0%</span> 通胀后，全球股票长期实际年化回报最高（
            <span className="mono">+{assetRows[0].realRetPct.toFixed(2)}%</span>），但须承受{' '}
            <span className="mono">−52%</span> 的危机极端腰斩；现金账面几乎零回撤，真实购买力增速却接近于零（
            <span className="mono">+{assetRows[4].realRetPct.toFixed(2)}%</span>）；60/40
            平衡组合在保留约七成股票实际复利的同时，将压力回撤压缩至约{' '}
            <span className="mono">−{assetRows[1].maxDdPct.toFixed(1)}%</span>。
          </>
        }
        footnote="基准来源：DMS 1901–2022 全球 23 国（股票 8.1%、60/40 7.1%、债券 4.7%）[Vanguard-Principles, p.14-15]；AQR 1926–2010 美股 10.8%（σ 18.9%）vs 国债 5.2%（σ 3.4%）vs 短债 3.6% [AQR-2012, p.2-4]。"
      >
        <svg
          viewBox="0 0 720 318"
          role="img"
          aria-label="五大核心资产扣除3%通胀后的实际年化回报率与历史极端最大回撤双栏横向柱状对比图"
        >
          {/* Column headers */}
          <text x="18" y="24" fontSize="12" fontWeight="700" fill="var(--ink-primary)">
            核心资产类别
          </text>
          <text x="172" y="24" fontSize="12" fontWeight="700" fill="var(--accent-positive)">
            长期实际年化回报（费雪扣 3% 通胀）
          </text>
          <text x="466" y="24" fontSize="12" fontWeight="700" fill="var(--accent-danger)">
            历史极端最大回撤（危机下行痛感）
          </text>
          <line x1="16" y1="34" x2="704" y2="34" stroke="var(--border-strong)" strokeWidth="1.2" />

          {/* Grid guidelines */}
          {[0, 2, 4, 6].map((r) => {
            const x = 172 + (r / 6.2) * 232;
            return (
              <g key={r}>
                <line x1={x} y1="42" x2={x} y2="282" stroke="var(--chart-grid)" strokeWidth="1" />
                <text x={x} y="300" textAnchor="middle" fontSize="11" fill="var(--ink-muted)">
                  +{r}%
                </text>
              </g>
            );
          })}
          {[0, 20, 40, 60].map((dd) => {
            const x = 466 + (dd / 64) * 218;
            return (
              <g key={dd}>
                <line x1={x} y1="42" x2={x} y2="282" stroke="var(--chart-grid)" strokeWidth="1" />
                <text x={x} y="300" textAnchor="middle" fontSize="11" fill="var(--ink-muted)">
                  −{dd}%
                </text>
              </g>
            );
          })}

          {/* Asset Rows */}
          {assetRows.map((row, idx) => {
            const y = 52 + idx * 47;
            const retW = Math.max(4, (row.realRetPct / 6.2) * 232);
            const ddW = Math.max(4, (row.maxDdPct / 64) * 218);
            return (
              <g key={row.name}>
                {idx % 2 === 0 ? (
                  <rect x="14" y={y - 6} width="692" height="42" rx="6" fill="var(--bg-subtle)" opacity="0.55" />
                ) : null}
                <text x="22" y={y + 12} fontSize="12" fontWeight="700" fill="var(--ink-primary)">
                  {row.name}
                </text>
                <text x="22" y={y + 28} fontSize="10.5" fill="var(--ink-muted)">
                  {row.sub}
                </text>

                {/* Real return bar */}
                <rect x="172" y={y + 4} width={retW} height="22" rx="4" fill={row.barColor} />
                <text
                  x={172 + retW + 7}
                  y={y + 19}
                  fontSize="11.5"
                  fontWeight="700"
                  fill="var(--ink-primary)"
                >
                  +{row.realRetPct.toFixed(2)}%
                </text>

                {/* Max drawdown bar */}
                <rect x="466" y={y + 4} width={ddW} height="22" rx="4" fill="var(--accent-danger)" opacity="0.82" />
                <text
                  x={466 + ddW + 7}
                  y={y + 19}
                  fontSize="11.5"
                  fontWeight="700"
                  fill="var(--accent-danger)"
                >
                  −{row.maxDdPct.toFixed(0)}%
                </text>
              </g>
            );
          })}
        </svg>
      </FigureCard>

      <FigureCard
        eyebrow="FIG 02 · HORIZON CONVERGENCE FUNNEL (1Y / 5Y / 20Y) & SAVINGS SPLIT"
        title="持有期限 1 年 / 5 年 / 20 年滚动年化实际回报收敛漏斗与储蓄复利占比"
        caption={
          <>
            以全球股票长期参数（几何实际回报 <span className="mono">+4.95%</span>、波动率{' '}
            <span className="mono">17.5%</span>）推算：1 年期 90% 置信区间宽达{' '}
            <span className="mono">
              {h1.p05.toFixed(1)}% 至 +{h1.p95.toFixed(1)}%
            </span>
            （吻合 DMS 第 5 百分位 <span className="mono">−21.8%</span>）；拉长至 5 年收窄为{' '}
            <span className="mono">
              {h5.p05.toFixed(1)}% 至 +{h5.p95.toFixed(1)}%
            </span>
            ；持有 20 年则大幅收敛至{' '}
            <span className="mono">
              {h20.p05.toFixed(1)}% 至 +{h20.p95.toFixed(1)}%
            </span>
            。下方对照表明：2 年短期目标 <span className="mono">{Math.round(split2.savingsShare * 100)}%</span>{' '}
            靠储蓄，唯有 10–30 年长期资金方能依托时间驯服波动并兑现复利。
          </>
        }
        footnote="计算公式：对数正态年化收敛区间 exp(μ_ln ± z·σ/√T) − 1 与 computeSavingsVsCompoundingSplit(4%, T)。来源：[Vanguard-Principles, p.5, p.14]。"
      >
        <svg
          viewBox="0 0 720 338"
          role="img"
          aria-label="全球股票1年至20年滚动年化实际回报90%与50%区间收敛漏斗图，以及2年、10年、30年储蓄与复利贡献占比条"
        >
          {/* Plot background */}
          <rect
            x={fL}
            y={fT}
            width={fW}
            height={fH}
            fill="var(--bg-surface)"
            stroke="var(--border-subtle)"
            strokeWidth="1"
          />

          {/* Y Grid */}
          {[-20, -10, 0, 10, 20, 30, 40].map((v) => (
            <g key={v}>
              <line
                x1={fL}
                y1={fy(v)}
                x2={fR}
                y2={fy(v)}
                stroke={v === 0 ? 'var(--accent-danger)' : 'var(--chart-grid)'}
                strokeWidth={v === 0 ? '1.4' : '1'}
                strokeDasharray={v === 0 ? '5 3' : undefined}
              />
              <text
                x={fL - 8}
                y={fy(v) + 4}
                textAnchor="end"
                fontSize="11"
                fontWeight={v === 0 ? '700' : '400'}
                fill={v === 0 ? 'var(--accent-danger)' : 'var(--ink-muted)'}
              >
                {v > 0 ? `+${v}%` : `${v}%`}
              </text>
            </g>
          ))}

          {/* Funnel Bands */}
          <polygon points={poly90} fill="var(--accent-primary-soft)" stroke="var(--accent-primary-border)" strokeWidth="1.2" />
          <polygon points={poly50} fill="var(--accent-positive-soft)" stroke="var(--accent-positive-border)" strokeWidth="1.2" />

          {/* Median geometric line */}
          <line
            x1={fx(1)}
            y1={fy(h1.med)}
            x2={fx(20)}
            y2={fy(h20.med)}
            stroke="var(--accent-positive)"
            strokeWidth="2.4"
          />

          {/* Key vertical horizon highlights: 1Y, 5Y, 20Y */}
          {[h1, h5, h20].map((h) => (
            <g key={h.t}>
              <line
                x1={fx(h.t)}
                y1={fy(h.p95)}
                x2={fx(h.t)}
                y2={fy(h.p05)}
                stroke="var(--accent-primary)"
                strokeWidth="2.4"
              />
              <circle cx={fx(h.t)} cy={fy(h.p95)} r="4" fill="var(--accent-primary)" />
              <circle cx={fx(h.t)} cy={fy(h.p05)} r="4" fill="var(--accent-danger)" />
            </g>
          ))}

          {/* Direct Range Callouts */}
          <text x={fx(1) + 8} y={fy(h1.p95) + 4} fontSize="11" fontWeight="700" fill="var(--accent-primary)">
            1Y 95分位 +{h1.p95.toFixed(0)}%
          </text>
          <text x={fx(1) + 8} y={fy(h1.p05) + 4} fontSize="11" fontWeight="700" fill="var(--accent-danger)">
            1Y 5分位 {h1.p05.toFixed(1)}%
          </text>

          <text x={fx(5) + 8} y={fy(h5.p95) - 4} fontSize="11" fontWeight="700" fill="var(--accent-primary)">
            5Y: {h5.p05.toFixed(1)}% ~ +{h5.p95.toFixed(1)}%
          </text>
          <text x={fx(20) - 8} y={fy(h20.p95) - 8} textAnchor="end" fontSize="11" fontWeight="700" fill="var(--accent-primary)">
            20Y 90%区间：{h20.p05.toFixed(1)}% ~ +{h20.p95.toFixed(1)}%
          </text>
          <text x={fx(20) - 8} y={fy(h20.med) + 14} textAnchor="end" fontSize="11" fontWeight="700" fill="var(--accent-positive)">
            长期中枢 +{h20.med.toFixed(2)}%/年
          </text>

          {/* X Axis Ticks */}
          <line x1={fL} y1={fB} x2={fR} y2={fB} stroke="var(--chart-axis)" strokeWidth="1.3" />
          {[1, 5, 10, 15, 20].map((t) => (
            <text
              key={t}
              x={fx(t)}
              y={fB + 17}
              textAnchor="middle"
              fontSize="11"
              fontWeight={t === 1 || t === 5 || t === 20 ? '700' : '400'}
              fill="var(--ink-secondary)"
            >
              {t} 年
            </text>
          ))}

          {/* Legend top-right */}
          <rect x="448" y="44" width="224" height="44" rx="7" fill="var(--bg-subtle)" stroke="var(--border-subtle)" strokeWidth="1" />
          <rect x="460" y="54" width="14" height="10" rx="2" fill="var(--accent-primary-soft)" stroke="var(--accent-primary-border)" />
          <text x="480" y="63" fontSize="11" fill="var(--ink-secondary)">
            5%–95% 区间（90% 覆盖）
          </text>
          <rect x="460" y="70" width="14" height="10" rx="2" fill="var(--accent-positive-soft)" stroke="var(--accent-positive-border)" />
          <text x="480" y="79" fontSize="11" fill="var(--ink-secondary)">
            25%–75% 核心区间（中位实线）
          </text>

          {/* Bottom Strip: Savings vs Compounding Contribution (Vanguard p.5) */}
          <rect x="18" y="262" width="684" height="64" rx="10" fill="var(--bg-surface)" stroke="var(--border-subtle)" strokeWidth="1" />
          <text x="32" y="282" fontSize="11.5" fontWeight="700" fill="var(--ink-primary)">
            期限决定财富来源（4% 实际回报 · Vanguard）：短期几乎全靠储蓄，长周期复利方成主力
          </text>
          {[
            { label: '2 年目标', split: split2, x: 32 },
            { label: '10 年目标', split: split10, x: 256 },
            { label: '30 年退休', split: split30, x: 480 },
          ].map((item) => {
            const barW = 200;
            const savW = Math.round(item.split.savingsShare * barW);
            const compW = barW - savW;
            const savPct = Math.round(item.split.savingsShare * 100);
            const compPct = 100 - savPct;
            return (
              <g key={item.label}>
                <text x={item.x} y="301" fontSize="11" fontWeight="600" fill="var(--ink-secondary)">
                  {item.label}：储蓄 {savPct}% / 复利 {compPct}%
                </text>
                <rect x={item.x} y="307" width={savW} height="11" rx="3" fill="var(--accent-primary)" />
                <rect x={item.x + savW} y="307" width={Math.max(4, compW)} height="11" rx="3" fill="var(--accent-positive)" />
              </g>
            );
          })}
        </svg>
      </FigureCard>
    </FigureStack>
  );
}
