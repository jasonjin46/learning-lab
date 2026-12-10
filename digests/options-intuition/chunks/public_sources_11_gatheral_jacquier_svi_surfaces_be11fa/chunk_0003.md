# 精读笔记：`11_gatheral_jacquier_svi_surfaces.pdf` — `chunk_0003` (`[p.21-27]`)

- **来源文件**：`sources/options-intuition/public_sources/11_gatheral_jacquier_svi_surfaces.pdf`
- **位置锚点**：`[p.21-27]`（PDF 页 21–27：Section 5.2 *Calibration of SVI parameters*、Section 5.3 *Interpolation and extrapolation*、Section 5.4 *A calibration example*、Section 6 *Summary and conclusion* 与 References）

---

## 一、核心论点与完整逻辑链

本块将前两部分的理论成果落地为一套**可直接用于交易台生产的端到端 SVI 曲面校准、无套利时间插值/外推算法，并在真实 SPX 期权数据上验证效果** `[p.21-25]`：

1. **防日历套利的跨度量化指标与“两步法”校准配方（Section 5.2） `[p.21]`**：
   - **交叉度（Crossedness, Definition 5.1）**：给定两个相邻期限 $t_2 > t_1$ 的 SVI 切片 $\chi_1, \chi_2$，先利用 Lemma 3.3 的四次方程闭式求出所有真实交叉点 $k_1 < \dots < k_n$（最多 $n \le 4$ 个）；然后在各区间中点与左右延伸点 $\widetilde{k}_i$ 评估总方差倒挂幅度 $c_i = \max[0, w(\widetilde{k}_i;\chi_1) - w(\widetilde{k}_i;\chi_2)]$，取最大值为 `crossedness`（若无交点则交叉度为 $0$）`[p.21]`。
   - **三步校准配方（Calibration Recipe） `[p.21]`**：
     1. 由市场中间价隐含波动率通过 BS 公式算出中间价期权价格；
     2. 先拟合一个**全局平方根 SSVI（square-root SVI，即 $\gamma = 1/2$）** 曲面作为初始猜测（保证起步即接近无套利且参数平滑）；
     3. 从该初始猜测出发，逐期限（由短到长或由长到短，实证差异极小）优化 SVI 参数以最小化期权价格平方误差，同时对**与前后切片交叉（crossedness）施加重罚项**，并按 Section 5.1 消除单切片蝶式套利 `[p.21]`。
2. **保证无静态套利的期限间插值与两端外推定理（Section 5.3, Lemma 5.1） `[p.21-23]`**：
   - **难点**：即使在离散到期日 $t_1 < t_2$ 上两个切片均无蝶式套利且满足 $w(k, t_2) \ge w(k, t_1)$，普通对隐含波动率或总方差做线性插值**未必保证中间期限 $t \in (t_1, t_2)$ 不产生蝶式套利**！
   - **Lemma 5.1 证明的构造性无套利插值法**：在**保持对数在值度 $k = \ln(K_i/F_i)$ 不变**的前提下，对**标准化未折现 Call 价格 $C_i / K_i$（等价于 $C_i / F_i$）做线性凸组合（EQ 5.1–5.3）**，插值权重 $\alpha_t = \frac{\sqrt{\theta_{t_2}} - \sqrt{\theta_t}}{\sqrt{\theta_{t_2}} - \sqrt{\theta_{t_1}}} \in [0,1]$ 采用平值总方差的平方根（使平值波动率插值几乎精确一致）`[p.22]`。
     - **证明核心**：由于线性组合权重 $\alpha_t \in [0,1]$ 且关于 $t$ 单调递减，日历单调性 $\partial_t(C_t/K_t) \ge 0$ 自动满足；利用链式法则恒等式 $K^2 \partial_{KK} f = \partial_{kk} f - \partial_k f$，得出插值后的二阶导 $\frac{K_t^2}{F_t}\partial_{KK}C_t$ 恰好是两边界正二阶导数的非负凸组合，**从而严格保证所有插值到期日 $t \in (t_1, t_2)$ 同时无日历套利与无蝶式套利** `[p.22-23]`！
   - **短端与长端外推（Extrapolation） `[p.23]`**：
     - **极短端 $[0, t_1]$**：$t_0 = 0$ 处 Call 价格即为内在价值，直接套用 Lemma 5.1 在 $[0, t_1]$ 之间插值，严格无静态套利 `[p.23]`；
     - **极长端 $t > t_n$**：先将最后一片 $t_n$ 重新校准为无蝶式套利的 SSVI 形态，然后取单调递增（如渐近线性于时间 $t$）的 $\theta_t$，令 **$w(k, \theta_t) = w(k, \theta_{t_n}) + \theta_t - \theta_{t_n}$**；由 Theorem 4.3 直接保证全长端外推严格无静态套利 `[p.23]`！
