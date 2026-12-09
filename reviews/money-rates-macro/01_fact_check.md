# Round 1 独立专业红队事实与数学核查报告（`money-rates-macro`）

> **审稿角色**：Round 1 Independent Red-Team Fact-Checker（依据 `AGENTS.md` 铁律 1–5 独立执行）  
> **核查对象**：`web/src/courses/money-rates-macro/` 全量 35 个文件（`index.ts`、10 篇完整课程与 40 道测验题、10 个互动模拟器组件、11 个纯数学引擎文件、2 套单元测试套件）  
> **对照底稿**：  
> - `digests/money-rates-macro/MASTER_KNOWLEDGE_BASE.md`（含第 0 节 `E-01`–`E-11` 勘误总表、Modules 1–10 与第 11 节数学引擎规格）  
> - `digests/money-rates-macro/CONTROVERSIES_AND_BOUNDARIES.md`（含第 8 章 9 项原书硬伤与第 9 章「10 条防洗脑红线」）  
> - `sources/money-rates-macro/MISSING_SOURCES.md` 与 `digests/money-rates-macro/reading_ledger.json`（核验 6 份 100% 通读来源 `total_chars = 2,627,794` 及原文分块摘录）  
> **最终裁定**：✅ **PASS AFTER REMEDIATION（修复复验全量通过）**  
> **问题统计**：P0（致命事实/公式/来源造假）**0 项**｜P1（实质逻辑/预设/文案与引擎冲突）**9 项（全部修复并复验）**｜P2（舍入精度/边界提示/校准透明化）**5 项（全部修复并复验）**  
> **自动化复验**：`npx vitest run src/courses/money-rates-macro` **38 / 38 PASS**（原 35 项 + 新增 3 项回归测试组，共覆盖 FC-01/02/06/07/08/14）；`npx tsc --noEmit` **0 Errors**。

---

## 1. 审稿范围与四维红队核查方法

本次审稿坚持 **100% 全量逐行审查，零抽样**，按四个独立维度交叉核验：

1. **来源诚实与防洗脑全局扫描**：对 `web/src/courses/money-rates-macro/` 全目录执行正则扫描，核查是否存在将未入库版权著作（Dalio、Fabozzi、Bernanke、Howard Marks、Reinhart & Rogoff、NY Fed 9609 零字符扫描件）冒充已读来源的行为；逐一核验泰勒规则、PDV/久期推导、宏观四象限框架的认识论标签；逐条对照 `CONTROVERSIES_AND_BOUNDARIES.md` 第 9 章全部 10 条防洗脑红线。
2. **公式、符号、引用与原书勘误逐行对账**：逐字核对 SVB 官方数字（`$211.8B`、`55%`、`78%`、`6.2Y`、`94%`、`12.1% → 10.4%`、`-$1,880M`、`-$2,533M`、`70% LCR 101.8%–103.1%` vs `100% LCR 73.2%`、`31 MRA/MRIAs`、`$21B AFS / $1.8B loss`、`>$40B + >$100B`）、Estrella–Mishkin Probit 14 个基准点、Fed Box 3.5（`$7,082B → $2,938B`）、OpenStax Rosalie（`$7,872.93`）、泰国银行 Fig. 16.9（`40 → 50 → -$200k / -20%`）以及全部 11 项底层教材/报告勘误隔离情况。
3. **程序化「文案 vs 引擎 vs 预设 vs 测验」交叉验算**：编写独立 TypeScript 校验脚本调用 `web/src/courses/money-rates-macro/math/*.ts` 真实导出函数，逐一执行 10 个模拟器的**默认状态、全部预设按钮、极端滑块边界组合**以及全部数值型测验题，捕捉任何“文案/按钮声称一回事、实际引擎算出另一回事”的隐蔽矛盾。
4. **修复 → 回归测试 → 全量复验闭环**：对全部 14 项实证缺陷（9 个 P1 + 5 个 P2）在 `web/src/courses/money-rates-macro/` 内就地精准修复，补齐 `vitest` 回归用例，重跑单测、TypeScript 编译校验与程序化验算脚本，并核验 `git status` 严格目录隔离。

---

## 2. 来源诚实、勘误隔离与 10 条防洗脑红线核验

### 2A. 全局来源诚实扫描（铁律 2）

