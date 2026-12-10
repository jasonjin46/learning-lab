import { useMemo, useState } from 'react';
import { AlertTriangle, Flame, Layers, Scale } from 'lucide-react';
import {
  afterTaxRealRate,
  compareInflationRegimes,
  fisherRealRate,
  ROSALIE_PENSION_BENCHMARK,
  simulatePurchasingPowerSeries,
} from '../math/inflationFisher';
import { MetricCard } from '../../../shell/ui/MetricCard';
import { SliderControl } from '../../../shell/ui/SliderControl';
import { LineChartSvg, type ChartSeries, type HorizontalGuide } from '../../../shell/ui/SvgChart';
import { ChallengeCard } from '../../../shell/ui/ChallengeCard';
import { evaluateL02Challenge } from '../math/challenges';

type PresetId = 'moderate3' | 'rosalie' | 'tax-trap' | 'zlb-deflation' | 'custom';
type ViewTab = 'personal' | 'regimes';

interface InflationPreset {
  id: Exclude<PresetId, 'custom'>;
  label: string;
  initialAmount: number;
  inflation: number;
  nominalRate: number;
  taxRate: number;
  years: number;
}

const PRESETS: InflationPreset[] = [
  {
    id: 'moderate3',
    label: '温和 3% 温水煮青蛙 (30年)',
    initialAmount: 100000,
    inflation: 0.03,
    nominalRate: 0.035,
    taxRate: 0.2,
    years: 30,
  },
  {
    id: 'rosalie',
    label: 'OpenStax Rosalie 养老金 (6% / 16年)',
    initialAmount: ROSALIE_PENSION_BENCHMARK.initialAnnualPension,
    inflation: ROSALIE_PENSION_BENCHMARK.annualInflation,
    nominalRate: 0,
    taxRate: 0,
    years: ROSALIE_PENSION_BENCHMARK.years,
  },
  {
    id: 'tax-trap',
    label: '名义税负吞噬真实收益 (利率5%·通胀5%·税20%)',
    initialAmount: 10000,
    inflation: 0.05,
    nominalRate: 0.05,
    taxRate: 0.2,
    years: 20,
  },
  {
    id: 'zlb-deflation',
    label: '零利率通缩债务陷阱 (利率0%·通缩-5%)',
    initialAmount: 100000,
    inflation: -0.05,
    nominalRate: 0,
    taxRate: 0,
    years: 10,
  },
];

const REGIME_LABELS_ZH: Record<string, { label: string; color: string }> = {
  'target-2': { label: '2% 央行锚定目标', color: 'var(--accent-positive)' },
  'moderate-3': { label: '3% 历史温和通胀', color: 'var(--accent-primary)' },
  'elevated-5': { label: '5% 中高通胀', color: 'var(--accent-warning)' },
  'high-8': { label: '8% 高通胀侵蚀', color: 'var(--accent-danger)' },
  'deflation-neg3': { label: '-3% 持续通缩 (名义现金/债务增重)', color: 'var(--accent-purple)' },
};

function fmtCurrency(v: number): string {
  if (!Number.isFinite(v)) return '—';
  if (Math.abs(v) >= 100000) return `$${(v / 1000).toFixed(1)}k`;
  return `$${v.toLocaleString('en-US', { maximumFractionDigits: 0 })}`;
}

