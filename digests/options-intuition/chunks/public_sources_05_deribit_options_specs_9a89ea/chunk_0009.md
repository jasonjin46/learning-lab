# 精读笔记：`05_deribit_options_specs.md` — chunk_0009 (9/15)

- **来源文件**：`public_sources/05_deribit_options_specs.md`
- **原文位置锚点**：`[L1236-L1381]`（对应 `Margin calculations` SM vs PM 精确对比表，以及 `Margin calls` 全节：实时强平机制、四类邮件触发阈值、Cross-Collateral Liquidation 自动换币机理）
- **核心主题**：Standard Margin 与 Portfolio Margin 在 `Equity`、`Margin Balance`、`Initial Margin`、`Maintenance Margin`、`Session Profits`、`Available for Withdrawal` 上的逐项公式差异；以及 Deribit **“无宽限期实时强平”** 规则、IM>100% 与 MM>100% 的控制权切换边界、以及与衍生品强平完全不同的“跨币种负净值自动现货再平衡（Cross-Collateral Liquidation）”。

---

## 一、核心论点与完整逻辑链

1. **Standard Margin (SM) vs Portfolio Margin (PM) 核心账户变量对照表** `[L1288-L1301]`
   - **`CashBalance`**：所有出入金、期权权利金收付、结算/交割、修正、费用与保险注入的代数和。
   - **`Equity`（净值，SM 与 PM 相同）**：
     $$\text{Equity} = \text{CashBalance} + \sum_{\text{Futures}}(\text{UPL} + \text{RPL}) + \sum_{\text{Options}}\text{Value}$$
   - **`MarginBalance`（保证金余额——两者最核心的分水岭！）** `[L1294]`：
     - **SM**：$\text{MarginBalance}_{\text{SM}} = \text{CashBalance} + \sum_{\text{Futures}}(\text{UPL} + \text{RPL}) = \text{Equity} - \sum_{\text{Options}}\text{Value}$
       *(深刻含义：在 SM 下，**买方期权的当前市值/浮盈完全不计入 `MarginBalance`**！即使你买的 Call 赚了 10 倍，这部分价值也无法用来抵扣其他卖权或期货的保证金；反之，空头期权卖方收到的权利金在 `CashBalance` 里，而空头期权的负债市值（负的 Option Value）则在 `IM/MM` 里以 `+ Mark Price` 的形式加回要求。)*
     - **PM**：$\text{MarginBalance}_{\text{PM}} = \text{Equity}$（直接包含全部期权市值，允许用买方期权价值对冲/充当组合保证金）。
   - **`InitialMargin` 与 `MaintenanceMargin`** `[L1295-L1296]`：
     - **SM**：逐合约 IM/MM 求和（IM 另加挂单保证金 `OpenOrderMargin`）；
     - **PM**：$\text{IM}_{\text{PM}} = \text{Worst Case Loss} + \text{Delta Shock} + \text{Roll Shock} + \text{Decoupling Shock} + \text{Effective Equity Margin}$；$\text{MM}_{\text{PM}} = \mathbf{0.8 \times \text{IM}_{\text{PM}}}$。
   - **`Projected IM / MM`（到期前 30 分钟收敛）** `[L1297]`：剔除最近一次将到期的合约算出的预估保证金；在到期前 30 分钟内，实际 IM 和 MM 会逐渐向 `Projected IM / MM` 收敛。
   - **`SessionProfits` 与 `AvailableForWithdrawal`** `[L1299-L1300]`：
     - **SM**：$\max\big(0,\; \sum_{\text{Futures}}(\text{UPL}+\text{RPL}) + \sum_{\text{Options}}\text{RPL} + \sum_{\text{Short Options}}\text{UPL}\big)$（注意：**SM 不包含 Long Options 的 UPL**！）；
     - **PM**：$\max\big(0,\; \sum_{\text{Futures}}(\text{UPL}+\text{RPL}) + \sum_{\text{Options}}(\text{UPL}+\text{RPL})\big)$；
     - 可提现金额永远为 $\text{AvailableBalance} - \text{SessionProfits}$（当天未跨 08:00 UTC 结算的会话盈利不可提现）。

