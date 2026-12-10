import { useEffect, useMemo, useState } from 'react';
import { Eye, Pause, Play, RotateCcw, SkipBack, SkipForward } from 'lucide-react';
import {
  DETERMINISTIC_BPE_MERGES,
  MAX_BPE_MERGE_STEPS,
  tokenizeBpe,
  type TokenizerMode,
} from '../math/bpeTokenizer';
import {
  createL01DefaultChallengeInput,
  evaluateL01Challenge,
  LLM_CHALLENGES,
  type L01ChallengeInput,
} from '../math/challenges';
import { ChallengeCard } from '../../../shell/ui/ChallengeCard';
import { MetricCard } from '../../../shell/ui/MetricCard';
import { SliderControl } from '../../../shell/ui/SliderControl';
import { BarChartSvg } from '../../../shell/ui/SvgChart';

const CHALLENGE_META = LLM_CHALLENGES[0];

const TEXT_PRESETS: Array<{
  id: string;
  label: string;
  en: string;
  zh: string;
}> = [
  {
    id: 'strawberry',
    label: '经典草莓盲区',
    en: 'Count r in strawberry',
    zh: '大语言模型为什么数不清草莓里的字母',
  },
  {
    id: 'uuid-billing',
    label: '中英长句计费对照',
    en: 'Transformer models process subword tokens instead of raw characters.',
    zh: '大模型按子词单元计费，因此中文往往比同等语义英文消耗更多上下文窗口。',
  },
  {
    id: 'coding',
    label: '英文代码与高频词根',
    en: 'The running thinking machine learning translation is strawberry',
    zh: '正在思考的机器翻译模型把高频英文词根压缩成单个编号',
  },
];

