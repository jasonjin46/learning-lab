import { useMemo, useState } from 'react';
import { Activity, Grid3X3, ShieldCheck, Users } from 'lucide-react';
import {
  computeEngineerLawyerPosterior,
  computeScreeningBayes,
  DEFAULT_L01_CHALLENGE_INPUT,
  evaluateLesson01Challenge,
  generatePopulationGrid,
  GRINSTEAD_EXAMPLE_4_17_INPUT,
  type PopulationCellStatus,
} from '../math/baseRate';
import { ChallengeCard } from '../../../shell/ui/ChallengeCard';
import { MetricCard } from '../../../shell/ui/MetricCard';
import { SliderControl } from '../../../shell/ui/SliderControl';
import { BarChartSvg } from '../../../shell/ui/SvgChart';

type ViewTab = 'grid' | 'tk1974';
type PresetKey = 'challenge' | 'grinstead' | 'clinic' | 'highspec' | 'custom';

const CELL_COLORS: Record<PopulationCellStatus, string> = {
  TP: 'var(--accent-danger)',
  FN: 'var(--accent-warning)',
  FP: 'var(--accent-primary)',
  TN: 'var(--border-strong)',
};

export function Sim01BaseRateGrid() {
  const [viewTab, setViewTab] = useState<ViewTab>('grid');
  const [preset, setPreset] = useState<PresetKey>('challenge');
  const [prevalence, setPrevalence] = useState<number>(DEFAULT_L01_CHALLENGE_INPUT.prevalence);
  const [sensitivity, setSensitivity] = useState<number>(DEFAULT_L01_CHALLENGE_INPUT.sensitivity);
  const [specificity, setSpecificity] = useState<number>(DEFAULT_L01_CHALLENGE_INPUT.specificity);
  const [confirmatoryTest, setConfirmatoryTest] = useState<boolean>(
    Boolean(DEFAULT_L01_CHALLENGE_INPUT.confirmatoryTest)
  );

  // T&K 1974 Engineer vs Lawyer state
  const [engineerBaseRate, setEngineerBaseRate] = useState<number>(0.7);
  const [likelihoodRatio, setLikelihoodRatio] = useState<number>(1.0);

  const analysis = useMemo(
    () =>
      computeScreeningBayes({
        prevalence,
        sensitivity,
        specificity,
        populationSize: 10000,
        confirmatoryTest,
      }),
    [prevalence, sensitivity, specificity, confirmatoryTest]
  );

  const gridCells = useMemo(
    () => generatePopulationGrid(analysis.effectiveCounts, 100),
    [analysis.effectiveCounts]
  );

  // Compress 10,000 cells into exact per-row contiguous segments for fast, zero-lag SVG rendering
  const rowSegments = useMemo(() => {
    const segs: Array<{ row: number; colStart: number; length: number; status: PopulationCellStatus }> = [];
    for (let r = 0; r < 100; r++) {
      const rowOffset = r * 100;
      let col = 0;
      while (col < 100) {
        const status = gridCells[rowOffset + col].status;
        let len = 1;
        while (col + len < 100 && gridCells[rowOffset + col + len].status === status) {
          len += 1;
        }
        segs.push({ row: r, colStart: col, length: len, status });
        col += len;
      }
    }
    return segs;
  }, [gridCells]);

  const tkResult = useMemo(
    () => computeEngineerLawyerPosterior({ engineerBaseRate, likelihoodRatio }),
    [engineerBaseRate, likelihoodRatio]
  );

  const challengeEval = useMemo(
    () =>
      evaluateLesson01Challenge({
        prevalence,
        sensitivity,
        specificity,
        populationSize: 10000,
        confirmatoryTest,
        analysis,
      }),
    [prevalence, sensitivity, specificity, confirmatoryTest, analysis]
  );

  const applyPreset = (key: Exclude<PresetKey, 'custom'>) => {
    setPreset(key);
    if (key === 'challenge') {
      setPrevalence(DEFAULT_L01_CHALLENGE_INPUT.prevalence);
      setSensitivity(DEFAULT_L01_CHALLENGE_INPUT.sensitivity);
      setSpecificity(DEFAULT_L01_CHALLENGE_INPUT.specificity);
      setConfirmatoryTest(false);
    } else if (key === 'grinstead') {
      setPrevalence(GRINSTEAD_EXAMPLE_4_17_INPUT.prevalence);
      setSensitivity(GRINSTEAD_EXAMPLE_4_17_INPUT.sensitivity);
      setSpecificity(GRINSTEAD_EXAMPLE_4_17_INPUT.specificity);
      setConfirmatoryTest(false);
    } else if (key === 'clinic') {
      setPrevalence(0.1);
      setSensitivity(0.99);
      setSpecificity(0.95);
      setConfirmatoryTest(false);
    } else if (key === 'highspec') {
      setPrevalence(0.001);
      setSensitivity(0.99);
      setSpecificity(0.9998);
      setConfirmatoryTest(false);
    }
  };

  const handleResetChallenge = () => {
    applyPreset('challenge');
    setViewTab('grid');
  };

  const eff = analysis.effectiveCounts;
  const totalPositives = eff.tp + eff.fp;
  const tpShareWidth = totalPositives > 0 ? (eff.tp / totalPositives) * 100 : 0;

  return (
    <section className="sim-card" aria-label="10000人自然频率点阵与基础率谬误实验室">
      <div className="sim-header">
        <div className="sim-title-group">
          <span className="sim-eyebrow">INTERACTIVE LAB 01 · NATURAL FREQUENCY &amp; BASE RATE</span>
          <h3 className="sim-title">10,000 人体检点阵图 &amp; 假阳性淹没实验室</h3>
        </div>
        <div className="pill-group" role="tablist" aria-label="视图切换">
          <button
            type="button"
            role="tab"
            aria-selected={viewTab === 'grid'}
            className={`pill-btn ${viewTab === 'grid' ? 'active' : ''}`}
            onClick={() => setViewTab('grid')}
          >
            <Grid3X3 size={14} style={{ verticalAlign: '-2px', marginRight: '0.3rem' }} />
            10,000 人自然频率点阵
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={viewTab === 'tk1974'}
            className={`pill-btn ${viewTab === 'tk1974' ? 'active' : ''}`}
            onClick={() => setViewTab('tk1974')}
          >
            <Users size={14} style={{ verticalAlign: '-2px', marginRight: '0.3rem' }} />
            T&amp;K 1974 工程师 vs 律师
          </button>
        </div>
      </div>

      <div className="sim-body">
        {viewTab === 'grid' ? (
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
              先在「挑战起点 (0.1%·99%准度)」里盯着 10,000 人方阵中 10 个红点与 100 个蓝点的悬殊对比；接着点一下「开启独立二次复检（仅复检初筛阳性者）」，看阳性可信度如何瞬间从 9.0% 跳上 90.8%！
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', alignItems: 'center' }}>
              <span style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--ink-muted)' }}>经典场景：</span>
              <div className="pill-group" role="group" aria-label="体检筛查预设">
                <button
                  type="button"
                  className={`pill-btn ${preset === 'challenge' ? 'active' : ''}`}
                  onClick={() => applyPreset('challenge')}
                >
                  挑战起点 (0.1%·99%准度)
                </button>
                <button
                  type="button"
                  className={`pill-btn ${preset === 'grinstead' ? 'active' : ''}`}
                  onClick={() => applyPreset('grinstead')}
                >
                  教科书例 4.17 (95%特异度→1.9%)
                </button>
                <button
                  type="button"
                  className={`pill-btn ${preset === 'clinic' ? 'active' : ''}`}
                  onClick={() => applyPreset('clinic')}
                >
                  高危专科门诊 (10%患病率)
                </button>
                <button
                  type="button"
                  className={`pill-btn ${preset === 'highspec' ? 'active' : ''}`}
                  onClick={() => applyPreset('highspec')}
                >
                  极低假阳 (99.98%特异度)
                </button>
              </div>
            </div>

            <div className="sim-controls-grid">
              <SliderControl
                id="sim01-prevalence"
                label="人群真实患病率（基础率）"
                value={prevalence}
                min={0.001}
                max={0.2}
                step={0.001}
                formatValue={(v) => `${(v * 100).toFixed(1)}%`}
                helpText={`10,000 人中有 ${eff.sickTotal} 位真患者、${eff.healthyTotal} 位健康人`}
                onChange={(v) => {
                  setPrevalence(v);
                  setPreset('custom');
                }}
              />
              <SliderControl
                id="sim01-sensitivity"
                label="检测灵敏度 P(+ | 患病)"
                value={sensitivity}
                min={0.5}
                max={0.999}
                step={0.001}
                formatValue={(v) => `${(v * 100).toFixed(1)}%`}
                helpText="真患者被检出阳性的比例（不漏诊）"
                onChange={(v) => {
                  setSensitivity(v);
                  setPreset('custom');
                }}
              />
              <SliderControl
                id="sim01-specificity"
                label="检测特异度 P(- | 健康)"
                value={specificity}
                min={0.85}
                max={0.9999}
                step={0.0001}
                formatValue={(v) => `${(v * 100).toFixed(2)}%`}
                helpText={`单次误报率（假阳性率）= ${((1 - specificity) * 100).toFixed(2)}%`}
                onChange={(v) => {
                  setSpecificity(v);
                  setPreset('custom');
                }}
              />
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.65rem' }}>
              <button
                type="button"
                className={`toggle-chip ${confirmatoryTest ? 'positive-on' : ''}`}
                onClick={() => setConfirmatoryTest((v) => !v)}
              >
                <ShieldCheck size={15} />
                <span>
                  {confirmatoryTest
                    ? '已开启：对初筛阳性者做独立二次复检（串联过滤假阳性）'
                    : '开启独立二次复检（仅复检初筛阳性者）'}
                </span>
              </button>
              <span style={{ fontSize: '0.78rem', color: 'var(--ink-muted)' }}>
                {confirmatoryTest ? (
                  <>
                    复检等效假阳性率 = {((1 - specificity) * 100).toFixed(2)}% × {((1 - specificity) * 100).toFixed(2)}% ={' '}
                    <strong className="mono">{(analysis.effectiveFalsePositiveRate * 100).toFixed(4)}%</strong>
                  </>
                ) : (
                  <>
                    当前单次假阳性率 ={' '}
                    <strong className="mono">{(analysis.effectiveFalsePositiveRate * 100).toFixed(2)}%</strong>
                    （开启二次复检后将降为 {((1 - specificity) * 100).toFixed(2)}% × {((1 - specificity) * 100).toFixed(2)}% ={' '}
                    <span className="mono">{(Math.pow(1 - specificity, 2) * 100).toFixed(4)}%</span>）
                  </>
                )}
              </span>
            </div>

            {/* 100x100 Dot Matrix + Positive Zoom Bar */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))',
                gap: '1rem',
                alignItems: 'stretch',
              }}
            >
              <div className="chart-frame" style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', flexWrap: 'wrap', gap: '0.4rem' }}>
                  <strong style={{ fontSize: '0.84rem', color: 'var(--ink-primary)' }}>
                    100 × 100 全民人群方阵（每 1 小格 = 1 人，共 10,000 人）
                  </strong>
                  <span className="mono" style={{ fontSize: '0.74rem', color: 'var(--ink-muted)' }}>
                    TP={eff.tp} · FN={eff.fn} · FP={eff.fp} · TN={eff.tn}
                  </span>
                </div>
                <svg
                  className="chart-svg"
                  viewBox="0 0 500 500"
                  role="img"
                  aria-label="10000人自然频率点阵图"
                  style={{ maxHeight: '340px', width: '100%' }}
                >
                  <defs>
                    <pattern id="l01-dot-mask" width="5" height="5" patternUnits="userSpaceOnUse">
                      <rect x="0" y="0" width="5" height="5" fill="none" />
                      <rect x="0" y="0" width="5" height="1" fill="var(--chart-surface)" opacity="0.55" />
                      <rect x="0" y="0" width="1" height="5" fill="var(--chart-surface)" opacity="0.55" />
                    </pattern>
                  </defs>
                  {rowSegments.map((seg, idx) => (
                    <rect
                      key={idx}
                      x={seg.colStart * 5}
                      y={seg.row * 5}
                      width={seg.length * 5}
                      height={5}
                      fill={CELL_COLORS[seg.status]}
                      opacity={seg.status === 'TN' ? 0.45 : 0.92}
                    />
                  ))}
                  <rect x="0" y="0" width="500" height="500" fill="url(#l01-dot-mask)" pointerEvents="none" />
                </svg>
                <div className="chart-legend">
                  <span className="legend-item">
                    <span className="legend-swatch" style={{ background: 'var(--accent-danger)', height: '10px' }} />
                    真阳性 TP ({eff.tp}人)
                  </span>
                  <span className="legend-item">
                    <span className="legend-swatch" style={{ background: 'var(--accent-warning)', height: '10px' }} />
                    漏诊 FN ({eff.fn}人)
                  </span>
                  <span className="legend-item">
                    <span className="legend-swatch" style={{ background: 'var(--accent-primary)', height: '10px' }} />
                    健康误报 FP ({eff.fp}人)
                  </span>
                  <span className="legend-item">
                    <span className="legend-swatch" style={{ background: 'var(--border-strong)', height: '10px' }} />
                    真阴性 TN ({eff.tn}人)
                  </span>
                </div>
              </div>

              {/* Zoomed-in Positive Breakdown Box */}
              <div
                className="chart-frame"
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: '0.8rem',
                }}
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.35rem' }}>
                    <Activity size={15} style={{ color: 'var(--accent-danger)' }} />
                    <strong style={{ fontSize: '0.86rem', color: 'var(--ink-primary)' }}>
                      把所有“拿到阳性报告的人”单独拉出来排队
                    </strong>
                  </div>
                  <p style={{ fontSize: '0.8rem', color: 'var(--ink-secondary)', marginBottom: '0.75rem' }}>
                    10,000 人里共有 <strong className="mono">{totalPositives}</strong> 人拿到了阳性报告。其中真正生病的只有{' '}
                    <strong className="mono" style={{ color: 'var(--accent-danger)' }}>
                      {eff.tp} 人
                    </strong>
                    ，另外{' '}
                    <strong className="mono" style={{ color: 'var(--accent-primary)' }}>
                      {eff.fp} 人
                    </strong>
                    全是无辜被吓坏的健康人！
                  </p>

                  {/* Ratio Bar */}
                  <div
                    style={{
                      width: '100%',
                      height: '32px',
                      borderRadius: 'var(--radius-sm)',
                      overflow: 'hidden',
                      display: 'flex',
                      border: '1px solid var(--border-strong)',
                      background: 'var(--bg-subtle)',
                    }}
                    aria-label="阳性人群中真阳性与假阳性比例条"
                  >
                    <div
                      style={{
                        width: `${tpShareWidth}%`,
                        background: 'var(--accent-danger)',
                        transition: 'width 0.2s ease',
                        minWidth: eff.tp > 0 ? '4px' : '0px',
                      }}
                    />
                    <div
                      style={{
                        flex: 1,
                        background: 'var(--accent-primary)',
                        opacity: 0.85,
                      }}
                    />
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      fontSize: '0.75rem',
                      marginTop: '0.35rem',
                      color: 'var(--ink-secondary)',
                    }}
                  >
                    <span>
                      真生病 PPV: <strong className="mono">{(analysis.effectivePpv * 100).toFixed(1)}%</strong>
                    </span>
                    <span>
                      健康误报: <strong className="mono">{((1 - analysis.effectivePpv) * 100).toFixed(1)}%</strong>
                    </span>
                  </div>
                </div>

                {/* Natural Frequency Arithmetic */}
                <div
                  style={{
                    background: 'var(--bg-surface)',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: 'var(--radius-sm)',
                    padding: '0.7rem 0.85rem',
                    fontSize: '0.8rem',
                    lineHeight: 1.6,
                  }}
                >
                  <div style={{ fontWeight: 700, marginBottom: '0.25rem', color: 'var(--ink-primary)' }}>
                    自然频率心算公式（不用背贝叶斯公式）：
                  </div>
                  <div className="mono" style={{ fontSize: '0.78rem', color: 'var(--ink-secondary)' }}>
                    PPV = 真阳性 / 全部阳性
                    <br />
                    ≈ {eff.tp} / ({eff.tp} + {eff.fp}) ={' '}
                    <strong style={{ color: analysis.effectivePpv >= 0.8 ? 'var(--accent-positive)' : 'var(--accent-danger)' }}>
                      {(analysis.effectivePpv * 100).toFixed(1)}%
                    </strong>
                  </div>
                </div>
              </div>
            </div>

            <div className="sim-metrics-grid">
              <MetricCard
                label="阳性预测值 PPV（真患病率）"
                value={`${(analysis.effectivePpv * 100).toFixed(1)}%`}
                hint={confirmatoryTest ? `单次初筛仅 ${(analysis.singleTestPpv * 100).toFixed(1)}%` : '拿到阳性报告后的真实患病概率'}
                tone={analysis.effectivePpv >= 0.8 ? 'positive' : analysis.effectivePpv < 0.25 ? 'danger' : 'warning'}
              />
              <MetricCard
                label="阳性中“虚惊一场”占比"
                value={`${((1 - analysis.effectivePpv) * 100).toFixed(1)}%`}
                hint={`每 ${totalPositives} 位阳性里有 ${eff.fp} 位健康人`}
                tone={1 - analysis.effectivePpv > 0.5 ? 'danger' : 'neutral'}
              />
              <MetricCard
                label="综合检出率（灵敏度）"
                value={`${(analysis.effectiveSensitivity * 100).toFixed(1)}%`}
                hint={`漏诊 FN = ${eff.fn} 人`}
                tone={analysis.effectiveSensitivity >= 0.95 ? 'positive' : 'warning'}
              />
              <MetricCard
                label="阴性预测值 NPV（初筛）"
                value={`${(analysis.singleTestNpv * 100).toFixed(2)}%`}
                hint={`真阴性 TN = ${eff.tn} 人`}
                tone="neutral"
              />
            </div>

            <div className="sim-insight">
              <strong>实时直觉解读：</strong>
              {analysis.effectivePpv < 0.2
                ? `震撼的“基础率淹没”正在发生！哪怕检测准确率高达 ${(specificity * 100).toFixed(1)}%，由于健康人基数（${eff.healthyTotal} 人）是真患者（${eff.sickTotal} 人）的 ${Math.round(eff.healthyTotal / Math.max(1, eff.sickTotal))} 倍，微小的误报率仍制造出 ${eff.fp} 名假阳性，把 ${eff.tp} 名真患者淹没到只剩 ${(analysis.effectivePpv * 100).toFixed(1)}%！`
                : confirmatoryTest
                  ? `两次独立检测的魔法生效了！第一轮先拦下 99% 的健康人，第二轮只对剩下的 ${analysis.singleCounts.tp + analysis.singleCounts.fp} 名阳性复检，把健康人误报连续砍掉两次，假阳性从 ${analysis.singleCounts.fp} 人暴降到 ${eff.fp} 人，PPV 一举跃升至 ${(analysis.effectivePpv * 100).toFixed(1)}%！`
                  : `当患病率提高或特异度达到极高水平时，真阳性（${eff.tp} 人）终于压倒了健康误报（${eff.fp} 人），阳性报告的可信度提升到了 ${(analysis.effectivePpv * 100).toFixed(1)}%。`}
            </div>
          </>
        ) : (
          /* Tab 2: T&K 1974 Engineer vs Lawyer */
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
              保持诊断似然比 <code>LR = 1.0x</code>（中性无信息素描），来回切换「70% 工程师 / 30% 律师」与「30% 工程师 / 70% 律师」，观察绿色理性后验与红色人类锚死 50% 的巨大鸿沟！
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'center' }}>
              <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--ink-muted)' }}>
                T&amp;K (1974) 实验设定群体比例：
              </span>
              <div className="pill-group">
                <button
                  type="button"
                  className={`pill-btn ${Math.abs(engineerBaseRate - 0.7) < 0.01 ? 'active' : ''}`}
                  onClick={() => setEngineerBaseRate(0.7)}
                >
                  70% 工程师 / 30% 律师
                </button>
                <button
                  type="button"
                  className={`pill-btn ${Math.abs(engineerBaseRate - 0.3) < 0.01 ? 'active' : ''}`}
                  onClick={() => setEngineerBaseRate(0.3)}
                >
                  30% 工程师 / 70% 律师
                </button>
              </div>
            </div>

            <div className="sim-controls-grid">
              <SliderControl
                id="sim01-tk-baserate"
                label="工程师人群先验占比（基础率）"
                value={engineerBaseRate}
                min={0.05}
                max={0.95}
                step={0.05}
                formatValue={(v) => `${(v * 100).toFixed(0)}%`}
                helpText={`律师占比 = ${((1 - engineerBaseRate) * 100).toFixed(0)}%`}
                onChange={setEngineerBaseRate}
              />
              <SliderControl
                id="sim01-tk-lr"
                label="人物素描的区分力度（似然比 LR）"
                value={likelihoodRatio}
                min={0.2}
                max={8.0}
                step={0.1}
                formatValue={(v) => `${v.toFixed(1)}x`}
                helpText={
                  Math.abs(likelihoodRatio - 1) < 0.05
                    ? 'LR = 1.0：工程师出现该素描的概率 ÷ 律师出现的概率 = 1.0 倍（即毫无区分力）'
                    : likelihoodRatio > 1
                      ? 'LR > 1：素描特征偏向工程师'
                      : 'LR < 1：素描特征偏向律师'
                }
                onChange={setLikelihoodRatio}
              />
            </div>

            <div className="chart-frame">
              <BarChartSvg
                items={[
                  {
                    label: '群体真实先验',
                    value: tkResult.engineerBaseRate * 100,
                    color: 'var(--ink-muted)',
                    subLabel: 'Base Rate',
                  },
                  {
                    label: '理性贝叶斯后验',
                    value: tkResult.bayesianPosteriorEngineer * 100,
                    color: 'var(--accent-positive)',
                    subLabel: `LR=${tkResult.likelihoodRatio.toFixed(1)}`,
                  },
                  {
                    label: 'T&K 人类受试者中位数',
                    value: tkResult.typicalHeuristicAnchor * 100,
                    color: 'var(--accent-danger)',
                    subLabel: '代表性启发式锚死 50%',
                  },
                ]}
                yFormat={(v) => `${v.toFixed(0)}%`}
                height={235}
                ariaLabel="Tversky与Kahneman 1974工程师与律师基础率忽视对照图"
              />
            </div>

            <div className="sim-insight">
              <strong>实验真相（Tversky &amp; Kahneman, 1974）：</strong>
              当给定一段“毫无信息量”的性格素描（<code>LR = 1.0</code>）时，贝叶斯定理要求概率原封不动保持在群体先验{' '}
              <strong className="mono">{(tkResult.bayesianPosteriorEngineer * 100).toFixed(1)}%</strong>；但现实中受试者被“听起来像中性人设”带偏，无论事前被告知 70% 还是 30%，中位判断全都锚死在{' '}
              <strong className="mono">50.0%</strong>（偏差高达 <strong className="mono">{tkResult.baseRateErrorPp.toFixed(1)} 个百分点</strong>）——只有在<strong>完全不给任何性格素描</strong>时，大家才回答对了 70% 和 30%！
            </div>
          </>
        )}

        <ChallengeCard
          courseSlug="probability-bayesian"
          lessonId="lesson-01-base-rate-fallacy"
          challengeId="ch-01-push-ppv-above-80"
          title="闯关任务：在千分之一罕见病下，把阳性真患病率拉升到 80% 以上"
          goal="保持罕见病前提（患病率 ≤ 0.5%，禁止调高患病率作弊）且综合灵敏度 ≥ 95%，通过开启「开启独立二次复检（仅复检初筛阳性者）」或把单次检测特异度推高至极低假阳性区间，使阳性预测值 PPV ≥ 80%。"
          isSolved={challengeEval.isSolved}
          hint="默认 0.1% 患病率 + 99% 特异度下，PPV 只有约 9.0%。直接点击「开启独立二次复检（仅复检初筛阳性者）」，或者把「检测特异度 P(- | 健康)」拉到 99.97%+，看看假阳性蓝点如何瞬间清空！"
          insightSummary="稀缺事件筛选要想不被假阳性淹没，最实用、最便宜的办法往往不是花天价把单次仪器做到 99.99% 无误，而是用两项相互独立的检测串联复检：第一次筛出极小范围的可疑者，第二次就把假阳性率再乘一遍（1% × 1% = 0.01%），阳性可信度立刻从 9% 跃升到 90% 以上！"
          checklist={challengeEval.checklist}
          progressLabel={challengeEval.progressLabel}
          onResetChallenge={handleResetChallenge}
        />
      </div>
    </section>
  );
}
