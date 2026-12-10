import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ListChecks,
  Pause,
  Play,
  RotateCcw,
  ShieldCheck,
  SkipForward,
} from 'lucide-react';
import {
  YAO_2023_BENCHMARKS,
  type L09ReactInput,
  type StepStatus,
} from '../math/reactStateMachine';
import {
  createL09DefaultChallengeInput,
  evaluateL09Challenge,
  LLM_CHALLENGES,
} from '../math/challenges';
import { ChallengeCard } from '../../../shell/ui/ChallengeCard';
import { MetricCard } from '../../../shell/ui/MetricCard';
import { SliderControl } from '../../../shell/ui/SliderControl';

type PresetId = 'dilemma' | 'breaker-only' | 'full-guardrails' | 'custom';

const CHALLENGE_META = LLM_CHALLENGES.find(
  (c) => c.challengeId === 'ch-09-react-guardrails-loop',
)!;

const OUTCOME_LABELS: Record<
  'success' | 'infinite-loop-timeout' | 'schema-crash' | 'fallback-abort',
  { text: string; tone: 'positive' | 'danger' | 'warning' }
> = {
  success: { text: '一次修复通关', tone: 'positive' },
  'infinite-loop-timeout': { text: '死循环耗尽超时', tone: 'danger' },
  'schema-crash': { text: 'Schema 格式崩溃', tone: 'danger' },
  'fallback-abort': { text: '熔断安全中止', tone: 'warning' },
};

function statusBadge(status: StepStatus) {
  if (status === 'finished') {
    return <span className="badge badge-verified">Finish 通关</span>;
  }
  if (status === 'ok') {
    return <span className="badge badge-info">正常推进</span>;
  }
  if (status === 'circuit-break') {
    return <span className="badge badge-warn">熔断保护</span>;
  }
  if (status === 'schema-error') {
    return <span className="badge badge-warn">Schema 拦截</span>;
  }
  return <span className="badge badge-warn">模糊无效空转 (Noop)</span>;
}

