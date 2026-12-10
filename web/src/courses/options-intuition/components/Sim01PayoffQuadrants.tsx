import { useMemo, useState } from 'react';
import { RotateCcw, Shield, TrendingUp } from 'lucide-react';
import type { OptionType, PositionSide } from '../math/blackScholes';
import { priceBsmOption } from '../math/blackScholes';
import { analyzeSingleLegPayoff } from '../math/payoffAndParity';
import {
  createL01DefaultChallengeInput,
  evaluateL01Challenge,
  type L01ChallengeInput,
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

const CHALLENGE_META = OPTIONS_CHALLENGES[0];

interface QuadrantMeta {
  type: OptionType;
  side: PositionSide;
  label: string;
  role: string;
  payoffTag: string;
}

const QUADRANTS: QuadrantMeta[] = [
  {
    type: 'call',
    side: 'long',
    label: '买 Call（看涨多头）',
    role: '买方 · 付权利金博暴涨',
    payoffTag: '亏损封顶 / 盈利无限',
  },
  {
    type: 'call',
    side: 'short',
    label: '卖 Call（看涨空头）',
    role: '卖方 · 收租金扛暴涨',
    payoffTag: '盈利封顶 / 亏损无限',
  },
  {
    type: 'put',
    side: 'long',
    label: '买 Put（看跌多头）',
    role: '买方 · 买灾难保险',
    payoffTag: '亏损封顶 / 暴跌暴赚',
  },
  {
    type: 'put',
    side: 'short',
    label: '卖 Put（看跌空头）',
    role: '卖方 · 高胜率捡硬币',
    payoffTag: '盈利封顶 / 暴跌重伤',
  },
];

function formatMoney(v: number | null, prefix = '$'): string {
  if (v === null || !Number.isFinite(v)) return '无上限';
  const sign = v < 0 ? '-' : '';
  return `${sign}${prefix}${Math.abs(v).toFixed(2)}`;
}

export function Sim01PayoffQuadrants() {
  const [input, setInput] = useState<L01ChallengeInput>(() => createL01DefaultChallengeInput());

  const analysis = useMemo(
    () =>
      analyzeSingleLegPayoff({
        ...input,
        spotGridMin: Math.max(20, input.strike * 0.55),
        spotGridMax: Math.max(input.strike * 1.45, input.spot * 1.4),
        gridPoints: 65,
      }),
    [input],
  );

  const evaluation = useMemo(() => evaluateL01Challenge(input), [input]);

  const spotIndex = useMemo(() => {
    let bestIdx = 0;
    let bestDist = Infinity;
    analysis.spots.forEach((s, idx) => {
      const d = Math.abs(s - input.spot);
      if (d < bestDist) {
        bestDist = d;
        bestIdx = idx;
      }
    });
    return bestIdx;
  }, [analysis.spots, input.spot]);

  const strikeIndex = useMemo(() => {
    let bestIdx = 0;
    let bestDist = Infinity;
    analysis.spots.forEach((s, idx) => {
      const d = Math.abs(s - input.strike);
      if (d < bestDist) {
        bestDist = d;
        bestIdx = idx;
      }
    });
    return bestIdx;
  }, [analysis.spots, input.strike]);

  const breakevenIndex = useMemo(() => {
    let bestIdx = -1;
    let bestDist = Infinity;
    analysis.spots.forEach((s, idx) => {
      const d = Math.abs(s - analysis.breakeven);
      if (d < bestDist) {
        bestDist = d;
        bestIdx = idx;
      }
    });
    return bestIdx;
  }, [analysis.spots, analysis.breakeven]);

  const chartSeries: ChartSeries[] = useMemo(
    () => [
      {
        id: 'pnl',
        label: '到期净盈亏 (PnL = 到期赔付 − 权利金)',
        color:
          input.side === 'long' ? 'var(--accent-primary)' : 'var(--accent-danger)',
        values: analysis.pnl,
        strokeWidth: 2.8,
      },
      {
        id: 'payoff',
        label: '到期裸赔付 (不含权利金成本)',
        color: 'var(--ink-faint)',
        values: analysis.payoff,
        strokeWidth: 1.5,
        dashed: true,
        opacity: 0.7,
      },
    ],
    [analysis.pnl, analysis.payoff, input.side],
  );

  const horizontalGuides: HorizontalGuide[] = [
    { y: 0, label: '盈亏平衡线 ($0)', color: 'var(--chart-axis)', dashed: true },
  ];

  const verticalGuides: VerticalGuide[] =
    Math.abs(spotIndex - strikeIndex) <= 4
      ? [
          {
            xIndex: strikeIndex,
            label:
              Math.round(input.spot) === Math.round(input.strike)
                ? `S = K = $${input.strike.toFixed(0)}`
                : `K=$${input.strike.toFixed(0)} / S=$${input.spot.toFixed(0)}`,
            color: 'var(--accent-warning)',
          },
        ]
      : [
          {
            xIndex: strikeIndex,
            label: `行权价 K=$${input.strike.toFixed(0)}`,
            color: 'var(--accent-warning)',
          },
          {
            xIndex: spotIndex,
            label: `现价 S=$${input.spot.toFixed(0)}`,
            color: 'var(--accent-positive)',
          },
        ];
  if (
    breakevenIndex >= 0 &&
    Math.abs(breakevenIndex - strikeIndex) > 5 &&
    Math.abs(breakevenIndex - spotIndex) > 5
  ) {
    verticalGuides.push({
      xIndex: breakevenIndex,
      label: `保本点 $${analysis.breakeven.toFixed(1)}`,
      color: 'var(--accent-purple)',
    });
  }

  const syncFairPremium = (
    nextType: OptionType = input.type,
    nextSpot: number = input.spot,
    nextStrike: number = input.strike,
    nextVol: number = input.vol,
    nextTime: number = input.timeYears,
  ) => {
    const fair = priceBsmOption(nextType, {
      spot: nextSpot,
      strike: nextStrike,
      timeYears: nextTime,
      rate: input.rate,
      vol: nextVol,
    }).price;
    return Number(Math.max(0.5, fair).toFixed(2));
  };

  const applyQuadrant = (type: OptionType, side: PositionSide) => {
    setInput((prev) => ({
      ...prev,
      type,
      side,
      premium: syncFairPremium(type, prev.spot, prev.strike, prev.vol, prev.timeYears),
    }));
  };

  const applyPreset = (presetId: 'trap' | 'long-put' | 'long-call' | 'short-call') => {
    if (presetId === 'trap') {
      setInput(createL01DefaultChallengeInput());
      return;
    }
    if (presetId === 'long-put') {
      const nextSpot = 100;
      const nextStrike = 98;
      const nextVol = 0.25;
      const nextTime = 30 / 365;
      setInput({
        type: 'put',
        side: 'long',
        spot: nextSpot,
        strike: nextStrike,
        vol: nextVol,
        timeYears: nextTime,
        rate: 0.05,
        premium: syncFairPremium('put', nextSpot, nextStrike, nextVol, nextTime),
      });
      return;
    }
    if (presetId === 'long-call') {
      const nextSpot = 100;
      const nextStrike = 102;
      const nextVol = 0.25;
      const nextTime = 30 / 365;
      setInput({
        type: 'call',
        side: 'long',
        spot: nextSpot,
        strike: nextStrike,
        vol: nextVol,
        timeYears: nextTime,
        rate: 0.05,
        premium: syncFairPremium('call', nextSpot, nextStrike, nextVol, nextTime),
      });
      return;
    }
    const nextSpot = 100;
    const nextStrike = 105;
    const nextVol = 0.25;
    const nextTime = 30 / 365;
    setInput({
      type: 'call',
      side: 'short',
      spot: nextSpot,
      strike: nextStrike,
      vol: nextVol,
      timeYears: nextTime,
      rate: 0.05,
      premium: syncFairPremium('call', nextSpot, nextStrike, nextVol, nextTime),
    });
  };

  const handleReset = () => {
    setInput(createL01DefaultChallengeInput());
  };

  const days = Math.round(input.timeYears * 365);
  const absMaxLoss = analysis.maxLoss === null ? null : Math.abs(analysis.maxLoss);

  return (
    <section className="sim-card" aria-label="期权四象限到期盈亏与非对称风险模拟器">
      <div className="sim-header">
        <div className="sim-title-group">
          <span className="sim-eyebrow">INTERACTIVE LAB 01 · FOUR-QUADRANT PAYOFF</span>
          <h3 className="sim-title">四象限到期盈亏沙盒：买保险 vs 收租金</h3>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', alignItems: 'center' }}>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => applyPreset('long-call')}
          >
            <TrendingUp size={14} />
            <span>买 Call 博单边</span>
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => applyPreset('long-put')}
          >
            <Shield size={14} />
            <span>买 Put 买保险</span>
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => applyPreset('short-call')}
          >
            <span>裸卖 Call (无限风险)</span>
          </button>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={handleReset}
            title="重置为默认裸卖 Put 陷阱"
          >
            <RotateCcw size={14} />
            <span>重置陷阱</span>
          </button>
        </div>
      </div>

      <div className="sim-body">
        {/* 4-quadrant selector */}
        <div className="compare-grid" style={{ margin: 0 }}>
          {QUADRANTS.map((q) => {
            const active = input.type === q.type && input.side === q.side;
            return (
              <button
                key={`${q.side}-${q.type}`}
                type="button"
                onClick={() => applyQuadrant(q.type, q.side)}
                className="compare-card"
                style={{
                  textAlign: 'left',
                  cursor: 'pointer',
                  borderColor: active
                    ? q.side === 'long'
                      ? 'var(--accent-primary)'
                      : 'var(--accent-danger)'
                    : 'var(--border-subtle)',
                  background: active
                    ? q.side === 'long'
                      ? 'var(--accent-primary-soft)'
                      : 'var(--accent-danger-soft)'
                    : 'var(--bg-page)',
                  transition: 'border-color 0.14s ease, background-color 0.14s ease',
                }}
              >
                <div style={{ fontWeight: 700, fontSize: '0.92rem', color: 'var(--ink-primary)' }}>
                  {q.label}
                </div>
                <div style={{ fontSize: '0.78rem', color: 'var(--ink-secondary)', marginTop: '0.18rem' }}>
                  {q.role}
                </div>
                <div
                  className="mono"
                  style={{
                    fontSize: '0.74rem',
                    marginTop: '0.35rem',
                    color: q.side === 'long' ? 'var(--accent-primary)' : 'var(--accent-danger)',
                    fontWeight: 600,
                  }}
                >
                  {q.payoffTag}
                </div>
              </button>
            );
          })}
        </div>

        {/* Sliders */}
        <div className="sim-controls-grid">
          <SliderControl
            id="sim01-spot"
            label="当前标的价格 S"
            value={input.spot}
            min={60}
            max={140}
            step={1}
            formatValue={(v) => `$${v.toFixed(0)}`}
            helpText="标的现价决定期权处于实值、平值还是虚值"
            onChange={(v) => setInput((prev) => ({ ...prev, spot: v }))}
          />
          <SliderControl
            id="sim01-strike"
            label="行权价 K（约定交割价）"
            value={input.strike}
            min={65}
            max={135}
            step={1}
            formatValue={(v) => `$${v.toFixed(0)}`}
            helpText="到期的折角拐点位置"
            onChange={(v) => setInput((prev) => ({ ...prev, strike: v }))}
          />
          <SliderControl
            id="sim01-premium"
            label="单份权利金 (Premium)"
            value={input.premium}
            min={0.5}
            max={Math.max(25, Math.ceil(input.premium / 5) * 5)}
            step={0.25}
            formatValue={(v) => `$${v.toFixed(2)}`}
            helpText={`BSM 理论公允价：$${analysis.bsmFairPrice.toFixed(2)}`}
            onChange={(v) => setInput((prev) => ({ ...prev, premium: v }))}
          />
          <SliderControl
            id="sim01-vol"
            label="年化波动率 σ"
            value={Math.round(input.vol * 100)}
            min={10}
            max={80}
            step={1}
            formatValue={(v) => `${v}%`}
            helpText="影响盈利概率 PoP 与理论公平价"
            onChange={(v) => setInput((prev) => ({ ...prev, vol: v / 100 }))}
          />
          <SliderControl
            id="sim01-days"
            label="剩余到期天数 T"
            value={days}
            min={5}
            max={180}
            step={5}
            formatValue={(v) => `${v} 天`}
            helpText="时间越长，标的跑得越远的概率越大"
            onChange={(v) => setInput((prev) => ({ ...prev, timeYears: v / 365 }))}
          />
        </div>

        {/* Chart */}
        <div className="chart-frame">
          <LineChartSvg
            series={chartSeries}
            horizontalGuides={horizontalGuides}
            verticalGuides={verticalGuides}
            yFormat={(v) => `$${v.toFixed(0)}`}
            xLabels={(idx, total) => {
              const s = analysis.spots[Math.min(analysis.spots.length - 1, Math.round((idx / Math.max(1, total - 1)) * (analysis.spots.length - 1)))];
              return `$${(s ?? 0).toFixed(0)}`;
            }}
            ariaLabel="单腿期权到期盈亏折线图"
          />
          <div className="chart-legend">
            <span className="legend-item">
              <span
                className="legend-swatch"
                style={{
                  background:
                    input.side === 'long' ? 'var(--accent-primary)' : 'var(--accent-danger)',
                }}
              />
              <span>到期净盈亏（实线）</span>
            </span>
            <span className="legend-item">
              <span className="legend-swatch" style={{ background: 'var(--ink-faint)' }} />
              <span>不含权利金裸赔付（虚线）</span>
            </span>
            <span className="legend-item">
              <span className="legend-swatch" style={{ background: 'var(--accent-purple)' }} />
              <span>盈亏平衡点：${analysis.breakeven.toFixed(2)}</span>
            </span>
          </div>
        </div>

        {/* Metrics */}
        <div className="sim-metrics-grid">
          <MetricCard
            label="最大潜在盈利"
            value={analysis.isUncappedProfit ? '无限 (∞)' : formatMoney(analysis.maxProfit)}
            hint={input.side === 'long' ? '买方拥有正向凸性保护' : '卖方收益封顶于所收权利金'}
            tone={analysis.isUncappedProfit || (analysis.maxProfit ?? 0) > 20 ? 'positive' : 'neutral'}
          />
          <MetricCard
            label="最大潜在亏损"
            value={analysis.isUncappedLoss ? '无限 (-∞)' : formatMoney(analysis.maxLoss)}
            hint={
              analysis.isUncappedLoss
                ? '股价涨破天际时卖 Call 亏损无底洞'
                : absMaxLoss !== null && absMaxLoss > 0.25 * input.spot
                  ? `占现价 ${((absMaxLoss / Math.max(1, input.spot)) * 100).toFixed(0)}%，谨防左尾重创`
                  : '风险严格锁死在权利金以内'
            }
            tone={
              analysis.isUncappedLoss || (absMaxLoss !== null && absMaxLoss > 0.2 * input.spot)
                ? 'danger'
                : 'positive'
            }
          />
          <MetricCard
            label="盈利概率 (PoP)"
            value={`${(analysis.probOfProfit * 100).toFixed(1)}%`}
            hint="按当前波动率与路径分布估算的到期盈利概率"
            tone={input.side === 'short' ? 'warning' : 'neutral'}
          />
          <MetricCard
            label="盈亏平衡点 / 公平价"
            value={`$${analysis.breakeven.toFixed(2)}`}
            hint={`BSM 理论价 $${analysis.bsmFairPrice.toFixed(2)}（当前溢/折价 ${
              analysis.expectedPayoffVsPremium >= 0 ? '+' : ''
            }$${analysis.expectedPayoffVsPremium.toFixed(2)}）`}
            tone="neutral"
          />
        </div>

        <div className="sim-insight">
          <strong>直觉诊断：</strong>
          {input.side === 'short' ? (
            <>
              你当前站在<strong>卖方收租金</strong>一侧：看似高达{' '}
              <code>{(analysis.probOfProfit * 100).toFixed(1)}%</code> 的胜率非常诱人，但最高只能赚走{' '}
              <code>+${input.premium.toFixed(2)}</code>；一旦遇到极端单边行情，
              {analysis.isUncappedLoss
                ? '裸卖 Call 理论上亏损无上限（逼空即爆仓）！'
                : `裸卖 Put 最大亏损高达 -$${Math.abs(analysis.maxLoss ?? 0).toFixed(2)}，是权利金的 ${(
                    Math.abs(analysis.maxLoss ?? 0) / Math.max(0.01, input.premium)
                  ).toFixed(1)} 倍！`}
            </>
          ) : (
            <>
              你当前站在<strong>买方买保险/买彩票</strong>一侧：无论市场如何黑天鹅暴走，最大亏损已被硬锁死在{' '}
              <code>-${input.premium.toFixed(2)}</code>（占现价{' '}
              <code>{((input.premium / Math.max(1, input.spot)) * 100).toFixed(1)}%</code>），而一旦突破{' '}
              <code>${analysis.breakeven.toFixed(2)}</code>，正凸性会带来远超本金的非线性回报！
            </>
          )}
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
