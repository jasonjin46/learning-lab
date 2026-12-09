# LightGBM 官方参数文档精读笔记（chunk_0002）

- **来源文档**：`sources/ml-tree-models/public_sources/07_lightgbm_docs_parameters.txt`（`microsoft/LightGBM` 仓库 `docs/Parameters.rst`，commit `11f15cac26d2a03fe6730626f704bb25309437e0`，branch `main`，抓取日期 2026-12-08）
- **Document ID**：`public_sources_07_lightgbm_docs_parameters_8a3be9`
- **分块标识**：`chunk_0002`（2/4）
- **原文位置锚点**：`[L413-L788]`（总计 1492 行）

---

## 1. 本块核心论点与完整逻辑链

本块完整覆盖了 LightGBM **Learning Control Parameters（学习控制参数）的后半主体**，直至切换至 `IO Parameters -> Dataset Parameters` 标题 `[L413-L788]`。全块围绕一条清晰的控制论主线展开：**随机化与早停 → 经典与线性树正则化 → 特定算法专属超参（DART / GOSS / 类别特征分裂 / Voting 并行）→ 领域结构先验约束（单调性、特征惩罚、强制分裂、交互约束）→ 在线微调与成本敏感 Boosting（CEGB）→ 路径平滑与梯度量化加速**。

1. **行采样周期、按查询采样、特征子采样与极端随机树** `[L413-L461]`：
   - 承接 `bagging_freq`：设为 `k > 0` 表示每隔 `k` 轮重采样一次 `bagging_fraction * 100%` 的样本，并在接下来的连续 `k` 轮中复用该子集 `[L413-L416]`；`bagging_seed`（默认 3）控制随机性 `[L417-L419]`；**v4.6.0 新增** `bagging_by_query`（默认 `false`），允许在排序任务中以整个 query 为粒度进行行采样 `[L421-L425]`。
   - 列采样分为树级与节点级两层：`feature_fraction`（每棵树随机选子集，既加速又抗过拟合）与 `feature_fraction_bynode`（每个分裂节点再随机选子集，抗过拟合但**无法加速训练**），二者若同时小于 `1.0` 则效果相乘 `[L427-L447]`。
   - `extra_trees`（极端随机树，默认 `false`，配 `extra_seed=6`）：评估节点分裂时对每个特征**仅检查一个随机选择的阈值**，同时实现训练加速与防过拟合 `[L449-L461]`。

2. **验证早停机制（Early Stopping）** `[L463-L479]`：
   - `early_stopping_round`（默认 `0` 即关闭）：只要任意一个验证集的任意一个评估指标在连续 `early_stopping_round` 轮内未改善，即提前终止训练 `[L463-L469]`。
   - **v4.4.0 新增** `early_stopping_min_delta`（默认 `0.0`）：要求指标改善幅度至少达到该阈值才算有效提升 `[L471-L475]`。
   - `first_metric_only`（默认 `false`）：当配置了多个评估指标时，设为 `true` 仅依据第一个指标触发早停 `[L477-L479]`。

3. **叶输出裁剪、L1/L2 正则化、线性树正则化与最小分裂增益** `[L481-L505]`：
   - `max_delta_step`（默认 `0.0`）限制单棵树叶输出幅值（最终单叶上限为 `learning_rate * max_delta_step`）`[L481-L487]`。
   - `lambda_l1`、`lambda_l2`（默认均为 `0.0`）施加经典叶权重 $L_1/L_2$ 惩罚 `[L489-L495]`；`linear_lambda`（默认 `0.0`）专用于分段线性回归树（piece-wise linear trees），严格对应 Shi et al. (2018, `arXiv:1802.05640`) 论文式 (3) 中的 $\lambda$ `[L497-L499]`；`min_gain_to_split`（默认 `0.0`）要求分裂增益达到下限才执行切分，可兼顾剪枝与提速 `[L501-L505]`。

