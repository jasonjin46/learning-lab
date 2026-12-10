# `llm-and-agents` 综合知识底稿（MASTER KNOWLEDGE BASE）

> **来源诚实声明**：本知识库建立在 `sources/llm-and-agents/public_sources/` 中 **9 份完整原文文献（共 35 个 chunk，100% 通读校验通过）** 的精读笔记之上。对于第 1、2、4、5、8 课涉及的基础计算机科学/LLM 标准定义（BPE 字节对合并、余弦相似度与线性类比、Temperature/Top-P 核采样、KV-Cache 显存公式、Self-Consistency 二项投票），凡未在本次 9 份全文中给出完整推导的，均明确标注为 **`[Ext-CS-Standard]`（标准 CS/LLM 定义，详见 `MISSING_SOURCES.md`）**，绝不冒充出自某篇未入库文献。

---

## 文献编码对照表（DocCode）

| DocCode | 完整来源文件 | 核心主题 |
|---|---|---|
| `Doc01-Vaswani2017` | `01_vaswani_2017_attention_is_all_you_need.pdf` (15p) | Transformer 架构、Scaled Dot-Product / Multi-Head Attention、PE、$O(n^2 d)$ 复杂度 |
| `Doc02-Kaplan2020` | `02_kaplan_2020_scaling_laws.pdf` (30p) | 神经语言模型幂律缩放、非嵌入参数 $6ND$ 会计、临界批大小 $B_{\text{crit}}$ |
| `Doc03-Hoffmann2022` | `03_hoffmann_2022_chinchilla_scaling.pdf` (36p) | Chinchilla 算力最优 1:1 缩放、学习率周期对齐、MMLU/闭卷对比、精确 FLOPs |
| `Doc04-Lewis2020` | `04_lewis_2020_rag.pdf` (19p) | RAG-Sequence / RAG-Token、DPR MIPS 稠密检索、BM25 对比、索引热更新、检索坍缩 |
| `Doc05-Wei2022` | `05_wei_2022_chain_of_thought.pdf` (43p) | 思维链涌现尺度、三组对照消融、GSM8K/符号外推、外部计算器与错误分类 |
| `Doc06-Yao2023` | `06_yao_2022_react.pdf` (33p) | ReAct 扩展行动空间、Thought-Action-Observation 闭环、ALFWorld/WebShop、死循环与 EM 失真 |
| `Doc07-Liu2023` | `07_liu_2023_lost_in_the_middle.pdf` (18p) | Lost in the Middle U 型位置曲线、KV 检索 vs 多文档推理、Top-K 饱和与重排序 |
| `Doc08-AnthropicAgents2024` | `08_anthropic_building_effective_agents.html` (236L) | Workflows vs Agents 五大工作流模式、ACI 防呆工程、Diff/JSON 格式税 |
| `Doc09-AnthropicContext2025` | `09_anthropic_effective_context_engineering.html` (192L) | 上下文工程、Context Rot、注意力预算、JiT 检索、Compaction/笔记/子智能体 |

---

## Lesson 01：文本切片与 Tokenization（BPE、子词盲区与成本乘数）

1. **BPE（Byte Pair Encoding）迭代合并算法** — `数学定理/算法定义` `[Ext-CS-Standard; Doc01-Vaswani2017, p.7]`
   - **算法定义**：从基础字符或 UTF-8 字节序列起步，统计语料中相邻符号对 `(a, b)` 的出现频次，贪心地将最高频相邻对合并为新子词 Token，重复直至达到预设词表大小 $V$。Vaswani 等人在 WMT14 英德任务中使用了约 37,000 tokens 的共享 BPE 词表 `[Doc01-Vaswani2017, p.7]`。
   - **成立前提与边界**：确定性分词结果完全取决于训练语料分布与合并表优先级；未做正则规范化（如 Chinchilla 取消 NFKC 归一化 `[Doc03-Hoffmann2022, p.9, p.33]`）会直接影响数学与化学符号的切分粒度。
