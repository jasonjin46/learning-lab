import { FigureCard, FigureStack } from '../../../shell/ui/FigureCard';
import {
  analyzeFourfoldPattern,
  CANONICAL_CPT_PARAMS,
  generateValueCurve,
  generateWeightingCurve,
  probabilityWeight,
  prospectValue,
} from '../math/prospectTheory';

const VALUE_PTS = generateValueCurve(CANONICAL_CPT_PARAMS, 1000, 25);
const WEIGHT_PTS = generateWeightingCurve(
  CANONICAL_CPT_PARAMS.gammaGain,
  CANONICAL_CPT_PARAMS.gammaLoss,
  80,
);
const FOURFOLD = analyzeFourfoldPattern(CANONICAL_CPT_PARAMS);

const V_PLUS_1000 = prospectValue(1000, CANONICAL_CPT_PARAMS);
const V_MINUS_1000 = prospectValue(-1000, CANONICAL_CPT_PARAMS);
const W_GAIN_01 = probabilityWeight(0.01, CANONICAL_CPT_PARAMS.gammaGain);
const W_GAIN_80 = probabilityWeight(0.8, CANONICAL_CPT_PARAMS.gammaGain);

export function Fig08ProspectTheory() {
  // === Left Chart: S-shaped Value Function v(x), x in [-1000, 1000], v in [-1050, 580] ===
  const vL = 44;
  const vR = 344;
  const vT = 48;
  const vB = 286;
  const xVal = (x: number) => vL + ((x + 1000) / 2000) * (vR - vL);
  const yVal = (v: number) => vB - ((v + 1050) / 1630) * (vB - vT);

  const originX = xVal(0);
  const originY = yVal(0);

  const gainCurvePts = VALUE_PTS.filter((pt) => pt.x >= 0)
    .map((pt) => `${xVal(pt.x).toFixed(1)},${yVal(pt.prospectValue).toFixed(1)}`)
    .join(' ');
  const lossCurvePts = VALUE_PTS.filter((pt) => pt.x <= 0)
    .map((pt) => `${xVal(pt.x).toFixed(1)},${yVal(pt.prospectValue).toFixed(1)}`)
    .join(' ');

  // Linear reference scaled to pass through (+1000, V_PLUS_1000) so slope asymmetry is visually crystal clear
  const linSlope = V_PLUS_1000 / 1000;

  // === Right Chart: Inverse-S Probability Weighting w(p), p in [0, 1], w in [0, 1] ===
  const wL = 424;
  const wR = 684;
  const wT = 48;
  const wB = 286;
  const xP = (p: number) => wL + p * (wR - wL);
  const yW = (w: number) => wB - w * (wB - wT);

  const wGainPts = WEIGHT_PTS.map((pt) => `${xP(pt.p).toFixed(1)},${yW(pt.wGain).toFixed(1)}`).join(' ');
  const wLossPts = WEIGHT_PTS.map((pt) => `${xP(pt.p).toFixed(1)},${yW(pt.wLoss).toFixed(1)}`).join(' ');

  const p3 = FOURFOLD.problems.find((p) => p.problemId === '3')!;
  const p3p = FOURFOLD.problems.find((p) => p.problemId === '3_prime')!;
  const p14 = FOURFOLD.problems.find((p) => p.problemId === '14')!;
  const p14p = FOURFOLD.problems.find((p) => p.problemId === '14_prime')!;

  return (
    <FigureStack>
      <FigureCard
        eyebrow="FIG 08-A · ASYMMETRIC S-VALUE & INVERSE-S PROBABILITY WEIGHTING"
        title="卡尼曼–特沃斯基非对称 S 型价值函数 v(x) 与倒 S 型概率权重 w(p)"
        caption={`左图：相对参考点盈利 +1,000 的主观效用为 +${V_PLUS_1000.toFixed(0)}（凹形，边际快感递减），等额亏损 -1,000 的痛感达 ${V_MINUS_1000.toFixed(0)}（凸形且斜率为盈利的 ${CANONICAL_CPT_PARAMS.lambda} 倍）。右图：极小概率被系统性放大（p=1% → w⁺=${(W_GAIN_01 * 100).toFixed(1)}%），而从 100% 确定降至 80% 时，主观权重骤降 ${(100 - W_GAIN_80 * 100).toFixed(1)} 个百分点（确定性效应）。`}
        footnote="来源边界声明：S 型与倒 S 型定性公理源自已通读的 Kahneman & Tversky (1979) [Doc04-KT1979]；绘图闭式参数（α=β=0.88, λ=2.25, γ⁺=0.61, γ⁻=0.69）源自未入库的 T&K (1992) CPT 演进（见 MISSING_SOURCES.md）。"
      >
        <svg viewBox="0 0 720 338" role="img" aria-label="前景理论非对称S型价值函数与倒S型概率权重函数精确双图">
          {/* ===== LEFT CHART: S-shaped Value Function ===== */}
          <text x="194" y="24" textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--ink-primary)">
            A. 主观价值函数 v(x)（损失斜率 λ = 2.25×）
          </text>

          {/* Plot Box */}
          <rect x={vL} y={vT} width={vR - vL} height={vB - vT} rx="6" fill="var(--bg-surface)" stroke="var(--chart-grid)" />

          {/* Crosshair Axes at Reference Point (0, 0) */}
          <line x1={vL} y1={originY} x2={vR} y2={originY} stroke="var(--chart-axis)" strokeWidth="1.5" />
          <line x1={originX} y1={vT} x2={originX} y2={vB} stroke="var(--chart-axis)" strokeWidth="1.5" />

          {/* Symmetric Linear Reference Dashed Line */}
          <line
            x1={xVal(-1000)}
            y1={yVal(-1000 * linSlope)}
            x2={xVal(1000)}
            y2={yVal(1000 * linSlope)}
            stroke="var(--ink-muted)"
            strokeWidth="1.3"
            strokeDasharray="4 4"
          />

          {/* Gain & Loss S-Curves */}
          <polyline fill="none" stroke="var(--accent-positive)" strokeWidth="3" points={gainCurvePts} />
          <polyline fill="none" stroke="var(--accent-danger)" strokeWidth="3" points={lossCurvePts} />

          {/* Reference Point Dot & Endpoints */}
          <circle cx={originX} cy={originY} r="4.8" fill="var(--bg-surface)" stroke="var(--ink-primary)" strokeWidth="2.2" />
          <circle cx={xVal(1000)} cy={yVal(V_PLUS_1000)} r="4" fill="var(--accent-positive)" />
          <circle cx={xVal(-1000)} cy={yVal(V_MINUS_1000)} r="4" fill="var(--accent-danger)" />

          {/* Axis Labels */}
          <text x={vR - 6} y={originY - 7} textAnchor="end" fontSize="10.2" fontWeight="600" fill="var(--accent-positive)">
            相对盈利 (+x) →
          </text>
          <text x={vL + 6} y={originY - 7} fontSize="10.2" fontWeight="600" fill="var(--accent-danger)">
            ← 相对亏损 (−x)
          </text>
          <text x={originX + 8} y={vT + 14} fontSize="10" fill="var(--ink-muted)">
            +主观价值
          </text>
          <text x={originX + 8} y={vB - 8} fontSize="10" fill="var(--ink-muted)">
            −主观痛感
          </text>

          {/* Annotations */}
          <rect x={originX + 12} y={vT + 22} width="128" height="36" rx="6" fill="var(--accent-positive-soft)" stroke="var(--accent-positive-border)" />
          <text x={originX + 76} y={vT + 37} textAnchor="middle" fontSize="10.2" fontWeight="700" fill="var(--accent-positive)">
            收益区凹形（α=0.88）
          </text>
          <text x={originX + 76} y={vT + 51} textAnchor="middle" fontSize="9.8" fill="var(--ink-secondary)">
            v(+1000) = +{V_PLUS_1000.toFixed(0)}
          </text>

          <rect x={vL + 8} y={vB - 58} width="134" height="44" rx="6" fill="var(--accent-danger-soft)" stroke="var(--accent-danger-border)" />
          <text x={vL + 75} y={vB - 41} textAnchor="middle" fontSize="10.2" fontWeight="700" fill="var(--accent-danger)">
            损失区凸且更陡（2.25×）
          </text>
          <text x={vL + 75} y={vB - 25} textAnchor="middle" fontSize="9.8" fill="var(--ink-secondary)">
            v(−1000) = {V_MINUS_1000.toFixed(0)}
          </text>

          <line
            x1={originX + 26}
            y1={originY + 26}
            x2={originX + 6}
            y2={originY + 6}
            stroke="var(--ink-secondary)"
            strokeWidth="1.2"
            strokeDasharray="3 2"
          />
          <text x={originX + 30} y={originY + 31} textAnchor="start" fontSize="10.2" fontWeight="600" fill="var(--ink-primary)">
            参考点 (0,0)
          </text>

          {/* Bottom Caption inside Left Side */}
          <text x="194" y="316" textAnchor="middle" fontSize="10.4" fill="var(--ink-secondary)">
            虚线为对称线性参考：亏损痛感远陡于等额盈利
          </text>

          {/* Vertical Divider */}
          <line x1="370" y1="16" x2="370" y2="330" stroke="var(--border-strong)" strokeWidth="1" strokeDasharray="4 4" />

          {/* ===== RIGHT CHART: Inverse-S Probability Weighting ===== */}
          <text x="554" y="24" textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--ink-primary)">
            B. 倒 S 型概率权重函数 w(p)
          </text>

          {/* Gridlines & Ticks */}
          {[0, 0.25, 0.5, 0.75, 1.0].map((v) => (
            <g key={`wp-${v}`}>
              <line
                x1={wL}
                y1={yW(v)}
                x2={wR}
                y2={yW(v)}
                stroke={v === 0 ? 'var(--chart-axis)' : 'var(--chart-grid)'}
                strokeWidth={v === 0 ? 1.4 : 1}
                strokeDasharray={v === 0 ? undefined : '3 3'}
              />
              <line
                x1={xP(v)}
                y1={wT}
                x2={xP(v)}
                y2={wB}
                stroke={v === 0 ? 'var(--chart-axis)' : 'var(--chart-grid)'}
                strokeWidth={v === 0 ? 1.4 : 1}
                strokeDasharray={v === 0 ? undefined : '3 3'}
              />
              <text x={wL - 8} y={yW(v) + 4} textAnchor="end" fontSize="9.8" fill="var(--ink-muted)">
                {(v * 100).toFixed(0)}%
              </text>
              <text x={xP(v)} y={wB + 15} textAnchor="middle" fontSize="9.8" fill="var(--ink-muted)">
                {(v * 100).toFixed(0)}%
              </text>
            </g>
          ))}

          {/* 45° Objective Diagonal w(p)=p */}
          <line
            x1={xP(0)}
            y1={yW(0)}
            x2={xP(1)}
            y2={yW(1)}
            stroke="var(--ink-muted)"
            strokeWidth="1.4"
            strokeDasharray="5 4"
          />

          {/* Loss & Gain Weighting Curves */}
          <polyline fill="none" stroke="var(--accent-warning)" strokeWidth="2" strokeDasharray="4 2" points={wLossPts} />
          <polyline fill="none" stroke="var(--accent-primary)" strokeWidth="2.8" points={wGainPts} />

          {/* Certainty Drop Bracket at p = 0.80 -> 1.00 */}
          <line
            x1={xP(0.8)}
            y1={yW(W_GAIN_80)}
            x2={xP(0.8)}
            y2={yW(0.8)}
            stroke="var(--accent-danger)"
            strokeWidth="2.2"
          />
          <circle cx={xP(0.8)} cy={yW(W_GAIN_80)} r="4.2" fill="var(--bg-surface)" stroke="var(--accent-primary)" strokeWidth="2.2" />
          <circle cx={xP(0.05)} cy={yW(probabilityWeight(0.05, CANONICAL_CPT_PARAMS.gammaGain))} r="4" fill="var(--accent-positive)" />

          {/* Annotations on Right Chart */}
          <rect x={wL + 8} y={wT + 14} width="136" height="40" rx="6" fill="var(--accent-positive-soft)" stroke="var(--accent-positive-border)" />
          <text x={wL + 76} y={wT + 30} textAnchor="middle" fontSize="10" fontWeight="700" fill="var(--accent-positive)">
            极小概率高估 w(p) &gt; p
          </text>
          <text x={wL + 76} y={wT + 45} textAnchor="middle" fontSize="9.6" fill="var(--ink-secondary)">
            p=1% → w⁺={(W_GAIN_01 * 100).toFixed(1)}%（彩票/保险）
          </text>

          <rect x={wR - 144} y={wB - 60} width="138" height="44" rx="6" fill="var(--accent-danger-soft)" stroke="var(--accent-danger-border)" />
          <text x={wR - 75} y={wB - 43} textAnchor="middle" fontSize="10" fontWeight="700" fill="var(--accent-danger)">
            中高概率低估 · 确定性效应
          </text>
          <text x={wR - 75} y={wB - 27} textAnchor="middle" fontSize="9.6" fill="var(--ink-secondary)">
            p=80% 权重仅 {(W_GAIN_80 * 100).toFixed(1)}%
          </text>

          <text x="554" y="316" textAnchor="middle" fontSize="10" fill="var(--ink-secondary)">
            实线 w⁺(p) (γ⁺=0.61) · 虚线 w⁻(p) (γ⁻=0.69)
          </text>
          <text x="554" y="330" textAnchor="middle" fontSize="9.8" fill="var(--ink-muted)">
            对角虚线 = 客观概率 w(p) = p
          </text>
        </svg>
      </FigureCard>

      <FigureCard
        eyebrow="FIG 08-B · FOURFOLD PATTERN OF RISK ATTITUDES"
        title="前景理论四重风险态度 2×2 矩阵（高/低概率 × 收益/损失）"
        caption="两条心理曲线交叉衍生出完整四象限行为规律：同一位决策者会在高概率收益中厌恶风险（确定性效应）、在极小概率收益中寻求风险（买彩票）、在高概率损失中孤注一掷（拒不割肉），又在极小概率灾难中支付溢价避险（买保险）。"
        footnote="全部四个象限实证多数比例（80%、72%、92%、83%）均直接取自已完整通读的 Kahneman & Tversky (1979) Table I 与 p.281 原实验数据。[Doc04-KT1979, pp.266-281]"
      >
        <svg viewBox="0 0 720 326" role="img" aria-label="前景理论四重风险态度2x2矩阵图">
          {/* Column Headers */}
          <rect x="116" y="14" width="286" height="30" rx="7" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
          <text x="259" y="33" textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--ink-primary)">
            高概率区（如 80% vs 100% 确定）
          </text>
          <rect x="414" y="14" width="288" height="30" rx="7" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
          <text x="558" y="33" textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--ink-primary)">
            极小概率区（如 0.1% vs 确定小额）
          </text>

          {/* Row Headers */}
          <rect x="16" y="56" width="88" height="122" rx="8" fill="var(--accent-positive-soft)" stroke="var(--accent-positive-border)" />
          <text x="60" y="112" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="var(--accent-positive)">
            收益区
          </text>
          <text x="60" y="131" textAnchor="middle" fontSize="10" fill="var(--ink-secondary)">
            高于参考点
          </text>

          <rect x="16" y="190" width="88" height="122" rx="8" fill="var(--accent-danger-soft)" stroke="var(--accent-danger-border)" />
          <text x="60" y="246" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="var(--accent-danger)">
            损失区
          </text>
          <text x="60" y="265" textAnchor="middle" fontSize="10" fill="var(--ink-secondary)">
            低于参考点
          </text>

          {/* Quadrant 1: Gain x High-p -> Risk Averse */}
          <rect x="116" y="56" width="286" height="122" rx="10" fill="var(--bg-surface)" stroke="var(--accent-primary-border)" strokeWidth="1.5" />
          <rect x="128" y="66" width="124" height="22" rx="11" fill="var(--accent-primary-soft)" />
          <text x="190" y="81" textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--accent-primary)">
            风险厌恶 · 确定性效应
          </text>
          <text x="390" y="81" textAnchor="end" fontSize="11" fontWeight="700" fill="var(--accent-primary)">
            实证 {p3.empiricalMajorityPct}%
          </text>
          <text x="128" y="106" fontSize="11" fontWeight="600" fill="var(--ink-primary)">
            Problem 3：选确定赢 3,000，弃 80% 赢 4,000
          </text>
          <text x="128" y="128" fontSize="10.4" fill="var(--ink-secondary)">
            机制：收益区凹形递减 + 80% 权重被压至 60.7%
          </text>
          <text x="128" y="148" fontSize="10.4" fill="var(--ink-muted)">
            现实写照：浮盈急于落袋（处置效应 · 过早卖赢家）
          </text>
          <text x="128" y="167" fontSize="10.2" fontWeight="600" fill="var(--accent-primary)">
            CPT 确定性等价 CE = +{p3.riskyEval.certaintyEquivalent.toFixed(0)} &lt; 3,000
          </text>

          {/* Quadrant 2: Gain x Low-p -> Risk Seeking (Lottery) */}
          <rect x="414" y="56" width="288" height="122" rx="10" fill="var(--bg-surface)" stroke="var(--accent-warning-border)" strokeWidth="1.5" />
          <rect x="426" y="66" width="124" height="22" rx="11" fill="var(--accent-warning-soft)" />
          <text x="488" y="81" textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--accent-warning)">
            风险寻求 · 彩票偏好
          </text>
          <text x="690" y="81" textAnchor="end" fontSize="11" fontWeight="700" fill="var(--accent-warning)">
            实证 {p14.empiricalMajorityPct}%
          </text>
          <text x="426" y="106" fontSize="11" fontWeight="600" fill="var(--ink-primary)">
            Problem 14：选 0.1% 赢 5,000，弃确定赢 5
          </text>
          <text x="426" y="128" fontSize="10.4" fill="var(--ink-secondary)">
            机制：倒 S 权重将 0.1% 极小概率放大逾十倍
          </text>
          <text x="426" y="148" fontSize="10.4" fill="var(--ink-muted)">
            现实写照：明知负期望仍买乐透、追逐高赔率冷门
          </text>
          <text x="426" y="167" fontSize="10.2" fontWeight="600" fill="var(--accent-warning)">
            CPT 确定性等价 CE = +{p14.riskyEval.certaintyEquivalent.toFixed(1)} &gt; 5
          </text>

          {/* Quadrant 3: Loss x High-p -> Risk Seeking (Desperate Gamble) */}
          <rect x="116" y="190" width="286" height="122" rx="10" fill="var(--bg-surface)" stroke="var(--accent-danger-border)" strokeWidth="1.5" />
          <rect x="128" y="200" width="124" height="22" rx="11" fill="var(--accent-danger-soft)" />
          <text x="190" y="215" textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--accent-danger)">
            风险寻求 · 孤注一掷
          </text>
          <text x="390" y="215" textAnchor="end" fontSize="11" fontWeight="700" fill="var(--accent-danger)">
            实证 {p3p.empiricalMajorityPct}%
          </text>
          <text x="128" y="240" fontSize="11" fontWeight="600" fill="var(--ink-primary)">
            Problem 3&apos;：选 80% 亏 4,000，逃避确定亏 3,000
          </text>
          <text x="128" y="262" fontSize="10.4" fill="var(--ink-secondary)">
            机制：损失区凸形减缓追加痛感 + 幻想 20% 翻盘
          </text>
          <text x="128" y="282" fontSize="10.4" fill="var(--ink-muted)">
            现实写照：股票深套拒不割肉、赛马末场重押翻本
          </text>
          <text x="128" y="301" fontSize="10.2" fontWeight="600" fill="var(--accent-danger)">
            CPT 确定性等价 CE = {p3p.riskyEval.certaintyEquivalent.toFixed(0)} &gt; −3,000
          </text>

          {/* Quadrant 4: Loss x Low-p -> Risk Averse (Insurance) */}
          <rect x="414" y="190" width="288" height="122" rx="10" fill="var(--bg-surface)" stroke="var(--accent-positive-border)" strokeWidth="1.5" />
          <rect x="426" y="200" width="124" height="22" rx="11" fill="var(--accent-positive-soft)" />
          <text x="488" y="215" textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--accent-positive)">
            风险厌恶 · 保险偏好
          </text>
          <text x="690" y="215" textAnchor="end" fontSize="11" fontWeight="700" fill="var(--accent-positive)">
            实证 {p14p.empiricalMajorityPct}%
          </text>
          <text x="426" y="240" fontSize="11" fontWeight="600" fill="var(--ink-primary)">
            Problem 14&apos;：宁愿确定付 5，回避 0.1% 亏 5,000
          </text>
          <text x="426" y="262" fontSize="10.4" fill="var(--ink-secondary)">
            机制：极小概率被高估，放大罕见灾祸心理权重
          </text>
          <text x="426" y="282" fontSize="10.4" fill="var(--ink-muted)">
            现实写照：愿付超额保费购买重疾险、航延险与延保
          </text>
          <text x="426" y="301" fontSize="10.2" fontWeight="600" fill="var(--accent-positive)">
            CPT 确定性等价 CE = {p14p.riskyEval.certaintyEquivalent.toFixed(1)} &lt; −5
          </text>
        </svg>
      </FigureCard>
    </FigureStack>
  );
}
