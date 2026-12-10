# OpenStax《财务会计原理》精读笔记（chunk_0106：第 16.6 节直接法、术语表、小结、选择题与习题集 A）

> 来源：`public_sources/openstax_principles_of_financial_accounting.pdf` | 分块：`chunk_0106` | 位置：`[p.906-915]`（教材页码 `p.892-901`，`[L1-L390]`）

## 1. 核心论点与完整逻辑链

本块完整推导了 **§16.6 直接法（Direct Method）编制经营活动现金流**的四大科目转换逻辑，给出第 16 章《现金流量表》术语表与分节小结，并配以 15 道选择题、15 道简答题、18 道 Exercise Set A 与 Exercise Set B 开端 `[p.906-915]`。

核心逻辑链条如下：
1. **直接法（Direct Method）的本质——将权责发生制损益逐行还原为现金收付**：不同于间接法从净利润兜圈子倒推，直接法直接计算“从客户收了多少现金”“向供应商付了多少现金”“付了多少工资和保费”，每一项都遵循同一套期初/期末流动项调节直觉 `[p.906-907]`：
   - **销售收现（Cash Collected from Customers）**：期初应收账款 + 当期销售收入 = 本期潜在最高可收现；减去期末未收回的应收账款，即等于实际收现。
   - **采购付现（Cash Paid to Suppliers for Inventory，两步法）**：第一步先由“期末存货 + 营业成本（COGS） − 期初存货”推算出**本期实际采购总额**；第二步再由“期初应付账款 + 本期采购额 − 期末应付账款”推算出**本期实际付给供应商的现金**！
   - **支付薪酬（Cash Paid for Salaries）**：期初应付薪酬 + 当期薪酬费用 − 期末应付薪酬。
   - **支付保险费（Cash Paid for Insurance）**：期末预付保险 + 当期保险费用 − 期初预付保险。
2. **直接法与间接法在三大板块的等价性与难度权衡**：两者的投资活动与筹资活动**100% 完全一致**，经营活动最终现金流净额也**100% 相等**；之所以实务中直接法用得少（且 Question 15 问为何直接法更难），是因为直接法需要逐行重建现金收付记录（尤其是存货采购须做两次调节），且 US GAAP 要求采用直接法时**仍需额外附带一份间接法调节表**，增加了企业工作量 `[p.909, p.912]`。
3. **非现金重大活动辨析（EA 1D, EA 3B, EB 1C）**：用 $38,000 应付票据直接买卡车（EA 1D）属于非现金投资/筹资活动（Neither）；而**仅宣布股利但尚未支付**（EA 3B, EB 1C）只增加负债、不发生任何现金流出，只有**实际派发现金股利**时才进入筹资现金流出 `[p.912, p.915]`。

## 2. 公式、符号定义与前提假设

- **直接法四大核心还原公式** `[p.906-907]`：
  1. $\text{Cash Collected from Customers} = \text{Sales Revenue} + \text{Beginning AR} - \text{Ending AR} = \text{Sales} - \Delta\text{AR}$；
  2. $\text{Inventory Purchases} = \text{COGS} + \text{Ending Inventory} - \text{Beginning Inventory}$，进而
     $$\text{Cash Paid for Inventory} = \text{COGS} + \Delta\text{Inventory} - \Delta\text{AP}$$
     （即 $\text{COGS} + \text{Ending Inv} - \text{Beg Inv} + \text{Beg AP} - \text{End AP}$）；
  3. $\text{Cash Paid for Salaries} = \text{Salaries Expense} + \text{Beginning Salaries Payable} - \text{Ending Salaries Payable} = \text{Salaries Expense} - \Delta\text{Salaries Payable}$；
  4. $\text{Cash Paid for Insurance} = \text{Insurance Expense} + \text{Ending Prepaid Insurance} - \text{Beginning Prepaid Insurance} = \text{Insurance Expense} + \Delta\text{Prepaid Insurance}$。

## 3. 关键图表、实证数据与具体案例

- **典型选择题标定核验（MC 1–15）** `[p.909-911]`：
  - **MC 1（辨错）**：选项 C“Net income usually equals net cash flow from operating activities”为**错误陈述**（两者因非现金费用和营运资本时间差通常并不相等！）；
  - **MC 2**：购买设备支付现金（选项 C）属于投资活动，不属于经营活动；
  - **MC 3**：现金流量表标准三段顺序必须是 **Operating, Investing, Financing（选项 B）**；
  - **MC 7–10（营运资本口诀验证）**：非现金流动资产增加 $\to$ 现金减少（MC 7 B）；流动负债增加 $\to$ 现金增加（MC 8 A）；非现金流动资产减少 $\to$ 现金增加（MC 9 A）；流动负债减少 $\to$ 现金减少（MC 10 B）；
  - **MC 11**：间接法经营现金流需做**减项**的是**出售投资利得（Gain on sale of investments，选项 A）**；
  - **MC 14（三表勾稽平衡数独）**：期初现金 $10,000 $\to$ 期末现金 $19,000（净增 **+$9,000**）：检验选项 B：$4,500 + $9,000 - $4,500 = \mathbf{+$9,000}$（匹配！选项 A 为 +3,000，选项 C 为 -9,000）；
  - **MC 15**：最能反映企业现金流柔性与灵活度的指标是**自由现金流（Free Cash Flow，选项 C）**。

## 4. 边界条件、局限性与常见误区

- **误区 1：用直接法把“COGS 直接减应付账款变化”就算完采购付现，忘记了“存货增减”这一步**。利润表里的 `COGS` 是“卖掉的货的成本”，不是“今年买进来的货”；今年新买进仓库但没卖掉的存货同样花了供应商货款，所以**必须先用期末/期初存货差把 COGS 还原为采购额，再调应付账款** `[p.906]`！
- **误区 2：误把“赊购存货（MC 2 干扰项）”或“宣布股利（EA 3B）”记成当期现金流**。宣布股利未付款（Borrowing/Note payable 买卡车未付现金）均不产生当期现金流入或流出 `[p.909, p.912]`。
- **文本抽取说明**：EA 4–EA 18 的公司财务摘要数值表在原 PDF 中为图形表格，抽取文本保留题干与计算要求 `[p.912-915]`。

## 5. 精确位置锚点

- §16.6 直接法四大项目推导公式（客户收现、采购付现、薪资付现、保险付现）：`[p.906-907]`（原文 `p.892-893`）
- 第 16 章核心术语表（Key Terms）与分节总结（Summary 16.1–16.6）：`[p.908-909]`（原文 `p.894-895`）
- 选择题（MC 1–15）与简答题（Q 1–15）：`[p.909-912]`（原文 `p.895-898`）
- Exercise Set A（EA 1–18）与 EB 1–2：`[p.912-915]`（原文 `p.898-901`）
