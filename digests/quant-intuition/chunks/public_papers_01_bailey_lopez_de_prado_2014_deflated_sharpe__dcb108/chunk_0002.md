# 精读笔记：Bailey & López de Prado (2014)《The Deflated Sharpe Ratio》— Chunk 0002（p.8–19）

- **本块范围**：p.8–19（正文核心：DSR 正式定义 Eq. (2)、与 Harvey-Liu 阈值对比、美债拍卖周期数值算例、最优停止规则“秘书问题 / $1/e$ 法则”、全文结论；附录 A.1 期望最大夏普比率证明 Eq. (3)–(6)、附录 A.2 蒙特卡洛实验验证与 Python Snippet 1、附录 A.3 非独立试验的有效独立次数估计 Eq. (7)–(9)；图表 Exhibit 1, 2, 3.1, 3.2）。

---

## 1. 本块核心论点与完整推导逻辑链

本块完成整篇论文的核心数学建构、实战演示与数值/相关性扩展，形成四段式逻辑推进：

### 1.1 从“赢家诅咒”到去通胀夏普比率（DSR）的构造 `[p.8-9]`
1. **赢家诅咒（Winner's Curse）与均值回归（Regression to the Mean）**：由 Eq. (1) 可知，即便某策略类别完全没有投资技能（$E[\{\widehat{SR}_n\}] = 0, V[\{\widehat{SR}_n\}] > 0$），随着独立试验数 $N$ 增加，最优候选的期望最大夏普比率仍单调攀升。投资者从大量候选中挑选最优者必然遭遇“赢家诅咒”，样本外表现向均值收缩（Efron, 2011）。
2. **两大绩效通胀源的叠加**：
   - **通胀源一（短样本与非正态收益）**：概率夏普比率（Probabilistic Sharpe Ratio, PSR；Bailey & López de Prado, 2012a）利用样本长度 $T$ 及收益前四阶矩（均值、标准差、偏度 $\hat{\gamma}_3$、峰度 $\hat{\gamma}_4$），在给定用户设定门槛 $SR^*$ 下计算真实夏普比率高于该门槛的概率（文献脉络：Lo 2002、Mertens 2002、López de Prado & Peijan 2004、Ingersoll et al. 2007）。
   - **通胀源二（多重检验导致的选择偏差）**：当经历 $N$ 次独立试验且试验间夏普比率存在离散方差 $V[\{\widehat{SR}_n\}]$ 时，即使真实 $SR=0$（原假设 $H_0: SR = 0$），被选出的最大 $\widehat{SR}$ 期望也已抬升至 $\widehat{SR}_0 > 0$。
3. **DSR 的统一构造（Eq. 2）**：DSR 本质上是以**多重检验修正后的动态拒绝门槛 $\widehat{SR}_0$** 作为基准的 PSR，即 $\widehat{DSR} \equiv \widehat{PSR}(\widehat{SR}_0)$。标准夏普比率仅依赖 2 个估计量（收益均值与标准差），而 DSR 额外引入 **5 个去通胀变量**：偏度 $\hat{\gamma}_3$、峰度 $\hat{\gamma}_4$、样本长度 $T$、试验夏普比率方差 $V[\{\widehat{SR}_n\}]$ 以及独立试验次数 $N$ `[p.9]`。
4. **与 Harvey & Liu (2014, HL) 的互补定位**：HL 基于 Benjamini–Hochberg（FDR）框架计算新策略需克服的夏普门槛；本文基于极值理论（Extreme Value Theory, EVT）推导 $E[\max\{\widehat{SR}_n\}]$。作者指出两者完全互补——可将 HL 的门槛代入 Eq. (2) 的 $\widehat{SR}_0$ 位置来计算 DSR，并建议读者同时使用两套门槛交叉检验 `[p.9]`。

