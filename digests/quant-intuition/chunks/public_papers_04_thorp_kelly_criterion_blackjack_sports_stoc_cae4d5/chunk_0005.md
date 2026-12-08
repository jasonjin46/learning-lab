# 精读笔记：Thorp (2006) — The Kelly Criterion in Blackjack, Sports Betting, and the Stock Market | Chunk 5 (p.37-44)

> **文献来源**：Edward O. Thorp (2006), *"Chapter 9: The Kelly Criterion in Blackjack, Sports Betting, and the Stock Market"*, *Handbook of Asset and Liability Management, Volume 1*, Elsevier, pp. 421–428。
> **本块覆盖**：原 PDF 第 37–44 页（全书第 421–428 页），对应 Appendix A（续）、Appendix B（式 3.1 完整推导）、Appendix C（期望达标时间的逆高斯分布精确推导）及全篇参考文献（References）。

---

## 1. 本块核心论点与完整推导逻辑链

### 1.1 Appendix A（续）：首达时间各阶矩所需的广义高斯积分递推[p.37]
1. **互易对称性**：对 $I_0(a^2, b^2) = \int_0^\infty \exp[-(a^2x^2 + b^2/x^2)]\,dx$ 作倒数换元 $x = 1/u$（$dx = -du/u^2$），得 $I_0(a^2, b^2) = I_{-2}(b^2, a^2)$，立即给出 $I_{-2}(a^2,b^2) = I_0(b^2,a^2) = \frac{\sqrt{\pi}}{2|b|}e^{-2|ab|}$（Eq. A.1）。
2. **分部积分递推**：对 $I_0$ 施以分部积分（令 $U=\exp[\cdot], V=x$，边界项在 $0$ 与 $\infty$ 均趋零），得 $I_0(a^2,b^2) = 2a^2 I_2(a^2,b^2) - 2b^2 I_{-2}(a^2,b^2)$，从而解出 $I_2(a^2,b^2)$ 的闭式表达，并指出所有偶数阶定积分 $I_{2k}$ 及对应不定积分 $J_{2k}$ 均可由此递推求解。

### 1.2 Appendix B：标准布朗运动线性边界首达概率公式（3.1）的严格推导[p.37-39]
1. **出发定理（Malmquist 1954; Paranjape & Park 1973）**：对标准布朗运动 $X(t)$（$a \neq 0, b > 0$），在给定终点 $X(T)=s$（$s \le aT+b$）的条件下，路径在整个 $[0,T]$ 内始终不超过直线 $at+b$ 的条件概率为 $1 - \exp\left(-\frac{2b(aT+b-s)}{T}\right)$；若 $s > aT+b$ 则为 $0$。
2. **全期望积分与配方变换**：对 $X(T) \sim N(0, T)$ 求期望并拆分为两项高斯积分，对第二项指数配方并作平移换元 $u = s - 2b$，再用 $1$ 减去“永不越界概率”即得越界概率 Eq. (B.1)。
3. **三类边界特例与极限检验**：
   - 当 $a=0, b>0$（水平边界），化归为经典反射原理 $P(\sup_{0\le t\le T} X(t) \ge b) = \sqrt{\frac{2}{\pi T}}\int_b^\infty e^{-v^2/2T}dv$（Tucker 1967, p.261）；
   - 当 $a>0, T\to\infty$（正斜率上飘边界），第一项积分趋 $0$、第二项趋 $1$，得永续触及概率 $e^{-2ab} < 1$（直接支撑正文 §3.2 的回撤公式 Eq. 3.2）；
   - 当 $a<0, T\to\infty$（负斜率下压边界），永续触及概率恒为 $1$。
4. **标准化改写**：令 $\alpha = a\sqrt{T}, \beta = b/\sqrt{T}$（满足 $ab = \alpha\beta$），立即将 Eq. (B.1) 写成正文 Eq. (3.1) 形式 $N(-\alpha-\beta) + e^{-2ab}N(\alpha-\beta)$，并验证在 $\alpha,\beta > 0$ 时严格小于 $1$。

