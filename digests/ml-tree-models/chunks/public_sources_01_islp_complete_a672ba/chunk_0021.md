# 精读笔记：`01_islp_complete.pdf` — `chunk_0021` (21/71)

- **文档**：*An Introduction to Statistical Learning with Applications in Python (ISLP)* (`sources/ml-tree-models/public_sources/01_islp_complete.pdf`, `doc_id=public_sources_01_islp_complete_a672ba`)
- **分块位置**：`p.163–171`（原书印刷页码 `p.154–162`），对应 **Chapter 4: Classification** 的 `§4.4.2` 末尾、`§4.4.3 Quadratic Discriminant Analysis`、`§4.4.4 Naive Bayes`、`§4.5.1 An Analytical Comparison`（前段）

---

## 1. 本块核心论点与完整逻辑链

本块沿“分类器评估与阈值权衡 → 放宽协方差共享假设（QDA）→ 放宽联合分布假设（Naive Bayes）→ 在统一的对数几率（log-odds）框架下做解析比较”的主线展开：

1. **后验概率阈值调整、非对称误判代价与 ROC/AUC 评估体系（§4.4.2 续）[p.163–165]**
   - 承接 `Default` 数据集的 LDA 分类分析：Bayes 分类器采用 0.5 后验概率阈值，这在理论上使**总体错误率（overall error rate）最小**，但在高度不平衡样本中（违约仅占 333/10000 = 3.33%），0.5 阈值会导致对真实违约者的漏判率高达 75.7% [p.163]。
   - 将违约判定阈值降至 0.2 后，违约漏判率大幅下降（降至 41.4%，138/333），代价是误报 235 名未违约客户，总体错误率仅略升至 3.73% [p.163]。阈值并无纯数学上的“唯一最优解”，必须结合领域业务成本（如信用卡公司对漏判违约与误拒正常客户的非对称损失）决定 [p.163]。
   - 为避免依赖单一阈值，引入通信理论出身的 **ROC 曲线（Receiver Operating Characteristics）**，同步刻画所有可能阈值下的 **True Positive Rate（敏感度/召回率）** 与 **False Positive Rate（1 − 特异度）**，并以 **AUC（Area Under the ROC Curve）** 汇总全阈值综合表现 [p.163–164]。
   - 随后梳理分类与诊断检验在统计学、流行病学（`+`=患病，`−`=未患病）和经典假设检验（`−`=原假设 null，`+`=备择假设 non-null）中的交叉术语，明确指出 **FPR/TPR 的分母是真实类别总数（$N, P$），而 PPV/NPV 的分母是预测类别总数（$P^*, N^*$）** [p.164–165]。

2. **二次判别分析（QDA）与偏差-方差权衡（§4.4.3）[p.165–166]**
   - LDA 假设所有 $K$ 个类别共享同一个协方差矩阵 $\Sigma$；QDA 保留“类内多元高斯”假设，但允许每个类别拥有各自独立的协方差矩阵 $\Sigma_k$，即 $X \mid (Y=k) \sim \mathcal{N}(\mu_k, \Sigma_k)$ [p.165]。
   - 代入 Bayes 定理后，判别函数 $\delta_k(x)$ 中的二次项 $-\frac{1}{2}x^T\Sigma_k^{-1}x$ 与 $-\frac{1}{2}\log|\Sigma_k|$ 不再跨类别抵消，导致决策边界成为 $x$ 的二次函数（QDA 得名由此而来） [p.165]。
   - LDA 与 QDA 的选择本质上是**偏差-方差权衡（bias-variance trade-off）**：估计单个 $p \times p$ 协方差矩阵需 $p(p+1)/2$ 个参数，QDA 需估计 $K p(p+1)/2$ 个协方差参数；LDA 仅需估计 $Kp$ 个线性判别系数，灵活性低得多但方差显著更小 [p.166]。因此小样本时偏向 LDA（控方差），超大样本或共享协方差假设明显不成立时偏向 QDA（降偏差） [p.166]。

