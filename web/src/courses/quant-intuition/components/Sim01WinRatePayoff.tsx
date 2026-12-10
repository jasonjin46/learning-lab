import { useMemo, useState } from 'react';
import { Dices, GitCompare, RefreshCw, SlidersHorizontal } from 'lucide-react';
import {
  compareSameEvStrategies,
  simulateExpectancyPaths,
  type ExpectancySimResult,
} from '../math/expectancy';
import { MetricCard } from '../../../shell/ui/MetricCard';
import { SliderControl } from '../../../shell/ui/SliderControl';
import { LineChartSvg, type ChartSeries, type HorizontalGuide } from '../../../shell/ui/SvgChart';
import { ChallengeCard } from '../../../shell/ui/ChallengeCard';
import { evaluateLesson01Challenge } from '../math/challenges';

type PresetId = 'pennies' | 'trend' | 'thorp' | 'custom';

interface PresetConfig {
  id: Exclude<PresetId, 'custom'>;
  label: string;
  winRate: number;
  payoffRatio: number;
  betFraction: number;
  numTrades: number;
}

const PRESETS: PresetConfig[] = [
  {
    id: 'pennies',
    label: '80% 高胜率“捡钢镚” (赔率 0.20)',
    winRate: 0.8,
    payoffRatio: 0.2,
    betFraction: 0.14,
    numTrades: 150,
  },
  {
    id: 'trend',
    label: '35% 低胜率趋势型 (赔率 2.50)',
    winRate: 0.35,
    payoffRatio: 2.5,
    betFraction: 0.08,
    numTrades: 150,
  },
  {
    id: 'thorp',
    label: '抛硬币微弱优势 (Thorp 53% 经典例)',
    winRate: 0.53,
    payoffRatio: 1.0,
    betFraction: 0.06,
    numTrades: 200,
  },
];

function formatMultiple(v: number): string {
  if (!Number.isFinite(v)) return '∞';
  if (v >= 1000) return `${(v / 1000).toFixed(1)}kx`;
  if (v >= 100) return `${v.toFixed(0)}x`;
  if (v >= 10) return `${v.toFixed(1)}x`;
  return `${v.toFixed(2)}x`;
}

function formatPct(v: number, digits = 1): string {
  if (!Number.isFinite(v)) return '—';
  return `${(v * 100).toFixed(digits)}%`;
}

