# OpenStax《财务会计原理》精读笔记（chunk_0095：第 14.3–14.4 节实物股利、股票股利、拆股与权益结构）

> 来源：`public_sources/openstax_principles_of_financial_accounting.pdf` | 分块：`chunk_0095` | 位置：`[p.815-822]`（教材页码 `p.801-808`，`[L1-L266]`）

## 1. 核心论点与完整逻辑链

本块系统拆解除了现金股利之外的所有权益分配与股本调整工具：**实物股利（Property Dividends）**、**小比例股票股利（<25%）**、**大比例股票股利（>25%）**、**股票分割（Stock Splits）与反向拆股（Reverse Splits）**，并开启 **§14.4 比较三种企业形式的所有者权益结构与留存收益** `[p.815-822]`。

核心逻辑链条如下：
1. **现金股利分录闭环 & 实物股利（Property Dividends）**：现金股利宣布日借 `Retained Earnings` / 贷 `Cash Dividends Payable`，派息日冲销负债与现金。当公司缺现金或想保留现金时，可派发实物资产（如迪士尼发乐园门票、百威英博发啤酒或持有他公司股票），**按所派发资产的公允市价（Fair Market Value）入账** `[p.815-816]`。
2. **股票股利与拆股的根本共性——“总蛋糕不变，只是切块方式变了”**：无论是小股票股利、大股票股利还是拆股，**总资产、总负债和股东权益总额均绝对保持不变**！股东个人持股比例也完全不变，仅每股理论市价按比例摊薄（如 $1 美元糖果切成两半，每半值 $0.50，总价仍是 $1）；且股东收到股票股利时**当期无需缴所得税**（直到未来卖出时才征资本利得税） `[p.816, p.819]`。
3. **小股票股利 vs 大股票股利 vs 拆股的三层内部账务区别**：
   - **小股票股利（<25% 流通股）**：因增发规模小、不会剧烈压低股价，市场常将其视作收益分配，故按宣布日**股票市价（Market Value）**将留存收益资本化转入股本（面值进 `Common Stock`，溢价进 `APIC`） `[p.816-818]`；
   - **大股票股利（>25% 流通股）**：增发股份多、会直接拉低每股市场价格（类似拆股），故不看市价，**仅按股票面值或设定价值（Par/Stated Value）**将留存收益转入 `Common Stock` `[p.818-819]`；
   - **股票分割（Stock Split，如 4-for-1）与反向拆股（如 1-for-3）**：拆股**不做任何会计分录**（所有权益科目美元余额纹丝不动），仅做备忘录记录新股数（×4）和成比例缩减的新面值（÷4）；反向拆股（缩股）常用于抬高股价以避免被交易所摘牌退市 `[p.819-820]`。
4. **所有者权益的两大构成（§14.4）**：独资/合伙企业各自设立资本账户；而股份公司的股东权益严格分为两大支柱——**实收资本 / 投入资本（Paid-in / Contributed Capital：优先股、普通股及 APIC）**与**留存收益 / 赚得资本（Earned Capital：Retained Earnings）** `[p.822]`。

## 2. 公式、符号定义与前提假设

- **小股票股利（< 25%）会计转移金额**：
  $$\text{Retained Earnings (Debit)} = \text{New Shares} \times \text{Market Price per Share}$$
  $$\text{Common Stock Dividends Distributable (Credit)} = \text{New Shares} \times \text{Par Value}, \quad \text{APIC (Credit)} = \text{Difference}$$
- **大股票股利（> 25%）会计转移金额**：
  $$\text{Retained Earnings (Debit)} = \text{Common Stock Dividends Distributable (Credit)} = \text{New Shares} \times \text{Par Value}$$
- **股票分割（$k$-for-$1$）参数变换恒等式** `[p.819-820]`：
  $$\text{New Shares} = k \times \text{Old Shares}, \quad \text{New Par Value} = \frac{\text{Old Par Value}}{k}, \quad \text{Total Par Dollar Balance} = \text{Unchanged}$$
  $$\text{Theoretical Post-Split Price} \approx \frac{\text{Pre-Split Price}}{k}$$

## 3. 关键图表、实证数据与具体案例

- **Duratech（60,000 流通股，面值 $0.50，市价 $9）四种情景完整对比** `[p.815-820]`：
  - **实物股利（软饮料每箱市价 $3.50）**：$60,000 \times \$3.50 = \mathbf{\$210,000}$；
  - **小股票股利 5%（3,000 新股，Figure 14.9）**：借 `Retained Earnings` **$27,000**（3,000×$9）；贷 `Common Stock Dividends Distributable` **$1,500**（3,000×$0.50）；贷 `APIC` **$25,500**。流通股变为 63,000 股，**股东权益总额不变**；
  - **大股票股利 30%（18,000 新股，Figure 14.10）**：借 `Retained Earnings` **$9,000**（18,000×$0.50）；贷 `Common Stock Dividends Distributable` **$9,000**（不动用 APIC）。流通股变为 78,000 股，**股东权益总额不变**；
  - **4-for-1 拆股（拆股前股价 $24）**：股数从 60,000 增至 **240,000 股**，面值从 $0.50 降至 **$0.125**，理论股价从 $24 降至 **$6**，**无任何账面美元数字变化**。
- **三星电子（Samsung Electronics）2018 年 5 月 50-for-1 拆股现实案例** `[p.820]`：拆股前每股高达 265 万韩元（原文笔误作 2.65 won，实际为 2.65 million won / **$2,467.48**），普通散户难以企及；50 拆 1 后股价降至约 5.3 万韩元（原文笔误 0.053 won / **$49.35**），极大提升了中小投资者可及性与交易活跃度。
- **Cynadyne Your Turn 现金股利算例** `[p.821]`：发行 2,800 股、库存 400 股 $\implies$ 流通 **2,400 股**，每股 $1 股利合计 **$2,400**（5/1 宣布日入账，5/12 登记日无分录，5/25 支付日核销）。

## 4. 边界条件、局限性与常见误区

- **误区 1：以为收到股票股利或拆股后自己“暴富了”**。如文中 200 股 $10（总值 $2,000）收到 5% 股票股利变成 210 股后，每股理论价同步摊薄为 **$9.52**，总市值仍是 **$2,000** `[p.818]`。
- **误区 2：把“应付普通股待分配股利（Common Stock Dividends Distributable）”当成负债**。由于派发的是自家股票而非现金或资产，该科目在未正式过户前属于**股东权益类科目**（列在 Common Stock 下方），绝不是负债 `[p.814, p.817]`。
- **原文两处印刷笔误提示**：(1) p.816 实物股利分录说明写作“decreases ... the Cash account (credit)”，实际发放软饮料实物应贷记 **`Inventory`（存货）**而非现金 `[p.816]`；(2) p.820 三星电子股价“2.65 won / 0.053 won”漏掉了“million（百万）”量级（下文 footnote 13 链接即写明 `53000-won-each`） `[p.820]`。

## 5. 精确位置锚点

- 现金股利完整分录与实物股利（迪士尼/百威/Duratech）：`[p.815-816]`（原文 `p.801-802`）
- 小股票股利（<25%，Figure 14.9）与大股票股利（>25%，Figure 14.10）：`[p.816-819]`（原文 `p.802-805`）
- 股票分割（三星 50-for-1 案例）、反向拆股与无分录规则：`[p.819-821]`（原文 `p.805-807`）
- §14.4 所有者权益 vs 留存收益（投入资本与赚得资本，Figure 14.11）：`[p.822]`（原文 `p.808`）
