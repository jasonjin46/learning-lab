import { useMemo, useState } from 'react';
import { Activity, AlertTriangle, Compass, Layers, RotateCcw } from 'lucide-react';
import {
  buildStylizedYieldCurve,
  ESTRELLA_MISHKIN_TABLE,
  HISTORICAL_CURVE_PRESETS,
  NON_RECESSION_BASELINE_PROB,
  type HistoricalCurvePreset,
  type YieldCurveShape,
} from '../math/yieldCurveProbit';
import { MetricCard } from '../../../shell/ui/MetricCard';
import { SliderControl } from '../../../shell/ui/SliderControl';
import { ChallengeCard } from '../../../shell/ui/ChallengeCard';
import { evaluateL06Challenge } from '../math/challenges';

type ActivePresetId = HistoricalCurvePreset['id'] | 'moderate_inversion' | 'custom';

const DEFAULT_MODERATE = {
  shortRate3m: 5.0,
  expectedPathShift: -0.8,
  termPremium: 0.3,
};

const SHAPE_META: Record<
  YieldCurveShape,
  { label: string; tone: 'positive' | 'warning' | 'danger' | 'neutral'; sub: string }
> = {
  steep: {
    label: '陡峭正向',
    tone: 'positive',
    sub: '10Y − 3M ≥ +2.00%，增长与宽松预期充裕',
  },
  normal: {
    label: '正常向上',
    tone: 'positive',
    sub: '+0.50% ≤ 利差 < +2.00%，常态风险溢价',
  },
  flat: {
    label: '趋平警戒',
    tone: 'warning',
    sub: '0% ≤ 利差 < +0.50%，尚未倒挂但预警已起',
  },
  inverted: {
    label: '曲线倒挂',
    tone: 'danger',
    sub: '10Y < 3M，市场押注高息压制增长、未来被迫降息',
  },
};

function formatSignedPp(v: number, digits = 2): string {
  const sign = v > 0 ? '+' : '';
  return `${sign}${v.toFixed(digits)}%`;
}

function buildProbitInsight(
  spread10y3m: number,
  probPct: number,
  expectedPathShift: number,
  termPremium: number,
  activePreset: HistoricalCurvePreset | null,
): string {
  const noRecessionPct = Math.max(0, 100 - probPct);
  let core: string;

  if (spread10y3m >= 0.76) {
    core = `当前 10Y−3M 利差为 ${formatSignedPp(spread10y3m)}，Estrella–Mishkin 四季度前瞻衰退概率仅 ${probPct.toFixed(1)}%，落在非衰退期常态基线（<10%）之内。注意：陡峭正向曲线不代表经济免疫突发外生冲击，只反映债券市场当前未定价剧烈货币紧缩衰退。`;
  } else if (spread10y3m >= 0) {
    core = `尚未倒挂，但警报已经响起！利差收窄至 ${formatSignedPp(spread10y3m)} 时，4 个季度后的历史统计衰退概率已升至 ${probPct.toFixed(1)}%（是 <10% 常态基线上沿的 ${(probPct / 10).toFixed(1)} 倍）。就像 1990–91 年衰退前夕一样，千万别以为“必须跌破 0% 或超过 50% 才算预警”。`;
  } else if (spread10y3m > -0.82) {
    core = `概率不是确定开关！当前曲线中度倒挂 ${formatSignedPp(spread10y3m)}，4 季度前瞻衰退概率为 ${probPct.toFixed(1)}%——换个角度看，仍有约 ${noRecessionPct.toFixed(1)}% 的概率在 4 个季度后并未陷入衰退！其中预期利率路径贡献 ${formatSignedPp(expectedPathShift)}，期限溢价贡献 ${formatSignedPp(termPremium)}。`;
  } else {
    core = `深度倒挂高危区间（跨过 -0.82% 的 50% 概率门槛）：当前利差 ${formatSignedPp(spread10y3m)} 对应 4 季度后衰退概率 ${probPct.toFixed(1)}%（仍有 ${noRecessionPct.toFixed(1)}% 未入衰可能）。但切忌误读为“央行明天就降息”——从倒挂到衰退往往滞后 4 个季度甚至更长，2022 年硅谷银行正是押注倒挂即降息而撤除对冲，最终酿成崩盘。`;
  }

  if (activePreset) {
    return `${core} 【历史情境提示：${activePreset.title}】${activePreset.caution}`;
  }
  return core;
}

