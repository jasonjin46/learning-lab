# `openstax_principles_of_financial_accounting.pdf` — `chunk_0040` 精读笔记 `[p.352-359]`

## 本块核心论点与完整逻辑链
本分块完成 §6.1 尾声（销售折扣收尾、跨机构商业伦理、销售退回与折让的“可售 vs 不可售”残值处理），并完整展开 §6.2《对比永续盘存制（Perpetual）与定期盘存制（Periodic）》及存货跌价转回的 U.S. GAAP vs IFRS 核心分歧：
1. **销售退回的“二次分录”与残次品跌价损失（§6.1 续, p.352–354）**：
   - 与采购端类似，**Sales Returns and Allowances** 为借方正常余额的收入备抵账户（如 300 株苗圃植物售价 $\$3,000$、成本 $\$1,200$，退 100 株需按 $\$1,000$ 冲减应收与收入） `[p.352-354]`；
   - 关键在于退回实物的**状态判定**：① 若退回商品**仍具备可售状态（sellable condition）**，按原 COGS 成本借记 `Merchandise Inventory`、贷记 `COGS`（如退回 100 株植物恢复 $\$400$ 存货）；② 若退回商品**已损坏不可正常销售（unsellable）**，只能按评估残值入账存货，原 COGS 照常冲减，差额直接确认为 **`Loss on Defective Merchandise（残次品损失）`** `[p.353]`。
2. **永续盘存制 vs 定期盘存制（§6.2, p.354–359）**：
   - **永续盘存制（Perpetual，“随买随销随更新”）**：每次采购、退货、折扣直接增减 `Merchandise Inventory`；每次销售同时做“收入 + COGS 成本”两笔分录。期末只需通过**实地盘点（Physical Count）**核对账实差异，将盘亏/被盗/过时损耗（**Shrinkage，存货损耗**）调入 COGS（盘亏借 `COGS` / 贷 `Merchandise Inventory`；盘盈则反向） `[p.354-358]`；
   - **定期盘存制（Periodic，“期末一次性算账”）**：日常买货不记 `Inventory`，而是记入临时科目 `Purchases`（退货与折扣也用独立的备抵科目 `Purchase Returns and Allowances`、`Purchase Discounts`）；**日常销售时只做 1 笔收入分录、不做 COGS 分录**，直到期末盘点存货后通过公式一次性倒挤出全年 COGS（Table 6.1） `[p.356-359]`。
3. **存货跌价准备转回的准则冲突（U.S. GAAP vs IFRS, p.355）**：
   - **IFRS** 按可变现净值（NRV）计量存货，**此前减记的存货价值日后回升时可以向上转回（increased）**；
   - **U.S. GAAP 一旦将存货账面价值减记（write down），日后即使市价回升也严禁向上转回**（不可逆准则） `[p.355]`。

## 涉及的全部数学公式、会计恒等式、分录规则与成立前提/假设
- **定期盘存制销货成本（COGS）恒等式**：
  $$\text{COGS} = \text{Beginning Inventory} + \text{Net Purchases} - \text{Ending Inventory}$$
  - 其中 $\text{Net Purchases} = \text{Purchases} - \text{Purchase Returns and Allowances} - \text{Purchase Discounts}$（另加运入运费 Freight-In，见下节） `[p.359]`。
- **苗圃植物退货算例**：
  - 全额销货：售价 $\$3,000$、成本 $\$1,200$（单株成本 $\$4$）；
  - 客户仅留 200 株，退回或因 100 株获折让 $\$1,000$（且 100 株可再售退回）：`Dr. Sales Returns & Allowances 1,000 / Cr. AR 1,000`，同时 `Dr. Merchandise Inventory 400 / Cr. COGS 400` `[p.353-354]`。
- **永续盘存制期末盘亏（Shrinkage）调整分录**：
  - 账面存货 $>$ 实盘存货时：`Dr. Cost of Goods Sold / Cr. Merchandise Inventory`（若账面 $<$ 实盘则反向） `[p.358]`。
- **商贸业期末结账新增临时科目**：`Sales` 随贷方余额结入 `Income Summary`；`Sales Discounts`、`Sales Returns and Allowances` 及 `COGS` 随借方余额结入 `Income Summary` `[p.358-359]`。

## 关键图表、实证数据、公司案例与具体数字
- **跨机构折扣伦理（Ethical Discounts）**：引用 **国际警察首长协会（IACP, 1957）执法人员伦理准则**与**世界海关组织（WCO）行为示范准则**，警示企业即使是一杯免费咖啡、积分或折扣，向政府公职人员提供也可能触发利益冲突甚至违法 `[p.352]`；
- **Amazon.com 营业周期领先案例**：利用高效库存管理与加速应收账款回收大幅压缩营业周期，显著优于传统零售竞争对手 `[p.354]`；
- **Gearhead Outfitters 存货六大审计挑战**：核算方法选型、盘点频率、计价假设（FIFO vs LIFO）、过时存货减值、在途货物截止（cutoff，如卡车在途商品权属）与完整性 `[p.355-356]`；
- **Figure 6.8 & Table 6.1**：永续盘存制 vs 定期盘存制在采购、退货、折扣、销售、销退五大交易上的分录对照全表 `[p.355, p.359]`。

## 边界条件、反例、GAAP/IFRS 弹性、局限性与常见误区
- **U.S. GAAP vs IFRS 存货减值不可逆陷阱**：在 U.S. GAAP 下存货跌价计提后永远不能转回（只能等卖出后少结转成本），而在 IFRS 下市价回升时允许转回——跨国分析零售/制造企业毛利率波动时，必须警惕 IFRS 企业通过“存货跌价转回”美化当期 COGS 与利润的弹性 `[p.355]`；
- **常见误区 1：认为用了“永续盘存制”就不需要年底人工盘点了**：永续盘存制只能自动记录账面进销，**无法自动感知偷盗、损耗、破损或过期（Shrinkage）**，因此期末仍**必须进行实地盘点（Physical Inventory Count）**核对账实 `[p.358]`；
- **常见误区 2：客户退回坏掉的货物也按原成本直接加回存货**：残次不可售退货不得按原成本 $\$400$ 恢复存货价值，必须重估残值并立即确认 `Loss on Defective Merchandise` `[p.353]`；
- **定期盘存制的盲区**：在期末盘点之前，定期盘存制账面上几乎无法实时追踪存货余额变化与 COGS，也无法直接分离“正常卖出成本”与“被盗损耗” `[p.355, p.359]`。

## 精确原文位置锚点
- 销售折扣收尾（$\$980 + \$20 = \$1,000$）与 IACP/WCO 折扣伦理：`[p.352]`
- 销售退回与折让（可售 vs 不可售残次品损失、苗圃 300 株植物 $\$3,000/\$1,200$ 案例）与 Amazon 营业周期：`[p.352-354]`
- §6.2 永续盘存制 vs 定期盘存制（IFRS 存货减值转回 vs U.S. GAAP 禁止转回、Gearhead 六大挑战）：`[p.354-357]`
- 永续盘存制期末盘亏（Shrinkage）调整、临时科目结账、定期盘存制 COGS 公式与 Table 6.1：`[p.358-359]`
