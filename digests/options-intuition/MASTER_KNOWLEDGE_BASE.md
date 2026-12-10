# 《期权与非线性收益 · 互动实验室（options-intuition）》综合知识底稿（MASTER KNOWLEDGE BASE）

> **定位与用途**：本文件是 `options-intuition` 课程的唯一权威知识母本，严格遵循 `AGENTS.md` 铁律 1–3 构建——全部命题、数学定理、交易所硬规则、实证统计规律与反例均**直接综合自 `digests/options-intuition/chunks/` 下的全部 55 份逐块精读底稿（11 份完整一手论文、白皮书与官方交易所规则，总计 822,838 字符，100% 全本通读并经 `verify_coverage.py` 核验通过）**。本底稿同时承担两大职能：（1）作为 10 节互动网页课程的正文与「严谨依据与原书出处」面板的唯一溯源锚点；（2）通过第 11 节为 `web/src/courses/options-intuition/math/` 的纯 TypeScript 数学引擎与 `vitest` 单元测试提供零歧义公式、符号约定、边界处理与经独立数值程序核验的标准基准用例。

---

## 0. 来源注册表、认识论标签与来源诚实声明

### 0.1 已完整通读来源注册表与引用键（Source Registry & Citation Key Table）

| 引用键（Citation Key） | 台账精确 `doc_id` | 标题与作者 / 机构 | 格式与篇幅 | 拆块数 | 账本字符数 | 核心覆盖课程 |
| :--- | :--- | :--- | :---: | :---: | :---: | :--- |
| **`[Doc01-MIT-BS]`** | `public_sources_01_mit_black_scholes_risk_neutral_06f5fd` | *18.600 Probability and Random Variables F2019: Martingales, risk neutral probability, and Black-Scholes option pricing* — Scott Sheffield (MIT) | PDF / 14 页 | 2 | 36,345 | L03, L04, L07 |
| **`[Doc02-Merton71]`** | `public_sources_02_merton_1971_rational_option_pricing_32ecd5` | *Theory of Rational Option Pricing* (MIT Sloan School Working Paper No. 574-71, Oct 1971) — Robert C. Merton | PDF / 128 扫描页（62 有效文本页） | 11 | 94,075 | L01, L02, L04, L05, L06 |
| **`[Doc03-CRR79]`** | `public_sources_03_cox_ross_rubinstein_1979_f2588c` | *Option Pricing: A Simplified Approach* (*Journal of Financial Economics*, 7:229–263, 1979) — John C. Cox, Stephen A. Ross & Mark Rubinstein | PDF / 35 页 | 4 | 78,365 | L02, L03, L04 |
| **`[Doc04-VIX]`** | `public_sources_04_cboe_vix_methodology_403b6d` | *Cboe Volatility Index (VIX) Mathematics Methodology* (Version 5.0, Feb 2026) — Cboe Global Markets | PDF / 21 页 | 3 | 53,807 | L07 |
| **`[Doc05-Deribit]`** | `public_sources_05_deribit_options_specs_9a89ea` | *Deribit Official Options Specifications, Settlement, Portfolio Margin, Liquidations, Vega Limits, Flash Crash Protection, DVOL & API Docs* — Deribit | MD / 2,360 行 | 15 | 216,962 | L04, L05, L06, L07, L08, L10 |
| **`[Doc06-CboeMargin]`** | `public_sources_06_cboe_margin_manual_c2c433` | *Cboe Margin Manual* (Nov 30, 2021) — Cboe Global Markets | PDF / 63 页 | 6 | 115,319 | L08, L10 |
| **`[Doc07-SPX-SOQ]`** | `public_sources_07_cboe_spx_am_settlement_cba94c` | *Settlement of Standard, A.M.-Settled S&P 500 Index Options* (v.2, Jul 17, 2024) — Cboe Global Markets | PDF / 6 页 | 1 | 12,880 | L07, L10 |
| **`[Doc08-DK94]`** | `public_sources_08_derman_kani_1994_volatility_smile_612847` | *The Volatility Smile and Its Implied Tree* (Goldman Sachs Quantitative Strategies Research Notes, Jan 1994) — Emanuel Derman & Iraj Kani | PDF / 26 页 | 3 | 42,814 | L07 |
| **`[Doc09-VarSwap]`** | `public_sources_09_demeterfi_derman_1999_volatility_swaps_e81a9e` | *More Than You Ever Wanted To Know About Volatility Swaps* (Goldman Sachs Quantitative Strategies Research Notes, Mar 1999) — Kresimir Demeterfi, Emanuel Derman, Michael Kamal & Joseph Zou | PDF / 57 页 | 6 | 99,246 | L06, L07, L09 |
| **`[Doc10-DiscreteHedge]`** | `public_sources_10_derman_kamal_discrete_hedging_231c23` | *When You Cannot Hedge Continuously: The Corrections to Black-Scholes* (Goldman Sachs Quantitative Insights, 1998) — Emanuel Derman & Michael Kamal | PDF / 6 页 | 1 | 17,480 | L06, L09 |
| **`[Doc11-SVI]`** | `public_sources_11_gatheral_jacquier_svi_surfaces_be11fa` | *Arbitrage-free SVI volatility surfaces* (`arXiv:1204.0646v4`, Mar 2013) — Jim Gatheral & Antoine Jacquier | PDF / 27 页 | 3 | 55,545 | L07 |
| **合计** | **11 份完整一手资料** | **100% 逐块通读并经 `verify_coverage.py` 核验通过** | — | **55** | **822,838** | **全 10 课** |

> *(注：上表“账本字符数”精确取自 `digests/options-intuition/reading_ledger.json` 各文档 `total_chars` 字段求和 $36{,}345 + 94{,}075 + 78{,}365 + 53{,}807 + 216{,}962 + 115{,}319 + 12{,}880 + 42{,}814 + 99{,}246 + 17{,}480 + 55{,}545 = \mathbf{822{,}838}$ 字符。)*

### 0.2 认识论性质标签规范（Epistemic Taxonomy）

本底稿与网页课程中的核心命题、方程、交易所契约及经验结论均明确区分以下四类性质标签，严禁把模型近似或经验规律混充为无条件数学公理：

1. **`[数学定理/交易所硬规则]`**：不依赖特定价格分布假设的无模型套利边界与平价恒等式（如 Merton 上下界、欧式 Put-Call Parity、CRR 单步复制恒等式、Breeden-Litzenberger 无套利密度非负条件），或交易所风控/清算/交割引擎刚性执行的规则条文（如 Cboe 保证金公式、SPX A.M. SOQ 结算、Deribit 强平与 08:00 UTC 两步交割规则）。
2. **`[数学定理/算法定义]`**：在显式列出的理想化模型假设（如连续扩散、常数波动率 $\sigma$、无跳空、无交易成本）下严格导出的闭式定价公式、偏微分方程与算法定义（如 BSM 公式与 PDE、各阶希腊字母解析导数、Cboe VIX $1/K^2$ 方差互换静态复制、Derman-Kamal 离散对冲方差公式、SSVI 无套利充分条件）。
3. **`[实证统计规律]`**：在特定历史时期、市场结构与合约样本中观测到的统计事实（如 1987 年后标普期权左尾波动率偏斜、1993–1994 年 SPX 隐含偏斜曲线、2009–2024 年 30% 季度到期日 SOQ 落在标普日内高低区间之外、加密期权双向偏斜与 VRP 统计特征）。
4. **`[实战经验法则]`**：基于理论边界、交易摩擦与极端黑天鹅教训提炼的仓位管理与风险防线（如用有限风险价差替代裸卖期权、离散对冲频率与手续费权衡、财报夜避免盲目做多高 IV 虚值单腿、不依赖滞后强平通知邮件作为风控）。

### 0.3 来源绝对诚实声明与原文献勘误备忘（Honesty & Errata）

1. **未收录文献诚实声明（`sources/options-intuition/MISSING_SOURCES.md`）**：
   - **版权教材**：Sheldon Natenberg (*Option Volatility and Pricing*)、John C. Hull (*Options, Futures, and Other Derivatives*)、Nassim Nicholas Taleb (*Dynamic Hedging*)、Euan Sinclair (*Volatility Trading* / *Option Trading*)、Cox & Rubinstein (1985 *Options Markets*)、Jim Gatheral (2006 *The Volatility Surface*) 均未提供本地全本，本课程**绝不假装读过或冒充引用**。
   - **受限原始文献**：Black & Scholes (1973, *JPE*) 官方期刊页受付费墙保护且 Princeton 公开镜像正文第 2–19 页为无 OCR 文本层的纯图像扫描件（已剔除）；CME 与 OCC 官方文档触发 HTTP 403/WAF 反爬屏蔽。BSM 推导与鞅测度由 **`[Doc01-MIT-BS]`**、**`[Doc02-Merton71]`**（MIT Sloan WP 574-71 完整原稿，而非 1973 年 *Bell Journal* 期刊重排版）与 **`[Doc03-CRR79]`** 完整覆盖；保证金与交割硬规则由 **`[Doc05-Deribit]`**、**`[Doc06-CboeMargin]`** 与 **`[Doc07-SPX-SOQ]`** 完整覆盖。
   - **外部历史危机数字标注原则**：本课程第 10 课及争议手册提及的 1995 年巴林银行事件、1998 年 LTCM 危机、2018 年 2 月 Volmageddon（XIV/VIX 暴涨）、2020 年 3 月熔断与 2021 年 GME 逼空等历史市场案例，属于已验证的公开市场历史事实，用于与一手资料的机制分析相互印证，**绝不错误归因于未提及该事件的某篇学术论文**。
