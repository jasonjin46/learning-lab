# 精读笔记：`06_cboe_margin_manual.pdf` — `chunk_0002` (`[p.10-21]`)

- **来源文件**：`sources/options-intuition/public_sources/06_cboe_margin_manual.pdf`
- **位置锚点**：`[p.10-21]`（PDF 页 10–21，对应手册内部页码 p.9–20：价差 `Put Spread / Call Spread`、箱式价差 `Box Spread`、期权与标的组合对冲策略及 `FLEX Options` 规则开篇）

---

## 一、核心论点与规则逻辑链

本块完整规定了**风险封顶类价差组合（Spreads & Box Spreads）**、**期权与标的资产组合（Covered / Hedged Underlying / Conversion / Reverse Conversion / Collar）**以及 **FLEX 期权跨式/价差**的保证金计算逻辑 `[p.10-21]`：

1. **价差（Put Spread / Call Spread）保证金资格的五大刚性条件 `[p.10]`**：
   - 只有同时满足五条件（同标的、同为美式或同为欧式、同为上市或同为 OTC、合约名义总价值相等、且**短腿到期日 $\le$ 长腿到期日**），才可享受价差保证金封顶优惠；否则双腿必须分开按单腿独立计提保证金（意味着长腿全额付款 + 短腿按裸卖空 20%/15% 计提）`[p.10]`。
   - 核心定价逻辑：**“最大潜在亏损封顶”**：在保证金账户中，要求缴纳 $\min(\text{裸空短腿保证金},\; \text{价差最大潜在亏损}) + \text{长腿全额买入价}$，并允许用短腿卖出所得冲抵 `[p.10]`。
2. **箱式价差（Box Spread）与融资例外 `[p.11-12]`**：
   - Long Box Spread（低行权价 $K_1$ 买 Call + 卖 Put，高行权价 $K_2$ 买 Put + 卖 Call，$K_1 < K_2$，同到期）到期确定锁定收益 $(K_2 - K_1) \times M$，相当于一笔固定收益票据 `[p.11]`。
   - **欧式 Long Box 的 50% 贷款价值例外**：当且仅当所有成分均为**欧式期权**时，允许以行权价差总额的 **50%** 作为保证金要求（即提供 50% 融资额度），且该 Box 估值上限不超过价差总额的 100% `[p.11]`。
   - Short Box Spread（买侧行权价 $K_2$ > 卖侧行权价 $K_1$）到期确定亏损 $(K_2 - K_1) \times M$，相当于以期权融资借款，因此必须维持等于行权价差的现金/等价物（或最大潜在亏损），保证金账户允许使用净权利金收入冲抵 `[p.12]`。
3. **期权 + 标的资产组合的保证金逻辑（Reg. T 初始 vs Exchange 维持） `[p.13-20]`**：
   - **初始保证金**：无论是否对冲，建立标的股票多头/空头时**必须首先按 Reg. T 计提 50%（多头）或 150%（空头，含 100% 卖空所得 + 50% 保证金）** `[p.13-20]`。（唯一例外：Reverse Conversion 若 $K < \text{卖空成交价}$ 且 Call 为美式，初始维持可降至 $10\% K$ `[p.19]`）。
   - **维持保证金减免（仅限美式期权，自 1999-08-23 生效）**：
     - **备兑开仓（Short Call + Long Underlying / Long ETF；Short Put + Short Underlying）**：短腿期权本身不收保证金（covered），但**多头标的在计算保证金净值时，估值被封顶在 $\min(S, K_{\text{call}})$**；空头标的配 Short Put 时，若 $K_{\text{put}} > S$，差额 $(K_{\text{put}} - S)$ 必须加回到空头维持要求中（因为被行权将迫使你以更高价回补空头，锁定额外亏损）`[p.13-14]`。
     - **保护性看跌/看涨（Long Put + Long Stock / Long Call + Short Stock）**：长腿期权无贷款价值须全额支付，但只要长腿为**美式行权**，标的维持保证金从普通 25%（多头）或 30%（空头）降至 $\min(10\% K + \text{OTM},\; \text{常规维持要求})$ `[p.16-17]`。
     - **转换（Conversion）与反向转换（Reverse Conversion）**：多头标的 + 多 Put + 空 Call（同 $K$ 同 $T$），或空头标的 + 多 Call + 空 Put（同 $K$ 同 $T$），锁定了无风险退出价 $K$，美式期权下维持保证金大幅降至 **$10\% \times K$**（Reverse Conversion 若 Put 为实值还须加回 Put 内在价值，且空头标的全程须维持 100% 当前市值）`[p.18-19]`。
     - **领口策略（Collar）**：Long Put ($K_p$) + Long Stock + Short Call ($K_c$)，$K_p < K_c$ 同到期，美式期权下标的维持保证金降至 $\min(10\% K_p + \text{Put OTM},\; 25\% K_c)$，且标的估值封顶于 $\min(S, K_c)$ `[p.20]`。
4. **FLEX 期权的跨式与跨行权方式豁免 `[p.21]`**：
   - 与常规期权必须同风格（全美式或全欧式）不同，FLEX 期权允许 **FLEX vs FLEX** 及 **FLEX vs 常规期权** 对冲，且允许**不同行权方式（美式 vs 欧式）**以及**不同结算定价基准（Open vs Close）**之间相互冲抵组成价差 `[p.21]`。

---

## 二、全部数学公式与成立前提