2. **Deribit 的“无传统追保（No Margin Call Grace Period）”四阶段风险状态机** `[L1304-L1372]`
   - Deribit 采用实时 24/7 盯市，**不存在传统券商“发追保通知给你几小时补钱”的变动保证金宽限期**。邮件仅是事后提醒，回复邮件或联系客服无法暂停强平。
   - **状态 1：`IM > 100%` of Margin Balance（限制开仓期）** `[L1326]`：
     - 触发条件：$\text{InitialMargin} > \text{MarginBalance}$，但 $\text{MM} \le \text{MarginBalance}$。
     - 引擎动作：拒绝所有会增加保证金的新订单，并**撤销所有会增加保证金的现有挂单**；**不会强平任何现有持仓**。交易者仍可自行下“降低保证金”的减仓单或入金。
     - *(PM 特有难点 `[L1361]`：在 PM 下，如果某个合约原本在做对冲，平掉它反而会升高组合保证金！此时若 `IM > 100%`，你尝试平掉这腿对冲单也会被拒单。)*
   - **状态 2：`MM > 100%` of Margin Balance（增量强平期）** `[L1327]`：
     - 触发条件：$\text{MaintenanceMargin} > \text{MarginBalance}$。
     - 引擎动作：**瞬间接管账户**，交易者丧失下单与撤单权（包括不能自己下平仓单）；引擎以约 **每秒一轮（1 round per second）** 的频率增量发单减仓，一旦 MM 回落到 Margin Balance 以下立即停止并将控制权还给用户。
     - *(PM 特有警告 `[L1370]`：强平引擎在 PM 下为了降风险，可能会**主动新开或加仓永续/期货做 Delta 对冲**；强平结束后这些对冲仓位会留在账户里由用户自己负责！)*
   - **状态 3：`Close-out Margin`（接管/自动减仓期）** `[L1328]`：
     - 比 MM 更紧迫的阈值：符合条件的仓位绕过公开订单簿直接移交 **LSP（流动性支持计划）做市商**；若 LSP 额度耗尽，则触发 **ADL（自动减仓）** 强行对敲对手方盈利账户。
   - **状态 4：`Bankruptcy`（穿仓破产）** `[L1329]`：
     - 平仓后 Equity 跌为负值：由**保险基金（Insurance Fund）**填补缺口；极端情况下若保险基金耗尽才启用社会化分摊（Socialized Loss，原文注明 **Deribit 历史上从未发生过社会化分摊** `[L1329]`）。

3. **邮件通知的滞后与节流规则（切勿当作风控系统）** `[L1332-L1342]`
   - `Margin call notifications`（IM>100%）：每 **24 小时**最多发一封（若已触发 MM 强平则不发此邮件）；
   - `Liquidation notifications`（MM>100%）：**强平必须持续运行满 20 秒以上才发送**，之后每 **10 分钟**最多一封（即 20 秒内完成强平恢复的闪电强平根本不会发邮件！）；
   - `Close-out email`：每 **10 分钟**最多一封；
   - `Rebalance notifications`：跨币种现货强平换币时发送，每 **10 分钟**最多一封。

4. **Cross-Collateral Liquidation（跨币种再平衡换币 $\ne$ 衍生品强平）** `[L1330, L1373-L1381]`
   - 在 `X:SM` / `X:PM` 中，即使全账户总维持保证金充裕，某单一结算货币的净值也可能因亏损变成负值。一旦该负净值跌破**绝对限额（absolute limit）或相对限额（relative limit）**，系统会自动在现货市场卖出账户内正净值币种来买入该负净值币种。
   - **费率惩罚**：该现货换币订单收取 **1% 总手续费（从买入的币种中扣除，额外强平费归入保险基金）**；且在负净值持续期间按小时/日持续收取 `Negative equity fee`（负净值抵押费）。此过程**不关闭任何期权/期货衍生品持仓**。

---

## 二、边界条件、反例、局限性与常见误区

1. **常见误区 1：“等收到 Deribit 的 Margin Call 邮件我再充钱/平仓”** `[L1308, L1336-L1340]`：
   - 致命错误！邮件没有任何宽限期含义，且强平通知有 **20 秒延迟门槛**、普通 IM 警告每 24 小时只发一封——往往你看到邮件时强平早已执行完毕甚至已二次触发。必须通过页面或 WebSocket API 实时监控 `maintenance_margin > margin_balance`。
2. **常见误区 2：在 SM 账户里买了看涨期权大赚 10 倍，以为能直接给空头期货/卖权抗单** `[L1294]`：
   - 在 `S:SM` / `X:SM` 中，$\text{MarginBalance} = \text{Equity} - \sum\text{Options Value}$，买权市值被彻底抠除在保证金余额之外！只有先手动平仓变现成 `CashBalance`，或者事先切换为 Portfolio Margin（PM），买权浮盈才能救仓。
3. **PM 下 IM>100% 时的“平仓锁死悖论”** `[L1361]`：
   - 当账户因卖跨式组合+期货对冲处于高保证金状态且 IM>100% 时，若你想“先平掉买权/期货保护腿”释放现金，系统会判定该动作**增加了组合保证金**而直接拒绝你的平仓单！你只能同时打包（Combo）平仓，或直接平掉风险最大的空头腿。
4. **跨币种账户的隐性 1% 换币税** `[L1377]`：
   - 若账户只有 BTC 抵押品却做空 `ETH_USDC` 期权并产生 USDC 浮亏（一旦 USDC 净值跌破负净值触发线），即使账户总保证金率才 30%，系统也会直接按市价卖你的 BTC 买 USDC 并额外抽走 **1%** 费用！交易者应提前主动在现货换币或留足少量对应结算币防止触发 `is_rebalance`。
