# 精读笔记：A Unified Approach to Interpreting Model Predictions (Lundberg & Lee, NIPS 2017)

- **文档来源**：`sources/ml-tree-models/public_sources/05_lundberg_lee_2017_shap.pdf`（`doc_id=public_sources_05_lundberg_lee_2017_shap_a4729c`）
- **作者与机构**：Scott M. Lundberg、Su-In Lee（University of Washington）
- **发表信息**：NIPS 2017 / `arXiv:1705.07874v2 [cs.AI] 25 Nov 2017`
- **分块编号与位置锚点**：`chunk_0002`（2/2），对应原文 `p.7-10`（抽取文本 `L1-L226`，覆盖 Figure 2、Section 4.2 后半部分、Section 5 实验与用户研究、Section 6 Conclusion、Acknowledgements 与全部 References）

---

## 1. 本块核心论点与完整逻辑链

### 1.1 利用模型组合结构加速 SHAP 估计：Max SHAP 与 Deep SHAP（Section 4.2 续）[p.7, L4-L63]
1. **核函数差异的可视化验证（Figure 2A）**：将所有 $2^{15}$ 个二元子集向量 $z'$ 按基数（cardinality，即非零特征数 $|z'|$）排序后，Theorem 2 导出的 Shapley kernel 呈现出**完全对称的 U 形权重分布**（对极小与极大子集赋予最高权重，对中等规模子集赋予最低权重），这与 LIME 启发式选择的余弦距离核或 $L_2$ 距离核（高度偏向右端大子集、压低小子集权重）截然不同 [p.7, L13-L15]。
2. **Max SHAP**：针对深度网络中常见的最大值函数（max / max pooling），作者利用 Shapley 值的排列概率视角——计算每个输入在随机排列中能够抬高当前最大值的概率——并在**排序后的输入序列**上求解，将 $M$ 元 $\max$ 函数精确 Shapley 值的计算复杂度从指数级 $O(M 2^M)$ 降至多项式级 $O(M^2)$ [p.7, L18-L22]。
3. **Deep SHAP（DeepLIFT + Shapley values）的推导逻辑**：
   - **理论桥梁**：若将 DeepLIFT（Eq. 3）中的参考输入 $r$ 解释为 Eq. (12) 中的期望 $E[x]$，则 DeepLIFT 本质上是在**同时假设特征独立且深度网络呈线性**的条件下对 SHAP 值的近似 [p.7, L26-L29]。
   - **诊断原版 DeepLIFT 的缺陷**：DeepLIFT 通过线性组合规则（linear composition rule）把网络中的非线性组件逐层线性化，但其反向传播线性化规则是启发式设定的；鉴于 DeepLIFT 已满足局部准确性与缺失性，而由 Theorem 1 知唯一满足一致性的解是 Shapley 值，故原版启发式规则会违背一致性（典型痛点正是 max pooling 层）[p.7, L29-L35]。
   - **组合式近似机制**：Deep SHAP 对网络中每一个**简单子组件**（线性层、max pooling 层、单输入激活函数）直接给出解析 SHAP 值，由此导出该组件的等效线性化乘子（multiplier），再沿用 DeepLIFT 风格的链式法则反向传播组合为整网的 SHAP 近似值（Figure 2B, Eq. 13–16），从而消除启发式线性化选择 [p.7, L36-L62]。

### 1.2 三维度实验验证（Section 5）[p.8-9, L66-L170]
作者围绕三大核心命题设计了递进式实验，验证 Kernel SHAP 与 Deep SHAP 的实证优势：
1. **计算效率与无偏性（Section 5.1, Figure 3）**：
   - 将 Kernel SHAP（配合去偏套索 debiased lasso 正则化）、Shapley sampling values 以及开源版 LIME 应用于稠密与稀疏两类决策树模型。
   - 逻辑结论：借助 Theorem 2 的联合加权线性回归（尤其加入正则化后），Kernel SHAP 在显著更少的模型评估次数下即收敛到真实 Shapley 值且方差极小；Shapley sampling 虽无偏但方差远大于 Kernel SHAP；而 LIME 无论增加多少采样次数均收敛到一个显著偏离真实 Shapley 值的有偏估计，印证其违背局部准确性与一致性 [p.8, L75-L98]。