### 1.3 Appendix C：期望达标时间 $n(\lambda, f) = (\ln\lambda)/g(f)$ 的完整解析证明[p.39-43]
1. **预备积分验证（Abramowitz & Stegun 1964）**：引用手册公式 7.4.33（Eq. C.1）与 7.4.3（Eq. C.2），分别验证了 $I_0(a^2,b^2) = \frac{\sqrt{\pi}}{2|a|}e^{-2|ab|}$ 的极限一致性，并通过对误差函数 $\text{erf}$ 求导直接核验了定积分 Eq. (C.3) 的原函数正确性。
2. **推导首达时间的概率密度函数（逆高斯 / Wald 分布）**：
   - 考察目标达到情形（$b > 0, a < 0$），验证 CDF $F(T) = N(-\alpha-\beta) + e^{-2ab}N(\alpha-\beta)$ 满足 $\lim_{T\to 0} F(T) = 0$ 且 $\lim_{T\to\infty} F(T) = 1$。
   - 对 $T$ 求导计算 $f(T) = F'(T)$：两项中含 $\pm \frac{1}{2}aT^{-1/2}$ 的导数项在乘以 $e^{-ab}$ 与 $e^{-2ab}\cdot e^{ab} = e^{-ab}$ 后**精确抵消**，剩下极其简洁且恒正的**逆高斯（Inverse Gaussian）密度函数**：
     $$f(T) = \frac{b e^{-ab}}{\sqrt{2\pi}} T^{-3/2} \exp\left(-\frac{a^2 T + b^2/T}{2}\right) > 0$$
   - 由此不仅得到解析密度，而且由于对一切 $a$（包括 $a<0$）均有 $f(T)>0$，补全了将 Eq. (3.1) 从 $\alpha,\beta>0$ 延拓至 $a<0$ 的严格合法性验证。
3. **计算期望首达时间 $E_\infty$ 与映射到离散试验次数**：
   - 作换元 $x = \sqrt{T}$（$dT = 2x\,dx$），将期望积分 $E_\infty = \int_0^\infty T f(T)\,dT$ 转化为 $I_0(a^2/2, b^2/2)$。
   - 由于 $a<0, b>0$ 故 $|ab| = -ab$，指数因子 $e^{-ab} e^{-|ab|} = e^{|ab|-|ab|} = 1$ 完美消去，得出极其优美的结论：**$E_\infty = b/|a|$**（几何上恰好等于边界直线 $aT+b$ 与水平轴 $X(t)=0$ 的交点横坐标）。
   - 代回抛硬币参数 $a = -m/s^2, b = \ln\lambda$（$\lambda = C/X_0$），得方差时间尺度下的期望时间 $E_\infty = (\ln\lambda)s^2/g(f)$；由于每次试验贡献 $s^2$ 个方差时间单位，除以 $s^2$ 即得期望试验次数 $n(\lambda, f) = (\ln\lambda)/g(f)$。因 $g(f)$ 在 $f^*=p-q$ 唯一最大化，故 $n(\lambda, f)$ 在 $f^*$ 唯一最小化。

### 1.4 参考文献体系（References）[p.44]
全篇共列出 **29 篇**经典文献，完整勾勒出凯利准则跨学科的四大理论与实践支柱：
- **概率论与随机过程**：Feller (1966)、Cox & Miller (1965)、Tucker (1967)（以及附录 B 正文引用的 Malmquist 1954、Paranjape & Park 1973）；
- **信息论、凯利与组合理论**：Kelly (1956)、Breiman (1961)、Markowitz (1959)、McEnally (1986)、Rotando & Thorp (1992)、Browne (1996, 1997)、Quaife (1995)、Kritzman (1998)、Black & Scholes (1973)；
- **21 点与博彩量化**：Thorp (1962, 1966, 1969, 1971, 1984)、Thorp & Kassouf (1967)、Thorp & Walden (1966)、Griffin (1979)、Wong (1994)、Hecht (1995)；
- **市场数据与巴菲特复利研究**：Ibbotson Associates (1998)、Associates First Capital (1998)、*Institutional Investor* (1998)、Buffett & Clark (1997)、Hagstrom (1994, 2004)、Kilpatrick (1994)、Lowenstein (1995)。

---

## 2. 数学公式、符号定义与成立前提

