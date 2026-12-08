# 精读笔记：Bybit 官方 USDT 永续合约规则规范（Chunk 2/3）

- **来源文档**：`public_papers/11_bybit_official_usdt_perpetual_rules_spec.md`
- **对应原文行号**：`[L282-L498]`（涵盖 Bybit 官方帮助中心 `UTA-Trading-Rules-Liquidation-Process` 与 `Mark-Price-Calculation-Perpetual-Expiry-Contracts` 两篇规范）

---

## 1. 本块核心论点与完整推导逻辑链

本块揭示了中心化永续交易所（Bybit UTA）最核心的两大底层数学引擎：**逐仓阶梯强平流程与全品类（USDT/Inverse/USDC）精确强平价公式**，以及**抗插针双价格机制（Dual-Price Mechanism）下的标记价格三元中位数公式**。完整逻辑链如下：

1. **UTA 逐仓阶梯强平瀑布（Laddered Liquidation Process）** `[L282-L330]`
   - 在统一交易账户（UTA）逐仓模式下，各仓位独立核算保证金，当 **Mark Price**（而非默认 K 线图显示的 Last Traded Price）触及强平价时触发强平，且单仓强平不波及其他仓位。
   - 为避免大仓位一次性砸盘引发穿仓，强平引擎按当前所处风险限额档位执行分步瀑布：
     - **处于最低档（Lowest Tier）**：① 撤销所有增仓活动单释放保证金 $\to$ ② 若仍不满足维持保证金，则按**破产价（Bankruptcy Price）**强制平仓接管。
     - **高于最低档（Above Lowest Tier）**：① 撤销所有增仓活动单 $\to$ ② **部分强平（Partial Close）**：发送一笔 **IOC（立即成交否则取消）** 订单，平掉“当前仓位价值 − 低一档限额价值”的差额，强行降档以降低所需 MMR $\to$ ③ 若降档后仍不达标，则剩余仓位按破产价强平接管。

2. **三类合约逐仓精确强平价公式的统一财务推导** `[L331-L443]`
   - Bybit 在初始保证金（IM）与维持保证金（MM）中均预留了按破产价估算的**平仓 Taker 手续费（Fee to Close）**；强平临界条件为“扣减预留平仓费后的仓位净权益恰好等于强平价对应的阶梯维持保证金”。
   - 特别精巧的是追加保证金项的费率修正系数 $1 \mp f_{\text{taker}}$：以正向做多为例，追加保证金 $M_{\text{extra}}$ 会把破产价往下推，从而降低破产平仓时的名义金额与平仓手续费，这部分省下来的手续费等效放大了净缓冲，故有效追加保证金为 $M_{\text{extra}} / (1 - f_{\text{taker}})$；正向做空反之，追加保证金把破产价往上推导致平仓费上升，故有效追加保证金缩减为 $M_{\text{extra}} / (1 + f_{\text{taker}})$。
   - **反向（Inverse）合约与正向（Linear）合约的几何反演**：反向合约以标的币（如 BTC）计价盈亏与保证金，仓位价值为 $Q / P$，导致强平价公式呈分式反比例结构，呈现显著的非对称凸性。
   - **USDC 永续的周期结算机制（Session Settlement）**：每个结算周期（如 16:00 UTC）将平均开仓价重置为结算时刻的 Mark Price 并结算周期已实现盈亏，触发平仓费、维持保证金与强平价的重新计算。

3. **双价格机制与 Mark Price 三元中位数抗操纵架构** `[L446-L498]`
   - 为杜绝恶意资金在单所盘口砸盘制造极端“插针（wick）”触发连环爆仓，Bybit 将**强平与浮盈亏估值锚定 Mark Price**，而将**实际成交与已实现盈亏锚定 Last Traded Price（LTP）**。
   - 永续合约 Mark Price 取三个独立价格的中位数：① 全球现货指数叠加随距下次资金费时间线性衰减的资金基差（Price 1）；② 全球现货指数叠加 2.5 分钟每秒采样的本地盘口基差均值（Price 2）；③ 本地最新成交价（LTP）。
   - 只要局部插针仅扭曲 LTP，三元中位数会自动选中 Price 1 或 Price 2，使插针无法触发强平；同时文档也明确了极端现货指数异常时的退化路径，以及盘前永续与交割合约的专用 Mark Price 公式。

