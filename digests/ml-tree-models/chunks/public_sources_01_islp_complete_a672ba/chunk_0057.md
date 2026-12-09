# 精读笔记：《An Introduction to Statistical Learning with Applications in Python (ISLP)》 | chunk_0057 | p.479-487（书页 473-481）

- **来源文档**：`sources/ml-tree-models/public_sources/01_islp_complete.pdf` (`doc_id=public_sources_01_islp_complete_a672ba`)
- **分块编号**：`chunk_0057` (57/71)
- **位置锚点**：`p.479-487`（对应原书第 11 章 *Survival Analysis and Censored Data*，印刷页码 `473-481`，覆盖 §11.3 续、§11.4、§11.5.1、§11.5.2）

---

## 1. 本块核心论点与完整逻辑链

本块系统构建了现代生存分析（survival analysis）中**“按时间顺序逐步推进”（sequential construction in time）**的核心方法论主线：从非参数生存曲线估计（Kaplan–Meier estimator），过渡到双组生存曲线比较的假设检验（log-rank test），再进入带协变量的生存回归建模——先引入瞬时风险函数（hazard function）与完整似然，揭示全参数风险模型的刚性局限，最终引出半参数的 Cox 比例风险模型（Cox's proportional hazards model）及其偏似然（partial likelihood）估计，并揭示其与 log-rank 检验的深层等价性 `[p.479-487]`。

### 1.1 从风险集到 Kaplan–Meier 估计量的递推逻辑（§11.3 续）`[p.479-480]`
1. **风险集（risk set）定义**：在每个唯一死亡时间点 $d_k$ 之前仍然存活且尚未退出研究（未删失）的患者集合称为该时刻的 at-risk patients / risk set，记其人数为 $r_k$，在 $d_k$ 时刻死亡的人数为 $q_k$ `[p.479]`。
2. **全概率公式递推**：作者利用全概率公式（Footnote 3）将 $S(d_k) = \Pr(T > d_k)$ 按前一死亡时间 $d_{k-1}$ 拆分为两条路径。由于 $d_{k-1} < d_k$，一个患者若连 $d_{k-1}$ 都没活过，绝不可能活过更晚的 $d_k$，故 $\Pr(T > d_k \mid T \le d_{k-1}) = 0$ `[p.479]`。
3. **连乘展开与代入估计**：由递推关系 $S(d_k) = \Pr(T > d_k \mid T > d_{k-1}) S(d_{k-1})$ 不断展开至 $d_1$，再将每一项条件生存概率自然估计为风险集中熬过该时刻的比例 $(r_j - q_j)/r_j$，即可得到 Kaplan–Meier 乘积极限估计量 Eq. (11.3)。在相邻死亡时间 $d_k$ 与 $d_{k+1}$ 之间保持常数 $\hat{S}(t) = \hat{S}(d_k)$，从而形成阶梯状（step-like）曲线 `[p.479]`。
4. **方法论统领意义**：作者特意强调，这种从时间零点出发、随着事件按时间轴展开而逐点更新风险集的“序贯构造（sequential construction）”，不仅是 KM 估计的基础，更是后续 §11.4 的 log-rank 检验与 §11.5.2 的 Cox 比例风险模型的共同骨架 `[p.479]`。

### 1.2 双组生存曲线比较：Log-Rank 检验的构造逻辑（§11.4）`[p.480-482]`
1. **问题提出与常规检验失效**：以 `BrainCancer` 数据中男性与女性的生存曲线（Figure 11.3）为例，虽然直观上女性在前 50 个月略占优势、随后两组都在约 50% 处趋平，但不能直接做两样本 $t$ 检验来比较均值生存时间，因为删失（censoring）导致部分个体的真实生存时间未知 `[p.480]`。
2. **序贯 $2 \times 2$ 列联表（Table 11.1）**：在每一个合并后的唯一死亡时间 $d_k$（$k=1,\dots,K$）上，将当时的风险集 $r_k$ 与死亡数 $q_k$ 按两组拆分为 $r_{1k}, r_{2k}$ 和 $q_{1k}, q_{2k}$，构成一张 $2 \times 2$ 频数表（因此该检验亦称 Mantel–Haenszel test 或 Cochran–Mantel–Haenszel test，Footnote 4）`[p.480-481]`。
3. **标准化统计量构造**：将检验统计量 $W = (X - \mu)/\sqrt{\text{Var}(X)}$（Eq. 11.4）应用于第 1 组累计观测死亡数 $X = \sum_{k=1}^K q_{1k}$。在两组生存无差异的原假设 $H_0$ 下，固定每个 $2 \times 2$ 表的边际行和与列和，第 1 组在 $d_k$ 时刻的期望死亡数应按其风险集占比分配，即 $\mu_k = (r_{1k}/r_k)q_k$（Eq. 11.5），条件方差由超几何分布给出（Eq. 11.6，详见 Footnote 5 指向的 Exercise 7）。尽管不同时刻的 $q_{1k}$ 之间可能相关，仍将总方差近似为各时刻方差之和（Eq. 11.7），由此得到 log-rank 统计量 Eq. (11.8) `[p.481-482]`。
4. **显著性推断**：大样本下 $W \approx \mathcal{N}(0, 1)$ 可直接算 $p$ 值；小样本或稳健检验时也可通过随机置换组标签构造置换原分布（permutation null distribution，Footnote 6，指向 §13.5）`[p.482]`。

