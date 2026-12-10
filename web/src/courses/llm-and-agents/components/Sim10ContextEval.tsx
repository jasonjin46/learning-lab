import { useMemo, useState } from 'react';
import { AlertTriangle, Boxes, FlaskConical, ShieldCheck, Sparkles } from 'lucide-react';
import {
  ANTHROPIC_2025_CONSTANTS,
  computePassAtK,
  type ArchitectureChoice,
  type L10ContextEvalInput,
} from '../math/contextEval';
import {
  createL10DefaultChallengeInput,
  evaluateL10Challenge,
  LLM_CHALLENGES,
} from '../math/challenges';
import { ChallengeCard } from '../../../shell/ui/ChallengeCard';
import { MetricCard } from '../../../shell/ui/MetricCard';
import { SliderControl } from '../../../shell/ui/SliderControl';
import { BarChartSvg, LineChartSvg, type ChartSeries } from '../../../shell/ui/SvgChart';

type SimTab = 'architecture' | 'eval';
type PresetId = 'dilemma' | 'linear-workflow' | 'clean-subagent' | 'custom';

const CHALLENGE_META = LLM_CHALLENGES.find(
  (c) => c.challengeId === 'ch-10-context-engineering-eval',
)!;

const ARCH_OPTIONS: Array<{
  id: ArchitectureChoice;
  label: string;
  desc: string;
}> = [
  {
    id: 'single-augmented-llm',
    label: '单次增强 LLM',
    desc: '单轮调用 + 工具/检索，极简高效',
  },
  {
    id: 'workflow-chaining-routing',
    label: '预定义 Workflow',
    desc: 'Chaining / Routing / Parallel，步骤可控',
  },
  {
    id: 'autonomous-agent',
    label: '单窗口自主 Agent',
    desc: '动态循环决策，适合中小探索',
  },
  {
    id: 'subagent-isolated',
    label: 'Sub-agent 上下文隔离',
    desc: `子代理独立探索，仅回传 ${ANTHROPIC_2025_CONSTANTS.subagentReturnTokensMin}–${ANTHROPIC_2025_CONSTANTS.subagentReturnTokensMax} tok 摘要`,
  },
  {
    id: 'heavy-multi-agent-chat',
    label: '多角色扮演群聊框架',
    desc: '拟人化互聊，延迟与成本爆炸（过度工程）',
  },
];