| 核查项 | 检索关键字 / 范围 | 核查结果 | 证据锚点 |
|---|---|---|---|
| 未入库版权书零伪造引用 | `Dalio / 达利欧 / Fabozzi / 法博齐 / Bernanke / 伯南克 / Howard Marks / 霍华德 / Reinhart / Rogoff / All Weather / 全天候` | ✅ PASS（零伪造） | 仅在 `index.ts:60`（诚实缺失说明）、`lesson05.tsx:272`（诚实声明未引用 Fabozzi）、`creditCycle.ts:12` 与 `macroQuadrants.ts:6`（开发注释声明不引用 Dalio/Marks）出现 |
| 零字符扫描件隔离 | `9609 / NY Fed 9609 / 1966 / 1967` | ✅ PASS | `index.ts:60` 明确披露 `NY Fed 9609` 因零可提取字符未纳入；`lesson04.tsx:254` 的 `1967` 为合法引用 OpenStax 内 `Friedman (1967)` 货币主义批判 |
| `total_chars` 精确核对 | `index.ts:25` vs `reading_ledger.json` | ✅ PASS | 精确一致：`2,627,794` 字符、6 份完整公开文献、100% 通读 |
| 泰勒规则诚实标注 | `lesson04.tsx`、`Sim04CentralBankToolbox.tsx`、`centralBankToolbox.ts` | ✅ PASS | 明确标注 `[学派争议/经验法则]` 及「并未印在本课 6 份底层 PDF 中，仅作外部教学参考标尺」 |
| PDV / 久期 / 凸性诚实标注 | `lesson03.tsx`、`lesson05.tsx` | ✅ PASS | 明确声明为“标准金融数学精确恒等式演绎，未引用未入库 Fabozzi 教材” |
| 宏观四象限诚实标注 | `lesson10.tsx`、`Sim10MacroQuadrants.tsx`、`macroQuadrants.ts` | ✅ PASS | 明确标注 `[经验法则 / 教学启发框架]`，并专设「四大实战致命陷阱」章节反洗脑 |
| SVB `$173.1B` 存款 / `$13.8B` 现金校准透明度 | `bondDurationSvb.ts`、`Sim05`、`lesson05.tsx` | ✅ FIXED（原 P2 `FC-11`） | 核查 `Doc05` 原文证实上述两数为 2022:Q4 财报/Table 1 比例校准值而非报告直接打印字面值，现已全面补充诚实校准注记 |

### 2B. 底层原著/报告勘误隔离核验（`E-01`–`E-11` / Ch. 8 #1–9）

| 勘误编号 | 原著硬伤内容 | 本课程核验状态 | 证据位置 |
|---|---|---|---|
| `E-01` / #1 | OpenStax p.381 将利率走廊写反（贴现率低于 IORB） | ✅ 彻底拦截 | `centralBankToolbox.ts:103` 硬校验 `onRrp <= iorb <= discountRate`；`part1_modules1to5.test.ts:414` 单测拒绝倒置输入；`lesson04.tsx` 正确呈现 `ON RRP ≤ EFFR ≈ IORB < 贴现窗` |
| `E-02` / #2 | OpenStax p.585 将乘数误写为 `1/(1-F)` 而非 `1/F` | ✅ 彻底拦截 | `fiscalDebtDynamics.ts:242` 精确实现 `1/(1-b) = 1/F`；`lesson08.tsx` 显式点破原书印刷笔误 |
| `E-03` / #3 | OpenStax Fig.16.7 汇率方向笔误（美元走强却写成 `10 → 9` 比索） | ✅ 彻底拦截 | `fxCapitalFlows.ts:87` UIP 严格保证 `∂E/∂i_US > 0`；`lesson09.tsx` 显式提醒报价方向 |
| `E-04` / #4 | OpenStax p.610 错称 FOMC 每年开会 6 次（实为 8 次） | ✅ 彻底拦截 | `lesson04.tsx` 严格采信 Fed 官方口径「每年 8 次例会」 |
| `E-05` / #5 | OpenStax p.466 CPI 算术差错（`8.8%` vs 精确 `8.7%`） | ✅ 未引入 | 全课无该错误数字，所有通胀复利均由精确比值计算 |
| `E-06` / #6 | OpenStax p.190 表中实际 GDP 笔误（`2.50T` vs 精确 `2.50` / 平减指数核对） | ✅ 未引入 | 第 2 课已对 1960–2020 实际 GDP 乘除法精确关系做补充澄清（`FC-09`） |
| `E-07` / #7 | Fed Box 3.5 账目结构核对（`$7,082B` 总资产 → `$2,938B` 准备金） | ✅ 精确闭合 | `FED_BOX_35_BASELINE_2020_06_24` 资产 `4197+1946+939 = 7082`、非准备金负债 `1915+1587+642 = 4144`、准备金 `2938`，恒等残差严格为 `$0` |
| `E-08` / #8 | SVB 70% 缩减版 LCR 不可用 100% 全额 LCR 机械除以 0.70 换算 | ✅ 显式警示 | `lesson05.tsx` 正文、严谨依据与 Quiz 3 选项 D 均显式点破子公司超额 HQLA 转移上限 |
| `E-09`–`E-11` / #9 | SVB 2020 紧急工具去重数量（9 项）、Table 14/15 精确金额（`-$2,533M` AFS vs `-$1,880M` 税后 AOCI）、Estrella–Mishkin 非线性 Probit 外推边界 | ✅ 全部精准 | `lesson04.tsx:204` 准确写「去重后 9 项」；`bondDurationSvb.ts` 精确区分 `-$2.533B` 与 `-$1.880B`；`Sim06` 内置 Probit 全表校验（最大误差仅 `0.1224 pp`） |

