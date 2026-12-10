import { useMemo, useState } from 'react';
import { Activity, Clock, RefreshCw, SlidersHorizontal, TrendingDown } from 'lucide-react';
import {
  fractionalKellyDrawdownMetrics,
  requiredRecoveryReturn,
  simulateVolDragComparison,
  symmetricShockCycle,
  typicalDrawdownDuration,
} from '../math/drawdown';
import { MetricCard } from '../../../shell/ui/MetricCard';
import { SliderControl } from '../../../shell/ui/SliderControl';
import {
  BarChartSvg,
  LineChartSvg,
  type ChartSeries,
  type HorizontalGuide,
} from '../../../shell/ui/SvgChart';
import { ChallengeCard } from '../../../shell/ui/ChallengeCard';
import { evaluateLesson02Challenge } from '../math/challenges';

type LabTab = 'voldrag' | 'drawdown';

interface VolPreset {
  id: string;
  label: string;
  mu: number;
  sigmaLow: number;
  sigmaHigh: number;
  years: number;
}

const VOL_PRESETS: VolPreset[] = [
  {
    id: 'neg-compound',
    label: '经典反杀：+15% 均值 vs 60% 波动（负复利！）',
    mu: 0.15,
    sigmaLow: 0.15,
    sigmaHigh: 0.6,
    years: 10,
  },
  {
    id: 'equity-crypto',
    label: '稳健股指 vs 高波加密 (12% 均值)',
    mu: 0.12,
    sigmaLow: 0.15,
    sigmaHigh: 0.8,
    years: 8,
  },
  {
    id: 'high-mu-wild',
    label: '高预期狂飙 (30% 均值 vs 90% 波动)',
    mu: 0.3,
    sigmaLow: 0.25,
    sigmaHigh: 0.9,
    years: 10,
  },
];

const KELLY_BENCHMARKS = [
  { c: 0.25, label: '0.25x（1/4 凯利）' },
  { c: 0.5, label: '0.50x（半凯利）' },
  { c: 1.0, label: '1.00x（全凯利）' },
  { c: 1.5, label: '1.50x（过度超配）' },
] as const;

function formatMultiple(v: number): string {
  if (!Number.isFinite(v)) return '∞';
  if (v >= 1000) return `${(v / 1000).toFixed(1)}kx`;
  if (v >= 100) return `${v.toFixed(0)}x`;
  if (v >= 10) return `${v.toFixed(1)}x`;
  return `${v.toFixed(2)}x`;
}

function formatSignedPct(v: number, digits = 1): string {
  if (!Number.isFinite(v)) return '—';
  return `${v >= 0 ? '+' : ''}${(v * 100).toFixed(digits)}%`;
}

