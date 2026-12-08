# 精读笔记：Hyperliquid 官方永续合约规则规范（Chunk 3/4）

- **来源文档**：`public_papers/10_hyperliquid_official_perpetual_rules_spec.md`
- **对应原文行号**：`[L392-L589]`（涵盖官方页面 `fees.md` 后半段、`order-types.md`、`auto-deleveraging.md`、`contract-specifications.md` 前半段）

---

## 1. 本块核心论点与完整推导逻辑链

本块补全了 Hyperliquid 的**高级费率公式与安全绑定机制**，系统定义了**全谱系订单类型与 TWAP 执行引擎**，揭示了平台零坏账的最终防线**自动减仓（ADL）机制**，并披露了其永续合约底层极为关键的 **Quanto 合约计价结构与下单限额规格**。完整逻辑链如下：

1. **HIP-3 Growth Mode、质押绑定与精确费率代码规范** `[L392-L498]`
   - **Growth Mode 防寄生逻辑**：为了鼓励 HIP-3 部署者上线全新非加密资产永续市场，激活 Growth Mode 可使总费率（all-in fees）、返佣及成交量贡献同步下调 $\ge 90\%$（Taker 基准费率从 0.045% 压至 0.0045%–0.009%），但强制满足两个约束：① 部署者费率系数 `deployerFeeScale` $\in [0, 10]$ 且单资产切换有 30 天冷却期；② 标的必须与现有验证者运营永续市场**完全不相交**（禁止任何加密资产、加密指数/ETF、含加密资产的数学组合或已有 PAXG 覆盖的黄金追踪合约），防止寄生分流既有流动性，最终裁决权归链上验证者投票。
   - **质押绑定（Staking Linking）权限设计**：允许冷钱包（Staking User）将其 HYPE 质押折扣映射至热交易地址（Trading User），但该绑定**永久不可撤销**，且出于安全回收设计，质押地址有权通过 EIP-712 签名永久禁用交易地址并在锁定 **1 年**后自动抽走其全部资金。
   - **预测/结果代币（Outcome Tokens）计费闭环**：开仓免手续费，仅平仓或结算收费，且按“实际付费方”分 6 种场景精确核算有效成交量，且不支持负费率返佣。
   - **完整费率计算树**：通过官方 TypeScript 函数 `feeRates` 严格界定了稳定币对缩放、HIP-3 双倍分段放大、Growth Mode 0.1x 缩放、推荐折扣及 Aligned Quote Token 仅作用于协议分成部分（`1 - deployerShare`）的乘法优先级。

2. **订单类型谱系、客户端 Chase 订单与 TWAP 滑点/追赶控制** `[L501-L544]`
   - 从基础市价/限价、条件触发（Stop/Take Market & Limit）、多档铺单（Scale）、永续专属单向追踪止损（Trailing Stop，锚定 Mark Price）到 Post-Only 追价单（Chase），构建了完整执行工具箱。
   - **TWAP 执行算法闭环**：将大单按时间均匀拆分为等间隔子单（最小间隔 30 秒，持续 5 分钟至 7 天，最小总单 \$100），每笔子单强制设置 **3% 最大滑点保护**，支持 $\pm 20\%$ 数量随机化防狙击及 Mark Price 触发/极值限价。若盘口流动性不足导致落后于线性时间目标，后续子单自动放大追赶，但**单笔上限被锁死在正常子单的 3 倍**，在成交率与市场冲击之间做硬性折中。
   - 明确了 `Reduce Only`、`GTC`、`Post Only (ALO)`、`IOC`、`TP/SL`（默认市价单，可选限价与部分仓位）的撮合语义。

3. **自动减仓（ADL）与平台零坏账严格不变量** `[L547-L556]`
   - 当极端行情导致订单簿强平与兜底强平仍无法阻止某用户账户价值或逐仓价值跌成**负数（穿仓）**时，系统启动最终防线 **ADL**：按盈利幅度与实际使用杠杆的乘积对盈利对手方排队，以**上一个标记价格（previous mark price）**强行对敲平仓，瞬间消除平台坏账。
   - 核心制度设计：兜底强平接管的仓位（Liquidator Vault）在 ADL 排序中**无特权豁免**；并且平台严格保证一条金融安全不变量——**无持仓用户在任何情况下都不会分摊平台损失**。

