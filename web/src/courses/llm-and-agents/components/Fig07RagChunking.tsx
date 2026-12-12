import { FigureCard, FigureStack } from '../../../shell/ui/FigureCard';

// Smooth programmatic Chunk Size Tradeoff curves over L in [40, 1200] chars/tokens:
//   - Semantic Integrity (rises sharply from torn sentence fragments -> saturates ~1.0 above 250)
//   - Signal-to-Noise Density (decays as irrelevant paragraphs dilute the chunk vector & trigger Context Rot)
//   - End-to-End RAG Quality = Integrity * Density (classic inverted-U peaking around 200-350)
const CHUNK_SIZES = Array.from({ length: 59 }, (_, i) => 40 + i * 20);
const chunkTradeoff = CHUNK_SIZES.map((sz) => {
  const integrity = 1 - Math.exp(-Math.pow((sz - 20) / 145, 1.35));
  const snrDensity = 1 / (1 + Math.pow(sz / 560, 1.65));
  const endToEnd = Math.min(0.95, 1.18 * integrity * snrDensity);
  return { sz, integrity: integrity * 100, snrDensity: snrDensity * 100, endToEnd: endToEnd * 100 };
});

const bestChunkPt = chunkTradeoff.reduce((a, b) => (b.endToEnd > a.endToEnd ? b : a), chunkTradeoff[0]);

function buildPolyline(pts: Array<[number, number]>): string {
  return pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
}

