# 精读笔记：Bailey & López de Prado (2012) — The Sharpe Ratio Efficient Frontier | Chunk 3 (p.19-30)

> **文献来源**：David H. Bailey & Marcos M. López de Prado (2012), *"The Sharpe Ratio Efficient Frontier"*, *Journal of Risk* (SSRN: 1821643)。
> **本块覆盖**：原 PDF 第 19–30 页，对应 Appendix A.2（续，两高斯混合存在性条件 Eqs. 36–40）、Appendix A.3（PSR/MinTRL Python 参考代码）、Appendix A.4（PSR 最优组合解析一阶/二阶偏导、步长及 Python 梯度上升代码 `PSR_Opt`）、以及文末图集 Figure 1 与 Figure 2(a)。
> **校验说明**：已同步渲染并逐页核验原 PDF 第 19–25、29–30 页图像，同时对两段 Python 代码及解析二阶导进行了逐行数学审计。

---

## 1. 本块核心论点与完整推导逻辑链

### 1.1 两高斯混合定目标 $SR^*$ 的闭式解与存在性条件（Appendix A.2 续）[p.19]
1. **首一二次方程求解**：将 Chunk 2 推导的 Eq. (35) 归一化为首一二次方程 $p^2 + (b/a)p + (c/a) = 0$（Eq. 36），解得 $p^* = \frac{1}{2}\left(-\frac{b}{a} \pm \sqrt{(b/a)^2 - 4(c/a)}\right)$（Eq. 37）。
2. **可行混合概率 $p^*$ 的三道筛选门禁**：
   - **实根条件（Eq. 38）**：$b^2 \ge 4ac$，剔除虚数解；
   - **符号一致性条件（Eq. 39）**：因为 Eq. (33) 对原方程两边平方，可能产生使组合夏普比率等于 $-SR^*$ 的增根，因此必须满足 $\text{Sgn}(SR^*) = \text{Sgn}(p^*\mu_1 + (1-p^*)\mu_2)$；
   - **区间约束条件（Eq. 40）**：作者给出令 $0 \le p^* \le 1$ 成立的组分夏普比率夹逼条件 $\frac{\mu_2}{\sigma_2} \ge SR^* \ge \frac{\mu_1}{\sigma_1}$ 或 $\frac{\mu_1}{\sigma_1} \ge SR^* \ge \frac{\mu_2}{\sigma_2}$（详见第 4 节关于充分性 vs 必要性的严谨辨析）。

### 1.2 PSR 与 MinTRL 的工程实现复现（Appendix A.3）[p.20-21]
1. **Python `PSR` 类设计**：输入原始非年化统计量 `stats = [mean, std, skew, raw_kurt]`、非年化基准 `sr_ref`、样本数 `obs` 与置信度 `prob`，调用 `scipy.stats.norm.cdf` 与 `norm.ppf` 分别计算 PSR 与 MinTRL。
2. **闭环校验（复现 Figure 11）**：输入月度 HFR 非正态参数 $\widehat{SR} = 2/\sqrt{12}$、$\hat{\gamma}_3 = -0.72$、$\hat{\gamma}_4 = 5.78$、$SR^* = 1/\sqrt{12}$、$\text{prob}=0.95$，精确得出 $\text{MinTRL}(0.95) = \mathbf{59.895}$ 个月（约 **4.99 年**）；再将 $n=59.895$ 反代回 PSR 公式，精确验证 $\widehat{PSR}(1/\sqrt{12}) = 0.95$。

### 1.3 PSR 最优组合的解析微积分与梯度上升优化（Appendix A.4）[p.21-28]
1. **目标函数简化（A.4.1）**：因标准正态分布函数 $Z[\cdot]$ 严格单调递增，最大化 $\widehat{PSR}(SR^*) = Z[\widehat{Z}^*]$ 等价于最大化标准化统计量 $\widehat{Z}^* = \frac{\widehat{SR}-SR^*}{\hat{\sigma}_{SR}}$（Eq. 41）。对单一权重 $\omega_i$ 做二阶泰勒展开（Eq. 42），以确定解析梯度与最优步长。
2. **完整链式法则一阶偏导体系（A.4.2，Eqs. 43–50）**：
   - 将 $\frac{\partial \widehat{Z}^*}{\partial \omega_j}$ 分解为 $\frac{\partial \widehat{SR}}{\partial \omega_j}$ 与 $\frac{\partial \hat{\sigma}_{SR}}{\partial \omega_j}$（Eq. 43–45）；
   - 再逐层向下分解至组合均值 $\frac{\partial \mu}{\partial \omega_j}=\tilde{\mu}_j$、标准差 $\frac{\partial \sigma}{\partial \omega_j}$、偏度 $\frac{\partial \gamma_3}{\partial \omega_j}$ 与峰度 $\frac{\partial \gamma_4}{\partial \omega_j}$（Eq. 46–49）；
   - 给出有限样本下 $k$ 阶中心矩对权重 $\omega_j$ 的一般 $d$ 阶偏导闭式公式（Eq. 50），完美统一了方差（$k=2$）、三阶中心矩（$k=3$）与四阶中心矩（$k=4$）的任意阶权重求导。
