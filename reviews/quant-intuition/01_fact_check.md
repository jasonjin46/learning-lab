# Round 1 专业红队核查报告（Iron Law 5 · Fact-Check）

- **核查课程**：`quant-intuition`（量化交易直觉与风控实战，共 10 课）
- **审稿角色**：独立量化金融专业红队核查员（Round 1 of Iron Law 5）
- **审稿基准**：`digests/quant-intuition/MASTER_KNOWLEDGE_BASE.md`、`digests/quant-intuition/CONTROVERSIES_AND_BOUNDARIES.md`（重点核验第 4 章 12 处原论文勘误与第 5 章 10 条防洗脑红线）、`sources/quant-intuition/MISSING_SOURCES.md`，以及 `Doc07` / `Doc08` / `Doc09` 原始精读块与提取原文（含 `Doc09` Table 1 & Table 3 原表）
- **最终结论**：初审检出 **0 项 P0、11 项 P1、6 项 P2**（共计 17 项具体问题，含 1 项构建告警优化），**全部已当场打回修复并完成二次实测复核**；新增回归单元测试后，`npm test`（46/46 PASS）与 `npm run build`（0 errors, 0 warnings）均 **100% 通过**。

---

## 一、审稿范围与核查方法

### 1.1 全量审稿对象（100% 无抽样全覆盖）
| 资产类别 | 核查范围 | 数量 |
| :--- | :--- | :---: |
| 课程正文、严谨依据卡片与测验 | `web/src/courses/quant-intuition/lessons/lesson01.tsx` – `lesson10.tsx` + `index.ts` | 10 课 / 40 道测验 |
| 交互式模拟器 UI 与动态解读文案 | `web/src/courses/quant-intuition/components/Sim01*.tsx` – `Sim10*.tsx` | 10 个模拟器 |
| 纯 TypeScript 数学引擎 | `web/src/courses/quant-intuition/math/*.ts`（含 `statsCore.ts` 与 10 大业务模块） | 11 个计算引擎 |
| 自动化单元测试与构建配置 | `math/__tests__/part1_modules1to5.test.ts`、`part2_modules6to10.test.ts`、`web/vite.config.ts` | 2 套单测 + 构建配置 |

### 1.2 四维交叉核验方法
1. **红线与引用诚实度全局扫描**：对全部课程代码与文案执行全库扫描（`Samuelson`、`12,780`、`AFML`、`Carver`、`Ernest Chan`、`Vince`、`Bandy`、`60%–90%`、`binance.com`），严格核验是否存在将 `MISSING_SOURCES.md` 版权书冒充已读、将 Samuelson 错归于 `Doc04-Kelly`、或把未直接抓取的 Binance 官方网页冒充一手阅读等违规引用。
2. **公式、符号与边界条件逐行对账**：逐课核对公式正负号（如 Coles Fréchet 正号参数化、PSR 分母 `-γ₃·SR` 负号、原峰度 `Normal = 3` vs 超额峰度 `0`、单期非年化夏普入参）、前提条件与反例边界是否完整呈现。
3. **文案 vs 模拟器程序化实测交叉核验**：通过 `esbuild + Node` 直接调用全部 10 个 TypeScript 数学引擎，在每个模拟器的默认参数、全部一键预设、关键滑块边界（如 `kellyC = 0.95`、`f = f_c`、`N = 46/88/100`、`monthsN = 36`、做空收取正资金费等）以及全部 40 道测验题数值设定上运行真实计算，将程序实际输出与页面文案、图表、提示语逐一比对。
4. **打回修复 → 回归单测 → 全量构建闭环**：每发现 1 项问题立即修改对应 `math/`、`components/`、`lessons/` 或 `vite.config.ts`，为关键数学与模拟器边界补写回归单元测试，最终执行 `npm test && npm run build` 复检。