### 1.3 生存回归的起点：风险函数与参数似然的局限（§11.5 & §11.5.1）`[p.482-484]`
1. **为什么不能用 $\log(Y)$ 做线性回归**：观测数据形式为 $(Y, \delta, X)$，其中 $Y = \min(T, C)$、$\delta = \mathbb{I}(T \le C)$、$X \in \mathbb{R}^p$。尽管 $Y > 0$ 且常呈右偏，但直接对 $\log(Y)$ 回归预测的是被删失截断后的 $Y$ 而非真实生存时间 $T$ `[p.482]`。
2. **风险函数 $h(t)$ 的引入与三者等价性**：定义瞬时死亡率（hazard function / hazard rate / force of mortality）$h(t)$ 为已存活过 $t$ 的条件下在紧随其后的微小时间 $\Delta t$ 内的死亡速率（Eq. 11.9）。利用条件概率公式及 $(t < T \le t + \Delta t) \cap (T > t) = (t < T \le t + \Delta t)$，严格推导出 $h(t) = f(t)/S(t)$（Eq. 11.10），说明 $h(t)$、$S(t)$ 与概率密度函数 $f(t)$（Eq. 11.11）是刻画 $T$ 分布的三种完全等价的方式（Footnote 8）`[p.482-483]`。
3. **带删失观测的似然构建**：第 $i$ 个样本若未删失（$\delta_i=1$），其对似然的贡献是恰好在 $y_i$ 附近极小区间内死亡的密度 $f(y_i)$；若删失（$\delta_i=0$），其贡献是至少存活到 $y_i$ 的概率 $S(y_i)$，统一写成 $L_i = f(y_i)^{\delta_i} S(y_i)^{1-\delta_i}$（Eq. 11.12）。在样本独立假设下，并代入 $f(y_i) = h(y_i) S(y_i)$，得到总似然 $L = \prod_{i=1}^n h(y_i)^{\delta_i} S(y_i)$（Eq. 11.13）`[p.483-484]`。
4. **参数化风险回归的瓶颈**：既可假设无协变量的指数分布 $f(t)=\lambda e^{-\lambda t}$、Gamma 或 Weibull 分布，也可对带协变量的风险函数设参数形式如 $h(t|x_i) = \exp(\beta_0 + \sum_{j=1}^p \beta_j x_{ij})$（指数函数保证风险非负，但该形式对应指数分布风险，不随时间变化）。然而这种全参数方法对 $h(t|x_i)$ 的时间形状施加了过于严苛的假设 `[p.484]`。

