# 精读笔记：ISLP — 全书总索引（Index：术语体系、27 个数据集与 Python API 映射）

- **来源文档**：`sources/ml-tree-models/public_sources/01_islp_complete.pdf`（G. James, D. Witten, T. Hastie, R. Tibshirani, J. Taylor, *An Introduction to Statistical Learning: with Applications in Python*, Springer Texts in Statistics, © Springer Nature Switzerland AG 2023, DOI: `https://doi.org/10.1007/978-3-031-38747-0`）
- **文档 ID**：`public_sources_01_islp_complete_a672ba`
- **分块编号**：`chunk_0071`（71/71，全书末尾收束块）
- **原文位置锚点**：PDF `p.603-613`（对应书内印刷页 `书p.597-607`，行范围 `L1-L1045`）

---

## 1. 本块核心论点与完整逻辑链

本块为 ISLP 全书的完整**主题与接口总索引（Index）**，按英文字母 A–Z 排列，内部嵌入两个大型专题子索引——`Data sets`（全书 27 个实证数据集总表）与 `Python objects and functions`（全书所有 Python 包、类、函数与方法总表）。本块虽为后置索引（backmatter），但对于本课程 `ml-tree-models` 具有三项不可替代的结构性价值：

1. **全书知识图谱的“逆向校验表”**：索引完整勾勒了 ISLP 13 章的知识边界与跨章呼应关系（例如树模型并非孤立存在，而是与第 2 章偏差-方差权衡、第 5 章重抽样/Bootstrap、第 6 章收缩与高维选择、第 7 章可加模型与样条、第 9 章最大间隔分类、第 10 章深度网络双重下降等构成统一体系）。
2. **树模型与集成学习词条的精准定位导航**：为本课程核心章节（第 8 章 Tree-Based Methods，书p.331–366）提供了全部原子概念、分裂指标、剪枝机制、集成范式与对应 Python 接口的一站式页码索引。
3. **版本版权与页码校准基准**：本块首页（PDF p.603 / 书p.597, L63-L66）给出完整出版信息与精确页码偏移关系，确保全书跨 chunk 引用零错位。

---

## 2. 数学公式、符号定义与成立前提/假设

本块为纯后置主题索引，不含推导性数学公式；但其记录了两项重要的**结构性映射规则与符号体系索引**：

1. **PDF 页码与书内印刷页码的精确换算公式**[p.603-613 / 书p.597-607]：
   $$\text{PDF 页码} = \text{Index 所载书内印刷页码} + 6$$
   - 校验锚点：索引首页为印刷页 `597` = PDF `603`（$597+6=603$）；索引末页为印刷页 `607` = PDF `613`（$607+6=613$）。
   - **前提**：该偏移适用于正文及索引页（罗马数字目录前言部分除外）；查阅 Index 条目对应 PDF 原文时必须加 6。
2. **索引中明确归档的符号与数学概念词条（节选核心）**：
   - 范数与惩罚：`ℓ1 norm`（书p.244）、`ℓ2 norm`（书p.242）、`Cp` / `Mallow's Cp`（书p.87, 231–232, 236–238）、`R2`（书p.77–80, 88, 109, 238）、`adjusted R2`（书p.87, 231–232, 236–238）；
   - 分布族：`Bernoulli`（172）、`double-exponential` / `Laplace`（251）、`exponential family`（173）、`Gamma`（173）、`Gaussian (normal)`（146–147, 150, 172, 476, 561）、`hypergeometric`（501）、`multivariate Gaussian/normal`（150）、`negative binomial`（173）、`Poisson`（169, 172）、`t-distribution`（77, 165）；
   - 树分裂与损失指标：`Gini index`（337–339, 345–346, 363）、`entropy`（337–339, 363）、`classification error rate`（338）、`residual sum of squares`（71, 79, 81）、`cross-entropy`（405）、`hinge loss`（385）、`deviance`（232）。

---

## 3. 关键图表、实证数据、历史案例与具体数字

本块包含三类高度结构化的全书资产清单（以下页码均为索引原文所载**书内印刷页码**，对应 PDF 页请 `+6`）：

