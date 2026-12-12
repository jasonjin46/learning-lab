import { FigureCard, FigureStack } from '../../../shell/ui/FigureCard';
import { twoGaussianMixtureMoments } from '../math/diagnostics';

function gaussianPdf(x: number, mu: number, sigma: number): number {
  const z = (x - mu) / sigma;
  return Math.exp(-0.5 * z * z) / (sigma * Math.sqrt(2 * Math.PI));
}

/**
 * Lesson 5 Static Figures:
 * 1) Two-Gaussian mixtures sharing exact SR = 1.0 (mild bimodal vs 1.5% abyssal left tail)
 * 2) HFR 31 hedge fund styles empirical reversal (Multi-Strategy vs Systematic Diversified)
 */
export function Fig05StrategyDiagnostics() {
  // Exact Doc05-PSR two-Gaussian mixture pair sharing SR = 1.0
  const mildParams = { mu1: 0.3237, mu2: 1.8816, sigma1: 0.05, sigma2: 0.05, p: 0.8706 };
  const tailParams = { mu1: -5, mu2: 1.05, sigma1: 5, sigma2: 0.05, p: 0.015 };
  const mildMoments = twoGaussianMixtureMoments(mildParams);
  const tailMoments = twoGaussianMixtureMoments(tailParams);

  // === Figure 1: Dual distribution comparison (viewBox 720x340) ===
  const w1 = 720;
  const h1 = 340;

  // Left sub-chart: Mild bimodal profit distribution on x in [-0.4, 2.4]
  // Use slightly broadened visual display kernel (sigma_vis=0.14) only? NO!
  // Let's plot exact mixture density with sigma=0.05 cleanly! Its peaks at 0.3237 (h=6.95) and 1.8816 (h=1.03)
  // are sharp and distinct over x in [-0.3, 2.4] with 200 samples!
  const lBox = { x0: 46, x1: 336, y0: 64, y1: 230 };
  const lxMin = -0.3;
  const lxMax = 2.4;
  const lMaxPdf = 7.4;
  const lx = (v: number) => lBox.x0 + ((v - lxMin) / (lxMax - lxMin)) * (lBox.x1 - lBox.x0);
  const ly = (d: number) => lBox.y1 - (Math.min(d, lMaxPdf) / lMaxPdf) * (lBox.y1 - lBox.y0);

  const mildPts: string[] = [`${lx(lxMin).toFixed(1)},${lBox.y1.toFixed(1)}`];
  for (let i = 0; i <= 220; i++) {
    const xv = lxMin + (i / 220) * (lxMax - lxMin);
    const pdf =
      mildParams.p * gaussianPdf(xv, mildParams.mu1, mildParams.sigma1) +
      (1 - mildParams.p) * gaussianPdf(xv, mildParams.mu2, mildParams.sigma2);
    mildPts.push(`${lx(xv).toFixed(1)},${ly(pdf).toFixed(1)}`);
  }
  mildPts.push(`${lx(lxMax).toFixed(1)},${lBox.y1.toFixed(1)}`);

  // Right sub-chart: Abyssal left tail on x in [-16, +3]
  // Component 2 (98.5% near +1.05, sigma=0.05) plotted on main scale;
  // Component 1 (1.5% crash N(-5, 5^2)) plotted with explicit x150 magnified density highlight so tail mass is unmistakable!
  const rBox = { x0: 396, x1: 690, y0: 64, y1: 230 };
  const rxMin = -16;
  const rxMax = 3;
  const rMaxMain = 8.4;
  const rx = (v: number) => rBox.x0 + ((v - rxMin) / (rxMax - rxMin)) * (rBox.x1 - rBox.x0);
  const ryMain = (d: number) => rBox.y1 - (Math.min(d, rMaxMain) / rMaxMain) * (rBox.y1 - rBox.y0);

  // Main calm peak (98.5%)
  const calmPts: string[] = [`${rx(-0.5).toFixed(1)},${rBox.y1.toFixed(1)}`];
  for (let i = 0; i <= 140; i++) {
    const xv = -0.5 + (i / 140) * 3.0;
    const pdf = (1 - tailParams.p) * gaussianPdf(xv, tailParams.mu2, tailParams.sigma2);
    calmPts.push(`${rx(xv).toFixed(1)},${ryMain(pdf).toFixed(1)}`);
  }
  calmPts.push(`${rx(2.5).toFixed(1)},${rBox.y1.toFixed(1)}`);

  // Magnified 1.5% abyssal tail (exact N(-5, 5^2) scaled linearly to 42% of plot height for visibility)
  const abyssMaxRaw = tailParams.p * gaussianPdf(-5, -5, 5);
  const abyssTargetH = (rBox.y1 - rBox.y0) * 0.44;
  const abyssPts: string[] = [`${rx(rxMin).toFixed(1)},${rBox.y1.toFixed(1)}`];
  for (let i = 0; i <= 160; i++) {
    const xv = rxMin + (i / 160) * (rxMax - rxMin);
    const raw = tailParams.p * gaussianPdf(xv, tailParams.mu1, tailParams.sigma1);
    const yv = rBox.y1 - (raw / abyssMaxRaw) * abyssTargetH;
    abyssPts.push(`${rx(xv).toFixed(1)},${yv.toFixed(1)}`);
  }
  abyssPts.push(`${rx(rxMax).toFixed(1)},${rBox.y1.toFixed(1)}`);

  // === Figure 2: HFR 31 Hedge Funds Reversal (viewBox 720x366) ===
  const w2 = 720;
  const h2 = 366;

  const hfrMetrics = [
    {
      label: '表观年化夏普 SR',
      multi: 1.252,
      sys: 1.094,
      maxVal: 1.5,
      fmt: (v: number) => v.toFixed(3),
      note: '表观排序：多策略看似领先',
      multiColor: 'var(--accent-warning)',
      sysColor: 'var(--accent-positive)',
    },
    {
      label: '估计标准误 σ_SR',
      multi: 0.138,
      sys: 0.085,
      maxVal: 0.16,
      fmt: (v: number) => v.toFixed(3),
      note: '负偏肥尾使多策略误差棒宽 1.62 倍',
      multiColor: 'var(--accent-danger)',
      sysColor: 'var(--accent-positive)',
    },
    {
      label: '概率夏普 PSR(0.5)',
      multi: 94.3,
      sys: 97.8,
      maxVal: 100,
      fmt: (v: number) => `${v.toFixed(1)}%`,
      note: '95% 红线：多策略淘汰，系统化通过',
      threshold: 95,
      multiColor: 'var(--accent-danger)',
      sysColor: 'var(--accent-positive)',
    },
    {
      label: '最短验证年限 MinTRL',
      multi: 12.12,
      sys: 7.43,
      maxVal: 14,
      fmt: (v: number) => `${v.toFixed(2)} 年`,
      note: '多策略须多等 4.69 年方达 95% 置信',
      multiColor: 'var(--accent-danger)',
      sysColor: 'var(--accent-positive)',
    },
  ];

  return (
    <FigureStack>
      <FigureCard
        eyebrow="FIG 05-A · SHARPE NON-UNIQUENESS (96,551 DISTRIBUTIONS)"
        title="同为 SR = 1.0 的双高斯混合对照：温和双峰 vs 1.5% 深渊左尾"
        caption="仅看点估计夏普比率，左图两段皆在盈利区的温和策略与右图暗藏 1.5% 崩盘深渊的负偏策略得分完全相同（均为 1.00）。唯有检查偏度 γ₃ 与原始峰度 γ₄，才能在黑天鹅爆发前识破右图的尾部陷阱。"
        footnote="精确参数来自 Bailey & López de Prado [Doc05-PSR, p.17-19]；图中统计量由 twoGaussianMixtureMoments 实时闭式算出。"
      >
        <svg viewBox={`0 0 ${w1} ${h1}`} role="img" aria-label="同为夏普 1.0 的双高斯混合分布对比图">
          {/* Two cards */}
          <rect
            x={14}
            y={12}
            width={338}
            height={316}
            rx={10}
            fill="var(--bg-surface)"
            stroke="var(--border-subtle)"
          />
          <rect
            x={366}
            y={12}
            width={340}
            height={316}
            rx={10}
            fill="var(--bg-surface)"
            stroke="var(--border-subtle)"
          />

          {/* === LEFT: Mild Bimodal === */}
          <text x={28} y={36} fontSize={13} fontWeight={700} fill="var(--accent-positive)">
            A. 温和双正峰分布（SR = {mildMoments.sharpe.toFixed(2)}）
          </text>
          <text x={28} y={53} fontSize={11} fill="var(--ink-muted)">
            87.1% N(0.32, 0.05²) + 12.9% N(1.88, 0.05²)
          </text>

          {/* Zero line & X axis */}
          <line
            x1={lx(0)}
            y1={lBox.y0}
            x2={lx(0)}
            y2={lBox.y1}
            stroke="var(--chart-axis)"
            strokeDasharray="4 3"
          />
          <line
            x1={lBox.x0}
            y1={lBox.y1}
            x2={lBox.x1}
            y2={lBox.y1}
            stroke="var(--chart-axis)"
            strokeWidth={1.4}
          />
          {[0, 0.5, 1.0, 1.5, 2.0].map((xv) => (
            <text
              key={xv}
              x={lx(xv)}
              y={lBox.y1 + 16}
              textAnchor="middle"
              fontSize={10.5}
              fill="var(--ink-muted)"
            >
              {xv.toFixed(1)}
            </text>
          ))}

          {/* Mild density */}
          <polygon
            points={mildPts.join(' ')}
            fill="var(--accent-positive-soft)"
            stroke="var(--accent-positive)"
            strokeWidth={2.2}
          />
          <text
            x={lx(0.3237) + 12}
            y={lBox.y0 + 22}
            fontSize={11}
            fontWeight={700}
            fill="var(--accent-positive)"
          >
            主峰 +0.32（87.1%）
          </text>
          <text
            x={lx(1.8816)}
            y={ly(1.1) - 10}
            textAnchor="middle"
            fontSize={11}
            fontWeight={700}
            fill="var(--accent-positive)"
          >
            右峰 +1.88（12.9%）
          </text>

          {/* Moment stats pill box */}
          <rect
            x={28}
            y={258}
            width={310}
            height={56}
            rx={8}
            fill="var(--accent-positive-soft)"
            stroke="var(--accent-positive-border)"
          />
          <text x={40} y={278} fontSize={11.5} fontWeight={700} fill="var(--accent-positive)">
            SR = {mildMoments.sharpe.toFixed(2)} · 偏度 γ₃ = +{mildMoments.skewness.toFixed(2)} · 原始峰度 γ₄ = {mildMoments.rawKurtosis.toFixed(1)}
          </text>
          <text x={40} y={298} fontSize={11} fill="var(--ink-secondary)">
            双峰全部位于盈利正区，无左尾崩盘风险
          </text>

          {/* === RIGHT: Abyssal Left Tail === */}
          <text x={380} y={36} fontSize={13} fontWeight={700} fill="var(--accent-danger)">
            B. 暗藏 1.5% 深渊左尾（SR = {tailMoments.sharpe.toFixed(2)}）
          </text>
          <text x={380} y={53} fontSize={11} fill="var(--ink-muted)">
            98.5% N(+1.05, 0.05²) + 1.5% N(−5.0, 5.0²)
          </text>

          {/* Zero line & X axis */}
          <line
            x1={rx(0)}
            y1={rBox.y0}
            x2={rx(0)}
            y2={rBox.y1}
            stroke="var(--chart-axis)"
            strokeDasharray="4 3"
          />
          <line
            x1={rBox.x0}
            y1={rBox.y1}
            x2={rBox.x1}
            y2={rBox.y1}
            stroke="var(--chart-axis)"
            strokeWidth={1.4}
          />
          {[-15, -10, -5, 0, 2].map((xv) => (
            <text
              key={xv}
              x={rx(xv)}
              y={rBox.y1 + 16}
              textAnchor="middle"
              fontSize={10.5}
              fill={xv < 0 ? 'var(--accent-danger)' : 'var(--ink-muted)'}
            >
              {xv}
            </text>
          ))}

          {/* Amplified 1.5% left tail */}
          <polygon
            points={abyssPts.join(' ')}
            fill="var(--accent-danger-soft)"
            stroke="var(--accent-danger)"
            strokeWidth={2}
            strokeDasharray="4 2"
          />
          {/* Main calm peak */}
          <polygon
            points={calmPts.join(' ')}
            fill="var(--accent-primary-soft)"
            stroke="var(--accent-primary)"
            strokeWidth={2.2}
          />

          <text
            x={rx(1.05) - 6}
            y={rBox.y0 + 18}
            textAnchor="end"
            fontSize={11}
            fontWeight={700}
            fill="var(--accent-primary)"
          >
            98.5% 常态微盈 (+1.05)
          </text>
          <text
            x={rx(-7.5)}
            y={rBox.y1 - abyssTargetH - 18}
            textAnchor="middle"
            fontSize={11}
            fontWeight={700}
            fill="var(--accent-danger)"
          >
            1.5% 崩盘深渊 N(−5, 5²)
          </text>
          <text
            x={rx(-7.5)}
            y={rBox.y1 - abyssTargetH - 4}
            textAnchor="middle"
            fontSize={10}
            fill="var(--ink-muted)"
          >
            （左尾密度放大显示以便观察尾部跨度）
          </text>

          {/* Moment stats pill box */}
          <rect
            x={380}
            y={258}
            width={312}
            height={56}
            rx={8}
            fill="var(--accent-danger-soft)"
            stroke="var(--accent-danger-border)"
          />
          <text x={392} y={278} fontSize={11.5} fontWeight={700} fill="var(--accent-danger)">
            SR = {tailMoments.sharpe.toFixed(2)} · 偏度 γ₃ = {tailMoments.skewness.toFixed(1)} · 原始峰度 γ₄ = {tailMoments.rawKurtosis.toFixed(0)}
          </text>
          <text x={392} y={298} fontSize={11} fill="var(--ink-secondary)">
            点估计夏普盲视深渊；单次左尾即可抹平多年积累
          </text>
        </svg>
      </FigureCard>

      <FigureCard
        eyebrow="FIG 05-B · HFR 31 HEDGE FUNDS EMPIRICAL REVERSAL"
        title="HFR 31 个对冲基金实证逆转：高表观夏普如何败给干净分布"
        caption="左图：2000–2011 年 134 个月数据中，多策略表观夏普（1.252）虽高于系统化趋势（1.094），但负偏肥尾拉宽标准误，使其 PSR(0.5) 跌破 95% 淘汰，验明正身需 12.12 年。右图同步展示 2 年 SR=1.59 负偏基金的置信度坍塌与 Max PSR 自动分散效果。"
        footnote="数据来源：Bailey & López de Prado (2012) [Doc05-PSR, p.9–15, 36–44]，31 个 HFR 指数仅 9 个通过 PSR(0.5) ≥ 95%。"
      >
        <svg viewBox={`0 0 ${w2} ${h2}`} role="img" aria-label="HFR 31 个对冲基金实证逆转与 PSR 诊断图">
          {/* Left panel */}
          <rect
            x={12}
            y={10}
            width={444}
            height={346}
            rx={10}
            fill="var(--bg-surface)"
            stroke="var(--border-subtle)"
          />
          {/* Right panel */}
          <rect
            x={468}
            y={10}
            width={240}
            height={346}
            rx={10}
            fill="var(--bg-surface)"
            stroke="var(--border-subtle)"
          />

          <text x={26} y={33} fontSize={12.5} fontWeight={700} fill="var(--ink-primary)">
            A. 多策略 vs 系统化趋势（n = 134 月，SR* = 0.5）
          </text>

          {/* Legend */}
          <rect x={26} y={44} width={10} height={10} rx={2} fill="var(--accent-danger)" />
          <text x={40} y={53} fontSize={10.5} fill="var(--ink-secondary)">
            多策略（负偏肥尾 · 淘汰）
          </text>
          <rect x={218} y={44} width={10} height={10} rx={2} fill="var(--accent-positive)" />
          <text x={232} y={53} fontSize={10.5} fill="var(--ink-secondary)">
            系统化趋势（干净分布 · 通过）
          </text>

          {hfrMetrics.map((m, idx) => {
            const yBase = 70 + idx * 70;
            const barX0 = 66;
            const barMaxW = 308;
            const wMulti = (m.multi / m.maxVal) * barMaxW;
            const wSys = (m.sys / m.maxVal) * barMaxW;
            return (
              <g key={m.label}>
                {/* Stacked metric title (left) + explanatory subtitle (right), fully separated from bars below */}
                <text x={26} y={yBase + 11} fontSize={11.5} fontWeight={700} fill="var(--ink-primary)">
                  {m.label}
                </text>
                <text
                  x={442}
                  y={yBase + 11}
                  textAnchor="end"
                  fontSize={10}
                  fill="var(--ink-muted)"
                >
                  {m.note}
                </text>

                {/* Multi-strategy bar */}
                <text x={26} y={yBase + 30} fontSize={10} fill="var(--ink-secondary)">
                  多策略
                </text>
                <rect
                  x={barX0}
                  y={yBase + 20}
                  width={wMulti}
                  height={13}
                  rx={3}
                  fill={m.multiColor}
                />
                <text
                  x={barX0 + wMulti + 6}
                  y={yBase + 30}
                  fontSize={10.5}
                  fontWeight={700}
                  fill={m.multiColor}
                >
                  {m.fmt(m.multi)}
                </text>

                {/* Systematic bar */}
                <text x={26} y={yBase + 47} fontSize={10} fill="var(--ink-secondary)">
                  系统化
                </text>
                <rect
                  x={barX0}
                  y={yBase + 37}
                  width={wSys}
                  height={13}
                  rx={3}
                  fill={m.sysColor}
                />
                <text
                  x={barX0 + wSys + 6}
                  y={yBase + 47}
                  fontSize={10.5}
                  fontWeight={700}
                  fill={m.sysColor}
                >
                  {m.fmt(m.sys)}
                </text>

                {/* 95% threshold marker on PSR row */}
                {m.threshold !== undefined && (
                  <g>
                    <line
                      x1={barX0 + (m.threshold / m.maxVal) * barMaxW}
                      y1={yBase + 16}
                      x2={barX0 + (m.threshold / m.maxVal) * barMaxW}
                      y2={yBase + 53}
                      stroke="var(--ink-primary)"
                      strokeWidth={1.5}
                      strokeDasharray="3 2"
                    />
                    <text
                      x={barX0 + (m.threshold / m.maxVal) * barMaxW - 4}
                      y={yBase + 61}
                      textAnchor="end"
                      fontSize={9.5}
                      fontWeight={700}
                      fill="var(--ink-primary)"
                    >
                      95% 门禁线
                    </text>
                  </g>
                )}

                {idx < hfrMetrics.length - 1 && (
                  <line
                    x1={26}
                    y1={yBase + 65}
                    x2={442}
                    y2={yBase + 65}
                    stroke="var(--border-subtle)"
                  />
                )}
              </g>
            );
          })}

          {/* === RIGHT PANEL: 2-Year Fund Collapse & Max PSR === */}
          <text x={482} y={33} fontSize={12.5} fontWeight={700} fill="var(--ink-primary)">
            B. 非正态坍塌与组合优化
          </text>

          {/* Top box: 2-year SR=1.59 hedge fund */}
          <rect
            x={480}
            y={48}
            width={216}
            height={142}
            rx={8}
            fill="var(--bg-subtle)"
            stroke="var(--border-subtle)"
          />
          <text x={492} y={69} fontSize={11.5} fontWeight={700} fill="var(--ink-primary)">
            2 年期 SR = 1.59 负偏基金
          </text>
          <text x={492} y={85} fontSize={10.5} fill="var(--ink-muted)">
            γ₃ = −2.45 · γ₄ = 10.16（n = 24 月）
          </text>

          {/* 3 mini bars */}
          <text x={490} y={107} fontSize={10.5} fill="var(--ink-secondary)">
            正态假设
          </text>
          <rect x={546} y={97} width={68} height={12} rx={3} fill="var(--accent-primary)" />
          <text x={620} y={107} fontSize={10.5} fontWeight={700} fill="var(--accent-primary)">
            98.2%
          </text>

          <text x={490} y={131} fontSize={10.5} fill="var(--ink-secondary)">
            真实 PSR
          </text>
          <rect x={546} y={121} width={56} height={12} rx={3} fill="var(--accent-danger)" />
          <text x={608} y={131} fontSize={10.5} fontWeight={700} fill="var(--accent-danger)">
            91.3% 淘汰
          </text>

          <text x={490} y={155} fontSize={10.5} fill="var(--ink-secondary)">
            熬满 36 月
          </text>
          <rect x={546} y={145} width={64} height={12} rx={3} fill="var(--accent-positive)" />
          <text x={616} y={155} fontSize={10.5} fontWeight={700} fill="var(--accent-positive)">
            95.3% 通过
          </text>

          <text x={492} y={178} fontSize={10} fill="var(--ink-muted)">
            仅因负偏肥尾，验真周期延长 +50%
          </text>

          {/* Bottom box: 43,758 portfolio Max SR vs Max PSR */}
          <rect
            x={480}
            y={204}
            width={216}
            height={138}
            rx={8}
            fill="var(--accent-positive-soft)"
            stroke="var(--accent-positive-border)"
          />
          <text x={492} y={226} fontSize={11.5} fontWeight={700} fill="var(--accent-positive)">
            43,758 组合：Max SR vs Max PSR
          </text>
          <text x={492} y={248} fontSize={10.5} fontWeight={700} fill="var(--accent-danger)">
            Max SR（押注单一负偏 50%）：
          </text>
          <text x={492} y={264} fontSize={10.5} fill="var(--ink-secondary)">
            γ₃=−1.45 · γ₄=7.05 · 崩盘概率 17.4%
          </text>
          <text x={492} y={288} fontSize={10.5} fontWeight={700} fill="var(--accent-positive)">
            Max PSR（自动分散 5 风格 ≤30%）：
          </text>
          <text x={492} y={304} fontSize={10.5} fill="var(--ink-secondary)">
            γ₃=−0.23 · γ₄=2.96（近乎正态）
          </text>
          <text x={492} y={326} fontSize={10} fill="var(--ink-muted)">
            无需硬设上限即可自动驱逐尾部地雷
          </text>
        </svg>
      </FigureCard>
    </FigureStack>
  );
}
