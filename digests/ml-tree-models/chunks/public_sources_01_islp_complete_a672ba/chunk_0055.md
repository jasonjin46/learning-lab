# 精读笔记：`01_islp_complete.pdf` — `chunk_0055`

- **来源文档**：*An Introduction to Statistical Learning with Applications in Python* (ISLP), `sources/ml-tree-models/public_sources/01_islp_complete.pdf` (`doc_id=public_sources_01_islp_complete_a672ba`)
- **分块编号**：`chunk_0055`（55/71）
- **原文位置**：PDF `p.458-468`（原书印刷页码 `p.451-461`，第 10 章 Deep Learning：§10.9.3 CNN 训练与硬件加速后半部分、§10.9.4 Using Pretrained CNN Models 全节、§10.9.5 IMDB Document Classification 全节、§10.9.6 Recurrent Neural Networks 前半部分）

---

## 1. 本块核心论点与完整逻辑链

本块覆盖 PyTorch 深度学习实验的核心进阶模块：从自建 CNN 的调优与 Apple Metal 硬件加速，到迁移学习（使用 ImageNet 预训练的 ResNet50 推理），再到文本情感分类（词袋 MLP、稀疏 $L_1$ 逻辑回归 Lasso 与序列化词嵌入 LSTM 的三方正面对比），最后转入金融时间序列预测（NYSE 滞后特征构造与线性自回归基准），层层推进，同时以实证结果破除“越复杂的深度模型一定赢过线性/浅层模型”的迷思。

### 1.1 §10.9.3（续）CIFAR100 CNN 训练、学习率调优与 MPS 硬件加速 `[p.458-459]`
1. **张量维度压缩与全连接过渡 `[p.458]`**：接续 `Out[55]`，确认 `CIFARModel` 最终输出层 `Linear(512, 100)` 含 51,300 参数，全网共 **964,516** 个可训练参数。每次 $2 \times 2$ 最大池化将特征图两个空间维度减半，经 4 块后得到 $256$ 通道的 $2\times 2$ 矩阵，展平为 $1{,}024$ 维向量（把每个 $2\times 2$ 矩阵拉成 4 维向量并排拼接），再经 Dropout(0.5) 与 512 维隐层输出 100 类 logits。
2. **自定义优化器与计算图机制 `[p.458]`**：`SimpleModule` 默认学习率 `0.01` 对 CIFAR100 过大，实验表明改用更小学习率 `RMSprop(..., lr=0.001)` 效果更佳。作者特别指出：向优化器传入 `cifar_model.parameters()` 绝不仅仅是传递数值数组——PyTorch 参数张量内部同时编码了**自动微分计算图（graph）的结构**。
3. **训练结果与工程现实定位 `[p.458-459]`**：30 epochs 在 CPU 上需耗时 10 分钟以上，测试准确率达到 **42.06%**（`test_loss = 2.4238`）。对 100 分类任务（随机猜测仅 1%）而言表现尚可，但距离公开基准 ~75% 仍有显著差距——要达到顶尖水平通常需要大量架构打磨（architecture carpentry）、正则化调参与算力投入。
4. **Apple M1/Metal（MPS）加速 `[p.459]`**：通过 `Trainer(accelerator='mps', ...)` 启用 Apple Metal 加速，可获得每 epoch **2–3 倍提速**；关键前提是必须同步调用 `metric.to('mps')` 把所有 `torchmetrics` 指标迁移至同一设备，并用 `try...except: pass` 保障无 MPS 环境时的代码兼容性。

