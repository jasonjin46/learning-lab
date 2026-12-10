# Chunk 0042 精读笔记：`public_sources_openstax_principles_of_financial_accounting.pdf` [p.371-380]

> 来源：`public_sources/openstax_principles_of_financial_accounting.pdf` | Chunk `0042` (42/112) | 原文 PDF 页码：`p.371-380`（书内页码 p.357-366）

## 1. 核心论点与逻辑链

本块完成第6.4节（销售退回与折让），接着深入第6.5节（运费与贸易术语 `FOB` 的会计处理及 US GAAP 与 IFRS 差异）和第6.6节（多步式利润表 vs. 单步式利润表）[p.371-380]：

1. **销售退回 vs. 销售折让的分录分岔（6.4节）**：
   - **销售退回（Sales Return）**在永续盘存制下触发**两笔分录**：（1）按售价借记 `Sales Returns and Allowances`、贷记 `Cash` 或 `Accounts Receivable`；（2）若退回商品具备可再售状态（sellable condition），按**原成本**恢复存货并冲减成本（借 `Merchandise Inventory`，贷 `COGS`）[p.371-372]。
   - **销售折让（Sales Allowance）**由于客户保留商品，**仅记录一笔售价端冲减分录**（借 `Sales Returns and Allowances`，贷 `Cash` 或 `AR`），不涉及 `Merchandise Inventory` 或 `COGS` 的变动 [p.371-372]。
2. **运费归属与存货所有权转移点（6.5节）**：
   - 合约中的 `FOB`（Free on Board）条款同时决定三件事：（1）**在途商品（Goods in Transit）的所有权与风险归属**；（2）**转移点（Point of Transfer）**；（3）**由谁支付运费** [p.375-377]。
   - **FOB Shipping Point（起运点交货）**：货物离开卖方营业场所即完成所有权转移，买方承担在途风险与运费（**Freight-in**）。依据历史成本原则，买方将运费计入**资产负债表**的 `Merchandise Inventory`（随存货滞留至售出时才结转为 `COGS`）[p.376-377]。
   - **FOB Destination（目的地交货）**：货物抵达买方营业场所才转移所有权，卖方承担在途风险与运费（**Freight-out**）。卖方将运费确认为当期**利润表**中的销售费用（`Delivery Expense` / `Selling & Administrative Expense`）[p.376-377]。
3. **多步式利润表 vs. 单步式利润表（6.6节）**：
   - **多步式利润表（Multi-Step Income Statement）**逐层拆解：`Net Sales - COGS = Gross Margin（毛利）` → `Gross Margin - Operating Expenses（拆分为 Selling Expenses 与 General & Administrative Expenses） = Income from Operations（营业利润）` → `± Other Revenue and Expenses（利息收支、资产处置损益等非经营项目） = Net Income` [p.379]。
   - **单步式利润表（Simple / Single-Step Income Statement）**将所有收入合并、所有费用合并，一步相减得出净利润，不区分 `COGS` 与营业费用、也不区分营业内外活动 [p.379-380]。

## 2. 会计公式与前提假设

- **销售退回与折让后的净收款**：
  $$\text{折扣基数} = \text{初始赊销总额} - \text{销售退回} - \text{销售折让}$$
  $$\text{实收现金} = \text{折扣基数} \times (1 - \text{销售折扣率})$$
- **多步式利润表核心链条** [p.379]：
  1. $\text{Gross Margin} = \text{Net Sales} - \text{COGS}$
  2. $\text{Income from Operations} = \text{Gross Margin} - (\text{Selling Expenses} + \text{G\&A Expenses})$
  3. $\text{Net Income} = \text{Income from Operations} + \text{Other Revenues/Gains} - \text{Other Expenses/Losses}$
- **核心前提假设**：
  - 退回商品能按原成本重新计入 `Merchandise Inventory` 的前提是**商品处于可再售状态（sellable condition）** [p.371-372]；若已损坏无法再售，则不能按原成本恢复资产。
  - `Freight-in` 资本化进存货的前提是成本原则认为使其达到可销售状态的必要运杂费与保险费属于存货成本；`Freight-out` 费用化则基于其属于促进销售的期间费用而非存货取得成本 [p.376]。

## 3. 案例与具体数字

