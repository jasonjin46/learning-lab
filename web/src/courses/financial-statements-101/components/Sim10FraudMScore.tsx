import { useMemo, useState } from 'react';
import { AlertTriangle, FileSearch, Radar, ShieldAlert, ShieldCheck } from 'lucide-react';
import {
  BENEISH_MODEL_METADATA,
  BENEISH_THRESHOLD_MANIPULATION,
  BENEISH_THRESHOLD_STRICT,
  evaluateL10Challenge,
  FORENSIC_COMPANY_PRESETS,
  HISTORICAL_FORENSIC_CASES,
  L10_DEFAULT_CHALLENGE_INPUT,
  L10_DEFAULT_PROBE_INDICES,
  type BeneishIndices,
  type ForensicClassification,
} from '../math/fraudMScore';
import { ChallengeCard } from '../../../shell/ui/ChallengeCard';
import { MetricCard } from '../../../shell/ui/MetricCard';
import { SliderControl } from '../../../shell/ui/SliderControl';
import { BarChartSvg } from '../../../shell/ui/SvgChart';

type ViewTab = 'dossiers' | 'probe';

const CLASSIFICATION_OPTIONS: Array<{ value: ForensicClassification; label: string }> = [
  { value: 'accrual-manipulator', label: '应计造假/压货操纵' },
  { value: 'capex-distorted', label: '资本化扭曲/FCF失血' },
  { value: 'clean-growth', label: '稳健真成长（高含金量）' },
];

