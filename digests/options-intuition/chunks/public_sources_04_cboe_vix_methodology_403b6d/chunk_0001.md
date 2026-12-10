# 精读笔记：`04_cboe_vix_methodology.pdf` — chunk_0001 (1/3)

- **来源文件**：`public_sources/04_cboe_vix_methodology.pdf`
- **原文位置锚点**：`[p.1-8, L1-L540]`（对应 PDF 页码 Page 2–9）
- **核心主题**：Cboe 波动率指数（VIX® 及同族指数）数学方法论总论、成分期权到期日筛选（Bracket Method 与 Nearest Term Method）、无风险利率曲线插值与连续复利转换、单期限与恒定到期期限（Constant Maturity Term）无模型方差/波动率计算公式。

---

## 一、核心论点与完整逻辑链

1. **理论根基：从方差互换复制（Variance Swap Replication）到 $1/K^2$ 权重** `[p.3, L150-L167]`
   - Cboe VIX® 方法论并非拍脑袋的均方差，而是建立在 Neuberger (1996)、Carr & Madan (1998)、Demeterfi/Derman 等 (1999) 的**方差互换（variance swap）静态复制理论**之上。
   - **完整逻辑链**：
     1. 希望构建一个能独立于当前市场价格水平、纯化敞口于标的资产未来预期波动率的指数；
     2. 数学上，对数合约（log contract）与已实现方差挂钩，可以通过跨越连续行权价的虚值期权（OTM puts & calls）组合静态复制；
     3. 静态复制推导出的理论权重恰好**与行权价的平方成反比（$1/K^2$）**；
     4. 这种 $1/K^2$ 加权使期权组合在较宽的标的价格波动范围内保持**近似恒定的 Vega（constant vega）**，进而支撑其上挂钩衍生品（VIX futures/options）的对冲与定价。

2. **第一步：筛选“近月（near-term）”与“次月（next-term）”期权系列** `[p.3-4, L170-L215]`
   - 根据不同波动率指数家族，采用两种方法之一来确定两个目标到期日：
     - **(a) Bracket Method（夹逼法，带 Constant Maturity Term）** `[p.3, L176-L189]`：
       - 指定一个目标“恒定到期期限” $\text{Constant Maturity Term}$（如 30 天、3 个月、6 个月）。
       - **近月（near-term）**：候选期权集合中，剩余到期天数 $\le$ Constant Maturity Term 的期权（若候选集中不存在满足条件的期权，则退而取离当前日期最近的到期日）。（注：次月则为刚好大于 Constant Maturity Term 的最近到期日，用于后续对目标期限做线性方差插值，详见第 3(b) 节公式 `[p.7, L458-L470]`。）
     - **(b) Nearest Term Method（最近期限法，带排除标准 Exclusion Criteria）** `[p.4, L200-L215]`：
       - 先依据排除规则过滤候选集（例如：要求近月成分期权剩余到期时间至少 7 天，则剔除剩余 $<7$ 天的所有系列）；
       - **近月**：在剩余集合中到期日**最接近当前日期**的期权系列；
       - **次月**：在剩余集合中到期日**紧接在近月之后、且最接近近月**的期权系列。

3. **第二步：无风险利率 $r_t$ 的有界三次样条插值与复利转换** `[p.4-5, L217-L313]`
   - **输入源**：美国财政部网站最新交易日的固定期限国债收益率（Constant Maturity Treasury, CMT yields，即债券等价收益率 BEY），剔除空值（null）。
   - **期限节点（共 12 个固定期限，$t_i$ 以天计）** `[p.4, L230-L250]`：
     - 1 Mo = 30 天，2 Mo = 60 天，3 Mo = 91 天，6 Mo = 182 天；
     - 1 Yr = 365 天，2 Yr = 730 天，3 Yr = 1095 天，5 Yr = 1825 天，7 Yr = 2555 天，10 Yr = 3650 天，20 Yr = 7300 天，30 Yr = 10950 天。
   - **有界自然三次样条（Bounded Cubic Spline）规则** `[p.4-5, L252-L303]`：
     - **内插区间** $t_i < t < t_{i+1}$：将自然三次样条输出值限制在相邻两节点收益率的包络区间内：
       $$\text{Lower bound} = \min(\text{CMT}_i, \text{CMT}_{i+1}), \quad \text{Upper bound} = \max(\text{CMT}_i, \text{CMT}_{i+1})$$
     - **短端外推区间** $t < t_1$（$t_1$ 为最短可用 CMT 期限）：分别用线性边界线 $r = m_0^{\text{lower}} \cdot t + b_{\text{lower}}$ 与 $r = m_0^{\text{upper}} \cdot t + b_{\text{upper}}$ 限定上下界：
       $$m_0^{\text{lower}} = \frac{\text{CMT}_x - \text{CMT}_1}{t_x - t_1}, \quad b_{\text{lower}} = \text{CMT}_1 - m_0^{\text{lower}} \cdot t_1$$
       其中 $(t_x, \text{CMT}_x)$ 是满足 $\text{CMT}_x \ge \text{CMT}_1$ 的下一个最短期限点；若发生整个期限结构完全倒挂导致无此点，则令 $m_0^{\text{lower}} = 0$（即平推下界）。
       $$m_0^{\text{upper}} = \frac{\text{CMT}_z - \text{CMT}_1}{t_z - t_1}, \quad b_{\text{upper}} = \text{CMT}_1 - m_0^{\text{upper}} \cdot t_1$$
       其中 $(t_z, \text{CMT}_z)$ 是满足 $\text{CMT}_z \le \text{CMT}_1$ 的下一个最短期限点；若期限结构无倒挂（常见情况）导致无此点，则令 $m_0^{\text{upper}} = 0$（即平推上界）。
   - **BEY 转 APY 再转连续复利率 $r_t$** `[p.5, L305-L313]`：
     $$\text{APY}_t = \left(1 + \frac{\text{BEY}_t}{2}\right)^2 - 1$$
     $$r_t = \ln(1 + \text{APY}_t)$$
     *(注：美国国债 BEY 为半年复利惯例，先还原为年化有效收益率 APY，再取自然对数转为 Black/Put-Call Parity 所需的连续复利利率 $R = r_t$。)*

