# Chunk 0008 精读笔记：`Fundamentals of Perpetual Futures` (p.81–92)

> 来源：`public_papers/07_he_et_al_2022_fundamentals_of_perpetual_futures.pdf`（He, Manela, Ross, von Wachter，v7 稿 2026 年 9 月）
> 覆盖范围：Appendix D.3 组合保证金事件图示 / Appendix D.4 随机停时持仓时长分布（Table D.2）/ Appendix D.5 前瞻性 HAR-RV 波动率稳健性（Table D.3）/ Appendix D.6 永续主动订单流逆偏离交易验证（Table D.4）/ Appendix E 完整数学证明（Proposition 1 全部证明与 Proposition 2 必要性证明）
> 页码锚点：`[PDF p.81-92 / 论文正文 p.80-91]`

---

## 1. 本块核心论点与完整推导逻辑链

### 1.1 补充实证检验（Appendix D.3–D.6）
1. **组合保证金事件可视化（Appendix D.3 / Figure D.2）**：展示 2022 年 4 月 20 日前后 90 交易日五币种 7 日移动平均偏离度，直观呈现事件前偏离大且剧烈震荡、事件后明显收窄，与 Table 11 呼应并支持 Prediction 1 [p.81/L4-24]。
2. **随机到期停时 $\tilde{\tau}$ 的实证分布（Appendix D.4 / Table D.2）**：
   - 将每笔完整开平仓交易视为 Definition 3 中随机停时 $\tilde{\tau}$ 的一次实现：零费率下全部五币种中位持仓时间仅 **2 小时**，**97.0%–98.3%** 在 1 天内平仓，**99.6%–99.8%** 在 1 周内平仓；高费率下中位持仓显著拉长（BTC 38 小时、ETH 31 小时），BTC 90% 交易在 10 天（224 小时）内收敛平仓，全样本仅余 1 笔 BTC 高费率交易截至最后一日仍未平仓 [p.81-82/L25-154]。
3. **前瞻性波动率 HAR-RV 检验（Appendix D.5 / Table D.3）**：
   - 回应“Table 10 用滞后 120 天已实现波动率无法代表事前 VaR 风险约束”的质疑，利用日/周/月滞后已实现波动率构建仅含事前信息的未来 120 天 **HAR-RV 预期波动率预测** [p.82/L156-163]。
   - 预期波动率对 $\rho$（$-0.013^{***}, t=-5.89$）与 $|\rho|$（$-0.007^{***}, t=-3.15$）依然**显著为负**，彻底排除“更高预期波动收紧 VaR 约束从而推大基差偏离”的简单假说 [p.82-83/L164-226]。
4. **永续主动订单流主动逆偏离收敛交易（Appendix D.6 / Table D.4）**：
   - 构造小时级永续主动成交订单不平衡 $\text{OIB}_{i,t}^{\text{perp}} \in [-1, 1]$（Eq. 27），对滞后一小时偏离 $\rho_{i,t-1}$ 做面板回归（$N=176,940$）。系数为 **$-0.0106^{***}$**（$t = -13.30$）：当永续相对无套利基准更贵（$\rho_{i,t-1}$ 上升 1 个单位即 100 个百分点）时，次小时主动吃单流显著转向卖出永续（$\text{OIB}$ 下降约 1.1 个百分点），直接证明市场参与者积极逆偏离交易并驱动价格收敛 [p.83-84/L228-281]。

### 1.2 Proposition 1 与 Proposition 2 的核心数学证明逻辑链（Appendix E）
本证明是全文最精妙的数学构造，核心巧妙之处在于解决两个致命难题：（a）**无固定到期日导致终期平仓价差项 $-e^{-rt} u_t$ 无法自动归零**；（b）**标的现货价格 $S_t$ 本身可能无界暴涨，单纯缩小持仓比例未必能压住 $e^{-rt} S_t (R_t - \lambda)$**。作者分四步完美攻克（并全程兼容 càdlàg 半鞅任意跳跃）：

