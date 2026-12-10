# 精读笔记：Bubeck & Cesa-Bianchi (2012)《Regret Analysis of Stochastic and Nonstochastic Multi-armed Bandit Problems》第 5.5–6.1 章（欧氏球 $\sqrt{dn\ln n}$、线性下界与两点反馈非线性老虎机，[p.85-96]）

> 对应分块：`public_sources_bubeck_cesa_bianchi_2012_bandits_8783a6/chunk_0008`（PDF `p.85-96` / 原论文第 82–93 页）

## 1. 本块核心论点与完整逻辑链

本块先完成第 5 章线性老虎机的几何突破与全局下界图谱：**1) 在欧氏单位球 $\mathcal{K}=\mathbb{B}_2^d$ 上，利用自协调风格的对数壁垒函数 $F(x)=-\ln(1-\|x\|)-\|x\|$ 配合球面/坐标轴无偏扰动，将纯 Bandit 反馈遗憾从一般凸集的 $d\sqrt{n}$ 压低半个维度幂次至 $O(\sqrt{dn\ln n})$**；随后总结线性/组合优化在全信息、半老虎机与纯 Bandit 三种反馈下的精确上下界梯度。接着开启 **第 6 章 非线性老虎机（Nonlinear Bandits）**，针对任意光滑凸 Lipschitz 损失函数，率先突破性地提出**两点 Bandit 反馈（Two-points bandit feedback）**——通过微球面随机有限差分结合散度定理，构建“平滑损失函数”的无偏梯度估计，并在收缩集合 $(1-\delta/r)\mathcal{K}$ 上由 OSGD 取得令人惊叹的 $O(RGd\sqrt{n})$ 遗憾界！

1. **欧氏球 $\sqrt{dn\ln n}$ 的几何与壁垒函数技巧（5.5 节，Theorem 5.8，[p.85-87]）**：
   - 动作集为欧氏单位球 $\mathcal{K}=\{x\in\mathbb{R}^d:\|x\|\le 1\}$。由于一般凸集最坏遗憾达 $d\sqrt{n}$（如超立方体 $[-1,1]^d$），为何球面可以快 $\sqrt{d}$ 倍？
   - **巧妙无偏扰动与估计（Eq. 5.7）**：在收缩球 $(1-\gamma)\mathcal{K}$ 内部点 $x_t$ 处，以概率 $\|x_t\|$ 选单位球面点 $x_t/\|x_t\|$，以概率 $1-\|x_t\|$ 选随机符号坐标轴 $\varepsilon_t e_{I_t}$。此时 $\mathbb{E}[\tilde{x}_t\mid x_t]=x_t$，且构造梯度估计 $\tilde{\ell}_t = d(1-\xi_t)\frac{\tilde{x}_t^\top \ell_t}{1-\|x_t\|}\tilde{x}_t$ 恰好满足无偏性 $\mathbb{E}[\tilde{\ell}_t\mid x_t]=\ell_t$（此处原文第 85 页把 $\ell_t$ 笔误印成 $x_t$）。
   - **壁垒抵消边界爆炸**：虽然分母含有 $1-\|x_t\|$（靠边界时方差膨胀），但精心选用 Legendre 函数 $F(x)=-\ln(1-\|x\|)-\|x\|$，其对偶空间 Hessian 逆因子满足 $\frac{1}{1+\|\nabla F(x_t)\|} = 1 - \|x_t\|$（Eq. 5.11）！该因子**精确抵消**了梯度估计二阶矩 $\mathbb{E}[\|\tilde{\ell}_t\|^2] \propto \frac{d}{1-\|x_t\|}$ 中的分母 $1-\|x_t\|$，直接算出 $\mathbb{E}[(1-\|x_t\|)\|\tilde{\ell}_t\|^2] \le d$，从而在 $\gamma=n^{-1/2}$ 时收获 $3\sqrt{dn\ln n}$！
2. **线性与组合 Bandit 上下界全景图（5.6 节，[p.87-90]）**：
   - 超立方体 $\mathcal{K}=[-1,1]^d$（全信息 $\Omega(\sqrt{dn})$ vs Bandit $\Omega(d\sqrt{n})$，`Exp2`+John 均已匹配）；
   - 组合子集 $\mathcal{K}\subseteq\{0,1\}^d,\ \mathcal{L}=[0,1]^d$（全信息/半老虎机下界 $\Omega(d\sqrt{n})$，OSMD 负熵匹配；纯 Bandit 下界 $\Omega(d^{3/2}\sqrt{n})$，而目前最好的 `Exp2` 仅达 $O(d^2\sqrt{n})$ 且已证明次优！）。
