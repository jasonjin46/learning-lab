import { FigureCard, FigureStack } from '../../../shell/ui/FigureCard';
import {
  AXELROD_PAYOFF_MATRIX,
  computeEssThreshold,
  DEFAULT_L10_CHALLENGE_SEED,
  playIteratedMatch,
  runEcologicalTournament,
} from '../math/prisonersDilemma';

// Figure 1B: 30-generation ecological tournament with 4 core strategies under 8% execution noise
const ECO = runEcologicalTournament({
  initialShares: {
    ALL_D: 0.25,
    TFT: 0.25,
    GTFT: 0.25,
    PAVLOV: 0.25,
  },
  roundsPerMatch: 60,
  noise: 0.08,
  generations: 30,
  trialsPerPair: 16,
  seed: DEFAULT_L10_CHALLENGE_SEED,
});

// Figure 2A: Exact ESS boundary using normalized per-round discounted payoff (1 - w) * V(w)
const ESS_AT_90 = computeEssThreshold(0.9, AXELROD_PAYOFF_MATRIX);
const W_ALL_D_CUTOFF = ESS_AT_90.tTerm; // (T - R) / (T - P) = 2 / 4 = 0.50
const W_ESS_CUTOFF = ESS_AT_90.wThreshold; // max(1/2, 2/3) = 2/3 = 0.667

// Figure 2B: Exact noise echo disaster (seed=4: slip at R4 -> alternating -> (D,D) lock from R9)
// vs generous forgiveness breakout (seed=32: slip at R4 -> 1-step reply -> restored to (C,C) at R6)
const ECHO_TFT_VS_JOSS = playIteratedMatch('TFT', 'JOSS', 16, 0.0, 4, AXELROD_PAYOFF_MATRIX);
const ECHO_GTFT_VS_GTFT = playIteratedMatch('GTFT', 'GTFT', 16, 0.1, 32, AXELROD_PAYOFF_MATRIX);