4. **线性永续合约规格与隐性 Quanto 结算机制** `[L559-L589]`
   - Hyperliquid 主流永续合约虽然表面是线性永续，但底层是 **USDC 保证金 + USDT 计价预言机 + 1:1 无汇率换算**，在金融工程定义上属于 **Quanto 合约**（仅 PURR-USD、HYPE-USD 以 USDC 预言机计价）。
   - 同时公布了与前块资金费率公式直接挂钩的关键参数 `impact_notional_usd`（BTC/ETH 为 20,000 USDC，其余全为 6,000 USDC）以及按最大杠杆分档的单笔市价/限价下单金额硬上限。

---

## 2. 数学公式、符号定义与成立前提

### 2.1 开发者精确手续费计算模型（基于官方 TypeScript 实现）`[L437-L497]`
令 $r_m = \text{makerRate}$、$r_t = \text{takerRate}$（来自 `userFees` 端点），$d_{\text{ref}} = \text{activeReferralDiscount}$，$s_{\text{dep}} = \text{deployerFeeScale}$：

- **市场类型乘数**：
  $$k_{\text{stable}} = \begin{cases} 0.2, & \text{Spot 且 } \text{isStablePair} \\ 1, & \text{其他} \end{cases}, \qquad k_{\text{growth}} = \begin{cases} 0.1, & \text{Perp 且 } \text{growthMode} \\ 1, & \text{其他} \end{cases}$$
- **HIP-3 分段放大系数与部署者分成比例**（仅 Perp）：
  $$k_{\text{hip3}} = \begin{cases} s_{\text{dep}} + 1, & s_{\text{dep}} < 1 \\ 2 \cdot s_{\text{dep}}, & s_{\text{dep}} \ge 1 \end{cases}, \qquad \phi_{\text{dep}} = \begin{cases} \dfrac{s_{\text{dep}}}{1 + s_{\text{dep}}}, & s_{\text{dep}} < 1 \\[6pt] 0.5, & s_{\text{dep}} \ge 1 \end{cases}$$
- **最终 Maker 费率（百分比）**：
  $$\text{makerPct}_0 = 100 \cdot r_m \cdot k_{\text{stable}} \cdot k_{\text{growth}}$$
  $$\text{makerPct} = \begin{cases} \text{makerPct}_0 \cdot k_{\text{hip3}} \cdot (1 - d_{\text{ref}}), & \text{makerPct}_0 > 0 \text{（付费）} \\ \text{makerPct}_0 \cdot \big[(1 - \phi_{\text{dep}}) \cdot 1.5 + \phi_{\text{dep}}\big]^{\mathbf{1}_{\text{aligned}}}, & \text{makerPct}_0 \le 0 \text{（返佣）} \end{cases}$$
- **最终 Taker 费率（百分比）**：
  $$\text{takerPct} = 100 \cdot r_t \cdot k_{\text{stable}} \cdot k_{\text{hip3}} \cdot k_{\text{growth}} \cdot (1 - d_{\text{ref}}) \cdot \big[(1 - \phi_{\text{dep}}) \cdot 0.8 + \phi_{\text{dep}}\big]^{\mathbf{1}_{\text{aligned}}}$$
- **成立前提**：`isAlignedQuoteToken` 的 20% Taker 减免与 50% Maker 返佣加成**仅对协议所得份额 $(1 - \phi_{\text{dep}})$ 生效**，不削减部署者固定分成 $\phi_{\text{dep}}$；负费率（返佣）不叠加推荐折扣，也不按 $k_{\text{hip3}}$ 放大。

### 2.2 TWAP 目标进度与追赶约束公式 `[L525-L533]`
$$\text{Execution Target}(t) = \frac{t_{\text{elapsed}}}{T_{\text{total}}} \times Q_{\text{total}}$$
$$q_{\text{suborder}} \le 3 \times \frac{Q_{\text{total}}}{N_{\text{suborders}}}, \qquad \text{Slippage}_{\text{suborder}} \le 3\%$$
- **成立前提**：$T_{\text{total}} \in [5\text{ min},\ 7\text{ days}]$，最小子单间隔 $\ge 30\text{ s}$，最小总单名义金额 $\ge \$100$；若开启 `Randomize`，原始子单量在 $[0.8, 1.2]$ 倍内随机波动 `[L519, L525]`。

