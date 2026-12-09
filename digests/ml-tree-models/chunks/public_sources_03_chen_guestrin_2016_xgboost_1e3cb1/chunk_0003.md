# 精读笔记：XGBoost: A Scalable Tree Boosting System — `chunk_0003` (3/4)

- **文献来源**：Tianqi Chen & Carlos Guestrin (University of Washington), *XGBoost: A Scalable Tree Boosting System*, KDD ’16 / arXiv:1603.02754v3 [cs.LG], 10 Jun 2016
- **文档标识**：`doc_id=public_sources_03_chen_guestrin_2016_xgboost_1e3cb1`
- **分块位置锚点**：`p.9-12`（提取文本 `L1-L724`，覆盖 §6.4 结论、§6.5 Out-of-core、§6.6 Distributed、§7 Conclusion、§8 References 及 Appendix A.1–A.4 前半部分）

---

## 1. 本块核心论点与完整逻辑链

本块分为两大核心部分：前半部分（`p.9-10`）通过**单机核外与分布式 17 亿样本实验**验证系统全栈协同设计的真实扩展性并收束全文与参考文献；后半部分（`p.11-12`）进入论文最硬核的理论附录，从零形式化构建**带严格误差界的加权分位数草图（Weighted Quantile Sketch）**数据结构的定义、扩展性质、初始化、合并（Merge）定理与查询函数（Query Function）：

1. **端到端系统压测：单机核外与分布式扩展（§6.4 续–§6.6, `[p.9-10, L4-L170]`）**：
   - **排序任务复盘（§6.4 续）**：XGBoost 即便运行精确贪心也显著快于仅支持近似的 pGBRT；且在 Yahoo! LTRC 上启用列采样既减耗时又提 NDCG@10（防过拟合效应）`[p.9, L37-L45]`。
   - **单机核外实验（§6.5, `Fig. 11`）**：核心方法论强调——**真正的核外实验必须用足够大的数据集打穿操作系统文件缓存（system file cache）**，否则测的仍是内存速度`[p.9, L55-L58]`。在单台 AWS `c3.8xlarge`（60 GB RAM）上，400M 样本后系统耗尽文件缓存进入真实磁盘 I/O 阶段；基础核外法在 200M 即耗尽磁盘空间，而“块压缩（3x 提速）+ 双盘分片（再 2x 提速）”不仅平滑渡过文件缓存耗尽拐点、之后呈线性扩展，更在**单机上完成了全部 17 亿条 Criteo 样本**的训练`[p.9, L22-L36, L48-L62]`。
   - **分布式实验（§6.6, `Fig. 12–13`）**：在 32 节点 EC2 YARN 集群（直接读 S3 省去 HDFS 持久存储成本）上对比两大工业级内存计算框架 Spark MLLib 与 H2O。Spark 与 H2O 均受限于纯内存架构，仅能处理部分子集（Spark 内存耗尽后急剧变慢，H2O 数据加载极慢拖垮端到端耗时）；XGBoost 不仅单轮速度远超二者，还能在内存不足时**平滑切换至核外模式跑通全量 17 亿样本**`[p.9, L64-L140]`。进一步在 4–32 节点上测试强扩展性，因机器增多带来更多聚合文件缓存，呈现**略微超线性（slightly super-linear）**加速，且**最少仅需 4 台机器**即可处理全量 17 亿样本`[p.9-10, L140-L170]`。

2. **总结与知识谱系（§7–§8, `[p.10, L171-L283]`）**：
   - 总结强调：稀疏感知、加权分位数草图、缓存访存模式、数据压缩与磁盘分片构成了可扩展树提升系统的核心要素，且这些系统经验可迁移至其他机器学习系统`[p.10, L173-L185]`。§8 列出 25 篇核心参考文献，涵盖 Boosting 理论、排序与 CTR 工业实践、并行树系统、数据库分位数草图及主流机器学习库`[p.10, L195-L283]`。

