import { FigureCard, FigureStack } from '../../../shell/ui/FigureCard';
import {
  LIU_2023_BENCHMARKS,
  predictPositionalAccuracyPct,
} from '../math/longContextRecall';

// Exact 20-doc multi-doc QA curve (Liu et al. 2023 anchors + smooth model interpolation)
const POS_20 = Array.from({ length: 20 }, (_, i) => i + 1);
const qaCurve20 = POS_20.map((pos) => ({
  pos,
  pct: predictPositionalAccuracyPct({
    relativeDepth: (pos - 1) / 19,
    numDocs: 20,
    totalContextTokens: 4000,
    taskMode: 'multi-doc-qa',
  }),
}));

const niahCurve20 = POS_20.map((pos) => ({
  pos,
  pct: predictPositionalAccuracyPct({
    relativeDepth: (pos - 1) / 19,
    numDocs: 20,
    totalContextTokens: 4000,
    taskMode: 'synthetic-kv',
  }),
}));

// Context Rot decay across expanding total context tokens (4K -> 128K)
const CONTEXT_LENGTHS = [
  { label: '4K', tokens: 4000, docs: 12 },
  { label: '16K', tokens: 16000, docs: 24 },
  { label: '32K', tokens: 32000, docs: 36 },
  { label: '64K', tokens: 64000, docs: 48 },
  { label: '128K', tokens: 128000, docs: 60 },
];

const rotMiddleSeries = CONTEXT_LENGTHS.map((c) => ({
  ...c,
  pct: predictPositionalAccuracyPct({
    relativeDepth: 0.5,
    numDocs: c.docs,
    totalContextTokens: c.tokens,
    taskMode: 'multi-doc-qa',
  }),
}));

const rerankTopSeries = CONTEXT_LENGTHS.map((c) => ({
  ...c,
  // Reranked & pruned to Top-5 placed at Pos 1 (~1.5K clean tokens)
  pct: predictPositionalAccuracyPct({
    relativeDepth: 0.0,
    numDocs: 5,
    totalContextTokens: 1500,
    taskMode: 'multi-doc-qa',
  }),
}));

function buildPolyline(pts: Array<[number, number]>): string {
  return pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
}

