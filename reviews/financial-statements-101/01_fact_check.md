# Round 1 独立专业红队事实与数学核查报告（`financial-statements-101`）

> **审稿角色**：Round 1 Independent Red-Team Fact-Checker（依据 `AGENTS.md` 铁律 1–5 独立执行）  
> **核查对象**：`web/src/courses/financial-statements-101/` 全量 36 个文件（`index.ts`、10 篇完整课程与 40 道测验题、10 个互动模拟器组件、12 个纯数学与挑战引擎文件、3 套单元测试套件）  
> **对照底稿**：  
> - `digests/financial-statements-101/MASTER_KNOWLEDGE_BASE.md`（Modules 1–10 跨资料综合知识体系）  
> - `digests/financial-statements-101/CONTROVERSIES_AND_BOUNDARIES.md`（GAAP vs IFRS 分歧、模型边界及 §7 一手权威文献 17 项勘误清单）  
> - `digests/financial-statements-101/reading_ledger.json`（核验 7 份 100% 通读来源、`248 / 248 chunks`、`4,330,519` 字符）  
> - `sources/financial-statements-101/MISSING_SOURCES.md`（Beneish 1999 付费墙/403 拦截记录及 6 部未入库版权著作清单）  
> **最终裁定**：✅ **PASS AFTER REMEDIATION（修复复验全量通过）**  
> **问题统计**：P0（致命事实/公式/来源造假）**0 项**｜P1（实质逻辑/预设/文案与引擎冲突）**4 项（全部修复并复验）**｜P2（叙事精度/UI 状态提示）**2 项（全部修复并复验）**  
> **自动化复验**：`npx vitest run src/courses/financial-statements-101` **46 / 46 PASS**（3 套测试文件全过）；`npx tsc --noEmit` **0 Errors**。

---

## 1. 审稿范围与四维红队核查方法

本次独立红队审查坚持 **100% 全量文件逐行核验，零抽样**，按四个维度交叉比对：

1. **来源诚实与防洗脑全局扫描（铁律 2）**：对 `web/src/courses/financial-statements-101/` 全目录执行正则扫描，核查是否存在将未入库版权专著（Penman、McKinsey《Valuation》、Schilit《Financial Shenanigans》、Graham、Buffett 致股东信、Damodaran 出版图书）或未下载成功的付费墙论文（Beneish 1999）冒充已读来源的行为；精确核对 `index.ts` 中 `sourceInfo` 与 `reading_ledger.json`、`MISSING_SOURCES.md` 的一致性。
2. **一手文献勘误隔离与核心公式核验**：逐条核对 `CONTROVERSIES_AND_BOUNDARIES.md` §7 全部原版教材排版/算术勘误是否完全拦截，严防 `OFA p.144`、`OFA p.615`、`OFA p.617`、`OPF p.124`、`OPF p.146`、`OPF p.191`、`OPF p.614`、`DCF1 p.133` 等错误数字流入课程或引擎；核验 `FCFF/FCFE`、`∑CFO ≡ ∑NI + ∑D&A`、`ROA_pretax > Kd_pretax`、`Justified P/S ≡ NetMargin × Justified P/E`、两阶段 `ROIC/WACC`、`36.73%`（360 天商业年）、Damodaran `$1,000 → $714.29`、Ryder `2.81x`、World-Wide Co. `+14%`、Clear Lake `26.4%` ROE / `243.3` 天等核心数值。
3. **程序化「正文 vs 模拟器 vs 数学引擎 vs 测验」交叉验算**：在临时工作区运行独立 TypeScript 校验脚本调用 `math/*.ts` 导出函数，逐一复算 10 个模拟器的默认困境态、全部情景预设（包括 8 种生命周期组合、3 大商业基因、4 个倍数陷阱标的、3 家匿名排雷公司及安然/瑞幸案例）与全部 40 道测验题数值推导。
4. **元数据与类型约束审计**：核验 `concepts` 词条数量（20 条，符合 15–25 条规范）及每条 `lessonId` 合法性、全部 `EpistemicKind` 字面量合法性，以及全部 40 道测验题 `correctIndex` 与 `optionFeedback` 索引覆盖完整性。

---

## 2. 来源诚实、原著勘误隔离与元数据核验

### 2A. 全局来源诚实扫描（铁律 2）

