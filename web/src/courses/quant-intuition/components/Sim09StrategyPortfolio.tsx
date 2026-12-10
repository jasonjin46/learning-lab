import { useMemo, useState } from 'react';
import { RefreshCw, Layers, Compass } from 'lucide-react';
import {
  analyticalSharpeMultiplier,
  simulateCorrelationPortfolio,
  simulateStrategyRegimes,
  type MarketRegime,
} from '../math/strategies';
import { SliderControl } from '../../../shell/ui/SliderControl';
import { MetricCard } from '../../../shell/ui/MetricCard';
import { LineChartSvg, type ChartSeries } from '../../../shell/ui/SvgChart';
import { ChallengeCard } from '../../../shell/ui/ChallengeCard';
import { evaluateLesson09Challenge } from '../math/challenges';

const REGIME_OPTIONS: ReadonlyArray<{
  id: MarketRegime;
  label: string;
  shortDesc: string;
}> = [
  {
    id: 'trending',
    label: '单边大趋势 (Trending)',
    shortDesc: '先持续大牛、再持续大熊——趋势顺势吃肉，震荡逆势抄底/摸顶不断挨打。',
  },
  {
    id: 'choppy_range',
    label: '宽幅拉锯震荡 (Choppy Range)',
    shortDesc: '价格围绕中枢反复来回拉锯——均值回归高胜率捡钱，趋势频繁假突破左右挨耳光。',
  },
  {
    id: 'crash_whipsaw',
    label: '暴跌插针切换 (Crash & Whipsaw)',
    shortDesc: '平静上涨后突发 -45% 以上瀑布暴跌——趋势反手做空赚「危机红利」，逆势接飞刀惨遭重创。',
  },
  {
    id: 'mixed_cycle',
    label: '真实完整牛熊周期 (Mixed Cycle)',
    shortDesc: '牛市 → 震荡 → 崩盘 → 震荡 → 修复完整交替——单一策略各有难熬低谷，50/50 拼盘明显更稳。',
  },
];

const SINGLE_STRATEGY_COLORS = [
  'var(--ink-muted)',
  '#3b82f6',
  'var(--accent-warning)',
  '#8b5cf6',
  '#db2777',
  '#0891b2',
  '#65a30d',
  '#ea580c',
];

function fmtPct(v: number, digits = 1): string {
  const sign = v > 0 ? '+' : '';
  return `${sign}${(v * 100).toFixed(digits)}%`;
}

function fmtDrawdown(dd: number): string {
  return `-${(dd * 100).toFixed(1)}%`;
}

function perfTone(sharpe: number, totalRet: number): 'positive' | 'warning' | 'danger' | 'neutral' {
  if (totalRet < -0.15 || sharpe < 0) return 'danger';
  if (sharpe >= 0.85 && totalRet > 0.15) return 'positive';
  if (sharpe < 0.4) return 'warning';
  return 'neutral';
}

