import { useEffect, useMemo, useState } from 'react';
import { Pause, Play, RotateCcw, StepForward } from 'lucide-react';
import { priceBsmOption } from '../math/blackScholes';
import {
  createL04DefaultChallengeInput,
  evaluateL04Challenge,
  type L04ChallengeInput,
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

const CHALLENGE_META = OPTIONS_CHALLENGES[3];

export function Sim04BsmFiveKnobs() {
  const [input, setInput] = useState<L04ChallengeInput>(() => createL04DefaultChallengeInput());
  const [isPlaying, setIsPlaying] = useState(false);

  const days = Math.max(0.5, Number((input.timeYears * 365).toFixed(1)));

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setInput((prev) => {
        const curDays = prev.timeYears * 365;
        if (curDays <= 1.05) {
          setIsPlaying(false);
          return { ...prev, timeYears: 1 / 365 };
        }
        const deltaDays = curDays > 30 ? 8 : curDays > 8 ? 3 : 1;
        const nextDays = Math.max(1, curDays - deltaDays);
        return { ...prev, timeYears: nextDays / 365 };
      });
    }, 180);
    return () => window.clearInterval(timer);
  }, [isPlaying]);

  const stepOneTick = () => {
    setIsPlaying(false);
    setInput((prev) => {
      const curDays = prev.timeYears * 365;
      const deltaDays = curDays > 30 ? 15 : curDays > 10 ? 5 : 1;
      const nextDays = Math.max(1, curDays - deltaDays);
      return { ...prev, timeYears: nextDays / 365 };
    });
  };

  const bsm = useMemo(() => priceBsmOption(input.type, input), [input]);
  const evaluation = useMemo(() => evaluateL04Challenge(input), [input]);

  // Build spot grid around K for T+0 vs T=180d vs Expiration payoff kink
  const chartData = useMemo(() => {
    const kMin = Math.max(20, input.strike * 0.65);
    const kMax = input.strike * 1.35;
    const pts = 57;
    const spots: number[] = [];
    const currentCurve: number[] = [];
    const halfLifeCurve: number[] = [];
    const longCurve180: number[] = [];
    const expiryIntrinsic: number[] = [];

    for (let i = 0; i < pts; i += 1) {
      const s = kMin + ((kMax - kMin) * i) / (pts - 1);
      spots.push(s);
      currentCurve.push(priceBsmOption(input.type, { ...input, spot: s }).price);
      halfLifeCurve.push(
        priceBsmOption(input.type, { ...input, spot: s, timeYears: 60 / 365 }).price,
      );
      longCurve180.push(
        priceBsmOption(input.type, { ...input, spot: s, timeYears: 180 / 365 }).price,
      );
      expiryIntrinsic.push(
        input.type === 'call' ? Math.max(s - input.strike, 0) : Math.max(input.strike - s, 0),
      );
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

    const series: ChartSeries[] = [
      {
        id: 't180',
        label: '180 天远期参考曲线',
        color: 'var(--ink-faint)',
        values: longCurve180,
        strokeWidth: 1.5,
        dashed: true,
        opacity: 0.55,
      },
      {
        id: 't60',
        label: '60 天参考曲线',
        color: 'var(--accent-purple)',
        values: halfLifeCurve,
        strokeWidth: 1.5,
        dashed: true,
        opacity: 0.65,
      },
      {
        id: 'expiry',
        label: '到期日内在价值折线 (T=0)',
        color: 'var(--accent-warning)',
        values: expiryIntrinsic,
        strokeWidth: 2.1,
        dashed: true,
      },
      {
        id: 'current',
        label: `当前 BSM 现价曲线 (T=${days.toFixed(1)}天)`,
        color: 'var(--accent-primary)',
        values: currentCurve,
        strokeWidth: 3.0,
      },
    ];

    const hGuides: HorizontalGuide[] = [
      { y: 0, label: '$0', color: 'var(--chart-axis)', dashed: true },
    ];
    const vGuides: VerticalGuide[] =
      Math.abs(spotIdx - strikeIdx) <= 4
        ? [
            {
              xIndex: strikeIdx,
              label:
                Math.round(input.spot) === Math.round(input.strike)
                  ? `S = K = $${input.strike.toFixed(0)}`
                  : `K=$${input.strike.toFixed(0)} / S=$${input.spot.toFixed(0)}`,
              color: 'var(--accent-warning)',
            },
          ]
        : [
            { xIndex: strikeIdx, label: `K=$${input.strike.toFixed(0)}`, color: 'var(--accent-warning)' },
            { xIndex: spotIdx, label: `S=$${input.spot.toFixed(0)}`, color: 'var(--accent-positive)' },
          ];

    return { spots, series, hGuides, vGuides };
  }, [input, days]);

  const handleReset = () => {
    setIsPlaying(false);
    setInput(createL04DefaultChallengeInput());
  };

  return (
    <section className="sim-card" aria-label="Black-Scholes 五旋钮与 T+0 收敛动画模拟器">
      <div className="sim-header">
        <div className="sim-title-group">
          <span className="sim-eyebrow">INTERACTIVE LAB 04 · BSM 5-KNOB &amp; TIME CONVERGENCE</span>
          <h3 className="sim-title">BSM 五大旋钮驾驶舱：看着 T+0 曲线贴死到期折线</h3>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', alignItems: 'center' }}>
          <button
            type="button"
            className="btn btn-accent btn-sm"
            onClick={() => {
              if (days <= 1.05) {
                setInput((prev) => ({ ...prev, timeYears: 180 / 365 }));
              }
              setIsPlaying((p) => !p);
            }}
          >
            {isPlaying ? <Pause size={14} /> : <Play size={14} />}
            <span>{isPlaying ? '暂停推演' : '播放时间收敛'}</span>
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={stepOneTick}
          >
            <StepForward size={14} />
            <span>单步逼近到期</span>
          </button>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={handleReset}
            title="重置为 180 天初始状态"
          >
            <RotateCcw size={14} />
            <span>重置 180 天</span>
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
            小提示：点右上角<strong>「播放时间收敛」</strong>，观察平滑蓝线如何抽干时间价值、砸在橙色折线上！
          </span>
        </div>

        {/* 5 Knobs */}
        <div className="sim-controls-grid">
          <SliderControl
            id="sim04-spot"
            label="① 标的现价 S"
            value={input.spot}
            min={70}
            max={130}
            step={1}
            formatValue={(v) => `$${v}`}
            onChange={(v) => setInput((prev) => ({ ...prev, spot: v }))}
          />
          <SliderControl
            id="sim04-strike"
            label="② 行权价 K"
            value={input.strike}
            min={75}
            max={125}
            step={1}
            formatValue={(v) => `$${v}`}
            onChange={(v) => setInput((prev) => ({ ...prev, strike: v }))}
          />
          <SliderControl
            id="sim04-days"
            label="③ 剩余天数 T"
            value={Math.round(days)}
            min={1}
            max={365}
            step={1}
            formatValue={(v) => `${v} 天`}
            helpText="最后 30 天时间价值衰减急剧加速"
            onChange={(v) => {
              setIsPlaying(false);
              setInput((prev) => ({ ...prev, timeYears: v / 365 }));
            }}
          />
          <SliderControl
            id="sim04-vol"
            label="④ 年化波动率 σ"
            value={Math.round(input.vol * 100)}
            min={5}
            max={90}
            step={1}
            formatValue={(v) => `${v}%`}
            helpText="同时抬高 Call 和 Put 的未来想象空间"
            onChange={(v) => setInput((prev) => ({ ...prev, vol: v / 100 }))}
          />
          <SliderControl
            id="sim04-rate"
            label="⑤ 无风险利率 r"
            value={Math.round(input.rate * 100)}
            min={0}
            max={12}
            step={1}
            formatValue={(v) => `${v}%`}
            helpText="r 越高推迟付 K 越值钱，利好 Call 利空 Put"
            onChange={(v) => setInput((prev) => ({ ...prev, rate: v / 100 }))}
          />
        </div>

        {/* Convergence Chart */}
        <div className="chart-frame">
          <LineChartSvg
            series={chartData.series}
            horizontalGuides={chartData.hGuides}
            verticalGuides={chartData.vGuides}
            yFormat={(v) => `$${v.toFixed(1)}`}
            xLabels={(idx, total) => {
              const s =
                chartData.spots[
                  Math.min(
                    chartData.spots.length - 1,
                    Math.round((idx / Math.max(1, total - 1)) * (chartData.spots.length - 1)),
                  )
                ];
              return `$${(s ?? 0).toFixed(0)}`;
            }}
            ariaLabel="BSM T+0 价格曲线随剩余时间向到期折线收敛图"
          />
          <div className="chart-legend">
            <span className="legend-item">
              <span className="legend-swatch" style={{ background: 'var(--accent-primary)' }} />
              <span>当前 BSM 价格（T={days.toFixed(0)}天）</span>
            </span>
            <span className="legend-item">
              <span className="legend-swatch" style={{ background: 'var(--accent-warning)' }} />
              <span>到期内在价值折线（T=0）</span>
            </span>
            <span className="legend-item">
              <span className="legend-swatch" style={{ background: 'var(--accent-purple)' }} />
              <span>60 天参考线</span>
            </span>
            <span className="legend-item">
              <span className="legend-swatch" style={{ background: 'var(--ink-faint)' }} />
              <span>180 天参考线</span>
            </span>
          </div>
        </div>

        {/* Metrics */}
        <div className="sim-metrics-grid">
          <MetricCard
            label="BSM 期权理论价"
            value={`$${bsm.price.toFixed(3)}`}
            hint={`d1=${bsm.d1.toFixed(2)} · d2=${bsm.d2.toFixed(2)}`}
            tone="positive"
          />
          <MetricCard
            label="内在价值 / 时间价值"
            value={`$${bsm.intrinsicValue.toFixed(2)} / $${bsm.timeValue.toFixed(2)}`}
            hint="越接近到期且越靠近 ATM，时间价值塌缩越快"
            tone={bsm.timeValue <= 0.6 ? 'warning' : 'neutral'}
          />
          <MetricCard
            label="风险中性实值概率"
            value={`${(bsm.probItmRiskNeutral * 100).toFixed(1)}%`}
            hint={input.type === 'call' ? 'N(d2)：到期 S_T > K 概率' : 'N(-d2)：到期 S_T < K 概率'}
            tone="neutral"
          />
          <MetricCard
            label="每日时间流逝 (Theta) / Vega(1%)"
            value={`${bsm.thetaPerDay.toFixed(3)} / +${bsm.vega.toFixed(3)}`}
            hint={`每过 1 天亏 $${Math.abs(bsm.thetaPerDay).toFixed(3)} · 波动率 +1% 赚 $${bsm.vega.toFixed(3)}`}
            tone="neutral"
          />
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