---

## 2. 数学公式、符号定义与成立前提

### 2.1 USDT 永续与交割合约（线性正向）逐仓强平价公式 `[L335-L346]`
- **做多（Long）**：
  $$P_{\text{liq}}^{\text{Long}} = \frac{P_{\text{entry}} \cdot Q - \dfrac{P_{\text{entry}} \cdot Q}{L} - \dfrac{M_{\text{extra}}}{1 - f_{\text{taker}}} - \text{MD}}{Q - Q \cdot \text{MMR}}$$
- **做空（Short）**：
  $$P_{\text{liq}}^{\text{Short}} = \frac{P_{\text{entry}} \cdot Q + \dfrac{P_{\text{entry}} \cdot Q}{L} + \dfrac{M_{\text{extra}}}{1 + f_{\text{taker}}} + \text{MD}}{Q + Q \cdot \text{MMR}}$$
- **配套初始保证金、维持保证金与预估平仓费公式** `[L349-L357, L411-L423]`：
  $$\text{Fee to Close}_{\text{Long}} = Q \cdot P_{\text{entry}} \cdot \left(1 - \frac{1}{L}\right) \cdot f_{\text{taker}}, \qquad \text{Fee to Close}_{\text{Short}} = Q \cdot P_{\text{entry}} \cdot \left(1 + \frac{1}{L}\right) \cdot f_{\text{taker}}$$
  $$\text{IM} = \frac{Q \cdot P_{\text{entry}}}{L} + \text{Fee to Close}, \qquad \text{MM} = Q \cdot P_{\text{entry}} \cdot \text{MMR} - \text{MD} + \text{Fee to Close}$$

### 2.2 Inverse 永续与交割合约（币本位反向）逐仓强平价公式 `[L361-L373]`
- **做多（Long）**：
  $$P_{\text{liq}}^{\text{Long}} = \frac{Q \cdot (\text{MMR} + 1)}{\dfrac{Q}{P_{\text{entry}}} + \dfrac{Q}{P_{\text{entry}} \cdot L} + \dfrac{M_{\text{extra}}}{1 + f_{\text{taker}}} + \text{MD}}$$
- **做空（Short）**：
  $$P_{\text{liq}}^{\text{Short}} = \frac{Q \cdot (1 - \text{MMR})}{\dfrac{Q}{P_{\text{entry}}} - \dfrac{Q}{P_{\text{entry}} \cdot L} - \dfrac{M_{\text{extra}}}{1 - f_{\text{taker}}} - \text{MD}}$$
- **反向空头平仓费与保证金（币本位）** `[L376-L388]`：
  $$\text{Fee to Close}_{\text{Inv, Short}} = \frac{Q}{P_{\text{entry}}} \cdot \left(1 - \frac{1}{L}\right) \cdot f_{\text{taker}}$$
  - **符号定义**：$Q$ 为合约数量（正向为标的币数，反向为 USD 面值张数）；$P_{\text{entry}}$ 为平均开仓价；$L$ 为杠杆倍数；$M_{\text{extra}}$ 为手动追加（或周期结算计入）的额外保证金；$f_{\text{taker}}$ 为 Taker 手续费率；$\text{MMR}$ 与 $\text{MD}$（MM Deduction）由所属 Risk Limit 档位决定。
  - **成立前提**：适用于 UTA **Isolated Margin（逐仓模式）**；文档注明因实际平仓手续费差异，实际强平价可能存在微小偏差 `[L346, L373, L402]`。

### 2.3 USDC 永续合约逐仓强平价公式 `[L390-L401]`
- 数学形式与 2.1 节 USDT 永续**完全一致**，但受 **Session Settlement（周期结算）**影响，每个结算周期将 $P_{\text{entry}}$ 重置为结算时刻的 Mark Price，并重算平仓费与维持保证金 `[L403-L408]`。