### 1.2 美债拍卖季节性策略算例：双重通胀的联合效应 `[p.9-10]`
- 策略师在 5 年日频数据（$T = 1250$，每年 250 个交易日）上回测美债拍卖周期季节性（拍卖前卖老券 off-the-run、拍卖后买新券 new issue），调整窗口期、期限、持仓期、止损等参数，找出年化 $\widehat{SR} = 2.5$ 的最优组合。
- 投资者追问未披露信息后得知：$N = 100$、年化试验方差 $V[\{\widehat{SR}_n\}] = 1/2$、$T = 1250$、负偏 $\hat{\gamma}_3 = -3$、厚尾 $\hat{\gamma}_4 = 10$。
- **关键计算步骤**：先全部折算为**非年化（日频）**尺度，算出 $\widehat{SR}_0 \approx 0.1132$（年化约 $1.79$），代入 DSR 得 $\widehat{DSR} = 0.9004 < 0.95$，在 95% 置信水平下拒绝注资。
- **反事实拆解**：
  - 保持非正态（$\hat{\gamma}_3 = -3, \hat{\gamma}_4 = 10$）不变，只有在独立试验数降至 **$N = 46$** 时，$\widehat{DSR} = 0.9505$ 才刚刚跨过 95% 门槛；
  - 若收益改为正态分布（$\hat{\gamma}_3 = 0, \hat{\gamma}_4 = 3$），则直到 **$N = 88$** 时 $\widehat{DSR}$ 才降至 $0.9505$。这定量证明必须**联合修正**多重检验与非正态性 `[p.10]`。

### 1.3 何时停止试错？最优停止理论（$1/e$ 法则） `[p.10-11]`
1. 实践原则：应由**投资理论而非算力**驱动回测实验，事先规划试验边界。
2. 借助最优停止理论中的“秘书问题 / $1/e$ 最优选择律”（Bruss, 1984）：因为每一次新增试验都会不可逆地推高假阳性概率（试验计数器无法倒转，注 1），故需对试验次数施加隐性成本。
3. **操作法则**：从理论上合理的策略配置集合中，先随机抽取比例为 $1/e \approx 37\%$ 的配置并测算绩效；随后逐一抽取剩余配置，**一旦遇到首个超越此前所有样本的策略，即刻停止试验并选定该策略**。这构成寻找“接近最优且尽早停手以压低假阳性”的经验法则 `[p.10-11]`。

### 1.4 结论与三大附录的严密补全 `[p.11-15]`
- **结论** `[p.11]`：对比美国能源部 SciDAC 计算科学计划，指出金融回测若缺乏科学规程就会充斥假阳性；叠加记忆效应后，传统免责声明“过往业绩不代表未来表现”过于轻描淡写——实际上负面亏损极可能发生。
- **附录 A.1（期望最大夏普比率推导，Eq. 3–6）** `[p.12]`：利用正态随机变量线性标准化 $x_n = (y_n - \mu)/\sigma$（$\sigma > 0$ 保序性）、期望线性性，结合 Bailey et al. (2014a) 针对 i.i.d. 标准正态极值期望的渐近结果（Eq. 5），推出一般正态试验集合的期望最大值公式 Eq. (6)。
- **附录 A.2（蒙特卡洛实验验证）** `[p.12-13]`：对 $\mu$ 与 $N$ 网格进行 $Q = 10^4$ 次模拟，对比解析值 Eq. (6) 与经验均值之误差 $\varepsilon$，并给出完整可复现 Python 代码（Snippet 1）。
- **附录 A.3（非独立试验的有效独立次数 $\widehat{N}$ 估计，Eq. 7–9）** `[p.14-15]`：
  1. 若实际运行 $M$ 次相关试验（独立次数 $N < M$），直接用 $M$ 会高估 $\widehat{SR}_0$。
  2. 通过保持二次型 $x' C x = x' \tilde{C} x$ 不变定义加权平均相关系数 $\rho$（Eq. 7），取单位权重向量 $x = 1_M$ 得等权平均相关系数（Eq. 8）。
  3. 利用正定矩阵性质 $1_M' \tilde{C} 1_M = M + M(M-1)\rho > 0$ 推得下界 $\rho \in (-\frac{1}{M-1}, 1]$，大 $M$ 下趋近 $0 < \rho \le 1$。
  4. 利用边界条件（$\rho \to 1 \Rightarrow N \to 1$；$\rho \to 0 \Rightarrow N \to M$）线性插值给出隐含独立试验数公式 $\widehat{N} = \hat{\rho} + (1 - \hat{\rho})M$（Eq. 9），并讨论 Fisher 变换及病态相关矩阵与信息论（熵 / 总相关 / 多信息）替代路径。

