import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Pause,
  Play,
  Plus,
  RotateCcw,
  SkipBack,
  SkipForward,
  Trash2,
} from 'lucide-react';
import {
  DEFAULT_MILK_TEA_CRUNCH_ACTIONS,
  evaluateL01MilkTeaChallenge,
  type MilkTeaActionType,
  type MilkTeaTransactionInput,
} from '../math/accountingEquation';
import { ChallengeCard } from '../../../shell/ui/ChallengeCard';
import { MetricCard } from '../../../shell/ui/MetricCard';
import { LineChartSvg, type ChartSeries } from '../../../shell/ui/SvgChart';

type ScenarioPresetId = 'crunch' | 'healthy' | 'custom';

const ACTION_OPTIONS: Array<{
  type: MilkTeaActionType;
  label: string;
  defaultAmount: number;
  defaultCogs?: number;
  hint: string;
}> = [
  { type: 'raise_capital', label: '股东注资（权益融资）', defaultAmount: 10000, hint: '借 Cash / 贷 Paid-in Capital · CFF+' },
  { type: 'borrow_loan', label: '银行借款（新增负债）', defaultAmount: 15000, hint: '借 Cash / 贷 Notes Payable · CFF+' },
  { type: 'buy_equipment', label: '现金购置设备', defaultAmount: 12000, hint: '借 Equipment / 贷 Cash · CFI-' },
  { type: 'buy_inventory_credit', label: '赊购原料（欠供应商）', defaultAmount: 10000, hint: '借 Inventory / 贷 AP · 零现金流出' },
  { type: 'buy_inventory_cash', label: '现款采购原料', defaultAmount: 8000, hint: '借 Inventory / 贷 Cash · CFO-' },
  { type: 'sell_drinks_cash', label: '现款卖奶茶（含成本）', defaultAmount: 24000, defaultCogs: 6000, hint: '借 Cash + COGS / 贷 Revenue + Inv' },
  { type: 'sell_drinks_credit', label: '企业团餐赊销（未收现）', defaultAmount: 20000, defaultCogs: 5000, hint: '借 AR + COGS / 贷 Revenue + Inv' },
  { type: 'collect_ar', label: '收回客户欠款', defaultAmount: 15000, hint: '借 Cash / 贷 AR · 利润不变、现金回血' },
  { type: 'pay_ap', label: '偿还供应商货款', defaultAmount: 8000, hint: '借 AP / 贷 Cash · CFO-' },
  { type: 'pay_rent_wages', label: '支付房租与员工工资', defaultAmount: 7000, hint: '借 OpEx / 贷 Cash · CFO-' },
  { type: 'record_depreciation', label: '计提设备折旧（非现金）', defaultAmount: 1000, hint: '借 Dep Exp / 贷 Accum Dep · 零现金流' },
  { type: 'pay_interest', label: '支付银行利息', defaultAmount: 600, hint: '借 Interest Exp / 贷 Cash · CFO-' },
  { type: 'repay_loan', label: '归还银行贷款本金', defaultAmount: 5000, hint: '借 Notes Payable / 贷 Cash · CFF-' },
  { type: 'pay_dividend', label: '向股东分红', defaultAmount: 2000, hint: '借 Retained Earnings / 贷 Cash · CFF-' },
];

const HEALTHY_PRESET_ACTIONS: MilkTeaTransactionInput[] = [
  { id: 'h1', label: '股东出资启动资金', type: 'raise_capital', amount: 35000 },
  { id: 'h2', label: '购置精简版萃茶设备', type: 'buy_equipment', amount: 18000 },
  { id: 'h3', label: '赊购首批茶叶奶源（30天账期）', type: 'buy_inventory_credit', amount: 12000 },
  { id: 'h4', label: '门店现款热卖奶茶（收入 ¥40k，成本 ¥10k）', type: 'sell_drinks_cash', amount: 40000, cogs: 10000 },
  { id: 'h5', label: '结清供应商货款', type: 'pay_ap', amount: 12000 },
  { id: 'h6', label: '支付首月租金与薪酬', type: 'pay_rent_wages', amount: 7000 },
  { id: 'h7', label: '计提本月设备折旧（非现金）', type: 'record_depreciation', amount: 1000 },
];

