# 精读笔记：`01_islp_complete.pdf` (`public_sources_01_islp_complete_a672ba`) — `chunk_0064`

- **原著信息**：Gareth James, Daniela Witten, Trevor Hastie, Robert Tibshirani, Jonathan Taylor, *An Introduction to Statistical Learning: with Applications in Python (ISLP)*
- **分块编号**：`chunk_0064` (64/71)
- **原文位置**：PDF `p.541-550`（原书页码 `p.535-544`，提取文件 `L1-L565`）
- **涵盖章节**：Chapter 12 Unsupervised Learning — `12.4.3` 尾部（数据扰动不稳健性与审慎解读原则）、`12.5` Lab: Unsupervised Learning（`12.5.1` PCA Python 实操、`12.5.2` 基于 SVD 的矩阵补全实操、`12.5.3` K-Means 与层次聚类实操）

---

## 1. 本块核心论点与完整逻辑链

本块先以“聚类结果的审慎方法论”收束第 12.4 节理论部分，随后进入第 12.5 节 Python 实验课（Lab），手把手演示如何用 `scikit-learn`、`numpy`、`scipy` 与 `ISLP` 包复现前文的 PCA、Hard-Impute 矩阵补全、K-Means 及层次聚类全流程，并揭示多个关键 API 行为细节与数值陷阱。

1. **聚类的扰动脆弱性与审慎解读准则（12.4.3 尾）** `[p.541, L6-L24]`：
   - **非稳健性（Non-robustness）**：随机删除一小部分样本后重新聚类，所得聚类划分往往发生剧烈变化 `[p.541, L6-L10]`。
   - **三项实证护栏（A Tempered Approach）** `[p.541, L11-L24]`：
     1. **跨参数敏感性分析**：在多种标准化方式、连接准则与参数设定下重复聚类，重点关注**稳定反复涌现的模式**；
     2. **子样本稳健性检验**：在数据子集上重复聚类，评估簇结构的稳定性；
     3. **科学定位**：绝不将聚类结果当作关于数据的绝对真理，而应将其视为**提出科学假设的起点**，并在**独立数据集**上进一步验证。

2. **Lab 12.5.1：PCA 在 `USArrests` 上的完整 Python 工作流** `[p.541-545, L25-L264]`：
   - 展示顶层集中导入库规范（`numpy`, `pandas`, `matplotlib.pyplot`, `statsmodels.datasets.get_rdataset`, `sklearn.decomposition.PCA`, `sklearn.preprocessing.StandardScaler`, `sklearn.cluster.KMeans/AgglomerativeClustering`, `scipy.cluster.hierarchy.dendrogram/cut_tree`, `ISLP.cluster.compute_linkage`） `[p.541, L27-L45]`。
   - 检验 `USArrests` 四变量均值与方差的巨大悬殊后，必须先用 `StandardScaler(with_std=True, with_mean=True).fit_transform()` 标准化，**因为 `sklearn.decomposition.PCA()` 默认仅中心化而不缩放** `[p.542-543, L98-L154]`。
   - 核验拟合后对象属性：`mean_`（已归零）、`transform()` 输出得分矩阵 `scores`、`components_` 每行对应一个主成分载荷向量、`explained_variance_` 为各主成分得分方差、`explained_variance_ratio_` 为 PVE `[p.543-544, L155-L230]`。
   - 手动用 `matplotlib` 构造双标图（biplot）：展示 `sklearn` 输出的第 2 主成分与 Figure 12.1 呈 y 轴镜像，通过同时将 `scores[:,1]` 和 `pcaUS.components_[1]` 乘以 `-1` 并以 `scale_arrow = 2` 放大箭头精准复现原图，实证演示主成分符号非唯一性 `[p.543-544, L180-L214]`。
   - 利用 `explained_variance_ratio_.cumsum()` 绘制碎石图与累计 PVE 图（并示范 Jupyter `%%capture` 抑制半成品图形显示与 `np.cumsum()` 用法） `[p.544-545, L229-L264]`。

