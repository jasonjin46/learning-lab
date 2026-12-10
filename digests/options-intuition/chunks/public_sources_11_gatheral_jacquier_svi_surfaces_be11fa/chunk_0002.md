# 精读笔记：`11_gatheral_jacquier_svi_surfaces.pdf` — `chunk_0002` (`[p.11-20]`)

- **来源文件**：`sources/options-intuition/public_sources/11_gatheral_jacquier_svi_surfaces.pdf`
- **位置锚点**：`[p.11-20]`（PDF 页 11–20：Section 4 *Surface SVI: A surface free of static arbitrage* 全节与 Section 5.1 *How to eliminate butterfly arbitrage*）

---

## 一、核心论点与完整逻辑链

本块贡献了全论文最核心的突破：**构造了一大类具有简单闭式表达且解析保证“绝对无静态套利”的 SVI 曲面族——SSVI（Surface SVI）**，并给出了**消除任何给定 SVI 切片蝶式套利的建设性算法** `[p.11-20]`：

1. **SSVI（Surface SVI）的本质思想：以 ATM 总方差 $\theta_t$ 替代日历时间 $t$ `[p.11]`**：
   - 令 $\theta_t := \sigma_{\text{BS}}^2(0, t)t$ 为平值（ATM）隐含总方差（直接可从市场期限结构观测），相当于采用随机从属时间（volatility clock / variance time）。
   - SSVI 对应于 Natural SVI 参数取 $\chi_N = \{0, 0, \rho, \theta_t, \varphi(\theta_t)\}$（EQ 4.1），其中 $\varphi(\theta)$ 是仅依赖 $\theta$ 的平滑正函数，`[p.11]`。
   - **直观物理特征（EQ 4.2–4.3） `[p.11]`**：
     - 微笑仅当 $\rho = 0$ 时以平值为中心左右对称（与随机波动率下零相关则对称一致）；
     - 零时刻极限微笑为 $w(k, \theta_0) = \frac{1}{2}\varphi_0(\rho k + |k|)$（$\varphi_0 = \lim_{\theta\to 0}\theta\varphi(\theta)$）：$\varphi_0 = 0$ 对应纯随机波动率扩散模型（如 Heston），而 $\varphi_0 > 0$ 产生 V 型零时刻微笑，对应含跳跃过程及现实经验曲面 `[p.11]`。
2. **SSVI 无日历套利充要定理（Theorem 4.1） `[p.12-13]`**：
   - 将 $\partial_\theta w(k, \theta)$ 写成 $\frac{1}{2}[\psi_0(x,\rho) + \gamma(\theta)\psi_1(x,\rho)]$（其中 $x = k\varphi(\theta),\; \gamma(\theta) = \partial_\theta(\theta\varphi(\theta))/\varphi(\theta)$），通过精准划分 $\psi_1$ 的正负区间 $\mathcal{D}_\rho$ 并求极值，**首次给出充要条件**：
     1. ATM 总方差单调非减：$\partial_t \theta_t \ge 0$；
     2. 总方差偏斜非减（下界 $0$）且隐含方差偏斜增幅受控（上界 $(1+\sqrt{1-\rho^2})/\rho^2$）：
        $$0 \le \partial_\theta(\theta\varphi(\theta)) \le \frac{1}{\rho^2}\left(1 + \sqrt{1 - \rho^2}\right)\varphi(\theta)$$
3. **SSVI 无蝶式套利充分（且近乎必要）定理（Theorem 4.2 & Lemma 4.2） `[p.14-16]`**：
   - 将 $g(k)$ 改写为 $g(z) = \frac{f(z)}{64(z^2 + 2z\rho + 1)^{3/2}}$（$z = \varphi k$），分情况拆解验证只要满足两个极简不等式：**$\theta\varphi(\theta)(1+|\rho|) < 4$** 与 **$\theta\varphi(\theta)^2(1+|\rho|) \le 4$**，就能保证 $g(k) \ge 0$ 且 $\lim_{k\to+\infty} d_+(k) = -\infty$ `[p.14-15]`！
   - **Lemma 4.2 与 Remark 4.3 证明该条件“几乎是充要的”**：通过渐近展开 $k \to \pm\infty$ 下的 $g(k)$，证明条件 1 中的 $4$ 正好对应 Roger Lee 渐近斜率上限 $2$（因 $w \sim \frac{1\pm\rho}{2}\theta\varphi(\theta)|k|$），是**严格必要条件**（只放宽到 $\le 4$）；而条件 2 在条件 1 取等号时也是**紧的（tight）** `[p.16]`！