### 1.2 §10.9.4 预训练 CNN 迁移推理（ImageNet ResNet50）`[p.459-461]`
1. **严格对齐预训练预处理规范 `[p.459-460]`**：复现原书 Figure 10.10，对 `book_images/` 中的 6 张日常 JPEG 照片执行与 `resnet50` 训练时严格一致的变换链：`read_image` → `Resize((232, 232))` → `CenterCrop(224)` → 除以 255 缩放到 $[0,1]$ → 按 ImageNet 三通道均值与标准差标准化，形成 `[6, 3, 224, 224]` 批张量。
2. **模型加载、推理模式与 Softmax 转换 `[p.460]`**：加载 50 层网络 `resnet50(weights=ResNet50_Weights.DEFAULT)`（其内部使用 `Bottleneck` 积木块，理念与前文 `BuildingBlock` 相同）。推理前必须调用 `resnet_model.eval()`；得到原始 logits `img_preds` 后，需先 `.detach()` 从计算图分离再转 NumPy 数组，手动应用 Softmax 计算 1,000 类概率，结合 `imagenet_class_index.json` 输出每张图的 Top-3 预测标签与概率。
3. **直观诊断与裁剪效应 `[p.461]`**：模型对 `Flamingo.jpg` 信心很强（59.2% 判为 flamingo），对背景复杂的 `Hawk_Fountain.jpg` 误判为 `great_grey_owl`（28.8%，`fountain` 甚至排进第 3）；但将鹰主体裁剪后的 `Hawk_cropped.jpg` 立即把猛禽 `kite` 推至第 1（30.2%），直观印证主体构图/裁剪对视觉模型推理的关键影响。

### 1.3 §10.9.5 IMDb 影评情感分类：词袋 MLP vs 稀疏 Lasso 逻辑回归 `[p.461-465]`
1. **三种数据形态与词表设计 `[p.461-462]`**：沿用 Keras 预处理版 IMDb 数据（10,000 词字典，转换脚本位于 `ISLP.torch._make_imdb`），保存为三种形式：
   - `load_tensor()`：供 PyTorch 使用的稀疏张量（词袋二值指示矩阵，$X_{ij}=1$ 表示第 $i$ 篇影评含第 $j$ 个词，**超过 98% 元素为 0**）；
   - `load_sparse()`：供 `sklearn` 使用的稀疏矩阵（用于 Lasso 对比）；
   - `load_sequential()`：保留词序的定长整数序列，截取每条影评**最后 500 个词**、不足则在前端补 0（通过 `lookup` 字典可将第一条评论解码为 `"<START> this film was just brilliant casting location scenery story direction everyone's"`）。
2. **双隐藏层词袋神经网络（`IMDBModel`）`[p.462-464]`**：
   - 结构：`Linear(input_size, 16) -> ReLU -> Linear(16, 16) -> ReLU -> Linear(16, 1)`，使用 `RMSprop(lr=0.001)` 与 `SimpleModule.binary_classification()`（Footnote 28 说明因 `torchmetrics.Accuracy` 与标签数据类型细节须用二分类接口），验证集 2,000 条、`batch_size=512`，训练 30 epochs 后测试准确率 **85.50%**（`test_loss = 1.0863`，曲线峰值达 ~88%）。
3. **与 $L_1$ 正则化逻辑回归（Lasso）的正面交锋 `[p.464-465]`**：
   - 构造从 $\lambda_{\max}$ 到 $10^{-4}\lambda_{\max}$ 的 50 点对数网格，用 `sklearn.linear_model.LogisticRegression(penalty='l1', C=1/l, solver='liblinear', warm_start=True)` 求解整条正则化路径（`liblinear` 适配稀疏矩阵，50 个点总耗时仅约 **40 秒**）。
   - 借助 Jupyter 魔法命令 `%%capture` 分两格拼接双联图对比 Lasso 路径与神经网络训练曲线：两者峰值准确率均约 **0.88**——在词袋高维稀疏特征上，简洁可解释的 Lasso 逻辑回归与深度神经网络打成平手！

### 1.4 §10.9.6 循环神经网络（RNN）：IMDb 序列化 LSTM 与 NYSE 时间序列基线 `[p.465-468]`
1. **IMDb 序列化 LSTM 模型 `[p.465-467]`**：
   - 考虑词序信息：因超过 **90%** 的影评短于 500 词，统一将文档定长为 500（长文截尾保留最后 500 词，短文前端补 0）。
   - `LSTMModel` 结构：`nn.Embedding(10003, 32)`（将每个词索引映射为 32 维可学习稠密词向量，概念上等价于 $500 \times 10{,}003$ 的 one-hot 矩阵右乘 $10{,}003 \times 32$ 嵌入矩阵；Footnote 29 解释多出的 3 维为常见非词特殊标记）→ `nn.LSTM(32, 32, batch_first=True)`（8,448 参数）→ 取最后时间步隐状态 `val[:, -1]` 经 `Linear(32, 1)` 输出二分类 logit，全网共 **328,577** 个可训练参数。
   - 经 20 epochs 训练，测试准确率 **84.76%**（`test_loss = 0.8178`），并未超越词袋 MLP 或稀疏 Lasso。
