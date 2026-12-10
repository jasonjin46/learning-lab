# 精读笔记：`05_deribit_options_specs.md` — chunk_0010 (10/15)

- **来源文件**：`public_sources/05_deribit_options_specs.md`
- **原文位置锚点**：`[L1382-L1524]`（对应 `Margin calls` 结尾的 API/日志鉴别表与 `Liquidations` 全节：S:SM, X:SM, S:PM, X:PM 四种账户强平优先级与执行细节）
- **核心主题**：Deribit 风控事件在 API 推送（`user.liquidation`、`user.trades`）与交易日志（`get_transaction_log`）中的精确字段鉴别；以及 **4 种保证金模式下强平引擎截然不同的清仓顺序逻辑**（特别是 SM 币本位按 Delta/品种/到期日排位 vs USDC 本位/X:SM/X:PM 按最高维持保证金排位）。

---

## 一、核心论点与完整逻辑链

1. **风控事件的 API 监控与交易日志审计字典** `[L1384-L1419]`
   - **账户状态实时字段**（`private/get_account_summary` 与 `user.portfolio.{currency}`）：
     - `initial_margin > margin_balance` $\iff$ IM 占用 $> 100\%$（禁止开增仓单）；
     - `maintenance_margin > margin_balance` $\iff$ MM 占用 $> 100\%$（触发实时强平）。
   - **WebSocket 强平频道**（`user.liquidation` 及隔离账户的 `user.isolated.liquidation`）：
     - `liquidation_started` / `liquidation_completed`（MM 增量强平起止）；
     - `close_out_liquidation_started` / `close_out_liquidation_completed`（LSP/ADL 阶段起止）；
     - `lsp_transfer`、`adl_transfer`（被移出）与 `adl_transfer_received`（作为盈利对手方被被动减仓接收）。
   - **成交与流水鉴别字段**：
     - 在 `user.trades` 中，`liquidation` 字段为 `"M"`（Maker 被强平）、`"T"`（Taker 被强平）、`"MT"`（双方同时被强平），正常成交省略该字段；
     - 衍生品强平订单 `is_liquidation = true`；跨币种现货强平换币订单则是 `is_rebalance = true`（不设 `is_liquidation`！）；
     - 在 `private/get_transaction_log` 中：`trade` / `liquidation transfer`（衍生品强平）、`LSP transfer` + `LSP commission`、`ADL transfer` + `ADL commission`、`transfer from insurance`（保险基金补穿仓）、`socialized fund` / `socialized refund`、`Negative equity fee`（查询关键词 `negative_balance_fee`，**非强平**）、`spot trade`（跨币种换币）。

2. **增量强平机制核心原理（Incremental Auto-Liquidation）** `[L1423-L1439]`
   - 一旦 `MM > 100%`，强平引擎**立即接管账户**，按**每秒 1 轮**的速度分批部分平仓（而非一口气全平），每平掉一小部分就重新检查 MM 是否已低于 `MarginBalance`，一旦达标立刻停手并归还控制权。
   - **惩罚成本**：所有强平成交均加收额外强平费，直接注入 **Insurance Fund**。

3. **四种保证金账户下的强平执行顺序对比** `[L1443-L1524]`
   - **1) `S:SM`（隔离标准保证金）** `[L1443-L1475]`：
     - **核心约束**：**买方期权（Long Options）在 SM 账户中不可被强平**（因为权利金已付清且价值锁在仓位内，仅限制不得用于抵扣其他仓位）；强平严格局限在保证金不足的**单个币种**内，绝不波及其他币种。
     - **分支 A：BTC / ETH 币本位反向合约的严格四级优先顺序**：
       1. 优先平**贡献账户主要 Delta 敞口**的仓位（例如账户净 Delta 为负，则先平负 Delta 仓位）；
       2. **期货与永续**优先于 **期权**被强平；
       3. **Call（看涨期权）**优先于 **Put（看跌期权）**被强平；
       4. **近月到期日**优先于 **远月到期日**被强平。
       *(流动性覆盖例外：若优先级更高的期货盘口极浅、会导致灾难性滑点，风控引擎可跳过该期货改平流动性更好的期权。)*
     - **分支 B：USDC 线性合约的清仓顺序** `[L1469-L1475]`：
       - **直接按“维持保证金（MM）占用最高”优先强平**；
       - **没有**期货优先于期权、Call 优先于 Put、近月优先于远月的偏好。
   - **2) `X:SM`（跨币种标准保证金）** `[L1477-L1486]`：
     - 全组合统一按 **USD** 评估维持保证金；
     - 强平逻辑与 USDC 线性分支一致：**MM 占用最高的仓位优先强平**，无品种/方向/期限偏好；
     - 若仅单币种净值跌破负净值限额而账户总 MM 充足，触发**跨币种现货换币（Cross-collateral liquidation）**，不平衍生品。
   - **3) `S:PM`（隔离组合保证金）** `[L1497-L1514]`：
     - 分析 Risk Matrix，找出**对组合保证金要求贡献最大**的合约优先强平；若挂单未成交则顺延至贡献第二大的合约；
     - **独有机制——主动开新期货对冲**：如果直接减仓无法成交或降风险效果不佳，PM 强平引擎会**主动通过永续/期货做 Delta 对冲（包括新开原本没有的期货仓位！）**；一旦强平结束，这些由引擎开出的对冲期货仓位会**保留在账户里**，由用户自行管理。
   - **4) `X:PM`（跨币种组合保证金）** `[L1516-L1524]`：
     - 结合 PM 风险矩阵与跨币种全账户 **USD** 估值；整体上**维持保证金贡献最高的仓位优先强平**（无期货/期权、Call/Put 或期限优先偏好），同样可触发主动期货 Delta 对冲。

---

## 二、边界条件、反例、局限性与常见误区

1. **常见误区 1：“被强平后我的账户一定只剩零或空仓”** `[L1424, L1513]`：
   - 反例 A（增量强平）：Deribit 不是“全仓一刀切”，只要平掉 20% 仓位让 MM 回落到 Margin Balance 以下，剩下 80% 仓位会完好保留；
   - 反例 B（PM 强平增仓）：在 `S:PM` / `X:PM` 下，强平结束时你账户里甚至可能**多出了一笔原本没有的 BTC-PERPETUAL 对冲头寸**，如果随后行情反转且你未及时平掉该引擎开出的期货，账户会面临新一轮方向性亏损！
2. **常见误区 2：认为 `BTC/ETH` 币本位与 `BTC_USDC` 线性账户的强平顺序相同** `[L1461-L1475]`：
   - 在 `S:SM` 下差异极大：币本位会先斩期货再斩 Call 最后斩 Put、先近月后远月；而 `USDC` 合约直接“谁 MM 最高先斩谁”。对于同时持有空头 Put 和期货的组合，在两个模式下被强平后留存下来的残余结构完全不同。
3. **流动性回退导致的不可预测性** `[L1467, L1507]`：
   - 官方文档明确保留风控团队与引擎基于盘口流动性跳过常规顺序的自由裁量权（在市场深度枯竭的深虚值期权上，引擎往往会先砸向流动性最好的永续或平值期权）。
4. **SM 账户下“买期权不被强平”的双刃剑** `[L1446]`：
   - 买期权虽然不会因行情暴跌被系统强平卖出，但它的正浮盈也被死死锁住无法替同账户的空头期货“续命”；若遇到期货快爆仓，用户必须在 `IM > 100%` 之前趁自己还有操作权时主动卖掉盈利的买权换取 `CashBalance`。