---

## 2. 数学公式、符号定义与成立前提

> 所有公式均与原 PDF p.8–15 排版图逐符号核对确认。

### 2.1 去通胀夏普比率（DSR，Equation 2）`[p.8-9]`
$$\widehat{DSR} \equiv \widehat{PSR}\left(\widehat{SR}_0\right) = Z\left[\frac{\left(\widehat{SR} - \widehat{SR}_0\right)\sqrt{T - 1}}{\sqrt{1 - \hat{\gamma}_3 \widehat{SR} + \frac{\hat{\gamma}_4 - 1}{4}\widehat{SR}^2}}\right] \tag{2}$$

其中，在原假设 $H_0: SR = 0$（即 $E[\{\widehat{SR}_n\}] = 0$）下，由多重检验确定的拒绝门槛（基准夏普比率）为：
$$\widehat{SR}_0 = \sqrt{V\left[\{\widehat{SR}_n\}\right]} \left((1 - \gamma) Z^{-1}\left[1 - \frac{1}{N}\right] + \gamma Z^{-1}\left[1 - \frac{1}{N}e^{-1}\right]\right)$$

**符号定义与尺度一致性（极其关键！）**：
- $\widehat{SR}$：被选中策略的**非年化**样本估计夏普比率（与观测频率一致，例如日频为 $\widehat{SR}_{\text{ann}} / \sqrt{250}$）`[p.10]`。
- $\widehat{SR}_0$：多重检验校正后的**非年化**拒绝门槛；计算时 $V[\{\widehat{SR}_n\}]$ 必须与 $\widehat{SR}$ 处于相同频率尺度（若已知年化试验方差 $V_{\text{ann}}$，则日频方差为 $V_{\text{ann}} / 250$）`[p.10]`。
- $T$：被选中策略的收益率样本观测数（注意分子系数为 $\sqrt{T - 1}$，非 $\sqrt{T}$）。
- $\hat{\gamma}_3$：被选中策略收益率的样本偏度（Skewness，正态分布为 $0$；注意负偏 $\hat{\gamma}_3 < 0$ 且 $\widehat{SR} > 0$ 时，$-\hat{\gamma}_3 \widehat{SR} > 0$，增大分母从而**压低** DSR）。
- $\hat{\gamma}_4$：被选中策略收益率的样本**原始峰度**（Kurtosis，非超额峰度！正态分布时 $\hat{\gamma}_4 = 3$，此时 $\frac{\hat{\gamma}_4 - 1}{4} = \frac{1}{2}$，退化为 Lo 2002 / Mertens 2002 正态基准下的 $\sqrt{1 + \frac{1}{2}\widehat{SR}^2}$）`[p.8, 10]`。
- $V[\{\widehat{SR}_n\}]$：全部已测试试验的估计夏普比率之横截面方差。
- $N$：独立试验次数；$\gamma \approx 0.5772156649$（Snippet 1 精度）；$Z[\cdot]$ 为标准正态 CDF。

**成立前提**：
1. 原假设为真实夏普比率为零（$H_0: SR = 0$），从而令 Eq. (1) 中 $E[\{\widehat{SR}_n\}] = 0$；
2. 策略收益虽允许非正态（存在偏度与峰度），但分母所依据的 Mertens (2002) 渐近方差公式默认**收益序列独立同分布（i.i.d.，无自相关）**；若存在显著序列自相关，分母标准误仍会低估（详见 Lo 2002）；
3. 试验集合满足正态极值渐近近似（$N \gg 1$）与独立性（或已转换为有效独立次数 $\widehat{N}$）。

