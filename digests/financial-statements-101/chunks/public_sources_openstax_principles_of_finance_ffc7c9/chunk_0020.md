# 精读笔记：chunk_0020 — 5.1–5.2 利润表层级（毛利/营业利润/净利/EBITDA）与分类资产负债表结构及局限

> 原文位置：`public_sources/openstax_principles_of_finance.pdf` | `[p.142-149]`（PDF第142–149页；书内 p.128–135）

## 1. 核心论点与完整逻辑链
本分块正式拆解上市公司四大财务报表中的前两张核心报表——**利润表（Income Statement）**与**分类资产负债表（Classified Balance Sheet）**，并以 Clear Lake Sporting Goods 和 Apple Inc. 2020 年报双轨印证：
1. **财务报表编制的严格先后顺序与利润表分层逻辑（5.1）**：四表间存在数据流向，**利润表永远最先编制**，度量“一段时期（flow over time）”的经营成果，按“核心度”由上至下逐级剥离 [p.142-144]：
   - **总销售收入（Gross Sales）$\to$ 净销售额（Net Sales）**：先扣减销售退回与折让（Sales Returns & Allowances）[p.142]。
   - **毛利润（Gross Profit）**：净销售额减去销货成本（COGS），专用于评估企业**最核心主业生产/采销环节**的赚钱能力（如制鞋、烘焙、进货转售），不含期间费用与融资税负 [p.142-143]。
   - **营业利润（Operating Income / Income from Operations）**：毛利润减去租金、水电、折旧及后台薪酬等营业费用，反映日常整体运营盈利水平，仍排除偶发利得/损失 [p.143-144]。
   - **净利润（Net Income，Bottom Line）**：营业利润扣减利息费用、偶发利得/损失与所得税，反映全部财务交易最终净影响 [p.144-145]。
   - **EBITDA**：在净利润或营业利润基础上加回利息、税项及非现金项目（折旧与摊销），作为近似衡量经营现金创造能力的常用指标 [p.145-146]。
2. **分类资产负债表的时点快照与流动性降序排列（5.2）**：反映“某一特定时点（point in time）”的资产（Assets）及对应的债权人/所有者求偿权（Liabilities + Owner's Equity）[p.146-147]。**“分类（Classified）”**是指将资产和负债分别拆为**流动（1 年内变现/到期）与非流动（1 年以上）**，并严格遵循**流动性由高到低（descending order of liquidity）**排列 [p.147-148]。
3. **资产负债表的三大固有局限**：① GAAP 采用**历史成本法**，土地与厂房增值不会反映在账面（仅以历史成本或净值列示）；② 大量项目依赖**会计估计**（坏账准备、折旧年限），估计偏差直接失真净值；③ 仅反映**单一时点快照**，报告日前后一天余额都可能剧烈变化（存隐性粉饰风险）[p.149]。

## 2. 数学公式、符号定义与前提假设
> 注：结合正文与 Figures 5.2–5.5 还原公式 5.1–5.5（Clear Lake 算例同步校验）：
- **公式 5.1 — 净销售额（Net Sales）**：$\text{Net Sales} = \text{Gross Sales} - \text{Sales Returns and Allowances}$ [p.142]
- **公式 5.2 — 毛利润与毛利率（Gross Profit & Gross Margin）**：
  $$\text{Gross Profit} = \text{Net Sales} - \text{COGS},\quad \text{Gross Margin} = \frac{\text{Gross Profit}}{\text{Net Sales}}$$ [p.142-143]
- **公式 5.3 — 营业利润（Operating Income）**：
  $$\text{Operating Income} = \text{Gross Profit} - \text{Operating Expenses}$$ [p.143]
- **公式 5.4 — 净利润（Net Income）**：
  $$\text{Net Income} = \text{Operating Income} - \text{Interest Expense} \pm \text{Gains/Losses} - \text{Income Tax Expense}$$ [p.144-145]
- **公式 5.5 — EBITDA**：
  $$\text{EBITDA} = \text{Operating Income} + \text{Depreciation} + \text{Amortization} = \text{Net Income} + \text{Interest} + \text{Taxes} + \text{Depreciation} + \text{Amortization}$$
  （本例不含无形资产摊销）[p.145-146]。
