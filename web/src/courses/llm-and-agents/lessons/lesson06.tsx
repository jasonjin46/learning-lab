import type { LessonDefinition } from '../../../shell/types';
import { CalloutBox } from '../../../shell/ui/CalloutBox';
import { Sim06LostInMiddle } from '../components/Sim06LostInMiddle';

export const lesson06: LessonDefinition = {
  id: 'lesson-06-lost-in-middle-rescue',
  number: 6,
  shortTitle: '长上下文与中间迷失',
  title: '第 6 课：百万上下文的真相——为什么“全塞进去”反而让 AI 变蠢？',
  tagline:
    '上下文窗口标称 128K 甚至 1M，不代表模型能均匀读懂每一页。揭开 U 型注意力陷阱、Context Rot（上下文腐烂）与“大海捞针满分假象”。',
  estimatedMinutes: 14,
  coreTakeaway:
    '大模型对长上下文的利用呈显著的 U 型位置偏差（开头与结尾强、中间暴跌），且随着无关文档与总 Token 增加，注意力预算被不断摊薄引发 Context Rot。在多文档推理任务中，把关键证据埋在中间甚至会让准确率跌破“一篇资料都不给”的闭卷水平；工程正解是精排剪枝与高信号置顶，而非盲目填满窗口。',
  renderBody: () => (
    <>
      <section className="lesson-section">
        <h2>1. 一场反直觉的开卷考试：资料给得越多，考分反而更低</h2>
        <p>
          很多人第一次拿到支持 <code>128K</code> 甚至 <code>1M</code> 上下文的大模型时，第一反应都是：“太好了，把整个公司知识库全粘进去，总比漏掉强！”
        </p>
        <p>
          但真实评测结果却狠狠打了这个直觉一巴掌：在同样的问题下，往提示词里塞进 20 到 30 篇相关度参差不齐的文档，模型准确率常常<strong>不如一篇参考资料都不给的“闭卷盲猜”</strong>。
        </p>

        <div className="compare-grid">
          <div className="compare-card">
            <h4 style={{ marginBottom: '0.4rem', color: 'var(--accent-positive)' }}>
              首因效应（Primacy Bias）
            </h4>
            <p style={{ fontSize: '0.88rem', marginBottom: 0 }}>
              排在上下文<strong>最开头</strong>的几段内容（如系统指令与前 1~2 篇文档）处于绝对注意力优势区，就像人看长文章时最记得开头几段。
            </p>
          </div>
          <div className="compare-card">
            <h4 style={{ marginBottom: '0.4rem', color: 'var(--accent-danger)' }}>
              中间迷失（Lost in the Middle）
            </h4>
            <p style={{ fontSize: '0.88rem', marginBottom: 0 }}>
              一旦把关键答案塞进长上下文的<strong>正中间（第 40%–70% 深度）</strong>，模型就像陷入文字泥潭，提取和推理准确率会呈深 U 型断崖暴跌。
            </p>
          </div>
          <div className="compare-card">
            <h4 style={{ marginBottom: '0.4rem', color: 'var(--accent-primary)' }}>
              近因效应（Recency Bias）
            </h4>
            <p style={{ fontSize: '0.88rem', marginBottom: 0 }}>
              紧挨着用户问题（<strong>最结尾</strong>）的几段信息离预测下一个词的位置最近，受到因果注意力天然偏爱，表现仅次于最开头。
            </p>
          </div>
        </div>
      </section>

      <section className="lesson-section">
        <h2>2. 动手实验：U 型召回曲线 &amp; Context Rot 救援沙盒</h2>
        <p>
          下面的模拟器由真实校准的 U 型位置衰减与 Context Rot（上下文腐烂，即窗口越长注意力信噪比越稀释的渐进退化现象）数学引擎驱动。你可以先按这 3 步做对比：
        </p>
        <ol>
          <li>
            <strong>目睹默认惨案：</strong>30 篇文档把答案埋在第 15 位，准确率跌破 <code>50%</code>，比零文档闭卷（<code>56.1%</code>）还低。
          </li>
          <li>
            <strong>戳穿大海捞针假象：</strong>切换到顶部「合成键值提取 (NIAH)」，你会看到机械找暗号几乎 <code>99%</code> 满分，彻底掩盖了长程推理的崩溃。
          </li>
          <li>
            <strong>完成救援通关：</strong>切回「真实多文档推理 (QA)」，将干扰文档剪枝到 <code>≤ 8 篇</code> 并开启「Query-Aware 重排（按问题相关性将核心证据置顶至 #1）」，把准确率救回 <code>≥ 78%</code>。
          </li>
        </ol>

        <Sim06LostInMiddle />
      </section>

      <section className="lesson-section">
        <h2>3. 为什么“扩窗口”治不好中间迷失？注意力预算的物理限制</h2>
        <p>
          很多人以为：“是不是 4K 窗口太挤了？换成 16K 或 100K 大窗口就不迷失了吧？”实证答案恰恰相反。
        </p>
        <p>
          自注意力机制需要为窗口里每两个词建立 <code>n²</code> 条配对关联。当上下文长度 <code>n</code> 不断膨胀时，有限的<strong>注意力预算（Attention Budget）</strong>被海量无关背景词摊薄，信噪比急剧下滑。
        </p>
        <p>
          与此同时，大模型在预训练阶段见过的绝大多数文本都是中短长度。长窗口往往依赖位置编码插值外推，这进一步放大了长距离中间区间的表征模糊，形成持续的 <strong>Context Rot（上下文腐烂）</strong>。
        </p>

        <CalloutBox kind="case" title="真实基准案例：2023–2024 年 Liu 等人多文档 QA 与 NIAH 对照实验">
          <p>
            <strong>实验一（20 篇文档，约 4K tokens）：</strong>在真实问答任务中，GPT-3.5-Turbo 把答案放在第 1 位时准确率达 <strong>75.8%</strong>；移到中间第 10 位暴跌至 <strong>53.8%</strong>——比一篇参考文档都不给的闭卷得分（<strong>56.1%</strong>）还低 2.3 个百分点！
          </p>
          <p>
            <strong>实验二（扩窗口无效）：</strong>当文档增至 30 篇时中间谷底进一步跌到 <strong>50.5%</strong>；而把模型换成 16K 版本的 GPT-3.5 或 100K 版本的 Claude-1.3，在同样文档位置上的 U 型曲线几乎完全重叠。
          </p>
          <p>
            <strong>实验三（NIAH 满分幻觉）：</strong>Claude-1.3 在合成随机 UUID 键值对（大海捞针）测试中拿到接近 <strong>100%</strong> 满分，但在需要理解语义的多文档问答上依旧掉进 U 型坑。
          </p>
        </CalloutBox>

        <CalloutBox kind="boundary" title="工程落地边界：检索召回越高，阅读器可能越饱和">
          <ul>
            <li>
              <strong>阅读器早于检索器饱和：</strong>把传给大模型的检索文档从 20 篇翻倍到 50 篇时，检索命中率虽然还在涨，但 GPT-3.5 和 Claude-1.3 的最终回答准确率仅微涨约 <code>1%~1.5%</code>，延迟与费用却翻倍。
            </li>
            <li>
              <strong>合成基准不可替代真实评测：</strong>“把一句话藏在十万字小说里让 AI 原封不动抄出来”（NIAH）只测了机械定位能力，不能证明长上下文推理没退化。
            </li>
            <li>
              <strong>唯一可靠解法：</strong>用重排序精排模型（Reranker，专门给检索片段打相关性高分的二次排序小模型）把最高信噪比证据推到第 1 位或最末尾，并果断砍掉排在后面的低相关干扰片段。
            </li>
          </ul>
        </CalloutBox>
      </section>
    </>
  ),
  rigorousBasis: [
    {
      title: 'U 型位置偏差与 20/30 文档实证基准',
      kind: '实证统计规律',
      formula:
        'GPT-3.5-Turbo (20 docs, ~4K tok): Pos1 = 75.8% → Pos10 = 53.8% (< Closed-Book 56.1%) → Pos20 = 63.2%; (30 docs): Mid = 50.5%',
      summary:
        '在多文档开放域问答中，自回归与双向注意力的位置敏感性导致模型优先依赖上下文开头（Primacy）与末尾（Recency）信息，中段证据极易被忽略；且把上下文窗口从 4K 扩至 16K（或 8K 扩至 100K）并不能消除同位置下的 U 型退化。',
      assumptions: '基于自回归 Transformer 解码器及常规位置编码外推在 Natural Questions 多文档设定下的实证评测。',
      boundaries:
        '在极短上下文（如 ≤ 5 篇清爽文档）或经过专门长程注意力对齐微调的新架构上，U 型深度会显著收窄；但只要无关干扰项持续堆积，信噪比下降仍普遍存在。',
      citations: ['[Doc07-Liu2023, p.1-5, p.18 Tables 5-7]'],
    },
    {
      title: 'Attention Budget 稀释与 Context Rot（上下文腐烂）',
      kind: '工程调参经验法则',
      formula: 'Pairwise Attention Relations = O(n²)；SNR 随无关干扰文档数 K 与总长度 L 单调递减',
      summary:
        '随着上下文 Token 数 n 扩张，Transformer 需要在 n² 对关系中分配注意力权重，叠加训练分布偏短文本导致的长距位置插值精度衰减，使模型信息提取与推理能力呈渐进式性能梯度下降（Context Rot）。',
      assumptions: '标准稠密自注意力机制（Dense Self-Attention），且窗口内存在大量与当前推理无关的噪声 Token。',
      boundaries:
        '机械型键值提取（NIAH / UUID KV Retrieval）可在长窗口内维持接近 100% 表观分数，但它无法反映多跳语义整合与复杂约束遵循的真实退化水平。',
      citations: ['[Doc09-AnthropicContext2025, L65-L88]', '[Doc07-Liu2023, p.6-8]'],
    },
    {
      title: '阅读器边际饱和律与 Query-Aware 重排',
      kind: '实证统计规律',
      summary:
        '当检索文档数 K 从 20 增至 50 时，LLM 阅读器准确率仅提升约 1%~1.5%，远早于外部检索器召回率达到饱和。因此工程上应先用粗召回+精排（Reranker）截断低分文档，并将高相关片段置于上下文头部或末尾。',
      assumptions: '检索文档间存在信息冗余与语义干扰，且生成模型推理成本随输入长度超线性上升。',
      boundaries:
        '在必须逐条核查全文合规漏洞（如法律合同逐条审计）的场景下不可随意截断文档，而需改用分块映射归约（Map-Reduce）或子智能体隔离审查。',
      citations: ['[Doc07-Liu2023, p.9-10 Fig.11]'],
    },
  ],
  quizzes: [
    {
      id: 'q1-lost-middle-closed-book',
      prompt:
        '公司知识库助手把检索到的 25 篇相关文档一股脑塞进模型上下文，结果线上准确率反而从“不给文档直接答”的 56% 掉到了 51%。最可能的底层原因是什么？',
      options: [
        '模型发生了严重的“中间迷失”与 Context Rot：大量低相关文档稀释了注意力预算，且唯一关键证据刚好被埋在上下文中段',
        '模型的上下文窗口一定小于 25 篇文档的长度，导致后半截被系统截断',
        '大模型在收到任何外部参考文档后都会自动关闭参数记忆，这是程序 Bug',
        '只要把 4K 窗口的模型直接升级成同一系列的 128K 窗口版本，51% 就会立刻变成 95%',
      ],
      correctIndex: 0,
      optionFeedback: {
        1: 'Liu 等人的实验证明，即使远在窗口上限之内（20~30 篇仅 ~4K–6K tokens，完全没被截断），U 型退化依然会把准确率压到闭卷水平以下。',
        2: '模型并没有关闭参数记忆，而是被中间位置的无关干扰段落分散了注意力权重，诱导推理偏离正确答案。',
        3: '实证显示 GPT-3.5-16K 与 4K、Claude-1.3-100K 与 8K 在相同文档数量下的 U 型曲线几乎重叠，单纯扩窗口不治本。',
      },
      intuitionExplanation:
        '塞进大量半相关噪声文档，就像在考试时往你桌上堆满 30 本厚书却不标重点——找答案的时间成本和干扰远大于直接凭记忆作答。',
    },
    {
      id: 'q2-niah-illusion',
      prompt:
        '某团队声称他们新接的长上下文模型在“100K 大海捞针（NIAH）”测试中拿了 100% 满分，因此线上多文档财务分析也一定稳如泰山。这种推断有什么盲区？',
      options: [
        '大海捞针只测了随机暗号的机械字面定位（类似 KV 键值提取），无法衡量跨段落语义推理与干扰信息抑制能力，实战仍可能掉进 U 型坑',
        '大海捞针测试只有在英文文本下才有效，中文无法运行',
        '100% 满分说明模型已经彻底消除了幻觉，完全不需要做任何测试了',
        '因为大模型在 100K 长度下已经不再使用 Softmax 计算注意力权重',
      ],
      correctIndex: 0,
      optionFeedback: {
        1: '语种不是核心问题，关键在于“合成暗号提取”和“真实多文档语义推理”对注意力的消耗复杂度完全不同。',
        2: '在 Claude-1.3 实证中，模型在合成 UUID 键值提取拿近 100% 满分，同一模型在真实多文档 QA 上却依然呈现显著 U 型下滑。',
        3: '长窗口模型底层依然依赖 Softmax 注意力（或其稀疏/分段近似），并未脱离注意力分配原理。',
      },
      intuitionExplanation:
        '在一整本电话簿里找“张三：138xxxx”只需要模式匹配，但要综合第 12 页的利率变动和第 88 页的现金流变化算出风险，对注意力的要求完全不在一个维度。',
    },
    {
      id: 'q3-top-k-saturation',
      prompt:
        '为了防止漏掉答案，工程师把 RAG 传给大模型的文档数 K 从 15 篇猛增到 50 篇，但线上评测显示最终准确率只微涨了 1%，延迟和 API 账单却暴涨 3 倍。这是因为什么？',
      options: [
        'LLM 阅读器的能力远早于检索器饱和：塞入第 20~50 篇低分文档带来的额外噪声，几乎抵消了多召回那一点边际覆盖率',
        '因为第 20~50 篇文档在模型眼里全部都是乱码',
        '因为检索器一次只能返回 15 篇文档，多出来的全是系统复制的',
        '只要把这 50 篇文档全部倒序排列，准确率就能瞬间涨到 100%',
      ],
      correctIndex: 0,
      optionFeedback: {
        1: '它们是正常可读文本，但相关性排在 20 名开外，信息密度低而干扰度高，导致阅读器无法有效从中获益。',
        2: '即便检索器真实返回了 50 篇不重复文档且召回率持续上升，阅读器的准确率曲线依然在 K=15~20 后趋于平缓。',
        3: '倒序只能把原本第 50 名的低质量文档放到最前面，反而挤占了真正高相关文档的 Primacy 优势位。',
      },
      intuitionExplanation:
        '大模型的注意力不是无限仓库。与其把 Top-50 全部倾倒给模型，不如用 Reranker 精排后只留最精华的 Top-5~8 并置顶。',
    },
    {
      id: 'q4-rerank-placement',
      prompt:
        '假设精排模型（Reranker）已经筛选出 8 段参考资料，其中第 1 段和第 2 段最关键，其余 6 段属于辅助背景。把它们拼接进 Prompt 时怎样排列最科学？',
      options: [
        '把最关键的片段放在最开头（或首尾两端），把辅助背景放在中间并果断裁剪掉低分废话',
        '把最关键的片段放在正中间第 4、5 位，这样左右都有文字“夹着保护”',
        '按随机顺序打乱排列，防止模型产生位置记忆偏差',
        '把同一段关键资料连续复制粘贴 10 遍填满中间区域',
      ],
      correctIndex: 0,
      optionFeedback: {
        1: '第 4、5 位正是 U 型曲线的谷底黑洞，把关键证据埋在正中间会导致最高的漏读概率。',
        2: '随机打乱会让关键证据有大概率落入中段谷底，白白浪费 Reranker 辛辛苦苦算出来的相关性排序。',
        3: '重复粘贴相同片段会制造严重 Token 浪费并触发上下文重复退化，远不如精简并置于首尾位置。',
      },
      intuitionExplanation:
        '利用 Primacy + Recency 的双边缘优势区（“黄金首尾位”），让模型一眼先看到核心证据，再用简洁篇幅控制 Context Rot。',
    },
  ],
};