### 2.2 数值算例中的精确代入式 `[p.10]`
给定年化 $\widehat{SR}_{\text{ann}} = 2.5$，年化 $V[\{\widehat{SR}_n\}] = \frac{1}{2}$，日频 $250$ 交易日/年，$T = 1250$，$N = 100$，$\hat{\gamma}_3 = -3$，$\hat{\gamma}_4 = 10$：
$$\widehat{SR}_0 = \sqrt{\frac{1}{2 \cdot 250}}\left((1 - \gamma)Z^{-1}\left[1 - \frac{1}{100}\right] + \gamma Z^{-1}\left[1 - \frac{1}{100}e^{-1}\right]\right) \approx 0.1132 \quad (\text{非年化})$$
$$\widehat{DSR} \approx Z\left[\frac{\left(\frac{2.5}{\sqrt{250}} - 0.1132\right)\sqrt{1249}}{\sqrt{1 - (-3)\frac{2.5}{\sqrt{250}} + \frac{10 - 1}{4}\left(\frac{2.5}{\sqrt{250}}\right)^2}}\right] = 0.9004 < 0.95$$

### 2.3 附录 A.1：期望最大夏普比率推导（Equations 3–6）`[p.12]`
设 $y_n \sim \mathcal{N}[\mu, \sigma^2]$（$n = 1, \dots, N$）为 i.i.d. 正态随机变量，标准化 $x_n \equiv \frac{y_n - \mu}{\sigma} \sim \mathcal{N}[0,1] \equiv Z$。当 $\sigma > 0$ 时保序：
$$\max\{y_n\} = \max\{\mu + \sigma x_n\} = \mu + \sigma \max\{x_n\} \tag{3}$$
由期望线性性：
$$E[\max\{y_n\}] = \mu + \sigma E[\max\{x_n\}] \tag{4}$$
引用 Bailey et al. (2014a) 对大 $N$（$N \gg 1$）下 i.i.d. 标准正态极值期望的渐近结果：
$$E[\max_N] \approx (1 - \gamma)Z^{-1}\left[1 - \frac{1}{N}\right] + \gamma Z^{-1}\left[1 - \frac{1}{N}e^{-1}\right] \tag{5}$$
合并 (4) 与 (5)：
$$E[\max\{y_n\}] \approx \mu + \sigma \left((1 - \gamma)Z^{-1}\left[1 - \frac{1}{N}\right] + \gamma Z^{-1}\left[1 - \frac{1}{N}e^{-1}\right]\right) \tag{6}$$

**附录 A.2 数值验证误差定义** `[p.12]`：
$$\varepsilon = E[\max\{\widehat{SR}_n\}] - Q^{-1}\sum_{q=1}^{Q}\max\left[\{\widehat{SR}_n\}_q\right]$$
其中 $Q = 10^4$ 为蒙特卡洛重复次数，期望 $\varepsilon \approx 0$。

