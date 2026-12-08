# 《量化交易直觉学院（quant-intuition）》综合知识底稿（MASTER KNOWLEDGE BASE）

> **定位与用途**：本文件是 `quant-intuition` 课程的唯一权威知识母本，严格按照 `AGENTS.md` 铁律 1–3 构建——全部论断、数学定理、交易所硬规则、实证统计表与反例均**直接综合自 `digests/quant-intuition/chunks/` 下的全部 46 份逐块精读底稿（11 份完整一手文献与官方规则规范，总计 764,131 字符，100% 全本通读并经覆盖门禁核验）**。本底稿同时承担两大职能：（1）作为 10 节互动网页课程的正文与「严谨依据与原书出处」面板的唯一溯源锚点；（2）通过第 11 节为 `web/src/courses/quant-intuition/math/` 的纯 TypeScript 数学引擎与 `vitest` 单元测试提供无歧义方程与一手数值基准用例。

---

## 0. 来源注册表、认识论标签与来源诚实声明

### 0.1 已完整通读来源注册表与引用键（Source Registry & Citation Key Table）

| 引用键（Citation Key） | 台账精确 `doc_id` | 标题与作者 / 机构 | 格式与篇幅 | 拆块数 | 原文总字符数 | 核心覆盖模块 |
| :--- | :--- | :--- | :---: | :---: | :---: | :--- |
| **`[Doc01-DSR]`** | `public_papers_01_bailey_lopez_de_prado_2014_deflated_sharpe__dcb108` | *The Deflated Sharpe Ratio: Correcting for Selection Bias, Backtest Overfitting and Non-Normality* — David H. Bailey & Marcos López de Prado (2014, *JPM*) | PDF / 22 页 | 3 | 48,319 | 模块 5, 6, 7 |
| **`[Doc02-PBO]`** | `public_papers_02_bailey_et_al_2015_probability_of_backtest_o_a137aa` | *The Probability of Backtest Overfitting* — David H. Bailey, Jonathan M. Borwein, Marcos López de Prado & Qiji Jim Zhu (2015, *JCF*) | PDF / 34 页 | 4 | 65,465 | 模块 6, 7 |
| **`[Doc03-Pseudo]`** | `public_papers_03_bailey_et_al_2014_pseudo_mathematics_financ_d45dbf` | *Pseudo-Mathematics and Financial Charlatanism: The Effects of Backtest Overfitting on Out-of-Sample Performance* — Bailey, Borwein, López de Prado & Zhu (2014, *Notices of the AMS*) | PDF / 34 页 | 4 | 62,607 | 模块 5, 6, 7 |
| **`[Doc04-Kelly]`** | `public_papers_04_thorp_kelly_criterion_blackjack_sports_stoc_cae4d5` | *The Kelly Criterion in Blackjack, Sports Betting, and the Stock Market* — Edward O. Thorp (2006, *Handbook of ALM* Vol. 1, Ch. 9) | PDF / 44 页 | 5 | 94,693 | 模块 1, 2, 8, 9, 10 |
| **`[Doc05-PSR]`** | `public_papers_05_bailey_lopez_de_prado_2012_sharpe_ratio_eff_84077d` | *The Sharpe Ratio Efficient Frontier* — David H. Bailey & Marcos López de Prado (2012, *Journal of Risk*) | PDF / 46 页 | 5 | 71,223 | 模块 5, 9 |
| **`[Doc06-VolTgt]`** | `public_papers_06_harvey_et_al_2018_impact_of_volatility_targ_aaed90` | *The Impact of Volatility Targeting* — Campbell R. Harvey, Edward Hoyle, Russell Korgaonkar, Sandy Rattray, Matthew Sargaison & Otto Van Hemert (2018, *JPM* 45(1)) | PDF / 21 页 | 4 | 63,766 | 模块 2, 4, 8, 9 |
| **`[Doc07-PerpFund]`** | `public_papers_07_he_et_al_2022_fundamentals_of_perpetual_fut_a86521` | *Fundamentals of Perpetual Futures* — Songrun He, Asaf Manela, Omri Ross & Victor von Wachter (初稿 2022-12；本稿 `arXiv:2212.06888v7`, 2026-09) | PDF / 109 页 | 10 | 182,244 | 模块 3, 4, 7, 9, 10 |
| **`[Doc08-Trend]`** | `public_papers_08_lemperiere_bouchaud_2014_two_centuries_of_t_fcbcea` | *Two Centuries of Trend Following* — Y. Lempérière, C. Deremble, P. Seager, M. Potters & J. P. Bouchaud (2014, CFM, `arXiv:1404.3274v1`) | PDF / 17 页 | 2 | 41,264 | 模块 2, 9 |
| **`[Doc09-LiqGEV]`** | `public_papers_09_deng_et_al_2021_liquidation_leverage_optima_d44025` | *Liquidation, Leverage and Optimal Margin in Bitcoin Futures Markets* — Zhiyong Cheng, Jun Deng, Tianyi Wang & Mei Yu (2021, UIBE, `arXiv:2102.04591v1`) | PDF / 21 页 | 2 | 36,429 | 模块 3, 5, 10 |
| **`[Doc10-HL]`** | `public_papers_10_hyperliquid_official_perpetual_rules_spec_826fb6` | *Hyperliquid Official Perpetual Rules Specification* — Hyperliquid 官方文档（`margining`, `margin-tiers`, `liquidations`, `funding`, `robust-price-indices`, `fees`, `order-types`, `auto-deleveraging`, `contract-specifications`） | MD / 612 行 | 4 | 46,690 | 模块 3, 4, 10 |
| **`[Doc11-Bybit]`** | `public_papers_11_bybit_official_usdt_perpetual_rules_spec_d46391` | *Bybit Official USDT Perpetual Rules Specification* — Bybit 官方帮助中心（`Funding-Fee-Calculation`, `Risk-Limit`, `UTA-Liquidation-Process`, `Mark-Price-Calculation`, `FAQ-USDT-Perpetual`） | MD / 865 行 | 3 | 51,431 | 模块 3, 4, 10 |
| **合计** | **11 份完整一手资料** | **100% 拆块通读并经 `verify_coverage.py` 核验通过** | — | **46** | **764,131** | **全 10 模块** |

### 0.2 认识论性质标签规范（Epistemic Tags）

本底稿与课程中每条核心命题、方程、规则与数据均显式标注以下三类性质之一，严禁将经验法则伪装成数学真理：
- **`[数学定理/交易所硬规则]`**：在明确列出的数学假设下严格成立的解析定理/恒等式，或交易所撮合与清算引擎代码层执行的刚性契约规则。
- **`[实证统计规律]`**：在特定历史市场、时间窗口与样本频率下观测到的统计事实，受体制切换、样本幸存与交易成本边界约束。
- **`[实战经验法则]`**：基于理论结构、历史教训与工程摩擦提炼的操作准则与风险防线，用于指导决策但不构成绝对保证。

### 0.3 来源绝对诚实声明与原文献红队勘误摘要

1. **未收录版权书籍声明**：`sources/quant-intuition/MISSING_SOURCES.md` 所列受版权保护专著（López de Prado 2018 *AFML*、Robert Carver 2015 *Systematic Trading*、Ernest Chan 2009/2013、Ralph Vince / Howard Bandy）未落盘全本，本底稿与课程**绝不假装读过或引用其内容**。
2. **关于 Paul Samuelson 对凯利准则的批评**：经通读 `[Doc04-Kelly]` 全部 44 页正文、3 个附录与 29 条参考文献确认，**Thorp (2006) 本章未收录 Samuelson 的文献，也未在文中展开与 Samuelson 的论战**；本底稿与课程绝不将其错误归因于 `[Doc04-Kelly]`。
3. **关于 Binance 官方规则来源**：当前环境下 `*.binance.com` 域名返回 HTTP 503，故未直接抓取 Binance 官网 FAQ 网页；本底稿中涉及 Binance 的五步资金费率与 Clamp 实证（Table B.1）、VIP 费率档位（Table 3, Figures A.2–A.3）及 2022 年 4 月 20 日组合保证金事件冲击（Section 5.3, Table 11）均**逐字来源于已 100% 通读的一手论文 `[Doc07-PerpFund]`**，而完整的交易所官方永续规则规范来自 **`[Doc10-HL]`** 与 **`[Doc11-Bybit]`**。
4. **一手文献红队级数学勘误索引（确保 TypeScript 引擎零污染）**：
   - **`[Doc09-LiqGEV]` GEV 符号冲突**：正文 p.5–6 Eq. (2.3)–(2.6) 误印为 Jenkinson 负号形式，但经 Table 2/3 数值反演确证，实证表格实际采用的是**标准 Coles / Fréchet 参数化**（$\tau > 0$ 为厚尾 Fréchet，指数 $-1/\tau$）；引擎实现必须采用 Coles 形式。
   - **`[Doc05-PSR]` 原始峰度与代码缺陷**：公式分母 $\frac{\hat{\gamma}_4 - 1}{4}$ 中 $\hat{\gamma}_4$ 必为**原始峰度**（正态 $= 3$）；论文附录 A.3 Python 代码在 `moments=2,3` 时误填 `0` 而非 `3`；且附录 A.4.1 p.21 声称 Max PSR 权重 $\omega^*$ 对基准 $SR^*$ 不变系错误——$\omega^*$ 为点 $(0, SR^*)$ 引向 SEF 的切点，随 $SR^*$ 移动，仅对样本量 $n$ 不变。
   - **`[Doc02-PBO]` 组合数与中位数笔误**：$S=16$ 时精确组合数 $\binom{16}{8} = \mathbf{12{,}870}$（原文 p.11, 22 两次误印为 `12,780`）；正文 p.16 称 Figure 2 亏损率 78%、Figure 3 PBO 为 `0.04%`，经核对原图分别为 `74%` 与 `4%`；Figure 4–5 图例实为蓝虚线 optimized、红实线 non-optimized。
   - **`[Doc03-Pseudo]` AR(1) 附录笔误**：p.21 Eq. (6.3) 差分式多印因子 $\varphi$；p.31 Eq. (10.8) 半衰期漏印负号；Eq. (10.9) OOS 步数应为 $(1-\delta)T$ 而非 $T$，且 Proposition 6.3 严格成立的是**条件期望** OOS 夏普逆转（隐含同初值 $m_0^A=m_0^B$）。
   - **`[Doc04-Kelly]` 口径核校**：p.11 `2m/s = 1.0002` 漏印平方（应为 $2m/s^2$）；p.24 半凯利等待时间 6.7 年/26.7 年系按半凯利自身维持 10% 年增长率换算，若固定底层资产 $(m,s)$ 使全凯利 $g=10\%$，则半凯利 $g=7.5\%$，等待时间为 **8.89 年 / 35.56 年**（为全凯利的 $4/9$）。
   - **`[Doc11-Bybit]` USDC 周期结算算例**：L427–L443 结算后算式将初始保证金项按重置价 `9,900/10=990` 代入而非文字所述原 `1,000`，导致盈利 100 USDC 后示例强平价反缩紧约 10 USDC；实现时应以账户真实分配保证金为准。

---

## 模块 1：胜率、盈亏比、数学期望与破产边界

> **对应课程**：第 1 课 · 胜率、盈亏比、数学期望与破产边界  
> **核心来源**：`[Doc04-Kelly, p.2–15, 22–24, 37–43]`、`[Doc09-LiqGEV, p.4, 9]`

### 1.1 算术期望最大化为何必然走向破产？

- **命题 1.1（激进全押与胆怯最小注的极端失效）** `[数学定理/交易所硬规则]` `[Doc04-Kelly, p.4]`
  - 在 1:1 赔率、独立重复、胜率 $p > 1/2$（$q = 1-p$）的抛硬币博弈中，初始本金 $X_0$，第 $k$ 局下注 $B_k$，则 $n$ 局后财富期望为：
    $$E(X_n) = X_0 + (p - q)\sum_{k=1}^{n} E(B_k)$$
  - **激进准则（"Bold" Criterion）**：若追求最大化算术期望财富 $E(X_n)$，每局必须押上全部资金（$B_k = X_{k-1}$）。但 $n$ 局内破产的概率为 $1 - p^n$；只要存在哪怕极小的输钱概率（$p < 1$），当 $n \to \infty$ 时 $\lim_{n\to\infty}(1-p^n) = 1$，**几乎必然破产**。
  - **胆怯准则（"Timid" Criterion）**：依据 Feller (1966) 赌徒破产定理，最小化破产概率要求每次只下最小允许注码，但同时将期望盈利压缩至最低。
  - **成立前提**：独立重复试验、1:1 赔率、对手资本无限。

### 1.2 固定比例复利增长率与破产重定义

- **命题 1.2（固定比例复利增长函数与凯利最优点）** `[数学定理/交易所硬规则]` `[Doc04-Kelly, p.4–6]`
  - 假设资本无限可分，每期下注当前本金的固定比例 $f \in [0, 1)$。经过 $n$ 次独立 1:1 试验（胜 $S$ 次、负 $F$ 次，$S+F=n$），终端财富为 $X_n = X_0 (1+f)^S (1-f)^F$。由于 $0 < f < 1$ 时严格有 $X_n > 0$，数学上将**破产（Ruin）**重新定义为：对任意小 $\varepsilon > 0$，满足 $\lim_{n\to\infty} P(X_n \le \varepsilon) = 1$。
  - 定义期望指数增长率（单期对数收益期望，以自然对数 $\ln$ 计）：
    $$g(f) \equiv E\left[\frac{1}{n}\ln\frac{X_n}{X_0}\right] = p\ln(1+f) + q\ln(1-f)$$
  - 求导得：
    $$g'(f) = \frac{p - q - f}{(1+f)(1-f)} = 0 \implies f^* = p - q, \qquad g''(f) = -\frac{p}{(1+f)^2} - \frac{q}{(1-f)^2} < 0$$
  - **几何形态**：$g(f)$ 在 $[0, 1)$ 上严格凹，$g(0) = 0$，$g'(0) = p - q > 0$，在 $f^* = p - q$ 处取得唯一正最大值 $g(f^*) = p\ln p + q\ln q + \ln 2 > 0$；当 $f \to 1^-$ 时 $\lim_{f\to 1^-} g(f) = -\infty$（原文 p.5 误印为 $f \to q^-$）。因此存在唯一临界零增长比例 $f_c \in (f^*, 1)$（小优势下 $f_c \approx 2f^*$）使得 $g(f_c) = 0$。

- **定理 1.3（Thorp Theorem 1：凯利准则六大渐近性质）** `[数学定理/交易所硬规则]` `[Doc04-Kelly, p.5–6]`
  1. **正增长区必趋无穷**：若 $0 < f < f_c$（$g(f) > 0$），则 $\lim_{n\to\infty} X_n = \infty$ a.s.。
  2. **过度下注区必破产**：若 $f > f_c$（$g(f) < 0$），则 $\lim_{n\to\infty} X_n = 0$ a.s.——即便你的策略拥有正数学期望，只要仓位/杠杆超过临界点 $f_c$，长期必然归零！
  3. **临界点剧烈震荡（破除误区）**：若 $f = f_c$（$g(f_c)=0$），则 $\limsup_{n\to\infty} X_n = \infty$ a.s. 且 $\liminf_{n\to\infty} X_n = 0$ a.s.，财富在 $0$ 与 $+\infty$ 间无限震荡，直接证伪“$f=f_c$ 时资金收敛于初始本金 $X_0$”的错误观念。
  4. **渐近占优（Asymptotic Dominance）**：对任意与凯利策略 $\Phi^*$ 「本质不同」（即 $E[\ln X_n^* - \ln X_n]$ 增速快于标准差）的策略 $\Phi$，有 $\lim_{n\to\infty} X_n(\Phi^*)/X_n(\Phi) = \infty$ a.s.。
  5. **渐近最短达标时间**：达到任意大财富目标 $C$ 所需的期望时间 $t^*(C)$ 在渐近意义上满足 $\lim_{C\to\infty} t^*(C)/m(C) = 1$（最小化期望达标时间）。
  6. **时变独立胜率的近视最优性**：若各期独立且胜率 $p_i \in (1/2, 1)$ 随期变化，全局最大化 $E[\ln X_n]$ 的解依然是每期独立取 $f_i^* = p_i - q_i$。

### 1.3 不对称赔率与杠杆超额亏损推广

- **命题 1.4（不对称赔率凯利公式）** `[数学定理/交易所硬规则]` `[Doc04-Kelly, p.7]`
  - **单边不对称（赢 $b$ 输 $1$，正期望 $bp - q > 0$）**：
    $$g(f) = p\ln(1 + bf) + q\ln(1 - f) \implies f^* = \frac{bp - q}{b} = p - \frac{q}{b}$$
  - **双边不对称（以概率 $p$ 赢 $b$，以概率 $q$ 输 $a$，期望 $m \equiv bp - aq > 0$）**：
    $$g(f) = p\ln(1 + bf) + q\ln(1 - af) \implies f^* = \frac{m}{ab} = \frac{p}{a} - \frac{q}{b}$$
  - **有效参数域与现实含义**：$a, b > 0, p \in (0,1), q=1-p, bp - aq > 0$，且必须满足防单步穿仓约束 $1 - af > 0$（即 $f < 1/a$）。在融资买入、期货杠杆、做空股票（如 E.L. Bruce 轧空事件）与卖空期权中，单次亏损可超过本金（$a > 1$），必须使用双边公式。

- **基准算例 1.1（Example 2.1：微弱正优势偏置硬币）** `[数学定理/交易所硬规则]` `[Doc04-Kelly, p.6–7]`
  - 参数：$p = 0.53, q = 0.47$，1:1 赔率 $\implies$ 最优比例 $f^* = 0.06$（6%）；临界破产比例 $f_c = 0.11973^-$（略小于 $2f^*=0.12$）；最大单步增长率 $g(f^*) = 0.001801$；期望翻倍步数 $n = \frac{\ln 2}{0.001801} \approx \mathbf{385}$ 次。

### 1.4 路径方差、有限步达标概率与硬期限反例

