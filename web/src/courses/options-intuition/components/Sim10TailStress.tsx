import { useMemo, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { ChallengeCard } from '../../../shell/ui/ChallengeCard';
import { MetricCard } from '../../../shell/ui/MetricCard';
import { SliderControl } from '../../../shell/ui/SliderControl';
import { BarChartSvg } from '../../../shell/ui/SvgChart';
import {
  createL10DefaultChallengeInput,
  evaluateL10Challenge,
  OPTIONS_CHALLENGES,
  type L10ChallengeInput,
} from '../math/challenges';
import {
  type MarginMode,
  simulateTailStress,
  TAIL_SHOCK_PROFILES,
  type TailShockScenario,
  type TailStrategy,
} from '../math/tailStress';

const CHALLENGE_META = OPTIONS_CHALLENGES[9];

const STRATEGY_LABELS: Record<TailStrategy, string> = {
  'naked-short-put': '裸卖 Put (无保护翼)',
  'naked-short-straddle': '裸卖跨式 Straddle (双边裸空)',
  'bull-put-spread': '牛市看跌价差 (封顶保护)',
  'iron-condor': '铁鹰 Iron Condor (双翼封顶)',
};

const SCENARIO_ORDER: TailShockScenario[] = [
  '2020-covid-crash',
  '1998-ltcm',
  '2018-volmageddon',
  'crypto-inverse-crash',
];

const PRESETS: Array<{
  id: string;
  label: string;
  apply: () => L10ChallengeInput;
}> = [
  {
    id: 'default-wipeout',
    label: '默认爆仓 (2020熔断 · 250张裸Put)',
    apply: () => createL10DefaultChallengeInput(),
  },
  {
    id: 'defined-risk-survive',
    label: '价差生存 (200张牛市看跌价差)',
    apply: () => ({
      ...createL10DefaultChallengeInput(),
      strategy: 'bull-put-spread',
      contracts: 200,
      marginMode: 'linear-usd',
    }),
  },
  {
    id: 'iron-condor-safe',
    label: '铁鹰避险 (150张 Iron Condor)',
    apply: () => ({
      ...createL10DefaultChallengeInput(),
      strategy: 'iron-condor',
      contracts: 150,
      marginMode: 'linear-usd',
    }),
  },
  {
    id: 'inverse-death-spiral',
    label: '币本位双杀螺旋 (120张反向裸Put)',
    apply: () => ({
      accountEquity: 100,
      spot0: 100,
      strike: 95,
      timeYears: 30 / 365,
      rate: 0.05,
      iv0: 0.22,
      strategy: 'naked-short-put',
      contracts: 120,
      shockScenario: 'crypto-inverse-crash',
      marginMode: 'inverse-coin',
      spreadWidthPct: 0.1,
    }),
  },
  {
    id: 'volmageddon-straddle',
    label: '2018 Volmageddon (400张ATM裸跨)',
    apply: () => ({
      ...createL10DefaultChallengeInput(),
      shockScenario: '2018-volmageddon',
      strategy: 'naked-short-straddle',
      strike: 100,
      contracts: 400,
      marginMode: 'linear-usd',
    }),
  },
];

export function Sim10TailStress() {
  const [input, setInput] = useState<L10ChallengeInput>(() => createL10DefaultChallengeInput());

  const stress = useMemo(() => simulateTailStress(input), [input]);
  const evalRes = useMemo(() => evaluateL10Challenge(input), [input]);

  const scenarioMatrix = useMemo(
    () =>
      SCENARIO_ORDER.map((sc) => ({
        scenario: sc,
        profile: TAIL_SHOCK_PROFILES[sc],
        result: simulateTailStress({ ...input, shockScenario: sc }),
      })),
    [input],
  );

  const unitLabel = input.marginMode === 'linear-usd' ? '$' : ' 枚币';
  const formatUnit = (val: number) =>
    input.marginMode === 'linear-usd' ? `$${val.toFixed(0)}` : `${val.toFixed(2)} 枚`;

  const marginLoadPct =
    input.accountEquity > 0
      ? Math.min(300, (stress.marginRequirement / input.accountEquity) * 100)
      : 0;
  const spreadMarginLoadPct =
    input.accountEquity > 0
      ? Math.min(300, (stress.definedRiskComparison.marginRequirement / input.accountEquity) * 100)
      : 0;

  return (
    <section className="sim-card" aria-label="期权卖方黑天鹅压力测试与强平沙盒">
      <div className="sim-header">
        <div className="sim-title-group">
          <span className="sim-eyebrow">INTERACTIVE LAB 10 · TAIL RISK &amp; LIQUIDATION SANDBOX</span>
          <h3 className="sim-title">黑天鹅压力测试沙盒：裸卖空强平悬崖 vs 价差防火墙</h3>
        </div>
        <div className="pill-group" role="group" aria-label="极端危机情景预设">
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
            onClick={() => setInput(createL10DefaultChallengeInput())}
            title="重置回 2020 爆仓困境"
          >
            <RotateCcw size={13} />
            <span>重置</span>
          </button>
        </div>
      </div>

      <div className="sim-body">
        {/* Scenario, Strategy, Margin Mode Selectors */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem', alignItems: 'center' }}>
            <span style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--ink-muted)' }}>黑天鹅剧本：</span>
            <div className="pill-group" role="group" aria-label="选择历史黑天鹅情景">
              {SCENARIO_ORDER.map((sc) => {
                const prof = TAIL_SHOCK_PROFILES[sc];
                return (
                  <button
                    key={sc}
                    type="button"
                    className={`pill-btn ${input.shockScenario === sc ? 'active' : ''}`}
                    onClick={() => setInput((prev) => ({ ...prev, shockScenario: sc }))}
                  >
                    {prof.label} ({(prof.spotShockPct * 100).toFixed(0)}%, IV×{prof.ivMultiplier})
                  </button>
                );
              })}
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem', alignItems: 'center' }}>
            <span style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--ink-muted)' }}>卖方结构：</span>
            <div className="pill-group" role="group" aria-label="选择卖方策略">
              {(Object.keys(STRATEGY_LABELS) as TailStrategy[]).map((st) => (
                <button
                  key={st}
                  type="button"
                  className={`pill-btn ${input.strategy === st ? 'active' : ''}`}
                  onClick={() => setInput((prev) => ({ ...prev, strategy: st }))}
                >
                  {STRATEGY_LABELS[st]}
                </button>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem', alignItems: 'center' }}>
            <span style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--ink-muted)' }}>保证金模式：</span>
            <div className="pill-group" role="group" aria-label="选择保证金计价模式">
              {(['linear-usd', 'inverse-coin'] as MarginMode[]).map((mm) => (
                <button
                  key={mm}
                  type="button"
                  className={`pill-btn ${input.marginMode === mm ? 'active' : ''}`}
                  onClick={() =>
                    setInput((prev) => {
                      if (mm === prev.marginMode) return prev;
                      const convertedEquity =
                        mm === 'inverse-coin'
                          ? Math.min(
                              300,
                              Math.max(50, Math.round(prev.accountEquity / Math.max(1, prev.spot0) / 10) * 10),
                            )
                          : Math.min(
                              30000,
                              Math.max(5000, Math.round((prev.accountEquity * prev.spot0) / 1000) * 1000),
                            );
                      return {
                        ...prev,
                        marginMode: mm,
                        accountEquity: convertedEquity,
                      };
                    })
                  }
                >
                  {mm === 'linear-usd' ? '线性 USD 保证金 (USDC/美股)' : '反向币本位保证金 (Inverse Coin)'}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Sliders */}
        <div className="sim-controls-grid">
          <SliderControl
            id="l10-contracts"
            label="卖出合约张数"
            value={input.contracts}
            min={0}
            max={500}
            step={1}
            formatValue={(v) => `${v} 张`}
            helpText={`期初共收权利金 ${formatUnit(stress.entryCredit)}`}
            onChange={(v) => setInput((prev) => ({ ...prev, contracts: v }))}
          />
          <SliderControl
            id="l10-strike"
            label="卖方主行权价 K"
            value={input.strike}
            min={75}
            max={105}
            step={1}
            formatValue={(v) => `$${v} (现价 $${input.spot0})`}
            helpText={`危机后标的价格跌至 $${stress.spotPostShock.toFixed(1)}`}
            onChange={(v) => setInput((prev) => ({ ...prev, strike: v }))}
          />
          <SliderControl
            id="l10-width"
            label="保护价差翅宽比例"
            value={Math.round(input.spreadWidthPct * 100)}
            min={4}
            max={25}
            step={1}
            formatValue={(v) => `${v}% ($${(input.spot0 * v / 100).toFixed(0)} 宽度)`}
            helpText="仅对牛市看跌价差 / 铁鹰生效，封死单张亏损"
            onChange={(v) => setInput((prev) => ({ ...prev, spreadWidthPct: v / 100 }))}
          />
          <SliderControl
            id="l10-equity"
            label={input.marginMode === 'linear-usd' ? '初始账户本金 (USD)' : '初始账户本金 (枚币)'}
            value={input.accountEquity}
            min={input.marginMode === 'linear-usd' ? 5000 : 50}
            max={input.marginMode === 'linear-usd' ? 30000 : 300}
            step={input.marginMode === 'linear-usd' ? 1000 : 10}
            formatValue={(v) =>
              input.marginMode === 'linear-usd'
                ? `$${v.toLocaleString('en-US')}`
                : `${v} 枚 (折合 $${(v * input.spot0).toLocaleString('en-US')})`
            }
            helpText="一旦冲击后权益 < 维持保证金，立刻触发强平"
            onChange={(v) => setInput((prev) => ({ ...prev, accountEquity: v }))}
          />
        </div>

        {/* Live Status Banner + Metrics */}
        <div className="sim-metrics-grid">
          <MetricCard
            label="强平风控状态"
            value={stress.liquidated ? '⚠️ 已触发强平' : '✓ 安全存活'}
            hint={`冲击后现价 $${stress.spotPostShock.toFixed(1)} · IV ${(stress.ivPostShock * 100).toFixed(0)}%`}
            tone={stress.liquidated ? 'danger' : 'positive'}
          />
          <MetricCard
            label={input.marginMode === 'linear-usd' ? '冲击后剩余权益 (USD)' : '币本位剩余 / 折合 USD'}
            value={
              input.marginMode === 'linear-usd'
                ? `$${stress.endingEquity.toFixed(0)}`
                : `${stress.endingEquity.toFixed(1)} 枚 ($${stress.usdEquivalentEndingEquity.toFixed(0)})`
            }
            hint={
              input.marginMode === 'linear-usd'
                ? `本金回撤 -${stress.equityLossPct.toFixed(1)}%`
                : `币本位亏 -${stress.equityLossPct.toFixed(1)}% · 美元购买力暴跌 -${stress.usdEquivalentLossPct.toFixed(1)}%`
            }
            tone={stress.equityLossPct > 30 || stress.usdEquivalentLossPct > 30 ? 'danger' : 'positive'}
          />
          <MetricCard
            label="危机维持保证金需求"
            value={formatUnit(stress.marginRequirement)}
            hint={`权益 / 保证金比 = ${stress.minMarginRatio.toFixed(2)}x (< 1.0x 即强平)`}
            tone={stress.minMarginRatio < 1 ? 'danger' : stress.minMarginRatio < 1.3 ? 'warning' : 'positive'}
          />
          <MetricCard
            label="单策略理论最坏亏损"
            value={
              input.marginMode === 'inverse-coin'
                ? stress.usdMaxTheoreticalLoss === null
                  ? 'USD/币均无上限！'
                  : `USD 封顶 $${stress.usdMaxTheoreticalLoss.toFixed(0)}`
                : stress.maxTheoreticalLoss === null
                  ? '无上限！'
                  : formatUnit(stress.maxTheoreticalLoss)
            }
            hint={
              input.marginMode === 'inverse-coin'
                ? stress.usdMaxTheoreticalLoss === null
                  ? `币价暴涨或归零均无封顶 · 价差对比回撤：-${stress.definedRiskComparison.equityLossPct.toFixed(1)}%`
                  : `按 1/S_T 凸性，S_T→0 时币本位亏损仍无上限 · 价差对比回撤：-${stress.definedRiskComparison.equityLossPct.toFixed(1)}%`
                : `同张数价差对比回撤：-${stress.definedRiskComparison.equityLossPct.toFixed(1)}%`
            }
            tone={
              stress.maxTheoreticalLoss === null
                ? input.marginMode === 'inverse-coin' && stress.usdMaxTheoreticalLoss !== null
                  ? 'warning'
                  : 'danger'
                : 'neutral'
            }
          />
        </div>

        {/* Comparison Chart & Full-Width Crisis Stress Table */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div className="compare-card">
            <strong style={{ fontSize: '0.9rem', display: 'block', marginBottom: '0.45rem' }}>
              裸卖空 vs 有限风险保护价差：危机回撤与保证金膨胀对比
            </strong>
            <div className="chart-frame">
              <BarChartSvg
                height={240}
                yFormat={(v) => `${v.toFixed(0)}%`}
                ariaLabel="当前策略与有限风险价差的净值回撤及保证金占比对比"
                items={[
                  {
                    label: '当前账户回撤',
                    subLabel: input.marginMode === 'inverse-coin' ? '币本位' : 'USD',
                    value: stress.equityLossPct,
                    color: stress.equityLossPct > 30 ? 'var(--accent-danger)' : 'var(--accent-positive)',
                  },
                  {
                    label: '折合USD暴跌',
                    subLabel: '真实购买力',
                    value: stress.usdEquivalentLossPct,
                    color: stress.usdEquivalentLossPct > 30 ? 'var(--accent-danger)' : 'var(--accent-warning)',
                  },
                  {
                    label: '价差对比回撤',
                    subLabel: 'Bull Put Spread',
                    value: stress.definedRiskComparison.equityLossPct,
                    color: 'var(--accent-positive)',
                  },
                  {
                    label: '当前保证金占本金',
                    subLabel: '>100% 即穿线',
                    value: marginLoadPct,
                    color: marginLoadPct >= 100 ? 'var(--accent-danger)' : 'var(--accent-primary)',
                  },
                  {
                    label: '价差保证金占本金',
                    subLabel: '封顶固定',
                    value: spreadMarginLoadPct,
                    color: 'var(--accent-primary)',
                  },
                ]}
              />
            </div>
          </div>

          <div className="compare-card" style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', justifyContent: 'space-between', gap: '0.4rem' }}>
              <strong style={{ fontSize: '0.9rem' }}>
                四大历史极端冲击横向压测（当前 {input.contracts} 张 · {STRATEGY_LABELS[input.strategy]}）
              </strong>
              <span style={{ fontSize: '0.74rem', color: 'var(--ink-muted)' }}>
                窄屏可左右滑动对比全列 →
              </span>
            </div>
            <div className="data-table-wrap" style={{ margin: 0 }}>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>历史危机</th>
                    <th className="num">冲击幅度</th>
                    <th className="num">平仓回购成本</th>
                    <th className="num">USD 等值回撤</th>
                    <th>结果</th>
                  </tr>
                </thead>
                <tbody>
                  {scenarioMatrix.map(({ scenario, profile, result }) => (
                    <tr key={scenario}>
                      <td><strong>{profile.label}</strong></td>
                      <td className="num">{(profile.spotShockPct * 100).toFixed(0)}% / IV×{profile.ivMultiplier}</td>
                      <td className="num">{formatUnit(result.shockBuybackCost)}</td>
                      <td className="num">-{result.usdEquivalentLossPct.toFixed(1)}%</td>
                      <td>
                        <span className={`badge ${result.liquidated ? 'badge-warn' : 'badge-verified'}`}>
                          {result.liquidated ? '强平穿仓' : '存活'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="sim-insight">
              <strong>保证金非线性爆炸原理：</strong>
              {input.marginMode === 'inverse-coin'
                ? ` 在币本位反向合约下，当币价跌破行权价后每张 Put 赔付按 (K−S)/S 飙升，维持保证金切换为 1.075 × Mark Price，同时作为抵押品的币本身美元价值同步缩水 -${Math.abs(stress.scenarioProfile.spotShockPct * 100).toFixed(0)}%，造成高达 -${stress.usdEquivalentLossPct.toFixed(1)}% 的双杀塌陷！`
                : ` 正常时期收 ${unitLabel}${stress.entryCredit.toFixed(0)} 权利金只需很少保证金；一旦黑天鹅来袭，裸卖空虚值额 OTM 归零、期权市值飙升，危机保证金瞬间涨至 ${formatUnit(stress.marginRequirement)}，而同张数保护价差的保证金与最大亏损始终封顶不变！`}
            </div>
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
          onResetChallenge={() => setInput(createL10DefaultChallengeInput())}
        />
      </div>
    </section>
  );
}
