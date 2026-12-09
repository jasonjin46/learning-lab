# LightGBM 官方参数文档精读笔记（chunk_0004）

- **来源文档**：`sources/ml-tree-models/public_sources/07_lightgbm_docs_parameters.txt`（`microsoft/LightGBM` 仓库 `docs/Parameters.rst`，commit `11f15cac26d2a03fe6730626f704bb25309437e0`，branch `main`，抓取日期 2026-12-08）
- **Document ID**：`public_sources_07_lightgbm_docs_parameters_8a3be9`
- **分块标识**：`chunk_0004`（4/4）
- **原文位置锚点**：`[L1162-L1492]`（总计 1492 行）

---

## 1. 本块核心论点与完整逻辑链

本块是 LightGBM 官方参数手册的收官部分，依次完成了 **Objective Parameters 后半段（特定回归与排序目标专属超参）**、**Metric Parameters（完整评估指标体系与自定义评估阈值）**、**Network Parameters（分布式网络拓扑参数）**、**GPU Parameters（OpenCL 与 CUDA 多卡硬件参数）** 以及 **Others（外部伴随文件约定：初始分、样本权重、排序分组）** `[L1162-L1492]`。

1. **Objective Parameters（后半段）：回归目标变换与排序目标精细调控** `[L1162-L1228]`：
   - **回归族专用超参** `[L1162-L1196]`：
     - `reg_sqrt`（默认 `false`，仅 `regression`）：对大跨度目标值自动拟合 $\sqrt{y}$，推理时自动平方还原为 $\hat{y}^2$ `[L1162-L1168]`；
     - `alpha`（默认 `0.9`，`> 0.0`）：同时服务于 `huber` 损失（控制二次到线性的切换点）与 `quantile` 回归（目标分位数 $\alpha$）`[L1170-L1174]`；
     - `fair_c`（默认 `1.0`，`> 0.0`）：控制 `fair` 损失平滑拐点 `[L1176-L1180]`；
     - `poisson_max_delta_step`（默认 `0.7`，`> 0.0`）：`poisson` 回归中用于防止指数连接函数下梯度步长爆炸的优化护栏 `[L1182-L1186]`；
     - `tweedie_variance_power`（默认 `1.5`，约束 $[1.0, 2.0)$）：调节 Tweedie 复合分布的方差幂次，趋近 `1` 逼近 **Poisson 分布**，趋近 `2` 逼近 **Gamma 分布** `[L1188-L1196]`。
   - **LambdaRank 排序专属超参** `[L1198-L1228]`：
     - `lambdarank_truncation_level`（默认 `30`，`> 0`）：直接对应 Burges (2010) LambdaMART 综述第 3 节的“截断层级（truncation level）”，控制训练重点聚焦于前多少条排序结果；文档给出了清晰的调参推理链：若目标指标为 **NDCG@$k$**，最优截断值通常应**略高于 $k$（如 $k + 3$）**，以纳入更多文档对参与梯度学习，但又不能过高以免偏离 NDCG@$k$ 的头部排序目标 `[L1198-L1204]`；
     - `lambdarank_norm`（默认 `true`）：跨 query 对 lambda 梯度做归一化以改善不同查询文档数/相关性分布不均衡问题；设为 `false` 则退回原始 LambdaRank 算法 `[L1206-L1212]`；
     - `label_gain`（默认 $2^l - 1$ 序列：`0,1,3,7,15,31,63,...,2^30-1`）：定义各整型相关性等级对应的 DCG 增益 `[L1214-L1220]`；
     - **v4.1.0 新增** `lambdarank_position_bias_regularization`（默认 `0.0`，`>= 0.0`）：当提供展示位置信息并开启位置偏差（position bias）建模时，增大该正则项可压缩推断出的位置偏差因子 `[L1222-L1228]`。

2. **Metric Parameters：24 类内置评估指标与定制化评估口径** `[L1230-L1331]`：
   - `metric`（默认 `""`）支持逗号分隔同时计算多个指标：留空 `""` 会自动绑定与预定义 `objective` 对应的默认指标（自定义目标则不添加）；而传入**字符串 `"None"`**（别名 `na`/`null`/`custom`，注意**非 Python 的 `None` 对象**）则显式关闭所有内置指标 `[L1233-L1239]`。
   - 内置评估指标完整覆盖回归（`l1`/`l2`/`rmse`/`quantile`/`mape`/`huber`/`fair`/`poisson`/`gamma`/`gamma_deviance`/`tweedie` 及 **v4.7.0 新增 `r2`**）、排序（`ndcg`/`map`）、二分类与不均衡检索（`auc`/`average_precision`/`binary_logloss`/`binary_error`）、多分类（`auc_mu` 引自 Kleiman & Page ICML 2019、`multi_logloss`/`multi_error`）及概率分布散度（`cross_entropy`、`cross_entropy_lambda`“强度加权交叉熵”、`kullback_leibler`）`[L1241-L1289]`。
   - 配套控制：`metric_freq`（默认 1，CLI 专属）和 `is_provide_training_metric`（默认 `false`，CLI 专属）控制输出频率与是否打印训练集指标；`eval_at`（默认 `1,2,3,4,5`）指定 NDCG/MAP 截断位；`multi_error_top_k`（默认 `1`）定义 Top-$k$ 多分类错误率及其严格平局判定口径；`auc_mu_weights` 接收按行主序展平的 $n \times n$ 错分代价矩阵 `[L1291-L1331]`。

