import { FigureCard, FigureStack } from '../../../shell/ui/FigureCard';
import {
  evaluateFeverCoughBenchmark,
  evaluateMaxGateBenchmark,
  runImportanceDiagnostic,
} from '../math/importanceShap';

// Run real 3-track importance diagnostic (unregularized deep GBDT exposing high-card noise trap)
const diag = runImportanceDiagnostic({
  nTrain: 240,
  nVal: 240,
  nNoiseFeatures: 2,
  maxDepth: 7,
  minDataInLeaf: 2,
  nTrees: 22,
  learningRate: 0.15,
  lambdaL2: 0,
  nPermutations: 20,
  noiseStd: 1.2,
  seed: 42,
});

// Exact Lundberg & Lee (2017) Fig. 4A & 4B benchmarks via pure TS Shapley solver
const fig4A = evaluateFeverCoughBenchmark(); // SHAP = [+1.0, +1.0, 0.0]
const fig4B = evaluateMaxGateBenchmark([5, 4, 0]); // SHAP = [+3.0, +2.0, 0.0]

const FEATURE_META: Record<
  string,
  { label: string; sub: string; isNoise: boolean; isBinary: boolean }
> = {
  binary_signal: {
    label: '二元强信号',
    sub: '仅 2 个取值（1 切点）',
    isNoise: false,
    isBinary: true,
  },
  continuous_signal: {
    label: '连续强信号',
    sub: '240 个连续取值',
    isNoise: false,
    isBinary: false,
  },
  weak_signal: {
    label: '弱连续信号',
    sub: '240 个连续取值',
    isNoise: false,
    isBinary: false,
  },
  high_card_noise_1: {
    label: '高基数纯噪声 #1',
    sub: '与 y 完全独立白噪声',
    isNoise: true,
    isBinary: false,
  },
  high_card_noise_2: {
    label: '高基数纯噪声 #2',
    sub: '与 y 完全独立白噪声',
    isNoise: true,
    isBinary: false,
  },
};

