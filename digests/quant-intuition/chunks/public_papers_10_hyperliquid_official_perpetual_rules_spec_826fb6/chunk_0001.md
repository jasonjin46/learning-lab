# 精读笔记：Hyperliquid 官方永续合约规则规范（Chunk 1/4）

- **来源文档**：`public_papers/10_hyperliquid_official_perpetual_rules_spec.md`
- **对应原文行号**：`[L1-L224]`（涵盖官方页面 `margining.md`、`margin-tiers.md`、`liquidations.md` 及 `funding.md` 起始页眉）

---

## 1. 本块核心论点与完整推导逻辑链

本块完整定义了 Hyperliquid 永续合约最底层的风控支柱：**保证金模式与开仓/划转约束**、**连续分段线性阶梯维持保证金体系**、以及**双层强平瀑布（订单簿市价强平 + HLP 兜底强平）与精确强平价公式**。整套规则的底层逻辑链如下：

1. **保证金隔离与共享机制（Margin Mode & HIP-3 Abstraction）** `[L14-L29]`
   - 默认采用**全仓（Cross Margin）**，在同一抵押品池中所有全仓仓位共享权益，最大化资金利用率；支持**逐仓（Isolated Margin）**，将特定资产的抵押品隔离在单一仓位内，逐仓强平不波及其他逐仓或全仓仓位，反之亦然。
   - 部分高风险资产采用**严格逐仓（Strict Isolated）**，在逐仓基础上进一步禁止开仓后主动移除保证金，保证金仅随平仓按比例释放。
   - 在 HIP-3 多 DEX 生态下，跨 DEX 全仓共享取决于账户抽象（Account Abstraction）：**统一账户（Unified Account）与组合保证金（Portfolio Margin）**允许使用同种抵押品的不同 DEX 全仓仓位共享保证金；**标准抽象（Standard Abstraction）**下全仓仅限于同一 DEX 内部。此外 HIP-3 DEX 还支持 `"no cross"` 模式（允许可提保的逐仓，但禁用全仓）。

2. **开仓约束、动态杠杆与浮盈提现安全垫** `[L30-L43]`
   - 用户可在 $[1, L_{\max}]$ 间选择整数倍杠杆。初始保证金（Initial Margin, IM）仅在**开仓瞬间**被校验；开仓后用户可在不平仓的前提下**调高杠杆**，此后由用户自行监控风险，平台不再因杠杆倍率本身干预，直到触发维持保证金线。
   - 浮盈（Unrealized PnL）在全仓模式下自动计入可用初始保证金以开立新仓；在逐仓模式下计入该仓位额外保证金。
   - 但若要把资金（含浮盈）从仓位或账户中以非交易方式移出（提现、划转至现货、转出逐仓保证金），平台强制施加**双底线划转锁**：剩余保证金不得低于初始保证金要求，且不得低于全部未平仓名义总价值的 **10%**（即提现时有效杠杆硬顶为 10x），防止高杠杆交易者抽干缓冲资金把尾部风险甩给系统。

3. **连续分段线性阶梯维持保证金设计** `[L56-L75]`
   - 随着仓位名义价值增大，平仓对订单簿的冲击成本上升，因此最大允许杠杆逐档降低、维持保证金率（MMR）逐档升高。
   - 规则核心亮点在于**连续性构造**：将每档 $\text{MMR}(n)$ 固定设为该档最大杠杆对应初始保证金率的一半，并引入递推定义的**维持保证金速算扣除数（`maintenance_deduction`）**，使得在任意档位边界处，总维持保证金函数 $MM(V)$ 严格连续无跳变，避免仓位仅增加 1 USDC 导致维持保证金断崖式暴涨而瞬间触发非理性强平；同时确保每一档内的边际新增仓位按该档更高的 $\text{MMR}(n)$ 计提。