4. **DART、GOSS、类别特征分裂与 Voting 并行专属控制参数** `[L507-L593]`：
   - **DART 6 参数**：`drop_rate`（0.1，每轮丢弃历史树比例）、`max_drop`（50，单轮最多丢弃棵数，`<=0` 不限）、`skip_drop`（0.5，跳过 dropout 的概率）、`xgboost_dart_mode`（`false`）、`uniform_drop`（`false`）、`drop_seed`（4）`[L507-L543]`。
   - **GOSS 2 参数**：`top_rate`（0.2，大梯度样本保留比例）与 `other_rate`（0.1，小梯度样本随机保留比例）`[L545-L555]`。
   - **类别特征原生分裂 5 参数**：`min_data_per_group`（100，每个类别分组最少样本数）、`max_cat_threshold`（32，限制类别切分点搜索上限以提速）、`cat_l2`（10.0，类别分裂 $L_2$ 正则）、`cat_smooth`（10.0，平滑低频类别噪声）、`max_cat_to_onehot`（4，当特征基数 $\le$ 该值时退化为 one-vs-other 切分，否则启用多对多最优划分）`[L557-L587]`。
   - **Voting 并行**：`top_k`（20）控制投票并行中每台机器上报的候选特征数，值越大越精确但速度越慢 `[L589-L593]`。

5. **强领域约束与业务先验注入体系** `[L595-L695]`：
   - **单调性约束三件套**：`monotone_constraints` 按特征顺序指定 `1`（递增）、`-1`（递减）、`0`（无约束）；`monotone_constraints_method` 在 `basic`（零开销但过度约束）、`intermediate`（极轻微开销、显著缓解过度约束）和 `advanced`（开销略高、约束最松、效果最好）间权衡，后两者及 `monotone_penalty`（禁止树前 $\lfloor X \rfloor$ 层执行单调分裂并随深度施加连续递增惩罚）均源自 Augustyniak 等人的 `hal-02862802` 论文 `[L595-L621]`。
   - **特征增益加权与树顶强制分裂**：`feature_contri` 按特征顺序对分裂增益乘以非负系数；`forcedsplits_filename` 读入嵌套 JSON 文件，在 best-first（leaf-wise）搜索开始前强制在每棵树顶部执行指定分裂（含数值阈值与 one-hot 形式类别分裂），但若该强制分裂令增益恶化则会被忽略 `[L623-L639]`。
   - **交互约束（`interaction_constraints`）**：将特征划入若干允许共现集合，任意两个特征能同时出现在树中同一条分支上的充要条件是至少存在一个约束组同时包含二者 `[L683-L695]`。

6. **模型在线 Refit、成本敏感 Boosting（CEGB）与层级路径平滑（Path Smoothing）** `[L641-L681]`：
   - `refit_decay_rate`（默认 `0.9`）以指数滑动平均方式融合旧叶值与新数据拟合叶值 `[L641-L645]`。
   - **CEGB（Cost-Effective Gradient Boosting）四参数**：针对特征采集/计算有现实成本的场景，通过总乘子 `cegb_tradeoff`（1.0）、节点分裂成本 `cegb_penalty_split`（0.0）、按样本计费的特征懒惰成本 `cegb_penalty_feature_lazy`（per data point）与全森林仅计一次的特征耦合成本 `cegb_penalty_feature_coupled`（once per forest）在精度与特征成本间权衡 `[L647-L665]`。
   - **路径平滑（`path_smooth`，默认 `0`）**：对小样本叶子沿根到叶路径递归向父节点权重收缩，防止深层小叶过拟合，且由于父节点自身也经过平滑（根节点除外），平滑效应会随树深逐层累积 `[L667-L681]`。

7. **日志/CLI 模型持久化与 v4.0.0 梯度量化训练（Quantized Gradient Training）** `[L697-L781]`：
   - `verbosity`（默认 `1`）分 4 档日志级别；`input_model`、`output_model`、`saved_feature_importance_type`（0=分裂次数，1=增益和）、`snapshot_freq` 均为 CLI 专属控制项 `[L697-L733]`。
   - **v4.0.0 梯度量化 4 参数**（仅限 `cpu` 与 `cuda`）：`use_quantized_grad` 将一阶梯度与二阶导离散化至 `num_grad_quant_bins`（默认 4）个桶，使训练主体算术转为整型运算以显著提速且大多精度损失极小；`stochastic_rounding`（默认 `true`）控制量化时采用随机舍入以消除系统性舍入偏差；`quant_train_renew_leaf`（默认 `false`）在树结构建完后用原始全精度梯度重算叶值，文档特别指出这对**排序目标（ranking objectives）**保持高精度极为关键 `[L735-L781]`。

---

## 2. 数学公式、符号定义与成立前提/假设

