# 精读笔记：Yao et al. (2023, ICLR) *ReAct: Synergizing Reasoning and Acting in Language Models* — Chunk 0006 (p.31-33)

## 一、本块核心论点与案例解剖（Appendix D.3 & E.1）
1. **WebShop 多约束商品筛选成败对比（Appendix D.3, Table 10）** `[p.31]`：
   - 指令：购买 *“16 包装、苹果肉桂味、冻干香蕉片、价格低于 $50”*。
   - **Act（Score = 0.125）**：盲目点击搜索第一条 $85 的草莓香蕉 100 包装，不看属性与预算限制直接 `Buy Now`，严重失败。
   - **ReAct（Score = 1.0）**：在 `think` 中逐一比对候选商品标题与约束条件，排除了草莓香蕉味（`B0061IVFZE`）和混合水果干（`B096H2P6G2`），选中匹配的香蕉脆片（`B092JLLYK6`），并在详情页确认有 `apple cinnamon` 和 `0.53 ounce (pack of 16)` 选项后依次点击下单，满分完成。
2. **HotpotQA 成败模式真实样本集（Appendix E.1）** `[p.32-33]`：
   - **Success: False Positive（歪打正着）** `[p.32]`：
     - **ReAct**：搜不到 `About Time` 桌游的维基页面后，竟在 Thought 3 靠错误记忆猜成“2013 年电影《时空恋旅人》”，意外蒙对了 `San Marco` 更早；
     - **CoT**：算出 Vanderbilt 建于 1873、Emory 建于 1836，并在 Thought 里写出 `1873 > 1836, so Vanderbilt was founded first`（逻辑写反！），但最后 `Answer` 却不知为何吐出了正确的 `Emory University`。
   - **Failure: Reasoning Error（ReAct 推理僵化）** `[p.32]`：面对列举了 9 位演员的《发胶》阵容提问，ReAct 老实挨个 `Search` 每一位演员导致步数冗长耗尽，不如整体检索电影名高效。
   - **Failure: Search Error（搜索词偏航）** `[p.33]`：输入 `Search[goddess frigg]` 返回未找到及类似建议。
   - **Failure: Hallucination（CoT 纯幻觉）** `[p.33]`：问布朗克斯某机构科学期刊首刊年份，CoT 毫无迟疑直接编出 `1916`（真实为 `1909`）。
   - **Failure: Label Ambiguity（评测精确匹配严苛误杀）** `[p.33]`：ReAct 答出 `Israeli` 而数据集标答为 `Israel-American`；CoT 答出 `Psych` 而标答为整句话 `Psych is an American detective comedy-drama`——揭示 **Exact Match (EM) 自动评测指标的局限性**（与第 10 课 Eval 评测设计陷阱直接相连！）。

## 二、边界条件与课程衔接
- **精确匹配（EM）的评测失真** `[p.33]`：HotpotQA 中约 **29%（ReAct）和 28%（CoT）** 的“失败案例”（见 p.6 Table 2）实际上模型已经答对核心实体，只是因为格式/别名与参考标答字面不完全一致而被 EM 判零分——这解释了为什么生产级 Agent Eval 需要结合语义/LLM-as-a-Judge 与格式规范化，同时也警惕 Judge 自身的偏差。
- **CoT 内在“不忠实（Unfaithful）”现象** `[p.32]`：Vanderbilt vs Emory 一例完美证明了模型生成的推理过程（Thought）与最终答案（Answer）之间可能出现**逻辑分裂**，不可轻信推理文本就一定忠实反映了模型内部计算。