2. **NYSE 金融时间序列预测与线性自回归基准 `[p.467-468]`**：
   - 复现 §10.5.2：对 `NYSE` 数据的三个序列 `DJ_return`、`log_volume`、`log_volatility` 做 `StandardScaler` 标准化，构造滞后 1–5 天的 15 个滞后变量，删除含缺失值的初期行，并**剔除当日** `DJ_return`、`log_volume`、`log_volatility` 以确保严格仅用历史信息预测当日 `log_volume`。
   - **线性 AR(5) 基线**：测试集 $R^2 = \mathbf{0.4129}$；
   - **线性 AR(5) + 星期哑变量（`day_of_week`）**：通过 `pd.get_dummies` 按日期合并星期指示变量后，测试集 $R^2$ 跃升至 **0.4595**（近 46%）。
   - 最后引入向 RNN 过渡的必要预处理：需通过 `reindex()` 调整列顺序以重塑为 5 步时间序列张量（详见下一分块）。

---

## 2. 数学公式、符号定义与成立前提/假设

### 2.1 ResNet50 图像预处理标准化公式 `[p.460]`
对 RGB 三个通道 $c \in \{R, G, B\}$ 的像素值 $x_c \in [0, 255]$，先缩放到 $[0,1]$，再做通道级标准化：
$$\tilde{x}_c = \frac{x_c / 255 - \mu_c}{\sigma_c}$$
其中 ImageNet 预定义参数为：
$$\boldsymbol{\mu} = (0.485,\; 0.456,\; 0.406), \qquad \boldsymbol{\sigma} = (0.229,\; 0.224,\; 0.225)$$
- **成立前提**：使用 ImageNet 预训练权重时，推理输入的尺寸（先缩至 $232\times 232$ 再中心裁剪至 $224\times 224$）与归一化统计量必须严格匹配模型预训练时的预处理分布。

### 2.2 Softmax 概率映射 `[p.460]`
给定 ResNet50 对第 $i$ 张图片输出的 1,000 维 logits 向量 $\mathbf{z}_i = (z_{i,1}, \dots, z_{i,1000})$：
$$\hat{p}_{i,k} = \frac{\exp(z_{i,k})}{\sum_{m=1}^{1000} \exp(z_{i,m})}, \quad k = 1, \dots, 1000$$
对应 `In [65]` 代码：`img_probs = np.exp(np.asarray(img_preds.detach())); img_probs /= img_probs.sum(1)[:, None]`。

### 2.3 IMDb 稀疏 Lasso 逻辑回归的正则化网格与超参数映射 `[p.464-465]`
- 最大惩罚上界：
  $$\lambda_{\max} = \max_{1 \le j \le p} \left| \big(\mathbf{X}_{\text{train}}^\top (\mathbf{y}_{\text{train}} - \bar{y}_{\text{train}})\big)_j \right|$$
- 50 点对数网格：
  $$\lambda_k = \lambda_{\max} \cdot \exp\!\big(\text{linspace}(\ln 1, \ln 10^{-4}, 50)_k\big) \in [10^{-4}\lambda_{\max},\; \lambda_{\max}]$$
- `sklearn.LogisticRegression` 参数转换关系：
  $$C = \frac{1}{\lambda}$$
  （`sklearn` 目标函数对负对数似然求和项乘以 $C$，故 $C$ 为正则化强度 $\lambda$ 的倒数；绘图横轴取 $-\log(\lambda / n_{\text{train}})$ 使复杂度向右递增）。
- 线性预测与分类判决：$\hat{\eta} = \mathbf{X}\hat{\boldsymbol{\beta}} + \hat{\beta}_0$，判别规则 $\hat{y} = \mathbb{I}(\hat{\eta} > 0)$。