function fmtRmb(v: number): string {
  const sign = v < 0 ? '-' : '';
  return `${sign}¥${Math.abs(Math.round(v)).toLocaleString('en-US')}`;
}

export function Sim01MilkTeaLedger() {
  const [presetId, setPresetId] = useState<ScenarioPresetId>('crunch');
  const [actions, setActions] = useState<MilkTeaTransactionInput[]>(() => [
    ...DEFAULT_MILK_TEA_CRUNCH_ACTIONS,
  ]);
  const [activeStepIdx, setActiveStepIdx] = useState<number>(DEFAULT_MILK_TEA_CRUNCH_ACTIONS.length);
  const [isPlaying, setIsPlaying] = useState(false);

  // Add transaction form state
  const [newType, setNewType] = useState<MilkTeaActionType>('collect_ar');
  const [newAmount, setNewAmount] = useState<number>(20000);
  const [newCogs, setNewCogs] = useState<number>(5000);

  const evaluation = useMemo(() => evaluateL01MilkTeaChallenge(actions), [actions]);
  const sim = evaluation.simulation;
  const clampedStepIdx = Math.min(activeStepIdx, sim.steps.length - 1);
  const currentStep = sim.steps[clampedStepIdx] ?? sim.final;

  // Step playback timer with clean cleanup
  useEffect(() => {
    if (!isPlaying) return;
    if (clampedStepIdx >= sim.steps.length - 1) {
      setIsPlaying(false);
      return;
    }
    const timer = window.setInterval(() => {
      setActiveStepIdx((prev) => {
        if (prev >= sim.steps.length - 1) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 950);
    return () => window.clearInterval(timer);
  }, [isPlaying, clampedStepIdx, sim.steps.length]);

  const loadPreset = (id: 'crunch' | 'healthy') => {
    setIsPlaying(false);
    setPresetId(id);
    const next = id === 'crunch' ? [...DEFAULT_MILK_TEA_CRUNCH_ACTIONS] : [...HEALTHY_PRESET_ACTIONS];
    setActions(next);
    setActiveStepIdx(next.length);
  };

  const handleResetChallenge = () => {
    loadPreset('crunch');
  };

  const handleTypeSelect = (t: MilkTeaActionType) => {
    setNewType(t);
    const meta = ACTION_OPTIONS.find((o) => o.type === t);
    if (meta) {
      setNewAmount(meta.defaultAmount);
      setNewCogs(meta.defaultCogs ?? 0);
    }
  };

  const handleAddAction = () => {
    const meta = ACTION_OPTIONS.find((o) => o.type === newType);
    const safeAmt = Math.max(0, Math.round(Number(newAmount) || 0));
    const isSale = newType === 'sell_drinks_cash' || newType === 'sell_drinks_credit';
    const safeCogs = isSale ? Math.max(0, Math.round(Number(newCogs) || 0)) : undefined;
    const item: MilkTeaTransactionInput = {
      id: `tx-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      label: meta ? meta.label : newType,
      type: newType,
      amount: safeAmt,
      cogs: safeCogs,
    };
    const next = [...actions, item];
    setPresetId('custom');
    setActions(next);
    setActiveStepIdx(next.length);
    setIsPlaying(false);
  };

  const handleDeleteAction = (id: string) => {
    const next = actions.filter((a) => a.id !== id);
    setPresetId('custom');
    setActions(next);
    setActiveStepIdx((prev) => Math.min(prev, next.length));
    setIsPlaying(false);
  };

  const handleUpdateAmount = (id: string, amt: number) => {
    const safeAmt = Math.max(0, Number.isFinite(amt) ? amt : 0);
    const next = actions.map((a) => (a.id === id ? { ...a, amount: safeAmt } : a));
    setPresetId('custom');
    setActions(next);
  };

  const chartSeries: ChartSeries[] = useMemo(() => {
    const visibleSteps = sim.steps.slice(0, clampedStepIdx + 1);
    return [
      {
        id: 'cash',
        label: '账面现金余额 (Cash)',
        color: 'var(--accent-primary)',
        values: visibleSteps.map((s) => s.balanceSheet.cash),
        strokeWidth: 2.8,
      },
      {
        id: 'netIncome',
        label: '累计净利润 (Net Income)',
        color: 'var(--accent-positive)',
        values: visibleSteps.map((s) => s.incomeStatement.netIncome),
        strokeWidth: 2.5,
      },
      {
        id: 'equity',
        label: '股东权益 (Total Equity)',
        color: 'var(--accent-purple)',
        values: visibleSteps.map((s) => s.balanceSheet.totalEquity),
        strokeWidth: 2,
        dashed: true,
      },
    ];
  }, [sim.steps, clampedStepIdx]);

  const bs = currentStep.balanceSheet;
  const is = currentStep.incomeStatement;
  const cf = currentStep.cashFlow;
  const isSaleAction = newType === 'sell_drinks_cash' || newType === 'sell_drinks_credit';

  return (
    <section className="sim-card" aria-label="虚拟奶茶店复式记账与三张表联动实验室">
      <div className="sim-header">
        <div className="sim-title-group">
          <span className="sim-eyebrow">INTERACTIVE LAB 01 · THREE-STATEMENT DOUBLE-ENTRY ENGINE</span>
          <h3 className="sim-title">虚拟奶茶店实时记账台：资产 = 负债 + 所有者权益</h3>
        </div>
        <div className="pill-group" role="group" aria-label="剧本预设切换">
          <button
            type="button"
            className={`pill-btn ${presetId === 'crunch' ? 'active' : ''}`}
            onClick={() => loadPreset('crunch')}
          >
            默认翻车剧本（赚利润却断现金）
          </button>
          <button
            type="button"
            className={`pill-btn ${presetId === 'healthy' ? 'active' : ''}`}
            onClick={() => loadPreset('healthy')}
          >
            参考通关示范（赊购 + 现卖）
          </button>
        </div>
      </div>

      <div className="sim-body">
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
          先点「逐笔播放分录」，看第 3 步现款进货如何把现金打到 <code>-¥4,000</code>；再在最下方追加「收回客户欠款」或点右上角「参考通关示范（赊购 + 现卖）」，观察三张表如何实时联动平账！
        </div>

        {/* Playback toolbar */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.6rem',
            padding: '0.65rem 0.9rem',
            borderRadius: 'var(--radius-md)',
            background: 'var(--bg-subtle)',
            border: '1px solid var(--border-subtle)',
          }}
        >
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.45rem' }}>
            <button
              type="button"
              className="btn btn-sm btn-secondary"
              onClick={() => {
                setIsPlaying(false);
                setActiveStepIdx(0);
              }}
              disabled={clampedStepIdx === 0}
              aria-label="回到期初第 0 步"
            >
              <RotateCcw size={13} />
              <span>期初</span>
            </button>
            <button
              type="button"
              className="btn btn-sm btn-secondary"
              onClick={() => {
                setIsPlaying(false);
                setActiveStepIdx((p) => Math.max(0, p - 1));
              }}
              disabled={clampedStepIdx === 0}
              aria-label="上一步"
            >
              <SkipBack size={13} />
              <span>上一步</span>
            </button>
            <button
              type="button"
              className="btn btn-sm btn-primary"
              onClick={() => {
                if (clampedStepIdx >= sim.steps.length - 1) {
                  setActiveStepIdx(0);
                }
                setIsPlaying((v) => !v);
              }}
            >
              {isPlaying ? <Pause size={13} /> : <Play size={13} />}
              <span>{isPlaying ? '暂停逐笔回放' : '逐笔播放分录'}</span>
            </button>
            <button
              type="button"
              className="btn btn-sm btn-secondary"
              onClick={() => {
                setIsPlaying(false);
                setActiveStepIdx((p) => Math.min(sim.steps.length - 1, p + 1));
              }}
              disabled={clampedStepIdx >= sim.steps.length - 1}
              aria-label="下一步"
            >
              <SkipForward size={13} />
              <span>下一步</span>
            </button>
          </div>

          <div className="mono" style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--ink-primary)' }}>
            当前进度：第 {clampedStepIdx} / {sim.steps.length - 1} 笔业务
          </div>
        </div>

        {/* Active Journal Entry Banner */}
        <div
          style={{
            padding: '0.7rem 0.95rem',
            borderRadius: 'var(--radius-md)',
            background: bs.cash < 0 ? 'var(--accent-danger-soft)' : 'var(--accent-primary-soft)',
            border: `1px solid ${bs.cash < 0 ? 'var(--accent-danger-border)' : 'var(--accent-primary-border)'}`,
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.6rem',
            fontSize: '0.84rem',
          }}
        >
          <div>
            <strong style={{ color: bs.cash < 0 ? 'var(--accent-danger)' : 'var(--accent-primary)' }}>
              {currentStep.transaction ? `业务 ${clampedStepIdx}：${currentStep.transaction.label}` : '期初建账时刻（第 0 步）'}
            </strong>
            <div className="mono" style={{ fontSize: '0.78rem', color: 'var(--ink-secondary)', marginTop: '0.2rem' }}>
              借方 (Debit)：{currentStep.debitSummary} ｜ 贷方 (Credit)：{currentStep.creditSummary}
            </div>
          </div>
          <span className={`badge ${bs.isBalanced ? 'badge-verified' : 'badge-danger'}`}>
            <CheckCircle2 size={13} />
            <span>恒等式误差 {Math.abs(bs.balanceDiff).toFixed(2)}</span>
          </span>
        </div>

        {/* Top Live Metrics */}
        <div className="sim-metrics-grid">
          <MetricCard
            label="资产总额 (Total Assets)"
            value={fmtRmb(bs.totalAssets)}
            hint={`负债 ${fmtRmb(bs.totalLiabilities)} + 权益 ${fmtRmb(bs.totalEquity)}`}
            tone="neutral"
          />
          <MetricCard
            label="当前现金 (Cash)"
            value={fmtRmb(bs.cash)}
            hint={`全程最低现金 ${fmtRmb(sim.minCashReached)}`}
            tone={bs.cash < 0 ? 'danger' : bs.cash >= 10000 ? 'positive' : 'warning'}
          />
          <MetricCard
            label="累计净利润 (Net Income)"
            value={fmtRmb(is.netIncome)}
            hint={`营收 ${fmtRmb(is.revenue)} · 毛利 ${fmtRmb(is.grossProfit)}`}
            tone={is.netIncome >= 20000 ? 'positive' : is.netIncome > 0 ? 'neutral' : 'warning'}
          />
          <MetricCard
            label="经营现金流 (CFO)"
            value={fmtRmb(cf.cfo)}
            hint={`CFI ${fmtRmb(cf.cfi)} · CFF ${fmtRmb(cf.cff)}`}
            tone={cf.cfo >= 0 ? 'positive' : 'danger'}
          />
        </div>

        {bs.cash < 0 && (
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
              <strong>现金链已断裂！</strong>
              虽然利润表显示净利润为 {fmtRmb(is.netIncome)}，但因为重金买设备（CFI {fmtRmb(cf.cfi)}）和团餐赊销未收现（应收账款 {fmtRmb(bs.ar)}），银行账户已经透支至 <strong>{fmtRmb(bs.cash)}</strong>！
            </div>
          </div>
        )}

        {/* Three Statements Side-by-Side Table */}
        <div className="compare-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 245px), 1fr))' }}>
          {/* 1. Balance Sheet */}
          <div className="compare-card">
            <h4 style={{ marginBottom: '0.5rem', color: 'var(--accent-primary)', fontSize: '0.95rem' }}>
              ① 资产负债表（时点快照）
            </h4>
            <div className="data-table-wrap">
              <table className="data-table" style={{ fontSize: '0.8rem' }}>
                <tbody>
                  <tr><td>现金 Cash</td><td className="mono" style={{ textAlign: 'right' }}>{fmtRmb(bs.cash)}</td></tr>
                  <tr><td>应收账款 AR</td><td className="mono" style={{ textAlign: 'right' }}>{fmtRmb(bs.ar)}</td></tr>
                  <tr><td>存货 Inventory</td><td className="mono" style={{ textAlign: 'right' }}>{fmtRmb(bs.inventory)}</td></tr>
                  <tr><td>设备净值 Net PP&amp;E</td><td className="mono" style={{ textAlign: 'right' }}>{fmtRmb(bs.equipmentNet)}</td></tr>
                  <tr>
                    <td><strong>资产总计</strong></td>
                    <td className="mono" style={{ textAlign: 'right', fontWeight: 700 }}>{fmtRmb(bs.totalAssets)}</td>
                  </tr>
                  <tr><td>应付账款 AP</td><td className="mono" style={{ textAlign: 'right' }}>{fmtRmb(bs.ap)}</td></tr>
                  <tr><td>银行借款 Debt</td><td className="mono" style={{ textAlign: 'right' }}>{fmtRmb(bs.debt)}</td></tr>
                  <tr><td>实收资本 Capital</td><td className="mono" style={{ textAlign: 'right' }}>{fmtRmb(bs.paidInCapital)}</td></tr>
                  <tr><td>留存收益 Retained Earnings</td><td className="mono" style={{ textAlign: 'right' }}>{fmtRmb(bs.endingRetainedEarnings)}</td></tr>
                  <tr>
                    <td><strong>负债 + 权益</strong></td>
                    <td className="mono" style={{ textAlign: 'right', fontWeight: 700 }}>{fmtRmb(bs.totalLiabilities + bs.totalEquity)}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* 2. Income Statement */}
          <div className="compare-card">
            <h4 style={{ marginBottom: '0.5rem', color: 'var(--accent-positive)', fontSize: '0.95rem' }}>
              ② 利润表（累计期间流量）
            </h4>
            <div className="data-table-wrap">
              <table className="data-table" style={{ fontSize: '0.8rem' }}>
                <tbody>
                  <tr><td>营业收入 Revenue</td><td className="mono" style={{ textAlign: 'right' }}>{fmtRmb(is.revenue)}</td></tr>
                  <tr><td>减：销货成本 COGS</td><td className="mono" style={{ textAlign: 'right' }}>-{fmtRmb(is.cogs)}</td></tr>
                  <tr><td><strong>毛利润 Gross Profit</strong></td><td className="mono" style={{ textAlign: 'right', fontWeight: 700 }}>{fmtRmb(is.grossProfit)}</td></tr>
                  <tr><td>减：租金薪酬 OpEx</td><td className="mono" style={{ textAlign: 'right' }}>-{fmtRmb(is.opex)}</td></tr>
                  <tr><td>减：折旧费用 Dep（非现金）</td><td className="mono" style={{ textAlign: 'right' }}>-{fmtRmb(is.depreciationExpense)}</td></tr>
                  <tr><td>减：利息费用 Interest</td><td className="mono" style={{ textAlign: 'right' }}>-{fmtRmb(is.interestExpense)}</td></tr>
                  <tr>
                    <td><strong>净利润 Net Income</strong></td>
                    <td className="mono" style={{ textAlign: 'right', fontWeight: 700, color: is.netIncome >= 0 ? 'var(--accent-positive)' : 'var(--accent-danger)' }}>
                      {fmtRmb(is.netIncome)}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p style={{ fontSize: '0.75rem', color: 'var(--ink-muted)', marginTop: '0.5rem', marginBottom: 0 }}>
              结账接口：净利润 {fmtRmb(is.netIncome)} 自动汇入资产负债表「留存收益」。
            </p>
          </div>

          {/* 3. Cash Flow Statement */}
          <div className="compare-card">
            <h4 style={{ marginBottom: '0.5rem', color: 'var(--accent-warning)', fontSize: '0.95rem' }}>
              ③ 现金流量表（真金白银）
            </h4>
            <div className="data-table-wrap">
              <table className="data-table" style={{ fontSize: '0.8rem' }}>
                <tbody>
                  <tr><td>期初现金</td><td className="mono" style={{ textAlign: 'right' }}>{fmtRmb(cf.beginningCash)}</td></tr>
                  <tr><td>经营活动现金流 CFO</td><td className="mono" style={{ textAlign: 'right' }}>{fmtRmb(cf.cfo)}</td></tr>
                  <tr><td>投资活动现金流 CFI</td><td className="mono" style={{ textAlign: 'right' }}>{fmtRmb(cf.cfi)}</td></tr>
                  <tr><td>筹资活动现金流 CFF</td><td className="mono" style={{ textAlign: 'right' }}>{fmtRmb(cf.cff)}</td></tr>
                  <tr><td>净现金变动 ΔCash</td><td className="mono" style={{ textAlign: 'right' }}>{fmtRmb(cf.netCashFlow)}</td></tr>
                  <tr>
                    <td><strong>期末现金 Ending Cash</strong></td>
                    <td className="mono" style={{ textAlign: 'right', fontWeight: 700, color: cf.endingCash >= 0 ? 'var(--accent-positive)' : 'var(--accent-danger)' }}>
                      {fmtRmb(cf.endingCash)}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p style={{ fontSize: '0.75rem', color: 'var(--ink-muted)', marginTop: '0.5rem', marginBottom: 0 }}>
              勾稽验证：{cf.cashReconciles ? '期初现金 + 净现金流 === 期末现金 ✓' : '核对异常'}
            </p>
          </div>
        </div>

        {/* Trajectory Chart */}
        {sim.steps.length >= 2 && (
          <div className="chart-frame">
            <LineChartSvg
              series={chartSeries}
              horizontalGuides={[
                { y: 0, label: '现金零线 (断流红线)', color: 'var(--accent-danger)', dashed: true },
                { y: 10000, label: '安全现金目标 ¥10,000', color: 'var(--accent-primary)', dashed: true },
              ]}
              yFormat={(v) => `¥${Math.round(v / 1000)}k`}
              xLabels={(idx) => `第${idx}笔`}
              ariaLabel="奶茶店每笔业务后现金、净利润与股东权益变化轨迹"
            />
            <div className="chart-legend">
              <span className="legend-item">
                <span className="legend-swatch" style={{ background: 'var(--accent-primary)' }} />
                账面现金余额
              </span>
              <span className="legend-item">
                <span className="legend-swatch" style={{ background: 'var(--accent-positive)' }} />
                累计净利润
              </span>
              <span className="legend-item">
                <span className="legend-swatch" style={{ background: 'var(--accent-purple)' }} />
                股东权益
              </span>
            </div>
          </div>
        )}

        {/* Interactive Ledger Action Builder */}
        <div
          style={{
            border: '1px solid var(--border-strong)',
            borderRadius: 'var(--radius-md)',
            padding: '0.9rem 1rem',
            background: 'var(--bg-page)',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.75rem',
          }}
        >
          <div style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--ink-primary)' }}>
            修改当前业务队列或追加新分录（实时重算三张表）
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
            {actions.map((tx, idx) => (
              <div
                key={tx.id}
                onClick={() => {
                  setIsPlaying(false);
                  setActiveStepIdx(idx + 1);
                }}
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '0.5rem',
                  padding: '0.45rem 0.65rem',
                  borderRadius: 'var(--radius-sm)',
                  border: `1px solid ${clampedStepIdx === idx + 1 ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
                  background: clampedStepIdx === idx + 1 ? 'var(--accent-primary-soft)' : 'var(--bg-surface)',
                  cursor: 'pointer',
                  fontSize: '0.82rem',
                }}
              >
                <span style={{ fontWeight: 600, color: 'var(--ink-primary)', minWidth: '180px', flex: '1 1 200px' }}>
                  {idx + 1}. {tx.label}
                </span>
                <div
                  style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}
                  onClick={(e) => e.stopPropagation()}
                >
                  <label className="mono" style={{ fontSize: '0.75rem', color: 'var(--ink-muted)' }}>
                    金额 ¥
                    <input
                      type="number"
                      min={0}
                      step={1000}
                      value={tx.amount}
                      onChange={(e) => handleUpdateAmount(tx.id, Number(e.target.value))}
                      style={{
                        width: '84px',
                        marginLeft: '0.25rem',
                        padding: '0.2rem 0.35rem',
                        borderRadius: '6px',
                        border: '1px solid var(--border-strong)',
                        background: 'var(--bg-page)',
                        color: 'var(--ink-primary)',
                        fontFamily: 'var(--font-mono)',
                      }}
                    />
                  </label>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => handleDeleteAction(tx.id)}
                    aria-label={`删除第 ${idx + 1} 笔业务`}
                    title="删除此笔业务"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Add new transaction */}
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'flex-end',
              gap: '0.55rem',
              paddingTop: '0.45rem',
              borderTop: '1px dashed var(--border-strong)',
            }}
          >
            <label style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem', fontSize: '0.76rem', color: 'var(--ink-muted)', flex: '1 1 210px' }}>
              追加经济业务类型
              <select
                value={newType}
                onChange={(e) => handleTypeSelect(e.target.value as MilkTeaActionType)}
                style={{
                  padding: '0.38rem 0.5rem',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--border-strong)',
                  background: 'var(--bg-surface)',
                  color: 'var(--ink-primary)',
                  fontSize: '0.82rem',
                }}
              >
                {ACTION_OPTIONS.map((opt) => (
                  <option key={opt.type} value={opt.type}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </label>

            <label style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem', fontSize: '0.76rem', color: 'var(--ink-muted)', width: '115px' }}>
              金额 (¥)
              <input
                type="number"
                min={0}
                step={1000}
                value={newAmount}
                onChange={(e) => setNewAmount(Number(e.target.value))}
                style={{
                  padding: '0.38rem 0.5rem',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--border-strong)',
                  background: 'var(--bg-surface)',
                  color: 'var(--ink-primary)',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.82rem',
                }}
              />
            </label>

            {isSaleAction && (
              <label style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem', fontSize: '0.76rem', color: 'var(--ink-muted)', width: '115px' }}>
                对应原料成本 (¥)
                <input
                  type="number"
                  min={0}
                  step={500}
                  value={newCogs}
                  onChange={(e) => setNewCogs(Number(e.target.value))}
                  style={{
                    padding: '0.38rem 0.5rem',
                    borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--border-strong)',
                    background: 'var(--bg-surface)',
                    color: 'var(--ink-primary)',
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.82rem',
                  }}
                />
              </label>
            )}

            <button type="button" className="btn btn-primary btn-sm" onClick={handleAddAction}>
              <Plus size={14} />
              <span>记入账本</span>
            </button>
          </div>
        </div>

        <ChallengeCard
          courseSlug="financial-statements-101"
          lessonId="lesson-01-accounting-equation"
          challengeId="ch-01-milk-tea-survival"
          title="闯关任务：拯救“赚了利润却现金断流”的奶茶店"
          goal="修改或追加业务分录，让奶茶店在达成累计净利润 ≥ ¥20,000、期末现金 ≥ ¥10,000 的同时，全程每一步现金流不断裂（最低现金 ≥ ¥0）且严格保持三表平账。"
          isSolved={evaluation.isSolved}
          hint="默认开局把 ¥24,000 砸进重设备又全部赊销给企业团餐，导致第 5 步现金跌到 -¥11,000！试着：① 追加一笔「收回客户欠款」或「股东注资/银行借款」，或 ② 调低设备支出、改用「赊购原料」与「现款卖奶茶」！"
          insightSummary="会计恒等式保证账本永远平衡，但它不保证现金不会归零！利润表按“卖出去就确认收入”记账，而房租、设备和进货要靠真金白银支付——只有管好收款节奏与资本开支，才能让纸面盈利平安落袋为现金。"
          checklist={evaluation.checklist}
          progressLabel={evaluation.progressLabel}
          onResetChallenge={handleResetChallenge}
        />
      </div>
    </section>
  );
}