### 1. 常规价差（Put Spread / Call Spread） `[p.10]`
- **现金账户**：仅允许**欧式、现金交割指数期权、且同到期**的价差；须缴足最大潜在亏损（可用卖空收入冲抵）。
- **保证金账户**（须满足 A–E 五条件）：
  $$\text{Margin}_{\text{spread}} = \min\Big(\text{Margin}_{\text{short\_naked}},\; \text{MaxPotentialLoss}\Big) + \text{LongCost} - \text{ShortProceeds}\;\text{（可冲抵）}$$
  更精确地，总要求（未扣减卖空收入前）为：$\text{MaxPotentialLoss} + \text{LongOptionCost}$（但若单边裸卖空更便宜则取单边，且多头期权须全额支付）。

### 2. 备兑与对冲标的维持保证金公式（美式期权前提，脚注 6） `[p.13-20]`
- **Short Put + Short Stock** `[p.13]`：
  - 维持要求：$100\% S + \max(\$2.50 \text{ or } 100\% S \text{ if } S<\$5;\; \$5.00 \text{ or } 30\% S \text{ if } S\ge\$5) + \max(K_{\text{put}} - S, 0)$
- **Short Call + Long Stock / Long Index Basket / Long Broad ETF** `[p.14]`：
  - 维持要求：$25\% \times \text{Val}_{\text{capped}}$，其中用于计算净值的标的估值 $\text{Val} = \min(S, K_{\text{call}})$。
  - **Index Call + Long ETF 特别条件 `[p.14]`**：Long ETF 必须追踪同一指数，且 $\text{MV}_{\text{ETF}} \ge \text{指数名义价值}$；**禁止使用 ETN、杠杆 ETF 或杠杆共同基金**。
- **Short Call + Long Marginable Convertibles / Warrants** `[p.15]`：
  - 可转债须可立即转股、不晚于 Short Call 到期、转股无需额外现金，要求同普通股票（25% 维持，初始 50%）；
  - 认股权证（Warrants）即使有转股行权款也允许，但因为拼入价差后 **Cboe 规则剥夺其 Reg. T 贷款价值（脚注 5）**，因此初始与维持要求均为 **$100\% \text{Warrant MV} + \max(K_{\text{warrant}} - K_{\text{call}}, 0)$**！
- **Long Put + Long Underlying** `[p.16]`：
  $$\text{Maint}_{\text{underlying}} = \min\Big(10\% K_p + \max(S - K_p, 0),\; 25\% S\Big)$$
- **Long Call + Short Underlying** `[p.17]`：
  $$\text{Maint}_{\text{underlying}} = 100\% S + \min\Big(10\% K_c + \max(K_c - S, 0),\; \text{Normal Short Maint}\Big)$$
- **Conversion**（Long Stock + Long Put($K$) + Short Call($K$)） `[p.18]`：
  $$\text{Maint}_{\text{underlying}} = 10\% K, \quad \text{标的估值上限 } = \min(S, K)$$
- **Reverse Conversion**（Short Stock + Long Call($K$) + Short Put($K$)） `[p.19]`：
  $$\text{Maint}_{\text{underlying}} = 100\% S + 10\% K + \max(K - S, 0)$$
- **Collar**（Long Stock + Long Put($K_p$) + Short Call($K_c$)，$K_p < K_c$） `[p.20]`：
  $$\text{Maint}_{\text{underlying}} = \min\Big(10\% K_p + \max(S - K_p, 0),\; 25\% K_c\Big), \quad \text{标的估值上限 } = \min(S, K_c)$$

---

## 三、边界条件、反例与常见误区

1. **现金账户的绝对禁区 `[p.10-20]`**：
   - 任何涉及做空标的股票（Short Put + Short Stock、Long Call + Short Stock、Reverse Conversion）的策略在现金账户**一律禁止** `[p.13, p.17, p.19]`；
   - 美股股票价差（American style）在现金账户**禁止**，现金账户仅允许**欧式、现金交割、同到期**的指数价差及 Box Spread `[p.10-12]`；
   - 用一篮子股票或 ETF 备兑指数 Call（Covered Index Call）在现金账户**禁止** `[p.14]`。
2. **欧式保护性期权无法享受标的维持保证金减免 `[p.16-20]`**：
   - Long Put + Long Stock、Conversion、Collar 等标的维持减免**严格要求期权为美式行权（American style）**；由于常规上市宽基/窄基指数期权多为欧式，实际只有通过 **FLEX 美式指数期权** 才能触发指数篮子的减免规则 `[p.16, p.21]`。
3. **欧式长腿被提前指派的贴水陷阱（脚注 4 & 7） `[p.10, p.21]`**：
   - 若价差由长短不同到期日组成（如 FLEX vs 常规或日历价差），且长腿是欧式期权，一旦短腿被提前行权/到期，长腿无法同步行权，只能市价卖出平仓；若远期市场贴水（长腿低于内在价值交易），账面价差保证金将**不足以覆盖现金交割亏损** `[p.10, p.21]`。
4. **Warrant 备兑 Call 的隐形 100% 保证金陷阱（脚注 5） `[p.15]`**：
   - 虽然单独持有可融资认股权证在 Reg. T 下有贷款价值，但一旦与 Short Call 配对做备兑，Cboe 规则使其失去贷款价值，保证金要求从 50%/25% 瞬间跳升至 **100%**（加上行权价差）。
