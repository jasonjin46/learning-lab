# Chunk 0009 精读笔记：`Fundamentals of Perpetual Futures` (p.93–104)

> 来源：`public_papers/07_he_et_al_2022_fundamentals_of_perpetual_futures.pdf`（He, Manela, Ross, von Wachter，v7 稿 2026 年 9 月）
> 覆盖范围：Appendix E 续（Proposition 2 充分性、Corollary 2 完整证明与 Binance 回复率闭式解、Proposition 3 带交易成本完整证明）/ Appendix F Stochastic Interest Rates（随机短期利率下的平滑动态对冲、再平衡现金流精确量级、隐含无套利利率 $r_t^*$ 与滚动 Vasicek 条件波动率检验）
> 页码锚点：`[PDF p.93-104 / 论文正文 p.92-103]`

---

## 1. 本块核心论点与完整推导逻辑链

### 1.1 Appendix E 证明完结：区间充分性、Binance 回复率与交易成本边界
1. **Proposition 2 收尾与经济学含义（p.93）**：
   - 利用可数并 $\{R_{t_0} > \overline{\lambda}\} = \bigcup_{n \ge 1}\{R_{t_0} \ge \overline{\lambda} + 1/n\}$，若任意时刻 $t_0$ 以正概率突破区间外，必存在正概率事件 $A \in \mathcal{F}_{t_0}$ 及常数 $\delta > 0$ 在 $A$ 上触发随机到期套利；反之，对区间 $[\underline{\lambda}, \overline{\lambda}]$ 内任意 $\lambda$，均有 $\Phi(1 - 1/\lambda) = r$，永续完全冗余（充分性）[p.93/L6-35]。
   - **经济直觉**：在 $[\underline{\lambda}, \overline{\lambda}]$ 内部，资金费率精确等于融资利率，超额套息收益与回复率均为零，故套利力量能排除区间外的价格，却无法在区间内部钉死唯一价格点 [p.93/L36-39]。
2. **Corollary 2 证明与 Binance 回复率的分段行为（p.93–95）**：
   - 展开 Binance clamp 函数为三段连续弱递增折线；在参数满足 $|r| + \gamma < \kappa$ 时严格满足 Assumption 3（水平集上端点 $< 1$）[p.94/L46-104]。
   - **回复率（Restoring Rate）$a_t$ 的解析结构**：
     - 当 $r \neq \iota$ 且溢价落在包含均衡点的**线性分支**上时，$[\Phi(p_t) - r]F_t = (\kappa + \operatorname{sgn}(\iota - r)\gamma - r) u_t$，因此回复率为**常数** $a_t = \kappa + \operatorname{sgn}(\iota - r)\gamma - r = \kappa/\lambda$——偏离翻倍时超额资金费流同步翻倍 [p.94-95/L126-153]。
     - 当溢价落入 **clamp 平台内部**（$\Phi(p_t) = \iota$）时，资金费流固定为名义价值的比例而非与偏离成正比，故回复率退化为 $a_t = (\iota - r)\frac{1 - x^*}{p_t - x^*}$，**随偏离增大而递减** [p.95/L154-166]。
3. **Proposition 3（带往返交易成本 $C$）证明的核心技巧（p.96–99）**：
   - 反证假设某时刻 $\Pr(F_{t_0} - \lambda_U S_{t_0} > C) > 0$；因 $S_{t_0}$ 几乎必然有限，必存在 $\varepsilon > 0$ 与 $M < \infty$ 使得事件 $A \equiv \{F_{t_0} - \lambda_U S_{t_0} \ge C + \varepsilon\} \cap \{S_{t_0} \le M\}$ 具有正概率，且在 $A$ 上 $R_{t_0} - \lambda_U \ge \frac{C+\varepsilon}{M} \equiv \delta > 0$ [p.96/L189-206]。
   - **与 Proposition 1 证明的关键区别**：不再固定取 $c = \delta/2$，而是取**任意足够小的 $c \in (0, \delta)$ 满足 $cM < \varepsilon$**，以便把几乎全部初始偏离留出来覆盖往返交易成本 $C$ [p.96/L207-213]。
   - 复刻指数缩仓 $H_t^+$ + 加挂 $c$ 单位融资现货 + 停时 $\tau^+ = \tau_1^+ \wedge T^+$ 构造，得税前总收益 $\Pi_{\tau^+}^+ \ge u_0^+ - c S_0 \ge C + \varepsilon - cM > C$；扣除至多 $C$ 的贴现交易成本后净收益在 $A$ 上严格为正，引发矛盾，证得 $F_t \le \lambda_U S_t + C$；下界 $F_t \ge \lambda_L S_t - C$ 完全对称（使用 $\underline{R}$）[p.97-99/L217-405]。

