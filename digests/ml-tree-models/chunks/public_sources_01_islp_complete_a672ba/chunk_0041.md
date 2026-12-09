# 精读笔记：《An Introduction to Statistical Learning with Applications in Python (ISLP)》— `chunk_0041`

- **来源文档**：`sources/ml-tree-models/public_sources/01_islp_complete.pdf`（`doc_id=public_sources_01_islp_complete_a672ba`）
- **分块编号**：`chunk_0041`（41/71）
- **位置锚点**：PDF `p.326-335`（原书印刷页码 `p.318-327`，对应第 7 章 `7.8 Lab: Non-Linear Modeling` 续篇至 `7.9 Exercises` 第 1–9 题）

---

## 1. 本块核心论点与完整逻辑链

本块承接第 7 章“超越线性（Moving Beyond Linearity）”的 Python 实验课（`7.8.3` 广义可加模型 GAM 续篇与 `7.8.4` 局部回归），随后进入第 7 章概念题与部分应用题（`7.9 Exercises`）[p.326-335 / 书p.318-327]。整体逻辑链条清晰划分为四个阶段：

1. **单变量光滑样条 GAM 的平滑度与自由度控制（`pygam` 实操）** `[p.326-327 / 书p.318-319]`：
   - `pygam` 库要求特征输入必须是二维矩阵（因此一维向量 `age` 需通过 `reshape(-1, 1)` 转为二维数组，`-1` 表示由 NumPy 自动推断行数）。
   - 控制光滑样条（smoothing spline）灵活度有两种等价路径：
     - **直接调惩罚系数 $\lambda$**：利用 `np.logspace(-2, 6, 5)` 在对数尺度上扫描 $\lambda \in [10^{-2}, 10^6]$，观察曲线从过拟合抖动向线性平滑演变；也可用 `gam.gridsearch(X_age, y)` 自动搜索最优 $\lambda$。
     - **指定有效自由度（degrees of freedom, `df`）**：通过 `ISLP.pygam` 提供的辅助函数 `approx_lam(X_age, age_term, df)` 反解出对应的 $\lambda$，并用 `degrees_of_freedom()` 验证。作者特别强调：`pygam` 光滑样条的自由度包含未受惩罚的截距项与线性项（至少为 2），因此在绘图中若想让标签 `df=1` 对应纯线性拟合，实际传参必须为 `df + 1`（例如 `df in [1, 3, 4, 8, 15]` 对应传入 `df+1`）。

2. **多变量广义可加模型（GAM）的两种构建范式与偏依赖图（PDP）构造机理** `[p.327-330 / 书p.319-322]`：
   - **范式 A：基于自然样条基函数 + `sm.OLS()` 手工搭建（模型 7.16）**：将 `NaturalSpline(df=4)` 对 `age`、`NaturalSpline(df=5)` 对 `year` 以及 `pd.get_dummies(Wage['education'])` 全部独热哑变量列水平拼接为设计矩阵 `X_bh`（因保留了 `education` 全部类别指示列，截距项已冗余，故不额外加截距）。由此揭示一个关键洞察：**使用固定基函数（如自然样条）的 GAM 本质上就是一个大型普通最小二乘线性回归**。
   - **手工构造偏依赖图（Partial Dependence Plot, PDP）的三步机理** `[p.327-328 / 书p.319-320]`：
     1. 为目标变量（如 `age`）构造长度为 100 的等距网格 `age_grid`，复制出 100 行同列数矩阵 `X_age_bh`；
     2. 将矩阵的每一行都填充为训练设计矩阵 `X_bh` 各列的均值（固定所有其他变量为训练集平均水平）；
     3. 仅将对应 `age` 的前 4 列替换为 `ns_age.transform(age_grid)`（同理 `year` 替换第 `4:9` 列），调用 `gam_bh.get_prediction()` 获取预测均值和 95% 置信区间（`alpha=0.05`），最后整体减去 `partial_age.mean()` 实现中心化绘图。
   - **范式 B：基于光滑样条的 `pygam.LinearGAM` 联合拟合**：通过 `s_gam(0) + s_gam(1, n_splines=7) + f_gam(2, lam=0)` 同时拟合 `age`、`year`（因仅含 7 个唯一年份值故设 `n_splines=7`）和分类变量 `education`（用 `.cat.codes` 转整数编码，设 `lam=0` 防止对类别系数施加收缩惩罚）。默认 `lam=0.6` 较武断且曲线偏抖，用 `approx_lam(..., df=4+1)` 分别将 `age` 与 `year` 设定为 4 个有效自由度（外加 1 个截距自由度），再借助 `ISLP.pygam.plot_gam()` 直接绘制偏依赖图。

