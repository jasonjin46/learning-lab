# R4 三端双主题浏览器全量验收报告（V2 精品书架升级与 30 课互动精修）

> **验收结论**：**100% PASS** — 全部 3 种视口（`1440×900` 桌面、`768×1024` iPad、`390×844` 手机）× 亮/暗双主题（Light `Warm Paper Studio` / Dark `Low-Glare Deep Space Ink Paper`）均通过真实浏览器全量实测。实测过程中发现的 **9 项视觉、响应式与移动端触控缺陷** 已全部完成定向修复并重新复验通过。

---

## 1. 验收范围与测试环境

- **本地服务地址**：`http://127.0.0.1:5173/`（`Vite v6.4.6`）
- **实测视口矩阵**：
  - 桌面端：`1440×900`
  - 平板端：`768×1024`（iPad）
  - 移动端：`390×844`（Phone）
- **主题覆盖**：
  - 浅色主题：Light（`Warm Paper Studio`）
  - 暗色主题：Dark（`Low-Glare Deep Space Ink Paper`）
- **运行时健康指标**：
  - 浏览器控制台错误（Console Errors）：`0`
  - 失败网络请求（Failed Network Requests，`status >= 400`）：`0`

---

## 2. Shell V2 核心功能实测验收

| 验收项目 | 实测交互路径与观察结果 | 状态 |
| --- | --- | --- |
| **学习路线图 / 书架视图切换** | 书架首页切换「路线图」与「书架卡片」两种视图模式，课程阶梯、先修关系与卡片布局正常渲染 | PASS |
| **难度与学科筛选** | 难度筛选（`101` / `201` / `301`）与学科分类筛选联动正常，筛选结果与清空重置准确 | PASS |
| **原著来源台账展开/收起** | 各课程完整来源台账面板可正常展开与收起，显示分块数量与 100% 通读覆盖信息 | PASS |
| **亮/暗双主题切换与持久化** | 切换 Light / Dark 主题即时生效，`localStorage` 持久化保存，刷新页面无白屏闪烁 | PASS |
| **全局 `Cmd+K` / `Ctrl+K` 检索** | 快捷键与顶栏按钮均可打开检索弹窗；实测检索 `"久期"`、`"DSR"`、`"Leaf-wise"`、`"凯利公式"` 均精准命中对应概念与课时并可直达跳转 | PASS |
| **Hash 路由刷新防 404** | 在 `#/course/...` 与 `#/mistakes` 路由下执行浏览器强制刷新，零 404、直接恢复对应课程/课时与错题室状态 | PASS |
| **浏览器前进 / 后退历史栈** | 跨首页、课程页、错题重刷室跳转后，浏览器 Back / Forward 按钮可正确沿历史栈切换视图 | PASS |
| **置顶「继续上次阅读」CTA** | 访问课程课时后返回首页，顶部置顶「继续上次阅读」入口准确锚定最近阅读课程与课时并一键跳转 | PASS |
| **错题采集与重刷室闭环** | 测验答错自动记录至错题本 -> 进入 `#/mistakes` 原地重做答对 -> 原位切换为绿色 `"已攻克，移出错题本"` 反馈态并同步移出错题本 | PASS |
| **学习进度导出 / 复制 / 智能合并导入** | 触发 JSON 备份导出下载、一键复制到剪贴板，以及通过智能合并（Smart Merge）导入备份并保持状态确定性 | PASS |

---

## 3. 9/9 代表性 `ChallengeCard` 真实浏览器通关实测

在真实浏览器中对 3 门旗舰课程各选取 3 课代表性闯关挑战进行交互调节与通关触发验证，通关记录经刷新页面后依然稳定持久化（首页/侧栏总计显示 **`已通关挑战 9 / 30`**）：

| 课程 (`slug`) | 实测通关课时 | 实测通关计数 | 刷新持久化 | 状态 |
| --- | --- | --- | --- | --- |
| `money-rates-macro` | L05、L08、L10 | `3 / 10` | 通过 | PASS |
| `quant-intuition` | L05、L06、L10 | `3 / 10` | 通过 | PASS |
| `ml-tree-models` | L07、L08、L10 | `3 / 10` | 通过 | PASS |
| **全站汇总** | **9 个代表性闯关任务** | **`已通关挑战 9 / 30`** | **通过** | **PASS** |

---

## 4. 30 课全量逐课巡检（3 视口 × 双主题）

覆盖 `money-rates-macro`（L01–L10）、`quant-intuition`（L01–L10）、`ml-tree-models`（L01–L10）全部 30 课，在 `1440×900`、`768×1024`、`390×844` 与 Light / Dark 主题下完成巡检：

| 巡检硬指标 | 实测结果 |
| --- | --- |
| 正常渲染非白屏课时数 | `30 / 30` |
| `<ChallengeCard />` 存在与可见性 | `30 / 30` |
| React 运行时报错数 | `0` |
| 页面级横向溢出（`scrollWidth > clientWidth`） | `0` |
| SVG 视口裁剪溢出 | `0` |
| SVG `<text>` 与 `<text>` 重叠 | `0` |
| 暗色主题下刺眼纯白卡片残留 | `0` |

---

## 5. 发现、修复与复验的 9 项缺陷清单