export function Fig07RagChunking() {
  // ===== Figure 2: Inverted-U Chunk Granularity Coordinates =====
  const cX0 = 66;
  const cX1 = 684;
  const cY0 = 50;
  const cY1 = 248;
  const mapSZ = (sz: number) => cX0 + ((sz - 40) / (1200 - 40)) * (cX1 - cX0);
  const mapPct = (pct: number) => cY1 - (pct / 105) * (cY1 - cY0);

  const intPts = buildPolyline(chunkTradeoff.map((d) => [mapSZ(d.sz), mapPct(d.integrity)]));
  const snrPts = buildPolyline(chunkTradeoff.map((d) => [mapSZ(d.sz), mapPct(d.snrDensity)]));
  const e2ePts = buildPolyline(chunkTradeoff.map((d) => [mapSZ(d.sz), mapPct(d.endToEnd)]));

  return (
    <FigureStack>
      {/* ===== FIGURE 1: Production Hybrid RAG Pipeline Architecture ===== */}
      <FigureCard
        eyebrow="FIG 01 · PRODUCTION HYBRID RAG PIPELINE"
        title="生产级混合 RAG 管道架构：重叠切块 → BM25 + Dense 并行 → RRF 融合 → 精排 → 溯源生成"
        caption="上游以句界对齐 + 15%–20% Overlap 保住“实体型号与关键数值”不断裂；召回阶段并行运行 BM25 词法匹配与 Dense 向量检索，经 RRF 倒数排名融合消除量纲差异，再由 Cross-Encoder 精排截断至 Top-3~5 置顶防中间迷失，最终带引用溯源生成。"
        footnote="出处：Lewis et al. (2020) RAG 原论文（626M RAG 44.5 EM 胜 T5-11B 36.6 EM；FEVER BM25 75.1 胜 DPR 74.5）及工业 Hybrid RAG 标准。"
      >
        <svg
          viewBox="0 0 720 342"
          role="img"
          aria-label="生产级混合 RAG 架构图：包含重叠切块、BM25 与稠密向量并行检索、RRF 融合、Cross-Encoder 重排与溯源生成"
        >
          <defs>
            <marker
              id="llm-f07a-arrow"
              viewBox="0 0 10 10"
              refX="8.5"
              refY="5"
              markerWidth="6.5"
              markerHeight="6.5"
              orient="auto"
            >
              <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="var(--ink-muted)" />
            </marker>
          </defs>

          {/* Top Stage Badges */}
          {[
            { x: 76, t: '1. 重叠切块入库' },
            { x: 238, t: '2. 双路并行粗召回' },
            { x: 382, t: '3. RRF 排名融合' },
            { x: 512, t: '4. Cross-Encoder 重排' },
            { x: 644, t: '5. 溯源生成' },
          ].map((st) => (
            <text key={st.t} x={st.x} y={24} textAnchor="middle" fontSize={11} fontWeight={700} fill="var(--ink-secondary)">
              {st.t}
            </text>
          ))}

          {/* Stage 1: Overlapping Sentence Chunking */}
          <rect x={14} y={40} width={124} height={192} rx={9} fill="var(--bg-surface)" stroke="var(--accent-primary-border)" strokeWidth={1.4} />
          <text x={76} y={62} textAnchor="middle" fontSize={11.5} fontWeight={700} fill="var(--accent-primary)">
            句界对齐 + Overlap
          </text>
          <rect x={24} y={74} width={104} height={36} rx={5} fill="var(--accent-primary-soft)" stroke="var(--accent-primary-border)" />
          <text x={76} y={90} textAnchor="middle" fontSize={10} fontWeight={600} fill="var(--ink-primary)">Chunk 1（完整句）</text>
          <text x={76} y={103} textAnchor="middle" fontSize={9.5} fill="var(--accent-primary)">含 X9-Pro 规格…</text>

          {/* Overlap bridge */}
          <rect x={32} y={113} width={88} height={18} rx={4} fill="var(--accent-warning-soft)" stroke="var(--accent-warning-border)" />
          <text x={76} y={126} textAnchor="middle" fontSize={9.5} fontWeight={700} fill="var(--accent-warning)">
            15%–20% 滑动重叠
          </text>

          <rect x={24} y={134} width={104} height={36} rx={5} fill="var(--accent-primary-soft)" stroke="var(--accent-primary-border)" />
          <text x={76} y={150} textAnchor="middle" fontSize={10} fontWeight={600} fill="var(--ink-primary)">Chunk 2（完整句）</text>
          <text x={76} y={163} textAnchor="middle" fontSize={9.5} fill="var(--accent-primary)">X9-Pro 满载 320W</text>

          <text x={76} y={194} textAnchor="middle" fontSize={10} fill="var(--ink-muted)">
            非参数化外部索引
          </text>
          <text x={76} y={210} textAnchor="middle" fontSize={10} fontWeight={600} fill="var(--accent-positive)">
            支持零重训热更新
          </text>

          {/* Fork arrows 1 -> 2 */}
          <path d="M 138 110 C 154 110, 152 84, 168 84" fill="none" stroke="var(--ink-muted)" strokeWidth={1.4} markerEnd="url(#llm-f07a-arrow)" />
          <path d="M 138 158 C 154 158, 152 184, 168 184" fill="none" stroke="var(--ink-muted)" strokeWidth={1.4} markerEnd="url(#llm-f07a-arrow)" />

          {/* Stage 2 Top: BM25 Lexical */}
          <rect x={172} y={40} width={132} height={86} rx={9} fill="var(--accent-positive-soft)" stroke="var(--accent-positive-border)" strokeWidth={1.4} />
          <text x={238} y={62} textAnchor="middle" fontSize={11.5} fontWeight={700} fill="var(--accent-positive)">
            BM25 词法检索
          </text>
          <text x={238} y={81} textAnchor="middle" fontSize={10.5} fill="var(--ink-primary)">
            倒排索引 · 精确字面
          </text>
          <text x={238} y={99} textAnchor="middle" fontSize={10} fill="var(--ink-secondary)">
            死咬型号 X9-Pro / ERR
          </text>
          <text x={238} y={115} textAnchor="middle" fontSize={9.5} fill="var(--accent-positive)">
            （FEVER 反超 DPR）
          </text>

          {/* Stage 2 Bottom: Dense Vector */}
          <rect x={172} y={146} width={132} height={86} rx={9} fill="var(--accent-primary-soft)" stroke="var(--accent-primary-border)" strokeWidth={1.4} />
          <text x={238} y={168} textAnchor="middle" fontSize={11.5} fontWeight={700} fill="var(--accent-primary)">
            Dense 向量检索
          </text>
          <text x={238} y={187} textAnchor="middle" fontSize={10.5} fill="var(--ink-primary)">
            FAISS / HNSW · MIPS
          </text>
          <text x={238} y={205} textAnchor="middle" fontSize={10} fill="var(--ink-secondary)">
            抓同义改写与跨表达
          </text>
          <text x={238} y={221} textAnchor="middle" fontSize={9.5} fill="var(--accent-primary)">
            （NQ 44.0 胜 BM25）
          </text>

          {/* Merge arrows 2 -> 3 */}
          <path d="M 304 84 C 318 84, 318 126, 330 126" fill="none" stroke="var(--ink-muted)" strokeWidth={1.4} markerEnd="url(#llm-f07a-arrow)" />
          <path d="M 304 184 C 318 184, 318 146, 330 146" fill="none" stroke="var(--ink-muted)" strokeWidth={1.4} markerEnd="url(#llm-f07a-arrow)" />

          {/* Stage 3: RRF Fusion */}
          <rect x={334} y={76} width={96} height={120} rx={9} fill="var(--bg-surface)" stroke="var(--accent-purple)" strokeWidth={1.4} />
          <text x={382} y={102} textAnchor="middle" fontSize={11.5} fontWeight={700} fill="var(--accent-purple)">
            RRF 融合
          </text>
          <text x={382} y={124} textAnchor="middle" fontSize={10} fontFamily="var(--font-mono)" fill="var(--ink-primary)">
            Σ 1/(k+rank)
          </text>
          <text x={382} y={148} textAnchor="middle" fontSize={10} fill="var(--ink-secondary)">
            免量纲对齐
          </text>
          <text x={382} y={166} textAnchor="middle" fontSize={10} fill="var(--ink-secondary)">
            合并双路 Top-50
          </text>
          <text x={382} y={184} textAnchor="middle" fontSize={9.5} fill="var(--ink-muted)">
            k 常取 60
          </text>

          {/* Arrow 3 -> 4 */}
          <line x1={430} y1={136} x2={450} y2={136} stroke="var(--ink-muted)" strokeWidth={1.4} markerEnd="url(#llm-f07a-arrow)" />

          {/* Stage 4: Cross-Encoder Rerank */}
          <rect x={454} y={62} width={116} height={148} rx={9} fill="var(--accent-warning-soft)" stroke="var(--accent-warning-border)" strokeWidth={1.4} />
          <text x={512} y={86} textAnchor="middle" fontSize={11.5} fontWeight={700} fill="var(--accent-warning)">
            Cross-Encoder
          </text>
          <text x={512} y={103} textAnchor="middle" fontSize={11} fontWeight={700} fill="var(--ink-primary)">
            交互精排 + 截断
          </text>
          <rect x={464} y={116} width={96} height={22} rx={4} fill="var(--bg-surface)" stroke="var(--accent-positive)" />
          <text x={512} y={131} textAnchor="middle" fontSize={10} fontWeight={700} fill="var(--accent-positive)">
            截留 Top 3–5 置顶
          </text>
          <text x={512} y={158} textAnchor="middle" fontSize={10} fill="var(--ink-secondary)">
            剔除低分干扰片段
          </text>
          <text x={512} y={175} textAnchor="middle" fontSize={10} fill="var(--ink-secondary)">
            防止中间迷失与
          </text>
          <text x={512} y={191} textAnchor="middle" fontSize={10} fill="var(--ink-secondary)">
            K &gt; 10 精度回落
          </text>

          {/* Arrow 4 -> 5 */}
          <line x1={570} y1={136} x2={590} y2={136} stroke="var(--ink-muted)" strokeWidth={1.4} markerEnd="url(#llm-f07a-arrow)" />

          {/* Stage 5: Grounded Generation */}
          <rect x={594} y={62} width={112} height={148} rx={9} fill="var(--accent-positive-soft)" stroke="var(--accent-positive)" strokeWidth={1.5} />
          <text x={650} y={88} textAnchor="middle" fontSize={11.5} fontWeight={700} fill="var(--accent-positive)">
            LLM 溯源生成
          </text>
          <text x={650} y={112} textAnchor="middle" fontSize={10.5} fill="var(--ink-primary)">
            条件生成 p(y|x, z)
          </text>
          <rect x={604} y={124} width={92} height={40} rx={5} fill="var(--bg-surface)" stroke="var(--border-subtle)" />
          <text x={650} y={140} textAnchor="middle" fontSize={10} fontWeight={600} fill="var(--ink-primary)">
            答案 + [引用 ID]
          </text>
          <text x={650} y={156} textAnchor="middle" fontSize={9.5} fill="var(--accent-positive)">
            无证据则拒答
          </text>
          <text x={650} y={186} textAnchor="middle" fontSize={10} fill="var(--ink-secondary)">
            可审可验、低幻觉
          </text>

          {/* Bottom Empirical & Boundary Footer Strip (2 stacked lines strictly inside x <= 696) */}
          <rect x={14} y={248} width={692} height={78} rx={8} fill="var(--bg-subtle)" stroke="var(--border-subtle)" />
          <text x={28} y={268} fontSize={11} fontWeight={700} fill="var(--ink-primary)">
            关键边界提醒（Lewis et al., 2020 &amp; Anthropic 2025）：
          </text>
          <text x={28} y={288} fontSize={10.5} fill="var(--ink-secondary)">
            ① 仅 626M 参数 RAG（44.5 EM）胜 18× 体积闭卷 T5-11B（36.6 EM）
          </text>
          <text x={28} y={308} fontSize={10.5} fill="var(--ink-secondary)">
            ② 开放创意微调易触发检索坍缩   ③ 高频变动代码库宜改用 glob/grep 即时检索
          </text>
        </svg>
      </FigureCard>

      {/* ===== FIGURE 2: Inverted-U Chunk Granularity Tradeoff ===== */}
      <FigureCard
        eyebrow="FIG 02 · CHUNK GRANULARITY INVERTED-U TRADEOFF"
        title="Chunk 切块粒度倒 U 型权衡：上下文完整度 vs 向量信噪比密度"
        caption={`切块过小（< 100 字符）会把主语与数值撕裂在不同片段，语境完整度骤降；切块过大（> 600 字符）把无关段落揉进同一向量，稀释相似度且在生成端引发 Context Rot。二者乘积在约 ${bestChunkPt.sz}–350 字符（配合句界对齐与 15%–20% Overlap）达到端到端检索甜点。`}
        footnote="原理模型曲线：端到端召回质量取决于「语义完整度（随长度单调递增）」与「向量信噪比密度（随长度单调递减）」之权衡。"
      >
        <svg
          viewBox="0 0 720 380"
          role="img"
          aria-label="Chunk 切块粒度倒 U 型权衡曲线图，对比切块过小丢失指代、最优甜点区与切块过大稀释语义"
        >
          {/* Plot surface */}
          <rect x={cX0} y={cY0} width={cX1 - cX0} height={cY1 - cY0} rx={6} fill="var(--bg-surface)" stroke="var(--border-subtle)" />

          {/* 3 Regime shading zones */}
          <rect x={cX0} y={cY0} width={mapSZ(150) - cX0} height={cY1 - cY0} fill="var(--accent-danger-soft)" opacity={0.45} />
          <rect x={mapSZ(150)} y={cY0} width={mapSZ(400) - mapSZ(150)} height={cY1 - cY0} fill="var(--accent-positive-soft)" opacity={0.65} />
          <rect x={mapSZ(400)} y={cY0} width={cX1 - mapSZ(400)} height={cY1 - cY0} fill="var(--accent-warning-soft)" opacity={0.45} />

          {/* Zone headers strictly centered within each zone */}
          <text x={(cX0 + mapSZ(150)) / 2} y={26} textAnchor="middle" fontSize={11} fontWeight={700} fill="var(--accent-danger)">
            过细撕裂
          </text>
          <text x={(cX0 + mapSZ(150)) / 2} y={41} textAnchor="middle" fontSize={9.5} fill="var(--ink-muted)">
            主语断链
          </text>

          <text x={(mapSZ(150) + mapSZ(400)) / 2} y={26} textAnchor="middle" fontSize={11} fontWeight={700} fill="var(--accent-positive)">
            甜点区 (180–380)
          </text>
          <text x={(mapSZ(150) + mapSZ(400)) / 2} y={41} textAnchor="middle" fontSize={9.5} fill="var(--ink-muted)">
            句整聚焦 + Overlap
          </text>

          <text x={(mapSZ(400) + cX1) / 2} y={26} textAnchor="middle" fontSize={11} fontWeight={700} fill="var(--accent-warning)">
            过大稀释区（Noise Dilution）
          </text>
          <text x={(mapSZ(400) + cX1) / 2} y={41} textAnchor="middle" fontSize={9.5} fill="var(--ink-muted)">
            多主题混杂稀释向量 + Context Rot
          </text>

          {/* Grid */}
          {[0, 25, 50, 75, 100].map((v) => {
            const y = mapPct(v);
            return (
              <g key={`cy-${v}`}>
                <line x1={cX0} y1={y} x2={cX1} y2={y} stroke="var(--chart-grid)" strokeWidth={1} />
                <text x={cX0 - 8} y={y + 4} textAnchor="end" fontSize={10.5} fill="var(--chart-label)">
                  {v}%
                </text>
              </g>
            );
          })}
          {[60, 200, 400, 600, 800, 1000, 1200].map((sz) => (
            <text key={`cx-${sz}`} x={mapSZ(sz)} y={cY1 + 17} textAnchor="middle" fontSize={10.5} fill="var(--chart-label)">
              {sz}
            </text>
          ))}

          {/* Three Curves */}
          <polyline fill="none" stroke="var(--accent-primary)" strokeWidth={1.9} strokeDasharray="6,4" points={intPts} />
          <polyline fill="none" stroke="var(--accent-warning)" strokeWidth={1.9} strokeDasharray="4,4" points={snrPts} />
          <polyline fill="none" stroke="var(--accent-positive)" strokeWidth={3.0} points={e2ePts} />

          {/* Optimal peak dot & non-overlapping pill strictly inside sweet-spot zone */}
          <line
            x1={mapSZ(bestChunkPt.sz)}
            y1={mapPct(bestChunkPt.endToEnd) + 6}
            x2={mapSZ(bestChunkPt.sz)}
            y2={150}
            stroke="var(--accent-positive)"
            strokeWidth={1.2}
            strokeDasharray="3,3"
          />
          <circle
            cx={mapSZ(bestChunkPt.sz)}
            cy={mapPct(bestChunkPt.endToEnd)}
            r={5.5}
            fill="var(--accent-positive)"
            stroke="var(--bg-surface)"
            strokeWidth={1.8}
          />
          <rect
            x={mapSZ(bestChunkPt.sz) - 54}
            y={150}
            width={108}
            height={22}
            rx={5}
            fill="var(--bg-surface)"
            stroke="var(--accent-positive-border)"
          />
          <text
            x={mapSZ(bestChunkPt.sz)}
            y={165}
            textAnchor="middle"
            fontSize={10.5}
            fontWeight={700}
            fill="var(--accent-positive)"
          >
            倒 U 峰值 ~{bestChunkPt.sz} 字
          </text>

          {/* Axis title & Legend */}
          <text x={(cX0 + cX1) / 2} y={282} textAnchor="middle" fontSize={11.5} fontWeight={600} fill="var(--ink-secondary)">
            单切片长度（字符 / Token 数）
          </text>
          <g transform="translate(106, 292)">
            <line x1={0} y1={8} x2={22} y2={8} stroke="var(--accent-positive)" strokeWidth={3} />
            <text x={28} y={12} fontSize={11} fontWeight={700} fill="var(--accent-positive)">端到端 RAG 质量（倒 U 型）</text>
            <line x1={196} y1={8} x2={218} y2={8} stroke="var(--accent-primary)" strokeWidth={2} strokeDasharray="5,3" />
            <text x={224} y={12} fontSize={11} fill="var(--ink-primary)">语境完整度</text>
            <line x1={312} y1={8} x2={334} y2={8} stroke="var(--accent-warning)" strokeWidth={2} strokeDasharray="4,3" />
            <text x={340} y={12} fontSize={11} fill="var(--ink-primary)">向量信噪比密度</text>
          </g>

          {/* Independent bottom failure-mode callout bar (zero curve intersection) */}
          <rect x={16} y={316} width={334} height={54} rx={8} fill="var(--bg-surface)" stroke="var(--accent-danger-border)" />
          <text x={28} y={335} fontSize={10.5} fontWeight={700} fill="var(--accent-danger)">
            过细代价（固定 60 字硬切）：主语与数值断链
          </text>
          <text x={28} y={354} fontSize={10} fill="var(--ink-secondary)">
            块 A「X9-Pro」与块 B「320W」被劈开，检索失配
          </text>

          <rect x={370} y={316} width={334} height={54} rx={8} fill="var(--bg-surface)" stroke="var(--accent-warning-border)" />
          <text x={382} y={335} fontSize={10.5} fontWeight={700} fill="var(--accent-warning)">
            过粗代价（1,000+ 字超大切片）：语义稀释 + 中间迷失
          </text>
          <text x={382} y={354} fontSize={10} fill="var(--ink-secondary)">
            单向量平均 5 个无关小节导致相似度平庸，并挤占窗口
          </text>
        </svg>
      </FigureCard>
    </FigureStack>
  );
}
