# Chunk 0010 精读笔记：`Fundamentals of Perpetual Futures` (p.105–109)

> 来源：`public_papers/07_he_et_al_2022_fundamentals_of_perpetual_futures.pdf`（He, Manela, Ross, von Wachter，v7 稿 2026 年 9 月）
> 覆盖范围：Appendix F 结语（随机利率结论总结）/ Appendix G A Model of Deviations in Perpetual Futures（终端杠杆需求 × 有限套利容量均衡模型、折线型套利供给曲线与两项核心比较静态预测的完整数学推导）
> 页码锚点：`[PDF p.105-109 / 论文正文 p.104-108]`

---

## 1. 本块核心论点与完整推导逻辑链

### 1.1 随机短期利率检验总结（Appendix F 尾声，p.105）
- 结合 Table F.2 后两列汇总定论：抹平套利利润所需的瞬时利率跳变在 **84%–92%** 的小时内超过 2 倍条件利率标准差 $2\sigma_t$，在 **51%–68%** 的小时内超过 **$6\sigma_t$**；而且在 20%–34% 的小时内隐含利率为负，对非负 DeFi 融资利率而言完全不可行 [p.105/L4-12]。
- 因此，随机短期利率仅改变套利收益中微小的再平衡现金流项，**绝不可能是实证中永续-现货巨大偏离的来源** [p.105/L7-12]。

### 1.2 永续期货偏离的供需均衡模型（Appendix G，p.106–109）
本附录建立了一个简洁而极具穿透力的静态/局部均衡模型，将 Section 5 的全部实证发现（外推需求、组合保证金冲击、状态依赖价格冲击）统一在同一分析框架中：

1. **需求侧——终端用户（End Users）**：
   - 终端交易者青睐永续合约提供的高杠杆敞口。通过永续获取 1 美元多头敞口（相比借钱买现货）每单位时间支付的价格恰好就是偏离度 $\rho_t$ [p.106/L29-33]。
   - 设定线性向下倾斜的净杠杆需求曲线：$Q_t^d = \theta_t - \eta \rho_t$（$\eta > 0$），其中 $\theta_t$ 为外生需求移动项（实证中由过去现货收益率代理外推需求）[p.106/L34-41]。
2. **供给侧——受约束套利者（Arbitrageurs）**：
   - 套利者担任永续对手方并在现货对冲，每 1 美元中介名义本金赚取偏离度 $\rho_t$，但同时面临三重摩擦与约束 [p.106-107/L42-62]：
     1. **边际摩擦成本 $k$**：涵盖正文研究的年化交易成本 $\kappa c$ 与预期交易所违约成本（注：Bryzgalova et al., 2025 研究了固定进入成本，本文聚焦入场决策后的均衡）[p.106/L46-50]；
     2. **收敛前偏离扩大的均值-方差风险成本**：$\frac{A}{2} X^2 \sigma^2 h_t$，其中 $\sigma^2$ 为单位时间偏离度方差、$h_t$ 为持仓期限、$A$ 为风险厌恶系数。**永续合约与固定到期期货的本质分水岭正在于 $h_t$**：固定到期期货在 $T$ 强制收敛，$h_t \le T-t$ 已知有界；永续期货收敛发生在 Definition 3 意义下的随机停时且收益按资金费流逐步实现，故 $h_t$ 为随机持仓期限 [p.106-107/L51-59, L89-93]；
     3. **保证金资本约束（Brunnermeier & Pedersen, 2009）**：套利者可用资本为 $W_t$，每美元中介名义本金需缴纳保证金 $m$，故持仓必须满足 $m X \le W_t$（定义最大中介规模 $W_t / m$ 为**套利容量 arbitrage capacity**）[p.107/L60-62, L86-88]。
   - 求解最大化问题 Eq.(71) 得出**折线型（kinked）套利供给曲线**（Eq. 72）：在资本约束未紧时，供给以斜率 $\Lambda_t \equiv (A\sigma^2 h_t)^{-1}$（称为**套利供给敏感度 arbitrage supply sensitivity**）随 $(\rho_t - k)$ 线性扩张；一旦触及 $W_t/m$ 则完全无弹性封顶 [p.107/L63-88]。