4. **双层强平瀑布与 HLP 社区化兜底** `[L162-L195]`
   - **第一层（订单簿强平）**：当账户权益（含浮盈亏）跌破维持保证金（$\text{Equity} < \text{MM}$）时，系统首先直接向订单簿发送市价强平单。与传统 CEX 不同，Hyperliquid **不收取强平清算费（no clearance fee）**，且若订单簿成交后账户恢复满足维持保证金要求，**所有剩余保证金全部归原交易者保留**。
   - **大仓位分批强平与防拖延冷却期**：若待强平仓位名义价值超过 100k USDC（测试网 10k USDC），单次仅发送 **20%** 仓位到订单簿以减轻市场冲击；但一旦用户任意仓位在某区块发生部分强平，随即进入 **30 秒冷却期**，冷却期内该用户后续所有强平单均转为**100% 全额市价平仓**，防止单边暴跌行情下 20% 渐进强平无法及时降风险导致穿仓。
   - **第二层（Liquidator Vault 兜底强平）**：若订单簿流动性不足以完成强平，导致账户权益进一步跌破维持保证金的 **2/3**（$\text{Equity} < \frac{2}{3}\text{MM}$），则由 HLP 旗下的 **Liquidator Vault** 接管仓位与全部对应保证金（全仓则转交所有全仓仓位及全仓保证金，若无逐仓则权益归零；逐仓仅转交该逐仓仓位与保证金）。此时剩余的维持保证金**不予退还**，作为兜底清算方的期望正收益缓冲，而该盈利流通过 HLP 归属社区而非交易所或特权做市商。

5. **精确强平价的代数推导** `[L196-L221]`
   - 依据“强平时账户权益恰好等于强平价对应的维持保证金”这一平衡方程，可严格解出做多与做空统一的精确强平价解析式，并直接推导出**全仓强平价与设定杠杆无关、逐仓强平价与设定杠杆强相关**的根本差异。

---

## 2. 数学公式、符号定义与成立前提

### 2.1 初始保证金与划转保证金要求
$$\text{IM} = \frac{\text{position\_size} \times \text{mark\_price}}{\text{leverage}} \quad \text{[L34]}$$
$$\text{transfer\_margin\_required} = \max\left(\text{initial\_margin\_required},\ 0.1 \times \text{total\_position\_value}\right) \quad \text{[L40]}$$

- **符号定义**：
  - $\text{position\_size}$：仓位标的物数量（非负标量）。
  - $\text{mark\_price}$：标记价格（融合外部 CEX 价格与本所盘口状态）。
  - $\text{leverage} \in \mathbb{Z} \cap [1, L_{\max}]$：用户设定的整数杠杆倍数。
  - $\text{total\_position\_value}$：全部未平仓仓位的名义总价值。
- **成立前提**：开仓校验仅在建仓时生效；划转公式适用于提现、划转至现货钱包、逐仓移除保证金等一切非交易减保行为（严格逐仓模式下禁止移除保证金）。

### 2.2 阶梯维持保证金与连续扣除数公式
$$\text{MM}(V) = V \cdot \text{MMR}(n) - \text{MD}(n) \quad \text{[L60]}$$
$$\text{MMR}(n) = \frac{\text{IMR}_{\text{max\_lev}}(n)}{2} = \frac{1}{2 \cdot L_{\max}(n)} \quad \text{[L64]}$$
$$\text{MD}(0) = 0, \qquad \text{MD}(n) = \text{MD}(n-1) + B_n \cdot \big(\text{MMR}(n) - \text{MMR}(n-1)\big) \quad (n > 0) \quad \text{[L68-L70]}$$

- **符号定义**：
  - $V = \text{notional\_position\_value}$：仓位名义价值（USDC 计价）。
  - $n \in \{0, 1, 2, \dots\}$：仓位名义价值 $V$ 所落入的保证金档位索引。
  - $L_{\max}(n)$：第 $n$ 档允许的最大杠杆；$\text{IMR}_{\text{max\_lev}}(n) = 1/L_{\max}(n)$。
  - $\text{MMR}(n) = \text{maintenance\_margin\_rate}(\text{tier}=n)$：第 $n$ 档维持保证金率。
  - $\text{MD}(n) = \text{maintenance\_deduction}(\text{tier}=n)$：第 $n$ 档维持保证金速算扣除数。
  - $B_n = \text{notional\_position\_lower\_bound}(\text{tier}=n)$：第 $n$ 档的名义价值下界。
