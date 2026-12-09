# 精读笔记：`01_islp_complete.pdf` | `chunk_0032` (32/71)

- **文档来源**：Gareth James, Daniela Witten, Trevor Hastie, Robert Tibshirani, Jonathan Taylor, *An Introduction to Statistical Learning with Applications in Python* (ISLP, Springer, 2023) — `sources/ml-tree-models/public_sources/01_islp_complete.pdf` (`doc_id=public_sources_01_islp_complete_a672ba`)
- **块号与页码范围**：`chunk_0032` (32/71) | PDF `[p.255-263]`（原书页码 `book p.247-255`，行范围 `L1-L613`）
- **覆盖章节**：6.2.2 续（Lasso 稀疏性的几何解释、Lasso vs Ridge 全面比较、正交对角特例与软阈值收缩、贝叶斯先验视角）、6.2.3 *Selecting the Tuning Parameter*、6.3 *Dimension Reduction Methods* 及 6.3.1 *Principal Components Regression*（PCA 概览）

---

## 1. 本块核心论点与完整逻辑链

本块先从**几何切点、稠密/稀疏仿真对比、解析软阈值特例、贝叶斯先验**四个彼此印证的维度彻底讲透 Ridge 与 Lasso 的本质区别，随后落实交叉验证调参流程，并自然过渡至第 6 章第三大方法族——**降维方法（Dimension Reduction Methods）**与主成分分析（PCA）的双重几何解释。

### 1.1 Lasso 为何产出严格零解：几何尖角机理（`[p.255, L6-L30]`）
1. **等高线首次相切原理（Figure 6.7）**：等价约束问题 (6.8) 与 (6.9) 的最优解，是以 OLS 估计 $\hat{\boldsymbol{\beta}}$ 为中心向外扩张的 RSS 椭圆等高线**首次触及**蓝色约束区域的切点。
2. **光滑圆 vs 尖角菱形**：
   - 岭回归的 $\ell_2$ 约束域在 $p=2$ 时是无尖点的**圆盘**（$p=3$ 为球体，$p>3$ 为超球体），椭圆切点几乎不会恰好落在坐标轴上 $\implies$ 系数普遍非零；
   - Lasso 的 $\ell_1$ 约束域在 $p=2$ 时是在坐标轴上有尖角的**菱形**（$p=3$ 为多面体 polyhedron，$p>3$ 为多胞体 polytope），扩张的椭圆极易优先撞上位于坐标轴（或低维棱面）上的尖角 $\implies$ 一个或多个系数严格变为 0（如图 6.7 中切点落在 $\beta_1=0$ 处，模型仅保留 $\beta_2$）。

### 1.2 Lasso vs Ridge 预测精度对比：没有绝对赢家（`[p.255-257, L31-L154]`）
1. **跨正则化统一标尺**：由于 Ridge 与 Lasso 的 $\lambda$ 量纲不可直接横比，作者采用**训练集 $R^2$** 作为共同横轴索引对比二者的平方偏差、方差与测试 MSE。
2. **两极仿真实验揭示适用边界**：
   - **稠密真相（Figure 6.8，45 个预测变量全部有效）**：Lasso 隐含稀疏假设与真相失配，二者偏差几乎相同，但 Ridge 方差略低，因而 **Ridge 的最小测试 MSE 优于 Lasso**。
   - **稀疏真相（Figure 6.9，45 个变量中仅 2 个有效）**：与 Lasso 先验假设高度契合，**Lasso 在偏差、方差和测试 MSE 三方面全面压倒 Ridge**。
3. **实战决策原则**：两者均无普适支配地位。当仅有少数变量具备显著效应、其余效应为零或极小时，优先看好 Lasso；当响应由大量效应规模相近的变量共同决定时，优先看好 Ridge。真实数据的稀疏度事前未知，应依靠**交叉验证**择优。二者皆有高效算法，计算整条系数路径的开销仅约等同于单次 OLS 拟合。