function fmtCurrencyExact(v: number): string {
  if (!Number.isFinite(v)) return '—';
  return `$${v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function fmtSignedPct(v: number, digits = 2): string {
  const pct = v * 100;
  const sign = pct > 0.0001 ? '+' : '';
  return `${sign}${pct.toFixed(digits)}%`;
}

export function Sim02InflationFisher() {
  const [viewTab, setViewTab] = useState<ViewTab>('personal');
  const [preset, setPreset] = useState<PresetId>('moderate3');
  const [initialAmount, setInitialAmount] = useState(100000);
  const [inflation, setInflation] = useState(0.03);
  const [nominalRate, setNominalRate] = useState(0.035);
  const [taxRate, setTaxRate] = useState(0.2);
  const [years, setYears] = useState(30);
  const [showHighInflationStress, setShowHighInflationStress] = useState(false);

  const applyPreset = (cfg: InflationPreset) => {
    setPreset(cfg.id);
    setInitialAmount(cfg.initialAmount);
    setInflation(cfg.inflation);
    setNominalRate(cfg.nominalRate);
    setTaxRate(cfg.taxRate);
    setYears(cfg.years);
  };

  const fisher = useMemo(() => fisherRealRate(nominalRate, inflation), [nominalRate, inflation]);
  const afterTax = useMemo(
    () => afterTaxRealRate(nominalRate, inflation, taxRate),
    [nominalRate, inflation, taxRate],
  );
  const highInflationCheck = useMemo(() => fisherRealRate(0.5, 0.4), []);

  const sim = useMemo(
    () =>
      simulatePurchasingPowerSeries({
        initialAmount,
        annualInflation: inflation,
        years,
        nominalInterestRate: nominalRate,
        taxRate,
      }),
    [initialAmount, inflation, years, nominalRate, taxRate],
  );

  const regimeComparisons = useMemo(
    () => compareInflationRegimes(initialAmount, years),
    [initialAmount, years],
  );

  const l02Challenge = useMemo(
    () =>
      evaluateL02Challenge({
        initialAmount,
        annualInflation: inflation,
        nominalInterestRate: nominalRate,
        taxRate,
        years,
      }),
    [initialAmount, inflation, nominalRate, taxRate, years],
  );

  const handleResetChallenge = () => {
    applyPreset(PRESETS[0]);
    setViewTab('personal');
  };

  const lastPt = sim.points[sim.points.length - 1];
  const isDeflation = inflation < -1e-6;
  const isZlbTrap = isDeflation && nominalRate <= 0.005;

  const personalChart = useMemo(() => {
    const series: ChartSeries[] = [
      {
        id: 'nominal-after-tax',
        label: '税后名义账面余额',
        color: 'var(--ink-muted)',
        values: sim.points.map((p) => p.nominalAccountAfterTax),
        strokeWidth: 2,
        dashed: true,
      },
      {
        id: 'real-pre-tax',
        label: '税前真实购买力',
        color: 'var(--accent-positive)',
        values: sim.points.map((p) => p.realAccountPreTax),
        strokeWidth: 2.2,
        dashed: true,
      },
      {
        id: 'real-after-tax',
        label: '税后真实购买力',
        color: 'var(--accent-primary)',
        values: sim.points.map((p) => p.realAccountAfterTax),
        strokeWidth: 2.8,
      },
      {
        id: 'real-cash',
        label: '零息现金真实购买力',
        color: 'var(--accent-danger)',
        values: sim.points.map((p) => p.realCashPower),
        strokeWidth: 2.5,
      },
    ];

    const allVals = series.flatMap((s) => s.values);
    const maxVal = Math.max(initialAmount * 1.15, ...allVals) * 1.08;
    const guides: HorizontalGuide[] = [
      {
        y: initialAmount,
        label: `初始购买力基准 (${fmtCurrency(initialAmount)})`,
        color: 'var(--chart-label)',
        dashed: true,
      },
    ];

    return { series, guides, yMin: 0, yMax: maxVal };
  }, [sim, initialAmount]);

  const regimeChart = useMemo(() => {
    const series: ChartSeries[] = regimeComparisons.map((reg) => ({
      id: reg.id,
      label: REGIME_LABELS_ZH[reg.id]?.label ?? reg.label,
      color: REGIME_LABELS_ZH[reg.id]?.color ?? 'var(--accent-primary)',
      values: reg.series.map((p) => p.realCashPower),
      strokeWidth: reg.id === 'moderate-3' || reg.id === 'deflation-neg3' ? 2.8 : 2.1,
      dashed: reg.id === 'deflation-neg3',
    }));

    const maxVal = Math.max(
      initialAmount * 1.2,
      ...series.flatMap((s) => s.values),
    ) * 1.06;

    return {
      series,
      guides: [
        {
          y: initialAmount,
          label: `初始面值 (${fmtCurrency(initialAmount)})`,
          color: 'var(--chart-label)',
          dashed: true,
        },
      ],
      yMin: 0,
      yMax: maxVal,
    };
  }, [regimeComparisons, initialAmount]);

  const insightText = useMemo(() => {
    if (isZlbTrap) {
      return `零利率下限（ZLB）通缩债务陷阱警报！物价以 ${(inflation * 100).toFixed(1)}%/年持续下跌，但受制于零息现钞，名义利率卡在 ${(nominalRate * 100).toFixed(1)}%。按精确费雪方程，实际利率被迫锁死在 ${fmtSignedPct(fisher.exact, 2)}（高于线性近似 ${fmtSignedPct(fisher.approx, 2)}）！一笔 ${fmtCurrencyExact(initialAmount)} 的固定名义债务，${years} 年后等价于今天 ${fmtCurrencyExact(sim.finalRealCashPower)} 的真实偿债负担（加重 ${fmtSignedPct((sim.finalRealCashPower - initialAmount) / initialAmount, 1)}）。`;
    }
    if (preset === 'rosalie') {
      return `OpenStax Ch.9 Rosalie 经典案例精确复现：每年领 $20,000 固定名义养老金，表面上“一分钱没少”，但在 6.0% 年通胀的复利啃噬下，仅 16 年后真实购买力就跌至 ${fmtCurrencyExact(sim.finalRealCashPower)}（蒸发 ${Math.abs(lastPt.cashRealChangePct * 100).toFixed(2)}%）——每 ${sim.halfLifeYears?.toFixed(1)} 年购买力就腰斩一次！`;
    }
    if (afterTax.preTaxRealExact >= -1e-6 && afterTax.exact < -1e-6) {
      return `名义税负“隐形倒扣本金”陷阱触发！你的名义利息 ${(nominalRate * 100).toFixed(1)}% 本来还能勉强跑平或略胜 ${(inflation * 100).toFixed(1)}% 通胀（税前精确实际利率 ${fmtSignedPct(afterTax.preTaxRealExact, 2)}），但税法按“名义利息”征收 ${(taxRate * 100).toFixed(0)}% 税款后，税后名义收益降至 ${(afterTax.afterTaxNominal * 100).toFixed(2)}%，精确税后实际利率直接跌入负数 ${fmtSignedPct(afterTax.exact, 2)}！${years} 年后账面看似涨到 ${fmtCurrencyExact(lastPt.nominalAccountAfterTax)}，实际购买力反而缩水至 ${fmtCurrencyExact(sim.finalRealAfterTax)}。`;
    }
    if (afterTax.exact < 0) {
      return `双重失血区间：在 ${(inflation * 100).toFixed(1)}% 通胀与 ${(taxRate * 100).toFixed(0)}% 利息税夹击下，即使存进 ${(nominalRate * 100).toFixed(1)}% 的计息账户，精确税后实际利率仍为 ${fmtSignedPct(afterTax.exact, 2)}；${years} 年后税后真实购买力缩至 ${fmtCurrencyExact(sim.finalRealAfterTax)}，而零息现金更只剩 ${fmtCurrencyExact(sim.finalRealCashPower)}（变动 ${fmtSignedPct(lastPt.cashRealChangePct, 1)}）。`;
    }
    return `正实际回报区间：当前税后精确实际利率为 ${fmtSignedPct(afterTax.exact, 2)}（税前 ${fmtSignedPct(afterTax.preTaxRealExact, 2)}，名义税负共吃掉 ${Math.abs(afterTax.taxInflationWedge * 100).toFixed(2)} 个百分点）。${years} 年后，计息账户税后真实购买力成长至 ${fmtCurrencyExact(sim.finalRealAfterTax)}，大幅跑赢零息现金的 ${fmtCurrencyExact(sim.finalRealCashPower)}。`;
  }, [
    isZlbTrap,
    inflation,
    nominalRate,
    fisher,
    initialAmount,
    years,
    sim,
    preset,
    lastPt,
    afterTax,
    taxRate,
  ]);

  return (
    <section className="sim-card" aria-label="30年购买力侵蚀与费雪税后实际利率实验室">
      <div className="sim-header">
        <div className="sim-title-group">
          <span className="sim-eyebrow">INTERACTIVE LAB 02 · COMPOUND PURCHASING POWER &amp; EXACT FISHER</span>
          <h3 className="sim-title">购买力复利缩水 &amp; 费雪税后实际利率实验室</h3>
        </div>
        <div className="pill-group" role="tablist" aria-label="视图切换">
          <button
            type="button"
            role="tab"
            aria-selected={viewTab === 'personal'}
            className={`pill-btn ${viewTab === 'personal' ? 'active' : ''}`}
            onClick={() => setViewTab('personal')}
          >
            <Scale size={14} style={{ verticalAlign: '-2px', marginRight: '0.3rem' }} />
            名义 vs 税后真实曲线
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={viewTab === 'regimes'}
            className={`pill-btn ${viewTab === 'regimes' ? 'active' : ''}`}
            onClick={() => setViewTab('regimes')}
          >
            <Layers size={14} style={{ verticalAlign: '-2px', marginRight: '0.3rem' }} />
            5 种通胀/通缩机制对照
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
          先盯住默认图里的<strong>灰色虚线（银行账单数字）</strong>与<strong>蓝色实线（税后真实购买力）</strong>的剪刀差；接着依次点击下方 4 个预设场景，并点开「测试高通胀误差 (利率50%·通胀40%)」，亲眼看名义税负、高通胀近似误差与零利率通缩陷阱！
        </div>

        {/* Preset buttons */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', alignItems: 'center' }}>
          <span style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--ink-muted)' }}>典型场景：</span>
          <div className="pill-group" role="group" aria-label="通胀与费雪预设场景">
            {PRESETS.map((cfg) => (
              <button
                key={cfg.id}
                type="button"
                className={`pill-btn ${preset === cfg.id ? 'active' : ''}`}
                onClick={() => {
                  applyPreset(cfg);
                  setViewTab('personal');
                }}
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
        </div>

        {/* Sliders */}
        <div className="sim-controls-grid">
          <SliderControl
            id="sim02-amount"
            label="初始本金 / 固定年收入 M0"
            value={initialAmount}
            min={10000}
            max={100000}
            step={5000}
            formatValue={(v) => `$${v.toLocaleString('en-US')}`}
            helpText="所有曲线均以此金额为第 0 年基准"
            onChange={(v) => {
              setInitialAmount(v);
              setPreset('custom');
            }}
          />
          <SliderControl
            id="sim02-inflation"
            label="年通胀 / 通缩率 π"
            value={inflation}
            min={-0.05}
            max={0.15}
            step={0.005}
            formatValue={(v) => `${v >= 0 ? '+' : ''}${(v * 100).toFixed(1)}%`}
            helpText={inflation < 0 ? '负值 = 通缩（物价下跌、固定债务真实加重）' : '正值 = 通胀（购买力按复利缩水）'}
            onChange={(v) => {
              setInflation(v);
              setPreset('custom');
            }}
          />
          <SliderControl
            id="sim02-nominal"
            label="账户名义年利率 i"
            value={nominalRate}
            min={0}
            max={0.15}
            step={0.005}
            formatValue={(v) => `${(v * 100).toFixed(1)}%`}
            helpText="银行定期存款或固定收益债券的票面利率"
            onChange={(v) => {
              setNominalRate(v);
              setPreset('custom');
            }}
          />
          <SliderControl
            id="sim02-tax"
            label="利息所得税边际税率 τ"
            value={taxRate}
            min={0}
            max={0.45}
            step={0.01}
            formatValue={(v) => `${(v * 100).toFixed(0)}%`}
            helpText={`税法按名义利息征税 → 税后名义利率 ${(afterTax.afterTaxNominal * 100).toFixed(2)}%`}
            onChange={(v) => {
              setTaxRate(v);
              setPreset('custom');
            }}
          />
          <SliderControl
            id="sim02-years"
            label="观察跨度 T（年）"
            value={years}
            min={1}
            max={40}
            step={1}
            formatValue={(v) => `${v} 年`}
            helpText={sim.halfLifeYears ? `按当前通胀，现金购买力每 ${sim.halfLifeYears.toFixed(1)} 年腰斩` : '当前无正通胀侵蚀'}
            onChange={(v) => {
              setYears(v);
              setPreset('custom');
            }}
          />
        </div>

        {/* ZLB Deflation Alert Banner */}
        {isZlbTrap && (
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
              <strong>零利率下限（ZLB）通缩债务螺旋触发！</strong>
              名义利率（{(nominalRate * 100).toFixed(1)}%）贴近 0% 难以继续下调，但 {(inflation * 100).toFixed(1)}% 通缩把借款人的精确实际利率强行顶高到{' '}
              <strong>{fmtSignedPct(fisher.exact, 2)}</strong>（
              <code>
                ({nominalRate.toFixed(3)} - ({inflation.toFixed(3)})) / (1 + ({inflation.toFixed(3)})) = {fmtSignedPct(fisher.exact, 2)}
              </code>
              ）。持有现金看似购买力上涨，但对背负固定房贷或企业债的部门而言，每块钱债务的真实偿付重量都在按复利暴增！
            </div>
          </div>
        )}

        {/* Main Multi-Curve SVG Chart */}
        {viewTab === 'personal' ? (
          <div className="chart-frame">
            <LineChartSvg
              series={personalChart.series}
              horizontalGuides={personalChart.guides}
              yMin={personalChart.yMin}
              yMax={personalChart.yMax}
              yFormat={fmtCurrency}
              xLabels={(idx) => `第${idx}年`}
              ariaLabel="名义账户余额与税前税后及零息现金真实购买力演化曲线"
            />
            <div className="chart-legend">
              <span className="legend-item">
                <span className="legend-swatch" style={{ background: 'var(--ink-muted)' }} />
                税后名义账面余额（期末 {fmtCurrencyExact(lastPt.nominalAccountAfterTax)}）
              </span>
              <span className="legend-item">
                <span className="legend-swatch" style={{ background: 'var(--accent-positive)' }} />
                税前真实购买力（期末 {fmtCurrencyExact(sim.finalRealPreTax)}）
              </span>
              <span className="legend-item">
                <span className="legend-swatch" style={{ background: 'var(--accent-primary)' }} />
                税后真实购买力（期末 {fmtCurrencyExact(sim.finalRealAfterTax)}）
              </span>
              <span className="legend-item">
                <span className="legend-swatch" style={{ background: 'var(--accent-danger)' }} />
                零息现金真实购买力（期末 {fmtCurrencyExact(sim.finalRealCashPower)}）
              </span>
            </div>
          </div>
        ) : (
          <div className="chart-frame">
            <LineChartSvg
              series={regimeChart.series}
              horizontalGuides={regimeChart.guides}
              yMin={regimeChart.yMin}
              yMax={regimeChart.yMax}
              yFormat={fmtCurrency}
              xLabels={(idx) => `第${idx}年`}
              ariaLabel="五种通胀与通缩机制下零息现金购买力跨年对照曲线"
            />
            <div className="chart-legend">
              {regimeComparisons.map((reg) => (
                <span key={reg.id} className="legend-item">
                  <span
                    className="legend-swatch"
                    style={{ background: REGIME_LABELS_ZH[reg.id]?.color ?? 'var(--accent-primary)' }}
                  />
                  {REGIME_LABELS_ZH[reg.id]?.label ?? reg.label}（期末 {fmtCurrency(reg.finalPurchasingPower)}，
                  {fmtSignedPct(reg.realChangePct, 1)}）
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Exact vs Approximate Fisher Equation Callout Strip */}
        <div
          style={{
            border: '1px solid var(--border-strong)',
            background: 'var(--bg-page)',
            borderRadius: 'var(--radius-md)',
            padding: '0.85rem 1rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.6rem',
          }}
        >
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '0.5rem',
            }}
          >
            <span style={{ fontSize: '0.84rem', fontWeight: 700, color: 'var(--ink-primary)' }}>
              精确费雪方程 <code className="mono">r = (i − π) / (1 + π)</code> vs 线性近似{' '}
              <code className="mono">r ≈ i − π</code>
            </span>
            <button
              type="button"
              className={`toggle-chip ${showHighInflationStress ? 'danger-on' : ''}`}
              onClick={() => setShowHighInflationStress((v) => !v)}
            >
              <Flame size={13} />
              <span>{showHighInflationStress ? '收起高通胀误差放大镜' : '测试高通胀误差 (利率50%·通胀40%)'}</span>
            </button>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 190px), 1fr))',
              gap: '0.6rem',
              fontSize: '0.82rem',
            }}
          >
            <div style={{ padding: '0.55rem 0.75rem', background: 'var(--bg-surface)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-subtle)' }}>
              <div style={{ color: 'var(--ink-muted)', fontSize: '0.73rem' }}>当前滑块精确值（税前）</div>
              <div className="mono" style={{ fontWeight: 700, fontSize: '0.98rem', color: 'var(--accent-primary)' }}>
                {fmtSignedPct(fisher.exact, 3)}
              </div>
              <div style={{ color: 'var(--ink-muted)', fontSize: '0.72rem' }}>
                近似 i − π = {fmtSignedPct(fisher.approx, 2)}（偏差 {(fisher.approxError * 100).toFixed(3)} 个百分点）
              </div>
            </div>
            <div style={{ padding: '0.55rem 0.75rem', background: 'var(--bg-surface)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-subtle)' }}>
              <div style={{ color: 'var(--ink-muted)', fontSize: '0.73rem' }}>当前滑块税后精确值</div>
              <div
                className="mono"
                style={{
                  fontWeight: 700,
                  fontSize: '0.98rem',
                  color: afterTax.exact >= 0 ? 'var(--accent-positive)' : 'var(--accent-danger)',
                }}
              >
                {fmtSignedPct(afterTax.exact, 3)}
              </div>
              <div style={{ color: 'var(--ink-muted)', fontSize: '0.72rem' }}>
                近似 i(1−τ) − π = {fmtSignedPct(afterTax.approx, 2)}（偏差 {(afterTax.approxError * 100).toFixed(3)} 个百分点）
              </div>
            </div>
            {showHighInflationStress && (
              <div style={{ padding: '0.55rem 0.75rem', background: 'var(--accent-danger-soft)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--accent-danger-border)' }}>
                <div style={{ color: 'var(--accent-danger)', fontSize: '0.73rem', fontWeight: 700 }}>
                  高通胀崩溃示例：i = 50%, π = 40%
                </div>
                <div className="mono" style={{ fontWeight: 700, fontSize: '0.98rem', color: 'var(--accent-danger)' }}>
                  精确 {fmtSignedPct(highInflationCheck.exact, 2)} vs 近似 {fmtSignedPct(highInflationCheck.approx, 2)}
                </div>
                <div style={{ color: 'var(--ink-secondary)', fontSize: '0.72rem' }}>
                  简单相减高估真实收益 {Math.abs(highInflationCheck.approxError * 100).toFixed(2)} 个百分点！
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Live Metric Cards */}
        <div className="sim-metrics-grid">
          <MetricCard
            label="税前精确实际利率"
            value={fmtSignedPct(fisher.exact, 2)}
            hint={`近似值 ${fmtSignedPct(fisher.approx, 2)}`}
            tone={isZlbTrap ? 'danger' : fisher.exact >= 0 ? 'positive' : 'warning'}
          />
          <MetricCard
            label="税后精确实际利率"
            value={fmtSignedPct(afterTax.exact, 2)}
            hint={`名义利息税多吞噬 ${Math.abs(afterTax.taxInflationWedge * 100).toFixed(2)} 个百分点`}
            tone={afterTax.exact > 0.0001 ? 'positive' : afterTax.exact < -0.0001 ? 'danger' : 'warning'}
          />
          <MetricCard
            label={`${years} 年后零息现金购买力`}
            value={fmtCurrencyExact(sim.finalRealCashPower)}
            hint={`相对初始 ${fmtSignedPct(lastPt.cashRealChangePct, 1)}`}
            tone={lastPt.cashRealChangePct < -0.25 ? 'danger' : lastPt.cashRealChangePct < 0 ? 'warning' : 'neutral'}
          />
          <MetricCard
            label={`${years} 年后税后真实购买力`}
            value={fmtCurrencyExact(sim.finalRealAfterTax)}
            hint={`账面名义余额 ${fmtCurrencyExact(lastPt.nominalAccountAfterTax)}`}
            tone={
              sim.finalRealAfterTax >= initialAmount * 1.05
                ? 'positive'
                : sim.finalRealAfterTax < initialAmount * 0.99
                  ? 'danger'
                  : 'warning'
            }
          />
          <MetricCard
            label="现金购买力腰斩周期"
            value={sim.halfLifeYears ? `${sim.halfLifeYears.toFixed(1)} 年` : isDeflation ? '通缩增重' : '无缩水'}
            hint={`第 ${years} 年物价指数 ${lastPt.priceLevelIndex.toFixed(1)} (基准 100)`}
            tone={sim.halfLifeYears && sim.halfLifeYears < 15 ? 'danger' : 'neutral'}
          />
        </div>

        {/* Dynamic Insight */}
        <div className="sim-insight">
          <strong>实时直觉解读：</strong>
          {insightText}
        </div>

        <ChallengeCard
          courseSlug="money-rates-macro"
          lessonId="lesson-02-inflation-fisher"
          challengeId="ch-02-real-purchasing-power"
          title="闯关任务：跨过通胀与名义税负，30 年实现真实购买力倍增"
          goal="保持观察跨度 T ≥ 30 年且存在真实通胀（π ≥ 2.0%），通过调节账户名义年利率 i、利息税率 τ 或通胀水平，使 30 年后税后真实购买力达到初始本金的 ≥ 2.00 倍（税后精确实际利率 ≥ +2.35%）。"
          isSolved={l02Challenge.isSolved}
          hint="默认 3.5% 名义利率在 20% 税负和 3% 通胀下实际是负回报（缩水到 0.94x）。试着把名义利率 i 提升至 6.0%+，或同时压低税负/通胀摩擦，感受复利正实际利率的威力！"
          insightSummary="想让真实财富在 30 年内翻倍，名义收益必须首先跨过“通胀 + 名义利息税”的双重抽水门：比如在 2% 通胀与 20% 利息税下，6% 的名义利率税后只剩 4.8%，用精确费雪方程折算的实际回报约 +2.75%/年，30 年滚雪球才能稳稳突破 2.25 倍购买力！"
          checklist={l02Challenge.checklist}
          progressLabel={l02Challenge.progressLabel}
          onResetChallenge={handleResetChallenge}
        />
      </div>
    </section>
  );
}
