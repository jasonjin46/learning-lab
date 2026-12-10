# Chunk 0043 精读笔记：`public_sources_openstax_principles_of_financial_accounting.pdf` [p.381-392]

> 来源：`public_sources/openstax_principles_of_financial_accounting.pdf` | Chunk `0043` (43/112) | 原文 PDF 页码：`p.381-392`（书内页码 p.367-378）

## 1. 核心论点与逻辑链

本块先总结利润表格式选择与毛利率指标（6.6节尾声），随后进入第6.7节附录：完整演示**定期盘存制（Periodic Inventory System）**下的商品采购与销售分录体系，并与永续盘存制形成严格对照 [p.381-392]：

1. **利润表格式决策与毛利率分析（6.6节）**：
   - 多步式利润表因详细拆解 `COGS` 与营业费用、区分主营与非主营项目，更有利于内部管理层制定定价与降本决策；不过像 Target 等大型零售上市公司也会在年报中对外披露多步式利润表 [p.381]。单步式利润表则结构紧凑，有时用于向外部投资人和债权人提供高度概括的盈利总览 [p.381]。
   - **毛利率（Gross Profit Margin Ratio）**衡量每1美元净销售额在扣除直接商品成本后，还剩多少毛利空间用来覆盖营业费用、偿还债务、向股东分红及留存再投资 [p.381]。
2. **定期盘存制下的采购记账逻辑（6.7节前半）**：
   - 在定期盘存制下，日常采购**不借记 `Merchandise Inventory`**，而是借记临时成本归集账户 `Purchases` [p.382]。
   - 与此对应，采购折扣与采购退回折让也不直接冲减 `Merchandise Inventory`，而是分别贷记独立的备抵采购账户：**`Purchase Discounts`（采购折扣）** 和 **`Purchase Returns and Allowances`（采购退回及折让）**，在期末计算净采购额（Net Purchases）和销货成本时再统一扣减 [p.383-386]。
3. **定期盘存制下的销售记账逻辑（6.7节后半）**：
   - 销售收入端（`Sales`、`Sales Discounts`、`Sales Returns and Allowances`）的日常分录**与永续盘存制完全一致** [p.387-390]。
   - 根本差异在于**成本端**：在定期盘存制下，日常发生销售或销售退回时，**完全不记录 `COGS` 和 `Merchandise Inventory` 的变动分录**，而是统一留待期末盘点后通过调整/结转分录一次性确认期末存货与本期 `COGS` [p.387, p.389-391]。

## 2. 会计公式与前提假设

- **毛利率（Gross Profit Margin Ratio）** [p.381]：
  $$\text{Gross Profit Margin Ratio} = \frac{\text{Net Sales} - \text{COGS}}{\text{Net Sales}} = \frac{\text{Gross Margin}}{\text{Net Sales}}$$
- **定期盘存制净采购额计算逻辑**（隐含于 6.7 节备抵账户体系）[p.383-384]：
  $$\text{Net Purchases} = \text{Purchases} - \text{Purchase Discounts} - \text{Purchase Returns and Allowances}$$
- **前提假设与制度边界**：
  - 6.7 节明确说明：仅演示定期盘存制下的日常购销交易分录，**不包括**期末盘点后的调整分录（adjusting）和结账分录（closing entries），但在逻辑上默认期末必须经由实地盘点来推算 `COGS` 并更新资产负债表的 `Merchandise Inventory` [p.381, p.387, p.389]。

## 3. 案例与具体数字

- **CBS 毛利率计算案例** [p.381]：
  - CBS 2018年经调整试算表数据显示：`Net Sales = $293,500`，`COGS = $180,000`。
  - 毛利 $= \$293,500 - \$180,000 = \$113,500$；毛利率 $= \$113,500 / \$293,500 \approx 0.3867 \rightarrow \mathbf{0.39}$（即 **39%**，四舍五入至百分位），表示每1元销售中有39美分可用于覆盖营业费用与创造利润 [p.381]。
