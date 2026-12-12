import { FigureCard, FigureStack } from '../../../shell/ui/FigureCard';
import {
  SEMANTIC_VOCABULARY,
  addVectors,
  cosineSimilarity,
  dotProduct,
  l2Distance,
  normalizeVector,
  subtractVectors,
  vectorNorm,
} from '../math/embeddingSpace';

function getWord(id: string) {
  const found = SEMANTIC_VOCABULARY.find((w) => w.id === id);
  if (!found) throw new Error(`Missing semantic word: ${id}`);
  return found;
}

const wKing = getWord('king');
const wMan = getWord('man');
const wWoman = getWord('woman');
const wQueen = getWord('queen');
const wMonarch = getWord('monarch');
const wLove = getWord('love');
const wHate = getWord('hate');
const wTransformer = getWord('transformer');

// Exact 8D analogy query: q = king - man + woman
const qVec = addVectors(subtractVectors(wKing.vector, wMan.vector), wWoman.vector);
const qNorm = normalizeVector(qVec);
const queenNorm = normalizeVector(wQueen.vector);
const monarchNorm = normalizeVector(wMonarch.vector);

const queenStats = {
  norm: vectorNorm(wQueen.vector),
  rawDot: dotProduct(qVec, wQueen.vector),
  cos: cosineSimilarity(qVec, wQueen.vector),
  normL2Sq: Math.pow(l2Distance(qNorm, queenNorm), 2),
};
const monarchStats = {
  norm: vectorNorm(wMonarch.vector),
  rawDot: dotProduct(qVec, wMonarch.vector),
  cos: cosineSimilarity(qVec, wMonarch.vector),
  normL2Sq: Math.pow(l2Distance(qNorm, monarchNorm), 2),
};

const loveHateCos = cosineSimilarity(wLove.vector, wHate.vector);
const loveTechCos = cosineSimilarity(wLove.vector, wTransformer.vector);

