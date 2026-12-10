import { useMemo, useState, type ReactNode } from 'react';
import { AlertTriangle, CheckCircle2, Scissors, Search } from 'lucide-react';
import {
  SAMPLE_KNOWLEDGE_CORPUS,
  SAMPLE_RAG_QUERY,
  type ChunkSplitMode,
  type L07RagInput,
} from '../math/ragChunking';
import {
  createL07DefaultChallengeInput,
  evaluateL07Challenge,
  LLM_CHALLENGES,
} from '../math/challenges';
import { ChallengeCard } from '../../../shell/ui/ChallengeCard';
import { MetricCard } from '../../../shell/ui/MetricCard';
import { SliderControl } from '../../../shell/ui/SliderControl';
import { BarChartSvg } from '../../../shell/ui/SvgChart';

type PresetId = 'dilemma' | 'pure-bm25' | 'pure-dense-big' | 'hybrid-repaired' | 'custom';

const CHALLENGE_META = LLM_CHALLENGES.find(
  (c) => c.challengeId === 'ch-07-rag-split-sentence-repair',
)!;

function highlightEvidence(text: string): ReactNode {
  const markers: Array<{ token: string; bg: string; color: string }> = [
    {
      token: SAMPLE_RAG_QUERY.entityAnchor,
      bg: 'var(--accent-primary-soft)',
      color: 'var(--accent-primary)',
    },
    {
      token: SAMPLE_RAG_QUERY.numericFact,
      bg: 'var(--accent-positive-soft)',
      color: 'var(--accent-positive)',
    },
  ];

  let nodes: ReactNode[] = [text];
  for (const marker of markers) {
    const nextNodes: ReactNode[] = [];
    nodes.forEach((node, nodeIdx) => {
      if (typeof node !== 'string') {
        nextNodes.push(node);
        return;
      }
      const parts = node.split(marker.token);
      parts.forEach((part, partIdx) => {
        if (part.length > 0) nextNodes.push(part);
        if (partIdx < parts.length - 1) {
          nextNodes.push(
            <mark
              key={`${marker.token}-${nodeIdx}-${partIdx}`}
              style={{
                background: marker.bg,
                color: marker.color,
                fontWeight: 700,
                padding: '0.05rem 0.25rem',
                borderRadius: '4px',
              }}
            >
              {marker.token}
            </mark>,
          );
        }
      });
    });
    nodes = nextNodes;
  }
  return nodes;
}

