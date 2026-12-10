# Round 1 独立专业红队事实与数学核查报告（`probability-bayesian`）

> **审稿角色**：Round 1 Independent Red-Team Fact-Checker（依据 `AGENTS.md` 铁律 1–5 独立执行）  
> **核查对象**：`web/src/courses/probability-bayesian/` 全量 36 个文件（`index.ts`、10 篇完整课程与 40 道测验题、10 个互动模拟器组件、12 个纯数学与闯关引擎文件、3 套单元测试套件）及 `sources/probability-bayesian/MISSING_SOURCES.md`  
> **对照底稿**：  
> - `digests/probability-bayesian/MASTER_KNOWLEDGE_BASE.md`（Modules 1–10 综合底稿）  
> - `digests/probability-bayesian/CONTROVERSIES_AND_BOUNDARIES.md`（方法论分歧、失效边界与 12 项原著勘误总账）  
> - `sources/probability-bayesian/MISSING_SOURCES.md` 与 `digests/probability-bayesian/reading_ledger.json`（核验 7 份 100% 通读来源 `total_chars = 2,119,512`、`119/119 chunks`）  
> **最终裁定**：✅ **PASS AFTER REMEDIATION（修复复验全量通过）**  
> **问题统计**：P0/P1 来源归属误植 **1 项（已修复复验）**｜P1 实质逻辑/文案与引擎冲突 **4 项（全部修复并复验）**｜P2 动态文案/措辞打磨 **1 项（3 处子项，全部修复并复验）**  
> **自动化复验**：`uv run scripts/verify_coverage.py probability-bayesian` **119 / 119 PASS**；`npx vitest run src/courses/probability-bayesian` **51 / 51 PASS**（3 个测试文件）；`npx tsc --noEmit` **0 Errors**。

---

## 1. 审稿范围与四维红队核查方法

本次冷启动审稿坚持 **100% 全量逐行审查，零抽样**，按四个强制维度独立交叉核验：

1. **来源诚实与未入库边界审计（铁律 2）**：全量扫描 `web/src/courses/probability-bayesian/` 下所有 `.ts`/`.tsx` 文件及 `sources/probability-bayesian/MISSING_SOURCES.md`，核查未入库著作（Jaynes 2003、McElreath 2e、Kahneman 2011、Taleb 2001/2007、Axelrod 1984 专著版、Sutton & Barto 2e、Tversky & Kahneman 1992 CPT）是否被冒充为已完整通读来源；核查 `index.ts` `sourceInfo` 与 `reading_ledger.json` 精确对账；逐一对照外部历史/实证案例是否误归入 `[Doc01]`–`[Doc07]`。
2. **原著勘误隔离与数学公式精准核验**：对照 `CONTROVERSIES_AND_BOUNDARIES.md` 第七章全部 12 项原著印刷/OCR 勘误进行隔离复核；逐一核验贝叶斯更新与对数赔率、蒙提霍尔公式 `(N-1)/(N*(N-1-opened))` 与有偏开门 `4/7` / 健忘开门 `1/2`、Grinstead 例 4.17 `0.0194`、离散反正弦律、柯西分布无均值/方差、帕累托矩阈值（`α <= 1`、`α <= 2`）、前景理论 Eqs.(1)-(2) 及 1979 vs 1992 界限、Bubeck UCB1/Thompson/Exp3 界以及 Axelrod ESS 阈值 `w >= 2/3`、事后 `REVISED DOWNING 542` 与 `JOSS` 回声灾难。
3. **程序化「文案 vs 模拟器 vs 数学引擎 vs 40 道测验」交叉验算**：使用 `esbuild` + Node 独立调用 `web/src/courses/probability-bayesian/math/*.ts` 导出函数，核查默认初始状态、滑块全边界、两阶段挑战状态机（`L05`, `L08`, `L10` 重置逻辑）以及全部数值算例与 40 道测验答案/解析。
4. **元数据与类型完整性审计**：核查 `concepts` 词条数量（20 条，符合 `15..25` 要求）、每条 `lessonId` 合法性、`rigorousBasis` 认识论标签 `EpistemicKind` 字面量合法性及全部 40 道 `QuizQuestion` 结构完整性。

---

## 2. 来源诚实、原著勘误隔离与元数据核验

### 2A. 全局来源诚实与 `sourceInfo` 对账（铁律 2）