3. **Network Parameters：Socket 与 MPI 分布式集群连接配置** `[L1333-L1362]`：
   - `num_machines`（默认 1，`> 0`）在 **socket** 与 **MPI** 两种分布式版本中均须显式设置；`local_listen_port`（默认 `12400`，Dask 包中自动随机选取）设定本地监听端口并提示预先放通防火墙；`time_out`（默认 `120`，单位为**分钟**）设置 socket 超时；集群地址列表可通过 CLI 专属的 `machine_list_filename`（每行 `ip port` 空格分隔）或通用参数 `machines`（`ip1:port1,ip2:port2` 逗号分隔）传入 `[L1336-L1362]`。

4. **GPU Parameters：OpenCL（`gpu`）与 CUDA（`cuda`）双后端硬件参数分化** `[L1364-L1413]`：
   - 明确划清两种 GPU 后端的参数归属边界：`gpu_platform_id`（默认 `-1`）与 `gpu_use_dp`（默认 `false`）**仅适用于 OpenCL (`device_type="gpu"`)**；`num_gpu`（默认 `1`）与 **v4.7.0 新增** `gpu_device_id_list`（默认 `""`）**仅适用于 CUDA (`device_type="cuda"`)**；`gpu_device_id`（默认 `-1`）两者共用，且在 CUDA 多卡（`num_gpu > 1`）时特指 **master GPU** 的设备 ID `[L1367-L1413]`。分布式训练下允许不同机器配备不同数量的 GPU `[L1413]`。

5. **Others：外部伴随元数据文件（Sidecar Files）的自动加载协议** `[L1417-L1492]`：
   文档最后详述了 3 类与数据文件同目录存放、按固定后缀自动发现的逐行伴随文件规范，闭环呼应了 chunk 1 第 2 层参数合并优先级 `[L26]`：
   - **初始分数续训（`.init`）**：每行一个浮点初始分，原文本 `train.txt` 对应 `train.txt.init`，二进制缓存 `train.txt.bin` 须对应 `train.txt.bin.init`（解释了 chunk 3 中 `save_binary` 不存 `init_score` 后的续训接续机制）`[L1420-L1439]`；
   - **样本权重（`.weight`）**：每行一个非负权重，对应 `train.txt.weight`（亦可内嵌为 `weight_column`）`[L1441-L1462]`；
   - **排序分组（`.query`）**：每行一个整数表示该 query 包含的连续文档数（Python/R 中对应 `Dataset` 参数 `group`），对应 `train.txt.query`（亦可内嵌为 `group_column`），要求原始数据严格按 query 连续排序 `[L1464-L1492]`。

---

## 2. 数学公式、符号定义与成立前提/假设

1. **平方根目标变换（`reg_sqrt=true`）** `[L1166]`：
   $$y' = \sqrt{y}, \qquad \hat{y}_{\text{output}} = \big(\hat{y}'\big)^2$$
   - **前提**：仅适用于 `objective = regression`；隐含要求训练标签非负（$y \ge 0$）。

2. **Tweedie 分布方差幂次与特例退化关系** `[L1188-L1196]`：
   $$\operatorname{Var}(Y) \propto \mu^{p}, \qquad p = \text{tweedie\_variance\_power} \in [1.0, 2.0)$$
   - **退化边界**：$p \to 1$ 趋向 **Poisson** 分布；$p \to 2$ 趋向 **Gamma** 分布；默认值 $p = 1.5$ 位于复合泊松-伽马区间中点。

3. **LambdaRank 默认相关性增益序列与截断层级经验式** `[L1204, L1214]`：
   $$\text{label\_gain}(l) = 2^{l} - 1, \quad l \in \{0, 1, 2, \dots, 30\} \implies \{0, 1, 3, 7, 15, 31, 63, \dots, 2^{30}-1\}$$
   $$\text{lambdarank\_truncation\_level} \approx k + 3 \quad (\text{针对目标指标 } \text{NDCG@}k)$$
   - **符号**：$l \in \mathbb{Z}_{\ge 0}$ 为文档整型相关性标签（如 $l=2$ 对应增益 $2^2 - 1 = 3$）`[L1218]`。

