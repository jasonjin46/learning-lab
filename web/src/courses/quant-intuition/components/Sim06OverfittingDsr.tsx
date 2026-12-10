import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Eye,
  EyeOff,
  FlaskConical,
  RefreshCw,
  ShieldAlert,
  TrendingDown,
} from 'lucide-react';
import {
  ar1HalfLife,
  computeDsr,
  computeMinBtlYears,
  diagnoseEffectiveTrials,
  effectiveTrials,
  expectedMaxSharpeNull,
  simulateNoiseOverfitting,
  type NoiseMemoryMode,
} from '../math/overfitting';
import { MetricCard } from '../../../shell/ui/MetricCard';
import { SliderControl } from '../../../shell/ui/SliderControl';
import { BarChartSvg, LineChartSvg, type ChartSeries } from '../../../shell/ui/SvgChart';
import { ChallengeCard } from '../../../shell/ui/ChallengeCard';
import { evaluateLesson06Challenge } from '../math/challenges';

type BarChartMode = 'dsr_collapse' | 'emax_growth';

const WEEKLY_PERIODS_PER_YEAR = 52;
const DOC01_TREASURY_PRESET = {
  srAnnualized: 2.5,
  srTrialsVarAnnualized: 0.5,
  periodsPerYear: 250,
  numObservations: 1250, // 5 years daily
  skewness: -3.0,
  rawKurtosis: 10.0,
};

function fmtSigned(v: number, digits = 2): string {
  return `${v >= 0 ? '+' : ''}${v.toFixed(digits)}`;
}

