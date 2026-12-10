import { useMemo, useState } from 'react';
import { RotateCcw, Scale } from 'lucide-react';
import {
  createL03DefaultChallengeInput,
  evaluateL03Challenge,
  INVESTING_CHALLENGES,
  type L03ChallengeInput,
} from '../math/challenges';
import { ChallengeCard } from '../../../shell/ui/ChallengeCard';
import { MetricCard } from '../../../shell/ui/MetricCard';
import { SliderControl } from '../../../shell/ui/SliderControl';
import { BarChartSvg, LineChartSvg } from '../../../shell/ui/SvgChart';

const CHALLENGE_META = INVESTING_CHALLENGES[2];

export function Sim03ActiveVsIndex() {
  const [input, setInput] = useState<L03ChallengeInput>(() => createL03DefaultChallengeInput());
  const [passiveSharePct, setPassiveSharePct] = useState(23);

  const evaluation = useMemo(() => evaluateL03Challenge(input), [input]);
  const sim = evaluation.sim;

  const handleReset = () => {
    setPassiveSharePct(23);
    setInput(createL03DefaultChallengeInput());
  };

  const applyPreset = (kind: 'dilemma' | 'broad-index' | 'concentrated-star') => {
    if (kind === 'dilemma') {
      setInput(createL03DefaultChallengeInput());
    } else if (kind === 'broad-index') {
      setInput({
        chosenFeeRate: 0.0006,
        chosenConcentration: 5,
        horizonYears: 20,
        marketGrossReturn: 0.09,
      });
    } else {
      setInput({
        chosenFeeRate: 0.015,
        chosenConcentration: 90,
        horizonYears: 30,
        marketGrossReturn: 0.09,
      });
    }
  };

  const horizonProbSeries = useMemo(
    () => [
      {
        id: 'active-prob',
        label: '主动基金整体跑输指数概率（费用拖累）',
        color: 'var(--accent-primary)',
        values: sim.horizonCurve.map((p) => p.activeUnderperformProbPct),
        strokeWidth: 2.4,
      },
      {
        id: 'concentrated-prob',
        label: '集中选股组合跑输概率（费用 + 漏掉大牛股偏态）',
        color: 'var(--accent-danger)',
        values: sim.horizonCurve.map((p) => p.concentratedStockUnderperformProbPct),
        strokeWidth: 2.4,
      },
    ],
    [sim.horizonCurve],
  );

  const skewBars = useMemo(
    () =>
      sim.skewDistribution.map((b, idx) => ({
        label: b.label,
        value: b.annualizedReturnPct,
        color:
          idx === 0
            ? 'var(--accent-danger)'
            : idx === 1
            ? 'var(--ink-muted)'
            : idx === 2
            ? 'var(--accent-primary)'
            : 'var(--accent-positive)',
        subLabel: `占个股 ${b.shareOfStocksPct}%`,
      })),
    [sim.skewDistribution],
  );

  const activeSharePct = 100 - passiveSharePct;
  const feeBps = Math.round(input.chosenFeeRate * 10_000);

  return (
    <section className="sim-card" aria-label="夏普主动管理算术与右偏分布模拟器">
      <div className="sim-header">
        <div className="sim-title-group">
          <span className="sim-eyebrow">INTERACTIVE LAB 03 · SHARPE ARITHMETIC &amp; SKEW</span>
          <h3 className="sim-title">主动 vs 指数算术实验室：为什么拉长时间越难打败市场</h3>
        </div>
        <div className="pill-group" role="group" aria-label="策略预设">
          <button type="button" className="pill-btn" onClick={() => applyPreset('dilemma')}>
            默认高费集中困境
          </button>
          <button type="button" className="pill-btn" onClick={() => applyPreset('broad-index')}>
            6 bps 宽基指数
          </button>
          <button type="button" className="pill-btn" onClick={() => applyPreset('concentrated-star')}>
            重仓选股 30 年压测
          </button>
          <button type="button" className="btn btn-ghost btn-sm" onClick={handleReset}>
            <RotateCcw size={13} />
            <span>重置</span>
          </button>
        </div>
      </div>

      <div className="sim-body">
        <div
          style={{
            padding: '0.65rem 0.9rem',
            borderRadius: 'var(--radius-md)',
            background: 'var(--accent-primary-soft)',
            border: '1px solid var(--accent-primary-border)',
            fontSize: '0.84rem',
            color: 'var(--ink-secondary)',
            lineHeight: 1.55,
          }}
        >
          <strong style={{ color: 'var(--accent-primary)' }}>推荐先这样玩：</strong>
          先看下方「夏普（1991）零和恒等式实时验算」卡片——无论被动份额滑到 10% 还是 70%，扣费前全体主动资金平均回报永远精确等于市场；
          再把「所选策略年度总费用率（费率+交易滑点）」从 <code>115 bps</code> 压到 <code>10 bps</code> 以下，把「持仓集中度」滑到 <code>15</code> 以内，看看跑输概率如何直线跳水！
        </div>

        {/* Sharpe 1991 Arithmetic Identity Panel */}
        <div className="compare-card" style={{ background: 'var(--bg-subtle)' }}>
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '0.5rem',
              marginBottom: '0.65rem',
            }}
          >
            <strong style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.92rem' }}>
              <Scale size={16} />
              <span>夏普（1991）零和恒等式实时验算（与市场有效假说无关）</span>
            </strong>
            <span className="badge badge-verified">算术恒等式 · 必然成立</span>
          </div>

          <div className="sim-controls-grid" style={{ alignItems: 'center' }}>
            <SliderControl
              id="l03-passive-share"
              label="市场中被动指数资金份额"
              value={passiveSharePct}
              min={5}
              max={80}
              step={1}
              formatValue={(v) => `被动 ${v}% vs 主动 ${100 - v}%`}
              helpText="截至 2025 年底美股指数基金占比约 23%；拖动滑块验证无论份额多少，税费前主动平均仍等于市场"
              onChange={setPassiveSharePct}
            />
            <div className="mono" style={{ fontSize: '0.82rem', lineHeight: 1.75, color: 'var(--ink-secondary)' }}>
              <div>
                <strong>扣费前：</strong>
                {passiveSharePct}% × {(sim.grossPassiveReturn * 100).toFixed(2)}% + {activeSharePct}% ×{' '}
                <strong>{(sim.grossAggregateActiveReturn * 100).toFixed(2)}%</strong> ≡ 市场总回报{' '}
                {(input.marketGrossReturn * 100).toFixed(2)}%
              </div>
              <div>
                <strong>扣费后：</strong>
                指数净回报 <code>{(sim.netPassiveReturn * 100).toFixed(2)}%</code> vs 你的策略净回报{' '}
                <code>{(evaluation.chosenNetReturn * 100).toFixed(2)}%</code>（每年成本差{' '}
                <code>{((input.chosenFeeRate - 0.0006) * 10_000).toFixed(0)} bps</code>）
              </div>
            </div>
          </div>
        </div>

        {/* Strategy Sliders */}
        <div className="sim-controls-grid">
          <SliderControl
            id="l03-fee"
            label="所选策略年度总费用率（费率+交易滑点）"
            value={Math.round(input.chosenFeeRate * 10_000)}
            min={4}
            max={250}
            step={2}
            formatValue={(v) => `${v} bps (${(v / 100).toFixed(2)}%)`}
            helpText="100 bps = 1%；美股指数基金加权中位费率仅 6 bps，主动股票基金约 65 bps"
            onChange={(v) => setInput((prev) => ({ ...prev, chosenFeeRate: v / 10_000 }))}
          />
          <SliderControl
            id="l03-conc"
            label="持仓集中度（1=全市场宽基，100=重仓少数个股）"
            value={input.chosenConcentration}
            min={1}
            max={100}
            step={1}
            formatValue={(v) => `${v} / 100`}
            helpText="越集中越容易漏掉那极少数撑起指数全部涨幅的超级牛股"
            onChange={(v) => setInput((prev) => ({ ...prev, chosenConcentration: v }))}
          />
          <SliderControl
            id="l03-horizon"
            label="持有与评估期限"
            value={input.horizonYears}
            min={1}
            max={30}
            step={1}
            formatValue={(v) => `${v} 年`}
            helpText="期限越长，每年固定成本差通过复利累积越明显"
            onChange={(v) => setInput((prev) => ({ ...prev, horizonYears: v }))}
          />
          <SliderControl
            id="l03-mkt"
            label="市场总名义年化回报假设"
            value={Math.round(input.marketGrossReturn * 1000) / 10}
            min={4.0}
            max={13.0}
            step={0.5}
            formatValue={(v) => `${v.toFixed(1)}%`}
            onChange={(v) => setInput((prev) => ({ ...prev, marketGrossReturn: v / 100 }))}
          />
        </div>

        {/* Metrics */}
        <div className="sim-metrics-grid">
          <MetricCard
            label="年化总费率"
            value={`${feeBps} bps`}
            hint={`对比宽基指数基准 6 bps`}
            tone={feeBps <= 15 ? 'positive' : 'danger'}
          />
          <MetricCard
            label={`${input.horizonYears} 年跑输指数概率`}
            value={`${evaluation.underperformMarketProbPct.toFixed(1)}%`}
            hint="含费用差 + 偏态漏赢家拖累"
            tone={evaluation.underperformMarketProbPct <= 58 ? 'positive' : 'danger'}
          />
          <MetricCard
            label="$100k 复利终值留存率"
            value={`${evaluation.relativeCapturePct.toFixed(1)}%`}
            hint={`$${Math.round(evaluation.chosenExpectedWealth100k).toLocaleString('en-US')} vs 指数 $${Math.round(evaluation.indexBenchmarkWealth100k).toLocaleString('en-US')}`}
            tone={evaluation.relativeCapturePct >= 97.5 ? 'positive' : 'warning'}
          />
          <MetricCard
            label="赢家也难熬的跑输年数 (MaxCU)"
            value={`约 ${sim.expectedMaxCuYears} 年`}
            hint={`即使长期胜出，途中也常连输多日历年`}
            tone="neutral"
          />
        </div>

        {/* Charts */}
        <div className="compare-grid">
          <div className="compare-card">
            <strong style={{ fontSize: '0.9rem', display: 'block', marginBottom: '0.45rem' }}>
              持有 1 年 → 30 年：跑输全市场指数的统计概率攀升曲线
            </strong>
            <div className="chart-frame">
              <LineChartSvg
                series={horizonProbSeries}
                xLabels={(idx) => `${sim.horizonCurve[idx]?.years ?? ''}年`}
                yFormat={(v) => `${v.toFixed(0)}%`}
                yMin={40}
                yMax={100}
                horizontalGuides={[
                  { y: 50, label: '50% 抛硬币线', color: 'var(--chart-axis)' },
                  { y: 85, label: '85% 长期大概率跑输区', color: 'var(--accent-danger)' },
                ]}
                ariaLabel="不同持有期限下主动策略跑输指数概率曲线"
              />
              <div className="chart-legend">
                {horizonProbSeries.map((s) => (
                  <span key={s.id} className="legend-item">
                    <span className="legend-swatch" style={{ background: s.color }} />
                    <span>{s.label}</span>
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="compare-card">
            <strong style={{ fontSize: '0.9rem', display: 'block', marginBottom: '0.45rem' }}>
              为什么选个股极难？Russell 3000 个股收益极度右偏分布
            </strong>
            <div className="chart-frame">
              <BarChartSvg
                items={skewBars}
                yFormat={(v) => `${v >= 0 ? '+' : ''}${v.toFixed(1)}%`}
                ariaLabel="个股收益右偏分布柱状图"
              />
              <p style={{ fontSize: '0.78rem', color: 'var(--ink-muted)', margin: '0.45rem 0 0' }}>
                2014–2023 年 Russell 3000 指数年化 <strong>+11.5%</strong>，但成分股中位数仅 <strong>+3.2%</strong>，仅 <strong>17%</strong> 单只股票跑赢指数。
              </p>
            </div>
          </div>
        </div>

        <ChallengeCard
          courseSlug="investing-and-allocation"
          lessonId={CHALLENGE_META.lessonId}
          challengeId={CHALLENGE_META.challengeId}
          title={CHALLENGE_META.title}
          goal={CHALLENGE_META.goal}
          isSolved={evaluation.isSolved}
          hint={CHALLENGE_META.hint}
          insightSummary={CHALLENGE_META.insightSummary}
          checklist={evaluation.checklist}
          progressLabel={evaluation.progressLabel}
          onResetChallenge={handleReset}
        />
      </div>
    </section>
  );
}
