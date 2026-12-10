import { useMemo, useState } from 'react';
import { Activity, AlertTriangle, RefreshCw, Scale, SlidersHorizontal } from 'lucide-react';
import {
  SIGNAL_PRESETS,
  runModelComplexityExperiment,
  type ModelComplexityResult,
  type SignalPreset,
} from '../math/modelComplexity';
import { MetricCard } from '../../../shell/ui/MetricCard';
import { SliderControl } from '../../../shell/ui/SliderControl';
import { ChallengeCard } from '../../../shell/ui/ChallengeCard';
import { evaluateL01ComplexityChallenge } from '../math/challenges';

type LabPresetId = 'classic_u' | 'overfit_memo' | 'outlier_shock' | 'step_boundary' | 'custom';

interface LabPreset {
  id: Exclude<LabPresetId, 'custom'>;
  label: string;
  signal: SignalPreset;
  degree: number;
  noiseStd: number;
  outlierFraction: number;
  outlierMagnitude: number;
  showRobustCompare: boolean;
}

const LAB_PRESETS: readonly LabPreset[] = [
  {
    id: 'classic_u',
    label: '平滑非线性 · 黄金平衡',
    signal: 'sine_quad',
    degree: 3,
    noiseStd: 0.35,
    outlierFraction: 0,
    outlierMagnitude: 4.5,
    showRobustCompare: false,
  },
  {
    id: 'overfit_memo',
    label: '13 次多项式 · 死记硬背',
    signal: 'sine_quad',
    degree: 13,
    noiseStd: 0.35,
    outlierFraction: 0,
    outlierMagnitude: 4.5,
    showRobustCompare: false,
  },
  {
    id: 'outlier_shock',
    label: '极端异常值 · L2 崩盘 vs Huber/L1',
    signal: 'linear',
    degree: 1,
    noiseStd: 0.2,
    outlierFraction: 0.15,
    outlierMagnitude: 5.5,
    showRobustCompare: true,
  },
  {
    id: 'step_boundary',
    label: '阶跃波动 · 非平滑规律',
    signal: 'step_wave',
    degree: 5,
    noiseStd: 0.25,
    outlierFraction: 0,
    outlierMagnitude: 4.5,
    showRobustCompare: false,
  },
];

function formatNum(v: number, digits = 3): string {
  if (!Number.isFinite(v)) return '∞';
  if (v >= 100) return v.toFixed(0);
  if (v >= 10) return v.toFixed(1);
  return v.toFixed(digits);
}

function buildInsightText(
  exp: ModelComplexityResult,
  degree: number,
  outlierFraction: number,
  showRobustCompare: boolean,
): string {
  const curr = exp.sweep[degree - 1];
  const opt = exp.sweep[exp.optimalDegree - 1];
  const floor = exp.irreducibleError;

  if (outlierFraction > 0 && showRobustCompare) {
    const l2 = exp.robustComparison.find((r) => r.loss === 'l2');
    const huber = exp.robustComparison.find((r) => r.loss === 'huber');
    const l1 = exp.robustComparison.find((r) => r.loss === 'l1');
    if (l2 && huber && l1) {
      const ratio = huber.reducibleError > 1e-6 ? l2.reducibleError / huber.reducibleError : 1;
      return `离群点放大效应已触发！当前训练集混入了 ${exp.trainPoints.filter((p) => p.isOutlier).length} 个红圈异常点：由于 L2 平方损失把大误差“平方放大”，蓝线被这几个捣乱点硬生生拽离了绿色真实规律（到真实信号的可约误差高达 ${formatNum(l2.reducibleError)}）；而 Huber 橙线（${formatNum(huber.reducibleError)}）和 L1 紫虚线（${formatNum(l1.reducibleError)}）稳如泰山，L2 偏离程度达到 Huber 的 ${ratio.toFixed(1)} 倍！这正是为什么输出标签 y 有重尾脏数据时，不能无脑用默认 MSE。`;
    }
  }

  if (degree < exp.optimalDegree && curr.expectedTestMse > opt.expectedTestMse * 1.18) {
    return `典型【欠拟合（太呆板）】：当前 ${degree} 次曲线太简单，连真实规律的拐弯都跟不上——训练集 MSE（${formatNum(curr.trainMse)}）和测试集 MSE（${formatNum(curr.testMse)}）双双偏高，其中可约误差高达 ${formatNum(curr.reducibleError)}。把「多项式次数 d」往右拖到最佳点 d* = ${exp.optimalDegree}，看看两条误差线如何同时跳水！`;
  }

  if (curr.trainMse < floor * 0.72 && degree > exp.optimalDegree + 1) {
    return `典型【严重过拟合（死记硬背）】：小心这个最骗人的幻觉！训练 MSE 已经压到 ${formatNum(curr.trainMse)}，甚至远低于老天爷设下的不可约噪声下界 σ² = ${formatNum(floor)}——说明模型不是变聪明了，而是强行扭曲成蛇形曲线去“背诵”每一个训练点的随机噪声！结果在新考场（测试集）上 MSE 飙升到 ${formatNum(curr.testMse)}，是最佳点 d* = ${exp.optimalDegree}（${formatNum(opt.testMse)}）的 ${(curr.testMse / Math.max(opt.testMse, 1e-6)).toFixed(1)} 倍。`;
  }

  if (degree > exp.optimalDegree + 1) {
    return `已滑入【过拟合右坡】：训练 MSE 继续悄悄下降到 ${formatNum(curr.trainMse)}，但测试 MSE 反而从低谷（d* = ${exp.optimalDegree} 时的 ${formatNum(opt.testMse)}）抬头反弹到 ${formatNum(curr.testMse)}。继续往右拖 d 到 12~15，观察蓝色拟合线如何在边界处剧烈上下甩尾！`;
  }

  return `命中【黄金平衡区（d = ${degree}，最优 d* = ${exp.optimalDegree}）】：模型抓住了真实曲线的主干形态，测试 MSE（${formatNum(curr.testMse)}）非常贴近不可约误差地板 σ² = ${formatNum(floor)}，可约误差仅剩 ${formatNum(curr.reducibleError)}。试试把「随机噪声标准差 σ」拉大，看看整条测试误差曲线如何被不可约地板整体向上抬升！`;
}