本块包含多条显式数学公式与精确映射规则，按原文逐一整理如下：

1. **联合列采样有效比例** `[L443]`：
   $$f_{\text{node}} = \text{feature\_fraction} \times \text{feature\_fraction\_bynode}$$
   - **前提**：$0.0 < \text{feature\_fraction} \le 1.0$，$0.0 < \text{feature\_fraction\_bynode} \le 1.0$；前者按树采样，后者在树级候选集合内按节点二次采样。

2. **叶输出最大步长约束** `[L487]`：
   $$|w_{\text{final}}| \le \text{learning\_rate} \times \text{max\_delta\_step}$$
   - **前提**：仅当 `max_delta_step > 0` 时生效（`<= 0` 表示无约束）`[L485-L487]`。

3. **特征贡献系数对分裂增益的修正** `[L625]`：
   $$\text{gain}[i] \leftarrow \max\!\big(0,\; \text{feature\_contri}[i]\big) \times \text{gain}[i]$$
   - **符号**：$i$ 为第 $i$ 个特征索引；须按顺序为全部特征提供权重向量 `[L625-L627]`。若 $\text{feature\_contri}[i] \le 0$，则该特征增益恒被截断为 $0$。

4. **单调分裂深度惩罚规则** `[L619]`：
   $$\text{Forbidden levels} = \{0, 1, \dots, \lfloor X \rfloor - 1\}, \quad X = \text{monotone\_penalty} \ge 0.0$$
   - **机制**：参数 $X$ 禁止树的前 $\lfloor X \rfloor$ 层（向下取整）出现单调特征分裂；对于允许分裂的更深层，施加关于 $X$ 连续递增的惩罚函数；$X = 0.0$ 时不惩罚。前提是已设置 `monotone_constraints` `[L617-L621]`。

5. **树 Refit 的叶值指数衰减更新** `[L643]`：
   $$\text{leaf\_output} = \rho \cdot \text{old\_leaf\_output} + (1.0 - \rho) \cdot \text{new\_leaf\_output}, \quad \rho = \text{refit\_decay\_rate} \in [0.0, 1.0]$$
   - **前提**：仅在 CLI 的 `refit` 任务或各语言包的 `refit` 函数中生效 `[L643-L645]`。

6. **Path Smoothing 节点权重递归平滑公式** `[L679-L681]`：
   $$w_{\text{smooth}} = w \cdot \frac{n / s}{n / s + 1} + w_p \cdot \frac{1}{n / s + 1} = \frac{n \cdot w + s \cdot w_p}{n + s}$$
   - **符号定义**：
     - $s = \text{path\_smooth} \ge 0.0$ 为平滑强度超参（$s = 0$ 时不平滑）；
     - $n$ 为当前节点包含的样本数；
     - $w$ 为最小化当前节点损失的未平滑最优权重，近似为 $w \approx -\dfrac{\sum g_i}{\sum h_i}$；
     - $w_p$ 为父节点输出权重（除根节点外，$w_p$ 自身也已经过同类平滑，因此收缩效应随树深逐级累积）。
   - **强制前提**：若 $\text{path\_smooth} > 0$，则必须满足 $\text{min\_data\_in\_leaf} \ge 2$ `[L675]`。

7. **特征交互约束的形式化条件** `[L695]`：
   设约束集合族为 $\mathcal{C} = \{C_1, C_2, \dots, C_m\}$，任意两特征 $(f_a, f_b)$ 允许出现在同一条根-叶路径（branch）上的充要条件为：
   $$\exists\, C_k \in \mathcal{C} \quad \text{s.t.} \quad \{f_a, f_b\} \subseteq C_k$$

8. **其他参数默认值与硬约束汇总** `[L413-L781]`：
   - 随机种子默认值全景：`bagging_seed = 3`、`feature_fraction_seed = 2`、`extra_seed = 6`、`drop_seed = 4`（结合 chunk 3 的 `data_random_seed = 1` 与 `objective_seed = 5` 可见 LightGBM 为各子模块分配了互异的默认种子）。
   - 正则与早停：`early_stopping_min_delta >= 0.0`（默认 `0.0`）、`lambda_l1 >= 0.0`、`lambda_l2 >= 0.0`、`linear_lambda >= 0.0`、`min_gain_to_split >= 0.0`、`cegb_tradeoff >= 0.0`（默认 `1.0`）、`cegb_penalty_split >= 0.0`。
   - 比例类参数：`drop_rate, skip_drop, top_rate, other_rate \in [0.0, 1.0]`。
   - 类别与投票参数：`min_data_per_group > 0`（100）、`max_cat_threshold > 0`（32）、`cat_l2 >= 0.0`（10.0）、`cat_smooth >= 0.0`（10.0）、`max_cat_to_onehot > 0`（4）、`top_k > 0`（20）。