### 1.3 核心硬指标与引用诚实度专检清单（100% PASS）
| 核查项 | 一手基准要求 | 实测核查结果 |
| :--- | :--- | :---: |
| 版权缺失书诚实度 | 严禁宣称读过 `MISSING_SOURCES.md` 书籍（AFML / Carver / Chan / Vince / Bandy） | ✅ **PASS**（仅在 `index.ts` 与 `lesson03.tsx` 明确标注为未纳入/待补充参考） |
| Samuelson 引用隔离 | 严禁将 Samuelson 归因于 `Doc04-Kelly` | ✅ **PASS**（全库零违规归因） |
| 交易所规则溯源诚实度 | Binance 5 步资金费与 Table B.1 须引 `Doc07-PerpFund`；HL / Bybit 须引 `Doc10-HL` / `Doc11-Bybit` | ✅ **PASS**（`lesson03.tsx:246` 诚实标注未直接抓取 `binance.com`，全部规则归源准确） |
| CSCV 组合数勘误 | `C(16, 8) = 12,870`（不得误用原文笔误 `12,780`） | ✅ **PASS**（代码与正文均用 `12,870`，仅在勘误注释中揭露原文笔误） |
| 峰度与夏普口径 | 原始峰度 `Normal = 3`（非超额 `0`）；PSR/DSR/MinTRL 内部严格用单期非年化 SR | ✅ **PASS**（引擎、测试与文案完全统一） |
| Doc05 对冲基金案例 | 24 个月：Normal `0.982` vs Non-normal `0.913`；`MinTRL = 4.99y / 59.895m` | ✅ **PASS**（引擎精确复现 `98.19% / 91.31% / 59.90m / 4.99y`） |
| Doc01 美债拍卖 DSR | `N=100` 时 `DSR = 0.9004`；非正态 `N≤46` 通过；正态误放宽至 `N=88` | ✅ **PASS**（实测 `90.04%`、`N=46 → 95.05%`、`N=88 → 95.07%`） |
| Doc03 MinBTL 红线 | 5 年历史最多约 `45` 次独立试错防纯噪声撞出 `SR ≥ 1.0` | ✅ **PASS**（`computeMinBtlYears(45, 1.0) = 4.97y`；修复 Quiz 1 `150` 次表述为 `超过 7 年，约 7.1 年`） |
| Doc06 Vol Targeting 边界 | 严禁声称波动率目标化可提升债券 / 外汇 / 商品夏普 | ✅ **PASS**（L8 与 L9 明确呈现非风险资产低波慢熊反例与 Harvey 结论） |
| Doc07 永续实证口径 | 资金费套利/死区占比 `52%–90%`（非 `60%–90%`）；基差收敛贡献 `71.6%–90.8%`；`BNBUSDT I=0 SR=-0.66 MaxDD=-33.61%` | ✅ **PASS**（数字全部精确核对） |
| Doc08 两世纪趋势 | `SR = 0.72, t = 10.5`；`1980–1990` 纯多头 `-0.03` vs 趋势 `1.05`；3 日超短趋势 2003 后消亡 | ✅ **PASS**（逐项对照 `Doc08` 原精读块核准） |
| Doc09 GEV / 黑天鹅 | Coles Fréchet `32.56% (1%) / 72.10% (0.1%)`；2020-03-12 `$8.43 亿 / 169.39% OI` | ✅ **PASS**（修复 `1d_standard_short` 正态参数与 L3 样本起止日期后 100% 对齐） |
| Doc10 HL & Doc11 Bybit | HL `F_8h / 8` 小时结、USDC/USDT Quanto、Oracle 计价；Bybit Mark Price 计价、8h→1h 静默切换、反向 1x 多 `-49.75%` vs 空 `∞` | ✅ **PASS**（全套公式与数值实测 100% 匹配） |

---

## 二、逐课红队核查结果总表（第 1–10 课）