2. **与人类直觉的一致性（Section 5.2, Figure 4）**：
   - 核心假设：好的模型解释应当与**真正理解该简单模型的人类**所给出的归因一致 [p.8, L104-L106]。
   - 作者通过 Amazon Mechanical Turk（AMT）设计两项人工对照实验——**异或式“病症评分”实验**（仅单一症状出现时得分更高，同时出现反而更低）和**“三人取最大值分利”实验**（对应 DeepLIFT 难以处理的 max 函数场景）。
   - 逻辑结论：在两个场景中，人类最普遍给出的归因分配与 SHAP 值**完全一致**，而 LIME 在症状实验中甚至给出反直觉的负归因、在最大值实验中违背局部准确性；原版 DeepLIFT 在最大值实验中把 100% 功劳全归最高分者而给次高分者归零，与人类直觉脱节。SHAP 由此解决了 Shrikumar et al. [7] 指出的 DeepLIFT 最大池化开放难题 [p.8-9, L107-L114, L131-L136]。
3. **类别区分能力（Section 5.3, Figure 5）**：
   - 理论反哺工具：Deep SHAP 的洞见反过来推动了 DeepLIFT 的演进——Shrikumar et al. (2017) [7] 中的新版 DeepLIFT（New DeepLIFT）专门进行了更新以更贴近 Shapley 值 [p.8-9, L117-L119, L162-L163]。
   - 在 MNIST 手写数字卷积神经网络上，按各方法给出的特征归因遮蔽 20% 像素以促使模型预测从数字 `8` 翻转至 `3`，衡量对数几率（log-odds）变化量。结果表明，**越接近真实 SHAP 值的方法，类别判别与反事实像素定位能力越强**：SHAP（Kernel SHAP）最优，New DeepLIFT 显著优于 Orig. DeepLIFT，且优于改造为单像素分割后的 LIME [p.9, L157-L170]。

### 1.3 总结与未来研究路线（Section 6）[p.9, L171-L183]
- 重申 SHAP 框架的核心贡献：将 6 种既有方法统一为加性特征归因家族、确立唯一解公理体系并构建高效近似算法，证明可解释性领域存在共同的底层原则 [p.9, L173-L178]。
- 指明三大后续方向：(1) 开发**依赖更少假设的更快模型特定估计方法**（注：这直接预示了后续针对树模型的 TreeSHAP 等工作）；(2) 引入合作博弈论中的**特征交互效应（interaction effects）**估计；(3) 定义超越线性二元加性形式的新解释模型类别 [p.9, L180-L182]。

---

## 2. 数学公式、符号定义与成立前提/假设

### 2.1 Max SHAP 复杂度结论 [p.7, L18-L22]
- **思路**：基于 Shapley 值的排列形式，对 $M$ 个输入按数值排序后计算每个输入在随机排列中超过先前所有输入从而提升最大值的概率。
- **时间复杂度**：由朴素枚举的 $O(M 2^M)$ 降至 $O(M^2)$（完整算法见原文 Supplementary Material）[p.7, L21-L22]。

### 2.2 Deep SHAP 反向传播乘子与链式法则（Eq. 13–16）[p.7, L36-L56 及 Figure 2B]
对应 Figure 2B 的双层组合网络（输入 $y_1, y_2$ 经组件 $f_1, f_2$ 输出中间变量 $x_1, x_2$，再经顶层组件 $f_3$ 输出 $f(y)$）：
$$m_{x_j f_3} = \frac{\phi_i(f_3, x)}{x_j - E[x_j]} \tag{13}$$
$$\forall j \in \{1, 2\}, \quad m_{y_i f_j} = \frac{\phi_i(f_j, y)}{y_i - E[y_i]} \tag{14}$$
$$m_{y_i f_3} = \sum_{j=1}^{2} m_{y_i f_j} m_{x_j f_3} \qquad \text{(chain rule)} \tag{15}$$
$$\phi_i(f_3, y) \approx m_{y_i f_3} \left( y_i - E[y_i] \right) \qquad \text{(linear approximation)} \tag{16}$$

- **符号定义**：
  - $y = (y_1, y_2)$ 为底层输入，$x = (x_1, x_2) = (f_1(y), f_2(y))$ 为中间层组件输出，$f_3(x)$ 为最终输出组件 [p.7, Figure 2B]。
  - $\phi_k(h, u)$ 表示以 $u$ 为输入的局部组件 $h$ 对第 $k$ 个输入的解析 SHAP 值。
  - $m_{u_k h}$ 表示 DeepLIFT 风格的局部等效线性乘子（multiplier），即单位输入偏离均值 $u_k - E[u_k]$ 所引起的 SHAP 归因斜率。
