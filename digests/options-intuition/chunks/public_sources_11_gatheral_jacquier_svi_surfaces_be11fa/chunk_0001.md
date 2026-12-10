# 精读笔记：`11_gatheral_jacquier_svi_surfaces.pdf` — `chunk_0001` (`[p.1-10]`)

- **来源文件**：`sources/options-intuition/public_sources/11_gatheral_jacquier_svi_surfaces.pdf`
- **位置锚点**：`[p.1-10]`（PDF 页 1–10：Section 1 *Introduction*、Section 2 *Characterisation of static arbitrage*、Section 3 *SVI formulations* 全节与 Section 4 开篇）
- **作者与出处**：Jim Gatheral & Antoine Jacquier（arXiv:1204.0646v4, 21 Mar 2013）

---

## 一、核心论点与完整逻辑链

本块奠定了 **SVI（Stochastic Volatility Inspired）隐含波动率参数化家族**的理论根基，明确刻画了静态无套利（Static Arbitrage-Free）的两个充要数学条件，并展示了三种等价但用途各异的 SVI 参数化形态及其在原生态下的套利漏洞 `[p.1-10]`：

1. **SVI 流行于业界的三大原因与核心痛点 `[p.1-2]`**：
   - **极值行权价渐近正确性**：对于固定到期日 $t$，BS 隐含总方差在 $|k| \to \infty$ 时随对数行权价 $k := \ln(K/F_t)$ 呈**线性增长**，完美契合 Roger Lee (2004) 的矩公式（Moment Formula，斜率上限为 $2$）`[p.1]`；
   - **理论基础**：Gatheral & Jacquier (2011) 证明了 **Heston 随机波动率模型在到期时间趋于无穷大的极限微笑恰好就是 SVI** `[p.1]`；
   - **核心痛点**：业界原本认为难以给出简单的闭式（closed-form）无静态套利参数化曲面，常规逐期限拟合出的原始 SVI 参数**可能暗含日历价差套利（不同期限总方差曲线交叉）或蝶式套利（隐含概率密度出现负值）** `[p.1-2, p.9-10]`。
2. **静态无套利的严格分解：日历套利 + 蝶式套利（Definition 2.1） `[p.3-5]`**：
   - 静态无套利（等价于 Cox & Hobson 定义的风险中性测度下存在非负鞅定价）**当且仅当**同时满足两点 `[p.2-3]`：
     1. **无日历价差套利（Calendar Spread Arbitrage-Free, Lemma 2.1）**：若股息与股价成比例（使 $X_t := S_t / F_t$ 成为鞅），保持在值度 $k = \ln(K/F_t)$ 固定时，欧式 Call 价格与总方差 $w(k,t) := \sigma_{\text{BS}}^2(k,t) t$ 必须对到期时间 $t$ 单调非减，即 **$\partial_t w(k,t) \ge 0,\; \forall k \in \mathbb{R}, t > 0$** `[p.3-4]`。
     2. **每个时间切片无蝶式套利（Butterfly Arbitrage-Free, Lemma 2.2）**：等价于由 Breeden-Litzenberger 二阶导数算出的隐含风险中性概率密度 $p(k) \ge 0$ 处处非负且总积分为 $1$（即 $K \to +\infty$ 时 Call 价格收敛到 $0$，等价于 $\lim_{k\to+\infty} d_+(k) = -\infty$）`[p.4-5]`。
