# `financial-statements-101` 缺失/未提供全本资料清单（来源诚实声明）

> 遵循 `AGENTS.md` **铁律 2（来源绝对诚实）**：以下书籍或论文由于受版权保护、付费墙限制或反爬拦截（Cloudflare / HTTP 403），**未落盘全本于 `sources/financial-statements-101/`**，因此**未被计入「已完整通读来源」**。知识底稿与课程严禁假装读过以下资料；若用户日后自行放入合法电子版（PDF / EPUB / Markdown / HTML / TXT），再执行 `uv run scripts/ingest_source.py financial-statements-101` 走 100% 逐块通读流程补充。

---

## 一、公开检索但受付费墙或 HTTP 403 拦截的目标文献

1. **Messod D. Beneish (1999)** — *The Detection of Earnings Manipulation*（*Financial Analysts Journal*, Vol. 55, No. 5, pp. 24–36, DOI: `10.2469/faj.v55.n5.2296`）
   - **未落盘原因（合法核查记录）**：
     - 出版商 Taylor & Francis / CFA Institute 页面为闭源订阅制（OpenAlex 与 Semantic Scholar 均返回 `isOpenAccess: false` / `status: CLOSED`），无合法开放获取仓储全文；
     - 学术社交平台（ResearchGate）与工作论文库（SSRN 关联研究 *Fraud Detection and Expected Returns*, SSRN ID `1998387`）均对自动化请求返回 **HTTP 403 / Cloudflare 挑战**；
     - 严格遵守铁律 2，未尝试绕过付费墙或从非官方盗版/侵权镜像站下载。
   - **建议处理**：若用户通过高校图书馆/CFA Institute 会员或 SSRN 浏览器合法下载到全文 PDF，可放入 `sources/financial-statements-101/` 后运行 `ingest_source.py` 补读。在未放入原文前，知识底稿中涉及 **Beneish M-Score** 8 因子公式与应计利润预警框架时，将严格标注为**「公开学术文献通行公式/标准财务排雷模型（原论文未通读）」**，绝不冒充已精读原论文实证细节。

---

## 二、受版权保护的领域经典著作（用户尚未投放全本）

1. **Stephen H. Penman (5th ed., McGraw-Hill)** — *Financial Statement Analysis and Security Valuation*（《财务报表分析与证券估值》）
   - **推荐原因**：将财务报表重分类（区分经营活动 vs 金融活动、NOA 净经营资产、NFO 净金融负债）、剩余收益估值模型（Residual Income / RIM）、异常盈利增长（AEG）与自由现金流折现（DCF）严密打通的学院派巅峰教材，深刻揭示会计准则变化（如研发支出费用化 vs 资本化）如何影响账面净资产与 ROE，但估值理论在正确重分类下保持等价。
   - **建议关注章节**：Part II（The Analysis of Financial Statements：Reforming Balance Sheet & Income Statement, Operating vs Financing）、Part III（Forecasting and Valuation：Residual Income & Abnormal Earnings Growth）、Part IV（Accounting Analysis & Quality of Earnings）。

2. **McKinsey & Company / Tim Koller, Marc Goedhart & David Wessels (7th ed., Wiley)** — *Valuation: Measuring and Managing the Value of Companies*（《价值评估》）
   - **推荐原因**：投行与产业界企业估值的标准工具书，核心提出**价值守恒定律（Conservation of Value）**与核心价值公式 $\text{Value} = \text{NOPLAT}_1 \times (1 - g / \text{ROIC}) / (\text{WACC} - g)$，极其清晰地拆解“高增长但 ROIC < WACC 反而在毁灭价值”的反直觉规律，并深入处理投入资本重算、商誉、并购与周期性公司估值。
   - **建议关注章节**：Ch.2（Core Principles of Value Creation）、Ch.6（Return on Invested Capital）、Ch.10–13（Reorganizing Financial Statements, Forecasting Performance, Continuing Value）、Ch.18（Using Multiples）。

3. **Howard M. Schilit, Jeremy Perler & Yoni Engelhart (4th ed., McGraw-Hill)** — *Financial Shenanigans: How to Detect Accounting Gimmicks and Fraud in Financial Reports*（《财务骗术》）
   - **推荐原因**：财务排雷与法务会计实战圣经，系统分类七大盈利操纵诡计（Earnings Manipulation Shenanigans，如提前确认收入、虚增利润、费用资本化、把正常经营成本藏到一次性项目）、三大现金流诡计（Cash Flow Shenanigans，如通过应收账款保理/供应链金融美化经营现金流 CFO、把常规资本支出伪装成投资/并购现金流）以及关键绩效指标（KPI）操纵。
   - **建议关注章节**：Part II（Earnings Manipulation Shenanigans 1–7）、Part III（Cash Flow Shenanigans 1–3）、Part IV（Key Metrics Shenanigans）。

