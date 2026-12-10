# 精读笔记：Lewis et al. (2020) *Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks* — Chunk 0004 (p.17-19)

## 一、本块核心论点与工程/失效细节
1. **推理与解码超参差异（Appendix A）** `[p.17]`：
   - Open-domain QA：RAG-Token 检索 **15 篇**文档，RAG-Sequence 检索 **50 篇**文档并用 Thorough Decoding；使用 **Greedy Decoding（贪心解码）**，因为实测发现 Beam Search 并不能提升短答案 QA 成绩。
   - 长文本生成（MS-MARCO / Jeopardy）：均检索 **10 篇**文档，使用 `beam_size = 4`，RAG-Sequence 改用 **Fast Decoding**（Thorough Decoding 对长输出不仅慢且无增益）。
2. **索引内存与量化压缩（Appendix C & G）** `[p.17-19]`：
   - Wikipedia 2,100 万条 **768 维**（原文 p.19 误印为 728 维，按 BERT-base 标准应为 768，共约 153 亿浮点数）向量存放在 CPU 内存中做 FAISS MIPS 检索，原始需要 **~100 GB** CPU 内存；经 FAISS 量化压缩（8-bit 浮点/PQ）后降至 **36 GB** 即可运行。
   - 参数效率对比（Appendix G）`[p.18-19]`：RAG 总计 **626M 可训练参数**（BERT-base query/doc encoder 各 110M + BART-large 406M，注意 doc encoder 不参与训练更新）。同量级纯参数模型 T5-large (770M) 在 NQ 上仅得 **28.9 EM**，而 RAG-Sequence 达到 **44.5 EM**，以 1/17 的训练参数超越了 110 亿参数的 T5-11B (34.5–36.6 EM)。
3. **极重要工程失效模式：Retrieval Collapse（检索坍缩，Appendix H）** `[p.19]`：
   - 在故事生成（story generation）等对外部硬事实需求不明确、或目标序列很长的任务中，端到端联合训练时检索器可能发生**“坍缩（collapse）”**——不论输入什么查询，永远检索同一批固定文档！
   - 一旦检索坍缩，生成器就会学会**彻底忽略检索结果**，整个 RAG 退化回普通的 BART 模型。原因在于长生成序列且无强事实依赖时，传回给检索器的梯度信噪比极低（spurious retrieval）。
4. **Null Document 实验失败（Appendix F）** `[p.18]`：
   - 尝试引入“空文档（Null Document）”机制来显式表示“无需检索”，但三种建模方式均未提升效果，模型在无需检索的问题上会自发固定拉取某几篇固定文档（相当于隐式空占位符）。

## 二、关键数据集规模汇总（Appendix I, Table 7）
- `Natural Questions`: Train 79,169 / Dev 8,758 / Test 3,611 `[p.19]`
- `TriviaQA`: Train 78,786 / Dev 8,838 / Test 11,314 `[p.19]`
- `MS-MARCO`: Train 153,726 / Dev 12,468 / Test 101,093* `[p.19]`
- `FEVER-3-way`: Train 145,450 / Dev 10,000 / Test 10,000 `[p.19]`

## 三、边界条件与工程启示
- **人工评估质控（Appendix B）** `[p.17]`：盲评界面随机交换 A/B 位置，并掺入金标句子检验标注员质量（剔除了 2 名表现不合格的标注员）。
- **端到端训练 RAG 的适用边界（Appendix H）** `[p.19]`：只有当下游任务对“特定外部事实”存在强信息瓶颈时，端到端梯度才能教会检索器检索有用内容；在开放式创意写作中，强行联合训练检索器反而会导致检索坍缩。
- **TriviaQA 评测口径坑（Appendix D）** `[p.18]`：TriviaQA 的官方 Wiki 测试集题目明显比 Web 开发集更契合 Wikipedia 答案，因此不同论文若混用两套切分（DPR 切分 vs T5 切分）分数不可直接横向对比。
