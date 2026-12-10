import { useMemo, useState } from 'react';
import { FileCheck2, ShieldAlert } from 'lucide-react';
import { computeMissedBestDaysTerminalWealth } from '../math/behavioralIps';
import {
  createL10DefaultChallengeInput,
  evaluateL10Challenge,
  INVESTING_CHALLENGES,
  type L10ChallengeInput,
} from '../math/challenges';
import { ChallengeCard } from '../../../shell/ui/ChallengeCard';
import { MetricCard } from '../../../shell/ui/MetricCard';
import { SliderControl } from '../../../shell/ui/SliderControl';
import { BarChartSvg } from '../../../shell/ui/SvgChart';

const CHALLENGE_META = INVESTING_CHALLENGES.find(
  (c) => c.challengeId === 'ch-10-personal-ips-fortress',
)!;

export function Sim10BehavioralIps() {
  const [config, setConfig] = useState<L10ChallengeInput>(() => createL10DefaultChallengeInput());

  const evaluation = useMemo(() => evaluateL10Challenge(config), [config]);
  const res = evaluation.result;

  const missedDaysBars = useMemo(() => {
    const counts = [0, 5, 10, 20, 30];
    return counts.map((d) => {
      const m = computeMissedBestDaysTerminalWealth(100_000, d, 20);
      return {
        label: d === 0 ? '全程不离场' : `错过最好 ${d} 天`,
        value: Math.round(m.afterMissing / 1000),
        color:
          d === 0
            ? 'var(--accent-positive)'
            : d === config.missedBestDaysCount
              ? 'var(--accent-danger)'
              : 'var(--accent-warning)',
        subLabel: d === 0 ? '留住 100%' : `损失 ${m.lossPct.toFixed(0)}%`,
      };
    });
  }, [config.missedBestDaysCount]);

  const applyFortressPreset = () => {
    setConfig({
      investableAssets: 100_000,
      monthlyExpenses: 5_000,
      emergencyFundDollars: 36_000,
      highInterestDebtDollars: 0,
      targetEquityWeight: 0.45,
      maxTolerableDrawdown: 0.25,
      savingsRate: 0.20,
      missedBestDaysCount: 0,
      enableMechanicalStopLoss: false,
      hasWrittenIpsRules: true,
    });
  };

  const handleReset = () => {
    setConfig(createL10DefaultChallengeInput());
  };

  const pillars = [
    {
      name: '支柱 1：生活底座与高息债务',
      status: res.emergencyMonths >= 6 && config.highInterestDebtDollars === 0,
      detail: `应急储备 ${res.emergencyMonths.toFixed(1)} 个月 · 高息债 $${config.highInterestDebtDollars.toLocaleString('en-US')}`,
    },
    {
      name: '支柱 2：仓位匹配回撤容忍底线',
      status: res.drawdownToleranceGapPct <= 0,
      detail: `预估危机回撤 -${res.expectedCrisisDrawdownPct.toFixed(1)}% vs 心理忍受 -${(config.maxTolerableDrawdown * 100).toFixed(0)}%`,
    },
    {
      name: '支柱 3：储蓄率主导长期胜率 (VLCM)',
      status: config.savingsRate >= 0.18,
      detail: `当前储蓄率 ${(config.savingsRate * 100).toFixed(0)}% → 退休就绪分 ${res.retirementReadinessScore}/100`,
    },
    {
      name: '支柱 4：反择时铁律与书面 IPS',
      status: !config.enableMechanicalStopLoss && config.missedBestDaysCount === 0 && config.hasWrittenIpsRules,
      detail: `${config.enableMechanicalStopLoss ? '已开止损炸弹' : '已关止损'} · 错过 ${config.missedBestDaysCount} 天 · ${config.hasWrittenIpsRules ? '已签 IPS' : '未签 IPS'}`,
    },
  ];

  return (
    <section className="sim-card" aria-label="行为陷阱与个人投资政策说明书压力测试仪">
      <div className="sim-header">
        <div className="sim-title-group">
          <span className="sim-eyebrow">INTERACTIVE LAB 10 · BEHAVIORAL TRAPS &amp; PERSONAL IPS</span>
          <h3 className="sim-title">个人 IPS 压力测试台：堵住“底部割肉 + 踏空反弹”的财富漏斗</h3>
        </div>
        <span
          className={`badge ${
            res.forcedLiquidationRisk === '低风险 (安全)' ? 'badge-verified' : 'badge-warn'
          }`}
        >
          被迫低位卖股风险：{res.forcedLiquidationRisk}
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
          默认是个“高危脆弱样本”：1.2 个月应急钱、背 2.4 万高息贷、硬上 95% 股票却只耐受 25% 下跌、还开着机械止损错过了最好 10 天。
          试着逐一修复这些滑块与开关（例如把「月度净储蓄率」拉到 18%+、关闭止损并点「签署书面《个人投资政策说明书 (IPS)》」），或点击「一键体验完整 IPS 堡垒」对照差异！
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', alignItems: 'center' }}>
          <span style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--ink-muted)' }}>
            账户状态预设：
          </span>
          <button type="button" className="btn btn-sm btn-secondary" onClick={handleReset}>
            高危脆弱账户（默认）
          </button>
          <button type="button" className="btn btn-sm btn-primary" onClick={applyFortressPreset}>
            一键体验完整 IPS 堡垒
          </button>
        </div>

        <div className="sim-controls-grid">
          <SliderControl
            id="sim10-efund"
            label="应急现金垫（月支出 $5,000）"
            value={config.emergencyFundDollars}
            min={0}
            max={45000}
            step={3000}
            formatValue={(v) => `$${v.toLocaleString('en-US')} (${(v / config.monthlyExpenses).toFixed(1)}月)`}
            helpText="至少备足 6 个月生活费，避免失业时被迫卖股票"
            onChange={(v) => setConfig((c) => ({ ...c, emergencyFundDollars: v }))}
          />
          <SliderControl
            id="sim10-debt"
            label="高息消费贷 / 保证金欠款"
            value={config.highInterestDebtDollars}
            min={0}
            max={36000}
            step={3000}
            formatValue={(v) => `$${v.toLocaleString('en-US')}`}
            helpText="14%+ 利率高息债是确定性的负复利，必须先清零"
            onChange={(v) => setConfig((c) => ({ ...c, highInterestDebtDollars: v }))}
          />
          <SliderControl
            id="sim10-eq"
            label="目标股票仓位"
            value={Math.round(config.targetEquityWeight * 100)}
            min={20}
            max={100}
            step={5}
            formatValue={(v) => `${v}% 股`}
            helpText="危机回撤必须小于你的心理承受线，否则必在底部割肉"
            onChange={(v) => setConfig((c) => ({ ...c, targetEquityWeight: v / 100 }))}
          />
          <SliderControl
            id="sim10-tol"
            label="个人最大可忍受亏损幅度"
            value={Math.round(config.maxTolerableDrawdown * 100)}
            min={15}
            max={55}
            step={5}
            formatValue={(v) => `-${v}%`}
            helpText="诚实填写你看到账户腰斩到多少会睡不着觉"
            onChange={(v) => setConfig((c) => ({ ...c, maxTolerableDrawdown: v / 100 }))}
          />
          <SliderControl
            id="sim10-sr"
            label="月度净储蓄率"
            value={Math.round(config.savingsRate * 100)}
            min={2}
            max={35}
            step={2}
            formatValue={(v) => `${v}%`}
            helpText="VLCM 证明储蓄率从 5% 提至 20% 胜率由个位数跃至 90%+"
            onChange={(v) => setConfig((c) => ({ ...c, savingsRate: v / 100 }))}
          />
          <SliderControl
            id="sim10-missed"
            label="择时踏空的市场最好交易日数"
            value={config.missedBestDaysCount}
            min={0}
            max={30}
            step={1}
            formatValue={(v) => `错过 ${v} 天`}
            helpText="大反弹极度集中在熊市谷底附近，清仓极易踏空"
            onChange={(v) => setConfig((c) => ({ ...c, missedBestDaysCount: v }))}
          />
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.55rem' }}>
          <button
            type="button"
            className={`toggle-chip ${config.enableMechanicalStopLoss ? 'danger-on' : 'positive-on'}`}
            aria-pressed={config.enableMechanicalStopLoss}
            onClick={() =>
              setConfig((c) => ({
                ...c,
                enableMechanicalStopLoss: !c.enableMechanicalStopLoss,
              }))
            }
          >
            <ShieldAlert size={15} />
            <span>
              {config.enableMechanicalStopLoss
                ? '机械 -10% 止损清仓已开启（易底部踏空）'
                : '机械止损已关闭（坚持逢低再平衡）'}
            </span>
          </button>
          <button
            type="button"
            className={`toggle-chip ${config.hasWrittenIpsRules ? 'positive-on' : ''}`}
            aria-pressed={config.hasWrittenIpsRules}
            onClick={() => setConfig((c) => ({ ...c, hasWrittenIpsRules: !c.hasWrittenIpsRules }))}
          >
            <FileCheck2 size={15} />
            <span>签署书面《个人投资政策说明书 (IPS)》</span>
          </button>
        </div>

        <div className="sim-metrics-grid">
          <MetricCard
            label="IPS 综合韧性评分"
            value={`${res.ipsResilienceScore} / 100`}
            hint={`强平脆弱度：${res.forcedLiquidationRisk}`}
            tone={
              res.ipsResilienceScore >= 90
                ? 'positive'
                : res.ipsResilienceScore >= 60
                  ? 'warning'
                  : 'danger'
            }
          />
          <MetricCard
            label="预估危机最大回撤"
            value={`-${res.expectedCrisisDrawdownPct.toFixed(1)}%`}
            hint={
              res.drawdownToleranceGapPct > 0
                ? `超出心理防线 ${res.drawdownToleranceGapPct.toFixed(1)} 个百分点！`
                : '安全控制在心理防线以内'
            }
            tone={res.drawdownToleranceGapPct <= 0 ? 'positive' : 'danger'}
          />
          <MetricCard
            label="20 年 $10万 终值留存"
            value={`$${Math.round(res.missedDays20yWealth).toLocaleString('en-US')}`}
            hint={`全留：$581k（错过/止损蒸发 ${res.missedDaysWealthLossPct.toFixed(1)}%）`}
            tone={res.missedDaysWealthLossPct < 5 ? 'positive' : 'danger'}
          />
          <MetricCard
            label="VLCM 生命周期退休就绪分"
            value={`${res.retirementReadinessScore} / 100`}
            hint={`当前储蓄率 ${(config.savingsRate * 100).toFixed(0)}%`}
            tone={res.retirementReadinessScore >= 85 ? 'positive' : 'warning'}
          />
        </div>

        {/* Missed Best-N Trading Days Bar Chart + 4-Pillar IPS Dashboard */}
        <div className="compare-grid" style={{ margin: 0 }}>
          <div className="chart-frame">
            <div style={{ fontSize: '0.82rem', fontWeight: 700, marginBottom: '0.35rem' }}>
              20 年 5,040 个交易日中，仅错过少数暴涨日的财富蒸发（千美元）
            </div>
            <BarChartSvg
              height={235}
              items={missedDaysBars}
              yFormat={(v) => `$${v.toFixed(0)}k`}
              ariaLabel="错过最好交易日对20年终值的摧毁柱状图"
            />
          </div>

          <div
            style={{
              background: 'var(--bg-subtle)',
              border: '1px solid var(--border-subtle)',
              borderRadius: 'var(--radius-md)',
              padding: '0.95rem 1.05rem',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.65rem',
            }}
          >
            <div style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--ink-primary)' }}>
              个人 IPS 四大防线实时体检表
            </div>
            {pillars.map((p) => (
              <div
                key={p.name}
                style={{
                  background: 'var(--bg-surface)',
                  borderStyle: 'solid',
                  borderColor: p.status ? 'var(--accent-positive-border)' : 'var(--accent-danger-border)',
                  borderWidth: '1px 1px 1px 4px',
                  borderRadius: 'var(--radius-sm)',
                  padding: '0.55rem 0.75rem',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.2rem',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '0.4rem',
                  }}
                >
                  <span style={{ fontSize: '0.81rem', fontWeight: 700 }}>{p.name}</span>
                  <span className={`badge ${p.status ? 'badge-verified' : 'badge-warn'}`}>
                    {p.status ? '达标' : '有缺口'}
                  </span>
                </div>
                <span style={{ fontSize: '0.76rem', color: 'var(--ink-secondary)' }}>
                  {p.detail}
                </span>
              </div>
            ))}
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
