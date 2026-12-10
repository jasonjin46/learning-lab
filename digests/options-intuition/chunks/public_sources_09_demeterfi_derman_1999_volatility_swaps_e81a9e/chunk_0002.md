# 精读笔记：`09_demeterfi_derman_1999_volatility_swaps.pdf` — `chunk_0002` (`[p.11-21]`)

- **来源文件**：`sources/options-intuition/public_sources/09_demeterfi_derman_1999_volatility_swaps.pdf`
- **位置锚点**：`[p.11-21]`（PDF 页 11–21，对应原报告正文 p.6–16：Section I *Replicating Variance Swaps: First Steps* 全章及 Section II *Replicating Variance Swaps: General Results* 前半部分）

---

## 一、核心论点与完整逻辑链

本块用两种互补的路径推导了**方差互换的静态期权 + 动态股票复制定理** `[p.11-21]`：

### 路径一：Section I——Black-Scholes 世界下的“恒定 Variance Vega”直觉推导 `[p.11-18]`
1. **单只期权的痛点**：在 BS 世界（暂设 $r=0, q=0$）中，单只期权价格仅通过总方差 $v = \sigma^2 \tau$（$\tau = T - t$）依赖波动率与时间。其对方差的敏感度（**variance vega**，$V = \partial C / \partial(\sigma^2)$）在平值处呈尖峰，股价一旦偏离行权价 $K$ 便迅速衰减为零（Fig. 1a）`[p.11, p.13]`。
2. **如何消除 $V$ 对股价 $S$ 的依赖？**
   - 观察单只期权的 $V \propto S \sqrt{\tau} \exp(-d_1^2/2)$，**峰值高度本身正比于 $S$（即正比于行权价 $K$）**，且各期权在相邻区间的贡献重叠宽度也正比于 $K$（对数等距下 $\Delta K \propto K$）`[p.12]`！
   - 因此，若按**与行权价平方成反比（$1/K^2$）**的权重把所有行权价的看跌期权（$K < S^*$）和看涨期权（$K > S^*$）加总（Eq. 3–4），重叠累加效应正好抵消单只期权随 $K$ 增大的峰值，得到一个**在所有行权价区间内对股价 $S$ 完全恒定不变的 Variance Vega：$V = \tau / 2$**（Fig. 1b–h, Eq. 5）`[p.12-14]`！
3. **$\Pi$ 组合 = 静态远期 + 空头对数合约（Log Contract） `[p.14-16]`**：
   - 将权重乘以 $2/T$ 归一化后（EQ 6），到期损益恰好分解为两部分：
     1. $1/S^*$ 份交割价为 $S^*$ 的标准远期合约（线性部分 $(S - S^*)/S^*$，可一次性静态对冲，完全不含波动率风险）；
     2. **空头 1 份对数合约（Log Contract，$- \frac{2}{T}\ln(S_T/S^*)$）**，它承担了全部的波动率敏感性 `[p.15]`。
   - **对数合约的美妙希腊字母性质（EQ 8–12） `[p.16-17]`**：
     - $\text{Variance Vega } V = \frac{T-t}{T}$：仅随时间线性衰减至 0，完全与股价 $S$ 无关；
     - $\text{Theta } \theta = -\frac{1}{T}\sigma^2$：常数级时间价值衰减；
     - $\text{Delta } \Delta = -\frac{2}{T}\frac{1}{S}$：对应**时刻保持做多总市值恒为 $\$(2/T)$ 的股票**；
     - $\text{Gamma } \Gamma = \frac{2}{T}\frac{1}{S^2}$：平滑函数，且恒满足 BS PDE 平衡式 $\theta + \frac{1}{2}\Gamma S^2 \sigma^2 = 0$（EQ 12），即每天赚取的 Gamma 收益精确锁定当日真实已实现方差，抵消固定 Theta 损耗！`[p.16-17]`。

### 路径二：Section II——无须 BS 假设的 Itô 引理模型无关一般证明 `[p.20-21]`
- 放弃 BS 恒定波动率假设，只要求标的股价服从**连续扩散过程（允许任意局部/随机波动率与漂移 $\mu(t,\dots), \sigma(t,\dots)$，唯一禁止跳空）**：$dS_t / S_t = \mu(t,\dots)dt + \sigma(t,\dots)dZ_t$（EQ 13）`[p.20]`。
- 对 $\ln S_t$ 直接应用 **Itô 引理**（EQ 18）：
  $$d(\ln S_t) = \left(\mu - \frac{1}{2}\sigma^2\right)dt + \sigma\,dZ_t$$
