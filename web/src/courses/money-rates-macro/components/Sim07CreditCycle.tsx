import { useMemo, useState } from 'react';
import { Flame, GitFork, RotateCcw, TrendingDown } from 'lucide-react';
import {
  simulateCreditCyclePath,
  type CreditCycleParams,
  type CreditCycleSimulationResult,
} from '../math/creditCycle';
import { MetricCard } from '../../../shell/ui/MetricCard';
import { SliderControl } from '../../../shell/ui/SliderControl';
import { LineChartSvg, type ChartSeries } from '../../../shell/ui/SvgChart';
import { ChallengeCard } from '../../../shell/ui/ChallengeCard';
import { evaluateL07Challenge } from '../math/challenges';

type CreditPresetId = 'debt_deflation_trap' | 'severe_spiral' | 'moderate_cycle' | 'rate_spike' | 'custom';

interface CreditPreset {
  id: Exclude<CreditPresetId, 'custom'>;
  label: string;
  params: {
    boomDebtGrowth: number;
    boomIncomeGrowth: number;
    shockedRate: number;
    hardDebtGrowth: number;
    hardIncomeGrowth: number;
    softIncomeGrowth: number;
  };
}

const CREDIT_PRESETS: readonly CreditPreset[] = [
  {
    id: 'debt_deflation_trap',
    label: '债务通缩零去杠杆陷阱 (-5%债/-5%收)',
    params: {
      boomDebtGrowth: 0.15,
      boomIncomeGrowth: 0.04,
      shockedRate: 0.07,
      hardDebtGrowth: -0.05,
      hardIncomeGrowth: -0.05,
      softIncomeGrowth: 0.06,
    },
  },
  {
    id: 'severe_spiral',
    label: '收入暴跌踩踏 (越还债比率越高)',
    params: {
      boomDebtGrowth: 0.15,
      boomIncomeGrowth: 0.04,
      shockedRate: 0.075,
      hardDebtGrowth: -0.04,
      hardIncomeGrowth: -0.09,
      softIncomeGrowth: 0.06,
    },
  },
  {
    id: 'rate_spike',
    label: '激进加息冲击 (3% → 9%)',
    params: {
      boomDebtGrowth: 0.16,
      boomIncomeGrowth: 0.04,
      shockedRate: 0.09,
      hardDebtGrowth: -0.05,
      hardIncomeGrowth: -0.05,
      softIncomeGrowth: 0.06,
    },
  },
  {
    id: 'moderate_cycle',
    label: '克制加杠杆 + 温和紧缩',
    params: {
      boomDebtGrowth: 0.07,
      boomIncomeGrowth: 0.05,
      shockedRate: 0.05,
      hardDebtGrowth: -0.03,
      hardIncomeGrowth: -0.01,
      softIncomeGrowth: 0.06,
    },
  },
];

function pct(v: number, digits = 1): string {
  return `${(v * 100).toFixed(digits)}%`;
}

function signedPct(v: number, digits = 0): string {
  const s = v > 0 ? '+' : '';
  return `${s}${(v * 100).toFixed(digits)}%`;
}