3. **加权分位数草图理论框架（Appendix A, `[p.11-12, L285-L724]`）**：
   - **问题归约与模块化目标**：经典 GK 算法`[14]`与 Zhang-Wang 流式/分布式框架`[24]`只需底层分位数摘要（quantile summary）提供两项原语：
     1. **Merge**：合并误差为 $\epsilon_1, \epsilon_2$ 的两份摘要，得到误差至多 $\max(\epsilon_1, \epsilon_2)$ 的摘要；
     2. **Prune**：将摘要压缩至至多 $b+1$ 个元素，误差由 $\epsilon$ 变为 $\epsilon + \frac{1}{b}$`[p.11, L291-L306]`。
     作者的目标是构造支持**任意非负权重**的摘要结构并证明其满足**完全相同的 Merge 与 Prune 误差界**，从而直接无缝嵌入所有既有 GK 分布式/流式框架`[p.11, L307-L315]`。
   - **核心设计哲学——有限支撑定义 + 零额外空间的全域保守延拓（§A.1）**：
     - 区分严格小于秩 $r_D^-(y)$、小于等于秩 $r_D^+(y)$ 与单点重复权重 $\omega_D(y)$（显式容许相同位置 $x$ 出现多次的多重集）`[p.11, L318-L356]`。
     - 摘要仅存储 $k$ 个关键点 $S$ 及其三元组估计 $(\tilde{r}_D^-, \tilde{r}_D^+, \tilde{\omega}_D)$（共 $4k$ 个记录），满足下界保守（$\tilde{r}^- \le r^-, \tilde{\omega} \le \omega$）、上界保守（$\tilde{r}^+ \ge r^+$）、端点精确与单调相容约束（Def. A.1）`[p.11, L361-L403]`。
     - 通过 Def. A.2 将三个函数无额外内存开销地延拓到全域 $\mathcal{X}$；**Lemma A.1** 证明该延拓保持全部不等式约束，**Lemma A.2** 证明全域 $\epsilon$-近似（Def. A.3）**当且仅当**在 $S$ 的点上（Eq. 22）及相邻点间隙（Eq. 23）成立——把无限全域验证归约为有限点集检验`[p.11-12, L404-L533]`。
   - **初始化与合并定理（§A.2–§A.3）**：小数据集取全部点与精确秩构成 0-近似初始摘要（§A.2）`[p.12, L535-L554]`；合并时取并集 $S = S_1 \cup S_2$ 并借助全域延拓做逐点相加，**Lemma A.3** 证明延拓函数本身亦满足全域可加性，由此一步推出 **Theorem A.1**（合并误差界 $\max(\epsilon_1, \epsilon_2)$）`[p.12, L556-L663]`。
   - **剪枝前置——查询函数 $g(Q, d)$ 与定位误差引理（§A.4 前半）**：为构造 Prune，先定义 Algorithm 4 查询函数 $g(Q, d)$ 返回秩接近目标 $d$ 的代表点 $x^*$，并提出 **Lemma A.4**（双侧 $\frac{\epsilon}{2}\omega(D)$ 误差界），本块完成 $x^*=x_1$ 与 $x^*=x_k$ 两种边界情况证明（一般情况续见 `chunk_0004`）`[p.12, L619-L724]`。

---

## 2. 数学公式、符号定义与成立前提/假设

### 2.1 加权多重集与精确秩函数（§A.1, `[p.11, L318-L356]`）
- **输入多重集（multiset）**：$D = \{(x_1, w_1), (x_2, w_2), \dots, (x_n, w_n)\}$，前提：$w_i \in [0, +\infty)$（非负权重），$x_i \in \mathcal{X}$ 且 $\mathcal{X}$ 上定义了全序关系 $<$（允许多个记录具有完全相同的 $x$ 与 $w$）。
- **Eq. (10)–(13) 精确秩与权重函数**：
  $$r_D^-(y) = \sum_{(x,w)\in D,\, x < y} w \quad (10), \qquad r_D^+(y) = \sum_{(x,w)\in D,\, x \le y} w \quad (11)$$
  $$\omega_D(y) = r_D^+(y) - r_D^-(y) = \sum_{(x,w)\in D,\, x = y} w \quad (12), \qquad \omega(D) = \sum_{(x,w)\in D} w \quad (13)$$