3. **Lab 12.5.2：用 SVD 从零实现矩阵补全（Algorithm 12.1）** `[p.545-548, L265-L435]`：
   - **SVD 与 PCA 的数值等价实证**：对中心化/标准化矩阵 $\mathbf{X}$ 调用 `U, D, V = np.linalg.svd(X, full_matrices=False)`，验证 `V` 的各行即 `pcaUS.components_`（至多差正负号），且 `U` 各列满足平方和为 1，按列乘以奇异值 `U * D[None, :]` 即可精确还原 PCA 得分 `scores`（至多差正负号） `[p.545-546, L269-L335]`。
   - **受控缺失模拟**：固定 `np.random.seed(15)`，不放回抽 20 行（`r_idx`）、放回抽 20 列索引（`c_idx`）置为 `np.nan`，确保每行至少保留 3 个观测值 `[p.546, L336-L353]`。
   - **Algorithm 12.1 教学代码实现**：封装 `low_rank(X, M=1)` $\to$ 用 `np.nanmean(Xhat, axis=0)` 做 Step 1 列均值初始化 $\to$ 在 `while rel_err > thresh` 循环中交替执行低秩逼近（Step 2a）、仅覆写缺失位 `Xhat[ismiss] = Xapp[ismiss]`（Step 2b）、计算已观测位均方误差 `mss` 及**尺度不变相对误差** `rel_err = (mssold - mss) / mss0`（Step 2c，阈值 `1e-7`） `[p.546-548, L354-L428]`。
   - 收敛后计算 20 个缺失项的真实值与插补值皮尔逊相关系数达到 `0.711`，同时提醒生产环境应采用专门优化的稀疏矩阵补全库 `[p.548, L429-L435]`。

4. **Lab 12.5.3：K-Means 与层次聚类的 Python 实现细节** `[p.548-550, L436-L565]`：
   - **K-Means**：在人工生成的 50 点二维两簇数据上演示 `KMeans(n_clusters=..., random_state=..., n_init=...)`，高维数据可视化建议先 PCA 再画前两主成分散点图；通过对比 `n_init=1` 与 `n_init=20` 的 `kmeans.inertia_`（`78.06` vs `75.04`）实证多随机起点避免次优局部解的重要性，并强调固定 `random_state` 确保可复现 `[p.548-549, L438-L505]`。
   - **层次聚类**：将 `AgglomerativeClustering` 简记为 `HClust`，通过设 `distance_threshold=0, n_clusters=None` 计算完整树状图（对比 `complete`/`average`/`single` 三种 `linkage`）；演示用 `metric='precomputed'` 传入手动构造的 $50\times 50$ 成对距离矩阵 `D`；指出 `scipy.cluster.hierarchy.dendrogram()` 需要 linkage 矩阵，需经 `ISLP.cluster.compute_linkage()` 转换，并通过 `cargs = {'color_threshold': -np.inf, 'above_threshold_color': 'black'}` 取消 SciPy 默认自动着色对切割高度的隐性暗示 `[p.549-550, L506-L565]`。

---

## 2. 数学公式、符号定义与成立前提/假设

本块以 Python 实验代码为主，涉及以下核心数值恒等关系、收敛判据与 API 数学约定：

### 2.1 SVD 与 PCA 的精确对应关系 `[p.545-546, L277-L333]`
对列中心化数据矩阵 $\mathbf{X} \in \mathbb{R}^{n \times p}$（此处 $n=50, p=4$），经济型奇异值分解 `np.linalg.svd(X, full_matrices=False)` 返回 $(\mathbf{U}, \mathbf{d}, \mathbf{V}^T)$（代码中将 $\mathbf{V}^T$ 命名为变量 `V`）：
$$\mathbf{X} = \mathbf{U} \operatorname{diag}(\mathbf{d}) \mathbf{V}^T, \quad \mathbf{U} \in \mathbb{R}^{n \times r},\; \mathbf{d} \in \mathbb{R}^{r},\; \mathbf{V}^T \in \mathbb{R}^{r \times p},\; r = \min(n, p)$$
- **载荷等价**：`V[m, :]`（$\mathbf{V}^T$ 的第 $m$ 行）$= \pm \boldsymbol{\phi}_m^T$（即 `pcaUS.components_[m]`，至多差正负号）。
- **得分等价**：`U` 的各列满足单位欧氏范数（$\sum_{i=1}^n u_{im}^2 = 1$）；主成分得分矩阵为 $\mathbf{Z} = \mathbf{U} \operatorname{diag}(\mathbf{d})$（代码 `U * D[None, :]`），与 `pcaUS.transform(X)` 至多差逐列正负号。
- **秩-$M$ 低秩逼近（`low_rank(X, M)`）** `[p.546, L357-L360]`：
  $$\hat{\mathbf{X}}^{(M)} = \big(\mathbf{U}_{:, 1:M} \operatorname{diag}(\mathbf{d}_{1:M})\big) (\mathbf{V}^T)_{1:M, :}$$

