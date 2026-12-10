# Round 2 零基础读者试读与互动科普审稿报告（`llm-and-agents`）

- **审稿课程**：`llm-and-agents`（《大模型与 AI Agent 底层直觉 · 互动实验室》，共 10 课 / 10 个互动模拟器 / 14 个交互视图与页签 / 40 道情景测验）
- **审稿角色**：Round 2 独立零基础学习者 & 互动科普审稿人（依据 `AGENTS.md` 铁律 5 & V2 标准独立执行）
- **审稿标尺**：站在**聪明但完全零 LLM / Transformer / 机器学习背景的初学者**视角逐课通读——严查**段落 ≤ 4 行（反文字墙）、术语即现即译、无超前概念跳跃、卡内首步引导与正文 100% 对齐、图表轴线清晰可读、真实历史案例与直觉测验完整**，同时严守 Round 1 零事实/数学回退红线（`math/*.ts` 零修改、43/43 单元测试与全部一手文献数字/诚实声明 100% 完好）。
- **审稿范围**：**100% 全量逐行审阅，零抽样**——完整覆盖 `index.ts`、全部 10 课正文与 40 道情景测验（`lesson01.tsx`–`lesson10.tsx`）及全部 10 个互动模拟器组件（`Sim01`–`Sim10`）。
- **最终裁定**：✅ **PASS AFTER REMEDIATION（整改复验全量通过）**
  - 初轮零基础试读共检出并直接修复 **22 项**教学法、术语白话化、文字墙拆分、控件对齐与图表可读性问题（覆盖 `index.ts`、`lesson01`–`lesson10` 及 `Sim01`–`Sim04`、`Sim06`–`Sim10`）；
  - 全部整改完成后经自动化 SSR 全课渲染扫描、段落长度统计、`vitest` 单测与 TypeScript 编译复验：**43 / 43 PASS**、`tsc --noEmit` **0 Errors**、10/10 课程与模拟器 **零 `NaN`/`Infinity`/`undefined` 泄漏、零 `[Doc...]` 括号噪音、0 处超 140 字符长段落**。

---

## 一、零基础读者四维试读标尺与闭环结果

| 审稿维度 | 零基础读者拷问标准 | 复验结果 |
| :--- | :--- | :--- |
| **1. 反文字墙（`≤ 4 行/段`）** | 桌面（~860px 主栏 / 半宽 `.compare-card` 双栏卡片）与手机（390px）视口下，是否存在超 4 行的稠密 `<p>` 段落？ | ✅ **PASS**：初轮检出 `lesson01`、`lesson02`、`lesson03`、`lesson04`、`lesson05`、`lesson07`、`lesson08`、`lesson09`、`lesson10` 中的 10 余处偏长段落或半宽卡片长段，已全部拆分为 2–4 行清爽短段；SSR 全课扫描 `<p>` 最大长度仅 117–139 字符（`>140` 字符段落 **0 处**）。 |
| **2. 零未解释术语与超前引用** | 首次出现的技术缩写与术语（`BPE`、`UUID`、`per-subword PPL`、`MIPS`、`L2`、`BM25`、`BLEU`、`CoT-SC`、`FLOPs`、`Prefill/Decode`、`MMLU/BIG-bench`、`Reranker`、`EM`、`grep/glob`、`FAISS/HNSW`、`Noop`、`SWE-bench`、`Goldilocks`、`Eval`）是否均做到即现即译？ | ✅ **PASS**：全部专业术语与英文缩写已补充通俗中文译注，第 4 课超前出现的 `CoT-SC` 补齐“（第 8 课详拆）”路标，`Sim10` 预算柱条图例 `System/Tools/Retrieved/History/Sub` 已汉化为双语可读标签，`Sim04` 紫线累积概率已补全右侧 `0% / 50% / 100%` 坐标刻度。 |
| **3. 平滑推导与卡内引导** | 正文与模拟器 UI 是否零 `[DocXX]` 括号引用噪音？每个模拟器与页签是否配备「推荐先这样玩：」首步引导且按钮/滑块文案 100% 一致？ | ✅ **PASS**：正文与模拟器 UI 残留 `[Doc...]`/`[Ext-...]` 为 **0 处**（全部一手文献出处完整保存在 `rigorousBasis`）；10/10 模拟器及 `Sim10` 双页签 100% 配备动态「推荐先这样玩：」引导条，正文与引导条按钮名称 100% 精确对齐。 |
| **4. 真实案例与测验直觉** | 是否每课均有具体年份与真实数据案例？40 道测验题（10 × 4）是否全靠直觉情景判断且错项反馈清晰？ | ✅ **PASS**：L01–L10 均配备具体年份与一手实证/工程案例（2013 Word2Vec 到 2024–2025 Anthropic/Strawberry）；40/40 测验均围绕真实工程排雷判断，`optionFeedback` 与 `intuitionExplanation` 通俗易懂、无死记硬背。 |

