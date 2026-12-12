import { FigureCard, FigureStack } from '../../../shell/ui/FigureCard';
import {
  WEI_2022_BENCHMARKS,
  computeMajorityVoteAccuracy,
  simulateCotAndTestTimeCompute,
} from '../math/cotTestTimeCompute';

const SC_SINGLE_P = 0.65;
const SC_M9_PROB = computeMajorityVoteAccuracy(SC_SINGLE_P, 9); // ~0.828

// Scale emergence sweep from 1B -> 540B using exact pure TS model from cotTestTimeCompute.ts
const SCALE_POINTS = [1, 2, 4, 8, 12, 20, 40, 62, 137, 300, 540];
const emergenceSweep = SCALE_POINTS.map((paramsB) => {
  const direct = simulateCotAndTestTimeCompute({
    modelParamsB: paramsB,
    reasoningSteps: 6,
    enableCot: false,
    numSamplesM: 1,
    temperature: 0,
    useCalculatorTool: false,
  });
  const cot = simulateCotAndTestTimeCompute({
    modelParamsB: paramsB,
    reasoningSteps: 6,
    enableCot: true,
    numSamplesM: 1,
    temperature: 0,
    useCalculatorTool: false,
  });
  return {
    paramsB,
    directPct: direct.directAccuracy * 100,
    cotPct: cot.singlePathCotAccuracy * 100,
  };
});

function buildPolyline(pts: Array<[number, number]>): string {
  return pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
}