- **命题 1.5（离散对数随机游走的连续布朗近似与首达概率）** `[数学定理/交易所硬规则]` `[Doc04-Kelly, p.8–12, 37–43]`
  - 对 1:1 固定比例 $f$ 博弈，单步对数收益的精确均值与方差为：
    $$m = g(f) = p\ln(1+f) + q\ln(1-f), \qquad s^2 = pq\left(\ln\frac{1+f}{1-f}\right)^2$$
  - 记目标倍数 $C > 1$、试验次数 $n$（要求 $n$ 充分大以使中心极限定理有效），令 $T = s^2 n$、$a = -m/s^2 < 0$、$b = \ln C > 0$、$\alpha = a\sqrt{T} = -\frac{m\sqrt{n}}{s}$、$\beta = \frac{b}{\sqrt{T}} = \frac{\ln C}{s\sqrt{n}}$。由 Howard Tucker 线性边界越界定理（Eq. 3.1，Appendix B 证明）：
    - **$n$ 步之内曾经达标 $C$ 的首达概率**：$P\left(\max_{1\le k\le n} V_k \ge C\right) \approx N(-\alpha - \beta) + e^{-2ab} N(\alpha - \beta)$
    - **恰好在第 $n$ 步期末达标 $C$ 的终端概率（Eq. 3.3）**：$P(V_n \ge C) \approx N(-\alpha - \beta)$
    - **首达时间密度（逆高斯 / Wald 分布）与期望达标步数（Appendix C）**：
      $$f(T) = \frac{b e^{-ab}}{\sqrt{2\pi}} T^{-3/2} \exp\!\left(-\frac{a^2 T + b^2/T}{2}\right), \qquad E_\infty = \frac{b}{|a|} \implies n(C, f) = \frac{\ln C}{g(f)}$$
    - **公平博弈极限**：当 $m \to 0^+$（$a \to 0^-$）时，$E_\infty \to +\infty$，与 Feller 赌徒破产公式一致。
  - **实证/数值对照（$p = 0.51, q = 0.49, f^* = 0.02, n = 10^4, C = 2$）** `[Doc04-Kelly, p.10–13]`：
    - Example 3.1 ($f=0.0117 \approx 0.585 f^*$) vs Example 3.2 ($f=0.02 = f^*$)：单步方差暴增至 **2.92 倍**（$0.0001368 \to 0.0003999$），但 $10^4$ 步内首达翻倍概率仅从 **91.42%** 微升至 **92.14%**；期末达标概率反而是低配比例 **79.47%** 胜过全凯利 **74.33%**。
    - **Example 3.4（过配绝对劣势铁证）**：$N=10{,}000$ 次试验后仍亏损的概率 $\Pr(G \le 0)$：半凯利 $f=0.01$ 为 **6.7%**（$g=0.000150, s=0.0001$）；全凯利 $f=0.02$ 为 **15.9%**（$g=0.000200, s=0.0002$）；**1.5 倍凯利 $f=0.03$ 增长率与半凯利几乎相等（$0.000150$），波动率却是其 3 倍，亏损概率飙升至 30.9%（4.6 倍）**！任何超凯利策略在增长率-波动率空间均被对称的低配策略严格占优。

- **边界与反例（凯利准则失效的三大情形）** `[数学定理/交易所硬规则]` `[Doc04-Kelly, p.11–15]`
  1. **硬性期限达标反例（Browne 1996）**：若必须在 $n=10$ 步内把本金 1 变成 $C=1024$，唯有每步全押 $f=1$ 有非零概率（$p^{10}$），全凯利在内的任何 $f < 1$ 成功率严格为 **0**。
  2. **极小样本反例**：$n=1$ 时任意 $f > f^*$ 以概率 $p > 1/2$ 跑赢凯利；$n=2$ 时除 $p = 1/\sqrt{2} \approx 0.7071$ 外，凯利总有超过一半的时间输给某个更高或更低的比例。
  3. **对比实验方差放大陷阱（Case 1 同序列 vs Case 2 独立序列）**：比较两比例 $f_1, f_2$ 时，独立序列差值方差 $V_2$ 与同序列差值方差 $V_1$ 之比为 $R = \frac{a^2+b^2}{(a-b)^2} \approx \frac{f_1^2+f_2^2}{(f_1-f_2)^2}$（如 $0.01$ vs $0.02$ 需 **5 倍**步数，$0.03$ vs $0.02$ 需 **13 倍**步数）。策略仓位回测必须在**同一价格路径**下做对照。

---

## 模块 2：回撤的数学非对称性、波动率拖累与水下恢复时长

> **对应课程**：第 2 课 · 回撤的非对称性、波动率拖累与水下恢复时长  
> **核心来源**：`[Doc04-Kelly, p.10–11, 22–31, 43]`、`[Doc08-Trend, p.11–12]`、`[Doc06-VolTgt, p.2–3, 8–12, 16]`

### 2.1 回撤的数学非对称性与波动率拖累（Volatility Drag）

- **命题 2.1（回撤恢复的非线性膨胀与对数步长不对称）** `[数学定理/交易所硬规则]` `[Doc04-Kelly, p.43]`
  - 账户从峰值回撤比例 $d \in (0, 1)$ 后，回到前高所需的后续涨幅为：
    $$R_{\text{recover}}(d) = \frac{d}{1 - d} = \frac{1}{1 - d} - 1$$
  - 例：回撤 10% 需涨 11.1%；回撤 20% 需涨 25%；回撤 50% 需涨 **100%**；回撤 80% 需涨 **400%**；回撤 90% 需涨 **900%**。其数学根源在离散对数收益空间中表现为 $|\ln(1-f)| > \ln(1+f)$：等幅度下跌造成的对数损失严格大于等幅度上涨带来的对数收益。

- **定理 2.2（连续时间扩散下的波动率拖累公式）** `[数学定理/交易所硬规则]` `[Doc04-Kelly, p.22–24]`
  - 设风险资产单位时间算术期望收益率为 $m$、瞬时方差率为 $s^2$，剩余资金赚取无风险利率 $r$，杠杆/仓位比例为 $f \in \mathbb{R}$。将时间细分 $n$ 步取连续极限（假设无跳空、连续调仓、零摩擦，且对任意有界同均值方差分布普适成立），组合期望瞬时对数增长率为（Eq. 7.1–7.2）：
    $$g_\infty(f) = r + f(m - r) - \frac{1}{2} s^2 f^2$$
  - **核心物理直觉——二次方波动率税（Volatility Drag）**：
    - 在无杠杆满仓（$f=1$）下，几何复合增长率严格低于算术平均收益率，差额即为**波动率拖累** $-\frac{1}{2}s^2$（如年化算术均值 10%、波动率 40% 时，几何增长率被拖累 $-8\%$ 仅剩 $+2\%$）；该公式直接对应均值-方差等效效用 $U(s, m) = m - \frac{1}{2}s^2$（Kritzman 1998）。
    - 一旦加杠杆 $f$ 倍，超额算术收益按 **$f$ 线性放大**，但波动率拖累按 **$f^2$ 平方级膨胀**！当 $r=0$ 且 $f = 2f^* = 2m/s^2$ 时，波动率拖累彻底吃光全部预期收益（$g_\infty = 0$）；超过 $2f^*$ 则长期必然归零。

### 2.2 永续回撤触达概率与双吸收壁公式

- **定理 2.3（Thorp / Schlesinger 永续回撤概率与翻倍先于腰斩公式）** `[数学定理/交易所硬规则]` `[Doc04-Kelly, p.10–11, 29–31]`
  - 在连续对数正态扩散假设下（$g_\infty > 0$，无跳空），对任意上目标 $y > 1$ 与下回撤阈值 $x \in (0, 1)$，记指数 $a \equiv \frac{2g_\infty}{\text{Var}(G_\infty)} = \frac{2g_\infty}{s^2 f^2}$，则：
    - **先涨到 $y V_0$ 而未曾跌破 $x V_0$ 的概率（Eq. 7.12）**：
      $$P\big(V(t, f)\text{ 先达 } yV_0 \text{ 而后达 } xV_0\big) = \frac{1 - x^a}{1 - (x/y)^a}$$
    - **令 $y \to \infty$ 得无限期内曾经跌破初始本金 $x$ 比例的永续回撤概率（Eq. 3.2 / 7.8）**：
      $$P\big(\exists t \ge 0,\; V(t, f)/V_0 \le x\big) = x^a = x^{2g_\infty / (s^2 f^2)}$$
  - **无风险利率 $r = 0$ 且采用分数凯利 $f = c f^*$（$0 < c < 2$）时的极简幂律（Eq. 7.11, 7.13）**：此时 $a = \frac{2}{c} - 1$，公式完全独立于资产收益 $m$ 与波动率 $s$！
    $$P\big(\exists t,\; V(t, cf^*)/V_0 \le x\big) = x^{\frac{2}{c} - 1}, \qquad P\big(\text{先达 } y \text{ 后达 } x\big) = \frac{1 - x^{2/c - 1}}{1 - (x/y)^{2/c - 1}}$$

| 凯利倍数 $c$（$r=0$） | 指数 $a = \frac{2}{c}-1$ | 增长率保留比例 $c(2-c)$ | 波动率比例 $c$ | 永续曾经腰斩概率（$x=0.5$） | 永续回撤 80% 概率（$x=0.2$） | 翻倍先于腰斩概率（$y=2, x=0.5$） | 来源锚点 |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| **$c = 1.0$（全凯利）** | $1$ | **100.0%** | 100% | **50.0%** ($1/2$) | **20.0%** | **66.7%** ($2/3$) | `[Doc04-Kelly, p.30–31]` |
| **$c = 0.5$（半凯利）** | $3$ | **75.0%** | 50% | **12.5%** ($1/8$) | **0.8%** | **88.9%** ($8/9$) | `[Doc04-Kelly, p.30–31]` |
| **$c = 0.25$（1/4 凯利）** | $7$ | **43.75%** | 25% | **0.78%** ($1/128$) | **0.0013%** | **99.2%** ($128/129$) | `[Doc04-Kelly, p.30–31]` |

- **无风险利率保护效应** `[数学定理/交易所硬规则]` `[Doc04-Kelly, p.29–30]`：当 $0 < r < m$ 时，全凯利对应回撤指数由 $1$ 抬升为 $a = 1 + \frac{2rs^2}{(m-r)^2} > 1$，永续触及深度回撤的概率随 $r$ 升高而严格下降。

### 2.3 水下恢复时长与高置信不亏本等待时间

- **命题 2.4（典型水下回撤持续期缩放律）** `[数学定理/交易所硬规则]` `[Doc08-Trend, p.11]`
  - 对年化夏普比率为 $S$ 的平稳带漂移扩散策略（引 Bouchaud & Potters 2003；Seager et al. 2014），漂移累积（$\propto \mu T$）压倒随机游走扩散（$\propto \sigma\sqrt{T}$）的特征时间尺度满足 $S\sqrt{T} \sim 1$，故典型回撤持续期为：
    $$\tau_{\text{DD}} \approx \frac{1}{S^2} \quad \text{（单位：年）}$$
  - **实战直觉与历史对照** `[实证统计规律]` `[Doc08-Trend, p.11–12; Doc06-VolTgt, p.10]`：
    - 一个真实夏普高达 $S = 0.7$ 的优质 CTA 策略，其典型水下期长达 **$1/0.49 \approx 2$ 年**，出现 **4 年不创新高完全属于正常统计波动**（如 2011–2013 年走势走平与 1940 年代更长低迷期）；
    - 对 $S = 0.5$ 的资产，典型回撤长达 **4 年**；历史极例是 1926–1980 年代美国国债超额收益曾经历长达 **40 年的超级水下回撤**。

- **命题 2.5（以 $k\sigma$ 置信度确保不亏本的等待时间，Eq. 7.3 & 7.6）** `[数学定理/交易所硬规则]` `[Doc04-Kelly, p.23–25]`
  - 由 $\ln(V(t,f)/V_0) \sim N(g_\infty t, s^2 f^2 t)$，要求均值领先零线 $k$ 倍标准差（$k=1 \leftrightarrow 84\%$，$k=2 \leftrightarrow 97.7\%$），所需时间与对应对数期望累计增长为：
    $$t_k = \frac{k^2 s^2 f^2}{g_\infty(f)^2}, \qquad t_k g_\infty(f) = \frac{k^2 s^2 f^2}{g_\infty(f)}$$
  - 在 $r=0, f = cf^*$ 下，$t_k g_\infty(cf^*) = \frac{k^2 c}{1 - c/2}$ 完全不依赖资产 $(m,s)$！
    - **全凯利（$c=1$）** 达到 $k=2$（98% 把握不亏本）需要 $t g_\infty = 8$（中位数财富需涨至 $e^8 \approx \mathbf{2{,}981}$ 倍），在 10% 年瞬时增长率下需苦等 **80 年**；
    - **半凯利（$c=0.5$）** 仅需 $t g_\infty = 8/3$（全凯利的 $1/3$）：在保持底层资产 $(m,s)$ 不变（半凯利 $g=7.5\%$）时等待时间降至 **35.56 年**（全凯利的 $4/9$）；在固定 10% 年增长率口径下为 26.7 年。

- **命题 2.6（凹效用下的尾部削减与组合回撤压缩）** `[实证统计规律]` `[Doc06-VolTgt, p.2–3, 8–9, 14, 16]`
  - 在标准凹效用函数下，投资者厌恶左尾暴跌远胜偏好右尾暴涨。跨 60+ 资产的波动率目标化虽同步削减左右尾，却普遍把滚动 1 年实现波动率的波动（Vol of Vol）压缩超半（美股 20d HL 从 **4.6% 降至 1.8%**，10Y 美债期货从 **2.5% 降至 1.2%**），并在 60–40 风险平衡与风险平价组合中实现**左尾改善幅度大于右尾缩减幅度**，显著压低最大回撤。

---

## 模块 3：永续合约机制、杠杆与强平硬规则

> **对应课程**：第 3 课 · 永续合约机制、杠杆、阶梯保证金与强平硬规则  
> **核心来源**：`[Doc10-HL, L1–L324, L547–L612]`、`[Doc11-Bybit, L200–L865]`、`[Doc07-PerpFund, p.2–3, 8–13]`、`[Doc09-LiqGEV, p.4–9]`  
> **来源说明**：完整官方永续规则规范源自 Hyperliquid (`[Doc10-HL]`) 与 Bybit (`[Doc11-Bybit]`)；Binance 规则特征与实证源自 `[Doc07-PerpFund]`；BitMEX 反向合约结构源自 `[Doc09-LiqGEV]`。

### 3.1 永续合约的本质特征与结构差异

- **规则 3.1（无到期日设计与“不可由滚动交割期货复制”定理）** `[数学定理/交易所硬规则]` `[Doc07-PerpFund, p.2–3, 8–12]`
  - 永续期货（2016 年由 BitMEX 首推）取消交割日，带来三大优势：流动性集中于单一合约、免去展期成本、支持 24/7 连续交易（2022 年全市场永续成交量约为现货的 **2×–3.5×**，日均超 1,000 亿美元）。
  - **结构澄清**：永续期货**无法通过每 8 小时展期一次的 8 小时交割期货来复制**——后者每 8 小时强制收敛于现货，而永续期货无任何强制收敛日期；其与 Shiller (1993) 为无报价非流动资产（房地产）设计永续期货做价格发现的初衷不同，加密永续的核心功能是提供高杠杆风险转移、套保与税务递延（不卖现货锁定盈亏）。

### 3.2 保证金模式、下单成本不对称与全仓杠杆无关性

- **规则 3.2（全仓 / 逐仓 / 严格逐仓 / 组合保证金机制对比）** `[数学定理/交易所硬规则]` `[Doc10-HL, L14–L49, L202–L204; Doc11-Bybit, L568–L585, L655–L699, L780–L785, L817–L840]`

| 规则维度 | Hyperliquid (`[Doc10-HL]`) | Bybit UTA (`[Doc11-Bybit]`) | 关键风控含义 |
| :--- | :--- | :--- | :--- |
| **初始保证金（IM）** | $\text{IM} = \frac{Q \cdot P_{\text{mark}}}{L}$（仅开仓瞬间校验，开仓后可调高杠杆） | $\text{IM} = \frac{Q \cdot P_{\text{entry}}}{L} + \text{Fee to Close}$；下单另冻开仓费 | Bybit 预冻非 VIP 平仓 Taker 费（0.055%），实际可开名义值小于直觉 `Balance × L` |
| **多空下单冻结成本** | 多空初始保证金按名义价值对称 | 预估平仓费 $= Q \cdot P_{\text{bankrupt}} \cdot f_{\text{taker, non-VIP}}$；因空头破产价 $(1+1/L)P$ 高于多头 $(1-1/L)P$，**空单冻结成本更高** | 高杠杆满仓做空时更容易报“可用余额不足” |
| **全仓（Cross）强平杠杆相关性** | **强平价与设定杠杆完全无关**（只看 `account_value` 与仓位 MMR） | 全仓以 **Account MMR = 100%** 触发强平，调杠杆仅改已用 IM，不增加总权益 | **核心破误**：全仓下把 20x 调成 5x **不能**拉远爆仓价！只有逐仓调杠杆才改分配保证金 |
| **未实现浮盈使用与提现** | 全仓浮盈可开新仓；**允许提现**，但提现后剩余保证金须 $\ge \max(\text{IM},\; 0.1 \times \text{Total Notional})$（硬顶 10x 杠杆锁） | 逐仓浮盈既不可开新仓也不可提现；全仓/PM 浮盈可开新仓，但**所有模式下未平仓浮盈一律禁止提现** | 跨平台资金管理严禁混淆浮盈流动性边界 |
| **严格逐仓 / 组合保证金** | Strict Isolated 禁止开仓后主动移除保证金；HIP-3 支持 Unified/Portfolio 跨 DEX 共享或 `no cross` | Portfolio Margin（PM）基于 **Mark Price + 隐含波动率**压力测试模型计量组合风险，MMR=100% 强平，不设单合约 Risk Limit | 组合保证金显著释放跨现货/期货对冲套利资本效率（见 `[Doc07-PerpFund]` Table 11） |
| **双向对冲（Hedge）锁仓陷阱** | 单向净仓架构（单账户单币种净持仓） | **逐仓锁仓仍会单边爆仓且可被单独 ADL**（开启 AMR 自动补保会不断抽干可用余额）；仅**全仓**完全对冲享 ADL 豁免，且风险触发时先按 Mark Price 对冲平锁仓部分 | 逐仓双向锁仓 $\neq$ 免疫爆仓！ |

### 3.3 连续分段线性阶梯维持保证金与动态风险限额

- **规则 3.3（Hyperliquid 连续分段线性维持保证金构造）** `[数学定理/交易所硬规则]` `[Doc10-HL, L56–L120]`
  - 为防止大仓位跨越档位边界时维持保证金发生断崖跳升引发非理性强平，Hyperliquid（及主流 CEX）采用带**速算扣除数（Maintenance Deduction, MD）**的连续分段线性函数：
    $$\text{MM}(V) = V \cdot \text{MMR}(n) - \text{MD}(n), \qquad \text{MMR}(n) = \frac{1}{2 \cdot L_{\max}(n)}$$
    $$\text{MD}(0) = 0, \qquad \text{MD}(n) = \text{MD}(n-1) + B_n \cdot \big(\text{MMR}(n) - \text{MMR}(n-1)\big) \quad (n > 0)$$
  - **连续性证明**：在边界 $V = B_n$ 处，$\lim_{V \to B_n^+} \text{MM}(V) = B_n \text{MMR}(n) - [\text{MD}(n-1) + B_n(\text{MMR}(n) - \text{MMR}(n-1))] = B_n \text{MMR}(n-1) - \text{MD}(n-1) = \lim_{V \to B_n^-} \text{MM}(V)$。
  - **主网核心档位硬参数（`[Doc10-HL, L76–L120]`）**：
    - **BTC**：`0–150M` ($L_{\max}=40\times, \text{MMR}=1.25\%, \text{MD}=0$)；`>150M` ($L_{\max}=20\times, \text{MMR}=2.50\%, \text{MD}=1{,}875{,}000\text{ USDC}$)。
    - **ETH**：`0–100M` ($25\times, 2.00\%, 0$)；`>100M` ($15\times, 3.333\%, 1{,}333{,}333.33$)。
    - **SOL**：`0–70M` ($20\times, 2.50\%, 0$)；`>70M` ($10\times, 5.00\%, 1{,}750{,}000$)；**XRP**：`0–40M` ($20\times$) / `>40M` ($10\times, \text{MD}=1{,}000{,}000$)。
    - **21 个中大盘山寨币**（如 AAVE, ADA, DOGE, HYPE, SUI）：`0–20M` ($10\times, 5\%$) / `>20M` ($5\times, 10\%, \text{MD}=1{,}000{,}000$)；**11 个中小盘币**（如 ARB, BNB, DOT, TON）：`0–3M` ($10\times$) / `>3M` ($5\times, \text{MD}=150{,}000$)。

