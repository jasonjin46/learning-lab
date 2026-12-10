import { useMemo, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import {
  ASSET_CLASSES,
  ASSET_CLASS_ORDER,
  type AssetClassId,
} from '../math/assetClasses';
import {
  createL01DefaultChallengeInput,
  evaluateL01Challenge,
  INVESTING_CHALLENGES,
  type L01ChallengeInput,
} from '../math/challenges';
import { ChallengeCard } from '../../../shell/ui/ChallengeCard';
import { MetricCard } from '../../../shell/ui/MetricCard';
import { SliderControl } from '../../../shell/ui/SliderControl';

const CHALLENGE_META = INVESTING_CHALLENGES[0];

const ASSET_COLORS: Record<AssetClassId, string> = {
  equities: 'var(--accent-primary)',
  treasuries: 'var(--accent-positive)',
  gold: 'var(--accent-warning)',
  cash: 'var(--ink-muted)',
  reits: 'var(--accent-purple)',
  crypto: 'var(--accent-danger)',
};

const PRESETS: Array<{
  id: string;
  label: string;
  apply: () => L01ChallengeInput;
}> = [
  {
    id: 'dilemma',
    label: '默认困境 (90%现金+10%加密)',
    apply: () => createL01DefaultChallengeInput(),
  },
  {
    id: 'balanced-60-40',
    label: '经典 60/40 股债',
    apply: () => ({
      equitiesPct: 60,
      treasuriesPct: 40,
      goldPct: 0,
      cashPct: 0,
      reitsPct: 0,
      cryptoPct: 0,
      inflationRate: 0.032,
      horizonYears: 25,
    }),
  },
  {
    id: 'all-weather-shield',
    label: '全天候抗通胀均衡',
    apply: () => ({
      equitiesPct: 45,
      treasuriesPct: 30,
      goldPct: 15,
      cashPct: 5,
      reitsPct: 5,
      cryptoPct: 0,
      inflationRate: 0.032,
      horizonYears: 25,
    }),
  },
  {
    id: 'inflation-1970s',
    label: '1970s 高通胀压测 (7%通胀)',
    apply: () => ({
      equitiesPct: 45,
      treasuriesPct: 25,
      goldPct: 20,
      cashPct: 5,
      reitsPct: 5,
      cryptoPct: 0,
      inflationRate: 0.07,
      horizonYears: 20,
    }),
  },
];

function AssetRadarSvg({
  scores,
  benchmarkScores,
}: {
  scores: number[];
  benchmarkScores: number[];
}) {
  const cx = 175;
  const cy = 148;
  const maxR = 96;
  const labels = [
    '长期实际回报',
    '收益稳定性',
    '防大跌韧性',
    '抗通胀对冲',
    '夏普性价比',
    '低投机浓度',
  ];

  const polar = (idx: number, ratio: number) => {
    const angle = -Math.PI / 2 + (idx * 2 * Math.PI) / 6;
    const r = maxR * Math.max(0.08, Math.min(1, ratio));
    return {
      x: cx + r * Math.cos(angle),
      y: cy + r * Math.sin(angle),
    };
  };

  const toPolyPoints = (arr: number[]) =>
    arr
      .map((val, i) => {
        const pt = polar(i, val / 100);
        return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
      })
      .join(' ');

  return (
    <svg
      className="chart-svg"
      viewBox="0 0 350 300"
      role="img"
      aria-label="资产配置六维能力雷达图"
    >
      {[0.25, 0.5, 0.75, 1].map((ring) => {
        const pts = labels
          .map((_, i) => {
            const p = polar(i, ring);
            return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
          })
          .join(' ');
        return (
          <polygon
            key={ring}
            points={pts}
            fill="none"
            stroke="var(--chart-grid)"
            strokeWidth={ring === 1 ? 1.3 : 0.9}
          />
        );
      })}

      {labels.map((label, i) => {
        const outer = polar(i, 1);
        const textPt = polar(i, 1.24);
        const anchor =
          Math.abs(textPt.x - cx) < 10 ? 'middle' : textPt.x > cx ? 'start' : 'end';
        return (
          <g key={label}>
            <line
              x1={cx}
              y1={cy}
              x2={outer.x}
              y2={outer.y}
              stroke="var(--chart-axis)"
              strokeWidth={0.9}
            />
            <text
              x={textPt.x}
              y={textPt.y + 4}
              textAnchor={anchor}
              fontSize={10.5}
              fontWeight={600}
              fill="var(--ink-secondary)"
            >
              {label}
            </text>
          </g>
        );
      })}

      {/* 60/40 Benchmark polygon */}
      <polygon
        points={toPolyPoints(benchmarkScores)}
        fill="var(--accent-purple)"
        fillOpacity={0.12}
        stroke="var(--accent-purple)"
        strokeWidth={1.6}
        strokeDasharray="4 3"
      />

      {/* Current user portfolio polygon */}
      <polygon
        points={toPolyPoints(scores)}
        fill="var(--accent-primary)"
        fillOpacity={0.22}
        stroke="var(--accent-primary)"
        strokeWidth={2.2}
      />

      {scores.map((val, i) => {
        const pt = polar(i, val / 100);
        return (
          <circle
            key={i}
            cx={pt.x}
            cy={pt.y}
            r={3.5}
            fill="var(--accent-primary)"
            stroke="var(--bg-surface)"
            strokeWidth={1.4}
          />
        );
      })}
    </svg>
  );
}

export function Sim01AssetClasses() {
  const [input, setInput] = useState<L01ChallengeInput>(() => createL01DefaultChallengeInput());

  const evaluation = useMemo(() => evaluateL01Challenge(input), [input]);
  const summary = evaluation.summary;

  // Compute 60/40 benchmark for radar comparison at same inflation & horizon
  const benchmark6040 = useMemo(
    () =>
      evaluateL01Challenge({
        equitiesPct: 60,
        treasuriesPct: 40,
        goldPct: 0,
        cashPct: 0,
        reitsPct: 0,
        cryptoPct: 0,
        inflationRate: input.inflationRate,
        horizonYears: input.horizonYears,
      }).summary,
    [input.inflationRate, input.horizonYears],
  );

  const toRadarVector = (s: typeof summary) => {
    const realScore = Math.max(0, Math.min(100, ((s.realReturn * 100 + 1) / 7) * 100));
    const stabilityScore = Math.max(0, Math.min(100, (1 - s.annualVolatility / 0.3) * 100));
    const drawdownScore = Math.max(0, Math.min(100, (1 - s.stressedMaxDrawdown / 0.6) * 100));
    const inflationScore = s.inflationProtectionScore;
    const sharpeScore = Math.max(0, Math.min(100, (s.sharpeRatio / 0.6) * 100));
    const disciplineScore = Math.max(0, Math.min(100, 100 - s.normalizedWeights.crypto * 250));
    return [realScore, stabilityScore, drawdownScore, inflationScore, sharpeScore, disciplineScore];
  };

  const userRadar = useMemo(() => toRadarVector(summary), [summary]);
  const benchRadar = useMemo(() => toRadarVector(benchmark6040), [benchmark6040]);

  const setWeight = (key: keyof L01ChallengeInput, val: number) => {
    setInput((prev) => ({ ...prev, [key]: val }));
  };

  const handleReset = () => {
    setInput(createL01DefaultChallengeInput());
  };

  const savingsPct = Math.round(summary.savingsContributionShare * 100);
  const compoundingPct = 100 - savingsPct;

  return (
    <section className="sim-card" aria-label="六大资产大类配置与抗通胀模拟器">
      <div className="sim-header">
        <div className="sim-title-group">
          <span className="sim-eyebrow">INTERACTIVE LAB 01 · ASSET CLASS ENGINE</span>
          <h3 className="sim-title">六大资产配置驾驶舱：实际购买力 vs 暴跌风险</h3>
        </div>
        <div className="pill-group" role="group" aria-label="快速配置预设">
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
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={handleReset}
            title="重置为初始困境"
          >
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
          先看初始「90% 现金 + 10% 加密投机」在 3.2% 通胀下的实际回报几乎被吃干抹净，而加密仓位把回撤推高；
          试着把「现金 / 短期国库券权重」与「加密资产 (高波动投机)」降到 0%–5%，把「全球股票权重」拉到 45%–55%、「中长期国债权重」拉到 25%–35%，再配 10%–15%「黄金权重」抗通胀，观察雷达图面积如何瞬间撑开！
        </div>

        {/* Asset weights + macro sliders */}
        <div className="sim-controls-grid">
          <SliderControl
            id="l01-eq"
            label="全球股票权重"
            value={input.equitiesPct}
            min={0}
            max={100}
            step={5}
            formatValue={(v) => `${v}%（占比 ${(summary.normalizedWeights.equities * 100).toFixed(0)}%）`}
            helpText="长期真实增长引擎，但随时可能腰斩"
            onChange={(v) => setWeight('equitiesPct', v)}
          />
          <SliderControl
            id="l01-tr"
            label="中长期国债权重"
            value={input.treasuriesPct}
            min={0}
            max={100}
            step={5}
            formatValue={(v) => `${v}%（占比 ${(summary.normalizedWeights.treasuries * 100).toFixed(0)}%）`}
            helpText="经济衰退避险防震垫，但怕高通胀加息"
            onChange={(v) => setWeight('treasuriesPct', v)}
          />
          <SliderControl
            id="l01-gold"
            label="黄金权重"
            value={input.goldPct}
            min={0}
            max={60}
            step={5}
            formatValue={(v) => `${v}%（占比 ${(summary.normalizedWeights.gold * 100).toFixed(0)}%）`}
            helpText="法币购买力与意外通胀盾牌，但无内生利息"
            onChange={(v) => setWeight('goldPct', v)}
          />
          <SliderControl
            id="l01-cash"
            label="现金 / 短期国库券权重"
            value={input.cashPct}
            min={0}
            max={100}
            step={5}
            formatValue={(v) => `${v}%（占比 ${(summary.normalizedWeights.cash * 100).toFixed(0)}%）`}
            helpText="2年内刚需护城河，长期跑输通胀"
            onChange={(v) => setWeight('cashPct', v)}
          />
          <SliderControl
            id="l01-reits"
            label="房地产信托 (REITs) 权重"
            value={input.reitsPct}
            min={0}
            max={60}
            step={5}
            formatValue={(v) => `${v}%（占比 ${(summary.normalizedWeights.reits * 100).toFixed(0)}%）`}
            helpText="租金随通胀调价，但危机回撤接近股票"
            onChange={(v) => setWeight('reitsPct', v)}
          />
          <SliderControl
            id="l01-crypto"
            label="加密资产 (高波动投机)"
            value={input.cryptoPct}
            min={0}
            max={40}
            step={1}
            formatValue={(v) => `${v}%（占比 ${(summary.normalizedWeights.crypto * 100).toFixed(0)}%）`}
            helpText="无现金流支撑，历史上多次回撤 70%–85%"
            onChange={(v) => setWeight('cryptoPct', v)}
          />
          <SliderControl
            id="l01-inf"
            label="年均通胀假设"
            value={Math.round(input.inflationRate * 1000) / 10}
            min={1.0}
            max={8.0}
            step={0.2}
            formatValue={(v) => `${v.toFixed(1)}%`}
            helpText="费雪公式决定实际购买力：实际收益 ≈ 名义 − 通胀"
            onChange={(v) => setWeight('inflationRate', v / 100)}
          />
          <SliderControl
            id="l01-hor"
            label="规划投资期限"
            value={input.horizonYears}
            min={2}
            max={35}
            step={1}
            formatValue={(v) => `${v} 年`}
            helpText="决定“靠攒钱”还是“靠复利”占比"
            onChange={(v) => setWeight('horizonYears', v)}
          />
        </div>

        {/* Metrics */}
        <div className="sim-metrics-grid">
          <MetricCard
            label="名义年化回报"
            value={`${(summary.nominalReturn * 100).toFixed(2)}%`}
            hint={`无风险现金 ${(summary.cashRateComponent * 100).toFixed(1)}% + 风险溢价 ${(summary.riskPremiumBetaComponent * 100).toFixed(2)}%`}
            tone="neutral"
          />
          <MetricCard
            label="扣通胀实际回报"
            value={`${(summary.realReturn * 100).toFixed(2)}%`}
            hint={`${summary.horizonYears} 年实际购买力 ×${summary.horizonRealMultiple.toFixed(2)} 倍`}
            tone={summary.realReturn >= 0.03 ? 'positive' : summary.realReturn <= 0.005 ? 'danger' : 'warning'}
          />
          <MetricCard
            label="预估危机最大回撤"
            value={`-${(summary.stressedMaxDrawdown * 100).toFixed(1)}%`}
            hint={`组合年化波动率 ${(summary.annualVolatility * 100).toFixed(1)}%`}
            tone={summary.stressedMaxDrawdown <= 0.3 ? 'positive' : 'danger'}
          />
          <MetricCard
            label="抗通胀评分 / 夏普比"
            value={`${summary.inflationProtectionScore} 分 · ${summary.sharpeRatio.toFixed(2)}`}
            hint="抗通胀目标 ≥ 65 · 每单位波动风险回报"
            tone={summary.inflationProtectionScore >= 65 ? 'positive' : 'warning'}
          />
        </div>

        {/* Radar SVG + Return Decomposition & Savings vs Compounding */}
        <div className="compare-grid">
          <div className="compare-card">
            <strong style={{ fontSize: '0.9rem', display: 'block', marginBottom: '0.45rem' }}>
              六维资产组合体检雷达（vs 60/40 基准）
            </strong>
            <div className="chart-frame" style={{ padding: '0.4rem' }}>
              <AssetRadarSvg scores={userRadar} benchmarkScores={benchRadar} />
              <div className="chart-legend" style={{ justifyContent: 'center' }}>
                <span className="legend-item">
                  <span className="legend-swatch" style={{ background: 'var(--accent-primary)' }} />
                  <span>当前自定义组合</span>
                </span>
                <span className="legend-item">
                  <span className="legend-swatch" style={{ background: 'var(--accent-purple)' }} />
                  <span>经典 60/40 股债参考</span>
                </span>
              </div>
            </div>
          </div>

          <div className="compare-card" style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            <div>
              <strong style={{ fontSize: '0.9rem', display: 'block', marginBottom: '0.35rem' }}>
                {summary.horizonYears} 年期末财富动力拆解（储蓄本金 vs 复利增值）
              </strong>
              <p style={{ fontSize: '0.82rem', color: 'var(--ink-muted)', marginBottom: '0.5rem' }}>
                当投资期只有 2 年时，94% 靠自己攒本金；拉长到 30 年，复利才真正扛起半壁江山。
              </p>
              <div
                style={{
                  display: 'flex',
                  height: '26px',
                  borderRadius: 'var(--radius-sm)',
                  overflow: 'hidden',
                  border: '1px solid var(--border-subtle)',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.75rem',
                  fontWeight: 600,
                }}
                aria-label={`储蓄本金占比 ${savingsPct}%，复利增长占比 ${compoundingPct}%`}
              >
                <div
                  style={{
                    width: `${savingsPct}%`,
                    background: 'var(--bg-muted)',
                    color: 'var(--ink-primary)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                  }}
                >
                  {savingsPct >= 18 ? `储蓄 ${savingsPct}%` : ''}
                </div>
                <div
                  style={{
                    width: `${compoundingPct}%`,
                    background: 'var(--accent-positive)',
                    color: '#ffffff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                  }}
                >
                  {compoundingPct >= 18 ? `复利 ${compoundingPct}%` : ''}
                </div>
              </div>
              <div className="chart-legend">
                <span className="legend-item">
                  <span className="legend-swatch" style={{ background: 'var(--ink-muted)' }} />
                  <span>自己存下的本金：{savingsPct}%</span>
                </span>
                <span className="legend-item">
                  <span className="legend-swatch" style={{ background: 'var(--accent-positive)' }} />
                  <span>资产复利贡献：{compoundingPct}%</span>
                </span>
              </div>
            </div>

            <div className="sim-insight">
              <strong>桥水收益拆解视角（Return = Cash + Beta）：</strong>
              <br />
              当前名义回报 <code>{(summary.nominalReturn * 100).toFixed(2)}%</code> 中，有{' '}
              <code>{(summary.cashRateComponent * 100).toFixed(1)}%</code> 来自无风险现金基准利率，另外{' '}
              <code>{(summary.riskPremiumBetaComponent * 100).toFixed(2)}%</code>{' '}
              是你承担股市、久期（长债对利率变化的敏感度）与通胀波动后换来的<strong>系统性风险溢价（Beta）</strong>。
              {summary.totalRawWeight === 0 && '（提示：所有权重为 0 时自动退回 100% 现金。）'}
            </div>
          </div>
        </div>

        {/* 6-Asset Comparison Table */}
        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>资产大类</th>
                <th className="num">当前占比</th>
                <th className="num">名义年化</th>
                <th className="num">扣通胀实际</th>
                <th className="num">年化波动</th>
                <th className="num">历史最大回撤</th>
                <th className="num">+3% 意外通胀冲击</th>
                <th>核心回报引擎</th>
              </tr>
            </thead>
            <tbody>
              {ASSET_CLASS_ORDER.map((id, idx) => {
                const row = summary.rows[idx];
                const profile = ASSET_CLASSES[id];
                return (
                  <tr key={id}>
                    <td>
                      <span
                        style={{
                          display: 'inline-block',
                          width: 8,
                          height: 8,
                          borderRadius: '50%',
                          background: ASSET_COLORS[id],
                          marginRight: 6,
                        }}
                      />
                      <strong>{profile.name}</strong>
                    </td>
                    <td className="num">{row.weightPct.toFixed(0)}%</td>
                    <td className="num">{(profile.nominalReturn * 100).toFixed(1)}%</td>
                    <td className="num">{(row.realReturn * 100).toFixed(2)}%</td>
                    <td className="num">{(profile.volatility * 100).toFixed(1)}%</td>
                    <td className="num">-{(profile.historicalMaxDrawdown * 100).toFixed(0)}%</td>
                    <td className="num">
                      {row.inflationShockImpact >= 0 ? '+' : ''}
                      {(row.inflationShockImpact * 100).toFixed(1)}%
                    </td>
                    <td>{profile.returnSource}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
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