### 1.4 比例风险假设、Cox 偏似然及其与 Log-Rank 的统一（§11.5.2）`[p.484-487]`
1. **比例风险假设（Proportional Hazards Assumption）**：将时间维度与协变量维度做乘法分离：$h(t|x_i) = h_0(t)\exp(\sum_{j=1}^p x_{ij}\beta_j)$（Eq. 11.14）。其中 $h_0(t) \ge 0$ 是**完全不指定函数形式**的基线风险（baseline hazard，对应所有协变量取 0 的个体），而 $\exp(\sum_{j=1}^p x_{ij}\beta_j)$ 称为相对风险（relative risk）。该假设允许基础死亡率随时间任意波动，仅要求任意协变量 $x_{ij}$ 增加 1 单位使任意时刻的风险按恒定倍率 $\exp(\beta_j)$ 缩放；等价地，两组对数风险函数相差一个常数，且生存曲线永不交叉（Figure 11.4）`[p.484-485]`。
2. **Cox 偏似然（Partial Likelihood）的“魔力”**：因 $h_0(t)$ 未知，无法直接代入全似然 Eq. (11.13) 做 MLE。Cox 再次采用序贯思路：在无结（no ties）假设下，考虑某个在 $y_i$ 时刻发生事件（$\delta_i=1$）的个体，计算在所有当时仍处于风险集 $\{i': y_{i'} \ge y_i\}$ 的个体中，**恰好轮到第 $i$ 个个体在此刻死亡**的条件概率（Eq. 11.15）。分子分母中共同的未知因子 $h_0(y_i)$ **精确约去**！把所有未删失事件的这一条件概率相乘，即得偏似然 $PL(\beta)$（Eq. 11.16）`[p.486]`。
3. **求解与统计推断**：最大化 $PL(\beta)$ 无闭式解，需用迭代优化算法（类比第 4 章逻辑回归），但同样可给出参数估计 $\hat{\beta}$、原假设 $H_0:\beta_j=0$ 的 $p$ 值与置信区间 `[p.486-487]`。
4. **与 Log-Rank 检验的精确等价**：当模型只有单个二元协变量（$p=1, x_i \in \{0,1\}$）时，对 Cox 比例风险模型中 $H_0: \beta = 0$ 执行**得分检验（score test）**所得到的检验统计量与 §11.4 的 **log-rank 检验完全相等** `[p.487]`。

---

## 2. 数学公式、符号定义与成立前提/假设

> **注**：原始 PDF 文本抽取中部分数学符号发生乱码（例如 $\hat{S}$ 被抽为 `WS`、$\prod$ 被抽为 `E`、$\sum$ 被抽为 `)` 或 `0`、$\sqrt{\cdot}$ 被抽为 `5` 或 `G`、帽号 $\widehat{\Pr}$ 被抽为 `6`、大括号/圆括号被抽为 `* +`、`1 2`、`> ?`），下文均已结合上下文严谨还原为标准 LaTeX 表达。

### 2.1 Kaplan–Meier 生存函数估计量 `[p.479]`
- **全概率递推式**：
  $$S(d_k) = \Pr(T > d_k) = \Pr(T > d_k \mid T > d_{k-1}) S(d_{k-1}) = \prod_{j=1}^{k} \Pr(T > d_j \mid T > d_{j-1})$$
- **条件生存概率插件估计**：
  $$\widehat{\Pr}(T > d_j \mid T > d_{j-1}) = \frac{r_j - q_j}{r_j}$$
- **Eq. (11.3) Kaplan–Meier 估计量**：
  $$\hat{S}(d_k) = \prod_{j=1}^{k} \left(\frac{r_j - q_j}{r_j}\right)$$
  且对任意 $t \in [d_k, d_{k+1})$，定义 $\hat{S}(t) = \hat{S}(d_k)$（右连续阶梯函数）。
- **符号定义**：$T$ 为真实生存时间；$d_1 < d_2 < \dots < d_K$ 为非删失患者的唯一死亡时间；$r_j$ 为 $d_j$ 之前仍处于风险集（alive and uncensored）的人数；$q_j$ 为在 $d_j$ 时刻死亡的人数。
- **前提假设**：独立/非信息性删失（independent censoring，承接 §11.2）。

### 2.2 Log-Rank 检验统计量 `[p.481-482]`
- **Eq. (11.4) 通用标准化统计量**：
  $$W = \frac{X - \mu}{\sqrt{\operatorname{Var}(X)}}$$
- **Eq. (11.5) $d_k$ 时刻第 1 组期望死亡数**：
  $$\mu_k = \frac{r_{1k}}{r_k} q_k, \qquad \mu = \sum_{k=1}^{K} \frac{r_{1k}}{r_k} q_k$$
- **Eq. (11.6) $d_k$ 时刻第 1 组死亡数的条件方差**：
  $$\operatorname{Var}(q_{1k}) = \frac{q_k (r_{1k}/r_k)(1 - r_{1k}/r_k)(r_k - q_k)}{r_k - 1}$$
- **Eq. (11.7) 累计死亡数的方差近似**：
  $$\operatorname{Var}\left(\sum_{k=1}^{K} q_{1k}\right) \approx \sum_{k=1}^{K} \operatorname{Var}(q_{1k}) = \sum_{k=1}^{K} \frac{q_k (r_{1k}/r_k)(1 - r_{1k}/r_k)(r_k - q_k)}{r_k - 1}$$
