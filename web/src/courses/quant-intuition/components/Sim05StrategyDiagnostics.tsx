import { useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Eye,
  FlaskConical,
  RotateCcw,
  ShieldAlert,
  Sliders,
} from 'lucide-react';
import {
  clampToPearsonBound,
  computeMinTrlFromAnnualized,
  computePsrFromAnnualized,
  generateBlindDiagnosticStrategies,
  isPearsonFeasible,
  type BlindDiagnosticStrategy,
} from '../math/diagnostics';
import { MetricCard } from '../../../shell/ui/MetricCard';
import { SliderControl } from '../../../shell/ui/SliderControl';
import { BarChartSvg, LineChartSvg, type ChartSeries } from '../../../shell/ui/SvgChart';
import { ChallengeCard } from '../../../shell/ui/ChallengeCard';
import { evaluateLesson05Challenge } from '../math/challenges';

type ActivePanel = 'blind' | 'sensitivity';
type StrategyId = 'A' | 'B' | 'C';

const BLIND_NAMES: Record<StrategyId, string> = {
  A: '策略甲',
  B: '策略乙',
  C: '策略丙',
};

const STRATEGY_COLORS: Record<StrategyId, string> = {
  A: 'var(--accent-primary)',
  B: 'var(--accent-positive)',
  C: 'var(--accent-purple)',
};

function fmtPct(v: number, digits = 1): string {
  return `${(v * 100).toFixed(digits)}%`;
}

function fmtYears(v: number): string {
  if (!Number.isFinite(v)) return '∞（无法达标）';
  if (v > 99) return '>99 年';
  return `${v.toFixed(2)} 年`;
}

