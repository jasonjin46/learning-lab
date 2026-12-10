# 精读笔记：Bubeck & Cesa-Bianchi (2012)《Regret Analysis of Stochastic and Nonstochastic Multi-armed Bandit Problems》第 6.1–7.1 章（单点反馈 $n^{3/4}$、随机黄金分割搜索与维数灾难，[p.97-108]）

> 对应分块：`public_sources_bubeck_cesa_bianchi_2012_bandits_8783a6/chunk_0009`（PDF `p.97-108` / 原论文第 94–105 页）

## 1. 本块核心论点与完整逻辑链

本块揭示了非线性老虎机中**信息反馈维度**与**函数结构假设**的深刻权衡：**1) 补全两点 OSGD 定理并立即对比“单点反馈（One-point bandit feedback）”——仅能测一个点的代价是梯度二阶矩按 $1/\delta^2$ 爆炸，使步长与平滑半径均衡后遗憾退化为 $O(n^{3/4})$；2) 在一维随机连续臂上（无凸性，仅单峰+双向 Lipschitz）构造随机黄金分割搜索 `SGS`，恢复 $\tilde{O}(\sqrt{n}\ln n)$；3) 概括一般非单峰 Lipschitz 老虎机面临的 $\Omega(n^{\frac{d+1}{d+2}})$ 维数灾难及自适应剖分破局，开启第 7 章全景变体（MDP 与 Restless Bandits）**。

1. **两点反馈到单点反馈的速率断裂（6.1 证毕 & 6.2 节，Theorem 6.2，[p.97-99]）**：
   - 在单点反馈下，只能观测 $\ell_t(\tilde{X}_t)$（$\tilde{X}_t=x_t+\delta S_t$），于是单点估计器只能取 $\tilde{g}_t(x_t)=\frac{d}{\delta}\ell_t(\tilde{X}_t)S_t$（Eq. 6.3）。
   - 虽然期望仍然精准等于平滑函数的梯度 $\nabla\hat{\ell}_t(x_t)$（Lemma 6.2），但没有了“两点相减消去常数偏移”的机制，只能依赖一致有界假设 $\|\ell_t\|_\infty \le L$ 得 $\|\tilde{g}_t\|\le \frac{dL}{\delta}$。
   - **四次方根权衡**：OSGD 上界含三项：$\frac{R^2}{\eta} + \frac{(dL)^2}{\delta^2}\eta n + \delta\left(3+\frac{R}{r}\right)Gn$。为压低方差需放大 $\delta$，为压低平滑偏置需缩小 $\delta$，联立解得最优 $\delta \asymp n^{-1/4},\ \eta \asymp n^{-3/4}$，得出 **$O(n^{3/4})$**（至今未知对于一般对抗凸损失单点反馈下能否改进至 $\sqrt{n}$！）。
2. **非凸单峰随机连续臂：`SGS` 算法（6.3 节，Lemma 6.4 & Theorem 6.3，[p.99-104]）**：
   - 连续臂 $x\in[0,1]$ 的均值损失 $\mu(x)$ 未必凸，仅假设在唯一最优点 $x^*$ 两侧单调（单峰 Unimodal），且满足上 Lipschitz（$C_H$）及远离 $x^*$ 区域的下斜率保证（$C_L$，Eq. 6.4：保证不能太平坦导致无法分辨哪边更优）。
   - **`SGS`（Stochastic Golden Search，Yu & Mannor 2011）**：以黄金分割比 $\phi=\frac{1+\sqrt{5}}{2}\approx 1.618$ 组织分阶段淘汰。在第 $s$ 阶段将区间收缩至 $\phi^{-s}$，四个锚点间距至少 $\phi^{-(s+3)}$，下斜率条件给出最小分辨间隙 $\Delta_s \ge \varepsilon_s = C_L \phi^{-(s+3)}$；每个锚点重复采样 $\frac{2}{\varepsilon_s^2}\ln(6n)$ 次，由 Hoeffding 界保证错删含 $x^*$ 区间的条件概率 $\le 1/n$（Lemma 6.4 累计失误概率 $\le s/n$）。
   - 因为每次阶段长度 $T_s \propto \phi^{2s}\ln n$ 指数翻倍、单轮遗憾 $\le C_H\phi^{-s}$ 指数减半，总阶段数 $S \le \frac{1}{2}\log_\phi(1+C_L^2 n)$，累加几何级数得总伪遗憾为 **$O(\frac{C_H}{C_L^2}\sqrt{n}\ln n)$**（注意对 $C_L$ 呈平方反比敏感！）。
