import { useMemo, useState } from 'react';
import { Flame, RotateCcw } from 'lucide-react';
import { priceBsmOption } from '../math/blackScholes';
import {
  createL05DefaultChallengeInput,
  evaluateL05Challenge,
  type L05ChallengeInput,
  OPTIONS_CHALLENGES,
} from '../math/challenges';
import { ChallengeCard } from '../../../shell/ui/ChallengeCard';
import { MetricCard } from '../../../shell/ui/MetricCard';
import { SliderControl } from '../../../shell/ui/SliderControl';
import {
  type ChartSeries,
  type HorizontalGuide,
  LineChartSvg,
  type VerticalGuide,
} from '../../../shell/ui/SvgChart';

const CHALLENGE_META = OPTIONS_CHALLENGES[4];

export function Sim05DeltaGamma() {
  const [input, setInput] = useState<L05ChallengeInput>(() => createL05DefaultChallengeInput());

  const days = Math.max(0.2, Number((input.timeYears * 365).toFixed(1)));
  const current = useMemo(() => priceBsmOption(input.type, input), [input]);
  const ref30d = useMemo(
    () => priceBsmOption(input.type, { ...input, timeYears: 30 / 365 }),
    [input],
  );
  const evaluation = useMemo(() => evaluateL05Challenge(input), [input]);

  // Linked Delta S-curve & Gamma bell-curve across spot
  const linkedCurves = useMemo(() => {
    const kMin = Math.max(40, input.strike * 0.72);
    const kMax = input.strike * 1.28;
    const pts = 65;
    const spots: number[] = [];
    const deltaNow: number[] = [];
    const delta30d: number[] = [];
    const gammaNow: number[] = [];
    const gamma30d: number[] = [];

    for (let i = 0; i < pts; i += 1) {
      const s = kMin + ((kMax - kMin) * i) / (pts - 1);
      spots.push(s);
      const rNow = priceBsmOption(input.type, { ...input, spot: s });
      const r30 = priceBsmOption(input.type, { ...input, spot: s, timeYears: 30 / 365 });
      deltaNow.push(rNow.delta);
      delta30d.push(r30.delta);
      gammaNow.push(rNow.gamma);
      gamma30d.push(r30.gamma);
    }

    let spotIdx = 0;
    let strikeIdx = 0;
    let bestSDiff = Infinity;
    let bestKDiff = Infinity;
    spots.forEach((s, idx) => {
      if (Math.abs(s - input.spot) < bestSDiff) {
        bestSDiff = Math.abs(s - input.spot);
        spotIdx = idx;
      }
      if (Math.abs(s - input.strike) < bestKDiff) {
        bestKDiff = Math.abs(s - input.strike);
        strikeIdx = idx;
      }
    });

    const vGuides: VerticalGuide[] = [
      { xIndex: strikeIdx, label: `K=$${input.strike.toFixed(0)}`, color: 'var(--accent-warning)' },
      { xIndex: spotIdx, label: `S=$${input.spot.toFixed(0)}`, color: 'var(--accent-positive)' },
    ];

    const deltaSeries: ChartSeries[] = [
      {
        id: 'delta-30d',
        label: '30 天基准 Delta',
        color: 'var(--ink-faint)',
        values: delta30d,
        strokeWidth: 1.8,
        dashed: true,
      },
      {
        id: 'delta-now',
        label: `当前 (${days.toFixed(1)} 天) Delta`,
        color: 'var(--accent-primary)',
        values: deltaNow,
        strokeWidth: 2.8,
      },
    ];

    const gammaSeries: ChartSeries[] = [
      {
        id: 'gamma-30d',
        label: '30 天基准 Gamma',
        color: 'var(--ink-faint)',
        values: gamma30d,
        strokeWidth: 1.8,
        dashed: true,
      },
      {
        id: 'gamma-now',
        label: `当前 (${days.toFixed(1)} 天) Gamma`,
        color: 'var(--accent-danger)',
        values: gammaNow,
        strokeWidth: 2.8,
      },
    ];

    return { spots, vGuides, deltaSeries, gammaSeries };
  }, [input, days]);

  // 1-day spot shock comparison (+3%, -3%, +5%)
  const shockRows = useMemo(() => {
    const shocks = [-0.05, -0.03, 0.03, 0.05];
    return shocks.map((pct) => {
      const nextSpot = input.spot * (1 + pct);
      const nowAfter = priceBsmOption(input.type, { ...input, spot: nextSpot }).price;
      const d30After = priceBsmOption(input.type, {
        ...input,
        spot: nextSpot,
        timeYears: 30 / 365,
      }).price;
      const nowPnl = nowAfter - current.price;
      const d30Pnl = d30After - ref30d.price;
      const nowRetPct = current.price > 0.01 ? (nowPnl / current.price) * 100 : 0;
      const d30RetPct = ref30d.price > 0.01 ? (d30Pnl / ref30d.price) * 100 : 0;
      return {
        pct,
        nextSpot,
        nowPnl,
        nowRetPct,
        d30Pnl,
        d30RetPct,
      };
    });
  }, [input, current.price, ref30d.price]);

  const handleReset = () => {
    setInput(createL05DefaultChallengeInput());
  };

  const deltaGuides: HorizontalGuide[] = [
    {
      y: input.type === 'call' ? 0.5 : -0.5,
      label: input.type === 'call' ? '平值 Δ ≈ +0.5' : '平值 Δ ≈ -0.5',
      color: 'var(--chart-axis)',
      dashed: true,
    },
  ];
  const gammaGuides: HorizontalGuide[] = [
    { y: 0.08, label: '末日爆炸阈值 0.08', color: 'var(--accent-danger)', dashed: true },
  ];

  return (
    <section className="sim-card" aria-label="Delta 与 Gamma 联动及末日轮奇点模拟器">
      <div className="sim-header">
        <div className="sim-title-group">
          <span className="sim-eyebrow">INTERACTIVE LAB 05 · DELTA S-CURVE &amp; GAMMA SPIKE</span>
          <h3 className="sim-title">速度 (Delta) 与加速度 (Gamma)：末日轮为何一夜十倍或归零？</h3>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', alignItems: 'center' }}>
          {[30, 7, 2, 1].map((d) => (
            <button
              key={d}
              type="button"
              className={`btn btn-sm ${Math.abs(days - d) < 0.25 ? 'btn-accent' : 'btn-secondary'}`}
              onClick={() => setInput((prev) => ({ ...prev, timeYears: d / 365 }))}
            >
              {d <= 2 && <Flame size={13} />}
              <span>{d} 天期</span>
            </button>
          ))}
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={handleReset}
            title="重置为 30 天虚值初始状态"
          >
            <RotateCcw size={14} />
            <span>重置</span>
          </button>
        </div>
      </div>

      <div className="sim-body">
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'center' }}>
          <div className="pill-group" role="group" aria-label="期权类型">
            <button
              type="button"
              className={`pill-btn ${input.type === 'call' ? 'active' : ''}`}
              onClick={() => setInput((prev) => ({ ...prev, type: 'call' }))}
            >
              看涨 Call
            </button>
            <button
              type="button"
              className={`pill-btn ${input.type === 'put' ? 'active' : ''}`}
              onClick={() => setInput((prev) => ({ ...prev, type: 'put' }))}
            >
              看跌 Put
            </button>
          </div>
          <span style={{ fontSize: '0.82rem', color: 'var(--ink-secondary)' }}>
            口诀：<strong>Delta 是股价涨 $1 时你赚多少，Gamma 是你的 Delta 自己变多快</strong>。
          </span>
        </div>

        {/* Sliders */}
        <div className="sim-controls-grid">
          <SliderControl
            id="sim05-spot"
            label="标的价格 S"
            value={input.spot}
            min={75}
            max={125}
            step={0.5}
            formatValue={(v) => `$${v.toFixed(1)}`}
            helpText={`距离行权价 K=$${input.strike} 偏离 ${(((input.spot - input.strike) / input.strike) * 100).toFixed(1)}%`}
            onChange={(v) => setInput((prev) => ({ ...prev, spot: v }))}
          />
          <SliderControl
            id="sim05-days"
            label="剩余到期天数 T"
            value={days}
            min={0.5}
            max={60}
            step={0.5}
            formatValue={(v) => `${v.toFixed(1)} 天`}
            helpText="压到 ≤ 2 天且贴近 K=100 时触发 Gamma 爆炸"
            onChange={(v) => setInput((prev) => ({ ...prev, timeYears: v / 365 }))}
          />
          <SliderControl
            id="sim05-vol"
            label="年化波动率 σ"
            value={Math.round(input.vol * 100)}
            min={10}
            max={70}
            step={1}
            formatValue={(v) => `${v}%`}
            helpText="Γ_ATM ∝ 1 / (σ·√T)，波动率越低尖峰越窄越刺"
            onChange={(v) => setInput((prev) => ({ ...prev, vol: v / 100 }))}
          />
        </div>

        {/* Linked Charts */}
        <div className="compare-grid">
          <div className="compare-card">
            <strong style={{ fontSize: '0.9rem', display: 'block', marginBottom: '0.4rem' }}>
              A. Delta 速度曲线（越临近到期越像“阶跃悬崖”）
            </strong>
            <div className="chart-frame" style={{ padding: '0.45rem' }}>
              <LineChartSvg
                series={linkedCurves.deltaSeries}
                horizontalGuides={deltaGuides}
                verticalGuides={linkedCurves.vGuides}
                height={240}
                yFormat={(v) => v.toFixed(2)}
                xLabels={(idx, total) => {
                  const s =
                    linkedCurves.spots[
                      Math.min(
                        linkedCurves.spots.length - 1,
                        Math.round(
                          (idx / Math.max(1, total - 1)) * (linkedCurves.spots.length - 1),
                        ),
                      )
                    ];
                  return `$${(s ?? 0).toFixed(0)}`;
                }}
                ariaLabel="不同到期时间下 Delta 随标的价格变化曲线"
              />
              <div className="chart-legend">
                <span className="legend-item">
                  <span className="legend-swatch" style={{ background: 'var(--accent-primary)' }} />
                  <span>当前 {days.toFixed(1)} 天 Delta</span>
                </span>
                <span className="legend-item">
                  <span className="legend-swatch" style={{ background: 'var(--ink-faint)' }} />
                  <span>30 天基准 Delta</span>
                </span>
              </div>
            </div>
          </div>

          <div className="compare-card">
            <strong style={{ fontSize: '0.9rem', display: 'block', marginBottom: '0.4rem' }}>
              B. Gamma 加速度尖峰（平值处随 1/√T 剧烈喷发）
            </strong>
            <div className="chart-frame" style={{ padding: '0.45rem' }}>
              <LineChartSvg
                series={linkedCurves.gammaSeries}
                horizontalGuides={gammaGuides}
                verticalGuides={linkedCurves.vGuides}
                height={240}
                yFormat={(v) => v.toFixed(3)}
                xLabels={(idx, total) => {
                  const s =
                    linkedCurves.spots[
                      Math.min(
                        linkedCurves.spots.length - 1,
                        Math.round(
                          (idx / Math.max(1, total - 1)) * (linkedCurves.spots.length - 1),
                        ),
                      )
                    ];
                  return `$${(s ?? 0).toFixed(0)}`;
                }}
                ariaLabel="不同到期时间下 Gamma 随标的价格变化尖峰图"
              />
              <div className="chart-legend">
                <span className="legend-item">
                  <span className="legend-swatch" style={{ background: 'var(--accent-danger)' }} />
                  <span>当前 {days.toFixed(1)} 天 Gamma</span>
                </span>
                <span className="legend-item">
                  <span className="legend-swatch" style={{ background: 'var(--ink-faint)' }} />
                  <span>30 天基准 Gamma</span>
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Metrics */}
        <div className="sim-metrics-grid">
          <MetricCard
            label="当前 Delta (速度)"
            value={current.delta.toFixed(3)}
            hint={`30天期同位 Delta：${ref30d.delta.toFixed(3)}`}
            tone="neutral"
          />
          <MetricCard
            label="当前 Gamma (加速度)"
            value={current.gamma.toFixed(4)}
            hint={`是 30 天基准 (${ref30d.gamma.toFixed(4)}) 的 ${(
              current.gamma / Math.max(1e-6, ref30d.gamma)
            ).toFixed(1)} 倍`}
            tone={current.gamma >= 0.08 ? 'danger' : 'neutral'}
          />
          <MetricCard
            label="当前期权价 / 日 Theta"
            value={`$${current.price.toFixed(2)} / ${current.thetaPerDay.toFixed(3)}`}
            hint="高 Gamma 必须用高额负 Theta 租金来换"
            tone="warning"
          />
          <MetricCard
            label="Vanna (波动率对 Delta 扰动)"
            value={current.vanna.toFixed(3)}
            hint={`Volga = ${current.volga.toFixed(2)}（波动率剧变时 Vega 自身的变化速度）`}
            tone="neutral"
          />
        </div>

        {/* 1-day spot shock comparison */}
        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>突发单日标的跳动</th>
                <th className="num">新标的价格</th>
                <th className="num">当前 {days.toFixed(1)} 天期盈亏 (收益率)</th>
                <th className="num">30 天期对比盈亏 (收益率)</th>
              </tr>
            </thead>
            <tbody>
              {shockRows.map((row) => (
                <tr key={row.pct}>
                  <td className="mono">{row.pct > 0 ? `+${(row.pct * 100).toFixed(0)}%` : `${(row.pct * 100).toFixed(0)}%`}</td>
                  <td className="num">${row.nextSpot.toFixed(2)}</td>
                  <td
                    className="num"
                    style={{
                      color: row.nowPnl >= 0 ? 'var(--accent-positive)' : 'var(--accent-danger)',
                      fontWeight: 600,
                    }}
                  >
                    {row.nowPnl >= 0 ? '+' : '-'}${Math.abs(row.nowPnl).toFixed(2)} (
                    {row.nowRetPct >= 0 ? '+' : ''}
                    {row.nowRetPct.toFixed(0)}%)
                  </td>
                  <td className="num">
                    {row.d30Pnl >= 0 ? '+' : '-'}${Math.abs(row.d30Pnl).toFixed(2)} (
                    {row.d30RetPct >= 0 ? '+' : ''}
                    {row.d30RetPct.toFixed(0)}%)
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <ChallengeCard
          courseSlug="options-intuition"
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
