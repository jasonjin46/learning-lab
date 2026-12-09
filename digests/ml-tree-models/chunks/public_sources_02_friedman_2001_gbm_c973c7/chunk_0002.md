# 精读笔记：Greedy Function Approximation: A Gradient Boosting Machine (Friedman, 2001)

- **来源文档**：`sources/ml-tree-models/public_sources/02_friedman_2001_gbm.pdf` (`doc_id=public_sources_02_friedman_2001_gbm_c973c7`)
- **分块编号**：`chunk_0002` (2/5)
- **原文位置锚点**：`p.10-16` (`L1-L380`)
- **涵盖章节**：§4.5.1 Influence trimming、§4.6 Multi-class logistic regression and classification (Algorithm 6)、§5 Regularization (Table 1, Figure 1)、§6 Simulation studies (§6.1 Random function generator)

---

## 1. 本块核心论点与完整逻辑链

本块完成分类算法向加速机制与多分类的推广，随后提出梯度提升最关键的正则化技术——**增量收缩（Shrinkage / 学习率 $\nu$）**，并构建用于后文系统评估的蒙特卡洛随机函数生成器。完整推理链分为四个模块：

### 1.1 影响力剪枝（Influence Trimming）：十倍级计算加速 `[p.10, L4-L37]`
- 在二分类逻辑回归第 $m$ 轮迭代中，经验损失式(24)里若某样本的间隔 $y_i F_{m-1}(\mathbf{x}_i)$ 很大，则该样本对当前增量 $\rho h(\mathbf{x}_i; \mathbf{a})$ 几乎不敏感，因而对求解 $(\rho_m, \mathbf{a}_m)$ 几乎无贡献 `[p.10, L5-L15]`。
- Friedman 提出两种量化单样本“影响力（权重）”的指标：
  1. 直接来自损失指数项的 $w_i = \exp(-2y_i F_{m-1}(\mathbf{x}_i))$（式(25)），对应 FHT00 中 **Real AdaBoost** 的权重剪枝；
  2. 从函数空间视角，以损失关于参数 $F(\mathbf{x}_i)$ 的**二阶导数**衡量敏感度：$w_i = |\tilde{y}_i|(2 - |\tilde{y}_i|)$（式(26)），对应 FHT00 中 **LogitBoost** 的权重剪枝 `[p.10, L16-L35]`。
- 将样本权重升序排列，删除累计权重占比低于阈值 $\alpha \in [0.05, 0.2]$ 的尾部低影响力样本（式(27)），即可在不牺牲估计精度的前提下删去 **90%–95%** 样本，带来 **10–20 倍**加速 `[p.10, L27-L37]`。

