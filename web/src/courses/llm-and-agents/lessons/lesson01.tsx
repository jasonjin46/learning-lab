import type { LessonDefinition } from '../../../shell/types';
import { CalloutBox } from '../../../shell/ui/CalloutBox';
import { Sim01BpeTokenizer } from '../components/Sim01BpeTokenizer';

export const lesson01: LessonDefinition = {
  id: 'lesson-01-bpe-tokenization',
  number: 1,
  shortTitle: 'Token 与 BPE 切片盲区',
  title: '第 1 课：为什么大模型数不清 "strawberry" 里的 r？——BPE 分词与 Token 经济学',
  tagline:
    '在模型输入层里，"strawberry" 并不是十个字母，而是三个整数编号——这道前置工序同时决定了拼写盲区与 API 账单。',
  estimatedMinutes: 14,
  coreTakeaway:
    'BPE 贪心合并高频相邻符号为子词 ID，在压缩序列长度的同时遮蔽了单词内部拼写；词表语种分布则会直接放大非英语文本的 Token 消耗。',
  visualMode: 'interactive',
  renderBody: () => (
    <>
      <section className="lesson-section">
        <h2>1. 文本进入模型前的第一道工序：BPE 分词</h2>
        <p>
          英文单词 <code>strawberry</code> 在人眼里是 10 个按序排列的字母，其中包含 3 个 <code>r</code>。但大语言模型并不直接读取原始字符流，文本进入神经网络前必须先经过<strong>分词器（Tokenizer）</strong>切分并查表映射为整数编号。
        </p>
        <p>
          主流模型普遍采用字节对编码 <strong>BPE</strong>——一种反复将语料中最高频的相邻符号合并为新词块的压缩算法。在常见英文词表下，<code>strawberry</code> 会被合并为 <code>[&quot;str&quot;, &quot;aw&quot;, &quot;berry&quot;]</code> 三个子词。
        </p>
        <p>
          模型输入层实际拿到的只是类似 <code>[#19402, #25711, #31804]</code> 的离散索引，每个索引直接映射为一个整体嵌入向量。字符 <code>r</code> 的位置和数量在进入网络前已被折叠进子词表征中，模型无法直接遍历字母序列，只能依赖预训练统计记忆推断拼写。
        </p>

        <CalloutBox kind="intuition" title="为什么不直接按单个字符输入？">
          <p>
            子词合并是用<strong>字符级分辨率</strong>换取<strong>序列压缩率</strong>。若放弃合并、退回逐字符输入，序列长度会拉长 3~4 倍，而 Transformer 自注意力的计算量随长度平方增长，单步成本与显存开销都会急剧恶化。
          </p>
        </CalloutBox>
      </section>

      <section className="lesson-section">
        <h2>2. BPE 三步合并机制与多语种“字节税”</h2>
        <p>
          词表训练阶段，BPE 只循环执行三个确定性步骤：
        </p>
        <ol>
          <li>
            <strong>初始化最小粒度：</strong>将训练语料拆解为基础字符或 <strong>UTF-8 字节</strong>——即计算机存储多语种文本的 8 位编码单位，1 个汉字通常占 3 字节。
          </li>
          <li>
            <strong>统计相邻词频：</strong>扫描语料，找出当前共现次数最高的一对相邻符号（如 <code>e</code> 与 <code>r</code>）。
          </li>
          <li>
            <strong>贪心合并入表：</strong>将该高频符号对合并为新 Token（如 <code>er</code>），循环迭代直至词表规模达到上限（如 37,000 或 50,257）。
          </li>
        </ol>

        <div className="compare-grid">
          <div className="compare-card">
            <strong style={{ color: 'var(--accent-primary)' }}>英文高频词的压缩红利</strong>
            <p style={{ marginTop: '0.45rem', marginBottom: 0 }}>
              在英文主导的 WebText2（50,257 词表）统计中，平均约 <strong>1.4 个 Token 即可表示 1 个英文单词</strong>，每个 Token 覆盖约 4.3 个字符，上下文利用率极高。
            </p>
          </div>
          <div className="compare-card">
            <strong style={{ color: 'var(--accent-warning)' }}>非英语与随机串的字节税</strong>
            <p style={{ marginTop: '0.45rem', marginBottom: 0 }}>
              若训练语料中中文占比偏低，汉字难以获得独立合并规则，只能回退为 2~3 个 UTF-8 字节碎片。相同语义下 Token 总量翻倍，直接推高 API 账单并挤占上下文窗口。
            </p>
          </div>
        </div>
      </section>

      <section className="lesson-section">
        <h2>3. 互动模拟：观察字母边界如何被合并吞并</h2>
        <p>
          当 BPE 逐步执行合并规则时，单词内部的字符边界何时消失？词表语种策略又如何改写中英文的 Token 账单？
        </p>
        <Sim01BpeTokenizer />
      </section>

      <section className="lesson-section">
        <h2>4. 论文实证与评测边界：跨分词器膨胀与 PPL 不可比</h2>
        <CalloutBox kind="case" title="实证案例：2023 年 Liu 等人跨分词器序列膨胀测试">
          <p>
            子词折叠不仅让 2022 年 Google <strong>LaMDA 137B</strong> 将 <code>&quot;Friedman&quot;</code> 末字母误判为 <code>&quot;m&quot;</code>，也直接冲击长上下文的工程成本。
          </p>
          <p>
            2023 年 Liu 等人在长上下文评测中，将完全相同的 300 条随机 UUID 键值对输入不同模型：GPT-3.5 / Claude-1.3 的分词器切出 <strong>14,929.4 tokens</strong>，而采用 LLaMA 分词器的 LongChat-13B 切出了 <strong>21,467.3 tokens</strong>——相同输入凭空膨胀了 <strong>43.8%</strong>。
          </p>
        </CalloutBox>

        <CalloutBox kind="pitfall" title="评测边界：切忌跨分词器直接比较困惑度（PPL）">
          <p>
            <strong>困惑度（Perplexity）</strong>衡量语言模型预测下一个 Token 时的不确定性，其数值高度依赖切分粒度。
          </p>
          <p>
            切分越细，每步候选空间越窄，单步困惑度看似越低，但完成同一句话所需的步数翻倍。直接对比不同词表的 per-token PPL 没有统计意义，必须统一换算为每字节熵（bits-per-byte）或下游任务得分。
          </p>
        </CalloutBox>
      </section>
    </>
  ),
  rigorousBasis: [
    {
      title: 'BPE 迭代合并算法与词表粒度效应',
      kind: '数学定理/算法定义',
      formula: 'Merge*(t) = argmax_{(a,b)} freq(a, b; corpus)，重复合并直至 |V| 达到目标词表大小 V_target',
      summary:
        '从基础字符或 UTF-8 字节集合出发，贪心迭代合并全局最高频的相邻符号对，使得常见词根合并为单一整数 Token ID，罕见词回退为子词或字节序列（OOV 率为零）。Vaswani et al. (2017) 在 WMT14 英德翻译中即采用约 37,000 tokens 的共享 BPE 词表。',
      assumptions: '分词结果确定性取决于训练期语料频率统计与合并表顺序；部署推理期合并优先级静态冻结。',
      boundaries:
        '子词合并直接抹除了单词内部的字符位置信息（造成拼写、反转、数字符类任务退化）；未做或取消规范化（如 Chinchilla 取消 NFKC 归一化）会改变数学/化学符号切分边界。',
      citations: ['[Ext-CS-Standard: Gage 1994 / Sennrich et al. 2016 BPE]', '[Doc01-Vaswani2017, p.7]', '[Doc03-Hoffmann2022, p.9, p.33]'],
    },
    {
      title: 'WebText2 词元密度基准与跨分词器序列膨胀率',
      kind: '实证统计规律',
      formula: '英文 BPE 经验密度 ≈ 1.4 tokens/word ≈ 0.23 tokens/char（即 ≈ 4.3 chars/token）',
      summary:
        'Kaplan et al. (2020) 统计 50,257 词表字节级 BPE 下英文平均约 1.4 tokens/word；Liu et al. (2023) 实测同一批 300 条 KV 数据在 GPT-3.5/Claude-1.3 下占 14,929.4 tokens，而在 LLaMA 系 LongChat-13B 下占 21,467.3 tokens（+43.8%）。',
      assumptions: '统计比例取决于语料语种分布（纯英文新闻/网页 vs 代码/UUID/中文）及词表多语种覆盖率。',
      boundaries: '不同分词器切出的 Token 数与上下文占满速度完全不同，严禁跨越不同词表直接比较 per-token 困惑度（PPL）。',
      citations: ['[Doc02-Kaplan2020, p.5, p.18 Fn.7]', '[Doc07-Liu2023, p.16-17 Table 4]', '[Doc01-Vaswani2017, p.9 Table 3]'],
    },
    {
      title: '字符级信息盲区的实证边界',
      kind: '实证统计规律',
      summary:
        '因为神经网络输入层直接查找 Token ID 对应的整体嵌入向量，未经过字符解码便无法感知词根内部的拼写结构。Wei et al. (2022) 记录 LaMDA 137B 在末字母提取任务中误将 "Friedman" 末尾识别为 "m"。',
      assumptions: '标准单层 Token Embedding 查表输入架构（未引入字节级卷积或显式逐字符提示拆分）。',
      boundaries: '在提示词中要求模型先逐字符空格展开，或使用代码执行器/工具接管字符串计数任务，可彻底绕过该盲区。',
      citations: ['[Doc05-Wei2022, p.32 Table 13]', '[Ext-CS-Standard]'],
    },
  ],
  quizzes: [
    {
      id: 'q1-strawberry-root-cause',
      prompt: '大语言模型经常把 "strawberry" 里的字母 r 数成 2 个而非 3 个，最根本的工程原因是什么？',
      options: [
        '模型在预训练语料里从来没见过 strawberry 这个词',
        'BPE 分词器在进网络前把词合并成了 ["str", "aw", "berry"] 等整数 ID，模型看不到单个字母序列',
        'Softmax 温度设得太高导致随机算错加法',
        'Transformer 的位置编码只能识别前 5 个字母',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: 'strawberry 是常见高频英文词，正因为高频才会被 BPE 合并为整体子词。',
        2: '即使将 Temperature 设为 0（确定性贪心），输入层缺失单字母序列依然容易数错。',
        3: '位置编码作用于 Token 序列而非字母序列，单个词通常仅占 1~3 个 Token，不存在长度截断。',
      },
      intuitionExplanation:
        '输入嵌入层查表读入的是子词整体向量，字符边界在分词阶段就已折叠。除非通过提示词显式逐字母展开，或交由代码执行器计数，否则模型只能凭统计记忆估算。',
    },
    {
      id: 'q2-zh-en-cost-multiplier',
      prompt: '某团队将客服系统从英文迁移到中文后，调用同一款英文主导的大模型时，相同语义的对话账单翻了一倍多。最直接的原因是什么？',
      options: [
        '中文汉字比英文单词更难被注意力机制理解，GPU 算力自动加价',
        '该模型词表缺乏中文整字/词合并规则，把汉字退化拆成了多个 UTF-8 字节 Token，按 Token 计费导致总量暴涨',
        '中文的标点符号不计入上下文窗口',
        '因为中文不需要 BPE，只能走逐词计算',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: 'API 计费依据的是实际的输入与输出 Token 总量，而非语种理解难度。',
        2: '所有标点与空白符都会被切分并计入 Token 数量。',
        3: '现代 LLM 普遍统一使用字节级或 SentencePiece BPE 分词，差异在于各语种在词表中的合并覆盖率。',
      },
      intuitionExplanation:
        '常见英文词通常仅占 1 个 Token，而未收录进词表的汉字回退到 UTF-8 字节层后，1 字就会拆成 3 个 Token，直接放大计费总量与上下文占用。',
    },
    {
      id: 'q3-merge-tradeoff',
      prompt: '如果在设计分词器时放弃 BPE 合并、退化为纯逐字符或逐字节切分，会产生什么主要代价？',
      options: [
        '拼写和数字符任务变准了，但序列长度会暴增数倍，导致 Attention 二次方算力与 KV-Cache 显存急剧膨胀',
        '模型会立刻失去所有多语种生成能力',
        '词表大小会膨胀到几百万个',
        '完全没有任何副作用，各大厂商只是忘了调这个参数',
      ],
      correctIndex: 0,
      optionFeedback: {
        1: '逐字节切分天然覆盖所有 UTF-8 语言（零未登录词），代价在于序列过长、推理过慢。',
        2: '事实相反：逐字节词表极小（基础字节仅 256 个），膨胀的是输入序列长度 L。',
        3: 'Transformer 自注意力计算量随序列长度 L 平方增长，长度增至 4 倍意味着 Prefill 算力增至 16 倍。',
      },
      intuitionExplanation:
        '分词器是序列长度成本与字符级颗粒度之间的工程权衡：合并越充分，上下文越经济，但词内拼写信息越不透明。',
    },
    {
      id: 'q4-ppl-cross-tokenizer',
      prompt: '甲模型用 32K 词表跑出 Perplexity = 8.5，乙模型用 128K 词表跑出 Perplexity = 11.2。以下判断哪项最严谨？',
      options: [
        '甲模型明显压倒性胜出，因为困惑度越低越好',
        '乙模型一定存在严重过拟合',
        '词表和分词粒度不同时，per-token 困惑度不能直接横向对比，必须换算到相同文本单位（如 per-byte / per-word）或用下游任务评估',
        '128K 词表的困惑度本来就应该乘以 4 才公平',
      ],
      correctIndex: 2,
      optionFeedback: {
        0: '这是跨词表评测中最常见的错误：切分粒度不同，单步预测空间完全不同。',
        1: '困惑度受词表规模与切分步数主导，无法据此直接推断过拟合。',
        3: '不存在“乘以 4”的线性换算，必须以统一字节数归一化（如 bits-per-byte）来对比。',
      },
      intuitionExplanation:
        '词表越小、切得越碎，单步预测的候选空间越窄，per-token PPL 数值自然更低，但这并不代表模型对整段文本的建模能力更强。',
    },
  ],
};
