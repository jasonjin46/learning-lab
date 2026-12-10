import { useMemo, useState } from 'react';
import { AlertTriangle, Compass, Home, TrendingDown, TrendingUp } from 'lucide-react';
import {
  CANONICAL_CASH_FLOWS,
  compareAssetRateShock,
  generateAssetRateSweep,
  GORDON_MIN_SPREAD,
  gordonPerpetuityValue,
  valueRealEstateDcf,
} from '../math/discountingGravity';
import { MetricCard } from '../../../shell/ui/MetricCard';
import { SliderControl } from '../../../shell/ui/SliderControl';
import {
  BarChartSvg,
  LineChartSvg,
  type ChartSeries,
  type HorizontalGuide,
  type VerticalGuide,
} from '../../../shell/ui/SvgChart';
import { ChallengeCard } from '../../../shell/ui/ChallengeCard';
import { evaluateL03Challenge } from '../math/challenges';

type GravityPresetId = 'hike-300' | 'cut-low' | 'earnings-tug' | 'singularity' | 'custom';

interface GravityPreset {
  id: Exclude<GravityPresetId, 'custom'>;
  label: string;
  baseRf: number;
  shockedRf: number;
  cashFlowBoostPct: number;
  gordonG: number;
  gordonErp: number;
}

const PRESETS: GravityPreset[] = [
  {
    id: 'hike-300',
    label: '经典 +300 bps 加息冲击 (2% → 5%)',
    baseRf: 0.02,
    shockedRf: 0.05,
    cashFlowBoostPct: 0,
    gordonG: CANONICAL_CASH_FLOWS.gordon.growthRate,
    gordonErp: CANONICAL_CASH_FLOWS.gordon.riskPremium,
  },
  {
    id: 'cut-low',
    label: '低利率重力松绑 (2% → 0.5%)',
    baseRf: 0.02,
    shockedRf: 0.005,
    cashFlowBoostPct: 0,
    gordonG: CANONICAL_CASH_FLOWS.gordon.growthRate,
    gordonErp: CANONICAL_CASH_FLOWS.gordon.riskPremium,
  },
  {
    id: 'earnings-tug',
    label: '分子 vs 分母拔河 (+300 bps 但盈利 +30%)',
    baseRf: 0.02,
    shockedRf: 0.05,
    cashFlowBoostPct: 0.3,
    gordonG: CANONICAL_CASH_FLOWS.gordon.growthRate,
    gordonErp: CANONICAL_CASH_FLOWS.gordon.riskPremium,
  },
  {
    id: 'singularity',
    label: '触碰 r ≤ g 奇异点边界 (g=6.5%)',
    baseRf: 0.02,
    shockedRf: 0.02,
    cashFlowBoostPct: 0,
    gordonG: 0.065,
    gordonErp: 0.04,
  },
];

const ASSET_ZH: Record<string, { short: string; name: string; color: string }> = {
  'cash-cow-3y': { short: '3Y 现金牛', name: '3 年期短久期现金牛 [100×3]', color: 'var(--accent-positive)' },
  'level-10y': { short: '10Y 均匀债', name: '10 年期均匀现金流 [100×10]', color: 'var(--accent-primary)' },
  'backloaded-growth-10y': { short: '10Y 后置成长', name: '10 年期后置成长股 [前5年0]', color: 'var(--accent-warning)' },
  'gordon-perpetuity': { short: 'Gordon 永续', name: 'Gordon 永续成长资产', color: 'var(--accent-danger)' },
};

function fmtSignedPct(v: number | null, digits = 2): string {
  if (v === null || !Number.isFinite(v)) return '发散';
  const p = v * 100;
  return `${p > 0.001 ? '+' : ''}${p.toFixed(digits)}%`;
}

function fmtUsd(v: number | null): string {
  if (v === null || !Number.isFinite(v)) return '发散/无效';
  return `$${v.toLocaleString('en-US', { maximumFractionDigits: 0 })}`;
}

