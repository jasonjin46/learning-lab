# Round 1 独立专业红队事实与数学核查报告（`investing-and-allocation`）

> **审稿角色**：Round 1 Independent Red-Team Fact-Checker（依据 `AGENTS.md` 铁律 1–5 独立执行）  
> **核查对象**：`web/src/courses/investing-and-allocation/` 全量 36 个文件（`index.ts`、10 篇完整课程与 40 道测验题、10 个互动模拟器组件、12 个纯数学与挑战引擎文件、3 套单元测试套件）  
> **对照底稿**：  
> - `digests/investing-and-allocation/MASTER_KNOWLEDGE_BASE.md`（Lessons 1–10 跨文献综合知识体系）  
> - `digests/investing-and-allocation/CONTROVERSIES_AND_BOUNDARIES.md`（五大核心分歧与假设失效边界）  
> - `digests/investing-and-allocation/reading_ledger.json`（核验 15 份 100% 通读来源、`41 / 41 chunks`、`697,171` 字符）  
> - `sources/investing-and-allocation/MISSING_SOURCES.md`（SPIVA、Trinity Study 1998、Bengen 1994、Guyton-Klinger 2006、Vanguard 旧版低费指数 PDF 的 403/404 拦截记录，及 5 本未入库版权著作清单）  
> **最终裁定**：✅ **PASS AFTER REMEDIATION（检出 6 项问题并全部修复复验通过）**  
> **问题统计**：P0（致命来源造假/不可用核心公式）**0 项**｜P1（实质数学基准偏差、默认困境状态失真、提示/年份与引擎冲突）**4 项（全部修复并复验）**｜P2（UI 引导语与预设条件精度对齐）**2 项（全部修复并复验）**  
> **自动化复验**：`npx vitest run src/courses/investing-and-allocation/` **34 / 34 PASS**（3 套测试文件全过）；`npx tsc --noEmit` **0 Errors**；`uv run scripts/verify_coverage.py investing-and-allocation` **41 / 41 chunks (100.0% PASS)**。

---

## 1. 审稿范围与四维红队核查方法

本次独立红队审查严格按照 `SPEC.md` 与 `AGENTS.md` 执行全量逐行核验，覆盖以下四个维度：

1. **来源绝对诚实扫描（铁律 2）**：对 `web/src/courses/investing-and-allocation/` 全量 36 个文件执行关键词全局检索，核查是否出现虚构未入库商业专著（Malkiel、Bogle、Siegel、Bernstein、Graham）引用，或将 `MISSING_SOURCES.md` 中因 HTTP 403/404/付费墙未落盘的文献（SPIVA、Trinity Study 1998、Bengen 1994、Guyton-Klinger 2006、Vanguard 旧版独立低费指数报告）冒充为已完整精读来源；精确比对 `index.ts` 中 `sourceInfo` 与 `reading_ledger.json` 的整数字段。
2. **公式、实证数值与边界条件交叉核验**：逐课对照 `MASTER_KNOWLEDGE_BASE.md` 与 `CONTROVERSIES_AND_BOUNDARIES.md`，验算费雪实际回报公式、Vanguard `$100k @ 6%` 30 年费率侵蚀、夏普 (1991) 扣费前零和恒等式与 Russell 3000 右偏分布、Vanguard 1976–2022 成本平均 ~68%/65% LS 胜率与前景理论逆转、Markowitz (1952) 协方差支配与相关性突变、2002–2022 60/40 漂移至 71/29 与 76/24、Bridgewater 全天候四象限与 AQR 1926–2010 杠杆风险平价（-0.79 偏度、8.30 峰度、2022 双杀与融资利差）、Fama-French (1993) 五因子均值及 `corr(SMB, HML) = -0.08`、1973 vs 1974 回报顺序分叉与动态护栏（64%→91%）、以及 2020 年 3 月踏空 23 pp 与 VLCM 储蓄率跃迁（3%–9%→91%–94%）。
3. **程序化「正文 vs 模拟器 vs 数学引擎 vs 测验」联调验算**：通过 esbuild 编译独立验算脚本并直连全部 `math/*.ts` 导出函数，验证 10 个 `DEFAULT_L0X_DILEMMA` 默认态是否均 `isSolved === false`、按 `hint` 提示与 UI 滑块步长能否顺利通关、所有基准预设与曲线输出是否与正文描述严格自洽，以及 40 道情景测验题的数学逻辑、`correctIndex` 与 `optionFeedback` 完整性。
4. **元数据与 SSR 安全性审计**：检查 `concepts` 数量（15–25 区间）、`lessonId` 引用完整性、7 种合法 `EpistemicKind` 字面量校验，以及渲染正文/属性中零 literal `NaN`/`Infinity` 泄露。