2. **一手文献红队勘误与工程口径备忘**：
   - **`[Doc10-DiscreteHedge, p.3-4]` 权利金标定核校**：原文讨论 $S_0=100, K=100, T=1/12, r=5\%, \sigma=20\%$ 的 1 个月平值期权，文中给出的 BS 公平权利金 $C_0 = \mathbf{2.512}$ 精确对应 **欧式 Call**（$2.512067$），而同参数下欧式 Put 为 $2.096267$；两者的 Vega 完全相等（$\kappa = 11.4578$ per 1.00 vol，即 $0.1146$ per vol point），理论 $\sigma_{\text{P\&L}}$（$N=21 \to 0.443$，$N=84 \to 0.222$）与模拟比例 $0.41 / 2.512 = 16.3\%$ 完全自洽。
   - **`[Doc02-Merton71]` 原稿笔误校勘**：p.39 式 (15) 将 `+ S` 误印为 `+ E`（应为 $g + S - E P'(\tau) \ge f$）；p.45 式 (20) `G <= E - S + F`（较式 16 更弱的无占优界）；p.89 式 (52) 分数外系数扫描缺失应为 $\frac{E}{1+\gamma}$；p.103 永续可赎回权证在不可微拐点 $S^* = K + E$ 处解得 $F(S) = \frac{K}{K+E}S$。
   - **`[Doc06-CboeMargin]` 正文条款 vs 示例写法差异**：p.17 & p.19 正文规定空头标的+保护性多头 Call 及 Reverse Conversion 维持保证金为 `100% S + 10% K + OTM/ITM`，而 p.59 & p.61–62 示例页写为 `110% K + OTM/ITM`。工程与教学讲解以正文正式规则为准，并注明示例差异。
   - **`[Doc05-Deribit]` 2025–2026 年版本生效时间线**：Linear `BTC_USDC`/`ETH_USDC` 锚定 USD 指数生效于 2025-07-15 `[L329]`；Linear 两步交割（期权 $\to$ 同日期货 $\to$ 现金结算）生效于 2026-04 `[L229]`，Inverse 两步交割生效于 2026-08-01 `[L27]`；S:SM/X:SM 分级 `Max Amount` 生效于 2026-09-24 `[L987]`。

---

## 1. 第 1 课：非线性世界的大门——Call、Put 与“有限亏损 + 无限潜力”的代价

> **对应课程**：`lesson-01-payoff-asymmetry`  
> **核心来源**：`[Doc02-Merton71, p.11, 13–23, 37]`、`[Doc03-CRR79, p.1–2]`、`[Doc05-Deribit, L11–L25, L58–L86]`

### 1.1 四象限合约结构与到期非线性收益

- **核心定义 1.1（欧式看涨与看跌到期收益）** `[数学定理/交易所硬规则]` `[Doc02-Merton71, p.11, 37]`：
  - 期权赋予买方在特定到期日（或之前，若为美式）按约定行权价 $K$（Merton 原文记为 $E$）买入（Call）或卖出（Put）标的资产的**权利而非义务**（Limited Liability）。
  - 记到期标的结算价为 $S_T$，单份合约权利金（Premium）为 $V_0 > 0$（名义乘数为 $M=1$）：
    - **买入看涨（Long Call）**：$\text{Payoff}_T = \max(S_T - K, 0)$，$\text{PnL}_T = \max(S_T - K, 0) - V_0$（最大亏损锁定为 $-V_0$，上行收益无上限，盈亏平衡点 $K + V_0$）。
    - **卖出看涨（Short Call）**：$\text{PnL}_T = V_0 - \max(S_T - K, 0)$（最大收益封顶为 $+V_0$，上行亏损理论上无上限）。
    - **买入看跌（Long Put）**：$\text{Payoff}_T = \max(K - S_T, 0)$，$\text{PnL}_T = \max(K - S_T, 0) - V_0$（最大亏损锁定为 $-V_0$，由于正股有限责任 $S_T \ge 0$，最大收益为 $K - V_0$，盈亏平衡点 $K - V_0$）。
    - **卖出看跌（Short Put）**：$\text{PnL}_T = V_0 - \max(K - S_T, 0)$（最大收益 $+V_0$，最大亏损为 $V_0 - K$；但若为币本位反向期权则币本位亏损无上限，见第 10 课）。

### 1.2 凸性（Convexity）、胜率与期望的博弈

- **命题 1.2（Merton 无模型价格凸性与基本占优边界）** `[数学定理/交易所硬规则]` `[Doc02-Merton71, p.13–21, 109]`：
  - **非负性与有限赔付上限**：$C(S, \tau; K) \ge 0$，$P(S, \tau; K) \ge 0$；对无分红股票，$C(S, \tau; K) \le S$，$P_{\text{euro}}(S, \tau; K) \le K e^{-r\tau}$ `[Doc02-Merton71, p.11, 15, 41]`。
  - **价格对行权价与标的的单调性**：Call 关于 $S$ 非减、关于 $K$ 非增；美式期权关于剩余期限 $\tau$ 非减，且 $V_{\text{american}} \ge V_{\text{european}}$ `[Doc02-Merton71, p.13–15]`。
  - **一阶齐次性与凸性（Theorem IV）**：在忽略不可分性与价格水平效应下，$C(\lambda S, \tau; \lambda K) = \lambda C(S, \tau; K)$，且标准欧式/美式期权价格是标的股价 $S$ 的**凸函数**（$\lambda V(S_1) + (1-\lambda)V(S_2) \ge V(\lambda S_1 + (1-\lambda)S_2)$），意味着波动放大有利于买方（正凸性/正 Gamma）而不利于卖方 `[Doc02-Merton71, p.19–21]`。
  - **关键边界反例**：并非所有叫“看涨期权”的合约都是凸函数——Merton 证明**向下敲出看涨期权（Down-and-Out Call）**虽杠杆率（弹性）$> 1$，其价格关于 $S$ 却是**严格凹函数**（靠近障碍线时加速归零）`[Doc02-Merton71, p.95–96]`！
- **买方“买保险” vs 卖方“收租金”的风险不对称** `[实战经验法则]` `[Doc05-Deribit, L104–L105]` `[Doc06-CboeMargin, p.31]`：
  - 虚值期权买方胜率（Probability of Profit, PoP）通常低于 $50\%$（如 20-Delta 虚值期权胜率常在 $15\%\text{–}25\%$），频繁小额亏损权利金，但依靠右尾极值爆发（正凸性）实现整体分布补偿。
  - 虚值期权卖方胜率高达 $70\%\text{–}85\%$，像稳定收取保险费/租金，但 Cboe 保证金手册的深度虚值案例（收 $\$10$ 权利金却必须冻结 $\$4{,}100$ 保证金 `[Doc06-CboeMargin, p.31]`）警示：高胜率不等于正期望或低风险，一旦发生极端左尾跳空，单次亏损足以抹去数十甚至上百次小赢。

---

## 2. 第 2 课：内在价值 vs 时间价值 & Put-Call Parity（平价铁律）

> **对应课程**：`lesson-02-intrinsic-parity`  
> **核心来源**：`[Doc02-Merton71, p.15–19, 37–47, 109–111]`、`[Doc03-CRR79, p.6–7, 10]`、`[Doc05-Deribit, L144–L157]`

### 2.1 内在价值与时间价值分解

- **定义 2.1（现货内在价值与时间价值）** `[数学定理/算法定义]` `[Doc02-Merton71, p.11, 15–17]`：
  - 即期内在价值（Intrinsic Value）：$\text{IV}_{\text{call}} = \max(S - K, 0)$，$\text{IV}_{\text{put}} = \max(K - S, 0)$。
  - 时间价值（Time / Extrinsic Value）：$\text{TV} = V - \text{IV}$。
  - **Merton Theorem I–II 的反直觉推论** `[数学定理/交易所硬规则]` `[Doc02-Merton71, p.15–17]`：
    - 对无分红欧式看涨期权，$C \ge \max(0, S - K e^{-r\tau})$。当 $r > 0$ 且 $\tau > 0$ 时，因 $K e^{-r\tau} < K$，当 $S > K$ 时严格有 $C > S - K$，故**无分红美式看涨期权永远不值得提前行权**（“活着永远比死掉值钱”），其时间价值严格为正（$\text{TV}_{\text{call}} > 0$）。
    - **重要反例（为什么深度实值欧式 Put 的时间价值可以是负的！）** `[数学定理/交易所硬规则]` `[Doc02-Merton71, p.41–47]`：对无分红欧式看跌期权，当 $S \to 0$ 时，$P_{\text{euro}} \to K e^{-r\tau} < K = \text{IV}_{\text{put}}$，此时相对于现货行权价的“表面时间价值” $\text{TV}_{\text{put}} = P_{\text{euro}} - (K - S) = K(e^{-r\tau} - 1) + C_{\text{euro}}$ 在 $C_{\text{euro}} < K(1 - e^{-r\tau})$ 时**严格为负**！这是因为欧式 Put 持有人被迫等待到期才能收回 $K$ 美元现金，损失了期间的无风险利息。这也正是美式 Put 在深度实值时**必须提前行权**（$P_{\text{amer}} > P_{\text{euro}}$）的根本原因。

### 2.2 欧式 Put-Call Parity（看涨-看跌平价铁律）

