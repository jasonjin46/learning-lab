# `llm-and-agents` 未收录完整版权书籍与外部参考说明（MISSING_SOURCES）

> 本文件遵循项目铁律 2（来源绝对诚实）：仅将已完整落盘至 `sources/llm-and-agents/public_sources/` 并经 `verify_coverage.py` 100% 逐块通读校验的 9 份公开论文与官方工程报告列为“已完整通读来源”。以下受版权保护的经典书籍与未单独入库的参考资料**未放入本地**，因此**不冒充已通读全书**；若涉及其中基础计算机/数学标准定义（如 BPE、余弦相似度、Top-P 核采样、KV-Cache 显存计算公式），均在知识底稿与课程 `rigorousBasis` 中明确标注为“标准 CS/LLM 数学与工程定义（未纳入本地单篇全文入库）”。

---

## 一、受版权保护、用户尚未放入 `sources/llm-and-agents/` 的经典书籍

1. **Jay Alammar & Maarten Grootendorst (2024) — *Hands-On Large Language Models: Language Models and Generation*（O'Reilly）**
   - **状态**：商业版权书籍（未置入本地）。
   - **推荐原因**：极佳的图解式入门教材，直观覆盖 Tokenization、Embeddings、Transformer 结构、微调与语义检索。
   - **建议补充关注章节**：Ch.1–3（Token、Embedding 与 Transformer 内部流向）、Ch.8（语义搜索与 RAG）。

2. **Sebastian Raschka (2024) — *Build a Large Language Model (From Scratch)*（Manning）**
   - **状态**：商业版权书籍（未置入本地）。
   - **推荐原因**：从零实现 BPE 分词、多头因果自注意力、GPT 训练与指令微调的工程教科书。
   - **建议补充关注章节**：Ch.2（文本与分词）、Ch.3（因果自注意力矩阵细节）、Ch.5（温度与 Top-K 采样）。

3. **Chip Huyen (2025) — *AI Engineering: Building Applications with Foundation Models*（O'Reilly）**
   - **状态**：商业版权书籍（未置入本地）。
   - **推荐原因**：系统阐述评测体系（Eval）、RAG 与 Agent 生产工程落地、延迟/成本权衡与护栏设计。
   - **建议补充关注章节**：Ch.3–4（评测方法论与 Eval 陷阱）、Ch.6（RAG 与 Agent 系统架构）。

4. **Daniel Jurafsky & James H. Martin — *Speech and Language Processing*（3rd ed. draft / Pearson）**
   - **状态**：未单独入库本地 `public_sources/`。
   - **推荐原因**：NLP 标准教材，系统定义 BPE（基于 Gage 1994 / Sennrich et al. 2016）、向量空间余弦相似度与语言模型评估（Perplexity）。

---

## 二、标准 CS/LLM 底层机制的外部参考标注（未单独下载全文 PDF 入库）

以下经典专题虽在课程第 1、2、4、5、8 课中作为基础数学与工程概念讲解，但其独立原始论文或工程博客未包含在本轮 9 份入库全文中（已在 `MASTER_KNOWLEDGE_BASE.md` 与各课 `rigorousBasis` 中如实标明来源性质）：

- **BPE 子词分词算法**：Gage (1994) 与 Sennrich et al. (2016) *Neural Machine Translation of Rare Words with Subword Units*（arXiv:1508.07909）以及 OpenAI tiktoken byte-level BPE 规范；本次以“标准 BPE 合并算法定义”呈现。
- **词向量空间与余弦相似度**：Mikolov et al. (2013) Word2Vec 线性语义偏移直觉与标准欧几里得内积/余弦相似度定义（`cos(θ) = (u·v)/(||u|| ||v||)`）。
- **核采样（Top-P / Nucleus Sampling）**：Holtzman et al. (2020) *The Curious Case of Neural Text Degeneration*（arXiv:1904.09751）；本次以标准概率截断与重归一化公式呈现。
- **KV-Cache 显存与 GQA 公式**：Shazeer (2019) MQA、Ainslie et al. (2023) GQA 与 Pope et al. (2022) Transformer Inference Arithmetic 中的标准张量字节恒等式（`2 × n_layers × n_kv_heads × d_head × L × bytes × batch`）。
- **Self-Consistency 多数投票**：Wang et al. (2023) *Self-Consistency Improves Chain of Thought Reasoning in Language Models*（arXiv:2203.11171）；在 Wei et al. (2022) CoT 基础上，结合标准二项分布多数表决数学给出直觉演示。
