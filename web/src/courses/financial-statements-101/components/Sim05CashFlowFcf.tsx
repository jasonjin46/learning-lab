import { useMemo, useState } from 'react';
import { AlertTriangle, Compass, Layers } from 'lucide-react';
import {
  CLEAR_LAKE_FCF_BENCHMARK,
  computeIas7FcfShift,
  DEFAULT_L05_FAKE_CASH_COW,
  evaluateL05FakeCashCowChallenge,
  IAS7_WORLD_WIDE_CO_CASE,
  LEHMAN_2007_WARNING_CASE,
  LIFECYCLE_PATTERNS,
  type CashFlowFcfInput,
  type LifecyclePatternId,
} from '../math/cashFlowFcf';
import { ChallengeCard } from '../../../shell/ui/ChallengeCard';
import { MetricCard } from '../../../shell/ui/MetricCard';
import { SliderControl } from '../../../shell/ui/SliderControl';
import { BarChartSvg } from '../../../shell/ui/SvgChart';

type ModeTab = 'fcf' | 'ias7';

const LIFECYCLE_SAMPLE_INPUTS: Record<LifecyclePatternId, CashFlowFcfInput> = {
  'cash-cow': {
    ebit: 220,
    interestExpense: 15,
    taxRate: 0.25,
    da: 80,
    capex: 90,
    deltaNwc: 10,
    maintenanceCapex: 80,
    netBorrowing: -10,
    dividendsPaid: 60,
    buybacks: 30,
    beginningCash: 50,
  },
  'high-growth': {
    ebit: 120,
    interestExpense: 20,
    taxRate: 0.25,
    da: 40,
    capex: 180,
    deltaNwc: 25,
    maintenanceCapex: 50,
    netBorrowing: 90,
    equityIssued: 40,
    dividendsPaid: 0,
    buybacks: 0,
    beginningCash: 60,
  },
  'startup-builder': {
    ebit: -80,
    interestExpense: 5,
    taxRate: 0,
    da: 15,
    capex: 90,
    deltaNwc: 20,
    maintenanceCapex: 20,
    netBorrowing: 30,
    equityIssued: 160,
    dividendsPaid: 0,
    buybacks: 0,
    beginningCash: 40,
  },
  restructuring: {
    ebit: 90,
    interestExpense: 25,
    taxRate: 0.25,
    da: 45,
    capex: 20,
    deltaNwc: -15,
    maintenanceCapex: 40,
    assetSalesProceeds: 110,
    netBorrowing: -80,
    dividendsPaid: 10,
    buybacks: 0,
    beginningCash: 35,
  },
  'distress-lifeline': {
    ebit: -40,
    interestExpense: 30,
    taxRate: 0,
    da: 35,
    capex: 15,
    deltaNwc: 15,
    maintenanceCapex: 40,
    assetSalesProceeds: 80,
    netBorrowing: 60,
    dividendsPaid: 0,
    buybacks: 0,
    beginningCash: 25,
  },
  'liquidation-workout': {
    ebit: -60,
    interestExpense: 35,
    taxRate: 0,
    da: 30,
    capex: 10,
    deltaNwc: 10,
    maintenanceCapex: 30,
    assetSalesProceeds: 120,
    netBorrowing: -70,
    dividendsPaid: 0,
    buybacks: 0,
    beginningCash: 40,
  },
  'war-chest': {
    ebit: 150,
    interestExpense: 10,
    taxRate: 0.25,
    da: 35,
    capex: 25,
    deltaNwc: 0,
    maintenanceCapex: 30,
    assetSalesProceeds: 70,
    netBorrowing: 100,
    equityIssued: 50,
    dividendsPaid: 0,
    buybacks: 0,
    beginningCash: 80,
  },
  'cash-burn-spiral': {
    ebit: -70,
    interestExpense: 25,
    taxRate: 0,
    da: 25,
    capex: 60,
    deltaNwc: 20,
    maintenanceCapex: 40,
    netBorrowing: -30,
    dividendsPaid: 10,
    buybacks: 0,
    beginningCash: 220,
  },
};