### 2C. 10 条防洗脑红线核验（`CONTROVERSIES_AND_BOUNDARIES.md` Ch. 9）

| # | 防洗脑红线 | 落实位置与核验结果 |
|---|---|---|
| 1 | 绝不把教科书固定准备金乘数当作现代充裕准备金体系的真实放贷机制 | ✅ `lesson01.tsx` & `Sim01` 双模式对照，明确美联储 2020.03 起 `rr=0%`，以 BoE 2014 放贷创币为主线 |
| 2 | 绝不把 QE 歪曲为“央行给银行或老百姓免费发钱 / 无限印钞必致恶性通胀” | ✅ `lesson01.tsx`、`lesson04.tsx`、`Sim01` 三部门恒等式证明银行权益 Δ=0 且靠组合再平衡传导 |
| 3 | 绝不把低通胀减法近似 `r ≈ i − π` 误当高通胀或税后精确公式 | ✅ `lesson02.tsx` & `Sim02` 精确展示 `(1+i)/(1+π)-1`、名义税负双杀与 ZLB 通缩螺旋 |
| 4 | 绝不宣称“央行只要加息，所有股票和资产必然下跌” | ✅ `lesson03.tsx` & `Sim03` 设「分子 vs 分母拔河」滑块，量化证明盈利上修可压过加息冲击 |
| 5 | 绝不把国债/MBS 等无信用违约债券包装为“无风险保本” | ✅ `lesson05.tsx` & `Sim05` 用 30Y 国债 `+300 bps → -46.36%` 与 SVB HTM 浮亏彻底击碎“无违约=无风险”幻觉 |
| 6 | 绝不把收益率曲线倒挂当作“100% 确定衰退 / 明日必降息”水晶球 | ✅ `lesson06.tsx` & `Sim06` 用 Estrella–Mishkin 概率模型 + SVB 2022 误读倒挂撤对冲反例 + 期限溢价失真边界 |
| 7 | 绝不混淆个体节俭还债与全社会同步去杠杆的合成谬误 | ✅ `lesson07.tsx` & `Sim07` 对比硬去杠杆（还贷毁币导致分子分母同跌）vs 温和名义增长软着陆 |
| 8 | 绝不传播“财政赤字一定导致债务率无限飙升”或“赤字完全无害”的任一极端 | ✅ `lesson08.tsx` & `Sim08` 用 `r vs g` 动力学分水岭（战后 `r<g` 降债 vs 高息 `r>g` 零基本赤字雪球）+ 充分就业 vs ZLB 挤出分界 |
| 9 | 绝不传播“贸易逆差必然有害”或“财政赤字 1:1 制造贸易逆差（机械孪生赤字）” | ✅ `lesson09.tsx` & `Sim09` 用 `S+(T-G)+(M-X)≡I` 与 1990s 末/2009 历史反例证伪机械孪生赤字 |
| 10 | 绝不把“宏观四象限轮动表”当作稳赚不赔的交易秘籍 | ✅ `lesson10.tsx` & `Sim10` 标明启发标签，详拆预期差/数据修订/股债相关性翻转/高估个人预测力四大陷阱，转向个人资产负债表抗震体检 |

---

## 3. 逐课全量核查总表（Lessons 01–10 · 100% 覆盖）