export function Sim01BpeTokenizer() {
  const [input, setInput] = useState<L01ChallengeInput>(() => createL01DefaultChallengeInput());
  const [isPlaying, setIsPlaying] = useState(false);

  const evaluation = useMemo(() => evaluateL01Challenge(input), [input]);
  const enRes = evaluation.englishResult;
  const zhRes = evaluation.comparison.chineseResult;

  useEffect(() => {
    if (!isPlaying) return;
    if (input.mode === 'char-split' || input.mergeSteps >= MAX_BPE_MERGE_STEPS) {
      setIsPlaying(false);
      return;
    }
    const timer = window.setInterval(() => {
      setInput((prev) => {
        if (prev.mergeSteps >= MAX_BPE_MERGE_STEPS) {
          setIsPlaying(false);
          return prev;
        }
        return { ...prev, mergeSteps: prev.mergeSteps + 1 };
      });
    }, 650);
    return () => window.clearInterval(timer);
  }, [isPlaying, input.mode, input.mergeSteps]);

  const activeRule =
    input.mode === 'byte-bpe' && input.mergeSteps > 0
      ? DETERMINISTIC_BPE_MERGES[input.mergeSteps - 1]
      : null;

  const zhCharCount = Math.max(1, [...input.chineseSample.replace(/\s+/g, '')].length);
  const zhTokensPerChar = zhRes.tokenCount / zhCharCount;

  const handleReset = () => {
    setIsPlaying(false);
    setInput(createL01DefaultChallengeInput());
  };

  const applyPresetMode = (kind: 'dilemma' | 'multilingual' | 'char') => {
    setIsPlaying(false);
    if (kind === 'dilemma') {
      setInput(createL01DefaultChallengeInput());
    } else if (kind === 'multilingual') {
      setInput((prev) => ({
        ...prev,
        mode: 'byte-bpe',
        mergeSteps: 4,
        cjkByteExpansion: false,
      }));
    } else {
      setInput((prev) => ({
        ...prev,
        mode: 'char-split',
        mergeSteps: 0,
        cjkByteExpansion: false,
      }));
    }
  };

  const chartItems = useMemo(() => {
    const fullEnglish = tokenizeBpe(input.text, {
      mode: 'byte-bpe',
      mergeSteps: MAX_BPE_MERGE_STEPS,
      cjkByteExpansion: false,
    }).tokenCount;
    return [
      {
        label: '当前英文 Token',
        value: enRes.tokenCount,
        color: 'var(--accent-primary)',
        subLabel: `${enRes.tokensPerWord.toFixed(2)} tok/词`,
      },
      {
        label: '全合并英文基线',
        value: fullEnglish,
        color: 'var(--accent-purple)',
        subLabel: 'BPE 满深度',
      },
      {
        label: '当前中文 Token',
        value: zhRes.tokenCount,
        color: zhTokensPerChar > 1.25 ? 'var(--accent-danger)' : 'var(--accent-positive)',
        subLabel: `${zhTokensPerChar.toFixed(2)} tok/字`,
      },
      {
        label: '中文字数原长',
        value: zhCharCount,
        color: 'var(--accent-warning)',
        subLabel: '理想 1:1 上限',
      },
    ];
  }, [input.text, enRes.tokenCount, enRes.tokensPerWord, zhRes.tokenCount, zhTokensPerChar, zhCharCount]);

  return (
    <section className="sim-card" aria-label="BPE 分词器与中英 Token 计费实验室">
      <div className="sim-header">
        <div className="sim-title-group">
          <span className="sim-eyebrow">INTERACTIVE LAB 01 · BYTE-PAIR ENCODING ENGINE</span>
          <h3 className="sim-title">BPE 合并显微镜：拆穿 “strawberry” 盲区与中文膨胀</h3>
        </div>
        <div className="pill-group" role="group" aria-label="分词策略预设">
          <button
            type="button"
            className={`pill-btn ${
              input.mode === 'byte-bpe' && input.mergeSteps === 10 && input.cjkByteExpansion ? 'active' : ''
            }`}
            onClick={() => applyPresetMode('dilemma')}
          >
            默认翻车态 (BPE-10)
          </button>
          <button
            type="button"
            className={`pill-btn ${
              input.mode === 'byte-bpe' && input.mergeSteps <= 4 && !input.cjkByteExpansion ? 'active' : ''
            }`}
            onClick={() => applyPresetMode('multilingual')}
          >
            浅合并+多语词表
          </button>
          <button
            type="button"
            className={`pill-btn ${input.mode === 'char-split' ? 'active' : ''}`}
            onClick={() => applyPresetMode('char')}
          >
            逐字透视模式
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
          先点下方「从第 0 步播放合并」，盯紧第 5–9 步合并规则如何把 <code>strawberry</code> 里的 3 个 <code>r</code> 逐一吞进 <code>er</code>、<code>str</code>、<code>berry</code>；
          再点击「英文主导词表（中文拆 UTF-8 字节）」切换为「多语均衡词表」，并把「BPE 合并步数」收回到 4 以内，看看中英文账单如何同时过关！
        </div>

        {/* Text inputs & quick text presets */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            gap: '0.5rem',
          }}
        >
          <span style={{ fontSize: '0.8rem', color: 'var(--ink-muted)', fontWeight: 600 }}>
            测试语料预设：
          </span>
          {TEXT_PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              className="btn btn-sm btn-secondary"
              onClick={() => {
                setIsPlaying(false);
                setInput((prev) => ({ ...prev, text: p.en, chineseSample: p.zh }));
              }}
            >
              {p.label}
            </button>
          ))}
        </div>

        <div className="sim-controls-grid">
          <div className="slider-field">
            <label className="slider-label" htmlFor="sim01-en-input">
              英文输入文本（含待检验拼写）
            </label>
            <input
              id="sim01-en-input"
              type="text"
              value={input.text}
              onChange={(e) => setInput((prev) => ({ ...prev, text: e.target.value }))}
              style={{
                padding: '0.45rem 0.65rem',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--border-strong)',
                background: 'var(--bg-surface)',
                color: 'var(--ink-primary)',
                fontFamily: 'var(--font-mono)',
                fontSize: '0.85rem',
              }}
            />
          </div>

          <div className="slider-field">
            <label className="slider-label" htmlFor="sim01-zh-input">
              同义中文对照句（检验编码膨胀）
            </label>
            <input
              id="sim01-zh-input"
              type="text"
              value={input.chineseSample}
              onChange={(e) => setInput((prev) => ({ ...prev, chineseSample: e.target.value }))}
              style={{
                padding: '0.45rem 0.65rem',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--border-strong)',
                background: 'var(--bg-surface)',
                color: 'var(--ink-primary)',
                fontSize: '0.85rem',
              }}
            />
          </div>
        </div>

        {/* Merge controls & step playback */}
        <div className="sim-controls-grid">
          <SliderControl
            id="sim01-merge-steps"
            label="BPE 合并步数 (Merge Rules)"
            value={input.mode === 'char-split' ? 0 : input.mergeSteps}
            min={0}
            max={MAX_BPE_MERGE_STEPS}
            step={1}
            formatValue={(v) =>
              input.mode === 'char-split' ? '已切至逐字符模式' : `第 ${v} / ${MAX_BPE_MERGE_STEPS} 步`
            }
            helpText="第 5 步(e+r→er)、第 6 步(st+r→str)、第 8 步(r+y→ry) 会吞掉独立的字母 r"
            onChange={(v) => {
              setIsPlaying(false);
              setInput((prev) => ({ ...prev, mode: 'byte-bpe', mergeSteps: v }));
            }}
          />

          <div className="slider-field" style={{ justifyContent: 'center', gap: '0.5rem' }}>
            <span className="slider-label">分词器底层配置</span>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
              <button
                type="button"
                className={`toggle-chip ${input.mode === 'char-split' ? 'positive-on' : ''}`}
                onClick={() => {
                  setIsPlaying(false);
                  const nextMode: TokenizerMode =
                    input.mode === 'char-split' ? 'byte-bpe' : 'char-split';
                  setInput((prev) => ({ ...prev, mode: nextMode }));
                }}
              >
                <Eye size={14} />
                <span>{input.mode === 'char-split' ? '逐字符透视：开' : '逐字符透视：关 (BPE)'}</span>
              </button>

              <button
                type="button"
                className={`toggle-chip ${input.cjkByteExpansion ? 'danger-on' : 'positive-on'}`}
                disabled={input.mode === 'char-split'}
                onClick={() =>
                  setInput((prev) => ({ ...prev, cjkByteExpansion: !prev.cjkByteExpansion }))
                }
              >
                <span>
                  {input.cjkByteExpansion
                    ? '英文主导词表（中文拆 UTF-8 字节）'
                    : '多语均衡词表（中文整字单 Token）'}
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Playback bar */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.6rem',
            padding: '0.6rem 0.85rem',
            borderRadius: 'var(--radius-md)',
            background: 'var(--bg-subtle)',
            border: '1px solid var(--border-subtle)',
          }}
        >
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', alignItems: 'center' }}>
            <button
              type="button"
              className="btn btn-sm btn-secondary"
              onClick={() => {
                setIsPlaying(false);
                setInput((prev) => ({ ...prev, mode: 'byte-bpe', mergeSteps: 0 }));
              }}
            >
              <RotateCcw size={13} />
              <span>归零 (第 0 步)</span>
            </button>
            <button
              type="button"
              className="btn btn-sm btn-secondary"
              disabled={input.mode === 'char-split' || input.mergeSteps <= 0}
              onClick={() => {
                setIsPlaying(false);
                setInput((prev) => ({
                  ...prev,
                  mode: 'byte-bpe',
                  mergeSteps: Math.max(0, prev.mergeSteps - 1),
                }));
              }}
            >
              <SkipBack size={13} />
              <span>上一步</span>
            </button>
            <button
              type="button"
              className="btn btn-sm btn-primary"
              onClick={() => {
                if (input.mode === 'char-split' || input.mergeSteps >= MAX_BPE_MERGE_STEPS) {
                  setInput((prev) => ({ ...prev, mode: 'byte-bpe', mergeSteps: 0 }));
                }
                setIsPlaying((v) => !v);
              }}
            >
              {isPlaying ? <Pause size={13} /> : <Play size={13} />}
              <span>{isPlaying ? '暂停播放' : '从第 0 步播放合并'}</span>
            </button>
            <button
              type="button"
              className="btn btn-sm btn-secondary"
              disabled={input.mode === 'char-split' || input.mergeSteps >= MAX_BPE_MERGE_STEPS}
              onClick={() => {
                setIsPlaying(false);
                setInput((prev) => ({
                  ...prev,
                  mode: 'byte-bpe',
                  mergeSteps: Math.min(MAX_BPE_MERGE_STEPS, prev.mergeSteps + 1),
                }));
              }}
            >
              <SkipForward size={13} />
              <span>下一步</span>
            </button>
          </div>

          <div className="mono" style={{ fontSize: '0.8rem', color: 'var(--ink-secondary)' }}>
            {activeRule
              ? `当前合并 #${activeRule.id}: "${activeRule.pair[0]}" + "${activeRule.pair[1]}" → "${activeRule.merged}"（${activeRule.note}）`
              : input.mode === 'char-split'
              ? '逐字符直通模式：跳过所有子词合并'
              : '初始第 0 步：所有英文字符尚未发生子词合并'}
          </div>
        </div>

        {/* Live Metrics */}
        <div className="sim-metrics-grid">
          <MetricCard
            label="独立可见的 'r' 数量"
            value={`${enRes.strawberryAnalysis.visibleStandaloneRs} / ${enRes.strawberryAnalysis.actualRCount}`}
            hint={
              enRes.strawberryAnalysis.rHiddenInsideMergedTokens
                ? '部分 r 已被锁进多字符子词 ID 内部'
                : '模型在输入层可逐个看见每个 r'
            }
            tone={
              enRes.strawberryAnalysis.visibleStandaloneRs >= enRes.strawberryAnalysis.actualRCount
                ? 'positive'
                : 'danger'
            }
          />
          <MetricCard
            label="英文序列长度 / 密度"
            value={`${enRes.tokenCount} tokens`}
            hint={`${enRes.tokensPerWord.toFixed(2)} tok/词 · 学术英文基线约 1.40`}
            tone={enRes.tokenCount <= 28 ? 'neutral' : 'warning'}
          />
          <MetricCard
            label="中文编码膨胀率"
            value={`${zhTokensPerChar.toFixed(2)} tok/字`}
            hint={`共 ${zhRes.tokenCount} tokens（目标 ≤ 1.25）`}
            tone={zhTokensPerChar <= 1.25 ? 'positive' : 'danger'}
          />
          <MetricCard
            label="百万次调用输入估算"
            value={`$${enRes.estimatedCostUsdPer1MCalls.toFixed(1)}`}
            hint={`按 $2.50 / 1M tokens · 中文同义句 $${zhRes.estimatedCostUsdPer1MCalls.toFixed(1)}`}
            tone="neutral"
          />
        </div>

        {/* Tokenization visual breakdown */}
        <div className="compare-grid">
          <div className="compare-card">
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '0.55rem',
                gap: '0.5rem',
                flexWrap: 'wrap',
              }}
            >
              <strong style={{ fontSize: '0.9rem', color: 'var(--ink-primary)' }}>
                英文切片透视图（共 {enRes.tokenCount} 个 Token）
              </strong>
              <span
                className={`badge ${
                  enRes.strawberryAnalysis.rHiddenInsideMergedTokens ? 'badge-warn' : 'badge-verified'
                }`}
              >
                {enRes.strawberryAnalysis.rHiddenInsideMergedTokens
                  ? 'r 被子词合并遮蔽'
                  : '拼写字符清晰可见'}
              </span>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.38rem' }}>
              {enRes.tokens.map((t) => {
                const isStandaloneR = t.text.toLowerCase() === 'r';
                const hasHiddenR = t.isMultiCharSubword && t.rCountInside > 0;
                const bg = isStandaloneR
                  ? 'var(--accent-positive-soft)'
                  : hasHiddenR
                  ? 'var(--accent-danger-soft)'
                  : t.isMultiCharSubword
                  ? 'var(--accent-primary-soft)'
                  : 'var(--bg-subtle)';
                const border = isStandaloneR
                  ? 'var(--accent-positive-border)'
                  : hasHiddenR
                  ? 'var(--accent-danger-border)'
                  : t.isMultiCharSubword
                  ? 'var(--accent-primary-border)'
                  : 'var(--border-subtle)';

                return (
                  <div
                    key={t.index}
                    style={{
                      display: 'inline-flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      padding: '0.28rem 0.5rem',
                      borderRadius: 'var(--radius-sm)',
                      background: bg,
                      border: `1px solid ${border}`,
                      fontFamily: 'var(--font-mono)',
                    }}
                  >
                    <span style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--ink-primary)' }}>
                      {t.text === 'Ġ' ? '␣' : t.text}
                    </span>
                    <span style={{ fontSize: '0.67rem', color: 'var(--ink-muted)' }}>
                      #{t.tokenId}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="compare-card">
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '0.55rem',
                gap: '0.5rem',
                flexWrap: 'wrap',
              }}
            >
              <strong style={{ fontSize: '0.9rem', color: 'var(--ink-primary)' }}>
                中文对照切片透视图（共 {zhRes.tokenCount} 个 Token）
              </strong>
              <span className={`badge ${zhTokensPerChar > 1.25 ? 'badge-warn' : 'badge-verified'}`}>
                {zhTokensPerChar > 1.25 ? 'UTF-8 字节膨胀中' : '整字高效编码'}
              </span>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.32rem' }}>
              {zhRes.tokens.slice(0, 48).map((t) => {
                const isByteFrag = t.text.includes('[B');
                return (
                  <div
                    key={t.index}
                    style={{
                      display: 'inline-flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      padding: '0.24rem 0.42rem',
                      borderRadius: 'var(--radius-sm)',
                      background: isByteFrag ? 'var(--accent-danger-soft)' : 'var(--bg-subtle)',
                      border: `1px solid ${
                        isByteFrag ? 'var(--accent-danger-border)' : 'var(--border-subtle)'
                      }`,
                      fontFamily: 'var(--font-mono)',
                    }}
                  >
                    <span style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--ink-primary)' }}>
                      {t.text}
                    </span>
                    <span style={{ fontSize: '0.64rem', color: 'var(--ink-muted)' }}>
                      #{t.tokenId}
                    </span>
                  </div>
                );
              })}
              {zhRes.tokens.length > 48 && (
                <span style={{ fontSize: '0.78rem', color: 'var(--ink-muted)', alignSelf: 'center' }}>
                  …其余 {zhRes.tokens.length - 48} 个切片省略
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Comparison Chart */}
        <div className="chart-frame">
          <BarChartSvg
            items={chartItems}
            yFormat={(v) => String(Math.round(v))}
            ariaLabel="当前英文与中文 Token 数量对比柱状图"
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
          onResetChallenge={handleReset}
        />
      </div>
    </section>
  );
}