4. **Heston-like 与幂律（Power-law）$\varphi(\theta)$ 典型实例及时间平移扩展（Theorem 4.3） `[p.13-14, p.16-19]`**：
   - **Example 4.1（类 Heston 曲线）**：$\varphi(\theta) = \frac{1}{\lambda\theta}(1 - \frac{1-e^{-\lambda\theta}}{\lambda\theta})$，满足无日历套利，且无蝶式套利条件简化为 **$\lambda \ge (1+|\rho|)/4$**（Remark 4.5）`[p.13-14, p.17]`。
   - **Example 4.2（幂律曲线）**：$\varphi(\theta) = \eta\theta^{-\gamma}$，$0 < \gamma < 1$。特别地当 $\gamma = 1/2$ 时，由 Lemma 4.1 可知 SVI-JW 参数 $\psi_t, p_t, c_t$ 完全不随到期时间 $t$ 变化（满足经验 $1/\sqrt{t}$ 偏斜律）！但纯幂律只在有限最大到期 $t \le t_0^*$ 内无套利；若修正为 **$\varphi(\theta) = \frac{\eta}{\theta^\gamma(1+\theta)^{1-\gamma}}$（EQ 4.5）**，只需 **$\eta(1+|\rho|) \le 2$** 即可使**全期限 $[0, \infty)$ 彻底无静态套利** `[p.14, p.16-17]`！
   - **Theorem 4.3（模型无关平移扩展）**：在任何无静态套利 SSVI 曲面 $w(k,\theta_t)$ 上叠加一个非负单调递增的纯时间函数 $\alpha_t$（$\alpha_t \ge 0, \partial_t\alpha_t \ge 0$），新曲面 **$w_\alpha(k,\theta_t) = w(k,\theta_t) + \alpha_t$ 依然严格无静态套利**！（用极精细的微积分不等式证明 $g_\alpha(k) \ge 0$，Remark 4.6 指出它可帮每个切片多匹配一个市场特征）`[p.17-19]`。
5. **实务核心算法：如何消除任意 SVI 切片的蝶式套利（Section 5.1） `[p.19-20]`**：
   - 给定任意 SVI-JW 切片 $\{v_t, \psi_t, p_t, c_t, \widetilde{v}_t\}$，**固定市场最可信的三个参数（ATM 方差 $v_t$、ATM 偏斜 $\psi_t$、左翼 Put 斜率 $p_t$）**，将最难校准的右翼 Call 斜率 $c_t$ 与最小方差 $\widetilde{v}_t$ 按 Lemma 4.1 强制设为保证无蝶式套利的 SSVI 对应值：
     $$c'_t = p_t + 2\psi_t, \qquad \widetilde{v}'_t = v_t \frac{4 p_t c'_t}{(p_t + c'_t)^2}$$
   - 然后通过连续性在区间 $(c'_t, c_t)$ 与 $(\widetilde{v}_t, \widetilde{v}'_t)$ 内做最小化期权价差（附带重罚蝶式套利项）的优化，即可在尽量贴合原市场微笑的同时**100% 消除蝶式套利**（Example 5.1 成功修复了 Vogt 病态微笑）`[p.19-20]`。

---

## 二、全部数学公式、符号定义与成立前提

1. **SSVI 定义（EQ 4.1） `[p.11]`**：
   $$w(k, \theta_t) = \frac{\theta_t}{2}\left\{1 + \rho\varphi(\theta_t)k + \sqrt{(\varphi(\theta_t)k + \rho)^2 + (1-\rho^2)}\right\}$$
   关联的 SVI-JW 参数（Lemma 4.1）`[p.13]`：
   $$v_t = \frac{\theta_t}{t},\quad \psi_t = \frac{1}{2}\rho\sqrt{\theta_t}\varphi(\theta_t),\quad p_t = \frac{1}{2}\sqrt{\theta_t}\varphi(\theta_t)(1-\rho),\quad c_t = \frac{1}{2}\sqrt{\theta_t}\varphi(\theta_t)(1+\rho),\quad \widetilde{v}_t = \frac{\theta_t}{t}(1-\rho^2)$$
