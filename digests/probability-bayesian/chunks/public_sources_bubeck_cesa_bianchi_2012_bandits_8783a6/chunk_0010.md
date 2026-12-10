# 精读笔记：Bubeck & Cesa-Bianchi (2012)《Regret Analysis of Stochastic and Nonstochastic Multi-armed Bandit Problems》第 7.1–7.7 章与参考文献前半（变体全览，[p.109-119]）

> 对应分块：`public_sources_bubeck_cesa_bianchi_2012_bandits_8783a6/chunk_0010`（PDF `p.109-119` / 原论文第 106–116 页）

## 1. 本块核心论点与完整逻辑链

本块是全综述正文的终章收尾（7.1 节后半至 7.7 节总结与参考文献 A–B），系统剖析了“标准累积收益最大化”之外的六大现代前沿变体，指出**不同目标函数会导出截然不同甚至彼此冲突的最优算法**。

1. **突变断点、睡眠臂与不可用时间（7.1 节续，[p.109]）**：
   - **分段平稳/突变点问题（Abrupt Change-points, Garivier & Moulines 2011）**：分布会在少数未知时刻发生突变，最优遗憾为 $\Theta(\sqrt{n})$（与切换遗憾中的 `Exp3.P` 匹配）。作者特别提醒：**虽然看起来与 Restless Bandits 相似，但它绝不能建模为 MDP**（因为状态演化不服从固定马尔可夫转移律）。
   - **睡眠老虎机（Sleeping Bandits）**：每轮可用臂集合动态变化（如新闻/广告上下架），甚至拉动某臂会令其进入随机冷却不可用时间。
2. **纯探索问题（Pure Exploration / Best Arm Identification，7.2 节，[p.109-111]）**：
   - 目标不再是过程累计收益，而是在 $n$ 轮预算结束后输出唯一推荐臂 $J_n$ 并最小化**简单遗憾（Simple Regret）$r_n = \mu^* - \mathbb{E}[\mu_{J_n}]$**。
   - **根本不可兼得定理（Bubeck et al. 2009a）**：任何算法都受制于基本权衡 **$r_n \ge \exp(-C \bar{R}_n)$**！这意味着**把累计伪遗憾 $\bar{R}_n$ 压到最小的 UCB（$O(\ln n)$）恰恰会把简单遗憾卡死在缓慢的多项式衰减 $O(n^{-c})$**，反而不利于纯探索！
   - **纯探索专用算法**：固定预算下采用 **SR（Successive Rejects, Audibert et al. 2010）** 分 $K-1$ 阶段均匀采样逐轮淘汰最差臂，使 $r_n$ 实现指数衰减 $\exp\!\left(-c\frac{n}{H\ln K}\right)$（其中 $H=\sum_{i\neq i^*}\Delta_i^{-2}$ 刻画识别难度）；PAC 固定置信度下采用 **Successive Elimination（Even-Dar et al. 2002）** 在置信区间分离时立即剔除劣臂，样本复杂度 $\tilde{O}(H\ln(K/\Delta))$。此外，若目标是**均匀精确估计所有臂均值**（$\sum (\mu_i-\hat{\mu}_i)^2$），最优策略是按臂**方差比例**分配样本，利用 UCB 估计未知方差可得 $O(n^{-3/2})$ 额外损失。
3. **决斗老虎机（Dueling Bandits，7.3 节，[p.111]）**：
   - 搜索引擎排序中无法观察绝对点击分，每轮只能同时展示一对动作 $(I_t, J_t)$ 并观测谁胜出（概率 $\frac{1}{2}+\Delta_{i,j}$），在强随机传递性假设下最优遗憾为 $O(\frac{K}{\Delta}\log n)$。
4. **概率专家发现、无穷臂与诚实竞价（7.4–7.6 节，[p.111-113]）**：
   - **不重复发现（7.4）**：重复发现同一宝藏不加分，因此“好臂会耗尽”，结合 Good-Turing 缺失质量估计与乐观原则给出非线性落后遗憾界；
   - **多臂/无穷多臂（Many-armed Bandits, 7.5）**：抽新臂成为 $\varepsilon$-最优的概率为 $\varepsilon^\beta$，需在“探索已知臂”与“开辟新臂”间权衡，达成 $O(n^{\max(1/2,\ \beta/(1+\beta))})$；
   - **机制设计交叉：诚实老虎机（Truthful Bandits, 7.6）**：广告点击出价 $b_i$ 可能低于私有真实估值 $v_i$，要激励广告主如实报价（$b_i=v_i$）必须把激励相容约束嵌入探索分配，常迫使探索与利用显式分离并改变遗憾阶。
5. **总结展望（7.7 节，[p.113-114]）**：
   - 提及 MCTS/UCT 在围棋中的实践成功与 Coquelin & Munos (2007) 指出 UCT 在最坏树结构上的理论缺陷，以及暗池流动性管理、信道接入与电力系统安全等新兴方向。

## 2. 涉及的全部数学公式、符号定义与成立前提/假设

