# Round 3 三端双主题真机浏览器全量验收报告 — `llm-and-agents`

> 验收对象：《大模型与 AI Agent 底层直觉 · 互动实验室》（`llm-and-agents`，10 节互动课 + 10 个纯 TS 算法/状态机模拟器 + 10 个 `ChallengeCard` 闯关 + 20 条全局检索概念词条）
> 验收环境：Vite 本地服务 `http://127.0.0.1:5173/`，内置真机 WebView 浏览器
> 视口与主题矩阵：**1440×900（桌面）** / **768×1024（iPad）** / **390×844（手机）** × **浅色护眼纸张 / 深色深空墨纸**
> 最终结论：**PASS AFTER REMEDIATION（全部 10 课与 10/10 闯关实操通关，修复 4 项 SVG 重叠/弧线触字/React 控制台警告/测验 Markdown 外露并完成复验，控制台 0 报错 / 0 警告 / 网络 0 失败 / 横向 0 溢出）**

---

## 一、7 门课书架融合与全局 `Cmd+K` 检索验收（原有 5 门课零回归）

1. **7 门课排序与筛选（`#/`）**：`llm-and-agents` 按 `recommendedOrder: 8` 正确注册展示，点击 `201 核心实战` 精准筛选出 2 门课（`quant-intuition`、`llm-and-agents`），分类 `大模型与 AI Agent` 精准命中 1 门课。
2. **来源台账诚实展开（`查验通读来源`）**：核对 9 份一手原论文与 Anthropic 官方工程报告、35/35 分块 100% 覆盖标记及 `MISSING_SOURCES.md` 诚实声明（4 本未入库版权教材与 `[Ext-CS-Standard]` 标准公式标注）。
3. **全局 `Cmd+K` 新课词条检索**：搜索 `"KV-Cache"`、`"ReAct"`、`"中间迷失"` 均实时返回精准概念词条与课时直达入口，Hash 路由刷新零 404。

---

## 二、全部 10 个 `ChallengeCard` 真机实操通关验收（10 / 10 PASS）

全部 10 课均从默认未通关状态通过真实交互控件与步进动画自动解锁 `挑战已通关` 与「通关顿悟总结」：

| 课次 | 课时路由 (`lessonId`) | 实操交互动作与关键验证 | 验收结果 |
| :--- | :--- | :--- | :--- |
| L01 | `lesson-01-bpe-tokenization` | 切换多语种词表（关闭 CJK 字节膨胀）并将 `mergeSteps` 调至 `4`；展开 `严谨依据与原书出处`，验证测验 Q1 错→对闭环及「再次尝试」重置恢复 `mergeSteps=10` | **PASS** |
| L02 | `lesson-02-embedding-space` | 开启 L2 向量单位化、切至 `Cosine` 相似度、保持 `king − man + woman` (`addScale=1.0`)，命中 `queen` 第 1 名并校验 `L2² = 2 − 2cos(θ)` | **PASS** |
| L03 | `lesson-03-self-attention` | 保持高维 `d_k=512`，依次开启 `1/√d_k` 缩放与因果掩码（Causal Mask），未来泄漏清零且 Softmax 梯度峰值恢复 | **PASS** |
| L04 | `lesson-04-decoding-sampling` | 调至平衡核采样参数（`temperature=0.45`、`topK=4`、`topP=0.85`），兼顾低尾风险与表达多样性 | **PASS** |
| L05 | `lesson-05-scaling-kv-cache` | 保持 `32K` 上下文与 `batch=8`，调配 Chinchilla `50B / 1000B`（1:20）、开启 `GQA=8` 与 `INT4` 量化突破显存墙 | **PASS** |
| L06 | `lesson-06-lost-in-middle-rescue` | 保持 `multi-doc-qa` 真实任务，裁剪文档至 `6` 篇并开启 `Query-Aware` 边缘重排，召回率跃过闭卷线与 `78.0%` 目标线 | **PASS** |
| L07 | `lesson-07-rag-split-sentence-repair` | 切换按句切分（`sentence`）、设 `chunkSize=130`、`overlap=30`、`hybridAlpha=0.45`、`topK=2` 修复断句与混合召回 | **PASS** |
| L08 | `lesson-08-cot-self-consistency-budget` | 选 `120B` 模型开启 `CoT`、设多数表决 `M=7` (`T=0.7`) 并启用外挂计算器工具，兼顾高准确率与 Token 预算 | **PASS** |
| L09 | `lesson-09-react-guardrails-loop` | 设 `maxSteps=6`，开启 Schema 校验、重复动作熔断器、Poka-yoke ACI 与反思切换路径，并实测步进播放动画 | **PASS** |
| L10 | `lesson-10-context-engineering-eval` | 架构页签选 `Sub-agent 上下文隔离` + 开启 `Compaction + JiT` 与 `1.5K` 浓缩摘要（占用压至 `54.7%`）；Eval 页签开启独立留出集与语义裁判，设 `10` 轮调优与 `pass@3`；展开 `严谨依据` 并验证测验 Q1 错→对闭环 | **PASS** |

