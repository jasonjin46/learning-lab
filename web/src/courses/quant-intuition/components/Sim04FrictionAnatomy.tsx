import { useMemo, useState } from 'react';
import { Flame, Scale, ShieldAlert, TrendingDown } from 'lucide-react';
import { SliderControl } from '../../../shell/ui/SliderControl';
import { MetricCard } from '../../../shell/ui/MetricCard';
import { BarChartSvg, LineChartSvg } from '../../../shell/ui/SvgChart';
import { ChallengeCard } from '../../../shell/ui/ChallengeCard';
import { evaluateLesson04Challenge } from '../math/challenges';
import {
  computeClampedFundingRate,
  computeNoArbitrageCostBand,
  simulateFrictionAnatomy,
} from '../math/friction';

function fmtSignedPct(valPct: number, digits = 1): string {
  return `${valPct >= 0 ? '+' : ''}${valPct.toFixed(digits)}%`;
}

export function Sim04FrictionAnatomy() {
  // 3 Prominent Cost Switches
  const [enableFees, setEnableFees] = useState<boolean>(true);
  const [enableSlippage, setEnableSlippage] = useState<boolean>(true);
  const [enableFunding, setEnableFunding] = useState<boolean>(true);

  // Strategy & microstructure parameters
  const [roundTripsPerDay, setRoundTripsPerDay] = useState<number>(2.0);
  const [feeRatePct, setFeeRatePct] = useState<number>(0.045); // 0.01% - 0.06% per side
  const [slippageBps, setSlippageBps] = useState<number>(3.0); // 1 - 15 bps base half-spread + impact
  const [premiumPct8h, setPremiumPct8h] = useState<number>(0.02); // -0.08% to +0.12% per 8h
  const [isBnbZeroInterest, setIsBnbZeroInterest] = useState<boolean>(false);
  const [fundingSide, setFundingSide] = useState<1 | -1>(1); // +1 Long pays positive funding, -1 Short receives

  const interestRate8h = isBnbZeroInterest ? 0 : 0.0001; // 0.01%/8h vs BNBUSDT 0%

  // 1) Main 365-day (full 24/7 crypto year) Cost-Anatomy Simulation powered by friction.ts
  const sim = useMemo(() => {
    const feeBps = feeRatePct * 100; // 0.045% -> 4.5 bps
    const halfSpreadBps = slippageBps * 0.6;
    const baseImpactBps = slippageBps * 0.4;
    const avgPremiumBps8h = premiumPct8h * 100; // 0.02% -> 2.0 bps

    return simulateFrictionAnatomy({
      grossAnnualReturn: 0.5, // ~2.8 Gross Sharpe "Holy Grail" over 365 calendar days (24/7 crypto perp)
      grossAnnualVol: 0.18,
      numDays: 365,
      roundTripsPerDay,
      avgExposure: 1.0,
      enableFees,
      feeMode: 'taker',
      takerFeeBps: feeBps,
      makerFeeBps: feeBps,
      enableSlippage,
      halfSpreadBps,
      baseImpactBps,
      highVolImpactMultiplier: 3.0, // [Doc07-PerpFund, Table 12] 0.094 vs 0.031 bp
      enableFunding,
      fundingSide,
      avgPremiumBps8h,
      premiumVolBps8h: 4.0,
      useClampFunding: true,
      fundingInterestRate8h: interestRate8h,
      seed: 404,
    });
  }, [
    enableFees,
    enableSlippage,
    enableFunding,
    roundTripsPerDay,
    feeRatePct,
    slippageBps,
    premiumPct8h,
    fundingSide,
    interestRate8h,
  ]);

  // 2) Live Clamped Funding Rate readout at the user's current premium P
  const liveFunding = useMemo(() => {
    return computeClampedFundingRate({
      premiumIndex: premiumPct8h / 100,
      interestRate8h,
      clampBand8h: 0.0005, // +/- 0.05% deadband [Doc07-PerpFund, p.65]
      venue: 'binance',
      positionNotional: 100_000,
      positionSide: fundingSide,
    });
  }, [premiumPct8h, interestRate8h, fundingSide]);

  // 3) Clamp piecewise curve across P in [-0.10%, +0.14%] (49 points, step 0.005%)
  const clampCurve = useMemo(() => {
    const pGridPct: number[] = [];
    const clampedRatesPct: number[] = [];
    const linearRatesPct: number[] = [];
    for (let i = 0; i <= 48; i++) {
      const pPct = -0.1 + i * 0.005;
      pGridPct.push(pPct);
      const res = computeClampedFundingRate({
        premiumIndex: pPct / 100,
        interestRate8h,
        clampBand8h: 0.0005,
        venue: 'binance',
      });
      clampedRatesPct.push(res.rate8h * 100);
      linearRatesPct.push(pPct);
    }
    // Index of current premiumPct8h on this grid
    const currentIdx = Math.max(0, Math.min(48, Math.round((premiumPct8h - -0.1) / 0.005)));
    const deadbandStartPct = (interestRate8h - 0.0005) * 100; // -0.04% or -0.05%
    const deadbandEndPct = (interestRate8h + 0.0005) * 100; // +0.06% or +0.05%
    const deadbandStartIdx = Math.max(0, Math.round((deadbandStartPct - -0.1) / 0.005));
    const deadbandEndIdx = Math.min(48, Math.round((deadbandEndPct - -0.1) / 0.005));

    return {
      pGridPct,
      clampedRatesPct,
      linearRatesPct,
      currentIdx,
      deadbandStartPct,
      deadbandEndPct,
      deadbandStartIdx,
      deadbandEndIdx,
    };
  }, [interestRate8h, premiumPct8h]);

  // 4) He et al. No-Arbitrage Annualized Cost Band kappa * c for current round-trip fee
  const noArbBand = useMemo(() => {
    const rtFeeDecimal = (feeRatePct / 100) * 2; // round-trip explicit fee on 1 leg
    return computeNoArbitrageCostBand(rtFeeDecimal);
  }, [feeRatePct]);

  const totalAnnualFrictionPct =
    (sim.costs.annualizedFeeDrag +
      sim.costs.annualizedSlippageDrag +
      sim.costs.annualizedFundingDrag) *
    100;

  const activeSwitchCount =
    (enableFees ? 1 : 0) + (enableSlippage ? 1 : 0) + (enableFunding ? 1 : 0);

  const netEquityColor = sim.netTotalReturn >= 0 ? 'var(--accent-primary)' : 'var(--accent-danger)';

  const waterfallItems = [
    {
      label: '回测毛利润',
      value: sim.grossTotalReturn * 100,
      color: 'var(--accent-positive)',
      subLabel: `SR ${sim.grossSharpe.toFixed(2)}`,
    },
    {
      label: '手续费消耗',
      value: -sim.costs.feeDrag * 100,
      color: 'var(--accent-warning)',
      subLabel: enableFees ? `${feeRatePct.toFixed(3)}%/边` : '已关闭',
    },
    {
      label: '滑点+3x冲击',
      value: -sim.costs.slippageDrag * 100,
      color: 'var(--accent-danger)',
      subLabel: enableSlippage ? `${sim.highVolDaysCount}天3x冲击` : '已关闭',
    },
    {
      label: '资金费净额',
      value: -sim.costs.fundingDrag * 100,
      color: sim.costs.fundingDrag > 0 ? 'var(--accent-purple)' : 'var(--accent-positive)',
      subLabel: enableFunding ? (fundingSide === 1 ? '做多支付' : '做空收取') : '已关闭',
    },
    {
      label: '实盘净收益',
      value: sim.netTotalReturn * 100,
      color: netEquityColor,
      subLabel: `SR ${sim.netSharpe.toFixed(2)}`,
    },
  ];

  const sharpeTone: 'positive' | 'warning' | 'danger' =
    sim.netSharpe >= 1.2 ? 'positive' : sim.netSharpe >= 0.2 ? 'warning' : 'danger';

  const breakevenExceeded =
    Number.isFinite(sim.breakevenRoundTripsPerDay) &&
    roundTripsPerDay > sim.breakevenRoundTripsPerDay;

  const challenge = useMemo(
    () =>
      evaluateLesson04Challenge({
        enableFees,
        enableSlippage,
        enableFunding,
        roundTripsPerDay,
        feeRatePct,
        slippageBps,
        premiumPct8h,
        fundingSide,
        isBnbZeroInterest,
        sim,
      }),
    [
      enableFees,
      enableSlippage,
      enableFunding,
      roundTripsPerDay,
      feeRatePct,
      slippageBps,
      premiumPct8h,
      fundingSide,
      isBnbZeroInterest,
      sim,
    ],
  );

  const resetChallenge = () => {
    setEnableFees(true);
    setEnableSlippage(true);
    setEnableFunding(true);
    setRoundTripsPerDay(2.0);
    setFeeRatePct(0.045);
    setSlippageBps(3.0);
    setPremiumPct8h(0.02);
    setFundingSide(1);
    setIsBnbZeroInterest(false);
  };

  return (
    <div className="sim-card" aria-label="策略成本解剖与资金费率 Clamp 模拟器">
      <div className="sim-header">
        <div className="sim-title-group">
          <span className="sim-eyebrow">INTERACTIVE SANDBOX · SIM 04</span>
          <h3 className="sim-title">「圣杯回测」实盘解剖台 &amp; Clamp 资金费率实验室</h3>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => {
              setEnableFees(false);
              setEnableSlippage(false);
              setEnableFunding(false);
            }}
          >
            全部关闭（理想回测）
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => {
              setEnableFees(true);
              setEnableSlippage(true);
              setEnableFunding(true);
              setRoundTripsPerDay(2.0);
              setFeeRatePct(0.055);
              setSlippageBps(3.5);
              setFundingSide(1);
              setIsBnbZeroInterest(false);
            }}
          >
            全部开启（高频 Taker 惨案）
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => {
              setEnableFees(true);
              setEnableSlippage(true);
              setEnableFunding(true);
              setRoundTripsPerDay(0.4);
              setFeeRatePct(0.02);
              setSlippageBps(1.5);
              setFundingSide(1);
              setIsBnbZeroInterest(false);
            }}
          >
            低频 Maker 救活方案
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
          先点右上角「全部关闭（理想回测）」欣赏夏普 2.8 的圣杯曲线，再依次点亮 ① 手续费、② 3 倍滑点、③ 资金费率，亲眼看“印钞机”如何变成“交易所捐款机”！
        </div>

        {/* 3 Prominent Cost Toggle Chips */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
          <div style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--ink-primary)' }}>
            点击开关，逐层叠加真实世界的三把隐形镰刀（当前已开启 {activeSwitchCount}/3）：
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.55rem' }}>
            <button
              type="button"
              className={`toggle-chip ${enableFees ? 'danger-on' : ''}`}
              aria-pressed={enableFees}
              onClick={() => setEnableFees((v) => !v)}
            >
              <span>{enableFees ? '●' : '○'}</span>
              <span>① 手续费 (Maker/Taker)</span>
            </button>

            <button
              type="button"
              className={`toggle-chip ${enableSlippage ? 'danger-on' : ''}`}
              aria-pressed={enableSlippage}
              onClick={() => setEnableSlippage((v) => !v)}
            >
              <span>{enableSlippage ? '●' : '○'}</span>
              <span>② 买卖价差 + 极端行情 3 倍滑点冲击</span>
            </button>

            <button
              type="button"
              className={`toggle-chip ${enableFunding ? (fundingSide === 1 ? 'danger-on' : 'positive-on') : ''}`}
              aria-pressed={enableFunding}
              onClick={() => setEnableFunding((v) => !v)}
            >
              <span>{enableFunding ? '●' : '○'}</span>
              <span>③ 永续资金费率 (含 Clamp 基线)</span>
            </button>
          </div>
        </div>

        {/* Fee shortcuts + Funding direction + BNBUSDT I=0 toggle */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.65rem', alignItems: 'center' }}>
          <div className="pill-group" role="group" aria-label="费率档位快捷切换">
            <button
              type="button"
              className={`pill-btn ${Math.abs(feeRatePct - 0.015) < 0.001 ? 'active' : ''}`}
              onClick={() => setFeeRatePct(0.015)}
            >
              Hyperliquid 挂单 0.015%
            </button>
            <button
              type="button"
              className={`pill-btn ${Math.abs(feeRatePct - 0.02) < 0.001 ? 'active' : ''}`}
              onClick={() => setFeeRatePct(0.02)}
            >
              Bybit 挂单 0.02%
            </button>
            <button
              type="button"
              className={`pill-btn ${Math.abs(feeRatePct - 0.045) < 0.001 ? 'active' : ''}`}
              onClick={() => setFeeRatePct(0.045)}
            >
              Hyperliquid 吃单 0.045%
            </button>
            <button
              type="button"
              className={`pill-btn ${Math.abs(feeRatePct - 0.055) < 0.001 ? 'active' : ''}`}
              onClick={() => setFeeRatePct(0.055)}
            >
              Bybit 吃单 0.055%
            </button>
          </div>

          <div className="pill-group" role="group" aria-label="持仓资金费方向">
            <button
              type="button"
              className={`pill-btn ${fundingSide === 1 ? 'active' : ''}`}
              onClick={() => setFundingSide(1)}
            >
              做多（付正费率）
            </button>
            <button
              type="button"
              className={`pill-btn ${fundingSide === -1 ? 'active' : ''}`}
              onClick={() => setFundingSide(-1)}
            >
              做空（收正费率）
            </button>
          </div>

          <button
            type="button"
            className={`toggle-chip ${isBnbZeroInterest ? 'on' : ''}`}
            aria-pressed={isBnbZeroInterest}
            onClick={() => setIsBnbZeroInterest((v) => !v)}
          >
            <span>{isBnbZeroInterest ? '✓' : '+'}</span>
            <span>模拟 BNBUSDT (I=0 无保底利率)</span>
          </button>
        </div>

        {/* 4 Sliders */}
        <div className="sim-controls-grid">
          <SliderControl
            id="sim04-turnover"
            label="日均换手 / 开平次数"
            value={roundTripsPerDay}
            min={0.2}
            max={12}
            step={0.2}
            formatValue={(v) => `${v.toFixed(1)} 次/天`}
            helpText={`年化往返 ${(roundTripsPerDay * 365).toFixed(0)} 次；越高频，微薄成本越致命`}
            onChange={setRoundTripsPerDay}
          />
          <SliderControl
            id="sim04-fee"
            label="单边手续费率（挂单 Maker / 吃单 Taker）"
            value={feeRatePct}
            min={0.01}
            max={0.06}
            step={0.005}
            formatValue={(v) => `${v.toFixed(3)}% (${(v * 100).toFixed(1)} bps)`}
            helpText={`仅单腿往返 ${(feeRatePct * 2).toFixed(3)}%，折合每 8h 套利门槛带 ±${(noArbBand.approxAnnualBand * 100).toFixed(0)}%/年（双腿套利更宽）`}
            onChange={setFeeRatePct}
          />
          <SliderControl
            id="sim04-slippage"
            label="单边买卖价差 + 滑点冲击（1 bp = 0.01%）"
            value={slippageBps}
            min={1}
            max={15}
            step={0.5}
            formatValue={(v) => `${v.toFixed(1)} bps/边`}
            helpText={`60% 价差 + 40% 冲击；${sim.highVolDaysCount} 个极端波动日冲击自动跃升 3 倍 [Doc07]`}
            onChange={setSlippageBps}
          />
          <SliderControl
            id="sim04-premium"
            label="永续比现货贵多少（8h 溢价 P）"
            value={premiumPct8h}
            min={-0.08}
            max={0.12}
            step={0.005}
            formatValue={(v) => `${v >= 0 ? '+' : ''}${v.toFixed(3)}% / 8h`}
            helpText={
              liveFunding.inDeadband
                ? `落入 [${clampCurve.deadbandStartPct.toFixed(2)}%, +${clampCurve.deadbandEndPct.toFixed(2)}%] Clamp 死区，费率锁死！`
                : '已突破 Clamp 死区，费率随溢价 1:1 线性放大'
            }
            onChange={setPremiumPct8h}
          />
        </div>

        {/* 4 Live MetricCards */}
        <div className="sim-metrics-grid">
          <MetricCard
            label="毛夏普 → 实盘净夏普"
            value={`${sim.grossSharpe.toFixed(2)} → ${sim.netSharpe.toFixed(2)}`}
            hint={`365 天复利收益：${fmtSignedPct(sim.grossTotalReturn * 100)} → ${fmtSignedPct(sim.netTotalReturn * 100)}`}
            tone={sharpeTone}
          />
          <MetricCard
            label="年化总摩擦成本"
            value={fmtSignedPct(totalAnnualFrictionPct, 1)}
            hint={`费 ${(sim.costs.annualizedFeeDrag * 100).toFixed(1)}% · 滑点 ${(sim.costs.annualizedSlippageDrag * 100).toFixed(1)}% · 资费 ${fmtSignedPct(sim.costs.annualizedFundingDrag * 100, 1)}`}
            tone={
              totalAnnualFrictionPct > 35
                ? 'danger'
                : totalAnnualFrictionPct > 12
                  ? 'warning'
                  : 'positive'
            }
          />
          <MetricCard
            label="当前 8h 资金费率 & 年化"
            value={`${liveFunding.rate8h >= 0 ? '+' : ''}${(liveFunding.rate8h * 100).toFixed(3)}%`}
            hint={`年化 ${fmtSignedPct(liveFunding.annualizedRate * 100, 2)} · ${
              liveFunding.inDeadband
                ? isBnbZeroInterest
                  ? 'BNB 死区锁死 0%'
                  : '死区锁死 +0.01%'
                : '已突破死区'
            }`}
            tone={
              isBnbZeroInterest
                ? 'warning'
                : liveFunding.inDeadband
                  ? 'neutral'
                  : 'danger'
            }
          />
          <MetricCard
            label="保本最大日换手次数"
            value={
              !Number.isFinite(sim.breakevenRoundTripsPerDay)
                ? '无上限'
                : `${sim.breakevenRoundTripsPerDay.toFixed(2)} 次/天`
            }
            hint={
              breakevenExceeded
                ? `当前 ${roundTripsPerDay.toFixed(1)} 次/天已超保本线！`
                : `当前 ${roundTripsPerDay.toFixed(1)} 次/天处于盈利区间`
            }
            tone={breakevenExceeded ? 'danger' : 'positive'}
          />
        </div>

        {/* Chart 1: 365-day Gross vs Net Equity Curve */}
        <div className="chart-frame">
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '0.35rem',
              fontSize: '0.82rem',
              fontWeight: 600,
              color: 'var(--ink-primary)',
            }}
          >
            <span>365 天（24/7 全年）净值曲线：零成本「圣杯回测」vs 实盘净值</span>
            <span className="mono" style={{ fontSize: '0.76rem', color: 'var(--ink-muted)' }}>
              最大回撤：{(sim.grossMaxDrawdown * 100).toFixed(1)}% → {(sim.netMaxDrawdown * 100).toFixed(1)}%
            </span>
          </div>
          <LineChartSvg
            ariaLabel="零成本回测与实盘净值曲线对比"
            height={260}
            series={[
              {
                id: 'gross',
                label: '零成本回测「圣杯曲线」',
                color: 'var(--accent-positive)',
                values: sim.grossEquity,
                strokeWidth: 2.1,
                dashed: true,
              },
              {
                id: 'net',
                label: '扣除真实摩擦后的实盘净值',
                color: netEquityColor,
                values: sim.netEquity,
                strokeWidth: 2.7,
              },
            ]}
            horizontalGuides={[
              {
                y: 1,
                label: '初始本金 1.00x',
                color: 'var(--chart-label)',
                dashed: true,
              },
            ]}
            xLabels={(idx) => `第 ${idx} 天`}
            yFormat={(v) => `${v.toFixed(2)}x`}
          />
          <div className="chart-legend">
            <span className="legend-item">
              <span className="legend-swatch" style={{ background: 'var(--accent-positive)' }} />
              零成本回测曲线（毛夏普 {sim.grossSharpe.toFixed(2)}）
            </span>
            <span className="legend-item">
              <span className="legend-swatch" style={{ background: netEquityColor, height: 4 }} />
              实盘净值曲线（净夏普 {sim.netSharpe.toFixed(2)}，期末 {sim.netEquity[sim.netEquity.length - 1].toFixed(2)}x）
            </span>
          </div>
        </div>

        {/* Chart 2 & 3 side-by-side: PnL Cost Waterfall + Clamp Funding Curve */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))',
            gap: '0.9rem',
          }}
        >
          {/* Cost Decomposition Bar Chart */}
          <div className="chart-frame">
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.4rem',
                fontSize: '0.82rem',
                fontWeight: 600,
                color: 'var(--ink-primary)',
                marginBottom: '0.35rem',
              }}
            >
              <TrendingDown size={15} color="var(--accent-danger)" />
              <span>365 天收益拆解（毛利 vs 三大摩擦消耗）</span>
            </div>
            <BarChartSvg
              ariaLabel="策略毛利润与各项摩擦成本瀑布对比图"
              width={420}
              height={230}
              items={waterfallItems}
              yFormat={(v) => `${v >= 0 ? '+' : ''}${v.toFixed(0)}%`}
            />
            <div style={{ fontSize: '0.72rem', color: 'var(--ink-muted)', marginTop: '0.25rem' }}>
              注：中间三柱为 365 天累计加和摩擦拖累，因每日复利连乘，毛利减去加和摩擦与复利净收益略有差异。
            </div>
          </div>

          {/* Clamp Funding Deadband Curve */}
          <div className="chart-frame">
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '0.4rem',
                fontSize: '0.82rem',
                fontWeight: 600,
                color: 'var(--ink-primary)',
                marginBottom: '0.35rem',
              }}
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                <Scale size={15} color="var(--accent-primary)" />
                <span>Clamp 资金费率死区图（{isBnbZeroInterest ? 'BNBUSDT: I=0%' : 'BTC/ETH: I=+0.01%'}）</span>
              </span>
              <span className="mono" style={{ fontSize: '0.73rem', color: 'var(--accent-primary)' }}>
                模拟死区占比 {(sim.clampDeadbandFraction * 100).toFixed(0)}%
              </span>
            </div>
            <LineChartSvg
              ariaLabel="Binance Clamp 资金费率死区函数曲线"
              width={420}
              height={230}
              series={[
                {
                  id: 'linear',
                  label: '无 Clamp 纯线性 (F = P)',
                  color: 'var(--chart-label)',
                  values: clampCurve.linearRatesPct,
                  strokeWidth: 1.6,
                  dashed: true,
                },
                {
                  id: 'clamped',
                  label: '实际 Clamp 费率',
                  color: 'var(--accent-purple)',
                  values: clampCurve.clampedRatesPct,
                  strokeWidth: 2.6,
                },
              ]}
              shadedRegion={{
                startIndex: clampCurve.deadbandStartIdx,
                endIndex: clampCurve.deadbandEndIdx,
                color: 'rgba(109, 40, 217, 0.11)',
                label: isBnbZeroInterest ? '死区 [-0.05%, +0.05%]→0' : '死区 [-0.04%, +0.06%]→+0.01%',
              }}
              verticalGuides={[
                {
                  xIndex: clampCurve.currentIdx,
                  label: `当前 P=${premiumPct8h >= 0 ? '+' : ''}${premiumPct8h.toFixed(2)}%`,
                  color: 'var(--accent-warning)',
                },
              ]}
              xLabels={(idx) => `${(-0.1 + idx * 0.005).toFixed(2)}%`}
              yFormat={(v) => `${v >= 0 ? '+' : ''}${v.toFixed(2)}%`}
            />
            <div style={{ fontSize: '0.72rem', color: 'var(--ink-muted)', marginTop: '0.25rem' }}>
              若没有 Clamp 死区的纯线性年化：
              <span className="mono" style={{ color: 'var(--ink-primary)', fontWeight: 600 }}>
                {' '}
                {fmtSignedPct(liveFunding.linearCounterfactualAnnualized * 100, 1)}
              </span>{' '}
              → 含 Clamp 实际年化：
              <span className="mono" style={{ color: 'var(--accent-purple)', fontWeight: 600 }}>
                {' '}
                {fmtSignedPct(liveFunding.annualizedRate * 100, 1)}
              </span>
            </div>
          </div>
        </div>

        {/* Live Synthesis Insight */}
        <div
          className="sim-insight"
          style={{
            background:
              sim.netSharpe < 0
                ? 'var(--accent-danger-soft)'
                : isBnbZeroInterest
                  ? 'var(--accent-warning-soft)'
                  : 'var(--bg-subtle)',
            borderColor:
              sim.netSharpe < 0
                ? 'var(--accent-danger-border)'
                : isBnbZeroInterest
                  ? 'var(--accent-warning-border)'
                  : 'var(--border-subtle)',
            display: 'flex',
            alignItems: 'flex-start',
            gap: '0.6rem',
          }}
        >
          {sim.netSharpe < 0 ? (
            <Flame size={17} color="var(--accent-danger)" style={{ flexShrink: 0, marginTop: 3 }} />
          ) : (
            <ShieldAlert size={17} color="var(--accent-warning)" style={{ flexShrink: 0, marginTop: 3 }} />
          )}
          <div>
            {sim.netSharpe < 0 ? (
              <>
                <strong>回测圣杯已变「交易所捐款机」：</strong>
                零成本毛夏普高达 <strong>{sim.grossSharpe.toFixed(2)}</strong>，但在每天{' '}
                <strong>{roundTripsPerDay.toFixed(1)} 次</strong>换手下，年化总摩擦高达{' '}
                <strong>{totalAnnualFrictionPct.toFixed(1)}%</strong>，直接把净夏普打穿为{' '}
                <strong>{sim.netSharpe.toFixed(2)}</strong>！试着把换手率压到保本线（
                <strong>
                  {Number.isFinite(sim.breakevenRoundTripsPerDay)
                    ? `${sim.breakevenRoundTripsPerDay.toFixed(2)} 次/天`
                    : '—'}
                </strong>
                ）以下，或改挂 Maker 限价单观察反转。
              </>
            ) : (
              <>
                <strong>当前摩擦仍在策略承受范围内（净夏普 {sim.netSharpe.toFixed(2)}）：</strong>
                {isBnbZeroInterest ? (
                  <>
                    注意你已开启 <strong>BNBUSDT 模式（I=0）</strong>——Clamp 死区中心跌落到{' '}
                    <code>0.00%</code>，不再像 BTC 那样自带 <code>+10.95%/年</code> 的正资金费率制度保底，静态做空套利失去“安全垫”。
                  </>
                ) : sim.netTotalReturn > sim.grossTotalReturn ? (
                  <>
                    因当前做空持仓净收取了正资金费率（且交易摩擦较轻），365 天实盘收益反而比零成本毛收益多出{' '}
                    <strong>+{((sim.netTotalReturn - sim.grossTotalReturn) * 100).toFixed(1)}%</strong>。
                    但别忘打开手续费与滑点开关：真实套利中 2020-03-12 级危机可让价差瞬间扩大 10 倍、冲击跃升 3 倍。
                  </>
                ) : (
                  <>
                    即便如此，实盘摩擦仍吃掉了{' '}
                    <strong>{((sim.grossTotalReturn - sim.netTotalReturn) * 100).toFixed(1)}%</strong>{' '}
                    的 365 天复利收益。若遇 2020-03-12 级危机（价差扩大 10 倍、冲击跃升 3 倍），高频 Taker 仍随时可能击穿保本线。
                  </>
                )}
              </>
            )}
          </div>
        </div>

        <ChallengeCard
          courseSlug="quant-intuition"
          lessonId={challenge.lessonId}
          challengeId={challenge.challengeId}
          title="闯关任务：带齐三层真实摩擦，救活“交易所捐款机”"
          goal="保持「手续费 + 滑点 + 资金费率」三个开关全部开启（不准关灯作弊），通过降换手与改用低费 Maker 挂单，把实盘净夏普救回 ≥ 1.20 且年净收益 ≥ +20%。"
          isSolved={challenge.isSolved}
          checklist={challenge.checklist}
          progressLabel={challenge.progressLabel}
          hint={
            activeSwitchCount < 3
              ? '作弊提示：请重新点亮全部 3 个摩擦开关（真实实盘不能关掉手续费、滑点或资金费），然后靠降低换手率和切 Maker 费率救活策略！'
              : '默认每天 2 次 Taker 换手被摩擦吃光了毛利！试着把「日均换手」降到 0.6 次/天以下，并点选 Maker 低费率（0.015%–0.02%）或直接点击右上角「低频 Maker 救活方案」对照原理。'
          }
          insightSummary="恭喜通关！高频 Taker 策略死因几乎都是“费用 × 换手率”叠加 3 倍危机冲击。把换手频率压到保本线以下、改用 Post-Only Maker 挂单享受 2.75 倍费率折扣，才是把回测圣杯搬进真实账本的唯一正道。"
          onResetChallenge={resetChallenge}
        />
      </div>
    </div>
  );
}