4. **第三步：单期限方差 $\sigma^2$ 的四步计算流** `[p.5-7, L315-L457]`
   - **(i) 精确到分钟的年化到期时间 $T$** `[p.6, L367-L380]`：
     $$T = \frac{M_{\text{Time to Expiry}}}{M_{365}}, \quad M_{365} = 365 \times 1440 = 525{,}600\text{ 分钟}$$
     其中 $M_{\text{Time to Expiry}}$ 为从计算时刻到到期时刻的分钟数（向下取整到整分钟）。
   - **(ii) 期权隐含远期价格 $F$ 与分界行权价 $K_0$** `[p.6, L381-L393]`：
     1. 对所有候选行权价，取 Call 与 Put 的买卖中间价（midpoint = $(\text{Bid}+\text{Ask})/2$）；剔除空报价（null）或买价大于卖价（$\text{Bid} > \text{Ask}$）的无效系列；
     2. 找到 $|\text{Call Price} - \text{Put Price}|$ 最小的行权价作为平值行权价（ATM strike）；若有多个行权价同时取得相同的最小绝对差，选**最小的行权价（lowest strike）**；
     3. 根据 Put-Call Parity 反推隐含远期价格：
        $$F = \text{Strike Price} + e^{RT} \times (\text{Call Price} - \text{Put Price})$$
     4. 确定 $K_0$：等于或紧邻低于 $F$ 的行权价（first strike $\le F$）。**硬失败条件**：若 $K_0$ 处的 Put 或 Call 报价为空或 $\text{Bid} > \text{Ask}$，则波动率指数**无法计算（cannot be calculated）**。
   - **(iii) 虚值期权（OTM）行权价筛选与“连续两个零报价截断”规则** `[p.6-7, L394-L420]`：
     1. 先同时剔除 Call 与 Put 中包含空报价（null）的行权价；
     2. **虚值看跌期权（OTM Puts, $K_i < K_0$）**：从紧邻低于 $K_0$ 的行权价开始**向下**依次扫描：
        - 剔除任意 $\text{Bid} = 0$ 或 $\text{Ask} = 0$ 的 Put；
        - **截断规则（Two-Consecutive-Zero Stop Rule）**：一旦遇到**连续两个**相邻行权价的 Put 均出现 $\text{Bid}=0$ 或 $\text{Ask}=0$，则剔除这两个及**所有更低行权价**的 Put，停止向下扫描；
        - **硬失败条件**：若所有 OTM Put 均被排除，指数无法计算。
     3. **虚值看涨期权（OTM Calls, $K_i > K_0$）**：从紧邻高于 $K_0$ 的行权价开始**向上**依次扫描：
        - 剔除任意 $\text{Bid} = 0$ 或 $\text{Ask} = 0$ 的 Call；
        - 一旦遇到**连续两个**相邻行权价的 Call 均出现 $\text{Bid}=0$ 或 $\text{Ask}=0$，则剔除这两个及**所有更高行权价**的 Call，停止向上扫描；
        - **硬失败条件**：若所有 OTM Call 均被排除，指数无法计算。
     4. **$K_0$ 双选规则**：在 $K_0$ 处**同时纳入 Call 和 Put 两个期权**，$Q(K_0) = \frac{1}{2}(\text{Call}(K_0) + \text{Put}(K_0))$；其他行权价均只取单侧 OTM 期权。
   - **(iv) 行权价步长 $\Delta K_i$ 与单期限核心公式 (1)** `[p.5-7, L320-L366, L421-L457]`：
     $$\sigma^2 = \frac{2}{T}\sum_i \frac{\Delta K_i}{K_i^2} e^{RT} Q(K_i) - \frac{1}{T}\left[\frac{F}{K_0} - 1\right]^2 \quad (1)$$
     其中：
     - 内部行权价：$\Delta K_i = \frac{K_{i+1} - K_{i-1}}{2}$；
     - 最低入选行权价：$\Delta K_{\min} = K_{\min+1} - K_{\min}$；
     - 最高入选行权价：$\Delta K_{\max} = K_{\max} - K_{\max-1}$；
     - 单期限指数值：$\text{Volatility Index} = \sigma \times 100$。
     - 修正项 $-\frac{1}{T}\left[\frac{F}{K_0} - 1\right]^2$ 用于消除 $K_0$ 不完全等于连续远期价格 $F$ 时（因为我们在 $K_0$ 而非精确的 $F$ 处从 Put 切换到 Call）所引入的离散化泰勒二阶偏差。

