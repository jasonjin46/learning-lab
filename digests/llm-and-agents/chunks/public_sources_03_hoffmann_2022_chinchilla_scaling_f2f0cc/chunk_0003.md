# 精读笔记：Hoffmann et al. (2022, Chinchilla) *Training Compute-Optimal Large Language Models* — Chunk 0003 (p.14-19)

## 一、本块核心论点与完整逻辑链
1. **闭卷问答仍远逊于开卷检索（Section 4.2.6）** `[p.14, Table 9]`：
   - 尽管 Chinchilla 70B 在闭卷 Natural Questions 和 TriviaQA 上全面击败 Gopher (280B) 和 GPT-3 (175B)，但在 Natural Questions 64-shot 上仍仅达 **35.5%**，大幅落后于当时的**开卷检索 SOTA（FiD + Distillation, 54.4%）**；TriviaQA (filtered) 64-shot 为 64.6%，也落后于开卷 SOTA 72.5%。
   - **重要课程联系**：这从实证上印证了“即使参数化记忆做到算力最优，单靠模型权重记事实仍不如外挂 RAG 检索”。
2. **偏见与毒性评估（Section 4.2.7）** `[p.14-15, Table 10]`：
   - **Winogender 性别指代消解**：Chinchilla 总准确率 78.3% 优于 Gopher 71.4%，在反刻板印象的“gotcha”样本上也有显著提升（女性 gotcha 76.7% vs 66.7%），但男性与女性、刻板与反刻板之间仍有显著差距（如 Male gotcha 仅 62.5% vs Female not gotcha 82.5%），表明偏见依然存在。
   - **无提示生成毒性**：生成 25,000 条样本用 PerspectiveAPI 打分，Chinchilla 均值/中位数为 `0.087 / 0.066`（95 分位 `0.238`），Gopher 为 `0.081 / 0.064`（95 分位 `0.230`）——**语言模型交叉熵损失变低并不自动降低也不必然加剧无提示毒性输出**。
3. **全文总结、局限性与数据质量呼吁（Section 5）** `[p.15-16]`：
   - 作者坦承四大局限：(1) 大规模仅对比了 Chinchilla (70B) 与 Gopher (280B) 两个点，缺乏中间大尺度实验；(2) $\log N_{\text{opt}}$ 随算力增长呈现一定**凹性（concavity）**，说明真实最优模型可能比幂律外推还要更小、需要更多数据；(3) 全部缩放实验仅在**小于 1 个 epoch** 数据下完成，未系统研究多 epoch 重复训练；(4) 海量网络抓取语料不可避免携带隐私、毒性和训练-测试集重叠问题，**高质量大规模数据集建设比单纯堆模型参数更关键**。

## 二、核心实证数字（Table 9 & Table 10）
- **Natural Questions (dev, 闭卷)** `[p.14]`：0-shot `16.6%`（Gopher 10.1%，GPT-3 14.6%），5-shot `31.5%`（Gopher 24.5%），64-shot `35.5%`（Gopher 28.2%，GPT-3 29.9%；对比开卷 SOTA **54.4%**）。
- **TriviaQA (unfiltered, test)** `[p.14]`：0-shot `67.0%`，5-shot `73.2%`，64-shot `72.3%`。
- **TriviaQA (filtered, dev)** `[p.14]`：64-shot `64.6%` vs 开卷 SOTA `72.5%`。
- **Winogender (Table 10)** `[p.15]`：All `78.3%` vs `71.4%`；Neutral `84.2%` vs `75.0%`；Female gotcha `76.7%` vs `66.7%`；Male gotcha `62.5%` vs `59.2%`。

## 三、参考文献脉络（p.16-19）
- 本块包含完整参考文献前段（Artetxe 等至 Rajbhandari 等），涵盖：MoE 路由模型（GLaM, Switch, Clark et al. 2022）、检索增强语言模型（RETRO, REALM, RAG Lewis et al. 2020）、语料库与基准（The Pile, MMLU, BIG-bench, TruthfulQA, Natural Questions, TriviaQA）及数据去毒副作用研究（Welbl et al. 2021）。

## 四、边界条件与误区提示
- **Chinchilla 比率（20:1）并非金科玉律**：由于前沿凹性与推理摊薄效应，现代大厂（如 Llama-3 8B 训 15T tokens，比例高达 ~1875:1）会故意偏离 Chinchilla 训练最优点以换取极低推理成本。
- **过滤有毒数据可能引入新偏见**：作者在参考文献 `[Welbl et al. 2021]` 与 `[Xu et al. 2021]` 基础上提醒，机械过滤毒性词会边缘化少数群体方言。