### 2.4 `LSTMModel` 参数量结构分解 `[p.466-467]`
- **词嵌入层 `nn.Embedding(V, E)`**：$V = 10{,}003$（10,000 词 + 3 个特殊非词标记），$E = 32$，参数量：
  $$P_{\text{emb}} = V \times E = 10{,}003 \times 32 = 320{,}096$$
- **单层单向 LSTM `nn.LSTM(I, H)`**（$I = 32, H = 32$，含 4 个门：输入门、遗忘门、候选细胞态、输出门，PyTorch 为输入和隐状态各配独立偏置）：
  $$P_{\text{lstm}} = 4 \times \big(H \cdot I + H \cdot H + H + H\big) = 4 \times (1{,}024 + 1{,}024 + 32 + 32) = 8{,}448$$
- **输出线性层 `nn.Linear(32, 1)`**：$P_{\text{out}} = 32 \times 1 + 1 = 33$。
- **总可训练参数量**：$320{,}096 + 8{,}448 + 33 = 328{,}577$（与 `Out[87]` 严丝合缝）。

### 2.5 NYSE 滞后线性自回归模型（AR(5)）`[p.467-468]`
记标准化后的每日变量向量为 $\mathbf{z}_t = (\text{DJ\_return}_t,\; \text{log\_volume}_t,\; \text{log\_volatility}_t)^\top$，目标变量 $Y_t = \text{log\_volume}_t$：
$$\hat{Y}_t = \hat{\beta}_0 + \sum_{\ell=1}^{5} \hat{\boldsymbol{\beta}}_\ell^\top \mathbf{z}_{t-\ell} \quad \big(+ \hat{\boldsymbol{\gamma}}^\top \mathbf{d}_t^{\text{weekday}}\big)$$
- **评价指标**：测试集决定系数 $R^2$（`M.score(X[~train], Y[~train])`）。
- **无前视前提**：预测第 $t$ 天时严格剔除当日的 `DJ_return_t` 与 `log_volatility_t`，仅使用 $t-1, \dots, t-5$ 的滞后值（及当日已知日历特征 `day_of_week`）。

---

## 3. 关键图表、实证数据、历史案例与具体数字

| 实验 / 案例 | 关键指标、数据与实证结果 | 原文位置 |
|---|---|---|
| **CIFAR100 CNN 完整汇总与测试表现** | 总参数 **964,516**（最后一层 `Linear(512,100)` 占 51,300）；`RMSprop(lr=0.001)` 训练 30 epochs 需 **≥10 分钟**；测试 `test_loss = 2.4238`，**`test_accuracy = 0.4206`**（对比：100 类随机猜测 = 1%，网络公开高调优方案 ≈ 75%）。 | `[p.458-459]` |
| **Apple M1 MPS 硬件加速** | `Trainer(accelerator='mps')` + `metric.to('mps')`，每 epoch 获得约 **2–3 倍**加速。 | `[p.459 / 书页452]` |
| **ResNet50 6 张自然照片 Top-3 预测** | 1. `Cape_Weaver.jpg`：`jacamar` (0.287), `bee_eater` (0.047), `bulbul` (0.038)<br>2. `Flamingo.jpg`：**`flamingo` (0.592)**, `spoonbill` (0.012), `American_egret` (0.002)<br>3. `Hawk_Fountain.jpg`：`great_grey_owl` (0.288), `kite` (0.039), `fountain` (0.029)<br>4. `Hawk_cropped.jpg`：**`kite` (0.302)**, `jay` (0.122), `magpie` (0.016)<br>5. `Lhasa_Apso.jpg`：**`Lhasa` (0.151)**, `Shih-Tzu` (0.130), `Tibetan_terrier` (0.102)<br>6. `Sleeping_Cat.jpg`：**`tabby` (0.174)**, `tiger_cat` (0.110), `doormat` (0.093) | `[p.460-461]` |
| **IMDb 词袋稀疏度与三模型对比** | 词表 10,000（含 3 非词符号共 10,003），词袋二值矩阵 **>98% 为零**；>90% 评论短于 500 词；验证集 2,000 条：<br>• **两层词袋 MLP（16→16→1）**：30 epochs 测试 `test_loss = 1.0863`, **`test_accuracy = 0.8550`**（曲线峰值 ≈ **0.88**）；<br>• **$L_1$ Lasso 逻辑回归（`liblinear`）**：50 个 $\lambda$ 全路径仅耗时 **~40 秒**，峰值准确率 ≈ **0.88**；<br>• **词嵌入 + LSTM（32 维嵌入 + 32 单元，328,577 参数）**：20 epochs 测试 `test_loss = 0.8178`, **`test_accuracy = 0.8476`**。 | `[p.462-467]` |
| **NYSE 线性时间序列基准** | 滞后 1–5 天（15 特征）：<br>• **线性 AR(5)**：测试集 $R^2 = \mathbf{0.4129}$；<br>• **线性 AR(5) + `day_of_week` 哑变量**：测试集 $R^2 = \mathbf{0.4595}$（单靠星期几日历特征即提升 +0.0466！）。 | `[p.467-468]` |