1. **充分性（Sufficiency）**：若 $F_t = \lambda S_t$ 恒成立，则 $p_t = x^*$ 且 $\Phi(p_t) = r$，1 单位永续多头增量收益 $dF_t - \Phi(p_t)F_t dt = \lambda(dS_t - r S_t dt)$ 严格等于融资持有 $\lambda$ 单位现货的收益（Eq. 32）。永续完全冗余，故在现货与现金无套利的前提下不产生随机到期套利 [p.85/L318-327]。
2. **必要性第一步——引入“回复率（Restoring Rate）” $a_t$ 与动态指数缩仓 $H_t$**：
   - 以 $R_0 > \lambda$ 为例，记偏离 $u_t = F_t - \lambda S_t = S_t(R_t - \lambda) > 0$。定义回复率 $a_t \equiv \frac{[\Phi(p_t) - r]F_t}{u_t} > 0$，含义为单位当前偏离所赚取的净超额资金费率流（量纲为时间倒数；注意这完全来自合约设计，**并不假设 $R_t$ 本身有均值回归漂移项**）[p.86/L356-377]。
   - 构造自融资动态持仓规模 $H_t = \exp(-\int_0^t a_s ds)$（满足 $dH_t = -a_t H_t dt$），实时将运行中的超额资金费收益转化为**以速率 $a_t$ 缩减套利头寸**。
   - 记 $G_t = H_t e^{-rt}$，注意到 $\Phi(p_t)F_t - r\lambda S_t = (a_t + r)u_t$ 且 $dG_t = -(a_t+r)G_t dt$；由 **càdlàg 半鞅分部积分公式（Protter, 2012）**（Eq. 39），因 $G$ 连续且有界变差故二次协变差 $[G, u]_t = 0$，且 $dG_s \ll ds$ 对可数跳跃时刻测度为零，故**即便价格存在任意跳跃**，动态缩仓组合贴现净收益也精确化简为 $V_t = u_0 - H_t e^{-rt} u_t$（Eq. 36）——全部资金费积分被完美吸收进缩仓因子 $H_t$！[p.86-87/L378-430, fn.16]
3. **必要性第二步——加挂 $c = \delta/2$ 单位融资现货腿以剥离现货价格 $S_t$ 暴涨风险**：
   - 假设初始偏离 $R_0 - \lambda \ge \delta > 0$，取 $c = \delta/2$。额外增加一条自融资多头现货腿（借现金买 $c$ 单位现货并随现价展期融资），由分部积分得其贴现收益为 $J_t = c(e^{-rt} S_t - S_0)$（同样无额外跳跃项，Eq. 44–45）[p.88/L454-483]。
   - 将动态缩仓组合与额外现货腿合并，得到总贴现收益：
     $$\Pi_t = V_t + J_t = S_0[(R_0 - \lambda) - c] + e^{-rt} S_t \big[c - H_t(R_t - \lambda)\big] \tag{46}$$
   - **神来之笔**：随机且可能无界的因子 $e^{-rt} S_t > 0$ 被彻底提取到中括号外！只要中括号内 $c - H_\tau(R_\tau - \lambda) \ge 0$，总收益便严格不低于 $\frac{\delta}{2} S_0 > 0$！[p.88/L484-495]
