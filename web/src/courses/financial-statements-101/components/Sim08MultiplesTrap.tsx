import { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, Eye, Filter, Layers, Scale } from 'lucide-react';
import {
  computeJustifiedMultiples,
  computeTwoStageJustifiedPeg,
  evaluateCapitalStructureMultiples,
  evaluateL08Challenge,
  L08_DEFAULT_CHALLENGE_INPUT,
  MULTIPLE_TRAP_CANDIDATES,
  RYDER_TRUCKING_BENCHMARK,
  type MultipleCandidateProfile,
} from '../math/relativeMultiples';
import { ChallengeCard } from '../../../shell/ui/ChallengeCard';
import { MetricCard } from '../../../shell/ui/MetricCard';
import { SliderControl } from '../../../shell/ui/SliderControl';
import { BarChartSvg } from '../../../shell/ui/SvgChart';

type ViewTab = 'clinic' | 'theory';

export function Sim08MultiplesTrap() {
  const [viewTab, setViewTab] = useState<ViewTab>('clinic');

  // Tab 1: 4-Candidate Screening Clinic (L08 Challenge)
  const [useNormalizedBasis, setUseNormalizedBasis] = useState(
    L08_DEFAULT_CHALLENGE_INPUT.useNormalizedBasis,
  );
  const [deductMaintCapex, setDeductMaintCapex] = useState(
    L08_DEFAULT_CHALLENGE_INPUT.deductMaintCapex,
  );
  const [selectedCandidateId, setSelectedCandidateId] = useState<MultipleCandidateProfile['id']>(
    L08_DEFAULT_CHALLENGE_INPUT.selectedCandidateId,
  );
  const [flaggedTrapIds, setFlaggedTrapIds] = useState<MultipleCandidateProfile['id'][]>(
    L08_DEFAULT_CHALLENGE_INPUT.flaggedTrapIds,
  );

  // Tab 2: Justified Multiples, PEG Counterexample & MM Capital Structure
  const [netMargin, setNetMargin] = useState(0.15);
  const [roe, setRoe] = useState(0.2);
  const [growthRate, setGrowthRate] = useState(0.03);
  const [costOfEquity, setCostOfEquity] = useState(0.09);
  const [reinvToEbitda, setReinvToEbitda] = useState(0.25);

  const [pegHighGrowth, setPegHighGrowth] = useState(0.15);
  const [pegKe, setPegKe] = useState(0.065);

  const [firmDebt, setFirmDebt] = useState(500);

  const challengeEval = useMemo(
    () =>
      evaluateL08Challenge({
        useNormalizedBasis,
        deductMaintCapex,
        selectedCandidateId,
        flaggedTrapIds,
      }),
    [useNormalizedBasis, deductMaintCapex, selectedCandidateId, flaggedTrapIds],
  );

  const toggleTrapFlag = (id: MultipleCandidateProfile['id']) => {
    setFlaggedTrapIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const handleResetChallenge = () => {
    setViewTab('clinic');
    setUseNormalizedBasis(L08_DEFAULT_CHALLENGE_INPUT.useNormalizedBasis);
    setDeductMaintCapex(L08_DEFAULT_CHALLENGE_INPUT.deductMaintCapex);
    setSelectedCandidateId(L08_DEFAULT_CHALLENGE_INPUT.selectedCandidateId);
    setFlaggedTrapIds([...L08_DEFAULT_CHALLENGE_INPUT.flaggedTrapIds]);
  };

  const comparisonBars = useMemo(
    () =>
      MULTIPLE_TRAP_CANDIDATES.map((c) => {
        const val = useNormalizedBasis
          ? deductMaintCapex
            ? c.normalizedEvEbit
            : c.normalizedPe
          : deductMaintCapex
            ? c.capexAdjustedEvMultiple
            : c.headlinePe;
        const labelShort = c.id === 'cyclical-peak'
          ? '海运 A'
          : c.id === 'marginless-ps'
            ? '电商 B'
            : c.id === 'capex-heavy-ryder'
              ? '卡车 C'
              : '仪器 D';
        return {
          label: labelShort,
          value: Math.min(60, val),
          color: c.isTrap ? 'var(--accent-warning)' : 'var(--accent-positive)',
          subLabel:
            val > 60
              ? useNormalizedBasis && deductMaintCapex
                ? `EV/EBIT ${val.toFixed(0)}x(截断)`
                : `${val.toFixed(0)}x(截断)`
              : useNormalizedBasis && deductMaintCapex
                ? `EV/EBIT ${val.toFixed(1)}x`
                : `${val.toFixed(1)}x`,
        };
      }),
    [useNormalizedBasis, deductMaintCapex],
  );

  const justified = useMemo(
    () =>
      computeJustifiedMultiples({
        netMargin,
        roe,
        growthRate,
        costOfEquity,
        taxRate: 0.25,
        daToEbitda: 0.2,
        reinvestmentToEbitda: reinvToEbitda,
        wacc: 0.08,
      }),
    [netMargin, roe, growthRate, costOfEquity, reinvToEbitda],
  );

  const twoStagePeg = useMemo(
    () =>
      computeTwoStageJustifiedPeg({
        highGrowthRate: pegHighGrowth,
        highGrowthYears: 5,
        highGrowthPayout: 0.25,
        stableGrowthRate: 0.015,
        stablePayout: 0.925,
        costOfEquity: pegKe,
      }),
    [pegHighGrowth, pegKe],
  );

  const unleveredFirm = useMemo(
    () =>
      evaluateCapitalStructureMultiples({
        enterpriseValue: 1000,
        ebitda: 200,
        depreciation: 50,
        debt: 0,
        cash: 0,
        interestRate: 0.06,
        taxRate: 0,
      }),
    [],
  );

  const leveredFirm = useMemo(
    () =>
      evaluateCapitalStructureMultiples({
        enterpriseValue: 1000,
        ebitda: 200,
        depreciation: 50,
        debt: firmDebt,
        cash: 0,
        interestRate: 0.06,
        taxRate: 0,
      }),
    [firmDebt],
  );

  return (
    <section className="sim-card" aria-label="四大估值倍数陷阱诊断与伴生变量实验室">
      <div className="sim-header">
        <div className="sim-title-group">
          <span className="sim-eyebrow">INTERACTIVE LAB 08 · RELATIVE MULTIPLES &amp; COMPANION VARIABLES</span>
          <h3 className="sim-title">相对估值倍数排雷诊所：PE / PB / PS / EV-EBITDA</h3>
        </div>
        <div className="pill-group" role="tablist" aria-label="倍数实验室视图切换">
          <button
            type="button"
            role="tab"
            aria-selected={viewTab === 'clinic'}
            className={`pill-btn ${viewTab === 'clinic' ? 'active' : ''}`}
            onClick={() => setViewTab('clinic')}
          >
            <Filter size={14} style={{ verticalAlign: '-2px', marginRight: '0.3rem' }} />
            4 家候选公司排雷诊所
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={viewTab === 'theory'}
            className={`pill-btn ${viewTab === 'theory' ? 'active' : ''}`}
            onClick={() => setViewTab('theory')}
          >
            <Layers size={14} style={{ verticalAlign: '-2px', marginRight: '0.3rem' }} />
            伴生变量 · PEG · 资本结构
          </button>
        </div>
      </div>

      <div className="sim-body">
        {viewTab === 'clinic' ? (
          <>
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
              先同时点亮「1. 开启中周期正常化盈利」与「2. 扣除维护性 CapEx（修补 EBITDA）」两面透视镜，观察海运 A、电商 B 与卡车 C 的倍数如何原地翻倍露馅，再「标记为陷阱」并选中真正低估的精密仪器 D！
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.55rem', alignItems: 'center' }}>
              <span style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--ink-muted)' }}>打开排雷透视镜：</span>
              <button
                type="button"
                className={`toggle-chip ${useNormalizedBasis ? 'positive-on' : ''}`}
                onClick={() => setUseNormalizedBasis((v) => !v)}
              >
                <Eye size={13} />
                <span>{useNormalizedBasis ? '已开启：中周期正常化盈利透视' : '1. 开启中周期正常化盈利'}</span>
              </button>
              <button
                type="button"
                className={`toggle-chip ${deductMaintCapex ? 'positive-on' : ''}`}
                onClick={() => setDeductMaintCapex((v) => !v)}
              >
                <Scale size={13} />
                <span>{deductMaintCapex ? '已开启：扣除维护性 CapEx' : '2. 扣除维护性 CapEx（修补 EBITDA）'}</span>
              </button>
            </div>

            <div className="compare-grid" style={{ margin: 0 }}>
              {MULTIPLE_TRAP_CANDIDATES.map((cand) => {
                const isSelected = selectedCandidateId === cand.id;
                const isFlagged = flaggedTrapIds.includes(cand.id);
                return (
                  <div
                    key={cand.id}
                    className="compare-card"
                    style={{
                      borderColor: isSelected
                        ? 'var(--accent-primary)'
                        : isFlagged
                          ? 'var(--accent-warning-border)'
                          : 'var(--border-subtle)',
                      background: isSelected ? 'var(--accent-primary-soft)' : 'var(--bg-surface)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.55rem',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.4rem', flexWrap: 'wrap' }}>
                      <div>
                        <strong style={{ fontSize: '0.94rem', color: 'var(--ink-primary)' }}>{cand.name}</strong>
                        <div style={{ fontSize: '0.74rem', color: 'var(--ink-muted)' }}>{cand.sector}</div>
                      </div>
                      <span className="badge badge-info">{cand.headlineTag}</span>
                    </div>

                    <div
                      className="mono"
                      style={{
                        fontSize: '0.79rem',
                        display: 'grid',
                        gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                        gap: '0.3rem 0.6rem',
                        background: 'var(--bg-subtle)',
                        padding: '0.55rem 0.7rem',
                        borderRadius: 'var(--radius-sm)',
                      }}
                    >
                      <span>
                        P/E: <strong>{useNormalizedBasis ? `${cand.normalizedPe.toFixed(1)}x (常态)` : `${cand.headlinePe.toFixed(1)}x (表面)`}</strong>
                      </span>
                      <span>
                        P/S: <strong>{cand.psRatio.toFixed(2)}x</strong> (净利率 {(cand.netMargin * 100).toFixed(1)}%)
                      </span>
                      <span>
                        P/B: <strong>{cand.pbRatio.toFixed(2)}x</strong> (ROE {(cand.roe * 100).toFixed(1)}%)
                      </span>
                      <span>
                        {deductMaintCapex ? 'EV/(EBITDA−CapEx): ' : 'EV/EBITDA: '}
                        <strong>
                          {deductMaintCapex
                            ? `${cand.capexAdjustedEvMultiple.toFixed(1)}x`
                            : `${cand.headlineEvEbitda.toFixed(1)}x`}
                        </strong>
                      </span>
                    </div>

                    {(useNormalizedBasis || deductMaintCapex) && (
                      <div style={{ fontSize: '0.78rem', color: 'var(--ink-secondary)', lineHeight: 1.5 }}>
                        <strong>透视真相：</strong>
                        ROIC <code>{(cand.roic * 100).toFixed(1)}%</code> vs WACC <code>{(cand.wacc * 100).toFixed(1)}%</code> ·{' '}
                        {useNormalizedBasis ? `常态 EV/EBIT = ${cand.normalizedEvEbit.toFixed(1)}x` : ''}
                        {deductMaintCapex ? ` · 维护CapEx占EBITDA ${((cand.maintenanceCapex / cand.ebitda) * 100).toFixed(0)}%` : ''}
                      </div>
                    )}

                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', marginTop: 'auto', paddingTop: '0.25rem' }}>
                      <button
                        type="button"
                        className={`btn btn-sm ${isSelected ? 'btn-primary' : 'btn-secondary'}`}
                        onClick={() => setSelectedCandidateId(cand.id)}
                      >
                        <CheckCircle2 size={13} />
                        <span>{isSelected ? '已选为真价值标的' : '选为真价值标的'}</span>
                      </button>
                      <button
                        type="button"
                        className={`btn btn-sm ${isFlagged ? 'btn-primary' : 'btn-ghost'}`}
                        style={
                          isFlagged
                            ? { background: 'var(--accent-warning)', color: 'var(--badge-solid-fg)' }
                            : undefined
                        }
                        onClick={() => toggleTrapFlag(cand.id)}
                      >
                        <AlertTriangle size={13} />
                        <span>{isFlagged ? '已标记为陷阱' : '标记为陷阱'}</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="chart-frame">
              <div style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--ink-muted)', marginBottom: '0.35rem' }}>
                图 A · 倍数透视对比（
                {useNormalizedBasis && deductMaintCapex
                  ? '中周期正常化 EV/EBIT（穿透周期峰值与 CapEx 折旧幻觉）'
                  : useNormalizedBasis
                    ? '中周期正常化 P/E（穿透周期峰值盈利）'
                    : deductMaintCapex
                      ? '扣除维护 CapEx 后 EV/(EBITDA-CapEx)'
                      : '表面当期 P/E（未做周期与 CapEx 调整）'}
                ）
              </div>
              <BarChartSvg
                items={comparisonBars}
                height={215}
                yFormat={(v) => `${v.toFixed(0)}x`}
                ariaLabel="四家候选公司表面倍数与排雷调整后倍数对比"
              />
            </div>

            <div className="sim-insight">
              <strong>当前选中标的诊断（{challengeEval.selectedCandidate.name}）：</strong>
              {challengeEval.selectedCandidate.trapReason}
            </div>
          </>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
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
              拖动 1 号区的「净利率」与「再投资占 EBITDA 比例」，直观感受 P/S 和 EV/EBITDA 的伴生约束；再看 2 号区无泡沫合理 <code>PEG = 1.94</code> 与 3 号区借债如何扭曲 P/E 却不改变 EV/EBITDA！
            </div>

            {/* Part A: Justified Multiples & Companion Variables */}
            <div className="compare-card">
              <h4 style={{ fontSize: '0.95rem', marginBottom: '0.45rem', color: 'var(--accent-primary)' }}>
                1. 从 DCF 导出的四大合理倍数与伴生变量（Justified P/S ≡ NetMargin × Justified P/E）
              </h4>
              <div className="sim-controls-grid">
                <SliderControl
                  id="sim08-nm"
                  label="净利率 Net Margin（P/S 伴生变量）"
                  value={netMargin}
                  min={0.01}
                  max={0.3}
                  step={0.01}
                  formatValue={(v) => `${(v * 100).toFixed(0)}%`}
                  onChange={setNetMargin}
                />
                <SliderControl
                  id="sim08-roe"
                  label="净资产收益率 ROE（P/B 伴生变量）"
                  value={roe}
                  min={0.04}
                  max={0.35}
                  step={0.01}
                  formatValue={(v) => `${(v * 100).toFixed(0)}%`}
                  onChange={setRoe}
                />
                <SliderControl
                  id="sim08-g"
                  label="稳态增长率 g"
                  value={growthRate}
                  min={0.01}
                  max={0.06}
                  step={0.005}
                  formatValue={(v) => `${(v * 100).toFixed(1)}%`}
                  onChange={setGrowthRate}
                />
                <SliderControl
                  id="sim08-ke"
                  label="股权成本 Ke"
                  value={costOfEquity}
                  min={0.06}
                  max={0.14}
                  step={0.005}
                  formatValue={(v) => `${(v * 100).toFixed(1)}%`}
                  onChange={setCostOfEquity}
                />
                <SliderControl
                  id="sim08-reinv"
                  label="再投资占 EBITDA 比例（Ryder 陷阱开关）"
                  value={reinvToEbitda}
                  min={0.05}
                  max={0.75}
                  step={0.05}
                  formatValue={(v) => `${(v * 100).toFixed(0)}%`}
                  helpText="重资产卡车/航空占比高达 75%，大幅压低合理 EV/EBITDA"
                  onChange={setReinvToEbitda}
                />
              </div>

              <div className="sim-metrics-grid" style={{ marginTop: '0.75rem' }}>
                <MetricCard
                  label="合理 P/E"
                  value={justified.valid && justified.justifiedPe !== null ? `${justified.justifiedPe.toFixed(1)}x` : '奇异'}
                  hint={`派息率 ${(justified.effectivePayoutRatio * 100).toFixed(0)}%`}
                />
                <MetricCard
                  label="合理 P/B"
                  value={justified.valid && justified.justifiedPb !== null ? `${justified.justifiedPb.toFixed(2)}x` : '奇异'}
                  hint="(ROE − g) / (Ke − g)"
                  tone={roe > costOfEquity ? 'positive' : 'warning'}
                />
                <MetricCard
                  label="合理 P/S"
                  value={justified.valid && justified.justifiedPs !== null ? `${justified.justifiedPs.toFixed(2)}x` : '奇异'}
                  hint="恒等于 NetMargin × 合理P/E"
                />
                <MetricCard
                  label="合理 EV/EBITDA"
                  value={
                    justified.valid && justified.justifiedEvToEbitda !== null
                      ? `${justified.justifiedEvToEbitda.toFixed(1)}x`
                      : '奇异'
                  }
                  hint={`EBITDA 转 FCFF 率 ${(justified.ebitdaToFcffMargin * 100).toFixed(0)}%`}
                  tone={justified.ebitdaToFcffMargin < 0.25 ? 'danger' : 'neutral'}
                />
              </div>
            </div>

            {/* Part B: Damodaran 2-Stage PEG = 1.94 & MM Capital Structure */}
            <div className="compare-grid" style={{ margin: 0 }}>
              <div className="compare-card">
                <h4 style={{ fontSize: '0.94rem', marginBottom: '0.45rem', color: 'var(--accent-warning)' }}>
                  2. 粉碎“PEG &lt; 1 就便宜”神话（Damodaran 两阶段模型）
                </h4>
                <div className="sim-controls-grid">
                  <SliderControl
                    id="sim08-peg-g1"
                    label="前 5 年高成长期增速 g₁"
                    value={pegHighGrowth}
                    min={0.08}
                    max={0.25}
                    step={0.01}
                    formatValue={(v) => `${(v * 100).toFixed(0)}%`}
                    onChange={setPegHighGrowth}
                  />
                  <SliderControl
                    id="sim08-peg-ke"
                    label="股权折现率 Ke"
                    value={pegKe}
                    min={0.05}
                    max={0.12}
                    step={0.005}
                    formatValue={(v) => `${(v * 100).toFixed(1)}%`}
                    onChange={setPegKe}
                  />
                </div>
                <div className="sim-insight" style={{ marginTop: '0.65rem' }}>
                  完全合理无泡沫的理论 PE = <strong>{twoStagePeg.justifiedPe?.toFixed(2) ?? '—'}x</strong>，对应理论{' '}
                  <strong>PEG = {twoStagePeg.justifiedPeg?.toFixed(2) ?? '—'}</strong>（Damodaran 基准：<code>g₁=15%, Ke=6.5% ⇒ PEG = 1.94</code>）。
                </div>
              </div>

              <div className="compare-card">
                <h4 style={{ fontSize: '0.94rem', marginBottom: '0.45rem', color: 'var(--accent-positive)' }}>
                  3. 为什么借债会扭曲 P/E，却改变不了 EV/EBITDA？
                </h4>
                <SliderControl
                  id="sim08-firm-debt"
                  label="给乙公司加上有息债务（与零负债甲公司经营完全相同）"
                  value={firmDebt}
                  min={0}
                  max={700}
                  step={50}
                  formatValue={(v) => `$${v}M (EV=$1,000M)`}
                  onChange={setFirmDebt}
                />
                <div className="sim-metrics-grid" style={{ marginTop: '0.65rem' }}>
                  <MetricCard
                    label="无债甲公司 P/E vs 有债乙公司 P/E"
                    value={`${unleveredFirm.peRatio?.toFixed(1)}x vs ${leveredFirm.peRatio?.toFixed(1) ?? '—'}x`}
                    hint="P/E 随债务剧烈变化"
                  />
                  <MetricCard
                    label="两者 EV/EBITDA"
                    value={`${unleveredFirm.evToEbitda.toFixed(1)}x ≡ ${leveredFirm.evToEbitda.toFixed(1)}x`}
                    hint={`Ryder 行业均 ${RYDER_TRUCKING_BENCHMARK.industryAvgEvToEbitda}x vs 表面 ${RYDER_TRUCKING_BENCHMARK.reportedEvToEbitda.toFixed(2)}x`}
                    tone="positive"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        <ChallengeCard
          courseSlug="financial-statements-101"
          lessonId="lesson-08-relative-multiples"
          challengeId="ch-08-avoid-cyclical-pe-trap"
          title="闯关任务：避开 4.8x 周期低 PE、0.45x 低 PS 与 2.9x 重资产陷阱"
          goal="同时打开「中周期正常化盈利」与「扣除维护性 CapEx」两个排雷透视镜，在 4 家公司里正确标记至少 2 家倍数陷阱（绝不误杀稳健股），并最终选中 ROIC > WACC 且真正低估的复利标的（精密仪器 D）。"
          isSolved={challengeEval.isSolved}
          hint="先点击顶部两个绿色透视镜开关！看看海运 A 在中周期下的常态 P/E、电商 B 仅 0.5% 的净利率、卡车 C 被维护 CapEx 吃掉 75% EBITDA 的惨状，用「标记为陷阱」揪出它们，再点「选为真价值标的」选中精密仪器 D。"
          insightSummary="低倍数从来不是安全的代名词！周期顶点的低 PE（海运 A）、零净利率的低 PS（电商 B）和烧钱换折旧的低 EV/EBITDA（卡车 C），都是把“伴生变量”藏在背后的估值陷阱。永远先问：这个倍数背后的 ROIC、利润率与可持续 CapEx 到底是多少？"
          checklist={challengeEval.checklist}
          progressLabel={challengeEval.progressLabel}
          onResetChallenge={handleResetChallenge}
        />
      </div>
    </section>
  );
}
