import { useMemo, useState } from 'react';
import { Crosshair, RefreshCw, SlidersHorizontal, Target } from 'lucide-react';
import {
  runBiasVarianceDecomposition,
  runBiasVarianceSweep,
  type BiasVarianceModelType,
  type BiasVariancePreset,
  type BiasVarianceResult,
} from '../math/biasVariance';
import { MetricCard } from '../../../shell/ui/MetricCard';
import { SliderControl } from '../../../shell/ui/SliderControl';
import { ChallengeCard } from '../../../shell/ui/ChallengeCard';
import { evaluateL02BiasVarianceChallenge } from '../math/challenges';

type BvPresetId = 'high_bias' | 'sweet_spot' | 'high_variance' | 'custom';

interface BvPresetDef {
  id: Exclude<BvPresetId, 'custom'>;
  label: string;
  polyDegree: number;
  knnK: number;
  noiseStd: number;
  nRounds: number;
}

const BV_PRESETS: readonly BvPresetDef[] = [
  {
    id: 'high_bias',
    label: '太笨高偏差（欠拟合）',
    polyDegree: 1,
    knnK: 22,
    noiseStd: 0.35,
    nRounds: 45,
  },
  {
    id: 'sweet_spot',
    label: '黄金平衡点（最优）',
    polyDegree: 3,
    knnK: 5,
    noiseStd: 0.35,
    nRounds: 45,
  },
  {
    id: 'high_variance',
    label: '死记硬背高方差（过拟合）',
    polyDegree: 10,
    knnK: 1,
    noiseStd: 0.35,
    nRounds: 45,
  },
];

const SIGNAL_OPTIONS: ReadonlyArray<{ id: BiasVariancePreset; label: string }> = [
  { id: 'sine_quad', label: '弯曲波浪 (Sin+二次)' },
  { id: 'sine', label: '纯正弦波' },
  { id: 'linear', label: '纯直线规律' },
];

function fmt(v: number, digits = 3): string {
  if (!Number.isFinite(v)) return '∞';
  if (v >= 100) return v.toFixed(0);
  if (v >= 10) return v.toFixed(1);
  return v.toFixed(digits);
}

function pctShare(part: number, total: number): string {
  if (total <= 1e-12) return '0%';
  return `${Math.round((part / total) * 100)}%`;
}

function buildBvInsight(
  res: BiasVarianceResult,
  optimalComplexity: number,
  modelType: BiasVarianceModelType,
): string {
  const total = res.expectedTestMseExact;
  const biasPct = pctShare(res.biasSquared, total);
  const varPct = pctShare(res.variance, total);
  const noisePct = pctShare(res.irreducibleError, total);

  const paramText =
    modelType === 'poly' ? `多项式次数 d = ${res.complexity}` : `KNN 近邻数 K = ${res.complexity}（灵活度 1/K = ${(1 / res.complexity).toFixed(2)}）`;
  const optText =
    modelType === 'poly' ? `d* = ${optimalComplexity}` : `K* = ${optimalComplexity}`;

  if (res.biasSquared > res.variance * 2.2 && res.biasSquared > 0.06) {
    return `【高偏差主导 · 瞄准镜歪了】：在 ${paramText} 下，偏差平方 Bias² 占了总误差的 ${biasPct}（${fmt(res.biasSquared)}），而方差仅占 ${varPct}（${fmt(res.variance)}）。看左图——${res.nRounds} 个平行宇宙画出的灰线几乎紧紧抱团、手非常稳，但它们的平均蓝线系统性地偏离了真实绿虚线！对应右图靶心，箭全扎在偏离红心的一角。${
      modelType === 'poly'
        ? `把 d 往右调向 ${optText}，释放模型灵活度！`
        : `注意 KNN 方向相反：把 K 往左调小（靠近 ${optText}）才会提高灵活度！`
    }`;
  }

  if (res.variance > res.biasSquared * 2.2 && (res.variance > 0.03 || res.variance > res.irreducibleError * 0.25)) {
    return `【高方差主导 · 手抖像筛糠】：在 ${paramText} 下，方差暴涨至 ${fmt(res.variance)}（占总误差 ${varPct}），而偏差平方只有 ${fmt(res.biasSquared)}（${biasPct}）。看左图——蓝色平均线其实瞄得很准，但每换一批训练样本，灰色曲线就像受惊的意大利面条一样疯狂乱甩！对应右图靶心，箭虽然围绕红心分布，却散落得满靶都是。${
      modelType === 'poly'
        ? `把 d 往左收回 ${optText} 附近，或增加训练样本量，立刻见证手稳下来！`
        : `K = 1 是极度敏感的死记硬背（训练集误差恒为 0），把 K 往右增大到 ${optText} 附近平均更多邻居即可大幅降方差！`
    }`;
  }

  return `【黄金平衡区 · 误差逼近噪声极限】：在 ${paramText}（全范围最优 ${optText}）下，期望测试 MSE = ${fmt(total)} 严格等于 Bias²（${fmt(res.biasSquared)}，${biasPct}）+ Var（${fmt(res.variance)}，${varPct}）+ 不可约噪声 σ²（${fmt(res.irreducibleError)}，${noisePct}）。大部分剩余误差已经来自不可约随机噪声，说明模型既没太笨也没过度神经质！`;
}

