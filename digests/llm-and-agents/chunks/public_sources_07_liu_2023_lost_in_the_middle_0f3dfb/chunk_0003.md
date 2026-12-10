# 精读笔记：Liu et al. (2023) *Lost in the Middle: How Language Models Use Long Contexts* — Chunk 0003 (p.11-17)

## 一、本块核心论点与附录关键实验（Appendices A–F）
1. **稳健性控制实验（Appendices A–C）** `[p.14-15, Fig.12-14]`：
   - **A（去时间歧义子集）**：2018 Wikipedia 与 NQ 标注存在少量时间错配（如某 NFL 球员转会），使用 AmbigQA 筛出无歧义子集重测，U 型曲线完全不变 `[p.14 Fig.12]`。
   - **B（用随机无关文档代替强干扰项）**：即使干扰文档换成完全无关的随机 Wikipedia 块（按词面重合即可轻松定位答案），所有模型总体准确率抬高，**但中段 U 型凹陷依然存在**——说明退化不只因为“分不清相似干扰项”，而是长上下文中段信息整合能力本身有缺陷 `[p.14-15 Fig.13]`。
   - **C（打乱干扰文档排序并显式告知）**：排除了“搜索结果默认按相关性从前到后降序”的预训练先验影响；随机排序+提示词说明后，开头位置略降、中尾部略升，**U 型曲线依然清晰存在** `[p.14-15 Fig.14]`。
2. **GPT-4 抽样验证（Appendix D）** `[p.15, Fig.15]`：
   - 在 500 条 20 篇文档样本上测试 **GPT-4 (8K)**（全量跑需 >$6000 `[p.5 脚注 6]`）：GPT-4 绝对准确率显著高于其他模型（最高近 90%），但**依然呈现明显 U 型下降**（中段相比首尾大幅跌落）。
3. **Llama-2 家族尺度与对齐消融（Appendix E）** `[p.15-16, Fig.16]`：
   - 测试 Llama-2 Base (`-hf`) 与 Chat (`-chat-hf`) 的 **7B / 13B / 70B**（20 篇文档，剔除 20 条超 4096 token 样本）：
   - **7B**：无论 Base 还是 Chat，主要表现为**纯近因偏见（Recency bias）**，开头并没有高多少；作者据此推测早期小模型（<1B，如 Khandelwal 2018）未测出首因效应是因为容量不足以维持超长程首因注意力。
   - **13B**：Base 模型出现剧烈 U 型曲线（首尾与中段差达 **20 个百分点**）；经 SFT+RLHF 后的 13B-Chat 差距缩减至 **10 个百分点**。
   - **70B**：Base 与 Chat 均呈显著 U 型曲线，且 SFT+RLHF 对 70B 的位置偏见严重程度几乎无缓解作用。
4. **精确 Token 统计（Appendix F, Table 2–4）** `[p.17]`：
   - GPT-3.5 / Claude-1.3 Tokenizer：10 篇平均 `1,475.6` tokens、20 篇平均 `2,946.2` tokens、30 篇平均 `4,419.2` tokens；75/140/300 KV 对平均分别为 `3,768.7 / 6,992.8 / 14,929.4` tokens（LongChat-13B 词表切分更碎，300 KV 对达 `21,467.3` tokens）。

## 二、重要参考文献线索（p.11-14）
- **KV-Cache 与注意力硬件优化**：Dao et al. (2022) **FlashAttention**（IO 感知精确注意力，不改变数学结果但解决显存与带宽墙）。
- **模型长尾记忆缺陷**：Kandpal et al. (2022) *Large language models struggle to learn long-tail knowledge*；Mallen et al. (2023) *When not to trust language models*。

## 三、边界条件与误区提示
- **不要指望 SFT/RLHF 自动治好大模型的位置偏见** `[p.16]`：70B 尺度的实证表明，对齐微调只明显拉高绝对准确率或缓解中等模型（13B）偏见，对大模型固有的 U 型位置衰减改变甚微。
- **分词器碎片化放大上下文消耗** `[p.16-17 Table 4]`：同一批 300 条 UUID 键值对，GPT-3.5 消耗 ~14.9K tokens，而 Llama/LongChat 分词器消耗 ~21.5K tokens（多出 44%），直接决定是否撞上窗口上限与成本倍增。
