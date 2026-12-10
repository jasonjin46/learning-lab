# 精读笔记：Anthropic Engineering (2025) *Effective Context Engineering for AI Agents* — Chunk 0001 (L1-L192)

## 一、核心论点与完整逻辑链
1. **范式迁移：从 Prompt Engineering 到 Context Engineering** `[L39-L63]`：
   - **Prompt Engineering** 聚焦一次性静态指令（尤其是 System Prompt）的措辞与组织；
   - **Context Engineering** 则是在多轮 Agent 循环推理中，动态筛选并维护进入有限上下文窗口的**全部 Token 状态集合**（系统指令、工具定义、MCP、外部检索数据、消息历史等）。
   - 核心目标 `[L83-L88, L174]`：在有限注意力预算下，寻找**能最大化期望输出概率的最小高信噪比 Token 集合**（"the smallest possible set of high-signal tokens"）。
2. **底层物理原因：为什么上下文越长性能越退化（Context Rot）** `[L65-L81]`：
   - 实证上，Needle-in-a-haystack 基准揭示了 **Context Rot（上下文腐烂）**：随着上下文窗口内 Token 数量增加，所有模型的精确信息召回与长程推理能力均呈现渐进式下降（performance gradient）。
   - 原因有三：(a) Transformer 自注意力需在 $n$ 个 token 间建立 **$n^2$ 对成对关系**，长度增大导致注意力预算被摊薄；(b) 训练数据分布以短序列为主，长距离依赖参数经验不足；(c) 位置编码插值（position encoding interpolation）扩展窗口时往往伴随位置精度折损。
3. **高质量上下文的四大组件规范** `[L89-L117]`：
   - **System Prompts（恰当的高度 / Goldilocks Zone）** `[L90-L103]`：避免两个极端——（1）硬编码脆弱的 `if-else` 逻辑导致维护灾难；（2）过于笼统空泛，错误假定模型知道隐含背景。应保持清晰直白，用 XML 标签或 Markdown 标题分区，从最小可用 Prompt 起步再按实测失败模式补充。
   - **Tools（最小正交高信噪比工具集）** `[L104-L109]`：最常见失败模式是工具集膨胀、功能重叠导致选择歧义；返回结果也应 Token 高效。原则：“如果人类工程师都无法明确判断该选哪个工具，就别指望 Agent 能选对。”
   - **Few-shot Examples** `[L110]`：不要塞入长篇大论的边缘特例清单，而应精选少量具代表性、多样化的典型范例。
4. **运行时检索演化：从预加载到 Just-in-Time（JiT）与混合策略** `[L118-L141]`：
   - 传统 RAG 在推理前用 Embedding 一次性预加载文档；现代 Agent（如 **Claude Code**）采用 **Just-in-Time（即时按需探索）**：上下文仅保留轻量级引用（文件路径、查询语句、URL），通过 `glob`/`grep`/`head`/`tail` 等工具按需渐进式披露（progressive disclosure），利用目录层级、命名与时间戳元数据高效导航，避免陈旧索引问题。
   - **混合策略（Hybrid）**：如 Claude Code 预先注入 `CLAUDE.md`，其余文件运行时再按需检索；法律/金融等静态知识密集领域更适合适度预检索+按需深挖。
5. **超长周期任务（Long-Horizon Tasks）三大上下文抗污染技术** `[L142-L172]`：
   - **Compaction（上下文压缩）**：逼近窗口上限时总结历史对话并重开新窗口（保留架构决策、未解决 Bug、实现细节，丢弃冗长旧工具输出；最安全轻量的一步是 **Tool Result Clearing** 清理陈旧原始工具返回）。
   - **Structured Note-taking（结构化外部笔记/记忆）**：如 `NOTES.md` 或待办清单，将关键状态持久化在上下文之外，需要时再读回（如 Claude 玩宝可梦跨数千步追踪训练计数、地图和策略）。
   - **Sub-agent Architectures（子智能体架构）**：主 Agent 负责高层规划与综合，子 Agent 在**干净隔离的独立上下文窗口**中做深度搜索与试错（消耗数万 Token），最终仅向主 Agent 返回 **1,000–2,000 tokens** 的浓缩摘要，防止主窗口被探索噪音污染。

## 二、核心概念定义与机制权衡
- **Pairwise Attention Cost** `[L76]`：$n$ 个 Token 产生 $n^2$ 个两两注意力关系，解释“注意力预算（Attention Budget）”为何稀缺且边际收益递减。
- **三种长周期方案的适用场景对比** `[L168-L171]`：
  - **Compaction**：适合需要大量来回交互的对话流任务；
  - **Structured Note-taking**：适合有清晰里程碑的迭代开发；
  - **Multi-Agent / Sub-agent**：适合并行探索收益巨大的复杂研究与分析。

## 三、关键实证数字与工程案例
- **Claude Code 混合上下文实践** `[L127-L128, L139-L140, L147]`：预先加载 `CLAUDE.md`，通过 `glob`/`grep`/`head`/`tail` 即时浏览大数据库/代码库；触发 Compaction 时保留压缩摘要 + **最近访问的 5 个文件**。
- **Claude 玩 Pokémon 长程记忆** `[L155-L157]`：无需专门记忆提示词，模型自发用外部笔记跨数千步追踪诸如“在 1 号路训练 1,234 步、皮卡丘升了 8 级（目标 10 级）”的精确状态，跨越多次上下文重置保持连续策略。
- **Sub-agent 压缩比** `[L164]`：子智能体内部可探索消耗 **数万级（tens of thousands）Token**，向主智能体仅回传 **1,000–2,000 tokens** 蒸馏摘要。
- **发布时间与作者** `[L25-L26, L180]`：2025 年 9 月 29 日发布，Anthropic Applied AI 团队（Prithvi Rajasekaran 等）。

## 四、边界条件、失效模式与常见误区
- **“等更大上下文窗口就万事大吉”的误区** `[L144]`：作者明确指出，单纯扩大窗口无法消除 Context Pollution 与相关性稀释，只要追求最强 Agent 性能，所有尺寸窗口都会受 Context Rot 制约。
- **JiT 即时探索的延迟与迷路风险** `[L137]`：运行时自主探索比预计算检索更慢；若工具或引导设计不佳，Agent 会浪费宝贵上下文去追逐死胡同（chasing dead-ends）或漏掉关键线索。
- **过度压缩（Overly Aggressive Compaction）风险** `[L148]`：压缩太猛会丢失当时看似不起眼、但后续步骤致命的微妙上下文细节。调试压缩 Prompt 时应**先优化 Recall（召回不漏），再迭代提升 Precision（剔除冗余）**。
- **静态硬编码 Prompt vs 模糊 Prompt 的双极失效** `[L92-L93]`：硬编码规则一遇新场景就崩；过于空泛则模型无所适从。