2. **SSVI 静态无套利四准则（Corollary 4.1） `[p.16]`**：
   1. $\partial_t \theta_t \ge 0,\; \forall t > 0$；
   2. $0 \le \partial_\theta(\theta\varphi(\theta)) \le \frac{1}{\rho^2}(1+\sqrt{1-\rho^2})\varphi(\theta),\; \forall \theta > 0$；
   3. $\theta\varphi(\theta)(1+|\rho|) < 4,\; \forall \theta > 0$；
   4. $\theta\varphi(\theta)^2(1+|\rho|) \le 4,\; \forall \theta > 0$。
   - **用 SVI-JW 表达的等价蝶式无套利条件（Remark 4.2） `[p.15]`**：
     $$\sqrt{v_t t}\max(p_t, c_t) < 2, \quad (p_t + c_t)\max(p_t, c_t) \le 2$$
     （注：对照 `p.15` 核对：由 Lemma 4.1，$p_t + c_t = \sqrt{\theta}\varphi$，$\max(p_t,c_t) = \frac{1}{2}\sqrt{\theta}\varphi(1+|\rho|)$，$\sqrt{v_t t} = \sqrt{\theta}$，故 $\sqrt{\theta}\cdot\frac{1}{2}\sqrt{\theta}\varphi(1+|\rho|) = \frac{1}{2}\theta\varphi(1+|\rho|) < 2 \iff \theta\varphi(1+|\rho|) < 4$；而 $(p_t+c_t)\max(p_t,c_t) = \frac{1}{2}\theta\varphi^2(1+|\rho|) \le 2 \iff \theta\varphi^2(1+|\rho|) \le 4$，完美等价！）。

---

## 三、关键算例、边界条件与常见误区

1. **Vogt 病态切片修复算例（Example 5.1, Fig. 2） `[p.20]`**：
   - 原 Vogt SVI-JW 参数：$(v_t, \psi_t, p_t, c_t, \widetilde{v}_t) = (0.01742625, -0.1752111, 0.6997381, 1.316798, 0.0116249)$。
   - 保证无蝶式套利的 SSVI 锚点：$(c_t^o, \widetilde{v}_t^o) = (0.3493158, 0.01548182)$（检查：$c_t^o = 0.6997381 + 2(-0.1752111) = 0.3493159$，完全一致！）。
   - 优化后的最小偏差无套利解：$(c_t^*, \widetilde{v}_t^*) = (0.8564763, 0.0116249)$（保留了 $\widetilde{v}_t$ 不变，仅把过陡的 Call 翼斜率从 $1.3168$ 下调至 $0.8565$，便令 $g(k)$ 处处非负，见 Fig. 2）`[p.20]`。
2. **Remark 5.1（平移定理 $\alpha_t$ 的适用边界） `[p.20]`**：
   - Theorem 4.3 的 $\alpha_t$ 必须严格非负（$\alpha_t > 0$ 等价于 $v_t(1-\rho^2) < \widetilde{v}_t$，即实际最小方差高于对应 SSVI 最小方差），Vogt 案例恰好违背了此不等式，故无法靠简单加 $\alpha_t$ 拯救 `[p.20]`。
3. **纯幂律 $\varphi(\theta)=\eta\theta^{-\gamma}$ 的长端套利悬崖（Remark 4.4） `[p.16-17]`**：
   - 若直接用纯幂律 $\eta\theta^{-\gamma}$ 拟合所有到期日，当 $\gamma \in (0, 1/2)$ 时超过临界时间 $t_0^* \wedge t_1^*$ 必出现蝶式套利；当 $\gamma \in (1/2, 1)$ 时在极短端 $t < t_1^*$ 也会违背条件 4；即使 $\gamma = 1/2$ 也只能在 $t \le t_0^*$ 内有效——因此工业界生产环境必须使用修正后的全局有界函数（EQ 4.5）`[p.16-17]`。
