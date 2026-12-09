# 《An Introduction to Statistical Learning with Applications in Python》(ISLP) 精读笔记 — chunk_0045

- **来源文档**：`sources/ml-tree-models/public_sources/01_islp_complete.pdf`（`doc_id=public_sources_01_islp_complete_a672ba`）
- **分块编号**：`chunk_0045`（45/71）
- **原文位置锚点**：PDF `p.365-375`（印刷书页码 `p.358-368`；覆盖第 8 章 `8.3.1` 末尾至 `8.4 Exercises` 全部习题，以及第 9 章 `Support Vector Machines` 导言与 `9.1.1–9.1.2` 开篇）

---

## 1. 本块核心论点与完整逻辑链

本块承接第 8 章（Tree-Based Methods）Python 实战实验的完整收尾、涵盖第 8 章全部概念题与应用题，并正式开启第 9 章（Support Vector Machines）的几何基础铺垫。完整逻辑链如下：

1. **分类树交叉验证剪枝的实证表现与方差警示（`8.3.1` 续）** `[p.365 / 书p.358]`
   - 对 `Carseats` 分类树采用交叉验证网格搜索（`GridSearchCV`，以 `accuracy` 为评分）选择最优成本复杂度剪枝参数后，最优树仍保留 `30` 个叶节点（相比未剪枝满树的 `35` 个叶节点仅剪掉 `5` 个），交叉验证准确率为 `68.5%`，测试集准确率为 `72.0%`，反而略低于未剪枝满树。
   - **关键推论**：虽然交叉验证是模型选择的无偏（unbiased）方法，但它本身存在**抽样方差（variance）**——改变随机种子即可能改变剪枝结果与最优规模。

2. **回归树拟合与成本复杂度剪枝（`8.3.2`）** `[p.365-366 / 书p.358-359]`
   - 在 `Boston` 房价数据集上（以 `medv` 为连续响应变量，其余 `12` 个变量构造不含截距项的特征矩阵 `X`，按 70%/30% 划分训练/测试集），先拟合最大深度为 `3` 的回归树（`DecisionTreeRegressor(max_depth=3)`），直观展示树模型的可解释性（如低社会经济地位比例 `lstat` 越高、房屋房间数 `rm` 越少、犯罪率 `crim` 越高，预测房价越低）。
   - 随后利用 `cost_complexity_pruning_path()` 提取候选 `ccp_alpha` 路径，通过 5 折交叉验证（评分为 `neg_mean_squared_error`）选出剪枝树，在测试集上计算 MSE（`28.07`，对应 RMSE 约 `5.30`，即预测误差约 `\$5,300`）。

3. **从单棵树到集成树：Bagging 与 Random Forests 的对比与机制（`8.3.3`）** `[p.367-368 / 书p.360-361]`
   - **理论统一性**：Bagging 本质上是随机森林在 $m = p$ 时的特例，因此在 `sklearn.ensemble` 中可统一使用 `RandomForestRegressor` 实现（设 `max_features = p = 12` 即为 Bagging；设为更小值如 `max_features = 6` 即为随机森林）。
   - **误差大幅下降**：Bagging 将 `Boston` 测试集 MSE 从单棵剪枝树的 `28.07` 骤降至 `14.63`（几乎减半），印证集成方法对高方差树模型的显著方差削减效果。
   - **树数量 `n_estimators` 的渐近性质**：将树数从默认 `100` 增至 `500`，测试集 MSE 从 `14.63` 微调至 `14.61`——**增加树的数量不会导致 Bagging 或随机森林过拟合，但树太少会导致欠拟合**。
   - **特征重要性度量**：`feature_importances_` 衡量各变量在所有树中引起的节点不纯度（node impurity）总下降量的相对平均值；在 `Boston` 数据上，`lstat`（`0.3687`）与 `rm`（`0.3338`）遥遥领先，合计贡献超七成重要性。

