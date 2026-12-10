# 精读笔记：Wei et al. (2022) *Chain-of-Thought Prompting Elicits Reasoning in Large Language Models* — Chunk 0006 (p.29-37)

## 一、本块核心论点与实证细节
1. **示例数量消融曲线（Fig.11）** `[p.29]`：
   - 在 GSM8K、MultiArith、Sports Understanding、Coin Flip、Last Letter Concatenation 五个数据集上，从 **1 个示例到 8 个示例**，CoT 全面压制标准提示；尤其在符号任务（Coin Flip, Last Letter）上仅仅 **1~2 个 CoT 示例**即可触发巨大跃迁，而标准提示给足 8 个示例仍几乎停在基线。
2. **算术数据集规模与题型样例（Table 12）** `[p.29]`：
   - `GSM8K` (N=1,319)、`SVAMP` (N=1,000)、`ASDiv` (N=2,096)、`AQuA` (N=254)、`MAWPS`（SingleOp 562 / SingleEq 508 / AddSub 395 / MultiArith 600）。
3. **算力与版本演进说明（Appendix E）** `[p.30-31]`：
   - 所有模型均**零微调（prompting-based inference only）**；LaMDA 137B 运行在 64 芯片 TPU v3 上，PaLM 540B 运行在 192 芯片 TPU v4 上，GPT-3 通过公开 API 测试。
4. **多类任务正反样例与真实翻车解剖（Appendix F, Tables 13–19）** `[p.32-34]`：
   - **Last Letter Concatenation（Table 13）** `[p.32]`：LaMDA 137B 即使一步步写对了 `"Daniel" -> "l"`, `"Friedman" -> "m"`，最后拼成 `"lm"`（竟漏掉了正确拼法或选错词？此处注：`"Daniel"` 末字母为 `l`、`"Friedman"` 末字母为 `n`！模型错误识别 `"Friedman"` 末字母为 `"m"`，暴露了 **Subword Tokenization 下 LLM 对单词内部字符拼写的盲区**——与第 1 课 `"strawberry"` 数 `'r'` 问题形成跨论文实证互印！）。
   - **Coin Flip（Table 14）** `[p.32]`：题目明确写了 `"Kristian does not flip the coin"`，模型却产生幻觉输出 `"The coin was flipped by Kristian"`。
   - **StrategyQA（Table 16）** `[p.33]`：`"Can Harry Potter book a flight on Asiana Airlines?"`，模型先认出哈利·波特是虚构人物，接着得出谬论 `"Thus, Harry Potter can do anything. So the answer is yes."`。
   - **Date Understanding（Table 17）** `[p.33]`：回文日 `02/02/2020` 错猜成 `02/29/2020`；SayCan（Table 19）`[p.34]` 编造场景中不存在的 `sprite` 或把 `lime soda` 当成咸味零食（提示词受限场景下的接地/grounding 缺失）。
5. **完整官方 Prompt 原文（Appendix G, Tables 20–23）** `[p.35-37]`：
   - 公开数学应用题 8 示例、AQuA 4 示例、末字母拼接 4 示例与硬币翻转 8 示例的完整逐字提示词。

## 二、重要课程素材锚点
- **Tokenizer 字符盲区实证锚点 `[p.32, Table 13]`**：`Daniel Friedman` 末字母拼接失败，模型错误认为 `"Friedman"` 最后一个字母是 `"m"`——因为 BPE/SentencePiece 把词切成了完整子词 token，模型在子词内部缺乏精确字符索引，必须依赖强记忆或拆字符。
- **CoT 无环境 Grounding 幻觉锚点 `[p.34, Table 19]`**：在 SayCan 中，尽管 System Prompt 显式列出了允许的 `Objects` 列表（无 `sprite`），纯语言 CoT 仍会自己发明不存在的物品 `find(sprite)`——这直接引出了第 9 课 ReAct 与 Tool-Schema 强校验的必要性！
