import { useEffect, useMemo, useState } from 'react';
import { Pause, Play, RotateCcw, ShieldCheck, SkipForward } from 'lucide-react';
import {
  simulateRebalancing,
  type RebalancePolicy,
  type RebalanceRegime,
} from '../math/rebalancing';
import {
  createL06DefaultChallengeInput,
  evaluateL06Challenge,
  INVESTING_CHALLENGES,
  type L06ChallengeInput,
} from '../math/challenges';
import { ChallengeCard } from '../../../shell/ui/ChallengeCard';
import { MetricCard } from '../../../shell/ui/MetricCard';
import { SliderControl } from '../../../shell/ui/SliderControl';
import { LineChartSvg } from '../../../shell/ui/SvgChart';

const CHALLENGE_META = INVESTING_CHALLENGES.find(
  (c) => c.challengeId === 'ch-06-rebalance-drift-control',
)!;

const POLICY_OPTIONS: Array<{ id: RebalancePolicy; label: string }> = [
  { id: 'never', label: '躺平不平衡' },
  { id: 'annual', label: '每年底再平衡' },
  { id: 'quarterly', label: '每季度再平衡' },
  { id: 'band-5', label: '±5% 阈值触发' },
  { id: 'band-10', label: '±10% 阈值触发' },
];

const REGIME_OPTIONS: Array<{ id: RebalanceRegime; label: string }> = [
  { id: 'historical-2002-2022', label: '2002–2022 历史周期' },
  { id: 'mean-reverting-chop', label: '剧烈震荡拉锯市' },
  { id: 'trending-bull', label: '单边长牛慢涨市' },
];