2. **中英文 Token 乘数差异与跨分词器成本效应** — `实证统计规律` `[Doc02-Kaplan2020, p.18 脚注7; Doc07-Liu2023, p.16-17 Table 4; Ext-CS-Standard]`
   - WebText2 英文 BPE（50,257 词表）实证统计约为 **1.4 tokens/word**、**4.3 characters/token** `[Doc02-Kaplan2020, p.18]`。
   - 同一批 300 条 UUID 键值对文本，GPT-3.5 / Claude-1.3 分词器仅占 **14,929.4 tokens**，而 LongChat-13B (LLaMA) 分词器切成 **21,467.3 tokens**（膨胀 **43.8%**）`[Doc07-Liu2023, p.17 Table 4]`。中文在以英文为主的早期 UTF-8 byte-level BPE 中常被拆成更多字节/子词 Token，直接放大 API 费用并加速消耗上下文窗口。
   - **不可跨词表直接对比 PPL** `[Doc01-Vaswani2017, p.9 Table 3]`：per-wordpiece 困惑度强烈依赖于分词粒度，不可与 per-word 困惑度直接比较 `[Doc02-Kaplan2020, p.5]`。
3. **子词切分导致的字符级盲区（如 `"strawberry"` 数 `'r'` 问题）** — `实证统计规律` `[Doc05-Wei2022, p.32 Table 13; Ext-CS-Standard]`
   - 因为 BPE 把常见词/词根合并成单一整型 Token ID，Transformer 模型在嵌入层直接读取子词整体向量，看不到内部拼写字符序列。实证见 Wei 等人表 13：LaMDA 137B 在执行末字母拼接任务时，竟将 `"Friedman"` 的最后一个字母误判为 `"m"` `[Doc05-Wei2022, p.32]`。

---

## Lesson 02：词向量与语义空间（Embedding、余弦相似度与 MIPS）

1. **向量空间几何、余弦相似度与 L2 距离** — `数学定理/算法定义` `[Ext-CS-Standard; Doc04-Lewis2020, p.3]`
   - 余弦相似度度量向量方向夹角，剥离向量模长影响：$\cos(\theta) = \frac{u \cdot v}{\|u\|\,\|v\|} \in [-1, 1]$。当向量经过 L2 单位化（$\|u\|=\|v\|=1$）后，最大化内积 $u \cdot v$（MIPS）等价于最小化欧氏距离平方 $\|u-v\|^2 = 2 - 2\cos(\theta)$。
   - 在检索系统（DPR / RAG）中，查询与文档经由独立 BERT 编码器映射为 768 维向量，概率分布建模为 $p_\eta(z|x) \propto \exp(d(z)^\top q(x))$，利用 FAISS + HNSW 在毫秒级完成亚线性近似最大内积搜索（MIPS）`[Doc04-Lewis2020, p.3-4, p.19]`。
2. **输入/输出嵌入共享与 $\sqrt{d_{\text{model}}}$ 缩放** — `数学定理/算法定义` `[Doc01-Vaswani2017, p.5]`
   - Transformer 将输入 Token 映射到 $d_{\text{model}}$ 维连续向量空间，并在输入嵌入、输出嵌入和 pre-softmax 线性层之间共享权重矩阵，嵌入层输出乘以 $\sqrt{d_{\text{model}}}$ 以平衡后续加上位置编码时的量级 `[Doc01-Vaswani2017, p.5]`。
3. **线性语义偏移与边界失效（一词多义与反义词陷阱）** — `实证统计规律` `[Ext-CS-Standard; Doc04-Lewis2020, p.7-8 Table 6]`
   - 静态词向量具备近似线性类比结构（如 `king - man + woman ≈ queen`），但**高余弦相似度不等于逻辑一致或事实相同**——反义词常共现于相同语境而拥有高余弦分数；且在 FEVER 等高度依赖精确专有名词字面匹配的任务上，稠密向量检索反而不如词法匹配 BM25（`74.5 vs 75.1`）`[Doc04-Lewis2020, p.7-8 Table 6]`。

---

## Lesson 03：Self-Attention 核心机制（$QK^T/\sqrt{d_k}$、Softmax 与多头并行）