- **Eq. (11.8) Log-Rank 检验统计量**：
  $$W = \frac{\sum_{k=1}^{K}(q_{1k} - \mu_k)}{\sqrt{\sum_{k=1}^{K}\operatorname{Var}(q_{1k})}} = \frac{\sum_{k=1}^{K}\left(q_{1k} - \frac{q_k}{r_k} r_{1k}\right)}{\sqrt{\sum_{k=1}^{K} \frac{q_k (r_{1k}/r_k)(1 - r_{1k}/r_k)(r_k - q_k)}{r_k - 1}}}$$
- **符号与前提**：$r_{1k}, r_{2k}$ 分别为第 1、2 组在 $d_k$ 的风险集人数（$r_{1k}+r_{2k}=r_k$）；$q_{1k}, q_{2k}$ 分别为两组在 $d_k$ 的死亡人数（$q_{1k}+q_{2k}=q_k$）；$X = \sum_{k=1}^K q_{1k}$。原假设 $H_0$ 为两组生存曲线完全相同；在条件固定 Table 11.1 的行和与列和下推出 Eq. (11.5)-(11.6)；大样本近似要求样本量足够大以使 $W \xrightarrow{d} \mathcal{N}(0, 1)$。

### 2.3 风险函数、密度与带删失全似然 `[p.482-484]`
- **Eq. (11.9) 风险函数（Hazard Function）**：
  $$h(t) = \lim_{\Delta t \to 0} \frac{\Pr(t < T \le t + \Delta t \mid T > t)}{\Delta t}$$
- **Eq. (11.10)-(11.11) 风险函数、密度与生存函数的基本关系**：
  $$h(t) = \frac{f(t)}{S(t)}, \qquad f(t) = \lim_{\Delta t \to 0} \frac{\Pr(t < T \le t + \Delta t)}{\Delta t}$$
- **Eq. (11.12)-(11.13) 单样本与全体样本似然**：
  $$L_i = \begin{cases} f(y_i) & \text{if } \delta_i = 1 \text{ (uncensored)} \\ S(y_i) & \text{if } \delta_i = 0 \text{ (censored)} \end{cases} = f(y_i)^{\delta_i} S(y_i)^{1-\delta_i}$$
  $$L = \prod_{i=1}^{n} f(y_i)^{\delta_i} S(y_i)^{1-\delta_i} = \prod_{i=1}^{n} h(y_i)^{\delta_i} S(y_i)$$
- **参数模型示例**：指数生存分布 $f(t) = \lambda \exp(-\lambda t)$；指数协变量风险模型 $h(t|x_i) = \exp\left(\beta_0 + \sum_{j=1}^p \beta_j x_{ij}\right)$（恒定不随时间变化）。
- **前提假设**：$n$ 个观测相互独立；独立删失；$T$ 为连续非负随机变量，使极限 $f(t), h(t)$ 良定义。

### 2.4 Cox 比例风险模型与偏似然 `[p.484-487]`
- **Eq. (11.14) 比例风险假设（Proportional Hazards Assumption）**：
  $$h(t \mid x_i) = h_0(t) \exp\left(\sum_{j=1}^{p} x_{ij} \beta_j\right)$$
  - $h_0(t) \ge 0$：未指定形式的基线风险（$x_{i1} = \dots = x_{ip} = 0$ 时的风险）；
  - $\exp\left(\sum_{j=1}^p x_{ij}\beta_j\right)$：相对风险（relative risk）；
  - **无截距项 $\beta_0$**：任何常数截距都会自动被吸收进 $h_0(t)$ 中 `[p.487]`。
- **Eq. (11.15) 第 $i$ 个样本在 $y_i$ 时刻恰好失效的条件概率**：
  $$\frac{h_0(y_i)\exp\left(\sum_{j=1}^{p} x_{ij}\beta_j\right)}{\sum_{i': y_{i'} \ge y_i} h_0(y_i)\exp\left(\sum_{j=1}^{p} x_{i'j}\beta_j\right)} = \frac{\exp\left(\sum_{j=1}^{p} x_{ij}\beta_j\right)}{\sum_{i': y_{i'} \ge y_i} \exp\left(\sum_{j=1}^{p} x_{i'j}\beta_j\right)}$$