3. **市场出清与两项核心预测的严格比较静态**：
   - 令 $Q_t^d = X_t$ 得到两段均衡偏离 $\rho_t$（Eq. 73）：它是需求冲击 $\theta_t$ 的递增**分段折线函数（kinked function）**——当 $\theta_t$ 较低、资本约束松弛（slack）时斜率平缓；当 $\theta_t$ 较高、资本约束紧绷（binding）时斜率陡然抬升 [p.107/L94-110]。
   - **Prediction 1（更强供给敏感度与更松资本约束压缩偏离，Eq. 74–75）**：
     - 松弛区：$\frac{\partial \rho_t}{\partial \Lambda_t} = \frac{k\eta - \theta_t}{(\eta + \Lambda_t)^2} < 0$；当 $\Lambda_t \to \infty$（无限弹性套利资本）时，$\rho_t \to k$，无缝退化为 Proposition 3 的交易成本无套利下界 [p.108/L114-125]。
     - 紧绷区：$\frac{\partial \rho_t}{\partial (W_t/m)} = -\frac{1}{\eta} < 0$；给定资本 $W_t$，降低单位保证金要求 $m$（即 Section 5.3 中 Binance 2022 年 4 月推出统一组合保证金）直接压缩均衡偏离 $\rho_t$ [p.108/L125-135]。
   - **Prediction 2（套利容量触顶时，需求冲击的价格冲击严格更大，Eq. 76）**：
     - 比较对 $\theta_t$ 的偏导：松弛区为 $\frac{1}{\eta + \Lambda_t}$，紧绷区跃升为 $\frac{1}{\eta} > \frac{1}{\eta + \Lambda_t}$ [p.108/L136-158]。
     - 由于紧绷区必然伴随更大的均衡偏离度，**期初偏离大小**成为识别市场是否接近容量约束区的天然实证代理变量，从而直接推导并解释了 Section 5.4 Table 12 中高偏离三分位组订单流价格冲击骤增 3 倍的实证结果 [p.109/L162-169]。

---

## 2. 数学公式、符号定义与成立前提

### 2.1 模型设定与变量定义（Appendix G）
- **终端用户总净需求（Eq. 70）**：
  $$Q_t^d = \theta_t - \eta \rho_t, \qquad \eta > 0 \tag{70}$$
  - $\rho_t$：单位时间通过永续合约获取杠杆敞口的均衡价格（即年化套利偏离度）；$\theta_t$：外生需求移动项（由历史收益外推驱动）；$\eta$：终端需求对价格（偏离度）的敏感度 [p.106/L34-41]。
- **套利者最优化与折线供给曲线（Eq. 71–72，前提：$\rho_t > k$，均值-方差偏好，单期/既定入场后均衡）**：
  $$\max_{X} \; X(\rho_t - k) - \frac{A}{2} X^2 \sigma^2 h_t \qquad \text{subject to} \quad m X \le W_t \tag{71}$$
  $$X_t = \min\!\left(\Lambda_t(\rho_t - k),\; \frac{W_t}{m}\right), \qquad \Lambda_t \equiv \frac{1}{A \sigma^2 h_t} \tag{72}$$
  - $X$：套利名义持仓规模；$k$：边际开仓摩擦成本（含交易成本 $\kappa c$ 与预期交易所违约成本）；$A$：风险厌恶系数；$\sigma^2$：单位时间偏离度方差；$h_t$：持仓期限（永续合约下为随机停时长度）；$W_t$：套利者可用资本；$m$：每美元中介名义本金的保证金要求；$\Lambda_t$：无约束套利供给敏感度；$W_t/m$：套利容量 [p.106-107/L46-88]。

