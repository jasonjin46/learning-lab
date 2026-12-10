# 精读笔记：Bubeck & Cesa-Bianchi (2012)《Regret Analysis of Stochastic and Nonstochastic Multi-armed Bandit Problems》第 5.2–5.5 章（OMD、OSMD 与组合半老虎机去对数界，[p.73-84]）

> 对应分块：`public_sources_bubeck_cesa_bianchi_2012_bandits_8783a6/chunk_0007`（PDF `p.73-84` / 原论文第 70–81 页）

## 1. 本块核心论点与完整逻辑链

本块是第 5 章线性与组合老虎机的核心算法理论：**1) 建立基于 Legendre 函数与 Bregman 散度的 Online Mirror Descent (OMD) 统一框架与对偶遗憾界；2) 推广至仅观测随机梯度估计的 Online Stochastic Mirror Descent (OSMD)；3) 将 OSMD 落地到组合优化半老虎机（Semi-Bandit Feedback），不仅导出负熵 $O(\sqrt{mdn\ln(d/m)})$ 界，更通过一般 $0$-势函数 $F_\psi$（特别取 $\psi(x)=(-x)^{-q}$）彻底消除对数因子，收获紧的 $2\sqrt{2mdn}$ 界（在 $m=1$ 时直接统一并改进了第 3 章的对抗 MAB 上界！）**。

1. **OMD 几何机制与两大遗憾界（5.2 节，Theorem 5.3–5.4，[p.73-77]）**：
   - **Legendre 函数与 Bregman 散度（Definition 5.3）**：要求 $F$ 在开凸域 $\mathcal{D}$ 严格凸且可微、边界梯度发散至 $+\infty$。定义 $D_F(x,y)=F(x)-F(y)-(x-y)^\top\nabla F(y)$。关键对偶定理（Lemma 5.1）给出 $(\nabla F)^{-1}=\nabla F^*$ 且 $D_F(x,y)=D_{F^*}(\nabla F(y), \nabla F(x))$；广义勾股不等式（Lemma 5.2）保证 Bregman 投影满足 $D_F(y,x)\ge D_F(y,z)+D_F(z,x)$。
   - **OMD 三步迭代**：(1) 决策 $x_t$；(2) 利用 $\nabla F$ 映射到对偶空间做梯度步 $\nabla F(w_{t+1})=\nabla F(x_t)-\eta\nabla\ell_t(x_t)$；(3) 用 Bregman 散度投影回 $\mathcal{K}$。利用单步三点恒等式 + 广义勾股消项，立刻证明总遗憾由初始散度项 $\frac{F(x)-F(x_1)}{\eta}$ 与对偶散度漂移和 $\frac{1}{\eta}\sum D_{F^*}(\nabla F(x_t)-\eta\nabla\ell_t(x_t), \nabla F(x_t))$ 控制（Theorem 5.3）。若 $F$ 非 Legendre 但有效定义域恰好为 $\mathcal{K}$（Theorem 5.4），免去投影并直接由 Fenchel-Young 得出同类界。
   - **统摄经典算法**：在单纯形上取负熵 $F(x)=\sum x_i\ln x_i - \sum x_i$ 即还原指数加权；在欧氏集取 $F(x)=\frac{1}{2}\|x\|_2^2$ 即还原标准在线梯度下降（OGD）。
2. **OSMD 与 Bandit 扰动偏差分离（5.3 节，Theorem 5.5，[p.77-79]）**：
   - 在仅看局部函数值而无真梯度 $\nabla\ell_t(x_t)$ 时，令算法实际游玩一个随机扰动点 $\tilde{x}_t$ 并构造条件无偏梯度估计 $\mathbb{E}[\tilde{g}_t\mid x_t]=\nabla\ell_t(x_t)$。
   - 此时 `Exp2` 恰好等价于在 $|\mathcal{K}|$ 维单纯形上跑带负熵的 OSMD。Theorem 5.5 干净地把伪遗憾拆成三项：OMD 势能项 + 对偶方差项 + **扰动偏差项 $\sum\mathbb{E}[\|x_t-\tilde{x}_t\|\,\|\tilde{g}_t\|_*]$**（对于线性损失，此项进一步缩减为 $\sum\mathbb{E}[\|x_t-\mathbb{E}[\tilde{x}_t\mid x_t]\|\,\|\tilde{g}_t\|_*]$——若扰动无偏则该项直接归零！）。
