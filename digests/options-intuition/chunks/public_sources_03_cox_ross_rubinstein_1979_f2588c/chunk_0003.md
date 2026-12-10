# 精读笔记：Cox, Ross & Rubinstein (1979)《Option Pricing: A Simplified Approach》chunk_0003 [p.20-29]

> 原文锚点：`public_sources/03_cox_ross_rubinstein_1979.pdf` [p.20-29]（期刊原页 p.248-257，Section 5 后半–Section 6 中段）

---

## 一、本块核心论点与完整逻辑链

本块是 CRR (1979) 数学含量最核心的部分，它完成了从离散二叉树到连续时间 **Black-Scholes 公式** 和 **Cox-Ross (1975) 纯跳跃过程公式** 的严格极限统一，并正式把模型推广至**含股息美式看涨期权的向后动态规划算法**：

1. **连续对数收益率的一二阶矩匹配（Continuous Limit Setup）** `[p.20-21]`：
   - 取连续复利对数收益率 $\ln u$（概率 $q$）和 $\ln d$（概率 $1-q$）。$n$ 步后 $\ln(S^*/S) = j\ln(u/d) + n\ln d$，其均值与方差为 $\hat{\mu} n = [q\ln(u/d)+\ln d]n$ 和 $\hat{\sigma}^2 n = q(1-q)[\ln(u/d)]^2 n$。
   - 令总日历时间 $t$ 固定，步数 $n \to \infty$（步长 $h = t/n \to 0$），为使极限均值和方差收敛到真实股票的对数收益率均值 $\mu t$ 与方差 $\sigma^2 t$，作者给出著名的 **CRR 参数化选择** `[p.21]`（注：p.21 第 244 行处原公式块因扫描缺失，但 p.22 第 436 行与 p.24 第 680 行明确复现了全部表达式）：
     $$u = e^{\sigma\sqrt{t/n}},\quad d = e^{-\sigma\sqrt{t/n}} = 1/u,\quad q = \frac{1}{2} + \frac{1}{2}\left(\frac{\mu}{\sigma}\right)\sqrt{\frac{t}{n}}$$
     在此选取下，$\hat{\mu}n = \mu t$ 对所有 $n$ 精确成立，且 $\hat{\sigma}^2 n = [\sigma^2 - \mu^2 (t/n)]t \to \sigma^2 t$。