- **成立前提与假设**：
  1. 网络由可解析求 SHAP 值的简单组件构成（线性层、max pooling、单输入激活函数）[p.7, L57-L59]。
  2. 隐含**特征独立**（Eq. 11）与**跨层组合的局部线性近似**（Eq. 12 & Eq. 16），参考背景值对应期望 $E[\cdot]$ [p.7, L27-L31, L54-L55]。
  3. **边界条件**：当 $x_j = E[x_j]$ 或 $y_i = E[y_i]$ 时，Eq. (13)–(14) 分母为零（实际实现中需做奇异点/极限处理，如退化为局部导数或直接置零归因）。
- **【严谨校勘】**：核对 PDF 原图 [p.7] 确认 Eq. (13) 分子印刷为 $\phi_i(f_3, x)$，而左侧乘子与分母下标均为 $x_j$，此处属下标印刷笔误，语义上应为 $\phi_j(f_3, x)$。

### 2.3 Section 5 两个用户研究场景的精确数学函数与手工核验（Figure 4）[p.9, L131-L136 及 PDF p.9 原图]
1. **病症评分函数（Figure 4A）**：设特征为 $F$（Fever）、$C$（Cough）、$G$（Congestion），基准为空集（无症状）：
   - $f(\emptyset) = 0$，$f(\{F\}) = 5$，$f(\{C\}) = 5$，$f(\{F, C\}) = 2$，$G$ 为无关哑特征。
   - 在当前样本 $\{F, C, G\}$（模型输出 $f = 2$）处，精确 Shapley 值为：
     $$\phi_F = \frac{1}{2}[f(\{F\}) - f(\emptyset)] + \frac{1}{2}[f(\{F, C\}) - f(\{C\})] = \frac{1}{2}(5 - 0) + \frac{1}{2}(2 - 5) = 1.0$$
     同理 $\phi_C = 1.0$，$\phi_G = 0.0$，且 $\phi_0 + \phi_F + \phi_C + \phi_G = 0 + 1 + 1 + 0 = 2$（严格满足局部准确性）。
2. **最大值分利函数（Figure 4B）**：$f(S) = \max_{k \in S} s_k$（$f(\emptyset)=0$），三人答对题数分别为 $s_1 = 5, s_2 = 4, s_3 = 0$，总收益为 5 美元：
   - 第 3 人边际贡献恒为 0，故 $\phi_3 = 0$；对前两人计算：
     $$\phi_1 = \frac{1}{2}(5 - 0) + \frac{1}{2}(5 - 4) = 3.0, \qquad \phi_2 = \frac{1}{2}(4 - 0) + \frac{1}{2}(5 - 5) = 2.0$$
     总和 $3.0 + 2.0 + 0.0 = 5.0$ 美元。

---

## 3. 关键图表、实证数据、历史案例与具体数字

1. **Figure 2（Shapley 核形态与 Deep SHAP 网络图）[p.7, L4-L17 及 PDF p.7 原图]**：
   - **Figure 2A**：以 $M = 15$（共 $2^{15} = 32{,}768$ 个子集）为例，纵轴为对数尺度的样本权重（$10^{-8}$ 至 $10^{-1}$），横轴为按基数排序的所有子集。
     - **Shapley kernel（蓝线）**：呈左右对称阶梯 U 形，两端（极小与极大子集）权重达 $\sim 10^{-2}$–$10^{-1}$，中间基数处最低（约 $10^{-5}$）。
     - **LIME kernel (cosine dist，深绿线)**：单调偏右，左侧约 $10^{-5}$ 升至右侧 $\sim 10^{-4}$–$10^{-3}$。
     - **LIME kernel (L2 dist，浅绿线)**：高度偏右，左侧低至 $\sim 10^{-7}$–$10^{-6}$，右侧升至 $\sim 10^{-3}$。
   - **Figure 2B**：展示两层网络（$y_1, y_2 \to f_1, f_2 \to x_1, x_2 \to f_3 \to f(y)$）的前向计算与反向乘子（$1 \to m_{x_1 f_3}, m_{x_2 f_3} \to m_{y_1 f_3}, m_{y_2 f_3}$）传播结构。

