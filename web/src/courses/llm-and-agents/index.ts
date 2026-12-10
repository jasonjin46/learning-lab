import type { CourseDefinition } from '../../shell/types';
import { lesson01 } from './lessons/lesson01';
import { lesson02 } from './lessons/lesson02';
import { lesson03 } from './lessons/lesson03';
import { lesson04 } from './lessons/lesson04';
import { lesson05 } from './lessons/lesson05';
import { lesson06 } from './lessons/lesson06';
import { lesson07 } from './lessons/lesson07';
import { lesson08 } from './lessons/lesson08';
import { lesson09 } from './lessons/lesson09';
import { lesson10 } from './lessons/lesson10';

export const llmAndAgentsCourse: CourseDefinition = {
  slug: 'llm-and-agents',
  title: '大模型与 AI Agent 底层直觉 · 互动实验室',
  subtitle:
    '从 BPE（子词切分）、Self-Attention（自注意力）与 KV-Cache（推理缓存）显存墙，到 RAG（检索增强）、CoT（思维链）、ReAct（思考行动闭环）与 Context Engineering（上下文工程）：零代码直击现代 AI 工程底层规律',
  description:
    '基于 Vaswani (2017) Transformer 原论文、Kaplan (2020) 与 Chinchilla (2022) Scaling Laws、Lewis (2020) RAG、Wei (2022) CoT、Yao (2023) ReAct、Liu (2023) Lost in the Middle 及 Anthropic (2024–2025) Agent 与 Context Engineering 一手工程指南等 9 份完整全文文献（100% 逐块通读），通过 10 个纯 TypeScript 数学与状态机引擎驱动的互动沙盒，零门槛拆解：strawberry 子词拼写盲区、词向量余弦相似度与最大内积（MIPS）、注意力点积缩放防梯度塌缩、Temperature/Top-P 核采样、Chinchilla 1:1 算力配比与 KV-Cache 显存墙、长文本 U 型中间迷失与上下文腐烂（Context Rot）、RAG 切块撕裂修复与混合检索、CoT 思维链涌现门槛与推理期多数表决、ReAct 死循环与 Poka-yoke（防呆）工具设计，以及 Workflow vs Sub-agent 上下文隔离与 Eval（系统评测）防过拟合体系。',
  audience: 'AI 产品经理、工程研发、全栈开发者与想透彻理解大模型原理的零代码学习者',
  accentTag: '大模型与 Agent 201 · 10 课全齐',
  level: '201 核心实战',
  category: '大模型与 AI Agent',
  prerequisites: ['probability-bayesian'],
  recommendedOrder: 8,
  concepts: [
    {
      term: 'BPE 子词分词 (Byte-Pair Encoding)',
      summary:
        '从字符或 UTF-8 字节起步迭代合并最高频相邻对，兼顾词表大小与未登录词覆盖，但会把单词内部字母吞并造成拼写盲区。',
      lessonId: 'lesson-01-bpe-tokenization',
      aliases: ['BPE', 'Tokenization', 'strawberry', '子词切分', 'Token 账单'],
    },
    {
      term: '跨语种 Token 乘数差异',
      summary:
        '以英文语料为主训练的 byte-level BPE 词表，常将非英语文本切分成更多字节 Token，直接放大 API 费用并更快耗尽上下文。',
      lessonId: 'lesson-01-bpe-tokenization',
      aliases: ['UTF-8 byte-BPE', '中文 Token 膨胀', 'Perplexity 词表不可比'],
    },
    {
      term: 'Embedding 与余弦相似度 (Cosine Similarity)',
      summary:
        '将离散 Token 映射为高维向量，通过向量夹角 cos(θ) 度量语义接近度；L2 单位化后最大内积（MIPS）严格等价于最小欧氏距离。',
      lessonId: 'lesson-02-embedding-space',
      aliases: ['Embedding', '词向量', 'MIPS', 'L2 归一化', 'king - man + woman'],
    },
    {
      term: '反义词高余弦陷阱',
      summary:
        '余弦相似度衡量的是“语境共现接近度”而非事实逻辑等价（如 love 与 hate 共现场景高度重合，余弦分数依然很高）。',
      lessonId: 'lesson-02-embedding-space',
      aliases: ['语义盲区', '共现分布', '专有名词检索'],
    },
    {
      term: 'Scaled Dot-Product Attention (1/√d_k)',
      summary:
        '除以 √d_k 将独立同分布点积方差精确拉回 1，防止高维下 Softmax 进入极化饱和区导致反向传播梯度消失。',
      lessonId: 'lesson-03-self-attention',
      aliases: ['Self-Attention', 'QK^T', 'Softmax 饱和', 'Multi-Head Attention'],
    },
    {
      term: '因果掩码 (Causal Masking)',
      summary:
        'Decoder 自注意力在 Softmax 前将未来位置 j > i 的得分置为 −∞，保证自回归生成只依赖历史前缀。',
      lessonId: 'lesson-03-self-attention',
      aliases: ['Causal Mask', '自回归掩码', '未来信息泄漏', 'O(n^2 d)'],
    },
    {
      term: 'Temperature / Top-K / Top-P 核采样',
      summary:
        'Temperature 重塑分布陡峭度，Top-K 固定截断数量，Top-P（Nucleus）按累积概率动态截断低置信度长尾幻觉并保留表达多样性。',
      lessonId: 'lesson-04-decoding-sampling',
      aliases: ['Temperature', 'Top-P', 'Nucleus Sampling', 'Top-K', 'Greedy 贪心'],
    },
    {
      term: '贪心解码与重复死循环风险',
      summary:
        'T = 0 贪心解码虽稳健且复现性强，但在多轮交互工具无有效反馈时会死板重复同一错误动作，需配合温和随机温度或护栏。',
      lessonId: 'lesson-04-decoding-sampling',
      aliases: ['Greedy Decoding', '重复坍缩', 'Label Smoothing'],
    },
    {
      term: 'Chinchilla 1:1 算力最优缩放律',
      summary:
        '训练总算力 C ≈ 6ND 下，参数量 N 与训练 Token 数 D 应等比例 1:1 扩展（约 1 参数配 20 tokens），打破早年只堆大模型的误区。',
      lessonId: 'lesson-05-scaling-kv-cache',
      aliases: ['Chinchilla', 'Scaling Laws', 'Kaplan', '6ND', '过度训练 Over-training'],
    },
    {
      term: 'KV-Cache 显存墙与 GQA / 量化',
      summary:
        '自回归推理需缓存全部历史 Key/Value 张量（2 × 层数 × KV头 × 头维 × 长度 × 字节 × batch），靠 GQA 减头与 FP8/INT4 量化压缩突破 OOM。',
      lessonId: 'lesson-05-scaling-kv-cache',
      aliases: ['KV-Cache', 'GQA', 'OOM', 'Prefill vs Decode'],
    },
    {
      term: '中间迷失 (Lost in the Middle)',
      summary:
        '多文档问答呈现首高、尾次、中间谷底的 U 型位置偏差；把关键证据埋在中间甚至会跌破“零参考文档的闭卷得分”，扩窗口不治本。',
      lessonId: 'lesson-06-lost-in-middle-rescue',
      aliases: ['Primacy Bias', 'Recency Bias', 'U 型曲线', 'Query-Aware 重排'],
    },
    {
      term: 'Context Rot 与大海捞针假象 (NIAH)',
      summary:
        '随长度与噪声膨胀，Attention Budget 被摊薄导致推理精度渐进下降（Context Rot）；合成随机暗号提取（NIAH）满分会掩盖多跳推理退化。',
      lessonId: 'lesson-06-lost-in-middle-rescue',
      aliases: ['Context Rot', 'Attention Budget', 'NIAH', '阅读器饱和'],
    },
    {
      term: 'RAG 切块边界与 Overlap',
      summary:
        '盲目固定字数硬切会把产品型号与关键数值劈进两个切片；需按句子/段落边界对齐并保留滑动 Overlap 重叠保护语义完整性。',
      lessonId: 'lesson-07-rag-split-sentence-repair',
      aliases: ['RAG', 'Chunking', 'Overlap', 'RAG-Sequence', 'RAG-Token'],
    },
    {
      term: 'Hybrid Search (BM25 + 向量) 与 Rerank',
      summary:
        '稠密向量抓同义语义，BM25 死咬精确专有名词；先混合粗召回再用 Reranker 精排置顶并裁剪 Top-K，同时警惕检索坍缩与索引过期。',
      lessonId: 'lesson-07-rag-split-sentence-repair',
      aliases: ['BM25', 'Hybrid Search', 'Reranker', 'Retrieval Collapse'],
    },
    {
      term: 'Chain-of-Thought (CoT) 涌现门槛',
      summary:
        '在答案前以自然语言外化中间推导步骤可大幅减轻 p^k 误差累积，但仅在跨越 ~10B+ 参数门槛后生效，小模型开 CoT 反而掉分。',
      lessonId: 'lesson-08-cot-self-consistency-budget',
      aliases: ['CoT', '思维链', 'Emergence', 'Unfaithful CoT'],
    },
    {
      term: 'Self-Consistency 与 Test-Time Compute',
      summary:
        '在温和随机温度（如 T=0.7）下独立采样 M 条推理路径再做多数表决，用可控推理期算力换取可靠度跃迁；T=0 会让投票坍缩成单路径克隆。',
      lessonId: 'lesson-08-cot-self-consistency-budget',
      aliases: ['Self-Consistency', 'Test-Time Compute', '多数投票', '外挂计算器'],
    },
    {
      term: 'ReAct 状态机与熔断护栏',
      summary:
        '将 Thought（内部推演）与 Action/Observation（环境反馈）交替编织，必须配 maxSteps 上限、Schema 校验与重复动作熔断器防死循环。',
      lessonId: 'lesson-09-react-guardrails-loop',
      aliases: ['ReAct', 'Tool Calling', 'Circuit Breaker', 'Max Steps'],
    },
    {
      term: 'ACI 防呆设计 (Poka-yoke)',
      summary:
        '优化智能体-计算机接口（ACI）：强制绝对路径、消除手算行号 diff 与深层 JSON 转义“格式税”，返回可执行的清晰纠错提示。',
      lessonId: 'lesson-09-react-guardrails-loop',
      aliases: ['ACI', 'Poka-yoke', '格式税', 'SWE-bench'],
    },
    {
      term: 'Workflows vs Sub-agent 上下文隔离',
      summary:
        '步骤可控优先用确定性 Workflows（Chaining/Routing）；仅在海量开放探索时用 Sub-agent 在独立窗口隔离脏日志，只回传 1–2K 摘要。',
      lessonId: 'lesson-10-context-engineering-eval',
      aliases: ['Context Engineering', 'Workflows', 'Sub-agent', 'Compaction', 'Just-in-Time'],
    },
    {
      term: 'Eval 留出集与 pass@k 陷阱',
      summary:
        '警惕开发集 Prompt 过拟合、Exact Match 字面误杀（HotpotQA 约 28%–29%）与 PPL 代理失真；必须用独立留出集与语义裁判校验 pass@1。',
      lessonId: 'lesson-10-context-engineering-eval',
      aliases: ['Eval', 'pass@k', 'Prompt Overfitting', 'Exact Match', 'Held-out'],
    },
  ],
  sourceInfo: {
    totalSources: 9,
    totalChunks: 35,
    coveragePct: 100,
    totalSourceChars: 653608,
    summaryLabel:
      '已 100% 逐块无损通读的 9 份大模型核心原始论文与 Anthropic 官方工程指南（194 页论文与 428 行官方文档 / 35/35 分块）：',
    sourceList: [
      {
        code: '[Doc01-Vaswani2017]',
        title: 'Vaswani et al. (2017) — Attention Is All You Need',
        detail: '15 页 Transformer 开山原论文 PDF · 2 分块',
      },
      {
        code: '[Doc02-Kaplan2020]',
        title: 'Kaplan et al. (2020, OpenAI) — Scaling Laws for Neural Language Models',
        detail: '30 页神经语言模型幂律缩放原论文 PDF · 5 分块',
      },
      {
        code: '[Doc03-Hoffmann2022]',
        title: 'Hoffmann et al. (2022, DeepMind) — Training Compute-Optimal Large Language Models (Chinchilla)',
        detail: '36 页算力最优 1:1 缩放原论文 PDF · 5 分块',
      },
      {
        code: '[Doc04-Lewis2020]',
        title: 'Lewis et al. (2020, Facebook AI) — Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks',
        detail: '19 页 RAG 开山原论文 PDF · 4 分块',
      },
      {
        code: '[Doc05-Wei2022]',
        title: 'Wei et al. (2022, Google Research) — Chain-of-Thought Prompting Elicits Reasoning in Large Language Models',
        detail: '43 页思维链原论文 PDF · 7 分块',
      },
      {
        code: '[Doc06-Yao2023]',
        title: 'Yao et al. (2023) — ReAct: Synergizing Reasoning and Acting in Language Models',
        detail: '33 页 ReAct 原论文 PDF · 6 分块',
      },
      {
        code: '[Doc07-Liu2023]',
        title: 'Liu et al. (2023/2024) — Lost in the Middle: How Language Models Use Long Contexts',
        detail: '18 页长上下文 U 型衰减原论文 PDF · 4 分块',
      },
      {
        code: '[Doc08-AnthropicAgents2024]',
        title: 'Anthropic Engineering (2024) — Building Effective Agents',
        detail: '236 行官方 Agent 架构与 ACI 防呆指南 HTML · 1 分块',
      },
      {
        code: '[Doc09-AnthropicContext2025]',
        title: 'Anthropic Engineering (2025) — Effective Context Engineering for AI Agents',
        detail: '192 行官方上下文工程与长周期管理指南 HTML · 1 分块',
      },
    ],
    missingNote:
      '四部受版权保护或未单独入库的教材与著作（Jay Alammar & Maarten Grootendorst《Hands-On Large Language Models》、Sebastian Raschka《Build a Large Language Model (From Scratch)》、Chip Huyen《AI Engineering》、Jurafsky & Martin《Speech and Language Processing》）均未置入本地，绝不冒充已读；第 1、2、4、5、8、10 课涉及的基础 CS/LLM 标准公式与定义（BPE 算法、余弦相似度、Top-P 核采样、KV-Cache 显存公式、Self-Consistency 二项投票、pass@k）均如实标注为“[Ext-CS-Standard]”，详见 sources/llm-and-agents/MISSING_SOURCES.md。',
  },
  lessons: [
    lesson01,
    lesson02,
    lesson03,
    lesson04,
    lesson05,
    lesson06,
    lesson07,
    lesson08,
    lesson09,
    lesson10,
  ],
};

export default llmAndAgentsCourse;