### 2.2 加权分位数摘要、全域延拓与 $\epsilon$-近似（Def. A.1–A.3, Lemma A.1–A.2, `[p.11-12, L361-L523]`）
- **Definition A.1（Quantile Summary of Weighted Data）**：四元组 $Q(D) = (S, \tilde{r}_D^+, \tilde{r}_D^-, \tilde{\omega}_D)$，其中 $S = \{x_1, \dots, x_k\} \subseteq \{x \mid (x,w)\in D\}$，占用 **$4k$ 个记录**存储空间，满足：
  1. 严格递增且含极值：$x_1 < x_2 < \dots < x_k$，且 $x_1 = \min_{(x,w)\in D} x,\; x_k = \max_{(x,w)\in D} x$；
  2. **Eq. (14) 上下界约束**（$i \in \{1, k\}$ 时全部取等号）：
     $$\tilde{r}_D^-(x_i) \le r_D^-(x_i), \qquad \tilde{r}_D^+(x_i) \ge r_D^+(x_i), \qquad \tilde{\omega}_D(x_i) \le \omega_D(x_i)$$
  3. **Eq. (15) 相邻单调相容约束**：
     $$\tilde{r}_D^-(x_i) + \tilde{\omega}_D(x_i) \le \tilde{r}_D^-(x_{i+1}), \qquad \tilde{r}_D^+(x_i) \le \tilde{r}_D^+(x_{i+1}) - \tilde{\omega}_D(x_{i+1})$$
- **Definition A.2（Extension of Function Domains 到 $\mathcal{X} \to [0,+\infty)$）**：
  - **Eq. (16)** ($y < x_1$)：$\tilde{r}_D^-(y) = 0,\; \tilde{r}_D^+(y) = 0,\; \tilde{\omega}_D(y) = 0$。
  - **Eq. (17)** ($y > x_k$)：$\tilde{r}_D^-(y) = \tilde{r}_D^+(x_k),\; \tilde{r}_D^+(y) = \tilde{r}_D^+(x_k),\; \tilde{\omega}_D(y) = 0$。
  - **Eq. (18)** ($y \in (x_i, x_{i+1})$)：
    $$\tilde{r}_D^-(y) = \tilde{r}_D^-(x_i) + \tilde{\omega}_D(x_i), \qquad \tilde{r}_D^+(y) = \tilde{r}_D^+(x_{i+1}) - \tilde{\omega}_D(x_{i+1}), \qquad \tilde{\omega}_D(y) = 0$$
- **Lemma A.1（Eq. 19–20 全域保序与保守界）**：对任意 $y \in \mathcal{X}$ 及任意 $y < x$，延拓后仍满足
  $$\tilde{r}_D^-(y) \le r_D^-(y),\; \tilde{r}_D^+(y) \ge r_D^+(y),\; \tilde{\omega}_D(y) \le \omega_D(y) \quad (19)$$
  $$\tilde{r}_D^-(y) + \tilde{\omega}_D(y) \le \tilde{r}_D^-(x),\; \tilde{r}_D^+(y) \le \tilde{r}_D^+(x) - \tilde{\omega}_D(x) \quad (20)$$
- **Definition A.3（Eq. 21, $\epsilon$-Approximate Quantile Summary）**：对任意 $y \in \mathcal{X}$，
  $$\tilde{r}_D^+(y) - \tilde{r}_D^-(y) - \tilde{\omega}_D(y) \le \epsilon \omega(D)$$
  - 几何/估计意义：因 $r_D^-(y) \in [\tilde{r}_D^-(y),\; \tilde{r}_D^+(y) - \tilde{\omega}_D(y)]$ 且 $r_D^+(y) \in [\tilde{r}_D^-(y) + \tilde{\omega}_D(y),\; \tilde{r}_D^+(y)]$，两个真值所在区间宽度均为 $\tilde{r}_D^+(y) - \tilde{r}_D^-(y) - \tilde{\omega}_D(y)$，故 $r^+(y), r^-(y)$ 的估计误差至多为 $\epsilon \omega(D)$`[p.11, L493-L500]`。
