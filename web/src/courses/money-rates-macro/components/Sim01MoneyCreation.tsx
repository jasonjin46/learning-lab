import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeftRight,
  Building2,
  CheckCircle2,
  Landmark,
  Layers,
  RotateCcw,
  Scale,
  Zap,
} from 'lucide-react';
import {
  computeTextbookMultiplier,
  getBalanceSheetTotals,
  simulateBankLoanCreation,
  simulateQeNonBankPurchase,
  type InitialBankBalanceSheet,
} from '../math/moneyCreation';
import { MetricCard } from '../../../shell/ui/MetricCard';
import { SliderControl } from '../../../shell/ui/SliderControl';
import { ChallengeCard } from '../../../shell/ui/ChallengeCard';
import { evaluateL01Challenge } from '../math/challenges';

type LabMode = 'modern' | 'multiplier';

type MultiplierPresetId = 'singleton' | 'leakage' | 'zero-rr-2020' | 'voluntary-hoard' | 'custom';

const INITIAL_BANK_BS: InitialBankBalanceSheet = {
  reserves: 15,
  loans: 75,
  bonds: 10,
  deposits: 85,
  nonDepositLiab: 5,
  equity: 10,
};

const MULTIPLIER_PRESETS: Array<{
  id: Exclude<MultiplierPresetId, 'custom'>;
  label: string;
  initialDeposit: number;
  rr: number;
  excessReserveRatio: number;
  currencyDrainRatio: number;
}> = [
  {
    id: 'singleton',
    label: 'OpenStax Singleton 经典例 (rr=10%)',
    initialDeposit: 10,
    rr: 0.1,
    excessReserveRatio: 0,
    currencyDrainRatio: 0,
  },
  {
    id: 'leakage',
    label: '加入囤积与取现 (e=8%, c=10%)',
    initialDeposit: 10,
    rr: 0.1,
    excessReserveRatio: 0.08,
    currencyDrainRatio: 0.1,
  },
  {
    id: 'zero-rr-2020',
    label: '2020 零准备金率 (rr=0% 失效边界)',
    initialDeposit: 10,
    rr: 0,
    excessReserveRatio: 0,
    currencyDrainRatio: 0,
  },
  {
    id: 'voluntary-hoard',
    label: '零法定 + 银行自愿囤积 (rr=0%, e=15%)',
    initialDeposit: 10,
    rr: 0,
    excessReserveRatio: 0.15,
    currencyDrainRatio: 0.05,
  },
];

function fmtM(v: number, digits = 1): string {
  const sign = v < 0 ? '-' : '';
  return `${sign}${Math.abs(v).toFixed(digits)}`;
}

function fmtSigned(v: number, digits = 1): string {
  if (Math.abs(v) < 1e-9) return '0.0';
  return `${v > 0 ? '+' : '-'}${Math.abs(v).toFixed(digits)}`;
}

function fmtPct(v: number, digits = 1): string {
  return `${(v * 100).toFixed(digits)}%`;
}

