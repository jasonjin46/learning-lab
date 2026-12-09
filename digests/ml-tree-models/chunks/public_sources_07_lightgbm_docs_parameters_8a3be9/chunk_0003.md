# LightGBM 官方参数文档精读笔记（chunk_0003）

- **来源文档**：`sources/ml-tree-models/public_sources/07_lightgbm_docs_parameters.txt`（`microsoft/LightGBM` 仓库 `docs/Parameters.rst`，commit `11f15cac26d2a03fe6730626f704bb25309437e0`，branch `main`，抓取日期 2026-12-08）
- **Document ID**：`public_sources_07_lightgbm_docs_parameters_8a3be9`
- **分块标识**：`chunk_0003`（3/4）
- **原文位置锚点**：`[L789-L1161]`（总计 1492 行）

---

## 1. 本块核心论点与完整逻辑链

本块完整覆盖了 LightGBM **IO Parameters 全部三大子块（Dataset Parameters、Predict Parameters、Convert Parameters）** 以及 **Objective Parameters 的前半部分** `[L789-L1161]`。其底层工程逻辑围绕“**数据离散化与内存布局 → 推理导出与可解释性 → 目标函数统计校正**”三阶段展开：

1. **Dataset Parameters：分段线性树开关、直方图分箱与 EFB/稀疏/缺失值机制** `[L789-L1003]`：
   - **分段线性梯度提升树（`linear_tree`，默认 `false`）** `[L789-L811]`：虽然在算法上属于模型形态，但因涉及 `Dataset` 保留原始数值信息以拟合叶内线性模型，故归入 Dataset Parameters。其分裂方式与普通树一致，但**每个叶节点不再输出常数，而是用该叶所在分支路径上出现过的全部数值特征拟合一个线性模型**；特殊地，**第一棵树仍为常数叶**，且类别特征仅参与分裂不进入叶内线性模型 `[L791-L799]`。使用前建议对特征做标准化/重缩放（使均值和标准差量级一致），且缺失值绝不可编码为 `0`（须用 Python `np.nan`、CLI `NA`、R `NA`/`NA_real_`/`NA_integer_`）`[L801-L803]`。
   - **直方图分箱与压缩（Binning）** `[L813-L845]`：`max_bin`（默认 255，下限 `> 1`）决定连续特征离散化的最大桶数，兼管内存压缩（`max_bin=255` 时每个特征值仅占 1 字节 `uint8_t`）与正则化权衡（更少 bin 会降低训练精度但可能提升泛化）；`max_bin_by_feature` 支持逐特征定制分箱上限；`min_data_in_bin`（默认 3）防止“单样本单桶”引发过拟合；`bin_construct_sample_cnt`（默认 `200000`）控制估计分箱边界时的抽样量（稀疏数据应调大，过小会导致异常报错和精度崩溃）；`data_random_seed`（默认 1）控制建桶抽样随机性。
   - **稀疏优化、互斥特征捆绑（EFB）、缺失值语义与特征预过滤** `[L847-L873]`：`is_enable_sparse`（默认 `true`）开关稀疏优化；`enable_bundle`（默认 `true`）开关 LightGBM 原论文（Ke et al., NeurIPS 2017）提出的 **Exclusive Feature Bundling（EFB）**，关闭会在稀疏数据上显著拖慢训练；`use_missing`（默认 `true`）控制是否启用缺失值特殊分支路由；`zero_as_missing`（默认 `false`）决定是否把全部 `0`（包括 LibSVM / 稀疏矩阵中未显式出现的隐式零值）视为缺失值；`feature_pre_filter`（默认 `true`）在构建 `Dataset` 时直接剔除按 `min_data_in_leaf` 不可分裂的特征以加速。
   - **文本文件解析、分布式预分区与列索引约定** `[L875-L971]`：`pre_partition`（默认 `false`）标明分布式训练（不含 `feature_parallel`）中各节点是否各自持有预分片数据；`two_round`（默认 `false`，仅文本文件）在超大文件超出内存时改用两轮流式加载以替代默认的内存映射（mmap）；`header`、`label_column`、`weight_column`、`group_column`、`ignore_column` 均为直接读文本文件时的列声明参数；`categorical_feature` 声明类别特征并附带 8 条关键类型/编码与内存规则 `[L949-L971]`。
   - **自定义分箱边界、二进制缓存与定制解析器** `[L973-L1003]`：`forcedbins_filename` 通过 JSON 指定逐特征的 `bin_upper_bound`；`save_binary`（CLI 专属）把数据集（含验证集）存为二进制加速二次加载，但**不保存 `init_score`**；`precise_float_parser` 换取更精确的文本浮点解析但显著变慢；**v4.0.0 新增** `parser_config_file` 用于定制解析器初始化配置（指向 `Microsoft/LightGBM-transform`，但非 LightGBM 官方维护）。

