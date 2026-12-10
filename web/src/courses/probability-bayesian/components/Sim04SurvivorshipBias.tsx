import { useEffect, useMemo, useState } from 'react';
import { Eye, EyeOff, Pause, Plane, Play, RotateCcw, SkipForward, TrendingUp } from 'lucide-react';
import {
  DEFAULT_L04_ARMOR,
  DEFAULT_L04_FUND_INPUT,
  evaluateLesson04Challenge,
  MAX_ARMOR_BUDGET,
  simulateBomberSurvivorship,
  simulateFundCohort,
  type ArmorAllocation,
  type BomberZoneId,
} from '../math/survivorshipBias';
import { ChallengeCard } from '../../../shell/ui/ChallengeCard';
import { MetricCard } from '../../../shell/ui/MetricCard';
import { SliderControl } from '../../../shell/ui/SliderControl';
import { LineChartSvg, type ChartSeries, type HorizontalGuide } from '../../../shell/ui/SvgChart';

type TabKey = 'bomber' | 'funds';

const ZONE_META: Array<{ id: BomberZoneId; short: string; cx: number; cy: number; rx: number; ry: number }> = [
  { id: 'cockpit', short: '驾驶舱/油箱', cx: 320, cy: 86, rx: 24, ry: 34 },
  { id: 'engine', short: '发动机组', cx: 235, cy: 150, rx: 32, ry: 22 },
  { id: 'fuselage', short: '机身蒙皮', cx: 320, cy: 165, rx: 28, ry: 68 },
  { id: 'tailWings', short: '尾翼与外翼', cx: 320, cy: 268, rx: 88, ry: 24 },
];

// Deterministic pseudo-random offsets for rendering bullet dots cleanly inside each zone
function buildHoleDots(cx: number, cy: number, rx: number, ry: number, count: number, seedOffset: number) {
  const dots: Array<{ x: number; y: number }> = [];
  const cap = Math.min(count, 42);
  for (let i = 0; i < cap; i++) {
    const a = ((i * 137.5 + seedOffset * 53) % 360) * (Math.PI / 180);
    const r = Math.sqrt(((i + 0.5) / cap)) * 0.85;
    dots.push({
      x: cx + Math.cos(a) * rx * r,
      y: cy + Math.sin(a) * ry * r,
    });
  }
  return dots;
}

