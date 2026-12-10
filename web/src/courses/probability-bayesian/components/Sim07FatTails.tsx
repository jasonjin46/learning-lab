import { useEffect, useMemo, useState } from 'react';
import { FastForward, Pause, Play, RotateCcw, SkipForward } from 'lucide-react';
import {
  buildTailComparisonTable,
  DEFAULT_L07_CHALLENGE_SEED,
  evaluateL07Challenge,
  paretoTheoreticalMoments,
  simulateFatTailRace,
} from '../math/fatTails';
import { ChallengeCard } from '../../../shell/ui/ChallengeCard';
import { MetricCard } from '../../../shell/ui/MetricCard';
import { SliderControl } from '../../../shell/ui/SliderControl';
import { LineChartSvg, type ChartSeries, type HorizontalGuide } from '../../../shell/ui/SvgChart';

type ViewMode = 'race' | 'cauchy' | 'tails';

function formatProb(p: number): string {
  if (p >= 0.01) return `${(p * 100).toFixed(2)}%`;
  if (p >= 1e-4) return `${(p * 100).toFixed(4)}%`;
  return p.toExponential(2);
}

export function Sim07FatTails() {
  const [paretoAlpha, setParetoAlpha] = useState<number>(3.0);
  const [targetDraws, setTargetDraws] = useState<number>(600);
  const [visibleDraws, setVisibleDraws] = useState<number>(100);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [viewMode, setViewMode] = useState<ViewMode>('race');

  useEffect(() => {
    if (!isPlaying) return;
    if (visibleDraws >= targetDraws) {
      setIsPlaying(false);
      return;
    }
    const timer = window.setInterval(() => {
      setVisibleDraws((prev) => {
        const next = Math.min(targetDraws, prev + 25);
        if (next >= targetDraws) {
          setIsPlaying(false);
        }
        return next;
      });
    }, 60);
    return () => window.clearInterval(timer);
  }, [isPlaying, visibleDraws, targetDraws]);

  const race = useMemo(
    () =>
      simulateFatTailRace({
        numDraws: Math.max(10, visibleDraws),
        paretoAlpha,
        paretoXMin: 1,
        gaussianMu: 5,
        gaussianSigma: 1,
        seed: DEFAULT_L07_CHALLENGE_SEED,
        lateWindowStart: 200,
      }),
    [visibleDraws, paretoAlpha]
  );

  const moments = useMemo(() => paretoTheoreticalMoments(paretoAlpha, 1), [paretoAlpha]);
  const tailRows = useMemo(() => buildTailComparisonTable(paretoAlpha, [3, 4, 5, 6, 8, 10]), [paretoAlpha]);

  const challengeEval = useMemo(
    () =>
      evaluateL07Challenge({
        paretoAlpha,
        numDraws: visibleDraws,
        seed: DEFAULT_L07_CHALLENGE_SEED,
      }),
    [paretoAlpha, visibleDraws]
  );

  const raceSeries: ChartSeries[] = useMemo(() => {
    if (race.steps.length < 2) return [];
    return [
      {
        id: 'pareto-mean',
        label: `帕累托 (α=${paretoAlpha.toFixed(2)}) 样本均值`,
        color: 'var(--accent-danger)',
        values: race.steps.map((s) => s.paretoRunningMean),
        strokeWidth: 2.8,
      },
      {
        id: 'gaussian-mean',
        label: '正态 N(5, 1) 样本均值',
        color: 'var(--accent-positive)',
        values: race.steps.map((s) => s.gaussianRunningMean),
        strokeWidth: 2.5,
      },
    ];
  }, [race.steps, paretoAlpha]);

  const cauchySeries: ChartSeries[] = useMemo(() => {
    if (race.steps.length < 2) return [];
    return [
      {
        id: 'cauchy-mean',
        label: '柯西分布样本均值（永不收敛！）',
        color: 'var(--accent-warning)',
        values: race.steps.map((s) => s.cauchyRunningMean),
        strokeWidth: 2.4,
      },
      {
        id: 'gaussian-ref',
        label: '正态 N(0, 1) 对照 (已归零稳定)',
        color: 'var(--accent-positive)',
        values: race.steps.map((s) => s.gaussianRunningMean - 5),
        strokeWidth: 2,
        dashed: true,
      },
    ];
  }, [race.steps]);

  const tailChartSeries: ChartSeries[] = useMemo(
    () => [
      {
        id: 'tail-pareto',
        label: `帕累托 P(X > 1+k, α=${paretoAlpha.toFixed(2)})`,
        color: 'var(--accent-danger)',
        values: tailRows.map((r) => r.paretoScaleMatchedProb),
        strokeWidth: 2.8,
      },
      {
        id: 'tail-cauchy',
        label: '柯西 P(|X| > k)',
        color: 'var(--accent-warning)',
        values: tailRows.map((r) => r.cauchyTwoSidedProb),
        strokeWidth: 2.2,
      },
      {
        id: 'tail-gaussian',
        label: '正态单尾 P(Z > kσ)',
        color: 'var(--accent-positive)',
        values: tailRows.map((r) => Math.max(1e-24, r.gaussianOneSidedProb)),
        strokeWidth: 2.5,
      },
    ],
    [tailRows, paretoAlpha]
  );

  const raceGuides: HorizontalGuide[] = useMemo(() => {
    const guides: HorizontalGuide[] = [
      { y: 5, label: '正态真均值 μ=5', color: 'var(--accent-positive)', dashed: true },
    ];
    if (moments.mean !== null && moments.mean <= 30) {
      guides.push({
        y: moments.mean,
        label: `帕累托理论均值 ${moments.mean.toFixed(2)}`,
        color: 'var(--accent-danger)',
        dashed: true,
      });
    }
    return guides;
  }, [moments.mean]);

  const sixSigmaRow = tailRows.find((r) => r.kSigma === 6)!;

  const handleResetChallenge = () => {
    setIsPlaying(false);
    setParetoAlpha(3.0);
    setTargetDraws(600);
    setVisibleDraws(100);
    setViewMode('race');
  };

  return (
    <section className="sim-card" aria-label="正态薄尾 vs 帕累托与柯西肥尾均值稳定性实验室">
      <div className="sim-header">
        <div className="sim-title-group">
          <span className="sim-eyebrow">INTERACTIVE LAB 07 · THIN TAILS VS POWER-LAW &amp; CAUCHY</span>
          <h3 className="sim-title">薄尾 vs 肥尾黑天鹅赛跑：当“大数定律”失灵时</h3>
        </div>
        <div className="pill-group" role="tablist" aria-label="图表模式">
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === 'race'}
            className={`pill-btn ${viewMode === 'race' ? 'active' : ''}`}
            onClick={() => setViewMode('race')}
          >
            正态 vs 帕累托均值赛跑
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === 'cauchy'}
            className={`pill-btn ${viewMode === 'cauchy' ? 'active' : ''}`}
            onClick={() => setViewMode('cauchy')}
          >
            柯西均值发散实况
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === 'tails'}
            className={`pill-btn ${viewMode === 'tails' ? 'active' : ''}`}
            onClick={() => setViewMode('tails')}
          >
            6σ 对数尾部对比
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
          <strong>推荐先这样玩：</strong>先保持 α = 3.00 点击「跑满 600 次」看温和薄尾如何迅速走平；再点「预设：α=1.10 重灾区」，并切换右上「柯西均值发散实况」与「6σ 对数尾部对比」，亲眼目睹黑天鹅在后期突然拉飞均值！
        </div>
        <div className="sim-controls-grid">
          <SliderControl
            id="sim07-pareto-alpha"
            label="帕累托尾部指数 α（越小尾巴越肥）"
            value={paretoAlpha}
            min={0.8}
            max={3.5}
            step={0.05}
            formatValue={(v) => `α = ${v.toFixed(2)}`}
            helpText={
              paretoAlpha <= 1
                ? 'α ≤ 1：连理论均值都无穷大（大数定律彻底失效）'
                : paretoAlpha <= 2
                  ? '1 < α ≤ 2：均值虽有限但方差无穷大，随时炸出黑天鹅'
                  : 'α > 2：均值与方差皆有限（接近常规温和波动）'
            }
            onChange={setParetoAlpha}
          />
          <SliderControl
            id="sim07-draws"
            label="累计抽样样本量 N"
            value={visibleDraws}
            min={25}
            max={targetDraws}
            step={25}
            formatValue={(v) => `${v} 次`}
            helpText="观察 t ≥ 200 之后样本均值是否真的已经“稳如磐石”"
            onChange={(v) => {
              setIsPlaying(false);
              setVisibleDraws(v);
            }}
          />
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '0.6rem' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', alignItems: 'center' }}>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => {
                if (visibleDraws >= targetDraws) setVisibleDraws(25);
                setIsPlaying((p) => !p);
              }}
            >
              {isPlaying ? <Pause size={14} /> : <Play size={14} />}
              <span>{isPlaying ? '暂停抽样' : '播放抽样赛跑'}</span>
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => {
                setIsPlaying(false);
                setVisibleDraws((v) => Math.min(targetDraws, v + 50));
              }}
            >
              <SkipForward size={14} />
              <span>单步 +50 次</span>
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => {
                setIsPlaying(false);
                setVisibleDraws(targetDraws);
              }}
            >
              <FastForward size={14} />
              <span>跑满 {targetDraws} 次</span>
            </button>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => {
                setIsPlaying(false);
                setVisibleDraws(100);
              }}
            >
              <RotateCcw size={14} />
              <span>回到 N=100</span>
            </button>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setParetoAlpha(1.1)}
            >
              预设：α=1.10 重灾区
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setParetoAlpha(3.0)}
            >
              预设：α=3.00 温和区
            </button>
          </div>
        </div>

        <div className="chart-frame">
          {viewMode === 'race' && (
            <>
              <LineChartSvg
                series={raceSeries}
                horizontalGuides={raceGuides}
                verticalGuides={
                  visibleDraws >= 200
                    ? [
                        {
                          xIndex: race.paretoLateMaxJumpStep - 1,
                          label: `后期最大跳变 t=${race.paretoLateMaxJumpStep} (+${(race.paretoLateMaxJumpPct * 100).toFixed(0)}%)`,
                          color: 'var(--accent-danger)',
                        },
                      ]
                    : []
                }
                yFormat={(v) => v.toFixed(1)}
                xLabels={(idx) => `${idx + 1}抽`}
                height={260}
                ariaLabel="正态分布与帕累托肥尾分布样本均值动态轨迹对比"
              />
              <div className="chart-legend">
                <span className="legend-item">
                  <span className="legend-swatch" style={{ background: 'var(--accent-positive)' }} />
                  正态 N(5,1) 样本均值（极速贴近 5.0）
                </span>
                <span className="legend-item">
                  <span className="legend-swatch" style={{ background: 'var(--accent-danger)' }} />
                  帕累托 (α={paretoAlpha.toFixed(2)}) 样本均值（随时被单个黑天鹅扯飞）
                </span>
              </div>
            </>
          )}

          {viewMode === 'cauchy' && (
            <>
              <LineChartSvg
                series={cauchySeries}
                horizontalGuides={[{ y: 0, label: '对称中心 0', color: 'var(--chart-axis)', dashed: true }]}
                yFormat={(v) => v.toFixed(1)}
                xLabels={(idx) => `${idx + 1}抽`}
                height={260}
                ariaLabel="柯西分布样本均值剧烈震荡不收敛曲线"
              />
              <div className="chart-legend">
                <span className="legend-item">
                  <span className="legend-swatch" style={{ background: 'var(--accent-warning)' }} />
                  柯西分布样本均值（哪怕抽 100 万次，分布依然和单次抽样一模一样！）
                </span>
                <span className="legend-item">
                  <span className="legend-swatch" style={{ background: 'var(--accent-positive)' }} />
                  正态对照组（已收敛归零）
                </span>
              </div>
            </>
          )}

          {viewMode === 'tails' && (
            <>
              <LineChartSvg
                series={tailChartSeries}
                logScale={true}
                yMin={1e-12}
                yMax={1}
                yFormat={(v) => (v >= 0.01 ? `${(v * 100).toFixed(0)}%` : v.toExponential(0))}
                xLabels={(idx) => `${tailRows[idx]?.kSigma ?? ''}σ`}
                height={260}
                ariaLabel="对数坐标下正态、帕累托与柯西在 3σ 至 10σ 极端尾部概率对比"
              />
              <div className="chart-legend">
                <span className="legend-item">
                  <span className="legend-swatch" style={{ background: 'var(--accent-danger)' }} />
                  帕累托尺度匹配尾概率
                </span>
                <span className="legend-item">
                  <span className="legend-swatch" style={{ background: 'var(--accent-warning)' }} />
                  柯西尾概率
                </span>
                <span className="legend-item">
                  <span className="legend-swatch" style={{ background: 'var(--accent-positive)' }} />
                  正态单尾概率（呈悬崖指数衰减）
                </span>
              </div>
            </>
          )}
        </div>

        <div className="sim-metrics-grid">
          <MetricCard
            label={`正态后期最大跳变 (t≥200)`}
            value={`${(race.gaussianLateMaxJumpPct * 100).toFixed(2)}%`}
            hint={`当前均值 ${race.finalGaussianMean.toFixed(3)} · 极其稳健`}
            tone="positive"
          />
          <MetricCard
            label={`帕累托后期最大跳变 (t≥200)`}
            value={`${(race.paretoLateMaxJumpPct * 100).toFixed(1)}%`}
            hint={`发生在第 ${race.paretoLateMaxJumpStep} 抽 · 目标 ≥ 25%`}
            tone={race.paretoLateMaxJumpPct >= 0.25 ? 'danger' : 'neutral'}
          />
          <MetricCard
            label="帕累托理论均值与方差"
            value={moments.mean !== null ? moments.mean.toFixed(2) : '∞ 发散'}
            hint={moments.varianceExists ? `方差 ${moments.variance?.toFixed(2)}` : '方差无穷大（样本均值高度脆弱）'}
            tone={moments.varianceExists ? 'neutral' : 'warning'}
          />
          <MetricCard
            label="6σ 事件概率倍率 (帕累托/正态)"
            value={
              sixSigmaRow.paretoToGaussianRatio >= 1e8
                ? `${(sixSigmaRow.paretoToGaussianRatio / 1e8).toFixed(2)} 亿倍`
                : sixSigmaRow.paretoToGaussianRatio >= 1e4
                  ? `${Math.round(sixSigmaRow.paretoToGaussianRatio / 1e4).toLocaleString()} 万倍`
                  : `${sixSigmaRow.paretoToGaussianRatio.toFixed(1)} 倍`
            }
            hint={`正态单尾 ${formatProb(sixSigmaRow.gaussianOneSidedProb)} vs 帕累托 ${formatProb(sixSigmaRow.paretoScaleMatchedProb)}`}
            tone="warning"
          />
        </div>

        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>极端偏离倍数</th>
                <th className="num">正态单尾概率</th>
                <th className="num">正态预期重现周期</th>
                <th className="num">帕累托 (α={paretoAlpha.toFixed(2)}) 概率</th>
                <th className="num">柯西 P(|X|&gt;k)</th>
              </tr>
            </thead>
            <tbody>
              {tailRows.map((row) => (
                <tr key={row.kSigma}>
                  <td>
                    <strong>{row.kSigma}σ 极端冲击</strong>
                  </td>
                  <td className="num">{formatProb(row.gaussianOneSidedProb)}</td>
                  <td className="num">
                    {row.gaussianExpectedReturnPeriod > 1e6
                      ? `${(row.gaussianExpectedReturnPeriod / 1e6).toFixed(1)} 百万次`
                      : `${Math.round(row.gaussianExpectedReturnPeriod).toLocaleString()} 次`}
                  </td>
                  <td className="num" style={{ color: 'var(--accent-danger)', fontWeight: 600 }}>
                    {formatProb(row.paretoScaleMatchedProb)}
                  </td>
                  <td className="num">{formatProb(row.cauchyTwoSidedProb)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <ChallengeCard
          courseSlug="probability-bayesian"
          lessonId="lesson-07-normal-vs-fat-tail"
          challengeId="ch-07-break-sample-mean"
          title="闯关任务：用一颗后期黑天鹅砸穿“样本均值已收敛”的幻觉"
          goal="将帕累托尾部指数调至肥尾重灾区 α ≤ 1.20，并播放/快进抽样至 N ≥ 500 次，亲眼在 t ≥ 200 后期观测到单次抽样把帕累托样本均值一口气拉偏 ≥ 25%（而同期正态均值波动 < 2%）。"
          isSolved={challengeEval.isSolved}
          hint="当前初始 α=3.0 还是比较温和的薄尾，而且才抽了 100 次。试着把 α 拉到 ≤ 1.20（或点「预设：α=1.10 重灾区」），再点「跑满 600 次」看红线在后期突然旱地拔葱！"
          insightSummary="在薄尾世界（正态），样本量一过几百，单点极端值几乎再也撼动不了平均值；而在幂律肥尾世界（α ≤ 1.2），哪怕你辛苦积累了上百次平稳观测，下一秒的一只黑天鹅依然能瞬间改写全部历史均值——这就是为什么把正态 6σ 风控工具直接套到金融崩盘或幂律冲击上必定翻车！"
          checklist={challengeEval.checklist}
          progressLabel={challengeEval.progressLabel}
          onResetChallenge={handleResetChallenge}
        />
      </div>
    </section>
  );
}
