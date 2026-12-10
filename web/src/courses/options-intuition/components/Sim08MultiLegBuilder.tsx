import { useMemo, useState } from 'react';
import { Plus, RotateCcw, Trash2 } from 'lucide-react';
import { ChallengeCard } from '../../../shell/ui/ChallengeCard';
import { MetricCard } from '../../../shell/ui/MetricCard';
import { SliderControl } from '../../../shell/ui/SliderControl';
import { LineChartSvg } from '../../../shell/ui/SvgChart';
import {
  createL08DefaultChallengeInput,
  evaluateL08Challenge,
  OPTIONS_CHALLENGES,
  type L08ChallengeInput,
} from '../math/challenges';
import { analyzeMultiLegPortfolio, type OptionLeg } from '../math/multiLeg';

const CHALLENGE_META = OPTIONS_CHALLENGES[7];
const T_30D = 30 / 365;

const PRESETS: Array<{
  id: string;
  label: string;
  apply: () => L08ChallengeInput;
}> = [
  {
    id: 'default-straddle',
    label: '默认困境 (裸卖跨式)',
    apply: () => createL08DefaultChallengeInput(),
  },
  {
    id: 'iron-condor',
    label: '铁鹰 Iron Condor (88/94/106/112)',
    apply: () => ({
      spot: 100,
      rate: 0.05,
      legs: [
        { id: 'ic-p-long', type: 'put', side: 'long', strike: 88, qty: 1, timeYears: T_30D, vol: 0.25 },
        { id: 'ic-p-short', type: 'put', side: 'short', strike: 94, qty: 1, timeYears: T_30D, vol: 0.25 },
        { id: 'ic-c-short', type: 'call', side: 'short', strike: 106, qty: 1, timeYears: T_30D, vol: 0.25 },
        { id: 'ic-c-long', type: 'call', side: 'long', strike: 112, qty: 1, timeYears: T_30D, vol: 0.25 },
      ],
    }),
  },
  {
    id: 'bull-call-spread',
    label: '牛市看涨价差 (100/108)',
    apply: () => ({
      spot: 100,
      rate: 0.05,
      legs: [
        { id: 'bcs-long', type: 'call', side: 'long', strike: 100, qty: 1, timeYears: T_30D, vol: 0.25 },
        { id: 'bcs-short', type: 'call', side: 'short', strike: 108, qty: 1, timeYears: T_30D, vol: 0.25 },
      ],
    }),
  },
  {
    id: 'long-straddle',
    label: '买入跨式 (赌大变盘)',
    apply: () => ({
      spot: 100,
      rate: 0.05,
      legs: [
        { id: 'ls-call', type: 'call', side: 'long', strike: 100, qty: 1, timeYears: T_30D, vol: 0.25 },
        { id: 'ls-put', type: 'put', side: 'long', strike: 100, qty: 1, timeYears: T_30D, vol: 0.25 },
      ],
    }),
  },
  {
    id: 'short-strangle',
    label: '裸卖宽跨式 (94P/106C)',
    apply: () => ({
      spot: 100,
      rate: 0.05,
      legs: [
        { id: 'ss-put', type: 'put', side: 'short', strike: 94, qty: 1, timeYears: T_30D, vol: 0.25 },
        { id: 'ss-call', type: 'call', side: 'short', strike: 106, qty: 1, timeYears: T_30D, vol: 0.25 },
      ],
    }),
  },
];

function formatPnlValue(val: number | null, uncapped: boolean): string {
  if (uncapped || val === null) return '无上限';
  const sign = val > 0 ? '+' : val < 0 ? '-' : '';
  return `${sign}$${Math.abs(val).toFixed(2)}`;
}