### 2.2 市场均衡与比较静态预测（Eq. 73–76）
- **两段式均衡偏离（Eq. 73）**：
  $$\rho_t = \begin{cases} \dfrac{\theta_t + \Lambda_t k}{\eta + \Lambda_t}, & \text{if } \Lambda_t(\rho_t - k) < \dfrac{W_t}{m} \quad (\text{资本约束松弛 / slack}) \\[10pt] \dfrac{\theta_t - W_t/m}{\eta}, & \text{if } \Lambda_t(\rho_t - k) \ge \dfrac{W_t}{m} \quad (\text{资本约束紧绷 / binds}) \end{cases} \tag{73}$$
  - （注：按代数求解，两段精确分界拐点位于 $\theta_t^* = \eta k + \left(1 + \frac{\eta}{\Lambda_t}\right)\frac{W_t}{m}$，在拐点处 $\rho_t$ 连续且等于 $k + \frac{W_t}{m\Lambda_t}$）[p.107/L94-110]。
- **Prediction 1 比较静态（Eq. 74–75）**：
  $$\frac{\partial \rho_t}{\partial \Lambda_t} = \frac{k\eta - \theta_t}{(\eta + \Lambda_t)^2} < 0 \quad (\text{松弛区，利用 } \rho_t > k \iff \theta_t > k\eta), \qquad \lim_{\Lambda_t \to \infty} \rho_t = k \tag{74}$$
  $$\frac{\partial \rho_t}{\partial (W_t/m)} = -\frac{1}{\eta} < 0 \quad (\text{紧绷区}) \tag{75}$$
  [p.108/L116-131]
- **Prediction 2 状态依赖价格冲击（Eq. 76）**：
  $$\frac{\partial \rho_t}{\partial \theta_t} = \begin{cases} \dfrac{1}{\eta + \Lambda_t}, & \text{if capital constraint is slack} \\[10pt] \dfrac{1}{\eta}, & \text{if capital constraint binds} \end{cases}, \qquad \frac{1}{\eta} > \frac{1}{\eta + \Lambda_t} \tag{76}$$
  [p.108/L138-151]

---

## 3. 实证数据、图表结论与具体案例

本块主体为 Appendix F 结论收尾与 Appendix G 纯理论模型推导，引用的具体实证指标全部衔接前文主表与附录表，无新增实证回归表：
1. **Appendix F 汇总数值（衔接 Table F.2，`[p.105/L4-6]`）**：抹平套利利润所需瞬时利率跳变超过 $2\sigma_t$ 的小时占比为 **84%–92%**，超过 $6\sigma_t$ 的小时占比为 **51%–68%**。
2. **Appendix G 理论参数与现实制度映射（`[p.106-109]`）**：
   - $\theta_t$（需求移动项） $\leftrightarrow$ Section 5.1 过去 120 天现货收益率（外推需求）；
   - $k$（边际摩擦成本） $\leftrightarrow$ Section 4.2 交易成本阈值 $\kappa c$ 与交易所违约风险（如 FTX 案例）；
   - $m$（单位保证金要求） $\leftrightarrow$ Section 5.3 **Binance 2022 年 4 月 20 日推出组合保证金**降低 $m$；
   - 状态依赖导数 Eq.(76) $\leftrightarrow$ Section 5.4 **Table 12** 高偏离三分位组主动订单流价格冲击跃升至约 3 倍（0.094 vs 0.031 bp）。

---

## 4. 边界条件、反例、局限性与常见误区

1. **理论 $\sigma^2$ 与实证波动率代理（Table 10 / D.3）的微妙张力**：
   - 在 Eq.(72) 中，套利供给敏感度 $\Lambda_t = (A\sigma^2 h_t)^{-1}$ 随方差 $\sigma^2$ 增大而下降，按 Eq.(74) 应推大均衡偏离 $\rho_t$。但正文 Table 10 与 Appendix D.5（Table D.3）中，无论是滞后还是前瞻 HAR-RV **现货收益波动率**均与 $\rho, |\rho|$ 呈**显著负相关**！
   - **关键辨析**：模型中的 $\sigma^2$ 严格定义为**基差偏离本身的风险方差（variance of the deviation）**，而非已对冲掉的标的现货价格方向性波动率；此外，当市场处于资本约束紧绷区（binding branch）时，$\Lambda_t$（及 $\sigma^2$）甚至从均衡式 Eq.(73) 中完全消失！[p.106-107/L51-59, L95-103]