- **定理 2.2（Merton Theorem VIII：无股息与含连续股息欧式平价公式）** `[数学定理/交易所硬规则]` `[Doc02-Merton71, p.37–41]` `[Doc01-MIT-BS, p.12]`：
  - 在无套利、无交易成本、借贷同利率 $r$、到期前无离散不确定派息的前提下，完全**不依赖任何股价分布模型或波动率假设**：
    $$C - P = S e^{-qT} - K e^{-rT}$$
    （无股息 $q=0$ 时为 $C - P = S - K e^{-rT}$；在远期合约形式下，若远期价 $F = S e^{(r-q)T}$，则 $C - P = e^{-rT}(F - K)$。）
  - **静态复制证明（两组合完全同构）** `[Doc02-Merton71, p.39]`：
    - 组合 A（买入 1 份欧式 Call + 存入 $K e^{-rT}$ 现金）与组合 B（买入 $e^{-qT}$ 股标的并股息再投资 + 买入 1 份欧式 Put）在到期日 $T$ 的任意状态下价值均为 $\max(S_T, K)$。
  - **套利触发与方向**：
    - 若市场出现 $C - P > S e^{-qT} - K e^{-rT}$（Call 相对高估 / Put 相对低估）：**卖出 Call + 买入 Put + 买入 $e^{-qT}$ 股现货 + 借入 $K e^{-rT}$ 现金**，净 Delta 约为 $0$，期初净锁无风险现金流 $(C - P) - (S e^{-qT} - K e^{-rT}) > 0$。
    - 若市场出现 $C - P < S e^{-qT} - K e^{-rT}$（Call 相对低估 / Put 相对高估）：**买入 Call + 卖出 Put + 卖空 $e^{-qT}$ 股现货 + 贷出 $K e^{-rT}$ 现金**。

### 2.3 平价公式在现实中的三大边界与破产陷阱

1. **美式期权导致等式退化为双边不等式** `[数学定理/交易所硬规则]` `[Doc02-Merton71, p.41–47]`：
   - 当标的有提前行权风险时（特别是 $r > 0$ 下的美式 Put），卖方可能被提前指派，平价等式失效，仅剩区间不等式（借贷等利率下）：
     $$S - K \le C_{\text{amer}} - P_{\text{amer}} \le S - K e^{-rT}$$
     （若计入借贷贴现利差 $P'(\tau) \le P(\tau)$，则遵循 Merton 式 (19)–(20) 的更宽区间 `[Doc02-Merton71, p.45]`。）
2. **卖空资金隔离与借券费（Short-Borrow Fee）破坏逆向套利** `[实战经验法则]` `[Doc02-Merton71, p.39, 111]`：
   - Merton 脚注 17–18 明确指出：正向套利（买股+买 Put+卖 Call）无需卖空正股；而反向套利（卖 Put+买 Call+空正股）必须**卖空正股**，现实中监管常冻结卖空所得现金使其无法全额生息（escrow/margin 限制），且在硬借股票（hard-to-borrow / 逼空期）中极高的借券年化费率等价于给标的注入隐性负股息，使平价线大幅向“Call 表面折价 / Put 表面溢价”偏移而无从套利。
3. **贴水市场中的“隐含负利率”** `[实证统计规律]` `[Doc05-Deribit, L145]`：
   - 加密资产衍生品在熊市贴水（$F < X$）时，由平价反推的隐含持有利率 $R = \ln(F/X)/T < 0$，导致同 $K$ 下 Put 价格显著高于现货直接折现预期的水平。

---

## 3. 第 3 课：不用微积分也能懂定价——二叉树（CRR）如何靠“复制组合”定出唯一合理价

> **对应课程**：`lesson-03-binomial-replication`  
> **核心来源**：`[Doc03-CRR79, p.1–35]`、`[Doc01-MIT-BS, p.1–8]`

### 3.1 单期复制组合 $(\Delta, B)$ 与“真实概率无关性”

- **定理 3.1（CRR 单期无套利复制定理）** `[数学定理/交易所硬规则]` `[Doc03-CRR79, p.3–7]`：
  - 设当前股价 $S$，经过一个步长 $\Delta t$ 后仅可能变为上涨态 $S_u = u S$（真实世界概率 $q_{\text{real}}$）或下跌态 $S_d = d S$（真实概率 $1 - q_{\text{real}}$）；单期无风险毛利率为 $R = e^{r \Delta t}$（CRR 原文记为 $r = 1 + r_f$）。
  - **无套利充要前提**：$d < R < u$（否则存在股票与无风险债券之间的无风险套利 `[Doc03-CRR79, p.4]`）。
  - 用 $\Delta$ 股正股与 $B$ 元无风险债券组成复制组合，匹配两状态到期价值 $V_u, V_d$：
    $$\Delta \cdot uS + R \cdot B = V_u, \qquad \Delta \cdot dS + R \cdot B = V_d$$
    唯一解为：
    $$\Delta = \frac{V_u - V_d}{(u - d)S}, \qquad B = \frac{u V_d - d V_u}{(u - d)R} = e^{-r\Delta t}\left(V_u - \Delta \cdot uS\right)$$
  - 定义**风险中性概率（Risk-Neutral Probability）** $p = \frac{R - d}{u - d} \in (0, 1)$，则组合初始建造成本（唯一无套利期权价格）恒为：
    $$V_0 = \Delta \cdot S + B = \frac{p V_u + (1 - p) V_d}{R} = e^{-r\Delta t}\big(p V_u + (1 - p) V_d\big)$$
  - **三大惊人推论** `[Doc03-CRR79, p.4, 7–8]` `[Doc01-MIT-BS, p.8–10]`：
    1. **真实上涨概率 $q_{\text{real}}$ 完全不进入公式**：看多者（预期 $q_{\text{real}}=80\%$）与看空者（预期 $q_{\text{real}}=20\%$）只要认同 $(S, u, d, r)$，就必须认同同一期权价 $V_0$；
    2. **风险偏好无关**：本质在于折现资产价格在 $P_{RN}$ 下构成鞅（Doob/FTAP `[Doc01-MIT-BS, p.8]`）；
    3. **澄清误区**：这并不意味现实中 Call 的期望收益率等于无风险利率 $r$——因为复制组合是 $\Delta > 0, B < 0$ 的**加杠杆做多股票头寸**，其真实预期回报通常高于股票与债券 `[Doc03-CRR79, p.8]`。

### 3.2 多期自融资树、完备市场与美式提前行权

- **N 步 CRR 参数化与向后归纳（Backward Induction）** `[数学定理/算法定义]` `[Doc03-CRR79, p.21–24, 28–33]`：
  - 给定到期日 $T$ 与步数 $N$，步长 $\Delta t = T/N$：
    $$u = e^{\sigma\sqrt{\Delta t}}, \qquad d = e^{-\sigma\sqrt{\Delta t}} = \frac{1}{u}, \qquad p = \frac{e^{(r-q)\Delta t} - d}{u - d}$$
  - 对欧式期权，自终端节点 $V_{N,j} = \text{Payoff}(S u^j d^{N-j})$ 向后递推 $V_{i,j} = e^{-r\Delta t}[p V_{i+1, j+1} + (1-p)V_{i+1, j}]$；
  - 对**美式期权**，每节点比较继续持有价值与立即行权内在价值：
    $$V_{i,j} = \max\Big(\text{Intrinsic}(S_{i,j}),\; e^{-r\Delta t}\big[p V_{i+1,j+1} + (1-p)V_{i+1,j}\big]\Big)$$
  - **Call vs Put 提前行权对称性破除** `[数学定理/交易所硬规则]` `[Doc03-CRR79, p.6–7, 28, 32]`：
    - 无分红且 $r > 0$ 时，美式 Call **永不提前行权**（$C_{\text{amer}} = C_{\text{euro}}$）；
    - 仅当标的派发高股息时美式 Call 才可能在除息前夕提前行权；
    - 相反，**即使零股息**，只要 $r > 0$ 且标的跌至深度实值临界线 $\tilde{S}$ 以下，**美式 Put 必然发生提前行权**（早拿回行权价现金 $K$ 赚取利息胜过死等），故 $P_{\text{amer}} > P_{\text{euro}}$；反而派发股息会抑制 Put 提前行权！
- **完备市场定理与错误调仓警示** `[数学定理/算法定义]` `[Doc03-CRR79, p.12–18, 33–35]`：
  - 两期/三叉树反例：单期若分出 3 个状态（三叉树），仅靠股票+债券（2 个未知数）无法唯一解出 3 个 Arrow-Debreu 状态价格 $(\pi_u, \pi_m, \pi_d)$，纯无套利定价失效 `[Doc03-CRR79, p.12–13]`；
  - 错误对冲反例（$S=80, K=80, n=3$）：若在期中为了维持 $\Delta$ 而去**买入被更高估的期权**而非调整股票与现金，原本锁定的无风险套利利润将被吞噬甚至转为净亏损 `-0.065` `[Doc03-CRR79, p.17–18]`！

---

## 4. 第 4 课：Black-Scholes-Merton 模型直觉全景——5 个旋钮如何同时撬动期权价格

> **对应课程**：`lesson-04-bsm-five-knobs`  
> **核心来源**：`[Doc01-MIT-BS, p.10–12]`、`[Doc02-Merton71, p.49–75]`、`[Doc03-CRR79, p.20–26]`

### 4.1 从 CRR 连续极限与 Merton 动态对冲导出 BSM