export function Fig10PrisonersDilemma() {
  // === Chart 1 Right: Replicator ecology over 30 generations ===
  const eL = 374;
  const eR = 688;
  const eT = 54;
  const eB = 266;
  const xG = (g: number) => eL + (g / ECO.generations) * (eR - eL);
  const yS = (share: number) => eB - share * (eB - eT);

  const stratLines: Array<{
    id: 'GTFT' | 'PAVLOV' | 'TFT' | 'ALL_D';
    label: string;
    color: string;
  }> = [
    { id: 'GTFT', label: '宽容 TFT (GTFT)', color: 'var(--accent-positive)' },
    { id: 'PAVLOV', label: '巴甫洛夫 (PAVLOV)', color: 'var(--accent-purple)' },
    { id: 'TFT', label: '以牙还牙 (TFT)', color: 'var(--accent-primary)' },
    { id: 'ALL_D', label: '永远背叛 (ALL D)', color: 'var(--accent-danger)' },
  ];

  // === Chart 2 Left: Normalized Discounted Payoff vs continuation w in [0, 0.92] ===
  const wL = 56;
  const wR = 352;
  const wT = 50;
  const wB = 268;
  const wMax = 0.92;
  const xW = (w: number) => wL + (w / wMax) * (wR - wL);
  const yPay = (v: number) => wB - ((v - 0.5) / 5.0) * (wB - wT);

  const wGrid = Array.from({ length: 47 }, (_, i) => i * 0.02);
  // Per-round normalized payoffs against a TFT resident:
  // TFT vs TFT = R = 3.0
  // ALL_D vs TFT = (1 - w)*T + w*P = 5 - 4w  (crosses 3.0 at w = (T-R)/(T-P) = 0.50)
  // DCDC vs TFT = (T + S*w) / (1 + w) = 5 / (1 + w) (crosses 3.0 at w = (T-R)/(R-S) = 2/3)
  const allDPts = wGrid
    .map((w) => {
      const val = (1 - w) * AXELROD_PAYOFF_MATRIX.T + w * AXELROD_PAYOFF_MATRIX.P;
      return `${xW(w).toFixed(1)},${yPay(val).toFixed(1)}`;
    })
    .join(' ');
  const dcdcPts = wGrid
    .map((w) => {
      const val = (AXELROD_PAYOFF_MATRIX.T + AXELROD_PAYOFF_MATRIX.S * w) / (1 + w);
      return `${xW(w).toFixed(1)},${yPay(val).toFixed(1)}`;
    })
    .join(' ');

  return (
    <FigureStack>
      <FigureCard
        eyebrow="FIG 10-A · PAYOFF MATRIX & 4-STRATEGY ECOLOGICAL TOURNAMENT"
        title="囚徒困境收益矩阵（T > R > P > S）与四策略 30 代演化生态对比"
        caption={`左表：单次博弈无论对方如何选，背叛（D）严格占优（5>3 且 1>0），导致双双陷入 (1,1) 低效均衡。右图（8% 执行噪声、60 轮/局、初始各占 25% 的复制者生态）：30 代后宽容 GTFT（${(ECO.finalShares.GTFT * 100).toFixed(1)}%）与巴甫洛夫 PAVLOV（${(ECO.finalShares.PAVLOV * 100).toFixed(1)}%）凭容错修复力领先，纯 TFT（${(ECO.finalShares.TFT * 100).toFixed(1)}%）因噪声互撕受压，永远背叛 ALL D（${(ECO.finalShares.ALL_D * 100).toFixed(1)}%）被边缘化。`}
        footnote="由本课 runEcologicalTournament 纯数学引擎实时演算（T=5, R=3, P=1, S=0；满足 2R > T + S）。[Doc05-Axelrod1980, p.3-19]"
      >
        <svg viewBox="0 0 720 336" role="img" aria-label="囚徒困境收益矩阵与四策略演化生态曲线对比图">
          {/* ===== LEFT PANEL: 2x2 Payoff Matrix ===== */}
          <rect
            x="16"
            y="14"
            width="304"
            height="306"
            rx="10"
            fill="var(--bg-surface)"
            stroke="var(--border-strong)"
          />
          <text x="168" y="38" textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--ink-primary)">
            A. 经典囚徒困境支付矩阵（A, B 得分）
          </text>
          <text x="168" y="55" textAnchor="middle" fontSize="10.2" fill="var(--ink-muted)">
            公理：T(5) &gt; R(3) &gt; P(1) &gt; S(0) 且 2R &gt; T + S
          </text>

          {/* Column Headers (Player B) */}
          <text x="148" y="82" textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--accent-positive)">
            对方合作 (C)
          </text>
          <text x="254" y="82" textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--accent-danger)">
            对方背叛 (D)
          </text>

          {/* Row Headers (Player A) */}
          <text x="58" y="132" textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--accent-positive)">
            己方
          </text>
          <text x="58" y="148" textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--accent-positive)">
            合作 (C)
          </text>

          <text x="58" y="218" textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--accent-danger)">
            己方
          </text>
          <text x="58" y="234" textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--accent-danger)">
            背叛 (D)
          </text>

          {/* Cell (C, C) */}
          <rect x="96" y="94" width="102" height="78" rx="8" fill="var(--accent-positive-soft)" stroke="var(--accent-positive)" strokeWidth="1.5" />
          <text x="147" y="124" textAnchor="middle" fontSize="16" fontWeight="700" fill="var(--accent-positive)">
            3 , 3
          </text>
          <text x="147" y="144" textAnchor="middle" fontSize="10.2" fontWeight="600" fill="var(--ink-primary)">
            (R, R) 合作双赢
          </text>
          <text x="147" y="160" textAnchor="middle" fontSize="9.4" fill="var(--ink-muted)">
            长期总收益最高
          </text>

          {/* Cell (C, D) */}
          <rect x="204" y="94" width="102" height="78" rx="8" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
          <text x="255" y="124" textAnchor="middle" fontSize="16" fontWeight="700" fill="var(--ink-primary)">
            0 , 5
          </text>
          <text x="255" y="144" textAnchor="middle" fontSize="10.2" fontWeight="600" fill="var(--ink-secondary)">
            (S, T) 单方吃亏
          </text>
          <text x="255" y="160" textAnchor="middle" fontSize="9.4" fill="var(--ink-muted)">
            对方独享诱惑分
          </text>

          {/* Cell (D, C) */}
          <rect x="96" y="180" width="102" height="78" rx="8" fill="var(--accent-warning-soft)" stroke="var(--accent-warning)" strokeWidth="1.4" />
          <text x="147" y="210" textAnchor="middle" fontSize="16" fontWeight="700" fill="var(--accent-warning)">
            5 , 0
          </text>
          <text x="147" y="230" textAnchor="middle" fontSize="10.2" fontWeight="600" fill="var(--ink-primary)">
            (T, S) 背叛诱惑
          </text>
          <text x="147" y="246" textAnchor="middle" fontSize="9.4" fill="var(--ink-muted)">
            单次最大利益 T=5
          </text>

          {/* Cell (D, D) */}
          <rect x="204" y="180" width="102" height="78" rx="8" fill="var(--accent-danger-soft)" stroke="var(--accent-danger)" strokeWidth="1.5" />
          <text x="255" y="210" textAnchor="middle" fontSize="16" fontWeight="700" fill="var(--accent-danger)">
            1 , 1
          </text>
          <text x="255" y="230" textAnchor="middle" fontSize="10.2" fontWeight="600" fill="var(--accent-danger)">
            (P, P) 纳什均衡
          </text>
          <text x="255" y="246" textAnchor="middle" fontSize="9.4" fill="var(--ink-muted)">
            单次博弈必然锁死
          </text>

          {/* Bottom note inside matrix panel */}
          <rect x="28" y="272" width="280" height="36" rx="7" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
          <text x="168" y="288" textAnchor="middle" fontSize="10.2" fontWeight="600" fill="var(--ink-primary)">
            单次困境：5 &gt; 3 且 1 &gt; 0，背叛严格占优
          </text>
          <text x="168" y="302" textAnchor="middle" fontSize="9.6" fill="var(--ink-muted)">
            唯有未知终点的重复博弈才能建立合作秩序
          </text>

          {/* ===== RIGHT PANEL: 4-Strategy Replicator Ecology ===== */}
          <text x={eL} y="24" fontSize="12" fontWeight="700" fill="var(--ink-primary)">
            B. 四策略 30 代演化生态（8% 误判噪声，60 轮/局）
          </text>

          {/* Legend */}
          {stratLines.map((st, idx) => {
            const lx = 342 + (idx % 2) * 182;
            const ly = idx < 2 ? 39 : 306;
            const finalPct = (ECO.finalShares[st.id] * 100).toFixed(1);
            return (
              <g key={`lg-${st.id}`}>
                <rect x={lx} y={ly - 7} width="14" height="4" rx="2" fill={st.color} />
                <text x={lx + 20} y={ly - 2} fontSize="10.3" fontWeight="600" fill={st.color}>
                  {st.label} → {finalPct}%
                </text>
              </g>
            );
          })}

          {/* Gridlines */}
          {[0, 0.25, 0.5, 0.75, 1.0].map((s) => (
            <g key={`sh-${s}`}>
              <line
                x1={eL}
                y1={yS(s)}
                x2={eR}
                y2={yS(s)}
                stroke={s === 0 ? 'var(--chart-axis)' : 'var(--chart-grid)'}
                strokeWidth={s === 0 ? 1.5 : 1}
                strokeDasharray={s === 0 ? undefined : '3 3'}
              />
              <text x={eL - 8} y={yS(s) + 4} textAnchor="end" fontSize="9.8" fill="var(--ink-muted)">
                {(s * 100).toFixed(0)}%
              </text>
            </g>
          ))}
          {[0, 10, 20, 30].map((g) => (
            <g key={`g-${g}`}>
              <line x1={xG(g)} y1={eT} x2={xG(g)} y2={eB} stroke="var(--chart-grid)" strokeWidth="1" opacity="0.6" />
              <text x={xG(g)} y={eB + 16} textAnchor="middle" fontSize="10" fill="var(--ink-muted)">
                第 {g} 代
              </text>
            </g>
          ))}

          {/* Ecology Polylines */}
          {stratLines.map((st) => {
            const pts = ECO.timeline
              .map((row) => `${xG(row.generation).toFixed(1)},${yS(row.shares[st.id]).toFixed(1)}`)
              .join(' ');
            const lastShare = ECO.finalShares[st.id];
            return (
              <g key={st.id}>
                <polyline fill="none" stroke={st.color} strokeWidth="2.6" points={pts} />
                <circle cx={xG(ECO.generations)} cy={yS(lastShare)} r="4" fill={st.color} />
              </g>
            );
          })}
        </svg>
      </FigureCard>

      <FigureCard
        eyebrow="FIG 10-B · SHADOW OF THE FUTURE & NOISE ECHO BREAKOUT"
        title="未来阴影贴现因子 w 稳定边界图与噪声报复死循环破局"
        caption={`左图（每轮归一化折现收益 (1−w)·V）：当 w < (T−R)/(T−P) = 0.50 时，永远背叛 ALL D 碾压 TFT；需满足完整 ESS 门槛 w ≥ max((T−R)/(T−P), (T−R)/(R−S)) = 2/3（≈0.667），TFT 方能同时抵御 ALL D 与交替背叛 DCDC。右图：在存在 10% 偷袭或误判噪声时，零容错 TFT 极易锁入 (D,D) 报复死循环（均分 ${ECHO_TFT_VS_JOSS.avgA.toFixed(2)}），而宽容 GTFT 能主动原谅打破回声（均分 ${ECHO_GTFT_VS_GTFT.avgA.toFixed(2)}）。`}
        footnote="Axelrod & Hamilton (1981) Proposition 2：经典矩阵 (5,3,1,0) 下 ESS 门槛为 w ≥ 2/3；第二轮 w = 0.99654 对应几何期望 289 轮、中位数 200 轮。[Doc06-Axelrod1981, p.1391-1396]"
      >
        <svg viewBox="0 0 720 338" role="img" aria-label="未来阴影贴现因子w稳定边界与噪声回声死循环破局对比图">
          {/* ===== LEFT PANEL: Shadow of Future w Threshold ===== */}
          <text x={wL} y="24" fontSize="11.8" fontWeight="700" fill="var(--ink-primary)">
            A. 未来阴影 w 稳定边界（每轮归一化折现收益）
          </text>

          {/* Shaded Regions */}
          {/* Collapse zone: w < 0.50 */}
          <rect
            x={xW(0)}
            y={wT}
            width={xW(W_ALL_D_CUTOFF) - xW(0)}
            height={wB - wT}
            fill="var(--accent-danger-soft)"
            opacity="0.55"
          />
          {/* ESS Stable Cooperation Zone: w >= 2/3 */}
          <rect
            x={xW(W_ESS_CUTOFF)}
            y={wT}
            width={xW(wMax) - xW(W_ESS_CUTOFF)}
            height={wB - wT}
            fill="var(--accent-positive-soft)"
            opacity="0.65"
          />

          {/* Gridlines */}
          {[1, 2, 3, 4, 5].map((pv) => (
            <g key={`pay-${pv}`}>
              <line
                x1={wL}
                y1={yPay(pv)}
                x2={wR}
                y2={yPay(pv)}
                stroke={pv === 3 ? 'var(--accent-positive)' : 'var(--chart-grid)'}
                strokeWidth={pv === 3 ? 2.4 : 1}
                strokeDasharray={pv === 3 ? undefined : '3 3'}
              />
              <text x={wL - 8} y={yPay(pv) + 4} textAnchor="end" fontSize="10" fill={pv === 3 ? 'var(--accent-positive)' : 'var(--ink-muted)'} fontWeight={pv === 3 ? 700 : 400}>
                {pv}
              </text>
            </g>
          ))}

          {/* Curves */}
          <polyline fill="none" stroke="var(--accent-danger)" strokeWidth="2.4" points={allDPts} />
          <polyline fill="none" stroke="var(--accent-warning)" strokeWidth="2.2" strokeDasharray="5 3" points={dcdcPts} />

          {/* Vertical Threshold Lines */}
          <line x1={xW(W_ALL_D_CUTOFF)} y1={wT} x2={xW(W_ALL_D_CUTOFF)} y2={wB} stroke="var(--accent-danger)" strokeWidth="1.6" strokeDasharray="4 3" />
          <line x1={xW(W_ESS_CUTOFF)} y1={wT} x2={xW(W_ESS_CUTOFF)} y2={wB} stroke="var(--accent-positive)" strokeWidth="2" />

          {/* Intersection Dots */}
          <circle cx={xW(W_ALL_D_CUTOFF)} cy={yPay(3)} r="4.5" fill="var(--bg-surface)" stroke="var(--accent-danger)" strokeWidth="2.3" />
          <circle cx={xW(W_ESS_CUTOFF)} cy={yPay(3)} r="4.5" fill="var(--bg-surface)" stroke="var(--accent-positive)" strokeWidth="2.3" />

          {/* Curve & Threshold Labels */}
          <text x={wL + 8} y={yPay(3) - 8} fontSize="10.2" fontWeight="700" fill="var(--accent-positive)">
            TFT 互助 = R (3.0)
          </text>
          <text x={xW(0.28)} y={yPay(4.15)} fontSize="10" fontWeight="700" fill="var(--accent-warning)">
            DCDC 交替背叛
          </text>
          <text x={xW(0.14)} y={yPay(3.55)} fontSize="10" fontWeight="700" fill="var(--accent-danger)">
            ALL D 入侵
          </text>

          <text x={xW(W_ALL_D_CUTOFF)} y={wT - 8} textAnchor="middle" fontSize="9.8" fontWeight="700" fill="var(--accent-danger)">
            (T−R)/(T−P)=0.50
          </text>
          <text x={xW(W_ESS_CUTOFF) + 34} y={wT + 18} textAnchor="middle" fontSize="10" fontWeight="700" fill="var(--accent-positive)">
            ESS 稳态区
          </text>
          <text x={xW(W_ESS_CUTOFF) + 34} y={wT + 32} textAnchor="middle" fontSize="9.6" fill="var(--ink-secondary)">
            w ≥ 2/3
          </text>

          {/* X-axis ticks */}
          {[0, 0.25, 0.5, 0.67, 0.9].map((wv) => (
            <text key={wv} x={xW(wv)} y={wB + 16} textAnchor="middle" fontSize="9.8" fill="var(--ink-muted)">
              {wv === 0.67 ? '2/3' : wv.toFixed(2)}
            </text>
          ))}
          <text x={(wL + wR) / 2} y={wB + 34} textAnchor="middle" fontSize="10.4" fill="var(--ink-secondary)">
            下轮继续相遇概率 w（未来阴影贴现因子）
          </text>

          {/* Vertical Divider */}
          <line x1="372" y1="16" x2="372" y2="322" stroke="var(--border-strong)" strokeWidth="1" strokeDasharray="4 4" />

          {/* ===== RIGHT PANEL: Noise Echo Loop vs GTFT Breakout ===== */}
          <text x="390" y="24" fontSize="11.8" fontWeight="700" fill="var(--ink-primary)">
            B. 噪声环境：零容错报复死锁 vs 宽容策略破局
          </text>

          {/* Match 1: TFT vs JOSS (10% sneaky defection -> echo collapse) */}
          <rect x="390" y="42" width="312" height="122" rx="9" fill="var(--bg-surface)" stroke="var(--accent-danger-border)" strokeWidth="1.4" />
          <text x="402" y="62" fontSize="10.8" fontWeight="700" fill="var(--accent-danger)">
            ① 零容错 TFT vs JOSS（回声锁死）
          </text>
          <text x="692" y="62" textAnchor="end" fontSize="10.2" fontWeight="700" fill="var(--accent-danger)">
            均分 {ECHO_TFT_VS_JOSS.avgA.toFixed(2)}
          </text>

          <text x="402" y="88" fontSize="9.8" fontWeight="600" fill="var(--ink-secondary)">
            TFT
          </text>
          <text x="402" y="112" fontSize="9.8" fontWeight="600" fill="var(--ink-secondary)">
            JOSS
          </text>
          {ECHO_TFT_VS_JOSS.history.map((rec, idx) => {
            const tx = 434 + idx * 16.5;
            const cA = rec.actualA === 'C';
            const cB = rec.actualB === 'C';
            return (
              <g key={`m1-${rec.round}`}>
                <rect
                  x={tx}
                  y="75"
                  width="14"
                  height="18"
                  rx="3"
                  fill={cA ? 'var(--accent-positive-soft)' : 'var(--accent-danger-soft)'}
                  stroke={cA ? 'var(--accent-positive)' : 'var(--accent-danger)'}
                />
                <text x={tx + 7} y="87.5" textAnchor="middle" fontSize="9.5" fontWeight="700" fill={cA ? 'var(--accent-positive)' : 'var(--accent-danger)'}>
                  {rec.actualA}
                </text>
                <rect
                  x={tx}
                  y="99"
                  width="14"
                  height="18"
                  rx="3"
                  fill={cB ? 'var(--accent-positive-soft)' : 'var(--accent-danger-soft)'}
                  stroke={cB ? 'var(--accent-positive)' : 'var(--accent-danger)'}
                />
                <text x={tx + 7} y="111.5" textAnchor="middle" fontSize="9.5" fontWeight="700" fill={cB ? 'var(--accent-positive)' : 'var(--accent-danger)'}>
                  {rec.actualB}
                </text>
              </g>
            );
          })}
          <text x="402" y="142" fontSize="10.2" fill="var(--ink-secondary)">
            一次偷袭引发交替报复，再次碰撞即陷入持久 (D,D) 互撕
          </text>
          <text x="402" y="156" fontSize="9.8" fill="var(--ink-muted)">
            互助率仅 {(ECHO_TFT_VS_JOSS.mutualCoopRate * 100).toFixed(0)}% · 互背率高达 {(ECHO_TFT_VS_JOSS.mutualDefectRate * 100).toFixed(0)}%
          </text>

          {/* Match 2: GTFT vs GTFT under 10% execution noise */}
          <rect x="390" y="178" width="312" height="122" rx="9" fill="var(--bg-surface)" stroke="var(--accent-positive-border)" strokeWidth="1.4" />
          <text x="402" y="198" fontSize="10.8" fontWeight="700" fill="var(--accent-positive)">
            ② 宽容 GTFT 对局（10% 噪声破局）
          </text>
          <text x="692" y="198" textAnchor="end" fontSize="10.2" fontWeight="700" fill="var(--accent-positive)">
            均分 {ECHO_GTFT_VS_GTFT.avgA.toFixed(2)}
          </text>

          <text x="402" y="224" fontSize="9.8" fontWeight="600" fill="var(--ink-secondary)">
            G-A
          </text>
          <text x="402" y="248" fontSize="9.8" fontWeight="600" fill="var(--ink-secondary)">
            G-B
          </text>
          {ECHO_GTFT_VS_GTFT.history.map((rec, idx) => {
            const tx = 434 + idx * 16.5;
            const cA = rec.actualA === 'C';
            const cB = rec.actualB === 'C';
            return (
              <g key={`m2-${rec.round}`}>
                <rect
                  x={tx}
                  y="211"
                  width="14"
                  height="18"
                  rx="3"
                  fill={cA ? 'var(--accent-positive-soft)' : 'var(--accent-danger-soft)'}
                  stroke={cA ? 'var(--accent-positive)' : 'var(--accent-danger)'}
                />
                <text x={tx + 7} y="223.5" textAnchor="middle" fontSize="9.5" fontWeight="700" fill={cA ? 'var(--accent-positive)' : 'var(--accent-danger)'}>
                  {rec.actualA}
                </text>
                <rect
                  x={tx}
                  y="235"
                  width="14"
                  height="18"
                  rx="3"
                  fill={cB ? 'var(--accent-positive-soft)' : 'var(--accent-danger-soft)'}
                  stroke={cB ? 'var(--accent-positive)' : 'var(--accent-danger)'}
                />
                <text x={tx + 7} y="247.5" textAnchor="middle" fontSize="9.5" fontWeight="700" fill={cB ? 'var(--accent-positive)' : 'var(--accent-danger)'}>
                  {rec.actualB}
                </text>
              </g>
            );
          })}
          <text x="402" y="278" fontSize="10.2" fill="var(--ink-secondary)">
            偶发手滑后以 1/3 概率主动释放善意，迅速重回 (C,C) 双赢
          </text>
          <text x="402" y="292" fontSize="9.8" fill="var(--ink-muted)">
            互助率达 {(ECHO_GTFT_VS_GTFT.mutualCoopRate * 100).toFixed(0)}% · 互背率压低至 {(ECHO_GTFT_VS_GTFT.mutualDefectRate * 100).toFixed(0)}%
          </text>

          {/* Bottom legend note */}
          <text x="546" y="320" textAnchor="middle" fontSize="10.2" fill="var(--ink-muted)">
            绿色 C = 合作，红色 D = 背叛（前 16 轮实时对局实录）
          </text>
        </svg>
      </FigureCard>
    </FigureStack>
  );
}