| 核查项 | 核查内容与范围 | 核查结果 | 证据锚点 |
|---|---|---|---|
| `sourceInfo` vs `reading_ledger.json` | 7 份来源、119 分块、`coveragePct: 100`、`totalSourceChars: 2119512` | ✅ PASS | `index.ts:148-194` 与 `reading_ledger.json` 逐一相加（`56707 + 58158 + 207890 + 999782 + 85321 + 645424 + 66230 = 2,119,512`）精确相等；`verify_coverage.py` 119/119 PASS |
| 未入库经典零伪造引用 | Jaynes / McElreath / Kahneman 2011 / Taleb / Axelrod 1984 / Sutton & Barto 2e | ✅ PASS AFTER FIX | 修复 `FC-01`（剥离一战“Live-and-Let-Live”对 `[Doc06-Axelrod1981]` 的误归属）与 `FC-02`（补齐 `MISSING_SOURCES.md` 第三节 7 条外部史实/实证基准并清理 `lesson02/04/05/06/07` 援引标注）后彻底清零 |
| L08 1979 定性 vs 1992 CPT 参数边界 | `Sim08ProspectTheory.tsx`、`prospectTheory.ts`、`lesson08.tsx` | ✅ PASS | `CPT_SOURCE_BOUNDARY_NOTE`（`Sim08:150`）、`lesson08.tsx:129-138` 专节、`rigorousBasis` #3（`169-180`）与 Quiz 4（`241-258`）四重显式区分已通读的 K&T (1979) 定性框架与未入库的 T&K (1992) CPT 参数 `(α=β=0.88, λ=2.25, γ+=0.61, γ-=0.69)` |
| 课程元数据与类型约束 | `concepts`、`lessonId`、`EpistemicKind`、40 道测验 | ✅ PASS | `concepts` 共 20 条（`15..25` 区间），20/20 `lessonId` 均命中 `lessons`；全部 `rigorousBasis.kind` 属合法 `EpistemicKind`；10 课共 40 道 4 选 1 测验全部结构完整 |

### 2B. 底层原著/论文 12 项勘误隔离核验（`CONTROVERSIES_AND_BOUNDARIES.md` Ch. 7）

| 原著勘误来源 | 勘误要点 | 本课程核验状态 | 证据位置 |
|---|---|---|---|
| `[Doc01]` Ch.16 / Ch.17 / Ch.19 / Ch.20 | 政治预测师 `1.512` vs `1.8`、马拉松 `2030-2042`、WHR `Social support 0.299 > Logged GDP 0.250`、酵母 `2.30B` | ✅ 零泄露 | 课程仅合法引用 Challenge `53°F–81°F` / `31°F` `99.98%` 及 WHR `20^8 = 256亿` 维度灾难，未引入错误表述 |
| `[Doc03-TK1974]` p.9 | 末页混入邻接文章 *Rural Health Care in Mexico?* | ✅ 彻底隔离 | 全课零引用该无关文章 |
| `[Doc04-KT1979]` p.270, p.272, p.287 | `(-p)u(w-ry)` 漏 `1`、`Figure 1` 错标 `Figure 2`、Eq. 符号笔误 | ✅ 彻底隔离 | `prospectTheory.ts` 与 `lesson08.tsx` 严格使用正确形式 |
| `[Doc06-Axelrod1981]` p.1 & fn.23 | 第 1 页混入 EPA 尾注；fn.23 将 `w=0.99654` 期望 `289` 步误称 `200` 步（实为中位数） | ✅ 显式勘误并测试 | `lesson10.tsx:128` 显式点破期望 `1/(1-w) ≈ 289` 步 vs 中位数 `200` 步；`prisonersDilemma.ts:190-191` & `part2_modules6to10.test.ts:438-440` 精确校验 |
| `[Doc07-Bubeck2012]` Thm 4.2 / 5.8 / 6.1 / §6.3 | `Exp4` 错印 `K`/`N` 对调、欧氏球 `x_t` vs `ℓ_t`、`GD` vs `Gd`、`max mu` vs `min mu` | ✅ 零泄露 | 全课未引入任何上述笔误公式 |

---

## 3. 逐课全量核查总表（Lessons 01–10 · 100% 覆盖）

