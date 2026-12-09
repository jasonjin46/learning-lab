# 精读笔记：`01_islp_complete.pdf` — `chunk_0023` (23/71)

- **文档**：*An Introduction to Statistical Learning with Applications in Python (ISLP)* (`sources/ml-tree-models/public_sources/01_islp_complete.pdf`, `doc_id=public_sources_01_islp_complete_a672ba`)
- **分块位置**：`p.179–186`（原书印刷页码 `p.170–177`），对应 **Chapter 4: Classification** 的 `§4.6.2 Poisson Regression on the Bikeshare Data`（主体）、`§4.6.3 Generalized Linear Models in Greater Generality`、`§4.7 Lab: Logistic Regression, LDA, QDA, and KNN`（`§4.7.1 The Stock Market Data` 与 `§4.7.2 Logistic Regression` 前半段）

---

## 1. 本块核心论点与完整逻辑链

本块由“计数响应的 Poisson 回归建模 → 广义线性模型（GLM）的统一理论框架 → 股票市场数据 `Smarket` 上的 Python 逻辑回归实战及训练集乐观偏差警示”三部分构成：

1. **Poisson 回归与 `Bikeshare` 实证对比（§4.6.2 续）[p.179–181]**
   - **从固定均值 Poisson 分布到协变量驱动的回归**：Poisson 分布（Eq. 4.35）天然取值于非负整数，且核心性质是**均值等于方差** $\lambda = \mathbb{E}(Y) = \mathrm{Var}(Y)$，因此自动具备“均值越大、方差越大”的尺度特征 [p.179]。
   - **为何对 $\log(\lambda)$ 建线性模型**：令 $\log(\lambda(X_1,\dots,X_p)) = \beta_0 + \sum_{j=1}^p \beta_j X_j$（Eq. 4.36），等价于 $\lambda(X) = \exp(\beta_0 + \sum_{j=1}^p \beta_j X_j)$（Eq. 4.37）。相比直接把 $\lambda$ 设为线性函数，对数变换**严格保证了任意协变量取值下预测期望 $\lambda > 0$（绝不出现负预测）** [p.179]。
   - **参数估计**：与逻辑回归一样，对 $n$ 个独立观测构造 Poisson 似然函数 $\ell(\beta_0,\dots,\beta_p)$（Eq. 4.38），通过极大似然估计（MLE）求解参数 [p.179]。
   - **Poisson 回归与线性回归在 `Bikeshare` 上的三大本质区别 [p.180–181]**：
     1. **乘法解释 vs 加法解释**：Poisson 中 $X_j$ 增加 1 单位，使期望骑行人数 $\mathbb{E}(Y)=\lambda$ 乘以因子 $\exp(\beta_j)$，而非加减绝对人数；
     2. **均值–方差联动 vs 恒定方差**：Poisson 隐含 $\mathrm{Var}(Y)=\mathbb{E}(Y)$，能自然匹配 `Bikeshare` 在好天气/高峰期方差同步放大的特征，但书中脚注 5 立即指出该数据实际存在**过度离散（overdispersion，真实方差远大于均值）**，导致表中的 $z$-统计量被系统性高估；
     3. **非负拟合值**：Poisson 彻底消除 OLS 中近 10%（9.6%）的负预测问题。

2. **广义线性模型（GLM）的统一抽象（§4.6.3）[p.181–182]**
   - 将前面学过的三种回归模型——线性回归、逻辑回归、Poisson 回归——提炼为同一套两步范式：
     1. **条件分布族**：给定 $X_1,\dots,X_p$，假设响应 $Y$ 来自**指数族（exponential family）**中的某一分布（高斯/正态、Bernoulli、Poisson；其他常见成员还有指数分布、Gamma 分布、负二项分布）；
     2. **连接函数（link function）$\eta$**：对条件均值 $\mathbb{E}(Y \mid X_1,\dots,X_p)$ 施加变换 $\eta(\cdot)$，使其等于协变量的线性组合（Eq. 4.42）。
   - 三大经典 GLM 的连接函数分别对应恒等变换 $\eta(\mu)=\mu$、logit 变换 $\eta(\mu)=\log(\mu/(1-\mu))$、对数变换 $\eta(\mu)=\log(\mu)$；该框架直接推广至 Gamma 回归、负二项回归等 [p.181–182]。

