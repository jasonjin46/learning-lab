import { FigureCard, FigureStack } from '../../../shell/ui/FigureCard';
import {
  analyzeCyclicalPeTrap,
  MULTIPLE_TRAP_CANDIDATES,
  RYDER_TRUCKING_BENCHMARK,
} from '../math/relativeMultiples';

// Synchronized 8-year cyclical shipping cycle anchored to MULTIPLE_TRAP_CANDIDATES[0]
// Peak at Year 4: Stock Price = $48, EPS = $10.0 -> Headline PE = 4.8x vs Normalized PE ($48 / $2.5) = 19.2x
const CYCLE_CANDIDATE = MULTIPLE_TRAP_CANDIDATES[0];
const CYCLE_CHECK = analyzeCyclicalPeTrap(
  CYCLE_CANDIDATE.pricePerShare,
  CYCLE_CANDIDATE.reportedEps,
  CYCLE_CANDIDATE.normalizedEps,
  1.0,
);

const CYCLE_SERIES = [
  { year: 'Y1', stage: '复苏', eps: 1.5, price: 24 },
  { year: 'Y2', stage: '扩张', eps: 2.5, price: 33 },
  { year: 'Y3', stage: '过热', eps: 5.5, price: 44 },
  { year: 'Y4', stage: '景气顶点', eps: 10.0, price: 48 },
  { year: 'Y5', stage: '见顶回落', eps: 5.0, price: 38 },
  { year: 'Y6', stage: '盈利腰斩', eps: 1.8, price: 29 },
  { year: 'Y7', stage: '行业谷底', eps: 1.0, price: 25 },
  { year: 'Y8', stage: '回归常态', eps: 2.5, price: 32 },
].map((pt) => ({
  ...pt,
  pe: pt.price / pt.eps,
  normPe: pt.price / CYCLE_CANDIDATE.normalizedEps,
}));