### 2.3 自动减仓（ADL）排序指标公式 `[L552]`
$$\text{ADL\_Index} = \left(\frac{\text{mark\_price}}{\text{entry\_price}}\right) \times \left(\frac{\text{notional\_position}}{\text{account\_value}}\right)$$
- **符号定义**：
  - $\text{mark\_price} / \text{entry\_price}$：当前标记价与开仓均价之比（反映盈利倍数）。
  - $\text{notional\_position} / \text{account\_value}$：该用户的有效实际杠杆倍数（仓位名义价值与账户权益之比）。
- **触发与结算条件**：仅当系统内某全仓账户价值或逐仓仓位价值 $< 0$ 时触发；按排序队列对处于盈利状态的对手方，以**上一个标记价格（previous mark price）**执行强制平仓对敲。

### 2.4 Outcome Tokens 付费成交量公式 `[L419-L433]`
- Minting（无人付费）或无付费正常交易：$V = 0$
- 单边付费正常交易：双方各计 $V = \text{fee\_paying\_px} \times \text{sz}$
- Burning 双方付费：双方各计 $V = (\text{maker\_px} + \text{taker\_px}) \times \text{sz} = 1 \times \text{sz}$
- Burning 仅 Taker 付费：双方各计 $V = \text{taker\_px} \times \text{sz}$
- Settlement 结算：各用户计 $V = \text{settle\_fraction} \times \text{sz}$

---

## 3. 实证数据、图表结论与具体案例

### 3.1 TWAP 拆单官方具体案例 `[L529-L531]`
| 总金额 | 运行时长 | 拆分笔数 | 单笔均额 | 发单间隔 |
|---|---|---|---|---|
| $\$10{,}000$ | 1 小时 | $\approx 121$ 笔 | $\approx \$83$ | 每 30 秒 |
| $\$10{,}000$ | 4 天 | $\approx 1{,}000$ 笔 | $\approx \$10$ | 约每 6 分钟 |

### 3.2 永续合约关键硬参数表（Contract Specifications）`[L575-L589]`
| 规范项 | 官方硬规则数值 | 原文锚点 |
|---|---|---|
| 合约面值与类型 | 线性永续（1 合约 = 1 单位标的现货），无到期日、无持仓数量上限 | `[L576-L584]` |
| 资金费率冲击名义额（`impact_notional_usd`） | **BTC、ETH**：`20,000 USDC`；**其余所有资产**：`6,000 USDC` | `[L586]` |
| 单笔最大市价单金额（$L_{\max} \ge 25$） | `$30,000,000`（限价单上限 `$300,000,000`） | `[L587-L588]` |
| 单笔最大市价单金额（$20 \le L_{\max} < 25$） | `$5,000,000`（限价单上限 `$50,000,000`） | `[L587-L588]` |
| 单笔最大市价单金额（$10 \le L_{\max} < 20$） | `$2,000,000`（限价单上限 `$20,000,000`） | `[L587-L588]` |
| 单笔最大市价单金额（$L_{\max} < 10$） | `$500,000`（限价单上限 `$5,000,000`） | `[L587-L588]` |
| USDC 计价永续合约特例 | 当前仅 `PURR-USD` 与 `HYPE-USD`（其余均以 USDT 预言机计价、USDC 结算） | `[L569-L571]` |

### 3.3 其他关键硬参数
- **HIP-3 Growth Mode**：费率降幅 $\ge 90\%$，Taker 基准费率 `0.0045% – 0.009%`（较普通永续 `0.045%` 低 5–10 倍），`deployerFeeScale` $\in [0, 10]$，单资产变更冷却期 **30 天** `[L394-L404]`。
- **Chase 订单上限**：单浏览器标签页同时最多激活 **5 个** `[L516]`。
- **质押绑定紧急资金收回锁定期**：质押地址发送 `StakingLinkDisableTradingUser` 后交易地址资金锁定 **1 年**，到期自动转归质押地址 `[L411]`。

---

## 4. 边界条件、反例、局限性与常见误区

1. **USDC/USDT 脱锚时的隐性 Quanto 基差风险** `[L569]`
   - Hyperliquid 绝大多数加密永续以 **USDT 预言机**报价，却以 **USDC** 收付保证金与盈亏且**不做任何 USDC/USDT 汇率换算**。在平时 USDC $\approx$ USDT $= 1$ 美元时毫无察觉；但一旦发生类似 2023 年 SVB 危机导致 USDC 脱锚至 \$0.88 或 USDT 脱锚时，套利者如果在现货买 BTC/USDC 而在 Hyperliquid 空 BTC-USD（实际锚定 BTC/USDT），将瞬间暴露在未对冲的 **USDC/USDT 汇率风险与 Quanto 协方差风险**之下！