3. **二阶偏导与自适应步长公式（A.4.3–A.4.4，Eqs. 51–61）**：推导出 $\frac{\partial^2 \widehat{Z}^*}{\partial \omega_j^2}$ 各分量公式，并在忽略三阶以上高阶余项前提下，由二次方程 $a(\Delta\omega_i)^2 + b(\Delta\omega_i) - \Delta\widehat{Z}^* = 0$ 选取绝对值最小的步长根（Eq. 60），在 $a=0$ 时退化为一阶线性步长 $\Delta\omega_i = \Delta\widehat{Z}^*/(\partial \widehat{Z}^*/\partial \omega_i)$（Eq. 61）。
4. **Python `PSR_Opt` 坐标梯度上升算法（A.4.5）**：实际代码仅使用一阶解析偏导（未调用二阶导），每轮迭代选择一阶偏导绝对值最大的资产坐标 `index`，沿 `w[index] += delta / d1Z[index]` 更新并做全仓归一化 `w /= sum(w)`，检验边界条件 `[0,1]` 并保留最优可行解。在 §7 的 9 风格 HFR 实证中，该算法仅用 **118 次迭代**即收敛至 Max PSR 最优解[p.25]。

### 1.4 关键可视化实证初探（Figures 1 & 2a）[p.29-30]
1. **Figure 1**：直观展示 96,551 组 $SR^*=1$ 的两高斯混合分布在偏度-峰度平面上的分布形态，形成明显的抛物线形下界（对应数学恒等界 $\gamma_4 \ge \gamma_3^2 + 1$），左侧延伸至极度负偏（$\gamma_3 \approx -11$）与超高峰度（$\gamma_4 > 150$），证明高 SR 与极端崩盘风险可以完全共存。
2. **Figure 2(a)**：展示灾难性混合分布 $(-5, 1.05, 5, 0.05, 0.015)$ 的尖峰厚尾形态——日常呈现极窄极稳的盈利尖峰（均值附近峰值密度接近 $0.094$），而左侧 $1.5\%$ 概率的灾难长尾肉眼几乎难以察觉，与同等均值方差的宽平正态虚线形成强烈视觉反差。

---

## 2. 数学公式、符号定义与成立前提

