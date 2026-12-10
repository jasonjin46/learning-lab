# 精读笔记：Yao et al. (2023, ICLR) *ReAct: Synergizing Reasoning and Acting in Language Models* — Chunk 0005 (p.22-30)

## 一、本块核心论点与典型轨迹翻车实录
1. **WebShop & ALFWorld Prompt 构造（Appendix C.3–C.4, Tables 6–9）** `[p.22-25]`：
   - **WebShop（Table 6）** `[p.22]`：ReAct 仅在关键筛选和下单前插入两句 `think[...]`（先从搜索页对比多个 ASIN 商品排除不合价格/气味项，再在详情页核对规格选项与用户指令是否全部匹配后再 `click[Buy Now]`）。
   - **ALFWorld 三范式对比（Tables 7–9）** `[p.23-25]`：注意 `Act`（Table 7）其实意外保留了一句 `think`，而标准 `ReAct`（Table 8）在开头先做任务拆解（找生菜→去水槽洗→放餐桌）+ 常识先验排序可能出现的位置（冰箱、餐桌、水槽、炉灶、橱柜），随后长段探索时不赘述废话；`ReAct-IM`（Table 9）则在每步后面机械复读 `"I need to find a lettuce"`，不仅消耗大量上下文，还掩盖了高阶状态转换。
2. **FEVER 轨迹对照（Appendix D.1）** `[p.26-27]`：
   - `Example 1951`（*“联盟号 Soyuz 是美国太空计划的一部分”*）：CoT 在推理时竟然靠联想“美苏曾在国际空间站合作”错判成 `SUPPORTS`；ReAct 通过查两边词条发现互不提及，保守给出 `NOT ENOUGH INFO`（虽与数据集标注 `REFUTES` 有细微差异，但避免了错误肯定）。
   - `Example 3208`（*“《从心开始》是 2010 年美国电影”*）：CoT 自信编造 `Second, was it made in 2010? Yes, it was.`（纯幻觉）；Act 搜出页面后未深读直接乱猜 `SUPPORTS`；唯有 **ReAct** 读出 `made in 2007` 并准确给出 `REFUTES` `[p.27]`。
3. **ALFWorld 真实死循环翻车病理切片（Appendix D.2.1–D.2.3）** `[p.27-30]`：
   - **Act 翻车实录（D.2.2）** `[p.28-29]`：任务是找到刀、洗净、放台面。`Act` 已经拿到了 `knife 1`，但因缺少工作记忆追踪状态，直接站在 `countertop 1` 试图执行 `clean knife 1 with sinkbasin 1`（返回 `Nothing happens.`），随后陷入无限重复循环：`go countertop 3 -> take knife 2 (Nothing happens) -> go countertop 2 -> take knife 1 (Nothing happens) -> go countertop 1 -> clean (Nothing happens)`，**彻底死机直到步数耗尽**！
   - **ReAct-IM 翻车实录（D.2.3）** `[p.29-30]`：因为初始机械复述 `"I need to find a clean knife"`，拿到脏刀后竟自我洗脑以为刀已经干净了，跳过清洗直接把脏刀放到台面上，然后陷入无限重复 `put knife 1 in/on countertop 1 -> Nothing happens.`！

## 二、课程核心素材锚点（第 9 课 ReAct 状态机直接案例）
- **“错误状态记忆 / 自我洗脑”与“缺少工具前置条件校验死循环”** `[p.28-30]`：
  - 环境返回 `Nothing happens.` 这种弱反馈时，无状态护栏或无反思分支的 Agent 会把同一组错误动作序列复读几十遍（烧光 Token 预算）。
  - 工程启示：外部工具/环境必须返回**清晰的错误语义**（如 `"Error: You are not at sinkbasin 1, currently at countertop 1"`，呼应 Anthropic ACI 防呆原则），同时 Agent 运行时必须具备**重复动作检测 + 最大步数熔断（Max-Steps Guardrail）**。
