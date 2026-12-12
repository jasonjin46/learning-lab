import { useMemo, useState } from 'react';
import { AlertTriangle, Clock, Repeat, Scale } from 'lucide-react';
import {
  CLEAR_LAKE_CASH_BUDGET_BENCHMARK,
  computeCashConversionCycle,
  computeTradeCreditAnnualCost,
  DEFAULT_L02_CHALLENGE_INPUT,
  evaluateL02CashDivergenceChallenge,
  FURNITURE_DIRECT_BAD_DEBT_BENCHMARK,
  simulateAccrualVsCash,
  type AccrualVsCashInput,
} from '../math/accrualVsCash';
import { ChallengeCard } from '../../../shell/ui/ChallengeCard';
import { MetricCard } from '../../../shell/ui/MetricCard';
import { SliderControl } from '../../../shell/ui/SliderControl';
import { BarChartSvg, LineChartSvg, type ChartSeries } from '../../../shell/ui/SvgChart';

type ViewTab = 'sandbox' | 'clearlake';

export function Sim02AccrualVsCash() {
  const [viewTab, setViewTab] = useState<ViewTab>('sandbox');
  const [growthRate, setGrowthRate] = useState(DEFAULT_L02_CHALLENGE_INPUT.annualGrowthRate);
  const [dso, setDso] = useState(DEFAULT_L02_CHALLENGE_INPUT.dso);
  const [dio, setDio] = useState(DEFAULT_L02_CHALLENGE_INPUT.dio);
  const [dpo, setDpo] = useState(DEFAULT_L02_CHALLENGE_INPUT.dpo);
  const [badDebtRate, setBadDebtRate] = useState(0);
  const [unwindFinalPeriod, setUnwindFinalPeriod] = useState(false);

  // Trade credit mini-calculator
  const [discountPct, setDiscountPct] = useState(0.02);
  const [discountDays, setDiscountDays] = useState(10);
  const [creditDays, setCreditDays] = useState(30);

  const simInput: AccrualVsCashInput = useMemo(
    () => ({
      ...DEFAULT_L02_CHALLENGE_INPUT,
      annualGrowthRate: growthRate,
      dso,
      dio,
      dpo,
      badDebtRate,
      periods: unwindFinalPeriod ? 5 : DEFAULT_L02_CHALLENGE_INPUT.periods,
      unwindFinalPeriod,
    }),
    [growthRate, dso, dio, dpo, badDebtRate, unwindFinalPeriod],
  );

  // Challenge is always evaluated on active ongoing periods (without liquidation unwind)
  const challengeEval = useMemo(
    () =>
      evaluateL02CashDivergenceChallenge({
        ...DEFAULT_L02_CHALLENGE_INPUT,
        annualGrowthRate: growthRate,
        dso,
        dio,
        dpo,
        badDebtRate,
      }),
    [growthRate, dso, dio, dpo, badDebtRate],
  );

  const sim = useMemo(() => simulateAccrualVsCash(simInput), [simInput]);
  const ccc = useMemo(() => computeCashConversionCycle(dso, dio, dpo), [dso, dio, dpo]);
  const safeCreditDays = Math.max(discountDays + 1, creditDays);
  const tradeCreditCost = useMemo(
    () => computeTradeCreditAnnualCost(discountPct, discountDays, safeCreditDays),
    [discountPct, discountDays, safeCreditDays],
  );

  const handleResetChallenge = () => {
    setViewTab('sandbox');
    setGrowthRate(DEFAULT_L02_CHALLENGE_INPUT.annualGrowthRate);
    setDso(DEFAULT_L02_CHALLENGE_INPUT.dso);
    setDio(DEFAULT_L02_CHALLENGE_INPUT.dio);
    setDpo(DEFAULT_L02_CHALLENGE_INPUT.dpo);
    setBadDebtRate(0);
    setUnwindFinalPeriod(false);
  };

  const applyAmazonPreset = () => {
    setViewTab('sandbox');
    setGrowthRate(0.25);
    setDso(18);
    setDio(35);
    setDpo(85);
    setBadDebtRate(0);
    setUnwindFinalPeriod(false);
  };

  const divergenceSeries: ChartSeries[] = useMemo(
    () => [
      {
        id: 'ni',
        label: '权责净利润 (Net Income)',
        color: 'var(--accent-primary)',
        values: sim.periods.map((p) => p.netIncome),
        strokeWidth: 2.6,
      },
      {
        id: 'cfo',
        label: '经营现金流 (CFO)',
        color: 'var(--accent-positive)',
        values: sim.periods.map((p) => p.cfo),
        strokeWidth: 2.8,
      },
      {
        id: 'fcf',
        label: '自由现金流 (FCF)',
        color: 'var(--accent-warning)',
        values: sim.periods.map((p) => p.fcf),
        strokeWidth: 2,
        dashed: true,
      },
    ],
    [sim.periods],
  );

  const cum = sim.cumulative;
  const lastPeriod = sim.periods[sim.periods.length - 1];

  return (
    <section className="sim-card" aria-label="权责发生制 vs 现金流与营运资本周期实验室">
      <div className="sim-header">
        <div className="sim-title-group">
          <span className="sim-eyebrow">INTERACTIVE LAB 02 · ACCRUAL VS CASH &amp; CCC</span>
          <h3 className="sim-title">权责利润 vs 现金流剪刀差实验室</h3>
        </div>
        <div className="pill-group" role="tablist" aria-label="实验室模式切换">
          <button
            type="button"
            role="tab"
            aria-selected={viewTab === 'sandbox'}
            className={`pill-btn ${viewTab === 'sandbox' ? 'active' : ''}`}
            onClick={() => setViewTab('sandbox')}
          >
            <Repeat size={14} style={{ verticalAlign: '-2px', marginRight: '0.3rem' }} />
            CCC 与增长失血沙盒
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={viewTab === 'clearlake'}
            className={`pill-btn ${viewTab === 'clearlake' ? 'active' : ''}`}
            onClick={() => setViewTab('clearlake')}
          >
            <Clock size={14} style={{ verticalAlign: '-2px', marginRight: '0.3rem' }} />
            2/10 net 30 与教材基准
          </button>
        </div>
      </div>

      <div className="sim-body">
        {viewTab === 'sandbox' ? (
          <>
            <div
              style={{
                padding: '0.6rem 0.85rem',
                borderRadius: 'var(--radius-md)',
                background: 'var(--accent-primary-soft)',
                fontSize: '0.82rem',
                color: 'var(--ink-secondary)',
                lineHeight: 1.55,
              }}
            >
              <strong style={{ color: 'var(--accent-primary)' }}>推荐先这样玩：</strong>
              先看默认「高增长失血陷阱（默认）」中蓝线（净利）上扬而绿线（CFO）深跌水下的剪刀差；再试着把 <code>DSO</code> 与 <code>DIO</code> 压低完成下方闯关，或点「验证终局清零：∑CFO ≡ ∑NI + ∑D&amp;A」核对全生命周期守恒！
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'center' }}>
              <span style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--ink-muted)' }}>快捷场景：</span>
              <button type="button" className="btn btn-sm btn-secondary" onClick={handleResetChallenge}>
                高增长失血陷阱（默认）
              </button>
              <button type="button" className="btn btn-sm btn-secondary" onClick={applyAmazonPreset}>
                亚马逊负营运资本（CCC = -32天）
              </button>
              <button
                type="button"
                className={`toggle-chip ${unwindFinalPeriod ? 'positive-on' : ''}`}
                onClick={() => setUnwindFinalPeriod((v) => !v)}
              >
                <Scale size={13} />
                <span>{unwindFinalPeriod ? '已开启终局清仓守恒检验' : '验证终局清零：∑CFO ≡ ∑NI + ∑D&A'}</span>
              </button>
            </div>

            <div className="sim-controls-grid">
              <SliderControl
                id="sim02-growth"
                label="年营收增速 g"
                value={growthRate}
                min={0}
                max={0.45}
                step={0.01}
                formatValue={(v) => `${(v * 100).toFixed(0)}%`}
                helpText="营收飙升越快，被应收与存货吸走的营运现金越多"
                onChange={setGrowthRate}
              />
              <SliderControl
                id="sim02-dso"
                label="应收账款天数 DSO（收款速度）"
                value={dso}
                min={10}
                max={180}
                step={5}
                formatValue={(v) => `${v} 天`}
                helpText="客户拖欠货款越久，现金回流越慢"
                onChange={setDso}
              />
              <SliderControl
                id="sim02-dio"
                label="存货周转天数 DIO（囤货时间）"
                value={dio}
                min={5}
                max={180}
                step={5}
                formatValue={(v) => `${v} 天`}
                helpText="货压在仓库里越久，现金被死死锁住"
                onChange={setDio}
              />
              <SliderControl
                id="sim02-dpo"
                label="应付账款天数 DPO（欠上游账期）"
                value={dpo}
                min={5}
                max={120}
                step={5}
                formatValue={(v) => `${v} 天`}
                helpText="能无息占用供应商资金的天数（但拖过头伤信誉）"
                onChange={setDpo}
              />
              <SliderControl
                id="sim02-baddebt"
                label="坏账计提比例（占营收）"
                value={badDebtRate}
                min={0}
                max={0.08}
                step={0.005}
                formatValue={(v) => `${(v * 100).toFixed(1)}%`}
                helpText="备抵法下当期扣减利润，但属于非现金费用"
                onChange={setBadDebtRate}
              />
            </div>

            {/* CCC Visual Formula Strip */}
            <div
              style={{
                padding: '0.7rem 0.95rem',
                borderRadius: 'var(--radius-md)',
                background: ccc < 0 ? 'var(--accent-positive-soft)' : ccc > 120 ? 'var(--accent-danger-soft)' : 'var(--bg-subtle)',
                border: `1px solid ${ccc < 0 ? 'var(--accent-positive-border)' : ccc > 120 ? 'var(--accent-danger-border)' : 'var(--border-subtle)'}`,
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '0.5rem',
                fontSize: '0.84rem',
              }}
            >
              <span>
                <strong>现金转化周期 CCC：</strong>
                <span className="mono">DIO ({dio}d) + DSO ({dso}d) − DPO ({dpo}d) = </span>
                <strong className="mono" style={{ color: ccc < 0 ? 'var(--accent-positive)' : ccc > 120 ? 'var(--accent-danger)' : 'var(--ink-primary)' }}>
                  {ccc} 天
                </strong>
              </span>
              <span style={{ fontSize: '0.78rem', color: 'var(--ink-secondary)' }}>
                {ccc < 0
                  ? '负 CCC 印钞机：先收客户钱、卖完货，几十天后才给供应商结账！'
                  : `每做一笔生意，你的现金要垫付在外部整整 ${ccc} 天才能流回银行卡。`}
              </span>
            </div>

            <div className="sim-metrics-grid">
              <MetricCard
                label="累计净利润 (NI)"
                value={cum.netIncome.toFixed(0)}
                hint={`末期净利润 ${lastPeriod.netIncome.toFixed(0)}`}
                tone={cum.netIncome > 0 ? 'positive' : 'danger'}
              />
              <MetricCard
                label="累计经营现金流 (CFO)"
                value={cum.cfo.toFixed(0)}
                hint={`营运资本净占用 ΔNWC = ${cum.deltaNwc >= 0 ? '+' : ''}${cum.deltaNwc.toFixed(0)}`}
                tone={cum.cfo > 0 ? 'positive' : 'danger'}
              />
              <MetricCard
                label="现金含金量 (CFO / NI)"
                value={`${cum.cfoToNi.toFixed(2)}x`}
                hint={cum.cfoToNi >= 0.85 ? '现金流扎实匹配利润' : '利润大概率停留在白条与库存上'}
                tone={cum.cfoToNi >= 0.85 ? 'positive' : cum.cfoToNi < 0 ? 'danger' : 'warning'}
              />
              <MetricCard
                label="末期自由现金流 (FCF)"
                value={lastPeriod.fcf.toFixed(0)}
                hint={`经营现金流扣掉设备资本开支后的余钱（第 5 课详拆）· 累计 ${cum.fcf.toFixed(0)}`}
                tone={lastPeriod.fcf > 0 ? 'positive' : 'danger'}
              />
            </div>

            {cum.netIncome > 0 && cum.cfo < 0 && (
              <div
                role="alert"
                style={{
                  padding: '0.7rem 0.95rem',
                  borderRadius: 'var(--radius-md)',
                  background: 'var(--accent-danger-soft)',
                  border: '1px solid var(--accent-danger-border)',
                  color: 'var(--accent-danger)',
                  fontSize: '0.84rem',
                  display: 'flex',
                  gap: '0.55rem',
                  alignItems: 'flex-start',
                }}
              >
                <AlertTriangle size={17} style={{ flexShrink: 0, marginTop: '2px' }} />
                <div>
                  <strong>“越卖越缺钱”典型警报：</strong>
                  累计账面利润 +{cum.netIncome.toFixed(0)}，但累计经营现金流却是 {cum.cfo.toFixed(0)}！因为每年营收高速膨胀，多出来的利润全被 <strong>ΔNWC (+{cum.deltaNwc.toFixed(0)})</strong> 吸进了应收账款和仓库存货。
                </div>
              </div>
            )}

            <div className="chart-frame">
              <LineChartSvg
                series={divergenceSeries}
                horizontalGuides={[{ y: 0, label: '现金流盈亏线 (0)', color: 'var(--accent-danger)', dashed: true }]}
                yFormat={(v) => v.toFixed(0)}
                xLabels={(idx) => `第${idx + 1}年`}
                ariaLabel="多年度权责净利润与经营现金流剪刀差演化曲线"
              />
              <div className="chart-legend">
                <span className="legend-item">
                  <span className="legend-swatch" style={{ background: 'var(--accent-primary)' }} />
                  权责净利润 (Net Income)
                </span>
                <span className="legend-item">
                  <span className="legend-swatch" style={{ background: 'var(--accent-positive)' }} />
                  经营现金流 (CFO)
                </span>
                <span className="legend-item">
                  <span className="legend-swatch" style={{ background: 'var(--accent-warning)' }} />
                  自由现金流 (FCF)
                </span>
              </div>
            </div>

            {unwindFinalPeriod && (
              <div className="sim-insight">
                <strong>终局清零守恒检验已触发：</strong>
                第 5 期业务停止并收回全部应收、清仓全部存货、付清全部应付（累计 ΔNWC ={' '}
                <code className="mono">{cum.deltaNwc.toFixed(4)}</code>）。此时累计{' '}
                <code className="mono">CFO ({cum.cfo.toFixed(1)}) ≡ NI ({cum.netIncome.toFixed(1)}) + D&amp;A ({cum.da.toFixed(1)})</code>
                ，且因累计 CapEx ≡ D&amp;A，累计{' '}
                <code className="mono">FCF ({cum.fcf.toFixed(1)}) ≡ NI ({cum.netIncome.toFixed(1)})</code>
                （守恒误差 {cum.identityError.toExponential(1)}）！证明权责发生制与现金流只是“时间错位”，全生命周期总额严格一致。
              </div>
            )}
          </>
        ) : (
          /* Tab 2: 2/10 net 30 calculator + Clear Lake & Furniture Direct benchmarks */
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div
              style={{
                padding: '0.6rem 0.85rem',
                borderRadius: 'var(--radius-md)',
                background: 'var(--accent-primary-soft)',
                fontSize: '0.82rem',
                color: 'var(--ink-secondary)',
                lineHeight: 1.55,
              }}
            >
              <strong style={{ color: 'var(--accent-primary)' }}>推荐先这样玩：</strong>
              先拖动「早付折扣率」与「全额到期账期（天）」，感受为什么放弃 <code>2%</code> 折扣等价于借年化 <code>36.73%</code> 高利贷；再对照下方 Clear Lake 现金断流案与 Furniture Direct 三种坏账差异图！
            </div>

            <div className="compare-card">
              <h4 style={{ marginBottom: '0.5rem', color: 'var(--accent-warning)', fontSize: '0.96rem' }}>
                商业信用隐含高利贷计算器（如 <code>2/10, net 30</code>）
              </h4>
              <p style={{ fontSize: '0.84rem', marginBottom: '0.75rem' }}>
                供应商写着“10 天内付款打 98 折（2% 折扣），最晚 30 天内付全款”。很多人以为“免费白借 20 天”，其实放弃 2% 折扣按 360 天单利年化（APR 口径）高达{' '}
                <strong className="mono" style={{ color: 'var(--accent-danger)' }}>
                  {(tradeCreditCost * 100).toFixed(2)}%
                </strong>
                ！
              </p>
              <div className="sim-controls-grid">
                <SliderControl
                  id="sim02-disc"
                  label="早付折扣率"
                  value={discountPct}
                  min={0.005}
                  max={0.05}
                  step={0.005}
                  formatValue={(v) => `${(v * 100).toFixed(1)}%`}
                  onChange={setDiscountPct}
                />
                <SliderControl
                  id="sim02-discdays"
                  label="折扣窗口期（天）"
                  value={discountDays}
                  min={5}
                  max={20}
                  step={1}
                  formatValue={(v) => `${v} 天`}
                  onChange={setDiscountDays}
                />
                <SliderControl
                  id="sim02-creditdays"
                  label="全额到期账期（天）"
                  value={safeCreditDays}
                  min={discountDays + 5}
                  max={90}
                  step={5}
                  formatValue={(v) => `${v} 天`}
                  onChange={setCreditDays}
                />
              </div>
              <div className="sim-metrics-grid" style={{ marginTop: '0.75rem' }}>
                <MetricCard
                  label="放弃折扣隐含年化利率 (APR)"
                  value={`${(tradeCreditCost * 100).toFixed(2)}%`}
                  hint={`按 360 天单利年化（APR 口径）高达 36.73%（2/10, net 30），比银行 6%~8% 贷款贵数倍`}
                  tone={tradeCreditCost > 0.15 ? 'danger' : 'warning'}
                />
                <MetricCard
                  label="实际多借天数"
                  value={`${safeCreditDays - discountDays} 天`}
                  hint={`2/10, net 30 按 360 天单利年化（APR 口径）高达 36.73%`}
                  tone="neutral"
                />
              </div>
            </div>

            <div className="compare-grid">
              <div className="compare-card">
                <h4 style={{ marginBottom: '0.45rem', color: 'var(--accent-danger)', fontSize: '0.94rem' }}>
                  OpenStax Clear Lake 月度现金断流案
                </h4>
                <p style={{ fontSize: '0.83rem', marginBottom: '0.45rem' }}>
                  全年预计净利润高达 <strong>${CLEAR_LAKE_CASH_BUDGET_BENCHMARK.fullYearExpectedNetIncome.toLocaleString()}</strong>，但因为应收账期 <strong>{CLEAR_LAKE_CASH_BUDGET_BENCHMARK.arDays} 天</strong>、应付账期仅 <strong>{CLEAR_LAKE_CASH_BUDGET_BENCHMARK.apDays} 天</strong>：
                </p>
                <p style={{ fontSize: '0.83rem', marginBottom: 0 }}>
                  仅 3 月单月现金流就跌出 <strong>-${Math.abs(CLEAR_LAKE_CASH_BUDGET_BENCHMARK.marchCashDeficit).toLocaleString()}</strong> 缺口；若遇衰退销售额跌至 60%，净利更骤降 65% 至 <strong>${CLEAR_LAKE_CASH_BUDGET_BENCHMARK.recessionNetIncome.toLocaleString()}</strong>。
                </p>
              </div>
              <div className="compare-card">
                <h4 style={{ marginBottom: '0.45rem', color: 'var(--accent-primary)', fontSize: '0.94rem' }}>
                  OpenStax Furniture Direct 坏账三法差异
                </h4>
                <BarChartSvg
                  height={195}
                  items={[
                    { label: '销售额百分比法', value: FURNITURE_DIRECT_BAD_DEBT_BENCHMARK.incomeStatementPctOfSales, color: 'var(--accent-primary)' },
                    { label: '应收余额百分比', value: FURNITURE_DIRECT_BAD_DEBT_BENCHMARK.balanceSheetPctOfAr, color: 'var(--accent-positive)' },
                    { label: '账龄分析法', value: FURNITURE_DIRECT_BAD_DEBT_BENCHMARK.balanceSheetAging, color: 'var(--accent-warning)' },
                  ]}
                  yFormat={(v) => `$${Math.round(v / 1000)}k`}
                  ariaLabel="同一组数据三种坏账估计方法得出不同坏账准备对比"
                />
              </div>
            </div>
          </div>
        )}

        <ChallengeCard
          courseSlug="financial-statements-101"
          lessonId="lesson-02-accrual-vs-cash"
          challengeId="ch-02-fix-cash-divergence"
          title="闯关任务：在不砍死增长的前提下，止住“纸面赚大钱、账上大失血”"
          goal="在保持健康增长（年营收增速 ≥ 5%）的前提下，通过收紧应收账期（DSO）、加快存货周转（DIO）或优化应付账期（DPO），使累计 CFO / 净利润 ≥ 0.85 且累计与末期 CFO 均转正。"
          isSolved={challengeEval.isSolved}
          hint="别把增速 g 拖成 0% 躺平作弊！保持 g ≥ 10%~20%，试着把 DSO（默认 135 天）和 DIO（默认 110 天）压回 30~45 天区间，同时把 DPO 适度拉长到 40~60 天，看看蓝线（净利润）和绿线（CFO）如何迅速靠拢！"
          insightSummary="高速增长的公司最容易在黎明前现金窒息——营收每涨 1 元都要先垫付应收和存货。真正的稳健扩张不是停止增长，而是把现金转化周期（CCC = DIO + DSO - DPO）压下来，让赚到的每一分利润快速回流为现金。"
          checklist={challengeEval.checklist}
          progressLabel={challengeEval.progressLabel}
          onResetChallenge={handleResetChallenge}
        />
      </div>
    </section>
  );
}
