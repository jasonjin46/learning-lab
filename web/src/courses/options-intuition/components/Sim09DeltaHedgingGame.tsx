import { useEffect, useMemo, useState } from 'react';
import { FastForward, Pause, Play, RotateCcw, StepForward } from 'lucide-react';
import { ChallengeCard } from '../../../shell/ui/ChallengeCard';
import { MetricCard } from '../../../shell/ui/MetricCard';
import { SliderControl } from '../../../shell/ui/SliderControl';
import { LineChartSvg } from '../../../shell/ui/SvgChart';
import {
  createL09DefaultChallengeInput,
  evaluateL09Challenge,
  OPTIONS_CHALLENGES,
  type L09ChallengeInput,
} from '../math/challenges';
import {
  type HedgingScenario,
  type RebalanceMode,
  simulateDeltaHedging,
} from '../math/deltaHedging';

const CHALLENGE_META = OPTIONS_CHALLENGES[8];

const SCENARIO_LABELS: Record<HedgingScenario, string> = {
  'choppy-high-rv': '剧烈震荡 (高 RV)',
  'calm-low-rv': '风平浪静 (低 RV)',
  'crash-gap': '黑天鹅跳空暴跌',
  'steady-trend': '单边慢牛趋势',
};

const REBALANCE_LABELS: Record<RebalanceMode, string> = {
  unhedged: '不对冲 (裸持)',
  'every-step': '每步机械对冲',
  'every-3-steps': '每 3 步对冲',
  'delta-band': 'Delta 带宽对冲',
};

const PRESETS: Array<{
  id: string;
  label: string;
  apply: () => L09ChallengeInput;
}> = [
  {
    id: 'default-unhedged',
    label: '默认困境 (震荡裸拿亏租金)',
    apply: () => createL09DefaultChallengeInput(),
  },
  {
    id: 'delta-band-scalp',
    label: '带宽收割 (Delta-Band 通关)',
    apply: () => ({
      ...createL09DefaultChallengeInput(),
      rebalanceMode: 'delta-band',
      deltaBand: 0.08,
      feeBps: 5,
    }),
  },
  {
    id: 'short-vrp-calm',
    label: '卖方收租 (做空IV=30% vs RV=14%)',
    apply: () => ({
      ...createL09DefaultChallengeInput(),
      optionSide: 'short',
      scenario: 'calm-low-rv',
      impliedVol: 0.3,
      realizedVol: 0.14,
      rebalanceMode: 'delta-band',
      deltaBand: 0.08,
      feeBps: 5,
    }),
  },
  {
    id: 'fee-drag',
    label: '过度换手摩擦反噬 (90 bps)',
    apply: () => ({
      ...createL09DefaultChallengeInput(),
      rebalanceMode: 'every-step',
      feeBps: 90,
    }),
  },
  {
    id: 'crash-gap',
    label: '跳空断层测试 (Crash Gap)',
    apply: () => ({
      ...createL09DefaultChallengeInput(),
      scenario: 'crash-gap',
      rebalanceMode: 'every-step',
      feeBps: 5,
    }),
  },
];

