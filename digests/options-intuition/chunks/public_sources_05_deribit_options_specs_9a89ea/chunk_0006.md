# 精读笔记：`05_deribit_options_specs.md` — chunk_0006 (6/15)

- **来源文件**：`public_sources/05_deribit_options_specs.md`
- **原文位置锚点**：`[L731-L904]`（对应 `Cross Portfolio Margin Components`、`Cross Portfolio Margin Delta Shock / Roll Shock`、`Portfolio Margin Models Specification`、`AdjustedSimulatedPNL`、`AmountToBeDampened` 与 `Covered calls using offset currencies as collateral (X:PM)`）
- **核心主题**：X:PM 风险矩阵的 9 档格网（$-4\sim +4$）与多币种 USD 折算规则、Extended Table 的折扣因子 `MarginMultiplier` 与阻尼减震项 `AmountToBeDampened` 精确公式（对比线性与反向合约）、以及 PM 账户下“纯买方期权组合也能爆仓”和“仅作抵消用途抵押品（Offset Currencies）做备兑看涨期权的强平陷阱”。

---

## 一、核心论点与完整逻辑链

1. **X:PM 风险矩阵格网结构与多币种 USD 折算** `[L734-L756]`
   - **主风险矩阵 9 档格网**：对每个交易对定义 `Price Range`（如 16%），标的价格变动分档编号为 **`-4, -3, -2, -1, 0, +1, +2, +3, +4`**，对应涨跌幅为 $\text{bucket} \times \frac{\text{Price Range}}{4}$（例：若 Price Range = 16%，则 `-3` 档位测试 $-3 \times 16\%/4 = -12\%$）。每档叠加 Volatility Range Up / Same / Down 3 种波动率情景。
   - **Extended Table（尾部扩展表）**：默认在极端价格变动（如 $-66\%, -33\%, +50\%, +100\%, +200\%, +300\%, +400\%, +500\%$）且**仅在 Volatility Range Up** 下测试。*(细节备注：`stETH` 在 Extended Table 中并入 `ETH` 分桶。)*
   - **USD 汇总折算**：先分别沿用 S:PM 算法算出各结算货币的情景盈亏，随后 USDC/USDT 结算品种乘以 `USDC_USD` / `USDT_USD` 指数，BTC/ETH 结算品种乘以 `BTC` / `ETH` 指数，全部统一折算为 **USD** 盈亏。部分币种适用抵押品折价率（haircuts）。
   - **总公式**：$\text{Position IM} = \text{Worst Case Loss (含扩展表)} + \text{Delta Shock} + \text{Roll Shock}$；$\text{MM} = \text{Position IM} \times \text{MM Factor}$（默认 **0.80**）。

2. **X:PM 下的 Delta Shock 与 Roll Shock（全 USD 化）** `[L757-L806]`
   - 与 S:PM 的结构公式同源，核心差别在于：
     - **Delta Shock**：乘以 `StableIndex`（BTC/ETH 结算取 `1`，USDC 结算取 `USDC_USD Index`，USDT 结算取 `USDT_USD Index`），且公式外层不再除以 `Index`，直接产出 **USD** 金额；
     - **Roll Shock**：直接将各到期日净 Delta 乘以美元指数转化为 $\text{NetNotionalUSD}\Delta = \text{Net Delta} \times \text{Index in USD}$ 与 $\text{NetNotionalUSD}\Delta_2$，按基础货币汇总（永续合约视作剩余期限 $= 0$ 的独立到期日）。

