import { useMemo, useState } from 'react';
import { Calculator, Layers, RotateCcw, Scale, TrendingUp } from 'lucide-react';
import {
  estimateCrowdingOut,
  keynesianMultiplier,
  simulateDebtToGdp,
  type CrowdingOutRegime,
  type ImportBaseConvention,
} from '../math/fiscalDebtDynamics';
import { MetricCard } from '../../../shell/ui/MetricCard';
import { SliderControl } from '../../../shell/ui/SliderControl';
import { LineChartSvg, type ChartSeries } from '../../../shell/ui/SvgChart';
import { ChallengeCard } from '../../../shell/ui/ChallengeCard';
import { evaluateL08Challenge } from '../math/challenges';

type ActiveLabTab = 'debt-dynamics' | 'multiplier-crowding';
type DebtPresetId = 'postwar_dividend' | 'knife_edge' | 'zero_pb_snowball' | 'deficit_snowball' | 'custom';
type MultPresetId = 'table_b6' | 'ex_b3' | 'zlb_2009' | 'high_leakage' | 'custom';

interface DebtPreset {
  id: Exclude<DebtPresetId, 'custom'>;
  label: string;
  d0: number;
  realRate: number;
  realGrowth: number;
  primaryDeficit: number;
}

const DEBT_PRESETS: readonly DebtPreset[] = [
  {
    id: 'postwar_dividend',
    label: '战后红利 r < g (有赤字仍降债)',
    d0: 1.0,
    realRate: 0.01,
    realGrowth: 0.04,
    primaryDeficit: 0.01,
  },
  {
    id: 'knife_edge',
    label: '刀锋平衡 r = g',
    d0: 1.0,
    realRate: 0.03,
    realGrowth: 0.03,
    primaryDeficit: 0.03,
  },
  {
    id: 'zero_pb_snowball',
    label: '零基本赤字滚雪球 r > g (pb=0)',
    d0: 1.0,
    realRate: 0.05,
    realGrowth: 0.02,
    primaryDeficit: 0.0,
  },
  {
    id: 'deficit_snowball',
    label: '赤字叠加滚雪球 r > g',
    d0: 1.0,
    realRate: 0.05,
    realGrowth: 0.02,
    primaryDeficit: 0.03,
  },
];

interface MultPreset {
  id: Exclude<MultPresetId, 'custom'>;
  label: string;
  mpc: number;
  taxRate: number;
  mpi: number;
  importBase: ImportBaseConvention;
  regime: CrowdingOutRegime;
  deficitDelta: number;
  ricardianOffset: number;
}

const MULT_PRESETS: readonly MultPreset[] = [
  {
    id: 'table_b6',
    label: 'OpenStax Table B6 (k=2.13)',
    mpc: 0.9,
    taxRate: 0.3,
    mpi: 0.1,
    importBase: 'pre-tax',
    regime: 'full-employment',
    deficitDelta: 2.0,
    ricardianOffset: 0.3,
  },
  {
    id: 'ex_b3',
    label: 'OpenStax 习题 B3 (k=2.29)',
    mpc: 0.85,
    taxRate: 0.25,
    mpi: 0.1,
    importBase: 'after-tax',
    regime: 'full-employment',
    deficitDelta: 2.0,
    ricardianOffset: 0.3,
  },
  {
    id: 'zlb_2009',
    label: '2009–14 零利率挤出暂停',
    mpc: 0.85,
    taxRate: 0.25,
    mpi: 0.1,
    importBase: 'pre-tax',
    regime: 'recession-zlb',
    deficitDelta: 4.0,
    ricardianOffset: 0.3,
  },
  {
    id: 'high_leakage',
    label: '高储蓄/高进口低乘数',
    mpc: 0.55,
    taxRate: 0.35,
    mpi: 0.2,
    importBase: 'pre-tax',
    regime: 'full-employment',
    deficitDelta: 2.0,
    ricardianOffset: 0.3,
  },
];

function signedPp(v: number, digits = 2): string {
  const s = v > 0 ? '+' : '';
  return `${s}${(v * 100).toFixed(digits)}%`;
}