### 1.2 放松恒定利率假设：随机短期利率的理论与实证排除（Appendix F）
1. **平滑利率依赖对冲比率构造（Eq. 61）**：
   - 放松 Assumption 1，令随机贴现因子 $D_t = \exp(-\int_0^t r_s ds)$。随机利率通过两渠道影响套利：（1）对冲比率随 $r_s$ 变动需动态调整现货持仓；（2）融资、再投资与贴现均按实时利率 $r_s$ 运行 [p.100/L420-432]。
   - **避免对冲比率跳变的技术设计**：由于 Corollary 2 中的 $\lambda(r)$ 在 $r$ 穿越 $\iota$ 时存在不连续跳跃，作者为多空两条策略分别定义全程光滑的分支对冲比率 $\overline{\lambda}(r) = \frac{\kappa}{\kappa - \gamma - r}$（策略 1）与 $\underline{\lambda}(r) = \frac{\kappa}{\kappa + \gamma - r}$（策略 2），保证跟踪对冲无需离散跳仓（且由 Binance 参数 $2\gamma > \iota$ 保证 $u_s > 0 \implies \Phi(p_s) > r_s$ 恒成立，见 fn.17）[p.100/L433-448; p.102/fn.17]。
2. **仅新增单一微小“再平衡现金流项”（Eq. 62–65）**：
   - 令货币市场余额 $B_s$ 吸收所有中间现金流（含再平衡现货买单现金流 $-S_s d\lambda_s$），对有限变差利率路径应用乘积法则与分部积分，得出总贴现收益 Eq.(64)：前 3 项与常数利率完全一致，**唯一新增项为再平衡现金流 $-\int_0^t D_s S_s d\lambda_s$** [p.100-101/L454-541]。
   - 一阶近似（Eq. 65）：因 $\overline{\lambda}'(r) = \frac{\kappa}{(\kappa - \gamma - r)^2} \approx \frac{1}{\kappa}$，而年化 $\kappa = 1,095$，故**即便年化利率在持仓期内累计变动整整 1 个百分点，再平衡成本至多仅约 0.1 个基点（0.1 bps）的现货名义价值**，几乎可以忽略不计！[p.102/L546-564]
3. **隐含无套利利率 $r_t^*$ 与滚动 Vasicek 条件波动率冲击测试（Eq. 66–69，Figure F.1 & Table F.2）**：
   - 逆解均衡条件 $\Phi(p_t) = r$ 定义**隐含利率** $r_t^* \equiv \Phi\left(\frac{F_t - S_t}{F_t}\right)$（Eq. 66）；若 0 时刻利率永久跳变至 $r' = r_t^*$，代入 Eq.(64) 恰抵消全部套利收益（Eq. 67–68），因此 $r_t^* - r_t$ 即为“抹平套利利润所需的瞬时利率跳变幅度” [p.102-103/L568-628]。
   - **无条件对比**：实际 DeFi 融资利率均值为 **4.9%/年**、标准差 **3.6%/年**、全样本区间 **0.4%–25%**；而隐含利率 $r_t^*$ 在早期样本剧烈震荡于 **$-200\%$ 至 $+400\%$**，年化标准差高达 **62%–174%**，且在 **20%–34%** 的小时内为**负值**（非负融资利率根本无法触及的禁区）[p.103-104/L658-671]。
   - **条件波动率对比（滚动 90 天 Vasicek AR(1) 模型，Eq. 69）**：估计时变日度条件利率波动率 $\sigma_t$（中位数 1.9 pp/年，区间 0.05–4.7 pp/年），发现抹平套利利润所需瞬时利率跳变 $|r_t^* - r_t|$ 在 **84.4%–92.1%** 的小时内超过 **$2\sigma_t$**，在 **50.6%–68.5%** 的小时内超过 **$6\sigma_t$**（Table F.2）——彻底证伪“随机利率风险解释永续-现货偏离”假说 [p.104/L672-742]。