2. **Predict Parameters：切片推理、原始分/叶索引/TreeSHAP 归因与推理早停** `[L1005-L1094]`：
   - 迭代区间控制：`start_iteration_predict`（默认 `0`）与 `num_iteration_predict`（默认 `-1` 不限）支持按任意子区间 `[start, start + num)` 树进行推理 `[L1008-L1022]`。
   - 多种预测输出模式：`predict_raw_score`（输出未经过 link/sigmoid/softmax 变换的原始累加分）、`predict_leaf_index`（输出样本在每棵树落入的叶节点编号，常用于 GBDT+LR 特征交叉）、`predict_contrib`（基于 Lundberg & Lee `arXiv:1706.06060` 估算 **SHAP values**，返回 `#features + 1` 列，末列为训练集上模型输出的期望基线值）`[L1024-L1050]`。
   - 安全检查与推理加速：`predict_disable_shape_check`（默认 `false`）允许在危险场景下绕过特征列数一致性报错；`pred_early_stop`（配 `pred_early_stop_freq=10` 与 `pred_early_stop_margin=10.0`）仅针对**分类与排序**任务在预测普通分或原始分时提前终止后续树的遍历以提速，但可能影响精度；`output_result`（CLI 专属，默认 `LightGBM_predict_result.txt`）指定结果输出文件 `[L1052-L1094]`。

3. **Convert Parameters：模型代码化导出** `[L1096-L1115]`：
   - `convert_model_language`（仅支持 `cpp`，导出至 `convert_model` 默认 `gbdt_prediction.cpp`；其他语言推荐使用第三方工具 `m2cgen`），CLI 专属；若在 `task=train` 时同时设置了 `convert_model_language`，训练结束后会自动执行转换 `[L1099-L1115]`。

4. **Objective Parameters（前半段）：类别数、类别不均衡修正与初始偏置** `[L1117-L1160]`：
   - `objective_seed`（默认 5，仅限 `rank_xendcg`）控制目标函数内随机过程；`num_class`（默认 1，须 `> 0`）指定多分类类别总数；
   - `is_unbalance`（默认 `false`）与 `scale_pos_weight`（默认 `1.0`，`> 0.0`）专用于 `binary` 与 `multiclassova` 的正负样本不均衡加权，二者**互斥**，且均伴随**概率校准失真**风险；
   - `sigmoid`（默认 `1.0`，`> 0.0`）调节 `binary`、`multiclassova`、`lambdarank` 中 Sigmoid 函数的缩放斜率；
   - `boost_from_average`（默认 `true`）在 `regression`、`binary`、`multiclassova`、`cross-entropy` 中将初始基线分设为标签均值（或其对应 link 值）以加快收敛 `[L1156-L1160]`。

---

## 2. 数学公式、符号定义与成立前提/假设

本块核心的数据表示、输出维度与约束定义如下：

1. **特征离散化存储位宽与 `max_bin` 关系** `[L813-L819]`：
   $$\text{max\_bin} > 1, \quad \text{当 } \text{max\_bin} \le 255 \text{ 时自动压缩为 } \texttt{uint8\_t} \text{（1 字节/值）}$$
   - 每个 bin 需满足样本数 $\ge \text{min\_data\_in\_bin} > 0$（默认 3）`[L827-L831]`。