function buildSingleStrategyInsight(
  sim: ExpectancySimResult,
  winRate: number,
  payoffRatio: number,
  betFraction: number,
  numTrades: number,
): string {
  const { arithmeticEv, breakEvenWinRate, kellyFraction, criticalFraction, logGrowth, kellyMultiple } =
    sim.theoretical;

  if (arithmeticEv <= 0) {
    const highWinWarn =
      winRate >= 0.65
        ? `哪怕你的胜率高达 ${formatPct(winRate, 0)}，听起来像“十拿九稳”，`
        : `在当前胜率 ${formatPct(winRate, 0)} 与盈亏比 ${payoffRatio.toFixed(2)}:1 下，`;
    return `${highWinWarn}单笔期望依然是负数（${arithmeticEv.toFixed(3)}R）。该赔率至少需要 ${formatPct(breakEvenWinRate, 1)} 的胜率才能保本——每一笔下单都在隐形缴税，跑完 ${numTrades} 笔后，100 个平行宇宙中有 ${sim.losingPathCount} 个处于亏损，中位净值只剩 ${formatMultiple(sim.medianTerminalEquity)}。试着把盈亏比往上拖，或切换“低胜率趋势型”对比看看！`;
  }

  if (betFraction > criticalFraction + 1e-6) {
    return `高能警报：正期望策略也被重仓玩爆了！你的策略其实有真优势（EV = +${arithmeticEv.toFixed(3)}R，理论满凯利 f* = ${formatPct(kellyFraction, 1)}），但单笔仓位 ${formatPct(betFraction, 0)} 已经越过了破产临界线 f_c（${formatPct(criticalFraction, 1)}），导致复利对数增速倒转为负（${(logGrowth * 100).toFixed(2)}%/笔）！100 条路径中 ${sim.losingPathCount} 条最终亏钱、${sim.ruinCount} 条触及深度破产（-80%）。把仓位滑块往左拉回 ${formatPct(kellyFraction, 1)} 以下，立刻见证起死回生。`;
  }

  if (Math.abs(betFraction - criticalFraction) <= 1e-6) {
    return `零增长临界警报：单笔仓位 ${formatPct(betFraction, 1)} 恰好踩在破产临界线 f_c（${formatPct(criticalFraction, 1)}）上！此时长期对数复利增速 g(f) ≈ 0（几乎原地踏步），却伴随剧烈净值震荡与极高破产风险（${sim.ruinCount}/100 条路径深度破产）。把仓位滑块往左拉回 ${formatPct(kellyFraction, 1)} 以下才能解锁真正复利。`;
  }

  if (betFraction > kellyFraction) {
    return `过度下注警告（${kellyMultiple.toFixed(2)}x 凯利）：你正处在“吃力不讨好”的超凯利区间（f* = ${formatPct(kellyFraction, 1)} < 当前仓位 ${formatPct(betFraction, 0)} < 破产线 ${formatPct(criticalFraction, 1)}）。和保守仓位相比，你承受了更惨烈的平均最大回撤（-${formatPct(sim.avgMaxDrawdown, 1)}）与 ${formatPct(sim.ruinRate, 0)} 破产率，换来的长期复利速度反而更慢！`;
  }

  const streakNote =
    sim.avgMaxLosingStreak >= 6
      ? `另外请注意心理煎熬：该策略平均会遭遇连续 ${sim.avgMaxLosingStreak.toFixed(1)} 笔连亏，绝大多数实盘交易者往往还没等到复利兑现就先心态崩溃离场。`
      : `该配置连亏体验较温和（平均最长连亏 ${sim.avgMaxLosingStreak.toFixed(1)} 笔），但依然有 ${sim.losingPathCount}/100 条宇宙在 ${numTrades} 笔后没赚到钱——有限样本下，正期望从不等于“必赢”。`;

  return `健康复利区间（${kellyMultiple.toFixed(2)}x 凯利）：单笔正期望 +${arithmeticEv.toFixed(3)}R 且仓位守在破产临界线（${formatPct(criticalFraction, 1)}）以内，中位资金成长至 ${formatMultiple(sim.medianTerminalEquity)}（P10–P90 区间 ${formatMultiple(sim.p10Curve[numTrades])} 至 ${formatMultiple(sim.p90Curve[numTrades])}）。${streakNote}`;
}

