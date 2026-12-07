# 第一门课过夜提示词：《量化与交易直觉 · 互动实验室》

## 使用前准备（1 分钟）
1. 在 Antigravity 中把 `/Users/jason/Developer/learning-lab` 打开为当前工作区（Workspace）。
2. **如果你手头有想让它完整通读的 PDF / EPUB 电子书或完整报告**（例如《Advances in Financial Machine Learning》《Systematic Trading》《Quantitative Trading》等），先直接拖进 `sources/quant-intuition/` 文件夹里；**如果暂时没有，直接跳过这步也行**，下面的提示词会自动去下载完整的公开权威学术论文 PDF 与交易所官方完整规则文档，同样 100% 逐页通读。
3. 新开一个对话，输入 **`/teamwork`**（推荐：多 Agent 分工并行通读、写课、红队核查、小白试读、浏览器验收，烧得更透、质量最高）或 **`/goal`**（单主线通宵死磕），然后把下方分隔线内的提示词**整段复制发送**即可去睡觉。

---

```markdown
请先完整阅读本仓库根目录的 `AGENTS.md`，严格遵守其中全部五条铁律。你的目标是完成本学院的第一门旗舰互动课程：`quant-intuition`（《量化与交易直觉 · 互动实验室》），并同步搭建好可扩展的统一互动学院网页骨架 `web/`。

【最高原则：书要整本读、报告要整篇看，绝不以偏概全、绝不看个大概】
严禁跳读、抽读、只看摘要或目录就写课！所有进入课程的知识必须有完整原文依据、边界条件与反例；所有互动模拟器必须由真实数学引擎与自动化单元测试保证准确；所有页面必须经浏览器真实打开操作验收。

请严格按以下 5 个阶段依次推进（若使用 /teamwork，请合理拆分研究员、底稿整合、前端与数学引擎开发、红队核查、小白试读、浏览器 QA 等角色并行协作，但必须严守阶段门禁）：

### 阶段 0：完整资料盘点与公开权威一手文献补全
1. 检查 `sources/quant-intuition/` 中用户已放入的全部完整书籍（PDF/EPUB）和报告。
2. 无论用户是否已放入书籍，都请额外从合法公开渠道**完整下载以下一手原文（整篇完整落盘到 `sources/quant-intuition/public_papers/`，严禁只存摘要或二手博客）**作为基础权威锚点（若个别链接暂时不可达，请记录原因并替换为等价的公开完整学术论文/官方规范）：
   - Bailey & López de Prado (2014): *The Deflated Sharpe Ratio*（完整论文 PDF，SSRN / arXiv / davidhbailey.com 等公开完整版）
   - Bailey, Borwein, López de Prado & Zhu (2015): *The Probability of Backtest Overfitting*（完整论文 PDF）
   - Bailey et al. (2014): *Pseudo-Mathematics and Financial Charlatanism: The Effects of Backtest Overfitting on Out-of-Sample Performance*（完整论文 PDF）
   - Edward O. Thorp: *The Kelly Criterion in Blackjack, Sports Betting, and the Stock Market*（完整论文 PDF）
   - Binance USDⓈ-M 永续合约官方完整规则文档（标记价格、强平计算、维持保证金档位、资金费率机制——完整保存为 Markdown/HTML）
3. 严禁绕过付费墙或抓取盗版；若领域经典版权教材（如 López de Prado《AFML》、Rob Carver《Systematic Trading》、Ernest Chan《Quantitative Trading》）不在 `sources/quant-intuition/` 中，请诚实登记到 `sources/quant-intuition/MISSING_SOURCES.md` 供我后续补充，绝不假装读过。

### 阶段 1：无损拆块与 100% 全本通读（硬门禁）
1. 运行 `uv run scripts/ingest_source.py quant-intuition`，将 `sources/quant-intuition/` 下的每一本书与每一份完整报告无损拆块并生成 `digests/quant-intuition/reading_ledger.json`。
2. **逐块 100% 通读所有 chunk，一个不漏！** 每读完一个 chunk，写入对应的 `digests/quant-intuition/chunks/<doc_id>/chunk_XXXX.md`，内容必须扎实完整：
   - 完整论点与推导逻辑链（保留作者完整论证，不只抄一句标题）
   - 全部数学公式、变量含义与成立前提
   - 实证数据、图表关键结论与具体案例
   - **反例、失效边界条件、现实摩擦与常见误读**
   - 精确的原文位置锚点（如 `[p.14-17]`、`[L120-L240]`）
   并在 `reading_ledger.json` 将该 chunk 状态更新为 `"digested"`。
3. 运行 `uv run scripts/verify_coverage.py quant-intuition`。**必须返回退出码 0（100.0% PASS）后，才允许进入阶段 2！**

### 阶段 2：综合知识底稿与观点分歧报告
基于 100% 精读的 `chunks/`，在 `digests/quant-intuition/` 生成两份高质量、不片面的完整参考报告：
1. `MASTER_KNOWLEDGE_BASE.md`：按量化核心主题重组全部知识，每条核心结论、公式、案例均标注精确出处 `[doc_id, p.X]`，并清晰区分：`[数学定理/交易所硬规则]` vs `[实证统计规律]` vs `[实战经验法则]`。
2. `CONTROVERSIES_AND_BOUNDARIES.md`：专门汇总不同文献之间的分歧观点、理论假设在真实市场（尤其加密 24/7 高波动、肥尾、滑点与杠杆场景）下的失效边界与常见误区，防止读者产生片面认知。

### 阶段 3：搭建统一互动学院 `web/` + 开发 10 节《量化与交易直觉》互动课
1. 在 `web/` 使用 Vite + React + TypeScript + Vitest 搭建统一互动学习平台外壳（`web/src/shell/`）与插拔式课程注册表（`web/src/courses/registry.ts`），支持：
   - 书架首页（展示已安装课程、总学习进度、课程来源覆盖率徽章）
   - 课程阅读页（清晰优雅的书卷/实验室排版风格、章节侧边栏、本地 `localStorage` 进度与错题记录）
   - 可折叠展开的「严谨依据与原书出处」组件（正面保持轻松大白话，展开即可查阅严格公式、前提边界与原书页码出处）
2. 完整开发 `web/src/courses/quant-intuition/` 的 **10 节互动课**（面向零量化基础读者，全程大白话 + 真实数学模拟器 + 真实踩坑案例 + 每课 3~5 道带直觉解析的情景测验）：
   - 第 1 课：胜率 vs 盈亏比（模拟器：蒙特卡洛随机交易 100 条资金曲线对比）
   - 第 2 课：回撤的数学陷阱与波动率拖累（模拟器：回撤修复与波动率复利损耗器）
   - 第 3 课：杠杆与爆仓线——全仓、逐仓、标记价格与插针（模拟器：永续合约杠杆与强平沙盒）
   - 第 4 课：隐形杀手——手续费、滑点与资金费率（模拟器：成本开关解剖“圣杯曲线”）
   - 第 5 课：给策略做体检——夏普、最大回撤与肥尾陷阱（模拟器：盲测资金曲线与收益分布诊断台）
   - 第 6 课：策略最爱骗你的事——过拟合、未来函数与多重检验/DSR（模拟器：纯随机噪声造假圣杯 → 揭晓未来行情现原形 + 试错次数对 DSR 的惩罚）
   - 第 7 课：怎么科学考试——样本内/外、滚动 Walk-Forward 与盲考污染（模拟器：时间轴切分与偷看污染演示）
   - 第 8 课：押多大仓位——凯利公式、半凯利与波动率目标（模拟器：不同仓位倍数 500 局生死对比实验）
   - 第 9 课：策略家族图谱——趋势跟踪、震荡回归与低相关性组合（模拟器：多行情切换与多策略相关性拼盘实验）
   - 第 10 课：防线与生死线——风控护栏、单日止损、回撤降级与只减不加（模拟器：黑天鹅与断网场景下的风控驾驶舱）
3. **模拟器数学引擎与单测**：所有模拟与指标计算逻辑必须写在 `web/src/courses/quant-intuition/math/` 纯 TypeScript 模块中，并配有完整的 `vitest` 单元测试（标准算例、交易所公式核对、边界条件检验），执行 `npm test` 必须 100% 通过。

### 阶段 4：三重独立审稿闭环 + 浏览器逐课真机验收（严禁走过场）
1. **专业红队 Fact-Check**（写入 `reviews/quant-intuition/01_fact_check.md`）：逐课对照 `MASTER_KNOWLEDGE_BASE.md`、`CONTROVERSIES_AND_BOUNDARIES.md` 与 `math/` 源码，严查公式错误、以偏概全、忽略前提条件、以及“文字说的结论与模拟器跑出来的曲线不一致”的问题；**发现问题立即打回修改并二次复核**，完整记录发现与修复清单。
2. **零基础小白试读**（写入 `reviews/quant-intuition/02_pedagogy_review.md`）：站在完全没学过量化的读者视角逐课通读，清理所有未解释的专业黑话、晦涩长句、跳跃推导和死记硬背式烂题，打回润色直到每课都能流畅读懂、玩完模拟器就顿悟。
3. **浏览器真实上手验收**（写入 `reviews/quant-intuition/03_browser_qa.md`）：启动 `cd web && npm run dev`，使用内置浏览器逐一打开首页和全部 10 节课，真实拖动每个模拟器滑块、点击按钮、展开出处面板、提交测验，检查桌面端与窄屏布局美感以及控制台零报错/零警告；有瑕疵立即修复并复测。

### 最终停机验收标准（以下 6 条必须全部通过才可结束任务）
- [ ] `uv run scripts/verify_coverage.py quant-intuition --full` 返回退出码 0（100% 全本通读 + 知识底稿 + 分歧报告 + 三份审稿报告全部达标）
- [ ] `cd web && npm test` 全部单元测试 100% 通过
- [ ] `cd web && npm run build` 生产构建零错误通过
- [ ] 浏览器真机逐课验收全部 10 课通过，无布局错位、无白屏、无控制台报错
- [ ] 所有引用来源诚实可追溯，未提供全本的版权书已如实记录于 `MISSING_SOURCES.md`
- [ ] 在最终回复中给出：已完整通读的书/报告清单与总字数、核心发现与审稿修复摘要、以及本地启动浏览的命令
```
