import { FigureCard, FigureStack } from '../../../shell/ui/FigureCard';
import { simulateActiveVsIndex } from '../math/activeVsIndex';

export function Fig03ActiveVsIndex() {
  // Exact Sharpe arithmetic parameters anchored to Vanguard 2024-2026 medians (6 bps vs 65 bps + trading drag)
  const sim = simulateActiveVsIndex({
    marketGrossReturn: 0.09,
    marketVolatility: 0.16,
    passiveFeeRate: 0.0006, // 6 bps median index fee
    activeFeeRate: 0.0085, // 65 bps fee + ~20 bps trading/cash drag
    activeConcentration: 55,
    horizonYears: 10,
    passiveMarketShare: 0.23,
  });

  // Figure 1: Gaussian distribution of active returns BEFORE costs vs AFTER costs
  const gL = 52;
  const gR = 684;
  const gT = 66;
  const gB = 258;
  const gW = gR - gL;
  const gH = gB - gT;

  const rMin = 2.0; // %
  const rMax = 16.0; // %
  const gx = (rPct: number) => gL + ((rPct - rMin) / (rMax - rMin)) * gW;

  const sigma = 2.4; // illustrative dispersion of 10Y annualized active fund returns (%)
  const muGross = sim.grossAggregateActiveReturn * 100; // 9.00%
  const muNetActive = sim.netAggregateActiveReturn * 100; // 8.15%
  const netPassive = sim.netPassiveReturn * 100; // 8.94%

  const pdf = (x: number, mu: number) =>
    Math.exp(-0.5 * Math.pow((x - mu) / sigma, 2)) / (sigma * Math.sqrt(2 * Math.PI));
  const peakPdf = pdf(muGross, muGross);
  const gy = (val: number) => gB - (val / (peakPdf * 1.12)) * gH;

  const grossPts: string[] = [];
  const netPts: string[] = [];
  const underperfAreaPts: string[] = [`${gx(rMin).toFixed(1)},${gB}`];

  for (let i = 0; i <= 100; i++) {
    const r = rMin + ((rMax - rMin) * i) / 100;
    grossPts.push(`${gx(r).toFixed(1)},${gy(pdf(r, muGross)).toFixed(1)}`);
    netPts.push(`${gx(r).toFixed(1)},${gy(pdf(r, muNetActive)).toFixed(1)}`);
    if (r <= netPassive) {
      underperfAreaPts.push(`${gx(r).toFixed(1)},${gy(pdf(r, muNetActive)).toFixed(1)}`);
    }
  }
  underperfAreaPts.push(`${gx(netPassive).toFixed(1)},${gy(pdf(netPassive, muNetActive)).toFixed(1)}`);
  underperfAreaPts.push(`${gx(netPassive).toFixed(1)},${gB}`);

  // Figure 2: Right-skewed stock return distribution calibrated to Russell 3000 (2014-2023)
  // Index +11.5%, constituent median +3.2%, only 17% beat index
  const sL = 44;
  const sR = 414;
  const sT = 52;
  const sB = 256;
  const sW = sR - sL;
  const sH = sB - sT;

  const sx = (retPct: number) => sL + ((retPct - -25) / (40 - -25)) * sW;
  // Shifted lognormal-like smooth right-skew density peaked around +1%..+3% with long right tail to +35%
  const skewPdf = (x: number) => {
    const shift = x + 32; // positive domain for x > -32
    if (shift <= 0.5) return 0;
    const m = Math.log(35.2); // mode/median near +3.2%
    const sd = 0.2217;
    return Math.exp(-0.5 * Math.pow((Math.log(shift) - m) / sd, 2)) / (shift * sd);
  };
  let maxSkew = 0;
  for (let x = -25; x <= 40; x += 0.5) {
    maxSkew = Math.max(maxSkew, skewPdf(x));
  }
  const sy = (val: number) => sB - (val / (maxSkew * 1.12)) * sH;

  const skewLinePts: string[] = [];
  const rightTailPts: string[] = [`${sx(11.5).toFixed(1)},${sB}`];
  for (let i = 0; i <= 100; i++) {
    const r = -25 + (65 * i) / 100;
    const yVal = sy(skewPdf(r));
    skewLinePts.push(`${sx(r).toFixed(1)},${yVal.toFixed(1)}`);
    if (r >= 11.5) {
      rightTailPts.push(`${sx(r).toFixed(1)},${yVal.toFixed(1)}`);
    }
  }
  rightTailPts.push(`${sx(40).toFixed(1)},${sB}`);

  return (
    <FigureStack>
      <FigureCard
        eyebrow="FIG 01 · SHARPE'S ARITHMETIC OF ACTIVE MANAGEMENT"
        title="夏普主动管理算术恒等式：扣费前零和对称 vs 扣费后分布整体左移"
        caption={
          <>
            扣费前，主动与被动之和严格等于整个市场，因此主动资金分布围绕市场均值{' '}
            <span className="mono">{muGross.toFixed(2)}%</span> 呈零和对称。扣除高费率与交易摩擦（主动中位{' '}
            <span className="mono">65 bps</span> 叠加换手滑点 vs 指数 <span className="mono">6 bps</span>
            ）后，整条主动收益钟形曲线向左平移至 <span className="mono">{muNetActive.toFixed(2)}%</span>
            ，落在低费率指数（<span className="mono">{netPassive.toFixed(2)}%</span>
            ）左侧的阴影面积自然占据绝大多数——10 年期跑输基准概率达{' '}
            <span className="mono">{sim.activeUnderperformProbPct.toFixed(1)}%</span>。
          </>
        }
        footnote="恒等式：s_p·R_p + (1 − s_p)·R_a ≡ R_market [Sharpe-1991]。费率实证：2014–2023 美股规模加权中位费率指数 6 bps vs 主动 65 bps [Vanguard-Index-2024, p.4-5]；截至 2025 年底平均费率 0.09% vs 0.56%，2000–2025 累计省费 $570B [Vanguard-Record-2026, p.3-4]。"
      >
        <svg
          viewBox="0 0 720 330"
          role="img"
          aria-label="夏普主动管理算术钟形曲线对比图：扣费前分布围绕市场收益对称，扣费后整体左移导致多数主动资金落于低费指数左侧"
        >
          {/* Top identity bar */}
          <rect
            x="18"
            y="14"
            width="684"
            height="34"
            rx="8"
            fill="var(--bg-subtle)"
            stroke="var(--border-strong)"
            strokeWidth="1"
          />
          <text x="360" y="36" textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--ink-primary)">
            夏普恒等式：扣费前 R_主动均 ≡ R_市场 (9.00%) ｜ 扣费后 E[R_主动 − c_主动] &lt; E[R_指数 − c_指数]
          </text>

          {/* Plot canvas */}
          <rect
            x={gL}
            y={gT}
            width={gW}
            height={gH}
            fill="var(--bg-surface)"
            stroke="var(--border-subtle)"
            strokeWidth="1"
          />

          {/* Shaded area: net active funds trailing net index */}
          <polygon points={underperfAreaPts.join(' ')} fill="var(--accent-danger-soft)" opacity="0.85" />

          {/* Vertical reference: Net Index Return (8.94%) */}
          <line
            x1={gx(netPassive)}
            y1={gT}
            x2={gx(netPassive)}
            y2={gB}
            stroke="var(--accent-positive)"
            strokeWidth="2.4"
          />
          {/* Vertical reference: Gross Market (9.00%) & Net Active Mean (8.15%) */}
          <line
            x1={gx(muNetActive)}
            y1={gT + 26}
            x2={gx(muNetActive)}
            y2={gB}
            stroke="var(--accent-danger)"
            strokeWidth="1.6"
            strokeDasharray="4 3"
          />

          {/* Curves */}
          <polyline
            fill="none"
            stroke="var(--ink-muted)"
            strokeWidth="2.2"
            strokeDasharray="6 4"
            points={grossPts.join(' ')}
          />
          <polyline fill="none" stroke="var(--accent-danger)" strokeWidth="2.8" points={netPts.join(' ')} />

          {/* Left-shift arrow showing fee drag */}
          <line
            x1={gx(muGross)}
            y1={gT + 18}
            x2={gx(muNetActive) + 2}
            y2={gT + 18}
            stroke="var(--accent-danger)"
            strokeWidth="2.4"
          />
          <text
            x={gx(muNetActive) - 6}
            y={gT + 22}
            textAnchor="end"
            fontSize="11"
            fontWeight="700"
            fill="var(--accent-danger)"
          >
            ◀ 费率与交易摩擦左移 −{((sim.annualCostSpread) * 100).toFixed(2)}%/年
          </text>

          {/* Callouts */}
          <rect
            x={gx(netPassive) + 10}
            y={gT + 38}
            width="196"
            height="44"
            rx="7"
            fill="var(--accent-positive-soft)"
            stroke="var(--accent-positive-border)"
            strokeWidth="1.2"
          />
          <text x={gx(netPassive) + 20} y={gT + 56} fontSize="11.5" fontWeight="700" fill="var(--accent-positive)">
            低费宽基指数净值：{netPassive.toFixed(2)}%
          </text>
          <text x={gx(netPassive) + 20} y={gT + 73} fontSize="11" fill="var(--ink-secondary)">
            年费仅 6 bps，稳居分布右侧
          </text>

          <rect
            x={gL + 14}
            y={gT + 104}
            width="202"
            height="54"
            rx="7"
            fill="var(--bg-surface)"
            stroke="var(--accent-danger-border)"
            strokeWidth="1.2"
          />
          <text x={gL + 24} y={gT + 123} fontSize="11.5" fontWeight="700" fill="var(--accent-danger)">
            阴影区：多数主动资金跑输指数
          </text>
          <text x={gL + 24} y={gT + 140} fontSize="11" fill="var(--ink-secondary)">
            10 年期跑输概率约 {sim.activeUnderperformProbPct.toFixed(0)}%
          </text>
          <text x={gL + 24} y={gT + 153} fontSize="10.5" fill="var(--ink-muted)">
            与市场是否有效完全无关
          </text>

          {/* X-axis ticks */}
          <line x1={gL} y1={gB} x2={gR} y2={gB} stroke="var(--chart-axis)" strokeWidth="1.3" />
          {[3, 5, 7, 9, 11, 13, 15].map((r) => (
            <text key={r} x={gx(r)} y={gB + 17} textAnchor="middle" fontSize="11" fill="var(--ink-muted)">
              {r}%
            </text>
          ))}
          <text x={(gL + gR) / 2} y={gB + 36} textAnchor="middle" fontSize="11.5" fill="var(--ink-secondary)">
            10 年期年化回报分布（%）
          </text>

          {/* Bottom Legend */}
          <line
            x1="54"
            y1="314"
            x2="80"
            y2="314"
            stroke="var(--ink-muted)"
            strokeWidth="2.2"
            strokeDasharray="6 4"
          />
          <text x="86" y="318" fontSize="11" fill="var(--ink-secondary)">
            扣费前主动分布（均值 = 9.00%）
          </text>
          <line x1="290" y1="314" x2="316" y2="314" stroke="var(--accent-danger)" strokeWidth="2.8" />
          <text x="322" y="318" fontSize="11" fill="var(--ink-secondary)">
            扣费后主动分布（左移至 8.15%）
          </text>
          <line x1="528" y1="314" x2="554" y2="314" stroke="var(--accent-positive)" strokeWidth="2.4" />
          <text x="560" y="318" fontSize="11" fill="var(--ink-secondary)">
            低费率指数 (8.94%)
          </text>
        </svg>
      </FigureCard>

      <FigureCard
        eyebrow="FIG 02 · POSITIVE SKEWNESS OF INDIVIDUAL STOCKS (RUSSELL 3000)"
        title="个股极端右偏分布与中位数跑输指数均值几何示意（2014–2023）"
        caption="2014–2023 年 Russell 3000 指数十年年化 +11.5%，但全市场个股中位数仅 +3.2%、算术均值仅 +1.8%，仅 17% 的个股跑赢指数。极度右偏意味着极少数超级赢家拉高了全市场指数，集中选股即使零费用也极易因漏掉右尾赢家而落后大盘。"
        footnote="实证校准：Russell 3000 (2014–2023) +11.5% 指数 vs +3.2% 个股中位数（17% 跑赢）[Vanguard-Index-2024, p.6]；收益分桶引自 activeVsIndex.ts。"
      >
        <svg
          viewBox="0 0 720 326"
          role="img"
          aria-label="左侧为个股右偏分布密度曲线展示中位数+3.2%远低于指数+11.5%，右侧为Russell 3000个股收益四分桶占比条形图"
        >
          {/* LEFT PANEL: Skewed Curve */}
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
            A. 个股右偏分布几何：中位数 (+3.2%) 远低于指数 (+11.5%)
          </text>

          {/* Highlighted right tail (top 17% beating index) */}
          <polygon points={rightTailPts.join(' ')} fill="var(--accent-positive-soft)" />

          {/* Skew density curve */}
          <polyline fill="none" stroke="var(--accent-primary)" strokeWidth="2.8" points={skewLinePts.join(' ')} />

          {/* Vertical marker: Median +3.2% */}
          <line
            x1={sx(3.2)}
            y1={sT + 14}
            x2={sx(3.2)}
            y2={sB}
            stroke="var(--accent-warning)"
            strokeWidth="2"
            strokeDasharray="5 3"
          />
          <rect
            x={sx(3.2) - 96}
            y={sT + 8}
            width="92"
            height="36"
            rx="6"
            fill="var(--accent-warning-soft)"
            stroke="var(--accent-warning-border)"
            strokeWidth="1"
          />
          <text x={sx(3.2) - 50} y={sT + 23} textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--accent-warning)">
            个股中位数
          </text>
          <text x={sx(3.2) - 50} y={sT + 38} textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--ink-primary)">
            +3.2%/年
          </text>

          {/* Vertical marker: Market Index +11.5% */}
          <line
            x1={sx(11.5)}
            y1={sT + 14}
            x2={sx(11.5)}
            y2={sB}
            stroke="var(--accent-positive)"
            strokeWidth="2.4"
          />
          <rect
            x={sx(11.5) + 8}
            y={sT + 8}
            width="138"
            height="52"
            rx="6"
            fill="var(--accent-positive-soft)"
            stroke="var(--accent-positive-border)"
            strokeWidth="1.2"
          />
          <text x={sx(11.5) + 16} y={sT + 26} fontSize="11" fontWeight="700" fill="var(--accent-positive)">
            Russell 3000 指数
          </text>
          <text x={sx(11.5) + 16} y={sT + 42} fontSize="11.5" fontWeight="700" fill="var(--ink-primary)">
            +11.5%/年
          </text>
          <text x={sx(11.5) + 16} y={sT + 55} fontSize="10.5" fill="var(--ink-secondary)">
            仅 17% 个股跑赢右侧
          </text>

          {/* Left side label */}
          <text x={sx(-12)} y={sB - 18} textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--accent-danger)">
            83% 个股跑输指数
          </text>

          {/* X-axis */}
          <line x1={sL} y1={sB} x2={sR} y2={sB} stroke="var(--chart-axis)" strokeWidth="1.2" />
          {[-20, -10, 0, 10, 20, 30].map((r) => (
            <text key={r} x={sx(r)} y={sB + 17} textAnchor="middle" fontSize="10.5" fill="var(--ink-muted)">
              {r > 0 ? `+${r}%` : `${r}%`}
            </text>
          ))}
          <text x={(sL + sR) / 2} y={sB + 38} textAnchor="middle" fontSize="11" fill="var(--ink-secondary)">
            成分股 10 年期年化收益率（%）
          </text>

          {/* RIGHT PANEL: Constituent Buckets */}
          <rect
            x="440"
            y="14"
            width="266"
            height="298"
            rx="10"
            fill="var(--bg-surface)"
            stroke="var(--border-subtle)"
            strokeWidth="1"
          />
          <text x="454" y="36" fontSize="12" fontWeight="700" fill="var(--ink-primary)">
            B. 成分股占比与收益分桶
          </text>

          {sim.skewDistribution.map((b, idx) => {
            const y = 54 + idx * 50;
            const barW = (b.shareOfStocksPct / 62) * 195;
            const barColor =
              idx === 0
                ? 'var(--accent-danger)'
                : idx === 1
                  ? 'var(--accent-warning)'
                  : idx === 2
                    ? 'var(--accent-primary)'
                    : 'var(--accent-positive)';
            return (
              <g key={b.label}>
                <text x="454" y={y + 12} fontSize="11" fontWeight="600" fill="var(--ink-primary)">
                  {b.label}
                </text>
                <text x="694" y={y + 12} textAnchor="end" fontSize="11" fontWeight="700" fill={barColor}>
                  {b.annualizedReturnPct > 0 ? `+${b.annualizedReturnPct}%` : `${b.annualizedReturnPct}%`}
                </text>
                <rect x="454" y={y + 19} width="240" height="14" rx="4" fill="var(--bg-subtle)" />
                <rect x="454" y={y + 19} width={Math.max(12, barW)} height="14" rx="4" fill={barColor} />
                <text x={454 + Math.max(12, barW) + 7} y={y + 30} fontSize="10.5" fontWeight="700" fill="var(--ink-secondary)">
                  占 {b.shareOfStocksPct}%
                </text>
              </g>
            );
          })}

          <rect
            x="454"
            y="256"
            width="238"
            height="44"
            rx="7"
            fill="var(--accent-primary-soft)"
            stroke="var(--accent-primary-border)"
            strokeWidth="1"
          />
          <text x="573" y="274" textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--accent-primary)">
            宽基指数核心价值：自动网住前 5% 超级赢家
          </text>
          <text x="573" y="291" textAnchor="middle" fontSize="10.5" fill="var(--ink-secondary)">
            集中选股 5–10 只极易漏掉右尾而长期跑输
          </text>
        </svg>
      </FigureCard>
    </FigureStack>
  );
}