| 课次 | 课程主题 | 公式准确性 | 前提与边界 | 引用诚实度 | 文案-模拟器一致性 | 测验严谨度（4 题） | 初审检出问题 | 复检终态 |
| :---: | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **第 1 课** | 期望值、胜率陷阱与凯利雏形 | ✅ 准确 | ✅ 完整 | ✅ 诚实 | ⚠️ 1 项 P2（`f = f_c` 边界提示） | ✅ 4/4 严谨 | 2 项 P2 | ✅ **已修复通过** |
| **第 2 课** | 回撤不对称、波动率拖累与水下煎熬 | ✅ 准确 | ⚠️ 1 项 P2（初始本金口径澄清） | ✅ 诚实 | ⚠️ 1 项 P2（`c=0.95` 硬编码 `1.0x/50%`） | ✅ 4/4 严谨 | 2 项 P2 | ✅ **已修复通过** |
| **第 3 课** | 永续合约机制、杠杆强平与标记价 | ✅ 准确 | ✅ 完整 | ⚠️ 1 项 P1（Doc09 样本日期错写） | ⚠️ 1 项 P1（Bybit 逐仓费提示与档位错配） | ✅ 4/4 严谨 | 2 项 P1 | ✅ **已修复通过** |
| **第 4 课** | 交易摩擦全景与 Clamp 资金费死区 | ✅ 准确 | ✅ 完整 | ⚠️ 1 项 P2（页码范围收紧） | ❌ 1 项 P1（250 交易日 vs 365 天口径冲突 + 做空收资费负号提示） | ✅ 4/4 严谨 | 1 项 P1 + 1 项 P2 | ✅ **已修复通过** |
| **第 5 课** | 策略体检：偏度、峰度、PSR 与 MinTRL | ✅ 准确 | ✅ 完整 | ✅ 诚实 | ⚠️ 1 项 P1（策略甲文案夸大 + 滑块方向笔误） | ❌ 1 项 P1（Quiz 4 `99.1%` 应为 `99.6%`） | 2 项 P1 | ✅ **已修复通过** |
| **第 6 课** | 过拟合魔术、DSR 与 MinBTL 门禁 | ✅ 准确 | ✅ 完整 | ✅ 诚实 | ❌ 1 项 P1（周频 `T` 错传日频 + 美债柱图 `SR₀` 错尺 + 静态文案） | ⚠️ 1 项 P1（Quiz 1 `近 7 年` 实为 `7.13 年`） | 2 项 P1 | ✅ **已修复通过** |
| **第 7 课** | 留出法污染、Walk-Forward 与 CSCV/PBO | ✅ 准确 | ✅ 完整 | ✅ 诚实 | ❌ 1 项 P1（`all_good` 上半区未生效 + `0` 柱边未对齐 + `PSR` 记法歧义） | ✅ 4/4 严谨 | 1 项 P1 | ✅ **已修复通过** |
| **第 8 课** | 凯利公式、半凯利与波动率目标 | ✅ 准确 | ✅ 完整 | ✅ 诚实 | ❌ 1 项 P1（`α_m∈(0.55,1)` 文案自相矛盾 + 符号/年份精校） | ✅ 4/4 严谨 | 1 项 P1 | ✅ **已修复通过** |
| **第 9 课** | 策略动物园、两百年趋势与真实分散 | ✅ 准确 | ✅ 完整 | ✅ 诚实 | ✅ 完全一致 | ✅ 4/4 严谨 | 0 项 | ✅ **一次性通过** |
| **第 10 课** | 极端行情防线：GEV 保证金与生死护栏 | ❌ 1 项 P1（`1d_standard_short` 正态参数错拷） | ✅ 完整 | ✅ 诚实 | ❌ 1 项 P1（“看断网击穿”预设未触发断网阻断日志 + 12.5%“高达”措辞） | ✅ 4/4 严谨 | 2 项 P1 | ✅ **已修复通过** |

---

## 三、发现的全部问题与打回修复清单

### P1 严重问题（共 11 项，全部修复并复检通过）

#### [FC-01 · P1] 第 10 课 `1d_standard_short` 正态 VaR 参数错拷反向永续标准差
- **位置**：`web/src/courses/quant-intuition/math/riskGuardrails.ts:143–152`
- **原代码问题**：`DOC09_GEV_PRESETS['1d_standard_short']` 误填为 `normalMeanPct: 0.0, normalStdPct: 4.766`（直接复制了反向永续的 `4.766%` 标准差），导致 Lab B 切换到「BTC 标准线性期货 · 做空」时，单日正态保证金算出 `11.09%`（`p=1%`）与 `14.73%`（`p=0.1%`），偏离原论文 Table 3 一整个百分点。
- **一手文献依据**：`Doc09-BTCLiq` Table 1（p.18）报告标准线性期货日度收益率 `ΔF` 均值为 `+0.35%`、标准差 `4.46%`（区别于反向永续 `ΔF̂` 的 `+0.14% / 4.76%`）；Table 3 Panel A（p.20）Short 列括号内单日正态基准值为 **`5.37% / 6.99% / 10.02% / 13.43%`**（对应 `-0.35 + 4.46 · z(1-p)`）。
- **修复方案**：更新 `1d_standard_short` 为 `normalMeanPct: -0.35, normalStdPct: 4.46`，并在 `part2_modules6to10.test.ts` 新增 4 个分位点回归测试。
- **复检结果**：✅ 实测输出 **`5.37% / 6.99% / 10.03% / 13.43%`**（与原论文 4 个分位点吻合至 `0.01%` 舍入精度），回归单测 PASS。