| 核查项 | 检索关键字 / 核验对象 | 核查结果 | 证据锚点 |
|---|---|---|---|
| 未入库版权书零伪造引用 | `Penman / McKinsey / Koller / Schilit / Financial Shenanigans / Graham / Meredith / Buffett / Owner Earnings` | ✅ PASS（零伪造） | 仅在 `index.ts:191`（`missingNote` 诚实声明）出现；`roicMoat.ts:8` 注释仅提及行业通用 EVA 守恒恒等式，未伪造任何未读书籍引文或页码 |
| Beneish (1999) 诚实标注 | `Beneish` 全目录检索 | ✅ PASS | `index.ts:191`、`fraudMScore.ts:4-23`、`Sim10FraudMScore.tsx:139-140`、`lesson10.tsx:96-103, 133-142` 均明确标注 `[外部学界通行排雷模型 — 原论文未落盘精读]` 并指向 `MISSING_SOURCES.md` |
| `sourceInfo` 台账精确对账 | `index.ts:147-192` vs `reading_ledger.json` | ✅ PASS | 精确一致：`totalSources = 7`、`totalChunks = 248`（全部 `"status": "digested"`）、`totalSourceChars = 4,330,519`（逐文档与逐块求和均严格相等） |
| 认识论标签与元数据完整性 | `index.ts` + `lesson01.tsx`–`lesson10.tsx` | ✅ PASS | `concepts = 20` 条且全部 `lessonId` 精准命中；全部 `rigorousBasis` 的 `kind` 均属合法 `EpistemicKind`；40 道测验题的 `correctIndex` 与 3 个错项 `optionFeedback` 键 100% 匹配 |

### 2B. 一手教材勘误隔离核验（`CONTROVERSIES_AND_BOUNDARIES.md` §7）

| 原文献与页码 | 原版教材错误表现 | 本课程核验状态 | 证据位置 |
|---|---|---|---|
| `[OFA, p.144]` | Transaction 11（`$1,200` 赊销）末句误印 `"Cash is increasing"` | ✅ 彻底拦截并显式警示 | `lesson01.tsx:145-149, 194, 249` 显式点破原书排版勘误，明确增加的是应收账款 AR |
| `[OFA, p.615]` | 定期 FIFO 期末调增存货误印 `$5,895`（精确 `$5,805`） | ✅ 彻底拦截并显式警示 | `lesson03.tsx:181` 明确纠偏应为 `$5,805` 非 `$5,895` |
| `[OFA, p.617]` | 加权平均法结论误把 COGS `$8,283` 写成 `"gross margin"` | ✅ 彻底拦截并显式警示 | `lesson03.tsx:177, 181` 正确区分 COGS `$8,283` 与期末存货 `$7,872` |
| `[OPF, p.124]` | 苹果 PP&E 千位逗号误印为小数点（`$103.526 million`） | ✅ 彻底拦截 | `lesson01.tsx:139, 194` 准确使用 `$103,526 million`（净额 `$36,766M`、总资产 `$323,888M`） |
| `[DCF1, p.133]` | 欧莱雅 R&D 资本化后账面权益 `3,768 + 2,914` 误印 `6,782` | ✅ 彻底拦截 | `lesson09.tsx:79, 133` 准确计算为 **`€6,682M`** |
| `[OPF, p.146 / 191 / 257 / 322 / 400 / 436 / 529 / 614]` | EBITDA 量级、`P/B` 逻辑颠倒、`BGN/END`、`fiscal policy`、截距换位、债券跌幅缩水 10 倍等 | ✅ 零泄露 | 全目录正则扫描 `108.89 / 2.65 won / 0.43% / 1.38% / 9,367.7 / 72,753.30 / fiscal policy` 均为 0 命中 |

---

## 3. 逐课全量核查总表（Lessons 01–10 · 100% 覆盖）