### 2.4 标记价格（Mark Price）完整公式体系 `[L463-L493]`
1. **标准永续合约（含 TradFi 永续）** `[L463-L466]`：
   $$\text{Mark Price} = \operatorname{Median}\big(\text{Price 1},\ \text{Price 2},\ \text{Last Traded Price}\big)$$
   $$\text{Price 1} = \text{Index Price} \times \left[1 + \text{Last Funding Rate} \times \frac{\text{Time Until Funding}}{8}\right]$$
   $$\text{Price 2} = \text{Index Price} + \text{MA}_{2.5\text{min}}\left(\frac{\text{Bid}_1 + \text{Ask}_1}{2} - \text{Index Price}\right)$$
   - **采样规则**：2.5 分钟移动平均基差在 2.5 分钟窗口内**每秒测量一次**（共 150 个采样点）`[L466]`。
   - **降级前提**：若任一现货交易所指数价异常/缺失，或无法计算 2.5 分钟均值，Mark Price 退化为 **Bybit Last Traded Price** `[L468-L471]`。
2. **盘前永续合约（Pre-Market Perpetual）** `[L478-L481]`：
   - 集合竞价期：$\text{Mark Price} = \text{Estimated Opening Price}$；连续竞价期同标准永续。
3. **交割合约（Inverse & USDC Expiry Contracts）** `[L482-L493]`：
   $$\text{Mark Price} = \begin{cases} \text{Index Price} \times (1 + \text{Basis Rate}), & \text{距交割} > 30\text{ 分钟} \\ \text{Estimated Delivery Price}, & \text{距交割} \le 30\text{ 分钟} \end{cases}$$
   其中 $\text{Basis Rate} = \text{MA}_{2\text{min}}\left(\dfrac{(\text{Best Ask} + \text{Best Bid})/2 - \text{Index Price}}{\text{Index Price}}\right)$。

---

## 3. 实证数据、图表结论与具体案例

本块包含三大合约品类的全步骤官方强平价验算案例（所有数字均经逐项代数核验）：

| 案例合约 | 仓位参数 | 费率与档位参数 | 关键中间量 | 官方精确强平价 | 原文锚点 |
|---|---|---|---|---|---|
| **USDT 永续做多** | 1 BTC 多，入场 40,000，50x，追加保证金 3,000 USDT | $\text{MMR}=0.5\%$，$f_{\text{taker}}=0.0550\%$，$\text{MD}=0$ | 平仓费 21.56；IM 821.56；MM 221.56 USDT | **36,380.25 USDT** | `[L347-L360]` |
| **Inverse 永续做空** | 30,000 USD BTCUSD 空，入场 60,000，10x，无追加 | $\text{MMR}=0.5\%$，$f_{\text{taker}}=0.0550\%$，$\text{MD}=0$ | 仓位 0.5 BTC；平仓费 0.0002475；IM 0.0502475；MM 0.0027475 BTC | **66,333.33 USD** | `[L374-L389]` |
| **USDC 永续做空（结算前）** | 1 BTCUSDC 空，入场 10,000，10x，无追加 | $\text{MMR}=0.4\%$，$f_{\text{taker}}=0.0550\%$，$\text{MD}=0$ | 平仓费 6.05；IM 1,006.05；MM 46.05 USDC | **10,956.1753 USDC** | `[L409-L425]` |
| **USDC 永续做空（16:00 UTC 结算后）** | Mark Price 跌至 9,900（已实现盈利 +100 USDC），开仓价重置为 9,900 | 同上（$\text{MMR}=0.4\%$，$f_{\text{taker}}=0.0550\%$） | 新平仓费 5.9895；新 IM 1,005.9895；新 MM 45.5895 USDC | **10,946.16 USDC** | `[L426-L443]` |

---

## 4. 边界条件、反例、局限性与常见误区

1. **反向（Inverse）合约的极端非对称性：1x 做空永不爆仓 vs 1x 做多腰斩必爆！** `[L364-L366]`
   - 代入 2.2 节公式即可直接证明：
     - **1x 反向做空**（$L=1, M_{\text{extra}}=0, \text{MD}=0$）：分母 $\frac{Q}{P_{\text{entry}}}(1 - \frac{1}{1}) = 0 \implies P_{\text{liq}}^{\text{Short}} = +\infty$！即 1 倍币本位做空天然合成了零爆仓风险的美元头寸（合成稳定币）。
     - **1x 反向做多**（$L=1, \text{MMR}=0.5\%$）：$P_{\text{liq}}^{\text{Long}} = \frac{1 + 0.005}{1 + 1} P_{\text{entry}} = 0.5025 P_{\text{entry}}$！即使只开 **1 倍杠杆做多**，只要币价跌约 **49.75%** 就会被彻底强平！原因在于抵押品（BTC）本身随币价下跌同步贬值，亏损以 BTC 计价呈双曲线加速放大。
