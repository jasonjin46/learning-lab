# 精读笔记：Bubeck & Cesa-Bianchi (2012)《Regret Analysis of Stochastic and Nonstochastic Multi-armed Bandit Problems》第 4.4–5.2 章（Banditron、John 椭球 Exp2 与 OMD 起步，[p.61-72]）

> 对应分块：`public_sources_bubeck_cesa_bianchi_2012_bandits_8783a6/chunk_0006`（PDF `p.61-72` / 原论文第 58–69 页）

## 1. 本块核心论点与完整逻辑链

本块先以 **Banditron（对抗多分类 Bandit 感知器）** 完成第 4 章，展示仅获知“对/错”二值信号下在线线性分类的 $O(n^{2/3})$ 遗憾界；随即开启全书技术深度最高的第 5 章——**线性老虎机（Linear Bandits）**，针对连续/组合动作集 $\mathcal{K}\subset\mathbb{R}^d$ 的线性损失 $x_t^\top \ell_t$，率先用凸几何名定理 **John 定理（John's Theorem）** 构造 `Exp2` 算法，在有限集 $\mathcal{K}$ 上把对维度的依赖从指数级压缩至 $\sqrt{nd\ln N}$；最后在 5.2 节引入统一全章的泛函分析核心框架——**在线镜像下降（Online Mirror Descent, OMD）**。

1. **Banditron 算法与 $O(n^{2/3})$ 证明（4.4 节，Theorem 4.7，[p.61-65]）**：
   - **关键限制**：仅当随机探索出的标签 $Y_t$ **恰好猜对真实标签 $y_t$** 时，学习器才得知 $y_t$！因此无法像全信息感知器那样直接得知更新矩阵 $X_t$。
   - **随机化构造**：以 $1-\gamma$ 选当前模型预测 $\hat{y}_t$、以 $\gamma/K$ 均匀探索，定义矩阵无偏估计 $\tilde{X}_t$：只有猜对时按 $1/p_{i,t}$ 放大正类修正量。
   - **二阶矩决定速率**：预测错误时 $\mathbb{E}_t\|\tilde{X}_t\|^2 \le \frac{2K}{\gamma}$。模仿感知器经典套路（上下界夹逼 $\mathbb{E}\langle U, W_{n+1}\rangle$），错分期望上界中出现探索损失 $\gamma n$ 与方差项 $\sqrt{Kn/\gamma}$，取最优 $\gamma=(K/n)^{1/3}$ 得 $\mathbb{E}[M_n] \le \inf_U L_n(U) + O(K^{1/3} n^{2/3})$（当数据线性可分 $L_n(U)=0$ 时直接退化为 $O(n^{1/3})$！）。
2. **第 5 章 线性老虎机与 `Exp2` + John 探索（5.1 节，Theorem 5.1–5.2，[p.67-71]）**：
   - 在线线性优化中每轮选向量 $x_t\in\mathcal{K}\subset\mathbb{R}^d$、对手选损失 $\ell_t\in\mathcal{L}\subset\mathbb{R}^d$，仅观测标量内积 $x_t^\top \ell_t$。覆盖了源路由选择（路径是边向量，每条边延迟之和为线性损失）等组合问题，也包含标准 $K$ 臂（$\mathcal{K}=\{e_1,\dots,e_d\}$）。
   - **如何用标量观测无偏估计整个 $d$ 维梯度向量 $\ell_t$？** 利用探索矩阵 $P_t = \sum_{x\in\mathcal{K}} p_t(x) x\otimes x$（即二阶矩协方差阵），构造 $\tilde{\ell}_t = P_t^{-1}(x_t\otimes x_t)\ell_t = (x_t^\top \ell_t) P_t^{-1} x_t$，则 $\mathbb{E}[\tilde{\ell}_t] = P_t^{-1} P_t \ell_t = \ell_t$！
   - **为什么需要 John 椭球接触点混合探索？** 若某方向特征值 $\lambda_{\min}(P_t)$ 太小，$P_t^{-1}$ 会爆炸导致指数权重 $\eta \langle x, \tilde{\ell}_t\rangle > 1$ 失控。John 定理保证将 $\text{Conv}(\mathcal{K})$ 的最小包围椭球变换为单位球后，存在不超过 $\frac{1}{2}d(d+1)+1$ 个接触点 $\{u_i\}$ 与概率分布 $\{\mu_i\}$ 满足各向同性分解 $x = d\sum \mu_i \langle x, u_i\rangle u_i$！以比例 $\gamma$ 按 $\{\mu_i\}$ 抽样探索即强行保证了 $P_t \succeq \frac{\gamma}{d}I_d \implies \lambda_{\min}(P_t) \ge \gamma/d$。
   - **惊人矩阵迹抵消（Theorem 5.2 证明）**：二阶方差项 $\sum_x p_t(x)\langle x,\tilde{\ell}_t\rangle^2 \le \langle P_t^{-1} x_t, x_t\rangle$，取期望利用谱分解恰好恒等于维度 $d$（与 $|\mathcal{K}|=N$ 无关！）。平衡得伪遗憾 $2\sqrt{3nd\ln N}$（即使离散化 $\mathcal{K}$ 导致 $N=O(n^d)$，遗憾仍为多项式级 $\tilde{O}(d\sqrt{n})$！）。