2. **Figure 3（决策树上的样本效率与收敛性对比）[p.8, L66-L98 及 PDF p.8 原图]**：
   - **实验设置**：比较 Kernel SHAP（使用 debiased lasso）、Shapley sampling values、开源版 LIME；横轴为原模型函数评估次数（200 至 1000 次）；每个样本量做 **200 次重复实验**，阴影带表示第 10 至第 90 百分位区间。
   - **Figure 3A（稠密原模型 Dense original model）**：使用全部 **10 个输入特征**的决策树，对单样本解释其中一个特征（真实 Shapley 值 $\approx 0.34$）。
     - Kernel SHAP 在仅 200 次评估时就紧贴真实值 $\sim 0.34$ 且分位带极窄；
     - Shapley sampling 均值无偏，但分位带很宽（200 次时约 $0.20$–$0.48$，1000 次时仍约 $0.27$–$0.41$）；
     - LIME 稳定收敛于错误值 $\sim 0.13$，存在巨大系统性偏差。
   - **Figure 3B（稀疏原模型 Sparse original model）**：共 **100 个输入特征**但决策树实际仅使用其中 **3 个特征**，对单样本解释其中一个特征（真实 Shapley 值 $\approx 0.39$）。
     - Kernel SHAP（依托去偏套索识别稀疏性）迅速锁定真实值 $\sim 0.39$，300–400 次评估后方差几近消失；
     - Shapley sampling 方差极大（200–400 次评估时 10%–90% 区间从 $0.0$ 跨越至 $>1.0$，1000 次时仍宽约 $0.2$–$0.6$）；
     - LIME 同样显著低估（约 $0.18$），无法逼近真实值。

3. **Figure 4（Amazon Mechanical Turk 人类直觉对照研究）[p.8-9, L104-L114, L122-L136 及 PDF p.9 原图]**：
   - **Figure 4A（病症评分实验，$n = 30$ 名随机受试者，展示最常见的人类解释众数）**：
     - 规则：仅发烧或仅咳嗽时病症分为 5；两者同时出现时为 2；均不出现时为 0；鼻塞（Congestion）无关。当前输出为 2。
     - **Human（灰柱）**：Fever = `+1.0`，Cough = `+1.0`，Congestion = `0.0`。
     - **SHAP（蓝柱）**：Fever = `+1.0`，Cough = `+1.0`，Congestion = `0.0`（与人类完全吻合）。
     - **LIME（绿柱）**：Fever $\approx -1.15$，Cough $\approx -1.15$，Congestion $\approx -0.05$（给出完全相反的负归因！）。
   - **Figure 4B（最大值分利实验，$n = 52$ 名随机受试者，展示最常见的人类解释众数）**：
     - 规则：收益等于三人答对题数的最大值；Man 1 答对 5 题，Man 2 答对 4 题，Man 3 答对 0 题，总收益 5 美元。
     - **Human（灰柱）**：Man 1 = `3.0`，Man 2 = `2.0`，Man 3 = `0.0`。
     - **SHAP（蓝柱）**：Man 1 = `3.0`，Man 2 = `2.0`，Man 3 = `0.0`（与人类完全吻合）。
     - **LIME（绿柱）**：Man 1 $\approx 1.9$，Man 2 $\approx 0.95$，Man 3 = `0.0`（归因和 $\approx 2.85 \neq 5.0$，违背局部准确性）。
     - **Orig. DeepLIFT（红柱）**：Man 1 = `5.0`，Man 2 = `0.0`，Man 3 = `0.0`（完全忽略 Man 2 提供的 4 美元保底贡献）。

4. **Figure 5（MNIST 卷积网络类别差异解释实验）[p.9, L137-L170 及 PDF p.9 原图]**：
   - **模型与配置**：沿用 Shrikumar et al. [7] 的预训练 CNN——输入归一化至 $[0,1]$，结构为 **2 层卷积 + 2 层全连接 + 10 路 softmax 输出层**。
   - **对比方法细节**：Orig. DeepLIFT 与 New DeepLIFT 解释线性层的归一化版本；SHAP（用 Kernel SHAP 计算）与 LIME 解释模型输出，均运行 **50k（50,000）个样本**（为提升 LIME 效果，作者特意将 LIME 修改为针对数字像素的**单像素分割**）。
   - **评估指标**：按各方法归因遮蔽 **20%** 像素以将预测类别从 `8` 切换为 `3`，在 **20 张随机图像**上统计对数几率变化量（Change in log-odds，数值越大说明定位判别像素越准确）。
   - **定量箱线图结果（Figure 5B，纵轴 20–60）**：
     - **SHAP**：表现最佳，中位数 $\approx 47$（IQR 约 $42$–$49$，上下须约 $39$–$52$，单个离群点约 $31$）；
     - **New DeepLIFT**：次之，中位数 $\approx 42$（IQR 约 $40$–$44$，离群点约 $28$ 与 $54$）；
     - **LIME**：中位数 $\approx 41.5$，但离散度明显更大（IQR 约 $35$–$45$，上下须约 $29$–$48$）；
     - **Orig. DeepLIFT**：最弱，中位数 $\approx 32$（IQR 约 $30$–$37$，上下须约 $21$–$39$）。
   - **定性热图（Figure 5A）**：SHAP 清晰地将 `8` 左侧上下两个封闭弧段标为“支持 8（红）/ 抑制 3（蓝）”，遮蔽 20% 像素后最干净地变成数字 `3`；New DeepLIFT 较 Orig. DeepLIFT 明显改善；LIME 像素归因较为杂乱散点化。

