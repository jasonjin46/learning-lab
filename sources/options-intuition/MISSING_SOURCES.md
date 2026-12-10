# `options-intuition` 未收录 / 缺失参考资料诚实声明（Iron Rule 2）

本文件如实记录两类未纳入 `sources/options-intuition/public_sources/` 完整通读台账的资料：
1. 受版权保护、用户尚未放入本地目录的领域经典教材；
2. 在尝试合法公开检索时，因期刊付费墙、无文本扫描件或交易所反爬虫屏蔽（HTTP 403 / TLS 拦截）而无法合法获取完整可读文本的原始文献，并标明本课程实际采用哪些已完整校验的公开权威一手文献来覆盖相应数学定理与交易所规则。

---

## 一、未提供的受版权保护经典教材（User-Unprovided Copyrighted Books）

以下经典教材受版权保护且尚未放入 `sources/options-intuition/`。依据《项目宪法》铁律 2，本课程**绝不假装读过**这些书籍，也不引用未验证的二手书评或碎片摘要：

1. **Sheldon Natenberg** — *Option Volatility and Pricing: Advanced Trading Strategies and Techniques* (2nd ed., McGraw-Hill)
   - **未收录原因**：受版权保护商业出版物，本地 `sources/options-intuition/` 未提供完整电子书。
   - **建议关注章节**：波动率定价框架、希腊字母动态管理（Ch. 6–10）、偏度与跨式/宽跨式策略实战（Ch. 11–15）。
2. **John C. Hull** — *Options, Futures, and Other Derivatives* (Pearson)
   - **未收录原因**：受版权保护商业教材，本地未提供。
   - **建议关注章节**：期权无套利上下界与 Put-Call Parity（Ch. 11）、二叉树模型（Ch. 13）、Black-Scholes-Merton 推导与希腊字母（Ch. 15, 19）、波动率微笑（Ch. 20）。
3. **Nassim Nicholas Taleb** — *Dynamic Hedging: Managing Vanilla and Exotic Options* (Wiley)
   - **未收录原因**：受版权保护商业专著，本地未提供。
   - **建议关注章节**：真实市场跳跃风险、离散对冲残差、二阶希腊字母（Vanna / Volga / Charm）与卖方尾部爆仓机制。
4. **Euan Sinclair** — *Volatility Trading* / *Option Trading* (Wiley)
   - **未收录原因**：受版权保护商业专著，本地未提供。
   - **建议关注章节**：已实现波动率（RV）估算、波动率风险溢价（VRP）、仓位管理与风险控制。
5. **John C. Cox & Mark Rubinstein** — *Options Markets* (Prentice-Hall, 1985)
   - **未收录原因**：受版权保护图书；本课程已改用两位作者 1979 年完整公开原论文 `03_cox_ross_rubinstein_1979.pdf` 作为一手数学依据。
6. **Jim Gatheral** — *The Volatility Surface: A Practitioner's Guide* (Wiley, 2006)
   - **未收录原因**：受版权保护商业专著；本课程已改用 Gatheral & Jacquier 的 arXiv 完整开源论文 `11_gatheral_jacquier_svi_surfaces.pdf` 以及 Goldman Sachs 完整研究报告 `08_derman_kani_1994_volatility_smile.pdf`、`09_demeterfi_derman_1999_volatility_swaps.pdf` 作为一手数学依据。

---

## 二、受付费墙 / 反爬 / 纯扫描限制而未能合法获取的指定一手文献