3. **三种等价的 SVI 单切片（Slice）参数化形态 `[p.5-8]`**：
   - **Raw SVI（原始 SVI，5 参数 $\chi_R = \{a, b, \rho, m, \sigma\}$）**：几何意义直观（$a$ 垂直平移总方差，$b$ 同时收紧两翼斜率，$\rho$ 逆时针旋转微笑，$m$ 水平右移微笑，$\sigma$ 降低平值曲率），但**在原始参数下极难写出无蝶式套利的解析条件** `[p.5-6, p.10]`。
   - **Natural SVI（自然 SVI，5 参数 $\chi_N = \{\Delta, \mu, \rho, \omega, \zeta\}$）**：通过重新尺度化分离出平值尺度 $\omega$ 与斜率曲率结构，为下一节构建无套利曲面 SSVI 奠定直接桥梁（Lemma 3.1 给出与 Raw SVI 的精确双射转换公式）`[p.6]`。
   - **SVI Jump-Wings（SVI-JW，5 参数 $\chi_J = \{v_t, \psi_t, p_t, c_t, \widetilde{v}_t\}$）**：专为交易员直觉设计，直接对应五个可感知市场特征：**平值方差 $v_t$、平值波动率偏斜 $\psi_t$、左翼（Put）斜率 $p_t$、右翼（Call）斜率 $c_t$、最小隐含方差 $\widetilde{v}_t$** `[p.6-8]`。由于现实波动率近似对数正态分布，短期限下平值**波动率偏斜** $\psi_t$ 趋于与波动率水平无关的常数，若微笑按 $1/\sqrt{w_t}$ 缩放，SVI-JW 参数随时间高度稳定，极利于长端外推（Lemma 3.2 给出由 SVI-JW 反推 Raw SVI 的闭式解，前提为凸性条件 $\beta \in [-1,1] \iff -p_t \le 2\psi_t \le c_t$）`[p.7-8]`。
4. **Raw SVI 的四次方程日历套利检验与 Axel Vogt 蝶式反例 `[p.9-10]`**：
   - **Lemma 3.3（文艺复兴数学解决日历套利）**：判断两个 Raw SVI 切片 $w(\cdot, t_1)$ 与 $w(\cdot, t_2)$ 是否相交，经两次平方消去根号后化为一个**四次多项式方程（EQ 3.7）**；利用 16 世纪 Ferrari & Cardano 的四次方程求根闭式解，可精确求出所有潜在交叉点（若无实根，则必无日历套利；若有实根，须检验是否为平方引入的增根，Remark 3.1）`[p.9]`。
   - **Example 3.1（Vogt 反例）**：给出了一组看似正常、满足 $w \ge 0$ 与严格凸性的 Raw SVI 参数，但在 $k \approx 1.0$ 附近，$g(k) < 0$（隐含概率密度为负，存在蝶式套利）`[p.10]`！

---

## 二、全部数学公式、符号定义与成立前提