---

## 2. 数学公式、符号定义与成立前提

1. **Binance 三段连续资金费率及水平集（p.94）**：
   $$\Phi(p) = \begin{cases} \kappa p + \gamma, & \kappa p < \iota - \gamma \\ \iota, & \iota - \gamma \le \kappa p \le \iota + \gamma \\ \kappa p - \gamma, & \kappa p > \iota + \gamma \end{cases}, \qquad \Phi^{-1}(r) = \begin{cases} \left\{\frac{r - \gamma}{\kappa}\right\}, & r < \iota \\ \left[\frac{\iota - \gamma}{\kappa},\; \frac{\iota + \gamma}{\kappa}\right], & r = \iota \\ \left\{\frac{r + \gamma}{\kappa}\right\}, & r > \iota \end{cases}$$
   - **满足 Assumption 3 的精确参数前提**：$|r| + \gamma < \kappa$（保证水平集上端点严格小于 1）[p.94/L46-104]。
2. **Binance 回复率 $a_t$ 精确解析式（p.95）**：
   - 在含均衡点的线性分支上（$r \neq \iota$）：
     $$a_t = \kappa + \operatorname{sgn}(\iota - r)\gamma - r = \frac{\kappa}{\lambda}$$
   - 在 clamp 平台区间内部（$\Phi(p_t) = \iota$）：
     $$a_t = \frac{(\iota - r) F_t}{u_t} = (\iota - r)\frac{1 - x^*}{p_t - x^*}$$
     其中 $x^* = \frac{r - \operatorname{sgn}(\iota - r)\gamma}{\kappa}$ [p.94-95/L107-166]。