3. **朴素贝叶斯（Naive Bayes）：用“类内特征条件独立”替代高维联合密度估计（§4.4.4）[p.167–170]**
   - 回到 Bayes 定理（Eq. 4.15）：先验 $\pi_k$ 易用样本比例 $\hat{\pi}_k$ 估计，真正困难的是估计 $K$ 个 $p$ 维联合密度 $f_k(x)$，因为联合密度不仅包含各特征的边缘分布，还包含特征间错综复杂的关联结构（例如多元高斯中的协方差非对角元素） [p.167]。
   - LDA/QDA 通过强参数族假设（多元正态）回避一般高维密度估计；Naive Bayes 走了另一条路——不先限定联合分布家族，而是直接做一条“方便性假设”：**在给定第 $k$ 类条件下，$p$ 个预测变量相互独立**，从而将联合密度分解为 $p$ 个一维密度之积 [p.167]。
   - 尽管现实中几乎不相信该独立性假设严格成立，但在样本量 $n$ 相对特征维数 $p$ 不够大时，消除特征间相关性估计能**以可控偏差换取巨幅方差下降**，在实践中常表现优异 [p.167–168]。
   - 一维类条件密度 $f_{kj}(x_j)$ 既可按单变量正态估计（此时等价于协方差矩阵限制为对角阵的 QDA），也可用非参数方法（直方图、核密度估计 KDE）处理定量变量，或直接用频数比例处理定性变量 [p.168]。

4. **多分类方法的解析统一视角：对数几率（Log-Odds）分解（§4.5.1 前段）[p.170–171]**
   - 以第 $K$ 类为基准类，最大化后验概率 $\Pr(Y=k \mid X=x)$ 等价于最大化对数几率 $\log\!\left(\frac{\Pr(Y=k\mid X=x)}{\Pr(Y=K\mid X=x)}\right)$（Eq. 4.31） [p.170]。
   - 逐一推导得出核心结构结论：
     - **LDA**（Eq. 4.32）的对数几率是 $x$ 的**线性函数**（形式与逻辑回归一致）[p.171]；
     - **QDA**（Eq. 4.33）的对数几率是 $x$ 的**二次函数**（含平方项与交互乘积项 $x_j x_l$）[p.171]；
     - **Naive Bayes**（Eq. 4.34）的对数几率是关于各单个特征的一维函数之和 $a_k + \sum_{j=1}^p g_{kj}(x_j)$，恰好具有**广义可加模型（Generalized Additive Model, GAM）**的结构（第 7 章详述）[p.171]。

---

## 2. 数学公式、符号定义与成立前提/假设

> **PDF 抽取说明**：原 PDF 文本抽取中，部分大括号、求和符号 $\sum$ 被识别为 `)` 或 `0`，连乘符号 $\prod$ 被识别为 `F`，大圆括号被识别为 `* +`、`1 2`、`> ?`、`' (`。下文均已根据上下文推导严密还原为标准 LaTeX 公式。

1. **QDA 判别函数（Eq. 4.28）[p.165]**
   $$\delta_k(x) = -\frac{1}{2}(x - \mu_k)^T \Sigma_k^{-1}(x - \mu_k) - \frac{1}{2}\log|\Sigma_k| + \log \pi_k$$
   展开为显式二次型：
   $$\delta_k(x) = -\frac{1}{2}x^T \Sigma_k^{-1} x + x^T \Sigma_k^{-1}\mu_k - \frac{1}{2}\mu_k^T \Sigma_k^{-1}\mu_k - \frac{1}{2}\log|\Sigma_k| + \log \pi_k$$
   - **符号**：$x \in \mathbb{R}^p$ 为观测特征向量；$\mu_k \in \mathbb{R}^p$、$\Sigma_k \in \mathbb{R}^{p\times p}$、$\pi_k$ 分别为第 $k$ 类的均值向量、类特异协方差矩阵和先验概率；$|\Sigma_k|$ 为行列式。
   - **成立前提**：$X \mid (Y=k) \sim \mathcal{N}(\mu_k, \Sigma_k)$，且 $\Sigma_k$ 可逆（正定）。实际分类时将样本估计 $\hat{\Sigma}_k, \hat{\mu}_k, \hat{\pi}_k$ 代入，指派至 $\delta_k(x)$ 最大之类。
   - **参数规模**：QDA 协方差参数总数为 $K \cdot \frac{p(p+1)}{2}$；LDA 共享 $\Sigma$，线性判别系数规模为 $Kp$ [p.166]。

