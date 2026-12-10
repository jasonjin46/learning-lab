# 精读笔记：Bubeck & Cesa-Bianchi (2012)《Regret Analysis of Stochastic and Nonstochastic Multi-armed Bandit Problems》第 4.2–4.4 章（Exp4、随机上下文 VE 与多分类 Banditron，[p.49-60]）

> 对应分块：`public_sources_bubeck_cesa_bianchi_2012_bandits_8783a6/chunk_0005`（PDF `p.49-60` / 原论文第 46–57 页）

## 1. 本块核心论点与完整逻辑链

本块深入上下文老虎机（Contextual Bandits）与在线部分反馈分类的核心算法谱系：**1) `Exp4`（针对专家建议集合的对数级复杂度突破）；2) 在元特征集合家族上跑 `Exp4-over-S-Exp3` 的两层学习代价（$n^{2/3}$）；3) 随机上下文下的 `VE` 算法（利用 Sauer-Shelah 引理证明二分类 VC 维下 bandit 信息价格几乎为零）；4) 多分类 Bandit 感知器框架开启**。

1. **`Exp4`：用 $\sqrt{nK\ln N}$ 突破大量专家瓶颈（4.2 节，Theorem 4.2，[p.49-51]）**：
   - 若直接把 $N$ 个专家当成 $N$ 只臂跑 Exp3，遗憾为 $\sqrt{nN\ln N}$（随 $N$ 多项式爆炸）。`Exp4`（Figure 4.1）把观测到的单臂无偏估计 $\tilde{\ell}_{i,t} = \frac{\ell_{i,t}}{p_{i,t}}\mathbf{1}_{I_t=i}$ 反向投影给所有专家 $\tilde{y}_{j,t}=\mathbb{E}_{i\sim \xi_t^j}[\tilde{\ell}_{i,t}]$，再对专家分布 $q_t$ 做指数权重更新，最终按混合分布 $p_{i,t}=\mathbb{E}_{j\sim q_t}[\xi_{i,t}^j]$ 抽样出臂。
   - **核心二阶矩缩减（Eq. 4.6）**：虽然专家数 $N$ 极大，但由 Jensen 不等式，专家估计损失的二阶矩 $\mathbb{E}_{j\sim q_t}[\tilde{y}_{j,t}^2] \le \mathbb{E}_{i\sim p_t}[\tilde{\ell}_{i,t}^2] = \frac{\ell_{I_t,t}^2}{p_{I_t,t}}$，取期望后只等于**臂数 $K$** 而非专家数 $N$！从而即使面对指数级庞大的专家库，$N$ 也只以 $\sqrt{\ln N}$ 温和进入界中。
   - （注：原文 Theorem 4.2 Eq. (4.1)-(4.2) 印刷把公式中的 $\sqrt{2n K \ln N}$ 笔误印成了 $\sqrt{2n N \ln K}$，证明最后一步写明了 $\frac{\ln N}{\eta_n} + \frac{K}{2}\sum \eta_t$，实际应为 $\sqrt{2nK\ln N}$ 与 $2\sqrt{nK\ln N}$。）
2. **两层学习：`Exp4` 驱动学习中的 `S-Exp3` 专家（4.2.1 节，Theorem 4.3–4.5，[p.52-56]）**：
   - 当不知道哪套上下文划分集合 $\mathcal{S}_\theta\ (\theta\in\Theta)$ 最好时，不能假定专家策略静止不变，必须让每组专家自己就是一个 `S-Exp3` 学习器。
   - 难点在于实际选臂分布 $p_t$（由顶层 Exp4 生成）不同于单个专家 $\theta$ 自己建议的 $\xi_t^\theta$。Theorem 4.3 证明只要实际分布下界满足 $q_{t,i}\ge \varepsilon > 0$（靠在 Exp4 中混入 $\gamma/K$ 均匀探索保证，Theorem 4.4），顶层仍然可以把 Exp3 悔界控制在 $\sqrt{\frac{2n}{\varepsilon}\ln K}$。
   - 权衡混合参数 $\gamma \asymp n^{-1/3}$ 与内层估计方差 $1/\varepsilon = K/\gamma$，最终得到总遗憾 $O(n^{2/3} (\max|\mathcal{S}_\theta|K\ln K)^{1/3}\sqrt{\ln|\Theta|})$（Theorem 4.5）。