### 2.2 标准化自由度与 `explained_variance_` 数值关系（重要技术细节） `[p.543-544, L143-L145, L216-L226]`
- `StandardScaler()` 默认按总体标准差（`ddof=0`，分母 $n=50$）标准化，使每列 $\frac{1}{n}\sum_i x_{ij}^2 = 1$；
- 而 `PCA().explained_variance_` 与 `scores.std(0, ddof=1)**2` 使用无偏样本方差（`ddof=1`，分母 $n-1=49$），因此各主成分解释方差之和为 $p \cdot \frac{n}{n-1} = 4 \times \frac{50}{49} \approx 4.0816$（而非 $4.0$），验证 `Out[16]`：`2.5309 + 1.01 + 0.3638 + 0.177 = 4.0817`，且每项精确等于 `Out[15]` 对应标准差的平方（如 $1.5909^2 \approx 2.5310$）。

### 2.3 矩阵补全相对收敛判据（Footnote 9） `[p.547, L375-L412]`
设 $\mathcal{O}$ 为非缺失位置集合（`~ismiss`），定义：
$$\mathrm{mss}_0 = \frac{1}{|\mathcal{O}|} \sum_{(i,j)\in\mathcal{O}} x_{ij}^2, \qquad \mathrm{mss}^{(t)} = \frac{1}{|\mathcal{O}|} \sum_{(i,j)\in\mathcal{O}} \left(x_{ij} - \hat{x}_{ij}^{(t)}\right)^2$$
迭代停止条件：
$$\mathrm{rel\_err}^{(t)} = \frac{\mathrm{mss}^{(t-1)} - \mathrm{mss}^{(t)}}{\mathrm{mss}_0} \le \mathrm{thresh} = 10^{-7}$$
- **前提与设计目的（Footnote 9）**：Algorithm 12.1 理论描述仅监控 $\mathrm{mss}_{\text{old}} - \mathrm{mss}$ 是否继续减小；代码中除以 $\mathrm{mss}_0$ 使迭代收敛步数**对原始矩阵整体数乘常数 $\mathbf{X} \mapsto c\mathbf{X}$ 保持尺度不变性** `[p.547, L408-L412]`。

### 2.4 `KMeans.inertia_` 与式（12.17）的比例关系 `[p.549, L494-L497]`
- `sklearn` 中 `kmeans.inertia_` 计算总簇内平方和 $\sum_{k=1}^K \sum_{i \in C_k} \sum_{j=1}^p (x_{ij} - \bar{x}_{kj})^2$；对照上一分块恒等式（12.18），它精确等于式（12.17）目标函数的 $\frac{1}{2}$，二者单调等价。

### 2.5 手动成对欧氏距离矩阵计算 `[p.550, L539-L542]`
$$D_{i, i'} = \sqrt{\sum_{j=1}^{p} (x_{ij} - x_{i'j})^2}$$
代码通过外积 `x_ = np.multiply.outer(np.ones(n), X[i])` 广播计算整行距离并传入 `AgglomerativeClustering(metric='precomputed')`。

---

## 3. 关键图表、实证数据、历史案例与具体数字

1. **`USArrests` 完整描述统计与 PCA 输出精确值（Lab 12.5.1）** `[p.542-544, L57-L228]`：
   - 样例行（按州名字母序）：Alabama (`13.2, 236, 58, 21.2`)、Alaska (`10.0, 263, 48, 44.5`)、Arizona (`8.1, 294, 80, 31.0`)、...、Wisconsin (`2.6, 53, 66, 10.8`)、Wyoming (`6.8, 161, 60, 15.6`)。
   - **各列均值**（`Out[5]`）：`Murder = 7.788`, `Assault = 170.760`, `UrbanPop = 65.540`, `Rape = 21.232`。
   - **各列无偏方差**（`Out[6]`）：`Murder = 18.970465`, `Assault = 6945.165714`, `UrbanPop = 209.518776`, `Rape = 87.729159`。
   - **全部 4 个主成分载荷矩阵 `pcaUS.components_`**（`Out[12]`）：
     - PC1: `[ 0.53589947,  0.58318363,  0.27819087,  0.54343209]`
     - PC2: `[ 0.41818087,  0.18798560, -0.87280619, -0.16731864]`（与 Table 12.1 符号相反）
     - PC3: `[-0.34123273, -0.26814843, -0.37801579,  0.81777791]`
     - PC4: `[ 0.64922780, -0.74340748,  0.13387773,  0.08902432]`
   - **主成分得分标准差（`ddof=1`, `Out[15]`）**：`[1.5909, 1.0050, 0.6032, 0.4207]`。
   - **解释方差 `explained_variance_`（`Out[16]`）**：`[2.5309, 1.01, 0.3638, 0.177]`。
   - **方差解释比例 PVE `explained_variance_ratio_`（`Out[17]`）**：`[0.6201, 0.2474, 0.0891, 0.0434]`（即 `62.01%`, `24.74%`, `8.91%`, `4.34%`）。
   - `np.cumsum([1, 2, 8, -3])` 示例输出：`[1, 3, 11, 8]`（`Out[20]`）。