### 1.2 多分类逻辑提升（`LK_TreeBoost`）及与 `LogitBoost` 的深层对比 `[p.10-12, L38-L123]`
1. **对称多分类 Logistic 变换与概率残差**：对 $K$ 类问题，使用负交叉熵损失式(28)和对称变换式(29)（约束 $\sum_{k=1}^K F_k(\mathbf{x}) = 0$，等价于 Softmax 式(30)）。求一阶负梯度得到极其简洁的伪响应 $\tilde{y}_{ik} = y_{ik} - p_{k,m-1}(\mathbf{x}_i)$，即概率尺度上的当前残差 `[p.10-11, L39-L58]`。
2. **跨类叶区域重叠的解耦难题**：每轮需为 $K$ 个类别各建一棵 $J$-叶树 $\{R_{jkm}\}_{j=1}^J$。由于不同类别的树划分区域相互重叠，叶节点最优更新无法像回归或二分类（式(18)）那样直接解耦，也没有闭式解 `[p.11, L59-L65]`。Friedman 沿用 FHT00 思路，用**对角 Hessian 近似下的单步 Newton-Raphson** 把问题拆解为每棵树每个叶节点的独立公式（式(32)），从而导出 `Algorithm 6: LK_TreeBoost`（$K=2$ 时与 `Algorithm 5` 完全等价）`[p.11, L65-L87]`。
3. **`LK_TreeBoost`（一阶梯度下降）vs `K-class LogitBoost`（二阶 Newton-Raphson）**：
   - 两者的最终叶节点更新公式完全等价（式(32)），真正区别在于**建树分裂准则中赋予样本的权重** `[p.12, L90-L102]`。
   - 在加权最小二乘分裂改进量 $i^2(R_l, R_r)$（式(35)）中：`LK_TreeBoost` 使用**单位权重**，倾向于左右子节点**样本量**更均衡的分裂；`LogitBoost` 使用**方差权重** $w_k(\mathbf{x}_i) = p_k(1 - p_k)$（式(34)），倾向于左右子节点**响应方差之和**更均衡的分裂 `[p.12, L103-L112]`。
   - **数值稳定性决定性优势**：`LogitBoost` 的伪响应式(33)以 $p_k(1-p_k)$ 为分母，只要**任意单个样本**的 $p_k(1-p_k)$ 趋近于 0，就会触发 Newton-Raphson 二阶导消失的数值爆炸，性能高度依赖人为截断技巧（FHT00 p.352）；而 `LK_TreeBoost` 仅在**整个叶节点内所有样本**的 $p_k(1-p_k)$ 都趋近于 0 时才会遇到除零问题，发生频率低得多且极易处理 `[p.12, L113-L119]`。多分类同样支持以 $w_{ik} = |\tilde{y}_{ik}|(1-|\tilde{y}_{ik}|)$ 做影响力剪枝 `[p.12, L120-L123]`。

### 1.3 正则化：增量收缩（Shrinkage）及其反直觉机制 `[p.12-15, L124-L280]`
1. **单纯限制树数量 $M$ 的局限**：控制项数 $M$ 隐含了“稀疏展开更好”的先验；但受 Copas (1983) 启发，**通过收缩（shrinkage）正则化往往显著优于仅限制组件数量** `[p.12-13, L125-L141]`。
2. **学习率 $\nu$ 与 $\nu$-$M$ 权衡**：在更新步乘以学习率 $0 < \nu \le 1$（式(36)），形成 $(\nu, M)$ 双正则化参数对：减小 $\nu$ 会增大最优 $M$（计算量随 $M$ 线性增加），但几乎总能**显著降低测试误差**（存在边际收益递减，本实验中 $\nu < 0.125$ 后增益趋缓）`[p.13-14, L142-L182, L257-L260]`。
3. **似然过拟合 vs 错分率持续下降的“伪悖论”**：在 `L2_TreeBoost` 中，当迭代次数远超负对数似然（deviance）最优值后，似然因过拟合持续恶化，而**错分率（misclassification error rate）却继续下降** `[p.13-14, L183-L193]`。原因在于：错分率只依赖 $\hat{F}_M(\mathbf{x})$ 的**符号（sign）**，而似然同时依赖符号与**幅值（magnitude）**；过拟合破坏了概率校准（幅值估计），却未损害（甚至改善了）决策边界（符号）`[p.13-14, L186-L193]`。
4. **实用调参准则**：将 $M$ 设得尽可能大（受算力限制），再调整 $\nu$ 使验证集 LOF 在接近 $M$ 处达到最小；若到第 $M$ 步仍在下降，优先增大 $M$（利用序列特性直接续训而无需重算）`[p.14, L262-L269]`。
5. **增量收缩 vs 全局收缩的理论之谜**：将未收缩模型整体按比例缩放（全局收缩，式(38)）最多带来微弱改进，远不及每步增量收缩（式(36)）的戏剧性提升——因为每一步收缩改变了后续残差路径，生成了完全不同的基函数序列。Friedman 坦承：“增量收缩成功的深层原因仍在研究之中” `[p.14, L270-L280]`。