2. **官方 USDC 周期结算算例的隐蔽数学口径差异（极其值得红队关注！）** `[L427-L443]`
   - 在 USDC 永续做空算例中，交易者从 10,000 做空到 9,900 **盈利了 100 USDC**，但强平价反而从 `10,956.1753` **缩紧到 `10,946.16`**（向不利方向移动了约 10 USDC）！
   - 核查其算式 `[L443]`：`[(9,900 × 1) + (9,900 × 1 ÷ 10) + (100 ÷ (1 + 0.055%))] ÷ 1.004 = 10,946.16`。尽管前文文字 `[L427, L436]` 声明“初始保证金仍按最初开仓价 10,000 算（即 1,000 USDC）”，但最后一行强平价公式却把基准初始保证金项代入了重置后的 `9,900 ÷ 10 = 990`（凭空少算了 10 USDC）！这属于官方文档正文描述与示例代算公式之间的细微口径不一致，工程复现时需以实际撮合引擎的钱包总分配保证金为准。
3. **K 线图“幽灵爆仓”误区（LTP vs Mark Price）** `[L326-L329, L497]`
   - 默认 K 线图绘制的是 **Last Traded Price (LTP)**，而强平严格由 **Mark Price** 触发。交易者常误以为“K 线都没跌到我的强平价却爆仓了”或“刚开仓怎么立刻亏钱”，实则是剧烈波动时 Mark Price 与 LTP 暂时偏离所致。
4. **Mark Price 防插针机制的“单点熔断退化”漏洞** `[L468-L471]`
   - 三元中位数在正常情况下能屏蔽单所插针；但文档明确披露：**一旦任一现货交易所指数异常或数据缺失导致无法算 2.5 分钟基差均值，Mark Price 会直接退化为 Bybit 本所的 Last Traded Price**！在全网极端闪崩、现货交易所 API 卡顿或宕机的关键几分钟里，防插针保护恰恰可能自动失效。
5. **IOC 部分强平在流动性枯竭下的跳级风险** `[L321-L324]`
   - 高风险限额档位的“阶梯降档”依赖向订单簿发送 **IOC 订单**平掉跨档差额。如果市场瞬间真空，IOC 无法吃够降档所需数量，仓位将迅速跌入第 3 步直接按破产价全额强平。

---

## 5. 原文位置锚点索引

- `[L282-L304]`：UTA 三种保证金模式概览及逐仓独立风控机制。
- `[L305-L330]`：逐仓阶梯强平流程（最低档 2 步撤单/破产平仓 vs 高于最低档 3 步撤单/IOC 部分平仓降档/破产平仓）及 Mark Price 触发警示。
- `[L331-L360]`：USDT 永续与交割合约逐仓多/空精确强平价公式、平仓费/IM/MM 公式及 50x 追加 3,000 USDT 算例（36,380.25）。
- `[L361-L389]`：Inverse 永续与交割合约逐仓多/空精确强平价公式及 10x BTCUSD 做空算例（66,333.33 USD）。
- `[L390-L443]`：USDC 永续逐仓强平价公式、Session Settlement 周期结算重置开仓价机制及 16:00 UTC 结算前后对照算例（10,956.1753 vs 10,946.16）。
- `[L446-L477]`：Dual-Price 双价格机制与永续合约 Mark Price 三元中位数公式（Price 1 资金基差衰减 + Price 2 2.5 分钟每秒采样基差 + LTP）及现货异常退化为 LTP 的降级规则。
- `[L478-L498]`：盘前永续（Pre-Market）集合竞价 Mark Price、交割合约（Expiry）2 分钟基差与交割前 30 分钟预估交割价规则，以及 LTP 与 Mark Price 偏离导致开仓瞬时浮盈亏的说明。