### 2.4 附录 A.3：有效独立试验次数估计（Equations 7–9）`[p.14-15]`
设 $C$ 为 $M \times M$ 实值相关系数矩阵 $\{\rho_{i,j}\}$，$\tilde{C}$ 为将全部非对角元素替换为常数 $\rho$ 后的矩阵（$\rho_{i,j} = \rho, \forall i \ne j$）。加权平均相关系数定义为保持二次型不变的 $\rho$：
$$x' C x = x' \begin{bmatrix} 1 & \rho_{1,j} & \rho_{1,M} \\ \rho_{i,1} & 1 & \rho_{i,M} \\ \rho_{M,1} & \rho_{M,j} & 1 \end{bmatrix} x = x' \begin{bmatrix} 1 & \rho & \rho \\ \rho & 1 & \rho \\ \rho & \rho & 1 \end{bmatrix} x = x' \tilde{C} x \tag{7}$$
取单位向量 $x = 1_M$，得等权平均相关系数：
$$\rho = \frac{\sum_{i=1}^M \sum_{j=1}^M \rho_{i,j} - M}{M(M-1)} = \frac{2\sum_{i=1}^M \sum_{j=i+1}^M \rho_{i,j}}{M(M-1)} \tag{8}$$
正定性约束：$1_M' C 1_M = 1_M' \tilde{C} 1_M = M + M(M-1)\rho > 0 \implies \rho \in \left(-\frac{1}{M-1}, 1\right]$（$M > 1$；大 $M$ 下下界趋近 $0$）。
边界插值得到隐含独立试验数（Implied Number of Independent Trials）：
$$\widehat{N} = \hat{\rho} + (1 - \hat{\rho})M \tag{9}$$
**正定性/维度前提**：若样本长度 $T < \frac{1}{2}M(M-1)$，相关系数矩阵数值病态，无法保证 $1_M' C 1_M > 0$，此时不能直接估计 $\hat{\rho}$，须先降维（如 Bailey & López de Prado, 2012b）或改用信息论度量 `[p.15]`。

---

## 3. 实证数据、图表结论与具体案例

1. **Exhibit 1（p.16）：独立试验数 $N$ 与期望最大夏普比率的凹性增长曲线**
   - 参数：$E[\{\widehat{SR}_n\}] = 0$，$V[\{\widehat{SR}_n\}] \in \{1, 4\}$，$N \in [10, 1000]$。
   - 曲线形态：在 $N$ 较小时（前 100 次）增速极为陡峭，随后呈对数式缓慢爬升。
   - 读数：$V=1$ 时，$N=100$ 约达 $2.5$，$N=1000$ 约达 $3.26$；$V=4$（标准差翻倍为 2）时曲线严格翻倍，$N=100$ 超过 $5.0$，$N=1000$ 约达 $6.5$。印证零技能策略族也能靠试验数量刷出极高夏普比率 `[p.8, 16]`。
2. **美债拍卖季节性算例与 Exhibit 2（p.9–10, 17）**
   - 设定：年化 $\widehat{SR}=2.5$，年化 $V=0.5$，$T=1250$（5年日频，250/年），$\hat{\gamma}_3=-3$，$\hat{\gamma}_4=10$。
   - 关键数值节点：
     - $N = 100$：非年化 $\widehat{SR}_0 \approx 0.1132$（年化约 $1.79$），$\widehat{DSR} = 0.9004 < 0.95$（拒绝）；
     - $N = 46$：$\widehat{DSR} = 0.9505$（刚好过 95% 置信线）；
     - 正态对照（$\hat{\gamma}_3 = 0, \hat{\gamma}_4 = 3$）：$N = 88$ 时 $\widehat{DSR} = 0.9505$。
   - Exhibit 2 上下图分别展示 $N \in [1, 100]$ 与 $N \in [1, 1000]$：随 $N$ 增至 $1000$，年化 $\widehat{SR}_0$ 爬升至约 $2.3$，而 $\widehat{DSR}$ 跌破 $0.65$，意味着即使面对年化 2.5 的回测夏普比率，若试过 1000 次，真实夏普为正的概率已不足 65% `[p.17]`。