---

## 3. 关键图表、实证数据、历史案例与具体数字

1. **版本演进里程碑**：
   - **v4.0.0**：引入整套梯度量化训练栈（`use_quantized_grad`、`num_grad_quant_bins`、`quant_train_renew_leaf`、`stochastic_rounding`）`[L747, L759, L771, L781]`；
   - **v4.4.0**：新增 `early_stopping_min_delta` `[L475]`；
   - **v4.6.0**：新增 `bagging_by_query` `[L425]`。
2. **关键默认值与数值示例**：
   - DART 默认配置：`drop_rate = 0.1`、`max_drop = 50`、`skip_drop = 0.5` `[L507-L525]`。
   - GOSS 默认采样比：`top_rate = 0.2`（保留梯度绝对值最大的 20% 样本）+ `other_rate = 0.1`（从剩余 80% 中随机抽样 10%），即每轮默认使用约 30% 样本（若按全集比例计）`[L545-L555]`。
   - 类别特征默认防护参数：`min_data_per_group = 100`、`max_cat_threshold = 32`、`cat_l2 = 10.0`、`cat_smooth = 10.0`、`max_cat_to_onehot = 4` `[L557-L587]`。
   - `num_grad_quant_bins` 默认仅为 **4** 个量化桶（即 2-bit 级别离散化）`[L749]`。
   - `verbosity` 数值编码：`< 0`（Fatal）、`= 0`（Error/Warning）、`= 1`（Info，默认）、`> 1`（Debug）`[L701]`。
   - `saved_feature_importance_type` 数值编码：`0`（split count，默认）、`1`（gain sum）`[L723]`。
   - `interaction_constraints` 跨语言写法示例：CLI 为 `[0,1,2],[2,3]`；Python 为 `[[0, 1, 2], [2, 3]]`；R 为 `list(c("var1", "var2", "var3"), c("var3", "var4"))` 或 **1-based** 整型向量 `list(c(1L, 2L, 3L), c(3L, 4L))` `[L689-L693]`。
   - `forcedsplits_filename` 参考示例：`examples/binary_classification/forced_splits.json` `[L639]`。