- **定理 4.1（Black-Scholes-Merton 偏微分方程与闭式解）** `[数学定理/算法定义]` `[Doc01-MIT-BS, p.12]` `[Doc02-Merton71, p.49–67, 75–77]` `[Doc03-CRR79, p.23–26]`：
  - **假设条件**：标的资产服从连续几何布朗运动 $dS/S = (\alpha - q)dt + \sigma dZ$（无跳空、$\sigma$ 与 $r, q$ 非随机常数、允许连续无摩擦交易、无套利）。
  - **BSM 偏微分方程**（记期权价 $V(S, t)$，$t$ 为当前日历时间，$T_{\text{exp}}$ 为到期日，$T = T_{\text{exp}} - t$）：
    $$\frac{\partial V}{\partial t} + \frac{1}{2}\sigma^2 S^2 \frac{\partial^2 V}{\partial S^2} + (r - q) S \frac{\partial V}{\partial S} - r V = 0$$
  - **欧式期权闭式解（含连续股息率 $q \ge 0$）**：
    $$C = S e^{-qT} N(d_1) - K e^{-rT} N(d_2), \qquad P = K e^{-rT} N(-d_2) - S e^{-qT} N(-d_1)$$
    $$d_1 = \frac{\ln(S/K) + (r - q + \frac{1}{2}\sigma^2)T}{\sigma\sqrt{T}}, \qquad d_2 = d_1 - \sigma\sqrt{T}$$
  - **概率与复制双重直觉拆解** `[Doc01-MIT-BS, p.11–12]` `[Doc03-CRR79, p.26]`：
    - $N(d_2)$：在风险中性世界 $P_{RN}$ 下，到期实值被行权（$S_T > K$）的概率；$K e^{-rT} N(d_2)$ 为应付行权款的条件折现现值。
    - $S e^{-qT} N(d_1)$：在以股票（含股息再投资）为计价单位（Numéraire）的测度下收到股票的条件期望现值；其中 $\Delta_C = e^{-qT} N(d_1)$ 即为当前瞬时对冲股数。
  - **从 CRR 到 BSM 的 Girsanov 机制** `[Doc03-CRR79, p.25 脚注11]`：当 $N \to \infty$ 时，无论真实概率 $q$ 还是风险中性概率 $p$，极限采样标准差均严格等于 $\sigma\sqrt{T}$，唯独风险中性概率把漂移率改写为 $(r - q - \frac{1}{2}\sigma^2)T$，彻底消灭了真实期望收益率 $\mu$。

### 4.2 六大输入旋钮（5 核心参数 + 股息率 $q$）的比较静态方向

| 输入参数 | 对欧式 Call 价格影响 | 对欧式 Put 价格影响 | 经济学直觉与例外边界 | 来源依据 |
| :--- | :---: | :---: | :--- | :--- |
| **标的价格 $S \uparrow$** | 严格上升 ($\Delta_C > 0$) | 严格下降 ($\Delta_P < 0$) | 实值概率与内在价值同步增减 | `[Doc02, p.13]` |
| **行权价 $K \uparrow$** | 严格下降 | 严格上升 | 买入成本抬高利空 Call、利多 Put | `[Doc02, p.13]` |
| **剩余时间 $T \uparrow$** | 上升（$q=0$ 必升） | 通常上升（深度实值低波动高利率欧式 Put 可下降） | 更多时间意味着更大波动空间；但深度实值欧式 Put $K e^{-rT}$ 折现损耗可能压倒期权时间价值 | `[Doc02, p.13, 41]` |
| **波动率 $\sigma \uparrow$** | **严格上升** ($\mathcal{V} > 0$) | **严格上升** ($\mathcal{V} > 0$) | 期权具有凸性/不对称截断保护，波动放大同时推高 Call 与 Put | `[Doc02, p.69]` |
| **无风险利率 $r \uparrow$** | 上升 ($\rho_C > 0$) | 下降 ($\rho_P < 0$) | 推迟支付行权价 $K$ 赚取利息利好 Call；推迟收款 $K$ 利空 Put | `[Doc02, p.67]` |
| **连续股息率 $q \uparrow$** | 下降 | 上升 | 除息拉低远期股价 $S e^{(r-q)T}$ 利空 Call、利多 Put | `[Doc02, p.77, 117]` |

- **到期收敛动态**：当 $T \to 0^+$ 时，平滑光滑的 $T+0$ 曲线逐渐抽干全部外在时间价值，紧贴并最终塌缩到带尖锐折点（kink）的到期收益折线 $\max(S_T - K, 0)$ 上。

---

## 5. 第 5 课：Delta 与 Gamma——速度与加速度（以及末日轮为何一夜十倍或归零）

> **对应课程**：`lesson-05-delta-gamma`  
> **核心来源**：`[Doc02-Merton71, p.61, 67]`、`[Doc05-Deribit, L485–L515]`、`[Doc09-VarSwap, p.11–17]`、`[Doc10-DiscreteHedge, p.3–4]`

### 5.1 一阶导数 Delta（速度）与二阶导数 Gamma（加速度）

- **定义 5.1（BSM 一阶与二阶价格敏感度）** `[数学定理/算法定义]` `[Doc01-MIT-BS, p.12]` `[Doc02-Merton71, p.61]`：
  - **Delta（$\Delta = \partial V / \partial S$）**：
    $$\Delta_C = e^{-qT} N(d_1) \in [0, e^{-qT}], \qquad \Delta_P = e^{-qT}\big(N(d_1) - 1\big) \in [-e^{-qT}, 0]$$
    同一行权价与到期日下，恒满足平价关系 $\Delta_C - \Delta_P = e^{-qT}$（当 $q=0$ 时 $\Delta_C - \Delta_P = 1$）。
  - **Gamma（$\Gamma = \partial^2 V / \partial S^2$，Call 与 Put 完全相等）**：
    $$\Gamma = \frac{e^{-qT} n(d_1)}{S \sigma \sqrt{T}} \ge 0, \qquad n(x) = \frac{1}{\sqrt{2\pi}} e^{-x^2/2}$$
  - **二阶交叉希腊字母（Vanna 与 Volga）**：
    $$\text{Vanna} = \frac{\partial \Delta}{\partial \sigma} = \frac{\partial \mathcal{V}}{\partial S} = -e^{-qT} n(d_1)\frac{d_2}{\sigma}, \qquad \text{Volga (Vomma)} = \frac{\partial^2 V}{\partial \sigma^2} = \mathcal{V}_{\text{annual}} \frac{d_1 d_2}{\sigma}$$
    - **Vanna 的直观含义**：对于虚值 Put（$d_2 < 0$，实际常考察 OTM Call 时 $d_2 < 0 \implies \text{Vanna} > 0$；OTM Put 满足 $K > S$ 且 $d_2 < 0$ 时 $\Delta_P$ 随 $\sigma \uparrow$ 向 $-0.5$ 靠近即变得更负，$\text{Vanna} < 0$？精确验算：$K > S$ 时 $\ln(S/K) < 0$ 故 $d_2 < 0$，于是 $-n(d_1)d_2/\sigma > 0$——**波动率飙升时 Put Delta 的绝对值变小/向 $-0.5$ 靠拢，即 $\Delta_P$ 从 $-0.10$ 升至 $-0.25$ 还是从 $-0.80$ 升至 $-0.65$？注意：$K>S$ 是 ITM Put，$d_2 > 0 \implies \text{Vanna} < 0$，OTM Put 是 $K < S \implies d_2 > 0 \implies \text{Vanna} < 0$！即波动率暴涨时虚值 Put 的 $\Delta_P$ 从 $-0.10$ 跌向 $-0.25$（更负），故 $\partial \Delta_P / \partial \sigma < 0$；而 OTM Call 是 $K > S \implies d_2 < 0 \implies \text{Vanna} > 0$，波动率暴涨时虚值 Call 的 $\Delta_C$ 从 $+0.10$ 升向 $+0.25$！**）与原公式 $-e^{-qT} n(d_1) d_2 / \sigma$ 符号完全严密吻合。

### 5.2 末日轮（0DTE）ATM Gamma 爆炸与 Pin Risk

- **数学奇点机制** `[数学定理/算法定义]` `[Doc05-Deribit, L485–L510]`：
  - 在平值附近（$S \approx K$），$d_1 \approx 0$，$n(d_1) \approx 0.3989$，因此 $\Gamma_{\text{ATM}} \propto \frac{1}{\sigma \sqrt{T}}$。
  - 当剩余到期时间 $T$ 从 30 天压缩至 1 天（$T$ 缩小 30 倍），$\Gamma_{\text{ATM}}$ 放大 $\sqrt{30} \approx \mathbf{5.48}$ 倍；若压缩至最后数小时（0DTE），Delta 对 $S$ 的图像从缓坡平滑 S 曲线急剧坍缩为在 $S=K$ 处的**垂直阶跃悬崖**，$\Gamma_{\text{ATM}}$ 趋近无穷大。
  - **工程与做市现实防线** `[Doc05-Deribit, L485–L538]`：正因临近到期最后 30 分钟 Gamma 爆炸导致交易系统与对冲机器人在 $S \approx K$ 附近产生剧烈的 Delta 震荡（Pin Risk），Deribit 不得不在 **07:30–08:00 UTC** 强行对到期期权引入人工线性衰减因子 $(1 - t/30)$ 将账面 Delta 平滑归零，并用 EDP 替代现货估值。
  - **Gamma Squeeze（逼空正反馈）直觉机制** `[实战经验法则]`：当做市商净卖出大量虚值或近到期 Call 时，处于负 Gamma（Short Gamma）状态。一旦标的价格快速上涨，做市商的负 Delta 会随着 $\Delta_C$ 攀升而迅速扩大，迫使做市商在上涨途中被动追高买入正股/期货进行 Delta 再平衡，从而进一步推高标的价格（如 2021 年 1 月 GME 股价从 $\$20$ 暴涨至 $\$483$ 期间的散户买 Call 逼空共振）。

---

## 6. 第 6 课：Theta（时间腐烂）与 Vega（波动率赌注）——财报夜“方向猜对却亏钱”的真相

> **对应课程**：`lesson-06-theta-vega-ivcrush`  
> **核心来源**：`[Doc02-Merton71, p.69]`、`[Doc09-VarSwap, p.11–17]`、`[Doc10-DiscreteHedge, p.2–5]`

### 6.1 Theta 与 Vega 解析表达及 BSM 恒等交换律

