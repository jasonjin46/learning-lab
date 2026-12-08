# 同步双开过夜提示词（最推荐 · 零冲突 · 超烧 Token）

**用法**：在 Antigravity 中把 `/Users/jason/Developer/learning-lab` 设为工作区，新开一个对话输入 **`/teamwork`**，直接把下方整段提示词复制发送！  
Coordinator 会自动拉起 **Track A（《货币、利率与经济机器》）** 和 **Track B（《机器学习与树模型直觉（LightGBM 专精）》）** 两组并行小队同时啃完整本免费经典教材 + 央行/开创性原论文、分别开发 10 节互动课、三重审稿、最后统一验收构建——**全程零文件冲突、零 git 合并麻烦，醒来书架直接从 1 门课变成 3 门旗舰互动课！**

---

```markdown
请先完整阅读本仓库根目录的 `AGENTS.md`，严格遵守全部五条铁律。

本次 `/teamwork` 任务要求你作为总协调者，**同步并行**完成两门全新旗舰互动课程，挂接到本学院现有的 `web/` 平台中（`web/src/courses/registry.ts` 已支持自动扫描 `./*/index.ts`，两门课各自独立目录，完全不互相覆盖，且绝不破坏已完成的 `quant-intuition` 课程）：

- **Track A（金融基础总地基）**：`money-rates-macro` —《货币、利率与经济机器 · 互动实验室》（10 课），详细课程规格与书单见 `prompts/02_overnight_money_rates_macro.md`
- **Track B（ML 与 LightGBM 专精）**：`ml-tree-models` —《机器学习与树模型直觉（LightGBM 专精）· 互动实验室》（10 课），详细课程规格与书单见 `prompts/03_overnight_ml_tree_models.md`

【最高原则：书要整本读、报告和论文要整篇看，绝不以偏概全、绝不看个大概】
严禁跳读、抽读、只看目录或摘要！两门课都必须先完整下载合法公开的一手完整教材/官方报告/原始论文 PDF（或结合我已放入 `sources/` 的文件），100% 逐块通读并通过 `verify_coverage.py` 硬门禁后，再汇总知识底稿与分歧报告，再开发纯 TypeScript 真实数学引擎 + 10 节互动课，最后全部走完三重独立审稿与浏览器真机验收。

### 并行编排与协作纪律
1. **严格目录隔离**：
   - Track A 只能写入 `sources/money-rates-macro/`、`digests/money-rates-macro/`、`reviews/money-rates-macro/`、`web/src/courses/money-rates-macro/`。
   - Track B 只能写入 `sources/ml-tree-models/`、`digests/ml-tree-models/`、`reviews/ml-tree-models/`、`web/src/courses/ml-tree-models/`。
   - 严禁修改 `web/src/courses/registry.ts`、`web/vite.config.ts`、`web/src/shell/`（除非由总协调者确认确实必要且不破坏既有功能）以及 `web/src/courses/quant-intuition/`。
2. **双线并行阶段推进**：
   - **第一波并行（资料落盘 + 100% 全本通读）**：Track A 与 Track B 各自按 `prompts/02_overnight_money_rates_macro.md` 和 `prompts/03_overnight_ml_tree_models.md` 的阶段 0–1 完整下载一手全本资料、运行 `uv run scripts/ingest_source.py <slug>`，并拆分多位研究员并行逐块 100% 通读（尤其 Track B 包含斯坦福 600+ 页完整免费教材 ISLR v2 + 4 篇开创性论文，Track A 包含 OpenStax 完整宏观教材 + 英格兰银行/美联储官方报告，务必 100% 读完每一块！）。两边各自必须跑通 `uv run scripts/verify_coverage.py <slug>` 达到 `100.0% PASS`！
   - **第二波并行（知识底稿 + 分歧报告 + 互动课开发与单测）**：两边各自产出 `MASTER_KNOWLEDGE_BASE.md` 与 `CONTROVERSIES_AND_BOUNDARIES.md`，并按 `web/src/shell/types.ts` 开发 10 节互动课 + 纯数学引擎 `math/` + `vitest` 单元测试（开发期间各自定向跑 `npx vitest run src/courses/<slug>`，互不干扰）。
   - **第三波并行（红队 Fact-Check + 零基础小白试读）**：两门课分别由独立视角完成 `01_fact_check.md` 和 `02_pedagogy_review.md`，发现公式偏差、以偏概全、文字与模拟器不一致、或生涩术语，必须打回各自开发成员修改并复核。
   - **第四波统一收口（全量构建 + 浏览器全量真机验收）**：待两门课开发与文本审稿均完成后，由总协调者统一运行 `cd web && npm test && npm run build` 确认三门课（`money-rates-macro`、`quant-intuition`、`ml-tree-models`）全部零错误构建；随后启动本地 dev 服务，使用内置浏览器逐一验收书架首页以及新上的两门课全部 20 节课（真实拖动所有滑块、测试测验、核查窄屏布局与控制台零报错），分别落盘 `reviews/money-rates-macro/03_browser_qa.md` 和 `reviews/ml-tree-models/03_browser_qa.md`，发现问题修复后重新复验。

### 最终停机验收标准（以下全部通过才可结束）
- [ ] `uv run scripts/verify_coverage.py money-rates-macro --full` 返回退出码 0
- [ ] `uv run scripts/verify_coverage.py ml-tree-models --full` 返回退出码 0
- [ ] `cd web && npm test` 全量测试（含原有 `quant-intuition` + 两门新课）100% 通过
- [ ] `cd web && npm run build` 生产构建零错误通过
- [ ] 浏览器真机验收书架首页（3 门课并列展示）及两门新课全部 20 课通过、零报错
- [ ] 最终给出清晰交付总表：两门课各自 100% 通读的全本教材/报告清单与总字数、分块数、单测数量、红队与小白审稿关键修复摘要、以及本地启动浏览命令
```
