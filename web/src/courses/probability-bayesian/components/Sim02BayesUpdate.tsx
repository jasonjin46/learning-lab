import { useEffect, useMemo, useState } from 'react';
import { GitCommitHorizontal, Pause, Play, Plus, RotateCcw, SkipForward, Trash2 } from 'lucide-react';
import {
  DEFAULT_L02_CHALLENGE_INPUT,
  evaluateLesson02Challenge,
  MAX_EVIDENCE_LR,
  MIN_EVIDENCE_LR,
  runBetaBinomialUpdate,
  runSequentialBayes,
} from '../math/bayesUpdate';
import { ChallengeCard } from '../../../shell/ui/ChallengeCard';
import { MetricCard } from '../../../shell/ui/MetricCard';
import { SliderControl } from '../../../shell/ui/SliderControl';
import { LineChartSvg, type ChartSeries, type HorizontalGuide } from '../../../shell/ui/SvgChart';

type ModeTab = 'sequential' | 'beta';

interface EditableEvidence {
  id: string;
  label: string;
  likelihoodRatio: number;
}

const INITIAL_EVIDENCE: EditableEvidence[] = [
  { id: 'ev-1', label: '初步线索 #1', likelihoodRatio: DEFAULT_L02_CHALLENGE_INPUT.observations[0].likelihoodRatio ?? 2.0 },
];

