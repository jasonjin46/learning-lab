# 精读笔记：Hyperliquid 官方永续合约规则规范（Chunk 2/4）

- **来源文档**：`public_papers/10_hyperliquid_official_perpetual_rules_spec.md`
- **对应原文行号**：`[L225-L391]`（涵盖官方页面 `funding.md`、`robust-price-indices.md`、`fees.md`）

---

## 1. 本块核心论点与完整推导逻辑链

本块系统阐述了 Hyperliquid 永续合约的**价格锚定机制（资金费率）**、**抗操纵价格引擎（预言机价与标记价）**以及**阶梯手续费与质押返佣经济模型**，核心逻辑链如下：

1. **资金费率的点对点锚定逻辑与“死区”构造** `[L225-L295]`
   - 永续合约没有交割日，必须靠周期性点对点（peer-to-peer、平台零抽水）的资金费率（Funding Rate）将合约价拉回现货价附近。
   - 为与主流 CEX 对齐，Hyperliquid 采用 **8 小时基准公式**，但以 **1 小时高频结算**，每小时仅支付 8 小时公式计算值的 **1/8**。
   - 资金费率由两部分合成：**固定利率分量**（0.01%/8h，即 0.00125%/h，复利年化约 11.6% APR，反映借美元与借现货币的利差）与**实时溢价指数**（每 5 秒采样并在 1 小时内取均值）。通过将“利率减去溢价”钳制（clamp）在 $\pm 0.05\%$ 区间内，构建出一条宽度为 $0.10\%$ 的稳定死区：只要溢价指数 $P \in [-0.04\%, +0.06\%]$，资金费率就恒定钉在 $0.01\%/8\text{h}$；一旦偏离该缓冲带，费率将随溢价线性放大，最高封顶至 **0.5%/hour**（远宽于多数 CEX 上限），从而强力激励套利资金进场抹平基差。
   - 在计算溢价时，普通永续合约使用买卖**冲击均价（Impact Bid / Ask）**相对于外部预言机价的“单边超出量”，使窄幅买卖点差本身不引发虚假溢价；而 HIP-3 永续改用冲击中间价直接比对预言机价，提供更灵敏的费率响应。

2. **Oracle Price 与 Mark Price 的职责分离与抗插针中位数架构** `[L298-L324]`
   - 为防止单一交易所宕机或本地盘口瞬间被大单打穿导致恶意强平，Hyperliquid 严格区分两套价格：
     - **Oracle Price（预言机现货价）**：由验证者取外部主流 CEX 现货价的流动性加权中位数，**完全隔离 Hyperliquid 本地盘口数据**，每约 3 秒更新一次，专门用于计算资金费率及结算资金费用的名义价值。
     - **Mark Price（标记价格）**：取三个独立信号源的**中位数**——① 预言机价加上本地中间价与预言机价基差的 150 秒指数移动平均（EMA）；② 本地最佳买价、最佳卖价、最新成交价三者的中位数；③ 五大外部 CEX（Binance、OKX、Bybit、Gate.io、MEXC）永续中间价的加权中位数。若恰好缺失一个源，自动补入本地三价中位数的 30 秒 EMA 保持三元中位数结构。
   - **抗插针逻辑**：若有人试图在 Hyperliquid 盘口瞬间砸盘制造针尖（仅扭曲输入源 ②），只要外部 CEX 永续价（输入源 ③）与 150 秒平滑基差价（输入源 ①）保持稳定，三元中位数就会直接剔除极端离群值，保护仓位免遭非正常强平与误触发止盈止损（TP/SL）。

3. **加权成交量、HYPE 质押折扣与社区销毁的手续费体系** `[L327-L391]`
   - 手续费等级以 **14 天滚动加权成交量**（现货成交量按 **2 倍**计权）每日 UTC 日终评定，主子账户合并共享（Vault 独立计算）。
   - 费率由“成交量阶梯基础费率”与“HYPE 质押等级折扣（5%–40%）”相乘决定；头部做市商还可按 14 天加权 Maker 占比获得每笔实时直发钱包的负费率返佣（最高 -0.003%）。
   - 协议层手续费全部归社区：分配给 HLP、部署者（Spot 与 HIP-3 部署者最高可留存 50%）以及 L1 自动化回购销毁 HYPE 的 **Assistance Fund**。

---

## 2. 数学公式、符号定义与成立前提