function buildCreditInsight(sim: CreditCycleSimulationResult): string {
  const { params, peakRateShock, summary } = sim;
  const peakDtiPct = (summary.peakDti * 100).toFixed(2);
  const hardEndDtiPct = (summary.hardTerminalDti * 100).toFixed(2);
  const softEndDtiPct = (summary.softTerminalDti * 100).toFixed(2);

  if (summary.isDeflationaryDebtTrap) {
    const exactLock = Math.abs(params.hardDebtGrowth - params.hardIncomeGrowth) < 1e-6;
    if (exactLock) {
      return `债务通缩零去杠杆陷阱触发！前 5 年信用狂欢把债务/收入比从 80.0% 推高至 ${peakDtiPct}%；第 5 年加息把偿债负担率（DSR）瞬间从 ${pct(peakRateShock.beforeRateHike.dsr)} 挤压至 ${pct(peakRateShock.afterRateHike.dsr)}（暴跳 +${peakRateShock.dsrJumpPp.toFixed(2)} 个百分点）。进入硬去杠杆后，全社会每年拼命压缩 ${Math.abs(params.hardDebtGrowth * 100).toFixed(0)}% 债务、累计销毁 ${summary.hardBroadMoneyDestroyed.toFixed(1)} 单位广义货币，但“还贷即毁币”同步抽干总支出、令名义收入也跌 ${Math.abs(params.hardIncomeGrowth * 100).toFixed(0)}%——分子分母同速萎缩，5 年苦撑下来债务率死锁在 ${hardEndDtiPct}% 纹丝不动！反观绿色软着陆路径，靠名义收入增速（${signedPct(params.softIncomeGrowth)}）跑赢债务增速（+1%），债务率平缓回落至 ${softEndDtiPct}%。`;
    }
    return `恶性债务通缩螺旋（越还债，杠杆率反而越高）！硬去杠杆期间虽然每年削减债务 ${Math.abs(params.hardDebtGrowth * 100).toFixed(0)}%（累计销毁广义货币 ${summary.hardBroadMoneyDestroyed.toFixed(1)}），但全社会缩减开支令名义收入暴跌 ${Math.abs(params.hardIncomeGrowth * 100).toFixed(0)}%/年——分母塌得比分子更快，债务/收入比从顶点 ${peakDtiPct}% 逆势飙升至 ${hardEndDtiPct}%！这就是为什么个体“勒紧裤腰带还钱”在全社会同时执行时会演变成宏观灾难。`;
  }

  if (summary.hardTerminalDti < summary.peakDti) {
    return `可控去杠杆区间：当前硬去杠杆路径中，债务压降速度（${signedPct(params.hardDebtGrowth)}）快于名义收入下滑（${signedPct(params.hardIncomeGrowth)}），债务/收入比由顶点 ${peakDtiPct}% 降至 ${hardEndDtiPct}%，但仍需承受 ${summary.hardBroadMoneyDestroyed.toFixed(1)} 单位广义货币收缩与高利率 DSR 压力（${pct(summary.hardTerminalDsr)}）。对比绿色软着陆路径（终点 D/Y ${softEndDtiPct}%、DSR ${pct(summary.softTerminalDsr)}），维持温和名义收入增长仍是化解存量杠杆成本最低的路径。`;
  }

  return `当前繁荣期加杠杆相对温和（顶点债务/收入比 ${peakDtiPct}%），加息冲击令 DSR 变动 +${peakRateShock.dsrJumpPp.toFixed(2)} 个百分点。试着点击「债务通缩零去杠杆陷阱 (-5%债/-5%收)」或拉高繁荣期债务增速至 +15%，亲眼见证高杠杆叠加还贷毁币如何锁死整个经济体！`;
}

