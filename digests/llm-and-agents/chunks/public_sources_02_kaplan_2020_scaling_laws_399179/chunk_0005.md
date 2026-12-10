# 精读笔记：Kaplan et al. (2020) *Scaling Laws for Neural Language Models* — Chunk 0005 (p.28-30)

## 一、本块核心内容
本块为 Kaplan et al. (2020) 全文末尾部分，包含：
1. **表格索引（List of Tables 1–6）** `[p.28]`：总结全篇 6 张核心参数、拟合值与算力最优公式表的位置（Table 1 于 p.7、Table 2 于 p.11、Table 3 于 p.14、Table 4–6 于 p.20）。
2. **完整参考文献列表（References `[ACDE12]` 至 `[ZLN+19]`）** `[p.28-30]`：
   - 确立本论文直接承接的三大学术脉络：
     - **先验 Scaling 工作**：Hestness et al. (2017, 2019) `[HNA+17, HAD19]`（最早实证深度学习幂律缩放，但得出超线性数据需求，与 Kaplan 的亚线性 $D \propto N^{0.74}$ 不同）、Rosenfeld et al. (2019) `[RRBS19a/b]`、Komatsuzaki (2019) `[Kom19]`（单 epoch 训练观念）。
     - **大批量训练与噪声尺度理论**：McCandlish et al. (2018) `[MKAT18]`、Shallue et al. (2018) `[SLA+18]`、Zhang et al. (2019) `[ZLN+19]`（噪声二次型与 Hessian 谱）。
     - **基础模型与分词器**：Vaswani et al. (2017) `[VSP+17]`、GPT-1 `[RNSS18]`、GPT-2 `[RWC+19]`、BERT `[DCLT18]`、RoBERTa `[LOG+19]`、T5 `[RSR+19]`、Sennrich et al. (2015) BPE `[SHB15]`。

## 二、重点核查与可溯源引用锚点
- 本块无新增数学公式或独立实验数据，主要提供全篇文献谱系索引 `[p.28-30]`。
- 值得注意的历史细节 `[p.29]`：`[SHB15]`（Sennrich et al. 2015, arXiv:1508.07909）与 `[RWC+19]`（GPT-2 可逆字节级 BPE）是 Kaplan 实验采用 50,257 词表的直接出处；`[Kom19]`（"One epoch is all you need"）则反映了当时默认预训练只过 1 遍数据的时代背景。
