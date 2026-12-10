# 精读笔记：Bubeck & Cesa-Bianchi (2012)《Regret Analysis of Stochastic and Nonstochastic Multi-armed Bandit Problems》第 3.3–4.2 章（Minimax 下界证明、INF/自适应变体与上下文老虎机，[p.37-48]）

> 对应分块：`public_sources_bubeck_cesa_bianchi_2012_bandits_8783a6/chunk_0004`（PDF `p.37-48` / 原论文第 34–45 页）

## 1. 本块核心论点与完整逻辑链

本块先完成对抗老虎机下界 $\Omega(\sqrt{nK})$ 的信息论核心证明，继而全景综述对抗老虎机的前沿变体（去对数 INF 算法、依赖总收益/变差的自适应界、切换遗憾、随机-对抗双优策略 SAO、图反馈与部分监控），并在第 4 章开启**上下文老虎机（Contextual Bandits）**，建立带离散上下文的 `S-Exp3` 与带专家建议的框架基础。

1. **Minimax $\Omega(\sqrt{nK})$ 下界五步证明（3.3 节续，Lemma 3.2，[p.37-40]）**：
   - **对抗实例构造**：基准环境 $P_0$ 让所有臂都是 $\text{Bernoulli}(\frac{1-\varepsilon}{2})$；第 $i$ 个环境 $P_i$ 仅把第 $i$ 臂均值微调为 $\frac{1+\varepsilon}{2}$。设唯一最优臂优势为 $\varepsilon \asymp \sqrt{K/n}$。
   - **随机化归约与 KL 链式法则**：先用 Fubini 定理固定随机算法比特化为确定性策略。令 $J_n$ 为按经验拉取比例 $q_{i,n}=T_i(n)/n$ 抽出的臂，平均遗憾等于 $\varepsilon n(1 - \frac{1}{K}\sum_i P_i(J_n=i))$。
   - 对 $P_i(J_n=i)$ 应用 Pinsker 不等式 $P_i(J_n=i)\le P_0(J_n=i)+\sqrt{\frac{1}{2}\text{KL}(P_0,P_i)}$，再通过 **KL 链式法则**将观测序列分布差异精准化简为 $\text{KL}(P_0^n, P_i^n) = \text{KL}\!\left(\frac{1-\varepsilon}{2},\frac{1+\varepsilon}{2}\right)\mathbb{E}_0[T_i(n)]$（因为只有拉到臂 $i$ 的轮次两国才有分布差异！）。最后用凹性 Cauchy-Schwarz（$\sum \sqrt{\mathbb{E}_0[T_i(n)]}\le \sqrt{K n}$）并优化 $\varepsilon$ 即证 $\frac{1}{20}\sqrt{nK}$。
2. **对抗老虎机五大前沿方向（3.4 节，[p.40-45]）**：
   - **消除 $\sqrt{\ln K}$ 因子（3.4.1）**：Audibert & Bubeck (2009, 2010) 用幂函数势能 $\psi(x)=(-\eta x)^{-q}\ (q>1)$ 取代指数函数提出 **INF** 算法（后被简化为 Mirror Descent），达到精确 minimax 最优 $O(\sqrt{nK})$；但注意到在自适应对手下能否消除期望遗憾里的 $\ln$ 仍是公开猜想。
   - **自适应与慢变环境界（3.4.2–3.4.3）**：若环境并不恶劣，可将遗憾压至 $\tilde{O}(\sqrt{K G_n^*})$（最优臂总收益越低/损失越少越好）或方差界 $\tilde{O}(\sqrt{\sum V_{i,n}})$（Hazan & Kale 2009）；若允许竞争对手最多切换 $S$ 次最佳臂（**Switching Regret**），则 Exp3.P 可达 $O(\sqrt{nKS\ln(nK/S)})$。
   - **随机与对抗通吃——SAO（3.4.4，[p.43]）**：直接跑 UCB 在特定确定性对抗序列上会遭遇 $\Omega(n)$ 线性崩溃！Bubeck & Slivkins (2012) 提出 **SAO**，同时满足随机环境下 $O(\frac{K}{\Delta}\log^2 n \log K)$ 与对抗环境下 $O(\sqrt{nK}\log^{3/2}n \log K)$，实现“不失一般性的安全自适应”。
   - **图反馈与部分监控（3.4.5，[p.43-45]）**：Label-efficient 仅可查询 $m$ 次损失时 minimax 界为 $n\sqrt{K/m}$；若臂之间存在反馈无向图 $G$（拉 $i$ 可见邻居 $N(i)$ 损失），遗憾由图独立数 $\alpha(G)$ 控制为 $\tilde{O}(\sqrt{\alpha(G)n})$（从 $\alpha=1$ 全信息到 $\alpha=K$ 老虎机连续插值）；更一般的 **Partial Monitoring**（如动态定价只看买或不买）仅能观测信号 $S_{I_t,t}$。