4. **必要性第三步——用有界停时 $\tau = \tau_1 \wedge T$ 与 Assumption 2 封锁全部价格路径**：
   - 定义首次**穿越停时（crossing time）** $\tau_1 = \inf\{t > 0 : R_t - \lambda \le c\}$（用穿越而非击中以兼容跳跃向下穿透）[p.87/L435-439]。
   - 在 $\tau_1$ 之前恒有 $R_t \ge \lambda + c$，由 $\Phi$ 弱单调性与 $x^*$ 唯一性得出一致正下界 $a_t \ge \alpha > 0$，从而 $H_t \le e^{-\alpha t}$ [p.87/L439-447]。
   - 选取确定性有限截止时刻 $T = \frac{1}{\alpha}\log\left(\frac{\overline{R} - \lambda}{c}\right)$（依赖 Assumption 2 上界 $\overline{R} < \infty$），并在有界停时 $\tau = \tau_1 \wedge T$ 强行平仓：
     - 若 $\tau_1 \le T$（先收敛穿越），右连续性保证 $R_{\tau_1} - \lambda \le c$ 且 $H_{\tau_1} \le 1 \implies c - H_{\tau_1}(R_{\tau_1} - \lambda) \ge 0$（向下跳跃穿透只会进一步增厚利润）；
     - 若 $T < \tau_1$（始终未收敛），缩仓衰减与上界保证 $H_T(R_T - \lambda) \le e^{-\alpha T}(\overline{R} - \lambda) = c \implies c - H_T(R_T - \lambda) \ge 0$！
   - 两种穷尽情形下均有 $\Pi_\tau \ge \frac{\delta}{2} S_0 > 0$，构成严格的有限期限随机到期套利 [p.88-89/L496-531]。
5. **对称反向情形（$R_0 < \lambda$）与 Proposition 2（区间逆 $\Phi^{-1}(r) = [x_-, x_+]$）**：
   - 当 $R_0 < \lambda$ 时，构造反向缩仓组合（多永续+空现货）再同样加上 $c$ 单位融资现货多头；此时回复率下界 $\alpha^- = \frac{\underline{R}}{\lambda - \underline{R}}[r - \Phi(1 - \frac{1}{\lambda - c})] > 0$ 严格依赖 **Assumption 2 下界 $\underline{R} > 0$**，确保同样在有界停时 $\tau^- = \tau_1^- \wedge T^-$ 获利 $\ge \frac{\delta}{2} S_0 > 0$ [p.89-90/L532-616]。
   - 在 Proposition 2 中，$\Phi^{-1}(r) = [x_-, x_+]$ 导出无套利区间端点 $\underline{\lambda} = (1-x_-)^{-1} \le \overline{\lambda} = (1-x_+)^{-1}$；在区间外（$R_0 > \overline{\lambda}$ 或 $R_0 < \underline{\lambda}$），完全复刻上述缩仓+加现货+有界停时证明，证得偏离区间外必然存在随机到期套利（充分性证明将在下块 Chunk 9 延续）[p.90-92/L617-824]。

---

## 2. 数学公式、符号定义与成立前提

1. **小时级永续主动成交订单不平衡（Appendix D.6 / Eq. 27）**：
   $$\text{OIB}_{i,t}^{\text{perp}} = \frac{V_{i,t}^{\text{perp,taker buy}} - V_{i,t}^{\text{perp,taker sell}}}{V_{i,t}^{\text{perp,taker buy}} + V_{i,t}^{\text{perp,taker sell}}} \in [-1, 1] \tag{27}$$
   - $V_{i,t}^{\text{perp,taker buy}}$、$V_{i,t}^{\text{perp,taker sell}}$ 为币种 $i$ 在小时 $t$ 内由主动买单与主动卖单发起的美元成交额 [p.83/L231-251]。
