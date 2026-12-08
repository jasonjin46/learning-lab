# 精读笔记：Bybit 官方 USDT 永续合约规则规范（Chunk 1/3）

- **来源文档**：`public_papers/11_bybit_official_usdt_perpetual_rules_spec.md`
- **对应原文行号**：`[L1-L281]`（涵盖 Bybit 官方帮助中心 `Funding-Fee-Calculation` 与 `Risk-Limit-USDT-Contract` 两篇规范）

---

## 1. 本块核心论点与完整推导逻辑链

本块系统阐述了主流中心化交易所（CEX）代表 Bybit 的两大核心风控与定价规则：**全谱系永续合约资金费用计算与扣款机制**、以及**基于动态有效仓位价值的风险限额（Risk Limit）自动调档与平台改参缓冲机制**。完整逻辑链如下：

1. **资金费率结算机制、动态提频与扣款风险传导** `[L10-L198]`
   - **点对点锚定逻辑**：资金费在多空双方之间直接划转，仅在结算时间点仍持有仓位者参与收付（常规 8 小时周期为 `00:00 / 08:00 / 16:00 UTC`，结算前平仓则不收不付）。
   - **极端行情自动提频规则**：若某永续合约在结算时资金费率触及其预设的上限或下限，系统将**自动把结算频率从原周期切换为每小时一次（1-hour）**，加快向现货价收敛；且平台可动态调整上限与频率而无需另发公告。
   - **扣款顺序与强平价移动**：资金费优先从**可用余额（Available Balance）**扣除；若可用余额不足，系统将直接从仓位**初始保证金（Initial Margin）**中扣款。在逐仓（Isolated）模式下，这会直接缩小保证金缓冲，导致**强平价格向标记价格（Mark Price）靠拢**。
   - **名义价值计价规则**：与 Hyperliquid 采用 Spot Oracle Price 不同，Bybit 全部三类永续合约（USDT 线性、USDC 线性、Inverse 反向）在计算资金费用名义价值时，均统一以结算时刻的 **Mark Price** 为基准。

2. **风险限额（Risk Limit）与防 ADL 传导链** `[L200-L232]`
   - **为什么必须限制大仓位杠杆？** 逻辑链为：高波动下“大仓位 + 高杠杆”强平 $\to$ 容易击穿**破产价（Bankruptcy Price）**形成穿仓损失（Contract Losses）$\to$ 消耗**保险基金（Insurance Fund）** $\to$ 保险基金不足时触发**自动减仓（ADL）**波及其他无辜交易者。因此 Bybit 实施**动态杠杆（Dynamic Leverage）**：仓位越大，最大允许杠杆越低，IMR 与 MMR 逐档提高。
   - **自动调档与防误杀试算**：用户设定杠杆决定了该杠杆对应的**最大允许持仓价值**；系统根据“当前持仓 + 活动挂单”的合计有效价值实时自动升降风险限额档位（不直接改动用户设定杠杆，无持仓无挂单时归回最低档）。关键风控保护在于：**上调档位前系统执行试算，若调档会引发立即强平，则维持原档位不变**。此外，高档位仓位遭遇强平时不一次性砸穿，而是启动**阶梯强平（Laddered Liquidation）**逐步降档减压。
   - **适用边界**：Risk Limit 仅适用于逐仓与全仓模式；统一交易账户（UTA）的**组合保证金（Portfolio Margin）**模式按整体组合计量风险，不设也不展示单合约 Risk Limit。

3. **有效仓位价值计算与平台调参 10 天缓冲期** `[L233-L281]`
   - 严格区分**单向模式（One-way）**与**双向对冲模式（Hedge/Two-way）**下有效仓位价值（Effective Position Value）的多空取大算法，并排除所有 `Reduce Only` 与 `Close on Trigger` 减仓单。
   - 当平台因市场流动性变化需上调全网 IMR/MMR 或下调最大杠杆时，按试算后的账户风险分流：若调后账户维持保证金率 $\text{Account MMR} < 75\%$ 则立即生效；若风险偏高（$\ge 75\%$），给予用户 **10 天缓冲期**（期间该币种限仓为只减仓/撤单，运行中的 TWAP/Bot 保留但不允许开新仓），10 天后新参数强制生效。

---

## 2. 数学公式、符号定义与成立前提

### 2.1 三类永续合约资金费用计算公式 `[L50-L109]`
$$\text{Funding Fee} = \text{Position Value} \times \text{Funding Rate}$$
- **USDT 永续与 USDC 永续（线性合约）** `[L57-L62, L79-L80]`：
  $$\text{Position Value}_{\text{linear}} = \text{Contract Quantity} \times \text{Mark Price}$$
- **Inverse 永续（币本位反向合约）** `[L95-L100]`：
  $$\text{Position Value}_{\text{inverse}} = \frac{\text{Contract Quantity}}{\text{Mark Price}}$$