---

## 2. 来源诚实、台账核对与元数据审计

| 核查项 | 检索与比对对象 | 核查结果 | 证据锚点 |
|---|---|---|---|
| 未入库商业专著零伪造引用 | `Malkiel / Bogle / Siegel / Bernstein / Graham` 全目录检索 | ✅ PASS | 5 位作者仅在 `index.ts:220`（`missingNote` 诚实声明）出现各 1 次，全课正文、`rigorousBasis` 与数学注释零伪造引用或虚构页码 |
| 受阻外部基准诚实标注 | `SPIVA / Trinity / Bengen / Guyton / Klinger / Case for Low-Cost` | ✅ PASS | `index.ts:220`、`lesson03.tsx:96,139`、`lesson09.tsx:33,128`、`activeVsIndex.ts:12`、`sequenceAndWithdrawal.ts:12` 均明确标注为「未落盘精读外部经典基准」并指向 `MISSING_SOURCES.md` |
| `sourceInfo` 整数级台账核对 | `index.ts:136-221` vs `reading_ledger.json` | ✅ PASS | 精确一致：`totalSources = 15`、`totalChunks = 41`（全部 `"status": "digested"`）、`coveragePct = 100`、`totalSourceChars = 697171`（按文档求和与按分块求和均为 `697,171`） |
| 概念词典、测验与类型检查 | `index.ts` + `lesson01.tsx`–`lesson10.tsx` | ✅ PASS | `concepts = 18`（符合 15–25 规范）且 `lessonId` 100% 命中 `lessons[0..9]`；40 道测验每题 4 选项且 3 个错误选项均配备针对性 `optionFeedback`；全目录渲染文稿零 literal `NaN`/`Infinity` 泄露 |

---

## 3. 逐课全量核查总表（Lessons 01–10 · 100% 覆盖）

