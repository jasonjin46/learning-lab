import { useEffect, useMemo, useState } from 'react';
import { Pause, Play, RotateCcw, SkipBack, SkipForward } from 'lucide-react';
import { simulateDcaVsLumpSum, type MarketPathRegime } from '../math/dcaVsLumpSum';
import {
  createL04DefaultChallengeInput,
  evaluateL04Challenge,
  INVESTING_CHALLENGES,
  type L04ChallengeInput,
} from '../math/challenges';
import { ChallengeCard } from '../../../shell/ui/ChallengeCard';
import { MetricCard } from '../../../shell/ui/MetricCard';
import { SliderControl } from '../../../shell/ui/SliderControl';
import { LineChartSvg } from '../../../shell/ui/SvgChart';

const CHALLENGE_META = INVESTING_CHALLENGES[3];

const REGIMES: Array<{ id: MarketPathRegime; label: string; desc: string }> = [
  { id: 'bull-drift', label: '慢牛上行', desc: '典型正期望市场：早买早享复利' },
  { id: 'v-recovery', label: 'V型闪崩深V', desc: '头半年暴跌 -28% 后迅速反弹' },
  { id: 'bear-crash', label: '熊市先跌后缓', desc: '开局连跌 -32% 考验睡得着觉' },
  { id: 'sideways-chop', label: '宽幅震荡猴市', desc: '上下振幅 ±20% 的锯齿震荡' },
];