- **符号与方向定义**：
  - $\text{Funding Rate}$：由利率分量（Interest Rate, $I$）与平均溢价指数（Average Premium Index, $P$）构成（具体细节将在 Chunk 2 展开）。
  - 正资金费率：多头支付给空头；负资金费率：空头支付给多头。
  - **Trade History 账单符号约定**：`Fee Rate > 0` 且 `Fee > 0` 表示**支出**；两者为负表示**收入** `[L124-L125]`。
- **成立前提**：仅在资金费结算时刻持有仓位时适用；结算前后 $\pm 5$ 秒内的开平仓不保证计入或免于当期结算 `[L48]`。

### 2.2 风险限额有效仓位价值（Effective Position Value）公式 `[L233-L256]`
- **单向持仓模式（One-way Position Mode）** `[L234-L236]`：
  $$V_{\text{eff}}^{\text{one-way}} = \max\Big(V_{\text{pos}}^{\text{Long}} + V_{\text{ord}}^{\text{Long}},\ \ V_{\text{pos}}^{\text{Short}} + V_{\text{ord}}^{\text{Short}}\Big)$$
- **双向对冲模式（Hedge / Two-way Position Mode）** `[L240-L242]`：
  $$V_{\text{eff}}^{\text{hedge}} = \max\Big(V_{\text{pos}}^{\text{Long}} + V_{\text{open\_ord}}^{\text{Long}},\ \ V_{\text{pos}}^{\text{Short}} + V_{\text{open\_ord}}^{\text{Short}}\Big)$$
- **名义价值统一计价规则** `[L246-L252]`：
  - USDT/USDC 线性合约：$V_{\text{pos}} = \text{Contract Size} \times \text{Mark Price}$，$V_{\text{ord}} = \text{Contract Size} \times \text{Mark Price}$。
  - Inverse 反向合约：$V_{\text{pos}} = \text{Contract Size} \div \text{Mark Price}$，$V_{\text{ord}} = \text{Contract Size} \div \text{Mark Price}$。
- **成立前提与排除项**：
  1. `Reduce Only`（只减仓单）与 `Close on Trigger`（触发后平仓单）**不计入** $V_{\text{eff}}$；双向模式中平仓挂单（如 Close Long Order）亦不计入 `[L244, L253-L256]`。
  2. 任一方向 $V_{\text{eff}}$ 触及当前杠杆对应风险限额上限后，系统拒绝一切增仓订单，仅接受 `Reduce Only` 与 `Close on Trigger` `[L257-L261]`。

### 2.3 平台调参立即生效判定不等式 `[L269-L270]`
$$\text{Post-Adjustment Account MMR} < 75\% \implies \text{立即生效新风险参数}$$
$$\text{Post-Adjustment Account MMR} \ge 75\% \implies \text{触发 10 天只减仓缓冲期}$$

---

## 3. 实证数据、图表结论与具体案例

本块包含丰富的官方标准化数值算例与硬阈值参数：

### 3.1 资金费用计算三大官方算例 `[L63-L109]`
| 合约类型 | 持仓数量与方向 | 标记价格 | 资金费率 | 仓位名义价值 | 资金费用（多头支付/空头收取） |
|---|---|---|---|---|---|
| **USDT 永续** | 10 BTC 多头 | 8,000 USDT | `+0.01%` | 80,000 USDT | **8 USDT** |
| **USDC 永续** | 10 BTC 多头 | 50,000 USDC | `+0.01%` | 500,000 USDC | **50 USDC** |
| **Inverse 永续** | 10,000 张 BTCUSD 多头 | 8,000 USD | `+0.01%` | 1.25 BTC | **0.000125 BTC** |

### 3.2 Trade History 双向持仓符号实证案例 `[L126-L159]`
- 2026-03-18 08:00 UTC（费率 `+0.0010%`）：多头记录为正费率（付费），空头记录为负费率（收费）。
- 2026-03-17 17:00 UTC（费率 `-0.0038%`）：多头记录为负费率（收费），空头记录为正费率（付费）。

### 3.3 风险限额与有效仓位价值官方算例 `[L229-L245]`
1. **自动调档与杠杆上限拦截（BTCUSDT）** `[L229-L232]`：
   - Bob 设 90x 杠杆，对应最大允许仓位为 **2.6M**。
   - 持 1M 多仓 + 挂 1M 多单（合计 2M）$\implies$ 自动从 Tier 1 升至 Tier 2；
   - 再试图挂 1M 多单（合计 3M > 2.6M）$\implies$ 被拦截；必须手动降杠杆至 **80x**（最大允许仓位升至 **3.2M**）才可开仓。
2. **One-way 模式有效仓位算例** `[L237-L239]`：
   - 1 BTC 多仓（\$40,000）+ 0.5 BTC 多单（\$15,000）$\implies \max(55{,}000,\ 0) = \$55{,}000$；
   - 再加 3 BTC 空单（\$150,000）$\implies \max(40{,}000+15{,}000,\ 0+150{,}000) = \$150{,}000$。
