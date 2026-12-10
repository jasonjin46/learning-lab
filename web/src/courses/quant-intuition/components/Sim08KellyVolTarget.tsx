import { useMemo, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { LineChartSvg } from '../../../shell/ui/SvgChart';
import { MetricCard } from '../../../shell/ui/MetricCard';
import { SliderControl } from '../../../shell/ui/SliderControl';
import { ChallengeCard } from '../../../shell/ui/ChallengeCard';
import {
  computeKellyEstimationError,
  simulateKellySurvival,
  simulateVolTargeting,
  type VolTargetAssetRegime,
} from '../math/sizing';
import { evaluateLesson08Challenge } from '../math/challenges';

const KELLY_MULTIPLIERS = [0.25, 0.5, 1.0, 1.5, 2.2] as const;

const KELLY_STYLES: Record<
  number,
  { name: string; color: string; strokeWidth: number; dashed?: boolean }
> = {
  0.25: { name: '0.25× 凯利（极保守）', color: 'var(--ink-muted)', strokeWidth: 1.8 },
  0.5: { name: '0.5× 半凯利（推荐基线）', color: 'var(--accent-positive)', strokeWidth: 2.8 },
  1.0: { name: '1.0× 满凯利', color: 'var(--accent-primary)', strokeWidth: 2.2 },
  1.5: { name: '1.5× 超配（高危）', color: 'var(--accent-warning)', strokeWidth: 1.9, dashed: true },
  2.2: { name: '2.2× 自杀过配', color: 'var(--accent-danger)', strokeWidth: 2.1 },
};

function formatWealth(v: number): string {
  if (!Number.isFinite(v)) return '极大值';
  if (v >= 1e5) return `${v.toExponential(1)}×`;
  if (v >= 1000) return `${Math.round(v).toLocaleString()}×`;
  if (v >= 10) return `${v.toFixed(1)}×`;
  if (v >= 0.1) return `${v.toFixed(2)}×`;
  if (v >= 0.001) return `${v.toFixed(3)}×`;
  return '<0.001×';
}

function downsample(values: readonly number[], stride: number): number[] {
  if (values.length <= 2 || stride <= 1) return [...values];
  const out: number[] = [];
  for (let i = 0; i < values.length; i += stride) {
    out.push(values[i]);
  }
  if (out[out.length - 1] !== values[values.length - 1]) {
    out.push(values[values.length - 1]);
  }
  return out;
}

function computeChartYDomain(
  series: readonly { values: number[] }[],
  guides: readonly number[],
  logScale: boolean,
  forcedMin?: number,
  forcedMax?: number,
): { min: number; max: number } {
  const vals: number[] = [];
  for (const s of series) {
    for (const v of s.values) {
      if (Number.isFinite(v)) vals.push(logScale ? Math.max(v, 1e-4) : v);
    }
  }
  for (const g of guides) {
    if (Number.isFinite(g)) vals.push(logScale ? Math.max(g, 1e-4) : g);
  }
  let min = forcedMin !== undefined ? forcedMin : vals.length ? Math.min(...vals) : 0;
  let max = forcedMax !== undefined ? forcedMax : vals.length ? Math.max(...vals) : 1;
  if (logScale) {
    min = Math.max(min, 1e-3);
    max = Math.max(max, min * 1.2);
  } else if (Math.abs(max - min) < 1e-9) {
    min -= 1;
    max += 1;
  } else if (forcedMin === undefined && forcedMax === undefined) {
    const span = max - min;
    min -= span * 0.06;
    max += span * 0.06;
  }
  return { min, max };
}

function mapChartY(
  value: number,
  min: number,
  max: number,
  height: number,
  logScale: boolean,
): number {
  const padTop = 26;
  const padBottom = 34;
  const plotH = height - padTop - padBottom;
  const t = logScale
    ? (Math.log10(Math.max(value, 1e-4)) - Math.log10(min)) /
      Math.max(Math.log10(max) - Math.log10(min), 1e-9)
    : (value - min) / Math.max(max - min, 1e-9);
  return padTop + plotH * (1 - Math.max(-0.05, Math.min(1.05, t)));
}

export function Sim08KellyVolTarget() {
  // ===== Lab A: 500-Round Kelly Survival & Estimation Error =====
  const [selectedKellyMult, setSelectedKellyMult] = useState<number>(2.0);
  const [winProbPct, setWinProbPct] = useState<number>(55);
  const [winPayoff, setWinPayoff] = useState<number>(1.0);
  const [alphaM, setAlphaM] = useState<number>(1.0);
  const [kellySeedStep, setKellySeedStep] = useState<number>(0);

  // ===== Lab B: Strict t-2 Volatility Targeting Cross-Asset Contrast =====
  const [assetRegime, setAssetRegime] = useState<VolTargetAssetRegime>('risk_asset');
  const [targetVolPct, setTargetVolPct] = useState<number>(10);
  const [maxLeverage, setMaxLeverage] = useState<number>(2.5);
  const [volSeedStep, setVolSeedStep] = useState<number>(0);

  // Derive exact true win probability under estimation discount alpha_m:
  // E_est = b * p_est - (1 - p_est), E_true = alpha_m * E_est => p_true = (1 + E_true) / (b + 1)
  const pEst = winProbPct / 100;
  const estEdge = winPayoff * pEst - (1 - pEst);
  const hasPositiveEdge = estEdge > 1e-6;
  const pTrue = hasPositiveEdge
    ? Math.min(0.99, Math.max(0.01, (1 + alphaM * estEdge) / (winPayoff + 1)))
    : pEst;

  const kellySim = useMemo(
    () =>
      simulateKellySurvival({
        estimatedWinProb: pEst,
        trueWinProb: pTrue,
        winPayoff,
        lossPayoff: 1.0,
        numRounds: 500,
        numTrials: 200,
        multipliers: KELLY_MULTIPLIERS,
        seed: 2026 + kellySeedStep * 53,
      }),
    [pEst, pTrue, winPayoff, kellySeedStep],
  );

  // Exact standardized continuous estimation-error growth rates (Doc04 §7.3 Fig. 5)
  const normHalf = computeKellyEstimationError(0.5, alphaM);
  const normFull = computeKellyEstimationError(1.0, alphaM);
  const norm15 = computeKellyEstimationError(1.5, alphaM);

  const kellySeries = useMemo(
    () =>
      kellySim.outcomes.map((o) => {
        const st = KELLY_STYLES[o.multiplier] ?? {
          name: o.label,
          color: 'var(--accent-primary)',
          strokeWidth: 2,
        };
        return {
          id: `kelly-${o.multiplier}`,
          label: st.name,
          color: st.color,
          strokeWidth: st.strokeWidth,
          dashed: st.dashed,
          values: downsample(o.representativeCurve, 2),
        };
      }),
    [kellySim],
  );

  const halfOutcome = kellySim.outcomes[1];
  const fullOutcome = kellySim.outcomes[2];
  const over15Outcome = kellySim.outcomes[3];
  const over22Outcome = kellySim.outcomes[4];

  const challenge = useMemo(
    () =>
      evaluateLesson08Challenge({
        selectedKellyMult,
        winProbPct,
        winPayoff,
        alphaM,
        kellySeedStep,
      }),
    [selectedKellyMult, winProbPct, winPayoff, alphaM, kellySeedStep],
  );

  const resetChallenge = () => {
    setSelectedKellyMult(2.0);
    setWinProbPct(55);
    setWinPayoff(1.0);
    setAlphaM(1.0);
    setKellySeedStep(0);
  };

  // ===== Lab B Computation =====
  const volSim = useMemo(
    () =>
      simulateVolTargeting({
        assetRegime,
        targetAnnualVol: targetVolPct / 100,
        ewmaHalfLife: 20,
        maxLeverage,
        numDays: 1260,
        warmupDays: 270,
        seed: 100 + volSeedStep * 29,
      }),
    [assetRegime, targetVolPct, maxLeverage, volSeedStep],
  );

  const volEquitySeries = useMemo(
    () => [
      {
        id: 'unscaled',
        label: '未缩放基准（恒定 1.0× 仓位）',
        color: 'var(--chart-label)',
        strokeWidth: 1.9,
        dashed: true,
        values: downsample(volSim.unscaled.equityCurve, 3),
      },
      {
        id: 'vol-targeted',
        label: `严格 t-2 波动率目标（目标 ${targetVolPct}%）`,
        color: assetRegime === 'risk_asset' ? 'var(--accent-positive)' : 'var(--accent-warning)',
        strokeWidth: 2.5,
        values: downsample(volSim.volTargeted.equityCurve, 3),
      },
    ],
    [volSim, targetVolPct, assetRegime],
  );

  const volWeightSeries = useMemo(
    () => [
      {
        id: 'dynamic-weight',
        label: '动态杠杆权重 w_t = σ_target / σ_{t-2}',
        color: assetRegime === 'risk_asset' ? 'var(--accent-primary)' : 'var(--accent-danger)',
        strokeWidth: 1.9,
        values: downsample(volSim.weights, 3),
      },
    ],
    [volSim, assetRegime],
  );

  const srDelta = volSim.volTargeted.sharpeAnn - volSim.unscaled.sharpeAnn;
  const ddImproved = volSim.volTargeted.maxDrawdown < volSim.unscaled.maxDrawdown;
  const vovImproved = volSim.volTargeted.volOfVolAnn < volSim.unscaled.volOfVolAnn;

  // Pill label coordinates for Lab 8A log-scale chart (rendered above curves with opaque backdrop)
  const kellyDomain = useMemo(
    () => computeChartYDomain(kellySeries, [1.0, 0.5], true),
    [kellySeries],
  );
  const kellyPillH = 18;
  const kellyPillW = 86;
  const kellyPillX = 740 - 20 - 4 - kellyPillW;
  const rawYOne = mapChartY(1.0, kellyDomain.min, kellyDomain.max, 295, true);
  const rawYHalf = mapChartY(0.5, kellyDomain.min, kellyDomain.max, 295, true);
  const kellyHalfPillY = Math.max(
    28 + kellyPillH + 4,
    Math.min(295 - 34 - kellyPillH - 2, rawYHalf + 3),
  );
  const kellyOnePillY = Math.max(
    28,
    Math.min(kellyHalfPillY - kellyPillH - 4, rawYOne - kellyPillH - 3),
  );

  // Pill label coordinates for Lab 8B charts
  const volEqDomain = useMemo(
    () => computeChartYDomain(volEquitySeries, [1.0], false),
    [volEquitySeries],
  );
  const volEqOneY = Math.max(
    28,
    Math.min(255 - 34 - 18 - 2, mapChartY(1.0, volEqDomain.min, volEqDomain.max, 255, false) - 21),
  );
  const volWtMin = 0;
  const volWtMax = Math.max(maxLeverage * 1.08, 1.2);
  const volWtOneRaw = mapChartY(1.0, volWtMin, volWtMax, 145, false);
  const volWtCapRaw = mapChartY(maxLeverage, volWtMin, volWtMax, 145, false);
  const volWtOnePillY = Math.max(28 + 20, Math.min(145 - 34 - 20, volWtOneRaw + 3));
  const volWtCapPillY = Math.max(28, Math.min(volWtOnePillY - 21, volWtCapRaw - 20));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.65rem', margin: '1.75rem 0 2.25rem' }}>
      {/* ==================== LAB 8A: KELLY 500-ROUND SURVIVAL LAB ==================== */}
      <div className="sim-card" style={{ margin: 0 }} aria-label="不同凯利倍数 500 局生死对比实验室">
        <div className="sim-header">
          <div className="sim-title-group">
            <span className="sim-eyebrow">LAB 8A · 500-ROUND KELLY SURVIVAL &amp; ESTIMATION ERROR</span>
            <h3 className="sim-title">不同凯利倍数 500 局生死对比实验（同序列 200 组蒙特卡洛）</h3>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'center' }}>
            <div className="pill-group" role="group" aria-label="估计误差快捷预设">
              <button
                type="button"
                className={`pill-btn ${Math.abs(alphaM - 1.0) < 0.01 ? 'active' : ''}`}
                onClick={() => setAlphaM(1.0)}
              >
                精确估计 α=1.0
              </button>
              <button
                type="button"
                className={`pill-btn ${Math.abs(alphaM - 0.5) < 0.01 ? 'active' : ''}`}
                onClick={() => setAlphaM(0.5)}
              >
                高估一倍 α=0.5
              </button>
            </div>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setKellySeedStep((s) => s + 1)}
            >
              <RefreshCw size={14} />
              <span>换一批 500 局</span>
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
            <strong style={{ color: 'var(--accent-primary)' }}>推荐先这样玩：</strong>
            先看默认「精确估计 α=1.0」下 0.5× 半凯利与 1.0× 满凯利的回撤差距；再点右上角<strong>「高估一倍 α=0.5」</strong>，亲眼见证满凯利跌回原地剧烈震荡、1.5× 凯利暴毙，而半凯利反超夺冠！
          </div>

          <div className="sim-controls-grid">
            <SliderControl
              id="sim08-selected-kelly"
              label="我的实盘仓位倍数 c（闯关主滑块）"
              value={selectedKellyMult}
              min={0.25}
              max={2.2}
              step={0.05}
              formatValue={(v) => `${v.toFixed(2)}× 凯利`}
              helpText="起始处于 2.00× 超配破产边缘！往左拉回 0.50× 半凯利查看财富与回撤巨变。"
              onChange={setSelectedKellyMult}
            />
            <SliderControl
              id="sim08-winprob"
              label="估计胜率 p"
              value={winProbPct}
              min={51}
              max={65}
              step={1}
              formatValue={(v) => `${v}%`}
              helpText="你以为自己拥有的胜率（默认 55%）。"
              onChange={setWinProbPct}
            />
            <SliderControl
              id="sim08-payoff"
              label="盈亏比 b（赢 b 输 1）"
              value={winPayoff}
              min={0.8}
              max={2.5}
              step={0.1}
              formatValue={(v) => `${v.toFixed(1)} : 1`}
              helpText="每亏 1 份风险时，赢局可赚 b 份收益。"
              onChange={setWinPayoff}
            />
            <SliderControl
              id="sim08-alpham"
              label="真实优势折扣 / 估计误差 α_m"
              value={alphaM}
              min={0.3}
              max={1.0}
              step={0.05}
              formatValue={(v) =>
                Math.abs(v - 1.0) < 0.01
                  ? '1.00（完全精准）'
                  : `${v.toFixed(2)}（真实优势仅 ${(v * 100).toFixed(0)}%）`
              }
              helpText="拖到 0.50（高估一倍）：看满凯利跌到零增长、1.5× 凯利暴毙，而半凯利恰好命中真峰值！"
              onChange={setAlphaM}
            />
          </div>

          {!hasPositiveEdge && (
            <div
              className="callout callout-boundary"
              style={{ margin: 0, padding: '0.75rem 1rem', fontSize: '0.86rem' }}
            >
              <strong>当前胜率 × 盈亏比无正数学期望：</strong>
              单局期望 <code>b·p − (1−p) = {estEdge.toFixed(3)} ≤ 0</code>，凯利最优仓位为 <strong>0%</strong>
              （不出手）。请把胜率或盈亏比调高，重新进入正期望博弈区！
            </div>
          )}

          {/* Live theoretical metrics */}
          <div className="sim-metrics-grid">
            <MetricCard
              label="按估计算出的满凯利 (f*_est)"
              value={`${(kellySim.estimatedFullKellyFraction * 100).toFixed(1)}%`}
              hint={`真实最优 f*_true = ${(kellySim.trueFullKellyFraction * 100).toFixed(1)}% (真实胜率 ${(pTrue * 100).toFixed(1)}%)`}
            />
            <MetricCard
              label="半凯利理论增速 g(0.5)"
              value={`${normHalf >= 0 ? '+' : ''}${normHalf.toFixed(2)}`}
              tone={normHalf > 0 ? 'positive' : 'danger'}
              hint="以无误差峰值 = 1.00 计；高估一倍时恰中真峰值 +0.25"
            />
            <MetricCard
              label="满凯利理论增速 g(1.0)"
              value={`${normFull >= 0 ? '+' : ''}${normFull.toFixed(2)}`}
              tone={normFull <= 0.01 ? 'danger' : normFull < 0.5 ? 'warning' : 'positive'}
              hint="高估一倍 (α=0.5) 时直降 0.00（临界剧烈空转震荡）"
            />
            <MetricCard
              label="1.5× 凯利理论增速 g(1.5)"
              value={`${norm15 >= 0 ? '+' : ''}${norm15.toFixed(2)}`}
              tone={norm15 < 0 ? 'danger' : 'warning'}
              hint="高估一倍 (α=0.5) 时跌入 −0.75 必然归零深渊"
            />
          </div>

          {/* Log-Scale 5-Curve Equity Chart */}
          <div>
            <div style={{ fontSize: '0.84rem', fontWeight: 700, color: 'var(--ink-primary)', marginBottom: '0.4rem' }}>
              5 种凯利倍数的代表性（中位数）500 局净值曲线（对数纵轴 · 同一胜负序列对照）
            </div>
            <div className="chart-frame">
              <LineChartSvg
                series={kellySeries}
                width={740}
                height={295}
                logScale={true}
                yMin={kellyDomain.min}
                yMax={kellyDomain.max}
                yFormat={formatWealth}
                xLabels={(idx, total) => `第 ${Math.round((idx / Math.max(1, total - 1)) * 500)} 局`}
                horizontalGuides={[
                  { y: 1.0, label: '', color: 'var(--chart-label)', dashed: true },
                  { y: 0.5, label: '', color: 'var(--accent-danger)', dashed: true },
                ]}
                ariaLabel="不同凯利倍数 500 局对数净值曲线对比图"
              >
                <g aria-hidden="true">
                  <rect
                    x={kellyPillX}
                    y={kellyOnePillY}
                    width={kellyPillW}
                    height={kellyPillH}
                    rx={4}
                    fill="var(--bg-surface)"
                    fillOpacity={0.92}
                    stroke="var(--border-subtle)"
                    strokeWidth={1}
                  />
                  <text
                    x={kellyPillX + kellyPillW - 6}
                    y={kellyOnePillY + 12.5}
                    textAnchor="end"
                    fontSize={10}
                    fontWeight={600}
                    fill="var(--chart-label)"
                    fontFamily="var(--font-sans)"
                  >
                    初始本金 1.0×
                  </text>
                  <rect
                    x={kellyPillX}
                    y={kellyHalfPillY}
                    width={kellyPillW}
                    height={kellyPillH}
                    rx={4}
                    fill="var(--bg-surface)"
                    fillOpacity={0.92}
                    stroke="var(--border-subtle)"
                    strokeWidth={1}
                  />
                  <text
                    x={kellyPillX + kellyPillW - 6}
                    y={kellyHalfPillY + 12.5}
                    textAnchor="end"
                    fontSize={10}
                    fontWeight={600}
                    fill="var(--accent-danger)"
                    fontFamily="var(--font-sans)"
                  >
                    腰斩红线 0.5×
                  </text>
                </g>
              </LineChartSvg>
              <div className="chart-legend">
                {kellySeries.map((s) => (
                  <span key={s.id} className="legend-item">
                    <span
                      className="legend-swatch"
                      style={{
                        background: s.color,
                        height: s.strokeWidth >= 2.5 ? 4 : 3,
                      }}
                    />
                    {s.label}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Comparison Table: Median vs Mean, Halving, Ruin, MaxDD */}
          <div style={{ minWidth: 0, width: '100%' }}>
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'space-between',
                alignItems: 'baseline',
                gap: '0.35rem 0.75rem',
                marginBottom: '0.35rem',
              }}
            >
              <div style={{ fontSize: '0.84rem', fontWeight: 700, color: 'var(--ink-primary)' }}>
                200 组独立 500 局蒙特卡洛全景对比表（警惕「算术均值」与「中位数」的巨大劈叉！）
              </div>
              <span
                style={{
                  fontSize: '0.73rem',
                  fontWeight: 600,
                  color: 'var(--ink-muted)',
                  background: 'var(--bg-subtle)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: '999px',
                  padding: '0.12rem 0.55rem',
                  whiteSpace: 'nowrap',
                }}
              >
                左右滑动对比全列 →
              </span>
            </div>
            <div
              className="data-table-wrap"
              style={{
                margin: 0,
                overflowX: 'auto',
                WebkitOverflowScrolling: 'touch',
                border: '1px solid var(--border-subtle)',
                borderRadius: 'var(--radius-sm)',
                background: 'var(--bg-surface)',
              }}
            >
              <table className="data-table" style={{ minWidth: 640 }}>
                <thead>
                  <tr>
                    <th
                      style={{
                        position: 'sticky',
                        left: 0,
                        zIndex: 2,
                        background: 'var(--bg-subtle)',
                        borderRight: '1px solid var(--border-subtle)',
                        padding: '0.52rem 0.72rem',
                      }}
                    >
                      凯利倍数（单局仓位）
                    </th>
                    <th className="num" style={{ padding: '0.52rem 0.72rem' }}>中位终端财富</th>
                    <th className="num" style={{ padding: '0.52rem 0.72rem' }}>算术均值财富</th>
                    <th className="num" style={{ padding: '0.52rem 0.72rem' }}>曾腰斩率 (≤0.5×)</th>
                    <th className="num" style={{ padding: '0.52rem 0.72rem' }}>濒临破产 (≤0.1×)</th>
                    <th className="num" style={{ padding: '0.52rem 0.72rem' }}>中位最大回撤</th>
                  </tr>
                </thead>
                <tbody>
                  {kellySim.outcomes.map((o) => {
                    const isHalf = o.multiplier === 0.5;
                    const isDanger = o.multiplier >= 1.5;
                    const rowTint = isHalf
                      ? 'var(--accent-positive-soft)'
                      : isDanger && o.medianFinalWealth < 1
                        ? 'var(--accent-danger-soft)'
                        : undefined;
                    return (
                      <tr
                        key={o.multiplier}
                        style={{
                          background: rowTint,
                        }}
                      >
                        <td
                          style={{
                            position: 'sticky',
                            left: 0,
                            zIndex: 1,
                            backgroundColor: 'var(--bg-surface)',
                            backgroundImage: rowTint ? `linear-gradient(${rowTint}, ${rowTint})` : undefined,
                            borderRight: '1px solid var(--border-subtle)',
                            padding: '0.52rem 0.72rem',
                            whiteSpace: 'nowrap',
                            fontWeight: isHalf ? 700 : 500,
                          }}
                        >
                          <span
                            style={{
                              display: 'inline-block',
                              width: 8,
                              height: 8,
                              borderRadius: '50%',
                              background: KELLY_STYLES[o.multiplier]?.color ?? 'var(--accent-primary)',
                              marginRight: 7,
                            }}
                          />
                          {KELLY_STYLES[o.multiplier]?.name ?? o.label}{' '}
                          <span className="mono" style={{ color: 'var(--ink-muted)', fontSize: '0.78rem' }}>
                            ({(o.betFraction * 100).toFixed(1)}%)
                          </span>
                        </td>
                        <td className="num" style={{ fontWeight: 700, padding: '0.52rem 0.72rem', whiteSpace: 'nowrap' }}>
                          {formatWealth(o.medianFinalWealth)}
                        </td>
                        <td className="num" style={{ color: 'var(--ink-secondary)', padding: '0.52rem 0.72rem', whiteSpace: 'nowrap' }}>
                          {formatWealth(o.meanFinalWealth)}
                        </td>
                        <td
                          className="num"
                          style={{
                            color: o.halvingRate >= 0.45 ? 'var(--accent-danger)' : 'var(--ink-primary)',
                            fontWeight: o.halvingRate >= 0.45 ? 600 : 400,
                            padding: '0.52rem 0.72rem',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {(o.halvingRate * 100).toFixed(1)}%
                        </td>
                        <td
                          className="num"
                          style={{
                            color: o.ruinRate >= 0.2 ? 'var(--accent-danger)' : 'var(--ink-secondary)',
                            padding: '0.52rem 0.72rem',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {(o.ruinRate * 100).toFixed(1)}%
                        </td>
                        <td className="num" style={{ padding: '0.52rem 0.72rem', whiteSpace: 'nowrap' }}>
                          {(o.medianMaxDrawdown * 100).toFixed(1)}%
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <ChallengeCard
            courseSlug="quant-intuition"
            lessonId={challenge.lessonId}
            challengeId={challenge.challengeId}
            title="闯关任务：从 2.0× 超配破产边缘，救回半凯利稳健复利"
            goal="把「我的实盘仓位倍数 c」从 2.00× 破产边缘往左调回半凯利/保守区间（0.25× ~ 0.60×），达成 500 局中位终端财富 ≥ 2.50×、中位最大回撤 ≤ 58%、腰斩率 ≤ 15% 且濒临破产率 0%。"
            isSolved={challenge.isSolved}
            checklist={challenge.checklist}
            progressLabel={challenge.progressLabel}
            hint={
              selectedKellyMult > 0.6
                ? '当前仓位仍在超配或满凯利高压区（1.0× 满凯利 500 局腰斩率高达 40%、回撤超 80%）。试着把「我的实盘仓位倍数 c」往左调到 0.50× 半凯利！'
                : alphaM < 0.85
                  ? '在优势高估打折（α_m < 0.85）下 500 局累积财富偏低，可先切回 α_m = 1.00 完成基础复利目标，再对比 α_m = 0.50 时半凯利如何反超满凯利！'
                  : '微调胜率或盈亏比确认正期望，保持 0.50× 半凯利即可达成稳健复利目标。'
            }
            insightSummary="恭喜通关！在 2.0× 超满凯利下，500 局中位财富缩水到 0.62×、腰斩率高达 87%、濒临破产率 58%；而调回 0.50× 半凯利后，500 局中位财富跃升至 5.91×，腰斩率骤降至 11%、破产率归零，且即便实盘优势被高估一倍（α_m = 0.5）依然稳居增长正坡！"
            onResetChallenge={resetChallenge}
          />

          <div className="sim-insight">
            {hasPositiveEdge ? (
              alphaM <= 0.55 ? (
                <>
                  <strong>估计误差引爆点（α_m = {alphaM.toFixed(2)}，[Doc04-Kelly §7.3]）：</strong>
                  当你把真实优势高估约一倍时，<strong>0.5× 半凯利</strong>恰好落在真实最优仓位上（中位财富{' '}
                  <strong style={{ color: 'var(--accent-positive)' }}>
                    {formatWealth(halfOutcome.medianFinalWealth)}
                  </strong>
                  ，中位回撤 {(halfOutcome.medianMaxDrawdown * 100).toFixed(1)}%）；而 <strong>1.0× 满凯利</strong>
                  已逼近零增长临界线（中位仅 <code>{formatWealth(fullOutcome.medianFinalWealth)}</code>，腰斩率高达{' '}
                  {(fullOutcome.halvingRate * 100).toFixed(1)}%）；<strong>1.5× 与 2.2× 超配</strong>中位财富已彻底塌陷至{' '}
                  <strong style={{ color: 'var(--accent-danger)' }}>
                    {formatWealth(over15Outcome.medianFinalWealth)}
                  </strong>{' '}
                  与 <strong>{formatWealth(over22Outcome.medianFinalWealth)}</strong>！注意看右栏「算术均值」常常仍远高于中位数——因为极少数连赢撞大运的极端路径拉高了平均值，但对你我这样的单个交易者，真正决定命运的是<strong>中位数</strong>。
                </>
              ) : alphaM >= 0.99 ? (
                <>
                  <strong>为什么老手宁选半凯利？</strong>
                  即便你的胜率估计 100% 精准（α_m = {alphaM.toFixed(2)}），<strong>0.5× 半凯利</strong>把中位最大回撤从满凯利的{' '}
                  <strong>{(fullOutcome.medianMaxDrawdown * 100).toFixed(1)}%</strong> 骤降至{' '}
                  <strong style={{ color: 'var(--accent-positive)' }}>
                    {(halfOutcome.medianMaxDrawdown * 100).toFixed(1)}%
                  </strong>
                  ，曾腰斩率从 <strong>{(fullOutcome.halvingRate * 100).toFixed(1)}%</strong> 砍到{' '}
                  <strong>{(halfOutcome.halvingRate * 100).toFixed(1)}%</strong>；而 <strong>2.2× 过配</strong>虽然明明握着正期望好牌，中位终端财富却跌成{' '}
                  <strong style={{ color: 'var(--accent-danger)' }}>
                    {formatWealth(over22Outcome.medianFinalWealth)}
                  </strong>
                  （哪怕算术均值看起来还很唬人！）。试着把上方 <strong>α_m 拖到 0.50</strong>，见证估计误差下的生死分化！
                </>
              ) : (
                <>
                  <strong>温和衰减下的半凯利护城河（α_m = {alphaM.toFixed(2)}）：</strong>
                  实盘真实优势已比回测打折至 <strong>{(alphaM * 100).toFixed(0)}%</strong>，此时按回测算出的{' '}
                  <strong>1.0× 满凯利</strong>实际上已经越过真实满凯利峰值进入低效右坡（中位回撤{' '}
                  <strong>{(fullOutcome.medianMaxDrawdown * 100).toFixed(1)}%</strong>、曾腰斩率{' '}
                  <strong>{(fullOutcome.halvingRate * 100).toFixed(1)}%</strong>）；反观{' '}
                  <strong>0.5× 半凯利</strong>稳稳落在安全左侧（中位财富{' '}
                  <strong style={{ color: 'var(--accent-positive)' }}>
                    {formatWealth(halfOutcome.medianFinalWealth)}
                  </strong>
                  、中位回撤 <strong>{(halfOutcome.medianMaxDrawdown * 100).toFixed(1)}%</strong>），进可攻退可守！
                </>
              )
            ) : (
              <>请调高胜率或盈亏比，观察正期望博弈下不同凯利倍数的生死曲线分化。</>
            )}
          </div>
        </div>
      </div>

      {/* ==================== LAB 8B: STRICT t-2 VOLATILITY TARGETING LAB ==================== */}
      <div className="sim-card" style={{ margin: 0 }} aria-label="波动率目标跨资产反例对照实验室">
        <div className="sim-header">
          <div className="sim-title-group">
            <span className="sim-eyebrow">LAB 8B · STRICT t−2 VOLATILITY TARGETING CONTRAST</span>
            <h3 className="sim-title">波动率目标跨资产反例对照（严格提前两天 t−2 指数加权缩放）</h3>
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => setVolSeedStep((s) => s + 1)}
          >
            <RefreshCw size={14} />
            <span>换一条 5 年行情</span>
          </button>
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
            <strong style={{ color: 'var(--accent-primary)' }}>推荐先这样玩：</strong>
            先看「风险资产」下算法如何在暴跌时迅速缩仓避险；再点切换到<strong>「非风险资产（债券低波慢熊反例）」</strong>，盯紧第二张仓位图看算法为何在阴跌时反把杠杆拉满！
          </div>

          {/* Asset Regime Toggle Pills */}
          <div>
            <div style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--ink-primary)', marginBottom: '0.45rem' }}>
              切换资产类别机制（亲自检验 [Doc06-VolTarget] 的核心分化）：
            </div>
            <div className="pill-group" role="tablist" aria-label="波动率目标资产机制切换">
              <button
                type="button"
                role="tab"
                aria-selected={assetRegime === 'risk_asset'}
                className={`pill-btn ${assetRegime === 'risk_asset' ? 'active' : ''}`}
                onClick={() => setAssetRegime('risk_asset')}
              >
                风险资产（美股/加密：暴跌伴随波动飙升）
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={assetRegime === 'non_risk_asset'}
                className={`pill-btn ${assetRegime === 'non_risk_asset' ? 'active' : ''}`}
                onClick={() => setAssetRegime('non_risk_asset')}
              >
                非风险资产（1964–1980 债券低波慢熊反例 [Doc06]）
              </button>
            </div>
          </div>

          <div className="sim-controls-grid">
            <SliderControl
              id="sim08-target-vol"
              label="年化目标波动率 σ_target"
              value={targetVolPct}
              min={8}
              max={25}
              step={1}
              formatValue={(v) => `${v}%`}
              helpText="每日仓位严格按前两日已知波动率缩放：w_t = min(σ_target / σ_{t-2}, w_max)。"
              onChange={setTargetVolPct}
            />
            <SliderControl
              id="sim08-lev-cap"
              label="最大杠杆上限 w_max"
              value={maxLeverage}
              min={1.0}
              max={3.0}
              step={0.25}
              formatValue={(v) => `${v.toFixed(2)}×`}
              helpText="防止极度风平浪静时杠杆失控；在非风险资产低波慢熊中尤为关键。"
              onChange={setMaxLeverage}
            />
          </div>

          {/* 4 Comparison MetricCards */}
          <div className="sim-metrics-grid">
            <MetricCard
              label="年化夏普（未缩放 → 目标化）"
              value={`${volSim.unscaled.sharpeAnn.toFixed(2)} → ${volSim.volTargeted.sharpeAnn.toFixed(2)}`}
              tone={srDelta > 0.05 ? 'positive' : srDelta < -0.05 ? 'danger' : 'warning'}
              hint={`差值 ΔSR = ${srDelta >= 0 ? '+' : ''}${srDelta.toFixed(2)}（静态等比放缩不改夏普）`}
            />
            <MetricCard
              label="最大回撤（未缩放 → 目标化）"
              value={`${(volSim.unscaled.maxDrawdown * 100).toFixed(1)}% → ${(volSim.volTargeted.maxDrawdown * 100).toFixed(1)}%`}
              tone={ddImproved ? 'positive' : 'warning'}
              hint={`目标化实现年化波动 ${(volSim.volTargeted.realizedVolAnn * 100).toFixed(1)}%`}
            />
            <MetricCard
              label="风险稳定度（波动率的波动）"
              value={`${(volSim.unscaled.volOfVolAnn * 100).toFixed(1)}% → ${(volSim.volTargeted.volOfVolAnn * 100).toFixed(1)}%`}
              tone={vovImproved ? 'positive' : 'warning'}
              hint="Vol of Vol 跨全资产普适改善：让风险敞口更平稳"
            />
            <MetricCard
              label="顺势动量倾向 Corr(月收益, 1/σ)"
              value={`${volSim.implicitMomentumCorr >= 0 ? '+' : ''}${volSim.implicitMomentumCorr.toFixed(2)}`}
              tone={volSim.implicitMomentumCorr > 0.05 ? 'positive' : 'warning'}
              hint={`正=顺势避险、负=逆势接刀；杠杆效应 = ${volSim.leverageEffectCorr.toFixed(2)}`}
            />
          </div>

          {/* Equity Curve Chart */}
          <div>
            <div style={{ fontSize: '0.84rem', fontWeight: 700, color: 'var(--ink-primary)', marginBottom: '0.4rem' }}>
              5 年累计净值对比：未缩放基准 vs 严格 t−2 波动率目标（EWMA 半衰期 20 日 · 270 日预热）
            </div>
            <div className="chart-frame">
              <LineChartSvg
                series={volEquitySeries}
                width={740}
                height={255}
                yMin={volEqDomain.min}
                yMax={volEqDomain.max}
                yFormat={(v) => `${v.toFixed(2)}×`}
                xLabels={(idx, total) => `第 ${((idx / Math.max(1, total - 1)) * 5).toFixed(1)} 年`}
                horizontalGuides={[{ y: 1.0, label: '', color: 'var(--chart-label)', dashed: true }]}
                ariaLabel="未缩放与波动率目标净值曲线对比图"
              >
                <g aria-hidden="true">
                  <rect
                    x={740 - 20 - 4 - 92}
                    y={volEqOneY}
                    width={92}
                    height={18}
                    rx={4}
                    fill="var(--bg-surface)"
                    fillOpacity={0.92}
                    stroke="var(--border-subtle)"
                    strokeWidth={1}
                  />
                  <text
                    x={740 - 20 - 10}
                    y={volEqOneY + 12.5}
                    textAnchor="end"
                    fontSize={10}
                    fontWeight={600}
                    fill="var(--chart-label)"
                    fontFamily="var(--font-sans)"
                  >
                    初始净值 1.00×
                  </text>
                </g>
              </LineChartSvg>
              <div className="chart-legend">
                {volEquitySeries.map((s) => (
                  <span key={s.id} className="legend-item">
                    <span className="legend-swatch" style={{ background: s.color, height: 3 }} />
                    {s.label}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Dynamic Weight Strip Chart */}
          <div>
            <div style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--ink-secondary)', marginBottom: '0.35rem' }}>
              幕后仓位透视：算法每天实际分配的杠杆倍数 w_t（严格仅用 t−2 及之前数据，零前视）
            </div>
            <div className="chart-frame">
              <LineChartSvg
                series={volWeightSeries}
                width={740}
                height={145}
                yMin={volWtMin}
                yMax={volWtMax}
                yFormat={(v) => `${v.toFixed(1)}×`}
                xLabels={(idx, total) => `第 ${((idx / Math.max(1, total - 1)) * 5).toFixed(1)} 年`}
                horizontalGuides={[
                  { y: 1.0, label: '', color: 'var(--chart-label)', dashed: true },
                  { y: maxLeverage, label: '', color: 'var(--accent-warning)', dashed: true },
                ]}
                ariaLabel="波动率目标动态杠杆权重曲线图"
              >
                <g aria-hidden="true">
                  <rect
                    x={740 - 20 - 4 - 96}
                    y={volWtOnePillY}
                    width={96}
                    height={18}
                    rx={4}
                    fill="var(--bg-surface)"
                    fillOpacity={0.92}
                    stroke="var(--border-subtle)"
                    strokeWidth={1}
                  />
                  <text
                    x={740 - 20 - 10}
                    y={volWtOnePillY + 12.5}
                    textAnchor="end"
                    fontSize={10}
                    fontWeight={600}
                    fill="var(--chart-label)"
                    fontFamily="var(--font-sans)"
                  >
                    1.0× 无杠杆基准
                  </text>
                  <rect
                    x={740 - 20 - 4 - 76}
                    y={volWtCapPillY}
                    width={76}
                    height={18}
                    rx={4}
                    fill="var(--bg-surface)"
                    fillOpacity={0.92}
                    stroke="var(--border-subtle)"
                    strokeWidth={1}
                  />
                  <text
                    x={740 - 20 - 10}
                    y={volWtCapPillY + 12.5}
                    textAnchor="end"
                    fontSize={10}
                    fontWeight={600}
                    fill="var(--accent-warning)"
                    fontFamily="var(--font-sans)"
                  >
                    {`上限 ${maxLeverage.toFixed(2)}×`}
                  </text>
                </g>
              </LineChartSvg>
            </div>
          </div>

          <div className="sim-insight">
            {assetRegime === 'risk_asset' ? (
              <>
                <strong>风险资产（美股 / 加密 / 信用债）为何双赢？</strong>
                因为存在显著的<strong>杠杆效应</strong>（<code>Corr(r, ΔVar) = {volSim.leverageEffectCorr.toFixed(2)}</code>
                ）：暴跌发生时波动率迅速飙升，看上面第二张权重图——风暴来袭瞬间，算法把仓位自动砍低避险；平静上涨时稳健持仓。这相当于免费叠加了一层
                <strong>时间序列动量</strong>（<code>Corr(R_21d, 1/σ) = {volSim.implicitMomentumCorr >= 0 ? '+' : ''}{volSim.implicitMomentumCorr.toFixed(2)}</code>），因此{' '}
                <strong>年化夏普</strong>（<code>{volSim.unscaled.sharpeAnn.toFixed(2)} → {volSim.volTargeted.sharpeAnn.toFixed(2)}</code>）、
                <strong>最大回撤</strong> 与 <strong>Vol of Vol</strong> 全面改善！现在点上方切换到「非风险资产」，看这套机制如何反噬！
              </>
            ) : (
              <>
                <strong>非风险资产反例（1964–1980 美债低波慢熊陷阱，[Doc06-VolTarget]）：</strong>
                盯紧上面第二张权重图第 0.8~2.3 年区间！当债券陷入「温水煮青蛙式低波动阴跌」时，因为缺乏杠杆效应，算法看见波动率很低反而<strong>机械地把杠杆加满到上限附近</strong>，把慢熊亏损成倍放大；等第 2.3~3.6 年高波反弹来临时又因为波动变大被迫减仓（<code>Corr(R_21d, 1/σ) = {volSim.implicitMomentumCorr >= 0 ? '+' : ''}{volSim.implicitMomentumCorr.toFixed(2)}</code>，悄悄成了逆势均值回归押注！）。结果：<strong>Vol of Vol 依然显著压低</strong>（<code>{(volSim.unscaled.volOfVolAnn * 100).toFixed(1)}% → {(volSim.volTargeted.volOfVolAnn * 100).toFixed(1)}%</code>），但<strong>夏普并未提升甚至倒退</strong>（<code>{volSim.unscaled.sharpeAnn.toFixed(2)} → {volSim.volTargeted.sharpeAnn.toFixed(2)}</code>）——牢记 Harvey 等人的铁律：<em>把股票的夏普增益外推到所有资产，是根本性错误！</em>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
