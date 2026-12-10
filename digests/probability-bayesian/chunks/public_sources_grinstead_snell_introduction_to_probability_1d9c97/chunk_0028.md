# 精读笔记：chunk_0028（Grinstead & Snell《Introduction to Probability》[p.281-292]）

## 1. 本块核心论点与完整逻辑链
本块完成第 6.3 节《连续随机变量的期望与方差》的核心分布计算、M/M/1 排队论解析解与全套 28 道精彩习题 [p.281-292]：
1. **三大关键连续密度的期望与方差（Examples 6.26–6.28）**：
   - 分部积分求得**指数分布** $E(X)=1/\lambda$、$V(X)=1/\lambda^2$（均仅在 $\lambda>0$ 时存在）[p.281]；
   - 对称性与分部积分验证**标准正态** $E(Z)=0, V(Z)=1$，再通过线性映射 $X=\sigma Z+\mu$ 立刻证明一般正态参数 $\mu,\sigma^2$ 恰好就是均值与方差 [p.281-282]；
   - **柯西分布（Cauchy）病态重述**：指出 $\int_{-\infty}^\infty \frac{|x|}{a^2+x^2}\,dx = \infty$ 发散，故柯西随机变量**既无期望也无方差**（绝不能因密度关于 $0$ 对称就误称其期望为 $0$！）[p.282]。
2. **独立过程均值收缩与 M/M/1 排队稳态解析公式（Corollary 6.1 & Example 6.29）**：总结独立同分布和 $S_n$ 与均值 $A_n$ 的标准化公式 $S_n^* = \frac{S_n - n\mu}{\sqrt{n\sigma^2}}$；在排队模型中引入**交通强度（Traffic Intensity）** $\rho = \lambda/\mu$：
   - 当 $\rho < 1$ 时稳态队长服从几何分布 $s_j = (1-\rho)\rho^j$，平均队长 $N = \frac{\rho}{1-\rho}$；
   - 引入并直觉解释排队论黄金定律——**利特尔法则（Little’s Law, $N = \lambda T$）**，立刻推出系统平均逗留时间 $T = \frac{1}{\mu - \lambda}$；当 $\rho \ge 1$ 时队列失控（$\rho=1$ 时虽无限增长但仍会反复归零）[p.283-286]。
3. **相关性、二维正态与高尔顿“向均值回归”（Exercises 6.3 第 1–28 题）**：定义协方差与皮尔逊相关系数 $\rho(X,Y) \in [-1,1]$（由标准化和/差方差非负性优雅证明）；引入二维相关正态密度与条件期望 $E(X|Y=y) = \rho y$，完整揭示 Francis Galton 研究父子身高的经典发现——**向均值回归（Regression on the Mean）**，并结合高尔顿真实数据集（Appendix B）检验等密度椭圆 [p.289-292]。

## 2. 涉及的全部数学公式、符号定义与成立前提/假设
- **指数与一般正态矩（Examples 6.26 & 6.27）**：
  - $X\sim\text{Exp}(\lambda)$ ($\lambda>0$)：$E(X) = \frac{1}{\lambda}$，$\text{Var}(X) = \frac{1}{\lambda^2}$；
  - $X\sim\mathcal{N}(\mu,\sigma^2)$：$E(X)=\mu$，$\text{Var}(X)=\sigma^2$ [p.281-282]。
- **标准化随机变量（Corollary 6.1）**：对 i.i.d. 序列 $X_1,\dots,X_n$（均值 $\mu$、方差 $\sigma^2$），$S_n^* = \frac{S_n - n\mu}{\sqrt{n\sigma^2}}$ 满足 $E(S_n^*)=0, V(S_n^*)=1$ [p.283]。
- **M/M/1 排队稳态公式与 Little’s Law（Example 6.29）**：到达率 $\lambda$、服务率 $\mu$，交通强度 $\rho = \lambda/\mu < 1$ 时：
  $$s_j = P(\text{queue length}=j) = (1-\rho)\rho^j, \quad N = E(Z) = \frac{\rho}{1-\rho}, \quad N = \lambda T \implies T = \frac{1}{\mu - \lambda}$$ [p.284-285]
- **协方差、相关系数与柯西-施瓦茨界（Exercises 17–18）**：
  $$\text{cov}(X,Y) = E((X-\mu_X)(Y-\mu_Y)) = E(XY)-E(X)E(Y), \qquad \rho(X,Y) = \frac{\text{cov}(X,Y)}{\sqrt{V(X)V(Y)}} \in [-1, 1]$$
  一般和方差：$V(X+Y) = V(X)+V(Y)+2\,\text{cov}(X,Y)$ [p.289]。