- **连续性证明**：在边界 $V = B_n$ 处，右极限为 $B_n \cdot \text{MMR}(n) - [\text{MD}(n-1) + B_n(\text{MMR}(n) - \text{MMR}(n-1))] = B_n \cdot \text{MMR}(n-1) - \text{MD}(n-1)$，与第 $n-1$ 档左极限严格相等。
- **成立前提**：$\text{MMR}$ 与 $\text{MD}$ 仅由资产绑定的保证金表（margin table）档位决定；`meta` Info 响应中 ID $< 50$ 的保证金表为单档位且 $L_{\max} = \text{ID}$ `[L62, L74]`。

### 2.3 强平触发与兜底强平不等式
- **一级订单簿强平触发条件** `[L46-L48, L166-L168]`：
  $$\text{Account Equity (含 Unrealized PnL)} < \text{MM}$$
  （注：全仓用全仓总权益与全部全仓仓位总维持保证金比较；逐仓仅以该仓位的逐仓保证金权益与该仓位维持保证金比较。原文 `[L46]` 曾口语化写作 "maintenance margin times the total open notional position"，结合 `[L60]` 与 `[L166]` 精确含义为维持保证金总额。）
- **二级兜底强平（Backstop Liquidation）触发条件** `[L170, L192]`：
  $$\text{Account Equity} < \frac{2}{3} \cdot \text{MM}$$
  （且此前未能通过订单簿成功平仓恢复保证金达标。）

### 2.4 精确强平价格公式及代数推导
$$\text{liq\_price} = \text{price} - \text{side} \cdot \frac{\text{margin\_available}}{\text{position\_size} \cdot (1 - l \cdot \text{side})} \quad \text{[L210]}$$

- **符号定义** `[L212-L220]`：
  - $\text{price}$：当前参考价（开仓后对应当前标记价格 $P$）。
  - $\text{side} = +1$（做多 Long），$\text{side} = -1$（做空 Short）。
  - $l = 1 / \text{MAINTENANCE\_LEVERAGE} = \text{MMR}$（对分档资产，$l$ 取**强平价对应仓位名义价值所在唯一档位**的维持保证金率）。
  - 全仓模式：$\text{margin\_available (cross)} = \text{account\_value} - \text{maintenance\_margin\_required}$。
  - 逐仓模式：$\text{margin\_available (isolated)} = \text{isolated\_margin} - \text{maintenance\_margin\_required}$。
- **核心推导**：设价格由 $P$ 变至 $P_{\text{liq}}$，单仓权益变化 $\Delta E = \text{side} \cdot Q (P_{\text{liq}} - P)$，同档内维持保证金变化 $\Delta \text{MM} = l \cdot Q (P_{\text{liq}} - P)$。令强平时 $E(P_{\text{liq}}) = \text{MM}(P_{\text{liq}})$，即 $\text{margin\_available} + (\text{side} - l) Q (P_{\text{liq}} - P) = 0$。因 $\text{side}^2 = 1$，有 $\frac{1}{\text{side} - l} = \frac{\text{side}}{1 - l \cdot \text{side}}$，从而立即得到上述精确公式。
  - 做多（$\text{side}=+1$）：$P_{\text{liq}} = P - \frac{\text{margin\_available}}{Q (1 - l)}$，因 $1 - l < 1$，强平价距当前价的距离比单纯按零维持保证金估算的破产价更近（分母变小、跌幅缩窄，Wait：分母 $1-l<1$ 使整个分数变大！注意这里 $\text{margin\_available}$ 已经扣除了当前 $\text{MM}(P) = lQP$！随着多头价格下跌，名义价值缩小，所需维持保证金也同步缩小，因此多头可承受的实际下跌空间 $\frac{E - lQP}{Q(1-l)}$ 略**大于**按固定 $\text{MM}$ 估算的 $\frac{E - lQP}{Q}$，但仍**严格小于**破产价跌幅 $\frac{E}{Q}$，因为 $P_{\text{liq}} = \frac{QP - E}{Q(1-l)} > \frac{QP - E}{Q} = P_{\text{bankrupt}}$ 当且仅当 $E < QP$）。
  - 做空（$\text{side}=-1$）：$P_{\text{liq}} = P + \frac{\text{margin\_available}}{Q (1 + l)}$，随着空头价格上涨，名义价值同步扩大导致维持保证金额外增加，故分母为 $1 + l > 1$，空头可承受的上涨缓冲被进一步压缩。