3. **一般高维连续 Lipschitz 老虎机的维数灾难（6.4 节，[p.104-106]）**：
   - 若连单峰性都没有、仅假设一般 $d$ 维紧集上的 Lipschitz 均值收益，Minimax 遗憾下界为 $\Omega(n^{\frac{d+1}{d+2}})$——维数 $d$ 稍大便迅速逼近线性遗憾 $n$（维数灾难）。破局之道在于在局部最优点附近利用更高阶平滑度做自适应树剖分（`HOO` / `Zooming`，Bubeck et al. 2009b/2011c）重获 $\tilde{O}(\sqrt{n})$，或假设高斯过程先验（GP-UCB, Srinivas et al. 2010）。
4. **第 7 章变体空间与 MDP / Restless Bandits（7.1 节，[p.107-108]）**：
   - 勾勒“老虎机问题空间”五维坐标系：收益演化规律、函数结构、反馈结构、上下文结构、遗憾定义。随机多臂老虎机本质是**单状态 MDP**；进一步放宽到不被选中时状态也在暗中转移的 **Restless Bandits**（在遍历平稳假设下 UCB 仍可证对数遗憾）。

## 2. 涉及的全部数学公式、符号定义与成立前提/假设

| 公式 / 定理名称 | 数学表达式 | 符号定义 | 成立前提 / 假设 | 来源锚点 |
| :--- | :--- | :--- | :--- | :--- |
| 单点梯度估计（Eq. 6.3）与 OSGD 遗憾界（Theorem 6.2） | $\tilde{g}_t(x)=\frac{d}{\delta}\ell_t(x+\delta S)S$；$\bar{R}_n \le \frac{R^2}{\eta} + \frac{(dL)^2}{\delta^2}\eta n + \delta\left(3+\frac{R}{r}\right)Gn \le 4n^{3/4}\sqrt{RdL\left(3+\frac{R}{r}\right)G}$ | $\delta\propto n^{-1/4},\ \eta\propto n^{-3/4}$，$L=\sup\|\ell_t\|_\infty$ | $\ell_t$ 凸、可微、$G$-Lipschitz 且一致有界 $\|\ell_t\|_\infty\le L$；$r\mathbb{B}\subseteq\mathcal{K}\subseteq R\mathbb{B}$ | `[p.97-99]` |
| `SGS` 单峰下斜率与阶段误差引理（Eq. 6.4–6.6, Lemma 6.4） | $\|\mu(x)-\mu(x')\|\ge C_L\|x-x'\|$（在 $[0,x^*-1/C_L]$ 及 $[x^*+1/C_L,1]$ 上？注：原文 6.4 条件表述如此，证明中用于在 $x^*$ 同侧比较三点间距 $\phi^{-(s+3)}$）；取 $\varepsilon_s=C_L\phi^{-(s+3)}$ 得 $P(x^*\notin[x_{A,s},x_{C,s}])\le s/n$ | $\phi=\frac{1+\sqrt{5}}{2}\approx 1.618$，$T_s=\frac{8}{\varepsilon_s^2}\ln(6n)$ | $\mu:[0,1]\to[0,1]$ **单峰**（未必凸），满足全局 $C_H$-Lipschitz 及远离最优点区域的 $C_L$ 陡峭下界 | `[p.100-103]` |
| `SGS` 伪遗憾上界（Theorem 6.3, Eq. 6.7） | $\bar{R}_n \le \frac{C_H}{C_L^2}8\phi^6\ln(6n)\left(\frac{2\phi}{\phi-1}\sqrt{1+C_L^2 n} + \frac{1}{4}\log_\phi^2(1+C_L^2 n)\right)$ | $S\le\frac{1}{2}\log_\phi(1+C_L^2 n)$ 为阶段数上限 | 已知总轮数 $n$（用于设定 $T_s$ 中的 $\ln(6n)$ 置信度） | `[p.103-104]` |
| 一般 $d$ 维 Lipschitz 随机老虎机下界（6.4 节） | $\text{Minimax Regret} = \Omega\!\left(n^{\frac{d+1}{d+2}}\right)$ | $d$ 为连续动作空间维数 | 仅假设全局 Lipschitz 连续而无凸性或局部增长条件（维数灾难） | `[p.105]` |

## 3. 关键图表、实证/数值案例与具体数字

- **两点 vs 单点反馈数值差距直观**：取 $n=10^4$ 轮时，两点反馈速率 $\sqrt{n}=100$，而单点反馈 $n^{3/4}=1000$（慢整整 $10$ 倍）；当 $n=10^8$ 时差距拉大到 $10^4$ vs $10^6$（$100$ 倍）。
- **黄金分割搜索几何常数（Eq. 6.5，[p.101]）**：归一化区间 $[0,1]$ 上四点间距恒为 $\phi^{-2}\approx 0.382$、$\phi^{-3}\approx 0.236$、$\phi^{-2}\approx 0.382$，每阶段恰好淘汰 $\phi^{-2}\approx 38.2\%$ 的区间，保留 $\phi^{-1}\approx 61.8\%$。
- **原文第 99 页伪遗憾笔误提示**：6.3 节开篇伪遗憾公式误印为 $R_n=\sum \mu(x_t)-n\max_{x\in[0,1]}\mu(x)$（因为本节以**损失最小化**设定，$\mu(x^*)=\min$，所以正确减数应是 $n\min_{x\in[0,1]}\mu(x)$，第 103 页证明中已正确写成 $\mu(x^*)=\min$）。

## 4. 边界条件、反例、局限性与常见误区

1. **常见误区一：单峰设定下只要求上 Lipschitz $C_H$ 就够了（Eq. 6.4，[p.100]）**：如果 $\mu(x)$ 在最优解之外某个平台期极其平坦（$C_L\to 0$），随机采样极易把好坏两端弄混并**不可逆地误删含 $x^*$ 的区间**！`SGS` 的 $\frac{C_H}{C_L^2}\sqrt{n}\ln n$ 界直接依赖于下斜率常数 $C_L>0$（当 $C_L$ 很小时常数会按 $1/C_L^2$ 急剧恶化）；此外 Eq. 6.4 中写 $[0, x^*-1/C_L]$ 等实际隐含了在关键最优点之外必须有足够斜率（若 $C_L\le 1$ 该区间甚至可能为空，更标准的局部陡峭条件见 Bubeck et al. 2011c）。
2. **常见误区二：单点与两点反馈可随便互换（[p.97-99]）**：两点反馈必须满足“同一损失函数 $\ell_t$ 可重复查询两次”的仿真/平行实验条件；在真实单次交易或破坏性测试中，只能拿到单点值，算法设计与遗憾界立刻退化为 $O(n^{3/4})$（且该 $O(n^{3/4})$ 对一般凸损失是否是紧下界至今仍是公开难题）。
3. **非单峰连续空间如果不做局部自适应剖分，均匀网格必然遭受 $n^{\frac{d+1}{d+2}}$ 灾难（6.4 节，[p.105]）**：静态网格把太多样本浪费在次优大片区域，必须如 `HOO` 或 `Zooming` 那样只对“上置信界依然具有竞争力”的区域不断细化加密网格。

## 5. 精确原文位置锚点

- `[p.97]`（原论文 p.94）：Theorem 6.1 两点反馈 OSGD 完整证明。
- `[p.97-99]`（原论文 p.94-96）：Section 6.2 单点反馈梯度估计 Eq. (6.3) 与 Theorem 6.2（$O(n^{3/4})$ 证明）。
- `[p.99-104]`（原论文 p.96-101）：Section 6.3 非线性随机老虎机、黄金分割 `SGS` 算法框图、Eq. (6.4)–(6.5)、Lemma 6.4 与 Theorem 6.3（Eq. 6.7）。
- `[p.104-106]`（原论文 p.101-103）：Section 6.4 非线性文献综述（$n^{\frac{d+1}{d+2}}$ 维数灾难、`HOO` 自适应树剖分、中心点零阶凸优化、Haystack 维与 GP 老虎机）。
- `[p.107-108]`（原论文 p.104-105）：Chapter 7 五维老虎机空间框架与 Section 7.1 MDP / Restless Bandits 引入。