3. **第 6 章 非线性凸损失与两点反馈梯度估计（6.1 节，[p.91-96]）**：
   - 若损失 $\ell_t$ 是非线性的凸 Lipschitz 函数，全局扰动不再给出有效梯度，必须做**局部微小扰动**。
   - **两点随机有限差分（Eq. 6.1）**：在单位球面 $S$ 上均匀采样方向 $S_t$，查询 $X_t^\pm = x_t \pm \delta S_t$ 两点的函数值并随机制胜选一点作为实际游玩点，定义 $\tilde{g}_t(x_t) = \frac{d}{2\delta}(\ell_t(X_t^+)-\ell_t(X_t^-))S_t$。
   - **斯托克斯/散度定理（Lemma 6.1–6.2）**：虽然 $\tilde{g}_t$ 并非原函数 $\ell_t$ 的无偏梯度，但它**精确等于球体积平滑版本 $\hat{\ell}_t(x)=\mathbb{E}[\ell_t(x+\delta B)]$ 的无偏梯度**（球面平均斜率 $\equiv$ 球内平均的梯度！）。
   - **三项均衡（Lemma 6.3 & Theorem 6.1）**：因为 $\ell_t$ 满足 $G$-Lipschitz 条件，平滑误差 $|\ell_t-\hat{\ell}_t|\le \delta G$，且两差分估计的范数**独立于 $\delta$** 被直接卡死在 $\|\tilde{g}_t(x)\|\le Gd$（因为分子是 $2\delta G$ 量级，与分母 $2\delta$ 彻底约分抵消！）。收缩集 $(1-\delta/r)\mathcal{K}$ 确保扰动点不出界，最终让 $\delta \to 0$ 后直接在 OSGD 下得到 **$2RGd\sqrt{n}$** 的 $O(\sqrt{n})$ 最优阶！

## 2. 涉及的全部数学公式、符号定义与成立前提/假设

| 公式 / 定理名称 | 数学表达式 | 符号定义 | 成立前提 / 假设 | 来源锚点 |
| :--- | :--- | :--- | :--- | :--- |
| 欧氏球无偏估计与壁垒函数（Eq. 5.7, 5.10–5.11） | $\tilde{\ell}_t = d(1-\xi_t)\frac{\tilde{x}_t^\top \ell_t}{1-\|x_t\|}\tilde{x}_t$；$F(x)=-\ln(1-\|x\|)-\|x\|,\ \nabla F(x)=\frac{x}{1-\|x\|},\ \frac{1}{1+\|\nabla F(x)\|}=1-\|x\|$ | $\xi_t\sim\text{Bern}(\|x_t\|)$，$I_t\sim U(\{1..d\})$，$\varepsilon_t\sim U(\{\pm 1\})$ | $\mathcal{K}=\mathcal{L}=\mathbb{B}_2^d$（欧氏单位球），在收缩球 $(1-\gamma)\mathcal{K}$ 上运行 | `[p.85-86]` |
| 欧氏球 OSMD 伪遗憾（Theorem 5.8, Eq. 5.8–5.9） | $\bar{R}_n \le \gamma n + \frac{\ln \gamma^{-1}}{\eta} + \eta\sum_{t=1}^n \mathbb{E}[(1-\|x_t\|)\|\tilde{\ell}_t\|^2] \le 3\sqrt{dn\ln n}$ | $\gamma=n^{-1/2},\ \eta=\sqrt{\frac{\ln n}{2nd}}$ | 需满足 $\eta d \le \frac{1}{2}$（使得 $\frac{\|u\|-\|v\|}{1+\|v\|}\ge -\frac{1}{2}$ 从而可用 $\ln(1+x)\ge x-x^2$） | `[p.85-87]` |
| 线性/组合下界对比（5.6.1 节） | 超立方体 $[-1,1]^d$：全信息 $\Omega(\sqrt{dn})$，Bandit $\Omega(d\sqrt{n})$；组合 $\{0,1\}^d$：全信息/半老虎机 $\Omega(d\sqrt{n})$，Bandit $\Omega(d^{3/2}\sqrt{n})$ | $d$ 为空间维数，$n$ 为轮数 | 标量损失有界 $\|x^\top\ell\|\le 1$（超立方体）或 $\mathcal{L}=[0,1]^d$（组合） | `[p.89-90]` |
| 两点平滑梯度估计（Eq. 6.1 & Lemma 6.2） | $\tilde{g}_t(x_t)=\frac{d}{2\delta}(\ell_t(X_t^+)-\ell_t(X_t^-))S_t$；$\mathbb{E}[\tilde{g}_t(x)] = \nabla\mathbb{E}[\ell_t(x+\delta B)] = \nabla\hat{\ell}_t(x)$ | $X_t^\pm = x_t\pm \delta S_t$，$S_t\sim U(\mathbb{S}^{d-1})$，$B\sim U(\mathbb{B}_2^d)$ | $\ell_t$ 连续可微且凸；满足 $\|\tilde{g}_t(x)\|\le Gd$（由 $G$-Lipschitz 消去分母 $\delta$！） | `[p.93-96]` |
| 两点反馈 OSGD 遗憾界（Theorem 6.1） | $\bar{R}_n \le \frac{R^2}{\eta} + \eta(Gd)^2 n + \delta(3+\frac{R}{r})Gn \xrightarrow{\eta=\frac{R}{Gd\sqrt{n}},\ \delta\to 0} 2RGd\sqrt{n}$ | $r\mathbb{B}\subseteq \mathcal{K}\subseteq R\mathbb{B}$，$G$ 为 Lipschitz 常数 | 允许**每轮查询同一 $\ell_t$ 在两个邻近点的值**；集合须有内球半径 $r>0$ 保证可内缩 | `[p.96]` |

