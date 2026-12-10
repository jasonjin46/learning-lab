import { useEffect, useMemo, useState } from 'react';
import { Pause, Play, RotateCcw, SkipForward } from 'lucide-react';
import {
  simulateFactorPortfolio,
  type FactorMacroScenario,
} from '../math/factorInvesting';
import {
  createL08DefaultChallengeInput,
  evaluateL08Challenge,
  INVESTING_CHALLENGES,
  type L08ChallengeInput,
} from '../math/challenges';
import { ChallengeCard } from '../../../shell/ui/ChallengeCard';
import { MetricCard } from '../../../shell/ui/MetricCard';
import { SliderControl } from '../../../shell/ui/SliderControl';
import { BarChartSvg, LineChartSvg } from '../../../shell/ui/SvgChart';

const CHALLENGE_META = INVESTING_CHALLENGES.find(
  (c) => c.challengeId === 'ch-08-factor-winter-survival',
)!;

const SCENARIO_OPTIONS: Array<{ id: FactorMacroScenario; label: string }> = [
  { id: 'value-winter-10y', label: '7 年因子寒冬 + 后期均值回归' },
  { id: 'long-run-equilibrium', label: '长期平衡温和周期' },
  { id: 'value-rebound', label: '价值小盘强反弹期' },
];

