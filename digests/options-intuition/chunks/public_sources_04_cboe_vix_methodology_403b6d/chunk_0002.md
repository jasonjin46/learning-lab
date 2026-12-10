# 精读笔记：`04_cboe_vix_methodology.pdf` — chunk_0002 (2/3)

- **来源文件**：`public_sources/04_cboe_vix_methodology.pdf`
- **原文位置锚点**：`[p.9-17, L1-L592]`（对应 PDF 页码 Page 10–18）
- **核心主题**：第 4 节（使用过滤后报价的波动率指数计算流）、第 5 节（指数层过滤算法 Index Level Filtering Algorithm 与无法计算时的降级发布规则）、第 6 节（系列层报价过滤算法 Series-Level Filtering Algorithm 及两个完整数值算例）。

---

## 一、核心论点与完整逻辑链

1. **第 4 节：与过滤算法联动的波动率计算框架** `[p.9-10, L1-L127]`
   - 本节复述了单期限时间 $T = M_{\text{Time to Expiry}} / 525{,}600$、Put-Call Parity 隐含远期价 $F$、$K_0$ 选取、连续两档零报价（$\text{Bid}=0$ 或 $\text{Ask}=0$）截断规则、公式 (1) 及恒定到期期限插值公式，但作为“Filtering Algorithm”体系的嵌入入口——即实际输入公式 (1) 的 $Q(K_i)$ 与 ATM/Put-Call 报价，必须先经过第 6 节（系列层报价过滤）和第 5 节（指数层发布过滤）的防毛刺保护。

2. **第 5 节：指数层过滤与降级发布（Index Level Filtering & Fallback）** `[p.11, L135-L179]`
   - **(a) Index Level Filtering Algorithm（非对称下跌过滤机制）** `[p.11, L138-L166]`：
     - **核心参数**：最大重发间隔（`threshold period`，如 5 分钟）与阈值（$x$ 个波动率点数）。
     - **完整状态机逻辑**：
       1. 每个交易时段第一个计算并发布的现值为初始基准（`baseline`），**不受过滤限制**；
       2. 在基准后的 `threshold period` 之内，若新算出的现值 **高于** 基准，或 **低于基准不足 $x$ 点**，则新值立刻成为新的 `baseline` 并对外发布；
       3. **非对称过滤触发**：若在 `threshold period` 内算出的新现值 **低于基准 $\ge x$ 点**，则**屏蔽该计算值，继续重复发布旧的 `baseline`**（注意：**向上飙升的值从不被过滤！**）；
       4. 若连续整个 `threshold period` 期间，算出的值一直比 `baseline` 低 $\ge x$ 点导致指数连续锁死在旧值，则**紧接在 `threshold period` 结束后的第一个计算值**强行成为新的 `baseline` 并发布（防止行情真实大幅回落后指数永久卡死）。
   - **(b) 无法计算时的兜底机制** `[p.11, L167-L179]`：
     - 当 (1) $K_0$ 处 Call/Put 出现空值或 $\text{Bid}>\text{Ask}$，或 (2) 全部 OTM Call 或全部 OTM Put 被排除时，指数无法计算；此时**持续重发最后一个有效的现货指数值**，直到恢复可计算为止。