- **Eq. (11.16) 偏似然（Partial Likelihood）**：
  $$PL(\beta) = \prod_{i:\, \delta_i = 1} \frac{\exp\left(\sum_{j=1}^{p} x_{ij}\beta_j\right)}{\sum_{i': y_{i'} \ge y_i} \exp\left(\sum_{j=1}^{p} x_{i'j}\beta_j\right)}$$
- **成立前提**：(1) 比例风险假设 Eq. (11.14) 成立（对数风险差不随时间变化）；(2) 独立观测与独立删失；(3) Eq. (11.16) 的简洁形式假设**无结（no tied failure times）**；(4) 不需要对 $h_0(t)$ 的具体函数形式做任何参数假设。

---

## 3. 关键图表、实证数据、历史案例与具体数字

| 编号 / 数据集 | 核心内容与具体数值 | 原文位置 |
| :--- | :--- | :--- |
| **Figure 11.2 (`BrainCancer`)** | 脑癌数据的整体 Kaplan–Meier 生存曲线（实线阶梯曲线）及标准误带（虚线），横轴时间 0–80 个月，纵轴估计生存概率 0.0–1.0。KM 估计超过 20 个月的生存概率为 **71%**，显著高于前文（§11.3 前半段）给出的两种朴素估计值 **55%** 和 **68%**。 | `[p.479-480]` |
| **Figure 11.3 (`BrainCancer`)** | 按性别分层的 KM 生存曲线（Female vs Male，0–80 个月）。女性在约 **50 个月**之前表现略优，随后两条曲线均在约 **50%** 附近趋于平缓。 | `[p.480]` |
| **Table 11.1** | 时刻 $d_k$ 处风险集的双组 $2 \times 2$ 死亡/存活列联表：Group 1 死亡 $q_{1k}$、存活 $r_{1k}-q_{1k}$、小计 $r_{1k}$；Group 2 死亡 $q_{2k}$、存活 $r_{2k}-q_{2k}$、小计 $r_{2k}$；总计死亡 $q_k$、存活 $r_k-q_k$、风险集总数 $r_k$。 | `[p.481]` |
| **`BrainCancer` 性别 Log-Rank 检验结果** | 统计量 **$W = 1.2$**；基于标准正态理论原分布的双侧 **$p = 0.2$**；基于 **1,000 次置换（permutations）**的置换原分布给出 **$p = 0.25$**。两种方法均不能拒绝男女生存曲线无差异的原假设。 | `[p.482]` |
| **Figure 11.4（比例风险假设示意图）** | 单二元协变量 $x_i \in \{0,1\}$（绿线 $x_i=0$，黑线 $x_i=1$，时间轴 0.5–2.0）。**上图（PH 成立）**：两组的 Log Hazard 曲线呈恒定垂直间距（平行），对应的 Survival Probability 曲线永不交叉且初期间距随时间拉大；**下图（PH 违背）**：Log Hazard 曲线在时间轴中段交叉，对应的 Survival Probability 曲线亦随之交叉。 | `[p.485]` |
| **Python 软件实现引用** | 提及基线风险 $h_0(t)$ 及个体生存曲线 $S(t|x)$ 的估计在 Python 的 `lifelines` 包中实现（将在 §11.8 演示）。 | `[p.487]` |

---

## 4. 边界条件、反例、局限性与常见误区

1. **混淆“风险率（hazard rate）”与“死亡概率（probability）”** `[p.483, Footnote 7]`：
   - 由于 Eq. (11.9) 分母除以了 $\Delta t$，$h(t)$ 是一个**速率**（实质上是 $T$ 在给定 $T > t$ 下的条件概率密度函数），而非 $[0, 1]$ 之间的概率值，因此 $h(t)$ 在理论上可以大于 1。不过其单调直觉仍成立：更大的 $h(t)$ 对应更高的瞬时死亡风险。
2. **朴素处理删失数据导致系统偏差** `[p.479, p.480, p.482]`：
   - 在 `BrainCancer` 数据中，若用朴素方法处理删失，20 个月生存率会被低估为 55% 或 68%（KM 正确估计为 71%）；
   - 在双组比较中直接对观测时间 $Y$ 做两样本 $t$ 检验，或在回归中直接对 $\log(Y)$ 做最小二乘线性回归，都会因为混淆了“观测到的截断时间 $Y=\min(T,C)$”与“真实目标时间 $T$”而得出错误结论。
3. **Log-Rank 检验的隐含局限与方差处理细节** `[p.481-482]`：
   - Eq. (11.7) 指出 $q_{11}, \dots, q_{1K}$ 之间可能存在相关性，书中将其总方差近似为各时刻超几何方差之和（严格鞅论下条件不相关使其成立）；
   - 当样本量较小时，$W$ 的标准正态近似未必可靠，此时应考虑置换检验（Footnote 6）`[p.482]`；
   - 结合 Figure 11.4 与 Cox 得分检验的等价性，当两组生存曲线**交叉**（严重违背比例风险假设）时，不同时间段的正负偏差在求和 $\sum_{k=1}^K (q_{1k} - \mu_k)$ 中会相互抵消，导致 log-rank 检验效能下降（本块给出了交叉反例图 Fig. 11.4 及与 Cox 得分检验的等价关系）。
4. **全参数风险模型的刚性陷阱** `[p.484]`：
   - 如指数风险模型 $h(t|x_i) = \exp(\beta_0 + \sum_j \beta_j x_{ij})$ 强制风险率在时间轴上恒定不变（无记忆性），在大多数真实医学或工程老化场景中过于苛刻。
5. **Cox 比例风险模型的四大理论与实务边界细节** `[p.485-487]`：
   - **比例风险违背（反例）**：Figure 11.4 下图展示了当两组的相对风险随时间反转（对数风险曲线交叉、生存曲线交叉）时，Eq. (11.14) 不再成立 `[p.485]`。
   - **不可显式加入截距项**：Eq. (11.14) 不含截距，因为任何常数都会被 $h_0(t)$ 吸收；如果在设计矩阵里硬加截距列会导致不可识别 `[p.487]`。
   - **死亡时间存在结（ties）**：Eq. (11.16) 严格假设没有两个样本在同一时刻失效；当数据存在同时失效的结（ties）时，精确偏似然会变得复杂，必须使用计算近似方法 `[p.486-487]`。
   - **偏似然并非真正的全似然**：$PL(\beta)$ 并不精确等于 Eq. (11.14) 下完整数据的联合概率，但它是估计 $\beta$ 的极佳近似；同时，仅最大化 $PL(\beta)$ 只能估计 $\beta$，若需预测特定个体的完整生存曲线 $S(t|x)$，还必须另行估计基线风险 $h_0(t)$ `[p.486-487]`。

---

## 5. 原文位置锚点索引

- `[p.479]`（书页 473）：§11.3 续 — risk set 定义、全概率公式（Footnote 3）、Kaplan–Meier 估计量 Eq. (11.3)、阶梯曲线规则、`BrainCancer` 20 个月生存率对比（71% vs 55%/68%）、序贯构造承上启下。
- `[p.480]`（书页 474）：Figure 11.2（整体 KM 曲线与标准误带）、Figure 11.3（男女分层 KM 曲线）、§11.4 The Log-Rank Test 引言与 Mantel–Haenszel 别名（Footnote 4）。
- `[p.481]`（书页 475）：Table 11.1（$2 \times 2$ 风险集列联表）、Eq. (11.4)-(11.7) 期望死亡数、条件方差（Footnote 5）与总方差近似。
- `[p.482]`（书页 476）：Eq. (11.8) Log-Rank 统计量、正态近似与置换检验（Footnote 6）、`BrainCancer` 检验数值（$W=1.2, p=0.2/0.25$）、§11.5 生存回归引入、§11.5.1 风险函数 Eq. (11.9)。
- `[p.483]`（书页 477）：Footnote 7（风险率非概率）、Eq. (11.10)-(11.11) $h(t)=f(t)/S(t)$ 推导与等价性（Footnote 8）、单样本似然 Eq. (11.12)。
- `[p.484]`（书页 478）：总似然 Eq. (11.13)、指数/Gamma/Weibull 参数生存模型（Footnote 9-11）、§11.5.2 比例风险假设 Eq. (11.14) 与基线风险 $h_0(t)$ 定义。
- `[p.485]`（书页 479）：Figure 11.4（比例风险成立 vs 违背的对数风险与生存曲线对比）、相对风险定义与单调解释。
- `[p.486]`（书页 480）：Cox 比例风险模型序贯推导、风险集定义（Footnote 12）、条件失效概率 Eq. (11.15) 中 $h_0(y_i)$ 约去、偏似然 Eq. (11.16)（Footnote 13）、迭代求解与推断输出。
- `[p.487]`（书页 481）：单二元协变量下 Cox score test 与 Log-Rank 检验的精确等价性、Cox 模型四条补充技术细节（无截距、结的处理、偏似然近似性、$h_0(t)$ 估计与 `lifelines` 包）。