export function Sim04DcaVsLumpSum() {
  const [input, setInput] = useState<L04ChallengeInput>(() => createL04DefaultChallengeInput());
  const [visibleMonths, setVisibleMonths] = useState<number>(36);
  const [isPlaying, setIsPlaying] = useState(false);

  const sim = useMemo(() => simulateDcaVsLumpSum(input), [input]);
  const evaluation = useMemo(() => evaluateL04Challenge(input), [input]);

  // Clamp visibleMonths when horizon changes
  useEffect(() => {
    setVisibleMonths((prev) => Math.min(Math.max(2, prev), input.horizonMonths));
  }, [input.horizonMonths]);

  useEffect(() => {
    if (!isPlaying) return;
    if (visibleMonths >= input.horizonMonths) {
      setIsPlaying(false);
      return;
    }
    const timer = window.setInterval(() => {
      setVisibleMonths((prev) => {
        if (prev >= input.horizonMonths) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 180);
    return () => window.clearInterval(timer);
  }, [isPlaying, visibleMonths, input.horizonMonths]);

  const handleReset = () => {
    setIsPlaying(false);
    const fresh = createL04DefaultChallengeInput();
    setInput(fresh);
    setVisibleMonths(fresh.horizonMonths);
  };

  const slicedPoints = useMemo(
    () => sim.points.slice(0, Math.min(sim.points.length, visibleMonths + 1)),
    [sim.points, visibleMonths],
  );

  const pathSeries = useMemo(
    () => [
      {
        id: 'ls',
        label: '一次性梭哈 (Lump Sum)',
        color: 'var(--accent-primary)',
        values: slicedPoints.map((p) => p.lumpSumWealth),
        strokeWidth: 2.5,
      },
      {
        id: 'dca',
        label: `分 ${input.dcaMonths} 个月定投 (DCA)`,
        color: 'var(--accent-positive)',
        values: slicedPoints.map((p) => p.dcaWealth),
        strokeWidth: 2.5,
      },
      {
        id: 'top',
        label: '哪怕每次都买在新高 (FOMO 追高)',
        color: 'var(--accent-warning)',
        values: slicedPoints.map((p) => p.topBuyerWealth),
        strokeWidth: 2,
        dashed: true,
      },
      {
        id: 'cash',
        label: '一直拿现金观望 (Cash Only)',
        color: 'var(--ink-muted)',
        values: slicedPoints.map((p) => p.cashOnlyWealth),
        strokeWidth: 1.6,
        dashed: true,
      },
    ],
    [slicedPoints, input.dcaMonths],
  );

  const latestPt = slicedPoints[slicedPoints.length - 1] ?? sim.points[sim.points.length - 1];
  const fmtDollar = (v: number) => `$${Math.round(v / 1000)}k`;

  const strategyRows = [
    {
      name: '一次性全额投入 (Lump Sum)',
      metrics: sim.lumpSum,
      note: '数学期望最高（65%–68% 历史窗口胜出）',
    },
    {
      name: `分 ${input.dcaMonths} 期等额建仓 (DCA)`,
      metrics: sim.dca,
      note: `平均闲置现金 ${sim.averageIdleCashPct.toFixed(1)}%`,
    },
    {
      name: '哪怕每次都买在历史最高点 (Top-Buyer)',
      metrics: sim.topBuyer,
      note: '只在创新高才追买，仍常跑赢空仓拿现金',
    },
    {
      name: '永久拿现金观望 (Cash Only)',
      metrics: sim.cashOnly,
      note: '账面零回撤，但彻底错过市场长期正漂移',
    },
  ];

  return (
    <section className="sim-card" aria-label="一次梭哈 vs 分批定投四路径模拟器">
      <div className="sim-header">
        <div className="sim-title-group">
          <span className="sim-eyebrow">INTERACTIVE LAB 04 · LUMP SUM VS DCA</span>
          <h3 className="sim-title">梭哈 vs 分批定投剧场：现金拖累与后悔心理拉锯战</h3>
        </div>
        <div className="pill-group" role="group" aria-label="市场行情剧本切换">
          {REGIMES.map((r) => (
            <button
              key={r.id}
              type="button"
              className={`pill-btn ${input.regime === r.id ? 'active' : ''}`}
              onClick={() => {
                setIsPlaying(false);
                setInput((prev) => ({ ...prev, regime: r.id }));
                setVisibleMonths(input.horizonMonths);
              }}
            >
              {r.label}
            </button>
          ))}
          <button type="button" className="btn btn-ghost btn-sm" onClick={handleReset}>
            <RotateCcw size={13} />
            <span>重置</span>
          </button>
        </div>
      </div>

      <div className="sim-body">
        <div
          style={{
            padding: '0.65rem 0.9rem',
            borderRadius: 'var(--radius-md)',
            background: 'var(--accent-primary-soft)',
            border: '1px solid var(--accent-primary-border)',
            fontSize: '0.84rem',
            color: 'var(--ink-secondary)',
            lineHeight: 1.55,
          }}
        >
          <strong style={{ color: 'var(--accent-primary)' }}>推荐先这样玩：</strong>
          初始状态把 $120,000 硬生生拖成 <strong>36 个月超慢定投</strong>，导致慢牛里白白闲置近一半现金；
          先点顶部「V型闪崩深V」（也可点「逐月推演走势」）看 1 个月梭哈的暴跌疼痛，再把「分批建仓总月数（1 = 一次梭哈）」收紧到 <code>3–6 个月</code>——兼顾牛市收益与闪崩缓冲！
        </div>

        {/* Sliders */}
        <div className="sim-controls-grid">
          <SliderControl
            id="l04-dca-months"
            label="分批建仓总月数（1 = 一次梭哈）"
            value={input.dcaMonths}
            min={1}
            max={36}
            step={1}
            formatValue={(v) => (v === 1 ? '1 个月（一次梭哈）' : `${v} 个月分批`)}
            helpText="Vanguard 实证建议：克服不敢买心理的折衷建仓期勿超 3–12 个月"
            onChange={(v) => setInput((prev) => ({ ...prev, dcaMonths: v }))}
          />
          <SliderControl
            id="l04-horizon"
            label="持有观察总期限"
            value={input.horizonMonths}
            min={12}
            max={60}
            step={6}
            formatValue={(v) => `${v} 个月（${(v / 12).toFixed(1)} 年）`}
            onChange={(v) => setInput((prev) => ({ ...prev, horizonMonths: v }))}
          />
          <SliderControl
            id="l04-cash-yield"
            label="等待期货币基金/现金年息"
            value={Math.round(input.cashYieldAnnual * 1000) / 10}
            min={0}
            max={6.0}
            step={0.5}
            formatValue={(v) => `${v.toFixed(1)}%`}
            helpText="待投入资金不能躺在活期吃 0% 利息"
            onChange={(v) => setInput((prev) => ({ ...prev, cashYieldAnnual: v / 100 }))}
          />
          <SliderControl
            id="l04-lambda"
            label="损失厌恶系数 λ（前景理论）"
            value={Math.round(input.lossAversionLambda * 10) / 10}
            min={1.0}
            max={3.5}
            step={0.1}
            formatValue={(v) => `${v.toFixed(1)}x（亏钱痛感倍数）`}
            helpText="1.0 = 绝对冷静机器；2.5 = 典型普通人亏损痛苦感"
            onChange={(v) => setInput((prev) => ({ ...prev, lossAversionLambda: v }))}
          />
        </div>

        {/* Playback Controls */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.6rem',
            padding: '0.58rem 0.85rem',
            borderRadius: 'var(--radius-md)',
            background: 'var(--bg-subtle)',
            border: '1px solid var(--border-subtle)',
          }}
        >
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', alignItems: 'center' }}>
            <button
              type="button"
              className="btn btn-sm btn-secondary"
              onClick={() => {
                setIsPlaying(false);
                setVisibleMonths(2);
              }}
            >
              <RotateCcw size={13} />
              <span>回到起点</span>
            </button>
            <button
              type="button"
              className="btn btn-sm btn-secondary"
              disabled={visibleMonths <= 2}
              onClick={() => {
                setIsPlaying(false);
                setVisibleMonths((v) => Math.max(2, v - 2));
              }}
            >
              <SkipBack size={13} />
              <span>退 2 月</span>
            </button>
            <button
              type="button"
              className="btn btn-sm btn-primary"
              onClick={() => {
                if (visibleMonths >= input.horizonMonths) {
                  setVisibleMonths(2);
                }
                setIsPlaying((p) => !p);
              }}
            >
              {isPlaying ? <Pause size={13} /> : <Play size={13} />}
              <span>{isPlaying ? '暂停行情' : '逐月推演走势'}</span>
            </button>
            <button
              type="button"
              className="btn btn-sm btn-secondary"
              disabled={visibleMonths >= input.horizonMonths}
              onClick={() => {
                setIsPlaying(false);
                setVisibleMonths((v) => Math.min(input.horizonMonths, v + 2));
              }}
            >
              <SkipForward size={13} />
              <span>进 2 月</span>
            </button>
          </div>
          <div className="mono" style={{ fontSize: '0.8rem', color: 'var(--ink-secondary)' }}>
            当前推演：第 {latestPt.month} / {input.horizonMonths} 月 ｜ 定投已入场 {latestPt.dcaDeployedPct.toFixed(0)}% ｜ 指数点位 {latestPt.indexLevel.toFixed(1)}
          </div>
        </div>

        {/* Metrics */}
        <div className="sim-metrics-grid">
          <MetricCard
            label="当前情景终值：梭哈 vs 定投"
            value={`$${Math.round(sim.lumpSum.terminalWealth / 1000)}k vs $${Math.round(sim.dca.terminalWealth / 1000)}k`}
            hint={`差额 ${sim.lsMinusDcaDollars >= 0 ? '+' : ''}$${Math.round(sim.lsMinusDcaDollars).toLocaleString('en-US')}`}
            tone={sim.lsMinusDcaDollars >= 0 ? 'neutral' : 'positive'}
          />
          <MetricCard
            label="平均闲置现金比例"
            value={`${sim.averageIdleCashPct.toFixed(1)}%`}
            hint={`牛市定投留存率 ${evaluation.dcaVsLsCapturePct.toFixed(1)}%`}
            tone={evaluation.dcaVsLsCapturePct >= 95 ? 'positive' : 'danger'}
          />
          <MetricCard
            label="V型闪崩回撤缓冲"
            value={`-${evaluation.crashDrawdownSavedPct.toFixed(1)} 个百分点`}
            hint={`梭哈最大回撤 -${evaluation.crashSim.lumpSum.maxDrawdownPct.toFixed(1)}% vs 定投 -${evaluation.crashSim.dca.maxDrawdownPct.toFixed(1)}%`}
            tone={evaluation.crashDrawdownSavedPct >= 4 ? 'positive' : 'warning'}
          />
          <MetricCard
            label="安心睡眠分 (λ加权)"
            value={`定投 ${sim.dca.sleepWellScore} vs 梭哈 ${sim.lumpSum.sleepWellScore}`}
            hint={`历史 MSCI World 1年期梭哈胜率 ${sim.historicalLsWinRatePct}%`}
            tone={sim.dca.sleepWellScore >= sim.lumpSum.sleepWellScore ? 'positive' : 'neutral'}
          />
        </div>

        {/* Chart */}
        <div className="chart-frame">
          <LineChartSvg
            series={pathSeries}
            xLabels={(idx) => `第${slicedPoints[idx]?.month ?? idx}月`}
            yFormat={fmtDollar}
            ariaLabel="一次梭哈、分批定投、追高买入与纯现金资产走势对比图"
          />
          <div className="chart-legend">
            {pathSeries.map((s) => (
              <span key={s.id} className="legend-item">
                <span className="legend-swatch" style={{ background: s.color }} />
                <span>{s.label}</span>
              </span>
            ))}
          </div>
        </div>

        {/* Strategy comparison table */}
        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>入场策略</th>
                <th className="num">期末总资产</th>
                <th className="num">累计收益率</th>
                <th className="num">年化 IRR</th>
                <th className="num">最大回撤</th>
                <th className="num">行为效用分（含焦虑折算）</th>
                <th>特征备注</th>
              </tr>
            </thead>
            <tbody>
              {strategyRows.map((row) => (
                <tr key={row.name}>
                  <td><strong>{row.name}</strong></td>
                  <td className="num">${Math.round(row.metrics.terminalWealth).toLocaleString('en-US')}</td>
                  <td className="num">
                    {row.metrics.totalReturnPct >= 0 ? '+' : ''}
                    {row.metrics.totalReturnPct.toFixed(1)}%
                  </td>
                  <td className="num">
                    {row.metrics.annualizedIrrPct >= 0 ? '+' : ''}
                    {row.metrics.annualizedIrrPct.toFixed(1)}%
                  </td>
                  <td className="num">-{row.metrics.maxDrawdownPct.toFixed(1)}%</td>
                  <td className="num">{row.metrics.behavioralUtilityScore.toFixed(1)}</td>
                  <td>{row.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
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