- **规则 3.4（Bybit 动态风险限额 Risk Limit 与被动升档风险）** `[数学定理/交易所硬规则]` `[Doc11-Bybit, L200–L281]`
  - 有效仓位价值按多空取大核算（排除 `Reduce Only` 与 `Close on Trigger` 减仓单）：
    $$V_{\text{eff}}^{\text{one-way}} = \max\!\big(V_{\text{pos}}^L + V_{\text{ord}}^L,\; V_{\text{pos}}^S + V_{\text{ord}}^S\big), \qquad V_{\text{eff}}^{\text{hedge}} = \max\!\big(V_{\text{pos}}^L + V_{\text{open}}^L,\; V_{\text{pos}}^S + V_{\text{open}}^S\big)$$
  - 系统自动随 $V_{\text{eff}}$ 升降档（升档前试算防立即强平；超过当前杠杆允许上限则拒单，如 Bob 设 90x 限额 2.6M，欲持 3M 须降杠杆至 80x 扩至 3.2M）。**隐藏死穴**：因 $V_{\text{pos}} = Q \cdot P_{\text{mark}}$，标的暴涨会使**空头仓位名义价值被动膨胀并触发自动升档提高 MMR**，造成“浮亏放大 + 强平门槛抬高”双重绞杀！
  - 平台全局调参缓冲门禁：若调参后试算 $\text{Account MMR} < 75\%$ 则立即生效；若 $\ge 75\%$ 则触发 **10 天只减仓缓冲期**（期间 Bot/TWAP 静默拒开新仓，到期强制生效新 MMR）。

### 3.4 精确强平价公式与“反向 vs 线性”合约非对称性

- **公式 3.5（Hyperliquid 全仓/逐仓统一精确强平价）** `[数学定理/交易所硬规则]` `[Doc10-HL, L210–L221]`
  $$P_{\text{liq}} = P - \text{side} \cdot \frac{\text{margin\_available}}{Q \cdot (1 - l \cdot \text{side})}$$
  - **符号与推导**：$\text{side} = +1$（多）/ $-1$（空）；$l = \text{MMR}$ 取强平价所在档位维持保证金率；$\text{margin\_available} = \text{Equity} - \text{MM}(P)$（全仓用全仓权益，逐仓用逐仓保证金权益）。强平条件为 $\text{margin\_available} + (\text{side} - l)Q(P_{\text{liq}} - P) = 0$。
  - **多空分母不对称直觉**：做多（$1 - l < 1$）随价格下跌名义价值与所需 MM 同步缩小；做空（$1 + l > 1$）随价格上涨名义价值与所需 MM 同步膨胀，空头安全缓冲被额外压缩！
  - **动态漂移警告**：开仓前滑点、资金费率持续扣款、全仓其他仓位盈亏及 Mark Price 偏离均会实时移动实际强平价。

- **公式 3.6（Bybit UTA 逐仓线性与反向合约精确强平价）** `[数学定理/交易所硬规则]` `[Doc11-Bybit, L335–L443]`
  - **USDT / USDC 线性永续（含预估平仓费修正系数 $1 \mp f_{\text{taker}}$）**：
    $$P_{\text{liq}}^{\text{Long}} = \frac{P_{\text{entry}} Q - \frac{P_{\text{entry}} Q}{L} - \frac{M_{\text{extra}}}{1 - f_{\text{taker}}} - \text{MD}}{Q(1 - \text{MMR})}, \qquad P_{\text{liq}}^{\text{Short}} = \frac{P_{\text{entry}} Q + \frac{P_{\text{entry}} Q}{L} + \frac{M_{\text{extra}}}{1 + f_{\text{taker}}} + \text{MD}}{Q(1 + \text{MMR})}$$
    - *官方基准验算*：1 BTC 多单，$P_{\text{entry}}=40{,}000$，$L=50$，$M_{\text{extra}}=3{,}000$，$\text{MMR}=0.5\%$，$f_{\text{taker}}=0.055\%$，$\text{MD}=0 \implies P_{\text{liq}} = \mathbf{36{,}380.25\text{ USDT}}$。
  - **Inverse 币本位反向永续（$Q$ 为 USD 张数，币本位收益 $\Delta \hat{F}_t = 1 - F_{t-1}/F_t$）**：
    $$P_{\text{liq}}^{\text{Long}} = \frac{Q(1 + \text{MMR})}{\frac{Q}{P_{\text{entry}}} + \frac{Q}{P_{\text{entry}} L} + \frac{M_{\text{extra}}}{1 + f_{\text{taker}}} + \text{MD}}, \qquad P_{\text{liq}}^{\text{Short}} = \frac{Q(1 - \text{MMR})}{\frac{Q}{P_{\text{entry}}} - \frac{Q}{P_{\text{entry}} L} - \frac{M_{\text{extra}}}{1 - f_{\text{taker}}} - \text{MD}}$$
    - *官方基准验算*：30,000 USD BTCUSD 空单，$P_{\text{entry}}=60{,}000$，$L=10$，$M_{\text{extra}}=0$，$\text{MMR}=0.5\% \implies P_{\text{liq}} = \mathbf{66{,}333.33\text{ USD}}$。
  - **反向合约惊人非对称定理（`[Doc09-LiqGEV, p.4, 9]` & `[Doc11-Bybit, L364–L366]`）**：
    - 令 $L=1, M_{\text{extra}}=0, \text{MD}=0$：**1x 反向做空**分母为 $0 \implies P_{\text{liq}}^{\text{Short}} = +\infty$（永不爆仓，等效合成美元稳定币）；而 **1x 反向做多**（$\text{MMR}=0.5\%$）得出 $P_{\text{liq}}^{\text{Long}} = \frac{1.005}{2} P_{\text{entry}} = \mathbf{0.5025\, P_{\text{entry}}}$——即使只开 1 倍杠杆做多，币价跌 49.75% 即彻底爆仓，因为亏损与 BTC 抵押品贬值发生双曲线共振！
  - **隐性 Quanto 风险（`[Doc10-HL, L569–L571]`）**：Hyperliquid 绝大多数线性永续采用 **USDT 预言机报价 + USDC 保证金 1:1 结算**（仅 `PURR-USD` 与 `HYPE-USD` 用 USDC 预言机），本质为 Quanto 合约，在稳定币脱锚危机中会暴露隐性 USDC/USDT 汇率与协方差风险。

### 3.5 标记价格（Mark Price）防插针架构、强平瀑布与 ADL

- **规则 3.7（三元中位数抗插针 Mark Price 及其退化边界）** `[数学定理/交易所硬规则]` `[Doc10-HL, L298–L324; Doc11-Bybit, L446–L498]`
  - **职责铁律**：强平与未实现盈亏严格锚定 **Mark Price**，实际成交与已实现盈亏锚定 **Last Traded Price（LTP）**（消除默认 K 线图上的“幽灵爆仓”误解）。
  - **Hyperliquid Mark Price**（每约 3 秒更新）：$\text{Mark} = \operatorname{median}(P_1, P_2, P_3)$，其中 $P_1 = P_{\text{oracle}} + \text{EMA}_{150\text{s}}(\text{Mid}_{\text{HL}} - P_{\text{oracle}})$（变步长递推衰减因子 $e^{-t/150\text{s}}$）、$P_2 = \operatorname{median}(\text{Bid}_1, \text{Ask}_1, \text{Last})$、$P_3 = \text{WeightedMedian}(\text{Binance:3, OKX:2, Bybit:2, Gate:1, MEXC:1})$；二缺一时自动以 $\text{EMA}_{30\text{s}}(P_2)$ 补齐。**注意**：Hyperliquid 资金费用按 **Spot Oracle Price** 计算，非 Mark Price；且 3 秒共识更新窗口内剧烈行情会导致基于 Mark Price 的 TP/SL 存在延迟滑点。
  - **Bybit Mark Price**：$\text{Mark} = \operatorname{Median}(\text{Price 1},\; \text{Price 2},\; \text{LTP})$，其中 $\text{Price 1} = \text{Index} \times [1 + \text{LastFR} \cdot \frac{\text{TimeUntilFunding}}{8}]$、$\text{Price 2} = \text{Index} + \text{MA}_{2.5\text{min, 1s}}(\text{Mid} - \text{Index})$。**致命降级边界**：一旦任一现货指数异常或缺失导致 2.5 分钟均值无法计算，Bybit Mark Price 将**直接退化为本所 LTP**，恰在全网闪崩最需要防插针时保护失效！

- **规则 3.8（双层/阶梯强平瀑布与自动减仓 ADL）** `[数学定理/交易所硬规则]` `[Doc10-HL, L162–L195, L547–L556; Doc11-Bybit, L200–L232, L305–L330]`
  - **Hyperliquid 三级瀑布**：① 权益 $< \text{MM}$ 时向订单簿发市价强平（**零清算费**，剩余归用户；仓位 $>100\text{k USDC}$ 首次仅平 **20%**，但随后 **30 秒冷却期**内二次触发即刻转为 **100% 全额砸盘**）；② 流动性不足致权益 $< \frac{2}{3}\text{MM}$ 时由 HLP **Liquidator Vault 兜底接管**，**没收全部剩余维持保证金**（全仓权益归零）；③ 若仍出现负权益穿仓，启动 **ADL**。
  - **Bybit 阶梯强平**：高于最低档时先撤增仓单 $\to$ 发 **IOC 部分平仓单**强行降档压低 MMR $\to$ 若仍不达标按破产价接管 $\to$ 消耗保险基金 $\to$ 保险基金不足触发 **ADL**。
  - **ADL 排序原则与“顶级赢家反被强平”风险**：Hyperliquid 公布排序指标 $\text{ADL\_Index} = \left(\frac{\text{mark\_price}}{\text{entry\_price}}\right) \times \left(\frac{\text{notional}}{\text{account\_value}}\right)$（本质为“盈利因子 $\times$ 有效杠杆”，空头须取盈利增序而非字面比值），按**上一标记价**强行对敲盈利且高杠杆的对手方（HLP 兜底仓位亦无豁免；平台严格维持“无持仓用户永不分摊坏账”不变量）。**量化致命警告**：跨所 Delta 中性对冲若盈利腿杠杆过高被 ADL 砍掉，另一边亏损腿瞬间裸奔！

---

## 模块 4：交易隐形摩擦——手续费、有效价差、价格冲击与资金费率

> **对应课程**：第 4 课 · 交易隐形摩擦、Binance Clamp 资金费率与套利边界  
> **核心来源**：`[Doc07-PerpFund, p.11–45, 51–53, 59–66, 78–80, 93–109]`、`[Doc10-HL, L225–L295, L327–L498, L586]`、`[Doc11-Bybit, L10–L198, L597–L620, L717–L727]`、`[Doc06-VolTgt, p.5, 8]`

### 4.1 显性手续费、限价吃单陷阱与单位风险成本反转

- **规则 4.1（主流平台真实费率结构与微观执行陷阱）** `[数学定理/交易所硬规则]` `[Doc07-PerpFund, p.26, 59–60; Doc10-HL, L327–L391; Doc11-Bybit, L597–L620, L717–L727]`
  - **Binance VIP 现货+永续 Maker 往返费率（来自 `[Doc07-PerpFund, Table 3]`，原价无临时折扣）**：$c = 2(c_S + c_F)$。
    - `High`（VIP 1，30d 现货 ≥ \$1M / 永续 ≥ \$15M）：$c_S = 0.0675\%, c_F = 0.0144\% \implies c = \mathbf{0.1638\%\ (16.38\text{ bps})}$；
    - `Medium`（VIP 5，≥ \$150M / \$1B）：$c_S = 0.0450\%, c_F = 0.0072\% \implies c = \mathbf{0.1044\%\ (10.44\text{ bps})}$；
    - `Low`（VIP 8，≥ \$2B / \$12.5B）：$c_S = 0.0225\%, c_F = 0.0018\% \implies c = \mathbf{0.0486\%\ (4.86\text{ bps})}$；
    - `No`（定制做市商）：$0\%$。
  - **Hyperliquid 费率树**：14 天滚动加权成交量（现货按 **2×** 计权，Vault 独立不合并），永续 Tier 0 基础 Taker `0.045%` / Maker `0.015%`，Tier 6 (`>7B`) 降至 `0.024%` / `0.000%`；叠加 HYPE 质押折扣（Wood 5% 至 Diamond 40%）；大 Maker 享实时负费率返佣至 `-0.003%`；HIP-3 Growth Mode 降费 $\ge 90\%$（仅限非加密/非黄金独立新市场）。
  - **Bybit 非 VIP 基准与穿盘陷阱**：Taker **`0.055%`** / Maker **`0.020%`**（交割合约到期结算费 `0.05%`）。**核心执行陷阱**：未勾 Post-Only 时，若买限价高于卖一（如挂 \$67,080 吃 \$67,042 卖一），虽获得价格改善，却按立即撮合吃单收取 **2.75 倍** 的 Taker 费！
- **规律 4.2（传统大类资产“按单位风险计费”的成本反转）** `[数学定理/交易所硬规则]` / `[实证统计规律]` `[Doc06-VolTgt, p.5 fn.12, p.8 fn.16]`
  - 年化换手成本公式：$\text{Annual Cost} = 2 \times c \times \overline{E} \times \text{Turnover}$，其中双边年化换手次数 $\text{Turnover} = \frac{\text{Annualized Mean}(|\Delta E_t|)}{2\overline{E}}$（美股 10d HL 算例：$c=1\text{ bp}, \overline{E}=71\%, \text{Turnover}=4.66 \implies \mathbf{0.066\%/\text{年}}$，毛/净夏普 `0.4831 / 0.4766`）。
  - 现代机构名义费率：股票 `1.0 bp`、债券 `0.5 bp`、CDX 信用 `0.5 bp`、黄金 `1.0 bp`、原油 `2.0 bps`、铜 `3.5 bps`。但因债券/信用自身波动率远低于股票，瞄准同一 10% 波动率需放大数倍名义仓位，故**按单位风险计，股票反而是成本最低的资产**。

### 4.2 有效买卖价差与非线性价格冲击

- **公式 4.3（带主动方向指示的改进 Roll 有效买卖价差估计量，Eq. 20–22）** `[数学定理/交易所硬规则]` `[Doc07-PerpFund, p.41–43]`
  - 给定逐笔聚合价格 $p_t$ 与主动吃单方向 $q_t \in \{+1, -1\}$（假设对数有效价 $m_t$ 为随机游走且新息与 $\Delta q_t$ 不相关，下界截断于 1 tick）：
    $$\log p_t = m_t + \frac{s}{2} q_t \implies \Delta \log p_t = \frac{s}{2}\Delta q_t + \varepsilon_t \implies \hat{s} = 2\,\frac{\widehat{\operatorname{Cov}}(\Delta \log p_t, \Delta q_t)}{\widehat{\operatorname{Var}}(\Delta q_t)}$$
  - **实证流动性全景与危机断崖** `[实证统计规律]` `[Doc07-PerpFund, p.13, 26–27, 42–43]`：
    - 常态 Binance 永续有效价差极窄：全样本中位数 **BTC 0.11 bps、ETH 0.18 bps、BNB 0.44 bps、DOGE 1.35 bps、ADA 2.12 bps**（Kaiko 订单簿 50 万美元冲击 $<0.3$ bps），2022 年后收窄 **48%–73%**；
    - 跨所差异悬殊：抽样 7 日 Roll 估计显示 **Bybit BTC 永续有效价差为 Binance 的 2×–10×**（Binance 占五大所约 49% 成交量，Bitfinex 仅 0.2%）；
    - **极端危机断崖**：2020-03-12 暴跌日，BTC 永续有效价差骤升逾 10 倍至 **5.95 bps**！

- **模型 4.4（有限套利容量与状态依赖非线性价格冲击，Appendix G Eq. 70–76）** `[数学定理/交易所硬规则]` + `[实证统计规律]` `[Doc07-PerpFund, p.52–53, 106–109]`
  - 终端用户净杠杆需求 $Q_t^d = \theta_t - \eta \rho_t$；受约束套利者在保证金限制 $m X \le W_t$ 与均值-方差风险厌恶下形成**折线型供给曲线** $X_t = \min\!\big(\Lambda_t(\rho_t - k),\; W_t/m\big)$，其中供给敏感度 $\Lambda_t = (A\sigma^2 h_t)^{-1}$、套利容量 $W_t/m$。市场出清偏离与需求冲击价格影响为：
    $$\rho_t = \begin{cases} \dfrac{\theta_t + \Lambda_t k}{\eta + \Lambda_t}, & \text{资本松弛} \\ \dfrac{\theta_t - W_t/m}{\eta}, & \text{资本紧绷} \end{cases}, \qquad \frac{\partial \rho_t}{\partial \theta_t} = \begin{cases} \dfrac{1}{\eta + \Lambda_t}, & \text{松弛区} \\ \dfrac{1}{\eta}, & \text{紧绷区（冲击跃升）} \end{cases}$$
  - **实证确证（Table 12，$N=22{,}129$ 个 8h 周期）**：按期初绝对溢价三分位分组，低偏离组（2.47 bp）与中偏离组（5.53 bp）主动订单流价格冲击仅为 **0.031 bp** 与 **0.022 bp** / 1pp OIB；但**高偏离组（12.05 bp，容量触顶）冲击陡升至 0.094 bp（3 倍跃升，High$-$Low $= 0.062^{***}$, SE $= 0.023$）**。

### 4.3 Binance 资金费率五步公式、Clamp 机制与跨所规则对比

- **规则 4.5（Binance U 本位永续资金费率完整五步工程算法——逐字核自 `[Doc07-PerpFund, p.20, 63–66]`）** `[数学定理/交易所硬规则]`
  1. **深度加权名义价值（IMN）与冲击价**：$\text{IMN} = \frac{200\text{ USD}}{\text{IMR}_{\max}}$，从永续盘口计算吃下 IMN 市价卖/买单的均价 **IBP** 与 **IAP**。
  2. **每 5 秒瞬时溢价指数（$P_t$）**：$P_t = \frac{\max(0,\; \text{IBP}_t - S_t) - \max(0,\; S_t - \text{IAP}_t)}{S_t}$（$S_t$ 为多所现货加权 `Price Index`；现货落在 $[\text{IBP}, \text{IAP}]$ 内时 $P_t=0$）。
  3. **8 小时线性递增时间加权平均（$\bar{P}$）**：$\bar{P} = \frac{\sum_{t=1}^{5760} t \cdot P_t}{\sum_{t=1}^{5760} t}$（距离结算越近权重越高；共 $12\times 60\times 8 = 5{,}760$ 个 5 秒点）。
  4. **中心钳位（Clamp）资金费率**：
     $$fr = \bar{P} + \operatorname{clamp}(\iota - \bar{P},\; -\gamma,\; +\gamma), \qquad \operatorname{clamp}(x, l, h) = \min(\max(x, l), h)$$
     - Binance 参数：$\gamma = 0.05\%/8\text{h}$；绝大多数合约基线利率 $\iota = 0.01\%/8\text{h}$（年化 $10.95\%$），**唯一样本例外：BNBUSDT 的 $\iota = 0$**！
     - **Clamp 三大功能（严禁与外层封顶混淆！）**：当 $\bar{P} \in [\iota-\gamma, \iota+\gamma] = [-0.04\%, +0.06\%]$ 时形成无调整死区，$fr \equiv \iota$（稳定常态现金流、局部导数为 0 抗微小操纵）；超出后立即 1:1 恢复线性收敛激励。
  5. **外层封顶与保底（Outer Cap/Floor）**：最大杠杆 $\le 25\times$ 合约固定 **$\pm 3\%/8\text{h}$**；$\ge 30\times$ 依维持保证金率动态设定，专防极端尾部资金费击穿高杠杆引发连锁强平。