| 课次 | 数学引擎与测试 | 互动模拟器组件 | 正文 / 严谨依据 / 4 测验 | 核心基准数字程序化核验 | 检出问题与处置 |
|---|---|---|---|---|---|
| **L01** | `moneyCreation.ts` | `Sim01MoneyCreation.tsx` | 4/4 测验逻辑自洽；BoE 2014 与 OpenStax Ch.14 边界清晰 | Singleton `10x/$100M`；漏出 `3.9286x/$39.29M`；`rr=0` 奇异点守卫 PASS；跨行流失缺口 `-$5M` 精确 | 修复 **FC-02 (P1)**、**FC-12 (P2)**；新增回归单测 |
| **L02** | `inflationFisher.ts` | `Sim02InflationFisher.tsx` | 4/4 测验算例全精确；名义税负双杀与 ZLB 表述准确 | Rosalie `$7,872.93`；5%/5%/20% 税后实利 `-0.952%`；50%/40% 精确 `+7.143%` vs 近似 `10%`；ZLB `-5% → +5.263%` | 修复 **FC-03 (P1)**、**FC-09 (P2)** |
| **L03** | `discountingGravity.ts` | `Sim03DiscountingGravity.tsx` | 4/4 测验与 4 资产基准表精确吻合 | 3Y 现金牛 `-5.57%`；10Y 均匀 `-14.04%`；10Y 成长 `-22.65%`（MacD `8.88Y`）；Gordon `-50.00%`；房产可负担 `-27.5%` | 修复 **FC-05 (P1)**、**FC-10 (P2)** |
| **L04** | `centralBankToolbox.ts` | `Sim04CentralBankToolbox.tsx` | 4/4 测验准确；Box 3.5、TGA、ELB、Taylor 诚实声明到位 | Box 3.5 `$7,082B → $2,938B`；TGA `+$400B → $2,538B`；走廊单调与边界守卫 PASS；软着陆预设重校后 `π₁₆=1.75%` | 修复 **FC-04 (P1)**、**FC-14 (P1)**、**FC-13 (P2)**；新增回归单测 |
| **L05** | `bondDurationSvb.ts` | `Sim05BondDurationSvb.tsx` | 4/4 测验精确；SVB 全部官方数据与 LCR 不可缩放性无误 | 2Y `-5.64%`；10Y `-23.38%`；30Y `-46.36%`（凸性垫 `+21.07 pp`）；Table 15 `$13.70B→$11.82B (10.44%)`；HTM `-$16.90B` | 修复 **FC-01 (P1)**、**FC-11 (P2)**；强化回归单测 |
| **L06** | `yieldCurveProbit.ts` | `Sim06YieldCurveProbit.tsx` | 4/4 测验精确；Probit 非线性与期限溢价局限清晰 | Estrella–Mishkin Table 1 全 14 行最大误差 `0.1224 pp`；4 历史预设（`86.54% / 24.89% / 0.20% / 65.24%`）严丝合缝 | ✅ 零缺陷通过 |
| **L07** | `creditCycle.ts` | `Sim07CreditCycle.tsx` | 4/4 测验精确；Minsky 三阶段与合成谬误无过度断言 | 顶点 D/Y `132.26%`；DSR `10.58%→15.87% (+5.29 pp)`；硬去杠杆锁死 `132.26%` vs 软着陆 `103.87%`；Quiz 3 `4.8%→7.2%` vs `11.2%→16.8%` | ✅ 零缺陷通过 |
| **L08** | `fiscalDebtDynamics.ts` | `Sim08FiscalDebt.tsx` | 4/4 测验精确；OpenStax Table B6 / Ex B3 与 p.585 勘误到位 | 战后 `d₁₀=83.42%`；零赤字雪球 `133.63%`；赤字雪球 `167.92%`；Table B6 `2.1277x / $47.00`；Ex B3 `2.2857x / $131.25` | 修复 **FC-06 (P1)**；新增回归单测 |
| **L09** | `fxCapitalFlows.ts` | `Sim09FxCapitalFlows.tsx` | 4/4 测验精确；Fig. 16.9 泰国银行与 Ch.18 恒等式严谨 | UIP `18.89 / 19.44 / 19.63`；泰国银行 `40→50 (-$0.20M/-20%)`、`40→80+12% (-$0.56M/-56%)`；Ch.18 Q1/Q2 残差 `0` | 修复 **FC-08 (P1)**；新增回归单测 |
| **L10** | `macroQuadrants.ts` | `Sim10MacroQuadrants.tsx` | 4/4 测验精确；四象限启发定位与四大陷阱反洗脑彻底 | Q1 60/40 `+25.56%`；Q3 60/40 `-28.72%`（双杀触发）；Q4 10Y 债 `+24.61%`；科技打工人 `24 分/4 警报`；稳健家庭 `85 分/0 警报` | 修复 **FC-07 (P1)**；新增回归单测 |

---

## 4. 全量问题台账与修复复验记录（共 14 项：0 P0 · 9 P1 · 5 P2）

### P0 级（致命事实错误 / 伪造来源 / 核心公式反向）
> **无（0 项）**。全部 11 项原著勘误均已被提前拦截，6 份核心来源数据与 40 道测验标准答案无实质方向性错误，未发现任何虚构未读书籍引用。

---

### P1 级（实质逻辑漏洞、预设自相矛盾、文案与引擎结果不符 — 共 9 项，已全部修复）

