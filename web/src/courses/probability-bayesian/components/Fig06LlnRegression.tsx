import { FigureCard, FigureStack } from '../../../shell/ui/FigureCard';
import {
  DEFAULT_L06_CHALLENGE_SEED,
  exactDiscreteArcsineProb,
  simulateCoinFlipPath,
  simulateRegressionToMean,
} from '../math/llnRegression';

// Figure 1A: 1,000-flip fair coin path showing relative rate convergence vs absolute lead wandering
const COIN_PATH = simulateCoinFlipPath(1000, DEFAULT_L06_CHALLENGE_SEED, 0.5);
// Downsample cleanly to ~100 plot points including exact endpoints
const SAMPLED_STEPS = COIN_PATH.steps.filter(
  (s) => s.step === 1 || s.step % 10 === 0 || s.step === COIN_PATH.numFlips,
);

// Figure 1B: Exact 40-step Discrete Arcsine Law distribution (halfSteps = 20 -> 21 discrete bins L=0,2,...,40)
const ARCSINE_BINS = Array.from({ length: 21 }, (_, k) => ({
  leadSteps: 2 * k,
  prob: exactDiscreteArcsineProb(20, k),
}));

// Smooth continuous arcsine density overlay scaled to match discrete bin mass (step width dx = 1/20 = 0.05)
const CONTINUOUS_ARCSINE_PTS = Array.from({ length: 91 }, (_, i) => {
  const frac = 0.015 + (i / 90) * 0.97;
  const density = 1 / (Math.PI * Math.sqrt(frac * (1 - frac)));
  return { frac, scaledMass: density * (1 / 20) };
});

// Figure 2: Flight-instructor Regression to the Mean (sigmaSkill = 8, sigmaNoise = 10 -> r = 64/164 = 39.0%)
const REG_SIM = simulateRegressionToMean({
  populationMean: 75,
  sigmaSkill: 8,
  sigmaNoise: 10,
  numSubjects: 240,
  seed: DEFAULT_L06_CHALLENGE_SEED,
});