| 公式编号 / 名称 | 数学表达式（LaTeX） | 符号定义 | 成立前提与假设 |
|---|---|---|---|
| 广义高斯积分闭合解 Eq.(A.1) & (C.2) [p.37, p.39-40] | $I_0(a^2,b^2) = \frac{\sqrt{\pi}}{2|a|}e^{-2|ab|}$<br>$I_{-2}(a^2,b^2) = \frac{\sqrt{\pi}}{2|b|}e^{-2|ab|}$<br>$I_2(a^2,b^2) = \frac{\sqrt{\pi}}{4a^2}e^{-2|ab|}\left(\frac{1}{|a|}+2|b|\right)$ | $I_n(a^2,b^2) \equiv \int_0^\infty x^n \exp(-(a^2x^2+b^2/x^2))dx$ | 实数 $a \neq 0, b \neq 0$（复域下需 $\Re a^2 > 0, \Re b^2 > 0$） |
| 线性边界越界积分式 Eq.(B.1) [p.38-39] | $P\left(\sup_{0\le t\le T}[X(t)-(at+b)]\ge 0\right) = \frac{1}{\sqrt{2\pi T}}\int_{aT+b}^\infty e^{-s^2/2T}ds + e^{-2ab}\frac{1}{\sqrt{2\pi T}}\int_{-\infty}^{aT-b} e^{-u^2/2T}du$<br>$= N(-\alpha-\beta) + e^{-2ab}N(\alpha-\beta)$ | $X(t)$：标准布朗运动；$\alpha = a\sqrt{T},\; \beta = b/\sqrt{T}$；$N(\cdot)$：标准正态 CDF | $b > 0$；对 $a > 0, a = 0, a < 0$ 均成立（Appendix C 证得对 $a < 0$ 亦单调有效） |
| 有限区间误差函数原函数 Eq.(C.1) & (C.3) [p.39-40] | $\int_0^x \exp(-(a^2t^2+b^2/t^2))dt = \frac{\sqrt{\pi}}{4a}\left[e^{2ab}(\text{erf}(ax+b/x)-1) + e^{-2ab}(\text{erf}(ax-b/x)+1)\right]$ | $\text{erf}(z) \equiv \frac{2}{\sqrt{\pi}}\int_0^z e^{-t^2}dt$ | 实数 $a > 0, b > 0, x > 0$ |
| 线性边界首达时间密度函数（逆高斯分布）[p.42] | $f(T) = F'(T) = \frac{b e^{-ab}}{\sqrt{2\pi}} T^{-3/2} \exp\left(-\frac{a^2 T + b^2/T}{2}\right)$ | $T > 0$：首达时刻（方差时间单位） | $b > 0$；当 $a < 0$ 时 $\int_0^\infty f(T)dT = 1$（正则概率分布）；当 $a > 0$ 时总积分 $= e^{-2ab} < 1$（存在永不触达概率） |
| 期望首达时间与期望试验次数 [p.42-43] | $E_\infty = \int_0^\infty T f(T)\,dT = \frac{b}{|a|}$<br>$n(\lambda, f) = \frac{E_\infty}{s^2} = \frac{\ln \lambda}{g(f)}$ | $\lambda = C/X_0 > 1$（归一化财富目标）；$a = -m/s^2 < 0,\; b = \ln\lambda > 0$；$m = g(f) > 0$ | 连续布朗运动近似离散非对称步长对数随机游走；仅在正漂移 $m = g(f) > 0$ 且大步数（CLT 有效）下渐近精确 |

---

## 3. 实证数据、图表结论与具体案例

本块为纯数学附录（Appendix A–C）与参考文献（References），**不包含新增实证样本或图表**，但提供了两项关键的理论对照校验：
1. **公平赌博（零漂移）下的无限等待时间验证（与 Feller 赌徒破产时长公式交叉印证）**[p.43]：
   - 在 $E_\infty = b/|a|$ 中令漂移率趋于 $0$（$a \to 0^-$），期望首达时间 $E_\infty \to +\infty$。
   - Thorp 将其与 Feller (1966) 公平硬币赌徒破产期望局数公式 $D = z(a - z)$（$z$ 为初始资本，$0$ 为破产，$a$ 为目标上限）交叉印证：当对手资本无限（$a \to \infty$）时，$\lim_{a\to\infty} D(a) = +\infty$，完全一致。