2. **Proposition 1 核心证明公式群（Eq. 28–59，前提：Assumptions 1–3，càdlàg 半鞅价格过程，交易所不违约，无交易成本）**：
   - **比值、溢价与偏离（Eq. 28–30）**：
     $$R_t \equiv \frac{F_t}{S_t}, \quad p_t \equiv \frac{F_t - S_t}{F_t} = 1 - \frac{1}{R_t}, \quad \lambda \equiv (1 - x^*)^{-1}, \quad u_t \equiv F_t - \lambda S_t = S_t(R_t - \lambda)$$
   - **回复率与动态指数缩仓（Eq. 34–38）**：
     $$a_t \equiv \frac{[\Phi(p_t) - r] F_t}{u_t} = \frac{R_t}{R_t - \lambda}\left[\Phi\!\left(1 - \frac{1}{R_t}\right) - r\right] > 0, \qquad H_t \equiv \exp\!\left(-\int_0^t a_s ds\right)$$
     $$V_t = -\int_0^t H_s e^{-rs} du_s + \int_0^t H_s e^{-rs}[\Phi(p_s) F_s - r\lambda S_s] ds = u_0 - H_t e^{-rt} u_t \tag{36}$$
   - **含跳跃半鞅分部积分（Eq. 39）**：
     $$G_t u_t = G_0 u_0 + \int_0^t G_{s-} du_s + \int_0^t u_{s-} dG_s + [G, u]_t, \qquad G_t \equiv H_t e^{-rt},\; [G, u]_t = 0$$
   - **加挂 $c=\delta/2$ 融资现货腿的合成套利收益（Eq. 44–46）**：
     $$J_t = c\int_0^t e^{-rs} dS_s - c\int_0^t r e^{-rs} S_s ds = c(e^{-rt} S_t - S_0) \tag{44}$$
     $$\Pi_t = V_t + J_t = S_0[(R_0 - \lambda) - c] + e^{-rt} S_t \big[c - H_t(R_t - \lambda)\big] \tag{46}$$
   - **一致回复率下界与确定性最晚平仓期限（Eq. 41–43, 47, 50）**：
     - 上侧偏离（$R_0 - \lambda \ge \delta > 0$）：
       $$\tau_1 \equiv \inf\{t > 0 : R_t - \lambda \le c\}, \qquad \alpha \equiv \Phi\!\left(1 - \frac{1}{\lambda + c}\right) - r > 0$$
       $$T \equiv \frac{1}{\alpha}\log\!\left(\frac{\overline{R} - \lambda}{c}\right) = \frac{1}{\alpha}\log\!\left(\frac{2(\overline{R} - \lambda)}{\delta}\right), \qquad \tau \equiv \tau_1 \wedge T \implies \Pi_\tau \ge \frac{\delta}{2} S_0 > 0$$
     - 下侧偏离（$\lambda - R_0 \ge \delta > 0$，Eq. 51–58）：
       $$\alpha^- \equiv \frac{\underline{R}}{\lambda - \underline{R}}\left[r - \Phi\!\left(1 - \frac{1}{\lambda - c}\right)\right] > 0, \qquad T^- \equiv \frac{1}{\alpha^-}\log\!\left(\frac{\lambda - \underline{R}}{c}\right), \qquad \tau^- \equiv \tau_1^- \wedge T^- \implies \Pi_{\tau^-}^- \ge \frac{\delta}{2} S_0 > 0$$
3. **Proposition 2 区间端点符号复原（p.90–92）**：
   - 原文 PDF 抽出文本省略了 $\underline{\lambda}, \overline{\lambda}$ 与 $\underline{R}, \overline{R}$ 的上下划线，由式 $x_- \le x_+ < 1$ 精确复原：
     $$\underline{\lambda} \equiv (1 - x_-)^{-1} \le \overline{\lambda} \equiv (1 - x_+)^{-1}$$
     上侧偏离 $R_0 - \overline{\lambda} \ge \delta$ 时用 $\overline{R}$ 构造 $T^+ = \frac{1}{\alpha^+}\log\left(\frac{\overline{R} - \overline{\lambda}}{c}\right)$；下侧偏离 $\underline{\lambda} - R_0 \ge \delta$ 时用 $\underline{R}$ 构造 $\alpha^- = \frac{\underline{R}}{\underline{\lambda} - \underline{R}}[r - \Phi(1 - \frac{1}{\underline{\lambda} - c})]$ 与 $T^- = \frac{1}{\alpha^-}\log\left(\frac{\underline{\lambda} - \underline{R}}{c}\right)$ [p.90-92/L619-822]。

---

## 3. 实证数据、图表结论与具体案例