- **Lemma A.2（Eq. 22–23 充要条件）**：$Q(D)$ 是 $\epsilon$-近似摘要 **当且仅当** 对所有 $x_i \in S$ 与相邻对 $(x_i, x_{i+1})$ 成立：
  $$\tilde{r}_D^+(x_i) - \tilde{r}_D^-(x_i) - \tilde{\omega}_D(x_i) \le \epsilon \omega(D) \quad (22)$$
  $$\tilde{r}_D^+(x_{i+1}) - \tilde{r}_D^-(x_i) - \tilde{\omega}_D(x_{i+1}) - \tilde{\omega}_D(x_i) \le \epsilon \omega(D) \quad (23)$$
  - **原文笔误勘误**：`[p.12, L520]` 证明行误印为 `[\tilde{r}_D^+(x_i) + \tilde{\omega}_D(x_i)]`，依据 Eq. (18) 应为 `[\tilde{r}_D^-(x_i) + \tilde{\omega}_D(x_i)]`。

### 2.3 初始化、合并操作与查询函数（§A.2–§A.4, `[p.12, L535-L724]`）
- **Eq. (24) 初始 0-近似摘要**：$S = \{x \mid (x,w)\in D\}$，令 $\tilde{r}_D^+(x) = r_D^+(x),\; \tilde{r}_D^-(x) = r_D^-(x),\; \tilde{\omega}_D(x) = \omega_D(x)$。
- **Eq. (25)–(29) Merge 操作**：对两数据集 $D_1, D_2$ 及其多重集并 $D = D_1 \cup D_2$（注：`[p.12, L562-L563]` 原文将 $Q(D_2)$ 中的 $\tilde{r}_{D_2}^+$ 误印为 $\tilde{r}_{D_1}^+$），令 $S = S_1 \cup S_2$（有序排列），对每个 $x_i \in S$ 用右侧延拓函数定义：
  $$\tilde{r}_D^-(x_i) = \tilde{r}_{D_1}^-(x_i) + \tilde{r}_{D_2}^-(x_i) \; (26),\quad \tilde{r}_D^+(x_i) = \tilde{r}_{D_1}^+(x_i) + \tilde{r}_{D_2}^+(x_i) \; (27),\quad \tilde{\omega}_D(x_i) = \tilde{\omega}_{D_1}(x_i) + \tilde{\omega}_{D_2}(x_i) \; (28)$$
- **Lemma A.3（Eq. 30–32）**：合并后延拓至全域 $\mathcal{X}$ 仍对任意 $y \in \mathcal{X}$ 满足 $\tilde{r}_D^-(y) = \tilde{r}_{D_1}^-(y) + \tilde{r}_{D_2}^-(y)$、$\tilde{r}_D^+(y) = \tilde{r}_{D_1}^+(y) + \tilde{r}_{D_2}^+(y)$、$\tilde{\omega}_D(y) = \tilde{\omega}_{D_1}(y) + \tilde{\omega}_{D_2}(y)$。
- **Theorem A.1（Merge 误差界）**：若 $Q(D_1)$ 为 $\epsilon_1$-近似、$Q(D_2)$ 为 $\epsilon_2$-近似，则合并摘要 $Q(D_1 \cup D_2)$ 为 **$\max(\epsilon_1, \epsilon_2)$-近似**：
  $$\tilde{r}_D^+(y) - \tilde{r}_D^-(y) - \tilde{\omega}_D(y) \le \epsilon_1 \omega(D_1) + \epsilon_2 \omega(D_2) \le \max(\epsilon_1, \epsilon_2)\,\omega(D_1 \cup D_2)$$
  - **隐含前提**：$D_1 \cup D_2$ 为**多重集不交并**（使 $\omega(D_1 \cup D_2) = \omega(D_1) + \omega(D_2)$）。
- **Algorithm 4：Query Function $g(Q, d)$**`[p.12, L619-L647]`：输入 $0 \le d \le \omega(D)$ 与 $Q(D)$：
  1. 若 $d < \frac{1}{2}[\tilde{r}_D^-(x_1) + \tilde{r}_D^+(x_1)]$，返回 $x_1$；
  2. 若 $d \ge \frac{1}{2}[\tilde{r}_D^-(x_k) + \tilde{r}_D^+(x_k)]$，返回 $x_k$；
  3. 否则找 $i$ 满足 $\frac{1}{2}[\tilde{r}_D^-(x_i) + \tilde{r}_D^+(x_i)] \le d < \frac{1}{2}[\tilde{r}_D^-(x_{i+1}) + \tilde{r}_D^+(x_{i+1})]$；
  4. 若 $2d < \tilde{r}_D^-(x_i) + \tilde{\omega}_D(x_i) + \tilde{r}_D^+(x_{i+1}) - \tilde{\omega}_D(x_{i+1})$ 返回 $x_i$，否则返回 $x_{i+1}$。
