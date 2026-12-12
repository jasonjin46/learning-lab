import { FigureCard, FigureStack } from '../../../shell/ui/FigureCard';
import {
  estimateCrowdingOut,
  keynesianMultiplier,
  simulateDebtToGdp,
} from '../math/fiscalDebtDynamics';

export function Fig08FiscalDebt() {
  // Figure 1: Exact 10-year Debt/GDP trajectories matching lesson08 rigorousBasis
  const snowballDeficit = simulateDebtToGdp(1.0, 0.05, 0.02, 0.03, 10); // 100% -> 167.92%
  const snowballZeroPb = simulateDebtToGdp(1.0, 0.05, 0.02, 0.0, 10); // 100% -> 133.63%
  const stabPb = snowballZeroPb.stabilizingPrimaryBalance; // -0.029411... (-2.94% surplus)
  const stabilized = simulateDebtToGdp(1.0, 0.05, 0.02, stabPb, 10); // 100% -> 100.00%
  const postwarBonus = simulateDebtToGdp(1.0, 0.01, 0.04, 0.01, 10); // 100% -> 83.42%

  const pL = 62;
  const pR = 504;
  const pT = 36;
  const pB = 258;
  const pW = pR - pL;
  const pH = pB - pT;

  const xOfYr = (yr: number) => pL + (yr / 10) * pW;
  const yOfD = (dPct: number) => pB - ((dPct - 70) / (180 - 70)) * pH;

  const toPoly = (sim: ReturnType<typeof simulateDebtToGdp>) =>
    sim.trajectory.map((pt) => `${xOfYr(pt.year).toFixed(1)},${yOfD(pt.debtToGdp * 100).toFixed(1)}`).join(' ');

  // Figure 2: Multiplier rounds (Table B6) & Crowding-out comparison (+3% GDP deficit)
  const multB6 = keynesianMultiplier(0.9, 0.3, 0.1, 'pre-tax', 8);
  const zlbCrowd = estimateCrowdingOut(3.0, 'recession-zlb', 0.3);
  const fullCrowd = estimateCrowdingOut(3.0, 'full-employment', 0.3);

  const roundsShow = multB6.roundByRoundSeries.slice(0, 6);

  return (
    <FigureStack>
      <FigureCard
        eyebrow="FIG 01 · DEBT-TO-GDP DYNAMICS (r VS g SNOWBALL)"
        title="债务 / GDP 动力学方程轨迹：r > g 滚雪球发散 vs r < g 自然收敛"
        caption={
          <>
            从初始债务率 <span className="mono">d₀ = 100%</span> 出发，当{' '}
            <span className="mono">r = 5% &gt; g = 2%</span> 时，即便基本赤字归零（
            <span className="mono">pb = 0%</span>），10 年后仍自动滚升至{' '}
            <span className="mono">{(snowballZeroPb.terminalDebtToGdp * 100).toFixed(2)}%</span>；若叠加{' '}
            <span className="mono">+3%</span> 基本赤字则飙至{' '}
            <span className="mono">{(snowballDeficit.terminalDebtToGdp * 100).toFixed(2)}%</span>，须挤出{' '}
            <span className="mono">{Math.abs(stabPb * 100).toFixed(2)}%</span> 基本盈余才能持平。相反在{' '}
            <span className="mono">r = 1% &lt; g = 4%</span> 红利区，连年{' '}
            <span className="mono">+1%</span> 基本赤字反将债率降至{' '}
            <span className="mono">{(postwarBonus.terminalDebtToGdp * 100).toFixed(2)}%</span>。
          </>
        }
        footnote="方程：Δd_t = ((r − g)/(1 + g))·d_{t−1} + pb（pb > 0 为基本赤字，pb < 0 为基本盈余）。计算引擎：simulateDebtToGdp()。来源：[Doc03-OpenStax-Macro3e, p.435, 447, 450, 460]。"
      >
        <svg
          viewBox="0 0 720 316"
          role="img"
          aria-label="初始债务率100%在未来10年不同r与g及基本赤字组合下的演化轨迹图"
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

          {/* Horizontal shading: above 100% warning tint vs below 100% positive tint */}
          <rect
            x={pL}
            y={pT}
            width={pW}
            height={yOfD(100) - pT}
            fill="var(--accent-danger-soft)"
            opacity="0.28"
          />
          <rect
            x={pL}
            y={yOfD(100)}
            width={pW}
            height={pB - yOfD(100)}
            fill="var(--accent-positive-soft)"
            opacity="0.32"
          />

          {/* Y grid & ticks */}
          {[80, 100, 120, 140, 160, 180].map((v) => (
            <g key={v}>
              <line
                x1={pL}
                y1={yOfD(v)}
                x2={pR}
                y2={yOfD(v)}
                stroke={v === 100 ? 'var(--border-strong)' : 'var(--chart-grid)'}
                strokeWidth={v === 100 ? '1.3' : '1'}
              />
              <text
                x={pL - 8}
                y={yOfD(v) + 4}
                textAnchor="end"
                fontSize="11"
                fontWeight={v === 100 ? '700' : '400'}
                fill={v === 100 ? 'var(--ink-primary)' : 'var(--ink-muted)'}
              >
                {v}%
              </text>
            </g>
          ))}

          {/* X grid & ticks */}
          {[0, 2, 4, 6, 8, 10].map((yr) => (
            <g key={yr}>
              <line x1={xOfYr(yr)} y1={pT} x2={xOfYr(yr)} y2={pB} stroke="var(--chart-grid)" strokeWidth="1" />
              <text x={xOfYr(yr)} y={pB + 17} textAnchor="middle" fontSize="11" fill="var(--ink-muted)">
                第 {yr} 年
              </text>
            </g>
          ))}
          <line x1={pL} y1={pB} x2={pR} y2={pB} stroke="var(--chart-axis)" strokeWidth="1.4" />

          {/* Axis Labels */}
          <text
            x="17"
            y={(pT + pB) / 2}
            textAnchor="middle"
            fontSize="12"
            fontWeight="600"
            fill="var(--ink-secondary)"
            transform={`rotate(-90 17 ${(pT + pB) / 2})`}
          >
            政府债务 / GDP 比率
          </text>
          <text x={(pL + pR) / 2} y={pB + 38} textAnchor="middle" fontSize="11.5" fill="var(--ink-secondary)">
            Δd = [(r − g) / (1 + g)] · d + pb（正 pb = 基本赤字，负 pb = 基本盈余）
          </text>

          {/* Four trajectories */}
          <polyline
            fill="none"
            stroke="var(--accent-purple)"
            strokeWidth="2.1"
            strokeDasharray="6 4"
            points={toPoly(stabilized)}
          />
          <polyline fill="none" stroke="var(--accent-danger)" strokeWidth="2.8" points={toPoly(snowballDeficit)} />
          <polyline fill="none" stroke="var(--accent-warning)" strokeWidth="2.8" points={toPoly(snowballZeroPb)} />
          <polyline fill="none" stroke="var(--accent-positive)" strokeWidth="2.8" points={toPoly(postwarBonus)} />

          {/* Endpoint dots */}
          {[
            { sim: snowballDeficit, color: 'var(--accent-danger)' },
            { sim: snowballZeroPb, color: 'var(--accent-warning)' },
            { sim: stabilized, color: 'var(--accent-purple)' },
            { sim: postwarBonus, color: 'var(--accent-positive)' },
          ].map(({ sim, color }, idx) => (
            <circle
              key={idx}
              cx={xOfYr(10)}
              cy={yOfD(sim.terminalDebtToGdp * 100)}
              r="5"
              fill={color}
              stroke="var(--bg-surface)"
              strokeWidth="1.8"
            />
          ))}

          {/* Right-side clean stacked endpoint callout cards (x = 518..706) */}
          <rect
            x="518"
            y="34"
            width="188"
            height="54"
            rx="8"
            fill="var(--accent-danger-soft)"
            stroke="var(--accent-danger-border)"
            strokeWidth="1.2"
          />
          <text x="528" y="53" fontSize="11.5" fontWeight="700" fill="var(--accent-danger)">
            r=5%, g=2%, pb=+3%
          </text>
          <text x="528" y="72" fontSize="11" fontWeight="600" fill="var(--ink-primary)">
            10 年终值：{(snowballDeficit.terminalDebtToGdp * 100).toFixed(2)}%
          </text>

          <rect
            x="518"
            y="98"
            width="188"
            height="54"
            rx="8"
            fill="var(--accent-warning-soft)"
            stroke="var(--accent-warning-border)"
            strokeWidth="1.2"
          />
          <text x="528" y="117" fontSize="11.5" fontWeight="700" fill="var(--accent-warning)">
            r=5%, g=2%, pb=0%
          </text>
          <text x="528" y="136" fontSize="11" fontWeight="600" fill="var(--ink-primary)">
            零赤字滚升：{(snowballZeroPb.terminalDebtToGdp * 100).toFixed(2)}%
          </text>

          <rect
            x="518"
            y="162"
            width="188"
            height="52"
            rx="8"
            fill="var(--accent-purple-soft)"
            stroke="var(--border-strong)"
            strokeWidth="1.2"
          />
          <text x="528" y="181" fontSize="11.5" fontWeight="700" fill="var(--accent-purple)">
            稳债临界 pb* = −2.94%
          </text>
          <text x="528" y="200" fontSize="11" fill="var(--ink-secondary)">
            须持续基本盈余守住 100%
          </text>

          <rect
            x="518"
            y="224"
            width="188"
            height="54"
            rx="8"
            fill="var(--accent-positive-soft)"
            stroke="var(--accent-positive-border)"
            strokeWidth="1.2"
          />
          <text x="528" y="243" fontSize="11.5" fontWeight="700" fill="var(--accent-positive)">
            r=1%, g=4%, pb=+1%
          </text>
          <text x="528" y="262" fontSize="11" fontWeight="600" fill="var(--ink-primary)">
            红利区收敛：{(postwarBonus.terminalDebtToGdp * 100).toFixed(2)}%
          </text>
        </svg>
      </FigureCard>

      <FigureCard
        eyebrow="FIG 02 · FISCAL MULTIPLIER REGIME SPLIT (ZLB VS FULL EMPLOYMENT)"
        title="财政乘数机制分化：零利率下限扩张 vs 充分就业挤出效应"
        caption={
          <>
            同样施加 <span className="mono">+3% GDP</span> 财政扩张，结果取决于产出缺口与央行立场：左侧深度衰退叠加零利率下限（如
            2009–2014），利率挤出实质暂停（压力仅{' '}
            <span className="mono">
              +{zlbCrowd.ratePressurePp.low.toFixed(2)}–{zlbCrowd.ratePressurePp.high.toFixed(2)} pp
            </span>
            ），支出按开放经济乘数（Table B6：<span className="mono">b = 0.53 → k = {multB6.multiplier.toFixed(2)}</span>
            ）逐轮接力放大；右侧接近充分就业时，私人李嘉图增储仅抵消约{' '}
            <span className="mono">30%（{fullCrowd.privateSavingOffsetPctGdp.toFixed(1)}% GDP）</span>
            ，净融资缺口推升长端利率{' '}
            <span className="mono">
              +{fullCrowd.ratePressurePp.low.toFixed(1)}–{fullCrowd.ratePressurePp.high.toFixed(1)} pp
            </span>
            ，显著挤占私人净投资。
          </>
        }
        footnote="计算来源：keynesianMultiplier(0.90, 0.30, 0.10, 'pre-tax') & estimateCrowdingOut(3.0)。数据基准：[Doc03-OpenStax-Macro3e, p.443, 460-464, 577-585]。"
      >
        <svg
          viewBox="0 0 720 338"
          role="img"
          aria-label="左右双面板对比零利率下限财政乘数逐轮放大机制与充分就业下的利率挤出效应"
        >
          {/* LEFT PANEL: ZLB / Recession */}
          <rect
            x="14"
            y="14"
            width="338"
            height="310"
            rx="12"
            fill="var(--bg-surface)"
            stroke="var(--accent-positive-border)"
            strokeWidth="1.5"
          />
          <rect x="14" y="14" width="338" height="32" rx="12" fill="var(--accent-positive-soft)" />
          <rect x="14" y="34" width="338" height="12" fill="var(--accent-positive-soft)" />
          <text x="183" y="35" textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--accent-positive)">
            A. 零利率下限 / 产能闲置（如 2009–2014）
          </text>

          {/* Left flow strip */}
          <rect x="28" y="56" width="310" height="44" rx="8" fill="var(--bg-subtle)" />
          <text x="40" y="74" fontSize="11" fontWeight="700" fill="var(--ink-primary)">
            前提：产出远低于 Y* + 央行短息 &lt; 0.25% 配合
          </text>
          <text x="40" y="91" fontSize="10.5" fill="var(--ink-secondary)">
            利率挤出暂停（+{zlbCrowd.ratePressurePp.low.toFixed(2)}~{zlbCrowd.ratePressurePp.high.toFixed(2)} pp）→ 乘数顺畅接力
          </text>

          {/* Geometric multiplier round-by-round bar chart */}
          <text x="28" y="120" fontSize="11.5" fontWeight="700" fill="var(--ink-primary)">
            Table B6 逐轮接力（b = 0.53，总漏出 F = 0.47）
          </text>
          <line x1="48" y1="248" x2="334" y2="248" stroke="var(--chart-axis)" strokeWidth="1.2" />
          {[0, 0.5, 1.0].map((v) => {
            const y = 248 - v * 102;
            return (
              <g key={v}>
                <line x1="48" y1={y} x2="334" y2={y} stroke="var(--chart-grid)" strokeWidth="1" />
                <text x="43" y={y + 4} textAnchor="end" fontSize="10" fill="var(--ink-muted)">
                  ${v.toFixed(1)}
                </text>
              </g>
            );
          })}
          {roundsShow.map((r, idx) => {
            const bx = 58 + idx * 45;
            const bh = r.marginalSpending * 102;
            const by = 248 - bh;
            return (
              <g key={r.round}>
                <rect
                  x={bx}
                  y={by}
                  width="32"
                  height={bh}
                  rx="4"
                  fill={idx === 0 ? 'var(--accent-primary)' : 'var(--accent-positive)'}
                />
                <text
                  x={bx + 16}
                  y={by - 5}
                  textAnchor="middle"
                  fontSize="10"
                  fontWeight="700"
                  fill="var(--ink-primary)"
                >
                  {r.marginalSpending.toFixed(2)}
                </text>
                <text x={bx + 16} y="264" textAnchor="middle" fontSize="10.5" fill="var(--ink-muted)">
                  R{r.round}
                </text>
              </g>
            );
          })}

          <rect
            x="28"
            y="278"
            width="310"
            height="34"
            rx="7"
            fill="var(--accent-positive-soft)"
            stroke="var(--accent-positive-border)"
            strokeWidth="1"
          />
          <text x="183" y="299" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="var(--accent-positive)">
            无限级数收敛：k = 1 / (1 − 0.53) = {multB6.multiplier.toFixed(2)}x
          </text>

          {/* RIGHT PANEL: Full Employment Crowding Out */}
          <rect
            x="368"
            y="14"
            width="338"
            height="310"
            rx="12"
            fill="var(--bg-surface)"
            stroke="var(--accent-danger-border)"
            strokeWidth="1.5"
          />
          <rect x="368" y="14" width="338" height="32" rx="12" fill="var(--accent-danger-soft)" />
          <rect x="368" y="34" width="338" height="12" fill="var(--accent-danger-soft)" />
          <text x="537" y="35" textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--accent-danger)">
            B. 充分就业附近（逼近潜在产出 Y*）
          </text>

          <rect x="382" y="56" width="310" height="44" rx="8" fill="var(--bg-subtle)" />
          <text x="394" y="74" fontSize="11" fontWeight="700" fill="var(--ink-primary)">
            前提：产能满载 + 政府新增发债 +3.0% GDP
          </text>
          <text x="394" y="91" fontSize="10.5" fill="var(--ink-secondary)">
            与私人部门争抢储蓄，叠加央行防通胀加息共振
          </text>

          {/* Stacked Bar 1: Ricardian Partial Offset Split */}
          <text x="382" y="120" fontSize="11.5" fontWeight="700" fill="var(--ink-primary)">
            +3.0% GDP 赤字资金拆解（李嘉图部分抵消实证）
          </text>
          {/* 30% Ricardian offset = 0.9%, 70% unoffset = 2.1% */}
          <rect x="382" y="130" width="93" height="32" rx="5" fill="var(--accent-primary-soft)" stroke="var(--accent-primary-border)" strokeWidth="1.2" />
          <text x="428" y="150" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="var(--accent-primary)">
            私人增储 0.9%
          </text>
          <rect x="479" y="130" width="213" height="32" rx="5" fill="var(--accent-danger-soft)" stroke="var(--accent-danger-border)" strokeWidth="1.2" />
          <text x="585" y="150" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="var(--accent-danger)">
            净夺取国民储蓄 2.1% GDP（70%）
          </text>
          <text x="382" y="178" fontSize="10.5" fill="var(--ink-muted)">
            约占美国净新增私人投资（7%–9% GDP）的 {fullCrowd.unoffsetDeficitShareOfNetInvestmentPct.toFixed(1)}%
          </text>

          {/* Rate Pressure Meter */}
          <text x="382" y="206" fontSize="11.5" fontWeight="700" fill="var(--ink-primary)">
            长端利率上行压力对比（每 +1% 赤字升 0.5–1.0 pp）
          </text>
          <text x="382" y="226" fontSize="10.5" fill="var(--ink-secondary)">
            ZLB 衰退期
          </text>
          <rect x="454" y="215" width="238" height="16" rx="4" fill="var(--bg-subtle)" />
          <rect
            x="454"
            y="215"
            width={(zlbCrowd.ratePressurePp.high / 3.2) * 238}
            height="16"
            rx="4"
            fill="var(--accent-positive)"
          />
          <text x="506" y="227" fontSize="10.5" fontWeight="600" fill="var(--accent-positive)">
            +{zlbCrowd.ratePressurePp.low.toFixed(2)}~{zlbCrowd.ratePressurePp.high.toFixed(2)} pp
          </text>

          <text x="382" y="254" fontSize="10.5" fill="var(--ink-secondary)">
            充分就业期
          </text>
          <rect x="454" y="243" width="238" height="16" rx="4" fill="var(--bg-subtle)" />
          <rect
            x="454"
            y="243"
            width={(fullCrowd.ratePressurePp.high / 3.2) * 238}
            height="16"
            rx="4"
            fill="var(--accent-danger)"
          />
          <text x="668" y="255" textAnchor="end" fontSize="11" fontWeight="700" fill="var(--badge-solid-fg)">
            +{fullCrowd.ratePressurePp.low.toFixed(1)}~{fullCrowd.ratePressurePp.high.toFixed(1)} pp
          </text>

          <rect
            x="382"
            y="278"
            width="310"
            height="34"
            rx="7"
            fill="var(--accent-danger-soft)"
            stroke="var(--accent-danger-border)"
            strokeWidth="1"
          />
          <text x="537" y="299" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="var(--accent-danger)">
            高利率挤出私人投资，实际净乘数被大幅压缩
          </text>
        </svg>
      </FigureCard>
    </FigureStack>
  );
}