### 1. 无蝶式套利核心判别函数 $g(k)$（EQ 2.1, Lemma 2.2） `[p.4-5]`
设 $w(k) \in \mathcal{C}^2(\mathbb{R})$，$d_{\pm}(k) := -\frac{k}{\sqrt{w(k)}} \pm \frac{\sqrt{w(k)}}{2}$，则隐含密度为 $p(k) = \frac{g(k)}{\sqrt{2\pi w(k)}}\exp\left(-\frac{d_-(k)^2}{2}\right)$，其中：
$$g(k) := \left(1 - \frac{k w'(k)}{2 w(k)}\right)^2 - \frac{w'(k)^2}{4}\left(\frac{1}{w(k)} + \frac{1}{4}\right) + \frac{w''(k)}{2} \quad (2.1)$$
- **充要条件**：$g(k) \ge 0$ 对所有 $k \in \mathbb{R}$ 成立，且 $\lim_{k\to+\infty} d_+(k) = -\infty$（确保看涨期权随行权价趋于无穷而归零，密度积分为 1）`[p.4-5]`。

### 2. 三种等价 SVI 表达式与互转公式 `[p.5-8]`
1. **Raw SVI（EQ 3.1）**：
   $$w(k; \chi_R) = a + b\left\{\rho(k - m) + \sqrt{(k - m)^2 + \sigma^2}\right\}$$
   前提：$a \in \mathbb{R},\; b \ge 0,\; |\rho| < 1,\; m \in \mathbb{R},\; \sigma > 0$，且非负条件 $a + b\sigma\sqrt{1-\rho^2} \ge 0$ `[p.5]`。
2. **Natural SVI（EQ 3.2）**：
   $$w(k; \chi_N) = \Delta + \frac{\omega}{2}\left\{1 + \zeta\rho(k - \mu) + \sqrt{(\zeta(k - \mu) + \rho)^2 + (1 - \rho^2)}\right\}$$
   前提：$\omega \ge 0,\; \Delta \in \mathbb{R},\; \mu \in \mathbb{R},\; |\rho| < 1,\; \zeta > 0$ `[p.6]`。
   - **互转关系（EQ 3.3–3.4）**：
     $$(a,b,\rho,m,\sigma) = \left(\Delta + \frac{\omega}{2}(1-\rho^2),\; \frac{\omega\zeta}{2},\; \rho,\; \mu - \frac{\rho}{\zeta},\; \frac{\sqrt{1-\rho^2}}{\zeta}\right)$$
     $$(\Delta,\mu,\rho,\omega,\zeta) = \left(a - \frac{\omega}{2}(1-\rho^2),\; m + \frac{\rho\sigma}{\sqrt{1-\rho^2}},\; \rho,\; \frac{2b\sigma}{\sqrt{1-\rho^2}},\; \frac{\sqrt{1-\rho^2}}{\sigma}\right)$$
3. **SVI-JW（EQ 3.5, Lemma 3.2）**：
   - 令 $w_t := v_t t$，由 Raw SVI 定义：
     $$v_t = \frac{a + b(-\rho m + \sqrt{m^2+\sigma^2})}{t},\quad \psi_t = \frac{1}{\sqrt{w_t}}\frac{b}{2}\left(-\frac{m}{\sqrt{m^2+\sigma^2}}+\rho\right),\quad p_t = \frac{b(1-\rho)}{\sqrt{w_t}},\quad c_t = \frac{b(1+\rho)}{\sqrt{w_t}},\quad \widetilde{v}_t = \frac{a + b\sigma\sqrt{1-\rho^2}}{t}$$
   - 反演公式（$m \ne 0$ 时，先算 $b = \frac{\sqrt{w_t}}{2}(c_t + p_t),\; \rho = 1 - \frac{p_t\sqrt{w_t}}{b},\; \beta := \rho - \frac{2\psi_t\sqrt{w_t}}{b} \in [-1,1],\; \alpha := \text{sign}(\beta)\sqrt{\frac{1}{\beta^2}-1}$）：
     $$a = \widetilde{v}_t t - b\sigma\sqrt{1-\rho^2}, \quad m = \frac{(v_t - \widetilde{v}_t)t}{b\left\{-\rho + \text{sign}(\alpha)\sqrt{1+\alpha^2} - \alpha\sqrt{1-\rho^2}\right\}}, \quad \sigma = \alpha m$$
     （若 $m = 0$，则 $b, \rho, a$ 同上，而 $\sigma = (v_t t - a)/b$）`[p.8]`。

---

## 三、关键算例与边界/常见误区

- **Axel Vogt 反例数值（Example 3.1, EQ 3.8, Fig. 1） `[p.10]`**：
  - 参数：$(a, b, m, \rho, \sigma) = (-0.0410, 0.1331, 0.3586, 0.3060, 0.4153)$，$t=1$。
  - 验证非负性：$a + b\sigma\sqrt{1-\rho^2} = -0.0410 + 0.1331 \times 0.4153 \times \sqrt{1 - 0.3060^2} = -0.0410 + 0.0526 = +0.0116 \ge 0$（总方差严格为正且微笑函数严格凸！）；然而在右侧 $k \approx 1.0$ 附近 **$g(k)$ 跌破 0**（见 Fig. 1 右图），存在明确的蝶式套利（负概率密度）`[p.10]`！
- **常见误区 1**：以为只要满足 Raw SVI 的非负条件 $a + b\sigma\sqrt{1-\rho^2} \ge 0$ 和微笑严格凸性，就不会有静态套利——Vogt 反例彻底证伪了这一直觉 `[p.5, p.10]`。
- **常见误区 2**：直接用四次方程 EQ 3.7 有实根就断定存在日历套利——平方操作可能制造虚假增根（spurious roots），必须代回原式 EQ 3.6 核验（Remark 3.1）`[p.9]`。
- **前提边界**：Lemma 2.1 要求**股息与股价成比例**（或无股息）；绝对美元分红下，固定货币度 $k = \ln(K/F_t)$ 的总方差未必单调非减 `[p.3-4]`。
