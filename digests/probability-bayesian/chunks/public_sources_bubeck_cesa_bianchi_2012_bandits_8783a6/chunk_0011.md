# 精读笔记：Bubeck & Cesa-Bianchi (2012)《Regret Analysis of Stochastic and Nonstochastic Multi-armed Bandit Problems》参考文献完结篇（B–Z 文献谱系，[p.120-130]）

> 对应分块：`public_sources_bubeck_cesa_bianchi_2012_bandits_8783a6/chunk_0011`（PDF `p.120-130` / 原论文第 117–127 页）

## 1. 本块核心论点与完整逻辑链

本块是 Bubeck & Cesa-Bianchi (2012) 综述的收尾文献汇编（`Beygelzimer 2011b` 至 `Zinkevich 2003`），虽为纯参考文献列表，但它完整映射了从 1933 年至 2012 年跨度近八十年的**多臂老虎机与序贯决策理论演进谱系**，为全课程核对关键原始定理出处、确立算法族边界提供了精确索引。

1. **随机老虎机与贝叶斯桥梁文献群（[p.120-128]）**：
   - **奠基经典**：Thompson (1933) 首创贝叶斯后验抽样；Wald (1947) 序贯分析；Robbins (1952) 正式定义随机多臂老虎机；Gittins (1979) 与 Gittins et al. (2011) 建立马尔可夫动态分配指数。
   - **KL 渐近最优与有限时间突破**：Lai & Robbins (1985) 奠定渐近 $\ln n / \text{kl}$ 下界；Burnetas & Katehakis (1997) 推广至 MDP 一般分布族；Auer et al. (2002a) 给出简洁有限时间 `UCB1`；Audibert et al. (2009) 提出考虑方差的 `UCB-V` 并揭示 anytime 策略的多项式大偏差风险（Salomon & Audibert 2011 证明其不可避免）；Garivier & Cappé (2011)、Maillard et al. (2011)、Cappé et al. (2012) 独立完备 `KL-UCB`；Honda & Takemura (2010) 给出一般有界支撑渐近最优；Kaufmann et al. (2012a, 2012b) 与 Chapelle & Li (2011) 彻底打通 **Thompson Sampling** 的有限时间频率学派最优性与实证优势；Bubeck et al. (2012b) 解决**重尾分布（Heavy-tail）**下无限 MGF 难题。
2. **对抗/非随机、上下文与组合/非线性文献群（[p.120-130]）**：
   - **对抗奠基与去对数优化**：Hannan (1957) 与 Blackwell 奠定无悔博弈；Auer et al. (2002b) 提出 `Exp3` / `Exp3.P` / `Exp4`；Cesa-Bianchi & Lugosi (2006) 形成领域圣经《Prediction, Learning, and Games》；Audibert & Bubeck (2009, 2010) 用 `INF` / `MOSS` 消除多余对数因子并系统求解部分监控；Bubeck & Slivkins (2012) 提出随机对抗双优 `SAO`。
   - **上下文与多分类**：Langford & Zhang (2007) 提出 Epoch-Greedy 奠定随机上下文；Li et al. (2010) 落地 `LinUCB` 于雅虎新闻推荐；Kakade et al. (2008) 提出 `Banditron`；Beygelzimer et al. (2011) 给出 `Exp4.P` 与 `VE`。
   - **线性、组合、凸与非线性优化**：Zinkevich (2003) 提出在线凸规划；Dani et al. (2008a, 2008b) 与 Abernethy et al. (2008) 确定线性老虎机遗憾界；Bubeck et al. (2012a) 引入 John 椭球完成 `Exp2` 最优探索；Flaxman et al. (2005) 与 Agarwal et al. (2010b) 区分单点（$n^{3/4}$）与两点（$n^{1/2}$）非线性反馈；Kleinberg (2004)、Kleinberg et al. (2008)、Bubeck et al. (2011c) 与 Yu & Mannor (2011) 完备度量空间与单峰连续臂理论；Even-Dar et al. (2002, 2006) 与 Audibert et al. (2010) 确立纯探索 PAC 与固定预算最优架构。

## 2. 涉及的全部数学公式、符号定义与成立前提/假设