- **Lemma A.4（Eq. 33 查询误差界）**：对 $\epsilon$-近似摘要 $Q(D)$，$x^* = g(Q, d)$ 满足
  $$d \ge \tilde{r}_D^+(x^*) - \tilde{\omega}_D(x^*) - \frac{\epsilon}{2}\omega(D), \qquad d \le \tilde{r}_D^-(x^*) + \tilde{\omega}_D(x^*) + \frac{\epsilon}{2}\omega(D)$$
  - 本块已完成边界情形 1（$x^*=x_1$，注：`[p.12, L703]` 将 $\tilde{\omega}_D(x_1)$ 误印为 $\tilde{\omega}_D^+(x_1)$）与情形 2（$x^*=x_k$）的证明`[p.12, L682-L724]`。

---

## 3. 关键图表、实证数据、历史案例与具体数字

1. **Figure 11：单机核外计算在 Criteo 不同子集上的扩展对比（`[p.9, L4-L36, L48-L62]`）**：
   - 硬件：**单台 AWS `c3.8xlarge`**（32 vcores、两块 320 GB SSD、60 GB RAM）。
   - 横轴：训练样本数（128M–2048M，对数轴）；纵轴：单棵树耗时（128s–4096s，对数轴）。
   - 实证数据：
     - `Basic algorithm`：最多只能处理 **200M** 样本（耗时约 ~1500s/tree），更大规模因**磁盘空间不足（out of disk space）**而失败（图中缺失数据点）。
     - `Block compression`：提速 **3x**（200M 约 ~280s，400M 约 ~1100s，~800M 约 ~2700s，之后亦受磁盘空间所限）。
     - `Compression + shard`（双 SSD 分片）：再提速 **2x**（较基础版累计 ~6x；200M ~160s，400M ~550s，800M ~1200s，**1.7B 约 ~2600–3500s/tree**），成功在单机完成 **17 亿样本**。
     - **关键转折点**：从 **400M 样本**起耗尽系统文件缓存（图中竖直虚线标注）；压缩+分片方案跨越拐点时减速更平缓，之后呈清晰线性扩展。

2. **Figure 12：32 节点 EC2 分布式系统端到端与单轮对比（`[p.9, L65-L140]`）**：
   - 集群：**32 台 AWS EC2 `m3.2xlarge`** YARN 集群（每台 8 vcores、30 GB RAM、两块 80 GB 本地 SSD，集群总内存 960 GB），数据存 **AWS S3**，运行 10 轮迭代。
   - **单轮耗时（不含加载，Fig. 12(b)）**：XGBoost 比 Spark MLLib 快 **>10x**（200M 时 XGBoost ~11s vs Spark ~150s），比 H2O 优化版快 **2.2x**（H2O ~25s）；Spark 内存不足时单轮耗时飙升至 ~3000s（约 700M 处）。
   - **端到端总耗时（含加载，Fig. 12(a)）**：H2O 数据加载极慢（200M 即超 ~13,000s，~350M 达 ~18,000s 后无法继续），端到端最慢；Spark 在 200M ~2,200s、~700M 飙至 ~22,000s 后失败；XGBoost 从 200M ~180s 平滑扩展至全量 **1.7B 仅约 ~2,500s**。

3. **Figure 13：XGBoost 在 Criteo 全量 17 亿样本上的多机扩展性（`[p.10, L150-L170]`）**：
   - 机器数：4、8、16、32 台 `m3.2xlarge`。
   - 曲线读数（单轮耗时）：4 机 ~1750s → 8 机 ~800s → 16 机 ~350s → 32 机 ~155s。
   - 呈现**略微超线性扩展（slightly super-linear）**（机器翻 8 倍，耗时下降超 11 倍），原因是增加机器同时线性扩大了聚合操作系统文件缓存容量，大幅减少磁盘读取；且最低仅用 **4 台机器**（总计 120 GB RAM 处理 >1 TB 数据）即可跑通全量 17 亿样本。

