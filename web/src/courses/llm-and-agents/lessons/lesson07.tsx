import type { LessonDefinition } from '../../../shell/types';
import { CalloutBox } from '../../../shell/ui/CalloutBox';
import { Fig07RagChunking } from '../components/Fig07RagChunking';

export const lesson07: LessonDefinition = {
  id: 'lesson-07-rag-split-sentence-repair',
  number: 7,
  shortTitle: 'RAG 切块与混合检索',
  title: '第 7 课：RAG 管道失效排查——切块撕裂与混合检索工程',
  tagline:
    '绝大多数 RAG 失效并非生成模型能力不足，而是固定字数硬切把实体与数值劈散，或纯向量检索漏掉了精确型号代码。',
  estimatedMinutes: 15,
  coreTakeaway:
    'RAG 通过外挂可热更新的非参数化记忆解耦事实存储与语言推理；工程落地必须做到句界对齐加 Overlap 切块，并以 BM25 + 稠密向量的混合检索配合精排截断。',
  visualMode: 'diagram',
  renderBody: () => (
    <>
      <section className="lesson-section">
        <h2>1. 解耦存储与推理：参数化记忆 vs 非参数化记忆</h2>
        <p>
          预训练将语料压缩进神经网络权重，称为<strong>参数化记忆（Parametric Memory）</strong>。其缺陷在于知识随训练冻结，更新一条产品参数往往需要重新微调。<strong>RAG（检索增强生成）</strong>则在外部挂载可随时改写的文档索引——即<strong>非参数化记忆（Non-parametric Memory）</strong>，让模型按需检索再生成。
        </p>

        <div className="compare-grid">
          <div className="compare-card">
            <h4 style={{ marginBottom: '0.4rem', color: 'var(--accent-primary)' }}>
              RAG-Sequence（整句同源）
            </h4>
            <p style={{ fontSize: '0.88rem', marginBottom: 0 }}>
              先锁定单篇高匹配文档，整条输出序列基于同一文档条件生成，适合强事实一致性问答。
            </p>
          </div>
          <div className="compare-card">
            <h4 style={{ marginBottom: '0.4rem', color: 'var(--accent-positive)' }}>
              RAG-Token（逐词切换）
            </h4>
            <p style={{ fontSize: '0.88rem', marginBottom: 0 }}>
              每生成一个 Token 都可跨多篇文档动态边缘化加权，擅长整合分散在不同片段中的线索。
            </p>
          </div>
          <div className="compare-card">
            <h4 style={{ marginBottom: '0.4rem', color: 'var(--accent-warning)' }}>
              零重训热更新（Hot-Swap）
            </h4>
            <p style={{ fontSize: '0.88rem', marginBottom: 0 }}>
              无需触碰模型权重，仅替换外部文档索引即可让输出事实与最新业务状态同步。
            </p>
          </div>
        </div>
      </section>

      <section className="lesson-section">
        <h2>2. 架构与粒度图解：混合 RAG 管道与 Chunk 倒 U 型权衡</h2>
        <p>
          以下两张图先串联生产级混合 RAG 从重叠切块、双路召回到精排溯源的完整链路，再刻画切块粒度过细与过粗之间的倒 U 型权衡。
        </p>
        <Fig07RagChunking />
      </section>

      <section className="lesson-section">
        <h2>3. 工业界标准管道：句界切块、Hybrid 检索与三大边界</h2>
        <p>
          固定长度硬切常把主语（如芯片型号）与紧随其后的关键数值劈进两个孤立片段。生产级管道采用<strong>句子/段落边界对齐 + 10%–20% 滑动重叠（Overlap）</strong>保持语义完整；召回阶段则用 <strong>Hybrid Search（混合检索）</strong>——稠密向量捕获同义改写，BM25 词法匹配锁定精确型号、错误码与专有名词，最后经精排压低 <code>Top-K</code>。
        </p>

        <CalloutBox kind="case" title="实证案例：2020 年 Lewis 等人 RAG 原论文核心基准">
          <p>
            <strong>以小胜大：</strong>仅 <strong>6.26 亿（626M）</strong>可训练参数的 RAG 在开放域问答 Natural Questions 上拿到 <strong>44.5 EM</strong>（逐字精确匹配），击败体积近 18 倍的闭卷巨头 T5-11B（34.5–36.6 EM）。
          </p>
          <p>
            <strong>热更新与词法反杀：</strong>权重零改动，仅切换 1980 年与 2018 年两版维基索引（82 位国家领导人），RAG 回答准确率分别达 <strong>70% / 68%</strong>，错配索引则跌至 12% / 4%。同时在依赖精确实体核查的 FEVER 上，BM25 以 <strong>75.1 / 91.6</strong> 反超稠密检索 DPR（74.5 / 90.6）。
          </p>
        </CalloutBox>

        <CalloutBox kind="boundary" title="RAG 三大失效边界">
          <ul>
            <li>
              <strong>Top-K 过多反伤生成：</strong>RAG-Token 在检索篇数超过 10 篇后准确率反而下滑，既浪费预算又触发中间迷失；应先粗召回，再经精排截断至 Top-3~5。
            </li>
            <li>
              <strong>检索坍缩（Retrieval Collapse）：</strong>在缺乏事实约束的开放创意任务上端到端训练，检索器会退化为忽略查询、恒定返回同一批通用文档。
            </li>
            <li>
              <strong>离线索引过期（Stale Index）：</strong>面对高频变动的代码库或实时行情，静态向量索引易滞后失真，不如配合 <code>grep / glob</code> 等命令行工具即时检索源码（第 10 课详述）。
            </li>
          </ul>
        </CalloutBox>
      </section>
    </>
  ),
  rigorousBasis: [
    {
      title: 'RAG-Sequence 与 RAG-Token 边缘化概率公式',
      kind: '数学定理/算法定义',
      formula:
        'RAG-Sequence: p(y|x) ≈ Σ_{z ∈ top-k} p_η(z|x) Π_{i=1}^N p_θ(y_i | x, z, y_{<i})\nRAG-Token:    p(y|x) ≈ Π_{i=1}^N Σ_{z ∈ top-k} p_η(z|x) p_θ(y_i | x, z, y_{<i})',
      summary:
        'RAG 将外部潜变量文档 z 视为可微边缘化的隐变量：RAG-Sequence 在整条输出序列层面固定单篇检索文档并求和；RAG-Token 允许在生成每个目标 token y_i 时跨多篇检索文档混合加权，从而在 Jeopardy 等多线索融合生成任务上取得优势（人类盲评事实性 42.7% vs BART 7.1%）。',
      assumptions: '依赖近似最大内积搜索（MIPS，如 FAISS HNSW）在全库中快速锁定前 K 篇支撑文档来近似全库求和。',
      boundaries:
        '在缺乏强事实约束的开放式对话任务中联合微调时，易发生 Retrieval Collapse（检索器退化为忽略 query、恒返回相同文档）；且 RAG-Token 在 K > 10 时表现反而下降。',
      citations: ['[Doc04-Lewis2020, p.1-4, p.6-8, p.19 Appendix H]'],
    },
    {
      title: 'DPR 稠密检索 vs BM25 词法匹配实证边界',
      kind: '实证统计规律',
      formula:
        'NQ 精确匹配: DPR 44.0 vs BM25 31.8 | FEVER 事实验证: BM25 75.1 / 91.6 vs DPR 74.5 / 90.6',
      summary:
        '稠密双编码器（DPR）擅长同义语义改写与跨表达召回（在 Natural Questions 上远超 BM25），但在高度依赖精确专有名词、产品型号或字面约束的 FEVER 任务上，BM25 反而稳定胜出。工业界由此确立了 Hybrid Search（BM25 + Dense 融合打分）标准。',
      assumptions: '英文维基 2,100 万个 100 词无重叠切块语料库下的对比实验。',
      boundaries:
        '若切块时未做句子边界对齐与 Overlap 重叠，即使 Hybrid 检索也会因关键主语与数值被切断在不同块中而无法完整送达生成阶段。',
      citations: ['[Doc04-Lewis2020, p.4, p.7-8 Table 6]', '[Ext-CS-Standard]'],
    },
    {
      title: '切块粒度、Overlap 与 Rerank 精排截断准则',
      kind: '工程调参经验法则',
      summary:
        '切片过大（> 300–500 字）会把大量不相关背景噪音混入同一向量，稀释相似度表征；切片过小又会破坏句子语义完整。因此需以句子/段落自然边界切分并保留滑动 Overlap，再配合 Reranker 精排置顶后截断冗余切片。',
      assumptions: '文档具备基本标点或章节结构，且下游生成器受 Lost in the Middle 与注意力预算约束。',
      boundaries:
        '对于高速变化的代码仓库或需要跨全篇推理的图谱关系，静态平面切片仍可能失灵，需结合即时代码搜索（glob/grep）或父子文档索引（Parent-Document Retrieval）。',
      citations: ['[Doc07-Liu2023, p.10]', '[Doc09-AnthropicContext2025, L125-L141]', '[Ext-CS-Standard]'],
    },
  ],
  quizzes: [
    {
      id: 'q1-rag-split-sentence',
      prompt:
        '某技术客服系统按固定 60 个汉字硬切产品手册且 Overlap=0。用户问“X9-Pro 的满载功耗是多少”，检索 Top-1 却总是答非所问。排查发现文本刚好在第 58 字处写着“X9-Pro 在标准机架下”，第 61 字才写“满载功耗为 320W”。最直接有效的改法是什么？',
      options: [
        '改为按句子/段落边界对齐切块，并在相邻切片间保留 15%–20% 的滑动重叠区（Overlap）',
        '把模型温度 Temperature 从 0.2 调高到 1.8，让它自己猜出 320W',
        '把整本 300 页产品手册合并成 1 个超大切片，彻底取消切块',
        '把用户的提问字数强行凑满 60 个字再去匹配',
      ],
      correctIndex: 0,
      optionFeedback: {
        1: '检索阶段根本没把“320W”送进上下文，调高温度只会让模型更高概率地捏造幻觉数字。',
        2: '把 300 页合并成一个切片会导致语义向量完全失焦，并且撑爆上下文与引发 Context Rot。',
        3: '问题出在知识库入库切片撕裂了实体和数值，与用户提问字数无关。',
      },
      intuitionExplanation:
        '按句界切分并保留首尾 Overlap 重叠，可防止实体主语与关键参数被硬截断在两个互不连通的切片中。',
    },
    {
      id: 'q2-hybrid-bm25-vs-dense',
      prompt:
        '在企业文档、代码库和金融公告的 RAG 检索中，为什么很少单独使用纯稠密向量检索，而通常叠加 BM25 组成混合检索？',
      options: [
        '因为纯向量擅长抓同义句意，却经常漏掉精确的产品型号、报错码或专有名词字面匹配；BM25 恰恰能补齐精确词法匹配短板',
        '因为向量数据库一次只能存 1,000 条记录，必须靠 BM25 来扩容硬盘',
        '因为 BM25 是最新的大模型神经网络，比 BERT 向量更懂修辞比喻',
        '因为纯向量检索绝对无法处理中文文本',
      ],
      correctIndex: 0,
      optionFeedback: {
        1: 'FAISS / HNSW 可轻松支撑数千万切片（如 Lewis 等人的 2,100 万块维基），瓶颈在词法精度而非容量。',
        2: 'BM25 属于经典的词频-逆文档频率统计算法，不擅长同义改写，但对精确关键字极稳。',
        3: '多语种嵌入模型同样支持中文，但对缺乏语义区分度的编号代号（如 X9-Pro）依然容易混淆。',
      },
      intuitionExplanation:
        '稠密向量负责跨措辞的语义召回，BM25 负责型号、错误码与实体名称的字面锁定，二者互补才能稳定覆盖真实查询。',
    },
    {
      id: 'q3-rag-hot-swap',
      prompt:
        '公司政策每日更新，若希望 AI 客服无需重训模型权重、修改文档后立刻按新规作答，RAG 依靠的核心机制是什么？',
      options: [
        '将世界知识放在模型外部的“非参数化记忆”（向量/词法索引）中，只需热更新索引文档即可实时改变模型输出',
        '利用大模型每次回答时自动反向传播修改自己的神经网络权重',
        '把公司政策写进模型训练时的随机数种子里',
        '把 Temperature 设为 0 让模型自动预测未来政策变化',
      ],
      correctIndex: 0,
      optionFeedback: {
        1: '推理阶段神经网络权重完全冻结，不会反向传播更新参数。',
        2: '随机种子仅决定采样序列，不存储外部事实知识。',
        3: 'Temperature=0 只会复述旧参数记忆，无法凭空知晓最新政策变更。',
      },
      intuitionExplanation:
        'RAG 将易变的业务事实从冻结的模型参数中剥离到外部索引库，热更新文档即可直接改变生成时的条件依据。',
    },
    {
      id: 'q4-rag-collapse-and-k',
      prompt:
        '关于 RAG 的使用边界，以下哪项符合论文实证与一线工程规律？',
      options: [
        '在不需要外部硬事实的创意写作中端到端训练可能发生检索坍缩（无视检索结果），且盲目把 Top-K 拉大超过 10~20 篇后准确率往往不升反降',
        'RAG-Token 只要把 Top-K 调到 100 篇，准确率就一定会线性增长到 100%',
        '只要用了 RAG，大模型就绝对不可能再产生任何幻觉',
        'RAG-Sequence 和 RAG-Token 数学公式完全等价，没有任何区别',
      ],
      correctIndex: 0,
      optionFeedback: {
        1: 'Lewis 等人实证显示 RAG-Token 在 K > 10 后准确率反而下降，过多文档还会诱发中间迷失。',
        2: '切片撕裂、召回失准或生成器违背检索证据时，RAG 仍会产生幻觉。',
        3: 'RAG-Sequence 在整句层面固定单篇文档边缘化，RAG-Token 则逐词跨文档混合加权，适用场景不同。',
      },
      intuitionExplanation:
        'RAG 的效果严格受限于切块完整度、召回质量与合理的 Top-K 上限，超过饱和点后继续堆砌切片反而损害精度。',
    },
  ],
};