export function Fig08MultiplesTrap() {
  // Chart 2: Dual-panel synchronized chart (Top = EPS, Bottom = Headline P/E)
  const xL = 70;
  const xR = 678;
  const xAt = (i: number) => xL + (i / (CYCLE_SERIES.length - 1)) * (xR - xL);

  // Top panel (EPS: 0..12)
  const epsT = 40;
  const epsB = 148;
  const yEps = (v: number) => epsB - (v / 12) * (epsB - epsT);

  // Bottom panel (PE: 0..28)
  const peT = 186;
  const peB = 294;
  const yPe = (v: number) => peB - (v / 28) * (peB - peT);

  const epsPts = CYCLE_SERIES.map((d, i) => `${xAt(i).toFixed(1)},${yEps(d.eps).toFixed(1)}`).join(' ');
  const pePts = CYCLE_SERIES.map((d, i) => `${xAt(i).toFixed(1)},${yPe(d.pe).toFixed(1)}`).join(' ');
  const peakIdx = 3;
  const troughIdx = 6;

  return (
    <FigureStack>
      <FigureCard
        eyebrow="FIG 08-A · FOUR MULTIPLES & COMPANION VARIABLES MATRIX"
        title="四大估值倍数与核心伴生变量对照矩阵（DCF 导出与求偿权对齐）"
        caption="每个倍数都是简写版 DCF：脱离核心伴生变量横向比高低极易踩坑。前三种倍数的分子与分母均属股权口径，EV/EBITDA 属全体资本口径，在无税 MM 基线下不受债务杠杆切分干扰。"
        footnote="2026-01 全美 5,994 家公司 P/E 实证：逾 50% 亏损无 P/E，算术平均被微利极值推高至 72.19x，行业对标须取中位数 18.65x。[REL2, p.7-55, p.73-77]"
      >
        <svg viewBox="0 0 720 348" role="img" aria-label="四大估值倍数与核心伴生变量对照矩阵">
          {/* Top Claim Consistency Banner */}
          <rect
            x="18"
            y="14"
            width="684"
            height="28"
            rx="7"
            fill="var(--bg-subtle)"
            stroke="var(--border-strong)"
          />
          <text x="360" y="32" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="var(--ink-primary)">
            求偿权一致红线：股权倍数（股权市值 ÷ 股东指标）不可与全资本倍数（EV ÷ 全资本指标）混除
          </text>

          {[
            {
              title: 'P/E · 市盈率',
              claim: '股权口径（市值 ÷ 净利润）',
              formula: 'Justified P/E = Payout·(1+g) / (Ke − g)',
              companion: '核心伴生变量：增速 g · 风险 Ke · ROE',
              trap1: '陷阱：周期顶点暴利压低表面 P/E',
              trap2: '例：海运 A 峰值 4.8x → 正常化 19.2x',
              accent: 'var(--accent-primary)',
              soft: 'var(--accent-primary-soft)',
              border: 'var(--accent-primary-border)',
            },
            {
              title: 'P/B · 市净率',
              claim: '股权口径（市值 ÷ 账面净资产）',
              formula: 'Justified P/B = (ROE − g) / (Ke − g)',
              companion: '核心伴生变量：ROE（决定是否应 > 1x）',
              trap1: '陷阱：ROE 长期低于股权成本 Ke 时',
              trap2: '低 P/B 并非低估，而是资本回报持续受损',
              accent: 'var(--accent-positive)',
              soft: 'var(--accent-positive-soft)',
              border: 'var(--accent-positive-border)',
            },
            {
              title: 'P/S · 市销率',
              claim: '股权口径（市值 ÷ 营业收入）',
              formula: 'Justified P/S = NetMargin × Justified P/E',
              companion: '核心伴生变量：净利率（Net Margin）',
              trap1: '陷阱：脱离净利率盲比低 P/S 极易高买',
              trap2: '例：0.5% 微利股 0.45x P/S 等价于 90x P/E',
              accent: 'var(--accent-warning)',
              soft: 'var(--accent-warning-soft)',
              border: 'var(--accent-warning-border)',
            },
            {
              title: 'EV/EBITDA · 企业价值倍数',
              claim: '全资本口径（EV ÷ EBITDA）',
              formula: 'EV/EBITDA = [FCFF/EBITDA·(1+g)] / (WACC − g)',
              companion: '核心伴生变量：ROIC / 维护性 CapEx 再投资率',
              trap1: `陷阱：忽略重资产持续换新 CapEx 消耗`,
              trap2: `例：Ryder ${RYDER_TRUCKING_BENCHMARK.reportedEvToEbitda.toFixed(2)}x vs 行业 ${RYDER_TRUCKING_BENCHMARK.industryAvgEvToEbitda}x 实为重置负担`,
              accent: 'var(--accent-purple)',
              soft: 'var(--accent-purple-soft)',
              border: 'var(--border-strong)',
            },
          ].map((card, i) => {
            const col = i % 2;
            const row = Math.floor(i / 2);
            const x = 18 + col * 348;
            const y = 54 + row * 144;
            const w = 336;
            const h = 132;

            return (
              <g key={card.title}>
                <rect
                  x={x}
                  y={y}
                  width={w}
                  height={h}
                  rx="10"
                  fill="var(--bg-surface)"
                  stroke={card.border}
                  strokeWidth="1.5"
                />
                <rect x={x} y={y} width={w} height="30" rx="10" fill={card.soft} />
                <rect x={x} y={y + 18} width={w} height="12" fill={card.soft} />
                <text x={x + 14} y={y + 20} fontSize="12.5" fontWeight="700" fill={card.accent}>
                  {card.title}
                </text>
                <text x={x + w - 12} y={y + 20} textAnchor="end" fontSize="10.2" fill="var(--ink-secondary)">
                  {card.claim}
                </text>

                <rect
                  x={x + 12}
                  y={y + 39}
                  width={w - 24}
                  height="24"
                  rx="5"
                  fill="var(--chart-surface)"
                  stroke="var(--border-strong)"
                />
                <text x={x + 20} y={y + 55} fontSize="10.3" fontWeight="600" fill="var(--ink-primary)">
                  {card.formula}
                </text>

                <text x={x + 14} y={y + 84} fontSize="11.2" fontWeight="700" fill={card.accent}>
                  {card.companion}
                </text>
                <text x={x + 14} y={y + 104} fontSize="10.5" fill="var(--ink-secondary)">
                  {card.trap1}
                </text>
                <text x={x + 14} y={y + 120} fontSize="10.5" fill="var(--ink-muted)">
                  {card.trap2}
                </text>
              </g>
            );
          })}
        </svg>
      </FigureCard>

      <FigureCard
        eyebrow="FIG 08-B · CYCLICAL LOW-PE PEAK TRAP CURVE"
        title="强周期股景气顶点的“低 PE 陷阱”：盈利见顶时 PE 最低，盈利腰斩时 PE 飙升"
        caption={`以海运周期巨头 A（峰值 EPS $${CYCLE_CHECK.peakEps.toFixed(1)}、中周期正常 EPS $${CYCLE_CHECK.midCycleEps.toFixed(1)}）为例：Y4 景气顶点股价升至 $${CYCLE_CHECK.stockPrice} 时，分母暴涨反而将表面 P/E 压低至 ${CYCLE_CHECK.peakPe.toFixed(1)}x，但正常化 P/E 已达 ${CYCLE_CHECK.normalizedPe.toFixed(1)}x；随后盈利回落至谷底 $1.0，即便股价近乎腰斩，表面 P/E 却反向飙升至 ${CYCLE_SERIES[troughIdx].pe.toFixed(1)}x。`}
        footnote="周期股估值原则：切忌用单年峰值盈利算 P/E；应改用跨越完整周期的正常化盈利（Normalized Earnings）并核查全周期 ROIC vs WACC。[DCF1, p.343; REL2]"
      >
        <svg viewBox="0 0 720 344" role="img" aria-label="强周期股每股盈利与市盈率反向周期曲线图">
          {/* Top Panel Title */}
          <text x={xL} y="24" fontSize="12" fontWeight="700" fill="var(--accent-primary)">
            上轨：每股盈利 EPS（美元）周期波动
          </text>
          <text x={xR} y="24" textAnchor="end" fontSize="10.8" fill="var(--ink-muted)">
            虚线 = 中周期正常化 EPS（$2.5）
          </text>

          {/* Peak Danger Band across both panels */}
          <rect
            x={xAt(peakIdx) - 24}
            y={epsT}
            width="48"
            height={peB - epsT}
            rx="6"
            fill="var(--accent-danger-soft)"
            opacity="0.65"
          />

          {/* Top Panel Gridlines */}
          {[0, 5, 10].map((v) => (
            <g key={v}>
              <line
                x1={xL}
                y1={yEps(v)}
                x2={xR}
                y2={yEps(v)}
                stroke={v === 0 ? 'var(--chart-axis)' : 'var(--chart-grid)'}
                strokeWidth={v === 0 ? 1.4 : 1}
                strokeDasharray={v === 0 ? undefined : '3 3'}
              />
              <text x={xL - 10} y={yEps(v) + 4} textAnchor="end" fontSize="10.8" fill="var(--ink-muted)">
                ${v}
              </text>
            </g>
          ))}
          {/* Mid-cycle EPS reference line */}
          <line
            x1={xL}
            y1={yEps(CYCLE_CANDIDATE.normalizedEps)}
            x2={xR}
            y2={yEps(CYCLE_CANDIDATE.normalizedEps)}
            stroke="var(--accent-positive)"
            strokeWidth="1.5"
            strokeDasharray="5 4"
          />
          <text
            x={xR - 4}
            y={yEps(CYCLE_CANDIDATE.normalizedEps) - 5}
            textAnchor="end"
            fontSize="10.2"
            fontWeight="600"
            fill="var(--accent-positive)"
          >
            中周期正常 EPS = $2.5
          </text>

          {/* EPS Polyline */}
          <polyline fill="none" stroke="var(--accent-primary)" strokeWidth="2.8" points={epsPts} />
          {CYCLE_SERIES.map((d, i) => (
            <g key={`eps-${d.year}`}>
              <circle
                cx={xAt(i)}
                cy={yEps(d.eps)}
                r={i === peakIdx || i === troughIdx ? 5 : 3.8}
                fill="var(--bg-surface)"
                stroke={i === peakIdx ? 'var(--accent-danger)' : 'var(--accent-primary)'}
                strokeWidth="2.3"
              />
              {(i === peakIdx || i === troughIdx || i === 1) && (
                <text
                  x={xAt(i)}
                  y={yEps(d.eps) - 9}
                  textAnchor="middle"
                  fontSize="10.8"
                  fontWeight="700"
                  fill={i === peakIdx ? 'var(--accent-danger)' : 'var(--accent-primary)'}
                >
                  ${d.eps.toFixed(1)}
                </text>
              )}
            </g>
          ))}

          {/* Bottom Panel Title */}
          <text x={xL} y="174" fontSize="12" fontWeight="700" fill="var(--accent-danger)">
            下轨：表观市盈率 P/E（= 当年股价 ÷ 当年 EPS）反向波动
          </text>
          <text x={xR} y="174" textAnchor="end" fontSize="10.8" fill="var(--ink-muted)">
            虚线 = 顶点正常化 P/E（19.2x）
          </text>

          {/* Bottom Panel Gridlines */}
          {[0, 10, 20].map((v) => (
            <g key={v}>
              <line
                x1={xL}
                y1={yPe(v)}
                x2={xR}
                y2={yPe(v)}
                stroke={v === 0 ? 'var(--chart-axis)' : 'var(--chart-grid)'}
                strokeWidth={v === 0 ? 1.4 : 1}
                strokeDasharray={v === 0 ? undefined : '3 3'}
              />
              <text x={xL - 10} y={yPe(v) + 4} textAnchor="end" fontSize="10.8" fill="var(--ink-muted)">
                {v}x
              </text>
            </g>
          ))}
          <line
            x1={xL}
            y1={yPe(CYCLE_CHECK.normalizedPe)}
            x2={xR}
            y2={yPe(CYCLE_CHECK.normalizedPe)}
            stroke="var(--accent-warning)"
            strokeWidth="1.4"
            strokeDasharray="5 4"
          />

          {/* PE Polyline */}
          <polyline fill="none" stroke="var(--accent-danger)" strokeWidth="2.8" points={pePts} />
          {CYCLE_SERIES.map((d, i) => (
            <g key={`pe-${d.year}`}>
              <circle
                cx={xAt(i)}
                cy={yPe(d.pe)}
                r={i === peakIdx || i === troughIdx ? 5 : 3.8}
                fill="var(--bg-surface)"
                stroke="var(--accent-danger)"
                strokeWidth="2.3"
              />
              {(i === peakIdx || i === troughIdx || i === 4) && (
                <text
                  x={xAt(i)}
                  y={i === peakIdx ? yPe(d.pe) - 10 : yPe(d.pe) - 9}
                  textAnchor="middle"
                  fontSize="10.8"
                  fontWeight="700"
                  fill="var(--accent-danger)"
                >
                  {d.pe.toFixed(1)}x
                </text>
              )}
              <text
                x={xAt(i)}
                y={peB + 17}
                textAnchor="middle"
                fontSize="11"
                fontWeight={i === peakIdx || i === troughIdx ? 700 : 500}
                fill={i === peakIdx ? 'var(--accent-danger)' : 'var(--ink-primary)'}
              >
                {d.year}
              </text>
              <text
                x={xAt(i)}
                y={peB + 32}
                textAnchor="middle"
                fontSize="10"
                fill="var(--ink-muted)"
              >
                {d.stage}
              </text>
            </g>
          ))}

          {/* Callout Box at Y4 Peak */}
          <rect
            x={xAt(peakIdx) + 30}
            y={epsT + 6}
            width="216"
            height="46"
            rx="7"
            fill="var(--bg-surface)"
            stroke="var(--accent-danger-border)"
            strokeWidth="1.4"
          />
          <text x={xAt(peakIdx) + 42} y={epsT + 25} fontSize="11" fontWeight="700" fill="var(--accent-danger)">
            Y4 景气顶点：表面 PE 最低（4.8x）
          </text>
          <text x={xAt(peakIdx) + 42} y={epsT + 42} fontSize="10.4" fill="var(--ink-secondary)">
            按正常 EPS $2.5 还原实为 19.2x 高估
          </text>

          {/* Callout Box at Y7 Trough */}
          <line
            x1="530"
            y1={yPe(CYCLE_SERIES[troughIdx].pe)}
            x2={xAt(troughIdx) - 8}
            y2={yPe(CYCLE_SERIES[troughIdx].pe)}
            stroke="var(--accent-warning)"
            strokeWidth="1.3"
            strokeDasharray="3 3"
          />
          <rect
            x="362"
            y={peT - 4}
            width="168"
            height="36"
            rx="7"
            fill="var(--bg-surface)"
            stroke="var(--accent-warning-border)"
          />
          <text x="374" y={peT + 11} fontSize="10.5" fontWeight="700" fill="var(--accent-warning)">
            Y7 行业谷底：PE 飙至 25.0x
          </text>
          <text x="374" y={peT + 26} fontSize="10" fill="var(--ink-secondary)">
            分母塌陷所致，未必最贵
          </text>
        </svg>
      </FigureCard>
    </FigureStack>
  );
}