### 3.1 `ml-tree-models` 课程核心词条完整页码映射 [p.603-613 / 书p.597-607]
- **单棵决策树基础（Ch.8.1）**：
  - `tree` / `tree-based method` / `decision tree`：p.11, 331–342 [p.605, 613]
  - `regression tree`：p.331–337, 358–360 [p.612]；`classification tree`：p.337–341, 355–358 [p.604]
  - `recursive binary splitting`：p.334, 337, 338 [p.612]
  - 树结构部件：`branch`（333）、`leaf`（333, 526）、`node`（`internal` 333, `terminal` 333, `purity` 337–339）、`subtree`（336）、`stump`（349）[p.604, 607, 608, 612]
  - 剪枝与纯度：`pruning`（`cost complexity` 336, `weakest link` 336）、`Gini index`（337–339, 345–346, 363）、`entropy`（337–339, 363）、`classification error rate`（338）[p.604, 605, 606, 609, 613]
- **集成学习家族（Ch.8.2）**：
  - 总纲：`ensemble`（343–354）、`weak learner`（343）、`majority vote`（344）、`variable importance`（346, 360）[p.605, 607, 613]
  - `bagging`：p.11, 24, 331, 343–346, 354, 360–361；配合 `bootstrap`（11, 201, 212–214, 343）与 `out-of-bag`（345）[p.603, 604, 608]
  - `random forest`：p.11, 331, 343, 346–347, 354, 360–361 [p.612]
  - `boosting`：p.11, 24, 331, 343, 347–350, 354, 361–362；配合 `residuals`（263, 348）与 `stump`（349）[p.604, 612]
  - `BART` / `Bayesian additive regression trees`：p.331, 343, 350, 353, 354, 362–363；配合 `burn-in`（352）、`Markov chain Monte Carlo`（353）、`Bayesian`（250–251, 353）[p.603, 604, 607]
- **与树模型强关联的理论跨章索引**：
  - `bias-variance decomposition`（32）与 `trade-off`（31–34, 38, 111–112, 157, 159, 163–164, 242, 254, 263, 266, 301, **336**, 376, 385）[p.603-604]
  - `cross-validation`（11, 31, 34, 201–211, 231, 252, 270：`k-fold` 206–209, `leave-one-out` 204–206）、`one-standard-error rule`（240）、`overfitting`（21, 23, 25, 30–31, 88, 152, 233, 371）、`double descent`（431–435）[p.604, 605, 608]
  - `interaction`（70, 89, 95–98, 110–111, 308）、`additive` / `additivity`（11, 94–98, 110–111, 305–306）、`step function`（111, 289, 292–293）[p.603, 606, 612]

### 3.2 全书 27 个实证数据集完整清单（`Data sets` 子索引）[p.604-605 / 书p.598-599, L157-L211]
全书共索引 **27 个**数据集（标 `★` 为第 8 章树模型直接使用的 6 个数据集）：
1. `Advertising`（15–16, 19, 69, 71–73, 77–78, 80, 82–83, 85, 87–90, 95–96, 109–111）
2. `Auto`（12, 66, 98–101, 129, 197, 202–207, 327, 398）
3. `Bikeshare`（12, 167–172）
4. `★ Boston`（12, 67, 117, 122, 133, 199, 227, 287, 327, **364**, 556）
5. `BrainCancer`（12, 472–474, 476, 482）
6. `★ Caravan`（12, 184, **366**）
7. `★ Carseats`（12, 126, 130, **364**）
8. `CIFAR100`（406, 409–411, 448–449）
9. `College`（12, 65, 286, 328）
10. `Credit`（12, 91–92, 94, 97–98, 106–109）
11. `Default`（12, 136–139, 141–144, 152–156, 160–161, 225–226, 466）
12. `Fund`（12, 567–570, 572, 575–576, 585, 588–589）
13. `★ Heart`（**339–340, 344–347, 352–353**, 382–383）
14. `★ Hitters`（12, **332–333, 336, 338–339, 366**, 425–426, 437, 446）
15. `IMDb`（413, 415–416, 418, 420, 437, 458, 467）
16. `Income`（16–18, 21–23）
17. `Khan`（12, 579–581, 583, 590, 593）
18. `MNIST`（402–404, 406, 430–431, 441, 444–445, 448）
19. `NCI60`（4–5, 12, 546, 548–550）
20. `NYSE`（12, 422–424, 466–467）
21. `★ OJ`（12, **365**, 398）
22. `Portfolio`（12）
23. `Publication`（12, 482–487）
24. `Smarket`（2–3, 12, 173, 184, 196）
25. `USArrests`（12, 507–508, 510, 512–513, 515–516, 518–519）
26. `Wage`（1–2, 8–9, 12, 290–291, 293, 295, 297–300, 302–306, 309, 315, 327）
27. `Weekly`（12, 196, 226）