5. **致谢与全部 10 篇参考文献全览（p.10, L186-L226）**：
   - **资助机构**：NSF DBI-135589、NSF CAREER DBI-155230、American Cancer Society 127332-RSG-15-097-01-TBG、NIH AG049196、NSF Graduate Research Fellowship [p.10, L187-L189]。
   - **致谢学者**：Marco Ribeiro（LIME 作者）、Erik Štrumbelj（Shapley sampling 作者）、Avanti Shrikumar（DeepLIFT 作者）、Yair Zick（QII 作者）、Lee Lab 及 NIPS 审稿人——被统一的四大代表方法原作者均直接提供了审阅反馈 [p.10, L189-L191]。
   - **完整 10 篇参考文献索引**：
     - `[1]` Bach et al. (2015), *PLoS One* 10.7, e0130140 — 提出 Layer-Wise Relevance Propagation (LRP)。
     - `[2]` Charnes et al. (1988), *Econometrics of Planning and Efficiency* 11, pp. 123–133 — 计量经济学中与 Kernel SHAP 平行等价的 Shapley 值极值/约束二次规划刻画。
     - `[3]` Datta, Sen & Zick (2016), *IEEE S&P*, pp. 598–617 — 提出 Quantitative Input Influence (QII)。
     - `[4]` Lipovetsky & Conklin (2001), *Applied Stochastic Models in Business and Industry* 17.4, pp. 319–330 — 提出 Shapley regression values。
     - `[5]` Ribeiro, Singh & Guestrin (2016), *ACM SIGKDD*, pp. 1135–1144 — 提出 LIME。
     - `[6]` Shapley (1953), *Contributions to the Theory of Games* 2.28, pp. 307–317 — 合作博弈论 Shapley 值奠基论文。
     - `[7]` Shrikumar, Greenside & Kundaje (2017), `arXiv:1704.02685` — 新版 DeepLIFT（含逼近 Shapley 值的改进及 MNIST CNN 模型，提出 max pooling 开放问题）。
     - `[8]` Shrikumar et al. (2016), `arXiv:1605.01713` — 初版 DeepLIFT（Orig. DeepLIFT）。
     - `[9]` Štrumbelj & Kononenko (2014), *Knowledge and Information Systems* 41.3, pp. 647–665 — 提出 Shapley sampling values 并给出线性模型独立特征公式。
     - `[10]` Young (1985), *International Journal of Game Theory* 14.2, pp. 65–72 — 证明基于强单调性（一致性）的 Shapley 值唯一性定理。

---

## 4. 边界条件、反例、局限性与常见误区

1. **Deep SHAP 的近似误差来源（仍是近似而非精确 SHAP）**[p.7, L27-L62]：
   - Deep SHAP 虽消除了 DeepLIFT 在单个非线性组件上的启发式线性化，但整体仍依赖两项强近似：(1) 输入特征独立假设（Eq. 11）；(2) 通过链式法则将局部组件线性化乘子跨层相乘（Eq. 15–16），对于跨多层深度交互的高度非线性复合函数，链式线性组合并不等于整网的精确 Shapley 值。
2. **Kernel SHAP 正则化与稀疏性的双刃剑**[p.8, L75-L76, L94-L95]：
   - Figure 3 表明 Kernel SHAP 在高维稀疏模型（100 维中仅 3 维有效）中借助 **debiased lasso**（而非 Theorem 2 原本的 $\Omega(g) = 0$）大幅降低了方差与所需评估次数；但需要注意：引入正则化虽降低有限样本方差，理论上偏离了 Theorem 2 的 $\Omega(g) = 0$ 无偏条件（作者使用“去偏套索 debiased lasso”即是在特征筛选后再做无偏回归以缓解偏差）。
