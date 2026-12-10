# OpenStax《财务会计原理》精读笔记（chunk_0096：第 14.4–14.5 节留存收益、准则对比、前期调整与 EPS）

> 来源：`public_sources/openstax_principles_of_financial_accounting.pdf` | 分块：`chunk_0096` | 位置：`[p.823-829]`（教材页码 `p.809-815`，`[L1-L245]`）

## 1. 核心论点与完整逻辑链

本块聚焦公司财务报告中的两个核心枢轴：一是**留存收益（Retained Earnings）的约束、拨备、IFRS 术语对照与前期差错追溯调整（§14.4）**；二是华尔街与投资者最关注的**每股收益（Earnings Per Share, EPS，§14.5）**的分子分母口径逻辑 `[p.823-829]`。

核心逻辑链条如下：
1. **留存收益的受限与指定用途（Restrictions vs Appropriations）**：
   - 留存收益 = 累计净利润 − 累计亏损 − 已宣布股利；若跌破零则称为**留存收益赤字（Deficit）** `[p.823]`；
   - **限制（Restrictions）**：源于法律（如许多州法按库存股成本冻结等额留存收益，防止法定资本跌破零）或债务契约（保护债权人，限制分红）；
   - **拨备/指定用途（Appropriations）**：董事会自愿将部分未分配利润划为 `Appropriated Retained Earnings`（如用于未来扩建），可在附注披露或借 `Unappropriated RE` / 贷 `Appropriated RE`。**切记：拨备并没有真正把现金锁进保险柜**，对资产、负债和利润表毫无影响，只是告诉股东“这部分利润留作发展、不分红” `[p.823-824]`。
2. **US GAAP vs IFRS 在股东权益表上的分类与术语映射（Table 14.1）**：
   - US GAAP 仅分两类（投入资本 + 留存收益）；**IFRS 分三类**：股本（Share capital）、累计盈亏（Accumulated profits and losses）及**储备（Reserves，如长期资产重估增值、AFS 证券未实现损益等其他综合收益 OCI 项目）**——US GAAP 严禁使用“Reserves”一词 `[p.825]`；
   - **中小企业国际财务报告准则（IFRS for SMEs）**：核心判断标准**不是公司规模大小**，而是“不具备公共受托责任”（非上市公司，且非银行/保险等受托金融机构）；仅约 **300 页**（标准 IFRS 超 2,500 页、US GAAP 超 25,000 页）且每三年才修订一次 `[p.826]`。
3. **前期差错调整（Prior Period Adjustments）与重述（Restatement）**：过往年度已结账的算术错误或准则误用，**绝对不能直接扔进当年利润表扭曲当期盈利能力**，而必须在**税后净额**基础上直接调整**期初留存收益余额**，并在附注中充分披露（SOX 法案后美国财务重述数量先在 2005–2006 年飙升，随后下降超 **60%**） `[p.826-828]`。
4. **基本每股收益（Basic EPS，§14.5）**：GAAP 要求计算基本 EPS 必须使用**经审计的净利润（Net Income）**（不得用 NOPAT 或 EBITDA 替代），分子须减去归属优先股的股息，分母必须是**加权平均在外流通普通股股数**（按年内发行/回购的时间权重加权） `[p.828-829]`。

## 2. 公式、符号定义与前提假设

- **基本每股收益公式（Basic EPS）** `[p.829]`：
  $$\text{Basic EPS} = \frac{\text{Net Income} - \text{Preferred Dividends}}{\text{Weighted Average Common Shares Outstanding}}$$
  - *前提假设*：分子只反映归属**普通股**股东的剩余利润，因此必须扣除优先股股息；分母必须按股票全年实际流通月数（或天数）加权平均，以匹配利润表全年流量口径 `[p.829]`。
- **前期差错调整税后净额公式** `[p.827]`：
  $$\text{Net Prior Period Adjustment} = \text{Pre-tax Error} \times (1 - \text{Tax Rate})$$
- **加权平均股数示例计算（Figure 14.15）** `[p.829]`：年初 600 股（占 3/12 个月）+ 4 月 1 日增发 1,000 股后全年其余 9 个月共 1,600 股（占 9/12） $\implies 600 \times \frac{3}{12} + 1,600 \times \frac{9}{12} = 150 + 1,200 = \mathbf{1,350\text{ 股}}$。

## 3. 关键图表、实证数据与具体案例

- **Clay Corporation 系列报表实例（Figure 14.12, 14.13, 14.14）** `[p.823-828]`：
  - 3 月 3 日董事会拨备 **$12,000** 用于未来扩建；
  - 2020 年初发现上年少提折旧 **$1,000**（企业所得税率 **30%**），对应减少所得税费用 $300，**税后净额 $700** 直接调减 2020 年期初留存收益余额（同时贷记 `Accumulated Depreciation` $1,000） `[p.827-828]`。
- **Table 14.1：US GAAP vs IFRS 权益术语对照表** `[p.825-826]`：Common Stock $\leftrightarrow$ Share capital；Preferred Stock $\leftrightarrow$ Preference shares；Additional Paid-in Capital $\leftrightarrow$ **Share premium**；Retained Earnings $\leftrightarrow$ Retained/Accumulated profits；Retained Earnings Deficit $\leftrightarrow$ Accumulated losses。
- **微软（Microsoft）2018 Q1 财报超预期案例** `[p.829]`：实际 EPS 达 **$0.95/股**，大幅超出华尔街分析师一致预期的 **$0.85/股**，公告后几小时内股价大涨逾 **3%**。

## 4. 边界条件、局限性与常见误区

- **误区 1：以为“留存收益拨备（Appropriated RE）”等于把钱存进了专款专用银行账户**。拨备纯粹是留存收益内部的标签重分类，不拨付任何现金，也不影响总权益 `[p.824]`。
- **误区 2：以为把前几年的漏记费用补记在“今年利润表”里更诚实**。恰恰相反！若把上年少计的折旧塞进今年损益，会让读者误以为今年经营恶化；GAAP 强制要求通过**税后调整期初留存收益**将其与当期经营绩效隔离 `[p.827]`。
- **误区 3：以为“IFRS for SMEs”按资产或营收规模门槛划定**。SME 的真正界定是**非公开上市且非金融机构（不具公共受托责任）**，再大的非上市家族企业只要当地州会计委员会允许也能用 `[p.826]`。
- **误区 4：用年底期末普通股股数直接除净利润算 EPS**。若公司年中新发股或大额回购，不按时间加权会导致股本与全年盈利时期错配 `[p.829]`。

## 5. 精确位置锚点

- 留存收益、限制与拨备（Figure 14.12）及股东权益变动表（Figure 14.13）：`[p.823-825]`（原文 `p.809-811`）
- IFRS Connection（Reserves 分类、Table 14.1 术语表与 IFRS for SMEs）：`[p.825-826]`（原文 `p.811-812`）
- 前期差错调整（SOX 后重述下降 60%、Clay $700 税后调整，Figure 14.14）：`[p.826-828]`（原文 `p.812-814`）
- §14.5 EPS 概念、微软案例与加权平均股数（Figure 14.15）：`[p.828-829]`（原文 `p.814-815`）