- **实证震撼发现（Table B.1：`[Doc07-PerpFund, p.65]`）** `[实证统计规律]`：
  - 五大主流币有 **35.7%–45.2%** 的小时落入 Clamp 平台，**41.7%–50.4%** 的实际 8h 结算**精确等于常数 $\iota$**；
  - Clamp 将资金费率年化波动压低 50%–80% 以上（BTC $87.1\% \to 27.8\%$，DOGE $257.5\% \to 47.5\%$）；
  - **颠覆性发现**：BTC 真实资金费年化均值为 **$+15.3\%$**，但剥离 Clamp 后的纯线性反事实均值却是 **$-3.9\%$**——说明 BTC 长期“正资金费率”很大程度上是 Binance 设定的 $+0.01\%/8\text{h}$ 基线利率托起的！相反，**BNBUSDT 因 $\iota=0$** 真实资金费均值仅 $-0.1\%$，导致静态“多现货+空永续”Carry 策略在 BNB 上录得 **$-5.14\%$ 年化亏损、$-33.61\%$ 最大回撤与 $-0.66$ 负夏普** (`[Doc07-PerpFund, p.39 Table 7]`)。

- **规则 4.6（Hyperliquid 与 Bybit 资金费率关键差异对比）** `[数学定理/交易所硬规则]` `[Doc10-HL, L225–L295, L586; Doc11-Bybit, L10–L109]`
  - **Hyperliquid**：复用 8h 公式 $F_{8\text{h}} = P + \operatorname{clamp}(0.0001 - P, -0.0005, 0.0005)$，但**每 1 小时按 $1/8$ 结算**，单小时硬上限高达 **`0.5%/h`**（日化 12%！）；资金费用按 **Spot Oracle Price** 计价（`position_size * oracle_price * funding_rate`）；`impact_notional_usd` 为 BTC/ETH `20,000 USDC`、其余 `6,000 USDC`；HIP-3 改用冲击中价直接比对预言机价（无死区）。官方算例：`impact_bid=10,100, oracle=10,000 -> P=1%, F_8h=0.95%, F_1h=0.11875%`，10 BTC 多头当小时付 **\$118.75**（注意官方文档算例停在 0.95%，代码切忌忘记除以 8！）。
  - **Bybit**：常规 8h（`00/08/16 UTC`），但**一旦费率触及上下限即不另行公告自动切换为 1 小时结算**（出血速度瞬间放大 **8 倍**！）；所有合约均按 **Mark Price** 计名义值（反向为 $Q/P_{\text{mark}}$）；结算前后 **$\pm 5$ 秒**属不确定盲区（堵死踩点偷资金费）；可用余额不足时直接扣逐仓初始保证金，把强平价一步步拉近当前价。

### 4.4 永续无套利定价、成本千倍放大效应与套利真相

- **定理 4.7（随机到期无套利定价与含摩擦无套利区间，Propositions 1–3 & Corollary 2）** `[数学定理/交易所硬规则]` `[Doc07-PerpFund, p.14–22, 28–29, 85–99]`
  - **前提**：常数无风险利率 $r$、价格比一致有界 $0 < \underline{R} \le F_t/S_t \le \overline{R} < \infty$、$\Phi(\cdot)$ 弱递增且 $|r|+\gamma < \kappa$、**交易所持续具备偿付能力**（允许价格存在 càdlàg 任意跳跃；证明构造需以回复率 $a_t$ 连续指数缩仓 $H_t = e^{-\int_0^t a_s ds}$ 并加挂 $c$ 单位融资现货腿以封锁有界停时 $\tau = \tau_1 \wedge T$）。
  - **无摩擦均衡条件**：$\Phi\!\left(\frac{F_t - S_t}{F_t}\right) = r \implies F_t = \big(1 - \Phi^{-1}(r)\big)^{-1} S_t$。
  - **Binance 含 Clamp 精确定价（Corollary 2, Eq. 8–9）与带往返成本 $C$ 无套利区间（Eq. 11–12）**：
    $$F_t = \frac{\kappa}{\kappa + \operatorname{sgn}(\iota - r)\gamma - r} S_t \;\; (r \neq \iota), \qquad F_t \in \left[\frac{\kappa}{\kappa + \gamma - r} S_t,\; \frac{\kappa}{\kappa - \gamma - r} S_t\right] \;\; (r = \iota)$$
    加入往返成本 $C$ 后区间拓宽为 $[\lambda_L S_t - C,\; \lambda_U S_t + C]$。
  - **年化套利偏离度量 $\rho$ 与惊人的“$\kappa = 1{,}095$ 成本放大定律”（Eq. 17–19）**：
    $$\rho = \kappa\frac{F - S}{F} + \operatorname{sgn}(\iota - r)\gamma - r, \qquad \rho_{\text{threshold}} = \big(\kappa + \operatorname{sgn}(\iota - r)\gamma - r\big) c \approx \pm \kappa c$$
    - 因 8 小时结算折合年化 $\kappa = 3 \times 365 = \mathbf{1{,}095}$，看似微薄的手续费被放大逾千倍：大型基金 `Low` 档往返 **4.86 bps** 对应 **$\pm 53.2\%$ 年化**无套利带；散户 `High` 档 **16.38 bps** 对应 **$\pm 179.4\%$ 年化**无套利带！

- **关键实证规律与五大直觉纠偏** `[实证统计规律]` `[Doc07-PerpFund, p.12, 30–45, 48–51, 80, 102–105]`：
  1. **套利主要赚“基差价格收敛”而非资金费**：零成本动态随机到期套利中，**71.6%–90.8%** 收益来自基差快速收敛（中位持仓仅 2 小时，97%–98.3% 在 1 天内平仓），资金费率仅占次要部分（但高费率档 BTC 持仓拉长至均值 102.35h、p99 达 726h = 30 天，2024 年初持续单边溢价下资金费占比反超）。
  2. **忽视 Clamp 会让策略夏普腰斩**：在样本 **93%** 的小时内 $r < \iota$，忽略 Clamp（如 Ackerer et al. 无 clamp 线性解 $F=\frac{\kappa}{\kappa-r}S$）使收敛目标错偏 $+54.75\%$，导致 BTC 夏普从 **11.65 暴跌至 6.06**（五币种全线大跌，Figure 6 峰值齐聚 $\rho=0$）。
  3. **扣除全成本（High Maker 费 + 日度有效价差 Eq. 23）仍具高 Alpha**：BTC 年化夏普 **3.27**（ETH 4.45、BNB 6.63、DOGE 3.45、ADA 3.80，$t_\alpha \ge 3.14$）；偏离度正以每年 **22 个百分点**速度收窄（2022 年后均值骤降近 80%，波动降超 50%），且过去 120 天现货收益正向预测偏离（外推杠杆需求 $\beta_2 = 0.08\text{--}0.17^{***}$）。
  4. **释放资本效率立竿见影**：**2022-04-20 Binance 上线组合保证金**后，$\pm 20$ 至 $\pm 90$ 天跨币种平均偏离 $|\bar{\rho}_t|$ 显著下降 **3.25–7.80 pp**（压缩 1/7 至 1/3）。
  5. **排除随机利率，警惕交易所违约反例**：利率变动仅造成 1pp $\le 0.1$ bps 再平衡成本，且 $\operatorname{corr}(\rho, \rho+r) > 0.999$（抹平套利所需利率跳变在 51%–68% 小时内超 $6\sigma_t$）；但 **2022-11 FTX 破产**打破偿付能力前提，全网资金费深度转负之际唯独 FTX 资金费暴正，无套利机制彻底失灵！

---

## 模块 5：策略绩效体检——夏普比率统计分布、PSR、MinTRL 与肥尾陷阱

> **对应课程**：第 5 课 · 策略绩效体检：夏普比率幻觉、PSR 与 MinTRL  
> **核心来源**：`[Doc05-PSR, p.1–46]`、`[Doc03-Pseudo, p.7–9]`、`[Doc09-LiqGEV, p.7, 18]`

### 5.1 夏普比率的抽样误差与“高频加密采样幻觉”

- **定理 5.1（Lo 2002 IID 正态夏普比率渐近分布与频率不变性陷阱）** `[数学定理/交易所硬规则]` `[Doc05-PSR, p.4–5; Doc03-Pseudo, p.7–9]`
  - 在超额收益 $r_t \stackrel{\text{i.i.d.}}{\sim} N(\mu, \sigma^2)$ 假设下（总观测数 $n = yq$，$y$ 为日历年数，$q$ 为每年采样频次），由 Delta 方法推得单期夏普估计量 $\widehat{SR}$ 与年化夏普估计量 $\widehat{SR}_{\text{ann}} = \widehat{SR}\sqrt{q}$ 渐近分布分别为：
    $$\widehat{SR} - SR \xrightarrow{a} N\!\left(0,\; \frac{1 + \frac{1}{2}SR^2}{n}\right), \qquad \widehat{SR}_{\text{ann}} \xrightarrow{a} N\!\left(SR_{\text{ann}},\; \frac{1 + \frac{SR_{\text{ann}}^2}{2q}}{y}\right)$$
    （注：修正 `[Doc05-PSR, p.5 Eq. 5]` 年化方差漏印 $/n$ 笔误。）
  - **破除高频采样迷信**：在零技能原假设 $SR = 0$ 下，年化夏普估计方差精确等于 **$1/y$**——**将日频数据加密成小时或分钟频（增大 $q$）完全不能缩小年化夏普的估计误差**！即便在 $SR_{\text{ann}}=1$ 时，从月频（$q=12$）加密到日频（$q=252$）也仅把分子从 $1.042$ 降到 $1.002$。压低夏普噪声的核心永远是**拉长日历年数 $y$**。

### 5.2 “同夏普不同命”与高阶矩小样本估计陷阱

- **命题 5.2（两高斯混合分布的非唯一性与黑天鹅藏匿）** `[数学定理/交易所硬规则]` `[Doc05-PSR, p.6–7, 17–19, 29–35]`
  - 在 $20^4 = 160{,}000$ 组两高斯混合参数中，**96,551 组**截然不同的分布精确实现相同夏普比率 $SR^* = 1$（偏度横跨 $-11$ 至 $+28$，原始峰度高达 $>1{,}000$，遵循皮尔逊底界 $\gamma_4 \ge \gamma_3^2 + 1$）。
  - **教科书级反例**：温和双正峰分布 $(\mu_1,\mu_2,\sigma_1,\sigma_2,p)=(0.3237, 1.8816, 0.05, 0.05, 0.8706)$ 与**黑天鹅崩盘分布 $(-5, 1.05, 5, 0.05, 0.015)$** 拥有**完全相同的 $SR^* = 1$**，但后者暗藏 1.5% 概率跌入均值 $-5$、标准差 $5$ 的毁灭性尾部（典型卖期权/套息策略形态）。
  - **高阶矩估计困难（$n=1{,}000$ 蒙特卡洛回归）** `[实证统计规律]`：标准差估计存在显著向下偏差（截距 $+0.0048, p=0.0134$，低估风险）；偏度误差回归 $\text{adj-}R^2 = 0.0685$；**峰度误差回归 $\text{adj-}R^2 = 0.3937$（平方误差高达 $0.4904$）**，真实极端峰度在短样本下会被系统性严重低估。
  - **加密衍生品现实警钟** `[实证统计规律]` `[Doc09-LiqGEV, p.18 Table 1]`：BitMEX 比特币 5 分钟收益率峰度高达 **434.28**（标准）/ **358.63**（反向）；日度反向永续偏度达 **$-3.665$**、峰度 **65.36**、单日极小值 **$-82.67\%$**。

### 5.3 非正态修正标准误、概率夏普比率（PSR）与最短业绩长度（MinTRL）

- **定理 5.3（Mertens / Opdyke 非正态标准误、PSR 与 MinTRL）** `[数学定理/交易所硬规则]` `[Doc05-PSR, p.7–12]`
  - **前提**：收益序列**平稳且遍历（stationary and ergodic）**（Opdyke 2007 证得 Mertens 2002 IID 公式与 Christie 2005 GMM 公式等价；注：未显式建模强序列自相关，存在强自相关时仍会低估标准误，需选无显著自相关频次），四阶矩有限，满足大样本 CLT 下限 **$n > 30$**（Hogg & Tanis 1996）。
  - **单位与口径铁律**：以下公式中 $\widehat{SR}, SR^*$ 均须处于**原始非年化采样频率**；$\hat{\gamma}_4$ 严格为**原始峰度（Raw Kurtosis，正态分布 $= 3$，绝非超额峰度 $0$！）**。
  - **贝塞尔校正夏普估计标准误（Eq. 9）**：
    $$\hat{\sigma}_{\widehat{SR}} = \sqrt{\frac{1 - \hat{\gamma}_3 \widehat{SR} + \frac{\hat{\gamma}_4 - 1}{4}\widehat{SR}^2}{n - 1}}$$
    （正态下 $\hat{\gamma}_3=0, \hat{\gamma}_4=3 \implies \frac{\hat{\gamma}_4-1}{4}=\frac{1}{2}$，无缝退化为 Lo 公式。）
  - **概率夏普比率（Probabilistic Sharpe Ratio, Eq. 11）**：度量真实夏普超越基准 $SR^*$ 的统计概率（无时间尺度依赖）：
    $$\widehat{PSR}(SR^*) = Z\!\left[\frac{(\widehat{SR} - SR^*)\sqrt{n - 1}}{\sqrt{1 - \hat{\gamma}_3 \widehat{SR} + \frac{\hat{\gamma}_4 - 1}{4}\widehat{SR}^2}}\right]$$
    - *概念边界*：PSR 并不假设投资者在效用函数中直接厌恶偏度或峰度，而是矫正负偏（$\hat{\gamma}_3 < 0$）与厚尾（$\hat{\gamma}_4 > 3$）对正 $\widehat{SR}$ 造成的**置信带急剧拉宽**（短样本建议对 $\hat{\gamma}_3$ 取置信下界、对 $\hat{\gamma}_4$ 取置信上界做保守检验）。
  - **最短业绩记录长度（Minimum Track Record Length, Eq. 13）**：在 $\widehat{SR} > SR^*$ 与单侧置信度 $1 - \alpha$（95% 对应 $Z_\alpha = 1.6449$）下所需最少观测点数：
    $$\text{MinTRL} = n^* = 1 + \left[1 - \hat{\gamma}_3 \widehat{SR} + \frac{\hat{\gamma}_4 - 1}{4}\widehat{SR}^2\right]\left(\frac{Z_\alpha}{\widehat{SR} - SR^*}\right)^2$$

- **基准验算与 HFR 真实对冲基金实证** `[实证统计规律]` `[Doc05-PSR, p.9–12, 36–39]`：
  - **2 年负偏厚尾对冲基金案例**：$n=24$ 月，年化 SR `1.585`（月度 `0.458`），$\hat{\gamma}_3=-2.448, \hat{\gamma}_4=10.164$ $\implies$ 正态假设误判 $PSR(0) = \mathbf{0.982}$（通过 95%）；真实非正态修正后跌至 **$\mathbf{0.913}$（淘汰！）**；若相同统计特性持续至 3 年（$n=36$），$PSR(0)$ 补偿回升至 **0.953**。
  - **MinTRL 降频与非正态放大效应（检验年化 $\widehat{SR}=2$ vs $SR^*=1$，95% 置信度）**：日频正态 **2.73 年** $\to$ 周频正态 **2.83 年**（+3.7%）$\to$ 月频正态 **3.24 年**（+18.7%）$\to$ 月频 HFR 非正态（$\hat{\gamma}_3=-0.72, \hat{\gamma}_4=5.78$）飙升至 **4.99 年（59.895 个月，+82.8% vs 日频正态）**！
  - **HFR 31 风格指数实证（2000–2011，134 个月）**：仅 **9 个风格** 通过 $PSR(0.5)>0.95$。典型高 SR 反败案例：`Multi-Strategy` 年化 SR 高达 **`1.252`**，但标准误 `0.138` 致 $PSR(0.5)=0.943$（$\text{MinTRL}=12.12$ 年，落败）；`Sys Diversified` 年化 SR 虽仅 **`1.094`**，却凭借极低标准误 `0.085` 取得 $PSR(0.5)=\mathbf{0.978}$（$\text{MinTRL}=7.43$ 年，胜出）！

### 5.4 夏普比率有效前沿（SEF）与自然分散化奇迹

- **命题 5.4（SEF 与 Max PSR 组合优化）** `[数学定理/交易所硬规则]` + `[实证统计规律]` `[Doc05-PSR, p.13–15, 21–22, 40–44]`
  - 在 $(\hat{\sigma}_{\widehat{SR}(rw)},\; \widehat{SR}(rw))$ 平面（注意：横轴是**夏普估计不确定性**，非收益波动率！）构造上凸包络即得 SEF。在给定基准 $SR^*$ 下，Max PSR 组合为从 $(0, SR^*)$ 引向 SEF 的切点组合（纠偏 p.21 笔误：最优权重 $\omega^*$ 随 $SR^*$ 变化，仅对样本数 $n$ 不变）。
  - **43,758 个 HFR 多头组合实证对照**：
    - **Max SR 组合**：月 SR `0.818`（年化 `2.835`），SE **`0.155`**；高度集中于 4 风格（单风格重仓 50%）；严重左肥尾（偏度 **`-1.4455`**、峰度 **`7.0497`**、$JB\approx 0$），面临 **`17.40%`** 概率落入高波动负面状态；$\text{MinTRL}(0.5) = 1.67$ 年。
    - **Max PSR 组合**：**无需施加任何人为权重上限**，自动分散至 5 风格（最大权重 30%）；月 SR `0.708`（年化 `2.452`），SE 骤降至 **`0.103`**（信噪比 `6.89` 完胜 Max SR 的 `5.28`）；收益分布近乎完美正态（偏度 **`-0.2250`**、峰度 **`2.9570`**、$JB\approx 0.6$，仅 4.51% 温和左肩）；$\text{MinTRL}(0.5) = \mathbf{1.08}$ 年。


---

## 模块 6：过拟合、多重检验与选优偏差

> **对应课程**：第 6 课 · 过拟合、多重检验、DSR/MinBTL 与记忆反噬  
> **核心来源**：`[Doc01-DSR, p.1–22]`、`[Doc02-PBO, p.1–9]`、`[Doc03-Pseudo, p.1–34]`

### 6.1 选择偏差的统一本质与多重检验假阳性爆发

