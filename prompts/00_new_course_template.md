# 通用新课程过夜提示词模板

以后你想往 `/Users/jason/Developer/learning-lab` 里加任何一门新课（比如期权入门、AI Agent 原理、概率统计、宏观投资、音乐乐理等）：
1. 把该主题的完整 PDF / EPUB 电子书和完整报告放到 `sources/<course-slug>/`；
2. 替换下方模板里的 `【...】` 占位符；
3. 在本目录工作区新开对话，配合 **`/teamwork`** 或 **`/goal`** 粘贴发送即可。

---

```markdown
请先完整阅读根目录的 `AGENTS.md`，严格遵守全部五条铁律。现在请在 `learning-lab` 中新增一门完整的互动课程，并注册到现有的 `web/src/courses/registry.ts` 中（严禁破坏已有课程）。

- 课程标识（slug）：`【例如：options-101】`
- 课程名称：`【例如：期权与衍生品直觉 · 互动实验室】`
- 学习者背景：`【例如：零基础，懂一点基础买卖股票/加密货币，不想一开始就被复杂数学劝退】`
- 期望课时数：`【例如：8~10 课】`

【最高原则：书要整本读、报告要整篇看，绝不以偏概全、绝不看个大概】

### 阶段 0：资料盘点与公开完整文献补全
1. 盘点 `sources/【course-slug】/` 中我已放入的全部完整书籍与报告。
2. 如需补充公开权威来源（arXiv/SSRN 完整论文 PDF、官方文档完整版、开源全本教材），请先将**整篇完整文档**合法落盘到 `sources/【course-slug】/`；严禁靠搜索摘要拼凑，严禁抓取盗版；未提供的经典版权书如实记入 `sources/【course-slug】/MISSING_SOURCES.md`。

### 阶段 1：无损拆块与 100% 全本通读（硬门禁）
1. 运行 `uv run scripts/ingest_source.py 【course-slug】` 生成 `digests/【course-slug】/reading_ledger.json`。
2. 逐块 100% 通读每一个 chunk，写入 `digests/【course-slug】/chunks/<doc_id>/chunk_XXXX.md`（完整逻辑链、公式与前提、数据案例、反例与边界条件、原文页码锚点），更新台账状态为 `"digested"`。
3. 运行 `uv run scripts/verify_coverage.py 【course-slug】` 必须 100% PASS 后才允许进入下一阶段。

### 阶段 2：综合底稿与分歧边界报告
在 `digests/【course-slug】/` 生成：
- `MASTER_KNOWLEDGE_BASE.md`（全量重组知识体系，带精确来源锚点，区分定理/规则 vs 实证规律 vs 经验法则）
- `CONTROVERSIES_AND_BOUNDARIES.md`（不同作者/报告分歧、适用边界、反例与常见误区）

### 阶段 3：互动网页课程开发与数学单测
1. 在 `web/src/courses/【course-slug】/` 开发全部课时并注册到 `web/src/courses/registry.ts`。
2. 每课必须包含：通俗大白话讲解 + 1~2 个可动手操作的真实互动模拟器（核心计算抽离到 `math/` 并配齐 `vitest` 单测）+ 真实案例 + 3~5 道情景测验 + 可折叠的「严谨依据与原书出处」面板。

### 阶段 4：三重独立审稿闭环 + 浏览器真机验收
按 `AGENTS.md` 完成并落盘：
- `reviews/【course-slug】/01_fact_check.md`（专业红队核查，有错必打回修改）
- `reviews/【course-slug】/02_pedagogy_review.md`（零基础试读润色，消灭黑话与跳跃）
- `reviews/【course-slug】/03_browser_qa.md`（启动 `web/` 用内置浏览器逐课操作测试与视觉验收）

### 最终停机验收标准（全部通过才允许结束）
- [ ] `uv run scripts/verify_coverage.py 【course-slug】 --full` 返回退出码 0
- [ ] `cd web && npm test && npm run build` 全部通过（且已有课程无回归）
- [ ] 浏览器逐课真机验收全部通过、零报错
```