export function Sim10ContextEval() {
  const [tab, setTab] = useState<SimTab>('architecture');
  const [presetId, setPresetId] = useState<PresetId>('dilemma');
  const [input, setInput] = useState<L10ContextEvalInput>(() => createL10DefaultChallengeInput());

  const evaluation = useMemo(() => evaluateL10Challenge(input), [input]);
  const res = evaluation.result;

  const applyPreset = (id: Exclude<PresetId, 'custom'>) => {
    setPresetId(id);
    if (id === 'dilemma') {
      setInput(createL10DefaultChallengeInput());
      return;
    }
    if (id === 'linear-workflow') {
      setInput({
        taskStepsPredictable: true,
        requiresDeepExploration: false,
        selectedArchitecture: 'workflow-chaining-routing',
        contextBudgetLimit: 32000,
        systemPromptTokens: 1600,
        toolDefinitionsTokens: 2000,
        retrievedChunksTokens: 4500,
        historyTokens: 3200,
        enableCompactionAndJit: true,
        isolateSubagentOutputs: false,
        promptTuningIterationsOnDevSet: 10,
        useHeldOutEvalSet: true,
        useSemanticRubricJudge: true,
        passAtK: 3,
      });
      return;
    }
    setInput({
      taskStepsPredictable: false,
      requiresDeepExploration: true,
      selectedArchitecture: 'subagent-isolated',
      contextBudgetLimit: 32000,
      systemPromptTokens: 1800,
      toolDefinitionsTokens: 2400,
      retrievedChunksTokens: 5200,
      historyTokens: 8000,
      enableCompactionAndJit: true,
      isolateSubagentOutputs: true,
      promptTuningIterationsOnDevSet: 12,
      useHeldOutEvalSet: true,
      useSemanticRubricJudge: true,
      passAtK: 3,
    });
  };

  const updateField = <K extends keyof L10ContextEvalInput>(
    key: K,
    value: L10ContextEvalInput[K],
  ) => {
    setPresetId('custom');
    setInput((prev) => ({ ...prev, [key]: value }));
  };

  const evalBars = useMemo(
    () => [
      {
        label: '开发集表观分 (Dev)',
        value: Number(res.devSetApparentScorePct.toFixed(1)),
        color:
          res.generalizationGapPctPts > 10 ? 'var(--accent-warning)' : 'var(--accent-primary)',
        subLabel: `${input.promptTuningIterationsOnDevSet} 轮调优`,
      },
      {
        label: '留出集真实 pass@1',
        value: Number(res.heldOutScorePct.toFixed(1)),
        color: res.heldOutScorePct >= 82 ? 'var(--accent-positive)' : 'var(--accent-danger)',
        subLabel: input.useHeldOutEvalSet ? '独立盲测' : '未设留出集',
      },
      {
        label: `多试 pass@${input.passAtK}`,
        value: Number(res.passAtKProbPct.toFixed(1)),
        color: 'var(--accent-purple)',
        subLabel: `k=${input.passAtK} 次机会`,
      },
    ],
    [res, input.promptTuningIterationsOnDevSet, input.useHeldOutEvalSet, input.passAtK],
  );

  const passKSeries: ChartSeries[] = useMemo(() => {
    const ks = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    return [
      {
        id: 'pass-at-k',
        label: '1 − (1 − p)^k 至少成功一次概率 (%)',
        color: 'var(--accent-positive)',
        values: ks.map((k) => computePassAtK(res.heldOutSinglePassProb, k) * 100),
        strokeWidth: 2.6,
      },
    ];
  }, [res.heldOutSinglePassProb]);

  const budgetSegments = [
    {
      label: 'System 系统提示',
      tokens: input.systemPromptTokens,
      color: 'var(--accent-primary)',
    },
    {
      label: 'Tools 工具定义',
      tokens: res.effectiveToolDefinitionsTokens,
      color: 'var(--accent-purple)',
    },
    {
      label: 'Retrieved 检索文档',
      tokens: res.effectiveRetrievedTokens,
      color: 'var(--accent-warning)',
    },
    {
      label: 'History/Sub 对话与子代理',
      tokens: res.effectiveHistoryTokens,
      color: 'var(--accent-positive)',
    },
  ];

  const archNameMap = Object.fromEntries(ARCH_OPTIONS.map((a) => [a.id, a.label]));

  return (
    <section className="sim-card" aria-label="上下文工程、架构选型与 Eval 评测实验室">
      <div className="sim-header">
        <div className="sim-title-group">
          <span className="sim-eyebrow">INTERACTIVE LAB 10 · CONTEXT ENGINEERING &amp; EVAL</span>
          <h3 className="sim-title">架构选型、上下文预算 &amp; Eval 过拟合实验室</h3>
        </div>

        <div className="pill-group" role="tablist" aria-label="视图切换">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'architecture'}
            className={`pill-btn ${tab === 'architecture' ? 'active' : ''}`}
            onClick={() => setTab('architecture')}
          >
            <Boxes size={14} style={{ verticalAlign: '-2px', marginRight: '0.3rem' }} />
            架构与上下文预算
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'eval'}
            className={`pill-btn ${tab === 'eval' ? 'active' : ''}`}
            onClick={() => setTab('eval')}
          >
            <FlaskConical size={14} style={{ verticalAlign: '-2px', marginRight: '0.3rem' }} />
            Eval 过拟合与 pass@k
          </button>
        </div>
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
          {tab === 'architecture' ? (
            <>
              默认困境用“多角色扮演群聊框架”硬扛深度探索，把注意力窗口挤爆到 <code>110.9%</code>！先点击选用「Sub-agent 上下文隔离」，打开「开启 Compaction + JiT 按需加载」与「Sub-agent 仅回传 1.5K 浓缩摘要」把占用压至 <code>≤ 55%</code>，再切到右上角「Eval 过拟合与 pass@k」页签继续通关。
            </>
          ) : (
            <>
              当前开发集调了 <code>{input.promptTuningIterationsOnDevSet} 轮</code> 看似分高，真实留出集（Held-out）却严重拉垮！依次打开下方「启用独立留出集 Held-out（不参与调参）」与「启用语义裁判（解决 EM 字面误杀）」，把泛化落差压进 <code>≤ 6 pts</code> 并观察 <code>pass@k</code> 曲线。
            </>
          )}
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', alignItems: 'center' }}>
          <span style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--ink-muted)' }}>
            工程方案预设：
          </span>
          <button
            type="button"
            className={`btn btn-sm ${presetId === 'dilemma' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => applyPreset('dilemma')}
          >
            群聊过度工程+过拟合（默认）
          </button>
          <button
            type="button"
            className={`btn btn-sm ${presetId === 'linear-workflow' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => applyPreset('linear-workflow')}
          >
            可预测流程（Workflow 最优）
          </button>
          <button
            type="button"
            className={`btn btn-sm ${presetId === 'clean-subagent' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => applyPreset('clean-subagent')}
          >
            Sub-agent 隔离 + 严格 Eval
          </button>
        </div>

        {/* Always-visible live telemetry */}
        <div className="sim-metrics-grid">
          <MetricCard
            label="注意力预算占用率"
            value={`${res.budgetUtilizationPct.toFixed(1)}%`}
            hint={`${res.totalUsedTokens.toLocaleString()} / ${input.contextBudgetLimit.toLocaleString()} tok（目标 ≤ 55%）`}
            tone={
              res.contextRotRisk === 'low' && res.budgetUtilizationPct <= 55
                ? 'positive'
                : res.contextRotRisk === 'severe'
                  ? 'danger'
                  : 'warning'
            }
          />
          <MetricCard
            label="留出集真实 pass@1"
            value={`${res.heldOutScorePct.toFixed(1)}%`}
            hint={`开发集表观 ${res.devSetApparentScorePct.toFixed(1)}%`}
            tone={res.heldOutScorePct >= 82 ? 'positive' : 'danger'}
          />
          <MetricCard
            label="泛化落差 (Dev − 留出)"
            value={`${res.generalizationGapPctPts.toFixed(1)} pts`}
            hint={res.generalizationGapPctPts <= 6 ? '泛化健康 (≤ 6 pts)' : '严重刷榜过拟合！'}
            tone={res.generalizationGapPctPts <= 6 ? 'positive' : 'danger'}
          />
          <MetricCard
            label="推荐架构 & 成本倍率"
            value={`${res.costMultiplier.toFixed(2)}x 成本`}
            hint={`系统推荐：${archNameMap[res.recommendedArchitecture]}`}
            tone={res.architectureMismatchPenalty === 0 ? 'positive' : 'warning'}
          />
        </div>

        {tab === 'architecture' ? (
          <>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.55rem' }}>
              <button
                type="button"
                className={`toggle-chip ${input.taskStepsPredictable ? 'on' : ''}`}
                aria-pressed={input.taskStepsPredictable}
                onClick={() => updateField('taskStepsPredictable', !input.taskStepsPredictable)}
              >
                <span>任务步骤可预先确定（当前：{input.taskStepsPredictable ? '是' : '否'}）</span>
              </button>
              <button
                type="button"
                className={`toggle-chip ${input.requiresDeepExploration ? 'on' : ''}`}
                aria-pressed={input.requiresDeepExploration}
                onClick={() =>
                  updateField('requiresDeepExploration', !input.requiresDeepExploration)
                }
              >
                <span>需要海量工具探索 &gt;20K tok（当前：{input.requiresDeepExploration ? '是' : '否'}）</span>
              </button>
              <button
                type="button"
                className={`toggle-chip ${input.enableCompactionAndJit ? 'positive-on' : ''}`}
                aria-pressed={input.enableCompactionAndJit}
                onClick={() => updateField('enableCompactionAndJit', !input.enableCompactionAndJit)}
              >
                <Sparkles size={14} />
                <span>开启 Compaction + JiT 按需加载</span>
              </button>
              <button
                type="button"
                className={`toggle-chip ${input.isolateSubagentOutputs ? 'positive-on' : ''}`}
                aria-pressed={input.isolateSubagentOutputs}
                onClick={() => updateField('isolateSubagentOutputs', !input.isolateSubagentOutputs)}
              >
                <ShieldCheck size={14} />
                <span>Sub-agent 仅回传 1.5K 浓缩摘要</span>
              </button>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 170px), 1fr))',
                gap: '0.5rem',
              }}
            >
              {ARCH_OPTIONS.map((opt) => {
                const selected = input.selectedArchitecture === opt.id;
                const isRec = res.recommendedArchitecture === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => updateField('selectedArchitecture', opt.id)}
                    style={{
                      textAlign: 'left',
                      padding: '0.62rem 0.72rem',
                      borderRadius: 'var(--radius-sm)',
                      border: selected
                        ? '2px solid var(--accent-primary)'
                        : '1px solid var(--border-subtle)',
                      background: selected ? 'var(--accent-primary-soft)' : 'var(--bg-page)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.25rem',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.25rem', alignItems: 'center' }}>
                      <strong style={{ fontSize: '0.8rem', color: 'var(--ink-primary)' }}>
                        {opt.label}
                      </strong>
                      {isRec && <span className="badge badge-verified">推荐</span>}
                    </div>
                    <span style={{ fontSize: '0.73rem', color: 'var(--ink-muted)', lineHeight: 1.35 }}>
                      {opt.desc}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Stacked Context Window Budget Bar */}
            <div
              style={{
                background: 'var(--bg-subtle)',
                border: '1px solid var(--border-subtle)',
                borderRadius: 'var(--radius-md)',
                padding: '0.85rem 1rem',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.5rem',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: '0.4rem',
                  fontSize: '0.78rem',
                  fontWeight: 600,
                }}
              >
                <span>主动注意力预算分配（上限 {input.contextBudgetLimit.toLocaleString()} tokens）</span>
                <span
                  className="mono"
                  style={{
                    color:
                      res.budgetUtilizationPct <= 55
                        ? 'var(--accent-positive)'
                        : res.budgetUtilizationPct > 80
                          ? 'var(--accent-danger)'
                          : 'var(--accent-warning)',
                  }}
                >
                  已用 {res.totalUsedTokens.toLocaleString()} ({res.budgetUtilizationPct.toFixed(1)}%)
                </span>
              </div>
              <div
                style={{
                  width: '100%',
                  height: '20px',
                  background: 'var(--bg-surface)',
                  border: '1px solid var(--border-strong)',
                  borderRadius: '999px',
                  overflow: 'hidden',
                  display: 'flex',
                }}
              >
                {budgetSegments.map((seg) => {
                  const pct = Math.min(100, (seg.tokens / input.contextBudgetLimit) * 100);
                  return (
                    <div
                      key={seg.label}
                      title={`${seg.label}: ${seg.tokens} tokens`}
                      style={{
                        width: `${pct}%`,
                        background: seg.color,
                        height: '100%',
                      }}
                    />
                  );
                })}
              </div>
              <div className="chart-legend" style={{ marginTop: '0.1rem' }}>
                {budgetSegments.map((seg) => (
                  <span key={seg.label} className="legend-item">
                    <span className="legend-swatch" style={{ background: seg.color }} />
                    {seg.label}: {seg.tokens.toLocaleString()} tok
                  </span>
                ))}
              </div>
            </div>

            <div className="sim-controls-grid">
              <SliderControl
                id="sim10-sys"
                label="System Prompt 长度"
                value={input.systemPromptTokens}
                min={600}
                max={6000}
                step={100}
                formatValue={(v) => `${v} tok`}
                helpText="保持“金发姑娘”恰当高度（不长不短刚好够用）：避免面面俱到写成巨型手册"
                onChange={(v) => updateField('systemPromptTokens', v)}
              />
              <SliderControl
                id="sim10-tools"
                label="工具 Schema 定义总长"
                value={input.toolDefinitionsTokens}
                min={800}
                max={10000}
                step={200}
                formatValue={(v) => `${v} tok`}
                helpText="开启 Compaction + JiT 可按需懒加载削减 55%"
                onChange={(v) => updateField('toolDefinitionsTokens', v)}
              />
              <SliderControl
                id="sim10-chunks"
                label="预加载检索文档"
                value={input.retrievedChunksTokens}
                min={1000}
                max={15000}
                step={100}
                formatValue={(v) => `${v} tok`}
                helpText="精简重复冗余切片，只喂高信噪比证据"
                onChange={(v) => updateField('retrievedChunksTokens', v)}
              />
              <SliderControl
                id="sim10-history"
                label="原始对话与工具日志"
                value={input.historyTokens}
                min={1000}
                max={15000}
                step={100}
                formatValue={(v) => `${v} tok`}
                helpText="Sub-agent 隔离模式下自动压缩至 ≤ 1,600 tok 摘要"
                onChange={(v) => updateField('historyTokens', v)}
              />
            </div>
          </>
        ) : (
          <>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.55rem' }}>
              <button
                type="button"
                className={`toggle-chip ${input.useHeldOutEvalSet ? 'positive-on' : 'danger-on'}`}
                aria-pressed={input.useHeldOutEvalSet}
                onClick={() => updateField('useHeldOutEvalSet', !input.useHeldOutEvalSet)}
              >
                <ShieldCheck size={14} />
                <span>启用独立留出集 Held-out（不参与调参）</span>
              </button>
              <button
                type="button"
                className={`toggle-chip ${input.useSemanticRubricJudge ? 'positive-on' : 'danger-on'}`}
                aria-pressed={input.useSemanticRubricJudge}
                onClick={() => updateField('useSemanticRubricJudge', !input.useSemanticRubricJudge)}
              >
                <FlaskConical size={14} />
                <span>启用语义裁判（解决 EM 字面误杀）</span>
              </button>
            </div>

            <div className="sim-controls-grid">
              <SliderControl
                id="sim10-iters"
                label="针对开发集的 Prompt 调参次数"
                value={input.promptTuningIterationsOnDevSet}
                min={0}
                max={40}
                step={1}
                formatValue={(v) => `${v} 轮`}
                helpText="没有留出集时，调参越久越容易对少量样本过拟合"
                onChange={(v) => updateField('promptTuningIterationsOnDevSet', v)}
              />
              <SliderControl
                id="sim10-passk"
                label="多次采样预算 k (pass@k)"
                value={input.passAtK}
                min={1}
                max={10}
                step={1}
                formatValue={(v) => `k = ${v}`}
                helpText="pass@k = 1 − (1 − p)^k：允许模型尝试 k 次至少对一次"
                onChange={(v) => updateField('passAtK', v)}
              />
            </div>

            <div className="compare-grid" style={{ margin: 0 }}>
              <div className="chart-frame" style={{ margin: 0 }}>
                <div
                  style={{
                    fontSize: '0.78rem',
                    fontWeight: 600,
                    color: 'var(--ink-muted)',
                    marginBottom: '0.35rem',
                  }}
                >
                  图 A · 开发集虚高 vs 留出集真实表现
                </div>
                <BarChartSvg
                  items={evalBars}
                  width={420}
                  height={225}
                  yFormat={(v) => `${v.toFixed(0)}%`}
                  ariaLabel="开发集与留出集评测对比"
                />
              </div>

              <div className="chart-frame" style={{ margin: 0 }}>
                <div
                  style={{
                    fontSize: '0.78rem',
                    fontWeight: 600,
                    color: 'var(--ink-muted)',
                    marginBottom: '0.35rem',
                  }}
                >
                  图 B · pass@k 成功概率曲线 (k = 1..10)
                </div>
                <LineChartSvg
                  series={passKSeries}
                  width={420}
                  height={225}
                  yMin={20}
                  yMax={102}
                  horizontalGuides={[
                    { y: 82, label: '单次 pass@1 达标线 (82%)', color: 'var(--accent-primary)', dashed: true },
                  ]}
                  xLabels={(idx) => `k=${idx + 1}`}
                  yFormat={(v) => `${v.toFixed(0)}%`}
                  ariaLabel="pass@k随尝试次数k增长的曲线"
                />
              </div>
            </div>
          </>
        )}

        {res.generalizationGapPctPts > 10 && (
          <div
            role="alert"
            style={{
              padding: '0.72rem 0.95rem',
              borderRadius: 'var(--radius-md)',
              background: 'var(--accent-warning-soft)',
              border: '1px solid var(--accent-warning-border)',
              color: 'var(--accent-warning)',
              fontSize: '0.84rem',
              display: 'flex',
              gap: '0.55rem',
              alignItems: 'flex-start',
            }}
          >
            <AlertTriangle size={17} style={{ flexShrink: 0, marginTop: '2px' }} />
            <div>
              <strong>Eval 过拟合警报：</strong>
              开发集看似 <code>{res.devSetApparentScorePct.toFixed(1)}%</code>，留出集实际只有{' '}
              <code>{res.heldOutScorePct.toFixed(1)}%</code>（落差{' '}
              <code>{res.generalizationGapPctPts.toFixed(1)} 个百分点</code>）！请切到「Eval 过拟合与 pass@k」标签页启用独立留出集与语义裁判。
            </div>
          </div>
        )}

        <ChallengeCard
          courseSlug="llm-and-agents"
          lessonId={CHALLENGE_META.lessonId}
          challengeId={CHALLENGE_META.challengeId}
          title={CHALLENGE_META.title}
          goal={CHALLENGE_META.goal}
          isSolved={evaluation.isSolved}
          hint={CHALLENGE_META.hint}
          insightSummary={CHALLENGE_META.insightSummary}
          checklist={evaluation.checklist}
          progressLabel={evaluation.progressLabel}
          onResetChallenge={() => applyPreset('dilemma')}
        />
      </div>
    </section>
  );
}