- **跨刷新持久化**：返回 `#/` 刷新页面后，`llm-and-agents` 准确显示 `闯关 10/10`，全站总览统计持久化显示 `已通关挑战 20 / 70`。

---

## 三、三端视口 × 亮暗双主题全量巡检矩阵

| 视口与主题 | 覆盖课时 | 渲染与 `ChallengeCard` | 页面/表格横向溢出 | 侧栏抽屉收起态 | 手机滑块热区 (`390px`) | 控制台报错 / 警告 / 失败请求 |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `1440×900` 浅色 | L01–L10 (10/10) | 10/10 非空、10/10 闯关卡 | 0 (`htmlW=1440`) | N/A | N/A | 0 / 0 / 0 |
| `1440×900` 暗色 | L01–L10 (10/10) | 10/10 非空、0 刺眼白块 | 0 (`htmlW=1440`) | N/A | N/A | 0 / 0 / 0 |
| `768×1024` 暗色 | L01–L10 (10/10) | 10/10 非空、10/10 闯关卡 | 0 (`htmlW=768`) | 10/10 完全隐藏 | N/A | 0 / 0 / 0 |
| `390×844` 浅色 | L01–L10 (10/10) | 10/10 非空、矩阵表局部滚动 | 0 (`htmlW=390`) | 10/10 完全隐藏 | 全部 `36px` | 0 / 0 / 0 |
| `390×844` 暗色 | L01–L10 (10/10) | 10/10 非空、暗色对比度清晰 | 0 (`htmlW=390`) | 10/10 完全隐藏 | 全部 `36px` | 0 / 0 / 0 |

---

## 四、实测发现的问题、源码修复与复验闭环

| # | 发现位置 | 实测问题现象 | 根因与修复文件 | 复验结果 |
| :--- | :--- | :--- | :--- | :--- |
| 1 | `L02` 2D 语义向量空间 SVG（全视口） | `"transformer"` 与 `"attention"` 坐标邻近完全叠字；`"love"`、`"hate"` 与 `"反义高余弦 0.91"` 在中心点三层重叠（4 组重叠） | 在 `web/src/courses/llm-and-agents/components/Sim02EmbeddingSpace.tsx` 为邻近词配置独立方位偏移（`transformer` 上、`attention` 下、`love` 上、`hate` 下、`monarch`/`duke` 左）并为 `"反义高余弦 0.91"` 增加右侧引线与主题底托 `<rect>` | **PASS**：`1440×900` 暗色与 `390×844` 暗色复验均为 `overlaps: 0`、`clipped: 0`，截图锐利清晰 |
| 2 | `L09` ReAct 轨迹卡片（延及 `L10` 控制台） | 交互更新状态时控制台触发 React 开发警告：`Updating a style property during rerender (border) when a conflicting property is set (borderLeftWidth)` | 在 `web/src/courses/llm-and-agents/components/Sim09ReactStateMachine.tsx` 消除 `border` 简写与 `borderLeftWidth` 混用，改用 `borderStyle` + `borderColor` + `borderWidth: '1px 1px 1px 4px'` | **PASS**：L09 步进与 L10 切换架构/Eval 页签全流程实测 **0 控制台报错、0 React 警告** |
| 3 | `L05`、`L08`、`L09`、`L10` 测验题纯文本 | `QuizCard` 按纯文本渲染，题干/选项中残余原始 Markdown 符号（`**Sub-agent**`、`**Poka-yoke...**` 及反引号 `` `p = 0.6` `` 等 8 处） | 清理 `lesson05.tsx`、`lesson08.tsx`、`lesson09.tsx`、`lesson10.tsx` 测验字符串中的全部原始 `**` 与反引号 | **PASS**：L09 与 L10 `.quiz-wrapper` 复验 `**` 与反引号计数均为 `0` |
| 4 | `L03` 注意力连线图（`390×844` 手机端） | 权重百分比标签（`"6.2%"`、`"93.8%"`）位于词元框上方，与连线弧底微触碰 | 在 `web/src/courses/llm-and-agents/components/Sim03SelfAttention.tsx` 将百分比标签移至词元框正下方（`tokenY + 35`）并扩展画布高度至 `188` | **PASS**：`390×844` 暗色/浅色下百分比与上方弧线彻底分离，`overlaps: 0` |

---

## 五、最终签署

- 单测回归：`cd web && npm test` **24/24 文件 / 361/361 用例 PASS**（含本课 51/51、全站 70 课渲染冒烟及全部已有 5 门课零回归）。
- 生产构建：`cd web && npm run build`（1,832 模块，0 错误 / 0 警告）。
- 结论：**`llm-and-agents` Round 3 三端双主题真机浏览器全量验收 PASS。**