| 公式编号 / 名称 | 数学表达式（LaTeX） | 符号定义 | 成立前提与假设 |
|---|---|---|---|
| 两高斯混合权重解析解与存在条件 Eqs.(36)-(40) [p.19] | $p^2 + \frac{b}{a}p + \frac{c}{a} = 0 \implies p^* = \frac{1}{2}\left(-\frac{b}{a} \pm \sqrt{\left(\frac{b}{a}\right)^2 - 4\frac{c}{a}}\right)$<br>$a = \left(1+\frac{1}{SR^{*2}}\right)(\mu_1-\mu_2)^2$<br>$b = 2\left(1+\frac{1}{SR^{*2}}\right)(\mu_1\mu_2-\mu_2^2) - \mu_1^2-\sigma_1^2+\mu_2^2+\sigma_2^2$<br>$c = \frac{\mu_2^2}{SR^{*2}} - \sigma_2^2$<br>条件：$b^2 \ge 4ac$；$\text{Sgn}(SR^*)=\text{Sgn}(p^*\mu_1+(1-p^*)\mu_2)$；$\frac{\mu_2}{\sigma_2}\ge SR^*\ge\frac{\mu_1}{\sigma_1}$ 或反序 | $p^* \in [0,1]$：分量 1 混合权重；$SR^* \neq 0$ | $\mu_1 \neq \mu_2$（使 $a \neq 0$）；$SR^* \neq 0$ |
| $\widehat{Z}^*$ 一阶偏导体系 Eqs.(43)-(49) [p.22] | $\frac{\partial \widehat{Z}^*}{\partial \omega_j} = \frac{1}{\hat{\sigma}_{SR}^2}\left(\frac{\partial \widehat{SR}}{\partial \omega_j}\hat{\sigma}_{SR} - \frac{\partial \hat{\sigma}_{SR}}{\partial \omega_j}(\widehat{SR}-SR^*)\right)$<br>$\frac{\partial SR}{\partial \omega_j} = \frac{1}{\sigma^2}\left(\frac{\partial\mu}{\partial\omega_j}\sigma - \frac{\partial\sigma}{\partial\omega_j}\mu\right)$<br>$\frac{\partial \hat{\sigma}_{SR}}{\partial \omega_j} = \frac{1}{2\hat{\sigma}_{SR}(n-1)}\left[-\frac{\partial\hat{\gamma}_3}{\partial\omega_j}\widehat{SR} - \frac{\partial\widehat{SR}}{\partial\omega_j}\hat{\gamma}_3 + \frac{1}{4}\left(\frac{\partial\hat{\gamma}_4}{\partial\omega_j}\widehat{SR}^2 + 2\widehat{SR}\frac{\partial\widehat{SR}}{\partial\omega_j}(\hat{\gamma}_4-1)\right)\right]$<br>$\frac{\partial\mu}{\partial\omega_j}=\tilde{\mu}_j,\quad \frac{\partial\sigma}{\partial\omega_j}=\frac{1}{2\sigma}\frac{\partial E[(r-\mu)^2]}{\partial\omega_j}$<br>$\frac{\partial\gamma_3}{\partial\omega_j} = \sigma^{-6}\left(\frac{\partial E[(r-\mu)^3]}{\partial\omega_j}\sigma^3 - 3\sigma^2\frac{\partial\sigma}{\partial\omega_j}E[(r-\mu)^3]\right)$<br>$\frac{\partial\gamma_4}{\partial\omega_j} = \sigma^{-8}\left(\frac{\partial E[(r-\mu)^4]}{\partial\omega_j}\sigma^4 - 4\sigma^3\frac{\partial\sigma}{\partial\omega_j}E[(r-\mu)^4]\right)$ | $r = \sum_{i=1}^I \omega_i \tilde{r}_i$；$\tilde{\mu}_i = E[\tilde{r}_i]$；$\hat{\sigma}_{SR} = \sqrt{\frac{1-\hat{\gamma}_3\widehat{SR}+\frac{\hat{\gamma}_4-1}{4}\widehat{SR}^2}{n-1}}$ | 有限样本各阶经验矩可微、$\sigma > 0$、$\hat{\sigma}_{SR} > 0$ |
| $k$ 阶中心矩一般 $d$ 阶偏导 Eq.(50) [p.22-23] | $\frac{\partial^d E[(r-\mu)^k]}{\partial \omega_j^d} = E\left[(\tilde{r}_j-\tilde{\mu}_j)^d\left(\sum_{i=1}^I \omega_i(\tilde{r}_i-\tilde{\mu}_i)\right)^{k-d}\right]\prod_{\delta=0}^{d-1}(k-\delta)$（$k \ge d > 0$）；$0$（$d > k$） | $k$：中心矩阶数；$d$：对第 $j$ 资产权重求导阶数 | 线性组合收益 $r = \sum \omega_i \tilde{r}_i$，有限样本可交换求导与样本平均 |
| 二阶泰勒步长公式 Eqs.(58)-(61) [p.24-25] | 令 $a=\frac{1}{2}\frac{\partial^2\widehat{Z}^*}{\partial\omega_i^2},\; b=\frac{\partial\widehat{Z}^*}{\partial\omega_i},\; c=-\Delta\widehat{Z}^*$：<br>$a \neq 0$ 时取最小绝对值根 Eq.(60)；<br>$a = 0$ 时 $\Delta\omega_i = \frac{\Delta\widehat{Z}^*}{\partial\widehat{Z}^*/\partial\omega_i}$ Eq.(61) | $\Delta\widehat{Z}^*$：单步期望目标增益（Python 中设为 `delta = 0.005`） | 忽略三阶及以上泰勒余项；判别式 $b^2 + 4a\Delta\widehat{Z}^* \ge 0$ |