export function Sim10FraudMScore() {
  const [viewTab, setViewTab] = useState<ViewTab>('dossiers');

  const [classifications, setClassifications] = useState(L10_DEFAULT_CHALLENGE_INPUT.classifications);
  const [alertThreshold, setAlertThreshold] = useState(L10_DEFAULT_CHALLENGE_INPUT.alertThreshold);
  const [probeIndices, setProbeIndices] = useState<BeneishIndices>({
    ...L10_DEFAULT_PROBE_INDICES,
  });
  const [activeHistoricalId, setActiveHistoricalId] = useState<string | null>(null);

  const challengeEval = useMemo(
    () =>
      evaluateL10Challenge({
        classifications,
        alertThreshold,
        probeIndices,
      }),
    [classifications, alertThreshold, probeIndices],
  );

  const probeResult = challengeEval.probeResult;

  const setCompanyChoice = (
    key: 'alpha' | 'beta' | 'gamma',
    val: ForensicClassification,
  ) => {
    setClassifications((prev) => ({ ...prev, [key]: val }));
  };

  const updateProbeIndex = (key: keyof BeneishIndices, val: number) => {
    setActiveHistoricalId(null);
    setProbeIndices((prev) => ({ ...prev, [key]: val }));
  };

  const loadHistoricalIntoProbe = (caseId: string) => {
    const found = HISTORICAL_FORENSIC_CASES.find((c) => c.id === caseId);
    if (!found) return;
    setActiveHistoricalId(caseId);
    setProbeIndices({ ...found.mScoreWorkedExample.indices });
  };

  const handleResetChallenge = () => {
    setViewTab('dossiers');
    setClassifications({ ...L10_DEFAULT_CHALLENGE_INPUT.classifications });
    setAlertThreshold(L10_DEFAULT_CHALLENGE_INPUT.alertThreshold);
    setProbeIndices({ ...L10_DEFAULT_PROBE_INDICES });
    setActiveHistoricalId(null);
  };

  const contributionBars = useMemo(
    () =>
      probeResult.contributions.map((item) => ({
        label: item.key.toUpperCase(),
        value: item.contribution,
        color:
          item.key === 'tata' || item.key === 'dsri' || item.key === 'aqi' || item.key === 'sgi'
            ? item.redFlagTriggered
              ? 'var(--accent-danger)'
              : 'var(--accent-primary)'
            : 'var(--accent-warning)',
        subLabel: `${item.value.toFixed(2)}`,
      })),
    [probeResult.contributions],
  );

  const activeHistorical = HISTORICAL_FORENSIC_CASES.find((c) => c.id === activeHistoricalId);

  return (
    <section className="sim-card" aria-label="Beneish M-Score 财报排雷诊所与8因子探针">
      <div className="sim-header">
        <div className="sim-title-group">
          <span className="sim-eyebrow">INTERACTIVE LAB 10 · FORENSIC SCREENING &amp; BENEISH M-SCORE</span>
          <h3 className="sim-title">财报法务排雷台：三家匿名公司诊断 &amp; 8 因子雷达探针</h3>
        </div>
        <div className="pill-group" role="tablist" aria-label="排雷台模块切换">
          <button
            type="button"
            role="tab"
            aria-selected={viewTab === 'dossiers'}
            className={`pill-btn ${viewTab === 'dossiers' ? 'active' : ''}`}
            onClick={() => setViewTab('dossiers')}
          >
            <FileSearch size={14} style={{ verticalAlign: '-2px', marginRight: '0.3rem' }} />
            1. 三家公司法务体检
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={viewTab === 'probe'}
            className={`pill-btn ${viewTab === 'probe' ? 'active' : ''}`}
            onClick={() => setViewTab('probe')}
          >
            <Radar size={14} style={{ verticalAlign: '-2px', marginRight: '0.3rem' }} />
            2. 8 因子雷达与安然/瑞幸复盘
          </button>
        </div>
      </div>

      <div className="sim-body">
        {/* Source Honesty Banner */}
        <div
          style={{
            padding: '0.68rem 0.9rem',
            borderRadius: 'var(--radius-md)',
            background: 'var(--accent-warning-soft)',
            border: '1px solid var(--accent-warning-border)',
            color: 'var(--ink-primary)',
            fontSize: '0.8rem',
            lineHeight: 1.55,
          }}
        >
          <strong style={{ color: 'var(--accent-warning)' }}>来源诚实声明（{BENEISH_MODEL_METADATA.epistemicTag}）：</strong>
          {BENEISH_MODEL_METADATA.citationNote} 请勿将其当作绝对真理，造假方若同步伪造现金与费用（如瑞幸案），模型会出现盲区。
        </div>

        {viewTab === 'dossiers' ? (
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
              先拖动预警红线滑块到 <code>-2.22 ~ -1.78</code> 区间，做到“捕获 Alpha 且对 Gamma 零误杀”；再结合三家档案里的 DSRI/AQI/DEPI/TATA 与自由现金流 FCF，完成 3 项法务定性！
            </div>

            <div style={{ fontSize: '0.78rem', color: 'var(--ink-muted)', lineHeight: 1.5 }}>
              <strong>指标速查：</strong>
              <code>DSRI</code> 应收账款膨胀度 · <code>GMI</code> 毛利率恶化度 · <code>AQI</code> 软资产膨胀度 ·{' '}
              <code>DEPI</code> 折旧放缓度 · <code>TATA</code> 账面利润与现金流背离度（均越大越可疑）。
            </div>

            {/* Alert Threshold Calibration Slider */}
            <div className="compare-card" style={{ margin: 0 }}>
              <SliderControl
                id="sim10-threshold"
                label="校准你的法务预警红线（M-Score 超过该值即亮红灯）"
                value={alertThreshold}
                min={-2.8}
                max={-0.3}
                step={0.02}
                formatValue={(v) => v.toFixed(2)}
                helpText={`学界常见警戒区间 [${BENEISH_THRESHOLD_STRICT}, ${BENEISH_THRESHOLD_MANIPULATION}]：设太严（如 -2.60）会误杀好公司；设太松（如 -0.50）会放跑造假者！`}
                onChange={setAlertThreshold}
              />
              <div className="sim-metrics-grid" style={{ marginTop: '0.65rem' }}>
                <MetricCard
                  label="Alpha 捕获判定"
                  value={challengeEval.alphaCaughtByThreshold ? '成功捕获红灯' : '漏网放跑!'}
                  hint={`Alpha M-Score = ${FORENSIC_COMPANY_PRESETS[0].mScoreResult.mScore.toFixed(2)}`}
                  tone={challengeEval.alphaCaughtByThreshold ? 'positive' : 'danger'}
                />
                <MetricCard
                  label="Gamma 误杀检验"
                  value={challengeEval.gammaZeroFalsePositive ? '零误杀（安全）' : '误杀真成长!'}
                  hint={`Gamma M-Score = ${FORENSIC_COMPANY_PRESETS[2].mScoreResult.mScore.toFixed(2)}`}
                  tone={challengeEval.gammaZeroFalsePositive ? 'positive' : 'danger'}
                />
              </div>
            </div>

            {/* 3 Anonymous Company Dossiers */}
            <div className="compare-grid" style={{ margin: 0 }}>
              {FORENSIC_COMPANY_PRESETS.map((preset) => {
                const slotKey =
                  preset.id === 'company-alpha'
                    ? 'alpha'
                    : preset.id === 'company-beta'
                      ? 'beta'
                      : 'gamma';
                const chosen = classifications[slotKey];
                const triggeredByUser = preset.mScoreResult.mScore > alertThreshold;

                return (
                  <div
                    key={preset.id}
                    className="compare-card"
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.55rem',
                      borderColor: triggeredByUser ? 'var(--accent-danger-border)' : 'var(--border-subtle)',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap' }}>
                      <strong style={{ fontSize: '0.94rem' }}>{preset.name}</strong>
                      <span className={`badge ${triggeredByUser ? 'badge-warn' : 'badge-verified'}`}>
                        {triggeredByUser ? <ShieldAlert size={12} /> : <ShieldCheck size={12} />}
                        <span className="mono">M = {preset.mScoreResult.mScore.toFixed(2)}</span>
                      </span>
                    </div>

                    <p style={{ fontSize: '0.8rem', margin: 0, color: 'var(--ink-secondary)' }}>
                      {preset.anonymousLabel}
                    </p>

                    <div
                      className="mono"
                      style={{
                        fontSize: '0.76rem',
                        display: 'grid',
                        gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                        gap: '0.25rem 0.5rem',
                        background: 'var(--bg-subtle)',
                        padding: '0.5rem 0.65rem',
                        borderRadius: 'var(--radius-sm)',
                      }}
                    >
                      <span>DSRI: <strong>{preset.mScoreResult.indices.dsri.toFixed(2)}</strong></span>
                      <span>GMI: <strong>{preset.mScoreResult.indices.gmi.toFixed(2)}</strong></span>
                      <span>AQI: <strong>{preset.mScoreResult.indices.aqi.toFixed(2)}</strong></span>
                      <span>DEPI: <strong>{preset.mScoreResult.indices.depi.toFixed(2)}</strong></span>
                      <span>TATA: <strong>{preset.mScoreResult.indices.tata.toFixed(3)}</strong></span>
                      <span>FCF: <strong>${preset.fcfCurr.toFixed(0)}M</strong></span>
                    </div>

                    <ul style={{ margin: 0, paddingLeft: '1.1rem', fontSize: '0.78rem', color: 'var(--ink-secondary)' }}>
                      {preset.narrativeClues.map((clue, idx) => (
                        <li key={idx} style={{ marginBottom: '0.25rem' }}>{clue}</li>
                      ))}
                    </ul>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', marginTop: 'auto', paddingTop: '0.3rem' }}>
                      <span style={{ fontSize: '0.74rem', fontWeight: 600, color: 'var(--ink-muted)' }}>
                        你的法务判定：
                      </span>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
                        {CLASSIFICATION_OPTIONS.map((opt) => (
                          <button
                            key={opt.value}
                            type="button"
                            className={`btn btn-sm ${chosen === opt.value ? 'btn-primary' : 'btn-secondary'}`}
                            onClick={() => setCompanyChoice(slotKey, opt.value)}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                );
              })}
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
              先点上方「安然 Enron (2000–2001)」与「瑞幸咖啡盲区 (2020)」一键对比模型命中与盲区；再点「恢复探针初始值」，亲手拉高 <code>DSRI</code>（≥1.6）和 <code>TATA</code>（≥0.10）触发操纵警报！
            </div>

            {/* Historical Case Calibration Buttons */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', alignItems: 'center' }}>
              <span style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--ink-muted)' }}>一键载入历史案例：</span>
              <button
                type="button"
                className={`btn btn-sm ${activeHistoricalId === 'enron-2000' ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => loadHistoricalIntoProbe('enron-2000')}
              >
                安然 Enron (2000–2001)
              </button>
              <button
                type="button"
                className={`btn btn-sm ${activeHistoricalId === 'luckin-2020-blindspot' ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => loadHistoricalIntoProbe('luckin-2020-blindspot')}
              >
                瑞幸咖啡盲区 (2020)
              </button>
              <button
                type="button"
                className="btn btn-sm btn-ghost"
                onClick={() => {
                  setActiveHistoricalId(null);
                  setProbeIndices({ ...L10_DEFAULT_PROBE_INDICES });
                }}
              >
                恢复探针初始值
              </button>
            </div>

            {activeHistorical && (
              <div className="sim-insight">
                <strong>{activeHistorical.company}（{activeHistorical.period}）：</strong>
                {activeHistorical.lessonLearned}
              </div>
            )}

            <div className="sim-controls-grid">
              <SliderControl
                id="sim10-dsri"
                label="DSRI 应收账款天数指数"
                value={probeIndices.dsri}
                min={0.7}
                max={2.2}
                step={0.05}
                formatValue={(v) => v.toFixed(2)}
                helpText="> 1.30 警戒：应收增速远超营收（疑似渠道压货）"
                onChange={(v) => updateProbeIndex('dsri', v)}
              />
              <SliderControl
                id="sim10-tata"
                label="TATA 总应计项占总资产"
                value={probeIndices.tata}
                min={-0.1}
                max={0.2}
                step={0.01}
                formatValue={(v) => v.toFixed(2)}
                helpText="系数最高 (+4.679)！利润远高于经营现金流时急剧拉高风险"
                onChange={(v) => updateProbeIndex('tata', v)}
              />
              <SliderControl
                id="sim10-aqi"
                label="AQI 软资产/递延资产指数"
                value={probeIndices.aqi}
                min={0.7}
                max={2.2}
                step={0.05}
                formatValue={(v) => v.toFixed(2)}
                helpText="> 1.25 警戒：日常费用疑似被塞进递延或无形资产"
                onChange={(v) => updateProbeIndex('aqi', v)}
              />
              <SliderControl
                id="sim10-gmi"
                label="GMI 毛利率恶化指数"
                value={probeIndices.gmi}
                min={0.8}
                max={1.6}
                step={0.05}
                formatValue={(v) => v.toFixed(2)}
                helpText="去年毛利率 ÷ 今年毛利率，> 1 代表毛利下滑（造假动机增强）"
                onChange={(v) => updateProbeIndex('gmi', v)}
              />
              <SliderControl
                id="sim10-sgi"
                label="SGI 营收增长指数"
                value={probeIndices.sgi}
                min={0.8}
                max={2.2}
                step={0.05}
                formatValue={(v) => v.toFixed(2)}
                helpText="高增长企业常面临维持预期的巨大造假压力"
                onChange={(v) => updateProbeIndex('sgi', v)}
              />
              <SliderControl
                id="sim10-depi"
                label="DEPI 折旧放缓指数"
                value={probeIndices.depi}
                min={0.8}
                max={1.7}
                step={0.05}
                formatValue={(v) => v.toFixed(2)}
                helpText="> 1 代表公司拉长折旧年限人为调低折旧费"
                onChange={(v) => updateProbeIndex('depi', v)}
              />
            </div>

            <div className="sim-metrics-grid">
              <MetricCard
                label="探针实时 M-Score"
                value={probeResult.mScore.toFixed(2)}
                hint={`操纵警戒线 > ${BENEISH_THRESHOLD_MANIPULATION} | 严格观察 > ${BENEISH_THRESHOLD_STRICT}`}
                tone={
                  probeResult.exceedsManipulationCutoff
                    ? 'danger'
                    : probeResult.exceedsStrictWatch
                      ? 'warning'
                      : 'positive'
                }
              />
              <MetricCard
                label="风险等级判定"
                value={
                  probeResult.riskBand === 'high-manipulation-risk'
                    ? '高操纵风险'
                    : probeResult.riskBand === 'watch-zone'
                      ? '观察警戒区'
                      : '低风险健康'
                }
                hint={`最大推高风险因子：${probeResult.topRiskDriver.toUpperCase()}`}
                tone={
                  probeResult.riskBand === 'high-manipulation-risk'
                    ? 'danger'
                    : probeResult.riskBand === 'watch-zone'
                      ? 'warning'
                      : 'positive'
                }
              />
            </div>

            <div className="chart-frame">
              <div style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--ink-muted)', marginBottom: '0.35rem' }}>
                图 A · Beneish 8 因子各自对 M-Score 的边际贡献拆解（截距 = -4.84，总和 &gt; -1.78 即亮红灯）
              </div>
              <BarChartSvg
                items={contributionBars}
                height={215}
                yFormat={(v) => v.toFixed(2)}
                ariaLabel="Beneish M-Score八项财务指标贡献拆解柱状图"
              />
            </div>

            {activeHistoricalId === 'luckin-2020-blindspot' && (
              <div
                style={{
                  padding: '0.72rem 0.95rem',
                  borderRadius: 'var(--radius-md)',
                  background: 'var(--accent-danger-soft)',
                  border: '1px solid var(--accent-danger-border)',
                  color: 'var(--accent-danger)',
                  fontSize: '0.84rem',
                  display: 'flex',
                  gap: '0.5rem',
                }}
              >
                <AlertTriangle size={17} style={{ flexShrink: 0, marginTop: '2px' }} />
                <div>
                  <strong>为什么瑞幸式造假能骗过 M-Score？</strong>
                  因为 M-Score 擅长抓“把利润记在应收账款和软资产里”的应计造假；如果造假团伙伪造了虚假银行流水同时虚构广告支出（$310M 闭环造假），<code>DSRI</code> 和 <code>TATA</code> 在表上显得完全正常！必须依靠审计银行函证与第三方底稿查核。
                </div>
              </div>
            )}
          </div>
        )}

        <ChallengeCard
          courseSlug="financial-statements-101"
          lessonId="lesson-10-fraud-detection"
          challengeId="ch-10-audit-three-companies"
          title="闯关任务：完成三家匿名公司法务诊断 + 校准预警线 + 触发 8 因子雷达"
          goal="1) 在选项卡 1 中正确判定 Alpha、Beta、Gamma 三家公司的真实属性；2) 将预警红线校准在 [-2.22, -1.78] 之间做到捕获 Alpha 且不误杀 Gamma；3) 在选项卡 2 的 8 因子探针拉出 M-Score > -1.78 的操纵告警组合。"
          isSolved={challengeEval.isSolved}
          hint="先在选项卡 1 里对照每家公司的 DSRI、AQI、DEPI、TATA 和 FCF 完成 3 个分类选择，把预警红线滑块从 -0.50 调回 -1.85 或 -1.78；再切到选项卡 2 把 DSRI 推高到 1.6+、TATA 推高到 0.10+（或载入安然案例）触发操纵警报！"
          insightSummary="财报排雷没有一招鲜的“神谕公式”：Beneish M-Score 擅长在暴雷前捕获应收膨胀、折旧放缓与应计利润背离（如 Alpha 与安然），对资本化扭曲型（Beta）则必须叠加自由现金流（CapEx vs D&A）检验，而面对全链条现金造假（瑞幸式盲区）仍须回到 SEC 10-K 附注、审计师变更与银行独立函证。"
          checklist={challengeEval.checklist}
          progressLabel={challengeEval.progressLabel}
          onResetChallenge={handleResetChallenge}
        />
      </div>
    </section>
  );
}