2. **分类与诊断检验指标（Table 4.6 & Table 4.7）[p.165]**
   设真实负类（Null）总数 $N = \text{TN} + \text{FP}$，真实正类（Non-null）总数 $P = \text{FN} + \text{TP}$；预测负类总数 $N^* = \text{TN} + \text{FN}$，预测正类总数 $P^* = \text{FP} + \text{TP}$：
   - **False Positive Rate (FPR)** $= \text{FP}/N$（同义词：Type I error, $1 - \text{Specificity}$）
   - **True Positive Rate (TPR)** $= \text{TP}/P$（同义词：$1 - \text{Type II error}$, power, sensitivity, recall）
   - **Positive Predictive Value (PPV)** $= \text{TP}/P^*$（同义词：Precision, $1 - \text{False Discovery Proportion}$）
   - **Negative Predictive Value (NPV)** $= \text{TN}/N^*$

3. **Naive Bayes 类条件独立分解（Eq. 4.29）与后验概率（Eq. 4.30）[p.167–168]**
   $$f_k(x) = f_{k1}(x_1) \times f_{k2}(x_2) \times \cdots \times f_{kp}(x_p), \quad k = 1, \dots, K$$
   $$\Pr(Y = k \mid X = x) = \frac{\pi_k \prod_{j=1}^p f_{kj}(x_j)}{\sum_{l=1}^K \pi_l \prod_{j=1}^p f_{lj}(x_j)}, \quad k = 1, \dots, K$$
   - **成立前提**：给定类别 $Y=k$ 时，$X_1, \dots, X_p$ 相互条件独立。
   - **边缘密度 $f_{kj}$ 的三种估计方式 [p.168]**：
     1. 定量参数型：$X_j \mid (Y=k) \sim \mathcal{N}(\mu_{jk}, \sigma_{jk}^2)$（等价于 $\Sigma_k$ 为对角阵的 QDA）；
     2. 定量非参数型：类内直方图频率或核密度估计（Kernel Density Estimator, KDE）；
     3. 定性离散型：类内各取值的样本比例 $\hat{f}_{kj}(c)$。

4. **基准类对数几率比较框架（Eq. 4.31–4.34）[p.170–171]**
   - **通用目标（Eq. 4.31）**：最大化 $\log\!\left(\frac{\Pr(Y=k \mid X=x)}{\Pr(Y=K \mid X=x)}\right)$，$k=1,\dots,K$。
   - **LDA（Eq. 4.32）**：假设 $X \mid (Y=k) \sim \mathcal{N}(\mu_k, \Sigma)$：
     $$\log\left(\frac{\Pr(Y=k \mid X=x)}{\Pr(Y=K \mid X=x)}\right) = \log\left(\frac{\pi_k}{\pi_K}\right) - \frac{1}{2}(\mu_k + \mu_K)^T \Sigma^{-1}(\mu_k - \mu_K) + x^T \Sigma^{-1}(\mu_k - \mu_K) = a_k + \sum_{j=1}^p b_{kj} x_j$$
     其中 $a_k = \log\!\left(\frac{\pi_k}{\pi_K}\right) - \frac{1}{2}(\mu_k + \mu_K)^T \Sigma^{-1}(\mu_k - \mu_K)$，$b_{kj} = [\Sigma^{-1}(\mu_k - \mu_K)]_j$。
   - **QDA（Eq. 4.33）**：假设 $X \mid (Y=k) \sim \mathcal{N}(\mu_k, \Sigma_k)$：
     $$\log\left(\frac{\Pr(Y=k \mid X=x)}{\Pr(Y=K \mid X=x)}\right) = a_k + \sum_{j=1}^p b_{kj} x_j + \sum_{j=1}^p \sum_{l=1}^p c_{kjl} x_j x_l$$
     其中 $a_k, b_{kj}, c_{kjl}$ 由 $\pi_k, \pi_K, \mu_k, \mu_K, \Sigma_k, \Sigma_K$ 决定。
   - **Naive Bayes（Eq. 4.34）**：假设 $f_k(x) = \prod_{j=1}^p f_{kj}(x_j)$：
     $$\log\left(\frac{\Pr(Y=k \mid X=x)}{\Pr(Y=K \mid X=x)}\right) = \log\left(\frac{\pi_k}{\pi_K}\right) + \sum_{j=1}^p \log\left(\frac{f_{kj}(x_j)}{f_{Kj}(x_j)}\right) = a_k + \sum_{j=1}^p g_{kj}(x_j)$$
     其中 $a_k = \log\!\left(\frac{\pi_k}{\pi_K}\right)$，$g_{kj}(x_j) = \log\!\left(\frac{f_{kj}(x_j)}{f_{Kj}(x_j)}\right)$。

---

## 3. 关键图表、实证数据、历史案例与具体数字