3. **SPX 真实期权市场校准实证（Section 5.4, Fig. 3–4） `[p.23-25]`**：
   - 数据样本：**2011 年 9 月 15 日下午 3:00**（四巫日/三巫日前一天）SPX 全部 **14 个到期日**（从次日早盘到期的 $T = 0.0027$ 年即约 1 天，一直到 $T = 2.26$ 年）的买卖报价（bid/ask IV）`[p.23-25]`。
   - **Fig. 3（仅用初始猜测 Square-Root SVI）**：除极短端外已大体贴合，但在 $T = 0.0027$、$0.099$、$0.18$、$0.25$ 处拟合线略微偏离买卖价差带 `[p.24]`。
   - **Fig. 4（执行 Section 5.2 完整配方后）**：从 $T = 0.019$（约 1 周）到 $T = 2.26$ 年的全部 13 个期限几乎完美穿过所有买卖价差（bid-ask spread）内部，无任何交叉与蝶式套利；**唯独第 1 个到期日 $T = 0.0027$（仅剩十几个小时且面临次日早盘开盘结算！）除外** `[p.23-25]`！

---

## 二、全部数学公式、符号定义与成立前提

1. **交叉度区间评估点（Section 5.2） `[p.21]`**：
   设两切片的真实/候选交点排序为 $k_1 < k_2 < \dots < k_n$（$n \le 4$）：
   $$\widetilde{k}_1 := k_1 - 1, \quad \widetilde{k}_i := \frac{1}{2}(k_{i-1} + k_i)\;\;(2 \le i \le n), \quad \widetilde{k}_{n+1} := k_n + 1$$
   $$\text{Crossedness} := \max_{1 \le i \le n+1} \max\big[0,\; w(\widetilde{k}_i; \chi_1) - w(\widetilde{k}_i; \chi_2)\big]$$
2. **无套利 Call 价格线性插值公式（Lemma 5.1, EQ 5.1–5.3） `[p.22-23]`**：
   $$\frac{C_t}{K_t} = \alpha_t \frac{C_1}{K_1} + (1 - \alpha_t)\frac{C_2}{K_2} \iff \frac{C_t}{F_t} = \alpha_t \frac{C_1}{F_1} + (1 - \alpha_t)\frac{C_2}{F_2}, \quad \alpha_t := \frac{\sqrt{\theta_{t_2}} - \sqrt{\theta_t}}{\sqrt{\theta_{t_2}} - \sqrt{\theta_{t_1}}} \in [0, 1]$$
   其中 $K_i = F_i e^k,\; K_t = F_t e^k$，二阶导数凸组合守恒式：
   $$\frac{K_t^2}{F_t}\frac{\partial^2 C_t}{\partial K_t^2} = \alpha_t \frac{K_1^2}{F_1}\frac{\partial^2 C_1}{\partial K_1^2} + (1 - \alpha_t)\frac{K_2^2}{F_2}\frac{\partial^2 C_2}{\partial K_2^2} \ge 0$$
   - **成立前提**：两边界切片 $w(k, t_1)$ 与 $w(k, t_2)$ 自身均无蝶式套利（$\partial_{KK} C_i \ge 0$），且对所有 $k$ 满足 $w(k, t_2) \ge w(k, t_1)$（即无日历套利）；平值总方差插值 $\theta_t$ 单调非减 `[p.22]`。

---

## 三、边界条件、实证局限与常见误区

1. **极短期限（隔夜/次日早盘到期 $T=0.0027$）的 SVI 失效边界 `[p.23-25]`**：
   - 在 Section 5.4 的 SPX 实证中，唯一拟合不够完美的就是 $T = 0.0027$（三巫日前一天下午 3 点，面对次日早盘开盘结算的合约）。在极短到期窗口下，买卖价差极宽、离散行权价粒度效应与隔夜跳空/集合竞价微观结构主导了期权价格（对比 `07_cboe_spx_am_settlement`），使得光滑五参数曲线难以完美拟合全部点 `[p.23, p.25]`。
2. **目标函数选择对极短期限的敏感性 `[p.21]`**：
   - 正文提示，按从短到长还是从长到短逐片校准几乎没有差别，但**目标函数（如期权价格误差 vs Vega 加权误差 vs 隐含波动率误差）的选取在极短到期日切片上会产生明显差异** `[p.21]`。
3. **动态无套利（Dynamic Arbitrage）仍待未来研究 `[p.2, p.24]`**：
   - 本文彻底解决了**静态无套利（Static Arbitrage-Free）**曲面构建与校准问题，但作者在结论（Section 6）明确指出：**如何给 SVI 曲面参数赋予无动态套利的时间演化动力学（dynamics）仍留待未来研究** `[p.24]`。
4. **常见误区——“直接对相邻期限 SVI 的参数或总方差 $w$ 线性插值一定安全” `[p.21-22]`**：
   - 即使两个无套利切片不相交，对参数或 $w(k,t)$ 直接线性插值**并不能自动保证中间切片的密度非负（$g(k) \ge 0$）**；只有按照 Lemma 5.1 在**等价归一化 Call 价格空间**进行凸组合再反解 BS 隐含波动率，才能从数学上严格封堵插值生成的蝶式套利 `[p.22-23]`。