- **定理 6.1（Theta 与 Vega 的解析公式）** `[数学定理/算法定义]` `[Doc02-Merton71, p.69]` `[Doc09-VarSwap, p.11, 16]` `[Doc10-DiscreteHedge, p.4]`：
  - **Vega（对年化波动率 $\sigma$ 的一阶导数，Call 与 Put 完全相等）**：
    $$\mathcal{V}_{\text{annual}} = \frac{\partial V}{\partial \sigma} = S e^{-qT} n(d_1) \sqrt{T} \ge 0, \qquad \mathcal{V}_{1\%} = 0.01 \cdot \mathcal{V}_{\text{annual}}$$
    - **期限规律**：与 Gamma 恰好相反！越长期限的期权 Vega 越大（$\propto \sqrt{T}$），而越接近到期 Vega 趋近于 $0$；同一期限下，平值附近（ATM）Vega 最大。
  - **Theta（时间流逝速度 $\Theta_{\text{annual}} = \partial V / \partial t = -\partial V / \partial T$，每自然日 $\Theta_{\text{day}} = \Theta_{\text{annual}} / 365$）**：
    $$\Theta_{\text{annual}, C} = -\frac{S e^{-qT} n(d_1) \sigma}{2\sqrt{T}} - r K e^{-rT} N(d_2) + q S e^{-qT} N(d_1)$$
    $$\Theta_{\text{annual}, P} = -\frac{S e^{-qT} n(d_1) \sigma}{2\sqrt{T}} + r K e^{-rT} N(-d_2) - q S e^{-qT} N(-d_1)$$
    - **非均匀衰减**：ATM 期权的纯时间衰减项 $-\frac{S \sigma n(d_1)}{2\sqrt{T}}$ 正比于 $1/\sqrt{T}$，因此时间价值在最后 30 天（尤其是最后 7 天）呈现加速俯冲。
- **核心恒等式（Theta-Gamma 天平：没有免费的 Gamma）** `[数学定理/算法定义]` `[Doc09-VarSwap, p.17]`：
  - 改写 BSM 偏微分方程（取 $q=0$）：
    $$\Theta + \frac{1}{2}\sigma^2 S^2 \Gamma + r S \Delta = r V \xrightarrow{r=0} \Theta + \frac{1}{2}\sigma^2 S^2 \Gamma = 0$$
  - **直觉译文**：每一份正 Gamma（凸性爆发力）都不是白送的——买方每日缴纳的“租金” $\Theta < 0$，在公平定价下精确等于**隐含波动率预期每日震荡赚取的 Gamma 收益** $-\frac{1}{2}\sigma_{\text{IV}}^2 S^2 \Gamma$！
  - 因此在短时间窗口 $\Delta t$ 内，Delta 中性期权多头的近似盈亏拆解为：
    $$\Delta V \approx \underbrace{\Delta \cdot \Delta S}_{\text{方向}} + \underbrace{\frac{1}{2}\Gamma (\Delta S)^2}_{\text{凸性实现收益}} + \underbrace{\Theta \cdot \Delta t}_{\text{时间租金}} + \underbrace{\mathcal{V}_{1\%} \cdot \Delta \text{IV}_{\%}}_{\text{波动率重估}}$$

### 6.2 财报夜 IV Crush（隐含波动率坍缩）机制

- **二阶 Taylor 拆解与事件方差守恒** `[实战经验法则]` `[Doc04-VIX, p.7]`：
  - 在已知确定性重大事件（如财报发布、FDA 审批、FOMC 议息）之前，市场将该夜预期跳空方差集中计入近月期权总方差 $T \sigma_{\text{IV}}^2 = \sigma_{\text{diff}}^2 T + \sigma_{\text{event}}^2$。由于剩余日历天数 $T$ 很短，把一晚上的事件跳空方差摊到极短的 $T$ 上，会使年化隐含波动率 $\sigma_{\text{IV}}$ 飙升至平时（如 40%）的 2 倍以上（如 85%–100%+）。
  - 财报发布瞬间，不确定性消除，事件方差 $\sigma_{\text{event}}^2$ 归零，即使标的股价如期朝有利方向跳涨 $+3\% \sim +4\%$，由于 $\Delta \text{IV}_{\%}$ 暴跌 $-40 \sim -50$ 个波动率点，买方承受的 Vega 暴击（$\mathcal{V}_{1\%} \times \Delta\text{IV}_{\%} < 0$）加上一夜 Theta 衰减完全可能**压倒**方向性收益（$\Delta \cdot \Delta S + \frac{1}{2}\Gamma(\Delta S)^2$），导致“方向看对却大幅亏钱”！
  - **破解路径**：若判断涨跌幅会超过期权链隐含的期望振幅但想规避 IV Crush，可改用**借方价差（Debit Spread，如买平值 Call 同时卖更高行权价 Call）**来大幅对冲净 Vega 敞口并降低权利金成本。

---

## 7. 第 7 课：隐含波动率（IV）、波动率微笑（Smile）与恐慌偏度（Skew）

> **对应课程**：`lesson-07-iv-smile-skew-vix`  
> **核心来源**：`[Doc01-MIT-BS, p.12–13]`、`[Doc04-VIX, p.3–20]`、`[Doc08-DK94, p.3–25]`、`[Doc09-VarSwap, p.18–39, 45–52]`、`[Doc11-SVI, p.1–25]`

### 7.1 隐含波动率（IV）的反解与单调边界

- **定义 7.1（Implied Volatility）** `[数学定理/算法定义]` `[Doc01-MIT-BS, p.13]` `[Doc08-DK94, p.3]`：
  - 给定市场观察到的欧式期权价格 $V_{\text{mkt}}$ 与已知参数 $(S, K, T, r, q)$，隐含波动率 $\sigma_{\text{imp}}$ 是满足 $V_{\text{BSM}}(S, K, T, r, q, \sigma_{\text{imp}}) = V_{\text{mkt}}$ 的唯一非负实数解。
  - **存在性与唯一性条件**：由 $\mathcal{V}_{\text{annual}} = S e^{-qT} n(d_1)\sqrt{T} > 0$（严格单调递增）及 $\sigma \to 0^+$ 与 $\sigma \to +\infty$ 极限，$V_{\text{mkt}}$ 存在唯一 $\sigma_{\text{imp}} \ge 0$ 当且仅当其严格落在无套利价格上下界内：
    - Call：$\max(0, S e^{-qT} - K e^{-rT}) \le C_{\text{mkt}} < S e^{-qT}$；
    - Put：$\max(0, K e^{-rT} - S e^{-qT}) \le P_{\text{mkt}} < K e^{-rT}$。
  - 工程上采用**混合牛顿-二分法（Hybrid Newton-Raphson / Bisection）**：当 Vega 过小（深度实值/虚值）或牛顿步跳出收敛括号时退回二分法，绝对不把超出套利边界的脏数据强行钳位输出假 IV。

### 7.2 为什么市场拒绝“平坦 IV”？——Breeden-Litzenberger 与 1987 年后左尾偏斜

- **定理 7.2（Breeden-Litzenberger 风险中性密度反演定理）** `[数学定理/算法定义]` `[Doc01-MIT-BS, p.12]` `[Doc08-DK94, p.22, 25]`：
  - 若市场存在全行权价二阶可导的无套利欧式 Call 价格曲线 $C(K)$，则风险中性终值分布的累积分布函数与概率密度函数（Arrow-Debreu 状态价格）分别为：
    $$F_{\text{RN}}(K) = 1 + e^{rT}\frac{\partial C(K)}{\partial K}, \qquad f_{\text{RN}}(K) = e^{rT}\frac{\partial^2 C(K)}{\partial K^2} \ge 0$$
  - **实证推论（为什么现实分布不是对数正态）** `[实证统计规律]` `[Doc01-MIT-BS, p.13]` `[Doc08-DK94, p.3, 7, 19]`：
    - Derman & Kani (1994) 指出，**1987 年 10 月 19 日黑色星期一股灾（道指单日暴跌 -22.6%）之后**，全球股指期权市场出现了永久性的**负斜率波动率偏斜（Volatility Skew / Smirk）**——低行权价虚值看跌期权（OTM Put）的 IV 系统性大幅高于平值与虚值 Call。
    - 一手实证数据 `[Doc08-DK94, p.3, 7, 18–19]`：1993 年 5 月 5 日 44 天期 SPX 期权，IV 从 $90\%$ 行权价处的 **~17%** 单调降至 $104\%$ 处的 **~11%**；1994 年 1 月 31 日 47 天期合约从 $90\%$ 处的近 **17%** 降至 $105\%$ 处的近 **10%**。局部波动率 $\sigma(S, t)$ 在下行端（$10.90\%$）显著高于上行端（$8.60\%$），使隐含风险中性分布呈现明显的**左偏与左尾肥尾堆积**。
    - 与之相对，加密资产（BTC/ETH）期权因向上逼空 FOMO 与向下踩踏爆仓并存，常呈现双侧上翘的“**波动率微笑（Smile）**”或动态翻转偏斜 `[Doc05-Deribit, L1976]`。

### 7.3 隐含曲面无套利约束（SSVI）与无模型 VIX 方差指数

