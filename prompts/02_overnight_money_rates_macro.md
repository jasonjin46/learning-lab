# 过夜提示词（单课版）：《货币、利率与经济机器 · 互动实验室》（`money-rates-macro`）

> 如需与《机器学习与树模型直觉》**在同一个 `/teamwork` 窗口里同步双开**，请直接使用 `prompts/04_parallel_both_macro_and_ml.md`（零冲突、最省心）。  
> 如果只想单独跑这一门课，把 `/Users/jason/Developer/learning-lab` 设为工作区后，新开对话用 **`/teamwork`** 或 **`/goal`** 粘贴下方整段即可。

---

```markdown
请先完整阅读本仓库根目录的 `AGENTS.md`，严格遵守全部五条铁律。你的目标是新增一门零基础金融地基互动课程：`money-rates-macro`（《货币、利率与经济机器 · 互动实验室》）。

【仓库并发安全说明】
- 本仓库 `web/src/courses/registry.ts` 已升级为自动扫描 `./*/index.ts`，你只需在 `web/src/courses/money-rates-macro/index.ts` 导出 `CourseDefinition` 即可自动出现在书架首页，**严禁修改 `registry.ts`、`vite.config.ts` 或其他已有课程（如 `quant-intuition`、`ml-tree-models`）的任何文件**。
- 浏览器真机验收请使用独立端口 `--port 5174`，不要占用 5173 或 5175；跑单测请优先定向运行 `npx vitest run src/courses/money-rates-macro`，最后收尾时再确认全量 `npm test && npm run build`。

【最高原则：书要整本读、报告要整篇看，绝不以偏概全、绝不看个大概】

### 阶段 0：完整资料盘点与公开权威一手文献补全
1. 检查 `sources/money-rates-macro/` 中用户已放入的全部完整书籍与报告。
2. 从合法公开渠道**完整下载以下一手全本原文**落盘到 `sources/money-rates-macro/public_sources/`（严禁只存摘要或二手博客；若某链接不可达请记录原因并替换为等价的官方完整 PDF/文档）：
   - **Bank of England (McLeay, Radia & Thomas, 2014)**：*Money Creation in the Modern Economy* 与 *Money in the Modern Economy: An Introduction*（完整官方 PDF）
   - **OpenStax (Rice University, CC BY 4.0)**：*Principles of Macroeconomics 3e*（完整全本开源大学教材 PDF）
   - **Federal Reserve**：*The Federal Reserve System: Purposes & Functions*（美联储官方完整手册 PDF）
   - **Federal Reserve (2023)**：*Review of the Federal Reserve's Supervision and Regulation of Silicon Valley Bank*（硅谷银行利率与久期危机完整官方调查报告 PDF）
   - **Estrella & Mishkin (NY Fed)**：*The Yield Curve as a Predictor of U.S. Recessions*（完整经典论文 PDF）
3. 若相关经典版权书未放入，请诚实登记到 `sources/money-rates-macro/MISSING_SOURCES.md`，绝不假装读过。

### 阶段 1：无损拆块与 100% 全本通读（硬门禁）
1. 运行 `uv run scripts/ingest_source.py money-rates-macro` 生成 `digests/money-rates-macro/reading_ledger.json`。
2. **逐块 100% 通读全部 chunk，绝不跳读！**（若在 `/teamwork` 下，请并行派多位研究员分书/分章节同时精读）。每块写入 `digests/money-rates-macro/chunks/<doc_id>/chunk_XXXX.md`，包含完整逻辑链、公式与定义、历史案例与数据、反例与边界条件、以及原文页码锚点，并更新台账状态为 `"digested"`。
3. 运行 `uv run scripts/verify_coverage.py money-rates-macro`，必须 100.0% PASS 后方可进入阶段 2。

### 阶段 2：综合底稿与观点分歧报告
在 `digests/money-rates-macro/` 生成：
- `MASTER_KNOWLEDGE_BASE.md`（按主题重组全书与报告知识，精确标注 `[doc_id, p.X]`，区分 `[会计/数学恒等式与央行硬机制]` vs `[实证统计规律]` vs `[学派争议/经验法则]`）
- `CONTROVERSIES_AND_BOUNDARIES.md`（梳理古典/凯恩斯/货币主义/现代银行货币创造等学派分歧、利率传导滞后、收益率曲线误报、以及理论假设在现实危机中的失效边界）

### 阶段 3：开发 10 节《货币、利率与经济机器》互动课与纯数学引擎
在 `web/src/courses/money-rates-macro/` 中严格遵循 `web/src/shell/types.ts` 的 `CourseDefinition` 接口开发完整 10 课（参考 `web/src/courses/quant-intuition/` 的高质量视觉质感与交互规范，全程面向零金融基础读者的大白话讲解 + 可折叠「严谨依据与原书出处」面板 + 每课 3~5 道带直觉解析的情景测验）：
- 第 1 课：钱到底是从哪来的？——央行准备金 vs 商业银行“放贷创币”（模拟器：银行体系资产负债表与货币创造沙盒）
- 第 2 课：通胀、通缩与真实购买力（模拟器：30 年购买力缩水与名义/真实利率对比器）
- 第 3 课：利率——金融世界的“万有引力”（模拟器：利率折现联动台，拖动无风险利率实时看国债、成长股、房产现金流估值变化）
- 第 4 课：央行工具箱——加息、降息、QE 放水、QT 缩表与预期管理（模拟器：央行宏观调控控制台，感受政策滞后与通胀-就业权衡）
- 第 5 课：债券与久期陷阱——为什么“最安全”的国债也能亏 30%？（模拟器：债价-收益率跷跷板 + 2023 硅谷银行爆雷复盘沙盒）
- 第 6 课：收益率曲线与衰退预警（模拟器：收益率曲线形态与倒挂滞后/误报实验室）
- 第 7 课：信用周期——借钱扩张、杠杆繁荣与去杠杆螺旋（模拟器：债务-收入-利率三因素信用周期沙盒）
- 第 8 课：财政政策与赤字——印钱发补贴 vs 借债修路（模拟器：货币 + 财政双引擎对增长与通胀的影响）
- 第 9 课：汇率、美元潮汐与全球流动性（模拟器：美欧/新兴市场利差与资本流动/汇率压力测试）
- 第 10 课：宏观四象限与普通人防坑地图（模拟器：增长×通胀四象限下的股/长债/短债/黄金/现金/加密资产压力测试台）

所有模拟器核心计算抽离到 `web/src/courses/money-rates-macro/math/` 纯 TypeScript 模块，并配齐 `vitest` 单元测试（含精确债券现值/久期、复利通胀、货币乘数与资产负债表恒等式等算例核对）。

### 阶段 4：三重独立审稿闭环 + 浏览器逐课真机验收
按 `AGENTS.md` 完成并落盘：
- `reviews/money-rates-macro/01_fact_check.md`（专业红队核查：对照原书与官方报告逐课核查公式、机制与边界，有错必打回修改）
- `reviews/money-rates-macro/02_pedagogy_review.md`（零基础读者试读：消灭生涩经济学黑话，确保完全没学过金融也能流畅读懂顿悟）
- `reviews/money-rates-macro/03_browser_qa.md`（启动 `cd web && npx vite --host 127.0.0.1 --port 5174`，用内置浏览器打开首页与全部 10 课逐一拖动滑块、测试测验与窄屏排版、核查控制台零报错）

### 最终停机验收标准（全部通过方可结束）
- [ ] `uv run scripts/verify_coverage.py money-rates-macro --full` 返回退出码 0
- [ ] `cd web && npx vitest run src/courses/money-rates-macro` 与全量 `npm test && npm run build` 全部通过
- [ ] 浏览器真机逐课验收全部 10 课通过、零报错
- [ ] 未破坏已有 `quant-intuition` 课程；最终汇总已通读全书/报告清单、总字数、核心修复摘要与启动方式
```
