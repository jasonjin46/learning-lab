import { FigureCard, FigureStack } from '../../../shell/ui/FigureCard';
import {
  HOFFMANN_BENCHMARKS,
  analyzeScalingAndKvCache,
} from '../math/scalingKvCache';

// Live VRAM ledger for 70B-class model (80 layers, 64 Q-heads, d_head=128) at L=32K, Batch=8 on 2x80GB (160 GB) node
const BASE_70B = {
  paramsBillions: 70,
  tokensBillions: 1400,
  contextLength: 32768,
  batchSize: 8,
  numLayers: 80,
  numQueryHeads: 64,
  headDim: 128,
  gpuVramLimitGb: 160,
} as const;

const vramConfigs = [
  {
    label: 'MHA-64 + FP16',
    sub: '无 GQA 压缩（1×）',
    res: analyzeScalingAndKvCache({
      ...BASE_70B,
      numKvHeads: 64,
      kvQuantization: 'FP16',
    }),
  },
  {
    label: 'GQA-8 + FP16',
    sub: 'KV 压缩 8×',
    res: analyzeScalingAndKvCache({
      ...BASE_70B,
      numKvHeads: 8,
      kvQuantization: 'FP16',
    }),
  },
  {
    label: 'GQA-8 + FP8',
    sub: 'KV 压缩 16×',
    res: analyzeScalingAndKvCache({
      ...BASE_70B,
      numKvHeads: 8,
      kvQuantization: 'FP8',
    }),
  },
  {
    label: 'GQA-8 + INT4',
    sub: 'KV 压缩 32×',
    res: analyzeScalingAndKvCache({
      ...BASE_70B,
      numKvHeads: 8,
      kvQuantization: 'INT4',
    }),
  },
  {
    label: 'MQA-1 + FP8',
    sub: 'KV 压缩 128×',
    res: analyzeScalingAndKvCache({
      ...BASE_70B,
      numKvHeads: 1,
      kvQuantization: 'FP8',
    }),
  },
];

