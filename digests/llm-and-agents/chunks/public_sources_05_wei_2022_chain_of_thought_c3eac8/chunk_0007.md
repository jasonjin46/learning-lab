# 精读笔记：Wei et al. (2022) *Chain-of-Thought Prompting Elicits Reasoning in Large Language Models* — Chunk 0007 (p.38-43)

## 一、本块核心内容
本块为 Wei et al. (2022) 全文附录收尾部分，完整公开了剩余任务与多标注者消融的逐字 Prompt 原文 `[p.38-43]`：
1. **常识与规划任务官方 Prompt（Tables 24–28）** `[p.38-41]`：
   - `CSQA`（7 个选择题示例，Table 24）：注意第 3 例 `"The fox walked from the city into the forest..."` 原文表格中出现了推理写 `"natural habitat"`（对应 `(c)`）但结论却笔误印成 `(b)` 的人类标注瑕疵（揭示少样本 prompt 中人工细节错误在真实论文中也会发生）。
   - `StrategyQA`（6 个多跳是非示例，Table 25）、`Date Understanding`（6 个日期计算示例，Table 26）、`Sports Understanding`（8 个体育常识判别示例，Table 27）、`SayCan Robot Planning`（带 `Locations` / `Objects` 约束的 7 个机器人动作规划示例，Table 28）。
2. **不同撰写者风格对比 Prompt（Appendix H, Tables 29–30）** `[p.42-43]`：
   - 完整对比 Annotator B 与 Annotator C 对同一组 8 道数学应用题的写法差异：Annotator B 偏精炼、先算新变化量再加减初始值；Annotator C 偏自然叙述、按时间线逐步复述。
   - **对照结论（结合 Chunk 4 Table 6）** `[p.23, p.42-43]`：三组风格迥异的思维链在 LaMDA 137B GSM8K 上均大幅超越标准提示（A: 14.3%, B: 15.5%, C: 17.6% vs Standard: 6.5%），证明只要“把中间推理过程在最终答案之前用连贯语言写出来”，具体句式并非决定性瓶颈。

## 二、边界条件与可溯源锚点
- `[p.38-43]` 完整保留了实验可复现的一手 Prompt 语料；尤其 `[p.41 Table 28]` 中 `SayCan` 的受限动作原语（`find()`, `pick()`, `put()`, `done()`）是从纯语言 CoT 迈向结构化工具调用 Agent（如 ReAct）的直接过渡形态。