3. **GAM 嵌套模型的 ANOVA 检验与 Logistic GAM 的完全分离陷阱** `[p.330-332 / 书p.322-324]`：
   - 利用 `anova_gam(gam_0, gam_linear, gam_full)` 依次检验三个嵌套模型：$M_1$（不含该变量）、$M_2$（线性项 `l_gam(..., lam=0)`）、$M_3$（光滑样条项 `s_gam(...)`）。
   - 对 `year` 检验表明：加入线性项高度显著（$p=0.002$），但从线性升级到非线性样条无显著收益（$p=0.436$），故优选 $M_2$；对 `age` 检验则表明线性项与非线性样条项均极度显著（$p=0.000$），确证年龄与工资存在强非线性关系。
   - 分类情形下用 `LogisticGAM` 预测高收入 `high_earn` 时，发现 `education` 第一档（`'1. < HS Grad'`）效应扁平且误差棒极大；通过 `pd.crosstab` 排查发现该组**没有任何高收入样本**（二分类完全分离问题）。剔除该类别并重建特征矩阵（同时减 1 规避 `pygam` 的类别编码索引 bug）后，得到合理的偏依赖曲线。

4. **局部回归（LOWESS）与第 7 章核心数学习题推导结构** `[p.332-335 / 书p.324-327]`：
   - `7.8.4` 使用 `sm.nonparametric.lowess` 拟合局部线性回归，比较邻域跨度 `frac=0.2` 与 `frac=0.5`（跨度越大越平滑），并指出 `pygam` 不支持在 GAM 中嵌入局部回归算子。
   - `7.9` 概念题 1–5 聚焦四大数学基石：截断幂基构成三次样条的 $C^0/C^1/C^2$ 连续性证明（题 1）、广义 $m$ 阶导数粗糙度惩罚在 $\lambda \to \infty$ 与 $\lambda=0$ 时的退化极限（题 2、题 5）、分段基函数线性回归显式求值（题 3、题 4）；应用题 6–9 涵盖 `Wage`、`Auto`、`Boston`（`dis` 预测 `nox`）的多项式回归、阶梯函数与回归样条交叉验证实战。

---

## 2. 数学公式、符号定义与成立前提/假设

### 2.1 三次回归样条（单节点 $\xi$）截断幂基表示（概念题 1） `[p.333-334 / 书p.325-326]`
$$f(x) = \beta_0 + \beta_1 x + \beta_2 x^2 + \beta_3 x^3 + \beta_4 (x - \xi)_+^3$$
其中截断幂基函数定义为：
$$(x - \xi)_+^3 = \begin{cases} (x - \xi)^3, & x > \xi \\ 0, & x \le \xi \end{cases}$$
- **分段展开逻辑**：
  - 当 $x \le \xi$ 时，$f_1(x) = a_1 + b_1 x + c_1 x^2 + d_1 x^3$，系数为 $a_1=\beta_0, b_1=\beta_1, c_1=\beta_2, d_1=\beta_3$。
  - 当 $x > \xi$ 时，展开 $(x-\xi)^3 = x^3 - 3\xi x^2 + 3\xi^2 x - \xi^3$，得 $f_2(x) = a_2 + b_2 x + c_2 x^2 + d_2 x^3$，其中 $a_2=\beta_0-\beta_4\xi^3, b_2=\beta_1+3\beta_4\xi^2, c_2=\beta_2-3\beta_4\xi, d_2=\beta_3+\beta_4$。