#### [FC-02 · P1] 第 10 课「仅本地降仓 (看断网击穿)」预设未能真正触发 `disconnect_blocked` 事件
- **位置**：`web/src/courses/quant-intuition/components/Sim10RiskCockpit.tsx:351–363`、`lessons/lesson10.tsx:118`
- **原问题**：点击「仅本地降仓 (看断网击穿)」预设时，在 `black_thursday_50` 默认断网窗口 `12h–19h` 开始之前，15x 杠杆早在第 `4h` 和第 `8h` 就已把两级回撤阶梯全部触发完毕且未开单日熔断，导致进入 `12h` 断网后事件流根本不出现任何 `disconnect_blocked` 日志（实测事件流仅 `[4h:drawdown_derisk, 8h:drawdown_derisk, 14h:liquidation]`），名不副实。同时 Lab B 底部解读在 `underestAlignedPct = 12.5%` 时仍硬写“依然低估真实风险高达 12.5%”并无条件推导 `≤ 3x`。
- **修复方案**：在 `Sim10RiskCockpit.tsx` 中新增显式可切换芯片「暴跌首小时 API 即断网 (8h–19h)」，并将该预设校准为「仅本地风控 (看断网击穿)」（`6x` 杠杆 + 开启两道本地护栏 + 关闭硬杠杆帽与交易所止损 + 断网窗口 `8h–19h`），同步更新 `lesson10.tsx:118` 引导文案；Lab B 解读改为按 `≥30%` 动态区分“高达”，并明确把 `≤ 3x` 锚定到最严苛的 BTC 反向多头 `p=1%`（`32.56% ≈ 3.1x`）基准；在 `part2_modules6to10.test.ts` 补加回归测试。
- **复检结果**：✅ 实测预设事件流精确记录 **`['8h:disconnect_blocked', '12h:liquidation']`**，而仅开启「交易所侧 Reduce-Only 止损」即可在断网窗口内原生触发止损、救回 `>$50,000` 存活；回归单测 PASS。

#### [FC-03 · P1] 第 4 课「250 交易日」标签与 365 天 24/7 永续计算引擎单位错配（及做空收资费负号缺陷）
- **位置**：`web/src/courses/quant-intuition/components/Sim04FrictionAnatomy.tsx:40–42, 353, 389, 451, 521, 531, 660–662`、`lessons/lesson04.tsx:126, 134`
- **原问题**：① `friction.ts` 按全年 365 天（`dt = 1/365`，每日 3 次资金费共 `1,095` 次/年，`√365` 年化）建模，但 `Sim04` 传入 `numDays: 250`（仅 `0.685` 年），导致零成本曲线收益仅 `+39.3%`，与 `lesson04.tsx:126` 宣称的“年化毛收益约 50%”及 `Sim04:342` 的 `roundTripsPerDay * 365` 自相矛盾；② 当用户关闭手续费与滑点、切到「做空收正资金费」时，`netTotalReturn > grossTotalReturn`，第 661 行会打印荒谬的「吃掉了 -12.0% 的收益」；③ 第 353 行单腿手续费提示未区分单腿与双腿套利带宽；④ `lesson04.tsx:134` 文案只提 `Bybit Taker 0.055%` 而模拟器默认是 `Hyperliquid Taker 0.045%`。
- **修复方案**：将 `Sim04` 改为 `numDays: 365`（完整 24/7 加密永续全年），统一页面标签为「365 天（24/7 全年）」，`lesson04.tsx:126` 精确同步为「全年 365 天、毛夏普约 2.8、年化算术毛收益约 50%（复利约 +62%）」，`lesson04.tsx:134` 同步标注 `Hyperliquid / Bybit Taker（0.045% / 0.055%）`；在 `Sim04:660` 增加 `netTotalReturn > grossTotalReturn` 分支说明做空净收资金费反超毛收益；第 353 行明确标注「仅单腿往返费折合 8h 摩擦带（双腿套利更宽）」。
- **复检结果**：✅ 365 天实测 `grossSR = 2.78`、`grossTotalReturn = +62.2%`、`netSR = -11.14`、`breakevenRT = 0.60 次/天`，文案与模拟器 100% 严丝合缝。

