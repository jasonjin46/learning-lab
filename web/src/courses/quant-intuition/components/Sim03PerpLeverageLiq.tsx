import { useMemo, useState } from 'react';
import { Activity, Layers, Lock, ShieldAlert, ShieldCheck, Zap } from 'lucide-react';
import { SliderControl } from '../../../shell/ui/SliderControl';
import { MetricCard } from '../../../shell/ui/MetricCard';
import { LineChartSvg } from '../../../shell/ui/SvgChart';
import { ChallengeCard } from '../../../shell/ui/ChallengeCard';
import { evaluateLesson03Challenge } from '../math/challenges';
import {
  buildMaintenanceTiers,
  computeBybitInverseLiqPrice,
  computeBybitLinearLiqPrice,
  computeHyperliquidLiqPrice,
  computeTieredMaintenanceMargin,
  simulateWickProtection,
  type MaintenanceTier,
  type WickScenario,
} from '../math/perpetual';

type ContractType = 'linear' | 'inverse';
type MarginMode = 'isolated' | 'cross';

/**
 * 教学用 4 档连续分段线性阶梯维持保证金（参照主流中小盘永续风险限额结构，
 * 便于在 $5k–$500k 滑块范围内直观体验档位跳升与速算扣除数 MD 的连续性；
 * 注：Hyperliquid 主网 BTC 第一档上限高达 $150M / MMR 1.25%，见文末严谨依据）。
 */
const EDU_RISK_TIERS: readonly MaintenanceTier[] = buildMaintenanceTiers([
  { lowerBound: 0, maxLeverage: 50, mmr: 0.005 }, // 档位 1: $0–$50k, MMR 0.50%, MD $0
  { lowerBound: 50_000, maxLeverage: 25, mmr: 0.01 }, // 档位 2: $50k–$150k, MMR 1.00%, MD $250
  { lowerBound: 150_000, maxLeverage: 15, mmr: 0.025 }, // 档位 3: $150k–$300k, MMR 2.50%, MD $2,500
  { lowerBound: 300_000, maxLeverage: 10, mmr: 0.05 }, // 档位 4: >$300k, MMR 5.00%, MD $10,000
]);

const BYBIT_TAKER_FEE = 0.00055; // 0.055% 非 VIP 基准平仓 Taker 费 [Doc11-Bybit, L601]

function fmtUsd(val: number, digits = 0): string {
  return `$${val.toLocaleString('en-US', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  })}`;
}

function fmtSignedPct(ratio: number, digits = 2): string {
  const pct = ratio * 100;
  return `${pct >= 0 ? '+' : ''}${pct.toFixed(digits)}%`;
}

