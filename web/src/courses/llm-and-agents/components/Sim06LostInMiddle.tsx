import { useMemo, useState } from 'react';
import { AlertTriangle, Layers, Sparkles } from 'lucide-react';
import {
  LIU_2023_BENCHMARKS,
  simulateLongContextRecall,
  type L06LongContextInput,
} from '../math/longContextRecall';
import {
  createL06DefaultChallengeInput,
  evaluateL06Challenge,
  LLM_CHALLENGES,
} from '../math/challenges';
import { ChallengeCard } from '../../../shell/ui/ChallengeCard';
import { MetricCard } from '../../../shell/ui/MetricCard';
import { SliderControl } from '../../../shell/ui/SliderControl';
import { LineChartSvg, type ChartSeries } from '../../../shell/ui/SvgChart';

type PresetId = 'dilemma' | 'liu-20-mid' | 'niah-trap' | 'rescued' | 'custom';

const CHALLENGE_META = LLM_CHALLENGES.find(
  (c) => c.challengeId === 'ch-06-lost-in-middle-rescue',
)!;

export function Sim06LostInMiddle() {
  const [input, setInput] = useState<L06LongContextInput>(() => createL06DefaultChallengeInput());
  const [presetId, setPresetId] = useState<PresetId>('dilemma');

  const evaluation = useMemo(() => evaluateL06Challenge(input), [input]);
  const res = evaluation.result;

  const applyPreset = (id: Exclude<PresetId, 'custom'>) => {
    setPresetId(id);
    if (id === 'dilemma') {
      setInput(createL06DefaultChallengeInput());
      return;
    }
    if (id === 'liu-20-mid') {
      setInput({
        numDocs: 20,
        goldPosition: 10,
        tokensPerDoc: 200,
        windowSizeTokens: 16384,
        taskMode: 'multi-doc-qa',
        reorderToEdges: false,
      });
      return;
    }
    if (id === 'niah-trap') {
      setInput({
        numDocs: 30,
        goldPosition: 15,
        tokensPerDoc: 400,
        windowSizeTokens: 100000,
        taskMode: 'synthetic-kv',
        reorderToEdges: false,
      });
      return;
    }
    setInput({
      numDocs: 6,
      goldPosition: 3,
      tokensPerDoc: 350,
      windowSizeTokens: 16384,
      taskMode: 'multi-doc-qa',
      reorderToEdges: true,
    });
  };

  const updateField = <K extends keyof L06LongContextInput>(
    key: K,
    value: L06LongContextInput[K],
  ) => {
    setPresetId('custom');
    setInput((prev) => {
      const next = { ...prev, [key]: value };
      if (key === 'numDocs') {
        const docs = Number(value);
        if (next.goldPosition > docs) {
          next.goldPosition = docs;
        }
      }
      return next;
    });
  };

  const chartSeries: ChartSeries[] = useMemo(
    () => [
      {
        id: 'u-curve',
        label:
          input.taskMode === 'multi-doc-qa'
            ? '多文档语义问答准确率 (%)'
            : '合成大海捞针 (NIAH) 准确率 (%)',
        color:
          input.taskMode === 'multi-doc-qa' ? 'var(--accent-primary)' : 'var(--accent-positive)',
        values: res.positionCurve.map((pt) => pt.accuracyPct),
        strokeWidth: 2.8,
      },
    ],
    [res.positionCurve, input.taskMode],
  );

  const deltaVsClosed = res.predictedAccuracyPct - res.closedBookBaselinePct;

  return (
    <section className="sim-card" aria-label="Lost in the Middle 与上下文腐烂模拟器">
      <div className="sim-header">
        <div className="sim-title-group">
          <span className="sim-eyebrow">INTERACTIVE LAB 06 · LOST IN THE MIDDLE &amp; CONTEXT ROT</span>
          <h3 className="sim-title">长上下文“中间迷失”与 Context Rot 实验室</h3>
        </div>

        <div className="pill-group" role="tablist" aria-label="任务类型切换">
          <button
            type="button"
            role="tab"
            aria-selected={input.taskMode === 'multi-doc-qa'}
            className={`pill-btn ${input.taskMode === 'multi-doc-qa' ? 'active' : ''}`}
            onClick={() => updateField('taskMode', 'multi-doc-qa')}
          >
            真实多文档推理 (QA)
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={input.taskMode === 'synthetic-kv'}
            className={`pill-btn ${input.taskMode === 'synthetic-kv' ? 'active' : ''}`}
            onClick={() => updateField('taskMode', 'synthetic-kv')}
          >
            合成键值提取 (NIAH)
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
          先看默认 30 篇文档把答案埋在第 15 位时，准确率如何跌到比“零参考文档的闭卷盲猜（56.1%）”还低；再点击顶部「合成键值提取 (NIAH)」看虚假满分幻觉，最后切回「真实多文档推理 (QA)」，把文档精简至 ≤ 8 篇并点击「Query-Aware 重排（将核心证据置顶至 #1）」通关！
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', alignItems: 'center' }}>
          <span style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--ink-muted)' }}>
            经典场景预设：
          </span>
          <button
            type="button"
            className={`btn btn-sm ${presetId === 'dilemma' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => applyPreset('dilemma')}
          >
            30 篇中间陷坑（默认）
          </button>
          <button
            type="button"
            className={`btn btn-sm ${presetId === 'liu-20-mid' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => applyPreset('liu-20-mid')}
          >
            Liu (2023) 20 篇第 10 位
          </button>
          <button
            type="button"
            className={`btn btn-sm ${presetId === 'niah-trap' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => applyPreset('niah-trap')}
          >
            100K 窗口 NIAH 假象
          </button>
          <button
            type="button"
            className={`btn btn-sm ${presetId === 'rescued' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => applyPreset('rescued')}
          >
            精简剪枝 + 置顶救援
          </button>
        </div>

        <div className="sim-controls-grid">
          <SliderControl
            id="sim06-num-docs"
            label="塞入上下文的文档篇数"
            value={input.numDocs}
            min={3}
            max={50}
            step={1}
            formatValue={(v) => `${v} 篇`}
            helpText="无关干扰文档越多，注意力预算被越严重稀释"
            onChange={(v) => updateField('numDocs', v)}
          />
          <SliderControl
            id="sim06-gold-pos"
            label="真正包含答案的文档位置"
            value={input.goldPosition}
            min={1}
            max={input.numDocs}
            step={1}
            formatValue={(v) => `第 ${v} / ${input.numDocs} 篇`}
            helpText={
              input.reorderToEdges
                ? '已开启首尾重排：实际有效位置已强制置顶至 #1'
                : '中间位置最容易跌进 U 型谷底'
            }
            onChange={(v) => updateField('goldPosition', v)}
          />
          <SliderControl
            id="sim06-tok-per-doc"
            label="单篇文档平均长度"
            value={input.tokensPerDoc}
            min={150}
            max={1200}
            step={50}
            formatValue={(v) => `${v} tok/篇`}
            helpText={`当前总上下文 ≈ ${res.totalContextTokens.toLocaleString()} tokens`}
            onChange={(v) => updateField('tokensPerDoc', v)}
          />
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem', alignItems: 'center' }}>
          <button
            type="button"
            className={`toggle-chip ${input.reorderToEdges ? 'positive-on' : ''}`}
            aria-pressed={input.reorderToEdges}
            onClick={() => updateField('reorderToEdges', !input.reorderToEdges)}
          >
            <Sparkles size={14} />
            <span>Query-Aware 重排（将核心证据置顶至 #1）</span>
          </button>

          <div className="pill-group" role="group" aria-label="模型上下文窗口大小">
            {[4096, 16384, 100000].map((win) => (
              <button
                key={win}
                type="button"
                className={`pill-btn ${input.windowSizeTokens === win ? 'active' : ''}`}
                onClick={() => updateField('windowSizeTokens', win)}
              >
                {win >= 100000 ? '100K 窗口' : `${Math.round(win / 1024)}K 窗口`}
              </button>
            ))}
          </div>
        </div>

        <div className="sim-metrics-grid">
          <MetricCard
            label="当前预测问答准确率"
            value={`${res.predictedAccuracyPct.toFixed(1)}%`}
            hint={`当前有效证据位置 #${res.effectiveGoldPosition}/${input.numDocs}`}
            tone={
              res.predictedAccuracyPct >= 78
                ? 'positive'
                : res.worseThanClosedBook
                  ? 'danger'
                  : 'warning'
            }
          />
          <MetricCard
            label="对比闭卷基线 (0 篇文档)"
            value={`${deltaVsClosed >= 0 ? '+' : ''}${deltaVsClosed.toFixed(1)}%`}
            hint={`闭卷盲猜基线为 ${LIU_2023_BENCHMARKS.closedBookPct.toFixed(1)}%`}
            tone={res.worseThanClosedBook ? 'danger' : deltaVsClosed >= 20 ? 'positive' : 'neutral'}
          />
          <MetricCard
            label="总上下文 & Rot 衰减"
            value={`${(res.totalContextTokens / 1000).toFixed(1)}K tok`}
            hint={`较 5 篇清爽态折损 ${res.contextRotDropPctPts.toFixed(1)} 个百分点`}
            tone={res.contextRotDropPctPts > 18 ? 'danger' : res.contextRotDropPctPts > 8 ? 'warning' : 'positive'}
          />
          <MetricCard
            label="注意力信噪比 (SNR)"
            value={res.attentionSignalToNoise.toFixed(2)}
            hint={`窗口占用 ${res.windowUtilizationPct.toFixed(1)}%（扩窗口不治 U 坑）`}
            tone={res.attentionSignalToNoise >= 1.2 ? 'positive' : 'warning'}
          />
        </div>

        {res.worseThanClosedBook && (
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
              <strong>反直觉警报——“塞资料反而比不给资料更笨”：</strong>
              当前把唯一答案埋在中间 <code>#{res.effectiveGoldPosition}</code>，模型准确率跌至{' '}
              <code>{res.predictedAccuracyPct.toFixed(1)}%</code>，已经低于{' '}
              <code>0 篇参考文档</code> 的闭卷分数 <code>56.1%</code>！多余文档纯属注意力噪声。
            </div>
          </div>
        )}

        {/* Positional Slot Heatmap Strip */}
        <div
          style={{
            background: 'var(--bg-subtle)',
            border: '1px solid var(--border-subtle)',
            borderRadius: 'var(--radius-md)',
            padding: '0.78rem 0.9rem',
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '0.4rem',
              fontSize: '0.76rem',
              fontWeight: 600,
              color: 'var(--ink-secondary)',
              marginBottom: '0.5rem',
            }}
          >
            <span>
              <Layers size={13} style={{ verticalAlign: '-2px', marginRight: '0.3rem' }} />
              上下文槽位热力条（左=开头 Primacy，中=U型黑洞，右=结尾 Recency）
            </span>
            <span className="mono" style={{ color: 'var(--accent-primary)' }}>
              ★ 有效金证据：#{res.effectiveGoldPosition}
            </span>
          </div>
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '3px',
            }}
          >
            {res.positionCurve.map((pt) => {
              const isGold = pt.isCurrentGoldPosition;
              const bg =
                pt.accuracyPct >= 75
                  ? 'var(--accent-positive-soft)'
                  : pt.accuracyPct >= 56.1
                    ? 'var(--accent-warning-soft)'
                    : 'var(--accent-danger-soft)';
              const fg =
                pt.accuracyPct >= 75
                  ? 'var(--accent-positive)'
                  : pt.accuracyPct >= 56.1
                    ? 'var(--accent-warning)'
                    : 'var(--accent-danger)';
              return (
                <div
                  key={pt.position}
                  title={`位置 #${pt.position}: ${pt.accuracyPct.toFixed(1)}%`}
                  className="mono"
                  style={{
                    minWidth: '28px',
                    flex: '1 1 28px',
                    maxWidth: '48px',
                    padding: '0.24rem 0.2rem',
                    borderRadius: '5px',
                    textAlign: 'center',
                    fontSize: '0.7rem',
                    fontWeight: isGold ? 700 : 500,
                    background: isGold ? 'var(--accent-primary)' : bg,
                    color: isGold ? 'var(--badge-solid-fg)' : fg,
                    border: isGold
                      ? '2px solid var(--ink-primary)'
                      : '1px solid var(--border-subtle)',
                  }}
                >
                  {isGold ? `★${pt.position}` : pt.position}
                </div>
              );
            })}
          </div>
        </div>

        <div className="chart-frame">
          <div
            style={{
              fontSize: '0.78rem',
              fontWeight: 600,
              color: 'var(--ink-muted)',
              marginBottom: '0.35rem',
            }}
          >
            图 · 证据在不同文档位置时的问答准确率 U 型曲线（对齐 Liu et al. 2023 实证尺度）
          </div>
          <LineChartSvg
            series={chartSeries}
            yMin={35}
            yMax={102}
            horizontalGuides={[
              {
                y: 78,
                label: '通关高信噪线 (78%)',
                color: 'var(--accent-positive)',
                dashed: true,
              },
              {
                y: LIU_2023_BENCHMARKS.closedBookPct,
                label: '零文档闭卷线 (56.1%)',
                color: 'var(--accent-danger)',
                dashed: true,
              },
            ]}
            verticalGuides={[
              {
                xIndex: res.effectiveGoldPosition - 1,
                label: `当前证据 #${res.effectiveGoldPosition} (${res.predictedAccuracyPct.toFixed(1)}%)`,
                color: 'var(--accent-warning)',
              },
            ]}
            xLabels={(idx) => {
              const pt = res.positionCurve[idx];
              return pt ? `#${pt.position}` : '';
            }}
            yFormat={(v) => `${v.toFixed(0)}%`}
            ariaLabel="证据位于上下文不同位置时的U型召回准确率曲线"
          />
          <div className="chart-legend">
            <span className="legend-item">
              <span
                className="legend-swatch"
                style={{
                  background:
                    input.taskMode === 'multi-doc-qa'
                      ? 'var(--accent-primary)'
                      : 'var(--accent-positive)',
                }}
              />
              {input.taskMode === 'multi-doc-qa'
                ? '真实多文档推理（明显 U 型中间坍塌）'
                : '合成 NIAH 提取（近乎平坦满分，掩盖长程推理退化）'}
            </span>
            <span className="legend-item">
              <span className="legend-swatch" style={{ background: 'var(--accent-danger)' }} />
              GPT-3.5 闭卷基线 56.1%
            </span>
          </div>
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

// Keep unused-import-free reference check if needed
void simulateLongContextRecall;