- **二维相关标准正态与条件均值（Exercises 20–21, 23–24）**：
  $$f_{X,Y}(x,y) = \frac{1}{2\pi\sqrt{1-\rho^2}} \exp\left(-\frac{x^2 - 2\rho xy + y^2}{2(1-\rho^2)}\right)$$
  条件分布 $X \mid (Y=y) \sim \mathcal{N}(\rho y, 1-\rho^2)$；等密度椭圆轨迹为 $x^2 - 2\rho xy + y^2 = D$ [p.290-291]。

## 3. 关键图表、实证数据、经典案例与具体数字
- **Figure 6.8 & 6.9（$\lambda=1, \mu=1.1$ 排队稳态模拟）**：$\rho = 1/1.1 = 10/11$，理论平均队长 $N = \frac{10/11}{1/11} = \mathbf{10}$，平均等待时间 $T = \frac{1}{1.1-1} = \mathbf{10}$；有限时长模拟实测平均队长 `8.19`、平均等待 `7.37`，Figure 6.8 呈现清晰几何衰减、Figure 6.9 呈现参数 $\mu-\lambda = 0.1$ 的指数分布 [p.285-286]。
- **Exercise 11（Pilsdorff 啤酒厂卡车修车厂选址）**：卡车沿 100 英里公路均匀抛锚时，最小化 $E(|X-b|)$ 的最佳建厂位置在**中位数 $50$ 英里处**；若抛锚密度为 $f_X(x)=2x/10{,}000$，仍取**中位数** $b = \sqrt{5000} \approx 70.71$ 英里（对比 Exercise 7 最小化平方误差 $E((X-a)^2)$ 取**均值**）[p.287-288]。
- **Exercise 24（Galton 父子身高回归模型）**：假设父子身高均值 $68$ 英寸、标准差 $2.7$ 英寸、相关系数 $\rho = 0.5$。若父亲高 $72$ 英寸（高于均值 $+4$ 英寸），其儿子预期身高并非 $72$ 英寸，而是 $68 + 0.5\times(72-68) = \mathbf{70}$ 英寸（向均值 $68$ 回归一半）[p.291]。
- **Exercise 27（Hamming 连续停时赌局）**：均匀抽取阈值 $X\sim\text{Unif}[0,1]$，之后连抽 $Y_1, Y_2, \dots \sim \text{Unif}[0,1]$ 直到首次 $Y_i > X$ 并赔付 $i-1$ 美元——给定 $X=x$ 时 $i-1$ 期望为 $\frac{x}{1-x}$，再对 $x\in[0,1]$ 积分 $\int_0^1 \frac{x}{1-x}dx = \infty$，合理入场费竟为无穷大！[p.292]

## 4. 边界条件、反例、局限性与常见误区
- **对称分布 $\not\Rightarrow$ 期望为 0（Cauchy 陷井）**：标准柯西密度 $f(x)=\frac{1}{\pi(1+x^2)}$ 关于原点完美左右对称，主值积分 $\lim_{M\to\infty}\int_{-M}^M x f(x)\,dx = 0$，但因为 $\int_{-\infty}^\infty |x|f(x)\,dx = +\infty$ 不绝对收敛，数学上**严格判定其期望不存在**（也导致大数定律对其失效）[p.282]。
- **“向均值回归”的常见误解（Exercise 21 & 24）**：高个子父亲的儿子平均比父亲矮（更接近总体均值 $68$），考得极好的学生下次考试平均分数略降，这并不是“遗传退化”或“状态下滑”，而是任何 $0<\rho<1$ 对称相关双变量的纯统计投影效应 $E(X|Y=y) = \rho y$（从儿子身高反推父亲同样有相同比例的向均值回归！）[p.290-291]。
- **排队论 $\rho \to 1^-$ 的非线性雪崩**：从 $T = \frac{1}{\mu - \lambda}$ 可见，当系统利用率 $\rho$ 接近 $1$ 时，等待时间不是线性增加而是按 $\frac{1}{1-\rho}$ 爆炸；且在 $\rho=1$ 临界态虽然队长会无限长大，但队列仍能不断回到空队状态（常返零态）[p.284-285]。

## 5. 精确原文位置锚点
- 指数分布（Example 6.26）、正态分布（Example 6.27）、柯西分布无期望（Example 6.28）：[p.281-282]
- 独立和标准化（Corollary 6.1）与 M/M/1 排队论/Little’s Law（Example 6.29, Figures 6.8–6.9）：[p.283-286]
- Exercises 6.3 第 1–28 题（含 $L^2$ 均值 vs $L^1$ 中位数选址 Exercises 7 & 11、协方差相关系数界 Exercises 17–18、二维正态与向均值回归 Exercises 20–25、Hamming 题 Exercises 26–27）：[p.286-292]