#### `[FC-01 · P1]` SVB「Table 15：仅取消 AOCI 豁免」预设把加息冲击设为 `0 bps`，导致 HTM 浮亏显示 `$0B` 且亮绿灯“资本尚可覆盖”；且挤兑穿防线未自动实现 AFS 亏损
- **位置**：`components/Sim05BondDurationSvb.tsx:86-92, 762-767, 1111-1120`；`math/bondDurationSvb.ts:288-291`
- **根因与实测证据**：
  1. `lesson05.tsx:119` 明确引导读者点击「Table 15：仅取消 AOCI 豁免」来体会“为什么单取消 AOCI 豁免依然救不了警报？因为它根本碰不到藏在 HTM 里的巨额浮亏”。但原预设 `aociOnly` 传入 `rateShockBps: 0`，引擎算得 `htmMtmLossBillions = $0.00B`、`economicMtmEquityBillions = +$11.82B`、`solvencyStatus = 'solvent'`（绿色“资本尚可覆盖”），直接打脸正文核心结论！
  2. 原 `bondDurationSvb.ts:288-291` 在 `autoTaintedByRun === true`（存款外流 `$42B > $39.87B` 现金+AFS 防线，说明 100% AFS 已被抛售变现）且 `applyAociRemoval === false` 时，仅扣除了 HTM 浮亏而漏扣已实现的 AFS 亏损 `-$1.88B`，使 `mar9Run` 算出 `-$3.20B` 而非与 `economicMtmEquityBillions` 一致的 `-$5.08B`。
- **底稿依据**：`Doc05-Fed-SVB-Review` Table 14–15（p.103）及 March 8–9 抛售 AFS 变现实现 `$1.8B` 税后亏损与挤兑时间线（p.20–21）。
- **修复方案**：
  - 将 `aociOnly` 预设改为 `rateShockBps: 300`（与其他 4 个 SVB 2022:Q4 预设统一）；同步增强 `buildSvbInsight`，在 `accounting-illusion-insolvent && applyAociRemoval` 分支明确呈现 Table 15 `$13.70B → $11.82B (10.44% ≈ 10.4%)` 反事实与被遮蔽的 `-$16.90B` HTM 黑洞。
  - 在 `bondDurationSvb.ts` 引入 `const isAfsLossRecognized = applyAociRemoval || autoTaintedByRun;`，挤兑击穿 Cash+AFS 防线时强制确认 AFS 已实现亏损，并联动更新 `Sim05` 中 AOCI 开关按钮的禁用/勾选文案。
- **复验结果**：`aociOnly` 预设现精确输出 `effectiveCet1 = $11.82B (10.44%)`、`htmMtmLoss = -$16.90B`、`economicMtmEquity = -$5.08B`、`solvencyStatus = 'accounting-illusion-insolvent'`；`mar9Run` 精确输出 `effectiveCet1 = -$5.08B (-4.49%)` 并写入 `part1_modules1to5.test.ts` 回归断言（PASS）。

#### `[FC-02 · P1]` `simulateBankLoanCreation` 同时开启“回流还贷”与“跨行转账”时对已销毁存款双重扣减
- **位置**：`math/moneyCreation.ts:290-296`；`components/Sim01MoneyCreation.tsx:325-336, 485`
- **根因与实测证据**：原代码将 `refluxDestroyed = loanAmount * refluxRatio` 与 `interbankOutflow = loanAmount * interbankTransferRatio` 同时乘以毛贷款额 `loanAmount`。程序化实测当 `L = 50, reflux = 0.8, interbank = 0.8` 时，系统先销毁 `40` 存款，又转出 `40` 存款与准备金（合计从仅新增 `50` 的贷款存款中扣走 `80`，造成准备金骤降至 `-25`）；当 `reflux = 1.0, interbank = 1.0` 时，已被 100% 销毁的新存款竟还能再次 100% 跨行流失！
- **底稿依据**：`Doc01-BoE-Money-Creation`（p.3–5）复式记账与回流理论（Reflux Theory）：已回流注销的存款不再进入跨行清算。
- **修复方案**：改为对回流后存续的新增存款计算跨行转账：`const survivingNewDeposits = Math.max(0, loanAmount - refluxDestroyed); const interbankOutflow = survivingNewDeposits * interbankTransferRatio;`，并同步更新 `Sim01MoneyCreation.tsx` 的滑块提示与 `modernInsight` 组合说明。
- **复验结果**：`L=50, reflux=0.8, interbank=0.8` 现精确算得 `refluxDestroyed=40`、`interbankOutflow=8`（合计 `48 ≤ 50`）、`final.reserves=7`、`final.deposits=87`；`reflux=1.0, interbank=1.0` 时 `interbankOutflow=0`。已新增 `Regression FC-02` 单元测试（PASS）。

#### `[FC-03 · P1]` `Sim02` 零利率下限（ZLB）通缩警告框硬编码 `(0 - (-0.05)) / (1 - 0.05) = +5.26%`
- **位置**：`components/Sim02InflationFisher.tsx:396-399`
- **根因与实测证据**：ZLB 警告框在任意 `inflation < 0 && nominalRate <= 0.005` 条件下均会弹出，但括号里的算式写死了 `-5%` 的例子。用户把通胀拖到 `-3.0%`、名义利率 `0.0%` 时，页面会自相矛盾地打印：`把借款人的精确实际利率强行顶高到 +3.09%（(0 - (-0.05)) / (1 - 0.05) = +5.26%）`。
- **修复方案**：改为按实时 `nominalRate`、`inflation` 与 `fisher.exact` 动态拼装精确费雪算式。
- **复验结果**：任意负通胀与近零名义利率组合下，括号算式与粗体结果严格一致。