2. **SHAP 特征归因（`predict_contrib=true`）输出维度与加和结构** `[L1042-L1048]`：
   $$\text{Output Dimension} = \#\text{features} + 1$$
   - 前 $\#\text{features}$ 项为每个特征对该样本预测的 SHAP 贡献值 $\phi_1(x), \dots, \phi_d(x)$，第 $d+1$ 项（末列）为模型在训练集上的期望输出值 $\phi_0 = \mathbb{E}[f(X)]$。
   - **前提**：仅在 `prediction` 任务使用；**不支持分段线性树（`linear_tree=true`）** `[L1050]`。

3. **文本加载时的 0-based 列索引偏移公式** `[L917, L933, L945, L961]`：
   当以整数传入 `weight_column`、`group_column`、`ignore_column` 或 `categorical_feature` 时，索引**从 `0` 开始且剔除标签列（`label_column`）**：
   $$\text{param\_index}(c) = \begin{cases} c, & c < c_{\text{label}} \\ c - 1, & c > c_{\text{label}} \end{cases}$$
   - 示例：若 `label` 在第 0 列（`column_0`），`weight` 或 `query_id` 在第 1 列（`column_1`），则正确传参为 `weight=0` 或 `query=0` `[L917, L933]`。

4. **类别特征整型编码的值域约束** `[L957-L971]`：
   $$0 \le v_{\text{cat}} < \texttt{Int32.MaxValue} = 2{,}147{,}483{,}647 = 2^{31} - 1$$
   - 所有值强制转换为 `int32`；浮点数执行**向零截断（rounded towards 0）**；任何 $v_{\text{cat}} < 0$ 一律视为**缺失值（missing values）**；最优实践是使用从 $0$ 开始的连续非负整数以节省内存 `[L957-L971]`。

5. **核心参数约束与适用域汇总** `[L789-L1160]`：

| 参数名 | 默认值 | 约束 / 取值 | 严格限定适用条件 |
| :--- | :--- | :--- | :--- |
| `max_bin` | `255` | `> 1` | 配合 `max_bin_by_feature` 逐列覆写 `[L813-L825]` |
| `min_data_in_bin` | `3` | `> 0` | 防单样本单桶过拟合 `[L827-L831]` |
| `bin_construct_sample_cnt` | `200000` | `> 0` | 稀疏数据需调大 `[L833-L841]` |
| `start_iteration_predict` | `0` | $\le 0$ 从首轮开始 | 仅 `prediction` 任务 `[L1008-L1014]` |
| `num_iteration_predict` | `-1` | $\le 0$ 不限轮数 | 仅 `prediction` 任务 `[L1016-L1022]` |
| `pred_early_stop_freq` | `10` | `int` | 仅 `prediction` 且 `pred_early_stop=true` `[L1076-L1080]` |
| `pred_early_stop_margin` | `10.0` | `double` | 仅 `prediction` 且 `pred_early_stop=true` `[L1082-L1086]` |
| `num_class` | `1` | `> 0` | 仅多分类应用 `[L1126-L1128]` |
| `scale_pos_weight` | `1.0` | `> 0.0` | 仅 `binary`/`multiclassova`，与 `is_unbalance` 互斥 `[L1140-L1148]` |
| `sigmoid` | `1.0` | `> 0.0` | 仅 `binary`/`multiclassova`/`lambdarank` `[L1150-L1154]` |

---

## 3. 关键图表、实证数据、历史案例与具体数字

1. **核心数值常数与默认配置**：
   - `max_bin = 255`（对应 `uint8_t` 1 字节上限）、`min_data_in_bin = 3`、`bin_construct_sample_cnt = 200000`、`data_random_seed = 1` `[L813-L845]`。
   - `Int32.MaxValue = 2147483647`（类别特征值上限）`[L963]`。
   - 推理早停默认参数：`pred_early_stop_freq = 10`（每 10 棵树检查一次）、`pred_early_stop_margin = 10.0` `[L1076-L1086]`。
   - `objective_seed = 5`、`num_class = 1`、`scale_pos_weight = 1.0`、`sigmoid = 1.0` `[L1120-L1154]`。