### 1.3 正交对角特例：等比收缩 vs 软阈值（`[p.257-258, L155-L262]`）
- 构造极简特例（$n = p$、$X = I_p$ 单位对角阵、无截距），使 OLS 退化为 $\hat{\beta}_j = y_j$，直接求出闭式解（Eqs. 6.14–6.15，Figure 6.10）：
  - **Ridge（等比收缩）**：$\hat{\beta}^R_j = y_j / (1 + \lambda)$，所有系数按同一比例向零压缩，永不严格归零；
  - **Lasso（软阈值 soft-thresholding）**：每个系数向零平移固定常数 $\lambda/2$，而绝对值不超过 $\lambda/2$ 的系数被直接截断为 **0**。
- 在更一般的相关设计矩阵 $X$ 下解析式虽更复杂，但“Ridge 近似等比缩放各维度、Lasso 近似等幅平移并清零小系数”的定性规律依然成立。

### 1.4 贝叶斯解释：高斯先验 vs 拉普拉斯先验（`[p.258-259, L263-L340]`）
- 在高斯独立同分布误差与固定 $X$ 的标准线性模型下，假设系数先验可分解为 $p(\boldsymbol{\beta}) = \prod_{j=1}^p g(\beta_j)$，由贝叶斯定理得后验分布 $p(\boldsymbol{\beta}\mid X, Y) \propto f(Y\mid X, \boldsymbol{\beta}) p(\boldsymbol{\beta})$：
  - **Ridge 对应零均值高斯先验**：先验密度在 0 处平缓圆润（默认系数随机散布于 0 附近），此时岭回归解既是**后验众数（posterior mode / MAP）**，也是**后验均值（posterior mean）**。
  - **Lasso 对应零均值双指数/拉普拉斯（Laplace）先验**：先验密度在 0 处呈尖锐峰顶（事前预期大量系数严格为 0），此时 Lasso 解是**后验众数（posterior mode）**，但**不是后验均值**（且拉普拉斯先验的后验均值并不稀疏！）。

### 1.5 调优参数 $\lambda$ 的交叉验证选择（6.2.3，`[p.260-261, L344-L445]`）
- **标准流程**：设定 $\lambda$ 网格 $\to$ 计算每个 $\lambda$ 的交叉验证误差 $\to$ 选出令 CV 误差最小的 $\lambda^*$ $\to$ **使用全部可用观测与 $\lambda^*$ 重新拟合最终模型**。
- **两个实证对照**：
  - `Credit` + Ridge + LOOCV（Figure 6.12）：最优 $\lambda$ 很小且 CV 误差谷底平缓，说明接近 OLS 即可，甚至可直接采用 OLS；
  - 稀疏模拟数据（$p=45, n=50$）+ Lasso + 10 折 CV（Figure 6.13）：CV 最小点精确区分出 2 个**信号变量（signal variables）**并将全部 43 个**噪声变量（noise variables）**置零；反观 OLS 仅给其中一个信号变量赋予了大系数，漏掉了另一个真实信号。

### 1.6 降维方法与主成分回归中的 PCA 原理（6.3 & 6.3.1，`[p.261-263, L446-L613]`）
1. **降维统一框架（Eqs. 6.16–6.18）**：
   - 两步法：第一步构造原始 $p$ 个变量的 $M$ 个（$M < p$）线性组合 $Z_m = \sum_{j=1}^p \phi_{jm} X_j$；第二步以 $Z_1, \dots, Z_M$ 为特征做最小二乘回归（待估参数由 $p+1$ 减至 $M+1$）。
   - **本质仍是受约束的线性模型**：将 $Z_m$ 代回回归式可得 $\beta_j = \sum_{m=1}^M \theta_m \phi_{jm}$（Eq. 6.18）。这种低维子空间约束会引入一定偏差，但在 $p$ 相对 $n$ 较大时取 $M \ll p$ 能大幅降低方差。当 $M = p$ 且 $Z_1, \dots, Z_p$ 线性无关时，约束完全消失，等价于原始 OLS。
   - 本章介绍两类确定载荷 $\phi_{jm}$ 的代表方法：**主成分回归（PCR）**与**偏最小二乘（PLS）**。
