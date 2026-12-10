import { useMemo, useState } from 'react';
import { Cpu, HardDrive } from 'lucide-react';
import {
  computeChinchillaLoss,
  HOFFMANN_BENCHMARKS,
  type KvQuantization,
} from '../math/scalingKvCache';
import {
  createL05DefaultChallengeInput,
  evaluateL05Challenge,
  LLM_CHALLENGES,
  type L05ChallengeInput,
} from '../math/challenges';
import { ChallengeCard } from '../../../shell/ui/ChallengeCard';
import { MetricCard } from '../../../shell/ui/MetricCard';
import { SliderControl } from '../../../shell/ui/SliderControl';
import { BarChartSvg, LineChartSvg, type ChartSeries } from '../../../shell/ui/SvgChart';

const CHALLENGE_META = LLM_CHALLENGES[4];
const KV_HEAD_OPTIONS = [64, 32, 16, 8, 4] as const;
const KV_QUANT_OPTIONS: readonly KvQuantization[] = ['FP16', 'FP8', 'INT4'];
const CONTEXT_OPTIONS = [4096, 8192, 16384, 32768] as const;

export function Sim05ScalingKvCache() {
  const [input, setInput] = useState<L05ChallengeInput>(() => createL05DefaultChallengeInput());

  const evaluation = useMemo(() => evaluateL05Challenge(input), [input]);
  const res = evaluation.result;

  // Iso-FLOPs curve at current compute budget C = 6*N*D
  const isoFlopsData = useMemo(() => {
    const paramSamples = [10, 20, 35, 50, 70, 100, 140, 200, 280];
    const losses = paramSamples.map((nB) => {
      const dB = Math.max(10, res.trainingFlops / (6 * nB * 1e9) / 1e9);
      return computeChinchillaLoss(nB, dB);
    });
    const optLossLine = paramSamples.map(() => res.chinchillaOptimalLoss);
    const closestIdx = paramSamples.reduce(
      (best, cur, idx) =>
        Math.abs(cur - res.chinchillaOptimalParamsB) < Math.abs(paramSamples[best] - res.chinchillaOptimalParamsB)
          ? idx
          : best,
      0,
    );
    const series: ChartSeries[] = [
      {
        id: 'isoflop-loss',
        label: '同算力预算 C 下预测交叉熵损失 L(N, D)',
        color: 'var(--accent-primary)',
        values: losses,
        strokeWidth: 2.6,
      },
      {
        id: 'opt-floor',
        label: 'Chinchilla 1:1 算力最优下界',
        color: 'var(--accent-positive)',
        values: optLossLine,
        strokeWidth: 1.8,
        dashed: true,
      },
    ];
    return { paramSamples, series, closestIdx };
  }, [res.trainingFlops, res.chinchillaOptimalLoss, res.chinchillaOptimalParamsB]);

  const vramBarItems = useMemo(
    () => [
      {
        label: '模型权重 (FP16)',
        value: Number(res.weightsFootprintGb.toFixed(1)),
        color: 'var(--accent-primary)',
        subLabel: `${input.paramsBillions}B 参数`,
      },
      {
        label: 'KV-Cache 显存',
        value: Number(res.kvCacheGb.toFixed(1)),
        color: 'var(--accent-purple)',
        subLabel: `GQA-${input.numKvHeads} · ${input.kvQuantization}`,
      },
      {
        label: '推理总显存占用',
        value: Number(res.totalInferenceVramGb.toFixed(1)),
        color: res.isOom ? 'var(--accent-danger)' : 'var(--accent-positive)',
        subLabel: res.isOom ? '超 160GB 爆显存!' : '安全落入节点内',
      },
      {
        label: '2×80GB 集群上限',
        value: input.gpuVramLimitGb,
        color: 'var(--accent-warning)',
        subLabel: '硬物理红线',
      },
    ],
    [
      res.weightsFootprintGb,
      res.kvCacheGb,
      res.totalInferenceVramGb,
      res.isOom,
      input.paramsBillions,
      input.numKvHeads,
      input.kvQuantization,
      input.gpuVramLimitGb,
    ],
  );

  const handleReset = () => {
    setInput(createL05DefaultChallengeInput());
  };

  const applyPreset = (kind: 'gopher-oom' | 'chinchilla-int4' | 'balanced-50b-fp8') => {
    if (kind === 'gopher-oom') {
      setInput(createL05DefaultChallengeInput());
    } else if (kind === 'chinchilla-int4') {
      setInput({
        paramsBillions: 70,
        tokensBillions: 1400,
        contextLength: 32768,
        batchSize: 8,
        numLayers: 80,
        numQueryHeads: 64,
        numKvHeads: 8,
        headDim: 128,
        kvQuantization: 'INT4',
        gpuVramLimitGb: 160,
      });
    } else {
      setInput({
        paramsBillions: 50,
        tokensBillions: 1000,
        contextLength: 32768,
        batchSize: 8,
        numLayers: 80,
        numQueryHeads: 64,
        numKvHeads: 8,
        headDim: 128,
        kvQuantization: 'FP8',
        gpuVramLimitGb: 160,
      });
    }
  };

  return (
    <section className="sim-card" aria-label="Scaling Laws 与 KV-Cache 推理显存实验室">
      <div className="sim-header">
        <div className="sim-title-group">
          <span className="sim-eyebrow">INTERACTIVE LAB 05 · CHINCHILLA SCALING &amp; KV-CACHE VRAM</span>
          <h3 className="sim-title">算力与显存墙：Chinchilla 1:1 均衡与 GQA/量化压缩</h3>
        </div>
        <div className="pill-group" role="group" aria-label="架构方案预设">
          <button
            type="button"
            className={`pill-btn ${
              input.paramsBillions === 280 && input.numKvHeads === 64 ? 'active' : ''
            }`}
            onClick={() => applyPreset('gopher-oom')}
          >
            默认 Gopher 爆显存态
          </button>
          <button
            type="button"
            className={`pill-btn ${
              input.paramsBillions === 50 && input.kvQuantization === 'FP8' ? 'active' : ''
            }`}
            onClick={() => applyPreset('balanced-50b-fp8')}
          >
            50B 均衡 + GQA-8 FP8
          </button>
          <button
            type="button"
            className={`pill-btn ${
              input.paramsBillions === 70 && input.kvQuantization === 'INT4' ? 'active' : ''
            }`}
            onClick={() => applyPreset('chinchilla-int4')}
          >
            Chinchilla 70B + GQA-8 INT4
          </button>
        </div>
      </div>

      <div className="sim-body">
        <div
          style={{
            padding: '0.65rem 0.9rem',
            borderRadius: 'var(--radius-md)',
            background: 'var(--accent-primary-soft)',
            border: '1px solid var(--accent-primary-border)',
            fontSize: '0.84rem',
            color: 'var(--ink-secondary)',
            lineHeight: 1.55,
          }}
        >
          <strong style={{ color: 'var(--accent-primary)' }}>推荐先这样玩：</strong>
          默认 280B 参数（只喂了 300B 数据）光模型权重就超 520 GB，加上 64 头 FP16 的 32K KV-Cache 直接炸穿 160 GB 集群！
          试着按 Chinchilla 定律把参数缩回 30B–70B 并把训练 Token 拉到约 20 倍参数量，再把 KV 头数砍到 8 头并开启 FP8/INT4 量化。
        </div>

        {/* Section A: Pretraining Scaling */}
        <div className="sim-controls-grid">
          <SliderControl
            id="sim05-params"
            label="模型参数规模 N (Billions)"
            value={input.paramsBillions}
            min={7}
            max={280}
            step={1}
            formatValue={(v) => `${v}B 参数`}
            helpText="模型权重 FP16 约占 1.86 GB / B；目标 ≥ 30B 且配足 15–35 tok/param"
            onChange={(v) => setInput((p) => ({ ...p, paramsBillions: v }))}
          />
          <SliderControl
            id="sim05-tokens"
            label="预训练语料量 D (Billions Tokens)"
            value={input.tokensBillions}
            min={100}
            max={2000}
            step={50}
            formatValue={(v) => `${(v / 1000).toFixed(2)}T (${v}B)`}
            helpText="Chinchilla 算力最优配比：约每 1B 参数喂入 20B tokens"
            onChange={(v) => setInput((p) => ({ ...p, tokensBillions: v }))}
          />
        </div>

        {/* Section B: Inference KV-Cache & Context */}
        <div className="sim-controls-grid">
          <SliderControl
            id="sim05-batch"
            label="并发推理批大小 (Batch Size)"
            value={input.batchSize}
            min={1}
            max={32}
            step={1}
            formatValue={(v) => `Batch = ${v} 路并发`}
            helpText="KV-Cache 显存与并发路数严格成正比（闯关要求 ≥ 8）"
            onChange={(v) => setInput((p) => ({ ...p, batchSize: v }))}
          />

          <div className="slider-field">
            <div className="slider-top">
              <span className="slider-label">上下文长度 L (Context Window)</span>
              <span className="slider-value">{input.contextLength.toLocaleString('en-US')} tokens</span>
            </div>
            <div className="pill-group" role="group" aria-label="上下文长度">
              {CONTEXT_OPTIONS.map((len) => (
                <button
                  key={len}
                  type="button"
                  className={`pill-btn ${input.contextLength === len ? 'active' : ''}`}
                  onClick={() => setInput((p) => ({ ...p, contextLength: len }))}
                >
                  {len >= 1024 ? `${Math.round(len / 1024)}K` : len}
                </button>
              ))}
            </div>
            <span className="slider-help">
              Prefill 算力随 L² 增长：当前相对 4K 放大 {res.prefillAttentionFlopsRelativeTo4k.toFixed(0)}×
            </span>
          </div>
        </div>

        <div className="sim-controls-grid">
          <div className="slider-field">
            <div className="slider-top">
              <span className="slider-label">GQA 分组查询 KV 头数 (n_kv_heads)</span>
              <span className="slider-value">
                {input.numKvHeads} 头（压缩比 {res.gqaCompressionRatio.toFixed(0)}×）
              </span>
            </div>
            <div className="pill-group" role="group" aria-label="KV 头数">
              {KV_HEAD_OPTIONS.map((heads) => (
                <button
                  key={heads}
                  type="button"
                  className={`pill-btn ${input.numKvHeads === heads ? 'active' : ''}`}
                  onClick={() => setInput((p) => ({ ...p, numKvHeads: heads }))}
                >
                  {heads === 64 ? '64 (全 MHA)' : `${heads} (GQA)`}
                </button>
              ))}
            </div>
          </div>

          <div className="slider-field">
            <div className="slider-top">
              <span className="slider-label">KV-Cache 存储精度 (Quantization)</span>
              <span className="slider-value">{input.kvQuantization}</span>
            </div>
            <div className="pill-group" role="group" aria-label="KV 量化精度">
              {KV_QUANT_OPTIONS.map((q) => (
                <button
                  key={q}
                  type="button"
                  className={`pill-btn ${input.kvQuantization === q ? 'active' : ''}`}
                  onClick={() => setInput((p) => ({ ...p, kvQuantization: q }))}
                >
                  {q === 'FP16' ? 'FP16 (2B)' : q === 'FP8' ? 'FP8 (1B)' : 'INT4 (0.5B)'}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Metrics */}
        <div className="sim-metrics-grid">
          <MetricCard
            label="总推理显存需求"
            value={`${res.totalInferenceVramGb.toFixed(1)} GB`}
            hint={`权重 ${res.weightsFootprintGb.toFixed(1)} + KV ${res.kvCacheGb.toFixed(1)} GB（上限 ${input.gpuVramLimitGb} GB）`}
            tone={res.isOom ? 'danger' : 'positive'}
          />
          <MetricCard
            label="Chinchilla 配比 (D/N)"
            value={`${res.tokensPerParam.toFixed(1)} tok/param`}
            hint={`同算力最优建议：${res.chinchillaOptimalParamsB.toFixed(0)}B 配 ${res.chinchillaOptimalTokensB.toFixed(0)}B tok`}
            tone={res.isComputeBalanced ? 'positive' : 'warning'}
          />
          <MetricCard
            label="预测预训练 Loss"
            value={res.chinchillaPredictedLoss.toFixed(3)}
            hint={`距同算力最优下界多出 +${res.lossGapVsOptimal.toFixed(3)}`}
            tone={res.lossGapVsOptimal < 0.03 ? 'positive' : 'warning'}
          />
          <MetricCard
            label="Prefill 注意力膨胀"
            value={`${res.prefillAttentionFlopsRelativeTo4k.toFixed(0)}× (vs 4K)`}
            hint={`总训练算力 C ≈ ${(res.trainingFlops / 1e23).toFixed(2)} × 10²³ FLOPs`}
            tone="neutral"
          />
        </div>

        {/* Dual Charts */}
        <div className="compare-grid">
          <div className="chart-frame">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.84rem', fontWeight: 700, color: 'var(--ink-primary)', marginBottom: '0.35rem' }}>
              <Cpu size={15} />
              <span>同算力预算 C 下 Iso-FLOPs 损失曲线（越低越聪明）</span>
            </div>
            <LineChartSvg
              series={isoFlopsData.series}
              verticalGuides={[
                {
                  xIndex: isoFlopsData.closestIdx,
                  label: `最优 ≈${res.chinchillaOptimalParamsB.toFixed(0)}B`,
                  color: 'var(--accent-positive)',
                },
              ]}
              xLabels={(idx) => `${isoFlopsData.paramSamples[idx] ?? ''}B`}
              yFormat={(v) => v.toFixed(2)}
              ariaLabel="相同训练算力预算下不同参数规模对应的预测损失 U 型曲线"
            />
            <div className="chart-legend">
              <span className="legend-item">
                <span className="legend-swatch" style={{ background: 'var(--accent-primary)' }} />
                当前 C 下预测 Loss
              </span>
              <span className="legend-item">
                <span className="legend-swatch" style={{ background: 'var(--accent-positive)' }} />
                Chinchilla 1:1 最优谷底
              </span>
            </div>
          </div>

          <div className="chart-frame">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.84rem', fontWeight: 700, color: 'var(--ink-primary)', marginBottom: '0.35rem' }}>
              <HardDrive size={15} />
              <span>2×80GB 推理显存拆解（GQA 压缩 {res.gqaCompressionRatio.toFixed(0)}×）</span>
            </div>
            <BarChartSvg
              items={vramBarItems}
              yFormat={(v) => `${Math.round(v)}G`}
              ariaLabel="模型权重与 KV-Cache 显存占用对比柱状图"
            />
          </div>
        </div>

        {/* Hoffmann (2022) Gopher vs Chinchilla benchmark table */}
        <div className="data-table-wrap">
          <table className="data-table" style={{ fontSize: '0.82rem' }}>
            <thead>
              <tr>
                <th>DeepMind 历史头对头实验 (2022)</th>
                <th className="num">参数量 N</th>
                <th className="num">训练量 D</th>
                <th className="num">Token/参数比</th>
                <th className="num">MMLU 准确率</th>
                <th className="num">BIG-bench 准确率</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>{HOFFMANN_BENCHMARKS.gopher280B.name}</strong></td>
                <td className="num mono">{HOFFMANN_BENCHMARKS.gopher280B.paramsB}B</td>
                <td className="num mono">{HOFFMANN_BENCHMARKS.gopher280B.tokensB}B</td>
                <td className="num mono">1.07× (严重饥饿)</td>
                <td className="num mono">{HOFFMANN_BENCHMARKS.gopher280B.mmluPct.toFixed(1)}%</td>
                <td className="num mono">{HOFFMANN_BENCHMARKS.gopher280B.bigBenchPct.toFixed(1)}%</td>
              </tr>
              <tr style={{ background: 'var(--accent-positive-soft)' }}>
                <td><strong>{HOFFMANN_BENCHMARKS.chinchilla70B.name}</strong></td>
                <td className="num mono">{HOFFMANN_BENCHMARKS.chinchilla70B.paramsB}B</td>
                <td className="num mono">{HOFFMANN_BENCHMARKS.chinchilla70B.tokensB}B</td>
                <td className="num mono"><strong>20.00× (1:1 最优)</strong></td>
                <td className="num mono"><strong>{HOFFMANN_BENCHMARKS.chinchilla70B.mmluPct.toFixed(1)}%</strong></td>
                <td className="num mono"><strong>{HOFFMANN_BENCHMARKS.chinchilla70B.bigBenchPct.toFixed(1)}%</strong></td>
              </tr>
            </tbody>
          </table>
        </div>

        <ChallengeCard
          courseSlug="llm-and-agents"
          lessonId={CHALLENGE_META.lessonId}
          challengeId={CHALLENGE_META.challengeId}
          title={CHALLENGE_META.title}
          goal={CHALLENGE_META.goal}
          isSolved={evaluation.isSolved}
          hint={CHALLENGE_META.hint}
          insightSummary={CHALLENGE_META.insightSummary}
          checklist={evaluation.checklist}
          progressLabel={evaluation.progressLabel}
          onResetChallenge={handleReset}
        />
      </div>
    </section>
  );
}
