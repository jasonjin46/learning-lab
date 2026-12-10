# 精读笔记：`05_deribit_options_specs.md` — chunk_0003 (3/15)

- **来源文件**：`public_sources/05_deribit_options_specs.md`
- **原文位置锚点**：`[L285-L399]`（对应 `Linear option contract specifications` 完整 7 币种规格表、2025-07-15 USDC 锚定备注、Linear Black-Scholes 公式、交易带宽、Post-Only/IV 订单与 Mistrade 规则）
- **核心主题**：Deribit 7 大线性 USDC 期权合约（`BTC_USDC`, `ETH_USDC`, `AVAX_USDC`, `HYPE_USDC`, `SOL_USDC`, `TRX_USDC`, `XRP_USDC`）的合约乘数、最小下单量、Tick Size、标准保证金率公式、线性 Black 公式以及 USD/USDC 锚定对跨币种估值的影响。

---

## 一、核心论点与完整逻辑链

1. **7 大 Linear USDC 期权合约乘数与微观规格矩阵** `[L287-L326]`
   - 合约命名：`BASE_USDC-DDMMMYY-STRIKE-SIDE`（对低于或接近 1 美元的标的行权价，API 中用 `xdyyyy` 表示小数点，如 `d` 代表 `.` `[L324]`）。
   - **合约乘数（`contract_size` / `ContractMultiplier`）与最小下单/大宗门槛**：
     - `BTC_USDC`：乘数 **1**；最小下单 **0.01** 张；Tick 价 $\le 3000$ 为 **5 USDC**，$>3000$ 为 **20 USDC**；最小大宗 **25** 张（25 BTC 名义）。
     - `ETH_USDC`：乘数 **1**；最小下单 **0.1** 张；Tick 价 $\le 50$ 为 **0.2 USDC**，$>50$ 为 **1 USDC**；最小大宗 **250** 张（250 ETH 名义）。
     - `AVAX_USDC`：乘数 **100**；最小下单 **1** 张；Tick 价 $\le 0.1$ 为 **0.0005**，$>0.1$ 为 **0.0020 USDC**；最小大宗 **25** 张（2,500 AVAX 名义）。
     - `HYPE_USDC`：乘数 **10**；最小下单 **1** 张；Tick 价 $\le 0.5$ 为 **0.002**，$>0.5$ 为 **0.01 USDC**；最小大宗 **150** 张（1,500 HYPE 名义）。
     - `SOL_USDC`：乘数 **10**；最小下单 **1** 张；Tick 统一 **0.01 USDC**；最小大宗 **150** 张（1,500 SOL 名义）。
     - `TRX_USDC`：乘数 **10,000**；最小下单 **1** 张；Tick 价 $\le 0.01$ 为 **0.00005**，$>0.01$ 为 **0.0001 USDC**；最小大宗 **25** 张（250,000 TRX 名义）。
     - `XRP_USDC`：乘数 **1,000**；最小下单 **1** 张；Tick 统一 **0.0005 USDC**；最小大宗 **75** 张（75,000 XRP 名义）。
   - **API 字段区分**：$\text{Amount} = \text{Contract\_size} \times \text{Quantity}$（例如买 5 张乘数为 1000 的 XRP 期权，报价 2 USDC，则 `Quantity = 5`，`Amount = 5000`，权利金成本 $= 5000 \times 2 = 10{,}000$ USDC；API 里的 `lot_size` 为保留字段不影响下单量 `[L302]`）。

2. **标准保证金（SM）账户下 Linear 期权的保证金公式与风险参数对比** `[L304-L322]`
   - 买方同样在开仓时全额支付 USDC 权利金，无后续保证金要求（正浮盈锁在仓位内不可提取）。
   - **BTC_USDC 卖方保证金（单位：USDC）**：
     - **IM（Short Call）**：$\max\left(0.15 - \frac{\text{OTM Amount}}{\text{Underlying Mark Price}},\; 0.10\right) \times \text{Index} + \text{Mark Price}$，其中 $\text{OTM Amount} = \max(\text{Strike} - \text{Underlying Mark Price}, 0)$。
     - **IM（Short Put）**：$\max\left(\left(0.15 - \frac{\text{OTM Amount}}{\text{Underlying Mark Price}}\right) \times \text{Index},\; 0.10 \times \text{Strike}\right) + \text{Mark Price}$，其中 $\text{OTM Amount} = \max(\text{Underlying Mark Price} - \text{Strike}, 0)$。
     - **MM（Short Call）**：$0.075 \times \text{Index} + \text{Mark Price}$；
     - **MM（Short Put）**：$0.075 \times \min(\text{Index}, \text{Strike}) + \text{Mark Price}$。
   - **ETH_USDC（及高波动币种梯度）卖方保证金**：
     - 系数从 BTC 的 `(0.15, 0.10, 0.075)` 抬高至 **`(0.20, 0.13, 0.10)`**！即 IM 基准系数 **20%**、深度虚值下限 **13%**、MM 系数 **10%**（公式结构与 BTC 完全对称）。
   - **通用交易风控阈值** `[L313-L322]`：
     - 强平费：**0.19% of Index price**；
     - 标准账户空头期权最大总仓位限制：**1,000,000 USDC**（各币种合计或同类限额）；
     - Mistrade 错价修正阈值：偏离 Mark Price **10% of the index price**。