export function Sim06OverfittingDsr() {
  const [numTrials, setNumTrials] = useState(100);
  const [backtestYears, setBacktestYears] = useState(2);
  const [avgCorr, setAvgCorr] = useState(0.0);
  const [memoryMode, setMemoryMode] = useState<NoiseMemoryMode>('random_walk');
  const [seed, setSeed] = useState(42);
  const [revealed, setRevealed] = useState(false);

  // Secondary panel toggle: live sync with noise winner vs Doc01 Treasury Auction exact reproduction
  const [treasuryMode, setTreasuryMode] = useState(false);
  const [barMode, setBarMode] = useState<BarChartMode>('dsr_collapse');

  const nEff = useMemo(() => effectiveTrials(numTrials, avgCorr), [numTrials, avgCorr]);
  const effectiveSimTrials = Math.max(1, Math.round(nEff));

  const isLength = backtestYears * WEEKLY_PERIODS_PER_YEAR;
  const oosLength = backtestYears * WEEKLY_PERIODS_PER_YEAR;
  // Calibrate AR(1) phi to keep ~55% of IS length as weak mean-reversion half-life
  // (visually indistinguishable from a random walk in IS, yet drives steep negative OOS reversal!)
  const calibratedAr1Phi = useMemo(() => Math.pow(0.5, 1 / (0.55 * isLength)), [isLength]);
  const ar1HalfLifeYears = useMemo(
    () => ar1HalfLife(calibratedAr1Phi) / WEEKLY_PERIODS_PER_YEAR,
    [calibratedAr1Phi],
  );

  const sim = useMemo(
    () =>
      simulateNoiseOverfitting({
        numTrials: effectiveSimTrials,
        isLength,
        oosLength,
        periodsPerYear: WEEKLY_PERIODS_PER_YEAR,
        annualVolatility: 0.16,
        memoryMode,
        ar1Phi: calibratedAr1Phi,
        seed,
        maxSampleCurves: 14,
      }),
    [effectiveSimTrials, isLength, oosLength, memoryMode, calibratedAr1Phi, seed],
  );

  const effDiag = useMemo(
    () =>
      diagnoseEffectiveTrials(
        numTrials,
        avgCorr,
        treasuryMode ? DOC01_TREASURY_PRESET.numObservations : isLength,
      ),
    [numTrials, avgCorr, treasuryMode, isLength],
  );

  // MinBTL needed to prevent pure noise from reaching E[max_N] >= 1.0
  const minBtl = useMemo(() => computeMinBtlYears(nEff, 1.0), [nEff]);

  // DSR Audit computation (either exact Doc01 Treasury Auction or synced with Noise Champion)
  const dsrAudit = useMemo(() => {
    if (treasuryMode) {
      const nonNormal = computeDsr({
        ...DOC01_TREASURY_PRESET,
        numTrials: nEff,
      });
      const normalRef = computeDsr({
        ...DOC01_TREASURY_PRESET,
        skewness: 0,
        rawKurtosis: 3,
        numTrials: nEff,
      });
      return { nonNormal, normalRef };
    }
    const nonNormal = computeDsr({
      srPerPeriod: sim.winner.isSharpePerPeriod,
      srTrialsVarPerPeriod: sim.srTrialsVarPerPeriod,
      numTrials: nEff,
      numObservations: sim.isLength,
      periodsPerYear: sim.periodsPerYear,
      skewness: sim.winner.isSkewness,
      rawKurtosis: sim.winner.isRawKurtosis,
    });
    const normalRef = computeDsr({
      srPerPeriod: sim.winner.isSharpePerPeriod,
      srTrialsVarPerPeriod: sim.srTrialsVarPerPeriod,
      numTrials: nEff,
      numObservations: sim.isLength,
      periodsPerYear: sim.periodsPerYear,
      skewness: 0,
      rawKurtosis: 3,
    });
    return { nonNormal, normalRef };
  }, [treasuryMode, nEff, sim]);

  // Build masked or revealed chart series for IS/OOS equity arena
  const arenaSeries: ChartSeries[] = useMemo(() => {
    const split = sim.splitIndex;
    const maskCurve = (curve: number[]): number[] => {
      if (revealed) return curve;
      const anchor = curve[split] ?? 1;
      return curve.map((v, i) => (i <= split ? v : anchor));
    };

    const bgSeries: ChartSeries[] = sim.sampleCurves
      .filter((c) => !c.isWinner)
      .slice(0, 12)
      .map((c) => ({
        id: `bg-${c.index}`,
        color: 'var(--ink-faint)',
        values: maskCurve(c.equityCurve),
        strokeWidth: 1.1,
        opacity: 0.55,
      }));

    const winnerColor = !revealed
      ? 'var(--accent-primary)'
      : sim.winner.oosSharpeAnn < -0.15
        ? 'var(--accent-danger)'
        : sim.winner.oosSharpeAnn < 0.35
          ? 'var(--accent-warning)'
          : 'var(--accent-positive)';

    const winnerSeries: ChartSeries = {
      id: 'winner',
      label: revealed
        ? `回测冠军（IS ${fmtSigned(sim.winner.isSharpeAnn)} → OOS ${fmtSigned(sim.winner.oosSharpeAnn)}）`
        : `回测冠军（IS 夏普 ${fmtSigned(sim.winner.isSharpeAnn)}）`,
      color: winnerColor,
      values: maskCurve(sim.winner.equityCurve),
      strokeWidth: 2.9,
      opacity: 1,
    };

    return [...bgSeries, winnerSeries];
  }, [sim, revealed]);

  // Secondary BarChart data
  const barChartItems = useMemo(() => {
    if (barMode === 'emax_growth') {
      const trialsGrid = [1, 7, 10, 45, 100, 500];
      // In treasuryMode, scale by Doc01 empirical std(SR_trials) = sqrt(0.5) so N=100 aligns exactly with SR_0 = 1.79;
      // in noise mode, scale by 1/sqrt(backtestYears) per MinBTL null benchmark E[max_N]/sqrt(y).
      const srScale = treasuryMode
        ? Math.sqrt(DOC01_TREASURY_PRESET.srTrialsVarAnnualized)
        : 1 / Math.sqrt(backtestYears);
      return trialsGrid.map((n) => {
        const expectedAnnSr = expectedMaxSharpeNull(n) * srScale;
        const isNearCurrent =
          Math.abs(n - Math.round(nEff)) ===
          Math.min(...trialsGrid.map((x) => Math.abs(x - Math.round(nEff))));
        return {
          label: `N=${n}`,
          subLabel: treasuryMode ? `E[max]=${expectedMaxSharpeNull(n).toFixed(2)}` : `1年=${expectedMaxSharpeNull(n).toFixed(2)}`,
          value: Number(expectedAnnSr.toFixed(2)),
          color: isNearCurrent
            ? 'var(--accent-primary)'
            : expectedAnnSr >= 1.0
              ? 'var(--accent-danger)'
              : 'var(--accent-positive)',
        };
      });
    }

    // DSR collapse across trial counts N
    const grid = treasuryMode ? [1, 10, 46, 88, 100, 250, 500] : [1, 7, 20, 45, 100, 250, 500];
    return grid.map((n) => {
      const res = treasuryMode
        ? computeDsr({ ...DOC01_TREASURY_PRESET, numTrials: n })
        : computeDsr({
            srPerPeriod: sim.winner.isSharpePerPeriod,
            srTrialsVarPerPeriod: sim.srTrialsVarPerPeriod,
            numTrials: n,
            numObservations: sim.isLength,
            periodsPerYear: sim.periodsPerYear,
            skewness: sim.winner.isSkewness,
            rawKurtosis: sim.winner.isRawKurtosis,
          });
      const pct = res.dsr * 100;
      return {
        label: `N=${n}`,
        subLabel: treasuryMode && n === 46 ? '过线临界' : treasuryMode && n === 100 ? '原论文' : undefined,
        value: Number(pct.toFixed(1)),
        color: pct >= 95 ? 'var(--accent-positive)' : pct >= 85 ? 'var(--accent-warning)' : 'var(--accent-danger)',
      };
    });
  }, [barMode, treasuryMode, backtestYears, nEff, sim]);

  const handleApplyTreasuryPreset = () => {
    setTreasuryMode(true);
    setNumTrials(100);
    setBacktestYears(5);
    setAvgCorr(0.0);
    setBarMode('dsr_collapse');
  };

  const handleRerollNoise = () => {
    setSeed((s) => s + 17);
    setRevealed(false);
  };

  const handleModeSwitch = (mode: NoiseMemoryMode) => {
    setMemoryMode(mode);
    setRevealed(false);
  };

  const totalYears = backtestYears * 2;
  const oosTone: 'neutral' | 'positive' | 'warning' | 'danger' = !revealed
    ? 'neutral'
    : sim.winner.oosSharpeAnn < -0.1
      ? 'danger'
      : sim.winner.oosSharpeAnn < 0.4
        ? 'warning'
        : 'positive';

  const dsrPct = dsrAudit.nonNormal.dsr * 100;
  const normalDsrPct = dsrAudit.normalRef.dsr * 100;
  const currentAuditYears = treasuryMode ? 5 : backtestYears;
  const minBtlInsufficient = currentAuditYears < minBtl.minBtlYears;

  const challenge = useMemo(
    () =>
      evaluateLesson06Challenge({
        numTrials,
        backtestYears,
        avgCorr,
        memoryMode,
        revealed,
        treasuryMode,
        seed,
        sim,
        dsrValue: dsrAudit.nonNormal.dsr,
      }),
    [numTrials, backtestYears, avgCorr, memoryMode, revealed, treasuryMode, seed, sim, dsrAudit.nonNormal.dsr],
  );

  const resetChallenge = () => {
    setTreasuryMode(false);
    setNumTrials(100);
    setBacktestYears(2);
    setAvgCorr(0.0);
    setMemoryMode('random_walk');
    setSeed(42);
    setRevealed(false);
  };

  return (
    <section className="sim-card" aria-label="纯随机噪声过拟合与 DSR 惩罚实验室">
      <div className="sim-header">
        <div className="sim-title-group">
          <span className="sim-eyebrow">INTERACTIVE LAB 06 · 伪圣杯生成器 &amp; DSR 审计台</span>
          <h3 className="sim-title">用纯随机噪声造出“神级回测” → 揭晓实盘真相 &amp; DSR 挤水分</h3>
        </div>
        <div className="pill-group" role="group" aria-label="市场记忆机制模式">
          <button
            type="button"
            className={`pill-btn ${memoryMode === 'random_walk' ? 'active' : ''}`}
            onClick={() => handleModeSwitch('random_walk')}
          >
            纯随机游走（无记忆：样本外归零）
          </button>
          <button
            type="button"
            className={`pill-btn ${memoryMode === 'ar1' ? 'active' : ''}`}
            onClick={() => handleModeSwitch('ar1')}
          >
            微弱橡皮筋拉回 AR(1)（有记忆：实盘常直接变负！）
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
          先看下方左侧完全零真本事却刷出高夏普的“回测冠军”，点击<strong>「② 揭晓未来样本外实盘真相！」</strong>看它原形毕露；再把右上角切到<strong>「微弱橡皮筋拉回 AR(1)」</strong>重来一次，亲眼见证实盘直接翻负反噬！
        </div>

        {/* Top Sliders */}
        <div className="sim-controls-grid">
          <SliderControl
            id="sim06-trials"
            label="后台偷偷试错策略数量 N"
            value={numTrials}
            min={1}
            max={500}
            step={1}
            formatValue={(v) => `${v} 组`}
            helpText="每调一次参数、换一次均线周期，都会让这个数字飙升"
            onChange={(v) => {
              setNumTrials(v);
              setRevealed(false);
            }}
          />
          <SliderControl
            id="sim06-years"
            label="历史回测年数 y"
            value={backtestYears}
            min={1}
            max={10}
            step={1}
            formatValue={(v) => `${v} 年（回测 ${v}年 + 实盘 ${v}年）`}
            helpText="历史越短，纯靠运气刷出超高夏普越容易"
            onChange={(v) => {
              setBacktestYears(v);
              setTreasuryMode(false);
              setRevealed(false);
            }}
          />
          <SliderControl
            id="sim06-corr"
            label="试错策略平均相关性 ρ"
            value={avgCorr}
            min={0.0}
            max={0.9}
            step={0.05}
            formatValue={(v) => `相关性 ${v.toFixed(2)} ⇒ 折合 ${nEff.toFixed(1)} 次独立试错`}
            helpText="即使高度相关（ρ=0.5），100 次试错仍剩 50.5 次独立试错"
            onChange={(v) => {
              setAvgCorr(v);
              setRevealed(false);
            }}
          />
        </div>

        {/* Action Buttons Row */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.55rem', alignItems: 'center' }}>
          <button
            type="button"
            className={!revealed ? 'btn btn-primary btn-sm' : 'btn btn-secondary btn-sm'}
            onClick={() => setRevealed(false)}
          >
            <EyeOff size={14} />
            <span>① 仅看历史回测（挑选冠军）</span>
          </button>
          <button
            type="button"
            className={revealed ? 'btn btn-accent btn-sm' : 'btn btn-accent'}
            onClick={() => setRevealed(true)}
          >
            <Eye size={15} />
            <span>② 揭晓未来样本外实盘真相！</span>
          </button>
          <button type="button" className="btn btn-secondary btn-sm" onClick={handleRerollNoise}>
            <RefreshCw size={14} />
            <span>换一批随机噪声</span>
          </button>
          <button
            type="button"
            className={`toggle-chip ${treasuryMode ? 'danger-on' : ''}`}
            onClick={handleApplyTreasuryPreset}
          >
            <FlaskConical size={14} />
            <span>复现原论文：国债拍卖策略 N=100 试错 DSR=0.9004 失败 ([Doc01-DSR, p.10])</span>
          </button>
        </div>

        {/* Part 1: IS vs OOS Equity Curve Arena */}
        <div className="chart-frame">
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '0.4rem',
              marginBottom: '0.45rem',
            }}
          >
            <div style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--ink-primary)' }}>
              {memoryMode === 'random_walk'
                ? `零真本事纯噪声演武场：从 ${effectiveSimTrials} 组随机游走中挑出回测冠军`
                : `弱均值回归 AR(1) 演武场（半衰期 ≈ ${ar1HalfLifeYears.toFixed(2)} 年）：从 ${effectiveSimTrials} 组策略挑出冠军`}
            </div>
            <span className={`badge ${revealed ? 'badge-warn' : 'badge-info'}`}>
              {revealed ? '已揭晓未来实盘（OOS）' : '阶段 ①：仅展示历史回测（IS）'}
            </span>
          </div>

          <LineChartSvg
            series={arenaSeries}
            width={720}
            height={290}
            xLabels={(idx, total) => {
              const frac = idx / Math.max(1, total - 1);
              const yr = frac * totalYears;
              if (Math.abs(frac - 0.5) < 0.03) return `切分点(${backtestYears}年)`;
              return `${yr.toFixed(1)}年`;
            }}
            yFormat={(v) => v.toFixed(2)}
            horizontalGuides={[{ y: 1.0, label: '本金 1.00', color: 'var(--chart-label)' }]}
            verticalGuides={
              revealed
                ? [
                    {
                      xIndex: sim.splitIndex,
                      label: '切分点 → 未来实盘 (OOS)',
                      color: 'var(--accent-warning)',
                    },
                  ]
                : []
            }
            shadedRegion={
              revealed
                ? {
                    startIndex: sim.splitIndex,
                    endIndex: sim.winner.equityCurve.length - 1,
                    color:
                      sim.winner.oosSharpeAnn < 0
                        ? 'rgba(190, 18, 60, 0.06)'
                        : 'rgba(29, 78, 216, 0.05)',
                    label: '未来实盘区 (OOS)',
                  }
                : undefined
            }
            ariaLabel="纯随机噪声回测冠军样本内与样本外净值曲线对比"
          >
            {/* Opaque OOS Curtain before user clicks Reveal (exact plot area: x=380..700, y=20..256) */}
            {!revealed && (
              <g>
                <rect x={380} y={20} width={320} height={236} fill="var(--bg-subtle)" />
                <line
                  x1={380}
                  y1={20}
                  x2={380}
                  y2={256}
                  stroke="var(--accent-warning)"
                  strokeWidth={1.8}
                  strokeDasharray="5 4"
                />
                <rect
                  x={404}
                  y={96}
                  width={272}
                  height={82}
                  rx={10}
                  fill="var(--bg-surface)"
                  stroke="var(--border-strong)"
                  strokeWidth={1.2}
                />
                <text
                  x={540}
                  y={122}
                  textAnchor="middle"
                  fontSize={12.5}
                  fontWeight={700}
                  fill="var(--ink-primary)"
                  fontFamily="var(--font-sans)"
                >
                  未来实盘区（OOS）已封印
                </text>
                <text
                  x={540}
                  y={143}
                  textAnchor="middle"
                  fontSize={11}
                  fill="var(--ink-secondary)"
                  fontFamily="var(--font-sans)"
                >
                  仅看左侧回测冠军夏普 {fmtSigned(sim.winner.isSharpeAnn)}，你敢重仓吗？
                </text>
                <text
                  x={540}
                  y={162}
                  textAnchor="middle"
                  fontSize={10.5}
                  fontWeight={600}
                  fill="var(--accent-primary)"
                  fontFamily="var(--font-sans)"
                >
                  点击上方「② 揭晓未来样本外实盘真相！」
                </text>
              </g>
            )}
          </LineChartSvg>

          <div className="chart-legend">
            <span className="legend-item">
              <span className="legend-swatch" style={{ background: 'var(--ink-faint)' }} />
              <span>被藏进回收站的失败试错曲线（抽样展示）</span>
            </span>
            <span className="legend-item">
              <span
                className="legend-swatch"
                style={{
                  background: !revealed
                    ? 'var(--accent-primary)'
                    : sim.winner.oosSharpeAnn < -0.15
                      ? 'var(--accent-danger)'
                      : 'var(--accent-warning)',
                }}
              />
              <span>
                被挑出来发朋友圈的“回测冠军”（实际零真本事）
              </span>
            </span>
          </div>
        </div>

        {/* Arena Metrics */}
        <div className="sim-metrics-grid">
          <MetricCard
            label="历史回测冠军夏普 (IS)"
            value={fmtSigned(sim.winner.isSharpeAnn)}
            hint={`完全零真本事 · 仅靠 ${effectiveSimTrials} 次试错撞出`}
            tone={sim.winner.isSharpeAnn >= 1.5 ? 'positive' : 'neutral'}
          />
          <MetricCard
            label="揭幕后实盘夏普 (OOS)"
            value={revealed ? fmtSigned(sim.winner.oosSharpeAnn) : '???（待揭晓）'}
            hint={
              revealed
                ? `实盘最大回撤 -${(sim.winner.oosMaxDrawdown * 100).toFixed(1)}%`
                : '点击「② 揭晓真相」查看实盘表现'
            }
            tone={oosTone}
          />
          <MetricCard
            label="回测 → 实盘退化斜率 (β)"
            value={revealed ? fmtSigned(sim.regression.beta) : '???（待揭晓）'}
            hint={
              revealed
                ? memoryMode === 'ar1'
                  ? `负数 = 回测越靓实盘越惨！前 10% 冠军有 ${(sim.topDecileOosNegativeRate * 100).toFixed(0)}% 亏钱`
                  : '斜率 ≈ 0：历史越好完全不代表未来越好'
                : '揭晓后对比“稀释归零” vs “反噬变负”'
            }
            tone={!revealed ? 'neutral' : sim.regression.beta < -0.35 ? 'danger' : 'warning'}
          />
          <MetricCard
            label="去通胀可信度 DSR（事前预警）"
            value={`${(sim.winner.dsr * 100).toFixed(1)}%`}
            hint={
              sim.winner.dsr < 0.95
                ? '✗ 未等实盘亏钱，DSR 事前就已亮红灯！'
                : '罕见极端上尾噪声（说明单指标并非万能）'
            }
            tone={sim.winner.dsr < 0.95 ? 'danger' : 'warning'}
          />
        </div>

        {revealed && (
          <div
            className="sim-insight"
            style={{
              background:
                memoryMode === 'ar1' ? 'var(--accent-danger-soft)' : 'var(--accent-warning-soft)',
              borderColor:
                memoryMode === 'ar1' ? 'var(--accent-danger-border)' : 'var(--accent-warning-border)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontWeight: 700, marginBottom: '0.25rem' }}>
              {memoryMode === 'ar1' ? (
                <TrendingDown size={17} color="var(--accent-danger)" />
              ) : (
                <ShieldAlert size={17} color="var(--accent-warning)" />
              )}
              <span>
                {memoryMode === 'ar1'
                  ? '恐怖反噬：有记忆市场里，过拟合不是归零，而是“亏损最大化”！'
                  : '泡沫破灭：无记忆随机游走里，回测冠军进入样本外直接回归平庸！'}
              </span>
            </div>
            {memoryMode === 'ar1' ? (
              <>
                这批零技能策略服从极温和的 AR(1) 均值回归（半衰期约 {ar1HalfLifeYears.toFixed(2)} 年，肉眼几乎看不出与随机游走的区别）。但全池 {effectiveSimTrials} 组策略的 IS→OOS 回归斜率高达{' '}
                <strong>{fmtSigned(sim.regression.beta)}</strong>，历史表现排名前 10% 的“明星策略”进入实盘后有{' '}
                <strong>{(sim.topDecileOosNegativeRate * 100).toFixed(0)}% 直接亏钱</strong>！因为样本内爬得越高，站在均衡均值上方的回撤势能越大（[Doc03-Pseudo, §6]）。
              </>
            ) : (
              <>
                冠军策略在 {backtestYears} 年历史回测里刷出了 <strong>{fmtSigned(sim.winner.isSharpeAnn)}</strong> 的惊艳夏普，
                一进入样本外立刻原形毕露（实盘夏普 <strong>{fmtSigned(sim.winner.oosSharpeAnn)}</strong>，全池回归斜率{' '}
                <strong>{fmtSigned(sim.regression.beta)}</strong>）。切换到上方「弱均值回归 AR(1)」模式再试一次，看看现实市场中更狠的“反噬效应”！
              </>
            )}
          </div>
        )}

        {/* ===== Part 2: DSR & MinBTL Penalty Audit Desk ===== */}
        <div
          style={{
            borderTop: '1px dashed var(--border-strong)',
            paddingTop: '1.1rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.95rem',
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
              <div style={{ fontSize: '0.96rem', fontWeight: 700, color: 'var(--ink-primary)' }}>
                DSR 去通胀审计 &amp; MinBTL 最低回测年限门禁
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--ink-muted)' }}>
                {treasuryMode
                  ? '当前审计对象：【原论文国债拍卖策略】5 年日频 T=1,250 · 表观 SR=2.50 · 年化试错方差 V=0.50 · 偏度=-3 · 原始峰度=10（可拖动上方 N 和 ρ 滑块实时压测！）'
                  : `当前审计对象：上方纯噪声冠军策略（IS ${backtestYears} 年 · 表观 SR=${sim.winner.isSharpeAnn.toFixed(2)} · 实测偏度=${sim.winner.isSkewness.toFixed(2)} · 峰度=${sim.winner.isRawKurtosis.toFixed(1)}）`}
              </div>
            </div>
            <div className="pill-group">
              <button
                type="button"
                className={`pill-btn ${!treasuryMode ? 'active' : ''}`}
                onClick={() => setTreasuryMode(false)}
              >
                审计上方噪声冠军
              </button>
              <button
                type="button"
                className={`pill-btn ${treasuryMode ? 'active' : ''}`}
                onClick={handleApplyTreasuryPreset}
              >
                原论文国债拍卖案例
              </button>
            </div>
          </div>

          {/* Ill-conditioned correlation matrix warning */}
          {effDiag.isCorrelationMatrixIllConditioned && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                padding: '0.55rem 0.85rem',
                borderRadius: 'var(--radius-sm)',
                background: 'var(--accent-warning-soft)',
                border: '1px solid var(--accent-warning-border)',
                fontSize: '0.8rem',
                color: 'var(--accent-warning)',
              }}
            >
              <AlertTriangle size={15} style={{ flexShrink: 0 }} />
              <span>
                <strong>样本量不足以估算相关性提醒（高维病态，[Doc01-DSR, p.15]）：</strong>当前试错数 M = {numTrials} 需要至少{' '}
                <span className="mono">M(M-1)/2 = {effDiag.minRequiredObservations.toLocaleString()}</span> 个观测点才能稳定估计两两相关性，
                当前样本量不足——直接用样本相关矩阵估算平均相关性 ρ 本身就会严重过拟合！
              </span>
            </div>
          )}

          {/* DSR & MinBTL Metrics */}
          <div className="sim-metrics-grid">
            <MetricCard
              label="折合独立试错次数 (N_eff)"
              value={nEff.toFixed(1)}
              hint={`由总试错 N=${numTrials} 与相关性 ρ=${avgCorr.toFixed(2)} 折算`}
              tone="neutral"
            />
            <MetricCard
              label="瞎蒙假夏普门槛 (SR₀ 年化)"
              value={dsrAudit.nonNormal.sr0Annualized.toFixed(2)}
              hint={`单期 SR₀ = ${dsrAudit.nonNormal.sr0PerPeriod.toFixed(4)}（E[max]=${expectedMaxSharpeNull(nEff).toFixed(2)}）`}
              tone={dsrAudit.nonNormal.sr0Annualized >= 1.5 ? 'warning' : 'neutral'}
            />
            <MetricCard
              label="挤干水分可信度 (DSR)"
              value={`${dsrPct.toFixed(2)}%`}
              hint={
                dsrPct >= 95
                  ? `✓ 过 95% 线（天真正态对照 ${normalDsrPct.toFixed(1)}%）`
                  : `✗ 未过 95% 淘汰（天真正态对照 ${normalDsrPct.toFixed(1)}%）`
              }
              tone={dsrPct >= 95 ? 'positive' : 'danger'}
            />
            <MetricCard
              label="防撞大运最短回测年限 (MinBTL)"
              value={`${minBtl.minBtlYears.toFixed(2)} 年`}
              hint={
                minBtlInsufficient
                  ? `✗ 当前 ${currentAuditYears} 年不足（防虚假 SR≥1 至少需 ${minBtl.minBtlYears.toFixed(1)} 年）`
                  : `✓ 当前 ${currentAuditYears} 年满足 MinBTL 必要条件`
              }
              tone={minBtlInsufficient ? 'danger' : 'positive'}
            />
          </div>

          {/* Secondary Bar Chart: DSR Collapse OR E[max_N] Growth */}
          <div className="chart-frame">
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '0.5rem',
                marginBottom: '0.5rem',
              }}
            >
              <div style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--ink-primary)' }}>
                {barMode === 'dsr_collapse'
                  ? treasuryMode
                    ? '国债拍卖策略（SR=2.50, 偏度=-3, 峰度=10）：看 DSR 随试错次数 N 跌破 95% 红线'
                    : '去通胀夏普 DSR 随后台试错次数 N 崩塌过程（绿色 ≥95% 通过，红色淘汰）'
                  : treasuryMode
                    ? '国债案例（年化试错方差 V = 0.50）下，零技能年化门槛 SR₀ = √0.5 · E[max_N] 随 N 攀升'
                    : `在 ${currentAuditYears} 年回测里，纯靠运气刷出的期望最高虚假年化夏普 E[max_N]/√y`}
              </div>
              <div className="pill-group">
                <button
                  type="button"
                  className={`pill-btn ${barMode === 'dsr_collapse' ? 'active' : ''}`}
                  onClick={() => setBarMode('dsr_collapse')}
                >
                  看 DSR 崩塌曲线
                </button>
                <button
                  type="button"
                  className={`pill-btn ${barMode === 'emax_growth' ? 'active' : ''}`}
                  onClick={() => setBarMode('emax_growth')}
                >
                  看瞎蒙假夏普门槛攀升
                </button>
              </div>
            </div>

            <BarChartSvg
              items={barChartItems}
              height={220}
              yFormat={(v) => (barMode === 'dsr_collapse' ? `${v.toFixed(0)}%` : v.toFixed(2))}
              ariaLabel={
                barMode === 'dsr_collapse'
                  ? '不同试错次数下的去通胀夏普 DSR 对比图'
                  : '不同试错次数下的期望最高虚假夏普对比图'
              }
            />

            {treasuryMode && (
              <div
                className="sim-insight"
                style={{
                  marginTop: '0.65rem',
                  background: dsrPct >= 95 ? 'var(--accent-positive-soft)' : 'var(--accent-danger-soft)',
                  borderColor: dsrPct >= 95 ? 'var(--accent-positive-border)' : 'var(--accent-danger-border)',
                }}
              >
                <strong>原论文案例对照（[Doc01-DSR, p.9-10]）：</strong>
                这只年化夏普高达 <strong>2.50</strong> 的美债拍卖季节性策略，在原论文基准（试错 <strong>N = 100</strong>、偏度{' '}
                <span className="mono">-3</span>、原始峰度 <span className="mono">10</span>）下，单期零技能门槛{' '}
                <span className="mono">SR₀ = 0.1132</span>（年化 <strong>1.79</strong>），真实{' '}
                <strong style={{ color: 'var(--accent-danger)' }}>DSR = 90.04% &lt; 95%</strong>——惨遭一票否决！
                <strong>
                  当前滑块（有效试错 N_eff = {nEff}）：实时门槛 SR₀ = {dsrAudit.nonNormal.sr0Annualized.toFixed(2)}，实时 DSR ={' '}
                  {dsrPct.toFixed(2)}%（{dsrPct >= 95 ? '✓ 通过 ≥95%' : '✗ 淘汰 <95%'}）
                </strong>
                。把上方滑块 N 拖到 <strong>46</strong> 即可验证：唯有将独立试错控制在 <strong>N ≤ 46</strong> 次，
                它才刚过 95% 线（95.05%）；而如果偷懒按正态分布算，则会误把容忍上限放大到 <strong>N = 88</strong> 次！
              </div>
            )}
          </div>
        </div>

        <ChallengeCard
          courseSlug="quant-intuition"
          lessonId={challenge.lessonId}
          challengeId={challenge.challengeId}
          title="闯关任务：在纯随机噪声中亲手“炼”出假圣杯并见证崩盘"
          goal="把后台试错策略数 N 拉高到 ≥ 200 组，在纯噪声里刷出高夏普假圣杯（IS ≥ 1.80，或 AR(1) 下 ≥ 1.05），再点击「② 揭晓未来样本外实盘真相！」见证 OOS 崩盘跌破 0.50 且 DSR < 95% 提前亮红灯。"
          isSolved={challenge.isSolved}
          checklist={challenge.checklist}
          progressLabel={challenge.progressLabel}
          hint={
            treasuryMode
              ? '当前处于原论文国债案例审计模式，请切回「审计上方噪声冠军」并在纯随机噪声演武场完成挑战！'
              : numTrials < 200
                ? '先把上方「后台偷偷试错策略数量 N」滑块往右拖到 200 以上，亲手感受“暴力试错制造假圣杯”的过程！'
                : !revealed
                  ? '假圣杯已炼成！现在点击「② 揭晓未来样本外实盘真相！」按钮拉开右侧幕布，见证它上线后的结局！'
                  : '若巧合撞到极罕见正随机波动，可换一批随机噪声或调高 N=250 再次揭晓！'
          }
          insightSummary="恭喜通关！你亲手证实了 Bailey & López de Prado 的铁律：哪怕底层 100% 是零技能纯随机噪声，只要试错次数 N 够大，依然能刷出夏普 2.4+ 的完美回测曲线；但拉开未来幕布后 OOS 立即归零或反噬变负，而 DSR 早在上线前就因惩罚了多重试错而亮起红灯！"
          onResetChallenge={resetChallenge}
        />
      </div>
    </section>
  );
}
