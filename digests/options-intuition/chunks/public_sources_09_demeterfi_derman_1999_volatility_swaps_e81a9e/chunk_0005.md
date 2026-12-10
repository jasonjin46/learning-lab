# 精读笔记：`09_demeterfi_derman_1999_volatility_swaps.pdf` — `chunk_0005` (`[p.45-56]`)

- **来源文件**：`sources/options-intuition/public_sources/09_demeterfi_derman_1999_volatility_swaps.pdf`
- **位置锚点**：`[p.45-56]`（PDF 页 45–56，对应原报告正文 p.40–51：Appendix B *Skew Linear in Strike*、Appendix C *Skew Linear in Delta*、Appendix D *Static and Dynamic Replication of a Volatility Swap*、References 与 Selected Publications）

---

## 一、核心论点与完整推导链

本块是全文的数学心脏，用两种独立方法严格推导出**偏斜（Skew）对公平方差的解析修正公式**，并在 Appendix D 给出了**用静态方差互换最优均值-方差逼近波动率互换的闭式解与凸性误差** `[p.45-54]`：

1. **Appendix B：线性行权价偏斜（Skew Linear in Strike）的两种等价推导 `[p.45-48]`**：
   - **方法 1（期权价格微扰展开法，EQ B1–B8）**：将 $\Sigma(K) = \Sigma_0 - b(K/S_F - 1)$ 代入通用期权积分定价式（B2），按偏斜斜率 $b$ 做二阶泰勒展开（B3–B4）。由于 BS 下 Call 和 Put 具有完全相同的 Vega 与 Volga（$\partial^2 C/\partial\Sigma^2$），[0, $S^*$] 与 [$S^*$, $\infty$) 两段积分无缝拼成 $(0, \infty)$ 单一积分（B7）。换元 $z = [\ln(S_F/K) + \frac{1}{2}v_0]/\sqrt{v_0}$（其中 $v_0 = \Sigma_0^2 T$）后，惊人地发现**一阶 $b$ 项积分精确为零**，二阶 $b^2$ 项积分恰好算得系数 $3\Sigma_0^2 T$，从而证得（B8）：
     $$K_{\text{var}} = \Sigma_0^2 (1 + 3 T b^2 + \dots)$$
   - **方法 2（局部波动率期望验证法，EQ B9–B12）**：利用 $K_{\text{var}} = E[\frac{1}{T}\int_0^T \sigma^2(S,t)\,dt]$（B9）与由 Dupire 公式反演出的“隐含波动率与局部波动率关系式”（B10），对 $x = S/S_F - 1$ 展开并在对数正态分布下求各阶矩期望 $E[x^n] = e^{n(n-1)\Sigma_0^2 t/2} - \dots$，对时间积分再按 $b$ 展开，**得出完全一致的结果 $K_{\text{var}} = \Sigma_0^2(1 + 3 T b^2 + \dots)$** `[p.47-48]`！
2. **Appendix C：线性 Delta 偏斜（Skew Linear in Delta）及双斜率微笑扩展 `[p.49-52]`**：
   - 令 $\Sigma(\Delta_p) = \Sigma_0 + b(\Delta_p + \frac{1}{2})$（C1），其中 50-Delta 处波动率为 $\Sigma_0$。与 Appendix B 的关键区别在于：**现在隐含波动率通过 $\Delta_p$ 隐式依赖于 $\Sigma$ 本身（在无偏斜点处计算 $\partial^2 P/\partial b^2$ 时产生额外的 $\frac{\partial \Sigma}{\partial \Delta_p}\frac{\partial \Delta_p}{\partial \Sigma_0}$ 链式法则交叉项，见 EQ C2–C3）** `[p.49]`！
   - 换元至 $z$ 并借助正态累积分布的高斯积分恒等式（EQ C5）逐项积分，得出单斜率公式（C6），**出现了一阶线性项（正比于 $b\sqrt{T}$）与 $b^2/12$ 常数项** `[p.50-51]`。
   - **双斜率模型（Two-Slope Model, EQ C7–C9）**：允许看跌端（$\Delta_p \in [-1/2, 0]$，斜率 $b_p$）与看涨端（$\Delta_c \in [0, 1/2]$，斜率 $b_c$）拥有不同斜率（切换点取 $S^* = S_F e^{-\Sigma_0^2 T / 2}$ 以对齐 50-Delta），推出通用微笑修正公式（C9）；令 $b_c$ 变号即可把偏斜（Skew）转为双侧上翘的微笑（Smile）`[p.51-52]`。
3. **Appendix D：用静态方差互换最优复制波动率互换（最小均方误差法，EQ D1–D7） `[p.53-54]`**：
   - 试图用线性组合 $a\Sigma_T^2 + b$ 静态逼近 $\Sigma_T$，最小化期望平方误差 $\min E[(\Sigma_T - a\Sigma_T^2 - b)^2]$（D2）。
   - 假定未来已实现波动率 $\Sigma_T \sim \mathcal{N}(\bar{\Sigma}, \sigma_\Sigma)$（均值为 $\bar{\Sigma}$，**波动率之波动率标准差为 $\sigma_\Sigma$**，前提是 $\sigma_\Sigma \ll \bar{\Sigma}$ 使负波动率概率可忽略，D4）`[p.53]`：
     - 最优对冲名义斜率（对冲方差份数）为 $a = \frac{1}{2\bar{\Sigma}(1 + \sigma_\Sigma^2/\bar{\Sigma}^2)}$（D6）；
     - 最优截距（等效交割基准，即凸性调整后的公平波动率平方相关项）揭示：**当波动率本身存在不确定性 $\sigma_\Sigma > 0$ 时，静态最优对冲的最小期望平方误差随 $\sigma_\Sigma^2$ 增长，不可消除的复制误差残差为 $\frac{\sigma_\Sigma^2}{1 + 2\bar{\Sigma}^2/\sigma_\Sigma^2}$**（D7）`[p.54]`！

