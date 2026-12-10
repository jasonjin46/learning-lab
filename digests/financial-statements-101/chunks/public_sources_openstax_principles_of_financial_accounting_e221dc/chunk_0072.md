# Chunk 0072 精读笔记：`public_sources_openstax_principles_of_financial_accounting.pdf` [p.633-644]

> 来源：`public_sources/openstax_principles_of_financial_accounting.pdf` | Chunk `0072` (72/112) | 原文 PDF 页码：`p.633-644`（书内页码 p.619-630）

## 1. 核心论点与逻辑链

本块全部为第10章《存货》的巩固与综合演练题库，包括 **MC 8–14、Questions 1–15、Exercise Set A（EA 1–17）、Exercise Set B（EB 1–17）与 Problem Set A（PA 1–16）**，重点围绕四大机制做闭环训练 [p.633-644]：

1. **在途货物、寄售归属与 LCM 估值边界检验（MC 13, EA 2–3, EB 2–3）**：
   - 系统训练跨月末盘点截止（Cut-off）的“三方所有权归属”（买方、卖方、寄售受托方）：
     - 寄售商品哪怕已摆在受托方展厅或已为客户预留等待提货付款，只要尚未完成最终交割销售，仍属**委托方（R / C）**所有 [p.634-635, p.638]；
     - 已购买但尚在途中的货物：`FOB Destination` 归**卖方（S / P）**，`FOB Shipping Point` 归**买方（E / X）**；一旦含入不该计入的期末货品（如 MC 13 把 `FOB destination` 在途未达货物算进买方盘点，或 EB 14 把 `$20,000` 寄售品计入自身存货），都会导致期末存货高估、`COGS` 低估、净利润虚高 [p.633, p.638, p.640]。
2. **定期 vs. 永续下 FIFO/LIFO/AVG 平行演练（EA 5–12, EB 5–12, PA 1–12）**：
   - 借助连续买卖数据矩阵，训练在同一套购销流水下分别按定期制与永续制核算期末存货、销货成本与毛利，并对比通胀期（PA 1）三种方法下毛利排序必然满足：**`FIFO 毛利 > AVG 毛利 > LIFO 毛利`** [p.635-644]。
3. **存货错误对跨年利润表与资产负债表影响量化（EA 13–15, EB 13–15, PA 13–14）**：
   - 强化训练直接从“报错净利润/COGS”反推“真实净利润/COGS”：
     - **漏盘（Understated Ending Inventory）**导致净利润被低估 → **真实净利润 = 报告净利润 + 少计存货额**（如 EA 15 Shetland Co.）；
     - **重盘或虚增（Overstated Ending Inventory）**导致净利润被高估 → **真实净利润 = 报告净利润 - 多计存货额**（如 EB 15 Tanke Co.）[p.637, p.640-641]。

## 2. 会计公式与前提假设

- **存货基本等式查错验证（MC 9）** [p.633]：
  - 正确关系：$\text{Beginning Inventory} + \text{Purchases} = \text{Goods Available for Sale} = \text{Ending Inventory} + \text{COGS}$；
  - 明显错误选项（B 项）：$\text{Beginning Inventory} + \text{Purchases} = \text{COGS}$（漏掉了期末存货！）[p.633]。
- **存货错误修正通用公式（用于 EA 13–15, EB 13–15, PA 13–14）**：
  - 漏计期末存货 $E$：$\text{Beginning Inventory}$ 无影响、$\text{Purchases}$ 无影响、$\text{Goods Available for Sale}$ 无影响、$\text{Ending Inventory}$ 低估 $E$、$\text{COGS}$ 高估 $E$、$\text{Net Income / Assets / Equity}$ 低估 $E$（对负债 **no effect**）[p.637, p.644]；
  - 多计期末存货 $E$：方向完全相反，对 $\text{Beginning Inventory / Purchases / Goods Available / Liabilities}$ 均 **no effect** [p.640, p.644]。

## 3. 案例与具体数字