3. **第 4 章 上下文老虎机起步（4.1–4.2 节，[p.46-48]）**：
   - 个性化新闻推荐（Li et al. 2010）中每轮伴随上下文 $s_t \in \mathcal{S}$，目标是竞争最优策略映射 $g:\mathcal{S}\to\{1,\dots,K\}$。
   - **独立上下文基线 `S-Exp3`（Theorem 4.1）**：为每个上下文 $s\in\mathcal{S}$ 独立维护一个 `Exp3` 实例，由 Jensen 不等式与 $\sum_s n_s = n$ 立得伪遗憾上界 $\sqrt{2n|\mathcal{S}|K\ln K}$（匹配下界 $\Omega(\sqrt{n|\mathcal{S}|K})$）。当上下文空间巨大或连续时，必须引入结构化策略类（专家集合 $\xi_t^1,\dots,\xi_t^N$）在策略间共享信息（4.2 节）。

## 2. 涉及的全部数学公式、符号定义与成立前提/假设

| 公式 / 定理名称 | 数学表达式 | 符号定义 | 成立前提 / 假设 | 来源锚点 |
| :--- | :--- | :--- | :--- | :--- |
| KL 散度下界核心引理（Lemma 3.2） | $\max_i \mathbb{E}_i\!\left[\sum_{t=1}^n (Y_{i,t}-Y_{I_t,t})\right] \ge n\varepsilon\left(1-\frac{1}{K}-\sqrt{\varepsilon\ln\frac{1+\varepsilon}{1-\varepsilon}}\sqrt{\frac{n}{2K}}\right)$ | $\varepsilon\in[0,1)$；$P_i$ 下臂 $i$ 均值 $\frac{1+\varepsilon}{2}$，其余 $\frac{1-\varepsilon}{2}$ | 关键恒等式：$\text{KL}(P_0^n, P_i^n)=\text{KL}\!\left(\frac{1-\varepsilon}{2},\frac{1+\varepsilon}{2}\right)\mathbb{E}_0[T_i(n)]$ | `[p.37-39]` |
| INF 隐式归一化势函数（3.4.1） | $p_{i,t+1} = \psi(C_t - \tilde{L}_{i,t}),\quad \psi(x)=(-\eta x)^{-q}\ (q>1)$ | $C_t$ 为隐式归一化常数使 $\sum_i p_{i,t+1}=1$ | 有限 $K$ 臂对抗设定，可消除 $\sqrt{\ln K}$ 达 $\Theta(\sqrt{nK})$ | `[p.40-41]` |
| 切换遗憾与变差自适应界（3.4.2–3.4.3） | 切换遗憾：$O(\sqrt{nKS\ln(nK/S)})$；变差界：$\tilde{O}\!\left(\sqrt{\sum_{i=1}^K V_{i,n}}\right)$ | $S$ 为最佳臂允许切换次数；$V_{i,n}=\sum_{t=1}^n (\ell_{i,t}-\bar{\ell}_i)^2$ | 切换遗憾针对至多 $S$ 次切换的策略类（更适合非平稳环境） | `[p.42-43]` |
| SAO 双优保证（3.4.4） | 随机：$\bar{R}_n = O\!\left(\frac{K}{\Delta}\log^2 n \log K\right)$；对抗：$\bar{R}_n = O\!\left(\sqrt{nK}\log^{3/2}n\log K\right)$ | $\Delta=\min_{i\neq i^*}\Delta_i$ | 无需预先知道环境是随机 i.i.d. 还是对抗 | `[p.43]` |
| 图反馈无偏估计与遗憾（3.4.5） | $\tilde{\ell}_{i,t} = \frac{\ell_{i,t}\mathbf{1}_{i\in N(I_t)}}{\sum_{j\in N(i)} p_{j,t}}$；遗憾 $\tilde{O}(\sqrt{\alpha(G)n})$ | $N(i)$ 为臂 $i$ 在图 $G$ 的邻域（含自身），$\alpha(G)$ 为图独立数 | 每拉动 $I_t$ 可观测 $N(I_t)$ 所有邻居的损失 | `[p.44]` |
| `S-Exp3` 上下文伪遗憾（Theorem 4.1） | $\bar{R}_n^{\mathcal{S}} = \max_{g:\mathcal{S}\to[K]} \mathbb{E}\sum_{t=1}^n(\ell_{I_t,t}-\ell_{g(s_t),t}) \le \sqrt{2n\|\mathcal{S}\|K\ln K}$ | $s_t\in\mathcal{S}$ 为上下文，$n_s$ 为上下文 $s$ 出现次数 | 有限上下文集合 $\mathcal{S}$，每个上下文内部独立运行 Exp3 | `[p.47-48]` |