- **静态无套利的两大红线（Gatheral & Jacquier）** `[数学定理/算法定义]` `[Doc11-SVI, p.3–5, 11–16]`：
  1. **无日历价差套利**：按对数在值度 $k = \ln(K/F_t)$ 固定时，隐含总方差 $w(k, t) := \sigma_{\text{BS}}^2(k,t) t$ 必须对到期时间 $t$ 单调非减（$\partial_t w \ge 0$）；
  2. **无蝶式套利**：由 Breeden-Litzenberger 导出的密度判别式 $g(k) \ge 0$ 处处非负且 $K \to \infty$ 时 Call 归零（注意 Vogt 反例证明即使总方差为正且曲线严格凸，$g(k)$ 仍可能局部跌破 0！）。
  - **SSVI 四条全局无静态套利解析准则**：令 $\theta_t$ 为平值总方差，$\varphi(\theta)$ 为曲率/斜率控制函数，只要满足 (1) $\partial_t \theta_t \ge 0$；(2) $0 \le \partial_\theta(\theta\varphi(\theta)) \le \frac{1+\sqrt{1-\rho^2}}{\rho^2}\varphi(\theta)$；(3) $\theta\varphi(\theta)(1+|\rho|) < 4$；(4) $\theta\varphi(\theta)^2(1+|\rho|) \le 4$，则整张波动率曲面严格无静态套利。
- **Cboe VIX® 无模型方差计算公式与 2025 年最新规则** `[数学定理/算法定义]` `[Doc04-VIX, p.3–18]` `[Doc09-VarSwap, p.12–24, 30–31]`：
  - 基于 Carr-Madan (1998) 与 Demeterfi et al. (1999) 的对数合约静态复制恒等式（权重与行权价平方成反比 $1/K^2$ 使组合 Variance Vega 在全标的范围保持恒定），单期限无模型年化方差为：
    $$\sigma^2 = \frac{2}{T}\sum_i \frac{\Delta K_i}{K_i^2} e^{RT} Q(K_i) - \frac{1}{T}\left(\frac{F}{K_0} - 1\right)^2$$
    其中 $T = M_{\text{Time to Expiry}} / 525{,}600$（精确至分钟按 365 天年化），$F = K_{\text{atm}} + e^{RT}(C_{\text{atm}} - P_{\text{atm}})$，$K_0$ 为紧邻低于或等于 $F$ 的行权价，$Q(K_i)$ 在 $K_0$ 取 Call/Put 均值、其余取 OTM 报价中间价。
  - **为何 OTM Put 暴涨会主导 VIX 飙升？** 一方面市场恐慌导致 OTM Put IV 大幅高于 OTM Call（Skew），另一方面公式权重 **$1/K^2$** 天然给低行权价端赋予远高于高行权价端的权重；且偏斜直接推高公平方差（如线性 Delta 偏斜下 $K_{\text{var}} \approx \Sigma_0^2 + b\Sigma_0^2\sqrt{T/\pi} + b^2/12$ `[Doc09-VarSwap, p.30–31, 51]`）。
  - **2025 年 Cboe VIX v5.0 关键硬规则** `[数学定理/交易所硬规则]` `[Doc04-VIX, p.6, 11–18]`：
    - 2025-02-10 起：只要 $\text{Bid}=0$ **或** $\text{Ask}=0$ 即剔除该行权价，且遇到连续两档零报价即停止扫描截断；
    - 2025-08-25 起：正式纳入 15 秒最小价差窗口 + 价差 EMA 的系列层离群过滤算法（Series-Level Filtering），以及非对称指数层过滤（只压制短暂虚跌、永不压制飙升）；
    - **常见误区**：现货 VIX **不可直接投资/持有** `[Doc04-VIX, p.19]`；对近/次月做 30 天（43,200 分钟）插值时，必须对**总方差 $T_i \sigma_i^2$** 做线性插值而非对 $\sigma_i$ 插值 `[Doc04-VIX, p.7]`。
  - **对比 Deribit DVOL** `[Doc05-Deribit, L1989–L2063]`：加密市场 365 天交易，日预期波幅换算为 $\text{DVOL} / \sqrt{365} \approx \text{DVOL}/19.1$（而非美股的 $\sqrt{252} \approx 16$ 法则）；采用 2 BTC 深度 VWAP 价、5-Delta 尾部硬截断（`DeltaCutoff = 0.05`）及 240 秒 EMA 平滑。

---

## 8. 第 8 课：期权积木拼装术——价差（Spread）、跨式（Straddle）与铁鹰（Iron Condor）

> **对应课程**：`lesson-08-multileg-builder`  
> **核心来源**：`[Doc06-CboeMargin, p.9–21, 37–58]`、`[Doc05-Deribit, L1605–L1692]`

### 8.1 多腿积木的数学可加性与分段线性极值

- **定理 8.1（组合希腊字母与到期损益的线性叠加律）** `[数学定理/算法定义]` `[Doc06-CboeMargin, p.37]`：
  - 设投资组合由 $m$ 条期权腿组成（数量 $q_i > 0$，方向 $s_i \in \{+1, -1\}$，单份 BSM 价值与希腊字母为 $V_i, \Delta_i, \Gamma_i, \mathcal{V}_i, \Theta_i, \rho_i$）：
    - 净入场成本（Net Entry Cost）：$\sum_{i=1}^m s_i q_i V_i$（$>0$ 为净借方 Debit，$<0$ 为净贷方 Credit）；
    - 组合净希腊字母为各腿带符号线性加总：$\Delta_{\text{net}} = \sum s_i q_i \Delta_i$，其余 $\Gamma, \mathcal{V}, \Theta, \rho$ 同理；
    - **Cboe 分段线性顶点极值定理** `[数学定理/交易所硬规则]` `[Doc06-CboeMargin, p.37]`：
      - 记净多空 Call 张数为 $Q_{\text{call,net}} = \sum_{\text{call}} s_i q_i$。若 $Q_{\text{call,net}} > 0$，则上行盈利无上限（`isUncappedProfit = true`）；若 $Q_{\text{call,net}} < 0$，则上行亏损无上限（`isUncappedLoss = true`）；
      - 当 $Q_{\text{call,net}} = 0$ 时，到期收益函数在 $S_T > \max(K_i)$ 后斜率为零，因此全局精确最大盈利与最大亏损**必然且仅出现在临界节点集合 $\{0\} \cup \{K_1, \dots, K_m\}$ 上**！

### 8.2 四大核心策略结构对照与 Cboe 保证金硬规则

| 策略积木 | 腿构成示例 ($K_1 < K_2 < K_3 < K_4$) | 核心押注 | 盈亏结构与希腊字母特征 | Cboe 保证金硬规则 `[Doc06-CboeMargin]` |
| :--- | :--- | :--- | :--- | :--- |
| **牛市看涨价差** (Bull Call Spread) | $+1\text{ Call}(K_1),\; -1\text{ Call}(K_2)$ | 温和看涨 | 借方，风险与收益均封顶，大幅削减净 Vega 与 Theta 损耗 | 最大潜在亏损为 0；全额支付多头（可用空头收入冲抵）`[p.10, 37]` |
| **牛市看跌价差** (Bull Put Spread) | $+1\text{ Put}(K_1),\; -1\text{ Put}(K_2)$ | 不跌即赚 | 贷方，最大收益 $=$ 净权利金，最大亏损 $= (K_2 - K_1) - \text{NetCredit}$ | $\text{Margin} = (K_2 - K_1)\cdot M + \text{LongCost}$；净占用 $=$ 最大亏损 `[p.40]` |
| **买入/卖出跨式** (Straddle) | $\pm 1\text{ Call}(K),\; \pm 1\text{ Put}(K)$ | 纯波动率 | Long：高正 Gamma/Vega、高负 Theta；Short：赚高胜率 Theta 租金、但双边裸暴露尾部风险 | Short Straddle/Strangle 取双边裸卖要求**较大者 + 另一侧权利金/市值** `[p.9, 46]` |
| **卖出铁鹰** (Short Iron Condor) | $+1\text{ Put}(K_1), -1\text{ Put}(K_2), -1\text{ Call}(K_3), +1\text{ Call}(K_4)$ | 区间震荡 | 贷方，高胜率 ($60\%\text{–}75\%$)、净 $\Theta > 0$、$\Delta_{\text{net}} \approx 0$、双翼封死尾部极端亏损 | 因左右两侧破位互斥，保证金仅按 $\max(\text{Put 翅宽}, \text{Call 翅宽})$ 计提单一侧最大亏损 `[p.58]` |

- **三大常见结构陷阱（Cboe 保证金实战边界）** `[数学定理/交易所硬规则]` `[Doc06-CboeMargin, p.5, 22–23, 38–44, 53–54]`：
  1. **反向日历价差（Long 近月 + Short 远月）被剥夺价差保护**：Cboe 严格要求价差多头到期日必须 **$\ge$** 空头到期日；若买近卖远，系统将按“多头全款 + 空头完全裸卖”计收高出数倍的保证金 `[p.42–44]`。
  2. **不对称蝶式（Broken-Wing Butterfly）隐藏贷方亏损**：并非所有蝶式最大亏损只限净成本；只要两侧翅宽不等（如 545/550/565），宽翼端仍存在硬亏损，需按行权价顶点法核算 `[p.53–54]`。
  3. **跨期或跨结算价（A.M. vs P.M.）的“2 天拆腿规则”**：同日到期但一腿早盘 SOQ 结算、一腿收盘结算时，到期前 2 个交易日被强行拆腿按裸卖收保证金 `[p.22–23]`；多到期日组合在近月腿到期后也会立刻重置剩余腿保证金 `[p.38]`。

---

## 9. 第 9 课：动态 Delta 对冲小游戏——做市商如何赚取“已实现波动率 vs 隐含波动率”差价？

> **对应课程**：`lesson-09-delta-hedging-game`  
> **核心来源**：`[Doc09-VarSwap, p.6, 16–21, 35–37]`、`[Doc10-DiscreteHedge, p.1–6]`、`[Doc02-Merton71, p.73–75]`

### 9.1 做市商 Gamma Scalping（波动率套利）核心方程