export function Sim04SurvivorshipBias() {
  const [activeTab, setActiveTab] = useState<TabKey>('bomber');
  const [showCrashedPlanes, setShowCrashedPlanes] = useState<boolean>(false);
  const [armor, setArmor] = useState<ArmorAllocation>(DEFAULT_L04_ARMOR);

  // Fund cohort state
  const [numFunds, setNumFunds] = useState<number>(DEFAULT_L04_FUND_INPUT.numFunds);
  const [years, setYears] = useState<number>(DEFAULT_L04_FUND_INPUT.years);
  const [trueAlpha, setTrueAlpha] = useState<number>(DEFAULT_L04_FUND_INPUT.trueAnnualAlpha);
  const [survivalCutoff, setSurvivalCutoff] = useState<number>(DEFAULT_L04_FUND_INPUT.survivalWealthCutoff);
  const [visibleYear, setVisibleYear] = useState<number>(DEFAULT_L04_FUND_INPUT.years);
  const [isPlayingFunds, setIsPlayingFunds] = useState<boolean>(false);

  useEffect(() => {
    if (!isPlayingFunds) return;
    if (visibleYear >= years) {
      setIsPlayingFunds(false);
      return;
    }
    const timer = window.setInterval(() => {
      setVisibleYear((prev) => {
        const next = prev + 1;
        if (next >= years) setIsPlayingFunds(false);
        return Math.min(years, next);
      });
    }, 480);
    return () => window.clearInterval(timer);
  }, [isPlayingFunds, visibleYear, years]);

  const bomberResult = useMemo(
    () =>
      simulateBomberSurvivorship({
        armor,
        numPlanes: 400,
        hitsPerPlane: 2,
        seed: 1943,
      }),
    [armor]
  );

  const fundInput = useMemo(
    () => ({
      numFunds,
      years,
      trueAnnualAlpha: trueAlpha,
      annualVol: DEFAULT_L04_FUND_INPUT.annualVol,
      survivalWealthCutoff: survivalCutoff,
      seed: DEFAULT_L04_FUND_INPUT.seed,
    }),
    [numFunds, years, trueAlpha, survivalCutoff]
  );

  const fundResult = useMemo(() => simulateFundCohort(fundInput), [fundInput]);

  const challengeEval = useMemo(
    () =>
      evaluateLesson04Challenge({
        armor,
        fundInput,
        bomberResult,
        fundResult,
      }),
    [armor, fundInput, bomberResult, fundResult]
  );

  const adjustArmor = (zone: BomberZoneId, delta: number) => {
    setArmor((prev) => {
      const nextVal = Math.max(0, Math.min(4, prev[zone] + delta));
      return { ...prev, [zone]: nextVal };
    });
  };

  const applyWaldOptimal = () => {
    setArmor({ engine: 2, cockpit: 2, fuselage: 0, tailWings: 0 });
  };

  const handleResetChallenge = () => {
    setArmor(DEFAULT_L04_ARMOR);
    setShowCrashedPlanes(false);
    setNumFunds(DEFAULT_L04_FUND_INPUT.numFunds);
    setYears(DEFAULT_L04_FUND_INPUT.years);
    setTrueAlpha(DEFAULT_L04_FUND_INPUT.trueAnnualAlpha);
    setSurvivalCutoff(DEFAULT_L04_FUND_INPUT.survivalWealthCutoff);
    setVisibleYear(DEFAULT_L04_FUND_INPUT.years);
    setIsPlayingFunds(false);
  };

  const visibleTrajectory = useMemo(
    () => fundResult.yearlyTrajectory.slice(0, Math.max(1, visibleYear)),
    [fundResult.yearlyTrajectory, visibleYear]
  );

  const fundChartSeries: ChartSeries[] = useMemo(
    () => [
      {
        id: 'survivor-mean',
        label: '仅看“活下来基金”的表面年化收益',
        color: 'var(--accent-danger)',
        values: visibleTrajectory.map((s) => s.survivorMeanAnnualReturn * 100),
        strokeWidth: 2.8,
      },
      {
        id: 'cohort-mean',
        label: '全样本（含已清盘死基金）真实年化收益',
        color: 'var(--accent-positive)',
        values: visibleTrajectory.map((s) => s.cohortMeanAnnualReturn * 100),
        strokeWidth: 2.5,
      },
    ],
    [visibleTrajectory]
  );

  const fundGuides: HorizontalGuide[] = [
    {
      y: trueAlpha * 100,
      label: `真实 Alpha ${(trueAlpha * 100).toFixed(1)}%`,
      color: 'var(--chart-axis)',
      dashed: true,
    },
  ];

  const remainingBudget = MAX_ARMOR_BUDGET - bomberResult.totalArmorUsed;
  const activeSnap = visibleTrajectory[visibleTrajectory.length - 1];

  return (
    <section className="sim-card" aria-label="幸存者偏差：二战轰炸机装甲与基金坟墓实验室">
      <div className="sim-header">
        <div className="sim-title-group">
          <span className="sim-eyebrow">INTERACTIVE LAB 04 · SURVIVORSHIP &amp; SELECTION BIAS</span>
          <h3 className="sim-title">看不见的坟墓：轰炸机弹孔 &amp; 基金幸存者幻觉</h3>
        </div>
        <div className="pill-group" role="tablist" aria-label="实验室子模块">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'bomber'}
            className={`pill-btn ${activeTab === 'bomber' ? 'active' : ''}`}
            onClick={() => setActiveTab('bomber')}
          >
            <Plane size={14} style={{ verticalAlign: '-2px', marginRight: '0.3rem' }} />
            1. 二战轰炸机弹孔 (Wald 1943)
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'funds'}
            className={`pill-btn ${activeTab === 'funds' ? 'active' : ''}`}
            onClick={() => setActiveTab('funds')}
          >
            <TrendingUp size={14} style={{ verticalAlign: '-2px', marginRight: '0.3rem' }} />
            2. 百支基金幸存者墓地
          </button>
        </div>
      </div>

      <div className="sim-body">
        {activeTab === 'bomber' ? (
          <>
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
              先点「当前视角：仅看返航飞机弹孔（工程师盲区）」切换成「上帝视角」，看红点如何瞬间布满「发动机组」和「驾驶舱/油箱」；再把默认焊在机身尾翼的 4 块装甲改加到发动机与驾驶舱！
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '0.6rem' }}>
              <button
                type="button"
                className={`toggle-chip ${showCrashedPlanes ? 'danger-on' : 'on'}`}
                onClick={() => setShowCrashedPlanes((v) => !v)}
              >
                {showCrashedPlanes ? <Eye size={15} /> : <EyeOff size={15} />}
                <span>
                  {showCrashedPlanes
                    ? '当前视角：上帝视角（含已坠毁飞机全部弹孔）'
                    : '当前视角：仅看返航飞机弹孔（工程师盲区）'}
                </span>
              </button>

              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.5rem' }}>
                <span
                  className="mono"
                  style={{
                    fontSize: '0.8rem',
                    fontWeight: 700,
                    color: remainingBudget < 0 ? 'var(--accent-danger)' : 'var(--ink-primary)',
                  }}
                >
                  已用装甲：{bomberResult.totalArmorUsed} / {MAX_ARMOR_BUDGET} 块
                </span>
                <button type="button" className="btn btn-secondary btn-sm" onClick={applyWaldOptimal}>
                  应用 Wald 逆向最优配甲
                </button>
              </div>
            </div>

            {/* Bomber SVG + Armor Controls Grid */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 270px), 1fr))',
                gap: '1rem',
                alignItems: 'stretch',
              }}
            >
              <div className="chart-frame" style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <svg
                  className="chart-svg"
                  viewBox="0 0 640 340"
                  role="img"
                  aria-label="二战轰炸机四区弹孔分布与装甲位置示意图"
                >
                  {/* Wings */}
                  <polygon
                    points="320,115 70,178 70,210 320,175 570,210 570,178"
                    fill="var(--bg-muted)"
                    stroke="var(--border-strong)"
                    strokeWidth="2"
                  />
                  {/* Tail */}
                  <polygon
                    points="320,250 220,295 220,312 320,288 420,312 420,295"
                    fill="var(--bg-muted)"
                    stroke="var(--border-strong)"
                    strokeWidth="2"
                  />
                  {/* Fuselage body */}
                  <ellipse
                    cx="320"
                    cy="175"
                    rx="34"
                    ry="132"
                    fill="var(--bg-surface)"
                    stroke="var(--border-strong)"
                    strokeWidth="2.2"
                  />
                  {/* Engine nacelles */}
                  <rect x="210" y="132" width="42" height="36" rx="8" fill="var(--bg-subtle)" stroke="var(--border-strong)" strokeWidth="2" />
                  <rect x="388" y="132" width="42" height="36" rx="8" fill="var(--bg-subtle)" stroke="var(--border-strong)" strokeWidth="2" />
                  {/* Cockpit glass */}
                  <ellipse cx="320" cy="86" rx="20" ry="26" fill="var(--accent-primary-soft)" stroke="var(--accent-primary)" strokeWidth="1.8" />

                  {/* Armor Glow Indicators */}
                  {armor.cockpit > 0 && (
                    <ellipse cx="320" cy="86" rx="25" ry="31" fill="none" stroke="var(--accent-positive)" strokeWidth={2 + armor.cockpit} strokeDasharray="5 3" />
                  )}
                  {armor.engine > 0 && (
                    <>
                      <rect x="206" y="128" width="50" height="44" rx="10" fill="none" stroke="var(--accent-positive)" strokeWidth={2 + armor.engine} strokeDasharray="5 3" />
                      <rect x="384" y="128" width="50" height="44" rx="10" fill="none" stroke="var(--accent-positive)" strokeWidth={2 + armor.engine} strokeDasharray="5 3" />
                    </>
                  )}
                  {armor.fuselage > 0 && (
                    <ellipse cx="320" cy="175" rx="38" ry="68" fill="none" stroke="var(--accent-positive)" strokeWidth={2 + armor.fuselage} strokeDasharray="5 3" />
                  )}
                  {armor.tailWings > 0 && (
                    <rect x="216" y="254" width="208" height="60" rx="8" fill="none" stroke="var(--accent-positive)" strokeWidth={2 + armor.tailWings} strokeDasharray="5 3" />
                  )}

                  {/* Bullet holes scaled by observedReturningHits vs trueHits */}
                  {bomberResult.zones.map((z, idx) => {
                    const meta = ZONE_META.find((m) => m.id === z.zone)!;
                    const count = showCrashedPlanes ? z.trueHits : z.observedReturningHits;
                    const scaledCount = Math.max(2, Math.round(count / 10));
                    const dots = buildHoleDots(meta.cx, meta.cy, meta.rx, meta.ry, scaledCount, idx + 1);
                    const mirrorEngineDots =
                      z.zone === 'engine' ? buildHoleDots(409, meta.cy, meta.rx, meta.ry, scaledCount, idx + 9) : [];
                    return (
                      <g key={z.zone}>
                        {dots.map((d, k) => (
                          <circle
                            key={k}
                            cx={d.x}
                            cy={d.y}
                            r="3.2"
                            fill={showCrashedPlanes && (z.zone === 'engine' || z.zone === 'cockpit') ? 'var(--accent-danger)' : 'var(--accent-warning)'}
                            opacity="0.88"
                          />
                        ))}
                        {mirrorEngineDots.map((d, k) => (
                          <circle key={`m-${k}`} cx={d.x} cy={d.y} r="3.2" fill={showCrashedPlanes ? 'var(--accent-danger)' : 'var(--accent-warning)'} opacity="0.88" />
                        ))}
                      </g>
                    );
                  })}

                  {/* Labels */}
                  <text x="320" y="38" textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--ink-primary)">
                    驾驶舱/油箱 (护甲 {armor.cockpit})
                  </text>
                  <text x="148" y="154" textAnchor="end" fontSize="11.5" fontWeight="700" fill="var(--ink-primary)">
                    发动机 (护甲 {armor.engine})
                  </text>
                  <text x="492" y="182" textAnchor="start" fontSize="11.5" fontWeight="700" fill="var(--ink-primary)">
                    机身蒙皮 (护甲 {armor.fuselage})
                  </text>
                  <text x="320" y="330" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="var(--ink-primary)">
                    尾翼与外翼 (护甲 {armor.tailWings})
                  </text>
                </svg>
              </div>

              {/* Zone Stats & Armor Allocation Buttons */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
                {bomberResult.zones.map((z) => {
                  const displayedShare = showCrashedPlanes ? z.trueHitShare : z.observedReturningHitShare;
                  const displayedCount = showCrashedPlanes ? z.trueHits : z.observedReturningHits;
                  return (
                    <div
                      key={z.zone}
                      style={{
                        background: 'var(--bg-surface)',
                        border: '1px solid var(--border-subtle)',
                        borderRadius: 'var(--radius-sm)',
                        padding: '0.65rem 0.8rem',
                        display: 'flex',
                        flexWrap: 'wrap',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '0.5rem',
                      }}
                    >
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontSize: '0.84rem', fontWeight: 700, color: 'var(--ink-primary)' }}>{z.label}</div>
                        <div className="mono" style={{ fontSize: '0.74rem', color: 'var(--ink-muted)' }}>
                          {showCrashedPlanes ? '真实全部中弹' : '返航机弹孔'}: {displayedCount} ({(displayedShare * 100).toFixed(1)}%) · 命中致命率{' '}
                          <strong style={{ color: z.effectiveKillProb > 0.3 ? 'var(--accent-danger)' : 'var(--accent-positive)' }}>
                            {(z.effectiveKillProb * 100).toFixed(1)}%
                          </strong>
                        </div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          disabled={armor[z.zone] <= 0}
                          onClick={() => adjustArmor(z.zone, -1)}
                        >
                          −
                        </button>
                        <span className="mono" style={{ width: '24px', textAlign: 'center', fontWeight: 700 }}>
                          {armor[z.zone]}
                        </span>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          disabled={armor[z.zone] >= 4}
                          onClick={() => adjustArmor(z.zone, 1)}
                        >
                          +
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="sim-metrics-grid">
              <MetricCard
                label="战机出击坠毁率（400 架）"
                value={`${(bomberResult.crashProbability * 100).toFixed(1)}%`}
                hint={`返航 ${bomberResult.returningPlanes} 架 / 坠毁 ${bomberResult.lostPlanes} 架`}
                tone={bomberResult.crashProbability <= 0.18 ? 'positive' : 'danger'}
              />
              <MetricCard
                label="返航机“发动机+驾驶舱”弹孔占比"
                value={`${(bomberResult.observedReturningVitalHitRate * 100).toFixed(1)}%`}
                hint={`真实全军中弹占比高达 ${(bomberResult.trueVitalHitRate * 100).toFixed(1)}%！`}
                tone="warning"
              />
              <MetricCard
                label="装甲总配额消耗"
                value={`${bomberResult.totalArmorUsed} / ${MAX_ARMOR_BUDGET}`}
                hint={remainingBudget < 0 ? '超预算！请拆下多余装甲' : '必须控制在 ≤ 4 块重装甲'}
                tone={remainingBudget < 0 ? 'danger' : 'neutral'}
              />
            </div>
          </>
        ) : (
          /* Tab 2: Fund / Startup Survivorship Graveyard */
          <>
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
              保持「基金经理真实超额能力 Alpha」为 0.0%（纯属运气），把「清盘淘汰净值红线（幸存者过滤阈值）」拉到 80%，再点「按年播放淘汰过程」，亲眼看着零能力基金如何伪造出 +8 个百分点以上的亮眼年化！
            </div>

            <div className="sim-controls-grid">
              <SliderControl
                id="sim04-funds-count"
                label="初始同期成立基金数"
                value={numFunds}
                min={50}
                max={200}
                step={10}
                formatValue={(v) => `${v} 支`}
                onChange={(v) => {
                  setNumFunds(v);
                }}
              />
              <SliderControl
                id="sim04-funds-alpha"
                label="基金经理真实超额能力 Alpha"
                value={trueAlpha}
                min={-0.04}
                max={0.04}
                step={0.005}
                formatValue={(v) => `${v >= 0 ? '+' : ''}${(v * 100).toFixed(1)}%/年`}
                helpText="0.0% 表示全体基金经理纯粹是在随机扔飞镖"
                onChange={(v) => {
                  setTrueAlpha(v);
                }}
              />
              <SliderControl
                id="sim04-funds-cutoff"
                label="清盘淘汰净值红线（幸存者过滤阈值）"
                value={survivalCutoff}
                min={0}
                max={0.95}
                step={0.05}
                formatValue={(v) => (v === 0 ? '0.00 (无淘汰)' : `${(v * 100).toFixed(0)}% 净值以下清盘`)}
                helpText="净值跌破红线的基金被数据库悄悄删库清盘"
                onChange={(v) => {
                  setSurvivalCutoff(v);
                }}
              />
              <SliderControl
                id="sim04-funds-years"
                label="追踪年限 T"
                value={years}
                min={5}
                max={15}
                step={1}
                formatValue={(v) => `${v} 年`}
                onChange={(v) => {
                  setYears(v);
                  setVisibleYear(v);
                }}
              />
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', alignItems: 'center' }}>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => {
                  if (visibleYear >= years) setVisibleYear(1);
                  setIsPlayingFunds((p) => !p);
                }}
              >
                {isPlayingFunds ? <Pause size={14} /> : <Play size={14} />}
                <span>{isPlayingFunds ? '暂停逐年淘汰' : '按年播放淘汰过程'}</span>
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  setIsPlayingFunds(false);
                  setVisibleYear((y) => (y < years ? y + 1 : 1));
                }}
              >
                <SkipForward size={14} />
                <span>推进 1 年 (当前第 {visibleYear} 年)</span>
              </button>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => {
                  setIsPlayingFunds(false);
                  setVisibleYear(years);
                }}
              >
                <RotateCcw size={14} />
                <span>显示全部 {years} 年</span>
              </button>
            </div>

            <div className="chart-frame">
              {visibleTrajectory.length >= 2 ? (
                <LineChartSvg
                  series={fundChartSeries}
                  horizontalGuides={fundGuides}
                  yFormat={(v) => `${v.toFixed(1)}%`}
                  xLabels={(idx) => `第${idx + 1}年`}
                  height={250}
                  ariaLabel="幸存基金与全样本真实年化收益对比曲线"
                />
              ) : (
                <div style={{ padding: '2rem 1rem', textAlign: 'center', fontSize: '0.85rem', color: 'var(--ink-muted)' }}>
                  第 1 年基准点：继续推进年份，观察淘汰清盘如何把“零能力”基金池包装成高收益神话！
                </div>
              )}
              <div className="chart-legend">
                <span className="legend-item">
                  <span className="legend-swatch" style={{ background: 'var(--accent-danger)' }} />
                  表面幸存者年化均值
                </span>
                <span className="legend-item">
                  <span className="legend-swatch" style={{ background: 'var(--accent-positive)' }} />
                  全样本真实年化均值（含坟墓）
                </span>
              </div>
            </div>

            <div className="sim-metrics-grid">
              <MetricCard
                label={`存活 vs 已清盘 (第 ${visibleYear} 年)`}
                value={`${activeSnap?.survivorsRemaining ?? fundResult.survivorCount} / ${numFunds}`}
                hint={`已悄然消失 ${activeSnap?.deadCumulative ?? fundResult.deadCount} 支`}
                tone={(activeSnap?.deadCumulative ?? 0) > 20 ? 'warning' : 'neutral'}
              />
              <MetricCard
                label="广告看到的“幸存者年化”"
                value={`${((activeSnap?.survivorMeanAnnualReturn ?? fundResult.survivorMeanAnnualReturn) * 100).toFixed(1)}%`}
                hint="宣传册只统计还活着的基金"
                tone="warning"
              />
              <MetricCard
                label="真实全样本年化收益"
                value={`${((activeSnap?.cohortMeanAnnualReturn ?? fundResult.cohortMeanAnnualReturn) * 100).toFixed(1)}%`}
                hint={`真实 Alpha = ${(trueAlpha * 100).toFixed(1)}%`}
                tone="neutral"
              />
              <MetricCard
                label="幸存者偏差虚高水分"
                value={`+${(fundResult.survivorshipInflationGap * 100).toFixed(1)} 个百分点`}
                hint="第 T 年末幸存者均值 − 真实全样本均值"
                tone={fundResult.survivorshipInflationGap >= 0.08 ? 'positive' : 'neutral'}
              />
            </div>
          </>
        )}

        <div className="sim-insight">
          <strong>实时直觉解读：</strong>
          返航轰炸机之所以几乎只在机身和尾翼看到弹孔、发动机和驾驶舱却“干干净净”，不是因为发动机防弹，而是因为<strong>中了发动机的飞机全都掉在敌后回不来了</strong>！同样地，当你打开基金排行榜看到“活过 10 年的基金平均年化高达 +{(fundResult.survivorMeanAnnualReturn * 100).toFixed(1)}%”时，千万别忘了统计数据库里悄悄被删掉的 {fundResult.deadCount} 支清盘死基金——剔除它们制造出了高达 <strong className="mono">+{(fundResult.survivorshipInflationGap * 100).toFixed(1)} 个百分点</strong>的虚幻收益！
        </div>

        <ChallengeCard
          courseSlug="probability-bayesian"
          lessonId="lesson-04-survivorship-bias"
          challengeId="ch-04-wald-armor-and-cohort"
          title="闯关任务：同时破解“Wald 战机配甲”与“基金幸存者幻觉”"
          goal="① 在「1. 二战轰炸机弹孔 (Wald 1943)」页签将 ≤ 4 块装甲分配至致命薄弱区，使坠毁率降至 ≤ 18%；② 切换至「2. 百支基金幸存者墓地」页签（保持 ≥50 支基金、≥5 年且真实 Alpha ≤ +2%），调高「清盘淘汰净值红线（幸存者过滤阈值）」，暴露出 ≥ +8.0 个百分点的年化幸存者虚高偏差。"
          isSolved={challengeEval.isSolved}
          hint="第一步：把机身和尾翼上的 2 块默认装甲拆掉，改加到「发动机组=2」「驾驶舱/油箱=2」；第二步：切到「2. 百支基金幸存者墓地」，把「清盘淘汰净值红线（幸存者过滤阈值）」拉到 75%~85% 以上，亲眼看零能力基金池如何虚构出 +8 个百分点以上的业绩水分！"
          insightSummary="无论是战机返航统计还是理财排行榜，决定你看到什么数据的，往往不是事物的本来面貌，而是“能活到统计台前”的筛选门槛。当一个样本经历了严酷的生存过滤，没看见的坟墓（坠毁飞机、倒闭企业、清盘基金）才是真正改写结论的关键半壁江山！"
          checklist={challengeEval.checklist}
          progressLabel={challengeEval.progressLabel}
          onResetChallenge={handleResetChallenge}
        />
      </div>
    </section>
  );
}