export function Sim01WinRatePayoff() {
  const [compareMode, setCompareMode] = useState(false);
  const [logScale, setLogScale] = useState(false);
  const [seed, setSeed] = useState(42);

  // Single-strategy mode state (defaults to the iconic 80% win-rate losing trap)
  const [preset, setPreset] = useState<PresetId>('pennies');
  const [winRate, setWinRate] = useState(0.8);
  const [payoffRatio, setPayoffRatio] = useState(0.2);
  const [betFraction, setBetFraction] = useState(0.14);
  const [numTrades, setNumTrades] = useState(150);

  // Same-EV comparison mode state
  const [targetEv, setTargetEv] = useState(0.2);
  const [highWinRate, setHighWinRate] = useState(0.75);
  const [lowWinRate, setLowWinRate] = useState(0.3);
  const [cmpBetFraction, setCmpBetFraction] = useState(0.08);
  const [cmpTrades, setCmpTrades] = useState(150);

  const applyPreset = (cfg: PresetConfig) => {
    setPreset(cfg.id);
    setWinRate(cfg.winRate);
    setPayoffRatio(cfg.payoffRatio);
    setBetFraction(cfg.betFraction);
    setNumTrades(cfg.numTrades);
  };

  const singleSim = useMemo(
    () =>
      simulateExpectancyPaths({
        winRate,
        payoffRatio,
        betFraction,
        numTrades,
        numPaths: 100,
        seed,
      }),
    [winRate, payoffRatio, betFraction, numTrades, seed],
  );

  const comparison = useMemo(
    () =>
      compareSameEvStrategies({
        targetEv,
        highWinRate,
        lowWinRate,
        betFraction: cmpBetFraction,
        numTrades: cmpTrades,
        numPaths: 100,
        seed,
      }),
    [targetEv, highWinRate, lowWinRate, cmpBetFraction, cmpTrades, seed],
  );

  // Build chart series for Single Mode
  const singleChart = useMemo(() => {
    const samplePaths: ChartSeries[] = [];
    const stride = 4; // 25 translucent individual Monte Carlo paths out of 100
    for (let i = 0; i < singleSim.paths.length; i += stride) {
      samplePaths.push({
        id: `mc-${i}`,
        color: 'var(--ink-faint)',
        values: singleSim.paths[i],
        strokeWidth: 1,
        opacity: 0.22,
      });
    }

    const summarySeries: ChartSeries[] = [
      {
        id: 'p90',
        label: 'P90 幸运前 10%',
        color: 'var(--accent-positive)',
        values: singleSim.p90Curve,
        strokeWidth: 2.3,
        dashed: true,
      },
      {
        id: 'median',
        label: '中位数路径（正中间）',
        color: 'var(--accent-primary)',
        values: singleSim.medianCurve,
        strokeWidth: 2.8,
      },
      {
        id: 'p10',
        label: 'P10 倒霉后 10%',
        color: 'var(--accent-danger)',
        values: singleSim.p10Curve,
        strokeWidth: 2.3,
        dashed: true,
      },
    ];

    const p90Peak = Math.max(1.25, ...singleSim.p90Curve);
    const yMaxLinear = Math.max(1.6, p90Peak * 1.15);

    const guides: HorizontalGuide[] = [
      { y: 1.0, label: '本金保本线 (1.0x)', color: 'var(--chart-label)', dashed: true },
    ];
    if (logScale || yMaxLinear <= 4.5) {
      guides.push({ y: 0.2, label: '破产警戒线 (0.2x)', color: 'var(--accent-danger)', dashed: true });
    }

    return {
      series: [...samplePaths, ...summarySeries],
      guides,
      yMin: logScale ? undefined : 0,
      yMax: logScale ? undefined : yMaxLinear,
    };
  }, [singleSim, logScale]);

  // Build chart series for Same-EV Comparison Mode
  const compareChart = useMemo(() => {
    const high = comparison.highWinRateStrategy.simulation;
    const low = comparison.lowWinRateStrategy.simulation;

    const series: ChartSeries[] = [
      {
        id: 'high-p90',
        color: 'var(--accent-positive)',
        values: high.p90Curve,
        strokeWidth: 1.4,
        opacity: 0.45,
        dashed: true,
      },
      {
        id: 'high-p10',
        color: 'var(--accent-positive)',
        values: high.p10Curve,
        strokeWidth: 1.4,
        opacity: 0.45,
        dashed: true,
      },
      {
        id: 'low-p90',
        color: 'var(--accent-primary)',
        values: low.p90Curve,
        strokeWidth: 1.4,
        opacity: 0.45,
        dashed: true,
      },
      {
        id: 'low-p10',
        color: 'var(--accent-primary)',
        values: low.p10Curve,
        strokeWidth: 1.4,
        opacity: 0.45,
        dashed: true,
      },
      {
        id: 'high-median',
        label: '高胜率中位',
        color: 'var(--accent-positive)',
        values: high.medianCurve,
        strokeWidth: 2.8,
      },
      {
        id: 'low-median',
        label: '低胜率中位',
        color: 'var(--accent-primary)',
        values: low.medianCurve,
        strokeWidth: 2.8,
      },
    ];

    const peak = Math.max(1.5, ...high.p90Curve, ...low.p90Curve);
    return {
      series,
      guides: [{ y: 1.0, label: '本金保本线 (1.0x)', color: 'var(--chart-label)', dashed: true }],
      yMin: logScale ? undefined : 0,
      yMax: logScale ? undefined : peak * 1.1,
    };
  }, [comparison, logScale]);

  const { theoretical } = singleSim;
  const evPositive = theoretical.arithmeticEv > 0;
  const overCritical = evPositive && betFraction >= theoretical.criticalFraction;
  const overKelly = evPositive && !overCritical && betFraction > theoretical.kellyFraction;

  const challenge = useMemo(
    () =>
      evaluateLesson01Challenge({
        winRate,
        payoffRatio,
        betFraction,
        numTrades,
        sim: singleSim,
      }),
    [winRate, payoffRatio, betFraction, numTrades, singleSim],
  );

  const resetChallenge = () => {
    setCompareMode(false);
    applyPreset(PRESETS[0]);
  };

  return (
    <section className="sim-card" aria-label="胜率与盈亏比蒙特卡洛模拟器">
      <div className="sim-header">
        <div className="sim-title-group">
          <span className="sim-eyebrow">INTERACTIVE LAB 01 · MONTE CARLO 100-PATH</span>
          <h3 className="sim-title">
            {compareMode
              ? '同期望值双策略对照：高胜率 vs 低胜率'
              : '胜率 × 盈亏比 × 下注仓位 · 100 条平行宇宙模拟器'}
          </h3>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'center' }}>
          <button
            type="button"
            className={`toggle-chip ${compareMode ? 'on' : ''}`}
            onClick={() => setCompareMode((v) => !v)}
          >
            <GitCompare size={14} />
            <span>{compareMode ? '退出双策略对比' : '同期望值双策略对比模式'}</span>
          </button>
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
            <span>重掷 100 个宇宙 (#{seed})</span>
          </button>
        </div>
      </div>

      <div className="sim-body">
        {!compareMode ? (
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
              先看默认「80% 高胜率“捡钢镚”」怎么稳步亏光；再点「抛硬币微弱优势 (Thorp 53% 经典例)」，把「单笔下注仓位 f」从 6% 拖到 15%，亲眼看正期望策略被重仓拖向破产！
            </div>

            {/* Preset pills */}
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
                <Dices size={14} />
                典型剧本：
              </span>
              <div className="pill-group" role="group" aria-label="预设策略场景">
                {PRESETS.map((cfg) => (
                  <button
                    key={cfg.id}
                    type="button"
                    className={`pill-btn ${preset === cfg.id ? 'active' : ''}`}
                    onClick={() => applyPreset(cfg)}
                  >
                    {cfg.label}
                  </button>
                ))}
                <button
                  type="button"
                  className={`pill-btn ${preset === 'custom' ? 'active' : ''}`}
                  onClick={() => setPreset('custom')}
                >
                  自定义
                </button>
              </div>
            </div>

            {/* Sliders */}
            <div className="sim-controls-grid">
              <SliderControl
                id="sim01-winrate"
                label="胜率 p（做对的概率）"
                value={winRate}
                min={0.15}
                max={0.9}
                step={0.01}
                formatValue={(v) => `${(v * 100).toFixed(0)}%`}
                helpText={`当前赔率保本胜率：${formatPct(theoretical.breakEvenWinRate, 1)}`}
                onChange={(v) => {
                  setWinRate(v);
                  setPreset('custom');
                }}
              />
              <SliderControl
                id="sim01-payoff"
                label="盈亏比 b（赢时赚几倍风险）"
                value={payoffRatio}
                min={0.2}
                max={4.5}
                step={0.05}
                formatValue={(v) => `${v.toFixed(2)} : 1`}
                helpText="假设亏一笔亏 1R，赢一笔赚 bR"
                onChange={(v) => {
                  setPayoffRatio(v);
                  setPreset('custom');
                }}
              />
              <SliderControl
                id="sim01-betfraction"
                label="单笔下注仓位 f（风险占总资金）"
                value={betFraction}
                min={0.01}
                max={0.45}
                step={0.01}
                formatValue={(v) => `${(v * 100).toFixed(0)}%`}
                helpText={
                  evPositive
                    ? `满凯利 f* = ${formatPct(theoretical.kellyFraction, 1)} · 破产临界 f_c = ${formatPct(theoretical.criticalFraction, 1)}`
                    : '负期望策略：最优仓位为 0%（不下注）'
                }
                onChange={(v) => {
                  setBetFraction(v);
                  setPreset('custom');
                }}
              />
              <SliderControl
                id="sim01-trades"
                label="连续交易笔数 N"
                value={numTrades}
                min={50}
                max={300}
                step={10}
                formatValue={(v) => `${v} 笔`}
                helpText="同参数平行模拟 100 条独立随机净值路径"
                onChange={(v) => {
                  setNumTrades(v);
                  setPreset('custom');
                }}
              />
            </div>

            {/* Equity Fan Chart */}
            <div className="chart-frame">
              <LineChartSvg
                series={singleChart.series}
                horizontalGuides={singleChart.guides}
                yMin={singleChart.yMin}
                yMax={singleChart.yMax}
                logScale={logScale}
                yFormat={formatMultiple}
                xLabels={(idx) => `第${idx}笔`}
                ariaLabel="100 条蒙特卡洛资金净值曲线扇形图"
              />
              <div className="chart-legend">
                <span className="legend-item">
                  <span className="legend-swatch" style={{ background: 'var(--ink-faint)', opacity: 0.6 }} />
                  随机宇宙抽样路径（共模拟 100 条）
                </span>
                <span className="legend-item">
                  <span className="legend-swatch" style={{ background: 'var(--accent-positive)' }} />
                  幸运前 10%（P90：{formatMultiple(singleSim.p90Curve[numTrades])}）
                </span>
                <span className="legend-item">
                  <span className="legend-swatch" style={{ background: 'var(--accent-primary)' }} />
                  正中间结局（中位数：{formatMultiple(singleSim.medianTerminalEquity)}）
                </span>
                <span className="legend-item">
                  <span className="legend-swatch" style={{ background: 'var(--accent-danger)' }} />
                  倒霉后 10%（P10：{formatMultiple(singleSim.p10Curve[numTrades])}）
                </span>
              </div>
            </div>

            {/* Live Metrics */}
            <div className="sim-metrics-grid">
              <MetricCard
                label="单笔平均盈亏期望 (EV)"
                value={`${theoretical.arithmeticEv >= 0 ? '+' : ''}${theoretical.arithmeticEv.toFixed(3)} R`}
                hint={`保本胜率 ${formatPct(theoretical.breakEvenWinRate, 1)}`}
                tone={evPositive ? 'positive' : 'danger'}
              />
              <MetricCard
                label="最优满凯利 f* / 破产线 f_c"
                value={
                  evPositive
                    ? `${formatPct(theoretical.kellyFraction, 1)} / ${formatPct(theoretical.criticalFraction, 1)}`
                    : '0% / 禁入'
                }
                hint={
                  evPositive
                    ? `当前仓位为 ${theoretical.kellyMultiple.toFixed(2)}x 凯利`
                    : '负期望任何仓位都必亏'
                }
                tone={!evPositive || overCritical ? 'danger' : overKelly ? 'warning' : 'positive'}
              />
              <MetricCard
                label="100 个宇宙中位结局"
                value={formatMultiple(singleSim.medianTerminalEquity)}
                hint={`算术平均 ${formatMultiple(singleSim.meanTerminalEquity)}（易被极少数暴富拉高）`}
                tone={
                  singleSim.medianTerminalEquity >= 1.15
                    ? 'positive'
                    : singleSim.medianTerminalEquity < 0.95
                      ? 'danger'
                      : 'warning'
                }
              />
              <MetricCard
                label="亏钱宇宙占比 (<1.0x)"
                value={formatPct(singleSim.losingPathRate, 0)}
                hint={`${singleSim.losingPathCount} / 100 条跑完仍亏本`}
                tone={
                  singleSim.losingPathRate <= 0.15
                    ? 'positive'
                    : singleSim.losingPathRate >= 0.45
                      ? 'danger'
                      : 'warning'
                }
              />
              <MetricCard
                label="平均最大回撤（从高点跌多惨）"
                value={`-${formatPct(singleSim.avgMaxDrawdown, 1)}`}
                hint={`平均最长连亏 ${singleSim.avgMaxLosingStreak.toFixed(1)} 笔`}
                tone={
                  singleSim.avgMaxDrawdown < 0.25
                    ? 'positive'
                    : singleSim.avgMaxDrawdown > 0.5
                      ? 'danger'
                      : 'warning'
                }
              />
              <MetricCard
                label="破产触达率 (跌破 0.2x)"
                value={formatPct(singleSim.ruinRate, 0)}
                hint={`每笔复利增速 g = ${(theoretical.logGrowth * 100).toFixed(2)}%`}
                tone={singleSim.ruinRate === 0 ? 'positive' : singleSim.ruinRate >= 0.2 ? 'danger' : 'warning'}
              />
            </div>

            {/* Dynamic Insight */}
            <div className="sim-insight">
              <strong>实时直觉解读：</strong>
              {buildSingleStrategyInsight(singleSim, winRate, payoffRatio, betFraction, numTrades)}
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
              试着把「共同单笔仓位 f」从 8% 拖到 15%，观察为什么单笔期望一模一样，低胜率策略（蓝线）的连亏与回撤却率先崩盘！
            </div>

            {/* Same-EV Dual Strategy Comparison Controls */}
            <div className="sim-controls-grid">
              <SliderControl
                id="sim01-cmp-ev"
                label="共同单笔期望 EV（两条线完全相同）"
                value={targetEv}
                min={0.05}
                max={0.5}
                step={0.05}
                formatValue={(v) => `+${v.toFixed(2)} R`}
                helpText="自动反算各自赔率，锁定算术期望严格一致"
                onChange={setTargetEv}
              />
              <SliderControl
                id="sim01-cmp-highp"
                label="策略 A · 高胜率"
                value={highWinRate}
                min={0.6}
                max={0.85}
                step={0.05}
                formatValue={(v) => `${(v * 100).toFixed(0)}%`}
                helpText={`自动校准赔率：${comparison.highWinRateStrategy.payoffRatio.toFixed(2)} : 1`}
                onChange={setHighWinRate}
              />
              <SliderControl
                id="sim01-cmp-lowp"
                label="策略 B · 低胜率（趋势型）"
                value={lowWinRate}
                min={0.2}
                max={0.45}
                step={0.05}
                formatValue={(v) => `${(v * 100).toFixed(0)}%`}
                helpText={`自动校准赔率：${comparison.lowWinRateStrategy.payoffRatio.toFixed(2)} : 1`}
                onChange={setLowWinRate}
              />
              <SliderControl
                id="sim01-cmp-f"
                label="共同单笔仓位 f"
                value={cmpBetFraction}
                min={0.02}
                max={0.25}
                step={0.01}
                formatValue={(v) => `${(v * 100).toFixed(0)}%`}
                helpText="观察同一仓位下两条策略为何表现天差地别"
                onChange={setCmpBetFraction}
              />
              <SliderControl
                id="sim01-cmp-n"
                label="交易笔数 N"
                value={cmpTrades}
                min={50}
                max={300}
                step={10}
                formatValue={(v) => `${v} 笔`}
                onChange={setCmpTrades}
              />
            </div>

            <div className="chart-frame">
              <LineChartSvg
                series={compareChart.series}
                horizontalGuides={compareChart.guides}
                yMin={compareChart.yMin}
                yMax={compareChart.yMax}
                logScale={logScale}
                yFormat={formatMultiple}
                xLabels={(idx) => `第${idx}笔`}
                ariaLabel="同期望值高胜率与低胜率策略中位数与分位带对比图"
              />
              <div className="chart-legend">
                <span className="legend-item">
                  <span className="legend-swatch" style={{ background: 'var(--accent-positive)' }} />
                  策略 A 高胜率（{formatPct(highWinRate, 0)} 胜率 /{' '}
                  {comparison.highWinRateStrategy.payoffRatio.toFixed(2)}:1）实线=中位数，虚线=P10–P90
                </span>
                <span className="legend-item">
                  <span className="legend-swatch" style={{ background: 'var(--accent-primary)' }} />
                  策略 B 低胜率（{formatPct(lowWinRate, 0)} 胜率 /{' '}
                  {comparison.lowWinRateStrategy.payoffRatio.toFixed(2)}:1）实线=中位数，虚线=P10–P90
                </span>
              </div>
            </div>

            <div className="data-table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>核心对比维度（相同 EV = +{targetEv.toFixed(2)}R）</th>
                    <th className="num">策略 A · 高胜率</th>
                    <th className="num">策略 B · 低胜率</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>胜率 / 自动校准盈亏比</td>
                    <td className="num">
                      {formatPct(highWinRate, 0)} / {comparison.highWinRateStrategy.payoffRatio.toFixed(2)}:1
                    </td>
                    <td className="num">
                      {formatPct(lowWinRate, 0)} / {comparison.lowWinRateStrategy.payoffRatio.toFixed(2)}:1
                    </td>
                  </tr>
                  <tr>
                    <td>理论满凯利仓位 f*（破产线 f_c）</td>
                    <td className="num">
                      {formatPct(comparison.highWinRateStrategy.simulation.theoretical.kellyFraction, 1)}（
                      {formatPct(comparison.highWinRateStrategy.simulation.theoretical.criticalFraction, 1)}）
                    </td>
                    <td className="num">
                      {formatPct(comparison.lowWinRateStrategy.simulation.theoretical.kellyFraction, 1)}（
                      {formatPct(comparison.lowWinRateStrategy.simulation.theoretical.criticalFraction, 1)}）
                    </td>
                  </tr>
                  <tr>
                    <td>当前 {formatPct(cmpBetFraction, 0)} 仓位对应凯利倍数</td>
                    <td className="num">
                      {comparison.highWinRateStrategy.simulation.theoretical.kellyMultiple.toFixed(2)}x
                    </td>
                    <td className="num">
                      {comparison.lowWinRateStrategy.simulation.theoretical.kellyMultiple.toFixed(2)}x
                    </td>
                  </tr>
                  <tr>
                    <td>100 条宇宙中位最终资产</td>
                    <td className="num">
                      {formatMultiple(comparison.highWinRateStrategy.simulation.medianTerminalEquity)}
                    </td>
                    <td className="num">
                      {formatMultiple(comparison.lowWinRateStrategy.simulation.medianTerminalEquity)}
                    </td>
                  </tr>
                  <tr>
                    <td>亏损路径占比 / 破产触达率</td>
                    <td className="num">
                      {formatPct(comparison.highWinRateStrategy.simulation.losingPathRate, 0)} /{' '}
                      {formatPct(comparison.highWinRateStrategy.simulation.ruinRate, 0)}
                    </td>
                    <td className="num">
                      {formatPct(comparison.lowWinRateStrategy.simulation.losingPathRate, 0)} /{' '}
                      {formatPct(comparison.lowWinRateStrategy.simulation.ruinRate, 0)}
                    </td>
                  </tr>
                  <tr>
                    <td>平均最大回撤 / 平均最长连亏</td>
                    <td className="num">
                      -{formatPct(comparison.highWinRateStrategy.simulation.avgMaxDrawdown, 1)} /{' '}
                      {comparison.highWinRateStrategy.simulation.avgMaxLosingStreak.toFixed(1)} 笔
                    </td>
                    <td className="num">
                      -{formatPct(comparison.lowWinRateStrategy.simulation.avgMaxDrawdown, 1)} /{' '}
                      {comparison.lowWinRateStrategy.simulation.avgMaxLosingStreak.toFixed(1)} 笔
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="sim-insight">
              <strong>反直觉发现：</strong>
              明明两条策略的每笔算术期望完全一样（+{targetEv.toFixed(2)}R），但看“理论满凯利 f*”这一行——因为{' '}
              <code>f* = EV / b</code>，<strong>赔率越高（低胜率型），同样仓位下的单笔盈亏起伏（方差）反而更大、能承受的凯利仓位上限 f* 更小</strong>！在当前共同仓位{' '}
              {formatPct(cmpBetFraction, 0)} 下，策略 A 处于{' '}
              {comparison.highWinRateStrategy.simulation.theoretical.kellyMultiple.toFixed(2)}x 凯利（平均最长连亏{' '}
              {comparison.highWinRateStrategy.simulation.avgMaxLosingStreak.toFixed(1)} 笔），而策略 B 已处于{' '}
              {comparison.lowWinRateStrategy.simulation.theoretical.kellyMultiple.toFixed(2)}x 凯利（平均最长连亏{' '}
              {comparison.lowWinRateStrategy.simulation.avgMaxLosingStreak.toFixed(1)} 笔，平均最大回撤 -
              {formatPct(comparison.lowWinRateStrategy.simulation.avgMaxDrawdown, 1)}）。所以“低胜率大赔率”绝不能无脑照搬高胜率策略的仓位！
            </div>
          </>
        )}
        <ChallengeCard
          courseSlug="quant-intuition"
          lessonId={challenge.lessonId}
          challengeId={challenge.challengeId}
          title="闯关任务：逃离 80% 高胜率陷阱并跑出安全复利"
          goal="调高盈亏比（或切换「低胜率趋势型 / Thorp 53%」预设）使单笔期望 EV ≥ +0.05R，同时将单笔仓位 f 控制在满凯利 f* 以内，达成 100 宇宙中位终值 ≥ 1.25x 且破产率为 0%。"
          isSolved={challenge.isSolved}
          checklist={challenge.checklist}
          progressLabel={challenge.progressLabel}
          hint={
            compareMode
              ? '当前处于双策略对比模式，点「重置场景」或退出对比模式回到单策略沙盒即可调节闯关参数。'
              : theoretical.arithmeticEv < 0.05
                ? '当前 80% 胜率但赔率只有 0.20:1，单笔期望为负！试着把盈亏比拉到 0.40 以上，或点击「35% 低胜率趋势型 / Thorp 53%」预设。'
                : '期望已经转正！注意即使正期望策略若仓位逼近满凯利 f* 仍可能触发破产路径，把仓位 f 往左调回半凯利（例如 4%–6%）看看。'
          }
          insightSummary="恭喜通关！你亲手验证了复利交易的两道硬门槛：第一道是「数学期望 EV > 0」（胜率 × 盈亏比必须战胜赔率保本线）；第二道是「仓位守在凯利峰值左侧」（哪怕趋势策略有 +0.225R 正期望，8% 重仓仍有 9% 概率在连亏中触及 -80% 破产线，退回 4% 仓位立刻实现 0 破产稳健增长）。"
          onResetChallenge={resetChallenge}
        />
      </div>
    </section>
  );
}