3. **随机上下文与“零信息代价”定理（4.3 节，`VE` 算法，Theorem 4.6，[p.56-59]）**：
   - 在 $(x_t, \ell_t)\sim D$ i.i.d. 抽样的二臂统计学习设置下，策略类 $\mathcal{F}$ 具有 VC 维 $d$。`VE`（VC dimension by Exponentiation）先用前 $n'$ 轮纯随机均匀探索收集点 $\{x_1,\dots,x_{n'}\}$，只在该样本上每个等价类保留一位代表构成有限核心集合 $\mathcal{F}'$（大小由 Sauer-Shelah 引理 $|\mathcal{F}'|\le (en'/d)^d$ 控制），后 $n-n'$ 轮在 $\mathcal{F}'$ 上跑 `Exp4.P`。
   - **随机置换对称性巧妙收尾**：利用样本 i.i.d. 置换不变性，$f'\in\mathcal{F}'$ 与真最优 $f^*$ 在后续 $n-n'$ 轮的不一致次数受控于 $\frac{n}{n'}(2d\ln\frac{en}{d}+\ln\frac{3}{\delta})$。均衡 $n'\asymp \sqrt{nd}$ 后总遗憾为 $O\!\left(\sqrt{n(d\ln\frac{en}{d}+\ln\frac{3}{\delta})}\right)$，每轮均摊 $\tilde{O}(\sqrt{d/n})$——与全观测监督学习的样本复杂度最优阶完全一致！
4. **多分类 Bandit 协议开启（4.4 节，[p.59-60]）**：
   - 学习器每轮只得知预测标签 $\hat{y}_t$ 是否命中真实标签 $y_t$（$\mathbf{1}_{\hat{y}_t\neq y_t}$），不获知正确类别是什么。给出全信息多分类感知器基于合页损失 $L_n(U)$ 的 $O(\sqrt{n})$ 错分界作为下一块 `Banditron` 的对比基准。

## 2. 涉及的全部数学公式、符号定义与成立前提/假设

| 公式 / 定理名称 | 数学表达式 | 符号定义 | 成立前提 / 假设 | 来源锚点 |
| :--- | :--- | :--- | :--- | :--- |
| `Exp4` 上下文伪遗憾（Theorem 4.2） | $\bar{R}_n^{\text{ctx}} \le \sqrt{2nK\ln N}$（定长 $\eta=\sqrt{\frac{2\ln N}{nK}}$）；Anytime $\le 2\sqrt{nK\ln N}$（注：原文 Eq. 4.1-4.2 存在 $K,N$ 字母印反笔误，证毕公式确为 $\frac{\ln N}{\eta_n}+\frac{K}{2}\sum\eta_t$） | $N$ 为专家数，$K$ 为臂数，$\xi_t^j$ 为专家 $j$ 给出的概率分布 | 专家建议可依赖过往随机选择实现；损失 $\ell_{i,t}\in[0,1]$ | `[p.49-51]` |
| `Exp4.P` 高概率上下文遗憾 | $R_n^{\text{ctx}} \le c\sqrt{nK\ln(N\delta^{-1})}$（概率 $\ge 1-\delta$） | $\delta\in(0,1)$ | 已知 $n$ 并与 Exp3.P 一样引入混合探索及偏置 | `[p.51]` |
| 外部抽样分布下 Exp3（Theorem 4.3） | $\max_k \mathbb{E}\!\left[\sum_{t=1}^n(\mathbb{E}_{i\sim p_t}\ell_{i,t}-\ell_{k,t})\right] \le \sqrt{\frac{2n}{\varepsilon}\ln K}$ | 实际选臂 $I_t\sim q_t$ 且 $q_{t,i}\ge \varepsilon > 0$ | 用 $\tilde{\ell}_{i,t}=\frac{\ell_{i,t}}{q_{i,t}}\mathbf{1}_{I_t=i}$ 构造无偏估计 | `[p.53-54]` |
| `Exp4` 含混合探索（Theorem 4.4）& `Exp4-over-S-Exp3`（Theorem 4.5） | $\bar{R}_n^{\text{ctx}}\le \frac{\gamma n}{2}+\frac{K\ln N}{\gamma}$；两层结构：$R_n^\Theta = O\!\left(n^{2/3}(\max_\theta\|\mathcal{S}_\theta\|K\ln K)^{1/3}\sqrt{\ln|\Theta|}\right)$ | $\gamma\in(0,1)$ 为均匀混合系数；$\Theta$ 为上下文特征空间索引集 | 选 $\gamma \asymp n^{-1/3}$ 平衡偏差与 $1/\varepsilon=K/\gamma$ 方差 | `[p.54-55]` |
| `VE` VC 维随机上下文遗憾（Theorem 4.6, Eq. 4.10） | $\sum_{t=1}^n \ell_{I_t,t} - n\inf_{f\in\mathcal{F}}\ell_D(f) \le c\sqrt{n\left(d\ln\frac{en}{d}+\ln\frac{3}{\delta}\right)}$（概率 $\ge 1-\delta$） | $K=2$ 臂，$d$ 为策略类 $\mathcal{F}$ 的 VC 维 | $(x_t,\ell_t)\sim D$ **独立同分布**抽样；Sauer-Shelah 引理 $|\mathcal{F}_n|\le (en/d)^d$ | `[p.57-59]` |
| 全信息多分类感知器错分界（4.4 节） | $\sum_{t=1}^n \mathbf{1}_{\hat{y}_t\neq y_t} \le \inf_U\left(L_n(U)+2\|U\|^2+\|U\|\sqrt{2n\bar{L}_n(U)}\right)$ | $U\in\mathbb{R}^{K\times d}$，$L_n(U)=\sum [1-(Ux_t)_{y_t}+\max_{i\neq y_t}(Ux_t)_i]_+$ | 特征归一化 $\|x_t\|=1$，全信息反馈每轮观测真标签 $y_t$ | `[p.60]` |