#### [FC-04 · P1] 第 3 课 `Doc09` 样本时间跨度与两套数据集混为一谈
- **位置**：`web/src/courses/quant-intuition/lessons/lesson03.tsx:283`
- **原表述问题**：严谨依据卡片写「样本覆盖 BitMEX 2019–2020 年 372 天高频数据」。
- **一手文献依据**：`Doc09-BTCLiq`（p.6, Table 1, Table 4）明确区分两套样本：① 用于 GEV 极值估计的 BitMEX 高频价格样本为 **2017-01-01 至 2021-02-06**（`431,346` 条 5 分钟观测）；② 用于强平实证的 Coinalyze 日度强平数据为 **2020-01-29 至 2021-02-03**（共 `372` 天）。
- **修复方案**：将 `lesson03.tsx:283` 修正为精准表述「高频价格样本覆盖 BitMEX 2017-01 至 2021-02（431,346 条 5 分钟观测），日度强平数据覆盖 Coinalyze 2020-01 至 2021-02 共 372 天」。
- **复检结果**：✅ 与 `Doc09` 原文及 `MASTER_KNOWLEDGE_BASE.md` 100% 一致。

#### [FC-05 · P1] 第 3 课 Bybit 平仓费强平价提示在逐仓下无差异且存在风险档位错配
- **位置**：`web/src/courses/quant-intuition/components/Sim03PerpLeverageLiq.tsx:139–149, 547`
- **原问题**：① 在逐仓且无追加保证金模式下，Bybit 将破产平仓费另行预冻在 `IM` 之外，因此 `computeBybitLinearLiqPrice` 返回的强平价与 Hyperliquid 精确一致（`$54,271.36`），界面却仍显示「含 Bybit 0.055% 平仓费缓冲约 $54,271.36」易让读者困惑；② 更严重的是，当多单跨风险档位（如 `$160k 10x`）时，`bybitFeeAdjustedLiq` 传入了开仓档位 `tierInfo.mmr` 而非强平触发档位 `hlRes.liqMmr`，导致两者出现虚假的 `$27.68` 偏差。
- **修复方案**：`bybitFeeAdjustedLiq` 改用强平档位 `EDU_RISK_TIERS[hlRes.liqTierIndex]` 的 `mmr` 与 `maintenanceDeduction`；同时第 547 行按 `marginMode` 区分提示：全仓提示「Bybit 全仓含 0.055% 平仓费缓冲约 ...」，逐仓明确提示「Bybit 逐仓另行预冻破产平仓费 `$XX.XX`（强平价同为 `...`）」。
- **复检结果**：✅ 档位与机制解释完全忠于 `Doc10-HL` 与 `Doc11-Bybit`。

#### [FC-06 · P1] 第 5 课测验 4（Quiz 4）`PSR = 99.1%` 数值与精确计算引擎不符
- **位置**：`web/src/courses/quant-intuition/lessons/lesson05.tsx:333–335`
- **原问题**：题目设定 `n = 18` 个月、年化夏普 `2.4`、偏度 `+0.1`、原始峰度 `2.8`，却声称 `PSR = 99.1%`（未注明基准 `SR*` 且对 `SR*=0` 或 `0.5` 均不等于 `99.1%`）。
- **数值实测依据**：调用 `computePsrFromAnnualized` 精确验算：在 `SR* = 0` 下 `PSR(0) = 99.62%`（四舍五入 **`99.6%`**）；在 `SR* = 0.5` 下 `PSR(0.5) = 98.26%`。
- **修复方案**：将 Quiz 4 题干与选项 A 精确修正为 **`PSR(0) = 99.6%`**。
- **复检结果**：✅ 读者把题干参数直接输入第 5 课模拟器 Panel B 即可亲手复现 `99.6%`。