4. **梯度提升树（Boosting）与贝叶斯加性回归树（BART）（`8.3.4–8.3.5`）** `[p.368-370 / 书p.361-363]`
   - **Boosting**（`GradientBoostingRegressor`）：通过串行拟合残差、配合学习率/收缩参数 $\lambda$（`learning_rate`）、单棵树深度 `max_depth=3` 与大量弱学习器（`n_estimators=5000`）逐步降低误差；利用 `train_score_` 与 `staged_predict()` 可沿迭代路径对比训练误差与测试误差演化轨迹。在 `Boston` 上测试 MSE 达 `14.48`（$\lambda=0.001$）与 `14.50`（$\lambda=0.2$），与 Bagging 相当且略优。
   - **BART**（`ISLP.bart.BART`）：通过 MCMC 后验抽样（设 `burnin=5, ndraw=15`）构造贝叶斯加性回归树集成，在相同划分下测试 MSE 为 `20.92`（接近随机森林的 `20.04`）；其 `variable_inclusion_.mean(0)` 统计各变量在后验树集合中的平均出现次数，起到与变量重要性类似的作用（`rm` 32.40 次、`lstat` 31.87 次居前二）。

5. **第 8 章概念题与应用题的知识延伸（`8.4`）** `[p.370-373 / 书p.363-366]`
   - 概念题覆盖递归二分划分与树图的双向映射（题 1、题 4 与 Figure 8.14）、**深度为 1 的决策树桩（stumps）做 Boosting 为何等价于纯加性模型（additive model）**（题 2）、二分类下 Gini 指数 / 分类误差 / 交叉熵作为 $\hat{p}_{m1}$ 函数的比较（题 3）、**集成投票中“多数表决（majority vote）”与“平均概率（average probability）”可能给出相反分类结论**的经典数值反例（题 5），以及回归树拟合算法的完整推导（题 6）。
   - 应用题系统覆盖 `Boston` 超参数网格（题 7）、`Carseats` 回归树/剪枝/Bagging/RF/BART 全套比较（题 8）、`OJ` 分类树与文本导出 `export_tree()`（题 9）、`Hitters` 对数薪资 Boosting 与第 3/6 章线性回归对比（题 10）、`Caravan` 不平衡购买数据下调整概率阈值至 `20%` 的精确率评估与 KNN/逻辑回归对比（题 11），以及自选数据集全面评测（题 12）。

6. **第 9 章支持向量机（SVM）导言与超平面几何基础（`9`, `9.1.1–9.1.2`）** `[p.374-375 / 书p.367-368]`
   - **历史定位与概念递进**：SVM 诞生于 1990 年代计算机科学界，被公认为最优秀的“开箱即用（out of the box）”分类器之一。作者明确界定三个常被混称的概念层级：
     1. **最大间隔分类器（Maximal Margin Classifier, `9.1`）**：要求两类完全线性可分；
     2. **支持向量分类器（Support Vector Classifier, `9.2`）**：引入软间隔，适用于线性不可分或含噪声数据；
     3. **支持向量机（Support Vector Machine, `9.3`）**：通过核函数扩展至非线性决策边界；
     4. 后续进一步推广至多分类（`9.4`）并揭示其与逻辑回归的深层等价联系（`9.5`）。
   - **超平面（Hyperplane）定义**：$p$ 维空间中维度为 $p-1$ 的平坦仿射子空间（flat affine subspace；仿射意味着不必过原点），通过线性方程符号将 $\mathbb{R}^p$ 精确划分为两个半空间，为二分类（$y_i \in \{-1, 1\}$）的分离超平面奠定数学基础。

---

## 2. 数学公式、符号定义与成立前提/假设

### 2.1 第 8 章实验与习题核心公式

1. **测试集均方误差（Test MSE）与均方根误差（RMSE）** `[p.366 / 书p.359]`
   $$\text{MSE}_{\text{test}} = \frac{1}{n_{\text{test}}} \sum_{i \in \text{test}} (y_i - \hat{y}_i)^2, \qquad \text{RMSE}_{\text{test}} = \sqrt{\text{MSE}_{\text{test}}}$$
   - **符号**：$y_i$ 为测试样本真实响应（如 `Boston['medv']`，单位为千美元），$\hat{y}_i$ 为模型预测值。

