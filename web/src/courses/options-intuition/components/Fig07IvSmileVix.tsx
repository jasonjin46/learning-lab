import { FigureCard, FigureStack } from '../../../shell/ui/FigureCard';
import { buildImpliedVolSmile, computeModelFreeVixApprox } from '../math/skewAndVix';

function gaussianPdf(x: number, mu: number, sigma: number): number {
  const z = (x - mu) / sigma;
  return Math.exp(-0.5 * z * z) / (sigma * Math.sqrt(2 * Math.PI));
}

/**
 * Lesson 7 Static Figures:
 * 1) Flat BSM constant-vol assumption vs Post-1987 equity Skew (Smirk) & implied fat left-tail distribution
 * 2) Cboe VIX model-free 1/K^2 strike strip weights bar chart (showing OTM Put dominance over symmetric OTM Call)
 */
export function Fig07IvSmileVix() {
  // === Figure 1: Flat BSM vs Post-1987 Skew (left) & Implied Fat Left Tail Density (right) ===
  const w1 = 720;
  const h1 = 340;

  const strikes1 = Array.from({ length: 21 }, (_, i) => 76 + i * 2.4); // 76..124
  const skewRes = buildImpliedVolSmile({
    spot: 100,
    atmVol: 0.14,
    skewSlope: 0.32,
    smileCurvature: 0.28,
    crashTailIntensity: 0.12,
    strikes: strikes1,
    timeYears: 44 / 365,
    rate: 0.04,
  });
  const smileRes = buildImpliedVolSmile({
    spot: 100,
    atmVol: 0.16,
    skewSlope: 0.04,
    smileCurvature: 1.55,
    crashTailIntensity: 0.0,
    strikes: strikes1,
    timeYears: 44 / 365,
    rate: 0.04,
  });

  // Left chart: IV vs Strike K/S in [76%, 124%], IV in [8%, 32%]
  const lBox = { x0: 54, x1: 340, y0: 60, y1: 256 };
  const lx = (k: number) => lBox.x0 + ((k - 76) / (124 - 76)) * (lBox.x1 - lBox.x0);
  const ly = (iv: number) => lBox.y1 - ((Math.min(iv, 0.32) - 0.08) / (0.32 - 0.08)) * (lBox.y1 - lBox.y0);

  const skewPts = skewRes.points.map((pt) => `${lx(pt.strike).toFixed(1)},${ly(pt.marketVol).toFixed(1)}`).join(' ');
  const smilePts = smileRes.points.map((pt) => `${lx(pt.strike).toFixed(1)},${ly(pt.marketVol).toFixed(1)}`).join(' ');

  // Right chart: Risk-neutral return distribution (BSM Gaussian vs Skew Fat Left Tail)
  const rBox = { x0: 394, x1: 690, y0: 60, y1: 256 };
  const rxMin = -4.2;
  const rxMax = 3.6;
  const rx = (z: number) => rBox.x0 + ((z - rxMin) / (rxMax - rxMin)) * (rBox.x1 - rBox.x0);
  const ry = (d: number) => rBox.y1 - (Math.min(d, 0.5) / 0.5) * (rBox.y1 - rBox.y0);

  const bsmDistPts: string[] = [];
  const skewDistPts: string[] = [];
  const leftTailPoly: string[] = [`${rx(rxMin).toFixed(1)},${rBox.y1.toFixed(1)}`];

  // Skewed fat-left-tail density (zero-mean mixture with 10% crash tail)
  const skewedDensity = (z: number) =>
    0.88 * gaussianPdf(z, 0.24, 0.78) + 0.12 * gaussianPdf(z, -1.76, 1.25);

  for (let i = 0; i <= 120; i++) {
    const z = rxMin + (i / 120) * (rxMax - rxMin);
    const dBsm = gaussianPdf(z, 0, 1);
    const dSkew = skewedDensity(z);
    bsmDistPts.push(`${rx(z).toFixed(1)},${ry(dBsm).toFixed(1)}`);
    skewDistPts.push(`${rx(z).toFixed(1)},${ry(dSkew).toFixed(1)}`);
    if (z <= -1.3) {
      leftTailPoly.push(`${rx(z).toFixed(1)},${ry(dSkew).toFixed(1)}`);
    }
  }
  leftTailPoly.push(`${rx(-1.3).toFixed(1)},${rBox.y1.toFixed(1)}`);

  // === Figure 2: Cboe VIX model-free 1/K^2 strike strip weights (viewBox 720x340) ===
  const w2 = 720;
  const h2 = 340;
  const vixStrikes = [70, 75, 80, 85, 90, 95, 100, 105, 110, 115, 120, 125, 130];
  const vixSmile = buildImpliedVolSmile({
    spot: 100,
    atmVol: 0.18,
    skewSlope: 0.35,
    smileCurvature: 0.35,
    crashTailIntensity: 0.18,
    strikes: vixStrikes,
    timeYears: 30 / 365,
    rate: 0.04,
  });
  const vixRes = computeModelFreeVixApprox({
    spot: 100,
    rate: 0.04,
    timeYears: 30 / 365,
    strikes: vixSmile.points.map((p) => p.strike),
    callPrices: vixSmile.points.map((p) => p.marketCallPrice),
    putPrices: vixSmile.points.map((p) => p.marketPutPrice),
  });

  const vBox = { x0: 56, x1: 500, y0: 46, y1: 278 };
  const barStep = (vBox.x1 - vBox.x0) / vixRes.contributions.length;
  const maxBarPct = Math.max(24, ...vixRes.contributions.map((c) => c.weightPct)) * 1.12;
  const vyBar = (pct: number) => vBox.y1 - (pct / maxBarPct) * (vBox.y1 - vBox.y0);

  // Geometric 1/K^2 curve normalized relative to K=70 = 100% of plot height (to visualize pure 1/K^2 decay)
  const inv70 = 1 / (70 * 70);
  const inv130 = 1 / (130 * 130);
  const geomRatio = inv70 / inv130; // 3.449x
  const geomPts = vixRes.contributions
    .map((c, idx) => {
      const cx = vBox.x0 + (idx + 0.5) * barStep;
      const norm = c.invK2Weight / inv70;
      const cy = vBox.y1 - norm * (vBox.y1 - vBox.y0) * 0.88;
      return `${cx.toFixed(1)},${cy.toFixed(1)}`;
    })
    .join(' ');

  return (
    <FigureStack>
      <FigureCard
        eyebrow="FIG 07-A · BSM FLAT VOL VS POST-1987 SMIRK & FAT LEFT TAIL"
        title="BSM 平面假设 vs 1987 后美股偏斜（Smirk）与隐含厚左尾分布"
        caption="左图：1987 年黑色星期一打破了 BSM 常数波动率直线，美股长期呈现左高右低的恐慌偏斜（Skew/Smirk），加密与商品则常呈双侧上翘微笑（Smile）。右图：按 Breeden-Litzenberger 二阶导数反推，昂贵的左侧虚值 Put 直接对应市场定价出的厚左尾崩盘概率。"
        footnote="历史实证：Derman & Kani (1994) 记录 1993-05-05 44 天期 SPX IV 由 90% K 的 ~17% 滑落至 104% K 的 ~11% [Doc08-DK94]。"
      >
        <svg viewBox={`0 0 ${w1} ${h1}`} role="img" aria-label="BSM 平面波动率与美股偏斜及隐含厚左尾对照图">
          {/* Two cards */}
          <rect x={12} y={10} width={342} height={320} rx={10} fill="var(--bg-surface)" stroke="var(--border-subtle)" />
          <rect x={366} y={10} width={342} height={320} rx={10} fill="var(--bg-surface)" stroke="var(--border-subtle)" />

          {/* === LEFT: IV Smile / Skew === */}
          <text x={26} y={33} fontSize={12.5} fontWeight={700} fill="var(--ink-primary)">
            A. 同到期日隐含波动率曲线（IV vs K/S）
          </text>
          <text x={26} y={49} fontSize={10.5} fill="var(--ink-muted)">
            实线：美股 Skew · 紫虚线：加密 Smile · 灰线：BSM 平面
          </text>

          {[0.1, 0.15, 0.2, 0.25, 0.3].map((iv) => (
            <g key={iv}>
              <line x1={lBox.x0} y1={ly(iv)} x2={lBox.x1} y2={ly(iv)} stroke="var(--chart-grid)" strokeWidth={0.8} />
              <text x={lBox.x0 - 6} y={ly(iv) + 3.5} textAnchor="end" fontSize={10} fill="var(--ink-muted)">
                {Math.round(iv * 100)}%
              </text>
            </g>
          ))}
          {[80, 90, 100, 110, 120].map((k) => (
            <g key={k}>
              <line
                x1={lx(k)}
                y1={lBox.y0}
                x2={lx(k)}
                y2={lBox.y1}
                stroke={k === 100 ? 'var(--border-strong)' : 'var(--chart-grid)'}
                strokeDasharray={k === 100 ? '4 3' : undefined}
                strokeWidth={k === 100 ? 1.2 : 0.7}
              />
              <text x={lx(k)} y={lBox.y1 + 15} textAnchor="middle" fontSize={10} fill="var(--ink-muted)">
                {k}%
              </text>
            </g>
          ))}
          <line x1={lBox.x0} y1={lBox.y1} x2={lBox.x1} y2={lBox.y1} stroke="var(--chart-axis)" strokeWidth={1.3} />
          <line x1={lBox.x0} y1={lBox.y0} x2={lBox.x0} y2={lBox.y1} stroke="var(--chart-axis)" strokeWidth={1.3} />

          {/* Flat BSM constant vol */}
          <line
            x1={lBox.x0}
            y1={ly(0.14)}
            x2={lBox.x1}
            y2={ly(0.14)}
            stroke="var(--ink-muted)"
            strokeWidth={1.7}
            strokeDasharray="5 4"
          />
          <text x={lBox.x1 - 4} y={ly(0.14) - 6} textAnchor="end" fontSize={10} fill="var(--ink-muted)">
            BSM 常数 σ = 14%
          </text>

          {/* Crypto Smile reference */}
          <polyline
            fill="none"
            stroke="var(--accent-purple)"
            strokeWidth={1.9}
            strokeDasharray="4 3"
            points={smilePts}
          />
          <text x={lx(122)} y={ly(0.24) - 6} textAnchor="end" fontSize={10} fontWeight={600} fill="var(--accent-purple)">
            加密双侧 Smile
          </text>

          {/* Post-1987 Equity Skew (Smirk) */}
          <polyline fill="none" stroke="var(--accent-danger)" strokeWidth={2.8} points={skewPts} />
          <text x={lx(78)} y={ly(0.295)} fontSize={10.5} fontWeight={700} fill="var(--accent-danger)">
            1987 后美股 Skew（左侧抢购 Put）
          </text>
          <text x={lx(118)} y={ly(0.105) + 12} textAnchor="end" fontSize={10} fontWeight={600} fill="var(--accent-danger)">
            右侧 Covered Call 压低 IV
          </text>

          <rect x={26} y={282} width={314} height={38} rx={7} fill="var(--bg-subtle)" stroke="var(--border-subtle)" />
          <text x={36} y={299} fontSize={10.5} fontWeight={600} fill="var(--ink-primary)">
            Derman &amp; Kani (1994) 实测 SPX 偏斜：
          </text>
          <text x={36} y={313} fontSize={10} fill="var(--ink-secondary)">
            1993-05-05 (44d): 90% K 约 17% → 104% K 约 11%
          </text>

          {/* === RIGHT: Risk-Neutral Density === */}
          <text x={380} y={33} fontSize={12.5} fontWeight={700} fill="var(--ink-primary)">
            B. 隐含风险中性收益分布（Breeden-Litzenberger）
          </text>
          <text x={380} y={49} fontSize={10.5} fill="var(--ink-muted)">
            左高右低偏斜等价于市场预期厚左尾与窄右尾
          </text>

          {/* Zero vertical line & axis */}
          <line x1={rx(0)} y1={rBox.y0} x2={rx(0)} y2={rBox.y1} stroke="var(--chart-axis)" strokeDasharray="4 3" />
          <line x1={rBox.x0} y1={rBox.y1} x2={rBox.x1} y2={rBox.y1} stroke="var(--chart-axis)" strokeWidth={1.3} />
          {[-3, -2, -1, 0, 1, 2, 3].map((z) => (
            <text key={z} x={rx(z)} y={rBox.y1 + 15} textAnchor="middle" fontSize={10} fill={z <= -2 ? 'var(--accent-danger)' : 'var(--ink-muted)'}>
              {z > 0 ? `+${z}σ` : `${z}σ`}
            </text>
          ))}

          {/* Shaded fat left tail */}
          <polygon points={leftTailPoly.join(' ')} fill="var(--accent-danger-soft)" opacity={0.9} />

          {/* BSM symmetric normal dashed */}
          <polyline fill="none" stroke="var(--ink-muted)" strokeWidth={1.8} strokeDasharray="5 4" points={bsmDistPts.join(' ')} />
          {/* Skewed fat-left-tail solid */}
          <polyline fill="none" stroke="var(--accent-danger)" strokeWidth={2.6} points={skewDistPts.join(' ')} />

          <text x={rx(-2.5)} y={ry(0.11) - 10} textAnchor="middle" fontSize={11} fontWeight={700} fill="var(--accent-danger)">
            肥厚左尾崩盘区
          </text>
          <text x={rx(-2.5)} y={ry(0.11) + 5} textAnchor="middle" fontSize={10} fill="var(--ink-secondary)">
            远超正态分布概率
          </text>
          <text x={698} y={ry(0.37)} textAnchor="end" fontSize={10.5} fontWeight={600} fill="var(--accent-danger)">
            主峰略右移
          </text>
          <text x={698} y={ry(0.37) + 14} textAnchor="end" fontSize={10} fill="var(--ink-muted)">
            灰虚线：BSM 对称正态
          </text>

          <rect x={380} y={282} width={314} height={38} rx={7} fill="var(--accent-danger-soft)" stroke="var(--accent-danger-border)" />
          <text x={390} y={299} fontSize={10.5} fontWeight={700} fill="var(--accent-danger)">
            为什么偏斜不会左右抵消？
          </text>
          <text x={390} y={313} fontSize={10} fill="var(--ink-secondary)">
            高盛证明陡峭偏斜将公平方差从 30%² 推升至 34.06%²
          </text>
        </svg>
      </FigureCard>

      <FigureCard
        eyebrow="FIG 07-B · CBOE VIX MODEL-FREE 1/K² STRIP WEIGHTS"
        title="Cboe VIX 无模型条带权重（1/K²）：虚值 Put 为何主导恐慌指数飙升"
        caption="按 Cboe 官方无模型方差积分精确计算：条形高度为各行权价对 VIX 总方差的实际贡献占比，紫色曲线展示纯几何反平方权重 1/K²。K=70 虚值 Put 仅靠几何权重即达 K=130 虚值 Call 的 3.45 倍，叠加左尾偏斜溢价后虚值 Put 贡献了绝大部分方差。"
        footnote="由 buildImpliedVolSmile + computeModelFreeVixApprox 实时计算（S=100, T=30天, r=4%, ATM IV=18% 含美股偏斜）。来源：[Doc04-VIX]、[Doc09-VarSwap]。"
      >
        <svg viewBox={`0 0 ${w2} ${h2}`} role="img" aria-label="Cboe VIX 1/K 平方权重柱状分布图">
          {/* Left chart container */}
          <rect x={12} y={10} width={500} height={320} rx={10} fill="var(--bg-surface)" stroke="var(--border-subtle)" />
          <text x={26} y={33} fontSize={12.5} fontWeight={700} fill="var(--ink-primary)">
            A. 各行权价 VIX 方差贡献占比 (%) 与 1/K² 几何权重曲线
          </text>

          {/* Horizontal grid */}
          {[0, 5, 10, 15, 20, 25].filter((v) => v <= maxBarPct).map((v) => (
            <g key={v}>
              <line x1={vBox.x0} y1={vyBar(v)} x2={vBox.x1} y2={vyBar(v)} stroke="var(--chart-grid)" strokeWidth={0.8} />
              <text x={vBox.x0 - 6} y={vyBar(v) + 3.5} textAnchor="end" fontSize={10} fill="var(--ink-muted)">
                {v}%
              </text>
            </g>
          ))}

          {/* Bars for each strike */}
          {vixRes.contributions.map((c, idx) => {
            const xCenter = vBox.x0 + (idx + 0.5) * barStep;
            const bw = barStep * 0.68;
            const yTop = vyBar(c.weightPct);
            const barH = Math.max(1.5, vBox.y1 - yTop);
            const fillColor =
              c.optionUsed === 'put'
                ? 'var(--accent-danger)'
                : c.optionUsed === 'avg'
                  ? 'var(--accent-warning)'
                  : 'var(--accent-primary)';
            return (
              <g key={c.strike}>
                <rect x={xCenter - bw / 2} y={yTop} width={bw} height={barH} rx={3} fill={fillColor} opacity={0.86} />
                {c.weightPct >= 5 && (
                  <text
                    x={xCenter}
                    y={yTop - 4}
                    textAnchor="middle"
                    fontSize={9}
                    fontWeight={700}
                    fill={fillColor}
                  >
                    {c.weightPct.toFixed(0)}%
                  </text>
                )}
                <text
                  x={xCenter}
                  y={vBox.y1 + 15}
                  textAnchor="middle"
                  fontSize={9.5}
                  fontWeight={c.strike === vixRes.k0 ? 700 : 400}
                  fill={c.strike === vixRes.k0 ? 'var(--accent-warning)' : 'var(--ink-muted)'}
                >
                  {c.strike}
                </text>
              </g>
            );
          })}

          {/* Axes */}
          <line x1={vBox.x0} y1={vBox.y1} x2={vBox.x1} y2={vBox.y1} stroke="var(--chart-axis)" strokeWidth={1.4} />
          <line x1={vBox.x0} y1={vBox.y0} x2={vBox.x0} y2={vBox.y1} stroke="var(--chart-axis)" strokeWidth={1.4} />

          {/* Pure 1/K^2 geometric decay curve overlay */}
          <polyline
            fill="none"
            stroke="var(--accent-purple)"
            strokeWidth={2.3}
            strokeDasharray="5 3"
            points={geomPts}
          />
          <circle cx={vBox.x0 + 0.5 * barStep} cy={vBox.y1 - (vBox.y1 - vBox.y0) * 0.88} r={4} fill="var(--accent-purple)" />
          <text
            x={vBox.x0 + 0.5 * barStep + 8}
            y={vBox.y1 - (vBox.y1 - vBox.y0) * 0.88 + 4}
            fontSize={10.5}
            fontWeight={700}
            fill="var(--accent-purple)"
          >
            1/K² 几何权重（K=70 达 K=130 的 {geomRatio.toFixed(2)}×）
          </text>

          {/* Bottom legend inside left card */}
          <rect x={56} y={302} width={10} height={10} rx={2} fill="var(--accent-danger)" />
          <text x={70} y={311} fontSize={10.5} fill="var(--ink-secondary)">
            虚值 Put (K &lt; K₀)
          </text>
          <rect x={182} y={302} width={10} height={10} rx={2} fill="var(--accent-warning)" />
          <text x={196} y={311} fontSize={10.5} fill="var(--ink-secondary)">
            平值 K₀ (Put/Call 均值)
          </text>
          <rect x={338} y={302} width={10} height={10} rx={2} fill="var(--accent-primary)" />
          <text x={352} y={311} fontSize={10.5} fill="var(--ink-secondary)">
            虚值 Call (K &gt; K₀)
          </text>

          {/* Right metrics panel */}
          <rect x={522} y={10} width={186} height={320} rx={10} fill="var(--bg-surface)" stroke="var(--border-subtle)" />
          <text x={534} y={33} fontSize={12} fontWeight={700} fill="var(--ink-primary)">
            B. 无模型方差解剖
          </text>

          <rect x={534} y={46} width={162} height={64} rx={8} fill="var(--accent-warning-soft)" stroke="var(--accent-warning-border)" />
          <text x={544} y={66} fontSize={10.5} fill="var(--ink-secondary)">
            条带合成 30d VIX 读数
          </text>
          <text x={544} y={94} fontSize={20} fontWeight={700} fill="var(--accent-warning)">
            {vixRes.vixIndex.toFixed(2)}
          </text>
          <text x={614} y={94} fontSize={10} fill="var(--ink-muted)">
            (ATM 仅 18.0)
          </text>

          <rect x={534} y={120} width={162} height={74} rx={8} fill="var(--accent-danger-soft)" stroke="var(--accent-danger-border)" />
          <text x={544} y={139} fontSize={11} fontWeight={700} fill="var(--accent-danger)">
            Put vs Call 方差贡献
          </text>
          <text x={544} y={159} fontSize={11.5} fontWeight={700} fill="var(--accent-danger)">
            虚值 Put：{vixRes.totalPutWeightPct.toFixed(1)}%
          </text>
          <text x={544} y={178} fontSize={11.5} fontWeight={700} fill="var(--accent-primary)">
            虚值 Call：{vixRes.totalCallWeightPct.toFixed(1)}%
          </text>

          <rect x={534} y={204} width={162} height={112} rx={8} fill="var(--bg-subtle)" stroke="var(--border-subtle)" />
          <text x={544} y={223} fontSize={11} fontWeight={700} fill="var(--ink-primary)">
            实盘要点与边界
          </text>
          <text x={544} y={241} fontSize={10} fill="var(--ink-secondary)">
            • 2020 熔断盘中峰值 85.47
          </text>
          <text x={544} y={257} fontSize={10} fill="var(--ink-secondary)">
            • 现货 VIX 不可直接买卖，
          </text>
          <text x={544} y={272} fontSize={10} fill="var(--ink-secondary)">
            　ETF 长期承受升水展期损耗
          </text>
          <text x={544} y={289} fontSize={10} fill="var(--ink-secondary)">
            • 30 天插值须对总方差 T·σ²
          </text>
          <text x={544} y={304} fontSize={10} fill="var(--ink-muted)">
            • 加密 DVOL 日波幅 ÷ √365
          </text>
        </svg>
      </FigureCard>
    </FigureStack>
  );
}
