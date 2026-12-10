# 精读笔记：chunk_0022（Grinstead & Snell《Introduction to Probability》[p.215-225]）

## 1. 本块核心论点与完整逻辑链
本块继续第 5.2 节《重要连续密度》，完成连续概率分布生态体系的搭建：
1. **指数密度与泊松分布的深刻对偶（Gamma / Erlang 密度桥梁）**：将放射性粒子发射间隔建模为独立同分布指数变量 $X_1,X_2,\dots$，令 $S_n = \sum_{i=1}^n X_i$ 为第 $n$ 次发射时刻，给出 $S_n$ 服从整数阶 Gamma（Erlang）密度 $g_n(x)$，并由 $P(Y=n)=P(S_n \le t)-P(S_{n+1}\le t)$ 精确推出窗口 $[0,t]$ 内的计数 $Y$ 严格服从 $\text{Poisson}(\lambda t)$！再反过来利用逆变换 $Y = -\frac{1}{\lambda}\ln(\text{rnd})$ 累加至超过 $\lambda$ 来高效模拟泊松变量 [p.215-216]。
2. **M/M/1 排队论模拟（Example 5.7）**：到达间隔 $\text{Exp}(\lambda)$、服务时间 $\text{Exp}(\mu)$。模拟清晰展现稳定与爆炸的相变阈值：当 $\lambda < \mu$ 时队列维持有界且等待时间呈指数分布；当 $\lambda > \mu$ 时队长随时间无限发散 [p.216-217]。
3. **随机变量单调变换与通用逆变换采样（Theorem 5.1, Corollaries 5.1–5.2）**：严格证明 $Y=\varphi(X)$ 在严格递增/递减函数下的 CDF 与 PDF 变换公式（含雅可比导数项 $\left|\frac{d}{dy}\varphi^{-1}(y)\right|$）以及非单调特例 $Y=X^2$ 的两侧叠加法；由此立得计算机模拟一切严格单调连续 CDF 的黄金法则：$Y = F^{-1}(\text{rnd})$ [p.218-220]。
4. **正态分布、Box–Muller 采样、标准化与多维衍生密度**：定义正态密度 $\mathcal{N}(\mu,\sigma^2)$；因标准正态 CDF $\Phi$ 无初等封闭解与反函数，引入 **Box–Muller 极坐标变换**生成独立标准正态对；建立线性标准化 $Z=(X-\mu)/\sigma$ 以便查表；最后引出二维正态半径的 **Rayleigh 密度**（三维为 Maxwell 密度）与列联表独立性 **$\chi^2$ 检验**（皮尔逊卡方统计量及自由度 $(a-1)(b-1)$）[p.220-225]。

## 2. 涉及的全部数学公式、符号定义与成立前提/假设
- **指数–Gamma–泊松联系（Eqs. 5.4–5.5）**：$X_i \stackrel{\text{i.i.d.}}{\sim} \text{Exp}(\lambda)$，$S_n = \sum_{i=1}^n X_i$ 的密度与 CDF 为：
  $$g_n(x) = \frac{\lambda(\lambda x)^{n-1}}{(n-1)!}e^{-\lambda x}\ (x>0), \qquad G_n(x) = 1 - e^{-\lambda x}\sum_{k=0}^{n-1}\frac{(\lambda x)^k}{k!}$$
  故 $P(Y=n) = G_n(t) - G_{n+1}(t) = \frac{e^{-\lambda t}(\lambda t)^n}{n!}$；指数采样 $Y = -\frac{1}{\lambda}\ln(\text{rnd})$ [p.215-216]。
- **单调变换定理与密度换元（Theorem 5.1 & Corollary 5.1）**：
  - 严格递增 $\varphi$：$F_Y(y) = F_X(\varphi^{-1}(y))$，$f_Y(y) = f_X(\varphi^{-1}(y))\frac{d}{dy}\varphi^{-1}(y)$；
  - 严格递减 $\varphi$：$F_Y(y) = 1 - F_X(\varphi^{-1}(y))$，$f_Y(y) = -f_X(\varphi^{-1}(y))\frac{d}{dy}\varphi^{-1}(y)$；
  - 非单调 $Y=X^2$：$F_Y(y) = F_X(\sqrt{y}) - F_X(-\sqrt{y})$，$f_Y(y) = \frac{f_X(\sqrt{y})+f_X(-\sqrt{y})}{2\sqrt{y}}$（$y>0$）[p.218-219]。