export function Sim01ModelComplexity() {
  const [activePreset, setActivePreset] = useState<LabPresetId>('overfit_memo');
  const [signal, setSignal] = useState<SignalPreset>('sine_quad');
  const [degree, setDegree] = useState(13);
  const [noiseStd, setNoiseStd] = useState(0.35);
  const [outlierFraction, setOutlierFraction] = useState(0);
  const [outlierMagnitude, setOutlierMagnitude] = useState(4.5);
  const [showRobustCompare, setShowRobustCompare] = useState(false);
  const [seed, setSeed] = useState(42);

  const applyPreset = (p: LabPreset) => {
    setActivePreset(p.id);
    setSignal(p.signal);
    setDegree(p.degree);
    setNoiseStd(p.noiseStd);
    setOutlierFraction(p.outlierFraction);
    setOutlierMagnitude(p.outlierMagnitude);
    setShowRobustCompare(p.showRobustCompare);
  };

  const exp = useMemo(
    () =>
      runModelComplexityExperiment({
        preset: signal,
        nTrain: 32,
        nTest: 400,
        noiseStd,
        outlierFraction,
        outlierMagnitude,
        maxDegree: 15,
        lambda: 0,
        huberDelta: 0.6,
        robustDegree: degree,
        nGrid: 101,
        seed,
      }),
    [signal, noiseStd, outlierFraction, outlierMagnitude, degree, seed],
  );

  const currentSweep = exp.sweep[degree - 1];
  const optimalSweep = exp.sweep[exp.optimalDegree - 1];
  const outlierCount = exp.trainPoints.filter((p) => p.isOutlier).length;
  const signalInfo = SIGNAL_PRESETS.find((s) => s.id === signal)!;

  const challengeEval = useMemo(
    () =>
      evaluateL01ComplexityChallenge({
        experiment: exp,
        degree,
        outlierFraction,
      }),
    [exp, degree, outlierFraction],
  );

  // ===== Left SVG: 1D Scatter + Fitted Curve =====
  const scatterGeom = useMemo(() => {
    const W = 430;
    const H = 285;
    const pad = { top: 22, right: 16, bottom: 32, left: 44 };
    const plotW = W - pad.left - pad.right;
    const plotH = H - pad.top - pad.bottom;

    // Anchor Y range cleanly to true curve + normal points (plus modest room for outliers)
    const normalYs = [
      ...exp.trueCurve,
      ...exp.trainPoints.filter((p) => !p.isOutlier).map((p) => p.y),
    ];
    let yMin = Math.min(...normalYs);
    let yMax = Math.max(...normalYs);
    if (outlierCount > 0) {
      const allYs = exp.trainPoints.map((p) => p.y);
      const outMin = Math.min(...allYs);
      const outMax = Math.max(...allYs);
      yMin = Math.min(yMin, Math.max(outMin, yMin - 6.5));
      yMax = Math.max(yMax, Math.min(outMax, yMax + 6.5));
    }
    const span = Math.max(yMax - yMin, 1.0);
    yMin -= span * 0.14;
    yMax += span * 0.14;

    const mapX = (x: number) => pad.left + ((x + 1) / 2) * plotW;
    const mapY = (y: number) => {
      const clamped = Math.max(yMin - span * 0.35, Math.min(yMax + span * 0.35, y));
      return pad.top + plotH * (1 - (clamped - yMin) / (yMax - yMin));
    };

    const buildPath = (ys: readonly number[]) =>
      exp.gridX
        .map((x, idx) => `${idx === 0 ? 'M' : 'L'}${mapX(x).toFixed(1)},${mapY(ys[idx]).toFixed(1)}`)
        .join(' ');

    const yTicks = [0, 0.25, 0.5, 0.75, 1].map((t) => yMin + t * (yMax - yMin));

    return { W, H, pad, plotW, plotH, yMin, yMax, mapX, mapY, buildPath, yTicks };
  }, [exp, outlierCount]);

  // ===== Right SVG: U-shaped Train MSE vs Test MSE + Irreducible Floor =====
  const uCurveGeom = useMemo(() => {
    const W = 430;
    const H = 285;
    const pad = { top: 24, right: 18, bottom: 34, left: 48 };
    const plotW = W - pad.left - pad.right;
    const plotH = H - pad.top - pad.bottom;

    // Keep the U-valley super legible even when degree 14–15 explodes to 100+
    const d1Test = exp.sweep[0].testMse;
    const optTest = optimalSweep.testMse;
    const midMax = Math.max(
      ...exp.sweep.slice(0, 9).map((s) => Math.max(s.trainMse, s.testMse)),
    );
    const yMax = Math.max(
      exp.irreducibleError * 3.2,
      optTest * 4.5,
      Math.min(midMax * 1.15, Math.max(d1Test * 2.4, optTest * 6.5)),
      0.5,
    );
    const yMin = 0;

    const mapX = (d: number) => pad.left + ((d - 1) / (exp.sweep.length - 1)) * plotW;
    const mapY = (v: number) => {
      const capped = Math.min(v, yMax * 1.04);
      return pad.top + plotH * (1 - (capped - yMin) / (yMax - yMin));
    };

    const trainPts = exp.sweep
      .map((s) => `${mapX(s.degree).toFixed(1)},${mapY(s.trainMse).toFixed(1)}`)
      .join(' ');
    const testPts = exp.sweep
      .map((s) => `${mapX(s.degree).toFixed(1)},${mapY(s.testMse).toFixed(1)}`)
      .join(' ');
    const anyOverflow = exp.sweep.some((s) => s.testMse > yMax);
    const yTicks = [0, 0.25, 0.5, 0.75, 1].map((t) => yMin + t * (yMax - yMin));

    return { W, H, pad, plotW, plotH, yMin, yMax, mapX, mapY, trainPts, testPts, anyOverflow, yTicks };
  }, [exp, optimalSweep]);

  const diagnosis = useMemo(() => {
    const ratioToOpt = currentSweep.testMse / Math.max(optimalSweep.testMse, 1e-6);
    if (outlierCount > 0 && showRobustCompare) {
      const l2 = exp.robustComparison.find((c) => c.loss === 'l2')!;
      const huber = exp.robustComparison.find((c) => c.loss === 'huber')!;
      if (l2.reducibleError > huber.reducibleError * 1.35) {
        return { label: 'L2 被异常点拉偏', tone: 'danger' as const };
      }
    }
    if (degree < exp.optimalDegree && ratioToOpt > 1.18) {
      return { label: '欠拟合（太呆板）', tone: 'warning' as const };
    }
    if (degree > exp.optimalDegree + 1 && ratioToOpt > 1.35) {
      return { label: '过拟合（背噪声）', tone: 'danger' as const };
    }
    if (ratioToOpt <= 1.18) {
      return { label: '黄金平衡区', tone: 'positive' as const };
    }
    return { label: '轻度过拟合右坡', tone: 'warning' as const };
  }, [currentSweep, optimalSweep, degree, exp, outlierCount, showRobustCompare]);

  const l2Entry = exp.robustComparison.find((r) => r.loss === 'l2');
  const huberEntry = exp.robustComparison.find((r) => r.loss === 'huber');
  const l1Entry = exp.robustComparison.find((r) => r.loss === 'l1');

  return (
    <section className="sim-card" aria-label="模型复杂度、不可约误差与损失函数模拟器">
      <div className="sim-header">
        <div className="sim-title-group">
          <span className="sim-eyebrow">INTERACTIVE LAB 01 · COMPLEXITY &amp; LOSS ROBUSTNESS</span>
          <h3 className="sim-title">模型复杂度、不可约误差与 L2 / Huber / L1 抗噪实验室</h3>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', alignItems: 'center' }}>
          <button
            type="button"
            className={`toggle-chip ${outlierFraction > 0 ? 'danger-on' : ''}`}
            onClick={() => {
              const next = outlierFraction > 0 ? 0 : 0.15;
              setOutlierFraction(next);
              if (next > 0) setShowRobustCompare(true);
              setActivePreset('custom');
            }}
          >
            <AlertTriangle size={14} />
            <span>{outlierFraction > 0 ? `离群点：已注入 (${outlierCount}个)` : '注入极端离群点'}</span>
          </button>
          <button
            type="button"
            className={`toggle-chip ${showRobustCompare ? 'on' : ''}`}
            onClick={() => setShowRobustCompare((v) => !v)}
          >
            <Scale size={14} />
            <span>{showRobustCompare ? 'L2 / Huber / L1 对比：开' : 'L2 / Huber / L1 对比：关'}</span>
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => setSeed((s) => s + 1)}
          >
            <RefreshCw size={14} />
            <span>换一批数据 (#{seed})</span>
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
          ① 先把「多项式次数 d（模型灵活度）」从 1 一路拖到 14，盯住右图绿线（训练 MSE）一路贴地、红线（测试 MSE）却画出先降后爆的 U 型，而且永远跨不过灰色虚线地板 <code>σ²</code>；
          ② 再点典型剧本「极端异常值 · L2 崩盘 vs Huber/L1」，亲眼看 5 个异常点怎么把 L2 蓝线拽歪，而 Huber 橙线和 L1 紫虚线稳稳咬住真实规律！
        </div>

        {/* Scenario presets */}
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
            <Activity size={14} />
            典型剧本：
          </span>
          <div className="pill-group" role="group" aria-label="实验剧本预设">
            {LAB_PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                className={`pill-btn ${activePreset === p.id ? 'active' : ''}`}
                onClick={() => applyPreset(p)}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        {/* Underlying true signal selector */}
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
            <SlidersHorizontal size={14} />
            真实规律 f(x)：
          </span>
          <div className="pill-group" role="group" aria-label="真实信号形态">
            {SIGNAL_PRESETS.map((s) => (
              <button
                key={s.id}
                type="button"
                className={`pill-btn ${signal === s.id ? 'active' : ''}`}
                onClick={() => {
                  setSignal(s.id);
                  setActivePreset('custom');
                }}
              >
                {s.label}
              </button>
            ))}
          </div>
          <span className="mono" style={{ fontSize: '0.76rem', color: 'var(--ink-muted)' }}>
            {signalInfo.formula}
          </span>
        </div>

        {/* Sliders */}
        <div className="sim-controls-grid">
          <SliderControl
            id="sim01-degree"
            label="多项式次数 d（模型灵活度）"
            value={degree}
            min={1}
            max={15}
            step={1}
            formatValue={(v) => `d = ${v}`}
            helpText={`本组数据测试最优在 d* = ${exp.optimalDegree}`}
            onChange={(v) => {
              setDegree(v);
              setActivePreset('custom');
            }}
          />
          <SliderControl
            id="sim01-noise"
            label="随机噪声标准差 σ"
            value={noiseStd}
            min={0.05}
            max={0.8}
            step={0.05}
            formatValue={(v) => `σ = ${v.toFixed(2)}`}
            helpText={`不可约误差理论下界 σ² = ${formatNum(exp.irreducibleError)}`}
            onChange={(v) => {
              setNoiseStd(v);
              setActivePreset('custom');
            }}
          />
          <SliderControl
            id="sim01-outlier-frac"
            label="训练集异常值注入比例"
            value={outlierFraction}
            min={0}
            max={0.25}
            step={0.05}
            formatValue={(v) => `${Math.round(v * 100)}%`}
            helpText={
              outlierCount > 0
                ? `已混入 ${outlierCount} 个离群点（建议开启 L2/Huber/L1 对比）`
                : '0% 表示无异常点的正常钟形噪声，向右拖动注入脏标签 y'
            }
            onChange={(v) => {
              setOutlierFraction(v);
              if (v > 0 && outlierFraction === 0) setShowRobustCompare(true);
              setActivePreset('custom');
            }}
          />
          <SliderControl
            id="sim01-outlier-mag"
            label="异常值偏移幅度（仅注入时生效）"
            value={outlierMagnitude}
            min={2.0}
            max={7.5}
            step={0.5}
            formatValue={(v) => `±${v.toFixed(1)}`}
            helpText={
              outlierCount > 0
                ? `异常点 y 偏离真实值 ±${outlierMagnitude.toFixed(1)}`
                : '先把左侧异常值比例调大于 0% 即可生效'
            }
            onChange={(v) => {
              setOutlierMagnitude(v);
              setActivePreset('custom');
            }}
          />
        </div>

        {/* Side-by-side Charts */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))',
            gap: '0.9rem',
          }}
        >
          {/* Left Chart: 1D Data + Fitted Curve(s) */}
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
              <span>左图：1D 训练样本与拟合曲线（d = {degree}）</span>
              <span className="mono" style={{ fontSize: '0.73rem', color: 'var(--ink-muted)' }}>
                n = {exp.trainPoints.length}
              </span>
            </div>
            <svg
              className="chart-svg"
              viewBox={`0 0 ${scatterGeom.W} ${scatterGeom.H}`}
              role="img"
              aria-label="一维训练散点与多项式拟合曲线图"
            >
              <defs>
                <clipPath id="sim01-scatter-clip">
                  <rect
                    x={scatterGeom.pad.left}
                    y={scatterGeom.pad.top}
                    width={scatterGeom.plotW}
                    height={scatterGeom.plotH}
                  />
                </clipPath>
              </defs>

              {/* Y Gridlines */}
              {scatterGeom.yTicks.map((val, idx) => {
                const y = scatterGeom.mapY(val);
                return (
                  <g key={idx}>
                    <line
                      x1={scatterGeom.pad.left}
                      y1={y}
                      x2={scatterGeom.W - scatterGeom.pad.right}
                      y2={y}
                      stroke="var(--chart-grid)"
                      strokeWidth={1}
                    />
                    <text
                      x={scatterGeom.pad.left - 6}
                      y={y + 3.5}
                      textAnchor="end"
                      fontSize={10}
                      fill="var(--chart-label)"
                      fontFamily="var(--font-mono)"
                    >
                      {val.toFixed(1)}
                    </text>
                  </g>
                );
              })}

              {/* X Axis */}
              <line
                x1={scatterGeom.pad.left}
                y1={scatterGeom.pad.top + scatterGeom.plotH}
                x2={scatterGeom.W - scatterGeom.pad.right}
                y2={scatterGeom.pad.top + scatterGeom.plotH}
                stroke="var(--chart-axis)"
                strokeWidth={1}
              />
              {[-1, -0.5, 0, 0.5, 1].map((xv) => (
                <text
                  key={xv}
                  x={scatterGeom.mapX(xv)}
                  y={scatterGeom.H - 10}
                  textAnchor="middle"
                  fontSize={10}
                  fill="var(--chart-label)"
                  fontFamily="var(--font-mono)"
                >
                  {xv.toFixed(1)}
                </text>
              ))}

              {/* Clipped Curves & Scatter Points */}
              <g clipPath="url(#sim01-scatter-clip)">
                {/* True f(x) */}
                <path
                  d={scatterGeom.buildPath(exp.trueCurve)}
                  fill="none"
                  stroke="var(--accent-positive)"
                  strokeWidth={2.2}
                  strokeDasharray="6 4"
                />

                {/* L2 Fitted Curve */}
                <path
                  d={scatterGeom.buildPath(currentSweep.fittedCurve)}
                  fill="none"
                  stroke="var(--accent-primary)"
                  strokeWidth={2.6}
                  strokeLinejoin="round"
                />

                {/* Optional Huber & L1 Curves */}
                {showRobustCompare && huberEntry && (
                  <path
                    d={scatterGeom.buildPath(huberEntry.fittedCurve)}
                    fill="none"
                    stroke="var(--accent-warning)"
                    strokeWidth={2.4}
                    strokeLinejoin="round"
                  />
                )}
                {showRobustCompare && l1Entry && (
                  <path
                    d={scatterGeom.buildPath(l1Entry.fittedCurve)}
                    fill="none"
                    stroke="var(--accent-purple)"
                    strokeWidth={2.1}
                    strokeDasharray="4 3"
                    strokeLinejoin="round"
                  />
                )}

                {/* Training Scatter Dots */}
                {exp.trainPoints.map((pt, i) => {
                  const cx = scatterGeom.mapX(pt.x);
                  const cy = scatterGeom.mapY(pt.y);
                  if (pt.isOutlier) {
                    return (
                      <g key={i}>
                        <circle cx={cx} cy={cy} r={6.5} fill="var(--accent-danger)" fillOpacity={0.18} />
                        <circle
                          cx={cx}
                          cy={cy}
                          r={3.8}
                          fill="var(--accent-danger)"
                          stroke="var(--chart-surface)"
                          strokeWidth={1.2}
                        />
                      </g>
                    );
                  }
                  return (
                    <circle
                      key={i}
                      cx={cx}
                      cy={cy}
                      r={3.2}
                      fill="var(--ink-secondary)"
                      fillOpacity={0.82}
                      stroke="var(--chart-surface)"
                      strokeWidth={0.9}
                    />
                  );
                })}
              </g>
            </svg>
            <div className="chart-legend">
              <span className="legend-item">
                <span className="legend-swatch" style={{ background: 'var(--accent-positive)' }} />
                真实规律 f(x)（虚线）
              </span>
              <span className="legend-item">
                <span className="legend-swatch" style={{ background: 'var(--accent-primary)' }} />
                L2 平方拟合 (d={degree})
              </span>
              {showRobustCompare && (
                <>
                  <span className="legend-item">
                    <span className="legend-swatch" style={{ background: 'var(--accent-warning)' }} />
                    Huber 稳健拟合
                  </span>
                  <span className="legend-item">
                    <span className="legend-swatch" style={{ background: 'var(--accent-purple)' }} />
                    L1 中位数拟合
                  </span>
                </>
              )}
              {outlierCount > 0 && (
                <span className="legend-item">
                  <span
                    style={{
                      width: 8,
                      height: 8,
                      borderRadius: '50%',
                      background: 'var(--accent-danger)',
                      display: 'inline-block',
                    }}
                  />
                  红圈 = 离群异常点
                </span>
              )}
            </div>
          </div>

          {/* Right Chart: U-shaped Train MSE vs Test MSE + Irreducible Error Floor */}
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
              <span>右图：经典 U 型曲线（训练 vs 测试 MSE）</span>
              <span className="mono" style={{ fontSize: '0.73rem', color: 'var(--accent-positive)' }}>
                最优 d* = {exp.optimalDegree}
              </span>
            </div>
            <svg
              className="chart-svg"
              viewBox={`0 0 ${uCurveGeom.W} ${uCurveGeom.H}`}
              role="img"
              aria-label="训练均方误差、测试均方误差与不可约误差随多项式次数变化的U型曲线"
            >
              <defs>
                <clipPath id="sim01-ucurve-clip">
                  <rect
                    x={uCurveGeom.pad.left}
                    y={uCurveGeom.pad.top}
                    width={uCurveGeom.plotW}
                    height={uCurveGeom.plotH}
                  />
                </clipPath>
              </defs>

              {/* Y Grid */}
              {uCurveGeom.yTicks.map((val, idx) => {
                const y = uCurveGeom.mapY(val);
                return (
                  <g key={idx}>
                    <line
                      x1={uCurveGeom.pad.left}
                      y1={y}
                      x2={uCurveGeom.W - uCurveGeom.pad.right}
                      y2={y}
                      stroke="var(--chart-grid)"
                      strokeWidth={1}
                    />
                    <text
                      x={uCurveGeom.pad.left - 6}
                      y={y + 3.5}
                      textAnchor="end"
                      fontSize={10}
                      fill="var(--chart-label)"
                      fontFamily="var(--font-mono)"
                    >
                      {formatNum(val, 2)}
                    </text>
                  </g>
                );
              })}

              {/* Shaded Irreducible Error Floor Zone */}
              <rect
                x={uCurveGeom.pad.left}
                y={uCurveGeom.mapY(exp.irreducibleError)}
                width={uCurveGeom.plotW}
                height={Math.max(
                  0,
                  uCurveGeom.pad.top + uCurveGeom.plotH - uCurveGeom.mapY(exp.irreducibleError),
                )}
                fill="var(--chart-label)"
                fillOpacity={0.1}
              />
              <line
                x1={uCurveGeom.pad.left}
                y1={uCurveGeom.mapY(exp.irreducibleError)}
                x2={uCurveGeom.W - uCurveGeom.pad.right}
                y2={uCurveGeom.mapY(exp.irreducibleError)}
                stroke="var(--chart-label)"
                strokeWidth={1.4}
                strokeDasharray="5 4"
              />
              <text
                x={uCurveGeom.W - uCurveGeom.pad.right - 4}
                y={Math.max(uCurveGeom.pad.top + 12, uCurveGeom.mapY(exp.irreducibleError) - 5)}
                textAnchor="end"
                fontSize={9.5}
                fontWeight={600}
                fill="var(--ink-secondary)"
                fontFamily="var(--font-sans)"
              >
                不可约误差下界 σ² = {formatNum(exp.irreducibleError, 3)}
              </text>

              {/* Optimal d* subtle guide */}
              <line
                x1={uCurveGeom.mapX(exp.optimalDegree)}
                y1={uCurveGeom.pad.top}
                x2={uCurveGeom.mapX(exp.optimalDegree)}
                y2={uCurveGeom.pad.top + uCurveGeom.plotH}
                stroke="var(--accent-positive)"
                strokeWidth={1.1}
                strokeOpacity={0.45}
                strokeDasharray="3 3"
              />

              {/* Active degree vertical guide */}
              <line
                x1={uCurveGeom.mapX(degree)}
                y1={uCurveGeom.pad.top}
                x2={uCurveGeom.mapX(degree)}
                y2={uCurveGeom.pad.top + uCurveGeom.plotH}
                stroke="var(--accent-primary)"
                strokeWidth={1.6}
                strokeDasharray="4 3"
              />
              <text
                x={
                  uCurveGeom.mapX(degree) > uCurveGeom.W - 76
                    ? uCurveGeom.mapX(degree) - 5
                    : uCurveGeom.mapX(degree) + 5
                }
                y={uCurveGeom.pad.top + 11}
                textAnchor={uCurveGeom.mapX(degree) > uCurveGeom.W - 76 ? 'end' : 'start'}
                fontSize={9.5}
                fontWeight={700}
                fill="var(--accent-primary)"
                fontFamily="var(--font-mono)"
              >
                当前 d={degree}
              </text>

              {/* Curves */}
              <g clipPath="url(#sim01-ucurve-clip)">
                <polyline
                  fill="none"
                  stroke="var(--accent-positive)"
                  strokeWidth={2.3}
                  strokeLinejoin="round"
                  points={uCurveGeom.trainPts}
                />
                <polyline
                  fill="none"
                  stroke="var(--accent-danger)"
                  strokeWidth={2.6}
                  strokeLinejoin="round"
                  points={uCurveGeom.testPts}
                />
              </g>

              {/* Highlight active dots */}
              <circle
                cx={uCurveGeom.mapX(degree)}
                cy={uCurveGeom.mapY(currentSweep.trainMse)}
                r={4.5}
                fill="var(--accent-positive)"
                stroke="var(--chart-surface)"
                strokeWidth={1.5}
              />
              <circle
                cx={uCurveGeom.mapX(degree)}
                cy={Math.max(uCurveGeom.pad.top + 4, uCurveGeom.mapY(currentSweep.testMse))}
                r={4.8}
                fill="var(--accent-danger)"
                stroke="var(--chart-surface)"
                strokeWidth={1.5}
              />

              {uCurveGeom.anyOverflow && (
                <g>
                  <rect
                    x={uCurveGeom.pad.left + 6}
                    y={uCurveGeom.pad.top + 3}
                    width={136}
                    height={16}
                    rx={4}
                    fill="var(--accent-danger-soft)"
                    stroke="var(--accent-danger-border)"
                    strokeWidth={0.8}
                  />
                  <text
                    x={uCurveGeom.pad.left + 12}
                    y={uCurveGeom.pad.top + 14}
                    textAnchor="start"
                    fontSize={8.8}
                    fontWeight={600}
                    fill="var(--accent-danger)"
                    fontFamily="var(--font-sans)"
                  >
                    ↑ 高次测试误差冲破纵轴上限
                  </text>
                </g>
              )}

              {/* X Axis */}
              <line
                x1={uCurveGeom.pad.left}
                y1={uCurveGeom.pad.top + uCurveGeom.plotH}
                x2={uCurveGeom.W - uCurveGeom.pad.right}
                y2={uCurveGeom.pad.top + uCurveGeom.plotH}
                stroke="var(--chart-axis)"
                strokeWidth={1}
              />
              {[1, 3, 5, 7, 9, 11, 13, 15].map((d) => (
                <text
                  key={d}
                  x={uCurveGeom.mapX(d)}
                  y={uCurveGeom.H - 10}
                  textAnchor="middle"
                  fontSize={10}
                  fill={d === degree ? 'var(--accent-primary)' : 'var(--chart-label)'}
                  fontWeight={d === degree ? 700 : 400}
                  fontFamily="var(--font-mono)"
                >
                  d={d}
                </text>
              ))}
            </svg>
            <div className="chart-legend">
              <span className="legend-item">
                <span className="legend-swatch" style={{ background: 'var(--accent-positive)' }} />
                训练 MSE（越复杂越贴地）
              </span>
              <span className="legend-item">
                <span className="legend-swatch" style={{ background: 'var(--accent-danger)' }} />
                测试 MSE（先降后升 U 型）
              </span>
              <span className="legend-item">
                <span className="legend-swatch" style={{ background: 'var(--chart-label)' }} />
                不可约噪声底线 σ²
              </span>
            </div>
          </div>
        </div>

        {/* Optional L2 vs Huber vs L1 Quantitative Comparison Table */}
        {showRobustCompare && l2Entry && huberEntry && l1Entry && (
          <div className="data-table-wrap" style={{ margin: '0.2rem 0' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>损失函数（统一次数 d = {degree}，含 {outlierCount} 个离群点）</th>
                  <th className="num">偏离真实 f(x) 可约误差</th>
                  <th className="num">测试集均方误差 (MSE)</th>
                  <th className="num">测试集绝对误差 (MAE)</th>
                  <th>抗异常点表现</th>
                </tr>
              </thead>
              <tbody>
                {[l2Entry, huberEntry, l1Entry].map((row) => {
                  const isBest =
                    row.reducibleError ===
                    Math.min(l2Entry.reducibleError, huberEntry.reducibleError, l1Entry.reducibleError);
                  return (
                    <tr key={row.loss}>
                      <td>
                        <strong>{row.label}</strong>
                      </td>
                      <td className="num" style={{ fontWeight: isBest ? 700 : 400 }}>
                        {formatNum(row.reducibleError)}
                      </td>
                      <td className="num">{formatNum(row.testMse)}</td>
                      <td className="num">{formatNum(row.testMae)}</td>
                      <td>
                        {row.loss === 'l2'
                          ? outlierCount > 0
                            ? '误差平方放大，被异常点严重拉偏'
                            : '无异常值的正常钟形噪声下效率最高'
                          : row.loss === 'huber'
                            ? '兼顾平滑区精度与极端点截断保护'
                            : '按中位数拟合，极强抗异常点能力'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Live Metrics */}
        <div className="sim-metrics-grid">
          <MetricCard
            label="训练集 MSE（旧试卷）"
            value={formatNum(currentSweep.trainMse)}
            hint={
              currentSweep.trainMse < exp.irreducibleError
                ? '已低于噪声底线 σ²（正在背噪声！）'
                : '随 d 增大几乎单调下降'
            }
            tone={currentSweep.trainMse < exp.irreducibleError * 0.75 ? 'warning' : 'neutral'}
          />
          <MetricCard
            label="测试集 MSE（新考场）"
            value={formatNum(currentSweep.testMse)}
            hint={`最佳点 d*=${exp.optimalDegree} 为 ${formatNum(optimalSweep.testMse)}`}
            tone={diagnosis.tone}
          />
          <MetricCard
            label="可约误差 [f − f̂]²"
            value={formatNum(currentSweep.reducibleError)}
            hint="靠改进模型能消灭的误差"
            tone={
              currentSweep.reducibleError < 0.08
                ? 'positive'
                : currentSweep.reducibleError > 0.35
                  ? 'danger'
                  : 'warning'
            }
          />
          <MetricCard
            label="不可约误差地板 σ²"
            value={formatNum(exp.irreducibleError)}
            hint={`理论期望测试 MSE = ${formatNum(currentSweep.expectedTestMse)}`}
            tone="neutral"
          />
          <MetricCard
            label="当前模型状态诊断"
            value={diagnosis.label}
            hint={`期望分解：可约 + 不可约 = ${formatNum(currentSweep.expectedTestMse)}`}
            tone={diagnosis.tone}
          />
        </div>

        {/* Dynamic Insight */}
        <div className="sim-insight">
          <strong>实时直觉解读：</strong>
          {buildInsightText(exp, degree, outlierFraction, showRobustCompare)}
        </div>

        {/* Guided Discovery Challenge */}
        <ChallengeCard
          courseSlug="ml-tree-models"
          lessonId="lesson-01-what-ml-learns"
          challengeId="ch-01-complexity-sweetspot"
          title="逃离 13 次多项式过拟合陷阱，命中复杂度甜蜜点"
          goal="当前 13 次多项式正在死记硬背训练噪声，导致测试误差冲高。请清空异常点干扰，并把多项式次数 d 调回测试集 U 型曲线的最低谷附近。"
          isSolved={challengeEval.isSolved}
          checklist={challengeEval.checklist}
          progressLabel={challengeEval.progressLabel}
          hint="把「多项式次数 d」向左拉回到 d* = 3（或保持离群点注入比例为 0%），让测试 MSE 贴近不可约误差地板 σ²。"
          insightSummary="训练误差越低 ≠ 泛化越好！当 d 超过真实规律的复杂度，多余的自由度全用来拟合不可约随机噪声 σ²；只有停在偏差与方差平衡的 U 型谷底，才能在新考场上拿高分。"
          onResetChallenge={() => {
            applyPreset(LAB_PRESETS[1]);
            setSeed(42);
          }}
        />
      </div>
    </section>
  );
}