1. **Scaled Dot-Product Attention 与 $\sqrt{d_k}$ 防饱和定理** — `数学定理/算法定义` `[Doc01-Vaswani2017, p.4 Eq.(1) & Fn.4]`
   - 公式：$\text{Attention}(Q,K,V) = \text{softmax}\!\left(\frac{Q K^T}{\sqrt{d_k}}\right) V$。
   - **数学依据与假设**：若 $q, k \in \mathbb{R}^{d_k}$ 各分量独立同分布且均值 $0$、方差 $1$，则点积 $q \cdot k = \sum_{i=1}^{d_k} q_i k_i$ 均值为 $0$、方差为 $d_k$。当 $d_k$ 较大（如 64 或 128）时，未缩放点积绝对值膨胀，将 Softmax 推向极化区间导致梯度趋近于 $0$；除以 $\sqrt{d_k}$ 将方差精确拉回 $1$ `[Doc01-Vaswani2017, p.4]`。
2. **因果掩码（Causal Masking）与自回归属性** — `数学定理/算法定义` `[Doc01-Vaswani2017, p.3, p.5]`
   - Decoder 自注意力在 Softmax 前将未来位置 $j > i$ 的得分置为 $-\infty$，保证位置 $i$ 的表示严格仅依赖 $\le i$ 的已生成位置。
3. **Multi-Head Attention（多头注意力）与单头/多头消融** — `数学定理/算法定义` & `实证统计规律` `[Doc01-Vaswani2017, p.4-5, p.9 Table 3]`
   - 将 $Q,K,V$ 投影到 $h$ 个并行低维子空间（Base：$h=8, d_k=d_v=64$），克服单头平均导致的分辨率模糊。消融显示：保持总算力不变时，单头（$h=1$）比 8/16 头低 **0.9 BLEU**（24.9 vs 25.8），但头数过多导致单头维度太窄（$h=32, d_k=16$）同样跌至 **25.4 BLEU** `[Doc01-Vaswani2017, p.9 Table 3]`。
4. **复杂度与长程路径对比** — `数学定理/算法定义` `[Doc01-Vaswani2017, p.6 Table 1]`
   - Self-Attention 将任意两位置最大路径长度与串行操作数降至 **$O(1)$**（RNN 为 $O(n)$），但每层计算复杂度为 **$O(n^2 \cdot d)$**——当序列长度 $n$ 超过隐藏维 $d$ 时，平方复杂度成为核心算力与内存瓶颈 `[Doc01-Vaswani2017, p.6-7]`。

---

## Lesson 04：自回归解码与采样控制（Temperature、Top-K、Top-P）

1. **自回归概率链与解码温度/截断采样数学** — `数学定理/算法定义` `[Doc01-Vaswani2017, p.3; Ext-CS-Standard]`
   - 自回归模型按 $P(y_{1:T}|x) = \prod_{t=1}^T P(y_t \mid x, y_{<t})$ 逐 token 生成。
   - **Temperature 缩放 Softmax**：$p_i = \frac{\exp(z_i / T)}{\sum_j \exp(z_j / T)}$。$T \to 0$ 退化为贪心（argmax），$T=1$ 保留原分布，$T > 1$ 拉平分布增加随机性 `[Ext-CS-Standard]`。
   - **Top-K 与 Top-P（Nucleus Sampling）**：Top-K 保留概率最高的 $K$ 个词元；Top-P 动态截断最小词元子集 $S$ 使其累积概率 $\sum_{i \in S} p_i \ge P$，随后重新归一化 `[Ext-CS-Standard]`。
2. **确定性贪心 vs 随机采样在推理与 Agent 中的两面性** — `实证统计规律` `[Doc04-Lewis2020, p.17; Doc05-Wei2022, p.4; Doc06-Yao2023, p.5-6; Doc07-Liu2023, p.4]`
   - 事实型 QA（RAG / Lost in the Middle / CoT 基线）通常采用 **Greedy Decoding**（`T=0`）以抑制幻觉并稳定复现，Lewis 等人验证 Beam Search 甚至无助于短答案开放域 QA `[Doc04-Lewis2020, p.17]`；
   - 然而，在 ReAct 闭环交互中，**贪心解码在工具无结果时会反复吐出完全一模一样的错误动作陷入死循环** `[Doc06-Yao2023, p.6 & Fn.4]`；而在 CoT-SC 中采用 **$T=0.7$ 采样 21 条路径**再做多数投票，将 HotpotQA 准确率从 CoT 贪心的 29.4 提升至 **33.4** `[Doc06-Yao2023, p.5 Table 1]`。
   - 另外，Label Smoothing（$\epsilon_{ls}=0.1$）虽会故意让模型输出概率分布更平（提高/恶化 PPL 从 4.67 到 4.92），却能防止过度自信并把翻译质量从 25.3 提到 25.8 BLEU `[Doc01-Vaswani2017, p.8-9]`。