4. **Section 8 参考文献谱系摘要（25 篇核心文献，`[p.10, L195-L283]`）**：
   - **Boosting 与树集成奠基**：Friedman, Hastie & Tibshirani (2000, `[12]`, 二阶 LogitBoost 起源)；Friedman (2001 `[10]` GBM、2002 `[11]` 随机梯度提升与 shrinkage)；Friedman & Popescu (2003 `[13]`)；Breiman (2001 `[4]` Random Forests)；Zhang & Johnson (2014 `[25]` RGF)；Ping Li (2010 `[16]` ABC-LogitBoost；2008 `[17]` McRank)。
   - **竞赛、排序与工业应用**：Bekkerman (`[1]` KDDCup 复盘、`[2]` 分布式 ML 专著)；Netflix Prize (2007 `[3]`)；Burges (2010 `[5]` LambdaMART)；Chapelle & Chang (2011 `[6]` Yahoo! LTRC)；Facebook Ads CTR (He et al. 2014 `[15]`)；Chen et al. (ICML’13 `[7]` 功能矩阵分解、AISTATS’15 `[8]` 二阶提升 CRF)。
   - **分布式树与开源基线**：PLANET (Panda et al. VLDB’09 `[19]`)；Ye et al. (CIKM’09 `[23]` 列切分分布式树)；pGBRT (Tyree et al. WWW’11 `[22]`)；LIBLINEAR (`[9]`)；scikit-learn (`[20]`)；R `gbm` (`[21]`)；Apache Spark MLlib (`[18]`)。
   - **分位数草图算法基础**：Greenwald & Khanna (SIGMOD’01 `[14]` GK 算法)；Zhang & Wang (SSDBM’07 `[24]` 流式快速近似分位数)。

5. **致谢与资助记录（`[p.10, L186-L194]`）**：致谢 Tyler B. Johnson, Marco Tulio Ribeiro, Sameer Singh, Arvind Krishnamurthy 及 XGBoost 社区核心贡献者（Tong He, Bing Xu, Michael Benesty, Yuan Tang, Hongliang Liu, Qiang Kou, Nan Zhu）；资助来源包括 ONR (PECASE) N000141010672、NSF IIS 1258741 及 MARCO/DARPA 赞助的 TerraSwarm 研究中心。

---

## 4. 边界条件、反例、局限性与常见误区

1. **核外评测的常见伪实验陷阱：OS 文件缓存污染（`[p.9, L55-L60]`）**：
   - 许多声称支持核外学习的基准测试所用数据量未超过机器 RAM 对应的操作系统 page/file cache，实际上仍在内存中运行。作者通过 `Fig. 11` 明确指出 **400M 样本拐点**：低于 400M 时并非真实核外，只有跨越该阈值耗尽系统文件缓存后，压缩与多盘分片的真实价值（避免性能断崖、保持线性扩展）才会显现。

2. **分布式“超线性加速”的物理边界（`[p.10, L161-L166]`）**：
   - `Fig. 13` 中的略微超线性扩展**并非违背阿姆达尔定律（Amdahl's Law）**，而是因为 4 台机器处于重度磁盘核外受限态，扩增至 32 台后聚合内存从 120 GB 增至 960 GB、系统文件缓存命中率剧增所致。一旦整个数据集完全常驻内存，继续加节点将受限于 Allreduce 通信开销，不再超线性。

3. **单盘空间耗尽与分布式基线 OOM 局限（`[p.9, L24-L28, L121-L138]`）**：
   - 核外计算并不意味着“零存储约束”：未压缩的块在 `c3.8xlarge`（双 320 GB SSD）上仅 200M 样本就耗尽磁盘空间，凸显块压缩不仅提速，更是**存储可行性**的前提。
   - 纯内存框架（Spark MLLib、H2O）在数据超过集群内存时会出现性能雪崩或直接无法运行；而 H2O 虽单轮迭代较快，却在 S3 数据加载阶段耗费巨大时间（`Fig. 12(a)` vs `12(b)`），说明**仅看单轮迭代时间而不看端到端耗时**是分布式评测中的常见误区。

