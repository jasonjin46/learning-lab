# 精读笔记：`05_deribit_options_specs.md` — chunk_0005 (5/15)

- **来源文件**：`public_sources/05_deribit_options_specs.md`
- **原文位置锚点**：`[L539-L730]`（对应 `Mark Prices` 全节与 `Portfolio Margin` 全节，含 S:PM、Delta Shock、Roll Shock 与 X:PM）
- **核心主题**：Deribit 标记价格（Mark Price）的五重抗操纵合成引擎；组合保证金（Portfolio Margin）的两大模式——隔离组合保证金（S:PM）与跨币种组合保证金（X:PM）的压力测试风险矩阵（Risk Matrix）、扩展尾部表（Extended Table）、大额 Delta 流动性冲击附加费（Delta Shock）与期限错配冲击（Roll Shock）的精确数学公式。

---

## 一、核心论点与完整逻辑链

1. **Mark Price（标记价格）五步合成机制与交易警示** `[L539-L630]`
   - **定位**：Mark Price 用于计算未实现盈亏、保证金占用与触发强平，核心目标是抗插针、抗流动性瞬时枯竭、抗盘口欺诈（spoofing）。
   - **重要警告**：由于包含了 EMA 平滑与闪电崩盘保护带宽，Mark Price 对真实剧烈行情存在**刻意滞后**（常会落在当前盘口买卖价差之外），因此**绝不能把 Mark Price 当作下单定价或交易信号依据** `[L554]`。
   - **五重构建模块（针对定期期货为核心流程）**：
     1. **期权隐含远期（Implied forward from options，仅定期期货）**：对多个行权价用 Put-Call Parity 反推合成远期买/卖价，选取隐含价差最窄的行权价，作为“虚拟流动性”注入期货盘口（因为长端期权往往比长端期货更活跃）；
     2. **深度加权平均价（VWAP）**：按设定名义深度分别计算买方与卖方订单簿的 VWAP（而非只看买一/卖一），并将中间价局部限制在可执行最优买卖价的窄区间内；
     3. **期限结构一致性约束（Term structure consistency，仅定期期货）**：用相邻到期日合约插值/外推公平升贴水，将 Mark Price 限制在期限结构理论值的可配置百分比带宽内，防止冷门到期日价格脱轨；
     4. **期货升贴水 EMA 平滑**：并非直接对期货绝对价做 EMA，而是对 **基差（$\text{Futures price} - \text{Index price}$）** 做时间窗口 EMA，再加回现货指数 $\text{Index price}$——既过滤微结构噪音，又保证紧跟现货指数锚点；
     5. **围绕指数的动态最终带宽限制**：最后一道硬边界限制，防止到期前瞬时偏离引发连环误强平。

2. **隔离组合保证金（S:PM, Segregated Portfolio Margin）的四大核心组件** `[L634-L720]`
   - **基本原则**：不同结算货币（BTC / ETH / USDC 等）完全隔离；同一结算货币下的全部期权、期货、永续合并做整体压力测试，不再套用标准账户的简单 IM/MM 公式。
   - **组件 1：主风险矩阵（Risk Matrix）** `[L659-L660]`
     - 标的资产价格变动范围（例如 $\pm 16\%$），均匀切分为 **9 个价格档位（buckets）**（包含 $0\%$ 零变动档）；
     - 每个价格档位叠加 **3 种波动率压力情景**（Volatility Range Up / Same / Down），共形成 $9 \times 3 = 27$ 个基础情景格。
   - **组件 2：尾部扩展表（Extended Table）** `[L661-L665]`
     - 专门针对**大规模卖空深度虚值（OTM）期权**的尾部暴雷风险，测试极端价格跳跃情景（例如 **$-66\%, -33\%, +50\%, +100\%, +200\%, +300\%, +400\%, +500\%$**）；
     - **四条限定规则**：① 仅在 **Volatility Range Up（波动率上移）** 下计算；② 仅计入模拟盈亏的一个**比例系数（fraction）**；③ 叠加**衰减器（dampener）**平滑极端值。
   - **组件 3：Delta Shock（大额净 Delta 流动性平仓冲击附加费）** `[L673-L690]`
     - **风控逻辑**：如果账户有巨额净 Delta（强平砸盘时盘口承接不住），且**买权（long options）的 Delta 不直接无条件抵消期货/空头期权的 Delta——只有当买权 Delta 确实能冲减 `Delta2` 时才允许抵消**！
     - 设 $\text{Delta1} = \text{多头期权净 Delta}$，$\text{Delta2} = \text{空头期权净 Delta} + \text{期货 Delta}$，则触发冲击检查的净敞口为：
       $$\text{DeltaForShock} = \begin{cases} \left|\min(\max(\text{Delta1} + \text{Delta2},\; \text{Delta2}),\; 0)\right|, & \text{if } \text{Delta2} < 0 \\ \left|\max(\min(\text{Delta1} + \text{Delta2},\; \text{Delta2}),\; 0)\right|, & \text{if } \text{Delta2} \ge 0 \end{cases}$$
       *(直观解读：如果期货+卖权净空头 $\text{Delta2} = -100$，而买权多头 $\text{Delta1} = +150$，则 $\min(\max(+50, -100), 0) = 0$，完全抵消无冲击；但若买权多头是 $+30$，则剩余 $-70$ 无法被抵消，计入冲击；最关键的是如果 $\text{Delta1} = -50$（同向），$\max(-150, -100) = -100$，买权的多头同向负 Delta 不额外放大这部分计算，只取 `Delta2` 或抵消后的残余。)*
     - 折算成美元 Delta 超出流动性阈值 `DeltaTotalLiquidityShockThreshold` 的部分，按永续/定期期货的标准保证金梯度（`Increment`）加收，并受 `MaxDeltaShock` 封顶限制：
       $$\text{DeltaShock} = \sum_{\text{eachCurrencyPair}} \frac{\min\big[\max(\text{DeltaForShock}\times\text{Index} - \text{Threshold},\; 0)\times\text{DeltaForShock}\times\text{Increment},\; \text{MaxDeltaShock}\times\text{Index}\times\text{DeltaForShock}\big]}{\text{Index}} \times M_{\text{linear}}$$
       （其中反向合约 $M_{\text{linear}} = 1$，线性 USDC/USDT 合约 $M_{\text{linear}} = \text{Index versus settlement currency}$。）
   - **组件 4：Roll Shock（跨到期日基差/期限错配冲击）** `[L691-L718]`
     - 防止“买近月期货对冲远月期货/期权”的表面 Delta 中性组合在基差剧烈波动时爆仓（永续合约视为剩余期限 $= 0$ 的独立到期日）。
     - 对每个到期日分别以类似 `DeltaForShock` 的单边抵消逻辑计算 `Minimum Roll Shock`（乘以 `Min Annualised Move`，API 中字段为 `min_annualised_move`）与 `Annualised Roll Shock`（权重系数为 $\max(e^{\text{Annualised Move Risk}\times \text{Years to Expiry}} - 1,\; \text{Min Annualised Move})$），取两者最大值按基础货币汇总。
   - **最终 S:PM 保证金汇总公式** `[L668-L670]`：
     $$\text{Position IM} = \text{Worst Case Loss (Risk Matrix + Extended Table)} + \text{Delta Shock} + \text{Roll Shock}$$
     $$\text{Maintenance Margin (MM)} = \text{Position IM} \times \text{MM Factor}\quad (\text{默认 } \mathbf{0.80})$$
     $$\text{Final IM} = \text{Position IM} + \text{IM}_{\text{open orders}} + \text{IM}_{\text{MMP Settings}}$$