- **EA 13（漏盘 `$15,000` 存货逐项影响表 Table 10.1）**：期初、采购、可供销售总额均不受影响（`none`）；期末存货低估 `$15,000`；`COGS` 高估 `$15,000` [p.637]。
- **EA 14（Wakowski Company）**：真实期末存货 `$86,000`，误调为 `$68,000`（**低估 `$18,000`**）→ 资产负债表资产与权益均低估 `$18,000`；利润表 `COGS` 高估 `$18,000`、净利润低估 `$18,000` [p.637]。
- **EA 15（Shetland Company）**：报告净利润 `$125,000`，后发现期末存货低估 `$15,000` → 真实净利润 $= \$125,000 + \$15,000 = \mathbf{\$140,000}$ [p.637]。
- **EB 13（重盘 `$3,200` 存货 Table 10.2）**：期末存货高估 `$3,200`，`COGS` 低估 `$3,200` [p.640]。
- **EB 14（Barcelona Company 误含寄售品）**：真实期末存货 `$122,000`，却误将别人寄售的 `$20,000` 加了进去（或理解为包含 `$20,000` 寄售品导致高估 `$20,000`）→ 资产高估 `$20,000`、`COGS` 低估 `$20,000`、净利润与权益高估 `$20,000` [p.640]。
- **EB 15（Tanke Company）**：报告净利润 `$850,200`，后发现存货高估 `$21,000` → 真实净利润 $= \$850,200 - \$21,000 = \mathbf{\$829,200}$ [p.640-641]。
- **PA 1（通胀期毛利对比）**：Evansville / A62 在物价上涨期间以 **`$10,000`** 售出 1 件商品，三种方法下必定出现 `FIFO` 毛利最高、`LIFO` 毛利最低、`AVG` 居中（注意题干中公司名先写 Evansville 后写 A62）[p.641]。
- **PA 13（Company Elmira）**：已知2021年真实期末存货为 `$32,000`（待结合 PDF 原图表中的原错误报告值推算 2021 与 2022 年重述后的 `COGS`）[p.644]。
- **PA 14（存货高估 `$5,000` 对五大报表项目的影响）**：`COGS` 低估 `$5,000`、`Net Income` 高估 `$5,000`、`Assets` 高估 `$5,000`、`Liabilities` **无影响（no effect）**、`Equity` 高估 `$5,000` [p.644]。

## 4. 边界 / GAAP 弹性 / 误区

- **常见误区 1（以为盘点错漏会改变“可供销售商品总额 Goods Available for Sale”）**：在 EA 13 与 EB 13 的表格中最易丢分——**期末盘点错误（无论是漏盘 `$15,000` 还是重盘 `$3,200`）完全不影响 `Beginning Inventory`、`Purchases` 与 `Goods Available for Sale`**，它只改变 `Goods Available` 在 `Ending Inventory` 和 `COGS` 之间的切分比例！[p.637, p.640]。
- **常见误区 2（以为存货高估也会高估“负债 Liabilities”）**：如 PA 14 明确考查：存货计价错误只在“存货资产—销货成本—净利润—留存收益（所有者权益）”这条链条上闭环传导，**对负债（Liabilities）没有任何影响**（注：除非涉及漏记赊购发票，而非单纯盘点数量错误）[p.644]。
- **常见误区 3（忽略无约定条款且属于寄售的在途货品归属）**：在 EA 2(C) 中，`Goods ordered from R, in transit, with no stated shipping terms`——既然是从寄售委托方 R 发来的寄售货物，无论是否在途，在最终卖给终端顾客前所有权永远归 **R** [p.634]。
- **注意 PDF 表格依赖**：本块大量计算题（如 EA 1, 3–12; EB 1, 3–12; PA 1–13, 15–16）的数据表格在原 PDF 中以嵌入式图片呈现，纯文本提取未含表格内数字，精读时已完整掌握题目要求、计算逻辑与各变量边界 [p.634-644]。

## 5. 精确页码锚点

- `[p.633-634]`：第10章 Multiple Choice（MC 8–14，含存货公式错误识别与 `FOB destination` 在途错盘）与 Questions（Q 1–15）。
- `[p.634-637]`：Exercise Set A（EA 1–17，含三方所有权归属 EA 2、漏盘 `$15,000` Table 10.1、Wakowski `$86,000 vs $68,000`、Shetland `$125,000→$140,000`）。
- `[p.638-641]`：Exercise Set B（EB 1–17，含重盘 `$3,200` Table 10.2、Barcelona `$20,000` 寄售混入、Tanke `$850,200→$829,200`）。
- `[p.641-644]`：Problem Set A（PA 1–16，含通胀毛利排序 PA 1、永续三法对比 PA 4–12、Elmira 2021–2022 跨年重述 PA 13、存货高估 `$5,000` 报表五要素影响 PA 14）。
