# `quant-intuition` 缺失/未提供全本资料清单（来源诚实声明）

> 遵循 `AGENTS.md` **铁律 2（来源绝对诚实）**：以下书籍或文档由于版权限制或当前网络环境不可达，**未落盘全本于 `sources/quant-intuition/`**，因此**未被计入「已完整通读来源」**。课程与知识底稿严禁假装读过以下资料；若用户日后自行放入合法电子版或导出完整文档，再执行 `uv run scripts/ingest_source.py quant-intuition` 走完整通读流程补充。

---

## 一、受版权保护的领域经典教材（用户尚未投放全本）

1. **Marcos López de Prado (2018)** — *Advances in Financial Machine Learning* (Wiley)
   - **推荐原因**：现代量化防过拟合、金融数据结构（Dollar/Volume Bars）、Triple-Barrier 标注、Meta-Labeling、Purged K-Fold CV 与回测统计严谨性的核心教材。
   - **当前替代锚点**：已完整下载并 100% 通读作者本人与合作者公开发表的 4 篇核心奠基论文原文（*The Sharpe Ratio Efficient Frontier* 2012、*Pseudo-Mathematics and Financial Charlatanism* 2014、*The Deflated Sharpe Ratio* 2014、*The Probability of Backtest Overfitting* 2015/2017），已完整覆盖夏普非正态修正、PSR/DSR、MinTRL、PBO/CSCV、多重检验与样本外退化等核心数理基础。
   - **建议关注章节（若日后放入）**：Ch.2（Financial Data Structures）、Ch.3（Labeling）、Ch.7（Cross-Validation in Finance）、Ch.11–14（Backtesting Dangers & Statistics）。

2. **Robert Carver (2015)** — *Systematic Trading: A Unique New Method for Designing Trading and Investing Systems* (Harriman House)
   - **推荐原因**：对波动率目标（Volatility Targeting）、预测缩放（Forecast Scaling）、多策略与多品种相关性的仓位分配（Instrument Diversification Multiplier）讲得极通俗、贴近个人/中小资金实操。
   - **当前替代锚点**：已完整下载并 100% 通读 Campbell Harvey et al. (2018) *The Impact of Volatility Targeting* 与 Lempérière et al. (2014) *Two Centuries of Trend Following* 及 Edward O. Thorp *The Kelly Criterion in Blackjack, Sports Betting, and the Stock Market*。
   - **建议关注章节（若日后放入）**：Ch.9（Position Sizing）、Ch.10（Volatility Targeting）、Ch.11（Portfolios）、Ch.14（Speed and Size / Transaction Costs）。

3. **Ernest P. Chan (2009 / 2013)** — *Quantitative Trading* / *Algorithmic Trading* (Wiley)
   - **推荐原因**：散户与独立量化交易者视角的回测工程陷阱（幸存者偏差、前视偏差、交易成本建模）、均值回归（ADF/半衰期/协整）与动量策略对比。
   - **当前替代锚点**：回测陷阱部分由 Bailey & López de Prado 系列全本论文覆盖；趋势与统计机制由 Lempérière et al. (2014) 覆盖。
   - **建议关注章节（若日后放入）**：*Quantitative Trading* Ch.3（Backtesting）、Ch.6（Money and Risk Management）；*Algorithmic Trading* Ch.2–3（Mean Reversion）、Ch.6（Momentum）。

4. **Ralph Vince / Howard Bandy** — 仓位管理、Optimal $f$ 与回撤风险相关专著
   - **推荐原因**：离散交易路径上的破产风险、回撤分布与资金曲线蒙特卡洛检验。
   - **当前替代锚点**：已由 Edward O. Thorp 全本凯利准则论文（完整覆盖离散与连续情形、半凯利、破产概率、回撤概率与增长率权衡）及 Harvey et al. (2018) 覆盖。

---

## 二、网络访问受限的官方文档（已用等价公开官方完整规范替代）

1. **Binance USDⓈ-M 永续合约官方支持中心网页（`binance.com` / `developers.binance.com` / `fapi.binance.com`）**
   - **不可达原因**：在当前执行环境下，所有 `*.binance.com` 域名经本地网络代理返回 `HTTP 503 Service Unavailable`，按合规原则不绕过网络限制，也不使用搜索结果碎片冒充读过全文。
   - **已落盘的等价完整官方规范与一手学术文献（均经 100% 全文拆块通读）**：
     - **Bybit 官方 USDT 永续合约完整规则文档**（`sources/quant-intuition/public_papers/11_bybit_official_usdt_perpetual_rules_spec.md`）：直接抓取自 `bybit.com/en/help-center/article/...`，完整包含线性 USDT 永续合约的标记价格（Mark Price）公式、资金费率（Funding Fee）公式、风险限额/分档维持保证金（Risk Limit / MMR Tiers）以及统一账户全仓/逐仓强平触发流程。
     - **Hyperliquid 官方永续合约完整机制文档**（`sources/quant-intuition/public_papers/10_hyperliquid_official_perpetual_rules_spec.md`）：直接抓取自官方 Markdown 规范端点，完整包含全仓/逐仓保证金公式、分档维持保证金（`maintenance_margin = notional * mmr - maintenance_deduction`）、强平价格精确公式、标记价格与稳健预言机指数、资金费率（含 Interest Rate + Premium Index 钳位公式）、自动减仓（ADL）与 Maker/Taker 手续费结构。文档中明确指出其保证金与强平公式与主流中心化衍生品交易所（CEX）一致。
     - **He, Manela, Ross & von Wachter (2022)** *Fundamentals of Perpetual Futures* (`arXiv:2212.06888`，全本 109 页 PDF)：直接对包括 **Binance**、Bybit、OKX、BitMEX 等在内的主流交易所永续合约资金费率、无套利边界、现货基差与保证金机制进行实证与理论建模。
     - **Deng et al. (2021)** *Liquidation, Leverage and Optimal Margin in Bitcoin Futures Markets* (`arXiv:2102.04591`，全本 21 页 PDF)：基于极值理论系统分析加密永续合约杠杆、强制平仓风险与最优保证金。
   - **后续补充方式**：若用户需要核对 Binance 某一特定日期/特定币对的最新维护保证金分档表，可将 Binance 官网对应 FAQ 页面完整另存为 `.html` / `.md` 放入 `sources/quant-intuition/` 后重新运行 `ingest_source.py`。