4. **加权分位数草图的数学前提与边界（`[p.11-12, L318-L356, L557-L663]`）**：
   - **权重非负性**：显式要求 $w_i \in [0, +\infty)$（对 XGBoost 而言即要求损失函数凸性保证 $h_i \ge 0$）。若出现负二阶导（非凸损失如某些自定义损失或 Tukey biweight），秩函数 $r_D^-, r_D^+$ 将丧失单调性，Lemma A.1 与 Theorem A.1 全部失效！
   - **总权为零退化**：当某节点所有样本权重 $\omega(D) = 0$ 时，归一化分位数无意义；且在 Lemma A.4 情形 2（`[p.12, L721]`）中写为严格不等式 $d < \omega(D) + \frac{\epsilon}{2}\omega(D)$，仅在 $\epsilon \omega(D) > 0$ 时严格成立（当 $\epsilon = 0$ 且 $d = \omega(D)$ 时应为弱不等式 $\le$，与 Eq. (33) 一致）。
   - **合并操作要求样本不交并**：Theorem A.1 的证明依赖 $\omega(D_1 \cup D_2) = \omega(D_1) + \omega(D_2)$，若同一数据分片被重复合并（如容错重传未去重），多重集权重会被错误加倍。
   - **原文排版笔误清单**：`[p.12, L520]` $\tilde{r}_D^+(x_i)$ 应为 $\tilde{r}_D^-(x_i)$；`[p.12, L562-L563]` $Q(D_2)$ 内 $\tilde{r}_{D_1}^+$ 应为 $\tilde{r}_{D_2}^+$；`[p.12, L703]` $\tilde{\omega}_D^+(x_1)$ 应为 $\tilde{\omega}_D(x_1)$；`[p.12, L719-L720]` 情形 2 下界证明停在 $\tilde{r}_D^+(x_k) - \frac{1}{2}\tilde{\omega}_D(x_k)$，需再补一步利用 $\tilde{\omega}_D(x_k) \ge 0$ 与 $\frac{\epsilon}{2}\omega(D) \ge 0$ 才得 $\ge \tilde{r}_D^+(x_k) - \tilde{\omega}_D(x_k) - \frac{\epsilon}{2}\omega(D)$。

---

## 5. 原文位置锚点索引

| 原文位置 | 章节 / 元素 | 核心内容摘要 |
| :--- | :--- | :--- |
| `[p.9, L4-L36, L46-L62]` | §6.5 Out-of-core & Fig. 11 | 单机 `c3.8xlarge` 跑 1.7B Criteo：压缩 3x、双盘分片再 2x、400M 文件缓存耗尽拐点 |
| `[p.9, L37-L45]` | §6.4 续 | Yahoo! LTRC 上精确贪心胜过近似 pGBRT，列采样提速且防过拟合涨点 |
| `[p.9-10, L63-L170]` | §6.6 Distributed & Fig. 12–13 | 32 机 EC2 对比 Spark（>10x）与 H2O（2.2x 单轮，H2O 加载慢）；4–32 机略超线性扩展 |
| `[p.10, L171-L194]` | §7 Conclusion & Ack | 全文方法论总结、社区贡献者与项目资助致谢 |
| `[p.10, L195-L283]` | §8 References | 全部 25 篇核心参考文献（Boosting/排序/系统/分位数草图） |
| `[p.11, L285-L482]` | Appendix A & §A.1（前半） | GK 框架背景、Eq. (10)–(20)、Def. A.1–A.2、Lemma A.1 全域保守延拓 |
| `[p.11-12, L483-L554]` | §A.1（后半）& §A.2 | Def. A.3 ($\epsilon$-近似 Eq. 21)、Lemma A.2（Eq. 22–23 充要条件）、初始 0-近似构造 Eq. (24) |
| `[p.12, L555-L663]` | §A.3 Merge Operation | Eq. (25)–(32)、Lemma A.3 全域可加性、Theorem A.1（$\max(\epsilon_1, \epsilon_2)$ 合并界） |
| `[p.12, L619-L647, L664-L724]` | §A.4 Prune（前半）& Alg. 4 | 查询函数 $g(Q, d)$ 伪代码、Lemma A.4（Eq. 33）及边界情形 $x_1, x_k$ 证明 |