export function Sim01MoneyCreation() {
  const [mode, setMode] = useState<LabMode>('modern');

  // Mode 1: BoE 2014 Modern Double-Entry Bank Sandbox
  const [loanAmount, setLoanAmount] = useState(20);
  const [refluxRatio, setRefluxRatio] = useState(0);
  const [interbankTransferRatio, setInterbankTransferRatio] = useState(0);
  const [collectiveExpansion, setCollectiveExpansion] = useState(false);
  const [qeAmount, setQeAmount] = useState(0);
  const [activeActionTag, setActiveActionTag] = useState<string>('loan');

  // Mode 2: OpenStax Ch.14 Limited-Reserves Money Multiplier
  const [multPreset, setMultPreset] = useState<MultiplierPresetId>('singleton');
  const [initialDeposit, setInitialDeposit] = useState(10);
  const [rr, setRr] = useState(0.1);
  const [excessReserveRatio, setExcessReserveRatio] = useState(0);
  const [currencyDrainRatio, setCurrencyDrainRatio] = useState(0);

  const initialTotals = useMemo(
    () =>
      getBalanceSheetTotals({
        reserves: INITIAL_BANK_BS.reserves,
        loans: INITIAL_BANK_BS.loans,
        bonds: INITIAL_BANK_BS.bonds ?? 0,
        deposits: INITIAL_BANK_BS.deposits,
        nonDepositLiab: INITIAL_BANK_BS.nonDepositLiab ?? 0,
        equity: INITIAL_BANK_BS.equity,
      }),
    [],
  );

  const bankSim = useMemo(
    () =>
      simulateBankLoanCreation(
        INITIAL_BANK_BS,
        loanAmount,
        interbankTransferRatio,
        refluxRatio,
        {
          collectiveExpansion,
          qeNonBankPurchase: qeAmount,
        },
      ),
    [loanAmount, interbankTransferRatio, refluxRatio, collectiveExpansion, qeAmount],
  );

  const qeThreeSector = useMemo(
    () => (qeAmount > 0 ? simulateQeNonBankPurchase(INITIAL_BANK_BS, qeAmount) : null),
    [qeAmount],
  );

  const multSim = useMemo(
    () =>
      computeTextbookMultiplier(
        initialDeposit,
        rr,
        excessReserveRatio,
        currencyDrainRatio,
        15,
      ),
    [initialDeposit, rr, excessReserveRatio, currencyDrainRatio],
  );

  const l01Challenge = useMemo(
    () =>
      evaluateL01Challenge({
        initialBalanceSheet: INITIAL_BANK_BS,
        loanAmount,
        interbankTransferRatio,
        refluxRatio,
        collectiveExpansion,
        qeAmount,
      }),
    [loanAmount, interbankTransferRatio, refluxRatio, collectiveExpansion, qeAmount],
  );

  const handleResetChallenge = () => {
    setMode('modern');
    setActiveActionTag('loan');
    setLoanAmount(20);
    setRefluxRatio(0);
    setInterbankTransferRatio(0);
    setCollectiveExpansion(false);
    setQeAmount(0);
  };

  // Action handlers for Mode 1
  const handleActionLoan = () => {
    setActiveActionTag('loan');
    setLoanAmount((prev) => (prev >= 60 ? 20 : Math.min(60, prev + 20)));
    setRefluxRatio(0);
    setInterbankTransferRatio(0);
    setCollectiveExpansion(false);
    setQeAmount(0);
  };

  const handleActionReflux = () => {
    setActiveActionTag('reflux');
    setLoanAmount((prev) => (prev < 20 ? 20 : prev));
    setRefluxRatio((prev) => (prev < 0.5 ? 0.6 : 1.0));
    setInterbankTransferRatio(0);
    setCollectiveExpansion(false);
    setQeAmount(0);
  };

  const handleActionInterbankDrain = () => {
    setActiveActionTag('drain');
    setLoanAmount(25);
    setRefluxRatio(0);
    setInterbankTransferRatio(0.8);
    setCollectiveExpansion(false);
    setQeAmount(0);
  };

  const handleActionCollective = () => {
    setActiveActionTag('collective');
    setLoanAmount(25);
    setRefluxRatio(0);
    setInterbankTransferRatio(0.8);
    setCollectiveExpansion(true);
    setQeAmount(0);
  };

  const handleActionQe = () => {
    setActiveActionTag('qe');
    setLoanAmount(0);
    setRefluxRatio(0);
    setInterbankTransferRatio(0);
    setCollectiveExpansion(false);
    setQeAmount(30);
  };

  const handleResetModern = () => {
    setActiveActionTag('reset');
    setLoanAmount(0);
    setRefluxRatio(0);
    setInterbankTransferRatio(0);
    setCollectiveExpansion(false);
    setQeAmount(0);
  };

  const applyMultiplierPreset = (cfg: (typeof MULTIPLIER_PRESETS)[number]) => {
    setMultPreset(cfg.id);
    setInitialDeposit(cfg.initialDeposit);
    setRr(cfg.rr);
    setExcessReserveRatio(cfg.excessReserveRatio);
    setCurrencyDrainRatio(cfg.currencyDrainRatio);
  };

  // Visual geometry for T-Account SVG (Mode 1)
  const tAccountSvg = useMemo(() => {
    const svgW = 720;
    const svgH = 282;
    const baseY = 224;
    const topPad = 62;
    const plotH = baseY - topPad;

    const bs0 = bankSim.initial;
    const bs1 = bankSim.final;
    const positiveAssets0 = Math.max(0, bs0.reserves) + bs0.loans + bs0.bonds;
    const positiveAssets1 = Math.max(0, bs1.reserves) + bs1.loans + bs1.bonds;
    const maxScale = Math.max(125, positiveAssets0, positiveAssets1, bankSim.totalLiabilitiesAndEquity) * 1.08;
    const toH = (val: number) => (Math.max(0, val) / maxScale) * plotH;

    // 4 bars: Initial Assets, Initial Liab+Eq | Current Assets, Current Liab+Eq
    const barW = 78;
    const xPos = {
      initA: 72,
      initL: 170,
      currA: 422,
      currL: 520,
    };

    const buildStack = (segments: Array<{ key: string; label: string; value: number; color: string }>) => {
      let cursor = baseY;
      return segments
        .filter((seg) => seg.value > 0.001)
        .map((seg) => {
          const h = toH(seg.value);
          cursor -= h;
          return { ...seg, y: cursor, h };
        });
    };

    const initAssets = buildStack([
      { key: 'bonds', label: '债券', value: bs0.bonds, color: 'var(--ink-secondary)' },
      { key: 'loans', label: '客户贷款', value: bs0.loans, color: 'var(--accent-primary)' },
      { key: 'reserves', label: '央行准备金', value: Math.max(0, bs0.reserves), color: 'var(--accent-positive)' },
    ]);

    const initLiab = buildStack([
      { key: 'equity', label: '股东权益', value: bs0.equity, color: 'var(--accent-warning)' },
      { key: 'nonDep', label: '非存款债', value: bs0.nonDepositLiab, color: 'var(--ink-muted)' },
      { key: 'deposits', label: '客户存款', value: bs0.deposits, color: 'var(--accent-purple)' },
    ]);

    const currAssets = buildStack([
      { key: 'bonds', label: '债券', value: bs1.bonds, color: 'var(--ink-secondary)' },
      { key: 'loans', label: '客户贷款', value: bs1.loans, color: 'var(--accent-primary)' },
      { key: 'reserves', label: '央行准备金', value: Math.max(0, bs1.reserves), color: 'var(--accent-positive)' },
    ]);

    const currLiab = buildStack([
      { key: 'equity', label: '股东权益', value: bs1.equity, color: 'var(--accent-warning)' },
      { key: 'nonDep', label: '非存款债', value: bs1.nonDepositLiab, color: 'var(--ink-muted)' },
      { key: 'deposits', label: '客户存款', value: bs1.deposits, color: 'var(--accent-purple)' },
    ]);

    const equityLineY = baseY - toH(bs0.equity);
    const deficitH = bs1.reserves < 0 ? Math.min(28, Math.max(14, toH(-bs1.reserves))) : 0;

    return {
      svgW,
      svgH,
      baseY,
      barW,
      xPos,
      initAssets,
      initLiab,
      currAssets,
      currLiab,
      equityLineY,
      deficitH,
      currTopA: baseY - toH(positiveAssets1),
      currTopL: baseY - toH(bankSim.totalLiabilitiesAndEquity),
      initTopA: baseY - toH(positiveAssets0),
    };
  }, [bankSim]);

  // Round-by-round cascading SVG for Mode 2
  const multiplierChart = useMemo(() => {
    if (multSim.regime !== 'limited-reserves' || multSim.rounds.length === 0) return null;
    const rows = multSim.rounds.slice(0, 12);
    const svgW = 720;
    const svgH = 265;
    const pad = { top: 28, right: 60, bottom: 38, left: 56 };
    const plotW = svgW - pad.left - pad.right;
    const plotH = svgH - pad.top - pad.bottom;

    const maxBar = Math.max(initialDeposit, ...rows.map((r) => r.m1Added)) * 1.15;
    const maxCum = Math.max(multSim.totalM1 ?? initialDeposit, initialDeposit * 1.2) * 1.08;

    const slotW = plotW / rows.length;
    const barW = Math.min(34, slotW * 0.62);
    const mapBarY = (v: number) => pad.top + plotH * (1 - v / Math.max(maxBar, 1e-6));
    const mapCumY = (v: number) => pad.top + plotH * (1 - v / Math.max(maxCum, 1e-6));
    const cx = (i: number) => pad.left + slotW * (i + 0.5);

    const cumLinePts = rows.map((r, i) => `${cx(i).toFixed(1)},${mapCumY(r.cumulativeM1).toFixed(1)}`).join(' ');
    const ceilingY = mapCumY(multSim.totalM1 ?? 0);

    return { svgW, svgH, pad, plotW, plotH, rows, barW, mapBarY, mapCumY, cx, cumLinePts, ceilingY, maxBar, maxCum };
  }, [multSim, initialDeposit]);

  // Dynamic plain-Chinese insight for Mode 1
  const modernInsight = useMemo(() => {
    const refluxPrefix =
      bankSim.refluxDestroyed > 0
        ? `（扣除 ${fmtM(bankSim.refluxDestroyed)} 回流还贷销毁后，剩余新存款中的 ${fmtPct(interbankTransferRatio, 0)} 即 ${fmtM(bankSim.interbankOutflow)} 跨行流出）`
        : `，借款人把 ${fmtPct(interbankTransferRatio, 0)}（${fmtM(bankSim.interbankOutflow)}）转去了他行客户账户`;
    if (bankSim.liquidityDrainWarning) {
      return `单行准备金刹车触发！本行独自发放 ${fmtM(loanAmount)} 贷款后${refluxPrefix}，本行央行准备金直接跌成负值（${fmtM(bankSim.final.reserves)}，缺口 ${fmtM(bankSim.reserveShortfall)}）。为了完成跨行清算，银行必须高息吸储或去同业拆借，边际利差迅速被吃光——这就是为什么单家银行绝不可能“无成本无限印钱”！点击上方「④ 全体银行同步扩张」看看这个刹车什么时候会失灵。`;
    }
    if (bankSim.collectiveBrakeFailed) {
      return `危险警报（英格兰银行 2014“风险错觉”合成谬误）：本行同样发放了 ${fmtM(loanAmount)} 新贷款并有 ${fmtM(bankSim.interbankOutflow)} 跨行流出，但由于全体银行在繁荣期同步激进放贷，同行流进来的准备金（+${fmtM(bankSim.interbankInflow)}）正好把流出完全抵消！净准备金流失为 0，单行流动性刹车瞬间失灵——这正是 2008 年危机前信贷狂飙及各国设立宏观审慎委员会（如英国金融政策委员会 FPC）的根本原因。`;
    }
    if (qeAmount > 0 && loanAmount === 0) {
      return `QE（量化宽松买债）账本真相：央行通过本行向养老基金买入 ${fmtM(qeAmount)} 国债后，本行资产端增加 +${fmtM(qeAmount)} 准备金，负债端同步背上 +${fmtM(qeAmount)} 养老基金存款，股东权益变动严格为 0.0——绝不是“白送给银行的免费利润”！全社会广义货币直接增加 +${fmtM(bankSim.broadMoneyDelta)}，但靠的是非银机构手握存款后的投资组合再平衡，而非传统准备金乘数。`;
    }
    if (bankSim.refluxDestroyed > 0) {
      return `回流销毁机制（Reflux Theory）生效：本行新发 ${fmtM(loanAmount)} 贷款原本创造了 +${fmtM(loanAmount)} 新存款，但收款方把其中 ${fmtPct(refluxRatio, 0)}（${fmtM(bankSim.refluxDestroyed)}）拿去还掉了银行旧贷款，资产端贷款与负债端存款同步注销，全社会广义货币净增量收缩至 ${fmtSigned(bankSim.broadMoneyDelta)}。还贷就是最直接的“货币销毁机”！`;
    }
    if (loanAmount > 0) {
      return `“钢笔墨水货币”（Fountain Pen Money）实景演示：银行批准 ${fmtM(loanAmount)} 贷款的瞬间，没有动用一分钱别人的旧存款，也没有减少一分钱央行准备金，而是直接在资产端记入 +${fmtM(loanAmount)} 贷款、负债端记入 +${fmtM(loanAmount)} 新存款！总资产与总负债+权益同步扩至 ${fmtM(bankSim.totalAssets)}，股东权益始终稳在 ${fmtM(bankSim.final.equity)}（Δ=0.0）。试着点击「③ 跨行转账检验准备金流失」看看现实刹车如何起作用！`;
    }
    return '当前账本处于初始平衡状态（总资产 = 100.0，总负债 + 权益 = 100.0）。点击上方任意动作按钮，亲眼观察每一笔现代银行操作如何同步改变资产负债表与广义货币！';
  }, [bankSim, loanAmount, interbankTransferRatio, refluxRatio, qeAmount]);

  return (
    <section className="sim-card" aria-label="现代放贷创币与传统货币乘数双模式实验室">
      <div className="sim-header">
        <div className="sim-title-group">
          <span className="sim-eyebrow">INTERACTIVE LAB 01 · DOUBLE-ENTRY BANKING VS. MULTIPLIER</span>
          <h3 className="sim-title">
            {mode === 'modern'
              ? '现代商业银行复式记账沙盒（英格兰银行放贷创币 & QE）'
              : '传统有限准备金货币乘数对照实验室（OpenStax 第 14 章）'}
          </h3>
        </div>
        <div className="pill-group" role="tablist" aria-label="切换实验模式">
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'modern'}
            className={`pill-btn ${mode === 'modern' ? 'active' : ''}`}
            onClick={() => setMode('modern')}
          >
            <Building2 size={14} style={{ verticalAlign: '-2px', marginRight: '0.3rem' }} />
            现代银行账本 (英格兰银行 BoE)
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'multiplier'}
            className={`pill-btn ${mode === 'multiplier' ? 'active' : ''}`}
            onClick={() => setMode('multiplier')}
          >
            <Layers size={14} style={{ verticalAlign: '-2px', marginRight: '0.3rem' }} />
            传统货币乘数对照 (1/rr)
          </button>
        </div>
      </div>

      <div className="sim-body">
        {mode === 'modern' ? (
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
              <strong style={{ color: 'var(--accent-primary)' }}>推荐按顺序点击下方 5 个动作：</strong>
              先看「① 发放新贷款 (+20)」如何让资产和存款同步膨胀而股东权益纹丝不动；再点「② 借款人还贷销毁」看货币瞬间蒸发；接着点「③ 跨行转账检验准备金流失」撞上单行红线，再切「④ 全体银行同步扩张」见识单行刹车失灵；最后点「⑤ 央行 QE 购买养老金国债」拆穿“给银行送免费钱”的谣言！
            </div>

            {/* 5 Interactive Action Buttons + Reset */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', alignItems: 'center' }}>
              <button
                type="button"
                className={`toggle-chip ${activeActionTag === 'loan' ? 'on' : ''}`}
                onClick={handleActionLoan}
              >
                <Zap size={14} />
                <span>① 发放新贷款 (+20)</span>
              </button>
              <button
                type="button"
                className={`toggle-chip ${activeActionTag === 'reflux' ? 'positive-on' : ''}`}
                onClick={handleActionReflux}
              >
                <Scale size={14} />
                <span>② 借款人还贷销毁</span>
              </button>
              <button
                type="button"
                className={`toggle-chip ${activeActionTag === 'drain' ? 'danger-on' : ''}`}
                onClick={handleActionInterbankDrain}
              >
                <ArrowLeftRight size={14} />
                <span>③ 跨行转账检验准备金流失</span>
              </button>
              <button
                type="button"
                className={`toggle-chip ${activeActionTag === 'collective' ? 'danger-on' : ''}`}
                onClick={handleActionCollective}
              >
                <AlertTriangle size={14} />
                <span>④ 全体银行同步扩张</span>
              </button>
              <button
                type="button"
                className={`toggle-chip ${activeActionTag === 'qe' ? 'on' : ''}`}
                onClick={handleActionQe}
              >
                <Landmark size={14} />
                <span>⑤ 央行 QE 购买养老金国债</span>
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={handleResetModern}
              >
                <RotateCcw size={13} />
                <span>重置</span>
              </button>
            </div>

            {/* Sliders & Collective Switch */}
            <div className="sim-controls-grid">
              <SliderControl
                id="sim01-loan"
                label="发放新贷款规模 L（百万）"
                value={loanAmount}
                min={0}
                max={60}
                step={5}
                formatValue={(v) => `+${v.toFixed(0)}`}
                helpText="放贷瞬间同步创造等额新存款，不动用既有准备金"
                onChange={(v) => {
                  setLoanAmount(v);
                  setActiveActionTag('custom');
                }}
              />
              <SliderControl
                id="sim01-reflux"
                label="回流还贷销毁比例（收款人拿钱还旧债）"
                value={refluxRatio}
                min={0}
                max={1}
                step={0.1}
                formatValue={(v) => `${(v * 100).toFixed(0)}%`}
                helpText={`收款人顺手还清银行旧债的比例｜当前销毁旧贷款与存款：-${fmtM(bankSim.refluxDestroyed)}`}
                onChange={(v) => {
                  setRefluxRatio(v);
                  setActiveActionTag('custom');
                }}
              />
              <SliderControl
                id="sim01-interbank"
                label="跨行转账流出比例"
                value={interbankTransferRatio}
                min={0}
                max={1}
                step={0.1}
                formatValue={(v) => `${(v * 100).toFixed(0)}%`}
                helpText={`占回流后剩余新存款比例：流出 ${fmtM(bankSim.interbankOutflow)}，净准备金变动 ${fmtSigned(-bankSim.netReserveDrain)}`}
                onChange={(v) => {
                  setInterbankTransferRatio(v);
                  setActiveActionTag('custom');
                }}
              />
              <SliderControl
                id="sim01-qe"
                label="央行 QE 购入非银国债（百万）"
                value={qeAmount}
                min={0}
                max={50}
                step={5}
                formatValue={(v) => `+${v.toFixed(0)}`}
                helpText="经由本行清算：资产 +准备金、负债 +养老金存款"
                onChange={(v) => {
                  setQeAmount(v);
                  setActiveActionTag('custom');
                }}
              />
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.65rem', alignItems: 'center' }}>
              <button
                type="button"
                className={`toggle-chip ${collectiveExpansion ? 'danger-on' : ''}`}
                onClick={() => {
                  setCollectiveExpansion((v) => !v);
                  setActiveActionTag('custom');
                }}
              >
                <AlertTriangle size={14} />
                <span>
                  全体银行同步扩张（风险错觉开关）：{collectiveExpansion ? '已开启 — 跨行流失被同行流入抵消' : '关闭 — 单行独自扩表'}
                </span>
              </button>
              <span
                className={`badge ${bankSim.isBalanced ? 'badge-verified' : 'badge-warn'}`}
                style={{ fontFamily: 'var(--font-mono)' }}
              >
                <CheckCircle2 size={13} />
                资产 {fmtM(bankSim.totalAssets)} ≡ 负债+权益 {fmtM(bankSim.totalLiabilitiesAndEquity)}
              </span>
            </div>

            {/* Liquidity Warning or Collective Brake Alert */}
            {bankSim.liquidityDrainWarning && (
              <div
                role="alert"
                style={{
                  padding: '0.75rem 0.95rem',
                  borderRadius: 'var(--radius-md)',
                  background: 'var(--accent-danger-soft)',
                  border: '1px solid var(--accent-danger-border)',
                  color: 'var(--accent-danger)',
                  fontSize: '0.84rem',
                  lineHeight: 1.55,
                  display: 'flex',
                  gap: '0.55rem',
                  alignItems: 'flex-start',
                }}
              >
                <AlertTriangle size={17} style={{ flexShrink: 0, marginTop: '2px' }} />
                <div>
                  <strong>跨行结算准备金告急（单行流动性红灯）！</strong> 本行初始央行准备金仅{' '}
                  <code>{fmtM(bankSim.initial.reserves)}</code>，单边激进放贷后跨行转出{' '}
                  <code>{fmtM(bankSim.interbankOutflow)}</code>，导致准备金余额跌至{' '}
                  <strong>{fmtM(bankSim.final.reserves)}</strong>（缺口{' '}
                  <strong>{fmtM(bankSim.reserveShortfall)}</strong>）。银行必须高息吸储或同业拆借补足准备金，单行盈利刹车立刻锁死！
                </div>
              </div>
            )}

            {bankSim.collectiveBrakeFailed && (
              <div
                role="status"
                style={{
                  padding: '0.75rem 0.95rem',
                  borderRadius: 'var(--radius-md)',
                  background: 'var(--accent-warning-soft)',
                  border: '1px solid var(--accent-warning-border)',
                  color: 'var(--accent-warning)',
                  fontSize: '0.84rem',
                  lineHeight: 1.55,
                  display: 'flex',
                  gap: '0.55rem',
                  alignItems: 'flex-start',
                }}
              >
                <AlertTriangle size={17} style={{ flexShrink: 0, marginTop: '2px' }} />
                <div>
                  <strong>合成谬误警报（单行准备金刹车已失效）：</strong>
                  跨行流出 <code>{fmtM(bankSim.interbankOutflow)}</code> 被其他同步扩张银行的客户流入{' '}
                  <code>+{fmtM(bankSim.interbankInflow)}</code> 完全对冲，本行准备金纹丝未减（仍为{' '}
                  <code>{fmtM(bankSim.final.reserves)}</code>），市场自发流动性刹车在繁荣期全体共振时彻底失灵！
                </div>
              </div>
            )}

            {/* Live SVG T-Account Balance Sheet Visual Comparison */}
            <div className="chart-frame">
              <svg
                className="chart-svg"
                viewBox={`0 0 ${tAccountSvg.svgW} ${tAccountSvg.svgH}`}
                role="img"
                aria-label="商业银行复式记账 T 型账户资产与负债权益实时对比图"
              >
                {/* Section group headers */}
                <text
                  x={160}
                  y={20}
                  textAnchor="middle"
                  fontSize={12}
                  fontWeight={700}
                  fill="var(--ink-secondary)"
                  fontFamily="var(--font-sans)"
                >
                  初始账本（总计 {fmtM(initialTotals.totalAssets)}）
                </text>
                <text
                  x={510}
                  y={20}
                  textAnchor="middle"
                  fontSize={12}
                  fontWeight={700}
                  fill="var(--chart-label-strong)"
                  fontFamily="var(--font-sans)"
                >
                  操作后实时账本（总计 {fmtM(bankSim.totalAssets)}）
                </text>

                {/* Center divider */}
                <line
                  x1={345}
                  y1={16}
                  x2={345}
                  y2={tAccountSvg.baseY + 26}
                  stroke="var(--chart-axis)"
                  strokeDasharray="4 4"
                  strokeWidth={1.2}
                />

                {/* Baseline (zero axis) */}
                <line
                  x1={34}
                  y1={tAccountSvg.baseY}
                  x2={686}
                  y2={tAccountSvg.baseY}
                  stroke="var(--chart-axis)"
                  strokeWidth={1.3}
                />

                {/* Equity flat guide line across all bars */}
                <line
                  x1={34}
                  y1={tAccountSvg.equityLineY}
                  x2={686}
                  y2={tAccountSvg.equityLineY}
                  stroke="var(--accent-warning)"
                  strokeWidth={1.2}
                  strokeDasharray="5 3"
                  opacity={0.75}
                />
                <g transform={`translate(335, ${Math.min(tAccountSvg.equityLineY - 26, tAccountSvg.baseY - 40)})`}>
                  <rect
                    x={-68}
                    y={0}
                    width={136}
                    height={30}
                    rx={5}
                    fill="var(--bg-surface)"
                    stroke="var(--accent-warning)"
                    strokeWidth={1}
                  />
                  <text
                    x={0}
                    y={12}
                    textAnchor="middle"
                    fontSize={9}
                    fontWeight={700}
                    fill="var(--accent-warning)"
                    fontFamily="var(--font-sans)"
                  >
                    股东权益恒定线
                  </text>
                  <text
                    x={0}
                    y={24}
                    textAnchor="middle"
                    fontSize={9}
                    fontWeight={600}
                    fill="var(--accent-warning)"
                    fontFamily="var(--font-mono)"
                  >
                    = {fmtM(bankSim.final.equity)} (Δ = 0.0)
                  </text>
                </g>

                {/* Helper to render each stacked bar */}
                {[
                  { x: tAccountSvg.xPos.initA, segs: tAccountSvg.initAssets, title: '初始资产', total: initialTotals.totalAssets, topY: tAccountSvg.initTopA },
                  { x: tAccountSvg.xPos.initL, segs: tAccountSvg.initLiab, title: '初始负债+权益', total: initialTotals.totalLiabilitiesAndEquity, topY: tAccountSvg.initTopA },
                  { x: tAccountSvg.xPos.currA, segs: tAccountSvg.currAssets, title: '当前资产', total: bankSim.totalAssets, topY: tAccountSvg.currTopA },
                  { x: tAccountSvg.xPos.currL, segs: tAccountSvg.currLiab, title: '当前负债+权益', total: bankSim.totalLiabilitiesAndEquity, topY: tAccountSvg.currTopL },
                ].map((col) => (
                  <g key={col.title}>
                    <text
                      x={col.x + tAccountSvg.barW / 2}
                      y={37}
                      textAnchor="middle"
                      fontSize={10.5}
                      fontWeight={600}
                      fill="var(--ink-secondary)"
                      fontFamily="var(--font-sans)"
                    >
                      {col.title}
                    </text>
                    {col.segs.map((seg) => (
                      <g key={seg.key}>
                        <rect
                          x={col.x}
                          y={seg.y}
                          width={tAccountSvg.barW}
                          height={Math.max(1.5, seg.h)}
                          rx={3}
                          fill={seg.color}
                          opacity={0.9}
                          stroke="var(--chart-surface)"
                          strokeWidth={1}
                        />
                        {seg.h >= 16 && (
                          <text
                            x={col.x + tAccountSvg.barW / 2}
                            y={seg.y + seg.h / 2 + 4}
                            textAnchor="middle"
                            fontSize={10}
                            fontWeight={600}
                            fill="var(--badge-solid-fg)"
                            fontFamily="var(--font-mono)"
                          >
                            {fmtM(seg.value)}
                          </text>
                        )}
                      </g>
                    ))}
                    <text
                      x={col.x + tAccountSvg.barW / 2}
                      y={Math.max(54, col.topY - 6)}
                      textAnchor="middle"
                      fontSize={10.5}
                      fontWeight={700}
                      fill="var(--chart-label-strong)"
                      fontFamily="var(--font-mono)"
                    >
                      净计 {fmtM(col.total)}
                    </text>
                  </g>
                ))}

                {/* Negative reserve deficit bar below zero axis */}
                {bankSim.final.reserves < 0 && (
                  <g>
                    <rect
                      x={tAccountSvg.xPos.currA}
                      y={tAccountSvg.baseY + 2}
                      width={tAccountSvg.barW}
                      height={tAccountSvg.deficitH}
                      rx={3}
                      fill="var(--accent-danger)"
                      opacity={0.9}
                    />
                    <text
                      x={tAccountSvg.xPos.currA + tAccountSvg.barW / 2}
                      y={tAccountSvg.baseY + tAccountSvg.deficitH + 16}
                      textAnchor="middle"
                      fontSize={10}
                      fontWeight={700}
                      fill="var(--accent-danger)"
                      fontFamily="var(--font-mono)"
                    >
                      准备金缺口 {fmtM(bankSim.final.reserves)}
                    </text>
                  </g>
                )}

                {/* Balance equals sign between current Assets and Liab+Eq */}
                <text
                  x={(tAccountSvg.xPos.currA + tAccountSvg.barW + tAccountSvg.xPos.currL) / 2}
                  y={132}
                  textAnchor="middle"
                  fontSize={18}
                  fontWeight={700}
                  fill="var(--accent-positive)"
                  fontFamily="var(--font-mono)"
                >
                  ≡
                </text>
              </svg>

              <div className="chart-legend">
                <span className="legend-item">
                  <span className="legend-swatch" style={{ background: 'var(--accent-positive)', height: 8 }} />
                  央行准备金（{fmtM(bankSim.final.reserves)}）
                </span>
                <span className="legend-item">
                  <span className="legend-swatch" style={{ background: 'var(--accent-primary)', height: 8 }} />
                  客户贷款（{fmtM(bankSim.final.loans)}）
                </span>
                <span className="legend-item">
                  <span className="legend-swatch" style={{ background: 'var(--ink-secondary)', height: 8 }} />
                  持有债券（{fmtM(bankSim.final.bonds)}）
                </span>
                <span className="legend-item">
                  <span className="legend-swatch" style={{ background: 'var(--accent-purple)', height: 8 }} />
                  客户存款·广义货币（{fmtM(bankSim.final.deposits)}）
                </span>
                <span className="legend-item">
                  <span className="legend-swatch" style={{ background: 'var(--ink-muted)', height: 8 }} />
                  非存款债务·如发债（{fmtM(bankSim.final.nonDepositLiab)}）
                </span>
                <span className="legend-item">
                  <span className="legend-swatch" style={{ background: 'var(--accent-warning)', height: 8 }} />
                  股东权益（恒定 {fmtM(bankSim.final.equity)}）
                </span>
              </div>
            </div>

            {/* Optional 3-Sector QE Breakdown Strip */}
            {qeThreeSector && (
              <div
                style={{
                  border: '1px solid var(--accent-primary-border)',
                  background: 'var(--accent-primary-soft)',
                  borderRadius: 'var(--radius-md)',
                  padding: '0.85rem 1rem',
                }}
              >
                <div
                  style={{
                    fontSize: '0.82rem',
                    fontWeight: 700,
                    color: 'var(--accent-primary)',
                    marginBottom: '0.55rem',
                  }}
                >
                  BoE Figure 3 三部门 QE 同步资产置换账本（规模 +{fmtM(qeThreeSector.qeAmount)}）：
                </div>
                <div className="sim-metrics-grid">
                  <div className="metric-card" style={{ background: 'var(--bg-surface)' }}>
                    <span className="metric-label">① 中央银行</span>
                    <span className="metric-value" style={{ fontSize: '0.96rem' }}>
                      资产 +{fmtM(qeThreeSector.centralBankDelta.bonds)} 国债
                    </span>
                    <span className="metric-hint">
                      负债 +{fmtM(qeThreeSector.centralBankDelta.reservesIssued)} 银行准备金 · 基础货币 +{fmtM(qeThreeSector.baseMoneyDelta)}
                    </span>
                  </div>
                  <div className="metric-card" style={{ background: 'var(--bg-surface)' }}>
                    <span className="metric-label">② 养老基金（非银部门）</span>
                    <span className="metric-value" style={{ fontSize: '0.96rem', color: 'var(--accent-positive)' }}>
                      -{fmtM(Math.abs(qeThreeSector.nonBankDelta.bonds))} 国债 / +{fmtM(qeThreeSector.nonBankDelta.bankDeposits)} 存款
                    </span>
                    <span className="metric-hint">
                      广义货币直增 +{fmtM(qeThreeSector.broadMoneyDelta)} · 净值变动 {fmtM(qeThreeSector.nonBankDelta.netWorth)}
                    </span>
                  </div>
                  <div className="metric-card" style={{ background: 'var(--bg-surface)' }}>
                    <span className="metric-label">③ 商业银行（纯清算中介）</span>
                    <span className="metric-value" style={{ fontSize: '0.96rem' }}>
                      +{fmtM(qeThreeSector.bankDelta.reserves)} 准备金 / +{fmtM(qeThreeSector.bankDelta.deposits)} 存款
                    </span>
                    <span className="metric-hint">
                      股东权益变动严格为 {fmtM(qeThreeSector.bankDelta.equity)}（绝非免费送钱）
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Live Metric Cards */}
            <div className="sim-metrics-grid">
              <MetricCard
                label="全社会广义货币净变动"
                value={fmtSigned(bankSim.broadMoneyDelta)}
                hint={`放贷 +${fmtM(loanAmount)} − 回流 ${fmtM(bankSim.refluxDestroyed)} + QE ${fmtM(bankSim.qeCreated)}`}
                tone={bankSim.broadMoneyDelta > 0 ? 'positive' : bankSim.broadMoneyDelta < 0 ? 'warning' : 'neutral'}
              />
              <MetricCard
                label="本行客户存款净变动"
                value={fmtSigned(bankSim.bankDepositDelta)}
                hint={`当前存款 ${fmtM(bankSim.final.deposits)}（跨行转出不消灭全社会货币）`}
              />
              <MetricCard
                label="商业银行股东权益变动"
                value={fmtSigned(bankSim.equityDelta)}
                hint={`始终等于 ${fmtM(bankSim.final.equity)}：放贷与 QE 均不白送利润`}
                tone="positive"
              />
              <MetricCard
                label="本行央行准备金余额"
                value={fmtM(bankSim.final.reserves)}
                hint={`准备金/存款比：${fmtPct(bankSim.reserveRatioBefore)} → ${fmtPct(bankSim.reserveRatioAfter)}`}
                tone={
                  bankSim.liquidityStatus === 'deficit'
                    ? 'danger'
                    : bankSim.liquidityStatus === 'tight'
                      ? 'warning'
                      : 'positive'
                }
              />
              <MetricCard
                label="复式记账恒等检验"
                value={bankSim.isBalanced ? '严格平衡' : '失衡'}
                hint={`资产 ${fmtM(bankSim.totalAssets)} ≡ 负债+权益 ${fmtM(bankSim.totalLiabilitiesAndEquity)}`}
                tone={bankSim.isBalanced ? 'positive' : 'danger'}
              />
            </div>

            {/* Dynamic Insight */}
            <div className="sim-insight">
              <strong>实时账本解读：</strong>
              {modernInsight}
            </div>
          </>
        ) : (
          <>
            <div
              style={{
                padding: '0.6rem 0.85rem',
                borderRadius: 'var(--radius-md)',
                background: 'var(--accent-warning-soft)',
                border: '1px solid var(--accent-warning-border)',
                fontSize: '0.82rem',
                color: 'var(--ink-secondary)',
                lineHeight: 1.55,
              }}
            >
              <strong style={{ color: 'var(--accent-warning)' }}>对比实验指南：</strong>
              先看「OpenStax Singleton 经典例 (rr=10%)」（$10M 初始存款在 10% 法定准备金率下放大成 $100M）；再点击<strong>「2020 零准备金率 (rr=0% 失效边界)」</strong>，亲眼见证传统 <code>1/rr</code> 乘数如何在现代充裕准备金体制下遭遇除以零崩溃！
            </div>

            {/* Multiplier Presets */}
            <div className="pill-group" role="group" aria-label="货币乘数情景预设">
              {MULTIPLIER_PRESETS.map((cfg) => (
                <button
                  key={cfg.id}
                  type="button"
                  className={`pill-btn ${multPreset === cfg.id ? 'active' : ''}`}
                  onClick={() => applyMultiplierPreset(cfg)}
                >
                  {cfg.label}
                </button>
              ))}
              <button
                type="button"
                className={`pill-btn ${multPreset === 'custom' ? 'active' : ''}`}
                onClick={() => setMultPreset('custom')}
              >
                自定义
              </button>
            </div>

            {/* Sliders */}
            <div className="sim-controls-grid">
              <SliderControl
                id="sim01-mult-d0"
                label={currencyDrainRatio > 0 ? '初始货币注入 ΔB（$ 百万）' : '初始新增存款 D0（$ 百万）'}
                value={initialDeposit}
                min={5}
                max={50}
                step={5}
                formatValue={(v) => `$${v}M`}
                helpText={
                  currencyDrainRatio > 0
                    ? `含现金漏出 c=${(currencyDrainRatio * 100).toFixed(0)}% 时按 1/(1+c) 拆分为首轮存款与流通现金`
                    : 'OpenStax Ch.14 Singleton Bank 示例为 $10M'
                }
                onChange={(v) => {
                  setInitialDeposit(v);
                  setMultPreset('custom');
                }}
              />
              <SliderControl
                id="sim01-mult-rr"
                label="法定准备金率 rr"
                value={rr}
                min={0}
                max={0.25}
                step={0.01}
                formatValue={(v) => `${(v * 100).toFixed(0)}%`}
                helpText={rr === 0 ? '2020年3月起美联储法定准备金率设为 0%' : `纯理论上限 1/rr = ${(1 / rr).toFixed(1)}x`}
                onChange={(v) => {
                  setRr(v);
                  setMultPreset('custom');
                }}
              />
              <SliderControl
                id="sim01-mult-e"
                label="银行自愿超额准备金率 e"
                value={excessReserveRatio}
                min={0}
                max={0.3}
                step={0.01}
                formatValue={(v) => `${(v * 100).toFixed(0)}%`}
                helpText="衰退期银行惜贷囤积超额准备金，显著压低乘数"
                onChange={(v) => {
                  setExcessReserveRatio(v);
                  setMultPreset('custom');
                }}
              />
              <SliderControl
                id="sim01-mult-c"
                label="公众现金漏出率 c（床垫现金）"
                value={currencyDrainRatio}
                min={0}
                max={0.3}
                step={0.01}
                formatValue={(v) => `${(v * 100).toFixed(0)}%`}
                helpText="取走不存回银行的现钞比例，中断再放贷链条"
                onChange={(v) => {
                  setCurrencyDrainRatio(v);
                  setMultPreset('custom');
                }}
              />
            </div>

            {/* Cascading Round-by-Round Chart OR Zero-Reserve Breakdown Banner */}
            {multSim.regime === 'ample-reserves-unbounded' ? (
              <div
                role="alert"
                style={{
                  padding: '1.25rem 1.3rem',
                  borderRadius: 'var(--radius-md)',
                  background: 'var(--accent-danger-soft)',
                  border: '1px solid var(--accent-danger-border)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.55rem',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    fontWeight: 700,
                    color: 'var(--accent-danger)',
                    fontSize: '0.96rem',
                  }}
                >
                  <AlertTriangle size={18} />
                  <span>数学奇异点警报：rr + e + c = 0%，传统货币乘数 m = 1 / 0 无定义！</span>
                </div>
                <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--ink-primary)', lineHeight: 1.65 }}>
                  2020 年 3 月起美联储将法定准备金率降至 <strong>0%</strong>，英国更是早已实行零操作性准备金要求。如果还死套传统教科书的{' '}
                  <code>m = 1 / rr</code>，分母直接归零发散——这并非说明银行能造出无穷多钞票，而是铁证如山地宣告：
                  <strong>在现代“充裕准备金框架”下，法定准备金早就不再是限制放贷的紧箍咒！</strong>
                  真正决定信贷总量的，是央行设定的政策利率（如准备金利率 IORB、隔夜逆回购底线 ON RRP 与英国央行基准利率 Bank Rate）、银行盈利利差、资本充足率监管以及借款人还贷回流（切回左侧「现代银行账本 (英格兰银行 BoE)」即可验证）。
                </p>
              </div>
            ) : (
              multiplierChart && (
                <div className="chart-frame">
                  <svg
                    className="chart-svg"
                    viewBox={`0 0 ${multiplierChart.svgW} ${multiplierChart.svgH}`}
                    role="img"
                    aria-label="有限准备金货币乘数逐轮递减柱状图与累计 M1 曲线"
                  >
                    {/* Left Y grid (round increment) */}
                    {[0, 0.5, 1].map((frac) => {
                      const val = multiplierChart.maxBar * frac;
                      const y = multiplierChart.mapBarY(val);
                      return (
                        <g key={frac}>
                          <line
                            x1={multiplierChart.pad.left}
                            y1={y}
                            x2={multiplierChart.svgW - multiplierChart.pad.right}
                            y2={y}
                            stroke="var(--chart-grid)"
                            strokeWidth={1}
                          />
                          <text
                            x={multiplierChart.pad.left - 8}
                            y={y + 4}
                            textAnchor="end"
                            fontSize={10}
                            fill="var(--chart-label)"
                            fontFamily="var(--font-mono)"
                          >
                            ${val.toFixed(1)}M
                          </text>
                        </g>
                      );
                    })}

                    {/* Analytical M1 ceiling line */}
                    <line
                      x1={multiplierChart.pad.left}
                      y1={multiplierChart.ceilingY}
                      x2={multiplierChart.svgW - multiplierChart.pad.right}
                      y2={multiplierChart.ceilingY}
                      stroke="var(--accent-positive)"
                      strokeWidth={1.4}
                      strokeDasharray="5 4"
                    />
                    <text
                      x={multiplierChart.svgW - multiplierChart.pad.right - 4}
                      y={Math.max(18, multiplierChart.ceilingY - 6)}
                      textAnchor="end"
                      fontSize={10}
                      fontWeight={600}
                      fill="var(--accent-positive)"
                      fontFamily="var(--font-sans)"
                    >
                      理论极限 M1 = ${(multSim.totalM1 ?? 0).toFixed(1)}M
                    </text>

                    {/* Per-round cascading bars */}
                    {multiplierChart.rows.map((row, idx) => {
                      const x = multiplierChart.cx(idx) - multiplierChart.barW / 2;
                      const depY = multiplierChart.mapBarY(row.depositAdded);
                      const depH = Math.max(1, multiplierChart.pad.top + multiplierChart.plotH - depY);
                      const curH =
                        (row.currencyHeld / Math.max(multiplierChart.maxBar, 1e-6)) * multiplierChart.plotH;
                      return (
                        <g key={row.round}>
                          <rect
                            x={x}
                            y={depY}
                            width={multiplierChart.barW}
                            height={depH}
                            rx={3}
                            fill="var(--accent-primary)"
                            opacity={0.78}
                          />
                          {row.currencyHeld > 0.01 && (
                            <rect
                              x={x}
                              y={depY - curH}
                              width={multiplierChart.barW}
                              height={Math.max(1, curH)}
                              rx={2}
                              fill="var(--accent-warning)"
                              opacity={0.85}
                            />
                          )}
                          <text
                            x={multiplierChart.cx(idx)}
                            y={multiplierChart.svgH - 14}
                            textAnchor="middle"
                            fontSize={10}
                            fill="var(--chart-label)"
                            fontFamily="var(--font-mono)"
                          >
                            第{row.round}轮
                          </text>
                        </g>
                      );
                    })}

                    {/* Cumulative M1 line (right Y axis scale) */}
                    <polyline
                      fill="none"
                      stroke="var(--accent-positive)"
                      strokeWidth={2.5}
                      strokeLinejoin="round"
                      points={multiplierChart.cumLinePts}
                    />
                    {multiplierChart.rows.map((row, idx) => (
                      <circle
                        key={`pt-${row.round}`}
                        cx={multiplierChart.cx(idx)}
                        cy={multiplierChart.mapCumY(row.cumulativeM1)}
                        r={3}
                        fill="var(--accent-positive)"
                      />
                    ))}

                    {/* Right axis labels for cumulative M1 */}
                    {[0, 0.5, 1].map((frac) => {
                      const val = multiplierChart.maxCum * frac;
                      const y = multiplierChart.mapCumY(val);
                      return (
                        <text
                          key={`ry-${frac}`}
                          x={multiplierChart.svgW - multiplierChart.pad.right + 7}
                          y={y + 4}
                          textAnchor="start"
                          fontSize={10}
                          fill="var(--accent-positive)"
                          fontFamily="var(--font-mono)"
                        >
                          ${val.toFixed(0)}M
                        </text>
                      );
                    })}
                  </svg>
                  <div className="chart-legend">
                    <span className="legend-item">
                      <span className="legend-swatch" style={{ background: 'var(--accent-primary)', height: 8 }} />
                      每轮新增存款（左轴）
                    </span>
                    <span className="legend-item">
                      <span className="legend-swatch" style={{ background: 'var(--accent-warning)', height: 8 }} />
                      每轮公众现金漏出（左轴）
                    </span>
                    <span className="legend-item">
                      <span className="legend-swatch" style={{ background: 'var(--accent-positive)' }} />
                      累计总 M1 扩张曲线（右轴，15 轮已收敛 {fmtPct(multSim.convergedFraction, 1)}）
                    </span>
                  </div>
                </div>
              )
            )}

            {/* Multiplier Metrics */}
            <div className="sim-metrics-grid">
              <MetricCard
                label="修正货币乘数 m"
                value={multSim.multiplier !== null ? `${multSim.multiplier.toFixed(2)}x` : '无定义'}
                hint="每 $1 基础货币放大倍数｜m = (1+c)/(rr+e+c)"
                tone={multSim.multiplier === null ? 'danger' : 'positive'}
              />
              <MetricCard
                label="首轮留存准备金 / 新放贷"
                value={`$${multSim.requiredReserve.toFixed(1)}M / $${multSim.excessReserve.toFixed(1)}M`}
                hint={`初始流入 $${initialDeposit}M`}
              />
              <MetricCard
                label="理论新增货币总量"
                value={multSim.newMoneyCreated !== null ? `+$${multSim.newMoneyCreated.toFixed(1)}M` : '发散 (不适用)'}
                hint={multSim.multiplier !== null ? `净放大 ${(multSim.multiplier - 1).toFixed(2)} 倍` : '法定准备金已非硬约束'}
                tone={multSim.newMoneyCreated === null ? 'danger' : 'neutral'}
              />
              <MetricCard
                label="理论最终货币总量 (M1)"
                value={multSim.totalM1 !== null ? `$${multSim.totalM1.toFixed(1)}M` : '无上限（模型失效）'}
                hint={
                  multSim.totalM1 !== null
                    ? `现金+活期存款｜前 15 轮已实现 ${fmtPct(multSim.convergedFraction, 1)}`
                    : '请切回左侧「现代银行账本」'
                }
              />
            </div>

            <div className="sim-insight">
              <strong>跨模型对照结论：</strong>
              {multSim.regime === 'ample-reserves-unbounded'
                ? '当 rr = e = c = 0% 时，机械乘数公式崩溃为 1/0。现实中 2020 年后的美国与英国都没有法定准备金约束，货币总量由商业银行评估信贷盈利与风险、受制于央行利率锚而内生决定。'
                : excessReserveRatio === 0 && currencyDrainRatio === 0
                  ? `在 OpenStax 理想化的“有限准备金 + 零囤积 + 零取现”假设下，$${initialDeposit}M 初始存款经过无穷轮存贷接力可放大 ${multSim.multiplier?.toFixed(1)} 倍至 $${multSim.totalM1?.toFixed(1)}M（新增 $${multSim.newMoneyCreated?.toFixed(1)}M）。试着把“超额准备金率 e”和“现金漏出率 c”各拉高 10%，看看乘数会瞬间塌缩多少！`
                  : `一旦加入现实摩擦（银行自愿留存 ${fmtPct(excessReserveRatio, 0)} 超额准备金 + 公众持有 ${fmtPct(currencyDrainRatio, 0)} 现金漏出），货币乘数立刻从理想上限 ${rr > 0 ? `${(1 / rr).toFixed(1)}x` : '∞'} 暴跌至 ${multSim.multiplier?.toFixed(2)}x，理论最终 M1 缩水至 $${multSim.totalM1?.toFixed(1)}M。`}
            </div>
          </>
        )}

        {mode === 'multiplier' && (
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setMode('modern')}
            >
              切回「现代银行账本」调节闯关参数
            </button>
          </div>
        )}

        <ChallengeCard
          courseSlug="money-rates-macro"
          lessonId="lesson-01-money-creation"
          challengeId="ch-01-bank-reserve-brake"
          title="闯关任务：在跨行清算与回流刹车中稳健扩表"
          goal="在「现代银行账本」模式中发放贷款 L ≥ +30 且承受跨行转账流出 ≥ 30%（保持“全体银行同步扩张”开关关闭），同时维持全社会广义货币净增 ≥ +20、本行央行准备金余额 ≥ 5.0。"
          isSolved={l01Challenge.isSolved}
          hint="先将「发放新贷款规模 L」拉至 +30 以上并把「跨行转账流出比例」拉到 30%+；若准备金跌得过低，可适当控制贷款规模或用适量「回流还贷」减少净流出，但注意保留至少 +20 广义货币净增。"
          insightSummary="单家银行绝不是无成本印钱机器：放贷确实能在资产负债表两侧瞬间创造存款，但一旦客户把新存款转往他行，本行必须划出真金白银的央行准备金。只有控制扩表节奏、留足准备金缓冲（或依托全行稳健流动性），才能在不触发同业高息拆借红灯的前提下安全创造信用。"
          checklist={l01Challenge.checklist}
          progressLabel={l01Challenge.progressLabel}
          onResetChallenge={handleResetChallenge}
        />
      </div>
    </section>
  );
}
