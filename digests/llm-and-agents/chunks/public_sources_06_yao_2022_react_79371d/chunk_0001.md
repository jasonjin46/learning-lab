# 精读笔记：Yao et al. (2023, ICLR) *ReAct: Synergizing Reasoning and Acting in Language Models* — Chunk 0001 (p.1-4)

## 一、本块核心论点与完整逻辑链
1. **痛点诊断：推理与行动割裂的局限** `[p.1-2]`：
   - 过往 LLM 研究把**推理（Reasoning，如 CoT）**与**行动规划（Acting，如 SayCan / WebGPT）**割裂成两条线：
     - 纯 CoT 是一个**静态黑盒（static black box）**：仅靠模型内部表征推理，不与外部世界交互更新知识，导致在知识密集或交互环境中极易发生**事实幻觉与错误累积传播**（如 Fig.1(1b) 凭空编造 Apple Remote 控制 Apple TV，进而错答 iPhone/iPad/iPod Touch）。
     - 纯行动（Act-only）缺乏内部工作记忆与高层目标拆解，难以根据复杂观察动态调整策略（如 Fig.1(2a) 在 ALFWorld 中不断对没有胡椒瓶的 `sinkbasin 1` 重复执行无用的 `take` 动作陷入死循环）。
2. **ReAct 核心思想：把语言思维（Thought）并入行动空间** `[p.2-3]`：
   - 标准交互策略 $\pi(a_t | c_t)$ 基于历史上下文 $c_t = (o_1, a_1, \dots, o_{t-1}, a_{t-1}, o_t)$ 选择外部动作 $a_t \in \mathcal{A}$。
   - **ReAct 扩展行动空间**：$\hat{\mathcal{A}} = \mathcal{A} \cup \mathcal{L}$，其中 $\mathcal{L}$ 是自然语言空间。当模型采取语言动作 $\hat{a}_t \in \mathcal{L}$（即 `Thought`）时，**不改变外部环境状态也不产生外部观察**，而是把推理中间结果写入上下文 $c_{t+1} = (c_t, \hat{a}_t)$，用于分解目标、抽取观察重点、追踪子目标进度、处理异常或调整搜索词（如 Fig.1(1d) 搜不到 `Front Row` 后自发改搜 `Front Row (software)` 从而得出正确答案 `keyboard function keys`）。
3. **密集思维 vs 稀疏思维的灵活切换** `[p.3-4]`：
   - 在**知识密集推理任务**（HotpotQA / FEVER）中，每步交替生成 `Thought - Action - Observation`（密集推理）；
   - 在**长视距交互决策任务**（ALFWorld / WebShop，步数可达 50 步以上）中，仅在关键决策/状态转移节点稀疏插入 `Thought`（由模型自主决定何时思考）。
4. **Wikipedia 交互受限沙盒 API（Section 3.1）** `[p.4]`：
   - 设计三个极简工具：`search[entity]`（返回前 5 句或相似实体 Top-5）、`lookup[string]`（模拟浏览器 `Ctrl+F` 返回页面含该词的下一句）、`finish[answer]`（终止并输出答案）。作者刻意限制检索器能力（远弱于现代神经检索），以迫使模型通过显式推理来驱动检索。

## 二、数学符号与状态转移定义
- **标准交互上下文** `[p.3]`：$c_t = (o_1, a_1, \dots, o_{t-1}, a_{t-1}, o_t)$，策略 $\pi(a_t | c_t)$。
- **ReAct 扩展动作空间** `[p.3]`：$\hat{\mathcal{A}} = \mathcal{A} \cup \mathcal{L}$；语言动作 $\hat{a}_t \in \mathcal{L}$ 仅执行纯内部上下文更新 $c_{t+1} = (c_t, \hat{a}_t)$，零环境副作用。

## 三、关键实证亮点（摘要预告）
- **ALFWorld** `[p.1, p.3]`：仅用 1~2 个少样本示例，成功率比训练了 $10^3\sim 10^5$ 条轨迹的模仿/强化学习方法高出绝对值 **34%**。
- **WebShop** `[p.1, p.3]`：比模仿/强化学习基线高出绝对值 **10%**。
- **HotpotQA & FEVER 示例数量** `[p.4]`：分别只用 **6 个**和 **3 个**少样本轨迹示例（脚注 2 注明增加更多示例并未进一步提分）。

## 四、边界条件与注意事项
- **非接地（Ungrounded）幻觉 vs 工具盲动** `[p.2 Fig.1]`：纯 CoT 在缺少精确事实时自信胡编；纯 Act 在缺少内部状态追踪时死磕无效动作。
- **语言空间 $\mathcal{L}$ 无限大** `[p.3]`：必须依托强大的预训练大模型先验（主实验采用 PaLM-540B，附录 A.1 用 GPT-3 `text-davinci-002`）才能驾驭 $\mathcal{A} \cup \mathcal{L}$ 联合空间。