3. **在线组合半老虎机（5.4 节，Theorem 5.6–5.7，[p.79-84]）**：
   - 动作集 $\mathcal{C}\subseteq\{0,1\}^d$ 且每动作固定选 $m$ 个元素（如选 $m$ 个推荐位或定长路径），在**半老虎机反馈（semi-bandit）**下，选中 $v_t\in\mathcal{C}$ 后观测到**每个激活坐标的个体损失** $\ell_t(i)v_t(i)$。
   - **无额外扰动的巧妙技巧**：将 $x_t\in\text{Conv}(\mathcal{C})$ 分解为 $\mathcal{C}$ 上某分布 $p_t$ 的期望，直接按 $p_t$ 抽取 $\tilde{x}_t=v_t$ 满足 $\mathbb{E}[v_t\mid x_t]=x_t$（扰动偏差为零！），再用 $\tilde{\ell}_t(i)=\frac{\ell_t(i)v_t(i)}{x_t(i)}$ 构造无偏向量估计，其二阶加权方差 $\sum_{i=1}^d x_t(i)\mathbb{E}[\tilde{\ell}_t(i)^2\mid x_t] \le d$（若用负熵，Theorem 5.6 得 $\sqrt{2mdn\ln(d/m)}$）。
   - **势能一般化去对数（Theorem 5.7）**：构造基于 $0$-势函数 $\psi$ 的可分 Legendre 函数 $F_\psi(x)=\sum \int_0^{x_i}\psi^{-1}(s)ds$（Lemma 5.3 给出对偶 Bregman 散度的二阶泰勒紧界）。选幂势 $\psi(x)=(-x)^{-q}\ (q=2)$ 时，结合 Hölder 不等式得 $F(x)-F(x_1)\le 2\sqrt{md}$，最终彻底消除 $\ln(d/m)$ 因子，达到 **$2\sqrt{2mdn}$**！

## 2. 涉及的全部数学公式、符号定义与成立前提/假设