2. **Boosting 树桩（Depth-1 Stumps）构成加性模型（习题 8.4.2）** `[p.370 / 书p.363]`
   $$f(X) = \sum_{j=1}^{p} f_j(X_j)$$
   - *注：PDF 文本提取中求和号 $\sum$ 乱码为 `0`（原文为 `p 0 j=1`），此处依据上下文及标准 ISLP 印刷版精准复原。*
   - **推导逻辑与前提**：依据 Algorithm 8.2 中的最终提升模型（Eq. 8.12）$\hat{f}(X) = \sum_{b=1}^{B} \lambda \hat{f}^b(X)$，当每棵树 $\hat{f}^b$ 的分裂次数/深度 $d = 1$（仅含单次分裂的树桩）时，每棵树仅依赖某单一特征 $X_{j_b}$，即 $\hat{f}^b(X) = g_b(X_{j_b})$；按所分裂特征索引 $j \in \{1,\dots,p\}$ 合并同类项，令 $f_j(X_j) = \sum_{b:\, j_b = j} \lambda g_b(X_j)$，即严格得到不含任何特征交互项的纯加性模型。

3. **二分类不纯度函数与概率互补关系（习题 8.4.3）** `[p.370 / 书p.363]`
   $$\hat{p}_{m1} = 1 - \hat{p}_{m2}, \qquad \hat{p}_{m1} \in [0, 1]$$
   - **前提**：节点 $m$ 中仅含两类（$K=2$），在此基础上可将分类误差 $1 - \max(\hat{p}_{m1}, 1-\hat{p}_{m1})$、基尼指数 $2\hat{p}_{m1}(1-\hat{p}_{m1})$、信息熵 $-\hat{p}_{m1}\log\hat{p}_{m1} - (1-\hat{p}_{m1})\log(1-\hat{p}_{m1})$ 全部表示为 $\hat{p}_{m1}$ 的一元函数。

4. **Bagging 分类聚合的两种规则（习题 8.4.5）** `[p.371 / 书p.364]`
   - **多数表决（Majority Vote）**：统计各自助样本树预测概率 $\hat{p}^{(b)}(X) > 0.5$ 的票数，取多数类别。
   - **平均概率（Average Probability）**：计算 $\bar{p}(X) = \frac{1}{B}\sum_{b=1}^{B} \hat{p}^{(b)}(X)$，比较 $\bar{p}(X)$ 与阈值 $0.5$。

### 2.2 第 9 章超平面与二分类数据结构公式

5. **二维超平面（直线，Eq. 9.1）** `[p.375 / 书p.368]`
   $$\beta_0 + \beta_1 X_1 + \beta_2 X_2 = 0 \qquad (9.1)$$
   - **符号**：$X = (X_1, X_2)^T \in \mathbb{R}^2$ 为二维空间中的点；$\beta_0, \beta_1, \beta_2$ 为超平面参数（要求 $\beta_1, \beta_2$ 不全为零）。

6. **$p$ 维空间中的一般超平面（Eq. 9.2）** `[p.375 / 书p.368]`
   $$\beta_0 + \beta_1 X_1 + \beta_2 X_2 + \cdots + \beta_p X_p = 0 \qquad (9.2)$$
   - **成立前提**：$X = (X_1, X_2, \dots, X_p)^T \in \mathbb{R}^p$；该集合构成维度为 $p-1$ 的平坦仿射子空间（当 $\beta_0 \neq 0$ 时不经过原点，故称 *affine* `[p.375 Footnote 1]`）。

7. **超平面划分的两个开半空间（Eq. 9.3–9.4）** `[p.375 / 书p.368]`
   $$\beta_0 + \beta_1 X_1 + \beta_2 X_2 + \cdots + \beta_p X_p > 0 \qquad (9.3)$$
   $$\beta_0 + \beta_1 X_1 + \beta_2 X_2 + \cdots + \beta_p X_p < 0 \qquad (9.4)$$
   - **几何含义**：通过计算左侧线性表达式的符号即可唯一判定点 $X$ 位于超平面的哪一侧。

