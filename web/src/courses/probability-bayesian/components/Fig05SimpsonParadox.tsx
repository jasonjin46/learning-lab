import { FigureCard, FigureStack } from '../../../shell/ui/FigureCard';
import {
  analyzeSimpsonParadox,
  applyRctRandomization,
  KIDNEY_STONE_PRESET,
} from '../math/simpsonParadox';

const OBS = analyzeSimpsonParadox(KIDNEY_STONE_PRESET);
const RCT = analyzeSimpsonParadox(applyRctRandomization(KIDNEY_STONE_PRESET, 350));

export function Fig05SimpsonParadox() {
  // Chart 1: Simpson Vector Addition Diagram (X = Sample Size 0..350, Y = Cured Count 0..310)
  // Slope ΔY/ΔX = exact cure rate!
  const pL = 62;
  const pR = 456;
  const pT = 44;
  const pB = 278;

  const xN = (n: number) => pL + (n / 360) * (pR - pL);
  const yC = (c: number) => pB - (c / 310) * (pB - pT);

  // Treatment A path: (0,0) -> Mild (87, 81) -> Pooled (350, 273)
  const aMildN = KIDNEY_STONE_PRESET.nAMild;
  const aMildC = Math.round(KIDNEY_STONE_PRESET.nAMild * KIDNEY_STONE_PRESET.rateAMild);
  const aTotN = OBS.nATotal;
  const aTotC = Math.round(OBS.nATotal * OBS.pooledRateA);

  // Treatment B path: (0,0) -> Mild (270, 234) -> Pooled (350, 289)
  const bMildN = KIDNEY_STONE_PRESET.nBMild;
  const bMildC = Math.round(KIDNEY_STONE_PRESET.nBMild * KIDNEY_STONE_PRESET.rateBMild);
  const bTotN = OBS.nBTotal;
  const bTotC = Math.round(OBS.nBTotal * OBS.pooledRateB);

  return (
    <FigureStack>
      <FigureCard
        eyebrow="FIG 05-A · SIMPSON REVERSAL VECTOR GEOMETRY"
        title="辛普森反转几何向量图：分组斜率 A 全面更陡，但权重倾斜令 B 总终点更高"
        caption={`在“样本量 × 治愈人数”平面中，向量斜率即成功率。方案 A 在小结石（93.1% > 86.7%）和大结石（73.0% > 68.8%）两段斜率均严格更陡，但因 A 接诊了 75.1% 的重症大结石而 B 接诊了 77.1% 的轻症小结石，向量首尾相加后 B 的总终点（289/350 = 82.6%）反而高于 A（273/350 = 78.0%）。`}
        footnote="实证数据来源：Charig et al. (1986) BMJ 肾结石研究；右侧对比由本课 applyRctRandomization 引擎测算（50/50 随机分组下 A 83.1% > B 77.7%）。"
      >
        <svg viewBox="0 0 720 336" role="img" aria-label="辛普森悖论几何向量相加与汇总斜率反转示意图">
          <defs>
            <marker
              id="pb-f05a-arrow-a"
              viewBox="0 0 10 10"
              refX="8.5"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1.2 L 9 5 L 0 8.8 z" fill="var(--accent-primary)" />
            </marker>
            <marker
              id="pb-f05a-arrow-b"
              viewBox="0 0 10 10"
              refX="8.5"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1.2 L 9 5 L 0 8.8 z" fill="var(--accent-warning)" />
            </marker>
          </defs>

          {/* Left Plot Title */}
          <text x={pL} y="24" fontSize="12" fontWeight="700" fill="var(--ink-primary)">
            向量斜率 = 成功率（纵轴：治愈人数 / 横轴：累计病例数）
          </text>

          {/* Gridlines */}
          {[0, 100, 200, 300].map((c) => (
            <g key={`y-${c}`}>
              <line
                x1={pL}
                y1={yC(c)}
                x2={pR}
                y2={yC(c)}
                stroke={c === 0 ? 'var(--chart-axis)' : 'var(--chart-grid)'}
                strokeWidth={c === 0 ? 1.5 : 1}
                strokeDasharray={c === 0 ? undefined : '3 3'}
              />
              <text x={pL - 10} y={yC(c) + 4} textAnchor="end" fontSize="10.5" fill="var(--ink-muted)">
                {c}
              </text>
            </g>
          ))}
          {[0, 100, 200, 300, 350].map((n) => (
            <g key={`x-${n}`}>
              <line
                x1={xN(n)}
                y1={pT}
                x2={xN(n)}
                y2={pB}
                stroke={n === 0 ? 'var(--chart-axis)' : 'var(--chart-grid)'}
                strokeWidth={n === 0 ? 1.5 : 1}
                strokeDasharray={n === 0 ? undefined : '3 3'}
              />
              <text x={xN(n)} y={pB + 17} textAnchor="middle" fontSize="10.5" fill="var(--ink-muted)">
                {n}
              </text>
            </g>
          ))}
          <text x={(pL + pR) / 2} y={pB + 35} textAnchor="middle" fontSize="10.8" fill="var(--ink-secondary)">
            样本人数 N（两组总计各 350 例）
          </text>

          {/* Resultant Pooled Rays (Dashed) */}
          <line
            x1={xN(0)}
            y1={yC(0)}
            x2={xN(aTotN)}
            y2={yC(aTotC)}
            stroke="var(--accent-primary)"
            strokeWidth="1.6"
            strokeDasharray="5 4"
            opacity="0.7"
          />
          <line
            x1={xN(0)}
            y1={yC(0)}
            x2={xN(bTotN)}
            y2={yC(bTotC)}
            stroke="var(--accent-warning)"
            strokeWidth="1.6"
            strokeDasharray="5 4"
            opacity="0.7"
          />

          {/* Treatment A Solid Vectors: Mild (short steep) + Severe (long flatter) */}
          <line
            x1={xN(0)}
            y1={yC(0)}
            x2={xN(aMildN)}
            y2={yC(aMildC)}
            stroke="var(--accent-primary)"
            strokeWidth="3"
            markerEnd="url(#pb-f05a-arrow-a)"
          />
          <line
            x1={xN(aMildN)}
            y1={yC(aMildC)}
            x2={xN(aTotN)}
            y2={yC(aTotC)}
            stroke="var(--accent-primary)"
            strokeWidth="3"
            markerEnd="url(#pb-f05a-arrow-a)"
          />

          {/* Treatment B Solid Vectors: Mild (long steep) + Severe (short flatter) */}
          <line
            x1={xN(0)}
            y1={yC(0)}
            x2={xN(bMildN)}
            y2={yC(bMildC)}
            stroke="var(--accent-warning)"
            strokeWidth="3"
            markerEnd="url(#pb-f05a-arrow-b)"
          />
          <line
            x1={xN(bMildN)}
            y1={yC(bMildC)}
            x2={xN(bTotN)}
            y2={yC(bTotC)}
            stroke="var(--accent-warning)"
            strokeWidth="3"
            markerEnd="url(#pb-f05a-arrow-b)"
          />

          {/* Key Vertex Dots */}
          <circle cx={xN(aMildN)} cy={yC(aMildC)} r="4" fill="var(--bg-surface)" stroke="var(--accent-primary)" strokeWidth="2.2" />
          <circle cx={xN(bMildN)} cy={yC(bMildC)} r="4" fill="var(--bg-surface)" stroke="var(--accent-warning)" strokeWidth="2.2" />
          <circle cx={xN(aTotN)} cy={yC(aTotC)} r="5" fill="var(--accent-primary)" />
          <circle cx={xN(bTotN)} cy={yC(bTotC)} r="5" fill="var(--accent-warning)" />

          {/* Vector Labels */}
          <text x={xN(aMildN) - 4} y={yC(aMildC) - 10} textAnchor="middle" fontSize="10.2" fontWeight="700" fill="var(--accent-primary)">
            A 轻症 93.1% (87例)
          </text>
          <text x={xN(210)} y={yC(156)} textAnchor="middle" fontSize="10.2" fontWeight="700" fill="var(--accent-primary)">
            A 重症 73.0% (263例)
          </text>
          <text x={xN(212)} y={yC(218)} textAnchor="middle" fontSize="10.2" fontWeight="700" fill="var(--accent-warning)">
            B 轻症 86.7% (270例)
          </text>
          <text x={xN(306)} y={yC(288)} textAnchor="middle" fontSize="10.2" fontWeight="700" fill="var(--accent-warning)">
            B 重症 68.8% (80例)
          </text>

          {/* Endpoint Reversal Highlight */}
          <rect x={xN(350) - 96} y={yC(bTotC) - 24} width="102" height="19" rx="5" fill="var(--accent-warning-soft)" stroke="var(--accent-warning-border)" />
          <text x={xN(350) - 45} y={yC(bTotC) - 11} textAnchor="middle" fontSize="10" fontWeight="700" fill="var(--accent-warning)">
            B 汇总 82.6% ↑
          </text>

          <rect x={xN(350) - 96} y={yC(aTotC) + 8} width="102" height="19" rx="5" fill="var(--accent-primary-soft)" stroke="var(--accent-primary-border)" />
          <text x={xN(350) - 45} y={yC(aTotC) + 21} textAnchor="middle" fontSize="10" fontWeight="700" fill="var(--accent-primary)">
            A 汇总 78.0% ↓
          </text>

          {/* Right Panel: Observational vs RCT Cure Summary */}
          <rect
            x="476"
            y="24"
            width="228"
            height="288"
            rx="10"
            fill="var(--bg-surface)"
            stroke="var(--border-strong)"
          />
          <text x="490" y="48" fontSize="12" fontWeight="700" fill="var(--ink-primary)">
            混杂权重倒挂 vs RCT 修复
          </text>

          {/* Box 1: Observational Bias */}
          <rect x="488" y="60" width="204" height="114" rx="8" fill="var(--accent-danger-soft)" stroke="var(--accent-danger-border)" />
          <text x="500" y="80" fontSize="11" fontWeight="700" fill="var(--accent-danger)">
            ① 非随机分诊（现实病历）
          </text>
          <text x="500" y="100" fontSize="10.5" fill="var(--ink-secondary)">
            A 重症占比：{(OBS.shareASevere * 100).toFixed(1)}%（接手硬骨头）
          </text>
          <text x="500" y="118" fontSize="10.5" fill="var(--ink-secondary)">
            B 重症占比：{(OBS.shareBSevere * 100).toFixed(1)}%（多为轻症）
          </text>
          <text x="500" y="140" fontSize="10.8" fontWeight="700" fill="var(--ink-primary)">
            总榜：A {(OBS.pooledRateA * 100).toFixed(1)}% &lt; B {(OBS.pooledRateB * 100).toFixed(1)}%
          </text>
          <text x="500" y="159" fontSize="10.2" fontWeight="700" fill="var(--accent-danger)">
            触发辛普森方向反转
          </text>

          {/* Box 2: RCT Fix */}
          <rect x="488" y="186" width="204" height="114" rx="8" fill="var(--accent-positive-soft)" stroke="var(--accent-positive-border)" />
          <text x="500" y="206" fontSize="11" fontWeight="700" fill="var(--accent-positive)">
            ② RCT 50/50 随机分组修复
          </text>
          <text x="500" y="226" fontSize="10.5" fill="var(--ink-secondary)">
            A 重症占比：{(RCT.shareASevere * 100).toFixed(0)}%（权重强制相等）
          </text>
          <text x="500" y="244" fontSize="10.5" fill="var(--ink-secondary)">
            B 重症占比：{(RCT.shareBSevere * 100).toFixed(0)}%（切断分诊偏倚）
          </text>
          <text x="500" y="266" fontSize="10.8" fontWeight="700" fill="var(--ink-primary)">
            总榜：A {(RCT.pooledRateA * 100).toFixed(1)}% &gt; B {(RCT.pooledRateB * 100).toFixed(1)}%
          </text>
          <text x="500" y="285" fontSize="10.2" fontWeight="700" fill="var(--accent-positive)">
            还原真实因果优势 +{(RCT.diffPooled * 100).toFixed(1)} pp
          </text>
        </svg>
      </FigureCard>

      <FigureCard
        eyebrow="FIG 05-B · CAUSAL DAG DECISION TREE"
        title="因果有向无环图（DAG）决策树：混淆因子必须分层 vs 中介因子严禁分层"
        caption="仅凭统计表格的联合分布无法判定该采信分组还是汇总，必须先画出变量间的因果箭头：若第三变量在决策之前同时影响分配与结果（混淆因子 Z），须分层或做 RCT；若它是处理之后的下游传导环节（中介因子 M），分层会阻断真实因果链，应看整体汇总。"
        footnote="因果推断核心区别：P(Y | do(X)) ≠ P(Y | X)。切忌机械套用“永远看分表”或“永远看总表”。[Doc02-GrinsteadSnell, p.162]"
      >
        <svg viewBox="0 0 720 306" role="img" aria-label="因果有向无环图DAG决策树对比混淆因子与中介因子">
          <defs>
            <marker
              id="pb-f05b-arrow-pos"
              viewBox="0 0 10 10"
              refX="8.5"
              refY="5"
              markerWidth="6.5"
              markerHeight="6.5"
              orient="auto-start-reverse"
            >
              <path d="M 0 1.2 L 9 5 L 0 8.8 z" fill="var(--accent-positive)" />
            </marker>
            <marker
              id="pb-f05b-arrow-dan"
              viewBox="0 0 10 10"
              refX="8.5"
              refY="5"
              markerWidth="6.5"
              markerHeight="6.5"
              orient="auto-start-reverse"
            >
              <path d="M 0 1.2 L 9 5 L 0 8.8 z" fill="var(--accent-danger)" />
            </marker>
            <marker
              id="pb-f05b-arrow-pri"
              viewBox="0 0 10 10"
              refX="8.5"
              refY="5"
              markerWidth="6.5"
              markerHeight="6.5"
              orient="auto-start-reverse"
            >
              <path d="M 0 1.2 L 9 5 L 0 8.8 z" fill="var(--accent-primary)" />
            </marker>
          </defs>

          {/* Left Card: Confounder Z (Must Stratify) */}
          <rect
            x="18"
            y="16"
            width="334"
            height="234"
            rx="10"
            fill="var(--bg-surface)"
            stroke="var(--accent-positive-border)"
            strokeWidth="1.6"
          />
          <rect x="18" y="16" width="334" height="32" rx="10" fill="var(--accent-positive-soft)" />
          <rect x="18" y="34" width="334" height="14" fill="var(--accent-positive-soft)" />
          <text x="185" y="37" textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--accent-positive)">
            结构一：处理前混淆因子 Z → 必须分层 / RCT
          </text>

          {/* DAG Nodes Left */}
          <rect x="115" y="64" width="140" height="38" rx="8" fill="var(--accent-warning-soft)" stroke="var(--accent-warning)" strokeWidth="1.5" />
          <text x="185" y="81" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="var(--accent-warning)">
            Z：结石大小 / 院系难度
          </text>
          <text x="185" y="96" textAnchor="middle" fontSize="9.8" fill="var(--ink-secondary)">
            （在决策前已存在）
          </text>

          <rect x="38" y="152" width="118" height="38" rx="8" fill="var(--accent-primary-soft)" stroke="var(--accent-primary)" strokeWidth="1.5" />
          <text x="97" y="169" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="var(--accent-primary)">
            X：治疗方案 A/B
          </text>
          <text x="97" y="184" textAnchor="middle" fontSize="9.8" fill="var(--ink-secondary)">
            （干预选择）
          </text>

          <rect x="214" y="152" width="118" height="38" rx="8" fill="var(--bg-subtle)" stroke="var(--border-strong)" strokeWidth="1.5" />
          <text x="273" y="169" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="var(--ink-primary)">
            Y：治愈率 / 录取
          </text>
          <text x="273" y="184" textAnchor="middle" fontSize="9.8" fill="var(--ink-secondary)">
            （最终结果）
          </text>

          {/* DAG Edges Left */}
          <line x1="150" y1="102" x2="108" y2="148" stroke="var(--accent-danger)" strokeWidth="2" markerEnd="url(#pb-f05b-arrow-dan)" />
          <line x1="220" y1="102" x2="262" y2="148" stroke="var(--accent-danger)" strokeWidth="2" markerEnd="url(#pb-f05b-arrow-dan)" />
          <line x1="156" y1="171" x2="210" y2="171" stroke="var(--accent-positive)" strokeWidth="2.2" markerEnd="url(#pb-f05b-arrow-pos)" />

          <text x="92" y="128" textAnchor="middle" fontSize="9.8" fontWeight="600" fill="var(--accent-danger)">
            影响分诊权重
          </text>
          <text x="278" y="128" textAnchor="middle" fontSize="9.8" fontWeight="600" fill="var(--accent-danger)">
            决定基准难度
          </text>
          <text x="183" y="164" textAnchor="middle" fontSize="9.8" fontWeight="700" fill="var(--accent-positive)">
            真实疗效
          </text>

          {/* Left Decision Pill */}
          <rect x="34" y="204" width="302" height="34" rx="7" fill="var(--accent-positive-soft)" stroke="var(--accent-positive-border)" />
          <text x="185" y="220" textAnchor="middle" fontSize="10.8" fontWeight="700" fill="var(--accent-positive)">
            做法：按 Z 分层比较，或以 RCT 切断 Z → X 路径
          </text>
          <text x="185" y="233" textAnchor="middle" fontSize="9.8" fill="var(--ink-secondary)">
            结论：肾结石案看亚组分层，选择方案 A
          </text>

          {/* Right Card: Mediator M (Do NOT Stratify) */}
          <rect
            x="368"
            y="16"
            width="334"
            height="234"
            rx="10"
            fill="var(--bg-surface)"
            stroke="var(--accent-danger-border)"
            strokeWidth="1.6"
          />
          <rect x="368" y="16" width="334" height="32" rx="10" fill="var(--accent-danger-soft)" />
          <rect x="368" y="34" width="334" height="14" fill="var(--accent-danger-soft)" />
          <text x="535" y="37" textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--accent-danger)">
            结构二：处理后中介因子 M → 严禁分层，看汇总
          </text>

          {/* Linear Chain X -> M -> Y */}
          <rect x="382" y="114" width="90" height="44" rx="8" fill="var(--accent-primary-soft)" stroke="var(--accent-primary)" strokeWidth="1.5" />
          <text x="427" y="133" textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--accent-primary)">
            X：降压药
          </text>
          <text x="427" y="149" textAnchor="middle" fontSize="9.6" fill="var(--ink-secondary)">
            （原因输入）
          </text>

          <rect x="492" y="114" width="92" height="44" rx="8" fill="var(--accent-purple-soft)" stroke="var(--accent-purple)" strokeWidth="1.5" />
          <text x="538" y="133" textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--accent-purple)">
            M：服药后血压
          </text>
          <text x="538" y="149" textAnchor="middle" fontSize="9.6" fill="var(--ink-secondary)">
            （下游中介）
          </text>

          <rect x="604" y="114" width="84" height="44" rx="8" fill="var(--bg-subtle)" stroke="var(--border-strong)" strokeWidth="1.5" />
          <text x="646" y="133" textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--ink-primary)">
            Y：存活率
          </text>
          <text x="646" y="149" textAnchor="middle" fontSize="9.6" fill="var(--ink-secondary)">
            （最终结果）
          </text>

          <line x1="472" y1="136" x2="489" y2="136" stroke="var(--accent-primary)" strokeWidth="2.2" markerEnd="url(#pb-f05b-arrow-pri)" />
          <line x1="584" y1="136" x2="601" y2="136" stroke="var(--accent-primary)" strokeWidth="2.2" markerEnd="url(#pb-f05b-arrow-pri)" />

          {/* Warning badge above M */}
          <rect x="448" y="64" width="180" height="32" rx="7" fill="var(--accent-danger-soft)" stroke="var(--accent-danger-border)" />
          <text x="538" y="79" textAnchor="middle" fontSize="10.4" fontWeight="700" fill="var(--accent-danger)">
            若按 M 分层 = 掐断主药效通道
          </text>
          <text x="538" y="92" textAnchor="middle" fontSize="9.6" fill="var(--ink-secondary)">
            固定服药后血压会抵消降压药收益
          </text>
          <line x1="538" y1="96" x2="538" y2="112" stroke="var(--accent-danger)" strokeWidth="1.4" strokeDasharray="3 2" />

          {/* Right Decision Pill */}
          <rect x="384" y="204" width="302" height="34" rx="7" fill="var(--accent-danger-soft)" stroke="var(--accent-danger-border)" />
          <text x="535" y="220" textAnchor="middle" fontSize="10.8" fontWeight="700" fill="var(--accent-danger)">
            做法：严禁按结果中介变量分层，直接看总表
          </text>
          <text x="535" y="233" textAnchor="middle" fontSize="9.8" fill="var(--ink-secondary)">
            结论：完整保留 X → M → Y 整体因果作用
          </text>

          {/* Bottom Rule Banner */}
          <rect x="18" y="264" width="684" height="28" rx="7" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
          <text x="360" y="282" textAnchor="middle" fontSize="11" fontWeight="600" fill="var(--ink-secondary)">
            通用检验法则：先问第三变量发生在决策“之前”（混淆 → 分层/RCT）还是决策“之后”（中介 → 看汇总）
          </text>
        </svg>
      </FigureCard>
    </FigureStack>
  );
}