export function Sim08FiscalDebt() {
  const [activeTab, setActiveTab] = useState<ActiveLabTab>('debt-dynamics');

  // --- Tab A state: Debt/GDP (r vs g) ---
  const [debtPreset, setDebtPreset] = useState<DebtPresetId>('zero_pb_snowball');
  const [d0, setD0] = useState(1.0);
  const [realRate, setRealRate] = useState(0.05);
  const [realGrowth, setRealGrowth] = useState(0.02);
  const [primaryDeficit, setPrimaryDeficit] = useState(0.0);

  // --- Tab B state: Multiplier & Crowding Out ---
  const [multPreset, setMultPreset] = useState<MultPresetId>('table_b6');
  const [mpc, setMpc] = useState(0.9);
  const [taxRate, setTaxRate] = useState(0.3);
  const [mpi, setMpi] = useState(0.1);
  const [importBase, setImportBase] = useState<ImportBaseConvention>('pre-tax');
  const [regime, setRegime] = useState<CrowdingOutRegime>('full-employment');
  const [deficitDelta, setDeficitDelta] = useState(2.0);
  const [ricardianOffset, setRicardianOffset] = useState(0.3);

  const applyDebtPreset = (p: DebtPreset) => {
    setDebtPreset(p.id);
    setD0(p.d0);
    setRealRate(p.realRate);
    setRealGrowth(p.realGrowth);
    setPrimaryDeficit(p.primaryDeficit);
  };

  const applyMultPreset = (p: MultPreset) => {
    setMultPreset(p.id);
    setMpc(p.mpc);
    setTaxRate(p.taxRate);
    setMpi(p.mpi);
    setImportBase(p.importBase);
    setRegime(p.regime);
    setDeficitDelta(p.deficitDelta);
    setRicardianOffset(p.ricardianOffset);
  };

  // Tab A computations
  const debtSim = useMemo(
    () => simulateDebtToGdp(d0, realRate, realGrowth, primaryDeficit, 10),
    [d0, realRate, realGrowth, primaryDeficit],
  );
  const zeroPbBenchmark = useMemo(
    () => simulateDebtToGdp(d0, realRate, realGrowth, 0, 10),
    [d0, realRate, realGrowth],
  );

  const debtChartSeries: ChartSeries[] = useMemo(
    () => [
      {
        id: 'actual-debt',
        label: `当前政策路径 (pb = ${signedPp(primaryDeficit, 1)})`,
        color:
          debtSim.terminalDebtToGdp > d0 + 0.005
            ? 'var(--accent-danger)'
            : debtSim.terminalDebtToGdp < d0 - 0.005
              ? 'var(--accent-positive)'
              : 'var(--accent-primary)',
        values: debtSim.trajectory.map((pt) => pt.debtToGdp * 100),
        strokeWidth: 3,
      },
      {
        id: 'zero-pb',
        label: '纯利息惯性线 (基本预算清零 pb = 0%)',
        color: 'var(--chart-label)',
        values: zeroPbBenchmark.trajectory.map((pt) => pt.debtToGdp * 100),
        strokeWidth: 2,
        dashed: true,
      },
    ],
    [debtSim, zeroPbBenchmark, d0, primaryDeficit],
  );

  const maxDebtY = Math.max(
    140,
    ...debtSim.trajectory.map((pt) => pt.debtToGdp * 100),
    ...zeroPbBenchmark.trajectory.map((pt) => pt.debtToGdp * 100),
  );
  const minDebtY = Math.max(
    0,
    Math.min(
      d0 * 100 - 15,
      ...debtSim.trajectory.map((pt) => pt.debtToGdp * 100),
      ...zeroPbBenchmark.trajectory.map((pt) => pt.debtToGdp * 100),
    ) - 8,
  );

  // Tab B computations
  const multRes = useMemo(
    () => keynesianMultiplier(mpc, taxRate, mpi, importBase, 25),
    [mpc, taxRate, mpi, importBase],
  );
  const crowdRes = useMemo(
    () => estimateCrowdingOut(deficitDelta, regime, ricardianOffset),
    [deficitDelta, regime, ricardianOffset],
  );

  const l08Challenge = useMemo(
    () =>
      evaluateL08Challenge({
        d0,
        realRate,
        realGrowth,
        primaryDeficit,
      }),
    [d0, realRate, realGrowth, primaryDeficit],
  );

  const handleResetChallenge = () => {
    setActiveTab('debt-dynamics');
    applyDebtPreset(DEBT_PRESETS[2]);
  };

  // Custom SVG for cascading multiplier rounds (first 10 rounds)
  const visibleRounds = useMemo(() => multRes.roundByRoundSeries.slice(0, 10), [multRes]);
  const barW = 680;
  const barH = 246;
  const bPad = { top: 28, right: 54, bottom: 38, left: 50 };
  const bPlotW = barW - bPad.left - bPad.right;
  const bPlotH = barH - bPad.top - bPad.bottom;
  const cumCeiling = Math.max(2.5, multRes.multiplier * 1.15);

  const mapBarX = (idx: number) => bPad.left + ((idx + 0.5) / visibleRounds.length) * bPlotW;
  const mapMargY = (val: number) => bPad.top + bPlotH * (1 - Math.max(0, val) / 1.15);
  const mapCumY = (val: number) => bPad.top + bPlotH * (1 - Math.max(0, val) / cumCeiling);

  const cumLinePts = visibleRounds
    .map((pt, idx) => `${mapBarX(idx).toFixed(1)},${mapCumY(pt.cumulativeMultiplier).toFixed(1)}`)
    .join(' ');

  const stabilizingText =
    Math.abs(debtSim.stabilizingPrimaryBalance) < 1e-5
      ? '0.00%（须基本收支平衡）'
      : debtSim.stabilizingPrimaryBalance > 0
        ? `可容忍赤字 ≤ +${(debtSim.stabilizingPrimaryBalance * 100).toFixed(2)}%`
        : `须维持盈余 ≥ ${(Math.abs(debtSim.stabilizingPrimaryBalance) * 100).toFixed(2)}%`;

  const debtInsight = useMemo(() => {
    const d10Pct = (debtSim.terminalDebtToGdp * 100).toFixed(2);
    const delta10 = (debtSim.terminalDebtToGdp - d0) * 100;
    const pbStarPct = (debtSim.stabilizingPrimaryBalance * 100).toFixed(2);

    if (debtSim.regime === 'converging') {
      if (!debtSim.isDebtRatioRising && primaryDeficit > 0) {
        return `破解“有赤字必然越欠越多”的经典反例！因为实际增速 g (${(realGrowth * 100).toFixed(1)}%) 高于实际利率 r (${(realRate * 100).toFixed(1)}%)，即使政府年年维持 +${(primaryDeficit * 100).toFixed(1)}% GDP 的基本赤字，只要不超过稳债上限 +${pbStarPct}% GDP，10 年后债务/GDP 反而从 ${(d0 * 100).toFixed(0)}% 自动降至 ${d10Pct}%！这正是美国二战结束至约 1980 年“连年赤字却大幅降债”的数学真相。`;
      }
      if (debtSim.isDebtRatioRising) {
        return `注意“增长红利也有天花板”：虽然当前仍处于 r < g 良性区，但基本赤字 +${(primaryDeficit * 100).toFixed(1)}% 已经超过本国能免费消化的阈值（+${pbStarPct}% GDP），因此 10 年债务率仍将升至 ${d10Pct}%（长期收敛于稳态 ${debtSim.steadyStateDebtToGdp !== null ? (debtSim.steadyStateDebtToGdp * 100).toFixed(1) : '—'}%）。`;
      }
      return `双重去债通道：实际增速跑赢利率（r < g）叠加基本预算无赤字，债务/GDP 在 10 年内由 ${(d0 * 100).toFixed(0)}% 迅速压降至 ${d10Pct}%（净降 ${Math.abs(delta10).toFixed(2)} 个百分点）。`;
    }

    if (debtSim.regime === 'knife-edge') {
      return `刀锋平衡态（r = g = ${(realRate * 100).toFixed(1)}%）：利息复利与经济增长恰好抵消，此时债务率完全由基本赤字线性累加——每年 ${signedPp(primaryDeficit, 1)} 的基本赤字会在 10 年内精确改变 ${delta10 >= 0 ? '+' : ''}${delta10.toFixed(2)} 个百分点，期末达 ${d10Pct}%。`;
    }

    if (Math.abs(primaryDeficit) < 1e-6) {
      return `震撼人心的“零基本赤字雪球”！在 r = ${(realRate * 100).toFixed(1)}% > g = ${(realGrowth * 100).toFixed(1)}% 下，哪怕政府咬紧牙关把非利息收支做到分文不差（pb = 0%），单靠存量国债的复利雪球，10 年就能把 ${(d0 * 100).toFixed(0)}% 的债务率自动滚到 ${d10Pct}%！想稳住债务率不涨，必须每年硬挤出 ${Math.abs(debtSim.stabilizingPrimaryBalance * 100).toFixed(2)}% GDP 的基本财政盈余。`;
    }

    if (debtSim.isDebtRatioRising) {
      return `高危滚雪球发散区（r > g）：实际利率高出增速 +${(debtSim.rMinusG * 100).toFixed(1)} 个百分点，再叠加基本赤字 ${signedPp(primaryDeficit, 1)}，10 年债务/GDP 飙升至 ${d10Pct}%（暴增 +${delta10.toFixed(2)} 个百分点）。要刹住雪球，政府必须将基本余额至少扭转为盈余 ${Math.abs(debtSim.stabilizingPrimaryBalance * 100).toFixed(2)}% GDP——这也是布鲁金斯报告警告高利率下财政被迫痛苦紧缩或诱发通胀化债的核心算术。`;
    }

    return `痛苦的盈余锁链：尽管 r > g 形成利息逆风，但当前高达 ${Math.abs(primaryDeficit * 100).toFixed(1)}% GDP 的基本财政盈余压过了临界值（${Math.abs(debtSim.stabilizingPrimaryBalance * 100).toFixed(2)}%），勉强把 10 年债务率从 ${(d0 * 100).toFixed(0)}% 压降至 ${d10Pct}%。`;
  }, [debtSim, d0, realRate, realGrowth, primaryDeficit]);

  return (
    <section className="sim-card" aria-label="财政政策与债务动力学双面板模拟器">
      <div className="sim-header">
        <div className="sim-title-group">
          <span className="sim-eyebrow">INTERACTIVE LAB 08 · FISCAL MULTIPLIER &amp; DEBT DYNAMICS</span>
          <h3 className="sim-title">
            {activeTab === 'debt-dynamics'
              ? '实验 A：政府债务/GDP 动力学沙盒（r vs g 滚雪球方程）'
              : '实验 B：凯恩斯开放经济乘数 × 挤出效应与李嘉图抵消计算台'}
          </h3>
        </div>
        <div className="pill-group" role="tablist" aria-label="财政实验室切换">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'debt-dynamics'}
            className={`pill-btn ${activeTab === 'debt-dynamics' ? 'active' : ''}`}
            onClick={() => setActiveTab('debt-dynamics')}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
              <TrendingUp size={14} />
              债务/GDP (r vs g)
            </span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'multiplier-crowding'}
            className={`pill-btn ${activeTab === 'multiplier-crowding' ? 'active' : ''}`}
            onClick={() => setActiveTab('multiplier-crowding')}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
              <Calculator size={14} />
              财政乘数与挤出效应
            </span>
          </button>
        </div>
      </div>

      <div className="sim-body">
        {activeTab === 'debt-dynamics' ? (
          <>
            <div
              style={{
                padding: '0.58rem 0.88rem',
                borderRadius: 'var(--radius-md)',
                background: 'var(--accent-primary-soft)',
                fontSize: '0.82rem',
                color: 'var(--ink-secondary)',
                lineHeight: 1.55,
              }}
            >
              <strong style={{ color: 'var(--accent-primary)' }}>推荐先这样玩：</strong>
              先看默认「零基本赤字滚雪球 r &gt; g (pb=0)」：政府分文不超支，债务率照样 10 年飙到 <code>133.63%</code>；再一键切到「战后红利 r &lt; g (有赤字仍降债)」，亲眼看政府年年跑 <code>+1%</code> 赤字、债务率却照样跌到 <code>83.42%</code>！
            </div>

            {/* Debt presets */}
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.5rem' }}>
              <span
                style={{
                  fontSize: '0.78rem',
                  fontWeight: 600,
                  color: 'var(--ink-muted)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.3rem',
                }}
              >
                <Scale size={14} />
                四种动力学剧本：
              </span>
              <div className="pill-group" role="group" aria-label="债务动力学预设">
                {DEBT_PRESETS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    className={`pill-btn ${debtPreset === p.id ? 'active' : ''}`}
                    onClick={() => applyDebtPreset(p)}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Sliders */}
            <div className="sim-controls-grid">
              <SliderControl
                id="sim08-d0"
                label="初始债务/GDP 比率 d₀"
                value={d0}
                min={0.4}
                max={1.8}
                step={0.05}
                formatValue={(v) => `${(v * 100).toFixed(0)}%`}
                helpText="当前未偿国债总额占名义 GDP 比例"
                onChange={(v) => {
                  setD0(v);
                  setDebtPreset('custom');
                }}
              />
              <SliderControl
                id="sim08-r"
                label="实际平均国债利率 r"
                value={realRate}
                min={-0.02}
                max={0.08}
                step={0.005}
                formatValue={(v) => `${(v * 100).toFixed(1)}%`}
                helpText="扣除通胀后的真实借贷成本（名义债息 − 通胀）"
                onChange={(v) => {
                  setRealRate(v);
                  setDebtPreset('custom');
                }}
              />
              <SliderControl
                id="sim08-g"
                label="实际 GDP 年增速 g"
                value={realGrowth}
                min={-0.02}
                max={0.07}
                step={0.005}
                formatValue={(v) => `${(v * 100).toFixed(1)}%`}
                helpText="经济蛋糕变大的速度（分母稀释引擎）"
                onChange={(v) => {
                  setRealGrowth(v);
                  setDebtPreset('custom');
                }}
              />
              <SliderControl
                id="sim08-pb"
                label="基本赤字率 pb（不含利息支出）"
                value={primaryDeficit}
                min={-0.05}
                max={0.08}
                step={0.005}
                formatValue={(v) =>
                  v > 0
                    ? `赤字 +${(v * 100).toFixed(1)}%`
                    : v < 0
                      ? `盈余 ${(v * 100).toFixed(1)}%`
                      : '收支平衡 0.0%'
                }
                helpText="正数 = 非利息财政赤字；负数 = 增税减支挤出的基本盈余"
                onChange={(v) => {
                  setPrimaryDeficit(v);
                  setDebtPreset('custom');
                }}
              />
            </div>

            {/* 10-Year Debt/GDP Trajectory Chart */}
            <div className="chart-frame">
              <LineChartSvg
                series={debtChartSeries}
                width={720}
                height={265}
                yMin={minDebtY}
                yMax={maxDebtY * 1.07}
                yFormat={(v) => `${v.toFixed(0)}%`}
                xLabels={(idx) => `第${idx}年`}
                horizontalGuides={[
                  {
                    y: d0 * 100,
                    label: `初始债务率 ${(d0 * 100).toFixed(0)}%`,
                    color: 'var(--chart-axis)',
                    dashed: true,
                  },
                ]}
                ariaLabel="10 年期政府债务占 GDP 比率演化轨迹图"
              />
              <div className="chart-legend">
                <span className="legend-item">
                  <span
                    className="legend-swatch"
                    style={{ background: debtChartSeries[0].color }}
                  />
                  当前政策轨迹（10 年终点：{(debtSim.terminalDebtToGdp * 100).toFixed(2)}%）
                </span>
                <span className="legend-item">
                  <span
                    className="legend-swatch"
                    style={{
                      background: 'transparent',
                      borderTop: '2px dashed var(--chart-label)',
                      height: 0,
                    }}
                  />
                  纯利息雪球对照线 pb = 0%（10 年终点：
                  {(zeroPbBenchmark.terminalDebtToGdp * 100).toFixed(2)}%）
                </span>
              </div>
            </div>

            {/* Live Metrics */}
            <div className="sim-metrics-grid">
              <MetricCard
                label="利差与动力学状态 (r − g)"
                value={signedPp(debtSim.rMinusG, 1)}
                hint={
                  debtSim.regime === 'converging'
                    ? 'r < g：增长稀释收敛区'
                    : debtSim.regime === 'knife-edge'
                      ? 'r = g：刀锋中性平衡'
                      : 'r > g：利息复利滚雪球区'
                }
                tone={
                  debtSim.regime === 'converging'
                    ? 'positive'
                    : debtSim.regime === 'knife-edge'
                      ? 'warning'
                      : 'danger'
                }
              />
              <MetricCard
                label="10 年后债务/GDP (d₁₀)"
                value={`${(debtSim.terminalDebtToGdp * 100).toFixed(2)}%`}
                hint={`10 年净变幅 ${debtSim.terminalDebtToGdp >= d0 ? '+' : ''}${((debtSim.terminalDebtToGdp - d0) * 100).toFixed(2)} 个百分点`}
                tone={
                  debtSim.terminalDebtToGdp > d0 + 0.1
                    ? 'danger'
                    : debtSim.terminalDebtToGdp > d0 + 0.005
                      ? 'warning'
                      : 'positive'
                }
              />
              <MetricCard
                label="稳债临界基本余额 (pb*)"
                value={stabilizingText}
                hint="使 Δd = 0 的精确非利息收支红线"
                tone={
                  debtSim.stabilizingPrimaryBalance > 0
                    ? 'positive'
                    : debtSim.stabilizingPrimaryBalance < 0
                      ? 'danger'
                      : 'warning'
                }
              />
              <MetricCard
                label="长期稳态债务率"
                value={
                  debtSim.steadyStateDebtToGdp !== null
                    ? `${(debtSim.steadyStateDebtToGdp * 100).toFixed(1)}%`
                    : '无有限稳态'
                }
                hint={
                  debtSim.steadyStateDebtToGdp !== null
                    ? 'r < g 时长期自动收敛上限'
                    : 'r ≥ g 且未足够盈余则持续发散'
                }
                tone={debtSim.steadyStateDebtToGdp !== null ? 'positive' : 'warning'}
              />
            </div>

            <div className="sim-insight">
              <strong>实时直觉解读：</strong>
              {debtInsight}
            </div>
          </>
        ) : (
          <>
            <div
              style={{
                padding: '0.58rem 0.88rem',
                borderRadius: 'var(--radius-md)',
                background: 'var(--accent-primary-soft)',
                fontSize: '0.82rem',
                color: 'var(--ink-secondary)',
                lineHeight: 1.55,
              }}
            >
              <strong style={{ color: 'var(--accent-primary)' }}>推荐先这样玩：</strong>
              先在「充分就业附近（强挤出）」与「深度衰退 / 零利率下限（挤出暂停）」之间一键切换，观察同样的财政赤字下<strong>长端利率挤出压力</strong>如何断崖变化；再拖动「李嘉图私人储蓄抵消比例 θ」从 30%（实证均值）拉到 100%（理论极限），看利率压力如何彻底归零！
            </div>

            {/* Regime & Convention Controls */}
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '0.75rem',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.45rem' }}>
                <span style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--ink-muted)' }}>
                  宏观经济状态：
                </span>
                <div className="pill-group" role="group" aria-label="挤出效应宏观状态">
                  <button
                    type="button"
                    className={`pill-btn ${regime === 'full-employment' ? 'active' : ''}`}
                    onClick={() => {
                      setRegime('full-employment');
                      setMultPreset('custom');
                    }}
                  >
                    充分就业附近（强挤出）
                  </button>
                  <button
                    type="button"
                    className={`pill-btn ${regime === 'recession-zlb' ? 'active' : ''}`}
                    onClick={() => {
                      setRegime('recession-zlb');
                      setMultPreset('custom');
                    }}
                  >
                    深度衰退 / 零利率下限（挤出暂停）
                  </button>
                </div>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.45rem' }}>
                <span style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--ink-muted)' }}>
                  进口税基口径：
                </span>
                <div className="pill-group" role="group" aria-label="OpenStax Appendix B 进口口径">
                  <button
                    type="button"
                    className={`pill-btn ${importBase === 'pre-tax' ? 'active' : ''}`}
                    onClick={() => {
                      setImportBase('pre-tax');
                      setMultPreset('custom');
                    }}
                  >
                    按税前收入算进口 (Table B6)
                  </button>
                  <button
                    type="button"
                    className={`pill-btn ${importBase === 'after-tax' ? 'active' : ''}`}
                    onClick={() => {
                      setImportBase('after-tax');
                      setMultPreset('custom');
                    }}
                  >
                    按税后收入算进口 (习题 B3)
                  </button>
                </div>
              </div>
            </div>

            {/* Multiplier Presets */}
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.5rem' }}>
              <span
                style={{
                  fontSize: '0.78rem',
                  fontWeight: 600,
                  color: 'var(--ink-muted)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.3rem',
                }}
              >
                <Layers size={14} />
                教材算例预设：
              </span>
              <div className="pill-group" role="group" aria-label="财政乘数预设">
                {MULT_PRESETS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    className={`pill-btn ${multPreset === p.id ? 'active' : ''}`}
                    onClick={() => applyMultPreset(p)}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => applyMultPreset(MULT_PRESETS[0])}
              >
                <RotateCcw size={13} />
                <span>重置</span>
              </button>
            </div>

            {/* Sliders */}
            <div className="sim-controls-grid">
              <SliderControl
                id="sim08-mpc"
                label="边际消费倾向 MPC"
                value={mpc}
                min={0.4}
                max={0.95}
                step={0.05}
                formatValue={(v) => v.toFixed(2)}
                helpText="每增 $1 税后收入中用于消费的比例（余下流入储蓄）"
                onChange={(v) => {
                  setMpc(v);
                  setMultPreset('custom');
                }}
              />
              <SliderControl
                id="sim08-tax"
                label="边际税率 t"
                value={taxRate}
                min={0.1}
                max={0.45}
                step={0.05}
                formatValue={(v) => `${(v * 100).toFixed(0)}%`}
                helpText="税收自动稳定器：税率越高，漏出越多、乘数越小"
                onChange={(v) => {
                  setTaxRate(v);
                  setMultPreset('custom');
                }}
              />
              <SliderControl
                id="sim08-mpi"
                label="边际进口倾向 MPI"
                value={mpi}
                min={0.0}
                max={0.3}
                step={0.02}
                formatValue={(v) => v.toFixed(2)}
                helpText="花在进口商品上的钱漏出到国外，不计入本国 GDP"
                onChange={(v) => {
                  setMpi(v);
                  setMultPreset('custom');
                }}
              />
              <SliderControl
                id="sim08-deficit"
                label="新增财政赤字 Δ赤字 (% GDP)"
                value={deficitDelta}
                min={0.5}
                max={6.0}
                step={0.5}
                formatValue={(v) => `+${v.toFixed(1)}% GDP`}
                helpText="用于测算国债发行对长端利率与净投资的挤出压力"
                onChange={(v) => {
                  setDeficitDelta(v);
                  setMultPreset('custom');
                }}
              />
              <SliderControl
                id="sim08-ricardian"
                label="李嘉图私人储蓄抵消比例 θ"
                value={ricardianOffset}
                min={0.0}
                max={1.0}
                step={0.05}
                formatValue={(v) => `${(v * 100).toFixed(0)}%`}
                helpText="美国与世行实证均值约 30%；100% 为理论完全等价极限"
                onChange={(v) => {
                  setRicardianOffset(v);
                  setMultPreset('custom');
                }}
              />
            </div>

            {/* Round-by-Round Cascading Multiplier Bars + Cumulative Convergence Line */}
            <div className="chart-frame">
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  justifyContent: 'space-between',
                  alignItems: 'baseline',
                  marginBottom: '0.3rem',
                  gap: '0.5rem',
                }}
              >
                <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--ink-primary)' }}>
                  每 $1 初始政府支出引发的前 10 轮连锁再消费（柱状）与累计乘数收敛（折线）
                </span>
                <span className="mono" style={{ fontSize: '0.76rem', color: 'var(--accent-primary)' }}>
                  b = {multRes.spendingSlope.toFixed(4)} → 理论上限 k = {multRes.multiplier.toFixed(2)}x
                </span>
              </div>

              {multRes.spendingSlope < 0 && (
                <div
                  role="alert"
                  style={{
                    marginBottom: '0.65rem',
                    padding: '0.55rem 0.8rem',
                    borderRadius: 'var(--radius-sm)',
                    background: 'var(--accent-warning-soft)',
                    border: '1px solid var(--accent-warning-border)',
                    color: 'var(--accent-warning)',
                    fontSize: '0.79rem',
                    lineHeight: 1.5,
                  }}
                >
                  <strong>参数边界提示：</strong>当前税前口径下边际进口倾向 MPI ({(mpi * 100).toFixed(0)}%) 超过了税后消费倾向 MPC·(1−t) ({(mpc * (1 - taxRate) * 100).toFixed(1)}%)，使国内再支出斜率 <code>b = {multRes.spendingSlope.toFixed(3)} &lt; 0</code>（漏出率超 100%、级数正负震荡且 <code>k &lt; 1</code>）。现实宏观口径通常须满足 <code>MPI ≤ MPC·(1−t)</code> 或切换至税后口径。
                </div>
              )}

              <svg
                className="chart-svg"
                viewBox={`0 0 ${barW} ${barH}`}
                role="img"
                aria-label="凯恩斯乘数逐轮支出递减柱状图与累计乘数收敛曲线"
              >
                {/* Right-axis cumulative grid & ceiling */}
                {[0, 0.25, 0.5, 0.75, 1].map((frac, idx) => {
                  const val = frac * cumCeiling;
                  const y = mapCumY(val);
                  return (
                    <g key={idx}>
                      <line
                        x1={bPad.left}
                        y1={y}
                        x2={barW - bPad.right}
                        y2={y}
                        stroke="var(--chart-grid)"
                        strokeWidth={1}
                      />
                      <text
                        x={barW - bPad.right + 6}
                        y={y + 3.5}
                        textAnchor="start"
                        fontSize={10}
                        fill="var(--accent-positive)"
                        fontFamily="var(--font-mono)"
                      >
                        {val.toFixed(1)}x
                      </text>
                    </g>
                  );
                })}

                {/* Left-axis labels for single-round marginal bar ($0 to $1.00) */}
                {[0, 0.5, 1.0].map((v) => (
                  <text
                    key={v}
                    x={bPad.left - 7}
                    y={mapMargY(v) + 3.5}
                    textAnchor="end"
                    fontSize={10}
                    fill="var(--accent-primary)"
                    fontFamily="var(--font-mono)"
                  >
                    ${v.toFixed(1)}
                  </text>
                ))}

                {/* Analytical asymptote k */}
                <line
                  x1={bPad.left}
                  y1={mapCumY(multRes.multiplier)}
                  x2={barW - bPad.right}
                  y2={mapCumY(multRes.multiplier)}
                  stroke="var(--accent-positive)"
                  strokeWidth={1.3}
                  strokeDasharray="5 4"
                />
                <text
                  x={barW - bPad.right - 4}
                  y={Math.max(bPad.top + 11, mapCumY(multRes.multiplier) - 5)}
                  textAnchor="end"
                  fontSize={10}
                  fontWeight={700}
                  fill="var(--accent-positive)"
                  fontFamily="var(--font-mono)"
                >
                  解析收敛上限 k = {multRes.multiplier.toFixed(2)}x
                </text>

                {/* Bars for marginal round spending */}
                {visibleRounds.map((pt, idx) => {
                  const cx = mapBarX(idx);
                  const slot = bPlotW / visibleRounds.length;
                  const w = Math.min(34, slot * 0.58);
                  const yTop = mapMargY(pt.marginalSpending);
                  const h = Math.max(2, bPad.top + bPlotH - yTop);
                  return (
                    <g key={pt.round}>
                      <rect
                        x={cx - w / 2}
                        y={yTop}
                        width={w}
                        height={h}
                        rx={4}
                        fill={pt.marginalSpending < 0 ? 'var(--accent-warning)' : 'var(--accent-primary)'}
                        fillOpacity={pt.marginalSpending < 0 ? 0.55 : 0.78}
                      />
                      {idx < 6 && (
                        <text
                          x={cx}
                          y={Math.max(bPad.top + 10, yTop - 4)}
                          textAnchor="middle"
                          fontSize={9.2}
                          fontWeight={600}
                          fill={pt.marginalSpending < 0 ? 'var(--accent-warning)' : 'var(--accent-primary)'}
                          fontFamily="var(--font-mono)"
                        >
                          {pt.marginalSpending < 0
                            ? `-$${Math.abs(pt.marginalSpending).toFixed(2)}`
                            : `$${pt.marginalSpending.toFixed(2)}`}
                        </text>
                      )}
                      <text
                        x={cx}
                        y={barH - 12}
                        textAnchor="middle"
                        fontSize={10}
                        fill="var(--chart-label)"
                        fontFamily="var(--font-sans)"
                      >
                        第{pt.round}轮
                      </text>
                    </g>
                  );
                })}

                {/* Cumulative multiplier polyline */}
                <polyline
                  fill="none"
                  stroke="var(--accent-positive)"
                  strokeWidth={2.6}
                  strokeLinejoin="round"
                  strokeLinecap="round"
                  points={cumLinePts}
                />
                {visibleRounds.map((pt, idx) => (
                  <circle
                    key={`c-${pt.round}`}
                    cx={mapBarX(idx)}
                    cy={mapCumY(pt.cumulativeMultiplier)}
                    r={3.5}
                    fill="var(--chart-surface)"
                    stroke="var(--accent-positive)"
                    strokeWidth={2}
                  />
                ))}

                {/* Axis baseline */}
                <line
                  x1={bPad.left}
                  y1={bPad.top + bPlotH}
                  x2={barW - bPad.right}
                  y2={bPad.top + bPlotH}
                  stroke="var(--chart-axis)"
                  strokeWidth={1}
                />
              </svg>

              <div className="chart-legend">
                <span className="legend-item">
                  <span className="legend-swatch" style={{ background: 'var(--accent-primary)', height: 8 }} />
                  左轴：当轮新增支出（每轮乘以国内再支出斜率 b = {multRes.spendingSlope.toFixed(3)}）
                </span>
                <span className="legend-item">
                  <span className="legend-swatch" style={{ background: 'var(--accent-positive)' }} />
                  右轴：累计乘数（25 轮级数和 {multRes.seriesSum.toFixed(2)}x → 精确解{' '}
                  {multRes.multiplier.toFixed(2)}x）
                </span>
              </div>
            </div>

            {/* Live Metrics */}
            <div className="sim-metrics-grid">
              <MetricCard
                label="开放经济支出乘数 k"
                value={`${multRes.multiplier.toFixed(2)}x`}
                hint={`总漏出率 F = 1 − b = ${(multRes.totalLeakageRate * 100).toFixed(1)}%（税+储蓄+进口）`}
                tone="neutral"
              />
              <MetricCard
                label="填补 $100 缺口需政府支出"
                value={`$${multRes.requiredDeltaG(100).toFixed(1)}`}
                hint="固定价格理想上限（未扣通胀与利率阻尼）"
                tone="positive"
              />
              <MetricCard
                label="长端利率挤出上行压力"
                value={`+${crowdRes.ratePressurePp.low.toFixed(2)} ~ +${crowdRes.ratePressurePp.high.toFixed(2)} 百分点`}
                hint={
                  regime === 'full-employment'
                    ? '充分就业基准：每 +1% 赤字约推高 0.5–1.0 个百分点'
                    : '衰退 / 零利率下限 (ZLB)：央行宽松配合使挤出暂停'
                }
                tone={
                  crowdRes.ratePressurePp.mid >= 1.0
                    ? 'danger'
                    : crowdRes.ratePressurePp.mid >= 0.35
                      ? 'warning'
                      : 'positive'
                }
              />
              <MetricCard
                label="李嘉图储蓄抵消 vs 净投资压力"
                value={`抵消 ${crowdRes.privateSavingOffsetPctGdp.toFixed(2)}% GDP`}
                hint={`未抵消借贷占美国净新增投资(~8% GDP)的 ${crowdRes.unoffsetDeficitShareOfNetInvestmentPct.toFixed(1)}%`}
                tone={
                  crowdRes.unoffsetDeficitShareOfNetInvestmentPct >= 30 &&
                  regime === 'full-employment'
                    ? 'warning'
                    : 'neutral'
                }
              />
            </div>

            <div className="sim-insight">
              <strong>货币—财政协同解读：</strong>
              {crowdRes.mechanismSummary} 在当前参数下，政府每增发 <code>+{deficitDelta.toFixed(1)}% GDP</code> 赤字，居民预防性增储抵消约{' '}
              <code>{crowdRes.privateSavingOffsetPctGdp.toFixed(2)}% GDP</code>（<code>{(ricardianOffset * 100).toFixed(0)}%</code> 李嘉图抵消），净国民储蓄变动{' '}
              <code>{crowdRes.netNationalSavingShockPctGdp.toFixed(2)}% GDP</code>。别忘了高乘数也是把双刃剑：乘数越高，政府刺激威力越大，但一旦私人投资或出口暴跌，经济衰退也会被同倍放大！
            </div>
          </>
        )}

        {activeTab === 'multiplier-crowding' && (
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setActiveTab('debt-dynamics')}
            >
              切回「债务/GDP (r vs g)」调节闯关参数
            </button>
          </div>
        )}

        <ChallengeCard
          courseSlug="money-rates-macro"
          lessonId="lesson-08-fiscal-debt"
          challengeId="ch-08-fiscal-snowball-tame"
          title="闯关任务：驯服国债滚雪球，在 r < g 下压降债务/GDP"
          goal="在「债务/GDP (r vs g)」面板中保持初始债务率 d₀ ≥ 100%，通过调节实际利率 r、实际增速 g 与基本财政余额 pb，实现长期收敛区间（r < g）并使 10 年后债务/GDP 净下降 ≥ 10 个百分点。"
          isSolved={l08Challenge.isSolved}
          hint="默认剧本处于 r=5% > g=2% 发散滚雪球区，10 年后债务率飙至 133.6%。试着降低实际利率 r 或提高实际增速 g 使 r < g（或点击「战后红利 r < g (有赤字仍降债)」预设），并控制基本赤字低于稳债上限 pb*。"
          insightSummary="二战后至 1980 年美国之所以能“连年有财政赤字却持续降低债务/GDP”，靠的不是年年紧缩零赤字，而是实际经济增速 g 跑赢实际利率 r（形成分母稀释红利）。一旦进入 r > g 高息逆风期，即便把基本赤字砍到 0%，存量债务的复利雪球也会自动滚大。"
          checklist={l08Challenge.checklist}
          progressLabel={l08Challenge.progressLabel}
          onResetChallenge={handleResetChallenge}
        />
      </div>
    </section>
  );
}