- **CBS 销售退回、折让与折扣连环案例** [p.371-372]：
  - 9月1日现销250部电话（售价$150、成本$60）；9月3日客户退回40部错色电话：退款 $6,000（$40 \times \$150$），并将可再售货物按原成本 $2,400（$40 \times \$60$）冲回 `Inventory` 与 `COGS` [p.371]。9月8日另有20部轻微受损但客户保留，给 $10/部折让，退现 $200（仅1笔分录）[p.371]。
  - 10月1日赊销55台打印机（售价$350、成本$100，条件 `10/15, n/40`）：收入 $19,250，`COGS` $5,500；10月6日客户退10台（$3,500售价、$1,000成本）；10月10日5台轻微受损获$60/台折让（$300）；10月15日折扣期内收款，折扣基数 $\$19,250 - \$3,500 - \$300 = \$15,450$，给10%折扣（$1,545），实收现金 `$13,905` [p.371-372]。
- **IFRS vs. US GAAP 运费收入拆分对比案例（Wally's Wagons）** [p.374-375]：
  - Wally's 向 Sam's Emporium 销售20辆豪华货车总价 `$5,000`，其中 `$400` 为运费成本：
    - 若为 **FOB Shipping Point**：在 **IFRS** 下，必须将总价拆分为两项履约义务——销售收入 `$4,600` + 运输收入 `$400`（同时确认运输费用 `$400`）；在 **US GAAP** 下，卖方可**二选一**：既可采用与 IFRS 相同的拆分法，也可将运输视为履约成本（fulfillment costs），在发货时确认全部 `$5,000` 销售收入并确认 `$400` 运输费用。两种方法净收入效应相同（均为 `$4,600` 净额贡献），但销售收入口径与总收入构成不同 [p.375]。
    - 若为 **FOB Destination**：IFRS 与 US GAAP 一致，`$400` 运费作为履约费用在发生时费用化，而 `$5,000` 销售收入延至客户收货时确认 [p.375]。
- **CBS 运费案例** [p.376-377]：
  - `Freight-in`：CBS 以每台$80采购30台电脑并自付运费 $1,000，借记 `Merchandise Inventory` $3,400（含运费）[p.376]；另例赊购40台平板（$60/台），`FOB Shipping Point` 另付$5/台运费，借 `Merchandise Inventory` $2,600 [p.377]。
  - `Freight-out`：CBS 赊销30部电话（$150/部，成本$60/部），`FOB Destination` 现付运费 $120，借记 `Delivery Expense` $120 [p.376-377]。

## 4. 边界 / GAAP 弹性 / 误区

- **GAAP vs. IFRS 弹性差异（两处重要对比）** [p.374-375]：
  1. `FOB Shipping Point` 运费核算：IFRS 强制分拆为独立的运输收入（separate performance obligation），而 US GAAP 允许企业选择分拆或全部计入履约费用（导致跨准则对比 `Sales Revenue` 产生口径差异）。
  2. 利润表费用列报方式：IFRS 允许按**费用性质**（by nature，如折旧、工资、租金）或**费用功能**（by function，如 COGS、销管费用）列报；US GAAP 本身无硬性规定，但 **SEC 强制要求上市公司按费用功能列报** [p.375]。
- **关键期末截止（Cut-off）边界**：`FOB Shipping Point` 与 `FOB Destination` 在资产负债表日（年末）对**在途存货归谁入账**至关重要——若忽略在途条款，会导致买卖双方同时计入或同时漏计期末存货，直接扭曲利润表的 `COGS` 与资产负债表的 `Inventory` [p.375, p.377]。
- **常见误区**：把 `Freight-in` 直接当期费用化，或把 `Freight-out` 资本化进 `COGS`。记住：**买方承担的运费（Freight-in）进资产存货，卖方承担的运费（Freight-out）进期间销售费用** [p.376]。

## 5. 精确页码锚点

- `[p.371-373]`：销售退回与折让分录（CBS 电话、打印机案例）及 Figure 6.12 销售交易分录汇总表。
- `[p.374-378]`：6.5 节 IFRS Connection（Wally's Wagons 案例、费用按性质 vs 按功能列报）、`Freight-in` vs `Freight-out`、`FOB Destination` 与 `FOB Shipping Point` 对比图 Figure 6.14。
- `[p.378-380]`：6.6 节多步式利润表与单步式利润表结构、定义及 CBS 演示。
