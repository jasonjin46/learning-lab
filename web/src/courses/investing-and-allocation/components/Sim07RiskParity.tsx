import { useMemo, useState } from 'react';
import { Sparkles } from 'lucide-react';
import {
  analyzeRiskParity,
  type EconomicRegime4Q,
} from '../math/riskParity';
import {
  createL07DefaultChallengeInput,
  evaluateL07Challenge,
  INVESTING_CHALLENGES,
  type L07ChallengeInput,
} from '../math/challenges';
import { ChallengeCard } from '../../../shell/ui/ChallengeCard';
import { MetricCard } from '../../../shell/ui/MetricCard';
import { SliderControl } from '../../../shell/ui/SliderControl';
import { BarChartSvg } from '../../../shell/ui/SvgChart';

const CHALLENGE_META = INVESTING_CHALLENGES.find(
  (c) => c.challengeId === 'ch-07-risk-parity-2022-shield',
)!;

const REGIME_4Q_LIST: Array<{ id: EconomicRegime4Q; label: string; desc: string }> = [
  { id: 'normal-goldilocks', label: '温和常态', desc: '股债负相关 (-0.22)' },
  { id: 'growth-up-infl-down', label: '象限1: 高增长+低通胀', desc: '股票大涨、债券温和' },
  { id: 'growth-up-infl-up', label: '象限2: 过热+高通胀', desc: '商品狂飙、国债承压' },
  { id: 'growth-down-infl-down', label: '象限3: 通缩衰退 (2008)', desc: '股票暴跌、国债避险大涨' },
  { id: 'growth-down-infl-up-2022', label: '象限4: 滞胀加息 (2022)', desc: '股债正相关 +0.62 双杀' },
];