| 课次 | 数学引擎与测试 | 互动模拟器组件 | 正文 / 严谨依据 / 4 测验 | 核心基准数字程序化核验 | 检出问题与处置 |
|---|---|---|---|---|---|
| **L01** | `baseRate.ts` | `Sim01BaseRateGrid.tsx` | 4/4 测验精确；自然频率、Linda (`21.9%` vs `0.86%`)、*Collins* (`1/12M`) 到位 | G&S Ex 4.17 `PPV = 0.01943` (`98.06%` FP)；高危门诊 `68.75%`；二次复检 FP `100→1` (`PPV 90.75%`)；Q1 `9.02%` | 修复 **FC-05 (P1)** |
| **L02** | `bayesUpdate.ts` | `Sim02BayesUpdate.tsx` | 4/4 测验精确；Oliver 血型、德国坦克、250 硬币与挑战者号到位 | Oliver `K=5/6 (0.8333)`；3Blue1Brown `Beta(8,2)` `90.00% / 93.33% / 92.38%`；Q1 `50.25%`；1%→90% 需 `891x` | 修复 **FC-02 (P1)**、**FC-06 (P2)** |
| **L03** | `montyHall.ts` | `Sim03MontyHall.tsx` | 4/4 测验精确；三种主持人协议与双孩悖论协议对照清晰 | 标准 `2/3`、`N=10` `90.0%`；有偏 `4/7 (57.14%)` 条件子集实测 `59.70%` vs 无条件 `68.70%`；健忘 `1/2` | 修复 **FC-03 (P1)**、**FC-06 (P2)** |
| **L04** | `survivorshipBias.ts` | `Sim04SurvivorshipBias.tsx` | 4/4 测验精确；Wald 逆向与基金清盘墓地结构严谨 | 默认坠毁 `45.5%` → Wald 最优配甲 `11.0%` (`≤ 18%`)；基金 `cutoff=0.75` 虚高 `≥ +8.0 pp` | 修复 **FC-02 (P1)**（补齐 `MISSING_SOURCES.md` Wald & Elton 条目并清晰标注出处） |
| **L05** | `simpsonParadox.ts` | `Sim05SimpsonParadox.tsx` | 4/4 测验精确；两阶段挑战状态机与 `onResetChallenge` 严密 | Kidney Stone `+6.44pp` / `+4.25pp` / `-4.57pp` (`273/350=78% < 289/350=83%`)；Luxco `.20%/.55%` vs `.43%>.37%`；RCT `50/50` 治愈 | 修复 **FC-02 (P1)**、**FC-06 (P2)** |
| **L06** | `llnRegression.ts` | `Sim06LlnRegression.tsx` | 4/4 测验精确；`10 连反` `38.54% ≈ 39%`、Arcsine 与教官错觉准确 | `N=500` 默认种子 `maxGap=16`、`relErr=1.40%`；Arcsine `k=0: 0.12537` vs `k=10: 0.03105`；高噪均值回落 `≥ 35%` | 修复 **FC-02 (P1)** |
| **L07** | `fatTails.ts` | `Sim07FatTails.tsx` | 4/4 测验精确；高斯薄尾、帕累托矩阈值与柯西分布精准 | 高斯 `3σ/5σ/6σ` 精确至 `1e-12`；`α=1.1, N=600` 后期黑天鹅跳变 `+86.2% (t=348)` vs 正态 `0.27%` | 修复 **FC-02 (P1)** |
| **L08** | `prospectTheory.ts` | `Sim08ProspectTheory.tsx` | 4/4 测验精确；1979 定性 vs 1992 参数边界四重互锁声明 | P3 选稳 (`2270 vs 3000`)、P3' 赌翻 (`-2533 vs -3000`)、P4 选风险 (`868 vs 737`)、P14 (`40.6 vs 5`)、P14' (`-21.9 vs -5`) | 修复 **FC-04 (P1)** |
| **L09** | `multiArmedBandit.ts` | `Sim09MultiArmedBandit.tsx` | 4/4 测验精确；Lai-Robbins、UCB1、TS 与纯探索冲突边界严谨 | `[0.2, 0.4, 0.6, 0.85]` 耦合矩阵首轮 `A=1` 诱捕纯贪心（遗憾 `0.65/轮`）；UCB1/TS 均 `≤ 0.05/轮` 且领先 `+50%+` | ✅ 零缺陷通过 |
| **L10** | `prisonersDilemma.ts` | `Sim10PrisonersDilemma.tsx` | 4/4 测验精确；两阶段噪声崩溃+宽容重构与 `onResetChallenge` 严密 | ESS `w ≥ 2/3`；`w=0.99654` 期望 `289.02` / 中位 `199.98`；10% 噪声 Gen15 `ALL_D 0.583 > Coop 0.417`；GTFT/TF2T 末代 `100%` 合作 | 修复 **FC-01 (P0/P1)** |