### 3.3 `Python objects and functions` 子索引核心技术栈 [p.609-611 / 书p.603-605, L574-L860]
- **树与集成专用 API（Ch.8）**：`DecisionTreeClassifier()` / `DTC()`（354–355）、`DecisionTreeRegressor()` / `DTR()`（354）、`cost_complexity_pruning_path()`（357）、`export_text()`（356）、`export_tree()`（365）、`log_loss()`（355）、`sklearn.ensemble`（360）、`RandomForestRegressor()` / `RF()`（354, 360）、`GradientBoostingRegressor()` / `GBR()`（354, 361）、`GradientBoostingClassifier()`（361）、`ISLP.bart` / `BART()`（362）。
- **其他全书核心库**：`ISLP`（`load_data`, `ModelSpec`/`MS`, `summarize`, `confusion_table`, `ISLP.cluster`, `sklearn_sm`, `Stepwise`）、`scikit-learn`（`cross_validate`, `GridSearchCV`, `KFold`, `ShuffleSplit`, `Pipeline`, `StandardScaler`, `ElasticNet`, `SVC`/`SVR`, `PCA`, `PLSRegression`, `KMeans`, `AgglomerativeClustering`）、`statsmodels`（`sm.OLS`, `sm.GLM`, `sm.Logit`, `anova_lm`, `multipletests`, `pairwise_tukeyhsd`, `lowess`）、`scipy`（`ttest_1samp`, `ttest_ind`, `ttest_rel`, `scipy.interpolate`）、`pygam`（`LinearGAM`, `LogisticGAM`）、`lifelines`（`KaplanMeierFitter`, `CoxPHFitter`, `logrank_test`, `multivariate_logrank_test`）、`torch` / `pytorch_lightning` / `torchvision` / `torchinfo` / `torchmetrics`（另见 `keras`, 437）。

### 3.4 全书其余章节主题覆盖定位（Ch.2–13 全景）
- 回归与线性模型（书p.69–133）：OLS、交互项、共线性/VIF、杠杆值、学生化残差；
- 分类与 GLM（书p.135–199）：Logistic、LDA、QDA、Naive Bayes、KNN、Poisson 回归、ROC/AUC；
- 模型选择与正则化（书p.229–287）：子集选择、逐步选择、Ridge、Lasso、PCR、PLS；
- 非线性与 GAM（书p.289–329）：多项式、阶梯函数、回归/自然/平滑样条、局部回归、GAM；
- SVM（书p.367–398）：最大间隔、软间隔、多项式/径向核、合页损失、SVR；
- 深度学习（书p.399–467）：FNN、CNN、RNN/LSTM、反向传播、SGD、Dropout、早停、双重下降；
- 生存分析（书p.469–502）：删失、Kaplan–Meier、对数秩检验、Cox PH、部分似然、C-index；
- 无监督学习（书p.503–556）：PCA、双标图、矩阵补全、K-means、层次聚类与树状图；
- 多重检验（书p.557–596）：I/II 类错误、FWER、Bonferroni、Holm、Tukey、Scheffé、FDR、BH、$q$ 值、重抽样置换。

---

## 4. 边界条件、反例、局限性与常见误区

1. **ISLP 在树模型生态中的明确内容边界（切勿以为 ISLP 涵盖现代 GBDT 全貌）**：
   - 通读完整索引可确证：**XGBoost、LightGBM、CatBoost、Histogram-based Splitting、ExtraTrees、Isolation Forest、SHAP / TreeSHAP、Partial Dependence Plot（PDP）、ICE** 等现代工业级树模型与可解释性主题均**未出现**在 ISLP 索引中。ISLP 第 8 章聚焦于经典 CART 决策树、剪枝、Bagging、随机森林、基础梯度提升与 BART；本课程 `ml-tree-models` 讲授现代梯度提升工程优化与 SHAP 解释时，必须严格依赖仓库中其他已通读的原始论文/官方文档，绝不可错误归因于 ISLP。