| 目标文献 | 尝试过的公开 URL | 实际阻塞 / 校验失败原因 | 实际替代覆盖的已校验一手文献 |
| :--- | :--- | :--- | :--- |
| **Fischer Black & Myron Scholes (1973)**, *The Pricing of Options and Corporate Liabilities*, *Journal of Political Economy*, 81(3), pp. 637–654 | `https://www.jstor.org/stable/1831029`<br>`https://doi.org/10.1086/260062`<br>`https://www.cs.princeton.edu/courses/archive/fall09/cos323/papers/black_scholes73.pdf` | JSTOR 与 University of Chicago Press 均需付费订阅；Princeton 课程归档镜像虽返回 HTTP 200（327,231 bytes），但经 `pymupdf` 逐页核验：第 1 页为 JSTOR 版权封面（1,597 chars），**正文第 2–19 页为无 OCR 文本层的纯图像扫描件（0 extractable chars）**。依据“严禁把无文本扫描页或二手摘要冒充完整通读”标准，已剔除并删除该文件，不予入库。 | 1. `01_mit_black_scholes_risk_neutral.pdf`（MIT 18.600 完整黑箱拆解：鞅定价、风险中性概率与 BSM 闭式解推导）<br>2. `02_merton_1971_rational_option_pricing.pdf`（Merton 独立连续时间复制推导与 BSM 微分方程）<br>3. `03_cox_ross_rubinstein_1979.pdf`（CRR 连续极限收敛至 BSM 推导） |
| **Robert C. Merton (1973)**, *Theory of Rational Option Pricing*, *Bell Journal of Economics and Management Science*, 4(1), pp. 141–183（1973 期刊排版版） | `https://www.jstor.org/stable/3003143` | JSTOR 期刊排版版受访问/付费墙限制；**但**我们成功从 Internet Archive 合法获取了 Merton 同一论文的原始完整工作论文版 **MIT Sloan School of Management Working Paper No. 574-71**（`https://archive.org/details/theoryofrational00mert` -> `02_merton_1971_rational_option_pricing.pdf`，含全部 58 页打印稿正文与附录，OCR 可提取文本 89,845 chars）。为保持绝对诚实，此处注明入库的是 1971 年 MIT Sloan WP 574-71 完整原稿，而非 1973 年 JSTOR 重排版。 | `02_merton_1971_rational_option_pricing.pdf`（全本 128 扫描页 / 58 印刷正文页完整入库） |
| **CME Group 官方期权与保证金文档**（Options on Futures Exercise/Assignment, SPAN Margin） | `https://www.cmegroup.com/education/courses/introduction-to-options/files/margin-on-options.pdf`<br>`https://www.cmegroup.com/education/articles-and-reports/a-primer-on-margining-styles-for-options.html` | `cmegroup.com` 部署了 Akamai / 反自动化脚本防护，HTTP/2 请求触发 `INTERNAL_ERROR`，HTTP/1.1 请求返回 **HTTP 403** JSON 拦截页（`"This IP address is blocked due to suspected web scraping activity associated with it on this CMEgroup.com page..."`）。未绕过防护，如实记录并放弃抓取。 | 1. `06_cboe_margin_manual.pdf`（Cboe 官方 63 页完整保证金手册：策略保证金、组合保证金、价差/跨式/铁鹰规则）<br>2. `07_cboe_spx_am_settlement.pdf`（Cboe 官方 SPX 欧式现金交割与行权结算规则）<br>3. `05_deribit_options_specs.md`（Deribit 官方完整欧式期权、交割、标准/组合保证金、强平与标记价格规则） |
| **OCC 官方《标准化期权的特征与风险》(ODD)** | `https://www.theocc.com/getmedia/a151a9ae-d784-4a15-bdeb-23a029f50b70/riskstoc.pdf` | `theocc.com` 返回 TLS `SSL_ERROR_SYSCALL` / WAF **HTTP 403** 拦截页（5,172 bytes），无法通过标准自动化客户端获取。 | 同上：`06_cboe_margin_manual.pdf`、`07_cboe_spx_am_settlement.pdf`、`05_deribit_options_specs.md` |

---

## 三、已合法获取并通过严格完整性核验的一手完整资料清单

`sources/options-intuition/public_sources/` 中共入库 **11 份**完整权威 PDF / Markdown 文献（所有 PDF 均通过 `%PDF-` 文件头、页数 > 1、非空可提取文本 > 10,000 字符核验；Markdown 由官方 API / Docs 原文无损转换并核验无空壳）：

1. `01_mit_black_scholes_risk_neutral.pdf` — MIT Course 18.600 *Martingales, risk neutral probability, and Black-Scholes option pricing*（14 页，35,871 chars）
2. `02_merton_1971_rational_option_pricing.pdf` — Robert C. Merton (1971), *Theory of Rational Option Pricing*, MIT Sloan WP 574-71（128 页 / 62 有效文本与图表页，89,845 chars）
3. `03_cox_ross_rubinstein_1979.pdf` — John C. Cox, Stephen A. Ross & Mark Rubinstein (1979), *Option Pricing: A Simplified Approach*, JFE 7:229–263（35 页，77,262 chars）
4. `04_cboe_vix_methodology.pdf` — Cboe Global Markets, *Cboe Volatility Index (VIX) Mathematics Methodology*（21 页，53,197 chars）
5. `05_deribit_options_specs.md` — Deribit 官方期权合约规范、反向 vs 线性期权、交割、组合保证金、强平、标记价格、Greeks 与 DVOL 完整规则文档（2,360 行，215,174 chars）
6. `06_cboe_margin_manual.pdf` — Cboe Global Markets, *Cboe Margin Manual*（63 页，114,065 chars）
7. `07_cboe_spx_am_settlement.pdf` — Cboe Global Markets, *Settlement of Standard, A.M.-Settled S&P 500 Index Options*（6 页，12,683 chars）
8. `08_derman_kani_1994_volatility_smile.pdf` — Emanuel Derman & Iraj Kani (1994), *The Volatility Smile and Its Implied Tree*, Goldman Sachs Quantitative Strategies Research Notes（26 页，41,941 chars）
9. `09_demeterfi_derman_1999_volatility_swaps.pdf` — Kresimir Demeterfi, Emanuel Derman, Michael Kamal & Joseph Zou (1999), *More Than You Ever Wanted To Know About Volatility Swaps*, Goldman Sachs Quantitative Strategies Research Notes（57 页，97,349 chars）
10. `10_derman_kamal_discrete_hedging.pdf` — Emanuel Derman & Michael Kamal (1999), *When You Cannot Hedge Continuously: The Corrections to Black-Scholes*, Goldman Sachs Quantitative Strategies Research Notes（6 页，17,267 chars）
11. `11_gatheral_jacquier_svi_surfaces.pdf` — Jim Gatheral & Antoine Jacquier, *Arbitrage-free SVI volatility surfaces*, arXiv:1204.0646（27 页，54,658 chars）
