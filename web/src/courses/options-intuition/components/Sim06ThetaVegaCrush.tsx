import { useMemo, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { ChallengeCard } from '../../../shell/ui/ChallengeCard';
import { MetricCard } from '../../../shell/ui/MetricCard';
import { SliderControl } from '../../../shell/ui/SliderControl';
import { BarChartSvg, LineChartSvg } from '../../../shell/ui/SvgChart';
import { priceBsmOption } from '../math/blackScholes';
import {
  createL06DefaultChallengeInput,
  evaluateL06Challenge,
  OPTIONS_CHALLENGES,
  type L06ChallengeInput,
} from '../math/challenges';

const CHALLENGE_META = OPTIONS_CHALLENGES[5];

function fmtSignedUsd(value: number, decimals = 2): string {
  const eps = 0.5 * Math.pow(10, -decimals);
  const sign = value <= -eps ? '-' : '+';
  const absVal = Math.abs(value) < eps ? 0 : Math.abs(value);
  return `${sign}$${absVal.toFixed(decimals)}`;
}

const PRESETS: Array<{
  id: string;
  label: string;
  apply: () => L06ChallengeInput;
}> = [
  {
    id: 'dilemma',
    label: '默认困局 (买虚值Call +4%仍亏)',
    apply: () => createL06DefaultChallengeInput(),
  },
  {
    id: 'spread-fix',
    label: '价差解法 (牛市看涨价差)',
    apply: () => ({
      ...createL06DefaultChallengeInput(),
      strategy: 'bull-call-spread',
      strike: 100,
      spreadUpperStrike: 104,
    }),
  },
  {
    id: 'deep-itm',
    label: '实值买方对比 (K=92)',
    apply: () => ({
      ...createL06DefaultChallengeInput(),
      strategy: 'long-call',
      strike: 92,
    }),
  },
  {
    id: 'big-beat',
    label: '财报超预期暴涨 (+12%)',
    apply: () => ({
      ...createL06DefaultChallengeInput(),
      spotMovePct: 0.12,
    }),
  },
];

export function Sim06ThetaVegaCrush() {
  const [input, setInput] = useState<L06ChallengeInput>(() => createL06DefaultChallengeInput());

  const evalRes = useMemo(() => evaluateL06Challenge(input), [input]);

  const analysis = useMemo(() => {
    const spotPre = Math.max(0.01, input.spotPre);
    const spotPost = spotPre * (1 + input.spotMovePct);
    const dS = spotPost - spotPre;
    const tPre = Math.max(2 / 365, input.daysToExpiryPre / 365);
    const tPost = Math.max(1 / 365, (input.daysToExpiryPre - 1) / 365);
    const dt = tPre - tPost;
    const dIvPct = (input.ivPost - input.ivPre) * 100;
    const upperStrike = Math.max(input.strike + 1, input.spreadUpperStrike);

    const longPre = priceBsmOption('call', {
      spot: spotPre,
      strike: input.strike,
      timeYears: tPre,
      rate: input.rate,
      vol: input.ivPre,
    });
    const longPost = priceBsmOption('call', {
      spot: spotPost,
      strike: input.strike,
      timeYears: tPost,
      rate: input.rate,
      vol: input.ivPost,
    });

    const isSpread = input.strategy === 'bull-call-spread';
    const shortPre = isSpread
      ? priceBsmOption('call', {
          spot: spotPre,
          strike: upperStrike,
          timeYears: tPre,
          rate: input.rate,
          vol: input.ivPre,
        })
      : null;
    const shortPost = isSpread
      ? priceBsmOption('call', {
          spot: spotPost,
          strike: upperStrike,
          timeYears: tPost,
          rate: input.rate,
          vol: input.ivPost,
        })
      : null;

    const netDelta = shortPre ? longPre.delta - shortPre.delta : longPre.delta;
    const netGamma = shortPre ? longPre.gamma - shortPre.gamma : longPre.gamma;
    const netThetaAnnual = shortPre ? longPre.thetaAnnual - shortPre.thetaAnnual : longPre.thetaAnnual;
    const netThetaDay = shortPre ? longPre.thetaPerDay - shortPre.thetaPerDay : longPre.thetaPerDay;
    const netVega1Pct = shortPre ? longPre.vega - shortPre.vega : longPre.vega;

    // 2nd-order Taylor Greeks attribution + exact residual
    const deltaPnl = netDelta * dS;
    const gammaPnl = 0.5 * netGamma * dS * dS;
    const thetaPnl = netThetaAnnual * dt;
    const vegaPnl = netVega1Pct * dIvPct;
    const exactPnl = evalRes.postEarningsPnl;
    const crossResidual = exactPnl - (deltaPnl + gammaPnl + thetaPnl + vegaPnl);

    // Move sweep from -15% to +15% comparing Long Call vs Bull Call Spread
    const movePcts: number[] = [];
    const singleCallCurve: number[] = [];
    const spreadCurve: number[] = [];

    const scLongPre = priceBsmOption('call', {
      spot: spotPre,
      strike: input.strike,
      timeYears: tPre,
      rate: input.rate,
      vol: input.ivPre,
    });
    const scShortPre = priceBsmOption('call', {
      spot: spotPre,
      strike: upperStrike,
      timeYears: tPre,
      rate: input.rate,
      vol: input.ivPre,
    });
    const spreadEntry = Math.max(0.01, scLongPre.price - scShortPre.price);

    const gridN = 31;
    for (let i = 0; i < gridN; i += 1) {
      const m = -0.15 + (0.3 * i) / (gridN - 1);
      movePcts.push(m * 100);
      const s = spotPre * (1 + m);
      const lp = priceBsmOption('call', {
        spot: s,
        strike: input.strike,
        timeYears: tPost,
        rate: input.rate,
        vol: input.ivPost,
      }).price;
      const sp = priceBsmOption('call', {
        spot: s,
        strike: upperStrike,
        timeYears: tPost,
        rate: input.rate,
        vol: input.ivPost,
      }).price;
      singleCallCurve.push(lp - scLongPre.price);
      spreadCurve.push(lp - sp - spreadEntry);
    }

    const expectedMovePct = input.ivPre * Math.sqrt(tPre) * 100;

    return {
      spotPost,
      upperStrike,
      netDelta,
      netGamma,
      netThetaDay,
      netVega1Pct,
      deltaPnl,
      gammaPnl,
      thetaPnl,
      vegaPnl,
      crossResidual,
      exactPnl,
      movePcts,
      singleCallCurve,
      spreadCurve,
      expectedMovePct,
      longPrePrice: longPre.price,
      longPostPrice: longPost.price,
      shortPrePrice: shortPre ? shortPre.price : 0,
      shortPostPrice: shortPost ? shortPost.price : 0,
    };
  }, [input, evalRes.postEarningsPnl]);

  const currentMoveIndex = Math.round(((input.spotMovePct - -0.15) / 0.3) * (analysis.movePcts.length - 1));
  const roiPct = evalRes.preCost > 0 ? (evalRes.postEarningsPnl / evalRes.preCost) * 100 : 0;

  return (
    <section className="sim-card" aria-label="财报夜 Theta 与 Vega IV Crush 互动模拟">
      <div className="sim-header">
        <div className="sim-title-group">
          <span className="sim-eyebrow">INTERACTIVE LAB 06 · THETA &amp; VEGA CRUSH</span>
          <h3 className="sim-title">财报夜隐含波动率坍缩（IV Crush）归因实验室</h3>
        </div>
        <div className="pill-group" role="group" aria-label="财报情景预设">
          {PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              className="pill-btn"
              onClick={() => setInput(p.apply())}
            >
              {p.label}
            </button>
          ))}
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => setInput(createL06DefaultChallengeInput())}
            title="重置回初始财报困局"
          >
            <RotateCcw size={13} />
            <span>重置</span>
          </button>
        </div>
      </div>

      <div className="sim-body">
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem' }}>
          <div className="pill-group" role="group" aria-label="选择期权策略结构">
            <button
              type="button"
              className={`pill-btn ${input.strategy === 'long-call' ? 'active' : ''}`}
              onClick={() => setInput((prev) => ({ ...prev, strategy: 'long-call' }))}
            >
              单腿买入 Call（裸赌大涨）
            </button>
            <button
              type="button"
              className={`pill-btn ${input.strategy === 'bull-call-spread' ? 'active' : ''}`}
              onClick={() =>
                setInput((prev) => ({
                  ...prev,
                  strategy: 'bull-call-spread',
                  strike: prev.strike > 104 ? 100 : prev.strike,
                  spreadUpperStrike: Math.max(prev.strike > 104 ? 104 : prev.strike + 4, prev.spreadUpperStrike),
                }))
              }
            >
              牛市看涨价差 Bull Call Spread（买低卖高）
            </button>
          </div>
          <span className="badge badge-info mono">
            财报前现价 ${input.spotPre.toFixed(0)} → 财报后 ${analysis.spotPost.toFixed(2)}（{input.spotMovePct >= 0 ? '+' : ''}{(input.spotMovePct * 100).toFixed(1)}%）
          </span>
        </div>

        <div className="sim-controls-grid">
          <SliderControl
            id="l06-move"
            label="财报夜股价跳空幅度"
            value={Math.round(input.spotMovePct * 1000) / 10}
            min={-15}
            max={15}
            step={0.5}
            formatValue={(v) => `${v >= 0 ? '+' : ''}${v.toFixed(1)}%`}
            helpText={`期权隐含预期波动约 ±${analysis.expectedMovePct.toFixed(1)}%`}
            onChange={(v) => setInput((prev) => ({ ...prev, spotMovePct: v / 100 }))}
          />
          <SliderControl
            id="l06-strike"
            label={input.strategy === 'bull-call-spread' ? '买入腿行权价 K1' : '买入 Call 行权价 K'}
            value={input.strike}
            min={88}
            max={114}
            step={1}
            formatValue={(v) => `$${v}`}
            helpText="K > 100 为虚值，K = 100 为平值"
            onChange={(v) =>
              setInput((prev) => ({
                ...prev,
                strike: v,
                spreadUpperStrike: Math.max(v + 1, prev.spreadUpperStrike),
              }))
            }
          />
          {input.strategy === 'bull-call-spread' && (
            <SliderControl
              id="l06-upper"
              label="卖出腿上限行权价 K2"
              value={analysis.upperStrike}
              min={input.strike + 1}
              max={124}
              step={1}
              formatValue={(v) => `$${v}`}
              helpText="卖出高行权价 Call 对冲 Vega 并降低成本"
              onChange={(v) => setInput((prev) => ({ ...prev, spreadUpperStrike: v }))}
            />
          )}
          <SliderControl
            id="l06-days"
            label="财报前剩余天数"
            value={input.daysToExpiryPre}
            min={2}
            max={30}
            step={1}
            formatValue={(v) => `${v} 天 → ${v - 1} 天`}
            helpText="财报后时间向前推进 1 天"
            onChange={(v) => setInput((prev) => ({ ...prev, daysToExpiryPre: v }))}
          />
          <SliderControl
            id="l06-iv-pre"
            label="财报前隐含波动率 (IV Pre)"
            value={Math.round(input.ivPre * 100)}
            min={30}
            max={140}
            step={2}
            formatValue={(v) => `${v}%`}
            helpText="市场提前把财报跳空方差计入高 IV"
            onChange={(v) => setInput((prev) => ({ ...prev, ivPre: v / 100 }))}
          />
          <SliderControl
            id="l06-iv-post"
            label="财报后隐含波动率 (IV Post)"
            value={Math.round(input.ivPost * 100)}
            min={15}
            max={90}
            step={2}
            formatValue={(v) => `${v}%`}
            helpText="靴子落地后事件方差归零"
            onChange={(v) => setInput((prev) => ({ ...prev, ivPost: v / 100 }))}
          />
        </div>

        <div className="sim-metrics-grid">
          <MetricCard
            label="财报前建仓成本"
            value={`$${evalRes.preCost.toFixed(2)}`}
            hint={
              input.strategy === 'bull-call-spread'
                ? `买K${input.strike}($${analysis.longPrePrice.toFixed(2)}) − 卖K${analysis.upperStrike}($${analysis.shortPrePrice.toFixed(2)})`
                : `单腿 Call 权利金`
            }
          />
          <MetricCard
            label="财报后组合价值"
            value={`$${evalRes.postValue.toFixed(2)}`}
            hint={`现价 $${analysis.spotPost.toFixed(2)} · IV ${(input.ivPost * 100).toFixed(0)}%`}
          />
          <MetricCard
            label="财报后净盈亏"
            value={fmtSignedUsd(evalRes.postEarningsPnl)}
            hint={`收益率 ${roiPct >= 0 ? '+' : ''}${roiPct.toFixed(1)}%`}
            tone={evalRes.postEarningsPnl > 0.25 ? 'positive' : evalRes.postEarningsPnl >= 0 ? 'warning' : 'danger'}
          />
          <MetricCard
            label="净 Vega / 净 Theta"
            value={`${evalRes.netVega.toFixed(3)} / ${analysis.netThetaDay.toFixed(3)}`}
            hint="每 +1% IV 敞口 · 每日时间损耗"
            tone={Math.abs(evalRes.netVega) < 0.01 ? 'positive' : 'neutral'}
          />
        </div>

        <div className="compare-grid">
          <div className="compare-card">
            <strong style={{ fontSize: '0.9rem', display: 'block', marginBottom: '0.45rem' }}>
              财报夜损益拆解（方向 vs 时间 vs 波动率暴跌）
            </strong>
            <div className="chart-frame">
              <BarChartSvg
                height={240}
                yFormat={(v) => fmtSignedUsd(v)}
                ariaLabel="财报夜 Delta Gamma Theta Vega 盈亏归因柱状图"
                items={[
                  { label: 'Delta+Gamma', subLabel: '方向与凸性', value: analysis.deltaPnl + analysis.gammaPnl, color: 'var(--accent-primary)' },
                  { label: 'Theta 损耗', subLabel: '过夜时间', value: analysis.thetaPnl, color: 'var(--accent-warning)' },
                  { label: 'Vega 暴击', subLabel: `${((input.ivPost - input.ivPre) * 100).toFixed(0)}% IV`, value: analysis.vegaPnl, color: 'var(--accent-danger)' },
                  { label: '高阶交叉', subLabel: '二阶以上', value: analysis.crossResidual, color: 'var(--ink-muted)' },
                  { label: '实际净盈亏', subLabel: 'BSM 精确值', value: analysis.exactPnl, color: analysis.exactPnl >= 0 ? 'var(--accent-positive)' : 'var(--accent-danger)' },
                ]}
              />
            </div>
          </div>

          <div className="compare-card">
            <strong style={{ fontSize: '0.9rem', display: 'block', marginBottom: '0.45rem' }}>
              不同财报涨跌幅下的净盈亏对比（单腿 Call vs 牛市价差）
            </strong>
            <div className="chart-frame">
              <LineChartSvg
                height={240}
                series={[
                  {
                    id: 'single-call',
                    label: `单腿 Call (K=${input.strike})`,
                    color: 'var(--accent-danger)',
                    values: analysis.singleCallCurve,
                    dashed: input.strategy === 'bull-call-spread',
                    strokeWidth: input.strategy === 'long-call' ? 2.6 : 1.8,
                  },
                  {
                    id: 'bull-spread',
                    label: `牛市价差 (${input.strike}/${analysis.upperStrike})`,
                    color: 'var(--accent-positive)',
                    values: analysis.spreadCurve,
                    dashed: input.strategy === 'long-call',
                    strokeWidth: input.strategy === 'bull-call-spread' ? 2.6 : 1.8,
                  },
                ]}
                horizontalGuides={[{ y: 0, label: '保本线 $0', color: 'var(--chart-axis)' }]}
                verticalGuides={[
                  {
                    xIndex: Math.max(0, Math.min(analysis.movePcts.length - 1, currentMoveIndex)),
                    label: `当前 ${input.spotMovePct >= 0 ? '+' : ''}${(input.spotMovePct * 100).toFixed(1)}%`,
                    color: 'var(--accent-primary)',
                  },
                ]}
                xLabels={(idx, total) => {
                  const pct = -15 + (30 * idx) / Math.max(1, total - 1);
                  return `${pct >= 0 ? '+' : ''}${pct.toFixed(0)}%`;
                }}
                yFormat={(v) => fmtSignedUsd(v, 1)}
                ariaLabel="不同财报跳空幅度下单腿与价差盈亏曲线对比"
              />
              <div className="chart-legend">
                <span className="legend-item">
                  <span className="legend-swatch" style={{ background: 'var(--accent-danger)' }} />
                  <span>单腿 Call (K={input.strike})</span>
                </span>
                <span className="legend-item">
                  <span className="legend-swatch" style={{ background: 'var(--accent-positive)' }} />
                  <span>牛市价差 ({input.strike}/{analysis.upperStrike})</span>
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="sim-insight">
          <strong>财报夜直觉解读：</strong>
          当前条件下，方向和凸性帮你赚了 <code>{fmtSignedUsd(analysis.deltaPnl + analysis.gammaPnl)}</code>，
          但波动率下跌 <code>{((input.ivPost - input.ivPre) * 100).toFixed(0)}%</code> 带来了{' '}
          <code>{fmtSignedUsd(analysis.vegaPnl)}</code> 的 Vega 影响，过夜 Theta 损耗为{' '}
          <code>{fmtSignedUsd(analysis.thetaPnl)}</code>。
          {input.strategy === 'long-call' && evalRes.postEarningsPnl < 0
            ? ' 虽然方向猜对了，但你买进了高昂的事件波动率溢价，最终净亏！试着把策略切换为「牛市看涨价差」或使用上方预设观察对比。'
            : ' 垂直价差通过“卖出高行权价 Call”大幅抵消了净 Vega 敞口，让你在不靠赌极端暴涨的前提下把温和看涨转化为实打实的盈利。'}
          {' '}注：柱状图里的“高阶交叉 (二阶以上)”是股价大幅跳空叠加 IV 腰斩时，Vega 与 Delta 联动产生的余项（
          <code>{fmtSignedUsd(analysis.crossResidual)}</code>）。
        </div>

        <ChallengeCard
          courseSlug="options-intuition"
          lessonId={CHALLENGE_META.lessonId}
          challengeId={CHALLENGE_META.challengeId}
          title={CHALLENGE_META.title}
          goal={CHALLENGE_META.goal}
          isSolved={evalRes.isSolved}
          hint={CHALLENGE_META.hint}
          insightSummary={CHALLENGE_META.insightSummary}
          checklist={evalRes.checklist}
          progressLabel={evalRes.progressLabel}
          onResetChallenge={() => setInput(createL06DefaultChallengeInput())}
        />
      </div>
    </section>
  );
}