---

## 二、书架与第 1–10 课逐课审阅与修复台账

| 课次 | 审阅文件 | 初轮试读检出问题 | 修复措施与复验确认 | 终审状态 |
| :---: | :--- | :--- | :--- | :---: |
| **书架** | `index.ts` | `subtitle` 与 `description` 连续出现未加白话注脚的英文专业术语（`BPE`、`Self-Attention`、`KV-Cache`、`RAG`、`CoT`、`ReAct`、`Context Engineering`、`MIPS`、`Poka-yoke ACI`、`Eval`） | 为全部核心术语补上 4–6 字大白话括号译注，零基础读者逛书架即可一眼看懂每课学什么 | ✅ **PASS** |
| **第 1 课** | `lesson01.tsx`<br>`Sim01BpeTokenizer.tsx` | ① 案例中 `UUID` 未解释，且该段落达 164 字符；② 误区段 `单步交叉熵` / `per-subword PPL` 偏学术；③ `Sim01` 引导条按钮名写为「英文主导 UTF-8 字节拆分」，与实际按钮「英文主导词表（中文拆 UTF-8 字节）」不一致 | ① 为 `UUID` 补上“随机编号键值对（如 `a3f9-4b2c...`）”并拆分成两段；② 改写为大白话并补齐 `bits-per-byte` 译注；③ `lesson01` 与 `Sim01` 引导条 100% 对齐实际按钮与滑块名称 | ✅ **PASS** |
| **第 2 课** | `lesson02.tsx`<br>`Sim02EmbeddingSpace.tsx` | ① 半宽 `.compare-card` 两张卡片段落均超 110 字（窄卡内达 5 行）；② Word2Vec/DPR 案例首段长达 195 字符；③ `Sim02` 引导条写「性别偏移权重」，与滑块实际标签「偏移向量权重 (addScale)」不一致 | ① 将两张 `.compare-card` 分别拆成 2 个 2–3 行短段；② 将 2013 Word2Vec 与 2020 DPR/NQ 拆为两段；③ `Sim02` 引导条精确对齐「偏移向量权重 (addScale)」与 `1.00×` | ✅ **PASS** |
| **第 3 课** | `lesson03.tsx`<br>`Sim03SelfAttention.tsx` | ① 半宽 `.compare-card` 内 `√d_k` 与 `Causal Mask` 两段分别达 152 字和 122 字（窄卡 5–7 行）；② 首现 `BLEU` 未解释；③ `Sim03` 引导条开关名简写、右表头写「信息维度」 | ① 将两张 `.compare-card` 各拆为 2 段清爽短文；② 首次出现 `BLEU` 补注“（机器翻译质量标准评分，越高越准）”；③ 对齐开关文字并将表头改为「输出向量各维」 | ✅ **PASS** |
| **第 4 课** | `lesson04.tsx`<br>`Sim04DecodingSampling.tsx` | ① 半宽 `.compare-card` 两段均超 115 字；② 案例提前使用第 8 课才会讲的 `CoT-SC` 未给路标；③ `Sim04` 写「分位骰子 u=...」偏晦涩，且 SVG 图右侧 purple 累积概率曲线缺少右轴刻度数字 | ① 两张 `.compare-card` 均拆为 2 短段；② 为 `CoT-SC` 补注“（思维链自洽投票，第 8 课详拆）”；③ 改为「抽奖分位随机数 u=...」并在 SVG 右侧 `pad.right` 补齐紫色 `0% / 50% / 100%` 坐标刻度 | ✅ **PASS** |
| **第 5 课** | `lesson05.tsx`<br>`Sim05ScalingKvCache.tsx` | ① 半宽 Chinchilla 卡片偏长；② `MMLU`、`BIG-bench`、`FLOPs`、`Loss` 及 `Sim05` 中的 `Prefill` 在正文缺失零基础解释 | ① 拆分 Chinchilla 卡片为两短段；② 补全 `MMLU 综合知识基准`、`BIG-bench 通用推理基准`、`FLOPs（浮点运算总次数）`、`Loss（预测误差）`，并新增 `Prefill（预填充） vs Decode（逐字生成）` 直观对比段 | ✅ **PASS** |
| **第 6 课** | `lesson06.tsx`<br>`Sim06LostInMiddle.tsx` | ① `lesson06` 第 2 节 Step 3 写「切回真实推理」「开启首尾重排」，与按钮全名微偏；② `Reranker` 未解释工作机制；③ `Sim06` 引导条未写完整标签名 | ① 精确对齐「真实多文档推理 (QA)」与「Query-Aware 重排（将核心证据置顶至 #1）」；② 补注 `Reranker` 为“二次精排打分小模型”；③ 同步更新 `Sim06` 引导条按钮名 | ✅ **PASS** |
| **第 7 课** | `lesson07.tsx`<br>`Sim07RagChunking.tsx` | ① 首现 `EM`（`44.5 EM`）未展开定义且该段达 170 字符；② `grep / glob` 与 `FAISS/HNSW` 未译；③ `Sim07` 引导条说「先看下方『文档切片透视图』」，但页面下方未标出该标题 | ① 补注 `EM（Exact Match，逐字精确匹配）` 并拆分为两短段；② 补齐 `grep/glob` 与 `FAISS/HNSW` 白话说明；③ 为透视区补上「文档切片透视图 · 用户提问：…」标题并对齐所有控件名 | ✅ **PASS** |
| **第 8 课** | `lesson08.tsx`<br>`Sim08CotTestTime.tsx` | ① 案例首段（GSM8K + MultiArith）达 164 字符且 `MultiArith` 缺说明；② `few-shot` 未加中文译注；③ `Sim08` 引导条按钮简写、MetricCard 标题带原始公式 `p_step^k` | ① 拆分为两短段并标注「多步算术基准 MultiArith」；② 补全「少样本示例 (few-shot)」；③ 引导条对齐「开启思维链 CoT（先推理、后作答）」，指标卡改为「单步可靠率 / 连乘成功率」 | ✅ **PASS** |
| **第 9 课** | `lesson09.tsx`<br>`Sim09ReactStateMachine.tsx` | ① Step 2/3 未对齐具体开关（遗漏「报错后反思切换路径」）；② 案例首段 158 字且 `SWE-bench` 缺说明、`35.1 EM` 缺提醒；③ `Sim09` 状态标签「模糊无效 Noop」未解释 `Noop` | ① 精确对齐预设与四个开关全名（含「报错后反思切换路径」）；② 拆分为两短段，补齐 `SWE-bench（真实 GitHub 代码修复评测集）`；③ 改为「模糊无效空转 (Noop)」并完善 `Sim09` 引导条 | ✅ **PASS** |
| **第 10 课** | `lesson10.tsx`<br>`Sim10ContextEval.tsx` | ① `Eval`、按钮全名未精准对齐，案例两段分别达 155 / 176 字符；② `Sim10` 双页签共用同一条提示，切到「Eval 过拟合与 pass@k」页签后缺少当页针对性引导；③ 预算进度条图例为全英文 `System / Tools / Retrieved / History/Sub`；④ `Goldilocks` 缺中文翻译 | ① 拆分案例长段并 100% 对齐两页签按钮全名；② 将 `Sim10`「推荐先这样玩：」改为**随 `tab` 动态切换的页签专属首步引导**；③ 图例汉化为 `System 系统提示 / Tools 工具定义 / Retrieved 检索文档 / History/Sub 对话与子代理`；④ 改写为「“金发姑娘”恰当高度（不长不短刚好够用）」 | ✅ **PASS** |