2. **版本演进与外部生态引用**：
   - **v4.0.0** 新增 `parser_config_file`，示例工具 `Microsoft/LightGBM-transform`（注明非 LightGBM 维护团队维护）`[L999-L1003]`。
   - 强制分箱 JSON 示例：`examples/regression/forced_bins.json`（含 `feature` 与 `bin_upper_bound` 数组）`[L977-L979]`。
   - 跨语言模型转换推荐工具：`m2cgen`（`github.com/BayesWitnesses/m2cgen`）`[L1103]`；扩展 SHAP（如 SHAP interaction values）推荐安装 `shap` 包 `[L1046]`。
3. **引用的两篇里程碑学术论文**：
   - **LightGBM 原论文（EFB）**：Ke et al. (NeurIPS 2017), *LightGBM: A Highly Efficient Gradient Boosting Decision Tree* `[L853]`；
   - **TreeSHAP 论文**：Lundberg & Lee (2017), *Consistent Individualized Feature Attribution for Tree Ensembles* / *A Unified Approach to Interpreting Model Predictions* (`arXiv:1706.06060`) `[L1042]`。

---

## 4. 边界条件、反例、局限性与常见误区

本块包含 LightGBM 实战中**最密集的隐藏踩坑点与不可逆工程边界**：

1. **`feature_pre_filter=true` 导致超参搜索 `min_data_in_leaf` 失效的经典大坑** `[L869-L873]`：
   因为 LightGBM 的 `Dataset` 对象**只初始化一次且不可变**，若在 Optuna/网格搜索 `min_data_in_leaf` 时复用同一个 `Dataset` 而未设 `feature_pre_filter=false`，那些在首次较大 `min_data_in_leaf` 下被预过滤掉的特征会在后续更小 `min_data_in_leaf` 的试验中永久丢失（除非重建 `Dataset`）。代价是设为 `false` 可能减慢训练。
2. **`linear_tree=true` 的五大硬限制与静默失效陷阱** `[L797-L811]`：
   - 仅支持 `cpu`/`gpu` 与 `serial` tree learner（不支持 `cuda` 或分布式并行）；
   - **不支持 `regression_l1` 目标函数**；
   - **显著增加内存占用**；
   - **关键陷阱**：同时使用 `monotone_constraints` 时，单调约束**仅在选分裂点时强制生效，不会在叶节点线性模型拟合时生效**——这意味着整体预测仍可能违背单调性！
   - **不支持 `predict_contrib`（SHAP 归因）** `[L1050]`；且切忌把缺失值填 `0` `[L801]`。
3. **`categorical_feature` 的六大反直觉陷阱** `[L957-L971]`：
   - **有序分类变量陷阱**：Python 中设 `categorical_feature="auto"` 且传入 pandas/DataFrame `category` 列时，**仅自动识别无序（unordered）类别列**，而**有序（ordered）类别列会被当作序数数值特征处理** `[L959]`；
   - **负数变缺失值**：所有负整数类别编码都会被静默视为 **missing values** `[L967]`；
   - **浮点向零截断**：传入浮点数类别编码会向 `0` 截断（如 `-0.9 -> 0`，`1.9 -> 1`）而非报错 `[L971]`；
   - **大整数爆内存**：若直接把哈希 ID 或超大整数（即使 $< 2147483647$）当类别编码会大幅消耗内存，应映射为从 `0` 开始的连续整数 `[L965]`；
   - **不可施加单调约束**：输出无法相对于类别特征施加 `monotone_constraints` `[L969]`；
   - **跳过标签列的 0-based 索引偏差**：与 `weight_column`/`group_column`/`ignore_column` 一样，传整数索引时不计入标签列 `[L917, L933, L945, L961]`。