### 3.1 随机到期套利持仓时长分位数分布（Table D.2，`[p.82/L37-154]`，单位：小时）
| 费率档 | 币种 | 交易笔数 | p25 | 中位数 | p75 | p90 | p99 | 最大值 Max | $\le 1$ 天 (%) | $\le 1$ 周 (%) |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| **No fee** | BTC | 7,437 | 1 | **2** | 3 | 7 | 56 | 815 | **98.0** | 99.6 |
| | ETH | 7,243 | 1 | **2** | 3 | 7 | 61 | **1,538** | 97.9 | 99.6 |
| | BNB | 6,552 | 1 | **2** | 4 | 9 | 60 | 813 | 97.0 | 99.8 |
| | DOGE | 7,786 | 1 | **2** | 3 | 7 | 37 | 878 | 98.3 | 99.8 |
| | ADA | 8,335 | 1 | **2** | 3 | 7 | 48 | 810 | 98.0 | 99.8 |
| **High fee** | BTC | 92 | 14 | **38** | 120 | **224** | 726 | 793 | 43.5 | 80.4 |
| | ETH | 122 | 5 | **31** | 91 | 238 | 561 | **1,059** | 45.1 | 85.2 |
| | BNB | 475 | 3 | **8** | 25 | 62 | 439 | 726 | 74.9 | 97.3 |
| | DOGE | 594 | 2 | **4** | 10 | 29 | 228 | 794 | 89.1 | 98.0 |
| | ADA | 263 | 4 | **13** | 37 | 94 | 498 | 756 | 66.9 | 94.7 |

### 3.2 前瞻性 HAR-RV 波动率回归（Table D.3，`[p.83/L173-226]`）
| 波动率指标 | 因变量 | Time | Ret | Volatility | $N$ |
|---|---|---:|---:|---:|---:|
| **已实现波动率** | $\rho$ | $-0.228^{***}$ (-6.83) | $0.166^{***}$ (11.19) | $-0.031^{***}$ (-6.65) | 7,236 |
| | $\|\rho\|$ | $-0.234^{***}$ (-8.44) | $0.132^{***}$ (8.20) | $-0.023^{***}$ (-4.66) | 7,236 |
| **HAR-RV 预测** | $\rho$ | $-0.197^{***}$ (-5.38) | $0.138^{***}$ (6.95) | **$-0.013^{***}$ (-5.89)** | 7,235 |
| | $\|\rho\|$ | $-0.197^{***}$ (-6.64) | $0.102^{***}$ (6.27) | **$-0.007^{***}$ (-3.15)** | 7,235 |

### 3.3 永续主动订单流对滞后偏离的面板回归（Table D.4，`[p.84/L261-281]`）
- 因变量 $\text{OIB}_{i,t}^{\text{perp}}$ 对 $\rho_{i,t-1}$ 回归（含币种固定效应、1 周小时滞后 Newey-West 标准误，$N = 176,940$）：系数 **$-0.0106^{***}$**（$t = \mathbf{-13.30}$）。

---

## 4. 边界条件、反例、局限性与常见误区

1. **理论套利证明与实盘策略的关键差异（静态持仓 vs 连续指数缩仓 + 现货垫腿）**：
   - **极易被忽略的理论深度**：证明 Proposition 1–2 的严格无风险随机到期套利策略，**并非**简单死扛固定 1 份“多现货+空永续”！数学证明实际上需要：（1）随累计超额资金费以回复率 $a_t$ **连续指数缩减**套利仓位（$H_t = e^{-\int_0^t a_s ds}$）；（2）**额外叠加 $c=\delta/2$ 单位纯方向性融资现货多头腿**，用来抵消终期 $e^{-rt} S_t$ 暴涨风险！实盘中持续动态调仓会产生巨额再平衡交易成本，且加挂 $c$ 单位无对冲现货多头在停时到达前的路径中会引入标的现货方向性浮亏（保证金爆仓风险）[p.86-88/L378-495]。
2. **Assumption 2（$0 < \underline{R} \le F_t/S_t \le \overline{R} < \infty$）在数学证明中的硬约束地位**：
   - 证明中确定性截止时间 $T = \frac{1}{\alpha}\log(\frac{\overline{R}-\lambda}{c})$ 与 $T^- = \frac{1}{\alpha^-}\log(\frac{\lambda - \underline{R}}{c})$ 严密依赖 $\overline{R} < \infty$ 和 $\underline{R} > 0$（注意下侧 $\alpha^-$ 分子显式含 $\underline{R}$）：若永续-现货比值无界或可趋近于 0，则找不到一致有限的确定性上界 $\bar{T}$，随机到期套利的有界停时定义（Definition 3）将失效 [p.88-89/L496-604]。