---

## 4. 边界条件、反例、局限性与常见误区

1. **反例与去魅：复杂深度模型并非自动胜过稀疏线性模型 `[p.463-467]`**：
   - 在 IMDb 情感分类上，仅需 40 秒即可算完 50 点完整路径的**稀疏 $L_1$ 逻辑回归**峰值准确率（~88%）不仅追平双层词袋神经网络（测试 85.5% / 峰值 ~88%），而且反超了耗费 328,577 参数、考虑词序的 **LSTM 模型**（测试 84.76%）。说明在短文本情感分类等任务中，关键词出现频率本身已包含绝大部分信号，未精调的序列深度模型未必占优。
2. **神经网络不加正则化/早停时的过拟合迹象 `[p.463-465]`**：
   - `IMDBModel` 未加任何 Dropout 或权重衰减，跑满 30 epochs 后测试交叉熵损失高达 `1.0863`（而测试准确率从峰值 ~0.88 滑落至 `0.8550`），典型体现“概率校准恶化 + 过拟合”。
3. **预训练视觉模型的输入分布与构图边界 `[p.460-461]`**：
   - **预处理失配风险**：若遗漏 ImageNet 通道均值/标准差标准化或尺寸裁剪，预训练 CNN 性能将断崖式下降；
   - **类别集合外（Out-of-vocabulary）与背景干扰**：`Cape_Weaver` 不在 ImageNet 1,000 类中，模型被迫映射到视觉近似鸟类（`jacamar`）；未裁剪的 `Hawk_Fountain.jpg` 被背景喷泉干扰误判为猫头鹰且把 `fountain` 排进前三，裁剪后立即纠正，说明 CNN 对主体占比和背景杂物敏感。
4. **硬件加速（MPS）中的设备不一致报错陷阱 `[p.459]`**：
   - 仅把 `Trainer` 设为 `accelerator='mps'` 会因 `torchmetrics` 仍留在 CPU 上而报错，必须遍历并将每个 metric 显式 `.to('mps')`。
5. **时间序列防泄漏与标准化边界警示 `[p.467-468]`**：
   - 作者在 `In [95]` 严格删除了当日 `DJ_return` 与 `log_volatility` 防止预测当日 `log_volume` 时发生同日特征泄漏；
   - **额外严谨注记（数据预处理细节）**：观察 `In [93]`（`[p.467]`）可见，作者对整个 `NYSE[cols]`（含训练期与测试期）统一调用了 `StandardScaler().fit_transform(NYSE[cols])` 再切分 `train` 与 `~train`。在严格金融回测与生产时间序列建模中，应在**仅训练集**上 `fit` 标准化器再 `transform` 测试集，以避免轻微的未来均值/方差泄漏。