export function Sim09ReactStateMachine() {
  const [config, setConfig] = useState<L09ReactInput>(() => createL09DefaultChallengeInput());
  const [presetId, setPresetId] = useState<PresetId>('dilemma');
  const evaluation = useMemo(() => evaluateL09Challenge(config), [config]);
  const res = evaluation.result;

  const [visibleSteps, setVisibleSteps] = useState<number>(res.steps.length);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  // Client-only playback timer (never runs during SSR render)
  useEffect(() => {
    if (!isPlaying) return;
    if (visibleSteps >= res.steps.length) {
      setIsPlaying(false);
      return;
    }
    const id = window.setTimeout(() => {
      setVisibleSteps((prev) => Math.min(res.steps.length, prev + 1));
    }, 620);
    return () => window.clearTimeout(id);
  }, [isPlaying, visibleSteps, res.steps.length]);

  const applyConfig = (next: L09ReactInput, preset: PresetId) => {
    setPresetId(preset);
    setConfig(next);
    const nextEval = evaluateL09Challenge(next);
    setIsPlaying(false);
    setVisibleSteps(nextEval.result.steps.length);
  };

  const applyPreset = (id: Exclude<PresetId, 'custom'>) => {
    if (id === 'dilemma') {
      applyConfig(createL09DefaultChallengeInput(), 'dilemma');
      return;
    }
    if (id === 'breaker-only') {
      applyConfig(
        {
          maxSteps: 7,
          enableSchemaValidator: true,
          enableRepeatBreaker: true,
          usePokaYokeAci: false,
          retryWithReflection: false,
        },
        'breaker-only',
      );
      return;
    }
    applyConfig(
      {
        maxSteps: 6,
        enableSchemaValidator: true,
        enableRepeatBreaker: true,
        usePokaYokeAci: true,
        retryWithReflection: true,
      },
      'full-guardrails',
    );
  };

  const toggleFlag = (key: Exclude<keyof L09ReactInput, 'maxSteps'>) => {
    applyConfig({ ...config, [key]: !config[key] }, 'custom');
  };

  const handleStartReplay = () => {
    setVisibleSteps(1);
    setIsPlaying(true);
  };

  const handleStepForward = () => {
    setIsPlaying(false);
    setVisibleSteps((prev) => Math.min(res.steps.length, prev + 1));
  };

  const handleResetReplay = () => {
    setIsPlaying(false);
    setVisibleSteps(1);
  };

  const outcomeMeta = OUTCOME_LABELS[res.outcome];
  const shownSteps = res.steps.slice(0, visibleSteps);

  return (
    <section className="sim-card" aria-label="ReAct 循环与 Agent 状态机护栏沙盒">
      <div className="sim-header">
        <div className="sim-title-group">
          <span className="sim-eyebrow">INTERACTIVE LAB 09 · REACT TRACE &amp; ACI GUARDRAILS</span>
          <h3 className="sim-title">ReAct 单步轨迹沙盒：从“死循环灾难”到状态机护栏</h3>
        </div>
        <span className="badge badge-info">
          Yao et al. (2023) HotpotQA 幻觉对比: CoT 56% vs ReAct {YAO_2023_BENCHMARKS.hotpotReactHallucinationSharePct}%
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
          任务是 <code>修复 /repo/src/billing/tax.ts 的舍入 Bug</code>。先看默认“裸奔 Agent”如何连续 15 步在{' '}
          <code>"Nothing happens."</code> 里原地转圈烧光预算；可以点「从第 1 步播放」或「单步前进」逐帧观看 Thought → Action → Observation 轨迹，再依次点亮上方 4 个护栏开关并把「最大步数熔断上限」压到 4–7 步通关！
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', alignItems: 'center' }}>
          <span style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--ink-muted)' }}>
            运行配置预设：
          </span>
          <button
            type="button"
            className={`btn btn-sm ${presetId === 'dilemma' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => applyPreset('dilemma')}
          >
            无护栏死循环（默认 15 步）
          </button>
          <button
            type="button"
            className={`btn btn-sm ${presetId === 'breaker-only' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => applyPreset('breaker-only')}
          >
            只加熔断器（及时止损）
          </button>
          <button
            type="button"
            className={`btn btn-sm ${presetId === 'full-guardrails' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => applyPreset('full-guardrails')}
          >
            三大护栏 + ACI 防呆（4 步通关）
          </button>
        </div>

        <div className="sim-controls-grid">
          <SliderControl
            id="sim09-max-steps"
            label="最大步数熔断上限 (maxSteps)"
            value={config.maxSteps}
            min={2}
            max={15}
            step={1}
            formatValue={(v) => `最多 ${v} 步`}
            helpText="Yao 等人实证：HotpotQA 超过 7 步才成功的比例不足 0.84%"
            onChange={(v) => applyConfig({ ...config, maxSteps: v }, 'custom')}
          />
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.55rem' }}>
          <button
            type="button"
            className={`toggle-chip ${config.enableSchemaValidator ? 'positive-on' : ''}`}
            aria-pressed={config.enableSchemaValidator}
            onClick={() => toggleFlag('enableSchemaValidator')}
          >
            <ListChecks size={14} />
            <span>Schema 严格参数校验</span>
          </button>
          <button
            type="button"
            className={`toggle-chip ${config.enableRepeatBreaker ? 'positive-on' : ''}`}
            aria-pressed={config.enableRepeatBreaker}
            onClick={() => toggleFlag('enableRepeatBreaker')}
          >
            <ShieldCheck size={14} />
            <span>重复动作熔断器</span>
          </button>
          <button
            type="button"
            className={`toggle-chip ${config.usePokaYokeAci ? 'positive-on' : ''}`}
            aria-pressed={config.usePokaYokeAci}
            onClick={() => toggleFlag('usePokaYokeAci')}
          >
            <CheckCircle2 size={14} />
            <span>Poka-yoke 防呆接口 (强制绝对路径)</span>
          </button>
          <button
            type="button"
            className={`toggle-chip ${config.retryWithReflection ? 'on' : ''}`}
            aria-pressed={config.retryWithReflection}
            onClick={() => toggleFlag('retryWithReflection')}
          >
            <RotateCcw size={14} />
            <span>报错后反思切换路径</span>
          </button>
        </div>

        <div className="sim-metrics-grid">
          <MetricCard
            label="执行结局"
            value={outcomeMeta.text}
            hint={`总消耗 ${res.totalSteps} 步 / ${res.totalTokens} tokens`}
            tone={outcomeMeta.tone}
          />
          <MetricCard
            label="重复无效动作"
            value={`${res.repeatedActionCount} 次`}
            hint={res.loopDetected ? '触发连续死循环警报' : '无重复原地打转'}
            tone={res.repeatedActionCount === 0 ? 'positive' : 'danger'}
          />
          <MetricCard
            label="Schema 格式报错"
            value={`${res.schemaErrorCount} 次`}
            hint="Poka-yoke 接口可从源头归零"
            tone={res.schemaErrorCount === 0 ? 'positive' : 'warning'}
          />
          <MetricCard
            label="无效预算浪费率"
            value={`${res.wastedBudgetPct.toFixed(0)}%`}
            hint={`预算上限 ${config.maxSteps} 步`}
            tone={res.wastedBudgetPct === 0 ? 'positive' : res.wastedBudgetPct > 50 ? 'danger' : 'warning'}
          />
        </div>

        {/* Interactive Step-by-Step ReAct Playback Sandbox */}
        <div
          style={{
            background: 'var(--bg-subtle)',
            border: '1px solid var(--border-strong)',
            borderRadius: 'var(--radius-md)',
            padding: '0.9rem 1rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.75rem',
          }}
        >
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '0.5rem',
            }}
          >
            <div style={{ fontSize: '0.84rem', fontWeight: 700, color: 'var(--ink-primary)' }}>
              ReAct 执行轨迹回放（已展示 {shownSteps.length} / {res.steps.length} 步）
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
              {isPlaying ? (
                <button
                  type="button"
                  className="btn btn-sm btn-secondary"
                  onClick={() => setIsPlaying(false)}
                >
                  <Pause size={13} />
                  <span>暂停</span>
                </button>
              ) : (
                <button
                  type="button"
                  className="btn btn-sm btn-primary"
                  onClick={() => {
                    if (visibleSteps >= res.steps.length) {
                      handleStartReplay();
                    } else {
                      setIsPlaying(true);
                    }
                  }}
                >
                  <Play size={13} />
                  <span>{visibleSteps >= res.steps.length ? '从第 1 步播放' : '继续播放'}</span>
                </button>
              )}
              <button
                type="button"
                className="btn btn-sm btn-secondary"
                disabled={visibleSteps >= res.steps.length}
                onClick={handleStepForward}
              >
                <SkipForward size={13} />
                <span>单步前进</span>
              </button>
              <button
                type="button"
                className="btn btn-sm btn-ghost"
                onClick={handleResetReplay}
              >
                <RotateCcw size={13} />
                <span>回到 Step 1</span>
              </button>
              <button
                type="button"
                className="btn btn-sm btn-ghost"
                onClick={() => {
                  setIsPlaying(false);
                  setVisibleSteps(res.steps.length);
                }}
              >
                <span>全部展开</span>
              </button>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
            {shownSteps.map((st) => {
              const borderColor =
                st.status === 'finished'
                  ? 'var(--accent-positive)'
                  : st.status === 'ok'
                    ? 'var(--border-strong)'
                    : st.status === 'circuit-break'
                      ? 'var(--accent-warning)'
                      : 'var(--accent-danger)';
              return (
                <div
                  key={st.step}
                  style={{
                    background: 'var(--bg-surface)',
                    borderStyle: 'solid',
                    borderColor,
                    borderWidth: '1px 1px 1px 4px',
                    borderRadius: 'var(--radius-sm)',
                    padding: '0.68rem 0.85rem',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.32rem',
                    fontSize: '0.8rem',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '0.4rem',
                    }}
                  >
                    <span className="mono" style={{ fontWeight: 700, color: 'var(--ink-primary)' }}>
                      Step {st.step} · {st.tokensUsed} tokens
                    </span>
                    {statusBadge(st.status)}
                  </div>
                  <div style={{ color: 'var(--ink-secondary)' }}>
                    <strong style={{ color: 'var(--accent-primary)' }}>Thought: </strong>
                    {st.thought}
                  </div>
                  <div className="mono" style={{ color: 'var(--ink-primary)', fontSize: '0.77rem' }}>
                    <strong style={{ color: 'var(--accent-purple)' }}>Action: </strong>
                    {st.action}
                  </div>
                  <div
                    className="mono"
                    style={{
                      fontSize: '0.76rem',
                      color:
                        st.status === 'ambiguous-noop' || st.status === 'schema-error'
                          ? 'var(--accent-danger)'
                          : st.status === 'finished'
                            ? 'var(--accent-positive)'
                            : 'var(--ink-muted)',
                    }}
                  >
                    <strong>Observation: </strong>
                    {st.observation}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {res.loopDetected && (
          <div
            role="alert"
            style={{
              padding: '0.72rem 0.95rem',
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
              <strong>为什么贪心 Agent 会“鬼打墙”？</strong>
              在相同上下文前缀和模糊返回值 <code>"Nothing happens."</code> 下，自回归条件分布{' '}
              <code>P(y|x, history)</code> 高度锁定在同一个失败动作上——不靠外部熔断器和清晰的报错反馈（Poka-yoke ACI），模型能重复 15 次一模一样的错误！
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