- **命题 6.1（选择偏差 = 多重检验 + 部分报告）** `[数学定理/交易所硬规则]` / `[实战经验法则]` `[Doc01-DSR, p.3–4, 6; Doc03-Pseudo, p.4–5, 13, 23]`
  - 金融研究最大隐瞒变量永远是**尝试过的试验总数 $N$**——“未控制搜索广度的回测，无论表面绩效多耀眼，本质上都毫无价值” `[Doc01-DSR, p.3]`。
  - **统一归因**：文件抽屉效应、发表偏差、幸存者偏差（公募清盘劣质基金）、回填偏差、$2^n x$ 邮件分半筛选骗局（Harris [8]：每名见证连续 $n$ 次全中的幸存者背后隐藏 $2^n-1$ 份失败样本，且即便提高 $n$ 拦住零技能骗子仍难拦住略超 50% 胜率的平庸管理人）、医药界临床只报喜催生的 AllTrials 运动，以及未做多重校正连**死大西洋鲑鱼大脑 fMRI 都能测出显著神经活动**（Bennett et al. 2010），全部同源于“多重检验 + 部分报告”。
  - **单次检验与正则化准则失效阈值**：在 95% 置信度（$\alpha = 5\%$）下，仅重复 **20 次**独立试验或 Holdout 检验即预期产生 1 个假阳性（包括虚假通过 AIC 检验且年化夏普 $> 2.0$ 的策略）；仅 **7 个独立二元开关参数**（$N = 2^7 = 128$）在 1 年纯随机数据上即可刷出期望年化夏普 **$> 2.6$** `[Doc03-Pseudo, p.4–5, 13]`。

### 6.2 极值理论期望最大夏普、MinBTL 与 DSR 核心定理

- **定理 6.2（多重独立试验期望最大夏普比率，Eq. 1 / Prop. 2.1）** `[数学定理/交易所硬规则]` `[Doc01-DSR, p.7, 12–13, 16–19; Doc03-Pseudo, p.9–10, 29–30]`
  - **前提**：同一策略类别下 $N \gg 1$ 次**独立**试验，样本夏普 $\widehat{SR}_n \stackrel{\text{i.i.d.}}{\sim} N\!\left(E[\{\widehat{SR}_n\}],\; V[\{\widehat{SR}_n\}]\right)$。由 Fisher–Tippett–Gnedenko 极值定理（正态分布属 Gumbel 最大值吸引域 $G(x)=e^{-e^{-x}}$，Resnick 1987 Prop. 2.1(iii) 给出标准化极值期望收敛于欧拉-马歇罗尼常数 $\gamma \approx 0.5772156649$）：
    $$E\!\left[\max_n\{\widehat{SR}_n\}\right] \approx E[\{\widehat{SR}_n\}] + \sqrt{V[\{\widehat{SR}_n\}]} \left((1 - \gamma)Z^{-1}\!\left[1 - \frac{1}{N}\right] + \gamma Z^{-1}\!\left[1 - \frac{1}{N}e^{-1}\right]\right)$$
    标准化上界（Embrechts et al.）：$E[\max_N] < \sqrt{2\ln N}$。
  - **边界特判与蒙特卡洛精度检验**：当 $N = 1$ 时 $Z^{-1}[0] = -\infty$ 奇异，工程代码必须特判 $E[\max_1] = 0$。$Q=10^4$ 次蒙特卡洛验证表明，在 $N < 50$ 时解析式略微**高估**（保守，误差 $< 0.05\sqrt{V}$），至 $N = 1{,}000$ 误差收敛至 $0.006\sqrt{V}$ 且与均值 $\mu$ 无关。
  - **直观刻度（零技能 $E=0, V=1$）**：$N=10 \implies \mathbf{1.57}$；$N=100 \implies \mathbf{2.53}$；$N=1{,}000 \implies \mathbf{3.26}$。

- **定理 6.3（最小回测长度定理 MinBTL，Theorem 3.1）** `[数学定理/交易所硬规则]` `[Doc03-Pseudo, p.11–12]`
  - **定位**：区别于单路径 $N=1$ 的 **MinTRL**，**MinBTL** 针对 $N$ 次独立回测选优，给出避免零技能策略族刷出样本内虚假夏普 $\overline{E[\max_N]}$ 所需的**最短回测历史跨度（单位：日历年，非样本点数！）**，属**必要非充分条件**：
    $$\text{MinBTL} \approx \left(\frac{(1 - \gamma)Z^{-1}\!\left[1 - \frac{1}{N}\right] + \gamma Z^{-1}\!\left[1 - \frac{1}{N}e^{-1}\right]}{\overline{E[\max_N]}}\right)^2 < \frac{2\ln N}{\overline{E[\max_N]}^2}$$
  - **黄金红线（设定 $\overline{E[\max_N]} = 1.0$）**：**2 年历史数据最多只许试 $N = 7$ 组独立策略**（精算 1.92 年）；**5 年数据最多试 $N = 45$ 组**（精算 5.00 年）；若尝试 $N = 100$ 组需 **6.40 年**；尝试 $N = 1{,}000$ 组至少需 **10.60 年**！

- **定理 6.4（去通胀夏普比率 DSR 与有效独立试验数 $\widehat{N}$）** `[数学定理/交易所硬规则]` `[Doc01-DSR, p.8–10, 14–15, 17, 20]`
  - **DSR 构造（Eq. 2）**：以原假设 $H_0: SR=0$ 下多重检验抬升的动态基准 $\widehat{SR}_0$ 代入 PSR，一口气引入 **5 个去通胀变量**（$\hat{\gamma}_3, \hat{\gamma}_4, T, V[\{\widehat{SR}_n\}], N$）：
    $$\widehat{DSR} \equiv \widehat{PSR}(\widehat{SR}_0) = Z\!\left[\frac{(\widehat{SR} - \widehat{SR}_0)\sqrt{T - 1}}{\sqrt{1 - \hat{\gamma}_3 \widehat{SR} + \frac{\hat{\gamma}_4 - 1}{4}\widehat{SR}^2}}\right], \qquad \widehat{SR}_0 = \sqrt{V[\{\widehat{SR}_n\}]}\left((1-\gamma)Z^{-1}\!\left[1-\frac{1}{N}\right] + \gamma Z^{-1}\!\left[1-\frac{1}{Ne}\right]\right)$$
  - **两大工程铁律**：（1）$\widehat{SR}, \widehat{SR}_0, V[\{\widehat{SR}_n\}]$ 必须全部折算至**非年化单期频率**（如日频 $q=250$ 下 $\widehat{SR}=\widehat{SR}_{\text{ann}}/\sqrt{250},\; V = V_{\text{ann}}/250$）；（2）$\hat{\gamma}_4$ 必为**原始峰度**（正态 $= 3$）。同时可将 Harvey & Liu (2014) 的 FDR 门槛代入 $\widehat{SR}_0$ 交叉检验。
  - **美债拍卖季节性基准验算** `[Doc01-DSR, p.9–10, 17]`：5 年日频 $T=1{,}250$（250 日/年），年化 $\widehat{SR}=2.5$，年化 $V=0.5$，$N=100$，$\hat{\gamma}_3=-3, \hat{\gamma}_4=10 \implies$ 非年化 $\widehat{SR}_0 = \mathbf{0.1132}$（年化 $1.79$），$\widehat{DSR} = \mathbf{0.9004} < 0.95$（**拒绝注资！**）。保持非正态需缩减试验至 **$N = 46$** 才刚过线（`0.9505`）；若改为正态（$0, 3$），则到 **$N = 88$** 过线（`0.9505`）；若 $N=1{,}000$，DSR 暴跌至不足 `0.65`。
  - **非独立试验的有效独立次数估计（Eq. 8–9）**：对 $M$ 次相关试验求等权平均相关系数 $\hat{\rho} = \frac{2\sum_{i<j}\rho_{ij}}{M(M-1)} \in (-\frac{1}{M-1}, 1]$，边界线性插值得：
    $$\widehat{N} = \hat{\rho} + (1 - \hat{\rho})M$$
    - *两大局限*：仅捕获线性相关；且当时间序列长度 $T < \frac{1}{2}M(M-1)$ 时，相关系数矩阵必然奇异病态，直接估计 $\hat{\rho}$ 本身就会过拟合（须先降维或改用信息论总相关/多信息度量）。
  - **最优停止规则（$1/e$ 秘书法则，Bruss 1984）** `[实战经验法则]` `[Doc01-DSR, p.10–11]`：试验计数器不可倒转。从理论合理的候选集中随机先探 **$1/e \approx 37\%$**，随后逐个测试剩余配置，**一旦遇到首个打破历史最佳者即刻停手**。

### 6.3 记忆效应下的致命逆转：从“稀释归零”到“亏损最大化”

- **定理 6.5（无记忆稀释 vs 有记忆补偿反噬，Propositions 6.1–6.3）** `[数学定理/交易所硬规则]` `[Doc01-DSR, p.5–6; Doc03-Pseudo, p.14–24, 30–31]`
  - **情形 A：无记忆过程（纯随机游走 Eq. 5.1，$\Delta m_\tau = \mu + \sigma\varepsilon_\tau$）**：历史偶然模式在样本外被“稀释（diluted away）”。蒙特卡洛（$N=1{,}000, T=1{,}000, 500/500$ 切分）显示：IS 择优将 IS 夏普推至 $[1.2, 2.6]$（均值 1.7），但 OOS 夏普仍对称分布在 $[-1.5, 1.5]$、**均值归零（回归斜率 $0.0, p=0.2131$）**。
  - **情形 B：全局均值约束（Eq. 6.1, Prop. 6.1）**：仅施加 1 条去中心化约束（自由度减 1），在等波动率及 $\mu^A = \mu^B$ 下严格成立确定性充要逆转：
    $$SR_{IS}^A > SR_{IS}^B \iff SR_{OOS}^A < SR_{OOS}^B$$
    模拟显示 OOS 夏普 **100% 跌为负值**（$[-1.9, -0.9]$），回归斜率高达 **$-0.97$**（$p=0,\; \text{adj-}R^2 = \mathbf{0.85}$）！
  - **情形 C：平稳一阶自回归序列相关（AR(1) Eq. 6.4, Prop. 6.2 & 6.3）**：$m_\tau = (1-\varphi)\mu + \varphi m_{\tau-1} + \sigma\varepsilon_\tau$（注意修正原文 Eq. 6.3 差分式多印 $\varphi$），对 $\varphi \in (0, 1)$ 均值回归**半衰期（Half-Life, Eq. 6.5）**为：
    $$\tau = -\frac{\ln 2}{\ln \varphi}$$
    哪怕 $\varphi = 0.995$（半衰期长达 **138.3 步**，几乎贴近单位根随机游走！），在同初值 $m_0^A = m_0^B$ 与等波动率下，样本内更高者切分点站得更高、向均衡 $\mu$ 的期望回撤更深，故严格成立**条件期望样本外夏普逆转** $SR_{IS}^A > SR_{IS}^B \iff E_{\delta T}[SR_{OOS}^A] < E_{\delta T}[SR_{OOS}^B]$（模拟回归斜率高达 **$-0.85$**，$p=0$，几乎全负）。
  - **核心警示** `[实战经验法则]` `[Doc03-Pseudo, p.13, 24–27]`：
    1. 金融市场普遍存在拥挤反转、周期与均衡张力（记忆效应），因此未控过拟合时，**漂亮的回测本身就是未来负收益的指示器**（“过往业绩不代表未来表现”过于轻描淡写）；
    2. 对“半真半假”策略，过拟合虚高的夏普比率会诱使交易者**过度加杠杆**，引发毁灭性回撤；
    3. 警惕 **“由后验捏造先验（the posterior gives rise to a prior）”**：在 4 年纯随机游走上穷举 8,800 个月度日历参数即可刷出 `SR=1.27, PSR=2.83`（Example 8.1），实盘崩盘时托词“出现结构性断点”或“异象被套利抹平”，实则该异象从未存在。

---

## 模块 7：科学回测与样本外检验框架

> **对应课程**：第 7 课 · 科学回测、Holdout 失效与 CSCV 组合对称交叉验证  
> **核心来源**：`[Doc02-PBO, p.1–34]`、`[Doc01-DSR, p.6]`、`[Doc03-Pseudo, p.4–5, 25–27]`、`[Doc07-PerpFund, p.67–70]`

### 7.1 Holdout 留出法、K-FCV 与 Walk-Forward 的失效边界

- **命题 7.1（留出法 Holdout 的五重结构性失效与交叉验证对比）** `[数学定理/交易所硬规则]` / `[实战经验法则]` `[Doc02-PBO, p.6–8, 19–20; Doc01-DSR, p.6]`
  1. **公开数据泄露与事后记忆偏误（Schorfheide & Wolpin 2012）**：即便未在代码里跑过 OOS 数据，资深研究员大脑早已记住 2008 危机、2020 崩盘等宏观走势，构思模型时即发生隐性泄露。
  2. **小样本失效与极高切分方差**：Weiss & Kulikowski (1990) 指出观测数 **$< 1{,}000$** 禁用 Holdout（周频至少需 **20 年**）；Van Belle & Kerr (2012) 证明单一 Holdout 只是切分空间中的一个样本点，切分位置微调可致截然相反结论。
  3. **样本消耗两难（Hawkins 2004）**：末端作 OOS 则丢失最新市场体制用于训练；开端作 OOS 则在过时的远古体制上做检验。
  4. **无视多重试验次数**：Holdout 只能防范“看数据定假设又在同一数据上检”的**第三类错误（Type III Error）**，但只要反复对同一 OOS 集筛选 $\ge 20$ 次，OOS 即被彻底污染，假阳性成为必然。
  5. **K-FCV 与 LOOCV 为何不适用策略选择**：K-FCV 若折数 $k$ 很小则退化为高方差 Holdout；若 $k$ 很大则每折样本过短无法稳定估算夏普比率；LOOCV（$k=T$）在单观测点上根本无法定义夏普比率。
- **补充：Walk-Forward（滚动样本外优化）边界与“模型隔离”典范** `[实证统计规律]` / `[实战经验法则]` `[Doc07-PerpFund, p.67–70; Doc03-Pseudo, p.5]`
  - `[Doc07-PerpFund, Appendix C.1]` 实证检验了每月基于过去 6 个月滚动在 351 组 $(u,l)$ 阈值中寻优的 Walk-Forward 策略：需付出 6 个月预热期丢失样本的代价，且在 5 个币种中的 4 个上未能击败零参数理论模型；更关键的是，若研究者反复调优 Walk-Forward 自身的窗口长度与网格边界，同样会制造多重检验过拟合。
  - **正面黄金标准**：Leinweber & Sisk (2011) 提出的**模型隔离（Model Sequestration）**——先在公开场合固定并发布完整策略，冻结等待 6 个月纯未来未发生数据再公布结果。

### 7.2 组合对称交叉验证（CSCV）与四位一体过拟合诊断仪表盘

- **算法 7.2（CSCV, Algorithm 2.3：无模型、非参数策略选择过拟合审计）** `[数学定理/交易所硬规则]` `[Doc02-PBO, p.5–6, 9–23]`
  - **概念边界**：CSCV 度量的是**策略选择过程（Strategy Selection）**的贝叶斯后验过拟合概率，而非单策略内部回归参数校准过拟合；支持任意绩效度量（SR、Sortino、Calmar/MaxDD、PSR 等）。
  - **五步确定性算法**：
    1. 构造时间对齐的同步绩效矩阵 $\mathbf{M} \in \mathbb{R}^{T \times N}$（$T$ 期 $\times$ $N$ 组完整候选策略配置）；
    2. 按时间顺序等分为偶数 $S$ 个不重叠子块 $\mathbf{M}_1, \dots, \mathbf{M}_S \in \mathbb{R}^{(T/S) \times N}$；
    3. 枚举全部 $K = \binom{S}{S/2}$ 种对称切分组合 $c \in C_S$（每组取 $S/2$ 块按原时间顺序拼接成训练集 $J \in \mathbb{R}^{(T/2)\times N}$，余下 $S/2$ 块按原序拼接成补集测试集 $\bar{J}$；路径依赖指标如最大回撤须严格保持原序）；
    4. 对每组 $c$：求 IS 绩效向量 $\mathbf{R}^c$ 与升序排名 $r^c$，锁定 IS 最优策略索引 $n^*$（$r_{n^*}^c = N$）；读取其在 OOS 上的升序排名 $\bar{r}_{n^*}^c$，计算开区间相对排名与对数几率（Logit）：
       $$\bar{\omega}_c = \frac{\bar{r}_{n^*}^c}{N + 1} \in (0, 1), \qquad \lambda_c = \ln\!\left(\frac{\bar{\omega}_c}{1 - \bar{\omega}_c}\right)$$
    5. 汇总全部 $K$ 个 $\lambda_c$ 的经验分布 $f(\lambda)$（若回测无信息含量，$\bar{\omega}_c$ 近似均匀分布，$\lambda_c$ 服从均值为 $0$、方差 $\pi^2/3 \approx 3.29$ 的标准逻辑斯蒂分布，使 $\phi \approx 0.5$）。
  - **四大互补过拟合诊断统计量**：
    1. **回测过拟合概率（PBO）**：$\phi = \int_{-\infty}^{0} f(\lambda)\,d\lambda = \text{Prob}[\lambda_c < 0]$（即 IS 第一名在 OOS 跌破中位数的概率；沿袭 Neyman–Pearson 习惯常拒绝 $\phi > 0.05$，亦可用于按 $1-\text{PBO}$ 或 $1/\text{PBO}$ 组合配权）；
    2. **样本外绩效衰减回归**：$\bar{R}_{n^*}^c = \alpha + \beta R_{n^*}^c + \varepsilon^c$（在记忆补偿效应下斜率 $\beta$ 常显著为负——IS 夏普越高，OOS 反而越差！）；
    3. **样本外亏损概率**：$\text{Prob}[\bar{R}_{n^*}^c < 0]$（独立区分“过拟合致亏”与“整个候选池都缺乏正收益”）；
    4. **一阶与二阶随机占优（SD1 / SD2）**：检验经 IS 选优的 OOS 分布 $\bar{R}_{n^*}$ 是否占优于不加优化随机抽取（$\text{Mean}(\bar{\mathbf{R}})$）：
       $$\text{SD2}[x] = \int_{-\infty}^{x}\Big(\text{Prob}[\text{Mean}(\bar{\mathbf{R}}) \le u] - \text{Prob}[\bar{R}_{n^*} \le u]\Big)\,du \ge 0 \quad \forall x$$
       若连二阶随机占优均不成立（$\text{SD2} < 0$），则任何风险厌恶投资者都宁愿随机瞎选也不该用该优化器！
  - **三大超参数准则**：
    - **$S = 16$ 为默认推荐值**：精确组合数 $K = \binom{16}{8} = \mathbf{12{,}870}$（修正原文两处 `12,780` 笔误），二项组合抽样标准误上界 $\sqrt{1/(4K)} = 0.00441 < 0.0045$（95% 抽样误差 $<0.01$；注：因组合共享底层 16 块并非严格独立，此为蒙特卡洛组合抽样误差下界），且对 4 年日频恰为季度切块以保留序列相关结构；
    - **$N \gg 10$**：保证排名相对分辨率（如关心 $\phi < 0.1$ 时）；
    - **$T$ 翻倍原则**：输入矩阵长度应为实盘选型所需样本长度的 2 倍（因每次比较 $T/2$）。

- **实证对照案例（Section 6：8,800 网格月度季节性策略，$T=1{,}000$ 日）** `[实证统计规律]` `[Doc02-PBO, p.25–33]`