| 课次 | 数学引擎 | 互动模拟器 | 核心公式与实证锚点验算 | 默认困境与提示通关验算 | 检出问题与处置 |
|---|---|---|---|---|---|
| **L01** | `assetClasses.ts` | `Sim01AssetClasses.tsx` | 费雪公式 `(1+r_real)(1+π)=1+r_nom` 精确闭合；DMS 1901–2022 (`4.7%/7.1%/8.1%`)、2/10/30 年储蓄贡献 (`94%/80%/51%`) 无误 | 默认 `90% 现金 + 10% 加密` 实际回报 `0.80%`、`isSolved = false`；「全天候抗通胀均衡」预设通关 | ✅ 零缺陷通过 |
| **L02** | `compoundingFees.ts` | `Sim02CompoundingFees.tsx` | 修正后 `$100k @ 6%` 30 年基准：`0.1% → $557,455`、`0.7% → $466,004`、`1.3% → $389,521`、`2.0% → $315,970`（`-43.3%`），与原报告 p.14 (`$557,383 → $317,081, -43.1%`) 一致 | 默认 `1.65%` 费率 + `1.10%` 税耗吞噬 `47.1%`、`isSolved = false`；`0.08%`+延税预设通关 | 修复 **`IAA-FC-02` (P1)** |
| **L03** | `activeVsIndex.ts` | `Sim03ActiveVsIndex.tsx` | 夏普 (1991) 扣费前恒等式在任意 `passiveMarketShare ∈ [0.05, 0.80]` 严格成立；Russell 3000 (`+11.5%` vs 中位 `+3.2%`, `17%`) 与 `$570B` 准确 | 默认 `115 bps, conc=75` 跑输概率 `83.1%`、`isSolved = false`；`10 bps, conc=10` 通关 | ✅ 零缺陷通过 |
| **L04** | `dcaVsLumpSum.ts` | `Sim04DcaVsLumpSum.tsx` | 1976–2022 胜率 `68%/65%`、9 市场 `61.6%–73.7%`、第 5 百分位 `$85,906 vs $82,947`、前景理论 `λ=2.50` 反转准确 | 默认 `36m` 牛市留存 `88.1%`、`isSolved = false`；`3–6m` 均保留 `95.9%–98.2%` 且 V 崩缓冲 `5.1–13.6 pp` 通关 | ✅ 零缺陷通过 |
| **L05** | `efficientFrontier.ts` | `Sim05EfficientFrontier.tsx` | 二/三资产协方差、闭合解 GMV、CML 切点 M 精确；Rubinstein "误差最大化器" 与 2022 相关性跳正边界完整 | 默认 `100% 股, ρ=+0.60` 波动 `18.00%`、`isSolved = false`；`45/40/15, ρ=-0.15` 通关 | 修复 **`IAA-FC-04` (P1)** |
| **L06** | `rebalancing.ts` | `Sim06Rebalancing.tsx` | `2002–2022` 零现金流漂移 `72.4% (2006) → 75.9% (2022)`；含 `$4k/yr` 默认现金流漂移 `71.7% → 73.7%`；震荡市正再平衡红利 | 默认 `never` 最大偏离 `14.9 pp`、`isSolved = false`；`annual`/`band-5` + 现金流补低配通关 | 修复 **`IAA-FC-05` (P2)** |
| **L07** | `riskParity.ts` | `Sim07RiskParity.tsx` | 欧拉风险分解 `ΣRC_i ≡ σ_p` 严格闭合；常态 60/40 股票风险垄断 `>90%` (`100.3%` 含负相关对冲)；AQR `-0.79` 偏度/`8.30` 峰度准确 | 默认 60/40 `isSolved = false`；「一键求解 ERC」(`1.25x`) 最高风险占比 `25.5%`、2022 跑赢 60/40 `+4.8 pp` 通关 | 修复 **`IAA-FC-06` (P2)** |
| **L08** | `factorInvesting.ts` | `Sim08FactorInvesting.tsx` | FF (1993) 五因子月均值与 `corr(SMB, HML) = -0.08` 精确；小盘成长负截距 `-0.34%/mo (t=-3.16)` 及严禁个股外推边界完整 | 默认 `s=1, h=1, fee=85bps, pain=12%` 于 **第 3 年** 割肉、`isSolved = false`；温和载荷+`Quality`+`20bps` 通关 | 修复 **`IAA-FC-03` (P1)** |
| **L09** | `sequenceAndWithdrawal.ts` | `Sim09SequenceWithdrawal.tsx` | 校准后默认困境 **第 23 年耗尽**、`early-crash` vs `early-boom` 算术/几何均值严格相等；`1973` 第 24 年耗尽 vs `1974` 留存 `$163k` 正遗产；64%→91% 数据准确 | 默认 `5.2%` 刚性 `isSolved = false`；`dynamic-guardrail + 4.2% + 50%股` 全程存活、`91%+` 成功率、最低消费 `$32.6k ≥ $30k` 通关 | 修复 **`IAA-FC-01` (P1)** |
| **L10** | `behavioralIps.ts` | `Sim10BehavioralIps.tsx` | 错过最好 10 天蒸发 `38.6%`（约 40%）；2020-03 踏空 `23 pp`；VLCM 储蓄率 `5%→20%` 成功率 `3%–9%→91%–94%` 准确 | 默认脆弱账户韧性 `10/100`、`isSolved = false`；「完整 IPS 堡垒」预设直接达标通关 | ✅ 零缺陷通过 |

---

## 4. 全量问题台账与修复复验记录（共 6 项：0 P0 · 4 P1 · 2 P2）

