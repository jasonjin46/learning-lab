# 精读笔记：Lewis et al. (2020) *Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks* — Chunk 0001 (p.1-5)

## 一、本块核心论点与完整逻辑链
1. **纯参数化记忆的四大硬伤** `[p.1]`：
   - 预训练语言模型虽能把大量事实存进权重参数中（隐式知识库），但面临四大结构性缺陷：(1) **无法轻松增删或修改世界知识**（世界变化就要重训）；(2) **缺乏可追溯性/来源凭证（provenance）**；(3) **容易产生幻觉（hallucination）**；(4) 知识密度任务表现仍逊于带外挂检索的架构。
2. **RAG 混合架构：参数化记忆 + 非参数化记忆（Section 1–2）** `[p.1-4]`：
   - 将预训练的 Seq2Seq 生成器 $p_\theta$（BART-large, 400M 参数，**参数化记忆**）与基于 Wikipedia 稠密向量索引的预训练神经检索器 $p_\eta$（DPR bi-encoder, BERT-base，**非参数化记忆**）端到端联合微调。
   - 把检索到的文档 $z$ 视为**潜变量（latent variable）**，在 Top-K 近似下边缘化求和，无需人工标注“应该检索哪一篇文档”的强监督信号（仅用最终输入输出对 $(x_j, y_j)$ 的负对数似然训练）。
   - 训练关键工程折衷 `[p.4]`：只微调查询编码器 `BERT_q` 与生成器 `BART`，**冻结文档编码器 `BERT_d` 与向量索引**，从而避免训练期间周期性重建全库 2,100 万条向量索引的高昂开销。
3. **两种边缘化建模范式（Section 2.1）** `[p.3]`：
   - **RAG-Sequence**：整条输出序列由**同一篇**文档负责生成（先对单篇文档算完整个序列概率，再按 $p_\eta(z|x)$ 加权求和）。解码时不能用单次 Beam Search，需每篇文档各自 Beam Search，再对候选集做“Thorough Decoding”（逐篇补全算分）或“Fast Decoding”（未命中候选概率近似为 0）`[p.4]`。
   - **RAG-Token**：生成**每一个 Token** 时都可动态切换并边缘化不同的潜变量文档，适合整合多篇文档碎片的生成任务（解码直接把边缘化单步概率塞进标准 Beam Search）。

## 二、数学公式、符号定义与成立前提
1. **RAG-Sequence 边缘化公式** `[p.3]`：
   $$p_{\text{RAG-Sequence}}(y|x) \approx \sum_{z \in \text{top-}k(p(\cdot|x))} p_\eta(z|x) \prod_{i=1}^{N} p_\theta(y_i \mid x, z, y_{1:i-1})$$
2. **RAG-Token 边缘化公式** `[p.3]`：
   $$p_{\text{RAG-Token}}(y|x) \approx \prod_{i=1}^{N} \sum_{z \in \text{top-}k(p(\cdot|x))} p_\eta(z|x)\, p_\theta(y_i \mid x, z, y_{1:i-1})$$
   - 当目标序列长度 $N=1$（如分类任务）时，两者数学等价 `[p.3]`。
3. **DPR 双塔最大内积检索（MIPS）** `[p.3]`：
   $$p_\eta(z|x) \propto \exp\big(d(z)^\top q(x)\big), \quad d(z) = \text{BERT}_d(z),\ q(x) = \text{BERT}_q(x)$$
   - 使用 FAISS + HNSW 近似在亚线性时间内求解 Top-K MIPS。

## 三、关键实验设置与数字
- **非参数知识库切块细节** `[p.4]`：2018 年 12 月英文 Wikipedia dump，**每篇按互不重叠的 100-word（100 词）切块**，共 **2,100 万（21M）个文档块**；训练时检索 $K \in \{5, 10\}$。
- **四大任务设置** `[p.4-5]`：
  - Open-domain QA：Natural Questions (NQ)、TriviaQA (TQA)、WebQuestions (WQ)、CuratedTrec (CT)，指标为 Exact Match (EM)。
  - Abstractive QA：MS-MARCO NLG v2.1（刻意隐藏官方提供的 10 篇 gold passages，强迫模型靠开卷维基或参数记忆回答）。
  - Jeopardy Question Generation：SearchQA 划分（100K train / 14K dev / 27K test），用实体偏向的 `Q-BLEU-1` 和人工成对盲评（Factuality 与 Specificity）。
  - Fact Verification：FEVER（3 分类与 2 分类），**不使用检索证据句子监督**。

## 四、边界条件与注意事项
- **检索依赖初始化质量** `[p.5]`：RAG 检索器使用 DPR 预训练权重初始化（DPR 本身在 NQ/TQA 上有检索监督），并非完全零检索监督从头学起。
- **知识库覆盖边界** `[p.5]`：MS-MARCO 中包含像“加州 Volcano 市今天天气如何？”这类无法仅靠 Wikipedia 回答的问题，此时系统必须退化依赖参数记忆或暴露知识库缺口。
- **固定切块（100 词无重叠）的局限** `[p.4]`：原论文采用互不重叠的 100 词切块（为后续第 7 课对比滑动窗口重叠与句子边界切分提供了真实历史基线）。