#### [FC-07 · P1] 第 5 课模拟器策略甲文案夸大（“腰斩式”/“腰斩级左尾”）及滑块方位笔误
- **位置**：`web/src/courses/quant-intuition/components/Sim05StrategyDiagnostics.tsx:231, 636, 906`
- **原问题**：① 第 231 行称策略甲非正态 PSR「腰斩式跌破显著门槛」，实测是从 `95.8%` 降至 `82.4%`（跌破 95% 显著线但并非腰斩）；② 第 636 行称策略甲隐藏「一次性腰斩级左尾（-50%）」，实测最差单月与最大回撤为 `-18.7%`；③ 第 906 行提示「把**下方**『观测期长度』滑块拉到 36 个月」，实际滑块在**上方**，且 36 个月实测为 `95.35%`（1 位小数显示 `95.4%`，论文打印 `95.3%`）。
- **修复方案**：全面改为动态读取 `strategyMap.A/B/C` 真实数值（`95.8% → 82.4%`、`-18.7%` 单月暴雷左尾）；将「下方」改为「上方」，并注明「爬回 95.4%（原论文四舍五入记为 95.3%）」。
- **复检结果**：✅ 动态解读与所有指标卡、直方图逐字逐数对齐。

#### [FC-08 · P1] 第 6 课模拟器周频 `T` 误传日频、`emax_growth` 美债模式尺标错配与静态提示框
- **位置**：`web/src/courses/quant-intuition/components/Sim06OverfittingDsr.tsx:87, 176–194, 703, 743–750`
- **原问题**：① 非美债模式下，噪声竞技场运行的是**周频**序列（`isLength = backtestYears * 52`），但第 87 行传给 `diagnoseEffectiveTrials` 的却是 `backtestYears * 250`（按日频虚增近 5 倍观测数）；② 在「原论文国债拍卖案例」模式下切换至「看虚假夏普 `E[max_N]` 攀升」柱状图时，代码除以 `√5`（对应 `V_ann = 0.2`，`N=100` 得 `1.13`），与上方指标卡显示的 `SR_0 = 1.79`（按 `Doc01` 实证年化试错方差 `V_ann = 0.50` 计算）直接打架；③ 底部绿色/红色对照框把 `N = 100 / DSR = 90.04%` 写死，用户把 `N` 拖到 `46` 后提示框文案毫无响应。
- **修复方案**：① 非美债模式传真实 `isLength`；② 美债模式下 `emax_growth` 柱图按 `√0.50` 缩放，使 `N=100` 精准对齐 `1.79`，并更新柱图标题说明口径；③ 在美债对照框中追加实时动态读数 `当前滑块（有效试错 N_eff = ...）：实时门槛 SR₀ = ...，实时 DSR = ...%`。
- **复检结果**：✅ 指标卡、柱状图、提示框三处数字完全统一，拖动 `N = 46` 即时显示 `DSR = 95.05% (✓ 通过 ≥95%)`。

#### [FC-09 · P1] 第 6 课测验 1（Quiz 1）MinBTL(150) 表述方向误差
- **位置**：`web/src/courses/quant-intuition/lessons/lesson06.tsx:324`
- **原表述问题**：选项 B 写「150 次至少需要**近 7 年**」。
- **数值实测依据**：`computeMinBtlYears(150, 1.0) = 7.131 年`（**超过** 7 年，而非“近 7 年”）。
- **修复方案**：修正为「150 次至少需要**超过 7 年，约 7.1 年**」。
- **复检结果**：✅ 数学方向严谨准确。