5. **第四步：恒定到期期限插值（Constant Maturity Term）** `[p.7-8, L458-L494]`
   - 对近月总方差 $T_1 \sigma_1^2$ 与次月总方差 $T_2 \sigma_2^2$ 按到期分钟数做线性时间加权插值，再还原为目标期限 $M_{\text{CM}}$（如 30 天 = 43,200 分钟）的年化波动率百分比：
     $$\text{Volatility Index} = 100 \times \sqrt{\left\{ T_1 \sigma_1^2 \left[\frac{M_{T2} - M_{\text{CM}}}{M_{T2} - M_{T1}}\right] + T_2 \sigma_2^2 \left[\frac{M_{\text{CM}} - M_{T1}}{M_{T2} - M_{T1}}\right] \right\} \times \frac{M_{365}}{M_{\text{CM}}}}$$
   - **关键直觉**：插值的对象不是 $\sigma$（波动率），也不是 $\sigma^2$（年化方差率），而是**累计总方差 $T \sigma^2$**（因为方差在独立增量假设下才随时间 $T$ 线性可加）。

*(注：本块末尾 `[p.8, L496-L540]` 进入第 4 节 "Volatility Index Filtering Algorithm"，其具体条文主要与第 3 节公式重复并在 `chunk_0002` 中续接展开。)*

---

## 二、边界条件、反例、局限性与常见误区

1. **边界条件与无法计算（Cannot be Calculated）触发条件** `[p.6-7, L386-L414]`：
   - 若 $K_0$ 处 Put 或 Call 任一出现 null 或 $\text{Bid} > \text{Ask}$（倒挂报价），整个指数无法算出；
   - 若所有 OTM Put 被全部排除，或所有 OTM Call 被全部排除，指数无法算出；
   - 倒挂报价（$\text{Bid} > \text{Ask}$）在确定 ATM 行权价时已被直接排除出候选集。
2. **常见误区 1：误以为 VIX 是“平值期权隐含波动率的平均”**
   - 正误：VIX（2003 年改版后）是**无模型（model-free）的 30 天预期方差平方根**，通过 $1/K^2$ 加权全部有效 OTM Put/Call 组合离散积分得出，不依赖 Black-Scholes 公式反推 IV。正因如此，尾部极度虚值期权的肥尾/偏度（skew）溢价会直接抬高 VIX。
3. **常见误区 2：误用 $\sigma$ 或 $\sigma^2$ 直接做时间插值**
   - 正误：公式明确对**总方差 $T_i \sigma_i^2$** 按分钟差比例插值后再乘以 $M_{365}/M_{\text{CM}}$ 开方；在期限结构陡峭（如近月包含财报/FOMC 事件）时，直接对 $\sigma$ 插值会产生明显偏差。
4. **数值稳定性边界**：
   - 当某深度虚值期权 $\text{Bid}=0$ 且 $\text{Ask}>0$ 时，旧版或某些非标准实现可能取中价 $\text{Ask}/2$，但本版（含 2025-02-10 生效更新，见 `chunk_0003`）严格规定**只要 $\text{Bid}=0$ 或 $\text{Ask}=0$ 即剔除**，防止单边挂单虚高污染深度虚值尾部积分（尤其是 $1/K^2$ 在低行权价 Put 端权重放大效应极大！）。
5. **连续性局限**：
   - 理论方差互换需要连续无穷密集的行权价，现实中行权价离散（$\Delta K_i$ 有限）且在连续两档零报价处被截断，因此离散求和与理论连续积分之间存在截断误差和离散化误差（特别是标的大幅跳空时，被截断的极低/极高行权价未计入，且跳跃过程本身会打破连续扩散下的方差互换精确复制关系）。