3. **Exhibit 3.1 & Exhibit 3.2（p.12–13, 18–19）与 Snippet 1 蒙特卡洛误差热图**
   - 实验规模：$Q = 10^4$ 次迭代，检验解析公式 Eq. (6) 相对模拟均值的偏差 $\varepsilon$。
   - **Exhibit 3.1**（$V[\{\widehat{SR}_n\}] = 1$，图中横轴 $\mu \in [-10, 10]$，纵轴 $N \in [10, 1000]$）：当 $N < 50$ 时解析式略微**高估**经验最大值，最大误差不到 $0.05$（颜色标尺上限约 $0.048$）；随 $N$ 增至 $1000$，高估误差迅速收敛至 $0.006$，且误差分布几乎与均值 $\mu$ 无关 `[p.18]`。
   - **Exhibit 3.2**（$V[\{\widehat{SR}_n\}] = 4$，即 $\sigma = 2$）：最大误差约 $0.11$（标尺上限约 $0.105$），约为 Exhibit 3.1 的两倍，严格符合 Eq. (6) 中 $\sigma = \sqrt{V[\{\widehat{SR}_n\}]}$ 的线性缩放规律，同样随 $N \gg 1$ 迅速收敛至零 `[p.19]`。
   - **Snippet 1（p.13）**：作者给出了 2014-06-07 编写的 Python 验证代码，精确给出欧拉常数 `emc = 0.5772156649` 与解析计算行 `maxZ = (1-emc)*ss.norm.ppf(1-1./numTrials) + emc*ss.norm.ppf(1-1./(numTrials*np.e))`。

---

## 4. 边界条件、反例、局限性与常见误区

1. **极易踩坑的工程误区：年化与非年化尺度混用**`[p.10]`：
   - DSR 公式 Eq. (2) 中，分母的 $\widehat{SR}$、分子的 $(\widehat{SR} - \widehat{SR}_0)$ 以及 $V[\{\widehat{SR}_n\}]$ **必须统一在单期（非年化）频率上**！若误将年化 $\widehat{SR}=2.5$ 直接代入分母的 $-\hat{\gamma}_3 \widehat{SR} + \frac{\hat{\gamma}_4 - 1}{4}\widehat{SR}^2$，分母会被严重扭曲（因 $\sqrt{T-1}$ 已经承担了时间聚合缩放），导致 DSR 算错。
2. **极易踩坑的统计误区：峰度 $\hat{\gamma}_4$ 误用“超额峰度（Excess Kurtosis）”**`[p.10]`：
   - 许多统计软件（如 `scipy.stats.kurtosis` 默认 `fisher=True`）返回的是超额峰度（正态=0），但 Eq. (2) 中 $\hat{\gamma}_4$ 明确是**原始峰度**（正态=3，正文 p.10 写明 `Normal returns (\hat{\gamma}_3 = 0, \hat{\gamma}_4 = 3)`）。若误代入超额峰度，分母 $\frac{\hat{\gamma}_4 - 1}{4}$ 在正态下会变成 $-\frac{1}{4}$ 而非 $+\frac{1}{2}$，甚至导致根号下出现负数！
3. **小 $N$ 近似偏差的保守性特征**`[p.18-19]`：
   - 在 $N < 50$ 时，解析式 Eq. (6) 略微**高估**真实期望最大夏普比率（$\sigma=1$ 时高估 $<0.05$）。从风险控制视角，略微高估 $\widehat{SR}_0$ 意味着门槛略偏严格（保守），不会制造假阳性；但若 $N=1$，公式中 $Z^{-1}[1 - 1/1] = Z^{-1}[0] = -\infty$ 会直接奇异失效！因此代码实现中对 $N=1$ 必须特判令 $\widehat{SR}_0 = 0$（退化为普通 $\widehat{PSR}(0)$）。
4. **平均相关系数法（Eq. 9）的两大本质局限**`[p.14-15]`：
   - **局限一**：相关系数仅捕捉**线性**相关性，对非线性策略依赖无能为力；
   - **局限二（高维病态）**：实践中试验总数 $M$ 几乎总是远大于时间序列长度 $T$。当 $T < \frac{1}{2}M(M-1)$ 时，待估相关系数个数超过观测样本对数，样本相关矩阵必然奇异/病态，甚至无法保证 $1_M' C 1_M > 0$，估计平均相关性本身就会严重过拟合。此时需降维或转用信息论方法（熵、数据压缩、总相关 / multiinformation，Watanabe 1960；Studený & Vejnarová 1999）。
   - **额外注意 Eq. (9) 的边界行为**：若 $\hat{\rho} < 0$（理论上可低至 $-\frac{1}{M-1}$），线性插值式 $\widehat{N} = \hat{\rho} + (1 - \hat{\rho})M$ 会产生 $\widehat{N} > M$（略大于总试验数），说明 Eq. (9) 实际隐含大 $M$ 下的非负相关区域 $0 \le \hat{\rho} \le 1$。