3. **2025-07-15 重大规则锚定：USD vs USDC 双轨估值** `[L329]`
   - 自 **2025 年 7 月 15 日**起，`BTC-USDC` 指数锚定（pegged）`BTC-USD` 指数，`ETH-USDC` 指数锚定 `ETH-USD` 指数——这意味着在**到期交割与合约结算时假设 1 USDC = 1 USD（平价）**。
   - **关键例外**：在跨币种账户（`X:SM` 和 `X:PM`）中进行**抵押品估值、净值（equity）与 USD 计价保证金余额计算时，依然采用真实市场 USDC/USD 汇率**（防止稳定币脱锚时抵押品估值虚高）。

4. **线性期权定价公式（Black-76 形式）与交易带宽** `[L332-L368]`
   - **无独立贴现因子的 Black 公式**：
     $$C = F \cdot N(d_1) - K \cdot N(d_2), \quad P = K \cdot N(-d_2) - F \cdot N(-d_1)$$
     $$d_1 = \frac{\ln(F/K) + (\sigma^2/2)T}{\sigma\sqrt{T}}, \quad d_2 = d_1 - \sigma\sqrt{T}$$
     *(注：对比 chunk_0002 的反向期权，线性 USDC 期权直接以远期价 $F$ 入式且不乘 $e^{-RT}$，因为 Deribit 保证金衍生品本质上属于期货型/每日盯市保证金风格，无现金流融资贴现差。)*
   - **允许交易带宽**：上限为“标的价格上涨 **6%** + 波动率上移情景（volatility range up）”下的最高潜在价值；下限为“标的价格下跌 **6%** + 波动率下移情景（volatility range down）”下的最低潜在价值。超出带宽的订单**不会被系统接受（will not be accepted）** `[L363-L365]`。

---

## 二、边界条件、反例、局限性与常见误区

1. **Short Put 维持保证金在 Linear vs Inverse 下的惊人反差**：
   - 在 Linear USDC 下，Short Put 的 MM 是 $0.075 \times \min(\text{Index}, \text{Strike}) + \text{Mark Price}$（BTC）；当币价腰斩跌穿 Strike 时，基础缓冲项反而随 $\text{Index}$ 缩小至 $0.075 \times \text{Index}$，核心风险由不断涨大的 $\text{Mark Price} \approx K - S$ 承担，但总亏损严格封顶于 $K$（不会像反向期权那样产生非线性双倍加速爆仓）。
2. **常见误区：以为“1 张山寨币期权 = 1 个山寨币”** `[L302-L303]`：
   - 在下单和计算 API `Amount` 时，若忽略 AVAX(100)、SOL(10)、XRP(1,000)、TRX(10,000) 的合约乘数，仓位名义价值会被误判 **10 倍至 10,000 倍**！切记屏幕报价永远是“**单币（per 1 coin）**”权利金，而实际成交资金与盈亏必须乘以合约乘数。
3. **稳定币脱锚（USDC De-peg）的双轨边界效应** `[L329]`：
   - 若未来再次发生类似 2023 年 3 月 SVB 事件的 USDC 脱锚（如 1 USDC = $0.90 USD），虽然 `BTC_USDC` 期权仍按 `BTC-USD` 价格名义结算为 USDC，但交易者在 `X:PM` 跨币种账户中的 USDC 保证金折算成 USD 权益时会瞬间缩水 10%，可能意外触发跨币种强平！
4. **Mistrade 阈值口径差异**：
   - 反向期权 Mistrade 阈值是固定币本位绝对值（0.05 BTC/ETH），而 Linear USDC 期权是标的指数的相对比例（**10% of index price**），例如 BTC 在 \$100,000 时需偏离 Mark Price 超过 **\$10,000** 才构成错价撤单条件，极其宽松，防错下单主要靠 6% 价格带宽拦截。
