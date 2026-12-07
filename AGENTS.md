# Learning Lab（个人互动学院）项目规则

> 目标：打造一套可持续扩展的个人互动学习平台。每一门课都建立在**完整通读原著与完整报告**的严谨底稿之上，用**通俗大白话 + 真实数学驱动的互动模拟器**讲透直觉——书要整本读，报告要整篇看，绝不以偏概全、绝不看个大概。

---

## 五条铁律（所有 Agent 必须严格遵守）

### 铁律 1：全本无损通读，100% 覆盖门禁（严禁跳读与抽读）
1. 任何一门课在开写课程内容前，必须先对 `sources/<course-slug>/` 中的**全部完整资料**执行无损拆块与台账登记：
   ```bash
   uv run scripts/ingest_source.py <course-slug>
   ```
   该脚本会提取每份 PDF / EPUB / Markdown / HTML / TXT 文档的完整文本与目录，并在 `digests/<course-slug>/reading_ledger.json` 中登记**每一个分块（chunk）**的页码范围、字数和 SHA-256 指纹。
2. Agent **必须逐块 100% 通读全部 chunk**，严禁只读目录/前言/结论、严禁抽样浏览、严禁跳过章节。
3. 每通读完一个 chunk，必须在 `digests/<course-slug>/chunks/<doc_id>/chunk_XXXX.md` 写出扎实精读笔记，必须包含：
   - 本块核心论点与完整逻辑链（保留作者推理过程，不止写一句结论）
   - 涉及的全部数学公式、符号定义与**成立前提/假设**
   - 关键图表、实证数据、历史案例与具体数字
   - **边界条件、反例、局限性与常见误区**（防止以偏概全）
   - 精确的原文位置锚点（如 `[p.42-45]` 或 `[Ch.3 §3.2]`）
   - 读完后在 `reading_ledger.json` 将对应条目更新为 `"status": "digested"`。
4. **硬门禁**：在运行以下脚本返回 **退出码 0（100% PASS）** 之前，**禁止进入课程开发阶段，更禁止宣布完成**：
   ```bash
   uv run scripts/verify_coverage.py <course-slug>
   ```

### 铁律 2：来源绝对诚实（绝不把摘要冒充全书）
1. 只有真正落盘在 `sources/<course-slug>/` 且经 `verify_coverage.py` 核验 100% 通读过的完整书籍、完整论文、完整行业/官方报告，才允许列为“已完整通读来源”。
2. **禁止**用搜索结果片段、知乎/博客二手书评冒充读过全书；**禁止**绕过付费墙或违规下载盗版内容。
3. 若需要补充公开权威文献（例如 arXiv 完整论文 PDF、官方完整技术/交易所规则文档、CC/开源全本教材），必须先将**整篇完整文档**下载保存至 `sources/<course-slug>/`，再走同一套 `ingest_source.py` → 100% 逐块通读 → `verify_coverage.py` 流程。
4. 若某本领域经典书受版权限制且用户尚未放入 `sources/<course-slug>/`，须如实记录在 `sources/<course-slug>/MISSING_SOURCES.md`（说明推荐原因与建议关注章节），由用户日后自行放入；严禁假装读过。

### 铁律 3：先产「完整知识底稿」，再做「大白话互动网页课」
每门课必须完整产出两层成果，不可跳过底稿直接写网页：
1. **完整精读与综合知识底稿**（`digests/<course-slug>/`）：
   - `chunks/`：全部书籍与报告的逐块完整精读（100% 覆盖）
   - `MASTER_KNOWLEDGE_BASE.md`：跨资料整合的结构化知识体系，每条核心结论均带精确出处 `[doc_id, p.X]`，明确标注性质（`数学定理/硬规则` vs `实证统计规律` vs `实战经验法则`）
   - `CONTROVERSIES_AND_BOUNDARIES.md`：汇总不同作者/报告之间的分歧点、假设失效场景与现实约束，确保不片面、不洗脑
2. **互动网页课程**（`web/src/courses/<course-slug>/`）：
   - 面向学习者的正面内容必须用**通俗大白话 + 清晰直觉比喻 + 循序渐进的引导**来写；
   - 每课必须提供可折叠展开的**「严谨依据与原书出处」**面板，让想深挖的读者能一键追溯到公式前提、边界条件和原书页码；
   - 每课至少包含 **1~2 个真正可动手探索的互动模拟器** + **真实踩坑案例** + **3~5 道情景判断测验**（做错必须给出直觉级解释，不考死记硬背）。