2. **索引遗漏跨章概念的风险（不可仅靠索引检索代替全本精读）**：
   - `shrinkage` 仅索引了第 6 章与第 11 章（书p.230, 240, 484–486），却漏掉了第 8 章 Boosting 中至关重要的收缩/学习率参数 $\lambda$（书p.348–349）；`learning rate` 仅索引了第 10 章深度学习（书p.429）；
   - `RandomForestClassifier` 未列入索引（Lab 示例以 `RandomForestRegressor` 为主），而 `GradientBoostingClassifier` 被列入（p.361）；
   - `Carseats` 在第 13 章习题 7（书p.595）被使用，但索引仅收录至 p.364。
   这反面验证了“铁律 1（逐块 100% 通读）”的必要性——依赖索引跳读会遗漏关键交叉论述。
3. **印刷页码 vs PDF 页码混淆陷阱**：
   - 索引中所有页码均为印刷页码，直接输入 PDF 阅读器会提前 6 页（例如查 `decision tree, 331` 若直接看 PDF 第 331 页会落入第 7 章，实际应看 PDF 第 337 页）。
4. **原书索引中的若干排版瑕疵（忠实记录以便查证）**：
   - `Bayesian additive regression trees` 重复列出 `350, 350` [p.603, L52]；
   - `multipletests()` 连续出现两次重复条目（`586` 与 `583, 589`）[p.610, L684-L685]；
   - `iloc[]` 与 `loc[]` 在 Python 子索引顶部和字母顺序处各重复出现一次 [p.609-610, L576-L577, L643, L669]；
   - `KMeans()` 与小写 `Kmeans()` 并列索引于 p.542 [p.609, L652-L653]。

---

## 5. 原文位置锚点索引

| 原文锚点（PDF页 / 书页） | 行号范围 | 核心内容与关键要素 |
| :--- | :--- | :--- |
| `[p.603 / 书p.597]` | `L4-L66` | Index A–B（含 `bagging`, `BART`, `Bayesian additive regression trees`, `Benjamini–Hochberg`, `bias-variance`）及 Springer 2023 版权/DOI 元数据 |
| `[p.604 / 书p.598]` | `L69-L164` | Index B–D（含 `boosting`, `bootstrap`, `branch`, `burn-in`, `classification tree`, `cross-validation` 及 `Data sets` 子索引前半） |
| `[p.605 / 书p.599]` | `L167-L263` | `Data sets` 子索引后半（完整 27 个数据集汇总）；Index D–F（含 `decision tree`, `double descent`, `ensemble`, `entropy`） |
| `[p.606 / 书p.600]` | `L266-L361` | Index F–K（含 `FDR`, `FWER`, `Gini index`, `Holm's method`, `interaction`, `K-means`, `KNN`） |
| `[p.607 / 书p.601]` | `L364-L461` | Index K–M（含 `Kaplan–Meier`, `kernel`, `lasso`, `leaf`, `majority vote`, `MCMC`, `multiple testing`） |
| `[p.608 / 书p.602]` | `L464-L561` | Index M–P（含 `node` internal/terminal/purity, `one-standard-error rule`, `out-of-bag`, `overfitting`, `p-value`, `permutation`, `PCA`） |
| `[p.609 / 书p.603]` | `L564-L663` | Index P（`pruning` cost complexity/weakest link）；`Python objects and functions` 子索引前半（`BART`, `cost_complexity_pruning_path`, `DTC`/`DTR`, `GBR`/`GradientBoostingClassifier`） |
| `[p.610 / 书p.604]` | `L666-L765` | `Python objects and functions` 子索引中段（`load_data`, `ModelSpec`, `multipletests`, `pairwise_tukeyhsd`, `PCA`, `RandomForestRegressor`） |
| `[p.611 / 书p.605]` | `L768-L864` | `Python objects and functions` 子索引后半（`RF`, `sklearn.ensemble`, `SVC`/`SVR`, `torch`, `ttest_*`）；Index Q（`q-values`, `QDA`） |
| `[p.612 / 书p.606]` | `L867-L965` | Index Q–S（含 `random forest`, `re-sampling`, `recursive binary splitting`, `regression tree`, `residuals`, `ridge`, `Scheffé`, `shrinkage`, `spline`, `stump`, `subtree`, `SVM`） |
| `[p.613 / 书p.607]` | `L968-L1045` | Index S–W（含 `survival analysis`, `t-test`, `theoretical null distribution`, `tree`, `tree-based method`, `Tukey's method`, `Type I/II error`, `variable importance`, `weak learner`, `weakest link pruning`） |