---

## 3. 实证数据、图表结论与具体案例

1. **A.3 代码复现检验（Figure 11 精确数值）**[p.20]：
   - 输入：`stats = [2, 12**0.5, -0.72, 5.78]`（对应月度 $\widehat{SR}=2/\sqrt{12}\approx 0.5774$），`sr_ref = 1/12**0.5`（$\approx 0.2887$），`prob = 0.95`；
   - 输出：`minTRL(4m) = 59.895` 个月（`4.99` 年），且当 `obs = 59.895` 时 `PSR(4m) = 0.9500`。
2. **A.4.5 优化收敛表现**[p.25, p.28]：
   - 使用等权初始种子 `seed = ones(I,1)/I`，目标单步增量 `delta = 0.005`，最大迭代 `maxIter = 1000`，边界 `bounds = [(0,1)]`；
   - 在 §7 的 9 个 HFR 指数优化中，仅经过 **118 次迭代**即找到 Max PSR 最优组合。
3. **Figure 1（96,551 组 $SR^*=1$ 两高斯混合的偏度-峰度分布图）**[p.29]：
   - 横轴偏度横跨约 **`-11` 至 `+28`**，纵轴原始峰度从近 `3` 飙升至 **`> 1,000`**（左侧负偏区域峰度高达 **`160+`**），清晰呈现以 $\gamma_4 \ge \gamma_3^2 + 1$ 为底界的碗形分布，实证高 SR 背后可藏匿极度危险的左偏厚尾。
4. **Figure 2(a)（灾难性混合分布概率密度图）**[p.30]：
   - 参数 $(\mu_1,\mu_2,\sigma_1,\sigma_2,p) = (-5, 1.05, 5, 0.05, 0.015)$，实现 $SR^*=1$。
   - 混合密度曲线（粗实线）在 $r = 1.05$ 处形成高度约 `0.094` 的极尖窄峰，而 $1.5\%$ 概率的 $N(-5, 5^2)$ 极端亏损分布几乎贴近横轴（难以肉眼识别），与同均值方差的正态密度（虚线，低矮宽平峰值不足 `0.01`）形成触目惊心的视觉反差。

---

## 4. 边界条件、反例、局限性与常见误区（含深度数学与代码审计）

本块包含多项原论文中极其隐蔽但对量化实现至关重要的理论与代码缺陷，经逐式逐行核查如下：

1. **重大理论陈述错误（p.21）：Max PSR 最优权重 $\omega^*$ 并非对 $SR^*$ 不变！**[p.21, p.22]
   - 原文在 A.4.1 [p.21] 声称 *"This optimal vector is invariant to the value adopted by the parameter $SR^*$."*
   - **严格数学反证**：由 Eq. (43) 令一阶条件 $\frac{\partial \widehat{Z}^*}{\partial \omega_j} = 0$ 得 $\frac{\partial \widehat{SR}/\partial \omega_j}{\partial \hat{\sigma}_{SR}/\partial \omega_j} = \frac{\widehat{SR} - SR^*}{\hat{\sigma}_{SR}}$。在 SEF 平面 $(\hat{\sigma}_{SR}, \widehat{SR})$ 上，这是从纵轴点 $(0, SR^*)$ 引向有效前沿的切点条件！正如马科维茨切点组合依赖无风险利率 $r_f$ 一样，**改变基准 $SR^*$ 必然移动切点组合 $\omega^*$**（$SR^*$ 越接近最大 SR，最优组合越向右靠近 Max SR 组合）。真正不改变 $\omega^*$ 的是样本量 $n$（因子 $\sqrt{n-1}$ 为正标量）以及单调变换 $Z[\cdot]$，而非 $SR^*$！同时注意 `PSR_Opt` 代码（p.26-27）中直接优化了 `meanSR / sigmaSR`，即隐含固定了 $SR^* = 0$。
2. **A.3 Python 代码的严重逻辑 Bug（2 阶与 3 阶矩填充了错误的峰度值）**[p.20]
   - 在 `PSR.set_PSR(moments)` 与 `PSR.set_TRL(moments)` 中：
     `stats = self.stats[:moments] + [0 for i in range(len(self.stats)-moments)]`
     紧接着计算 `(stats[3] - 1) / 4.`。
   - **问题所在**：当调用 `get_PSR(2)`（正态假设）或 `get_PSR(3)` 时，代码将**原始峰度 `stats[3]` 填充为 `0` 而非正态基准 `3`**！这导致 `(stats[3]-1)/4` 变成 **`-0.25`** 而非正态理论值 **`+0.50`**！只有 `moments = 4` 时输出（`59.895` 个月）才完全正确。在我们的 TypeScript 数学引擎中必须将正态默认原始峰度设为 `3`！
