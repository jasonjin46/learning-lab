# Round 1 独立专业红队事实与数学核查报告（`llm-and-agents`）

> **审稿角色**：Round 1 Independent Red-Team Fact-Checker（依据 `AGENTS.md` 铁律 1–5 独立执行）  
> **核查对象**：`web/src/courses/llm-and-agents/` 全量 35 个文件（`index.ts`、10 篇完整课程与 40 道测验题、10 个互动模拟器组件、11 个纯数学与状态机/挑战引擎文件、3 套单元测试套件）  
> **对照底稿**：  
> - `digests/llm-and-agents/MASTER_KNOWLEDGE_BASE.md`（Lessons 01–10 跨文献综合知识底稿）  
> - `digests/llm-and-agents/CONTROVERSIES_AND_BOUNDARIES.md`（Long-Context vs RAG、Prompt 脆弱性、Multi-Agent 陷阱、幻觉边界与 Eval 过拟合四大争议报告）  
> - `digests/llm-and-agents/reading_ledger.json`（核验 9 份 100% 通读来源、`35 / 35 chunks`、`653,608` 字符、`194` 页 PDF + `428` 行 HTML）  
> - `sources/llm-and-agents/MISSING_SOURCES.md`（4 部未入库商业/教材著作及 5 项标准 CS/LLM 外部定义边界声明）  
> **最终裁定**：✅ **PASS AFTER REMEDIATION（修复复验全量通过）**  
> **问题统计**：P0（致命事实/公式/来源造假）**0 项**｜P1（实质文献统计口径、页面总数与 UI-vs-引擎数值冲突）**5 项（全部修复并复验）**｜P2（滑块步长网格对齐与小数精度）**3 项（全部修复并复验）**  
> **自动化复验**：`cd web && npx vitest run src/courses/llm-and-agents/` **43 / 43 PASS**（3 套测试文件全过）；`npx tsc --noEmit` 在 `src/courses/llm-and-agents/` 目录下 **0 Errors**；`uv run scripts/verify_coverage.py llm-and-agents` **35/35 chunks PASS (exit 0)**。

---

## 1. 审稿范围与四维红队核查方法

本次独立红队审查坚持 **100% 全量文件逐行核验，零抽样**，按四个维度交叉比对：

1. **来源诚实与台账对账（`AGENTS.md` 铁律 2）**：对 `web/src/courses/llm-and-agents/` 全目录执行关键词扫描，核查是否存在将未入库著作（Jay Alammar & Maarten Grootendorst《Hands-On Large Language Models》、Sebastian Raschka《Build a Large Language Model (From Scratch)》、Chip Huyen《AI Engineering》、Jurafsky & Martin《Speech and Language Processing》）冒充已通读来源的行为，并核验未单篇入库子专题（BPE Gage/Sennrich、Word2Vec Mikolov、Top-P Holtzman、KV-Cache/GQA Shazeer/Ainslie/Pope、Self-Consistency、pass@k）的 `[Ext-CS-Standard]` 诚实标注；精确核对 `index.ts` 中 `sourceInfo` 与 `reading_ledger.json`、`MISSING_SOURCES.md` 的整数级一致性。
2. **一手文献实证数字与理论边界交叉核验**：逐课比对 Vaswani et al. (2017)（`h=8, d_k=64`, `25.8` vs `24.9` vs `25.4` BLEU, Label Smoothing `4.67 → 4.92` PPL / `25.3 → 25.8` BLEU）、Kaplan et al. (2020) vs Hoffmann et al. (2022) Chinchilla（`6ND`、`L(N,D)` 参数风险分解、Gopher 280B vs Chinchilla 70B MMLU `60.0%` vs `67.6%`、BIG-bench `54.4%` vs `65.1%`、~20 tokens/param）、Lewis et al. (2020) RAG（NQ `44.5 EM`、Table 6 NQ `44.0` vs `31.8`、FEVER `FVR-3` `74.5` vs `75.1`、`FVR-2` `90.6` vs `91.6`）、Wei et al. (2022) CoT（PaLM 540B GSM8K `17.9% → 56.9%`、`<10B` 负涌现、三组消融）、Yao et al. (2023) ReAct（HotpotQA 幻觉 `56%` vs `0%`、`>7 步` `0.84%`、FEVER `>5 步` `1.33%`、EM 误杀 `28%–29%`）、Liu et al. (2023) Lost in the Middle（20 篇 QA U 型曲线 `75.8% → 53.8% → 63.2%` vs 闭卷 `56.1%`、30 篇中段 `50.5%`）、Anthropic Engineering (2024–2025)（Workflow vs Agent、Poka-yoke 绝对路径、Compaction/JiT、Sub-agent `1,000–2,000` tokens 隔离）。
3. **程序化「正文 vs 模拟器 vs 数学引擎 vs 测验」全量交叉验算**：使用 `esbuild` 打包运行独立 TypeScript 校验脚本（事后已清理全部临时文件），直接调用 `math/*.ts` 导出函数，复算 L01–L10 全部默认困境态（确认均 `isSolved === false`）、全部预设通关方案、UI 显示阈值与文本描述、以及全部 40 道测验题的数学严谨性与选项覆盖。
4. **元数据与类型完整性审计**：核验 `concepts` 词条数量（20 条，符合 15–25 条规范）及 `lessonId` 合法性、全部 `rigorousBasis` 的 `EpistemicKind` 字面量合法性、全部 40 道测验题的 `correctIndex` 与 `optionFeedback` 索引覆盖度，以及零 `NaN`/`Infinity` 字符串泄漏。