3. **Online Mirror Descent (OMD) 预备概念（5.2 节，[p.72]）**：
   - 为脱离离散集合 $\mathcal{K}$ 并降低计算复杂度（从枚举 $N$ 个点走向连续凸优化），引入凸分析基础：次梯度 $\nabla f(x)$ 与 Legendre-Fenchel 共轭 $f^*(u)=\sup_{x\in\mathcal{X}}(x^\top u - f(x))$ 及其 Fenchel-Young 不等式 $u^\top x \le f(x)+f^*(u)$。

## 2. 涉及的全部数学公式、符号定义与成立前提/假设

| 公式 / 定理名称 | 数学表达式 | 符号定义 | 成立前提 / 假设 | 来源锚点 |
| :--- | :--- | :--- | :--- | :--- |
| Banditron 期望错分界（Theorem 4.7） | $\mathbb{E}[M_n] \le \inf_U\left\{L_n(U)+\left(1+\|U\|\sqrt{2\bar{L}_n(U)}\right)K^{1/3}n^{2/3}+2\|U\|^2 K^{2/3}n^{1/3}+\sqrt{2}\|U\|K^{1/6}n^{1/3}\right\}$ | $\gamma=(K/n)^{1/3}$，$\|U\|$ 为 Frobenius 范数，更新 $(\tilde{X}_t)_{i,j}=x_{t,j}\left(\frac{\mathbf{1}_{Y_t=y_t}\mathbf{1}_{Y_t=i}}{p_{i,t}}-\mathbf{1}_{\hat{y}_t=i}\right)$ | $\|x_t\|=1$，$n\ge 8K$（保证 $\gamma\le 1/2$）；仅获知是否分类正确 $\mathbf{1}_{Y_t=y_t}$ | `[p.61-65]` |
| John 定理（Theorem 5.1） | $x = d\sum_{i=1}^M \mu_i \langle x, u_i\rangle u_i\quad (\forall x\in\mathbb{R}^d),\quad M \le \frac{1}{2}d(d+1)+1$ | $\{u_i\}$ 为 $\mathcal{K}$ 与其最小外接 John 椭球（经白化为单位球）的接触点，$\mu$ 为其上分布 | 有限或紧凸集 $\mathcal{K}\subset\mathbb{R}^d$ 满秩张成 $\mathbb{R}^d$ | `[p.69]` |
| 线性 Bandit 协方差逆无偏估计（5.1 节） | $P_t = \sum_{x\in\mathcal{K}} p_t(x)(x\otimes x),\quad \tilde{\ell}_t = P_t^{-1}(x_t\otimes x_t)\ell_t = \langle x_t,\ell_t\rangle P_t^{-1} x_t$ | $p_t(x)=(1-\gamma)\frac{e^{-\eta\sum_{s<t}\langle x,\tilde{\ell}_s\rangle}}{\sum_y\dots} + \gamma\sum_{i=1}^M \mu_i\mathbf{1}_{x=u_i}$ | 假设标量损失一致有界 $\|x^\top \ell\|\le 1$；$P_t\succeq \frac{\gamma}{d}I_d$ 保证可逆与特征值下界 | `[p.69-71]` |
| `Exp2` + John 探索伪遗憾（Theorem 5.2） | $\bar{R}_n \le 2\gamma n + \frac{\ln N}{\eta} + \eta n d \xrightarrow{\eta=\sqrt{\frac{\ln N}{3nd}},\ \gamma=\eta d} 2\sqrt{3nd\ln N}$ | $N=\|\mathcal{K}\|$，$d$ 为环境维度 | $\eta d \le \gamma$（确保 $\eta\langle x,\tilde{\ell}_t\rangle \le 1$）；若覆盖连续集需 $N=O(n^d)$ | `[p.70-71]` |
| Legendre-Fenchel 共轭与 Fenchel-Young 不等式（Definition 5.1–5.2） | $f^*(u) = \sup_{x\in\mathcal{X}}(x^\top u - f(x)) \implies u^\top x \le f(x) + f^*(u)$ | $f:\mathcal{X}\to\mathbb{R}$ 为凸函数 | 凸集 $\mathcal{X}\subseteq\mathbb{R}^d$ 上的凸函数 | `[p.72]` |

