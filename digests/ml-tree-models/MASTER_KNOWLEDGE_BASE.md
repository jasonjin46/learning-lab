# 机器学习与树模型直觉（LightGBM 专精）· 综合知识底稿（MASTER KNOWLEDGE BASE）

> **定位**：本文件为《机器学习与树模型直觉（LightGBM 专精）· 图解与互动课》课程（`ml-tree-models`）的唯一权威知识母本。全部内容严格提炼自 `digests/ml-tree-models/chunks/` 下 **8 份完整原典、90 个分块、1,828,482 字符的 100% 全本通读精读底稿**（经 `scripts/verify_coverage.py` 硬门禁 100% PASS 校验）。下游 10 课专栏图解与互动内容、纯 TypeScript 数学引擎（`web/src/courses/ml-tree-models/math/`）及专业红队事实核查（`reviews/ml-tree-models/01_fact_check.md`）均以本底稿为准绳。

---

## Section 0：文献台账、知识分层体系与来源诚实声明

### 0.1 已完整通读来源注册表（Source Registry & Citation Key Table）

| 引用键（Citation Key） | `doc_id`（台账标识） | 完整书目/论文/文档信息 | 篇幅 | 分块数 | 字符数 | 覆盖状态 |
| :--- | :--- | :--- | :---: | :---: | :---: | :---: |
| **`[Doc01-ISLP]`** | `public_sources_01_islp_complete_a672ba` | Gareth James, Daniela Witten, Trevor Hastie, Robert Tibshirani & Jonathan Taylor (2023), *An Introduction to Statistical Learning with Applications in Python (ISLP)*, Springer (`DOI: 10.1007/978-3-031-38747-0`) | 613 页（PDF） | 71 | 1,491,306 | 100% digested |
| **`[Doc02-Friedman2001]`** | `public_sources_02_friedman_2001_gbm_c973c7` | Jerome H. Friedman (2001), *Greedy Function Approximation: A Gradient Boosting Machine*（Stanford 1999 IMS Reitz Lecture 39 页预印本，修订于 2001-04-19） | 39 页（PDF） | 5 | 91,918 | 100% digested |
| **`[Doc03-XGBoost]`** | `public_sources_03_chen_guestrin_2016_xgboost_1e3cb1` | Tianqi Chen & Carlos Guestrin (2016), *XGBoost: A Scalable Tree Boosting System*, KDD ’16 / `arXiv:1603.02754v3` | 13 页（PDF） | 4 | 61,984 | 100% digested |
| **`[Doc04-LightGBM]`** | `public_sources_04_ke_2017_lightgbm_480dad` | Guolin Ke, Qi Meng, Thomas Finley, Taifeng Wang, Wei Chen, Weidong Ma, Qiwei Ye & Tie-Yan Liu (2017), *LightGBM: A Highly Efficient Gradient Boosting Decision Tree*, NeurIPS 2017 | 9 页（PDF） | 2 | 38,441 | 100% digested |
| **`[Doc05-SHAP]`** | `public_sources_05_lundberg_lee_2017_shap_a4729c` | Scott M. Lundberg & Su-In Lee (2017), *A Unified Approach to Interpreting Model Predictions*, NeurIPS 2017 / `arXiv:1705.07874v2` | 10 页（PDF） | 2 | 32,512 | 100% digested |
| **`[Doc06-LGBM-Feat]`** | `public_sources_06_lightgbm_docs_features_40edb0` | Microsoft LightGBM Official Documentation: `docs/Features.rst`（main 分支 commit `11f15cac`） | 316 行（TXT） | 1 | 14,969 | 100% digested |
| **`[Doc07-LGBM-Params]`** | `public_sources_07_lightgbm_docs_parameters_8a3be9` | Microsoft LightGBM Official Documentation: `docs/Parameters.rst`（main 分支 commit `11f15cac`，由源码 `config.h` 自动生成） | 1,492 行（TXT） | 4 | 83,328 | 100% digested |
| **`[Doc08-LGBM-Tuning]`** | `public_sources_08_lightgbm_docs_parameters_tuning_39518b` | Microsoft LightGBM Official Documentation: `docs/Parameters-Tuning.rst`（main 分支 commit `11f15cac`） | 224 行（TXT） | 1 | 14,024 | 100% digested |
| **合计** | **8 份完整一手文献** | — | — | **90** | **1,828,482** | **100% PASS** |

> **页码与行号标注规范**：
> - `[Doc01-ISLP]` 因 PDF 前言页与印刷正文页码存在偏移（Ch.2 偏移 +10、Ch.8 与 Ch.10 偏移 +7、Ch.13 与 Index 偏移 +6），全文统一同时标注**印刷页码与 PDF 页码**，格式如 `[Doc01-ISLP, book p.334 / PDF p.341]`。
> - `[Doc02-Friedman2001]` 入库版本为作者本人主页发布的 39 页 Reitz Lecture 完整预印本（非 *Annals of Statistics* p.1189–1232 排版），页码统一按 PDF `p.1–39` 引用。
> - `[Doc06-LGBM-Feat]`、`[Doc07-LGBM-Params]`、`[Doc08-LGBM-Tuning]` 按入库纯文本的精确行号 `Lxxx–Lyyy` 引用。

---

### 0.2 三级知识性质标注体系（Epistemic Tag System）

本底稿与课程对每一条核心命题、公式、参数与结论强制标注以下三种知识性质之一，杜绝将经验法则伪装成数学真理：

1. **`[数学定理/算法定义]`**：在明确给定的数学公理、概率分布假设或算法实现源码下**严格恒成立**的解析定理、恒等式、优化目标、计算复杂度或软件精确定义（如偏差-方差恒等式、XGBoost 二阶最优叶权、Shapley 唯一性定理、LightGBM 参数官方定义与约束）。
2. **`[实证统计规律]`**：基于真实基准数据集、蒙特卡洛仿真或论文控制实验得出的经验现象与定量基准（如 Friedman Table 1 收缩率收益、LightGBM 论文在 Allstate/KDD 上的加速比、ISLP Boston/Heart/Smarket/NYSE 实验结果），其幅度与结论依赖于特定数据分布、信噪比、维度与样本量。
3. **`[工程调参经验法则]`**：来自官方文档或统计直觉延伸的实践指南、默认推荐区间与防泄露操作规程（如 `num_leaves < 2^(max_depth)`、小样本下调高 `min_data_in_leaf`、时间序列 Walk-Forward + Purge/Embargo 隔离带设计）；在极端数据形态下可能被推翻，必须结合验证集实证。

---

### 0.3 来源诚实声明与原典数学/OCR 勘误台账

#### （A）未入库文献诚实声明（严禁假装读过）
依据 `sources/ml-tree-models/MISSING_SOURCES.md`，以下 6 份领域相关著作**未放入 `sources/ml-tree-models/`，未经通读**，本底稿与课程严禁将其列为“已通读来源”或伪造其页码引用：
1. Marcos López de Prado (2018), *Advances in Financial Machine Learning (AFML)*（未读；有关金融 Purged/Embargoed K-Fold CV 与 MDI/MDA/SFI 专章细节不得假装引用原书）；
2. Aurélien Géron (2022), *Hands-On Machine Learning with Scikit-Learn, Keras, and TensorFlow*（未读）；
3. Christoph Molnar, *Interpretable Machine Learning*（未读；Permutation Importance/ICE/ALE 细节不得假装引用）；
4. Trevor Hastie, Robert Tibshirani & Jerome Friedman (2009), *The Elements of Statistical Learning (ESL, 2nd Ed.)*（未读；仅涉及已入库的姐妹教材 `[Doc01-ISLP]`）；
5. Scott M. Lundberg et al. (2020, *Nature Machine Intelligence*), *From Local Explanations to Global Understanding with Explainable AI for Trees*（未读；已通读的 `[Doc05-SHAP]` 为 2017 年 NeurIPS 奠基论文，仅推导 Kernel/Linear/Deep/Max SHAP，**尚未提出 TreeSHAP**；LightGBM 内置的 path-dependent TreeSHAP / QuadratureTreeSHAP 接口与特性仅据 `[Doc06-LGBM-Feat, L180–L186]` 与 `[Doc07-LGBM-Params, L1038–L1050]` 实录）；
6. Liudmila Prokhorenkova et al. (2018), *CatBoost: unbiased boosting with categorical features*（未读）。

> **Module 8 / 9 / 10 诚实边界说明**：
> - **Module 8（时间序列交叉验证与防泄露）**：全部理论依据严格扎根于 `[Doc01-ISLP]`（Ch.3 §3.3.3 误差项自相关与置信区间坍缩、Ch.4 `Smarket`/`Weekly` 时间切分实证、Ch.5 CV 的 i.i.d. 假设与折间重叠、Ch.6 §6.5.1 折内预处理与特征选择防泄露、Ch.10 `NYSE` 延迟自相关与严格时间切分、Ch.13 多重检验与数据窥探）及 `[Doc03-XGBoost, p.8]`（Criteo 前 10 天计算统计特征、后 10 天训练的时间防泄露）；Walk-Forward 结合 Purge/Embargo 隔离带的操作规程明确标注为 `[工程调参经验法则]`（基于消除多期标签重叠与序列自相关污染的统计逻辑推演，绝不伪托 *AFML*）。
> - **Module 9（可解释性）**：Gain/Split 重要性与 PDP 依据 `[Doc02-Friedman2001, p.24–26]`、`[Doc01-ISLP, book p.345–346]` 及 `[Doc07-LGBM-Params, L719–L723]`；SHAP 公理与 Kernel/Linear SHAP 依据 `[Doc05-SHAP]`；LightGBM 内置 `pred_contrib` 依据 `[Doc06-LGBM-Feat, L180–L186]`；样本外 Permutation Importance 与高基数/共线性特征分裂偏置明确界定为算法结构推导与 `[工程调参经验法则]`。
> - **Module 10（树模型外推盲区与校准）**：分段常数截断与单调变换不变性严格依据 `[Doc01-ISLP, Ch.7–8]`、`[Doc02-Friedman2001, p.18–19, 36]` 与 `[Doc07-LGBM-Params, L789–L811]`（`linear_tree`）；概率失准与类别重加权失真依据 `[Doc02-Friedman2001, p.13–14, Table 1]`、`[Doc07-LGBM-Params, L1130–L1148]` 与 `[Doc01-ISLP, Ch.4]`；Brier Score、ECE 与可靠性图作为标准严格适当评分规则（Proper Scoring Rules）与校准诊断指标明确给出数学定义。

#### （B）原典数学笔误与 PDF/OCR 提取勘误台账（红队防污染清单）
在 90 块精读过程中，我们人工核对并纠偏了原典 PDF 印刷笔误与文本提取失真，下游 TypeScript 数学引擎**必须采用以下修正后的代数精确形式**：