### 2.1 资金费率与溢价指数公式
- **8 小时资金费率公式与 1 小时实际支付率** `[L245-L247]`：
  $$F_{8\text{h}} = P + \operatorname{clamp}\big(I - P,\ -0.0005,\ 0.0005\big)$$
  $$F_{1\text{h}} = \operatorname{clamp}\left(\frac{F_{8\text{h}}}{8},\ -0.005,\ 0.005\right)$$
  其中：
  - $I = 0.0001$（固定 8 小时利率 0.01%，即每小时 0.00125%，年化约 11.6% APR）。
  - $P$：Average Premium Index，过去 1 小时内每 **5 秒**采样一次 `premium` 的算术平均值。
  - $\operatorname{clamp}(x, a, b) = \min(\max(x, a), b)$。
  - 推论（死区特性）：当 $P \in [-0.0004,\ 0.0006]$ 时，$I - P \in [-0.0005, 0.0005]$，故 $F_{8\text{h}} \equiv I = 0.0001$（$F_{1\text{h}} = 0.00125\%$）。
  - 上限硬规则：每小时封顶 **0.5%/hour**（全资产统一，不依赖资产类别）`[L263]`。

- **普通永续合约溢价公式** `[L251-L257]`：
  $$\text{premium} = \frac{\text{impact\_price\_difference}}{\text{oracle\_price}}$$
  $$\text{impact\_price\_difference} = \max(\text{impact\_bid\_px} - \text{oracle\_px},\ 0) - \max(\text{oracle\_px} - \text{impact\_ask\_px},\ 0)$$
  - `impact_bid_px` / `impact_ask_px`：在订单簿买盘 / 卖盘成交 `impact_notional_usd` 名义价值对应的平均成交价。
  - **成立前提**：当 $\text{impact\_bid\_px} \le \text{oracle\_px} \le \text{impact\_ask\_px}$ 时，溢价严格为 $0$。

- **HIP-3 永续合约溢价公式** `[L259-L261]`：
  $$\text{premium}_{\text{HIP-3}} = \frac{0.5 \cdot (\text{impact\_bid\_px} + \text{impact\_ask\_px})}{\text{oracle\_px}} - 1$$
  - 无买卖价差死区，可配合部署者设定的 funding rate multiplier 与 interest rate 使用。

- **周期资金费现金流公式（关键基准价格！）** `[L265]`：
  $$\text{funding\_payment} = \text{position\_size} \times \text{oracle\_price} \times \text{funding\_rate}$$
  - **严格成立前提**：换算名义价值时强制使用 **Spot Oracle Price**，**严禁使用 Mark Price**；正费率时多头付给空头，负费率时空头付给多头。

### 2.2 Mark Price 三元中位数与非等间隔 EMA 公式
- **标记价格（Mark Price）** `[L307-L315]`：
  $$\text{Mark Price} = \operatorname{median}\big(P_1,\ P_2,\ P_3\big)$$
  - $P_1 = \text{Oracle Price} + \text{EMA}_{150\text{s}}\big(\text{HL\_Mid} - \text{Oracle Price}\big)$
  - $P_2 = \operatorname{median}\big(\text{HL\_Best\_Bid},\ \text{HL\_Best\_Ask},\ \text{HL\_Last\_Trade}\big)$
  - $P_3 = \text{WeightedMedian}\big(\text{Binance}(3),\ \text{OKX}(2),\ \text{Bybit}(2),\ \text{Gate.io}(1),\ \text{MEXC}(1)\big)$（各所永续合约中间价）
  - **缺省补齐条件**：若 $P_1, P_2, P_3$ 中恰好仅存在 2 个有效值，则加入第 3 个输入 $P_{\text{fallback}} = \text{EMA}_{30\text{s}}(P_2)$ 后再取中位数 `[L313]`。
  - **更新频率与适用范围**：随验证者发布新预言机价同步更新（约每 **3 秒**一次）；用于保证金计算、强平、TP/SL 触发及未实现盈亏计算 `[L315]`。

- **连续时间变步长 EMA 递推公式** `[L317-L324]`：
  $$\text{ema} = \frac{\text{numerator}}{\text{denominator}}$$
  $$\text{numerator}_{\text{new}} = \text{numerator}_{\text{old}} \cdot \exp\left(-\frac{t}{2.5\text{ min}}\right) + \text{sample} \cdot t$$
  $$\text{denominator}_{\text{new}} = \text{denominator}_{\text{old}} \cdot \exp\left(-\frac{t}{2.5\text{ min}}\right) + t$$
  - **符号定义**：`sample` 为本次采样值，$t$ 为距上次更新经过的时间间隔；时间常数 $\tau = 2.5\text{ min} = 150\text{ s}$。
  - **成立前提**：适应链上不完全等间隔的区块/预言机发布时间 $t$，通过分子分母同步衰减实现启动无偏且时间尺度恒定的指数加权平均。

