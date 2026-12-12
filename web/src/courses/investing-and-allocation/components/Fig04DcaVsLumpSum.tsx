import { FigureCard, FigureStack } from '../../../shell/ui/FigureCard';
import { simulateDcaVsLumpSum } from '../math/dcaVsLumpSum';

export function Fig04DcaVsLumpSum() {
  // Figure 1 empirical bars strictly grounded in Vanguard-CA-2023 (p.4-6, p.10)
  const winRateRows = [
    {
      label: 'MSCI World（0% 现金利息）',
      sub: '1976–2022 · 1年期 vs 3个月CA',
      lsPct: 68.0,
      caPct: 32.0,
    },
    {
      label: 'MSCI World（含 3M 国库券息）',
      sub: '1976–2022 · 待投现金吃息',
      lsPct: 65.0,
      caPct: 35.0,
    },
    {
      label: '全球 9 大市场上沿（3–6月CA）',
      sub: '美/英/日/加/澳等9市场最高',
      lsPct: 73.7,
      caPct: 26.3,
    },
    {
      label: '全球 9 大市场下沿（3–6月CA）',
      sub: '9大市场最低仍显著超 50%',
      lsPct: 61.6,
      caPct: 38.4,
    },
  ];

  // Figure 2 right panel: exact tradeoff by deployment window computed via simulateDcaVsLumpSum
  const windows = [1, 3, 6, 12, 36];
  const windowRows = windows.map((m) => {
    const bull = simulateDcaVsLumpSum({
      totalCapital: 100_000,
      dcaMonths: m,
      horizonMonths: 36,
      cashYieldAnnual: 0.025,
      regime: 'bull-drift',
      lossAversionLambda: 2.5,
    });
    const crash = simulateDcaVsLumpSum({
      totalCapital: 100_000,
      dcaMonths: m,
      horizonMonths: 36,
      cashYieldAnnual: 0.025,
      regime: 'v-recovery',
      lossAversionLambda: 2.5,
    });
    const bullCapturePct = (bull.dca.terminalWealth / bull.lumpSum.terminalWealth) * 100;
    const crashDdSaved = Math.max(0, crash.lumpSum.maxDrawdownPct - crash.dca.maxDrawdownPct);
    return {
      months: m,
      label: m === 1 ? '1月 (LS)' : `${m} 个月`,
      idleCashPct: bull.averageIdleCashPct,
      bullCapturePct,
      crashDdSaved,
    };
  });

  return (
    <FigureStack>
      <FigureCard
        eyebrow="FIG 01 · VANGUARD GLOBAL WIN-RATE & TAIL PROTECTION (1976–2022)"
        title="Vanguard 跨市场实证胜率（一次性投入约 65%–68% vs 分批定投约 32%–35%）"
        caption="在 1976–2022 年 MSCI World 与全球 9 大市场中，一次性全投（LS）在约三分之二的历史窗口跑赢分批建仓（CA），中位 1 年终值多赚 +$2,360（+2.2%）；仅在最差第 5 百分位崩盘年份，分批建仓依靠待投现金垫多护住约 $2,959 本金。"
        footnote="实证数据：100% 股票 $100,000 1 年期滚动窗口，LS 中位 $111,940 vs CA $109,580；第 5 百分位 CA $85,906 vs LS $82,947。来源：[Vanguard-CA-2023, p.4-6, p.10]。"
      >
        <svg
          viewBox="0 0 720 318"
          role="img"
          aria-label="左侧为Vanguard跨市场一次性投入与分批定投胜率堆叠柱状图，右侧为中位市场收益与第5百分位崩盘尾部留存金额对比"
        >
          {/* LEFT PANEL: Stacked Win-Rate Bars */}
          <rect
            x="14"
            y="14"
            width="430"
            height="290"
            rx="10"
            fill="var(--bg-surface)"
            stroke="var(--border-subtle)"
            strokeWidth="1"
          />
          <text x="28" y="36" fontSize="12" fontWeight="700" fill="var(--ink-primary)">
            A. 历史滚动 1 年期胜率：一次性全投 (LS) vs 分批建仓 (CA)
          </text>

          {/* 50% vertical divider */}
          <line
            x1={28 + 201}
            y1="48"
            x2={28 + 201}
            y2="270"
            stroke="var(--ink-primary)"
            strokeWidth="1.2"
            strokeDasharray="4 3"
          />
          <text x={28 + 201} y="286" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="var(--ink-muted)">
            50% 均势线
          </text>

          {winRateRows.map((row, idx) => {
            const y = 56 + idx * 54;
            const totalW = 402;
            const lsW = (row.lsPct / 100) * totalW;
            const caW = totalW - lsW;
            return (
              <g key={row.label}>
                <text x="28" y={y + 11} fontSize="11.5" fontWeight="700" fill="var(--ink-primary)">
                  {row.label}
                </text>
                <text x="430" y={y + 11} textAnchor="end" fontSize="10.5" fill="var(--ink-muted)">
                  {row.sub}
                </text>
                <rect x="28" y={y + 18} width={lsW} height="22" rx="4" fill="var(--accent-primary)" />
                <text
                  x={28 + lsW / 2}
                  y={y + 33}
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="700"
                  fill="var(--badge-solid-fg)"
                >
                  LS 胜 {row.lsPct.toFixed(1)}%
                </text>
                <rect x={28 + lsW + 2} y={y + 18} width={Math.max(20, caW - 2)} height="22" rx="4" fill="var(--accent-warning-soft)" stroke="var(--accent-warning-border)" />
                <text
                  x={28 + lsW + caW / 2}
                  y={y + 33}
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="700"
                  fill="var(--accent-warning)"
                >
                  CA {row.caPct.toFixed(1)}%
                </text>
              </g>
            );
          })}

          {/* RIGHT PANEL: Median vs 5th-Percentile Tail ($100k) */}
          <rect
            x="456"
            y="14"
            width="250"
            height="290"
            rx="10"
            fill="var(--bg-surface)"
            stroke="var(--border-subtle)"
            strokeWidth="1"
          />
          <text x="470" y="36" fontSize="12" fontWeight="700" fill="var(--ink-primary)">
            B. $100k 一年终值：常态 vs 尾部
          </text>

          {/* Block 1: Median Market */}
          <rect
            x="468"
            y="52"
            width="226"
            height="108"
            rx="8"
            fill="var(--accent-primary-soft)"
            stroke="var(--accent-primary-border)"
            strokeWidth="1.2"
          />
          <text x="480" y="72" fontSize="11.5" fontWeight="700" fill="var(--accent-primary)">
            中位年份（LS 领先 +$2,360）
          </text>
          <text x="480" y="94" fontSize="11" fill="var(--ink-secondary)">
            一次性全投 LS
          </text>
          <text x="682" y="94" textAnchor="end" fontSize="11.5" fontWeight="700" fill="var(--accent-primary)">
            $111,940
          </text>
          <rect x="480" y="100" width="202" height="10" rx="3" fill="var(--accent-primary)" />

          <text x="480" y="128" fontSize="11" fill="var(--ink-secondary)">
            3 个月分批 CA
          </text>
          <text x="682" y="128" textAnchor="end" fontSize="11.5" fontWeight="700" fill="var(--ink-primary)">
            $109,580
          </text>
          <rect x="480" y="134" width={202 * (109580 / 111940)} height="10" rx="3" fill="var(--accent-warning)" />

          {/* Block 2: Worst 5th Percentile Crash */}
          <rect
            x="468"
            y="174"
            width="226"
            height="116"
            rx="8"
            fill="var(--accent-warning-soft)"
            stroke="var(--accent-warning-border)"
            strokeWidth="1.2"
          />
          <text x="480" y="194" fontSize="11.5" fontWeight="700" fill="var(--accent-warning)">
            最差第 5 百分位（CA 多护 $2,959）
          </text>
          <text x="480" y="216" fontSize="11" fill="var(--ink-secondary)">
            3 个月分批 CA
          </text>
          <text x="682" y="216" textAnchor="end" fontSize="11.5" fontWeight="700" fill="var(--accent-positive)">
            $85,906
          </text>
          <rect x="480" y="222" width={202 * (85906 / 100000)} height="10" rx="3" fill="var(--accent-positive)" />

          <text x="480" y="250" fontSize="11" fill="var(--ink-secondary)">
            一次性全投 LS
          </text>
          <text x="682" y="250" textAnchor="end" fontSize="11.5" fontWeight="700" fill="var(--accent-danger)">
            $82,947
          </text>
          <rect x="480" y="256" width={202 * (82947 / 100000)} height="10" rx="3" fill="var(--accent-danger)" />
          <text x="480" y="281" fontSize="10.5" fill="var(--ink-muted)">
            CA 本质是用 ~2% 期望收益买尾部缓冲
          </text>
        </svg>
      </FigureCard>

      <FigureCard
        eyebrow="FIG 02 · EXPECTED RETURN VS LOSS-AVERSION DECISION MATRIX"
        title="期望收益 vs 左尾遗憾厌恶的决策权衡象限与建仓期长度边界"
        caption="在 Kahneman-Tversky 损失厌恶系数 λ = 2.50 下，3–6 个月限期分批（CA）凭借削减入场即跌的心理冲击，令确定性等价回报反超一次投入（1.0102 vs 1.0100）；但若拖延至 24–36 个月，建仓期平均有近一半本金闲置场外，牛市复利大幅缩水。"
        footnote="右侧数据由 simulateDcaVsLumpSum() 在 36 个月视野、2.5% 现金利息下实时推演；前景理论参数 λ = 2.50, γ = 6 引自 [Vanguard-CA-2023, p.7-9]。"
      >
        <svg
          viewBox="0 0 720 338"
          role="img"
          aria-label="左侧为期望收益与左尾损失厌恶决策权衡四象限图，右侧为1个月至36个月建仓周期的平均闲置现金与牛市终值留存对比表图"
        >
          {/* LEFT PANEL: 2x2 Decision Quadrant */}
          <rect
            x="14"
            y="14"
            width="408"
            height="310"
            rx="10"
            fill="var(--bg-surface)"
            stroke="var(--border-subtle)"
            strokeWidth="1"
          />
          <text x="28" y="36" fontSize="12" fontWeight="700" fill="var(--ink-primary)">
            A. 建仓策略权衡象限（期望收益 vs 损失厌恶 λ）
          </text>

          {/* Axes labels */}
          <text x="218" y="55" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="var(--accent-danger)">
            ▲ 建仓期过长（24–36 个月 / 长期空仓观望）
          </text>
          <text x="218" y="314" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="var(--accent-primary)">
            ▼ 快速入场（1 个月全投 ～ 3–6 个月限期分批）
          </text>

          {/* Top-Left & Top-Right combined Danger Zone */}
          <rect
            x="28"
            y="64"
            width="380"
            height="86"
            rx="8"
            fill="var(--accent-danger-soft)"
            stroke="var(--accent-danger-border)"
            strokeWidth="1.3"
          />
          <text x="218" y="86" textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--accent-danger)">
            高现金拖累禁区（24–36 个月超长分批 / 永久空仓）
          </text>
          <text x="218" y="106" textAnchor="middle" fontSize="11" fill="var(--ink-secondary)">
            平均 (N−1)/(2N) ≈ 49% 资金长期闲置场外，错失复利
          </text>
          <text x="218" y="125" textAnchor="middle" fontSize="10.5" fill="var(--ink-muted)">
            即便每次买在阶段高点，长期留在场内仍常胜过全程空仓
          </text>

          {/* Horizontal midline */}
          <line x1="28" y1="162" x2="408" y2="162" stroke="var(--chart-axis)" strokeWidth="1.2" strokeDasharray="4 3" />

          {/* Bottom-Left: Low Loss Aversion -> Lump Sum Optimal */}
          <rect
            x="28"
            y="174"
            width="184"
            height="122"
            rx="8"
            fill="var(--accent-primary-soft)"
            stroke="var(--accent-primary-border)"
            strokeWidth="1.4"
          />
          <text x="120" y="195" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="var(--accent-primary)">
            低损失厌恶 (λ ≈ 1.0)
          </text>
          <text x="120" y="214" textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--ink-primary)">
            一次性全投（LS）
          </text>
          <text x="120" y="236" textAnchor="middle" fontSize="10.5" fill="var(--ink-secondary)">
            • 65%–68% 历史胜率占优
          </text>
          <text x="120" y="254" textAnchor="middle" fontSize="10.5" fill="var(--ink-secondary)">
            • 零闲置现金拖累
          </text>
          <text x="120" y="272" textAnchor="middle" fontSize="10.5" fill="var(--ink-secondary)">
            • 适合工薪月投及高承受者
          </text>

          {/* Bottom-Right: High Loss Aversion -> Phased 3-6M CA */}
          <rect
            x="224"
            y="174"
            width="184"
            height="122"
            rx="8"
            fill="var(--accent-positive-soft)"
            stroke="var(--accent-positive-border)"
            strokeWidth="1.4"
          />
          <text x="316" y="195" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="var(--accent-positive)">
            强损失厌恶 (λ ≥ 2.5)
          </text>
          <text x="316" y="214" textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--ink-primary)">
            3–6 月限期分批（CA）
          </text>
          <text x="316" y="236" textAnchor="middle" fontSize="10.5" fill="var(--ink-secondary)">
            • CER 反超：1.0102 &gt; 1.0100
          </text>
          <text x="316" y="254" textAnchor="middle" fontSize="10.5" fill="var(--ink-secondary)">
            • 买防谷底恐慌割肉保险
          </text>
          <text x="316" y="272" textAnchor="middle" fontSize="10.5" fill="var(--ink-secondary)">
            • 上限 12 月，待投资金吃息
          </text>

          {/* RIGHT PANEL: Deployment Window Quantitative Comparison */}
          <rect
            x="434"
            y="14"
            width="272"
            height="310"
            rx="10"
            fill="var(--bg-surface)"
            stroke="var(--border-subtle)"
            strokeWidth="1"
          />
          <text x="448" y="36" fontSize="12" fontWeight="700" fill="var(--ink-primary)">
            B. 建仓期长度定量权衡（3 年视野）
          </text>
          <text x="448" y="54" fontSize="10.5" fill="var(--ink-muted)">
            牛市终值留存率（相对 LS）与闪崩回撤缓冲
          </text>

          {windowRows.map((row, idx) => {
            const y = 70 + idx * 48;
            const isSweet = row.months === 3 || row.months === 6;
            const isBad = row.months === 36;
            const capBarW = ((row.bullCapturePct - 75) / 26) * 140;
            const barColor = isBad
              ? 'var(--accent-danger)'
              : isSweet
                ? 'var(--accent-positive)'
                : 'var(--accent-primary)';
            return (
              <g key={row.months}>
                <rect
                  x="446"
                  y={y - 2}
                  width="248"
                  height="42"
                  rx="6"
                  fill={isSweet ? 'var(--accent-positive-soft)' : isBad ? 'var(--accent-danger-soft)' : 'var(--bg-subtle)'}
                />
                <text x="454" y={y + 14} fontSize="11.5" fontWeight="700" fill={barColor}>
                  {row.label}
                </text>
                <text x="686" y={y + 14} textAnchor="end" fontSize="10.5" fill="var(--ink-secondary)">
                  闲置现金 {row.idleCashPct.toFixed(0)}% · 闪崩少跌 {row.crashDdSaved.toFixed(1)}pp
                </text>
                <rect x="454" y={y + 22} width="144" height="10" rx="3" fill="var(--bg-surface)" />
                <rect x="454" y={y + 22} width={Math.max(8, Math.min(144, capBarW))} height="10" rx="3" fill={barColor} />
                <text x="686" y={y + 31} textAnchor="end" fontSize="10.5" fontWeight="700" fill="var(--ink-primary)">
                  牛市留存 {row.bullCapturePct.toFixed(1)}%
                </text>
              </g>
            );
          })}

          <text x="570" y="314" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="var(--accent-positive)">
            3–6 个月分批：留住 ≥95% 牛市复利并缓释闪崩冲击
          </text>
        </svg>
      </FigureCard>
    </FigureStack>
  );
}
