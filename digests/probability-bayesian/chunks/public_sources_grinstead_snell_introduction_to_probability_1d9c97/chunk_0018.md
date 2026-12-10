# 精读笔记：chunk_0018（Grinstead & Snell《Introduction to Probability》[p.173-183]）

## 1. 本块核心论点与完整逻辑链
本块完整构建多维连续随机变量的联合分布、独立性以及**贝叶斯共轭先验（Beta–Binomial 模型）**与“多臂老虎机”（Two-Armed Bandit）探索–利用权衡，随后给出 4.2 节全套习题并开启 4.3 节《条件概率悖论》 [p.173-183]：
1. **多维连续联合分布与独立性等价定理（Definitions 4.6–4.8, Theorems 4.2–4.3）**：将联合 CDF $F(x_1,\dots,x_n)$ 与联合 PDF $f = \partial^n F / (\partial x_1 \cdots \partial x_n)$ 联系起来，证明连续随机变量相互独立**充要条件是联合密度等于各边缘密度之积**，且相互独立随机变量的连续函数依然相互独立（由 Rényi 引理）[p.173-175]。
2. **Beta 密度作为“关于概率的概率”先验（Beta–Binomial 共轭更新, Example 4.23）**：针对药物未知有效率 $x \in [0,1]$，引入双参数 Beta 密度 $B(\alpha,\beta,x)$ 拟合主观先验（$\alpha=\beta=1$ 退化为均匀分布；$>1$ 呈钟形；$<1$ 呈 U 形）。观测到 $n$ 次独立试验中 $i$ 次成功、$j=n-i$ 次失败后，利用联合密度混合积分严格证明：**后验密度依然是 Beta 分布，参数直接更新为 $(\alpha+i, \beta+j)$**！由此推导出下一次新试验成功的预测概率（后验均值）为简洁的拉普拉斯继承律推广式 $\frac{\alpha+i}{\alpha+\beta+n}$ [p.176-178]。
3. **两臂老虎机与“探索 vs 利用”（Two-Armed Bandit, Example 4.24）**：对比两种序列决策策略——
   - **选当前胜率最高者（Play-the-Best-Machine，贪心法）**：若劣质机器 1 开局运气好，系统可能**永久卡死在机器 1**，永远不去探索未知但更优的机器 2（Figure 4.10 展示机器 2 的密度始终停留在初始均匀平坦状态）；
   - **赢留输换（Play-the-Winner）**：能持续探索两台机器，更好地逼近真实胜率排序（Figure 4.11），为临床试验动态分组提供直觉原型 [p.178-180]。
4. **条件概率悖论初探（Section 4.3, Example 4.25）**：引入“双孩家庭已知至少一男孩求另一孩也是男孩”的经典争议，开启下一块对信息生成机制的深度辨析 [p.183]。

## 2. 涉及的全部数学公式、符号定义与成立前提/假设
- **联合 CDF 与联合 PDF 偏导关系（Definition 4.6, Eq. 4.4）**：
  $$F(x_1,\dots,x_n) = \int_{-\infty}^{x_1}\cdots\int_{-\infty}^{x_n} f(t_1,\dots,t_n)\,dt_n\cdots dt_1, \qquad f(x_1,\dots,x_n) = \frac{\partial^n F}{\partial x_1 \cdots \partial x_n}$$ [p.173]
- **连续随机变量独立性充要条件（Definition 4.7 & Theorem 4.2）**：$X_1,\dots,X_n$ 相互独立 $\iff F(x_1,\dots,x_n)=\prod_{k=1}^n F_k(x_k) \iff f(x_1,\dots,x_n)=\prod_{k=1}^n f_k(x_k)$ [p.173]。
- **Beta 函数与 Beta 密度（Section 4.2）**：对 $\alpha, \beta > 0$：
  $$B(\alpha, \beta) = \int_0^1 x^{\alpha-1}(1-x)^{\beta-1}\,dx, \qquad B(\alpha, \beta, x) = \frac{1}{B(\alpha,\beta)} x^{\alpha-1}(1-x)^{\beta-1}\quad (0\le x\le 1)$$
  当 $\alpha,\beta$ 为正整数时：$B(\alpha,\beta) = \frac{(\alpha-1)!(\beta-1)!}{(\alpha+\beta-1)!}$ [p.176]。