export function Sim02DrawdownVolDrag() {
  const [activeTab, setActiveTab] = useState<LabTab>('voldrag');

  // Lab A: Volatility Drag state
  const [mu, setMu] = useState(0.15);
  const [sigmaLow, setSigmaLow] = useState(0.15);
  const [sigmaHigh, setSigmaHigh] = useState(0.6);
  const [years, setYears] = useState(10);
  const [seed, setSeed] = useState(101);
  const [logScale, setLogScale] = useState(false);

  // Lab B: Drawdown asymmetry & underwater clock state
  const [drawdown, setDrawdown] = useState(0.5);
  const [sharpe, setSharpe] = useState(0.7);
  const [kellyC, setKellyC] = useState(1.0);

  // Lab A computations (100% driven by drawdown.ts)
  const volSim = useMemo(
    () =>
      simulateVolDragComparison({
        arithmeticMean: mu,
        sigmaLow,
        sigmaHigh,
        years,
        stepsPerYear: 52,
        numPaths: 100,
        seed,
      }),
    [mu, sigmaLow, sigmaHigh, years, seed],
  );

  const volLineChart = useMemo(() => {
    const lowPaths: ChartSeries[] = [];
    const highPaths: ChartSeries[] = [];
    const stride = 10; // 10 paired common-random-number sample paths per strategy
    for (let i = 0; i < volSim.lowVol.paths.length; i += stride) {
      lowPaths.push({
        id: `low-p-${i}`,
        color: 'var(--accent-positive)',
        values: volSim.lowVol.paths[i],
        strokeWidth: 1,
        opacity: 0.16,
      });
      highPaths.push({
        id: `high-p-${i}`,
        color: 'var(--accent-danger)',
        values: volSim.highVol.paths[i],
        strokeWidth: 1,
        opacity: 0.15,
      });
    }

    const medians: ChartSeries[] = [
      {
        id: 'low-median',
        label: '低波中位数',
        color: 'var(--accent-positive)',
        values: volSim.lowVol.medianCurve,
        strokeWidth: 2.8,
      },
      {
        id: 'high-median',
        label: '高波中位数',
        color: 'var(--accent-danger)',
        values: volSim.highVol.medianCurve,
        strokeWidth: 2.8,
      },
    ];

    const p90Peak = Math.max(
      1.6,
      ...volSim.lowVol.p90Curve,
      ...volSim.highVol.medianCurve,
      volSim.lowVol.medianTerminal * 1.35,
    );

    const guides: HorizontalGuide[] = [
      { y: 1.0, label: '本金保本线 (1.0x)', color: 'var(--chart-label)', dashed: true },
    ];

    return {
      series: [...lowPaths, ...highPaths, ...medians],
      guides,
      yMin: logScale ? undefined : 0,
      yMax: logScale ? undefined : Math.min(p90Peak * 1.12, Math.max(volSim.lowVol.medianTerminal * 2.2, 2.5)),
    };
  }, [volSim, logScale]);

  const volBarItems = useMemo(
    () => [
      {
        label: '共同算术均值 μ',
        subLabel: '两者表面完全相同',
        value: mu,
        color: 'var(--accent-primary)',
      },
      {
        label: `低波复利 g (${(sigmaLow * 100).toFixed(0)}%)`,
        subLabel: `拖累 -${(volSim.lowVol.theoreticalVolDrag * 100).toFixed(1)}%`,
        value: volSim.lowVol.theoreticalLogGrowth,
        color: volSim.lowVol.theoreticalLogGrowth >= 0 ? 'var(--accent-positive)' : 'var(--accent-danger)',
      },
      {
        label: `高波复利 g (${(sigmaHigh * 100).toFixed(0)}%)`,
        subLabel: `拖累 -${(volSim.highVol.theoreticalVolDrag * 100).toFixed(1)}%`,
        value: volSim.highVol.theoreticalLogGrowth,
        color: volSim.highVol.theoreticalLogGrowth >= 0 ? 'var(--accent-warning)' : 'var(--accent-danger)',
      },
      {
        label: '高波波动率税 −σ²/2',
        subLabel: '二次方隐形扣血',
        value: -volSim.highVol.theoreticalVolDrag,
        color: 'var(--accent-danger)',
      },
    ],
    [mu, sigmaLow, sigmaHigh, volSim],
  );

  // Lab B computations (100% driven by drawdown.ts)
  const recoveryReturn = requiredRecoveryReturn(drawdown);
  const shockDemo = useMemo(() => symmetricShockCycle(drawdown, 1, true), [drawdown]);
  const tauUnderwater = typicalDrawdownDuration(sharpe);
  const kellyMetrics = useMemo(
    () =>
      fractionalKellyDrawdownMetrics(kellyC, {
        lowerX: Math.max(0.05, 1 - drawdown),
        upperY: 2.0,
      }),
    [kellyC, drawdown],
  );

  const recoveryCurveValues = useMemo(() => {
    const arr: number[] = [];
    for (let pct = 0; pct <= 90; pct++) {
      arr.push(requiredRecoveryReturn(pct / 100));
    }
    return arr;
  }, []);

  const kellyBenchRows = useMemo(
    () =>
      KELLY_BENCHMARKS.map((row) => ({
        ...row,
        metrics: fractionalKellyDrawdownMetrics(row.c, { lowerX: 0.5, upperY: 2.0 }),
      })),
    [],
  );

  const ddIdx = Math.round(drawdown * 100);
  const highNegGrowth = volSim.highVol.theoreticalLogGrowth < 0;

  const challenge = useMemo(
    () =>
      evaluateLesson02Challenge({
        mu,
        sigmaLow,
        sigmaHigh,
        years,
        volSim,
      }),
    [mu, sigmaLow, sigmaHigh, years, volSim],
  );

  const resetChallenge = () => {
    setActiveTab('voldrag');
    setMu(0.15);
    setSigmaLow(0.15);
    setSigmaHigh(0.6);
    setYears(10);
  };

  return (
    <section className="sim-card" aria-label="回撤非对称性与波动率拖累实验室">
      <div className="sim-header">
        <div className="sim-title-group">
          <span className="sim-eyebrow">INTERACTIVE LAB 02 · DRAWDOWN &amp; VOLATILITY DRAG</span>
          <h3 className="sim-title">
            {activeTab === 'voldrag'
              ? '实验 A · 波动率复利损耗对比器（同算术均值，命运天差地别）'
              : '实验 B · 回撤修复悬崖、凯利腰斩概率与水下煎熬时钟'}
          </h3>
        </div>

        <div className="pill-group" role="tablist" aria-label="切换实验模式">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'voldrag'}
            className={`pill-btn ${activeTab === 'voldrag' ? 'active' : ''}`}
            onClick={() => setActiveTab('voldrag')}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
              <Activity size={14} />
              实验 A · 波动率拖累对比
            </span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'drawdown'}
            className={`pill-btn ${activeTab === 'drawdown' ? 'active' : ''}`}
            onClick={() => setActiveTab('drawdown')}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
              <TrendingDown size={14} />
              实验 B · 回撤悬崖与水下时长
            </span>
          </button>
        </div>
      </div>

      <div className="sim-body">
        {activeTab === 'voldrag' ? (
          <>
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
              默认就是 +15% 均值下“15% 低波 vs 60% 高波”的反转对决——试着拖动「高波动率 σ_high」滑块，看真实复利柱子何时跌穿零轴变成刺眼红色！
            </div>

            {/* Presets + action buttons */}
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '0.6rem',
              }}
            >
              <div className="pill-group" role="group" aria-label="波动率拖累预设场景">
                {VOL_PRESETS.map((p) => {
                  const active =
                    Math.abs(mu - p.mu) < 1e-6 &&
                    Math.abs(sigmaLow - p.sigmaLow) < 1e-6 &&
                    Math.abs(sigmaHigh - p.sigmaHigh) < 1e-6 &&
                    years === p.years;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      className={`pill-btn ${active ? 'active' : ''}`}
                      onClick={() => {
                        setMu(p.mu);
                        setSigmaLow(p.sigmaLow);
                        setSigmaHigh(p.sigmaHigh);
                        setYears(p.years);
                      }}
                    >
                      {p.label}
                    </button>
                  );
                })}
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
                <button
                  type="button"
                  className={`toggle-chip ${logScale ? 'positive-on' : ''}`}
                  onClick={() => setLogScale((v) => !v)}
                >
                  <SlidersHorizontal size={14} />
                  <span>{logScale ? '对数纵轴：开' : '对数纵轴：关'}</span>
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setSeed((s) => s + 1)}
                >
                  <RefreshCw size={14} />
                  <span>换一批随机路径 (#{seed})</span>
                </button>
              </div>
            </div>

            {/* Sliders */}
            <div className="sim-controls-grid">
              <SliderControl
                id="sim02-mu"
                label="共同算术年化收益 μ"
                value={mu}
                min={0.05}
                max={0.4}
                step={0.01}
                formatValue={(v) => `+${(v * 100).toFixed(0)}% / 年`}
                helpText="策略 A 与策略 B 的表面平均收益率严格一致"
                onChange={setMu}
              />
              <SliderControl
                id="sim02-sigmalow"
                label="策略 A · 低波动率 σ_low"
                value={sigmaLow}
                min={0.05}
                max={0.3}
                step={0.01}
                formatValue={(v) => `${(v * 100).toFixed(0)}%`}
                helpText={`对应夏普 ≈ ${(mu / sigmaLow).toFixed(2)} · 波动率税 -${(volSim.lowVol.theoreticalVolDrag * 100).toFixed(2)}%`}
                onChange={setSigmaLow}
              />
              <SliderControl
                id="sim02-sigmahigh"
                label="策略 B · 高波动率 σ_high"
                value={sigmaHigh}
                min={0.2}
                max={1.0}
                step={0.02}
                formatValue={(v) => `${(v * 100).toFixed(0)}%`}
                helpText={`对应夏普 ≈ ${(mu / sigmaHigh).toFixed(2)} · 波动率税 -${(volSim.highVol.theoreticalVolDrag * 100).toFixed(2)}%`}
                onChange={setSigmaHigh}
              />
              <SliderControl
                id="sim02-years"
                label="复利投资年限 T"
                value={years}
                min={1}
                max={15}
                step={1}
                formatValue={(v) => `${v} 年`}
                helpText="两条策略共用同一批周度随机冲击，公平对照"
                onChange={setYears}
              />
            </div>

            {/* Line chart: Equal-mean Low-Vol vs High-Vol equity paths */}
            <div className="chart-frame">
              <LineChartSvg
                series={volLineChart.series}
                horizontalGuides={volLineChart.guides}
                yMin={volLineChart.yMin}
                yMax={volLineChart.yMax}
                logScale={logScale}
                yFormat={formatMultiple}
                xLabels={(idx, total) => `${((idx / Math.max(total - 1, 1)) * years).toFixed(1)}年`}
                ariaLabel="同算术均值下低波动策略与高波动策略复利净值对比图"
              />
              <div className="chart-legend">
                <span className="legend-item">
                  <span className="legend-swatch" style={{ background: 'var(--accent-positive)' }} />
                  策略 A 低波动 σ={(sigmaLow * 100).toFixed(0)}% 中位净值（
                  {formatMultiple(volSim.lowVol.medianTerminal)}）
                </span>
                <span className="legend-item">
                  <span className="legend-swatch" style={{ background: 'var(--accent-danger)' }} />
                  策略 B 高波动 σ={(sigmaHigh * 100).toFixed(0)}% 中位净值（
                  {formatMultiple(volSim.highVol.medianTerminal)}）
                </span>
              </div>
            </div>

            {/* Bar chart: Arithmetic mu vs Geometric g = mu - sigma^2/2 */}
            <div className="chart-frame">
              <div
                style={{
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  color: 'var(--ink-secondary)',
                  marginBottom: '0.35rem',
                }}
              >
                解剖“波动率税”：表面算术均值 μ vs 真实几何复利增速 g = μ − σ² / 2
              </div>
              <BarChartSvg
                items={volBarItems}
                height={210}
                yFormat={(v) => `${(v * 100).toFixed(1)}%`}
                ariaLabel="算术平均收益与真实几何复利增速柱状对比图"
              />
            </div>

            {/* Live Metrics */}
            <div className="sim-metrics-grid">
              <MetricCard
                label="低波真实复利 g_low"
                value={`${formatSignedPct(volSim.lowVol.theoreticalLogGrowth, 2)}/年`}
                hint={`波动率税 -${(volSim.lowVol.theoreticalVolDrag * 100).toFixed(2)}%`}
                tone={volSim.lowVol.theoreticalLogGrowth > 0 ? 'positive' : 'danger'}
              />
              <MetricCard
                label="高波真实复利 g_high"
                value={`${formatSignedPct(volSim.highVol.theoreticalLogGrowth, 2)}/年`}
                hint={`波动率税 -${(volSim.highVol.theoreticalVolDrag * 100).toFixed(2)}%`}
                tone={highNegGrowth ? 'danger' : 'warning'}
              />
              <MetricCard
                label={`低波 ${years} 年中位终值`}
                value={formatMultiple(volSim.lowVol.medianTerminal)}
                hint={`亏损宇宙 ${(volSim.lowVol.losingPathRate * 100).toFixed(0)}% · 均最大回撤 -${(volSim.lowVol.avgMaxDrawdown * 100).toFixed(0)}%`}
                tone="positive"
              />
              <MetricCard
                label={`高波 ${years} 年中位终值`}
                value={formatMultiple(volSim.highVol.medianTerminal)}
                hint={`亏损宇宙 ${(volSim.highVol.losingPathRate * 100).toFixed(0)}% · 均最大回撤 -${(volSim.highVol.avgMaxDrawdown * 100).toFixed(0)}%`}
                tone={volSim.highVol.medianTerminal < 1 ? 'danger' : 'warning'}
              />
            </div>

            <div className="sim-insight">
              <strong>实时直觉解读：</strong>
              {highNegGrowth ? (
                <>
                  <strong>震撼反转——正平均收益竟然越复利越穷！</strong>
                  尽管策略 B 表面上的算术年化收益高达{' '}
                  <code>+{(mu * 100).toFixed(0)}%</code>，但{' '}
                  <code>{(sigmaHigh * 100).toFixed(0)}%</code> 的剧烈波动每年要缴纳{' '}
                  <code>-{(volSim.highVol.theoreticalVolDrag * 100).toFixed(1)}%</code>{' '}
                  的二次方“波动率税”，把真实复利速率直接打成负数（
                  <code>{formatSignedPct(volSim.highVol.theoreticalLogGrowth, 2)}/年</code>）！100
                  条随机路径里，高波策略有{' '}
                  <strong>{(volSim.highVol.losingPathRate * 100).toFixed(0)}%</strong> 在 {years}{' '}
                  年后依然亏钱，中位净值缩水到 <strong>{formatMultiple(volSim.highVol.medianTerminal)}</strong>
                  ；而平均收益一模一样的低波策略中位净值已经滚到{' '}
                  <strong>{formatMultiple(volSim.lowVol.medianTerminal)}</strong>！
                </>
              ) : (
                <>
                  策略 A 与策略 B 表面年化收益同为 <code>+{(mu * 100).toFixed(0)}%</code>
                  ，但高波动多扣掉了{' '}
                  <code>
                    {((volSim.highVol.theoreticalVolDrag - volSim.lowVol.theoreticalVolDrag) * 100).toFixed(2)}%
                  </code>{' '}
                  的年度复利税，经过 {years} 年复利滚雪球，低波中位终值（
                  <strong>{formatMultiple(volSim.lowVol.medianTerminal)}</strong>）已甩开高波（
                  <strong>{formatMultiple(volSim.highVol.medianTerminal)}</strong>
                  ），且高波平均最长水下期高达{' '}
                  <strong>{volSim.highVol.avgLongestUnderwaterYears.toFixed(1)} 年</strong>。试着把{' '}
                  <code>σ_high</code> 拉到 {Math.ceil(Math.sqrt(2 * mu) * 100)}% 以上，见证“正均值变负复利”的拐点！
                </>
              )}
              {volSim.highVol.meanTerminal > volSim.highVol.medianTerminal * 1.4 && (
                <>
                  {' '}
                  注意另一个统计障眼法：高波策略 100 条宇宙的<strong>算术平均终值</strong>看起来还有{' '}
                  <code>{formatMultiple(volSim.highVol.meanTerminal)}</code>
                  ，全靠极少数中彩票式暴涨的宇宙硬撑，但你只有一条命，大概率活在中位数（
                  <code>{formatMultiple(volSim.highVol.medianTerminal)}</code>）里。
                </>
              )}
            </div>
          </>
        ) : (
          <>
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
              先拖「回撤深度 D」感受回本涨幅如何陡成悬崖；再轮流点下方「1.00x 全凯利」与「0.50x 半凯利」，亲眼看腰斩概率从 50% 骤降到 12.5%！
            </div>

            {/* Lab B Controls */}
            <div className="sim-controls-grid">
              <SliderControl
                id="sim02-dd"
                label="假设账面遭遇的回撤深度 D"
                value={drawdown}
                min={0.05}
                max={0.9}
                step={0.05}
                formatValue={(v) => `-${(v * 100).toFixed(0)}%`}
                helpText={`跌去 ${(drawdown * 100).toFixed(0)}% 后，账户仅剩 ${((1 - drawdown) * 100).toFixed(0)}% 本金`}
                onChange={setDrawdown}
              />
              <SliderControl
                id="sim02-sharpe"
                label="策略真实年化夏普比率 S"
                value={sharpe}
                min={0.3}
                max={2.0}
                step={0.05}
                formatValue={(v) => `SR = ${v.toFixed(2)}`}
                helpText="参考：两百年跨资产趋势策略（CTA）扣费前综合夏普 ≈ 0.72"
                onChange={setSharpe}
              />
              <SliderControl
                id="sim02-kellyc"
                label="凯利仓位倍数 c（f = c × f*）"
                value={kellyC}
                min={0.25}
                max={1.5}
                step={0.05}
                formatValue={(v) => `${v.toFixed(2)}x 凯利`}
                helpText="c=1.0 为全凯利，c=0.5 为半凯利，c>1.0 为过度超配"
                onChange={setKellyC}
              />
            </div>

            {/* Quick Kelly multiplier pills */}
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
                <Clock size={14} />
                快速切换凯利倍数：
              </span>
              <div className="pill-group" role="group" aria-label="快速切换凯利倍数">
                {KELLY_BENCHMARKS.map((b) => (
                  <button
                    key={b.c}
                    type="button"
                    className={`pill-btn ${Math.abs(kellyC - b.c) < 0.01 ? 'active' : ''}`}
                    onClick={() => setKellyC(b.c)}
                  >
                    {b.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Lab B Metrics */}
            <div className="sim-metrics-grid">
              <MetricCard
                label="回本所需后续涨幅 D/(1−D)"
                value={`+${(recoveryReturn * 100).toFixed(1)}%`}
                hint={`先涨 +${(drawdown * 100).toFixed(0)}% 再跌 -${(drawdown * 100).toFixed(0)}% 仅剩 ${(shockDemo.perCycleRetention * 100).toFixed(1)}%`}
                tone={drawdown >= 0.5 ? 'danger' : drawdown >= 0.3 ? 'warning' : 'neutral'}
              />
              <MetricCard
                label="典型水下不创新高时长 (1/S²)"
                value={`${tauUnderwater.toFixed(2)} 年`}
                hint={`出现 ${(tauUnderwater * 2).toFixed(1)} 年不创新高属正常随机波动`}
                tone={tauUnderwater >= 2 ? 'warning' : 'positive'}
              />
              <MetricCard
                label="相对初始本金永续腰斩率"
                value={`${(kellyMetrics.halveProb * 100).toFixed(1)}%`}
                hint={`公式 0.5^(2/c−1)；跌破初始本金 -${(drawdown * 100).toFixed(0)}% 概率：${(kellyMetrics.customHitLowerProb * 100).toFixed(1)}%`}
                tone={
                  kellyMetrics.halveProb >= 0.4
                    ? 'danger'
                    : kellyMetrics.halveProb >= 0.15
                      ? 'warning'
                      : 'positive'
                }
              />
              <MetricCard
                label="翻倍先于腰斩概率"
                value={`${(kellyMetrics.doubleBeforeHalveProb * 100).toFixed(1)}%`}
                hint={`保留 ${(kellyMetrics.growthRetentionRatio * 100).toFixed(1)}% 复利增速 · 波动 ${(kellyMetrics.volatilityRatio * 100).toFixed(0)}%`}
                tone={
                  kellyMetrics.doubleBeforeHalveProb >= 0.85
                    ? 'positive'
                    : kellyMetrics.doubleBeforeHalveProb < 0.6
                      ? 'danger'
                      : 'warning'
                }
              />
            </div>

            {/* Recovery Cliff Chart */}
            <div className="chart-frame">
              <div
                style={{
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  color: 'var(--ink-secondary)',
                  marginBottom: '0.35rem',
                }}
              >
                回撤修复的悬崖曲线：随着亏损加深，爬回前高所需的涨幅呈双曲线爆炸
              </div>
              <LineChartSvg
                series={[
                  {
                    id: 'recovery-cliff',
                    label: '回本所需涨幅',
                    color: 'var(--accent-danger)',
                    values: recoveryCurveValues,
                    strokeWidth: 2.8,
                  },
                ]}
                height={240}
                yMin={0}
                yMax={9.2}
                yFormat={(v) => `+${(v * 100).toFixed(0)}%`}
                xLabels={(idx) => `-${idx}%`}
                horizontalGuides={[
                  { y: 1.0, label: '回本需翻倍 (+100%)', color: 'var(--accent-warning)', dashed: true },
                ]}
                verticalGuides={[
                  {
                    xIndex: ddIdx,
                    label:
                      drawdown <= 0.65
                        ? `当前 -${ddIdx}% → 需涨 +${(recoveryReturn * 100).toFixed(0)}%`
                        : '',
                    color: 'var(--accent-primary)',
                  },
                ]}
                ariaLabel="回撤深度与回本所需涨幅的非线性悬崖曲线图"
              >
                {drawdown > 0.65 && (
                  <text
                    x={692}
                    y={34}
                    textAnchor="end"
                    fontSize={10.5}
                    fontWeight={600}
                    fill="var(--accent-primary)"
                    fontFamily="var(--font-sans)"
                  >
                    {`当前 -${ddIdx}% → 需涨 +${(recoveryReturn * 100).toFixed(0)}%`}
                  </text>
                )}
              </LineChartSvg>
            </div>

            {/* Fractional Kelly benchmark table */}
            <div className="data-table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>凯利仓位倍数 c（理想连续波动，r = 0）</th>
                    <th className="num">增速保留 c(2−c)</th>
                    <th className="num">相对波动幅度 c</th>
                    <th className="num">相对本金腰斩率</th>
                    <th className="num">翻倍先于腰斩</th>
                  </tr>
                </thead>
                <tbody>
                  {kellyBenchRows.map((row) => {
                    const isNear = Math.abs(kellyC - row.c) < 0.06;
                    return (
                      <tr
                        key={row.c}
                        style={
                          isNear
                            ? {
                                background: 'var(--accent-primary-soft)',
                                fontWeight: 600,
                              }
                            : undefined
                        }
                      >
                        <td>{row.label}</td>
                        <td className="num">{(row.metrics.growthRetentionRatio * 100).toFixed(1)}%</td>
                        <td className="num">{(row.metrics.volatilityRatio * 100).toFixed(0)}%</td>
                        <td className="num">{(row.metrics.halveProb * 100).toFixed(2)}%</td>
                        <td className="num">{(row.metrics.doubleBeforeHalveProb * 100).toFixed(1)}%</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="sim-insight">
              <strong>实时直觉解读：</strong>
              账面回撤 <code>-{ddIdx}%</code> 意味着你得赚{' '}
              <strong>+{(recoveryReturn * 100).toFixed(1)}%</strong> 才能回到起点；如果经历一次对称过山车（先涨 +
              {ddIdx}% 再跌 -{ddIdx}%），本金也会凭空蒸发{' '}
              <strong>{(shockDemo.totalLossFraction * 100).toFixed(1)}%</strong>。而在{' '}
              <code>SR = {sharpe.toFixed(2)}</code> 下，策略天然会有约{' '}
              <strong>{tauUnderwater.toFixed(2)} 年</strong> 的典型水下煎熬期。
              {kellyC > 1.01
                ? ` 更要警惕当前 ${kellyC.toFixed(2)}x 超凯利仓位：复利增速已经跌回 ${(kellyMetrics.growthRetentionRatio * 100).toFixed(1)}%，相对初始本金的永续腰斩概率却飙升至 ${(kellyMetrics.halveProb * 100).toFixed(1)}%！`
                : Math.abs(kellyC - 1.0) <= 0.01
                  ? ` 当前全凯利（1.00x）虽然增速 100.0%，但你有高达 50.0% 的概率在半路跌破初始本金一半！点一下“0.50x（半凯利）”看看：只放弃 25% 增速，腰斩概率立刻骤降到 12.5%！`
                  : kellyC >= 0.85
                    ? ` 当前接近满凯利（${kellyC.toFixed(2)}x）：虽然保留了 ${(kellyMetrics.growthRetentionRatio * 100).toFixed(1)}% 的复利增速，但相对初始本金的永续腰斩概率依然高达 ${(kellyMetrics.halveProb * 100).toFixed(1)}%！点一下“0.50x（半凯利）”看看：只放弃 25% 增速，腰斩概率立刻骤降到 12.5%！`
                    : ` 当前 ${kellyC.toFixed(2)}x 保守分数凯利保留了 ${(kellyMetrics.growthRetentionRatio * 100).toFixed(1)}% 的长期复利增速，却把相对初始本金的永续腰斩概率压低至 ${(kellyMetrics.halveProb * 100).toFixed(1)}%，翻倍先于腰斩的胜算达到 ${(kellyMetrics.doubleBeforeHalveProb * 100).toFixed(1)}%！`}
            </div>
          </>
        )}

        <ChallengeCard
          courseSlug="quant-intuition"
          lessonId={challenge.lessonId}
          challengeId={challenge.challengeId}
          title="闯关任务：驯服“波动率税”，拯救负复利账户"
          goal="在「实验 A · 波动率拖累对比」中将高波策略波动率 σ_high 压低至 ≤ 35%，使真实几何复利恢复至 ≥ +5.0%/年、中位终值 ≥ 1.40x 且亏损宇宙占比 ≤ 25%。"
          isSolved={challenge.isSolved}
          checklist={challenge.checklist}
          progressLabel={challenge.progressLabel}
          hint={
            activeTab === 'drawdown'
              ? '当前位于实验 B，点「重置场景」或切回上方「实验 A · 波动率拖累对比」调节 σ_high 滑块即可闯关！'
              : '默认 σ_high = 60% 每年扣掉 18% 的“波动率税”，直接把 +15% 算术均值打成 -3%/年的负复利！试着把「策略 B · 高波动率 σ_high」滑块往左拉到 30% 以下。'
          }
          insightSummary="恭喜通关！波动率税 −σ²/2 按波动率的平方征收：60% 波动率每年扣 18% 复利税，而把波动率砍半到 30% 时税负骤降四倍至仅 4.5%，真实复利瞬间从 -3%/年跃升到 +10.5%/年，中位净值轻松翻倍以上！降波动不是胆小，而是保全复利机器。"
          onResetChallenge={resetChallenge}
        />
      </div>
    </section>
  );
}
