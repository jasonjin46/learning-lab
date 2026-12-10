import type { LessonDefinition } from '../../../shell/types';
import { CalloutBox } from '../../../shell/ui/CalloutBox';
import { Sim01BpeTokenizer } from '../components/Sim01BpeTokenizer';

export const lesson01: LessonDefinition = {
  id: 'lesson-01-bpe-tokenization',
  number: 1,
  shortTitle: 'Token 与 BPE 切片盲区',
  title: '第 1 课：大模型为什么“数不清 strawberry 里有几个 r”？——BPE 分词与 Token 经济学',
  tagline:
    '大语言模型既不按“整句话”阅读，也不按“单个字母”阅读，它看见的是由高频字节合并出的整数编号（Token）——这同时决定了它的拼写盲区与多语种账单。',
  estimatedMinutes: 14,
  coreTakeaway:
    'BPE（字节对编码）贪心地把高频相邻字符合并为子词 Token ID，压缩了序列长度，却让模型在嵌入层看不到单词内部拼写；同时词表的语种偏好会直接造成中英文 Token 成本的巨大乘数差异。',
  renderBody: () => (
    <>
      <section className="lesson-section">
        <h2>1. 先拆穿一个直觉误区：模型眼里的文本长什么样？</h2>
        <p>
          人类看英文单词 <code>strawberry</code> 时，眼里是一个由 10 个字母按顺序排好的字符串，随手一数就知道里面有 3 个字母 <code>r</code>。
        </p>
        <p>
          但大语言模型（LLM）在收到这段文字的第一毫秒，就会先经过一道名叫 <strong>分词器（Tokenizer）</strong> 的预处理大门，把文字切碎并查表翻译成一串整型编号。
        </p>
        <p>
          在常见的 <strong>BPE（Byte-Pair Encoding，字节对编码，一种不断把最常挨在一起的字符合并成新词块的压缩算法）</strong> 词表里，<code>strawberry</code> 往往会被直接合并成 <code>[&quot;str&quot;, &quot;aw&quot;, &quot;berry&quot;]</code> 三个整体 ID。
        </p>
        <p>
          进入神经网络第一层时，模型拿到的只是类似 <code>[#19402, #25711, #31804]</code> 三个抽象编号——字母 <code>r</code> 已经被锁死在整块积木里面，模型根本“摸不到”单个字母！
        </p>

        <CalloutBox kind="intuition" title="大白话比喻：整块乐高积木 vs 散装乐高颗粒">
          <p>
            把常见词根（如 <code>ing</code>、<code>tion</code>、<code>berry</code>）焊死成一整块大积木，拼装一座城堡的速度会快好几倍——这就是大模型用 BPE 缩短上下文长度、省算力的原因。
          </p>
          <p>
            代价是：一旦两块积木在出厂时焊死了，你再让机器人去数“里面一共用了几颗红色小颗粒”，它只能凭训练时背过的模糊印象去猜。
          </p>
        </CalloutBox>
      </section>

      <section className="lesson-section">
        <h2>2. BPE 三步工作流，以及为什么中文账单常常更贵？</h2>
        <p>
          BPE 算法极其简单直白，训练词表时只反复做三件事：
        </p>
        <ol>
          <li>
            <strong>从最细颗粒起步：</strong>把所有文本拆成基础字符或 <strong>UTF-8 字节（UTF-8 Byte，计算机存储多语种文字的最小 8 位编码单位，1 个汉字通常占 3 个字节）</strong>。
          </li>
          <li>
            <strong>统计高频搭档：</strong>扫一遍训练语料，找出当前出现次数最多的一对相邻符号（比如 <code>e</code> 和 <code>r</code>）。
          </li>
          <li>
            <strong>贪心合并升级：</strong>把这对最高频搭档合并成新符号 <code>er</code> 写进词表，重复这一步直到词表数量达到上限（例如 37,000 或 50,257 个）。
          </li>
        </ol>

        <div className="compare-grid">
          <div className="compare-card">
            <strong style={{ color: 'var(--accent-primary)' }}>英文高频词的“压缩红利”</strong>
            <p style={{ marginTop: '0.45rem', marginBottom: 0 }}>
              在英文语料为主的 WebText2（50,257 词表）统计中，平均只需约 <strong>1.4 个 Token 就能代表 1 个英文单词</strong>，每个 Token 约占 4.3 个字符，序列被大幅压缩。
            </p>
          </div>
          <div className="compare-card">
            <strong style={{ color: 'var(--accent-warning)' }}>非英语与特殊符号的“字节税”</strong>
            <p style={{ marginTop: '0.45rem', marginBottom: 0 }}>
              如果词表在训练时少见中文，单个汉字就无法合并成整字 Token，只能退化拆成 2~3 个 UTF-8 字节碎片，API 按 Token 计费时相当于平白多付几倍开销。
            </p>
          </div>
        </div>
      </section>

      <section className="lesson-section">
        <h2>3. 动手实验室：亲手观察“r”是如何被合并吞并的</h2>
        <p>
          下方实验室运行着确定性的 BPE 合并表引擎。你可以先点「从第 0 步播放合并」或拖动「BPE 合并步数 (Merge Rules)」，也能点击右侧切换英文/多语词表策略。
        </p>
        <Sim01BpeTokenizer />
      </section>

      <section className="lesson-section">
        <h2>4. 真实翻车现场：2024 “Strawberry” 刷屏事件与跨词表踩坑</h2>
        <CalloutBox kind="case" title="真实案例：从 LaMDA 137B (2022) 到 2024“Strawberry”全网翻车">
          <p>
            2024 年 8 月，多位用户在测试主流旗舰聊天大模型时发现，它们面对 <code>&quot;How many r&apos;s in strawberry?&quot;</code> 竟然言之凿凿地回答“只有 2 个 r”，引发全网热议——直到后来的推理模型用思维链逐字母拆解才解决。
          </p>
          <p>
            这并非新 BUG：早在 2022 年 Google 的思维链研究中，1370 亿参数的 <strong>LaMDA 137B</strong> 就曾在“取名字末字母拼接”测试里，把 <code>&quot;Friedman&quot;</code> 的最后一个字母错认成 <code>&quot;m&quot;</code>。
          </p>
          <p>
            在另一项长上下文对比中，同一批 300 条随机编号键值对（UUID，如 <code>a3f9-4b2c...</code>）：
          </p>
          <p>
            GPT-3.5 / Claude-1.3 的分词器切成 <strong>14,929.4 tokens</strong>，而 LongChat-13B（LLaMA 分词器）却切出了 <strong>21,467.3 tokens</strong>——足足膨胀了 <strong>43.8%</strong>！
          </p>
        </CalloutBox>

        <CalloutBox kind="pitfall" title="常见工程误区：拿不同分词器的“困惑度 (PPL)”直接比高下">
          <p>
            <strong>困惑度（Perplexity，衡量语言模型预测下一个词有多犹豫的指标）</strong> 强烈依赖你按什么粒度切分文本。
          </p>
          <p>
            切得越细（比如按单个字母切），每一步的候选字集就越小、单步预测越不犹豫，但总步数直接翻倍。
          </p>
          <p>
            因此，把 A 分词器按子词算的困惑度（per-subword PPL）和 B 分词器按整词算的困惑度（per-word PPL）直接比大小，是完全无效的伪对比。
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
        0: 'strawberry 是极为常见的英文高频词，恰恰因为太高频才被 BPE 合并成了整体词根！',
        2: '即便把 Temperature 降到 0（完全确定性贪心），只要模型在输入层没拿到逐字母切片，依然极易数错。',
        3: '位置编码作用在 Token 序列上而非字母序列上，单个单词通常只占 1~3 个 Token，远谈不上长度限制。',
      },
      intuitionExplanation:
        '大模型不是“眼神不好”，而是它的眼睛只能看见 BPE 焊死后的整块词根积木。如果不通过提示词让它先逐字拆开拼写，它只能凭记忆猜积木里藏了几个 r。',
    },
    {
      id: 'q2-zh-en-cost-multiplier',
      prompt: '某团队将客服系统从英文迁移到中文后，发现调用同一款早期英文主导大模型时，相同语义的对话账单翻了近一倍多，最直接的原因是？',
      options: [
        '中文汉字比英文单词更难被注意力机制理解，GPU 算力自动加价',
        '该模型词表缺乏中文整字/词合并规则，把汉字退化拆成了多个 UTF-8 字节 Token，按 Token 计费导致总量暴涨',
        '中文的标点符号不计入上下文窗口',
        '因为中文不需要 BPE，只能走逐词计算',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: 'API 计费看的是实打实的输入/输出 Token 数量，而不是“理解难度”。',
        2: '恰恰相反，所有标点和空格都会被切分并计入 Token 数量。',
        3: '几乎所有现代 LLM 都统一使用 BPE（或 SentencePiece BPE）分词，只是词表里对不同语种的合并覆盖率差异巨大。',
      },
      intuitionExplanation:
        '1 个常用英文单词可能只要 1 个 Token，而没被充分收入词表的 1 个汉字如果回退到 UTF-8 字节层，就会立刻变成 3 个字节 Token——同样的意思，账单直接乘以好几倍！',
    },
    {
      id: 'q3-merge-tradeoff',
      prompt: '如果在设计分词器时干脆不做任何 BPE 合并（退化为纯逐字符或逐字节切分），会发生什么副作用？',
      options: [
        '拼写和数字符任务变准了，但序列长度会暴增数倍，导致 Attention 二次方算力与 KV-Cache 显存急剧膨胀',
        '模型会立刻失去所有多语种生成能力',
        '词表大小会膨胀到几百万个',
        '完全没有任何副作用，各大厂商只是忘了调这个参数',
      ],
      correctIndex: 0,
      optionFeedback: {
        1: '逐字节其实天然支持世界上所有 UTF-8 语言（OOV 为零），只是太长太慢。',
        2: '恰恰相反，逐字节词表极小（只有约 256 个基础字节），变大的是输入序列长度 L！',
        3: 'Transformer 自注意力计算成本随序列长度 L 平方增长，序列变长 4 倍意味着 Prefill 注意力算力暴增 16 倍。',
      },
      intuitionExplanation:
        '分词器本质上是“序列长度成本”和“字符级颗粒度”之间的经典工程权衡：合并越深，窗口越省钱，但词内部拼写细节就越模糊。',
    },
    {
      id: 'q4-ppl-cross-tokenizer',
      prompt: '两位工程师在争论谁的模型更好：甲模型用 32K 词表跑出 Perplexity = 8.5，乙模型用 128K 词表跑出 Perplexity = 11.2。以下判断最专业的是？',
      options: [
        '甲模型明显压倒性胜出，因为困惑度越低越好',
        '乙模型一定存在严重过拟合',
        '词表和分词粒度不同时，per-token 困惑度绝对不能直接横向对比，必须换算到相同文本单位（如 per-byte / per-word）或用下游任务评估',
        '128K 词表的困惑度本来就应该乘以 4 才公平',
      ],
      correctIndex: 2,
      optionFeedback: {
        0: '这是论文和工程评审里最经典的数据对比陷阱！切分颗粒度不同，单步预测难度完全不同。',
        1: '困惑度数值受词表大小和单步切分粒度主导，与是否过拟合没有这种直接对应关系。',
        3: '没有“乘以 4”这种粗暴换算，必须按同一基准字节数或每字节预测熵（bits-per-byte）来归一化比较。',
      },
      intuitionExplanation:
        '就好比“猜下一个字母”比“猜下一个完整成语”容易得多——分词越碎、每步越容易猜对，单步 PPL 自然看着更低，但不代表模型真的更聪明。',
    },
  ],
};