---

## Lesson 05：Scaling Laws 与 KV-Cache 推理显存墙

1. **Kaplan (2020) vs Chinchilla (2022) 缩放定律之争** — `实证统计规律` `[Doc02-Kaplan2020, p.4-5, p.20-21; Doc03-Hoffmann2022, p.1-8, p.25]`
   - **FLOPs 会计基石**：Transformer 非嵌入参数 $N \approx 12 n_{\text{layer}} d_{\text{model}}^2$（当 $d_{\text{attn}} = d_{ff}/4 = d_{\text{model}}$），单 token 训练算力在 $d_{\text{model}} \gg n_{\text{ctx}}/12$ 时近似为 **$C \approx 6 N D$**（前向 $2N$ + 反向 $4N$）`[Doc02-Kaplan2020, p.6-7; Doc03-Hoffmann2022, p.27-28 Table A4 校验误差在 1%~10%]`。
   - **Kaplan (2020)**：得出 $L(N,D) = [(N_c/N)^{\alpha_N/\alpha_D} + D_c/D]^{\alpha_D}$，预测算力最优应把大部分算力投入扩大模型参数（$N \propto C^{0.73}, D \propto C^{0.27}$），并在距收敛损失高 $\alpha_N/\alpha_S \approx 10\%$ 时早停 `[Doc02-Kaplan2020, p.5, p.21]`。
   - **Hoffmann / Chinchilla (2022)** 发现 Kaplan 因固定长余弦周期截断取中间点、高估了小数据损失，经 400+ 次实验（对齐余弦长度与 $D$）修正为风险分解公式：
     $$\hat{L}(N, D) = 1.69 + \frac{406.4}{N^{0.34}} + \frac{410.7}{D^{0.28}}$$
     得出**训练算力最优应让 $N$ 与 $D$ 1:1 等比例扩展**（$N_{\text{opt}} \propto C^{0.50}, D_{\text{opt}} \propto C^{0.50}$，约 **1 参数配 20 tokens**）`[Doc03-Hoffmann2022, p.7-8, p.25]`。
   - **头对头验证**：相同算力预算下，**Chinchilla 70B（1.4T tokens）全面击败 4 倍参数量的 Gopher 280B（300B tokens）**（MMLU `67.6%` vs `60.0%`，BIG-bench `65.1%` vs `54.4%`），且推理显存降为 1/4 `[Doc03-Hoffmann2022, p.8-13]`。
   - **工程延伸边界**：Chinchilla 仅最优化“预训练总 FLOPs”；在海量并发推理场景中，现代模型常刻意“过度训练（Over-training）”更小参数模型以换取极低单次推理成本 `[Doc03-Hoffmann2022, p.2, p.9]`。
2. **KV-Cache 显存计算、GQA 与量化** — `数学定理/算法定义` & `工程调参经验法则` `[Ext-CS-Standard; Doc01-Vaswani2017, p.3-5; Doc03-Hoffmann2022, p.27-28]`
   - 自回归逐 token 生成时，历史所有已生成 token 的 $K, V$ 投影张量需缓存在 GPU 显存中以避免每步重算（Prefill $O(L^2)$ 计算后，Decode 每步复用缓存）。
   - **精确 KV-Cache 字节公式** `[Ext-CS-Standard]`：
     $$\text{KV Bytes} = 2 \times n_{\text{layers}} \times n_{\text{kv\_heads}} \times d_{\text{head}} \times L \times B_{\text{bytes}} \times \text{batch}$$
   - 通过 **Grouped-Query Attention (GQA)** 减少 $n_{\text{kv\_heads}}$ 或采用 FP8/INT8 KV 量化（类似 RAG 索引 8-bit 存储压缩思路 `[Doc04-Lewis2020, p.19]`），可成倍削减长上下文显存占用。

---

## Lesson 06：长上下文幻觉与“Lost in the Middle”（上下文腐烂）