3. **LIME 的反直觉失效机制（Figure 4A 经典反例）**[p.8-9, L107-L114, L131-L135]：
   - 在非单调交互模型（如病症评分：单症状 5 分，双症状 2 分，无症状 0 分）中，LIME 仅在当前点 $(1,1)$ 附近施加高权重扰动（图 2A 显示其核权重高度集中于大基数邻域），因此只“看到”去掉一个症状会让分数从 2 涨到 5 的局部负斜率，从而荒谬地将发烧和咳嗽都归因为强负贡献（约 $-1.15$），完全无视基准 0 分到当前 2 分的整体正增益。这生动揭示了**局部梯度/局部线性近似 ≠ 相对基准的全局公平归因**。
4. **原版 DeepLIFT 在 Max 函数上的归因盲区（Figure 4B 反例）**[p.8-9, L109-L114, L134-L136]：
   - 对 $\max(5, 4, 0) = 5$，原版 DeepLIFT 将全部 5 分归给最大项而给次大项（4 分）归 0；这不仅违背人类直觉（3 与 2 的分配），更会造成当模型改变次大项权重时违背一致性或丢失关键冗余信号。
5. **MNIST 实验的解释目标非完全同口径与采样代价**[p.9, L166-L170]：
   - 作者诚实披露：在 Figure 5 实验中，两个版本的 DeepLIFT 解释的是“预 softmax 线性层的归一化版本”，而 Kernel SHAP 与 LIME 解释的是“模型输出（概率/对数几率）”；且 Kernel SHAP 与 LIME 在单张图像上均消耗了高达 **50,000 次样本评估**，说明模型无关的 Kernel SHAP 在高维图像上计算成本极高（这也解释了为何必须依赖 Deep SHAP 等模型特定算法）[p.9, L166-L169]。
6. **用户研究评估假设的局限性与树模型专用算法的空白**[p.8, L104-L106; p.9, L180-L182]：
   - Section 5.2 显式指出其评估基于“人类在理解模型时的归因众数代表理想解释”这一假设，且受试样本量较小（$n=30$ 与 $n=52$）并仅检验了极简玩具模型；
   - **对树模型课程的特别提示**：本篇 2017 年 NIPS 奠基论文中，对决策树（Figure 3）使用的仍是模型无关的 **Kernel SHAP**，**尚未提出 TreeSHAP**！作者在 Section 6 明确将“开发更少假设、更快的模型特定估计方法”列为未来工作，正是后续 Lundberg et al. (2018/2020) TreeSHAP 的直接起点 [p.8, L75-L80; p.9, L180-L181]。
7. **原文印刷细节**：p.8 L92 处存在拼写笔误 `Kernal SHAP`（应为 `Kernel SHAP`）；p.7 Eq. (13) 分子 $\phi_i(f_3, x)$ 下标应为 $j$。

---

## 5. 原文位置锚点索引

| 原文页码 | 抽取文本行号 | 对应章节 / 核心内容 |
| :--- | :--- | :--- |
| `[p.7]` | `L4-L63` | Figure 2A（$2^{15}$ 子集上 Shapley kernel 与 LIME cosine / $L_2$ 核权重曲线对比）与 Figure 2B（Deep SHAP 组合网络反向传播图）；Section 4.2 续：Max SHAP（$O(M^2)$ 复杂度）与 Deep SHAP（Eq. 13–16 乘子、链式法则与线性近似） |
| `[p.8]` | `L66-L120` | Figure 3（稠密 10 特征与稀疏 3/100 特征决策树上 Kernel SHAP、Shapley sampling、LIME 的 200 次重复样本效率对比）；Section 5 总览、5.1 计算效率、5.2 人类直觉一致性（AMT 实验设计）、5.3 类别差异解释开篇 |
| `[p.9]` | `L122-L183` | Figure 4（$n=30$ 病症评分与 $n=52$ 三人最大值分利用户研究柱状图）；Figure 5（MNIST CNN 解释 `8`→`3` 掩码 20% 像素的热图与 20 图 log-odds 变化箱线图）；Section 5.3 实验配置（50k 样本、单像素 LIME）；Section 6 Conclusion 与未来三方向 |
| `[p.10]` | `L186-L226` | Acknowledgements（5 项基金资助与 Ribeiro/Štrumbelj/Shrikumar/Zick 等致谢）；References `[1]`–`[10]` 全部 10 篇参考文献完整书目 |