export function Sim08MultiLegBuilder() {
  const [input, setInput] = useState<L08ChallengeInput>(() => createL08DefaultChallengeInput());

  const evalRes = useMemo(() => evaluateL08Challenge(input), [input]);

  const portfolio = useMemo(
    () =>
      analyzeMultiLegPortfolio({
        spot: input.spot,
        rate: input.rate,
        legs: input.legs,
        spotMin: 70,
        spotMax: 130,
        gridPoints: 61,
      }),
    [input],
  );

  const updateLeg = (idx: number, patch: Partial<OptionLeg>) => {
    setInput((prev) => ({
      ...prev,
      legs: prev.legs.map((leg, i) => (i === idx ? { ...leg, ...patch } : leg)),
    }));
  };

  const addLeg = () => {
    if (input.legs.length >= 4) return;
    const nextId = `leg-${Date.now()}-${input.legs.length + 1}`;
    const suggestedStrike = input.legs.length === 2 ? 90 : 110;
    const suggestedType = input.legs.length === 2 ? 'put' : 'call';
    setInput((prev) => ({
      ...prev,
      legs: [
        ...prev.legs,
        {
          id: nextId,
          type: suggestedType,
          side: 'long',
          strike: suggestedStrike,
          qty: 1,
          timeYears: T_30D,
          vol: 0.25,
        },
      ],
    }));
  };

  const removeLeg = (idx: number) => {
    if (input.legs.length <= 1) return;
    setInput((prev) => ({
      ...prev,
      legs: prev.legs.filter((_, i) => i !== idx),
    }));
  };

  const spotGuideIdx = useMemo(() => {
    let bestIdx = 0;
    let bestDiff = Infinity;
    portfolio.spotGrid.forEach((s, i) => {
      const diff = Math.abs(s - input.spot);
      if (diff < bestDiff) {
        bestDiff = diff;
        bestIdx = i;
      }
    });
    return bestIdx;
  }, [portfolio.spotGrid, input.spot]);

  const entryLabel =
    portfolio.netEntryCost > 0.005
      ? `净支付 $${portfolio.netEntryCost.toFixed(2)} (借方 Debit)`
      : portfolio.netEntryCost < -0.005
        ? `净收入 +$${Math.abs(portfolio.netEntryCost).toFixed(2)} (贷方 Credit)`
        : '净成本 $0.00';

  const breakevenText =
    portfolio.breakevens.length > 0
      ? portfolio.breakevens.map((b) => `$${b.toFixed(2)}`).join(' / ')
      : '无盈亏平衡点';

  return (
    <section className="sim-card" aria-label="1至4腿期权积木拼装实验室">
      <div className="sim-header">
        <div className="sim-title-group">
          <span className="sim-eyebrow">INTERACTIVE LAB 08 · MULTI-LEG STRATEGY BUILDER</span>
          <h3 className="sim-title">期权积木拼装台：价差、跨式与铁鹰（Iron Condor）</h3>
        </div>
        <div className="pill-group" role="group" aria-label="经典多腿策略预设">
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
            onClick={() => setInput(createL08DefaultChallengeInput())}
            title="重置回裸卖跨式困境"
          >
            <RotateCcw size={13} />
            <span>重置</span>
          </button>
        </div>
      </div>

      <div className="sim-body">
        <div className="sim-controls-grid">
          <SliderControl
            id="l08-spot"
            label="当前标的现价 S"
            value={input.spot}
            min={80}
            max={120}
            step={1}
            formatValue={(v) => `$${v}`}
            helpText="观察标的移动时 T+0 现价曲线与净 Delta 变化"
            onChange={(v) => setInput((prev) => ({ ...prev, spot: v }))}
          />
          <SliderControl
            id="l08-rate"
            label="无风险利率 r"
            value={Math.round(input.rate * 1000) / 10}
            min={0}
            max={10}
            step={0.5}
            formatValue={(v) => `${v.toFixed(1)}%`}
            helpText="影响无风险贴现与组合净 Rho"
            onChange={(v) => setInput((prev) => ({ ...prev, rate: v / 100 }))}
          />
        </div>

        {/* 1-4 Leg Builder */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem' }}>
            <strong style={{ fontSize: '0.92rem' }}>
              组合积木腿（当前 {input.legs.length} / 4 腿 · {entryLabel}）
            </strong>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={addLeg}
              disabled={input.legs.length >= 4}
            >
              <Plus size={14} />
              <span>添加一条腿 ({input.legs.length}/4)</span>
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
            {input.legs.map((leg, idx) => {
              const daysVal = Math.max(1, Math.round(leg.timeYears * 365));
              const ivPct = Math.round(leg.vol * 100);
              return (
                <div
                  key={leg.id}
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    gap: '0.55rem',
                    padding: '0.72rem 0.85rem',
                    borderRadius: 'var(--radius-md)',
                    background: 'var(--bg-subtle)',
                    borderWidth: '1px',
                    borderStyle: 'solid',
                    borderColor: leg.side === 'long' ? 'var(--accent-positive-border)' : 'var(--accent-warning-border)',
                  }}
                >
                  <span className="badge badge-neutral mono">腿 {idx + 1}</span>

                  <div className="pill-group" role="group" aria-label={`腿${idx + 1}买卖方向`}>
                    <button
                      type="button"
                      className={`pill-btn ${leg.side === 'long' ? 'active' : ''}`}
                      onClick={() => updateLeg(idx, { side: 'long' })}
                    >
                      买 Long
                    </button>
                    <button
                      type="button"
                      className={`pill-btn ${leg.side === 'short' ? 'active' : ''}`}
                      onClick={() => updateLeg(idx, { side: 'short' })}
                    >
                      卖 Short
                    </button>
                  </div>

                  <div className="pill-group" role="group" aria-label={`腿${idx + 1}期权类型`}>
                    <button
                      type="button"
                      className={`pill-btn ${leg.type === 'put' ? 'active' : ''}`}
                      onClick={() => updateLeg(idx, { type: 'put' })}
                    >
                      Put
                    </button>
                    <button
                      type="button"
                      className={`pill-btn ${leg.type === 'call' ? 'active' : ''}`}
                      onClick={() => updateLeg(idx, { type: 'call' })}
                    >
                      Call
                    </button>
                  </div>

                  <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.82rem' }}>
                    <span>行权价 K</span>
                    <input
                      type="number"
                      min={60}
                      max={140}
                      step={1}
                      value={leg.strike}
                      aria-label={`腿${idx + 1}行权价`}
                      onChange={(e) => {
                        const v = Number(e.target.value);
                        if (Number.isFinite(v) && v >= 1) updateLeg(idx, { strike: Math.min(200, Math.max(10, v)) });
                      }}
                      style={{
                        width: '64px',
                        padding: '0.28rem 0.4rem',
                        borderRadius: '6px',
                        borderWidth: '1px',
                        borderStyle: 'solid',
                        borderColor: 'var(--border-strong)',
                        background: 'var(--bg-surface)',
                        color: 'var(--ink-primary)',
                        fontFamily: 'var(--font-mono)',
                      }}
                    />
                  </label>

                  <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.82rem' }}>
                    <span>张数</span>
                    <input
                      type="number"
                      min={1}
                      max={10}
                      step={1}
                      value={leg.qty}
                      aria-label={`腿${idx + 1}张数`}
                      onChange={(e) => {
                        const v = Number(e.target.value);
                        if (Number.isFinite(v) && v >= 1) updateLeg(idx, { qty: Math.min(10, Math.max(1, Math.round(v))) });
                      }}
                      style={{
                        width: '52px',
                        padding: '0.28rem 0.4rem',
                        borderRadius: '6px',
                        borderWidth: '1px',
                        borderStyle: 'solid',
                        borderColor: 'var(--border-strong)',
                        background: 'var(--bg-surface)',
                        color: 'var(--ink-primary)',
                        fontFamily: 'var(--font-mono)',
                      }}
                    />
                  </label>

                  <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.82rem' }}>
                    <span>天数</span>
                    <input
                      type="number"
                      min={1}
                      max={365}
                      step={1}
                      value={daysVal}
                      aria-label={`腿${idx + 1}剩余天数`}
                      onChange={(e) => {
                        const v = Number(e.target.value);
                        if (Number.isFinite(v) && v >= 1) updateLeg(idx, { timeYears: Math.min(365, v) / 365 });
                      }}
                      style={{
                        width: '58px',
                        padding: '0.28rem 0.4rem',
                        borderRadius: '6px',
                        borderWidth: '1px',
                        borderStyle: 'solid',
                        borderColor: 'var(--border-strong)',
                        background: 'var(--bg-surface)',
                        color: 'var(--ink-primary)',
                        fontFamily: 'var(--font-mono)',
                      }}
                    />
                  </label>

                  <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.82rem' }}>
                    <span>IV%</span>
                    <input
                      type="number"
                      min={5}
                      max={150}
                      step={1}
                      value={ivPct}
                      aria-label={`腿${idx + 1}隐含波动率`}
                      onChange={(e) => {
                        const v = Number(e.target.value);
                        if (Number.isFinite(v) && v >= 1) updateLeg(idx, { vol: Math.min(150, Math.max(5, v)) / 100 });
                      }}
                      style={{
                        width: '56px',
                        padding: '0.28rem 0.4rem',
                        borderRadius: '6px',
                        borderWidth: '1px',
                        borderStyle: 'solid',
                        borderColor: 'var(--border-strong)',
                        background: 'var(--bg-surface)',
                        color: 'var(--ink-primary)',
                        fontFamily: 'var(--font-mono)',
                      }}
                    />
                  </label>

                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => removeLeg(idx)}
                    disabled={input.legs.length <= 1}
                    title="移除该腿"
                    aria-label={`移除腿${idx + 1}`}
                    style={{ marginLeft: 'auto' }}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Portfolio Payoff + Risk Summary */}
        <div className="sim-metrics-grid">
          <MetricCard
            label="最大潜在盈利"
            value={formatPnlValue(portfolio.maxProfit, portfolio.isUncappedProfit)}
            hint={portfolio.isUncappedProfit ? '上行收益无限' : '到期分段顶点精确极值'}
            tone={portfolio.isUncappedProfit || (portfolio.maxProfit ?? 0) > 0 ? 'positive' : 'neutral'}
          />
          <MetricCard
            label="最大潜在亏损"
            value={formatPnlValue(portfolio.maxLoss, portfolio.isUncappedLoss)}
            hint={portfolio.isUncappedLoss ? '存在无上限尾部裸暴露！' : '风险已封顶锁定'}
            tone={portfolio.isUncappedLoss ? 'danger' : 'positive'}
          />
          <MetricCard
            label="理论盈利概率 (PoP)"
            value={`${(portfolio.probOfProfit * 100).toFixed(1)}%`}
            hint={`盈亏平衡点：${breakevenText}`}
            tone={portfolio.probOfProfit >= 0.62 ? 'positive' : 'neutral'}
          />
          <MetricCard
            label="净仓位希腊字母 (Δ / Θ / ν)"
            value={`${portfolio.netDelta.toFixed(2)} / ${portfolio.netThetaPerDay >= 0 ? '+' : ''}${portfolio.netThetaPerDay.toFixed(3)} / ${portfolio.netVega.toFixed(2)}`}
            hint={`Gamma ${portfolio.netGamma.toFixed(4)} · Rho ${portfolio.netRho.toFixed(3)}`}
            tone={portfolio.netThetaPerDay > 0 && Math.abs(portfolio.netDelta) <= 0.1 ? 'positive' : 'neutral'}
          />
        </div>

        {/* Combined SVG Chart: Expiration vs Mid-Life vs T+0 */}
        <div className="chart-frame">
          <LineChartSvg
            height={280}
            series={[
              {
                id: 'exp-pnl',
                label: '到期日结算损益 (Expiration)',
                color: 'var(--accent-primary)',
                values: portfolio.expirationPnl,
                strokeWidth: 2.6,
              },
              {
                id: 'mid-pnl',
                label: '半程时间曲线 (50% T)',
                color: 'var(--accent-warning)',
                values: portfolio.midLifePnl,
                dashed: true,
                strokeWidth: 1.9,
              },
              {
                id: 't0-pnl',
                label: '建仓当日实时曲线 (T+0)',
                color: 'var(--accent-positive)',
                values: portfolio.t0Pnl,
                strokeWidth: 2.0,
              },
            ]}
            horizontalGuides={[{ y: 0, label: '盈亏平衡 $0', color: 'var(--chart-axis)' }]}
            verticalGuides={[
              {
                xIndex: spotGuideIdx,
                label: `现价 $${input.spot}`,
                color: 'var(--accent-purple)',
              },
            ]}
            xLabels={(idx) => `$${Math.round(portfolio.spotGrid[idx] ?? 0)}`}
            yFormat={(v) => `${v >= 0 ? '+' : ''}$${v.toFixed(1)}`}
            ariaLabel="多腿期权组合到期损益、半程曲线与 T+0 实时曲线图"
          />
          <div className="chart-legend">
            <span className="legend-item">
              <span className="legend-swatch" style={{ background: 'var(--accent-primary)' }} />
              <span>到期损益（分段折线）</span>
            </span>
            <span className="legend-item">
              <span className="legend-swatch" style={{ background: 'var(--accent-warning)' }} />
              <span>半程时间曲线 (50% T)</span>
            </span>
            <span className="legend-item">
              <span className="legend-swatch" style={{ background: 'var(--accent-positive)' }} />
              <span>建仓实时曲线 (T+0)</span>
            </span>
          </div>
        </div>

        <div className="sim-insight">
          <strong>组合结构拆解：</strong>
          {portfolio.isUncappedLoss
            ? ' 警告：当前组合存在裸卖 Call 净空头，如果股价暴涨将面临理论上无上限亏损！试试在外侧买入虚值保护翼（如买 88P + 买 112C），把裸卖跨式改造为风险封顶的「铁鹰（Iron Condor）」。'
            : ` 当前组合最大亏损被严格锁定在 ${formatPnlValue(portfolio.maxLoss, false)}，${
                portfolio.netThetaPerDay > 0 ? '每日稳收正时间租金 Theta，' : '每日需支付时间租金 Theta，'
              }T+0 绿色曲线会随着时间流逝逐步向蓝色到期折线收拢。`}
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
          onResetChallenge={() => setInput(createL08DefaultChallengeInput())}
        />
      </div>
    </section>
  );
}
