# 精读笔记：Merton (1971)《Theory of Rational Option Pricing》chunk_0005 [p.49-60]

> 原文锚点：`public_sources/02_merton_1971_rational_option_pricing.pdf` [p.49-60]（原稿第 22–27 页，Section V 主体：剖析 B-S 原始推导；Section VI 前半：Merton 连续动态对冲替代推导）
> *注：偶数页 p.50, 52, 54, 56, 58, 60 为空白页。*

---

## 一、本块核心论点与完整逻辑链

本块是全篇承前启后的理论转折点：先用“奥卡姆剃刀（Occam's Razor）”解剖 Black-Scholes 原始 CAPM 推导中哪些假设是真正必需的、哪些只是“红鲱鱼（red herring）”，随后开启著名的 **Merton 连续动态对冲（无套利 + 随机利率）替代推导**：

1. **解剖 Black-Scholes 原始推导与“奥卡姆剃刀”检验（Section V）** `[p.49, p.51, p.53]`：
   - B-S 原文基于三个强假设：跨期连续 CAPM 成立、市场利率 $r$ 恒定已知、无分红与调价；利用对冲掉市场贝塔风险的组合必赚取无风险利率这一 CAPM 均衡条件，导出 PDE 并求得式 (21)。
   - **惊人观察**：BS 最终公式只包含可观测变量 $S, E, \tau, r, \sigma^2$，**既不依赖正股预期收益率 $\alpha$、也不依赖风险偏好、总供给或市场“贝塔（Beta）”**！
   - 对比 Samuelson-Merton (1969) 三资产一般均衡公式 (22)：其内含的 `util-prob` 分布 $dQ$ 依赖风险偏好和供给，只在极特殊情况（正态对数收益 + 等弹性效用 + 零供给，见脚注 20）才退化为 BS 公式。Merton 犀利指出：BS 原文把 CAPM 当成核心假设其实是“红鲱鱼（转移注意力的假线索）”——公式里压根没出现任何资产与大盘的协方差！CAPM 唯一被用到的只是“消除随机波动的无风险组合必须赚取无风险利率”，而这其实只需**无占优/无套利**就够了！
   - 同时预警（脚注 19）：既然 BS 公式里不含预期收益率 $\alpha$ 和风险偏好，**任何试图从期权市场价格反推股票预期收益率或投资者风险偏好的研究（如 Sprenkle 1961）都注定失败**！
2. **用更弱、更一般化的假设重构 BS 推导（Section VI）** `[p.55, p.57, p.59]`：
   - **允许随机预期收益率**：正股满足 $dS/S = \alpha dt + \sigma dz$，其中漂移 $\alpha$ 可以是极一般的随机变量（可依赖股价甚至其他资产），**无需独立增量或平稳性**；仅要求瞬时方差 $\sigma^2$ 为非随机（至多是已知时间函数）。
   - **允许随机利率（Term Structure）**：把到期 $\tau$ 年的零息债券 $P(\tau)$ 本身作为第三种交易资产，服从 $dP/P = \mu(\tau)dt + \delta(\tau)dq(t;\tau)$（其中 $\mu(\tau)$ 也可随机，$\delta(\tau)$ 非随机且 $\delta(0)=0$，不同期限债券噪声不必完全相关，但无序列相关——符合 Fama/Samuelson 有效市场假说）。
   - **无需同质预期**：投资者对 $\alpha$ 和 $\mu$ 可以有完全不同的看法（无需同意期望收益率），只需对波动率 $\sigma$、$\delta$ 及噪声相关性 $\rho$ 达成共识（现实中大家都从历史价格序列估计方差协方差，见脚注 26）。
   - **Itô 引理与三资产零投资瞬时无风险组合** `[p.57, p.59]`：设权证价格为 $H(S, P, \tau; E)$，用 Itô 引理展开 $dH = \beta H dt + \gamma H dz + \eta H dq$。构造净投入为零（$W_1 + W_2 + W_3 = 0$）的动态组合（股票 $W_1$、权证 $W_2$、**与权证同到期日 $\tau$ 的债券** $W_3$），写出组合瞬时美元收益 $dY$ 的随机微分方程 (27)，准备令 $dz$ 与 $dq$ 系数同时为零以彻底消灭风险。

---

## 二、涉及的全部数学公式、符号定义与成立前提