#### `[FC-04 · P1]` `Sim04` 过渡敏感拐点区解读文案硬编码 `+` 号，渲染出 `高出 IORB +-3 bps` 符号矛盾
- **位置**：`components/Sim04CentralBankToolbox.tsx:756, 1101`
- **根因与实测证据**：在默认 `ample2024` 走廊（`ON RRP 5.30%, IORB 5.40%, 贴现窗 5.50%`）下，进入过渡区 `x = 1.00` 时引擎输出 `effr = 5.365%`，`spreadToIorbBps = -3.45 bps`（低于 IORB、高于 ON RRP `+6.55 bps`）。第 756 行硬编码 `高出 IORB +${corridor.spreadToIorbBps.toFixed(0)} bps`，页面直接渲染出语法与方向双重矛盾的 **`高出 IORB +-3 bps`**！
- **修复方案**：按 `corridor.spreadToIorbBps >= 0` 动态分支显示“高出 IORB +X bps”或“距 IORB -X bps、已高出 ON RRP +Y bps”，并在第 1101 行指标卡用 `Math.max(0, corridor.spreadToOnRrpBps)` 消除浮点 `-0` 风险。
- **复验结果**：`x = 1.00` 正确显示“距 IORB -3 bps、已高出 ON RRP +7 bps”，彻底消除 `+-` 符号冲突。

#### `[FC-05 · P1]` `Sim03` Gordon 奇异点警告在“基准态触雷、冲击态有效”时打印出 `分母 (r − g) = 2.50% ≤ 0.50%` 逻辑悖论
- **位置**：`components/Sim03DiscountingGravity.tsx:285-287`
- **根因与实测证据**：`gordonSingularityHit` 在 `!gordonBase.valid || !gordonShock.valid` 时触发，但警告文案固定读取 `gordonShock.discountRate` 和 `gordonShock.spread`。当 `baseRf = 2%`, `shockedRf = 5%`, `ERP = 4%`, `g = 6.5%` 时，基准态 `r−g = -0.50%` 失效而冲击态 `r−g = +2.50%` 合法，文案却打印 `分母 (r − g) = 2.50% ≤ 0.50% 警戒线！`
- **修复方案**：新增 `const badSide = !gordonShock.valid ? gordonShock : gordonBase;`，明确指明是“冲击后”还是“基准态”触碰奇异点并打印该侧真实的 `discountRate` 与 `spread`。
- **复验结果**：无论基准态还是冲击态触及奇异点，不等式两端数值始终严密成立。

#### `[FC-06 · P1]` `Sim08` 税前口径合法滑块组合可使国内再支出斜率 `b < 0`，导致柱图标签打印 `$-0.08` 且缺乏经济学边界说明
- **位置**：`components/Sim08FiscalDebt.tsx:235, 824-853`
- **根因与实测证据**：在合法滑块区间内设 `mpc = 0.40, t = 0.45, mpi = 0.30`（`pre-tax` 口径），引擎算得 `b = 0.40×(1-0.45) - 0.30 = -0.080 < 0`、`k = 0.926x < 1`，第 2 轮边际支出 `-0.08`（级数正负震荡）。原 SVG 代码把负高度压扁至底线却在上方打印畸形货币符号 `$-0.08`，且未向读者解释该参数组合违反现实开放经济 `MPI ≤ MPC·(1-t)` 约束。
- **修复方案**：新增条件警报条（当 `multRes.spendingSlope < 0` 时提示 `MPI > MPC·(1-t)` 经济学边界与税后口径切换建议），并将 SVG 负值标签规范格式化为 `-$0.08` 辅以琥珀色区分。
- **复验结果**：已新增 `Regression FC-06` 单元测试覆盖税前负斜率 vs 税后正斜率边界（PASS）。

#### `[FC-07 · P1]` 第 10 课行动步骤声称“补足 6 个月现金 + 降低浮息债和行业同源度 → 综合防坑评分涨到 90+ 分”，与面板 B 实际打分算法矛盾
- **位置**：`lessons/lesson10.tsx:132`；`components/Sim10MacroQuadrants.tsx:1042`
- **根因与实测证据**：对默认「高薪高杠杆科技打工人」（`月收入 35,000 / 月供 13,500`，当前 DSR `38.6%`）执行程序化验算：即使把现金补到 6 个月（25/25）、浮息债降到 0%（综合压力 DSR 仍有 `48.2%`，负债维仅 `7/25`）、未投保比例 0%（25/25）、行业同源度 0%（25/25），总分最高仅达 **`82 / 100`**；即使一键切到「稳健抗震家庭」预设，实际得分也仅为 **`85 / 100`**（并非“推向满分”）。必须同步压低月供杠杆才能突破 `90+`。
- **修复方案**：修订 `lesson10.tsx:132` 与 `Sim10MacroQuadrants.tsx:1042`，明确列出需同步压低月供负担与未投保集中度（并准确标出稳健家庭预设为 `85 分零警报`，继续压低杠杆可达 `90–100 分`）。
- **复验结果**：已新增 `Regression FC-07` 单测锁定 `balanced-family === 85` 且压低月供后 `fortress >= 90`（PASS）。