---

## 三、修复后自动化复验实录

### 3.1 Vitest 单元测试 & TypeScript 类型检查（零数学逻辑变更）

```text
$ cd /Users/jason/Developer/learning-lab/web && npx vitest run src/courses/llm-and-agents/
 ✓ src/courses/llm-and-agents/math/__tests__/part2_modules6to10.test.ts (15 tests) 4ms
 ✓ src/courses/llm-and-agents/math/__tests__/part1_modules1to5.test.ts (17 tests) 5ms
 ✓ src/courses/llm-and-agents/math/__tests__/challenges.test.ts (11 tests) 6ms
 Test Files  3 passed (3)
      Tests  43 passed (43)

$ cd /Users/jason/Developer/learning-lab/web && npx tsc --noEmit
 (exit code 0 — 0 TypeScript errors)
```

### 3.2 SSR 全课渲染扫描（`renderToStaticMarkup`）实测

对全部 10 课 `lesson.renderBody()` 与内置 `Sim01`–`Sim10` 组件执行服务端静态渲染全量扫描：
- **`NaN` / `Infinity` / `undefined` 泄漏**：**0 处**
- **正面正文与模拟器 UI 内嵌 `[Doc...]` / `[Ext-...]` 引用噪音**：**0 处**
- **卡内「推荐先这样玩：」引导覆盖率**：**10 / 10 模拟器（含 `Sim10` 双页签动态引导）= 100%**
- **全课 `<p>` 段落长度分布（解码 HTML 实体后）**：