- **成立前提**：假设从当前时刻至强平触发期间无资金费率收支变动、全仓下其他仓位浮盈亏保持静态、且跨档位时需以强平价对应的正确档位参数（$l$ 与对应扣除数）代入计算 `[L200, L214]`。

---

## 3. 实证数据、图表结论与具体案例

本块为交易所硬规则规范文档，未包含历史回测统计图表，但给出了详尽的主网与测试网**具体资产阶梯参数表**与**风控阈值硬数字**：

### 3.1 核心风控硬阈值汇总
| 规则项 | 具体数值 | 原文位置 |
|---|---|---|
| 最大杠杆范围 | 3x – 40x（视资产而定） | `[L166]` |
| 维持保证金率范围 | 1.25%（40x）– 16.7%（3x，精确值 $1/6$） | `[L64, L166]` |
| 浮盈/保证金划转最低保留率 | $\ge 10\%$ 总名义仓位价值（且 $\ge \text{IM}$） | `[L40]` |
| 部分强平触发仓位门槛 | 主网 $> 100\text{k USDC}$；测试网 $> 10\text{k USDC}$ | `[L188]` |
| 部分强平单次发送比例 | 仓位的 **20%** | `[L188]` |
| 部分强平后全额强平冷却期 | **30 秒** | `[L188]` |
| 兜底强平（Liquidator Vault）触发线 | 账户权益 $< \frac{2}{3} \times \text{MM}$ | `[L170, L192]` |
| 订单簿强平清算费 | **0**（无 CEX 式 clearance fee） | `[L182]` |

### 3.2 主网（Mainnet）阶梯保证金表（含据公式推算之 MMR 与 MD）`[L76-L120]`
| 资产类别 | 名义仓位区间 (USDC) | 最大杠杆 $L_{\max}$ | $\text{MMR} = \frac{1}{2L_{\max}}$ | 扣除数 $\text{MD}$ (USDC) |
|---|---|---|---|---|
| **BTC** | 0 – 150M / > 150M | 40x / 20x | 1.25% / 2.50% | 0 / 1,875,000 |
| **ETH** | 0 – 100M / > 100M | 25x / 15x | 2.00% / 3.333% | 0 / 1,333,333.33 |
| **SOL** | 0 – 70M / > 70M | 20x / 10x | 2.50% / 5.00% | 0 / 1,750,000 |
| **XRP** | 0 – 40M / > 40M | 20x / 10x | 2.50% / 5.00% | 0 / 1,000,000 |
| **21 个中大盘币种**（AAVE, ADA, APT, AVAX, BCH, CRV, DOGE, ENA, FARTCOIN, HYPE, kBONK, kPEPE, LINK, LTC, NEAR, PUMP, SUI, TRUMP, UNI, WLD, ZEC） | 0 – 20M / > 20M | 10x / 5x | 5.00% / 10.00% | 0 / 1,000,000 |
| **11 个中小盘币种**（ARB, BNB, DOT, JUP, kSHIB, MKR, ONDO, PAXG, TON, TRX, XPL） | 0 – 3M / > 3M | 10x / 5x | 5.00% / 10.00% | 0 / 150,000 |

### 3.3 测试网（Testnet）阶梯保证金表 `[L122-L154]`
- **ARB, ATOM, AVAX, FARTCOIN, ICP, TAO**：`0-10k` (10x), `>10k` (5x)
- **DOGE, TIA, SUI, kSHIB, AAVE, TON**：`0-20k` (10x), `>20k` (5x)
- **ETH**：`0-20k` (25x), `20-50k` (10x), `>50k` (5x)
- **BTC**：`0-10k` (40x), `10-50k` (25x), `>50k` (10x)

---

## 4. 边界条件、反例、局限性与常见误区

