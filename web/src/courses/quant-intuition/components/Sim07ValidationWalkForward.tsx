import { useMemo, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { BarChartSvg } from '../../../shell/ui/SvgChart';
import { MetricCard } from '../../../shell/ui/MetricCard';
import { SliderControl } from '../../../shell/ui/SliderControl';
import { ChallengeCard } from '../../../shell/ui/ChallengeCard';
import { binomialCoeff } from '../math/statsCore';
import {
  computeCscvPbo,
  generateSyntheticStrategyMatrix,
  simulateValidationComparison,
  type SyntheticMatrixMode,
} from '../math/validation';
import { evaluateLesson07Challenge } from '../math/challenges';

interface RegimeOption {
  id: SyntheticMatrixMode;
  label: string;
  badge: string;
  desc: string;
}

const REGIME_OPTIONS: RegimeOption[] = [
  {
    id: 'pure_noise',
    label: '纯噪声参数池（零真实盈利规律）',
    badge: '零真实优势',
    desc: '所有候选参数本质都是抛硬币随机游走——观察反复偷看测试集如何“无中生有”造出高夏普幻觉。',
  },
  {
    id: 'dominant_alpha',
    label: '含真信号策略池（藏有真 Alpha）',
    badge: '含真冠军',
    desc: '候选池中藏着真正具备持续正向优势的核心策略，其余为弱信号/噪声陪跑参数。',
  },
  {
    id: 'all_good',
    label: '全员高手池（PBO 误报反例！）',
    badge: '[Doc02-PBO §5.2]',
    desc: '池中所有策略都是高夏普且实力相近的真高手：PBO 会报高警报，但样本外亏损概率几乎为 0%！',
  },
];

const EXACT_CSCV_16 = binomialCoeff(16, 8);

function formatSharpe(v: number): string {
  const sign = v > 0 ? '+' : '';
  return `${sign}${v.toFixed(2)}`;
}

export function Sim07ValidationWalkForward() {
  const [regime, setRegime] = useState<SyntheticMatrixMode>('pure_noise');
  const [peekK, setPeekK] = useState<number>(20);
  const [numStrategies, setNumStrategies] = useState<number>(24);
  const [subsetsS, setSubsetsS] = useState<number>(8);
  const [resampleCount, setResampleCount] = useState<number>(0);

  // 1) Timeline Split & Holdout Contamination vs Clean Holdout vs Walk-Forward
  const valComp = useMemo(() => {
    const trueEdge = regime === 'pure_noise' ? 0 : regime === 'dominant_alpha' ? 2.0 : 2.2;
    return simulateValidationComparison({
      peekAttempts: Math.max(2, peekK),
      trueEdgeSharpeAnn: trueEdge,
      poolMode: regime,
      isLength: 280,
      testLength: 200,
      liveLength: 240,
      wfTrainLength: 180,
      wfStepLength: 75,
      cscvSubsets: subsetsS,
      periodsPerYear: 252,
      seed: 2025 + resampleCount * 37,
    });
  }, [regime, peekK, subsetsS, resampleCount]);

  // When K = 1 (zero repeated peeking on Test), Holdout Test has zero contamination -> identical to singleCleanHoldout
  const contamDisplay = peekK === 1 ? valComp.singleCleanHoldout : valComp.contaminatedHoldout;

  // 2) Exact CSCV / PBO Audit across the chosen strategy pool regime (600 bars divisible by 6, 8, 10)
  const cscv = useMemo(() => {
    const baseSeed = regime === 'pure_noise' ? 102 : regime === 'dominant_alpha' ? 102 : 19;
    const matrix = generateSyntheticStrategyMatrix({
      numPeriods: 600,
      numStrategies,
      mode: regime,
      periodsPerYear: 252,
      annualVol: 0.16,
      alphaSharpeAnn: regime === 'dominant_alpha' ? 3.0 : 2.5,
      seed: baseSeed + resampleCount * 41,
    });
    return computeCscvPbo({
      returnsMatrix: matrix,
      numSubsets: subsetsS,
      periodsPerYear: 252,
      metric: 'sharpe',
      histogramBins: 14,
    });
  }, [regime, numStrategies, subsetsS, resampleCount]);

  // Bar chart comparing IS / Test / Live Sharpe across all 3 protocols
  const protocolBars = useMemo(
    () => [
      {
        label: '偷看·IS',
        subLabel: '方法1',
        value: contamDisplay.isSharpeAnn,
        color: 'var(--accent-primary)',
      },
      {
        label: '偷看·Test',
        subLabel: peekK === 1 ? '无偷看' : `偷看${peekK}次`,
        value: contamDisplay.testSharpeAnn,
        color: peekK > 1 ? 'var(--accent-danger)' : 'var(--accent-positive)',
      },
      {
        label: '偷看·Live',
        subLabel: '真未见过',
        value: contamDisplay.liveSharpeAnn,
        color: contamDisplay.liveSharpeAnn < 0.2 ? 'var(--accent-danger)' : 'var(--accent-positive)',
      },
      {
        label: '盲考·IS',
        subLabel: '方法2',
        value: valComp.singleCleanHoldout.isSharpeAnn,
        color: 'var(--accent-primary)',
      },
      {
        label: '盲考·Test',
        subLabel: '仅考1次',
        value: valComp.singleCleanHoldout.testSharpeAnn,
        color: 'var(--accent-positive)',
      },
      {
        label: '盲考·Live',
        subLabel: '真未见过',
        value: valComp.singleCleanHoldout.liveSharpeAnn,
        color: 'var(--chart-label)',
      },
      {
        label: 'WF·Train',
        subLabel: '方法3',
        value: valComp.walkForward.avgTrainSharpeAnn,
        color: 'var(--accent-primary)',
      },
      {
        label: 'WF·OOS',
        subLabel: '拼接样本外',
        value: valComp.walkForward.stitchedOosSharpeAnn,
        color: 'var(--accent-positive)',
      },
      {
        label: 'WF·Live',
        subLabel: '真未见过',
        value: valComp.walkForward.liveSharpeAnn,
        color: 'var(--ink-secondary)',
      },
    ],
    [contamDisplay, peekK, valComp],
  );

  // CSCV Logit histogram bar chart items (lambda < 0 crimson = overfit, lambda >= 0 emerald = robust)
  const logitBars = useMemo(
    () =>
      cscv.logitHistogram.map((bin) => ({
        label: bin.binCenter.toFixed(1),
        value: (bin.count / cscv.numCombinations) * 100,
        color: bin.binCenter < 0 ? 'var(--accent-danger)' : 'var(--accent-positive)',
      })),
    [cscv],
  );

  const activeRegime = REGIME_OPTIONS.find((r) => r.id === regime) ?? REGIME_OPTIONS[0];
  const { isEnd, testEnd, liveEnd } = valComp.boundaries;
  const wfWindows = valComp.walkForward.windows;

  // Timeline SVG geometry
  const tlWidth = 740;
  const tlHeight = 228;
  const tlLeft = 148;
  const tlRight = 20;
  const tlSpan = tlWidth - tlLeft - tlRight;
  const mapT = (bar: number) => tlLeft + (bar / liveEnd) * tlSpan;

  const peekIllusionGap = contamDisplay.testSharpeAnn - contamDisplay.liveSharpeAnn;

  const challenge = useMemo(
    () =>
      evaluateLesson07Challenge({
        regime,
        peekK,
        numStrategies,
        subsetsS,
        resampleCount,
      }),
    [regime, peekK, numStrategies, subsetsS, resampleCount],
  );

  const resetChallenge = () => {
    setRegime('pure_noise');
    setPeekK(20);
    setNumStrategies(24);
    setSubsetsS(8);
    setResampleCount(0);
  };

  return (
    <div className="sim-card" aria-label="科学考试、盲考污染与 CSCV/PBO 审计实验室">
      <div className="sim-header">
        <div className="sim-title-group">
          <span className="sim-eyebrow">LAB 07 · TIMELINE SPLIT &amp; CSCV / PBO AUDIT STUDIO</span>
          <h3 className="sim-title">科学考试对照台：偷看测试集污染 vs 滚动 Walk-Forward vs CSCV 照妖镜</h3>
        </div>
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={() => setResampleCount((c) => c + 1)}
        >
          <RefreshCw size={14} />
          <span>重新抽样模拟</span>
        </button>
      </div>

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
          在「纯噪声参数池」里把「偷看调参次数 K」从 1 拖到 30，看红色「偷看·Test」柱子怎么一路虚高、真正未见的实盘 Live 却原地趴窝；再点上方切到「含真信号」和「全员高手池」，看下方 CSCV 照妖镜红绿分布如何剧变！
        </div>

        {/* Strategy Pool Regime Selector */}
        <div>
          <div style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--ink-primary)', marginBottom: '0.45rem' }}>
            选择底层策略池体制（真实世界你看不见底牌，这里开上帝视角验毒）：
          </div>
          <div className="pill-group" role="tablist" aria-label="策略池体制选择">
            {REGIME_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                role="tab"
                aria-selected={regime === opt.id}
                className={`pill-btn ${regime === opt.id ? 'active' : ''}`}
                onClick={() => setRegime(opt.id)}
              >
                {opt.label}
              </button>
            ))}
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--ink-muted)', marginTop: '0.4rem' }}>
            <span className="badge badge-neutral" style={{ marginRight: '0.45rem' }}>
              {activeRegime.badge}
            </span>
            {activeRegime.desc}
          </div>
        </div>

        {/* Sliders */}
        <div className="sim-controls-grid">
          <SliderControl
            id="sim07-peek-k"
            label="测试集反复「偷看调参」次数 K"
            value={peekK}
            min={1}
            max={40}
            step={1}
            formatValue={(v) => (v === 1 ? '1 次（严格盲考）' : `${v} 次`)}
            helpText="从 1 拖到 30+：看「偷看·Test」夏普如何一路飙升，而「真未见过·Live」原形毕露。"
            onChange={setPeekK}
          />
          <SliderControl
            id="sim07-num-n"
            label="CSCV 候选参数数量 N"
            value={numStrategies}
            min={12}
            max={48}
            step={2}
            formatValue={(v) => `${v} 组配置`}
            helpText="对齐构建 600 × N 策略绩效矩阵，所有试过的参数都必须如实上交审计。"
            onChange={setNumStrategies}
          />
          <SliderControl
            id="sim07-subsets-s"
            label="CSCV 时间切片数 S"
            value={subsetsS}
            min={6}
            max={10}
            step={2}
            formatValue={(v) => `S=${v}（${binomialCoeff(v, v / 2)} 场考卷）`}
            helpText={`对称组合数 C(S, S/2)；论文标准 S=16 精确对应 C(16,8) = ${EXACT_CSCV_16.toLocaleString()} 场考卷。`}
            onChange={setSubsetsS}
          />
        </div>

        {/* Visual 1: SVG Timeline Architecture Diagram */}
        <div>
          <div style={{ fontSize: '0.84rem', fontWeight: 700, color: 'var(--ink-primary)', marginBottom: '0.45rem' }}>
            ① 三种考试协议的时间轴切分架构（共 {liveEnd} 个交易日：历史 {testEnd} 日 + 未来未见实盘 {liveEnd - testEnd} 日）
          </div>
          <div className="chart-frame">
            <svg
              className="chart-svg"
              viewBox={`0 0 ${tlWidth} ${tlHeight}`}
              role="img"
              aria-label="三种回测考试协议时间轴架构图"
              style={{ fontFamily: 'var(--font-sans)' }}
            >
              {/* Top timeline ticks */}
              {[0, isEnd, testEnd, liveEnd].map((tick) => {
                const x = mapT(tick);
                return (
                  <g key={tick}>
                    <line
                      x1={x}
                      y1={24}
                      x2={x}
                      y2={tlHeight - 16}
                      stroke={tick === testEnd ? 'var(--accent-warning)' : 'var(--chart-grid)'}
                      strokeWidth={tick === testEnd ? 1.5 : 1}
                      strokeDasharray={tick === testEnd ? '4 3' : undefined}
                    />
                    <text
                      x={x}
                      y={15}
                      textAnchor={tick === 0 ? 'start' : tick === liveEnd ? 'end' : 'middle'}
                      fontSize={10.5}
                      fill={tick === testEnd ? 'var(--accent-warning)' : 'var(--chart-label)'}
                      fontFamily="var(--font-mono)"
                      fontWeight={tick === testEnd ? 700 : 500}
                    >
                      {tick === testEnd ? `t=${tick} 上线实盘` : `t=${tick}`}
                    </text>
                  </g>
                );
              })}

              {/* Row 1: Contaminated Holdout */}
              <g>
                <text x={8} y={53} fontSize={11.5} fontWeight={700} fill="var(--accent-danger)">
                  1. 偷看污染 Holdout
                </text>
                <text x={8} y={67} fontSize={10} fill="var(--chart-label)">
                  {peekK === 1 ? '当前 K=1 暂未泄露' : `反复窥视 Test 调参 ${peekK} 次`}
                </text>
                <rect
                  x={mapT(0)}
                  y={38}
                  width={mapT(isEnd) - mapT(0) - 2}
                  height={28}
                  rx={5}
                  fill="var(--accent-primary-soft)"
                  stroke="var(--accent-primary)"
                  strokeWidth={1.2}
                />
                <text
                  x={(mapT(0) + mapT(isEnd)) / 2}
                  y={56}
                  textAnchor="middle"
                  fontSize={10.5}
                  fontWeight={600}
                  fill="var(--accent-primary)"
                >
                  训练集 IS (0–{isEnd})
                </text>
                <rect
                  x={mapT(isEnd) + 2}
                  y={38}
                  width={mapT(testEnd) - mapT(isEnd) - 4}
                  height={28}
                  rx={5}
                  fill={peekK > 1 ? 'var(--accent-danger-soft)' : 'var(--accent-positive-soft)'}
                  stroke={peekK > 1 ? 'var(--accent-danger)' : 'var(--accent-positive)'}
                  strokeWidth={1.4}
                  strokeDasharray={peekK > 1 ? '4 2' : undefined}
                />
                <text
                  x={(mapT(isEnd) + mapT(testEnd)) / 2}
                  y={56}
                  textAnchor="middle"
                  fontSize={10.5}
                  fontWeight={700}
                  fill={peekK > 1 ? 'var(--accent-danger)' : 'var(--accent-positive)'}
                >
                  {peekK > 1 ? `已污染 Test (偷看×${peekK})` : '测试集 Test (1次)'}
                </text>
                {/* Leakage feedback arc when K > 1 */}
                {peekK > 1 && (
                  <path
                    d={`M ${(mapT(isEnd) + mapT(testEnd)) / 2} 38 Q ${(mapT(0) + mapT(testEnd)) / 2} 22 ${(mapT(0) + mapT(isEnd)) / 2 + 25} 38`}
                    fill="none"
                    stroke="var(--accent-danger)"
                    strokeWidth={1.5}
                    strokeDasharray="3 2"
                  />
                )}
                <rect
                  x={mapT(testEnd) + 3}
                  y={38}
                  width={mapT(liveEnd) - mapT(testEnd) - 3}
                  height={28}
                  rx={5}
                  fill="var(--bg-subtle)"
                  stroke="var(--border-strong)"
                  strokeWidth={1.2}
                />
                <text
                  x={(mapT(testEnd) + mapT(liveEnd)) / 2}
                  y={56}
                  textAnchor="middle"
                  fontSize={10.5}
                  fontWeight={600}
                  fill="var(--ink-secondary)"
                >
                  未见实盘 Live ({testEnd}–{liveEnd})
                </text>
              </g>

              {/* Row 2: Single Clean Holdout */}
              <g>
                <text x={8} y={108} fontSize={11.5} fontWeight={700} fill="var(--accent-positive)">
                  2. 严格单次盲考
                </text>
                <text x={8} y={122} fontSize={10} fill="var(--chart-label)">
                  IS 锁参数，Test 仅考 1 次
                </text>
                <rect
                  x={mapT(0)}
                  y={93}
                  width={mapT(isEnd) - mapT(0) - 2}
                  height={28}
                  rx={5}
                  fill="var(--accent-primary-soft)"
                  stroke="var(--accent-primary)"
                  strokeWidth={1.2}
                />
                <text
                  x={(mapT(0) + mapT(isEnd)) / 2}
                  y={111}
                  textAnchor="middle"
                  fontSize={10.5}
                  fontWeight={600}
                  fill="var(--accent-primary)"
                >
                  IS 选出唯一冠军
                </text>
                {/* Seal line */}
                <line
                  x1={mapT(isEnd)}
                  y1={89}
                  x2={mapT(isEnd)}
                  y2={125}
                  stroke="var(--accent-positive)"
                  strokeWidth={2.4}
                />
                <rect
                  x={mapT(isEnd) + 2}
                  y={93}
                  width={mapT(testEnd) - mapT(isEnd) - 4}
                  height={28}
                  rx={5}
                  fill="var(--accent-positive-soft)"
                  stroke="var(--accent-positive)"
                  strokeWidth={1.3}
                />
                <text
                  x={(mapT(isEnd) + mapT(testEnd)) / 2}
                  y={111}
                  textAnchor="middle"
                  fontSize={10.5}
                  fontWeight={700}
                  fill="var(--accent-positive)"
                >
                  封印盲考 Test (1次)
                </text>
                <rect
                  x={mapT(testEnd) + 3}
                  y={93}
                  width={mapT(liveEnd) - mapT(testEnd) - 3}
                  height={28}
                  rx={5}
                  fill="var(--bg-subtle)"
                  stroke="var(--border-strong)"
                  strokeWidth={1.2}
                />
                <text
                  x={(mapT(testEnd) + mapT(liveEnd)) / 2}
                  y={111}
                  textAnchor="middle"
                  fontSize={10.5}
                  fontWeight={600}
                  fill="var(--ink-secondary)"
                >
                  未见实盘 Live
                </text>
              </g>

              {/* Row 3: Rolling Walk-Forward (exact folds from validation.ts) */}
              <g>
                <text x={8} y={162} fontSize={11.5} fontWeight={700} fill="var(--accent-primary)">
                  3. 滚动 Walk-Forward
                </text>
                <text x={8} y={176} fontSize={10} fill="var(--chart-label)">
                  {wfWindows.length} 轮严格因果滚动切分
                </text>
                {wfWindows.map((w, idx) => {
                  const y = 144 + idx * 16;
                  return (
                    <g key={w.fold}>
                      <rect
                        x={mapT(w.trainStart)}
                        y={y}
                        width={Math.max(4, mapT(w.trainEnd) - mapT(w.trainStart) - 1)}
                        height={12}
                        rx={3}
                        fill="var(--accent-primary-soft)"
                        stroke="var(--accent-primary)"
                        strokeWidth={1}
                      />
                      <rect
                        x={mapT(w.testStart) + 1}
                        y={y}
                        width={Math.max(4, mapT(w.testEnd) - mapT(w.testStart) - 2)}
                        height={12}
                        rx={3}
                        fill="var(--accent-positive-soft)"
                        stroke="var(--accent-positive)"
                        strokeWidth={1}
                      />
                    </g>
                  );
                })}
                <rect
                  x={mapT(testEnd) + 3}
                  y={144}
                  width={mapT(liveEnd) - mapT(testEnd) - 3}
                  height={Math.max(28, wfWindows.length * 16 - 4)}
                  rx={5}
                  fill="var(--bg-subtle)"
                  stroke="var(--border-strong)"
                  strokeWidth={1.2}
                />
                <text
                  x={(mapT(testEnd) + mapT(liveEnd)) / 2}
                  y={144 + Math.max(28, wfWindows.length * 16 - 4) / 2 + 4}
                  textAnchor="middle"
                  fontSize={10.5}
                  fontWeight={600}
                  fill="var(--ink-secondary)"
                >
                  最新窗口 → Live
                </text>
              </g>
            </svg>
            <div className="chart-legend">
              <span className="legend-item">
                <span className="legend-swatch" style={{ background: 'var(--accent-primary)', height: 8 }} />
                训练集 IS / WF Train
              </span>
              <span className="legend-item">
                <span className="legend-swatch" style={{ background: 'var(--accent-positive)', height: 8 }} />
                干净样本外 Test / WF OOS
              </span>
              <span className="legend-item">
                <span className="legend-swatch" style={{ background: 'var(--accent-danger)', height: 8 }} />
                反复偷看已被污染的测试集
              </span>
              <span className="legend-item">
                <span className="legend-swatch" style={{ background: 'var(--chart-label)', height: 8 }} />
                真正未见过的未来实盘 Live
              </span>
            </div>
          </div>
        </div>

        {/* Visual 2: 3-Protocol Bar Chart (IS vs Test vs Live Sharpe) */}
        <div>
          <div style={{ fontSize: '0.84rem', fontWeight: 700, color: 'var(--ink-primary)', marginBottom: '0.45rem' }}>
            ② 三种考试协议的年化夏普对比：IS（训练）vs Test（测试集）vs Live（未见实盘）· WF（滚动推进）
          </div>
          <div className="chart-frame">
            <BarChartSvg
              items={protocolBars}
              width={740}
              height={235}
              yFormat={(v) => formatSharpe(v)}
              ariaLabel="三种考试协议的 IS、Test、Live 年化夏普对比柱状图"
            />
          </div>
          <div className="sim-insight" style={{ marginTop: '0.7rem' }}>
            {regime === 'pure_noise' ? (
              peekK === 1 ? (
                <>
                  <strong>严格盲考状态（K = 1）：</strong>
                  因为没有反复偷看测试集，测试集（<code>{formatSharpe(contamDisplay.testSharpeAnn)}</code>）与实盘（
                  <code>{formatSharpe(contamDisplay.liveSharpeAnn)}</code>）都老实暴露了策略并无真实优势。现在试着把{' '}
                  <strong>偷看次数 K 拖到 25~40</strong>，看看会发生什么！
                </>
              ) : (
                <>
                  <strong>盲考污染现形！</strong>
                  在纯噪声池里偷看测试集调参 <strong>{peekK} 次</strong> 后，「偷看·Test」年化夏普被硬生生刷到{' '}
                  <strong style={{ color: 'var(--accent-danger)' }}>{formatSharpe(contamDisplay.testSharpeAnn)}</strong>
                  ，看起来“样本内外双双完美”；但一到真正未见过的实盘 Live 立即跌回{' '}
                  <strong>{formatSharpe(contamDisplay.liveSharpeAnn)}</strong>（虚高落差{' '}
                  <code>{formatSharpe(peekIllusionGap)}</code>）。相比之下，严格单次盲考（Test{' '}
                  <code>{formatSharpe(valComp.singleCleanHoldout.testSharpeAnn)}</code>）和滚动 WF（拼接 OOS{' '}
                  <code>{formatSharpe(valComp.walkForward.stitchedOosSharpeAnn)}</code>）在上线前就早早拉响了警报！
                </>
              )
            ) : regime === 'dominant_alpha' ? (
              <>
                <strong>真信号策略池对比：</strong>
                策略池里确实存在真 Alpha，因此单次盲考与滚动 WF 的样本外与实盘 Live（
                <code>{formatSharpe(valComp.singleCleanHoldout.liveSharpeAnn)}</code> /{' '}
                <code>{formatSharpe(valComp.walkForward.liveSharpeAnn)}</code>）能够保持正向收益；
                {contamDisplay.testSharpeAnn > valComp.singleCleanHoldout.testSharpeAnn + 0.05 ? (
                  <>
                    但即便真有信号，偷看测试集 <strong>{peekK} 次</strong> 仍把 Test 夏普人为拔高至{' '}
                    <code>{formatSharpe(contamDisplay.testSharpeAnn)}</code>（高于单次盲考的{' '}
                    <code>{formatSharpe(valComp.singleCleanHoldout.testSharpeAnn)}</code>），诱使实盘错误加大杠杆。
                  </>
                ) : (
                  <>
                    本轮由于强 Alpha 策略显著碾压其余陪跑策略，两种留出法恰好选中了同一王者（Test 均为{' '}
                    <code>{formatSharpe(contamDisplay.testSharpeAnn)}</code>）；点一下右上角「重新抽样模拟」或增大偷看次数 K，即可观察偷看测试集如何在弱势池里误选高噪声变体。
                  </>
                )}
              </>
            ) : (
              <>
                <strong>全员高手池提示：</strong>
                池子里每个策略本身都很赚钱，所以无论哪种协议，实盘 Live 都能录得高夏普（如{' '}
                <code>{formatSharpe(valComp.singleCleanHoldout.liveSharpeAnn)}</code>）。但请紧盯下方 CSCV 面板——看看为什么
                PBO 依然会亮红灯！
              </>
            )}
          </div>
        </div>

        {/* Visual 3: CSCV / PBO Audit Dashboard + Logit Histogram */}
        <div
          style={{
            borderTop: '1px solid var(--border-subtle)',
            paddingTop: '1.1rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.9rem',
          }}
        >
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'baseline', gap: '0.5rem' }}>
            <div style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--ink-primary)' }}>
              ③ CSCV 组合对称交叉验证审计台（S = {cscv.numSubsets} 切片 → {cscv.numCombinations} 场严格对称考卷 · N ={' '}
              {cscv.numStrategies} 策略）
            </div>
            <span className="badge badge-info mono">
              C({cscv.numSubsets}, {cscv.numSubsets / 2}) = {cscv.numCombinations} · 论文标准 C(16,8) = 12,870
            </span>
          </div>

          <div className="sim-metrics-grid">
            <MetricCard
              label="回测过拟合概率 (PBO)"
              value={`${(cscv.pbo * 100).toFixed(1)}%`}
              tone={cscv.pbo > 0.3 ? 'danger' : cscv.pbo > 0.05 ? 'warning' : 'positive'}
              hint="训练集冠军在样本外跌出前 50% (λ < 0) 的比例"
            />
            <MetricCard
              label="样本外亏钱概率"
              value={`${(cscv.probOosLoss * 100).toFixed(1)}%`}
              tone={cscv.probOosLoss > 0.3 ? 'danger' : cscv.probOosLoss > 0.1 ? 'warning' : 'positive'}
              hint="训练集冠军在样本外录得负收益的概率"
            />
            <MetricCard
              label="样本外退化斜率 (IS→OOS)"
              value={cscv.degradationRegression.beta.toFixed(2)}
              tone={
                cscv.degradationRegression.beta < -0.25
                  ? 'danger'
                  : cscv.degradationRegression.beta < 0
                    ? 'warning'
                    : 'positive'
              }
              hint="斜率为负 = 回测越惊艳、样本外越退化"
            />
            <MetricCard
              label="能否打赢闭眼抓阄 (SD2 检验)"
              value={cscv.stochasticDominance.holdsSd2 ? '通过 · 选优有效' : '未通过 · 不如瞎选'}
              tone={cscv.stochasticDominance.holdsSd2 ? 'positive' : 'danger'}
              hint={`二阶随机占优最小值 = ${cscv.stochasticDominance.minSd2.toFixed(3)}（需 ≥ 0）`}
            />
          </div>

          <div>
            <div style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--ink-secondary)', marginBottom: '0.4rem' }}>
              CSCV 排名对数打分分布 (Logit λ)：左侧深红柱 (λ &lt; 0，跌出前 50%) 总面积 = 过拟合概率 PBO
            </div>
            <div className="chart-frame">
              <BarChartSvg
                items={logitBars}
                width={740}
                height={210}
                yFormat={(v) => `${v.toFixed(0)}%`}
                ariaLabel="CSCV 对数几率分布柱状图"
              />
              <div className="chart-legend">
                <span className="legend-item">
                  <span className="legend-swatch" style={{ background: 'var(--accent-danger)', height: 8 }} />
                  λ_c &lt; 0（过拟合区：IS 第一名在 OOS 跌破中位数，总占比 {(cscv.pbo * 100).toFixed(1)}%）
                </span>
                <span className="legend-item">
                  <span className="legend-swatch" style={{ background: 'var(--accent-positive)', height: 8 }} />
                  λ_c ≥ 0（稳健区：IS 第一名在 OOS 仍居前 50%，总占比 {((1 - cscv.pbo) * 100).toFixed(1)}%）
                </span>
              </div>
            </div>
          </div>

          <div className="sim-insight">
            {regime === 'pure_noise' && (
              <>
                <strong>照妖镜诊断（纯噪声池）：</strong>
                红柱几乎占据半壁江山，<strong>PBO = {(cscv.pbo * 100).toFixed(1)}%</strong>、样本外亏损概率{' '}
                <strong>{(cscv.probOosLoss * 100).toFixed(1)}%</strong>，IS→OOS 衰减斜率为{' '}
                <code>{cscv.degradationRegression.beta.toFixed(2)}</code>（
                {cscv.degradationRegression.beta < 0 ? '负斜率印证样本内越亮眼、样本外越退化' : '趋近零说明样本内排位毫无预测力'}
                ）。这证明样本内冠军只是“撞大运”，用 IS 选优在风险厌恶意义下甚至<strong>打不过随机抽签</strong>。
              </>
            )}
            {regime === 'dominant_alpha' && (
              <>
                <strong>照妖镜诊断（含真信号池）：</strong>
                分布重心大幅右移至绿柱区（λ &gt; 0），<strong>PBO 降至 {(cscv.pbo * 100).toFixed(1)}%</strong>，样本外亏损概率仅{' '}
                <strong>{(cscv.probOosLoss * 100).toFixed(1)}%</strong>，且{' '}
                <strong>{cscv.stochasticDominance.holdsSd2 ? '通过二阶随机占优' : '接近随机占优边界'}</strong>
                ——说明 IS 选优确实稳定锁定了真 Alpha，而非噪音偶合。
              </>
            )}
            {regime === 'all_good' && (
              <>
                <strong>反洗脑警示——「全员高手池」高 PBO 误报反例（[Doc02-PBO §5.2]）：</strong>
                注意看两个数字的巨大反差：<strong>PBO 高达 {(cscv.pbo * 100).toFixed(1)}%</strong>，但
                <strong style={{ color: 'var(--accent-positive)' }}>
                  样本外亏损概率仅 {(cscv.probOosLoss * 100).toFixed(1)}%
                </strong>
                （IS 冠军 OOS 均值夏普仍高达 <code>{formatSharpe(cscv.meanWinnerOosPerf)}</code>）！原因很简单：因为池中 {numStrategies}{' '}
                个策略全是实力相近的真高手，谁拿 IS 第一全看微小运气波动，到 OOS 掉出前 50% 并不代表它会亏钱——它只是说明
                “在这群高手里硬挑第 1 名没有信息优势，不如等权分散”，<strong>绝不能单看 PBO 误杀整个赚钱策略池</strong>！
              </>
            )}
          </div>
        </div>

        <ChallengeCard
          courseSlug="quant-intuition"
          lessonId={challenge.lessonId}
          challengeId={challenge.challengeId}
          title="闯关任务：告别偷看调参，用 Walk-Forward + CSCV 验出真 Alpha"
          goal="把「测试集偷看调参次数 K」压回 ≤ 3（建议 K=1 严格盲考），并切换到「含真信号策略池」，使 Walk-Forward 拼接 OOS 与实盘 Live 夏普均 ≥ 1.00，且 CSCV 过拟合概率 PBO ≤ 25%、样本外亏钱率 ≤ 20%。"
          isSolved={challenge.isSolved}
          checklist={challenge.checklist}
          progressLabel={challenge.progressLabel}
          hint={
            regime === 'pure_noise'
              ? '当前处于「纯噪声参数池」，无论怎么验证都没有真 Alpha！先试着把 K 从 20 拉到 1 看清纯噪声真相，再切换上方策略池体制到「含真信号策略池」。'
              : regime === 'all_good'
                ? '「全员高手池」里所有策略都很强，导致高 PBO 误报（谁拿第一靠运气）。切到「含真信号策略池」并把 K 降回 ≤ 3 即可通过审计！'
                : '已经进入含真信号池！把「测试集反复偷看调参次数 K」往左拖回 1 次（严格盲考），消除盲考污染即可通关。'
          }
          insightSummary="恭喜通关！只有将「K=1 严格盲考 / 因果滚动 Walk-Forward」与「CSCV 全员交卷审计」结合，才能既杜绝测试集偷看污染，又避免在全员高手池误杀或被纯噪声蒙蔽。"
          onResetChallenge={resetChallenge}
        />
      </div>
    </div>
  );
}
