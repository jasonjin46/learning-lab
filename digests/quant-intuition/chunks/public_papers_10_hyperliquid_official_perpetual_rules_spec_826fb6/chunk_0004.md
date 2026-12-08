# 精读笔记：Hyperliquid 官方永续合约规则规范（Chunk 4/4）

- **来源文档**：`public_papers/10_hyperliquid_official_perpetual_rules_spec.md`
- **对应原文行号**：`[L590-L612]`（涵盖官方页面 `contract-specifications.md` 末尾 `Recurring outcomes` 与 `Uniqueness` 小节）

---

## 1. 本块核心论点与完整推导逻辑链

本块虽然篇幅短小，但完整定义了 Hyperliquid 协议原生自动部署与结算的**周期性结果合约（Recurring Outcomes，本质为全抵押数字期权/价格区间预测合约）**的规格解析方式、时间连续线性插值结算机制以及防流动性碎片化的唯一性约束。其核心逻辑链如下：

1. **协议自动化生命周期与元数据发现** `[L590-L593]`
   - Recurring outcomes 由协议按固定节奏（如 15 分钟、1 天）自动部署与到期结算，无需人工逐期干预；开发者与交易系统通过查询 `outcomeMeta` 的 `description` 字段获取当前激活合约的精确结构化参数（类别、标的、到期时间、行权阈值与周期）。
2. **离散预言机更新下的线性插值结算构造** `[L594-L601]`
   - 结合前文 `[L315]` 可知，Hyperliquid 的 Mark Price 约每 3 秒随验证者共识离散更新一次，因此精确的合约到期时间戳 `settlementTime` 通常不会恰好重合在某次更新节点上。
   - 若直接取到期前最后一次报价，会留下时间滞后被抢跑利用；若直接取到期后第一次报价，则引入到期后的额外延迟波动。协议采取**两端点线性插值**策略：锁定紧邻 `settlementTime` 之前（$t_0$）与之后（$t_1$）的两次 Mark Price 更新，按时间比例插值得到到期时刻的公允结算参考价，并据此严格判定合约输赢。
3. **二元（Binary）与三区间分桶（Multi-price Bucket）的互斥完备划分** `[L594-L609]`
   - **Binary（`priceBinary`）**：给定单一固定行权价 `targetPrice`，当且仅当插值结算价大于等于行权价时结算为 `YES`（1），否则为 `NO`（0），本质为标准现金或无价值欧式看涨二元期权（Cash-or-Nothing Binary Call）。
   - **Multi-price（`priceBucket`）**：给定两个有序价格阈值 $P_1 < P_2$，通过左闭右开边界将整个实数价格轴分割为三个**两两互斥且并集完备**的桶：$(-\infty, P_1)$、$[P_1, P_2)$、$[P_2, +\infty)$。到期时**严格有且仅有一个**桶结算为 1，其余两个归零，保证三个子合约的理论公允价值之和恒为 1（忽略交易费与折现）。
4. **防碎片化唯一性不变量（Uniqueness）** `[L610-L612]`
   - 协议在状态机层面保证：对于任意 `(seriesType, underlying, period)` 三元组，最多只允许存在一个周期性结果系列，避免同一标的同一周期出现多个重复盘口割裂流动性。

---

## 2. 数学公式、符号定义与成立前提

### 2.1 到期结算参考价的线性插值公式 `[L600]`
$$P_{\text{settle}} = P_0 + \frac{t_{\text{settle}} - t_0}{t_1 - t_0} \cdot (P_1 - P_0)$$

- **符号定义**：
  - $t_{\text{settle}} = \text{settlementTime}$：合约元数据中规定的到期结算时间戳。
  - $t_0, t_1$：严格紧邻 $t_{\text{settle}}$ 之前与之后的两次 Mark Price 更新时间戳，满足 $t_0 \le t_{\text{settle}} \le t_1$ 且 $t_1 > t_0$。
  - $P_0 = \text{markPrice0}$，$P_1 = \text{markPrice1}$：分别对应 $t_0$ 与 $t_1$ 时刻的 Hyperliquid Mark Price。
- **成立前提**：依赖验证者持续发布 Mark Price 更新（因此结算结果必须在 $t_1$ 更新上链后才能最终确定）。

### 2.2 Binary（二元合约）结算支付函数 `[L600]`
$$\text{Payoff}_{\text{YES}} = \mathbf{1}\big\{P_{\text{settle}} \ge K\big\} = \begin{cases} 1, & P_{\text{settle}} \ge \text{targetPrice} \\ 0, & P_{\text{settle}} < \text{targetPrice} \end{cases}$$

