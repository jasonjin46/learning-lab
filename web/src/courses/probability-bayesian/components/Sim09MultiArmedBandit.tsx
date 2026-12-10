import { useEffect, useMemo, useState } from 'react';
import { Eye, EyeOff, FastForward, Pause, Play, RotateCcw, SkipForward, Sparkles } from 'lucide-react';
import {
  createManualBanditSession,
  DEFAULT_BANDIT_ARM_MEANS,
  DEFAULT_L09_CHALLENGE_SEED,
  evaluateL09Challenge,
  runBanditArena,
  stepManualBandit,
  type BanditStrategyId,
  type ManualBanditState,
} from '../math/multiArmedBandit';
import { ChallengeCard } from '../../../shell/ui/ChallengeCard';
import { MetricCard } from '../../../shell/ui/MetricCard';
import { SliderControl } from '../../../shell/ui/SliderControl';
import { LineChartSvg, type ChartSeries } from '../../../shell/ui/SvgChart';

const ARM_NAMES = ['A 臂 (一号机)', 'B 臂 (二号机)', 'C 臂 (三号机)', 'D 臂 (四号机)'];

export function Sim09MultiArmedBandit() {
  // Part A: Manual play session
  const [manualSession, setManualSession] = useState<ManualBanditState>(() =>
    createManualBanditSession(DEFAULT_BANDIT_ARM_MEANS, 500, DEFAULT_L09_CHALLENGE_SEED)
  );
  const [revealTrueMeans, setRevealTrueMeans] = useState<boolean>(false);

  // Part B: Algorithm Arena
  const [strategy, setStrategy] = useState<BanditStrategyId>('epsilon-greedy');
  const [epsilon, setEpsilon] = useState<number>(0);
  const [ucbC, setUcbC] = useState<number>(0.7);
  const [targetRounds, setTargetRounds] = useState<number>(400);
  const [visibleRounds, setVisibleRounds] = useState<number>(50);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  useEffect(() => {
    if (!isPlaying) return;
    if (visibleRounds >= targetRounds) {
      setIsPlaying(false);
      return;
    }
    const timer = window.setInterval(() => {
      setVisibleRounds((prev) => {
        const next = Math.min(targetRounds, prev + 20);
        if (next >= targetRounds) {
          setIsPlaying(false);
        }
        return next;
      });
    }, 60);
    return () => window.clearInterval(timer);
  }, [isPlaying, visibleRounds, targetRounds]);

  const arena = useMemo(
    () =>
      runBanditArena({
        armMeans: DEFAULT_BANDIT_ARM_MEANS,
        numRounds: Math.max(10, visibleRounds),
        epsilon,
        ucbC,
        seed: DEFAULT_L09_CHALLENGE_SEED,
      }),
    [visibleRounds, epsilon, ucbC]
  );

  const challengeEval = useMemo(
    () =>
      evaluateL09Challenge({
        manualRounds: manualSession.round,
        strategy,
        epsilon,
        ucbC,
        numRounds: visibleRounds,
        seed: DEFAULT_L09_CHALLENGE_SEED,
      }),
    [manualSession.round, strategy, epsilon, ucbC, visibleRounds]
  );

  const selectedRun =
    strategy === 'epsilon-greedy'
      ? arena.epsilonGreedy
      : strategy === 'ucb1'
        ? arena.ucb1
        : arena.thompson;

  const regretSeries: ChartSeries[] = useMemo(() => {
    if (visibleRounds < 2) return [];
    return [
      {
        id: 'greedy-regret',
        label: '纯贪心 (ε=0 · 锁死陷阱)',
        color: 'var(--accent-danger)',
        values: arena.pureGreedy.steps.map((s) => s.cumulativeRegret),
        strokeWidth: 2.2,
        dashed: true,
      },
      {
        id: 'eps-regret',
        label: `ε-贪心 (ε=${epsilon.toFixed(2)})`,
        color: 'var(--accent-warning)',
        values: arena.epsilonGreedy.steps.map((s) => s.cumulativeRegret),
        strokeWidth: strategy === 'epsilon-greedy' ? 3 : 1.8,
        opacity: strategy === 'epsilon-greedy' ? 1 : 0.65,
      },
      {
        id: 'ucb1-regret',
        label: `UCB1 (c=${ucbC.toFixed(2)})`,
        color: 'var(--accent-primary)',
        values: arena.ucb1.steps.map((s) => s.cumulativeRegret),
        strokeWidth: strategy === 'ucb1' ? 3 : 1.8,
        opacity: strategy === 'ucb1' ? 1 : 0.65,
      },
      {
        id: 'ts-regret',
        label: 'Thompson Sampling (贝叶斯)',
        color: 'var(--accent-positive)',
        values: arena.thompson.steps.map((s) => s.cumulativeRegret),
        strokeWidth: strategy === 'thompson' ? 3 : 1.8,
        opacity: strategy === 'thompson' ? 1 : 0.65,
      },
    ];
  }, [arena, visibleRounds, epsilon, ucbC, strategy]);

  const handlePullArm = (armIdx: number) => {
    setManualSession((prev) => stepManualBandit(prev, armIdx));
  };

  const handleQuickExplore5 = () => {
    setManualSession((prev) => {
      let next = prev;
      for (let i = 0; i < 5; i++) {
        next = stepManualBandit(next, (next.round + i) % 4);
      }
      return next;
    });
  };

  const handleResetChallenge = () => {
    setIsPlaying(false);
    setManualSession(createManualBanditSession(DEFAULT_BANDIT_ARM_MEANS, 500, DEFAULT_L09_CHALLENGE_SEED));
    setRevealTrueMeans(false);
    setStrategy('epsilon-greedy');
    setEpsilon(0);
    setUcbC(0.7);
    setTargetRounds(400);
    setVisibleRounds(50);
  };

  const lastManual = manualSession.history[manualSession.history.length - 1];

  return (
    <section className="sim-card" aria-label="多臂老虎机探索与利用算法竞技场">
      <div className="sim-header">
        <div className="sim-title-group">
          <span className="sim-eyebrow">INTERACTIVE LAB 09 · MULTI-ARMED BANDIT &amp; REGRET RACE</span>
          <h3 className="sim-title">四臂老虎机竞技场：手玩摸底 + 三大算法累积遗憾赛跑</h3>
        </div>
        <div className="pill-group" role="tablist" aria-label="当前出战策略">
          <button
            type="button"
            role="tab"
            aria-selected={strategy === 'epsilon-greedy'}
            className={`pill-btn ${strategy === 'epsilon-greedy' ? 'active' : ''}`}
            onClick={() => setStrategy('epsilon-greedy')}
          >
            ε-贪心
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={strategy === 'ucb1'}
            className={`pill-btn ${strategy === 'ucb1' ? 'active' : ''}`}
            onClick={() => setStrategy('ucb1')}
          >
            UCB1 乐观派
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={strategy === 'thompson'}
            className={`pill-btn ${strategy === 'thompson' ? 'active' : ''}`}
            onClick={() => setStrategy('thompson')}
          >
            Thompson Sampling
          </button>
        </div>
      </div>

      <div className="sim-body">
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
          <strong>推荐先这样玩：</strong>先在 A 区自己拉满 20 轮老虎机摸清哪台机器中奖率最高（或点「轮流试拉 5 轮」）；再点顶部切换到「UCB1 乐观派」或「Thompson Sampling」，点击「跑满 400 轮」看它们如何甩开纯贪心红线！
        </div>

        {/* Section A: Human Manual Play */}
        <div className="chart-frame" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
            <strong style={{ fontSize: '0.88rem', color: 'var(--ink-primary)' }}>
              A. 亲自上手摸底（已拉动 <span className="mono">{manualSession.round}</span>/20 轮 · 总金币{' '}
              <span className="mono" style={{ color: 'var(--accent-positive)' }}>{manualSession.totalReward}</span>）
            </strong>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={handleQuickExplore5}
              >
                <Sparkles size={13} />
                <span>轮流试拉 5 轮</span>
              </button>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => setRevealTrueMeans((v) => !v)}
              >
                {revealTrueMeans ? <EyeOff size={13} /> : <Eye size={13} />}
                <span>{revealTrueMeans ? '隐藏幕后胜率' : '偷看幕后胜率'}</span>
              </button>
            </div>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 155px), 1fr))',
              gap: '0.55rem',
            }}
          >
            {manualSession.armMeans.map((trueMean, idx) => {
              const pulls = manualSession.pulls[idx];
              const wins = manualSession.successes[idx];
              const rate = pulls > 0 ? (wins / pulls) * 100 : null;
              const isJustPulled = lastManual?.chosenArm === idx;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handlePullArm(idx)}
                  style={{
                    border: `2px solid ${isJustPulled ? 'var(--accent-primary)' : 'var(--border-strong)'}`,
                    background: isJustPulled ? 'var(--accent-primary-soft)' : 'var(--bg-surface)',
                    borderRadius: 'var(--radius-sm)',
                    padding: '0.7rem 0.65rem',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'flex-start',
                    gap: '0.25rem',
                    color: 'var(--ink-primary)',
                    textAlign: 'left',
                    minWidth: 0,
                  }}
                >
                  <span style={{ fontWeight: 700, fontSize: '0.84rem' }}>{ARM_NAMES[idx]}</span>
                  <span className="mono" style={{ fontSize: '0.76rem', color: 'var(--ink-secondary)' }}>
                    拉 {pulls} 次 · 中 {wins} 枚 ({rate !== null ? `${rate.toFixed(0)}%` : '未知'})
                  </span>
                  <span style={{ fontSize: '0.72rem', color: 'var(--accent-primary)' }}>
                    {revealTrueMeans ? `幕后真胜率 ${(trueMean * 100).toFixed(0)}%` : '点击拉动此臂 →'}
                  </span>
                </button>
              );
            })}
          </div>

          {lastManual && (
            <div style={{ fontSize: '0.8rem', color: 'var(--ink-secondary)' }}>
              第 <strong className="mono">{lastManual.round}</strong> 轮：你拉了{' '}
              <strong>{ARM_NAMES[lastManual.chosenArm]}</strong>，结果{' '}
              <strong style={{ color: lastManual.reward ? 'var(--accent-positive)' : 'var(--accent-danger)' }}>
                {lastManual.reward ? '中奖 +1 金币！' : '未中奖 +0'}
              </strong>{' '}
              （注意 A 臂第 1 轮在预设种子里会中奖诱惑你，其实它真胜率只有 20%！）
            </div>
          )}
        </div>

        {/* Section B: Algorithm Tuning & Playback */}
        <div className="sim-controls-grid">
          <SliderControl
            id="sim09-epsilon"
            label="ε-贪心 探索概率 ε"
            value={epsilon}
            min={0}
            max={0.3}
            step={0.01}
            formatValue={(v) => `${(v * 100).toFixed(0)}%`}
            helpText={epsilon === 0 ? 'ε=0 纯贪心：首轮 A 臂赢了 1 次就永久锁死在烂臂上！' : `每轮留 ${(epsilon * 100).toFixed(0)}% 预算随机探索`}
            onChange={setEpsilon}
          />
          <SliderControl
            id="sim09-ucb-c"
            label="UCB1 乐观探索系数 c"
            value={ucbC}
            min={0.1}
            max={2.0}
            step={0.1}
            formatValue={(v) => `c = ${v.toFixed(1)}`}
            helpText="给拉得越少的臂越多“未探索不确定性红利”"
            onChange={setUcbC}
          />
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '0.6rem' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', alignItems: 'center' }}>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => {
                if (visibleRounds >= targetRounds) setVisibleRounds(10);
                setIsPlaying((p) => !p);
              }}
            >
              {isPlaying ? <Pause size={14} /> : <Play size={14} />}
              <span>{isPlaying ? '暂停竞赛' : '播放算法赛跑'}</span>
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => {
                setIsPlaying(false);
                setVisibleRounds((v) => Math.min(targetRounds, v + 25));
              }}
            >
              <SkipForward size={14} />
              <span>+25 轮</span>
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => {
                setIsPlaying(false);
                setVisibleRounds(targetRounds);
              }}
            >
              <FastForward size={14} />
              <span>跑满 {targetRounds} 轮</span>
            </button>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => {
                setIsPlaying(false);
                setVisibleRounds(50);
              }}
            >
              <RotateCcw size={14} />
              <span>回到 50 轮</span>
            </button>
          </div>

          <div className="pill-group" aria-label="竞赛总轮数">
            {[200, 400, 600].map((n) => (
              <button
                key={n}
                type="button"
                className={`pill-btn ${targetRounds === n ? 'active' : ''}`}
                onClick={() => {
                  setTargetRounds(n);
                  setVisibleRounds((v) => Math.min(v, n));
                }}
              >
                {n} 轮
              </button>
            ))}
          </div>
        </div>

        <div className="chart-frame">
          <LineChartSvg
            series={regretSeries}
            yFormat={(v) => v.toFixed(0)}
            xLabels={(idx) => `第${idx + 1}轮`}
            height={255}
            ariaLabel="纯贪心、ε-贪心、UCB1与Thompson Sampling累积遗憾对比曲线"
          />
          <div className="chart-legend">
            <span className="legend-item">
              <span className="legend-swatch" style={{ background: 'var(--accent-danger)' }} />
              纯贪心 ε=0 (线性遗憾爆炸)
            </span>
            <span className="legend-item">
              <span className="legend-swatch" style={{ background: 'var(--accent-warning)' }} />
              ε-贪心 (ε={epsilon.toFixed(2)})
            </span>
            <span className="legend-item">
              <span className="legend-swatch" style={{ background: 'var(--accent-primary)' }} />
              UCB1 (对数级稳健收敛)
            </span>
            <span className="legend-item">
              <span className="legend-swatch" style={{ background: 'var(--accent-positive)' }} />
              Thompson Sampling (贝叶斯概率匹配)
            </span>
          </div>
        </div>

        <div className="sim-metrics-grid">
          <MetricCard
            label={`当前策略 (${selectedRun.label})`}
            value={`${selectedRun.totalReward} 枚`}
            hint={`最佳臂占比 ${(selectedRun.bestArmShare * 100).toFixed(1)}%`}
            tone="positive"
          />
          <MetricCard
            label="当前平均每轮遗憾"
            value={selectedRun.avgRegretPerRound.toFixed(3)}
            hint={`目标 ≤ 0.050 · 累积遗憾 ${selectedRun.cumulativeRegret.toFixed(1)}`}
            tone={selectedRun.avgRegretPerRound <= 0.05 ? 'positive' : 'warning'}
          />
          <MetricCard
            label="纯贪心对照 (ε=0)"
            value={`${arena.pureGreedy.totalReward} 枚`}
            hint={`轮均遗憾 ${arena.pureGreedy.avgRegretPerRound.toFixed(3)} (锁死在 20% 烂臂)`}
            tone="danger"
          />
          <MetricCard
            label="相对纯贪心超额收益"
            value={
              arena.pureGreedy.totalReward > 0
                ? `+${(((selectedRun.totalReward - arena.pureGreedy.totalReward) / arena.pureGreedy.totalReward) * 100).toFixed(1)}%`
                : '—'
            }
            hint="目标领先纯贪心 ≥ +20%"
            tone="positive"
          />
        </div>

        <ChallengeCard
          courseSlug="probability-bayesian"
          lessonId="lesson-09-multi-armed-bandit"
          challengeId="ch-09-beat-greedy-regret"
          title="闯关任务：避开“首胜即锁死”的纯贪心陷阱，压低累积遗憾"
          goal="① 亲自手玩四臂老虎机 ≥ 20 轮；② 选择 UCB1、Thompson Sampling 或调优 ε-贪心（如 ε=0.06）跑满 T ≥ 200 轮竞赛，让每轮平均遗憾 ≤ 0.050 且总收益超越纯贪心 (ε=0) ≥ 20%。"
          isSolved={challengeEval.isSolved}
          hint={
            manualSession.round < 20
              ? `先在上方 A 区手玩满 20 轮（还差 ${20 - manualSession.round} 轮，可点「轮流试拉 5 轮」加速），感受一下什么叫“信息不全下的试错成本”！`
              : '手玩满 20 轮啦！现在切到「Thompson Sampling」或「UCB1」（或把 ε 调到 0.06），再点「跑满 400 轮」，看红线纯贪心如何被甩开几条街！'
          }
          insightSummary="纯贪心（ε=0）之所以输得最惨，是因为只要烂臂 A 碰巧在第一局赢了 1 次，它就以为自己找到了真命天子、再也不去试 D 臂，白白蒙受 Θ(n) 线性遗憾！而 UCB1 把“未知不确定性”算成上置信界红利，Thompson Sampling 按后验最优概率抽样，两者都能把遗憾压到极其优雅的对数增长 O(ln n)。"
          checklist={challengeEval.checklist}
          progressLabel={challengeEval.progressLabel}
          onResetChallenge={handleResetChallenge}
        />
      </div>
    </section>
  );
}
