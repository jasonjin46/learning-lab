import type { LessonDefinition } from '../../../shell/types';
import { CalloutBox } from '../../../shell/ui/CalloutBox';
import { Sim02EmbeddingSpace } from '../components/Sim02EmbeddingSpace';

export const lesson02: LessonDefinition = {
  id: 'lesson-02-embedding-space',
  number: 2,
  shortTitle: 'Embedding 词向量与余弦空间',
  title: '第 2 课：机器如何“看懂”意思相近？——Embedding 语义地图、余弦相似度与检索陷阱',
  tagline:
    '把每一个 Token 编号映射成高维空间里的一支箭头：方向代表语义，夹角衡量相似，这也是 RAG 向量检索与推理层共享权重的第一站。',
  estimatedMinutes: 15,
  coreTakeaway:
    'Embedding 将离散 Token 变成连续几何坐标；做 L2 单位化后，点积最大（MIPS）严格等价于余弦最大与欧氏距离最小，但“语境方向接近”绝不等于“事实一致或逻辑不矛盾”。',
  renderBody: () => (
    <>
      <section className="lesson-section">
        <h2>1. 从死记硬背的编号，变成“有方向、有坐标”的语义地图</h2>
        <p>
          上一课我们看到，分词器只负责给文本发“身份证号码”（比如 <code>king = #4102</code>、<code>queen = #8831</code>）。但编号本身没有大小含义——8831 号并不比 4102 号更尊贵。
        </p>
        <p>
          为了让神经网络懂得“国王和王后意思很近，而国王和微波炉风马牛不相及”，模型在入口处放了一张巨大的查表字典：<strong>Embedding（词嵌入，把每个离散 Token 映射为一串连续浮点数的向量）</strong>。
        </p>
        <p>
          你可以把这串数字（比如 768 维或 4096 维）想象成每件物品的“多维雷达图坐标”：第 1 维管“皇室属性”，第 2 维管“男性倾向”，第 3 维管“女性倾向”……
        </p>
        <p>
          奇妙的事情发生了：一旦词汇变成空间里的箭头，语义关系居然能像中学几何一样做加减法——比如著名的 <strong><code>king − man + woman ≈ queen</code></strong>。
        </p>

        <CalloutBox kind="intuition" title="为什么 Transformer 还要在 Embedding 后乘以 √d_model？">
          <p>
            在经典 Transformer 架构里，输入词向量、输出预测矩阵和 Softmax 前的线性层其实<strong>共用同一张权重表</strong>。
          </p>
          <p>
            为了让刚查出来的词向量不至于被后面加上的“位置编码（Positional Encoding）”信号淹没，模型会刻意把 Embedding 数值放大 <code>√d_model</code> 倍，保持两股信号量级均衡。
          </p>
        </CalloutBox>
      </section>

      <section className="lesson-section">
        <h2>2. 余弦相似度 vs 点积（MIPS）：为什么必须先“把箭头削成一样长”？</h2>
        <p>
          在工业界构建向量数据库或 RAG 检索系统时，最常踩的几何坑就是把<strong>向量长度（模长）</strong>和<strong>向量方向</strong>混为一谈。
        </p>

        <div className="compare-grid">
          <div className="compare-card">
            <strong style={{ color: 'var(--accent-danger)' }}>未单位化直接算点积 (Raw Dot / MIPS)</strong>
            <p style={{ marginTop: '0.45rem', marginBottom: '0.35rem' }}>
              <strong>MIPS（最大内积搜索）</strong> 直接把两个向量对应位相乘再相加。
            </p>
            <p style={{ marginBottom: 0 }}>
              如果某个词（比如高频词 <code>monarch</code> 君主）本身的箭头特别长，哪怕方向有点偏，乘出来的点积也会轻松霸占第一名！
            </p>
          </div>
          <div className="compare-card">
            <strong style={{ color: 'var(--accent-positive)' }}>L2 单位化后的余弦等价定理</strong>
            <p style={{ marginTop: '0.45rem', marginBottom: '0.35rem' }}>
              先执行 <strong>L2 单位化（把每支向量的长度等比例缩放成 1）</strong> 后，高模长劫持立刻消失。
            </p>
            <p style={{ marginBottom: 0 }}>
              此时最大化内积、最大化余弦相似度、最小化欧氏距离平方，三者在数学上完全等价！
            </p>
          </div>
        </div>
      </section>

      <section className="lesson-section">
        <h2>3. 动手实验室：解救被“君主”模长劫持的语义类比</h2>
        <p>
          下方实验室运行着完整的 8 维向量代数与近邻排序引擎。试着用 L2 单位化把 <code>monarch</code> 拉下马，并观察 <code>love</code> 与 <code>hate</code> 的高余弦怪象。
        </p>
        <Sim02EmbeddingSpace />
      </section>

      <section className="lesson-section">
        <h2>4. 真实案例与反直觉陷阱：余弦 0.9 也能是彻底的反义词！</h2>
        <CalloutBox kind="case" title="真实案例：Word2Vec (2013) 线性算术与 DPR/FEVER (2020) 稠密检索翻车">
          <p>
            2013 年 Mikolov 等人提出 Word2Vec 词向量时，<code>king − man + woman ≈ queen</code> 曾让学界惊叹“机器学会了概念推理”。
          </p>
          <p>
            到 2020 年，Facebook 的经典 RAG 系统用 <strong>DPR（稠密段落检索器，将问题与文档分别编码为 768 维向量）</strong>，在开放域问答 Natural Questions 上将准确率推至 <strong>44.0</strong>，远超老牌关键词匹配 <strong>BM25</strong> 的 <strong>31.8</strong>。
          </p>
          <p>
            但同一个 2020 年论文在事实验证数据集 <strong>FEVER</strong> 上却爆出反常结果：拥有强大 768 维语义空间的稠密检索得分仅为 <strong>74.5</strong>（3 分类），反而被老派关键词匹配 BM25 的 <strong>75.1</strong>（2 分类 91.6 vs 90.6）反超！
          </p>
          <p>
            原因很简单：语义空间只擅长捕捉“大致在聊同一类话题”，遇到精确人名、型号、年份或否定词时，向量容易“意思很像但差一个关键实体”。
          </p>
        </CalloutBox>

        <CalloutBox kind="pitfall" title="反义词高余弦陷阱：为什么“我爱你”和“我恨你”在空间里紧挨着？">
          <p>
            Embedding 是从“上下文共现”学出来的：<code>love</code> 和 <code>hate</code> 都常跟人名、情绪形容词、动词句式一起出现，因此它们的方向高度重合（余弦常高达 0.8 以上）。
          </p>
          <p>
            千万不要把“余弦相似度高”当成“逻辑同义”或“事实一致”！在做知识库去重、问答验证或情绪过滤时，必须配合关键词匹配或精排交叉编码器。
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
        0: '粗暴砍掉维度会丢失大量语义分辨力，而且只要残余向量模长不一，长向量照样占便宜。',
        2: '清零负数会破坏语义空间的正交/对立方向编码，导致表征严重失真。',
        3: '未单位化时，欧氏距离也会被模长差异主导（长度差 10 倍的同向向量欧氏距离非常大！）。',
      },
      intuitionExplanation:
        '点积等于 ||u||·||v||·cos(θ)。不把 ||u|| 和 ||v|| 统一削成 1，模长就像拿着高音喇叭的人，不管方向对不对都能抢占全场最高分！',
    },
    {
      id: 'q2-antonym-cosine-trap',
      prompt: '某团队用句子 Embedding 计算客户评价相似度，结果发现“这家餐厅的服务好到爆”和“这家餐厅的服务烂透了”的余弦相似度高达 0.89。原因最可能是？',
      options: [
        '向量模型坏掉了，出现随机计算 Bug',
        '两句话分享了几乎相同的主题词与句法语境（餐厅、服务、极端评价词），高余弦衡量的是“话题语境接近”，而非“逻辑/正负立场一致”',
        '余弦公式本身不能算中文',
        '因为没有加位置编码',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '这不是 Bug，而是基于分布假设（语境相似即向量接近）训练出的 Embedding 模型的固有几何特性。',
        2: '只要分词正确，余弦公式在任何语言的高维空间里都一样有效。',
        3: '现代句向量编码器（如 BERT/Sentence-BERT）内部早已包含完整的位置编码。',
      },
      intuitionExplanation:
        '反义词在人类语言里恰恰出现在几乎一模一样的语境槽位里（“我__你”、“服务__透了”），所以向量距离很近完全符合统计规律，工程上切忌把余弦高直接等同于立场相同！',
    },
    {
      id: 'q3-dense-vs-bm25-fever',
      prompt: '在构建企业产品故障库问答时，用户常直接搜索精准芯片型号（如 "X9-Pro-Rev3"）和报错代码（如 "ERR_0x4F"）。结合 RAG 经典实证结果，最稳妥的检索设计是？',
      options: [
        '只用纯稠密 Embedding 向量检索，因为 768 维永远吊打老式关键词匹配',
        '用静态 Word2Vec 词袋平均代替所有模型',
        '采用“稠密向量 + BM25 词法匹配”的混合检索（Hybrid Search），弥补纯向量在精确专有名词字面匹配上的盲区',
        '把 Temperature 调高到 1.5 来增加检索命中率',
      ],
      correctIndex: 2,
      optionFeedback: {
        0: 'FEVER 事实验证数据集的实证恰恰打脸了这一教条：在强依赖实体名称字面匹配时，BM25 反超了稠密检索。',
        1: '简单平均词袋会完全丢掉语序与上下文歧义消解能力。',
        3: 'Temperature 是解码生成阶段的参数，管不到检索阶段向量数据库怎么召回文档。',
      },
      intuitionExplanation:
        '稠密向量是“懂意思的模糊学霸”，BM25 是“认死理的精准查找员”——遇到精确型号、代码或人名，把两者结合起来才不会阴沟翻船。',
    },
    {
      id: 'q4-l2-cosine-identity',
      prompt: '已知向量 u 和 v 都已经经过 L2 单位化（长度均为 1），且它们的余弦相似度 cos(θ) = 0.5。那么它们之间的欧氏距离平方 ‖u − v‖² 精确等于多少？',
      options: [
        '0.5',
        '1.0',
        '1.5',
        '2.0',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '代入恒等式 ‖u − v‖² = 2 − 2·cos(θ) = 2 − 2×0.5 = 1.0，不是 0.5 哦。',
        2: '注意公式是 2 − 2·cos(θ)，当 cos(θ)=0.5 时减掉的是 1.0，不是 0.5。',
        3: '2.0 对应的是两个向量完全正交垂直（cos(θ) = 0）时的欧氏距离平方。',
      },
      intuitionExplanation:
        '展开平方 (u−v)·(u−v) = ‖u‖² + ‖v‖² − 2(u·v) = 1 + 1 − 2cos(θ)。这个漂亮的小恒等式，正是所有向量数据库支持在 Cosine 和 L2 之间无缝等价切换的数学底座！',
    },
  ],
};