1. **`Default` 数据集（$n=10{,}000, p=2$，真实违约 333 人，未违约 9,667 人）上的模型与阈值实证对比**：
   - **Table 4.5（LDA，阈值 0.2）[p.163]**：TN = 9,432，FN = 138，FP = 235，TP = 195；预测 No 合计 9,570，预测 Yes 合计 430。
     - 违约者漏判率降至 $138/333 \approx 41.4\%$（较 0.5 阈值时的 **75.7%** 大幅改善）；
     - 总体错误率从约 2.75% 略升至 **3.73%**（373/10,000）。
   - **Figure 4.7（阈值–错误率权衡曲线）[p.163]**：横轴阈值 0.0–0.5；黑实线（总体错误率）在 0.5 处达最低；蓝虚线（违约者错误率）随阈值降低单调下降；橙点线（未违约者错误率）随阈值降低单调上升。
   - **Figure 4.8（LDA 的 ROC 曲线）[p.164]**：`Default` 训练集上 **AUC = 0.95**（接近理想值 1.0；无信息随机分类器在独立测试集上预期 AUC = **0.5**）。书中明确指出，4.3.4 节拟合的逻辑回归在同一数据上的 ROC 曲线与 LDA 几乎不可区分。
   - **Table 4.8（高斯 Naive Bayes，阈值 0.5）[p.169]**：TN = 9,621，FN = 244，FP = 46，TP = 89（预测 No = 9,865，预测 Yes = 135）。总体错误率 $290/10000 = 2.90\%$（略高于 LDA 的 Table 4.4），但正确捕获 89/333（26.7%）的违约者（高于 LDA 在 0.5 阈值下的捕获比例）。
   - **Table 4.9（高斯 Naive Bayes，阈值 0.2）[p.170]**：TN = 9,339，FN = 130，FP = 328，TP = 203（预测 No = 9,469，预测 Yes = 531）。总体错误率 $458/10000 = 4.58\%$（高于 LDA 的 3.73%），但正确识别近三分之二（203/333 = 61.0%）的真实违约者。

2. **QDA 参数爆炸的数值算例 [p.166]**：
   - 当特征数 $p = 50$ 时，单个协方差矩阵需估计 $50 \times 51 / 2 = \mathbf{1{,}275}$ 个参数；QDA 需估计 $K$ 倍于 1,275 的参数。

3. **Figure 4.9（LDA vs QDA 决策边界模拟对比）[p.166]**：
   - **左图（$\Sigma_1 = \Sigma_2$）**：两高斯类内 $X_1, X_2$ 共同相关系数为 **0.7** → Bayes 边界为线性，LDA 拟合明显优于 QDA（QDA 引入额外方差却无偏差收益）。
   - **右图（$\Sigma_1 \neq \Sigma_2$）**：橙色类相关系数 **0.7**，蓝色类相关系数 **−0.7** → Bayes 边界为二次曲线，QDA 远优于 LDA。

4. **Naive Bayes 定性特征比例算例与 3 维玩具算例（Figure 4.10）[p.168–169]**：
   - 定性特征示例：$X_j \in \{1, 2, 3\}$，第 $k$ 类共 100 个样本，分别出现 32、55、13 次 → $\hat{f}_{kj} = (0.32, 0.55, 0.13)$ [p.168]。
   - 玩具示例：$p=3$（$X_1, X_2$ 定量，$X_3$ 三水平定性），$K=2$，$\hat{\pi}_1 = \hat{\pi}_2 = 0.5$，待测点 $x^* = (0.4, 1.5, 1)^T$。查得 $\hat{f}_{11}(0.4)=0.368, \hat{f}_{12}(1.5)=0.484, \hat{f}_{13}(1)=0.226$；$\hat{f}_{21}(0.4)=0.030, \hat{f}_{22}(1.5)=0.130, \hat{f}_{23}(1)=0.616$。代入 Eq. (4.30) 得 $\Pr(Y=1 \mid X=x^*) = \mathbf{0.944}$，$\Pr(Y=2 \mid X=x^*) = \mathbf{0.056}$ [p.168–169]。

---

## 4. 边界条件、反例、局限性与常见误区

1. **误区：把“总体错误率最低（阈值 0.5）”等同于“业务最优分类器”[p.163]**
   - 在极度不平衡分类（如信用违约 3.33%）中，0.5 阈值虽然给出最小总体错误率，却可能漏掉四分之三以上的正例（75.7% 违约误判率）。决策阈值必须服从领域成本函数而非盲守 0.5。