- **光滑性验证前提**：利用单变量微积分 $f_1'(x) = b_1 + 2c_1 x + 3d_1 x^2$ 与 $f_1''(x) = 2c_1 + 6d_1 x$，无论 $\beta_0,\dots,\beta_4$ 取何实数值，在节点 $\xi$ 处恒满足 $f_1(\xi)=f_2(\xi)$、$f_1'(\xi)=f_2'(\xi)$、$f_1''(\xi)=f_2''(\xi)$（即 $C^2$ 连续，但三阶导数跃变 $6\beta_4$）。

### 2.2 广义 $m$ 阶导数惩罚光滑样条目标函数（概念题 2 与题 5） `[p.334 / 书p.326]`
> **PDF 文本提取修复说明**：原文提取文本中 `> n 0 i=1` 为求和符号 $\sum_{i=1}^n$、`L 7 g(m)(x) 82 dx ?` 为积分惩罚项 $\int \left[g^{(m)}(x)\right]^2 dx$，以下已严格还原为标准 LaTeX。

$$\hat{g} = \arg\min_g \left\{ \sum_{i=1}^n (y_i - g(x_i))^2 + \lambda \int \left[g^{(m)}(x)\right]^2 dx \right\}$$
- **符号定义**：$n$ 为训练样本量；$(x_i, y_i)$ 为第 $i$ 个观测；$g^{(m)}(x)$ 为函数 $g$ 的 $m$ 阶导数（约定 $g^{(0)} = g$）；$\lambda \ge 0$ 为非负平滑惩罚参数。
- **关键极限与前提分析**（题 2 & 题 5）：
  - $\lambda = \infty, m=0$：迫使 $\int g(x)^2 dx = 0 \implies \hat{g}(x) \equiv 0$。
  - $\lambda = \infty, m=1$：迫使 $g'(x) \equiv 0 \implies \hat{g}(x) = \bar{y}$（常数函数）。
  - $\lambda = \infty, m=2$：迫使 $g''(x) \equiv 0 \implies$ 最小二乘直线拟合。
  - $\lambda = \infty, m=3$：迫使 $g'''(x) \equiv 0 \implies$ 最小二乘二次多项式拟合。
  - $\lambda = 0$（任意 $m$）：惩罚项消失，$\hat{g}$ 退化为精确穿过所有样本点的插值曲线（假设 $x_i$ 互异时训练 RSS $= 0$）。
  - **题 5 比较 $\hat{g}_1$（$m=3$）与 $\hat{g}_2$（$m=4$）**：当 $\lambda \to \infty$ 时，$\hat{g}_1$ 限制在二次多项式空间，而 $\hat{g}_2$ 限制在三次多项式空间（严格更灵活），因此 $\hat{g}_2$ 的训练 RSS 不高于 $\hat{g}_1$；测试 RSS 取决于真实函数形态与偏差-方差权衡；当 $\lambda=0$ 时两者不受惩罚约束，均为插值曲线（训练 RSS 同为 0）。

### 2.3 分段基函数线性回归显式表达式（概念题 3 与题 4） `[p.334 / 书p.326]`
- **题 3**：$Y = \beta_0 + \beta_1 b_1(X) + \beta_2 b_2(X) + \epsilon$，其中 $b_1(X)=X$，$b_2(X)=(X-1)^2 I(X \ge 1)$，估计系数 $\hat{\beta}_0=1, \hat{\beta}_1=1, \hat{\beta}_2=-2$，区间 $X \in [-2, 2]$（$X<1$ 为直线 $1+X$，$X \ge 1$ 为向下开口抛物线 $1+X-2(X-1)^2$，在 $X=1$ 处连续且一阶可导）。
- **题 4**：$b_1(X) = I(0 \le X \le 2) - (X - 1)I(1 \le X \le 2)$，$b_2(X) = (X - 3)I(3 \le X \le 4) + I(4 < X \le 5)$，估计系数 $\hat{\beta}_0=1, \hat{\beta}_1=1, \hat{\beta}_2=3$，区间 $X \in [-2, 6]$（存在多个间断点与斜率突变）。

---

## 3. 关键图表、实证数据、历史案例与具体数字

1. **`Wage` 数据集（`n = 3000`）单变量自由度验证** `[p.326-327 / 书p.318-319]`：
   - 扫描 $\lambda \in \{10^{-2}, 10^0, 10^2, 10^4, 10^6\}$（`np.logspace(-2, 6, 5)`）。
   - 调用 `approx_lam(X_age, age_term, 4)` 反解后，实际核验自由度 `degrees_of_freedom(X_age, age_term) = 4.000000100004728`。
   - 自由度对比曲线取 `df in [1, 3, 4, 8, 15]`（实际传参 `df+1`）。
   - `year` 取值范围为 `2003`–`2009`，恰好 `7` 个唯一取值（因此设置 `n_splines=7`）。
   - 手工 GAM（`gam_bh`）使用 `NaturalSpline(df=4)`（`age`，占列 `0:4`）与 `NaturalSpline(df=5)`（`year`，占列 `4:9`），网格点均为 `100` 个，置信水平为 95%（`alpha=0.05`）。

2. **GAM 嵌套模型 ANOVA 实证数值表** `[p.330-331 / 书p.322-323]`：
   - **`year` 变量检验（`Out[37]`）**：
     | 模型 | 含义 | Deviance | df | deviance_diff | df_diff | $F$ 统计量 | $p$ 值 |
     | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: |
     | 0 (`gam_0`) | 排除 `year` | `3714362.366` | `2991.004` | NaN | NaN | NaN | NaN |
     | 1 (`gam_linear`) | 线性 `year` | `3696745.823` | `2990.005` | `17616.543` | `0.999` | `14.265` | `0.002` |
     | 2 (`gam_full`) | 4-df 样条 `year` | `3693142.930` | `2987.007` | `3602.894` | `2.998` | `0.972` | `0.436`（正文写作 `0.435`） |
   - **`age` 变量检验（`Out[38]`）**：
     | 模型 | 含义 | Deviance | df | deviance_diff | df_diff | $F$ 统计量 | $p$ 值 |
     | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: |
     | 0 (`gam_0`) | 排除 `age` | `3975443.045` | `2991.001` | NaN | NaN | NaN | NaN |
     | 1 (`gam_linear`) | 线性 `age` | `3850246.908` | `2990.001` | `125196.137` | `1.000` | `101.270` | `0.000` |
     | 2 (`gam_full`) | 4-df 样条 `age` | `3693142.930` | `2987.007` | `157103.978` | `2.993` | `42.448` | `0.000` |

3. **其他实证配置与习题数据集** `[p.331-335 / 书p.323-327]`：
   - `LogisticGAM` 默认迭代参数：`max_iter=100`, `tol=0.0001`, `fit_intercept=True`，回调函数含 `[Deviance(), Diffs(), Accuracy()]`。
   - `LOWESS` 局部线性回归测试两个跨度参数：`span = 0.2`（每次拟合使用 20% 邻域样本）与 `span = 0.5`（50% 邻域样本）。
   - 应用题涉及数据集：`Wage`（`age`, `wage`, `maritl`, `jobclass`）、`Auto`、`Boston`（`dis`：到 5 个波士顿就业中心的加权平均距离；`nox`：氮氧化物浓度，单位 parts per 10 million；多项式阶数 `1` 至 `10`、`bs()` 回归样条 `df=4`）。

---

## 4. 边界条件、反例、局限性与常见误区

1. **`pygam` 自由度计数包含截距项的“+1”陷阱** `[p.326-327, p.329 / 书p.318-319, 321]`：
   - `pygam` 中光滑样条的自由度把未受惩罚的截距项和线性项都算在内，因此最小自由度是 2（对应直线拟合）。如果直接把“期望的曲线自由度 `df`”传给 `approx_lam` 而忘了 `+1`，会导致实际拟合比预期少 1 个自由度（例如传入 1 会出边界问题或无法区分截距）。
2. **默认平滑参数 `lam=0.6` 与分类变量的错误收缩** `[p.329 / 书p.321]`：
   - `pygam` 的 `s_gam()` 默认 `lam=0.6` 具有高度随意性，容易造成欠平滑（wiggly）；对分类因子项 `f_gam()` 若不显式设置 `lam=0`，`pygam` 会默认对其系数施加岭式收缩，扭曲类别效应估计。
3. **Python 对象原地修改副作用** `[p.329 / 书p.321]`：
   - `age_term = gam_full.terms[0]` 获取的是引用，修改 `age_term.lam = ...` 会同步修改 `gam_full.terms[0]` 内部属性，并在后续复用 `age_term` 构建 `gam_0`、`gam_linear`、`gam_logit` 时继承该固定 $\lambda$。
4. **Logistic 回归中的完全分离（Zero-cell / Separation）灾难与 `pygam` 编码 Bug** `[p.331-332 / 书p.323-324]`：
   - 当某类别（如 `'1. < HS Grad'`）中响应变量 `high_earn` 全部为 0（没有任何正例）时，对数几率极大似然估计趋向 $-\infty$，导致置信区间爆炸、其余类别相对效应被压缩得几乎扁平。必须先用交叉表排查并剔除该组后再拟合。
   - **软件缺陷警示**：剔除第 0 类后，剩余类别的 `cat.codes` 从 1 开始而非 0，会触发 `pygam` 的 bug，必须手动执行 `Wage_['education'].cat.codes - 1` 重新从 0 编号。
5. **独热编码与截距项的共线性边界** `[p.327 / 书p.319]`：
   - 手工用 `sm.OLS()` 拟合含分类变量的 GAM 时，若用 `pd.get_dummies()` 保留了全部 $K$ 个指示列，则截距项与这 $K$ 列之和完全线性相关，必须省略截距项。
6. **库能力边界：`pygam` 不支持局部回归项** `[p.332 / 书p.324]`：
   - 与 R 语言的 `gam` 包不同，`pygam` 无法在 GAM 中将局部回归（LOWESS）作为某个加性分量，只能通过 `statsmodels.nonparametric.lowess` 单独拟合一维局部回归。
7. **文本与输出微小差异核对** `[p.330 / 书p.322]`：
   - `Out[37]` 表格中 `gam_full` 相对 `gam_linear` 的 $p$ 值为 `0.436`，但紧随其后的正文中写为 `p-value=0.435`（四舍五入笔误，不影响不拒绝原假设的结论）。

---

## 5. 原文位置锚点索引

| 原文位置（PDF / 原书页码） | 章节与核心内容 |
| :--- | :--- |
| `[p.326 / 书p.318]` | `7.8.3` 续：`LinearGAM` 二维矩阵输入、`np.logspace(-2,6,5)` 扫描 $\lambda$、`gridsearch()`、`approx_lam()` 与 `degrees_of_freedom()` |
| `[p.327 / 书p.319]` | 不同 `df`（`1,3,4,8,15`）曲线对比；多变量 GAM 手工 `NaturalSpline` + `sm.OLS()` 搭建与手工 PDP 构造 |
| `[p.328 / 书p.320]` | 手工 PDP 三步原理（均值填充、替换单变量基、中心化置信带）；`year` 偏依赖图 |
| `[p.329 / 书p.321]` | `pygam` 多变量 `LinearGAM`（`s_gam` + `f_gam(lam=0)`）、默认 `lam=0.6` 过抖问题、改设 `df=4+1`、`plot_gam()` |
| `[p.330 / 书p.322]` | `education` 偏依赖图；嵌套 GAM 的 `anova_gam()` 检验（`year` 的 `Out[37]` 完整数据表） |
| `[p.331 / 书p.323]` | `age` 的 ANOVA 检验（`Out[38]`）；`gam_full.summary()` 与 `predict()`；`LogisticGAM` 初步拟合与 `'1. < HS Grad'` 零正例问题 |
| `[p.332 / 书p.324]` | 剔除 `< HS Grad` 与 `cat.codes - 1` 规避 `pygam` bug；重拟合 `LogisticGAM` 并绘图；`7.8.4` Local Regression（`lowess`） |
| `[p.333 / 书p.325]` | `lowess` 跨度 `0.2` vs `0.5` 代码结束；`7.9 Exercises` 概念题 1（单节点三次样条 $C^2$ 连续性证明） |
| `[p.334 / 书p.326]` | 概念题 2（广义 $m$ 阶导数惩罚极限）、题 3 & 题 4（分段基函数手绘）、题 5（3 阶 vs 4 阶导数惩罚对比） |
| `[p.335 / 书p.327]` | 应用题 6–7（`Wage`）、题 8（`Auto`）、题 9（`Boston` 中 `dis` 预测 `nox` 的多项式与 `bs()` 样条 CV） |