---

## 2. 来源诚实、台账核对与元数据审计

| 核查项 | 检索关键字 / 核验对象 | 核查结果 | 证据锚点 |
|---|---|---|---|
| 未入库商业书籍零伪造引用 | `Alammar / Grootendorst / Raschka / Chip Huyen / Jurafsky / Martin / Hands-On / From Scratch / AI Engineering / Speech and Language` | ✅ PASS（零伪造） | 仅出现在 `index.ts:223`（`missingNote` 诚实声明），全课无任何伪造页码或已读宣称 |
| `[Ext-CS-Standard]` 外部定义诚实标注 | `Gage / Sennrich / Mikolov / Holtzman / Shazeer / Ainslie / Pope` 及 Self-Consistency / pass@k | ✅ PASS | 分别在 `lesson01.tsx:118`、`lesson02.tsx:107`、`lesson04.tsx:104`、`lesson05.tsx:120`、`lesson08.tsx:141`、`lesson10.tsx:150` 明确标注 `[Ext-CS-Standard]` |
| `sourceInfo` 台账整数对账 | `index.ts:168-224` vs `reading_ledger.json` | ✅ PASS（修复 **`LLM-FC-01`** 后精确闭合） | `totalSources = 9`、`totalChunks = 35`（`verify_coverage.py` 100% PASS）、`totalSourceChars = 653,608`（9 篇求和严格相等）、7 份 PDF 共 `194` 页、2 份 HTML 共 `428` 行 |
| 元数据、认识论标签与 40 题测验 | `index.ts` + `lesson01.tsx`–`lesson10.tsx` | ✅ PASS | `concepts = 20` 条（`lessonId` 全部有效）；全部 `rigorousBasis` 的 `kind` 均属合法 `EpistemicKind`；40 道题的 `correctIndex` 与其余 3 个错项 `optionFeedback` 键 100% 匹配 |
| 10 个默认困境与通关路径 | `DEFAULT_L01_DILEMMA`..`DEFAULT_L10_DILEMMA` | ✅ PASS | 10/10 默认态 `isSolved === false`、无 `NaN`/`Infinity` 泄漏；10/10 预设通关方案均可真实达成 `isSolved === true` |

---

## 3. 逐课全量核查总表（Lessons 01–10 · 100% 覆盖）