#### [FC-10 · P1] 第 7 课「全员高手池」上半区未赋予全员 Alpha、Logit 直方图零点未对齐柱边、PSR 记法歧义
- **位置**：`web/src/courses/quant-intuition/math/validation.ts:377–379, 517, 650–662`、`components/Sim07ValidationWalkForward.tsx:59–62, 584–586, 682`、`lessons/lesson07.tsx:149, 217–218`
- **原问题**：① `simulateValidationComparison` 只给第 0 个策略满漂移，其余仅 `0.25×` 漂移，导致切到「全员高手池（all_good）」时上半区时间轴对比与下半区 CSCV 策略池口径割裂；② `dominant_alpha` 模式下默认种子 `2025` 因单一强信号碾压，`contamDisplay.testSharpeAnn === singleCleanHoldout.testSharpeAnn === +2.23`，文案却无条件宣称「偷看测试集仍会人为拔高 Test 幻觉」；③ `logitHistogram` 采用非对称上下界，导致 `λ = 0` 可能落入某个柱子内部，使红柱总面积与精确 PBO 有细微错位；④ `lesson07.tsx:149, 217–218` 将 `Doc02` 的 PSR z 统计量直接写作 `PSR = 3.3` / `2.83`，容易与第 5 课学到的概率 `PSR ∈ [0%, 100%]` 混淆。
- **修复方案**：① `ValidationComparisonInput` 新增可选 `poolMode?: SyntheticMatrixMode`，在 `'all_good'` 下赋予全池策略真实漂移并由 `Sim07` 传入；② `Sim07` 动态判断是否产生 Test 虚高落差（以及 `pure_noise` 退化斜率正负）；③ `logitHistogram` 改为以 `0` 为中心的对称区间 `[-halfRange, +halfRange]`，保证偶数柱数（`14`）时 `0` 精确落在柱边界上，并补写回归单测校验红柱总占比等于精确 PBO；④ `lesson07.tsx` 统一标注 `PSR 统计量 (z) = 2.83 / 3.30`。
- **复检结果**：✅ 实测 `'all_good'` 上半区实盘夏普全面转强（`+1.26 / +1.61 / +1.61`），对称直方图红柱总和精确等于 PBO（误差 `< 1e-10`），回归单测 PASS。

#### [FC-11 · P1] 第 8 课模拟器 `α_m ∈ (0.55, 1)` 文案自相矛盾及措辞/区间精校
- **位置**：`web/src/courses/quant-intuition/components/Sim08KellyVolTarget.tsx:420, 591–601`、`lessons/lesson08.tsx:54`
- **原问题**：① `Sim08:420` 仅用 `alphaM <= 0.55` 二分支，导致滑块拉到 `0.60–0.95`（例如 `0.75`）时页面竟显示「即便你的胜率估计 **100% 精准**（`α_m = 0.75`）」——严重自相矛盾！② 第 591–593 行硬编码 `< 0` 与 `+` 号；③ 第 600 行写「第 1~2.3 年区间」，而 `sizing.ts` 实际低波熊市区间是 `0.15×5 = 0.75` 至 `0.45×5 = 2.25` 年；④ `lesson08.tsx:54` 写「先翻倍再腰斩」，应为「翻倍先于腰斩」（与第 198 行及 Thorp Eq. 7.12 一致）。
- **修复方案**：将 `Sim08:420` 拆为三分支（`≤0.55`、`≥0.99`、以及中间态 `0.55 < α_m < 0.99`「温和衰减下的半凯利护城河」）；改用安全符号格式化并修正为「第 0.8~2.3 年」；修正 `lesson08.tsx:54` 为「翻倍先于腰斩」。
- **复检结果**：✅ 任意 `α_m` 滑块位置下文案均零矛盾、完全准确。

---

### P2 细节精度与工程完善（共 6 项，全部修复并复检通过）

| 编号 | 所在文件与位置 | 原问题描述 | 修复方案与复检状态 |
| :--- | :--- | :--- | :--- |
| **FC-12** | `Sim02DrawdownVolDrag.tsx:706–707` | `kellyC >= 0.95` 时硬编码显示「全凯利（1.0x）增速 100%、腰斩率 50.0%」，在滑块位于 `0.95x` 时与指标卡（`99.8% / 46.5%`）冲突 | ✅ 改为 `Math.abs(kellyC - 1.0) <= 0.01` 才显示精确全凯利文案，其余均动态插值 |
| **FC-13** | `Sim02DrawdownVolDrag.tsx:574, 665` | 「永续腰斩概率」未明示是**相对初始本金** `V(t)/V_0 ≤ 0.5`（Thorp Eq. 7.11），易与无限期峰谷回撤（实为 100%）混淆 | ✅ 指标卡与表头明确标注「相对初始本金永续腰斩率」 |
| **FC-14** | `Sim01WinRatePayoff.tsx:81–82` | `betFraction >= criticalFraction` 将恰好等于 `f_c`（`g(f) ≈ 0`）也归为「倒转为负」 | ✅ 区分 `> f_c + 1e-6`（倒转为负）与 `|f - f_c| ≤ 1e-6`（零增长临界剧烈震荡） |
| **FC-15** | `lesson01.tsx:211` | 跨课索引写为 `第 8 课「凯利准则的真实边界」`，与实际第 8 课标题不符 | ✅ 修正为 `第 8 课「凯利公式、半凯利与波动率目标」` |
| **FC-16** | `lesson04.tsx:207` | `Doc07` Appendix B 页码写为 `p.63–67`，实则 Appendix B 为 `p.63–66`（p.67 为 Appendix C 起始） | ✅ 收紧为 `p.63–66` |
| **FC-17** | `web/vite.config.ts` | `npm run build` 产出单个 `765.34 kB` bundle，触发 Vite `>500 kB` chunk 大小警告 | ✅ 新增语义化 `manualChunks`（`vendor-react` / `vendor-icons` / `quant-math` / `quant-sims` / `quant-lessons`），构建警告清零 |