### 1.4 蒙特卡洛随机目标函数生成器设计 `[p.14, 16, L281-L287, L335-L380]`
- 任何函数估计器的优劣都依赖 $N$、真实函数 $F^*(\mathbf{x})$ 和噪声分布 $\varepsilon$，仅靠少量案例测试不足以客观评估 `[p.14, L282-L287; p.16, L335-L342]`。
- 为覆盖多样化目标函数，Friedman 构造了 20 个随机低维高斯函数线性叠加的随机生成器（式(39)-(40)），子集维度 $n_l = \lfloor 1.5 + r \rfloor$（$r \sim \operatorname{Exp}(2)$）使平均交互阶数在 3–4 之间（偏向低阶交互但允许少量高阶交互），特征维数 $n = 10$ 且 $\mathbf{x} \sim N(\mathbf{0}, \mathbf{I})$ `[p.16, L343-L379]`。

---

## 2. 数学公式、符号定义与成立前提/假设

> **OCR/字形还原说明**：本块原文中式(26)编号、式(27)-(28)、式(30)、式(33)分母、式(35)右端等在 PDF 文本抽取中缺失或断裂，以下均依据原文文字说明（如 `Algorithm 6` 第3行、L103–L109 及 FHT00 对应定义）严格还原并标明。

1. **二分类第 $m$ 轮经验损失与影响力权重 — 式(24)–(27)** `[p.10, L5-L37]`：
   $$\Phi_m(\rho, \mathbf{a}) = \sum_{i=1}^N \log\left[1 + \exp(-2y_i F_{m-1}(\mathbf{x}_i)) \exp(-2y_i \rho h(\mathbf{x}_i; \mathbf{a}))\right] \qquad \text{(24)}$$
   $$w_i = \exp(-2y_i F_{m-1}(\mathbf{x}_i)) \qquad \text{(25)} \qquad \text{或} \qquad w_i = |\tilde{y}_i|(2 - |\tilde{y}_i|) \qquad \text{(26)}$$
   - 影响力剪枝阈值（式(27)，据上下文还原）：将权重升序排列为 $w_{(1)} \le \dots \le w_{(N)}$，确定 $l(\alpha)$ 使得最小权重累计占比等于 $\alpha$：
     $$\sum_{i=1}^{l(\alpha)} w_{(i)} = \alpha \sum_{i=1}^N w_{(i)}, \qquad \alpha \in [0.05, 0.2]$$
     删除所有 $w_i < w_{(l(\alpha))}$ 的样本。

2. **多分类负对数似然与对称 Logistic 变换 — 式(28)–(31)** `[p.10-11, L40-L58]`：
   $$L\left(\{y_k, F_k(\mathbf{x})\}_1^K\right) = -\sum_{k=1}^K y_k \log p_k(\mathbf{x}), \quad y_k = \mathbf{1}(\text{class}=k) \in \{0, 1\} \qquad \text{(28)}$$
   $$F_k(\mathbf{x}) = \log p_k(\mathbf{x}) - \frac{1}{K} \sum_{l=1}^K \log p_l(\mathbf{x}) \qquad \text{(29)} \iff p_k(\mathbf{x}) = \frac{\exp(F_k(\mathbf{x}))}{\sum_{l=1}^K \exp(F_l(\mathbf{x}))} \qquad \text{(30)}$$
   $$\tilde{y}_{ik} = -\left[\frac{\partial L(\{y_{il}, F_l(\mathbf{x}_i)\}_{l=1}^K)}{\partial F_k(\mathbf{x}_i)}\right]_{\{F_l(\mathbf{x}) = F_{l,m-1}(\mathbf{x})\}_1^K} = y_{ik} - p_{k, m-1}(\mathbf{x}_i) \qquad \text{(31)}$$

