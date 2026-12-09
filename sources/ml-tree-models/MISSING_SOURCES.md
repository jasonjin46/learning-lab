# `ml-tree-models` 缺失/未提供全本资料清单（来源诚实声明）

> 遵循 `AGENTS.md` **铁律 2（来源绝对诚实）**：以下书籍与论文由于版权保护、付费墙限制或尚未纳入本期课程资料集，**未落盘全本于 `sources/ml-tree-models/`**，因此**未被计入「已完整通读来源」**。课程文案、知识底稿与审稿流程严禁假装读过以下任何未落盘资料；若用户日后自行放入合法电子版或完整 PDF，再执行 `uv run scripts/ingest_source.py ml-tree-models` 走 100% 全本通读门禁补充。

---

## 一、受版权保护的领域经典教材（用户尚未投放全本）

1. **Marcos López de Prado (2018)** — *Advances in Financial Machine Learning* (Wiley)
   - **推荐原因**：针对时间序列与金融表格场景下树模型最容易踩坑的两大实战主题——防止标签重叠导致的样本泄漏（Purged & Embargoed K-Fold CV）以及特征重要性在多重共线性下的替代效应（MDI vs. MDA vs. SFI）——提供了极为系统的方法论。
   - **当前替代锚点**：本期课程的交叉验证与防数据泄漏基础由斯坦福官方完整教材 **ISLP (2023)** 第 5 章（Resampling Methods）与第 8 章（Tree-Based Methods）覆盖，特征归因由 **Lundberg & Lee (2017)** SHAP 原论文覆盖；涉及金融时序特殊防泄漏场景时仅做边界提示，不假装引用本书未读细节。
   - **建议关注章节（若日后放入）**：Ch. 7（Cross-Validation in Finance）、Ch. 8（Feature Importance）。