export function Sim03PerpLeverageLiq() {
  const [contractType, setContractType] = useState<ContractType>('linear');
  const [marginMode, setMarginMode] = useState<MarginMode>('isolated');
  const [side, setSide] = useState<1 | -1>(1);
  const [nominalLeverage, setNominalLeverage] = useState<number>(10);
  const [walletBalance, setWalletBalance] = useState<number>(10_000);
  const [notionalUsd, setNotionalUsd] = useState<number>(30_000);
  const [entryPrice, setEntryPrice] = useState<number>(60_000);

  // Track whether user dragged leverage in Cross mode to surface extra "Aha!" feedback
  const [crossLevTouched, setCrossLevTouched] = useState<boolean>(false);

  // Panel B: Wick Protection Simulator state
  const [wickScenario, setWickScenario] = useState<WickScenario>('single_exchange_wick');
  const [wickLeverage, setWickLeverage] = useState<number>(10);

  const applyPreset = (preset: 'normal10x' | 'crossTrap' | 'inverse1x' | 'whaleTier') => {
    setCrossLevTouched(false);
    if (preset === 'normal10x') {
      setContractType('linear');
      setMarginMode('isolated');
      setSide(1);
      setNominalLeverage(10);
      setWalletBalance(10_000);
      setNotionalUsd(30_000);
      setEntryPrice(60_000);
    } else if (preset === 'crossTrap') {
      setContractType('linear');
      setMarginMode('cross');
      setSide(1);
      setNominalLeverage(20);
      setWalletBalance(10_000);
      setNotionalUsd(50_000);
      setEntryPrice(60_000);
    } else if (preset === 'inverse1x') {
      setContractType('inverse');
      setMarginMode('isolated');
      setSide(1);
      setNominalLeverage(1);
      setWalletBalance(40_000);
      setNotionalUsd(30_000);
      setEntryPrice(60_000);
    } else {
      setContractType('linear');
      setMarginMode('isolated');
      setSide(-1);
      setNominalLeverage(10);
      setWalletBalance(60_000);
      setNotionalUsd(350_000);
      setEntryPrice(60_000);
    }
  };

  const handleLeverageChange = (val: number) => {
    setNominalLeverage(val);
    if (marginMode === 'cross') {
      setCrossLevTouched(true);
    }
  };

  // Core liquidation calculation powered by perpetual.ts
  const calc = useMemo(() => {
    const sizeCoin = notionalUsd / entryPrice;
    const tierInfo = computeTieredMaintenanceMargin(notionalUsd, EDU_RISK_TIERS);
    const requiredIM = notionalUsd / nominalLeverage;
    const exceedsTierLeverage = nominalLeverage > tierInfo.maxLeverage;

    let liqPrice = 0;
    let bybitFeeAdjustedLiq = 0;
    let effectiveEquity = 0;
    let alreadyLiquidated = false;
    let neverLiquidates = false;
    let liqTierIndex = tierInfo.tierIndex;
    let liqMmr = tierInfo.mmr;

    if (contractType === 'linear') {
      const hlRes = computeHyperliquidLiqPrice({
        side,
        size: sizeCoin,
        currentPrice: entryPrice,
        mode: marginMode,
        accountValue: walletBalance,
        nominalLeverage,
        tiers: EDU_RISK_TIERS,
      });

      liqPrice = hlRes.liqPrice;
      effectiveEquity = hlRes.effectiveEquity;
      alreadyLiquidated = hlRes.alreadyLiquidated;
      liqTierIndex = hlRes.liqTierIndex;
      liqMmr = hlRes.liqMmr;
      neverLiquidates = side === 1 && effectiveEquity >= notionalUsd;

      const liqTier = EDU_RISK_TIERS[hlRes.liqTierIndex] ?? EDU_RISK_TIERS[0];
      bybitFeeAdjustedLiq = computeBybitLinearLiqPrice({
        side,
        size: sizeCoin,
        entryPrice,
        leverage: nominalLeverage,
        mmr: liqTier.mmr,
        maintenanceDeduction: liqTier.maintenanceDeduction,
        takerFeeRate: BYBIT_TAKER_FEE,
        mode: marginMode,
        walletBalance,
      });
    } else {
      // Inverse (Coin-Margined) Perpetual via exact Bybit Inverse formula [Doc11-Bybit, L358-L364]
      const mdCoin = tierInfo.maintenanceDeduction / entryPrice;
      const mmCoin = tierInfo.maintenanceMargin / entryPrice;
      const effLev = marginMode === 'cross' ? notionalUsd / walletBalance : nominalLeverage;
      effectiveEquity = marginMode === 'cross' ? walletBalance : requiredIM;
      const allocCoin = effectiveEquity / entryPrice;
      alreadyLiquidated = allocCoin <= mmCoin;

      const invLiq = computeBybitInverseLiqPrice({
        side,
        quantityUsd: notionalUsd,
        entryPrice,
        leverage: effLev,
        mmr: tierInfo.mmr,
        maintenanceDeductionCoin: mdCoin,
        takerFeeRate: BYBIT_TAKER_FEE,
      });

      if (!Number.isFinite(invLiq)) {
        neverLiquidates = true;
        liqPrice = Infinity;
      } else {
        liqPrice = invLiq;
      }
      bybitFeeAdjustedLiq = liqPrice;
    }

    const effectiveLeverage = effectiveEquity > 0 ? notionalUsd / effectiveEquity : Infinity;
    const distancePct =
      neverLiquidates
        ? side === 1
          ? -1
          : Infinity
        : alreadyLiquidated
          ? 0
          : (liqPrice - entryPrice) / entryPrice;

    // Estimated Bybit non-VIP closing taker fee pre-freeze on bankrupt price
    const bankruptPrice =
      side === 1
        ? Math.max(0, entryPrice * (1 - 1 / Math.max(effectiveLeverage, 1e-6)))
        : entryPrice * (1 + 1 / Math.max(effectiveLeverage, 1e-6));
    const estimatedCloseFeeUsd = sizeCoin * bankruptPrice * BYBIT_TAKER_FEE;

    const insufficientBalanceForIM = requiredIM > walletBalance;

    return {
      sizeCoin,
      tierInfo,
      requiredIM,
      effectiveEquity,
      effectiveLeverage,
      liqPrice,
      bybitFeeAdjustedLiq,
      distancePct,
      alreadyLiquidated,
      neverLiquidates,
      exceedsTierLeverage,
      insufficientBalanceForIM,
      estimatedCloseFeeUsd,
      liqTierIndex,
      liqMmr,
    };
  }, [contractType, marginMode, side, nominalLeverage, walletBalance, notionalUsd, entryPrice]);

  // Inverse 1x Long vs Short comparison helper (always computed cleanly for the 1x callout)
  const inverse1xCompare = useMemo(() => {
    const mdCoin = calc.tierInfo.maintenanceDeduction / entryPrice;
    const long1x = computeBybitInverseLiqPrice({
      side: 1,
      quantityUsd: notionalUsd,
      entryPrice,
      leverage: 1,
      mmr: calc.tierInfo.mmr,
      maintenanceDeductionCoin: mdCoin,
    });
    const short1x = computeBybitInverseLiqPrice({
      side: -1,
      quantityUsd: notionalUsd,
      entryPrice,
      leverage: 1,
      mmr: calc.tierInfo.mmr,
      maintenanceDeductionCoin: mdCoin,
    });
    return {
      long1x,
      longDropPct: (long1x - entryPrice) / entryPrice,
      short1x,
    };
  }, [calc.tierInfo.maintenanceDeduction, calc.tierInfo.mmr, entryPrice, notionalUsd]);

  // Panel B: Wick protection real-math simulation
  const wickResult = useMemo(() => {
    const mag = wickScenario === 'market_wide_crash' ? 0.15 : 0.12;
    return simulateWickProtection({
      entryPrice,
      side,
      leverage: wickLeverage,
      mmr: 0.005,
      wickMagnitudePct: mag,
      spotCoMoveRatio: 0.125,
      numSteps: 40,
      wickPeakStep: 20,
      scenario: wickScenario,
    });
  }, [entryPrice, side, wickLeverage, wickScenario]);

  const wickExtremes = useMemo(() => {
    const worstLast = side === 1 ? wickResult.minLastPrice : wickResult.maxLastPrice;
    const worstMark = side === 1 ? wickResult.minMarkPrice : wickResult.maxMarkPrice;
    return {
      lastMovePct: (worstLast - entryPrice) / entryPrice,
      markMovePct: (worstMark - entryPrice) / entryPrice,
      worstLast,
      worstMark,
    };
  }, [wickResult, side, entryPrice]);

  // Runway visual bar fraction (0%..100% cushion visualization capped at 50% move for readability)
  const absCushionPct = Number.isFinite(calc.distancePct) ? Math.abs(calc.distancePct) * 100 : 100;
  const cushionBarWidth = calc.alreadyLiquidated ? 0 : Math.min(100, (absCushionPct / 50) * 100);
  const cushionTone: 'positive' | 'warning' | 'danger' =
    calc.alreadyLiquidated || absCushionPct < 6
      ? 'danger'
      : absCushionPct < 15
        ? 'warning'
        : 'positive';

  const challenge = useMemo(
    () =>
      evaluateLesson03Challenge({
        contractType,
        marginMode,
        side,
        nominalLeverage,
        walletBalance,
        notionalUsd,
        entryPrice,
        tiers: EDU_RISK_TIERS,
      }),
    [contractType, marginMode, side, nominalLeverage, walletBalance, notionalUsd, entryPrice],
  );

  const resetChallenge = () => applyPreset('normal10x');

  return (
    <div className="sim-card" aria-label="永续合约杠杆、爆仓线与插针防卫模拟器">
      <div className="sim-header">
        <div className="sim-title-group">
          <span className="sim-eyebrow">INTERACTIVE SANDBOX · SIM 03</span>
          <h3 className="sim-title">永续合约杠杆、阶梯保证金与插针防卫沙盘</h3>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => applyPreset('normal10x')}
          >
            常规 10x 逐仓
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => applyPreset('crossTrap')}
          >
            全仓杠杆幻觉
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => applyPreset('inverse1x')}
          >
            1x 币本位反转
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => applyPreset('whaleTier')}
          >
            巨鲸阶梯跳档
          </button>
        </div>
      </div>

      <div className="sim-body">
        <div
          style={{
            padding: '0.55rem 0.85rem',
            borderRadius: 'var(--radius-md)',
            background: 'var(--accent-primary-soft)',
            fontSize: '0.82rem',
            color: 'var(--ink-secondary)',
            lineHeight: 1.55,
          }}
        >
          <strong style={{ color: 'var(--accent-primary)' }}>推荐先这样玩：</strong>
          点右上角「全仓杠杆幻觉」，把「名义杠杆倍数」从 5x 拖到 50x，亲眼确认<strong>精确强平价分毫不差</strong>！再点「1x 币本位反转」切换多空，见证 1x 做多跌 49.75% 爆仓 vs 1x 做空永不爆仓。
        </div>

        {/* Top segmented switches */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'center' }}>
          <div className="pill-group" role="group" aria-label="合约类型">
            <button
              type="button"
              className={`pill-btn ${contractType === 'linear' ? 'active' : ''}`}
              onClick={() => setContractType('linear')}
            >
              USDT 线性永续 (正向)
            </button>
            <button
              type="button"
              className={`pill-btn ${contractType === 'inverse' ? 'active' : ''}`}
              onClick={() => setContractType('inverse')}
            >
              币本位反向永续 (Inverse)
            </button>
          </div>

          <div className="pill-group" role="group" aria-label="保证金模式">
            <button
              type="button"
              className={`pill-btn ${marginMode === 'isolated' ? 'active' : ''}`}
              onClick={() => {
                setMarginMode('isolated');
                setCrossLevTouched(false);
              }}
            >
              逐仓 Isolated
            </button>
            <button
              type="button"
              className={`pill-btn ${marginMode === 'cross' ? 'active' : ''}`}
              onClick={() => setMarginMode('cross')}
            >
              全仓 Cross
            </button>
          </div>

          <div className="pill-group" role="group" aria-label="持仓方向">
            <button
              type="button"
              className={`pill-btn ${side === 1 ? 'active' : ''}`}
              onClick={() => setSide(1)}
            >
              做多 Long
            </button>
            <button
              type="button"
              className={`pill-btn ${side === -1 ? 'active' : ''}`}
              onClick={() => setSide(-1)}
            >
              做空 Short
            </button>
          </div>
        </div>

        {/* 4 Core Sliders */}
        <div className="sim-controls-grid">
          <SliderControl
            id="sim03-leverage"
            label="名义杠杆倍数 (Leverage)"
            value={nominalLeverage}
            min={1}
            max={50}
            step={1}
            formatValue={(v) => `${v}x`}
            helpText={
              marginMode === 'cross'
                ? '全仓下拖动此滑块试试：强平价纹丝不动！'
                : `逐仓初始保证金 = ${fmtUsd(calc.requiredIM)}`
            }
            onChange={handleLeverageChange}
          />
          <SliderControl
            id="sim03-balance"
            label="账户总余额 (Wallet Balance)"
            value={walletBalance}
            min={1_000}
            max={100_000}
            step={1_000}
            formatValue={(v) => fmtUsd(v)}
            helpText={
              marginMode === 'cross'
                ? '全仓模式：全部余额共同兜底，直接决定强平价'
                : '逐仓模式：风险隔离在单仓押金内，不动用其余余额'
            }
            onChange={setWalletBalance}
          />
          <SliderControl
            id="sim03-notional"
            label="开仓名义仓位大小 (Notional)"
            value={notionalUsd}
            min={5_000}
            max={500_000}
            step={5_000}
            formatValue={(v) => `${fmtUsd(v)} (${(v / entryPrice).toFixed(2)} BTC)`}
            helpText="跨越 $50k / $150k / $300k 档位时维持保证金率 (MMR) 自动跳升"
            onChange={setNotionalUsd}
          />
          <SliderControl
            id="sim03-entry"
            label="开仓价格 (BTC Entry Price)"
            value={entryPrice}
            min={50_000}
            max={100_000}
            step={1_000}
            formatValue={(v) => fmtUsd(v)}
            helpText={`合约数量 Q = ${calc.sizeCoin.toFixed(3)} BTC`}
            onChange={setEntryPrice}
          />
        </div>

        {/* Dynamic Cross-Mode Invariance Banner */}
        {marginMode === 'cross' && (
          <div
            className="sim-insight"
            style={{
              background: 'var(--accent-primary-soft)',
              borderColor: 'var(--accent-primary-border)',
              display: 'flex',
              alignItems: 'flex-start',
              gap: '0.6rem',
            }}
          >
            <Lock size={17} color="var(--accent-primary)" style={{ flexShrink: 0, marginTop: 3 }} />
            <div>
              <strong>
                {crossLevTouched
                  ? '发现了吗？全仓强平价分毫未变！'
                  : '全仓强平价不变定理（试着拖动上方杠杆滑块）：'}
              </strong>{' '}
              在全仓模式下，决定强平价的只有<strong>账户总权益（{fmtUsd(walletBalance)}）</strong>与
              <strong>名义仓位（{fmtUsd(notionalUsd)}，实际有效杠杆 {calc.effectiveLeverage.toFixed(2)}x）</strong>
              ，与你界面上调成 <code>{nominalLeverage}x</code> 还是 <code>50x</code> 完全无关
              （调低杠杆仅改变「已冻结初始保证金」数字，不能往大锅里凭空变出新钱）！
              {calc.insufficientBalanceForIM && (
                <span style={{ color: 'var(--accent-warning)', display: 'block', marginTop: '0.25rem' }}>
                  提示：新开仓若设 {nominalLeverage}x 需初始保证金 {fmtUsd(calc.requiredIM)} &gt; 当前余额{' '}
                  {fmtUsd(walletBalance)}，但若仓位已开启再调杠杆，强平价依然完全由总权益决定。
                </span>
              )}
            </div>
          </div>
        )}

        {/* Dynamic Inverse 1x Asymmetry Banner */}
        {contractType === 'inverse' &&
          ((marginMode === 'isolated' && nominalLeverage === 1) ||
            (marginMode === 'cross' && calc.effectiveLeverage <= 1.05)) && (
            <div
              className="sim-insight"
              style={{
                background: side === 1 ? 'var(--accent-danger-soft)' : 'var(--accent-positive-soft)',
                borderColor:
                  side === 1 ? 'var(--accent-danger-border)' : 'var(--accent-positive-border)',
                display: 'flex',
                alignItems: 'flex-start',
                gap: '0.6rem',
              }}
            >
              <Zap
                size={17}
                color={side === 1 ? 'var(--accent-danger)' : 'var(--accent-positive)'}
                style={{ flexShrink: 0, marginTop: 3 }}
              />
              <div>
                <strong>币本位反向 1x 多空极端非对称：</strong>
                {side === 1 ? (
                  <>
                    哪怕你只开了 <strong>1 倍做多</strong>，只要 BTC 跌到{' '}
                    <strong>{fmtUsd(inverse1xCompare.long1x, 2)}</strong>（仅跌{' '}
                    <strong>{fmtSignedPct(inverse1xCompare.longDropPct, 2)}</strong>），就会彻底爆仓归零！
                    因为币价腰斩时合约亏光 100% 币本位的同时，你质押的 BTC 保证金自身也贬值了一半。
                    点击上方切到「做空 Short」看看惊人反转！
                  </>
                ) : (
                  <>
                    <strong>1 倍币本位做空永不爆仓（强平价 = ∞）！</strong>
                    因为币价每涨一点，合约亏损的币数量永远赶不上你质押的 BTC 本身升值的速度——这就是机构用 1x
                    币本位空单构造「合成美元稳定币（零爆仓套保）」的底层数学。切回「做多 Long」对比一下！
                  </>
                )}
              </div>
            </div>
          )}

        {/* Risk Limit / Insufficient Margin warning */}
        {(calc.exceedsTierLeverage || (marginMode === 'isolated' && calc.insufficientBalanceForIM)) && (
          <div
            className="sim-insight"
            style={{
              background: 'var(--accent-warning-soft)',
              borderColor: 'var(--accent-warning-border)',
            }}
          >
            <strong>风控限额提醒：</strong>
            {calc.exceedsTierLeverage && (
              <span>
                当前名义仓位 {fmtUsd(notionalUsd)} 位于第 {calc.tierInfo.tierIndex + 1} 档，最高仅允许{' '}
                <strong>{calc.tierInfo.maxLeverage}x</strong> 初始杠杆（当前滑块为 {nominalLeverage}x，实盘下单会被
                交易所风险限额 (Risk Limit) 拒绝或强迫降杠杆）。{' '}
              </span>
            )}
            {marginMode === 'isolated' && calc.insufficientBalanceForIM && (
              <span>
                当前逐仓所需初始保证金 {fmtUsd(calc.requiredIM)} 高于账户余额 {fmtUsd(walletBalance)}
                （下方按该仓位结构展示理论强平价）。
              </span>
            )}
          </div>
        )}

        {/* 4 Key MetricCards */}
        <div className="sim-metrics-grid">
          <MetricCard
            label="触发爆仓的标记价 (精确强平价)"
            value={
              calc.alreadyLiquidated
                ? '立即强平！'
                : calc.neverLiquidates
                  ? side === -1
                    ? '∞ (永不爆仓)'
                    : '$0 (不爆仓)'
                  : fmtUsd(calc.liqPrice, 2)
            }
            hint={
              contractType === 'linear' && !calc.neverLiquidates && !calc.alreadyLiquidated
                ? marginMode === 'cross'
                  ? `Bybit 全仓含 0.055% 平仓费缓冲约 ${fmtUsd(calc.bybitFeeAdjustedLiq, 2)}`
                  : `Bybit 逐仓另行预冻破产平仓费 ${fmtUsd(calc.estimatedCloseFeeUsd, 2)}（强平价同为 ${fmtUsd(calc.bybitFeeAdjustedLiq, 2)}）`
                : contractType === 'inverse'
                  ? '按 Bybit 币本位反向精确公式计算'
                  : '权益覆盖全部名义风险'
            }
            tone={
              calc.alreadyLiquidated
                ? 'danger'
                : calc.neverLiquidates
                  ? 'positive'
                  : cushionTone
            }
          />
          <MetricCard
            label="距强平安全垫"
            value={
              calc.alreadyLiquidated
                ? '0.00%'
                : calc.neverLiquidates
                  ? side === -1
                    ? '+∞'
                    : '-100%'
                  : fmtSignedPct(calc.distancePct, 2)
            }
            hint={
              !calc.alreadyLiquidated && !calc.neverLiquidates
                ? `直觉 1/L 为 ±${(100 / Math.max(calc.effectiveLeverage, 1e-6)).toFixed(2)}%，因 MMR 与平仓费提前触线`
                : '无强制平仓触发点'
            }
            tone={calc.neverLiquidates ? 'positive' : cushionTone}
          />
          <MetricCard
            label="维持保证金档位与速算扣除 (MD)"
            value={`第 ${calc.tierInfo.tierIndex + 1} 档 · ${(calc.tierInfo.mmr * 100).toFixed(2)}%`}
            hint={`速算扣除数 MD = ${fmtUsd(calc.tierInfo.maintenanceDeduction)} · 实需维持押金 = ${fmtUsd(calc.tierInfo.maintenanceMargin)}`}
            tone={calc.tierInfo.tierIndex >= 2 ? 'warning' : 'neutral'}
          />
          <MetricCard
            label="实际有效杠杆 & 冻结平仓费"
            value={
              Number.isFinite(calc.effectiveLeverage)
                ? `${calc.effectiveLeverage.toFixed(2)}x`
                : '∞'
            }
            hint={`预估破产平仓费 ${fmtUsd(calc.estimatedCloseFeeUsd, 2)}（空单破产价更高，冻结费更贵）`}
            tone={calc.effectiveLeverage >= 15 ? 'danger' : calc.effectiveLeverage >= 6 ? 'warning' : 'neutral'}
          />
        </div>

        {/* Visual Safety Runway + Tier Schedule Strip */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))',
            gap: '0.85rem',
          }}
        >
          {/* Runway bar */}
          <div
            style={{
              background: 'var(--bg-page)',
              border: '1px solid var(--border-subtle)',
              borderRadius: 'var(--radius-md)',
              padding: '0.85rem 1rem',
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: '0.78rem',
                color: 'var(--ink-muted)',
                marginBottom: '0.45rem',
              }}
            >
              <span>距离强平缓冲带（以 50% 波动为满格刻度）</span>
              <span className="mono" style={{ fontWeight: 600, color: 'var(--ink-primary)' }}>
                {calc.neverLiquidates
                  ? '无限安全'
                  : calc.alreadyLiquidated
                    ? '已击穿'
                    : `${absCushionPct.toFixed(2)}% 空间`}
              </span>
            </div>
            <div
              style={{
                height: '12px',
                borderRadius: '999px',
                background: 'var(--bg-muted)',
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  width: `${calc.neverLiquidates ? 100 : cushionBarWidth}%`,
                  height: '100%',
                  borderRadius: '999px',
                  transition: 'width 0.2s ease',
                  background:
                    cushionTone === 'danger'
                      ? 'var(--accent-danger)'
                      : cushionTone === 'warning'
                        ? 'var(--accent-warning)'
                        : 'var(--accent-positive)',
                }}
              />
            </div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: '0.73rem',
                color: 'var(--ink-muted)',
                marginTop: '0.4rem',
              }}
            >
              <span>开仓 {fmtUsd(entryPrice)}</span>
              <span>
                强平{' '}
                {calc.alreadyLiquidated
                  ? '已触线'
                  : calc.neverLiquidates
                    ? side === -1
                      ? '∞'
                      : '$0'
                    : fmtUsd(calc.liqPrice, 0)}
              </span>
            </div>
          </div>

          {/* Tiered MMR Bracket Ladder */}
          <div
            style={{
              background: 'var(--bg-page)',
              border: '1px solid var(--border-subtle)',
              borderRadius: 'var(--radius-md)',
              padding: '0.85rem 1rem',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.4rem',
                fontSize: '0.78rem',
                fontWeight: 600,
                color: 'var(--ink-primary)',
                marginBottom: '0.45rem',
              }}
            >
              <Layers size={14} color="var(--accent-primary)" />
              <span>阶梯维持保证金表（押金 = 仓位 × 维持率 − 速算扣除数 MD，类似个税累进）</span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 105px), 1fr))', gap: '0.35rem' }}>
              {EDU_RISK_TIERS.map((t) => {
                const isActive = t.tierIndex === calc.tierInfo.tierIndex;
                return (
                  <div
                    key={t.tierIndex}
                    style={{
                      padding: '0.35rem 0.45rem',
                      borderRadius: '7px',
                      border: `1px solid ${isActive ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
                      background: isActive ? 'var(--accent-primary-soft)' : 'var(--bg-surface)',
                      fontSize: '0.7rem',
                      lineHeight: 1.35,
                    }}
                  >
                    <div
                      className="mono"
                      style={{
                        fontWeight: 700,
                        color: isActive ? 'var(--accent-primary)' : 'var(--ink-primary)',
                      }}
                    >
                      第 {t.tierIndex + 1} 档 · {(t.mmr * 100).toFixed(1)}%
                    </div>
                    <div className="mono" style={{ color: 'var(--ink-muted)' }}>
                      {t.upperBound === Infinity
                        ? `>${t.lowerBound / 1000}k`
                        : `${t.lowerBound / 1000}–${t.upperBound / 1000}k`}
                    </div>
                    <div className="mono" style={{ color: 'var(--ink-faint)' }}>
                      速算扣 ${t.maintenanceDeduction.toLocaleString()}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* ===== Panel B: Mark Price vs Last Price Wick Protection Simulator ===== */}
        <div
          style={{
            borderTop: '1px dashed var(--border-strong)',
            paddingTop: '1.15rem',
            marginTop: '0.25rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.9rem',
          }}
        >
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '0.6rem',
            }}
          >
            <div>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.45rem',
                  fontWeight: 700,
                  fontSize: '0.98rem',
                  color: 'var(--ink-primary)',
                }}
              >
                <Activity size={16} color="var(--accent-primary)" />
                <span>插针防卫模拟：标记价格 Mark Price vs 本所成交价 Last Price</span>
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--ink-muted)' }}>
                原理：<code>标记价 = 中位数(现货锚定价1, 现货锚定价2, 本所成交价)</code>，当前方向：
                {side === 1 ? '做多（向下插针）' : '做空（向上拉爆）'} · 开仓价 {fmtUsd(entryPrice)}
              </div>
            </div>

            <span
              className={`badge ${
                wickResult.liquidatedOnMark
                  ? 'badge-warn'
                  : wickResult.protectedByMarkPrice
                    ? 'badge-verified'
                    : 'badge-info'
              }`}
              style={
                wickResult.liquidatedOnMark
                  ? {
                      background: 'var(--accent-danger-soft)',
                      color: 'var(--accent-danger)',
                      borderColor: 'var(--accent-danger-border)',
                    }
                  : undefined
              }
            >
              {wickResult.liquidatedOnMark ? (
                <>
                  <ShieldAlert size={13} />
                  <span>Mark Price 击穿强平线：已被强平！</span>
                </>
              ) : wickResult.protectedByMarkPrice ? (
                <>
                  <ShieldCheck size={13} />
                  <span>LTP 击穿但 Mark Price 成功防住插针！</span>
                </>
              ) : (
                <>
                  <ShieldCheck size={13} />
                  <span>杠杆较低，安全度过波动</span>
                </>
              )}
            </span>
          </div>

          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '0.85rem',
            }}
          >
            <div className="pill-group" role="group" aria-label="插针情景切换">
              <button
                type="button"
                className={`pill-btn ${wickScenario === 'single_exchange_wick' ? 'active' : ''}`}
                onClick={() => setWickScenario('single_exchange_wick')}
              >
                单所瞬间插针 {side === 1 ? '-12%' : '+12%'}（现货平稳）
              </button>
              <button
                type="button"
                className={`pill-btn ${wickScenario === 'market_wide_crash' ? 'active' : ''}`}
                onClick={() => setWickScenario('market_wide_crash')}
              >
                全市场真暴跌 {side === 1 ? '-15%' : '+15%'}
              </button>
              <button
                type="button"
                className={`pill-btn ${wickScenario === 'oracle_fallback_degradation' ? 'active' : ''}`}
                onClick={() => setWickScenario('oracle_fallback_degradation')}
              >
                外部现货断连：护盾退化为本所成交价 (Bybit 降级)
              </button>
            </div>

            <div style={{ minWidth: '210px', flex: '1 1 210px', maxWidth: '280px' }}>
              <SliderControl
                id="sim03-wick-lev"
                label="插针演练杠杆"
                value={wickLeverage}
                min={5}
                max={25}
                step={1}
                formatValue={(v) => `${v}x（强平 ${fmtUsd(wickResult.liqPrice, 0)}）`}
                onChange={setWickLeverage}
              />
            </div>
          </div>

          <div className="chart-frame">
            <LineChartSvg
              ariaLabel="标记价格与最新成交价抗插针曲线图"
              height={265}
              series={[
                {
                  id: 'last',
                  label: '本所成交价 Last Price (LTP)',
                  color: 'var(--accent-danger)',
                  values: wickResult.series.map((d) => d.lastPrice),
                  strokeWidth: 1.9,
                  dashed: true,
                },
                {
                  id: 'spot',
                  label: '多所现货指数 Spot Index',
                  color: 'var(--accent-positive)',
                  values: wickResult.series.map((d) => d.spotIndex),
                  strokeWidth: 1.7,
                  opacity: 0.85,
                  dashed: true,
                },
                {
                  id: 'mark',
                  label: '标记价格 Mark Price',
                  color: 'var(--accent-primary)',
                  values: wickResult.series.map((d) => d.markPrice),
                  strokeWidth: 2.7,
                },
              ]}
              horizontalGuides={[
                {
                  y: entryPrice,
                  label: `开仓价 ${fmtUsd(entryPrice, 0)}`,
                  color: 'var(--chart-label)',
                  dashed: true,
                },
                {
                  y: wickResult.liqPrice,
                  label: `强平线 ${fmtUsd(wickResult.liqPrice, 0)}`,
                  color: 'var(--accent-danger)',
                  dashed: true,
                },
              ]}
              shadedRegion={{
                startIndex: 18,
                endIndex: 22,
                color: 'var(--accent-danger-soft)',
                label: '瞬间插针 / 暴跌窗口',
              }}
              xLabels={(idx) => `${idx}m`}
              yFormat={(v) => `$${(v / 1000).toFixed(1)}k`}
            />
            <div className="chart-legend">
              <span className="legend-item">
                <span className="legend-swatch" style={{ background: 'var(--accent-primary)', height: 4 }} />
                标记价格 Mark Price（真实强平触发线）
              </span>
              <span className="legend-item">
                <span className="legend-swatch" style={{ background: 'var(--accent-danger)' }} />
                本所最新成交价 LTP（K 线默认显示）
              </span>
              <span className="legend-item">
                <span className="legend-swatch" style={{ background: 'var(--accent-positive)' }} />
                多所现货加权指数 Spot Index
              </span>
            </div>
          </div>

          <div className="sim-metrics-grid">
            <MetricCard
              label="本所成交价 (LTP) 最大偏离"
              value={fmtSignedPct(wickExtremes.lastMovePct, 2)}
              hint={
                wickResult.wouldLiquidateOnLast
                  ? `第 ${wickResult.firstLastBreachStep} 分钟击穿强平线`
                  : '未触及强平线'
              }
              tone={wickResult.wouldLiquidateOnLast ? 'danger' : 'neutral'}
            />
            <MetricCard
              label="标记价格 (Mark) 最大偏离"
              value={fmtSignedPct(wickExtremes.markMovePct, 2)}
              hint={
                wickResult.liquidatedOnMark
                  ? `第 ${wickResult.firstMarkBreachStep} 分钟真实触发强平`
                  : '中位数过滤成功，仓位存活'
              }
              tone={wickResult.liquidatedOnMark ? 'danger' : 'positive'}
            />
            <MetricCard
              label="当前情景机制裁决"
              value={
                wickScenario === 'single_exchange_wick'
                  ? '单所假针已过滤'
                  : wickScenario === 'market_wide_crash'
                    ? '全网真跌不可免'
                    : '源故障退化失效'
              }
              hint={
                wickScenario === 'single_exchange_wick'
                  ? '两项锚定现货的价格把本所异常插针踢出中位数'
                  : wickScenario === 'market_wide_crash'
                    ? '全部现货交易所同步大跌，三价齐跌照样爆仓'
                    : '现货异常/2.5 分钟价差均值缺失时 Bybit Mark 退化为 LTP [Doc11]'
              }
              tone={wickScenario === 'single_exchange_wick' ? 'positive' : 'danger'}
            />
          </div>
        </div>

        <ChallengeCard
          courseSlug="quant-intuition"
          lessonId={challenge.lessonId}
          challengeId={challenge.challengeId}
          title="闯关任务：在 -20% 暴跌插针前留出真实保命安全垫"
          goal="把有效杠杆降至 ≤ 4.0x，使距强平安全垫 ≥ 22%（能扛住 -20% 暴跌插针）且不触犯当前档位风险限额。"
          isSolved={challenge.isSolved}
          checklist={challenge.checklist}
          progressLabel={challenge.progressLabel}
          hint={
            marginMode === 'cross'
              ? '注意你在「全仓 Cross」模式！全仓下只调“名义杠杆滑块”不会改变强平价——试着调小「开仓名义仓位」、增加「账户余额」，或切回逐仓再降杠杆到 4x 以下。'
              : '默认 10x 逐仓的安全垫只有约 9.5%，连 -10% 插针都扛不住！试着把「名义杠杆倍数」降到 3x–4x（或者探索 1x 币本位做空）。'
          }
          insightSummary="恭喜通关！你彻底掌握了永续合约保命法则：10x 杠杆看似 10% 才爆，扣除维持保证金与平仓费后实际安全垫仅 ~9.5%；在逐仓下需将杠杆压到 ≤ 4x 才能抵御 -20% 闪崩，而在全仓模式下唯独减少名义仓位或追加真实余额才有效。"
          onResetChallenge={resetChallenge}
        />
      </div>
    </div>
  );
}