#### `[FC-08 · P1]` `Sim09` 当泰铢升值（`shockedFx < 40`）时，渲染双重否定 `美元贬值 -12.5%` 及符号颠倒的“汇兑亏损”
- **位置**：`components/Sim09FxCapitalFlows.tsx:577, 581, 804`
- **根因与实测证据**：滑块 `sim09-shocked-fx` 允许最小拖至 `35`（`E₀ = 40`）。当 `shockedFx = 35` 时，`usdAppreciationPct = -0.125`，第 581 与 804 行拼装 `美元${... ? '升值' : '贬值'} ${fmtSignedPct(mismatch.usdAppreciationPct)}` 输出 **`美元贬值 -12.5%`**；且若此时叠加大额坏账触发破产，第 577 行仍把正的 `fxOnlyPnlUsd (+$0.14M)` 硬写成 `汇兑亏损（-$0.14M）`。
- **修复方案**：两处均改用 `Math.abs(mismatch.usdAppreciationPct * 100).toFixed(1)%` 配合“升值/贬值”文字，并按 `mismatch.fxOnlyPnlUsd` 正负动态切换“汇兑亏损/汇兑收益”。
- **复验结果**：`shockedFx = 35` 现准确输出 `美元贬值 12.5% · 泰铢对美元升值 14.3%`，并已新增 `Regression FC-08` 单测验证泰铢升值分支（PASS）。

#### `[FC-14 · P1]` `Sim04` 预设「1993–95 预防性软着陆 (+250 bps)」实际把通胀砸成负值（`-0.21%` 通缩）并亮起红色「高危过冲」警报
- **位置**：`components/Sim04CentralBankToolbox.tsx:138-146`；`lessons/lesson04.tsx:225`
- **根因与实测证据**：`lesson04.tsx:225` 引导读者在页签 2 对比“沃尔克式紧缩”与“软着陆”。但程序化实测原 `softLanding` 预设（`rateShockBps: 250, lagQuarters: 4, initialInflation: 3.2, initialGap: 0.8`）在 `simulateLaggedTransmission` 中算出 `peakGap = -1.92%`、**`finalInflation = -0.21%`**（通缩！）、**`overshootRisk = true`**，界面当场亮出红色「高危过冲」并吐槽“只看后视镜开车的经典代价”，与预设标题“预防性软着陆”完全背道而驰！
- **修复方案**：将 `softLanding` 预设重校为同 4 季滞后下的温和预防性冲击 `rateShockBps: 125`（且诚实更名为「预防性软着陆风格化剧本 (+125 bps)」，不与正文历史 `3.0% → 5.8%` 真实数值混淆），同步更新 `lesson04.tsx:225` 按钮名称引用。
- **复验结果**：重校后程序化实测 `peakGap = -0.92%`、`finalInflation = 1.75%`（平滑贴近 2% 目标锚）、`overshootRisk = false`（绿灯“可控收敛”），并新增 `Regression FC-14` 单元测试锁定（PASS）。

---

### P2 级（舍入精度、语义标签与数据出处透明化 — 共 5 项，已全部修复）

#### `[FC-09 · P2]` 第 2 课 1960–2020 美国实际 GDP 等式左边四舍五入后与右边 `+462.9%` 相差 `0.3 pp`
- **位置**：`lessons/lesson02.tsx:94`
- **实测证据**：`(1 + 37.52) / (1 + 5.84) - 1 = 38.52 / 6.84 - 1 = +463.16% ≈ +463.2%`，而 `+462.9%` 是用 OpenStax 原始未舍入水平 `(18,392.3 - 3,267.5) / 3,267.5` 算出的（见 `Doc03` `chunk_0022.md`）。
- **修复**：改为 `(1 + 37.52) ÷ (1 + 5.84) − 1 ≈ +463.2%（按 OpenStax 原始未舍入实际 GDP 水平精确算得 +462.9%）`。