| 公式 / 定理名称 | 数学表达式 | 符号定义 | 成立前提 / 假设 | 来源锚点 |
| :--- | :--- | :--- | :--- | :--- |
| 简单遗憾与累计遗憾根本权衡（7.2 节） | $r_n = \mu^* - \mathbb{E}[\mu_{J_n}] \ge \exp(-C \bar{R}_n)$ | $r_n$ 为终局推荐误差（simple regret），$\bar{R}_n$ 为累计伪遗憾，$C>0$ 依赖分布 | 适用于任意随机多臂老虎机算法：低 $\bar{R}_n$（$O(\ln n)$）必然阻塞快速降低 $r_n$ | `[p.109]` |
| `Successive Rejects (SR)` 简单遗憾界 | $r_n = O\!\left(\exp\!\left(-c\frac{n}{H\ln K}\right)\right),\quad H=\sum_{i\neq i^*}\frac{1}{\Delta_i^2}$ | $H$ 为问题复杂度指标，$n$ 为固定总预算 | 固定预算纯探索设置（$n$ 预先已知），分为 $K-1$ 阶段逐步淘汰 | `[p.110]` |
| PAC 连续消除（Successive Elimination）样本复杂度 | $\text{Sample Complexity} = O\!\left(H\ln\frac{K}{\Delta}\right)$（或含 $\ln(1/\delta)$） | 找到概率 $\ge 1-\delta$ 的 $\varepsilon$-最优臂所需总拉动次数 | $(\varepsilon,\delta)$-PAC 模型，置信区间不交即剔除 | `[p.110]` |
| 决斗老虎机最优遗憾（7.3 节） | $\mathbb{E}\sum_{t=1}^n(\Delta_{i^*, I_t}+\Delta_{i^*, J_t}) = O\!\left(\frac{K}{\Delta}\log n\right)$ | $\Delta=\min_{i\neq j}\Delta_{i,j}$，对比概率 $\frac{1}{2}+\Delta_{i,j}$ | 存在全序 $\succ$ 且满足强随机传递性 $\Delta_{i,j}+\Delta_{j,k}\ge\Delta_{i,k}\ge\max(\Delta_{i,j},\Delta_{j,k})$ | `[p.111]` |
| 无穷多臂（Many-armed）遗憾界（7.5 节） | $\bar{R}_n = O\!\left(n^{\max\left(\frac{1}{2},\ \frac{\beta}{1+\beta}\right)}\right)$ | 新抽臂落在 $\varepsilon$-最优区间概率 $\asymp \varepsilon^\beta\ (\beta>0)$ | 随机抽臂分布尾部参数 $\beta$ 已知（$\beta\le 1$ 时保持 $\sqrt{n}$，$\beta>1$ 时恶化至 $n^{\beta/(1+\beta)}$） | `[p.112-113]` |

## 3. 关键图表、实证/数值案例与具体数字

- **A/B 测试 vs 在线广告投放的算法选型分界（7.2 节，[p.109-110]）**：
  - 网站上线期间（只关心边上线边赚钱 $\bar{R}_n$）：必须用 `UCB` / `Thompson Sampling`（累计遗憾 $O(\ln n)$，但最后推荐最差劲时出错概率仍多项式衰减）；
  - 药物临床二期筛选或固定预算 A/B 实验（只关心实验结束选出唯一真药 $r_n$）：必须用 `SR` 或 `Successive Elimination`（几乎把预算均匀耗在难区分的候选上，使得最终误选概率按 $\exp(-cn/(H\ln K))$ 指数归零，尽管过程中“累计遗憾”很大）。
- **UCT 在最坏博弈树上的反例警示（7.7 节，[p.114]）**：Coquelin & Munos (2007) 发现虽然 UCT（在博弈树每层套 UCB）在围棋 MoGo 中大放异彩，但在特定深度的陷阱树结构上可能需要**超指数级**样本才能逃出局部次优分支。

## 4. 边界条件、反例、局限性与常见误区

1. **常见误区一：拿 UCB 去跑固定预算 A/B 测试“选冠军”（7.2 节，[p.109-110]）**：这是工业界最常犯的错！`UCB` 为了保住过程累计收益，过早把绝大多数流量倾斜给了当前领先的臂，导致次优臂采样只维持在 $O(\ln n)$ 级别；由 $r_n \ge \exp(-C\bar{R}_n)$，一旦开局碰巧逆风，最后选错冠军的概率只能按多项式 $n^{-c}$ 缓慢降低，远不如专门均分/淘汰式的 `SR` 指数收敛快。
2. **常见误区二：把“突变分布问题”当成“平稳 MDP”求解（7.1 节，[p.109]）**：面对突然改朝换代的非平稳环境（change-points），状态并没有固定转移概率矩阵，只能用滑动窗口/遗忘机制或对抗算法 `Exp3.P` / `Exp3.S`。
3. **常见误区三：将单机最优的 UCB 直接用于付费竞价广告（Truthful Bandits，7.6 节，[p.113]）**：如果出价 $b_i$ 影响广告排序与扣费，而算法又用出价混合探索，理性广告主会策略性压低报价（shade bids）操控算法，打破诚实性与收益最大化假设。

## 5. 精确原文位置锚点

- `[p.109]`（原论文 p.106）：Section 7.1 续（非平稳突变断点问题 vs Restless Bandits、Sleeping Bandits）。
- `[p.109-111]`（原论文 p.106-108）：Section 7.2 纯探索问题（$r_n\ge\exp(-C\bar{R}_n)$、`Successive Rejects`、$(\varepsilon,\delta)$-PAC `Successive Elimination`、方差最优臂均值估计）。
- `[p.111-114]`（原论文 p.108-111）：Section 7.3–7.7（Dueling Bandits、Good-Turing 发现、无穷多臂、Truthful Bandits 机制设计及 UCT 缺陷与总结）。
- `[p.115-119]`（原论文 p.112-116）：致谢（感谢 Alexandrs Slivkins 审稿等）与参考文献第一部分（Abbasi-Yadkori 至 Beygelzimer）。