3. **多分类叶节点更新（对角 Hessian 单步 Newton）— 式(32) 与 `Algorithm 6: LK_TreeBoost`** `[p.11, L65-L87]`：
   $$\gamma_{jkm} = \frac{K - 1}{K} \frac{\sum_{\mathbf{x}_i \in R_{jkm}} \tilde{y}_{ik}}{\sum_{\mathbf{x}_i \in R_{jkm}} |\tilde{y}_{ik}| (1 - |\tilde{y}_{ik}|)} \qquad \text{(32)}$$
   - **算法流程 (`Algorithm 6`)**：初始化 $F_{k0}(\mathbf{x}) = 0\ (k=1,\dots,K)$；对每轮 $m=1\dots M$，先用式(30)算 $p_k(\mathbf{x})$；再对每个类 $k=1\dots K$ 计算 $\tilde{y}_{ik} = y_{ik} - p_k(\mathbf{x}_i)$，拟合 $J$-叶回归树得 $\{R_{jkm}\}_1^J$，用式(32)求 $\gamma_{jkm}$ 并更新 $F_{km}(\mathbf{x}) = F_{k,m-1}(\mathbf{x}) + \sum_{j=1}^J \gamma_{jkm}\mathbf{1}(\mathbf{x}\in R_{jkm})$。
   - **代价敏感决策规则**：$\hat{k}(\mathbf{x}) = \arg\min_k \sum_{k'=1}^K c(k, k') p_{k'M}(\mathbf{x})$。
   - **成立前提/近似**：假定用对角 Hessian 忽略不同类叶区域重叠造成的交叉二阶导项，且单步 Newton 足够逼近极小值 `[p.11, L63-L67]`。

4. **LogitBoost 伪响应、权重与 CART 分裂准则 — 式(33)–(35)** `[p.12, L90-L112]`（式(33)分母与式(35)右端据正文完整还原）：
   $$\tilde{y}_{ik}^{\text{Logit}} = \frac{K-1}{K} \frac{y_{ik} - p_k(\mathbf{x}_i)}{p_k(\mathbf{x}_i)(1 - p_k(\mathbf{x}_i))} \qquad \text{(33)}, \qquad w_k(\mathbf{x}_i) = p_k(\mathbf{x}_i)(1 - p_k(\mathbf{x}_i)) \qquad \text{(34)}$$
   $$i^2(R_l, R_r) = \frac{w_l w_r}{w_l + w_r} (\bar{y}_l - \bar{y}_r)^2 \qquad \text{(35)}$$
   其中 $\bar{y}_l, \bar{y}_r$ 为左右子节点响应均值，$w_l, w_r$ 为左右子节点权重之和。多分类影响力剪枝权重为 $w_{ik} = |\tilde{y}_{ik}|(1 - |\tilde{y}_{ik}|)$ `[p.12, L121-L122]`。

5. **增量收缩 vs 全局收缩 — 式(36) 与 式(38)** `[p.13-14, L143-L144, L273-L274]`：
   $$F_m(\mathbf{x}) = F_{m-1}(\mathbf{x}) + \nu \cdot \rho_m h(\mathbf{x}; \mathbf{a}_m), \quad 0 < \nu \le 1 \qquad \text{(36)}$$
   $$\hat{F}(\mathbf{x}) = \bar{y} + \nu \cdot \left(\hat{F}_M(\mathbf{x}) - \bar{y}\right) \qquad \text{(38)}$$

6. **相对平均绝对逼近误差（LOF 指标）— 式(37)** `[p.13, L168-L170]`：
   $$A\left(\hat{F}_M(\mathbf{x})\right) = \frac{E_{\mathbf{x}}|F^*(\mathbf{x}) - \hat{F}_M(\mathbf{x})|}{E_{\mathbf{x}}|F^*(\mathbf{x}) - \operatorname{median}_{\mathbf{x}} F^*(\mathbf{x})|}$$

7. **随机目标函数生成器 — 式(39)–(40)** `[p.16, L350-L375]`：
   $$F^*(\mathbf{x}) = \sum_{l=1}^{20} a_l g_l(\mathbf{z}_l) \qquad \text{(39)}, \qquad g_l(\mathbf{z}_l) = \exp\left(-\frac{1}{2} (\mathbf{z}_l - \boldsymbol{\mu}_l)^T \mathbf{V}_l (\mathbf{z}_l - \boldsymbol{\mu}_l)\right) \qquad \text{(40)}$$
   - $a_l \sim U[-1, 1]$；$\mathbf{z}_l = \{x_{P_l(1)}, \dots, x_{P_l(n_l)}\}$（$P_l$ 为 $\{1,\dots,n\}$ 的随机排列）；$n_l = \lfloor 1.5 + r \rfloor$，$r \sim \operatorname{Exp}(\text{mean } \lambda = 2)$；
   - $\boldsymbol{\mu}_l$ 与 $\mathbf{x} \sim N(\mathbf{0}, \mathbf{I}_{10})$ 同分布；$\mathbf{V}_l = \mathbf{U}_l \mathbf{D}_l \mathbf{U}_l^T$（$\mathbf{U}_l$ 按 Haar 测度均匀抽取随机正交阵，$\mathbf{D}_l = \operatorname{diag}\{d_{1l}, \dots, d_{n_l l}\}$ 且 $\sqrt{d_{jl}} \sim U[0.1, 2.0]$）。

---

## 3. 关键图表、实证数据、历史案例与具体数字

1. **影响力剪枝收益（引用 FHT00）** `[p.10, L32-L37]`：
   - 典型阈值 $\alpha \in [0.05, 0.2]$，常可删除 **90%–95%** 的训练样本而不损失精度，计算量减少 **10–20 倍**。
2. **$\nu$-$M$ 正则化权衡模拟实验设置（Figure 1 & Table 1）** `[p.13-15, L154-L260, L291-L331]`：
   - 训练样本 $N = 5000$，独立验证样本 **10,000**，$n = 10$ 维输入，11 叶节点 best-first 回归树；回归噪声为正态分布且信噪比 **SNR = 2/1**（$E|\varepsilon| = \frac{1}{2} E_{\mathbf{x}}|F^*(\mathbf{x}) - \operatorname{median}_{\mathbf{x}} F^*(\mathbf{x})|$）；分类以 $F^*(\mathbf{x})$ 中位数切分为 $\pm 1$（贝叶斯误差率为 **0**，但决策边界复杂）。
   - **Table 1 完整数据** `[p.14, L197-L256]`（每格为“最优迭代轮数 $M^*$ / 最小 LOF 值”；注：OCR 在 $\nu = 0.03$ 行将首列 `0.03` 与次列 `855` 顺序倒置，且 $\nu=0.5$ 行 LAD 轮数 OCR 为 `19`，以下按原文提取数据忠实列出并标注）：

| 学习率 $\nu$ | LS: $M^*$ / $A(\hat{F}_M)$ | LAD: $M^*$ / $A(\hat{F}_M)$ | L2: $M^*$ / $-2\log(\text{like})$ | L2: $M^*$ / error-rate |
| :---: | :---: | :---: | :---: | :---: |
| **1.0** | 15 / **0.48** | 19 / **0.57** | 20 / **0.60** | 436 / **0.111** |
| **0.5** | 43 / **0.40** | 19* / **0.44** | 80 / **0.50** | 371 / **0.106** |
| **0.25** | 77 / **0.34** | 84 / **0.38** | 310 / **0.46** | 967 / **0.099** |
| **0.125** | 146 / **0.32** | 307 / **0.35** | 570 / **0.45** | 580 / **0.098** |
| **0.06** | 326 / **0.32** | 509 / **0.35** | 1000 / **0.44** | 994 / **0.094** |
| **0.03** | 855 / **0.32** | 937 / **0.35** | 1000 / **0.45** | 979 / **0.097** |

   - **Figure 1 趋势** `[p.13, 15, L164-L193, L291-L331]`：展示 $\nu \in \{1.0, 0.25, 0.125, 0.06\}$ 在 $M \in [0, 1000]$ 上的四幅 LOF 曲线（LS、LAD、L2 deviance、L2 error-rate），在图最右侧四条曲线自上而下依次对应 $\nu = 1.0, 0.25, 0.125, 0.06$；$\nu$ 越小曲线越低且过拟合越平缓。
   - 关键量化观察：从 $\nu=1.0$ 降到 $\nu \le 0.125$，LS 误差由 0.48 降至 **0.32**（相对降幅 33%），LAD 由 0.57 降至 **0.35**，L2 deviance 由 0.60 降至 **0.44**，L2 错分率由 0.111 降至 **0.094**；但 $\nu < 0.125$ 后增益明显递减；且错分率在 $M \ge 200$ 处极为平坦，最优 $M$ 估计不稳定 `[p.14, L257-L260]`。

---

## 4. 边界条件、反例、局限性与常见误区

1. **常见误区 1：把增量收缩 $\nu$ 等同于事后全局缩放（Global Shrinkage）** `[p.14, L270-L280]`
   - 全局收缩式(38)仅带来微乎其微的效果；每步收缩式(36)会彻底改变每轮残差与后续树分裂结构。在 2001 年论文写作时，其深层机理仍是开放研究课题（后来由统计学习界与 $L_1$/Lasso 路径联系起来）。
2. **常见误区 2：误把“逻辑似然开始反弹”当作“分类错分率也在过拟合”** `[p.13-14, L183-L193]`
   - 表 1 给出经典反例：$\nu = 1.0$ 时 deviance 在第 **20** 轮已达最优（0.60），之后持续恶化，但错分率却一路下降到第 **436** 轮（0.111）。如果业务需要**校准良好的预测概率**，必须盯紧 deviance 早停；若只追求 0-1 错分率，更长迭代往往无害甚至略优。
3. **边界条件：`LogitBoost` 的二阶导消失陷阱 vs `LK_TreeBoost` 的残留风险** `[p.12, L113-L119]`
   - `LogitBoost` 只要单个样本 $p_k(1-p_k) \approx 0$ 就会数值发散；`LK_TreeBoost` 将风险推迟到“整个叶节点所有样本都满足 $p_k(1-p_k) \approx 0$”，显著更稳健，但在完全线性可分或极端纯净叶子中仍需工程保护（如分母加下界或截断）。
4. **注意：关于原文对式(31)与式(33)-(34)分裂均值的表述细节** `[p.12, L108-L112]`
   - 原文指出：对给定分裂，用式(31)配单位权重与用式(33)配权重(34)在讨论分裂偏向时核心差异在于权重和 $w_l, w_r$（样本数平衡 vs 估计响应方差和平衡）。需注意二者生成的树划分 $\{R_{jkm}\}$ 确实不同，并非完全同一算法。
5. **方法论局限：蒙特卡洛实验的“启发性”边界与输入分布偏置** `[p.16, L340-L342, L375-L379]`
   - Friedman 明确警示：再大规模的模拟研究结果也只能视为**启发性的（suggestive）**，而非普适定理。
   - 生成器使用标准正态输入 $\mathbf{x} \sim N(\mathbf{0}, \mathbf{I})$（尾部比真实世界数据更短，虽优于常见均匀分布假设）；因为决策树天然免疫重尾输入，此设定实际上**偏向非树竞争对手**，对 TreeBoost 而言是更严苛的测试基准。

---

## 5. 原文位置锚点索引

| 原文锚点 | 核心内容摘要 |
| :--- | :--- |
| `[p.10, L4-L37]` | §4.5.1 Influence trimming：经验损失式(24)、两种权重式(25)-(26)、剪枝规则式(27)及 10–20 倍加速 |
| `[p.10-11, L38-L87]` | §4.6 多分类损失式(28)、对称 Logistic 变换式(29)-(30)、伪响应式(31)、对角 Hessian 叶更新式(32)、`Algorithm 6: LK_TreeBoost` |
| `[p.12, L90-L123]` | `LK_TreeBoost` 与 `LogitBoost` 对比：式(33)-(35)、分裂平衡偏向差异、数值稳定性优势与多分类剪枝 |
| `[p.12-13, L124-L193]` | §5 正则化、学习率收缩式(36)、LOF 指标式(37)、$\nu$-$M$ 权衡实验、似然与错分率过拟合分离机制 |
| `[p.14, L194-L280]` | Table 1 完整数值、实用调参准则、增量收缩(36) vs 全局收缩(38)的机理差异 |
| `[p.15, L291-L331]` | Figure 1 四面板性能曲线（LS / LAD / L2 deviance / L2 error-rate） |
| `[p.14, 16, L281-L287, L335-L380]` | §6 模拟研究动机、§6.1 随机函数生成器式(39)-(40)及正态输入分布的公平性说明 |