5. **原论文文本中的三处细微勘误（供审校对照）**：
   - `[p.12]` 附录标题 `A.1. DERIVING THE EXPECTED MAXIMUM SHARE RATIO` 拼写漏了字母 `P`（应为 `SHARPE RATIO`）；
   - `[p.13]` 正文写 `E[\{\widehat{SR}_n\}] \in [-10, -10]` 实为 `[-10, 10]` 的排版笔误（Exhibit 3.1/3.2 横轴为 `-10.0` 到 `10.0`；另 Snippet 1 代码中遍历的是 `np.linspace(-100, 100, 101)`，比热图展示区间更宽）；
   - `[p.19]` Exhibit 3.2 图注中写道 `observed in Exhibit 2.1`，实指 `Exhibit 3.1`；
   - `[p.15]` 正文拼写 `Watabane [1960]` 应为 `Watanabe [1960]`（见 p.22 参考文献第 29 条）。

---

## 5. 原文位置锚点索引

- `[p.8]` 承接 Eq. (1) 讨论零技能类别下 $N$ 增大引发的赢家诅咒与均值回归（Efron 2011）；回顾 PSR（Bailey & López de Prado 2012a）；正式提出 **DSR 核心公式 Eq. (2)** 及 $\widehat{SR}_0$ 定义。
- `[p.9]` 归纳 DSR 相对标准 SR 新增的 5 个变量（$\hat{\gamma}_3, \hat{\gamma}_4, T, V[\{\widehat{SR}_n\}], N$）；与 Harvey & Liu (2014) 阈值对比；美债拍卖季节性算例背景与 4 项披露参数设定。
- `[p.10]` 美债算例精确数值代入（非年化 $\widehat{SR}_0 \approx 0.1132$，$\widehat{DSR} = 0.9004 < 0.95$）；$N=46$ 与正态下 $N=88$ 对比；最优停止规则“秘书问题 / $1/e$ 法则”（Bruss 1984）及脚注 1。
- `[p.11]` 最优停止法则的推广；`CONCLUSIONS`（SciDAC 类比、记忆效应与免责声明批判、DSR 总结）。
- `[p.12]` `A.1. DERIVING THE EXPECTED MAXIMUM SHARE RATIO`（Eq. 3–6 推导）；`A.2. EXPERIMENTAL VERIFICATION`（误差 $\varepsilon$ 定义）。
- `[p.13]` Exhibit 3.1/3.2 设定与完整 Python 验证代码 `Snippet 1`。
- `[p.14]` `A.3. ESTIMATING THE NUMBER OF INDEPENDENT TRIALS`：加权/等权平均相关系数 Eq. (7)–(8)、正定性下界 $-\frac{1}{M-1}$、线性插值有效独立试验数 Eq. (9) 及 Fisher (1915) 变换建议。
- `[p.15]` 平均相关系数法的两大缺陷（线性局限、$T < \frac{1}{2}M(M-1)$ 病态矩阵过拟合）及降维/信息论（熵、总相关、多信息）替代思路。
- `[p.16]` `Exhibit 1`（$V=1$ vs $V=4$ 期望最大夏普曲线）。
- `[p.17]` `Exhibit 2`（美债算例 $N \in [1, 100]$ 与 $N \in [1, 1000]$ 的年化 $\widehat{SR}_0$ 与 $\widehat{DSR}$ 双轴图）。
- `[p.18]` `Exhibit 3.1`（$V=1$ 解析与模拟误差热图，最大误差 $<0.05$，$N=1000$ 降至 $0.006$）。
- `[p.19]` `Exhibit 3.2`（$V=4$ 误差热图，最大误差约 $0.11$，验证 $\sqrt{V}$ 缩放）。
