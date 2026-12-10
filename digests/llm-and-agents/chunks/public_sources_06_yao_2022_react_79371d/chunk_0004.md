# 精读笔记：Yao et al. (2023, ICLR) *ReAct: Synergizing Reasoning and Acting in Language Models* — Chunk 0004 (p.16-21)

## 一、本块核心内容（Appendix C.1 & C.2 官方完整 Prompt）
本块完整展示了 **HotpotQA（6 个示例）** 与 **FEVER（3 个示例）** 在 Standard、Act、CoT、ReAct 四种范式下的逐字对比 Prompt 原文 `[p.16-21]`：
1. **HotpotQA 工具交互范式解剖** `[p.16-19]`：
   - 示例 3（`Adam Clayton Powell` vs `The Saimaa Gesture`）精准展示 ReAct 如何处理工具失败返回：
     - `Action 1: Search[Adam Clayton Powell]` → `Observation 1: Could not find ... Similar: [..., 'Adam Clayton Powell (film)', ...]` → `Thought 2` 读取相似实体建议列表并立即自纠：`Action 2: Search[Adam Clayton Powell (film)]` → 成功确认它是政治家传记而非芬兰摇滚纪录片 → `Finish[The Saimaa Gesture]` `[p.18]`。
   - 示例 5（`Arthur's Magazine` vs `First for Women`）展示跨多实体的比较推理：`Search` 第一个实体拿到 `1844` → `Search` 第二个实体拿到 `1989` → `Thought 3` 做数值比较 `1844 < 1989` → `Finish` `[p.18]`。
2. **FEVER 严格证据推理与克制拒答（`NOT ENOUGH INFO`）** `[p.20-21]`：
   - 示例 3（*“歌曲 Beautiful 于 2003 年登上 Billboard Hot 100 第二名”*）：
     - `Search[Beautiful]` 消歧失败并从相似列表定位 `Beautiful (Christina Aguilera song)` → `Observation 2` 看到专辑 2002 年发行 → `Thought 3` 主动 `Lookup[Billboard Hot 100]` → `Observation 3` 只提到曾达第二名但未提年份 2003 → `Thought 4` 严谨判断 **“未说明是否在 2003 年，无法确认真伪”** → `Finish[NOT ENOUGH INFO]` `[p.21]`。
   - **重要对比**：CoT 若无真实百科页面观察，极易把“2002 发行单曲”顺滑脑补为“2003 打榜第二”从而错判 `SUPPORTS`。

## 二、可复用课程与模拟器设计锚点
- `[p.18]` `Search -> Could not find + Similar 建议 -> Thought 纠偏重搜` 是第 9 课 ReAct 状态机中“**工具报错/模糊匹配后的 Thought 自愈分支**”的经典一手原型。
- `[p.21]` `NOT ENOUGH INFO` 案例演示了工具返回值只包含部分证据时，合格 Agent 应诚实拒答而非脑补缺失年份。