| 来源 | 原文位置 | 发现的印刷笔误 / 提取失真 | 代数验证后的精确形式（引擎唯一准绳） |
| :--- | :--- | :--- | :--- |
| **`[Doc02-Friedman2001]`** | `p.14 Table 1`, `p.23 Table 5`, `p.36–37` | 扫描版 OCR 导致 Table 1 `ν=0.03` 列错位、`ν=0.5` LAD `19*` 错乱、p.36 单调变换符号丢失及 p.37 硬件字样损坏 | 已逐页比对原始 PDF 图像校准：单调变换为 $x_j, \log x_j, e^{x_j}, x_j^a$；硬件为 933 MHz Pentium III；Table 1/5 数值见 Module 5 完整复核表 |
| **`[Doc03-XGBoost]`** | `p.4 Sec. 2.2` | 配方步骤误印为 $\sum \frac{1}{2} h_i (f_t(x_i) - g_i/h_i)^2$ | 展开 Eq. (3) $g_i f_t + \frac{1}{2}h_i f_t^2$ 配方应为 $\frac{1}{2} h_i (f_t(x_i) + g_i/h_i)^2$，对应最优伪目标 $-g_i/h_i$，与 Eq. (5) $w_j^* = -G_j/(H_j+\lambda)$ 一致 |
| **`[Doc03-XGBoost]`** | `p.7 Sec. 4.2`, `p.8 Sec. 6.1`, `p.12–13 App. A` | 文本提取将 $2^{16}$ 压平为 `216`；Criteo 特征和 $13+26+26=65$（正文写 `67`）；Lemma A.4 Case 4 误印 `+` 号 | 块大小 $B = 2^{16} = 65{,}536$；Lemma A.4 Case 4 为 $2[\tilde{r}_D^+(x_{i+1}) - \tilde{\omega}_D(x_{i+1})]$ |
| **`[Doc04-LightGBM]`** | `p.4 Sec. 3.2`, `p.5 Sec. 3.2 & Alg. 3` | 正文写 $\|B\| = b \times \|A^c\|$，与 Alg. 2（`randN = b * len(I)`）、$b = \beta - a$ 及 Eq. (1) 系数 $\frac{1-a}{b}$ 自相矛盾；收敛率误印 $O(\sqrt{n})$；Alg. 3 误印 `bundlesConflict[i]` | 唯一自洽实现为 $\|B\| = b \cdot n$（要求 $a+b \le 1$）配合放大系数 $\frac{1-a}{b}$（若按 $b\|A^c\|$ 抽样则无偏系数应为 $1/b$）；收敛率为 $O(1/\sqrt{n})$；Alg. 3 应为 `bundlesConflict[j]` |
| **`[Doc05-SHAP]`** | `p.4 Eq. (8)`, `p.6 Thm. 2 & Cor. 1`, `p.7 Eq. (13)` | Eq. (8) 权重误印 $\|z'\|!(M-\|z'\|-1)!$（$\|z'\|=M$ 时现 $(-1)!$）；Thm. 2 误印 $f(h_x^{-1}(z'))$；Cor. 1 误印 $\phi_0 = b$ | Eq. (8) 精确权重（对 $z'_i=1$）为 $\frac{(\|z'\|-1)!(M-\|z'\|)!}{M!}$（与 Eq. (4) 令 $S = z'\setminus i$ 完全等价）；Thm. 2 为 $f(h_x(z'))$；Linear SHAP 为 $\phi_0 = \mathbb{E}[f(x)] = b + \sum_j w_j \mathbb{E}[x_j]$，$\phi_j = w_j(x_j - \mathbb{E}[x_j])$ |
| **`[Doc01-ISLP]`** | `Ch.8 Lab` (`book p.355–362 / PDF p.362–369`) | 混淆 `log_loss`（单样本平均 NLL `0.4711`）与 Deviance（$-2\sum n_{mk}\log\hat{p}_{mk}$，差 $2n$ 倍）；Out[17] 准确率 `0.72` 与混淆矩阵 `129/200=0.645` 矛盾；称 sklearn `GradientBoostingRegressor` 默认 `learning_rate=0.001`（实为 `0.1`，系 R `gbm` 遗留） | 引擎中统一严格区分每样本平均 Log-Loss 与总 Deviance；明确区分不同库的默认学习率 |
| **`[Doc07/08-LGBM]`** | `Parameters-Tuning.rst L30–31`, `Parameters.rst L361, L369, L1397` | `max_depth=7` 满二叉树叶数误写为 `127`（实为 $2^7=128$，`127` 为内部节点数）；`min_data_in_leaf` 实为基于 Hessian 的近似；`bagging` 为**无放回子采样**非有放回 Bootstrap；`gpu_use_dp` 仅作用于 OpenCL `gpu`，`cuda` 仅支持双精度 | 课程与引擎严格采用精确定义并向读者点破这些高频踩坑点 |

---

## Module 1：机器学习到底在“学”什么？——训练误差、测试误差、不可约误差与损失函数

### 1.1 统计学习的生成式抽象与可约/不可约误差分解

- **核心命题（数据生成模型与误差正交分解）** `[数学定理/算法定义]` `[Doc01-ISLP, book p.16–19 / PDF p.26–29, Eq. 2.1–2.3]`：
  设观测输出 $Y$ 与 $p$ 维输入特征 $X = (X_1, \dots, X_p)$ 满足：
  $$Y = f(X) + \epsilon, \quad \mathbb{E}[\epsilon] = 0, \quad \epsilon \perp X$$
  其中 $f$ 为未知的真实系统规律，$\epsilon$ 为均值为零且独立于 $X$ 的随机噪声。用估计函数 $\hat{f}(X)$ 预测 $\hat{Y} = \hat{f}(X)$ 时，在固定 $\hat{f}$ 和 $X$ 条件下，平方预测误差的期望严格分解为：
  $$\mathbb{E}\big[(Y - \hat{Y})^2\big] = \underbrace{\big[f(X) - \hat{f}(X)\big]^2}_{\text{可约误差（Reducible Error）}} + \underbrace{\mathrm{Var}(\epsilon)}_{\text{不可约误差（Irreducible Error）}}$$
  - **成立前提**：$\mathbb{E}[\epsilon \mid X] = 0$，交叉项 $2[f(X)-\hat{f}(X)]\mathbb{E}[\epsilon] = 0$。
  - **失效边界与物理意义**：$\mathrm{Var}(\epsilon)$ 包含两类信息——真正不可预测的随机扰动，以及**未观测到的重要变量**（一旦未来采集到这些缺失变量，原本的“不可约误差”会转化为可约误差）。无论模型多复杂，只要特征集合不变，测试均方误差（Test MSE）存在**绝对硬下界 $\mathrm{Var}(\epsilon)$**；任何把训练误差压到远低于 $\mathrm{Var}(\epsilon)$ 的模型，必然是在把噪声 $\epsilon$ 背诵进模型参数里 `[Doc01-ISLP, book p.18–19 / PDF p.28–29]`。

- **预测（Prediction）与推断（Inference）的双目标分野** `[数学定理/算法定义]` `[Doc01-ISLP, book p.17–20 / PDF p.27–30]`：
  - **预测目标**：将 $\hat{f}$ 视为黑箱，仅追求 $\hat{Y} = \hat{f}(X)$ 对新样本精度最高；
  - **推断目标**：追问哪些特征真正驱动 $Y$、作用方向与交互形式如何（高度依赖可解释性）。
  - 两者常存在**精度-可解释性权衡**（Accuracy vs. Interpretability Trade-off）：线性模型/浅决策树高解释低柔性，Bagging/Boosting/深度学习高柔性低解释 `[Doc01-ISLP, book p.24–25 / PDF p.34–35, Fig. 2.7]`。

### 1.2 训练误差、测试误差与过拟合的严格定义

- **回归任务的训练 MSE 与测试 MSE** `[数学定理/算法定义]` `[Doc01-ISLP, book p.29–30 / PDF p.39–40, Eq. 2.5–2.6]`：
  $$\text{Train MSE} = \frac{1}{n} \sum_{i=1}^{n} \big(y_i - \hat{f}(x_i)\big)^2, \qquad \text{Test MSE} = \mathbb{E}_{(x_0, y_0)}\Big[\big(y_0 - \hat{f}(x_0)\big)^2\Big]$$
  其中 $(x_0, y_0)$ 是独立于训练集、未曾见过的测试观测。
- **过拟合（Overfitting）的严格操作定义** `[数学定理/算法定义]` `[Doc01-ISLP, book p.31–32 / PDF p.41–42, Fig. 2.9–2.11]`：
  - 当给定模型产生**很小训练 MSE 却伴随很大测试 MSE**，更准确地说，**存在一个更低灵活性（less flexible）的模型能够获得更低测试 MSE** 时，称为过拟合。
  - **普遍实证规律** `[实证统计规律]` `[Doc01-ISLP, book p.30–33 / PDF p.40–43]`：随着模型灵活性单调增加，训练 MSE 总是单调下降，而测试 MSE 必然呈现 **U 型曲线**（先因拟合真实信号而下降，跨过最优点后因追踪噪声而急剧飙升）；无论真实 $f$ 接近线性（Fig. 2.10）还是高度非线性（Fig. 2.11），该 U 型形态均稳健存在。

- **分类任务的 0-1 误差率与贝叶斯最优分类器（Bayes Classifier）** `[数学定理/算法定义]` `[Doc01-ISLP, book p.36–39 / PDF p.46–49, Eq. 2.8–2.11]`：
  $$\text{Train Error} = \frac{1}{n}\sum_{i=1}^{n} \mathbb{I}(y_i \neq \hat{y}_i), \qquad \text{Test Error} = \mathbb{E}_{(x_0, y_0)}\big[\mathbb{I}(y_0 \neq \hat{y}_0)\big]$$
  在已知真实条件分布的理想世界中，将测试样本 $x_0$ 分配给后验概率最大的类别：
  $$\hat{y}_{\text{Bayes}}(x_0) = \arg\max_{j} \Pr(Y = j \mid X = x_0)$$
  可严格最小化测试 0-1 误差率，其理论最低误差（**贝叶斯错误率，Bayes Error Rate**）为：
  $$\text{Bayes Error Rate} = 1 - \mathbb{E}_X\Big[\max_j \Pr(Y = j \mid X)\Big]$$
  贝叶斯错误率正是分类问题中“不可约误差”的精确等价物 `[Doc01-ISLP, book p.38 / PDF p.48]`。

### 1.3 损失函数（Loss Functions）如何塑造模型学到的“目标统计量”

在经验风险最小化 $F^*(x) = \arg\min_F \mathbb{E}_{y \mid x}[L(y, F)]$ 框架下，损失函数 $L(y, F)$ 决定了模型对条件分布 $P(Y \mid X=x)$ 究竟学习哪一个汇总统计量，以及对离群点/厚尾噪声的鲁棒性 `[数学定理/算法定义]` `[Doc02-Friedman2001, p.2, p.7–11, Eq. 1, 14–22, 26–30]` `[Doc07-LGBM-Params, L122–L168]`：

| 损失函数 | 数学表达式 $L(y, F)$ | 一阶负梯度 $-\frac{\partial L}{\partial F}$ | 理论最优目标 $F^*(x)$ | 离群点敏感度与适用场景 | 来源 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **平方损失（L2 / LS）** | $\frac{1}{2}(y - F)^2$ | $y - F$（残差） | 条件均值 $\mathbb{E}[Y \mid x]$ | 惩罚按残差平方增长，**对厚尾/离群点极脆弱**；高斯噪声下最有效 | `[Doc02-Friedman2001, p.7]` |
| **绝对损失（L1 / LAD）** | $\|y - F\|$ | $\mathrm{sign}(y - F)$ | 条件中位数 $\mathrm{median}(Y \mid x)$ | 梯度有界（$\pm 1$），极度抗离群点；但高斯噪声下统计效率略低 | `[Doc02-Friedman2001, p.8–9]` |
| **Huber M-损失** | $\begin{cases} \frac{1}{2}(y-F)^2, & \|y-F\|\le\delta \\ \delta(\|y-F\|-\frac{\delta}{2}), & \|y-F\|>\delta \end{cases}$ | $\begin{cases} y-F, & \|y-F\|\le\delta \\ \delta\,\mathrm{sign}(y-F), & \|y-F\|>\delta \end{cases}$ | 小误差区趋近均值，大误差区按中位数截断 | 结合 L2 高效性与 L1 抗噪性；$\delta$ 可按残差分位数（如 $\alpha=0.9$）自适应设定 | `[Doc02-Friedman2001, p.9–10, Eq. 19–22]` |
| **二分类对数损失（Log-Loss / Bernoulli）** | 标准 $\{0,1\}$ 记法：$-[y\ln p + (1-y)\ln(1-p)]$（$p=\sigma(F)$）；Friedman $\{-1,+1\}$ 记法：$\ln(1+e^{-2yF_{\text{half}}})$ | $\{0,1\}$：$y - p$；$\{-1,+1\}$：$\frac{2y}{1+e^{2yF_{\text{half}}}}$ | 对数几率 $\ln\frac{p(x)}{1-p(x)}$（Friedman 记法为 $\frac{1}{2}\ln\frac{p(x)}{1-p(x)}$） | 严格适当评分规则，直接输出可校准后验概率；对高置信度错判施加近乎无界惩罚 | `[Doc02-Friedman2001, p.11–12, Eq. 26–30]`、`[Doc01-ISLP, book p.136 / PDF p.145]` |
| **多分类交叉熵（Softmax）** | $-\sum_{k=1}^{K} y_k \ln p_k(x)$，$p_k = \frac{e^{F_k}}{\sum_l e^{F_l}}$ | $y_k - p_k(x)$ | $\ln p_k(x) - \frac{1}{K}\sum_l \ln p_l(x)$ | 多分类概率建模标准目标；LightGBM 每轮需构建 $K$ 棵树 | `[Doc02-Friedman2001, p.14–16, Eq. 35]`、`[Doc07-LGBM-Params, L152, L222]` |

- **厚尾噪声灾难的硬核实证** `[实证统计规律]` `[Doc02-Friedman2001, p.19–21, Sec. 5.1, 100 组随机目标函数, SNR=1/1]`：
  - 在**标准高斯噪声**下：`LS_TreeBoost`（L2）仅比最优值高 `+0.2%`，`M_TreeBoost`（Huber）高 `+0.9%`，`LAD_TreeBoost`（L1）高 `+11.3%`；
  - 在**Slash 重尾离群噪声**（$U/\text{Normal}$ 比值分布，无有限方差）下：`LS_TreeBoost` 相对误差**暴涨 `+364.6%`** 完全崩盘，而 `M_TreeBoost` 仅高 **`+1.0%`**、`LAD_TreeBoost` 仅高 **`+1.7%`**！
  - **失效边界**：当数据含高频金融尖峰、脏标签或重尾误差时，盲用 MSE 会让少数极端点主导全部梯度与分裂，应切换 Huber、L1 或 Fair/Quantile 损失 `[Doc02-Friedman2001, p.20–21]`、`[Doc07-LGBM-Params, L130–L142]`。

---

## Module 2：偏差-方差权衡（Bias-Variance Tradeoff）与重采样分解

### 2.1 期望测试 MSE 的精确三项正交分解

- **偏差-方差分解定理** `[数学定理/算法定义]` `[Doc01-ISLP, book p.33–35 / PDF p.43–45, Eq. 2.7]`：
  设训练集 $\mathcal{D}$ 为随机抽样得到，固定一个未见测试点 $x_0$，其真实观测 $y_0 = f(x_0) + \epsilon_0$ 独立于 $\mathcal{D}$。对所有可能训练集 $\mathcal{D}$ 与测试噪声 $\epsilon_0$ 取期望，期望测试均方误差**严格恒等于**：
  $$\mathbb{E}_{\mathcal{D}, \epsilon_0}\!\left[\big(y_0 - \hat{f}_{\mathcal{D}}(x_0)\big)^2\right] = \underbrace{\mathrm{Var}_{\mathcal{D}}\big(\hat{f}_{\mathcal{D}}(x_0)\big)}_{\text{方差（Variance）}} + \underbrace{\Big[\mathbb{E}_{\mathcal{D}}\big(\hat{f}_{\mathcal{D}}(x_0)\big) - f(x_0)\Big]^2}_{\text{偏差平方（}\mathrm{Bias}^2\text{）}} + \underbrace{\mathrm{Var}(\epsilon_0)}_{\text{不可约误差（}\sigma^2\text{）}}$$
  - **三项各自的非负性与物理直觉**：
    1. **$\mathrm{Var}(\hat{f}(x_0)) \ge 0$**：换一套训练集重训模型时，$\hat{f}(x_0)$ 预测值的剧烈摇摆程度。高灵活度模型（如深决策树、高次多项式、$K=1$ 近邻）为了贴合每个训练点，换一批数据就剧烈变形，导致高方差。
    2. **$[\mathrm{Bias}(\hat{f}(x_0))]^2 \ge 0$**：用过于简化的模型去逼近复杂真实规律带来的系统性误差（哪怕拿到无穷多套训练集取平均，也依然偏离 $f(x_0)$）。例如用直线拟合二次曲线。
    3. **$\mathrm{Var}(\epsilon_0) = \sigma^2 \ge 0$**：独立于模型的绝对天花板，因此期望测试 MSE **永远不可能低于 $\mathrm{Var}(\epsilon)$**。
  - **成立前提**：平方损失函数；测试点噪声 $\epsilon_0$ 零均值且独立于训练集 $\mathcal{D}$。若换成 0-1 分类误差，偏差与方差不再呈简单相加关系（在某些区域适度方差甚至可能帮助越过错误决策边界，但总体 U 型权衡依然成立）`[Doc01-ISLP, book p.36–41 / PDF p.46–51]`。

### 2.2 灵活性变化下的权衡动力学与经典基准

- **经典权衡动力学** `[实证统计规律]` `[Doc01-ISLP, book p.34–36 / PDF p.44–46, Fig. 2.12]`：
  - 随着模型灵活性提高，**方差单调上升，偏差单调下降**。
  - 决定测试 MSE 走向的是两者的**相对变化率**：早期偏差急降速度快于方差爬升，测试误差下降；跨过最优点后，偏差已近触底（或真实函数本就接近简单形式），继续加复杂度只剩方差暴涨，测试误差拐头飙升。
- **KNN 分类偏差-方差标杆数据** `[实证统计规律]` `[Doc01-ISLP, book p.39–41 / PDF p.49–51, Fig. 2.14–2.17]`：
  在模拟二分类问题（Bayes 最优错误率 `0.1304` / 图示 `~0.133`）中：
  - **$K=1$（极高灵活度、极低偏差、极高方差）**：训练错误率严格为 **`0.0000`**，测试错误率升至 **`0.1695`**（决策边界碎片化，严重过拟合）；
  - **$K=10$（黄金平衡点）**：测试错误率降至 **`0.1363`**，紧贴贝叶斯最优极限；
  - **$K=100$（极低灵活度、高偏差、极低方差）**：决策边界退化为近乎直线，测试错误率飙升至 **`0.1925`**（严重欠拟合）。
- **正则化缩减的偏差-方差杠杆** `[数学定理/算法定义]` `[Doc01-ISLP, book p.237–246 / PDF p.245–254, Fig. 6.5, 6.8]`：
  岭回归（L2 惩罚 $\lambda\sum\beta_j^2$）与 Lasso（L1 惩罚 $\lambda\sum|\beta_j|$）通过略微引入可控偏差换取方差大幅坍缩；这一核心机制在树模型中直接对应 XGBoost/LightGBM 的叶子权重正则化 $\lambda_2 \sum w_j^2$、$\lambda_1 \sum |w_j|$ 与学习率收缩 $\nu$。

### 2.3 现代插值机制中的“双下降”（Double Descent）澄清

- **双下降现象并非推翻偏差-方差权衡** `[实证统计规律]` `[Doc01-ISLP, book p.440–444 / PDF p.447–451, §10.8, Fig. 10.20–10.21]`：
  - 在一维自然样条拟合 $Y = \sin(X) + \epsilon$（$n=20, \sigma=0.3, \text{SNR}=5.9$）中，当自由度 $d$ 从 $1$ 增至 $n=20$（插值阈值，$d=n$）时，训练误差归零而测试误差因剧烈震荡冲向无穷大峰值；但当 $d > 20$（过参数化区）采用**最小 $L_2$ 范数插值解**时，测试误差反而再次下降（在 $d \approx 36$ 取得局部谷值）。
  - **关键机制与边界**：$d > n$ 后虽然参数个数变多，但最小范数约束选出的其实是**更平滑、更低实际复杂度（更低方差）**的曲线——**偏差-方差权衡并未失效，失效的只是用“参数个数 $d$”简单度量复杂度的朴素标尺**。
  - **树模型特别警示** `[实证统计规律]` `[Doc01-ISLP, book p.444 / PDF p.451]`：在常规表格数据与强正则化场景下，适当正则化的模型（如岭回归、剪枝树、小 `num_leaves` 的 LightGBM）通常仍然严格击败无正则化的零训练误差插值解，**切忌在低信噪比表格树模型里寄望“过拟合到极致自动变好”**！

---

## Module 3：决策树切分机制——CART、Gini、交叉熵/Deviance、MSE、贪心切分与剪枝

### 3.1 CART 的分段常数表示与递归二元贪心切分

- **回归树的分段常数函数与 RSS 目标** `[数学定理/算法定义]` `[Doc01-ISLP, book p.332–335 / PDF p.339–342, Eq. 8.1–8.3]`：
  决策树将特征空间划分为 $J$ 个互不相交的高维矩形区域（叶节点）$R_1, R_2, \dots, R_J$，并对落入同一叶节点 $R_j$ 的所有样本输出同一个常数预测值 $\hat{y}_{R_j}$：
  $$\hat{f}(X) = \sum_{j=1}^{J} \hat{y}_{R_j} \cdot \mathbb{I}(X \in R_j)$$
  回归树最小化总残差平方和（RSS / 等价于 $n \cdot \text{MSE}$）：
  $$\mathrm{RSS} = \sum_{j=1}^{J} \sum_{i \in R_j} \big(y_i - \hat{y}_{R_j}\big)^2, \qquad \hat{y}_{R_j} = \frac{1}{|R_j|} \sum_{i \in R_j} y_i$$
- **自顶向下贪心递归二元切分（Top-Down Greedy Recursive Binary Splitting）** `[数学定理/算法定义]` `[Doc01-ISLP, book p.334–335 / PDF p.341–342, Eq. 8.2–8.3]`：
  由于枚举所有 $J$-矩形划分在计算上不可行，CART 采用局部贪心法：每次仅寻找当前最优的一对特征 $X_j$ 与切分阈值 $s$，将当前节点一分为二：
  $$R_1(j, s) = \{X \mid X_j < s\}, \qquad R_2(j, s) = \{X \mid X_j \ge s\}$$
  使该步分裂后的子节点总损失最小：
  $$\min_{j, s} \left[ \sum_{i: x_i \in R_1(j,s)} (y_i - \hat{y}_{R_1})^2 + \sum_{i: x_i \in R_2(j,s)} (y_i - \hat{y}_{R_2})^2 \right]$$
  - **贪心算法的失效边界**：局部最优不等于全局最优（例如经典的 XOR 异或结构，单步沿任意轴切分增益都为 0，贪心树极易陷入僵局）；且切分呈**严格的轴对齐矩形（axis-aligned）**，当真实决策边界是 $45^\circ$ 斜线（如 $X_1 + X_2 > 0$）时，单棵树不得不切出大量锯齿阶梯才能勉强逼近，效率远不如线性模型 `[Doc01-ISLP, book p.341–343 / PDF p.348–350, Eq. 8.8–8.9, Fig. 8.7]`。
  - **Hitters 经典数值锚点** `[实证统计规律]` `[Doc01-ISLP, book p.332–334 / PDF p.339–341, Fig. 8.1–8.2]`：3 叶回归树按 `Years < 4.5` 分裂出左叶 $\hat{y}=5.107$（`exp(5.107) ≈ 165.17`，即约 \$165,174），右支再按 `Hits < 117.5` 分出 `5.999`（\$402,834）与 `6.740`（\$845,346）。

### 3.2 分类树不纯度准则：为什么不能用 0-1 错误率生长树？

设叶节点 $m$ 中包含 $n_m$ 个样本，第 $k$ 类占比为 $\hat{p}_{mk}$（$k=1,\dots,K$）。三种节点不纯度指标定义如下 `[数学定理/算法定义]` `[Doc01-ISLP, book p.339–341 / PDF p.346–348, Eq. 8.5–8.7]`：

1. **分类错误率（Classification Error Rate）**：
   $$E_m = 1 - \max_k \hat{p}_{mk}$$
2. **基尼指数（Gini Index）**（衡量节点内总方差与随机两抽不同类概率）：
   $$G_m = \sum_{k=1}^{K} \hat{p}_{mk}(1 - \hat{p}_{mk}) = 1 - \sum_{k=1}^{K} \hat{p}_{mk}^2$$
   二分类特例：$G_m = 2p(1-p)$，$p=0.5$ 时达极大值 $0.5$。
3. **交叉熵（Cross-Entropy / 信息熵）**（注：ISLP 使用自然对数 $\ln$，部分教材用 $\log_2$，两者仅差常数倍 $\ln 2 \approx 0.693147$，完全不改变切分排序）：
   $$D_m = -\sum_{k=1}^{K} \hat{p}_{mk} \ln \hat{p}_{mk} \quad (\text{约定 } 0 \ln 0 = 0)$$
   二分类自然对数特例：$p=0.5$ 时达极大值 $\ln 2 \approx 0.693147$；总节点 **Deviance** 定义为 $-2\sum_m \sum_k n_{mk} \ln \hat{p}_{mk} = 2\sum_m n_m D_m$ `[Doc01-ISLP, book p.355–356 / PDF p.362–363]`。

- **分裂增益（Impurity Reduction）** `[数学定理/算法定义]`：
  对父节点 $P$ 划分为左子节点 $L$（$n_L$）与右子节点 $R$（$n_R$，$n_P = n_L + n_R$）：
  $$\Delta I(P \to L, R) = I(P) - \frac{n_L}{n_P} I(L) - \frac{n_R}{n_P} I(R)$$
  （对于回归树，$I$ 取节点 MSE 时，$n_P \Delta I$ 严格等于 RSS 下降量 $\mathrm{RSS}_P - \mathrm{RSS}_L - \mathrm{RSS}_R$。）

- **为什么生长树必须用 Gini 或交叉熵而非 0-1 错误率？（ISLP 经典同类别分裂反例）** `[数学定理/算法定义]` `[Doc01-ISLP, book p.340–341 / PDF p.347–348, Fig. 8.6 Heart]`：
  - **严格凹性定理**：$G_m$ 与 $D_m$ 关于概率向量 $\hat{p}_m$ 是**严格凹函数**，而 $E_m = 1 - \max_k \hat{p}_{mk}$ 只是**分段线性非严格凹函数**。
  - **Heart 实证锚点**：某节点含 `16 Yes, 4 No`（$n=20$），一次分裂将其切为左叶 `[7 Yes, 4 No]`（$n_L=11$，多数类仍为 Yes）与右叶 `[9 Yes, 0 No]`（$n_R=9$，**100% 纯 Yes**！）。
    - **0-1 错误率视角**：父节点错误 `4/20 = 0.20`，分裂后总错误 `(4+0)/20 = 0.20`，**增益严格为 `0.0000`**（0-1 指标对节点纯度提升完全“失明”）；
    - **Gini 视角**：父节点 $G_P = 0.320000 \to$ 加权子节点 $\frac{11}{20}(0.462810) + \frac{9}{20}(0) = 0.254545$，**增益 `+0.065455`**；
    - **交叉熵视角**：父节点 $D_P = 0.500402 \to$ 加权子节点 $\frac{11}{20}(0.655482) + \frac{9}{20}(0) = 0.360515$，**增益 `+0.139887`**。
  - **工程实践区分** `[工程调参经验法则]` `[Doc01-ISLP, book p.340 / PDF p.347]`：树**生长阶段**必须用 Gini 或交叉熵驱动节点提纯；**剪枝阶段**可用这三者之一，若最终评价指标仅看分类准确率，剪枝也可采用分类错误率。

### 3.3 成本复杂度剪枝（Cost-Complexity Pruning）与单树固有短板

- **最弱链接剪枝算法（Weakest-Link / Cost-Complexity Pruning）** `[数学定理/算法定义]` `[Doc01-ISLP, book p.335–338 / PDF p.342–345, Eq. 8.4, Alg. 8.1]`：
  先将树生长至充分大（$T_0$），再对非负惩罚参数 $\alpha \ge 0$ 最小化带叶数惩罚的目标函数：
  $$C_\alpha(T) = \sum_{m=1}^{|T|} \sum_{i: x_i \in R_m} \big(y_i - \hat{y}_{R_m}\big)^2 + \alpha |T|$$
  其中 $|T|$ 为子树 $T \subset T_0$ 的终叶数量。随 $\alpha$ 从 $0$ 连续增大，可证明存在唯一一串嵌套最优子树 $T_0 \supset T_1 \supset \dots \supset \{r\}$，只需用 $K$ 折交叉验证选择使验证误差最小的 $\alpha^*$，再回到全量训练数据上取对应子树 $T_{\alpha^*}$。
  - **为什么不采用“提前停 split（遇到增益小就立刻停）”的近视早停？** `[数学定理/算法定义]` `[Doc01-ISLP, book p.335–336 / PDF p.342–343]`：某个当前增益很小的分裂，可能为下一层释放巨大的高增益分裂（“先搭桥再过河”）；先长满再剪枝能跨过这类局部平坡。
- **单棵决策树的致命弱点（催生集成学习的根源）** `[实证统计规律]` `[Doc01-ISLP, book p.342–343 / PDF p.349–350]`：
  单棵树虽具高可解释性、能天然处理混合特征与交互作用，但具有**极高方差（不稳定性）**——把训练数据随机劈成两半各训一棵树，得到的树结构可能面目全非！在预测精度上，单棵树往往显著落后于后续的集成树模型。

---

## Module 4：Bagging、OOB 与随机森林——为什么集成多棵去相关树能坍缩方差？

### 4.1 Bootstrap 自助抽样与袋外（OOB）无偏评估

- **Bootstrap 抽样与 $1 - e^{-1} \approx 63.21\%$ 覆盖定理** `[数学定理/算法定义]` `[Doc01-ISLP, book p.209–212, 225, 344–345 / PDF p.217–220, 233, 351–352, Ch.5 Ex. 2]`：
  从大小为 $n$ 的训练集中**有放回（with replacement）**独立抽取 $n$ 个样本组成一个自助样本集 $\mathcal{D}^{*b}$。任意指定样本 $i$ 在单次抽样中未被抽中的概率为 $1 - 1/n$，因此在一整套自助集中**完全未被抽中（即成为袋外样本，Out-of-Bag / OOB）**的概率为：
  $$P(\text{sample } i \in \text{OOB}_b) = \left(1 - \frac{1}{n}\right)^n \xrightarrow{n \to \infty} e^{-1} \approx 0.367879 \quad (\approx 36.8\% \approx 1/3)$$
  - 精确小样本校准：$n=10 \implies 0.3487$；$n=100 \implies 0.3660$；$n=1000 \implies 0.3677$；$n=10000 \implies 0.3679$。
  - 平均而言，每棵树使用约 **63.2%**（约 $2/3$）的唯一训练样本，留下约 **36.8%**（约 $1/3$）作为天然 OOB 验证样本。
- **OOB 误差估计** `[数学定理/算法定义]` `[Doc01-ISLP, book p.345 / PDF p.352]`：
  对第 $i$ 个样本，仅收集把它留在袋外的约 $B/3$ 棵树做出预测并取平均（回归）或多数投票（分类），汇总全部 $n$ 个样本的预测误差即得 **OOB 误差**。当 $B$ 足够大时，OOB 误差在性质上几乎等价于留一法交叉验证（LOOCV），且**完全无需额外划分验证集或重复 $K$ 遍训练**。
  - **失效边界**：当数据存在**时间自相关或组内聚类**时（如金融日度序列、同病人多次记录），有放回随机抽样会把相邻日或同人记录分到袋内与袋外两侧，导致 **OOB 误差严重乐观失真**（与随机 K-Fold 泄露同源，见 Module 8）。

### 4.2 Bagging 与随机森林的方差坍缩公式：为什么必须“去相关”？

- **独立均值的 $1/B$ 坍缩 vs 相关集成的 $\rho\sigma^2$ 地板定理** `[数学定理/算法定义]` `[Doc01-ISLP, book p.343–347 / PDF p.350–354, §8.2.1–8.2.2]`：
  1. 若 $Z_1, \dots, Z_B$ 是相互独立同分布的随机变量，各自方差为 $\sigma^2$，则均值 $\bar{Z} = \frac{1}{B}\sum_{b=1}^B Z_b$ 的方差为 $\sigma^2 / B \to 0$。
  2. 然而在 Bagging 中，所有 $B$ 棵树训练于同一母样本的不同自助重抽样集，彼此**正相关**！设 $B$ 棵同分布单树的方差均为 $\sigma^2$，任意两棵不同树之间的成对相关系数均为 $\rho \in [0, 1]$，展开方差双和即得核心恒等式：
     $$\mathrm{Var}\!\left(\frac{1}{B}\sum_{b=1}^{B} \hat{f}^{*b}(x)\right) = \frac{1}{B^2}\left(B\sigma^2 + B(B-1)\rho\sigma^2\right) = \underbrace{\rho\,\sigma^2}_{\text{相关性硬地板}} + \underbrace{\frac{1-\rho}{B}\,\sigma^2}_{\text{随树数 } B \text{ 坍缩}}$$
  - **直觉顿悟（Random Forest 的存在意义）**：
    - 在纯 Bagging 中，如果数据里存在 1 个超强主导特征，几乎每一棵自助树都会在根节点首选它切分，导致所有树高度相似（$\rho$ 很大）；此时即便把 $B$ 堆到 $10{,}000$ 棵，第二项趋近于 $0$，集成方差依然卡死在不可突破的地板 $\rho\sigma^2$ 上！
    - **随机森林（Random Forest）的核心改造**：在**每一次节点分裂**时，不考虑全部 $p$ 个特征，仅从随机抽取的 $m$ 个候选特征子集中寻找最优切分（默认回归 $m \approx p/3$，分类 $m \approx \sqrt{p}$）`[Doc01-ISLP, book p.346–347 / PDF p.353–354]`。
    - 如此一来，平均有 $\frac{p - m}{p}$ 比例的分裂直接**屏蔽了最强主导特征**，强迫树去挖掘其他次强特征，从而大幅拉低树间相关性 $\rho$，击穿 Bagging 的方差地板！
  - **核心性质（$B$ 不会导致 Bagging/RF 过拟合）** `[数学定理/算法定义]` `[Doc01-ISLP, book p.344–345 / PDF p.351–352, Fig. 8.8]`：在 Bagging 与 RF 中，各棵深树相互独立构建并取平均，增大 $B$ 只会单调减小 $\frac{1-\rho}{B}\sigma^2$（直至趋稳），**不会引发过拟合**；这与 Boosting（Module 5）中树数 $M$ 过大必导致过拟合截然相反！

### 4.3 随机森林的边界反例与分类聚合陷阱

- **反例 1：相关特征多 vs 极少数强特征下的 $m$ 选择** `[实证统计规律]` `[Doc01-ISLP, book p.347, 359–361 / PDF p.354, 366–368, Fig. 8.10]`：
  - 高维高相关场景（`Khan` 基因表达，$p=500$ 强相关特征）：随机森林 $m = \sqrt{p} \approx 22$ 显著击败 $m = p/2$ 与纯 Bagging（$m=p$）；
  - 低维精炼特征场景（`Boston` 房价，$p=12$）：在 ISLP Ch.8 Lab 中，Bagging（`max_features=12`）测试 MSE 低至 **`14.63`**，远优于单棵剪枝树（`28.07`），也反超设 `max_features=6` 的 RF（`20.04`）——说明当 $p$ 本身很小且强特征集中时，盲目缩小 $m$ 可能导致许多分裂根本抽不到有效特征，反而拉高偏差！因此 $m$ 应视为需验证调优的超参数。
- **反例 2：分类聚合中“多数投票” vs “平均概率”的结论反转** `[数学定理/算法定义]` `[Doc01-ISLP, book p.365 / PDF p.372, Ch.8 Ex. 5]`：
  设 10 棵自助树对同一测试样本输出正类概率为：`0.1, 0.15, 0.2, 0.2, 0.55, 0.6, 0.6, 0.65, 0.7, 0.75`。
  - **多数投票法（Majority Vote）**：6 票 $> 0.5$、4 票 $< 0.5 \implies$ 判定为**正类**；
  - **平均概率法（Average Probability）**：均值 $= 4.5 / 10 = \mathbf{0.45} < 0.5 \implies$ 判定为**负类**！
  - **工程启示**：平均概率保留了每棵树的置信度强弱信息（硬投票把 `0.55` 与 `0.99` 视为同等一票），在需要概率校准或自定义阈值决策时，应优先聚合概率（或 log-odds）而非硬投票。
- **反例 3：为什么 Bagging 与 RF 必须保留未剪枝的深树？** `[工程调参经验法则]` `[Doc01-ISLP, book p.343–344 / PDF p.350–351]`：
  Bagging/RF 的本质是“**降方差器**”，单棵树必须长得足够深以保证低偏差，再由平均坍缩高方差；如果每棵树都剪成极浅树桩（高偏差），平均无数棵高偏差树依然无法降低偏差（高偏差问题必须交给 Boosting 解决）。

---

## Module 5：GBDT 核心机制——Friedman (2001) 函数空间梯度下降、负梯度伪残差、Shrinkage 与子采样

### 5.1 函数空间最速下降（Steepest Descent in Function Space）与通用梯度提升框架

- **核心范式转换：从“参数空间求导”到“函数空间求导”** `[数学定理/算法定义]` `[Doc02-Friedman2001, p.2–6, Eq. 1–13, Alg. 1]`：
  传统优化更新固定维数参数 $\mathbf{P} \in \mathbb{R}^K$，而梯度提升将**整个预测函数在 $N$ 个训练样本上的取值向量** $\mathbf{F} = (F(x_1), \dots, F(x_N))^\top \in \mathbb{R}^N$ 视为被优化的变量，并以加性展开形式逐步累积：
  $$F_M(x) = F_0(x) + \sum_{m=1}^{M} \nu \cdot \rho_m h(x; \mathbf{a}_m)$$
  1. **初始常数估计**：$F_0(x) = \arg\min_\rho \sum_{i=1}^{N} L(y_i, \rho)$（L2 为样本均值 $\bar{y}$，L1 为中位数，Log-loss 为全局对数几率）；
  2. **第 $m$ 轮计算负梯度“伪残差”（Pseudo-Residuals）**：
     $$\tilde{y}_i = -\left[\frac{\partial L(y_i, F(x_i))}{\partial F(x_i)}\right]_{F(x) = F_{m-1}(x)}, \qquad i = 1, \dots, N$$
     仅当损失为 L2 平方损失 $\frac{1}{2}(y-F)^2$ 时，$\tilde{y}_i = y_i - F_{m-1}(x_i)$ 恰好退化为字面意义上的“残差”；对任意可微损失（L1、Huber、Log-loss、Softmax），**伪残差都是损失曲面在当前预测点处的局部最速下降方向** `[Doc02-Friedman2001, p.5–6, Eq. 9–11]`。
  3. **最小二乘投影拟合基学习器（弱树）**：因为负梯度仅定义在训练集离散点上，无法直接泛化到未见测试点 $x_0$，于是用一棵 $J$-叶回归树 $h(x; \mathbf{a}_m)$ 以**最小二乘（MSE）**逼近伪残差 $\tilde{y}_i$：
     $$\mathbf{a}_m = \arg\min_{\mathbf{a}, \beta} \sum_{i=1}^{N} \big[\tilde{y}_i - \beta h(x_i; \mathbf{a})\big]^2$$
     关键洞察：**无论外层任务是分类、排序还是抗噪回归，内层建树分裂永远只需用高速的回归树（MSE）去拟合伪残差！** `[Doc02-Friedman2001, p.6, Eq. 11]`。
  4. **TreeBoost 专属突破——逐叶独立最优步长（Per-Region Optimal Leaf Value）** `[数学定理/算法定义]` `[Doc02-Friedman2001, p.7–8, Eq. 16–18]`：
     由于一棵 $J$-叶决策树本身就是 $J$ 个互不相交指示函数的线性组合 $h(x; \{b_j, R_j\}_{j=1}^J) = \sum_{j=1}^J b_j \mathbb{I}(x \in R_j)$，因此完全不必全树共享同一个全局线搜索步长 $\rho_m$，而是**直接对每一个叶节点 $R_{jm}$ 单独求解原始损失 $L$ 的精确最优叶权**：
     $$\gamma_{jm} = \arg\min_{\gamma} \sum_{x_i \in R_{jm}} L\big(y_i, F_{m-1}(x_i) + \gamma\big)$$
     - **L2（`LS_TreeBoost`）**：$\gamma_{jm} = \mathrm{mean}_{x_i \in R_{jm}}(y_i - F_{m-1}(x_i))$；
     - **L1（`LAD_TreeBoost`）**：$\tilde{y}_i = \mathrm{sign}(y_i - F_{m-1}(x_i))$，最优叶权 $\gamma_{jm} = \mathrm{median}_{x_i \in R_{jm}}(y_i - F_{m-1}(x_i))$（完全免去数值线搜索！）`[Doc02-Friedman2001, p.8–9, Alg. 3]`；
     - **Huber（`M_TreeBoost`）**：$\delta_m = \mathrm{quantile}_\alpha(|y_i - F_{m-1}(x_i)|)$，叶内以残差中位数 $\tilde{r}_{jm}$ 为中心做截断一步更新 $\gamma_{jm} = \tilde{r}_{jm} + \frac{1}{N_{jm}}\sum_{x_i \in R_{jm}} \mathrm{sign}(r_{m-1}(x_i) - \tilde{r}_{jm})\cdot \min(\delta_m, |r_{m-1}(x_i) - \tilde{r}_{jm}|)$ `[Doc02-Friedman2001, p.9–11, Alg. 4]`；
     - **二分类 Log-Loss（`L2_TreeBoost`）**：以半对数几率 $F(x) = \frac{1}{2}\ln\frac{p(x)}{1-p(x)}$ 及 $y \in \{-1, +1\}$ 建模时，$\tilde{y}_i = \frac{2y_i}{1+\exp(2y_i F_{m-1}(x_i))}$，由于对数损失无闭式解析解，Friedman 用**单步牛顿-拉夫逊近似（Newton-Raphson）**得到叶权 `[Doc02-Friedman2001, p.11–13, Eq. 34, Alg. 5]`：
       $$\gamma_{jm} = \frac{\sum_{x_i \in R_{jm}} \tilde{y}_i}{\sum_{x_i \in R_{jm}} |\tilde{y}_i|(2 - |\tilde{y}_i|)}$$
       （验证注：若改用 XGBoost/LightGBM 的标准全对数几率 $F_{\text{full}} = \ln\frac{p}{1-p}$ 与 $y\in\{0,1\}$，则 $g_i = p_i - y_i$、$h_i = p_i(1-p_i)$，无正则时 $w_j^* = -\frac{\sum g_i}{\sum h_i} = 2\gamma_{jm}$，两者在概率空间 $p = \sigma(F_{\text{full}}) = \sigma(2F_{\text{half}})$ 上严格恒等！）

### 5.2 学习率收缩（Shrinkage $\nu$）、慢学正则化与迭代次数 $M$ 的过拟合定律

- **收缩更新方程与“增量收缩”的本质** `[数学定理/算法定义]` `[Doc02-Friedman2001, p.13–15, Eq. 36–38]` `[Doc01-ISLP, book p.348–349 / PDF p.355–356, Alg. 8.2]`：
  $$F_m(x) = F_{m-1}(x) + \nu \cdot \sum_{j=1}^{J} \gamma_{jm} \mathbb{I}(x \in R_{jm}), \qquad 0 < \nu \le 1$$
  - **为什么不是最后统一乘系数，而是每一步增量收缩（Incremental Shrinkage）？** `[Doc02-Friedman2001, p.14–15, Eq. 38]`：若令 $\nu$ 很小（如 `0.01–0.1`），当前轮仅修正一小步残差，迫使后续 $M$ 轮树重新审视尚未消除的误差并引入**更多样化、更平滑的分裂特征组合**；这等价于高维特征空间中的连续路径正则化（类比 Lasso / Stagewise 路径），绝不能用最终全局缩放替代！
  - **过拟合警告（Boosting vs Bagging 的本质对立）** `[实证统计规律]` `[Doc01-ISLP, book p.349 / PDF p.356]`：Boosting 是串行纠错机制，**迭代轮数 $M$ 过大会不断拟合残差里的纯噪声 $\epsilon$ 导致严重过拟合**（尤其当 $\nu$ 较大或单树过深时），必须依赖交叉验证或独立验证集早停（Early Stopping）选取 $M$。
  - **步长过大的数值震荡发散边界** `[数学定理/算法定义]`：对于 L2 回归树，当单棵树完美拟合残差时，一轮更新后的新残差为 $(1 - \nu) r_0$，新 MSE 为 $(1-\nu)^2 \text{MSE}_0$。当 $1 < \nu < 2$ 时出现**过冲震荡**（残差符号反复翻转），当 $\nu \ge 2$ 时误差**严格不降反增甚至指数发散**（如 $\nu = 2.1 \implies (1-2.1)^2 = 1.21 \times \text{MSE}_0$）。

- **Friedman (2001) Table 1 收缩率 $\nu$ 硬核实证基准** `[实证统计规律]` `[Doc02-Friedman2001, p.13–14, Table 1]`（10 维模拟数据集，回归 $N=1000$、分类 $N=2000$）：

| 收缩率 $\nu$ | `LS_TreeBoost` 测试绝对误差（最优轮数 $M^*$） | `LAD_TreeBoost` 测试绝对误差（$M^*$） | `L2_TreeBoost` 测试 Deviance（$M^*$） | `L2_TreeBoost` 测试 0-1 错误率（$M^*$） |
| :---: | :---: | :---: | :---: | :---: |
| **`1.00`** | 0.48（$M^*=10$） | 0.57（$M^*=18$） | 0.60（$M^*=20$） | 0.130（$M^*=436$） |
| **`0.50`** | 0.41（$M^*=26$） | 0.44（$M^*=19$） | 0.52（$M^*=34$） | 0.120（$M^*=354$） |
| **`0.25`** | 0.35（$M^*=45$） | 0.38（$M^*=109$） | 0.47（$M^*=90$） | 0.111（$M^*=642$） |
| **`0.125`** | 0.32（$M^*=153$） | 0.35（$M^*=190$） | 0.45（$M^*=134$） | 0.107（$M^*=845$） |
| **`0.06`** | 0.32（$M^*=313$） | 0.35（$M^*=299$） | 0.44（$M^*=346$） | 0.106（$M^*=1000^+$） |
| **`0.03`** | 0.32（$M^*=630$） | 0.35（$M^*=616$） | 0.44（$M^*=704$） | 0.106（$M^*=1000^+$） |

  - **两条震撼洞察**：
    1. **$\nu \le 0.1$ 带来断崖级精度提升与边际递减**：将 $\nu$ 从 `1.0` 降至 `0.125`，三类任务的测试误差大幅暴跌 **25%–39%**；继续把 $\nu$ 从 `0.125` 压到 `0.03`，误差几乎不再下降，只是最优树数 $M^*$ 成反比暴涨约 4 倍（$\nu \cdot M^* \approx \text{const}$）`[Doc02-Friedman2001, p.14]`。
    2. **Deviance（概率校准）与 0-1 错误率剧烈背离**（直接衔接 Module 10！）：在 $\nu=1.0$ 时，对数似然 Deviance 在 **`M=20`** 就已触底并开始过拟合恶化，但 0-1 分类错误率一直持续下降到 **`M=436`**！这证明**“分类准确率还在涨”完全不代表输出概率没有严重失准** `[Doc02-Friedman2001, p.13–14]`。

### 5.3 树叶数 $J$ 与特征交互阶数（ANOVA 展开定理）及随机子采样

- **ANOVA 交互阶数上界定理** `[数学定理/算法定义]` `[Doc02-Friedman2001, p.21–24, Eq. 42–43, Fig. 6]` `[Doc01-ISLP, book p.349 / PDF p.356]`：
  任意多变量目标函数可做广义方差分析（ANOVA）分解：
  $$F(x) = \sum_j f_j(x_j) + \sum_{j,k} f_{jk}(x_j, x_k) + \sum_{j,k,l} f_{jkl}(x_j, x_k, x_l) + \dots$$
  一棵具有 $J$ 个终叶节点（或最大深度 $d$）的决策树，其能够表达的**最高特征交互阶数严格受限于 $\min(J-1, p)$**（对于深度 $d$ 的树，每条路径最多切分 $d$ 个特征，交互阶数 $\le d$）：
  - **$J = 2$（单次分裂树桩，stump）**：**严格零交互**，只能拟合纯主效应加性模型 $\sum_j f_j(x_j)$；
  - **$J = 3$**：最多捕获二阶交互；
  - **实证最佳甜点** `[实证统计规律]` `[Doc02-Friedman2001, p.22–23, Fig. 6]`：在含低阶与高阶混合交互的 100 组随机函数仿真中，$J=2$ 因缺失交互误差偏高 **`+23.2%`**；而 **$J=6$（`+2.4%`）与 $J=11$（`+2.2%`）** 几乎全面通吃；继续增大至 $J=21$ 反而因过多虚假高阶交互使误差反弹至 `+3.7%`。Friedman 指出真实世界多数表格数据的有效交互阶数极少超过 2–3 阶，因此实践中 $4 \le J \le 8$（对应中等深度/叶数）往往是经典稳健区间 `[工程调参经验法则]` `[Doc02-Friedman2001, p.23–24]`。
- **随机梯度提升（Stochastic Gradient Boosting / 子采样）**：每轮仅随机无放回抽取一定比例的样本（以及随机特征子集）来拟合当轮弱树，既加速训练，又像 Bagging 一样为每步引入去相关扰动以削减方差（在 LightGBM 中对应 `bagging_fraction` + `bagging_freq` 与 `feature_fraction`，见 Module 7）`[Doc03-XGBoost, p.3]` `[Doc08-LGBM-Tuning, L167–L177]`。

---

## Module 6：XGBoost 与 LightGBM 的算法突破——二阶泰勒展开、直方图分桶、GOSS、EFB 与 Leaf-wise

### 6.1 XGBoost 的二阶正则化目标、最优叶权与分裂增益闭式解

- **带显式结构正则化的目标函数** `[数学定理/算法定义]` `[Doc03-XGBoost, p.2, Eq. 1–2]`：
  $$\mathcal{L}^{(t)} = \sum_{i=1}^{n} l\big(y_i, \hat{y}_i^{(t-1)} + f_t(x_i)\big) + \Omega(f_t), \qquad \Omega(f) = \gamma T + \frac{1}{2}\lambda \sum_{j=1}^{T} w_j^2$$
  其中 $T$ 为叶节点总数，$w_j$ 为第 $j$ 个叶节点的输出权重，$\gamma \ge 0$ 是新增一片叶子的复杂度硬门槛，$\lambda \ge 0$ 是叶子权重的 L2 正则化系数（将大叶权向 0 收缩，防止小样本孤立叶爆炸）。
- **二阶泰勒展开与精确最优解（勘误修正版）** `[数学定理/算法定义]` `[Doc03-XGBoost, p.2–3, Eq. 3–7]`：
  定义每个样本的一阶梯度与二阶海森（曲率）：
  $$g_i = \partial_{\hat{y}^{(t-1)}} l(y_i, \hat{y}_i^{(t-1)}), \qquad h_i = \partial^2_{\hat{y}^{(t-1)}} l(y_i, \hat{y}_i^{(t-1)})$$
  去掉常数项 $l(y_i, \hat{y}_i^{(t-1)})$，二阶泰勒近似目标为：
  $$\tilde{\mathcal{L}}^{(t)} = \sum_{i=1}^{n} \left[ g_i f_t(x_i) + \frac{1}{2} h_i f_t^2(x_i) \right] + \gamma T + \frac{1}{2}\lambda \sum_{j=1}^{T} w_j^2 = \sum_{j=1}^{T} \left[ G_j w_j + \frac{1}{2}(H_j + \lambda) w_j^2 \right] + \gamma T$$
  其中 $G_j = \sum_{i \in I_j} g_i$，$H_j = \sum_{i \in I_j} h_i$（$I_j$ 为落入叶 $j$ 的样本集合）。
  > **配方物理直觉（修正原论文 p.4 正负号笔误）**：上述目标等价于以 $h_i$ 为样本权重、以 **$-g_i/h_i$** 为牛顿伪目标的加权岭回归 $\sum_i \frac{1}{2} h_i (f_t(x_i) + g_i/h_i)^2 + \Omega(f_t)$！相比 Friedman (2001) 仅在叶权阶段用牛顿步、而建树分裂仍用一阶 MSE，**XGBoost 与 LightGBM 将二阶曲率 $h_i$ 与正则项 $(\lambda, \gamma)$ 直接贯通到了每一次切分打分之中！**

  对每个叶节点权重 $w_j$ 求偏导置零（要求 $H_j + \lambda > 0$，即局部严格凸性条件），立得三大核心闭式公式：
  1. **最优叶权（Optimal Leaf Weight）**：
     $$w_j^* = -\frac{G_j}{H_j + \lambda}$$
  2. **树结构打分（Structure Score / 最优目标值，越小越好）**：
     $$\tilde{\mathcal{L}}^{(t)}(q) = -\frac{1}{2} \sum_{j=1}^{T} \frac{G_j^2}{H_j + \lambda} + \gamma T$$
  3. **节点分裂增益（Split Gain，严格等价于 $\tilde{\mathcal{L}}_{\text{parent}} - \tilde{\mathcal{L}}_{\text{children}}$）**：
     $$\mathcal{L}_{\text{split}} = \frac{1}{2}\left[\frac{G_L^2}{H_L + \lambda} + \frac{G_R^2}{H_R + \lambda} - \frac{(G_L + G_R)^2}{H_L + H_R + \lambda}\right] - \gamma$$
  - **失效边界**：上述解析式严格要求目标损失函数二阶可微且 $h_i > 0$（局部凸）。对于 **L1 损失**，二阶导数几乎处处为 0，标准二阶公式分母坍缩，必须改用恒定 Hessian 代理 $h_i = 1$ 配合叶内加权中位数更新 `[Doc02-Friedman2001, p.8–9]`；若用户自定义非凸损失导致 $H_j + \lambda \le 0$，最优解发散为无穷大，牛顿步完全失效！

- **XGBoost 的三大系统工程创新** `[数学定理/算法定义]` `[实证统计规律]` `[Doc03-XGBoost, p.3–9, Alg. 2–3, Eq. 8–9, Table 3–4]`：
  1. **加权分位数草图（Weighted Quantile Sketch）**：以二阶导 $h_i$ 为权重构造近似分位点候选集（$\epsilon$-近似秩函数 $r_k(z)$），支持分布式 Merge/Prune 且具备理论误差界（Appendix A Thm. A.1–A.2）；
  2. **稀疏感知默认方向（Sparsity-Aware Split Finding, Alg. 3）**：仅遍历非缺失/非零条目，分别尝试把全部缺失值归入左叶或右叶以自动学出最优默认分支，在 Allstate 稀疏数据集上提速 **超过 50 倍** `[Doc03-XGBoost, p.5, Fig. 4]`；
  3. **列块预排序与缓存感知访问（Column Block + Cache-Aware）**：以压缩稀疏列（CSC）预排序存储，设置块大小 $B = 2^{16} = 65{,}536$ 使梯度统计量刚好驻留 CPU 缓存避免缓存抖动 `[Doc03-XGBoost, p.6–7]`。

### 6.2 LightGBM 四大算法革命：直方图、GOSS、EFB 与 Leaf-wise

面对海量样本与高维特征，传统预排序算法（Pre-sorted Exact）单次找分裂必须扫描全部样本与全部特征，耗时与内存均为 $O(\#\text{data} \times \#\text{features})$。LightGBM 通过四项协同突破实现数量级加速 `[数学定理/算法定义]` `[Doc04-LightGBM, p.1–8]` `[Doc06-LGBM-Feat, L18–L71]`：

#### 突破 1：直方图分桶（Histogram-based Algorithm）+ 直方图作差加速（Histogram Subtraction）
- **机制** `[数学定理/算法定义]` `[Doc04-LightGBM, p.2–3, Alg. 1]` `[Doc06-LGBM-Feat, L18–L39]`：
  训练前将每个连续特征离散化为最多 `max_bin`（默认 `255`，仅占 **`uint8_t` 1 字节**，相比预排序省内存约 **8 倍**！）个离散桶；建树时不再排序，只需遍历节点内样本把 $(g_i, h_i)$ 累加到对应桶中（构建耗时 $O(\#\text{data} \cdot \#\text{features})$），再扫描至多 `255` 个桶找最优切分点（分裂搜索耗时骤降至 $O(\#\text{bins} \cdot \#\text{features})$）。
- **直方图作差恒等式**：任意兄弟子节点的直方图严格等于父节点减去另一个子节点：
  $$H_{\text{sibling}} = H_{\text{parent}} - H_{\text{child}}$$
  因此每次分裂只需扫描**样本数较少的那个子节点**构造直方图，另一侧用 $O(\#\text{bins})$ 减法瞬间得出，计算量直接再砍半（$\sim 2\times$ 提速）`[Doc06-LGBM-Feat, L27–L31]`！
- **意外正则化红利**：离散分桶天然滤除了连续特征的微小浮点噪声，起到类似正则化的效果，往往能提升泛化精度 `[Doc06-LGBM-Feat, L38–L39]`。

#### 突破 2：基于梯度的单边采样（GOSS, Gradient-based One-Side Sampling）
- **核心直觉** `[数学定理/算法定义]` `[Doc04-LightGBM, p.3–5, Alg. 2, Eq. 1–2, Thm. 3.2]`：
  样本梯度绝对值 $|g_i|$ 越大，说明当前模型对该样本拟合越差（信息增益贡献越大）；梯度极小的样本已经学得很好。但若粗暴丢弃全部小梯度样本，会严重扭曲数据分布！
- **精确算法与无偏重加权公式（修正原论文 p.4 抽样基数矛盾）**：
  1. 按 $|g_i|$ 降序排列全量样本（共 $n$ 个），无损保留前 $a \times 100\%$ 大梯度样本集合 $A$（$|A| = a \cdot n$）；
  2. 从剩余小梯度样本集 $A^c$（$|A^c| = (1-a)n$）中**均匀随机抽取 $b \cdot n$ 个样本**组成集合 $B$（要求 $a + b \le 1$，对应 LightGBM 参数 `data_sample_strategy=goss` 下的 `top_rate = a`、`other_rate = b` `[Doc07-LGBM-Params, L194–L202, L545–L555]`）；
  3. 计算分裂方差增益（L2 情形简化版）时，将集合 $B$ 的梯度和乘以放大系数 **$\frac{1-a}{b}$** 以维持梯度总和无偏：
     $$\tilde{V}_j(d) = \frac{1}{n}\left(\frac{\left(\sum_{x_i \in A_l} g_i + \frac{1-a}{b}\sum_{x_i \in B_l} g_i\right)^2}{n_l^j(d)} + \frac{\left(\sum_{x_i \in A_r} g_i + \frac{1-a}{b}\sum_{x_i \in B_r} g_i\right)^2}{n_r^j(d)}\right)$$
- **渐近理论保障（Theorem 3.2）** `[数学定理/算法定义]` `[Doc04-LightGBM, p.4–5, Eq. 2]`：
  GOSS 估计误差 $\mathcal{E}(d) = |\tilde{V}_j(d) - V_j(d)|$ 以至少 $1-\delta$ 概率按 **$O(1/\sqrt{n})$** 速率收敛至 0（修正原文笔误 $O(\sqrt{n})$）；数据量 $n$ 越大，GOSS 与全量精确增益越无缝贴合；且相比纯随机子采样（SGB），GOSS 在大梯度集中区域误差更低，同时还带有轻微随机正则化效应。
  - **失效边界**：当样本量 $n$ 很小（如数千行小样本金融/医疗表）或噪声极强导致大梯度几乎全是离群噪声点时，GOSS 反而会放大噪声点的分裂主导权，此时常规全量或稳健 bagging 往往更优。

#### 突破 3：互斥特征捆绑（EFB, Exclusive Feature Bundling）
- **核心直觉** `[数学定理/算法定义]` `[Doc04-LightGBM, p.5–7, Thm. 4.1, Alg. 3–4]` `[Doc07-LGBM-Params, L851–L855]`：
  高维稀疏数据（如 One-Hot 编码特征）中大量特征几乎**从不同时取非零值**（互斥）。将这些互斥特征安全地打包为单个复合特征（Bundle），可将建树复杂度从 $O(\#\text{data} \cdot \#\text{features})$ 压缩至 $O(\#\text{data} \cdot \#\text{bundles})$（其中 $\#\text{bundles} \ll \#\text{features}$）。
- **两步算法**：
  1. **贪心捆绑（Alg. 3）**：证明最优最小分束严格归约为 **NP-Hard 图着色问题**（Thm. 4.1）；工程上按特征非零度降序贪心合并，允许单个 Bundle 内至多存在极小比例（如冲突率 $\gamma \le 0.0001$）的非零冲突（误差界极小，提速巨大）。
  2. **偏置合并（Merge Exclusive Features, Alg. 4）**：为同 Bundle 内的各原始特征分配**互不重叠的分桶偏移量（Offset）**，例如特征 A 占桶 `[0, 10)`，特征 B 占 `[0, 20)`，给 B 加上偏置 `+10` 后合并入 `[0, 30)`，确保同一桶绝不混淆原特征身份！

#### 突破 4：Leaf-wise（Best-first）最优叶生长策略 & 类别特征 Fisher 最优二分
- **Leaf-wise vs Level-wise（Depth-wise）** `[数学定理/算法定义]` `[Doc06-LGBM-Feat, L44–L60]` `[Doc08-LGBM-Tuning, L16–L39]`：
  - **Level-wise（如传统 XGBoost 默认）**：按层同步分裂所有叶节点，树结构对称均衡，缺点是会把大量算力浪费在分裂增益微弱的节点上；
  - **Leaf-wise（LightGBM 默认）**：在当前全部待分裂叶节点中，**永远挑出那一片分裂后损失下降最大（$\max \Delta \mathcal{L}$）的叶子单独一分为二**。
  - **核心权衡**：在**相同叶节点数**约束下，Leaf-wise 必能获得比 Level-wise **更低的训练损失**（收敛更快、拟合复杂局部模式能力更强）；但代价是容易在局部长出**极深的非对称长枝**，在**小样本或低信噪比数据上极易发生灾难性过拟合**——因此必须用 `max_depth` 与 `min_data_in_leaf` 严加约束 `[Doc06-LGBM-Feat, L55–L60]`！
- **原生类别特征 $O(k \log k)$ 最优二分（无需 One-Hot！）** `[数学定理/算法定义]` `[Doc06-LGBM-Feat, L67–L71]`：
  将含 $k$ 个取值的类别特征划分为 2 个子集共有 $2^{k-1} - 1$ 种指数级组合；LightGBM 应用 **Fisher (1958)** 定理，在每次分裂时直接将 $k$ 个类别按各自统计量 **`sum_gradient / (sum_hessian + cat_l2)`**（带平滑项 `cat_smooth`）升序排序，再把排序后的类别当作有序连续轴线性扫描切分，仅用 **$O(k \log k)$** 即可求得回归/二分类严格最优子集划分（官方文档称相比 One-Hot 可提速至多 **8 倍**，且避免 One-Hot 造成的极度不平衡深树）！

- **LightGBM 论文实证加速与精度标杆** `[实证统计规律]` `[Doc04-LightGBM, p.7–8, Table 2–4]`：
  在 Allstate（10M 行）、Flight Delay、Higgs（10.5M 行）、KDD10/12（高维稀疏）、LETOR（排序）五大基准上：
  - LightGBM 相比 `xgb_exa` 实现最高 **15–21 倍** 提速，且测试 AUC/NDCG 基本持平或更优（例如 Higgs AUC：`LightGBM 0.845` vs `xgb_his 0.845`，耗时 `107s` vs `774s`；Allstate AUC：`0.609` 持平，耗时 `116s` vs `xgb_exa 2376s`）；
  - **消融实验（Table 4）**：在同等总抽样率 `0.10–0.40` 下，**GOSS 在所有抽样率下严格全面击败纯随机子采样（SGB）**！

---

## Module 7：低信噪比小样本里的过拟合核爆与 LightGBM 保命旋钮

### 7.1 为什么低信噪比 + 小样本 + Leaf-wise 会瞬间“核爆”？

- **高维低信噪比小样本过拟合机理** `[实证统计规律]` `[Doc01-ISLP, book p.264–267 / PDF p.272–275, Fig. 6.23–6.24]` `[Doc06-LGBM-Feat, L56]`：
  1. 当信噪比 $\text{SNR} = \mathrm{Var}(f(X)) / \mathrm{Var}(\epsilon)$ 很低（如金融日度收益、小样本临床预后）且特征数 $p$ 相对样本量 $n$ 较大时，纯噪声特征仅凭随机巧合也能与训练集残差产生可观伪相关（ISLP Fig. 6.24 证明随着无关噪声特征数上升，训练 $R^2$ 虚假飙升至近 `1.0` 而独立测试 MSE 呈指数级崩溃）；
  2. 叠加 LightGBM 的 **Leaf-wise** 策略与默认 **`num_leaves = 31, max_depth = -1, lambda_l2 = 0.0, min_gain_to_split = 0.0`**，算法会不断追逐噪声残差最大的孤立样本群，在单棵树内长出长达十几层的“针刺长枝”，把 20 个随机涨跌的样本精确切进专属叶子，导致训练损失迅速归零而样本外测试误差剧烈反弹 `[Doc06-LGBM-Feat, L56]` `[Doc08-LGBM-Tuning, L16–L39]`！

### 7.2 LightGBM 官方保命参数精确规格矩阵（直接核对源码 `Parameters.rst`）

以下每一个参数名称、默认值、类型约束、数学机制与隐藏陷阱均 100% 核对自 `[Doc07-LGBM-Params]` 与 `[Doc08-LGBM-Tuning]`：

| 参数名（官方规范） | 默认值 & 约束 | 知识性质 & 原文锚点 | 精确数学/算法机制 | 防过拟合调节方向 & 必踩陷阱警告 |
| :--- | :--- | :--- | :--- | :--- |
| **`num_leaves`** | `31` (`1 < x <= 131072`) | `[数学定理/算法定义]` `[Doc07-LGBM-Params, L230–L232]` | 单棵树最大叶节点数，控制 Leaf-wise 树模型复杂度的**第一核心旋钮** | **调小**（小样本/低 SNR 常降至 `7–15`）；**铁律**：设了 `max_depth=d` 时必须令 `num_leaves` **严格小于 $2^d$**（如 `max_depth=7` 满树为 $2^7=128$ 叶，官方推荐调至 `70–80` 而非逼近满叶 `[Doc08-LGBM-Tuning, L25–L32]`） |
| **`max_depth`** | `-1`（无限制） | `[数学定理/算法定义]` `[Doc07-LGBM-Params, L351–L355]` | 硬限制单棵树最大深度，防止 Leaf-wise 长出极端不平衡深枝 | 小数据时**显式设为 `3–6`**；**重要澄清**：限制 `max_depth` 后树依然按 **Leaf-wise** 生长，不会退化为 Level-wise `[Doc07-LGBM-Params, L354]` |
| **`min_data_in_leaf`**（别名 `min_child_samples`） | `20` (`>= 0`) | `[数学定理/算法定义]` `[Doc07-LGBM-Params, L357–L361]` | 每片叶子最少样本数阈值，决定单叶估计的方差下限 | **调大**（大数据集设数百~数千，低 SNR 金融表常设 `50–200`）；**隐藏陷阱**：官方文档明示这是**基于 Hessian 的近似约束**，因此实际叶样本数偶尔会略小于设定值 `[Doc07-LGBM-Params, L361]`；且用同一 `Dataset` 网格搜索此参数时必须设 `feature_pre_filter=false` `[L867–L873]`！ |
| **`min_sum_hessian_in_leaf`**（别名 `min_child_weight`） | `1e-3` (`>= 0.0`) | `[数学定理/算法定义]` `[Doc07-LGBM-Params, L363–L365]` | 叶节点内二阶导之和 $H_j = \sum_{i\in I_j} h_i$ 的硬下限 | **调大**（如 `1.0–20.0`）。物理含义：MSE 下 $h_i=1$ 故等于样本数；**二分类 Log-Loss 下 $h_i = p_i(1-p_i)$**，当叶内概率接近 `0.01` 或 `0.99` 时 $h_i \approx 0.01$，提高此值能精准阻止极端概率叶子继续切分产生爆炸对数几率！ |
| **`lambda_l2`**（`reg_lambda`） & **`lambda_l1`**（`reg_alpha`） | 均默认 `0.0` (`>= 0.0`) | `[数学定理/算法定义]` `[Doc07-LGBM-Params, L489–L495]` | L2 直接进入叶权分母 $w_j^* = -G_j/(H_j+\lambda_2)$ 平滑收缩叶权；L1 对 $G_j$ 施加软阈值截断产生稀疏零叶权 | **显著调大 `lambda_l2`**（如 `1.0–50.0`）是低 SNR 场景性价比最高的防过拟合手段之一，对小样本叶（$H_j$ 小）自动施加更强收缩，对大样本叶影响甚微！ |
| **`min_gain_to_split`**（`min_split_gain`） | `0.0` (`>= 0.0`) | `[数学定理/算法定义]` `[Doc07-LGBM-Params, L501–L503]` | 对应 XGBoost 的 $\gamma$：只有分裂增益 $\Delta\mathcal{L} > \gamma$ 才允许切分 | **调大**（如 `0.01–1.0`，视损失量级定）以一刀切掉纯噪声微弱分裂 |
| **`learning_rate`** & **`num_iterations`** | `0.1` (`>0`) & `100` (`>=0`) | `[数学定理/算法定义]` `[Doc07-LGBM-Params, L218–L228]` | 每棵树贡献缩放 $\nu$ 与总轮数 $M$ | **联动铁律**：配对“**小 `learning_rate`（如 `0.01–0.05`）+ 大 `num_iterations` + 独立验证集 `early_stopping_round`**” `[Doc08-LGBM-Tuning, L191–L197]` |
| **`feature_fraction`**（`colsample_bytree`） & **`feature_fraction_bynode`** | 均默认 `1.0` (`(0, 1]`) | `[数学定理/算法定义]` `[Doc07-LGBM-Params, L427–L443]` | 前者**每棵树开始前**随机选子集特征（可加速训练）；后者**每个节点分裂前**再抽一次特征（不加速）；两者生效为**乘法叠加** | 设为 `0.5–0.8` 打破强特征垄断、降低树间相关性（继承随机森林去相关原理） |
| **`bagging_fraction`**（`subsample`） & **`bagging_freq`** | `1.0` & `0` | `[数学定理/算法定义]` `[Doc07-LGBM-Params, L194–L199, L367–L387]` | 每隔 `bagging_freq` 轮执行一次**无放回（without replacement）**随机样本子采样 | **高频致命误区**：(1) 必须**同时设置** `bagging_freq >= 1` 与 `bagging_fraction < 1.0` 才生效，只设比例不设频次等于没开！`[L198, Doc08 L175]`；(2) LightGBM 的 bagging 是**无放回子采样**，非经典有放回 Bootstrap！ |
| **`path_smooth`** | `0.0` (`>= 0.0`) | `[数学定理/算法定义]` `[Doc07-LGBM-Params, L667–L679]` | 沿树路径将小样本叶权 $w_{\text{leaf}}$ 向父节点权重 $w_{\text{parent}}$ 贝叶斯收缩：$w_{\text{smooth}} = \frac{n w_{\text{leaf}} + s w_{\text{parent}}}{n + s}$ | 专治不平衡深枝小叶过拟合；**硬约束**：必须设 `min_data_in_leaf >= 2` 才可启用 `[Doc07-LGBM-Params, L675]` |
| **`max_bin`** | `255` (`> 1`) | `[数学定理/算法定义]` `[Doc07-LGBM-Params, L813–L825]` | 连续特征直方图最大分桶数 | **调小**（如 `63` 或 `127`）增强粗化正则化抗过拟合；调大（如 `511`）提精度但易过拟合且增内存 `[Doc08-LGBM-Tuning, L193, L204]` |
| **`extra_trees`** | `false` | `[数学定理/算法定义]` `[Doc07-LGBM-Params, L449–L461]` | 极端随机化切分：对每个特征仅随机采样 1 个切分阈值而非搜索全桶最优阈值 | 设为 `true` 可显著抑制高方差过拟合（尤其在低 SNR 表格中），同时大幅提速 |
| **`cat_smooth`** & **`cat_l2`** | 均默认 `10.0` (`>= 0.0`) | `[数学定理/算法定义]` `[Doc07-LGBM-Params, L571–L581]` | 类别特征排序打分平滑项，防止稀少类别凭极少数样本霸占极端排序位置 | 高基数稀少类别过拟合时**调大 `cat_smooth`**（如 `20–100`） |

### 7.3 官方防过拟合十条联动策略总结 `[工程调参经验法则]` `[Doc08-LGBM-Tuning, L199–L220]`
官方 `Parameters-Tuning.rst` 总结的过拟合救援清单可归纳为四道防线：
1. **压住单树容量（最优先）**：调小 `num_leaves`、显式限制 `max_depth`、调大 `min_data_in_leaf` 与 `min_sum_hessian_in_leaf`；
2. **施加权重与分裂惩罚**：调大 `lambda_l2` / `lambda_l1`、`min_gain_to_split`、`path_smooth`；
3. **注入随机性与粗化分桶**：启用 `feature_fraction < 1.0`、联合启用 `bagging_fraction < 1.0` + `bagging_freq > 0`、调小 `max_bin`、尝试 `extra_trees=true` 或 `boosting=dart`；
4. **治本之道与慢学早停**：增加真实有效训练样本量，并用小 `learning_rate` 配合严格无泄露验证集做早停。

---

## Module 8：交叉验证、时间序列防泄露与样本外评估

### 8.1 经典交叉验证的偏差-方差权衡与 i.i.d. 隐藏前提

- **三大传统验证法的精确对比** `[数学定理/算法定义]` `[实证统计规律]` `[Doc01-ISLP, book p.198–208 / PDF p.206–216, §5.1.1–5.1.4]`：
  1. **单次验证集法（Validation Set Approach）**：随机 50/50 划分。两大缺陷：(a) 估计值对具体哪一半入训极度敏感（**高方差**，ISLP Fig. 5.2 展示 10 次随机切分绘出 10 条完全不同高度的测试误差曲线）；(b) 仅用一半数据训练，故系统性**高估**全量数据模型的测试误差（正偏差）。
  2. **留一法交叉验证（LOOCV，$K=n$）**：每次留 1 条验证、用 $n-1$ 条训练。
     - **线性回归/多项式专属捷径公式** `[数学定理/算法定义]` `[Doc01-ISLP, book p.204 / PDF p.212, Eq. 5.2]`：
       $$\mathrm{CV}_{(n)} = \frac{1}{n} \sum_{i=1}^{n} \left(\frac{y_i - \hat{y}_i}{1 - h_i}\right)^2$$
       其中 $h_i$ 为帽子矩阵对角杠杆值（注意：**该公式仅适用于最小二乘线性/多项式回归，对决策树/GBDT 不成立！**）。
     - **惊人的反直觉结论——为什么 LOOCV 反而比 10-Fold 方差更高？** `[实证统计规律]` `[Doc01-ISLP, book p.206–207 / PDF p.214–215]`：LOOCV 虽接近无偏（每折用 $n-1$ 样本），但任意两折训练集共享高达 **$n-2$** 个完全相同的样本，导致 $n$ 个拟合模型高度正相关！由 Module 4 同理可知，**对高度正相关随机变量取平均的方差，显著高于对相关性较低的 5–10 折模型取平均的方差**！
  3. **$K$-Fold 交叉验证（$K=5$ 或 $K=10$ 的黄金平衡点）** `[实证统计规律]` `[Doc01-ISLP, book p.205–207 / PDF p.213–215]`：在计算开销、训练集规模偏差与折间相关性方差之间达到最佳折中，是独立同分布（i.i.d.）表格数据的标准评估方案。
  - **统计陷阱警示（`ShuffleSplit` 不可直接求标准误）** `[数学定理/算法定义]` `[Doc01-ISLP, book p.220 / PDF p.228]`：多次重复随机划分（`ShuffleSplit`）产生的测试集彼此高度重叠，直接对各次得分取标准差会**严重低估真实不确定性**！

### 8.2 三类致命数据泄露（Data Leakage）的原典证据与铁律

1. **泄露类型一：预处理、特征缩放与特征筛选放在 CV 循环之外（The Wrong Way）** `[数学定理/算法定义]` `[Doc01-ISLP, book p.267–268, 207 / PDF p.275–276, 215, §6.5.1, §4.7.6]`：
   - 若先在全量数据上做特征筛选（如挑出与 $Y$ 相关性最高的 Top 100 特征）、目标编码、标准化或主成分分析，再做 $K$-Fold CV，则验证折的标签信息已提前渗透进了特征集合。哪怕 $Y$ 是纯独立白噪声，此错误流程也会跑出看似极优的虚假 CV 分数！
   - **唯一铁律**：一切依赖标签或样本统计量的步骤（归一化、缺失填充、目标编码、特征筛选、超参早停）**必须严格嵌套在每一折训练集内部独立拟合（`fit_transform` on train fold, `transform` only on val fold）**。
   - **工业级反泄露标杆** `[实证统计规律]` `[Doc03-XGBoost, p.8, Sec. 6.1]`：XGBoost 论文在 Criteo 17 亿点击日志实验中，严格用**前 10 天**计算 CTR 历史点击率统计特征，仅在**后 10 天**上训练模型，坚决杜绝同日/未来点击率泄露回特征！

2. **泄露类型二：用测试集做早停（Early Stopping）与多重试错数据窥探（Data Snooping）** `[数学定理/算法定义]` `[Doc01-ISLP, book p.421, 560–566, 585–587 / PDF p.428, 566–572, 591–593, Ch.10 & Ch.13]`：
   - **测试集早停泄露** `[Doc01-ISLP, book p.421 / PDF p.428]`：ISLP Ch.10 明确警告——绝不能看着测试集曲线在最低点停训并把该点误差当作真实泛化误差！必须切出**独立验证集**做早停/调参，把最终锁定模型送到从未碰过的**测试集（Holdout）**做一次性验收。
   - **多重检验与幸存者假象（Ch.13 1,024 封股票骗局定理）** `[数学定理/算法定义]` `[Doc01-ISLP, book p.560–566 / PDF p.566–572]`：若在零真实信号（全域原假设 $H_{0j}$ 全为真）的 $m$ 组独立策略/特征/超参组合中各做显著性水平 $\alpha$ 的检验，至少出现 1 次假阳性（FWER）的概率为：
     $$\mathrm{FWER}(\alpha, m) = 1 - (1 - \alpha)^m$$
     当 $\alpha=0.05, m=100$ 时，**必出“虚假神模型”的概率高达 `99.41%`**！ISLP 举例：即便 100 位基金经理全靠抛硬币毫无能力，从中事后挑出样本内表现最好的前 10 名并在同一份数据上算 $p$ 值，这 10 人也会显得“统计极显著”，但下一期样本外收益立刻均值回归归零 `[Doc01-ISLP, book p.585–587 / PDF p.591–593]`！

3. **泄露类型三：时间序列自相关下滥用随机 K-Fold（Look-Ahead Leakage）** `[数学定理/算法定义]` `[实证统计规律]` `[Doc01-ISLP, book p.94–96, 159–161, 427–431 / PDF p.104–106, 168–170, 434–438]`：
   - **自相关（Tracking）与方差坍缩定理** `[Doc01-ISLP, book p.94–96 / PDF p.104–106, Fig. 3.10]`：时间序列残差普遍存在正自相关（邻近时刻误差高度同号“粘连”）。ISLP Ch.3 给出极具杀伤力的思想实验：若简单把每一条数据复制一遍使样本量翻倍至 $2n$（极端相关 $\rho=1$），标准公式以为样本独立，算出的标准误会凭空缩小为真实的 **$1/\sqrt{2} \approx 0.707$**，导致 95% 置信区间真实覆盖率大幅塌陷！在 `NYSE` 交易量序列中，甚至滞后 **20 天**的自相关系数依然超过 **`0.2`** `[Doc01-ISLP, book p.427–430 / PDF p.434–437]`！
   - **金融真实惨案实证（`Smarket` 与 `NYSE`）** `[实证统计规律]`：
     - **`Smarket`（2001–2005 标普500）** `[Doc01-ISLP, book p.159–161 / PDF p.168–170]`：在同一时段内评估逻辑回归看似有 `52.2%` 胜率；一旦按真实时间严格切分——用 **2001–2004 训练、2005 样本外测试**——准确率立刻掉到 **`48.0%`**（不如抛硬币！）！
     - **`NYSE`（1962–1986）** `[Doc01-ISLP, book p.428–431 / PDF p.435–438]`：严格以 **`1980-01-02`** 作为时间分界线切分训练集与测试集；同时澄清一个关键认知——**在预测测试期 $t$ 日时，使用测试期 $t-1, t-2, \dots, t-L$ 的已发生滞后特征（lagged values）不是泄露**，因为站在 $t$ 日开盘前，$t-1$ 日数据早已真实公布！真正致命的泄露是**用 $t+1$ 日的未来信息（或其训练出的模型权重）去预测 $t$ 日**！
   - **为什么随机 K-Fold 在时间序列上等于“偷看明天的答案”？**：由于 $t-1$、$t$、$t+1$ 高度自相关（且树模型擅长死记局部邻域），随机打乱分折把 $t-1$ 和 $t+1$ 放进训练集、仅把夹在中间的 $t$ 放进验证集，模型实质上在做**前后夹击内插（Interpolation）**而非面向未来的**外推（Forecasting）**，导致验证集 R²/AUC 虚假高得离谱，一旦实盘上线瞬间血亏！

### 8.3 时间序列无泄露评估规程：Walk-Forward + Purge & Embargo 隔离带 `[工程调参经验法则]`

> **来源诚实标注**：本节的 Walk-Forward（扩展/滚动窗口）与 Purge/Embargo（清除重叠标签与禁运隔离带）工程规程，系基于 `[Doc01-ISLP]` 上述时间顺序约束、自相关污染原理与多期预测标签重叠几何结构的直接统计推演，明确标注为 **`[工程调参经验法则]`**（再次声明：未读 *AFML* 原书，不伪造原书引用）。

1. **严格时间前向验证（Walk-Forward Validation）**：
   - **扩展窗口（Expanding Window）**：第 $k$ 折训练集为 $[1, T_k]$，验证集为 $[T_k + g, T_k + g + W_{\text{val}}]$，随 $k$ 推进不断累积更长历史（适合平稳或缓慢演化的规律）；
   - **滚动窗口（Rolling / Sliding Window）**：固定训练集长度 $W_{\text{train}}$，训练集为 $[T_k - W_{\text{train}} + 1, T_k]$，主动丢弃过于久远的旧体制数据（适合存在明显市场风格/分布漂移的场景）。
2. **多期前瞻标签重叠清除（Purging）与序列自相关隔离带（Embargo）**：
   - 设每个样本在时刻 $t$ 的预测标签 $y_t$ 跨越未来 $h$ 个时间步（例如预测未来 $h=5$ 日累计收益 $y_t = \sum_{k=1}^{h} r_{t+k}$，标签结束时刻为 $t+h$）。
   - 若验证集从时刻 $T_{\text{val}}$ 开始，则训练集中所有满足 $t + h > T_{\text{val}}$（即 $t \in [T_{\text{val}} - h + 1, T_{\text{val}} - 1]$）的样本，其标签 $y_t$ 已经**直接包含了验证期内的真实未来回报**！
   - **Purge 规则**：训练截止点必须前移至少 $h$ 步（丢弃任何与验证期存在时间区间重叠的训练样本，若做分段阻断 CV 则验证段之后也要加隔离）；
   - **Embargo 规则**：在已清除直接标签重叠的基础上，额外留出 $e \ge 0$ 步缓冲空白带（总间隔 $\text{gap} = h + e$），进一步切断高阶自相关（如波动率聚集 ACF）通过边界相邻特征向测试期渗透。

---

## Module 9：模型可解释性——特征重要性陷阱（Split vs Gain vs Permutation）与 SHAP 博弈论公理

### 9.1 树模型内置重要性（Split vs Gain）与 PDP 边际陷阱

- **Gain（平方影响力）重要性精确公式** `[数学定理/算法定义]` `[Doc02-Friedman2001, p.24–25, Eq. 44–45]` `[Doc01-ISLP, book p.345–346 / PDF p.352–353, Fig. 8.9]`：
  对于单棵含 $J$ 片叶子的树 $T$，特征 $X_j$ 的平方相对重要性定义为该树内所有**以 $X_j$ 作为分裂变量**的内部节点 $t$ 所带来的误差（RSS / Gini / 二阶分裂增益）下降量 $\hat{i}_t^2$ 之和；在 $M$ 棵树的集成中取平均：
  $$\hat{I}_j^2(T) = \sum_{t=1}^{J-1} \hat{i}_t^2 \cdot \mathbb{I}\big(v(t) = j\big), \qquad \hat{I}_j^2 = \frac{1}{M} \sum_{m=1}^{M} \hat{I}_j^2(T_m)$$
  - **关键细节** `[Doc02-Friedman2001, p.25, Table 2]`：Friedman 强调单节点损失降幅在尺度上是**平方量纲**（$\hat{I}_j^2$），开方取 $\hat{I}_j$ 后与线性系数绝对值 $|a_j|$ 同量纲（Table 2 显示在 10 维线性仿真中，$\hat{I}_j$ 对 10 个特征排序达成 **100% 精确还原**）。
  - **ISLP 实证锚点** `[实证统计规律]` `[Doc01-ISLP, book p.346, 360–361 / PDF p.353, 367–368]`：`Heart` 数据中 `Thal`、`Ca`、`ChestPain` 占据前三位；`Boston` 随机森林中 `lstat`（`0.3687`）与 `rm`（`0.3338`）两者合计贡献超 70% 重要性。
- **Split（分裂次数）vs Gain（分裂增益）的核心分歧** `[数学定理/算法定义]` `[工程调参经验法则]` `[Doc07-LGBM-Params, L719–L723]`：
  LightGBM 通过 `saved_feature_importance_type`（`0`=Split count，`1`=Gain）与 Python API `importance_type='split' | 'gain'` 提供两种内置指标：
  1. **Split Importance 陷阱（高基数连续噪声霸榜）**：因为只统计特征被选中切分的次数，一个拥有几百个不同取值的高基数连续特征（甚至是**纯随机 ID 或白噪声列**），由于可选切分点极多，在深层细碎枝叶上极易靠随机巧合被频繁选中，导致其 Split 次数虚高甚至反超真正决定根部大局的二元强特征！
  2. **Gain Importance 陷阱（训练集内拟合偏差与共线性瓜分）**：Gain 统计的是**训练集上的损失下降**——当模型严重过拟合时，纯噪声高基数特征照样能刷出极高训练 Gain！此外，若两个强信号特征 $X_1, X_2$ 高度共线性，树会在两者间交替切分，导致二者的 Gain 被人为稀释减半。
- **样本外置换重要性（OOS Permutation Importance）** `[工程调参经验法则]`（注：作为对训练集内置重要性的标准模型无关纠偏，明确不伪托未读的 Molnar/AFML）：
  在**未参与训练的验证集**上，固定已训好的模型 $\hat{f}$，随机打乱单个特征 $X_j$ 的列顺序（破坏 $X_j$ 与 $Y$ 的真实映射，同时保持 $X_j$ 边缘分布不变），度量验证损失的增量 $\Delta \mathcal{L}_j^{\text{val}} = \mathcal{L}(\hat{f}(X_{\text{perm}(j)}), y) - \mathcal{L}(\hat{f}(X), y)$。
  - **核心优势**：纯噪声高基数特征即使在训练集上被切了几百次（高 Split、高训练 Gain），打乱它对**样本外验证集**毫无负面影响（甚至略降噪声），其 OOS 置换重要性立刻打回原形（$\approx 0$ 或微负）！
  - **失效边界**：当 $X_1, X_2$ 高度相关时，仅打乱 $X_1$ 会产生**现实中不可能存在的样本外组合**（例如“身高 1.90m 但体重 25kg”），且模型仍可借由未打乱的替代特征 $X_2$ 维持部分预测力，导致共线性特征的重要性被低估。
- **部分依赖图（PDP）与相关特征外推警示** `[数学定理/算法定义]` `[Doc02-Friedman2001, p.25–26, Eq. 51–57]`：
  PDP 对补集特征 $X_{\backslash S}$ 按边缘分布积分 $\bar{F}_S(x_S) = \mathbb{E}_{X_{\backslash S}}[\hat{F}(x_S, X_{\backslash S})]$，而非条件期望 $\mathbb{E}_{X_{\backslash S} \mid x_S}[\hat{F}]$。Friedman 明确提醒：当 $X_S$ 与 $X_{\backslash S}$ 强相关时，PDP 会被迫在低密度甚至违背物理约束的特征组合区评估树模型，只能可靠地揭示纯粹加性或低相关变量的边际效应！

### 9.2 SHAP（SHapley Additive exPlanations）：三大博弈论公理与唯一解定理

- **加性特征归因统一框架** `[数学定理/算法定义]` `[Doc05-SHAP, p.2–4, Eq. 1–4]`：
  Lundberg & Lee (2017) 将 LIME、DeepLIFT、Layer-wise Relevance Propagation 及经典 Shapley 归因统一为**加性特征归因（Additive Feature Attribution）**类解释模型 $g(z')$：对映射 $x = h_x(z')$（$z' \in \{0, 1\}^M$ 表示 $M$ 个简化特征“存在/缺失”），要求：
  $$g(z') = \phi_0 + \sum_{i=1}^{M} \phi_i z'_i$$
  其中 $\phi_0 = \mathbb{E}[f(X)]$ 为无任何特征信息时的模型期望基线输出，$\phi_i \in \mathbb{R}$ 为特征 $i$ 对当前单个样本预测 $f(x)$ 的边际贡献。

- **三大不可妥协公理与唯一性定理（Theorem 1，含 Eq. 8 勘误修正）** `[数学定理/算法定义]` `[Doc05-SHAP, p.4–5, Eq. 5–8, Thm. 1]`：
  1. **公理 1 · 局部准确性（Local Accuracy / 效率性 Efficiency）** `[Eq. 5]`：当所有特征均存在（$z' = x' = \mathbf{1}$）时，各特征归因值与基线之和必须**严格精确还原模型预测输出**：
     $$f(x) = g(x') = \phi_0 + \sum_{i=1}^{M} \phi_i x'_i$$
  2. **公理 2 · 缺失性（Missingness）** `[Eq. 6]`：若某特征在当前样本简化表示中处于缺失态（$x'_i = 0$），其归因必须严格为零：
     $$x'_i = 0 \implies \phi_i = 0$$
  3. **公理 3 · 一致性（Consistency / 单调性）** `[Eq. 7]`：对于任意两个模型 $f$ 与 $f'$，如果在所有特征子集 $z' \in \{0,1\}^M$ 上，加入特征 $i$ 对 $f'$ 的边际贡献始终不小于对 $f$ 的边际贡献：
     $$f'_x(z') - f'_x(z' \setminus i) \ge f_x(z') - f_x(z' \setminus i), \quad \forall z' \in \{0,1\}^M$$
     那么特征 $i$ 在 $f'$ 中的归因值**绝不允许反而变小**：$\phi_i(f', x) \ge \phi_i(f, x)$！
  - **Theorem 1（唯一解定理）**：在全体加性特征归因方法中，**有且仅有一种**分配方案同时满足上述三大公理，即源自合作博弈论的 **Shapley 值**（修正原论文 Eq. 8 阶乘笔误后，令 $S \subseteq \{1,\dots,M\}\setminus\{i\}$）：
    $$\phi_i(f, x) = \sum_{S \subseteq \{1,\dots,M\}\setminus\{i\}} \frac{|S|!\,(M - |S| - 1)!}{M!} \Big[f_x(S \cup \{i\}) - f_x(S)\Big]$$
    其中 $f_x(S) = \mathbb{E}\big[f(X) \mid X_S = x_S\big]$ 为仅已知特征子集 $S$ 时的条件期望输出。

- **反例铁证：LIME 与 DeepLIFT 如何违背公理与人类直觉（Figure 4A & 4B）** `[实证统计规律]` `[数学定理/算法定义]` `[Doc05-SHAP, p.8–9, Fig. 4]`：
  1. **Figure 4A（Fever / Cough 协同症状 AND 逻辑）**：当病患同时出现发烧（Fever）与咳嗽（Cough）时风险评分升至 `+2`（缺任意一项均为 `0`，鼻塞 Congestion 无影响），基线无症状为 `0`。
     - **精确 SHAP（与人类众包 AMT 评分 100% 一致）**：`Fever = +1.0`，`Cough = +1.0`，`Congestion = 0.0`（对称平分协同收益，和为 `+2.0`）；
     - **LIME 灾难失效**：因默认局部高斯核对近邻权重设错，LIME 居然给出 **`Fever ≈ -1.15`，`Cough ≈ -1.15`**（符号彻底反转！）。
  2. **Figure 4B（$f(x_1, x_2, x_3) = \max(x_1, x_2, x_3)$，输入 $(5, 4, 0)$，基线 $(0, 0, 0)$）**：
     - 穷举 $3! = 6$ 种特征加入排列即可手算精确 SHAP：
       - 加入 $x_1=5$ 的边际贡献：在 3 个 $x_1$ 先于 $x_2$ 的排列中为 `+5`，在 3 个 $x_2$ 先于 $x_1$ 的排列中为 `5 - 4 = +1`，均值 $\phi_1 = (3\times 5 + 3\times 1)/6 = \mathbf{3.0}$；
       - 加入 $x_2=4$ 的边际贡献：在 3 个 $x_2$ 先于 $x_1$ 的排列中为 `+4`，在 3 个 $x_1$ 先于 $x_2$ 的排列中为 `0`，均值 $\phi_2 = (3\times 4 + 3\times 0)/6 = \mathbf{2.0}$；
       - $\phi_3 = \mathbf{0.0}$，总和 `3.0 + 2.0 + 0.0 = 5.0`；
     - **DeepLIFT / 梯度法失效**：仅归因于当前最大值所在维度，给出 `(5.0, 0.0, 0.0)`，完全抹杀次强贡献者 $x_2=4$，与人类众包直觉严重背离！

- **Kernel SHAP、Linear SHAP 与 LightGBM 内置 TreeSHAP 接口** `[数学定理/算法定义]` `[Doc05-SHAP, p.5–7, Thm. 2, Cor. 1, Eq. 11–12]` `[Doc06-LGBM-Feat, L180–L186]` `[Doc07-LGBM-Params, L1038–L1050]`：
  - **Kernel SHAP（Theorem 2）**：在带权线性回归 $\min_g \sum_{z'} [f(h_x(z')) - g(z')]^2 \pi_{x'}(z')$ 中，**有且仅有**采用如下 **U 型 Shapley 核权重**（对空集 $|z'|=0$ 与全集 $|z'|=M$ 令权重 $\to \infty$ 强制满足基线与效率约束），最小二乘解才精确恢复 Shapley 值：
    $$\pi_{x'}(z') = \frac{M - 1}{\binom{M}{|z'|}\,|z'|(M - |z'|)}$$
    （直觉：单特征子集 $|z'|=1$ 与缺一特征子集 $|z'|=M-1$ 携带最干净的单个特征边际信息，因此获得最高权重；中间半满子集耦合严重，权重最低！）
  - **Linear SHAP（Cor. 1 勘误修正版）**：在特征相互独立假设下，对线性模型 $f(x) = b + \sum_{j=1}^M w_j x_j$，精确闭式解为 $\phi_0 = b + \sum_{j=1}^M w_j \mathbb{E}[x_j]$，$\phi_j = w_j (x_j - \mathbb{E}[x_j])$。
  - **LightGBM 内置 `pred_contrib=True`（Path-Dependent TreeSHAP / QuadratureTreeSHAP）**：
    - 调用 `model.predict(X, pred_contrib=True)` 返回形状 `(n_samples, n_features + 1)` 的矩阵，最后一列为期望基线 $\phi_0$；
    - **效率公理验证尺度**：每一行的 `n_features + 1` 个值相加，**严格等于 `raw_score`（即原始对数几率/对数预测值），而非经过 sigmoid / softmax / exp 变换后的最终概率！** `[Doc06-LGBM-Feat, L183–L186]`
  - **SHAP 的核心近似假设与失效边界** `[数学定理/算法定义]` `[Doc05-SHAP, p.5–6, Eq. 11–12]`：
    - 精确计算条件期望 $\mathbb{E}[f(X) \mid X_S = x_S]$ 通常不可行，Kernel SHAP 与诸多实用实现常以**特征独立性假设**近似为边缘期望 $\mathbb{E}_{X_{\bar{S}}}[f(x_S, X_{\bar{S}})]$；当特征高度相关时，不仅会评估树模型在**分布外不可能组合**上的行为，而且解释结果仍反映的是**模型学到的关联归因，绝不等于真实世界的因果效应（Causality）**！

---

## Module 10：树模型的天生盲区——不能外推、分布漂移、概率校准与决策边界

### 10.1 分段常数平顶截断：为什么树模型天生“绝对不能外推”？

- **单调变换不变性与输出严格有界定理** `[数学定理/算法定义]` `[Doc01-ISLP, book p.292–293, 334, 341 / PDF p.300–301, 341, 348, Fig. 7.2, Eq. 8.9]` `[Doc02-Friedman2001, p.18–19, 36]`：
  1. 任意由 $M$ 棵分段常数回归树构成的集成（单棵 CART、随机森林或标准 GBDT/LightGBM），其对任意输入 $x \in \mathbb{R}^p$ 的预测输出为有限片叶权之和：
     $$\hat{F}(x) = F_0 + \sum_{m=1}^{M} \nu \sum_{j=1}^{J_m} w_{jm} \mathbb{I}(x \in R_{jm})$$
  2. 设训练集上某连续特征 $X_k$ 的取值区间为 $[x_{k,\min}, x_{k,\max}]$。树的所有分裂阈值 $s$ 均严格落在 $[x_{k,\min}, x_{k,\max}]$ 内部。因此，**对于任何超出训练集上界的新测试点 $x_k > x_{k,\max}$**，无论它超出 1% 还是超出 1000%，它在每一棵树里都会沿着完全相同的最右分支滑入**同一组最右边界叶节点**，输出**纹丝不动的水平常数（平顶截断 / Flat-top Clamping）**！
  3. **硬数学上下界**：树模型的预测值永远被锁死在有限叶权组合极值之内（对单棵树与随机森林，严格被锁死在训练集标签最小/最大值 $[\min_i y_i, \max_i y_i]$ 之间）；哪怕真实规律是极其简单的直线 $y = 2x$，在训练区间 $[0, 10]$ 上树能切出精美阶梯，但只要测试点走到 $x = 15$，树的预测就会死锁在 $\approx 20$，外推误差随 $x$ 线性发散至无穷大！
  4. **深层代数根源（单调变换不变性）** `[Doc02-Friedman2001, p.36]`：树只看特征的**秩次序（order statistics）**而不看绝对数值间距（把特征 $x_j$ 换成 $\log x_j$、$e^{x_j}$ 或 $x_j^3$，生成的树结构完全一致）。这既是树对特征缩放免疫、抗特征异常值的神技，也从数学上**永久剥夺了它感知“越界距离有多远”的几何外推能力**！

- **对策边界与 `linear_tree=true` 的官方约束** `[数学定理/算法定义]` `[工程调参经验法则]` `[Doc07-LGBM-Params, L497–L499, L789–L811]`：
  1. **目标去趋势化（Detrending / 预测增量或比率）**：面对含长期单调趋势的时间序列（如通胀价格、持续增长的营收、股价绝对水平），绝不直接拿树去预测绝对水平 $P_t$，而应先差分/取对数收益率 $r_t = \ln(P_t/P_{t-1})$ 或先用线性趋势模型提取主趋势、再由树模型预测平稳残差；
  2. **LightGBM 分段线性树（`linear_tree=true`）** `[Doc07-LGBM-Params, L789–L811]`：可在每个叶节点内拟合局部岭回归线性模型（正则参数 `linear_lambda`，默认 `0.01` `[L497]`），赋予树一定的局部线性外推能力；
     - **官方硬约束与反面风险**：仅限单机 CPU（`serial`），不支持 GPU/多机并行，**不兼容 `monotone_constraints`、`interaction_constraints`、`categorical_feature` 及 `missing` 特殊处理**，显著增加内存与耗时；更危险的是，在含噪声边界叶上拟合局部斜率，一旦遭遇极端外推点，线性斜率可能反而比平顶截断**发散错得更离谱**（类比高次多项式边界爆炸，ISLP Fig. 7.4/7.7 `[Doc01-ISLP, book p.296–303 / PDF p.304–311]`）！

### 10.2 分布漂移（Distribution Shift）的两大形态

- **协变量漂移（Covariate Shift：$P(X)$ 变、$P(Y \mid X)$ 不变）**：测试期特征分布移出训练集支撑区间（直接触发上述树模型平顶截断失效），或特征子区域密度骤变；
- **概念漂移（Concept Drift：$P(Y \mid X)$ 自身改变）**：同样的特征输入在新时代对应完全不同的标签映射（如 `Smarket` 2001–2004 与 2005 年市场体制切换导致测试准确率跌破 50% `[Doc01-ISLP, book p.160 / PDF p.169]`）；任何纯靠历史静态训练的树模型都无法自动察觉概念漂移，必须依赖持续监控样本外滚动误差与定期滚动重训（Rolling Retraining）。

### 10.3 概率校准（Calibration）、严格适当评分规则与非对称成本决策边界

- **为什么高 AUC / 高准确率不等于“概率准”？** `[实证统计规律]` `[数学定理/算法定义]`：
  1. **AUC 只看排序，对单调变换完全盲目**：把所有预测概率 $p_i$ 替换为 $p_i / 10$ 或 $p_i^{0.1}$，ROC 曲线与 AUC 值**一丁点都不会变**（如 ISLP `Default` 违约率仅 3.33%，LDA AUC 高达 `0.95` `[Doc01-ISLP, book p.152–156 / PDF p.161–165]`），但如果下游拿概率计算期望收益或凯利仓位，未校准概率将造成灾难性错配；
  2. **Boosting 迭代过深导致概率过度自信（Friedman Table 1 铁证）** `[Doc02-Friedman2001, p.13–14, Table 1]`：Boosting 不断拉大间隔使正负样本 log-odds 推向 $\pm\infty$，即便 0-1 分类错误率持续下降（到 $M=436$），对数似然 Deviance 早在 $M=20$ 就已严重恶化——预测概率向 `0` 和 `1` 极端坍缩；
  3. **类别不平衡重加权参数直接摧毁校准（LightGBM 官方明文警告！）** `[Doc07-LGBM-Params, L1130–L1148]`：官方文档明确警告——开启 **`is_unbalance=true`** 或 **`scale_pos_weight != 1.0`** 后，虽然可能改善部分排序/AUC 表现，但**会直接扭曲输出概率，使其不再等于真实的个体后验概率 $P(Y=1 \mid X)$**！若需要真实校准概率，绝不能盲开类别重加权，或必须在独立校准集上做后校准（如 Platt Sigmoid 校准 / 等渗回归 / 先验赔率修正）。

- **概率校准的三项核心数学标尺** `[数学定理/算法定义]`：
  设验证集含 $n$ 个样本，真实标签 $y_i \in \{0, 1\}$，模型预测概率 $\hat{p}_i \in (0, 1)$：
  1. **对数损失（Log-Loss / Binary Cross-Entropy，严格适当评分规则）**：
     $$\mathrm{LogLoss} = -\frac{1}{n} \sum_{i=1}^{n} \Big[y_i \ln \hat{p}_i + (1 - y_i)\ln(1 - \hat{p}_i)\Big]$$
     对高置信度错判（如 $y=0, \hat{p}=0.99 \implies -\ln(0.01) = 4.605$）施加重罚；严格适当性保证唯有当 $\hat{p}(x) \equiv P(Y=1 \mid X=x)$ 时期望 Log-Loss 达唯一全局最小。
  2. **布莱尔分数（Brier Score，严格适当评分规则）**：
     $$\mathrm{Brier} = \frac{1}{n} \sum_{i=1}^{n} \big(\hat{p}_i - y_i\big)^2$$
     有界于 $[0, 1]$（恒猜 `0.5` 得 `0.25`），对极端离群错判不像 Log-Loss 那样趋于无穷大，可正交分解为可靠性（Calibration）、分辨率（Resolution）与不确定性三项。
  3. **可靠性图（Reliability Diagram）与期望校准误差（ECE）**：
     将 $[0, 1]$ 划分为 $K$ 个等宽分箱 $B_1, \dots, B_K$，每箱计算平均预测置信度 $\mathrm{conf}(B_b) = \frac{1}{|B_b|}\sum_{i\in B_b} \hat{p}_i$ 与真实正类频率 $\mathrm{acc}(B_b) = \frac{1}{|B_b|}\sum_{i\in B_b} y_i$。完美校准模型的所有点严格落在 $45^\circ$ 对角线 $\mathrm{acc} = \mathrm{conf}$ 上；综合偏差由 ECE 度量：
     $$\mathrm{ECE} = \sum_{b=1}^{K} \frac{|B_b|}{n} \big|\mathrm{acc}(B_b) - \mathrm{conf}(B_b)\big|$$

- **概率校准 → 最优非对称成本决策阈值定理** `[数学定理/算法定义]` `[Doc01-ISLP, book p.153–155 / PDF p.162–164, Fig. 4.7]` `[Doc02-Friedman2001, p.9, 12]`：
  假设**假阳性（误报）代价为 $c_{\text{FP}} > 0$**，**假阴性（漏报）代价为 $c_{\text{FN}} > 0$**（正确分类代价为 0）。对一个经良好校准的后验概率 $p = P(Y=1 \mid x)$：
  - 预测为正类的期望代价为 $(1 - p) c_{\text{FP}}$；
  - 预测为负类的期望代价为 $p \cdot c_{\text{FN}}$。
  因此贝叶斯最小期望代价的**精确最优决策阈值**为：
  $$t^* = \frac{c_{\text{FP}}}{c_{\text{FP}} + c_{\text{FN}}}$$
  - **ISLP `Default` 信用卡违约标杆** `[实证统计规律]` `[Doc01-ISLP, book p.152–155 / PDF p.161–164, Table 4.4–4.5]`：
    - 违约样本仅占 `333 / 10,000 = 3.33%`；
    - 使用默认对称阈值 $t = 0.5$ 时，总错误率虽仅 `2.75%`，但对违约客户的**漏报率高达 `252 / 333 = 75.7%`**（仅抓出 81 人）！
    - 将阈值下调至 $t = 0.2$（对应认为漏掉一笔真违约的损失是误拒一位正常客户的 **`4` 倍**，$t^* = 1/(1+4) = 0.20$），总错误率仅微升至 `3.73%`，但违约漏报率直接腰斩至 **`138 / 333 = 41.4%`**（多挽回 114 笔坏账）！
  - **黄金解耦法则** `[工程调参经验法则]`：永远将**上游概率估计**（追求校准，不滥用扭曲先验的重加权）与**下游业务决策阈值 $t^*$**（由真实成本矩阵决定）彻底分离！

---

## Section 11：纯 TypeScript 数学引擎与单元测试数值规格（Pure TypeScript Math Engine & Unit Test Specifications）

> **铁律 4 强制声明**：`web/src/courses/ml-tree-models/math/` 下全部 10 个核心模块必须为**零 React 依赖、零 DOM 依赖、确定性可复现的纯 TypeScript 数学计算引擎**，严禁在前端 UI 中硬编码假曲线或假数值动画！下列每一项算法公式、边界条件与数值基准均已通过独立 Python 数值程序校验无误，可直接作为 `vitest` 单元测试断言。

---

### 11.0 共享数值原语与确定性随机数生成器（`prng.ts`）

- **确定性伪随机数（Mulberry32）** `[数学定理/算法定义]`：
  输入整数种子 `seed`，生成严格可复现的 $U(0, 1)$ 序列；通过 **Box-Muller 变换** 生成标准正态分布 $\mathcal{N}(0, 1)$：
  $$Z_1 = \sqrt{-2 \ln \max(u_1, 10^{-15})}\cos(2\pi u_2)$$
- **数值稳定性保障**：
  - `sigmoid(z)`：分正负分支避免 `exp` 溢出（$z \ge 0 \implies \frac{1}{1+e^{-z}}$；$z < 0 \implies \frac{e^z}{1+e^z}$）；
  - `clipProb(p)`：计算 $\ln p$ 前统一截断至 $[\epsilon, 1 - \epsilon]$（默认 $\epsilon = 10^{-15}$）；
  - `solveLinearSystem(A, b)`：带列主元选主元（Partial Pivoting）的高斯消元，用于多项式回归/岭回归与 Kernel SHAP 加权最小二乘，遇奇异矩阵自动注入微岭 $\delta = 10^{-10} I$ 防 `NaN`。

---

### 11.1 Sim 1（Module 1）：模型复杂度、不可约误差与损失鲁棒性引擎（`modelComplexity.ts`）

- **核心数学模型** `[数学定理/算法定义]` `[Doc01-ISLP, Eq. 2.3–2.6]` `[Doc02-Friedman2001, Eq. 19]`：
  1. 真实信号函数（如 $f(x) = \sin(\pi x) + 0.3 x^2$，$x \in [-1, 1]$），观测生成 $y_i = f(x_i) + \epsilon_i$（支持高斯噪声 $\epsilon \sim \mathcal{N}(0, \sigma^2)$ 及可调离群点注入：以比例 $\eta$ 加入大幅尖峰偏移 $\pm \Delta_{\text{out}}$）；
  2. 对多项式阶数 $d \in \{1, 2, \dots, 15\}$，在标准化基 $\phi(x) = [1, x, x^2, \dots, x^d]^\top$ 上真实求解闭式最小二乘 / 岭回归（$\hat{\beta} = (\Phi^\top\Phi + \lambda I')^{-1}\Phi^\top y$，不惩罚截距项），并在独立测试网格上精确计算：
     - `trainMse`、 `testMse`、`irreducibleError`（$= \sigma^2$）、`reducibleError`（$= \frac{1}{n_{\text{test}}}\sum(f(x_i) - \hat{f}(x_i))^2$）；
  3. 损失函数对照（对任意残差向量 $r_i = y_i - \hat{y}_i$）：
     - **L2**：$\frac{1}{n}\sum r_i^2$；**L1**：$\frac{1}{n}\sum |r_i|$；**Huber($\delta$)**：$\frac{1}{n}\sum \big[\mathbb{I}(|r_i|\le\delta)\frac{1}{2}r_i^2 + \mathbb{I}(|r_i|>\delta)\delta(|r_i|-\frac{\delta}{2})\big]$。
- **单元测试基准与不变量**：
  - 无离群点且固定测试集上，随多项式阶数 $d$ 增大（$\lambda=0$），`trainMse(d+1) <= trainMse(d) + 1e-10`（单调不增）；
  - 独立无噪测试网格上恒满足 `testMse_noisy ≈ reducibleError + sigma^2`（大样本测试收敛至正交恒等式）；
  - 单点离群点测试（$r = [0, 0, 0, 10]$）：`L2 = 25.0`，`L1 = 2.5`，`Huber(delta=1.0) = 2.375`（单点 $r=10 \implies 1.0 \times (10 - 0.5) = 9.5$，均摊 $9.5/4 = 2.375$）。

---

### 11.2 Sim 2（Module 2）：偏差-方差重采样正交分解引擎（`biasVariance.ts`）

- **核心数学模型** `[数学定理/算法定义]` `[Doc01-ISLP, Eq. 2.7, Fig. 2.12, 2.16]`：
  - 固定测试网格 $X_{\text{grid}} = \{x_1, \dots, x_G\}$ 与真实无噪函数 $f(x_g)$；独立生成 $R$ 轮训练集 $\mathcal{D}^{(1)}, \dots, \mathcal{D}^{(R)}$（每轮 $n$ 个样本，$y = f(x) + \epsilon, \epsilon \sim \mathcal{N}(0, \sigma^2)$），在每轮上拟合真实模型（支持 **多项式回归阶数 $d$** 与 **1D KNN 近邻数 $K$**）；
  - 对每个网格点 $x_g$ 记第 $r$ 轮预测为 $\hat{f}_r(x_g)$，平均预测 $\bar{f}(x_g) = \frac{1}{R}\sum_{r=1}^R \hat{f}_r(x_g)$：
    $$\mathrm{Bias}^2(x_g) = \big(\bar{f}(x_g) - f(x_g)\big)^2, \qquad \mathrm{Var}(x_g) = \frac{1}{R}\sum_{r=1}^{R}\big(\hat{f}_r(x_g) - \bar{f}(x_g)\big)^2$$
    $$\mathrm{ExpectedTestMSE}_{\text{exact}}(x_g) = \frac{1}{R}\sum_{r=1}^{R}\big(\hat{f}_r(x_g) - f(x_g)\big)^2 + \sigma^2$$
- **单元测试守恒不变量与边界**：
  - **精确勾股恒等式（浮点精度 $10^{-12}$ 恒成立！）**：对任意模型与任意 $R \ge 1$，
    $$\frac{1}{R}\sum_{r=1}^{R}\big(\hat{f}_r(x_g) - f(x_g)\big)^2 \equiv \mathrm{Bias}^2(x_g) + \mathrm{Var}(x_g)$$
    故 $\mathrm{ExpectedTestMSE}_{\text{exact}} \equiv \mathrm{Bias}^2 + \mathrm{Var} + \sigma^2$ 严格零误差闭合！
  - **单调趋势检验**：对非线性真值 $f(x)=\sin(\pi x)$，KNN 从 $K=1 \to K=15$ 必然满足 $\mathrm{Var}(K=1) > \mathrm{Var}(K=15)$ 且 $\mathrm{Bias}^2(K=1) < \mathrm{Bias}^2(K=15)$；对零噪声 $\sigma=0$、线性真值 $f(x)=2x+1$ 且 $d=1$，必有 $\mathrm{Bias}^2 < 10^{-12}$ 且 $\mathrm{Var} < 10^{-12}$。

---

### 11.3 Sim 3（Module 3）：真实 2D CART 决策树切分与不纯度引擎（`decisionTree2d.ts`）

- **核心数学模型** `[数学定理/算法定义]` `[Doc01-ISLP, Eq. 8.1–8.7]`：
  - **不纯度函数**（接受各类计数向量 `counts`）：
    - `gini(counts)` $= 1 - \sum_k p_k^2$；
    - `entropy(counts)` $= -\sum_{p_k > 0} p_k \ln p_k$（自然对数，严格对齐 ISLP）；
    - `misclassificationError(counts)` $= 1 - \max_k p_k$；
    - `mse(values)` $= \frac{1}{n}\sum_i (y_i - \bar{y})^2$。
  - **精确 2D 递归贪心建树**：在每节点枚举特征 $j \in \{0, 1\}$ 的全部相邻唯一取值中点 $s = \frac{x_{(i)} + x_{(i+1)}}{2}$，满足左右叶样本数均 $\ge \text{minSamplesLeaf}$ 且当前深度 $< \text{maxDepth}$ 且增益 $> 10^{-12}$，选取最大化 $\Delta I(P \to L, R)$ 的 $(j^*, s^*)$，递归生成带矩形边界框 `[x0Min, x0Max, x1Min, x1Max]` 的树结构以直接驱动 Canvas/SVG 分区可视化；支持成本复杂度剪枝参数 $\alpha \ge 0$。
- **精确单元测试数值基准**：
  1. 二元 50/50 节点 `[5, 5]`：`gini = 0.500000`，`entropy = 0.693147`（$\ln 2$），`error = 0.500000`；纯节点 `[10, 0]` 三者均为 `0.000000`。
  2. **ISLP Heart `RestECG` 同类分裂反例**（父 `[16, 4]` $\to$ 左 `[7, 4]`，右 `[9, 0]`）：
     - `parentGini = 0.320000`，`weightedSplitGini = 0.254545`，**`giniGain = 0.065455`**；
     - `parentEntropy = 0.500402`，`weightedSplitEntropy = 0.360515`，**`entropyGain = 0.139887`**；
     - `parentError = 0.200000`，`weightedSplitError = 0.200000`，**`errorGain = 0.000000`**（严格验证 0-1 错误率失明现象！）。
  3. 回归单步切分基准：$x=[1,2,3,4], y=[2,2,10,10]$，最优切分 $s=2.5$，父 MSE `16.0` $\to$ 子 MSE `0.0`，增益 `16.0`。

---

### 11.4 Sim 4（Module 4）：Bagging、OOB 与随机森林去相关方差引擎（`baggingForest.ts`）

- **核心数学模型** `[数学定理/算法定义]` `[Doc01-ISLP, §8.2.1–8.2.2, Ch.5 Ex. 2, Ch.8 Ex. 5]`：
  1. **解析去相关方差公式**：`baggingVariance(sigma2, rho, B) = rho * sigma2 + ((1 - rho) / B) * sigma2`；
  2. **解析 Bootstrap 袋外概率**：`theoreticalOobRate(n) = (1 - 1 / n) ** n`；
  3. **真实随机森林引擎**：训练 $B$ 棵自助抽样 CART 树（有放回抽取 $n$ 个样本），每节点分裂仅从随机无放回抽取的 `maxFeatures`（$m \in [1, p]$）个候选特征中搜索最优切分；同步计算：
     - 随树数 $b = 1 \dots B$ 演化的 **OOB MSE / OOB 分类错误率**（仅用未抽中样本 $i$ 的树聚合）；
     - 树间实测平均成对预测相关性 $\hat{\rho}$ 与单树平均方差 $\hat{\sigma}^2$；
     - 分类聚合同时支持 `majorityVote` 与 `averageProb`。
- **精确单元测试数值基准**：
  1. Bootstrap 覆盖率：$n=10 \implies 0.348678$；$n=100 \implies 0.366032$；$n=1000 \implies 0.367695$；$n\to\infty$ 收敛至 $e^{-1} \approx 0.367879$（公差 `1e-5`）。
  2. 相关集成方差（$\sigma^2 = 1$）：
     - $\rho = 0.0$：$B=1 \to 1.0000$，$B=10 \to 0.1000$，$B=100 \to 0.0100$；
     - $\rho = 0.5$：$B=1 \to 1.0000$，$B=10 \to 0.5500$，$B=100 \to 0.5050$，$B=1000 \to 0.5005$（验证地板 $\rho\sigma^2 = 0.5$ 不可击穿！）；
     - $\rho = 0.8$：$B=1000 \to 0.8002$。
  3. **ISLP Ch.8 Ex. 5 投票反转测试**：输入 10 树概率 `[0.1, 0.15, 0.2, 0.2, 0.55, 0.6, 0.6, 0.65, 0.7, 0.75]`，必须输出 `majorityVote = 1`（6/10 票）与 `averageProb = 0.45`（`predictedClass = 0`）。

---

### 11.5 Sim 5（Module 5）：Friedman GBDT 函数空间梯度下降步进引擎（`gbdtStepper.ts`）

- **核心数学模型** `[数学定理/算法定义]` `[Doc02-Friedman2001, Alg. 1–5, Eq. 16–36]`：
  - 真实 1D 逐步 GBDT 拟合器，支持 `loss: 'l2' | 'l1' | 'huber' | 'logloss'`、学习率 $\nu \in (0, 2.5]$、单树最大深度 `maxDepth`（或叶数 $J$）、迭代轮数 $M$、Huber 分位数 $\alpha$；
  - 每轮记录完整快照：`step`、当前预测曲线 $F_{m-1}(x)$、负梯度伪残差 $\tilde{y}_i^{(m)}$、本轮拟合弱树原始输出 $h_m(x)$、缩减后增量 $\nu h_m(x)$、更新后 $F_m(x)$、`trainLoss` 与 `testLoss`：
    - `l2`：$F_0 = \bar{y}$，$\tilde{y}_i = y_i - F_{m-1}(x_i)$，叶权 $\gamma_{jm} = \mathrm{mean}(\tilde{y}_i)$；
    - `l1`：$F_0 = \mathrm{median}(y)$，$\tilde{y}_i = \mathrm{sign}(y_i - F_{m-1}(x_i))$，叶权 $\gamma_{jm} = \mathrm{median}_{i \in R_{jm}}(y_i - F_{m-1}(x_i))$；
    - `huber`：按 Alg. 4 计算 $\delta_m = \mathrm{quantile}_\alpha(|r|)$、截断伪残差及中位数中心一步叶权；
    - `logloss`（标准 $\{0,1\}$ 全对数几率）：$F_0 = \ln\frac{\bar{y}}{1-\bar{y}}$，$\tilde{y}_i = y_i - \sigma(F_{m-1}(x_i))$，牛顿叶权 $\gamma_{jm} = \frac{\sum (y_i - p_i)}{\sum p_i(1-p_i) + \lambda}$。
- **精确单元测试数值基准**：
  1. 玩具阶梯数据 $x=[1,2,3,4], y=[2,2,10,10]$（`maxDepth=1`, `loss='l2'`）：
     - 第 0 步：$F_0 = 6.0$，$\mathrm{MSE}_0 = 16.0$，伪残差 $[-4, -4, +4, +4]$；
     - 第 1 步（树切分 $x \le 2.5$）：
       - $\nu = 0.1 \implies F_1 = [5.6, 5.6, 6.4, 6.4], \mathrm{MSE}_1 = \mathbf{12.9600}$；
       - $\nu = 0.5 \implies F_1 = [4.0, 4.0, 8.0, 8.0], \mathrm{MSE}_1 = \mathbf{4.0000}$；
       - $\nu = 1.0 \implies F_1 = [2.0, 2.0, 10.0, 10.0], \mathrm{MSE}_1 = \mathbf{0.0000}$；
       - $\nu = 1.5$（过冲）$\implies F_1 = [0.0, 0.0, 12.0, 12.0], \mathrm{MSE}_1 = \mathbf{4.0000}$（残差翻号为 $[+2,+2,-2,-2]$）；
       - $\nu = 2.1$（发散）$\implies F_1 = [-2.4, -2.4, 14.4, 14.4], \mathrm{MSE}_1 = \mathbf{19.3600} > 16.0$！
  2. 二分类 Log-Loss 单叶牛顿步校验（3 正 1 负、初始 $p = 0.5$）：
     - $\lambda = 0 \implies G = -1.0, H = 1.0 \implies w^* = +1.0$（与 Friedman 半对数几率公式 $\gamma = +0.5$ 严格满足 $w^* = 2\gamma$ 恒等！）；
     - $\lambda = 1 \implies w^* = +0.5$。

---

### 11.6 Sim 6（Module 6）：XGBoost 二阶分裂、直方图作差、GOSS 与 EFB 核心引擎（`xgbLgbCore.ts`）

- **核心数学模型** `[数学定理/算法定义]` `[Doc03-XGBoost, Eq. 5–7]` `[Doc04-LightGBM, Eq. 1, Alg. 1–4]` `[Doc06-LGBM-Feat, L18–L60]`：
  1. **二阶叶权与分裂增益**：
     $$w^*(G, H, \lambda) = -\frac{G}{H + \lambda}, \qquad \mathrm{Gain} = \frac{1}{2}\left[\frac{G_L^2}{H_L+\lambda} + \frac{G_R^2}{H_R+\lambda} - \frac{(G_L+G_R)^2}{H_L+H_R+\lambda}\right] - \gamma$$
  2. **双生长模式统一二阶树构造器**：接受 `growth: 'level-wise' | 'leaf-wise'`、`maxLeaves`、`maxDepth`、`lambda`、`gamma`、`binning: 'exact' | 'histogram'`、`maxBins`，逐步输出每一步分裂的候选节点队列、选中叶子、树深度与总训练损失，直观展示相同 `maxLeaves` 下 Leaf-wise 的非对称深枝与更快损失下降；
  3. **直方图构建与作差加速**：对父节点直方图 `parentHist`（每桶存 `{sumG, sumH, count}`），仅扫描较小子节点构建 `smallHist`，并按 `largeHist[b] = parentHist[b] - smallHist[b]` 得出兄弟节点直方图；
  4. **精确 GOSS 方差增益估计器（勘误修正版）**：给定梯度数组 $g$、特征值 $x$、切分阈值 $d$、大梯度保留率 $a$、小梯度采样率 $b$（$a+b\le 1$，$|A|=\lfloor a n\rfloor$，$|B|=\lfloor b n\rfloor$，`fact = (1 - a) / b`），计算并对比精确 $V_j(d)$、重加权 GOSS $\tilde{V}_j(d)$ 与无重加权截断误差；
  5. **EFB 贪心捆绑与偏置编码器**：输入稀疏非负整数特征矩阵与允许最大冲突数 $K$，执行修正后的 Alg. 3（按非零度降序贪心合并）与 Alg. 4（计算累加桶偏移 `binRanges` 输出合并后单列 Bundle）。
- **精确单元测试数值基准**：
  1. **XGBoost 分裂算例**（$g=[-2, -1, 1, 2], h=[1,1,1,1]$，切分为 $L=\{0,1\}, R=\{2,3\} \implies G_L=-3, H_L=2, G_R=3, H_R=2, G=0, H=4$）：
     - $\lambda=0, \gamma=0 \implies w_L = +1.500000, w_R = -1.500000, \mathrm{Gain} = \mathbf{4.500000}$；
     - $\lambda=1, \gamma=0 \implies w_L = +1.000000, w_R = -1.000000, \mathrm{Gain} = \mathbf{3.000000}$；
     - $\lambda=1, \gamma=0.5 \implies w_L = +1.000000, w_R = -1.000000, \mathrm{Gain} = \mathbf{2.500000}$（且严格等于 $\tilde{\mathcal{L}}_{\text{parent}} - \tilde{\mathcal{L}}_{\text{children}}$）。
  2. **直方图作差恒等式**：对任意切分，验证按作差算出的 `largeHist` 与从零扫描大子节点直接构造的直方图逐桶误差 $< 10^{-12}$。
  3. **GOSS 无偏基准算例**（$n=10$：$A$ 含 2 个大梯度 `[-5.0 (x=1), +5.0 (x=10)]`，即 $a=0.2$；$A^c$ 含 8 个小梯度：左 4 个 `-0.5`、右 4 个 `+0.5`；$b=0.4 \implies |B|=4, \text{fact}=(1-0.2)/0.4 = 2.0$）：
     - 精确方差增益 $V_j(5) = \mathbf{1.960000}$；
     - 均衡抽样下重加权 GOSS 增益 $\tilde{V}_j(5) = \mathbf{1.960000}$（严格无偏恢复！）；
     - 若忘记乘 $\frac{1-a}{b}$ 的错误增益 $= \mathbf{1.440000}$（严重向下偏差！）。
  4. **EFB 偏置合并验证**：特征 A 占桶 `[0, 10)`、特征 B 占桶 `[0, 20)`，零冲突合并后总桶宽为 `30`，对 A 样本非零值不变、对 B 样本非零值加偏置 `+10`，严格可逆映射回原特征与原桶号。

---

### 11.7 Sim 7（Module 7）：低信噪比小样本 LightGBM 保命调参沙盒引擎（`lgbRegularizationSandbox.ts`）

- **核心数学模型** `[数学定理/算法定义]` `[Doc07-LGBM-Params]` `[Doc08-LGBM-Tuning]`：
  - **可控信噪比（SNR）小样本表格生成器**：给定样本量 $n$（如 `300`）、有效特征数 $p_{\text{sig}}$、纯噪声特征数 $p_{\text{noise}}$、信噪比 $\text{SNR} \in [0.05, 5.0]$，精确缩放大噪声 $\sigma_\epsilon = \sqrt{\mathrm{Var}(f(X)) / \text{SNR}}$，严格切分训练集与独立测试集；
  - **完整参数化 Leaf-wise 二阶 GBDT 训练器**：真实实现以下 10 项 LightGBM 核心旋钮：
    - `numLeaves`（默认 31）、`maxDepth`（`-1` 无限制）、`minDataInLeaf`（默认 20）、`minSumHessianInLeaf`（默认 `1e-3`）、`lambdaL2`（默认 `0`）、`minGainToSplit`（默认 `0`）、`pathSmooth`（默认 `0`，沿父叶路径精确计算 $w_{\text{smooth}} = \frac{n w_{\text{leaf}} + s w_{\text{parent}}}{n + s}$，仅当 `minDataInLeaf >= 2` 生效）、`featureFraction`（树级列采样）、`baggingFraction` + `baggingFreq`（**无放回行采样**，严格遵守仅当 `baggingFreq > 0 && baggingFraction < 1` 才触发！）、`learningRate`、`nRounds`；
  - 实时输出每轮 `trainMse`、`testMse`、`overfitGap = testMse - trainMse`、实际最大树深与实际平均叶数。
- **精确单元测试数值基准与不变量**：
  1. **`path_smooth` 精确收缩校验**（$w_{\text{leaf}}=10.0, w_{\text{parent}}=0.0, s=10.0$）：
     - $n=2 \implies \mathbf{1.666667}$；$n=20 \implies \mathbf{6.666667}$；$n=100 \implies \mathbf{9.090909}$（严格验证“小叶强向父收缩、大叶近似不变”）。
  2. **硬边界约束校验**：无论怎么调高 `numLeaves`，生成树实际深度必 $\le \text{maxDepth}$（若 $\text{maxDepth} > 0$），每片叶子的 Hessian 和必 $\ge \text{minSumHessianInLeaf}$；当 `baggingFreq === 0` 时，即便 `baggingFraction = 0.5` 也必须**完全不触发**行采样（严格复刻 LightGBM 官方行为 `[Doc07-LGBM-Params, L198]`）！
  3. **低 SNR 防过拟合对比回归测试**：在固定种子（$n=240, \text{SNR}=0.3, p_{\text{noise}}=8$）上，激进默认配置（`numLeaves=31, maxDepth=-1, minDataInLeaf=2, lambdaL2=0`）必须产生显著高于保守正则化配置（`numLeaves=7, maxDepth=3, minDataInLeaf=20, lambdaL2=10`）的过拟合缺口 `overfitGap` 与 `testMse`。

---

### 11.8 Sim 8（Module 8）：时间序列自相关泄露与 Purged Walk-Forward CV 引擎（`timeSeriesCv.ts`）

- **核心数学模型** `[数学定理/算法定义]` `[工程调参经验法则]` `[Doc01-ISLP, §3.3.3, Ch.5, Ch.10, Ch.13]`：
  1. **多期前瞻收益时间序列生成器**：生成长度为 $T$ 的 AR(1) 潜在状态序列 $z_t = \phi z_{t-1} + u_t$（$\phi \in [0, 0.98]$）与单期收益 $r_t$，构造 $h$ 期前瞻标签 $y_t = \sum_{k=1}^{h} r_{t+k}$（默认 $h \in [1, 20]$）及滞后特征 $[x_t, x_{t-1}, \dots]$；
  2. **三种评估切分器对比（使用同一套真实树/回归学习器）**：
     - **`randomKFold(K)`**：随机打乱索引划分 $K$ 折（严重泄露：前后相邻点及重叠标签同时落入训练与验证）；
     - **`naiveWalkForward(nSplits)`**：按时间先后切分，但训练集截止点紧挨验证集起始点（`gap = 0`，当 $h > 1$ 时最后 $h-1$ 个训练样本的标签直接偷看验证期未来收益！）；
     - **`purgedWalkForward(nSplits, purgeHorizon = h, embargo = e)`**：强制训练截止点前移 `gap = h + e`，确保训练集中所有样本的标签结束时刻 $t + h \le T_{\text{val}}$ 且额外留出 $e$ 期自相关缓冲隔离带；
  3. **多重检验数据窥探概率**：`fwer(alpha, m) = 1 - (1 - alpha) ** m` `[Doc01-ISLP, Ch.13]`。
- **精确单元测试数值基准与不变量**：
  1. **零泄露索引硬不变量**：对 `purgedWalkForward` 产生的每一折 `(trainIdx, valIdx)`，必须严格满足：
     $$\max(\text{trainIdx}) + h + e \le \min(\text{valIdx})$$
     且 `trainIdx` 与 `valIdx` 交集为空集。
  2. **泄露虚高验证**：在强自相关多期前瞻序列（$\phi = 0.9, h = 10$）上，必须实测满足 `randomKFold.cvMse < purgedWalkForward.cvMse`（直观揭露随机 K-Fold 虚假乐观陷阱）。
  3. **FWER 数值校验**：`fwer(0.05, 1) = 0.050000`，`fwer(0.05, 20) = 0.641514`，`fwer(0.05, 100) = 0.994079`（与 ISLP Ch.13 吻合）。

---

### 11.9 Sim 9（Module 9）：特征重要性陷阱（Split vs Gain vs Permutation）与精确 SHAP 引擎（`importanceShap.ts`）

- **核心数学模型** `[数学定理/算法定义]` `[Doc02-Friedman2001, Eq. 44–45]` `[Doc05-SHAP, Eq. 5–8, Thm. 1–2, Cor. 1, Fig. 4]` `[Doc07-LGBM-Params, L723]`：
  1. **三轨重要性诊断器**：在含“二元强信号特征（仅 2 个取值）”+“连续强信号特征”+“**高基数纯随机白噪声特征（$n$ 个唯一值）**”的真实数据集上训练真实 GBDT/CART，分别计算：
     - `splitImportance[j]`：全树以特征 $j$ 分裂的总次数；
     - `gainImportance[j]`：全树以特征 $j$ 分裂带来的训练集总分裂增益之和（及平方根量纲 $\hat{I}_j$）；
     - `oosPermutationImportance[j]`：在**独立验证集**上重复 $R$ 次随机置换第 $j$ 列后的平均验证损失增量 $\Delta\mathcal{L}_j^{\text{val}}$；
  2. **精确 Shapley 值求解器（$M \le 8$）**：遍历全部 $2^M$ 个特征子集 $S$，按勘误修正后的精确公式：
     $$\phi_i(v) = \sum_{S \subseteq N \setminus \{i\}} \frac{|S|!\,(M - |S| - 1)!}{M!}\big[v(S \cup \{i\}) - v(S)\big]$$
     支持任意小特征数真实决策树（对缺失特征采用训练集边缘期望或树路径覆盖加权期望）与博弈论教学算例（Fever/Cough AND 门、Max 门、线性模型）；
  3. **精确 Kernel SHAP 求解器**：严格按 Theorem 2 计算 U 型 Shapley 核权重 $\pi(s) = \frac{M-1}{\binom{M}{s}s(M-s)}$（对 $s \in \{1,\dots,M-1\}$），在精确约束 $\phi_0 = v(\emptyset)$、$\sum \phi_i = v(N) - v(\emptyset)$ 下求解加权最小二乘。
- **精确单元测试数值基准与公理校验**：
  1. **三大公理自动化硬断言**（对任意 $M \le 6$ 特征函数 $v$ 必过）：
     - **Local Accuracy**：$|\phi_0 + \sum_{i=1}^M \phi_i - v(N)| < 10^{-10}$；
     - **Missingness**：若某特征 $k$ 对所有子集满足 $v(S\cup\{k\}) = v(S)$（无影响/缺失），必有 $|\phi_k| < 10^{-10}$；
     - **Consistency**：构造 $v'$ 使特征 $i$ 的所有边际贡献 $\ge v$，必有 $\phi_i(v') \ge \phi_i(v) - 10^{-10}$。
  2. **`[Doc05-SHAP, Fig. 4A]` Fever/Cough AND 门基准**：$v(\{F,C\}) = 2$，其余子集 $=0$（$M=3$ 含无关 `Congestion`）$\implies \phi = [\mathbf{1.0}, \mathbf{1.0}, \mathbf{0.0}]$。
  3. **`[Doc05-SHAP, Fig. 4B]` $\max(5, 4, 0)$ 基准**：$v(S) = \max_{i\in S} x_i$（$v(\emptyset)=0$）$\implies \phi = [\mathbf{3.0}, \mathbf{2.0}, \mathbf{0.0}]$，总和 $= \mathbf{5.0}$。
  4. **Kernel SHAP 核权重与等价性验证**：
     - $M=3$：$\pi(|z'|=1) = 1/3 \approx 0.333333$，$\pi(|z'|=2) = 1/3 \approx 0.333333$；
     - $M=4$：$\pi(1) = \mathbf{0.250000}$，$\pi(2) = \mathbf{0.125000}$，$\pi(3) = \mathbf{0.250000}$（精确 U 型对称！）；
     - 全子集 Kernel SHAP 求解结果与精确 Shapley 枚举值最大绝对误差必须 $< 10^{-9}$！
  5. **高基数噪声陷阱断言**：在低深度约束放松的过拟合树上，验证纯随机高基数噪声特征出现 `splitImportance > 0` 且显著偏高，而 `oosPermutationImportance <= 0.05 * max(oosPermutationImportance)`（精准识破虚假重要特征）。

---

### 11.10 Sim 10（Module 10）：外推平顶截断与概率校准/成本边界双引擎（`extrapolationCalibration.ts`）

- **子引擎 A：外推与分布漂移对照实验室** `[数学定理/算法定义]` `[Doc01-ISLP, Eq. 8.9]` `[Doc02-Friedman2001, p.36]` `[Doc07-LGBM-Params, L789–L811]`：
  - 在训练区间 $x \in [0, 10]$ 上生成带线性/轻微非线性趋势的数据 $y = a x + b + c\sin(x) + \epsilon$，并在横跨训练与外推区间的 $x \in [-4, 18]$ 上同时评估三个真实拟合模型：
    1. **全局线性回归（OLS）**：可沿趋势外推；
    2. **标准分段常数 CART / GBDT**：真实训练并在越界区间呈现严格的**平顶/平底常数截断**；
    3. **分段线性叶树（模拟 `linear_tree=true`）**：在每个叶节点内拟合带岭惩罚 `linearLambda` 的局部线性模型 $\hat{y}_j(x) = \beta_{j,0} + \beta_{j,1} x$（既可展示其在干净线性趋势上的外推修复，也可通过调大噪声展示其在噪声边界叶上的外推斜率爆炸风险！）。
  - **严格平顶截断断言**：对于标准分段常数树/GBDT，对任意 $x_1, x_2 > \max(x_{\text{train}})$，必严格满足 $|\hat{f}_{\text{tree}}(x_1) - \hat{f}_{\text{tree}}(x_2)| < 10^{-12}$；对任意 $x_1, x_2 < \min(x_{\text{train}})$ 同理恒定！

- **子引擎 B：概率校准、重加权扭曲与非对称成本决策引擎** `[数学定理/算法定义]` `[Doc01-ISLP, Table 4.4–4.5]` `[Doc02-Friedman2001, p.9, 13–14]` `[Doc07-LGBM-Params, L1130–L1148]`：
  - 输入真实标签 $y \in \{0, 1\}^n$ 与模型原始 log-odds $z \in \mathbb{R}^n$，支持交互调节：
    - 温度缩放/过度自信因子 $T > 0$（$\hat{p}_i = \sigma(z_i / T)$，$T < 1$ 模拟过拟合 Boosting 过度自信推送至 0/1 极端）；
    - 类别正权重扭曲 `scalePosWeight` $w_+ > 0$（在赔率空间精确模拟正类加权偏移：$z'_i = z_i + \ln w_+$，直观演示 `is_unbalance`/`scale_pos_weight` 如何在保持 AUC 绝对不变的同时摧毁概率校准！）；
    - 决策阈值 $t \in (0, 1)$ 与非对称代价 $(c_{\text{FP}}, c_{\text{FN}})$；
  - 实时精确计算：`logLoss`、`brierScore`、`ece(nBins = 10)`、10 箱可靠性图坐标 `(meanConf, meanAcc, count)`、`auc`（梯形法则精确排序积分）、混淆矩阵 `(TP, FP, TN, FN)`、`fnRate`、`fpRate`、`expectedCost = (FP * c_FP + FN * c_FN) / n` 以及理论最优阈值 `optimalThreshold = c_FP / (c_FP + c_FN)`。
- **精确单元测试数值基准与不变量**：
  1. **严格适当评分规则基准**：
     - 完美校准样本 $y=[1,1,0,0], p=[0.8, 0.8, 0.2, 0.2]$：`brier = 0.040000`，`logLoss = 0.223144`；
     - 恒猜 0.5 基准 $y=[1,1,0,0], p=[0.5, 0.5, 0.5, 0.5]$：`brier = 0.250000`，`logLoss = 0.693147`；
     - 过度自信错判 1 例 $y=[1,0,0,0], p=[0.99, 0.99, 0.01, 0.01]$：`brier = 0.245100`，`logLoss = 1.158830`（显著劣于恒猜 0.5 的 `0.693147`，直观揭示过度自信的灾难性对数惩罚！）。
  2. **AUC 单调不变性 vs 校准坍缩断言**：给全部 `z` 加上常数 $\ln(10)$（模拟 `scale_pos_weight = 10`），必须验证 `|auc_shifted - auc_orig| < 1e-12`（AUC 纹丝不动），同时 `ece_shifted > ece_orig` 且 `brier_shifted > brier_orig`（校准严重恶化！）。
  3. **非对称成本最优阈值校验**：
     - $(c_{\text{FP}}, c_{\text{FN}}) = (1, 1) \implies t^* = \mathbf{0.500000}$；
     - $(c_{\text{FP}}, c_{\text{FN}}) = (1, 4) \implies t^* = \mathbf{0.200000}$（对应 ISLP Default 案例）；
     - $(c_{\text{FP}}, c_{\text{FN}}) = (1, 9) \implies t^* = \mathbf{0.100000}$。

---

### 11.11 数学引擎全局验收清单（`vitest` 强制守门规则）

| 模块文件 | 核心必须通过的数学守恒 / 单调 / 边界断言 |
| :--- | :--- |
| `prng.ts` | 同种子输出 100% 比特一致；`sigmoid(±1000)` 无 `NaN`/`Infinity`；高维病态矩阵求解无 `NaN` |
| `modelComplexity.ts` | 训练 MSE 随 $d$ 单调不增；L2/L1/Huber 精确算例吻合至 `1e-6` |
| `biasVariance.ts` | `Bias² + Var + σ² === ExpectedTestMSE` 误差 `< 1e-12`；KNN 随 $K$ 增方差降、偏差升 |
| `decisionTree2d.ts` | Heart `16/4 -> [7/4, 9/0]` 算例 Gini/Entropy/Error 增益精确至 `1e-6`；叶样本数满足下界 |
| `baggingForest.ts` | OOB 比例收敛 $e^{-1}$；相关方差公式地板验证；ISLP Ex.5 多数投票 vs 平均概率反转验证 |
| `gbdtStepper.ts` | $\nu \in \{0.1, 0.5, 1.0, 1.5, 2.1\}$ 精确算例吻合；Log-Loss 牛顿步与 Friedman 半对数尺度 `2x` 恒等 |
| `xgbLgbCore.ts` | XGBoost 增益恒等 $\tilde{\mathcal{L}}_P - \tilde{\mathcal{L}}_C$；直方图作差误差 `< 1e-12`；GOSS 均衡算例精确 `1.96`；EFB 可逆编码 |
| `lgbRegularizationSandbox.ts` | `path_smooth` 精确值校验；`baggingFreq=0` 不触发采样；低 SNR 过拟合缺口单调改善 |
| `timeSeriesCv.ts` | Purged Walk-Forward 严格满足 `max(train) + h + e <= min(val)`；FWER 算例精确；随机 K-Fold 泄露显著 |
| `importanceShap.ts` | Local Accuracy / Missingness / Consistency 三公理误差 `< 1e-10`；Fig. 4A/4B 精确命中；Kernel SHAP 匹配精确枚举 `< 1e-9` |
| `extrapolationCalibration.ts` | 越界平顶截断严格零斜率 `< 1e-12`；`scale_pos_weight` 保持 AUC 不变 `< 1e-12` 但恶化 ECE/Brier；最优阈值 $t^*$ 精确命中 |