在实测巡检中定位到以下 9 项视觉、响应式与触控体验缺陷，已全部协调 M1–M3 完成定向修复并经三端双主题复验 **100% PASS**：

1. **浅色主题 Hero 光晕层叠发白（`HomePage.tsx`、`theme.css`）**
   - **问题**：Light 主题下 Hero 背景光泽/光晕层遮罩导致文字对比与纸张质感发灰发白。
   - **修复**：调整层级 `z-index` 与 `--hero-glow-1` / `--hero-glow-2` 主题变量，恢复清晰对比与暖纸质感并复验通过。
2. **`768×1024` 平板端顶栏拥挤挤压（`theme.css`）**
   - **问题**：768px 宽度下顶栏状态徽章与快捷键提示挤压品牌标题空间。
   - **修复**：在 `< 1080px` 隐藏 `.topbar-status-badge`、`< 960px` 隐藏 `.topbar-kbd`，并为 `.brand-title` / `.brand-sub` 增加省略号截断（`ellipsis`），复验顶栏布局清爽不换行。
3. **首页「继续上次阅读」徽章拉伸与 `"立即继续 →"` 两行折行（`HomePage.tsx`、`theme.css`）**
   - **问题**：置顶恢复阅读卡片内标签发生横向拉伸，右侧 `"立即继续 →"` 按钮文本折成两行。
   - **修复**：为徽章应用 `inline-flex; width: fit-content`，为操作按钮应用 `white-space: nowrap; flex-shrink: 0`，复验单行对齐正常。
4. **`390×844` 移动端检索弹窗页脚 `"共索引 218 条目"` 折行（`SearchModal.tsx`、`theme.css`）**
   - **问题**：390px 窄屏下 SearchModal 底部统计文案被迫折行。
   - **修复**：为 `.search-footer-count` 增加 `white-space: nowrap; flex-shrink: 0`，复验单行完整展示。
5. **`money-rates-macro` L06 图表 A `4.50%` 标注碰撞及 L04 / L06 图表 B 暗色模式浅底胶囊（`Sim06YieldCurveProbit.tsx`、`Sim04CentralBankToolbox.tsx`）**
   - **问题**：L06 图表 A 利率曲线与 `4.50%` 标尺杆存在文字碰撞；L06 图表 B 与 L04 图表提示胶囊在暗色模式下残留浅色硬编码底色。
   - **修复**：增加智能对侧避让偏移（smart opposite-side offset），并将标注胶囊背景统一切换为 `var(--chart-surface)` / `var(--bg-subtle)` 主题变量，暗色模式复验无刺眼浅底与叠字。
6. **`quant-intuition` L08 右侧 SVG 标签压线及 390px 对比表静默截断（`Sim08KellyVolTarget.tsx`）**
   - **问题**：L08 右侧终端曲线标注文字穿过折线；390px 移动端对比表格存在无提示右侧横向截断。
   - **修复**：为 SVG 标签添加 `var(--bg-surface)` 圆角背景衬底 `<rect>`；为对比表格增加 `"左右滑动对比全列 →"` 滑动提示与首列粘性固定（sticky first column），复验清晰可读。
7. **移动端 `.slider-input` 仅 `8px` 触控热区过窄（`theme.css`）**
   - **问题**：手机端滑块垂直可点热区仅 `8px`，手指拖动体验不佳。
   - **修复**：将 `.slider-input` 垂直触控热区扩至 `36px`，内部保留 `6px–8px` 视觉轨道并垂直居中 `18px/22px` 滑块圆钮，复验拖动顺畅。
8. **`768×1024` 首页 `.home-dashboard` / `.home-stats-strip` / `.resume-pinned-card` 右边缘裁切（`theme.css`）**
   - **问题**：768px 视口下首页仪表盘、统计条与置顶恢复阅读卡片出现右侧边界轻微裁切。
   - **修复**：补充 `min-width: 0` 与 `minmax(0, 1fr)` 网格轨道约束；复验截屏（`final_step_205.png`）左右边距对称 `24px`，`htmlWidth=768`，所有卡片右边界 `right <= 744 <= 768`。
9. **`390×844` SearchModal 输入框占位符右侧轻微裁切（`SearchModal.tsx`）**
   - **问题**：390px 窄屏下搜索框过长 placeholder 在 `243.81px` 输入框内右侧被裁切。
   - **修复**：精简占位符文案为 `"搜索课程或概念（如 久期、DSR）"`，复验完整显示于 `243.81px` 输入框内且 `htmlWidth=390` 无溢出。

---

## 6. 终态自动化工程门禁联动结果

本报告落盘时同步复核全库自动化测试、静态构建与 100% 原著覆盖率门禁（全部退出码 `0`）：

- `cd web && npm test`：**10 个测试文件 / 173 项单元测试 100% PASS**
- `cd web && npm run build`：**`tsc -b && vite build` 零错误通过**
- `uv run scripts/verify_coverage.py money-rates-macro --full`：**133/133 chunks (100.0%) [PASS]**
- `uv run scripts/verify_coverage.py quant-intuition --full`：**46/46 chunks (100.0%) [PASS]**
- `uv run scripts/verify_coverage.py ml-tree-models --full`：**90/90 chunks (100.0%) [PASS]**