3. **A.4.3 二阶偏导 Eqs. (51), (52), (57) 漏写链式求导因子**[p.23-24]
   - Eq. (51) 第一项对 $\hat{\sigma}_{SR}^{-2}$ 求导漏乘了 $\frac{\partial \hat{\sigma}_{SR}}{\partial \omega_j}$；
   - Eq. (52) 第一项对 $\sigma^{-2}$ 求导漏乘了 $\frac{\partial \sigma}{\partial \omega_j}$；
   - Eq. (57) 第一项对 $(2\sigma)^{-1}$ 求导漏乘了 $\frac{\partial \sigma}{\partial \omega_j}$。
   - （而 Eqs. 53–55 均正确保留了链式因子；且 `PSR_Opt` 代码仅用一阶导，未受此影响。）
4. **A.2 Eq. (40) “必要条件”表述略严于数学事实**[p.19]
   - 原文称 $\min(\frac{\mu_1}{\sigma_1},\frac{\mu_2}{\sigma_2}) \le SR^* \le \max(\frac{\mu_1}{\sigma_1},\frac{\mu_2}{\sigma_2})$ 是存在 $p^* \in [0,1]$ 的“必要条件（necessary）”。实际上，由于两高斯混合的方差包含均值差的额外贡献项 $p(1-p)(\mu_1-\mu_2)^2 > 0$，混合分布的 SR 可以**严格低于两个组分的最小 SR**（例如 $\mu_1=2,\sigma_1=1$ 与 $\mu_2=10,\sigma_2=5$ 均有 $SR=2$，但等权混合后 $SR = 6/\sqrt{29} \approx 1.11 < 2$），故 Eq. (40) 实为确保连续介值穿过 $SR^*$ 的**充分条件**（对单调夹逼），而非绝对必要条件。
5. **A.4.5 `PSR_Opt` 算法局限与 Python 2/3 兼容性缺陷**[p.25-28]
   - **优化局限**：单坐标步进 `w[index] += delta / d1Z[index]` 接直接重归一化 `w /= sum(w)` 并不保证严格单调上升，也未采用投影梯度或 KKT 条件检验，遇到非凸多峰或紧边界约束时可能陷入局部解或震荡（且若 `d1Z[index]` 极小导致 `delta/d1Z[index]` 巨幅跳步，可能越界丢弃更新）。
   - **代码细节**：`len(bounds)==None`（`bounds=None` 时直接抛 `TypeError`）、`w==None`（NumPy 数组歧义）及 `z > self.z`（依赖 Python 2 `float > None` 为 `True`）在现代 Python 3 环境下均需修正。

---

## 5. 原文位置锚点索引

- `[p.19 / L4-L90]`：Appendix A.2 续——首一二次方程 Eqs. (36)-(37) 及三项存在条件 Eqs. (38)-(40)。
- `[p.20-21 / L95-L171]`：Appendix A.3——Python `PSR` 类完整实现与 Figure 11 数值校验（`59.895` 个月 = `4.99` 年，含 `moments=2,3` 填 `0` 而非 `3` 的代码审计）。
- `[p.21-23 / L175-L386]`：Appendix A.4.1–A.4.2——Eqs. (41)-(50) 目标函数、泰勒展开及全套一阶解析偏导（含 p.21 对 $SR^*$ 不变性声称的数学纠偏）。
- `[p.23-25 / L388-L670]`：Appendix A.4.3–A.4.4——Eqs. (51)-(61) 二阶解析偏导（含 Eqs. 51/52/57 链式因子核查）与最小步长求解。
- `[p.25-28 / L672-L857]`：Appendix A.4.5——Python `PSR_Opt` 梯度上升完整代码（118 次迭代收敛）。
- `[p.29-30 / L860-L904]`：Figure 1（96,551 组 $SR^*=1$ 混合高斯偏度-峰度散点图）与 Figure 2(a)（灾难性 $1.5\%$ 左尾混合高斯密度图）。