2. **PCA 的双重等价几何直觉（6.3.1，`[p.262-263]`）**：
   - **视角一（最大方差方向）**：第一主成分（PC1）方向是使所有观测投影上去后**投影方差最大**的方向；必须施加单位长度约束 $\sum_j \phi_{j1}^2 = 1$，否则任意放大载荷即可令方差发散至无穷。
   - **视角二（最贴近数据的直线）**：第一主成分直线同时是使所有数据点到该直线的**垂直距离平方和最小**的直线（区别于 OLS 仅最小化纵轴竖直残差平方和）。
   - 明确区分**主成分载荷（principal component loadings, $\phi_{jm}$）**与**主成分得分（principal component scores, $z_{im}$）**。

---

## 2. 数学公式、符号定义与成立前提/假设

> **PDF 文本提取字符异常说明**：原文本 `L163, L171, L175, L182, L186, L463, L471, L512, L516, L520, L524, L527, L531, L537` 将求和号 $\sum$ 提取为 `0`；`L319` 将连乘号 $\prod$ 提取为 `F`；`L585, L588-L589, L595, L604` 丢失了样本均值上划线（将 $\overline{\text{pop}}, \overline{\text{ad}}$ 提取为 `pop, ad`）。以下公式均已严格还原。

1. **正交对角特例下的 OLS、Ridge 与 Lasso 目标及闭式解（Eqs. (6.11)–(6.15)，`[p.257-258, L156-L256]`）**
   - **成立前提**：$n = p$、设计矩阵 $X = I_p$（对角元全为 1、非对角元全为 0）、无截距项回归。
   - **OLS（Eq. 6.11）**：
     $$\min_{\beta_1,\dots,\beta_p} \sum_{j=1}^{p} (y_j - \beta_j)^2 \implies \hat{\beta}_j = y_j$$
   - **Ridge（Eq. 6.12 $\to$ Eq. 6.14，等比收缩）**：
     $$\min_{\beta_1,\dots,\beta_p} \left\{ \sum_{j=1}^{p} (y_j - \beta_j)^2 + \lambda \sum_{j=1}^{p} \beta_j^2 \right\} \implies \hat{\beta}^{R}_j = \frac{y_j}{1 + \lambda}$$
   - **Lasso（Eq. 6.13 $\to$ Eq. 6.15，软阈值 soft-thresholding）**：
     $$\min_{\beta_1,\dots,\beta_p} \left\{ \sum_{j=1}^{p} (y_j - \beta_j)^2 + \lambda \sum_{j=1}^{p} |\beta_j| \right\} \implies \hat{\beta}^{L}_j = \begin{cases} y_j - \lambda/2 & \text{if } y_j > \lambda/2; \\ y_j + \lambda/2 & \text{if } y_j < -\lambda/2; \\ 0 & \text{if } |y_j| \le \lambda/2. \end{cases}$$

2. **贝叶斯后验与先验因子分解（`[p.258-259, L266-L333]`）**
   $$p(\boldsymbol{\beta} \mid X, Y) \propto f(Y \mid X, \boldsymbol{\beta})\,p(\boldsymbol{\beta} \mid X) = f(Y \mid X, \boldsymbol{\beta})\,p(\boldsymbol{\beta}), \qquad p(\boldsymbol{\beta}) = \prod_{j=1}^{p} g(\beta_j)$$
   - **符号与前提**：$\boldsymbol{\beta} = (\beta_0, \beta_1, \dots, \beta_p)^T$；$X$ 视为固定设计矩阵故 $p(\boldsymbol{\beta}\mid X)=p(\boldsymbol{\beta})$；线性模型误差 $\epsilon_i$ 独立同分布于正态分布。
   - **对应关系**：$g(\beta_j)$ 为零均值高斯分布（标准差为 $\lambda$ 的函数）$\implies$ 后验众数与后验均值皆为 Ridge 解；$g(\beta_j)$ 为零均值双指数（Laplace）分布（尺度参数为 $\lambda$ 的函数）$\implies$ 后验众数为 Lasso 解（后验均值非 Lasso 解且不稀疏）。