export function Fig08CotTestTime() {
  // ===== Figure 2: Log-Scale Emergence Curve Coordinates =====
  const eX0 = 68;
  const eX1 = 508;
  const eY0 = 46;
  const eY1 = 252;
  const logMin = Math.log10(1); // 0
  const logMax = Math.log10(600); // ~2.78

  const mapParamX = (b: number) =>
    eX0 + ((Math.log10(b) - logMin) / (logMax - logMin)) * (eX1 - eX0);
  const mapAccY = (pct: number) => eY1 - (pct / 75) * (eY1 - eY0);

  const directPts = buildPolyline(
    emergenceSweep.map((d) => [mapParamX(d.paramsB), mapAccY(d.directPct)]),
  );
  const cotPts = buildPolyline(
    emergenceSweep.map((d) => [mapParamX(d.paramsB), mapAccY(d.cotPct)]),
  );

  const threshX = mapParamX(10);

  return (
    <FigureStack>
      {/* ===== FIGURE 1: Standard vs CoT vs Self-Consistency ===== */}
      <FigureCard
        eyebrow="FIG 01 · STANDARD VS COT VS SELF-CONSISTENCY ARCHITECTURE"
        title="三种推理范式结构对照：直接跳答 vs 思维链（CoT）草稿本 vs 自洽性多数投票"
        caption={`6 步难题按单步 75% 连乘仅剩 0.75⁶ ≈ 17.8%；思维链在输出答案前外化中间推理状态，将 PaLM 540B 的 GSM8K 从 17.9% 推至 56.9%；再在 T = 0.7 下独立采样 M = 9 条路径做多数投票，单路 65.0% 即可跃升至 ${(SC_M9_PROB * 100).toFixed(1)}%（若 T = 0 贪心则坍缩回单路径克隆）。`}
        footnote="出处：Wei et al. (2022) & Yao et al. (2023) Table 1；多数投票由 cotTestTimeCompute.ts 的二项分布函数精确计算。"
      >
        <svg
          viewBox="0 0 720 332"
          role="img"
          aria-label="直接跳答、思维链 CoT 与自洽性 Self-Consistency 多路径多数投票结构对照图"
        >
          <defs>
            <marker
              id="llm-f08a-arrow"
              viewBox="0 0 10 10"
              refX="8.5"
              refY="5"
              markerWidth="6.5"
              markerHeight="6.5"
              orient="auto"
            >
              <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="var(--ink-muted)" />
            </marker>
          </defs>

          {/* Row 1: Direct Prompting */}
          <rect x={14} y={14} width={692} height={74} rx={10} fill="var(--bg-surface)" stroke="var(--accent-danger-border)" />
          <text x={24} y={39} fontSize={11.5} fontWeight={700} fill="var(--accent-danger)">
            1. 直接跳答（Standard）
          </text>
          <text x={24} y={58} fontSize={10} fill="var(--ink-muted)">
            单次前向硬跨 6 步
          </text>
          <text x={24} y={74} fontSize={10.5} fontFamily="var(--font-mono)" fill="var(--accent-danger)">
            0.75⁶ ≈ 17.8%
          </text>

          <rect x={172} y={32} width={82} height={36} rx={6} fill="var(--bg-subtle)" stroke="var(--border-strong)" />
          <text x={213} y={54} textAnchor="middle" fontSize={11} fontWeight={600} fill="var(--ink-primary)">题目 Prompt</text>
          <line x1={254} y1={50} x2={424} y2={50} stroke="var(--accent-danger)" strokeWidth={1.8} strokeDasharray="5,4" markerEnd="url(#llm-f08a-arrow)" />
          <rect x={278} y={31} width={124} height={22} rx={4} fill="var(--accent-danger-soft)" />
          <text x={340} y={46} textAnchor="middle" fontSize={10} fontWeight={700} fill="var(--accent-danger)">
            跳过中间态（误差连乘）
          </text>
          <rect x={430} y={32} width={86} height={36} rx={6} fill="var(--accent-danger-soft)" stroke="var(--accent-danger)" />
          <text x={473} y={54} textAnchor="middle" fontSize={11} fontWeight={700} fill="var(--accent-danger)">直接吐答案</text>
          <text x={530} y={46} fontSize={11} fontWeight={700} fill="var(--ink-primary)">PaLM 540B GSM8K</text>
          <text x={530} y={64} fontSize={11} fontFamily="var(--font-mono)" fill="var(--accent-danger)">仅 17.9%</text>

          {/* Row 2: Chain-of-Thought (CoT) */}
          <rect x={14} y={100} width={692} height={84} rx={10} fill="var(--bg-surface)" stroke="var(--accent-primary-border)" />
          <text x={24} y={125} fontSize={11.5} fontWeight={700} fill="var(--accent-primary)">
            2. 思维链（CoT）
          </text>
          <text x={24} y={144} fontSize={10} fill="var(--ink-muted)">
            答案前外化自然语言草稿
          </text>
          <text x={24} y={162} fontSize={10} fill="var(--ink-secondary)">
            省略号 / 先答后解均无效
          </text>

          <rect x={172} y={118} width={62} height={36} rx={6} fill="var(--bg-subtle)" stroke="var(--border-strong)" />
          <text x={203} y={140} textAnchor="middle" fontSize={10.5} fontWeight={600} fill="var(--ink-primary)">Prompt</text>
          <line x1={234} y1={136} x2={248} y2={136} stroke="var(--ink-muted)" strokeWidth={1.4} markerEnd="url(#llm-f08a-arrow)" />

          {['步骤 1', '步骤 2', '步骤 k'].map((st, i) => {
            const bx = 252 + i * 64;
            return (
              <g key={st}>
                <rect x={bx} y={118} width={50} height={36} rx={6} fill="var(--accent-primary-soft)" stroke="var(--accent-primary-border)" />
                <text x={bx + 25} y={140} textAnchor="middle" fontSize={10.5} fontWeight={700} fill="var(--accent-primary)">{st}</text>
                <line x1={bx + 50} y1={136} x2={bx + 61} y2={136} stroke="var(--ink-muted)" strokeWidth={1.4} markerEnd="url(#llm-f08a-arrow)" />
              </g>
            );
          })}
          <rect x={446} y={118} width={70} height={36} rx={6} fill="var(--accent-primary)" />
          <text x={481} y={140} textAnchor="middle" fontSize={11} fontWeight={700} fill="var(--badge-solid-fg)">最终答案</text>

          <text x={530} y={132} fontSize={11} fontWeight={700} fill="var(--ink-primary)">PaLM 540B GSM8K</text>
          <text x={530} y={150} fontSize={11} fontWeight={700} fontFamily="var(--font-mono)" fill="var(--accent-primary)">跃升至 56.9%</text>
          <text x={344} y={173} textAnchor="middle" fontSize={10} fill="var(--ink-muted)">
            将长跳拆为高可靠局部条件转移；精确算术可外挂 Python 计算器消错
          </text>

          {/* Row 3: Self-Consistency (Majority Vote) */}
          <rect x={14} y={196} width={692} height={122} rx={10} fill="var(--bg-surface)" stroke="var(--accent-positive-border)" strokeWidth={1.5} />
          <text x={24} y={222} fontSize={11.5} fontWeight={700} fill="var(--accent-positive)">
            3. 自洽性多数表决
          </text>
          <text x={24} y={241} fontSize={10} fill="var(--ink-muted)">
            Self-Consistency (T=0.7)
          </text>
          <text x={24} y={260} fontSize={10} fill="var(--accent-positive)">
            独立采样 M 条推理轨迹
          </text>
          <text x={24} y={280} fontSize={9.5} fill="var(--accent-danger)">
            警示：T = 0 会坍缩为 1 条
          </text>

          <rect x={172} y={238} width={56} height={36} rx={6} fill="var(--bg-subtle)" stroke="var(--border-strong)" />
          <text x={200} y={260} textAnchor="middle" fontSize={10.5} fontWeight={600} fill="var(--ink-primary)">T = 0.7</text>

          {/* 3 parallel CoT paths */}
          {[
            { y: 210, lbl: '路径 1：拆解 A → 答 42 ✓', ok: true },
            { y: 244, lbl: '路径 2：算错 B → 答 39 ✗', ok: false },
            { y: 278, lbl: '路径 M：拆解 C → 答 42 ✓', ok: true },
          ].map((p) => (
            <g key={p.lbl}>
              <path d={`M 228 256 C 238 256, 238 ${p.y + 12}, 248 ${p.y + 12}`} fill="none" stroke="var(--ink-muted)" strokeWidth={1.25} markerEnd="url(#llm-f08a-arrow)" />
              <rect
                x={252}
                y={p.y}
                width={162}
                height={24}
                rx={5}
                fill={p.ok ? 'var(--accent-positive-soft)' : 'var(--accent-danger-soft)'}
                stroke={p.ok ? 'var(--accent-positive-border)' : 'var(--accent-danger-border)'}
              />
              <text x={333} y={p.y + 15.5} textAnchor="middle" fontSize={10} fontWeight={600} fill={p.ok ? 'var(--accent-positive)' : 'var(--accent-danger)'}>
                {p.lbl}
              </text>
              <path d={`M 414 ${p.y + 12} C 424 ${p.y + 12}, 426 256, 436 256`} fill="none" stroke="var(--ink-muted)" strokeWidth={1.25} markerEnd="url(#llm-f08a-arrow)" />
            </g>
          ))}

          {/* Majority vote hub */}
          <rect x={440} y={226} width={76} height={60} rx={8} fill="var(--accent-positive)" />
          <text x={478} y={251} textAnchor="middle" fontSize={11} fontWeight={700} fill="var(--badge-solid-fg)">
            多数表决
          </text>
          <text x={478} y={269} textAnchor="middle" fontSize={10.5} fontFamily="var(--font-mono)" fill="var(--badge-solid-fg)">
            选出 42
          </text>

          <text x={530} y={232} fontSize={10.5} fontWeight={700} fill="var(--ink-primary)">二项分布放大（p &gt; 50%）</text>
          <text x={530} y={251} fontSize={10.5} fontWeight={700} fontFamily="var(--font-mono)" fill="var(--accent-positive)">
            M=1: 65% → M=9: {(SC_M9_PROB * 100).toFixed(1)}%
          </text>
          <text x={530} y={271} fontSize={10} fill="var(--ink-secondary)">HotpotQA (M=21): 29.4→33.4</text>
          <text x={530} y={288} fontSize={10} fill="var(--ink-muted)">若 p &lt; 50%，多投反放大错解</text>
        </svg>
      </FigureCard>

      {/* ===== FIGURE 2: Wei et al. (2022) Scale Emergence Curve ===== */}
      <FigureCard
        eyebrow="FIG 02 · CHAIN-OF-THOUGHT SCALE EMERGENCE (WEI ET AL., 2022)"
        title="思维链的规模涌现曲线：小模型持平或退化，跨过百亿～千亿参数门槛后跃升"
        caption="在 6 步复合推理下，参数规模低于约 10B 的模型写长思维链极易语义跑偏并自洽圆谎，准确率反而低于直接跳答；一旦跨越约 10B–60B 涌现门槛，CoT 与 Standard Prompting 拉开显著剪刀差（PaLM 540B 在 GSM8K 从 17.9% 跃至 56.9%，MultiArith 从 42.2% 跃至 94.7%）。"
        footnote="出处：Wei et al. (2022) Fig. 4 & Table 2；连续趋势由 cotTestTimeCompute.ts 实时模拟，右栏锚定论文实测值。"
      >
        <svg
          viewBox="0 0 720 316"
          role="img"
          aria-label="Wei 等人 2022 思维链参数规模涌现曲线图：10B 以下退化，百亿至 540B 跨门槛跃升"
        >
          {/* Plot surface */}
          <rect x={eX0} y={eY0} width={eX1 - eX0} height={eY1 - eY0} rx={6} fill="var(--bg-surface)" stroke="var(--border-subtle)" />

          {/* Below vs Above emergence shading */}
          <rect x={eX0} y={eY0} width={threshX - eX0} height={eY1 - eY0} fill="var(--accent-warning-soft)" opacity={0.55} />
          <rect x={threshX} y={eY0} width={eX1 - threshX} height={eY1 - eY0} fill="var(--accent-positive-soft)" opacity={0.45} />

          {/* Zone headers */}
          <text x={(eX0 + threshX) / 2} y={28} textAnchor="middle" fontSize={11.5} fontWeight={700} fill="var(--accent-warning)">
            门槛之下（≲ 10B）
          </text>
          <text x={(eX0 + threshX) / 2} y={42} textAnchor="middle" fontSize={10} fill="var(--ink-muted)">
            长链易漂移，CoT 持平或反降
          </text>
          <text x={(threshX + eX1) / 2} y={28} textAnchor="middle" fontSize={11.5} fontWeight={700} fill="var(--accent-positive)">
            跨门槛涌现红利区（~10B → 540B）
          </text>
          <text x={(threshX + eX1) / 2} y={42} textAnchor="middle" fontSize={10} fill="var(--ink-muted)">
            显式拆解大幅抬升单步可靠率，拉出剪刀差
          </text>

          {/* Threshold line */}
          <line x1={threshX} y1={eY0} x2={threshX} y2={eY1} stroke="var(--accent-warning)" strokeWidth={1.6} strokeDasharray="5,4" />

          {/* Y grid */}
          {[0, 15, 30, 45, 60, 75].map((v) => {
            const y = mapAccY(v);
            return (
              <g key={`ey-${v}`}>
                <line x1={eX0} y1={y} x2={eX1} y2={y} stroke="var(--chart-grid)" strokeWidth={1} />
                <text x={eX0 - 8} y={y + 4} textAnchor="end" fontSize={10.5} fill="var(--chart-label)">
                  {v}%
                </text>
              </g>
            );
          })}

          {/* X log ticks */}
          {[1, 10, 62, 137, 540].map((b) => {
            const x = mapParamX(b);
            return (
              <g key={`ex-${b}`}>
                <line x1={x} y1={eY0} x2={x} y2={eY1} stroke="var(--chart-grid)" strokeWidth={1} />
                <text x={x} y={eY1 + 17} textAnchor="middle" fontSize={10.5} fontWeight={b === 10 ? 700 : 400} fill={b === 10 ? 'var(--accent-warning)' : 'var(--chart-label)'}>
                  {b}B
                </text>
              </g>
            );
          })}

          {/* Curves */}
          <polyline fill="none" stroke="var(--ink-muted)" strokeWidth={2.2} strokeDasharray="6,4" points={directPts} />
          <polyline fill="none" stroke="var(--accent-primary)" strokeWidth={2.9} points={cotPts} />

          {/* Exact GSM8K 540B paper anchors */}
          <circle cx={mapParamX(540)} cy={mapAccY(WEI_2022_BENCHMARKS.palm540bGsm8kCot)} r={5.5} fill="var(--accent-positive)" stroke="var(--bg-surface)" strokeWidth={1.6} />
          <text x={mapParamX(540) - 10} y={mapAccY(WEI_2022_BENCHMARKS.palm540bGsm8kCot) - 8} textAnchor="end" fontSize={11} fontWeight={700} fill="var(--accent-positive)">
            PaLM 540B CoT = {WEI_2022_BENCHMARKS.palm540bGsm8kCot}%
          </text>

          <circle cx={mapParamX(540)} cy={mapAccY(WEI_2022_BENCHMARKS.palm540bGsm8kStandard)} r={4.8} fill="var(--accent-danger)" stroke="var(--bg-surface)" strokeWidth={1.6} />
          <text x={mapParamX(540) - 10} y={mapAccY(WEI_2022_BENCHMARKS.palm540bGsm8kStandard) + 16} textAnchor="end" fontSize={11} fontWeight={700} fill="var(--accent-danger)">
            直接跳答 Standard = {WEI_2022_BENCHMARKS.palm540bGsm8kStandard}%
          </text>

          {/* Small-model degradation label */}
          <text x={mapParamX(3)} y={mapAccY(16)} textAnchor="middle" fontSize={10.5} fontWeight={700} fill="var(--accent-warning)">
            小模型 CoT 反降
          </text>

          {/* Axis labels */}
          <text x={(eX0 + eX1) / 2} y={292} textAnchor="middle" fontSize={11.5} fontWeight={600} fill="var(--ink-secondary)">
            模型参数规模（对数刻度）
          </text>
          <text
            x={18}
            y={(eY0 + eY1) / 2}
            textAnchor="middle"
            fontSize={11}
            fill="var(--ink-muted)"
            transform={`rotate(-90, 18, ${(eY0 + eY1) / 2})`}
          >
            多步推理准确率 (%)
          </text>

          {/* Right Benchmark & Boundary Card */}
          <rect x={524} y={46} width={180} height={206} rx={10} fill="var(--bg-surface)" stroke="var(--border-strong)" />
          <text x={614} y={68} textAnchor="middle" fontSize={12} fontWeight={700} fill="var(--ink-primary)">
            Wei (2022) 实证锚点
          </text>
          <line x1={536} y1={78} x2={692} y2={78} stroke="var(--border-subtle)" />

          <text x={538} y={97} fontSize={10.5} fontWeight={700} fill="var(--accent-primary)">PaLM 540B · GSM8K</text>
          <text x={538} y={114} fontSize={10.5} fontFamily="var(--font-mono)" fill="var(--ink-secondary)">
            17.9% → 56.9% (+39.0)
          </text>

          <text x={538} y={138} fontSize={10.5} fontWeight={700} fill="var(--accent-positive)">PaLM 540B · MultiArith</text>
          <text x={538} y={155} fontSize={10.5} fontFamily="var(--font-mono)" fill="var(--ink-secondary)">
            42.2% → 94.7% (+52.5)
          </text>

          <text x={538} y={179} fontSize={10.5} fontWeight={700} fill="var(--accent-purple)">Codex · GSM8K CoT</text>
          <text x={538} y={196} fontSize={10.5} fontFamily="var(--font-mono)" fill="var(--ink-secondary)">
            达 {WEI_2022_BENCHMARKS.codexGsm8kCot}%
          </text>

          <line x1={536} y1={210} x2={692} y2={210} stroke="var(--border-subtle)" />
          <text x={614} y={228} textAnchor="middle" fontSize={10} fontWeight={600} fill="var(--accent-danger)">
            注意不忠实思维链与示例敏感
          </text>
          <text x={614} y={243} textAnchor="middle" fontSize={9.5} fill="var(--ink-muted)">
            算术与校验须卸载给确定性工具
          </text>
        </svg>
      </FigureCard>
    </FigureStack>
  );
}
