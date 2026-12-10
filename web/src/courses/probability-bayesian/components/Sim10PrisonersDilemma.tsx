import { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, FastForward, Pause, Play, RotateCcw, SkipForward } from 'lucide-react';
import { DEFAULT_L10_CHALLENGE_INPUT } from '../math/challenges';
import {
  computeEssThreshold,
  DEFAULT_L10_CHALLENGE_SEED,
  evaluateL10Challenge,
  playIteratedMatch,
  runEcologicalTournament,
  STRATEGY_CATALOG,
  type StrategyId,
} from '../math/prisonersDilemma';
import { ChallengeCard } from '../../../shell/ui/ChallengeCard';
import { MetricCard } from '../../../shell/ui/MetricCard';
import { SliderControl } from '../../../shell/ui/SliderControl';
import { LineChartSvg, type ChartSeries, type HorizontalGuide } from '../../../shell/ui/SvgChart';

type LabView = 'ecology' | 'duel';

const RESCUE_GENEROUS_SHARES: Partial<Record<StrategyId, number>> = {
  TFT: 0.15,
  GTFT: 0.25,
  TF2T: 0.15,
  ALL_D: 0.3,
  ALL_C: 0.15,
};

export function Sim10PrisonersDilemma() {
  const [labView, setLabView] = useState<LabView>('ecology');

  // Ecological Tournament state
  const [includeGenerous, setIncludeGenerous] = useState<boolean>(false);
  const [noise, setNoise] = useState<number>(DEFAULT_L10_CHALLENGE_INPUT.noise);
  const [roundsPerMatch, setRoundsPerMatch] = useState<number>(DEFAULT_L10_CHALLENGE_INPUT.roundsPerMatch);
  const [totalGenerations] = useState<number>(DEFAULT_L10_CHALLENGE_INPUT.generations ?? 30);
  const [visibleGen, setVisibleGen] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [phase1NoisyCollapseObserved, setPhase1NoisyCollapseObserved] = useState<boolean>(
    DEFAULT_L10_CHALLENGE_INPUT.phase1NoisyCollapseObserved
  );

  // 1v1 Duel & ESS Inspector state
  const [duelStrategyA, setDuelStrategyA] = useState<StrategyId>('JOSS');
  const [duelStrategyB, setDuelStrategyB] = useState<StrategyId>('TFT');
  const [continuationW, setContinuationW] = useState<number>(0.75);

  const initialShares = includeGenerous
    ? RESCUE_GENEROUS_SHARES
    : DEFAULT_L10_CHALLENGE_INPUT.initialShares;

  const fullTournament = useMemo(
    () =>
      runEcologicalTournament({
        initialShares,
        roundsPerMatch,
        noise,
        generations: totalGenerations,
        seed: DEFAULT_L10_CHALLENGE_INPUT.seed ?? DEFAULT_L10_CHALLENGE_SEED,
      }),
    [initialShares, roundsPerMatch, noise, totalGenerations]
  );

  // Playback timer with clean unmount cleanup
  useEffect(() => {
    if (!isPlaying) return;
    if (visibleGen >= totalGenerations) {
      setIsPlaying(false);
      return;
    }
    const timer = window.setInterval(() => {
      setVisibleGen((prev) => {
        const next = Math.min(totalGenerations, prev + 1);
        if (next >= totalGenerations) {
          setIsPlaying(false);
        }
        return next;
      });
    }, 110);
    return () => window.clearInterval(timer);
  }, [isPlaying, visibleGen, totalGenerations]);

  // Detect Phase 1 observation only when learner has actually stepped/played >= 15 gens in noisy collapse regime
  const currentRow = fullTournament.timeline[Math.min(visibleGen, fullTournament.timeline.length - 1)];

  useEffect(() => {
    if (
      !phase1NoisyCollapseObserved &&
      !includeGenerous &&
      noise >= 0.08 &&
      visibleGen >= 15 &&
      fullTournament.timeline
        .slice(0, visibleGen + 1)
        .some((row) => row.generation >= 15 && row.allDefectShare > row.cooperativeShare)
    ) {
      setPhase1NoisyCollapseObserved(true);
    }
  }, [phase1NoisyCollapseObserved, includeGenerous, noise, visibleGen, fullTournament.timeline]);

  const challengeEval = useMemo(
    () =>
      evaluateL10Challenge({
        initialShares,
        roundsPerMatch,
        noise,
        generations: totalGenerations,
        seed: DEFAULT_L10_CHALLENGE_INPUT.seed ?? DEFAULT_L10_CHALLENGE_SEED,
        phase1NoisyCollapseObserved,
      }),
    [initialShares, roundsPerMatch, noise, totalGenerations, phase1NoisyCollapseObserved]
  );

  const visibleTimeline = useMemo(
    () => fullTournament.timeline.slice(0, Math.max(2, visibleGen + 1)),
    [fullTournament.timeline, visibleGen]
  );

  const ecologySeries: ChartSeries[] = useMemo(() => {
    const base: ChartSeries[] = [
      {
        id: 'coop-family',
        label: '合作阵营总份额 (TFT/GTFT/TF2T/ALL_C)',
        color: 'var(--accent-positive)',
        values: visibleTimeline.map((r) => r.cooperativeShare * 100),
        strokeWidth: 3,
      },
      {
        id: 'tft-share',
        label: '纯一报还一报 (TFT)',
        color: 'var(--accent-primary)',
        values: visibleTimeline.map((r) => r.shares.TFT * 100),
        strokeWidth: 2.2,
      },
      {
        id: 'all-d-share',
        label: '永远背叛 (ALL D)',
        color: 'var(--accent-danger)',
        values: visibleTimeline.map((r) => r.shares.ALL_D * 100),
        strokeWidth: 2.6,
        dashed: true,
      },
    ];
    if (includeGenerous) {
      base.push({
        id: 'generous-share',
        label: '宽容策略合计 (GTFT + TF2T)',
        color: 'var(--accent-warning)',
        values: visibleTimeline.map((r) => (r.shares.GTFT + r.shares.TF2T) * 100),
        strokeWidth: 2.2,
      });
    }
    return base;
  }, [visibleTimeline, includeGenerous]);

  const ecologyGuides: HorizontalGuide[] = [
    { y: 75, label: '合作主导线 75%', color: 'var(--accent-positive)', dashed: true },
  ];

  const duelResult = useMemo(
    () => playIteratedMatch(duelStrategyA, duelStrategyB, 60, noise, DEFAULT_L10_CHALLENGE_SEED),
    [duelStrategyA, duelStrategyB, noise]
  );

  const essInfo = useMemo(() => computeEssThreshold(continuationW), [continuationW]);

  const handleResetChallenge = () => {
    setIsPlaying(false);
    setLabView('ecology');
    setIncludeGenerous(false);
    setNoise(DEFAULT_L10_CHALLENGE_INPUT.noise);
    setRoundsPerMatch(DEFAULT_L10_CHALLENGE_INPUT.roundsPerMatch);
    setVisibleGen(0);
    setPhase1NoisyCollapseObserved(DEFAULT_L10_CHALLENGE_INPUT.phase1NoisyCollapseObserved);
  };

  const recentRounds = duelResult.history.slice(0, 24);

  return (
    <section className="sim-card" aria-label="重复囚徒困境演化生态锦标赛与噪声回声实验室">
      <div className="sim-header">
        <div className="sim-title-group">
          <span className="sim-eyebrow">INTERACTIVE LAB 10 · AXELROD TOURNAMENT &amp; REPLICATOR ECOLOGY</span>
          <h3 className="sim-title">重复囚徒困境演化实验室：误判崩塌 vs 宽容复苏</h3>
        </div>
        <div className="pill-group" role="tablist" aria-label="视图切换">
          <button
            type="button"
            role="tab"
            aria-selected={labView === 'ecology'}
            className={`pill-btn ${labView === 'ecology' ? 'active' : ''}`}
            onClick={() => setLabView('ecology')}
          >
            A. 30 代种群演化锦标赛
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={labView === 'duel'}
            className={`pill-btn ${labView === 'duel' ? 'active' : ''}`}
            onClick={() => setLabView('duel')}
          >
            B. 单局回声死锁 &amp; ESS 门槛
          </button>
        </div>
      </div>

      <div className="sim-body">
        {labView === 'ecology' ? (
          <>
            <div
              role="note"
              style={{
                padding: '0.62rem 0.9rem',
                borderRadius: 'var(--radius-sm)',
                background: 'var(--accent-primary-soft)',
                border: '1px solid var(--accent-primary-border)',
                fontSize: '0.82rem',
                color: 'var(--ink-primary)',
                lineHeight: 1.55,
              }}
            >
              <strong>推荐先这样玩：</strong>保持默认 10% 误判噪声，点击「播放 30 代演化」或「快进到第 30 代」见证纯 TFT 被 ALL D 团灭；再点击「+ 引入宽容策略 (GTFT &amp; TF2T)」，看合作阵营如何反败为胜！
            </div>

            {/* Status Banner */}
            {!phase1NoisyCollapseObserved ? (
              <div
                role="status"
                style={{
                  padding: '0.72rem 0.95rem',
                  borderRadius: 'var(--radius-md)',
                  background: 'var(--accent-warning-soft)',
                  border: '1px solid var(--accent-warning-border)',
                  color: 'var(--accent-warning)',
                  fontSize: '0.84rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                }}
              >
                <AlertTriangle size={16} style={{ flexShrink: 0 }} />
                <span>
                  <strong>阶段 1 待观测：</strong>当前处于 10% 误判噪声纯 TFT 生态（第 {visibleGen} 代）。点击下方「播放 30 代演化」或「快进到第 30 代」，亲眼看纯 TFT 如何因回声复仇被 ALL D 团灭！
                </span>
              </div>
            ) : (
              <div
                role="status"
                style={{
                  padding: '0.72rem 0.95rem',
                  borderRadius: 'var(--radius-md)',
                  background: 'var(--accent-positive-soft)',
                  border: '1px solid var(--accent-positive-border)',
                  color: 'var(--accent-positive)',
                  fontSize: '0.84rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                }}
              >
                <CheckCircle2 size={16} style={{ flexShrink: 0 }} />
                <span>
                  <strong>阶段 1 噪声崩塌已观测！</strong>现在你可以开启「+ 引入宽容策略 (GTFT &amp; TF2T)」或把误判噪声降到 ≤ 2%，重塑合作霸权！
                </span>
              </div>
            )}

            <div className="sim-controls-grid">
              <SliderControl
                id="sim10-noise"
                label="沟通/执行误判噪声 ε"
                value={noise}
                min={0}
                max={0.2}
                step={0.01}
                formatValue={(v) => `${(v * 100).toFixed(0)}%`}
                helpText="每次想合作却意外按成背叛的概率；10% 噪声下纯 TFT 会互相拉黑"
                onChange={(v) => setNoise(v)}
              />
              <SliderControl
                id="sim10-rounds"
                label="每对策略博弈轮数（未来阴影）"
                value={roundsPerMatch}
                min={10}
                max={150}
                step={10}
                formatValue={(v) => `${v} 轮`}
                helpText="轮数越多，未来合作红利越大（阶段 2 需 ≥ 40 轮）"
                onChange={(v) => setRoundsPerMatch(v)}
              />
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '0.6rem' }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', alignItems: 'center' }}>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => {
                    if (visibleGen >= totalGenerations) setVisibleGen(0);
                    setIsPlaying((p) => !p);
                  }}
                >
                  {isPlaying ? <Pause size={14} /> : <Play size={14} />}
                  <span>{isPlaying ? '暂停演化' : '播放 30 代演化'}</span>
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => {
                    setIsPlaying(false);
                    setVisibleGen((g) => Math.min(totalGenerations, g + 5));
                  }}
                >
                  <SkipForward size={14} />
                  <span>+5 代</span>
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => {
                    setIsPlaying(false);
                    setVisibleGen(totalGenerations);
                  }}
                >
                  <FastForward size={14} />
                  <span>快进到第 30 代</span>
                </button>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => {
                    setIsPlaying(false);
                    setVisibleGen(0);
                  }}
                >
                  <RotateCcw size={14} />
                  <span>回到第 0 代</span>
                </button>
              </div>

              <button
                type="button"
                className={`toggle-chip ${includeGenerous ? 'positive-on' : ''}`}
                onClick={() => {
                  setIncludeGenerous((v) => !v);
                  setVisibleGen(totalGenerations);
                  setIsPlaying(false);
                }}
              >
                <span>{includeGenerous ? '✓ 已引入宽容策略 (GTFT 25% + TF2T 15%)' : '+ 引入宽容策略 (GTFT & TF2T)'}</span>
              </button>
            </div>

            <div className="chart-frame">
              <LineChartSvg
                series={ecologySeries}
                horizontalGuides={ecologyGuides}
                yMin={0}
                yMax={100}
                yFormat={(v) => `${v.toFixed(0)}%`}
                xLabels={(idx) => `第${idx}代`}
                height={260}
                ariaLabel="囚徒困境演化生态中合作派与背叛派代际份额变化曲线"
              />
              <div className="chart-legend">
                <span className="legend-item">
                  <span className="legend-swatch" style={{ background: 'var(--accent-positive)' }} />
                  合作阵营总份额
                </span>
                <span className="legend-item">
                  <span className="legend-swatch" style={{ background: 'var(--accent-primary)' }} />
                  纯一报还一报 (TFT)
                </span>
                <span className="legend-item">
                  <span className="legend-swatch" style={{ background: 'var(--accent-danger)' }} />
                  永远背叛 (ALL D)
                </span>
                {includeGenerous && (
                  <span className="legend-item">
                    <span className="legend-swatch" style={{ background: 'var(--accent-warning)' }} />
                    宽容策略 (GTFT + TF2T)
                  </span>
                )}
              </div>
            </div>

            <div className="sim-metrics-grid">
              <MetricCard
                label={`当前第 ${currentRow.generation} 代合作总份额`}
                value={`${(currentRow.cooperativeShare * 100).toFixed(1)}%`}
                hint={`第 30 代终局为 ${(fullTournament.finalCooperativeShare * 100).toFixed(1)}%`}
                tone={currentRow.cooperativeShare >= 0.75 ? 'positive' : 'warning'}
              />
              <MetricCard
                label="永远背叛 (ALL D) 份额"
                value={`${(currentRow.allDefectShare * 100).toFixed(1)}%`}
                hint={`第 30 代终局 ${(fullTournament.finalAllDefectShare * 100).toFixed(1)}%`}
                tone={currentRow.allDefectShare > 0.5 ? 'danger' : 'neutral'}
              />
              <MetricCard
                label="纯 TFT 份额"
                value={`${(currentRow.shares.TFT * 100).toFixed(1)}%`}
                hint={noise >= 0.08 && !includeGenerous ? '无宽容缓冲下互相报复掉血' : '稳步协同'}
                tone="neutral"
              />
              <MetricCard
                label="群体平均单步收益"
                value={`${currentRow.meanPopulationPayoff.toFixed(2)} 分`}
                hint="全员合作=3.00 · 全员互撕=1.00"
                tone={currentRow.meanPopulationPayoff >= 2.2 ? 'positive' : 'danger'}
              />
            </div>
          </>
        ) : (
          <>
            <div
              role="note"
              style={{
                padding: '0.62rem 0.9rem',
                borderRadius: 'var(--radius-sm)',
                background: 'var(--accent-primary-soft)',
                border: '1px solid var(--accent-primary-border)',
                fontSize: '0.82rem',
                color: 'var(--ink-primary)',
                lineHeight: 1.55,
              }}
            >
              <strong>推荐先这样玩：</strong>选 A 方「JOSS」对 B 方「TFT」，观察前 24 轮如何因一次偷袭陷入互相报复死锁；再把 B 方换成「TF2T」对比破局，最后拖动「双边关系延续概率 w」跨过 2/3 (0.667) 生死线！
            </div>
            <div className="sim-controls-grid">
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                <span style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--ink-primary)' }}>
                  1v1 对局 A 方策略
                </span>
                <div className="pill-group">
                  {(['JOSS', 'TFT', 'ALL_D', 'GTFT'] as StrategyId[]).map((id) => (
                    <button
                      key={id}
                      type="button"
                      className={`pill-btn ${duelStrategyA === id ? 'active' : ''}`}
                      onClick={() => setDuelStrategyA(id)}
                    >
                      {STRATEGY_CATALOG[id].shortName}
                    </button>
                  ))}
                </div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                <span style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--ink-primary)' }}>
                  1v1 对局 B 方策略
                </span>
                <div className="pill-group">
                  {(['TFT', 'TF2T', 'GTFT', 'ALL_D'] as StrategyId[]).map((id) => (
                    <button
                      key={id}
                      type="button"
                      className={`pill-btn ${duelStrategyB === id ? 'active' : ''}`}
                      onClick={() => setDuelStrategyB(id)}
                    >
                      {STRATEGY_CATALOG[id].shortName}
                    </button>
                  ))}
                </div>
              </div>
              <SliderControl
                id="sim10-w"
                label="双边关系延续概率 w (未来阴影)"
                value={continuationW}
                min={0.3}
                max={0.99}
                step={0.01}
                formatValue={(v) => v.toFixed(2)}
                helpText={`ESS 门槛 w ≥ ${(essInfo.wThreshold).toFixed(3)} (即 2/3 ≈ 0.667) · 期望长度 ${essInfo.expectedGameLength.toFixed(1)} 轮`}
                onChange={setContinuationW}
              />
            </div>

            <div className="sim-metrics-grid">
              <MetricCard
                label={`${STRATEGY_CATALOG[duelStrategyA].shortName} 场均得分`}
                value={duelResult.avgA.toFixed(2)}
                hint={`60 轮总分 ${duelResult.totalA}`}
                tone="neutral"
              />
              <MetricCard
                label={`${STRATEGY_CATALOG[duelStrategyB].shortName} 场均得分`}
                value={duelResult.avgB.toFixed(2)}
                hint={`60 轮总分 ${duelResult.totalB}`}
                tone="neutral"
              />
              <MetricCard
                label="双方互信 (C,C) 比例"
                value={`${(duelResult.mutualCoopRate * 100).toFixed(1)}%`}
                hint={`互撕 (D,D) 占比 ${(duelResult.mutualDefectRate * 100).toFixed(1)}%`}
                tone={duelResult.mutualCoopRate >= 0.7 ? 'positive' : 'danger'}
              />
              <MetricCard
                label="TFT 是否演化稳定 (ESS)"
                value={essInfo.isTftEss ? '✓ 稳定合作' : '✗ 合作瓦解'}
                hint={`w=${continuationW.toFixed(2)} ${essInfo.isTftEss ? '≥' : '<'} 2/3 (0.667)`}
                tone={essInfo.isTftEss ? 'positive' : 'danger'}
              />
            </div>

            <div className="chart-frame">
              <div style={{ fontSize: '0.84rem', fontWeight: 700, marginBottom: '0.45rem', color: 'var(--ink-primary)' }}>
                前 24 轮动作轨迹（C=合作，D=背叛 · 观察一次试探如何触发连续复仇回声）
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.32rem' }}>
                {recentRounds.map((r) => {
                  const bothC = r.actualA === 'C' && r.actualB === 'C';
                  const bothD = r.actualA === 'D' && r.actualB === 'D';
                  return (
                    <div
                      key={r.round}
                      style={{
                        padding: '0.25rem 0.42rem',
                        borderRadius: '6px',
                        fontSize: '0.73rem',
                        fontFamily: 'var(--font-mono)',
                        border: '1px solid var(--border-subtle)',
                        background: bothC
                          ? 'var(--accent-positive-soft)'
                          : bothD
                            ? 'var(--accent-danger-soft)'
                            : 'var(--accent-warning-soft)',
                        color: bothC
                          ? 'var(--accent-positive)'
                          : bothD
                            ? 'var(--accent-danger)'
                            : 'var(--accent-warning)',
                      }}
                    >
                      #{r.round}:{r.actualA}/{r.actualB}
                    </div>
                  );
                })}
              </div>
            </div>
          </>
        )}

        <ChallengeCard
          courseSlug="probability-bayesian"
          lessonId="lesson-10-iterated-prisoners-dilemma"
          challengeId="ch-10-sustain-cooperation-under-noise"
          title="两阶段闯关：见证噪声如何击垮纯 TFT，再用宽容策略重建合作秩序"
          goal="阶段 1：在 10% 误判噪声下播放/快进第 30 代，亲眼观测纯 TFT 因回声报复被 ALL D 团灭；阶段 2：开启「+ 引入宽容策略 (GTFT & TF2T)」或把噪声降到 ≤ 2%（并保持对局 ≥ 40 轮），让合作阵营在第 30 代占比 ≥ 75% 且击败 ALL D。"
          isSolved={challengeEval.isSolved}
          hint={
            !phase1NoisyCollapseObserved
              ? '第一步先别急着开宽容策略！直接点击「播放 30 代演化」或「快进到第 30 代」，亲眼看纯 TFT 如何在 10% 误会下越打越僵、最后被 ALL D 吞噬！'
              : '阶段 1 崩塌已记录！现在点击「+ 引入宽容策略 (GTFT & TF2T)」（或把噪声滑块拉到 ≤ 2%），看宽容如何一秒拆掉复仇死锁！'
          }
          insightSummary="在零噪声理想世界里，严格的一报还一报（TFT）四两拨千斤；但现实世界充满误会和执行偏差，零容错的 TFT 只要碰上一次偶然失误就会陷入“你打我一巴掌、我抽你一耳光”的无穷回声死锁（JOSS 对 TFT 曾连续互撕 175 轮）。真正能在嘈杂现实中维系长期合作的，是“高概率对等回应 + 适度宽容原谅（GTFT/TF2T）+ 足够长的未来阴影 w ≥ 2/3”。"
          checklist={challengeEval.checklist}
          progressLabel={challengeEval.progressLabel}
          onResetChallenge={handleResetChallenge}
        />
      </div>
    </section>
  );
}