3. **Python 实战准备与 `Smarket` 股票数据的逻辑回归（§4.7.1–§4.7.2 前段）[p.182–186]**
   - **数据探索（§4.7.1）**：`Smarket` 包含 2001–2005 年共 1,250 个交易日的标普 500 指数日收益率（`Lag1`–`Lag5`, `Volume`, `Today`, `Direction`）。相关矩阵显示过去滞后收益与当日收益相关性几乎为零，唯一显著相关是 `Year` 与 `Volume`（日均成交量随年份递增）[p.182–183]。
   - **全样本拟合陷阱（§4.7.2）**：用 `statsmodels` 的 `sm.GLM(..., family=sm.families.Binomial())`（等价于 `sm.Logit()`）拟合全数据后，所有预测变量的 $p$ 值均很大（最小仅 `Lag1` 的 $p=0.145$），并无清晰统计关联 [p.183–184]。尽管全样本混淆矩阵给出 52.2% 的准确率（错误率 47.8%），看似略胜随机猜，但这只是**训练集错误率（过分乐观，低估真实测试误差）** [p.185]。
   - **时序留出验证（2001–2004 训练，2005 测试）**：严格按时间切分（测试集为 2005 年 252 个交易日）后，模型在未来测试集上的准确率骤降至 **48.02%**（错误率 **51.98%**），**反不如随机抛硬币**——印证了仅凭前几日历史收益率难以预测未来股指涨跌的金融现实 [p.185–186]。

---

## 2. 数学公式、符号定义与成立前提/假设

> **PDF 抽取说明**：原 PDF 文本中 Eq. (4.38) 的连乘符号 $\prod$ 被抽成字符 `E`（`n E i=1`），下文已根据独立样本联合似然定义准确还原为 $\prod_{i=1}^n$。

1. **Poisson 分布的均值-方差恒等式与阶乘约定 [p.179]**
   $$\lambda = \mathbb{E}(Y) = \mathrm{Var}(Y) > 0, \qquad k! = k \times (k-1) \times \cdots \times 2 \times 1, \quad 0! \equiv 1$$

2. **Poisson 回归模型（Eq. 4.36 & Eq. 4.37）与似然函数（Eq. 4.38）[p.179]**
   $$\log\big(\lambda(X_1, \dots, X_p)\big) = \beta_0 + \beta_1 X_1 + \cdots + \beta_p X_p \quad \Longleftrightarrow \quad \lambda(X_1, \dots, X_p) = e^{\beta_0 + \beta_1 X_1 + \cdots + \beta_p X_p}$$
   $$\ell(\beta_0, \beta_1, \dots, \beta_p) = \prod_{i=1}^n \frac{e^{-\lambda(x_i)} \lambda(x_i)^{y_i}}{y_i!}, \quad \text{其中 } \lambda(x_i) = e^{\beta_0 + \beta_1 x_{i1} + \cdots + \beta_p x_{ip}}$$
   - **前提假设**：(1) 观测样本 $(x_i, y_i)$ 相互独立；(2) $Y_i \mid X_i \sim \mathrm{Poisson}(\lambda(x_i))$，隐含**等离散（equidispersion）假设** $\mathrm{Var}(Y_i \mid X_i) = \mathbb{E}(Y_i \mid X_i)$；(3) 对数期望与协变量呈线性关系。

3. **广义线性模型（GLM）统一形式（Eq. 4.39–4.42）[p.181–182]**
   - **线性回归（Eq. 4.39，Gaussian，恒等连接 $\eta(\mu)=\mu$）**：
     $$\mathbb{E}(Y \mid X_1,\dots,X_p) = \beta_0 + \beta_1 X_1 + \cdots + \beta_p X_p$$
   - **逻辑回归（Eq. 4.40，Bernoulli，logit 连接 $\eta(\mu)=\log\!\left(\frac{\mu}{1-\mu}\right)$）**：
     $$\mathbb{E}(Y \mid X_1,\dots,X_p) = \Pr(Y=1 \mid X_1,\dots,X_p) = \frac{e^{\beta_0 + \beta_1 X_1 + \cdots + \beta_p X_p}}{1 + e^{\beta_0 + \beta_1 X_1 + \cdots + \beta_p X_p}}$$
   - **Poisson 回归（Eq. 4.41，Poisson，对数连接 $\eta(\mu)=\log(\mu)$）**：
     $$\mathbb{E}(Y \mid X_1,\dots,X_p) = \lambda(X_1,\dots,X_p) = e^{\beta_0 + \beta_1 X_1 + \cdots + \beta_p X_p}$$
   - **一般 GLM 方程（Eq. 4.42）**：
     $$\eta\big(\mathbb{E}(Y \mid X_1,\dots,X_p)\big) = \beta_0 + \beta_1 X_1 + \cdots + \beta_p X_p$$
     前提：$Y \mid X$ 服从指数族（exponential family）分布（含 Gaussian, Bernoulli, Poisson, Exponential, Gamma, Negative Binomial 等），且经连接函数 $\eta$ 变换后的条件均值为协变量的线性函数。