2. **通过中心极限定理证明：二项式期权公式 $\to$ Black-Scholes 公式** `[p.21-26]`：
   - 首先验证林德伯格/李雅普诺夫型三阶矩条件（偏度等高阶矩相对标准差趋零）：$\frac{q|\ln u - \hat{\mu}|^3 + (1-q)|\ln d - \hat{\mu}|^3}{\hat{\sigma}^3 \sqrt{n}} = \frac{(1-q)^2+q^2}{\sqrt{q(1-q)n}} \to 0$，从而对数收益率标准化后收敛到标准正态分布（股价收敛至对数正态分布）。
   - **关键点（风险中性概率 $p$ 替代真实概率 $q$）** `[p.23-26]`：将同一套中心极限定理应用于风险中性概率 $p = (\hat{r}-d)/(u-d)$（其中 $\hat{r}=r^{t/n}$）。虽然 $p \neq q$（导致 $\hat{\mu}_p \neq \hat{\mu}$），但作者在脚注 11 `[p.25]` 指出一个精妙事实：**极限标准差 $\hat{\sigma}_p\sqrt{n} \to \sigma\sqrt{t}$ 依然等于真实波动率，而极限漂移 $\hat{\mu}_p n \to (\ln r - \frac{1}{2}\sigma^2)t$ 则彻底抹去了真实漂移率 $\mu$！**
   - 由此证得 $\Phi[a; n, p] \to N(x - \sigma\sqrt{t})$ 且 $\Phi[a; n, p'] \to N(x)$，直接推导出 Black-Scholes 公式（含连续 $\Delta \to N(x)$ 与债券项 $-Kr^{-t}N(x-\sigma\sqrt{t})$，见脚注 12 `[p.26]`），并在脚注 13 `[p.26]` 展示离散差分方程泰勒展开后即退化为 Black-Scholes 偏微分方程（PDE）。
3. **另一种极限：离散二叉树 $\to$ Cox-Ross (1975) 纯跳跃过程（Log-Poisson）** `[p.26-27]`：
   - 若不令 $u, d$ 对称趋于 $1$，而是设 $u = u$（常数大跳）、$d = e^{\zeta(t/n)}$（平时平滑微调）、$q = \lambda(t/n)$（罕见事件强度 $\lambda$），则中心极限定理三阶矩条件**不再成立**，股价极限分布变为对数泊松分布（log-Poisson），从而在同一个二叉树框架下直接导出跳跃过程期权定价公式（使用互补泊松分布 $\Psi[x; y]$，原文 OCR 印作 `Y[x; y]`）。
4. **含恒定股息率的美式看涨期权定价与动态规划倒推** `[p.27-29]`：
   - 假设每个已知除息日（$v=1$）按当时股价支付恒定比例股息 $\delta$（OCR 印作 `6` 或 `8`），除息后股价变为 $u(1-\delta)^v S$ 或 $d(1-\delta)^v S$。
   - **重要转折**：当 $v=1$ 且深度实值（$d(1-\delta)S > K$）时，继续持有的对冲价值 $[pC_u+(1-p)C_d]/\hat{r} = (1-\delta)S - K/\hat{r}$ 可能**小于**立即行权收益 $S-K$！因此存在临界股价 $\tilde{S}$（原文 OCR 印作 `S` 带波浪号或误识为 `3`），当 $S > \tilde{S}$ 时**立即提前行权是最优的**（且 $\delta$ 越高、利率越低、行权价越低，$\tilde{S}$ 越低）。
   - 虽然含股息美式看涨没有简单闭式解，但利用可重组二项树格点 $C(n, i, j)$ 从到期 $i=0$ 逐期向 $i=n$ 倒推，每步取 `max(立即行权内在价值, 风险中性折现继续持有价值)`，即可精确求得数值解与对冲比率 $\Delta$。

---

## 二、涉及的全部数学公式、符号定义与成立前提

| 公式 / 概念 | 数学表达 | 符号定义与成立前提（含 OCR 还原说明） | 原文锚点 |
|---|---|---|---|
| **CRR 连续极限参数化** | $u = e^{\sigma\sqrt{t/n}},\quad d = e^{-\sigma\sqrt{t/n}},\quad q = \frac{1}{2} + \frac{1}{2}\left(\frac{\mu}{\sigma}\right)\sqrt{\frac{t}{n}}$ | $\mu t, \sigma^2 t$ 分别为时间 $t$ 内对数收益率的实证均值与方差；要求 $n$ 足够大以使 $0 < q < 1$（且 $p \in (0,1)$） | `[p.21-22, p.24]` |
| **风险中性极限均值与方差** | $\hat{\mu}_p n \to (\ln r - \frac{1}{2}\sigma^2)t$<br>$\hat{\sigma}_p \sqrt{n} \to \sigma\sqrt{t}$ | $r$ 为单位日历时间 $1+\text{无风险利率}$（故 $\ln r$ 即连续复利无风险利率）；$\sigma$ 与真实漂移 $\mu$ 无关（注 11） | `[p.25]` |
| **Black-Scholes 期权定价公式（CRR 记号）** | $C = S\,N(x) - K r^{-t} N(x - \sigma\sqrt{t})$<br>$x \equiv \dfrac{\ln(S / K r^{-t})}{\sigma\sqrt{t}} + \frac{1}{2}\sigma\sqrt{t}$ | $N(\cdot)$ 为标准正态 CDF；$r^{-t}$ 即贴现因子 $e^{-r_c t}$；前提：无分红、连续交易、常数波动率与利率、无跳空 | `[p.23]` |
| **Black-Scholes PDE（脚注 13）** | $\frac{1}{2}\sigma^2 S^2 \frac{\partial^2 C}{\partial S^2} + (\ln r) S \frac{\partial C}{\partial S} - (\ln r)C - \frac{\partial C}{\partial t} = 0$ | 边界条件 $C^* = \max[0, S^* - K]$（注：此处 $t$ 为剩余到期时间，故 $\partial C/\partial t$ 项为负号；OCR 扫描把部分 PDE 符号吞掉，原文在 p.26 脚注 13） | `[p.26 脚注13]` |
| **纯跳跃过程期权公式（Cox-Ross 1975）** | $u = u,\quad d = e^{\zeta(t/n)},\quad q = \lambda(t/n)$<br>$C = S\,\Psi[x; y] - K r^{-t} \Psi[x; y/u]$<br>$y = \dfrac{(\ln r - \zeta)ut}{u - 1},\quad x = \lceil \frac{\ln(K/S) - \zeta t}{\ln u} \rceil^+$ | $\Psi[x; y] = \sum_{k=x}^\infty \frac{e^{-y}y^k}{k!}$ 为互补泊松分布（OCR 印作 `Y`）；$\zeta$ 为无跳跃时的平滑漂移率（OCR 印作 `{` 或 `c`），$\lambda$ 为跳跃强度（OCR 印作 `1`）；仅当跳幅度常数且只含单向跳跃时成立 | `[p.26-27]` |
| **含恒定股息率的美式看涨倒推** | $C(n,i,j) = \max\Big[u^j d^{n-i-j}(1-\delta)^{\nu(n,i)}S - K,\ \dfrac{p C(n,i-1,j+1) + (1-p)C(n,i-1,j)}{\hat{r}}\Big]$ | $i$ 为距到期剩余期数（$i=0,\dots,n$）；$\nu(n,i) = \sum_{k=1}^{n-i} v_k$ 为前 $n-i$ 期内经历的除息次数；$\delta$ 为已知恒定股息率；终端 $C(n,0,j)=\max[0, u^j d^{n-j}(1-\delta)^{\nu(n,0)}S - K]$ | `[p.28-29]` |

---

## 三、关键洞察、推导细节与 OCR 校勘提示

1. **为什么连续极限中“真实概率 $q$ 和风险中性概率 $p$ 的极限标准差竟然一样，但均值不同”？** `[p.25 脚注11]`：
   - 从代数上看，$\hat{\sigma}_p\sqrt{n} = \sqrt{p(1-p)}\ln(u/d)\sqrt{n} = \sqrt{p(1-p)}\cdot 2\sigma\sqrt{t}$。随着 $n \to \infty$，只要 $\hat{r}=r^{t/n}$ 与 $u, d$ 满足缩放关系，无论用 $q$ 还是 $p$，它们都会以 $O(n^{-1/2})$ 的速度趋近于 $1/2$！因此 $\sqrt{p(1-p)} \to 1/2$，从而极限方差只取决于步幅 $\sigma$，不受概率漂移影响（吉尔萨诺夫定理 Girsanov Theorem 的初等二项式显现！）。
   - 与此相反，均值对概率偏向 $1/2$ 的 $O(n^{-1/2})$ 偏离极为敏感，于是 $p$ 把漂移改写成了 $\ln r - \frac{1}{2}\sigma^2$（可用 $\ln E_p[S^*/S] = \hat{\mu}_p n + \frac{1}{2}\hat{\sigma}_p^2 n = t\ln r$ 一行验算）。
2. **连续跳跃极限为何破坏中心极限定理？** `[p.26]`：
   - 在正态极限下，每一步变动是 $O(n^{-1/2})$ 级别的微小波动；而在跳跃极限下，$u$ 保持有限大常数，一旦发生就是实质性跳变，只是概率按 $\lambda t/n$ 缩放。此时单步分布极度偏斜，CLT 的三阶矩衰减条件失效，极限成为稀疏事件主导的泊松过程。
3. **本块提取文本中的 OCR 伪影忠实说明**：
   - 原 PDF 为 1979 年印刷版双栏/单栏扫描件：p.21 第 244 行处关于 $u,d,q$ 的居中公式行未被 OCR 文本层拾取（但其在 p.22 第 436 行及 p.24 第 680 行给出）；p.26 脚注 13 的差分方程与 Black-Scholes PDE 公式行在 OCR 中部分符号缺失（`(!I!)c.+(,Zq>c-x=0` 为离散差分方程的残缺识别，PDE 本体紧随其后为空行）；p.27 的 $\lambda, \zeta, \Psi$ 分别被 OCR 识作 `1`, `{`/`c`, `Y`；p.28 的 $\delta$ 识作 `6`/`8`、$\tilde{S}$ 识作 `3` 或 `S`。以上均已对照论文前后文一致的代数关系予以标注说明，未凭空杜撰。

---

## 四、边界条件、反例、局限性与常见误区

1. **常见误区：认为只要细分步数 $n \to \infty$ 就一定收敛到 Black-Scholes** `[p.20, p.26-27]`：
   - 极限归属完全取决于 $u, d, q$ 随 $n$ 的缩放方式！若令每步大跳一次（概率 $O(1/n)$），得到的不是 Black-Scholes 连续扩散，而是**对数泊松跳跃模型**。
2. **含股息情形下，美式看涨为什么不再满足“永不提前行权”？** `[p.28]`：
   - 持有期权虽然能享受看跌保护（相当于推迟支付行权价 $K$ 赚取无风险利息，且拥有下行不亏损的保险价值），但**期权持有人拿不到股票派发的股息 $\delta S$**，且除息日股价会强制下跌。当除息在即且期权深度实值（保险价值趋近于零）时，省下的利息 $K(1 - 1/\hat{r})$ 抵不上即将损失的股息 $\delta S$，此时必须提前行权抢息！
3. **固定金额股息 vs 恒定股息率的计算复杂性边界** `[p.29]`：
   - 只有当股息政策为**恒定股息率 $\delta$** 时，无论先涨后跌还是先跌后涨，除息后的节点依然完美重合（路径无关，`recombining tree`），计算量仅为 $O(n^2)$。
   - 若股息政策改为固定美元金额（例如每次派息 $\$1$）或路径依赖规则，树枝会在除息后分裂不重合，节点数呈指数级爆炸（p.29-30 过渡处提示“enumeration will be more complicated”）。