export function Sim09StrategyPortfolio() {
  // Lab A state: Market Regime Switcher
  const [regime, setRegime] = useState<MarketRegime>('mixed_cycle');
  const [regimeSeed, setRegimeSeed] = useState<number>(909);

  // Lab B state: Low-Correlation Portfolio Mixer (starts in fake-diversification dilemma)
  const [numStrategies, setNumStrategies] = useState<number>(2);
  const [pairwiseCorr, setPairwiseCorr] = useState<number>(0.8);
  const [singleSharpe, setSingleSharpe] = useState<number>(0.7);
  const [corrSeed, setCorrSeed] = useState<number>(999);

  const regimeRes = useMemo(
    () =>
      simulateStrategyRegimes({
        regime,
        numBars: 480,
        periodsPerYear: 250,
        feeBps: 2,
        trendWeight: 0.5,
        seed: regimeSeed,
      }),
    [regime, regimeSeed],
  );

  const corrRes = useMemo(
    () =>
      simulateCorrelationPortfolio({
        numStrategies,
        pairwiseCorr,
        singleSharpeAnn: singleSharpe,
        singleVolAnn: 0.16,
        numBars: 750,
        periodsPerYear: 250,
        seed: corrSeed,
      }),
    [numStrategies, pairwiseCorr, singleSharpe, corrSeed],
  );

  const exactMultiplier = useMemo(
    () => analyticalSharpeMultiplier(numStrategies, corrRes.effectivePairwiseCorr),
    [numStrategies, corrRes.effectivePairwiseCorr],
  );

  const challenge = useMemo(
    () =>
      evaluateLesson09Challenge({
        numStrategies,
        pairwiseCorr,
        singleSharpe,
        corrSeed,
      }),
    [numStrategies, pairwiseCorr, singleSharpe, corrSeed],
  );

  const resetChallenge = () => {
    setNumStrategies(2);
    setPairwiseCorr(0.8);
    setSingleSharpe(0.7);
    setCorrSeed(999);
  };

  const regimeSeries: ChartSeries[] = useMemo(
    () => [
      {
        id: 'buy-hold',
        label: '买入持有 (Buy & Hold)',
        color: 'var(--ink-muted)',
        values: regimeRes.buyAndHold.equityCurve,
        strokeWidth: 1.8,
        opacity: 0.85,
        dashed: true,
      },
      {
        id: 'trend',
        label: '趋势跟踪 (Trend)',
        color: 'var(--accent-primary)',
        values: regimeRes.trend.equityCurve,
        strokeWidth: 2.1,
      },
      {
        id: 'mean-reversion',
        label: '震荡均值回归 (Mean Reversion)',
        color: 'var(--accent-warning)',
        values: regimeRes.meanReversion.equityCurve,
        strokeWidth: 2.1,
      },
      {
        id: 'combined',
        label: '50/50 混合组合',
        color: 'var(--accent-positive)',
        values: regimeRes.combined.equityCurve,
        strokeWidth: 3.1,
      },
    ],
    [regimeRes],
  );

  const corrSeries: ChartSeries[] = useMemo(() => {
    const singles: ChartSeries[] = corrRes.singleStrategies.map((st, idx) => ({
      id: `single-${st.index}`,
      label: `单策略 #${idx + 1}`,
      color: SINGLE_STRATEGY_COLORS[idx % SINGLE_STRATEGY_COLORS.length],
      values: st.equityCurve,
      strokeWidth: 1.35,
      opacity: numStrategies === 1 ? 0.55 : 0.32,
    }));

    return [
      ...singles,
      {
        id: 'portfolio-combined',
        label: `${numStrategies} 策略等权组合`,
        color: 'var(--accent-positive)',
        values: corrRes.portfolio.equityCurve,
        strokeWidth: 3.2,
        opacity: 1,
      },
    ];
  }, [corrRes, numStrategies]);

  const activeRegimeMeta = REGIME_OPTIONS.find((r) => r.id === regime) ?? REGIME_OPTIONS[3];
  const corrClamped =
    numStrategies > 1 && Math.abs(corrRes.effectivePairwiseCorr - pairwiseCorr) > 0.002;

  const labAInsight = useMemo(() => {
    const tSr = regimeRes.trend.sharpeAnn;
    const mrSr = regimeRes.meanReversion.sharpeAnn;
    const cSr = regimeRes.combined.sharpeAnn;
    const corrVal = regimeRes.trendMrCorrelation;

    if (regime === 'trending') {
      return `在持续单边牛熊大趋势中，趋势跟踪（SR ${tSr.toFixed(2)}）顺利顺势而为并在熊市反手盈利，而逆势均值回归（SR ${mrSr.toFixed(2)}）不断“接飞刀/逆势摸顶”被单边拖垮。两策略本局实现相关性为 ${corrVal.toFixed(2)}。`;
    }
    if (regime === 'choppy_range') {
      return `进入宽幅拉锯震荡后局势瞬间反转：均值回归（SR ${mrSr.toFixed(2)}）像弹簧一样高抛低吸稳稳获利，而趋势跟踪（SR ${tSr.toFixed(2)}）反复遇到假突破左右挨耳光！两者实现相关性仅 ${corrVal.toFixed(2)}，证明没有策略能在所有天气里通吃。`;
    }
    if (regime === 'crash_whipsaw') {
      return `突发暴跌瀑布来袭时，买入持有最大回撤高达 ${fmtDrawdown(regimeRes.buyAndHold.maxDrawdown)}，盲目逆势抄底的均值回归同样受伤；但趋势跟踪反手顺势做空释放「危机红利 (Crisis Alpha)」（SR ${tSr.toFixed(2)}），把 50/50 组合最大回撤压在 ${fmtDrawdown(regimeRes.combined.maxDrawdown)}。`;
    }
    return `在交替经历牛市、震荡、崩盘与修复的完整周期中，趋势跟踪与均值回归的收益相关性低至 ${corrVal.toFixed(2)}——你难熬的时候恰好是我的顺风期！50/50 拼盘实现年化夏普 ${cSr.toFixed(2)}，最大回撤（${fmtDrawdown(regimeRes.combined.maxDrawdown)}）大幅低于买入持有（${fmtDrawdown(regimeRes.buyAndHold.maxDrawdown)}）。`;
  }, [regime, regimeRes]);

  const labBInsight = useMemo(() => {
    if (numStrategies === 1) {
      return '当前只有 1 个策略：组合曲线与单策略完全重合，没有任何分散化缓冲，必须独自承受每一次漫长回撤。试试把策略数量 K 拉到 4，并把相关性 ρ 拖向 0！';
    }
    if (corrRes.effectivePairwiseCorr >= 0.75) {
      return `⚠️ 假分散警报！当 ${numStrategies} 个策略的两两相关性高达 ${corrRes.effectivePairwiseCorr.toFixed(2)} 时，夏普放大倍数只有区区 ${exactMultiplier.toFixed(2)}x（从 ${singleSharpe.toFixed(2)} 微升至 ${corrRes.analyticalPortfolioSharpe.toFixed(2)}），哪怕堆到无穷多个策略也会死死撞在 ${corrRes.asymptoticSharpeCap.toFixed(2)} 的天花板上——这就像买了 ${numStrategies} 个涨跌同步的山寨币，本质只是同一份风险！`;
    }
    if (corrRes.effectivePairwiseCorr <= 0.15) {
      return `✨ 真正的统计免费午餐！${numStrategies} 个原本平平无奇的单策略（基准夏普 ${singleSharpe.toFixed(2)}），只要两两相关性压到 ${corrRes.effectivePairwiseCorr.toFixed(2)}，理论夏普立刻乘以 ${exactMultiplier.toFixed(2)}x 跃升至 ${corrRes.analyticalPortfolioSharpe.toFixed(2)}，模拟最大回撤从单策略均值 ${fmtDrawdown(corrRes.avgSingleMaxDrawdown)} 压缩至 ${fmtDrawdown(corrRes.portfolio.maxDrawdown)}（回撤削减 ${(corrRes.maxDrawdownReductionPct * 100).toFixed(0)}%）！`;
    }
    return `中等相关性（ρ = ${corrRes.effectivePairwiseCorr.toFixed(2)}）带来温和分散红利：${numStrategies} 个策略把夏普放大 ${exactMultiplier.toFixed(2)}x 至 ${corrRes.analyticalPortfolioSharpe.toFixed(2)}，但边际收益正在迅速衰减（无穷多策略封顶夏普 ${corrRes.asymptoticSharpeCap.toFixed(2)}）。继续降低相关性，往往比苦苦调参提升单策略夏普划算得多。`;
  }, [numStrategies, corrRes, exactMultiplier, singleSharpe]);

  return (
    <section className="sim-card" aria-label="策略家族与低相关性组合互动实验室">
      <div className="sim-header">
        <div className="sim-title-group">
          <span className="sim-eyebrow">INTERACTIVE LAB 09 · REAL-MATH STRATEGY ENGINE</span>
          <h3 className="sim-title">多行情策略竞技场 & 低相关性拼盘实验室</h3>
        </div>
        <span className="badge badge-info mono">纯因果不偷看未来 · 含 2 bps 换手成本</span>
      </div>

      <div className="sim-body">
        {/* ================= LAB A ================= */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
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
            轮流点击下方四种市场天气，观察蓝线（趋势）与琥珀线（均值回归）如何轮流挨打，以及粗绿线（50/50 拼盘）如何穿越完整牛熊周期！
          </div>

          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '0.6rem',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
              <Compass size={17} color="var(--accent-primary)" />
              <strong style={{ fontSize: '0.98rem' }}>Lab A · 多行情切换竞技场</strong>
              <span className="badge badge-neutral mono">480 个交易日</span>
            </div>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setRegimeSeed((s) => s + 37)}
            >
              <RefreshCw size={14} />
              <span>换一批行情</span>
            </button>
          </div>

          <div className="pill-group" role="tablist" aria-label="行情体制选择">
            {REGIME_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                role="tab"
                aria-selected={regime === opt.id}
                className={`pill-btn ${regime === opt.id ? 'active' : ''}`}
                onClick={() => setRegime(opt.id)}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div style={{ fontSize: '0.84rem', color: 'var(--ink-muted)', marginTop: '-0.35rem' }}>
            {activeRegimeMeta.shortDesc}
          </div>

          <div className="chart-frame">
            <LineChartSvg
              series={regimeSeries}
              height={280}
              yFormat={(v) => `${v.toFixed(2)}x`}
              xLabels={(idx) => `D${idx}`}
              horizontalGuides={[
                { y: 1.0, label: '初始净值 1.00x', color: 'var(--chart-label)', dashed: true },
              ]}
              ariaLabel="四种策略在不同市场行情下的净值曲线对比"
            />
            <div className="chart-legend">
              <span className="legend-item">
                <span
                  className="legend-swatch"
                  style={{
                    background: 'transparent',
                    borderTop: '2px dashed var(--ink-muted)',
                    height: 0,
                  }}
                />
                <span>买入持有 (Buy &amp; Hold)</span>
              </span>
              <span className="legend-item">
                <span className="legend-swatch" style={{ background: 'var(--accent-primary)' }} />
                <span>趋势跟踪 (Trend · 带 S 形仓位封顶)</span>
              </span>
              <span className="legend-item">
                <span className="legend-swatch" style={{ background: 'var(--accent-warning)' }} />
                <span>震荡均值回归 (Mean Reversion)</span>
              </span>
              <span className="legend-item">
                <span
                  className="legend-swatch"
                  style={{ background: 'var(--accent-positive)', height: '4px' }}
                />
                <strong>50/50 混合组合</strong>
              </span>
              <span
                className="mono"
                style={{ marginLeft: 'auto', fontSize: '0.76rem', color: 'var(--ink-muted)' }}
              >
                趋势 vs 回归实测相关性: {regimeRes.trendMrCorrelation.toFixed(2)}
              </span>
            </div>
          </div>

          <div className="sim-metrics-grid">
            <MetricCard
              label="买入持有 (Buy & Hold)"
              value={fmtPct(regimeRes.buyAndHold.totalReturn)}
              hint={`夏普 ${regimeRes.buyAndHold.sharpeAnn.toFixed(2)} · 最大回撤 ${fmtDrawdown(regimeRes.buyAndHold.maxDrawdown)}`}
              tone={perfTone(regimeRes.buyAndHold.sharpeAnn, regimeRes.buyAndHold.totalReturn)}
            />
            <MetricCard
              label="趋势跟踪 (Trend)"
              value={fmtPct(regimeRes.trend.totalReturn)}
              hint={`夏普 ${regimeRes.trend.sharpeAnn.toFixed(2)} · 最大回撤 ${fmtDrawdown(regimeRes.trend.maxDrawdown)}`}
              tone={perfTone(regimeRes.trend.sharpeAnn, regimeRes.trend.totalReturn)}
            />
            <MetricCard
              label="震荡均值回归 (MR)"
              value={fmtPct(regimeRes.meanReversion.totalReturn)}
              hint={`夏普 ${regimeRes.meanReversion.sharpeAnn.toFixed(2)} · 最大回撤 ${fmtDrawdown(regimeRes.meanReversion.maxDrawdown)}`}
              tone={perfTone(
                regimeRes.meanReversion.sharpeAnn,
                regimeRes.meanReversion.totalReturn,
              )}
            />
            <MetricCard
              label="50/50 混合组合"
              value={fmtPct(regimeRes.combined.totalReturn)}
              hint={`夏普 ${regimeRes.combined.sharpeAnn.toFixed(2)} · 最大回撤 ${fmtDrawdown(regimeRes.combined.maxDrawdown)}`}
              tone={perfTone(regimeRes.combined.sharpeAnn, regimeRes.combined.totalReturn)}
            />
          </div>

          <div className="sim-insight">{labAInsight}</div>
        </div>

        {/* Crisp studio divider between Lab A and Lab B */}
        <hr style={{ border: 'none', borderTop: '1px dashed var(--border-strong)', margin: '0.35rem 0' }} />

        {/* ================= LAB B ================= */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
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
            交替点击右侧<strong>「真分散 (K=4, ρ=0)」</strong>与<strong>「假分散 (K=4, ρ=0.8)」</strong>，亲眼看 4 个普通 0.7 夏普策略怎么一键翻倍到 1.40，又怎么被高相关锁死在 0.76！
          </div>

          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '0.6rem',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
              <Layers size={17} color="var(--accent-positive)" />
              <strong style={{ fontSize: '0.98rem' }}>Lab B · 低相关性拼盘实验室</strong>
              <span className="badge badge-verified mono">精确相关性数学引擎</span>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  setNumStrategies(4);
                  setPairwiseCorr(0.0);
                }}
              >
                真分散 (K=4, ρ=0)
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  setNumStrategies(4);
                  setPairwiseCorr(0.8);
                }}
              >
                假分散 (K=4, ρ=0.8)
              </button>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => setCorrSeed((s) => s + 29)}
              >
                <RefreshCw size={13} />
                <span>重抽样本</span>
              </button>
            </div>
          </div>

          <div className="sim-controls-grid">
            <SliderControl
              id="sim09-k-strategies"
              label="组合策略数量 K"
              value={numStrategies}
              min={1}
              max={8}
              step={1}
              formatValue={(v) => `${v} 个策略`}
              helpText="等权、等波动率拼接 K 条独立引擎生成的净值曲线"
              onChange={setNumStrategies}
            />
            <SliderControl
              id="sim09-pairwise-rho"
              label="策略两两平均相关性 ρ"
              value={pairwiseCorr}
              min={-0.15}
              max={1.0}
              step={0.05}
              formatValue={(v) => (v > 0 ? `+${v.toFixed(2)}` : v.toFixed(2))}
              helpText={
                corrClamped
                  ? `数学可行下界：K=${numStrategies} 时等相关性最低为 ${corrRes.minFeasibleCorr.toFixed(2)}，已自动约束`
                  : '0 = 互不相关；+0.80 以上 = 假分散；负值 = 天然对冲'
              }
              onChange={setPairwiseCorr}
            />
            <SliderControl
              id="sim09-single-sr"
              label="单策略基准年化夏普 SR₁"
              value={singleSharpe}
              min={0.5}
              max={1.5}
              step={0.1}
              formatValue={(v) => v.toFixed(1)}
              helpText="参考两百年趋势跟踪全周期毛夏普 ≈ 0.72"
              onChange={setSingleSharpe}
            />
          </div>

          <div className="chart-frame">
            <LineChartSvg
              series={corrSeries}
              height={275}
              yFormat={(v) => `${v.toFixed(2)}x`}
              xLabels={(idx) => `${(idx / 250).toFixed(1)}年`}
              horizontalGuides={[
                { y: 1.0, label: '初始净值 1.00x', color: 'var(--chart-label)', dashed: true },
              ]}
              ariaLabel="多策略单独运行与等权组合净值平滑效果对比图"
            />
            <div className="chart-legend">
              <span className="legend-item">
                <span
                  className="legend-swatch"
                  style={{ background: 'var(--ink-muted)', opacity: 0.45 }}
                />
                <span>{numStrategies} 条单独策略曲线（各自颠簸）</span>
              </span>
              <span className="legend-item">
                <span
                  className="legend-swatch"
                  style={{ background: 'var(--accent-positive)', height: '4px' }}
                />
                <strong>低相关等权组合曲线（平滑跃升）</strong>
              </span>
              <span
                className="mono"
                style={{ marginLeft: 'auto', fontSize: '0.76rem', color: 'var(--ink-muted)' }}
              >
                M(K,ρ) = √({numStrategies} / (1 + {numStrategies - 1}×
                {corrRes.effectivePairwiseCorr.toFixed(2)})) = {exactMultiplier.toFixed(2)}x
              </span>
            </div>
          </div>

          <div className="sim-metrics-grid">
            <MetricCard
              label="夏普放大倍数 M(K, ρ)"
              value={`${exactMultiplier.toFixed(2)}x`}
              hint={`公式 √(K / (1 + (K−1)ρ))`}
              tone={
                exactMultiplier >= 1.7
                  ? 'positive'
                  : exactMultiplier <= 1.12 && numStrategies > 1
                    ? 'danger'
                    : 'warning'
              }
            />
            <MetricCard
              label="组合理论年化夏普"
              value={corrRes.analyticalPortfolioSharpe.toFixed(2)}
              hint={`单策略 ${singleSharpe.toFixed(2)} · 本局实现 ${corrRes.portfolio.sharpeAnn.toFixed(2)}`}
              tone={corrRes.analyticalPortfolioSharpe >= 1.2 ? 'positive' : 'neutral'}
            />
            <MetricCard
              label="组合最大回撤 (模拟)"
              value={fmtDrawdown(corrRes.portfolio.maxDrawdown)}
              hint={`单策略均值 ${fmtDrawdown(corrRes.avgSingleMaxDrawdown)}（压缩 ${(corrRes.maxDrawdownReductionPct * 100).toFixed(0)}%）`}
              tone={
                corrRes.maxDrawdownReductionPct >= 0.35
                  ? 'positive'
                  : corrRes.maxDrawdownReductionPct < 0.1 && numStrategies > 1
                    ? 'danger'
                    : 'warning'
              }
            />
            <MetricCard
              label="策略堆至无穷的夏普上限"
              value={
                Number.isFinite(corrRes.asymptoticSharpeCap)
                  ? corrRes.asymptoticSharpeCap.toFixed(2)
                  : '无理论封顶'
              }
              hint={
                Number.isFinite(corrRes.asymptoticSharpeCap)
                  ? `ρ > 0 时极限 = SR₁ / √ρ`
                  : 'ρ ≤ 0 时可随 K 持续放大'
              }
              tone={
                !Number.isFinite(corrRes.asymptoticSharpeCap)
                  ? 'positive'
                  : corrRes.effectivePairwiseCorr >= 0.7
                    ? 'danger'
                    : 'neutral'
              }
            />
          </div>

          <div className="sim-insight">{labBInsight}</div>

          <ChallengeCard
            courseSlug="quant-intuition"
            lessonId={challenge.lessonId}
            challengeId={challenge.challengeId}
            title="闯关任务：打破“假分散”，用低相关性实现夏普跃升与回撤削减"
            goal="在 Lab B 中将独立策略数量提高到 K ≥ 4 并把两两平均相关性压低至 ρ ≤ 0.15，使夏普放大倍数 M(K,ρ) ≥ 1.75x、组合理论夏普 ≥ 1.25 且组合最大回撤削减 ≥ 30%。"
            isSolved={challenge.isSolved}
            checklist={challenge.checklist}
            progressLabel={challenge.progressLabel}
            hint={
              pairwiseCorr > 0.15
                ? '当前相关性 ρ 偏高（处于“假分散”状态，策略同涨同跌导致夏普被锁死）！把「策略两两平均相关性 ρ」往左拉到 0.15 以下，或点「真分散 (K=4, ρ=0)」。'
                : numStrategies < 4
                  ? '相关性已经足够低！把「组合策略数量 K」增加到 4 个及以上即可触发 √K 级别的平滑飞跃。'
                  : '继续微调单策略基准夏普 SR₁ ≥ 0.70 或增加策略数 K 即可达标。'
            }
            insightSummary="恭喜通关！低相关性是量化世界唯一的统计免费午餐：4 个相关性 0.80 的同源策略夏普放大仅 1.08x，一旦改组为 4 个互不相关（ρ=0）的独立策略，夏普瞬间翻倍（2.00x），最大回撤大幅收窄。"
            onResetChallenge={resetChallenge}
          />
        </div>
      </div>
    </section>
  );
}