---

## 3. 关键图表、实证数据、历史案例与具体数字

1. **Poisson 分布数值算例（$\lambda = 5$）[p.179]**：
   - $\Pr(Y=0) = e^{-5} = \mathbf{0.0067}$；$\Pr(Y=1) = 5e^{-5} = \mathbf{0.034}$；$\Pr(Y=2) = \frac{25}{2}e^{-5} = \mathbf{0.084}$。

2. **`Bikeshare` 数据集 Poisson 回归结果（Table 4.11 & Figure 4.15，基准天气为晴天 `clear`）[p.180]**：
   - `Intercept`：`4.12`（SE `0.01`，z `683.96`，p `0.00`）
   - `workingday`：`0.01`（SE `0.00`，z `7.5`，p `0.00` — **在 OLS Table 4.10 中 $p=0.48$ 不显著，在 Poisson 中变为高度显著**）
   - `temp`：`0.79`（SE `0.01`，z `68.43`，p `0.00`）
   - `weathersit[cloudy/misty]`：`-0.08`（SE `0.00`，z `-34.53`，p `0.00`）$\implies$ 乘子 $\exp(-0.08) = \mathbf{0.923}$（阴雾时平均骑行人数为晴天的 **92.3%**）
   - `weathersit[light rain/snow]`：`-0.58`（SE `0.00`，z `-141.91`，p `0.00`）$\implies$ 相比阴雾的增量系数 $-0.58 - (-0.08) = -0.50$，乘子 $\exp(-0.5) = \mathbf{0.607}$（小雨雪时平均骑行人数仅为阴雾时的 **60.7%**）
   - `weathersit[heavy rain/snow]`：`-0.93`（SE `0.17`，z `-5.55`，p `0.00`）
   - **Figure 4.15**：`mnth` 系数（范围约 −0.6 至 +0.2，春秋高冬季低）与 `hr` 系数（范围约 −2 至 +1，上下班高峰高、凌晨低）。

3. **`Smarket` 数据集（2001–2005 年，1,250 天标普 500 数据）逻辑回归实战结果 [p.182–186]**：
   - **全样本（$n=1{,}250$）GLM 二项族系数（`Out[7]`–`Out[8]`）[p.184]**：
     - `intercept`: `-0.1260` (SE `0.241`, z `-0.523`, p `0.601`)
     - `Lag1`: `-0.0731` (`-0.073074`, SE `0.050`, z `-1.457`, p `0.145`)
     - `Lag2`: `-0.0423` (`-0.042301`, SE `0.050`, z `-0.845`, p `0.398`)
     - `Lag3`: `0.0111` (`0.011085`, SE `0.050`, z `0.222`, p `0.824`)
     - `Lag4`: `0.0094` (`0.009359`, SE `0.050`, z `0.187`, p `0.851`)
     - `Lag5`: `0.0103` (`0.010313`, SE `0.050`, z `0.208`, p `0.835`)
     - `Volume`: `0.1354` (`0.135441`, SE `0.158`, z `0.855`, p `0.392`)
   - **前 10 个训练预测概率（`Out[10]`）[p.184]**：紧贴 0.5 附近（`0.5071, 0.4815, 0.4811, 0.5152, 0.5108, 0.5070, 0.4927, 0.5092, 0.5176, 0.4888`）。
   - **全样本训练集混淆矩阵（`Out[12]`–`Out[13]`）[p.185]**：
     - 预测 Down & 真实 Down = `145`；预测 Down & 真实 Up = `141`；
     - 预测 Up & 真实 Down = `457`；预测 Up & 真实 Up = `507`；
     - 训练准确率 = `(507+145)/1250 = 0.5216`（**52.2%**），训练错误率 = **47.8%**。
   - **时序留出集（2001–2004 训练 $n=998$；2005 测试 $n=252$）混淆矩阵（`Out[14]`、`Out[17]`–`Out[18]`）[p.185–186]**：
     - 预测 Down & 真实 Down = `77`；预测 Down & 真实 Up = `97`；
     - 预测 Up & 真实 Down = `34`；预测 Up & 真实 Up = `44`；
     - 测试准确率 = `(77+44)/252 = 0.4802`（**48.0%**），测试错误率 = **0.5198（52.0%）**。