export function Sim07RiskParity() {
  const [config, setConfig] = useState<L07ChallengeInput>(() => createL07DefaultChallengeInput());

  const result = useMemo(() => analyzeRiskParity(config), [config]);
  const evaluation = useMemo(() => evaluateL07Challenge(config), [config]);

  const quadrantTable = useMemo(() => {
    const qs: Array<{ id: EconomicRegime4Q; title: string; macro: string }> = [
      { id: 'growth-up-infl-down', title: '象限 1：经济增长超预期 + 通胀低于预期', macro: '黄金时代（股票+国债受益）' },
      { id: 'growth-up-infl-up', title: '象限 2：经济增长超预期 + 通胀高于预期', macro: '经济过热（商品+TIPS 领涨）' },
      { id: 'growth-down-infl-down', title: '象限 3：经济增长不及预期 + 通胀回落', macro: '通缩衰退（名义长债强势护盘）' },
      { id: 'growth-down-infl-up-2022', title: '象限 4：增长停滞 + 高通胀暴力加息 (2022)', macro: '股债正相关双杀（最考验抗通胀与低杠杆）' },
    ];
    return qs.map((q) => {
      const r = analyzeRiskParity({ ...config, regime: q.id });
      return {
        ...q,
        portfolioRet: r.regimePortfolioReturnPct,
        bench6040Ret: r.benchmark6040RegimeReturnPct,
      };
    });
  }, [config]);

  const updateWeight = (idx: 0 | 1 | 2 | 3, val: number) => {
    setConfig((prev) => {
      const next: [number, number, number, number] = [...prev.weightsPct] as [
        number,
        number,
        number,
        number,
      ];
      next[idx] = val;
      return { ...prev, weightsPct: next };
    });
  };

  const applyErcSolve = () => {
    const erc = result.ercOptimalWeightsPct;
    setConfig((prev) => ({
      ...prev,
      weightsPct: [
        Math.round(erc[0]),
        Math.round(erc[1]),
        Math.round(erc[2]),
        Math.round(erc[3]),
      ],
      leverageMultiplier: 1.25,
    }));
  };

  const apply6040Preset = () => {
    setConfig(createL07DefaultChallengeInput());
  };

  const applyOverLeveragedPreset = () => {
    setConfig({
      weightsPct: [15, 55, 12, 18],
      leverageMultiplier: 2.6,
      riskFreeRate: 0.05,
      financingSpread: 0.012,
      regime: 'growth-down-infl-up-2022',
    });
  };

  const capitalBarItems = result.rows.map((r) => ({
    label: r.name.replace(' (TIPS)', ''),
    value: Number(r.capitalWeightPct.toFixed(1)),
    color: 'var(--accent-primary)',
    subLabel: `敞口 ${r.effectiveExposurePct.toFixed(0)}%`,
  }));

  const riskBarItems = result.rows.map((r) => ({
    label: r.name.replace(' (TIPS)', ''),
    value: Number(r.riskSharePct.toFixed(1)),
    color: r.riskSharePct > 45 ? 'var(--accent-danger)' : 'var(--accent-positive)',
    subLabel: `波动 ${r.standaloneVolPct.toFixed(1)}%`,
  }));

  const weightSum = config.weightsPct.reduce((a, b) => a + b, 0);

  return (
    <section className="sim-card" aria-label="风险平价与全天候宏观四象限实验室">
      <div className="sim-header">
        <div className="sim-title-group">
          <span className="sim-eyebrow">INTERACTIVE LAB 07 · EULER RISK PARITY &amp; ALL WEATHER</span>
          <h3 className="sim-title">风险贡献透视仪：拆穿 60/40 的“假分散”与 2022 杠杆反噬</h3>
        </div>
        <span className="badge badge-info">
          杠杆后净暴露：{result.rows.reduce((s, r) => s + r.effectiveExposurePct, 0).toFixed(0)}%
        </span>
      </div>

      <div className="sim-body">
        <div
          style={{
            padding: '0.58rem 0.88rem',
            borderRadius: 'var(--radius-md)',
            background: 'var(--accent-primary-soft)',
            fontSize: '0.82rem',
            color: 'var(--ink-secondary)',
            lineHeight: 1.58,
          }}
        >
          <strong style={{ color: 'var(--accent-primary)' }}>推荐先这样玩：</strong>
          先看下方「表面资金比例」与「真实风险贡献占比」对比——默认 60/40 看似均衡，但股票在常态股债负相关下垄断了超 90% 风险（当前情景下占{' '}
          <strong>{result.equityRiskSharePct.toFixed(1)}%</strong>）！
          点击「一键求解 ERC 风险平价」看四柱如何齐平，再点「2.6x 高杠杆 2022 踩踏对照」体验高利率与股债双杀如何反噬。
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', alignItems: 'center' }}>
          <span style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--ink-muted)' }}>
            快速实验预设：
          </span>
          <button type="button" className="btn btn-sm btn-secondary" onClick={apply6040Preset}>
            经典 60/40（默认困境）
          </button>
          <button type="button" className="btn btn-sm btn-primary" onClick={applyErcSolve}>
            <Sparkles size={13} />
            <span>一键求解 ERC 风险平价</span>
          </button>
          <button
            type="button"
            className="btn btn-sm btn-secondary"
            onClick={applyOverLeveragedPreset}
          >
            2.6x 高杠杆 2022 踩踏对照
          </button>
        </div>

        {/* 4 Asset Weight Sliders (auto-normalized inside engine, display normalized %) */}
        <div className="sim-controls-grid">
          <SliderControl
            id="sim07-w-eq"
            label={`全球股票权重（归一化 ${result.rows[0].capitalWeightPct.toFixed(0)}%）`}
            value={config.weightsPct[0]}
            min={0}
            max={80}
            step={2}
            formatValue={(v) => `${v} 份`}
            onChange={(v) => updateWeight(0, v)}
          />
          <SliderControl
            id="sim07-w-bd"
            label={`中长期国债权重（归一化 ${result.rows[1].capitalWeightPct.toFixed(0)}%）`}
            value={config.weightsPct[1]}
            min={0}
            max={80}
            step={2}
            formatValue={(v) => `${v} 份`}
            onChange={(v) => updateWeight(1, v)}
          />
          <SliderControl
            id="sim07-w-cmd"
            label={`大宗商品/黄金权重（归一化 ${result.rows[2].capitalWeightPct.toFixed(0)}%）`}
            value={config.weightsPct[2]}
            min={0}
            max={60}
            step={2}
            formatValue={(v) => `${v} 份`}
            onChange={(v) => updateWeight(2, v)}
          />
          <SliderControl
            id="sim07-w-tips"
            label={`通胀保值债 TIPS（归一化 ${result.rows[3].capitalWeightPct.toFixed(0)}%）`}
            value={config.weightsPct[3]}
            min={0}
            max={60}
            step={2}
            formatValue={(v) => `${v} 份`}
            onChange={(v) => updateWeight(3, v)}
          />
        </div>

        <div className="sim-controls-grid">
          <SliderControl
            id="sim07-lev"
            label="组合总杠杆倍数"
            value={Number(config.leverageMultiplier.toFixed(2))}
            min={1.0}
            max={3.0}
            step={0.05}
            formatValue={(v) => `${v.toFixed(2)}x`}
            helpText="1.0x 为无杠杆；高杠杆放大债券久期也放大融资利息"
            onChange={(v) => setConfig((c) => ({ ...c, leverageMultiplier: v }))}
          />
          <SliderControl
            id="sim07-rf"
            label="短端政策基准利率 (r_f)"
            value={Number((config.riskFreeRate * 100).toFixed(1))}
            min={0}
            max={6.5}
            step={0.5}
            formatValue={(v) => `${v.toFixed(1)}%`}
            helpText="加息周期短端利率飙升会吞噬杠杆债券利差"
            onChange={(v) => setConfig((c) => ({ ...c, riskFreeRate: v / 100 }))}
          />
          <SliderControl
            id="sim07-spread"
            label="杠杆融资利差成本 (Spread)"
            value={Math.round(config.financingSpread * 10000)}
            min={0}
            max={250}
            step={10}
            formatValue={(v) => `${v} bps`}
            helpText="主经纪商或零售保证金高出 r_f 的额外利息"
            onChange={(v) => setConfig((c) => ({ ...c, financingSpread: v / 10000 }))}
          />
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', alignItems: 'center' }}>
          <span style={{ fontSize: '0.79rem', fontWeight: 600, color: 'var(--ink-muted)' }}>
            宏观压力情景：
          </span>
          <div className="pill-group" role="group" aria-label="宏观压力情景切换">
            {REGIME_4Q_LIST.map((r) => (
              <button
                key={r.id}
                type="button"
                className={`pill-btn ${config.regime === r.id ? 'active' : ''}`}
                onClick={() => setConfig((c) => ({ ...c, regime: r.id }))}
              >
                {r.label}
              </button>
            ))}
          </div>
          {weightSum === 0 && (
            <span className="badge badge-warn">权重总和为 0，已自动回退到 60/40</span>
          )}
        </div>

        <div className="sim-metrics-grid">
          <MetricCard
            label="最大单一资产风险贡献"
            value={`${result.maxAssetRiskSharePct.toFixed(1)}%`}
            hint={`股票独占 ${result.equityRiskSharePct.toFixed(1)}% 风险`}
            tone={
              result.maxAssetRiskSharePct <= 38
                ? 'positive'
                : result.maxAssetRiskSharePct >= 70
                  ? 'danger'
                  : 'warning'
            }
          />
          <MetricCard
            label="杠杆后净年化预期 & 波动"
            value={`${result.leveredNetReturnPct.toFixed(2)}%`}
            hint={`年化波动率 ${result.leveredVolPct.toFixed(1)}% · 融资拖累 -${result.financingCostDragPct.toFixed(2)}%`}
            tone="neutral"
          />
          <MetricCard
            label="组合夏普比率 (Sharpe)"
            value={result.sharpeRatio.toFixed(2)}
            hint={`常态夏普 ${evaluation.normalResult.sharpeRatio.toFixed(2)}`}
            tone={result.sharpeRatio >= 0.45 ? 'positive' : 'warning'}
          />
          <MetricCard
            label="当前选定宏观象限表现"
            value={`${result.regimePortfolioReturnPct >= 0 ? '+' : ''}${result.regimePortfolioReturnPct.toFixed(1)}%`}
            hint={`同期 60/40：${result.benchmark6040RegimeReturnPct >= 0 ? '+' : ''}${result.benchmark6040RegimeReturnPct.toFixed(1)}%`}
            tone={
              result.regimePortfolioReturnPct >= result.benchmark6040RegimeReturnPct
                ? 'positive'
                : 'danger'
            }
          />
        </div>

        {/* Side-by-side Capital Weights vs Risk Contribution BarChartSvg */}
        <div className="compare-grid" style={{ margin: 0 }}>
          <div className="chart-frame">
            <div style={{ fontSize: '0.82rem', fontWeight: 700, marginBottom: '0.35rem' }}>
              表面资金比例（Capital Weights %）
            </div>
            <BarChartSvg
              height={220}
              items={capitalBarItems}
              yFormat={(v) => `${v.toFixed(0)}%`}
              ariaLabel="各资产名义资金比例柱状图"
            />
          </div>
          <div className="chart-frame">
            <div style={{ fontSize: '0.82rem', fontWeight: 700, marginBottom: '0.35rem' }}>
              真实风险贡献占比（Risk Contribution RC %）
            </div>
            <BarChartSvg
              height={220}
              items={riskBarItems}
              yFormat={(v) => `${v.toFixed(0)}%`}
              ariaLabel="各资产真实风险贡献占比柱状图"
            />
          </div>
        </div>

        {/* Bridgewater 4-Quadrant Economic Stress Table */}
        <div className="data-table-wrap">
          <table className="data-table" aria-label="桥水全天候宏观四象限压力测试表">
            <thead>
              <tr>
                <th>桥水宏观四象限</th>
                <th>主导逻辑</th>
                <th className="num">当前组合收益</th>
                <th className="num">传统 60/40 收益</th>
                <th className="num">相对胜负</th>
              </tr>
            </thead>
            <tbody>
              {quadrantTable.map((q) => {
                const diff = q.portfolioRet - q.bench6040Ret;
                return (
                  <tr key={q.id}>
                    <td>
                      <strong>{q.title}</strong>
                    </td>
                    <td style={{ color: 'var(--ink-secondary)' }}>{q.macro}</td>
                    <td
                      className="num"
                      style={{
                        color: q.portfolioRet >= 0 ? 'var(--accent-positive)' : 'var(--accent-danger)',
                        fontWeight: 600,
                      }}
                    >
                      {q.portfolioRet >= 0 ? '+' : ''}
                      {q.portfolioRet.toFixed(1)}%
                    </td>
                    <td className="num">
                      {q.bench6040Ret >= 0 ? '+' : ''}
                      {q.bench6040Ret.toFixed(1)}%
                    </td>
                    <td className="num">
                      <span className={`badge ${diff >= 0 ? 'badge-verified' : 'badge-warn'}`}>
                        {diff >= 0 ? '+' : ''}
                        {diff.toFixed(1)} 百分点
                      </span>
                    </td>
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
          onResetChallenge={apply6040Preset}
        />
      </div>
    </section>
  );
}