export function Sim02BiasVariance() {
  const [modelType, setModelType] = useState<BiasVarianceModelType>('poly');
  const [preset, setPreset] = useState<BvPresetId>('high_variance');
  const [signal, setSignal] = useState<BiasVariancePreset>('sine_quad');
  const [degree, setDegree] = useState(10);
  const [knnK, setKnnK] = useState(1);
  const [nRounds, setNRounds] = useState(45);
  const [noiseStd, setNoiseStd] = useState(0.35);
  const [nTrain, setNTrain] = useState(30);
  const [seed, setSeed] = useState(101);

  const effectiveK = Math.min(knnK, nTrain);

  const applyPreset = (p: BvPresetDef) => {
    setPreset(p.id);
    setDegree(p.polyDegree);
    setKnnK(Math.min(p.knnK, nTrain));
    setNoiseStd(p.noiseStd);
    setNRounds(p.nRounds);
  };

  // Exact single-setting multi-round decomposition
  const result = useMemo(
    () =>
      runBiasVarianceDecomposition({
        modelType,
        degree,
        k: effectiveK,
        preset: signal,
        nTrain,
        nRounds,
        noiseStd,
        nGrid: 61,
        maxSampleCurves: 22,
        samplingMode: 'stratified',
        seed,
      }),
    [modelType, degree, effectiveK, signal, nTrain, nRounds, noiseStd, seed],
  );

  // Sweep across complexity ordered from LOW flexibility -> HIGH flexibility
  const sweep = useMemo(() => {
    const baseKnn = [30, 24, 18, 12, 8, 5, 3, 2, 1].filter((k) => k <= nTrain);
    if (!baseKnn.includes(effectiveK)) {
      baseKnn.push(effectiveK);
    }
    baseKnn.sort((a, b) => b - a);
    return runBiasVarianceSweep({
      modelType,
      complexities: modelType === 'poly' ? [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] : baseKnn,
      preset: signal,
      nTrain,
      nRounds: Math.min(nRounds, 40),
      noiseStd,
      nGrid: 41,
      samplingMode: 'stratified',
      seed,
    });
  }, [modelType, effectiveK, signal, nTrain, nRounds, noiseStd, seed]);

  // Exact Pythagorean identity verification error
  const pythagoreanSum = result.biasSquared + result.variance + result.irreducibleError;
  const identityGap = Math.abs(pythagoreanSum - result.expectedTestMseExact);

  // ===== Top-Left SVG: Spaghetti Plot =====
  const spaghettiGeom = useMemo(() => {
    const W = 440;
    const H = 270;
    const pad = { top: 20, right: 16, bottom: 30, left: 42 };
    const plotW = W - pad.left - pad.right;
    const plotH = H - pad.top - pad.bottom;

    const baseVals = [...result.trueCurve, ...result.meanCurve];
    const baseMin = Math.min(...baseVals);
    const baseMax = Math.max(...baseVals);
    const baseSpan = Math.max(baseMax - baseMin, 1.2);
    const yMin = baseMin - baseSpan * 0.55;
    const yMax = baseMax + baseSpan * 0.55;

    const xMin = result.gridX[0];
    const xMax = result.gridX[result.gridX.length - 1];

    const mapX = (x: number) => pad.left + ((x - xMin) / Math.max(xMax - xMin, 1e-6)) * plotW;
    const mapY = (y: number) => {
      const clamped = Math.max(yMin - baseSpan * 0.4, Math.min(yMax + baseSpan * 0.4, y));
      return pad.top + plotH * (1 - (clamped - yMin) / (yMax - yMin));
    };

    const toPolyline = (ys: readonly number[]) =>
      result.gridX.map((x, idx) => `${mapX(x).toFixed(1)},${mapY(ys[idx]).toFixed(1)}`).join(' ');

    const yTicks = [0, 0.25, 0.5, 0.75, 1].map((t) => yMin + t * (yMax - yMin));

    return { W, H, pad, plotW, plotH, mapX, mapY, toPolyline, yTicks };
  }, [result]);

  // ===== Top-Right SVG: Bullseye Dartboard =====
  const bullseyeGeom = useMemo(() => {
    const W = 270;
    const H = 270;
    const cx = W / 2;
    const cy = H / 2 - 4;
    const maxR = 104;

    const { biasCenterX, biasCenterY, biasMagnitude, stdMagnitude, darts } = result.bullseye;
    let maxDartDist = Math.max(biasMagnitude + stdMagnitude * 1.35, 0.45);
    for (const d of darts) {
      const dist = Math.hypot(d.x, d.y);
      if (dist > maxDartDist) maxDartDist = dist;
    }
    // Keep ring scale stable at 1.0 unless dispersion grows larger so user clearly feels spread!
    const domainR = Math.max(1.0, Math.ceil(maxDartDist * 4) / 4);
    const scale = maxR / domainR;

    const toSvgX = (x: number) => cx + x * scale;
    const toSvgY = (y: number) => cy - y * scale;

    return {
      W,
      H,
      cx,
      cy,
      maxR,
      domainR,
      scale,
      toSvgX,
      toSvgY,
      biasCenterX,
      biasCenterY,
      biasMagnitude,
      stdMagnitude,
      darts,
    };
  }, [result.bullseye]);

  // ===== Bottom SVG: Bias² + Var + σ² = Total Expected MSE Sweep =====
  const sweepGeom = useMemo(() => {
    const W = 740;
    const H = 250;
    const pad = { top: 24, right: 20, bottom: 38, left: 52 };
    const plotW = W - pad.left - pad.right;
    const plotH = H - pad.top - pad.bottom;

    const pts = sweep.points;
    const optPoint =
      pts.find((p) => p.complexity === sweep.optimalComplexity) ?? pts[0];
    const typicalVals = pts.map((p) => p.expectedTestMseExact).sort((a, b) => a - b);
    const p80 = typicalVals[Math.floor(typicalVals.length * 0.78)] ?? 1.0;
    const yMax = Math.max(
      optPoint.expectedTestMseExact * 4.2,
      p80 * 1.25,
      result.irreducibleError * 3.0,
      0.6,
    );

    const mapX = (idx: number) =>
      pts.length <= 1 ? pad.left : pad.left + (idx / (pts.length - 1)) * plotW;
    const mapY = (v: number) => {
      const capped = Math.min(v, yMax * 1.04);
      return pad.top + plotH * (1 - capped / yMax);
    };

    const makeLine = (getter: (p: (typeof pts)[number]) => number) =>
      pts.map((p, i) => `${mapX(i).toFixed(1)},${mapY(getter(p)).toFixed(1)}`).join(' ');

    const activeIdx = pts.findIndex((p) => p.complexity === result.complexity);
    const optIdx = pts.findIndex((p) => p.complexity === sweep.optimalComplexity);
    const yTicks = [0, 0.25, 0.5, 0.75, 1].map((t) => t * yMax);
    const anyOverflow = pts.some((p) => p.expectedTestMseExact > yMax);

    return {
      W,
      H,
      pad,
      plotW,
      plotH,
      pts,
      yMax,
      mapX,
      mapY,
      biasLine: makeLine((p) => p.biasSquared),
      varLine: makeLine((p) => p.variance),
      totalLine: makeLine((p) => p.expectedTestMseExact),
      activeIdx,
      optIdx,
      yTicks,
      anyOverflow,
    };
  }, [sweep, result.complexity, result.irreducibleError]);

  const dominantCulprit = useMemo(() => {
    if (result.biasSquared > result.variance * 1.8 && result.biasSquared > 0.05) {
      return { text: '高偏差（瞄准歪）', tone: 'warning' as const };
    }
    if (
      result.variance > result.biasSquared * 1.8 &&
      (result.variance > 0.03 || result.variance > result.irreducibleError * 0.25)
    ) {
      return { text: '高方差（手抖散）', tone: 'danger' as const };
    }
    return { text: '偏差-方差平衡', tone: 'positive' as const };
  }, [result.biasSquared, result.variance, result.irreducibleError]);

  // Stacked percentage widths for the exact identity bar
  const totalSafe = Math.max(result.expectedTestMseExact, 1e-9);
  const wBias = (result.biasSquared / totalSafe) * 100;
  const wVar = (result.variance / totalSafe) * 100;
  const wNoise = (result.irreducibleError / totalSafe) * 100;

  return (
    <section className="sim-card" aria-label="偏差与方差正交重抽样分解模拟器">
      <div className="sim-header">
        <div className="sim-title-group">
          <span className="sim-eyebrow">INTERACTIVE LAB 02 · BIAS-VARIANCE RESAMPLING</span>
          <h3 className="sim-title">偏差-方差正交分解实验室：平行宇宙重抽样与射箭靶心</h3>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', alignItems: 'center' }}>
          <div className="pill-group" role="group" aria-label="模型家族切换">
            <button
              type="button"
              className={`pill-btn ${modelType === 'poly' ? 'active' : ''}`}
              onClick={() => setModelType('poly')}
            >
              多项式回归 (d)
            </button>
            <button
              type="button"
              className={`pill-btn ${modelType === 'knn' ? 'active' : ''}`}
              onClick={() => setModelType('knn')}
            >
              K 近邻 KNN (K)
            </button>
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => setSeed((s) => s + 1)}
          >
            <RefreshCw size={14} />
            <span>重抽平行宇宙 (#{seed})</span>
          </button>
        </div>
      </div>

      <div className="sim-body">
        <div
          style={{
            padding: '0.55rem 0.85rem',
            borderRadius: 'var(--radius-md)',
            background: 'var(--accent-primary-soft)',
            fontSize: '0.82rem',
            color: 'var(--ink-secondary)',
            lineHeight: 1.55,
          }}
        >
          <strong style={{ color: 'var(--accent-primary)' }}>推荐这样动手玩：</strong>
          依次点击「太笨高偏差（欠拟合） → 黄金平衡点（最优） → 死记硬背高方差（过拟合）」，同时盯住左上角的灰色曲线群和右上角的射箭靶心；再切到右上角「K 近邻 KNN (K)」，体会为什么 <code>K=1</code> 是极端高方差、<code>K=22</code> 反而是高偏差！
        </div>

        {/* Presets & Signal */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.6rem',
          }}
        >
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.5rem' }}>
            <span
              style={{
                fontSize: '0.78rem',
                fontWeight: 600,
                color: 'var(--ink-muted)',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.3rem',
              }}
            >
              <Target size={14} />
              经典状态：
            </span>
            <div className="pill-group" role="group" aria-label="偏差方差状态预设">
              {BV_PRESETS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  className={`pill-btn ${preset === p.id ? 'active' : ''}`}
                  onClick={() => applyPreset(p)}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.45rem' }}>
            <span
              style={{
                fontSize: '0.78rem',
                fontWeight: 600,
                color: 'var(--ink-muted)',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.25rem',
              }}
            >
              <SlidersHorizontal size={13} />
              真实函数：
            </span>
            <div className="pill-group" role="group" aria-label="真实信号选择">
              {SIGNAL_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  className={`pill-btn ${signal === opt.id ? 'active' : ''}`}
                  onClick={() => {
                    setSignal(opt.id);
                    setPreset('custom');
                  }}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Sliders */}
        <div className="sim-controls-grid">
          {modelType === 'poly' ? (
            <SliderControl
              id="sim02-degree"
              label="多项式次数 d（向右 = 更灵活）"
              value={degree}
              min={1}
              max={12}
              step={1}
              formatValue={(v) => `d = ${v}`}
              helpText={`全范围最佳点在 d* = ${sweep.optimalComplexity}`}
              onChange={(v) => {
                setDegree(v);
                setPreset('custom');
              }}
            />
          ) : (
            <SliderControl
              id="sim02-k"
              label="KNN 近邻数 K（向左 = 更灵活！）"
              value={effectiveK}
              min={1}
              max={nTrain}
              step={1}
              formatValue={(v) => `K = ${v}`}
              helpText={`灵活度 1/K = ${(1 / effectiveK).toFixed(2)} · 全范围最佳 K* = ${sweep.optimalComplexity}`}
              onChange={(v) => {
                setKnnK(v);
                setPreset('custom');
              }}
            />
          )}
          <SliderControl
            id="sim02-rounds"
            label="平行宇宙重抽样轮数 R"
            value={nRounds}
            min={10}
            max={80}
            step={5}
            formatValue={(v) => `${v} 轮`}
            helpText="独立重抽 R 套训练集重新拟合，衡量摇摆幅度"
            onChange={(v) => {
              setNRounds(v);
              setPreset('custom');
            }}
          />
          <SliderControl
            id="sim02-noise"
            label="随机噪声标准差 σ"
            value={noiseStd}
            min={0.05}
            max={0.75}
            step={0.05}
            formatValue={(v) => `σ = ${v.toFixed(2)}`}
            helpText={`不可约噪声底线 σ² = ${fmt(noiseStd * noiseStd)}`}
            onChange={(v) => {
              setNoiseStd(v);
              setPreset('custom');
            }}
          />
          <SliderControl
            id="sim02-ntrain"
            label="每轮训练样本量 n"
            value={nTrain}
            min={18}
            max={48}
            step={6}
            formatValue={(v) => `n = ${v}`}
            helpText="增加训练样本量能有效压低高复杂度模型的方差"
            onChange={(v) => {
              setNTrain(v);
              if (knnK > v) setKnnK(v);
              setPreset('custom');
            }}
          />
        </div>

        {/* Top Row: Spaghetti Plot + Bullseye Dartboard */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 275px), 1fr))',
            gap: '0.9rem',
            alignItems: 'stretch',
          }}
        >
          {/* Spaghetti Plot */}
          <div className="chart-frame">
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'baseline',
                marginBottom: '0.35rem',
                fontSize: '0.8rem',
                fontWeight: 600,
                color: 'var(--ink-primary)',
              }}
            >
              <span>平行宇宙拟合曲线群（展示 {result.sampleCurves.length} / {result.nRounds} 轮）</span>
              <span className="mono" style={{ fontSize: '0.73rem', color: 'var(--ink-muted)' }}>
                {modelType === 'poly' ? `多项式 d=${degree}` : `KNN K=${effectiveK}`}
              </span>
            </div>
            <svg
              className="chart-svg"
              viewBox={`0 0 ${spaghettiGeom.W} ${spaghettiGeom.H}`}
              role="img"
              aria-label="多轮重抽样拟合曲线意大利面条图与均值曲线"
            >
              <defs>
                <clipPath id="sim02-spaghetti-clip">
                  <rect
                    x={spaghettiGeom.pad.left}
                    y={spaghettiGeom.pad.top}
                    width={spaghettiGeom.plotW}
                    height={spaghettiGeom.plotH}
                  />
                </clipPath>
              </defs>

              {spaghettiGeom.yTicks.map((val, i) => {
                const y = spaghettiGeom.mapY(val);
                return (
                  <g key={i}>
                    <line
                      x1={spaghettiGeom.pad.left}
                      y1={y}
                      x2={spaghettiGeom.W - spaghettiGeom.pad.right}
                      y2={y}
                      stroke="var(--chart-grid)"
                      strokeWidth={1}
                    />
                    <text
                      x={spaghettiGeom.pad.left - 6}
                      y={y + 3.5}
                      textAnchor="end"
                      fontSize={9.5}
                      fill="var(--chart-label)"
                      fontFamily="var(--font-mono)"
                    >
                      {val.toFixed(1)}
                    </text>
                  </g>
                );
              })}

              <line
                x1={spaghettiGeom.pad.left}
                y1={spaghettiGeom.pad.top + spaghettiGeom.plotH}
                x2={spaghettiGeom.W - spaghettiGeom.pad.right}
                y2={spaghettiGeom.pad.top + spaghettiGeom.plotH}
                stroke="var(--chart-axis)"
                strokeWidth={1}
              />

              <g clipPath="url(#sim02-spaghetti-clip)">
                {/* Individual resampling fits */}
                {result.sampleCurves.map((curve, idx) => (
                  <polyline
                    key={idx}
                    fill="none"
                    stroke="var(--ink-muted)"
                    strokeWidth={1.05}
                    strokeOpacity={0.32}
                    points={spaghettiGeom.toPolyline(curve)}
                  />
                ))}

                {/* True Curve */}
                <polyline
                  fill="none"
                  stroke="var(--accent-positive)"
                  strokeWidth={2.4}
                  strokeDasharray="6 4"
                  points={spaghettiGeom.toPolyline(result.trueCurve)}
                />

                {/* Mean Curve E[f_hat] */}
                <polyline
                  fill="none"
                  stroke="var(--accent-primary)"
                  strokeWidth={2.8}
                  strokeLinejoin="round"
                  points={spaghettiGeom.toPolyline(result.meanCurve)}
                />
              </g>

              {[-0.9, -0.45, 0, 0.45, 0.9].map((xv) => (
                <text
                  key={xv}
                  x={spaghettiGeom.mapX(xv)}
                  y={spaghettiGeom.H - 9}
                  textAnchor="middle"
                  fontSize={9.5}
                  fill="var(--chart-label)"
                  fontFamily="var(--font-mono)"
                >
                  {xv.toFixed(1)}
                </text>
              ))}
            </svg>
            <div className="chart-legend">
              <span className="legend-item">
                <span className="legend-swatch" style={{ background: 'var(--ink-muted)', opacity: 0.6 }} />
                单轮拟合（越散 = 方差越大）
              </span>
              <span className="legend-item">
                <span className="legend-swatch" style={{ background: 'var(--accent-primary)' }} />
                平均预测 E[f̂]
              </span>
              <span className="legend-item">
                <span className="legend-swatch" style={{ background: 'var(--accent-positive)' }} />
                真实规律 f(x)（蓝绿差距 = 偏差）
              </span>
            </div>
          </div>

          {/* Exact Isometric Bullseye Dartboard */}
          <div className="chart-frame" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '0.2rem',
                fontSize: '0.8rem',
                fontWeight: 600,
                color: 'var(--ink-primary)',
              }}
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                <Crosshair size={14} color="var(--accent-danger)" />
                射箭靶心图（按真实误差等比缩放）
              </span>
              <span className="mono" style={{ fontSize: '0.72rem', color: 'var(--ink-muted)' }}>
                外圈 R = {bullseyeGeom.domainR.toFixed(2)}
              </span>
            </div>
            <svg
              className="chart-svg"
              viewBox={`0 0 ${bullseyeGeom.W} ${bullseyeGeom.H}`}
              role="img"
              aria-label="偏差与方差等距射箭靶心可视化"
            >
              {/* Concentric rings */}
              {[1, 0.75, 0.5, 0.25].map((frac, i) => (
                <circle
                  key={frac}
                  cx={bullseyeGeom.cx}
                  cy={bullseyeGeom.cy}
                  r={bullseyeGeom.maxR * frac}
                  fill={i % 2 === 0 ? 'var(--bg-subtle)' : 'var(--chart-surface)'}
                  stroke="var(--chart-axis)"
                  strokeWidth={1}
                />
              ))}

              {/* Crosshair */}
              <line
                x1={bullseyeGeom.cx - bullseyeGeom.maxR}
                y1={bullseyeGeom.cy}
                x2={bullseyeGeom.cx + bullseyeGeom.maxR}
                y2={bullseyeGeom.cy}
                stroke="var(--chart-axis)"
                strokeDasharray="3 3"
              />
              <line
                x1={bullseyeGeom.cx}
                y1={bullseyeGeom.cy - bullseyeGeom.maxR}
                x2={bullseyeGeom.cx}
                y2={bullseyeGeom.cy + bullseyeGeom.maxR}
                stroke="var(--chart-axis)"
                strokeDasharray="3 3"
              />

              {/* Red True Bullseye */}
              <circle cx={bullseyeGeom.cx} cy={bullseyeGeom.cy} r={6.5} fill="var(--accent-danger)" fillOpacity={0.2} />
              <circle cx={bullseyeGeom.cx} cy={bullseyeGeom.cy} r={3.2} fill="var(--accent-danger)" />

              {/* Dispersion circle (1 SD = sqrt(Var)) around bias centroid */}
              <circle
                cx={bullseyeGeom.toSvgX(bullseyeGeom.biasCenterX)}
                cy={bullseyeGeom.toSvgY(bullseyeGeom.biasCenterY)}
                r={Math.min(bullseyeGeom.maxR * 1.15, bullseyeGeom.stdMagnitude * bullseyeGeom.scale)}
                fill="var(--accent-primary)"
                fillOpacity={0.08}
                stroke="var(--accent-primary)"
                strokeWidth={1.3}
                strokeDasharray="4 3"
              />

              {/* Bias vector from center to centroid */}
              {bullseyeGeom.biasMagnitude > 0.025 && (
                <line
                  x1={bullseyeGeom.cx}
                  y1={bullseyeGeom.cy}
                  x2={bullseyeGeom.toSvgX(bullseyeGeom.biasCenterX)}
                  y2={bullseyeGeom.toSvgY(bullseyeGeom.biasCenterY)}
                  stroke="var(--accent-warning)"
                  strokeWidth={2.2}
                />
              )}

              {/* Individual Darts */}
              {bullseyeGeom.darts.map((d) => (
                <circle
                  key={d.round}
                  cx={bullseyeGeom.toSvgX(d.x)}
                  cy={bullseyeGeom.toSvgY(d.y)}
                  r={3.2}
                  fill="var(--accent-primary)"
                  fillOpacity={0.78}
                  stroke="var(--chart-surface)"
                  strokeWidth={0.9}
                />
              ))}

              {/* Mean Centroid Cross */}
              <g
                transform={`translate(${bullseyeGeom.toSvgX(bullseyeGeom.biasCenterX)}, ${bullseyeGeom.toSvgY(bullseyeGeom.biasCenterY)})`}
              >
                <line x1={-5} y1={0} x2={5} y2={0} stroke="var(--accent-warning)" strokeWidth={2.2} />
                <line x1={0} y1={-5} x2={0} y2={5} stroke="var(--accent-warning)" strokeWidth={2.2} />
              </g>

              {/* Bottom caption inside SVG */}
              <text
                x={bullseyeGeom.cx}
                y={bullseyeGeom.H - 6}
                textAnchor="middle"
                fontSize={9.5}
                fill="var(--ink-secondary)"
                fontFamily="var(--font-mono)"
              >
                偏心距|Bias|={bullseyeGeom.biasMagnitude.toFixed(2)} · 散开半径√Var={bullseyeGeom.stdMagnitude.toFixed(2)}
              </text>
            </svg>
            <div className="chart-legend" style={{ marginTop: '0.2rem', justifyContent: 'center' }}>
              <span className="legend-item">
                <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--accent-danger)', display: 'inline-block' }} />
                真实红心
              </span>
              <span className="legend-item">
                <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--accent-primary)', display: 'inline-block' }} />
                各宇宙落点
              </span>
              <span className="legend-item">
                <span className="legend-swatch" style={{ background: 'var(--accent-warning)' }} />
                偏差距离
              </span>
            </div>
          </div>
        </div>

        {/* Exact Pythagorean Identity Stacked Bar */}
        <div
          style={{
            background: 'var(--bg-page)',
            border: '1px solid var(--border-subtle)',
            borderRadius: 'var(--radius-md)',
            padding: '0.8rem 0.95rem',
          }}
        >
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'baseline',
              gap: '0.4rem',
              marginBottom: '0.45rem',
              fontSize: '0.8rem',
            }}
          >
            <span style={{ fontWeight: 700, color: 'var(--ink-primary)' }}>
              三项误差严丝合缝相加验算（当前配置）：
            </span>
            <span className="mono" style={{ fontSize: '0.78rem', color: 'var(--ink-secondary)' }}>
              Bias² ({fmt(result.biasSquared)}) + Var ({fmt(result.variance)}) + σ² ({fmt(result.irreducibleError)}) ={' '}
              <strong style={{ color: 'var(--accent-primary)' }}>{fmt(result.expectedTestMseExact)}</strong>
              <span style={{ color: 'var(--accent-positive)', marginLeft: '0.45rem' }}>
                (残差 {identityGap.toExponential(1)})
              </span>
            </span>
          </div>
          <div
            style={{
              display: 'flex',
              height: '14px',
              borderRadius: '999px',
              overflow: 'hidden',
              background: 'var(--bg-muted)',
              border: '1px solid var(--border-subtle)',
            }}
            aria-label="偏差平方、方差与不可约误差占比堆叠条"
          >
            <div
              style={{ width: `${wBias}%`, background: 'var(--accent-warning)', transition: 'width 0.18s ease' }}
              title={`Bias²: ${pctShare(result.biasSquared, totalSafe)}`}
            />
            <div
              style={{ width: `${wVar}%`, background: 'var(--accent-danger)', transition: 'width 0.18s ease' }}
              title={`Variance: ${pctShare(result.variance, totalSafe)}`}
            />
            <div
              style={{ width: `${wNoise}%`, background: 'var(--chart-label)', transition: 'width 0.18s ease' }}
              title={`σ²: ${pctShare(result.irreducibleError, totalSafe)}`}
            />
          </div>
          <div className="chart-legend" style={{ marginTop: '0.45rem' }}>
            <span className="legend-item">
              <span className="legend-swatch" style={{ background: 'var(--accent-warning)', height: 8, borderRadius: 2 }} />
              Bias² 偏差平方：{pctShare(result.biasSquared, totalSafe)}
            </span>
            <span className="legend-item">
              <span className="legend-swatch" style={{ background: 'var(--accent-danger)', height: 8, borderRadius: 2 }} />
              Variance 方差：{pctShare(result.variance, totalSafe)}
            </span>
            <span className="legend-item">
              <span className="legend-swatch" style={{ background: 'var(--chart-label)', height: 8, borderRadius: 2 }} />
              σ² 不可约噪声：{pctShare(result.irreducibleError, totalSafe)}
            </span>
          </div>
        </div>

        {/* Full-Width Bias-Variance Complexity Sweep Chart */}
        <div className="chart-frame">
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'baseline',
              marginBottom: '0.35rem',
              fontSize: '0.82rem',
              fontWeight: 600,
              color: 'var(--ink-primary)',
            }}
          >
            <span>
              全灵活度扫描图（从左到右 = 模型越来越灵活：{modelType === 'poly' ? 'd = 1 → 12' : `K = ${sweepGeom.pts[0]?.complexity ?? nTrain} → 1`}）
            </span>
            <span className="mono" style={{ fontSize: '0.74rem', color: 'var(--accent-positive)' }}>
              最优平衡点：{modelType === 'poly' ? `d* = ${sweep.optimalComplexity}` : `K* = ${sweep.optimalComplexity}`}
            </span>
          </div>
          <svg
            className="chart-svg"
            viewBox={`0 0 ${sweepGeom.W} ${sweepGeom.H}`}
            role="img"
            aria-label="偏差平方、方差、不可约误差与总期望测试误差随灵活度变化的权衡曲线图"
          >
            <defs>
              <clipPath id="sim02-sweep-clip">
                <rect
                  x={sweepGeom.pad.left}
                  y={sweepGeom.pad.top}
                  width={sweepGeom.plotW}
                  height={sweepGeom.plotH}
                />
              </clipPath>
            </defs>

            {sweepGeom.yTicks.map((val, idx) => {
              const y = sweepGeom.mapY(val);
              return (
                <g key={idx}>
                  <line
                    x1={sweepGeom.pad.left}
                    y1={y}
                    x2={sweepGeom.W - sweepGeom.pad.right}
                    y2={y}
                    stroke="var(--chart-grid)"
                    strokeWidth={1}
                  />
                  <text
                    x={sweepGeom.pad.left - 8}
                    y={y + 3.5}
                    textAnchor="end"
                    fontSize={10}
                    fill="var(--chart-label)"
                    fontFamily="var(--font-mono)"
                  >
                    {fmt(val, 2)}
                  </text>
                </g>
              );
            })}

            {/* Noise floor */}
            <rect
              x={sweepGeom.pad.left}
              y={sweepGeom.mapY(result.irreducibleError)}
              width={sweepGeom.plotW}
              height={Math.max(
                0,
                sweepGeom.pad.top + sweepGeom.plotH - sweepGeom.mapY(result.irreducibleError),
              )}
              fill="var(--chart-label)"
              fillOpacity={0.09}
            />
            <line
              x1={sweepGeom.pad.left}
              y1={sweepGeom.mapY(result.irreducibleError)}
              x2={sweepGeom.W - sweepGeom.pad.right}
              y2={sweepGeom.mapY(result.irreducibleError)}
              stroke="var(--chart-label)"
              strokeWidth={1.3}
              strokeDasharray="5 4"
            />
            <text
              x={sweepGeom.W - sweepGeom.pad.right - 4}
              y={Math.max(sweepGeom.pad.top + 12, sweepGeom.mapY(result.irreducibleError) - 5)}
              textAnchor="end"
              fontSize={9.5}
              fontWeight={600}
              fill="var(--ink-secondary)"
              fontFamily="var(--font-sans)"
            >
              不可约噪声 σ² = {fmt(result.irreducibleError)}
            </text>

            {/* Optimal marker */}
            {sweepGeom.optIdx >= 0 && (
              <line
                x1={sweepGeom.mapX(sweepGeom.optIdx)}
                y1={sweepGeom.pad.top}
                x2={sweepGeom.mapX(sweepGeom.optIdx)}
                y2={sweepGeom.pad.top + sweepGeom.plotH}
                stroke="var(--accent-positive)"
                strokeWidth={1.2}
                strokeDasharray="3 3"
              />
            )}

            {/* Active marker */}
            {sweepGeom.activeIdx >= 0 && (
              <g>
                <line
                  x1={sweepGeom.mapX(sweepGeom.activeIdx)}
                  y1={sweepGeom.pad.top}
                  x2={sweepGeom.mapX(sweepGeom.activeIdx)}
                  y2={sweepGeom.pad.top + sweepGeom.plotH}
                  stroke="var(--accent-primary)"
                  strokeWidth={1.6}
                  strokeDasharray="4 3"
                />
                <text
                  x={
                    sweepGeom.mapX(sweepGeom.activeIdx) > sweepGeom.W - 88
                      ? sweepGeom.mapX(sweepGeom.activeIdx) - 5
                      : sweepGeom.mapX(sweepGeom.activeIdx) + 5
                  }
                  y={sweepGeom.pad.top + 12}
                  textAnchor={sweepGeom.mapX(sweepGeom.activeIdx) > sweepGeom.W - 88 ? 'end' : 'start'}
                  fontSize={10}
                  fontWeight={700}
                  fill="var(--accent-primary)"
                  fontFamily="var(--font-mono)"
                >
                  当前 {sweepGeom.pts[sweepGeom.activeIdx].label}
                </text>
              </g>
            )}

            {/* Curves */}
            <g clipPath="url(#sim02-sweep-clip)">
              <polyline
                fill="none"
                stroke="var(--accent-warning)"
                strokeWidth={2.2}
                strokeLinejoin="round"
                points={sweepGeom.biasLine}
              />
              <polyline
                fill="none"
                stroke="var(--accent-danger)"
                strokeWidth={2.2}
                strokeLinejoin="round"
                points={sweepGeom.varLine}
              />
              <polyline
                fill="none"
                stroke="var(--accent-primary)"
                strokeWidth={2.8}
                strokeLinejoin="round"
                points={sweepGeom.totalLine}
              />
            </g>

            {sweepGeom.anyOverflow && (
              <text
                x={sweepGeom.W - sweepGeom.pad.right - 4}
                y={sweepGeom.pad.top + 12}
                textAnchor="end"
                fontSize={9.5}
                fontWeight={600}
                fill="var(--accent-danger)"
                fontFamily="var(--font-sans)"
              >
                ↑ 极高灵活度方差已冲破纵轴上限
              </text>
            )}

            {/* X axis */}
            <line
              x1={sweepGeom.pad.left}
              y1={sweepGeom.pad.top + sweepGeom.plotH}
              x2={sweepGeom.W - sweepGeom.pad.right}
              y2={sweepGeom.pad.top + sweepGeom.plotH}
              stroke="var(--chart-axis)"
              strokeWidth={1}
            />
            {sweepGeom.pts.map((pt, idx) => (
              <text
                key={pt.label}
                x={sweepGeom.mapX(idx)}
                y={sweepGeom.H - 14}
                textAnchor="middle"
                fontSize={10}
                fontWeight={pt.complexity === result.complexity ? 700 : 400}
                fill={pt.complexity === result.complexity ? 'var(--accent-primary)' : 'var(--chart-label)'}
                fontFamily="var(--font-mono)"
              >
                {pt.label}
              </text>
            ))}
          </svg>
          <div className="chart-legend">
            <span className="legend-item">
              <span className="legend-swatch" style={{ background: 'var(--accent-primary)' }} />
              总期望测试 MSE (= Bias² + Var + σ²)
            </span>
            <span className="legend-item">
              <span className="legend-swatch" style={{ background: 'var(--accent-warning)' }} />
              Bias² 偏差平方（随灵活度单调下降）
            </span>
            <span className="legend-item">
              <span className="legend-swatch" style={{ background: 'var(--accent-danger)' }} />
              Variance 方差（随灵活度单调爬升）
            </span>
            <span className="legend-item">
              <span className="legend-swatch" style={{ background: 'var(--chart-label)' }} />
              σ² 不可约噪声地板
            </span>
          </div>
        </div>

        {/* Live Metrics */}
        <div className="sim-metrics-grid">
          <MetricCard
            label="偏差平方 Bias²"
            value={fmt(result.biasSquared)}
            hint={`占比 ${pctShare(result.biasSquared, totalSafe)} · 平均瞄准偏移`}
            tone={result.biasSquared > 0.12 ? 'warning' : 'positive'}
          />
          <MetricCard
            label="模型方差 Variance"
            value={fmt(result.variance)}
            hint={`占比 ${pctShare(result.variance, totalSafe)} · 换数据摇摆`}
            tone={result.variance > 0.12 ? 'danger' : result.variance > 0.03 ? 'warning' : 'positive'}
          />
          <MetricCard
            label="不可约噪声 σ²"
            value={fmt(result.irreducibleError)}
            hint={`占比 ${pctShare(result.irreducibleError, totalSafe)} · 物理硬下界`}
            tone="neutral"
          />
          <MetricCard
            label="精确期望测试 MSE"
            value={fmt(result.expectedTestMseExact)}
            hint="三项严格相加恒等"
            tone={dominantCulprit.tone}
          />
          <MetricCard
            label="当前核心矛盾"
            value={dominantCulprit.text}
            hint={`全范围最佳：${modelType === 'poly' ? `d* = ${sweep.optimalComplexity}` : `K* = ${sweep.optimalComplexity}`}`}
            tone={dominantCulprit.tone}
          />
        </div>

        {/* Dynamic Insight */}
        <div className="sim-insight">
          <strong>实时直觉解读：</strong>
          {buildBvInsight(result, sweep.optimalComplexity, modelType)}
        </div>

        {/* Guided Discovery Challenge */}
        {(() => {
          const challengeEval = evaluateL02BiasVarianceChallenge({ result });
          return (
            <ChallengeCard
              courseSlug="ml-tree-models"
              lessonId="lesson-02-bias-variance"
              challengeId="ch-02-bias-variance"
              title="收敛「意大利面条」发散，找到 Bias² 与 Variance 黄金交叉点"
              goal="当前 10 次多项式（或 K=1 近邻）手抖剧烈、方差飙升。请把复杂度调回黄金平衡区，同时压低偏差平方与方差，让可约误差显著收缩。"
              isSolved={challengeEval.isSolved}
              checklist={challengeEval.checklist}
              progressLabel={challengeEval.progressLabel}
              hint="尝试把多项式次数调至 d ≈ 3（或切换 KNN 并把邻居数 K 调至 5~8），观察靶心散落半径和平行宇宙线条如何迅速收拢。"
              insightSummary="模型越复杂，平均瞄准中心越准（Bias² ↓），但对样本噪声越敏感（Variance ↑）。优秀的算法（如随机森林、正则化 GBDT）正是通过专治两者之一来压低总误差。"
              onResetChallenge={() => {
                setModelType('poly');
                setSignal('sine_quad');
                setNTrain(30);
                setSeed(101);
                applyPreset(BV_PRESETS[2]);
              }}
            />
          );
        })()}
      </div>
    </section>
  );
}