| 课次 | 数学引擎文件 | 互动模拟器组件 | 正文 / 严谨依据 / 4 测验 | 核心基准数字程序化核验 | 检出问题与处置 |
|---|---|---|---|---|---|
| **L01** | `accountingEquation.ts` | `Sim01MilkTeaLedger.tsx` | 4/4 测验自洽；Amazon `$4.8B` 预收与 Apple `$323,888M` 准确 | 默认剧本第 3 步现金 `-¥4,000`、第 5 步 `-¥11,000`、期末 NI `¥19,000`；三表恒等式误差 `< 1e-9` | 修复 **`FS-FC-05` (P2)** |
| **L02** | `accrualVsCash.ts` | `Sim02AccrualVsCash.tsx` | 4/4 测验精确；Clear Lake、Amazon 负 CCC 边界、IRS 税务冲突清晰 | `2/10 net 30` (360d) `36.7347%`；Clear Lake `$47,653` / `-$13,000` / `$16,391`；Furniture Direct `$67.5k/$59.6k/$58.25k`；终局清零 `∑CFO ≡ ∑NI + ∑D&A` 误差 `< 1e-9` | ✅ 零缺陷通过 |
| **L03** | `incomeStatement.ts` | `Sim03IncomeAnatomy.tsx` | 4/4 测验精确；SBC 反驳、SEC Reg G 与 LIFO/FIFO 差异到位 | SaaS `15.0%` / 零售 `3.8%` / 制造 `12.0%` 核心 EBIT 率；甲 `-6.0%`（假盈利陷阱）、乙 `Adj-EBITDA 28.0% → Core 3.0%`、丙 `15.0%`；Spy Who Loves You 精确 | ✅ 零缺陷通过 |
| **L04** | `balanceSheetHealth.ts` | `Sim04BalanceSheetHealth.tsx` | 4/4 测验精确；微软 `$25B/$21B`、The Gap `+$4,397M`、Waste Mgmt `$1.7B` 准确 | 默认基线权益 `190`（D/E `3.74x`）→ 30% 商誉减值 `-135` → 权益 `55`（D/E `12.91x`）；Clear Lake `243.3` 天；契约 `0.33 → 0.56 > 0.50` | 修复 **`FS-FC-04` (P1)** |
| **L05** | `cashFlowFcf.ts` | `Sim05CashFlowFcf.tsx` | 4/4 测验精确；Lehman、Cisco `38x`、IAS 7 `+14%` 无误 | 8 种 `(CFO, CFI, CFF)` 预设 8/8 精准命中对应象限；FCFF/FCFE 双路径误差 `< 1e-9`；World-Wide Co. `$1.50M → $1.71M`；Quiz 2 `$760 万` 精确 | 修复 **`FS-FC-06` (P2)** |
| **L06** | `dupontRoe.ts` | `Sim06DupontRoe.tsx` | 4/4 测验重校后精确；Damodaran Table 6.1 与杠杆税基公式严密 | Clear Lake `26.42%`；Luxury `28.94%`；Costco `26.60%`；Lehman `31.00x / 18.75%`；Quiz 2 基准 `16.5%` → `-4.5%` 严丝合缝 | 修复 **`FS-FC-01` (P1)**、**`FS-FC-02` (P1)** |
| **L07** | `tvmDcf.ts` | `Sim07TvmDcf.tsx` | 4/4 测验精确；3M `4.20%→6.39%`、Heineken `-0.50%`、Sands `$1.92` 准确 | EAR `19.56%`；Fisher `4.76%`；默认故事股终值占比 `92.7%`（+100bp 留存 `57.5%`）；稳健范例 `55.1%`（留存 `87.2%`）；奇异点保护触发 | ✅ 零缺陷通过 |
| **L08** | `relativeMultiples.ts` | `Sim08MultiplesTrap.tsx` | 4/4 测验精确；5,994 家 PE 分布 `72.19 vs 18.65` 与 Total Beta 完整 | `Justified P/S ≡ NetMargin × Justified P/E`；2 阶段 `PE = 29.15, PEG = 1.94`；Ryder `2.81x vs 5.61x`；4 标的倍数全部验算闭合 | 修复 **`FS-FC-03` (P1)** |
| **L09** | `roicMoat.ts` | `Sim09RoicMoat.tsx` | 4/4 测验精确；The Gap `9.30%`、L'Oréal `€6,682M`、奥运场馆双 IRR 到位 | Damodaran `ROC=10% → $1,000`、`ROC=6% → $714.29`；零护城河 `EV/IC₀ ≡ 1.00x`；EVA 守恒误差 `< 1e-9` | ✅ 零缺陷通过 |
| **L10** | `fraudMScore.ts` | `Sim10FraudMScore.tsx` | 4/4 测验精确；Beneish 外部声明、SEC 10-K 条款与瑞幸盲区严谨 | Alpha `M=-0.65 / FCF=-$125M`；Beta `M=-1.80 / FCF=-$300M`；Gamma `M=-2.52 / FCF=+$130M`；Enron `-0.51`；Luckin `-2.22 (< -2.22)` | ✅ 零缺陷通过 |

---

## 4. 全量问题台账与修复复验记录（共 6 项：0 P0 · 4 P1 · 2 P2）

### P0 级（致命事实错误 / 伪造来源 / 核心公式反向）
> **无（0 项）**。全部一手文献勘误均被提前拦截，7 份公共权威来源台账及字符数 100% 吻合，未发现任何虚构未读书籍引用。

---

### P1 级（实质数学、预设、图表与交互引擎冲突 — 共 4 项，已全部修复并复验）