3. **Hedge 模式有效仓位算例** `[L243-L245]`：
   - 1 BTC 多仓（\$40,000）+ 0.5 BTC 开多单（\$15,000）+ 1 BTC 平多单（\$50,000）$\implies$ 平多单不计，结果为 $\max(55{,}000,\ 0) = \$55{,}000$；
   - 1 BTC 多仓（\$40,000）+ 1 BTC 空仓（\$50,000）+ 0.5 BTC 开多单（\$15,000）+ 1 BTC 开空单（\$60,000）$\implies \max(55{,}000,\ 110{,}000) = \$110{,}000$。

### 3.4 关键风控时间与阈值硬数字
- 常规资金费 8 小时结算点：`00:00 / 08:00 / 16:00 UTC`；触及费率上限/下限时自动切为 **1 小时** `[L30-L36]`；
- 资金费结算不确定窗口：结算前后 **±5 秒** `[L48]`；
- 预测资金费 App 推送提醒：结算前 **30 分钟** `[L172]`；
- 平台调参立即生效阈值：调后 **Account MMR < 75%**；否则触发 **10 天缓冲期** `[L269-L270]`。

---

## 4. 边界条件、反例、局限性与常见误区

1. **“踩点吃资金费（Funding Rate Sniping）”的 ±5 秒微观执行盲区** `[L48]`
   - 许多新手试图在 `07:59:58` 秒买入吃负资金费并在 `08:00:01` 平仓。官方明确警示：结算系统需数秒撮合全网多空划转，**前后 5 秒内的开平仓是否被纳入当期资金费完全无保证且不赔付**，存在极高滑点+白付双边手续费却未吃到资金费的双向亏损风险。
2. **被动涨价触发的风险限额“隐形升档”风险** `[L262]`
   - 即使交易者没有加任何新单，由于 $V_{\text{pos}} = \text{Contract Size} \times \text{Mark Price}$，当标的暴涨时，做空（甚至做多）仓位的名义价值实时膨胀，系统会将其风险限额档位实时推高（如 Tier 2 $\to$ Tier 3），进而**自动拉高所需 MMR**。对空头而言这构成双重打击：一方面价格上涨造成浮亏，另一方面名义价值扩大把仓位推入更高 MMR 档位，导致强平线比静态单档模型计算得更近！
3. **资金费触顶引发的“1 小时提频失血加速”** `[L36]`
   - 在极端轧空或暴跌行情中，一旦资金费率打到上限/下限，Bybit 会**未经单独公告直接将结算频次从 8 小时切为 1 小时**。若交易者按 8 小时一次的旧节奏估算持仓成本，实际每日资金费率出血速度可能瞬间飙升至原来的 **8 倍**！
4. **跨交易所名义值基准错配（Bybit Mark Price vs Hyperliquid Oracle Price）** `[L60]`
   - Bybit 资金费用按 **Mark Price** 计算仓位名义值，而 Hyperliquid 按 **Spot Oracle Price** 计算。在跨所资金费率套利中，当某一方出现显著期现基差时，两边的真实名义计费基数并不完全相等。
5. **10 天调参缓冲期后的“定时强平炸弹”与机器人沉默故障** `[L269-L281]`
   - 平台调高风险限额时**默认不发邮件**（仅大规模调整才发），且进入 10 天缓冲期后，TWAP/Webhook/Trading Bot **不会报错终止**，只是所有新开仓单默默被拒；如果 10 天内未手动补保或减仓，到期瞬间系统强行切入更高 MMR 参数，账户可能直接跳崖强平！
6. **逐仓可用余额不足时的“强平价漂移”** `[L41-L45]`
   - 逐仓模式下若账户可用余额耗尽，资金费被迫从仓位初始保证金里扣除，每一次结算都在悄悄把强平价推向标记价格，极易在横盘震荡中因连续扣资金费而“温水煮青蛙式”爆仓。

---

## 5. 原文位置锚点索引

- `[L10-L39]`：资金费定义、8 小时默认结算点（12AM/8AM/4PM UTC）、触及上下限自动切 1 小时结算规则。
- `[L40-L48]`：可用余额优先扣款、余额不足扣初始保证金导致逐仓强平价逼近、以及结算前后 **5 秒不确定窗口**声明。
- `[L49-L109]`：USDT 线性、USDC 线性、Inverse 反向三类永续合约资金费用公式（均锚定 Mark Price）与三个完整数值算例。
- `[L110-L197]`：Trade History 正负费率符号约定（含双向持仓两期实证案例）、Transaction Log 查询与结算前 30 分钟提醒设置。
- `[L200-L232]`：Risk Limit 动态杠杆理念、穿仓 $\to$ 保险基金 $\to$ ADL 风险传导链、阶梯强平预告、UTA Portfolio Margin 不适用说明、自动调档防立即强平试算及 Bob 90x/80x 算例。
- `[L233-L262]`：One-way 与 Hedge 模式 `Effective Position Value` 精确公式、多空算例、`Reduce Only`/`Close on Trigger` 排除规则、挂单按 Mark Price 估值及价格上涨引发实时跨档升 MMR 风险。
- `[L263-L281]`：平台调参规则（IMR/MMR/最大杠杆/仓位上限）、Account MMR `< 75%` 立即生效与 `≥ 75%` 触发 **10 天缓冲期**规则及对 TWAP/Chase/Webhook/Trading Bot 的影响。
