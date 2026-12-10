import { useEffect, useMemo, useState } from 'react';
import { Lock, Pause, Play, RotateCcw, ShieldAlert, SkipBack, SkipForward } from 'lucide-react';
import {
  DEMO_SENTENCE_TOKENS,
  formatAttentionScore,
} from '../math/selfAttention';
import {
  createL03DefaultChallengeInput,
  evaluateL03Challenge,
  LLM_CHALLENGES,
  type L03ChallengeInput,
} from '../math/challenges';
import { ChallengeCard } from '../../../shell/ui/ChallengeCard';
import { MetricCard } from '../../../shell/ui/MetricCard';

const CHALLENGE_META = LLM_CHALLENGES[2];
const DK_OPTIONS = [4, 16, 64, 128, 256, 512] as const;

export function Sim03SelfAttention() {
  const [input, setInput] = useState<L03ChallengeInput>(() => createL03DefaultChallengeInput());
  const [selectedQueryIdx, setSelectedQueryIdx] = useState<number>(1); // Focus on "追逐" (verb peeking at future "老鼠")
  const [matrixMode, setMatrixMode] = useState<'weights' | 'scores'>('weights');
  const [isPlaying, setIsPlaying] = useState(false);

  const evaluation = useMemo(() => evaluateL03Challenge(input), [input]);
  const attn = evaluation.attention;

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setSelectedQueryIdx((prev) => {
        if (prev >= DEMO_SENTENCE_TOKENS.length - 1) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 900);
    return () => window.clearInterval(timer);
  }, [isPlaying]);

  const handleReset = () => {
    setIsPlaying(false);
    setSelectedQueryIdx(1);
    setInput(createL03DefaultChallengeInput());
  };

  const applyPreset = (kind: 'dilemma' | 'vaswani-base' | 'high-dim-safe' | 'tiny-cheat') => {
    setIsPlaying(false);
    if (kind === 'dilemma') {
      setInput(createL03DefaultChallengeInput());
    } else if (kind === 'vaswani-base') {
      setInput({ dk: 64, applyScaling: true, applyCausalMask: true });
    } else if (kind === 'high-dim-safe') {
      setInput({ dk: 512, applyScaling: true, applyCausalMask: true });
    } else {
      setInput({ dk: 4, applyScaling: false, applyCausalMask: true });
    }
  };

  const selectedWeights = attn.weights[selectedQueryIdx] ?? [];
  const selectedScores = attn.maskedScores[selectedQueryIdx] ?? [];
  const selectedOut = attn.output[selectedQueryIdx] ?? [];

  // SVG arc connection layout
  const svgW = 640;
  const svgH = 188;
  const tokenX = (idx: number) => 70 + idx * 125;
  const tokenY = 128;

  return (
    <section className="sim-card" aria-label="Self-Attention 矩阵与梯度饱和实验室">
      <div className="sim-header">
        <div className="sim-title-group">
          <span className="sim-eyebrow">INTERACTIVE LAB 03 · SCALED DOT-PRODUCT ATTENTION</span>
          <h3 className="sim-title">注意力矩阵透视台：QKᵀ/√d_k 防饱和与因果掩码</h3>
        </div>
        <div className="pill-group" role="group" aria-label="模型规格预设">
          <button
            type="button"
            className={`pill-btn ${
              input.dk === 512 && !input.applyScaling && !input.applyCausalMask ? 'active' : ''
            }`}
            onClick={() => applyPreset('dilemma')}
          >
            默认双故障 (d_k=512 无缩放)
          </button>
          <button
            type="button"
            className={`pill-btn ${
              input.dk === 64 && input.applyScaling && input.applyCausalMask ? 'active' : ''
            }`}
            onClick={() => applyPreset('vaswani-base')}
          >
            Vaswani Base (d_k=64)
          </button>
          <button
            type="button"
            className={`pill-btn ${
              input.dk === 512 && input.applyScaling && input.applyCausalMask ? 'active' : ''
            }`}
            onClick={() => applyPreset('high-dim-safe')}
          >
            高维安全态 (d_k=512+缩放)
          </button>
          <button
            type="button"
            className={`pill-btn ${input.dk === 4 && !input.applyScaling ? 'active' : ''}`}
            onClick={() => applyPreset('tiny-cheat')}
          >
            降维反例 (d_k=4)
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
          当前选中查询词 <code>「{DEMO_SENTENCE_TOKENS[selectedQueryIdx]}」</code>。先观察为什么在 <code>d_k=512</code> 且未缩放时，Softmax 几乎把 100% 权重锁死在未来词 <code>「老鼠」</code> 上（梯度趋近于 0）；
          接着依次点击「1/√d_k 缩放：关闭」和「因果掩码：关闭」将它们开启，看未来泄漏瞬间清零（变为 <code>−∞</code>）、梯度峰值起死回生！
        </div>

        {/* Controls */}
        <div className="sim-controls-grid">
          <div className="slider-field">
            <div className="slider-top">
              <span className="slider-label">单头注意力维度 (d_k)</span>
              <span className="slider-value">d_k = {input.dk}（理论 √d_k = {Math.sqrt(input.dk).toFixed(2)}）</span>
            </div>
            <div className="pill-group" role="group" aria-label="选择 d_k 维度">
              {DK_OPTIONS.map((val) => (
                <button
                  key={val}
                  type="button"
                  className={`pill-btn ${input.dk === val ? 'active' : ''}`}
                  onClick={() => setInput((p) => ({ ...p, dk: val }))}
                >
                  {val}
                </button>
              ))}
            </div>
            <span className="slider-help">
              维度越大，点积方差按 d_k 倍线性放大，未缩放时极易把 Softmax 推入极化死区
            </span>
          </div>

          <div className="slider-field" style={{ justifyContent: 'center', gap: '0.5rem' }}>
            <span className="slider-label">两大核心机制开关</span>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
              <button
                type="button"
                className={`toggle-chip ${input.applyScaling ? 'positive-on' : 'danger-on'}`}
                onClick={() => setInput((p) => ({ ...p, applyScaling: !p.applyScaling }))}
              >
                <span>
                  {input.applyScaling
                    ? `1/√d_k 缩放：已开启 (÷${attn.scaleFactor.toFixed(2)})`
                    : '1/√d_k 缩放：关闭 (点积方差爆炸)'}
                </span>
              </button>

              <button
                type="button"
                className={`toggle-chip ${input.applyCausalMask ? 'positive-on' : 'danger-on'}`}
                onClick={() => setInput((p) => ({ ...p, applyCausalMask: !p.applyCausalMask }))}
              >
                <Lock size={14} />
                <span>
                  {input.applyCausalMask
                    ? '因果掩码 (j > i → −∞)：已开启'
                    : '因果掩码：关闭 (正在偷看未来词!)'}
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Metrics */}
        <div className="sim-metrics-grid">
          <MetricCard
            label="实际缩放分母"
            value={input.applyScaling ? `√${input.dk} = ${attn.scaleFactor.toFixed(2)}` : '1.00 (未缩放)'}
            hint={input.applyScaling ? '点积方差已拉回 1.0' : `点积方差被放大 ${input.dk} 倍`}
            tone={input.applyScaling ? 'positive' : 'danger'}
          />
          <MetricCard
            label="平均最大注意力权重"
            value={attn.meanMaxWeight.toFixed(3)}
            hint="越接近 1.000 说明 Softmax 越极化死板（目标 ≤ 0.85）"
            tone={attn.meanMaxWeight <= 0.85 ? 'positive' : 'danger'}
          />
          <MetricCard
            label="Softmax 梯度峰值"
            value={attn.meanSoftmaxJacobianPeak.toFixed(3)}
            hint="p·(1−p) 越近 0 越难反向传播（目标 ≥ 0.12）"
            tone={attn.meanSoftmaxJacobianPeak >= 0.12 ? 'positive' : 'danger'}
          />
          <MetricCard
            label="未来 Token 信息泄漏"
            value={attn.hasFutureLeak ? '存在泄漏!' : '零泄漏 (严格因果)'}
            hint={`平均注意力熵：${attn.meanEntropy.toFixed(2)} bits`}
            tone={attn.hasFutureLeak ? 'danger' : 'positive'}
          />
        </div>

        {/* Step playback for causal token position */}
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
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.4rem' }}>
            <button
              type="button"
              className="btn btn-sm btn-secondary"
              onClick={() => {
                setIsPlaying(false);
                setSelectedQueryIdx(0);
              }}
            >
              <RotateCcw size={13} />
              <span>第 1 词</span>
            </button>
            <button
              type="button"
              className="btn btn-sm btn-secondary"
              disabled={selectedQueryIdx <= 0}
              onClick={() => {
                setIsPlaying(false);
                setSelectedQueryIdx((p) => Math.max(0, p - 1));
              }}
            >
              <SkipBack size={13} />
              <span>前一词</span>
            </button>
            <button
              type="button"
              className="btn btn-sm btn-primary"
              onClick={() => {
                if (selectedQueryIdx >= DEMO_SENTENCE_TOKENS.length - 1) {
                  setSelectedQueryIdx(0);
                }
                setIsPlaying((v) => !v);
              }}
            >
              {isPlaying ? <Pause size={13} /> : <Play size={13} />}
              <span>{isPlaying ? '暂停生成步' : '自回归步进播放'}</span>
            </button>
            <button
              type="button"
              className="btn btn-sm btn-secondary"
              disabled={selectedQueryIdx >= DEMO_SENTENCE_TOKENS.length - 1}
              onClick={() => {
                setIsPlaying(false);
                setSelectedQueryIdx((p) => Math.min(DEMO_SENTENCE_TOKENS.length - 1, p + 1));
              }}
            >
              <SkipForward size={13} />
              <span>下一词</span>
            </button>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem', alignItems: 'center' }}>
            <span style={{ fontSize: '0.78rem', color: 'var(--ink-muted)' }}>当前 Query 词：</span>
            {DEMO_SENTENCE_TOKENS.map((tok, idx) => (
              <button
                key={tok}
                type="button"
                className={`pill-btn ${selectedQueryIdx === idx ? 'active' : ''}`}
                onClick={() => {
                  setIsPlaying(false);
                  setSelectedQueryIdx(idx);
                }}
              >
                {idx + 1}. {tok}
              </button>
            ))}
          </div>
        </div>

        {/* SVG Attention Flow Arcs */}
        <div className="chart-frame">
          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.4rem', marginBottom: '0.35rem' }}>
            <strong style={{ fontSize: '0.86rem', color: 'var(--ink-primary)' }}>
              词元注意力连线图：Query「{DEMO_SENTENCE_TOKENS[selectedQueryIdx]}」→ 正在看哪些 Key？
            </strong>
            {attn.hasFutureLeak && (
              <span className="badge badge-warn">
                <ShieldAlert size={13} />
                <span>红虚线表示非法偷看未来词</span>
              </span>
            )}
          </div>

          <svg
            className="chart-svg"
            viewBox={`0 0 ${svgW} ${svgH}`}
            role="img"
            aria-label="当前 Query 词元对各 Key 词元的注意力连线权重图"
          >
            {DEMO_SENTENCE_TOKENS.map((tok, j) => {
              const w = selectedWeights[j] ?? 0;
              const isFuture = j > selectedQueryIdx;
              const isLeak = isFuture && w > 1e-6;
              const x1 = tokenX(selectedQueryIdx);
              const x2 = tokenX(j);
              const midX = (x1 + x2) / 2;
              const arcHeight = j === selectedQueryIdx ? 58 : 34 + Math.abs(j - selectedQueryIdx) * 20;
              const ctrlY = Math.max(14, tokenY - arcHeight);
              const strokeColor = isLeak
                ? 'var(--accent-danger)'
                : w > 0.35
                ? 'var(--accent-primary)'
                : 'var(--accent-positive)';

              return (
                <g key={tok}>
                  {w > 0.005 && (
                    <path
                      d={
                        j === selectedQueryIdx
                          ? `M ${x1 - 10} ${tokenY - 18} C ${x1 - 24} ${ctrlY}, ${x1 + 24} ${ctrlY}, ${x1 + 10} ${tokenY - 18}`
                          : `M ${x1} ${tokenY - 18} Q ${midX} ${ctrlY} ${x2} ${tokenY - 18}`
                      }
                      fill="none"
                      stroke={strokeColor}
                      strokeWidth={Math.max(1.2, w * 8)}
                      strokeOpacity={Math.max(0.22, Math.min(0.95, w + 0.18))}
                      strokeDasharray={isLeak ? '5 3' : undefined}
                    />
                  )}
                  <text
                    x={x2}
                    y={tokenY + 35}
                    textAnchor="middle"
                    fontSize={10.5}
                    fontWeight={700}
                    fontFamily="var(--font-mono)"
                    fill={isLeak ? 'var(--accent-danger)' : 'var(--ink-secondary)'}
                  >
                    {isFuture && input.applyCausalMask ? '掩码 0%' : `${(w * 100).toFixed(1)}%`}
                  </text>
                  <rect
                    x={x2 - 40}
                    y={tokenY - 14}
                    width={80}
                    height={32}
                    rx={8}
                    fill={
                      j === selectedQueryIdx
                        ? 'var(--accent-primary-soft)'
                        : isFuture && input.applyCausalMask
                        ? 'var(--bg-subtle)'
                        : 'var(--bg-surface)'
                    }
                    stroke={
                      j === selectedQueryIdx
                        ? 'var(--accent-primary)'
                        : isLeak
                        ? 'var(--accent-danger)'
                        : 'var(--border-strong)'
                    }
                    strokeWidth={j === selectedQueryIdx ? 2 : 1.2}
                  />
                  <text
                    x={x2}
                    y={tokenY + 6}
                    textAnchor="middle"
                    fontSize={13}
                    fontWeight={700}
                    fill="var(--ink-primary)"
                  >
                    {tok}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* 5x5 Matrix Heatmap + Output Preview */}
        <div className="compare-grid">
          <div className="compare-card" style={{ minWidth: 0 }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '0.5rem',
                marginBottom: '0.6rem',
              }}
            >
              <strong style={{ fontSize: '0.9rem', color: 'var(--ink-primary)' }}>
                5×5 注意力矩阵（点击行切换 Query）
              </strong>
              <div className="pill-group" role="group" aria-label="矩阵数值模式">
                <button
                  type="button"
                  className={`pill-btn ${matrixMode === 'weights' ? 'active' : ''}`}
                  onClick={() => setMatrixMode('weights')}
                >
                  权重 A (Softmax)
                </button>
                <button
                  type="button"
                  className={`pill-btn ${matrixMode === 'scores' ? 'active' : ''}`}
                  onClick={() => setMatrixMode('scores')}
                >
                  掩码前/后得分 S
                </button>
              </div>
            </div>

            <div className="data-table-wrap" style={{ overflowX: 'auto' }}>
              <table className="data-table" style={{ fontSize: '0.74rem', width: '100%' }}>
                <thead>
                  <tr>
                    <th style={{ padding: '0.4rem 0.3rem', whiteSpace: 'nowrap' }}>Q \ K</th>
                    {DEMO_SENTENCE_TOKENS.map((kTok) => (
                      <th key={kTok} className="num" style={{ padding: '0.4rem 0.28rem', whiteSpace: 'nowrap' }}>
                        {kTok}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {DEMO_SENTENCE_TOKENS.map((qTok, i) => (
                    <tr
                      key={qTok}
                      onClick={() => {
                        setIsPlaying(false);
                        setSelectedQueryIdx(i);
                      }}
                      style={{
                        cursor: 'pointer',
                        outline: selectedQueryIdx === i ? '2px solid var(--accent-primary)' : undefined,
                      }}
                    >
                      <td style={{ padding: '0.4rem 0.3rem', whiteSpace: 'nowrap' }}>
                        <strong>{qTok}</strong>
                      </td>
                      {DEMO_SENTENCE_TOKENS.map((_, j) => {
                        const weight = attn.weights[i][j];
                        const score = attn.maskedScores[i][j];
                        const isMasked = input.applyCausalMask && j > i;
                        const isLeak = !input.applyCausalMask && j > i && weight > 0.05;
                        const alpha = isMasked ? 0 : Math.min(0.65, weight * 0.72);
                        return (
                          <td
                            key={j}
                            className="num mono"
                            style={{
                              background: isMasked
                                ? 'var(--bg-subtle)'
                                : isLeak
                                ? 'var(--accent-danger-soft)'
                                : `rgba(29, 78, 216, ${alpha.toFixed(2)})`,
                              color: isMasked
                                ? 'var(--ink-faint)'
                                : isLeak
                                ? 'var(--accent-danger)'
                                : weight > 0.55 && matrixMode === 'weights'
                                ? 'var(--ink-primary)'
                                : 'var(--ink-primary)',
                              fontWeight: weight > 0.3 ? 700 : 400,
                              padding: '0.4rem 0.28rem',
                              whiteSpace: 'nowrap',
                            }}
                          >
                            {matrixMode === 'weights'
                              ? `${(weight * 100).toFixed(1)}%`
                              : formatAttentionScore(score)}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="compare-card">
            <strong style={{ fontSize: '0.9rem', color: 'var(--ink-primary)' }}>
              当前词「{DEMO_SENTENCE_TOKENS[selectedQueryIdx]}」的加权输出 O = A · V
            </strong>
            <p style={{ fontSize: '0.8rem', color: 'var(--ink-muted)', marginTop: '0.35rem' }}>
              行权重和严格等于 {(selectedWeights.reduce((a, b) => a + b, 0) * 100).toFixed(1)}%，本行熵为{' '}
              {(attn.rowEntropies[selectedQueryIdx] ?? 0).toFixed(2)} bits。
            </p>
            <div className="data-table-wrap">
              <table className="data-table" style={{ fontSize: '0.78rem' }}>
                <thead>
                  <tr>
                    <th>输出向量各维</th>
                    <th className="num">融合后输出值</th>
                    <th className="num">当前行得分 S</th>
                  </tr>
                </thead>
                <tbody>
                  {selectedOut.map((val, dimIdx) => (
                    <tr key={dimIdx}>
                      <td>语义通道 v[{dimIdx}]</td>
                      <td className="num mono">{val.toFixed(3)}</td>
                      <td className="num mono">
                        {DEMO_SENTENCE_TOKENS[dimIdx]
                          ? `${DEMO_SENTENCE_TOKENS[dimIdx]}: ${formatAttentionScore(selectedScores[dimIdx] ?? 0)}`
                          : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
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
          onResetChallenge={handleReset}
        />
      </div>
    </section>
  );
}