#### `[FS-FC-01 · P1]` 第 6 课 Quiz 2（`q2-leverage-reversal`）基准 ROE 算术矛盾（`25.5%` vs `16.5%`）
- **位置**：`web/src/courses/financial-statements-101/lessons/lesson06.tsx:187-190`
- **核查证据**：原题干设定 `ROA_pretax = 10%`、`Kd_pretax = 6%`、`权益乘数 = 4 倍`（即 `D/E = 3`），并宣称“平时 ROE 高达 `25.5%`”；但正确选项 B 在 `ROA_pretax = 3%` 时算得税后 ROE 为 `-4.5%`（由 `0.75 × [3% + 3 × (3% − 6%)] = -4.5%` 反推出题设有效税率 `t = 25%`）。在完全相同的 `t = 25%, D/E = 3` 参数下，基准态 `ROA_pretax = 10%` 对应的精确税后 ROE 为 **`0.75 × [10% + 3 × (10% − 6%)] = 16.5%`**（即便按税前也仅为 `22.0%`），绝不可能是 `25.5%`；且选项 B 原写“高乘数把倒挂缺口放大 4 倍”，而实际上差额 `(ROA - Kd)` 乘以的是 `D/E = 3` 倍。
- **修复与复验**：已将题干精准修正为「权益乘数拉高到 4 倍（D/E = 3 倍），在 25% 税率下平时 ROE 可达 **16.5%**」，并将选项 B 修订为「3 倍债务权益比（D/E=3）把倒挂缺口成倍放大，税后 ROE 急剧崩跌至 **-4.5%**」。经 `dupontRoe.ts` 验证双端数字完全闭合。

#### `[FS-FC-02 · P1]` 第 6 课 `lehman-leverage` 预设副标题（`22%`）与引擎实算 ROE（`18.8%`）冲突，且 Tab 1 滑块区间溢出
- **位置**：`math/dupontRoe.ts:141-154`；`components/Sim06DupontRoe.tsx:48-58, 260-287, 458-462`
- **核查证据**：
  1. `lehman-leverage` 预设输入（`ebit: 165, interestExpense: 140, taxRate: 0.25, equity: 100`）经 `decomposeDupontRoe` 精确算出 `ROE = (165 - 140) × 0.75 / 100 = 18.75%`（即 `18.8%`），但其 `subtitle` 却写着「硬撑出 **22%** 表面 ROE」，导致在 `Sim06` Tab 2 同一行表格中左边印 `18.8%`、右边印 `22%`。
  2. 在 Tab 1 点击「雷曼 31x 危局」预设按钮时，代码将 `debtToEquity` 设为 `30`、`assetTurnover` 设为 `0.1935`，而原 `<SliderControl>` 范围锁死在 `max={5.0}` 与 `min={0.2}`，导致浏览器 `<input type="range">` 视觉钳位且一拖动即瞬间跳回 `5.0`。
- **修复与复验**：已将 `dupontRoe.ts:143` 副标题修正为「硬撑出 **18.8%** 表面 ROE」，并在 `Sim06DupontRoe.tsx:264-279` 将 `sim06-turnover` 的 `min` 动态放宽至 `Math.min(0.2, Number(assetTurnover.toFixed(2)))`、`sim06-de` 的 `max` 动态放宽至 `Math.max(5, Math.ceil(debtToEquity))`。复验表格与滑块范围完全一致。

#### `[FS-FC-03 · P1]` 第 8 课 `Sim08MultiplesTrap.tsx` 双透视镜同时开启时柱高与标签错配
- **位置**：`web/src/courses/financial-statements-101/components/Sim08MultiplesTrap.tsx:76-105, 315-325`
- **核查证据**：当同时开启「中周期正常化盈利」与「扣除维护性 CapEx」（闯关必经状态）时，原柱图把柱高 `value` 设为 `c.capexAdjustedEvMultiple`（海运 A `8.31` < 精密仪器 D `10.18`），而柱顶文字 `subLabel` 却打印 `EV/EBIT ${c.normalizedEvEbit}`（海运 A `16.4x` > 精密仪器 D `10.2x`），导致数值更大的海运 A 在图上柱子反而更矮！
- **修复与复验**：已在 `Sim08MultiplesTrap.tsx:77-103, 316-324` 统一双开启状态下的柱高与 `subLabel` 口径，全部使用 `c.normalizedEvEbit`（海运 A `16.4x`、电商 B `60.0x`、卡车 C `14.5x`、仪器 D `10.2x`）并同步更新图 A 标题为「中周期正常化 EV/EBIT」。视觉高度与数值标签现 100% 一致。

