# 精读笔记：Grinstead & Snell《Introduction to Probability》索引后半部分（O–Z，[p.516-518]）

> 对应分块：`public_sources_grinstead_snell_introduction_to_probability_1d9c97/chunk_0049`（原书页码 `508–510` / PDF `p.516-518`）

## 1. 本块核心论点与完整逻辑链

本块是 Grinstead & Snell 教材的收官分块，包含全书总索引的下半部分（从 `New-Age Solitaire` 至 `Zorg, planet of`，[p.516-518]）。尽管为索引页，但其高度凝练地勾勒出全书各核心主题的**知识图谱交叉引用关系**：以条件概率与贝叶斯推断为起点（prior/posterior probabilities、Monty Hall、Two-armed bandit），贯穿随机变量、分布族（normal/Poisson/Rayleigh/t-density）与收敛定理（Weak/Strong Law of Large Numbers、Central Limit Theorem），并最终收束于随机过程三部曲（随机游走常返性、可逆性、均值回归、时间序列与鞅策略）。

1. **概率与统计推断主线索引锚点（[p.516-517]）**：
   - **贝叶斯与序列决策**：索引明确定位 `prior probabilities` / `posterior probabilities`（原书 p.145）、`two-armed bandit`（原书 p.170–171，直接与 Bandits 专题文献形成教材接口）、`Monty Hall problem`（p.136, 161）及 `Pólya urn model`（p.152, 174）。
   - **极限理论与收敛性区分**：同时列出 `Law of Large Numbers`（p.307, 316）、`for Ergodic Markov Chains`（p.439）与 `Strong Law of Large Numbers`（p.70, 314），以及各分布对应的 `t-density`（p.360）、`standardized sum`（p.326）和 `variation distance`（p.128）。
2. **随机过程与博弈悖论主线索引锚点（[p.516-518]）**：
   - **随机游走与对称性**：汇聚 `random walk`（p.471）、`return to the origin`（first p.473, last p.482, eventual p.475）、`reversibility`（p.463）及 `regression to the mean / reversion`（p.345, 352）。
   - **经典反直觉案例与历史人物**：集中索引 `St. Petersburg Paradox`（p.227）、`People v. Collins`（司法滥用独立性乘积法则案例 p.153, 202）、`roulette`（p.13, 237, 432）、`Weierstrass Approximation Theorem`（p.315）、`Shannon`、`Stirling`、`Tversky`、`Ulam`、`von Neumann` 及 `Zagier`（p.485）。

## 2. 涉及的全部数学公式、符号定义与成立前提/假设

本分块为索引页，不直接展开新推导公式，但提供了关键理论条目的精确检索定位与适用边界提示：
- **均值回归与回归方程区分**：索引刻意区分了 `regression on the mean`（原书 p.282，线性最小二乘回归思想）与 `regression to the mean / reversion`（原书 p.345, 352，Galton 遗传学误差收缩现象），防止将条件期望回归与统计回退混淆。
- **随机游走返回三态区分**：索引将 `return to the origin` 拆为 `first`（p.473，$f_{2m}$）、`last`（p.482，$u_{2k}u_{2m-2k}$ 反正弦律）与 `eventual`（p.475，Pólya $1,2$ 维常返 vs $3$ 维非常返），提醒三者在分析方法（生成函数、对称分解、级数敛散性）与结果上的根本差异。
- **独立性与变差距离**：索引指向 `mutually independent events/random variables`（p.141, 143）及 `variation distance`（p.128，衡量洗牌混合度与 Markov 链收敛速度的统一全变差度量）。

## 3. 关键图表、实证/数值案例与具体数字

- **程序索引清单（[p.516-518]）**：完整汇总全书配套教学模拟程序指针，包括 `NormalArea`（p.322）、`RandomNumbers`（p.3）、`RandomPermutation`（p.82）、`Records`（p.84）、`SimulateChain`（p.439）、`SteppingStone`（p.413）、`StirlingApproximations`（p.81）、`StockSystem`（p.241）、`TwoArm`（p.171，双臂老虎机模拟程序）及 `VariationList`（p.128）。
- **跨领域实证索引条目**：涵盖 `tax returns`（Benford 律审计造假 p.196）、`snowfall in Hanover`（记录破纪录概率 p.83）、`typesetter`（泊松分布排版错误 p.189）以及 `tennis`（网球平分吸收链 p.157, 424）。

## 4. 边界条件、反例、局限性与常见误区

1. **避免脱离上下文只按索引页码断章取义**：索引中同一词条（如 `sample variance` p.265 或 `t-density` p.360）在原书中存在“分母取 $n$ vs $n-1$”以及“$t$ 分布自由度记号”的特定上下文约定，回溯引用时必须连同原页假设条件一并核对。
2. **明确教材接口与进阶延伸边界**：Grinstead & Snell 通过 `two-armed bandit`（p.170–171）和 `Strong Law of Large Numbers`（p.314）等条目只给出了初等/启发式介绍，其中无限样本空间 SLLN 的测度论证明与多臂老虎机的严格遗憾界（regret bounds）超出了本教材范围，需要衔接专门文献（如 Bubeck & Cesa-Bianchi 2012）深入研读。

## 5. 精确原文位置锚点

- `[p.516]`（原书 p.508）：索引 `New-Age Solitaire` 至 `rat`，包含 `prior/posterior probabilities`、`PowerCurve`、`quincunx` 与 `random walk`。
- `[p.517]`（原书 p.509）：索引 `Rayleigh density` 至 `Thorpe, E.`，包含 `regression to the mean`、`reversibility`、`St. Petersburg Paradox`、`Strong Law of Large Numbers`、`t-density` 与 `standardized sum`。
- `[p.518]`（原书 p.510）：索引 `time to absorption` 至 `Zorg, planet of`，包含 `two-armed bandit (p.170-171)`、`variation distance`、`Weierstrass Approximation Theorem` 与 `Zagier, D.`。
