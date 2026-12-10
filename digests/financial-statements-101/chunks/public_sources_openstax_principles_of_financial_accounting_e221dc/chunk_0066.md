# Chunk 0066 精读笔记：`public_sources_openstax_principles_of_financial_accounting.pdf` [p.584-593]

> 来源：`public_sources/openstax_principles_of_financial_accounting.pdf` | Chunk `0066` (66/112) | 原文 PDF 页码：`p.584-593`（书内页码 p.570-579）

## 1. 核心论点与逻辑链

本块是第9章《应收款项会计》高阶练习与综合大题部分，覆盖 **EA 15–16、Exercise Set B（EB 1–16）以及 Problem Set A（PA 1–15）**，并在末尾展示 **Problem Set B（PB 1 开头）** [p.584-593]：

1. **特殊情景下的票据拒付与逾期追索逻辑（EA 15–16, EB 15–16, PA 11–14）**：
   - **未提前按年计息情景（EA 15, EB 15）**：题干明确注明 `assuming interest has not been recognized before note maturity`，因此在第2年末（2020.1.1）发生拒付时，需把**整整24个月的全额利息**一次性贷记 `Interest Revenue`（借 `AR`、贷 `Notes Receivable` 与 `Interest Revenue`）[p.584, p.587]。
   - **已按年计提首年利息情景（PA 12, PA 14）**：第1年末（2018.12.31）已借 `Interest Receivable`、贷 `Interest Revenue`，故第2年末（2019.12.31）拒付转 `AR` 时，**贷方必须同时冲销 `Notes Receivable`、2018年的 `Interest Receivable`，以及2019年当年应计的 `Interest Revenue`**，切忌重复确认首年利息收入 [p.592-593]。
2. **第三方信用卡分期回款与多账户混合实务（PA 3）**：
   - 在 `Forest Furniture` 案例中，Fund Max 信用卡公司并非一次性结清，而是先于10月15日按净应收款汇付 **25%**、再于10月25日汇付剩余 **75%**——证明即便经过第三方信用卡机构，商家仍可像普通应收款一样分批核销 `AR: Fund Max` [p.588]。
3. **跨年调整前借/贷方结余对三法的影响综合检验（PA 4–6）**：
   - 同一家公司（如 Jars Plus）分别测试“无结余”、“调整前借方余额 `$10,220`”、“调整前贷方余额 `$5,470`”，凸显核心规律：**利润表法完全不受前期结余影响，而资产负债表法与账龄分析法必须对前期借方结余做加法、对前期贷方结余做减法** [p.588-589]。

## 2. 会计公式与前提假设

- **非整年/小数利率应收票据与保理残值计算（以 EA 16 Mystic Magic 为例）** [p.584]：
  - 本金 `$120,250`，9个月（`9/12 = 0.75` 年），年利率 `9.6%`：
    $$\text{Interest} = \$120,250 \times 9.6\% \times \frac{9}{12} = \$8,658$$
    $$\text{Dishonored AR} = \$120,250 + \$8,658 = \$128,908$$
    $$\text{Cash Proceeds (25\%)} = \$128,908 \times 25\% = \$32,227, \quad \text{Factoring Expense (75\%)} = \$96,681$$
- **跨期两年票据已计息 vs. 未计息分录边界**：
  - PA 11 Telesco Enterprises（`$330,700`, 4%, 36个月）：2018.12.31 计提 `$13,228`；2019.12.31 计提 `$13,228`（累计 `Interest Receivable = $26,456`）；2020.12.31 兑付收现 **`$370,384`**（含2020年 `Interest Revenue $13,228`）[p.591-592]。

## 3. 案例与具体数字

