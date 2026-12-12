import type { LessonDefinition } from '../../../shell/types';
import { CalloutBox } from '../../../shell/ui/CalloutBox';
import { Fig02EmbeddingSpace } from '../components/Fig02EmbeddingSpace';

export const lesson02: LessonDefinition = {
  id: 'lesson-02-embedding-space',
  number: 2,
  shortTitle: 'Embedding 词向量与余弦空间',
  title: '第 2 课：语义如何变成几何坐标？——Embedding 向量空间、余弦相似度与检索陷阱',
  tagline:
    '将离散 Token ID 映射为高维空间中的连续向量：方向承载语义，夹角刻画相似，这也决定了向量检索的等价定理与盲区。',
  estimatedMinutes: 15,
  coreTakeaway:
    '经 L2 单位化后，最大内积（MIPS）、最大余弦与最小欧氏距离三者严格等价；但高余弦只代表上下文共现接近，绝不等同于事实一致或立场相同。',
  visualMode: 'diagram',
  renderBody: () => (
    <>
      <section className="lesson-section">
        <h2>1. 从离散编号到连续几何空间</h2>
        <p>
          分词器输出的整数编号（如 <code>king = #4102</code>、<code>queen = #8831</code>）本身不包含任何语义距离。为了量化词与词之间的关联，网络入口设置了一张可学习的查找表——<strong>Embedding（词嵌入）</strong>，将每个离散 Token 映射为高维连续向量（如 768 维或 4096 维）。
        </p>
        <p>
          这些隐式坐标轴共同编码了词汇的分布语境。一旦语义落在连续向量空间里，概念关系便呈现出近似线性结构——2013 年 Mikolov 等人在 Word2Vec 中展示的经典向量运算 <strong><code>king − man + woman ≈ queen</code></strong> 正源于此。
        </p>

        <CalloutBox kind="intuition" title="为什么 Transformer 查表后要乘以 √d_model？">
          <p>
            经典 Transformer 在输入嵌入层、输出嵌入层与 Softmax 前线性投影之间共享同一张权重矩阵。查表输出随后会直接叠加位置编码，乘以 <code>√d_model</code> 可以平衡两者幅值，避免词义信号在相加后被位置信号淹没。
          </p>
        </CalloutBox>
      </section>

      <section className="lesson-section">
        <h2>2. 点积（MIPS）与余弦相似度：模长劫持与单位球面等价</h2>
        <p>
          构建向量数据库或 RAG 检索系统时，最常见的几何失误是将<strong>向量模长（长度）</strong>与<strong>向量方向</strong>混为一谈。
        </p>

        <div className="compare-grid">
          <div className="compare-card">
            <strong style={{ color: 'var(--accent-danger)' }}>未单位化直接算点积 (Raw Dot / MIPS)</strong>
            <p style={{ marginTop: '0.45rem', marginBottom: 0 }}>
              <strong>MIPS（最大内积搜索）</strong>直接按位乘加：<code>u · v = ‖u‖‖v‖cos(θ)</code>。高频泛化词（如 <code>monarch</code>）往往具有更大模长，即便方向偏离，仍能凭借长度优势抢占排序首位。
            </p>
          </div>
          <div className="compare-card">
            <strong style={{ color: 'var(--accent-positive)' }}>L2 单位化后的三度量等价定理</strong>
            <p style={{ marginTop: '0.45rem', marginBottom: 0 }}>
              将所有向量先按 L2 范数缩放到长度 1，高模长偏差随之消除。单位球面上 <code>‖u − v‖² = 2 − 2·cos(θ)</code>，此时最大内积、最大余弦与最小欧氏距离排序完全等价。
            </p>
          </div>
        </div>
      </section>

      <section className="lesson-section">
        <h2>3. 几何与盲区图解：余弦夹角、单位球面与向量检索失效</h2>
        <p>
          以下两张图对比未单位化点积与 L2 单位球面上的夹角排序，并拆解否定词、反义词与领域专有名词三类典型检索盲区。
        </p>
        <Fig02EmbeddingSpace />
      </section>

      <section className="lesson-section">
        <h2>4. 论文实证与几何边界：余弦接近不等于事实一致</h2>
        <CalloutBox kind="case" title="实证案例：2020 年 Lewis 等人 DPR 稠密检索在 NQ 与 FEVER 上的表现反转">
          <p>
            2020 年 Facebook AI 在 RAG 原论文中对比了 768 维稠密段落检索器 <strong>DPR</strong> 与经典关键词匹配算法 <strong>BM25</strong>。在需要语义改写匹配的开放域问答 Natural Questions 上，DPR 以 <strong>44.0</strong> 显著领先 BM25 的 <strong>31.8</strong>。
          </p>
          <p>
            但在强依赖精确实体核对的 <strong>FEVER</strong> 事实验证集上，局势发生反转：BM25 在三分类任务拿到 <strong>75.1</strong>（二分类 <strong>91.6</strong>），反超 DPR 的 <strong>74.5</strong>（二分类 <strong>90.6</strong>）。稠密向量擅长捕捉话题相近，却容易在精确型号、人名、年份与否定词上失准。
          </p>
        </CalloutBox>

        <CalloutBox kind="pitfall" title="反义词高余弦边界：共现相似 ≠ 逻辑一致">
          <p>
            词向量基于分布式上下文共现训练而成。<code>love</code> 与 <code>hate</code> 出现在几乎一致的句法槽位与情感语境中，因此余弦相似度常高于 0.8。在知识库去重、事实验证与情感过滤场景中，必须叠加词法匹配或交叉编码精排，不能仅凭高余弦判定等价。
          </p>
        </CalloutBox>
      </section>
    </>
  ),
  rigorousBasis: [
    {
      title: '余弦相似度与单位球面上的 MIPS / L2 等价定理',
      kind: '数学定理/算法定义',
      formula: 'cos(θ) = (u · v) / (‖u‖ ‖v‖) ∈ [-1, 1]；若 ‖u‖ = ‖v‖ = 1，则 ‖u − v‖² = 2 − 2·(u · v) = 2 − 2·cos(θ)',
      summary:
        '余弦相似度剥离向量欧氏模长影响，纯粹度量高维向量之间的夹角方向；当所有检索库向量与查询向量均完成 L2 单位化后，最大内积搜索（MIPS）的排序与最小欧氏距离、最大余弦排序严格一致。在 RAG 系统中，DPR 使用双 BERT 编码器输出 768 维向量并用 FAISS + HNSW 亚线性执行 MIPS。',
      assumptions: '非零向量空间；检索侧与查询侧向量处于同一训练对齐的表示空间（或经双塔联合对比学习对齐）。',
      boundaries:
        '未做 L2 单位化时，点积相似度会被高模长向量（如高频抽象词）系统性劫持；此外固定静态词向量无法解决一词多义（如 "bank" 河岸 vs 银行）。',
      citations: ['[Ext-CS-Standard: Mikolov et al. 2013 Word2Vec & Euclidean Geometry]', '[Doc04-Lewis2020, p.3-4, p.19]'],
    },
    {
      title: 'Transformer 输入/输出嵌入共享与 √d_model 缩放',
      kind: '数学定理/算法定义',
      formula: 'E_input(x) = Lookup(W_embed, x) · √d_model；W_embed = W_output = W_pre_softmax',
      summary:
        'Vaswani et al. (2017) 在编码器嵌入层、解码器嵌入层及 softmax 前线性投影之间共享同一权重矩阵，并在查表得到的嵌入向量上乘以 √d_model，以平衡后续叠加位置编码时的信号尺度。',
      assumptions: '权重矩阵初始化方差与位置编码幅度处于标准尺度区间。',
      boundaries: '现代超大词表或非对称架构有时会解耦输入/输出嵌入以提升解码灵活性，但量级匹配原则依然适用。',
      citations: ['[Doc01-Vaswani2017, p.5]'],
    },
    {
      title: '稠密向量语义泛化优势 vs 专有名词词法盲区',
      kind: '实证统计规律',
      summary:
        'Lewis et al. (2020) 表 6 显示：在需要语义改写匹配的 NQ 问答上，稠密向量显著胜过 BM25（44.0 vs 31.8）；但在强依赖精确专有名词字面匹配的 FEVER 事实核查上，BM25 反超稠密检索（FVR-3 三分类 75.1 vs 74.5；FVR-2 二分类 91.6 vs 90.6）。',
      assumptions: '通用域双塔编码器与标准 Wikipedia 100 词切块索引条件下的对比实测。',
      boundaries: '高余弦分值仅反映分布语境接近，反义词（love/hate）、否定句与细微数值差异往往呈现高余弦假阳性。',
      citations: ['[Doc04-Lewis2020, p.7-8 Table 6]', '[Ext-CS-Standard]'],
    },
  ],
  quizzes: [
    {
      id: 'q1-mips-l2-norm',
      prompt: '向量数据库工程师开启了最大内积搜索（MIPS），却发现词表里一个模长（长度）特别大的冷门词总是霸占搜索结果第一名，即便它与查询主题夹角并不算近。最立竿见影的数学修复是？',
      options: [
        '把向量维度从 768 强行截断到 16 维',
        '对入库向量和查询向量统一执行 L2 单位化（将长度缩为 1），使内积严格退化为纯夹角余弦相似度',
        '把所有负数坐标全部改成 0',
        '改用欧氏距离就能自动忽略模长差异',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '截断维度会损失语义分辨率，且只要残余向量模长不一，长向量仍会主导内积。',
        2: '清零负数会破坏语义空间的对立方向编码，造成表征失真。',
        3: '未单位化时，欧氏距离同样受模长差异支配，同向但长度悬殊的向量距离依然很大。',
      },
      intuitionExplanation:
        '内积等于 ‖u‖·‖v‖·cos(θ)。只有将双方模长统一归一化为 1，排序结果才纯粹反映语义方向夹角。',
    },
    {
      id: 'q2-antonym-cosine-trap',
      prompt: '某团队用句向量计算客户评价相似度，发现“这家餐厅的服务很好”与“这家餐厅的服务极差”的余弦相似度高达 0.89。原因最可能是？',
      options: [
        '向量模型坏掉了，出现随机计算 Bug',
        '两句话分享了几乎相同的主题词与句法语境（餐厅、服务、极端评价词），高余弦衡量的是“话题语境接近”，而非“逻辑/正负立场一致”',
        '余弦公式本身不能算中文',
        '因为没有加位置编码',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '这不是程序 Bug，而是基于上下文共现分布训练出的 Embedding 模型的固有几何性质。',
        2: '分词正常时，余弦相似度在任何语言的高维向量空间中同样适用。',
        3: '现代句向量编码器（如 BERT / Sentence-BERT）内部均包含位置编码。',
      },
      intuitionExplanation:
        '反义词在语料中往往占据高度一致的语法槽位与主题语境，因此向量夹角很近，工程上不可将高余弦等同于立场一致。',
    },
    {
      id: 'q3-dense-vs-bm25-fever',
      prompt: '在构建企业故障库问答时，用户常直接搜索精确芯片型号（如 "X9-Pro-Rev3"）和报错代码（如 "ERR_0x4F"）。结合 RAG 实证结果，最稳妥的检索方案是？',
      options: [
        '只用纯稠密 Embedding 向量检索，因为 768 维永远吊打老式关键词匹配',
        '用静态 Word2Vec 词袋平均代替所有模型',
        '采用“稠密向量 + BM25 词法匹配”的混合检索（Hybrid Search），弥补纯向量在精确专有名词字面匹配上的盲区',
        '把 Temperature 调高到 1.5 来增加检索命中率',
      ],
      correctIndex: 2,
      optionFeedback: {
        0: 'FEVER 事实验证数据集实证表明，在强依赖实体字面匹配的场景下，BM25 优于纯稠密向量检索。',
        1: '词袋简单平均会抹除语序与上下文歧义消解能力。',
        3: 'Temperature 作用于解码生成阶段，不影响检索阶段的文档召回。',
      },
      intuitionExplanation:
        '稠密向量擅长跨表达的语义泛化，BM25 擅长字面编号与专有名词的精确锁定，两者结合才能覆盖完整查询分布。',
    },
    {
      id: 'q4-l2-cosine-identity',
      prompt: '已知向量 u 和 v 均已完成 L2 单位化（长度均为 1），且余弦相似度 cos(θ) = 0.5。它们之间的欧氏距离平方 ‖u − v‖² 精确等于多少？',
      options: [
        '0.5',
        '1.0',
        '1.5',
        '2.0',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '代入恒等式 ‖u − v‖² = 2 − 2·cos(θ) = 2 − 2×0.5 = 1.0。',
        2: '当 cos(θ) = 0.5 时，2·cos(θ) = 1.0，结果为 2 − 1.0 = 1.0。',
        3: '2.0 对应两向量正交（cos(θ) = 0）时的欧氏距离平方。',
      },
      intuitionExplanation:
        '展开 (u−v)·(u−v) = ‖u‖² + ‖v‖² − 2(u·v) = 2 − 2cos(θ)。这一恒等式正是向量数据库在单位球面上等价切换 Cosine 与 L2 度量的数学基础。',
    },
  ],
};