1. **U 型位置性能曲线（Primacy + Recency Bias）** — `实证统计规律` `[Doc07-Liu2023, p.1-5, p.18 Tables 5-7]`
   - 当关键证据文档放在上下文开头或结尾时准确率最高，放在**中间位置**时性能暴跌：在 20 篇文档（~4K tokens）中，GPT-3.5-Turbo 准确率从第 1 位的 **75.8%** 跌至第 10 位的 **53.8%**（跌幅 **22.0** 个百分点），**甚至低于毫无检索文档的闭卷得分 56.1%** `[Doc07-Liu2023, p.5 Table 1, p.18 Table 6]`；30 篇文档中更跌至 **50.5%** `[Doc07-Liu2023, p.18 Table 7]`。
   - **扩展窗口不解决使用能力**：GPT-3.5-16K 与 4K 版、Claude-1.3-100K 与 8K 版的 U 型曲线几乎完全重叠 `[Doc07-Liu2023, p.2, p.5, p.18]`。
2. **Context Rot（上下文腐烂）与 Attention Budget** — `实证统计规律` & `工程调参经验法则` `[Doc09-AnthropicContext2025, L65-L88]`
   - 随上下文 token 数 $n$ 增加，Transformer 的 $n^2$ 成对注意力关系被不断摊薄，加上训练分布偏短序列以及位置编码插值精度折损，导致召回与推理精度呈渐进式下降（performance gradient）`[Doc09-AnthropicContext2025, L68-L80]`。
3. **机械提取（NIAH / KV 检索）满分掩盖多文档推理退化** — `实证统计规律` `[Doc07-Liu2023, p.6-8]`
   - Claude-1.3 在随机 UUID 键值对检索中几乎 100% 满分，但在语义多文档 QA 中仍呈 U 型下跌；把 Query 同时放在文档前后虽能将 GPT-3.5-16K 300 KV 对最差位置从 45.6% 拉至 100%，但对多文档推理几乎无效 `[Doc07-Liu2023, p.6-8]`。
   - 当检索篇数 $K$ 从 20 增至 50 时，LLM 阅读器精度远早于检索召回率饱和（GPT-3.5 仅涨 ~1.5%，Claude-1.3 仅涨 ~1%）`[Doc07-Liu2023, p.9-10 Fig.11]`。

---

## Lesson 07：RAG 的数学与切块/检索工程（Chunking、Hybrid Search & Rerank）

1. **参数化记忆 vs 非参数化记忆（RAG 双形态）** — `数学定理/算法定义` `[Doc04-Lewis2020, p.1-4]`
   - **RAG-Sequence**：$p(y|x) \approx \sum_{z \in \text{top-}k} p_\eta(z|x) \prod_{i=1}^N p_\theta(y_i|x, z, y_{<i})$（整句基于同一文档）。
   - **RAG-Token**：$p(y|x) \approx \prod_{i=1}^N \sum_{z \in \text{top-}k} p_\eta(z|x) p_\theta(y_i|x, z, y_{<i})$（逐 token 切换文档，适合融合多篇证据，如 Jeopardy 生成人类盲评事实性 **42.7% vs 7.1%** 胜出 BART）`[Doc04-Lewis2020, p.3, p.6-8]`。
   - **核心优势**：仅 626M 可训练参数的 RAG 在 NQ 达到 **44.5 EM**，碾压 110 亿参数的闭卷 T5-11B (34.5–36.6 EM)；且更换外部索引即可零重训热更新世界知识（82 位国家领导人年代切换测试 70%/68% vs 错配 12%/4%）`[Doc04-Lewis2020, p.6-8, p.18-19]`。
2. **切块边界效应、Hybrid 混合检索与重排序** — `实证统计规律` & `工程调参经验法则` `[Doc04-Lewis2020, p.4, p.7-8 Table 6; Doc07-Liu2023, p.10; Ext-CS-Standard]`
   - 原论文采用 100 词无重叠切块（2,100 万块）`[Doc04-Lewis2020, p.4]`；工业界引入**滑动窗口 Overlap 与句子/段落边界对齐**防止把关键实体与数值拆断在两个孤立 chunk 中 `[Ext-CS-Standard]`。
   - **Hybrid 检索的直接实证**：稠密嵌入在 NQ 上远超 BM25（44.0 vs 31.8），但在强实体词面约束的 FEVER 上 **BM25 反超稠密检索**（75.1 vs 74.5；91.6 vs 90.6）`[Doc04-Lewis2020, p.7-8 Table 6]`。
   - **Rerank + Truncation**：鉴于 Lost in the Middle，必须先粗召回、再用精排（Reranker）把高相关 chunk 推至上下文最前端并截断冗余文档 `[Doc07-Liu2023, p.10]`。
   - **失效边界**：RAG-Token 在 $K>10$ 后效果下降 `[Doc04-Lewis2020, p.8 Fig.3]`；在不需要硬事实的创意生成任务中联合训练会发生 **Retrieval Collapse（检索坍缩）**，生成器学会无视检索结果 `[Doc04-Lewis2020, p.19 Appendix H]`。