---

### 附注：两项经原始文献复核确认“非缺陷”的技术细节（留档备查）
1. **`Doc04-Kelly` p.6 离散零增长临界线**：原论文印刷 `f_c = 0.11973^-`（对 `p=0.53, 1:1` 赌局），`expectancy.ts` 二分求根给出精确数值解 `0.11971235...`（偏差仅 `1.8 × 10^-5`，属原论文印刷近似，引擎更精确）。
2. **`Doc09-BTCLiq` Table 3 正态基准括号值的均值符号惯例**：经直接核对提取原文 `Table 1`（p.18）与 `Table 3`（p.20），原论文在计算括号内单日正态保证金时对多头统一用 `+μ + σ·z`（反向多头 `11.22%`）、对空头统一用 `-μ + σ·z`（反向空头 `10.94%`、标准期货空头 `10.02%`）。本课程 `riskGuardrails.ts` 严格与 `Doc09 Table 3` 全部基准值保持二位小数一致，并在代码注释中明示出处。

---

## 四、二次复核与构建/单测验证记录

全部 17 项修复完成后，已清理全部临时验算脚本，在 `/Users/jason/Developer/learning-lab/web` 完整执行自动化单测与生产构建门禁：

### 4.1 Vitest 单元测试实测结果（`npm test`）
```text
> learning-lab-web@1.0.0 test
> vitest run

 RUN  v3.2.7 /Users/jason/Developer/learning-lab/web

 ✓ src/courses/quant-intuition/math/__tests__/part1_modules1to5.test.ts (25 tests) 108ms
 ✓ src/courses/quant-intuition/math/__tests__/part2_modules6to10.test.ts (21 tests) 173ms

 Test Files  2 passed (2)
      Tests  46 passed (46)
   Duration  481ms
```
> 相比初审前（45 项测试），新增红队回归断言覆盖：① `Doc09` `1d_standard_short` 四分位点正态 VaR（`5.37 / 6.99 / 10.02 / 13.43`）；② `CSCV` 对称 Logit 直方图零点精确对齐柱边且红柱占比等于精确 `PBO`；③ `ValidationComparison` `poolMode='all_good'` 全员正 Alpha 验证；④ `Sim10` 「仅本地风控 (看断网击穿)」预设断网阻断强平与交易所侧 `Reduce-Only` 止损原生救援对照。

### 4.2 TypeScript 类型检查与 Vite 生产构建实测结果（`npm run build`）
```text
> learning-lab-web@1.0.0 build
> tsc -b && vite build

vite v6.4.6 building for production...
✓ 1632 modules transformed.
dist/index.html                          1.20 kB │ gzip:   0.55 kB
dist/assets/index-DWPJpbLj.css          22.12 kB │ gzip:   4.61 kB
dist/assets/vendor-icons-DicTGHCt.js    18.10 kB │ gzip:   4.19 kB
dist/assets/index-BousKgjv.js           24.75 kB │ gzip:   8.78 kB
dist/assets/quant-math-Dz28Zos3.js      47.27 kB │ gzip:  19.46 kB
dist/assets/quant-sims-C337pKel.js     180.06 kB │ gzip:  53.87 kB
dist/assets/vendor-react-CI6SGl1L.js   223.08 kB │ gzip:  69.17 kB
dist/assets/quant-lessons-BXTfCVZH.js  271.86 kB │ gzip: 105.61 kB
✓ built in 946ms
```

**Round 1 最终签核状态**：✅ **PASS（0 项未闭环问题，0 构建错误，0 构建告警，46/46 单测 100% 通过）**，准予进入 Round 2 零基础读者试读审稿（`02_pedagogy_review.md`）。