### P0 级（致命事实错误 / 伪造来源 / 核心公式反向）
> **无（0 项）**。全部 15 份一手来源与 `reading_ledger.json` 整数级一致，未发现任何虚构未读商业著作或伪造外部论文行为；40 道测验题经逐题验算答案与解析全部正确。

---

### P1 级（实质数学基准、默认困境状态或文案与引擎冲突 — 共 4 项，已全部修复并复验）

#### `[IAA-FC-01 · P1]` 第 9 课默认困境未破产（`$610,215` 存活）且 `1973 vs 1974` 均归零、模式切换文案不准确
- **位置**：`web/src/courses/investing-and-allocation/math/sequenceAndWithdrawal.ts:88-130, 271-274`、`components/Sim09SequenceWithdrawal.tsx:98-115, 319`、`lessons/lesson09.tsx:45`、`math/challenges.ts:189`
- **核查证据**：
  1. 原先 `buildRealReturnSequence` 在 `early-crash` 第 4–6 年给予 `+17.8%/yr` 且第 7–40 年长期均值高达 `~7.07%/yr`（整条路径几何年化 `6.69%`），导致 `DEFAULT_L09_DILEMMA`（40 年、5.2% 刚性提款、85% 股票、1.0% 低回报逆风）不仅未如第 9 课正文和提示所言「在第 21 年左右破产」，反而以 `$610,215` 存活到第 40 年，使闯关第 1 项检查点默认即显示绿勾；
  2. 同理，`historical-1973` 与 `historical-1974` 路径下，1974 退休者也跌至 `$0` 归零，未能复现 Vanguard-BearRetire-2020 p.3「1973 耗尽 vs 1974 留下遗产」的分叉；
  3. `Sim09SequenceWithdrawal.tsx` 在切换至 `historical-1973`/`historical-1974` 时仍错误提示「两条曲线拥有完全一模一样的算术均值与几何年化回报，只是把涨跌顺序颠倒了一下」（实际上 1973 与 1974 路径并不完全对称）。
- **修复与复验**：重新校准 `buildRealReturnSequence`，使 `DEFAULT_L09_DILEMMA` 在第 **23 年**真实耗尽归零（`$0`），`early-boom` 逆序依然保持完全相同的算术均值与几何 CAGR 并高额存活；`dynamic-guardrail` + `4.0%–4.3%` + `45%–55%` 股票方案在 40 年压测下全部存活且最低年消费均 `> $31,900 ≥ $30,000`；`1973` 路径在第 24 年耗尽而 `1974` 留存 `$163,425` 遗产；同步更新 `Sim09SequenceWithdrawal.tsx` 分模式提示语及 `lesson09.tsx`、`challenges.ts` 中的破产年份锚点（第 23 年）。

#### `[IAA-FC-02 · P1]` 第 2 课 `$100k @ 6%` 30 年基准函数按 6.168% 有效年化多算了 $27,162
- **位置**：`web/src/courses/investing-and-allocation/math/compoundingFees.ts:163-178`、`components/Sim02CompoundingFees.tsx:361-383`
- **核查证据**：`Vanguard-Principles` p.14 明确以 **每年 6% 有效年化复利** 计算 `$100,000` 持有 30 年期末余额（`0.1%: $557,383`、`2.0%: $317,081`，侵蚀 `-43.1%`），`lesson02.tsx:26, 121` 亦准确引用该组数字。但 `computeMonthlyFeeComparisonBenchmark` 原实现采用 `(0.06 - fee) / 12` 按月复利（等同于 `6.168%` 有效年化），导致模拟器底部「先锋基准卡」表格显示 `$584,545`（0.1%）和 `$331,350`（2.0%），与同课正文相差逾 $27k。
- **修复与复验**：将 `computeMonthlyFeeComparisonBenchmark` 修正为先将有效年化 `grossAnnualReturn` 折算为等值月利率 `Math.pow(1 + grossAnnualReturn, 1 / 12) - 1` 再扣除月度费率 `feeRate / 12`，产出 `$557,455 / $466,004 / $389,521 / $315,970`（`-43.3%`），与原报告误差收敛至 0.3% 以内，并在表格注脚明示先锋年末一次性扣费原值 `$557,383 → $317,081`（`-43.1%`）。