export function Sim08FactorInvesting() {
  const [config, setConfig] = useState<L08ChallengeInput>(() => createL08DefaultChallengeInput());
  const [scrubYear, setScrubYear] = useState<number>(12);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  const sim = useMemo(() => simulateFactorPortfolio(config), [config]);
  const evaluation = useMemo(() => evaluateL08Challenge(config), [config]);
  const maxYear = sim.points.length - 1; // 12

  useEffect(() => {
    if (!isPlaying) return;
    if (scrubYear >= maxYear) {
      setIsPlaying(false);
      return;
    }
    const id = window.setTimeout(() => {
      setScrubYear((y) => Math.min(maxYear, y + 1));
    }, 400);
    return () => window.clearTimeout(id);
  }, [isPlaying, scrubYear, maxYear]);

  const visiblePoints = sim.points.slice(0, Math.min(scrubYear, maxYear) + 1);
  const currentPoint = sim.points[Math.min(scrubYear, maxYear)];

  const attrBars = [
    {
      label: '市场 Beta',
      value: Number(sim.attribution.marketExcessPct.toFixed(2)),
      color: 'var(--accent-primary)',
    },
    {
      label: '小盘 SMB',
      value: Number(sim.attribution.sizePremiumPct.toFixed(2)),
      color: 'var(--accent-positive)',
    },
    {
      label: '价值 HML',
      value: Number(sim.attribution.valuePremiumPct.toFixed(2)),
      color: 'var(--accent-purple)',
    },
    {
      label: '质量 Quality',
      value: Number(sim.attribution.qualityPremiumPct.toFixed(2)),
      color: 'var(--accent-positive)',
    },
    {
      label: '费率拖累',
      value: Number((-sim.attribution.feeDragPct).toFixed(2)),
      color: 'var(--accent-danger)',
    },
  ];

  const verticalGuides =
    sim.abandonYear !== null && sim.abandonYear <= scrubYear
      ? [
          {
            xIndex: sim.abandonYear,
            label: `第${sim.abandonYear}年寒冬割肉`,
            color: 'var(--accent-danger)',
          },
        ]
      : [];

  const handleReset = () => {
    setIsPlaying(false);
    setConfig(createL08DefaultChallengeInput());
    setScrubYear(12);
  };

  return (
    <section className="sim-card" aria-label="Fama-French 多因子与因子寒冬实验室">
      <div className="sim-header">
        <div className="sim-title-group">
          <span className="sim-eyebrow">INTERACTIVE LAB 08 · FAMA-FRENCH &amp; FACTOR WINTER</span>
          <h3 className="sim-title">因子归因与寒冬耐力场：为什么多数人死在均值回归前夜？</h3>
        </div>
        <span className={`badge ${sim.didInvestorAbandon ? 'badge-warn' : 'badge-verified'}`}>
          {sim.didInvestorAbandon
            ? `第 ${sim.abandonYear} 年忍痛割肉`
            : '全程坚守因子纪律'}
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
          默认是一个 <code>85 bps</code> 高费率、把「小盘因子载荷 (SMB, s)」与「价值因子载荷 (HML, h)」拉满到 1.00 的组合——第 3 年就触发 12% 止损割肉，错失第 8–12 年强反弹！
          试着把两者降回 0.25–0.45，加上「盈利质量载荷 (Quality, q)」，压低「Smart Beta 基金年费率」并提高「心理忍耐底线（相对大盘最大跑输阈值）」来通关。
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'center' }}>
          <span style={{ fontSize: '0.79rem', fontWeight: 600, color: 'var(--ink-muted)' }}>
            因子周期剧本：
          </span>
          <div className="pill-group" role="group" aria-label="因子周期剧本切换">
            {SCENARIO_OPTIONS.map((s) => (
              <button
                key={s.id}
                type="button"
                className={`pill-btn ${config.scenario === s.id ? 'active' : ''}`}
                onClick={() => setConfig((c) => ({ ...c, scenario: s.id }))}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        <div className="sim-controls-grid">
          <SliderControl
            id="sim08-smb"
            label="小盘因子载荷 (SMB, s)"
            value={Number(config.betaSize.toFixed(2))}
            min={-0.2}
            max={1.0}
            step={0.05}
            formatValue={(v) => v.toFixed(2)}
            helpText="正值代表偏向小盘股，波动与追踪误差同步放大"
            onChange={(v) => setConfig((c) => ({ ...c, betaSize: v }))}
          />
          <SliderControl
            id="sim08-hml"
            label="价值因子载荷 (HML, h)"
            value={Number(config.betaValue.toFixed(2))}
            min={-0.2}
            max={1.0}
            step={0.05}
            formatValue={(v) => v.toFixed(2)}
            helpText="高账面市值比（便宜股）敞口，易遇多年成长股碾压"
            onChange={(v) => setConfig((c) => ({ ...c, betaValue: v }))}
          />
          <SliderControl
            id="sim08-qual"
            label="盈利质量载荷 (Quality, q)"
            value={Number(config.betaQuality.toFixed(2))}
            min={0}
            max={0.6}
            step={0.05}
            formatValue={(v) => v.toFixed(2)}
            helpText="稳健盈利因子常与价值互补，能缓解寒冬回撤"
            onChange={(v) => setConfig((c) => ({ ...c, betaQuality: v }))}
          />
          <SliderControl
            id="sim08-fee"
            label="Smart Beta 基金年费率"
            value={Math.round(config.annualFeeRate * 10000)}
            min={5}
            max={120}
            step={5}
            formatValue={(v) => `${v} bps (${(v / 100).toFixed(2)}%)`}
            helpText="费率太高会直接吃掉小盘与价值溢价"
            onChange={(v) => setConfig((c) => ({ ...c, annualFeeRate: v / 10000 }))}
          />
          <SliderControl
            id="sim08-pain"
            label="心理忍耐底线（相对大盘最大跑输阈值）"
            value={Math.round(config.abandonmentPainThreshold * 100)}
            min={8}
            max={45}
            step={1}
            formatValue={(v) => `跑输 ${v}% 投降`}
            helpText="低于此忍受限度就割肉换回大盘指数，锁死亏损"
            onChange={(v) => setConfig((c) => ({ ...c, abandonmentPainThreshold: v / 100 }))}
          />
          <SliderControl
            id="sim08-mkt"
            label="市场 Beta 载荷 (RM-RF, b)"
            value={Number(config.betaMarket.toFixed(2))}
            min={0.7}
            max={1.2}
            step={0.05}
            formatValue={(v) => v.toFixed(2)}
            helpText="1.00 代表与全市场大盘维持同等市场敞口"
            onChange={(v) => setConfig((c) => ({ ...c, betaMarket: v }))}
          />
        </div>

        {/* Step playback */}
        <div
          style={{
            background: 'var(--bg-subtle)',
            border: '1px solid var(--border-subtle)',
            borderRadius: 'var(--radius-md)',
            padding: '0.75rem 1rem',
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '0.6rem',
          }}
        >
          <span style={{ fontSize: '0.84rem', fontWeight: 700 }}>
            12 年周期回放：当前第 {currentPoint.year} 年（相对大盘回撤 -
            {currentPoint.cumulativeRelativeDrawdownPct.toFixed(1)}%）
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
                  if (scrubYear >= maxYear) setScrubYear(0);
                  setIsPlaying(true);
                }}
              >
                <Play size={13} />
                <span>{scrubYear >= maxYear ? '逐年重放寒冬' : '继续播放'}</span>
              </button>
            )}
            <button
              type="button"
              className="btn btn-sm btn-secondary"
              disabled={scrubYear >= maxYear}
              onClick={() => {
                setIsPlaying(false);
                setScrubYear((y) => Math.min(maxYear, y + 1));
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
                setScrubYear(maxYear);
              }}
            >
              <RotateCcw size={13} />
              <span>第 12 年终局</span>
            </button>
          </div>
        </div>

        <div className="sim-metrics-grid">
          <MetricCard
            label="年化跟踪误差 (TE)"
            value={`${sim.trackingErrorAnnualPct.toFixed(2)}%`}
            hint={`遭遇 ≥3 年连续跑输概率约 ${sim.multiYearWinterProbPct.toFixed(0)}%`}
            tone={sim.trackingErrorAnnualPct <= 6.5 ? 'positive' : 'danger'}
          />
          <MetricCard
            label="平衡态年化预期超额"
            value={`+${sim.attribution.totalExpectedExcessPct.toFixed(2)}%`}
            hint={`市场大盘基准超额：+5.16%`}
            tone="neutral"
          />
          <MetricCard
            label="严守纪律 12 年终值"
            value={`$${Math.round(sim.disciplinedTerminalWealth).toLocaleString('en-US')}`}
            hint={`纯大盘指数终值：$${Math.round(sim.marketTerminalWealth).toLocaleString('en-US')}`}
            tone={
              sim.disciplinedTerminalWealth > sim.marketTerminalWealth ? 'positive' : 'neutral'
            }
          />
          <MetricCard
            label="实际行为终值 & 割肉损失"
            value={`$${Math.round(sim.behavioralTerminalWealth).toLocaleString('en-US')}`}
            hint={
              sim.abandonmentPenaltyDollars > 0
                ? `中途割肉踏空损失 $${Math.round(sim.abandonmentPenaltyDollars).toLocaleString('en-US')}`
                : '零行为割肉损失'
            }
            tone={sim.didInvestorAbandon ? 'danger' : 'positive'}
          />
        </div>

        <div className="compare-grid" style={{ margin: 0 }}>
          <div className="chart-frame">
            <div style={{ fontSize: '0.82rem', fontWeight: 700, marginBottom: '0.35rem' }}>
              12 年财富对比：全程坚守 vs 寒冬割肉 vs 宽基大盘
            </div>
            <LineChartSvg
              height={245}
              series={[
                {
                  id: 'disciplined',
                  label: '全程坚守因子组合',
                  color: 'var(--accent-positive)',
                  values: visiblePoints.map((p) => p.disciplinedFactorWealth100k),
                  strokeWidth: 2.5,
                },
                {
                  id: 'behavioral',
                  label: '实际投资者（含割肉行为）',
                  color: 'var(--accent-danger)',
                  values: visiblePoints.map((p) => p.behavioralAbandonWealth100k),
                  strokeWidth: 2.3,
                },
                {
                  id: 'market',
                  label: '纯大盘基准',
                  color: 'var(--accent-primary)',
                  values: visiblePoints.map((p) => p.marketWealth100k),
                  strokeWidth: 1.8,
                  dashed: true,
                },
              ]}
              verticalGuides={verticalGuides}
              xLabels={(idx) => `第${visiblePoints[idx]?.year ?? idx}年`}
              yFormat={(v) => `$${(v / 1000).toFixed(0)}k`}
              ariaLabel="因子寒冬坚守与割肉财富轨迹图"
            />
            <div className="chart-legend">
              <span className="legend-item">
                <span className="legend-swatch" style={{ background: 'var(--accent-positive)' }} />
                全程坚守 (${Math.round(currentPoint.disciplinedFactorWealth100k).toLocaleString('en-US')})
              </span>
              <span className="legend-item">
                <span className="legend-swatch" style={{ background: 'var(--accent-danger)' }} />
                实际行为 (${Math.round(currentPoint.behavioralAbandonWealth100k).toLocaleString('en-US')})
              </span>
              <span className="legend-item">
                <span className="legend-swatch" style={{ background: 'var(--accent-primary)' }} />
                大盘基准 (${Math.round(currentPoint.marketWealth100k).toLocaleString('en-US')})
              </span>
            </div>
          </div>

          <div className="chart-frame">
            <div style={{ fontSize: '0.82rem', fontWeight: 700, marginBottom: '0.35rem' }}>
              长期预期年化超额收益归因拆解（%/年）
            </div>
            <BarChartSvg
              height={245}
              items={attrBars}
              yFormat={(v) => `${v >= 0 ? '+' : ''}${v.toFixed(1)}%`}
              ariaLabel="Fama-French 多因子超额收益拆解柱状图"
            />
          </div>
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