4. **`ignore_column` 仍要求合法文件格式** `[L947]`：
   即使某列被列入 `ignore_column` 在训练中完全不用，文本文件解析时该列内容仍必须符合 LightGBM 可解析的合法格式（例如不能塞入无法解析的脏字符串）。
5. **`save_binary=true` 不保存 `init_score`** `[L985]`：
   序列化后的 `.bin` 文件会包含标签、权重、分组等，但**不包含 `init_score`**（必须另配 `train.txt.bin.init` 外部文件，见 chunk 4 `[L1439]`）。
6. **`is_unbalance=true` 与 `scale_pos_weight` 破坏概率校准且二者互斥** `[L1134-L1148]`：
   官方文档明确警示：启用这两个参数虽然通常能提高 AUC/F1 等整体指标，但**会导致个体类别预测概率估计严重失准（poor estimates of the individual class probabilities）**；且绝不可同时启用两者，只能二选一。
7. **`predict_disable_shape_check=true` 的高危性** `[L1058-L1062]`：
   开启后跳过推理特征维度校验极易产生静默错误预测，仅当确信缺失特征从未被任何树节点用作分裂特征且生成代价极高时才可谨慎使用。
8. **`pred_early_stop=true` 的适用范围限制** `[L1066-L1074]`：
   仅限分类和排序应用、仅限普通分或原始分预测，**严禁用于回归任务、随机森林（`rf`）模式或自定义目标函数（`custom`）**，且可能牺牲预测精度。
9. **`predict_contrib` 与第三方 `shap` 包返回格式的差异** `[L1048]`：
   LightGBM 原生 `predict_contrib` 返回一个包含额外末列（期望值）的单一矩阵，而 `shap` 包通常将其拆分为 `shap_values` 与 `expected_value` 分开返回。
10. **`zero_as_missing` 与稀疏矩阵交互风险** `[L863]`：
    开启 `zero_as_missing=true` 会把 LibSVM 和稀疏矩阵中所有未显式记录的 `0` 一并当作缺失值，若业务中 `0` 代表真实的“数量为零”而非“未观测”，将彻底扭曲语义。

---

## 5. 原文位置锚点索引

| 章节 / 主题 | 原文行号锚点 | 核心内容摘要 |
| :--- | :--- | :--- |
| Dataset: `linear_tree` | `[L789-L811]` | 分段线性树工作机制、特征缩放、缺失值规范与 4 项硬件/目标/单调限制 |
| Dataset: 分箱与压缩 | `[L813-L845]` | `max_bin`（`uint8_t`）、`max_bin_by_feature`、`min_data_in_bin`、`bin_construct_sample_cnt`、`data_random_seed` |
| Dataset: 稀疏、EFB、缺失与预过滤 | `[L847-L873]` | `is_enable_sparse`、`enable_bundle`（EFB）、`use_missing`、`zero_as_missing`、`feature_pre_filter` |
| Dataset: 分布式与文本列声明 | `[L875-L947]` | `pre_partition`、`two_round`、`header`、`label_column`、`weight_column`、`group_column`、`ignore_column` |
| Dataset: `categorical_feature` | `[L949-L971]` | 类别特征声明、`int32`/负数/浮点/ordered category 8 条关键规则 |
| Dataset: 强制分箱、二进制与解析器 | `[L973-L1003]` | `forcedbins_filename`、`save_binary`、`precise_float_parser`、`parser_config_file`(v4.0.0) |
| Predict Parameters | `[L1005-L1094]` | 迭代切片、raw/leaf/contrib(TreeSHAP)、shape check 跳过、`pred_early_stop` 三参数、`output_result` |
| Convert Parameters | `[L1096-L1115]` | `convert_model_language`（仅 `cpp`、`m2cgen`）、`convert_model` |
| Objective Parameters（前半） | `[L1117-L1160]` | `objective_seed`、`num_class`、`is_unbalance`、`scale_pos_weight`、`sigmoid`、`boost_from_average` |