3. **引用的核心学术文献**：
   - **分段线性梯度提升树**：*Gradient Boosting with Piece-Wise Linear Regression Trees* (`arXiv:1802.05640`，对应 `linear_lambda` 在 Eq. 3 中的定义）`[L499]`；
   - **高级单调约束与单调分裂惩罚**：HAL 论文 `hal-02862802`（对应 `monotone_constraints_method` 的 `intermediate` / `advanced` 及 `monotone_penalty`）`[L611-L619]`。

---

## 4. 边界条件、反例、局限性与常见误区

1. **`feature_fraction_bynode` 无法加速训练（与 `feature_fraction` 的本质性能差异）** `[L441]`：
   许多使用者误以为 `colsample_bynode` 和 `colsample_bytree` 一样能减少直方图构建耗时；文档明确指出 `feature_fraction_bynode` **不能加速训练**（因为特征子集在分裂节点层面动态抽样，无法在树初始化前跳过整列直方图构建），仅用于抑制过拟合。且两者同时启用时是**乘法复合**而非取较小值 `[L443]`。
2. **多验证集/多指标早停的“短板触发”行为** `[L465, L479]`：
   当 `first_metric_only=false`（默认）时，只要**任意一个**验证集上的**任意一个**指标连续 `early_stopping_round` 轮不改善就会终止训练——这可能导致次要监控指标过早打断主指标仍在提升的训练。须显式设 `first_metric_only=true` 才能锁定第一指标。
3. **`path_smooth > 0` 的隐蔽硬约束** `[L675]`：
   开启路径平滑时，如果同时把 `min_data_in_leaf` 设为 `0` 或 `1`，将违反硬约束（`min_data_in_leaf` 必须至少为 `2`）。且因平滑沿路径递归传递，深树上的累积平滑效应远强于单层公式直觉 `[L681]`。
4. **`forcedsplits_filename` 并非“无条件强制”** `[L637]`：
   如果 JSON 中指定的强制分裂会使分裂增益变差（makes gain worse），LightGBM 会直接**忽略该强制分裂**！且类别特征的强制分裂仅支持 one-hot 形式（`left` 含指定值，`right` 为其余值），不支持多值集合 `[L635-L637]`。
5. **单调性约束 `basic` 方法的过度约束问题** `[L609-L613]`：
   默认的 `monotone_constraints_method=basic` 虽然不拖慢训练，但会严重**过度约束（over-constrains）**预测结果从而损失精度；实践中有单调约束需求时，文档明确建议评估 `intermediate` 或 `advanced`（以及搭配 `monotone_penalty` 防止浅层过早按单调特征锁死子树空间）。
6. **`interaction_constraints` 的 R 语言 1-based 索引陷阱** `[L693]`：
   CLI 与 Python 均采用 0-based 特征索引（`0` 为第 1 个特征），唯独 R 包的数值向量要求 **1-based** 索引（`1L` 为第 1 个特征），跨语言迁移配置时极易错位 1 列。
7. **梯度量化的设备限制与排序任务精度衰退** `[L745-L781]`：
   - 全部 4 个梯度量化参数**仅支持 `cpu` 与 `cuda`**，不支持 OpenCL `gpu`；
   - 在排序目标（ranking objectives）下直接开启梯度量化容易掉点，必须配合 **`quant_train_renew_leaf=true`** 用原始全精度梯度刷新叶值 `[L767]`。
8. **CEGB 的 `lazy` 与 `coupled` 语义区分** `[L655-L665]`：
   `cegb_penalty_feature_lazy` 按**每个数据点**每次使用该特征计费（适合推理阶段动态按需查询/化验特征的成本），而 `cegb_penalty_feature_coupled` 在**整片森林**中首次使用该特征时一次性计费（适合购买整列外部数据源的固定成本）——二者建模的现实经济约束截然不同，切忌混用。
9. **CLI 专属参数边界** `[L711, L717, L725, L733]`：
   `input_model`、`output_model`、`saved_feature_importance_type`、`snapshot_freq` 均仅限 CLI 版本使用，Python/R 需改用对应 API 方法或回调。

---

## 5. 原文位置锚点索引

| 章节 / 主题 | 原文行号锚点 | 核心内容摘要 |
| :--- | :--- | :--- |
| Bagging 续与特征子采样 | `[L413-L447]` | `bagging_freq` 语义、`bagging_seed`、`bagging_by_query`(v4.6)、`feature_fraction` / `_bynode` |
| 极端随机树与早停 | `[L449-L479]` | `extra_trees`/`extra_seed`、`early_stopping_round`、`_min_delta`(v4.4)、`first_metric_only` |
| 正则化与叶值限制 | `[L481-L505]` | `max_delta_step`、`lambda_l1`、`lambda_l2`、`linear_lambda`、`min_gain_to_split` |
| DART 与 GOSS 参数 | `[L507-L555]` | `drop_rate`/`max_drop`/`skip_drop`/`xgboost_dart_mode`/`uniform_drop`/`drop_seed`；`top_rate`/`other_rate` |
| 类别分裂与 Voting | `[L557-L593]` | `min_data_per_group`、`max_cat_threshold`、`cat_l2`、`cat_smooth`、`max_cat_to_onehot`、`top_k` |
| 单调性、增益权重与强制分裂 | `[L595-L639]` | `monotone_constraints` 三件套、`feature_contri`、`forcedsplits_filename` |
| Refit、CEGB 与路径平滑 | `[L641-L681]` | `refit_decay_rate`、CEGB 4 参数、`path_smooth` 递归公式 |
| 交互约束与日志/CLI 持久化 | `[L683-L733]` | `interaction_constraints`、`verbosity`、`input_model`/`output_model`/`saved_feature_importance_type`/`snapshot_freq` |
| 梯度量化训练 (v4.0.0) | `[L735-L781]` | `use_quantized_grad`、`num_grad_quant_bins`、`quant_train_renew_leaf`、`stochastic_rounding` |
| 章节过渡标题 | `[L783-L788]` | `IO Parameters` → `Dataset Parameters` |