export function Sim03DiscountingGravity() {
  const [preset, setPreset] = useState<GravityPresetId>('hike-300');
  const [baseRf, setBaseRf] = useState(0.02);
  const [shockedRf, setShockedRf] = useState(0.05);
  const [cashFlowBoostPct, setCashFlowBoostPct] = useState(0);
  const [gordonG, setGordonG] = useState<number>(CANONICAL_CASH_FLOWS.gordon.growthRate);
  const [gordonErp, setGordonErp] = useState<number>(CANONICAL_CASH_FLOWS.gordon.riskPremium);
  const [monthlyBudget, setMonthlyBudget] = useState(2500);

  const applyPreset = (cfg: GravityPreset) => {
    setPreset(cfg.id);
    setBaseRf(cfg.baseRf);
    setShockedRf(cfg.shockedRf);
    setCashFlowBoostPct(cfg.cashFlowBoostPct);
    setGordonG(cfg.gordonG);
    setGordonErp(cfg.gordonErp);
  };

  // Canonical 4-asset comparison from math engine
  const canonicalShock = useMemo(
    () => compareAssetRateShock(baseRf, shockedRf, { cashFlowBoostPct }),
    [baseRf, shockedRf, cashFlowBoostPct],
  );

  // Interactive Gordon perpetuity evaluation (allows testing r <= g singularity!)
  const gordonBase = useMemo(
    () => gordonPerpetuityValue(CANONICAL_CASH_FLOWS.gordon.cf1, baseRf, gordonErp, gordonG),
    [baseRf, gordonErp, gordonG],
  );
  const gordonShock = useMemo(
    () =>
      gordonPerpetuityValue(
        CANONICAL_CASH_FLOWS.gordon.cf1 * (1 + cashFlowBoostPct),
        shockedRf,
        gordonErp,
        gordonG,
      ),
    [shockedRf, cashFlowBoostPct, gordonErp, gordonG],
  );

  const gordonPctChange =
    gordonBase.valid && gordonShock.valid && gordonBase.pv && gordonShock.pv
      ? (gordonShock.pv - gordonBase.pv) / gordonBase.pv
      : null;

  // Merge first 3 canonical assets with interactive Gordon
  const displayAssets = useMemo(() => {
    const firstThree = canonicalShock.assets.slice(0, 3);
    const gordonItem = {
      id: 'gordon-perpetuity' as const,
      label: `Gordon Perpetuity (g=${(gordonG * 100).toFixed(1)}%, ERP=${(gordonErp * 100).toFixed(1)}%)`,
      baseDiscountRate: gordonBase.discountRate,
      shockedDiscountRate: gordonShock.discountRate,
      basePv: gordonBase.pv,
      shockedPv: gordonShock.pv,
      pctChange: gordonPctChange,
      macaulayDuration: gordonBase.impliedDuration,
      valid: gordonBase.valid && gordonShock.valid,
    };
    return [...firstThree, gordonItem];
  }, [canonicalShock, gordonBase, gordonShock, gordonPctChange, gordonG, gordonErp]);

  // Rate sweep curve (0.5% to 8.0%)
  const sweepData = useMemo(() => generateAssetRateSweep(0.005, 0.08, 31, baseRf), [baseRf]);

  const sweepChart = useMemo(() => {
    // Recompute Gordon indexed line if user customized g or ERP
    const gordonCustomIndexed = sweepData.map((pt) => {
      const val = gordonPerpetuityValue(CANONICAL_CASH_FLOWS.gordon.cf1, pt.riskFreeRate, gordonErp, gordonG).pv;
      if (val === null || gordonBase.pv === null) return Number.NaN;
      return Math.min(280, (val / gordonBase.pv) * 100);
    });
    const hasValidGordonLine = gordonCustomIndexed.filter((v) => Number.isFinite(v)).length >= 2;

    const series: ChartSeries[] = [
      {
        id: 'cow',
        label: '3Y 现金牛',
        color: 'var(--accent-positive)',
        values: sweepData.map((p) => p.cashCow3yIndexed),
        strokeWidth: 2.5,
      },
      {
        id: 'level10',
        label: '10Y 均匀债',
        color: 'var(--accent-primary)',
        values: sweepData.map((p) => p.level10yIndexed),
        strokeWidth: 2.5,
      },
      {
        id: 'growth10',
        label: '10Y 后置成长股',
        color: 'var(--accent-warning)',
        values: sweepData.map((p) => p.backloadedGrowth10yIndexed),
        strokeWidth: 2.6,
      },
    ];

    if (hasValidGordonLine) {
      // Only plot finite contiguous segments (fallback: clamp NaN out by only including finite points if all valid)
      const allFinite = gordonCustomIndexed.every((v) => Number.isFinite(v));
      if (allFinite) {
        series.push({
          id: 'gordon',
          label: 'Gordon 永续成长',
          color: 'var(--accent-danger)',
          values: gordonCustomIndexed,
          strokeWidth: 2.8,
        });
      }
    }

    const shockedIdx = Math.round(((shockedRf - 0.005) / (0.08 - 0.005)) * (sweepData.length - 1));
    const guides: HorizontalGuide[] = [
      { y: 100, label: `基准估值 = 100 (r_f = ${(baseRf * 100).toFixed(1)}%)`, color: 'var(--chart-label)', dashed: true },
    ];
    const vGuides: VerticalGuide[] = [
      {
        xIndex: Math.max(0, Math.min(sweepData.length - 1, shockedIdx)),
        label: `当前 r_f = ${(shockedRf * 100).toFixed(2)}%`,
        color: shockedRf >= baseRf ? 'var(--accent-danger)' : 'var(--accent-positive)',
      },
    ];

    const maxY = Math.min(
      260,
      Math.max(135, ...series.flatMap((s) => s.values.filter((v) => Number.isFinite(v)))) * 1.06,
    );

    return { series, guides, vGuides, yMax: maxY, hasFullGordonLine: gordonCustomIndexed.every(Number.isFinite) };
  }, [sweepData, baseRf, shockedRf, gordonErp, gordonG, gordonBase.pv]);

  const barItems = useMemo(
    () =>
      displayAssets
        .filter((a) => a.valid && a.pctChange !== null)
        .map((a) => {
          const meta = ASSET_ZH[a.id];
          const pctVal = (a.pctChange ?? 0) * 100;
          return {
            label: meta.short,
            value: pctVal,
            color: pctVal >= 0 ? 'var(--accent-positive)' : meta.color,
            subLabel: a.macaulayDuration !== null ? `久期 ${a.macaulayDuration.toFixed(1)}年` : '',
          };
        }),
    [displayAssets],
  );

  // Real Estate DCF & Mortgage Affordability Mini-Panel
  const realEstateBase = useMemo(
    () =>
      valueRealEstateDcf({
        annualNoi: 24000,
        riskFreeRate: baseRf,
        propertyRiskPremium: 0.03,
        rentGrowthRate: 0.02,
        downPaymentRatio: 0.2,
        mortgageRate: baseRf + 0.025,
        mortgageYears: 30,
        monthlyPaymentBudget: monthlyBudget,
      }),
    [baseRf, monthlyBudget],
  );

  const realEstateShock = useMemo(
    () =>
      valueRealEstateDcf({
        annualNoi: 24000 * (1 + cashFlowBoostPct),
        riskFreeRate: shockedRf,
        propertyRiskPremium: 0.03,
        rentGrowthRate: 0.02,
        downPaymentRatio: 0.2,
        mortgageRate: shockedRf + 0.025,
        mortgageYears: 30,
        monthlyPaymentBudget: monthlyBudget,
      }),
    [shockedRf, cashFlowBoostPct, monthlyBudget],
  );

  const reAffordableChangePct =
    realEstateBase.maxAffordableHomePrice && realEstateShock.maxAffordableHomePrice
      ? (realEstateShock.maxAffordableHomePrice - realEstateBase.maxAffordableHomePrice) /
        realEstateBase.maxAffordableHomePrice
      : null;

  const reFairValueChangePct =
    realEstateBase.propertyValue && realEstateShock.propertyValue
      ? (realEstateShock.propertyValue - realEstateBase.propertyValue) / realEstateBase.propertyValue
      : null;

  const deltaBps = Math.round((shockedRf - baseRf) * 10000);
  const gordonSingularityHit = !gordonBase.valid || !gordonShock.valid;

  const l03Challenge = useMemo(
    () =>
      evaluateL03Challenge({
        baseRf,
        shockedRf,
        cashFlowBoostPct,
        gordonG,
        gordonErp,
      }),
    [baseRf, shockedRf, cashFlowBoostPct, gordonG, gordonErp],
  );

  const handleResetChallenge = () => {
    applyPreset(PRESETS[0]);
  };

  const insightText = useMemo(() => {
    if (gordonSingularityHit) {
      const badSide = !gordonShock.valid ? gordonShock : gordonBase;
      const sideLabel = !gordonShock.valid ? '冲击后' : '基准态';
      return `触碰 Gordon 永续奇异点边界！${sideLabel}贴现率 r = r_f + ERP = ${(badSide.discountRate * 100).toFixed(2)}%，而永续增速 g = ${(gordonG * 100).toFixed(1)}%，分母 (r − g) = ${(badSide.spread * 100).toFixed(2)}% ≤ ${(GORDON_MIN_SPREAD * 100).toFixed(2)}% 警戒线！公式拒绝输出虚假无穷大或负估值——现实中没有任何企业能永久以高于折现率的速度增长，高增长必然在有限年后回归稳态。`;
    }
    const cow = displayAssets[0];
    const growth = displayAssets[2];
    const gordon = displayAssets[3];
    if (deltaBps > 0 && cashFlowBoostPct > 0.05) {
      return `分子与分母拔河实测：无风险利率跳升 +${deltaBps} bps（分母重力加重），但企业盈利预期同步上修 +${(cashFlowBoostPct * 100).toFixed(0)}%（分子变强）！结果 3Y 现金牛反涨 ${fmtSignedPct(cow.pctChange)}，10Y 后置成长股变动 ${fmtSignedPct(growth.pctChange)}，Gordon 永续变动 ${fmtSignedPct(gordon.pctChange)}——彻底打破“央行只要加息、所有股票必跌”的机械论！`;
    }
    if (deltaBps > 0) {
      return `非对称“重力杀伤”清晰可见：无风险利率抬升 +${deltaBps} bps（${(baseRf * 100).toFixed(1)}% → ${(shockedRf * 100).toFixed(2)}%），现金流分布越靠后、跌幅越剧烈——3Y 现金牛仅跌 ${fmtSignedPct(cow.pctChange)}，10Y 后置成长股重挫 ${fmtSignedPct(growth.pctChange)}，而 Gordon 永续资产更是暴跌 ${fmtSignedPct(gordon.pctChange)}！与此同时，相同 $${monthlyBudget.toLocaleString()}/月 供房预算能买得起的最高房价也缩水了 ${fmtSignedPct(reAffordableChangePct, 1)}。`;
    }
    if (deltaBps < 0) {
      return `低利率“重力松绑”演示：无风险利率下调 ${deltaBps} bps 后，现金流久期最长的资产弹性最大——Gordon 永续估值暴涨 ${fmtSignedPct(gordon.pctChange)}，远超 3Y 现金牛的 ${fmtSignedPct(cow.pctChange)}。这就是低利率时代成长故事估值水涨船高、而加息周期最先遭遇剧烈杀估值的底层数学原因！`;
    }
    return `当前冲击利率与基准利率相同（${(baseRf * 100).toFixed(1)}%）。试着把「冲击后无风险利率 r_f」往右拖到 5.0%（+300 bps），再试试把「分子对冲：预期现金流 / 盈利变化」拉到 +30%，体验分子与分母的实时拔河！`;
  }, [
    gordonSingularityHit,
    gordonBase,
    gordonShock,
    gordonG,
    displayAssets,
    deltaBps,
    cashFlowBoostPct,
    baseRf,
    shockedRf,
    monthlyBudget,
    reAffordableChangePct,
  ]);

  return (
    <section className="sim-card" aria-label="利率万有引力多资产折现与房产月供估值实验室">
      <div className="sim-header">
        <div className="sim-title-group">
          <span className="sim-eyebrow">INTERACTIVE LAB 03 · PRESENT DISCOUNTED VALUE &amp; RATE GRAVITY</span>
          <h3 className="sim-title">利率万有引力：多资产折现冲击 &amp; 房贷购买力实验室</h3>
        </div>
        <span
          className={`badge ${deltaBps > 0 ? 'badge-warn' : deltaBps < 0 ? 'badge-verified' : 'badge-neutral'}`}
          style={{ fontFamily: 'var(--font-mono)' }}
        >
          {deltaBps > 0 ? <TrendingUp size={13} /> : deltaBps < 0 ? <TrendingDown size={13} /> : <Compass size={13} />}
          利率变动 Δr_f = {deltaBps >= 0 ? `+${deltaBps}` : deltaBps} bps ({deltaBps >= 0 ? '+' : ''}{(deltaBps / 100).toFixed(2)}%)
        </span>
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
          先在默认加息剧本下对比图 A 中 4 条曲线的陡峭程度（等钱越久的资产跌得越狠）；接着依次点「低利率重力松绑 (2% → 0.5%)」与「分子 vs 分母拔河 (+300 bps 但盈利 +30%)」，最后点「触碰 r ≤ g 奇异点边界 (g=6.5%)」亲眼看看永续公式怎么“算炸”！
        </div>

        {/* Preset pills */}
        <div className="pill-group" role="group" aria-label="利率冲击预设场景">
          {PRESETS.map((cfg) => (
            <button
              key={cfg.id}
              type="button"
              className={`pill-btn ${preset === cfg.id ? 'active' : ''}`}
              onClick={() => applyPreset(cfg)}
            >
              {cfg.label}
            </button>
          ))}
          <button
            type="button"
            className={`pill-btn ${preset === 'custom' ? 'active' : ''}`}
            onClick={() => setPreset('custom')}
          >
            自定义
          </button>
        </div>

        {/* Sliders */}
        <div className="sim-controls-grid">
          <SliderControl
            id="sim03-rf-shock"
            label="冲击后无风险利率 r_f"
            value={shockedRf}
            min={0.005}
            max={0.08}
            step={0.0025}
            formatValue={(v) => `${(v * 100).toFixed(2)}%`}
            helpText={`对比基准 ${(baseRf * 100).toFixed(1)}%（变动 ${deltaBps >= 0 ? '+' : ''}${deltaBps} bps，100 bps = 1%）`}
            onChange={(v) => {
              setShockedRf(v);
              setPreset('custom');
            }}
          />
          <SliderControl
            id="sim03-cf-boost"
            label="分子对冲：预期现金流 / 盈利变化"
            value={cashFlowBoostPct}
            min={-0.3}
            max={0.5}
            step={0.05}
            formatValue={(v) => `${v >= 0 ? '+' : ''}${(v * 100).toFixed(0)}%`}
            helpText="模拟经济扩张盈利上修（分子）对抗加息折现（分母）"
            onChange={(v) => {
              setCashFlowBoostPct(v);
              setPreset('custom');
            }}
          />
          <SliderControl
            id="sim03-gordon-g"
            label="Gordon 永续增长率 g"
            value={gordonG}
            min={0.01}
            max={0.07}
            step={0.005}
            formatValue={(v) => `${(v * 100).toFixed(1)}%`}
            helpText={`当前折现率 r = ${((shockedRf + gordonErp) * 100).toFixed(2)}%，须严格 > g + 0.5%`}
            onChange={(v) => {
              setGordonG(v);
              setPreset('custom');
            }}
          />
          <SliderControl
            id="sim03-gordon-erp"
            label="风险补偿：股票风险溢价 ERP"
            value={gordonErp}
            min={0.02}
            max={0.06}
            step={0.005}
            formatValue={(v) => `${(v * 100).toFixed(1)}%`}
            helpText={`买股比买国债多要求的年化补偿｜分母 (r_f + ERP − g) = ${(gordonShock.spread * 100).toFixed(2)}%`}
            onChange={(v) => {
              setGordonErp(v);
              setPreset('custom');
            }}
          />
        </div>

        {/* r <= g Singularity Guard Alert */}
        {gordonSingularityHit && (
          <div
            role="alert"
            style={{
              padding: '0.78rem 0.95rem',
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
              <strong>Gordon 永续模型奇异点保护已触发（r ≤ g 边界）：</strong>
              当前 <code>r_f + ERP − g</code> 跌至 <code>{(Math.min(gordonBase.spread, gordonShock.spread) * 100).toFixed(2)}%</code>（须严格大于{' '}
              <code>0.50%</code>）。当永续增长率逼近或超过折现率时，无穷期现值级数发散至无穷大或产出无意义的负价格——请调低永续增长率 <code>g</code> 或提高折现率回到合法收敛域。
            </div>
          </div>
        )}

        {/* Chart 1: Indexed Multi-Asset Rate Sweep Curve (0.5% -> 8.0%) */}
        <div className="chart-frame">
          <div style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--ink-muted)', marginBottom: '0.35rem' }}>
            图 A · 利率万有引力曲线（无风险利率从 0.5% 扫至 8.0%，以基准 r_f = {(baseRf * 100).toFixed(1)}% 处估值 = 100）
          </div>
          <LineChartSvg
            series={sweepChart.series}
            horizontalGuides={sweepChart.guides}
            verticalGuides={sweepChart.vGuides}
            yMin={0}
            yMax={sweepChart.yMax}
            yFormat={(v) => `${v.toFixed(0)}`}
            xLabels={(idx) => {
              const pt = sweepData[idx];
              return pt ? `${(pt.riskFreeRate * 100).toFixed(1)}%` : '';
            }}
            ariaLabel="四类资产随无风险利率变化的指数化估值曲线"
          />
          <div className="chart-legend">
            <span className="legend-item">
              <span className="legend-swatch" style={{ background: 'var(--accent-positive)' }} />
              3Y 现金牛（平缓，抗加息）
            </span>
            <span className="legend-item">
              <span className="legend-swatch" style={{ background: 'var(--accent-primary)' }} />
              10Y 均匀现金流
            </span>
            <span className="legend-item">
              <span className="legend-swatch" style={{ background: 'var(--accent-warning)' }} />
              10Y 后置成长股（前5年零现金流）
            </span>
            <span className="legend-item">
              <span className="legend-swatch" style={{ background: 'var(--accent-danger)' }} />
              Gordon 永续成长{!sweepChart.hasFullGordonLine ? '（低利率段已触碰 r ≤ g 边界）' : '（陡峭悬崖）'}
            </span>
          </div>
        </div>

        {/* Chart 2: Percentage Valuation Impact Bar Chart */}
        <div className="chart-frame">
          <div style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--ink-muted)', marginBottom: '0.35rem' }}>
            图 B · 当前冲击下四大资产估值变动百分比（含盈利对冲 {cashFlowBoostPct >= 0 ? '+' : ''}
            {(cashFlowBoostPct * 100).toFixed(0)}%）
          </div>
          <BarChartSvg
            items={barItems}
            height={215}
            yFormat={(v) => `${v >= 0 ? '+' : ''}${v.toFixed(1)}%`}
            ariaLabel="四大典型资产估值变动百分比对比柱状图"
          />
          {gordonSingularityHit && (
            <div style={{ fontSize: '0.76rem', color: 'var(--accent-danger)', marginTop: '0.35rem' }}>
              注：Gordon 永续资产已触发 r ≤ g 奇异点保护（无有限估值），柱状图仅展示可收敛资产。
            </div>
          )}
        </div>

        {/* 4 Asset Cards */}
        <div className="sim-metrics-grid">
          {displayAssets.map((asset) => {
            const meta = ASSET_ZH[asset.id];
            const chg = asset.pctChange;
            const tone = !asset.valid
              ? 'danger'
              : chg === null
                ? 'neutral'
                : chg >= 0.01
                  ? 'positive'
                  : chg <= -0.2
                    ? 'danger'
                    : chg < -0.01
                      ? 'warning'
                      : 'neutral';
            return (
              <MetricCard
                key={asset.id}
                label={meta.short}
                value={asset.valid ? fmtSignedPct(chg, 2) : 'r ≤ g 无效'}
                hint={
                  asset.valid
                    ? `${fmtUsd(asset.basePv)} → ${fmtUsd(asset.shockedPv)} · 平均回收期(久期) ${asset.macaulayDuration?.toFixed(1)}年`
                    : '永续增速触碰或超过折现率'
                }
                tone={tone}
              />
            );
          })}
        </div>

        {/* Real Estate Mortgage Affordability & Cap Rate Mini-Panel */}
        <div
          style={{
            border: '1px solid var(--border-strong)',
            background: 'var(--bg-subtle)',
            borderRadius: 'var(--radius-md)',
            padding: '0.95rem 1.05rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.75rem',
          }}
        >
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '0.6rem',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontWeight: 700, fontSize: '0.9rem', color: 'var(--ink-primary)' }}>
              <Home size={16} color="var(--accent-primary)" />
              <span>房产估值 &amp; 30 年按揭购买力实时联动（锚定当前 r_f）</span>
            </div>
            <span className="mono" style={{ fontSize: '0.76rem', color: 'var(--ink-muted)' }}>
              房贷利率 ≈ r_f + 2.5%（{((baseRf + 0.025) * 100).toFixed(1)}% → {((shockedRf + 0.025) * 100).toFixed(2)}%）
            </span>
          </div>

          <SliderControl
            id="sim03-mortgage-budget"
            label="家庭每月固定月供预算（20% 首付，30 年等额本息）"
            value={monthlyBudget}
            min={1500}
            max={6000}
            step={250}
            formatValue={(v) => `$${v.toLocaleString('en-US')} / 月`}
            helpText={`基准年净租金 $24,000${cashFlowBoostPct !== 0 ? ` → 盈利联动后 $${Math.round(24000 * (1 + cashFlowBoostPct)).toLocaleString('en-US')}` : ''}、房产风险溢价 3%、租金增速 2%`}
            onChange={setMonthlyBudget}
          />

          <div className="sim-metrics-grid">
            <MetricCard
              label="相同月供最大可负担房价"
              value={fmtUsd(realEstateShock.maxAffordableHomePrice)}
              hint={`基准 ${fmtUsd(realEstateBase.maxAffordableHomePrice)}（变化 ${fmtSignedPct(reAffordableChangePct, 1)}）`}
              tone={
                reAffordableChangePct !== null && reAffordableChangePct < -0.15
                  ? 'danger'
                  : reAffordableChangePct !== null && reAffordableChangePct > 0.05
                    ? 'positive'
                    : 'neutral'
              }
            />
            <MetricCard
              label="房产租金回报门槛 (Cap Rate)"
              value={`${(realEstateShock.capRate * 100).toFixed(2)}%`}
              hint={`由 ${(realEstateBase.capRate * 100).toFixed(2)}% 变动（净租金折现估值 ${fmtSignedPct(reFairValueChangePct, 1)}）`}
            />
            <MetricCard
              label="折现合理房产估值"
              value={fmtUsd(realEstateShock.propertyValue)}
              hint={`基准合理估值 ${fmtUsd(realEstateBase.propertyValue)}`}
              tone={
                reFairValueChangePct !== null && reFairValueChangePct < -0.2
                  ? 'danger'
                  : reFairValueChangePct !== null && reFairValueChangePct > 0.05
                    ? 'positive'
                    : 'neutral'
              }
            />
          </div>
        </div>

        {/* Dynamic Insight */}
        <div className="sim-insight">
          <strong>实时直觉解读：</strong>
          {insightText}
        </div>

        <ChallengeCard
          courseSlug="money-rates-macro"
          lessonId="lesson-03-discounting-gravity"
          challengeId="ch-03-gravity-hedge"
          title="闯关任务：顶住 +300 bps 加息重力，用分子盈利实现逆势正估值"
          goal="在无风险利率大幅加息至 r_f ≥ 5.0%（Δr_f ≥ +300 bps）的冲击下，上调「预期现金流 / 盈利变化」并确保 Gordon 永续模型不触碰 r ≤ g 奇异点，使 10Y 均匀债与 10Y 后置成长股估值双双守住 ≥ 0% 安全区。"
          isSolved={l03Challenge.isSolved}
          hint="默认 +300 bps 加息下 10Y 后置成长股下跌 -22.65%。试着拖动「分子对冲：预期现金流 / 盈利变化」滑块到 +30% 或更高，体验盈利上修如何击败折现率重力！"
          insightSummary="加息绝不机械等于一切资产必跌！10 年期后置成长股在 +300 bps 加息下本来重挫 -22.65%，需要约 +29.3% 以上的盈利上修（分子变强）才能抵消分母折现率抬升。看懂分子与分母的实时拔河，就能区分“过热加息里的盈利牛”与“滞胀加息里的杀估值熊”。"
          checklist={l03Challenge.checklist}
          progressLabel={l03Challenge.progressLabel}
          onResetChallenge={handleResetChallenge}
        />
      </div>
    </section>
  );
}