## 3. 关键图表、实证/数值案例与具体数字

- **Figure 4.1（[p.50]）**：完整展示 `Exp4` 无混合版本 6 步迭代循环：接收 $N$ 个专家建议 $\xi_t^j \to$ 混合出 $p_t \to$ 采样 $I_t$ 并逆概率构造臂损失 $\tilde{\ell}_{i,t} \to$ 内积投影构造专家损失 $\tilde{y}_{j,t} \to$ 指数更新 $q_{t+1}$。
- **Theorem 4.2 公式印刷勘误提示（[p.49-51]）**：第 49 页 Theorem 4.2 Eq. (4.1) 与 (4.2) 印作 $\sqrt{2nN\ln K}$ 与 $2\sqrt{nN\ln K}$，但紧邻前文文字（“of order $\sqrt{nK\ln N}$”）和第 51 页完整证明终式（$\frac{\log N}{\eta_n} + \frac{K}{2}\sum\eta_t$ 代入 $\eta=\sqrt{\frac{2\ln N}{nK}}$）都严格等于 $\sqrt{2nK\ln N}$ 与 $2\sqrt{nK\ln N}$。阅读与引用时必须识别此排版笔误！
- **`VE` 信息价格归零结论（[p.57]）**：在 i.i.d. 上下文中，哪怕学习器每轮只能看到所选 $1$ 个动作的损失（丢失了一半标签反馈），通过前 $n'\asymp\sqrt{nd}$ 轮纯探索压缩策略空间后再跑 Exp4.P，依然达到 $\tilde{O}(\sqrt{dn})$，渐近速率与全监督学习持平。

## 4. 边界条件、反例、局限性与常见误区

1. **常见误区一：认为 `Exp4` 在计算上也像遗憾界一样高效（[p.49-51]）**：虽然遗憾只按 $\sqrt{\ln N}$ 随专家数增长，但 `Exp4` 算法本身每轮都需要对**所有 $N$ 个专家**显式维护权重 $q_{j,t}$ 并做内积求期望——若专家数是指数级（如决策树或所有线性策略网格），遗憾界虽优但算法运行时间是指数级的（不可直接部署，需借助结构化参数化如线性老虎机或高效预言机）。
2. **速率从 $n^{1/2}$ 退化到 $n^{2/3}$ 的警钟（Theorem 4.5，[p.56]）**：当内层专家自身也在边学边探（非固定分布）、且外层依赖重要度采样探索下界 $\gamma/K$ 时，偏差 $\gamma n$ 与方差项 $\sqrt{n/\gamma}$ 均衡后必然退化为 $O(n^{2/3})$（同样机制也会出现在下一块 Banditron 与单点凸反馈中）。
3. **`VE` 算法对 i.i.d. 同分布的绝对依赖（[p.56-59]）**：`VE` 的证明核心依赖于“随机置换前 $n'$ 个样本与后 $n-n'$ 个样本同分布”。如果上下文 $x_t$ 是非平稳或对抗生成的（例如前 $n'$ 轮只出现白天的用户、后段全是夜晚用户），前 $n'$ 轮筛选出的等价类 $\mathcal{F}'$ 会遗漏关键区分样本，导致后续策略永久失效。

## 5. 精确原文位置锚点

- `[p.49-51]`（原论文 p.46-48）：Section 4.2 Figure 4.1 `Exp4`、Theorem 4.2（Eq. 4.1–4.6，含 $K,N$ 排版笔误辨正）及 `Exp4.P`。
- `[p.52-56]`（原论文 p.49-53）：Section 4.2.1 Theorem 4.3（外部探索分布下的 Exp3）、Theorem 4.4（带混合 Exp4）与 Theorem 4.5（$O(n^{2/3})$ 两层算法）。
- `[p.56-59]`（原论文 p.53-56）：Section 4.3 随机上下文模型、`VE` 算法与 Theorem 4.6（VC 维 $O(\sqrt{nd\ln n})$ 证明）。
- `[p.59-60]`（原论文 p.56-57）：Section 4.4 多分类 Bandit 协议开启与全信息感知器基线。
