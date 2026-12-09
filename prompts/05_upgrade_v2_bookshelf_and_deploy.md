# Batch 0 过夜提示词：升级 V2 精品线上书架 + 现有 3 门课闯关化精修 + GitHub Pages 自动上线

> **先跑这一份！** 把学院外壳、交互组件、已有 3 门课（30 节）和线上书架一次性抬升到 **V2 精品标准**，后面的 5 门新课直接享受全部 V2 基础设施。  
> **用法**：打开 `/Users/jason/Developer/learning-lab` 作为工作区，新开对话输入 **`/teamwork`**，复制下方整段发送即可。

---

```markdown
请先完整阅读本仓库根目录的 `AGENTS.md`（已更新为 V2 精品课程与线上书架标准）以及 `web/src/` 现有实现。

本次 `/teamwork` 任务有 3 大目标，要求打磨到接近 Brilliant.org / Apple 级互动阅读体验，且绝不破坏现有 3 门课（`money-rates-macro`、`quant-intuition`、`ml-tree-models`）的数学严谨性与全部 127 项已有单测：

### 目标 1：把 `web/src/shell/` 升级为「V2 线上精品书架」
请在不引入后端数据库、保持 `base: './'` 纯静态可部署的前提下，完成以下系统级升级：
1. **Hash 路由与浏览器历史支持**：将页面导航升级为干净的 Hash 路由（如 `#/`、`#/course/<slug>/<lessonId>`、`#/mistakes`），确保部署到 GitHub Pages 或任意静态托管后，刷新页面、收藏单课链接、浏览器前进/后退永远零 404。
2. **书架升级为「学习路线图 + 分类筛选」**：
   - 在 `CourseDefinition`（`web/src/shell/types.ts`）扩展向后兼容的可选元数据：`level?: '101 基础地基' | '201 核心实战' | '301 硬核进阶'`、`category?: string`、`prerequisites?: string[]`、`recommendedOrder?: number`、`concepts?: Array<{ term: string; summary: string; lessonId: string }>`。
   - 为已有的 3 门课补全上述元数据，并在 `HomePage.tsx` 提供：**① 推荐学习路线视图 / 书架卡片视图切换**；**② 按难度/分类筛选**；**③ 总体学习进度统计与“继续上次阅读”置顶入口**。
3. **全局 `Cmd+K` / `Ctrl+K` 概念词典与课程检索**：
   - 在顶栏增加搜索入口并支持快捷键 `Cmd+K` / `Ctrl+K` 唤出模态搜索框，支持跨全部已安装课程实时搜索：课程名、课时标题、核心概念词条（如“久期”“DSR”“Leaf-wise”“凯利公式”）、以及严谨依据条目标题；点击结果直达对应课时。
4. **护眼纸张 / 夜间暗色双主题切换**：
   - 精心设计 `theme.css` 的浅色（温暖纸张工作室风）与暗色（低眩光深空墨纸风）两套完整 CSS 变量，确保所有 SVG 图表、坐标轴、滑块、卡片、测验选项、代码块与对比框在暗色模式下同样高对比度、无刺眼白底块；主题偏好持久化到 `localStorage`。
5. **PWA 手机/iPad 主屏体验 + 跨设备进度备份 + 集中错题复习室**：
   - 为 `web/` 添加标准的 `manifest.webmanifest`、干净的矢量应用图标（SVG/PNG）与移动端 `<meta>` 标签，让 iPhone/iPad Safari“添加到主屏幕”后像原生 App 一样全屏运行。
   - 增加**学习进度导出/导入 JSON**功能（方便手机、iPad、Mac 之间随时手动迁移进度）以及专门的**「错题重刷室」**视图（汇总所有课程做错过的题目，可逐题重做并在答对后移出错题本）。
6. **通用「闯关挑战卡片」组件 `web/src/shell/ui/ChallengeCard.tsx`**：
   - 打造一个精致、复用的 V2 核心交互组件：展示挑战任务目标、当前实时达标状态（未达标时给温和方向提示；达成目标瞬间触发庆祝反馈 + 解锁「通关顿悟总结」+ 记录到 `localStorage` 已通关挑战计数），供现有 3 门课和未来所有新课直接复用。

