# 精读笔记：`05_deribit_options_specs.md` — chunk_0011 (11/15)

- **来源文件**：`public_sources/05_deribit_options_specs.md`
- **原文位置锚点**：`[L1525-L1692]`（对应 `Cross-collateral liquidation` 补充、`DVOL Futures` 全节、`IV Order - Options`、`USD Order - Options` 与 `Option Combo Order` 全节）
- **核心主题**：DVOL 隐含波动率指数期货（`BTCDVOL_USDC`）的合约规格、每点 1 USDC 与 0.1 BTCDVOL 乘数及周三 60 分钟 TWAP 交割规则；期权高级挂单（IV Order、USD Order 与 Combo Order）的刷新延迟、到期前 15 分钟自动撤单红线以及 Post-Only 与 TIF 机制。

---

## 一、核心论点与完整逻辑链

1. **DVOL 波动率期货（`BTCDVOL_USDC-DDMMMYY`）核心合约设计** `[L1538-L1570]`
   - **标的定义与计量**：跟踪 BTC DVOL 指数，每指数点 **1 USDC**，单张合约规模 **0.1 BTCDVOL**（即指数变动 10 点对应 1 张合约盈亏 1 USDC），线性 USDC 结算，属 **Tier 6**（最大杠杆 **10x**，最高持仓限额 `Max Amount = 50,000 BTCDVOL`）。
   - **Mark Price 合成**：
     $$\text{Mark Price} = \text{Index Price} + \text{EMA}_{30\text{s}}(\text{Futures Market Price} - \text{Index Price})$$
     其中 `Market Price` 取限幅在当前 `[Best Bid, Best Ask]` 区间内的最新成交价（若最新成交低于 Best Bid 则夹逼为 Best Bid，高于 Best Ask 则夹逼为 Best Ask）。
   - **交割与到期时间差异（极易搞混！）**：
     - 普通 BTC/ETH 期货与期权在**周五 08:00 UTC**（或每日）到期且交割价取 **07:30–08:00 UTC 30 分钟 TWAP**；
     - 而 **`BTCDVOL_USDC` 期货在每周三（Wednesday）08:00 UTC 到期**，且交割价采用到期前 **60 分钟 TWAP（07:00–08:00 UTC）** `[L1557, L1560]`！
   - **流动性与微观参数**：最小下单 **0.1 BTCDVOL**，最小 tick **0.1 USDC**，最小大宗交易（Block）门槛 **200,000 USDC**。

2. **IV 订单与 USD 订单的工作机制与共同红线** `[L1574-L1660]`
   - **适用范围**：
     - `IV Order`（隐含波动率订单）：同时支持反向（BTC/ETH）与线性（USDC）期权；
     - `USD Order`（固定美元金额订单）：**仅支持反向（Inverse）期权**（因为线性期权本身就是 USDC 计价，无需动态换汇）；按最新现货指数折算币本位价。
   - **USD 订单动态重算示例** `[L1633]`：BTC 报 $\$100{,}000$ 时下 $\$10{,}000$ USD 买单 $\to$ 挂单 0.1 BTC；若 BTC 跌至 $\$80{,}000$，引擎自动将该买单改挂为 $10{,}000 / 80{,}000 = 0.125\text{ BTC}$。
   - **三大实操机制**：
     1. **非实时刷新**：约 **每 1 秒** 更新一次（极忙时可能更久），快行情下订单簿中的挂单价会短时陈旧（stale）；
     2. **最小 tick 吸附（Snapping）**：挂单会四舍五入吸附到订单簿最近的有效 tick 档位，导致两个设定了不同目标 IV（或不同 USD 金额）的订单在盘口上显示出相同的币本位价格，且你在盘口看到的反算 IV 可能略微偏离你在委托表里设定的目标 IV；
     3. **到期前 15 分钟强行撤单** `[L1589, L1629]`：为防止临近到期（07:45 UTC）Gamma/Vega 极端发散或指数波动引起异常成交，**所有挂单中的 IV Order 与 USD Order 会在期权到期前 15 分钟被系统自动撤销**。

3. **组合订单（Option Combo Order）与委托有效方式（TIF）** `[L1605-L1692]`
   - **Combo 订单特征**：单笔指令原子性同时成交两条及以上期权腿（消除单腿跛脚风险 leg risk），目前**仅支持普通限价单（Limit Order）**，不支持 IV/USD 订单，但支持 `reduce_only` 与 `post_only`（注意：`post_only` 仅规避公开订单簿上的明盘挂单，**不包括隐藏订单 hidden orders** `[L1687]`）。
   - **四种 TIF（Time in Force）**：
     - `GTC`（Good till cancel，默认）：一直挂单直至成交、手动撤销或合约到期；
     - `GTD`（Good till day）：若未成交或撤销，将在当前交易日会话结束时（**08:00 UTC**）自动撤单；
     - `IOC`（Immediate or cancel）：立即成交能吃掉的部分，其余部分立刻撤单；
     - `FOK`（Fill or Kill）：要么全额立即成交，要么整笔立即撤单。

---

## 二、边界条件、反例、局限性与常见误区

1. **常见误区 1：把 DVOL 期货当作周五交割、30 分钟 TWAP 结算** `[L1557, L1560]`：
   - 事实上 `BTCDVOL_USDC` 是**周三 08:00 UTC** 到期且按 **07:00–08:00 UTC 的 60 分钟 TWAP** 结算。做“期权到期波动率 vs DVOL 期货”跨品种对冲时，时间窗和到期日错配会导致明显的交割基差风险。
2. **常见误区 2：用 IV 订单做深度虚值或极近到期期权做市** `[L1587-L1589]`：
   - 对低 Vega 的深度虚值期权，1 个最小 tick（如 0.0005 BTC）可能对应好几个百分点甚至十几个百分点的 IV 跨度，导致 IV 订单频繁吸附失真；而在到期前 15 分钟会被系统一刀切自动撤单，临近到期依赖挂单对冲的策略会突然失去报价保护。
3. **Post-Only 遇上隐藏单的边界** `[L1687]`：
   - 原文特别指出 `post_only` 不匹配订单簿上已存在的可见挂单（`excluding hidden orders`）——在 Combo 或特定允许隐藏单的撮合环境中，仍存在与隐藏盘口交互的边界差异需留意。
4. **USD 买单在暴跌中的“币本位数量膨胀”反直觉** `[L1633]`：
   - 若想花固定 $\$10{,}000$ 买反向期权且没注意币价暴跌，你的限价单在 BTC 计价下会自动越挂越高（0.1 BTC $\to$ 0.125 BTC）；而在暴跌中比特币本身跌了、若你买的是看跌期权可能刚好合适，但若买的是看涨期权，等效花费的 BTC 比例会大幅上升。