- **定理 9.1（连续 Delta 对冲损益恒等式）** `[数学定理/算法定义]` `[Doc09-VarSwap, p.16–17]` `[Doc10-DiscreteHedge, p.2]`：
  - 假设做市商按隐含波动率 $\sigma_{\text{IV}}$ 买入 1 份欧式期权（支付价格 $V(\sigma_{\text{IV}})$），并在存续期内以标的实际实现的瞬间波动率 $\sigma_{\text{RV}}(t)$ 连续维持 Delta 中性（每时刻持有 $-\Delta_t$ 股现货并用无风险利率 $r$ 融资/贷出）。
  - 若标的按真正波动率 $\sigma_{\text{RV}}(t)$ 连续扩散无跳空，则期末累积净盈亏（Gamma 收益减 Theta 租金的连续积分）精确等于：
    $$\text{Total Hedged PnL} = \int_0^T e^{r(T-t)} \cdot \frac{1}{2} \Gamma_{\text{IV}}(S_t, t) S_t^2 \big(\sigma_{\text{RV}}^2(t) - \sigma_{\text{IV}}^2\big)\,dt$$
    - **离散时间步长 $\Delta t$ 近似**：$\Delta\text{PnL}_k \approx \frac{1}{2}\Gamma S_k^2 (\sigma_{\text{RV}, k}^2 - \sigma_{\text{IV}}^2)\Delta t$（对 Long Option，只要实际震荡 $\sigma_{\text{RV}} > \sigma_{\text{IV}}$ 便赚取正期望差价，俗称 **Gamma Scalping**；对 Short Option 则在 $\sigma_{\text{RV}} < \sigma_{\text{IV}}$ 时收割波动率风险溢价 VRP）。
  - **路径依赖陷阱（Path Dependence of Gamma Weighting）**：注意积分里乘以了美元 Gamma（$\frac{1}{2}\Gamma S^2$）！即便全期总 $\sigma_{\text{RV}} = \sigma_{\text{IV}}$，若标的前半程在远离行权价的低 Gamma 区域剧烈震荡、后半程死死钉在 ATM 高 Gamma 区域不动，期权买方依然会**亏钱**——这就是为什么需要**方差互换（$1/K^2$ 组合）**才能做到真正的路径无关恒定 Vega `[Doc09-VarSwap, p.12–16]`。

### 9.2 离散对冲的不可消除方差（Derman-Kamal 定律）与摩擦两难

- **定理 9.2（Derman-Kamal 离散对冲复制误差缩放律）** `[数学定理/算法定义]` `[Doc10-DiscreteHedge, p.3–5]`：
  - 即使未来波动率 $\sigma$ **100% 精确已知且恒定**、市场零跳空、零手续费，只要只能进行 $N$ 次等间隔离散 Delta 再平衡，动态对冲的期末复制误差 $\text{Final P\&L}$ 均值为 $0$（无偏），但其标准差绝不为 $0$：
    $$\sigma_{\text{P\&L}} \approx \sqrt{\frac{\pi}{4}}\; \kappa\; \frac{\sigma}{\sqrt{N}} \approx 0.886\,\kappa\,\frac{\sigma}{\sqrt{N}}$$
    其中 $\kappa = \mathcal{V}_{\text{annual}}(t=0, S_0) = S_0 \sqrt{T} n(d_1)$。在平值附近（$C_0 \approx 0.4 S_0 \sigma \sqrt{T} \approx \kappa\sigma$），误差占权利金比例简化为：
    $$\frac{\sigma_{\text{P\&L}}}{C_0} \approx \sqrt{\frac{\pi}{4}} \frac{1}{\sqrt{N}}$$
  - **物理直觉（Sampling Noise of RV）**：每隔 $\Delta t = T/N$ 对冲一次，等价于从路径中采样 $N$ 个收益点估算样本波动率，其抽样误差标准差为 $\sigma / \sqrt{2N}$ `[Doc10-DiscreteHedge, p.4–5]`！
  - **1 个月 ATM 期权 50,000 次蒙特卡洛标杆（$S=K=100, T=1/12, r=5\%, \sigma=20\%, C_0=2.512$）** `[Doc10-DiscreteHedge, p.3–4]`：
    - 每日对冲一次（$N=21$）：误差标准差为 $0.41$（理论公式 $0.443$），占权利金的 **$16.3\%$**（$2\sigma$ 波动即达 $\pm 32.6\%$）；
    - 对冲频率翻 4 倍至每日 4 次（$N=84$）：误差标准差**精确减半**至 $0.20$（理论 $0.222$），占比降至 **$8.1\%$**。
- **高频调仓 vs 手续费/滑点的永恒权衡** `[实战经验法则]` `[Doc10-DiscreteHedge, p.5]`：
  - 提高再平衡次数 $N$ 按 $1/\sqrt{N}$ 压缩复制风险，但交易佣金、买卖价差与市场冲击成本随换手次数线性上升。实盘中做市商常采用**Delta 容忍带宽（Delta-Band Rebalancing，如 $|\Delta_{\text{net}}| > \delta_{\text{band}}$ 才对冲）**替代机械固定步频，在“压低方差”与“减少无效磨损”之间取得平衡。

---

## 10. 第 10 课：期权市场的生死红线——卖方“捡硬币遇到压路机”与极端黑天鹅复盘

> **对应课程**：`lesson-10-tail-risk-black-swan`  
> **核心来源**：`[Doc05-Deribit, L104–L105, L634–L904, L1288–L1524, L1696–L1852]`、`[Doc06-CboeMargin, p.4–9, 31, 58]`、`[Doc07-SPX-SOQ, p.1–6]`

### 10.1 传统市场 vs 加密市场的卖方保证金与强平悬崖

- **传统 Cboe 裸卖空 vs 有限风险价差（硬规则对照）** `[数学定理/交易所硬规则]` `[Doc06-CboeMargin, p.7–8, 58]`：
  - **裸卖空（Uncovered Short）**：宽基指数收 $15\%$（最低 $10\%$）、个股/窄基/波动率指数（含 VIX）收 $20\%$（最低 $10\%$），杠杆 ETF 再乘以杠杆倍数 $L_{\text{lev}}$。一旦黑天鹅暴跌叠加波动率飙升，虚值额 $\text{OTM}$ 瞬间归零、期权市值（$\text{MV}$）暴涨数倍至数十倍，维持保证金非线性跳升直接击穿账户净值。
  - **有限风险结构（Bull Put Spread / Iron Condor）**：最大潜在亏损硬封顶于单侧翅宽减净权利金，建仓所需全额保证金即覆盖 100% 极端崩盘，**绝不会因为中间过程 IV 暴涨或跳空超出翅宽而被额外追保强平**。
- **Deribit 标准保证金（SM）vs 组合保证金（PM）的致命机制差异** `[数学定理/交易所硬规则]` `[Doc05-Deribit, L104–L105, L659–L730, L810–L904, L1294–L1524]`：
  1. **无宽限期实时强平**：Deribit 无传统 Margin Call 宽限期，一旦 `MM > MarginBalance`，引擎即刻接管账户以约每秒 1 轮增量平仓；强平通知邮件仅在强平持续满 20 秒后发送 `[L1308, L1336]`。
  2. **币本位反向期权（Inverse Options）的双重死亡螺旋** `[L69–L105]`：
     - 到期赔付公式为 $\frac{\max(K - S_T, 0)}{S_T}$（以币计）。当币价腰斩跌穿行权价（$S < K/2$），单张反向 Put 价格 $\text{Mark Price}$ 突破 **1 BTC**，卖方维持保证金切换为 $\max(0.075,\; 0.075 \times \text{Mark}) + \text{Mark} = 1.075 \times \text{Mark}$，呈现 $1/S$ 级数爆炸；与此同时，账户内作为抵押品的币本身美元购买力同步腰斩，形成“负债币数爆炸 + 抵押品美元崩溃”的双向绞杀；而 Linear USDC 期权亏损严格封顶于 $K$。
  3. **PM 账户的三大反直觉强平陷阱**：
     - **纯买方也可被强平**：SM 下买方期权全款付清永不强平（但浮盈不可做保证金）；PM 下将全部期权纳入 `MarginBalance` 并给予杠杆，若用买权浮盈继续开仓，Theta/Vega 损耗触及 `0.8 * IM` 照样爆仓 `[L810–L815]`；
     - **缓冲区极窄**：PM 下 `MM = 0.80 * IM`（缓冲带仅 20%），且 Extended Table 测试 $-66\% \sim +500\%$ 尾部跳跃 `[L661–L670]`；
     - **`X:PM` Offset-Only Covered Call 爆仓陷阱**：仅具抵消功能的山寨币现货虽能在 Risk Matrix 抵消 Call 风险，却**不计入 `MarginBalance`**；标的暴涨时 Call 浮亏吞噬核心 USDC/BTC 余额直接引爆强平 `[L898–L904]`。

### 10.2 SPX A.M. 结算跳空与风控基础设施防线

- **SPX 第三周五 A.M. SOQ（SET）钉子/跳空陷阱** `[实证统计规律]` `[Doc07-SPX-SOQ, p.1–6]`：
  - 标准第三周五 SPX 期权在**周四美东 4:15 p.m.** 停止交易，周五早上按 500 只成分股各自开盘集合竞价第一笔成交价计算特别开盘报价 **SOQ (`SET`)** 结算；
  - 2009–2024 年 15 年（61 个季度到期日）实证：**约 $30\%$ 的季度到期日中，SOQ 落在当日 SPX 现货最高/最低价区间之外**（且多数高于日内最高价；相对开盘价偏离范围 $-0.98\% \sim +1.00\%$）`[Doc07-SPX-SOQ, p.2–4]`！周四收盘看似安全虚值的空头期权，周五开盘集合竞价的流动性失衡毛刺可能直接使其变实值爆亏。