### 铁律 4：模拟器零造假——纯数学引擎 + 自动化单元测试
1. 互动网页中所有数值模拟、收益曲线、风险指标、概率分布、规则计算，必须抽离至纯 TypeScript 计算模块 `web/src/courses/<course-slug>/math/`，严禁在 UI 组件里硬编码假曲线糊弄动画。
2. 每个核心数学模块必须配有 `vitest` 单元测试（含标准算例校验、边界极端值测试、单调性/守恒性检验），所有测试 100% 通过。

### 铁律 5：三重独立审稿闭环 + 浏览器逐课真机验收
课程构建完成后，必须按顺序执行 3 轮独立审查并将过程与修复记录落盘至 `reviews/<course-slug>/`：
1. `01_fact_check.md`（专业红队核查）：对照 `digests/<course-slug>/` 逐课核查公式、前提条件、边界反例、以及“文案表述 vs 模拟器代码实际结果”是否一致；发现任何错误、夸大或以偏概全，**必须打回修改并复检**。
2. `02_pedagogy_review.md`（零基础读者试读）：站在第一次接触该领域的读者视角逐课通读，清理未解释的术语、过长枯燥段落、跳跃式推导，把每个难点改写成“一看就懂、一拖滑块就顿悟”。
3. `03_browser_qa.md`（浏览器实测验收）：启动 `web/` 本地服务，真实打开每一课页面，操作每一个滑块、按钮、模式开关与测验题，检查桌面端与窄屏布局、视觉美感以及控制台零报错/零警告；发现问题修复后重新复验。

---

## 目录结构规范

```text
learning-lab/
├── AGENTS.md                        # 本文件：项目宪法与质量门禁
├── CLAUDE.md                        # 引用 AGENTS.md（多工具共用）
├── README.md                        # 使用说明
├── scripts/
│   ├── ingest_source.py             # 无损拆块脚本（PDF/EPUB/MD/HTML/TXT -> reading_ledger.json）
│   └── verify_coverage.py           # 100% 全本通读硬门禁校验脚本
├── sources/                         # 原始完整书籍、论文与报告（按课程建子目录）
│   └── <course-slug>/
├── digests/                         # 100% 逐块精读底稿 + 综合知识库 + 分歧与边界报告
│   └── <course-slug>/
│       ├── reading_ledger.json      # 覆盖率台账（由 ingest_source.py 生成）
│       ├── chunks/<doc_id>/         # 逐块精读笔记
│       ├── MASTER_KNOWLEDGE_BASE.md
│       └── CONTROVERSIES_AND_BOUNDARIES.md
├── reviews/                         # 三重独立审稿与浏览器验收记录
│   └── <course-slug>/
│       ├── 01_fact_check.md
│       ├── 02_pedagogy_review.md
│       └── 03_browser_qa.md
├── prompts/                         # 可直接复制使用的过夜开课提示词模板
└── web/                             # 统一互动学院 Web App（Vite + React + TS + Vitest）
    └── src/
        ├── shell/                   # 统一书架首页、课程导航、进度存储、通用 UI 组件
        └── courses/
            ├── registry.ts          # 课程注册表（插拔式扩展新课）
            └── <course-slug>/
                ├── math/            # 纯数学/模拟引擎 + vitest 单测
                ├── components/      # 本课专属互动模拟器
                └── lessons/         # 逐课内容、测验与出处折叠卡片
```

---

## 网页视觉与架构约定（`web/`）
- **技术栈**：Vite + React + TypeScript + Tailwind CSS（或干净 CSS 变量体系）+ Vitest；本地 `npm run dev` 一键打开，`npm run build` 可产出离线静态站点，**不依赖后端数据库**（学习进度与错题记录存 `localStorage`）。
- **设计审美**：追求 **Explorable Explanation（互动科普长文）+ Brilliant.org** 的清晰阅读体验——克制优雅的纸张/工作室质感配色、充足留白、精致清晰的交互控件与实时图表、优秀的中文排版（行高、段落节奏、视觉层级），拒绝廉价炫光或杂乱后台表格风。
- **模块化扩展**：未来新增课程只需在 `web/src/courses/<new-slug>/` 新建目录并在 `registry.ts` 注册，绝不破坏已有课程。