3. **随机短期利率框架核心公式（Appendix F，Eq. 60–69）**：
   - **前提条件**：利率路径 $\{r_s\}$ 为**有限变差（finite variation）**过程（故乘积法则 $d(\lambda_s S_s) = \lambda_s dS_s + S_s d\lambda_s$ 无二次协变差项）；Binance 参数满足 $2\gamma > \iota$ [p.101/L521-522; p.102/fn.17]。
   - **贴现因子与光滑分支对冲比率（Eq. 60–61）**：
     $$D_t = \exp\!\left(-\int_0^t r_s ds\right) \tag{60}$$
     $$\overline{\lambda}(r) \equiv \frac{\kappa}{\kappa - \gamma - r} \quad (\text{策略 1}), \qquad \underline{\lambda}(r) \equiv \frac{\kappa}{\kappa + \gamma - r} \quad (\text{策略 2}) \tag{61}$$
   - **货币市场余额动态与贴现净收益（Eq. 62–64）**：
     $$dB_s = r_s B_s ds - dF_s + \Phi(p_s) F_s ds - S_s d\lambda_s, \quad B_0 = -\lambda_0 S_0, \quad W_s = B_s + \lambda_s S_s \tag{62}$$
     $$d(D_s W_s) = D_s\big[-dF_s + \lambda_s dS_s + (\Phi(p_s)F_s - r_s \lambda_s S_s) ds\big] \tag{63}$$
     $$\Pi_t = D_t W_t = u_0 - D_t u_t + \int_0^t D_s(\Phi(p_s) - r_s) F_s ds - \int_0^t D_s S_s d\lambda_s \tag{64}$$
     其中 $u_s \equiv F_s - \lambda_s S_s$（策略 2 收益为同式取负并替换 $\lambda_s = \underline{\lambda}(r_s)$）[p.101/L517-534]。
   - **再平衡现金流一阶近似（Eq. 65）**：
     $$\int_0^t D_s S_s d\lambda_s = \int_0^t D_s S_s \lambda'(r_s) dr_s \approx \int_0^t \frac{D_s S_s}{\kappa} dr_s, \qquad \overline{\lambda}'(r) = \frac{\kappa}{(\kappa - \gamma - r)^2} \approx \frac{1}{\kappa} \tag{65}$$
   - **隐含无套利利率与永久利率跳变收益（Eq. 66–68）**：
     $$r_t^* \equiv \Phi\!\left(\frac{F_t - S_t}{F_t}\right) = \kappa \frac{F_t - S_t}{F_t} + \operatorname{clamp}\!\left(\iota - \kappa \frac{F_t - S_t}{F_t},\; -\gamma,\; \gamma\right) \tag{66}$$
     永久跳变 $r_0 \to r'$ 时，$\int_0^t D_s S_s d\lambda_s = S_0[\lambda(r') - \lambda(r_0)]$（Eq. 67），代入 Eq.(64) 得 Eq.(68)：
     $$\Pi_t = F_0 - \lambda(r')S_0 - e^{-r't}\big[F_t - \lambda(r')S_t\big] + \int_0^t e^{-r's}[\Phi(p_s) - r']F_s ds \tag{68}$$
   - **滚动 90 天 Vasicek AR(1) 利率条件波动率模型（Eq. 69）**：
     $$r_{s+1} = a_t + b_t r_s + \varepsilon_{s+1}, \qquad \varepsilon_{s+1} \sim (0, \sigma_t^2) \tag{69}$$
     对日期 $t$ 严格之前的 90 个日度年化融资利率做 OLS，取拟合残差标准差 $\sigma_t$ 作为条件日波动率 [p.104/L729-740]。

---

## 3. 实证数据、图表结论与具体案例

### 3.1 实际融资利率 vs 隐含利率 $r_t^*$ 统计对比（Figure F.1 & Table F.2，`[p.103-104]`）
- **实际 DeFi 融资利率**：全样本均值 **4.9%/年**，标准差 **3.6%/年**，极值区间 **0.4%–25%**；滚动 90 天 Vasicek 条件日波动率 $\sigma_t$ 中位数 **1.9 pp/年**，区间 **0.05–4.7 pp/年** [p.103-104/L660-664, L741-742]。
- **再平衡成本量化**：年化利率累计移动 1 个百分点 $\implies$ 再平衡现金流成本至多 **$\approx 0.1$ bps** 现货名义价值 [p.102/L566-569]。
- **Table F.2：隐含无套利利率 $r_t^*$ 分布及超过条件利率波动倍数的小时占比**（小数口径，如 $0.62 = 62\%$/年）：

| 币种 | 均值 Mean | 标准差 Std | p5 分位 | p95 分位 | $|r_t^* - r_t| > 2\sigma_t$ (%) | $|r_t^* - r_t| > 6\sigma_t$ (%) |
|---|---:|---:|---:|---:|---:|---:|
| **BTC** | 0.15 | **0.62** | $-0.18$ | 0.78 | **84.4** | **50.6** |
| **ETH** | 0.20 | **0.64** | $-0.20$ | 1.07 | **86.2** | **53.0** |
| **BNB** | 0.04 | **0.95** | $-1.21$ | 1.25 | **92.1** | **68.5** |
| **DOGE** | 0.19 | **1.74** | $-0.70$ | 1.71 | **90.7** | **67.9** |
| **ADA** | 0.18 | **1.03** | $-0.72$ | 1.47 | **91.6** | **66.8** |

- 隐含利率 $r_t^*$ 在 **20%–34%** 的样本小时内严格为负 [p.104/L670-671]。

---

## 4. 边界条件、反例、局限性与常见误区

1. **Proposition 3 证明中交易成本结构的隐含前提**：
   - Proposition 3 证明中假设“总贴现交易成本上界为 $C$” [p.98/L308-309]。需注意构造策略包含：（a）随 $H_t = e^{-\int_0^t a_s ds}$ 连续单调缩仓（累计换手总量恰好等于一次往返：入场 1、沿途缩减 $1-H_\tau$、平仓 $H_\tau$，总计 2 单位单边，**前提是交易成本纯按成交额线性计费而无固定单笔费用**）；（b）额外加挂 $c$ 单位融资现货腿，其往返比例费率会引入 $O(c)$ 额外成本，由于 $c$ 可取任意小，该项在比例成本下可并入 $\varepsilon$，但若存在固定开平仓费则需审慎检验。
2. **Appendix F 的“有限变差利率路径”假设边界**：
   - Eq.(63) 明确假设短期利率路径 $r_s$ 为**有限变差（finite variation）过程**，从而省去了二次协变差项 $d[\lambda, S]_s$ [p.101/L521-522]。若将利率建模为连续时间扩散过程（如经典连续 Vasicek/CIR 过程），则 $d\lambda_s$ 含有布朗运动项，乘积法则将多出协变差项 $\lambda'(r_s) d[r, S]_s$——这正是正文 p.19 提到的 Cox et al. (1981) 盯市期货-远期凸性调整项（但在 $\lambda'(r) \approx 1/\kappa = 1/1095$ 的微小系数下依然极小）。
3. **Clamp 区间内回复率衰减效应（p.95 关键警示）**：
   - 与线性分支上恒定回复率 $a_t = \kappa/\lambda$ 不同，当价差落入 clamp 平台内部时（例如 $r < \iota$ 且永续从下沿向上偏离进入平台区），回复率 $a_t = (\iota - r)\frac{1-x^*}{p_t - x^*}$ 随偏离扩大反而**变小**，因为资金费率被钉死在 $\iota$ 而不再随偏离增长，只有等偏离突破上沿 $\iota + \gamma$ 才重新恢复线性加速收敛 [p.95/L154-166]。
4. **PDF 文本提取上下划线脱落与符号核对**：
   - PDF 原始文本在 p.93 将 $\underline{\lambda}, \overline{\lambda}$ 均抽为 `λ`，在 p.97–99 将 $\overline{R}, \underline{R}$ 均抽为 `R`，在 p.100–102 将 $\overline{\lambda}(r), \underline{\lambda}(r)$ 均抽为 `λ(r)`。本笔记已按公式分母 $\kappa - \gamma - r$（上支 $\overline{\lambda}$）与 $\kappa + \gamma - r$（下支 $\underline{\lambda}$）完整精确复原。

---

## 5. 原文位置锚点索引

- `[PDF p.93 / 论文 p.92, L4-41]`：Proposition 2 必要性可数并收尾与充分性证明；区间无套利经济学解释；Corollary 2 证明开篇。
- `[PDF p.94 / 论文 p.93, L45-127]`：Binance $\Phi(p)$ 三段式与水平集 $\Phi^{-1}(r)$；Assumption 3 条件 $|r|+\gamma<\kappa$；Corollary 2 Eq.(8)–(9) 证明。
- `[PDF p.95 / 论文 p.94, L130-168]`：Binance 线性分支恒定回复率 $a_t = \kappa + \operatorname{sgn}(\iota-r)\gamma - r = \kappa/\lambda$；clamp 内部递减回复率 $a_t = (\iota-r)\frac{1-x^*}{p_t-x^*}$；Proposition 3 证明开篇。
- `[PDF p.96-99 / 论文 p.95-98, L171-405]`：Proposition 3 带交易成本 $C$ 上下界完整证明（选取 $cM < \varepsilon$ 保留初始偏离覆盖 $C$）；Binance 特化 Eq.(11)–(12)。
- `[PDF p.100 / 论文 p.99, L409-454]`：Appendix F 随机短期利率；Eq.(60) 贴现因子 $D_t$；Eq.(61) 光滑分支对冲比率 $\overline{\lambda}(r), \underline{\lambda}(r)$。
- `[PDF p.101 / 论文 p.100, L458-540]`：Table F.1（随机短率套利现金流表）；Eq.(62)–(64) 余额方程与贴现净收益精确推导（含唯一新增再平衡项 $-\int_0^t D_s S_s d\lambda_s$）。
- `[PDF p.102 / 论文 p.101, L543-606]`：fn.17 验证 $2\gamma>\iota \implies \Phi(p_s)>r_s$；Eq.(65) 再平衡近似与 1pp 年化利率变动 $\le 0.1$ bps 成本测算；Eq.(66)–(67) 隐含无套利利率 $r_t^*$。
- `[PDF p.103 / 论文 p.102, L609-661]`：Eq.(68) 永久利率跳变收益；Figure F.1（隐含利率 $r_t^*$ vs DeFi 融资利率，均值 4.9%、标准差 3.6%）。
- `[PDF p.104 / 论文 p.103, L664-743]`：Table F.2（$r_t^*$ 分布：标准差 62%–174%，20%–34% 负值，84.4%–92.1% 超 $2\sigma_t$，50.6%–68.5% 超 $6\sigma_t$）；Eq.(69) 滚动 90 天 Vasicek AR(1) 模型。
