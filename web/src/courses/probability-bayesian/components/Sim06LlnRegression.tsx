import { useEffect, useMemo, useState } from 'react';
import { FastForward, Pause, Play, RotateCcw, SkipForward } from 'lucide-react';
import {
  conditionalNextFlipProb,
  DEFAULT_L06_CHALLENGE_SEED,
  evaluateL06Challenge,
  simulateArcsineLeadTimes,
  simulateCoinFlipPath,
  simulateRegressionToMean,
  theoreticalProportionSe,
} from '../math/llnRegression';
import { ChallengeCard } from '../../../shell/ui/ChallengeCard';
import { MetricCard } from '../../../shell/ui/MetricCard';
import { SliderControl } from '../../../shell/ui/SliderControl';
import { BarChartSvg, LineChartSvg, type ChartSeries, type HorizontalGuide } from '../../../shell/ui/SvgChart';

type LabTab = 'lln' | 'regression';
type ChartView = 'rate' | 'gap' | 'arcsine';

export function Sim06LlnRegression() {
  const [activeTab, setActiveTab] = useState<LabTab>('lln');
  const [chartView, setChartView] = useState<ChartView>('rate');

  // Part A: Coin flip LLN & Gambler's Fallacy
  const [fairProb, setFairProb] = useState<number>(0.5);
  const [targetFlips, setTargetFlips] = useState<number>(600);
  const [visibleFlips, setVisibleFlips] = useState<number>(20);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  // Part B: Regression to the Mean (IAF Flight Instructors)
  const [sigmaSkill, setSigmaSkill] = useState<number>(15);
  const [sigmaNoise, setSigmaNoise] = useState<number>(3);

  useEffect(() => {
    if (!isPlaying) return;
    if (visibleFlips >= targetFlips) {
      setIsPlaying(false);
      return;
    }
    const timer = window.setInterval(() => {
      setVisibleFlips((prev) => {
        const stepSize = targetFlips >= 800 ? 25 : 15;
        const next = Math.min(targetFlips, prev + stepSize);
        if (next >= targetFlips) {
          setIsPlaying(false);
        }
        return next;
      });
    }, 55);
    return () => window.clearInterval(timer);
  }, [isPlaying, visibleFlips, targetFlips]);

  const coinPath = useMemo(
    () => simulateCoinFlipPath(Math.max(1, visibleFlips), DEFAULT_L06_CHALLENGE_SEED, fairProb),
    [visibleFlips, fairProb]
  );

  const arcsineBins = useMemo(
    () => simulateArcsineLeadTimes(20, 1500, DEFAULT_L06_CHALLENGE_SEED),
    []
  );

  const regression = useMemo(
    () =>
      simulateRegressionToMean({
        populationMean: 75,
        sigmaSkill,
        sigmaNoise,
        numSubjects: 300,
        seed: DEFAULT_L06_CHALLENGE_SEED,
      }),
    [sigmaSkill, sigmaNoise]
  );

  const challengeEval = useMemo(
    () =>
      evaluateL06Challenge({
        numFlips: visibleFlips,
        seed: DEFAULT_L06_CHALLENGE_SEED,
        fairProb,
        sigmaSkill,
        sigmaNoise,
      }),
    [visibleFlips, fairProb, sigmaSkill, sigmaNoise]
  );

  const nextFlipProb = conditionalNextFlipProb(fairProb, coinPath.endingStreak);
  const currentSe = theoreticalProportionSe(fairProb, Math.max(1, visibleFlips));

  const rateSeries: ChartSeries[] = useMemo(() => {
    if (coinPath.steps.length < 2) return [];
    return [
      {
        id: 'heads-rate',
        label: '累计正面频率 Heads/N',
        color: 'var(--accent-primary)',
        values: coinPath.steps.map((s) => s.headsRate * 100),
        strokeWidth: 2.6,
      },
      {
        id: 'upper-se',
        label: '理论 p + 2·SE 包络线',
        color: 'var(--accent-positive)',
        values: coinPath.steps.map((s) => Math.min(100, (fairProb + 2 * s.theoreticalSe) * 100)),
        strokeWidth: 1.5,
        dashed: true,
        opacity: 0.7,
      },
      {
        id: 'lower-se',
        label: '理论 p - 2·SE 包络线',
        color: 'var(--accent-positive)',
        values: coinPath.steps.map((s) => Math.max(0, (fairProb - 2 * s.theoreticalSe) * 100)),
        strokeWidth: 1.5,
        dashed: true,
        opacity: 0.7,
      },
    ];
  }, [coinPath.steps, fairProb]);

  const gapSeries: ChartSeries[] = useMemo(() => {
    if (coinPath.steps.length < 2) return [];
    return [
      {
        id: 'signed-gap',
        label: '累计领先差 (正面数 − 反面数)',
        color: 'var(--accent-warning)',
        values: coinPath.steps.map((s) => s.gap),
        strokeWidth: 2.5,
      },
      {
        id: 'max-abs-gap',
        label: '历史最大绝对领先 |差值|',
        color: 'var(--accent-danger)',
        values: coinPath.steps.map((s) => s.maxObservedAbsGap),
        strokeWidth: 1.8,
        dashed: true,
      },
    ];
  }, [coinPath.steps]);

  const rateGuides: HorizontalGuide[] = [
    {
      y: fairProb * 100,
      label: `理论真概率 ${(fairProb * 100).toFixed(0)}%`,
      color: 'var(--chart-label-strong)',
      dashed: true,
    },
  ];

  const gapGuides: HorizontalGuide[] = [
    { y: 0, label: '绝对打平 0', color: 'var(--chart-axis)', dashed: true },
    { y: 10, label: '目标 |差值| ≥ 10', color: 'var(--accent-positive)', dashed: true },
  ];

  const handleResetChallenge = () => {
    setIsPlaying(false);
    setActiveTab('lln');
    setChartView('rate');
    setFairProb(0.5);
    setTargetFlips(600);
    setVisibleFlips(20);
    setSigmaSkill(15);
    setSigmaNoise(3);
  };

  const sampleSubjects = useMemo(() => {
    const tops = regression.subjects.filter((s) => s.cohort === 'top10').slice(0, 4);
    const bots = regression.subjects.filter((s) => s.cohort === 'bottom10').slice(0, 4);
    return [...tops, ...bots];
  }, [regression.subjects]);

  return (
    <section className="sim-card" aria-label="大数定律、赌徒谬误与均值回归双实验室">
      <div className="sim-header">
        <div className="sim-title-group">
          <span className="sim-eyebrow">INTERACTIVE LAB 06 · LLN, ARCSINE LAW &amp; REGRESSION TO MEAN</span>
          <h3 className="sim-title">大数定律真相机 &amp; 飞行教官均值回归沙盒</h3>
        </div>
        <div className="pill-group" role="tablist" aria-label="实验室面板切换">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'lln'}
            className={`pill-btn ${activeTab === 'lln' ? 'active' : ''}`}
            onClick={() => setActiveTab('lln')}
          >
            A. 抛硬币大数定律与赌徒谬误
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'regression'}
            className={`pill-btn ${activeTab === 'regression' ? 'active' : ''}`}
            onClick={() => setActiveTab('regression')}
          >
            B. 飞行教官与成绩均值回归
          </button>
        </div>
      </div>

      <div className="sim-body">
        {activeTab === 'lln' ? (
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
              <strong>推荐先这样玩：</strong>保持「硬币单次正面概率 p」为 50%，点击「播放抛掷序列」或「快进至 600 次」跑过 500 次，再切换「绝对领先差漂移」和「40 步领先 U 型律」，最后点上方「B. 飞行教官与成绩均值回归」。
            </div>
            <div className="sim-controls-grid">
              <SliderControl
                id="sim06-fair-prob"
                label="硬币单次正面概率 p"
                value={fairProb}
                min={0.3}
                max={0.7}
                step={0.05}
                formatValue={(v) => `${(v * 100).toFixed(0)}%`}
                helpText={
                  Math.abs(fairProb - 0.5) < 1e-9
                    ? '标准公平硬币 (闯关须保持 p = 50%)'
                    : '已调成有偏硬币（作弊配置无法通过公平性检验）'
                }
                onChange={(v) => {
                  setIsPlaying(false);
                  setFairProb(v);
                }}
              />
              <SliderControl
                id="sim06-visible-flips"
                label="当前观测抛掷次数 N"
                value={visibleFlips}
                min={10}
                max={targetFlips}
                step={10}
                formatValue={(v) => `${v} 次`}
                helpText={`理论标准误 SE = √(p(1-p)/N) = ${(currentSe * 100).toFixed(2)}%`}
                onChange={(v) => {
                  setIsPlaying(false);
                  setVisibleFlips(v);
                }}
              />
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '0.6rem' }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', alignItems: 'center' }}>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => {
                    if (visibleFlips >= targetFlips) setVisibleFlips(10);
                    setIsPlaying((p) => !p);
                  }}
                >
                  {isPlaying ? <Pause size={14} /> : <Play size={14} />}
                  <span>{isPlaying ? '暂停抛掷' : '播放抛掷序列'}</span>
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => {
                    setIsPlaying(false);
                    setVisibleFlips((v) => Math.min(targetFlips, v + 25));
                  }}
                >
                  <SkipForward size={14} />
                  <span>单步 +25 次</span>
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => {
                    setIsPlaying(false);
                    setVisibleFlips(Math.max(500, targetFlips));
                    if (targetFlips < 500) setTargetFlips(500);
                  }}
                >
                  <FastForward size={14} />
                  <span>快进至 {targetFlips} 次</span>
                </button>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => {
                    setIsPlaying(false);
                    setVisibleFlips(20);
                  }}
                >
                  <RotateCcw size={14} />
                  <span>回到 N=20</span>
                </button>
              </div>

              <div className="pill-group" aria-label="图表视角切换">
                <button
                  type="button"
                  className={`pill-btn ${chartView === 'rate' ? 'active' : ''}`}
                  onClick={() => setChartView('rate')}
                >
                  相对频率收敛
                </button>
                <button
                  type="button"
                  className={`pill-btn ${chartView === 'gap' ? 'active' : ''}`}
                  onClick={() => setChartView('gap')}
                >
                  绝对领先差漂移
                </button>
                <button
                  type="button"
                  className={`pill-btn ${chartView === 'arcsine' ? 'active' : ''}`}
                  onClick={() => setChartView('arcsine')}
                >
                  40 步领先 U 型律
                </button>
              </div>
            </div>

            <div className="chart-frame">
              {chartView === 'rate' && (
                <>
                  <LineChartSvg
                    series={rateSeries}
                    horizontalGuides={rateGuides}
                    yMin={Math.max(0, fairProb * 100 - 30)}
                    yMax={Math.min(100, fairProb * 100 + 30)}
                    yFormat={(v) => `${v.toFixed(0)}%`}
                    xLabels={(idx) => `${idx + 1}次`}
                    height={255}
                    ariaLabel="大数定律正面频率随样本量 N 收敛曲线"
                  />
                  <div className="chart-legend">
                    <span className="legend-item">
                      <span className="legend-swatch" style={{ background: 'var(--accent-primary)' }} />
                      累计正面占比 Heads/N
                    </span>
                    <span className="legend-item">
                      <span className="legend-swatch" style={{ background: 'var(--accent-positive)' }} />
                      ±2·SE 理论缩窄包络 (按 1/√N 收缩)
                    </span>
                  </div>
                </>
              )}

              {chartView === 'gap' && (
                <>
                  <LineChartSvg
                    series={gapSeries}
                    horizontalGuides={gapGuides}
                    yFormat={(v) => `${v > 0 ? '+' : ''}${v.toFixed(0)}`}
                    xLabels={(idx) => `${idx + 1}次`}
                    height={255}
                    ariaLabel="正面与反面绝对领先差值随机游走轨迹"
                  />
                  <div className="chart-legend">
                    <span className="legend-item">
                      <span className="legend-swatch" style={{ background: 'var(--accent-warning)' }} />
                      累计净领先差 (正面 − 反面)
                    </span>
                    <span className="legend-item">
                      <span className="legend-swatch" style={{ background: 'var(--accent-danger)' }} />
                      历史最大绝对领先 |差值|
                    </span>
                  </div>
                </>
              )}

              {chartView === 'arcsine' && (
                <>
                  <BarChartSvg
                    items={arcsineBins
                      .filter((_, i) => i % 2 === 0)
                      .map((b) => ({
                        label: `${b.leadSteps}步`,
                        value: b.theoreticalProb * 100,
                        color:
                          b.leadSteps === 0 || b.leadSteps === 40
                            ? 'var(--accent-danger)'
                            : b.leadSteps === 20
                              ? 'var(--accent-warning)'
                              : 'var(--accent-primary)',
                        subLabel: `模拟${(b.empiricalProb * 100).toFixed(1)}%`,
                      }))}
                    yFormat={(v) => `${v.toFixed(1)}%`}
                    height={255}
                    ariaLabel="40次公平抛硬币一方领先步数的反正弦U型分布"
                  />
                  <div className="chart-legend">
                    <span className="legend-item">
                      <span className="legend-swatch" style={{ background: 'var(--accent-danger)' }} />
                      最常见反而是“全程领先/落后”(各 ~12.5%)
                    </span>
                    <span className="legend-item">
                      <span className="legend-swatch" style={{ background: 'var(--accent-warning)' }} />
                      最少见反而是“五五开 20 步”(仅 ~3.1%)
                    </span>
                  </div>
                </>
              )}
            </div>

            <div className="sim-metrics-grid">
              <MetricCard
                label={`当前抛掷 (${visibleFlips} 次)`}
                value={`${(coinPath.finalHeadsRate * 100).toFixed(2)}%`}
                hint={`正面 ${coinPath.finalHeads} / 反面 ${coinPath.finalTails}`}
                tone={coinPath.finalRelError <= 0.03 ? 'positive' : 'neutral'}
              />
              <MetricCard
                label="相对误差 |频率 - p|"
                value={`${(coinPath.finalRelError * 100).toFixed(2)}%`}
                hint={`目标 ≤ 3.0% · 1/√N 缩放中`}
                tone={coinPath.finalRelError <= 0.03 ? 'positive' : 'warning'}
              />
              <MetricCard
                label="历史最大绝对差值"
                value={`${coinPath.maxObservedAbsGap} 枚`}
                hint={`当前净差 ${coinPath.finalGap >= 0 ? '+' : ''}${coinPath.finalGap} 枚 (最长连出 ${coinPath.longestSameSideStreak} 次)`}
                tone={coinPath.maxObservedAbsGap >= 10 ? 'positive' : 'neutral'}
              />
              <MetricCard
                label={`下一次正面概率 (连${coinPath.endingStreakSide === 'H' ? '正' : '反'} ${coinPath.endingStreak} 次后)`}
                value={`${(nextFlipProb * 100).toFixed(1)}%`}
                hint="硬币没有记忆！大数靠稀释而非补偿"
                tone="positive"
              />
            </div>

            <div className="sim-insight">
              <strong>实时直觉拆解（为什么大数定律从不“找补”）：</strong>
              目前已经连出{' '}
              <strong className="mono">
                {coinPath.endingStreak} 次{coinPath.endingStreakSide === 'H' ? '正面' : '反面'}
              </strong>
              ，累计绝对领先差最高曾拉开到 <strong className="mono">{coinPath.maxObservedAbsGap}</strong> 枚。大数定律根本不是“老天爷记账把差值拉回 0”，而是把这几十枚的差值除以越来越大的总次数{' '}
              <strong className="mono">N={visibleFlips}</strong>，让相对比例误差被慢慢稀释到{' '}
              <strong className="mono">{(coinPath.finalRelError * 100).toFixed(2)}%</strong>！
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
              <strong>推荐先这样玩：</strong>先看低噪模式（几乎不回落），再点击「真实飞行训练场 (σ_skill=10, σ_noise=10 · 50% 回归)」或拉高「单次起降随机风噪/运气 σ_noise」，观察前 10% 顶尖学员为何在零实力变化下自动掉分！
            </div>
            <div className="sim-controls-grid">
              <SliderControl
                id="sim06-sigma-skill"
                label="真实飞行天赋差异 σ_skill"
                value={sigmaSkill}
                min={5}
                max={20}
                step={1}
                formatValue={(v) => `${v} 分`}
                helpText="学员之间的真实硬实力差距"
                onChange={setSigmaSkill}
              />
              <SliderControl
                id="sim06-sigma-noise"
                label="单次起降随机风噪/运气 σ_noise"
                value={sigmaNoise}
                min={0}
                max={20}
                step={1}
                formatValue={(v) => `${v} 分`}
                helpText={`理论均值回归比例 = σ²_noise/(σ²_skill+σ²_noise) = ${(regression.theoreticalRegressionPct * 100).toFixed(1)}%`}
                onChange={setSigmaNoise}
              />
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  setSigmaSkill(15);
                  setSigmaNoise(3);
                }}
              >
                低噪模式 (几乎无回归)
              </button>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => {
                  setSigmaSkill(10);
                  setSigmaNoise(10);
                }}
              >
                真实飞行训练场 (σ_skill=10, σ_noise=10 · 50% 回归)
              </button>
            </div>

            <div className="chart-frame">
              <BarChartSvg
                items={[
                  {
                    label: '前10%·第1轮(表扬后)',
                    value: regression.topCohortRound1Mean,
                    color: 'var(--accent-primary)',
                    subLabel: '超高分选拔组',
                  },
                  {
                    label: '前10%·第2轮(竟退步)',
                    value: regression.topCohortRound2Mean,
                    color: 'var(--accent-danger)',
                    subLabel: `回落 ${(regression.topCohortRegressionPct * 100).toFixed(1)}%`,
                  },
                  {
                    label: '全员平均分',
                    value: regression.populationMean,
                    color: 'var(--ink-muted)',
                    subLabel: '零技能变化',
                  },
                  {
                    label: '后10%·第1轮(痛骂后)',
                    value: regression.bottomCohortRound1Mean,
                    color: 'var(--accent-warning)',
                    subLabel: '超低分选拔组',
                  },
                  {
                    label: '后10%·第2轮(竟进步)',
                    value: regression.bottomCohortRound2Mean,
                    color: 'var(--accent-positive)',
                    subLabel: `回升 ${(regression.bottomCohortRegressionPct * 100).toFixed(1)}%`,
                  },
                ]}
                yFormat={(v) => `${v.toFixed(1)}分`}
                height={245}
                ariaLabel="前10%与后10%学员两轮成绩均值回归柱状对比"
              />
            </div>

            <div className="sim-metrics-grid">
              <MetricCard
                label="前 10% 顶尖组两轮变化"
                value={`${regression.topCohortRound1Mean.toFixed(1)} → ${regression.topCohortRound2Mean.toFixed(1)}`}
                hint={`表扬后净跌 ${(regression.topCohortRound2Mean - regression.topCohortRound1Mean).toFixed(1)} 分`}
                tone="danger"
              />
              <MetricCard
                label="后 10% 垫底组两轮变化"
                value={`${regression.bottomCohortRound1Mean.toFixed(1)} → ${regression.bottomCohortRound2Mean.toFixed(1)}`}
                hint={`痛骂后净涨 +${(regression.bottomCohortRound2Mean - regression.bottomCohortRound1Mean).toFixed(1)} 分`}
                tone="positive"
              />
              <MetricCard
                label="实测前10%回落比例"
                value={`${(regression.topCohortRegressionPct * 100).toFixed(1)}%`}
                hint={`理论回缩比例 ${(regression.theoreticalRegressionPct * 100).toFixed(1)}%`}
                tone={regression.topCohortRegressionPct >= 0.3 ? 'positive' : 'neutral'}
              />
              <MetricCard
                label="真实技能变化"
                value="0.00 分"
                hint="两轮之间没有任何赏罚起作用！"
                tone="neutral"
              />
            </div>

            <div className="data-table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>学员抽样</th>
                    <th className="num">真实水平</th>
                    <th className="num">第 1 轮成绩</th>
                    <th>教官反应</th>
                    <th className="num">第 2 轮成绩</th>
                    <th className="num">纯运气回落/回升</th>
                  </tr>
                </thead>
                <tbody>
                  {sampleSubjects.map((s) => {
                    const diff = s.round2Score - s.round1Score;
                    return (
                      <tr key={s.id}>
                        <td>
                          <strong>#{s.id}</strong> ({s.cohort === 'top10' ? '前10%' : '后10%'})
                        </td>
                        <td className="num">{s.trueSkill.toFixed(1)}</td>
                        <td className="num">{s.round1Score.toFixed(1)}</td>
                        <td>{s.cohort === 'top10' ? '大力表扬' : '严厉训斥'}</td>
                        <td className="num">{s.round2Score.toFixed(1)}</td>
                        <td className="num" style={{ color: diff >= 0 ? 'var(--accent-positive)' : 'var(--accent-danger)' }}>
                          {diff >= 0 ? '+' : ''}
                          {diff.toFixed(1)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}

        <ChallengeCard
          courseSlug="probability-bayesian"
          lessonId="lesson-06-lln-reversion-gambler"
          challengeId="ch-06-bust-gambler-myth"
          title="双项闯关：击碎赌徒谬误，并揭穿“表扬无效论”的均值回归假象"
          goal="① 在面板 A 保持公平硬币 p = 50%，播放或推进至 N ≥ 500 次，亲眼看见相对误差 ≤ 3% 且绝对领先差 max|正-反| ≥ 10；② 切到面板 B 提高随机噪声（如 σ_skill=10, σ_noise=10），让前 10% 学员在零实力变化下复测自动回落 ≥ 30%。"
          isSolved={challengeEval.isSolved}
          hint={
            visibleFlips < 500
              ? '先在面板 A 保持 p=50% 点击「快进至 600 次」或「播放抛掷序列」跑满 ≥ 500 次，再切到「B. 飞行教官与成绩均值回归」调高随机风噪！'
              : '抛硬币达标啦！现在切到「B. 飞行教官与成绩均值回归」，点「真实飞行训练场 (σ_skill=10, σ_noise=10 · 50% 回归)」或拉高「单次起降随机风噪/运气 σ_noise」，见证前 10% 高分选手如何自己掉回均值附近！'
          }
          insightSummary="两个看似毫不相干的认知陷阱其实同出一源：赌徒误以为绝对差值必须拉平回 0，教官误以为极值之后的回落是自己赏罚的结果。真相是：随机游走的绝对差距会越漂越宽（√N 级别），只是相对比例被 N 稀释；而只要成绩包含随机噪声，极高分多半叠加了正运气、极低分多半叠加了负运气，下次随机重抽自然向均值靠拢。"
          checklist={challengeEval.checklist}
          progressLabel={challengeEval.progressLabel}
          onResetChallenge={handleResetChallenge}
        />
      </div>
    </section>
  );
}
