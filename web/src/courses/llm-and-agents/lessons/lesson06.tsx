import type { LessonDefinition } from '../../../shell/types';
import { CalloutBox } from '../../../shell/ui/CalloutBox';
import { Fig06LostInMiddle } from '../components/Fig06LostInMiddle';

export const lesson06: LessonDefinition = {
  id: 'lesson-06-lost-in-middle-rescue',
  number: 6,
  shortTitle: '长上下文与中间迷失',
  title: '第 6 课：长上下文的性能真相——U 型位置偏差与 Context Rot',
  tagline:
    '上下文窗口标称 128K 甚至 1M，不代表模型能均匀利用每一页。剖析 U 型注意力衰减、Context Rot 与“大海捞针”满分假象。',
  estimatedMinutes: 14,
  coreTakeaway:
    '长上下文中的证据利用率呈显著 U 型偏差（首尾高、中段骤降），无关文档会稀释注意力预算引发 Context Rot；工程正解是精排截断与高信号置顶，而非填满窗口。',
  visualMode: 'diagram',
  renderBody: () => (
    <>
      <section className="lesson-section">
        <h2>1. 开卷未必优于闭卷：位置偏差的 U 型结构</h2>
        <p>
          面对 <code>128K</code> 甚至 <code>1M</code> 上下文窗口，直觉做法往往是将全部检索文档一股脑塞入提示词。但多文档问答实证揭示了相反现象：塞入 20 到 30 篇相关度参差不齐的文档后，模型准确率常会<strong>低于一篇资料都不给的闭卷基线</strong>。
        </p>

        <div className="compare-grid">
          <div className="compare-card">
            <h4 style={{ marginBottom: '0.4rem', color: 'var(--accent-positive)' }}>
              首因效应（Primacy Bias）
            </h4>
            <p style={{ fontSize: '0.88rem', marginBottom: 0 }}>
              排在上下文<strong>最开头</strong>的系统指令与前 1~2 篇文档占据最高注意力权重，召回与遵循表现最佳。
            </p>
          </div>
          <div className="compare-card">
            <h4 style={{ marginBottom: '0.4rem', color: 'var(--accent-danger)' }}>
              中间迷失（Lost in the Middle）
            </h4>
            <p style={{ fontSize: '0.88rem', marginBottom: 0 }}>
              关键证据一旦落入长上下文的<strong>中段（约 40%–70% 深度）</strong>，提取与推理准确率会呈深 U 型骤降。
            </p>
          </div>
          <div className="compare-card">
            <h4 style={{ marginBottom: '0.4rem', color: 'var(--accent-primary)' }}>
              近因效应（Recency Bias）
            </h4>
            <p style={{ fontSize: '0.88rem', marginBottom: 0 }}>
              紧邻用户提问的<strong>最末尾</strong>片段距离预测位置最近，受因果注意力偏爱，利用率仅次于开头。
            </p>
          </div>
        </div>
      </section>

      <section className="lesson-section">
        <h2>2. 实证曲线图解：U 型位置偏差与 Context Rot 衰减机制</h2>
        <p>
          以下两张图对照 Liu 等人（2023）20 篇文档问答的 U 型位置曲线与合成 NIAH 假象，并解析窗口扩张下注意力预算稀释的退化路径。
        </p>
        <Fig06LostInMiddle />
      </section>

      <section className="lesson-section">
        <h2>3. 为什么扩窗口治不好中间迷失？注意力预算与实证边界</h2>
        <p>
          稠密自注意力须在 <code>n²</code> 对词元关系间分配权重。随着无关背景不断堆积，有限的<strong>注意力预算（Attention Budget）</strong>被持续摊薄；叠加长窗口普遍依赖位置编码外推的精度衰减，模型推理能力呈现渐进式退化——即 <strong>Context Rot（上下文腐烂）</strong>。
        </p>

        <CalloutBox kind="case" title="实证案例：2023 年 Liu 等人多文档 QA 与 NIAH 对照实验">
          <p>
            <strong>U 型谷底跌破闭卷：</strong>在 20 篇文档（约 4K tokens）的 Natural Questions 测试中，GPT-3.5-Turbo 将答案置于第 1 位时准确率为 <strong>75.8%</strong>，移至第 10 位暴跌至 <strong>53.8%</strong>——低于零文档闭卷的 <strong>56.1%</strong>；增至 30 篇文档时中段谷底进一步跌至 <strong>50.5%</strong>。
          </p>
          <p>
            <strong>扩窗口无效与 NIAH 假象：</strong>换用 16K 版 GPT-3.5 或 100K 版 Claude-1.3，相同文档位置下的 U 型曲线几乎完全重叠。更值得注意的是，Claude-1.3 在合成随机 UUID 键值对（大海捞针 NIAH）中近乎 <strong>100%</strong> 满分，但在真实多文档语义问答中仍掉进深 U 型谷底。
          </p>
        </CalloutBox>

        <CalloutBox kind="boundary" title="工程落地边界：阅读器早于检索器饱和">
          <ul>
            <li>
              <strong>边际收益骤降：</strong>将传入模型的文档数从 20 篇增至 50 篇，检索覆盖率仍在上涨，但 GPT-3.5 与 Claude-1.3 的最终回答准确率仅微涨约 <code>1%~1.5%</code>，延迟与费用却翻倍。
            </li>
            <li>
              <strong>合成基准不可替代真实评测：</strong>机械定位孤立暗号（NIAH）无法检验跨段落语义整合与抗干扰能力。
            </li>
            <li>
              <strong>精排与置顶：</strong>使用 <strong>Reranker（二次精排小模型）</strong>对粗召回片段重打分，将高信噪比证据推至首位或末尾，果断裁剪低分干扰文档。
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
        '大量低相关文档会直接拉低上下文信噪比，将注意力权重从关键证据处分流，反而劣于直接调用参数记忆。',
    },
    {
      id: 'q2-niah-illusion',
      prompt:
        '某团队声称新接的长上下文模型在“100K 大海捞针（NIAH）”中拿到 100% 满分，因此多文档财务分析也必然可靠。该推断的盲区在于？',
      options: [
        '大海捞针只测了随机暗号的机械字面定位（类似 KV 键值提取），无法衡量跨段落语义推理与干扰信息抑制能力，实战仍可能掉进 U 型坑',
        '大海捞针测试只有在英文文本下才有效，中文无法运行',
        '100% 满分说明模型已经彻底消除了幻觉，完全不需要做任何测试了',
        '因为大模型在 100K 长度下已经不再使用 Softmax 计算注意力权重',
      ],
      correctIndex: 0,
      optionFeedback: {
        1: '语种并非症结，关键在于机械定位与跨段落语义整合对注意力的消耗复杂度完全不同。',
        2: 'Claude-1.3 在合成 UUID 键值提取近乎满分，但在真实多文档 QA 中仍呈现显著 U 型下滑。',
        3: '长窗口模型底层依然依赖 Softmax 注意力或其近似变体。',
      },
      intuitionExplanation:
        '提取孤立键值仅依赖局部模式匹配，而跨多份财报综合推理要求在海量干扰项中维持全局信噪比，两者不可互相替代。',
    },
    {
      id: 'q3-top-k-saturation',
      prompt:
        '工程师把 RAG 传给大模型的文档数 K 从 15 篇增至 50 篇，最终准确率仅微涨 1%，延迟与费用却增至 3 倍。根本原因是？',
      options: [
        'LLM 阅读器的能力远早于检索器饱和：塞入第 20~50 篇低分文档带来的额外噪声，几乎抵消了多召回那一点边际覆盖率',
        '因为第 20~50 篇文档在模型眼里全部都是乱码',
        '因为检索器一次只能返回 15 篇文档，多出来的全是系统复制的',
        '只要把这 50 篇文档全部倒序排列，准确率就能瞬间涨到 100%',
      ],
      correctIndex: 0,
      optionFeedback: {
        1: '文档本身可读，但排在 20 名开外的相关性过低，干扰成本抵消了新增覆盖率。',
        2: '即使检索器返回 50 篇互异文档且召回率上升，阅读器准确率曲线仍在 K=15~20 后趋平。',
        3: '倒序会把低相关文档推入开头优势位，挤占核心证据的注意力。',
      },
      intuitionExplanation:
        '大模型的注意力预算有限，盲目扩大 Top-K 只会引入边际噪声；正确做法是用 Reranker 精排后截取最精炼的 Top-5~8 并置顶。',
    },
    {
      id: 'q4-rerank-placement',
      prompt:
        '精排模型（Reranker）筛选出 8 段参考资料，其中第 1、2 段最关键，其余 6 段为辅助背景。拼接 Prompt 时如何排序最合理？',
      options: [
        '把最关键的片段放在最开头（或首尾两端），把辅助背景放在中间并果断裁剪掉低分废话',
        '把最关键的片段放在正中间第 4、5 位，这样左右都有文字“夹着保护”',
        '按随机顺序打乱排列，防止模型产生位置记忆偏差',
        '把同一段关键资料连续复制粘贴 10 遍填满中间区域',
      ],
      correctIndex: 0,
      optionFeedback: {
        1: '中段位置恰恰对应 U 型曲线谷底，漏读风险最高。',
        2: '随机打乱会让关键证据落入中段谷底，浪费精排模型的排序结果。',
        3: '重复粘贴浪费 Token 且易诱发生成重复退化，不如精简并置于首尾。',
      },
      intuitionExplanation:
        '将最高信噪比证据放入首因（Primacy）与近因（Recency）优势区，同时裁剪冗余背景，可最大程度抑制 Context Rot。',
    },
  ],
};
