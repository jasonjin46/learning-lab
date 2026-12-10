# 精读笔记：Wei et al. (2022) *Chain-of-Thought Prompting Elicits Reasoning in Large Language Models* — Chunk 0003 (p.11-16)

## 一、本块核心内容
本块包含：
1. **后半部分参考文献（`Clark et al. 2020` 至 `Zhou et al. 2020`）** `[p.11-14]`：
   - 关键前驱与同期工作：Cobbe et al. (2021) GSM8K + Verifier；Nye et al. (2021) Scratchpads（在代码执行中间状态中使用草稿本）；**Wang et al. (2022a) *Self-Consistency improves chain of thought reasoning in language models***（arXiv:2203.11171，引入采样多条 CoT 路径多数投票）；Zelikman et al. (2022) STaR；Ye & Durrett (2022) *The unreliability of explanations in few-shot in-context learning*；Wei et al. (2022b) *Emergent abilities of large language models*；Zhao et al. (2021) *Calibrate before use*（揭示 few-shot prompt 的高度脆弱性）。
2. **NeurIPS 论文伦理与可复现核查表（Checklist）** `[p.15]`：
   - 作者明确提示：**生成的思维链并不总是符合事实（not always factual）**，因此**不建议在未加核验的真实场景中把 CoT 当作可靠事实依据**。
3. **Appendix A.1：为什么增大规模能解锁 CoT？（PaLM 62B vs 540B 错误对照）** `[p.16, Fig.9]`：
   - 作者手动分析了 **PaLM 62B 做错的 45 道题**，分为三类：
     1. **语义理解错误（Semantic understanding）**：62B 犯错 **20 题** → 扩到 540B 修复了 **6 题**；
     2. **漏掉一步错误（One step missing）**：62B 犯错 **18 题** → 扩到 540B 修复了 **12 题**（修复率高达 2/3！）；
     3. **其他错误（幻觉、重复输出、符号映射错）**：62B 犯错 **7 题** → 扩到 540B 修复了 **4 题**。
   - **小模型（<10B）失败的三大直接原因** `[p.16]`：(a) 即使在已给出完整推理模板的符号任务上也无法做抽象符号映射；(b) 基础算术运算能力本身太弱；(c) 经常陷入无限重复或写着写着逻辑跑偏，根本无法生成可解析的最终答案。

## 二、核心实证数字
- **LaMDA 5 seeds 稳定性** `[p.15]`：报告了 5 个不同示例排列随机种子在 LaMDA 137B 上的均值与标准差（见 Table 6 & 7）。
- **PaLM 62B → 540B 纠错率（Fig.9）** `[p.16]`：45 个错误中 540B 修复了 **22 个（48.9%）**，其中“漏步”修复最快（12/18 = 66.7%），而复杂“语义理解”仅修复 6/20 = 30%。

## 三、边界条件与误区提示
- **CoT 涌现阈值不是绝对物理常数** `[p.16]`：作者注明“模型参数规模往往与训练算力、数据质量等其他因素混杂”（注意后续同团队的 Codex `code-davinci-002` 与现代小模型蒸馏/RL 都能用更小参数做到强 CoT，涌现阈值随训练质量不断下移）。
- **CoT 推理链的“可信幻觉”** `[p.15]`：Checklist 明确警告不可把 CoT 当作事实保证。