| 公式 / 定理名称 | 数学表达式 | 符号定义 | 成立前提 / 假设 | 来源锚点 |
| :--- | :--- | :--- | :--- | :--- |
| Bregman 散度与对偶等式（Lemma 5.1–5.2） | $D_F(x,y)=F(x)-F(y)-(x-y)^\top\nabla F(y) = D_{F^*}(\nabla F(y),\nabla F(x))$；投影满足 $D_F(y,x)\ge D_F(y,z)+D_F(z,x)$ | $F$ 为 $\mathcal{D}$ 上 Legendre 函数，$z=\arg\min_{y\in\mathcal{K}}D_F(y,x)$ | $F$ 在开凸域 $\mathcal{D}$ 严格凸可微且边界梯度趋无穷；$\mathcal{K}\cap\mathcal{D}\neq\emptyset$ 闭凸 | `[p.73-74]` |
| OMD 一般遗憾上界（Theorem 5.3） | $\sum_{t=1}^n(\ell_t(x_t)-\ell_t(x)) \le \frac{F(x)-F(x_1)}{\eta} + \frac{1}{\eta}\sum_{t=1}^n D_{F^*}(\nabla F(x_t)-\eta\nabla\ell_t(x_t), \nabla F(x_t))$ | $\eta>0$ 为步长，$x_1=\arg\min_{\mathcal{K}}F$ | 一致性条件 $\nabla F(x)-\eta\nabla\ell(x)\in\mathcal{D}^*,\ \forall(x,\ell)\in(\mathcal{K}\cap\mathcal{D})\times\mathcal{L}$ | `[p.74-75]` |
| OSMD 伪遗憾分解（Theorem 5.5） | 线性损失下：$\bar{R}_n \le \frac{\sup F - F(x_1)}{\eta} + \frac{1}{\eta}\sum_{t=1}^n \mathbb{E}[D_{F^*}(\nabla F(x_t)-\eta\tilde{g}_t,\nabla F(x_t))] + \sum_{t=1}^n \mathbb{E}[\|x_t-\mathbb{E}[\tilde{x}_t\mid x_t]\|\|\tilde{g}_t\|_*]$ | $\tilde{x}_t$ 为随机扰动实际动作，$\tilde{g}_t$ 为条件无偏梯度估计 | $\mathbb{E}[\tilde{g}_t\mid x_t]=\nabla\ell_t(x_t)$ 且满足一致性条件 (5.3) | `[p.78-79]` |
| 组合半老虎机无偏损失（Eq. 5.5）与负熵界（Theorem 5.6） | $\tilde{\ell}_t(i)=\frac{\ell_t(i)v_t(i)}{x_t(i)}$；$\bar{R}_n \le \frac{m}{\eta}\ln\frac{d}{m}+\frac{\eta}{2}nd \implies \bar{R}_n \le \sqrt{2mdn\ln\frac{d}{m}}$ | $\mathcal{C}\subseteq\{0,1\}^d,\ \|v\|_1=m,\ \ell_t\in[0,1]^d$ | 半老虎机反馈（观测所有 $v_t(i)=1$ 处的 $\ell_t(i)$）；需能在 $\text{Conv}(\mathcal{C})$ 上采样实现期望 $x_t$ | `[p.80-82]` |
| $0$-势函数 OSMD 与去对数最优界（Theorem 5.7） | $\bar{R}_n \le \frac{\sup F_\psi-F_\psi(x_1)}{\eta} + \frac{\eta}{2}\sum_{t=1}^n\sum_{i=1}^d \mathbb{E}\!\left[\frac{\tilde{\ell}_t(i)^2}{(\psi^{-1})'(x_t(i))}\right]$；取 $\psi(x)=(-x)^{-2}$ 得 $\bar{R}_n \le 2\sqrt{2mdn}$ | $F_\psi(x)=\sum_{i=1}^d \int_0^{x_i}\psi^{-1}(s)ds$；$\psi$ 为 $0$-势函数 | 非负损失估计 $\tilde{\ell}_t\ge 0$ 确保 $\nabla F_\psi(x_t)-\eta\tilde{\ell}_t \in (-\infty,a)^d=\mathcal{D}^*$ | `[p.82-84]` |

## 3. 关键图表、实证/数值案例与具体数字

- **半老虎机特例化（[p.80, 83]）**：取 $m=1,\ \mathcal{C}=\{e_1,\dots,e_d\}$ 时，在线组合优化精确退化回第 3 章的 $K=d$ 臂对抗老虎机！此时 Theorem 5.6 还原了 $\sqrt{2dn\ln d}$（即 Exp3 界），而 Theorem 5.7 取 $\psi(x)=(-x)^{-2}$ 直接给出 **$2\sqrt{2dn}$**——一举从镜面下降视角重构并证明了第 3.4.1 节提及的去对数 INF 算法！
- **两种反馈强度对最优幂次的影响**：在常规组合优化中（$K=m\text{-subset}$），用负熵需要多付 $\sqrt{\ln(d/m)}$；而用 $q=2$ 的平方根正则化器 $F(x)=-2\sum\sqrt{x_i}$ 可彻底消除对数因子。

## 4. 边界条件、反例、局限性与常见误区

1. **常见误区一：认为拿到 $x_t \in \text{Conv}(\mathcal{C})$ 后总能免费采样出 $v_t\in\mathcal{C}$ 满足 $\mathbb{E}[v_t]=x_t$（[p.74, 80]）**：虽然 Carathéodory 定理保证任意凸组合点可写成不超过 $d+1$ 个顶点的分布，但若 $\mathcal{C}$ 由指数多约束刻画（例如一般组合结构或匹配），**Bregman 投影第 (3)/(4) 步及凸分解采样本身可能极其耗时甚至 NP-难**。只有对特殊多面体（如 $m$-子集截断单纯形、生成树、流多面体），才存在多项式时间算法（见 Koolen et al. 2010）。
2. **常见误区二：把半老虎机（Semi-bandit）混同于纯 Bandit 反馈（[p.80]）**：如果路径规划中你只知道整条路径的总耗时 $\sum v_t(i)\ell_t(i)$（纯 Bandit 反馈），而看不到路径上**每条边的单独耗时** $\ell_t(i)v_t(i)$，那么公式 (5.5) 的坐标级估计 $\tilde{\ell}_t(i)$ 完全不可用！纯 Bandit 组合优化必须退回如 `Exp2` 等高维协方差逆估计，其下界也会从 $\sqrt{dn}$（半老虎机当 $m\approx d$ 时，更精确为下一块指出的 $d\sqrt{n}$ vs $d^{3/2}\sqrt{n}$）恶化半个或一个维度幂次。
3. **一致性条件 (5.3) 与 $0$-势函数符号依赖（[p.74, 84]）**：Theorem 5.7 之所以能自动满足 $\nabla F_\psi(x_t)-\eta\tilde{\ell}_t \in \mathcal{D}^*=(-\infty,a)^d$，绝对依赖于损失估计**非负**（$\tilde{\ell}_t\ge 0$）；如果将协议改成允许正负有界收益（未平移为非负损失），梯度步可能会冲出对偶空间 $\mathcal{D}^*$！

## 5. 精确原文位置锚点

- `[p.73-77]`（原论文 p.70-74）：Section 5.2 Definition 5.3（Legendre 函数与 Bregman 散度）、Lemma 5.1–5.2、OMD 算法框图、Theorem 5.3–5.4。
- `[p.77-79]`（原论文 p.74-76）：Section 5.3 OSMD 算法框图、Exp2 与负熵 OSMD 等价性说明、Theorem 5.5。
- `[p.79-84]`（原论文 p.76-81）：Section 5.4 在线组合半老虎机定义、无偏估计 (5.5)、Theorem 5.6（负熵 OSMD）、Definition 5.4（$\omega$-势函数）、Lemma 5.3 与 Theorem 5.7（$2\sqrt{2mdn}$ 去对数界）。
- `[p.84]`（原论文 p.81）：Section 5.5 欧氏球改良 Bandit 界引入。