### 目标 2：把现有 3 门旗舰课（30 节）升级到 V2 交互水准（并行 3 小队精修）
严禁改动已有数学核心结果的正确性（全部 127 项单测必须继续 100% 通过，并可补充新单测），按课程拆成 3 个并行小队同时精修：
- **小队 A（`money-rates-macro`）**、**小队 B（`quant-intuition`）**、**小队 C（`ml-tree-models`）**：
  1. **给每课的 10 个核心模拟器全部接入 `ChallengeCard` 引导式闯关挑战**（例如：调久期与现金帮硅谷银行躲过加息 400bp；在纯随机噪声中亲手制造出高夏普假圣杯并见证样本外崩盘；调正则化旋钮在低信噪比金融数据上击败激进过拟合树），确保每个通关条件由真实数学函数自动判定，且**真能通过合理操作达成**（写自动化测试验证每个闯关目标都存在可解参数组合！）。
  2. **反文字墙精修 + 补充概念词条**：检查全部 30 课正文，将超过 4~5 行的闷长段落拆解为呼吸感更强的短段落、对照卡片或要点列表，并为每门课填满 15~25 个高频核心概念词条接入 `Cmd+K` 全局检索。
  3. **图表与移动端触控精修**：确保所有 SVG 图表在 390px 手机屏下不裁切、不叠字、滑块易于手指拖动。

### 目标 3：配好零运维「GitHub Pages 线上书架」自动发布
1. 在仓库根目录创建 `.github/workflows/deploy-pages.yml`：每次推送到 `main` 分支（或手动触发 `workflow_dispatch`）时，自动在 `web/` 执行 `npm ci && npm test && npm run build`，并将 `web/dist` 发布到 GitHub Pages（使用官方 `actions/configure-pages`、`actions/upload-pages-artifact`、`actions/deploy-pages`）。
2. 在仓库根目录写一份极简明了的 `DEPLOY.md`（中文大白话，3 步讲清怎么把本仓库推到 GitHub 并打开 Settings → Pages → Source: GitHub Actions，从此每次跑完新课 `git push` 1 分钟自动更新线上书架）。

### 阶段 4：三端浏览器真机全量验收（`reviews/v2-bookshelf-upgrade/03_browser_qa.md`）
启动 `cd web && npm run dev`，用内置浏览器依次在 **1440×900 桌面端、768×1024 iPad 端、390×844 手机端** 以及 **亮色 + 暗色双主题** 下实测验收：
- 书架首页（路线图/卡片切换、筛选、来源台账展开）、`Cmd+K` 全局检索跳转、Hash 刷新防 404、错题重刷室、进度导出/导入；
- 三门课的闯关挑战（每门至少实操通关 3 个代表性挑战验证自动判定生效）、以及 30 课整体无白屏、无横向滚动条、无布局错位、控制台零报错/零警告。
- 发现任何视觉或交互问题必须当场修复并复验，完整落盘验收报告至 `reviews/v2-bookshelf-upgrade/03_browser_qa.md`。

### 最终停机验收标准（全部通过才允许结束）
- [ ] `cd web && npm test` 全部单元测试（含原有 127 项 + 新增闯关可解性/Shell 逻辑测试）100% 通过
- [ ] `cd web && npm run build` 生产构建零错误通过
- [ ] `uv run scripts/verify_coverage.py money-rates-macro --full`、`quant-intuition --full`、`ml-tree-models --full` 全部保持 PASS
- [ ] `.github/workflows/deploy-pages.yml` 与 `DEPLOY.md` 就绪且 YAML 语法无误
- [ ] 三端（390px / 768px / 1440px）与亮/暗双主题浏览器真机验收全部通过、零控制台报错
- [ ] 最终给出清晰交付总结（V2 新增能力清单、30 个闯关挑战清单、三端 QA 修复记录，以及推送到 GitHub Pages 上线的 3 步命令）
```