8. **训练观测矩阵与二分类编码（Eq. 9.5）** `[p.375 / 书p.368]`
   $$x_1 = \begin{pmatrix} x_{11} \\ \vdots \\ x_{1p} \end{pmatrix}, \dots, x_n = \begin{pmatrix} x_{n1} \\ \vdots \\ x_{np} \end{pmatrix} \in \mathbb{R}^p, \qquad y_1, \dots, y_n \in \{-1, 1\} \qquad (9.5)$$
   - **符号与前提**：数据矩阵 $\mathbf{X}$ 维度为 $n \times p$；类别标签采用对称编码 $\{-1, +1\}$（区别于逻辑回归常用的 $\{0, 1\}$ 编码），便于后续用乘积 $y_i f(x_i)$ 统一表达分类正确性与间隔距离。

---

## 3. 关键图表、实证数据、历史案例与具体数字

1. **`Carseats` 分类树剪枝实验（`8.3.1` 续）** `[p.365 / 书p.358]`
   - 最优交叉验证得分（`grid.best_score_`）：`0.685`（68.5%）；
   - 剪枝后叶节点数：`30`（未剪枝满树为 `35`，仅剪去 `5` 片叶子）；
   - 代码输出 `accuracy_score`：`0.72`（72.0%）；
   - 原文打印的混淆矩阵 `Out[17]`：`(Pred=No, Truth=No)=108`，`(Pred=No, Truth=Yes)=61`，`(Pred=Yes, Truth=No)=10`，`(Pred=Yes, Truth=Yes)=21`（*注：该表与 `0.72` 存在算术不一致，详见第 4 节*）。

2. **`Boston` 房价数据集四大树模型横向实证对比（`8.3.2–8.3.5`）** `[p.365-370 / 书p.358-363]`
   - 数据划分：`p = 12` 个预测变量，`test_size = 0.3`，`random_state = 0`（单树剪枝 CV 用 5 折 `random_state = 10`）。
   - 单棵回归树（`max_depth=3`）示例叶节点预测：当 `rm < 6.8`、`lstat > 14.4`、`crim > 5.8` 时，预测中位房价为 `\$12,042`。
   - 各模型测试集 MSE 完整汇总：

| 模型方法 | 关键超参数设置 | 测试集 MSE | 测试集 RMSE（千美元） |
| :--- | :--- | :---: | :---: |
| 单棵剪枝回归树 (`DTR` + CV) | `max_depth=3`, 5-fold CV 选 `ccp_alpha` | `28.07` | `5.30`（约 `\$5,300`） |
| Bagging (`RF`, 100 棵树) | `max_features=12`, `n_estimators=100`, `random_state=0` | `14.63` | `3.82` |
| Bagging (`RF`, 500 棵树) | `max_features=12`, `n_estimators=500`, `random_state=0` | `14.61` | `3.82` |
| Random Forest (`RF`) | `max_features=6`, `n_estimators=100`, `random_state=0` | `20.04` | `4.48` |
| Boosting (`GBR`, $\lambda=0.001$) | `n_estimators=5000`, `learning_rate=0.001`, `max_depth=3` | `14.48` | `3.81` |
| Boosting (`GBR`, $\lambda=0.2$) | `n_estimators=5000`, `learning_rate=0.2`, `max_depth=3` | `14.50` | `3.81` |
| BART (`ISLP.bart.BART`) | `burnin=5`, `ndraw=15`, `random_state=0` | `20.92` | `4.57` |

3. **`Boston` 变量重要性完整数值对比：RF vs BART** `[p.368, 370 / 书p.361, 363]`
   - **Random Forest (`feature_importances_`，降序)**：`lstat` (`0.368683`)、`rm` (`0.333842`)、`ptratio` (`0.057306`)、`indus` (`0.053303`)、`crim` (`0.052426`)、`dis` (`0.042493`)、`nox` (`0.034410`)、`age` (`0.024327`)、`tax` (`0.022368`)、`rad` (`0.005048`)、`zn` (`0.003238`)、`chas` (`0.002557`)。
   - **BART (`variable_inclusion_.mean(0)`)**：`rm` (`32.400000`)、`lstat` (`31.866667`)、`zn` (`27.000000`)、`age` (`26.133333`)、`dis` (`25.666667`)、`nox` (`25.400000`)、`crim` (`25.333333`)、`ptratio` (`25.000000`)、`rad` (`24.666667`)、`tax` (`23.933333`)、`indus` (`21.266667`)、`chas` (`20.466667`)。

