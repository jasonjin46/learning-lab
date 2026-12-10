# Damodaran DCF 估值讲义（Packet 1）精读笔记：chunk_0016 `[p.181-192]`

## 1. 核心论点与逻辑链
本块将前一块的“可持续增长矩阵”落地为**三层递进的真实公司估值计算（EPS、非现金净利润、营业利润）**，揭示 **ROIC 与杠杆对 ROE 的放大机制**、**效率型增长 vs 再投资型增长的本质区别**，并引出**自上而下增长（Top-Down Growth）**框架 `[p.181-192]`：
1. **EPS 增长公式与财务杠杆对 ROE 的分解** `[p.181-182]`：当 ROE 稳定时，$g_{\text{EPS}} = b \times \text{ROE}$；而 ROE 本身由经营回报（ROC）和杠杆利差驱动，只要 $\text{ROC} > i(1-t)$，加杠杆就能把高 ROE 撬动出来。
2. **用“非现金净资产”和“股权再投资率”替代简单留存率** `[p.183-184]`：公司可能靠回购、不发股利攒现金或举债，使得留存比率失真。采用剔除现金后的 Non-cash ROE 与 Equity Reinvestment Rate，甚至允许再投资率超过 $100\%$，从而使净利润增速突破 ROE 本身限制。
3. **营业利润增长与资本效率定律** `[p.185-189]`：营业利润增速 $= \text{Reinvestment Rate} \times \text{ROIC}$。由此得出一个重要推论：**实现同等增速所需的净资本支出与企业投资质量（ROIC）成反比**。当 ROIC 处于动态变化期时，增长分为“新投资增长”与“效率改善增长”，而持续增长方程式此时会失效，不如改用**自上而下三步法**（先估市场空间与营收增长 → 再定目标营业利润率收敛路径 → 最后用“销售/投入资本比”倒算所需再投资）`[p.188-191]`。

## 2. 估值公式 / ROIC / WACC / 倍数定义与前提假设
- **EPS 可持续增长与 ROE 杠杆分解** `[p.181-182]`：
  $$g_{\text{EPS}} = b \times \text{ROE}, \qquad \text{ROE} = \text{ROC} + \frac{D}{E}\bigl[\text{ROC} - i(1-t)\bigr]$$
- **非现金股权增长公式** `[p.183]`：
  $$g_{\text{Net Income (non-cash)}} = \text{Equity Reinvestment Rate} \times \text{Non-cash ROE}$$
  其中 $\text{Equity Reinvestment Rate} = \frac{(\text{Net CapEx} + \Delta\text{WC})(1 - \text{DR})}{\text{Non-cash Net Income}}$（注意与 chunk_0015 公式 `Net CapEx + ΔWC - ΔDebt` 等价）。
- **营业利润可持续增长（稳态 ROIC）与动态 ROIC 公式** `[p.185, p.188-189]`：
  - 静态 ROIC：$g_{\text{EBIT}} = \text{Reinvestment Rate} \times \text{ROIC}$
  - 动态 ROIC：$g_{\text{EBIT}} = \text{ROC}_{t+1} \times \text{Reinvestment Rate} + \frac{\text{ROC}_{t+1} - \text{ROC}_t}{\text{ROC}_t}$
- **前提假设**：基本面稳态增长公式仅适用于利润率为正且长期回报率（ROE/ROIC）可维持稳态的企业；对于亏损企业或利润率剧烈变动企业，必须切换为自上而下（Top-down）三步预测法 `[p.191]`。

## 3. 真实公司/数值算例与案例
- **富国银行（Wells Fargo，2008 年 EPS 增长估算）** `[p.181]`：2008 年 ROE $= 17.56\%$，留存比率 $b = 45.37\%$，预期 EPS 增速 $= 0.4537 \times 17.56\% = 7.97\%$。
- **Brahma（现 Ambev，1998 年杠杆放大 ROE）** `[p.182]`：$\text{ROC} = 19.91\%$，账面 $D/E = 77\%$，税后债务成本 $5.61\%$，则 $\text{ROE} = 19.91\% + 0.77 \times (19.91\% - 5.61\%) = 30.92\%$（财务杠杆贡献了 $11.01$ 个百分点的 ROE）。
- **可口可乐（Coca-Cola，2010 年非现金股权增长算例）** `[p.184]`：净利润 $\$11,809\text{M}$，2009 年末账面股权 $\$25,346\text{M}$，现金 $\$7,021\text{M}$（当年税后现金利息收入 $\$105\text{M}$）。剔除现金后，非现金净利润 $\$11,704\text{M}$，非现金账面股权 $\$18,325\text{M} \Rightarrow \text{Non-cash ROE} = 63.87\%$；再投资为 $\text{CapEx } 2,215 - \text{Depr } 1,443 + \Delta\text{WC } 335 - \Delta\text{Debt } 150 = \$957\text{M}$，再投资率 $= 957/11,704 = 8.18\%$，非现金净利润预期增速 $= 8.18\% \times 63.87\% = 5.22\%$。
- **思科（Cisco，1999 年高增速隐忧诊断）** `[p.186]`：再投资率 $106.81\%$，ROIC $34.07\%$，由此算出营业利润预期增速高达 $36.39\%$。Damodaran 借此灵魂拷问投资者应担心哪一点（a. ROIC 因并购/研发会计处理或账面低估而被高估；b. 再投资严重依赖难以维持高质量回报的并购；c. 公司体量已极其庞大；d. 明星股预期打满）——**答案是 e. 以上全部（All of the above）**！

## 4. 边界条件、终值敏感性、陷阱与误区
- **Cisco 式高 ROIC 外推陷阱**：当企业靠并购扩张时，会计摊销或 Pooling 法可能虚增 ROIC、隐藏真实投入资本；同时企业规模变大后，边际新增投资的 ROIC 往往远低于存量 ROIC，`106.81% × 34.07% = 36.39%` 根本无法长期持续 `[p.186]`。
- **效率改善型增长的价值错觉**：在成本削减下即使再投资率为 0、ROIC 也能因 $\frac{\text{ROC}_{t+1}-\text{ROC}_t}{\text{ROC}_t}$ 实现短暂高增长（且这类免费增长极有价值），但一旦利润率见顶，效率增长归零；而若新增投资的 $\text{ROC} < \text{WACC}$（如 $10\%$），再投资越多越毁灭价值 `[p.188-189]`。
- **对亏损公司套用基本面乘积公式**：当 $\text{EBIT} < 0$ 时，`Reinvestment Rate × ROIC` 失效，必须切换至 Top-Down（总市场规模 TAM → 市场份额/营收 → 目标营业利润率 → `Sales/Capital` 驱动再投资）`[p.191]`。（p.187、p.192 为纯图表页。）

## 5. 精确页码锚点
- `[p.181-184]`：Wells Fargo（EPS 增长）、Brahma（杠杆撬动 ROE）与 Coca-Cola（非现金 ROE 增长）算例
- `[p.185-189]`：营业利润增长公式、Cisco 1999 诊断及动态 ROIC 效率增长拆分
- `[p.190-191]`：Top-Down 三步预测框架（适用于亏损与利润率变动企业）
