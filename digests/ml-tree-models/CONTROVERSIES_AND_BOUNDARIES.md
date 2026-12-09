# 机器学习与树模型直觉（LightGBM 专精）——核心学术分歧、适用边界、一手勘误与防洗脑红线

> **文档定位**：本报告严格遵循 `AGENTS.md` **铁律 2（来源绝对诚实）** 与 **铁律 3（完整知识底稿先于网页课）**，100% 立足于 `digests/ml-tree-models/chunks/` 全部 **90/90 已通过 `verify_coverage.py` 核验的完整通读精读笔记**（共 8 份完整公开原著/原论文/官方文档），系统梳理树模型与 LightGBM 领域最容易被营销话术、二手博客与盲目调参教程遮蔽的**理论分歧、数学前提、失效边界、一手文献勘误与工程暗坑**。本文档是后续课程撰写（`web/src/courses/ml-tree-models/`）与红队专业审稿（`reviews/ml-tree-models/01_fact_check.md`）的**硬性防洗脑基线**。

---

## 来源诚实声明与一手文献索引

### 一、本期已 100% 全本通读的 8 份一手来源（唯一允许直接引用的文献池）

| 简称 | 一手文献全称与版本 | `doc_id`（`reading_ledger.json`） | 覆盖范围与块数 |
|---|---|---|---|
| **`Doc01`** | Gareth James, Daniela Witten, Trevor Hastie, Robert Tibshirani & Jonathan Taylor (2023), *An Introduction to Statistical Learning with Applications in Python (ISLP)* | `public_sources_01_islp_complete_a672ba` | PDF p.1–613（71 块；因省略空白页，引用同时标注 `PDF p.X / 书p.Y`） |
| **`Doc02`** | Jerome H. Friedman (2001), *Greedy Function Approximation: A Gradient Boosting Machine* | `public_sources_02_friedman_2001_gbm_c973c7` | p.1–39（5 块；1999 `dvips` 位图字体经 300-DPI OCR 与原页扫描复核） |
| **`Doc03`** | Tianqi Chen & Carlos Guestrin (2016), *XGBoost: A Scalable Tree Boosting System* (KDD'16 / `arXiv:1603.02754v3`) | `public_sources_03_chen_guestrin_2016_xgboost_1e3cb1` | p.1–13（4 块） |
| **`Doc04`** | Guolin Ke, Qi Meng, Thomas Finley, Taifeng Wang, Wei Chen, Weidong Ma, Qiwei Ye & Tie-Yan Liu (2017, NeurIPS), *LightGBM: A Highly Efficient Gradient Boosting Decision Tree* | `public_sources_04_ke_2017_lightgbm_480dad` | p.1–9（2 块） |
| **`Doc05`** | Scott M. Lundberg & Su-In Lee (2017, NeurIPS), *A Unified Approach to Interpreting Model Predictions* (`arXiv:1705.07874v2`) | `public_sources_05_lundberg_lee_2017_shap_a4729c` | p.1–10（2 块） |
| **`Doc06`** | Microsoft LightGBM Official `docs/Features.rst`（完整逐字未删节） | `public_sources_06_lightgbm_docs_features_40edb0` | L1–L316（1 块） |
| **`Doc07`** | Microsoft LightGBM Official `docs/Parameters.rst`（完整逐字未删节） | `public_sources_07_lightgbm_docs_parameters_8a3be9` | L1–L1492（4 块） |
| **`Doc08`** | Microsoft LightGBM Official `docs/Parameters-Tuning.rst`（完整逐字未删节） | `public_sources_08_lightgbm_docs_parameters_tuning_39518b` | L1–L224（1 块） |

### 二、未收录资料诚实声明（严禁假装读过或伪造页码）

依据 `sources/ml-tree-models/MISSING_SOURCES.md`，以下 6 份经典著作/论文因版权或范围原因**未落盘于 `sources/ml-tree-models/`，也未被通读**：
1. **Marcos López de Prado (2018)** *Advances in Financial Machine Learning (AFML)* —— 本文档在探讨金融时序重叠标签泄露时，将 **Purged & Embargoed K-Fold CV** 严格标注为**工程实践防泄露原则**，绝不假装引用 `AFML` 原书章节、定理或实验。
2. **Christoph Molnar (2022–2025)** *Interpretable Machine Learning* —— 本文档关于 Permutation Importance 在强共线性下制造“离流形样本”的说明仅作为**方法论边界提示**（并与已通读的 `Doc02` Eq. 51/56 及 `Doc05` Eq. 10/11 逻辑闭环），绝不冒充读过 Molnar 原书。
3. **Scott M. Lundberg et al. (2020)** *Nature Machine Intelligence*（TreeSHAP 完整期刊论文）—— 本期已通读 `Doc05`（2017 NeurIPS 原论文，尚无 TreeSHAP）与 `Doc06`/`Doc07`（LightGBM 内置路径依赖 `QuadratureTreeSHAP` / `predict_contrib` 官方说明），不假装读过 2020 年论文全文。
4. **Aurélien Géron (2022)** *Hands-On ML*、**Hastie, Tibshirani & Friedman (2009)** *ESL*、**Prokhorenkova et al. (2018)** *CatBoost* —— 均未落盘、未通读，不编造其内容或对比数字。

> **性质标签约定**：下文涉及的论断均按性质显式区分：`[数学定理/硬规则]`（由模型结构或公理严格决定，无例外）、`[实证统计规律]`（有明确实验数据集与量化结果支撑，但依赖数据分布）、`[实战经验法则/工程原则]`（来自官方文档或跨领域防坑共识，非普适定理）。

---

## 第一章：模型范式边界与算法架构的跨文献核心分歧

### 1.1 树模型 vs 线性模型 vs 神经网络（打破“LightGBM 天下无敌”与“深度学习碾压一切”双端迷思）

**核心结论 `[数学定理/硬规则 + 实证统计规律]`**：不存在统治所有问题的单一算法（No Free Lunch，`[Doc01, PDF p.39 / 书p.29]`）。高灵活性模型绝不自动等于更高的预测精度——即使任务目标纯为预测（例如股价预测），低灵活性模型也常常显著击败高灵活性模型，因为后者极易拟合样本噪声导致方差爆炸 `[Doc01, PDF p.35, 37–44 / 书p.25, 27–34]`。

| 场景与数据结构 | 相对占优范式 | 树模型（含 LightGBM）的具体软肋与一手证据 | 关键反例/反洗脑警示 |
|---|---|---|---|
| **真实边界为线性或对角倾斜超平面** | **线性模型**（OLS / Logistic / LDA / Ridge / Lasso） | 决策树递归二分切分只能产生**轴对齐超矩形（axis-aligned hyper-rectangles）**（`[Doc01, PDF p.341–342, 348–349 / 书p.334–335, 341–342]`，Eq. 8.8 vs Eq. 8.9）。**ISLP Fig. 8.7 上行**直观证明：当真实决策边界是 $45^\circ$ 对角线时，树模型只能用笨拙的锯齿阶梯去逼近，分裂效率极低且泛化输给线性分类器；此外，树模型虽对单变量单调变换不变，但**对多变量线性旋转不具有不变性** `[Doc02, p.36]`。 | ISLP Fig. 8.3 还指出，甚至某些简单的矩形空间划分都**不可能**由递归二分切分（“断头台切法”）生成 `[Doc01, PDF p.342 / 书p.335]`；且树是分段常数近似，在极度光滑低噪曲面上尾部极小误差不如样条/MARS（但 MARS 在异常值上 RMSE 会暴增 30% 以上）`[Doc02, p.18–19]`。 |
| **小样本、强线性真实关系、或 $p \approx n / p > n$** | **OLS / Ridge / Lasso / Relaxed Lasso** | 树模型属于非参数局部方法，需要足够大样本才能在每个子区域稳定估计；小样本下强行上高灵活性非线性模型极易过拟合 `[Doc01, PDF p.31–32, 41 / 书p.21–22, 31]`。ISLP Fig. 2.10 显示当真实函数近似线性时，仅 2 个自由度的线性回归大幅碾压灵活样条；Fig. 6.5/6.8/6.9/6.13（$n=50, p=45$）显示真实线性关系下 Ridge（稠密信号）与 Lasso（稀疏信号）以极小方差稳定胜出 `[Doc01, PDF p.251, 255–261 / 书p.243, 247–253]`。 | **`Hitters` 经典标杆反例**（$n=263, p=19$，`[Doc01, PDF p.432–434 / 书p.425–427]` Table 10.2–10.3）：4 变量的 **Relaxed Lasso** 拿到测试集 **MAE = 224.8**，同时击败 OLS（254.7, $R^2=0.56$）、标准 Lasso（252.3）和拥有 **1,345 个参数**的神经网络（257.4, $R^2=0.54$）。 |
| **超高维噪声特征淹没真实信号** | **强正则化线性/稀疏模型**（但所有模型都会退化） | 非参数局部方法面临惨烈维度灾难：ISLP Fig. 3.20（$n=50$）证明仅加入 $p \ge 4$ 维纯噪声，KNN 的 MSE 就暴涨 10 倍以上并败给线性回归 `[Doc01, PDF p.123–124 / 书p.114–115]`。TreeBoost 凭借内部特征选择比 KNN 抗噪得多 `[Doc02, p.36]`，但绝非免疫——ISLP Fig. 6.24 证明即使带正则化的模型，在无关噪声特征从 $p=20$ 暴增到 $2{,}000$ 时测试 MSE 仍会近乎翻倍 `[Doc01, PDF p.273–274 / 书p.265–266]`。 | 任何“树模型不怕垃圾特征、全扔进去让 LightGBM 自己挑”的说法都是**严重误导**（在低信噪比、小样本与 Leaf-wise 贪心分裂下，垃圾高基数特征会被频繁误选切分，详见 §1.2 与 §3.1）。 |
| **图像、音频、原始长文本、复杂感知序列** | **深度学习（CNN / RNN / LSTM / Transformer）** | 深度学习之所以在 2010 年后在视觉/语音/NLP 逆转 2000 年代统治地位的 RF/Boosting/SVM `[Doc01, PDF p.406 / 书p.399]`，靠的不是“层数玄学”，而是针对感知数据的**结构归纳偏置**：CNN 的局部感受野与空间权重共享 `[Doc01, PDF p.414–418 / 书p.407–411]`、RNN/LSTM 的跨时间步权重共享 `[Doc01, PDF p.423–427 / 书p.416–420]`。在 MNIST（$60\text{k}/10\text{k}, p=784$，Table 10.1）上，NN+Dropout 错分率仅 **1.8%**、NN+Ridge **2.3%**，远胜多项 Logistic（7.2%）与 LDA（12.7%）`[Doc01, PDF p.413 / 书p.406]`；CIFAR-100 上 CNN 超过 75% 准确率 `[Doc01, PDF p.418 / 书p.411]`。 | **反过来也要打破“深度学习万能”迷思**！<br>1. **IMDb 词袋文本**（$25\text{k} \times 10\text{k}$，仅 1.3% 非零）：极简 **Lasso Logistic（~88%）** 打平两层全连接神经网络（~88%）、逼平 LSTM（87%），并**碾压 Simple RNN（76%）** `[Doc01, PDF p.421–422, 427 / 书p.414–415, 420]`；<br>2. **NYSE 金融日度序列**（$T=6{,}051$）：仅 **16 参数**的线性 AR(5)（$R^2=0.41 \to 0.46$ 加星期哑变量）完全打平 **205 参数**的 RNN（$0.42 \to 0.46$）`[Doc01, PDF p.431 / 书p.424]`；<br>3. **ResNet50 离谱错判**（Fig. 10.10）：拉远景的老鹰被判成 `fountain (0.35)`，猫被判成 `Old English sheepdog (0.82)` `[Doc01, PDF p.420 / 书p.413]`。 |
| **高基数 ID 类稀疏表格（如广告点击日志）** | **深度嵌入模型 / 树+神经网络融合** | 即便在 2015 年 Kaggle 29 份夺冠方案中 XGBoost 占据 17 席，其中仍有 **9 份是 XGBoost 与神经网络集成** `[Doc03, p.1]`。Chen & Guestrin 在 Criteo 实验明确承认：**“树模型更擅长处理连续特征”（a tree based model is better at handling continuous features）**，因此不得不先把 26 个高基数类别 ID 离线转化成历史平均 CTR 与出现次数，再喂给树模型 `[Doc03, p.8]`。 | **ISLP §10.6 奥卡姆剃刀准则** `[Doc01, PDF p.433–434 / 书p.426–427]`：深度学习仅在**样本量极大**且**无需高可解释性**时最具吸引力；中低维表格数据切忌盲目崇拜深度模型，也不应盲目迷信“纯 LightGBM 单挑万物”。 |

> **附：关于「Double Descent（双下降）」的反洗脑澄清（ISLP §10.8）** `[Doc01, PDF p.439–442 / 书p.432–435]`
> 近年来流行用“双下降现象”宣称“传统偏差-方差权衡已经过时、模型越复杂越好”。ISLP §10.8 明确驳斥了这种曲解：双下降仅在**无正则化、高信噪比（如自然样条演示中 $\text{SNR}=5.9$）、过参数化插值寻找最小范数解**的特定条件下出现；一旦引入恰当正则化（Ridge / Weight Decay / Early Stopping / 树深度限制），模型根本不会去插值噪声，**正则化非插值模型在带噪声表格数据上几乎总是优于过参数化插值模型**——因此，**偏差-方差权衡在树模型中依然是不可违背的铁律**。

---

### 1.2 Leaf-wise（LightGBM）vs Level-wise（XGBoost）在小样本、高噪声下的过拟合与底层近似边界

#### 先破除一个高频历史归属误区 `[硬规则/文献事实]`
很多中文博客声称“直方图算法和 Leaf-wise 生长是 LightGBM 发明的”。**完全错误**：
- 直方图加速切分早已有之（CLOUDS 1998、McRank 2007、pGBRT 2011、XGBoost `hist`），Ke et al. (2017) 明确将直方图归功于前人工作 `[Doc04, p.2, 9]`；
- Leaf-wise（Best-first）按最大增益优先分裂同样源自前人（Haijian Shi 2007，`[Doc06, L53, L290]`）；
- Ke et al. (2017) 的**两项真正原创算法贡献**是 **GOSS（Gradient-based One-Side Sampling）** 与 **EFB（Exclusive Feature Bundling）** `[Doc04, p.1–2]`。另注：`Doc06, L12` 称 XGBoost 默认 pre-sorted 属于 2016–2017 年历史语境，现代 XGBoost 已广泛采用 `hist`。

#### 核心分歧 1：Leaf-wise 在小样本、低信噪比下的过拟合陷阱
- **机制真相 `[数学定理/硬规则]`**：在叶子总数 `#leaf` 相同的前提下，Leaf-wise 每次只挑全局损失下降最大的单个叶子分裂，因此比逐层对称生长的 Level-wise 取得更低的训练损失与更快收敛 `[Doc04, p.6; Doc06, L53–56]`；但代价是它会**长出极深、极不对称的“细长针状单支”**去死磕局部噪声点——LightGBM 官方 `Features.rst` 与 `Parameters-Tuning.rst` 反复警告：**当 `#data` 较小时，Leaf-wise 极易过拟合** `[Doc06, L54–56; Doc08, L19–39]`。
- **跨框架迁移的头号参数杀手（`num_leaves` vs `2^max_depth`）** `[实战经验法则]`：从 XGBoost 迁移到 LightGBM 时，**绝对禁止**机械套用 `num_leaves = 2^max_depth`！官方文档明确举出反例：当 Level-wise 在 `max_depth=7` 表现良好时，若在 LightGBM 直接设 `num_leaves=127`（注：$2^7=128$，文档此处 `127` 为微小算术笔误，见 §5.1）会导致**严重过拟合**；必须严格保持 **`num_leaves < 2^max_depth`**（例如设为 `70` 或 `80`）才能在同等深度上限下击败 Level-wise `[Doc08, L25–31]`。
- **`max_depth` 常见误解** `[硬规则]`：在 LightGBM 中设定 `max_depth > 0` **并不会**把算法切换成 Level-wise！树**依然按 Leaf-wise 生长**，只是到达 `max_depth` 的叶子不再允许继续分裂 `[Doc06, L56; Doc07, L353]`。
- **低信噪比/小样本必配防线与隐藏暗坑**：
  1. **`min_data_in_leaf` 的 Hessian 近似暗坑**：文档推荐大数据设为数百到数千，太大会欠拟合 `[Doc08, L33–36]`；但鲜为人知的是，LightGBM 官方明确提示 **`min_data_in_leaf` 底层基于 Hessian 近似实现，因此偶发情况下你仍可能观察到实际样本数少于 `min_data_in_leaf` 的叶子节点** `[Doc07, L361]`！
  2. **`min_sum_hessian_in_leaf` 的损失函数尺度依赖**：MSE 下二阶导 $h_i \equiv 1$（等价于样本数下限）；但在二分类 Log-Loss 下 $h_i = p_i(1-p_i)$，预测概率接近 0 或 1 的极确定样本贡献极小 Hessian，因此同一阈值在不同目标函数下的正则化力度完全不同 `[Doc07, L363–365; Doc08, L94]`。
  3. **正则化组合拳**：必须联动 `max_depth`、`num_leaves < 2^max_depth`、`min_data_in_leaf`、`min_sum_hessian_in_leaf`、`lambda_l2`、`lambda_l1`、`min_gain_to_split`、`extra_trees` 以及叶值递归平滑 `path_smooth`（$w_{\text{smooth}} = \frac{n w + s w_p}{n + s}$，注意启用 `path_smooth > 0` 强制要求 `min_data_in_leaf >= 2`）`[Doc07, L489–503, L667–681; Doc08, L70–94]`。
  4. **四个高频工程暗坑（静默失效/反效果）**：
     - **暗坑 A（`bagging_fraction` 空转）**：仅设 `bagging_fraction < 1.0` 而忘记把 `bagging_freq` 从默认 `0` 改为正整数，**行采样完全不会生效**；且 LightGBM 的 bagging 是**无放回随机子采样（without resampling）**，并非经典有放回 Bootstrap `[Doc07, L367–375; Doc08, L173–175]`！
     - **暗坑 B（`feature_pre_filter` 复用 `Dataset` 静默丢特征）**：默认 `feature_pre_filter=true` 会在构建 `Dataset` 时按当时的 `min_data_in_leaf` 永久过滤掉“不可分裂”的特征；如果在 Optuna/网格搜索中复用同一个 `Dataset` 对象去调小 `min_data_in_leaf`，那些特征**已经永久消失且不会报错** `[Doc07, L867–873; Doc08, L126–135]`！
     - **暗坑 C（`feature_fraction` vs `feature_fraction_bynode`）**：`feature_fraction` 按树采样可以加速训练，但 `feature_fraction_bynode` 按节点采样**无法加速训练**；两者同设时效果相乘（`feature_fraction * feature_fraction_bynode`）`[Doc07, L427–443]`。
     - **暗坑 D（列采样并非永远更好——XGBoost 反例）**：`Doc03` Table 3 vs Table 4 显示，高维 Yahoo! LTRC（$m=700$）上 `colsample=0.5` 提速 40% 且 NDCG 微升（`0.7892 -> 0.7913`）；但在**低维稠密 Higgs-1M（$m=28$）**上，`colsample=0.5` 反而令测试 AUC **明显下降**（`0.8304 -> 0.8245`）`[Doc03, p.8]`！

#### 核心分歧 2：直方图分桶（`max_bin`）vs 精确切分 / 加权分位数草图的精度-正则化权衡
- **精度代价 `[实证统计规律]`**：XGBoost 论文 Fig. 3（Higgs-10M）证明，若全局分位数分桶过于粗糙（`global eps=0.3`），测试 AUC 会暴跌超过 **0.02**（`~0.800` vs 精确切分 `~0.823`）；并且**无加权等频分位**会把大量桶浪费在低曲率（$h_i \approx 0$）样本区，这也是 XGBoost 引入以二阶导 $h_i$ 为权重的 Weighted Quantile Sketch 的根本原因（前提要求损失函数凸、$h_i \ge 0$）`[Doc03, p.4, 11–12]`。
- **速度、内存与正则化的双刃剑 `[实战经验法则]`**：LightGBM 默认 `max_bin=255`（恰好塞进 1 字节 `uint8_t`，节点分裂复杂度从 $O(\#\text{data}\cdot\#\text{feature})$ 降至 $O(\#\text{bin}\cdot\#\text{feature})$，`[Doc04, p.2; Doc07, L813]`）。调小 `max_bin` 会加速且起到**离散化正则化（抗噪）**作用，但会牺牲训练集精细切分精度；调大 `max_bin` 提升拟合精度却增大内存与过拟合风险 `[Doc08, L137–151, L189, L202]`。此外，用于建桶抽样的 `bin_construct_sample_cnt`（默认 `200,000`）若在稀疏数据上设得过小，会引发建桶误差甚至训练报错与精度崩塌 `[Doc07, L833–841]`。

#### 核心分歧 3：GOSS 与 EFB 的理论边界与现实失效场景（打破“无损免费 20 倍加速”幻觉）

| LightGBM 原创算法 | 核心数学前提 | 明确失效边界与一手反例 |
|---|---|---|
| **GOSS**（基于梯度的单边采样）`[Doc04, p.3–5, 7–8]` | 保留前 $a$ 大梯度样本 $A$，从剩余小梯度 $A^c$ 中随机抽取 $b\cdot n$ 样本 $B$，并将 $B$ 的梯度放大 $\frac{1-a}{b}$ 倍以维持分布近似。Theorem 3.2（Eq. 2）给出分裂增益近似误差界：<br>$\mathcal{E}(d) \le C_{a,b}^2 \ln(1/\delta)\max\left\{\frac{1}{n_l^j(d)}, \frac{1}{n_r^j(d)}\right\} + 2 D C_{a,b}\sqrt{\frac{\ln(1/\delta)}{n}}$，<br>其中 $C_{a,b}=\frac{1-a}{\sqrt{b}}\max_{x_i\in A^c}\lvert g_i\rvert$。 | 1. **小样本与极端偏斜分裂失效 `[数学定理]`**：误差界以 $O(1/\sqrt{n})$ 收敛的前提是左右子节点足够平衡——**$n_l^j(d), n_r^j(d) \ge O(\sqrt{n})$** `[Doc04, p.4–5]`。小数据集或深层不平衡叶子上 $\max(1/n_l, 1/n_r)$ 骤增，增益估计偏差剧增。<br>2. **无长尾梯度分布时反不如均匀随机采样 `[数学定理]`**：同等总采样率 $\beta=a+b$ 下，GOSS 理论界优于均匀 SGB 的充要条件为 $\frac{\alpha_a}{\sqrt{\beta}} > \frac{1-a}{\sqrt{\beta-a}}$（$\alpha_a = \frac{\max_{A\cup A^c}\lvert g_i\rvert}{\max_{A^c}\lvert g_i\rvert}$）`[Doc04, p.5]`。例如 $\beta=0.1, a=0.05$ 时要求 $\alpha_a > 1.344$；当样本梯度分布均匀、缺乏长尾重残差（$\alpha_a \approx 1$）时，GOSS 的理论误差界**反而劣于均匀采样**。<br>3. **次线性加速真相 `[实证统计规律]`**：即便只采样 10%–20% 数据建树，**实测仅快 ~1.23x–2.54x（论文称“nearly 2x”）**，因为每轮迭代仍须在 **100% 全量数据**上计算预测与梯度 `[Doc04, p.7–8, Table 2]`。<br>4. **理论缺口**：Theorem 3.2 仅基于一阶方差增益（常数 Hessian），未计入二阶导 $h_i$ 与 $L_2$ 正则 $\lambda$ `[Doc04, p.4]`；且作者承认**最优 $(a,b)$ 选择仍是未解开放问题** `[Doc04, p.8]`；另外**绝对不可直接丢弃小梯度样本**（否则扭曲数据分布，精度崩坏 `[Doc04, p.3]`）。 |
| **EFB**（互斥特征捆绑）`[Doc04, p.5–8]` | 假设数据为**高维高度稀疏特征空间**（如 One-Hot、词袋），大量特征几乎从不同时取非零值（冲突率 $\gamma \approx 0$），从而可归约为图着色问题并偏移值域合并为少量 Bundle，将直方图复杂度从 $O(\#\text{data}\cdot\#\text{feature})$ 降至 $O(\#\text{data}\cdot\#\text{bundle})$。 | 1. **在稠密表格（金融因子、物理传感、业务指标）上几乎完全失效 `[实证统计规律]`**：Ke et al. (2017) Table 2 的 **LETOR 稠密数据集（$m=136$）**提供铁证：`lgb_baseline`（`0.49s`）开启 EFB 变为 `EFB_only`（`0.46s`），**仅加速 1.07x（约 6.5%）**！与之形成刺眼反差的是稀疏高维集（Allstate / Flight / KDD10 / KDD12）上 **5.15x–8.55x** 的巨大加速 `[Doc04, p.7–8, Table 2]`。作者在结论明确把“将 EFB 推广至非稀疏特征”列为**尚未解决的未来工作** `[Doc04, p.8]`。<br>2. **允许冲突（$\gamma > 0$）引发值覆写污染**：Algorithm 4 的合并语句 `newBin[i] <- F[j].bin[i] + binRanges[j]` 在同一行出现多特征非零冲突时会直接**覆盖**先遍历特征的值；论文给出的精度损失界 $O([(1-\gamma)n]^{-2/3})$ 依赖随机污染假设，且**主论文全部实验均强制 $\gamma=0$**（非零冲突实验未放正文）`[Doc04, p.5–8]`。<br>3. **公平对比辨伪**：Table 2 显示不开启 GOSS/EFB 时，`lgb_baseline` 在 Allstate（`6.07s` vs `2.63s`）与 Flight Delay（`1.39s` vs `1.05s`）上**反而慢于 `xgb_his`**；而 Table 3 中 LETOR 上 LightGBM 领先 XGBoost 的 0.03 NDCG 源自 `lgb_baseline` 本身（排序目标/超参设定差异），并非 GOSS/EFB 带来的精度增益 `[Doc04, p.7]`。 |

---

### 1.3 Boosting（GBDT）vs Bagging / Random Forest 的根本分歧与损失函数争议

#### 核心分歧 1：随机森林“树越多不会过拟合”的精确含义 vs 通俗谣言
- **精确数学含义 `[数学定理/硬规则]`**：在 Bagging 与 Random Forest 中，各棵树 $\hat{f}^{*b}(x)$ 是在独立同分布重抽样（及随机选特征）下**并行独立**训练的。增大树的数量 $B$，只是在降低蒙特卡洛抽样平均的方差：若单棵树方差为 $\sigma^2$、任意两棵树间相关系数为 $\rho$，集成方差为 $\rho\sigma^2 + \frac{1-\rho}{B}\sigma^2$。随着 $B \to \infty$，后一项趋于 $0$，测试误差**渐近收敛到一个平稳平台而不会随 $B$ 增大发散反弹**（如 ISLP `Boston` 上 Bagging 从 $B=100$ 增到 $500$，测试 MSE 从 `14.63` 平稳至 `14.61`）`[Doc01, PDF p.351–354, 367 / 书p.344–347, 360]`。
- **三大反洗脑纠偏（绝不能混为一谈！）**：
  1. **不随 $B$ 过拟合 $\neq$ 随机森林不会过拟合**：每一棵未剪枝深树本身都在过拟合训练噪声，集成平均无法把树间相关性下界 $\rho\sigma^2$ 消零；若样本极噪、特征极冗余或单树过深，随机森林测试集照样可能过拟合（需通过调节 `m`、`max_depth`、`min_samples_leaf` 控制）。
  2. **测试误差永远不会降到 0**：无论 $B$ 多大，测试误差受限于不可约噪声方差 $\text{Var}(\epsilon)$（分类为贝叶斯错误率）`[Doc01, PDF p.42, 46 / 书p.32, 36]`。
  3. **随机森林并非必然击败 Bagging（ISLP `Boston` 经典反例）** `[Doc01, PDF p.367–368 / 书p.360–361]`：在 `Boston` 房价数据上，**随机森林（`max_features=6`）的测试 MSE 为 `20.04`，大幅惨败给普通 Bagging（`max_features=12`）的 `14.63`**！原因在于 `lstat`（重要性 `0.369`）与 `rm`（`0.334`）合计贡献超过 70% 的核心信号，强行限制特征子集使约一半分裂被迫屏蔽最强特征，注入了巨大偏差！
  4. **OOB 误差的有限样本波动警告**：虽然 OOB 误差理论上等价于 LOOCV，但在 ISLP `Heart` 数据（Fig. 8.8）中 OOB 误差明显低于真实测试误差——作者明确指出这纯粹是**有限样本偶然性（"by chance"）**，切勿把单次 OOB 低于测试集强行解读为理论特性 `[Doc01, PDF p.351 / 书p.344]`。

#### 核心分歧 2：GBDT 的迭代次数 $B$（$M$）过大**必然会**过拟合，以及 $\nu$-$M$-$J$ 三角权衡
- **GBDT 随迭代次数过拟合的铁证 `[实证统计规律]`**：与 Bagging/RF 的并行降方差截然不同，Boosting 是**串行拟合前序残差**（降偏差为主）。如果迭代次数 $B$（或 $M$）过大，模型会开始把残差中的纯噪声逐轮刻入新树，导致测试误差先降后升！
  - **ISLP Fig. 8.13（`Heart` 数据）** `[Doc01, PDF p.356, 359–360 / 书p.349, 352–353]`：将 Boosting 与 BART（$K=200$，10,000 次 MCMC 采样）直接对比——BART 测试误差随迭代保持平坦且训练/测试差极小，而 **Boosting 在几百轮后测试误差明显回升，训练误差却持续逼近零**。
  - **Friedman (2001) Table 1 & Fig. 1（学习率 $\nu$ 与最佳轮数 $M^*$）** `[Doc02, p.13–15]`：不加收缩（$\nu = 1.0$）时，`LS_TreeBoost` 在仅仅 **$M^* = 15$ 轮**就达到最佳误差（`0.48`），`L2_TreeBoost` 的偏差（deviance）在第 **$M^* = 20$ 轮**就见底（`0.60`），此后迅速过拟合；将学习率降至 $\nu = 0.06$ 后，最佳轮数推迟到 $M^* = 326\text{–}1000$，同时测试误差**大幅降低约 33%**（LS: `0.48 -> 0.32`，LAD: `0.57 -> 0.35`，Deviance: `0.60 -> 0.44`）。
- **增量收缩 vs 全局缩放之谜与算法趋同现象** `[Doc02, p.14, 21–22]`：
  - Friedman 发现，如果先以 $\nu=1$ 训完树再事后统一乘缩放因子 $\gamma$（全局收缩 Eq. 38），几乎毫无改善；只有**每步增量收缩**（Eq. 36）才能根本改变每轮残差分布与后续树的分裂路径 `[Doc02, p.14]`。
  - 更震撼的“反玄学”结论（Fig. 4–5）：无收缩时 `LK_TreeBoost`、`LogitBoost`、`AdaBoost.MH` 三者误差相差可超 15%；但一旦各自启用 $\nu=0.1$ 收缩，**三大算法之间的性能鸿沟几乎彻底消失**（`LK_TreeBoost` 配 $\nu=0.05$ 的测试误差曲线甚至与 `LogitBoost(0.1)` 几乎重合）`[Doc02, p.21–22]`！这证明许多论文吹嘘的“Boosting 变体魔改优势”，很大一部分只是未充分调低学习率造成的假象。
- **树规模 $J$（叶子数）= 交互阶数硬上限 `[数学定理/硬规则]`**：一棵 $J$ 叶树（$d = J-1$ 次分裂）最多只能表达 **$\min(J-1, n)$ 阶变量交互** `[Doc01, PDF p.356 / 书p.349; Doc02, p.22–24]`。$J=2$（决策桩 `depth=1`）是**严格无交互的纯加性主效应模型**——在几乎无交互的 `Demographic` 数据上表现极佳（`0.60` vs $J=21$ 的 `0.59`，`[Doc02, p.35, Table 5]`），但在强交互目标函数上产生高达 **+23.2%** 的额外误差（Fig. 6）；反过来过大的 $J$（如 $J=21$）在弱交互数据上同样因高方差伤及泛化（+3.7% vs $J=11$ 的 +2.2%）`[Doc02, p.23–24]`。

#### 核心分歧 3：Friedman (2001) 损失函数选择争议（L2 平方损失 vs L1/LAD vs Huber 鲁棒损失）
- **输入 $X$ 异常值 vs 输出 $y$ 异常值的生死区分 `[数学定理/硬规则]`**：许多初学者误以为“树模型不怕异常值”。Friedman (2001) 给出最精准的界定：**所有基于树的 Boosting 都对输入特征 $X$ 的异常值免疫**（因为分裂仅依赖排序分位点，具有单调变换不变性），**但只有 `LAD`（L1）与 `Huber (M)` 对输出标签 $y$ 的异常值/重尾噪声鲁棒——默认 `LS`（L2 平方损失）面对 $y$ 异常值会灾难性崩溃** `[Doc02, p.17–18, 36]`！
- **正态误差 vs 重尾 Slash 误差的定量对决（Friedman Fig. 2，100 个随机目标函数，SNR 1:1）** `[Doc02, p.17–18]`：
  - **干净正态误差**：`LS_TreeBoost` 73/100 夺冠（平均超额误差仅 +0.2%），`M_TreeBoost`（Huber, $\alpha=0.9$）27/100 夺冠（+0.9%，几乎无损），`LAD_TreeBoost` 0/100（效率损失 +7.4%）。
  - **重尾 Slash 误差（$\varepsilon = s \cdot u/v$）**：**`LS_TreeBoost` 彻底崩溃**——平均相对误差高达 **`0.95`（仅解释 5% 的方差，比最优算法惨输 +364.6%，0/100 胜）**！而 **`M_TreeBoost`（Huber）以 68/100 夺冠（平均超额仅 +1.0%）**，`LAD_TreeBoost` 32/100 胜（+4.1%）。（反例边界：在离散无极端异常值的 `Demographic` 数据上，三者差异微乎其微 `0.57–0.63` `[Doc02, p.35, Table 5]`。）
- **L1 损失在二阶泰勒框架下的工程边界 `[数学定理/硬规则]`**：XGBoost 与 LightGBM 现代框架依赖二阶泰勒展开（Eq. 3–6）与 $h_i$ 加权分位数草图，要求损失函数凸且二阶可导（$h_i > 0$）`[Doc03, p.2–4]`；但纯 L1/MAE 损失几乎处处二阶导 $h_i \equiv 0$，叶值更新必须改为样本残差**中位数**而非牛顿步长 $-\sum g_i / (\sum h_i + \lambda)$ `[Doc02, p.7]`。这也直接导致 LightGBM 中 `linear_tree=true` 明确**不支持 `regression_l1`** `[Doc07, L807]`。另附一个致命参数坑：LightGBM 中 Huber 与 Quantile 共用参数 `alpha`（默认值 **`0.9`**），如果你用 `objective=quantile` 想做中位数回归却忘记手动改 `alpha=0.5`，模型会悄悄拟合**第 90 百分位数** `[Doc07, L1170–1174]`！

---

## 第二章：验证与泄露边界——为何普通 K-Fold 在时间序列、分组数据与金融预测中灾难性失效

### 2.1 i.i.d. 假设的崩塌：时间自相关与分组/群聚相关性

**核心定理 `[数学定理/硬规则]`**：标准随机 K-Fold 交叉验证与 Bootstrap 的无偏性/一致性，严格建立在观测样本**独立同分布（i.i.d.）**的假设之上 `[Doc01, PDF p.214, 222 / 书p.206, 214]`。一旦该假设被打破，随机划折不仅低估泛化误差，还会制造虚假的“高 $R^2$ / 高准确率”幻觉：

1. **时间序列自相关（Autocorrelation）**：ISLP Ch. 3.3.3（Fig. 3.10）直观展示了误差相关系数 $\rho = 0.5, 0.9$ 时的相邻追踪（tracking）现象，指出时间序列误差高度正相关会导致标准误被严重低估、置信区间大幅过窄 `[Doc01, PDF p.110–111 / 书p.101–102]`。在 Ch. 10 的 **NYSE 日度交易量序列**（Fig. 10.15）中，`log_volume` 即使在**滞后 20 个交易日**时自相关系数依然**超过 0.2**——因此**绝对不能**用随机抽样划分训练/测试集，必须按时间轴严格截断（如 `1980-01-02` 之后为测试集），并剔除一切同日特征防止前视泄露（look-ahead leakage）`[Doc01, PDF p.428–430, 467–468 / 书p.421–423, 460–461]`。
2. **金融市场时序留出的经典打脸反例（ISLP `Smarket`）** `[Doc01, PDF p.185–186 / 书p.176–177]`：在 2001–2005 年标普 500 涨跌预测中，全样本拟合准确率看似有 `52.2%`；但按时间严格用 2001–2004 训练、2005 测试，准确率瞬间跌至 **`48.02%`（不如抛硬币，更远低于 2005 年“全猜上涨”的 56% null rate）**！同样，ISLP `Weekly` 数据亦强制用 1990–2008 训练、2009–2010 测试 `[Doc01, PDF p.206 / 书p.197]`。如果此处误用随机 K-Fold，模型可以利用 $t-1$ 与 $t+1$ 的市场环境去“夹击预测”$t$ 日，得到严重虚高的假表现。
3. **分组/群聚相关性（Grouped / Clustered Data）**：ISLP Ch. 3.3.3 特别提醒，即使不是时间序列，只要样本来自**同一家庭、同一受试者、同一饮食或环境分组**，误差同样存在组内正相关；书中的极端思维实验证明，哪怕仅仅把数据原样复制一遍，表面标准误也会凭空缩小 $1/\sqrt{2}$ 倍，产生虚假统计显著性 `[Doc01, PDF p.110–111 / 书p.101–102]`。在树模型中，若同一用户/患者/资产的多条记录被随机 K-Fold 拆散到训练集与验证集，高容量树模型可直接记住该实体的特征指纹，造成灾难性的乐观偏差（工程上必须按实体键做 Group K-Fold）。

### 2.2 特征筛选泄露、超参嵌套与多重检验雪崩

| 泄露/乐观偏差类型 | 错误做法 | 数学机理与一手实证铁证 | 正确防线 |
|---|---|---|---|
| **全量预筛选特征再做 CV（最致命、最普遍的泄露！）** | 先用全部 $n$ 条数据算特征相关性/重要性，挑出 Top-$k$ 特征，再把这 $k$ 个特征放进 K-Fold CV 评估模型 | ISLP Ch. 5/Ch. 6 反复强调的**反泄露铁律**：特征筛选本身是监督学习建模步骤的一部分！一旦 $y$ 在划分前参与了选特征，验证折标签就已通过特征子集泄露给训练折，导致 CV 误差严重低估真实测试误差 `[Doc01, PDF p.239–240, 247, 278–279 / 书p.231–232, 239, 270–271]`。 | **所有预处理、缺失填充、标准化、目标编码与特征筛选，必须在每一折的训练集内部重新拟合**（每折选出的特征子集 $\mathcal{M}_k$ 可以互不相同）`[Doc01, PDF p.278–279 / 书p.270–271]`。 |
| **全量标准化/缩放微泄露** | 先在全量数据上 `StandardScaler().fit_transform(X)`，再拆分训练/测试或进 CV | ISLP Ch. 6 Lab 专门对比了 `ElasticNetCV`（`pipeCV` 在 CV 外部一次性做全量标准化）与 `GridSearchCV(pipe)`（在每折内部重新拟合标准化），点明前者存在数据泄露 `[Doc01, PDF p.285 / 书p.277]`。（注：ISLP 自身在 `Caravan` `In[54]` 与 `NYSE` `In[93]` 的教学代码里也犯了全量标准化的轻微捷径错误，见 §5.1 勘误 `[Doc01, PDF p.194–195, 467]`！） | 始终使用 `Pipeline` 将变换器封装进交叉验证折内。 |
| **目标编码（Target Encoding）泄露** | 用全量数据计算高基数类别 ID 的平均标签（如平均 CTR），再训练树模型 | 直接把样本自身标签（或未来标签）编码进了特征。XGBoost 论文在 Criteo 实验中给出了教科书示范：**严格用前 10 天计算 ID 平均 CTR 与计数，仅在后 10 天上训练模型** `[Doc03, p.8]`。 | 时序上严格历史扩展窗口计算，横截面上严格折内（Out-of-Fold）计算。 |
| **把最佳 CV 分数当最终测试分数（超参过拟合 / 嵌套缺失）** | 在全量数据上做 5-Fold CV 选出最优超参 $\lambda^*$，直接汇报该最优 CV MSE 作为模型泛化能力 | ISLP Ch. 6 Lab 给出量化铁证：全量 CV 选出的最优 Lasso CV MSE 为 **`115,526.71`**，但因为所有样本都参与了选超参，该值偏乐观；在完全独立的外层留出集上实测 MSE 升至 **`132,393.84`** `[Doc01, PDF p.286–287 / 书p.278–279]`。Ch. 10 同样警告：在验证/测试集上反复调参会让验证集彻底失真 `[Doc01, PDF p.438 / 书p.431]`。 | 保留完全未触碰的外层测试集，或执行**嵌套交叉验证（Nested CV）**。 |
| **选后推断与多重检验雪崩（调参/挖因子假阳性）** | 批量试探数百个特征/超参组合，只挑验证集表现最好的那个汇报 $p$ 值或 Sharpe/AUC | 1. **选后推断失效**：`Hitters` Relaxed Lasso 在训练集选出 4 个变量后，在**未触碰的测试集**重拟合竟发现 `Walks` 的 $p = 0.9294$（完全不显著）`[Doc01, PDF p.433 / 书p.426, Table 10.3]`；<br>2. **FWER 指数爆炸**：$m=100$ 次独立检验在 $\alpha=0.05$ 下至少出现 1 个假阳性的概率高达 $1 - 0.95^{100} = \mathbf{99.4\%}$（对应 ISLP Ch. 13 股票经纪人 $2^{10}=1{,}024$ 封预测信骗局）`[Doc01, PDF p.569–574 / 书p.563–568]`；<br>3. **`Fund` 2,000 位基金经理反例**：未校正时有 13 人 $p<0.001$，但 Bonferroni（$\alpha=0.3$）仅拒绝 1 人，BH（$q=0.3$）拒绝 279 人中预期混入 ~83.7 个纯运气假阳性 `[Doc01, PDF p.573–580 / 书p.567–574]`；<br>4. **Peeking（先看数据再挑对比）**：看似极显著的 `p=0.0349` / `p=0.004` 经过 Tukey/Scheffé 校正后均不再显著 `[Doc01, PDF p.576–578 / 书p.570–572]`。 | 记录并汇报**全部尝试过的模型/特征/超参数总数**；警惕数据偷窥，采用外层时间留出与多重检验修正意识。 |
| **未来事件编码（不朽时间偏倚 Immortal Time Bias）** | 将观测窗口结束前才发生的状态（如“是否曾违约/是否接受移植”）编码为 $t=0$ 静态特征 | ISLP Ch. 11（Stanford Heart Transplant）经典警示：把患者后续是否接受移植当成基线特征，等价于要求接受者必须先活到移植日，制造巨大虚假收益 `[Doc01, PDF p.494 / 书p.488]`。 | 严格执行**时间点快照（Point-in-Time）**审计：预测时刻 $t$ 只能看到 $\le t$ 时刻真实可得的信息。 |

### 2.3 重叠标签窗口泄露与 Purged / Embargo 工程边界（严格遵守来源诚实）

- **重叠标签窗口（Overlapping Labels）的泄露机理 `[数学逻辑/工程原则]`**：在金融多日收益预测（例如每日预测未来 $h=20$ 天累计收益 $y_t = \log(P_{t+h}/P_t)$）或长周期违约/留存预测中，即便你做了简单的“顺序切分”或“分块 K-Fold”，紧邻切分边界的训练样本 $t_0$（标签覆盖 $[t_0, t_0+h]$）与测试样本 $t_0+1$（标签覆盖 $[t_0+1, t_0+h+1]$）之间存在长达 $h-1$ 天的**直接标签区间重叠**。这意味着训练集已经直接“偷看”了测试期大部分价格波动与宏观冲击；若是做非边界块交叉验证（测试块夹在前后两段训练块之间），测试块末尾标签还与后段训练特征直接重叠，形成双向信息泄露。
- **工程实践防泄露原则（Purged & Embargoed CV）**：面对重叠标签与长记忆自相关序列，行业工程实践通常采用两道物理隔离：
  1. **净化（Purging）**：从训练集中删除所有标签时间区间 $[t_{\text{start}}, t_{\text{end}}]$ 与测试集标签区间存在任何交集的样本；
  2. **禁闭隔离带（Embargo）**：在测试集结束时刻之后，再额外丢弃紧随其后的一段缓冲期训练样本，以切断滞后自相关（如前文 ISLP NYSE 所示滞后 20 日仍有 >0.2 自相关 `[Doc01, PDF p.429]`）带来的顺时泄露。
- **来源诚实强制标注（遵循铁律 2）**：上述 Purged & Embargoed 概念在本课程中**仅作为针对重叠时序标签的工程实践防泄露原则提出**。如 `sources/ml-tree-models/MISSING_SOURCES.md` 明确记录，Marcos López de Prado (2018) *Advances in Financial Machine Learning (AFML)* **未落盘于本课 8 份一手来源**，因此本知识底稿与后续网页课**严禁**假装引用 `AFML` 原书章节、页码、组合交叉验证（CPCV）推导或书中实验数据。

### 2.4 交叉验证自身的四个盲区（打破“CV 分数 = 绝对真理”迷思）

1. **LOOCV 并不比 5/10-Fold 更好（高方差陷阱）** `[Doc01, PDF p.216–217 / 书p.208–209]`：虽然 LOOCV 偏差略低于 K-Fold，但它的 $n$ 个训练集两两共享 $n-2$ 条完全相同的样本，导致各折误差高度正相关，平均后方差**反而高于** 5-Fold 或 10-Fold CV（且树模型不具备线性回归的帽子矩阵 $h_i$ 快捷公式，计算极慢）。
2. **CV 的绝对数值可能系统性高估或低估真实测试误差** `[Doc01, PDF p.216, 219 / 书p.208, 211]`：ISLP Fig. 5.6 与 Fig. 5.8 展示，CV 曲线往往与真实测试误差曲线存在整体纵向偏移（高估或低估），其真正价值通常在于**较准地定位最优复杂度的横坐标位置**，而非把绝对误差值当成上线后的精确指标。
3. **重复随机划分的“伪标准误”陷阱** `[Doc01, PDF p.228, 279 / 书p.220, 271]`：ISLP Ch. 5 Lab 特别指出，`ShuffleSplit` 重复 10 次划分算出来的分数标准差**绝不是有效的标准误**（因为不同划分间样本大量重叠、并不独立）；即便是 K-Fold 各折误差算出的 $\text{sd}/\sqrt{K}$，ISLP Ch. 6 脚注 9 也坦言它只是一个**粗糙近似（crude approximation）**。
4. **有限样本下 CV 选模可能不如不剪枝** `[Doc01, PDF p.364–365 / 书p.357–358]`：ISLP `Carseats` 实验中，经 CV 选出的剪枝树测试准确率（`72.0%`）甚至略低于未剪枝树（`73.5%`），提醒学习者小样本下 CV 本身就带有不可忽视的估计方差。

---

## 第三章：可解释性争议——特征重要性失真、PDP 局限与 SHAP 的数学前提及盲区

### 3.1 传统树特征重要性的三大失真（兼破“单棵树最可解释”旧神话）

> **先破旧神话 `[实证与专家共识]`**：教科书常宣传“如果追求可解释性，就改用单棵决策树”。Friedman (2001) §10 毫不留情地泼了冷水：**单棵小树因为极度不稳定（高方差），换一点样本整棵树结构就会面目全非，根本谈不上可靠的结构解释；而单棵大树分支成百上千，人类根本读不懂**（引用 Ripley 1996）`[Doc02, p.37]`！

在 GBDT 与 LightGBM 中，常见的三类传统特征重要性均存在结构性失真：

1. **Split-Count Importance（分裂次数重要性，LightGBM `saved_feature_importance_type=0` 默认值 `[Doc07, L719–725]`）**：
   - **机制与偏置**：只统计特征 $X_j$ 在全部树中被选为分裂节点的**总次数**，完全无视每次分裂带来的损失下降幅度。
   - **失真表现**：天生严重偏爱**高基数特征、连续数值特征与纯随机噪声列**——在树模型贪心阈值搜索下 `[Doc01, PDF p.341; Doc07, L813]`，一个拥有 255 个分桶的连续噪声变量在树的深层叶子拥有远多于二元/低基数特征的候选切分点，因而极易被频繁用来切分残差噪声，在 Split-Count 榜单上名列前茅，甚至压过真正决定全局方向的二元关键开关！
2. **Gain Importance（总增益 / MDI / Friedman $\hat{I}_j^2$，LightGBM `saved_feature_importance_type=1` `[Doc07, L719–725]`）**：
   - **启发式本质 `[一手文献自白]`**：Friedman (2001) 亲自定性 Eq. (44)–(45)（累积平方误差改进量 $\hat{I}_j^2 = \frac{1}{M}\sum_{m=1}^M \hat{I}_j^2(T_m)$）为**“纯启发式指标（purely heuristic）”**，且 Table 2 仅在**各向同性独立线性模型（$\text{Cov}(\mathbf{x}) = c\mathbf{I}_n$）**下验证了其相对排序合理性（并指出 Breiman et al. 1983 原始公式漏掉开方导致与线性系数尺度不一致）`[Doc02, p.24–25]`。
   - **训练集过拟合放大**：Gain（RSS/Gini 下降）是在**训练集**上累积计算的 `[Doc01, PDF p.352 / 书p.345]`，模型越过拟合、树越深，噪声特征窃取的虚假训练增益就越大。
   - **共线性稀释与掩盖**：ISLP 指出，在存在强共线性（如 `Credit` 中 `limit` 与 `rating` 的 $\text{VIF} > 160$ `[Doc01, PDF p.115–118 / 书p.106–109]`）或高维基因 SNP 数据（50 万个高度相关特征 `[Doc01, PDF p.274–275 / 书p.266–267]`）时，多个等价代理特征会相互抢夺或平分分裂增益，导致单个特征的重要性排名高度任意且不可复现；同时全局 Gain 彻底隐藏了特征的作用**方向（正/负）**与**非线性/交互形态** `[Doc01, PDF p.352 / 书p.345]`。对比 ISLP `Boston` 中 RF 与 BART 的重要性还可看到，不同树集成机制下的重要性陡峭度亦差异巨大 `[Doc01, PDF p.368, 370]`。
3. **Permutation Importance（置换重要性）的强相关盲区 `[方法论边界提示]`**：
   - 相比在训练集计算的 Split/Gain，在验证集上随机打乱某一特征列 $X_j$ 并观察预测损失增幅（Permutation Importance）确实避免了部分训练过拟合偏置。
   - **但存在关键反例**：当 $X_j$ 与其他特征 $X_{-j}$ 强相关时，仅独立打乱 $X_j$ 会**暴力拆散联合分布 $P(X_j, X_{-j})$**，强迫树模型去预测现实中根本不可能存在的**“离流形（off-manifold）”荒诞组合**（例如“年龄 = 5 岁且工龄 = 30 年”）；同时，未被打乱的相关代理特征 $X_{-j}$ 会在树的其余路径上部分替代 $X_j$ 的信息，导致两个强相关真因特征的置换重要性被同时严重压低。（注：此机制与 `Doc02` Eq. 51 vs 56 的边际/条件差异及 `Doc05` Eq. 10 vs 11 逻辑同源；遵守铁律 2，此处明确标注为方法论边界提示，不假装引用未收录的 `Molnar` 或 `AFML`。）

### 3.2 部分依赖图（PDP）的四大边界（Friedman 2001 §8.2）

Friedman (2001) 提出以**边际平均** $\bar{F}_s(\mathbf{z}_s) = E_{\mathbf{z}_{\setminus s}}[\hat{F}(\mathbf{z}_s, \mathbf{z}_{\setminus s})]$（Eq. 51）替代条件期望 $\tilde{F}_s(\mathbf{z}_s) = E[\hat{F}(\mathbf{z}) \mid \mathbf{z}_s]$（Eq. 56），目的是在目标函数满足**加性或乘性可分解**（Eq. 54–55）时剥离其余相关特征的混杂效应 `[Doc02, p.26–28]`。但 Friedman 本人亦明确揭示了 PDP 的四个盲区：
1. **高阶非可分解交互失效**：只要树规模 $J > 2$ 且 $z_s$ 与 $z_{\setminus s}$ 存在强交互（尤其正负斜率随其他变量反转的交互），边际平均会把正负效应互相抵消，导致 PDP 曲线看似一条“毫无作用的平线”——Friedman 坦言此时 PDP **不能提供完整描述** `[Doc02, p.27–28, 37]`。
2. **稀疏区外推风险**：PDP 会在数据分布极稀疏甚至空白的区域强行求值，因此 Friedman 专门在 Fig. 8 底部叠加了十分位刻度（decile rug marks）警示读者勿轻信边缘区曲线 `[Doc02, p.30]`。
3. **纵轴刻度视觉误导**：多特征并排绘图时各子图纵轴范围往往不同（如 Fig. 11、Fig. 13），若不看纵轴刻度极易高估弱特征效应 `[Doc02, p.34, 36]`。
4. **快速免数据树遍历近似的强相关偏差**：Friedman 提出的无需遍历数据集、仅按树节点样本比例加权的快捷 PDP 算法 `[Doc02, p.27–28]`，实质沿树路径条件比例求权，在特征强相关时偏离严格边际积分 Eq. (53)。

### 3.3 SHAP（Lundberg & Lee 2017）的数学前提与五大现实盲区

SHAP 通过 **Local Accuracy（局部精确性，Eq. 5）、Missingness（缺失性，Eq. 6）、Consistency（一致性，Eq. 7）** 三条公理，统一了 LIME、DeepLIFT、LRP 与经典 Shapley 值，并证明了唯一解的存在性（Theorem 1）`[Doc05, p.2–5]`——而反例（Fig. 4A/4B）也证明违背公理的 **LIME** 会给使预测值从 0 升至 2 的发烧/咳嗽症状分配荒谬的**负归因（`-1.15`）**，**原版 DeepLIFT** 在 `max(5, 4, 0)` 上会违背一致性给 Man 2 分配 `0` 归因 `[Doc05, p.8–9]`。

**然而，SHAP 绝不是无懈可击的“解释银弹”！** 精读 `Doc05` 与 `Doc06`/`Doc07` 可拆解出五个必须向学习者讲透的前提与盲区：

1. **盲区 1：唯一性仅针对“给定简化映射 $h_x$”成立 `[数学定理/硬规则]`**
   - Theorem 1 保证唯一性的前提是**先固定简化输入映射 $z = h_x(z')$**（即如何定义“特征缺失”）`[Doc05, p.4]`。更换背景数据集（background distribution）、或更换缺失值填补定义（条件期望 vs 边际独立期望），**同一个模型、同一样本会算出截然不同的 SHAP 值**！
2. **盲区 2：精确条件期望（Eq. 10）vs 特征独立近似（Eq. 11）导致的“离流形归因争议” `[数学定理 + 工程机制]`**
   - Lundberg & Lee (2017) 明确将精确 SHAP 值定义为**条件期望 $f_x(z') = E[f(z) \mid z_S]$（Eq. 10）**；但因精确计算高维联合条件分布几乎不可行，论文中所有通用近似方法（Kernel SHAP、Shapley Sampling、Linear SHAP、Deep SHAP）都退而求其次采用**特征独立假设 $E_{z_{\bar{S}}}[f(z)]$（Eq. 11）**（甚至进一步做线性近似 Eq. 12）`[Doc05, p.5–7]`！
   - **冲突后果**：在存在强共线性/强相关特征时，独立性近似（Eq. 11，介入式/边际视角）会在离流形（不可能出现）的样本组合上评估模型 $f$；而 LightGBM 内置 `predict_contrib=true` 实现的树路径算法（文档记为路径依赖 `QuadratureTreeSHAP` `[Doc06, L183, L300–316]`）沿着训练树的节点样本覆盖比例向下路由，贴近条件/观测视角，两者在强相关特征上对“冗余未用特征”和“共线代理特征”的归因分配行为存在本质分歧！
   - **来源诚实强制声明（铁律 2）**：`Doc05`（2017 NeurIPS 原论文）**尚未提出 TreeSHAP 算法**——其 Fig. 3 使用的是 Kernel SHAP，高速树专用算法仅列在 §6 未来工作中 `[Doc05, p.8–9]`；后续 Lundberg et al. (2020) *Nature Machine Intelligence* 列入 `MISSING_SOURCES.md` **未收录未通读**，本课仅基于 `Doc05`（2017 公理与 Eq. 10–12）与 `Doc06`/`Doc07`（LightGBM 内置 `predict_contrib` / `QuadratureTreeSHAP` 官方文档）进行准确阐述。
3. **盲区 3：SHAP 刻画的是“模型内部函数依赖”，绝不是“现实世界因果关系” `[硬规则]`**
   - Correlation $\neq$ Causation！SHAP 的全部输入只有拟合函数 $f(x)$ 与观测分布，根本不知道真实世界的因果图。如果因为共线性（如 ISLP 的 500k SNP 或代理变量 `[Doc01, PDF p.274–275]`）导致树模型选择了“带打火机”而非“吸烟”作为切分特征，SHAP 会忠实地把高归因颁给“带打火机”。把高 SHAP 特征直接当成业务干预抓手（“没收打火机就能防肺癌”）是数据科学中最危险的误用之一。
4. **盲区 4：加性线性形式强行平摊高阶交互效应 `[数学定理/硬规则]`**
   - Definition 1 将解释模型限定为**严格一阶加性线性形式** $g(z') = \phi_0 + \sum_{i=1}^M \phi_i z'_i$ `[Doc05, p.2]`。面对非单调/高阶交互（例如 `Doc05` Fig. 4A 的规则：$f(\{\text{Fever}\})=5, f(\{\text{Cough}\})=5, f(\{\text{Fever}, \text{Cough}\})=2$），SHAP 只能把交互惩罚平摊进单特征归因（$\phi_{\text{Fever}}=\phi_{\text{Cough}}=+1$），**单独看一维 SHAP 值完全看不出“两者同现反而使风险骤降”的交互机制**！Lundberg & Lee 在 §6 将“扩展至 Shapley 交互效应（interaction effects）”列为第二大未解未来工作 `[Doc05, p.9]`；并且 LightGBM 官方文档明确提示：内置 `predict_contrib` **不计算 SHAP 交互值**（须借助外部 `shap` 包），且**不支持 `linear_tree=true`** `[Doc07, L1046–1050]`。
5. **盲区 5：LightGBM `predict_contrib` 的 `raw_score` 尺度陷阱 `[工程硬规则]`**
   - LightGBM 官方 `Features.rst` 明确警告：由效率公理保证，每个样本输出的 `#features + 1` 维向量（前 `#features` 维为特征贡献，最后一维为训练集期望基线 `expected_value`）之和等于模型的 **`raw_score`（原始未变换边际分数）**——在二分类/多分类中是 **log-odds**，在 Poisson/Gamma/Tweedie 回归中是 **$\log \hat{y}$**，**绝不是预测概率或原始计数** `[Doc06, L183–185; Doc07, L1044–1048]`！直接把分类任务的 SHAP 值当“概率增减百分点”向业务方汇报是彻底错误的。

---

## 第四章：树模型的结构性天生盲区——零外推、分布漂移与概率校准陷阱

### 4.1 零外推能力（Zero Extrapolation / 平顶截断）

- **结构性数学死穴 `[数学定理/硬规则]`**：任何标准决策树、随机森林与 GBDT 的预测函数都是分段常数形式 $f(X) = \sum_{m=1}^M c_m \mathbf{1}_{(X \in R_m)}$（`[Doc01, PDF p.348 / 书p.341]` Eq. 8.9；`[Doc02, p.6]` Eq. 15）。每个叶子节点只存储一个常数，其上界/下界完全被历史训练数据的目标范围与直方图最大/最小桶边界锁死 `[Doc07, L813]`。
- **后果**：只要测试样本的特征值跨过训练集历史极值（例如通胀飙升、股价/GDP 创历史新高、用户体量翻倍、时间趋势延续），无论输入往右延伸多远，标准树模型都只会落在最边缘叶子上，输出一条**死板水平的平顶直线（flat extrapolation）**，完全无法延续哪怕最简单的线性斜率！而且正如 ISLP Ch. 7.2 Fig. 7.2 对阶梯函数（step functions）的批评，即使在数据范围**内部**，分段常数也可能错过局部清晰的单调趋势 `[Doc01, PDF p.301 / 书p.293]`。
- **局部缓解方案 `linear_tree=true` 的五大硬限制 `[工程硬规则]`**：LightGBM 提供 `linear_tree=true` 在每个叶子内部用该路径上的数值特征拟合分段线性模型 `[Doc07, L789–811]`，但官方文档同时列出五条极易踩雷的硬约束：
  1. **破坏单调约束！** 若同时指定 `monotone_constraints`，单调约束**仅在选择分裂点时生效，在拟合叶子内部线性模型时不生效** `[Doc07, L811]`——可能悄悄破坏风控/定价模型的单调合规性！
  2. 首棵树依然是常数叶子，且类别特征虽参与分裂但**不进入叶子线性模型** `[Doc07, L797–799]`；
  3. 明确**不支持 `regression_l1`**、**不支持 `cuda` 与分布式训练**（仅 `cpu`/`gpu` + `serial`）、**不支持 `predict_contrib`（SHAP）**，且显著暴增内存占用 `[Doc07, L805–809, L1050]`；
  4. **禁止将缺失值编码为 `0`**（必须用 `np.nan` / `NA`），且官方建议训练前对特征做尺度标准化（打破了标准树模型免缩放的便利性）`[Doc07, L801–803]`；
  5. 外推时若叶子内样本少或共线性强，局部线性回归斜率反而可能剧烈发散。

### 4.2 协变量漂移（Covariate Shift）与概念漂移（Concept Shift）下的静默崩溃

- **无 OOD 警报的静默失效**：当输入分布 $P(X)$ 漂移到训练集未曾覆盖的区域（Covariate Shift）时，树模型不会报错也不会自动调大不确定性，只会静默地把新样本塞进历史边界叶子，自信地输出过时常数；当真实条件映射 $P(Y \mid X)$ 随市场机制、宏观周期或业务规则发生结构变迁（Concept Shift，例如 `Smarket` 2001–2004 与 2005 的反转 `[Doc01, PDF p.185–186]`）时，早期锁死在历史切分阈值上的轴对齐树结构会系统性失灵。
- **增量续训 / `refit` 不是万能药 `[实证 + 官方文档]`**：
  - Friedman (2001) §10 探讨了在新数据块上继续迭代（arcbites/增量续训），但明确警告：分块增量训练的精度**通常劣于一次性全量训练**，且如果没有独立测试集监控，新数据轮次会引发对旧模式的**遗忘/退化** `[Doc02, p.37]`；
  - LightGBM 的 `refit` 功能（通过 `refit_decay_rate=0.9` 按新旧加权更新叶值 `[Doc07, L641–645]`）**只调整叶子输出值而不改变原有树结构与切分阈值**——若概念漂移改变了关键交互特征或切分位置，仅靠 `refit` 无法修复模型结构老化。

### 4.3 预测概率 $\neq$ 真实校准概率的五大陷阱

树模型输出介于 $[0, 1]$ 之间的数字，**绝不等于**经过良好校准的后验概率 $P(Y=1 \mid X=x)$！

| 陷阱编号 | 失真机制与一手铁证 | 业务/决策后果 |
|---|---|---|
| **陷阱 1：Boosting 的 Deviance（概率校准）远早于错分率发生过拟合** | **Friedman (2001) Table 1 惊人发现** `[Doc02, p.13–14]`：在 `L2_TreeBoost`（$\nu=1.0$）上，负对数似然（**deviance**，直接度量概率校准）在第 **$M = 20$ 轮**达到最小值（`0.60`）后便**持续恶化**，而 **0-1 错分率**却一路下降直到 **$M = 436$ 轮**（`0.111`）！机理在于错分率仅依赖 $\operatorname{sign}(\hat{F}_M)$，而 Boosting 持续迭代会不断拉大 log-odds 绝对值 $\lvert\hat{F}_M\rvert \to \infty$，把预测概率推向极端 `0.0001` / `0.9999`！（ISLP Ch. 10 无正则 `IMDBModel` 亦出现验证 loss 反弹而准确率平稳的同类现象 `[Doc01, PDF p.458–460]`。） | 按 Accuracy/AUC 选出的晚停轮数，其概率输出往往已严重**过度自信**，导致风控期望损失估算与凯利/定价决策全面失真。 |
| **陷阱 2：不平衡加权（`is_unbalance` / `scale_pos_weight`）直接摧毁概率校准** | **LightGBM 官方 `Parameters.rst` 逐字硬警告** `[Doc07, L1130–1148]`：在 `binary` / `multiclassova` 中开启 `is_unbalance=true` 或设置 `scale_pos_weight != 1.0`（注意二者**互斥**，绝不可同时使用！）虽然可能提升 AUC/F1 等排序/阈值指标，但**“会导致对个体类别概率的极差估计（it will also result in poor estimates of the individual class probabilities）”**！ | 把开了 `scale_pos_weight=10` 的模型输出直接乘以客单价/违约敞口算期望收益，会系统性高估数倍风险或收益！正确做法通常是保持原始权重训练以保校准，在决策阶段按非对称代价调整**分类阈值**（参见 ISLP `Caravan` 20% 阈值 `[Doc01, PDF p.373]` 与 Friedman Alg. 5/6 贝叶斯代价决策 `[Doc02, p.9, 11]`）。 |
| **陷阱 3：多数表决 vs 平均概率给出截然相反的分类结论** | **ISLP Ex. 8.4.5 精确反例** `[Doc01, PDF p.371 / 书p.364]`：10 棵树预测某样本为 Red 的概率分别为 `[0.1, 0.15, 0.2, 0.2, 0.55, 0.6, 0.6, 0.65, 0.7, 0.75]`。**多数表决**（6 票 $>0.5$ vs 4 票 $<0.5$）判为 **Red**；但**平均概率**为 **`0.45 < 0.5`**，判为 **Green**！ | 丢弃概率幅度、只做硬投票（或把高置信度与弱边缘票等权看待）会丢失关键置信度信息。 |
| **陷阱 4：对数变换目标值还原的 Jensen 不等式偏差** | ISLP Ch. 8 `Hitters` 对 `Salary` 取 $\log$ 拟合回归树 `[Doc01, PDF p.339–340 / 书p.332–333]`：叶子节点输出均值 $\overline{\log Y}$ 后，直接做 $e^{\overline{\log Y}}$ 还原得到的是条件**几何均值/近似中位数**，由 Jensen 不等式 $E[e^Z] > e^{E[Z]}$（对非退化 $Z$），它**系统性低估**条件算术期望 $E[Y \mid X]$！ | 在保险理赔、GMV、收益预测中直接对 $\log Y$ 树输出取指数并求和，会造成显著的系统性总量低估。 |
| **陷阱 5：概率饱和区的二阶导消失与数值爆炸** | Friedman (2001) §4.5–4.6 `[Doc02, p.9, 12]`：当样本预测概率趋近 $0$ 或 $1$ 时，逻辑损失二阶导 $p_i(1-p_i) \to 0$。`LogitBoost` 按单样本除 $p_i(1-p_i)$ 会因**单个饱和样本**立即数值爆炸；`LK_TreeBoost`（以及现代 XGBoost/LightGBM）先对叶子内所有样本求和 $\sum h_i$ 再做除法，延迟了爆炸直到整叶饱和，但仍需依靠 `lambda_l2`、`min_sum_hessian_in_leaf` 或 `max_delta_step`（注意有效截断步长为 `learning_rate * max_delta_step` `[Doc07, L481–487]`）防止步长失控。 | 极端易分数据或过长迭代下若关闭 `lambda_l2` 且不限 `max_delta_step`，叶值可能剧烈震荡。 |

---

## 第五章：一手文献勘误、跨文献符号冲突与 XGBoost / LightGBM 命名对照手册

> 本章全部勘误均由本课 100% 逐块通读阶段**直接对照原始 PDF 扫描页、数学推导与官方文档逐字核验发现**。课程作者、数学模拟器实现者（`web/src/courses/ml-tree-models/math/`）与红队审稿人**严禁把下列原文笔误抄入代码或教案**！

### 5.1 致命级公式、代码与 OCR 核校勘误清单

| 来源 | 精确位置 | 原文印刷/代码错误或 OCR 坑点 | 核校后的正确形式与警示 |
|---|---|---|---|
| **`Doc01` ISLP** | `PDF p.233 / 书p.225` Ex. 5.4.2(h) | `rng.choice(100, replace=True)` 遗漏 `size=100` | 只抽 1 个整数而非 100 个，结果从理论 `0.634`（$1-(1-1/100)^{100}$）错成 `~0.01`！必须加 `size=100`。 |
| **`Doc01` ISLP** | `PDF p.362–363 / 书p.355–356` Ch. 8.3.1 | ① `accuracy_score=0.7275`（训练误差 `27.25%`），正文却写 `"training error rate is 21%"`；② 代码调用 `np.sum(log_loss(...))` 输出 **`0.4711`**（`sklearn` 默认归一化单样本平均交叉熵），与紧挨其上印出的 Residual Deviance 公式 $-2\sum_m\sum_k n_{mk}\log\hat{p}_{mk}$（实为 $\approx 376.9$）相差 **$2n = 800$ 倍**！ | 教学切勿混用平均 Log-Loss 与总 Residual Deviance（差 $2n$ 倍因子）！ |
| **`Doc01` ISLP** | `PDF p.365 / 书p.358` Ch. 8.3.1 `Out[17]` | 代码输出 `accuracy_score=0.72`，但紧随其后的混淆矩阵 `[[108, 61], [10, 21]]` 算得准确率仅为 $(108+21)/200 = \mathbf{64.5\%}$！ | 原书代码单元格与输出不一致，不可照抄数字。 |
| **`Doc01` ISLP** | `PDF p.369 / 书p.362` Ch. 8.3.4 | 声称 `sklearn` 的 `GradientBoostingRegressor` 默认 `learning_rate=0.001` | **ISLR (R `gbm`) 移植残留错误**！`sklearn` 默认 `learning_rate = 0.1`（R 的 `gbm` 才是 `0.001`）。同类 R 残留还有 `feature_importance_` 漏 `s`（`p.372`）、`pruned true`（`p.365`）、`much easier in R`（`p.370`）、`data.frame()`（`p.235`）、`Boston` 13 vs 12 特征（删除 `black` 后剩 12 维，`p.126 vs 131`）、`In[16]` 误传未标准化 `lasso`（`p.445–446`）、`Caravan`/`NYSE` 全量标准化微泄露（`p.194, 467`）、`PCA.explained_variance_ratio_` 误称“解释 $X$ 和 $Y$ 方差”（仅解释 $X$，`p.290`）、Fig. 10.10 ImageNet 类别误写 `(out of 100)`（实为 1,000，`p.420`）。 |
| **`Doc02` Friedman 2001** | 全文（p.1–39）OCR 核校要点 & `p.17` Eq. (41) | 原 PDF 为 1999 年 `dvips` Type 3 位图字体，raw 文本层存在多处公式缺漏与 OCR 错读：Eq. (4)、Alg. 1 行 2–5、Eq. (7) 右端、Eq. (20)、Alg. 5 初值 $\frac{1}{2}\log\frac{1+\bar{y}}{1-\bar{y}}$、Eq. (26)–(28)/(30)/(33)/(35)、Eq. (42) ANOVA、Eq. (43)–(46)/(49)/(51)–(56)（Eq. 45 曾被误读为 `(40)`）、chunk 4 含 `0x00` 空字节；**Table 1** $\nu=0.03$ 第 1–2 列换位且 $\nu=0.5$ LAD $M^*$ 被误识别为 `19`；**Table 3**（p.32）漏掉中间 `Term. nodes` 标签；**`p.17` Eq. (41)** 写出标准 Slash 分布的 $E\lvert\varepsilon\rvert$（实际上标准 Slash 分布如柯西分布一样**不存在有限理论期望**，实指有限样本均值/MAD 标定）。 | 全部关键公式、Table 1/3/5、`p.36` 变换列表（$x_j, \log x_j, e^{x_j}, x_j^a$）、`p.37` 硬件（`933 MHz Pentium III`）及 `p.39` 参考文献 `[20]` 均已在精读阶段**对照 300-DPI 原页图像逐一核校修正**；严禁未经核对直接复制 PDF raw 文本层！ |
| **`Doc03` XGBoost** | `p.4, L525`（加权平方损失重写） | 印刷为 $\frac{1}{2} h_i \left(f_t(\mathbf{x}_i) - g_i/h_i\right)^2$ | **正负号致命错误**！由 Eq. (3) $g_i f_t + \frac{1}{2} h_i f_t^2$ 配方法严格展开应为 **$\frac{1}{2} h_i \left(f_t(\mathbf{x}_i) + g_i/h_i\right)^2$**，伪目标应为 **$-g_i/h_i$**（这与 Eq. 5 最优叶值 $w_j^* = -\frac{\sum g_i}{\sum h_i + \lambda}$ 才自洽）。 |
| **`Doc03` XGBoost** | `p.12–13` Appendix A（Lemma A.4 证明等） | ① `p.13, L32–33` Case 4 印作 `2[\tilde{r}_D^+(x_{i+1}) + \tilde{\omega}_D(x_{i+1})] - \epsilon\omega(D)`；② `p.12` 三处下标笔误（$\tilde{r}_D^+(x_i)\to\tilde{r}_D^-(x_i)$ 等）；③ `Prune` 在 $i=1$ 且 $\omega_D(x_1)=0$ 时边界退化；④ `p.8` Criteo 特征数印 `67 (13+26+26)`（实为 `65`）；⑤ `p.7` 文本层把 $2^{16}$ 压扁为 `216`。 | Lemma A.4 Case 4 括号内必须是**减号 `-`**；实现 Prune 时须显式强制保留首尾端点 $x_1, x_k$。 |
| **`Doc04` LightGBM** | `p.4, L240` / `p.5, L329` / `p.5, L360` / `p.3, L170` | ① `p.4, L240` 将小梯度抽样量误写为 $\lvert B\rvert = b \times \lvert A^c\rvert$；② `p.5, L329` 印作 `decreases to 0 in O(\sqrt{n})`；③ `p.5, L360` Alg. 3 印作 `bundlesConflict[i]`；④ `p.3, L170–171` Alg. 2 1-based 切片 `sorted[1:topN]` 与 `sorted[topN:len(I)]` 重叠于 `topN`。 | ① 由 Alg. 2（`b * len(I)`）、§3.2（$b=\beta-a$）及 Eq. (1) 缩放因子 $\frac{1-a}{b}$ 确证，正确定义是 **$\lvert B\rvert = b \cdot n$**（占全量比例，$a+b\le 1$；若按 $b\lvert A^c\rvert$ 缩放因子应为 $1/b$）；② 收敛速率应为 **$O(1/\sqrt{n})$**；③ Alg. 3 应为 **`bundlesConflict[j]`**（束编号而非特征编号）！ |
| **`Doc05` SHAP** | `p.4, Eq. (8)` / `p.6, Thm. 2` / `p.6, Cor. 1` | ① **Eq. (8)** 组合权重印作 $\frac{\lvert z'\rvert!(M-\lvert z'\rvert-1)!}{M!}[f_x(z') - f_x(z'\setminus i)]$；② **Theorem 2** 印作 $f(h_x^{-1}(z'))$；③ **Corollary 1**（Linear SHAP）印作 $\phi_0 = b, \phi_i = w_j(x_j - E[x_j])$（且 Eq. 13 下标写错、`p.8` 拼写 `Kernal SHAP`）。 | ① Eq. (8) 在 $\lvert z'\rvert=M$ 时会出现未定义的 $(-1)!$，针对包含 $i$ 的子集 $z'$，正确权重为 **$\frac{(\lvert z'\rvert-1)!(M-\lvert z'\rvert)!}{M!}$**；② 应为 **$f(h_x(z'))$**（$h_x$ 将简化二元向量 $z'$ 映射回原特征 $z$）；③ 为满足局部精确性（Eq. 5），Linear SHAP 基线必须是 **$\phi_0 = E[f(x)] = b + \sum_j w_j E[x_j]$**（仅当特征零均值时才等于 $b$），且下标统一为 $\phi_j$！ |
| **`Doc06`/`Doc07`/`Doc08` LightGBM 官方文档** | 多处细节与工程陷阱 | ① `Doc08, L31` 将 $2^7=128$ 写为 `127`、`L79` 将 `num_leaves` 宽泛称为 "nodes"（总节点数实为 $2L-1$）、`L115` 将 early stopping 宽泛表述为比“上一轮”（实为比历史最优轮）；② `Doc07, L1397–1401`：`gpu_use_dp` 仅对 OpenCL `gpu` 生效，**`cuda` 模式目前仅支持双精度 FP64**；③ `Doc07, L1239`：关闭评估指标必须传字符串 `"None"` 而非 Python `None`；④ `Doc07, L1348`：分布式 `time_out=120` 单位是**分钟**而非秒；⑤ `Doc07, L683–695`：`interaction_constraints` 在 Python/CLI 为 0-based，在 R 中为 **1-based**；⑥ `Doc07, L957–971`：类别特征负编码会被静默当缺失值、浮点向零截断、pandas 有序分类在 `"auto"` 下被当数值处理；⑦ `Doc07, L1403–1409`：`num_gpu > 0` 约束与文字 “if 0, uses 1 GPU” 矛盾；`L108–118` `task` 顶部枚举漏 `save_binary`。 | 实现教学示例与参数解读时务必按核校后的精确行为表述，避免误导读者踩进框架暗坑。 |

### 5.2 跨文献核心符号冲突对照表（数学引擎与课件统一符号必查）

不同奠基文献对同一字母的含义存在严重冲突——例如 **`\lambda`** 在 ISLP Ch. 6 是正则化强度、在 ISLP Ch. 8 变成学习率、在 XGBoost 中又变回叶值 $L_2$ 正则！课程必须选定一套内部完全统一的符号（推荐遵循现代 XGBoost/LightGBM 习惯）并在折叠出处卡片中标明原著对应：

| 数学概念 | `Doc01` ISLP | `Doc02` Friedman (2001) | `Doc03` XGBoost | `Doc04` LightGBM | `Doc05` SHAP |
|---|---|---|---|---|---|
| **样本数** | $n$ | $N$ | $n$ | $n$ | —（背景样本集） |
| **特征维度** | $p$ | $n$ | $m$ | $m$（或 $s$） | $M$（简化输入维数） |
| **树的总数 / 迭代轮数** | $B$ | $M$ | $K$ | $d$（Alg. 2 迭代数） | — |
| **单棵树规模 / 叶子数 / 深度** | $d$（分裂次数，即 $d+1$ 叶）；$\lvert T\rvert$（叶子数） | $J$（终端叶节点数） | $T$（叶子数）；$d$（最大深度） | `#leaf` | — |
| **学习率 / 步长收缩** | **$\lambda$**（Ch. 8，极易与 Ch. 6 混淆！） | **$\nu$** | **$\eta$** | `learning_rate` | — |
| **叶值 $L_2$ 正则化系数** | —（Ch. 6 用 $\lambda$ 表 Ridge/Lasso 惩罚） | — | **$\lambda$**（`reg_lambda`） | `lambda_l2` | — |
| **叶子数惩罚 / 最小分裂增益** | $\alpha$（Ch. 8 成本复杂度剪枝） | — | **$\gamma$**（`min_split_loss`） | `min_gain_to_split` | — |
| **同名术语语义重载** | ① **Bias**：统计偏差 $E[\hat{f}]-f$ vs Ch. 10 神经网络截距 $w_{k0}$ `[Doc01, PDF p.412, fn.3]` | ② **Additive**：广义加性基函数展开 $\sum \beta_m h_m$（允许交互）vs ANOVA 纯主效应加性模型 $\sum f_j(x_j)$（$J=2$ 树桩）`[Doc02, p.22]` | — | — | ③ **$f_x(z')$**：精确条件期望 Eq. (10) vs 独立边际近似 Eq. (11) |

### 5.3 XGBoost vs LightGBM 关键参数与默认行为精确对照表

| 控制维度 | XGBoost 参数名（`Doc03` 体系） | LightGBM 主参数名与常见别名（`Doc07`/`Doc08`） | 默认值差异与核心避坑提示 |
|---|---|---|---|
| **树结构容量** | `max_depth`（Level-wise 主控，常见默认 `6`） | `num_leaves`（Leaf-wise 主控，默认 **`31`**）+ `max_depth`（默认 **`-1`** 不限）`[Doc07, L230, L351]` | 绝不可设 `num_leaves = 2^max_depth`；`max_depth > 0` 仍为 Leaf-wise `[Doc06, L56; Doc08, L25–31]`。 |
| **叶节点二阶导下限** | `min_child_weight` | **`min_sum_hessian_in_leaf`**（别名 `min_child_weight`，默认 **`1e-3`**）`[Doc07, L363]` | MSE 下等价样本数，Log-Loss 下为 $\sum p_i(1-p_i)$；另配 `min_data_in_leaf`（默认 `20`，底层基于 Hessian 近似偶发略小于设定值 `[Doc07, L357–361]`）。 |
| **列采样（按树）** | `colsample_bytree` | **`feature_fraction`**（别名 `colsample_bytree`, `sub_feature`，默认 `1.0`）`[Doc07, L427]` | 可加速且抗过拟合，但低维稠密特征下可能反降 AUC（Higgs-1M 反例 `[Doc03, p.8]`）。 |
| **列采样（按节点）** | `colsample_bynode` | **`feature_fraction_bynode`**（默认 `1.0`）`[Doc07, L437–443]` | **不加速训练**；与 `feature_fraction` 同用时比例相乘。 |
| **行采样（无放回）** | `subsample` | **`bagging_fraction`**（别名 `subsample`，默认 `1.0`）+ **`bagging_freq`**（默认 **`0`**）`[Doc07, L367–375]` | **头号静默坑**：不把 `bagging_freq` 设为正整数，`bagging_fraction` **彻底不生效**！且二者均为无放回抽样（非 Bootstrap）。 |
| **叶值 $L_2$ 正则** | `reg_lambda`（$\lambda$，默认 `1.0`） | **`lambda_l2`**（别名 `reg_lambda`，默认 **`0.0`**！）`[Doc07, L493]` | LightGBM 默认**关闭** $L_2$ 正则（`0.0`），小样本/高噪声迁移时务必主动调大！ |
| **叶值 $L_1$ 正则** | `reg_alpha`（默认 `0.0`） | **`lambda_l1`**（别名 `reg_alpha`，默认 `0.0`）`[Doc07, L489]` | 配合 `lambda_l2` 压缩叶权重。 |
| **最小分裂增益** | `gamma` / `min_split_loss` | **`min_gain_to_split`**（别名 `min_split_gain`，默认 `0.0`）`[Doc07, L501; Doc08, L81]` | 相当于预剪枝增益门槛（$\gamma$）。 |
| **学习率 / 树轮数** | `eta` / `learning_rate`；`num_boost_round` / `n_estimators` | **`learning_rate`**（别名 `eta`, `shrinkage_rate`，默认 `0.1`）；**`num_iterations`**（默认 `100`）`[Doc07, L218–224]` | 低学习率配合较大轮数 + 独立验证集早停（警惕分类 deviance 早于错分率过拟合 `[Doc02, p.13–14]`）。 |
| **单步最大叶输出** | `max_delta_step` | **`max_delta_step`**（默认 `0.0` 不限）`[Doc07, L481–487]` | 实际单棵树对预测值的上限为 **`learning_rate * max_delta_step`**，极端不平衡/饱和样本时用于稳住牛顿步长。 |
| **类别不平衡加权** | `scale_pos_weight` | **`scale_pos_weight`**（默认 `1.0`）或 **`is_unbalance`**（默认 `false`）`[Doc07, L1130–1148]` | 二者**互斥**；官方硬警告：开启后会**破坏个体类别概率校准**！ |
| **直方图最大桶数** | `max_bin`（`hist` 模式） | **`max_bin`**（默认 `255`，适配 `uint8_t`）`[Doc07, L813]` | 兼有提速与正则化效应；配合 `bin_construct_sample_cnt`（默认 `200,000` `[Doc07, L833]`）。 |
| **缺失值与零值处理** | 稀疏感知默认方向学习（Alg. 3 `[Doc03, p.5]`） | **`use_missing`**（默认 `true`）+ **`zero_as_missing`**（默认 `false`）`[Doc07, L857–865]` | 两者均按分裂增益自动学最佳默认分支；LightGBM 若设 `zero_as_missing=true` 则把所有 `0` 当缺失处理（慎用于业务含义真实的 `0`）。 |
| **可复现性开关** | `seed` / `nthread` | **`deterministic=true`**（默认 `false`）+ `force_col_wise=true` `[Doc07, L290–302]` | 多线程浮点累加非结合律导致仅设随机种子无法 100% 复现，开启 `deterministic=true` 会牺牲部分速度换取稳定复现。 |

---

## 第六章：面向课程作者与红队审稿的 10 条「防洗脑红线（Anti-Brainwashing Guardrails）」

> 本章 10 条红线将在课程开发阶段作为强制约束，并在 `reviews/ml-tree-models/01_fact_check.md`（专业红队核查）中**逐条打勾验收**；凡违背任意一条，一律打回返工！

1. **红线 1（打破“LightGBM 天下无敌”话术）**：严禁宣称“表格数据永远无脑上 LightGBM”或“树模型全面碾压线性模型/神经网络”。课程必须直观演示**轴对齐超矩形对角边界的阶梯低效**（ISLP Fig. 8.7）、**小样本强线性下 Relaxed Lasso 击败复杂模型**（`Hitters` MAE 224.8）以及**图像/感知数据上 CNN/RNN 的结构归纳偏置优势**（同时用 IMDb Lasso 与 NYSE AR(5) 打破“深度学习万能”的另一端洗脑）。
2. **红线 2（严禁把 Leaf-wise 包装成无代价升级）**：讲到 LightGBM 的 Leaf-wise 生长时，必须同步给出小样本/高噪声下**单支疯长过拟合**的对比模拟，明确写出 **`num_leaves < 2^max_depth`**、`max_depth` 仍为 Leaf-wise、`lambda_l2` 默认为 `0.0`、`bagging_fraction` 须配 `bagging_freq > 0` 四条硬规则，严禁照搬“先按 XGBoost `2^max_depth` 设 `num_leaves`”的错误教程。
3. **红线 3（绝不神话 GOSS 与 EFB 的适用范围）**：严禁宣称“LightGBM 靠 GOSS+EFB 在任何数据上都能无损加速 20 倍”。必须诚实呈现：① 直方图与 Leaf-wise 并非 LightGBM 发明；② **EFB 在稠密金融/物理特征上几乎无法打包**（LETOR 仅 1.07x 加速）；③ **GOSS 在小样本、偏斜分裂或无长尾梯度下理论误差界会恶化**，且因全量计算梯度实测仅约 ~2x 加速。
4. **红线 4（彻底区分 RF 与 GBDT 的过拟合机制）**：严禁把“随机森林加树不会过拟合”简化为“随机森林永远不会过拟合、误差会归零”，必须讲透 $\rho\sigma^2 + \frac{1-\rho}{B}\sigma^2$ 极限并引用 `Boston` 上 **RF（20.04）惨败给 Bagging（14.63）** 的反例；同时明确指出 **GBDT 树太多（尤其大 $\nu$ 深树）必然过拟合**（ISLP Fig. 8.13 + Friedman Table 1）。
5. **红线 5（严禁把“树不怕异常值”一概而论）**：必须白纸黑字区分 **输入 $X$ 异常值（所有树模型因排序切分单调免疫）** 与 **输出 $y$ 异常值（L2/MSE 损失灾难性崩溃——Friedman Slash 实验相对误差 0.95、+364.6% 惨败，唯独 L1/LAD 与 Huber 鲁棒）**；同时不得遗漏 L1 二阶导为零的框架边界。
6. **红线 6（严禁在非 i.i.d. 场景教唆普通随机 K-Fold）**：所有涉及时间序列、金融收益或分组/重复实体的数据，必须正面警示普通随机 K-Fold 的灾难性泄露（ISLP Fig. 3.10、NYSE 滞后 20 天自相关 >0.2、`Smarket` 52.2% $\to$ 48.02%），强制强调**折内预处理与特征选择铁律**与多重检验/偷窥风险（FWER 99.4%）；提到重叠标签的 Purged & Embargoed 原则时，必须遵守铁律 2 声明 `AFML` 未收录于本课来源。
7. **红线 7（严禁把特征重要性或 SHAP 包装成“因果真相”）**：必须正面拆穿 Split-Count 偏爱高基数/噪声列、Gain/MDI 受训练集过拟合与共线性扭曲的机理；讲 SHAP 时必须同步讲透 **独立性近似（Eq. 11）在强相关特征下的离流形争议**、**加性分解摊平高阶交互（Fig. 4A）**、**模型依赖 $\neq$ 现实因果**、LightGBM **`predict_contrib` 求和为 `raw_score` 而非概率**，且严禁把 2020 TreeSHAP 论文内容安插在 2017 原论文名下。
8. **红线 8（必须正面展示树模型的零外推与校准崩塌）**：课程必须用直观互动模拟器让学习者亲眼看到树模型在超出历史区间时的**平顶截断（flat extrapolation）**，并讲清 `linear_tree=true` 会破坏 `monotone_constraints` 的暗坑；讲二分类概率时，必须明确揭露 **Boosting Deviance 早在错分率前过拟合**（Friedman Table 1：$M=20$ vs $436$）以及 **`is_unbalance` / `scale_pos_weight` 破坏概率校准**（LightGBM 官方硬警告）。
9. **红线 9（严禁抄袭一手文献中的印刷/代码勘误）**：数学引擎代码与正文推导必须避开 §5.1 查明的全部雷区——绝不写错 XGBoost 伪目标符号（$-g_i/h_i$ 而非 $+g_i/h_i$）、SHAP Eq. (8) 组合数权重、SHAP Corollary 1 截距（$b+\sum w_j E[x_j]$ 而非 $b$）、LightGBM GOSS $O(1/\sqrt{n})$ 收敛率与 $|B|=b\cdot n$ 定义、以及 ISLP 的 `sklearn` 默认学习率 `0.1`（非 `0.001`）与 Residual Deviance $2n$ 倍差。
10. **红线 10（全课强制来源诚实与性质分层标注）**：每课的「严谨依据与原书出处」折叠卡片，必须区分 `数学定理/硬规则`、`实证统计规律`、`实战经验法则/工程原则`，所有原书页码/行号仅指向 `Doc01`–`Doc08` 真实通读内容，**绝对禁止**给 `MISSING_SOURCES.md` 中的 6 本未收录书/论文编造任何引用、页码或实验数字。

---

### 附表：各教学模块强制内置「反例 / 失效场景」验收清单（供 `01_fact_check.md` 核验）

| 拟定课程主题模块 | 强制必须内置的“泼冷水/反例/失效场景” | 对应一手出处锚点 |
|---|---|---|
| **决策树直觉与切分几何** | 对角线边界的锯齿阶梯低效（败给线性模型）；超出训练范围的**平顶零外推**；单棵小树高方差不稳定 | `[Doc01, PDF p.341–342, 348–349]` Fig. 8.3/8.7；`[Doc02, p.37]` |
| **Bagging 与随机森林** | `Boston` 上 **RF（20.04）败给 Bagging（14.63）**；解释 $\rho\sigma^2$ 下界（绝非误差归零）；OOB 有限样本偶然偏差 | `[Doc01, PDF p.351–354, 367–368]` Fig. 8.8 & Lab |
| **GBDT 残差迭代与损失函数** | GBDT 轮数过多测试误差反弹（Fig. 8.13）；**L2 在 Slash 重尾输出异常值下崩溃（+364.6%）** vs Huber/LAD 胜出；Deviance 第 20 轮过拟合 vs 错分率第 436 轮仍降 | `[Doc01, PDF p.359–360]`；`[Doc02, p.13–18, 36]` Table 1 & Fig. 1–2 |
| **XGBoost 二阶泰勒与稀疏感知** | 粗糙无加权分位掉点 >0.02（Fig. 3）；`colsample=0.5` 在低维稠密 Higgs-1M 上反降 AUC；L1 零二阶导无法直接套用牛顿比值 | `[Doc03, p.2–4, 8]` Fig. 3, Table 3–4 |
| **LightGBM 直方图、Leaf-wise、GOSS & EFB** | Leaf-wise 小样本过拟合（`num_leaves=127` 惨败给 `70/80`）；**EFB 在稠密数据 LETOR 仅 1.07x 加速**；GOSS 均匀梯度/小样本失效与 ~2x 次线性加速；`bagging_freq=0` 空转、`lambda_l2=0.0` 默认关、`feature_pre_filter` 丢特征 | `[Doc04, p.3–8]` Thm. 3.2, Table 2；`[Doc06, L53–56]`；`[Doc07, L351–375, L493, L867]`；`[Doc08, L19–39, L126–135]` |
| **模型评估、验证防泄露与不平衡校准** | 预筛选特征进 CV 泄露；`Smarket` 52.2% $\to$ 48.02%；NYSE 滞后 20 天自相关 >0.2；FWER 99.4% 多重检验；`is_unbalance`/`scale_pos_weight` 破坏概率校准；多数表决 vs 平均概率反转（`6:4` vs `0.45`） | `[Doc01, PDF p.110–111, 185–186, 278–279, 371, 428–430, 569–580]`；`[Doc07, L1130–1148]` |
| **可解释性（特征重要性、PDP 与 SHAP）** | Split-count 偏爱噪声连续列；Gain 受共线性与过拟合扭曲；PDP 在强交互下正负抵消；**SHAP 强相关离流形争议（Eq. 10 vs 11）、非因果性、加性摊平交互（Fig. 4A）、`predict_contrib` 输出 `raw_score` 而非概率**；LIME 负归因崩坏 | `[Doc02, p.24–28, 37]`；`[Doc05, p.4–9]` Eq. 5–12, Fig. 4；`[Doc06, L183–185]`；`[Doc07, L719–725, L1042–1050]` |
| **范式选型与现实部署边界** | `Hitters` 4 变量 Relaxed Lasso（224.8）击败神经网络；IMDb Lasso 平手 NN；NYSE AR(5) 平手 RNN；`linear_tree=true` 破坏 `monotone_constraints`；分布漂移无 OOD 警报与 `refit` 局限 | `[Doc01, PDF p.421–434, 439–442]`；`[Doc02, p.37]`；`[Doc07, L641–645, L789–811]` |