- **Beta–二项共轭后验公式（Example 4.23, Eq. 4.5）**：先验 $x \sim \text{Beta}(\alpha,\beta)$，似然 $m(i|x) = \binom{n}{i}x^i(1-x)^j$（$j=n-i$），边缘似然 $m(i) = \binom{n}{i}\frac{B(\alpha+i,\beta+j)}{B(\alpha,\beta)}$，后验密度为：
  $$f(x \mid i) = \frac{x^{\alpha+i-1}(1-x)^{\beta+j-1}}{B(\alpha+i, \beta+j)} \sim \text{Beta}(\alpha+i, \beta+j)$$
  下一次成功的后验预测概率：
  $$P(\text{next success} \mid i, j) = \frac{\alpha + i}{\alpha + \beta + n}$$
  （当取无信息均匀先验 $\alpha=\beta=1$ 时，简化为拉普拉斯规则 $\frac{\text{win}+1}{\text{win}+\text{lose}+2}$）[p.177-179]。

## 3. 关键图表、实证数据、经典案例与具体数字
- **Example 4.22（Figure 4.7 & 4.8）**：单位正方形随机点 $(\omega_1,\omega_2)$，设 $X_1=\omega_1^2, X_2=\omega_2^2, X_3=\omega_1+\omega_2$。证明 $X_1,X_2$ 独立（$F_{12}(r_1,r_2)=\sqrt{r_1}\sqrt{r_2}$），而 $X_1,X_3$ 不独立（$F_{13}(1/4,1) = 1/2 - 1/8 = 3/8 \ne F_1(1/4)F_3(1) = (1/2)(1/2)=1/4$）[p.174-175]。
- **Figure 4.9（Beta 密度形态）**：直观对比 $(\alpha,\beta) = (0.5, 0.5)$（U 形）、$(1,1)$（均匀平坦）与 $(2,2)$（对称单峰钟形）[p.176]。
- **Figure 4.10 & 4.11（`TwoArm` 10 轮老虎机模拟，$x=0.6, y=0.7$）**：
  - 贪心法（Figure 4.10）：开局机器 1 赢，随后在机器 1 上打出 `W, L, ...`（7 胜 3 负，共玩 8 次机器 1、仅玩 2 次机器 2），由于机器 1 估计胜率始终略高或偶有回升，机器 2 的后验密度（虚线）几乎退回初始平坦直线；
  - 赢留输换（Figure 4.11）：同样赢了 7/10 次，但两台机器均获充分试探，后验曲线成功分离并识别出机器 2 更优 [p.179-180]。
- **Exercises 4.2 经典题**：
  - Exercise 10（二次折棍对比）：同时随机折两处形成三角形概率 $1/4$；若先随机折一处再把**较长段**随机折断，理论成功率跃升至 $2\ln 2 - 1 \approx 0.3863$ [p.182]；
  - Exercise 11（拉普拉斯继承律与 Pólya 坛等价性）：解释为何 Pólya 坛中黑球比例极限并非收敛到 $0$ 或 $1$，而是收敛至 $[0,1]$ 上的**均匀分布**（因为等价于先从 $\text{Unif}[0,1]$ 抽参数 $p$ 再做独立伯努利试验！）[p.182]；
  - Exercise 14（Bruce Barnes 的老虎机探索策略）：两机器胜率差 $<0.08$ 且游玩次数比 $>1.4$ 时强制试探较弱机器，用明确规则平衡探索与利用 [p.183]。

## 4. 边界条件、反例、局限性与常见误区
- **贪心策略（Myopic Exploitation）的锁定陷阱**：仅选当前后验期望最大的动作（Play-the-Best-Machine）并不是最优策略！只要劣质臂早期恰巧得到一次正反馈，其后验均值便高于未知臂的先验均值 $0.5$，导致最优臂被永久忽视——这是强化学习与多臂老虎机理论中“探索–利用困境”（Exploration-Exploitation Tradeoff）的核心反例 [p.179-180]。
- **Pólya 坛极限非确定性误区（Exercise 11）**：直觉常以为自我强化的坛子要么全变黑、要么全变白，或者趋向 $0.5$；实际每条轨迹极限各自收敛到某个 $[0,1]$ 随机值，且跨实验的极限分布恰好是 $[0,1]$ 均匀分布 [p.182]。
- **条件密度积分与边缘化（Exercise 9）**：由联合密度求单个变量的边缘密度须对另一变量全区间积分 $f_X(x)=\int_{-\infty}^\infty f(x,y)dy$，不可错误固定另一变量取值 [p.182]。

## 5. 精确原文位置锚点
- 多维联合分布 Definition 4.6–4.8、Theorems 4.2–4.3、Example 4.22（Figure 4.7–4.8）：[p.173-176]
- Beta 密度 Figure 4.9、Example 4.23 Beta–二项共轭推导（Eq. 4.5）：[p.176-178]
- Example 4.24 两臂老虎机模拟（Figures 4.10–4.11）：[p.178-180]
- Exercises 4.2 第 1–14 题（含折长段三角形 $2\ln 2 - 1$、Pólya 坛极限均匀分布、Bruce Barnes 策略）：[p.180-183]
- Section 4.3 起始与 Example 4.25：[p.183]