3. **降维回归通用模型与原空间约束映射（Eqs. (6.16)–(6.18)，`[p.261-262, L457-L550]`）**
   - **线性组合特征（Eq. 6.16）**：
     $$Z_m = \sum_{j=1}^{p} \phi_{jm} X_j, \qquad m = 1, \dots, M \quad (M < p)$$
   - **降维最小二乘回归（Eq. 6.17）**：
     $$y_i = \theta_0 + \sum_{m=1}^{M} \theta_m z_{im} + \epsilon_i, \qquad i = 1, \dots, n$$
   - **等价原始系数约束（Eq. 6.18）**：
     $$\sum_{m=1}^{M} \theta_m z_{im} = \sum_{j=1}^{p} \left(\sum_{m=1}^{M} \theta_m \phi_{jm}\right) x_{ij} = \sum_{j=1}^{p} \beta_j x_{ij}, \qquad \text{其中 } \beta_j = \sum_{m=1}^{M} \theta_m \phi_{jm}$$
   - **退化边界**：若 $M = p$ 且 $Z_1, \dots, Z_p$ 线性无关，则式 (6.18) 不再施加任何约束，式 (6.17) 严格等价于原空间 OLS。

4. **100 城市数据集第一主成分表达式与单位范数约束（Eqs. (6.19)–(6.20)，`[p.263, L585-L606]`）**
   $$Z_1 = 0.839 \times (\text{pop} - \overline{\text{pop}}) + 0.544 \times (\text{ad} - \overline{\text{ad}})$$
   $$z_{i1} = 0.839 \times (\text{pop}_i - \overline{\text{pop}}) + 0.544 \times (\text{ad}_i - \overline{\text{ad}}), \qquad i = 1, \dots, 100$$
   - **优化目标与约束**：在 $\phi_{11}^2 + \phi_{21}^2 = 1$ 约束下最大化 $\text{Var}\!\big(\phi_{11}(\text{pop}-\overline{\text{pop}}) + \phi_{21}(\text{ad}-\overline{\text{ad}})\big)$。验算：$0.839^2 + 0.544^2 \approx 0.7039 + 0.2959 = 0.9999 \approx 1$。
   - **术语区分**：$\phi_{11}=0.839, \phi_{21}=0.544$ 为主成分**载荷（loadings）**；$z_{11}, \dots, z_{n1}$ 为主成分**得分（scores）**。

---

## 3. 关键图表、实证数据、历史案例与具体数字

1. **Figure 6.7：Lasso（左）与 Ridge（右）的约束区域与 RSS 椭圆等高线（`[p.255, L6-L23]`）**：
   - 蓝色实心区分别为 $|\beta_1|+|\beta_2|\le s$（菱形）与 $\beta_1^2+\beta_2^2\le s$（圆形），红色椭圆为围绕 $\hat{\boldsymbol{\beta}}$ 的 RSS 等高线；左图椭圆首触菱形纵轴顶点，产生严格零解 $\beta_1 = 0$（仅留 $\beta_2$）；右图切点落在非坐标轴圆弧上，两系数皆非零。

2. **Figure 6.8 与 Figure 6.9：Lasso vs Ridge 稠密与稀疏场景对比仿真（`[p.255-257, L35-L150]`）**：
   - **共同基准**：$p = 45$ 预测变量、$n = 50$ 观测；左图横轴 $\lambda \in [0.02, 50.00]$，右图以训练 $R^2$ 为统一横轴对比 Lasso（实线）与 Ridge（虚线）。
   - **Figure 6.8（稠密场景，45/45 变量全有效）**：纵轴 MSE $0 \sim 60$，右图训练 $R^2 \in [0.0, 1.0]$；Ridge 方差略低于 Lasso，取得略低的最小测试 MSE。
   - **Figure 6.9（稀疏场景，仅 2/45 变量有效）**：纵轴 MSE $0 \sim 100$，右图训练 $R^2 \in [0.4, 1.0]$；Lasso 在平方偏差、方差、测试 MSE 全面显著胜出。