3. **第 6 节：系列层报价过滤算法（Series-Level Filtering Algorithm）** `[p.12-17, L186-L592]`
   - **设计动机**：传统做法直接取时刻 $t$ 前的“最后一笔报价（$Q_t^{\text{last}}$）”，但在流动性瞬间抽离（如做市商撤单瞬间只剩极宽买卖价差）时会造成指数虚假暴涨暴跌。因此引入三步递归过滤机制，为每个期权系列输出过滤后报价 $\hat{Q}_t$。
   - **Step 1：获取两类有效候选报价** `[p.12, L199-L219]`
     - 有效报价硬约束：Bid 和 Ask 均为数字，**$\text{Bid} \ge 0$**，且 **$\text{Ask} > \text{Bid}$**（严格大于，排除零价差或倒挂）；与紧邻前一笔报价 Bid/Ask 完全相同的重复报价予以忽略。
     - $Q_t^{\text{last}}$：交易时段内时刻 $t$ 之前的**最后一笔有效报价**（可跨出 15 秒窗口保留更早报价）。
     - $Q_t^{\text{min}}$：严格在时刻 $t$ 之前 **15 秒窗口内**，具备**最小买卖价差（minimum bid-ask spread）的最后一笔有效报价**（若窗口内无有效报价则 $Q_t^{\text{min}}$ 为 null）。
   - **Step 2：价差 EMA 计算与离群值（Outlier）判定** `[p.12-13, L221-L290]`
     - 定义：$\text{Spread}(Q_t) = \text{Ask}(Q_t) - \text{Bid}(Q_t)$，$\text{Mid}(Q_t) = \frac{\text{Bid}(Q_t) + \text{Ask}(Q_t)}{2}$。
     - **价差指数移动平均（$\text{EMA}_t$）递推公式**：
       - 初始时刻 $t=0$：$\text{EMA}_0 = \text{Spread}(Q_0^{\text{min}})$（若 $Q_0^{\text{min}}$ 为 null 则为 null）。
       - 当 $t > 0$：
         $$\text{EMA}_t = \begin{cases} \text{EMA}_{t-1}, & \text{if } Q_t^{\text{min}} \text{ is null} \\ \text{Spread}(Q_t^{\text{min}}), & \text{if } \text{EMA}_{t-1} \text{ is null} \\ \alpha \cdot \text{EMA}_{t-1} + (1-\alpha) \cdot \text{Spread}(Q_t^{\text{min}}), & \text{otherwise} \end{cases}$$
         其中平滑系数 $0 \le \alpha \le 1$（具体数值由各子指数白皮书规定，如算例中 VXMXEA 取 $\alpha = 0.95$）。
     - **动态乘数 $\gamma(Q_t)$ 与上一期过滤报价 $\hat{Q}_{t-1}$**：
       $$\gamma(Q_t) = \begin{cases} \gamma_0, & \text{if } \text{Bid}(Q_t) = 0 \\ \gamma_1, & \text{if } \text{Bid}(Q_t) > 0 \text{ and } \text{Mid}(Q_t) \le \text{Mid}(\hat{Q}_{t-1}) \\ \gamma_2, & \text{if } \text{Bid}(Q_t) > 0 \text{ and } \text{Mid}(Q_t) > \text{Mid}(\hat{Q}_{t-1}) \end{cases}$$
     - **非离群值判定（满足以下 4 条任意一条即“不是离群值”，全不满足才标为 Outlier）** `[p.13, L281-L286]`：
       1. $\text{Spread}(Q_t) \le \gamma(Q_t) \times \text{EMA}_t$（价差未相对历史常态过度放大）；
       2. $\text{Spread}(Q_t) \le \lambda$（价差不超过绝对最大容忍阈值 $\lambda$，算例中 VXMXEA 取 $\lambda = 0.5$）；
       3. $\text{Bid}(Q_t) > \text{Mid}(\hat{Q}_{t-1})$（买一价已经高于上一期中价，代表价格真实大幅上移而非单纯扩大价差）；
       4. $\text{Ask}(Q_t) < \text{Mid}(\hat{Q}_{t-1})$ 且 $\text{Bid}(Q_t) > 0$（卖一价已经低于上一期中价，代表价格真实大幅下移且仍有正买价）。
     - **首期豁免**：时段第一次计算或 $\text{EMA}_{t-1}$ 为 null 时，不将报价标记为离群值。
   - **Step 3：确定最终采用报价 $\hat{Q}_t$** `[p.13-14, L291-L316]`
     1. 若 $Q_t^{\text{last}}$ **不是**离群值 $\implies \hat{Q}_t = Q_t^{\text{last}}$；
     2. 若 $Q_t^{\text{last}}$ **是**离群值：
        - 若 $Q_t^{\text{min}}$ 非空且 **不是**离群值 $\implies \hat{Q}_t = Q_t^{\text{min}}$；
        - 否则（$Q_t^{\text{min}}$ 也为空或是离群值）$\implies \hat{Q}_t = \hat{Q}_{t-1}$（沿用上一期过滤后报价）。

---

## 二、关键数值算例汇总（VXMXEA 真实市场数据）

以 2023-05-03 交易日 MXEA 2090 Call（2023-05-19 到期）为例，子指数参数为 $\alpha = 0.95, \gamma_2 = 2.5, \lambda = 0.5$：

