# `investing-and-allocation` 未获取来源与版权书籍诚实清单（MISSING_SOURCES）

根据项目铁律 2（来源绝对诚实），本文件如实记录两类未能完整落盘至 `sources/investing-and-allocation/` 的文献：
1. 因网站反爬（HTTP 403）、链接失效（HTTP 404）或期刊付费墙而无法自动化完整下载的公开/半公开论文与报告；
2. 受版权保护且用户尚未手动放入目录的领域经典著作。

**承诺**：课程知识底稿（`digests/investing-and-allocation/`）与网页课程严禁假装通读过下列未入库文献；凡涉及下列文献中的经典外部概念（如 Trinity Study 历史矩阵或 SPIVA 特定年份百分点），均在对应 `rigorousBasis` 与知识底稿中明确标注为“未入库外部经典文献参照（非本次全本通读来源）”或严格仅使用已入库一手报告中的实证数字。

---

## 一、尝试获取但受阻的公开论文与机构报告

| 文献名称 | 作者 / 机构 | 拟覆盖主题 | 未获取原因（真实 HTTP 状态/阻断情况） | 替代的已入库一手全文来源 |
|---|---|---|---|---|
| *Retirement Savings: Choosing a Withdrawal Rate That Is Sustainable* (1998, Trinity Study) | Philip L. Cooley, Carl M. Hubbard, Daniel T. Walz | 4% 安全提取率历史成功率矩阵 | AAII 官方 PDF (`aaii.com/files/pdf/6794_...pdf`) 返回 **HTTP 403 Forbidden**；AFCPE 1999 期刊 PDF (`afcpe.org/assets/pdf/vol1014.pdf`) 返回 **HTTP 404 Not Found** | `vanguard_safeguarding_retirement_bear_market.pdf`（2020，1926 年以来熊市提取顺序风险）、`vanguard_from_assets_to_income.pdf`（2018，固定 vs 动态提取与退休支出护栏）、`vanguard_lifecycle_investing_model.pdf`（2025） |
| *Determining Withdrawal Rates Using Historical Data* (1994) | William P. Bengen | 4% 法则（SAFEMAX）与 50–75% 股票配置起源 | *Journal of Financial Planning* 归档受出版商/反爬限制，公开网络仅见二手评述文章（非原论文全文） | 同上（Vanguard 退休提取系列三篇完整研究报告） |
| *Decision Rules and Maximum Initial Withdrawal Rates* (2006) | Jonathan T. Guyton, William J. Klinger | 动态护栏提取规则（Capital Preservation / Prosperity Rules） | 第三方镜像返回 **HTTP 403**（Cloudflare / WPEngine 安全拦截）或非 PDF 导航页 | `vanguard_from_assets_to_income.pdf`（2018，系统量化固定提取 vs 百分比提取 vs 带上下限护栏的动态提取） |
| *SPIVA U.S. / Global Scorecard*（年度完整 PDF） | S&P Dow Jones Indices | 主动基金 1/3/5/10/15 年跑输基准比例与生存偏差 | `spglobal.com/spdji/en/documents/spiva/spiva-us-year-end-2025.pdf` 返回 **HTTP 403 Access Denied**（Akamai CDN 拦截） | `sharpe_1991_arithmetic_of_active_management.html`（1991）、`vanguard_setting_record_straight_index.pdf`（2026，含多市场主动基金跑输基准与生存偏差实证数据）、`vanguard_considerations_active_fund.pdf`（2024）、`vanguard_considerations_index_fund.pdf`（2024） |
| *The Case for Low-Cost Index-Fund Investing*（旧版独立 PDF） | Vanguard Investment Strategy Group | 零和博弈、费用拖累与长期指数优势 | 旧版独立 URL 返回 **HTTP 404**（Vanguard 已将其拆分为 2024–2026 新版研究报告） | 已完整入库 Vanguard 官方最新替代研究全文：`vanguard_setting_record_straight_index.pdf`（2026）、`vanguard_considerations_index_fund.pdf`（2024）、`vanguard_principles_for_investing_success.pdf` |

---

## 二、受版权保护且尚未放入 `sources/investing-and-allocation/` 的经典著作

若日后希望进一步扩充课程底稿，可将下列书籍的合法个人电子书副本（PDF / EPUB）放入 `sources/investing-and-allocation/` 后重新执行 `ingest_source.py`：

1. **Burton G. Malkiel — *A Random Walk Down Wall Street*（《漫步华尔街》）**
   - 推荐关注章节：有效市场假说、估值泡沫史、生命周期资产配置与低成本指数投资指南。
2. **John C. Bogle — *The Little Book of Common Sense Investing*（《共同基金常识》）**
   - 推荐关注章节：Ch. 1–4（成本假说与复利被费用吞噬的算术）、Ch. 10–12（指数基金与资产配置纪律）。
3. **Jeremy J. Siegel — *Stocks for the Long Run*（《股市长线法宝》）**
   - 推荐关注章节：Ch. 1–6（1802 年以来美股/国债/黄金/现金的真实通胀后收益、均值回归与风险随期限衰减）。
4. **William J. Bernstein — *The Four Pillars of Investing*（《投资的四大支柱》）**
   - 推荐关注章节：投资理论、金融市场泡沫史、行为金融心理学与资产管理行业利益冲突。
5. **Benjamin Graham — *The Intelligent Investor*（《聪明的投资者》）**
   - 推荐关注章节：Ch. 1（投资与投机的边界）、Ch. 8（市场先生与情绪波动）、Ch. 20（安全边际）。