4. **Top-$k$ 多分类错误率（`multi_error_top_k`）的严格平局判定公式** `[L1315-L1317]`：
   设类别总数为 $C = \text{num\_classes}$，对样本 $i$ 的真实类别 $y_i$ 预测得分为 $\hat{p}_{i, y_i}$，其余类别预测得分为 $\hat{p}_{i, c}$；令 $k = \text{multi\_error\_top\_k} > 0$，则该样本错误指示函数为：
   $$\text{err}_i = \begin{cases} 0, & \text{if } \Big|\big\{c \in \{1,\dots,C\} : \hat{p}_{i, c} < \hat{p}_{i, y_i}\big\}\Big| \ge C - k \\ 1, & \text{otherwise} \end{cases}$$
   - **关键严谨细节**：采用**严格小于（strictly less than）**判定，当 $k = 1$ 时等价于普通 `multi_error`，即若存在其他类别与真实类别得分打平（tie），该样本仍会被判错（$\text{err}_i = 1$）`[L1317-L1319]`。

5. **多分类 `auc_mu_weights` 矩阵展平映射** `[L1325-L1329]`：
   设类别数为 $n$，错分代价矩阵 $A \in \mathbb{R}^{n \times n}$ 按**行主序（row-major order）**展平为长度 $n^2$ 的列表 `w`，矩阵坐标 $[i, j]$ 与一维下标映射为：
   $$A[i, j] = w[i \cdot n + j], \qquad |w| = n \times n$$
   - 若未指定，则对所有类别使用等权重 `[L1331]`。

6. **Query 分组区间切分公式** `[L1484]`：
   给定分组长度向量 `group` $= [n_1, n_2, \dots, n_Q]$，第 $q$ 个 query 对应有序数据集中连续行区间（1-based 计法）：
   $$\left[\sum_{j=1}^{q-1} n_j + 1,\; \sum_{j=1}^{q} n_j\right]$$

---

## 3. 关键图表、实证数据、历史案例与具体数字

1. **版本演进节点**：
   - **v4.1.0**：新增 `lambdarank_position_bias_regularization` `[L1228]`；
   - **v4.7.0**：新增评估指标 `r2`（R-squared）`[L1271]` 与 CUDA 多卡设备列表参数 `gpu_device_id_list` `[L1395]`。
2. **具体默认数值与实操案例**：
   - 回归目标默认值：`alpha = 0.9`、`fair_c = 1.0`、`poisson_max_delta_step = 0.7`、`tweedie_variance_power = 1.5` `[L1170-L1188]`。
   - 排序目标默认值：`lambdarank_truncation_level = 30`、`eval_at = 1,2,3,4,5`、`label_gain` 默认最多覆盖 31 级整数标签（$0$ 至 $30$，最大默认增益 $2^{30}-1$）`[L1198, L1214, L1303]`。
   - 网络默认值：`num_machines = 1`、`local_listen_port = 12400`（Dask 随机端口）、`time_out = 120`（**分钟**，即 2 小时）`[L1336-L1350]`。
   - 伴随文件具体示例：
     - `train.txt.init` 示例值：`0.5, -0.1, 0.9` `[L1428-L1433]`；
     - `train.txt.weight` 示例值：`1.0, 0.5, 0.8` `[L1449-L1454]`；
     - `train.txt.query` / `group` 完整算例：**112 篇文档**，设置 `group = [27, 18, 67]`（$27 + 18 + 67 = 112$），划分为 3 组：第 1 组为记录 **1–27**，第 2 组为记录 **28–45**，第 3 组为记录 **46–112** `[L1473-L1484]`。
3. **引用的核心学术文献与官方规范**：
   - **LambdaMART 综述**：Burges (2010), *From RankNet to LambdaRank to LambdaMART: An Overview*（Microsoft Research，Sec. 3 截断层级）`[L1202]`；
   - **多分类 AUC-mu**：Kleiman & Page (ICML 2019, PMLR v97), `kleiman19a` `[L1277]`；
   - **评估指标参考实现**：`scikit-learn` 的 `average_precision_score` 与 `r2_score` `[L1269-L1271]`。

---

## 4. 边界条件、反例、局限性与常见误区

1. **CUDA vs OpenCL 浮点精度的重大认知反转（`gpu_use_dp`）** `[L1397-L1401]`：
   结合 chunk 1 `[L278]` 与本块 `[L1401]`，存在极易混淆的硬件实现差异：`gpu_use_dp`（默认 `false` 单精度）**仅对 OpenCL 后端 (`device_type="gpu"`) 有效**；而在 **CUDA 后端 (`device_type="cuda"`) 中，文档明确注明“目前仅支持双精度（only double precision is currently supported）”**！若误以为 CUDA 版 LightGBM 默认跑 FP32 或试图靠 `gpu_use_dp=false` 加速 CUDA，均属错误认知。