- **Target Brands, Inc.**：作为大型国际零售商，Target 在其年报中采用**多步式利润表**向外部利益相关方披露财务业绩 [p.381]。
- **CBS 定期盘存制采购全流程复盘（同组数据对照 Chunk 0041）** [p.382-385]：
  - 4月1日现金采购10套硬件包（$620/套）：借 `Purchases-Packages` $6,200，贷 `Cash` $6,200 [p.382]。
  - 4月7日赊购30台电脑（$400/台，`n/15`）：借 `Purchases-Desktop Computers` $12,000，贷 `Accounts Payable` $12,000；4月17日付清 $12,000 [p.382]。
  - 5月1日赊购67台平板（$60/台，`5/10, n/30`）：记 `Purchases` $4,020；5月10日折扣期内付款：借 `AP` $4,020，贷 `Cash` $3,819，**贷 `Purchase Discounts` $201**（与永续制贷 `Merchandise Inventory` 形成对比）[p.383]。
  - 6月1日现购300部电话（$60/部，$18,000）；6月3日退25部获退现：借 `Cash` $1,500，**贷 `Purchase Returns and Allowances` $1,500**；6月8日60部受损折让$8/部：借 `Cash` $480，**贷 `Purchase Returns and Allowances` $480** [p.383-384]。
  - 7月1日赊购80台打印机（$100/台，`5/15, n/40`，$8,000）；7月6日退15台（$1,500）；7月10日4台折让（$120）；7月15日付款：借 `AP` $6,380，贷 `Cash` $6,061，贷 `Purchase Discounts` $319 [p.384-385]。
- **CBS 定期盘存制销售全流程复盘（同组数据对照 Chunk 0041-0042）** [p.387-390]：
  - 7月1日现销10套（$1,200/套，$12,000）、7月7日赊销20台（$750/台，$15,000）、8月1日赊销56台平板（$300/台，$16,800）、9月1日现销250部电话（$150/部，$37,500）及9月3日退40部（$6,000）、10月1日赊销55台打印机（$350/台，$19,250）及退10台（$3,500）折让5台（$300）与10月15日折扣收款（$13,905现金+$1,545折扣）：**所有销售分录均无第二笔 `COGS/Inventory` 分录** [p.387-390]。

## 4. 边界 / GAAP 弹性 / 误区

- **常见误区 1（混用永续与定期盘存制账户）**：最常见的错误是在定期盘存制中借记 `Merchandise Inventory`、或在永续盘存制中使用 `Purchases` / `Purchase Discounts` / `Purchase Returns and Allowances`。两套账户体系严格互斥——永续制全走存货资产账户，定期制全走临时采购及其备抵账户 [p.382-386]。
- **常见误区 2（忘记定期制下退货也不冲减存货）**：在定期盘存制下，客户退回完好商品（如9月3日退40部电话）时，尽管货物实际回到了仓库，但**账面上当时不恢复 `Merchandise Inventory`、也不冲减 `COGS`**，因为整套定期系统只靠期末盘点来统一调整存货余额 [p.389]。
- **管理信息盲区（格式与制度双重制约）**：如果一家公司既采用定期盘存制（平时不知道 `COGS` 与实时毛利），又只看单步式利润表（期末也不拆出 `COGS`），管理层将彻底丧失对产品毛利变化与库存损耗的监控能力 [p.381, p.387]。

## 5. 精确页码锚点

- `[p.381]`：多步式 vs 单步式利润表适用场景、Gross Profit Margin Ratio 概念与 CBS 39% 计算示例、Target 年报链接、6.7 节导论。
- `[p.382-386]`：定期盘存制下的 CBS 采购分录全套示范（`Purchases`、`Purchase Discounts`、`Purchase Returns and Allowances`）与 Figure 6.16 流程图。
- `[p.387-392]`：定期盘存制下的 CBS 销售分录全套示范（无 `COGS` 实时分录）与 Figure 6.17 流程图。