- 将 EQ 13 减去 EQ 18，**随机漂移项 $\mu\,dt$ 与随机扰动项 $\sigma\,dZ_t$ 神奇地同时完美相消**，仅余纯粹的瞬时方差（EQ 19）：
  $$\frac{dS_t}{S_t} - d(\ln S_t) = \frac{1}{2}\sigma^2\,dt \quad (\text{EQ 19})$$
- 这条路径无关（path-by-path）的恒等式意味着：**无论波动率如何随机起伏、也无论股价走到哪里，只要没有跳空，连续保持 $1/S_t$ 股（即恒定 $1 美元市值）股票多头再平衡 + 静态卖空对数合约，就能 100% 精确捕获总已实现方差** `[p.21]`！

---

## 二、全部数学公式与成立前提

1. **BS 单个看涨期权的 Variance Vega（脚注 2） `[p.11]`**：
   $$V = \frac{\partial C_{\text{BS}}}{\partial(\sigma^2)} = \frac{S\sqrt{\tau}}{2\sigma}\,\frac{\exp(-d_1^2/2)}{\sqrt{2\pi}}, \quad d_1 = \frac{\ln(S/K) + \frac{1}{2}\sigma^2\tau}{\sigma\sqrt{\tau}}\;\;(r=0)$$
2. **$1/K^2$ 期权组合的 BS 价值与对数合约分解（EQ 3–6） `[p.14-15]`**：
   $$\Pi(S_T, 0) = \frac{S_T - S^*}{S^*} - \ln\left(\frac{S_T}{S^*}\right), \qquad \Pi(S,\sigma,\tau) = \frac{2}{T}\left[ \frac{S - S^*}{S^*} - \ln\left(\frac{S}{S^*}\right) + \frac{\tau}{T}\sigma^2\cdot\frac{T}{2} \right] \text{（即 }\frac{2}{T}[\dots] + \frac{\tau}{T}\sigma^2\text{）}$$
   - **纯对数合约（EQ 8）**：$L(S,\sigma,t,T) = \frac{2}{T}\left[-\ln\left(\frac{S}{S^*}\right) + \frac{T-t}{T}\cdot\frac{T}{2}\sigma^2\right]$（注：核对 EQ 8 原式：`2/T * [ -log(S/S*) ] + (T-t)/T * σ^2`，即 $t=0, S=S^*$ 时价值直接等于 $\sigma^2$）`[p.16]`。
   - **对数合约净复制损益（EQ 7）**：$\text{Payoff} = \sigma_R^2 - \sigma_I^2$ `[p.16]`。
3. **一般连续扩散下方差互换公平价格定义（EQ 14–17） `[p.20-21]`**：
   $$V = \frac{1}{T}\int_0^T \sigma^2(t,\dots)\,dt, \qquad K_{\text{var}} = E^{\mathbb{Q}}[V] = \frac{1}{T} E^{\mathbb{Q}}\left[\int_0^T \sigma^2(t,\dots)\,dt\right]$$
   - **成立前提**：连续扩散过程（**无跳跃 no jumps**）；连续再平衡；无限连续行权价 $[0, \infty)$；零股息（加入已知连续股息仅小幅修正远期/对数项）`[p.20-21]`。

---

## 三、边界条件与关键图表启示

1. **有限行权价间距与有限范围的“皱褶”与“悬崖”效应（Fig. 3, p.18-19） `[p.18-19]`**：
   - Fig. 3a（无限连续行权价）：3 个月方差互换的 Variance Vega 形成完美平滑斜面（仅随 $\tau$ 线性下降，与 $S$ 完全无关）。
   - Fig. 3b（行权价 $\$75$–$\$125$，步长 $\$1$）：一旦股价 $S$ 走出 $[75,125]$ 区间，Vega 迅速塌缩归零，不再累积方差（越接近到期越陡峭）。
   - Fig. 3c（行权价 $\$20$–$\$200$，步长 $\$10$）：虽然范围变宽，但行权价间距过粗导致 Vega 曲面在行权价之间出现明显波浪形**褶皱（corrugations）**，且越临近到期褶皱越剧烈 `[p.18-19]`！
2. **Section I 直观法在存在波动率偏斜（Skew）时的失效 `[p.18]`**：
   - Section I 推导全盘依赖 BS 常数波动率公式，无法直接解释市场存在 Skew 时各行权价隐含波动率不同如何加总；因此必须进入 Section II 的 Itô 引理一般推导（无需假设 BS 常数波动率）`[p.18, p.20]`。