2. **ROC/AUC 评估的“训练集 vs 独立测试集”警示 [p.164]**
   - 书中特意用括号强调：随机/无信息分类器的预期 AUC 为 0.5，这一结论**仅在未参与模型训练的独立测试集上评估时严格成立**（训练集上过拟合模型可能人为虚高 AUC）；此外 Fig. 4.8 的 0.95 是在 `Default` 训练集上绘制的，解读时须留意样本内评估性质。
3. **混淆矩阵指标分母混淆陷阱 [p.164–165]**
   - 极易混淆敏感度（TPR = $\text{TP}/P$）与精确率（PPV = $\text{TP}/P^*$）：前者以“真实正类数”为分母，后者以“预测正类数”为分母，在类别不平衡时两者数值可能相差悬殊。
4. **QDA 的高维方差爆炸与 LDA 的高偏差风险 [p.166]**
   - QDA 并非总是比 LDA 更准：当真实边界接近线性（$\Sigma_1 = \Sigma_2$）或训练样本较少、特征维数 $p$ 较高时，QDA 估计 $Kp(p+1)/2$ 个参数会因方差过大反而输给 LDA；反之若各类相关性方向相反（如 $+0.7$ vs $-0.7$），LDA 会产生严重系统偏差。
5. **Naive Bayes 的适用边界：并非越“朴素”越差，但也并非在大样本低维数据上占优 [p.167–170]**
   - 反例呈现：在 `Default`（$n=10{,}000, p=2$）上，样本量相对维度极大，LDA 的方差本就极低，因此 Naive Bayes 为控方差而引入的独立性偏差并不划算，未能令人信服地胜过 LDA [p.170]。Naive Bayes 的真正优势区间是 **$p$ 较大或 $n$ 较小**、联合分布难以可靠估计的场景 [p.168, p.170]。
   - 同时需区分高斯 Naive Bayes 与 QDA 的微妙关系：采用类特异方差 $\mathcal{N}(\mu_{jk}, \sigma_{jk}^2)$ 的 Naive Bayes 等价于**对角协方差阵的 QDA**，它依然允许二次边界，但完全丢弃特征间协方差（非对角项）[p.168]。

---

## 5. 原文位置锚点索引

| PDF 页码 | 原书页码 | 对应章节 / 核心图表与公式 |
| :--- | :--- | :--- |
| `[p.163]` | `p.154` | §4.4.2 续：Table 4.5（LDA 0.2 阈值混淆矩阵）、Fig. 4.7（阈值-错误率权衡）、ROC 概念引入 |
| `[p.164]` | `p.155` | §4.4.2 续：Fig. 4.8（`Default` ROC 曲线，AUC=0.95）、AUC 解释与测试集注记、流行病学/假设检验术语对应 |
| `[p.165]` | `p.156` | §4.4.2 末：Table 4.6（2×2 符号表）、Table 4.7（FPR/TPR/PPV/NPV 汇总）；§4.4.3 QDA 引入与 Eq. (4.28) |
| `[p.166]` | `p.157` | §4.4.3 续：Fig. 4.9（LDA vs QDA 边界对比）、$Kp(p+1)/2$ 参数量与偏差-方差权衡（$p=50 \Rightarrow 1{,}275$ 算例） |
| `[p.167]` | `p.158` | §4.4.4 Naive Bayes：类内条件独立假设、Eq. (4.29)、边缘分布 vs 联合分布、偏差-方差直觉 |
| `[p.168]` | `p.159` | §4.4.4 续：Eq. (4.30) 后验公式、$f_{kj}$ 的三种估计法（高斯/KDE与直方图/定性频数）、3 维玩具例题设定 |
| `[p.169]` | `p.160` | §4.4.4 续：Fig. 4.10（玩具例题密度估计与 94.4% 后验计算）、Table 4.8（Naive Bayes 0.5 阈值混淆矩阵） |
| `[p.170]` | `p.161` | §4.4.4 末：Table 4.9（Naive Bayes 0.2 阈值）、$n=10{,}000, p=2$ 的适用性反思；§4.5.1 解析比较与 Eq. (4.31) |
| `[p.171]` | `p.162` | §4.5.1 续：LDA Eq. (4.32)、QDA Eq. (4.33)、Naive Bayes Eq. (4.34)（揭示其 GAM 广义可加结构） |