---

## 4. 全量问题台账与修复复验记录（共 6 项：1 P0/P1 · 4 P1 · 1 P2）

### `[FC-01 · P0/P1 · 来源诚实]` 第 10 课将一战战壕“Live-and-Let-Live”非正式停火史实误归因于 `[Doc06-Axelrod1981]`
- **位置**：`web/src/courses/probability-bayesian/lessons/lesson10.tsx:26-36, 147-157`
- **核查证据**：原 `rigorousBasis` 第 3 条将 `1914–1917 一战西线堑壕对峙官兵` 写入 `Axelrod & Hamilton 指出...`，并在 `citations` 仅引用 `['[Doc06-Axelrod1981, p.1394-1396]']`。直接检索 `axelrod_hamilton_1981_evolution_of_cooperation.pdf` 提取全文证实该 1981 年 *Science* 论文零次提及一战堑壕战；该案例实为未入库专著 `Axelrod (1984)` 第 4 章内容（已列于 `MISSING_SOURCES.md` 第一节第 5 条）。
- **修复与复验**：已把 `rigorousBasis` 第 3 条重聚焦为 `[Doc06-Axelrod1981, p.1394-1396]` 原文真实包含的跨物种生物学互惠（海鲈鱼轮流产卵、珊瑚礁清洁鱼、*Candida albicans* 共生与宿主免疫边界），并在 `boundaries` 与 Section 1 CalloutBox（`lesson10.tsx:33-35`）明确注记一战堑壕案例出自未入库的 Axelrod (1984) 专著第 4 章。

### `[FC-02 · P1 · 来源引用规范]` `MISSING_SOURCES.md` 遗漏 `Wald 1943 SRG` 等外部基准登记，且多课 `rigorousBasis` 将外部历史案例混挂在 `[Doc02]`/`[Doc03]`/`[Doc07]` 名下
- **位置**：`sources/probability-bayesian/MISSING_SOURCES.md:49-67`；`lessons/{lesson02,lesson04,lesson05,lesson06,lesson07}.tsx`
- **核查证据**：原 `lesson04.tsx:148-149` 援引 `[MISSING_SOURCES.md: Wald 1943 SRG]` 但 `MISSING_SOURCES.md` 内并无该条目；同时 `Elton et al. (1996)`、`Charig et al. (1986)`、`Bickel et al. (1975)`、`1913 蒙特卡洛连黑`、`1987 黑色星期一 / 1998 LTCM` 及 `Turing Banburismus` 出现在 `rigorousBasis` 中却仅列 `[Doc02]`/`[Doc03]`/`[Doc07]` 引文。
- **修复与复验**：`MISSING_SOURCES.md` 新增第三节（第 49–67 行）逐一登记上述 7 项外部历史与实证基准并划清数学定理与故事引入边界；`lesson02.tsx:147`、`lesson04.tsx:151,166`、`lesson05.tsx:161`、`lesson06.tsx:188`、`lesson07.tsx:179` 全部在 `citations` 显式标明「外部公开实证/史实背景，非 Doc01–Doc07 原文；已登记 MISSING_SOURCES.md」。

### `[FC-03 · P1 · 模拟器指标与图表/理论冲突]` `Sim03MontyHall` 在“偏爱 3 号门变体”下实测指标卡显示无条件 `68.7%`，与收敛曲线及理论 `57.1%` 矛盾
- **位置**：`web/src/courses/probability-bayesian/components/Sim03MontyHall.tsx:587-628`
- **核查证据**：程序化验证在 `variant === 'biased'`、`hostBias = 0.75`、`trials = 1000` 下，`theory.switchProb = 57.14% (4/7)` 且折线图收敛至条件子集 `biasedSubsetSwitchWinRate = 59.70%`，但指标卡原读取了无条件全集 `fullSim.switchWinRate = 68.70%` 与 `fullSim.stayWinRate = 31.30%`。
- **修复与复验**：当 `variant === 'biased'` 时，两张实测指标卡现已切换为显示条件子集 `(选1开3)` 的 `biasedSubsetTrials` 局数与 `biasedSubsetSwitchWinRate` / `1 - biasedSubsetSwitchWinRate`，并在 `hint` 辅以全集无条件胜率对照说明，图表、理论卡与实测卡完全一致。