export function Sim05CashFlowFcf() {
  const [modeTab, setModeTab] = useState<ModeTab>('fcf');
  const [input, setInput] = useState<CashFlowFcfInput>(() => ({ ...DEFAULT_L05_FAKE_CASH_COW }));

  // IAS 7 toggle state
  const [useIfrsIas7, setUseIfrsIas7] = useState(false);

  const challengeEval = useMemo(() => evaluateL05FakeCashCowChallenge(input), [input]);
  const res = challengeEval.analysis;
  const maint = input.maintenanceCapex ?? 80;

  const ias7Shift = useMemo(
    () =>
      computeIas7FcfShift({
        usGaapCfo: 2.0,
        capex: 0.5,
        interestPaidReclassifiedToCff: useIfrsIas7
          ? IAS7_WORLD_WIDE_CO_CASE.interestPaidReclassifiedToCff
          : 0,
        interestDividendsRecdReclassifiedToCfi: useIfrsIas7
          ? IAS7_WORLD_WIDE_CO_CASE.interestDividendsRecdReclassifiedToCfi
          : 0,
        investmentTaxReclassifiedToCfi: useIfrsIas7
          ? IAS7_WORLD_WIDE_CO_CASE.investmentTaxReclassifiedToCfi
          : 0,
      }),
    [useIfrsIas7],
  );

  const handleResetChallenge = () => {
    setModeTab('fcf');
    setInput({ ...DEFAULT_L05_FAKE_CASH_COW });
  };

  const applyLifecyclePreset = (id: LifecyclePatternId) => {
    setInput({ ...LIFECYCLE_SAMPLE_INPUTS[id] });
  };

  return (
    <section className="sim-card" aria-label="现金流量表 8 种生命周期画像与 FCFF/FCFE 实验室">
      <div className="sim-header">
        <div className="sim-title-group">
          <span className="sim-eyebrow">INTERACTIVE LAB 05 · LIFECYCLE PATTERNS &amp; EXACT FCFF / FCFE</span>
          <h3 className="sim-title">现金流画像与自由现金流实验室：识别“伪现金牛”</h3>
        </div>
        <div className="pill-group" role="tablist" aria-label="视图切换">
          <button
            type="button"
            role="tab"
            aria-selected={modeTab === 'fcf'}
            className={`pill-btn ${modeTab === 'fcf' ? 'active' : ''}`}
            onClick={() => setModeTab('fcf')}
          >
            <Compass size={14} style={{ verticalAlign: '-2px', marginRight: '0.3rem' }} />
            8 种画像与 FCFF/FCFE 诊断
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={modeTab === 'ias7'}
            className={`pill-btn ${modeTab === 'ias7' ? 'active' : ''}`}
            onClick={() => setModeTab('ias7')}
          >
            <Layers size={14} style={{ verticalAlign: '-2px', marginRight: '0.3rem' }} />
            GAAP vs IFRS (IAS 7) &amp; 雷曼案
          </button>
        </div>
      </div>

      <div className="sim-body">
        {modeTab === 'fcf' ? (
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
              先点顶部 8 种生命周期卡片体会不同阶段企业的现金流符号；再看默认「伪现金牛」警报，把「资本开支 CapEx」拉回维护底线 <code>80</code>、把「净举债」压到 <code>≤ 0</code>，亲自改造成真现金牛！
            </div>

            {/* 8-pattern Lifecycle Selector Matrix */}
            <div>
              <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--ink-primary)', marginBottom: '0.45rem' }}>
                点击任意生命周期符号组合，一键载入典型财务画像（当前匹配：
                <span style={{ color: 'var(--accent-primary)' }}>
                  {res.lifecycle.pattern} {res.lifecycle.label}
                </span>
                ）
              </div>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 175px), 1fr))',
                  gap: '0.45rem',
                }}
              >
                {LIFECYCLE_PATTERNS.map((p) => {
                  const isActive = res.lifecycle.id === p.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => applyLifecyclePreset(p.id)}
                      style={{
                        textAlign: 'left',
                        padding: '0.5rem 0.65rem',
                        borderRadius: 'var(--radius-sm)',
                        border: `1px solid ${isActive ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
                        background: isActive ? 'var(--accent-primary-soft)' : 'var(--bg-page)',
                        color: 'var(--ink-primary)',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '0.15rem',
                      }}
                    >
                      <span className="mono" style={{ fontSize: '0.78rem', fontWeight: 700, color: isActive ? 'var(--accent-primary)' : 'var(--ink-muted)' }}>
                        {p.pattern}
                      </span>
                      <span style={{ fontSize: '0.78rem', fontWeight: 600 }}>{p.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Active Lifecycle Diagnosis Strip */}
            <div className="sim-insight">
              <strong>当前画像诊断 · {res.lifecycle.pattern} {res.lifecycle.label}：</strong>
              {res.lifecycle.intuition}
              <span style={{ display: 'block', marginTop: '0.25rem', fontSize: '0.8rem', color: 'var(--accent-warning)' }}>
                风控提示：{res.lifecycle.riskWarning}
              </span>
            </div>

            {/* Sliders */}
            <div className="sim-controls-grid">
              <SliderControl
                id="sim05-ebit"
                label="营业利润 EBIT"
                value={input.ebit}
                min={-100}
                max={320}
                step={10}
                formatValue={(v) => `${v}`}
                helpText={`税后营业利润 NOPAT = EBIT(1−t) = ${res.nopat.toFixed(1)}`}
                onChange={(v) => setInput((p) => ({ ...p, ebit: v }))}
              />
              <SliderControl
                id="sim05-capex"
                label={`资本开支 CapEx（维护底线 ${maint}）`}
                value={input.capex}
                min={0}
                max={200}
                step={5}
                formatValue={(v) => `${v}`}
                helpText={res.isUnderInvestingTrap ? '警告：低于维护底线，正在吃老本！' : '设备维持更新充足'}
                onChange={(v) => setInput((p) => ({ ...p, capex: v }))}
              />
              <SliderControl
                id="sim05-nwc"
                label="营运资本增加 ΔNWC"
                value={input.deltaNwc}
                min={-40}
                max={80}
                step={5}
                formatValue={(v) => `${v >= 0 ? '+' : ''}${v}`}
                helpText="应收与存货膨胀越猛，越吞噬 FCFF"
                onChange={(v) => setInput((p) => ({ ...p, deltaNwc: v }))}
              />
              <SliderControl
                id="sim05-borrow"
                label="净举债（新借 - 归还）"
                value={input.netBorrowing}
                min={-100}
                max={160}
                step={10}
                formatValue={(v) => `${v >= 0 ? '+' : ''}${v}`}
                helpText="正数 = 借新债，负数 = 净还债去杠杆"
                onChange={(v) => setInput((p) => ({ ...p, netBorrowing: v }))}
              />
              <SliderControl
                id="sim05-div"
                label="现金分红 + 股份回购"
                value={res.totalShareholderPayout}
                min={0}
                max={160}
                step={10}
                formatValue={(v) => `${v}`}
                helpText={
                  res.isUnderInvestingTrap
                    ? '警报：含砍维保水分，真实可持续 FCFF 不足！'
                    : res.fcff >= res.totalShareholderPayout
                      ? input.netBorrowing > 0
                        ? 'FCFF 可覆盖，但仍在净举债派息'
                        : '分红回购全额由真实内生 FCFF 覆盖 ✓'
                      : '警报：超出内生造血能力，靠借债或吃老本派息！'
                }
                onChange={(v) => {
                  const div = Math.round(v * 0.65);
                  const buy = v - div;
                  setInput((p) => ({ ...p, dividendsPaid: div, buybacks: buy }));
                }}
              />
            </div>

            {res.isUnderInvestingTrap && (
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
                  <strong>“砍维保扮现金牛”陷阱！</strong>
                  当前 CapEx（<code>{input.capex}</code>）远低于维持产能不萎缩的维护性资本开支（<code>{maint}</code>），就像出租车司机不换机油不保养来省钱——短期 FCF 虚高，几年后机器报废业绩必崩！
                </div>
              </div>
            )}

            <div className="sim-metrics-grid">
              <MetricCard
                label="经营 / 投资 / 筹资现金流"
                value={`${Math.round(res.cfo)} / ${Math.round(res.cfi)} / ${Math.round(res.cff)}`}
                hint={`总现金净变动 ${res.netCashChange >= 0 ? '+' : ''}${Math.round(res.netCashChange)}`}
                tone={res.lifecycle.id === 'cash-cow' ? 'positive' : 'neutral'}
              />
              <MetricCard
                label="企业自由现金流 (FCFF)"
                value={res.fcff.toFixed(1)}
                hint={
                  res.isUnderInvestingTrap
                    ? `含砍维保虚胖（维护底线 ${maint}）`
                    : `两条算法校验误差 ${res.fcffReconciliationError.toExponential(0)}`
                }
                tone={res.isUnderInvestingTrap ? 'warning' : res.fcff >= res.totalShareholderPayout ? 'positive' : 'warning'}
              />
              <MetricCard
                label="股权自由现金流 (FCFE)"
                value={res.fcfe.toFixed(1)}
                hint={`扣税后利息 + 净举债 (${input.netBorrowing >= 0 ? '+' : ''}${input.netBorrowing})`}
                tone={res.fcfe >= 0 ? 'positive' : 'danger'}
              />
              <MetricCard
                label="分红 + 回购总额"
                value={res.totalShareholderPayout.toFixed(0)}
                hint={
                  res.isUnderInvestingTrap
                    ? '含砍维保水分，真实可持续 FCFF 不足 ✗'
                    : res.fcff < res.totalShareholderPayout
                      ? '超出内生造血能力 ✗'
                      : input.netBorrowing > 0
                        ? 'FCFF 可覆盖，但仍在借债派息'
                        : '真实 FCFF 足够覆盖 ✓'
                }
                tone={
                  res.isUnderInvestingTrap || res.fcff < res.totalShareholderPayout
                    ? 'danger'
                    : input.netBorrowing > 0
                      ? 'warning'
                      : 'positive'
                }
              />
            </div>

            <div className="chart-frame">
              <BarChartSvg
                height={225}
                items={[
                  { label: 'CFO 经营', value: res.cfo, color: 'var(--accent-primary)' },
                  { label: 'CFI 投资', value: res.cfi, color: 'var(--accent-warning)' },
                  { label: 'CFF 筹资', value: res.cff, color: 'var(--accent-purple)' },
                  { label: 'FCFF 企业自由', value: res.fcff, color: 'var(--accent-positive)' },
                  { label: 'FCFE 股权自由', value: res.fcfe, color: 'var(--ink-secondary)' },
                  { label: '分红+回购', value: res.totalShareholderPayout, color: !res.isUnderInvestingTrap && res.fcff >= res.totalShareholderPayout ? 'var(--accent-positive)' : 'var(--accent-danger)' },
                ]}
                yFormat={(v) => v.toFixed(0)}
                ariaLabel="三段现金流、FCFF、FCFE 与股东派息覆盖对比柱状图"
              />
            </div>

            <div
              style={{
                padding: '0.65rem 0.9rem',
                borderRadius: 'var(--radius-sm)',
                background: 'var(--bg-code)',
                border: '1px solid var(--border-subtle)',
                fontSize: '0.78rem',
                color: 'var(--ink-secondary)',
              }}
            >
              <strong>双路径严格勾稽校验（误差 &lt; 10⁻⁹）：</strong>
              <span className="mono" style={{ display: 'block', marginTop: '0.2rem' }}>
                FCFF = NOPAT({res.nopat.toFixed(1)}) + D&amp;A({input.da}) − CapEx({input.capex}) − ΔNWC({input.deltaNwc}) = <strong>{res.fcff.toFixed(2)}</strong>
                {'  ≡  '}CFO({res.cfo.toFixed(1)}) + 税后利息({(input.interestExpense * (1 - input.taxRate)).toFixed(1)}) − CapEx({input.capex}) = <strong>{res.fcffFromCfo.toFixed(2)}</strong>
              </span>
            </div>
          </>
        ) : (
          /* Tab 2: IAS 7 vs US GAAP + Lehman 2007 + Clear Lake */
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
              点击下方切换按钮，在 <code>US GAAP</code> 与 <code>IFRS (IAS 7)</code> 之间来回切换，看同一笔现金流如何仅凭利息归类挪动就让表面 FCF 跳涨 <code>+14.0%</code>！
            </div>

            <div className="compare-card">
              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem', marginBottom: '0.6rem' }}>
                <h4 style={{ margin: 0, fontSize: '0.95rem', color: 'var(--accent-primary)' }}>
                  World-Wide Co. 会计准则魔术：一分钱没多赚，换套准则 FCF 暴涨 +14%
                </h4>
                <button
                  type="button"
                  className={`toggle-chip ${useIfrsIas7 ? 'danger-on' : 'positive-on'}`}
                  onClick={() => setUseIfrsIas7((v) => !v)}
                >
                  <span>{useIfrsIas7 ? '当前：IFRS (IAS 7) 重分类口径' : '当前：US GAAP 严格口径'}</span>
                </button>
              </div>
              <p style={{ fontSize: '0.83rem', marginBottom: '0.4rem' }}>
                在 US GAAP 下，支付利息、收到利息与股息必须锁死在经营现金流 CFO 里。
              </p>
              <p style={{ fontSize: '0.83rem', marginBottom: '0.7rem' }}>
                而国际准则第 7 号（<strong>IFRS IAS 7</strong>）允许把 <code>$0.20M</code> 付息搬去筹资 CFF、把投资税款搬去 CFI，瞬间把表观 FCF 从 <strong>$1.50M 拉高到 $1.71M (+14.0%)</strong>！
              </p>
              <div className="sim-metrics-grid">
                <MetricCard label="US GAAP 基准 FCF" value={`$${ias7Shift.usGaapFcf.toFixed(2)}M`} tone="neutral" />
                <MetricCard
                  label="当前展示表观 FCF"
                  value={`$${ias7Shift.ifrsFcf.toFixed(2)}M`}
                  hint={`虚增幅度 +${(ias7Shift.pctShift * 100).toFixed(1)}%`}
                  tone={useIfrsIas7 ? 'warning' : 'positive'}
                />
                <MetricCard
                  label="Clear Lake 教材基准 FCF"
                  value={`$${CLEAR_LAKE_FCF_BENCHMARK.fcf.toLocaleString()}`}
                  hint={`CFO $${CLEAR_LAKE_FCF_BENCHMARK.cfo.toLocaleString()} − CapEx $${CLEAR_LAKE_FCF_BENCHMARK.capex.toLocaleString()}`}
                  tone="neutral"
                />
              </div>
            </div>

            <div className="compare-card" style={{ borderColor: 'var(--accent-danger-border)' }}>
              <h4 style={{ fontSize: '0.94rem', color: 'var(--accent-danger)', marginBottom: '0.45rem' }}>
                历史死神警报：雷曼兄弟（Lehman Brothers, 2005–2007）
              </h4>
              <p style={{ fontSize: '0.83rem', marginBottom: '0.4rem' }}>
                雷曼倒台前三年净利润从 <strong>${(LEHMAN_2007_WARNING_CASE.netIncome2005 / 1e9).toFixed(1)}B</strong>（31 亿美元）稳步涨到{' '}
                <strong>${(LEHMAN_2007_WARNING_CASE.netIncome2007 / 1e9).toFixed(1)}B</strong>（41 亿美元），2007 年末账上现金看似高达{' '}
                <strong>${(LEHMAN_2007_WARNING_CASE.endingCash2007 / 1e9).toFixed(1)}B</strong>（72 亿美元）。
              </p>
              <p style={{ fontSize: '0.83rem', marginBottom: 0 }}>
                但它的<strong>经营现金流与自由现金流连续多年巨额为负</strong>（全靠拿债券抵押借入的短期回购融资 Repo 拆东墙补西墙），2008 年融资窗口一关当场破产！
              </p>
            </div>
          </div>
        )}

        <ChallengeCard
          courseSlug="financial-statements-101"
          lessonId="lesson-05-cash-flow-fcf"
          challengeId="ch-05-spot-fake-cash-cow"
          title="闯关任务：把靠“砍维保 + 借钱派息”装出来的伪现金牛改造成真现金牛"
          goal={`调整资本开支、经营盈利、净举债与分红回购，使其同时满足：① 现金流画像为 (+, -, -) 成熟现金牛；② 拒绝偷工减料（CapEx ≥ ${maint} 维护底线）；③ 不借债派息（净举债 ≤ 0）且真实 FCFF ≥ 分红+回购。`}
          isSolved={challengeEval.isSolved}
          hint="默认公司故意把 CapEx 砍到 25（远低于维护底线 80）并借入 +40 债务去发 110 分红！先把 CapEx 拉回 ≥ 80，把净举债压到 ≤ 0（还债），再提升主业 EBIT 或适度调降分红总额，让真金白银的 FCFF 稳稳兜住派息！"
          insightSummary="分辨“真现金牛”和“伪现金牛”只有两把照妖镜：① 它的 FCF 是主业硬赚出来的，还是靠停掉必要的设备维护（CapEx < Maintenance）省出来的？② 它发给股东的分红和回购，有没有超过自身 FCFF 从而偷偷靠发新债借钱填窟窿？"
          checklist={challengeEval.checklist}
          progressLabel={challengeEval.progressLabel}
          onResetChallenge={handleResetChallenge}
        />
      </div>
    </section>
  );
}