export function Sim07RagChunking() {
  const [input, setInput] = useState<L07RagInput>(() => createL07DefaultChallengeInput());
  const [presetId, setPresetId] = useState<PresetId>('dilemma');

  const evaluation = useMemo(() => evaluateL07Challenge(input), [input]);
  const res = evaluation.result;

  const topKIndices = useMemo(
    () => new Set(res.topKChunks.map((c) => c.index)),
    [res.topKChunks],
  );

  const applyPreset = (id: Exclude<PresetId, 'custom'>) => {
    setPresetId(id);
    if (id === 'dilemma') {
      setInput(createL07DefaultChallengeInput());
      return;
    }
    if (id === 'pure-bm25') {
      setInput({
        chunkSize: 120,
        overlap: 25,
        splitMode: 'fixed-char',
        hybridAlpha: 0.0,
        topK: 2,
      });
      return;
    }
    if (id === 'pure-dense-big') {
      setInput({
        chunkSize: 280,
        overlap: 0,
        splitMode: 'fixed-char',
        hybridAlpha: 1.0,
        topK: 2,
      });
      return;
    }
    setInput({
      chunkSize: 140,
      overlap: 30,
      splitMode: 'sentence',
      hybridAlpha: 0.45,
      topK: 2,
    });
  };

  const updateField = <K extends keyof L07RagInput>(key: K, value: L07RagInput[K]) => {
    setPresetId('custom');
    setInput((prev) => {
      const next = { ...prev, [key]: value };
      if (key === 'chunkSize' && next.overlap > Number(value) - 10) {
        next.overlap = Math.max(0, Number(value) - 15);
      }
      return next;
    });
  };

  const topBarItems = useMemo(
    () =>
      res.chunks.slice(0, 8).map((c) => ({
        label: `切片 #${c.index + 1}`,
        value: Number((c.hybridScore * 100).toFixed(1)),
        color: c.isCompleteGoldEvidence
          ? 'var(--accent-positive)'
          : topKIndices.has(c.index)
            ? 'var(--accent-primary)'
            : 'var(--border-strong)',
        subLabel: c.isCompleteGoldEvidence
          ? '完整证据'
          : c.containsEntityAnchor
            ? '仅型号'
            : c.containsNumericFact
              ? '仅数值'
              : `${c.charLength}字`,
      })),
    [res.chunks, topKIndices],
  );

  return (
    <section className="sim-card" aria-label="RAG 切块边界与混合检索实验室">
      <div className="sim-header">
        <div className="sim-title-group">
          <span className="sim-eyebrow">INTERACTIVE LAB 07 · RAG CHUNKING &amp; HYBRID RETRIEVAL</span>
          <h3 className="sim-title">RAG 切块撕裂修复 &amp; Hybrid 混合检索实验室</h3>
        </div>

        <div className="pill-group" role="tablist" aria-label="切块方式切换">
          {(
            [
              { id: 'fixed-char', label: '固定字数硬切' },
              { id: 'sentence', label: '句子边界对齐' },
            ] as Array<{ id: ChunkSplitMode; label: string }>
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={input.splitMode === tab.id}
              className={`pill-btn ${input.splitMode === tab.id ? 'active' : ''}`}
              onClick={() => updateField('splitMode', tab.id)}
            >
              {tab.label}
            </button>
          ))}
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
          先看下方切片透视区：默认的 <code>55 字硬切 + 0 重叠</code> 刚好把 <code>星云芯片 X9-Pro</code> 和 <code>34.8%</code> 一刀劈进两个碎片里！试着点击顶部「句子边界对齐」（或调大「切片大小」+「滑动重叠区」），并把「Hybrid 权重 α」调到 0.20–0.75 混合区间，同时控制「召回篇数 Top-K」≤ 3 通关。
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', alignItems: 'center' }}>
          <span style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--ink-muted)' }}>
            预设管线：
          </span>
          <button
            type="button"
            className={`btn btn-sm ${presetId === 'dilemma' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => applyPreset('dilemma')}
          >
            55 字硬切翻车（默认）
          </button>
          <button
            type="button"
            className={`btn btn-sm ${presetId === 'pure-bm25' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => applyPreset('pure-bm25')}
          >
            纯 BM25 词法 (α=0)
          </button>
          <button
            type="button"
            className={`btn btn-sm ${presetId === 'pure-dense-big' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => applyPreset('pure-dense-big')}
          >
            280 字粗放硬塞（低精度）
          </button>
          <button
            type="button"
            className={`btn btn-sm ${presetId === 'hybrid-repaired' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => applyPreset('hybrid-repaired')}
          >
            句界对齐 + Hybrid 修复
          </button>
        </div>

        <div className="sim-controls-grid">
          <SliderControl
            id="sim07-chunk-size"
            label="切片大小 (Chunk Size)"
            value={input.chunkSize}
            min={40}
            max={300}
            step={5}
            formatValue={(v) => `${v} 字`}
            helpText="太小会撕裂句子；太大 (>180) 会混入噪声稀释向量表征"
            onChange={(v) => updateField('chunkSize', v)}
          />
          <SliderControl
            id="sim07-overlap"
            label="滑动重叠区 (Overlap)"
            value={input.overlap}
            min={0}
            max={Math.max(10, Math.min(100, input.chunkSize - 15))}
            step={5}
            formatValue={(v) => `${v} 字`}
            helpText="相邻切片保留重叠，防止边界处主语和数字失联"
            onChange={(v) => updateField('overlap', v)}
          />
          <SliderControl
            id="sim07-alpha"
            label="Hybrid 权重 α (BM25 ⇄ 语义向量)"
            value={input.hybridAlpha}
            min={0}
            max={1}
            step={0.05}
            formatValue={(v) =>
              v === 0
                ? '0.00 (纯 BM25)'
                : v === 1
                  ? '1.00 (纯向量)'
                  : `${v.toFixed(2)} (混合)`
            }
            helpText="α 越小越看重 X9-Pro 字面精准匹配；α 越大越看重同义语义"
            onChange={(v) => updateField('hybridAlpha', v)}
          />
          <SliderControl
            id="sim07-topk"
            label="召回篇数 Top-K"
            value={input.topK}
            min={1}
            max={6}
            step={1}
            formatValue={(v) => `Top-${v}`}
            helpText="喂给生成器的切片数，过大容易触发 Lost in the Middle"
            onChange={(v) => updateField('topK', v)}
          />
        </div>

        <div className="sim-metrics-grid">
          <MetricCard
            label="Recall@K（完整证据召回）"
            value={`${(res.recallAtK * 100).toFixed(0)}%`}
            hint={
              res.answerIntegritySolved
                ? '单个切片内主语与数值完整同框'
                : res.splitFailureDetected
                  ? '索引层已被切碎，未形成完整切片'
                  : 'Top-K 未覆盖完整证据'
            }
            tone={res.recallAtK === 1 ? 'positive' : res.recallAtK > 0 ? 'warning' : 'danger'}
          />
          <MetricCard
            label="Precision@K（信噪比）"
            value={`${(res.precisionAtK * 100).toFixed(0)}%`}
            hint={`Top-${res.input.topK} 中高信号有效切片占比`}
            tone={res.precisionAtK >= 0.33 ? 'positive' : 'warning'}
          />
          <MetricCard
            label={`切片总数（原文 ${SAMPLE_KNOWLEDGE_CORPUS.length} 字）`}
            value={`${res.totalChunks} 块`}
            hint={`模式：${input.splitMode === 'sentence' ? '句界对齐' : '固定字数硬切'}`}
            tone="neutral"
          />
          <MetricCard
            label="答案完整性判别"
            value={res.answerIntegritySolved ? '完整无损' : '被撕裂/漏检'}
            hint="需同时命中「星云芯片 X9-Pro」与「34.8%」"
            tone={res.answerIntegritySolved ? 'positive' : 'danger'}
          />
        </div>

        {res.splitFailureDetected && (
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
            <Scissors size={17} style={{ flexShrink: 0, marginTop: '2px' }} />
            <div>
              <strong>切片边界撕裂事故：</strong>
              在当前参数下，全库没有任何一个切片同时包含 <code>星云芯片 X9-Pro</code> 和{' '}
              <code>34.8%</code>！即便检索器 100% 努力，大模型拿到的也是断头断尾的残片。
            </div>
          </div>
        )}

        {/* Live Query & Highlighted Chunk Visualizer */}
        <div
          style={{
            background: 'var(--bg-subtle)',
            border: '1px solid var(--border-subtle)',
            borderRadius: 'var(--radius-md)',
            padding: '0.9rem 1rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.7rem',
          }}
        >
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              gap: '0.5rem',
              alignItems: 'center',
            }}
          >
            <div style={{ fontSize: '0.84rem', fontWeight: 700, color: 'var(--ink-primary)' }}>
              <Search size={14} style={{ verticalAlign: '-2px', marginRight: '0.35rem' }} />
              文档切片透视图 · 用户提问：{SAMPLE_RAG_QUERY.text}
            </div>
            <span style={{ fontSize: '0.75rem', color: 'var(--ink-muted)' }}>
              原文总长 {SAMPLE_KNOWLEDGE_CORPUS.length} 字 · 蓝色=产品型号 · 绿色=关键数值
            </span>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 240px), 1fr))',
              gap: '0.6rem',
            }}
          >
            {res.chunks.map((chunk) => {
              const inTopK = topKIndices.has(chunk.index);
              const partial =
                !chunk.isCompleteGoldEvidence &&
                (chunk.containsEntityAnchor || chunk.containsNumericFact);
              return (
                <div
                  key={`${chunk.index}-${chunk.startChar}`}
                  style={{
                    background: 'var(--bg-surface)',
                    border: chunk.isCompleteGoldEvidence
                      ? '1.5px solid var(--accent-positive)'
                      : inTopK
                        ? '1.5px solid var(--accent-primary)'
                        : partial
                          ? '1.5px dashed var(--accent-warning)'
                          : '1px solid var(--border-subtle)',
                    borderRadius: 'var(--radius-sm)',
                    padding: '0.65rem 0.78rem',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.4rem',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      justifyContent: 'space-between',
                      gap: '0.35rem',
                      alignItems: 'center',
                    }}
                  >
                    <span className="mono" style={{ fontSize: '0.74rem', fontWeight: 700 }}>
                      Chunk #{chunk.index + 1} [{chunk.startChar}..{chunk.endChar}]
                    </span>
                    <div style={{ display: 'flex', gap: '0.3rem', flexWrap: 'wrap' }}>
                      {inTopK && <span className="badge badge-info">Top-{res.input.topK} 召回</span>}
                      {chunk.isCompleteGoldEvidence ? (
                        <span className="badge badge-verified">
                          <CheckCircle2 size={11} />
                          <span>完整证据</span>
                        </span>
                      ) : partial ? (
                        <span className="badge badge-warn">
                          <AlertTriangle size={11} />
                          <span>残缺碎片</span>
                        </span>
                      ) : null}
                    </div>
                  </div>
                  <p
                    style={{
                      margin: 0,
                      fontSize: '0.8rem',
                      lineHeight: 1.55,
                      color: 'var(--ink-secondary)',
                    }}
                  >
                    {highlightEvidence(chunk.text)}
                  </p>
                  <div
                    className="mono"
                    style={{
                      fontSize: '0.71rem',
                      color: 'var(--ink-muted)',
                      display: 'flex',
                      justifyContent: 'space-between',
                    }}
                  >
                    <span>BM25: {(chunk.bm25Score * 100).toFixed(0)}</span>
                    <span>语义: {(chunk.semanticScore * 100).toFixed(0)}</span>
                    <strong style={{ color: 'var(--ink-primary)' }}>
                      混合: {(chunk.hybridScore * 100).toFixed(1)}
                    </strong>
                  </div>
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
            图 · 各切片 Hybrid 混合相似度得分对比（绿色=完整证据，蓝色=Top-K 入选，灰色=未入选）
          </div>
          <BarChartSvg
            items={topBarItems}
            height={220}
            yFormat={(v) => `${v.toFixed(0)}`}
            ariaLabel="各切片Hybrid混合得分柱状对比图"
          />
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