export function Fig05ScalingKvCache() {
  // ===== Figure 1: Log-Log Kaplan vs Chinchilla Plane =====
  // X-axis: Params N in [1B, 1000B] -> log10(N_B) in [0, 3]
  // Y-axis: Tokens D in [10B, 30000B] -> log10(D_B) in [1, 4.48]
  const sX0 = 72;
  const sX1 = 508;
  const sY0 = 42;
  const sY1 = 256;
  const logNMin = 0;
  const logNMax = 3;
  const logDMin = 1;
  const logDMax = 4.48;

  const mapNX = (nB: number) =>
    sX0 + ((Math.log10(nB) - logNMin) / (logNMax - logNMin)) * (sX1 - sX0);
  const mapDY = (dB: number) =>
    sY1 - ((Math.log10(dB) - logDMin) / (logDMax - logDMin)) * (sY1 - sY0);

  // Compute Chinchilla 1:1 line: D = 20 * N
  const chinLineStart = [mapNX(1), mapDY(20)];
  const chinLineEnd = [mapNX(1000), mapDY(20000)];

  // Compute Kaplan line passing near 1B -> 25B tok with slope d(log D)/d(log N) = 0.27 / 0.73 ≈ 0.37
  const kaplanD = (nB: number) => 25 * Math.pow(nB, 0.27 / 0.73);
  const kapLineStart = [mapNX(1), mapDY(kaplanD(1))];
  const kapLineEnd = [mapNX(1000), mapDY(kaplanD(1000))];

  // Iso-FLOP line for C = 6 * 70B * 1400B = 5.88e23 (passes through Chinchilla 70B/1400B and Gopher 280B/350B)
  const isoProduct = 70 * 1400; // N_B * D_B = 98,000
  const isoStartN = isoProduct / 25000; // ~3.92B
  const isoEndN = 1000;
  const isoStart = [mapNX(isoStartN), mapDY(25000)];
  const isoEnd = [mapNX(isoEndN), mapDY(isoProduct / isoEndN)];

  // Key benchmark anchors
  const ptGopher = [
    mapNX(HOFFMANN_BENCHMARKS.gopher280B.paramsB),
    mapDY(HOFFMANN_BENCHMARKS.gopher280B.tokensB),
  ];
  const ptChinchilla = [
    mapNX(HOFFMANN_BENCHMARKS.chinchilla70B.paramsB),
    mapDY(HOFFMANN_BENCHMARKS.chinchilla70B.tokensB),
  ];
  const ptLlama3 = [mapNX(8), mapDY(15000)]; // LLaMA-3 8B / 15T tokens

  // ===== Figure 2: Stacked VRAM Ledger Bars =====
  // Horizontal stacked bars: x from 158..660 (width 502) scaled on 0..320 GB (with overflow visual break for 770 GB MHA!)
  const bX0 = 158;
  const bW = 486;
  const vramScaleMax = 300;
  const mapGb = (gb: number) => Math.min(gb, vramScaleMax) / vramScaleMax * bW;
  const limit160X = bX0 + mapGb(160);

  return (
    <FigureStack>
      {/* ===== FIGURE 1: Kaplan vs Chinchilla Iso-FLOP Allocation ===== */}
      <FigureCard
        eyebrow="FIG 01 · PRETRAINING COMPUTE-OPTIMAL SCALING LAWS"
        title="Kaplan (2020) vs Chinchilla (2022) 等算力最优分配（C ≈ 6ND 双对数平面）"
        caption="沿同一条等算力斜线 C ≈ 5.8×10²³ FLOPs：Gopher 280B 沿 Kaplan 路线重参数轻数据（1.07 tok/param），仅得 60.0% MMLU；Chinchilla 70B 按 1:1 缩放法则喂足 1.4T tokens（20 tok/param），以 1/4 参数将 MMLU 推至 67.6%。高频部署的小模型（如 LLaMA-3 8B）则会刻意越过 Chinchilla 线实施过训练以换取长期低推理账单。"
        footnote="出处：Kaplan et al. (2020) 与 Hoffmann et al. (2022) Table A4；Chinchilla 损失公式 L̂(N,D) = 1.69 + 406.4/N^0.34 + 410.7/D^0.28。"
      >
        <svg
          viewBox="0 0 720 318"
          role="img"
          aria-label="Kaplan 与 Chinchilla 双对数算力分配图：展示等算力线上 Gopher 280B、Chinchilla 70B 与 LLaMA-3 8B 的位置对照"
        >
          <defs>
            <clipPath id="llm-f05a-clip">
              <rect x={sX0} y={sY0} width={sX1 - sX0} height={sY1 - sY0} />
            </clipPath>
          </defs>

          {/* Plot frame */}
          <rect x={sX0} y={sY0} width={sX1 - sX0} height={sY1 - sY0} rx={6} fill="var(--bg-surface)" stroke="var(--border-subtle)" />
          <text x={(sX0 + sX1) / 2} y={24} textAnchor="middle" fontSize={12.5} fontWeight={700} fill="var(--ink-primary)">
            参数规模 N vs 训练语料 D（双对数坐标）
          </text>

          {/* X grid (1B, 10B, 100B, 1T) */}
          {[
            { v: 1, lbl: '1B' },
            { v: 10, lbl: '10B' },
            { v: 100, lbl: '100B' },
            { v: 1000, lbl: '1T' },
          ].map((t) => {
            const x = mapNX(t.v);
            return (
              <g key={`nx-${t.v}`}>
                <line x1={x} y1={sY0} x2={x} y2={sY1} stroke="var(--chart-grid)" strokeWidth={1} />
                <text x={x} y={sY1 + 17} textAnchor="middle" fontSize={11} fill="var(--chart-label)">
                  {t.lbl}
                </text>
              </g>
            );
          })}

          {/* Y grid (10B, 100B, 1T, 10T) */}
          {[
            { v: 10, lbl: '10B' },
            { v: 100, lbl: '100B' },
            { v: 1000, lbl: '1T' },
            { v: 10000, lbl: '10T' },
          ].map((t) => {
            const y = mapDY(t.v);
            return (
              <g key={`dy-${t.v}`}>
                <line x1={sX0} y1={y} x2={sX1} y2={y} stroke="var(--chart-grid)" strokeWidth={1} />
                <text x={sX0 - 8} y={y + 4} textAnchor="end" fontSize={11} fill="var(--chart-label)">
                  {t.lbl}
                </text>
              </g>
            );
          })}

          {/* Clipped rays & iso-FLOP line */}
          <g clipPath="url(#llm-f05a-clip)">
            {/* Iso-FLOP diagonal */}
            <line
              x1={isoStart[0]}
              y1={isoStart[1]}
              x2={isoEnd[0]}
              y2={isoEnd[1]}
              stroke="var(--accent-purple)"
              strokeWidth={1.7}
              strokeDasharray="6,4"
            />
            {/* Kaplan ray */}
            <line
              x1={kapLineStart[0]}
              y1={kapLineStart[1]}
              x2={kapLineEnd[0]}
              y2={kapLineEnd[1]}
              stroke="var(--accent-warning)"
              strokeWidth={2.4}
              strokeDasharray="7,4"
            />
            {/* Chinchilla 1:1 ray */}
            <line
              x1={chinLineStart[0]}
              y1={chinLineStart[1]}
              x2={chinLineEnd[0]}
              y2={chinLineEnd[1]}
              stroke="var(--accent-positive)"
              strokeWidth={2.8}
            />
          </g>

          {/* Line labels */}
          <text x={mapNX(3.2)} y={mapDY(160)} fontSize={10.5} fontWeight={700} fill="var(--accent-positive)" transform={`rotate(-31, ${mapNX(3.2)}, ${mapDY(160)})`}>
            Chinchilla 1:1 最优线（D ≈ 20·N）
          </text>
          <text x={mapNX(4.5)} y={mapDY(32)} fontSize={10.5} fontWeight={700} fill="var(--accent-warning)" transform={`rotate(-12, ${mapNX(4.5)}, ${mapDY(32)})`}>
            Kaplan 路线（N ∝ C^0.73, D ∝ C^0.27）
          </text>
          <text x={mapNX(180)} y={mapDY(760)} fontSize={10} fontWeight={600} fill="var(--accent-purple)" transform={`rotate(30, ${mapNX(180)}, ${mapDY(760)})`}>
            等算力线 C ≈ 6ND
          </text>

          {/* Anchor Points */}
          <circle cx={ptGopher[0]} cy={ptGopher[1]} r={5.5} fill="var(--accent-warning)" stroke="var(--bg-surface)" strokeWidth={1.6} />
          <text x={ptGopher[0] - 8} y={ptGopher[1] + 18} textAnchor="middle" fontSize={10.5} fontWeight={700} fill="var(--accent-warning)">
            Gopher 280B (300B)
          </text>

          <circle cx={ptChinchilla[0]} cy={ptChinchilla[1]} r={6} fill="var(--accent-positive)" stroke="var(--bg-surface)" strokeWidth={1.8} />
          <text x={ptChinchilla[0] + 10} y={ptChinchilla[1] - 8} fontSize={11} fontWeight={700} fill="var(--accent-positive)">
            Chinchilla 70B (1.4T)
          </text>

          <circle cx={ptLlama3[0]} cy={ptLlama3[1]} r={5.2} fill="var(--accent-primary)" stroke="var(--bg-surface)" strokeWidth={1.6} />
          <text x={ptLlama3[0] + 10} y={ptLlama3[1] + 4} fontSize={10.5} fontWeight={700} fill="var(--accent-primary)">
            LLaMA-3 8B (15T · 刻意过训练)
          </text>

          {/* Axis labels */}
          <text x={(sX0 + sX1) / 2} y={295} textAnchor="middle" fontSize={12} fontWeight={600} fill="var(--ink-secondary)">
            模型参数量 N（Billions，对数刻度）
          </text>
          <text
            x={20}
            y={(sY0 + sY1) / 2}
            textAnchor="middle"
            fontSize={11}
            fill="var(--ink-muted)"
            transform={`rotate(-90, 20, ${(sY0 + sY1) / 2})`}
          >
            训练 Token 数 D（对数）
          </text>

          {/* Right Benchmark Card */}
          <rect x={524} y={42} width={180} height={214} rx={10} fill="var(--bg-surface)" stroke="var(--border-strong)" />
          <text x={614} y={64} textAnchor="middle" fontSize={12} fontWeight={700} fill="var(--ink-primary)">
            同算力实测胜负
          </text>
          <line x1={536} y1={74} x2={692} y2={74} stroke="var(--border-subtle)" />

          <rect x={532} y={84} width={164} height={68} rx={7} fill="var(--accent-positive-soft)" stroke="var(--accent-positive-border)" />
          <text x={540} y={102} fontSize={10.5} fontWeight={700} fill="var(--accent-positive)">
            Chinchilla 70B (20 t/P)
          </text>
          <text x={540} y={121} fontSize={11} fontFamily="var(--font-mono)" fill="var(--ink-primary)">
            MMLU:      {HOFFMANN_BENCHMARKS.chinchilla70B.mmluPct.toFixed(1)}%
          </text>
          <text x={540} y={139} fontSize={11} fontFamily="var(--font-mono)" fill="var(--ink-primary)">
            BIG-bench: {HOFFMANN_BENCHMARKS.chinchilla70B.bigBenchPct.toFixed(1)}%
          </text>

          <rect x={532} y={162} width={164} height={68} rx={7} fill="var(--accent-warning-soft)" stroke="var(--accent-warning-border)" />
          <text x={540} y={180} fontSize={10.5} fontWeight={700} fill="var(--accent-warning)">
            Gopher 280B (1.07 t/P)
          </text>
          <text x={540} y={199} fontSize={11} fontFamily="var(--font-mono)" fill="var(--ink-secondary)">
            MMLU:      {HOFFMANN_BENCHMARKS.gopher280B.mmluPct.toFixed(1)}%
          </text>
          <text x={540} y={217} fontSize={11} fontFamily="var(--font-mono)" fill="var(--ink-secondary)">
            BIG-bench: {HOFFMANN_BENCHMARKS.gopher280B.bigBenchPct.toFixed(1)}%
          </text>

          <text x={614} y={248} textAnchor="middle" fontSize={10.5} fontWeight={600} fill="var(--ink-muted)">
            推理显存与延迟同步降至 1/4
          </text>
        </svg>
      </FigureCard>

      {/* ===== FIGURE 2: Inference VRAM Ledger & GQA / Quantization ===== */}
      <FigureCard
        eyebrow="FIG 02 · INFERENCE VRAM LEDGER & KV-CACHE COMPRESSION"
        title="推理期显存账本堆叠图（70B 模型 · 32K 上下文 · 8 路并发 · 2×80GB 节点）"
        caption={`模型权重静态常驻（约 ${vramConfigs[0].res.weightsFootprintGb.toFixed(1)} GB），而 KV-Cache 随长度 L 与并发数 Batch 线性膨胀：传统 MHA-64 + FP16 的 KV 缓存单独暴涨至 ${vramConfigs[0].res.kvCacheGb.toFixed(0)} GB 瞬间爆显存；结合 GQA-8 与 INT4（32× 压缩）或 MQA + FP8，总显存压回 160 GB 安全红线内。`}
        footnote="由 scalingKvCache.ts 的 analyzeScalingAndKvCache 按精确字节公式 2 × 80层 × n_kv × 128 × 32768 × bytes × 8 计算（显存按 1 GB = 1024³ Bytes 二进制 GiB 口径换算）。"
      >
        <svg
          viewBox="0 0 720 316"
          role="img"
          aria-label="推理期模型权重与 KV-Cache 堆叠显存账本图，对比 MHA、GQA 与 FP8/INT4 量化压缩效果"
        >
          {/* Header & Legend */}
          <text x={20} y={26} fontSize={12} fontWeight={700} fill="var(--ink-primary)">
            KV 架构与精度配置
          </text>
          <g transform="translate(226, 12)">
            <rect x={0} y={2} width={14} height={12} rx={3} fill="var(--accent-primary)" opacity={0.82} />
            <text x={20} y={12} fontSize={11} fill="var(--ink-primary)">静态模型权重（FP16）</text>
            <rect x={152} y={2} width={14} height={12} rx={3} fill="var(--accent-danger)" opacity={0.88} />
            <text x={172} y={12} fontSize={11} fill="var(--ink-primary)">超限 KV-Cache</text>
            <rect x={268} y={2} width={14} height={12} rx={3} fill="var(--accent-positive)" opacity={0.88} />
            <text x={288} y={12} fontSize={11} fill="var(--ink-primary)">安全区 KV-Cache</text>
          </g>

          {/* Scale grid */}
          {[0, 80, 160, 240, 300].map((gb) => {
            const x = bX0 + mapGb(gb);
            const isLimit = gb === 160;
            return (
              <g key={`gb-${gb}`}>
                <line
                  x1={x}
                  y1={42}
                  x2={x}
                  y2={258}
                  stroke={isLimit ? 'var(--accent-danger)' : 'var(--chart-grid)'}
                  strokeWidth={isLimit ? 2 : 1}
                  strokeDasharray={isLimit ? '6,4' : 'none'}
                />
                <text
                  x={x}
                  y={274}
                  textAnchor="middle"
                  fontSize={10.5}
                  fontWeight={isLimit ? 700 : 400}
                  fill={isLimit ? 'var(--accent-danger)' : 'var(--chart-label)'}
                >
                  {gb === 300 ? '300+ GB' : `${gb} GB`}
                </text>
              </g>
            );
          })}

          {/* 160 GB redline pill */}
          <rect x={limit160X - 64} y={282} width={128} height={22} rx={5} fill="var(--accent-danger-soft)" stroke="var(--accent-danger-border)" />
          <text x={limit160X} y={297} textAnchor="middle" fontSize={10.5} fontWeight={700} fill="var(--accent-danger)">
            2×80GB = 160 GB 红线
          </text>

          {/* Stacked bars */}
          {vramConfigs.map((cfg, idx) => {
            const y = 50 + idx * 41;
            const wGb = cfg.res.weightsFootprintGb;
            const kvGb = cfg.res.kvCacheGb;
            const totGb = cfg.res.totalInferenceVramGb;
            const isOom = cfg.res.isOom;
            const wWidth = mapGb(wGb);
            const kvWidth = Math.max(4, mapGb(totGb) - wWidth);
            const isClipped = totGb > vramScaleMax;

            return (
              <g key={cfg.label}>
                <text x={20} y={y + 13} fontSize={11.5} fontWeight={700} fill="var(--ink-primary)">
                  {cfg.label}
                </text>
                <text x={20} y={y + 27} fontSize={10} fill="var(--ink-muted)">
                  {cfg.sub}
                </text>

                {/* Static Weights segment */}
                <rect
                  x={bX0}
                  y={y + 3}
                  width={wWidth}
                  height={24}
                  rx={4}
                  fill="var(--accent-primary)"
                  opacity={0.82}
                />
                <text
                  x={bX0 + wWidth / 2}
                  y={y + 19}
                  textAnchor="middle"
                  fontSize={10.5}
                  fontWeight={700}
                  fill="var(--badge-solid-fg)"
                >
                  权重 {wGb.toFixed(1)} GB
                </text>

                {/* Dynamic KV-Cache segment */}
                <rect
                  x={bX0 + wWidth + 2}
                  y={y + 3}
                  width={kvWidth}
                  height={24}
                  rx={4}
                  fill={isOom ? 'var(--accent-danger)' : 'var(--accent-positive)'}
                  opacity={0.88}
                />
                {kvWidth >= 78 && (
                  <text
                    x={bX0 + wWidth + 2 + kvWidth / 2}
                    y={y + 19}
                    textAnchor="middle"
                    fontSize={10.5}
                    fontWeight={700}
                    fill="var(--badge-solid-fg)"
                  >
                    KV {kvGb.toFixed(1)} GB{isClipped ? ' → 截断' : ''}
                  </text>
                )}

                {/* Right numeric summary badge */}
                <text
                  x={isClipped ? bX0 + bW + 8 : bX0 + wWidth + kvWidth + 10}
                  y={y + 19}
                  fontSize={10.5}
                  fontWeight={700}
                  fontFamily="var(--font-mono)"
                  fill={isOom ? 'var(--accent-danger)' : 'var(--accent-positive)'}
                >
                  {isClipped
                    ? `${totGb.toFixed(0)}G OOM`
                    : `${totGb.toFixed(1)}G ${isOom ? 'OOM' : '安全'}`}
                </text>
              </g>
            );
          })}
        </svg>
      </FigureCard>
    </FigureStack>
  );
}