### 2.3 Multi-price（三区间分桶合约）结算支付函数 `[L608]`
给定有序阈值 $P_1 < P_2$，三个结果合约的到期支付分别为：
$$\text{Payoff}_1 = \mathbf{1}\{P_{\text{settle}} < P_1\}, \quad \text{Payoff}_2 = \mathbf{1}\{P_1 \le P_{\text{settle}} < P_2\}, \quad \text{Payoff}_3 = \mathbf{1}\{P_{\text{settle}} \ge P_2\}$$
- **完备互斥守恒恒等式**：$\text{Payoff}_1 + \text{Payoff}_2 + \text{Payoff}_3 \equiv 1$，且 $\text{Payoff}_i \cdot \text{Payoff}_j \equiv 0\ (i \neq j)$。

---

## 3. 实证数据、图表结论与具体案例

本块为规则定义与元数据示例，未含历史统计数据，但提供了两个官方真实格式规格字符串案例：

| 合约类型 | 官方 `outcomeMeta.description` 规格字符串 | 标的 | 周期 | 到期时间 | 价格阈值 | 原文锚点 |
|---|---|---|---|---|---|---|
| **Binary**（二元） | `class:priceBinary\|underlying:BTC\|expiry:20260503-0600\|targetPrice:78213\|period:1d` | BTC | 1 天 (`1d`) | `20260503-0600` | 单阈值 `78213` | `[L597]` |
| **Multi-price**（三桶） | `class:priceBucket\|underlying:BTC\|expiry:20260507-0745\|priceThresholds:81538,81783\|period:15m` | BTC | 15 分钟 (`15m`) | `20260507-0745` | 双阈值 `81538, 81783`（中间桶宽 245 USD，约 0.30%） | `[L605]` |

---

## 4. 边界条件、反例、局限性与常见误区

1. **原文术语重载（"target price" 一词两用）的阅读陷阱** `[L600, L608]`
   - 原文在 `[L600]` 先说 `"The target price is computed using a linear interpolation..."`，紧接着在同一句公式里写 `... ≥ targetPrice`；并在 `[L608]` 称 `"depending on the target price at the time of settlement"`。这里作者将**到期插值结算参考价**与合约固定**行权阈值 `targetPrice`** 混用了同一个英文短语！在数学建模与代码编写中，必须严格区分 $P_{\text{settle}}$（动态插值结算价）与 $K / P_1, P_2$（静态合约行权阈值）。
2. **到期“针刺风险（Pin Risk）”与边界不等号不对称性** `[L600, L608]`
   - 数字期权在行权阈值处支付函数存在 0 到 1 的剧烈阶跃间断（Delta 趋于无穷大）。注意所有区间边界严格执行**右含左不含 / 左闭右开**规则：
     - Binary 恰好等于 `targetPrice` 时判 `YES`；
     - Multi-price 恰好等于 $P_1$ 时落入中间桶 `[P1, P2)`，恰好等于 $P_2$ 时落入最高桶 `≥ P2`。
   - 仅相差 0.01 美元的价格抖动即可决定 100% 归零还是 100% 兑付。
3. **到期后 $t_1$ 延迟带来的“事后窗口”效应** `[L600]`
   - 由于线性插值同时使用了 $t_0 \le t_{\text{settle}}$ 与 $t_1 \ge t_{\text{settle}}$ 的 Mark Price，在 $t_{\text{settle}}$ 钟声敲响后、直至下一次验证者发布 $P_1$（约 0–3 秒窗口）期间发生的跨所价格异动，依然会按权重 $(t_{\text{settle}} - t_0)/(t_1 - t_0)$ 影响最终结算判定（尤其当 $t_{\text{settle}}$ 恰好紧挨 $t_1$ 时，$P_1$ 权重接近 100%）。
4. **结算依赖 Mark Price 而非单所现货成交价** `[L600]`
   - 插值输入为 Mark Price（三元中位数），因此交易者若只盯着 Hyperliquid 本地盘口价或单一 CEX 现货 K 线收盘价来判断 Binary/Bucket 胜负，在剧烈波动或高基差时刻可能出现“看盘以为赢了、按插值 Mark Price 结算却输了”的反差。

---

## 5. 原文位置锚点索引

- `[L590-L593]`：Recurring outcomes 自动周期部署与结算机制及 `outcomeMeta.description` 字段定位。
- `[L594-L601]`：Binary（`priceBinary`）元数据格式示例、Mark Price 两端点线性插值公式及 `≥ targetPrice` 判 `YES` 的硬条件。
- `[L602-L609]`：Multi-price（`priceBucket`）元数据格式示例、三区间划分 `< P1` / `[P1, P2)` / `≥ P2` 及唯一胜出结算为 1 的互斥完备规则。
- `[L610-L612]`：Uniqueness 唯一性约束——每个 `(seriesType, underlying, period)` 组合至多存在一个周期性系列。
