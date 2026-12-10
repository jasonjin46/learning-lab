# Think Bayes 2e 精读笔记 — chunk_0038

- **来源**：`sources/probability-bayesian/public_sources/think_bayes_2e_allen_downey.md`
- **位置锚点**：`[L18645-L19093]`（Ch.18 共轭先验核心原理：Gamma-Poisson、Beta-Binomial 与 Dirichlet-Multinomial）

## 1. 本块核心论点与完整逻辑链

本块是第 18 章“共轭先验（Conjugate Priors）”的核心理论与代码实现部分，通过**去除归一化常数看核函数形式（kernel matching）**的精妙方法，彻底揭示三大经典共轭对为什么能把复杂的积分/网格乘法简化为两行加法 `[L18645-L19093]`。

作者的逻辑推演分三部曲展开：
1. **Gamma-Poisson 共轭（重访世界杯进球率问题）**：先前用 101 点网格对 Gamma($\alpha=1.4$) 先验与 Poisson($k=4$) 似然做乘法更新；改用两参数 Gamma($\alpha=1.4, \beta=1$) 后，只需令 $\alpha' = \alpha + k$, $\beta' = \beta + t$（`data = (4, 1)` $\rightarrow \alpha'=5.4, \beta'=2$），离散化对比后与网格后验完全重合（`np.allclose == True`）。作者给出背后的代数本质：略去归一化常数后，Gamma 先验核为 $\lambda^{\alpha-1} e^{-\lambda\beta}$，Poisson 似然核为 $\lambda^k e^{-\lambda t}$，相乘合并指数即得 $\lambda^{(\alpha+k)-1} e^{-\lambda(\beta+t)}$——这不仅是计算捷径，还赋予先验超参数直观物理意义：**$\alpha$ 等价于伪历史事件数，$\beta$ 等价于伪观测时长** `[L18645-L18813]`。
2. **Beta-Binomial 共轭（重访欧元硬币偏倚问题）**：针对区间 $[0, 1]$ 上的概率参数 $x$，先验采用 Beta($\alpha, \beta$)，其中 $\text{Beta}(1,1)$ 即均匀分布。将 Beta 先验核 $x^{\alpha-1}(1-x)^{\beta-1}$ 与二项似然核 $x^k(1-x)^{n-k}$ 相乘，合并指数得 $\text{Beta}(\alpha + k, \beta + n - k)$。以 250 次投掷 140 次正面为例，$\text{Beta}(1,1)$ 瞬间更新为 $\text{Beta}(141, 111)$，结果与网格法完全一致。超参数含义同样一目了然：**$\alpha$ 代表先验伪成功次数，$\beta$ 代表先验伪失败次数** `[L18814-L18950]`。
3. **Dirichlet-Multinomial 共轭（狮虎熊野生动物园新问题）**：面对超过两个类别的多分类问题（看到 3 只狮子、2 只老虎、1 只熊，估计各物种真实占比及下一只是熊的概率），多项分布似然的自然共轭先验是**狄利克雷分布（Dirichlet Distribution）**。作者用 SciPy `dirichlet([1, 2, 3])` 采样 1000 个概率向量 $\mathbf{x}$（每行和恒为 1），并编程验证一个关键性质：**Dirichlet($\boldsymbol{\alpha}$) 的第 $i$ 个边缘分布恰好是 $\text{Beta}(\alpha_i, \sum_j \alpha_j - \alpha_i)$**。最后点明更新法则：若先验为 $\text{Dirichlet}(\boldsymbol{\alpha})$，观测各分类频数向量为 $\mathbf{data}$，后验直接为 $\text{Dirichlet}(\boldsymbol{\alpha} + \mathbf{data})$ `[L18951-L19093]`。

## 2. 涉及的全部数学公式、符号定义与成立前提

- **Gamma-Poisson 共轭更新**：
  - 先验：$\lambda \sim \text{Gamma}(\alpha, \beta)$（速率参数化 `scale = 1/beta`），PDF 核 $\propto \lambda^{\alpha-1} e^{-\beta\lambda}$；
  - 似然：$t$ 时间内发生 $k$ 次泊松事件，$L(\lambda) \propto \lambda^k e^{-t\lambda}$；
  - 后验：$\lambda \mid k, t \sim \text{Gamma}(\alpha + k, \beta + t)$ `[L18710-L18813]`。