4. **Benjamin Graham & Spencer B. Meredith (1937 / HarperBusiness)** — *The Interpretation of Financial Statements*（《财务报表解读》）
   - **推荐原因**：价值投资鼻祖格雷厄姆写给普通投资者的财务报表极简入门经典，强调资产负债表安全边际、流动比率/速动比率、营运资本（Working Capital）与账面价值（Book Value）的保守核查逻辑。
   - **建议关注章节**：资产负债表各科目（折旧、无形资产、或有负债）、流动比率与速动比率、损益表毛利率与利息保障倍数、安全边际检查清单。

5. **Warren E. Buffett（历年致股东信 / *The Essays of Warren Buffett*, ed. Lawrence A. Cunningham）**
   - **推荐原因**：阐述“所有者盈余（Owner Earnings = 净利润 + 折旧摊销 − 维持竞争地位所需的平均年度资本开支）”、经济商誉（Economic Goodwill） vs 会计商誉（Accounting Goodwill）、护城河与高 ROIC 资本配置的商业常识，提醒读者“GAAP 净利润常常会欺骗你”。
   - **建议关注主题**：1983 年信附录（Goodwill and its Amortization）、1986 年信（Owner Earnings 定义）、资本配置与股份回购的估值前提。

6. **Aswath Damodaran（出版书籍）** — *Investment Valuation*（3rd/4th ed., Wiley）/ *The Little Book of Valuation* / *Narrative and Numbers*
   - **说明**：上述商业出版图书受版权保护未纳入；但 Damodaran 教授在 NYU Stern 官网公开免费发布的**完整 MBA 估值讲义第一、二册及股权风险溢价完整长篇论文**已全部下载并纳入本次 100% 通读范围（见下表）。

---

## 三、已下载并核验通过的公开一手完整资料清单

以下 7 份 100% 合法、免费、官方机构或作者公开发布的完整文档已落盘至 `sources/financial-statements-101/public_sources/`，并通过 `file`、PyMuPDF 页数与可提取文本字符数核验（无截断、无 HTTP 错误页、无零字符扫描件）：

| 编号 | 本地文件名 | 来源与完整题名 | 官方原始 URL | 格式 / 页数 / 字符数 | `doc_id` | 分块数 |
|---|---|---|---|---|---|---|
| 01 | `openstax_principles_of_financial_accounting.pdf` | OpenStax (Rice University, CC BY-NC-SA 4.0) — *Principles of Accounting, Volume 1: Financial Accounting* | `https://assets.openstax.org/oscms-prodcms/media/documents/principles-financial-accounting_-_WEB.pdf` | PDF / 973 页（972 页有文本）/ 2,176,143 原文字符 | `public_sources_openstax_principles_of_financial_accounting_e221dc` | 112 |
| 02 | `openstax_principles_of_finance.pdf` | OpenStax (Rice University, CC BY 4.0) — *Principles of Finance* | `https://assets.openstax.org/oscms-prodcms/media/documents/principles-finance_-_WEB.pdf` | PDF / 629 页（627 页有文本）/ 1,617,802 原文字符 | `public_sources_openstax_principles_of_finance_ffc7c9` | 80 |
| 03 | `damodaran_dcf_valuation_packet1.pdf` | Aswath Damodaran (NYU Stern) — *Valuation Packet 1: Discounted Cashflow Valuation* (`valpacket1spr26.pdf`) | `https://www.stern.nyu.edu/~adamodar/pdfiles/eqnotes/valpacket1spr26.pdf` | PDF / 351 页（350 页有文本）/ 166,828 原文字符 | `public_sources_damodaran_dcf_valuation_packet1_fe55ee` | 30 |
| 04 | `damodaran_relative_valuation_packet2.pdf` | Aswath Damodaran (NYU Stern) — *Valuation Packet 2: Relative Valuation and Private Company Valuation* (`valpacket2spr26.pdf`) | `https://www.stern.nyu.edu/~adamodar/pdfiles/eqnotes/valpacket2spr26.pdf` | PDF / 178 页（178 页有文本）/ 82,938 原文字符 | `public_sources_damodaran_relative_valuation_packet2_edd23e` | 15 |
| 05 | `damodaran_equity_risk_premium.pdf` | Aswath Damodaran (NYU Stern) — *Equity Risk Premiums (ERP): Determinants, Estimation and Implications* (`ERPfull.pdf`) | `https://www.stern.nyu.edu/~adamodar/pdfiles/papers/ERPfull.pdf` | PDF / 77 页（77 页有文本）/ 172,444 原文字符 | `public_sources_damodaran_equity_risk_premium_461cc9` | 9 |
| 06 | `sec_beginners_guide_to_financial_statements.html` | U.S. SEC — *Beginners' Guide to Financial Statements* | `https://www.sec.gov/investor/pubs/begfinstmtguide.htm` | HTML / 266 提取行 / 23,242 文本字符 | `public_sources_sec_beginners_guide_to_financial_statements_4921f0` | 1 |
| 07 | `sec_how_to_read_a_10k.pdf` | U.S. SEC — *Investor Bulletin: How to Read a 10-K* | `https://www.sec.gov/files/reada10k.pdf` | PDF / 6 页（6 页有文本）/ 14,261 原文字符 | `public_sources_sec_how_to_read_a_10k_510a1a` | 1 |

**总计**：7 份完整来源，**248 个无损分块（chunks）**。