| 课次 | 数学引擎文件 | 互动模拟器组件 | 正文 / 严谨依据 / 4 测验 | 核心基准数字与引擎程序化核验 | 检出问题与处置 |
|---|---|---|---|---|---|
| **L01** | `bpeTokenizer.ts` | `Sim01BpeTokenizer.tsx` | 4/4 测验自洽；Vaswani 37k、Kaplan 1.4/4.3、Liu +43.8%、LaMDA Friedman 准确 | 默认态 `1/3` 可见 `r`、`3.00 tok/字` (`isSolved=false`)；多语浅合并 / `char-split` 均通关 | ✅ 零缺陷通过 |
| **L02** | `embeddingSpace.ts` | `Sim02EmbeddingSpace.tsx` | 4/4 测验精确；DPR 768d、MIPS/L2 等价误差 `<1e-9` | 默认态 `Top1=monarch` (`queen` #6, `cos=0.297`)；单位化+`addScale=1` 命中 `queen` 第 1 名；`love/hate` 高余弦 `>0.8` | 修复 **`LLM-FC-02` (P1)** |
| **L03** | `selfAttention.ts` | `Sim03SelfAttention.tsx` | 4/4 测验精确；Vaswani `h=8, d_k=64, 25.8/24.9/25.4` 与 `O(n²d)` 精确 | 默认 `d_k=512` 无缩放无掩码：`meanMaxWeight=0.88`, `jacobian=0.092`, `hasFutureLeak=true`；开启缩放+掩码通关 | ✅ 零缺陷通过 |
| **L04** | `decodingSampling.ts` | `Sim04DecodingSampling.tsx` | 4/4 测验精确；Label Smoothing `4.67→4.92 / 25.3→25.8`、CoT-SC `29.4→33.4` 准确 | 默认 `T=1.75`：`factualMass=63.8%`、`hallucinationTailRisk=17.04%`、`entropy=2.54`；`factual-qa` 预设通关，Greedy 预设因缺多样性拦截 | 修复 **`LLM-FC-03` (P1)** |
| **L05** | `scalingKvCache.ts` | `Sim05ScalingKvCache.tsx` | 4/4 测验精确；Chinchilla `L(N,D)`、`6ND`、Gopher vs Chinchilla `60.0%/67.6%` 准确 | 默认 280B MHA FP16 32K batch=8：权重 `521.54 GB` + KV `640.00 GB` = `1161.54 GB` (OOM)；`50B FP8` / `70B INT4` + GQA-8 通关 | 修复 **`LLM-FC-06` (P2)** |
| **L06** | `longContextRecall.ts` | `Sim06LostInMiddle.tsx` | 4/4 测验精确；Liu 2023 `75.8% / 53.8% / 63.2% / 56.1% / 50.5%` 与 Context Rot 吻合 | 默认 30 篇第 15 位：`46.9%` (`<56.1%`)；20 篇校准曲线 Pos1 `75.80%`、Pos10 `54.09%`、Pos20 `63.20%`；`numDocs=6`+置顶 `>=78%` 通关 | ✅ 零缺陷通过 |
| **L07** | `ragChunking.ts` | `Sim07RagChunking.tsx` | 4/4 测验精确；RAG `626M`、NQ `44.5 EM`、Jeopardy `42.7% vs 7.1%`、热更新 `70%/68%` 准确 | 语料实长 `273` 字；默认 55 字硬切撕裂 `X9-Pro` 与 `34.8%` (`Recall@K=0%`)；句界对齐+Hybrid `α=0.45` `Recall=100%` 通关 | 修复 **`LLM-FC-04` (P1)** |
| **L08** | `cotTestTimeCompute.ts` | `Sim08CotTestTime.tsx` | 4/4 测验精确；Wei 2022 GSM8K `17.9%→56.9%`、MultiArith `42.2%→94.7%`、LaMDA calc `14.3%→17.8%` 准确 | 默认 120B 6 步直接答：`23.13%` (`338 tok`)；7B 小模型开 CoT `8.16%→0.13%`；`120B, M=7, T=0.65, calc` 得 `98.8%` (`2231 tok`) 通关 | 修复 **`LLM-FC-05` (P1)**、**`LLM-FC-07` (P2)** |
| **L09** | `reactStateMachine.ts` | `Sim09ReactStateMachine.tsx` | 4/4 测验精确；HotpotQA 幻觉 `56% vs 0%`、ALFWorld `71% vs 37%`、`>7步 0.84%` 准确 | 默认无护栏：15 步死循环 `infinite-loop-timeout` (`3900 tok`)；只开熔断 3 步 `fallback-abort`；全护栏+Poka-yoke 4 步通关 | ✅ 零缺陷通过 |
| **L10** | `contextEval.ts` | `Sim10ContextEval.tsx` | 4/4 测验精确；Anthropic 5 Workflows、Sub-agent `1–2K tok`、EM 误杀 `28%–29%`、`pass@k` 准确 | 默认态占用 `35,500/32,000 = 110.94%`、留出集 `21.7%`（落差 `70.7`）；`clean-subagent` 占用 `24.6%`、留出集 `89.0%`（落差 `1.0`）通关 | 修复 **`LLM-FC-08` (P2)** |

---

## 4. 全量问题台账与修复复验记录（共 8 项：0 P0 · 5 P1 · 3 P2）

### P0 级（致命事实错误 / 伪造来源 / 核心公式反向）
> **无（0 项）**。9 份公开文献 100% 逐块通读台账与字符数完全吻合，未发现任何虚构未读书籍引用或核心数学公式错误；注：Wei et al. (2022) PaLM 540B 在 GSM8K 的 CoT 基准数值经原论文 Table 2 (`p.21`) 复核确为 `17.9% → 56.9%`（课程代码与底稿一致无误）。

---

### P1 级（实质文献口径、台账整数与 UI-vs-引擎冲突 — 共 5 项，已全部修复并复验）

#### `[LLM-FC-01 · P1]` `index.ts:174` 原始 PDF 总页数误写为 `226+ 页`（实际 `194 页`）
- **位置**：`web/src/courses/llm-and-agents/index.ts:174`
- **核查证据**：对照 `digests/llm-and-agents/reading_ledger.json`，7 份 PDF 的实际页数之和为 `15 + 30 + 36 + 19 + 43 + 33 + 18 = 194` 页，2 份 HTML 为 `236 + 192 = 428` 行。原 `summaryLabel` 误写作 `226+ 页与 428 行官方文档`。
- **修复与复验**：已精准修正为 `（194 页论文与 428 行官方文档 / 35/35 分块）`，与 `reading_ledger.json` 整数级一致。

#### `[LLM-FC-02 · P1]` 第 2 课 `lesson02.tsx:79, 123` 将 Lewis (2020) Table 6 的 `FVR-2` 误写为「检索阶段/检索召回」
- **位置**：`web/src/courses/llm-and-agents/lessons/lesson02.tsx:79, 123`
- **核查证据**：核对原文献 `04_lewis_2020_rag.pdf` Table 6 (`p.8`) 表头，`75.1 vs 74.5` 对应 **`FVR-3`（FEVER 3 分类 Label Accuracy）**，`91.6 vs 90.6` 对应 **`FVR-2`（FEVER 2 分类 Label Accuracy）**（第 7 课 `lesson07.tsx:94` 表述正确）。原第 2 课正文及 `rigorousBasis` 误将 `91.6 vs 90.6` 写作「检索阶段 91.6 vs 90.6」和「检索召回 91.6 vs 90.6」。
- **修复与复验**：已将 `lesson02.tsx:79` 与 `123` 分别修订为「`74.5`（3 分类）……`75.1`（2 分类 `91.6 vs 90.6`）」与「`FVR-3 三分类 75.1 vs 74.5；FVR-2 二分类 91.6 vs 90.6`」，与原文 Table 6 及第 7 课完全统一。

#### `[LLM-FC-03 · P1]` 第 4 课 `Sim04DecodingSampling.tsx:119` 与 `decodingSampling.ts:198` 夸大默认幻觉尾风险（`超 30%` / `~34%+` vs 实算 `17.0%`）
- **位置**：`web/src/courses/llm-and-agents/components/Sim04DecodingSampling.tsx:119`；`math/decodingSampling.ts:198`
- **核查证据**：经程序化验算 `evaluateL04DecodingChallenge(DEFAULT_L04_DILEMMA)`（`T=1.75, topK=10, topP=1.0`），实际算得 `factualMass = 63.8%`、`plausibleMass = 19.2%`、`hallucinationTailRisk = 17.04%`（MetricCard 实时显示 `17.0%`），并非引导栏所述的「拿到超 30% 概率」或注释中的 `~34%+`。
- **修复与复验**：已将引导栏改为「拿到约 `17%` 概率！」，并将 `decodingSampling.ts:198` 注释同步修正为 `~17%`，文本与 MetricCard 实时读数 100% 吻合。

#### `[LLM-FC-04 · P1]` 第 7 课 `Sim07RagChunking.tsx:304` 硬编码原文 `270 字` 与实际语料 `273 字` 冲突
- **位置**：`web/src/courses/llm-and-agents/components/Sim07RagChunking.tsx:304`；`math/ragChunking.ts:60`
- **核查证据**：`SAMPLE_KNOWLEDGE_CORPUS.length` 精确等于 **`273`**。原组件第 367 行动态显示 `原文总长 273 字`，但第 304 行 MetricCard 标题却硬编码为 `切片总数（原文 270 字）`，而 `ragChunking.ts:60` 注释又写 `~430 chars`。
- **修复与复验**：已将 `Sim07RagChunking.tsx:304` 改为动态读取 `` `切片总数（原文 ${SAMPLE_KNOWLEDGE_CORPUS.length} 字）` ``，并将 `ragChunking.ts:60` 注释更新为 `~273 Chinese+alphanumeric chars`。

#### `[LLM-FC-05 · P1]` 第 8 课默认 120B 直接回答准确率文案（`约 26%`）与引擎实算（`23.1%`）不符
- **位置**：`web/src/courses/llm-and-agents/lessons/lesson08.tsx:61`；`components/Sim08CotTestTime.tsx:142`；`math/cotTestTimeCompute.ts:204`
- **核查证据**：`simulateCotAndTestTimeCompute(DEFAULT_L08_DILEMMA)`（`modelParamsB: 120, reasoningSteps: 6, enableCot: false`）算出的 `directAccuracy` 为 **`0.2313`（即 `23.1%`）**，页面柱图与指标卡均显示 `23.1%`，但三处文字/注释写为 `约 26%` / `~26%`（误差近 3 个百分点）。
- **修复与复验**：已将 `lesson08.tsx:61`、`Sim08CotTestTime.tsx:142` 与 `cotTestTimeCompute.ts:204` 统一修正为 `约 23.1%` / `~23.1%`。

---

### P2 级（滑块步长网格对齐与小数精度 — 共 3 项，已全部修复并复验）

#### `[LLM-FC-06 · P2]` 第 5 课 `Sim05ScalingKvCache.tsx:203` 参数规模滑块步长无法命中 `50B`、`70B`、`280B`
- **位置**：`web/src/courses/llm-and-agents/components/Sim05ScalingKvCache.tsx:197-207`；`math/scalingKvCache.ts:214`
- **核查与修复**：原滑块设为 `min={7} max={280} step={5}`，网格步长只能停在 `7, 12, ..., 47, 52, ..., 67, 72, ..., 277`，导致用户拖动滑块时既拉不到 `280B` 默认态也停不准 `50B`/`70B` 预设值。已改为 `step={1}`，使 `7B–280B` 全整数刻度皆可精确落位；同时将 `scalingKvCache.ts:214` 注释 `~160+ GB` 精确为 `640 GB`。

#### `[LLM-FC-07 · P2]` 第 8 课 `Sim08CotTestTime.tsx:186` 参数滑块 `step={2}` 与 `small-7b` 预设错位
- **位置**：`web/src/courses/llm-and-agents/components/Sim08CotTestTime.tsx:180-190`
- **核查与修复**：`small-7b` 预设传入 `modelParamsB: 7`，但滑块原配置 `min={2} max={540} step={2}` 仅允许偶数刻度。已将 `step` 调整为 `1`，确保 `7B`、`120B`、`540B` 均在有效网格上。

#### `[LLM-FC-08 · P2]` 第 10 课默认上下文占用文案精度（`110%` vs `110.9%`）与 Token 滑块步长对齐
- **位置**：`web/src/courses/llm-and-agents/components/Sim10ContextEval.tsx:224, 445-488`；`lessons/lesson10.tsx:61`
- **核查与修复**：默认态 `35,500 / 32,000 = 110.9375%`，MetricCard 显示 `110.9%`，引导文案原写 `110%`，已统一修正为 `110.9%`；同时 `systemPromptTokens=4500`、`retrievedChunksTokens=5200`、`historyTokens=3200` 在默认态与预设中均与原 `step={200}`/`step={500}` 网格不整除，已分别将滑块步长精细化为 `step={100}`（工具 Schema 为 `step={200}`），保证所有默认与预设数值 100% 落位在原生滑块步长上。

---

## 5. 修复后自动化复验与最终签字

### 5.1 自动化测试、类型检查与覆盖率门禁实录

```text
$ cd web && npx vitest run src/courses/llm-and-agents/
 ✓ src/courses/llm-and-agents/math/__tests__/part2_modules6to10.test.ts (15 tests) 3ms
 ✓ src/courses/llm-and-agents/math/__tests__/part1_modules1to5.test.ts (17 tests) 5ms
 ✓ src/courses/llm-and-agents/math/__tests__/challenges.test.ts (11 tests) 6ms
 Test Files  3 passed (3)
      Tests  43 passed (43)

$ cd web && npx tsc --noEmit
 (0 errors in src/courses/llm-and-agents/; sole external error is pre-existing in src/courses/investing-and-allocation/components/Sim05EfficientFrontier.tsx:5)

$ uv run scripts/verify_coverage.py llm-and-agents
 Total: 35/35 chunks (100.0%)
 [PASS] 100% source coverage and verification checks passed!
```

### 5.2 目录隔离与临时文件核查
所有修改严格限定在 `web/src/courses/llm-and-agents/` 与本报告 `reviews/llm-and-agents/01_fact_check.md` 内，未触碰 `investing-and-allocation/`、`shell/`、`styles/`、`registry.ts` 或 `digests/`；校验过程中使用的临时脚本已全部清理完毕。

### 5.3 Round 1 红队核查签字
- **结论**：✅ **Round 1 Fact-Check PASS AFTER REMEDIATION**。`llm-and-agents` 全课 10 篇正文、40 道情景测验、10 个互动模拟器、10 个闯关挑战与 10 个纯数学/状态机引擎已通过全部事实、文献数字、来源诚实与代码自洽检验，批准进入 **Round 2 零基础读者试读与教学法审查（`02_pedagogy_review.md`）**。
