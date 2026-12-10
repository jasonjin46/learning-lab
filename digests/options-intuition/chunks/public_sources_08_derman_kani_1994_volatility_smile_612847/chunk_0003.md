# 精读笔记：`08_derman_kani_1994_volatility_smile.pdf` — `chunk_0003` (`[p.25-26]`)

- **来源文件**：`sources/options-intuition/public_sources/08_derman_kani_1994_volatility_smile.pdf`
- **位置锚点**：`[p.25-26]`（PDF 页 25–26，对应原报告内部页码 p.20–21：*Appendix: The Continuous-Time Theory* 完结篇——状态依赖漂移 $r(S,t)$ 下的广义 Arrow-Debreu 前向方程与出版目录）

---

## 一、核心论点与逻辑链

本块在前一分块（`p.21-24`）将无风险利率/漂移推广至同时依赖股价与时间 $r(S,t)$ 的一般扩散模型 $dS/S = r(S,t)dt + \sigma(S,t)dZ$（EQ A13）后，完成了**广义 Arrow-Debreu 价格 $\Lambda(S, S', t)$ 下的前向期权定价微分-积分方程推导**，从而把局部波动率反演理论推广到随机/状态依赖折现框架 `[p.25]`：

1. **从一般 Call 价格公式出发推导边际测度与局部密度 `[p.25]`**：
   - 已知在状态依赖折现利率 $r(S,t)$ 下，欧式 Call 价格为 $C(S,K,t) = \int_K^\infty \Lambda(S, S', t)(S' - K)\,dS'$（EQ A16），其中 $\Lambda(S, S', t)$ 表示若终值 $S(t)=S'$ 则赔付 $1$ 美元的 Arrow-Debreu 价格。
   - 对 EQ A16 关于行权价 $K$ 求一阶与二阶偏导，得到与常数利率完全平行但已内含随机折现路径加权的 **广义 Breeden-Litzenberger 公式（EQ A17, A18）** `[p.25]`。
2. **建立广义前向期权 PDE / PIDE（EQ A20） `[p.25]`**：
   - 由于 $\Lambda(S, S', t)$ 满足带状态依赖贴现衰减项 $-r(S',t)\Lambda$ 的前向 Kolmogorov 方程（EQ A19），将其乘以 $(S' - K)$ 对 $S' \in [K, \infty)$ 积分并分部积分，消去无穷远边界条件后，即得广义前向期权方程（EQ A20）`[p.25]`。
   - 与常数利率 Dupire 方程（EQ A8）相比，EQ A20 多出了一个积分项 $\int_K^\infty \frac{\partial C(S,S',t)}{\partial S'}\,\frac{\partial r(S',t)}{\partial S'}\,dS'$（源于漂移/利率对 $S'$ 的空间导数 $\partial r/\partial S'$）`[p.25]`。
   - 结论：只要给定现货 $S$、已知的局部漂移函数 $r(S,t)$（且路径无关），以及全部行权价 $K$ 与到期日 $t$ 的欧式 Call 价格 $C(S,K,t)$，即可由 EQ A20 唯一解出全部 $(S, t)$ 处的局部波动率 $\sigma(S,t)$ `[p.25]`。

---

## 二、全部数学公式、符号定义与成立前提

1. **广义 Breeden-Litzenberger 一阶与二阶导数（EQ A17, A18） `[p.25]`**：
   $$-\frac{\partial C(S,K,t)}{\partial K} = \int_K^\infty \Lambda(S, S', t)\,dS' \quad (\text{A17})$$
   $$\frac{\partial^2 C(S,K,t)}{\partial K^2} = \Lambda(S, K, t) \quad (\text{A18})$$
   - 注：此时 $\Lambda(S, K, t)$ 已不再是简单的 $D(t)\Phi(S,K,t)$（因折现因子取决于每条路径经过的股价轨迹），但它仍然直接等于 Call 价格对行权价的二阶导数（蝶式价差极限价格）。

2. **广义 Arrow-Debreu 前向 Kolmogorov 方程（EQ A19） `[p.25]`**：
   $$\frac{1}{2} \frac{\partial^2}{\partial S'^2}\big[\sigma^2(S',t) S'^2 \Lambda\big] - \frac{\partial}{\partial S'}\big[r(S',t) S' \Lambda\big] - \frac{\partial \Lambda}{\partial t} - r(S',t)\Lambda = 0 \quad (\text{A19})$$

3. **广义前向期权定价方程（EQ A20） `[p.25]`**：
   $$\frac{1}{2}\sigma^2(K,t)K^2 \frac{\partial^2 C}{\partial K^2} - r(K,t)K \frac{\partial C}{\partial K} + \int_K^\infty \frac{\partial C(S,S',t)}{\partial S'}\frac{\partial r(S',t)}{\partial S'}\,dS' - \frac{\partial C}{\partial t} = 0 \quad (\text{A20})$$
   （注：当局部漂移/利率与股价无关、即 $r(S',t) = r(t)$ 时，$\partial r / \partial S' = 0$，该积分项严格为零，EQ A20 直接退化为常数/时间依赖利率下的 Dupire 前向方程 EQ A8；由推导过程可知，EQ A19 中的贴现衰减项 $-r(S',t)\Lambda$ 与漂移导数项 $-\partial_{S'}(r S' \Lambda)$ 分部积分合并时恰好消去 $\int r S' \Lambda\,dS'$，仅留下一阶项与上述空间导数积分项）`[p.25]`。

- **成立前提**：$r(S,t)$ 与 $\sigma(S,t)$ 均为股价和时间的**确定性（路径无关）函数**；连续扩散无跳跃；市场可观测全行权价与全期限欧式 Call 价格曲面且无穷远密度足够快衰减。

---

## 三、边界条件与常见误区

1. **状态依赖利率/股息率的边界**：若利率或股息率本身具有独立随机性（stochastic interest rate / stochastic dividend），或包含路径依赖特征，则 A13–A20 不再成立，单凭静态欧式期权面无法唯一反演扩散过程 `[p.24-25]`。
2. **历史文献脉络定位 `[p.26]`**：本报告发表于 **1994 年 1 月**，与 Bruno Dupire 同月发表的 *Pricing With A Smile*（RISK, Jan 1994）各自独立建立了局部波动率理论基础，是后续所有局部波动率（Local Vol）与动态随机隐含树（Stochastic Implied Trees）研究的奠基之作。