6. **PyTorch 与绘图代码细节提醒 `[p.458, 460, 463]`**：
   - `In [58]` 绘制 CIFAR100 30 个 epoch 曲线时 `set_xticks(np.linspace(0, 10, 6))` 仅标到 10，实为原文绘图小疏漏；
   - 对带梯度的输出张量转 NumPy 前必须调用 `.detach()`（`In [65]`）；
   - PyTorch 二分类任务中应使用 `SimpleModule.binary_classification()` 而非多分类 `classification()`，以避免 `torchmetrics.Accuracy` 与目标 dtype 不兼容（Footnote 28）。

---

## 5. 原文位置锚点索引

- `[p.458 / 书页451]`（L3-L62）：`Out[55]` 结尾（总参数 964,516）、卷积降维与 1,024 展平说明、`In [56]-[58]`（`RMSprop(lr=0.001)`、计算图编码在参数张量中、CIFAR100 耗时 ≥10 分钟与 ~42% vs 75% 基准讨论、绘图代码）。
- `[p.459 / 书页452]`（L63-L110）：`In [59]`（CIFAR100 测试结果 `test_loss=2.4238, test_accuracy=0.4206`）；Hardware Acceleration（Apple M1 Metal / `'mps'` 加速 2–3x、`metric.to('mps')`、`In [60]`）；§10.9.4 Pretrained CNN 引言（`book_images.zip`, `resnet50`, Fig 10.10）。
- `[p.460 / 书页453]`（L111-L157）：`In [61]-[66]`（ResNet50 `Resize(232)->CenterCrop(224)->/255->Normalize`、`ResNet50_Weights.DEFAULT`、`Bottleneck` 结构、`.eval()`、`.detach()` 手动 Softmax、`imagenet_class_index.json` 与 Footnote 27）。
- `[p.461 / 书页454]`（L158-L254）：`In [67]`（6 张图 Top-3 预测完整输出及信心分析）；`In [68]` CIFAR 对象清理；§10.9.5 IMDb 文档分类引言（Keras 数据源说明）。
- `[p.462 / 书页455]`（L255-L311）：`ISLP.torch._make_imdb`、10,000 词典与三种数据接口（`load_tensor`/`load_sparse`/`load_sequential`）、`In [69]-[71]`（去前导 0 补齐、样本解码、>98% 稀疏度、`SimpleDataModule(validation=2000, batch_size=512)`）。
- `[p.463 / 书页456]`（L312-L361）：`In [72]-[76]`（`IMDBModel` 两层 16 单元 MLP、`RMSprop(lr=0.001)`、`SimpleModule.binary_classification` 与 Footnote 28、30 epochs 训练）。
- `[p.464 / 书页457]`（L362-L409）：`Out[76]`（`test_loss=1.0863, test_accuracy=0.8550`）；Comparison to Lasso、`In [77]-[82]`（`load_sparse`、50 点 $\lambda$ 网格、`LogisticRegression(penalty='l1', C=1/l, solver='liblinear')` 耗时 ~40 秒、`np.squeeze`、`%%capture` 绘图前段）。
- `[p.465 / 书页458]`（L410-L462）：`In [82]-[84]`（双联对比图完成、Lasso 与 MLP 均达 ~0.88 峰值、清理对象）；§10.9.6 RNN 引言与 IMDb 序列化分类开启。
- `[p.466 / 书页459]`（L463-L520）：>90% 文档短于 500 词、定长 500 截尾补首策略、`In [85]-[87]`（`LSTMModel`：`Embedding(10003,32)` + Footnote 29 解释 +3 特殊符、`LSTM(32,32,batch_first=True)`、取末步 `val[:,-1]` + `Linear(32,1)`、`summary` 前半）。
- `[p.467 / 书页460]`（L521-L579）：`Out[87]` 结尾（Embedding 320,096 + LSTM 8,448 + Linear 33 = 总 328,577）、`In [88]-[92]`（20 epochs 训练、`test_loss=0.8178, test_accuracy=0.8476`、绘图与清理）；NYSE 时间序列预测开启（`In [93]` 标准化三序列）。
- `[p.468 / 书页461]`（L580-L626）：`In [94]-[98]`（构造 lag 1–5 特征、删除当日特征防泄漏、线性 AR(5) $R^2=0.4129$、加入 `day_of_week` 后 $R^2=0.4595$、向 RNN `reindex()` 重排过渡）。