2. **`metric="None"` 字符串 vs Python `None` 对象的经典陷阱** `[L1237-L1239]`：
   文档特意加粗提醒：若想完全关闭指标注册，必须传入**字符串 `"None"`**（或 `"na"`、`"null"`、`"custom"`），而**不是** Python 的空值对象 `None`（留空或传空字符串 `""` 会自动注册与 `objective` 匹配的默认指标）。
3. **`num_gpu` 文档内部的约束与边界行为细节** `[L1403-L1409]`：
   参数签名声明 `constraints: num_gpu > 0`，但正文说明同时补充“if `0`, only 1 GPU will be used”，且仅在 `device_type="cuda"` 下生效；此外若 `num_gpu > 1` 且 `gpu_device_id_list=""`，则自动选取设备 ID 最小的若干张卡，`gpu_device_id` 决定其中的主卡（master GPU）`[L1383, L1393]`。
4. **`time_out` 单位是“分钟”而非“秒”** `[L1348-L1350]`：
   默认值 `120` 代表 **120 分钟（2 小时）**，误按秒配置（例如设为 `3600`）会导致挂死节点等待长达 2.5 天。
5. **`multi_error_top_k` 的严格小于平局处理** `[L1317]`：
   当真实类别与另一个类别的预测概率完全相等时，由于定义要求至少 `num_classes - k` 个类别得分**严格小于**真实类别得分，平局按保守口径计为错误（`1`）。
6. **二进制数据集配合 `.init` 文件的命名陷阱** `[L1439]`：
   将 `train.txt` 转存为二进制文件 `train.txt.bin` 后，原来的 `train.txt.init` 不会被加载，必须命名为 **`train.txt.bin.init`**；且与 chunk 3 `[L985]` 互证，`save_binary` 不会把 `init_score` 写入 `.bin` 内部。
7. **排序数据必须按 Query 物理连续排列** `[L1486]`：
   无论是 `.query` 文件还是 `group` 数组，只记录每组长度而不记录 ID，因此输入样本行**必须已按 query 排序聚集**；若同一 query 的文档被打散在不同位置，排序梯度和 NDCG 将完全错乱。
8. **`tweedie_variance_power` 的半开区间与 `alpha` 复用歧义** `[L1170-L1174, L1188]`：
   - `tweedie_variance_power` 合法域为 $[1.0, 2.0)$，不可取到 `2.0`（纯 Gamma 请直接用 `objective=gamma`）；
   - `alpha` 默认 `0.9` 同时控制 Huber 阈值与分位数回归的目标分位点——做中位数回归（MAE/Q50）时若忘记把 `alpha` 从默认 `0.9` 改为 `0.5`，模型实际拟合的是 **90% 分位数**而非中位数！
9. **文档完整性核查备注（对照 chunk 1）** `[L26, L1417-L1492]`：
   chunk 1 `[L26]` 在参数合并顺序第 2 条提及 4 类特殊文件（`weight`、`init_score`、`query`、`positions`），但本文件快照（共 1492 行）的 `Others` 节仅给出了 `init_score`、`weight` 与 `query` 三者的文件格式规范，未包含 `positions` 文件格式说明（需结合其他文档如排序位置偏差文档补充查证）。

---

## 5. 原文位置锚点索引

| 章节 / 主题 | 原文行号锚点 | 核心内容摘要 |
| :--- | :--- | :--- |
| Objective: 回归专属参数 | `[L1162-L1196]` | `reg_sqrt`、`alpha`、`fair_c`、`poisson_max_delta_step`、`tweedie_variance_power` |
| Objective: LambdaRank 专属参数 | `[L1198-L1228]` | `lambdarank_truncation_level`、`lambdarank_norm`、`label_gain`、`lambdarank_position_bias_regularization`(v4.1.0) |
| Metric: `metric` 全量枚举 | `[L1230-L1289]` | `""` 与 `"None"` 区分、24 类内置评估指标（含 v4.7.0 `r2` 与 ICML 2019 `auc_mu`） |
| Metric: 输出与阈值控制 | `[L1291-L1331]` | `metric_freq`、`is_provide_training_metric`、`eval_at`、`multi_error_top_k`、`auc_mu_weights` |
| Network Parameters | `[L1333-L1362]` | `num_machines`、`local_listen_port`、`time_out`（分钟）、`machine_list_filename`、`machines` |
| GPU Parameters | `[L1364-L1413]` | `gpu_platform_id`、`gpu_device_id`、`gpu_device_id_list`(v4.7.0)、`gpu_use_dp`（OpenCL vs CUDA 精度差异）、`num_gpu` |
| Others: 伴随元数据文件规范 | `[L1417-L1492]` | `.init`（含 `.bin.init`）、`.weight`、`.query`（112 文档 `[27, 18, 67]` 算例） |