3. **Extended Table 的精确折扣与阻尼公式（防止尾部情景过度惩罚小仓位）** `[L846-L876]`
   - 风险矩阵主表之外，Extended Table 的模拟盈亏 $\text{SimulatedPNL}$ 不直接全额计入，而是先乘以折扣系数 `MarginMultiplier`，再扣减阻尼免赔额 `AmountToBeDampened`：
   - **第一步：计算 `MarginMultiplier`** `[L852]`：
     $$\text{MarginMultiplier} = \frac{\text{ExtendedFactor} \times \text{PriceRange}}{|\text{PriceMove}|}$$
   - **第二步：计算 `AdjustedSimulatedPNL`** `[L856-L862]`：
     - 对于 **S:PM 下的线性合约（USDC/USDT 结算）** 及 **X:PM 下的全部合约**：
       $$\text{AdjustedSimulatedPNL} = \text{SimulatedPNL} \times \text{MarginMultiplier}$$
     - 对于 **S:PM 下的反向合约（BTC/ETH 结算）**：
       $$\text{AdjustedSimulatedPNL} = \text{SimulatedPNL} \times \text{MarginMultiplier} \times \frac{1 + \text{PriceMove}}{1 + \text{Sign}(\text{PriceMove}) \times \text{PriceRange}}$$
       *(逻辑解析：币本位反向合约下，币价暴涨 $1+\text{PriceMove}$ 倍时，同样美元亏损折算成币的数量会缩水 $1/(1+\text{PriceMove})$，而上式分子 $(1+\text{PriceMove})$ 正是在反向调整这一非线性缩放差异。)*
   - **第三步：计算 `AmountToBeDampened`（免赔阻尼额）** `[L866-L875]`：
     - 按基础货币加总各合约行（`BTCDVOL` 并入 `BTC`），仅当仓位大到超过 `ExtendedDampener` 门槛时，扩展表才真正产生额外保证金影响：
     - **S:PM 线性合约 & X:PM 全部合约**：
       $$\text{AmountToBeDampened} = \min\left(\left(\max\left(\frac{|\text{PriceMove}|}{\text{PriceRange}}, 1\right) - 1\right) \times \text{ExtendedDampener},\; |\text{AdjustedSimulatedPNL}|\right)$$
     - **S:PM 反向合约**：
       $$\text{AmountToBeDampened} = \min\left(\frac{\left(\max\left(\frac{|\text{PriceMove}|}{\text{PriceRange}}, 1\right) - 1\right) \times \text{ExtendedDampener}}{(1 + \text{Sign}(\text{PriceMove}) \times \text{PriceRange}) \times \text{Index}},\; |\text{AdjustedSimulatedPNL}|\right)$$

4. **PM 账户的两大反直觉风控边界** `[L810-L815, L898-L904]`
   - **边界 1：纯买方期权组合在 Portfolio Margin 下也可能被强平！** `[L810-L815]`
     - 在标准保证金（SM）账户中，买期权全额付清权利金，后续永远不会被强平；但在 PM 账户中，由于买方期权价值计入 `Margin Balance`（等于 `Equity`），系统允许用已有买方期权的浮盈/市值作为杠杆去开更多仓位，或当波动率暴跌（Vega 亏损）/时间衰减（Theta 亏损）导致组合净值跌破 `0.8 * Worst Case` 时，**纯 Long Options 账户依然会被触发强平**！若交易者只打算纯买期权且想绝对杜绝强平，应留在标准保证金（SM）子账户。
   - **边界 2：X:PM 下使用 Offset-Only 抵押品做 Covered Call 的强平陷阱** `[L898-L904]`
     - 某些币种（Offset currencies）不是完整的跨币种抵押品：它们能在 Risk Matrix 中**抵消同一币种上涨方向的空头看涨期权风险（upside risk）**，但**不计入账户的 `Margin Balance`**（`Margin Balance` 只包含 BTC, ETH, USDC, USDT, PAXG 等全功能跨币种抵押品）。
     - **翻车逻辑链**：当标的币价暴涨时，卖 Call 产生了巨额浮亏，会直接吞噬账户里作为 `Margin Balance` 的 USDC；虽然 Risk Matrix 里你的 Offset Currency 涨了并在模拟表里抵消了 Call 的风险，但**你的 `Margin Balance`（仅统计 USDC 等）已经下跌**，且波动率上升情景还产生了额外的 MM 要求——最终导致 `MM / Margin Balance > 100%` 惨遭强平！

---

## 二、边界条件、反例、局限性与常见误区

1. **常见误区 1：“买期权最大亏损就是权利金，永远不会爆仓”** `[L810-L815]`：
   - 仅在 **标准保证金（SM）账户** 成立！一旦开启 **Portfolio Margin（S:PM 或 X:PM）**，多头期权在风险矩阵中的下跌情景（或波动率下降情景）会产生正的 Worst Case Loss 保证金需求，若交易者以极低现金余量+买权市值加杠杆，纯多头期权账户同样面临强平。
2. **常见误区 2：误把 Offset Currency 当成全额 Margin Balance 做备兑卖 Call** `[L898-L904]`：
   - 用仅支持 Offset 的山寨币现货抵押去卖该币种的 USDC Call，行情暴涨时即使手里拿着现货“备兑”，依然可能因为 USDC 保证金余额被空头 Call 浮亏拖成负值而爆仓。必须在账户中额外留足 BTC/ETH/USDC/USDT 等核心抵押品。
3. **PM 模型参数可编程审计**：
   - 所有隐藏参数（`Extended Dampener`, `Price Range`, `Volatility Range Up/Down`, `Min Volatility For Shock Up`, `Short Term Vega Power`, `Long Term Vega Power`, `Delta Total Liquid. Shock Threshold`, `Max Delta Shock`, `Annualised % move risk`）均可通过 API `public/pme/get_params` 实时拉取 `[L819-L832]`。