---

## Lesson 08：Chain-of-Thought 与推理期算力（Test-Time Compute）

1. **CoT 的四大机制与因果消融验证** — `实证统计规律` `[Doc05-Wei2022, p.1-6]`
   - 仅加 8 个自然语言思维链示例，PaLM 540B 在 GSM8K 从 17.9% 跃至 **56.9%**（Codex 达 **63.1%**），MAWPS `MultiArith` 从 42.2% 飙至 **94.7%** `[Doc05-Wei2022, p.20-21]`。
   - **三大控制消融证明因果性** `[Doc05-Wei2022, p.6 Fig.5]`：`Variable compute only`（输出等长 `...`）无效、`Reasoning after answer`（先答后解释）无效、`Equation only` 在语义复杂的 GSM8K 上几乎无效——证明**必须在最终答案生成之前，用自然语言显式外化中间推理状态**。
2. **尺度涌现与外挂计算器/Self-Consistency（Test-Time Compute）** — `实证统计规律` & `数学定理/算法定义` `[Doc05-Wei2022, p.4, p.20-21, p.27; Doc06-Yao2023, p.5; Ext-CS-Standard]`
   - CoT 具有尺度涌现门槛：$\lesssim 10\text{B}$ 小模型使用 CoT 普遍低于标准提示 `[Doc05-Wei2022, p.4, p.21]`；但在简单单步题（SingleOp）上大模型加 CoT 也无明显增益甚至微跌 `[Doc05-Wei2022, p.21 Table 3]`。
   - **Test-Time Compute 扩展**：(a) 接入外部 Python 计算器将 LaMDA GSM8K 从 14.3% 提至 17.8% `[Doc05-Wei2022, p.20, p.27]`；(b) **Self-Consistency 多数投票**：若单次采样推理正确率为独立近似 $p > 0.5$，采样 $M$ 次（奇数）多数表决的正确率为二项尾部和 $\sum_{j=\lceil M/2 \rceil}^M \binom{M}{j} p^j (1-p)^{M-j}$ `[Ext-CS-Standard]`，实证将 PaLM 540B HotpotQA 从 29.4 提至 **33.4**，FEVER 从 56.3 提至 **60.4** `[Doc06-Yao2023, p.5 Table 1]`。
   - **边界警醒**：单条 CoT 无逻辑保真保证（54% 错题属语义/连贯崩塌 `[Doc05-Wei2022, p.28]`，甚至出现推理逻辑写反却蒙对答案的 Unfaithful CoT `[Doc06-Yao2023, p.32]`）。

---

## Lesson 09：ReAct、Tool Calling 与 Agent 状态机护栏

1. **ReAct 扩展行动空间与双闭环协同** — `数学定理/算法定义` & `实证统计规律` `[Doc06-Yao2023, p.2-8]`
   - 定义扩展空间 $\hat{\mathcal{A}} = \mathcal{A} \cup \mathcal{L}$，将 `Thought`（内部上下文转移，无环境副作用）与 `Action/Observation`（外部环境 Ground Truth 反馈）交替编织。
   - **互补实证**：CoT 幻觉率高（HotpotQA 失败案例中 **56%** 为幻觉，ReAct 仅 **0%**）；ReAct 在 ALFWorld 仅用 1-2 示例达 **71%** 成功率（击败 10 万条轨迹训练的 BUTLER 37%），WebShop 达 **40.0%**（击败 IL+RL 28.7%）`[Doc06-Yao2023, p.6-8]`。混合策略 `ReAct -> CoT-SC` 在 HotpotQA 达 **35.1 EM**，仅用 3~5 次采样即胜出 21 次纯 CoT-SC `[Doc06-Yao2023, p.5-6]`。
