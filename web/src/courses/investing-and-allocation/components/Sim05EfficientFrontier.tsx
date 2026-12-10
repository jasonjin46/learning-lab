import { useMemo, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import {
  createL05DefaultChallengeInput,
  evaluateL05Challenge,
  INVESTING_CHALLENGES,
  type L05ChallengeInput,
} from '../math/challenges';
import type { TwoAssetFrontierResult, ThreeAssetPortfolioResult } from '../math/efficientFrontier';
import { ChallengeCard } from '../../../shell/ui/ChallengeCard';
import { MetricCard } from '../../../shell/ui/MetricCard';
import { SliderControl } from '../../../shell/ui/SliderControl';

const CHALLENGE_META = INVESTING_CHALLENGES[4];

const ASSET_POINTS = [
  { name: '全球股票 (100%)', sigma: 0.18, mu: 0.085, color: 'var(--accent-danger)' },
  { name: '中长期国债 (100%)', sigma: 0.065, mu: 0.048, color: 'var(--accent-positive)' },
  { name: '黄金 (100%)', sigma: 0.15, mu: 0.052, color: 'var(--accent-warning)' },
];

const PRESETS: Array<{ id: string; label: string; apply: () => L05ChallengeInput }> = [
  {
    id: 'dilemma',
    label: '默认高波困境 (100%股票)',
    apply: () => createL05DefaultChallengeInput(),
  },
  {
    id: 'neg-corr',
    label: '经典负相关股债 (ρ=-0.20)',
    apply: () => ({
      weightEquitiesPct: 45,
      weightBondsPct: 45,
      weightGoldPct: 10,
      equityBondRho: -0.2,
    }),
  },
  {
    id: 'shock-2022',
    label: '2022 相关飙升压测 (ρ=+0.55)',
    apply: () => ({
      weightEquitiesPct: 50,
      weightBondsPct: 40,
      weightGoldPct: 10,
      equityBondRho: 0.55,
    }),
  },
  {
    id: 'tangency-mix',
    label: '三资产均衡防弹仓',
    apply: () => ({
      weightEquitiesPct: 40,
      weightBondsPct: 45,
      weightGoldPct: 15,
      equityBondRho: -0.15,
    }),
  },
];

function EfficientFrontierSvg({
  frontier,
  portfolio,
  rho,
  rf = 0.025,
}: {
  frontier: TwoAssetFrontierResult;
  portfolio: ThreeAssetPortfolioResult;
  rho: number;
  rf?: number;
}) {
  const width = 640;
  const height = 330;
  const pad = { top: 26, right: 28, bottom: 42, left: 56 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const minX = 0;
  const maxX = 0.21;
  const minY = 0.02;
  const maxY = 0.095;

  const mapX = (sigma: number) =>
    pad.left + ((Math.max(minX, Math.min(maxX, sigma)) - minX) / (maxX - minX)) * plotW;
  const mapY = (mu: number) =>
    pad.top + (1 - (Math.max(minY, Math.min(maxY, mu)) - minY) / (maxY - minY)) * plotH;

  const efficientPts = frontier.points.filter((p) => p.isEfficient);
  const inefficientPts = frontier.points.filter((p) => !p.isEfficient);

  const toPath = (pts: typeof frontier.points) =>
    pts
      .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${mapX(p.volatility).toFixed(1)} ${mapY(p.expectedReturn).toFixed(1)}`)
      .join(' ');

  // CML ray from (0, rf) through tangencyPortfolio extended to sigma = 0.20
  const tan = frontier.tangencyPoint;
  const cmlSlope = tan.volatility > 1e-5 ? (tan.expectedReturn - rf) / tan.volatility : 0;
  const cmlEndSigma = 0.2;
  const cmlEndMu = Math.min(maxY, rf + cmlSlope * cmlEndSigma);
  const cmlActualEndSigma = cmlSlope > 1e-5 ? (cmlEndMu - rf) / cmlSlope : cmlEndSigma;

  const xTicks = [0, 0.05, 0.1, 0.15, 0.2];
  const yTicks = [0.025, 0.04, 0.055, 0.07, 0.085];

  return (
    <svg
      className="chart-svg"
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label="马科维茨有效前沿与资本市场线互动坐标图"
      style={{ fontFamily: 'var(--font-mono)' }}
    >
      {/* Grid */}
      {xTicks.map((t) => {
        const x = mapX(t);
        return (
          <g key={`x-${t}`}>
            <line x1={x} y1={pad.top} x2={x} y2={pad.top + plotH} stroke="var(--chart-grid)" strokeWidth={1} />
            <text x={x} y={height - 16} textAnchor="middle" fontSize={10.5} fill="var(--chart-label)">
              {(t * 100).toFixed(0)}%
            </text>
          </g>
        );
      })}
      {yTicks.map((t) => {
        const y = mapY(t);
        return (
          <g key={`y-${t}`}>
            <line x1={pad.left} y1={y} x2={width - pad.right} y2={y} stroke="var(--chart-grid)" strokeWidth={1} />
            <text x={pad.left - 8} y={y + 4} textAnchor="end" fontSize={10.5} fill="var(--chart-label)">
              {(t * 100).toFixed(1)}%
            </text>
          </g>
        );
      })}

      {/* Axis labels */}
      <text x={pad.left + plotW / 2} y={height - 2} textAnchor="middle" fontSize={10.5} fill="var(--ink-secondary)" fontFamily="var(--font-sans)">
        组合年化波动率 σ（风险）
      </text>
      <text x={14} y={pad.top + 8} textAnchor="start" fontSize={10.5} fill="var(--ink-secondary)" fontFamily="var(--font-sans)">
        预期回报 μ
      </text>

      {/* Capital Market Line */}
      <line
        x1={mapX(0)}
        y1={mapY(rf)}
        x2={mapX(cmlActualEndSigma)}
        y2={mapY(cmlEndMu)}
        stroke="var(--accent-purple)"
        strokeWidth={1.6}
        strokeDasharray="6 4"
      />
      <text
        x={mapX(cmlActualEndSigma) - 4}
        y={Math.max(pad.top + 14, mapY(cmlEndMu) - 6)}
        textAnchor="end"
        fontSize={10}
        fontWeight={600}
        fill="var(--accent-purple)"
        fontFamily="var(--font-sans)"
      >
        资本市场线 (CML)
      </text>

      {/* Lower inefficient half of Markowitz bullet */}
      {inefficientPts.length >= 2 && (
        <path
          d={toPath(inefficientPts)}
          fill="none"
          stroke="var(--ink-muted)"
          strokeWidth={2}
          strokeDasharray="3 4"
        />
      )}

      {/* Upper efficient frontier */}
      {efficientPts.length >= 2 && (
        <path
          d={toPath(efficientPts)}
          fill="none"
          stroke="var(--accent-primary)"
          strokeWidth={3}
        />
      )}

      {/* Risk-free asset */}
      <circle cx={mapX(0)} cy={mapY(rf)} r={4.5} fill="var(--accent-purple)" />
      <text x={mapX(0) + 6} y={mapY(rf) + 13} fontSize={9.5} fill="var(--accent-purple)" fontFamily="var(--font-sans)">
        无风险利率 {(rf * 100).toFixed(1)}%
      </text>

      {/* Standalone assets */}
      {ASSET_POINTS.map((a) => (
        <g key={a.name}>
          <circle
            cx={mapX(a.sigma)}
            cy={mapY(a.mu)}
            r={5}
            fill={a.color}
            stroke="var(--bg-surface)"
            strokeWidth={1.5}
          />
          <text
            x={a.sigma > 0.16 ? mapX(a.sigma) - 8 : mapX(a.sigma) + 8}
            y={mapY(a.mu) + 4}
            textAnchor={a.sigma > 0.16 ? 'end' : 'start'}
            fontSize={10}
            fontWeight={600}
            fill="var(--ink-secondary)"
            fontFamily="var(--font-sans)"
          >
            {a.name}
          </text>
        </g>
      ))}

      {/* 2-Asset GMV Point */}
      <circle
        cx={mapX(frontier.gmvPoint.volatility)}
        cy={mapY(frontier.gmvPoint.expectedReturn)}
        r={5.5}
        fill="var(--accent-positive)"
        stroke="var(--bg-surface)"
        strokeWidth={1.8}
      />
      <text
        x={mapX(frontier.gmvPoint.volatility) - 8}
        y={mapY(frontier.gmvPoint.expectedReturn) + 3}
        textAnchor="end"
        fontSize={10}
        fontWeight={700}
        fill="var(--accent-positive)"
        fontFamily="var(--font-sans)"
      >
        最小方差 GMV
      </text>

      {/* 2-Asset Tangency Point */}
      <circle
        cx={mapX(tan.volatility)}
        cy={mapY(tan.expectedReturn)}
        r={5.5}
        fill="var(--accent-purple)"
        stroke="var(--bg-surface)"
        strokeWidth={1.8}
      />
      <text
        x={mapX(tan.volatility) + 8}
        y={mapY(tan.expectedReturn) - 7}
        textAnchor="start"
        fontSize={10}
        fontWeight={700}
        fill="var(--accent-purple)"
        fontFamily="var(--font-sans)"
      >
        最大夏普切点 M
      </text>

      {/* User's Current 3-Asset Portfolio */}
      {(() => {
        const px = mapX(portfolio.volatility);
        const py = mapY(portfolio.expectedReturn);
        const anchorEnd = portfolio.volatility > 0.13;
        const labelX = anchorEnd ? px - 10 : px + 10;
        const labelY = Math.min(height - pad.bottom - 22, py + 20);
        const pillW = 92;
        const pillX = anchorEnd ? labelX - pillW + 4 : labelX - 4;
        return (
          <g>
            <circle
              cx={px}
              cy={py}
              r={7.5}
              fill="var(--accent-primary)"
              stroke="#ffffff"
              strokeWidth={2.2}
            />
            <rect
              x={pillX}
              y={labelY - 12}
              width={pillW}
              height={16}
              rx={4}
              fill="var(--chart-surface)"
              fillOpacity={0.92}
            />
            <text
              x={labelX}
              y={labelY}
              textAnchor={anchorEnd ? 'end' : 'start'}
              fontSize={11}
              fontWeight={700}
              fill="var(--accent-primary)"
              fontFamily="var(--font-sans)"
            >
              ★ 你的当前组合
            </text>
          </g>
        );
      })()}

      {/* Correlation badge inside plot */}
      <text
        x={width - pad.right - 6}
        y={height - pad.bottom - 10}
        textAnchor="end"
        fontSize={10}
        fill="var(--ink-muted)"
        fontFamily="var(--font-sans)"
      >
        当前股债相关性 ρ = {rho >= 0 ? '+' : ''}{rho.toFixed(2)}
      </text>
    </svg>
  );
}

export function Sim05EfficientFrontier() {
  const [input, setInput] = useState<L05ChallengeInput>(() => createL05DefaultChallengeInput());

  const evaluation = useMemo(() => evaluateL05Challenge(input), [input]);
  const { portfolio, frontier2Asset } = evaluation;

  const handleReset = () => {
    setInput(createL05DefaultChallengeInput());
  };

  return (
    <section className="sim-card" aria-label="马科维茨有效前沿与相关系数模拟器">
      <div className="sim-header">
        <div className="sim-title-group">
          <span className="sim-eyebrow">INTERACTIVE LAB 05 · MARKOWITZ EFFICIENT FRONTIER</span>
          <h3 className="sim-title">有效前沿弯曲实验：相关系数 ρ 如何创造“免费午餐”</h3>
        </div>
        <div className="pill-group" role="group" aria-label="有效前沿预设">
          {PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              className="pill-btn"
              onClick={() => setInput(p.apply())}
            >
              {p.label}
            </button>
          ))}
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
          把「股债相关系数 ρ（核心魔法开关）」从 <code>+0.60</code> 向左拖到 <code>-0.25 至 -0.05</code>，盯紧蓝色弧线如何戏剧性地向左上方凸出弯曲！
          再把「全球股票权重」降到 45%、「中长期国债权重」调到 40%、「黄金权重」调到 15%，看看你的五角星组合怎样砍掉近一半波动并跃上有效前沿！
        </div>

        {/* Sliders */}
        <div className="sim-controls-grid">
          <SliderControl
            id="l05-rho"
            label="股债相关系数 ρ（核心魔法开关）"
            value={Math.round(input.equityBondRho * 100) / 100}
            min={-0.6}
            max={0.8}
            step={0.05}
            formatValue={(v) => `${v >= 0 ? '+' : ''}${v.toFixed(2)}`}
            helpText="ρ < 0 时股票跌国债常涨（负相关对冲）；2022 加息期 ρ 飙升至正值"
            onChange={(v) => setInput((prev) => ({ ...prev, equityBondRho: v }))}
          />
          <SliderControl
            id="l05-eq"
            label="全球股票权重"
            value={input.weightEquitiesPct}
            min={0}
            max={100}
            step={5}
            formatValue={(v) => `${v}%（实占 ${(portfolio.weights[0] * 100).toFixed(0)}%）`}
            helpText="预期回报 8.5% / 年化波动 18.0%"
            onChange={(v) => setInput((prev) => ({ ...prev, weightEquitiesPct: v }))}
          />
          <SliderControl
            id="l05-bd"
            label="中长期国债权重"
            value={input.weightBondsPct}
            min={0}
            max={100}
            step={5}
            formatValue={(v) => `${v}%（实占 ${(portfolio.weights[1] * 100).toFixed(0)}%）`}
            helpText="预期回报 4.8% / 年化波动 6.5%"
            onChange={(v) => setInput((prev) => ({ ...prev, weightBondsPct: v }))}
          />
          <SliderControl
            id="l05-gd"
            label="黄金权重"
            value={input.weightGoldPct}
            min={0}
            max={60}
            step={5}
            formatValue={(v) => `${v}%（实占 ${(portfolio.weights[2] * 100).toFixed(0)}%）`}
            helpText="预期回报 5.2% / 年化波动 15.0%（与股债弱相关）"
            onChange={(v) => setInput((prev) => ({ ...prev, weightGoldPct: v }))}
          />
        </div>

        {/* Metrics */}
        <div className="sim-metrics-grid">
          <MetricCard
            label="当前组合预期回报"
            value={`${(portfolio.expectedReturn * 100).toFixed(2)}%`}
            hint="三资产权重线性加权"
          />
          <MetricCard
            label="当前组合年化波动率"
            value={`${(portfolio.volatility * 100).toFixed(2)}%`}
            hint="目标 ≤ 10.5%（受协方差交叉项大幅压低）"
            tone={portfolio.volatility <= 0.105 ? 'positive' : 'danger'}
          />
          <MetricCard
            label="当前组合夏普比率"
            value={portfolio.sharpeRatio.toFixed(2)}
            hint={`三资产切点最优夏普 ${portfolio.tangencySharpe.toFixed(2)}`}
            tone={portfolio.sharpeRatio >= 0.45 ? 'positive' : 'warning'}
          />
          <MetricCard
            label="50/50 股债分散减波红利"
            value={`-${(frontier2Asset.fiftyFiftyVolReduction * 100).toFixed(2)} pp`}
            hint={`相对单资产平均波动的直接“免费降噪”`}
            tone={frontier2Asset.fiftyFiftyVolReduction >= 0.02 ? 'positive' : 'neutral'}
          />
        </div>

        {/* Interactive Efficient Frontier Chart */}
        <div className="chart-frame">
          <EfficientFrontierSvg
            frontier={frontier2Asset}
            portfolio={portfolio}
            rho={input.equityBondRho}
          />
          <div className="chart-legend">
            <span className="legend-item">
              <span className="legend-swatch" style={{ background: 'var(--accent-primary)' }} />
              <span>马科维茨有效前沿（上半支有效组合）</span>
            </span>
            <span className="legend-item">
              <span className="legend-swatch" style={{ background: 'var(--ink-muted)' }} />
              <span>无效下半支（同风险回报更低，不应持有）</span>
            </span>
            <span className="legend-item">
              <span className="legend-swatch" style={{ background: 'var(--accent-purple)' }} />
              <span>资本市场线 CML（无风险 + 最大夏普切点 M）</span>
            </span>
          </div>
        </div>

        {/* Optimal Reference Portfolios */}
        <div className="compare-grid">
          <div className="compare-card">
            <strong style={{ fontSize: '0.88rem', color: 'var(--accent-positive)' }}>
              三资产全局最小方差组合 (GMV)
            </strong>
            <p style={{ fontSize: '0.83rem', color: 'var(--ink-secondary)', margin: '0.4rem 0 0' }}>
              最稳权重：股票 <code>{(portfolio.gmvWeights[0] * 100).toFixed(0)}%</code> + 国债{' '}
              <code>{(portfolio.gmvWeights[1] * 100).toFixed(0)}%</code> + 黄金{' '}
              <code>{(portfolio.gmvWeights[2] * 100).toFixed(0)}%</code>
              <br />
              预期回报 <strong>{(portfolio.gmvReturn * 100).toFixed(2)}%</strong>，最低可能波动率仅{' '}
              <strong>{(portfolio.gmvVolatility * 100).toFixed(2)}%</strong>
            </p>
          </div>

          <div className="compare-card">
            <strong style={{ fontSize: '0.88rem', color: 'var(--accent-purple)' }}>
              三资产最大夏普切点组合 (Tangency M)
            </strong>
            <p style={{ fontSize: '0.83rem', color: 'var(--ink-secondary)', margin: '0.4rem 0 0' }}>
              最高性价比权重：股票 <code>{(portfolio.tangencyWeights[0] * 100).toFixed(0)}%</code> + 国债{' '}
              <code>{(portfolio.tangencyWeights[1] * 100).toFixed(0)}%</code> + 黄金{' '}
              <code>{(portfolio.tangencyWeights[2] * 100).toFixed(0)}%</code>
              <br />
              预期回报 <strong>{(portfolio.tangencyReturn * 100).toFixed(2)}%</strong>，波动率{' '}
              <strong>{(portfolio.tangencyVolatility * 100).toFixed(2)}%</strong>，夏普{' '}
              <strong>{portfolio.tangencySharpe.toFixed(2)}</strong>
            </p>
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