export function Fig09ImportanceShap() {
  const feats = diag.features;
  const maxSplit = Math.max(...feats.map((f) => f.splitShare), 0.35);
  const maxGain = Math.max(...feats.map((f) => f.gainShare), 0.35);
  const maxPerm = Math.max(
    ...feats.map((f) => Math.max(0, f.oosPermutationImportance)),
    1.0,
  );

  const topNoise = feats.find((f) => f.name === 'high_card_noise_1') ?? feats[3];
  const binSig = feats.find((f) => f.name === 'binary_signal') ?? feats[0];

  // Three horizontal bar tracks in Figure 1
  const cols = [
    {
      title: 'Split 次数占比（默认）',
      sub: '严重偏爱高基数噪声列',
      x0: 162,
      w: 152,
      accent: 'var(--accent-danger)',
      getVal: (f: (typeof feats)[number]) => f.splitShare,
      max: maxSplit,
      fmt: (f: (typeof feats)[number]) => `${(f.splitShare * 100).toFixed(1)}%`,
    },
    {
      title: '训练集 Gain 占比',
      sub: '过拟合仍给噪声分红',
      x0: 350,
      w: 152,
      accent: 'var(--accent-warning)',
      getVal: (f: (typeof feats)[number]) => f.gainShare,
      max: maxGain,
      fmt: (f: (typeof feats)[number]) => `${(f.gainShare * 100).toFixed(1)}%`,
    },
    {
      title: '验证集 OOS 置换 ΔMSE',
      sub: '真实还原信号、噪声归零',
      x0: 538,
      w: 152,
      accent: 'var(--accent-positive)',
      getVal: (f: (typeof feats)[number]) => Math.max(0, f.oosPermutationImportance),
      max: maxPerm,
      fmt: (f: (typeof feats)[number]) =>
        `${f.oosPermutationImportance >= 0 ? '+' : ''}${f.oosPermutationImportance.toFixed(2)}`,
    },
  ];

  // Figure 2: Fig. 4A (SHAP vs LIME) and Fig. 4B (SHAP vs Orig. DeepLIFT)
  // Left panel bar scale [-1.5, +1.5], shifted right to give feature labels clean clearance from -1.15
  const aZeroX = 216;
  const aScale = 64; // px per 1.0 unit
  const fig4ARows = [
    { name: '发烧 (Fever)', shap: fig4A.exact.values[0], lime: -1.15 },
    { name: '咳嗽 (Cough)', shap: fig4A.exact.values[1], lime: -1.15 },
    { name: '鼻塞 (无关)', shap: fig4A.exact.values[2], lime: -0.05 },
  ];

  // Right panel bar scale [0, 5.5]
  const bZeroX = 468;
  const bScale = 36; // px per 1.0 unit -> 5.0 = 180px
  const fig4BRows = [
    { name: 'x₁ = 5', shap: fig4B.exact.values[0], dl: 5.0 },
    { name: 'x₂ = 4', shap: fig4B.exact.values[1], dl: 0.0 },
    { name: 'x₃ = 0', shap: fig4B.exact.values[2], dl: 0.0 },
  ];

  return (
    <FigureStack>
      {/* ===== FIGURE 1: Split vs Gain vs OOS Permutation Bar Chart ===== */}
      <FigureCard
        eyebrow="FIG 01 · HIGH-CARDINALITY NOISE DISTORTION DIAGNOSTIC"
        title="高基数噪声特征在 Split、Gain 与样本外置换（OOS Permutation）中的排名反转"
        caption={`由真实无正则深树（max_depth=7, λ=0, 22 轮）实时测算：只有 1 个切点的“二元强信号”仅占 Split ${(binSig.splitShare * 100).toFixed(1)}%，被纯随机白噪声（#${1} 占 ${(topNoise.splitShare * 100).toFixed(1)}%）大幅碾压；一旦切到独立验证集 OOS 置换，二元强信号 ΔMSE = +${binSig.oosPermutationImportance.toFixed(2)} 居首位，两列纯噪声原形毕露（≈ 0）。`}
        footnote="实时运行 importanceShap.ts 的 runImportanceDiagnostic(seed=42)；注意强共线性特征下 OOS 置换会受代理掩盖与离流形组合影响。"
      >
        <svg
          viewBox="0 0 720 318"
          role="img"
          aria-label="高基数噪声特征在 Split 次数、训练集 Gain 与独立验证集 OOS 置换重要性中的三轨对比柱状图"
        >
          {/* Column Header Cards */}
          {cols.map((col) => (
            <g key={col.title}>
              <rect
                x={col.x0 - 6}
                y={12}
                width={col.w + 26}
                height={42}
                rx={7}
                fill="var(--bg-subtle)"
                stroke="var(--border-subtle)"
              />
              <text
                x={col.x0 + col.w / 2 + 7}
                y={30}
                textAnchor="middle"
                fontSize={11.5}
                fontWeight={700}
                fill="var(--ink-primary)"
              >
                {col.title}
              </text>
              <text
                x={col.x0 + col.w / 2 + 7}
                y={46}
                textAnchor="middle"
                fontSize={10.5}
                fill={col.accent}
              >
                {col.sub}
              </text>
            </g>
          ))}

          {/* Feature rows */}
          {feats.map((feat, rowIdx) => {
            const meta = FEATURE_META[feat.name] ?? {
              label: feat.name,
              sub: '',
              isNoise: false,
              isBinary: false,
            };
            const y = 70 + rowIdx * 44;
            const barFill = meta.isNoise
              ? 'var(--accent-danger)'
              : meta.isBinary
                ? 'var(--accent-positive)'
                : 'var(--accent-primary)';
            const rowBg = meta.isNoise
              ? 'var(--accent-danger-soft)'
              : meta.isBinary
                ? 'var(--accent-positive-soft)'
                : 'transparent';

            return (
              <g key={feat.name}>
                {/* Subtle highlight band for binary signal and noise rows */}
                {rowBg !== 'transparent' && (
                  <rect
                    x={14}
                    y={y - 4}
                    width={692}
                    height={38}
                    rx={6}
                    fill={rowBg}
                    opacity={0.55}
                  />
                )}

                {/* Left feature name */}
                <text
                  x={22}
                  y={y + 13}
                  fontSize={11.5}
                  fontWeight={700}
                  fill={
                    meta.isNoise
                      ? 'var(--accent-danger)'
                      : meta.isBinary
                        ? 'var(--accent-positive)'
                        : 'var(--ink-primary)'
                  }
                >
                  {meta.label}
                </text>
                <text x={22} y={y + 28} fontSize={10} fill="var(--ink-muted)">
                  {meta.sub}
                </text>

                {/* Bars in 3 tracks */}
                {cols.map((col) => {
                  const raw = col.getVal(feat);
                  const bw = Math.max(2, (raw / col.max) * (col.w - 42));
                  return (
                    <g key={`${feat.name}-${col.title}`}>
                      <rect
                        x={col.x0}
                        y={y + 6}
                        width={col.w - 42}
                        height={18}
                        rx={4}
                        fill="var(--bg-subtle)"
                      />
                      <rect
                        x={col.x0}
                        y={y + 6}
                        width={bw}
                        height={18}
                        rx={4}
                        fill={barFill}
                        opacity={meta.isNoise ? 0.9 : 0.85}
                      />
                      <text
                        x={col.x0 + col.w - 36}
                        y={y + 19}
                        fontSize={10.5}
                        fontWeight={700}
                        fontFamily="var(--font-mono)"
                        fill={meta.isNoise ? 'var(--accent-danger)' : 'var(--ink-primary)'}
                      >
                        {col.fmt(feat)}
                      </text>
                    </g>
                  );
                })}
              </g>
            );
          })}

          {/* Bottom diagnostic strip */}
          <rect x={16} y={292} width={688} height={20} rx={5} fill="var(--bg-subtle)" />
          <text x={360} y={306} textAnchor="middle" fontSize={11} fontWeight={600} fill="var(--ink-secondary)">
            训练 MSE = {diag.trainMse.toFixed(2)}（严重过拟合）vs 验证 MSE = {diag.valMse.toFixed(2)} · 选特征须以独立验证集 OOS 置换排雷
          </text>
        </svg>
      </FigureCard>

      {/* ===== FIGURE 2: SHAP Coalition Axioms & Lundberg & Lee Fig. 4A / 4B ===== */}
      <FigureCard
        eyebrow="FIG 02 · SHAPLEY AXIOMS & CONSISTENCY PARADOXES"
        title="SHAP 博弈论联盟边际贡献与 Lundberg & Lee (2017) Fig. 4A / 4B 对照"
        caption="左图（Model A，非单调病症评分）：SHAP 平均两种入场顺序（+5 与 −3）得出 [+1.0, +1.0, 0.0] 严格守恒于输出 2.0，而仅盯局部单步斜率的 LIME 判出负归因（≈ −1.15）。右图（Model B，max(5, 4, 0)）：SHAP 遍历 3! = 6 种排列精确给 x₂ = 4 分配 +2.0，避免原版 DeepLIFT 违背一致性公理将其归零。"
        footnote="精确 SHAP 值由 importanceShap.ts 的 evaluateFeverCoughBenchmark 与 evaluateMaxGateBenchmark 实时求解，与 Kernel SHAP 差值 < 1e-9。"
      >
        <svg
          viewBox="0 0 720 362"
          role="img"
          aria-label="Lundberg 与 Lee Fig. 4A 与 4B 归因对照图：SHAP 与 LIME、DeepLIFT 的一致性公理对比"
        >
          {/* ===== Left Panel: Model A (Fig. 4A) ===== */}
          <rect
            x={14}
            y={14}
            width={340}
            height={334}
            rx={10}
            fill="var(--bg-surface)"
            stroke="var(--border-strong)"
          />
          <text x={184} y={36} textAnchor="middle" fontSize={12.5} fontWeight={700} fill="var(--ink-primary)">
            Model A（Fig. 4A）：非单调病症评分
          </text>
          <text x={184} y={53} textAnchor="middle" fontSize={10.5} fill="var(--ink-muted)">
            f(∅)=0，单发烧/咳嗽=5，同时出现=2，鼻塞无关
          </text>

          {/* Mini coalition diamond */}
          <rect x={144} y={64} width={80} height={22} rx={5} fill="var(--bg-subtle)" stroke="var(--border-strong)" />
          <text x={184} y={79} textAnchor="middle" fontSize={10.5} fontFamily="var(--font-mono)" fill="var(--ink-primary)">
            ∅ → 0
          </text>

          <line x1={164} y1={86} x2={112} y2={106} stroke="var(--accent-positive)" strokeWidth={1.3} />
          <line x1={204} y1={86} x2={256} y2={106} stroke="var(--accent-positive)" strokeWidth={1.3} />
          <text x={122} y={98} fontSize={10} fontWeight={700} fill="var(--accent-positive)">+5</text>
          <text x={238} y={98} fontSize={10} fontWeight={700} fill="var(--accent-positive)">+5</text>

          <rect x={60} y={106} width={104} height={22} rx={5} fill="var(--accent-primary-soft)" stroke="var(--accent-primary-border)" />
          <text x={112} y={121} textAnchor="middle" fontSize={10.5} fill="var(--accent-primary)">
            {'{发烧}'} → 5
          </text>
          <rect x={204} y={106} width={104} height={22} rx={5} fill="var(--accent-primary-soft)" stroke="var(--accent-primary-border)" />
          <text x={256} y={121} textAnchor="middle" fontSize={10.5} fill="var(--accent-primary)">
            {'{咳嗽}'} → 5
          </text>

          <line x1={112} y1={128} x2={164} y2={148} stroke="var(--accent-danger)" strokeWidth={1.3} />
          <line x1={256} y1={128} x2={204} y2={148} stroke="var(--accent-danger)" strokeWidth={1.3} />
          <text x={122} y={144} fontSize={10} fontWeight={700} fill="var(--accent-danger)">−3</text>
          <text x={238} y={144} fontSize={10} fontWeight={700} fill="var(--accent-danger)">−3</text>

          <rect x={118} y={148} width={132} height={22} rx={5} fill="var(--accent-positive-soft)" stroke="var(--accent-positive)" />
          <text x={184} y={163} textAnchor="middle" fontSize={10.5} fontWeight={700} fill="var(--accent-positive)">
            {'{发烧, 咳嗽}'} → 2.0
          </text>

          {/* Diverging bar chart: SHAP vs LIME */}
          <line x1={aZeroX} y1={196} x2={aZeroX} y2={302} stroke="var(--chart-axis)" strokeWidth={1.3} />
          <text x={aZeroX} y={314} textAnchor="middle" fontSize={10} fill="var(--ink-muted)">0</text>
          <text x={aZeroX - aScale} y={314} textAnchor="middle" fontSize={10} fill="var(--ink-muted)">−1.0</text>
          <text x={aZeroX + aScale} y={314} textAnchor="middle" fontSize={10} fill="var(--ink-muted)">+1.0</text>

          {fig4ARows.map((row, i) => {
            const y = 204 + i * 32;
            const shapW = Math.abs(row.shap) * aScale;
            const limeW = Math.abs(row.lime) * aScale;
            return (
              <g key={row.name}>
                <text x={24} y={y + 15} fontSize={10.5} fontWeight={600} fill="var(--ink-primary)">
                  {row.name}
                </text>
                {/* SHAP bar (positive teal) */}
                <rect
                  x={aZeroX}
                  y={y}
                  width={Math.max(2, shapW)}
                  height={11}
                  rx={2.5}
                  fill="var(--accent-positive)"
                />
                <text
                  x={aZeroX + shapW + 5}
                  y={y + 9.5}
                  fontSize={10}
                  fontWeight={700}
                  fontFamily="var(--font-mono)"
                  fill="var(--accent-positive)"
                >
                  {row.shap >= 0 ? `+${row.shap.toFixed(1)}` : row.shap.toFixed(1)}
                </text>
                {/* LIME bar (negative danger) */}
                <rect
                  x={aZeroX - limeW}
                  y={y + 13}
                  width={Math.max(2, limeW)}
                  height={11}
                  rx={2.5}
                  fill="var(--accent-danger)"
                  opacity={0.82}
                />
                <text
                  x={aZeroX - limeW - 4}
                  y={y + 22.5}
                  textAnchor="end"
                  fontSize={9.5}
                  fontFamily="var(--font-mono)"
                  fill="var(--accent-danger)"
                >
                  {row.lime.toFixed(2)}
                </text>
              </g>
            );
          })}

          <text x={184} y={335} textAnchor="middle" fontSize={10} fontWeight={600} fill="var(--ink-secondary)">
            绿 = 精确 SHAP（守恒 = +2.0） · 红 = LIME（符号反转）
          </text>

          {/* ===== Right Panel: Model B (Fig. 4B) ===== */}
          <rect
            x={366}
            y={14}
            width={340}
            height={334}
            rx={10}
            fill="var(--bg-surface)"
            stroke="var(--border-strong)"
          />
          <text x={536} y={36} textAnchor="middle" fontSize={12.5} fontWeight={700} fill="var(--ink-primary)">
            Model B（Fig. 4B）：max(x₁, x₂, x₃) 门
          </text>
          <text x={536} y={53} textAnchor="middle" fontSize={10.5} fill="var(--ink-muted)">
            输入 (5, 4, 0) → 输出 5.0 · 3! = 6 种入场排列边际均值
          </text>

          {/* Two permutation group cards */}
          <rect x={380} y={66} width={312} height={44} rx={6} fill="var(--accent-primary-soft)" stroke="var(--accent-primary-border)" />
          <text x={392} y={83} fontSize={10.5} fontWeight={700} fill="var(--accent-primary)">
            3 种排列：x₁ 先于 x₂ 入场（x₁ 顶到 5，x₂ 无增量）
          </text>
          <text x={392} y={100} fontSize={10.5} fontFamily="var(--font-mono)" fill="var(--ink-secondary)">
            Δ(x₁) = +5,  Δ(x₂) = 0,  Δ(x₃) = 0
          </text>

          <rect x={380} y={118} width={312} height={60} rx={6} fill="var(--accent-positive-soft)" stroke="var(--accent-positive-border)" />
          <text x={392} y={135} fontSize={10.5} fontWeight={700} fill="var(--accent-positive)">
            3 种排列：x₂ 先于 x₁ 入场（x₂ 托底 +4，x₁ 补 +1）
          </text>
          <text x={392} y={152} fontSize={10.5} fontFamily="var(--font-mono)" fill="var(--ink-secondary)">
            Δ(x₁) = +1,  Δ(x₂) = +4,  Δ(x₃) = 0
          </text>
          <text x={392} y={169} fontSize={10.5} fontWeight={700} fontFamily="var(--font-mono)" fill="var(--accent-positive)">
            6 排列均值 ⇒ SHAP = [+3.0, +2.0, 0.0]
          </text>

          {/* Bar chart: SHAP vs Orig. DeepLIFT */}
          <line x1={bZeroX} y1={196} x2={bZeroX} y2={302} stroke="var(--chart-axis)" strokeWidth={1.3} />
          {[0, 2, 4, 5].map((tick) => (
            <text
              key={`bt-${tick}`}
              x={bZeroX + tick * bScale}
              y={314}
              textAnchor="middle"
              fontSize={10}
              fill="var(--ink-muted)"
            >
              +{tick}
            </text>
          ))}

          {fig4BRows.map((row, i) => {
            const y = 204 + i * 32;
            const shapW = row.shap * bScale;
            const dlW = row.dl * bScale;
            return (
              <g key={row.name}>
                <text x={380} y={y + 15} fontSize={11} fontWeight={700} fontFamily="var(--font-mono)" fill="var(--ink-primary)">
                  {row.name}
                </text>
                {/* SHAP */}
                <rect
                  x={bZeroX}
                  y={y}
                  width={Math.max(2, shapW)}
                  height={11}
                  rx={2.5}
                  fill="var(--accent-positive)"
                />
                <text
                  x={bZeroX + shapW + 5}
                  y={y + 9.5}
                  fontSize={10}
                  fontWeight={700}
                  fontFamily="var(--font-mono)"
                  fill="var(--accent-positive)"
                >
                  +{row.shap.toFixed(1)}
                </text>
                {/* Orig DeepLIFT */}
                <rect
                  x={bZeroX}
                  y={y + 13}
                  width={Math.max(2, dlW)}
                  height={11}
                  rx={2.5}
                  fill="var(--accent-warning)"
                  opacity={0.85}
                />
                <text
                  x={bZeroX + dlW + 5}
                  y={y + 22.5}
                  fontSize={10}
                  fontFamily="var(--font-mono)"
                  fill="var(--accent-warning)"
                >
                  +{row.dl.toFixed(1)}{i === 1 ? '（抹杀次强贡献）' : ''}
                </text>
              </g>
            );
          })}

          <text x={536} y={335} textAnchor="middle" fontSize={10} fontWeight={600} fill="var(--ink-secondary)">
            绿 = SHAP [+3, +2, 0] · 橙 = 原版 DeepLIFT [+5, 0, 0]
          </text>
        </svg>
      </FigureCard>
    </FigureStack>
  );
}
