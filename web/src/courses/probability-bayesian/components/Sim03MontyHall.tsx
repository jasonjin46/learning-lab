import { useEffect, useMemo, useState } from 'react';
import { Car, DoorOpen, FastForward, Pause, Play, RotateCcw, SkipForward } from 'lucide-react';
import {
  computeMontyTheory,
  DEFAULT_L03_CHALLENGE_SEED,
  evaluateLesson03Challenge,
  playManualMontyRound,
  simulateMontyHallTrials,
  type ManualRoundOutcome,
  type MontyHostVariant,
} from '../math/montyHall';
import { ChallengeCard } from '../../../shell/ui/ChallengeCard';
import { MetricCard } from '../../../shell/ui/MetricCard';
import { SliderControl } from '../../../shell/ui/SliderControl';
import { LineChartSvg, type ChartSeries, type HorizontalGuide } from '../../../shell/ui/SvgChart';

type ManualPhase = 'pick' | 'opened' | 'resolved';

export function Sim03MontyHall() {
  const [variant, setVariant] = useState<MontyHostVariant>('standard');
  const [numDoors, setNumDoors] = useState<number>(3);
  const [openedDoors, setOpenedDoors] = useState<number>(1);
  const [hostBias, setHostBias] = useState<number>(0.75);

  // Manual hands-on game state
  const [manualPhase, setManualPhase] = useState<ManualPhase>('pick');
  const [manualSeed, setManualSeed] = useState<number>(101);
  const [pickedDoor, setPickedDoor] = useState<number | null>(null);
  const [manualChoice, setManualChoice] = useState<'stay' | 'switch' | null>(null);
  const [currentOutcome, setCurrentOutcome] = useState<ManualRoundOutcome | null>(null);
  const [manualStats, setManualStats] = useState({
    totalRounds: 0,
    stayPlayed: 0,
    stayWon: 0,
    switchPlayed: 0,
    switchWon: 0,
    invalidForgetful: 0,
  });

  // Batch simulation playback state
  const [targetTrials, setTargetTrials] = useState<number>(300);
  const [visibleTrials, setVisibleTrials] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  const effectiveNumDoors = variant === 'biased' ? 3 : numDoors;
  const effectiveOpened = variant === 'biased' ? 1 : Math.min(openedDoors, Math.max(1, effectiveNumDoors - 2));

  // Reset manual round cleanly if door count or variant changes
  const resetManualRound = (nextSeed?: number) => {
    setManualPhase('pick');
    setPickedDoor(null);
    setManualChoice(null);
    setCurrentOutcome(null);
    if (nextSeed !== undefined) setManualSeed(nextSeed);
  };

  useEffect(() => {
    if (!isPlaying) return;
    if (visibleTrials >= targetTrials) {
      setIsPlaying(false);
      return;
    }
    const timer = window.setInterval(() => {
      setVisibleTrials((prev) => {
        const step = targetTrials >= 600 ? 25 : 15;
        const next = Math.min(targetTrials, prev + step);
        if (next >= targetTrials) {
          setIsPlaying(false);
        }
        return next;
      });
    }, 60);
    return () => window.clearInterval(timer);
  }, [isPlaying, visibleTrials, targetTrials]);

  const theory = useMemo(
    () =>
      computeMontyTheory({
        numDoors: effectiveNumDoors,
        openedDoors: effectiveOpened,
        variant,
        hostBias,
      }),
    [effectiveNumDoors, effectiveOpened, variant, hostBias]
  );

  const fullSim = useMemo(
    () =>
      simulateMontyHallTrials({
        numDoors: effectiveNumDoors,
        openedDoors: effectiveOpened,
        trials: Math.max(1, visibleTrials),
        variant,
        hostBias,
        seed: DEFAULT_L03_CHALLENGE_SEED,
      }),
    [effectiveNumDoors, effectiveOpened, visibleTrials, variant, hostBias]
  );

  const challengeEval = useMemo(
    () =>
      evaluateLesson03Challenge({
        manualRoundsPlayed: manualStats.totalRounds,
        numDoors: effectiveNumDoors,
        openedDoors: effectiveOpened,
        simulatedTrials: visibleTrials,
        variant,
        seed: DEFAULT_L03_CHALLENGE_SEED,
        simResult: visibleTrials > 0 ? fullSim : undefined,
      }),
    [manualStats.totalRounds, effectiveNumDoors, effectiveOpened, visibleTrials, variant, fullSim]
  );

  const handlePickDoor = (doorIdx: number) => {
    if (manualPhase !== 'pick') return;
    const outcome = playManualMontyRound({
      numDoors: effectiveNumDoors,
      openedDoors: effectiveOpened,
      pickedDoor: doorIdx,
      variant,
      hostBias,
      seed: manualSeed,
    });
    setPickedDoor(doorIdx);
    setCurrentOutcome(outcome);
    if (outcome.hostRevealedCar) {
      // Forgetful host accidentally revealed the car!
      setManualChoice(null);
      setManualPhase('resolved');
      setManualStats((s) => ({
        ...s,
        totalRounds: s.totalRounds + 1,
        invalidForgetful: s.invalidForgetful + 1,
      }));
    } else {
      setManualPhase('opened');
    }
  };

  const handleResolveManual = (choice: 'stay' | 'switch') => {
    if (manualPhase !== 'opened' || !currentOutcome) return;
    setManualChoice(choice);
    setManualPhase('resolved');
    setManualStats((s) => ({
      ...s,
      totalRounds: s.totalRounds + 1,
      stayPlayed: s.stayPlayed + (choice === 'stay' ? 1 : 0),
      stayWon: s.stayWon + (choice === 'stay' && currentOutcome.stayWon ? 1 : 0),
      switchPlayed: s.switchPlayed + (choice === 'switch' ? 1 : 0),
      switchWon: s.switchWon + (choice === 'switch' && currentOutcome.switchWon ? 1 : 0),
    }));
  };

  const handleChangeVariant = (nextVar: MontyHostVariant) => {
    setVariant(nextVar);
    if (nextVar === 'biased') {
      setNumDoors(3);
      setOpenedDoors(1);
    }
    setIsPlaying(false);
    setVisibleTrials(0);
    resetManualRound(manualSeed + 1);
  };

  const handleResetChallenge = () => {
    setIsPlaying(false);
    setVariant('standard');
    setNumDoors(3);
    setOpenedDoors(1);
    setHostBias(0.75);
    setTargetTrials(300);
    setVisibleTrials(0);
    setManualStats({
      totalRounds: 0,
      stayPlayed: 0,
      stayWon: 0,
      switchPlayed: 0,
      switchWon: 0,
      invalidForgetful: 0,
    });
    resetManualRound(101);
  };

  const chartSeries: ChartSeries[] = useMemo(() => {
    if (visibleTrials < 2 || fullSim.runningPath.length < 2) return [];
    return [
      {
        id: 'switch-rate',
        label: '换门策略 (Switch) 胜率',
        color: 'var(--accent-positive)',
        values: fullSim.runningPath.map((p) => p.switchWinRate * 100),
        strokeWidth: 2.8,
      },
      {
        id: 'stay-rate',
        label: '不换门策略 (Stay) 胜率',
        color: 'var(--accent-danger)',
        values: fullSim.runningPath.map((p) => p.stayWinRate * 100),
        strokeWidth: 2.5,
      },
    ];
  }, [visibleTrials, fullSim.runningPath]);

  const guides: HorizontalGuide[] = [
    {
      y: theory.switchProb * 100,
      label: `换门理论 ${(theory.switchProb * 100).toFixed(1)}%`,
      color: 'var(--accent-positive)',
      dashed: true,
    },
    {
      y: theory.stayProb * 100,
      label: `不换理论 ${(theory.stayProb * 100).toFixed(1)}%`,
      color: 'var(--accent-danger)',
      dashed: true,
    },
  ];

  const openedSet = new Set(currentOutcome?.openedDoors ?? []);

  return (
    <section className="sim-card" aria-label="蒙提霍尔三门与N门条件概率实验室">
      <div className="sim-header">
        <div className="sim-title-group">
          <span className="sim-eyebrow">INTERACTIVE LAB 03 · CONDITIONAL INFORMATION PROTOCOL</span>
          <h3 className="sim-title">蒙提霍尔实验室：亲手选门 + 千局胜率收敛竞速</h3>
        </div>
        <div className="pill-group" role="tablist" aria-label="主持人机制变体">
          <button
            type="button"
            role="tab"
            aria-selected={variant === 'standard'}
            className={`pill-btn ${variant === 'standard' ? 'active' : ''}`}
            onClick={() => handleChangeVariant('standard')}
          >
            经典全知主持人 (2/3)
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={variant === 'biased'}
            className={`pill-btn ${variant === 'biased' ? 'active' : ''}`}
            onClick={() => handleChangeVariant('biased')}
          >
            偏爱3号门变体 (4/7)
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={variant === 'forgetful'}
            className={`pill-btn ${variant === 'forgetful' ? 'active' : ''}`}
            onClick={() => handleChangeVariant('forgetful')}
          >
            健忘随机主持人 (1/2)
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
          先在下方门格里亲手玩 5 局找找手感；接着把「总门数 N」拉到 10 扇门、点「一键让主持人打开全部 8 扇山羊门」，再点「播放收敛动画」看着换门绿线稳稳收在 90%！最后别忘了切到顶部「偏爱3号门变体 (4/7)」和「健忘随机主持人 (1/2)」！
        </div>

        {/* Door configuration sliders */}
        <div className="sim-controls-grid">
          <SliderControl
            id="sim03-num-doors"
            label="总门数 N"
            value={effectiveNumDoors}
            min={3}
            max={variant === 'biased' ? 3 : 20}
            step={1}
            formatValue={(v) => `${v} 扇门`}
            helpText={variant === 'biased' ? '有偏变体固定为经典 3 门分析' : '试试拉到 10 扇门，直觉立刻炸裂！'}
            onChange={(v) => {
              setNumDoors(v);
              setOpenedDoors((prev) => Math.min(prev, Math.max(1, v - 2)));
              setVisibleTrials(0);
              resetManualRound(manualSeed + 1);
            }}
          />
          {variant === 'biased' ? (
            <SliderControl
              id="sim03-host-bias"
              label="车在1号时主持人偏爱开3号门概率 b"
              value={hostBias}
              min={0.5}
              max={0.95}
              step={0.05}
              formatValue={(v) => `${(v * 100).toFixed(0)}%`}
              helpText={`已知选1号且开3号时，换2号门胜率 = 1/(1+b) = ${(theory.switchProb * 100).toFixed(1)}%`}
              onChange={(v) => {
                setHostBias(v);
                setVisibleTrials(0);
              }}
            />
          ) : (
            <SliderControl
              id="sim03-opened-doors"
              label="主持人打开的空门数 k"
              value={effectiveOpened}
              min={1}
              max={Math.max(1, effectiveNumDoors - 2)}
              step={1}
              formatValue={(v) => `开 ${v} 扇`}
              helpText={`还剩 ${effectiveNumDoors - 1 - effectiveOpened} 扇未选闭门可供换门`}
              onChange={(v) => {
                setOpenedDoors(v);
                setVisibleTrials(0);
                resetManualRound(manualSeed + 1);
              }}
            />
          )}
        </div>

        {variant === 'standard' && effectiveNumDoors >= 4 && effectiveOpened < effectiveNumDoors - 2 && (
          <div>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => {
                setOpenedDoors(effectiveNumDoors - 2);
                setVisibleTrials(0);
                resetManualRound(manualSeed + 1);
              }}
            >
              一键让主持人打开全部 {effectiveNumDoors - 2} 扇山羊门（只留 1 扇给你换）
            </button>
          </div>
        )}

        {/* Section A: Interactive Hands-On Doors */}
        <div
          className="chart-frame"
          style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
            <strong style={{ fontSize: '0.88rem', color: 'var(--ink-primary)' }}>
              A. 亲手选门实战（已玩 <span className="mono">{manualStats.totalRounds}</span> 局 · 建议至少玩 5~10 局找手感）
            </strong>
            <div style={{ display: 'flex', gap: '0.6rem', fontSize: '0.78rem', color: 'var(--ink-secondary)' }}>
              <span>
                手玩不换胜率:{' '}
                <strong className="mono">
                  {manualStats.stayPlayed > 0 ? `${manualStats.stayWon}/${manualStats.stayPlayed}` : '—'}
                </strong>
              </span>
              <span>
                手玩换门胜率:{' '}
                <strong className="mono" style={{ color: 'var(--accent-positive)' }}>
                  {manualStats.switchPlayed > 0 ? `${manualStats.switchWon}/${manualStats.switchPlayed}` : '—'}
                </strong>
              </span>
            </div>
          </div>

          {/* Responsive Door Grid */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns:
                effectiveNumDoors <= 5
                  ? `repeat(${effectiveNumDoors}, minmax(0, 1fr))`
                  : 'repeat(auto-fill, minmax(56px, 1fr))',
              gap: '0.5rem',
            }}
          >
            {Array.from({ length: effectiveNumDoors }, (_, d) => {
              const isPicked = pickedDoor === d;
              const isOpened = openedSet.has(d);
              const isTargetSwitch =
                manualPhase !== 'pick' && currentOutcome && !currentOutcome.hostRevealedCar && currentOutcome.switchedDoor === d;
              const isCar = manualPhase === 'resolved' && currentOutcome?.carDoor === d;
              const showGoat = (isOpened && !isCar) || (manualPhase === 'resolved' && !isCar);

              let borderColor = 'var(--border-strong)';
              let bg = 'var(--bg-surface)';
              if (isCar) {
                borderColor = 'var(--accent-positive)';
                bg = 'var(--accent-positive-soft)';
              } else if (isOpened) {
                borderColor = 'var(--border-subtle)';
                bg = 'var(--bg-muted)';
              } else if (isPicked) {
                borderColor = 'var(--accent-primary)';
                bg = 'var(--accent-primary-soft)';
              } else if (isTargetSwitch && manualPhase === 'opened') {
                borderColor = 'var(--accent-warning)';
                bg = 'var(--accent-warning-soft)';
              }

              return (
                <button
                  key={d}
                  type="button"
                  disabled={manualPhase !== 'pick'}
                  onClick={() => handlePickDoor(d)}
                  style={{
                    border: `2px solid ${borderColor}`,
                    background: bg,
                    borderRadius: 'var(--radius-sm)',
                    padding: effectiveNumDoors > 6 ? '0.45rem 0.25rem' : '0.75rem 0.4rem',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '0.2rem',
                    color: 'var(--ink-primary)',
                    minWidth: 0,
                  }}
                >
                  <span className="mono" style={{ fontSize: '0.75rem', fontWeight: 700 }}>
                    #{d + 1}
                  </span>
                  <span style={{ fontSize: effectiveNumDoors > 6 ? '0.95rem' : '1.15rem', lineHeight: 1.2 }}>
                    {isCar ? <Car size={18} style={{ color: 'var(--accent-positive)' }} /> : showGoat ? '🐐' : <DoorOpen size={17} />}
                  </span>
                  <span style={{ fontSize: '0.68rem', color: 'var(--ink-muted)' }}>
                    {isPicked ? '你选的' : isOpened ? '已开空门' : isTargetSwitch && manualPhase === 'opened' ? '可换' : '闭门'}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Action Prompt Bar */}
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '0.6rem' }}>
            {manualPhase === 'pick' && (
              <span style={{ fontSize: '0.83rem', color: 'var(--ink-secondary)' }}>
                第 1 步：点击任意一扇门作为你的初始选择。
              </span>
            )}
            {manualPhase === 'opened' && currentOutcome && (
              <>
                <span style={{ fontSize: '0.83rem', color: 'var(--ink-primary)' }}>
                  第 2 步：主持人打开了 {currentOutcome.openedDoors.length} 扇山羊门！现在你决定：
                </span>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                  <button type="button" className="btn btn-secondary btn-sm" onClick={() => handleResolveManual('stay')}>
                    坚持原门 #{(pickedDoor ?? 0) + 1}（不换）
                  </button>
                  <button type="button" className="btn btn-primary btn-sm" onClick={() => handleResolveManual('switch')}>
                    改换到 #{currentOutcome.switchedDoor + 1}（换门）
                  </button>
                </div>
              </>
            )}
            {manualPhase === 'resolved' && currentOutcome && (
              <>
                <span
                  style={{
                    fontSize: '0.84rem',
                    fontWeight: 600,
                    color: currentOutcome.hostRevealedCar
                      ? 'var(--accent-warning)'
                      : (manualChoice === 'switch' ? currentOutcome.switchWon : currentOutcome.stayWon)
                        ? 'var(--accent-positive)'
                        : 'var(--accent-danger)',
                  }}
                >
                  {currentOutcome.hostRevealedCar
                    ? `健忘主持人不小心自己把跑车（#${currentOutcome.carDoor + 1}）掀开了！这种局在条件概率里必须剔除。`
                    : (manualChoice === 'switch' ? currentOutcome.switchWon : currentOutcome.stayWon)
                      ? `恭喜赢下跑车（藏在 #${currentOutcome.carDoor + 1}）！`
                      : `遗憾开出山羊，跑车其实藏在 #${currentOutcome.carDoor + 1}。`}
                </span>
                <button
                  type="button"
                  className="btn btn-accent btn-sm"
                  onClick={() => resetManualRound(manualSeed + 1)}
                >
                  下一局 →
                </button>
              </>
            )}
          </div>
        </div>

        {/* Section B: Batch Simulation & Convergence Curve */}
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '0.6rem' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', alignItems: 'center' }}>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => {
                if (visibleTrials >= targetTrials) setVisibleTrials(0);
                setIsPlaying((p) => !p);
              }}
            >
              {isPlaying ? <Pause size={14} /> : <Play size={14} />}
              <span>{isPlaying ? '暂停模拟' : '播放收敛动画'}</span>
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => {
                setIsPlaying(false);
                setVisibleTrials((v) => Math.min(targetTrials, v + 25));
              }}
            >
              <SkipForward size={14} />
              <span>+25 局</span>
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => {
                setIsPlaying(false);
                setVisibleTrials(targetTrials);
              }}
            >
              <FastForward size={14} />
              <span>一键跑满 {targetTrials} 局</span>
            </button>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => {
                setIsPlaying(false);
                setVisibleTrials(0);
              }}
            >
              <RotateCcw size={14} />
              <span>清空曲线</span>
            </button>
          </div>
          <div className="pill-group" aria-label="目标模拟局数">
            {[250, 500, 1000].map((n) => (
              <button
                key={n}
                type="button"
                className={`pill-btn ${targetTrials === n ? 'active' : ''}`}
                onClick={() => {
                  setTargetTrials(n);
                  setVisibleTrials((v) => Math.min(v, n));
                }}
              >
                {n} 局
              </button>
            ))}
          </div>
        </div>

        <div className="chart-frame">
          {chartSeries.length > 0 ? (
            <LineChartSvg
              series={chartSeries}
              horizontalGuides={guides}
              yMin={0}
              yMax={100}
              yFormat={(v) => `${v.toFixed(0)}%`}
              xLabels={(idx) => `第${idx + 1}局`}
              height={250}
              ariaLabel="蒙提霍尔换门与不换门胜率收敛曲线"
            />
          ) : (
            <div style={{ padding: '2.2rem 1rem', textAlign: 'center', fontSize: '0.86rem', color: 'var(--ink-muted)' }}>
              点击上方「播放收敛动画」或「一键跑满 {targetTrials} 局」，亲眼观察大样本胜率如何向理论虚线收敛！
            </div>
          )}
          <div className="chart-legend">
            <span className="legend-item">
              <span className="legend-swatch" style={{ background: 'var(--accent-positive)' }} />
              换门策略 (Switch) · 理论 {(theory.switchProb * 100).toFixed(1)}%
            </span>
            <span className="legend-item">
              <span className="legend-swatch" style={{ background: 'var(--accent-danger)' }} />
              不换门策略 (Stay) · 理论 {(theory.stayProb * 100).toFixed(1)}%
            </span>
          </div>
        </div>

        <div className="sim-metrics-grid">
          <MetricCard
            label="理论换门胜率"
            value={`${(theory.switchProb * 100).toFixed(1)}%`}
            hint={
              variant === 'biased'
                ? '条件子集 (选1开3)；无条件仍为 66.7%'
                : variant === 'forgetful'
                  ? '健忘随机开门无额外信息'
                  : `(N-1)/(N×(N-1-k))`
            }
            tone={theory.switchProb > theory.stayProb + 0.01 ? 'positive' : 'neutral'}
          />
          <MetricCard
            label="理论不换胜率"
            value={`${(theory.stayProb * 100).toFixed(1)}%`}
            hint={variant === 'forgetful' ? '两门等概率' : `永远卡死在最初选中的 1/${effectiveNumDoors}`}
            tone="neutral"
          />
          <MetricCard
            label={
              variant === 'biased'
                ? `模拟实测换门 (条件子集 ${fullSim.biasedSubsetTrials} 局)`
                : `模拟实测换门 (${fullSim.validTrials} 有效局)`
            }
            value={
              variant === 'biased'
                ? fullSim.biasedSubsetTrials > 0
                  ? `${(fullSim.biasedSubsetSwitchWinRate * 100).toFixed(1)}%`
                  : '—'
                : fullSim.validTrials > 0
                  ? `${(fullSim.switchWinRate * 100).toFixed(1)}%`
                  : '—'
            }
            hint={
              variant === 'biased'
                ? `选1开3条件子集；全部 ${fullSim.validTrials} 局无条件换门 ${(fullSim.switchWinRate * 100).toFixed(1)}%`
                : variant === 'forgetful' && fullSim.hostRevealedCarCount > 0
                  ? `已剔除 ${fullSim.hostRevealedCarCount} 局主持掀车作废局`
                  : `模拟赢 ${fullSim.switchWins} 局`
            }
            tone="positive"
          />
          <MetricCard
            label={variant === 'biased' ? '模拟实测不换 (条件子集)' : '模拟实测不换'}
            value={
              variant === 'biased'
                ? fullSim.biasedSubsetTrials > 0
                  ? `${((1 - fullSim.biasedSubsetSwitchWinRate) * 100).toFixed(1)}%`
                  : '—'
                : fullSim.validTrials > 0
                  ? `${(fullSim.stayWinRate * 100).toFixed(1)}%`
                  : '—'
            }
            hint={
              variant === 'biased'
                ? `全部 ${fullSim.validTrials} 局无条件不换 ${(fullSim.stayWinRate * 100).toFixed(1)}%`
                : `模拟赢 ${fullSim.stayWins} 局`
            }
            tone="danger"
          />
        </div>

        <div className="sim-insight">
          <strong>实时直觉解读：</strong>
          {variant === 'forgetful'
            ? `健忘主持人模式下，他根本不知道车在哪、纯粹闭眼瞎开。因此他“碰巧没掀出跑车”的每一局里，剩下两扇门是完全对称的——换与不换的胜率严丝合缝退回 ${(theory.switchProb * 100).toFixed(1)}%！`
            : variant === 'biased'
              ? `偏爱3号门变体揭示了条件概率最精细的秘密：即便整场游戏换门总胜率仍是 66.7%，但当你知道“车在1号时他 ${(hostBias * 100).toFixed(0)}% 喜欢开3号”且他真的开了3号时，换2号门的胜率会缩水到 ${(theory.switchProb * 100).toFixed(1)}%（b=75% 时正好是 4/7 ≈ 57.1%）！`
              : `为什么换门不是 50/50？当你把门拉到 ${effectiveNumDoors} 扇、主持人排雷打开 ${effectiveOpened} 扇山羊门时，你手里那 1 扇最初只有 ${(theory.stayProb * 100).toFixed(1)}% 概率猜中，而其余 ${effectiveNumDoors - 1} 扇原本合计 ${(((effectiveNumDoors - 1) / effectiveNumDoors) * 100).toFixed(1)}% 的概率，被主持人精准避开车门后全部浓缩到了剩下的那 ${effectiveNumDoors - 1 - effectiveOpened} 扇门上！`}
        </div>

        <ChallengeCard
          courseSlug="probability-bayesian"
          lessonId="lesson-03-monty-hall"
          challengeId="ch-03-monty-convergence"
          title="闯关任务：用 10 扇门放大直觉，实证换门 90% 绝对碾压"
          goal="① 亲手完成至少 5 局交互选门实验；② 切换至「经典全知主持人」，将总门数调至 N ≥ 10 且打开 N - 2 扇空门；③ 运行 ≥ 200 局模拟，验证实测换门胜率收敛至理论 (N-1)/N 的 ±4% 内且领先不换 ≥ 25 个百分点。"
          isSolved={challengeEval.isSolved}
          hint="先在上方门格里点 5 局「选门→决断→下一局」；再把总门数 N 拉到 10，点「一键让主持人打开全部 8 扇山羊门」，最后点「一键跑满 300 局」，看绿线稳稳钉在 90% 附近！"
          insightSummary="3 扇门时 66.7% vs 33.3% 还容易让大脑误以为“差不多五五开”；一旦把实验放大到 10 扇门开 8 扇空门，你最初选中的概率永远只有 10%，而剩下的 90% 概率全部被知情主持人过滤浓缩到唯一剩下的那扇门里——信息生成机制（知情避开 vs 随机瞎开）才是决定后验概率的真正命门！"
          checklist={challengeEval.checklist}
          progressLabel={challengeEval.progressLabel}
          onResetChallenge={handleResetChallenge}
        />
      </div>
    </section>
  );
}