- **Beta-Binomial 共轭更新**：
  - 先验：$x \sim \text{Beta}(\alpha, \beta)$，PDF 核 $\propto x^{\alpha-1}(1-x)^{\beta-1}$；
  - 似然：$n$ 次独立伯努利试验成功 $k$ 次，$L(x) \propto x^k (1-x)^{n-k}$；
  - 后验：$x \mid k, n \sim \text{Beta}(\alpha + k, \beta + n - k)$ `[L18878-L18908]`。
- **Dirichlet-Multinomial 共轭更新与边缘性质**：
  - 先验：$\mathbf{x} = (x_1, \dots, x_m) \sim \text{Dirichlet}(\boldsymbol{\alpha})$（满足 $x_i \in [0,1]$ 且 $\sum x_i = 1$），PDF 核 $\propto \prod_{i=1}^m x_i^{\alpha_i - 1}$；
  - 似然：多项观测计数 $\mathbf{k} = (k_1, \dots, k_m)$，$L(\mathbf{x}) \propto \prod_{i=1}^m x_i^{k_i}$；
  - 后验：$\mathbf{x} \mid \mathbf{k} \sim \text{Dirichlet}(\boldsymbol{\alpha} + \mathbf{k})$；
  - 第 $i$ 维边缘分布：$x_i \sim \text{Beta}(\alpha_i, \sum_{j=1}^m \alpha_j - \alpha_i)$ `[L19058-L19093]`。
- **成立前提**：
  1. 先验分布必须严格属于对应的共轭分布族（例如换成三角先验就不再解析封闭）；
  2. 似然生成过程必须严格满足独立同分布/齐次泊松过程/等概率随机抽样假设（如动物园中各类动物被发现的难易程度必须相同）。

## 3. 关键图表、实证数据与具体数字

- **世界杯 Gamma-Poisson 验证** `[L18658-L18786]`：
  - 先验：`alpha = 1.4, beta = 1`（均值 `1.4`）；观测 `4` 球 / `1` 场；
  - 网格归一化常数：`0.050155`；共轭后验 `Gamma(5.4, 2)` 与 101 点网格结果 `np.allclose == True`。
- **欧元硬币 Beta-Binomial 验证** `[L18818-L18949]`：
  - 均匀先验 `Beta(1, 1)`；观测 `k = 140, n = 250`；网格归一化常数 `0.003945`；
  - 共轭后验 `Beta(141, 111)` 与网格后验 `np.allclose == True`。
- **狮虎熊问题参数** `[L18951-L19086]`：
  - 观测计数 `data = (3, 2, 1)`，总数 `n = 6`；若真实占比为 `(0.4, 0.3, 0.3)`，观测到此样本的多项概率为 `0.10368`。
  - Dirichlet 演示算例 `alpha = (1, 2, 3)`：1000 个随机向量样本的各列经验 CDF 与 `marginal_beta([1,2,3], i)`（分别为 `Beta(1,5)`, `Beta(2,4)`, `Beta(3,3)`）精确重合。

## 4. 边界条件、反例、局限性与常见误区

1. **SciPy `gamma` 参数化陷阱（Scale vs Rate）**：数学推导中常用速率参数 $\beta$（即 $e^{-\lambda\beta}$），但 `scipy.stats.gamma(a, scale=...)` 接收的是**尺度参数 `scale = 1/beta`**！若误把 `beta` 直接传给 `scale`，当 $\beta \neq 1$ 时会得出完全错误的分布 `[L18710-L18716]`。
2. **观测顺序无关性与“序列可交换性”**：共轭更新只依赖总充分统计量（如总进球数 $k$ 和总时长 $t$），与进球先后顺序无关；但若比赛规则或球队状态随时间变化（不满足齐次性），简单加和更新即失效。
3. **野生动物园“等概率捕获”漏洞**：狮虎熊问题假设每种动物被看到的概率等于其种群比例；实际上熊可能胆小避人、狮子白天爱睡觉或显眼，此时观测计数掺杂了“可发现性偏差”，必须引入检测概率参数，不能直接套用 Dirichlet-Multinomial `[L18954]`。

## 5. 原文位置锚点汇总

- `[L18645-L18813]`：Gamma-Poisson 共轭验证与核函数指数合并推导
- `[L18814-L18950]`：Beta-Binomial 共轭验证及 $\alpha, \beta$ 伪计数含义
- `[L18951-L19093]`：狮虎熊问题引入、Dirichlet 分布性质与 Beta 边缘分布证明