export function Fig02EmbeddingSpace() {
  // ===== Figure 1: Clean 2D Angle vs Magnitude Geometry =====
  // Origin at (78, 250), unit circle radius = 105px
  const ox = 78;
  const oy = 250;
  const unitR = 105;

  // Helper: polar (deg from +x axis, radius in units) -> SVG coords
  const polar = (deg: number, rUnits: number): [number, number] => {
    const rad = (deg * Math.PI) / 180;
    return [ox + Math.cos(rad) * rUnits * unitR, oy - Math.sin(rad) * rUnits * unitR];
  };

  // Exact angles derived from 8D cosine similarities so visual angles faithfully mirror real math!
  const qDeg = 64;
  const thetaQueen = (Math.acos(queenStats.cos) * 180) / Math.PI; // ~2 deg
  const thetaMonarch = (Math.acos(monarchStats.cos) * 180) / Math.PI; // ~56 deg
  const queenDeg = qDeg - Math.max(8, thetaQueen); // clear visual separation while clearly tiny angle
  const monarchDeg = Math.max(14, qDeg - thetaMonarch);

  const [qx, qy] = polar(qDeg, 1.35);
  const [qux, quy] = polar(qDeg, 1.0);
  const [qnx, qny] = polar(queenDeg, 1.02);
  const [qnuX, qnuY] = polar(queenDeg, 1.0);
  const [mx, my] = polar(monarchDeg, 2.28); // intentionally long vector illustrating norm hijack!
  const [mux, muy] = polar(monarchDeg, 1.0);

  // Arc path for unit circle from 0° to 90°
  const unitArc = `M ${ox + unitR} ${oy} A ${unitR} ${unitR} 0 0 0 ${ox} ${oy - unitR}`;
  // Angle arc between q and monarch at radius 52
  const [aStartX, aStartY] = polar(monarchDeg, 0.5);
  const [aEndX, aEndY] = polar(qDeg, 0.5);
  const angleArc = `M ${aStartX.toFixed(1)} ${aStartY.toFixed(1)} A ${(unitR * 0.5).toFixed(1)} ${(unitR * 0.5).toFixed(1)} 0 0 0 ${aEndX.toFixed(1)} ${aEndY.toFixed(1)}`;

  return (
    <FigureStack>
      {/* ===== FIGURE 1: 2D Vector Geometry (Cosine vs Raw Dot vs L2 Norm) ===== */}
      <FigureCard
        eyebrow="FIG 01 · COSINE ANGLE VS MAGNITUDE HIJACK"
        title="二维语义向量几何：余弦夹角 cos(θ) 对长度不变，未单位化点积会被高模长词劫持"
        caption={`在 8 维语义空间计算 q = king − man + woman：monarch（君主）夹角更远（cos = ${monarchStats.cos.toFixed(2)}），却凭借 ‖v‖ = ${monarchStats.norm.toFixed(2)} 的超大模长在原始点积（${monarchStats.rawDot.toFixed(2)} vs ${queenStats.rawDot.toFixed(2)}）反超 queen；经 L2 单位化投影至虚线单位圆后，queen（cos = ${queenStats.cos.toFixed(2)}）以最小夹角与最小欧氏距离夺回首位。`}
        footnote="实时由 embeddingSpace.ts 8 维向量计算；单位球面上恒等式 ‖u − v‖² = 2 − 2·cos(θ) 令 MIPS、Cosine 与 L2 排序严格等价。"
      >
        <svg
          viewBox="0 0 720 326"
          role="img"
          aria-label="二维语义向量夹角与单位球面投影几何图，对照原始点积与 L2 单位化余弦相似度"
        >
          <defs>
            <marker id="llm-f02a-arr-pri" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto">
              <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="var(--accent-primary)" />
            </marker>
            <marker id="llm-f02a-arr-pos" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto">
              <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="var(--accent-positive)" />
            </marker>
            <marker id="llm-f02a-arr-dan" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto">
              <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="var(--accent-danger)" />
            </marker>
          </defs>

          {/* Left Plane Container */}
          <rect x={16} y={14} width={356} height={298} rx={10} fill="var(--bg-surface)" stroke="var(--border-strong)" />
          <text x={194} y={36} textAnchor="middle" fontSize={12.5} fontWeight={700} fill="var(--ink-primary)">
            方向（夹角 θ）vs 模长（‖v‖）的几何分化
          </text>

          {/* Coordinate axes */}
          <line x1={46} y1={oy} x2={352} y2={oy} stroke="var(--chart-axis)" strokeWidth={1.3} />
          <line x1={ox} y1={276} x2={ox} y2={58} stroke="var(--chart-axis)" strokeWidth={1.3} />
          <text x={348} y={oy + 16} textAnchor="end" fontSize={10.5} fill="var(--ink-muted)">
            语义轴 1（王权 / 抽象）
          </text>
          <text x={ox + 8} y={66} fontSize={10.5} fill="var(--ink-muted)">
            语义轴 2（性别方向）
          </text>

          {/* Unit Circle (L2 normalized sphere) */}
          <path d={unitArc} fill="none" stroke="var(--accent-positive)" strokeWidth={1.5} strokeDasharray="5,4" />
          <text x={ox + unitR + 6} y={oy - 9} fontSize={10.5} fontWeight={600} fill="var(--accent-positive)">
            L2 单位圆 ‖v‖ = 1
          </text>

          {/* Angle arc */}
          <path d={angleArc} fill="none" stroke="var(--accent-danger)" strokeWidth={1.4} />
          <text x={ox + 56} y={oy - 36} fontSize={10.5} fontWeight={700} fill="var(--accent-danger)">
            θ₂ 更大
          </text>

          {/* Vector: q = king - man + woman */}
          <line x1={ox} y1={oy} x2={qx} y2={qy} stroke="var(--accent-primary)" strokeWidth={2.4} markerEnd="url(#llm-f02a-arr-pri)" />
          <circle cx={qux} cy={quy} r={4} fill="var(--accent-primary)" stroke="var(--bg-surface)" strokeWidth={1.3} />
          <text x={qx + 8} y={qy - 6} fontSize={11} fontWeight={700} fill="var(--accent-primary)">
            查询 q = king − man + woman
          </text>

          {/* Vector: queen (tight angle, moderate norm) */}
          <line x1={ox} y1={oy} x2={qnx} y2={qny} stroke="var(--accent-positive)" strokeWidth={2.4} markerEnd="url(#llm-f02a-arr-pos)" />
          <circle cx={qnuX} cy={qnuY} r={4} fill="var(--accent-positive)" stroke="var(--bg-surface)" strokeWidth={1.3} />
          <text x={qnx + 10} y={qny - 9} fontSize={11} fontWeight={700} fill="var(--accent-positive)">
            queen（θ₁ 极小，方向紧贴）
          </text>

          {/* Vector: monarch (wider angle, huge norm) */}
          <line x1={ox} y1={oy} x2={mx} y2={my} stroke="var(--accent-danger)" strokeWidth={2.2} strokeDasharray="6,3" markerEnd="url(#llm-f02a-arr-dan)" />
          {/* Normalized projection dot on unit circle */}
          <circle cx={mux} cy={muy} r={4.2} fill="var(--accent-danger)" stroke="var(--bg-surface)" strokeWidth={1.4} />
          <text x={356} y={my - 8} textAnchor="end" fontSize={11} fontWeight={700} fill="var(--accent-danger)">
            monarch（长模长 ‖v‖ = {monarchStats.norm.toFixed(2)}）
          </text>
          <text x={356} y={my + 34} textAnchor="end" fontSize={10} fill="var(--ink-muted)">
            未单位化时凭长度劫持点积首位
          </text>

          {/* Bottom note inside left panel */}
          <rect x={30} y={272} width={328} height={28} rx={6} fill="var(--accent-positive-soft)" stroke="var(--accent-positive-border)" />
          <text x={194} y={290} textAnchor="middle" fontSize={10.5} fontWeight={600} fill="var(--accent-positive)">
            单位化拉回虚线圆后：‖u − v‖² = 2 − 2·cos(θ)，三度量排序完全一致
          </text>

          {/* Right Comparison Ledger */}
          <rect x={388} y={14} width={316} height={298} rx={10} fill="var(--bg-surface)" stroke="var(--border-strong)" />
          <text x={546} y={37} textAnchor="middle" fontSize={12.5} fontWeight={700} fill="var(--ink-primary)">
            8 维实测对照：原始点积 vs L2 单位化
          </text>
          <line x1={402} y1={48} x2={690} y2={48} stroke="var(--border-subtle)" />

          {/* Table Header */}
          <text x={404} y={68} fontSize={11} fontWeight={700} fill="var(--ink-muted)">候选词</text>
          <text x={548} y={68} textAnchor="end" fontSize={11} fontWeight={700} fill="var(--ink-muted)">模长 ‖v‖</text>
          <text x={622} y={68} textAnchor="end" fontSize={11} fontWeight={700} fill="var(--accent-danger)">原始点积</text>
          <text x={690} y={68} textAnchor="end" fontSize={11} fontWeight={700} fill="var(--accent-positive)">余弦 cos</text>

          {/* Row: queen */}
          <rect x={398} y={78} width={296} height={32} rx={6} fill="var(--accent-positive-soft)" />
          <text x={404} y={98} fontSize={11} fontWeight={700} fill="var(--accent-positive)">queen（王后）</text>
          <text x={548} y={98} textAnchor="end" fontSize={11} fontFamily="var(--font-mono)" fill="var(--ink-primary)">
            {queenStats.norm.toFixed(2)}
          </text>
          <text x={622} y={98} textAnchor="end" fontSize={11} fontFamily="var(--font-mono)" fill="var(--ink-secondary)">
            {queenStats.rawDot.toFixed(2)}
          </text>
          <text x={690} y={98} textAnchor="end" fontSize={11} fontWeight={700} fontFamily="var(--font-mono)" fill="var(--accent-positive)">
            {queenStats.cos.toFixed(3)} #1
          </text>

          {/* Row: monarch */}
          <rect x={398} y={118} width={296} height={32} rx={6} fill="var(--accent-danger-soft)" />
          <text x={404} y={138} fontSize={11} fontWeight={700} fill="var(--accent-danger)">monarch（君主）</text>
          <text x={548} y={138} textAnchor="end" fontSize={11} fontWeight={700} fontFamily="var(--font-mono)" fill="var(--accent-danger)">
            {monarchStats.norm.toFixed(2)}
          </text>
          <text x={622} y={138} textAnchor="end" fontSize={11} fontWeight={700} fontFamily="var(--font-mono)" fill="var(--accent-danger)">
            {monarchStats.rawDot.toFixed(2)} #1
          </text>
          <text x={690} y={138} textAnchor="end" fontSize={11} fontFamily="var(--font-mono)" fill="var(--ink-secondary)">
            {monarchStats.cos.toFixed(3)}
          </text>

          {/* Normalized L2 equivalence box */}
          <rect x={400} y={166} width={292} height={64} rx={8} fill="var(--bg-subtle)" stroke="var(--border-subtle)" />
          <text x={412} y={185} fontSize={11.5} fontWeight={700} fill="var(--ink-primary)">
            单位化欧氏距离平方 ‖û − v̂‖² = 2 − 2·cos(θ)
          </text>
          <text x={412} y={205} fontSize={11} fontFamily="var(--font-mono)" fill="var(--accent-positive)">
            queen:   {queenStats.normL2Sq.toFixed(4)}（更近）
          </text>
          <text x={412} y={222} fontSize={11} fontFamily="var(--font-mono)" fill="var(--accent-danger)">
            monarch: {monarchStats.normL2Sq.toFixed(4)}（更远）
          </text>

          {/* Engineering rule callout */}
          <rect x={400} y={242} width={292} height={58} rx={8} fill="var(--accent-primary-soft)" stroke="var(--accent-primary-border)" />
          <text x={412} y={261} fontSize={11} fontWeight={700} fill="var(--accent-primary)">
            向量库入库工程铁律
          </text>
          <text x={412} y={278} fontSize={10.5} fill="var(--ink-secondary)">
            入库与查询向量统一 L2 单位化后，FAISS / HNSW
          </text>
          <text x={412} y={293} fontSize={10.5} fill="var(--ink-secondary)">
            高速 MIPS 内积检索即严格等价纯余弦排序
          </text>
        </svg>
      </FigureCard>

      {/* ===== FIGURE 2: Three Classic Vector Retrieval Blind Spots ===== */}
      <FigureCard
        eyebrow="FIG 02 · THREE VECTOR RETRIEVAL BLIND SPOTS"
        title="稠密向量检索的三大常见盲区：否定词失明、反义词邻近聚集与精确字面失准"
        caption={`余弦相似度度量的是分布式上下文共现接近度，而非事实或逻辑等价：love 与 hate 共享相同句法槽位（实测 cos = ${loveHateCos.toFixed(2)}，远高于 love 与 transformer 的 ${loveTechCos.toFixed(2)}）；在依赖精确实体核对的 FEVER 基准上，BM25（75.1）反超 DPR（74.5）。`}
        footnote="出处：Lewis et al. (2020) Table 6（NQ 与 FEVER 对比实证）及 embeddingSpace.ts 8 维语义矩阵实测。"
      >
        <svg
          viewBox="0 0 720 302"
          role="img"
          aria-label="向量检索三大盲区示意图：否定词失明、反义词邻近聚集与领域专有名词漂移"
        >
          {/* Card 1: Negation Blindness */}
          <rect x={14} y={14} width={220} height={274} rx={10} fill="var(--bg-surface)" stroke="var(--accent-danger-border)" />
          <rect x={26} y={26} width={88} height={20} rx={4} fill="var(--accent-danger-soft)" />
          <text x={70} y={40} textAnchor="middle" fontSize={10.5} fontWeight={700} fill="var(--accent-danger)">
            盲区 1 · 极性失明
          </text>
          <text x={26} y={66} fontSize={12.5} fontWeight={700} fill="var(--ink-primary)">
            否定词与情感反转失明
          </text>

          {/* Mini cone visualization */}
          <line x1={44} y1={174} x2={212} y2={174} stroke="var(--chart-axis)" strokeWidth={1} />
          <line x1={44} y1={174} x2={44} y2={82} stroke="var(--chart-axis)" strokeWidth={1} />
          <line x1={44} y1={174} x2={182} y2={104} stroke="var(--accent-positive)" strokeWidth={2.2} />
          <line x1={44} y1={174} x2={192} y2={122} stroke="var(--accent-danger)" strokeWidth={2.2} />
          <circle cx={182} cy={104} r={4} fill="var(--accent-positive)" />
          <circle cx={192} cy={122} r={4} fill="var(--accent-danger)" />
          <text x={116} y={96} fontSize={10} fontWeight={600} fill="var(--accent-positive)">“服务很好”</text>
          <text x={122} y={138} fontSize={10} fontWeight={600} fill="var(--accent-danger)">“服务极差 / 不好”</text>

          <rect x={26} y={190} width={196} height={86} rx={7} fill="var(--bg-subtle)" />
          <text x={36} y={209} fontSize={11} fontWeight={700} fill="var(--accent-danger)">
            余弦相似度 ≈ 0.89（几乎重合）
          </text>
          <text x={36} y={228} fontSize={10.5} fill="var(--ink-secondary)">
            两句共享“餐厅/服务/评价”主干，
          </text>
          <text x={36} y={244} fontSize={10.5} fill="var(--ink-secondary)">
            单个否定词几乎不改变句向量方向，
          </text>
          <text x={36} y={260} fontSize={10.5} fill="var(--ink-muted)">
            须叠加 Cross-Encoder 交叉精排
          </text>

          {/* Card 2: Antonym Co-occurrence Trap */}
          <rect x={250} y={14} width={220} height={274} rx={10} fill="var(--bg-surface)" stroke="var(--accent-warning-border)" />
          <rect x={262} y={26} width={96} height={20} rx={4} fill="var(--accent-warning-soft)" />
          <text x={310} y={40} textAnchor="middle" fontSize={10.5} fontWeight={700} fill="var(--accent-warning)">
            盲区 2 · 共现聚集
          </text>
          <text x={262} y={66} fontSize={12.5} fontWeight={700} fill="var(--ink-primary)">
            反义词在空间中紧邻聚集
          </text>

          {/* Cluster circle for love/hate vs far transformer */}
          <ellipse cx={322} cy={126} rx={52} ry={34} fill="var(--accent-warning-soft)" stroke="var(--accent-warning-border)" strokeDasharray="4,3" />
          <circle cx={302} cy={120} r={5} fill="var(--accent-positive)" />
          <text x={302} y={110} textAnchor="middle" fontSize={10.5} fontWeight={700} fill="var(--accent-positive)">love</text>
          <circle cx={340} cy={136} r={5} fill="var(--accent-danger)" />
          <text x={340} y={152} textAnchor="middle" fontSize={10.5} fontWeight={700} fill="var(--accent-danger)">hate</text>

          <circle cx={430} cy={156} r={4.5} fill="var(--accent-primary)" />
          <text x={428} y={145} textAnchor="middle" fontSize={10} fill="var(--accent-primary)">transformer</text>

          <rect x={262} y={190} width={196} height={86} rx={7} fill="var(--bg-subtle)" />
          <text x={272} y={209} fontSize={11} fontWeight={700} fill="var(--accent-warning)">
            实测 cos(love, hate) = {loveHateCos.toFixed(2)}
          </text>
          <text x={272} y={228} fontSize={10.5} fill="var(--ink-secondary)">
            远高于 cos(love, tech) = {loveTechCos.toFixed(2)}。
          </text>
          <text x={272} y={244} fontSize={10.5} fill="var(--ink-secondary)">
            二者出现在同一句法槽位，证明
          </text>
          <text x={272} y={260} fontSize={10.5} fill="var(--ink-muted)">
            高余弦仅代表语境相似、非逻辑等价
          </text>

          {/* Card 3: Domain Drift & Exact Lexical Codes */}
          <rect x={486} y={14} width={220} height={274} rx={10} fill="var(--bg-surface)" stroke="var(--accent-primary-border)" />
          <rect x={498} y={26} width={104} height={20} rx={4} fill="var(--accent-primary-soft)" />
          <text x={550} y={40} textAnchor="middle" fontSize={10.5} fontWeight={700} fill="var(--accent-primary)">
            盲区 3 · 领域与型号
          </text>
          <text x={498} y={66} fontSize={12.5} fontWeight={700} fill="var(--ink-primary)">
            领域漂移与精确字面失准
          </text>

          {/* Mini Lewis 2020 bar comparison */}
          <text x={498} y={92} fontSize={10.5} fontWeight={700} fill="var(--ink-secondary)">
            NQ 语义问答（改写占优）
          </text>
          <rect x={498} y={98} width={132} height={13} rx={3} fill="var(--accent-primary)" />
          <text x={636} y={108} fontSize={10} fontWeight={700} fontFamily="var(--font-mono)" fill="var(--accent-primary)">DPR 44.0</text>
          <rect x={498} y={114} width={95} height={13} rx={3} fill="var(--bg-muted)" stroke="var(--border-strong)" />
          <text x={599} y={124} fontSize={10} fontFamily="var(--font-mono)" fill="var(--ink-muted)">BM25 31.8</text>

          <text x={498} y={147} fontSize={10.5} fontWeight={700} fill="var(--ink-secondary)">
            FEVER 事实核查（精确实体反超）
          </text>
          <rect x={498} y={153} width={150} height={13} rx={3} fill="var(--accent-positive)" />
          <text x={653} y={163} fontSize={10} fontWeight={700} fontFamily="var(--font-mono)" fill="var(--accent-positive)">BM25 75.1</text>
          <rect x={498} y={169} width={144} height={13} rx={3} fill="var(--accent-primary-soft)" stroke="var(--accent-primary-border)" />
          <text x={648} y={179} fontSize={10} fontFamily="var(--font-mono)" fill="var(--accent-primary)">DPR 74.5</text>

          <rect x={498} y={190} width={196} height={86} rx={7} fill="var(--bg-subtle)" />
          <text x={508} y={209} fontSize={11} fontWeight={700} fill="var(--accent-primary)">
            型号 X9-Pro / 报错 ERR_0x4F
          </text>
          <text x={508} y={228} fontSize={10.5} fill="var(--ink-secondary)">
            通用域编码器未见过私有代码与
          </text>
          <text x={508} y={244} fontSize={10.5} fill="var(--ink-secondary)">
            新术语，易发生语义空间错位，
          </text>
          <text x={508} y={260} fontSize={10.5} fill="var(--ink-muted)">
            须采用 BM25 + 向量混合检索
          </text>
        </svg>
      </FigureCard>
    </FigureStack>
  );
}
