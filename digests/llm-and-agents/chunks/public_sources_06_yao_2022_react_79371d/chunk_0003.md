# 精读笔记：Yao et al. (2023, ICLR) *ReAct: Synergizing Reasoning and Acting in Language Models* — Chunk 0003 (p.10-15)

## 一、本块核心论点与完整逻辑链
1. **伦理与安全边界预警（Ethics Statement）** `[p.10]`：
   - 一旦把 LLM 接入外部行动空间（网页、真实系统、物理世界），就可能触发越权查询隐私数据或执行破坏性操作；本论文将所有行动严格限定在无隐私、只读或仿真沙盒（Wikipedia 与离线版 WebShop，不能真实下单或编辑维基百科）中以隔离风险。
2. **跨模型通用性验证（Appendix A.1, Table 5）** `[p.14]`：
   - 使用公开模型 **GPT-3 (`text-davinci-002`, greedy decoding)** 复现 HotpotQA（500 条抽样）与 ALFWorld（全部 134 局）：GPT-3 均稳定超越 PaLM-540B（HotpotQA: **30.8 vs 29.4**；ALFWorld: **78.4% vs 70.9%**），作者归因于 `text-davinci-002` 经过人类指令遵循微调，更擅长理解工具动作格式。
3. **真实世界“数据集标签过期、ReAct 反而答对”案例（Appendix A.2, Fig.4）** `[p.14]`：
   - 问题：*“太阳马戏团演出 Mystère 所在的酒店有多少间客房？”*
   - HotpotQA 原始标准答案是 **2,900**（已过时，酒店后扩建为 **2,885 间客房及 275 间套房**）。
   - Standard 和 CoT 均编造幻觉数字（`3,000`）；Act-only 在搜索受挫后迷失未给出答案；唯独 **ReAct** 在搜不到全名后通过 Thought 调整查询词找到 `Mystère (Cirque du Soleil)` → `Treasure Island Hotel and Casino`，拿到实时维基页面上的最新数据 `2,885`！
4. **人机协同“在途纠偏（Human-in-the-Loop Thought Editing）”（Appendix A.3, Fig.5）** `[p.14-15]`：
   - 在 ALFWorld 寻找两把钥匙放进保险箱的任务中，ReAct 在 `Act 17` 产生幻觉思维（误以为第 2 把钥匙也在 `drawer 1`）导致去空抽屉反复抓空气失败。
   - **人工干预**：人类操作员不需要重写几十步动作或微调模型权重，仅修改了**两条 Thought**（删掉 `Act 17` 的幻觉句，并在 `Act 23` 提示钥匙更可能在 `dresser/safe/shelf`），ReAct 立即无缝修正后续全部搜索与放置行为并通关成功。
5. **微调超参细节与 IM 消融细节（Appendix B.1–B.2）** `[p.15]`：
   - 微调（Batch size=64）显示 **ReAct 与 Act 可持续从更多训练步数（4,000 steps）和更多数据中稳定受益**，而 Standard 与 CoT 微调在 1,000~2,000 步后很快过拟合退化（因为后两者是在强记易幻觉的答案，而前两者是在学检索与交互策略）。

## 二、关键实证数字
- `Table 5` `[p.14]`：GPT-3 `text-davinci-002` vs PaLM-540B：HotpotQA `30.8` vs `29.4`；ALFWorld `78.4%` vs `70.9%`。
- `Appendix B.1` `[p.15]`：PaLM-8B/62B 微调 ReAct/Act 跑 **4,000 步**持续变强，Standard/CoT 在 1,000–2,000 步即退化。

## 三、边界条件与工程启示
- **评估基准自身的“过时噪声”** `[p.14 Fig.4]`：静态数据集标签可能过期，用纯静态闭卷 EM 分数评估带外部实时检索的 Agent 时，会错误惩罚拿到最新真实世界答案的 Agent！
- **ReAct Thought 的可控性优势** `[p.14-15 Fig.5]`：显式 `Thought` 轨迹不仅让人看得懂（可诊断），还允许人类在运行中直接通过自然语言编辑推理流实现热修复（on-the-go policy alignment）。