export function Sim07CreditCycle() {
  const [preset, setPreset] = useState<CreditPresetId>('debt_deflation_trap');
  const [boomDebtGrowth, setBoomDebtGrowth] = useState(0.15);
  const [boomIncomeGrowth, setBoomIncomeGrowth] = useState(0.04);
  const [shockedRate, setShockedRate] = useState(0.07);
  const [hardDebtGrowth, setHardDebtGrowth] = useState(-0.05);
  const [hardIncomeGrowth, setHardIncomeGrowth] = useState(-0.05);
  const [softIncomeGrowth, setSoftIncomeGrowth] = useState(0.06);

  const applyPreset = (p: CreditPreset) => {
    setPreset(p.id);
    setBoomDebtGrowth(p.params.boomDebtGrowth);
    setBoomIncomeGrowth(p.params.boomIncomeGrowth);
    setShockedRate(p.params.shockedRate);
    setHardDebtGrowth(p.params.hardDebtGrowth);
    setHardIncomeGrowth(p.params.hardIncomeGrowth);
    setSoftIncomeGrowth(p.params.softIncomeGrowth);
  };

  const simParams: CreditCycleParams = useMemo(
    () => ({
      initialDebt: 80,
      initialIncome: 100,
      boomYears: 5,
      boomDebtGrowth,
      boomIncomeGrowth,
      initialRate: 0.03,
      shockedRate,
      amortRate: 0.05,
      deleverageYears: 5,
      hardDebtGrowth,
      hardIncomeGrowth,
      hardRate: shockedRate,
      softDebtGrowth: 0.01,
      softIncomeGrowth,
      softRate: 0.04,
    }),
    [
      boomDebtGrowth,
      boomIncomeGrowth,
      shockedRate,
      hardDebtGrowth,
      hardIncomeGrowth,
      softIncomeGrowth,
    ],
  );

  const sim = useMemo(() => simulateCreditCyclePath(simParams), [simParams]);

  const l07Challenge = useMemo(() => evaluateL07Challenge(simParams), [simParams]);

  const handleResetChallenge = () => {
    applyPreset(CREDIT_PRESETS[0]);
  };

  const dtiSeries: ChartSeries[] = useMemo(
    () => [
      {
        id: 'hard-dti',
        label: '通缩硬去杠杆',
        color: 'var(--accent-danger)',
        values: sim.hardDeleveragingPath.map((pt) => pt.debtToIncome * 100),
        strokeWidth: 2.8,
      },
      {
        id: 'soft-dti',
        label: '名义增长软着陆',
        color: 'var(--accent-positive)',
        values: sim.softDeleveragingPath.map((pt) => pt.debtToIncome * 100),
        strokeWidth: 2.8,
      },
    ],
    [sim],
  );

  // For DSR chart, show pre-shock trajectory through year 5, and post-shock trajectories years 6-10;
  // also add a dashed reference at peakDsrPostShock so the year-5 rate-hike jump is unmistakable!
  const dsrSeries: ChartSeries[] = useMemo(
    () => [
      {
        id: 'hard-dsr',
        label: '硬去杠杆 DSR（高息挤压）',
        color: 'var(--accent-danger)',
        values: sim.hardDeleveragingPath.map((pt) => pt.dsr * 100),
        strokeWidth: 2.8,
      },
      {
        id: 'soft-dsr',
        label: '软着陆 DSR（利率回落至 4%）',
        color: 'var(--accent-positive)',
        values: sim.softDeleveragingPath.map((pt) => pt.dsr * 100),
        strokeWidth: 2.8,
      },
    ],
    [sim],
  );

  const boomMoneyCreated = sim.boomPath[sim.boomPath.length - 1].cumulativeMoneyDelta;
  const maxDtiVal = Math.max(
    145,
    ...sim.hardDeleveragingPath.map((p) => p.debtToIncome * 100),
    ...sim.softDeleveragingPath.map((p) => p.debtToIncome * 100),
  );
  const maxDsrVal = Math.max(
    18,
    sim.peakRateShock.afterRateHike.dsr * 100,
    ...sim.hardDeleveragingPath.map((p) => p.dsr * 100),
    ...sim.softDeleveragingPath.map((p) => p.dsr * 100),
  );

  return (
    <section className="sim-card" aria-label="信用周期与去杠杆沙盘模拟器">
      <div className="sim-header">
        <div className="sim-title-group">
          <span className="sim-eyebrow">INTERACTIVE LAB 07 · ENDOGENOUS CREDIT CYCLE</span>
          <h3 className="sim-title">信用扩张 → 加息 DSR 挤压 → 两种去杠杆结局沙盘</h3>
        </div>
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={() => applyPreset(CREDIT_PRESETS[0])}
        >
          <RotateCcw size={14} />
          <span>恢复债务通缩基准</span>
        </button>
      </div>

      <div className="sim-body">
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
          先观察默认剧本「债务通缩零去杠杆陷阱 (-5%债/-5%收)」：第 0–5 年信贷以 <code>+15%/年</code> 狂飙（借钱造币）、第 5 年加息至 <code>7%</code> 瞬间引爆 DSR；随后红线每年硬还 <code>-5%</code> 债却撞上收入同跌 <code>-5%</code>，看债务率怎么死锁在 <code>132.26%</code>！再点击「收入暴跌踩踏 (越还债比率越高)」，看全社会“越还债、杠杆率反飙升”的悖论。
        </div>

        {/* Preset chips */}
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
            <GitFork size={14} />
            典型周期剧本：
          </span>
          <div className="pill-group" role="group" aria-label="信用周期预设场景">
            {CREDIT_PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                className={`pill-btn ${preset === p.id ? 'active' : ''}`}
                onClick={() => applyPreset(p)}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        {/* Sliders */}
        <div className="sim-controls-grid">
          <SliderControl
            id="sim07-boom-debt"
            label="繁荣期债务年增速 (Y0–Y5)"
            value={boomDebtGrowth}
            min={0.04}
            max={0.22}
            step={0.01}
            formatValue={(v) => signedPct(v, 0)}
            helpText="银行集体放贷直接创造新存款（广义货币）"
            onChange={(v) => {
              setBoomDebtGrowth(v);
              setPreset('custom');
            }}
          />
          <SliderControl
            id="sim07-boom-income"
            label="繁荣期名义收入年增速 (Y0–Y5)"
            value={boomIncomeGrowth}
            min={0.01}
            max={0.1}
            step={0.01}
            formatValue={(v) => signedPct(v, 0)}
            helpText="初始 D₀=80, Y₀=100（D/Y=80%），低利率 i=3%"
            onChange={(v) => {
              setBoomIncomeGrowth(v);
              setPreset('custom');
            }}
          />
          <SliderControl
            id="sim07-rate-shock"
            label="第 5 年加息冲击利率 (3% → 升至)"
            value={shockedRate}
            min={0.03}
            max={0.1}
            step={0.005}
            formatValue={(v) => `${(v * 100).toFixed(1)}%`}
            helpText="假设每年按合同须还 5% 本金，加息瞬间放大还债占收入比例 (DSR)"
            onChange={(v) => {
              setShockedRate(v);
              setPreset('custom');
            }}
          />
          <SliderControl
            id="sim07-hard-debt"
            label="红线硬去杠杆：每年压缩债务"
            value={hardDebtGrowth}
            min={-0.12}
            max={0.0}
            step={0.01}
            formatValue={(v) => signedPct(v, 0)}
            helpText="还贷按复式记账同步销毁等额银行存款（广义货币）"
            onChange={(v) => {
              setHardDebtGrowth(v);
              setPreset('custom');
            }}
          />
          <SliderControl
            id="sim07-hard-income"
            label="红线硬去杠杆：名义收入年变化"
            value={hardIncomeGrowth}
            min={-0.12}
            max={0.04}
            step={0.01}
            formatValue={(v) => signedPct(v, 0)}
            helpText="当收入跌幅 ≥ 债务压降幅时触发债务通缩死锁"
            onChange={(v) => {
              setHardIncomeGrowth(v);
              setPreset('custom');
            }}
          />
          <SliderControl
            id="sim07-soft-income"
            label="绿线软着陆：名义收入年增速"
            value={softIncomeGrowth}
            min={0.02}
            max={0.1}
            step={0.01}
            formatValue={(v) => signedPct(v, 0)}
            helpText="对照组：债务微增 +1%/年、利率缓降至 4%"
            onChange={(v) => {
              setSoftIncomeGrowth(v);
              setPreset('custom');
            }}
          />
        </div>

        {/* Dual Side-by-Side Trajectory Charts */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))',
            gap: '0.85rem',
          }}
        >
          <div className="chart-frame">
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'baseline',
                marginBottom: '0.25rem',
              }}
            >
              <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--ink-primary)' }}>
                A. 债务/收入比（D/Y）十年演进轨迹
              </span>
              <span className="mono" style={{ fontSize: '0.74rem', color: 'var(--ink-muted)' }}>
                峰值 {(sim.summary.peakDti * 100).toFixed(1)}%
              </span>
            </div>
            <LineChartSvg
              series={dtiSeries}
              width={420}
              height={245}
              yMin={60}
              yMax={maxDtiVal * 1.08}
              yFormat={(v) => `${v.toFixed(0)}%`}
              xLabels={(idx) => `第${idx}年`}
              horizontalGuides={[
                {
                  y: sim.summary.peakDti * 100,
                  label: `第5年峰值 ${(sim.summary.peakDti * 100).toFixed(1)}%`,
                  color: 'var(--accent-warning)',
                  dashed: true,
                },
              ]}
              verticalGuides={[{ xIndex: 5, label: '加息拐点', color: 'var(--accent-warning)' }]}
              shadedRegion={{
                startIndex: 5,
                endIndex: 10,
                color: 'rgba(190, 18, 60, 0.045)',
                label: '去杠杆分叉期 (Y5–Y10)',
              }}
              ariaLabel="通缩硬去杠杆与名义增长软着陆的债务收入比对比曲线"
            />
            <div className="chart-legend">
              <span className="legend-item">
                <span className="legend-swatch" style={{ background: 'var(--accent-danger)' }} />
                通缩硬去杠杆（终点 {(sim.summary.hardTerminalDti * 100).toFixed(1)}%）
              </span>
              <span className="legend-item">
                <span className="legend-swatch" style={{ background: 'var(--accent-positive)' }} />
                名义增长软着陆（终点 {(sim.summary.softTerminalDti * 100).toFixed(1)}%）
              </span>
            </div>
          </div>

          <div className="chart-frame">
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'baseline',
                marginBottom: '0.25rem',
              }}
            >
              <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--ink-primary)' }}>
                B. 偿债负担率（DSR = 每年还本付息 / 收入）
              </span>
              <span className="mono" style={{ fontSize: '0.74rem', color: 'var(--accent-danger)' }}>
                加息跳升 +{sim.peakRateShock.dsrJumpPp.toFixed(2)} 个百分点
              </span>
            </div>
            <LineChartSvg
              series={dsrSeries}
              width={420}
              height={245}
              yMin={0}
              yMax={maxDsrVal * 1.15}
              yFormat={(v) => `${v.toFixed(0)}%`}
              xLabels={(idx) => `第${idx}年`}
              horizontalGuides={[
                {
                  y: sim.peakRateShock.afterRateHike.dsr * 100,
                  label: `加息瞬时 DSR ${(sim.peakRateShock.afterRateHike.dsr * 100).toFixed(1)}%`,
                  color: 'var(--accent-danger)',
                  dashed: true,
                },
              ]}
              verticalGuides={[{ xIndex: 5, label: '加息引爆', color: 'var(--accent-warning)' }]}
              shadedRegion={{
                startIndex: 5,
                endIndex: 10,
                color: 'rgba(180, 83, 9, 0.045)',
                label: '高息挤压 vs 温和缓释',
              }}
              ariaLabel="加息冲击与两种去杠杆路径下的偿债负担率 DSR 对比曲线"
            />
            <div className="chart-legend">
              <span className="legend-item">
                <span className="legend-swatch" style={{ background: 'var(--accent-danger)' }} />
                硬去杠杆 DSR（终点 {pct(sim.summary.hardTerminalDsr)}）
              </span>
              <span className="legend-item">
                <span className="legend-swatch" style={{ background: 'var(--accent-positive)' }} />
                软着陆 DSR（终点 {pct(sim.summary.softTerminalDsr)}）
              </span>
            </div>
          </div>
        </div>

        {/* Broad Money Creation vs Destruction Strip */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))',
            gap: '0.65rem',
            padding: '0.75rem 0.95rem',
            borderRadius: 'var(--radius-md)',
            background: 'var(--bg-page)',
            border: '1px solid var(--border-subtle)',
            fontSize: '0.8rem',
          }}
        >
          <div>
            <div style={{ color: 'var(--ink-muted)', marginBottom: '0.2rem' }}>
              繁荣期（Y0–Y5）放贷净创造广义货币
            </div>
            <div className="mono" style={{ fontWeight: 700, color: 'var(--accent-primary)' }}>
              +{boomMoneyCreated.toFixed(2)} 单位（债务 80 → {sim.peakRateShock.debt.toFixed(2)}）
            </div>
          </div>
          <div>
            <div style={{ color: 'var(--ink-muted)', marginBottom: '0.2rem' }}>
              硬去杠杆期（Y5–Y10）还贷净销毁广义货币
            </div>
            <div className="mono" style={{ fontWeight: 700, color: 'var(--accent-danger)' }}>
              −{sim.summary.hardBroadMoneyDestroyed.toFixed(2)} 单位（存款随还贷凭空消失）
            </div>
          </div>
        </div>

        {/* Live Metrics */}
        <div className="sim-metrics-grid">
          <MetricCard
            label="第 5 年顶点债务/收入比 (D/Y)"
            value={`${(sim.summary.peakDti * 100).toFixed(2)}%`}
            hint={`起点 80.0% → 5 年信贷跑赢收入`}
            tone={sim.summary.peakDti >= 1.2 ? 'warning' : 'neutral'}
          />
          <MetricCard
            label="加息瞬时偿债负担 (DSR)"
            value={`${pct(sim.peakRateShock.beforeRateHike.dsr)} → ${pct(sim.peakRateShock.afterRateHike.dsr)}`}
            hint={`仅利率跳升即增负 +${sim.peakRateShock.dsrJumpPp.toFixed(2)} 个百分点`}
            tone={sim.peakRateShock.dsrJumpPp >= 4 ? 'danger' : 'warning'}
          />
          <MetricCard
            label="硬去杠杆第 10 年债务/收入比"
            value={`${(sim.summary.hardTerminalDti * 100).toFixed(2)}%`}
            hint={
              sim.summary.isDeflationaryDebtTrap
                ? `第 6 年即锁死 ${(sim.summary.hardFirstYearDti * 100).toFixed(2)}%（零去杠杆/反升）`
                : `较峰值变幅 ${((sim.summary.hardTerminalDti - sim.summary.peakDti) * 100).toFixed(1)} 个百分点`
            }
            tone={sim.summary.isDeflationaryDebtTrap ? 'danger' : 'warning'}
          />
          <MetricCard
            label="软着陆第 10 年债务/收入比"
            value={`${(sim.summary.softTerminalDti * 100).toFixed(2)}%`}
            hint={`终点偿债负担 (DSR) 缓释至 ${pct(sim.summary.softTerminalDsr)}`}
            tone="positive"
          />
        </div>

        {/* Dynamic Plain-Chinese Insight */}
        <div className="sim-insight">
          <strong style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
            {sim.summary.isDeflationaryDebtTrap ? (
              <Flame size={15} color="var(--accent-danger)" />
            ) : (
              <TrendingDown size={15} color="var(--accent-positive)" />
            )}
            实时直觉解读：
          </strong>{' '}
          {buildCreditInsight(sim)}
        </div>

        <ChallengeCard
          courseSlug="money-rates-macro"
          lessonId="lesson-07-credit-cycle"
          challengeId="ch-07-beautiful-deleveraging"
          title="闯关任务：在信贷过热后走出“漂亮去杠杆”，逃离通缩死锁"
          goal="在保持繁荣期高杠杆基线（峰值 D/Y ≥ 115%）的前提下，调节加息利率与红线去杠杆参数，避免陷入通缩死锁（名义收入增速 ≥ +1%），使第 10 年红线 D/Y 较峰值下降 ≥ 20 个百分点且终点 DSR ≤ 14.0%。"
          isSolved={l07Challenge.isSolved}
          hint="默认剧本中红线每年硬压 -5% 债务却令收入同跌 -5%，D/Y 死锁在 132.3%。试着将「红线硬去杠杆：名义收入年变化」拉高到 +3% 以上（配合温和压降债务 -3% 与缓和利率至 5%），让“温和还债 + 增长稀释”合力降杠杆！"
          insightSummary="“漂亮去杠杆”的数学本质，是让名义收入增速稳健保持在债务增速之上、同时避免利率过度挤压 DSR：这样既不用全社会同步猛砍支出销毁广义货币、引发通缩踩踏，又能让债务/收入比平稳下降超过 20 个百分点，把偿债压力压回安全区间。"
          checklist={l07Challenge.checklist}
          progressLabel={l07Challenge.progressLabel}
          onResetChallenge={handleResetChallenge}
        />
      </div>
    </section>
  );
}