- **逆变换采样定理（Corollary 5.2）**：若 $F$ 在 $\{0<F(y)<1\}$ 严格递增且 $U\sim\text{Unif}[0,1]$，则 $Y=F^{-1}(U)$ 的 CDF 恰为 $F$ [p.220]。
- **正态密度、标准化与 Box–Muller 变换**：
  $$f_X(x) = \frac{1}{\sqrt{2\pi}\sigma} e^{-\frac{(x-\mu)^2}{2\sigma^2}}, \qquad Z = \frac{X-\mu}{\sigma} \sim \mathcal{N}(0,1), \qquad F_X(x) = F_Z\left(\frac{x-\mu}{\sigma}\right)$$
  Box–Muller（1958）：若 $U,V \stackrel{\text{i.i.d.}}{\sim} \text{Unif}[0,1]$，则 $X=\sqrt{-2\ln U}\cos(2\pi V)$ 与 $Y=\sqrt{-2\ln U}\sin(2\pi V)$ 独立且均服从 $\mathcal{N}(0,1)$ [p.220-222]。
- **Rayleigh 密度（Example 5.9）**与 **卡方统计量（Example 5.10）**：二维独立 $\mathcal{N}(0,1)$ 点到原点距离 $r=\sqrt{x^2+y^2}$ 密度为 $f(r)=re^{-r^2/2}\ (r\ge 0)$；$a\times b$ 列联表独立性统计量 $\chi^2 = \sum_i \frac{(O_i-E_i)^2}{E_i}$ 近似服从自由度 $(a-1)(b-1)$ 的 $\chi^2$ 分布 [p.223-225]。

## 3. 关键图表、实证数据、经典案例与具体数字
- **Figure 5.7 & 5.8（`Queue` 排队模拟）**：对比 $\lambda=1, \mu=1.1$（稳定，队长在 0–60 间震荡；等待时间分布呈平滑指数衰减）与 $\lambda=1, \mu=0.9$（失控，在 $t=10000$ 时队长单调爬升至 1000+）[p.216-217]。
- **Figure 5.9**：反函数采样 $x=F_Y(y)$ 将纵轴 $[0,1]$ 均匀分布映射至横轴非均匀目标分布的几何图解 [p.220]。
- **Figure 5.10**：标准正态（$\sigma=1$）与双倍宽正态（$\sigma=2$）对比图 [p.221]。
- **Example 5.8**：正态变量 $\mu=10, \sigma=3$ 落在 $[4,16]$（即 $\mu\pm 2\sigma$）的概率为 $F_Z(2)-F_Z(-2) = .9772 - .0228 = \mathbf{.9544}$（著名的 $2\sigma$ 约 $95.4\%$ 经验法则）[p.222-223]。
- **Figure 5.11**：1000 次二维正态飞镖距离模拟直方图与 Rayleigh 曲线 $re^{-r^2/2}$ 高度吻合 [p.223-224]。
- **Table 5.8 & 5.9（微积分课程成绩与性别 319 人数据, Example 5.10）**：女 152、男 167；成绩 A(93)、B(123)、C(90)、C以下(13)。8 个格子中，女 A 实测 37 vs 期望 $44.3$，男 A 实测 56 vs 期望 $48.7$，计算卡方自由度为 $(4-1)(2-1)=3$ [p.224-225]。

## 4. 边界条件、反例、局限性与常见误区
- **非单调变换切忌直接套用 Corollary 5.1**：如 $Y=X^2$ 不是单调函数，绝不能直接代 $\varphi^{-1}(y)=\sqrt{y}$ 求导而漏掉负半支 $-\sqrt{y}$ 的概率贡献；必须先通过事件区间等价转化求 CDF 再求导 [p.219]。
- **排队系统的临界阈值 $\lambda < \mu$**：只要到达率 $\lambda$ 略高于服务率 $\mu$（如 $1$ vs $0.9$），即便单步差距看似微小，队列长度也会随时间持续线性爆炸而非稳定在高位 [p.217]。
- **卡方归一化分母的重要性**：作者专门解释为何用 $(O_i-E_i)^2/E_i$ 而非简单平方和 $(O_i-E_i)^2$：期望 $10$ 实测 $18$（偏差 $+8$）比期望 $50$ 实测 $58$（同为 $+8$）在统计学上意外得多，除以 $E_i$ 才合理度量相对偏离度 [p.225]。

## 5. 精确原文位置锚点
- 指数与泊松/Gamma 对偶、Eqs. 5.4–5.5 与排队模拟 Example 5.7（Figures 5.7–5.8）：[p.215-217]
- 函数变换 Theorem 5.1、Corollaries 5.1–5.2 与逆变换图 Figure 5.9：[p.218-220]
- 正态密度（Figure 5.10）、Box–Muller 采样、标准化与 Example 5.8（$95.44\%$）：[p.220-223]
- Rayleigh 密度（Example 5.9, Figure 5.11）与卡方检验（Example 5.10, Tables 5.8–5.9）：[p.223-225]