#### `[FC-10 · P2]` 第 3 课 10Y 后置成长股麦考利久期舍入误差（`~8.8` vs `8.88`）及 `Sim03` 静态 NOI 提示未跟随盈利滑块联动
- **位置**：`lessons/lesson03.tsx:87`；`components/Sim03DiscountingGravity.tsx:565`
- **实测证据**：程序化计算 `backloaded-growth-10y` 在 `r = 2%` 下精确麦考利久期为 `8.88 年`（四舍五入应为 `~8.9 年`）；`Sim03` 当 `cashFlowBoostPct !== 0` 时实际 `annualNoi` 按 `24000 * (1 + cashFlowBoostPct)` 缩放，但第 565 行 `helpText` 仍静态显示 `$24,000`。
- **修复**：修正 `lesson03.tsx:87` 为 `~8.9 年`，并将 `Sim03` 第 565 行 `helpText` 改为动态展示联动后的年净租金。

#### `[FC-11 · P2]` SVB `$173.1B` 总存款与 `$13.8B` 现金（合计 `$39.87B` 防线）的来源口径透明化
- **位置**：`math/bondDurationSvb.ts:129-134`；`components/Sim05BondDurationSvb.tsx:1100`；`lessons/lesson05.tsx:123, 360`
- **核查证据**：逐页检索 `Doc05-Fed-SVB-Review` 原文提取文本，证实报告明确给出了 `$211.8B` 总资产、`55%` 证券、`78%` HTM、`6.2Y` 久期、`89%` 存款占比、`94%` 未投保、Table 14 AFS 公允值 `$26,069M`、Table 15 CET1 `$13,697M → $11,817M` 与 `>$40B / >$100B` 挤兑额，但并未直接打印 `$173.1B` 与 `$13.8B` 字面数字（该两数为 2022:Q4 10-K / Table 1 比例锚定校准值）。
- **修复**：在数学引擎注释、模拟器提示与课程/测验题文案中统一标注“2022:Q4 现金校准（~$13.8B）+ Table 14 AFS 公允值（$26.07B）≈ $39.87B”。

#### `[FC-12 · P2]` `Sim01` 传统乘数滑块在现金漏出 `c > 0` 时仍标为“初始新增存款 D0”，易令细心读者困惑首轮法定准备金为何为 `$0.9M` 而非 `$1.0M`
- **位置**：`components/Sim01MoneyCreation.tsx:928-941`
- **实测证据**：当 `c = 10%`、`initialDeposit = $10M` 时，引擎按标准货币基数公式将 `$10M` 拆分为首轮存款 `$9.091M`（法定准备金 `$0.909M`）+ 现金 `$0.909M`，乘数 `3.9286x`、总 M1 `$39.29M`。
- **修复**：在 `currencyDrainRatio > 0` 时动态切换标签为「初始货币注入 ΔB（$ 百万）」并说明「按 `1/(1+c)` 拆分为首轮存款与流通现金」。

#### `[FC-13 · P2]` `Sim04` 联储资产负债表极端缩表 + TGA 吸金 + 取现叠加可将准备金拖至负值（`-$762B`）却无会计下限说明
- **位置**：`components/Sim04CentralBankToolbox.tsx:759-763`
- **实测证据**：当 `qeDeltaB = -2000, tgaDeltaB = +1200, currencyDeltaB = +500` 时，`after.reserves = -$762B`。
- **修复**：在 `buildCorridorInsight` 新增 `after.reserves <= 0` 专属分支，解释现实中银行体系总准备金不可能跌破 `$0`，触零前银行会被迫动用贴现窗/常备回购便利借钱从而被动扩张联储资产端。

---

## 5. 修复后自动化复验与最终签字

### 5.1 自动化测试与类型检查实录

```text
$ cd web && npx vitest run src/courses/money-rates-macro
 ✓ src/courses/money-rates-macro/math/__tests__/part1_modules1to5.test.ts (21 tests) 9ms
 ✓ src/courses/money-rates-macro/math/__tests__/part2_modules6to10.test.ts (17 tests) 6ms
 Test Files  2 passed (2)
      Tests  38 passed (38)

$ cd web && npx tsc --noEmit
 (exit code 0 — 0 TypeScript errors)
```

### 5.2 目录隔离复核
经 `git status --short` 核查，本轮红队审查与修复仅修改了 `web/src/courses/money-rates-macro/` 下受控文件并产出本报告 `reviews/money-rates-macro/01_fact_check.md`，未触碰 `ml-tree-models/`、`quant-intuition/`、`web/src/shell/`、`registry.ts` 或 `digests/`。

### 5.3 Round 1 红队核查签字
- **结论**：✅ **Round 1 Fact-Check PASS**。全课 10 篇正文、40 道情景测验、10 个互动模拟器与 11 个纯数学引擎现已达到「来源绝对诚实、公式符号精确、文案与引擎结果 100% 闭环、11 项原著勘误零泄露、10 条防洗脑红线全面落位」的高标准，批准进入 **Round 2 零基础读者试读与教学法审查（`02_pedagogy_review.md`）**。