## 3. 关键图表、实证/数值案例与具体数字

- **欧氏球遗憾抵消奇迹（[p.87]）**：在 $\mathcal{K}=\mathbb{B}_2^d$ 上，如果直接用传统均方正则化 $F(x)=\frac{1}{2}\|x\|^2$ 配合均匀球扰动，接近球边时方差 $1/(1-\|x\|)$ 无法消除；而改用对数壁垒 $F(x)=-\ln(1-\|x\|)-\|x\|$ 后，$D_{F^*}$ 恰好自带 $(1-\|x_t\|)$ 因子，与梯度二阶矩的 $\frac{1}{1-\|x_t\|}$ 精确约分为 $d\|\ell_t\|^2 \le d$，把遗憾直接降到 $3\sqrt{dn\ln n}$。
- **两点反馈 vs 一点反馈的分水岭（[p.92, 96]）**：当只问**一点**时（下一块 6.2 节），单点函数值估计范数 $\|\tilde{g}_t\|$ 被 $\frac{d}{\delta}$ 撑爆（无法利用 Lipschitz 消去分母 $\delta$），导致 $\delta$ 无法令其趋近 $0$，遗憾暴涨至 $O(n^{3/4})$；而只要允许在同一时间步 $t$ 在同一点附近**多测一个对偶点**（Two-points feedback），Lipschitz 条件立即让分子相差 $\le 2\delta G$ 与分母 $2\delta$ 完美抵消，$\delta\to 0$ 无痛恢复 $O(\sqrt{n})$！

## 4. 边界条件、反例、局限性与常见误区

1. **两点反馈（Two-points feedback）的强物理前提（[p.92-93]）**：两点算法要求**可以在同一轮损失函数 $\ell_t$ 尚未变化时查询两个点的函数值**（例如离线仿真器、A/B 平行对照或批处理模拟）。在真正一去不复返的在线交互（如针对单次到达用户的推荐或单笔交易定价）中，你不可能对同一个用户同时试两个动作并退回重测——此时只能使用下一块仅得 $O(n^{3/4})$ 的**单点反馈（One-point feedback）**！
2. **内球半径 $r>0$ 假设的几何边界（Theorem 6.1，[p.96]）**：算法要求 $r\mathbb{B}\subseteq \mathcal{K} \subseteq R\mathbb{B}$。若 $\mathcal{K}$ 是高维空间中扁平的仿射子集（例如概率单纯形或低维流形，$r=0$），直接做全维球面扰动 $x_t\pm \delta S_t$ 会立刻跑出可行域 $\mathcal{K}$，必须先做降维/仿射坐标变换使内球半径 $r>0$ 严格成立。
3. **第 85 页原文排版笔误提示**：Theorem 5.8 前文中 $\mathbb{E}[\tilde{\ell}_t\mid x_t] = x_t$ 系笔误，应为 $\mathbb{E}[\tilde{\ell}_t\mid x_t] = \ell_t$（第 87 页证明正确使用了该无偏性）；另外第 96 页 Theorem 6.1 末尾 $\eta = \frac{R}{GD\sqrt{n}}$ 中的大写 $D$ 系 $d$ 的排版笔误。

## 5. 精确原文位置锚点

- `[p.85-87]`（原论文 p.82-84）：Section 5.5 欧氏单位球随机扰动、估计 Eq. (5.7) 与 Theorem 5.8（$3\sqrt{dn\ln n}$ 完整证明 Eq. 5.8–5.11）。
- `[p.87-90]`（原论文 p.84-87）：Section 5.6 线性/组合老虎机文献综述、5.6.1 下界总结（超立方体 vs 组合集合）、5.6.2–5.6.3 高概率与随机线性设定。
- `[p.91-96]`（原论文 p.88-93）：Chapter 6 非线性老虎机导论、Section 6.1 OSGD 框图、两点梯度估计 Eq. (6.1)、Lemma 6.1–6.3（散度定理平滑等价与 Lipschitz 误差控制）及 Theorem 6.1（$2RGd\sqrt{n}$）。