3. **跨币种组合保证金（X:PM, Cross Portfolio Margin）核心规则** `[L720-L730]`
   - **核心突破**：允许将不同币种净值（如 BTC、ETH、USDC、USDT）作为通用抵押品支持任意衍生品交易（净值本身在风险矩阵中被视为一个现货头寸）。
   - **四大结构差异（vs S:PM）**：
     1. 风险矩阵**按基础货币（base currency）分组而非按结算货币分组**，再折算为 **USD** 相加汇总；**不同基础资产之间绝不进行风险对冲抵消**（例如空 BTC 不能降低多 ETH 的保证金）；
     2. `Roll Shock` 直接按基础货币计算（不再先按结算货币隔离）；
     3. `Delta Shock` 依然按**具体交易对（currency pair）**独立计算——因此若做多 `BTC-PERPETUAL` 同时做空 `BTC_USDC-PERPETUAL` 形成巨大跨币对持仓，依然会被征收 Delta Shock！
     4. 输出以 **USD** 为主账本（UI 中的 BTC/ETH/USDC/USDT 余额与保证金之和**不再等于** USD 总余额和总保证金，仅作向后兼容折算展示）。

---

## 二、边界条件、反例、局限性与常见误区

1. **常见误区 1：在 S:PM/X:PM 中认为“买深度虚值期权+卖近月期货”实现绝对 Delta=0 就零保证金** `[L676-L718]`：
   - 反例：当仓位规模庞大超过 `DeltaTotalLiquidityShockThreshold` 时，`Delta Shock` 会限制多头期权 Delta 的抵消边界，且即使跨期限 Delta 完全中和，远近月期限差也会触发显著的 `Roll Shock`（期限越长，$e^{\text{Annualised Move Risk}\times T}-1$ 越大）；此外还有 **Extended Table** 针对 $-66\% \sim +500\%$ 的尾部情景惩罚卖方虚值敞口。
2. **常见误区 2：用 Mark Price 挂单吃单或做回测成交价** `[L554]`：
   - 行情暴动时，因基差 EMA 平滑和带宽限制，Mark Price 可能显著滞后于真实订单簿买一/卖一价，按 Mark Price 发单会立即错失成交或产生偏离预期滑点。
3. **S:PM 维持保证金比例常数**：
   - 默认 `MM Factor = 0.80`（即 MM 为 Position IM 的 80%），这意味着在 Portfolio Margin 下，账户维持保证金线距离开仓初始保证金线（缓冲带仅有 20%！）远比标准保证金账户（MM 往往是 IM 的 50%~75%）**更加紧凑**，一旦达到 IM 上限满仓开单，极小的波动率抬升或标的小幅逆向波动就会逼近强平线！
4. **X:PM 的跨结算货币基差陷阱** `[L729]`：
   - 即使同时持有等量反向的 `BTC-PERPETUAL`（币本位）和 `BTC_USDC-PERPETUAL`（USDC 本位），由于 `Delta Shock` 按交易对分别校验，超大仓位套利依然会被额外占用保证金。