1. **误区 1：“调低全仓杠杆就能把强平价拉远”**
   - **事实与反例**：文档明确指出 `[L202]`，**全仓仓位的实际强平价完全独立于所设杠杆倍数**。将全仓杠杆从 20x 降到 5x 仅仅占用了更多“已用初始保证金”，并不会增加账户总权益 `account_value`，也不会降低维持保证金率（MMR 永远锚定该档**最大杠杆**的一半，而非用户设定杠杆的一半）。只有**逐仓模式**下，调整杠杆才会通过改变初始分配的 `isolated_margin` 来改变强平价 `[L204]`。
2. **误区 2：“高杠杆盈利后可以随时把多出来的钱全提走，只留 2.5% 初始保证金”**
   - **边界约束**：受 `transfer_margin_required = max(IM, 0.1 * total_position_value)` 限制 `[L40]`，即使 40x BTC 仓位开仓只需 2.5% 初始保证金，任何提现或向现货划转操作都要求账户至少留下 **10%** 总名义价值的保证金。
3. **误区 3：“订单簿强平无清算费，所以等系统强平比自己设止损更划算”**
   - **致命失效模式**：当市场出现流动性枯竭或剧烈插针行情时，订单簿强平可能无法在权益跌破 $\frac{2}{3}\text{MM}$ 前成交，一旦落入 **Liquidator Vault 兜底强平**，用户将**彻底丧失全部剩余维持保证金（高达 $\frac{2}{3}\text{MM}$）**，全仓账户权益直接归零 `[L170-L176]`。文档明确建议交易者自行设置止损单提前离场。
4. **误区 4：“界面显示的预估强平价就是绝对不变的触发线”**
   - **四大动态漂移源**：
     1. **开仓前流动性滑点**：下单前盘口变化会导致实际成交均价偏离预期 `[L198]`；
     2. **保证金不足时的乐观假设**：当账户余额不足以开仓时，界面预估强平价会假定用户已补足至初始保证金要求，容易误导新手 `[L206]`；
     3. **资金费率与跨仓浮盈亏**：开仓后持续的资金费率（Funding Payments）扣款以及全仓下其他仓位的未实现盈亏波动会实时移动实际强平价 `[L200]`；
     4. **Mark Price 与盘口价偏离**：强平由融合外部 CEX 与本所盘口的 Mark Price 触发，高波动或高杠杆下 Mark Price 可能大幅偏离 Hyperliquid 本地盘口价，盲目盯盘口价会错判强平风险 `[L178]`。
5. **大仓位强平的“30 秒悬崖”风险**
   - 超过 100k USDC 的仓位虽然首次触发强平只平 20%，但紧接着的 30 秒冷却期内若继续触发强平，系统会瞬间改为 **100% 全仓市价砸盘** `[L188]`，大户切忌误以为每次都只会温和地减仓 20%。

---

## 5. 原文位置锚点索引

- `[L14-L29]`：全仓、逐仓、严格逐仓（Strict Isolated）及 HIP-3 账户抽象模式（Unified / Portfolio / Standard / No Cross）。
- `[L30-L37]`：初始保证金公式、整数杠杆范围、仅开仓校验杠杆与动态加杠杆规则。
- `[L38-L43]`：浮盈提现与非交易划转保证金底线公式 `max(initial_margin_required, 0.1 * total_position_value)`。
- `[L44-L49]`：全仓与逐仓维持保证金强平基本逻辑。
- `[L56-L75]`：分段线性维持保证金公式、$\text{MMR} = \text{IMR}_{\max}/2$、速算扣除数 `maintenance_deduction` 递推式及 `meta` 表 ID 约定。
- `[L76-L155]`：主网（BTC/ETH/SOL/XRP 及两档山寨币组）与测试网全部阶梯最大杠杆表。
- `[L162-L185]`：订单簿优先强平、无清算费（no clearance fee）、2/3 MM 兜底强平边界及全仓/逐仓接管后果、Mark Price 触发原则。
- `[L186-L195]`：部分强平（100k USDC 门槛、20% 比例、30s 冷却期）与 HLP Liquidator Vault 民主化收益机制。
- `[L196-L221]`：强平价预估失真来源、全仓杠杆无关性 vs 逐仓杠杆相关性、以及精确强平价公式 `liq_price = price - side * margin_available / position_size / (1 - l * side)`。
