import { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, Eye, Layers, ShieldAlert } from 'lucide-react';
import {
  analyzeIncomeStatement,
  CLEAR_LAKE_INCOME_BENCHMARK,
  DISTORTED_PNL_PROFILES,
  evaluateL03StripFluffChallenge,
  INCOME_STATEMENT_PRESETS,
  type IncomeStatementInput,
} from '../math/incomeStatement';
import { ChallengeCard } from '../../../shell/ui/ChallengeCard';
import { MetricCard } from '../../../shell/ui/MetricCard';
import { SliderControl } from '../../../shell/ui/SliderControl';
import { BarChartSvg } from '../../../shell/ui/SvgChart';

type ModeTab = 'archetypes' | 'detective';
type ArchetypeKey = 'saas' | 'retail' | 'manufacturing';

function pct(v: number, digits = 1): string {
  return `${(v * 100).toFixed(digits)}%`;
}

export function Sim03IncomeAnatomy() {
  const [modeTab, setModeTab] = useState<ModeTab>('archetypes');
  const [archetype, setArchetype] = useState<ArchetypeKey>('saas');
  const [customInput, setCustomInput] = useState<IncomeStatementInput>(INCOME_STATEMENT_PRESETS.saas);

  // Detective tab state (Challenge ch-03-strip-one-time-fluff)
  const [strippedOneTimeGain, setStrippedOneTimeGain] = useState(false);
  const [strippedSbcAddBack, setStrippedSbcAddBack] = useState(false);
  const [reversedCapitalizedOpex, setReversedCapitalizedOpex] = useState(false);
  const [flaggedTrapIds, setFlaggedTrapIds] = useState<string[]>([]);
  const [selectedWinnerId, setSelectedWinnerId] = useState<string>('distorted-a');

  const selectArchetype = (key: ArchetypeKey) => {
    setArchetype(key);
    setCustomInput({ ...INCOME_STATEMENT_PRESETS[key] });
  };

  const anatomy = useMemo(() => analyzeIncomeStatement(customInput), [customInput]);
  const allPresets = useMemo(
    () => ({
      saas: analyzeIncomeStatement(INCOME_STATEMENT_PRESETS.saas),
      retail: analyzeIncomeStatement(INCOME_STATEMENT_PRESETS.retail),
      manufacturing: analyzeIncomeStatement(INCOME_STATEMENT_PRESETS.manufacturing),
    }),
    [],
  );

  const detectiveEvaluations = useMemo(() => {
    return DISTORTED_PNL_PROFILES.map((item) => {
      const base = analyzeIncomeStatement(item.profile);
      const rev = item.profile.revenue;
      const effectiveOneTime = strippedOneTimeGain ? 0 : item.profile.oneTimeGain;
      const effectiveCapDistortion = reversedCapitalizedOpex ? 0 : item.profile.capitalizedOpexDistortion;
      const effectiveAddBackSbc = strippedSbcAddBack ? false : item.profile.addBackSbcInAdjustedEbitda;

      const filtered = analyzeIncomeStatement({
        ...item.profile,
        oneTimeGain: effectiveOneTime,
        capitalizedOpexDistortion: effectiveCapDistortion,
        addBackSbcInAdjustedEbitda: effectiveAddBackSbc,
      });

      const shownEbitMargin = filtered.reportedGaapEbit / rev;
      const shownAdjEbitdaMargin = filtered.adjustedEbitda / rev;
      const shownNetMargin = filtered.reportedGaapNetIncome / rev;

      return {
        item,
        raw: base,
        filtered,
        shownEbitMargin,
        shownAdjEbitdaMargin,
        shownNetMargin,
      };
    });
  }, [strippedOneTimeGain, strippedSbcAddBack, reversedCapitalizedOpex]);

  const challengeEval = useMemo(
    () =>
      evaluateL03StripFluffChallenge({
        selectedWinnerId,
        flaggedTrapIds,
        strippedOneTimeGain,
        strippedSbcAddBack,
        reversedCapitalizedOpex,
      }),
    [selectedWinnerId, flaggedTrapIds, strippedOneTimeGain, strippedSbcAddBack, reversedCapitalizedOpex],
  );

  const toggleTrapFlag = (id: string) => {
    setFlaggedTrapIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleResetChallenge = () => {
    setModeTab('detective');
    setStrippedOneTimeGain(false);
    setStrippedSbcAddBack(false);
    setReversedCapitalizedOpex(false);
    setFlaggedTrapIds([]);
    setSelectedWinnerId('distorted-a');
  };

  return (
    <section className="sim-card" aria-label="商业模式利润结构对比与 Non-GAAP 排雷实验室">
      <div className="sim-header">
        <div className="sim-title-group">
          <span className="sim-eyebrow">INTERACTIVE LAB 03 · P&amp;L ANATOMY &amp; EBITDA ILLUSION</span>
          <h3 className="sim-title">利润表解剖台：商业模式对比 &amp; Adjusted EBITDA 排雷</h3>
        </div>
        <div className="pill-group" role="tablist" aria-label="实验室模式切换">
          <button
            type="button"
            role="tab"
            aria-selected={modeTab === 'archetypes'}
            className={`pill-btn ${modeTab === 'archetypes' ? 'active' : ''}`}
            onClick={() => setModeTab('archetypes')}
          >
            <Layers size={14} style={{ verticalAlign: '-2px', marginRight: '0.3rem' }} />
            SaaS vs 零售 vs 制造
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={modeTab === 'detective'}
            className={`pill-btn ${modeTab === 'detective' ? 'active' : ''}`}
            onClick={() => setModeTab('detective')}
          >
            <Eye size={14} style={{ verticalAlign: '-2px', marginRight: '0.3rem' }} />
            三家财报挤水分排雷闯关
          </button>
        </div>
      </div>

      <div className="sim-body">
        {modeTab === 'archetypes' ? (
          <>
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
              先依次点击「云端 SaaS」「仓储零售」「重资产制造」对比三类生意的毛利与费用结构，再拉高「维护性资本开支」和「一次性资产出售利得」，看柱状图里 <code>Adj-EBITDA</code> 与真实现金流的巨大鸿沟；最后切到右上角「三家财报挤水分排雷闯关」做闯关！
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'center' }}>
              <span style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--ink-muted)' }}>商业模式模板：</span>
              <div className="pill-group">
                {(['saas', 'retail', 'manufacturing'] as const).map((k) => (
                  <button
                    key={k}
                    type="button"
                    className={`pill-btn ${archetype === k ? 'active' : ''}`}
                    onClick={() => selectArchetype(k)}
                  >
                    {k === 'saas' ? '云端 SaaS' : k === 'retail' ? '仓储零售' : '重资产制造'}
                  </button>
                ))}
              </div>
            </div>

            <div className="sim-controls-grid">
              <SliderControl
                id="sim03-cogs"
                label="营业成本占比 (COGS %)"
                value={customInput.cogsPct}
                min={0.05}
                max={0.9}
                step={0.01}
                formatValue={(v) => pct(v, 0)}
                helpText={`对应毛利率 = ${pct(1 - customInput.cogsPct, 0)}`}
                onChange={(v) => setCustomInput((p) => ({ ...p, cogsPct: v }))}
              />
              <SliderControl
                id="sim03-sbc"
                label="股权激励费用 (SBC %)"
                value={customInput.sbcPct}
                min={0}
                max={0.25}
                step={0.01}
                formatValue={(v) => pct(v, 0)}
                helpText="用发行股份代发工资的真实股东稀释成本"
                onChange={(v) => setCustomInput((p) => ({ ...p, sbcPct: v }))}
              />
              <SliderControl
                id="sim03-capex"
                label="维护性资本开支 (Maintenance CapEx)"
                value={customInput.maintenanceCapex}
                min={0}
                max={160}
                step={5}
                formatValue={(v) => `${v} 万元`}
                helpText={`当前账面折旧 D&A = ${anatomy.daExpense.toFixed(0)} 万元`}
                onChange={(v) => setCustomInput((p) => ({ ...p, maintenanceCapex: v }))}
              />
              <SliderControl
                id="sim03-onetime"
                label="一次性资产出售利得"
                value={customInput.oneTimeGain}
                min={0}
                max={250}
                step={10}
                formatValue={(v) => `+${v} 万元`}
                helpText="今年卖楼/卖子公司赚的钱，明年不会再有"
                onChange={(v) => setCustomInput((p) => ({ ...p, oneTimeGain: v }))}
              />
              <SliderControl
                id="sim03-capopex"
                label="违规资本化日常费用（WorldCom 魔术）"
                value={customInput.capitalizedOpexDistortion}
                min={0}
                max={180}
                step={10}
                formatValue={(v) => `${v} 万元`}
                helpText="把本该进利润表的费用藏进资产负债表"
                onChange={(v) => setCustomInput((p) => ({ ...p, capitalizedOpexDistortion: v }))}
              />
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'center' }}>
              <button
                type="button"
                className={`toggle-chip ${customInput.addBackSbcInAdjustedEbitda ? 'danger-on' : 'positive-on'}`}
                onClick={() =>
                  setCustomInput((p) => ({
                    ...p,
                    addBackSbcInAdjustedEbitda: !p.addBackSbcInAdjustedEbitda,
                  }))
                }
              >
                <span>
                  {customInput.addBackSbcInAdjustedEbitda
                    ? '管理层口径：Adjusted EBITDA 加回 SBC（幻觉放大中）'
                    : '严谨口径：不加回 SBC（扣减股权激励成本）'}
                </span>
              </button>
            </div>

            <div className="sim-metrics-grid">
              <MetricCard
                label="毛利率 (Gross Margin)"
                value={pct(anatomy.grossMargin)}
                hint={`毛利 ${anatomy.grossProfit.toFixed(0)} / 营收 1000`}
                tone="neutral"
              />
              <MetricCard
                label="管理层 Adjusted EBITDA"
                value={anatomy.adjustedEbitda.toFixed(0)}
                hint={`比真实核心 EBIT 高出 +${(anatomy.adjustedEbitda - anatomy.trueCoreEbit).toFixed(0)}`}
                tone="warning"
              />
              <MetricCard
                label="真实核心 EBIT（挤水分后）"
                value={anatomy.trueCoreEbit.toFixed(0)}
                hint={`真实核心营业利润率 ${pct(anatomy.trueCoreEbitMargin)}`}
                tone={anatomy.trueCoreEbitMargin >= 0.12 ? 'positive' : anatomy.trueCoreEbitMargin <= 0 ? 'danger' : 'warning'}
              />
              <MetricCard
                label="近似无杠杆自由现金流"
                value={anatomy.trueUnleveredFcfApprox.toFixed(0)}
                hint={`EBITDA 与 FCF 幻觉差额 ${anatomy.ebitdaVsFcfIllusionGap.toFixed(0)}`}
                tone={anatomy.trueUnleveredFcfApprox > 0 ? 'positive' : 'danger'}
              />
            </div>

            <div className="chart-frame">
              <BarChartSvg
                height={240}
                items={[
                  { label: '毛利', value: anatomy.grossProfit, color: 'var(--accent-primary)' },
                  { label: 'Adj-EBITDA', value: anatomy.adjustedEbitda, color: 'var(--accent-warning)' },
                  { label: 'GAAP EBIT', value: anatomy.reportedGaapEbit, color: 'var(--accent-purple)' },
                  { label: '真实核心 EBIT', value: anatomy.trueCoreEbit, color: 'var(--accent-positive)' },
                  { label: '税后近似 FCF', value: anatomy.trueUnleveredFcfApprox, color: 'var(--ink-secondary)' },
                  { label: 'GAAP 净利', value: anatomy.reportedGaapNetIncome, color: anatomy.isFakeProfitTrap ? 'var(--accent-danger)' : 'var(--accent-primary)' },
                ]}
                yFormat={(v) => v.toFixed(0)}
                ariaLabel="同一家公司不同利润口径（Adj-EBITDA vs 核心 EBIT vs FCF）断层对比柱状图"
              />
            </div>

            {anatomy.isFakeProfitTrap && (
              <div
                role="alert"
                style={{
                  padding: '0.7rem 0.95rem',
                  borderRadius: 'var(--radius-md)',
                  background: 'var(--accent-danger-soft)',
                  border: '1px solid var(--accent-danger-border)',
                  color: 'var(--accent-danger)',
                  fontSize: '0.84rem',
                  display: 'flex',
                  gap: '0.55rem',
                  alignItems: 'flex-start',
                }}
              >
                <AlertTriangle size={17} style={{ flexShrink: 0, marginTop: '2px' }} />
                <div>
                  <strong>伪盈利陷阱触发！</strong>
                  GAAP 净利润表面为 +{anatomy.reportedGaapNetIncome.toFixed(0)}，但完全靠一次性卖资产或违规资本化撑场面——一旦扒掉外衣，主业其实在亏损！
                </div>
              </div>
            )}

            {/* 3 Archetypes Quick Benchmark Table */}
            <div className="data-table-wrap">
              <table className="data-table" style={{ fontSize: '0.82rem' }}>
                <thead>
                  <tr>
                    <th>商业模式基准（营收 = 1000）</th>
                    <th>毛利率</th>
                    <th>研发 + 销管</th>
                    <th>D&amp;A / CapEx</th>
                    <th>SBC 占比</th>
                    <th>真实核心 EBIT 率</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><strong>云端 SaaS</strong></td>
                    <td className="mono">{pct(allPresets.saas.grossMargin)}</td>
                    <td className="mono">51.0%</td>
                    <td className="mono">40 / 45</td>
                    <td className="mono">10.0%</td>
                    <td className="mono" style={{ fontWeight: 700 }}>{pct(allPresets.saas.trueCoreEbitMargin)}</td>
                  </tr>
                  <tr>
                    <td><strong>仓储会员零售</strong></td>
                    <td className="mono">{pct(allPresets.retail.grossMargin)}</td>
                    <td className="mono">9.5%</td>
                    <td className="mono">15 / 18</td>
                    <td className="mono">0.2%</td>
                    <td className="mono" style={{ fontWeight: 700 }}>{pct(allPresets.retail.trueCoreEbitMargin)}</td>
                  </tr>
                  <tr>
                    <td><strong>精密设备制造</strong></td>
                    <td className="mono">{pct(allPresets.manufacturing.grossMargin)}</td>
                    <td className="mono">17.0%</td>
                    <td className="mono">80 / 95</td>
                    <td className="mono">1.0%</td>
                    <td className="mono" style={{ fontWeight: 700 }}>{pct(allPresets.manufacturing.trueCoreEbitMargin)}</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p style={{ fontSize: '0.78rem', color: 'var(--ink-muted)', marginBottom: 0 }}>
              对照 OpenStax Clear Lake 利润表基准：总销售 ${CLEAR_LAKE_INCOME_BENCHMARK.grossSales.toLocaleString()} → 净销售 ${CLEAR_LAKE_INCOME_BENCHMARK.netSales.toLocaleString()} → 毛利 ${CLEAR_LAKE_INCOME_BENCHMARK.grossProfit.toLocaleString()} (50%) → EBIT ${CLEAR_LAKE_INCOME_BENCHMARK.operatingIncome.toLocaleString()} → 净利润 ${CLEAR_LAKE_INCOME_BENCHMARK.netIncome.toLocaleString()}。
            </p>
          </>
        ) : (
          /* Detective Mode for L03 Challenge */
          <>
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
              先点亮下方 3 个“挤水分”开关，观察甲、乙、丙三家公司营业利润率谁大跌、谁坚挺；第二步点击卡片下方的「标为假盈利陷阱」和「选为可持续冠军」完成排雷闯关！
            </div>

            <div
              style={{
                padding: '0.75rem 0.95rem',
                borderRadius: 'var(--radius-md)',
                background: 'var(--bg-subtle)',
                border: '1px solid var(--border-subtle)',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.6rem',
              }}
            >
              <div style={{ fontSize: '0.86rem', fontWeight: 700, color: 'var(--ink-primary)' }}>
                第一步：打开三大“利润挤水分”透视开关，还原三家公司的真实盈利成色
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                <button
                  type="button"
                  className={`toggle-chip ${strippedOneTimeGain ? 'positive-on' : ''}`}
                  onClick={() => setStrippedOneTimeGain((v) => !v)}
                >
                  <span>{strippedOneTimeGain ? '✓ 已剔除一次性卖资产利得' : '① 剔除一次性资产处置利得'}</span>
                </button>
                <button
                  type="button"
                  className={`toggle-chip ${strippedSbcAddBack ? 'positive-on' : ''}`}
                  onClick={() => setStrippedSbcAddBack((v) => !v)}
                >
                  <span>{strippedSbcAddBack ? '✓ 已禁止把 SBC 加回利润' : '② 还原 SBC 股权激励成本'}</span>
                </button>
                <button
                  type="button"
                  className={`toggle-chip ${reversedCapitalizedOpex ? 'positive-on' : ''}`}
                  onClick={() => setReversedCapitalizedOpex((v) => !v)}
                >
                  <span>{reversedCapitalizedOpex ? '✓ 已冲回违规资本化费用' : '③ 冲回被藏进资产的日常费用'}</span>
                </button>
              </div>
            </div>

            <div className="compare-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 245px), 1fr))' }}>
              {detectiveEvaluations.map(({ item, filtered, shownEbitMargin, shownAdjEbitdaMargin, shownNetMargin }) => {
                const id = item.profile.id;
                const isWinner = selectedWinnerId === id;
                const isFlagged = flaggedTrapIds.includes(id);

                return (
                  <div
                    key={id}
                    className="compare-card"
                    style={{
                      borderColor: isWinner
                        ? 'var(--accent-positive)'
                        : isFlagged
                          ? 'var(--accent-danger)'
                          : 'var(--border-subtle)',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      gap: '0.65rem',
                    }}
                  >
                    <div>
                      <h4 style={{ fontSize: '0.94rem', marginBottom: '0.4rem', color: 'var(--ink-primary)' }}>
                        {item.profile.name}
                      </h4>
                      <div className="data-table-wrap">
                        <table className="data-table" style={{ fontSize: '0.78rem' }}>
                          <tbody>
                            <tr>
                              <td>当前显示 GAAP 净利率</td>
                              <td className="mono" style={{ textAlign: 'right', fontWeight: 700 }}>{pct(shownNetMargin)}</td>
                            </tr>
                            <tr>
                              <td>当前显示 Adj-EBITDA 率</td>
                              <td className="mono" style={{ textAlign: 'right', fontWeight: 700 }}>{pct(shownAdjEbitdaMargin)}</td>
                            </tr>
                            <tr>
                              <td>当前显示营业利润率</td>
                              <td className="mono" style={{ textAlign: 'right', fontWeight: 700 }}>{pct(shownEbitMargin)}</td>
                            </tr>
                            <tr>
                              <td>一次性利得 / 资本化作弊</td>
                              <td className="mono" style={{ textAlign: 'right' }}>
                                {item.profile.oneTimeGain} / {item.profile.capitalizedOpexDistortion}
                              </td>
                            </tr>
                            <tr>
                              <td>SBC 占比 / 维护 CapEx</td>
                              <td className="mono" style={{ textAlign: 'right' }}>
                                {pct(item.profile.sbcPct, 0)} / {item.profile.maintenanceCapex}
                              </td>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                      {filtered.isFakeProfitTrap && (
                        <div style={{ marginTop: '0.45rem', fontSize: '0.76rem', color: 'var(--accent-danger)', fontWeight: 600 }}>
                          警报：纯靠一次性收益撑起正净利润，核心业务实为亏损！
                        </div>
                      )}
                    </div>

                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                      <button
                        type="button"
                        className={`btn btn-sm ${isFlagged ? 'btn-primary' : 'btn-secondary'}`}
                        style={isFlagged ? { background: 'var(--accent-danger)', color: 'var(--badge-solid-fg)' } : undefined}
                        onClick={() => toggleTrapFlag(id)}
                      >
                        <ShieldAlert size={13} />
                        <span>{isFlagged ? '已标记为排雷陷阱' : '标为假盈利陷阱'}</span>
                      </button>
                      <button
                        type="button"
                        className={`btn btn-sm ${isWinner ? 'btn-primary' : 'btn-secondary'}`}
                        onClick={() => setSelectedWinnerId(id)}
                      >
                        <CheckCircle2 size={13} />
                        <span>{isWinner ? '已选为真优等生' : '选为可持续冠军'}</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}

        <ChallengeCard
          courseSlug="financial-statements-101"
          lessonId="lesson-03-income-statement"
          challengeId="ch-03-strip-one-time-fluff"
          title="闯关任务：在“纸面利润王”与“Adj-EBITDA 魔术师”中找出唯一真金白银公司"
          goal="切换到「三家财报挤水分排雷闯关」标签，打开全部 3 个挤水分透视开关，精准把甲公司与乙公司标记为排雷陷阱（不误杀丙公司），并选出真实可持续核心营业利润率 ≥ 12% 的公司。"
          isSolved={challengeEval.isSolved}
          hint={
            modeTab !== 'detective'
              ? '请先点击实验室右上角的「三家财报挤水分排雷闯关」标签，打开三个透视开关后对比甲、乙、丙三家公司的真实核心营业利润率！'
              : '依次点亮上方 3 个挤水分开关，你会发现甲公司核心营业利润率跌成 -6.0%，乙公司跌成 +3.0%，唯有老老实实扣完研发和 SBC 的丙公司依然稳稳高达 15.0%！'
          }
          insightSummary="看利润表绝不能只看最后一行的 GAAP 净利润或管理层吹嘘的 Adjusted EBITDA！一次性的卖楼收益明年不会重演，违规资本化只是把费用藏进资产负债表，而股权激励 SBC 是用稀释老股东的股份在发工资——剥掉这三层妆容，真金白银的造血者才会浮出水面。"
          checklist={challengeEval.checklist}
          progressLabel={challengeEval.progressLabel}
          onResetChallenge={handleResetChallenge}
        />
      </div>
    </section>
  );
}