2. **文献索引核查事实（诚实记录）**[p.44]：
   - 通读全篇正文、全部 3 个附录与全部 29 条参考文献后确认：**Thorp (2006) 本章未收录 Paul Samuelson 的任何文献，亦未在文中讨论 Samuelson 对凯利准则的批评与反驳**（该著名学术论战见于 Samuelson 1971/1979 及 Thorp/Ziemba 的其他文献，绝不可错误归因于本篇 PDF）。

---

## 4. 边界条件、反例、局限性与常见误区

1. **连续近似对离散非对称步长的误差局限**[p.43]：Appendix C 末尾作者坦诚说明，利用布朗运动和中心极限定理（CLT）近似抛硬币对数游走时，离散试验的向上步长 $\ln(1+f)$ 与向下步长 $\ln(1-f)$ **并不对称**（$|\ln(1-f)| > \ln(1+f)$），因此 $n(\lambda,f)=(\ln\lambda)/g(f)$ 仅在连续情形严格精确，在离散情形下是渐近近似（且忽略到达边界时的离散越界 overshoot）。
2. **$a > 0$ 与 $a = 0$ 时首达时间分布的退化/亏损性**[p.41, p.43]：
   - 当 $a > 0$（漂移背离目标边界，即 $g(f) < 0$ 或用于向上逃离的向下回撤边界），$\lim_{T\to\infty} F(T) = e^{-2ab} < 1$，首达时间以正概率 $1 - e^{-2ab}$ 取 $+\infty$（永远无法到达），因此期望首达时间为无穷大。
   - 当 $a = 0$（无漂移公平博弈），虽然 $\lim_{T\to\infty} F(T) = 2N(0) = 1$（几乎必然会触达），但尾部按 $T^{-3/2}$ 缓慢衰减，导致期望到达时间依然发散至 $+\infty$。
3. **积分公式符号域限制**[p.39]：在 Eq. (C.1) 中必须满足 $a > 0$（实域），否则右边符号为负而左边被积函数恒正，出现矛盾；而在推广至任意非零实数时须加绝对值 $|a|, |b|$（如 Eq. A.1 与 C.2）。
4. **原文印刷笔误核查记录（阅读校验备注）**：
   - [p.38, L152 & L156] 原文将参数小写 `b` 误印为大写 `B`（`aT + B - s` 与 `s > aT + B`）。
   - [p.39, L314 & L317] 原文将标准正态密度函数 $\phi(x)$ 误印为 `α(x)`。
   - [p.42, L679] 原文推导 $T f(T)$ 最后一行将 `T^{-1/2}` 误印为 `T^{1/2}`（下一行 L693 积分式立刻恢复了正确的 $T^{-1/2}$！）。
   - [p.43, L789] 原文 `as ↓ -∞` 漏印变量 `a`（应为 `as a ↓ -∞`）；[p.43, L797] `lim_{a↓0+} E_∞(a,b) = +∞` 笔误，此处 $a < 0$，应为 $a \uparrow 0^-$；[p.43, L839] `increasing by well` 应为 `increasingly well` 的排版笔误。

---

## 5. 原文位置锚点索引

- `[p.37 / L7-L132]`：Appendix A（续）——Eq. (A.1) 倒数换元与分部积分推导 $I_{-2}(a^2,b^2)$ 与 $I_2(a^2,b^2)$。
- `[p.37-39 / L133-L318]`：Appendix B——Howard Tucker 笔记、Malmquist (1954) / Paranjape & Park (1973) 条件越界公式、配方推导 Eq. (B.1)、$a=0 / a>0 / a<0$ 极限与标准化 Eq. (3.1)。
- `[p.39-41 / L319-L575]`：Appendix C 前半——Abramowitz & Stegun (1964) Eq. (C.1)-(C.3) 验证与 $F(T)$ 各符号域边界检验。
- `[p.41-43 / L576-L842]`：Appendix C 后半——逆高斯首达密度 $f(T)=F'(T)$ 推导、积分得 $E_\infty = b/|a|$、Feller 公平博弈无限时长印证、换算离散期望步数 $n(\lambda,f)=(\ln\lambda)/g(f)$ 与非对称步长 CLT 讨论。
- `[p.44 / L844-L893]`：References——全部 29 篇参考文献（核实无 Samuelson 文献）。