- **交易所级别反脆防线（Deribit Vega 限额 & 8 重闪电崩盘保护）** `[数学定理/交易所硬规则]` `[Doc05-Deribit, L1696–L1852]`：
  - **Vega 集中度限额**：4 个期限桶（BTC 绝对豁免门槛 $\$40\text{k}/\$55\text{k}/\$90\text{k}/\$120\text{k}$、总计 $\$200\text{k}$；ETH 减半），单桶占平台总 Vega $\le 20\%$（总占比 $<10\%$ 时放宽至 $30\%$），总计 $\le 15\%$；违规 48 小时 IM $+20\%$，7 天后 MM 每日 $+5\%$；
  - **8 重闪崩防御**：多源指数 $\pm 0.5\%$ 中位数钳位（需至少 3 家现货同时崩盘才击穿指数）、$\ge 60$ 秒基差 EMA、交易带宽、5% 偏离封顶、增量+永续对冲、2 秒波动 10% 触发 1 分钟熔断、期权隐含合成与期限插值。

---

## 11. Stage 3 纯 TypeScript 数学引擎数值基准与符号/单位约定

> **致 Stage 3 工程实现与 `vitest` 单测**：本节为 `web/src/courses/options-intuition/math/` 全部模块提供经独立 Python 脚本高精度算术核验的标准测试向量（Benchmark Test Vectors）、严格定义域与符号/单位约定。

### 11.1 通用符号、单位与精度约定

- **时间 $T$**：年化实数（日历天数 / $365$，与 Cboe VIX 及 Deribit `365 * 1440 = 525,600` 分钟规则一致）。
- **利率 $r$ 与股息率 $q$**：连续复利年化小数（如 $5\% \to 0.05$）。
- **波动率 $\sigma$**：年化小数（如 $20\% \to 0.20$）；`vegaAnnual` 为 $\partial V / \partial \sigma$（每 $+1.00$ 波动率变化），面向 UI 展示的 `vega` 为每 $+1\%$（$+0.01$）波动率变化 $= 0.01 \times \text{vegaAnnual}$。
- **时间衰减 $\Theta$**：`thetaAnnual` $= \partial V / \partial t = -\partial V / \partial T$（多头通常为负），`thetaPerDay` $= \text{thetaAnnual} / 365$。
- **利率敏感度 $\rho$**：`rhoAnnual` $= \partial V / \partial r$，`rho` $= 0.01 \times \text{rhoAnnual}$（每 $+1\%$ 利率变化）。
- **防污染边界**：所有模块对 `T <= 1e-9`、`vol <= 1e-8`、深实值/虚值（$|d_1| > 40$）、无上限多腿仓位（返回 `null` + `isUncapped*: true`）不得泄漏 `NaN`、`Infinity` 或 `-0`。

### 11.2 经过独立高精度计算核验的标准单测向量（Vitest Benchmarks）

#### 向量组 A：`normalDist.ts`
- `normalPdf(0) = 0.3989422804014327`
- `normalCdf(0) = 0.5`，`normalCdf(1) = 0.8413447460685429`，`normalCdf(-1.959963984540054) = 0.025`（误差 `< 1e-7`，目标 `< 1e-10`）
- 对称性：`normalCdf(x) + normalCdf(-x) === 1`（精度 `< 1e-12`），`normalCdf(-Infinity) === 0`，`normalCdf(Infinity) === 1`
- 逆函数往返：`normalInvCdf(normalCdf(x)) ≈ x` 对 $x \in [-6, 6]$ 误差 `< 1e-8`

#### 向量组 B：`blackScholes.ts` 与 `impliedVol.ts`
1. **Benchmark B1（经典标准算例：$S=42, K=40, T=0.5, r=0.10, \sigma=0.20, q=0$）**：
   - `d1 = 0.7692626281`, `d2 = 0.6278412719`
   - `call.price = 4.7594223929`, `put.price = 0.8085993729`（Put-Call Parity 差值 `< 1e-12`）
   - `call.delta = 0.7791312909`, `put.delta = -0.2208687091`
   - `gamma = 0.0499626704`（Call 与 Put 严格相等）
   - `vegaAnnual = 8.8134150596`, `vega (1%) = 0.0881341506`
   - `call.thetaAnnual = -4.5590921946`, `call.thetaPerDay = -0.0124906635`
   - `put.thetaAnnual = -0.7541744966`, `put.thetaPerDay = -0.0020662315`（注意：由于 $r=10\%$ 且无分红，深/浅实值对比与正利率下 Put 利息补偿使 Put 日衰减极小）
   - `call.rho (1%) = 0.1398204591`, `put.rho (1%) = -0.0504254258`
   - `vanna = -0.9316006786`, `volga = 21.2832880610`
2. **Benchmark B2（Derman-Kamal 1998 基准：$S=100, K=100, T=1/12, r=0.05, \sigma=0.20, q=0$）** `[Doc10-DiscreteHedge, p.3-4]`：
   - `d1 = 0.1010362971`, `d2 = 0.0433012702`
   - `call.price = 2.5120670860`（原文报 `2.512`），`put.price = 2.0962672706`
   - `vegaAnnual = 11.4578394200`, `vega (1%) = 0.1145783942`（原文报 `0.115`），`gamma = 0.0687470365`
3. **Benchmark B3（含股息率基准：$S=100, K=100, T=1.0, r=0.05, q=0.03, \sigma=0.25$）**：
   - `d1 = 0.2050000000`, `d2 = -0.0450000000`
   - `call.price = 10.5492849343`, `put.price = 8.6276740296`
   - `call.delta = 0.5640364697`, `put.delta = -0.4064090639`（验证 $\Delta_C - \Delta_P = 0.9704455336 = e^{-0.03}$）
   - `vanna = 0.0682382882`, `volga = -1.3988849078`
4. **IV 求解器基准 (`impliedVol.ts`)**：
   - 对任意有效价格反解 `solveImpliedVolatility(type, price, params)` 恢复原 $\sigma \in [0.05, 2.5]$ 误差 `< 1e-6`；
   - 超界保护：当 `marketPrice < lowerBound - 1e-10` 返回 `'below_intrinsic'`（`iv: null`）；`marketPrice >= upperBound - 1e-10` 返回 `'above_upper_bound'`（`iv: null`）；`bsmPrice(maxVol=20) < marketPrice - tol` 返回 `'above_max_vol'`（`iv: null`）。

#### 向量组 C：`binomialTree.ts`（CRR 二叉树）
1. **CRR Table 1 单步复制基准** `[Doc03-CRR79, p.3]`：$S=50, K=50, u=2, d=0.5, R=1.25$（即 $r = \ln 1.25$）：
   - $p = 0.5,\; C_0 = 20.0,\; \Delta = 2/3,\; B = -40/3$（卖 3 份 Call 需买 2 股并借 $\$40$）。
2. **CRR Table 2 收敛基准** `[Doc03-CRR79, p.30–31]`：$S=40, K=40, T=7/12, r=\ln(1.05), \sigma=0.40, q=0$（Call）：
   - $N=5 \implies 5.606637$（Table 2 印 `5.61`）
   - $N=20 \implies 5.310226$（Table 2 印 `5.31`）
   - $N=50 \implies 5.345947$；$N=150 \implies 5.361918$；$N=400 \implies 5.366920$
   - 连续极限 BSM $\implies 5.369924$（Table 2 印 `5.37`；$N=400$ 偏差 `0.0030 < 0.005`）。
3. **美式看跌提前行权溢价基准**：$S=100, K=100, T=1.0, r=0.05, q=0, \sigma=0.20, N=200$：
   - 欧式 Put = `5.563534`，美式 Put = `6.086383`，提前行权溢价 = `0.522849 > 0`（共 8,986 个格点触发提前行权）。

#### 向量组 D：`skewAndVix.ts`、`deltaHedging.ts`、`tailStress.ts`
1. **Cboe VIX 离散公式平直波动率对照基准** `[Doc04-VIX, p.6–7]`：
   - 取 $S=100, r=0.05, T=30/365$，全部行权价 $K \in [60, 150]$（步长 $\Delta K = 2.5$）均按平坦 $\sigma = 20\%$ BSM 定价：$F = 100.411804$，$K_0 = 100.0$，离散 $1/K^2$ 公式算出 `VIX = 20.3167`（符合梯形离散化因期权价凸性略微高估连续极限 $20.00$ 的理论性质 `[Doc09-VarSwap, p.26–27]`）。
2. **Derman-Kamal 离散对冲误差理论标杆** `[Doc10-DiscreteHedge, p.3–4]`：
   - Benchmark B2 参数下（$\kappa = 11.457839, \sigma = 0.20$）：$N=21$ 理论 $\sigma_{\text{P\&L}} = \mathbf{0.443168}$（原文 `0.443`）；$N=84$ 理论 $\sigma_{\text{P\&L}} = \mathbf{0.221584}$（原文 `0.222`）。
3. **Deribit 反向 vs 线性压力测试口径规则** `[Doc05-Deribit, L69–L105]`：
   - `'linear-usd'` 模式：权益与亏损失以 USD 计价，`usdEquivalentEndingEquity === endingEquity`，`usdEquivalentLossPct === equityLossPct`；
   - `'inverse-coin'` 模式：权益与维持保证金以基础币（Coin）计价，空头 Put 维持保证金公式采用 Deribit 真实下限 $\max(0.075,\; 0.075 \cdot \text{Mark}) + \text{Mark}$，并额外输出 `usdEquivalentEndingEquity` 与 `usdEquivalentLossPct` 以显式呈现“币数亏损 + 币价暴跌”导致的美元购买力双重塌陷。