3. **重尾持仓风险（Table D.2 极值警示）**：
   - 尽管零费率中位持仓仅 2 小时，但极端尾部最大值高达 **810–1,538 小时（约 1–2 个月，ETH 达 64 天）**；高费率档下，BTC 有 **19.6%** 的交易超过 1 周未平仓，p99 达 **726 小时（30 天）**，ETH 最大值达 **1,059 小时（44 天）**！这意味着套利者必须具备承受长达 1–2 个月资金占用与保证金波动的流动性缓冲 [p.82/Table D.2]。
4. **PDF 文本提取中符号上下划线脱落提醒**：
   - PDF 原始文本在 p.88–92 处将 $\overline{R}, \underline{R}, \overline{\lambda}, \underline{\lambda}$ 均抽取为无修饰的 `R` 和 `λ`（且 p.88 L510 出现 `Assumption 2'` 印刷微瑕）。本笔记已依据代数不等式严格复原每一处上下界符号。

---

## 5. 原文位置锚点索引

- `[PDF p.81 / 论文 p.80, L4-29]`：Appendix D.3 Figure D.2（Binance 2022-04-20 组合保证金 90 天事件窗口五币种偏离图）；Appendix D.4 开篇。
- `[PDF p.82 / 论文 p.81, L32-170]`：Table D.2（零费率与高费率下随机停时持仓小时数完整分位数与极值分布）；Appendix D.5 HAR-RV 前瞻性波动率构造方法与结论。
- `[PDF p.83 / 论文 p.82, L173-255]`：Table D.3（已实现波动率 vs HAR-RV 预测波动率面板回归对比）；Appendix D.6 永续主动订单不平衡 $\text{OIB}_{i,t}^{\text{perp}}$ 定义 Eq.(27)。
- `[PDF p.84 / 论文 p.83, L258-276]`：Table D.4（$\text{OIB}_{i,t}^{\text{perp}}$ 对滞后 $\rho_{i,t-1}$ 回归：$-0.0106^{***}, t=-13.30, N=176,940$）。
- `[PDF p.85 / 论文 p.84, L280-327]`：Appendix E Proposition 1 证明开篇（Eq. 28–32：比值、溢价、单调性与充分性证明）。
- `[PDF p.86 / 论文 p.85, L329-400]`：Proposition 1 必要性证明（Eq. 33–37：贴现收益拆解、回复率 $a_t$ 定义、指数缩仓 $H_t$ 与 $V_t = u_0 - H_t e^{-rt} u_t$）。
- `[PDF p.87 / 论文 p.86, L403-450]`：含跳跃 càdlàg 半鞅分部积分验证 Eq.(38)–(39)（Protter 2012, fn.16）；首次穿越停时 $\tau_1$ 与回复率一致下界 $\alpha > 0$（Eq. 40–43）。
- `[PDF p.88 / 论文 p.87, L454-512]`：加挂 $c=\delta/2$ 融资现货腿 $J_t$（Eq. 44–45）；合成收益 $\Pi_t$（Eq. 46）；确定性截止期 $T$（Eq. 47）与两情形严格正收益证明（Eq. 48–49）。
- `[PDF p.89-90 / 论文 p.88-89, L516-660]`：Proposition 1 $R_0 < \lambda$ 对称反向情形证明（Eq. 51–59，依赖下界 $\underline{R} > 0$）；Proposition 2（区间逆 $\Phi^{-1}(r)=[x_-,x_+]$）必要性证明前半（$R_0 > \overline{\lambda}$）。
- `[PDF p.91-92 / 论文 p.90-91, L663-824]`：Proposition 2 上侧与下侧偏离必要性证明完成（$H_t^\pm, T^\pm, \tau^\pm$ 构造与 $\Pi_{\tau^\pm}^\pm \ge \frac{\delta}{2} S_0 > 0$）。