2. **单侧正偏离与对称负偏离的假设边界**：
   - Eq.(71)–(76) 仅显式推导了 $\rho_t > k$（永续溢价高于成本门槛）一侧的情形；当 $\rho_t \in [-k, k]$ 时进入无交易成本带，套利供给 $X_t = 0$；当 $\rho_t < -k$（永续深度贴水）时，实盘中还需额外面对**现货融券做空成本与借币可得性**等非对称摩擦，使负侧的 $k^-$ 与 $m^-$ 往往显著高于正侧 [p.107/L63-71]。
3. **局部静态模型的三大简化局限**：
   - （1）**忽略内生进入决策**：模型将套利者资本 $W_t$ 与固定入场决策视为既定（引用 Bryzgalova et al., 2025 指出固定成本决定长期进入），未内生化 2020–2024 年间套利资本 $W_t$ 随高夏普逐年涌入导致偏离年均下降 22pp 的动态过程 [p.106/L49-50]；
   - （2）**忽略反馈螺旋与强平瀑布**：假设资本 $W_t$ 外生给定，未纳入 Brunnermeier & Pedersen (2009) 式的内生损失螺旋（即基差扩大 $\to$ 浮亏侵蚀 $W_t$ $\to$ 被迫平仓减少套利供给 $\to$ 基差进一步扩大）；
   - （3）**$h_t$ 虽在文字中强调随机，但在 Eq.(71) 均值-方差目标中按确定性参数处理**：尚未在模型内联合刻画随机停时 $h_t$ 与偏离大小 $\rho_t$ 之间的内生依赖关系 [p.107/L56-59, L89-93]。
4. **“只要偏离大，套利就该无限压平”的误区破除**：
   - Eq.(73) 与 Eq.(76) 提供了一个极直观的金融直觉：在正常市场中，套利者看似把价差压得很平（价格冲击仅 $\frac{1}{\eta+\Lambda_t}$），给外界造成“市场流动性无限深”的错觉；一旦需求冲击越过拐点 $\theta_t^*$ 触及资产负债表上限 $W_t/m$，市场出清斜率瞬间跳变至 $\frac{1}{\eta}$，表现为极端行情下永续溢价/贴水突然失控飙升 [p.107-109/L104-169]。

---

## 5. 原文位置锚点索引

- `[PDF p.105 / 论文 p.104, L4-13]`：Appendix F 结语（84%–92% 超 $2\sigma_t$、51%–68% 超 $6\sigma_t$，排除随机短期利率解释）。
- `[PDF p.106 / 论文 p.105, L16-53]`：Appendix G 引言；终端用户杠杆需求函数 Eq.(70) $Q_t^d = \theta_t - \eta \rho_t$；套利者边际成本 $k$（含交易成本 $\kappa c$ 与交易所违约成本，引 Bryzgalova et al., 2025）与偏离风险 $\sigma^2$。
- `[PDF p.107 / 论文 p.106, L56-110]`：套利者均值-方差与保证金约束最大化 Eq.(71)；折线供给曲线与供给敏感度 $\Lambda_t = (A\sigma^2 h_t)^{-1}$、套利容量 $W_t/m$ Eq.(72)；永续随机持仓期 $h_t$ vs 固定到期 $T-t$；两段式均衡偏离 Eq.(73)。
- `[PDF p.108 / 论文 p.107, L113-159]`：Prediction 1 比较静态 Eq.(74)–(75)（$\partial\rho_t/\partial\Lambda_t < 0$，$\Lambda_t\to\infty \Rightarrow \rho_t\to k$；$\partial\rho_t/\partial(W_t/m)=-1/\eta<0$ 对应 Binance 组合保证金降 $m$）；Prediction 2 状态依赖价格冲击 Eq.(76)（$\frac{1}{\eta} > \frac{1}{\eta+\Lambda_t}$）。
- `[PDF p.109 / 论文 p.108, L162-170]`：以期初偏离大小作为接近容量约束区的实证代理变量，衔接 Section 5.4（Table 12）收束全文。