#### `[FS-FC-04 · P1]` 第 4 课 `Sim04BalanceSheetHealth.tsx` 现金还债滑块未真正受可用现金上限约束
- **位置**：`web/src/courses/financial-statements-101/components/Sim04BalanceSheetHealth.tsx:96, 140-167`
- **核查证据**：原第 96 行写作 `const maxPayDown = restructured.cash + payDownDebtWithCash;`。由于底层 `applyBalanceSheetRestructuring` 已按真实可用现金（初始仅 `40`）封顶扣款，当用户把滑块拖到 `400` 时 `restructured.cash = 0`，于是 `maxPayDown = 0 + 400 = 400`，造成滑块读数显示 `400` 而下方 `helpText` 却写着「可用现金上限 40」、引擎实际只还了 `40`。
- **修复与复验**：现已改为 `const availableCash = DEFAULT_L04_STRESSED_COMPANY.cash + equityCashInjection;`，在 `sim04-paydown` 上下限及 `sim04-equity-raise` 的 `onChange` 回调中双向严格钳位至 `availableCash`。滑块上限、提示文字与数学引擎实际扣减量彻底一致。

---

### P2 级（叙事精度与状态标签透明化 — 共 2 项，已全部修复并复验）

#### `[FS-FC-05 · P2]` 第 1 课 `lesson01.tsx:112` 翻车剧本步数精确描述
- **位置**：`web/src/courses/financial-statements-101/lessons/lesson01.tsx:112`
- **核查与修复**：默认翻车剧本在 **第 3 步**（现款进货 `¥10,000`）时现金已跌穿零线至 `-¥4,000`，第 5 步付房租工资进一步跌至 `-¥11,000`。原表述「第 5 步付房租工资时现金瞬间跌成负数」已精确修订为「第 2 步全款买 ¥24,000 设备后现金仅剩 ¥6,000，第 3 步现款进货直接跌穿零线至 -¥4,000；第 4 步团餐赊销 ¥36,000 让账面利润跃升，第 5 步付完房租工资后现金进一步跌至 -¥11,000！」。

#### `[FS-FC-06 · P2]` 第 5 课 `Sim05CashFlowFcf.tsx` 砍维保状态下的分红覆盖提示歧义
- **位置**：`web/src/courses/financial-statements-101/components/Sim05CashFlowFcf.tsx:315-323, 365-395`
- **核查与修复**：在默认伪现金牛状态下，公司把 `CapEx` 砍到 `25`（远低于维护底线 `80`），表面 `FCFF` 虚胖至 `135 ≥ 110`（实际足额维保后可持续 `FCFF` 仅 `80 < 110`），原卡片仍显示「FCFF 足够覆盖 ✓」。现已对滑块 `helpText`、FCFF 指标卡与分红覆盖指标卡增加 `res.isUnderInvestingTrap` 判别分支，明确亮出警告「含砍维保水分，真实可持续 FCFF 不足 ✗」。

---

## 5. 修复后自动化复验与最终签字

### 5.1 自动化测试与类型检查实录

```text
$ cd web && npx vitest run src/courses/financial-statements-101
 ✓ src/courses/financial-statements-101/math/__tests__/part2_modules6to10.test.ts (19 tests) 5ms
 ✓ src/courses/financial-statements-101/math/__tests__/part1_modules1to5.test.ts (16 tests) 11ms
 ✓ src/courses/financial-statements-101/math/__tests__/challenges.test.ts (11 tests) 13ms
 Test Files  3 passed (3)
      Tests  46 passed (46)

$ cd web && npx tsc --noEmit
 (exit code 0 — 0 TypeScript errors)
```

### 5.2 目录隔离与临时文件核查
经 `git status --short` 核查，本课程全部产物严格隔离在 `sources/financial-statements-101/`、`digests/financial-statements-101/`、`web/src/courses/financial-statements-101/` 与本报告 `reviews/financial-statements-101/01_fact_check.md` 内，未污染任何其他课程或 `web/src/shell/`，工作区无残留临时脚本。

### 5.3 Round 1 红队核查签字
- **结论**：✅ **Round 1 Fact-Check PASS AFTER REMEDIATION**。全课 10 篇正文、40 道情景测验、10 个互动模拟器、10 个挑战关与 11 个纯数学引擎现已达到「来源绝对诚实、17 项一手文献勘误零泄露、公式恒等式严密闭合、文案/图表/滑块/测验与引擎计算 100% 一致」的精品课程标准，批准进入 **Round 2 零基础读者试读与教学法审查（`02_pedagogy_review.md`）**。