```text
lesson-01-bpe-tokenization           | <p> count: 17 | max len: 117 | >140 chars: 0
lesson-02-embedding-space            | <p> count: 18 | max len: 123 | >140 chars: 0
lesson-03-self-attention             | <p> count: 14 | max len: 120 | >140 chars: 0
lesson-04-decoding-sampling          | <p> count: 13 | max len: 130 | >140 chars: 0
lesson-05-scaling-kv-cache           | <p> count: 15 | max len: 139 | >140 chars: 0
lesson-06-lost-in-middle-rescue      | <p> count: 12 | max len: 124 | >140 chars: 0
lesson-07-rag-split-sentence-repair  | <p> count: 18 | max len: 126 | >140 chars: 0
lesson-08-cot-self-consistency-budget| <p> count: 11 | max len: 125 | >140 chars: 0
lesson-09-react-guardrails-loop      | <p> count: 12 | max len: 136 | >140 chars: 0
lesson-10-context-engineering-eval   | <p> count: 12 | max len: 137 | >140 chars: 0
```

---

## 四、Round 2 终审签字

- **最终结论**：✅ **Round 2 Zero-Background Pedagogy Review — PASS AFTER REMEDIATION**。
- `llm-and-agents` 现已达成「零 AI/ML 背景读者读得顺、术语即现即译、段落清爽（≤ 4 行）、全模拟器与多页签均具准确首步引导、图表轴线清晰、Round 1 数学引擎与来源诚实零回退」的精品课程标准，批准进入 **Round 3 三端浏览器真机逐课实测验收（`03_browser_qa.md`）**。