export function Fig06LlnRegression() {
  // === Chart 1 Left: Dual-track LLN (x: 54..358) ===
  const lL = 56;
  const lR = 356;
  const xN = (n: number) => lL + (n / COIN_PATH.numFlips) * (lR - lL);

  // Upper sub-chart: Heads rate in [0.35, 0.65]
  const rateT = 44;
  const rateB = 148;
  const yRate = (r: number) =>
    rateB - ((Math.max(0.35, Math.min(0.65, r)) - 0.35) / 0.3) * (rateB - rateT);

  const ratePts = SAMPLED_STEPS.map((s) => `${xN(s.step).toFixed(1)},${yRate(s.headsRate).toFixed(1)}`).join(' ');
  const upperBandPts = SAMPLED_STEPS.filter((s) => s.step >= 20)
    .map((s) => `${xN(s.step).toFixed(1)},${yRate(0.5 + 1.96 * s.theoreticalSe).toFixed(1)}`)
    .join(' ');
  const lowerBandPts = SAMPLED_STEPS.filter((s) => s.step >= 20)
    .map((s) => `${xN(s.step).toFixed(1)},${yRate(0.5 - 1.96 * s.theoreticalSe).toFixed(1)}`)
    .join(' ');

  // Lower sub-chart: Signed absolute gap Heads - Tails
  const gapT = 186;
  const gapB = 286;
  const maxAbs = Math.max(40, Math.ceil((COIN_PATH.maxObservedAbsGap + 6) / 10) * 10);
  const yGap = (g: number) =>
    gapB - ((Math.max(-maxAbs, Math.min(maxAbs, g)) + maxAbs) / (2 * maxAbs)) * (gapB - gapT);

  const gapPts = SAMPLED_STEPS.map((s) => `${xN(s.step).toFixed(1)},${yGap(s.gap).toFixed(1)}`).join(' ');

  // === Chart 1 Right: Discrete Arcsine U-shape (x: 416..696) ===
  const aL = 418;
  const aR = 696;
  const aT = 56;
  const aB = 286;
  const maxProb = 0.145;
  const xArc = (frac: number) => aL + frac * (aR - aL);
  const yArc = (p: number) => aB - (Math.min(maxProb, p) / maxProb) * (aB - aT);

  const arcsineCurvePts = CONTINUOUS_ARCSINE_PTS.map(
    (pt) => `${xArc(pt.frac).toFixed(1)},${yArc(pt.scaledMass).toFixed(1)}`,
  ).join(' ');

  const pEdge = ARCSINE_BINS[0].prob * 100;
  const pMid = ARCSINE_BINS[10].prob * 100;

  // === Chart 2: Regression to the Mean scatter & shrinkage geometry ===
  const sL = 62;
  const sR = 426;
  const sT = 42;
  const sB = 286;
  const scMin = 40;
  const scMax = 110;
  const xSc = (v: number) => sL + ((Math.max(scMin, Math.min(scMax, v)) - scMin) / (scMax - scMin)) * (sR - sL);
  const ySc = (v: number) => sB - ((Math.max(scMin, Math.min(scMax, v)) - scMin) / (scMax - scMin)) * (sB - sT);

  const mu = REG_SIM.populationMean;
  const r = REG_SIM.theoreticalReliability;
  const regLineY1 = mu + r * (scMin - mu);
  const regLineY2 = mu + r * (scMax - mu);

  return (
    <FigureStack>
      <FigureCard
        eyebrow="FIG 06-A · LLN DENOMINATOR DILUTION & DISCRETE ARCSINE LAW"
        title="大数定律“分母稀释而非纠偏”与 40 步随机游走离散反正弦律 U 型分布"
        caption={`左图（1,000 次公平抛硬币真实模拟）：正面比例靠分母 N 增大收敛至 ${(COIN_PATH.finalHeadsRate * 100).toFixed(1)}%（误差仅 ${(COIN_PATH.finalRelError * 100).toFixed(2)}%），但绝对领先差最大漂移达 ${COIN_PATH.maxObservedAbsGap} 且并不主动归零。右图（40 步精确离散反正弦律）：势均力敌各领先 20 步的概率最低（${pMid.toFixed(2)}%），反而是全程领先或全程落后概率最高（两端各 ${pEdge.toFixed(2)}%，逾 4 倍）。`}
        footnote="精确公式：SE(p̂ₙ) = 0.5/√N；离散反正弦律 P(L₂ₘ = 2k) = C(2k,k)·C(2m−2k,m−k)·2⁻²ᵐ，渐近密度 f(x) = 1/(π√(x(1−x)))。[Doc02-GrinsteadSnell, p.13-16, p.500-505]"
      >
        <svg viewBox="0 0 720 338" role="img" aria-label="大数定律分母稀释双轨图与随机游走离散反正弦律U型分布图">
          {/* ===== LEFT PANEL: LLN Dual Track ===== */}
          <text x={lL} y="24" fontSize="11.8" fontWeight="700" fill="var(--accent-primary)">
            A. 相对比例 Heads / N（按 1/√N 收敛）
          </text>

          {/* Upper track gridlines */}
          {[0.35, 0.5, 0.65].map((rv) => (
            <g key={`r-${rv}`}>
              <line
                x1={lL}
                y1={yRate(rv)}
                x2={lR}
                y2={yRate(rv)}
                stroke={rv === 0.5 ? 'var(--accent-positive)' : 'var(--chart-grid)'}
                strokeWidth={rv === 0.5 ? 1.4 : 1}
                strokeDasharray={rv === 0.5 ? '4 3' : '2 3'}
              />
              <text x={lL - 7} y={yRate(rv) + 3.5} textAnchor="end" fontSize="9.8" fill="var(--ink-muted)">
                {(rv * 100).toFixed(0)}%
              </text>
            </g>
          ))}
          <polyline fill="none" stroke="var(--accent-positive)" strokeWidth="1.1" strokeDasharray="3 3" opacity="0.7" points={upperBandPts} />
          <polyline fill="none" stroke="var(--accent-positive)" strokeWidth="1.1" strokeDasharray="3 3" opacity="0.7" points={lowerBandPts} />
          <polyline fill="none" stroke="var(--accent-primary)" strokeWidth="2.1" points={ratePts} />
          <text x={lR} y={rateT + 10} textAnchor="end" fontSize="9.8" fill="var(--accent-positive)">
            ±1.96·(0.5/√N) 收敛包络
          </text>

          {/* Lower track: Absolute Lead Gap */}
          <text x={lL} y="174" fontSize="11.8" fontWeight="700" fill="var(--accent-danger)">
            B. 绝对差值 Heads − Tails（按 √N 自由漂移）
          </text>
          {[-maxAbs, 0, maxAbs].map((gv) => (
            <g key={`g-${gv}`}>
              <line
                x1={lL}
                y1={yGap(gv)}
                x2={lR}
                y2={yGap(gv)}
                stroke={gv === 0 ? 'var(--chart-axis)' : 'var(--chart-grid)'}
                strokeWidth={gv === 0 ? 1.4 : 1}
                strokeDasharray={gv === 0 ? undefined : '2 3'}
              />
              <text x={lL - 7} y={yGap(gv) + 3.5} textAnchor="end" fontSize="9.8" fill="var(--ink-muted)">
                {gv > 0 ? `+${gv}` : gv}
              </text>
            </g>
          ))}
          <polyline fill="none" stroke="var(--accent-danger)" strokeWidth="2" points={gapPts} />
          <text x={lR} y={gapT + 12} textAnchor="end" fontSize="9.8" fontWeight="600" fill="var(--accent-danger)">
            最大偏移 ±{COIN_PATH.maxObservedAbsGap}（不拉回 0）
          </text>

          {/* X-axis labels for Left Panel */}
          {[0, 250, 500, 750, 1000].map((n) => (
            <text key={n} x={xN(n)} y={gapB + 16} textAnchor="middle" fontSize="9.8" fill="var(--ink-muted)">
              {n}
            </text>
          ))}
          <text x={(lL + lR) / 2} y={gapB + 32} textAnchor="middle" fontSize="10.4" fill="var(--ink-secondary)">
            累计抛掷次数 N（无记忆独立试验）
          </text>

          {/* Vertical Divider */}
          <line x1="376" y1="16" x2="376" y2="322" stroke="var(--border-strong)" strokeWidth="1" strokeDasharray="4 4" />

          {/* ===== RIGHT PANEL: 40-step Discrete Arcsine U-Shape ===== */}
          <text x={aL} y="24" fontSize="11.8" fontWeight="700" fill="var(--ink-primary)">
            C. 40 步领先时间分布：离散反正弦律（U 型）
          </text>
          <text x={aL} y="41" fontSize="10.2" fill="var(--ink-muted)">
            实心柱 = 精确离散概率 · 虚线 = 渐近反正弦密度
          </text>

          {[0, 0.04, 0.08, 0.12].map((pv) => (
            <g key={`p-${pv}`}>
              <line
                x1={aL}
                y1={yArc(pv)}
                x2={aR}
                y2={yArc(pv)}
                stroke={pv === 0 ? 'var(--chart-axis)' : 'var(--chart-grid)'}
                strokeWidth={pv === 0 ? 1.5 : 1}
                strokeDasharray={pv === 0 ? undefined : '3 3'}
              />
              <text x={aL - 7} y={yArc(pv) + 3.5} textAnchor="end" fontSize="9.8" fill="var(--ink-muted)">
                {(pv * 100).toFixed(0)}%
              </text>
            </g>
          ))}

          {/* 21 Exact Discrete Arcsine Bars */}
          {ARCSINE_BINS.map((b, k) => {
            const cx = xArc(k / 20);
            const bw = 9;
            const yTop = yArc(b.prob);
            const isPeak = k === 0 || k === 20;
            const isTrough = k === 10;
            const fill = isPeak
              ? 'var(--accent-danger)'
              : isTrough
                ? 'var(--accent-positive)'
                : 'var(--accent-primary)';
            return (
              <rect
                key={b.leadSteps}
                x={cx - bw / 2}
                y={yTop}
                width={bw}
                height={aB - yTop}
                rx="2"
                fill={fill}
                opacity={isPeak || isTrough ? 0.95 : 0.65}
              />
            );
          })}

          {/* Continuous Asymptotic Arcsine Density Curve */}
          <polyline
            fill="none"
            stroke="var(--accent-warning)"
            strokeWidth="2"
            strokeDasharray="4 3"
            points={arcsineCurvePts}
          />

          {/* Peak & Trough Annotations */}
          <text x={xArc(0) + 8} y={yArc(ARCSINE_BINS[0].prob) - 7} fontSize="10" fontWeight="700" fill="var(--accent-danger)">
            全程落后 {pEdge.toFixed(1)}%
          </text>
          <text x={xArc(1) - 8} y={yArc(ARCSINE_BINS[20].prob) - 7} textAnchor="end" fontSize="10" fontWeight="700" fill="var(--accent-danger)">
            全程领先 {pEdge.toFixed(1)}%
          </text>
          <rect x={xArc(0.5) - 62} y={yArc(ARCSINE_BINS[10].prob) - 46} width="124" height="34" rx="6" fill="var(--accent-positive-soft)" stroke="var(--accent-positive-border)" />
          <text x={xArc(0.5)} y={yArc(ARCSINE_BINS[10].prob) - 31} textAnchor="middle" fontSize="10" fontWeight="700" fill="var(--accent-positive)">
            五五开最罕见（L=20）
          </text>
          <text x={xArc(0.5)} y={yArc(ARCSINE_BINS[10].prob) - 18} textAnchor="middle" fontSize="9.8" fill="var(--ink-secondary)">
            概率仅 {pMid.toFixed(2)}%（谷底）
          </text>

          {/* X-axis ticks */}
          {[0, 10, 20, 30, 40].map((l) => (
            <text key={l} x={xArc(l / 40)} y={aB + 16} textAnchor="middle" fontSize="9.8" fill="var(--ink-muted)">
              {l} 步
            </text>
          ))}
          <text x={(aL + aR) / 2} y={aB + 32} textAnchor="middle" fontSize="10.4" fill="var(--ink-secondary)">
            一方处于领先状态的累计步数（共 40 步）
          </text>
        </svg>
      </FigureCard>

      <FigureCard
        eyebrow="FIG 06-B · REGRESSION TO THE MEAN SIGNAL-TO-NOISE GEOMETRY"
        title="均值回归信噪比收缩几何图：r = Var(Skill) / [Var(Skill) + Var(Noise)]"
        caption={`在技能无任何变化（σ_Skill = ${REG_SIM.sigmaSkill}、随机风噪 σ_Noise = ${REG_SIM.sigmaNoise}，240 名飞行学员）的模拟中，信噪比 r = ${(r * 100).toFixed(1)}%，回归斜率远低于 45° 对角线。首轮排前 10% 的学员（均分 ${REG_SIM.topCohortRound1Mean.toFixed(1)}）次轮自然回落至 ${REG_SIM.topCohortRound2Mean.toFixed(1)}，倒数 10%（${REG_SIM.bottomCohortRound1Mean.toFixed(1)}）自然回升至 ${REG_SIM.bottomCohortRound2Mean.toFixed(1)}——与教官表扬或训斥毫无因果关系。`}
        footnote="期望回归方程：E[Score₂ − μ | Score₁ − μ] = r · (Score₁ − μ)，理论回缩幅度 1 − r = Var(Noise) / [Var(Skill) + Var(Noise)] = 61.0%。[Doc03-TK1974, p.1126-1127]"
      >
        <svg viewBox="0 0 720 334" role="img" aria-label="均值回归信噪比收缩散点与回归斜率几何图">
          <defs>
            <marker
              id="pb-f06b-arrow-dn"
              viewBox="0 0 10 10"
              refX="8.5"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1.2 L 9 5 L 0 8.8 z" fill="var(--accent-danger)" />
            </marker>
            <marker
              id="pb-f06b-arrow-up"
              viewBox="0 0 10 10"
              refX="8.5"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1.2 L 9 5 L 0 8.8 z" fill="var(--accent-positive)" />
            </marker>
          </defs>

          {/* Left Plot Header */}
          <text x={sL} y="24" fontSize="12" fontWeight="700" fill="var(--ink-primary)">
            首轮成绩（横轴）vs 复测成绩（纵轴）：零技能变化下的自然回缩
          </text>

          {/* Gridlines */}
          {[50, 75, 100].map((v) => (
            <g key={`grid-${v}`}>
              <line
                x1={sL}
                y1={ySc(v)}
                x2={sR}
                y2={ySc(v)}
                stroke={v === 75 ? 'var(--chart-axis)' : 'var(--chart-grid)'}
                strokeWidth={v === 75 ? 1.4 : 1}
                strokeDasharray={v === 75 ? '4 4' : '2 3'}
              />
              <line
                x1={xSc(v)}
                y1={sT}
                x2={xSc(v)}
                y2={sB}
                stroke={v === 75 ? 'var(--chart-axis)' : 'var(--chart-grid)'}
                strokeWidth={v === 75 ? 1.4 : 1}
                strokeDasharray={v === 75 ? '4 4' : '2 3'}
              />
              <text x={sL - 8} y={ySc(v) + 4} textAnchor="end" fontSize="10.2" fill="var(--ink-muted)">
                {v}
              </text>
              <text x={xSc(v)} y={sB + 16} textAnchor="middle" fontSize="10.2" fill="var(--ink-muted)">
                {v}
              </text>
            </g>
          ))}
          <text x={(sL + sR) / 2} y={sB + 34} textAnchor="middle" fontSize="10.8" fill="var(--ink-secondary)">
            第一轮观测成绩 Score₁（群体均值 μ = 75）
          </text>
          <text x="18" y={(sT + sB) / 2} textAnchor="middle" fontSize="10.8" fill="var(--ink-secondary)" transform={`rotate(-90 18 ${(sT + sB) / 2})`}>
            第二轮复测成绩 Score₂
          </text>

          {/* Outer Plot Frame */}
          <rect x={sL} y={sT} width={sR - sL} height={sB - sT} fill="none" stroke="var(--chart-axis)" strokeWidth="1.2" />

          {/* 45-degree No-Regression Diagonal (r = 1) */}
          <line
            x1={xSc(scMin)}
            y1={ySc(scMin)}
            x2={xSc(scMax)}
            y2={ySc(scMax)}
            stroke="var(--ink-muted)"
            strokeWidth="1.4"
            strokeDasharray="5 4"
          />
          <text x={xSc(103)} y={ySc(106)} textAnchor="end" fontSize="9.8" fill="var(--ink-muted)">
            y = x（无噪声 r=1）
          </text>

          {/* Scatter Points (240 simulated cadets) */}
          {REG_SIM.subjects.map((sub) => {
            const fill =
              sub.cohort === 'top10'
                ? 'var(--accent-danger)'
                : sub.cohort === 'bottom10'
                  ? 'var(--accent-positive)'
                  : 'var(--ink-muted)';
            const op = sub.cohort === 'middle' ? 0.34 : 0.78;
            return (
              <circle
                key={sub.id}
                cx={xSc(sub.round1Score)}
                cy={ySc(sub.round2Score)}
                r={sub.cohort === 'middle' ? 2.1 : 2.8}
                fill={fill}
                opacity={op}
              />
            );
          })}

          {/* Theoretical Regression Line (slope = r) */}
          <line
            x1={xSc(scMin)}
            y1={ySc(regLineY1)}
            x2={xSc(scMax)}
            y2={ySc(regLineY2)}
            stroke="var(--accent-primary)"
            strokeWidth="2.8"
          />
          <text x={xSc(108)} y={ySc(regLineY2) - 8} textAnchor="end" fontSize="10.5" fontWeight="700" fill="var(--accent-primary)">
            回归斜率 r = {r.toFixed(2)}
          </text>

          {/* Shrinkage Arrow for Top 10% Mean (from diagonal down to R2 mean) */}
          <line
            x1={xSc(REG_SIM.topCohortRound1Mean)}
            y1={ySc(REG_SIM.topCohortRound1Mean)}
            x2={xSc(REG_SIM.topCohortRound1Mean)}
            y2={ySc(REG_SIM.topCohortRound2Mean) - 4}
            stroke="var(--accent-danger)"
            strokeWidth="2.5"
            markerEnd="url(#pb-f06b-arrow-dn)"
          />
          <circle cx={xSc(REG_SIM.topCohortRound1Mean)} cy={ySc(REG_SIM.topCohortRound2Mean)} r="4.5" fill="var(--accent-danger)" />

          {/* Rebound Arrow for Bottom 10% Mean (from diagonal up to R2 mean) */}
          <line
            x1={xSc(REG_SIM.bottomCohortRound1Mean)}
            y1={ySc(REG_SIM.bottomCohortRound1Mean)}
            x2={xSc(REG_SIM.bottomCohortRound1Mean)}
            y2={ySc(REG_SIM.bottomCohortRound2Mean) + 4}
            stroke="var(--accent-positive)"
            strokeWidth="2.5"
            markerEnd="url(#pb-f06b-arrow-up)"
          />
          <circle cx={xSc(REG_SIM.bottomCohortRound1Mean)} cy={ySc(REG_SIM.bottomCohortRound2Mean)} r="4.5" fill="var(--accent-positive)" />

          {/* Right Panel: Signal-to-Noise Decomposition & 3 Regimes */}
          <rect
            x="448"
            y="24"
            width="254"
            height="292"
            rx="10"
            fill="var(--bg-surface)"
            stroke="var(--border-strong)"
          />
          <text x="464" y="48" fontSize="12" fontWeight="700" fill="var(--ink-primary)">
            信噪比 r 决定回缩幅度（1 − r）
          </text>

          {/* Formula Pill */}
          <rect x="456" y="58" width="238" height="36" rx="7" fill="var(--accent-primary-soft)" stroke="var(--accent-primary-border)" />
          <text x="575" y="74" textAnchor="middle" fontSize="9.3" fontWeight="700" fill="var(--accent-primary)">
            r = Var(Skill) / [Var(Skill) + Var(Noise)]
          </text>
          <text x="575" y="89" textAnchor="middle" fontSize="10" fill="var(--ink-secondary)">
            当前：64 / (64 + 100) = 0.39（回缩 61%）
          </text>

          {/* Top 10% & Bottom 10% Result Boxes */}
          <rect x="456" y="106" width="238" height="50" rx="7" fill="var(--accent-danger-soft)" stroke="var(--accent-danger-border)" />
          <text x="468" y="125" fontSize="10.8" fontWeight="700" fill="var(--accent-danger)">
            前 10% 顶尖组（误归因为“表扬有害”）
          </text>
          <text x="468" y="145" fontSize="10.5" fill="var(--ink-secondary)">
            首轮 {REG_SIM.topCohortRound1Mean.toFixed(1)} → 次轮 {REG_SIM.topCohortRound2Mean.toFixed(1)}（自然回落 {(REG_SIM.topCohortRegressionPct * 100).toFixed(0)}%）
          </text>

          <rect x="456" y="166" width="238" height="50" rx="7" fill="var(--accent-positive-soft)" stroke="var(--accent-positive-border)" />
          <text x="468" y="185" fontSize="10.8" fontWeight="700" fill="var(--accent-positive)">
            后 10% 垫底组（误归因为“惩罚有效”）
          </text>
          <text x="468" y="205" fontSize="10.5" fill="var(--ink-secondary)">
            首轮 {REG_SIM.bottomCohortRound1Mean.toFixed(1)} → 次轮 {REG_SIM.bottomCohortRound2Mean.toFixed(1)}（自然反弹 {(REG_SIM.bottomCohortRegressionPct * 100).toFixed(0)}%）
          </text>

          {/* 3-Regime Visual Scale */}
          <text x="464" y="238" fontSize="11" fontWeight="700" fill="var(--ink-primary)">
            三类活动的回归速度对照：
          </text>
          {[
            { lbl: '纯运气（如选股运气 r≈0.1）', rVal: 0.1, color: 'var(--accent-danger)' },
            { lbl: '风噪飞行（本例 r=0.39）', rVal: 0.39, color: 'var(--accent-warning)' },
            { lbl: '高度稳定技能（如象棋 r≈0.85）', rVal: 0.85, color: 'var(--accent-positive)' },
          ].map((reg, idx) => {
            const ry = 250 + idx * 21;
            return (
              <g key={reg.lbl}>
                <text x="464" y={ry + 9} fontSize="9.8" fill="var(--ink-secondary)">
                  {reg.lbl}
                </text>
                <rect x="616" y={ry} width="72" height="10" rx="5" fill="var(--bg-subtle)" />
                <rect x="616" y={ry} width={72 * reg.rVal} height="10" rx="5" fill={reg.color} />
              </g>
            );
          })}
        </svg>
      </FigureCard>
    </FigureStack>
  );
}
