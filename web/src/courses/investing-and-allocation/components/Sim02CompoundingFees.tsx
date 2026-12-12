import { useMemo, useState } from 'react';
import { RotateCcw, ShieldCheck } from 'lucide-react';
import { computeMonthlyFeeComparisonBenchmark } from '../math/compoundingFees';
import {
  createL02DefaultChallengeInput,
  evaluateL02Challenge,
  INVESTING_CHALLENGES,
  type L02ChallengeInput,
} from '../math/challenges';
import { ChallengeCard } from '../../../shell/ui/ChallengeCard';
import { MetricCard } from '../../../shell/ui/MetricCard';
import { SliderControl } from '../../../shell/ui/SliderControl';
import { BarChartSvg, LineChartSvg } from '../../../shell/ui/SvgChart';

const CHALLENGE_META = INVESTING_CHALLENGES[1];

const VANGUARD_FEE_TIERS = [
  { label: '0.1% 低费指数', fee: 0.001 },
  { label: '0.7% 中等费率', fee: 0.007 },
  { label: '1.3% 传统主动', fee: 0.013 },
  { label: '2.0% 极高费率', fee: 0.02 },
];

export function Sim02CompoundingFees() {
  const [input, setInput] = useState<L02ChallengeInput>(() => createL02DefaultChallengeInput());

  const evaluation = useMemo(() => evaluateL02Challenge(input), [input]);
  const res = evaluation.result;

  const handleReset = () => {
    setInput(createL02DefaultChallengeInput());
  };

  const applyPreset = (kind: 'dilemma' | 'low-cost-index' | 'savings-power' | 'vanguard-100k') => {
    if (kind === 'dilemma') {
      setInput(createL02DefaultChallengeInput());
    } else if (kind === 'low-cost-index') {
      setInput({
        initialPrincipal: 100_000,
        annualContribution: 6_000,
        contributionGrowthRate: 0.0,
        grossAnnualReturn: 0.065,
        annualFeeRate: 0.0008,
        annualTaxDragRate: 0.0015,
        inflationRate: 0.025,
        horizonYears: 30,
        useTaxAdvantagedAccount: true,
      });
    } else if (kind === 'savings-power') {
      setInput({
        initialPrincipal: 50_000,
        annualContribution: 12_000,
        contributionGrowthRate: 0.05,
        grossAnnualReturn: 0.055,
        annualFeeRate: 0.001,
        annualTaxDragRate: 0.0015,
        inflationRate: 0.025,
        horizonYears: 30,
        useTaxAdvantagedAccount: true,
      });
    } else {
      setInput({
        initialPrincipal: 100_000,
        annualContribution: 0,
        contributionGrowthRate: 0,
        grossAnnualReturn: 0.06,
        annualFeeRate: 0.001,
        annualTaxDragRate: 0,
        inflationRate: 0.025,
        horizonYears: 30,
        useTaxAdvantagedAccount: true,
      });
    }
  };

  const lineSeries = useMemo(
    () => [
      {
        id: 'gross-nominal',
        label: '零费零税理想复利线',
        color: 'var(--ink-muted)',
        values: res.points.map((p) => p.grossNominalWealth),
        dashed: true,
        strokeWidth: 1.8,
      },
      {
        id: 'net-nominal',
        label: '扣费扣税后名义净值',
        color: 'var(--accent-primary)',
        values: res.points.map((p) => p.netNominalWealth),
        strokeWidth: 2.5,
      },
      {
        id: 'net-real',
        label: '扣通胀后真实购买力',
        color: 'var(--accent-positive)',
        values: res.points.map((p) => p.netRealWealth),
        strokeWidth: 2.3,
      },
      {
        id: 'principal',
        label: '累计投入本金',
        color: 'var(--accent-warning)',
        values: res.points.map((p) => p.totalContributed),
        dashed: true,
        strokeWidth: 1.5,
      },
    ],
    [res.points],
  );

  const barItems = useMemo(
    () => [
      {
        label: '零摩擦理想终值',
        value: Math.round(res.terminalGrossNominal),
        color: 'var(--accent-primary)',
        subLabel: '100% 市场回报',
      },
      {
        label: '管理费吞噬',
        value: Math.round(res.feeDragDollars),
        color: 'var(--accent-danger)',
        subLabel: `占 ${res.feeDragShareOfGrossPct.toFixed(1)}%`,
      },
      {
        label: '税耗吞噬',
        value: Math.round(res.taxDragDollars),
        color: 'var(--accent-warning)',
        subLabel: '频繁换手代价',
      },
      {
        label: '真实购买力终值',
        value: Math.round(res.terminalNetReal),
        color: 'var(--accent-positive)',
        subLabel: '今日美元购买力',
      },
    ],
    [res],
  );

  const vanguardBenchmarks = useMemo(() => {
    const base = computeMonthlyFeeComparisonBenchmark(100_000, 0.06, 0.001, 30);
    return VANGUARD_FEE_TIERS.map((tier) => {
      const val = computeMonthlyFeeComparisonBenchmark(100_000, 0.06, tier.fee, 30);
      const lostPct = ((base - val) / base) * 100;
      return { ...tier, terminal: val, lostPct };
    });
  }, []);

  const fmtDollar = (v: number) =>
    v >= 1_000_000 ? `$${(v / 1_000_000).toFixed(2)}M` : `$${Math.round(v / 1000)}k`;

  return (
    <section className="sim-card" aria-label="30年复利与费率税耗侵蚀模拟器">
      <div className="sim-header">
        <div className="sim-title-group">
          <span className="sim-eyebrow">INTERACTIVE LAB 02 · COMPOUNDING &amp; FEE DRAG</span>
          <h3 className="sim-title">复利与费率黑洞实验室：1.5% 年费如何吞掉四成终值</h3>
        </div>
        <div className="pill-group" role="group" aria-label="情景预设">
          <button type="button" className="pill-btn" onClick={() => applyPreset('dilemma')}>
            默认高费困境
          </button>
          <button type="button" className="pill-btn" onClick={() => applyPreset('low-cost-index')}>
            低费指数+延税
          </button>
          <button type="button" className="pill-btn" onClick={() => applyPreset('savings-power')}>
            加储蓄5%/年
          </button>
          <button type="button" className="pill-btn" onClick={() => applyPreset('vanguard-100k')}>
            $100k 零追加对照
          </button>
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
          先看初始「1.65% 费率 + 1.10% 应税拖累」下，灰虚线（零摩擦）和绿线（实际购买力）之间的巨大裂口；
          再把「年化总费率（管理费+交易摩擦）」拖到 <code>0.08%–0.15%</code>，并点击下方「应税高换手结构：开启中（点击切换为延税账户）」按钮，见证几十万美元如何回到自己口袋！
        </div>

        <div className="sim-controls-grid">
          <SliderControl
            id="l02-fee"
            label="年化总费率（管理费+交易摩擦）"
            value={Math.round(input.annualFeeRate * 10000) / 100}
            min={0.04}
            max={2.5}
            step={0.02}
            formatValue={(v) => `${v.toFixed(2)}%（${Math.round(v * 100)} bps）`}
            helpText="宽基指数通常 0.05%–0.15%；传统主动基金常在 1.0%–2.0%"
            onChange={(v) => setInput((prev) => ({ ...prev, annualFeeRate: v / 100 }))}
          />
          <SliderControl
            id="l02-tax"
            label="应税账户换手税耗（关闭延税时生效）"
            value={Math.round(input.annualTaxDragRate * 10000) / 100}
            min={0}
            max={2.0}
            step={0.05}
            formatValue={(v) =>
              input.useTaxAdvantagedAccount
                ? `延税锁定 ≤ 0.15%`
                : `${v.toFixed(2)}%/年`
            }
            helpText="高频换手每年卖出赚价差（实现资本利得），持续提前缴税抽本金"
            onChange={(v) => setInput((prev) => ({ ...prev, annualTaxDragRate: v / 100 }))}
          />
          <SliderControl
            id="l02-gross"
            label="市场税前名义年化回报"
            value={Math.round(input.grossAnnualReturn * 1000) / 10}
            min={3.0}
            max={10.0}
            step={0.5}
            formatValue={(v) => `${v.toFixed(1)}%`}
            onChange={(v) => setInput((prev) => ({ ...prev, grossAnnualReturn: v / 100 }))}
          />
          <SliderControl
            id="l02-contrib"
            label="每年新增储蓄投入"
            value={input.annualContribution}
            min={0}
            max={24_000}
            step={1_000}
            formatValue={(v) => `$${v.toLocaleString('en-US')}/年`}
            onChange={(v) => setInput((prev) => ({ ...prev, annualContribution: v }))}
          />
          <SliderControl
            id="l02-esc"
            label="每年储蓄金额递增率"
            value={Math.round(input.contributionGrowthRate * 100)}
            min={0}
            max={10}
            step={1}
            formatValue={(v) => `+${v}%/年`}
            helpText="加薪后同步提高定投额，威力常胜过追逐高收益"
            onChange={(v) => setInput((prev) => ({ ...prev, contributionGrowthRate: v / 100 }))}
          />
          <SliderControl
            id="l02-years"
            label="复利持有年限"
            value={input.horizonYears}
            min={5}
            max={40}
            step={1}
            formatValue={(v) => `${v} 年`}
            onChange={(v) => setInput((prev) => ({ ...prev, horizonYears: v }))}
          />
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem', alignItems: 'center' }}>
          <button
            type="button"
            className={`toggle-chip ${input.useTaxAdvantagedAccount ? 'positive-on' : 'danger-on'}`}
            onClick={() =>
              setInput((prev) => ({
                ...prev,
                useTaxAdvantagedAccount: !prev.useTaxAdvantagedAccount,
              }))
            }
          >
            <ShieldCheck size={15} />
            <span>
              {input.useTaxAdvantagedAccount
                ? '延税/低换手结构：已开启（税耗封顶 0.15%）'
                : '应税高换手结构：开启中（点击切换为延税账户）'}
            </span>
          </button>
          <span style={{ fontSize: '0.8rem', color: 'var(--ink-muted)' }}>
            初始本金：${input.initialPrincipal.toLocaleString('en-US')} ｜ 年通胀：{(input.inflationRate * 100).toFixed(1)}%
          </span>
        </div>

        <div className="sim-metrics-grid">
          <MetricCard
            label={`${input.horizonYears} 年零摩擦理想终值`}
            value={`$${Math.round(res.terminalGrossNominal).toLocaleString('en-US')}`}
            hint={`总投入本金 $${Math.round(res.terminalTotalContributed).toLocaleString('en-US')}`}
          />
          <MetricCard
            label="费用 + 税耗总吞噬"
            value={`${res.totalFrictionShareOfGrossPct.toFixed(1)}%`}
            hint={`合计流失 $${Math.round(res.feeDragDollars + res.taxDragDollars).toLocaleString('en-US')}`}
            tone={res.totalFrictionShareOfGrossPct <= 10 ? 'positive' : 'danger'}
          />
          <MetricCard
            label="期末真实购买力（扣通胀）"
            value={`$${Math.round(res.terminalNetReal).toLocaleString('en-US')}`}
            hint={`净实际复合增速 ${(res.effectiveNetRealCagr * 100).toFixed(2)}%/年`}
            tone={res.terminalNetReal >= 520_000 ? 'positive' : 'warning'}
          />
          <MetricCard
            label="攒够 $500k 所需年数"
            value={res.yearsTo500k !== null ? `${res.yearsTo500k} 年` : '> 60 年'}
            hint="越低费率 + 越稳储蓄，达标越早"
            tone={res.yearsTo500k !== null && res.yearsTo500k <= 22 ? 'positive' : 'neutral'}
          />
        </div>

        <div className="compare-grid">
          <div className="compare-card">
            <strong style={{ fontSize: '0.9rem', display: 'block', marginBottom: '0.45rem' }}>
              {input.horizonYears} 年复利分化轨迹（理想线 vs 净值 vs 真实购买力）
            </strong>
            <div className="chart-frame">
              <LineChartSvg
                series={lineSeries}
                xLabels={(i) => `第${i}年`}
                yFormat={fmtDollar}
                ariaLabel="多年复利与费率税耗对比曲线"
              />
              <div className="chart-legend">
                {lineSeries.map((s) => (
                  <span key={s.id} className="legend-item">
                    <span className="legend-swatch" style={{ background: s.color }} />
                    <span>{s.label}</span>
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="compare-card">
            <strong style={{ fontSize: '0.9rem', display: 'block', marginBottom: '0.45rem' }}>
              期末财富去向拆解：谁搬走了你的复利？
            </strong>
            <div className="chart-frame">
              <BarChartSvg
                items={barItems}
                yFormat={fmtDollar}
                ariaLabel="费用与税耗吞噬柱状对比"
              />
            </div>
          </div>
        </div>

        {/* Vanguard $100k @ 6% 30-year Benchmark Card */}
        <div className="callout callout-intuition" style={{ margin: 0 }}>
          <div className="callout-title">
            <span>先锋基准卡：$100,000 本金、年化 6% 回报持有 30 年（无追加投入）</span>
          </div>
          <div className="data-table-wrap" style={{ marginTop: '0.5rem' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>年化费率档位</th>
                  <th className="num">30 年后期末净值（6% 有效年化月度扣费）</th>
                  <th className="num">相对 0.1% 指数基金缩水</th>
                </tr>
              </thead>
              <tbody>
                {vanguardBenchmarks.map((row) => (
                  <tr key={row.label}>
                    <td><strong>{row.label}</strong></td>
                    <td className="num">${Math.round(row.terminal).toLocaleString('en-US')}</td>
                    <td className="num">
                      {row.lostPct < 0.1 ? '基准（0%）' : `−${row.lostPct.toFixed(1)}%`}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p style={{ fontSize: '0.76rem', color: 'var(--ink-muted)', margin: '0.45rem 0 0' }}>
            注：先锋《投资成功原则》按几何费率折算 (1+r)/(1+f) 计（0.1%→$557,383；0.7%→$465,899；1.3%→$389,846；2.0%→$317,081，−43.1%），与上表月度扣费误差 &lt; 0.4%。
          </p>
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