### `[FC-04 · P1 · 表格数值矛盾]` `Sim08ProspectTheory` 表格第 5 列对 Problem 4 错误打印奖金 `3000` 而非稳健项确定性等价 `737`
- **位置**：`web/src/courses/probability-bayesian/components/Sim08ProspectTheory.tsx:362-364`
- **核查证据**：K&T Problem 4 为 `20% 赢 4000` vs `25% 赢 3000`（两项均为概率赌局，并非确定拿 3000）。原代码打印 `{p.sureOrSaferOption.x1}` 导致渲染出 `868 vs 3000`，同时第 4 列却标注 `20% 赢 4000` 胜出，造成确定性等价大小颠倒。
- **修复与复验**：已改为 `{p.saferEval.certaintyEquivalent.toFixed(0)}`，Problem 4 现正确输出 `868 vs 737`（与模型选择 `20% 赢 4000` 严格同向），其余四道确定选项题仍准确显示 `3000 / -3000 / 5 / -5`。

### `[FC-05 · P1 · 实时 UI 算术等式错误]` `Sim01BaseRateGrid` 默认未开复检时渲染出虚假等式 `1.00% × 1.00% = 1.0000%`
- **位置**：`web/src/courses/probability-bayesian/components/Sim01BaseRateGrid.tsx:255-269`
- **核查证据**：原模板把左侧乘积固定写为 `(1-spec) × (1-spec)`（`0.01%`），右侧却读取单次模式下的 `analysis.effectiveFalsePositiveRate`（`1.00%`），在默认初筛页面直接显示 `复检等效假阳性率 = 1.00% × 1.00% = 1.0000%`。
- **修复与复验**：已按 `confirmatoryTest` 条件分支：未开启时清晰显示 `当前单次假阳性率 = 1.00%（开启二次复检后将降为 1.00% × 1.00% = 0.0100%）`，开启后显示完整乘积等式。

### `[FC-06 · P2 · 动态解读与文本严谨性]` 3 处局部文案打磨
- **位置与修复**：
  1. `Sim02BayesUpdate.tsx:474-485`：实时解读改用动态先验赔率与动态单步 `LR = 2.0x` 后验公式 `((2 * prior) / (1 + prior))`，消除拖动先验滑块后仍硬编码 `抬到 2% 左右` 的冲突；
  2. `Sim05SimpsonParadox.tsx:209`：按钮文案补全为 `阶段 1 快捷：倾斜人数权重制造反转`，与挑战提示对齐；
  3. `lesson03.tsx:201`：重写 Quiz 2 选项 D 反馈，删去口语化自我纠错“...等等不对！”，改为严谨联合概率推导说明。

---

## 5. 修复后自动化复验与最终签字

### 5.1 覆盖率、单元测试与 TypeScript 编译实录

```text
$ uv run scripts/verify_coverage.py probability-bayesian
Total: 119/119 chunks (100.0%)
[PASS] 100% source coverage and verification checks passed!

$ cd web && npx vitest run src/courses/probability-bayesian
 ✓ src/courses/probability-bayesian/math/__tests__/part1_modules1to5.test.ts (17 tests) 11ms
 ✓ src/courses/probability-bayesian/math/__tests__/challenges.test.ts (11 tests) 20ms
 ✓ src/courses/probability-bayesian/math/__tests__/part2_modules6to10.test.ts (23 tests) 38ms
 Test Files  3 passed (3)
      Tests  51 passed (51)

$ cd web && npx tsc --noEmit
 (exit code 0 — 0 TypeScript errors)
```

### 5.2 Round 1 红队核查签字
- **结论**：✅ **Round 1 Fact-Check PASS AFTER REMEDIATION**。`probability-bayesian` 全课 10 篇正文、40 道情景测验、10 个互动模拟器、12 个纯数学/挑战引擎与 `MISSING_SOURCES.md` 现已达到「来源绝对诚实、1979 vs 1992 及外部史实边界清晰、文案/图表/引擎数值 100% 一致、12 项原著勘误零泄露」的审稿标准，批准进入 **Round 2 零基础读者试读与教学法审查（`02_pedagogy_review.md`）**。