2. **SVD 还原 PCA 得分前 3 行数值对照（Lab 12.5.2）** `[p.545-546, L277-L333]`：
   - `np.linalg.svd(X, full_matrices=False)` 维度：`U: (50, 4)`, `D: (4,)`, `V: (4, 4)`。
   - `(U * D[None, :])[:3]` vs `scores[:3]`：第 1、2 列严格互为相反数（如第一行 `-0.9856, 1.1334` vs `0.9856, -1.1334`），第 3、4 列完全相同（`-0.4443, 0.1563`）——注意此处 `scores[:,1]` 已被前文 `In [14]` 翻转过符号！

3. **矩阵补全迭代收敛轨迹与精度（Lab 12.5.2, `seed=15`, `n_omit=20`, `M=1`）** `[p.548, L417-L432]`：
   - Iter 1: `MSS = 0.395, Rel.Err = 5.99e-01`
   - Iter 2: `MSS = 0.382, Rel.Err = 1.33e-02`
   - Iter 3: `MSS = 0.381, Rel.Err = 1.44e-03`
   - Iter 4: `MSS = 0.381, Rel.Err = 1.79e-04`
   - Iter 5: `MSS = 0.381, Rel.Err = 2.58e-05`
   - Iter 6: `MSS = 0.381, Rel.Err = 4.22e-06`
   - Iter 7: `MSS = 0.381, Rel.Err = 7.65e-07`
   - Iter 8: `MSS = 0.381, Rel.Err = 1.48e-07`
   - Iter 9: `MSS = 0.381, Rel.Err = 2.95e-08`（首次低于 `1e-7` 并终止）
   - 最终 20 个缺失项的插补值与真实值相关系数（`Out[31]`）：**`0.711`**。

4. **K-Means 模拟实验数值结果（Lab 12.5.3）** `[p.548-549, L443-L500]`：
   - 模拟数据：`np.random.seed(0)`，50×2 标准正态矩阵，前 25 行加平移 `(+3, -4)`。
   - `K=2, random_state=2, n_init=20` 的 `kmeans.labels_`（`Out[34]`）：前 25 个点中 24 个归为簇 `1`、**索引 21（第 22 个点）归为簇 `0`**；后 25 个点全部归为簇 `0`（详见第 4 节勘误）。
   - `K=3, random_state=3` 下随机起点数对目标函数的影响（`Out[37]`）：`n_init=1` 得 `inertia_ = 78.06`；`n_init=20` 得 `inertia_ = 75.04`（sklearn 默认 `n_init=10`，作者强烈建议设 `20` 或 `50`）。

---

## 4. 边界条件、反例、局限性与常见误区

1. **API 隐蔽陷阱：`sklearn.decomposition.PCA()` 默认只中心化、不缩放** `[p.543, L150-L151]`：
   - 若直接把不同量纲的原始特征喂给 `PCA()` 而未先过 `StandardScaler`，将重演 Figure 12.4 右图的失真结果。

2. **教学版 SVD 矩阵补全的边界与局限** `[p.546-548, L357-L435]`：
   - `low_rank()` 在循环内部直接对 `Xhat` 做无中心化 SVD，假定列均值始终保持 0（因原始 `X` 已标准化，但插补后 `Xhat` 的列均值会轻微漂移）；且完整稠密 SVD 无法扩展至百万级稀疏推荐矩阵，作者明言仅用于教学演示，实际应用需改用专门的 Python 矩阵补全库。

3. **K-Means 生产实践双硬规：`n_init` 与 `random_state`** `[p.549, L483-L505]`：
   - `n_init=1` 极易卡在次优局部极小（如 `78.06` vs `75.04`），必须显式设大（`20` 或 `50`）；同时必须固定 `random_state`，否则无法复现随机初始化结果。