---

## 4. 边界条件、反例、局限性与常见误区

1. **核心警示：Poisson 回归的过度离散（Overdispersion）导致 $z$-值与显著性严重虚高 [p.180–181, Footnote 5]**
   - 虽然 Table 4.11 显示 `workingday`（$z=7.5, p=0.00$）等所有变量都极端显著，但书中在 Footnote 5 明确提醒：**`Bikeshare` 的实际方差远大于均值（overdispersion）**，违背了标准 Poisson 分布 $\mathrm{Var}(Y)=\mathbb{E}(Y)$ 的刚性约束，从而使标准误偏小、$z$-值虚高。实务中绝不能直接轻信未校正过度离散的 Poisson 回归 $p$-值（需要采用如准泊松或负二项回归等方法校正）。
2. **误区：用线性加法直觉去解读 Poisson 回归系数 [p.180]**
   - Poisson 系数作用在对数均值尺度上，必须做指数变换 $\exp(\beta_j)$ 转化为**相对倍率（百分比变化）**；两水平之间的相对差异也对应系数的差值取指数（如晴→阴为 $\exp(-0.08)$，阴→雨雪为 $\exp(-0.58-(-0.08))=\exp(-0.5)$）。
3. **反例与误区：把 52.2% 的样本内训练准确率当成“战胜市场”的证据 [p.185–186]**
   - 全样本评估同一 1,250 条数据得到 52.2% 准确率看似有效，但严格按时间顺序用 2001–2004 预测未来 2005 年后，准确率立刻跌破 50% 至 48.0%。这凸显了两项硬约束：(a) 评估泛化能力必须使用**独立留出测试集**；(b) 金融时间序列尤其需要**时间前后切分**，模拟真实的“用过去预测未来”。
4. **工程接口细节：`ISLP.confusion_table` 与 `sklearn` 行列转置差异 [p.185]**
   - `ISLP` 的 `confusion_table(predicted, truth)` 第一参数为**预测标签**（行）、第二参数为**真实标签**（列），是对 `sklearn.metrics.confusion_matrix` 做了转置并附加行列名；读表或换用原生 `sklearn` 时需谨防行列互换导致误读 TP/FP/FN/TN。
5. **工程接口细节：`statsmodels` 中 `sm.GLM` 的默认行为与 `predict()` [p.183–184]**
   - 使用 `sm.GLM()` 拟合逻辑回归时**必须显式传入 `family=sm.families.Binomial()`**（否则默认拟合高斯族）；且 `results.predict()` 若不传入 `exog` 参数，默认返回**训练集**而非测试集的预测概率。

---

## 5. 原文位置锚点索引

| PDF 页码 | 原书页码 | 对应章节 / 核心图表与公式 |
| :--- | :--- | :--- |
| `[p.179]` | `p.170` | §4.6.2 续：$\lambda=\mathbb{E}(Y)=\mathrm{Var}(Y)$、$\lambda=5$ 数值算例、Eq. (4.36)–(4.37) Poisson 回归、Eq. (4.38) 似然函数 |
| `[p.180]` | `p.171` | §4.6.2 续：Table 4.11（Poisson 回归系数）、Fig. 4.15（月/时系数）、乘法解释（0.923 与 0.607 算例） |
| `[p.181]` | `p.172` | §4.6.2 末：均值-方差关系、**Footnote 5 过度离散（overdispersion）警示**、非负预测；§4.6.3 GLM Eq. (4.39)–(4.41) |
| `[p.182]` | `p.173` | §4.6.3 末：连接函数 Eq. (4.42)、指数族（Gamma/负二项等）；§4.7.1 `Smarket` 数据集介绍与库导入 |
| `[p.183]` | `p.174` | §4.7.1 续：`Smarket.corr()`（仅 `Year` 与 `Volume` 显著相关）；§4.7.2 `sm.GLM(..., family=Binomial())` 建模 |
| `[p.184]` | `p.175` | §4.7.2 续：全样本系数表 `Out[7]`、`params`/`pvalues`/`predict()` 输出（最小 $p=0.145$） |
| `[p.185]` | `p.176` | §4.7.2 续：`confusion_table`（52.2% 训练准确率乐观偏差警告）、`train = (Smarket.Year < 2005)` 时序切分（测试集 252 行） |
| `[p.186]` | `p.177` | §4.7.2 续：2005 测试集拟合与预测、`Out[17]` 混淆矩阵（测试准确率 48.02%、错误率 51.98%，劣于随机猜测） |