2. **Chase 订单的“浏览器离线失效”陷阱** `[L516]`
   - 文档明确说明 Chase 订单**运行在创建它的浏览器标签页中**（而非挂在链上 L1 撮合引擎内）。一旦浏览器关闭、休眠、断网或刷新页面，追价自动改单逻辑即刻停止，远非服务器托管型冰山/算法单。
3. **TWAP 在极端单边行情与网络升级期的未成交风险** `[L533]`
   - 每笔 TWAP 子单受 3% 滑点硬顶与 Max/Min 限价约束，且补单上限被锁在正常子单的 **3 倍**；若行情快速单边突破限价或深度极差，TWAP 结束时很可能只成交了一小部分。此外，网络升级进入 **Post-Only 保护期**期间，TWAP 子单（本质发市价单）将全部无法成交。
4. **ADL 排序公式的多空方向文档简写警示** `[L552]`
   - 文档写出的盈利对手方排序公式为 `(mark_price / entry_price) * (notional_position / account_value)`。注意该表达式严格单调递增于盈利幅度仅对**做多盈利**（$\text{mark\_price} > \text{entry\_price}$）直观成立；对于**做空盈利**（$\text{mark\_price} < \text{entry\_price}$），若按字面直接代入会导致盈利越多的空头得分越低，实盘工程或模拟器实现时必须注意其本质是“收益率因子 $\times$ 有效杠杆”（对空头应对应 `entry_price / mark_price` 或 `1 + pnl_pct`），不可机械照抄字面比值到空头队列。
5. **高盈利 + 高杠杆账户的“赢麻了却被强平（ADL）”反直觉风险** `[L552]`
   - 很多交易者以为只要赚钱就绝对安全。但在极端黑天鹅单边暴涨/暴跌引发对手方穿仓时，**盈利最高且账面杠杆最高的“顶级赢家”反而是第一批被 ADL 强行按上一标记价止盈平仓的对象**！对于跨所 Delta 中性对冲策略（例如一边 Hyperliquid 高杠杆做空暴赚、另一边现货/他所做多暴亏），一旦盈利腿被 ADL 强制砍掉，整个组合瞬间裸奔暴露在巨大单边敞口中！
6. **Staking Linking 的不可逆托管风险** `[L410-L412]`
   - 严禁把交易账户绑定到陌生人或第三方提供的“质押折扣共享地址”——对方不仅永久锁死绑定关系，更拥有最高权限单方面冻结你的交易账户并在 1 年后把你的全部资金转走！

---

## 5. 原文位置锚点索引

- `[L392-L405]`：HIP-3 Growth Mode 规则（$\ge 90\%$ 降费、`deployerFeeScale` 0–10、30 天冷却期、5 类禁入加密/黄金市场示例、0.0045%–0.009% 基准 Taker 费）。
- `[L406-L415]`：Staking Linking 永久绑定、`StakingLinkDisableTradingUser` EIP-712 禁用与 1 年自动转出机制。
- `[L417-L433]`：Outcome Tokens 平仓/结算计费规则及 6 种成交量核算特例。
- `[L435-L497]`：开发者官方 TypeScript `feeRates` 完整费率计算函数。
- `[L501-L523]`：Market、Limit、Stop/Take Market & Limit、Chase（浏览器运行、最多 5 个）、Scale、Trailing Stop（仅永续、基于 Mark Price）与 TWAP 订单定义。
- `[L524-L534]`：TWAP 执行目标、5 分钟–7 天时长、\$100 门槛、30 秒最小间隔、3% 最大滑点、3x 追赶上限及两则 \$10,000 官方拆分算例。
- `[L535-L544]`：Order Options（Reduce Only、GTC、Post Only ALO、IOC、TP/SL）。
- `[L547-L556]`：Auto-Deleveraging（ADL）触发条件、无兜底仓位豁免、排序公式 `(mark_price / entry_price) * (notional_position / account_value)`、上一标记价结算及无持仓不担损不变量。
- `[L559-L589]`：Crypto Perps 合约规格、USDC 保证金 + USDT 预言机的 Quanto 合约本质、PURR-USD/HYPE-USD 例外、Funding impact notional（BTC/ETH 20k, 其余 6k）及分档最大市价/限价单上限。