4. **Figure 8.14 与第 8 章习题关键数据** `[p.371-373 / 书p.364-366]`
   - **Figure 8.14**：左图为 $(X_1, X_2)$ 平面 5 个区域划分（对应均值 `5, 15, 10, 0, 3`）；右图为 4 个内部节点（`X2 < 1`, `X1 < 1`, `X1 < 0`, `X2 < 2`）与 5 个叶节点（`-1.80, -1.06, 0.21, 0.63, 2.49`）构成的回归树。
   - **习题 5 数值案例（10 棵自助分类树预测 $P(\text{Red}\mid X)$）**：`0.1, 0.15, 0.2, 0.2, 0.55, 0.6, 0.6, 0.65, 0.7, 0.75`。
     - 多数表决：6 票 $>0.5$ vs 4 票 $<0.5$ $\implies$ 判为 **Red**；
     - 平均概率：总和 `4.5`，均值 `0.45 < 0.5` $\implies$ 判为 **Green**。
   - **应用题数据集配置**：`OJ`（训练集 `800` 条，其余为测试集）、`Hitters`（删缺失薪资并取对数，前 `200` 条训练，其余测试，`1,000` 棵树 Boosting）、`Caravan`（前 `1,000` 条训练，其余测试，`1,000` 棵树，$\lambda=0.01$，购买预测概率阈值 `20%`）。

---

## 4. 边界条件、反例、局限性与常见误区

1. **反例 1：随机森林并不总是优于 Bagging** `[p.367 / 书p.360]`
   - 在 `Boston` 房价数据上，`max_features=6` 的随机森林测试 MSE 为 `20.04`，显著差于 `max_features=12` 的 Bagging（`14.63`）。原因在于该数据集存在极少数压倒性主预测变量（`lstat` 与 `rm` 合计占 >70% 重要性），限制每次分裂仅看 `6` 个特征会频繁错过最关键特征，反而引入较大偏差。因此切忌盲信“RF 一定比 Bagging 强”，$m$ 应通过验证集调优。

2. **反例 2：交叉验证剪枝并非总能降低测试误差** `[p.365 / 书p.358]`
   - 在 `Carseats` 数据上，交叉验证剪枝仅将 35 叶减至 30 叶，测试准确率反而略低于满树。CV 虽然目标无偏，但存在估计方差，样本量不大时结果对随机种子敏感。

3. **反例 3：多数表决 vs 平均概率的集成预测分歧** `[p.371 / 书p.364]`
   - 习题 5 证明：当多棵树以微弱优势偏向一类（如 `0.55–0.75`）而少数树以极高确信度偏向另一类（如 `0.10–0.20`）时，硬投票（Red）与软概率平均（Green）会给出截然相反的分类决策。

4. **常见误区：Bagging/RF 与 Boosting 对 `n_estimators` 的过拟合风险截然不同** `[p.367-369 / 书p.360-362]`
   - Bagging 与随机森林增加树数 `n_estimators` **不会过拟合**（误差随树数增加收敛至平台，树太少才会欠拟合）；相比之下，Boosting 属于串行残差拟合，树数过大配合较大 $\lambda$ 存在过拟合风险，需借助 `staged_predict()` 或交叉验证监控测试误差路径。

5. **实验设计的边界与局限性** `[p.366, 369-370]`
   - **回归树剪枝起点受限**：`8.3.2` 中先以 `max_depth=3` 拟合 `reg` 再做 `cost_complexity_pruning_path`，实际上只对深度不超过 3 的浅树子树做剪枝，并未从完全生长的深树开始剪枝。
   - **BART 采样步数极少且特征计数扁平**：`8.3.5` 仅使用 `burnin=5, ndraw=15`（真实贝叶斯推断通常需要数百至上千次迭代以保证 MCMC 收敛），且预测时需显式转换 `X_test.astype(np.float32)`；此外 BART 的变量纳入次数（`20.47–32.40`）远比 RF 的不纯度重要性（`0.0026–0.3687`）分布平坦，直接拿两者绝对数值比例解读易生误判。
   - **最大间隔分类器的根本适用前提**：第 9 章导言即明确指出，Maximal Margin Classifier 要求两类必须存在线性分离超平面，因此无法直接应用于绝大多数真实数据集 `[p.374 / 书p.367]`。

