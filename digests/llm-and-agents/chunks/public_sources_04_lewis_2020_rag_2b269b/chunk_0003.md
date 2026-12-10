# 精读笔记：Lewis et al. (2020) *Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks* — Chunk 0003 (p.11-16)

## 一、本块核心内容
本块为 Lewis et al. (2020) 的完整参考文献列表（`[1]` 至 `[68]`）`[p.11-16]`，覆盖以下五大支撑文献脉络：
1. **开放域检索与稠密索引工程基石**：
   - Karpukhin et al. (2020) DPR `[26]`（双编码器稠密段落检索）；Guu et al. (2020) REALM `[20]`；Lee et al. (2019) ORQA `[31]`；Chen et al. (2017) DrQA `[5]`；Robertson & Zaragoza (2009) BM25 概率检索框架 `[53]`。
   - **近似最近邻向量检索核心算法**：Johnson et al. (2017) FAISS `[23]`、Malkov & Yashunin (2016) **HNSW**（Hierarchical Navigable Small World Graphs）`[37]`。
2. **生成骨干与纯参数基线**：
   - Vaswani et al. (2017) Transformer `[58]`；Devlin et al. (2019) BERT `[8]`；Lewis et al. (2019) BART `[32]`；Raffel et al. (2019) T5 `[51]`；Roberts, Raffel & Shazeer (2020) *How much knowledge can you pack into the parameters of a language model?* `[52]`；Petroni et al. (2019) LAMA `[47]`。
3. **评测数据集**：Natural Questions `[29]`、TriviaQA `[24]`、MS-MARCO `[1, 43]`、FEVER `[56]`、SearchQA `[10]`。
4. **检索增强与记忆网络前驱**：Memory Networks `[64, 55]`、kNN-LM Khandelwal et al. (2020) `[27]`、Entities as Experts `[14]`、Retrieve-and-Edit `[21, 22]`。
5. **幻觉与可验证性警醒**：Gary Marcus (2020) `[38]`（最早在 AI 讨论中强调神经生成幻觉问题之一）；Massarelli et al. (2019) `[39]`（解码策略如何影响生成文本的可核查性）。

## 二、重点可溯源引用锚点
- `[23, 37]` `[p.12-13]`：工业级 RAG 毫秒级向量检索依赖 **FAISS + HNSW** 的工程出处。
- `[53]` `[p.14]`：BM25 经典词法检索对照文献。
- `[39]` `[p.13]`：关联第 4 课解码策略（Beam/Top-P/Temperature）与事实可验证性的直接文献桥接。