- **会计恒等式检验**：$\text{Total Assets} = \text{Total Liabilities} + \text{Total Stockholders' Equity}$ [p.146, 149]。

## 3. 关键案例、图表与实证数字
- **Clear Lake Sporting Goods 两年期对比利润表完整数字（Figures 5.2–5.5）**：
  - Gross Sales：上年 `$105,000`，当年 `$126,000`；Sales Returns & Allowances：上年 `$5,000`，当年 `$6,000` → **Net Sales**：上年 **`$100,000`**，当年 **`$120,000`**（增长 `$20,000`）[p.142, 144]。
  - COGS：上年 `$50,000`（占净销售 50%），当年 `$60,000`（占净销售 50%）→ **Gross Profit**：上年 **`$50,000`**，当年 **`$60,000`**（增长 `$10,000`）[p.142-144]。
  - Operating Expenses（当年示例：租金 `$5,500` + 水电 `$2,500` + 折旧 `$3,600` + 间接员工薪酬 `$5,400` = **`$17,000`**）→ **Operating Income**：当年 `$60,000 - $17,000 = $43,000`（上年由表推知为 `$50,000 - Operating Exp`，图中可见税前及 EBITDA 推导）[p.143-146]。
  - Interest Expense：上年 `$3,000`，当年 `$2,000`；Income Tax：上年 `$5,000`，当年 `$6,000` [p.144-145]。
- **Clear Lake 分类资产负债表核心结构（Figures 5.7–5.9）**：
  - 资产按流动性降序包含 Cash, Accounts Receivable, Inventory, Short-term Investments（流动）与 Equipment（唯一长期资产，因房屋系租赁故无 Buildings）[p.147]。
  - 负债含应付账款（Accounts Payable）、预收/未实现收入（Unearned Revenue，已收客户款但未发货，属流动负债）与长期应付票据（Notes Payable，非流动负债）[p.148]。
  - 权益分两类：投入资本（Contributed Capital，如 Common Stock）与留存利润（Earned Capital，即 Retained Earnings）[p.148-149]。
- **Apple Inc. 2020 年报真实数字（Amounts in millions）**：
  - Net Income：2018 年 `$59,531` 降至 2019 年 `$55,256`，2020 年回升；2020 年 EBITDA 达 **`$108.89` billion**（原文写作 `108.89` 并标注 `Amounts are in millions` 系笔误，应为十亿美元级或 108,890 百万）[p.146]。
  - 流动资产：2019 年 `$162,819` → 2020 年 `$143,713`；非流动资产：`$175,697` → `$180,175`；**2020 总资产 = 总负债及权益 = `$323,888 million`** [p.148-149]。
  - 流动负债：2019 年 `$105,718` → 2020 年 `$105,392`；非流动负债：`$142,310` → `$153,157` [p.148]。

## 4. 边界条件、反例与常见误区
- **不同商业模式的 COGS 与存货结构差异**：零售商（Clear Lake）的 COGS 是外购商品进货成本，存货只有“商品”；制造业（Apple）有原材料、在产品、产成品三类存货；服务业（律所、清洁公司）几乎没有商品存货，COGS 主要是直接人工与耗材 [p.142-143, 147]。
- **“Unearned Revenue（预收账款）听起来像收入，其实是负债”**：如 Clear Lake 已收顾客货款但尚未发货，在交付前属于**流动负债**，绝对不能计入利润表收入 [p.148]。
- **“销售额大涨 $20,000，盈利能力就一定变强了吗？”**：Clear Lake 当年净销售涨 $20,000，毛利涨 $10,000，做同比百分比（Common-size）检查后发现 COGS 两年均占净销售的 **50%**，说明毛利率并未实质改善，仅仅是规模同比例放大 [p.144]。
- **把资产负债表净值当成公司清算或重置市场价**：历史成本原则下，几十年前买的土地即使周边地价暴涨十倍，账面上依然纹丝不动地按原始买价列示 [p.149]。

## 5. 精确原文位置锚点
- `[p.142-146]`：5.1 利润表层级（Figures 5.2–5.5）、Clear Lake 对比数据、EBITDA 概念与 Apple 2020 净利润/EBITDA 练习。
- `[p.146-149]`：5.2 分类资产负债表、流动性排序、制造业/零售业/服务业存货差异、Apple 2020 资产负债表核对（$323,888M）及资产负债表三大局限。