6. **原文印刷/移植勘误记录（严谨核查提示）**
   - **`Out[17]` 混淆矩阵与准确率算术矛盾** `[p.365 / 书p.358]`：原文 `Out[17]` 打印 `accuracy_score = 0.72`，但紧随其后的混淆矩阵元素为 `108, 61, 10, 21`（总计 `200` 样本；对角线之和 `108 + 21 = 129`，准确率仅 `64.5%`，且这四个数任意两两相加均不等于 `144 = 0.72 × 200`），系原书 2023 版该单元格输出的印刷/代码勘误，引用时务必注意。
   - **ISLR（R 版）向 ISLP（Python 版）移植残留瑕疵**：
     - `[p.365]` 文本拼写笔误：`pruned true`（应为 `pruned tree`）。
     - `[p.369]` 声称 `GradientBoostingRegressor` 的 `learning_rate` 默认值为 `0.001`（实为沿袭 R `gbm` 习惯，Python `sklearn` 中 `GradientBoostingRegressor` 默认 `learning_rate=0.1`）。
     - `[p.370]` 习题 3 提示仍写着 `much easier to make in R`（未改为 Python）。
     - `[p.372]` 习题 8(d)-(e) 写作 `feature_importance_`（缺少复数 `s`，`sklearn` 实际属性名为 `feature_importances_`）。

---

## 5. 原文位置锚点索引

- `[p.365 / 书p.358]`：`8.3.1` 分类树剪枝收尾（`grid.best_score_=0.685`, `n_leaves=30`, `Out[17]` 混淆矩阵与 CV 方差讨论）；`8.3.2` 回归树开篇（`Boston` 数据加载与 `MS` 构造）。
- `[p.366 / 书p.359]`：`8.3.2` 回归树拟合（`max_depth=3`, `lstat`/`rm`/`crim` 解释与 `\$12,042` 预测, `ccp_alpha` 5 折 CV 剪枝, 测试 MSE=`28.07` / RMSE=`5.30`）。
- `[p.367 / 书p.360]`：`8.3.3` Bagging（`max_features=12`, MSE=`14.63`；`n_estimators=500`, MSE=`14.61`；不会因树多过拟合）与 Random Forests（`max_features=6`, MSE=`20.04`；`sklearn` 回归默认 $p$ vs 分类默认 $\sqrt{p}$）。
- `[p.368 / 书p.361]`：`8.3.3` `Boston` 12 个特征的 `feature_importances_` 完整输出表；`8.3.4` Boosting（`GradientBoostingRegressor`, `n_estimators=5000`, `learning_rate=0.001`, `staged_predict()`）。
- `[p.369 / 书p.362]`：`8.3.4` Boosting 测试 MSE（$\lambda=0.001$ 得 `14.48`，$\lambda=0.2$ 得 `14.50`）；`8.3.5` BART（`burnin=5, ndraw=15`, `float32`, 测试 MSE=`20.92`）。
- `[p.370 / 书p.363]`：`8.3.5` BART `variable_inclusion_` 12 特征输出表；`8.4 Exercises` 概念题 1–4 开篇（含树桩 Boosting 加性模型与二分类不纯度比较）。
- `[p.371 / 书p.364]`：`Figure 8.14` 与概念题 4–6（含题 5 多数表决 vs 平均概率反例）；应用题 7–8 开篇。
- `[p.372 / 书p.365]`：应用题 8(`Carseats` 回归)–9(`OJ` 分类树与 `export_tree()`)。
- `[p.373 / 书p.366]`：应用题 10(`Hitters` Boosting)–12（全方法综合对比）。
- `[p.374 / 书p.367]`：第 9 章 `Support Vector Machines` 导言（三概念严格区分、1990s 起源与全章结构）及 `9.1 Maximal Margin Classifier` 标题。
- `[p.375 / 书p.368]`：`9.1.1 What Is a Hyperplane?`（Eq. 9.1–9.4，Footnote 1 仿射定义）与 `9.1.2` 开篇（Eq. 9.5 数据矩阵与 $y_i \in \{-1, 1\}$）。
