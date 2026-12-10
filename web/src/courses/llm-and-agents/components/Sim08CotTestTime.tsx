import { useMemo, useState } from 'react';
import { AlertTriangle, Calculator, GitBranch, Sparkles } from 'lucide-react';
import {
  WEI_2022_BENCHMARKS,
  type L08CotInput,
} from '../math/cotTestTimeCompute';
import {
  createL08DefaultChallengeInput,
  evaluateL08Challenge,
  LLM_CHALLENGES,
} from '../math/challenges';
import { ChallengeCard } from '../../../shell/ui/ChallengeCard';
import { MetricCard } from '../../../shell/ui/MetricCard';
import { SliderControl } from '../../../shell/ui/SliderControl';
import { BarChartSvg, LineChartSvg, type ChartSeries } from '../../../shell/ui/SvgChart';

type PresetId = 'dilemma' | 'small-7b' | 'greedy-collapse' | 'balanced-sc' | 'custom';

const CHALLENGE_META = LLM_CHALLENGES.find(
  (c) => c.challengeId === 'ch-08-cot-self-consistency-budget',
)!;

export function Sim08CotTestTime() {
  const [input, setInput] = useState<L08CotInput>(() => createL08DefaultChallengeInput());
  const [presetId, setPresetId] = useState<PresetId>('dilemma');

  const evaluation = useMemo(() => evaluateL08Challenge(input), [input]);
  const res = evaluation.result;

  const applyPreset = (id: Exclude<PresetId, 'custom'>) => {
    setPresetId(id);
    if (id === 'dilemma') {
      setInput(createL08DefaultChallengeInput());
      return;
    }
    if (id === 'small-7b') {
      setInput({
        modelParamsB: 7,
        reasoningSteps: 6,
        enableCot: true,
        numSamplesM: 5,
        temperature: 0.7,
        useCalculatorTool: false,
      });
      return;
    }
    if (id === 'greedy-collapse') {
      setInput({
        modelParamsB: 120,
        reasoningSteps: 6,
        enableCot: true,
        numSamplesM: 9,
        temperature: 0.0,
        useCalculatorTool: false,
      });
      return;
    }
    setInput({
      modelParamsB: 120,
      reasoningSteps: 6,
      enableCot: true,
      numSamplesM: 7,
      temperature: 0.65,
      useCalculatorTool: true,
    });
  };

  const updateField = <K extends keyof L08CotInput>(key: K, value: L08CotInput[K]) => {
    setPresetId('custom');
    setInput((prev) => ({ ...prev, [key]: value }));
  };

  const compareBars = useMemo(
    () => [
      {
        label: '直接跳答',
        value: Number((res.directAccuracy * 100).toFixed(1)),
        color: 'var(--accent-danger)',
        subLabel: '一步硬猜',
      },
      {
        label: '单条思维链',
        value: Number((res.singlePathCotAccuracy * 100).toFixed(1)),
        color: 'var(--accent-primary)',
        subLabel: `M=1`,
      },
      {
        label: `自洽投票 (有效M=${res.effectiveSamples})`,
        value: Number((res.finalAccuracy * 100).toFixed(1)),
        color:
          res.finalAccuracy >= 0.85
            ? 'var(--accent-positive)'
            : res.isGreedyCollapsed
              ? 'var(--accent-warning)'
              : 'var(--accent-primary)',
        subLabel: `${res.totalInferenceTokens} tok`,
      },
    ],
    [res],
  );

  const frontierSeries: ChartSeries[] = useMemo(
    () => [
      {
        id: 'sc-frontier',
        label: 'Self-Consistency 准确率 (%)',
        color: 'var(--accent-positive)',
        values: res.frontierCurve.map((pt) => pt.accuracyPct),
        strokeWidth: 2.7,
      },
    ],
    [res.frontierCurve],
  );

  const finalAccPct = res.finalAccuracy * 100;

  return (
    <section className="sim-card" aria-label="思维链与推理期算力实验室">
      <div className="sim-header">
        <div className="sim-title-group">
          <span className="sim-eyebrow">INTERACTIVE LAB 08 · COT &amp; TEST-TIME COMPUTE</span>
          <h3 className="sim-title">CoT 思维链分解 &amp; Self-Consistency 算力前沿实验室</h3>
        </div>
        <span className="badge badge-info">
          Wei et al. (2022) GSM8K: {WEI_2022_BENCHMARKS.palm540bGsm8kStandard}% →{' '}
          {WEI_2022_BENCHMARKS.palm540bGsm8kCot}%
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
          先看默认 <code>120B</code> 模型直接回答 <code>6 步难题</code> 只有约 <code>23.1%</code> 的准确率；点开「开启思维链 CoT（先推理、后作答）」体会步骤拆解的巨大飞跃，再点预设「7B 小模型开 CoT 陷阱」看“未过涌现门槛反而降智”，最后用适度采样 <code>M=5~9</code> + 温度 <code>0.6~0.7</code> 在 4,500 tokens 预算内冲过 85%！
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', alignItems: 'center' }}>
          <span style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--ink-muted)' }}>
            典型对照实验：
          </span>
          <button
            type="button"
            className={`btn btn-sm ${presetId === 'dilemma' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => applyPreset('dilemma')}
          >
            6 步直接盲猜（默认）
          </button>
          <button
            type="button"
            className={`btn btn-sm ${presetId === 'small-7b' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => applyPreset('small-7b')}
          >
            7B 小模型开 CoT 陷阱
          </button>
          <button
            type="button"
            className={`btn btn-sm ${presetId === 'greedy-collapse' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => applyPreset('greedy-collapse')}
          >
            M=9 但 T=0（投票无效克隆）
          </button>
          <button
            type="button"
            className={`btn btn-sm ${presetId === 'balanced-sc' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => applyPreset('balanced-sc')}
          >
            CoT + M=7 预算内通关
          </button>
        </div>

        <div className="sim-controls-grid">
          <SliderControl
            id="sim08-params"
            label="模型参数规模 (Billions)"
            value={input.modelParamsB}
            min={2}
            max={540}
            step={1}
            formatValue={(v) => `${v}B`}
            helpText="< 10B 未过涌现门槛，CoT 反而拉低准确率；挑战上限 ≤ 120B"
            onChange={(v) => updateField('modelParamsB', v)}
          />
          <SliderControl
            id="sim08-steps"
            label="问题所需推理步数 k"
            value={input.reasoningSteps}
            min={1}
            max={12}
            step={1}
            formatValue={(v) => `${v} 步`}
            helpText="k=1（单步简单题）开 CoT 反而冗余微跌；挑战要求 k ≥ 6"
            onChange={(v) => updateField('reasoningSteps', v)}
          />
          <SliderControl
            id="sim08-samples"
            label="Self-Consistency 采样路径数 M"
            value={input.numSamplesM}
            min={1}
            max={31}
            step={2}
            formatValue={(v) => `M = ${v} 路`}
            helpText="奇数条路径多数表决，注意超过 M=11 后边际收益递减而成本剧增"
            onChange={(v) => updateField('numSamplesM', v)}
          />
          <SliderControl
            id="sim08-temp"
            label="采样温度 (Temperature)"
            value={input.temperature}
            min={0}
            max={1.3}
            step={0.05}
            formatValue={(v) => `T = ${v.toFixed(2)}`}
            helpText="T < 0.15 会让 M 条路径全部退化成同一条贪心路线"
            onChange={(v) => updateField('temperature', v)}
          />
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem', alignItems: 'center' }}>
          <button
            type="button"
            className={`toggle-chip ${input.enableCot ? 'positive-on' : ''}`}
            aria-pressed={input.enableCot}
            onClick={() => updateField('enableCot', !input.enableCot)}
          >
            <GitBranch size={14} />
            <span>开启思维链 CoT（先推理、后作答）</span>
          </button>

          <button
            type="button"
            className={`toggle-chip ${input.useCalculatorTool ? 'on' : ''}`}
            aria-pressed={input.useCalculatorTool}
            onClick={() => updateField('useCalculatorTool', !input.useCalculatorTool)}
          >
            <Calculator size={14} />
            <span>外挂 Python 计算器（消除四则运算滑坡）</span>
          </button>
        </div>

        <div className="sim-metrics-grid">
          <MetricCard
            label="最终准确率 (Final Acc)"
            value={`${finalAccPct.toFixed(1)}%`}
            hint={`直接回答 ${(res.directAccuracy * 100).toFixed(1)}% → 净增 ${res.cotGainPctPts >= 0 ? '+' : ''}${res.cotGainPctPts.toFixed(1)} 个百分点`}
            tone={
              finalAccPct >= 85
                ? 'positive'
                : res.cotGainPctPts < 0
                  ? 'danger'
                  : 'warning'
            }
          />
          <MetricCard
            label="单步可靠率 / 连乘成功率"
            value={`${(res.perStepReliability * 100).toFixed(1)}%`}
            hint={`串联 ${input.reasoningSteps} 步单路成功 ${(res.singlePathCotAccuracy * 100).toFixed(1)}%`}
            tone={res.perStepReliability >= 0.88 ? 'positive' : 'neutral'}
          />
          <MetricCard
            label="有效独立投票路径"
            value={`${res.effectiveSamples} / ${input.numSamplesM}`}
            hint={res.isGreedyCollapsed ? 'T≈0 发生克隆坍缩！' : '独立二项多数表决'}
            tone={res.isGreedyCollapsed ? 'danger' : res.effectiveSamples >= 5 ? 'positive' : 'neutral'}
          />
          <MetricCard
            label="总推理 Token 消耗"
            value={`${res.totalInferenceTokens.toLocaleString()}`}
            hint={`预估延迟 ${res.estimatedLatencySec.toFixed(2)}s（预算线 ≤ 4,500）`}
            tone={res.totalInferenceTokens <= 4500 ? 'positive' : 'danger'}
          />
        </div>

        {res.isBelowEmergenceScale && input.enableCot && (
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
              <strong>小模型“思维链负涌现”现象：</strong>
              当前模型仅 <code>{input.modelParamsB}B</code>（低于约 10B 涌现门槛），生成连贯中间步骤极易跑偏，单步可靠率仅{' '}
              <code>{(res.perStepReliability * 100).toFixed(1)}%</code>，强行写长推理链反而比直接回答更容易出错！
            </div>
          </div>
        )}

        {res.isGreedyCollapsed && (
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
            <Sparkles size={17} style={{ flexShrink: 0, marginTop: '2px' }} />
            <div>
              <strong>贪心投票克隆坍缩：</strong>
              虽然你把样本数开到了 <code>M={input.numSamplesM}</code>，但温度{' '}
              <code>T={input.temperature.toFixed(2)}</code> 导致每次采样都输出一模一样的轨迹——花{' '}
              <code>{input.numSamplesM}</code> 倍算力只买到了 <code>1</code> 票！请把 T 调至{' '}
              <code>0.40–0.85</code>。
            </div>
          </div>
        )}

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
              图 A · 直接猜 vs 单路 CoT vs 自洽多数投票 (%)
            </div>
            <BarChartSvg
              items={compareBars}
              width={420}
              height={230}
              yFormat={(v) => `${v.toFixed(0)}%`}
              ariaLabel="直接回答与思维链和自洽投票准确率对比"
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
              图 B · Test-Time Compute 采样路径数 M 边际收益曲线
            </div>
            <LineChartSvg
              series={frontierSeries}
              width={420}
              height={230}
              yMin={0}
              yMax={102}
              horizontalGuides={[
                { y: 85, label: '85% 目标线', color: 'var(--accent-primary)', dashed: true },
              ]}
              xLabels={(idx) => {
                const pt = res.frontierCurve[idx];
                return pt ? `M=${pt.samplesM}` : '';
              }}
              yFormat={(v) => `${v.toFixed(0)}%`}
              ariaLabel="采样路径数M与多数投票准确率的关系曲线"
            />
          </div>
        </div>

        <div className="data-table-wrap" style={{ margin: 0 }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>采样路径数 M</th>
                <th className="num">理论投票准确率</th>
                <th className="num">总 Token 消耗</th>
                <th className="num">预估延迟</th>
                <th>预算状态 (≤ 4,500)</th>
              </tr>
            </thead>
            <tbody>
              {res.frontierCurve.map((pt) => (
                <tr
                  key={pt.samplesM}
                  style={
                    pt.samplesM === input.numSamplesM
                      ? { background: 'var(--accent-primary-soft)', fontWeight: 600 }
                      : undefined
                  }
                >
                  <td>
                    M = {pt.samplesM}
                    {pt.samplesM === input.numSamplesM ? '（当前）' : ''}
                  </td>
                  <td className="num">{pt.accuracyPct.toFixed(1)}%</td>
                  <td className="num">{pt.totalTokens.toLocaleString()}</td>
                  <td className="num">{(pt.relativeLatencyMs / 1000).toFixed(2)}s</td>
                  <td>
                    {pt.totalTokens <= 4500 ? (
                      <span className="badge badge-verified">预算内</span>
                    ) : (
                      <span className="badge badge-warn">超预算</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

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