export function Fig06LostInMiddle() {
  // ===== Figure 1: U-Shaped Multi-Doc QA Curve =====
  const uX0 = 66;
  const uX1 = 684;
  const uY0 = 46;
  const uY1 = 258;
  const yMin = 40;
  const yMax = 104;

  const mapPosX = (pos: number) => uX0 + ((pos - 1) / 19) * (uX1 - uX0);
  const mapPctY = (pct: number) =>
    uY1 - ((Math.max(yMin, Math.min(yMax, pct)) - yMin) / (yMax - yMin)) * (uY1 - uY0);

  const qaPts = buildPolyline(qaCurve20.map((d) => [mapPosX(d.pos), mapPctY(d.pct)]));
  const niahPts = buildPolyline(niahCurve20.map((d) => [mapPosX(d.pos), mapPctY(d.pct)]));
  const closedY = mapPctY(LIU_2023_BENCHMARKS.closedBookPct);

  // ===== Figure 2: Context Rot Decay Curve (Right side) =====
  const rX0 = 398;
  const rX1 = 690;
  const rY0 = 52;
  const rY1 = 238;
  const mapRotX = (idx: number) => rX0 + (idx / (CONTEXT_LENGTHS.length - 1)) * (rX1 - rX0);
  const mapRotY = (pct: number) => rY1 - ((pct - 30) / 60) * (rY1 - rY0);

  const rotMidPts = buildPolyline(
    rotMiddleSeries.map((d, i) => [mapRotX(i), mapRotY(d.pct)]),
  );
  const rerankPts = buildPolyline(
    rerankTopSeries.map((d, i) => [mapRotX(i), mapRotY(d.pct)]),
  );

  return (
    <FigureStack>
      {/* ===== FIGURE 1: Liu et al. (2023) U-Shaped Curve ===== */}
      <FigureCard
        eyebrow="FIG 01 · LOST IN THE MIDDLE (LIU ET AL., 2023)"
        title="多文档问答 U 型位置准确率曲线 vs 大海捞针（NIAH）假象与闭卷基线"
        caption="在 20 篇文档（约 4K tokens）的 Natural Questions 评测中，GPT-3.5-Turbo 在首位（Primacy）达 75.8%、末位（Recency）回升至 63.2%，而中段第 10 位跌至 53.8%——低于零文档闭卷基线（56.1%）；30 篇文档中段更跌至 50.5%。顶部合成键值提取（NIAH）近乎 100% 满分，却会掩盖真实多文档推理退化。"
        footnote="出处：Liu et al. (2023) Table 1, Table 6 & Table 7；实心锚点为论文原表实测值，连续曲线由 longContextRecall.ts 生成。"
      >
        <svg
          viewBox="0 0 720 326"
          role="img"
          aria-label="Liu 等人 2023 多文档问答 U 型准确率曲线图，标注首因高峰、中段跌破闭卷基线、近因回升与 NIAH 合成上限"
        >
          {/* Plot surface */}
          <rect x={uX0} y={uY0} width={uX1 - uX0} height={uY1 - uY0} rx={6} fill="var(--bg-surface)" stroke="var(--border-subtle)" />

          {/* Three vertical zones: Primacy / Middle Trough / Recency */}
          <rect x={uX0} y={uY0} width={mapPosX(3.5) - uX0} height={uY1 - uY0} fill="var(--accent-positive-soft)" opacity={0.5} />
          <rect x={mapPosX(6.5)} y={uY0} width={mapPosX(15.5) - mapPosX(6.5)} height={uY1 - uY0} fill="var(--accent-danger-soft)" opacity={0.5} />
          <rect x={mapPosX(17.5)} y={uY0} width={uX1 - mapPosX(17.5)} height={uY1 - uY0} fill="var(--accent-primary-soft)" opacity={0.5} />

          {/* Zone headers */}
          <text x={(uX0 + mapPosX(3.5)) / 2} y={32} textAnchor="middle" fontSize={11.5} fontWeight={700} fill="var(--accent-positive)">
            首因区（Primacy）
          </text>
          <text x={mapPosX(11)} y={32} textAnchor="middle" fontSize={11.5} fontWeight={700} fill="var(--accent-danger)">
            中间迷失谷底（Lost in the Middle）
          </text>
          <text x={(mapPosX(17.5) + uX1) / 2} y={32} textAnchor="middle" fontSize={11.5} fontWeight={700} fill="var(--accent-primary)">
            近因区（Recency）
          </text>

          {/* Y grid */}
          {[40, 50, 60, 70, 80, 90, 100].map((v) => {
            const y = mapPctY(v);
            return (
              <g key={`uy-${v}`}>
                <line x1={uX0} y1={y} x2={uX1} y2={y} stroke="var(--chart-grid)" strokeWidth={1} />
                <text x={uX0 - 8} y={y + 4} textAnchor="end" fontSize={11} fill="var(--chart-label)">
                  {v}%
                </text>
              </g>
            );
          })}

          {/* X ticks */}
          {[1, 5, 10, 15, 20].map((pos) => (
            <text key={`up-${pos}`} x={mapPosX(pos)} y={uY1 + 17} textAnchor="middle" fontSize={11} fill="var(--chart-label)">
              第 {pos} 位
            </text>
          ))}

          {/* Closed-book baseline (56.1%) */}
          <line
            x1={uX0}
            y1={closedY}
            x2={uX1}
            y2={closedY}
            stroke="var(--accent-warning)"
            strokeWidth={1.8}
            strokeDasharray="6,4"
          />
          <rect x={uX0 + 10} y={closedY + 10} width={162} height={20} rx={4} fill="var(--bg-surface)" stroke="var(--accent-warning-border)" />
          <text x={uX0 + 91} y={closedY + 24} textAnchor="middle" fontSize={10.5} fontWeight={700} fill="var(--accent-warning)">
            无文档闭卷基线 = {LIU_2023_BENCHMARKS.closedBookPct}%
          </text>

          {/* Synthetic NIAH upper curve */}
          <polyline fill="none" stroke="var(--accent-purple)" strokeWidth={2} strokeDasharray="5,4" points={niahPts} />
          <text x={mapPosX(11)} y={mapPctY(91.5)} textAnchor="middle" fontSize={10.5} fontWeight={700} fill="var(--accent-purple)">
            合成大海捞针（NIAH）：接近 95%–100% 假象
          </text>

          {/* Multi-doc QA U-shaped curve */}
          <polyline fill="none" stroke="var(--accent-danger)" strokeWidth={2.9} points={qaPts} />

          {/* Exact paper anchor dots & labels */}
          {LIU_2023_BENCHMARKS.twentyDocs.map((pt) => {
            const cx = mapPosX(pt.pos);
            const cy = mapPctY(pt.pct);
            const isTrough = pt.pos === 10;
            return (
              <g key={`anc-${pt.pos}`}>
                <circle
                  cx={cx}
                  cy={cy}
                  r={isTrough ? 5.5 : 4.5}
                  fill={pt.pos === 1 ? 'var(--accent-positive)' : pt.pos === 20 ? 'var(--accent-primary)' : 'var(--accent-danger)'}
                  stroke="var(--bg-surface)"
                  strokeWidth={1.6}
                />
                <text
                  x={pt.pos === 1 ? cx + 8 : pt.pos === 20 ? cx - 6 : pt.pos === 15 ? cx - 6 : cx}
                  y={isTrough ? cy - 18 : cy - 10}
                  textAnchor={pt.pos === 1 ? 'start' : pt.pos === 20 ? 'end' : 'middle'}
                  fontSize={11}
                  fontWeight={700}
                  fontFamily="var(--font-mono)"
                  fill={pt.pos === 1 ? 'var(--accent-positive)' : pt.pos === 20 ? 'var(--accent-primary)' : 'var(--accent-danger)'}
                >
                  {pt.pct.toFixed(1)}%{isTrough ? '（跌破闭卷）' : ''}
                </text>
              </g>
            );
          })}

          {/* 30-doc middle trough marker */}
          <circle cx={mapPosX(10)} cy={mapPctY(LIU_2023_BENCHMARKS.thirtyDocsMiddlePct)} r={4} fill="var(--ink-muted)" />
          <text x={mapPosX(10)} y={mapPctY(LIU_2023_BENCHMARKS.thirtyDocsMiddlePct) + 18} textAnchor="middle" fontSize={10.5} fill="var(--ink-secondary)">
            30 篇文档中段进一步跌至 {LIU_2023_BENCHMARKS.thirtyDocsMiddlePct}%
          </text>

          {/* Axis labels */}
          <text x={(uX0 + uX1) / 2} y={295} textAnchor="middle" fontSize={12} fontWeight={600} fill="var(--ink-secondary)">
            唯一包含答案的关键文档在 20 篇上下文中的位置
          </text>
          <text
            x={18}
            y={(uY0 + uY1) / 2}
            textAnchor="middle"
            fontSize={11}
            fill="var(--ink-muted)"
            transform={`rotate(-90, 18, ${(uY0 + uY1) / 2})`}
          >
            问答准确率 (%)
          </text>
        </svg>
      </FigureCard>

      {/* ===== FIGURE 2: Attention Budget Dilution & Context Rot ===== */}
      <FigureCard
        eyebrow="FIG 02 · ATTENTION BUDGET DILUTION & CONTEXT ROT"
        title="上下文扩张下的注意力稀释机制与 Context Rot 衰减曲线"
        caption="稠密自注意力须在 O(n²) 配对关系中切分有限注意力预算。无关干扰文档从 5 篇增至 30 篇时，配对数放大 36 倍、核心证据被淹没；盲目将窗口扩至 128K 而不做精排截断，中段推理精度持续下滑，而“Rerank 截断至 Top-5 并置顶”可将准确率稳定锁在高位。"
        footnote="出处：Anthropic Context Engineering (2025) & Liu et al. (2023) Fig. 11；右图由 longContextRecall.ts 计算。"
      >
        <svg
          viewBox="0 0 720 302"
          role="img"
          aria-label="注意力预算稀释与 Context Rot 衰减示意图：左侧展示干扰文档稀释注意力，右侧展示 4K 至 128K 的衰减曲线与 Rerank 救援"
        >
          {/* Left Panel: Attention Dilution Schematic */}
          <rect x={14} y={14} width={346} height={274} rx={10} fill="var(--bg-surface)" stroke="var(--border-strong)" />
          <text x={187} y={37} textAnchor="middle" fontSize={12.5} fontWeight={700} fill="var(--ink-primary)">
            注意力预算（Attention Budget）如何被稀释？
          </text>

          {/* Case A: Clean Top-5 Context */}
          <rect x={28} y={52} width={318} height={96} rx={8} fill="var(--accent-positive-soft)" stroke="var(--accent-positive-border)" />
          <text x={40} y={71} fontSize={11.5} fontWeight={700} fill="var(--accent-positive)">
            精简窗口（K = 5 篇，核心证据置顶）
          </text>
          {/* 5 doc blocks with tall focused attention bar on Doc 1 */}
          {[0, 1, 2, 3, 4].map((i) => {
            const x = 40 + i * 58;
            const isGold = i === 0;
            const barH = isGold ? 34 : 10;
            return (
              <g key={`c5-${i}`}>
                <rect
                  x={x}
                  y={122 - barH}
                  width={48}
                  height={barH}
                  rx={4}
                  fill={isGold ? 'var(--accent-positive)' : 'var(--border-strong)'}
                />
                <text x={x + 24} y={138} textAnchor="middle" fontSize={10} fontWeight={isGold ? 700 : 400} fill={isGold ? 'var(--accent-positive)' : 'var(--ink-muted)'}>
                  {isGold ? '核心证据' : `背景 ${i}`}
                </text>
              </g>
            );
          })}

          {/* Case B: Bloated 30-doc Context */}
          <rect x={28} y={162} width={318} height={114} rx={8} fill="var(--accent-danger-soft)" stroke="var(--accent-danger-border)" />
          <text x={40} y={181} fontSize={11.5} fontWeight={700} fill="var(--accent-danger)">
            塞满窗口（K = 30 篇，n² 配对暴涨 36×）
          </text>
          {/* 24 tiny doc slivers smeared evenly with gold buried in middle */}
          {Array.from({ length: 24 }, (_, i) => {
            const x = 40 + i * 12.2;
            const isGold = i === 11;
            const barH = isGold ? 16 : i < 2 || i > 21 ? 15 : 9;
            return (
              <rect
                key={`c30-${i}`}
                x={x}
                y={236 - barH}
                width={9.5}
                height={barH}
                rx={2}
                fill={isGold ? 'var(--accent-danger)' : 'var(--border-strong)'}
              />
            );
          })}
          <text x={180} y={211} textAnchor="middle" fontSize={10} fontWeight={700} fill="var(--accent-danger)">
            ↓ 证据埋在中段，注意力被 29 篇噪声摊薄
          </text>
          <text x={40} y={260} fontSize={10.5} fill="var(--ink-secondary)">
            配对注意力 O(n²) + 位置外推衰减 → Context Rot 渐进退化
          </text>

          {/* Right Panel: Context Rot Curve (4K -> 128K) */}
          <rect x={374} y={14} width={332} height={274} rx={10} fill="var(--bg-surface)" stroke="var(--border-strong)" />
          <text x={540} y={37} textAnchor="middle" fontSize={12.5} fontWeight={700} fill="var(--ink-primary)">
            窗口扩张下的 Context Rot vs 精排截断
          </text>

          {/* Grid */}
          {[40, 55, 70, 85].map((pct) => {
            const y = mapRotY(pct);
            return (
              <g key={`ry-${pct}`}>
                <line x1={rX0} y1={y} x2={rX1} y2={y} stroke="var(--chart-grid)" strokeWidth={1} />
                <text x={rX0 - 6} y={y + 4} textAnchor="end" fontSize={10} fill="var(--chart-label)">
                  {pct}%
                </text>
              </g>
            );
          })}
          {CONTEXT_LENGTHS.map((c, idx) => (
            <text key={c.label} x={mapRotX(idx)} y={rY1 + 16} textAnchor="middle" fontSize={10.5} fill="var(--chart-label)">
              {c.label}
            </text>
          ))}

          {/* Curves */}
          <polyline fill="none" stroke="var(--accent-positive)" strokeWidth={2.6} points={rerankPts} />
          <polyline fill="none" stroke="var(--accent-danger)" strokeWidth={2.7} points={rotMidPts} />

          {rerankTopSeries.map((d, i) => (
            <circle key={`rr-${d.label}`} cx={mapRotX(i)} cy={mapRotY(d.pct)} r={3.8} fill="var(--accent-positive)" />
          ))}
          {rotMiddleSeries.map((d, i) => (
            <circle key={`rm-${d.label}`} cx={mapRotX(i)} cy={mapRotY(d.pct)} r={4} fill="var(--accent-danger)" />
          ))}

          {/* Labels */}
          <text x={mapRotX(2)} y={mapRotY(rerankTopSeries[0].pct) - 10} textAnchor="middle" fontSize={10.5} fontWeight={700} fill="var(--accent-positive)">
            Rerank 截断 Top-5 置顶（稳定 {rerankTopSeries[0].pct.toFixed(1)}%）
          </text>
          <text x={mapRotX(2.4)} y={mapRotY(rotMiddleSeries[2].pct) + 18} textAnchor="middle" fontSize={10.5} fontWeight={700} fill="var(--accent-danger)">
            直接堆满窗口（{rotMiddleSeries[0].pct.toFixed(0)}% → {rotMiddleSeries[4].pct.toFixed(0)}%）
          </text>

          <text x={(rX0 + rX1) / 2} y={276} textAnchor="middle" fontSize={11} fontWeight={600} fill="var(--ink-secondary)">
            输入上下文总长度（盲目塞文档 ≠ 更高精度）
          </text>
        </svg>
      </FigureCard>
    </FigureStack>
  );
}