1. **算例 1（$\hat{Q}_t = Q_t^{\text{min}}$）** `[p.14-15, L318-L493]`：
   - 时刻 $t = 15:19:30$，前一期（15:19:15）状态：$\text{EMA}_{t-1} = 5.199$，$\hat{Q}_{t-1}$ 为 Bid 54.4 / Ask 58.9（Mid 56.65）。
   - 15 秒窗口内：做市商在 15:19:27 后价差从 ~4.5 骤扩至 15.0。最新报价 $Q_t^{\text{last}}$（15:19:29.908）为 50.3 / 65.3（Spread = 15, Mid = 57.8）；窗口内最小价差最新报价 $Q_t^{\text{min}}$（15:19:19.255）为 54.8 / 58.9（Spread = 4.1, Mid = 56.85）。
   - 更新 $\text{EMA}_t = 0.95 \times 5.199 + 0.05 \times 4.1 = 5.14405$。
   - 检验 $Q_t^{\text{last}}$：$\text{Mid}(57.8) > 56.65$ 得 $\gamma = 2.5$；四条件全不满足（$15 \nleq 2.5 \times 5.14405 = 12.86$，$15 \nleq 0.5$，$50.3 \ngtr 56.65$，$65.3 \nless 56.65$），判为 **Outlier**。
   - 检验 $Q_t^{\text{min}}$：$4.1 \le 12.86$，满足条件 (i)，**非 Outlier**。
   - **结果**：采用 $\hat{Q}_t = Q_t^{\text{min}}$（Bid 54.8 / Ask 58.9）。

2. **算例 2（$\hat{Q}_t = \hat{Q}_{t-1}$）** `[p.15-17, L494-L592]`：
   - 时刻 $t = 15:28:00$，前一期（15:27:45）状态：$\text{EMA}_{t-1} = 4.884$，$\hat{Q}_{t-1}$ 为 Bid 55.2 / Ask 59.7（Mid 57.45）。
   - 15 秒窗口内仅有 2 笔报价，价差高达 14.8（50.3 / 65.1）和 15.0（50.1 / 65.1）。
   - 更新 $\text{EMA}_t = 0.95 \times 4.884 + 0.05 \times 14.8 = 5.3798$。
   - 检验 $Q_t^{\text{last}}$（Spread 15）与 $Q_t^{\text{min}}$（Spread 14.8）：门槛为 $2.5 \times 5.3798 = 13.4495$，两者均超过门槛且不满足其余三条件，**双双被判为 Outlier**。
   - **结果**：触发回退规则，$\hat{Q}_t = \hat{Q}_{t-1}$（继续沿用 Bid 55.2 / Ask 59.7）。

---

## 三、边界条件、反例、局限性与常见误区

1. **指数层过滤的非对称性风险（只过滤急跌、不过滤急涨）** `[p.11, L146-L154]`：
   - 第 5 节明确规定：高于 `baseline` 的波动率计算值**从不被过滤**，只有低于 `baseline` 达 $x$ 点以上的值才会在 `threshold period` 内被压制重发旧值。设计上偏向防止流动性闪烁导致 VIX 虚低，但若真实市场在某事件落地后瞬间“暴跌回稳”，在 `threshold period`（如 5 分钟）内发布的现货 VIX 会有短暂滞后粘性。
2. **序列级过滤对“真实价格跳空”的放行条件** `[p.13, L284-L285]`：
   - 条件 (iii) `Bid > prev_Mid` 与条件 (iv) `Ask < prev_Mid & Bid > 0` 非常关键：即使买卖价差大幅扩宽，只要整个盘口已经**单边越过前一次中价**，系统就不会将其误杀为离群毛刺，而是承认价格发生了真实跳变。但若价格跳空向下且 $\text{Bid}=0$，条件 (iv) 失效（要求 $\text{Bid}>0$），防止零买价废单把指数砸穿。
3. **价差 $\text{EMA}_t$ 仅用 $Q_t^{\text{min}}$ 更新的局限性**：
   - 当连续多个周期出现宽价差报价（如算例 2），$\text{EMA}_t$ 会以 $(1-\alpha)=5\%$ 的速率缓慢上移，最终如果高价差成为新常态，阈值 $\gamma \cdot \text{EMA}_t$ 也会适应并放行。但在平滑系数 $\alpha=0.95$ 下，面对突发且持续的流动性枯竭，需要多轮更新才能适应新价差基线。
4. **重复报价过滤与时间窗口边界** `[p.12, L204-L219]`：
   - 注意 Step 1 对 $Q_t^{\text{min}}$ 严格限定在 $t$ 之前 15 秒内，而 $Q_t^{\text{last}}$ 可追溯至同一交易日早些时候的有效报价；且与前一笔报价 Bid/Ask 完全相同的引号会被丢弃，避免同一笔挂单反复刷新覆盖最小价差记录。