---

## 二、全部核心公式与成立前提

### 1. Appendix B：线性 Strike 偏斜局部波动率桥接式（EQ B10） `[p.47]`
$$\sigma^2(S,t) = \left. \frac{\Sigma/t + 2\partial_t \Sigma + 2 r K \partial_K \Sigma}{K^2\left[\partial_{KK}\Sigma + 2 d_1 \sqrt{t}(\partial_K \Sigma)^2 + \dots\right] + \frac{1}{\Sigma}\left(\frac{1}{K\sqrt{t}} + d_1 \partial_K \Sigma\right)^2} \right|_{K=S,\; t=T}$$
（即标准的 BS 隐含波动率到 Dupire 局部方差的转换公式），最终给出 $K_{\text{var}} = \Sigma_0^2(1 + 3 T b^2 + \dots)$。

### 2. Appendix C：单斜率与双斜率 Delta 偏斜公式（EQ C6, C7, C9） `[p.51-52]`
- **单斜率（C6）**：
  $$K_{\text{var}} = \Sigma_0^2 + b\Sigma_0^2\sqrt{\frac{T}{\pi}} + \frac{1}{12}b^2 + \dots$$
- **双斜率（C7, C9）**（切换点取 $S^* = S_F e^{-\Sigma_0^2 T / 2}$ 对齐 50-Delta）：
  $$K_{\text{var}} = \Sigma_0^2 + \left[\frac{1}{4}\Sigma_0(b_p - b_c) + \frac{\Sigma_0(b_p + b_c)}{2}\right]\Sigma_0\sqrt{\frac{T}{\pi}} + \frac{1}{12}\frac{b_p^2 + b_c^2}{2} + \dots$$
  当 $b_p = b_c = b$ 时，$(b_p - b_c)$ 项消去，精准退化为单斜率公式 C6；而将 $b_c$ 变号即可描述双侧上翘的微笑（Smile）`[p.52]`。

### 3. Appendix D：静态均值-方差最优对冲系数（EQ D5–D7） `[p.54]`
- 通用最优均方误差（D5）：
  $$\min E\big[(\Sigma_T - a\Sigma_T^2 - b)^2\big] = \text{Var}(\Sigma_T)\,\big[1 - \text{corr}(\Sigma_T, \Sigma_T^2)^2\big]$$
- 在 $\Sigma_T \sim \mathcal{N}(\bar{\Sigma}, \sigma_\Sigma)$ 下，由正态分布各阶矩 $E[\Sigma_T^2] = \bar{\Sigma}^2 + \sigma_\Sigma^2$、$\text{Cov}(\Sigma_T, \Sigma_T^2) = 2\bar{\Sigma}\sigma_\Sigma^2$、$\text{Var}(\Sigma_T^2) = 4\bar{\Sigma}^2\sigma_\Sigma^2 + 2\sigma_\Sigma^4$，解得最小二乘回归系数（D6）与不可消除的最小均方复制误差（D7）：
  $$a = \frac{1}{2\bar{\Sigma} + \frac{\sigma_\Sigma^2}{\bar{\Sigma}}}, \qquad b = \frac{\bar{\Sigma}}{2 + \frac{\sigma_\Sigma^2}{\bar{\Sigma}^2}}$$
  $$\min E\big[(\Sigma_T - a\Sigma_T^2 - b)^2\big] = \frac{\sigma_\Sigma^2}{1 + \frac{2\bar{\Sigma}^2}{\sigma_\Sigma^2}} \quad (\text{D7})$$
  可见 $a$ 略小于直观泰勒展开系数 $1/(2\bar{\Sigma})$，且波动率之波动率 $\sigma_\Sigma$ 越大，静态方差互换逼近波动率互换的不可消除残余方差误差越大 `[p.54]`。

---

## 三、边界条件与常见误区

1. **正态波动率假设的边界 `[p.53]`**：Appendix D 假定 $\Sigma_T \sim \mathcal{N}(\bar{\Sigma}, \sigma_\Sigma)$，仅当 $\sigma_\Sigma$ 远小于 $\bar{\Sigma}$（负波动率尾部概率可忽略）时合理；现实中更常用对数正态或 CIR/Heston 平方根方差过程 `[p.53]`。
2. **斜率定义差异勿混用 `[p.28, p.30, p.45, p.49]`**：Appendix B 中的 $b$ 是波动率对相对行权价偏离 $(K-S_F)/S_F$ 的导数（只产生 $3Tb^2$ 二阶修正）；Appendix C 中的 $b$ 是波动率对 Put Delta 的导数（产生一阶 $b\sqrt{T/\pi}$ 修正），两者量纲意义虽同为波动率单位，但数值对应关系完全不同 `[p.30]`。