export function Sim02BayesUpdate() {
  const [modeTab, setModeTab] = useState<ModeTab>('sequential');

  // Sequential mode state
  const [prior, setPrior] = useState<number>(DEFAULT_L02_CHALLENGE_INPUT.prior);
  const [observations, setObservations] = useState<EditableEvidence[]>(INITIAL_EVIDENCE);
  const [revealedCount, setRevealedCount] = useState<number>(INITIAL_EVIDENCE.length);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [nextId, setNextId] = useState<number>(2);

  // Beta-Binomial mode state
  const [alphaPrior, setAlphaPrior] = useState<number>(8);
  const [betaPrior, setBetaPrior] = useState<number>(2);
  const [outcomes, setOutcomes] = useState<Array<0 | 1>>([1, 1, 1, 0, 1, 1, 1, 1, 0, 1]);
  const [betaRevealed, setBetaRevealed] = useState<number>(10);
  const [betaPlaying, setBetaPlaying] = useState<boolean>(false);

  // Playback timer for sequential mode
  useEffect(() => {
    if (!isPlaying) return;
    if (revealedCount >= observations.length) {
      setIsPlaying(false);
      return;
    }
    const timer = window.setInterval(() => {
      setRevealedCount((prev) => {
        if (prev >= observations.length) {
          setIsPlaying(false);
          return prev;
        }
        const next = prev + 1;
        if (next >= observations.length) {
          setIsPlaying(false);
        }
        return next;
      });
    }, 650);
    return () => window.clearInterval(timer);
  }, [isPlaying, revealedCount, observations.length]);

  // Playback timer for Beta-Binomial mode
  useEffect(() => {
    if (!betaPlaying) return;
    if (betaRevealed >= outcomes.length) {
      setBetaPlaying(false);
      return;
    }
    const timer = window.setInterval(() => {
      setBetaRevealed((prev) => {
        if (prev >= outcomes.length) {
          setBetaPlaying(false);
          return prev;
        }
        const next = prev + 1;
        if (next >= outcomes.length) {
          setBetaPlaying(false);
        }
        return next;
      });
    }, 550);
    return () => window.clearInterval(timer);
  }, [betaPlaying, betaRevealed, outcomes.length]);

  const activeObservations = useMemo(
    () => observations.slice(0, Math.min(revealedCount, observations.length)),
    [observations, revealedCount]
  );

  const seqResult = useMemo(
    () => runSequentialBayes({ prior, observations: activeObservations }),
    [prior, activeObservations]
  );

  const fullSeqResult = useMemo(
    () => runSequentialBayes({ prior, observations }),
    [prior, observations]
  );

  const challengeEval = useMemo(
    () =>
      evaluateLesson02Challenge({
        prior,
        observations: activeObservations,
        result: seqResult,
      }),
    [prior, activeObservations, seqResult]
  );

  const betaResult = useMemo(
    () =>
      runBetaBinomialUpdate({
        alphaPrior,
        betaPrior,
        outcomes: outcomes.slice(0, Math.min(betaRevealed, outcomes.length)),
        gridPoints: 121,
      }),
    [alphaPrior, betaPrior, outcomes, betaRevealed]
  );

  const handleAddEvidence = (lr = 4.0, labelPrefix = '强力线索') => {
    if (observations.length >= 6) return;
    const item: EditableEvidence = {
      id: `ev-${nextId}`,
      label: `${labelPrefix} #${nextId}`,
      likelihoodRatio: lr,
    };
    const nextList = [...observations, item];
    setObservations(nextList);
    setNextId((n) => n + 1);
    setRevealedCount(nextList.length);
    setIsPlaying(false);
  };

  const handleUpdateLr = (id: string, lr: number) => {
    setObservations((prev) => prev.map((o) => (o.id === id ? { ...o, likelihoodRatio: lr } : o)));
  };

  const handleRemoveEvidence = (id: string) => {
    if (observations.length <= 1) return;
    setObservations((prev) => {
      const next = prev.filter((o) => o.id !== id);
      setRevealedCount((r) => Math.min(r, next.length));
      return next;
    });
  };

  const handlePlaySequential = () => {
    if (revealedCount >= observations.length) {
      setRevealedCount(0);
    }
    setIsPlaying(true);
  };

  const handleStepSequential = () => {
    setIsPlaying(false);
    setRevealedCount((prev) => (prev < observations.length ? prev + 1 : 0));
  };

  const handleResetChallenge = () => {
    setIsPlaying(false);
    setPrior(DEFAULT_L02_CHALLENGE_INPUT.prior);
    setObservations(INITIAL_EVIDENCE);
    setRevealedCount(INITIAL_EVIDENCE.length);
    setNextId(2);
    setModeTab('sequential');
  };

  const chartSeries: ChartSeries[] = useMemo(
    () => [
      {
        id: 'posterior-h1',
        label: '假设 H1 成立的后验概率 P(H1 | 数据)',
        color: 'var(--accent-primary)',
        values: seqResult.posteriorHistory.map((p) => p * 100),
        strokeWidth: 3,
      },
      {
        id: 'posterior-h0',
        label: '备择假设 H0 概率 P(H0 | 数据)',
        color: 'var(--ink-muted)',
        values: seqResult.posteriorHistory.map((p) => (1 - p) * 100),
        strokeWidth: 1.8,
        dashed: true,
      },
    ],
    [seqResult]
  );

  const chartGuides: HorizontalGuide[] = [
    { y: 90, label: '通关线 90%', color: 'var(--accent-positive)', dashed: true },
    { y: 50, label: '五五开 50%', color: 'var(--chart-axis)', dashed: true },
  ];

  const betaSeries: ChartSeries[] = useMemo(
    () => [
      {
        id: 'beta-prior',
        label: `先验 Beta(${alphaPrior}, ${betaPrior})`,
        color: 'var(--ink-muted)',
        values: betaResult.grid.map((g) => g.priorDensity),
        strokeWidth: 2,
        dashed: true,
      },
      {
        id: 'beta-post',
        label: `后验 Beta(${betaResult.alphaPosterior}, ${betaResult.betaPosterior})`,
        color: 'var(--accent-positive)',
        values: betaResult.grid.map((g) => g.posteriorDensity),
        strokeWidth: 3,
      },
    ],
    [alphaPrior, betaPrior, betaResult]
  );

  const lastStep = seqResult.steps[seqResult.steps.length - 1];

  return (
    <section className="sim-card" aria-label="序贯贝叶斯信念更新与共轭演化实验室">
      <div className="sim-header">
        <div className="sim-title-group">
          <span className="sim-eyebrow">INTERACTIVE LAB 02 · SEQUENTIAL BAYES &amp; CONJUGATE</span>
          <h3 className="sim-title">贝叶斯靶场：信念如何随证据一步步逆转？</h3>
        </div>
        <div className="pill-group" role="tablist" aria-label="模式切换">
          <button
            type="button"
            role="tab"
            aria-selected={modeTab === 'sequential'}
            className={`pill-btn ${modeTab === 'sequential' ? 'active' : ''}`}
            onClick={() => setModeTab('sequential')}
          >
            <GitCommitHorizontal size={14} style={{ verticalAlign: '-2px', marginRight: '0.3rem' }} />
            序贯似然比靶场（离散赔率）
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={modeTab === 'beta'}
            className={`pill-btn ${modeTab === 'beta' ? 'active' : ''}`}
            onClick={() => setModeTab('beta')}
          >
            Beta-Binomial 连续更新（好评对比）
          </button>
        </div>
      </div>

      <div className="sim-body">
        {modeTab === 'sequential' ? (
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
              保持「初始先验信念 P(H1)」在 1.0%，点 4~5 次「添加证据 (LR=4.5)」后再点「从第 0 步播放」，亲眼看着信念天平如何跨过 90% 通关线！
            </div>

            <div className="sim-controls-grid">
              <SliderControl
                id="sim02-prior"
                label="初始先验信念 P(H1)"
                value={prior}
                min={0.005}
                max={0.5}
                step={0.005}
                formatValue={(v) => `${(v * 100).toFixed(1)}%`}
                helpText={`先验赔率 = 1 : ${((1 - prior) / prior).toFixed(1)}（挑战需保持 ≤ 2.0%）`}
                onChange={setPrior}
              />
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem', justifyContent: 'center' }}>
                <span style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--ink-primary)' }}>
                  序贯播放与证据添加（当前 {revealedCount}/{observations.length} 步，上限 6 步）
                </span>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => (isPlaying ? setIsPlaying(false) : handlePlaySequential())}
                  >
                    {isPlaying ? <Pause size={14} /> : <Play size={14} />}
                    <span>{isPlaying ? '暂停播放' : '从第 0 步播放'}</span>
                  </button>
                  <button type="button" className="btn btn-secondary btn-sm" onClick={handleStepSequential}>
                    <SkipForward size={14} />
                    <span>单步推进</span>
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={observations.length >= 6}
                    onClick={() => handleAddEvidence(4.5, '高诊断力证据')}
                  >
                    <Plus size={14} />
                    <span>添加证据 (LR=4.5)</span>
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => {
                      setIsPlaying(false);
                      setRevealedCount(0);
                    }}
                  >
                    <RotateCcw size={14} />
                    <span>归零重放</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Editable Evidence Pipeline */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 230px), 1fr))',
                gap: '0.7rem',
              }}
            >
              {observations.map((obs, idx) => {
                const isRevealed = idx < revealedCount;
                const stepInfo = fullSeqResult.steps[idx];
                return (
                  <div
                    key={obs.id}
                    style={{
                      background: isRevealed ? 'var(--bg-surface)' : 'var(--bg-subtle)',
                      border: `1px solid ${isRevealed ? 'var(--accent-primary-border)' : 'var(--border-subtle)'}`,
                      borderRadius: 'var(--radius-md)',
                      padding: '0.75rem 0.85rem',
                      opacity: isRevealed ? 1 : 0.65,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.45rem',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.4rem' }}>
                      <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--ink-primary)' }}>
                        第 {idx + 1} 步 · {obs.label}
                      </span>
                      {observations.length > 1 && (
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          style={{ padding: '0.2rem 0.35rem' }}
                          aria-label={`删除第 ${idx + 1} 步证据`}
                          onClick={() => handleRemoveEvidence(obs.id)}
                        >
                          <Trash2 size={13} />
                        </button>
                      )}
                    </div>
                    <SliderControl
                      id={`sim02-lr-${obs.id}`}
                      label="似然比 LR = P(E|H1)/P(E|H0)"
                      value={obs.likelihoodRatio}
                      min={MIN_EVIDENCE_LR}
                      max={MAX_EVIDENCE_LR}
                      step={0.1}
                      formatValue={(v) => `${v.toFixed(1)}x`}
                      onChange={(v) => handleUpdateLr(obs.id, v)}
                    />
                    <div className="mono" style={{ fontSize: '0.73rem', color: 'var(--ink-muted)' }}>
                      {isRevealed && stepInfo
                        ? `后验升至 ${(stepInfo.posteriorH1 * 100).toFixed(1)}% (+${stepInfo.decibansAdded.toFixed(1)} dB)`
                        : '尚未揭示（点击播放或单步推进）'}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Live Posterior Probability Bar + Curve */}
            <div className="chart-frame">
              <div style={{ marginBottom: '0.6rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: '0.3rem' }}>
                  <span>
                    信念天平：<strong className="mono" style={{ color: 'var(--accent-primary)' }}>H1 {(seqResult.finalPosteriorH1 * 100).toFixed(1)}%</strong>
                  </span>
                  <span className="mono" style={{ color: 'var(--ink-muted)' }}>
                    H0 {(seqResult.finalPosteriorH0 * 100).toFixed(1)}%
                  </span>
                </div>
                <div
                  style={{
                    width: '100%',
                    height: '16px',
                    borderRadius: '999px',
                    overflow: 'hidden',
                    display: 'flex',
                    background: 'var(--bg-muted)',
                    border: '1px solid var(--border-strong)',
                  }}
                >
                  <div
                    style={{
                      width: `${seqResult.finalPosteriorH1 * 100}%`,
                      background: seqResult.finalPosteriorH1 >= 0.9 ? 'var(--accent-positive)' : 'var(--accent-primary)',
                      transition: 'width 0.25s ease',
                    }}
                  />
                </div>
              </div>

              {seqResult.posteriorHistory.length >= 2 ? (
                <LineChartSvg
                  series={chartSeries}
                  horizontalGuides={chartGuides}
                  yMin={0}
                  yMax={100}
                  yFormat={(v) => `${v.toFixed(0)}%`}
                  xLabels={(idx) => (idx === 0 ? '先验' : `第${idx}步`)}
                  height={240}
                  ariaLabel="贝叶斯序贯更新后验概率演变曲线"
                />
              ) : (
                <div
                  style={{
                    padding: '2.2rem 1rem',
                    textAlign: 'center',
                    fontSize: '0.86rem',
                    color: 'var(--ink-muted)',
                    background: 'var(--bg-surface)',
                    borderRadius: 'var(--radius-sm)',
                  }}
                >
                  当前停留在第 0 步初始先验 <strong className="mono">{(prior * 100).toFixed(1)}%</strong>，点击「单步推进」或「从第 0 步播放」观察信念跃迁！
                </div>
              )}

              <div className="chart-legend">
                <span className="legend-item">
                  <span className="legend-swatch" style={{ background: 'var(--accent-primary)' }} />
                  假设 H1 后验信念 P(H1 | 数据)
                </span>
                <span className="legend-item">
                  <span className="legend-swatch" style={{ background: 'var(--ink-muted)' }} />
                  备择假设 H0 信念 P(H0 | 数据)
                </span>
              </div>
            </div>

            <div className="sim-metrics-grid">
              <MetricCard
                label="当前后验信念 P(H1 | 数据)"
                value={`${(seqResult.finalPosteriorH1 * 100).toFixed(1)}%`}
                hint={`初始先验 ${(prior * 100).toFixed(1)}%`}
                tone={seqResult.finalPosteriorH1 >= 0.9 ? 'positive' : 'neutral'}
              />
              <MetricCard
                label="累计贝叶斯因子 (Bayes Factor)"
                value={`${seqResult.cumulativeBayesFactor.toFixed(1)}x`}
                hint="所有已揭示证据的 LR 连乘积"
                tone={seqResult.cumulativeBayesFactor >= 891 ? 'positive' : 'neutral'}
              />
              <MetricCard
                label="图灵分贝增量 (Decibans)"
                value={`+${(10 * Math.log10(Math.max(1e-9, seqResult.cumulativeBayesFactor))).toFixed(1)} dB`}
                hint={lastStep ? `最新一步 +${lastStep.decibansAdded.toFixed(1)} dB` : '等待第 1 步证据'}
                tone="neutral"
              />
              <MetricCard
                label="后验赔率 (H1 : H0)"
                value={
                  seqResult.finalPosteriorH1 >= 0.5
                    ? `${(seqResult.finalPosteriorH1 / Math.max(1e-9, seqResult.finalPosteriorH0)).toFixed(1)} : 1`
                    : `1 : ${(seqResult.finalPosteriorH0 / Math.max(1e-9, seqResult.finalPosteriorH1)).toFixed(1)}`
                }
                hint="后验赔率 = 先验赔率 × 累计 LR"
                tone="neutral"
              />
            </div>

            <div className="sim-insight">
              <strong>实时直觉解读：</strong>
              当你的先验起点是 <strong className="mono">{(prior * 100).toFixed(1)}%</strong>（对应赔率{' '}
              <span className="mono">
                {prior >= 0.5
                  ? `${(prior / (1 - prior)).toFixed(1)} : 1`
                  : `1 : ${((1 - prior) / prior).toFixed(1)}`}
              </span>
              ）时，单条“有点像”的小线索（<code>LR = 2.0x</code>）只能把后验抬升至{' '}
              <strong className="mono">{(((2 * prior) / (1 + prior)) * 100).toFixed(1)}%</strong>
              {prior <= 0.05
                ? '——起点越怀疑，单条弱证据越撬不动！'
                : '。'}
              但如果你能连续收集到独立高诊断力证据，每一次似然比都在做<strong>乘法暴击</strong>（在对数分贝尺上做加法），累计乘积跨过目标阈值就能把信念逆转到 90% 以上！
            </div>
          </>
        ) : (
          /* Tab 2: Beta-Binomial Conjugate Updating */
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
              先选「电商乐观先验 Beta(8, 2)」，分别点击「小店 10/10 全好评」与「老店 48/50 (96%好评)」，比较两者的后验期望与 90% 后验可信区间宽度，再点「逐条评价动态更新」看钟形曲线如何一步步收窄！
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'center' }}>
              <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--ink-muted)' }}>选择先验信念与卖家好评样例：</span>
              <div className="pill-group">
                <button
                  type="button"
                  className={`pill-btn ${alphaPrior === 1 && betaPrior === 1 ? 'active' : ''}`}
                  onClick={() => {
                    setAlphaPrior(1);
                    setBetaPrior(1);
                  }}
                >
                  均匀先验 Beta(1, 1)
                </button>
                <button
                  type="button"
                  className={`pill-btn ${alphaPrior === 8 && betaPrior === 2 ? 'active' : ''}`}
                  onClick={() => {
                    setAlphaPrior(8);
                    setBetaPrior(2);
                  }}
                >
                  电商乐观先验 Beta(8, 2)
                </button>
                <button
                  type="button"
                  className="pill-btn"
                  onClick={() => {
                    const next: Array<0 | 1> = Array(10).fill(1);
                    setOutcomes(next);
                    setBetaRevealed(next.length);
                    setBetaPlaying(false);
                  }}
                >
                  小店 10/10 全好评
                </button>
                <button
                  type="button"
                  className="pill-btn"
                  onClick={() => {
                    const next: Array<0 | 1> = [...Array(48).fill(1), 0, 0] as Array<0 | 1>;
                    setOutcomes(next);
                    setBetaRevealed(next.length);
                    setBetaPlaying(false);
                  }}
                >
                  老店 48/50 (96%好评)
                </button>
              </div>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', alignItems: 'center' }}>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => {
                  if (betaRevealed >= outcomes.length) setBetaRevealed(0);
                  setBetaPlaying((p) => !p);
                }}
              >
                {betaPlaying ? <Pause size={14} /> : <Play size={14} />}
                <span>{betaPlaying ? '暂停逐条评价' : '逐条评价动态更新'}</span>
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  setBetaPlaying(false);
                  setBetaRevealed((r) => (r < outcomes.length ? r + 1 : 0));
                }}
              >
                <SkipForward size={14} />
                <span>单条推进</span>
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  const next = [...outcomes, 1 as const];
                  setOutcomes(next);
                  setBetaRevealed(next.length);
                }}
              >
                +1 好评
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  const next = [...outcomes, 0 as const];
                  setOutcomes(next);
                  setBetaRevealed(next.length);
                }}
              >
                +1 差评
              </button>
            </div>

            <div className="chart-frame">
              <LineChartSvg
                series={betaSeries}
                yMin={0}
                yFormat={(v) => v.toFixed(1)}
                xLabels={(idx, total) => `${((idx / Math.max(1, total - 1)) * 100).toFixed(0)}%`}
                height={250}
                ariaLabel="Beta-Binomial先验与后验密度曲线"
              />
              <div className="chart-legend">
                <span className="legend-item">
                  <span className="legend-swatch" style={{ background: 'var(--ink-muted)' }} />
                  先验 Beta({alphaPrior}, {betaPrior})（均值 {(betaResult.priorMean * 100).toFixed(1)}%）
                </span>
                <span className="legend-item">
                  <span className="legend-swatch" style={{ background: 'var(--accent-positive)' }} />
                  后验 Beta({betaResult.alphaPosterior}, {betaResult.betaPosterior})（均值 {(betaResult.posteriorMean * 100).toFixed(1)}%）
                </span>
              </div>
            </div>

            <div className="sim-metrics-grid">
              <MetricCard
                label="后验期望真实好评率"
                value={`${(betaResult.posteriorMean * 100).toFixed(1)}%`}
                hint={`观测样本 ${betaResult.successes}/${betaResult.trials} 好评`}
                tone="positive"
              />
              <MetricCard
                label="90% 后验可信区间"
                value={`[${(betaResult.credibleInterval90[0] * 100).toFixed(1)}%, ${(betaResult.credibleInterval90[1] * 100).toFixed(1)}%]`}
                hint="样本越多，钟形曲线越窄越确定"
                tone="neutral"
              />
              <MetricCard
                label="后验参数 (α, β)"
                value={`(${betaResult.alphaPosterior}, ${betaResult.betaPosterior})`}
                hint="共轭先验直接把成功/失败次数相加"
                tone="neutral"
              />
            </div>

            <div className="sim-insight">
              <strong>3Blue1Brown 电商好评直觉：</strong>
              为什么面对“10 个好评 0 差评（100%）”的新店 vs “48 个好评 2 差评（96%）”的老店，老练买家更敢下单老店？因为在共轭先验下（相当于自带 {alphaPrior + betaPrior} 条虚拟背景经验），48/50 的样本量把后验均值稳稳拉向高处且<strong>90% 置信区间更窄</strong>，彻底打破“只看 100% 比率不看样本量”的幻觉！
            </div>
          </>
        )}

        <ChallengeCard
          courseSlug="probability-bayesian"
          lessonId="lesson-02-bayesian-updating"
          challengeId="ch-02-overturn-strong-prior"
          title="闯关任务：用 ≤ 6 步合法证据，把 1% 的怀疑先验逆转到 ≥ 90%"
          goal="保持强怀疑先验 P(H1) ≤ 2%（默认 1%），在不超过 6 步内添加独立证据并调节单步似然比 LR ∈ [1.0, 10.0]，使最终后验信念逆转至 ≥ 90%（累计贝叶斯因子 ≥ 891）。"
          isSolved={challengeEval.isSolved}
          hint="先验赔率是 1 : 99，想翻盘到 9 : 1（90%），累计似然比至少需要 99 × 9 = 891 倍！试着点「添加证据 (LR=4.5)」凑到 4~6 步，并把每步似然比调到 4.0~5.0 以上（或点「从第 0 步播放」看完整个过程）。"
          insightSummary="强先验并非“永不可动摇”，但你必须用足够强度的证据连乘来对抗先验基数：1% 先验逆转到 90% 需要至少 891 倍的累计似然比（约 29.5 分贝）。单靠 1~2 条弱线索不可能翻盘，而 5 条 LR = 4.0 的独立线索（4^5 = 1024）就能让理性信念干净利落地完成逆转！"
          checklist={challengeEval.checklist}
          progressLabel={challengeEval.progressLabel}
          onResetChallenge={handleResetChallenge}
        />
      </div>
    </section>
  );
}