4. **SciPy 树状图默认着色的认知诱导陷阱** `[p.550, L555-L564]`：
   - `scipy.cluster.hierarchy.dendrogram()` 默认按内置阈值给不同分支上色，会暗中诱导观察者接受某个预设的切割深度；作者通过传入 `{'color_threshold': -np.inf, 'above_threshold_color': 'black'}` 强制全黑绘制以保持探索客观性。（注：正文第 559 行口语化写道“setting this threshold to be infinite”，实际代码第 562 行用的是 `-np.inf` 配合 `above_threshold_color='black'`，效果一致但符号方向相反。）

5. **原著文本与实际 Python 输出的三处细微勘误（严谨核对发现）**：
   - **勘误 A（`Out[34]` 与正文不符）** `[p.548, L454-L458]`：正文沿用旧版 R 语言 ISLR 措辞称“The K-means clustering **perfectly separated** the observations into two clusters”，但逐元素核对 `Out[34]` 可见前 25 个样本中索引 21 的标签为 `0`（即 49/50 分离，1 个边界重叠点被分入另一簇），并非 100% 完美分离！
   - **勘误 B（迭代次数表述差 1）** `[p.548, L424-L428]`：打印日志明确显示 Iteration 8 的 `Rel.Err` 为 `1.48e-07`（仍大于阈值 `1e-7`），到 **Iteration 9**（`2.95e-08`）才终止；但紧随其后的正文误写为“after **eight** iterations”。
   - **勘误 C（包名笔误）** `[p.549, L507]`：正文误将 `sklearn.cluster` 印作 `sklearn.clustering`（代码 `In [2]` 为正确的 `from sklearn.cluster import ...`）。

6. **方法论终极边界：聚类结果不可直接当结论发表** `[p.541, L6-L24]`：
   - 删去部分观测即可颠覆聚类结构；任何单次聚类结果都只能作为探索性假说，必须经参数敏感性检验、子样本稳健性测试以及独立样本验证。

---

## 5. 原文位置锚点索引

| 原文页码（PDF / 原书） | 行号范围 | 对应小节与核心内容 |
| :--- | :--- | :--- |
| `p.541` / `book p.535` | `L3-L50` | §12.4.3 尾（数据扰动不稳健性与审慎解读三原则）、§12.5 Lab 顶层库导入（`In [1]-[2]`）、§12.5.1 开端 |
| `p.542` / `book p.536` | `L52-L133` | `USArrests` 加载（`In [3]-[6]`）、四变量精确均值与方差、标准化必要性说明 |
| `p.543` / `book p.537` | `L135-L188` | `StandardScaler` 与 `PCA()` 拟合（`In [7]-[13]`）、`components_` 全部 4 个载荷向量、手动 biplot 代码 |
| `p.544` / `book p.538` | `L190-L237` | 翻转 PC2 符号复现 Figure 12.1（`In [14]`）、`scores.std`、`explained_variance_`、`explained_variance_ratio_`（`In [15]-[18]`） |
| `p.545` / `book p.539` | `L239-L294` | `%%capture` 与 `cumsum()` 绘图（`In [19]-[20]`）、§12.5.2 SVD 分解 `np.linalg.svd(..., full_matrices=False)`（`In [21]-[22]`） |
| `p.546` / `book p.540` | `L296-L360` | SVD `V` / `U*D` 与 PCA 载荷/得分精确对照（`In [23]-[25]`）、随机遮蔽 20 项（`In [26]`）、`low_rank()` 定义（`In [27]`） |
| `p.547` / `book p.541` | `L362-L412` | `np.nanmean` 初始化与 `while` 迭代实现（`In [28]-[30]`）、Footnote 9（尺度不变相对误差 `rel_err`） |
| `p.548` / `book p.542` | `L414-L460` | 9 次迭代收敛日志（正文误写 8 次）、相关系数 `0.711`（`In [31]`）、§12.5.3 K-Means 模拟与 `Out[34]`（含索引 21 勘误） |
| `p.549` / `book p.543` | `L462-L510` | 高维聚类 PCA 可视化建议、$K=3$ 与 `n_init=1` vs `20` 对比（`78.06` vs `75.04`，`In [35]-[37]`）、`AgglomerativeClustering` 引入 |
| `p.550` / `book p.544` | `L512-L565` | 完整树状图（`distance_threshold=0, n_clusters=None`）、`metric='precomputed'` 距离矩阵、`compute_linkage()` 与全黑 `cargs`（`In [38]-[41]`） |