## 3. 关键图表、实证/数值案例与具体数字

- **下界 $\frac{1}{20}\sqrt{nK}$ 的参数量级直观（[p.37]）**：如果每个臂只有 $n/K$ 次拉取机会，统计检验区分均值 $1/2$ 与 $1/2+\varepsilon$ 要求样本数 $\gtrsim 1/\varepsilon^2$，因此当 $\varepsilon \asymp \sqrt{K/n}$ 时玩家根本无法辨别哪只臂更优，从而必定在 $n$ 轮里承受 $n\varepsilon \asymp \sqrt{nK}$ 的不可避免遗憾。
- **图反馈连续谱案例（3.4.5，[p.44]）**：在网站广告推荐中，用户点击或忽略某广告会暴露同类相似广告的兴趣度（形成反馈图 $G$）。无边图 $\alpha(G)=K$ 退化为标准老虎机 $\tilde{O}(\sqrt{Kn})$，完全图 $\alpha(G)=1$ 退化为全信息 $\tilde{O}(\sqrt{n})$。
- **动态定价部分监控（Partial Monitoring，[p.44]）**：商家只能观察顾客“买或不买”（二值信号），看不到顾客真实的心理保留价，但损失与信号之间存在特定线性映射关系，属于部分监控经典原型。

## 4. 边界条件、反例、局限性与常见误区

1. **常见误区一：在非平稳或对抗环境直接用 UCB（3.4.4，[p.43]）**：作者明确指出很容易构造确定性序列使 UCB 产生 $\Omega(n)$ 线性遗憾（例如先让次优臂前段表现极好、或轮换好臂诱骗 UCB 把未选臂彻底冷落或锁定错误估计），因此对非 i.i.d. 环境应选用 `Exp3` 或 `SAO`。
2. **常见误区二：在剧烈非平稳环境中仍拿“单一固定最优臂”作基准（[p.43]）**：如果环境发生结构性反转（前半程臂 1 好、后半程臂 2 好），任何单一固定臂累计收益可能都很低，此时低标准遗憾 $\bar{R}_n$ 可能变得**空洞（vacuous）**，必须改用允许 $S$ 次切换的**切换遗憾（Switching Regret）**来评估算法追踪变化的能力。
3. **固定/有限上下文 `S-Exp3` 的维数瓶颈（[p.47-48]）**：上界以 $\sqrt{|\mathcal{S}|}$ 恶化。在真实新闻推荐（如百万级用户特征组合）中 $|\mathcal{S}|$ 几乎无穷大，切忌直接对每个上下文独立建表，必须借助下一节的策略/专家加权（EXP4）或线性特征泛化。

## 5. 精确原文位置锚点

- `[p.37-40]`（原论文 p.34-37）：Section 3.3 Lemma 3.2 与 Theorem 3.4 五步完整证明（Pinsker + KL 链式法则 + Fubini 定理）。
- `[p.40-45]`（原论文 p.37-42）：Section 3.4.1–3.4.5（INF 去对数算法、自适应/变差界、切换遗憾、SAO、标签高效、图反馈与部分监控）。
- `[p.46-48]`（原论文 p.43-45）：Chapter 4 上下文老虎机引言（新闻推荐例子）、Section 4.1 `S-Exp3`（Theorem 4.1）与 Section 4.2 专家建议设置引入。