本分块为参考文献列表，不单独推导新公式，但可梳理关键引用文献所对应的核心定理与前提边界对照：
- **Thompson (1933) & Kaufmann et al. (2012b) [p.126, 129]**：虽然 Thompson Sampling 依赖贝叶斯共轭先验（如 Beta-Bernoulli），其严格有限时间 $O(\ln n)$ 与 KL 最优保证建立在**独立同分布随机奖励假设**上，不适用于对抗序列。
- **Auer et al. (2002a) vs Auer et al. (2002b) [p.118]**：前者（Machine Learning Journal）建立随机 `UCB1`（前提：独立同分布 + 有界支撑 $[0,1]$），后者（SIAM J. Comput.）建立非随机 `Exp3` / `Exp3.P` / `Exp4`（前提：仅需收益有界 $[0,1]$，零分布假设）。
- **Salomon & Audibert (2011) [p.128]**：针对“未知总轮数 $n$ 的 anytime 随机老虎机策略”，证明其遗憾高概率偏差**不可能**实现指数集中，只能是多样式尾部——划定了“未知时间视野”的硬理论边界。

## 3. 关键图表、实证/数值案例与具体数字

- **文献时间跨度统计（[p.120-130]）**：本综述共收录核心参考文献 $100+$ 篇（`chunk_0010` 收录约 20 篇，`chunk_0011` 收录约 90 篇），时间横跨 **1933 年（Thompson）** 至 **2012 年（arXiv 预印本及 COLT/AISTATS 最新进展）**，其中 2008–2012 年爆发式涌现占绝大部分（集中解决了 KL-UCB、Thompson Sampling 理论证明、John 探索线性老虎机、Heavy-tail 鲁棒 UCB 与两点非线性反馈）。
- **代表性工业落地文献指针**：
  - 雅虎新闻点击率推荐实证（`Li et al. 2010`，[p.127]）；
  - Thompson Sampling 大规模实证优越性复现（`Chapelle & Li 2011`，[p.122]）；
  - 计算机围棋 MoGo 与 UCT（`Gelly et al. 2006`、`Kocsis & Szepesvári 2006`，[p.123, 126]）。

## 4. 边界条件、反例、局限性与常见误区

1. **综述截止于 2012 年的时空边界**：2012 年之后多臂老虎机在 Thompson Sampling 高维线性/非线性界、神经网络上下文老虎机、以及无对数间隙的广义在线学习方面有大量新突破（如单点无梯度凸优化后续改善了 $n^{3/4}$ 至更接近 $\sqrt{n}$ 的界），引用本综述“仍为公开问题（open problem）”的表述（如 6.2 节单点凸反馈、2.4.3 节 MOSS/Improved UCB 合一问题、3.4.1 节自适应对手去对数期望界）时，**必须明确标注“截至 Bubeck & Cesa-Bianchi 2012 年综述发表时”**，不可把 2012 年的未决状态误说成永久不可能定理。
2. **避免混淆同名同姓或同团队同年文献**：例如 `Audibert & Bubeck (2009)`（COLT）vs `(2010)`（JMLR）、`Beygelzimer et al. (2011a)` vs `(2011b)`、`Bubeck et al. (2011a, 2011b, 2011c)` 与 `(2012a, 2012b, 2012c)`——在编写课程知识库 `MASTER_KNOWLEDGE_BASE.md` 精确引文时需严格区分具体年份后缀字母。

## 5. 精确原文位置锚点

- `[p.120-121]`（原论文 p.117-118）：参考文献 `Beygelzimer` 至 `Cesa-Bianchi, Mansour & Stoltz`（含 `Bubeck 2012a/2012b`、`Cappé 2012`）。
- `[p.122-125]`（原论文 p.119-122）：参考文献 `Chapelle & Li` 至 `Herbster & Warmuth`（含 `Garivier & Cappé 2011`、`Gittins 1979`、`Hannan 1957`、`Hazan & Kale 2009/2011`）。
- `[p.126-130]`（原论文 p.123-127）：参考文献 `Kaufmann et al. 2012a/2012b` 至 `Zinkevich 2003`（含 `Lai & Robbins 1985`、`Li et al. 2010`、`Robbins 1952`、`Salomon & Audibert 2011`、`Thompson 1933`、`Yue & Joachims 2011`）。
