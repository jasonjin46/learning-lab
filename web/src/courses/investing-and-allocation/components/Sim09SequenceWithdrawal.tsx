import { useEffect, useMemo, useState } from 'react';
import { Pause, Play, RotateCcw, SkipForward } from 'lucide-react';
import {
  simulateRetirementWithdrawal,
  type SequenceOrderMode,
  type WithdrawalRuleType,
} from '../math/sequenceAndWithdrawal';
import {
  createL09DefaultChallengeInput,
  evaluateL09Challenge,
  INVESTING_CHALLENGES,
  type L09ChallengeInput,
} from '../math/challenges';
import { ChallengeCard } from '../../../shell/ui/ChallengeCard';
import { MetricCard } from '../../../shell/ui/MetricCard';
import { SliderControl } from '../../../shell/ui/SliderControl';
import { LineChartSvg } from '../../../shell/ui/SvgChart';

const CHALLENGE_META = INVESTING_CHALLENGES.find(
  (c) => c.challengeId === 'ch-09-sequence-risk-guardrails',
)!;

const SEQUENCE_OPTIONS: Array<{ id: SequenceOrderMode; label: string }> = [
  { id: 'early-crash', label: '退休头3年暴跌 (顺序反转对比)' },
  { id: 'early-boom', label: '退休头3年大牛 (相同均值)' },
  { id: 'historical-1973', label: '1973 滞胀退休者 (第23年破产)' },
  { id: 'historical-1974', label: '1974 晚一年退休者 (剩遗产)' },
];

const RULE_OPTIONS: Array<{ id: WithdrawalRuleType; label: string }> = [
  { id: 'fixed-real', label: '纯固定金额 + 通胀（刚性）' },
  { id: 'dynamic-guardrail', label: '动态消费护栏（Vanguard 推荐）' },
  { id: 'fixed-percent', label: '纯固定比例（生活费随净值剧烈波动）' },
];