3. **Figure 6.10：正交特例下 Ridge 与 Lasso 收缩函数图（`[p.258, L194-L226]`）**：
   - 横纵轴 $y_j$ 与系数估计范围 $-1.5 \sim 1.5$；左图 Ridge 呈过原点的低斜率直线（等比收缩），右图 Lasso 在 $[-\lambda/2, \lambda/2]$ 区间水平贴零、区间外与 $45^\circ$ OLS 虚线平行平移（软阈值）。

4. **Figure 6.11：高斯先验 vs 双指数（Laplace）先验密度图（`[p.259, L272-L308]`）**：
   - 横轴 $\beta_j \in [-3, 3]$，纵轴 $g(\beta_j) \in [0.0, 0.7]$；右图双指数先验在 $\beta_j = 0$ 处呈现尖峰（峰高近 $0.7$），左图高斯先验在零点附近明显更平缓宽厚。

5. **Figure 6.12：`Credit` 数据集 Ridge 回归 LOOCV 选 $\lambda$（`[p.260, L345-L390]`）**：
   - 横轴 $\lambda \in [5\times 10^{-3}, 5\times 10^0]$；左图 CV 误差纵轴仅在 $25.0 \sim 25.6$ 狭窄区间波动，右图标准化系数 $-300 \sim 300$；垂直虚线标示 LOOCV 选出的较小 $\lambda$，下凹极浅。

6. **Figure 6.13：稀疏模拟数据（$p=45, n=50$，2 信号 + 43 噪声）Lasso 10 折 CV（`[p.260-261, L391-L445]`）**：
   - 横轴相对 $\ell_1$ 范数 $\|\hat{\boldsymbol{\beta}}^L_\lambda\|_1/\|\hat{\boldsymbol{\beta}}\|_1 \in [0.0, 1.0]$；左图 10 折 CV MSE 范围 $0 \sim 1400$，右图标准化系数范围 $-5 \sim 15$。
   - **实证结果**：CV 最优 $\lambda$ 精准只保留 2 个彩色信号变量，全部 43 个灰色噪声变量归零；而右端 OLS 解（比值 $=1.0$）仅识别出 1 个信号变量的大系数。

7. **Figure 6.14：100 城市人口（`pop`）与广告支出（`ad`）PCA 散点图（`[p.262-263, L487-L506, L572-L613]`）**：
   - 样本量 $n = 100$ 个城市；`pop` 单位为万人（横轴 $10 \sim 70$），`ad` 单位为千美元（纵轴 $0 \sim 35$）；绿色实线为第一主成分 PC1（载荷 $0.839, 0.544$），蓝色虚线为第二主成分 PC2。
   - **Footnote 6 澄清**：该 100 城市数据集**不同于**第 3 章讨论的 `Advertising` 数据集。

---

## 4. 边界条件、反例、局限性与常见误区

1. **误区一：“Lasso 在预测精度上总是优于 Ridge”（`[p.255-256, L87-L104]`）**：
   - **反例（Fig. 6.8）**：当真实数据生成过程是**稠密信号**（大量特征各自贡献相近幅度的效应）时，Lasso 的稀疏偏置反而带来更高方差，**Ridge 预测误差低于 Lasso**。不可盲目崇拜 Lasso，应通过交叉验证依数据特征选择。
2. **误区二：“贝叶斯视角下，Lasso 等于拉普拉斯先验的后验均值”（`[p.259, L329-L333]`）**：
   - **关键区分**：高斯先验下后验分布对称正态，故 Ridge 既是后验众数（MAP）也是后验均值；但拉普拉斯先验下，**只有后验众数（MAP）才是 Lasso 解**——其**后验均值并非 Lasso 解，而且根本不会产生稀疏（严格为零）的系数向量**！
3. **误区三：“用 $\lambda$ 作为横轴可以直接横向比较 Ridge 与 Lasso 的路径性能”（`[p.256, L79-L82]`）**：
   - $\ell_2$ 惩罚与 $\ell_1$ 惩罚下的 $\lambda$ 尺度不可通约，因此 Fig. 6.8 与 Fig. 6.9 专门采用**训练集 $R^2$**（或相对范数收缩比）作为共同横轴索引对比两类正则化模型。