### 2.3 手续费加权成交量公式
$$\text{14d weighted volume} = \text{14d perps volume} + 2 \times \text{14d spot volume} \quad \text{[L337]}$$
$$\text{Effective Fee Rate} = \text{Base Tier Rate} \times (1 - \text{Staking Discount}) \quad \text{[L345-L380]}$$

---

## 3. 实证数据、图表结论与具体案例

### 3.1 官方资金费率数值算例 `[L267-L293]`
- **参数设定**：固定利率 $I = 0.01\%$（8 小时基准），永续合约冲击买价 `impact_bid_px` $= \$10{,}100$，现货预言机价 $= \$10{,}000$，结算间隔 $= 1$ 小时，持有 10 张 BTC 多头（每张 1 BTC）。
- **逐步计算**：
  1. 溢价：$\text{Premium} = (10{,}100 - 10{,}000) / 10{,}000 = 0.01 = 1\%$。
  2. 钳制差值：$\text{Clamped Diff} = \min(\max(0.01\% - 1\%, -0.05\%), 0.05\%) = \min(\max(-0.99\%, -0.05\%), 0.05\%) = -0.05\%$。
  3. 8 小时资金费率：$F_{8\text{h}} = 1\% + (-0.05\%) = 0.95\%$。
  - **补充换算注意**：按 `[L245]` 规则，每小时实际按 $1/8$ 结算，即该小时支付费率为 $0.95\% / 8 = 0.11875\%$（未触及 0.5%/h 上限），10 BTC 多头按现货预言机价 $\$10{,}000$ 计名义值 $\$100{,}000$，当小时应支付 $\$118.75$。

### 3.2 外部 CEX 永续中间价权重表（用于 Mark Price 输入 $P_3$）`[L311]`
| 交易所 | Binance | OKX | Bybit | Gate.io | MEXC | 权重合计 |
|---|---|---|---|---|---|---|
| 权重 | 3 | 2 | 2 | 1 | 1 | 9 |

### 3.3 永续与现货基础费率阶梯、HYPE 质押折扣及 Maker 返佣全表 `[L345-L389]`
- **永续合约基础费率（Tier 0 – 6）**：
  - Tier 0（无门槛）：Taker `0.045%` / Maker `0.015%`（Diamond 最高 40% 折扣后：`0.0270%` / `0.0090%`）
  - Tier 1（`>5M`）：`0.040%` / `0.012%`
  - Tier 2（`>25M`）：`0.035%` / `0.008%`
  - Tier 3（`>100M`）：`0.030%` / `0.004%`
  - Tier 4（`>500M`）：`0.028%` / `0.000%`
  - Tier 5（`>2B`）：`0.026%` / `0.000%`
  - Tier 6（`>7B`）：`0.024%` / `0.000%`（Diamond 折扣后 Taker 最低达 `0.0144%`）
- **现货基础费率（Tier 0 – 6）**：Tier 0 `0.070%` / `0.040%` 起，逐档降至 Tier 4（`>500M`）`0.035%` / `0.000%` 及 Tier 6（`>7B`）`0.025%` / `0.000%`（Diamond 折扣后最低 `0.0150%` / `0.0000%`）。
- **HYPE 质押等级折扣**：Wood（`>10`: 5%）、Bronze（`>100`: 10%）、Silver（`>1,000`: 15%）、Gold（`>10,000`: 20%）、Platinum（`>100,000`: 30%）、Diamond（`>500,000`: 40%）。
- **Maker 负费率返佣（按 14 天加权 Maker 成交占比）**：Tier 1（`>0.5%`: `-0.001%`）、Tier 2（`>1.5%`: `-0.002%`）、Tier 3（`>3.0%`: `-0.003%`）。
- **特殊市场规则参数**：
  - 推荐体系：推荐奖励覆盖用户前 `$1B` 成交量，推荐折扣覆盖前 `$25M` `[L333]`；
  - HIP-3 Growth Mode：协议费/返佣/成交量贡献/L1 限频贡献均降 **90%**；HIP-3 部署者分成可设 **0–300%**（Growth Mode 下 0–100%），超过 100% 时协议费同步升至等于部署者费 `[L339]`；
  - 双计价资产现货对：Taker 费、Maker 返佣与成交量贡献均降 **80%** `[L341]`；
  - Aligned Quote Assets：Taker 费降 **20%**、Maker 返佣增 **50%**、成交量贡献增 **20%** `[L343]`；
  - Assistance Fund 系统销毁地址：`0xfefefefefefefefefefefefefefefefefefefefe`，Spot/HIP-3 部署者最高留存 **50%** 费用 `[L390]`。