export function Sim06Rebalancing() {
  const [config, setConfig] = useState<L06ChallengeInput>(() => createL06DefaultChallengeInput());
  const [scrubYear, setScrubYear] = useState<number>(20);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  const evaluation = useMemo(() => evaluateL06Challenge(config), [config]);
  const displaySim = useMemo(() => simulateRebalancing(config), [config]);
  const totalYears = displaySim.points.length - 1; // 20 years

  useEffect(() => {
    if (!isPlaying) return;
    if (scrubYear >= totalYears) {
      setIsPlaying(false);
      return;
    }
    const id = window.setTimeout(() => {
      setScrubYear((y) => Math.min(totalYears, y + 1));
    }, 340);
    return () => window.clearTimeout(id);
  }, [isPlaying, scrubYear, totalYears]);

  const currentPoint = displaySim.points[Math.min(scrubYear, totalYears)];
  const visiblePoints = displaySim.points.slice(0, Math.min(scrubYear, totalYears) + 1);

  const ddSavedPp = Math.max(
    0,
    displaySim.driftingMaxDrawdownPct - displaySim.maxDrawdownPct,
  );
  const calendarYear = 2002 + currentPoint.year;

  const handleReset = () => {
    setIsPlaying(false);
    setConfig(createL06DefaultChallengeInput());
    setScrubYear(20);
  };

  return (
    <section className="sim-card" aria-label="资产再平衡与权重漂移实验室">
      <div className="sim-header">
        <div className="sim-title-group">
          <span className="sim-eyebrow">INTERACTIVE LAB 06 · REBALANCING &amp; DRIFT CONTROL</span>
          <h3 className="sim-title">权重漂移追踪器：看懂“躺平 60/40”如何悄悄变成高危仓位</h3>
        </div>
        <span className="badge badge-info">
          {config.regime === 'historical-2002-2022'
            ? '2002–2022 风格路径'
            : config.regime === 'mean-reverting-chop'
              ? '震荡红利区'
              : '单边趋势拖累区'}
        </span>
      </div>

      <div className="sim-body">
        <div
          style={{
            padding: '0.58rem 0.88rem',
            borderRadius: 'var(--radius-md)',
            background: 'var(--accent-primary-soft)',
            fontSize: '0.82rem',
            color: 'var(--ink-secondary)',
            lineHeight: 1.58,
          }}
        >
          <strong style={{ color: 'var(--accent-primary)' }}>推荐先这样玩：</strong>
          默认处于「躺平不平衡」的 60/40 组合——拖动「拖动观测任意年份状态」滑块或点「重播 20 年漂移」，你会看到 2006 年股票占比漂到 71%+，2022 年漂到近 74%（零新增资金更飙至 76%）。
          再切到「每年底再平衡」或「±5% 阈值触发」，并打开「优先用新增现金流买入低配资产（免卖股省税费）」按钮完成闯关！
        </div>

        {/* Scenario & Policy Controls */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'center' }}>
            <span style={{ fontSize: '0.79rem', fontWeight: 600, color: 'var(--ink-muted)' }}>
              市场环境：
            </span>
            <div className="pill-group" role="group" aria-label="市场环境切换">
              {REGIME_OPTIONS.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  className={`pill-btn ${config.regime === r.id ? 'active' : ''}`}
                  onClick={() => setConfig((c) => ({ ...c, regime: r.id }))}
                >
                  {r.label}
                </button>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'center' }}>
            <span style={{ fontSize: '0.79rem', fontWeight: 600, color: 'var(--ink-muted)' }}>
              再平衡纪律：
            </span>
            <div className="pill-group" role="group" aria-label="再平衡纪律选择">
              {POLICY_OPTIONS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  className={`pill-btn ${config.policy === p.id ? 'active' : ''}`}
                  onClick={() => setConfig((c) => ({ ...c, policy: p.id }))}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="sim-controls-grid">
          <SliderControl
            id="sim06-target-eq"
            label="目标股票占比"
            value={Math.round(config.targetEquityWeight * 100)}
            min={20}
            max={90}
            step={5}
            formatValue={(v) => `${v}% 股 / ${100 - v}% 债`}
            helpText="设定好风险胃口后，再平衡负责把仓位锁死在附近"
            onChange={(v) => setConfig((c) => ({ ...c, targetEquityWeight: v / 100 }))}
          />
          <SliderControl
            id="sim06-cashflow"
            label="每年新增储蓄投入"
            value={config.annualCashFlow}
            min={0}
            max={12000}
            step={1000}
            formatValue={(v) => `$${v.toLocaleString('en-US')}/年`}
            helpText="新工资现金流可用来直接买入跌出来的低配资产"
            onChange={(v) => setConfig((c) => ({ ...c, annualCashFlow: v }))}
          />
          <SliderControl
            id="sim06-friction"
            label="卖出交易与资本利得税摩擦"
            value={Number((config.sellFrictionRate * 100).toFixed(1))}
            min={0}
            max={3.0}
            step={0.2}
            formatValue={(v) => `${v.toFixed(1)}%`}
            helpText="应税账户频卖高涨资产会触发税单与滑点"
            onChange={(v) => setConfig((c) => ({ ...c, sellFrictionRate: v / 100 }))}
          />
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.55rem', alignItems: 'center' }}>
          <button
            type="button"
            className={`toggle-chip ${config.useCashFlowRebalancing ? 'positive-on' : ''}`}
            aria-pressed={config.useCashFlowRebalancing}
            onClick={() =>
              setConfig((c) => ({ ...c, useCashFlowRebalancing: !c.useCashFlowRebalancing }))
            }
          >
            <ShieldCheck size={15} />
            <span>优先用新增现金流买入低配资产（免卖股省税费）</span>
          </button>
        </div>

        {/* Year Scrubber & Step Playback */}
        <div
          style={{
            background: 'var(--bg-subtle)',
            border: '1px solid var(--border-subtle)',
            borderRadius: 'var(--radius-md)',
            padding: '0.8rem 1rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.55rem',
          }}
        >
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '0.5rem',
            }}
          >
            <span style={{ fontSize: '0.84rem', fontWeight: 700, color: 'var(--ink-primary)' }}>
              时间轴步进观测：第 {currentPoint.year} 年
              {config.regime === 'historical-2002-2022' ? `（对应 ${calendarYear} 年）` : ''}
            </span>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
              {isPlaying ? (
                <button
                  type="button"
                  className="btn btn-sm btn-secondary"
                  onClick={() => setIsPlaying(false)}
                >
                  <Pause size={13} />
                  <span>暂停</span>
                </button>
              ) : (
                <button
                  type="button"
                  className="btn btn-sm btn-primary"
                  onClick={() => {
                    if (scrubYear >= totalYears) setScrubYear(0);
                    setIsPlaying(true);
                  }}
                >
                  <Play size={13} />
                  <span>{scrubYear >= totalYears ? '重播 20 年漂移' : '继续播放'}</span>
                </button>
              )}
              <button
                type="button"
                className="btn btn-sm btn-secondary"
                disabled={scrubYear >= totalYears}
                onClick={() => {
                  setIsPlaying(false);
                  setScrubYear((y) => Math.min(totalYears, y + 1));
                }}
              >
                <SkipForward size={13} />
                <span>+1 年</span>
              </button>
              <button
                type="button"
                className="btn btn-sm btn-ghost"
                onClick={() => {
                  setIsPlaying(false);
                  setScrubYear(totalYears);
                }}
              >
                <RotateCcw size={13} />
                <span>看第 20 年全貌</span>
              </button>
            </div>
          </div>
          <SliderControl
            id="sim06-year-scrubber"
            label="拖动观测任意年份状态"
            value={scrubYear}
            min={0}
            max={totalYears}
            step={1}
            formatValue={(v) =>
              config.regime === 'historical-2002-2022' ? `第 ${v} 年 (${2002 + v})` : `第 ${v} 年`
            }
            onChange={(v) => {
              setIsPlaying(false);
              setScrubYear(v);
            }}
          />
        </div>

        <div className="sim-metrics-grid">
          <MetricCard
            label="当前股票实际权重"
            value={`${(currentPoint.equityWeight * 100).toFixed(1)}%`}
            hint={`躺平对照：${(currentPoint.driftingEquityWeight * 100).toFixed(1)}%（目标 ${(config.targetEquityWeight * 100).toFixed(0)}%）`}
            tone={
              Math.abs(currentPoint.equityWeight - config.targetEquityWeight) <= 0.06
                ? 'positive'
                : 'warning'
            }
          />
          <MetricCard
            label="当前策略期末净值"
            value={`$${Math.round(displaySim.terminalWealth).toLocaleString('en-US')}`}
            hint={`年化 ${displaySim.cagrPct.toFixed(2)}% vs 躺平 ${displaySim.driftingCagrPct.toFixed(2)}%`}
            tone={displaySim.rebalanceBonusCagrPct >= 0 ? 'positive' : 'neutral'}
          />
          <MetricCard
            label="危机期最大回撤"
            value={`-${displaySim.maxDrawdownPct.toFixed(1)}%`}
            hint={`躺平最大回撤：-${displaySim.driftingMaxDrawdownPct.toFixed(1)}%（减震 ${ddSavedPp.toFixed(1)} 个百分点）`}
            tone={ddSavedPp >= 2.5 ? 'positive' : displaySim.maxDrawdownPct > 28 ? 'danger' : 'warning'}
          />
          <MetricCard
            label="20年总换手率 & 税费"
            value={`${displaySim.totalTurnoverPct.toFixed(1)}%`}
            hint={`累计交易/税负成本 $${Math.round(displaySim.totalTaxAndTradeCostDollars).toLocaleString('en-US')}`}
            tone={displaySim.totalTurnoverPct <= 65 ? 'positive' : 'warning'}
          />
        </div>

        {/* Dual Charts: Wealth Trajectory + Equity Weight Drift */}
        <div className="compare-grid" style={{ margin: 0 }}>
          <div className="chart-frame">
            <div style={{ fontSize: '0.82rem', fontWeight: 700, marginBottom: '0.35rem' }}>
              组合净值对比（当前纪律 vs 躺平不平衡）
            </div>
            <LineChartSvg
              height={240}
              series={[
                {
                  id: 'rebalanced',
                  label: '当前再平衡策略',
                  color: 'var(--accent-primary)',
                  values: visiblePoints.map((p) => p.wealth),
                  strokeWidth: 2.5,
                },
                {
                  id: 'drifting',
                  label: '躺平放任漂移',
                  color: 'var(--accent-warning)',
                  values: visiblePoints.map((p) => p.driftingWealth),
                  strokeWidth: 2,
                  dashed: true,
                },
              ]}
              xLabels={(idx) =>
                config.regime === 'historical-2002-2022'
                  ? `${2002 + (visiblePoints[idx]?.year ?? idx)}`
                  : `${visiblePoints[idx]?.year ?? idx}年`
              }
              yFormat={(v) => `$${(v / 1000).toFixed(0)}k`}
              ariaLabel="再平衡与躺平净值曲线对比"
            />
            <div className="chart-legend">
              <span className="legend-item">
                <span className="legend-swatch" style={{ background: 'var(--accent-primary)' }} />
                当前再平衡净值 (${Math.round(currentPoint.wealth).toLocaleString('en-US')})
              </span>
              <span className="legend-item">
                <span className="legend-swatch" style={{ background: 'var(--accent-warning)' }} />
                躺平放任漂移 (${Math.round(currentPoint.driftingWealth).toLocaleString('en-US')})
              </span>
            </div>
          </div>

          <div className="chart-frame">
            <div style={{ fontSize: '0.82rem', fontWeight: 700, marginBottom: '0.35rem' }}>
              股票权重漂移轨迹（目标线 {(config.targetEquityWeight * 100).toFixed(0)}%）
            </div>
            <LineChartSvg
              height={240}
              yMin={20}
              yMax={90}
              horizontalGuides={[
                {
                  y: config.targetEquityWeight * 100,
                  label: `目标 ${(config.targetEquityWeight * 100).toFixed(0)}%`,
                  color: 'var(--accent-positive)',
                },
              ]}
              series={[
                {
                  id: 'eq-weight-reb',
                  label: '当前策略股票权重',
                  color: 'var(--accent-positive)',
                  values: visiblePoints.map((p) => p.equityWeight * 100),
                  strokeWidth: 2.5,
                },
                {
                  id: 'eq-weight-drift',
                  label: '躺平漂移股票权重',
                  color: 'var(--accent-danger)',
                  values: visiblePoints.map((p) => p.driftingEquityWeight * 100),
                  strokeWidth: 2,
                  dashed: true,
                },
              ]}
              xLabels={(idx) =>
                config.regime === 'historical-2002-2022'
                  ? `${2002 + (visiblePoints[idx]?.year ?? idx)}`
                  : `${visiblePoints[idx]?.year ?? idx}年`
              }
              yFormat={(v) => `${v.toFixed(0)}%`}
              ariaLabel="股票权重漂移轨迹图"
            />
            <div className="chart-legend">
              <span className="legend-item">
                <span className="legend-swatch" style={{ background: 'var(--accent-positive)' }} />
                当前策略股票占比 {(currentPoint.equityWeight * 100).toFixed(1)}%
              </span>
              <span className="legend-item">
                <span className="legend-swatch" style={{ background: 'var(--accent-danger)' }} />
                躺平漂移占比 {(currentPoint.driftingEquityWeight * 100).toFixed(1)}%
              </span>
            </div>
          </div>
        </div>

        <div className="sim-insight">
          <strong>当前环境数学洞察：</strong>
          {config.regime === 'mean-reverting-chop' ? (
            <>
              在剧烈震荡拉锯市里，再平衡捕获了显著的“高抛低吸红利”：年化收益率比躺平高出{' '}
              <strong>
                {displaySim.rebalanceBonusCagrPct >= 0 ? '+' : ''}
                {displaySim.rebalanceBonusCagrPct.toFixed(2)}%
              </strong>
              ，同时还把年化波动率压低至 <strong>{displaySim.annualVolatilityPct.toFixed(1)}%</strong>。
            </>
          ) : config.regime === 'trending-bull' ? (
            <>
              在单边慢牛里，频繁把涨多的股票卖掉补债券会产生轻微“趋势拖累”（年化差{' '}
              <strong>{displaySim.rebalanceBonusCagrPct.toFixed(2)}%</strong>），但它换来的是把最大偏离严格锁在{' '}
              <strong>{displaySim.maxEquityDriftFromTargetPct.toFixed(1)} 个百分点</strong>内，守住防震底线。
            </>
          ) : (
            <>
              在 2002–2022 完整牛熊弧线上，躺平 60/40 的股票占比一路漂移到{' '}
              <strong>{displaySim.driftingFinalEquityWeightPct.toFixed(1)}%</strong>，危机回撤深达{' '}
              <strong>-{displaySim.driftingMaxDrawdownPct.toFixed(1)}%</strong>；开启再平衡后已减震{' '}
              <strong>{ddSavedPp.toFixed(1)} 个百分点</strong>（若切到“震荡市”还可看收益红利{' '}
              <strong>
                {evaluation.chopResult.rebalanceBonusCagrPct >= 0 ? '+' : ''}
                {evaluation.chopResult.rebalanceBonusCagrPct.toFixed(2)}%/年
              </strong>
              ）。
            </>
          )}
        </div>

        <ChallengeCard
          courseSlug="investing-and-allocation"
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