| 诊断指标 | 实验一：纯随机游走（无信号，Figs 6–9） | 实验二：随机游走 + 月初 5 日 $+0.25\sigma$ 信号（Figs 10–13） |
| :--- | :--- | :--- |
| 传统全样本指标 | 年化 `SR = 1.27`，`PSR = 2.83`（$p < 1\%$） | 年化 `SR = 1.54`，`PSR = 3.3`（表面数值非常接近！） |
| CSCV 绩效衰减回归 | $\text{SR}_{\text{OOS}} = 0.92 - \mathbf{0.61}\,\text{SR}_{\text{IS}}$ | $\text{SR}_{\text{OOS}} = 1.39 - \mathbf{0.41}\,\text{SR}_{\text{IS}}$ |
| 样本外亏损概率 | **53%** (`0.53`) | **13%** (`0.13`) |
| **过拟合概率 PBO ($\phi$)** | **55%**（严重过拟合，一眼识破） | **13%**（显著下降，但大搜索空间下微调参数仍残留 13% 过拟合） |
| 随机占优（SD1 / SD2） | **全面不占优**（`SD2` 跌至 `-0.085`） | **严格一/二阶占优**（`SD2` 升至 `+0.60`） |

### 7.3 CSCV 五大工程铁律与反误用禁令

- **规则 7.3（CSCV 应用边界与防作弊法则）** `[实战经验法则]` `[Doc02-PBO, p.23–25]`
  1. **完整披露与“引导式搜索（Guided Search）”录入规则**：既严禁隐瞒失败试验，也严禁故意往矩阵 $\mathbf{M}$ 塞入“注定失败的垃圾陪跑策略”来人为拉高目标排名、压低 PBO；对梯度/遗传算法等引导搜索，矩阵 $\mathbf{M}$ **仅可收录每次独立搜索收敛后的最终配置**，严禁将早期劣质中间步塞入。
  2. **不验工程错误**：CSCV 无法检查未来函数（look-ahead bias）、交易成本低估或幸存者偏差。
  3. **不预测样本外全新体制断点**：仅能检验样本 $T$ 内部已出现过的体制切换。
  4. **警惕“全员高手池”高 PBO 假警报**：若 $N$ 个候选策略全部具有高且相近的真实夏普，彼此难分伯仲，选第一名在 OOS 掉出前 50% 的概率照样近 50%（高 PBO），必须结合 **OOS 亏损概率**联查！
  5. **Strathern 定律（古德哈特定律）禁令**：*“When a measure becomes a target, it ceases to be a good measure.”* 严禁把最小化 PBO 当作优化器的目标函数来挑选策略，否则立即催生更高阶的元过拟合。

---

## 模块 8：科学仓位管理——凯利准则、估计误差惩罚、多资产凯利与波动率目标

> **对应课程**：第 8 课 · 科学仓位管理：分数凯利、多资产配置与波动率目标  
> **核心来源**：`[Doc04-Kelly, p.15–36]`、`[Doc06-VolTgt, p.1–21]`

### 8.1 连续凯利准则、夏普统一律与估计误差铁律

- **定理 8.1（连续时间凯利与夏普比率的深层统一，Eq. 7.3 & 7.6–7.7）** `[数学定理/交易所硬规则]` `[Doc04-Kelly, p.22–26]`
  - 对无跳空、连续调仓、零成本扩散资产（漂移 $m$、方差 $s^2$、无风险利率 $r$，夏普比率 $S = \frac{m-r}{s}$）：
    $$f^* = \frac{m - r}{s^2}, \qquad g_\infty(f^*) = r + \frac{(m - r)^2}{2s^2} = r + \frac{S^2}{2}, \qquad \text{Sdev}\big(G_\infty(f)\big) = sf$$
  - **分数凯利缩放定律（$f = c f^*$，$0 < c < 2$）**：
    $$g_\infty(cf^*) = r + \frac{(m-r)^2}{s^2}\left(c - \frac{c^2}{2}\right) = r + c(2 - c)\frac{S^2}{2}, \qquad \text{Sdev}\big(G_\infty(cf^*)\big) = c \cdot S$$
    取 **半凯利（$c = 0.5$）**：保留 **75%** 超额对数增长率，将波动率砍半（50%）、方差压至 **25%**、永续腰斩概率从 50% 压至 **12.5%**（$r=0$）。

- **命题 8.2（参数估计误差惩罚与 Thorp 分数凯利实战区间）** `[数学定理/交易所硬规则]` + `[实战经验法则]` `[Doc04-Kelly, p.27–29]`
  - 设估计漂移为 $m_e$（对应名义全凯利 $f_e^* = m_e/s^2$，$r=0$），而真实漂移仅为 $m_t$（单位以 $m_e^2/(2s^2)$ 计）：
    - 当高估一倍（**$m_t = 0.5\, m_e$**）时：选**半凯利 $0.5 f_e^*$** 恰好命中真实最优（$g = \mathbf{+0.25}$）；选**全凯利 $f_e^*$** 退化为零增长剧烈震荡（$g = \mathbf{0}$）；选 **1.5 倍凯利 $1.5 f_e^*$** 跌入 **$-0.75$ 必破产深渊**！
    - 当估计准确（$m_t = 1.0\, m_e$）时：半凯利仍得 $+0.75$（仅损 25%）。
  - **金融市场 $m_e > m_t$ 的六大结构根因**：均值回归、价格非平稳、基本面剧变、**数据挖掘假阳性**、交易规则/税法变动、**策略拥挤导致的 Alpha 衰减**。
  - **Thorp 经验法则**：实战仓位锚定在 **$0.5 f_e^* \le f < f_e^*$**，绝对禁止过度下注（overbetting）。

- **现实摩擦对理论凯利杠杆的剧烈压缩案例** `[实证统计规律]` + `[实战经验法则]` `[Doc04-Kelly, p.15–17, 25–29]`：
  1. **S&P 500 借贷利差效应（Example 7.2）**：$m=11\%, s=15\%, r=6\%$ 时理想全凯利 $f^* = \mathbf{2.22\times}$（$g=11.56\%$, 波动 $33.3\%$）；无杠杆买入持有（$f=1 \approx 0.45 f^*$）实现 $g=9.875\%$、波动仅 $15\%$，达 $k\sigma$ 置信度快 **3.6 倍**（$2.31k^2$ vs $8.32k^2$ 年）；一旦引入现实融资利差 $r_b = r + 2\% = 8\%$，全凯利杠杆骤降至 **$1.33\times$**（$g=10.0\%$）。
  2. **跳空股灾击穿高杠杆（Example 7.3 伯克希尔案）**：保守参数 $m=20\%, s=15\%, r=6\%$ 导出理论全凯利 $f^* = \mathbf{6.22\times}$，但 1987 年 10 月单日暴跌 **$-23\%$** 跳空中无法连续调仓，连合规 **2.0x** 杠杆都瞬间跳升至 **$77/27 = 2.85\times$**，6.22x 当场穿仓暴毙！
  3. **对称税收模型（Eq. 7.7T）的危险幻觉**：理想连续对称征退税 $T$ 会把理论仓位放大 $1/(1-T)$ 倍（加州 45% 税率放大 1.82x），但现实亏损抵税受限且跳空致命，切忌套用。
  4. **21 点耦合等待注跨度效应（Table 3）**：有利局（$p=0.51$）下 $f$、不利局（$p=0.49$）被迫联动下 $af$ 时，最优比例 $f^*$ 随 $a \in [0, 1]$ 从 `0.0200` 严格单调压低至 `0.0000`（$a=1/3$ 时 $f^* = 0.012001$）。

### 8.2 多资产凯利配置、相关性效应与现实约束

- **定理 8.3（多事件/多资产凯利最优解与奇异性边界）** `[数学定理/交易所硬规则]` `[Doc04-Kelly, p.19–22, 31–36]`
  - **双独立 1:1 事件同时下注（Eq. 6.1–6.2）**：$f_1^* = \frac{m_1(1-m_2^2)}{1-m_1^2m_2^2}$（等优势退化为 $f^* = \frac{m}{1+m^2} < m$，因存在双输风险 $1-f_1-f_2$）。
  - **相关性剧烈改变仓位（Example 6.2）**：对称双硬币（双输概率 $c$）解析解 $f^* = \frac{m}{2(2c+m)}$：完全正相关（$\rho=1$）压缩至 $m/2$（如 21 点同桌多手相关性 0.5 大幅降仓）；独立（$\rho=0$）为 $m/(1+m^2)$；极端负相关（$c=0$）跃升至 $1/2$（总仓 100%）；$\rho=-1$ 退化为无风险配对套利（如 Thorp 1983 年 12 月 1 日买入 **\$3.30 亿**老 AT&T、卖空 **\$3.325 亿**新 AT&T + 七姐妹锁利 \$250 万大宗交易）。**重要警示**：离散/非正态多资产精确凯利问题必须掌握**完整联合分布 $P(x)$**（最大化凹函数 $\int \ln(1+f\cdot x)\,dP(x)$），仅靠协方差矩阵不够！
  - **多资产连续扩散矩阵闭式解（Eq. 8.1–8.4）**：
    $$F^* = C^{-1}(M - R), \qquad g_\infty(F^*) = r + \frac{1}{2}(F^*)^T C F^*$$
    - **硬约束与崩溃反例**：要求协方差矩阵 $C$ 非奇异（$\det C \neq 0$；同时放入恒定 30:1 关系的 BRK.A 与 BRK.B 将致矩阵奇异崩溃）；现实必须叠加 L1 初始保证金凸约束 $\sum |f_i| \le 1/q$（如 $q=0.5 \implies \sum |f_i| \le 2$）与多头融资加点 $e_b$ / 空头融券折价 $e_s$ 分段均值方程。
  - **实战验证** `[实证统计规律]` `[Doc04-Kelly, p.31–36]`：XYZ 公司配置中，因 BioTime 与伯克希尔月度负相关 **`-0.1581`**，在 50% 保证金下纳入 50% BTIM + 150% BRK 显著优胜（而无约束解 20x 杠杆被 Thorp 直斥为愚蠢）；Thorp 本人 1969–1998 年 **28.5 年**可转债套利对冲基金累计 **\$800 亿**流水、**125 万笔**独立下注，实现年化 **~20%** 复利、**~6%** 波动、近零市场相关性（\$10,000 变 \$18,000,000）。

### 8.3 波动率目标化（Volatility Targeting）：跨 60+ 资产的分化与统一

- **公式 8.4（严格无前视波动率目标缩放）** `[数学定理/交易所硬规则]` `[Doc06-VolTgt, p.4–5]`
  $$r_t^{\text{scaled}} = k^{\text{scaled}} \cdot \frac{\sigma_{\text{target}}}{\sigma_{t-2}} \cdot r_t$$
  - **核心工程规范**：（1）聚焦无资金占用超额收益（unfunded excess return）；（2）$\sigma_{t-2}$ 仅用截至 **$t-2$ 日**数据计算（提前整整 24 小时已知，杜绝前视偏差），采用**零均值 EWMA**（强制均值=0 避免均值误差污染，需 **270 日预热期**匹配最长 90 日半衰期）；（3）选择**波动率倒数**（$1/\sigma$）而非 Moreira & Muir (2017) 的方差倒数（$1/\sigma^2$）以显著压低换手率；（4）实盘中无法预知全样本事后校准常数 $k^{\text{scaled}}$，须令 $k=1$。

- **规律 8.5（跨 60+ 资产重大分化：三步“杠杆效应 $\to$ 隐含动量”因果链）** `[实证统计规律]` `[Doc06-VolTgt, p.2–3, 7–20]`
  1. **风险资产（股票、信用债）提升夏普比率**：
     - 1927–2017 全美股在同等 10% 实现波动率下，夏普从非缩放 **0.40** 升至 **0.48–0.51**（20d HL 日度回归 Alpha = **`+0.64 bp/日`**，$t = \mathbf{3.05}$，30 滞后 Newey–West，$R^2=0.73$；除 **1957–1987** 子期外全部 30 年子期与 10 行业均提升）；5 分钟日内已实现波动率（剔除隔夜）可带来进一步小幅增益。
     - **底层机制三步验证**：① **杠杆效应**（Black 1976 财务杠杆 / Bekaert & Wu 2000 波动率反馈）使**仅股票与信用债**（同暴露于企业现金流）存在显著的同期收益-方差负相关（Exhibit 18）；② 负收益伴随波动飙升 $\implies$ 仓位 $1/\sigma$ 自动收缩，等价于叠加**时间序列动量**（Exhibit 19 仅股/信用与过去 1–12 个月收益正相关）；③ 横截面回归证明，1 个月动量性 $\text{Corr}(R_{21\text{d}}, \sigma^{-1})$ 解释了跨资产夏普增幅 $\Delta\text{SR}$ 方差的 **45%**（20d HL）至 **60%**（90d HL）！
  2. **非风险资产（债券、外汇、商品）无夏普红利且暗藏“低波熊市陷阱”**：
     - 非风险资产缺乏杠杆效应，其仓位 $1/\sigma$ 与过去收益的相关系数**普遍为负——波动率目标化在这些资产上悄悄押注了“均值回归 / 逆动量”**！
     - **经典反例（1964–1980 美债低波动熊市）**：高波动五分位对应更高次月收益，而 1964–1980 美债处于“极低波动 + 持续负超额收益”熊市，算法机械配入超高名义杠杆放大了亏损，导致 1963–2017 全样本美债缩放后夏普**不升反降**；现代 1988–2017 美债期货（注意其自身为单边降息周期）缩放前后夏普与左尾均相近，唯独 Vol of Vol 砍半（`2.5% -> 1.2%`）。*注*：若未来主权债信用遭质疑蜕变为“类信用风险资产”，该结论将发生质变 `[Doc06-VolTgt, p.20]`。
  3. **跨全资产普适价值与两阶段组合缩放**：
     - 跨全市场 60+ 资产一致压低 **Vol of Vol**（美股 `4.6% -> 1.8%`）与**峰度/极端尾部**（但同步削减左右尾，故对**偏度的影响方向不确定**）；
     - 多资产组合（60–40 风险权重股债平衡组合、25–25–25–25 风险平价）实施**“资产层 + 组合层”两阶段缩放**，其中组合层二次缩放精准对冲**资产间时变相关性**，使夏普、Vol of Vol 与左尾全面递进改善，且左尾改善幅度超越右尾缩减。

---

## 模块 9：策略家族与低相关性组合

> **对应课程**：第 9 课 · 策略家族图谱：两百年趋势、均值回归套利与低相关组合  
> **核心来源**：`[Doc08-Trend, p.1–17]`、`[Doc07-PerpFund, p.35–45, 76–77]`、`[Doc05-PSR, p.12–15, 39–44]`、`[Doc06-VolTgt, p.15–16, 20]`、`[Doc04-Kelly, p.31–36]`

### 9.1 趋势跟随（Time-Series Trend Following）：两百年硬实证与非线性饱和