---

## 4. 边界条件、反例、局限性与常见误区

1. **官方算例的“8 小时 vs 1 小时”阅读陷阱**
   - 文档在 `[L245]` 明确说明资金费率公式产出的是 **8 小时费率**，每小时实际收取其 **1/8**；但 `[L270-L293]` 的数值案例算到 `Funding Rate = 0.95%` 后戛然而止，未显式写出最后除以 8 的步骤。若量化代码直接照搬该案例末尾数字按小时扣款，资金费率成本将被错误放大 **8 倍**！
2. **资金费率计价基准（Oracle Price）vs 强平/盈亏基准（Mark Price）的错配**
   - 资金费用按 `position_size * oracle_price * funding_rate` 结算 `[L265]`，而未实现盈亏和强平按 `mark_price` 计算 `[L315]`。当永续合约出现高达 2%–5% 的剧烈正/负基差时，用 Mark Price 估算资金费用会产生系统性偏差。
3. **高封顶资金费率（0.5%/hour）的双刃剑效应**
   - Hyperliquid 将单小时资金费率上限设为 `0.5%/h`（折合单日高达 **12%**，8 小时 **4%**），远比多数 CEX（如常见的 0.75%–2% / 8h）宽松 `[L263]`。虽然这能更快把极端溢价拉回锚定，但对于在轧空行情中死扛高杠杆逆势仓位的交易者，短短 8–10 小时即可被资金费率吞噬 4%–5% 本金，进而迅速拉近强平价。
4. **Mark Price 仍存在极端全网联动的脆弱边界**
   - 三元中位数能有效过滤单一盘口插针，但注意外部 CEX 永续权重集中在 Binance(3)、OKX(2)、Bybit(2)（三者合计占 7/9）。若全球主流 CEX 同步出现瞬时流动性真空插针，或者在极端小币种缺乏外部 CEX 永续数据时退化为两输入加 30 秒本地 EMA 兜底 `[L313]`，Mark Price 仍可能随本地盘口剧烈波动。
5. **预言机 3 秒更新延迟与高频策略局限**
   - Oracle Price 和 Mark Price 均约 **每 3 秒**随验证者共识更新一次 `[L305, L315]`。在剧烈行情下，3 秒内本地盘口真实成交价可能已移动数个百分点，而基于 Mark Price 触发的 TP/SL 止损单在此窗口期内尚未触发，存在显著的执行延迟与滑点风险。
6. **Vault 成交量不计入主账户费率档**
   - 虽然子账户成交量合并计入主账户且共享同一费率阶梯，但 **Vault 成交量单独核算** `[L333]`，资金管理人不可误以为把大额交易放进 Vault 能帮主账户冲高 Tier。

---

## 5. 原文位置锚点索引

- `[L225-L242]`：资金费率概述、点对点零抽水、0.01%/8h（0.00125%/h，11.6% APR）固定基准利率及小时结算机制。
- `[L243-L266]`：资金费率精确公式 `F = P + clamp(I - P, -0.0005, 0.0005)`、1/8 小时支付换算、每 5 秒采样、普通永续与 HIP-3 永续两套溢价公式、0.5%/h 封顶及按 **Oracle Price** 计算资金费现金流。
- `[L267-L293]`：资金费率完整数值算例（Impact bid \$10,100 vs Spot \$10,000 得出 0.95% 8h 费率）。
- `[L298-L324]`：Oracle Price（外部 CEX 加权中位数、3 秒更新）与 Mark Price 三元中位数构成、Binance/OKX/Bybit/Gate/MEXC 权重（3:2:2:1:1）、二缺一 30 秒 EMA 兜底规则、连续时间变步长 2.5 分钟 EMA 递推公式。
- `[L327-L344]`：14 天滚动加权成交量（现货 2x 计权）、子账户合并与 Vault 隔离规则、HIP-3 Growth Mode、双计价现货对及 Aligned Quote Assets 费率修正。
- `[L345-L391]`：永续与现货 Tier 0–6 基础费率及全质押折扣矩阵、HYPE 质押 6 级折扣表、Maker 三级负费率返佣表及 Assistance Fund 永久销毁地址 `0xfefe...fefe`。