#### `[IAA-FC-03 · P1]` 第 8 课默认因子寒冬割肉年份文案（「第 2 年」）与引擎实际（「第 3 年」）冲突
- **位置**：`web/src/courses/investing-and-allocation/components/Sim08FactorInvesting.tsx:123`、`lessons/lesson08.tsx:51`
- **核查证据**：`simulateFactorPortfolio(DEFAULT_L08_DILEMMA)` 实测第 1 年相对回撤 `5.90%`、第 2 年 `11.53%`（未触及 `12%` 止损线）、**第 3 年** `17.07%` 才触发投降（`abandonYear = 3`）。页面顶部状态徽章和 `ChallengeCard` 均显示「第 3 年」，但引导语和第 8 课正文却写为「第 2 年就触发止损/割肉」。
- **修复与复验**：已将两处文案统一修正为「第 3 年」，与引擎 `abandonYear === 3` 完全一致。

#### `[IAA-FC-04 · P1]` 第 5 课 `challenges.ts` 通关提示参数上限（`ρ = 0.05`）实测无法通关
- **位置**：`web/src/courses/investing-and-allocation/math/challenges.ts:149`
- **核查证据**：原 `hint` 建议「把股债相关性 ρ 调到 `-0.20 至 0.05`，并配置约 `45% 股票 + 40% 国债 + 15% 黄金（或 50/50 股债）`」。程序化校验显示 `45/40/15` 在 `ρ = 0.05` 时夏普仅为 `0.44 < 0.45`（`ρ = 0.00` 时仍未达 0.45），`50/50` 在 `ρ = 0.05` 亦未达标，学习者若照提示区间上沿操作会卡关。
- **修复与复验**：已将 `hint` 精准收紧为可 100% 通关区间：「把股债相关性 `ρ` 调到 `-0.25 至 -0.05`（例如 `-0.15`），并配置约 `45% 股票 + 40% 国债 + 15% 黄金`（或 `50/50` 股债在 `ρ ≤ -0.15` 下）」。

---

### P2 级（UI 描述精度与预设口径对齐 — 共 2 项，已全部修复并复验）

#### `[IAA-FC-05 · P2]` 第 6 课默认含现金流场景漂移终点（`73.7%`）与零现金流案例（`76%`）表述混淆
- **位置**：`web/src/courses/investing-and-allocation/components/Sim06Rebalancing.tsx:101`、`lessons/lesson06.tsx:48`
- **核查证据**：`DEFAULT_L06_DILEMMA` 携带 `$4,000/年` 新增现金流，2022 年漂移终点为 `73.7%`（零新增现金流时为 `75.9%`，匹配 Vanguard 原文 `76/24`）。引导语直接让用户看默认状态称「2022 年漂到 76%+」不够严谨。
- **修复与复验**：已明确区分「默认含每年新增现金流下 2022 年漂到近 `74%`（若完全零新增资金更会飙至 `76%`）」。

#### `[IAA-FC-06 · P2]` 第 7 课引导语在默认 2022 滞胀情景（87.0%）下与常态 >90% 风险垄断概念对齐
- **位置**：`web/src/courses/investing-and-allocation/components/Sim07RiskParity.tsx:134`
- **核查证据**：默认情景为 `2022 滞胀加息`（股债相关性 `+0.62`），股票风险占比为 `87.0%`，而第 7 课主旨强调常态负相关下股票垄断超 `90%` 风险。
- **修复与复验**：引导语已精准表述为「在常态股债负相关下垄断了超 90% 风险（当前所选情景下占 `87.0%`）」，逻辑无歧义。

---

## 5. 修复后最终自动化复验结论

- `cd web && npx vitest run src/courses/investing-and-allocation/`：**3 个测试文件 / 34 个测试用例 100% PASS**。
- `cd web && npx tsc --noEmit`：**退出码 0（`investing-and-allocation/` 零诊断错误）**。
- `uv run scripts/verify_coverage.py investing-and-allocation`：**41 / 41 chunks (100.0% PASS)**。