## 3. 关键图表、实证/数值案例与具体数字

- **线性可分数据下 Banditron 的惊人表现（[p.62]）**：当样本序列存在完美线性可分超平面（即某个 $U$ 使 $L_n(U)=0$）时，Theorem 4.7 第一项与第二项中的 $\bar{L}_n(U)$ 归零，Banditron 的总错分期望从 $O(n^{2/3})$ 瞬间坍缩为 $O(n^{1/3})$（注：后续研究由 Crammer & Gentile / Hazan & Kale 进一步改善）。
- **John 椭球接触点数量上界（Theorem 5.1，[p.69]）**：哪怕原始动作集 $\mathcal{K}$ 有指数多个顶点（比如超立方体或最短路径集合有 $2^d$ 个点），支撑起最小外接椭球各向同性探索分布的接触点至多只需要 $\frac{1}{2}d(d+1)+1$ 个！这赋予了 `Exp2` 仅依赖于维度 $d$ 而非动作数 $N$ 的特征值下界 $\lambda_{\min}(P_t) \ge \gamma/d$。
- **标量损失统一有界假设的几何意义（[p.68]）**：利用 John 椭球预白化把 $\text{Conv}(\mathcal{K})$ 装进欧氏单位球内（$\langle x,x\rangle \le 1$），从而将不同坐标尺度差异巨大的组合可行域统一规范化。

## 4. 边界条件、反例、局限性与常见误区

1. **常见误区一：认为 `Exp2` 已经高效可落地（[p.68-70]）**：虽然 `Exp2` 配合 John 探索给出了极佳的 $2\sqrt{3nd\ln N}$ 理论界（离散化连续集时为 $O(d\sqrt{n\ln n})$），但算法第 (5.1) 式仍需对集合 $\mathcal{K}$ 中所有 $N$ 个点计算归一化分母并求逆 $P_t$！对于组合集（$N=2^d$）或连续凸集，**必须改用 OMD / OSMB（下一块）并借助高效采样/凸规划才能落地**。
2. **Bandit 多分类的 $O(n^{2/3})$ 瓶颈来源（[p.62-64]）**：对比全信息感知器的 $O(\sqrt{n})$，Banditron 在一般不可分数据上退化为 $O(n^{2/3})$，源于“必须花 $\gamma$ 概率均匀猜测所有 $K$ 类标签”才能按 $1/p_{i,t} = K/\gamma$ 做无偏逆概率估计，使得方差 $\propto K/\gamma$ 与探索损耗 $\gamma n$ 只能折中于 $\gamma \asymp n^{-1/3}$。
3. **无偏梯度估计 $\tilde{\ell}_t = P_t^{-1}(x_t\otimes x_t)\ell_t$ 的前提条件**：严格要求动作集 $\mathcal{K}$ 张成全空间 $\mathbb{R}^d$ 且所有方向探索概率严格大于 $0$；若 $\mathcal{K}$ 位于低维子空间（例如流守恒约束下的路径集合），$P_t$ 必定奇异不可逆，必须先降维投影到其仿射/线性张成子空间上才能运行。

## 5. 精确原文位置锚点

- `[p.61-65]`（原论文 p.58-62）：Section 4.4 `Banditron` 算法框图、Theorem 4.7（Eq. $O(n^{2/3})$ 证明）与 Section 4.5 上下文文献综述。
- `[p.67-71]`（原论文 p.64-68）：Chapter 5 线性老虎机定义、Section 5.1 John 定理（Theorem 5.1）、协方差逆无偏估计、`Exp2`（Eq. 5.1）与 Theorem 5.2（$2\sqrt{3nd\ln N}$ 证明）。
- `[p.72]`（原论文 p.69）：Section 5.2 在线镜像下降（OMD）开篇及凸分析次梯度（Definition 5.1）、Legendre-Fenchel 共轭（Definition 5.2）与 Fenchel-Young 不等式。
