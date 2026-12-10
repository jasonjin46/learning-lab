import type { LessonDefinition } from '../../../shell/types';
import { CalloutBox } from '../../../shell/ui/CalloutBox';
import { Sim07RagChunking } from '../components/Sim07RagChunking';

export const lesson07: LessonDefinition = {
  id: 'lesson-07-rag-split-sentence-repair',
  number: 7,
  shortTitle: 'RAG 切块与混合检索',
  title: '第 7 课：RAG 不是“切碎丢进向量库”——切块撕裂与混合检索工程',
  tagline:
    '九成 RAG 翻车不是大模型笨，而是固定字数硬切把主语和数字劈成两半，或是纯向量检索漏掉了精确型号代码。',
  estimatedMinutes: 15,
  coreTakeaway:
    'RAG 将外挂“非参数化记忆”（可热更新的外部文档库）与模型“参数化记忆”解耦，以极小参数量击败百亿级闭卷模型。但工程落地必须避开两大陷阱：一是盲目固定长度切块撕裂语义，需用句子边界对齐与 Overlap 保护；二是纯稠密向量在精确专有名词上常不如 BM25 词法匹配，需要 Hybrid 混合召回配合 Rerank 精排。',
  renderBody: () => (
    <>
      <section className="lesson-section">
        <h2>1. 为什么不能只靠“背书”（参数化记忆）？RAG 的真正威力</h2>
        <p>
          大模型把训练语料压缩进神经网络权重里，这叫<strong>参数化记忆（Parametric Memory）</strong>。它的优点是语言流畅，缺点是知识一经训练便冻结，想改一个新产品的价格都得重新花钱微调。
        </p>
        <p>
          <strong>RAG（检索增强生成，Retrieval-Augmented Generation）</strong>给模型外接了一本随时可翻、随时能改写的活页笔记本——<strong>非参数化记忆（Non-parametric Memory）</strong>。
        </p>

        <div className="compare-grid">
          <div className="compare-card">
            <h4 style={{ marginBottom: '0.4rem', color: 'var(--accent-primary)' }}>
              RAG-Sequence（整句同源）
            </h4>
            <p style={{ fontSize: '0.88rem', marginBottom: 0 }}>
              先锁定一篇最匹配的文档，整段回答都严格基于同一篇文档生成，适合事实一致性要求极高的问答。
            </p>
          </div>
          <div className="compare-card">
            <h4 style={{ marginBottom: '0.4rem', color: 'var(--accent-positive)' }}>
              RAG-Token（逐词切换）
            </h4>
            <p style={{ fontSize: '0.88rem', marginBottom: 0 }}>
              每生成一个新词都可以动态参考不同的检索文档，擅长把分散在多篇资料里的线索缝合成完整回答。
            </p>
          </div>
          <div className="compare-card">
            <h4 style={{ marginBottom: '0.4rem', color: 'var(--accent-warning)' }}>
              零重训热更新（Hot-Swap）
            </h4>
            <p style={{ fontSize: '0.88rem', marginBottom: 0 }}>
              世界变了不需要重训模型：只要把外部索引库里的 1980 年档案换成 2024 年档案，模型回答就立刻同步更新。
            </p>
          </div>
        </div>
      </section>

      <section className="lesson-section">
        <h2>2. 动手实验：亲手修复“一刀劈碎句子”的 RAG 翻车现场</h2>
        <p>
          下方的模拟器直接对一段真实企业硬件备忘录执行切片（Chunking）、<strong>BM25（经典词频精确匹配算法）</strong>与<strong>稠密语义向量</strong>混合打分，并实时计算 <code>Recall@K</code>（关键证据是否被召回）与 <code>Precision@K</code>（召回切片里干货占多少）。
        </p>
        <ol>
          <li>
            <strong>观察翻车现场：</strong>默认 <code>55 字硬切 + 0 重叠</code> 刚好把 <code>星云芯片 X9-Pro</code>（蓝色）和 <code>34.8%</code>（绿色）劈进两个孤立碎片！
          </li>
          <li>
            <strong>发现纯向量盲区：</strong>即便切完整了，纯语义向量（<code>α = 1.0</code>）对 <code>X9-Pro</code> 这种精确型号并不敏感。
          </li>
          <li>
            <strong>完成管道修复：</strong>切到「句子边界对齐」或加 Overlap、将 <code>α</code> 调至混合区间、并把 <code>Top-K</code> 控制在 <code>≤ 3</code> 通关。
          </li>
        </ol>

        <Sim07RagChunking />
      </section>

      <section className="lesson-section">
        <h2>3. 工业界实战铁三角：句界切块、Hybrid 检索与 Rerank</h2>
        <p>
          早期学术界做 RAG 常用“每 100 个词硬切一刀”的粗糙方案。但在真实中文业务文档里，硬切极易把合同里的“甲方违约金”和后面的“赔付比例 20%”生生拆散。
        </p>
        <p>
          因此工业标准是<strong>句子/段落边界对齐 + 滑动重叠区（Overlap）</strong>：先按句号、段落切分再打包成目标大小，并在相邻切片间保留 10%–20% 的上下文重叠。
        </p>
        <p>
          在检索打分阶段，<strong>混合检索（Hybrid Search）</strong>几乎是必选项：向量负责抓“能效比提升了多少 ≈ 功耗省了多少”的同义语义，而 BM25 负责死死咬住 <code>X9-Pro</code>、错误码、人名地名等硬核字面关键字。
        </p>

        <CalloutBox kind="case" title="真实研究案例：2020 年 Lewis 等人 RAG 原论文的惊艳与反直觉">
          <p>
            <strong>以小博大碾压闭卷巨头：</strong>2020 年 Facebook AI 的 RAG 模型只有 <strong>6.26 亿（626M）</strong> 可训练参数，却在开放域问答 Natural Questions 上拿到 <strong>44.5 EM（Exact Match，逐字精确匹配）</strong>。
          </p>
          <p>
            这个小模型一举击败了拥有 <strong>110 亿参数</strong>（近 18 倍体积）的闭卷巨头 T5-11B（仅 34.5–36.6 EM）。
          </p>
          <p>
            <strong>热更新零重训实证：</strong>在不改动模型任何权重的情况下，仅替换外部维基索引（1980 年 vs 2018 年的 82 位国家领导人名单），RAG 即可跟上新年代给出 <strong>70% / 68%</strong> 的准确回答（而索引错配时立即跌至 12% / 4%）。
          </p>
          <p>
            <strong>BM25 反杀纯向量（FEVER 基准）：</strong>在依赖精确实体词面核查的 FEVER 任务上，纯关键词检索 BM25 以 <strong>75.1</strong>（3 分类）和 <strong>91.6</strong>（2 分类）反超稠密向量检索（74.5 与 90.6）——这正是 Hybrid 混合检索的直接实证根基。
          </p>
        </CalloutBox>

        <CalloutBox kind="boundary" title="RAG 并非万能：三大失效边界与工程警示">
          <ul>
            <li>
              <strong>Top-K 过多反伤生成（K &gt; 10 掉分）：</strong>RAG-Token 在检索篇数超过 10 篇后准确率反而下滑，既浪费上下文又呼应了上一课的“中间迷失”。必须先多路粗召回，再用精排（Reranker）砍到 Top-3~5。
            </li>
            <li>
              <strong>检索坍缩（Retrieval Collapse）：</strong>在不需要硬核外部事实的开放创意生成任务上端到端训练 RAG，检索器会偷懒退化为不管问题是什么都固定返回同一批通用文档。
            </li>
            <li>
              <strong>离线向量索引过期（Stale Index）：</strong>对于每分钟都在改动的动态代码库或实时行情，离线建好的向量库极易过期失真，此时不如改用 <code>grep / glob</code>（按关键字或文件名即时搜索源码的命令行工具）实时读取（第 10 课详述）。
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
        '切块就像把长文章复印成小卡片：宁可按完整句子换行、并在卡片首尾多印半句作为“ Overlap 骑缝章”，也绝不在主语和数字正中间一刀两断。',
    },
    {
      id: 'q2-hybrid-bm25-vs-dense',
      prompt:
        '为什么在企业文档、代码库和金融公告的 RAG 检索中，很少单独只用“纯向量（Dense Embedding）检索”，而一定要加上 BM25 做混合检索？',
      options: [
        '因为纯向量擅长抓同义句意，却经常漏掉精确的产品型号、报错码或专有名词字面匹配；BM25 恰恰能补齐精确词法匹配短板',
        '因为向量数据库一次只能存 1,000 条记录，必须靠 BM25 来扩容硬盘',
        '因为 BM25 是最新的大模型神经网络，比 BERT 向量更懂修辞比喻',
        '因为纯向量检索绝对无法处理中文文本',
      ],
      correctIndex: 0,
      optionFeedback: {
        1: 'FAISS/HNSW（高性能向量近邻索引库）可轻松处理数千万甚至上亿切片（如 Lewis 等人的 2,100 万块维基），瓶颈不在容量而在词法精确度。',
        2: '恰恰相反，BM25 是基于词频与逆文档频率（TF-IDF 家族）的经典统计词法算法，它不懂同义改写，但对精确关键字极准。',
        3: '多语种嵌入模型同样支持中文，但它对“A100 vs X9-Pro”这类无语义差别的编号代号依然容易混淆。',
      },
      intuitionExplanation:
        '向量检索像“懂意思的图书管理员”（你问“省电”，它能找“低功耗”），BM25 像“Ctrl+F 精确查找”（死咬 X9-Pro 不放）。两者联手才不会互相掉链子。',
    },
    {
      id: 'q3-rag-hot-swap',
      prompt:
        '公司政策每天都在微调，如果希望 AI 客服“今天改完文档、下一秒就按新规回答”，且不花钱重训模型权重，RAG 依靠的是什么核心机制？',
      options: [
        '将世界知识放在模型外部的“非参数化记忆”（向量/词法索引）中，只需热更新索引文档即可实时改变模型输出',
        '利用大模型每次回答时自动反向传播修改自己的神经网络权重',
        '把公司政策写进模型训练时的随机数种子里',
        '把 Temperature 设为 0 让模型自动预测未来政策变化',
      ],
      correctIndex: 0,
      optionFeedback: {
        1: '推理（Inference）阶段模型的参数权重是完全冻结的，不会自动执行反向传播更新自身。',
        2: '随机数种子只控制采样抽样序列，不包含任何事实知识。',
        3: 'Temperature=0 只会死板复述训练时学到的旧参数记忆，不可能凭空知道今天刚改的新规。',
      },
      intuitionExplanation:
        'RAG 就像给医生配了一本随时可更换内页的《最新诊疗指南》：不用重新上医学院（重训参数），只要换掉活页纸（热更新索引），就能立刻按最新标准看病。',
    },
    {
      id: 'q4-rag-collapse-and-k',
      prompt:
        '关于 RAG 的使用边界，以下哪项描述符合论文与一线工程实践的真实规律？',
      options: [
        '在不需要外部硬事实的创意写作中端到端训练可能发生检索坍缩（无视检索结果），且盲目把 Top-K 拉大超过 10~20 篇后准确率往往不升反降',
        'RAG-Token 只要把 Top-K 调到 100 篇，准确率就一定会线性增长到 100%',
        '只要用了 RAG，大模型就绝对不可能再产生任何幻觉',
        'RAG-Sequence 和 RAG-Token 数学公式完全等价，没有任何区别',
      ],
      correctIndex: 0,
      optionFeedback: {
        1: 'Lewis 等人实证显示 RAG-Token 在 K>10 后效果反而开始下降，且太多文档会诱发 Lost in the Middle。',
        2: '如果检索召回本身错了、切片断句了，或者生成模型无视检索证据硬编，RAG 依然会产生幻觉。',
        3: 'RAG-Sequence 在整句层面对文档边缘化求和，RAG-Token 在每个 token 步动态切换文档权重，两者适用任务和表现不同。',
      },
      intuitionExplanation:
        'RAG 不是“零幻觉免死金牌”：它极度依赖切片质量、检索召回率与适当的 Top-K 精简；超过合理规模后，塞更多切片只会适得其反。',
    },
  ],
};