| 公式 / 概念 | 数学表达 | 符号定义与成立前提（含 OCR 校勘） | 原文锚点 |
|---|---|---|---|
| **式 (21) Black-Scholes 公式** | $f(S,\tau;E) = S\,\Phi(d_1) - E e^{-r\tau} \Phi(d_2)$<br>$d_1 = \dfrac{\ln(S/E) + (r + \frac{1}{2}\sigma^2)\tau}{\sigma\sqrt{\tau}},\quad d_2 = d_1 - \sigma\sqrt{\tau}$ | $\Phi$（OCR 印作 `$` 或 `^`）为标准正态 CDF；$\sigma^2$（OCR 印作 `a^2`）为瞬时方差率；原版假设 $r$ 恒定、无分红 | `[p.49, p.51]` |
| **式 (22) Samuelson-Merton 公式** | $f(S,\tau;E) = e^{-\alpha \tau} \int_{E/S}^\infty (ZS - E)\,dQ(Z;\tau)$ | $dQ$ 为经效用调整的 `util-prob` 密度，满足 $\int Z dQ = e^{r\tau}$（原文积分上下限与符号被 OCR 压缩为 `e"^f '^^g(ZS-E)dQ`） | `[p.51]` |
| **式 (23) 正股 Itô 过程** | $\dfrac{dS}{S} = \alpha\,dt + \sigma\,dz$ | $\alpha$ 可随机；$\sigma$（OCR 印作 `a` 或 `o`）非随机、至多为时间 $t$ 的已知函数；$dz$ 为标准 Gauss-Wiener 过程 | `[p.55]` |
| **式 (24) 债券 Itô 过程与无序列相关** | $\dfrac{dP}{P} = \mu(\tau)\,dt + \delta(\tau)\,dq(t;\tau)$<br>$dq(s;\tau)dq(t;\tau')=0,\ dq(s;\tau)dz(t)=0\ (s\neq t)$ | $\mu(\tau)$（OCR 印作 `y(T)`）可随机；$\delta(\tau)$（OCR 印作 `6(T)`）非随机且 $\delta(0)=0$；当利率恒定时 $\delta=0,\mu=r,P(\tau)=e^{-r\tau}$ | `[p.55, p.57]` |
| **式 (25)-(26) Itô 引理展开权证价格** | $dH = H_1 dS + H_2 dP + H_3 d\tau + \frac{1}{2}[H_{11}(dS)^2 + 2H_{12}dSdP + H_{22}(dP)^2]$<br>$\dfrac{dH}{H} = \beta\,dt + \gamma\,dz + \eta\,dq$ | 偏导下标 $1=S, 2=P, 3=\tau$，$d\tau = -dt$，$(dS)^2=\sigma^2 S^2 dt$，$(dP)^2=\delta^2 P^2 dt$，$dSdP=\rho\sigma\delta SPdt$；<br>其中 $\beta = [\frac{1}{2}\sigma^2 S^2 H_{11} + \rho\sigma\delta S P H_{12} + \frac{1}{2}\delta^2 P^2 H_{22} + \alpha S H_1 + \mu P H_2 - H_3]/H$，$\gamma = \sigma S H_1 / H$，$\eta = \delta P H_2 / H$ | `[p.57, p.59]` |
| **式 (27) 零净投资动态组合收益** | $dY = [W_1(\alpha - \mu) + W_2(\beta - \mu)]\,dt + [W_1 \sigma + W_2 \gamma]\,dz + [W_2 \eta - (W_1 + W_2)\delta]\,dq$ | $W_1, W_2, W_3$ 分别为投入正股、权证、同到期日债券的美元数，满足 $W_1 + W_2 + W_3 = 0$（消去 $W_3 = -(W_1+W_2)$） | `[p.59]` |

---

## 三、本块 OCR 符号对照与历史细节

1. **本块扫描件 OCR 特殊字符映射**（严格按上下文与代数恒等式还原，不臆造）：
   - `a` / `o` $\leftrightarrow \sigma$（部分地方 `a` 也代表正股期望收益率 $\alpha$，需区分：在 $adt + adz$ 中前者为 $\alpha$ 后者为 $\sigma$）；
   - `6` $\leftrightarrow \delta$（债券波动率）；`y` $\leftrightarrow \mu$（债券期望收益率）或 $\gamma$（权证股票敞口，注意区分式 24 与式 26）；
   - `3` / `g` $\leftrightarrow \beta$（权证期望收益率）；`n` $\leftrightarrow \eta$（权证债券敞口）；
   - `$` / `^` $\leftrightarrow \Phi$（标准正态分布）；`p` $\leftrightarrow \rho$（股债即时相关系数）；`x` $\leftrightarrow \tau$（剩余到期年数）。
2. **关于 B-S 论文的引用年份** `[p.9, p.119]`：
   - 由于本工作论文写于 1971 年 10 月，Merton 引用的 `[4]` 是 Black & Scholes 1971 年 1 月尚未正式发表的油印工作论文 *"Capital Market Equilibrium and the Pricing of Corporate Liabilities"*。

---

## 四、边界条件、反例、局限性与常见误区

1. **常见误区：认为 Black-Scholes 公式强依赖 CAPM 或“投资者对股市涨幅达成一致”** `[p.53, p.57]`：
   - Merton 证明既不需要 CAPM 成立，也不需要大家认同股票期望收益率 $\alpha$ 或利率期望回报 $\mu$，甚至**不要求股价对数收益率是独立平稳增量过程**（$\alpha$ 可任意依赖历史或状态）。真正必需的是**方差已知非随机**与**连续动态对冲**。
2. **连续时间样本路径必须“连续且具有限矩”（脚注 24）** `[p.111-113]`：
   - Merton 专门指出：使用 Itô 过程排除了“无穷方差的稳定帕累托分布（stable Paretian distributions with infinite moments）”或跳跃过程；若股价服从无穷方差帕累托分布，唯一均衡权证价格将退化为股价 $S$ 本身（与到期时间无关），这与所有经验观察严重矛盾。
3. **债券未预期收益率无序列相关 ≠ 总收益率无序列相关（脚注 25）** `[p.113]`：
   - 由于债券到期必回归面值，其总收益率不可能序列不相关（Cootner 的质疑）；但式 (24b) 假设的是**未预期冲击 $dq$** 无序列相关，只要允许 $\delta(\tau)$ 显式依赖剩余期限 $\tau$（例如短率模型中的 $\delta(\tau)=-g\tau$），两者完全兼容！