- **EA 15（Resin Milling 两年未计息拒付）**：`$390,500` 本金，5%年利率，24个月累计利息 `$390,500 × 5% × 2 = $39,050` → 转入 `AR` 总计 **`$429,550`** [p.584]。
- **EB 1（Movie Mart 逾期全额付款）**：9月10日赊销 `$43,820`（`3/10, n/60`），9月22日（第12天 > 10天窗）付款 → **丧失3%折扣，实收全款 `$43,820`** [p.584]。
- **EB 4（Laminate Express 直接转销法部分收回）**：1月4日赊销 `$244,650`（成本 `$88,440`），4月5日直接核销 `$244,650`；6月22日意外收回 **30%** = **`$73,395`**（先反冲恢复 `$73,395` 到 `AR` 与 `Bad Debt Expense`，再借 `Cash` 贷 `AR` `$73,395`）[p.584-585]。
- **EB 5（Olena Mirrors 部分收回）**：赊销 `$577,930 × 4.4% = $25,428.92`；5月10日核销 Elsa `$2,870`；8月12日意外收回 **`$1,441`**（先恢复 `$1,441` 到 `AR` 与 `Allowance`，再收现 `$1,441`）[p.585]。
- **EB 10（Starlight Enterprises）**：`Avg AR = ($844,260 + $604,930)/2 = $724,595` → `ART = $2,600,325 / $724,595 = 3.59 times`（远超行业 `2.09x`）→ `Days = 365 / 3.59 = 101.67 days`（远快于行业 `175天`）[p.586]。
- **PA 1（Barrels Warehouse 5笔综合业务）**：7月1日现销 `2,000×$30=$60,000`（成本 `$36,000`）；7月3日赊销 `1,200×$32=$38,400`（`3/10, n/30`，成本 `$20,400`）；7月5日刷 MoneyPlus 卡销 `1,400×$31=$43,400`（成本 `$25,200`，2%卡费 `$868`，净应收 `$42,532`）；7月8日收 MoneyPlus 汇款 **`$42,532`**；7月13日（第10天≤10天）收 Paramount 汇款享3%折扣 `$1,152`，实收 **`$37,248`** [p.587]。
- **PA 4（Jars Plus）**：赊销 `$861,430 × 2.3% = $19,812.89`（利润表法无论前期结余如何均计提 `$19,812.89`）；资产负债表法目标备抵 `$488,000 × 3.6% = $17,568`（若前期借方结余 `$10,220`，则提 **`$27,788`**；若前期贷方结余 `$5,470`，则仅提 **`$12,098`**）[p.588-589]。
- **PA 12（Wind Solutions 百万级票据违约保理）**：`$2,350,100` 本金，2.1%年利率，24个月：2018年利息 `$49,352.10`，2019年利息 `$49,352.10` → 拒付转 `AR` **`$2,448,804.20`**；2020.3.8 以25%卖给催收机构实收 **`$612,201.05`**，确认保理损失 **`$1,836,603.15`** [p.592]。

## 4. 边界 / GAAP 弹性 / 误区

- **常见误区 1（在直接转销法下按部分收回全额恢复，或把全额都反冲回来）**：如 EB 4 中仅收回原核销 `$244,650` 的 30%（`$73,395`），只能恢复**实际收回的 `$73,395`**，不可恢复全额 `$244,650`（否则会虚增 `AR` 与利润）[p.584-585]。
- **常见误区 2（利润表法下也把前期 `Allowance` 借/贷结余加减进去）**：PA 4(C)/(D) 与 PA 6(C) 专门设置陷阱同时问两种方法——**在利润表法下，即使给出 `Allowance` 期初有 `$10,220` 借方或 `$5,470` 贷方余额，计提额依然严格等于 `Credit Sales × %`，完全忽略期初结余**！[p.588-589]。
- **题干印刷细节提示**：EB 6 第69–70行客户名从 `Nadia White` 变为 `Nadia Chernoff`；PA 13 第325/333行客户名从 `June Solkowski` 变为 `June Stevens`（同一人物笔误）[p.585, p.592]；EA 15/EB 15 的“违约转回日期”印为 `January 1, 2020`（紧接2019.12.31到期次日）[p.584, p.587]。

## 5. 精确页码锚点

- `[p.584-587]`：EA 15–16（Resin Milling & Mystic Magic）、Exercise Set B（EB 1–16：Movie Mart, Laminate Express, Olena Mirrors, Starlight Enterprises, Handler Cleaning, Rain T-Shirts, Element Surfboards）。
- `[p.587-591]`：Problem Set A（PA 1–10：Barrels Warehouse, Dulce Delights, Forest Furniture, Jars Plus, Luxury Cruises, Funnel Direct, Bean/Legumes, Candid Photography, Noren, Elegant Universal）。
- `[p.591-593]`：PA 11–15（Telesco, Wind Solutions, Commissary, Piano Wholesalers, Organics Plus 三法综合比较）及 Problem Set B PB 1 开头。