- **模型 9.1（CFM 极简无参数趋势模型，Eq. 1–2）** `[数学定理/交易所硬规则]` `[Doc08-Trend, p.3]`
  $$s_n(t) = \frac{p(t - 1) - \langle p \rangle_{n,\,t-1}}{\sigma_n(t - 1)}, \qquad Q_n^\alpha(t) = \sum_{t' < t} \operatorname{sign}\!\left[s_n(t')\right] \cdot \frac{p(t' + 1) - p(t')}{\sigma_n(t' - 1)}$$
  - 其中 $\langle p \rangle_{n,t-1}$ 为不含当期的 $n$ 月价格 EMA（主基准 $n = 5$ 个月），$\sigma_n$ 为月度绝对价差 $|p(\tau)-p(\tau-1)|$ 的 $n$ 月 EMA，等风险（$1/\sigma$）加权跨品种汇总，严格 1 期滞后无前视（注意属零交易成本“虚拟 P&L”）。

- **实证 9.2（1960–2013 期货与 1800–2013 两世纪现货代理全景）** `[实证统计规律]` `[Doc08-Trend, p.1–2, 4–10]`
  - **行业与经济显著性**：截至 2013 Q4，CTA 管理规模 $\ge$ **\$3,250 亿**（占全球对冲基金约 16%）；趋势收益**并非传统崩溃风险溢价**，反与 **long-vol（做多波动率）正相关**，并在股债同步抛售危机中提供 Crisis Alpha（`[Doc06-VolTgt, p.20]`）。
  - **1960–2013（27 个发达市场期货：7 商品/7 国债/7 股指/6 汇率）**：
    - 综合夏普 **0.78–0.80**（$t = 5.7\text{--}5.9$）；与纯多头相关性仅 **+15%**，剥离长期漂移后的纯趋势 **$t$-stat = 5.0**；
    - 对回看窗口 $n \in [2, 10]$ 个月极度稳健（SR 稳定于 **0.76–0.83**，$n=3$ 峰值为 0.83）；
    - 1980–1990 十年纯多头组合亏钱（SR = **$-0.03$**），趋势跟随却录得 **SR = 1.05**（去漂移 $t=2.85$）。
  - **1800–2013 两世纪延展（严格准入：价格自由浮动 + 流动二级市场 $\implies$ 外汇起 1973、国债起 1918、股指起 1693/1791、商品起 1784/1800；重叠期现货-期货相关总计 91%、债券 0.91、股指 0.92、商品 0.65 因缺 cost of carry）**：
    - 全两世纪总 **SR = 0.72，原始 $t = 10.5$，去漂移 $t = \mathbf{9.8}$**（同期纯多头漂移 $t$ 仅 **4.6**）；
    - **两百年间任意滚动 10 年累计趋势收益从未为负**！每 50 年分段夏普稳步走高：`1800–1850` **0.60** $\to$ `1850–1900` **0.57** $\to$ `1900–1950` **0.81** $\to$ `>1950` **0.99**（核心动力来自可交易低相关品种数扩张）。

- **规律 9.3（大信号 $\tanh$ 非线性饱和与“长慢稳健 vs 短快消亡”分化）** `[实证统计规律]` `[Doc08-Trend, p.10–14]`
  - **双曲正切饱和定律（Eq. 3，基于 240,000 个期货样本点）**：
    $$\Delta(t) = a + b\, s^* \tanh\!\left(\frac{s_n(t)}{s^*}\right) + \xi(t), \qquad s^* \approx 0.89,\quad b \approx 0.075,\quad a \approx 0.02$$
    且对 $n \in [2.5, 10]$ 个月具备尺度不变性。**市场生态学机理**：基本面价值交易者不与弱趋势（$|s_n| \ll 0.89$）作对，但当价格大幅偏离均衡（$|s_n| > 0.89$）时大举入场阻击，导致趋势预测力饱和并稳定市场——实盘绝不可随信号强度无限线性加仓！
  - **短周期趋势消亡铁证（Fig. 8）**：中长期（数月）趋势两百年未见衰减，但 **3 日超短周期趋势自 1990 年起剧烈衰减，2003 年之后彻底消失甚至反转**！
  - **行为成因与开放谜题**：相比反应不足/保守主义，实证更指向**外推预期与羊群效应**（CFM 自身申购赎回流水证实专业机构同样追涨杀跌）；但理论上外推拥挤应被抢跑加速而非静默消亡，3 日短趋势如何无声死亡仍是未解开放谜题。

### 9.2 均值回归、协整统计套利 vs 结构定价套利

- **规律 9.4（协整误差修正机制与“结构定价碾压黑箱统计套利”）** `[实证统计规律]` `[Doc07-PerpFund, p.76–77 Table C.4–C.5]`
  - 永续对数价格 $\log F_t$ 与现货对数价格 $\log S_t$ 均为单位根过程 $I(1)$，但两者以协整向量 $(1, -1)$ 严格协整（Engle-Granger 斜率 $\beta = 0.9999\text{--}1.0002$，对数基差 $b_t = \log F_t - \log S_t$ ADF 平稳检验 $p = 0.000$），资金费率 $\Phi$ 充当物理层误差修正力。
  - **VECM 实证基差半衰期**：**BTC 1.68 小时**、**ETH 2.34 小时**、**BNB 2.26 小时**、**ADA 4.91 小时**、**DOGE 9.53 小时**。
  - **同场竞技判决（Table C.5，零成本）**：
    - **纯黑箱 StatArb**（30 天滚动协整回归，$|z_t| > 1.96$ 开仓、过 0 平仓）：仅 21.8%–27.4% 时间在场，夏普 **4.16（BTC）– 9.29（BNB）**；
    - **结构随机到期套利（RMA-theory，内置 Clamp 无套利锚点）**：夏普高达 **11.62（BTC）– 19.76（ADA）**，以 **2–3 倍夏普全面碾压纯黑箱 StatArb**！教训：理解合约定价硬机理的价值远超纯数据驱动 $z$-score 拟合。

### 9.3 多策略、跨资产低相关性分散的量化威力

- **命题 9.5（低相关性分散是量化组合唯一的统计免费午餐）** `[数学定理/交易所硬规则]` + `[实证统计规律]` `[Doc08-Trend, p.10; Doc05-PSR, p.14–15, 42; Doc04-Kelly, p.31–34; Doc06-VolTgt, p.20]`
  - 对 $K$ 个等波动、等权、单策略夏普为 $SR_1$、两两平均相关系数为 $\bar{\rho}$ 的策略组合，组合夏普放大倍数为：
    $$SR_{\text{port}} = SR_1 \cdot \sqrt{\frac{K}{1 + (K - 1)\bar{\rho}}}$$
    （$\bar{\rho}=0, K=4 \implies$ 夏普翻倍；$\bar{\rho}=1 \implies$ 无任何改善）。
  - **跨四份一手文献的实证印证**：
    1. `[Doc08-Trend, Table 8–9]`：两百年趋势单板块毛夏普温和（商品 0.28、债券 0.40、外汇 0.47、股指 0.70），跨四类低相关资产组合直接推升至 **0.72–0.99**；
    2. `[Doc05-PSR, Fig. 15–18]`：分散化不仅降波动，更**压缩高阶矩左尾与估计不确定性**（Max PSR 自动分散至 5 风格，将峰度从 7.05 压平至 2.96、偏度从 -1.45 压至 -0.225）；
    3. `[Doc04-Kelly, §8]`：加入高波动但负相关（$-0.1581$）的资产严格提升多资产凯利增长率；
    4. `[Doc06-VolTgt, p.20]`：**波动率缩放 + 趋势跟随叠加（Trend-Following Overlay）**强强互补——前者稳波动、砍肥尾，后者补足非风险资产低波慢跌熊市短板并贡献危机 Alpha。

---

## 模块 10：极端行情防线与生死护栏

> **对应课程**：第 10 课 · 极端行情防线：GEV 极值保证金、强平瀑布与生死护栏  
> **核心来源**：`[Doc09-LiqGEV, p.1–21]`、`[Doc10-HL, L38–L43, L162–L195, L524–L556]`、`[Doc11-Bybit, L200–L330, L468–L471, L655–L682, L816–L865]`、`[Doc07-PerpFund, p.4–5, 11–12, 42–43, 46, 51, 82]`、`[Doc04-Kelly, p.29, 32–33]`

### 10.1 极值理论（GEV / Fréchet）最优保证金与正态 VaR 的灾难性溃败

- **定理 10.1（分块极值 GEV 最优保证金公式——经 Table 2/3 核校的 Coles / Fréchet 参数化）** `[数学定理/交易所硬规则]` `[Doc09-LiqGEV, p.5–8, 19–20]`
  - **关键勘误执行**：放弃原文 p.5–6 印刷负号冲突的 Jenkinson 写法，严格采用经 Table 2 & 3 逐项数值验算确证的 **Coles / Fréchet 参数化**（$\tau > 0$ 为无界厚尾 Fréchet，左尾对亏损绝对值建模）：
    $$G(x) = \exp\!\left[-\left(1 + \tau\frac{x - \mu}{\sigma}\right)^{-1/\tau}\right], \qquad \text{MD}(p) = \mu + \frac{\sigma}{\tau}\left[\big(-\ln(1 - p)\big)^{-\tau} - 1\right]$$
    （当 $\tau \to 0$ 时连续退化为 Gumbel 极限：$\text{MD}_{\text{Gumbel}}(p) = \mu - \sigma \ln(-\ln(1 - p))$）。
  - **统计口径澄清**：Table 2–3 中的 $p$ 是**整个分块监测窗口内**发生至少一次强平的概率（5/30/60 分钟抽样用 8/24/48 小时块；8/24 小时抽样用 5/10 天块），而 Table 3 括号内正态对照值按单期积分计算；但即便手动拉齐多期口径（如 10 天 $p=0.01 \approx$ 单日 $p=0.001$，正态 14.86% vs GEV 32.56%），**正态模型依然低估最优保证金超过 54%（至少低估一半以上）**！

- **实证 10.2（BitMEX 2017–2021 跨频率 GEV 最优保证金与反向多头双重绞杀，Tables 2–3）** `[实证统计规律]` `[Doc09-LiqGEV, p.1, 7–9, 19–20]`

| 监测窗口与持仓方向 | 反向永续 $\tau$ (SE) | 反向永续 $p=0.1 / 0.05 / 0.01 / 0.001$ 最优保证金 (%) | 对应正态假设 (%) | 标准线性期货 $p=0.01 / 0.001$ (%) |
| :--- | :---: | :---: | :---: | :---: |
| **8h 空头（Short）** | — | 7.26 / 9.20 / **14.76** / **26.34** | (3.24 / 4.17 / 5.92 / 7.88) | 17.12 / 32.95 |
| **8h 多头（Long）** | — | 8.36 / 11.30 / **21.05** / **46.98** | (3.34 / 4.27 / 6.02 / 7.99) | 17.71 / 35.93 |
| **1d 空头（Short）** | `0.1424` (0.0713) | 11.14 / 13.82 / **21.01**（~5x） / **34.50** | (5.96 / 7.69 / 10.94 / 14.58) | 26.29 / 48.19 |
| **1d 多头（Long）** | **`0.3102`** (0.0811) | 12.98 / 17.55 / **32.56**（~3x） / **72.10**（<1.4x） | (6.24 / 7.97 / 11.22 / 14.86) | 24.78 / 47.11 |
| **1d 池化统一（Common）** | `0.2255` (0.0511) | 12.07 / 15.61 / **26.10** / **49.39** | — | 25.03 / 42.91 |

  - **三大核心风险结论**：（1）全频率均为厚尾 Fréchet，频率越高尾部越厚（5min $\tau = 0.38\text{--}0.45$）；（2）1d 反向永续多头 $\tau$（`0.3102`）为空头（`0.1424`）的 **2.18 倍**，要将日度强平概率控制在 1%，交易所须将 100x（1% 保证金）收紧至**多头 ~33%（3x）、空头 ~20%（5x）**；（3）线性 USDT 永续应参照标准期货 $\Delta F$ 列，多空基本对称（1d $p=0.01$：多 24.78% vs 空 26.29%）。

### 10.2 强平瀑布级联与历史极端危机复盘

- **实证 10.3（高投机生态与强平瀑布突破 100% 存量 OI）** `[实证统计规律]` `[Doc09-LiqGEV, p.2–3, 9–10, 21 Table 4; Doc07-PerpFund, p.4–5, 10–12, 43, 46, 82; Doc04-Kelly, p.29]`
  - **投机与强平基准（BitMEX 2020-01 至 2021-02，372 天）**：投机指数 $\text{SI} = \text{Volume}/\text{OI}$ 均值 **3.75**（峰值 **18.42**），是标普 500 期货（**0.15**）的 **25 倍**（日经 0.21、DAX 0.45）；日均强平额多头 **\$2,014 万（占 OI 3.51%）**、空头 **\$1,017 万（占 OI 1.89%）**；按日内 0:00 UTC 开盘建仓假设反推（Eq. 4.3：$L_{\text{long}} = -\frac{1+r_d^{\min}}{r_d^{\min}},\; L_{\text{short}} = \frac{1+r_d^{\max}}{r_d^{\max}}$，注：会高估隔夜低杠杆累计浮亏爆仓者），被强平者平均隐含最小杠杆高达 **58.13x（多）/ 59.94x（空）**！
  - **2020 年 3 月 12 日“黑色星期四”级联瀑布**：BTC 单日暴跌 **50%**（30 日年化波动率飙至 **167.24%**，近 2008 标普峰值 89.53% 两倍），BitMEX 多头单日爆仓 **\$8.43 亿**，**单日强平占存量未平仓合约高达 169.39%**（多头高杠杆市价强平砸穿订单簿 $\to$ 触发次级 30x/20x/10x 连环爆仓 + 抄底多头反复被爆），当日有效价差暴增 10 倍至 5.95 bps，并直接导致 BitMEX 丧失永续市场流动性霸主地位（2020-06-01 暴涨 10%+ 亦引爆 \$1.33 亿空头强平）。
  - **其他重大实证危机镜鉴**：1987-10-19 美股单日 $-23\%$ 跳空；2021 末–2022 初 Alameda & 3AC 因永续套利收窄转向无对冲方向敞口致破产；2022-11 FTX 破产违约打破套利安全前提；2025-10 闪崩 Hyperliquid 链上大规模清算。

### 10.3 交易者终极“生死护栏”工程清单

- **清单 10.4（基于全 11 份资料提炼的七条实盘风控铁律）** `[实战经验法则]` `[Doc04-Kelly; Doc06-VolTgt; Doc07-PerpFund; Doc09-LiqGEV; Doc10-HL; Doc11-Bybit]`
  1. **硬杠杆天花板（GEV 定锚）**：加密永续绝不碰 20x–100x 死亡区间；参考 1d GEV $p=0.01$ 基准（多 3x / 空 5x），综合账户净杠杆保持低倍并留足应对 50% 单日闪崩的跳空冗余。
  2. **分数凯利 + 波动率目标化动态降级**：仓位上限锁死在 $\le 0.5 f_e^*$（防估计误差掉入负增长破产区），叠加 24h 滞后 EWMA 波动率缩放，在波动飙升初期自动砍仓减压；对非风险资产配合趋势叠加（Trend Overlay）防低波慢跌陷阱。
  3. **主动设 `Reduce Only` 止损，严禁等待系统强平**：既可避免落入 Hyperliquid $\frac{2}{3}\text{MM}$ 兜底强平没收全部剩余维持保证金、大仓位 30 秒冷却期转 100% 全额砸盘，也能避免 Bybit IOC 阶梯强平打穿破产价。
  4. **警惕 5 大隐形失血与架构盲区**：
     - Bybit 资金费触顶静默切 **1 小时**（失血放大 8 倍）及 Hyperliquid 高达 **0.5%/h** 封顶；
     - 跨所 Delta 中性策略中，高杠杆盈利腿被 **ADL 强行按上一标记价砍仓**导致单边裸奔；
     - 稳定币脱锚引发的 Hyperliquid **USDC/USDT Quanto 基差风险**；
     - 全网闪崩时现货指数异常导致 Bybit **Mark Price 退化为本地 LTP**（防插针熔断失效），以及 Hyperliquid 3 秒预言机更新延迟；
     - **Bybit 平台调参 10 天缓冲期**（Account MMR $\ge 75\%$ 时 Bot 静默拒单、第 10 天跳崖强平）与**浏览器客户端 Chase 订单离线断链**风险。
  5. **套利策略必须预留重尾持仓与山寨币中期浮亏缓冲**：高费率 BTC 套利 p99 持仓达 **30 天**（ETH 最长 44–64 天），DOGE 零成本套利最大回撤达 **$-13.90\%$**；务必使用统一/组合保证金减少分户强平概率，且绝不把交易资金暴露在存在偿付疑云的单一平台。
  6. **执行保护**：大单拆分优先使用带滑点硬顶（如 Hyperliquid TWAP 3% 滑点上限 + 随机化 $\pm 20\%$）与限价 `Post Only`（防意外穿盘多付 2.75 倍 Taker 费）。
  7. **事前统计门禁（拒绝伪策略上线）**：任何策略实盘注资前必须同时跨过 **PSR / MinTRL**（非正态修正）、**DSR / MinBTL**（披露真实试验次数 $N$）与 **CSCV / PBO + 随机占优 SD2** 审验，严防高估夏普诱发过度加杠杆。

---

## 第 11 节：互动模拟器数学规格书（Math Engine Reference Spec）

> **致 Stage 3 工程实现与 `vitest` 单测**：本节为全部 10 课互动网页模拟器定义**零歧义纯函数数学规格、合法参数定义域、奇异点保护及经一手资料与数值程序双重核验通过的标准算例（Benchmark Test Cases）**。所有计算必须落地至 `web/src/courses/quant-intuition/math/`，严禁 UI 硬编码假曲线。

### Sim 1（第 1 课）：胜率、赔率与复利破产引擎 (`expectancyKelly.ts`)
- **核心公式**：
  1. 双边不对称单期期望对数增长率（域：$p\in(0,1), q=1-p, a>0, b>0, f\in[0, 1/a)$）：
     $$g(f) = p\ln(1 + bf) + q\ln(1 - af), \qquad m_{\text{arith}} = bp - aq$$
  2. 精确凯利最优比例（若 $m_{\text{arith}} \le 0$ 返回 $0$）：$f^* = \frac{bp - aq}{ab} = \frac{p}{a} - \frac{q}{b}$；临界破产比例 $f_c \in (f^*, 1/a)$ 用二分法求 $g(f_c) = 0$（容差 $10^{-9}$）。
  3. 1:1 赔率单步对数方差：$s^2 = pq\left(\ln\frac{1+f}{1-f}\right)^2$；$n$ 步内首达目标 $C>1$ 近似概率（Tucker Eq. 3.1）：$\alpha = -\frac{g\sqrt{n}}{s}, \beta = \frac{\ln C}{s\sqrt{n}}, P_{\text{hit}} = \Phi(-\alpha-\beta) + C^{2g/s^2}\Phi(\alpha-\beta)$（注：因 $a = -g/s^2, b=\ln C \implies -2ab = \frac{2g\ln C}{s^2} \implies e^{-2ab} = C^{2g/s^2}$，但需注意当 $g > 0$ 且 $C^{2g/s^2}$ 很大而 $\Phi(\alpha-\beta)$ 极小时，使用对数空间 `Math.exp(2*g*Math.log(C)/s2 + logNormCdf(alpha - beta))` 避免 `Infinity * 0 = NaN`！）；终端达标概率 $P_{\text{term}} = \Phi(-\alpha-\beta)$；期望翻倍步数 $n_{\text{double}} = \ln 2 / g(f)$。
- **一手基准单测（Vitest Benchmarks）**：
  - `Doc04 Ex 2.1`：`p=0.53, a=1, b=1` $\implies$ `f* = 0.06`, `fc = 0.11973` ($\pm 10^{-4}$), `g(f*) = 0.001801` ($\pm 10^{-6}$), `n_double = 384.85` ($\approx 385$)。
  - `Doc04 Ex 3.1/3.2`：`p=0.51, a=1, b=1, n=10000, C=2` $\implies$ `f=0.0117`: `P_hit ≈ 0.9142, P_term ≈ 0.7947`; `f=0.02`: `P_hit ≈ 0.9214, P_term ≈ 0.7433`。
  - `Doc04 Ex 3.4`：`p=0.51, n=10000` $\implies$ `P(G <= 0) = Φ(-g*sqrt(n)/s)`: `f=0.01 -> 0.0668` (6.7%), `f=0.02 -> 0.1587` (15.9%), `f=0.03 -> 0.3085` (30.9%)。
  - **守恒与单调性测试**：对 $f \in (0, f^*)$，$g(f)$ 严格递增；对 $f \in (f^*, 1/a)$，$g(f)$ 严格递减且 $g(f_c) = 0$。

### Sim 2（第 2 课）：回撤非对称、波动率拖累与水下时长引擎 (`drawdownDrag.ts`)
- **核心公式**：
  1. 回撤回本涨幅：$R_{\text{rec}}(d) = \frac{d}{1-d}$ ($d \in [0, 1)$)。
  2. 连续扩散波动率拖累：$g_\infty(f) = r + f(m - r) - \frac{1}{2}s^2 f^2$，拖累项 $= -\frac{1}{2}s^2 f^2$，$f^* = (m-r)/s^2$。
  3. 永续回撤触达概率与双吸收壁概率（$g_\infty > 0, x\in(0,1), y>1$）：$a = \frac{2g_\infty}{s^2 f^2}$（$r=0, f=cf^* \implies a = 2/c - 1$），$P(\text{hit } x) = x^a$，$P(y \text{ before } x) = \frac{1 - x^a}{1 - (x/y)^a}$。
  4. $k\sigma$ 不亏本等待时间：$t_k = \frac{k^2 s^2 f^2}{g_\infty^2}$；典型水下回撤时长（年）：$\tau_{\text{DD}} = \frac{1}{S^2}$ ($S > 0$)。
- **一手基准单测（Vitest Benchmarks）**：
  - `Doc04 §7.4` ($r=0$)：全凯利 $c=1 \implies P(\text{halve})=0.50, P(\text{2x before 0.5x})=2/3$；半凯利 $c=0.5 \implies P(\text{halve})=0.125, P(\text{2x before 0.5x})=8/9$, 增长率保留比 `0.75`。
  - `Doc04 Ex 7.1` ($r=0, g(f^*)=0.10, k=2$)：全凯利 $t_2 = 80$ 年 ($t g_\infty = 8$)；固定底层 $(m,s)$ 下半凯利 $t_2 = 35.56$ 年 ($t g_\infty = 8/3$)。
  - `Doc08 §4.3`：$S = 0.7 \implies \tau_{\text{DD}} = 1/0.49 = 2.0408$ 年。

### Sim 3（第 3 课）：永续合约阶梯保证金、强平价与防插针引擎 (`perpetualLiquidation.ts`)
- **核心公式**：
  1. 连续分段维持保证金：给定档位数组 `tiers = [{ lowerBound, maxLev }]`，$\text{MMR}_n = \frac{1}{2 L_{\max,n}}$，$\text{MD}_0 = 0,\; \text{MD}_n = \text{MD}_{n-1} + B_n(\text{MMR}_n - \text{MMR}_{n-1})$，$\text{MM}(V) = V \cdot \text{MMR}_n - \text{MD}_n$。
  2. Hyperliquid 统一强平价（`side ∈ {+1, -1}`）：$P_{\text{liq}} = P - \text{side}\cdot \frac{\text{margin\_available}}{Q(1 - l\cdot \text{side})}$（跨档迭代求不动点档位 $l$）。
  3. Bybit UTA 逐仓线性强平价（`Long` / `Short`）：见模块 3 公式 3.6；Bybit 反向强平价（`Long` / `Short`）：见模块 3 公式 3.6（分母 $\le 0$ 时空头返回 `Infinity`）。
  4. Mark Price 三元中位数：$\operatorname{median}(P_1, P_2, P_3)$（验证极端单所盘口插针被剔除）。
- **一手基准单测（Vitest Benchmarks）**：
  - `Doc10 HL BTC Tier`：在边界 $V = 150{,}000{,}000$ 两侧左/右极限精确相等 $= 1{,}875{,}000$ USDC（$\text{MD}_1 = 1{,}875{,}000$），证明严格连续。
  - `Doc11 Bybit USDT Long`：`Q=1, P_entry=40000, L=50, M_extra=3000, MMR=0.005, f_taker=0.00055, MD=0` $\implies P_{\text{liq}} = \mathbf{36{,}380.25}$ ($\pm 0.01$)。
  - `Doc11 Bybit Inverse Short`：`Q=30000, P_entry=60000, L=10, M_extra=0, MMR=0.005, MD=0` $\implies P_{\text{liq}} = \mathbf{66{,}333.33}$ ($\pm 0.01$)。
  - `Doc11/Doc09 Inverse 1x Symmetry Break`：`L=1, M_extra=0, MMR=0.005, MD=0` $\implies$ Short `P_liq = Infinity`，Long `P_liq = 0.5025 * P_entry`。
  - `Doc10 Cross Leverage Invariance`：保持 `account_value` 不变，将全仓设定杠杆从 `5x` 调到 `40x`，`liq_price` 严格不变（差值 `0`）。

### Sim 4（第 4 课）：交易摩擦、Binance Clamp 资金费率与套利边界引擎 (`frictionFunding.ts`)
- **核心公式**：
  1. Binance / HL Clamp 资金费率：$F_{8\text{h}} = P + \operatorname{clamp}(I - P, -\gamma, \gamma)$（默认 $I=0.0001, \gamma=0.0005$；HL 1h 结算 $F_{1\text{h}} = \operatorname{clamp}(F_{8\text{h}}/8, -0.005, 0.005)$；Binance 外层 $\le 25\times$ 封顶 $\pm 0.03$）。
  2. Binance 无套利价格（Eq. 8–9，年化 $\kappa=1095, \gamma=0.5475, \iota=0.1095$）与带成本无套利阈值 $\rho_{\text{band}} = \pm (\kappa + \operatorname{sgn}(\iota - r)\gamma - r)c \approx \pm \kappa c$，其中往返全成本 $c_t = 2(c_S + s_S/2) + 2(c_F + s_F/2)$。
  3. 年化换手成本（Harvey Eq.）：$\text{Cost}_{\text{ann}} = 2 \cdot c \cdot \overline{E} \cdot \text{Turnover}$。
  4. 折线套利容量价格冲击（Eq. 73 / 76）：$\rho(\theta) = \frac{\theta + \Lambda k}{\eta + \Lambda}$（若 $\theta < \theta^*$）else $\frac{\theta - W/m}{\eta}$，拐点 $\theta^* = \eta k + (1 + \eta/\Lambda)(W/m)$。
- **一手基准单测（Vitest Benchmarks）**：
  - `Doc10 HL Official Funding`：`I=0.0001, impact_bid=10100, oracle=10000` $\implies P = 0.01, F_{8\text{h}} = \mathbf{0.0095}\ (0.95\%), F_{1\text{h}} = \mathbf{0.0011875}\ (0.11875\%)$，10 BTC 资金费为 **\$118.75**。
  - `Doc07 Clamp Deadband`：任意 $P \in [-0.0004, +0.0006]$ $\implies F_{8\text{h}} \equiv 0.0001$（严格常数）。
  - `Doc07 Table 3 Cost Bands` ($\kappa = 1095$)：Low `c = 0.000486 -> ±53.22%`（表 `±53.2%`）；Medium `c = 0.001044 -> ±114.32%`（表 `±114.3%`）；High `c = 0.001638 -> ±179.36%`（表 `±179.4%`）。
  - `Doc06 fn.16`：`c=0.0001, E=0.71, Turnover=4.66` $\implies \text{Cost}_{\text{ann}} = 0.0006617$ (`0.066%`)。

### Sim 5（第 5 课）：非正态夏普体检、PSR 与 MinTRL 引擎 (`psrMinTrl.ts`)
- **核心公式**（**强制参数约定**：`sr`, `srRef` 为**非年化单期**；`kurtosis` 为**原始峰度**，正态 $= 3$；验证根号下 $> 0$ 且遵循皮尔逊界 $\gamma_4 \ge \gamma_3^2 + 1$）：
  1. 标准误：$\hat{\sigma}_{\widehat{SR}} = \sqrt{\frac{1 - \gamma_3 \widehat{SR} + \frac{\gamma_4 - 1}{4}\widehat{SR}^2}{n - 1}}$（$n > 1$）。
  2. $\widehat{PSR}(SR^*) = \Phi\!\left(\frac{\widehat{SR} - SR^*}{\hat{\sigma}_{\widehat{SR}}}\right)$；$\text{MinTRL}(SR^*, \alpha) = 1 + \left[1 - \gamma_3 \widehat{SR} + \frac{\gamma_4 - 1}{4}\widehat{SR}^2\right]\left(\frac{\Phi^{-1}(1-\alpha)}{\widehat{SR} - SR^*}\right)^2$（需 $\widehat{SR} > SR^*$，并标注 CLT $n > 30$ 提示）。
  3. 两高斯混合精确四阶矩（Eqs. 21–31）：由 $(\mu_1,\mu_2,\sigma_1,\sigma_2,p)$ 闭式计算混合均值、方差、偏度、原始峰度与 SR。
- **一手基准单测（Vitest Benchmarks）**：
  - `Doc05 §3 Hedge Fund`：`sr_m = 0.458` $\implies$ `n=24, (0, 3): PSR(0)=0.9817` (`0.982`); `n=24, (-2.448, 10.164): PSR(0)=0.9134` (`0.913`); `n=36, (-2.448, 10.164): PSR(0)=0.9535` (`0.953`)。
  - `Doc05 §5/A.3 MinTRL` (`SR_ann=2, SR*_ann=1, alpha=0.05`)：日频正态 (`q=252`): `2.731 yrs`；周频正态 (`q=52`): `2.829 yrs`；月频正态 (`q=12`): `3.240 yrs`；月频 HFR (`q=12, skew=-0.72, kurt=5.78`): **`59.895` 月 = `4.991` 年**；反代 `n=59.895` 得 `PSR = 0.9500`！
  - `Doc05 Fig 2(a) Black Swan Mixture`：`(-5, 1.05, 5, 0.05, p=0.015)` $\implies$ 精确混合 `SR ≈ 1.00`，但强烈负偏厚尾。

### Sim 6（第 6 课）：多重检验、DSR、MinBTL 与记忆反噬引擎 (`dsrMinBtl.ts`)
- **核心公式**：
  1. 标准正态极值期望（$\gamma = 0.5772156649$）：若 $N \le 1$ 返回 `0`；否则 $E[\max_N] = (1-\gamma)\Phi^{-1}(1 - 1/N) + \gamma\Phi^{-1}(1 - 1/(Ne))$，解析上界 $\sqrt{2\ln N}$。
  2. $\widehat{SR}_0 = \sqrt{V_{\text{period}}} \cdot E[\max_N]$（注意 $V_{\text{period}} = V_{\text{ann}}/q$），$\widehat{DSR} = \widehat{PSR}(\widehat{SR}_0)$；有效独立试验数 $\widehat{N} = \hat{\rho} + (1 - \hat{\rho})M$（$\hat{\rho} \in [0, 1]$）。
  3. $\text{MinBTL}(N, \overline{E}) = \left(\frac{E[\max_N]}{\overline{E}}\right)^2$（年）；AR(1) 半衰期 $\tau = -\frac{\ln 2}{\ln \varphi}$（$\varphi \in (0, 1)$）。
  4. 记忆效应 IS/OOS 对照生成器（可设确定性 PRNG 种子）：模式 A（无记忆随机游走）、模式 B（全局去均值 Eq. 6.1）、模式 C（AR(1) Eq. 6.4）。
- **一手基准单测（Vitest Benchmarks）**：
  - `Doc01 Treasury Auction`：`SR_ann=2.5, V_ann=0.5, q=250, T=1250` $\implies$ `N=100, (-3, 10)`: `SR0 = 0.1132` (`ann 1.7894`), **`DSR = 0.9004`**；`N=46, (-3, 10)`: **`DSR = 0.9505`**；`N=88, (0, 3)`: **`DSR = 0.9505`**。
  - `Doc03 MinBTL (E_max = 1)`：`N=7 -> 1.923 yrs`, `N=10 -> E_max_1yr = 1.5746`, `N=45 -> 4.998 yrs`, `N=100 -> 6.404 yrs`, `N=1000 -> 10.596 yrs`；全部严格小于 $2\ln N$。
  - `Doc03 Prop 6.2`：`phi = 0.995 -> halfLife = 138.28`。

### Sim 7（第 7 课）：CSCV 组合对称交叉验证与 PBO 诊断引擎 (`cscvPbo.ts`)
- **核心公式**：
  - 输入矩阵 `M[T][N]` 与偶数分区数 `S`（前端交互常用 `S=8` 即 70 组或 `S=10` 即 252 组实时响应，后台验证支持 `S=16` 即 12,870 组）；递归/迭代生成全部 $\binom{S}{S/2}$ 组合；每组拼接 $J, \bar{J}$，计算各列夏普（或其他指标），选 IS 最大值索引 $n^*$，算 OOS 升序排名 $\bar{r}_{n^*}^c \in \{1,\dots,N\}$（平局取平均秩），得 $\bar{\omega}_c = \bar{r}_{n^*}^c / (N+1)$、$\lambda_c = \ln(\bar{\omega}_c/(1-\bar{\omega}_c))$。
  - 输出：`PBO = count(lambda_c < 0) / K`（注：可同时报告 `<= 0` 边界）、OOS 亏损率 `count(R_oos_n* < 0) / K`、OLS 衰减斜率 $\beta$ 与截距 $\alpha$、以及 SD1/SD2 数值积分曲线 `SD2[x]`。
- **一手基准单测（Vitest Benchmarks）**：
  - 组合数精确性：`comb(4,2) = 6`, `comb(12,6) = 924`, **`comb(16,8) = 12870`**（严防 `12780` 笔误！）。
  - 对称恒等性：所有组合中 IS 绩效多重集与 OOS 绩效多重集严格全等；确定性可复现（同输入零随机方差）。
  - 极端校验：纯噪声 i.i.d. 矩阵（$N \ge 20$）$\implies \text{PBO} \approx 0.50 \pm 0.15$ 且无随机占优；强主导单策略矩阵（某列均值显著碾压其余）$\implies \text{PBO} < 0.05$ 且 `SD2 >= 0` 全程成立。

### Sim 8（第 8 课）：凯利估计误差、多资产凯利与波动率目标缩放引擎 (`sizingVolTarget.ts`)
- **核心公式**：
  1. 估计误差惩罚曲面（单位 $m_e^2 / (2s^2)$）：给定真实/估计漂移比 $\alpha_m = m_t / m_e$ 与下注倍数 $c = f / f_e^*$，标准化对数增长率 $g_{\text{norm}}(c; \alpha_m) = 2\alpha_m c - c^2$（验证：在 $c = \alpha_m$ 处取最大值 $\alpha_m^2$，在 $c > 2\alpha_m$ 处转负破产！）。
  2. 带借贷利差的单资产凯利：若 $m - r \le s^2$（无需借钱）则 $f^* = (m-r)/s^2$；若 $m - r_b > s^2$（需借钱）则 $f^* = (m - r_b)/s^2$；若 $r < m - s^2 \le r_b$ 则最优钉在 $f^* = 1$（不借不贷拐点！）。
  3. 双资产连续凯利：$F^* = C^{-1}(M - R)$，当 $|\det C| < 10^{-10}$ 时显式报错/正则化（防止 BRK.A/BRK.B 共线性崩溃），支持 L1 杠杆投影 $\sum |f_i| \le 1/q$。
  4. 波动率目标缩放：零均值 EWMA 方差 $\sigma_t^2 = \lambda \sigma_{t-1}^2 + (1-\lambda) r_t^2$（半衰期 $\text{HL}$ 对应 $\lambda = 2^{-1/\text{HL}}$），严格以 **`t-2` 滞后**缩放仓位 $w_t = \min(w_{\max}, \sigma_{\text{target}} / \sigma_{t-2})$，输出实现波动率、Vol of Vol（滚动 1 年波动的标准差）、夏普、5% Mean Shortfall（CVaR）与年化换手。
- **一手基准单测（Vitest Benchmarks）**：
  - `Doc04 §7.3 Fig 5`：$\alpha_m = 0.5 \implies g_{\text{norm}}(0.5) = +0.25,\; g_{\text{norm}}(1.0) = 0,\; g_{\text{norm}}(1.5) = -0.75$。
  - `Doc04 Ex 7.2 S&P 500`：`m=0.11, s=0.15, r=0.06` $\implies f^* = 2.2222, g_\infty = 0.115556$；`r_b = 0.08` $\implies f^* = 1.3333, g_\infty = 0.1000$；无杠杆 `f=1` $\implies g_\infty = 0.09875$。
  - `Doc04 Ex 6.1/6.2`：双独立等优势硬币 `m=0.1` $\implies f^* = 0.1 / 1.01 = 0.09901$；完全正相关 `f* = 0.05`。
  - **无前视单测**：扰动 $r_t$ 或 $r_{t-1}$ 的数值，当日缩放权重 $w_t$ 必须严格保持不变（依赖 $\le t-2$）。

### Sim 9（第 9 课）：趋势饱和、协整半衰期与多策略组合引擎 (`trendDiversification.ts`)
- **核心公式**：
  1. CFM 趋势信号 Eq. (1)–(2) 与非线性饱和函数 Eq. (3)：$\Delta(s) = a + b\, s^* \tanh(s / s^*)$（基准 $a=0.02, b=0.075, s^*=0.89$）。
  2. 协整基差 AR(1) 均值回归模拟：$b_t = \mu_b + \varphi(b_{t-1} - \mu_b) + \varepsilon_t$，半衰期 $\tau = -\ln 2 / \ln \varphi$（对应 BTC 1.68h $\leftrightarrow \varphi = 0.662$，DOGE 9.53h $\leftrightarrow \varphi = 0.930$）。
  3. 多策略组合夏普与方差引擎：一般权重 $SR_p = \frac{w^T \mu}{\sqrt{w^T \Sigma w}}$；等权等波 $K$ 策略简化式 $SR_p = SR_1 \sqrt{\frac{K}{1 + (K-1)\bar{\rho}}}$（域：$\bar{\rho} > -\frac{1}{K-1}$）。
- **一手基准单测（Vitest Benchmarks）**：
  - `Doc08 Eq. 3`：`s=0 -> 0.02`; `s -> +∞ -> 0.02 + 0.075*0.89 = 0.08675`; 原点导数 `b = 0.075`。
  - `Doc07 Table C.4`：$\varphi = 2^{-1/1.68} = 0.6619 \implies \tau = 1.68$ 小时；$\varphi = 2^{-1/9.53} = 0.9299 \implies \tau = 9.53$ 小时。
  - 分散化守恒测试：$K=4, \bar{\rho}=0, SR_1=0.40 \implies SR_p = \mathbf{0.80}$；$\bar{\rho}=1 \implies SR_p = 0.40$；$K$ 增大且 $\bar{\rho} \ge 0$ 时 $SR_p$ 严格单调递增并渐近封顶于 $SR_1 / \sqrt{\bar{\rho}}$（若 $\bar{\rho} > 0$）。

### Sim 10（第 10 课）：GEV 极值保证金、正态对照与强平瀑布引擎 (`evtMarginCascade.ts`)
- **核心公式**：
  1. Coles Fréchet GEV 最优保证金（域：$\sigma > 0, p \in (0, 1)$）：
     $$\text{MD}_{\text{GEV}}(p) = \begin{cases} \mu + \dfrac{\sigma}{\tau}\left[\big(-\ln(1 - p)\big)^{-\tau} - 1\right], & |\tau| > 10^{-8} \\[8pt] \mu - \sigma \ln\big(-\ln(1 - p)\big), & |\tau| \le 10^{-8} \text{ (Gumbel)} \end{cases}$$
     对应最高安全杠杆 $L_{\max}^{\text{safe}} = 100 / \text{MD}_{\text{GEV}}(p)$（百分比口径）。
  2. 正态 VaR 对照（同时支持单期 $p$ 与 $n$ 期分块对齐 $p_{\text{1-period}} = 1 - (1 - p)^{1/n}$）：$\text{MD}_{\text{norm}} = -\mu_{\text{ret}} + \sigma_{\text{ret}} \Phi^{-1}(1 - p_{\text{eff}})$（多头）。
  3. 反向永续日内最小爆仓杠杆（Eq. 4.3）：$L_{\text{long}} = \min\!\left(100,\; -\frac{1+r_{\min}}{r_{\min}}\right)$，$L_{\text{short}} = \min\!\left(100,\; \frac{1+r_{\max}}{r_{\max}}\right)$。
  4. 强平瀑布级联仿真器：给定多头杠杆分布桶 $\{Q_j, L_j\}$ 与订单簿价格冲击系数 $\lambda_{\text{impact}}$，初始外生跌幅 $\Delta P_0$ 触发高杠杆桶强平 $\to$ 强平抛压引发二次价格冲击 $\Delta P_{k+1} = -\lambda_{\text{impact}} \sum_{\text{liq}} V_j \to$ 迭代直至无新仓位触发或价跌归零，输出总强平占 OI 比例与是否触发 ADL/兜底接管。
- **一手基准单测（Vitest Benchmarks）**：
  - `Doc09 Table 2 & 3 (1d Inverse Long)`：`mu=3.8108, sigma=2.8165, tau=0.3102` $\implies$ `p=0.1: 12.98%`, `p=0.05: 17.55%`, **`p=0.01: 32.56%`**, **`p=0.001: 72.11%`**（表 `72.10%`，四位小数舍入差 0.01%）。
  - `Doc09 Table 2 & 3 (1d Inverse Short)`：`mu=4.3345, sigma=2.5662, tau=0.1424` $\implies$ `p=0.1: 11.14%`, `p=0.05: 13.82%`, **`p=0.01: 21.01%`**, **`p=0.001: 34.50%`**（与原表精确到小数点后两位完全一致！）。
  - `Doc09 Table 2 & 3 (1d Standard Short)`：`mu=4.5184, sigma=2.8115, tau=0.2097` $\implies$ `p=0.01: 26.29%`, `p=0.001: 48.18%`（表 `48.19%`）。
  - `Doc09 Table 2 & 3 (1d Inverse Common)`：`mu=4.0740, sigma=2.7270, tau=0.2255` $\implies$ `p=0.01: 26.10%`, `p=0.001: 49.39%`（完全精确一致！）。
  - `Doc09 Eq. 4.3`：日内暴跌 $r_{\min} = -0.0164 \implies L_{\text{long}} = 59.98\text{x}$（约 60x）；日内暴跌 $-0.50 \implies L_{\text{long}} = 1.00\text{x}$（1 倍反向多头腰斩必爆）。
  - **正态低估守恒检查**：在 1d 反向多头参数下，无论是单期正态（11.22%）还是 10 天对齐正态（14.86%），均严格小于 GEV（32.56%）的一半！