export function Sim09SequenceWithdrawal() {
  const [config, setConfig] = useState<L09ChallengeInput>(() => createL09DefaultChallengeInput());
  const [scrubYear, setScrubYear] = useState<number>(config.horizonYears);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  const sim = useMemo(() => simulateRetirementWithdrawal(config), [config]);
  const evaluation = useMemo(() => evaluateL09Challenge(config), [config]);

  const maxYear = sim.points.length - 1;
  const clampedScrub = Math.min(scrubYear, maxYear);

  useEffect(() => {
    setScrubYear(maxYear);
    setIsPlaying(false);
  }, [maxYear]);

  useEffect(() => {
    if (!isPlaying) return;
    if (clampedScrub >= maxYear) {
      setIsPlaying(false);
      return;
    }
    const id = window.setTimeout(() => {
      setScrubYear((y) => Math.min(maxYear, y + 1));
    }, 240);
    return () => window.clearTimeout(id);
  }, [isPlaying, clampedScrub, maxYear]);

  const visiblePoints = sim.points.slice(0, clampedScrub + 1);
  const currentPoint = sim.points[clampedScrub];

  const oppositeLabel =
    config.sequenceMode === 'early-crash'
      ? '先牛后熊（完全相同几何年化）'
      : config.sequenceMode === 'early-boom'
        ? '先熊后牛（完全相同几何年化）'
        : config.sequenceMode === 'historical-1973'
          ? '1974 晚一年退休对照'
          : '1973 早一年退休对照';

  const handleReset = () => {
    const def = createL09DefaultChallengeInput();
    setIsPlaying(false);
    setConfig(def);
    setScrubYear(def.horizonYears);
  };

  return (
    <section className="sim-card" aria-label="回报顺序风险与动态提款护栏实验室">
      <div className="sim-header">
        <div className="sim-title-group">
          <span className="sim-eyebrow">INTERACTIVE LAB 09 · SEQUENCE RISK &amp; GUARDRAILS</span>
          <h3 className="sim-title">退休提款生存沙盒：同样的年均回报，为什么换个顺序就破产？</h3>
        </div>
        <span className={`badge ${sim.depletedYear === null ? 'badge-verified' : 'badge-warn'}`}>
          {sim.depletedYear === null
            ? `${config.horizonYears} 年全程存活`
            : `第 ${sim.depletedYear} 年资金归零`}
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
          {config.sequenceMode === 'early-crash' || config.sequenceMode === 'early-boom' ? (
            <>
              蓝线与橙虚线拥有<strong>完全相同的算术均值（{sim.arithmeticMeanRealReturnPct.toFixed(2)}%）与几何年化（{sim.geometricMarketCagrPct.toFixed(2)}%）</strong>，仅涨跌顺序相反！
            </>
          ) : (
            <>
              在 1973 vs 1974 重叠历史对照中，两条路径共享绝大部分周期，仅因早一年或晚一年退休而结局悬殊！
            </>
          )}
          默认 5.2% 刚性提款在{sim.depletedYear !== null ? `第 ${sim.depletedYear} 年归零` : '高危承压'}——试着把「提款策略规则」切到「动态消费护栏（Vanguard 推荐）」，将「初始年提取率」调到 4.0%–4.3%、「退休组合股票占比」收到 45%–55% 来救活它。
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', alignItems: 'center' }}>
            <span style={{ fontSize: '0.79rem', fontWeight: 600, color: 'var(--ink-muted)' }}>
              市场涨跌顺序：
            </span>
            <div className="pill-group" role="group" aria-label="回报顺序剧本选择">
              {SEQUENCE_OPTIONS.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  className={`pill-btn ${config.sequenceMode === s.id ? 'active' : ''}`}
                  onClick={() => setConfig((c) => ({ ...c, sequenceMode: s.id }))}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', alignItems: 'center' }}>
            <span style={{ fontSize: '0.79rem', fontWeight: 600, color: 'var(--ink-muted)' }}>
              提款策略规则：
            </span>
            <div className="pill-group" role="group" aria-label="提款策略切换">
              {RULE_OPTIONS.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  className={`pill-btn ${config.ruleType === r.id ? 'active' : ''}`}
                  onClick={() => setConfig((c) => ({ ...c, ruleType: r.id }))}
                >
                  {r.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="sim-controls-grid">
          <SliderControl
            id="sim09-rate"
            label="初始年提取率"
            value={Number((config.initialWithdrawalRate * 100).toFixed(1))}
            min={2.5}
            max={7.5}
            step={0.1}
            formatValue={(v) => `${v.toFixed(1)}% ($${Math.round((config.initialPortfolio * v) / 100).toLocaleString('en-US')})`}
            helpText="超过 4.5% 在超长退休期或低回报起点下极脆弱"
            onChange={(v) => setConfig((c) => ({ ...c, initialWithdrawalRate: v / 100 }))}
          />
          <SliderControl
            id="sim09-eq"
            label="退休组合股票占比"
            value={Math.round(config.equityWeight * 100)}
            min={10}
            max={95}
            step={5}
            formatValue={(v) => `${v}% 股 / ${100 - v}% 债`}
            helpText="太保守跑不赢通胀，太激进在头三年暴跌时惨遭腰斩"
            onChange={(v) => setConfig((c) => ({ ...c, equityWeight: v / 100 }))}
          />
          <SliderControl
            id="sim09-horizon"
            label="退休提取规划年限"
            value={config.horizonYears}
            min={20}
            max={50}
            step={5}
            formatValue={(v) => `${v} 年`}
            helpText="30 年是传统退休基线，早退族（FIRE）常需看 40–50 年"
            onChange={(v) => setConfig((c) => ({ ...c, horizonYears: v }))}
          />
          <SliderControl
            id="sim09-lowyield"
            label="低利率/高估值回报逆风"
            value={Number((config.lowYieldReturnPenalty * 100).toFixed(1))}
            min={0}
            max={2.5}
            step={0.2}
            formatValue={(v) => `-${v.toFixed(1)}%/年`}
            helpText="模拟高估值或低债息起点下的长期回报下修"
            onChange={(v) => setConfig((c) => ({ ...c, lowYieldReturnPenalty: v / 100 }))}
          />
          {config.ruleType === 'dynamic-guardrail' && (
            <>
              <SliderControl
                id="sim09-floor"
                label="熊市下行护栏（每年最多削减消费）"
                value={Number((config.guardrailFloor * 100).toFixed(1))}
                min={0.5}
                max={6.0}
                step={0.5}
                formatValue={(v) => `-${v.toFixed(1)}%`}
                helpText="Vanguard 证明把下限放到 -2% 到 -2.5% 最关键"
                onChange={(v) => setConfig((c) => ({ ...c, guardrailFloor: v / 100 }))}
              />
              <SliderControl
                id="sim09-ceil"
                label="牛市上行封顶（每年最多涨消费）"
                value={Number((config.guardrailCeiling * 100).toFixed(1))}
                min={1.0}
                max={10.0}
                step={0.5}
                formatValue={(v) => `+${v.toFixed(1)}%`}
                helpText="限制牛市盲目铺张，为下一次熊市留足安全垫"
                onChange={(v) => setConfig((c) => ({ ...c, guardrailCeiling: v / 100 }))}
              />
            </>
          )}
        </div>

        {/* Year Scrubber */}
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
            提款推进到第 {currentPoint.year} 年：当期真实余额 $
            {Math.round(currentPoint.realBalance).toLocaleString('en-US')}（当年消费 $
            {Math.round(currentPoint.realSpending).toLocaleString('en-US')}）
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
                  if (clampedScrub >= maxYear) setScrubYear(0);
                  setIsPlaying(true);
                }}
              >
                <Play size={13} />
                <span>{clampedScrub >= maxYear ? '逐年演进' : '继续'}</span>
              </button>
            )}
            <button
              type="button"
              className="btn btn-sm btn-secondary"
              disabled={clampedScrub >= maxYear}
              onClick={() => {
                setIsPlaying(false);
                setScrubYear((y) => Math.min(maxYear, y + 2));
              }}
            >
              <SkipForward size={13} />
              <span>+2 年</span>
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
              <span>看第 {maxYear} 年终局</span>
            </button>
          </div>
        </div>

        <div className="sim-metrics-grid">
          <MetricCard
            label="VCMM 前瞻模型预计成功率"
            value={`${sim.estimatedSuccessProbPct}%`}
            hint={`${config.horizonYears} 年期（目标 ≥ 88%）`}
            tone={
              sim.estimatedSuccessProbPct >= 88
                ? 'positive'
                : sim.estimatedSuccessProbPct >= 70
                  ? 'warning'
                  : 'danger'
            }
          />
          <MetricCard
            label="当前路径期末真实余额"
            value={`$${Math.round(sim.terminalRealBalance).toLocaleString('en-US')}`}
            hint={`相同收益逆序对照：$${Math.round(sim.oppositeOrderTerminalBalance).toLocaleString('en-US')}`}
            tone={sim.depletedYear === null ? 'positive' : 'danger'}
          />
          <MetricCard
            label="最低年份真实生活费"
            value={`$${Math.round(sim.minAnnualRealSpending).toLocaleString('en-US')}`}
            hint={`终身累计真实消费 $${Math.round(sim.lifetimeCumulativeRealSpending).toLocaleString('en-US')}`}
            tone={sim.minAnnualRealSpending >= 30000 ? 'positive' : 'danger'}
          />
          <MetricCard
            label="市场几何真实年化"
            value={`${sim.geometricMarketCagrPct.toFixed(2)}%`}
            hint={`算术均值 ${sim.arithmeticMeanRealReturnPct.toFixed(2)}%（${config.sequenceMode === 'early-crash' || config.sequenceMode === 'early-boom' ? '顺序反转完全相同' : '1973/74 共享重叠市场'}）`}
            tone="neutral"
          />
        </div>

        <div className="compare-grid" style={{ margin: 0 }}>
          <div className="chart-frame">
            <div style={{ fontSize: '0.82rem', fontWeight: 700, marginBottom: '0.35rem' }}>
              真实购买力余额演化（当前顺序 vs 顺序反转对照）
            </div>
            <LineChartSvg
              height={245}
              series={[
                {
                  id: 'primary-bal',
                  label: '当前选择顺序余额',
                  color: 'var(--accent-primary)',
                  values: visiblePoints.map((p) => p.realBalance),
                  strokeWidth: 2.5,
                },
                {
                  id: 'opposite-bal',
                  label: oppositeLabel,
                  color: 'var(--accent-warning)',
                  values: visiblePoints.map((p) => p.oppositeOrderRealBalance),
                  strokeWidth: 2,
                  dashed: true,
                },
              ]}
              verticalGuides={
                sim.depletedYear !== null && sim.depletedYear <= clampedScrub
                  ? [
                      {
                        xIndex: sim.depletedYear,
                        label: `第${sim.depletedYear}年耗尽`,
                        color: 'var(--accent-danger)',
                      },
                    ]
                  : []
              }
              xLabels={(idx) => `${visiblePoints[idx]?.year ?? idx}年`}
              yFormat={(v) => `$${(v / 1000).toFixed(0)}k`}
              ariaLabel="退休账户真实购买力余额演化图"
            />
            <div className="chart-legend">
              <span className="legend-item">
                <span className="legend-swatch" style={{ background: 'var(--accent-primary)' }} />
                当前顺序 (${Math.round(currentPoint.realBalance).toLocaleString('en-US')})
              </span>
              <span className="legend-item">
                <span className="legend-swatch" style={{ background: 'var(--accent-warning)' }} />
                {oppositeLabel}
              </span>
            </div>
          </div>

          <div className="chart-frame">
            <div style={{ fontSize: '0.82rem', fontWeight: 700, marginBottom: '0.35rem' }}>
              每年真实生活费变化（动态护栏弹性 vs 归零断崖）
            </div>
            <LineChartSvg
              height={245}
              yMin={0}
              series={[
                {
                  id: 'spend-path',
                  label: '每年真实生活费',
                  color: 'var(--accent-positive)',
                  values: visiblePoints.slice(1).map((p) => p.realSpending),
                  strokeWidth: 2.5,
                },
              ]}
              horizontalGuides={[
                {
                  y: 30000,
                  label: '$30k 最低生活线',
                  color: 'var(--accent-warning)',
                },
              ]}
              xLabels={(idx) => `${visiblePoints[idx + 1]?.year ?? idx + 1}年`}
              yFormat={(v) => `$${(v / 1000).toFixed(0)}k`}
              ariaLabel="退休每年真实消费曲线"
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