4. **正交闭式解（软阈值 / 等比收缩）的严格前提边界（`[p.257-258, L156-L160, L257-L262]`）**：
   - 式 (6.14) 与 (6.15) 仅在 $n = p$、$X = I_p$ 且无截距的理想正交条件下严格成立；面对一般相关特征矩阵 $X$ 时不存在如此简单的逐分量解耦公式，仅可作为定性直觉近似。
5. **交叉验证选出 $\lambda^*$ 后忘记“全量重训”以及过度复杂化的陷阱（`[p.260, L381-L390]`）**：
   - 交叉验证仅用于确定超参数 $\lambda^*$，最终交付模型必须**用 $\lambda^*$ 在全部可用数据上重新拟合**；同时，当 CV 曲线像 Fig. 6.12 那样最优 $\lambda$ 极小且谷底很浅时，正则化几乎未带来实质改善，退回简单 OLS 往往更稳妥。
6. **PCA 中单位载荷约束不可省略（`[p.263, L596-L599]`）**：
   - 最大化投影方差 $\text{Var}(\sum \phi_{j1} X_j)$ 若不加归一化约束 $\sum \phi_{j1}^2 = 1$，优化问题是无界的（将 $\phi$ 放大任意倍即可令方差趋于 $\infty$）。
7. **降维方法取满维度 $M = p$ 时毫无降维/正则化效果（`[p.262, L547-L550]`）**：
   - 当 $M = p$ 且 $Z_1, \dots, Z_p$ 线性无关时，降维回归退化为普通最小二乘回归，完全失去控方差作用；只有 $M \ll p$ 时才能以可控偏差换取方差下降。

---

## 5. 原文位置锚点索引

| 原文 PDF 页码 | 原书页码 | 行号范围 | 核心内容摘要 |
| :---: | :---: | :---: | :--- |
| `[p.255]` | `book p.247` | `L6-L38` | Figure 6.7（Lasso 菱形尖角 vs Ridge 圆形几何切点）；高维多面体/多胞体推广；Lasso vs Ridge 对比引言 |
| `[p.256]` | `book p.248` | `L42-L109` | Figure 6.8（稠密 45 信号仿真，以训练 $R^2$ 横比，Ridge 略胜）；稀疏 vs 稠密适用边界总结与 CV 择优 |
| `[p.257]` | `book p.249` | `L113-L190` | Figure 6.9（稀疏 2/45 信号仿真，Lasso 全面胜出）；高效全路径算法；正交特例目标 Eqs. (6.11)–(6.13) |
| `[p.258]` | `book p.250` | `L193-L268` | Figure 6.10 与闭式解 Eqs. (6.14)–(6.15)（等比收缩 vs 软阈值 soft-thresholding）；贝叶斯解释引言 |
| `[p.259]` | `book p.251` | `L271-L340` | Figure 6.11（高斯 vs 双指数先验）；后验众数 vs 后验均值关键辨析（Lasso 非后验均值） |
| `[p.260]` | `book p.252` | `L344-L405` | Figure 6.12（`Credit` Ridge LOOCV 曲线）；6.2.3 调优参数选择完整流程；稀疏信号/噪声变量定义 |
| `[p.261]` | `book p.253` | `L408-L482` | Figure 6.13（稀疏模拟 Lasso 10 折 CV 精准恢复 2 信号 vs OLS 失效）；6.3 降维方法引言与 Eqs. (6.16)–(6.17) |
| `[p.262]` | `book p.254` | `L486-L561` | Figure 6.14（100 城市 `pop` vs `ad` PC1/PC2 图）；原空间系数约束 Eq. (6.18) 与 $M=p$ 退化边界；6.3.1 PCR 引言 |
| `[p.263]` | `book p.255` | `L565-L613` | PCA 概览、最大方差与最小垂直距离双重解释、Eqs. (6.19)–(6.20) 载荷与得分数值式、单位约束与 Footnote 6 |