2. **Aurélien Géron (2022, 3rd Edition)** — *Hands-On Machine Learning with Scikit-Learn, Keras, and TensorFlow* (O'Reilly)
   - **推荐原因**：极佳的工程实践视角，对决策树分裂直觉、随机森林与 Boosting 工程流水线、数据预处理与超参搜索讲得非常落地。
   - **当前替代锚点**：通用机器学习流水线与统计学习直觉由完整落盘的 **ISLP (2023)** 全书（含 Python 实验）覆盖；GBDT / LightGBM 调参工程细节由微软官方 **LightGBM 完整文档**（`Features.rst`、`Parameters.rst`、`Parameters-Tuning.rst`）覆盖。
   - **建议关注章节（若日后放入）**：Ch. 2（End-to-End Machine Learning Project）、Ch. 6（Decision Trees）、Ch. 7（Ensemble Learning and Random Forests）。

3. **Christoph Molnar (2022–2025)** — *Interpretable Machine Learning: A Guide for Making Black Box Models Explainable* (Leanpub / 自出版，PDF/EPUB 电子书为付费版本)
   - **推荐原因**：系统对比部分依赖图（PDP）、个体条件期望（ICE）、累积局部效应（ALE）、排列重要性（Permutation Feature Importance）、LIME 与 SHAP 在特征强相关时的失效边界与误读陷阱。
   - **当前替代锚点**：部分依赖图与变量重要性源自 **Friedman (2001)** 原论文；SHAP 公理体系（Local Accuracy、Missingness、Consistency）与加性特征归因统一框架源自 **Lundberg & Lee (2017)** 完整原论文。
   - **建议关注章节（若日后放入）**：Ch. 8（Global Model-Agnostic Methods: PDP / ICE / ALE / Feature Importance）、Ch. 9（Local Model-Agnostic Methods: LIME / Shapley Values / SHAP）。

---

## 二、补充学术经典与进阶原论文（尚未放入本目录）

1. **Trevor Hastie, Robert Tibshirani & Jerome Friedman (2009 / 2017 printing)** — *The Elements of Statistical Learning: Data Mining, Inference, and Prediction (2nd Edition)* (Springer；纸质版受版权保护，作者亦在斯坦福主页提供免费 PDF)
   - **推荐原因**：ISLP 的高阶研究生数理版，包含更严格的偏差-方差分解、指数损失与 AdaBoost 的等价性推导、MART / GBDT 的深入理论分析与随机森林渐近性质。
   - **当前状态**：本期优先收录面向直觉建构的 **ISLP (2023)** 全本（613 页）与 **Friedman (2001)** 原始论文，**未将 ESL 全本放入 `sources/ml-tree-models/`，也未通读 ESL**。若用户希望将课程推向更高阶统计理论，可直接放入官方完整 PDF 并重新运行 `ingest_source.py`。
   - **建议关注章节（若日后放入）**：Ch. 7（Model Assessment and Selection）、Ch. 9（Additive Models, Trees, and Related Methods）、Ch. 10（Boosting and Additive Trees）、Ch. 15（Random Forests）。

2. **Scott M. Lundberg et al. (2020)** — *From local explanations to global understanding with explainable AI for trees* (*Nature Machine Intelligence*, 2(1), 56–67；期刊正式版位于付费墙后)
   - **推荐原因**：系统阐述针对树模型的多项式时间精确 **TreeSHAP** 算法（$O(TLD^2)$ 复杂度）、SHAP 交互值（SHAP Interaction Values），以及基于增益/分裂次数的传统树特征重要性为何违反一致性（Consistency）公理。
   - **当前状态**：本期已完整收录 SHAP 奠基原论文 **Lundberg & Lee (2017, NeurIPS)** (`arXiv:1705.07874`) 以及 LightGBM 官方 `Features.rst`（包含对内置 TreeSHAP / `pred_contrib` 的官方说明），**未绕过期刊付费墙，也未通读 2020 年 Nature 论文全文**。若用户日后放入合法个人副本或公开预印本全文，可再行纳入精读。

3. **Liudmila Prokhorenkova, Gleb Gusev, Aleksandr Vorobev, Anna Veronika Dorogush & Andrey Gulin (2018, NeurIPS)** — *CatBoost: unbiased boosting with categorical features*
   - **推荐原因**：若希望把三大 GBDT 框架（XGBoost / LightGBM / CatBoost）横向对比到极致，该论文详解 Prediction Shift、Ordered Boosting 与 Ordered Target Statistics，可与 LightGBM 的 Fisher 最优类别划分直接对照。
   - **当前状态**：本期聚焦 LightGBM 专精，尚未纳入 CatBoost 原论文，严禁假装读过或编造其实验数据。

---

## 三、本期实际落盘且纳入 100% 通读台账的完整一手来源声明

仅以下落盘在 `sources/ml-tree-models/public_sources/` 中的 **8 份完整公开官方原著 / 原始论文 / 官方文档**，经 `scripts/ingest_source.py` 无损拆块与 `scripts/verify_coverage.py` 核验 100% 通读后，方可列为本课程的「已完整通读来源」：

1. `01_islp_complete.pdf` — Gareth James, Daniela Witten, Trevor Hastie, Robert Tibshirani & Jonathan Taylor (2023), *An Introduction to Statistical Learning with Applications in Python (ISLP)*（斯坦福官网免费公开 613 页完整版教材）
2. `02_friedman_2001_gbm.pdf` — Jerome H. Friedman (2001), *Greedy Function Approximation: A Gradient Boosting Machine*（斯坦福官方 39 页完整原论文，因 1999 年 `dvips` Type 3 位图字体无 `/ToUnicode` 映射，本地附加了 macOS Vision 300-DPI 无损可检索文本层以便完整拆块）
3. `03_chen_guestrin_2016_xgboost.pdf` — Tianqi Chen & Carlos Guestrin (2016), *XGBoost: A Scalable Tree Boosting System*（arXiv `1603.02754` 完整 13 页原论文）
4. `04_ke_2017_lightgbm.pdf` — Guolin Ke et al. (2017, NeurIPS), *LightGBM: A Highly Efficient Gradient Boosting Decision Tree*（NeurIPS 官方论文集完整 9 页原论文）
5. `05_lundberg_lee_2017_shap.pdf` — Scott M. Lundberg & Su-In Lee (2017, NeurIPS), *A Unified Approach to Interpreting Model Predictions*（arXiv `1705.07874` 完整 10 页原论文）
6. `06_lightgbm_docs_features.txt` — Microsoft LightGBM 官方完整 `docs/Features.rst`（逐字未删节）
7. `07_lightgbm_docs_parameters.txt` — Microsoft LightGBM 官方完整 `docs/Parameters.rst`（逐字未删节）
8. `08_lightgbm_docs_parameters_tuning.txt` — Microsoft LightGBM 官方完整 `docs/Parameters-Tuning.rst`（逐字未删节）