export function Sim09DeltaHedgingGame() {
  const [input, setInput] = useState<L09ChallengeInput>(() => createL09DefaultChallengeInput());
  const [currentStep, setCurrentStep] = useState<number>(input.steps);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  const sim = useMemo(() => simulateDeltaHedging(input), [input]);
  const evalRes = useMemo(() => evaluateL09Challenge(input), [input]);

  // Clamp currentStep if steps changes
  const clampedStep = Math.max(0, Math.min(sim.steps.length - 1, currentStep));

  useEffect(() => {
    if (!isPlaying) return undefined;
    if (clampedStep >= sim.steps.length - 1) {
      setIsPlaying(false);
      return undefined;
    }
    const timer = setInterval(() => {
      setCurrentStep((prev) => {
        if (prev >= sim.steps.length - 1) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 200);
    return () => clearInterval(timer);
  }, [isPlaying, clampedStep, sim.steps.length]);

  const handleTogglePlay = () => {
    if (isPlaying) {
      setIsPlaying(false);
      return;
    }
    if (clampedStep >= sim.steps.length - 1) {
      setCurrentStep(0);
    }
    setIsPlaying(true);
  };

  const handleNextStep = () => {
    setIsPlaying(false);
    setCurrentStep((prev) => Math.min(sim.steps.length - 1, prev + 1));
  };

  const handleResetToZero = () => {
    setIsPlaying(false);
    setCurrentStep(0);
  };

  const handleJumpToEnd = () => {
    setIsPlaying(false);
    setCurrentStep(sim.steps.length - 1);
  };

  const applyPreset = (next: L09ChallengeInput) => {
    setIsPlaying(false);
    setInput(next);
    setCurrentStep(next.steps);
  };

  const activeRow = sim.steps[clampedStep] ?? sim.steps[sim.steps.length - 1];
  const visibleSteps = sim.steps.slice(0, clampedStep + 1);

  // Pad active curves up to currentStep using null/same length? LineChartSvg expects number[];
  // we slice series cleanly up to max(1, clampedStep) or show full path with vertical cursor when at end.
  // To avoid 1-point polyline, when clampedStep < 1 we pass full path faintly + vertical guide at 0.
  const spotFull = sim.steps.map((s) => s.spot);
  const hedgedFull = sim.steps.map((s) => s.cumulativeHedgedPnl);
  const unhedgedFull = sim.steps.map((s) => s.cumulativeUnhedgedPnl);
  const theoFull = sim.steps.map((s) => s.theoreticalVarPnl);

  const visibleLedgerRows = visibleSteps.slice().reverse().slice(0, 12);

  return (
    <section className="sim-card" aria-label="动态 Delta 对冲与 Gamma Scalping 游戏">
      <div className="sim-header">
        <div className="sim-title-group">
          <span className="sim-eyebrow">INTERACTIVE LAB 09 · DYNAMIC DELTA HEDGING GAME</span>
          <h3 className="sim-title">动态 Delta 对冲模拟器：收割 RV vs IV 波动率差价</h3>
        </div>
        <div className="pill-group" role="group" aria-label="对冲情景预设">
          {PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              className="pill-btn"
              onClick={() => applyPreset(p.apply())}
            >
              {p.label}
            </button>
          ))}
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => applyPreset(createL09DefaultChallengeInput())}
            title="重置回初始困境"
          >
            <RotateCcw size={13} />
            <span>重置</span>
          </button>
        </div>
      </div>

      <div className="sim-body">
        {/* Playback Toolbar */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.65rem',
            padding: '0.7rem 0.9rem',
            borderRadius: 'var(--radius-md)',
            background: 'var(--bg-subtle)',
            borderWidth: '1px',
            borderStyle: 'solid',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.45rem' }}>
            <button type="button" className="btn btn-primary btn-sm" onClick={handleTogglePlay}>
              {isPlaying ? <Pause size={14} /> : <Play size={14} />}
              <span>{isPlaying ? '暂停' : clampedStep >= sim.steps.length - 1 ? '从头播放' : '继续播放'}</span>
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={handleNextStep}
              disabled={clampedStep >= sim.steps.length - 1}
              title={clampedStep >= sim.steps.length - 1 ? '已停在第 30 步终点，请先点“回到第 0 步”' : '向后推进 1 步'}
            >
              <StepForward size={14} />
              <span>单步推进</span>
            </button>
            <button type="button" className="btn btn-secondary btn-sm" onClick={handleJumpToEnd}>
              <FastForward size={14} />
              <span>跳到终局</span>
            </button>
            <button type="button" className="btn btn-ghost btn-sm" onClick={handleResetToZero}>
              <RotateCcw size={13} />
              <span>回到第 0 步</span>
            </button>
          </div>
          <span className="badge badge-info mono">
            进度 Step {clampedStep} / {sim.steps.length - 1} · 现价 ${activeRow.spot.toFixed(2)} · 持仓股数 {activeRow.hedgeShares.toFixed(3)}
          </span>
        </div>

        {/* Scenario, Rebalance Mode, Side/Type toggles */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem', alignItems: 'center' }}>
            <span style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--ink-muted)' }}>行情路径：</span>
            <div className="pill-group" role="group" aria-label="行情路径选择">
              {(Object.keys(SCENARIO_LABELS) as HedgingScenario[]).map((sc) => (
                <button
                  key={sc}
                  type="button"
                  className={`pill-btn ${input.scenario === sc ? 'active' : ''}`}
                  onClick={() => {
                    setIsPlaying(false);
                    setInput((prev) => ({ ...prev, scenario: sc }));
                  }}
                >
                  {SCENARIO_LABELS[sc]}
                </button>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem', alignItems: 'center' }}>
            <span style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--ink-muted)' }}>对冲频率：</span>
            <div className="pill-group" role="group" aria-label="再平衡策略">
              {(Object.keys(REBALANCE_LABELS) as RebalanceMode[]).map((rm) => (
                <button
                  key={rm}
                  type="button"
                  className={`pill-btn ${input.rebalanceMode === rm ? 'active' : ''}`}
                  onClick={() => {
                    setIsPlaying(false);
                    setInput((prev) => ({ ...prev, rebalanceMode: rm }));
                  }}
                >
                  {REBALANCE_LABELS[rm]}
                </button>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem', alignItems: 'center' }}>
            <span style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--ink-muted)' }}>期权头寸：</span>
            <div className="pill-group" role="group" aria-label="期权买卖方向">
              <button
                type="button"
                className={`pill-btn ${input.optionSide === 'long' ? 'active' : ''}`}
                onClick={() => setInput((prev) => ({ ...prev, optionSide: 'long' }))}
              >
                做多期权 Long (Gamma Scalping)
              </button>
              <button
                type="button"
                className={`pill-btn ${input.optionSide === 'short' ? 'active' : ''}`}
                onClick={() => setInput((prev) => ({ ...prev, optionSide: 'short' }))}
              >
                做空期权 Short (收割 VRP)
              </button>
            </div>
            <div className="pill-group" role="group" aria-label="期权类型">
              <button
                type="button"
                className={`pill-btn ${input.optionType === 'call' ? 'active' : ''}`}
                onClick={() => setInput((prev) => ({ ...prev, optionType: 'call' }))}
              >
                Call
              </button>
              <button
                type="button"
                className={`pill-btn ${input.optionType === 'put' ? 'active' : ''}`}
                onClick={() => setInput((prev) => ({ ...prev, optionType: 'put' }))}
              >
                Put
              </button>
            </div>
          </div>
        </div>

        {/* Sliders */}
        <div className="sim-controls-grid">
          <SliderControl
            id="l09-iv"
            label="买入/卖出成交隐含波动率 (IV)"
            value={Math.round(input.impliedVol * 100)}
            min={10}
            max={60}
            step={1}
            formatValue={(v) => `${v}%`}
            helpText={`期初权利金 $${sim.initialOptionPrice.toFixed(2)}`}
            onChange={(v) => setInput((prev) => ({ ...prev, impliedVol: v / 100 }))}
          />
          <SliderControl
            id="l09-rv"
            label="市场实际已实现波动率 (RV)"
            value={Math.round(input.realizedVol * 100)}
            min={10}
            max={70}
            step={1}
            formatValue={(v) => `${v}% (实际 ${(sim.realizedVolActual * 100).toFixed(1)}%)`}
            helpText="对冲多头希望 RV > IV；卖方希望 RV < IV"
            onChange={(v) => setInput((prev) => ({ ...prev, realizedVol: v / 100 }))}
          />
          <SliderControl
            id="l09-fee"
            label="单边交易滑点与手续费 (bps)"
            value={input.feeBps}
            min={0}
            max={120}
            step={1}
            formatValue={(v) => `${v} bps (${(v / 100).toFixed(2)}%)`}
            helpText="每 100 bps = 1% 名义成交额成本"
            onChange={(v) => setInput((prev) => ({ ...prev, feeBps: v }))}
          />
          {input.rebalanceMode === 'delta-band' && (
            <SliderControl
              id="l09-band"
              label="Delta 容忍带宽阈值"
              value={Math.round(input.deltaBand * 100)}
              min={2}
              max={25}
              step={1}
              formatValue={(v) => `±${(v / 100).toFixed(2)}`}
              helpText="偏离目标 Delta 超过此值才调仓，省手续费"
              onChange={(v) => setInput((prev) => ({ ...prev, deltaBand: v / 100 }))}
            />
          )}
        </div>

        {/* Summary Metrics */}
        <div className="sim-metrics-grid">
          <MetricCard
            label={clampedStep < sim.steps.length - 1 ? `第 ${clampedStep} 步累计对冲净盈亏` : '期末对冲净盈亏'}
            value={`${activeRow.cumulativeHedgedPnl >= 0 ? '+' : ''}$${activeRow.cumulativeHedgedPnl.toFixed(2)}`}
            hint={`全期终值：${sim.hedgedPnl >= 0 ? '+' : ''}$${sim.hedgedPnl.toFixed(2)}`}
            tone={sim.hedgedPnl > 0 ? 'positive' : sim.hedgedPnl < 0 ? 'danger' : 'neutral'}
          />
          <MetricCard
            label={clampedStep < sim.steps.length - 1 ? `第 ${clampedStep} 步裸持未对冲盈亏` : '期末裸持未对冲盈亏'}
            value={`${activeRow.cumulativeUnhedgedPnl >= 0 ? '+' : ''}$${activeRow.cumulativeUnhedgedPnl.toFixed(2)}`}
            hint={`全期终值：${sim.unhedgedPnl >= 0 ? '+' : ''}$${sim.unhedgedPnl.toFixed(2)}`}
            tone={sim.unhedgedPnl >= 0 ? 'neutral' : 'warning'}
          />
          <MetricCard
            label="连续理论方差价差收益"
            value={`${sim.theoreticalVarPnl >= 0 ? '+' : ''}$${sim.theoreticalVarPnl.toFixed(2)}`}
            hint={`Gamma +$${sim.totalGammaPnl.toFixed(2)} · Theta $${sim.totalThetaDecay.toFixed(2)}`}
            tone={sim.theoreticalVarPnl > 0 ? 'positive' : 'warning'}
          />
          <MetricCard
            label="调仓次数 / 总手续费"
            value={`${sim.rebalanceCount} 次 · -$${sim.totalFees.toFixed(2)}`}
            hint={`Derman-Kamal 离散采样误差 ±$${sim.dermanKamalStdErr.toFixed(2)}`}
            tone={sim.totalFees > Math.abs(sim.theoreticalVarPnl) && sim.totalFees > 0.3 ? 'danger' : 'neutral'}
          />
        </div>

        {/* Charts */}
        <div className="compare-grid">
          <div className="compare-card">
            <strong style={{ fontSize: '0.9rem', display: 'block', marginBottom: '0.45rem' }}>
              ① 标的价格路径与期权行权价 K=${input.strike}
            </strong>
            <div className="chart-frame">
              <LineChartSvg
                height={225}
                series={[
                  {
                    id: 'spot-path',
                    label: '标的价格 S(t)',
                    color: 'var(--accent-primary)',
                    values: spotFull,
                    strokeWidth: 2.3,
                  },
                ]}
                horizontalGuides={[{ y: input.strike, label: `K=$${input.strike}`, color: 'var(--accent-warning)' }]}
                verticalGuides={[
                  {
                    xIndex: clampedStep,
                    label: `Step ${clampedStep}`,
                    color: 'var(--accent-purple)',
                  },
                ]}
                xLabels={(idx) => `t=${idx}`}
                yFormat={(v) => `$${v.toFixed(0)}`}
                ariaLabel="标的资产 30 步价格演进路径图"
              />
            </div>
          </div>

          <div className="compare-card">
            <strong style={{ fontSize: '0.9rem', display: 'block', marginBottom: '0.45rem' }}>
              ② 累计盈亏曲线：动态对冲 vs 不对冲裸持 vs 理论方差收益
            </strong>
            <div className="chart-frame">
              <LineChartSvg
                height={225}
                series={[
                  {
                    id: 'hedged-pnl',
                    label: '动态 Delta 对冲净盈亏',
                    color: 'var(--accent-positive)',
                    values: hedgedFull,
                    strokeWidth: 2.6,
                  },
                  {
                    id: 'unhedged-pnl',
                    label: '不对冲裸持盈亏',
                    color: 'var(--accent-danger)',
                    values: unhedgedFull,
                    dashed: true,
                    strokeWidth: 1.9,
                  },
                  {
                    id: 'theo-var',
                    label: '无摩擦理论方差价差',
                    color: 'var(--accent-warning)',
                    values: theoFull,
                    dashed: true,
                    strokeWidth: 1.7,
                  },
                ]}
                horizontalGuides={[{ y: 0, label: '$0', color: 'var(--chart-axis)' }]}
                verticalGuides={[
                  {
                    xIndex: clampedStep,
                    label: `Step ${clampedStep}`,
                    color: 'var(--accent-purple)',
                  },
                ]}
                xLabels={(idx) => `t=${idx}`}
                yFormat={(v) => `${v >= 0 ? '+' : ''}$${v.toFixed(1)}`}
                ariaLabel="动态对冲、不对冲与理论方差累计盈亏曲线对比"
              />
              <div className="chart-legend">
                <span className="legend-item">
                  <span className="legend-swatch" style={{ background: 'var(--accent-positive)' }} />
                  <span>动态对冲净盈亏</span>
                </span>
                <span className="legend-item">
                  <span className="legend-swatch" style={{ background: 'var(--accent-danger)' }} />
                  <span>不对冲裸持</span>
                </span>
                <span className="legend-item">
                  <span className="legend-swatch" style={{ background: 'var(--accent-warning)' }} />
                  <span>理论 (RV²−IV²) 方差收益</span>
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Step-by-Step Ledger */}
        <div>
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'baseline',
              justifyContent: 'space-between',
              gap: '0.4rem',
              marginBottom: '0.4rem',
            }}
          >
            <strong style={{ fontSize: '0.9rem' }}>
              逐日对冲台账（Gamma 收益 · Theta 租金 · 调仓摩擦 · 最近 12 步）
            </strong>
            <span style={{ fontSize: '0.74rem', color: 'var(--ink-muted)' }}>
              窄屏可左右滑动查看全列 →
            </span>
          </div>
          <div className="data-table-wrap">
            <table className="data-table" style={{ fontSize: '0.76rem' }}>
              <thead>
                <tr>
                  <th style={{ padding: '0.45rem 0.42rem' }}>步</th>
                  <th className="num" style={{ padding: '0.45rem 0.42rem' }}>现价 S</th>
                  <th className="num" style={{ padding: '0.45rem 0.42rem' }}>期权价</th>
                  <th className="num" style={{ padding: '0.45rem 0.42rem' }}>Delta</th>
                  <th className="num" style={{ padding: '0.45rem 0.42rem' }}>对冲股</th>
                  <th style={{ padding: '0.45rem 0.42rem' }}>调仓</th>
                  <th className="num" style={{ padding: '0.45rem 0.42rem' }}>Gamma</th>
                  <th className="num" style={{ padding: '0.45rem 0.42rem' }}>Theta</th>
                  <th className="num" style={{ padding: '0.45rem 0.42rem' }}>费用</th>
                  <th className="num" style={{ padding: '0.45rem 0.42rem' }}>累计 PnL</th>
                </tr>
              </thead>
              <tbody>
                {visibleLedgerRows.map((row) => (
                  <tr key={row.step}>
                    <td className="mono" style={{ padding: '0.42rem 0.42rem' }}>#{row.step}</td>
                    <td className="num" style={{ padding: '0.42rem 0.42rem' }}>${row.spot.toFixed(2)}</td>
                    <td className="num" style={{ padding: '0.42rem 0.42rem' }}>${row.optionValue.toFixed(2)}</td>
                    <td className="num" style={{ padding: '0.42rem 0.42rem' }}>{row.delta.toFixed(3)}</td>
                    <td className="num" style={{ padding: '0.42rem 0.42rem' }}>{row.hedgeShares.toFixed(3)}</td>
                    <td style={{ padding: '0.42rem 0.42rem' }}>{row.rebalanced ? '✓' : '—'}</td>
                    <td className="num" style={{ padding: '0.42rem 0.42rem' }}>{row.gammaPnl >= 0 ? '+' : ''}{row.gammaPnl.toFixed(3)}</td>
                    <td className="num" style={{ padding: '0.42rem 0.42rem' }}>{row.thetaDecay >= 0 ? '+' : ''}{row.thetaDecay.toFixed(3)}</td>
                    <td className="num" style={{ padding: '0.42rem 0.42rem' }}>-${row.feeCost.toFixed(3)}</td>
                    <td className="num" style={{ padding: '0.42rem 0.42rem', fontWeight: 700 }}>
                      {row.cumulativeHedgedPnl >= 0 ? '+' : ''}${row.cumulativeHedgedPnl.toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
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
          onResetChallenge={() => applyPreset(createL09DefaultChallengeInput())}
        />
      </div>
    </section>
  );
}