export function Sim06YieldCurveProbit() {
  const [activePreset, setActivePreset] = useState<ActivePresetId>('moderate_inversion');
  const [shortRate3m, setShortRate3m] = useState(DEFAULT_MODERATE.shortRate3m);
  const [expectedPathShift, setExpectedPathShift] = useState(DEFAULT_MODERATE.expectedPathShift);
  const [termPremium, setTermPremium] = useState(DEFAULT_MODERATE.termPremium);
  const [showDecomposition, setShowDecomposition] = useState(true);

  const selectedHistorical = useMemo(
    () => HISTORICAL_CURVE_PRESETS.find((p) => p.id === activePreset) ?? null,
    [activePreset],
  );

  const curve = useMemo(
    () => buildStylizedYieldCurve(shortRate3m, expectedPathShift, termPremium),
    [shortRate3m, expectedPathShift, termPremium],
  );

  const applyHistoricalPreset = (preset: HistoricalCurvePreset) => {
    setActivePreset(preset.id);
    setShortRate3m(preset.shortRate3m);
    setExpectedPathShift(preset.expectedPathShift);
    setTermPremium(preset.termPremium);
  };

  const resetDefault = () => {
    setActivePreset('moderate_inversion');
    setShortRate3m(DEFAULT_MODERATE.shortRate3m);
    setExpectedPathShift(DEFAULT_MODERATE.expectedPathShift);
    setTermPremium(DEFAULT_MODERATE.termPremium);
  };

  const l06Challenge = useMemo(
    () =>
      evaluateL06Challenge({
        shortRate3m,
        expectedPathShift,
        termPremium,
      }),
    [shortRate3m, expectedPathShift, termPremium],
  );

  // --- SVG 1: Stylized Yield Curve (3M -> 30Y) ---
  const ycWidth = 420;
  const ycHeight = 256;
  const ycPad = { top: 26, right: 24, bottom: 38, left: 48 };
  const ycPlotW = ycWidth - ycPad.left - ycPad.right;
  const ycPlotH = ycHeight - ycPad.top - ycPad.bottom;

  const ycBounds = useMemo(() => {
    const allYields = curve.points.flatMap((pt) => [
      pt.yieldPp,
      shortRate3m + pt.expectedRateComponentPp,
    ]);
    const minVal = Math.min(...allYields);
    const maxVal = Math.max(...allYields);
    const span = Math.max(2.0, maxVal - minVal);
    const yMin = Math.floor((minVal - span * 0.18) * 2) / 2;
    const yMax = Math.ceil((maxVal + span * 0.22) * 2) / 2;
    return { yMin, yMax: Math.max(yMin + 2.0, yMax) };
  }, [curve, shortRate3m]);

  const ycMapX = (idx: number) => ycPad.left + (idx / (curve.points.length - 1)) * ycPlotW;
  const ycMapY = (val: number) =>
    ycPad.top + ycPlotH * (1 - (val - ycBounds.yMin) / (ycBounds.yMax - ycBounds.yMin));

  const ycMainPath = curve.points
    .map((pt, i) => `${ycMapX(i).toFixed(1)},${ycMapY(pt.yieldPp).toFixed(1)}`)
    .join(' ');
  const ycExpPath = curve.points
    .map(
      (pt, i) =>
        `${ycMapX(i).toFixed(1)},${ycMapY(shortRate3m + pt.expectedRateComponentPp).toFixed(1)}`,
    )
    .join(' ');

  const ycAreaPolygon = useMemo(() => {
    const topPts = curve.points.map(
      (pt, i) => `${ycMapX(i).toFixed(1)},${ycMapY(pt.yieldPp).toFixed(1)}`,
    );
    const botPts = [...curve.points]
      .reverse()
      .map((pt, revIdx) => {
        const origIdx = curve.points.length - 1 - revIdx;
        return `${ycMapX(origIdx).toFixed(1)},${ycMapY(shortRate3m + pt.expectedRateComponentPp).toFixed(1)}`;
      });
    return [...topPts, ...botPts].join(' ');
  }, [curve, shortRate3m, ycBounds]);

  const ycTicks = useMemo(() => {
    const out: number[] = [];
    const steps = 4;
    for (let i = 0; i <= steps; i++) {
      out.push(ycBounds.yMin + (i / steps) * (ycBounds.yMax - ycBounds.yMin));
    }
    return out;
  }, [ycBounds]);

  // --- SVG 2: Probit 4Q Recession Probability Curve (S_t in [-3.0, +3.5] pp) ---
  const pbWidth = 420;
  const pbHeight = 256;
  const pbPad = { top: 26, right: 20, bottom: 38, left: 46 };
  const pbPlotW = pbWidth - pbPad.left - pbPad.right;
  const pbPlotH = pbHeight - pbPad.top - pbPad.bottom;
  const pbMinSpread = -3.0;
  const pbMaxSpread = 3.5;

  const pbMapX = (s: number) =>
    pbPad.left + ((s - pbMinSpread) / (pbMaxSpread - pbMinSpread)) * pbPlotW;
  const pbMapY = (pct: number) => pbPad.top + pbPlotH * (1 - pct / 100);

  const probitPolyline = curve.probabilityCurve
    .map((pt) => `${pbMapX(pt.spreadPp).toFixed(1)},${pbMapY(pt.probabilityPct).toFixed(1)}`)
    .join(' ');

  const clampedSpreadForDot = Math.max(pbMinSpread, Math.min(pbMaxSpread, curve.spread10y3m));
  const dotX = pbMapX(clampedSpreadForDot);
  const dotY = pbMapY(curve.recessionProb4QPct);
  const isSpreadClipped =
    curve.spread10y3m < pbMinSpread - 1e-6 || curve.spread10y3m > pbMaxSpread + 1e-6;

  const landmarkRows = useMemo(
    () =>
      ESTRELLA_MISHKIN_TABLE.filter((r) =>
        [2.74, 0.76, 0.02, -0.5, -0.82, -2.18].includes(r.spreadPp),
      ),
    [],
  );

  const shapeInfo = SHAPE_META[curve.curveShape];
  const probTone: 'positive' | 'warning' | 'danger' =
    curve.signalLevel === 'baseline'
      ? 'positive'
      : curve.signalLevel === 'high-alert'
        ? 'danger'
        : 'warning';
  const baselineRatio = curve.recessionProb4Q / NON_RECESSION_BASELINE_PROB;

  return (
    <section className="sim-card" aria-label="收益率曲线与四季度衰退概率模拟器">
      <div className="sim-header">
        <div className="sim-title-group">
          <span className="sim-eyebrow">INTERACTIVE LAB 06 · YIELD CURVE &amp; PROBIT MODEL</span>
          <h3 className="sim-title">收益率曲线形态 × Estrella–Mishkin (1996) 四季度衰退概率雷达</h3>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'center' }}>
          <button
            type="button"
            className={`toggle-chip ${showDecomposition ? 'on' : ''}`}
            onClick={() => setShowDecomposition((v) => !v)}
          >
            <Layers size={14} />
            <span>{showDecomposition ? '预期路径 vs 期限溢价：显' : '预期路径 vs 期限溢价：隐'}</span>
          </button>
          <button type="button" className="btn btn-secondary btn-sm" onClick={resetDefault}>
            <RotateCcw size={14} />
            <span>重置 -0.50% 倒挂例</span>
          </button>
        </div>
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
          先看默认「中度倒挂 (-0.50% ≈ 40%)」——衰退概率约 <code>39.9%</code>（仍有 ~60% 不衰退！）；再依次点击下方历史情境芯片，或拖动「未来短期利率路径预期变化 (10Y 预期项)」滑块，同步观察左侧收益率曲线倒挂与右侧红点沿 Probit S 型曲线滑行。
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
            <Compass size={14} />
            真实历史 / 教学情境：
          </span>
          <div className="pill-group" role="group" aria-label="收益率曲线历史预设">
            <button
              type="button"
              className={`pill-btn ${activePreset === 'moderate_inversion' ? 'active' : ''}`}
              onClick={resetDefault}
            >
              中度倒挂 (-0.50% ≈ 40%)
            </button>
            {HISTORICAL_CURVE_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                className={`pill-btn ${activePreset === preset.id ? 'active' : ''}`}
                onClick={() => applyHistoricalPreset(preset)}
              >
                {preset.title}
              </button>
            ))}
          </div>
        </div>

        {/* Sliders */}
        <div className="sim-controls-grid">
          <SliderControl
            id="sim06-short-rate"
            label="当前 3 个月短债利率 (3M 美债)"
            value={shortRate3m}
            min={0.25}
            max={16.0}
            step={0.05}
            formatValue={(v) => `${v.toFixed(2)}%`}
            helpText="反映央行当前政策利率松紧（债券等价口径）"
            onChange={(v) => {
              setShortRate3m(v);
              setActivePreset('custom');
            }}
          />
          <SliderControl
            id="sim06-expected-shift"
            label="未来短期利率路径预期变化 (10Y 预期项)"
            value={expectedPathShift}
            min={-3.5}
            max={2.5}
            step={0.05}
            formatValue={(v) => formatSignedPp(v)}
            helpText="负值代表市场押注经济降温、未来央行将被迫降息"
            onChange={(v) => {
              setExpectedPathShift(v);
              setActivePreset('custom');
            }}
          />
          <SliderControl
            id="sim06-term-premium"
            label="10 年期期限溢价 (Term Premium)"
            value={termPremium}
            min={-0.5}
            max={2.0}
            step={0.05}
            formatValue={(v) => formatSignedPp(v)}
            helpText="正常为正（久期与通胀补偿）；QE 与安全资产需求可将其压低"
            onChange={(v) => {
              setTermPremium(v);
              setActivePreset('custom');
            }}
          />
        </div>

        {/* Dual Synchronized SVG Charts */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))',
            gap: '0.85rem',
          }}
        >
          {/* Left Chart: Yield Curve */}
          <div className="chart-frame">
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'baseline',
                marginBottom: '0.35rem',
                gap: '0.5rem',
              }}
            >
              <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--ink-primary)' }}>
                A. 美债收益率曲线（3 个月 → 30 年）
              </span>
              <span
                className="mono"
                style={{
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  color: curve.spread10y3m < 0 ? 'var(--accent-danger)' : 'var(--accent-positive)',
                }}
              >
                10Y−3M = {formatSignedPp(curve.spread10y3m)}
              </span>
            </div>

            <svg
              className="chart-svg"
              viewBox={`0 0 ${ycWidth} ${ycHeight}`}
              role="img"
              aria-label="3 个月至 30 年美债收益率曲线及预期与期限溢价拆解"
            >
              {/* Horizontal grid */}
              {ycTicks.map((val, idx) => {
                const y = ycMapY(val);
                return (
                  <g key={idx}>
                    <line
                      x1={ycPad.left}
                      y1={y}
                      x2={ycWidth - ycPad.right}
                      y2={y}
                      stroke="var(--chart-grid)"
                      strokeWidth={1}
                    />
                    <text
                      x={ycPad.left - 7}
                      y={y + 3.5}
                      textAnchor="end"
                      fontSize={10}
                      fill="var(--chart-label)"
                      fontFamily="var(--font-mono)"
                    >
                      {val.toFixed(1)}%
                    </text>
                  </g>
                );
              })}

              {/* 3M reference line to make inversion visually unmistakable */}
              <line
                x1={ycPad.left}
                y1={ycMapY(curve.yield3mPp)}
                x2={ycWidth - ycPad.right}
                y2={ycMapY(curve.yield3mPp)}
                stroke={curve.spread10y3m < 0 ? 'var(--accent-danger)' : 'var(--chart-axis)'}
                strokeWidth={1.2}
                strokeDasharray="4 4"
              />
              {(() => {
                const refBaseY = ycMapY(curve.yield3mPp);
                const refLabelY =
                  curve.spread10y3m < 0
                    ? Math.max(ycPad.top + 11, refBaseY - 6)
                    : Math.min(ycPad.top + ycPlotH - 5, refBaseY + 14);
                const refPillW = 114;
                const refPillX = ycWidth - ycPad.right - refPillW;
                return (
                  <g>
                    <rect
                      x={refPillX}
                      y={refLabelY - 10.5}
                      width={refPillW}
                      height={14}
                      rx={3}
                      fill="var(--chart-surface)"
                      fillOpacity={0.9}
                    />
                    <text
                      x={ycWidth - ycPad.right - 3}
                      y={refLabelY}
                      textAnchor="end"
                      fontSize={9.5}
                      fontWeight={600}
                      fill={curve.spread10y3m < 0 ? 'var(--accent-danger)' : 'var(--chart-label)'}
                      fontFamily="var(--font-sans)"
                    >
                      3M 短端水平 ({curve.yield3mPp.toFixed(2)}%)
                    </text>
                  </g>
                );
              })()}

              {/* Term premium shaded band */}
              {showDecomposition && (
                <>
                  <polygon
                    points={ycAreaPolygon}
                    fill={termPremium >= 0 ? 'var(--accent-positive-soft)' : 'var(--accent-warning-soft)'}
                    opacity={0.75}
                  />
                  <polyline
                    fill="none"
                    stroke="var(--chart-label)"
                    strokeWidth={1.6}
                    strokeDasharray="5 4"
                    points={ycExpPath}
                  />
                </>
              )}

              {/* Spread vertical indicator at 10Y (index 5) */}
              <line
                x1={ycMapX(5)}
                y1={ycMapY(curve.yield3mPp)}
                x2={ycMapX(5)}
                y2={ycMapY(curve.yield10yPp)}
                stroke={curve.spread10y3m < 0 ? 'var(--accent-danger)' : 'var(--accent-positive)'}
                strokeWidth={2.2}
                strokeOpacity={0.75}
              />

              {/* Main yield curve */}
              <polyline
                fill="none"
                stroke={curve.spread10y3m < 0 ? 'var(--accent-danger)' : 'var(--accent-primary)'}
                strokeWidth={2.8}
                strokeLinejoin="round"
                strokeLinecap="round"
                points={ycMainPath}
              />

              {/* Tenor points & labels */}
              {curve.points.map((pt, i) => {
                const cx = ycMapX(i);
                const cy = ycMapY(pt.yieldPp);
                const isKey = pt.tenor === '3M' || pt.tenor === '10Y';
                return (
                  <g key={pt.tenor}>
                    <circle
                      cx={cx}
                      cy={cy}
                      r={isKey ? 5 : 3.4}
                      fill={
                        isKey
                          ? curve.spread10y3m < 0
                            ? 'var(--accent-danger)'
                            : 'var(--accent-primary)'
                          : 'var(--chart-surface)'
                      }
                      stroke={curve.spread10y3m < 0 ? 'var(--accent-danger)' : 'var(--accent-primary)'}
                      strokeWidth={2}
                    />
                    {isKey && (() => {
                      const placeBelow =
                        pt.tenor === '10Y'
                          ? curve.spread10y3m < 0
                          : curve.spread10y3m >= 0;
                      const labelY = placeBelow
                        ? Math.min(ycPad.top + ycPlotH - 5, cy + 18)
                        : Math.max(ycPad.top + 11, cy - 11);
                      const pillW = 44;
                      return (
                        <g>
                          <rect
                            x={cx - pillW / 2}
                            y={labelY - 10.5}
                            width={pillW}
                            height={14}
                            rx={4}
                            fill="var(--chart-surface)"
                            fillOpacity={0.92}
                            stroke="var(--border-subtle)"
                            strokeWidth={0.75}
                          />
                          <text
                            x={cx}
                            y={labelY}
                            textAnchor="middle"
                            fontSize={9.5}
                            fontWeight={700}
                            fill="var(--chart-label-strong)"
                            fontFamily="var(--font-mono)"
                          >
                            {pt.yieldPp.toFixed(2)}%
                          </text>
                        </g>
                      );
                    })()}
                    <text
                      x={cx}
                      y={ycHeight - 12}
                      textAnchor="middle"
                      fontSize={10}
                      fontWeight={isKey ? 700 : 500}
                      fill={isKey ? 'var(--chart-label-strong)' : 'var(--chart-label)'}
                      fontFamily="var(--font-mono)"
                    >
                      {pt.tenor}
                    </text>
                  </g>
                );
              })}

              {/* X baseline */}
              <line
                x1={ycPad.left}
                y1={ycPad.top + ycPlotH}
                x2={ycWidth - ycPad.right}
                y2={ycPad.top + ycPlotH}
                stroke="var(--chart-axis)"
                strokeWidth={1}
              />
            </svg>

            <div className="chart-legend">
              <span className="legend-item">
                <span
                  className="legend-swatch"
                  style={{ background: curve.spread10y3m < 0 ? 'var(--accent-danger)' : 'var(--accent-primary)' }}
                />
                总收益率（预期 + 期限溢价）
              </span>
              {showDecomposition && (
                <span className="legend-item">
                  <span
                    className="legend-swatch"
                    style={{
                      background: 'transparent',
                      borderTop: '2px dashed var(--chart-label)',
                      height: 0,
                    }}
                  />
                  纯预期路径（阴影 = 期限溢价）
                </span>
              )}
            </div>
          </div>

          {/* Right Chart: Estrella-Mishkin Probit Curve */}
          <div className="chart-frame">
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'baseline',
                flexWrap: 'wrap',
                marginBottom: '0.35rem',
                gap: '0.35rem 0.5rem',
              }}
            >
              <span
                style={{
                  fontSize: '0.82rem',
                  fontWeight: 700,
                  color: 'var(--ink-primary)',
                  whiteSpace: 'nowrap',
                }}
              >
                B. Probit 4季衰退概率曲线
              </span>
              <span
                className="mono"
                style={{
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  whiteSpace: 'nowrap',
                  color:
                    probTone === 'danger'
                      ? 'var(--accent-danger)'
                      : probTone === 'warning'
                        ? 'var(--accent-warning)'
                        : 'var(--accent-positive)',
                }}
              >
                4季后衰退概率 = {curve.recessionProb4QPct.toFixed(1)}%
              </span>
            </div>

            <svg
              className="chart-svg"
              viewBox={`0 0 ${pbWidth} ${pbHeight}`}
              role="img"
              aria-label="Estrella 与 Mishkin 1996 四季度前瞻 Probit 衰退概率曲线及当前利差定位点"
            >
              {/* Shaded inversion zone (S < 0) */}
              <rect
                x={pbPad.left}
                y={pbPad.top}
                width={pbMapX(0) - pbPad.left}
                height={pbPlotH}
                fill="var(--accent-danger-soft)"
                opacity={0.65}
              />
              <text
                x={pbPad.left + 8}
                y={pbPad.top + pbPlotH - 9}
                fontSize={9.5}
                fontWeight={600}
                fill="var(--accent-danger)"
                fontFamily="var(--font-sans)"
              >
                倒挂区 (10Y &lt; 3M)
              </text>

              {/* Y grid lines */}
              {[0, 25, 50, 75, 100].map((pct) => {
                const y = pbMapY(pct);
                return (
                  <g key={pct}>
                    <line
                      x1={pbPad.left}
                      y1={y}
                      x2={pbWidth - pbPad.right}
                      y2={y}
                      stroke="var(--chart-grid)"
                      strokeWidth={1}
                    />
                    <text
                      x={pbPad.left - 7}
                      y={y + 3.5}
                      textAnchor="end"
                      fontSize={10}
                      fill="var(--chart-label)"
                      fontFamily="var(--font-mono)"
                    >
                      {pct}%
                    </text>
                  </g>
                );
              })}

              {/* 10% non-recession baseline ceiling */}
              <line
                x1={pbPad.left}
                y1={pbMapY(10)}
                x2={pbWidth - pbPad.right}
                y2={pbMapY(10)}
                stroke="var(--accent-positive)"
                strokeWidth={1.1}
                strokeDasharray="4 3"
              />
              <text
                x={pbWidth - pbPad.right - 3}
                y={pbMapY(10) - 4}
                textAnchor="end"
                fontSize={9}
                fontWeight={600}
                fill="var(--accent-positive)"
                fontFamily="var(--font-sans)"
              >
                常态基线 10%
              </text>

              {/* 50% threshold dashed line */}
              <line
                x1={pbPad.left}
                y1={pbMapY(50)}
                x2={pbWidth - pbPad.right}
                y2={pbMapY(50)}
                stroke="var(--accent-warning)"
                strokeWidth={1.1}
                strokeDasharray="3 3"
              />
              <text
                x={pbWidth - pbPad.right - 3}
                y={pbMapY(50) - 4}
                textAnchor="end"
                fontSize={9}
                fontWeight={600}
                fill="var(--accent-warning)"
                fontFamily="var(--font-sans)"
              >
                50% 线 (-0.82%)
              </text>

              {/* Vertical zero spread divider */}
              <line
                x1={pbMapX(0)}
                y1={pbPad.top}
                x2={pbMapX(0)}
                y2={pbPad.top + pbPlotH}
                stroke="var(--chart-label)"
                strokeWidth={1.2}
                strokeDasharray="4 3"
              />

              {/* Smooth Probit Curve */}
              <polyline
                fill="none"
                stroke="var(--accent-primary)"
                strokeWidth={2.6}
                strokeLinejoin="round"
                strokeLinecap="round"
                points={probitPolyline}
              />

              {/* Published Estrella-Mishkin landmark dots */}
              {landmarkRows.map((row) => (
                <circle
                  key={row.spreadPp}
                  cx={pbMapX(row.spreadPp)}
                  cy={pbMapY(row.officialProbPct)}
                  r={3.2}
                  fill="var(--chart-surface)"
                  stroke="var(--chart-label)"
                  strokeWidth={1.5}
                />
              ))}

              {/* Active crosshair & moving marker dot */}
              <line
                x1={dotX}
                y1={dotY}
                x2={dotX}
                y2={pbPad.top + pbPlotH}
                stroke="var(--accent-danger)"
                strokeWidth={1.2}
                strokeDasharray="3 3"
              />
              <line
                x1={pbPad.left}
                y1={dotY}
                x2={dotX}
                y2={dotY}
                stroke="var(--accent-danger)"
                strokeWidth={1.2}
                strokeDasharray="3 3"
              />
              <circle cx={dotX} cy={dotY} r={8.5} fill="var(--accent-danger-soft)" />
              <circle
                cx={dotX}
                cy={dotY}
                r={5.2}
                fill="var(--accent-danger)"
                stroke="var(--chart-surface)"
                strokeWidth={2}
              />

              {/* Dynamic callout badge near marker */}
              <g
                transform={`translate(${
                  dotX > pbWidth - 130 ? dotX - 112 : dotX + 10
                }, ${Math.max(pbPad.top + 4, Math.min(pbPad.top + pbPlotH - 36, dotY - 18))})`}
              >
                <rect
                  x={0}
                  y={0}
                  width={104}
                  height={30}
                  rx={6}
                  fill="var(--bg-subtle)"
                  fillOpacity={0.96}
                  stroke="var(--border-strong)"
                  strokeWidth={1}
                />
                <text
                  x={52}
                  y={12.5}
                  textAnchor="middle"
                  fontSize={9.2}
                  fontWeight={700}
                  fill="var(--ink-primary)"
                  fontFamily="var(--font-mono)"
                >
                  衰退概率 {curve.recessionProb4QPct.toFixed(1)}%
                </text>
                <text
                  x={52}
                  y={24}
                  textAnchor="middle"
                  fontSize={8.5}
                  fontWeight={600}
                  fill="var(--ink-secondary)"
                  fontFamily="var(--font-mono)"
                >
                  利差 {formatSignedPp(curve.spread10y3m)}
                </text>
              </g>

              {/* X axis ticks */}
              {[-3, -2, -1, 0, 1, 2, 3].map((s) => (
                <text
                  key={s}
                  x={pbMapX(s)}
                  y={pbHeight - 12}
                  textAnchor="middle"
                  fontSize={10}
                  fontWeight={s === 0 ? 700 : 500}
                  fill={s === 0 ? 'var(--chart-label-strong)' : 'var(--chart-label)'}
                  fontFamily="var(--font-mono)"
                >
                  {s > 0 ? `+${s}%` : `${s}%`}
                </text>
              ))}
              <line
                x1={pbPad.left}
                y1={pbPad.top + pbPlotH}
                x2={pbWidth - pbPad.right}
                y2={pbPad.top + pbPlotH}
                stroke="var(--chart-axis)"
                strokeWidth={1}
              />
            </svg>

            <div className="chart-legend">
              <span className="legend-item">
                <span className="legend-swatch" style={{ background: 'var(--accent-primary)' }} />
                Probit 概率映射（1960–1995 官方表拟合）
              </span>
              <span className="legend-item">
                <span
                  className="legend-swatch"
                  style={{ background: 'var(--accent-danger)', width: 8, height: 8, borderRadius: '50%' }}
                />
                当前定位点{isSpreadClipped ? '（已贴边）' : ''}
              </span>
            </div>
          </div>
        </div>

        {/* Live Metrics */}
        <div className="sim-metrics-grid">
          <MetricCard
            label="10年期 − 3个月利差"
            value={formatSignedPp(curve.spread10y3m)}
            hint={`10Y ${curve.yield10yPp.toFixed(2)}% vs 3M ${curve.yield3mPp.toFixed(2)}%（10Y−2Y ${formatSignedPp(curve.spread10y2y)}）`}
            tone={
              curve.spread10y3m < 0
                ? 'danger'
                : curve.spread10y3m < 0.5
                  ? 'warning'
                  : 'positive'
            }
          />
          <MetricCard
            label="4 季度前瞻衰退概率"
            value={`${curve.recessionProb4QPct.toFixed(1)}%`}
            hint={`同期“不陷入衰退”概率仍有 ${(100 - curve.recessionProb4QPct).toFixed(1)}%`}
            tone={probTone}
          />
          <MetricCard
            label="当前曲线形态"
            value={shapeInfo.label}
            hint={shapeInfo.sub}
            tone={shapeInfo.tone}
          />
          <MetricCard
            label="对比非衰退基线 (<10%)"
            value={
              curve.aboveNonRecessionBaseline
                ? `超基线 ${baselineRatio.toFixed(1)}x`
                : '低于基线'
            }
            hint={
              curve.aboveNonRecessionBaseline
                ? '已突破历史扩张期 <10% 常态预警基线'
                : '处于历史扩张期低预警常态区'
            }
            tone={probTone}
          />
        </div>

        {/* Selected historical preset detail card */}
        {selectedHistorical && (
          <div
            style={{
              padding: '0.78rem 1rem',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--border-strong)',
              background: 'var(--bg-page)',
              fontSize: '0.84rem',
              lineHeight: 1.6,
              color: 'var(--ink-secondary)',
            }}
          >
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                gap: '0.45rem',
                marginBottom: '0.3rem',
              }}
            >
              <AlertTriangle size={15} color="var(--accent-warning)" />
              <strong style={{ color: 'var(--ink-primary)' }}>
                {selectedHistorical.title}（{selectedHistorical.period}）
              </strong>
              <span
                className="mono"
                style={{
                  fontSize: '0.73rem',
                  padding: '0.1rem 0.45rem',
                  borderRadius: '5px',
                  background: 'var(--bg-subtle)',
                  color: 'var(--ink-muted)',
                }}
              >
                {selectedHistorical.epistemicTag} · {selectedHistorical.citation}
              </span>
            </div>
            <div>{selectedHistorical.summary}</div>
          </div>
        )}

        {/* Dynamic Plain-Chinese Insight */}
        <div className="sim-insight">
          <strong style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
            <Activity size={15} color="var(--accent-primary)" />
            实时直觉解读：
          </strong>{' '}
          {buildProbitInsight(
            curve.spread10y3m,
            curve.recessionProb4QPct,
            expectedPathShift,
            termPremium,
            selectedHistorical,
          )}
        </div>

        <ChallengeCard
          courseSlug="money-rates-macro"
          lessonId="lesson-06-yield-curve-recession"
          challengeId="ch-06-probit-recession-alert"
          title="闯关任务：构造跨过 60% 警戒线的深度倒挂与低期限溢价压测"
          goal="下调「未来短期利率路径预期变化」并把「10 年期期限溢价」压至 ≤ +0.15%，使 10Y−3M 利差跨过 -0.82% 进入深度倒挂，将 4 季度前瞻衰退概率推升至 ≥ 60.0%。"
          isSolved={l06Challenge.isSolved}
          hint="默认 -0.50% 中度倒挂对应的衰退概率只有 39.9%。试着把「未来短期利率路径预期变化」向左拖到 -1.30% 以下，同时把「10 年期期限溢价」降到 ≤ +0.15%（也可点击「2022–23 倒挂滞后与 SVB 误读警示」预设对比）。"
          insightSummary="10Y−3M 利差 = 预期利率路径变化 + 期限溢价。因此即使市场对未来降息的预期没变，一旦央行 QE 或避险买盘压低了长期期限溢价，收益率曲线就会更容易深跌进倒挂区、触发更高 Probit 衰退警报——这正是 2008 年后解读曲线倒挂时必须同步排查“体制漂移”的原因。"
          checklist={l06Challenge.checklist}
          progressLabel={l06Challenge.progressLabel}
          onResetChallenge={resetDefault}
        />
      </div>
    </section>
  );
}