2. **状态机护栏与 ACI（Agent-Computer Interface）防呆设计** — `工程调参经验法则` `[Doc06-Yao2023, p.5 Fn.3, p.28-30; Doc08-AnthropicAgents2024, L147-L222]`
   - **无护栏死循环病例**：ALFWorld `Act` 与 `ReAct-IM` 在工具返回模糊 `"Nothing happens."` 时陷入无限重复复读直至耗尽预算 `[Doc06-Yao2023, p.28-30]`；HotpotQA/FEVER 中超过 7 步 / 5 步才成功的比例不足 **0.84% / 1.33%** `[Doc06-Yao2023, p.5 Fn.3]`，强力支持设置**最大步数熔断（Max Steps）+ 重复动作检测 + 清晰结构化报错**。
   - **ACI 防呆（Poka-yoke）**：Anthropic 在 SWE-bench Agent 中优化工具花的时间超过优化总体 Prompt；将文件路径参数改为**强制绝对路径**后彻底消灭目录切换错乱；同时避免要求自回归模型写需要提前数行号的 `diff` 或大量引号转义的 JSON 内嵌代码 `[Doc08-AnthropicAgents2024, L205-L222]`。

---

## Lesson 10：Context Engineering、架构选型（Workflow vs Agent）与 Eval 体系

1. **Anthropic 复杂度阶梯：Workflows vs Agents** — `工程调参经验法则` `[Doc08-AnthropicAgents2024, L51-L180]`
   - **黄金原则**：先做最优单次增强 LLM 调用；任务路径可预定义时优先使用 **5 种 Workflows**（Prompt Chaining 含 Gate 校验、Routing 分级路由 Haiku/Sonnet、Parallelization 分片/投票、Orchestrator-Workers 动态拆解、Evaluator-Optimizer 迭代打磨）；仅当步骤数不可预测、无法硬编码路径时才升级为自主 **Agent**，并始终做好沙盒隔离、透明化推理步骤与人工检查点 `[Doc08-AnthropicAgents2024, L67-L180]`。
2. **上下文窗口预算分配与长周期三大解法** — `工程调参经验法则` `[Doc09-AnthropicContext2025, L83-L175]`
   - 指导原则：用**最小高信噪比 Token 集合**填满有限 Attention Budget（System Prompt 保持“恰当高度”的 Goldilocks 区间，工具集最小正交，Few-shot 精选典型样例）。
   - **Just-in-Time 混合策略**（如 Claude Code 预加载 `CLAUDE.md` + `glob/grep/head/tail` 按需渐进披露）`[Doc09-AnthropicContext2025, L126-L141]`。
   - **长周期抗污染三板斧**：(1) **Compaction**（先做无痛的 Tool Result Clearing，压缩调试先保 Recall 再提 Precision）；(2) **Structured Note-taking**（外部 `NOTES.md` 持久化，如 Pokémon 跨数千步追踪）；(3) **Sub-agent**（子代理消耗数万 token 隔离探索，仅向主代理返回 **1,000–2,000 tokens** 浓缩摘要）`[Doc09-AnthropicContext2025, L145-L171]`。
3. **Agent Eval 方法论与评测陷阱** — `实证统计规律` & `工程调参经验法则` `[Doc01-Vaswani2017, p.8-9; Doc06-Yao2023, p.6, p.14, p.33; Doc08-AnthropicAgents2024, L125, L169, L192; Ext-CS-Standard]`
   - 线上必须建立针对性自动 Eval（单元验证、工具格式/调用正确性、端到端结果约束）；同时警惕四大评测失真：(1) PPL 等代理指标与下游任务脱节 `[Doc01-Vaswani2017, p.8-9]`；(2) Exact Match 字面误杀（HotpotQA 中占比 28%~29%）与标签过时 `[Doc06-Yao2023, p.6, p.14, p.33]`；(3) 机械提取（NIAH）掩盖推理退化 `[Doc07-Liu2023, p.6-8]`；(4) 只盯开发集调 Prompt 导致对少量样本的 **Prompt 过拟合**与泛化跌落 `[Ext-CS-Standard; Doc05-Wei2022, p.6, p.18]`。