export function Sim05StrategyDiagnostics() {
  const [activePanel, setActivePanel] = useState<ActivePanel>('blind');

  // ===== Panel A state: Blind-Test 3-Strategy Bench =====
  const [selectedId, setSelectedId] = useState<StrategyId | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [histTargetId, setHistTargetId] = useState<StrategyId>('A');

  const strategies = useMemo(
    () =>
      generateBlindDiagnosticStrategies({
        numPeriods: 36,
        periodsPerYear: 12,
        srRefAnnualized: 0.5,
        alpha: 0.05,
        seed: 505,
      }),
    [],
  );

  const strategyMap = useMemo(() => {
    const map: Record<StrategyId, BlindDiagnosticStrategy> = {
      A: strategies[0],
      B: strategies[1],
      C: strategies[2],
    };
    return map;
  }, [strategies]);

  const equitySeries: ChartSeries[] = useMemo(
    () =>
      strategies.map((s) => ({
        id: s.id,
        label: revealed ? `${BLIND_NAMES[s.id]}（${s.revealedArchetype.split('（')[0]}）` : BLIND_NAMES[s.id],
        color: revealed && s.id === 'A' ? 'var(--accent-danger)' : STRATEGY_COLORS[s.id],
        values: s.equityCurve,
        strokeWidth: selectedId === s.id ? 2.8 : 1.9,
        opacity: selectedId && selectedId !== s.id ? 0.55 : 0.95,
      })),
    [strategies, revealed, selectedId],
  );

  const activeHistStrategy = strategyMap[histTargetId];
  const histBarItems = useMemo(
    () =>
      activeHistStrategy.histogram.map((bin) => {
        const isDeepLeftTail = bin.binMid < -0.05;
        const isRightTail = bin.binMid > 0.05;
        return {
          label: `${(bin.binMid * 100).toFixed(0)}%`,
          value: bin.count,
          color: isDeepLeftTail
            ? 'var(--accent-danger)'
            : isRightTail
              ? 'var(--accent-positive)'
              : bin.binMid < 0
                ? 'var(--accent-warning)'
                : 'var(--accent-primary)',
        };
      }),
    [activeHistStrategy],
  );

  const handleReveal = () => {
    setRevealed(true);
    if (selectedId) {
      setHistTargetId(selectedId);
    }
  };

  const handleResetBlind = () => {
    setRevealed(false);
    setSelectedId(null);
    setHistTargetId('A');
  };

  // ===== Panel B state: PSR & MinTRL Sensitivity Bench =====
  const [srAnn, setSrAnn] = useState(1.59);
  const [srRefAnn, setSrRefAnn] = useState(0.5);
  const [skewness, setSkewness] = useState(-1.8);
  const [rawKurtosis, setRawKurtosis] = useState(7.5);
  const [monthsN, setMonthsN] = useState(24);
  const [activePreset, setActivePreset] = useState<string>('custom');

  const pearsonFeasible = isPearsonFeasible(skewness, rawKurtosis);
  const pearsonFloor = skewness * skewness + 1;
  const effectiveKurtosis = pearsonFeasible
    ? rawKurtosis
    : clampToPearsonBound(skewness, rawKurtosis);

  const psrRes = useMemo(
    () =>
      computePsrFromAnnualized({
        srAnnualized: srAnn,
        srRefAnnualized: srRefAnn,
        periodsPerYear: 12,
        n: monthsN,
        skewness,
        rawKurtosis: effectiveKurtosis,
      }),
    [srAnn, srRefAnn, monthsN, skewness, effectiveKurtosis],
  );

  const minTrlRes = useMemo(
    () =>
      computeMinTrlFromAnnualized({
        srAnnualized: srAnn,
        srRefAnnualized: srRefAnn,
        alpha: 0.05,
        skewness,
        rawKurtosis: effectiveKurtosis,
        periodsPerYear: 12,
      }),
    [srAnn, srRefAnn, skewness, effectiveKurtosis],
  );

  // Curve of PSR vs track record length (6 to 120 months, step 2)
  const psrCurveData = useMemo(() => {
    const monthGrid: number[] = [];
    const normalCurve: number[] = [];
    const trueCurve: number[] = [];
    for (let m = 6; m <= 120; m += 2) {
      monthGrid.push(m);
      const r = computePsrFromAnnualized({
        srAnnualized: srAnn,
        srRefAnnualized: srRefAnn,
        periodsPerYear: 12,
        n: m,
        skewness,
        rawKurtosis: effectiveKurtosis,
      });
      normalCurve.push(r.normalPsr * 100);
      trueCurve.push(r.psr * 100);
    }
    const currentIdx = Math.max(
      0,
      Math.min(monthGrid.length - 1, Math.round((monthsN - 6) / 2)),
    );
    return { monthGrid, normalCurve, trueCurve, currentIdx };
  }, [srAnn, srRefAnn, skewness, effectiveKurtosis, monthsN]);

  const applyDoc05HedgeFundPreset = () => {
    // Doc05-PSR p.10: monthly SR = 0.458 (~1.5866 ann), n=24, SR*=0, skew=-2.448, rawKurt=10.164
    // Normal PSR(0) = 98.2%, True Non-Normal PSR(0) = 91.3% (FAIL!)
    setSrAnn(Number((0.458 * Math.sqrt(12)).toFixed(4)));
    setSrRefAnn(0.0);
    setSkewness(-2.448);
    setRawKurtosis(10.164);
    setMonthsN(24);
    setActivePreset('doc05-hf');
  };

  const applyDoc05HfrMinTrlPreset = () => {
    // Doc05-PSR p.11-12: SR_ann = 2.0 vs SR*_ann = 1.0, monthly HFR skew=-0.72, rawKurt=5.78 -> MinTRL = 4.99 yrs (59.9 mo)
    setSrAnn(2.0);
    setSrRefAnn(1.0);
    setSkewness(-0.72);
    setRawKurtosis(5.78);
    setMonthsN(36);
    setActivePreset('doc05-hfr');
  };

  const applyPositiveTrendPreset = () => {
    setSrAnn(1.5);
    setSrRefAnn(0.5);
    setSkewness(1.2);
    setRawKurtosis(4.5);
    setMonthsN(24);
    setActivePreset('pos-trend');
  };

  const applyNormalPreset = () => {
    setSrAnn(1.5);
    setSrRefAnn(0.5);
    setSkewness(0.0);
    setRawKurtosis(3.0);
    setMonthsN(24);
    setActivePreset('normal');
  };

  const blindVerdictText = () => {
    const a = strategyMap.A;
    const b = strategyMap.B;
    if (!selectedId) {
      return `X 光体检已揭晓：表观夏普最高的「策略甲」（${a.annualizedSharpe.toFixed(2)}）实为典型的“压路机前捡硬币”卖波动率崩盘分布，负偏度与高峰度让它的真实非正态 PSR 从 ${fmtPct(a.normalPsr, 1)} 大幅跌破显著门槛至 ${fmtPct(a.truePsr, 1)}；反而是表观夏普略低的「策略乙」（${b.annualizedSharpe.toFixed(2)}）凭正偏厚右尾强势反超至 ${fmtPct(b.truePsr, 1)}！`;
    }
    if (selectedId === 'A') {
      return `你掉进了「压路机前捡硬币」的高胜率陷阱！策略甲表观年化夏普最高（${a.annualizedSharpe.toFixed(2)}）、月胜率最高，按正态分布算甚至达 ${fmtPct(a.normalPsr, 1)}（超过 95% 显著门槛）；但 X 光揭示它严重左偏厚尾，真实非正态 PSR 直接跌至 ${fmtPct(a.truePsr, 1)}（淘汰！），要证明它真有效所需的实盘年限暴涨！`;
    }
    if (selectedId === 'B') {
      return `眼光毒辣！虽然策略乙的表观夏普（${b.annualizedSharpe.toFixed(2)}）和月胜率都不是最高，但它是典型的“截断亏损、放飞利润”正偏趋势策略——正偏度反而缩小了夏普估计的不确定性，让它的真实非正态 PSR（${fmtPct(b.truePsr, 1)}）超过正态估计（${fmtPct(b.normalPsr, 1)}）、跃居三者第一，且验证所需年限最短！`;
    }
    return `你选到了分布最干净对称的「策略丙」（近正态，偏度≈0、峰度≈3），它的真实 PSR（${fmtPct(strategyMap.C.truePsr, 1)}）与正态 PSR（${fmtPct(strategyMap.C.normalPsr, 1)}）几乎一致，不会暗藏突发性左尾暴雷；但因为年化波动高达 32%，同样约 1.50 的夏普却意味着比策略乙惨烈得多的最大回撤煎熬。`;
  };

  const truePsrTone: 'positive' | 'warning' | 'danger' =
    psrRes.psr >= 0.95 ? 'positive' : psrRes.psr >= 0.85 ? 'warning' : 'danger';

  const minTrlPenaltyRatio =
    Number.isFinite(minTrlRes.years) && Number.isFinite(minTrlRes.normalYears) && minTrlRes.normalYears > 0
      ? minTrlRes.years / minTrlRes.normalYears
      : 1;

  const challenge = useMemo(
    () => evaluateLesson05Challenge({ selectedId, revealed }),
    [selectedId, revealed],
  );

  const resetChallenge = () => {
    setActivePanel('blind');
    handleResetBlind();
  };

  return (
    <section className="sim-card" aria-label="策略非正态夏普与 PSR 体检互动模拟器">
      <div className="sim-header">
        <div className="sim-title-group">
          <span className="sim-eyebrow">INTERACTIVE LAB 05 · 非正态夏普体检台</span>
          <h3 className="sim-title">策略 X 光机：盲测三策略 &amp; PSR / MinTRL 实验室</h3>
        </div>
        <div className="pill-group" role="tablist" aria-label="切换实验面板">
          <button
            type="button"
            role="tab"
            aria-selected={activePanel === 'blind'}
            className={`pill-btn ${activePanel === 'blind' ? 'active' : ''}`}
            onClick={() => setActivePanel('blind')}
          >
            <Activity size={14} style={{ verticalAlign: '-2px', marginRight: 4 }} />
            Panel A · 盲测三策略体检台
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activePanel === 'sensitivity'}
            className={`pill-btn ${activePanel === 'sensitivity' ? 'active' : ''}`}
            onClick={() => setActivePanel('sensitivity')}
          >
            <Sliders size={14} style={{ verticalAlign: '-2px', marginRight: 4 }} />
            Panel B · PSR &amp; MinTRL 调节器
          </button>
        </div>
      </div>

      {activePanel === 'blind' ? (
        <div className="sim-body">
          <div className="sim-insight" style={{ margin: 0 }}>
            <strong>盲测任务：</strong>
            下面 3 个匿名策略都跑了 3 年（36 个月），<strong>表观年化夏普都在 1.5 左右</strong>。
            假设你是投资委员会成员，只能把资金投给其中一个——先点击卡片做出你的直觉选择，再按
            <strong>「揭晓 X 光体检报告」</strong>，看看夏普比率究竟藏住了什么！
          </div>

          {/* 3 Blind Strategy Selector Cards */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 215px), 1fr))',
              gap: '0.85rem',
            }}
          >
            {strategies.map((s) => {
              const isPicked = selectedId === s.id;
              const borderColor = revealed
                ? s.id === 'A'
                  ? 'var(--accent-danger)'
                  : s.id === 'B'
                    ? 'var(--accent-positive)'
                    : 'var(--accent-warning)'
                : isPicked
                  ? 'var(--accent-primary)'
                  : 'var(--border-subtle)';
              const bg = revealed
                ? s.id === 'A'
                  ? 'var(--accent-danger-soft)'
                  : s.id === 'B'
                    ? 'var(--accent-positive-soft)'
                    : 'var(--accent-warning-soft)'
                : isPicked
                  ? 'var(--accent-primary-soft)'
                  : 'var(--bg-page)';

              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    setSelectedId(s.id);
                    if (revealed) setHistTargetId(s.id);
                  }}
                  style={{
                    textAlign: 'left',
                    padding: '0.95rem 1rem',
                    borderRadius: 'var(--radius-md)',
                    border: `2px solid ${borderColor}`,
                    background: bg,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.45rem',
                    transition: 'transform 0.12s ease, border-color 0.14s ease',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.4rem' }}>
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.4rem',
                        fontWeight: 700,
                        fontSize: '0.98rem',
                        color: 'var(--ink-primary)',
                      }}
                    >
                      <span
                        style={{
                          width: 10,
                          height: 10,
                          borderRadius: '50%',
                          background: revealed && s.id === 'A' ? 'var(--accent-danger)' : STRATEGY_COLORS[s.id],
                        }}
                      />
                      {BLIND_NAMES[s.id]}
                    </span>
                    {isPicked && (
                      <span className="badge badge-info">
                        {revealed ? '你选了它' : '已选定'}
                      </span>
                    )}
                  </div>

                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '1fr 1fr',
                      gap: '0.4rem',
                      marginTop: '0.15rem',
                    }}
                  >
                    <div>
                      <div style={{ fontSize: '0.72rem', color: 'var(--ink-muted)' }}>年化夏普 SR</div>
                      <div className="mono" style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--ink-primary)' }}>
                        {s.annualizedSharpe.toFixed(2)}
                      </div>
                    </div>
                    <div>
                      <div style={{ fontSize: '0.72rem', color: 'var(--ink-muted)' }}>月胜率</div>
                      <div className="mono" style={{ fontSize: '1.05rem', fontWeight: 600, color: 'var(--ink-primary)' }}>
                        {fmtPct(s.winRate, 0)}
                      </div>
                    </div>
                  </div>

                  <div style={{ fontSize: '0.76rem', color: 'var(--ink-secondary)' }}>
                    年化复合收益 <span className="mono">{fmtPct(s.annualizedReturn, 1)}</span> · 3 年 36 个月
                  </div>

                  {revealed ? (
                    <div
                      style={{
                        marginTop: '0.35rem',
                        paddingTop: '0.45rem',
                        borderTop: '1px dashed var(--border-strong)',
                        fontSize: '0.78rem',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '0.2rem',
                      }}
                    >
                      <strong
                        style={{
                          color:
                            s.id === 'A'
                              ? 'var(--accent-danger)'
                              : s.id === 'B'
                                ? 'var(--accent-positive)'
                                : 'var(--accent-warning)',
                        }}
                      >
                        {s.revealedArchetype}
                      </strong>
                      <span className="mono" style={{ fontSize: '0.74rem', color: 'var(--ink-secondary)' }}>
                        偏度 {s.skewness >= 0 ? '+' : ''}
                        {s.skewness.toFixed(2)} · 峰度 {s.rawKurtosis.toFixed(1)}
                      </span>
                      <span className="mono" style={{ fontSize: '0.76rem', fontWeight: 600 }}>
                        真实 PSR(0.5)：{fmtPct(s.truePsr, 1)}{' '}
                        {s.truePsr >= 0.95 ? '✓ 通过' : '✗ 未过 95%'}
                      </span>
                    </div>
                  ) : (
                    <div style={{ fontSize: '0.74rem', color: 'var(--ink-muted)', marginTop: '0.2rem' }}>
                      偏度 / 峰度 / 真实 PSR 已隐藏（点击揭晓）
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          {/* Action Bar */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.65rem', alignItems: 'center' }}>
            {!revealed ? (
              <button type="button" className="btn btn-accent" onClick={handleReveal}>
                <Eye size={16} />
                <span>揭晓 X 光体检报告</span>
              </button>
            ) : (
              <>
                <button type="button" className="btn btn-secondary btn-sm" onClick={handleResetBlind}>
                  <RotateCcw size={14} />
                  <span>重新盲测</span>
                </button>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => setActivePanel('sensitivity')}
                >
                  <Sliders size={14} />
                  <span>进入 Panel B：亲手拉偏度与峰度滑块 →</span>
                </button>
              </>
            )}
            {!revealed && !selectedId && (
              <span style={{ fontSize: '0.8rem', color: 'var(--ink-muted)' }}>
                建议先点击上方某张策略卡片做盲选，再点揭晓体验反差！
              </span>
            )}
          </div>

          {/* Equity Curve Chart */}
          <div className="chart-frame">
            <div style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--ink-primary)', marginBottom: '0.4rem' }}>
              3 年（36 个月）累计净值曲线对照（初始净值 = 1.00）
            </div>
            <LineChartSvg
              series={equitySeries}
              height={265}
              xLabels={(idx) => (idx === 0 ? '起点' : `第 ${idx} 月`)}
              yFormat={(v) => v.toFixed(2)}
              horizontalGuides={[{ y: 1.0, label: '本金线 1.00', color: 'var(--chart-label)' }]}
              ariaLabel="三只匿名策略三年净值曲线对比"
            />
            <div className="chart-legend">
              {equitySeries.map((s) => (
                <span key={s.id} className="legend-item">
                  <span className="legend-swatch" style={{ background: s.color }} />
                  <span>{s.label}</span>
                </span>
              ))}
            </div>
          </div>

          {/* Revealed X-Ray Report */}
          {revealed && (
            <>
              <div
                className="sim-insight"
                style={{
                  background:
                    selectedId === 'A'
                      ? 'var(--accent-danger-soft)'
                      : selectedId === 'B'
                        ? 'var(--accent-positive-soft)'
                        : 'var(--accent-warning-soft)',
                  borderColor:
                    selectedId === 'A'
                      ? 'var(--accent-danger-border)'
                      : selectedId === 'B'
                        ? 'var(--accent-positive-border)'
                        : 'var(--accent-warning-border)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontWeight: 700, marginBottom: '0.3rem' }}>
                  {selectedId === 'B' ? (
                    <CheckCircle2 size={17} color="var(--accent-positive)" />
                  ) : (
                    <ShieldAlert size={17} color={selectedId === 'A' ? 'var(--accent-danger)' : 'var(--accent-warning)'} />
                  )}
                  <span>X 光体检结论</span>
                </div>
                {blindVerdictText()}
              </div>

              {/* Full X-Ray Table */}
              <div className="data-table-wrap" style={{ margin: 0 }}>
                <table className="data-table" style={{ fontSize: '0.78rem' }}>
                  <thead>
                    <tr>
                      <th>策略</th>
                      <th>真实原型</th>
                      <th className="num">夏普</th>
                      <th className="num">最大回撤</th>
                      <th className="num">偏度 γ₃</th>
                      <th className="num">峰度 γ₄</th>
                      <th className="num">正态把握</th>
                      <th className="num">真实 PSR</th>
                      <th className="num">最短实盘</th>
                    </tr>
                  </thead>
                  <tbody>
                    {strategies.map((s) => (
                      <tr
                        key={s.id}
                        style={{
                          background:
                            s.id === 'A'
                              ? 'var(--accent-danger-soft)'
                              : s.id === 'B'
                                ? 'var(--accent-positive-soft)'
                                : undefined,
                        }}
                      >
                        <td>
                          <strong>{BLIND_NAMES[s.id]}</strong>
                        </td>
                        <td style={{ fontSize: '0.8rem' }}>{s.revealedArchetype.split('（')[0]}</td>
                        <td className="num">{s.annualizedSharpe.toFixed(2)}</td>
                        <td className="num" style={{ color: s.maxDrawdown > 0.2 ? 'var(--accent-danger)' : undefined }}>
                          -{fmtPct(s.maxDrawdown, 1)}
                        </td>
                        <td
                          className="num"
                          style={{
                            color: s.skewness < -1 ? 'var(--accent-danger)' : s.skewness > 0.5 ? 'var(--accent-positive)' : undefined,
                            fontWeight: 600,
                          }}
                        >
                          {s.skewness >= 0 ? '+' : ''}
                          {s.skewness.toFixed(2)}
                        </td>
                        <td
                          className="num"
                          style={{ color: s.rawKurtosis > 6 ? 'var(--accent-danger)' : undefined, fontWeight: 600 }}
                        >
                          {s.rawKurtosis.toFixed(1)}
                        </td>
                        <td className="num">{fmtPct(s.normalPsr, 1)}</td>
                        <td
                          className="num"
                          style={{
                            fontWeight: 700,
                            color: s.truePsr >= 0.95 ? 'var(--accent-positive)' : 'var(--accent-danger)',
                          }}
                        >
                          {fmtPct(s.truePsr, 1)}
                        </td>
                        <td className="num" style={{ fontWeight: 600 }}>
                          {fmtYears(s.trueMinTrlYears)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Return Distribution Histogram Explorer */}
              <div className="chart-frame">
                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '0.6rem',
                    marginBottom: '0.55rem',
                  }}
                >
                  <div style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--ink-primary)' }}>
                    月度收益分布直方图 X 光片：{BLIND_NAMES[histTargetId]}（单月最惨{' '}
                    <span className="mono" style={{ color: 'var(--accent-danger)' }}>
                      {fmtPct(activeHistStrategy.worstPeriodReturn, 1)}
                    </span>
                    ，单月最好{' '}
                    <span className="mono" style={{ color: 'var(--accent-positive)' }}>
                      +{fmtPct(activeHistStrategy.bestPeriodReturn, 1)}
                    </span>
                    ）
                  </div>
                  <div className="pill-group">
                    {(['A', 'B', 'C'] as StrategyId[]).map((id) => (
                      <button
                        key={id}
                        type="button"
                        className={`pill-btn ${histTargetId === id ? 'active' : ''}`}
                        onClick={() => setHistTargetId(id)}
                      >
                        看{BLIND_NAMES[id]}分布
                      </button>
                    ))}
                  </div>
                </div>
                <BarChartSvg
                  items={histBarItems}
                  height={210}
                  yFormat={(v) => `${Math.round(v)}月`}
                  ariaLabel={`${BLIND_NAMES[histTargetId]}月度收益分布直方图`}
                />
                <div style={{ fontSize: '0.78rem', color: 'var(--ink-muted)', marginTop: '0.35rem' }}>
                  {histTargetId === 'A'
                    ? `看最左侧那根孤零零的深红色暴雷柱！平时 90% 左右的月份都在右侧温和赚小钱，却隐藏着一次性 ${(strategyMap.A.worstPeriodReturn * 100).toFixed(1)}% 的断崖左尾暴雷（单月回吐近一整年温和盈利）。`
                    : histTargetId === 'B'
                      ? '小亏集中在零线附近被严格截断，而右侧拖出一条漂亮的深青色厚右尾——这就是正偏趋势策略为何 PSR 反超的原因！'
                      : '近似完美的对称钟形曲线（偏度≈0、峰度≈3），只是整体横轴跨度宽得多（32% 年化波动），带来深度回撤煎熬。'}
                </div>
              </div>
            </>
          )}
        </div>
      ) : (
        /* ===== Panel B: PSR & MinTRL Sensitivity Bench ===== */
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
            点下方「复现原论文案例：2 年 SR=1.59 负偏对冲基金」，看真实可信度如何从 98.2% 跌破 95% 红线至 91.3%；再把「观测期长度」滑块拖到 36 个月，看它何时才勉强爬回及格线！
          </div>

          {/* 1-Click Presets */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'center' }}>
            <button
              type="button"
              className={`toggle-chip ${activePreset === 'doc05-hf' ? 'danger-on' : ''}`}
              onClick={applyDoc05HedgeFundPreset}
            >
              <FlaskConical size={14} />
              <span>复现原论文案例：2 年 SR=1.59 负偏对冲基金 ([Doc05-PSR, p.10])</span>
            </button>
            <button
              type="button"
              className={`toggle-chip ${activePreset === 'doc05-hfr' ? 'on' : ''}`}
              onClick={applyDoc05HfrMinTrlPreset}
            >
              <span>对冲基金指数 (HFR) 需熬 4.99 年案例</span>
            </button>
            <button
              type="button"
              className={`toggle-chip ${activePreset === 'pos-trend' ? 'positive-on' : ''}`}
              onClick={applyPositiveTrendPreset}
            >
              <span>正偏趋势原型</span>
            </button>
            <button
              type="button"
              className={`toggle-chip ${activePreset === 'normal' ? 'on' : ''}`}
              onClick={applyNormalPreset}
            >
              <span>正态钟形基准</span>
            </button>
          </div>

          {/* 5 Interactive Sliders */}
          <div className="sim-controls-grid">
            <SliderControl
              id="sim05-sr"
              label="样本年化夏普 SR"
              value={srAnn}
              min={0.5}
              max={3.0}
              step={0.01}
              formatValue={(v) => v.toFixed(2)}
              helpText="策略表面测出来的年化夏普比率"
              onChange={(v) => {
                setSrAnn(v);
                setActivePreset('custom');
              }}
            />
            <SliderControl
              id="sim05-sr-ref"
              label="基准年化夏普 SR*"
              value={srRefAnn}
              min={0.0}
              max={1.5}
              step={0.05}
              formatValue={(v) => v.toFixed(2)}
              helpText="你要证明策略真实夏普必须超过的门槛（0 = 只求不亏钱）"
              onChange={(v) => {
                setSrRefAnn(v);
                setActivePreset('custom');
              }}
            />
            <SliderControl
              id="sim05-skew"
              label="收益偏度 γ₃（正态 = 0）"
              value={skewness}
              min={-3.0}
              max={2.0}
              step={0.05}
              formatValue={(v) => `${v >= 0 ? '+' : ''}${v.toFixed(2)}`}
              helpText="负值 = 捡钢镚撞压路机；正值 = 小亏大赚"
              onChange={(v) => {
                setSkewness(v);
                setActivePreset('custom');
              }}
            />
            <SliderControl
              id="sim05-kurt"
              label="原始峰度 γ₄（正态 = 3）"
              value={rawKurtosis}
              min={3.0}
              max={15.0}
              step={0.1}
              formatValue={(v) => v.toFixed(1)}
              helpText="严格为原始峰度（正态=3，绝非超额峰度=0）；越大尾部越厚"
              onChange={(v) => {
                setRawKurtosis(v);
                setActivePreset('custom');
              }}
            />
            <SliderControl
              id="sim05-months"
              label="观测月数 n"
              value={monthsN}
              min={12}
              max={120}
              step={1}
              formatValue={(v) => `${v}月 (${(v / 12).toFixed(1)}年)`}
              helpText="按月频（q=12）计，拖动观察熬够多少年才能过 95% 门槛"
              onChange={(v) => {
                setMonthsN(v);
                setActivePreset('custom');
              }}
            />
          </div>

          {/* Mathematical Bound / CLT Warnings */}
          {(!pearsonFeasible || psrRes.belowCltThreshold) && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
              {!pearsonFeasible && (
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    padding: '0.6rem 0.85rem',
                    borderRadius: 'var(--radius-sm)',
                    background: 'var(--accent-warning-soft)',
                    border: '1px solid var(--accent-warning-border)',
                    fontSize: '0.82rem',
                    color: 'var(--accent-warning)',
                  }}
                >
                  <AlertTriangle size={15} style={{ flexShrink: 0 }} />
                  <span>
                    <strong>皮尔逊数学界自动保护：</strong>任意真实分布必须满足 原始峰度 γ₄ ≥ γ₃² + 1 ={' '}
                    <span className="mono">{pearsonFloor.toFixed(2)}</span>。当前滑块落入数学不可行区，引擎已自动按可行下界{' '}
                    <span className="mono">{effectiveKurtosis.toFixed(2)}</span> 计算。
                  </span>
                </div>
              )}
              {psrRes.belowCltThreshold && (
                <div
                  style={{
                    fontSize: '0.78rem',
                    color: 'var(--ink-muted)',
                    padding: '0.45rem 0.75rem',
                    borderRadius: 'var(--radius-sm)',
                    background: 'var(--bg-subtle)',
                  }}
                >
                  小样本提示：当前只有 n = {monthsN} 个月（≤ 30），统计近似公式误差会变大，实盘应更加保守（[Doc05-PSR, p.11]）。
                </div>
              )}
            </div>
          )}

          {/* Live Metric Cards */}
          <div className="sim-metrics-grid">
            <MetricCard
              label="天真正态可信度 (PSR)"
              value={fmtPct(psrRes.normalPsr, 1)}
              hint={psrRes.normalPsr >= 0.95 ? '天真视角：看似过 95% 线' : '天真视角：未达 95% 线'}
              tone="neutral"
            />
            <MetricCard
              label="真实体检可信度 (非正态 PSR)"
              value={fmtPct(psrRes.psr, 1)}
              hint={
                psrRes.psr >= 0.95
                  ? `✓ 跨过 95% 置信门槛（相对正态 ${psrRes.psr >= psrRes.normalPsr ? '+' : ''}${((psrRes.psr - psrRes.normalPsr) * 100).toFixed(1)} 个百分点）`
                  : `✗ 跌破 95% 门槛（相对正态 ${((psrRes.psr - psrRes.normalPsr) * 100).toFixed(1)} 个百分点）`
              }
              tone={truePsrTone}
            />
            <MetricCard
              label="正态假定需实盘 (MinTRL)"
              value={fmtYears(minTrlRes.normalYears)}
              hint={
                Number.isFinite(minTrlRes.normalObservations)
                  ? `约 ${Math.ceil(minTrlRes.normalObservations)} 个月（假设钟形曲线）`
                  : '样本夏普需高于基准 SR*'
              }
              tone="neutral"
            />
            <MetricCard
              label="真实最少需实盘 (MinTRL)"
              value={fmtYears(minTrlRes.years)}
              hint={
                Number.isFinite(minTrlRes.observations)
                  ? `需 ${minTrlRes.observations.toFixed(1)} 个月（正态的 ${minTrlPenaltyRatio.toFixed(2)}×）`
                  : '样本夏普未超越基准 SR*'
              }
              tone={
                !Number.isFinite(minTrlRes.years)
                  ? 'danger'
                  : minTrlPenaltyRatio > 1.35
                    ? 'danger'
                    : minTrlPenaltyRatio < 0.95
                      ? 'positive'
                      : 'warning'
              }
            />
          </div>

          {/* PSR vs Track Record Length Chart */}
          <div className="chart-frame">
            <div style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--ink-primary)', marginBottom: '0.4rem' }}>
              PSR 随实盘观测时长演进曲线（6 个月 → 10 年，看负偏肥尾如何把达标时间向右硬生生推迟）
            </div>
            <LineChartSvg
              series={[
                {
                  id: 'normal-psr',
                  label: '正态假定 PSR（忽略偏度峰度）',
                  color: 'var(--ink-faint)',
                  values: psrCurveData.normalCurve,
                  strokeWidth: 2,
                  dashed: true,
                },
                {
                  id: 'true-psr',
                  label: `真实非正态 PSR（γ₃=${skewness.toFixed(2)}, γ₄=${effectiveKurtosis.toFixed(1)}）`,
                  color: psrRes.psr >= 0.95 ? 'var(--accent-positive)' : 'var(--accent-danger)',
                  values: psrCurveData.trueCurve,
                  strokeWidth: 2.8,
                },
              ]}
              height={245}
              yMin={40}
              yMax={102}
              xLabels={(idx) => `${((psrCurveData.monthGrid[idx] ?? 6) / 12).toFixed(1)}年`}
              yFormat={(v) => `${v.toFixed(0)}%`}
              horizontalGuides={[{ y: 95, label: '95% 显著门槛', color: 'var(--accent-positive)' }]}
              verticalGuides={[
                {
                  xIndex: psrCurveData.currentIdx,
                  label: `当前 ${(monthsN / 12).toFixed(1)} 年`,
                  color: 'var(--accent-primary)',
                },
              ]}
              ariaLabel="正态假定与非正态真实 PSR 随观测年限变化曲线"
            />
            <div className="chart-legend">
              <span className="legend-item">
                <span className="legend-swatch" style={{ background: 'var(--ink-faint)' }} />
                <span>正态假定 PSR（虚线）</span>
              </span>
              <span className="legend-item">
                <span
                  className="legend-swatch"
                  style={{ background: psrRes.psr >= 0.95 ? 'var(--accent-positive)' : 'var(--accent-danger)' }}
                />
                <span>真实非正态 PSR（实线）</span>
              </span>
            </div>
          </div>

          {/* Dynamic Intuition Feedback */}
          <div className="sim-insight">
            {activePreset === 'doc05-hf' ? (
              <>
                <strong>原论文复现成功（[Doc05-PSR, p.10]）：</strong>
                这只年化夏普高达 <strong>1.59</strong>（月度 0.458）的 2 年对冲基金，按正态分布看有{' '}
                <strong>{fmtPct(psrRes.normalPsr, 1)}</strong> 的把握击败零基准；可一旦把真实偏度{' '}
                <span className="mono">-2.45</span> 和原始峰度 <span className="mono">10.16</span> 代入，真实 PSR 瞬间跌至{' '}
                <strong style={{ color: 'var(--accent-danger)' }}>{fmtPct(psrRes.psr, 1)}</strong>（淘汰！）。
                试试把上方「观测期长度」滑块拉到 <strong>36 个月（3 年）</strong>，看看它是不是刚好爬回 95.4%（原论文四舍五入记为 95.3%）！
              </>
            ) : srAnn <= srRefAnn ? (
              <>
                <strong>夏普未过线：</strong>当前样本夏普（{srAnn.toFixed(2)}）还没有超过你要证明的基准{' '}
                {srRefAnn.toFixed(2)}，无论跑再久都无法以 95% 置信度证明超越该基准。
              </>
            ) : skewness < -0.5 ? (
              <>
                <strong>负偏度正在惩罚置信度：</strong>因为公式分母里有一项 <code>-γ₃ · SR</code>，当偏度 γ₃ 为负、夏普 SR 为正时，负负得正会急剧拉宽夏普的误差棒！你需要把实盘验证期从正态的{' '}
                <strong>{fmtYears(minTrlRes.normalYears)}</strong> 拉长到 <strong>{fmtYears(minTrlRes.years)}</strong>。
              </>
            ) : skewness > 0.4 && effectiveKurtosis < 6 ? (
              <>
                <strong>正偏度带来“加速验证红利”：</strong>因为右尾盈利拉宽分布时 <code>-γ₃ · SR</code> 为负，真实夏普标准误反而比正态更小——真实 PSR（
                <strong>{fmtPct(psrRes.psr, 1)}</strong>）高于正态估计（{fmtPct(psrRes.normalPsr, 1)}），最短验证期也缩至{' '}
                <strong>{fmtYears(minTrlRes.years)}</strong>！
              </>
            ) : (
              <>
                <strong>肥尾代价直观呈现：</strong>试着把偏度往左拖到 <span className="mono">-2.0</span>、原始峰度拉到{' '}
                <span className="mono">10</span>，你会亲眼看到“明明夏普数字一动没动，真实可信度却断崖式缩水、所需验证年限直接翻倍”。
              </>
            )}
          </div>
        </div>
      )}

      <div className="sim-body" style={{ paddingTop: 0 }}>
        <ChallengeCard
          courseSlug="quant-intuition"
          lessonId={challenge.lessonId}
          challengeId={challenge.challengeId}
          title="闯关任务：用 X 光体检识破“压路机前捡硬币”，选中真稳健策略"
          goal="在 Panel A 盲测中点击选中一只策略并「揭晓 X 光体检报告」，识破高胜率负偏陷阱，最终选中真实非正态 PSR(0.5) ≥ 95% 的「策略乙」。"
          isSolved={challenge.isSolved}
          checklist={challenge.checklist}
          progressLabel={challenge.progressLabel}
          hint={
            activePanel === 'sensitivity'
              ? '请切回「Panel A · 盲测三策略体检台」完成盲选与 X 光揭晓任务！'
              : !revealed
                ? '先点击你认为最稳健的策略卡片，再点击蓝色「揭晓 X 光体检报告」按钮看看三者的偏度与峰度！'
                : '看到真相了吗？策略甲虽然表观夏普和月胜率最高，却暗藏左尾暴雷导致真实 PSR 跌破 95%；点击选中正偏厚右尾的「策略乙」即可通关！'
          }
          insightSummary="恭喜通关！点估计夏普对“左尾暴雷”完全失明：策略甲用 92% 月胜率伪装稳健，真实非正态 PSR 却不及格；反而是胜率平平的策略乙凭借正偏度 γ₃ > 0 压缩了误差棒，拿下最高真实 PSR 与最短实盘验证期。"
          onResetChallenge={resetChallenge}
        />
      </div>
    </section>
  );
}
