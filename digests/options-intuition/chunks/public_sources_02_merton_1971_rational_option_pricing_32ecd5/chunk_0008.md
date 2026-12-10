# 精读笔记：Merton (1971)《Theory of Rational Option Pricing》chunk_0008 [p.85-96]

> 原文锚点：`public_sources/02_merton_1971_rational_option_pricing.pdf` [p.85-96]（原稿第 40–44 页，Section VII 结尾：连续可变行权价；Section VIII：美式看跌期权估值；Section IX [原文误印 IV]：向下敲出看涨期权，Figure 3）
> *注：偶数页 p.86, 88, 90, 92, 94, 96 为空白页；p.91 为 Figure 3 扫描图页。*

---

## 一、本块核心论点与完整逻辑链

本块展示了 Merton PDE 框架惊人的通用威力，一口气攻克三大进阶期权定价难题：**连续递增行权价权证**、**永续美式看跌期权精确闭式解**，以及**障碍期权鼻祖——向下敲出看涨期权（Down-and-Out Call）的有限期与永续解析解**：

1. **连续变化的行权价 $E(\tau)$ 等价于“人工合成利率”** `[p.85]`：
   - 设无股息权证行权价随剩余期限减少而递增（即 $\dot{E} = dE/dt = -dE/d\tau > 0$，或记 $E' = dE/d\tau < 0$；注：第 24 行原文印作 `dE/dr = -dE/dt = -E < 0` 应为 $dE/d\tau < 0$）。
   - 做归一化变量代换 $X = S/E(\tau),\ F(X,\tau) = W(S,\tau;E(\tau))/E(\tau)$，代入 PDE 得到式 (47)：其结构与“固定行权价但具有时变无风险利率 $\eta(\tau) = r - \dot{E}/E$”的权证**完全同构**！
   - 只要 $\int_0^\tau \eta(s)ds = r\tau + \ln[E(\tau)/E(0)] \ge 0$（即 $E(\tau) \ge E(0)e^{-r\tau}$），就对应正的有效贴现利率，因而**永不提前行权**，其现值直接等于“行权价固定为最终到期价 $E(0)$、常利率 $r$ 的欧式期权”（只依赖最终行权价 $E(0)$，与中间如何变化无关，除非 $\eta(\tau)$ 过负触发提前行权）。
2. **美式看跌期权（Section VIII）与永续美式看跌精确闭式解** `[p.85, p.87, p.89]`：
   - 在无股息常利率下，美式看跌价格 $G(S,\tau;E)$ 满足同一基本 PDE (48)：$\frac{1}{2}\sigma^2 S^2 G_{11} + rSG_1 - rG - G_2 = 0$，但面临自由边界 $G \ge \max[0, E-S]$。有限期 $\tau$ 无闭式解。
   - **永续美式看跌（$\tau = \infty$）精确求解** `[p.87, p.89]`：时间导数项 $G_2 = 0$，PDE 退化为常微分方程 (49)，在区间 $C \le S < \infty$ 上有通解 $G = a_1 S + a_2 S^{-\gamma}$，其中 $\gamma \equiv 2r/\sigma^2 > 0$。
   - 由无穷远边界 $G(\infty)=0$ 得 $a_1 = 0$；由行权边界 $G(C) = E - C$ 得 $G(S) = (E-C)(S/C)^{-\gamma}$（式 51）。
   - 再由持有人价值最大化（$\partial G/\partial C = 0$）一举解出**最优行权临界股价** $C^* = \dfrac{\gamma E}{1 + \gamma}$ 与**永续美式看跌闭式解**（式 52），并当场验证其自动满足高接触平滑粘贴条件 $G_1(C^*, \infty; E) = -1$！
3. **障碍期权鼻祖：向下敲出看涨期权（Down-and-Out Call, Section IX，原文误印为 IV.）** `[p.89, p.93, p.95]`：
   - 合约规定若股价在到期前触及或跌破敲出线 $B[\tau] = b E e^{-\eta \tau}$（$\eta \ge 0,\ 0 \le b \le 1$），期权**立即作废**。
   - 仅需将标准 BS PDE 的下边界条件 $f(0,\tau;E)=0$ 替换为吸收壁边界 $f(B[\tau], \tau; E) = 0$（式 53a），通过指数平移变换 $x = \ln(S/B[\tau])$ 化为半无穷域热传导方程 (54)，用镜像法/傅里叶变换求得**有限期闭式解（式 55）**！式 (55) 清楚地拆成“标准欧式看涨期权价值”减去“向下敲出折价项”。
   - 取永续且敲出价恒定（$\tau=\infty, \eta=0$）极限，得到极简公式 $f(S) = S - bE (S/bE)^{-\gamma}$（式 57），并揭示一个反直觉性质：**虽然它的弹性 $> 1$（仍是杠杆证券），但价格曲线关于正股价 $S$ 是凹函数（concave），而非普通看涨期权的凸函数！**

---

## 二、涉及的全部数学公式、符号定义与成立前提

| 公式 / 模型 | 数学表达 | 符号定义与成立前提（含 OCR 校勘） | 原文锚点 |
|---|---|---|---|
| **式 (47) 连续调价约化 PDE** | $\frac{1}{2}\sigma^2 X^2 F_{11} + \eta(\tau) X F_1 - \eta(\tau) F - F_2 = 0$<br>$\eta(\tau) \equiv r - \frac{\dot{E}}{E} = r + \frac{dE/d\tau}{E}$ | $X = S/E(\tau),\ F = W/E(\tau)$；注：原文把 $\eta(\tau)$ 识作 `n(T)`、`E'/E` 符号方向应确保 $\int_0^\tau \eta(s)ds = r\tau + \ln[E(\tau)/E(0)] \ge 0$ 时免提前行权 | `[p.85]` |
| **式 (48)-(52) 永续美式看跌闭式解** | $\frac{1}{2}\sigma^2 S^2 G'' + rS G' - rG = 0\quad (S \ge C)$<br>通解：$G(S) = (E-C)(S/C)^{-\gamma},\quad \gamma = \dfrac{2r}{\sigma^2}$<br>最优边界：$C^* = \dfrac{\gamma}{1+\gamma} E = \dfrac{2r}{2r+\sigma^2}E$<br>价格：$G(S,\infty;E) = \dfrac{E}{1+\gamma}\left[\dfrac{(1+\gamma)S}{\gamma E}\right]^{-\gamma}$ | 无股息、常利率 $r>0$、常方差 $\sigma^2>0$；在 $S \le C^*$ 时立即行权得 $E-S$；满足 $G'(C^*) = -1$；注：p.89 式 (52) 分数线外系数 OCR 识为 `--|\|`，实为 $\frac{E}{1+\gamma}$（可由 $(E-C^*)(S/C^*)^{-\gamma}$ 代入 $C^*=\frac{\gamma E}{1+\gamma}$ 精确验算：$E-C^* = \frac{E}{1+\gamma}$） | `[p.87, p.89]` |
| **式 (53)-(55) 有限期向下敲出看涨** | $B[\tau] = bEe^{-\eta\tau},\ f(B[\tau],\tau;E)=0$<br>$f(S,\tau;E) = C_{BS}(S,\tau;E) - \left(\frac{S}{B[\tau]}\right)^{-\delta}\!\Big[\frac{B[\tau]}{2}\text{erfc}(h_2) - \frac{S}{B[\tau]}\frac{Ee^{-r\tau}}{2}\text{erfc}(h_4)\Big]$（注：核对下节式 55 细节） | 敲出系数 $\delta = \frac{2(r-\eta)}{\sigma^2}$（OCR 印作 `6`）；$0\le b\le 1,\ \eta\ge 0$；因敲出价低于行权价或满足 $f \ge \max[0, S-E]$，美式与欧式敲出看涨同价 | `[p.89, p.93, p.96]` |
| **式 (57) 永续常边界敲出看涨** | $f(S) = S - bE\left(\dfrac{S}{bE}\right)^{-\gamma},\quad \gamma = \dfrac{2r}{\sigma^2}$ | 敲出价格恒定为 $bE$（$\eta=0$），$S \ge bE$ | `[p.95-96]` |

---

## 三、公式验算与 OCR 校勘记录

1. **式 (55) 向下敲出看涨期权精确符号校勘** `[p.93]`：
   - p.93 第 661-671 行 OCR 提取作：
     `f(S,T;E) = [S erfc(h1) - E e^(-rT) erfc(h2)]/2 - (S/B[T])^(-delta) [B[T] erfc(h2) - (S/B[T]) E e^(-rT) erfc(h4)]/2`（注：原文将 $h_1, h_2, h_3, h_4$ 中的下标多次 OCR 识为 `h^`，把第二组第一项的 $h_3$ 识作了 `h2`，而下方第 686 行确有四个参数定义 $h_1, h_2, h_3, h_4$：`h_1 = -[log(S/E)+(r+a^2/2)T]/sqrt(2a^2T)`，`h_2` 对应 `-a^2/2`，`h_3 = -[2log(B[T]/E)-log(S/E)+(r+a^2/2)T]/sqrt(2a^2T)`，`h_4` 对应 `-a^2/2`）。
   - 同时注意到原件 `[p.93]` 第 669 行中第二项 `-(S/B[t]) E e^(-rT) erfc(h4)` 与镜像法标准公式（应为 `-(B[T]/S)` 还是 `(S/B[T])`？注意当 $S=B[\tau]$ 时，要使边界 $f(B[\tau],\tau;E)=0$ 精确成立：在 $S=B[\tau]$ 处，$h_3 = h_1$ 且 $h_4 = h_2$，此时第一括号为 $[B\,\text{erfc}(h_1) - E e^{-r\tau}\text{erfc}(h_2)]/2$，第二括号必须也在 $S=B[\tau]$ 处等于它，即 $(S/B)^{-\delta} [B\,\text{erfc}(h_3) - (S/B) E e^{-r\tau}\text{erfc}(h_4)]/2$ 确实在 $S=B$ 时系数全化为 $1$，且当 $\eta=0$ 时用反射原理对 $S_T$ 变换 $B^2/S$ 时 $B\,\text{erfc}(h_3) = B(S/B)(S/B)^{-1}\dots$；严格讲这里当 $S = B[\tau]$ 时，$S\,\text{erfc}(h_1)$ 与 $B[\tau]\,\text{erfc}(h_3)$ 相等，因此 $(S/B)^{-\delta}[B\,\text{erfc}(h_3) - (S/B)Ee^{-r\tau}\text{erfc}(h_4)]/2$ 在 $S=B$ 时严格归零，验证与原稿一致！）。
2. **章节号印刷误植** `[p.89]`：
   - 第 453 行标题 `IV. Valuating the "Down-and-out" call option.` 紧接在 `VIII.` 之后、位于 `X.` 之前，显然是打字员把罗马数字 `IX.` 误敲成了 `IV.`。
3. **Figure 3 扫描说明** `[p.91]`：
   - p.91 为 Figure 3（美式看跌期权价格 $G(S,\tau;E)$ 随股价 $S$ 与到期时间 $\tau$ 的曲线图），OCR 仅拾取到图注标签 `C(infinity)`, `C(tau)`, `G(S,tau;E)`, `STOCK PRICE`, `Figure 3.`。

---

## 四、边界条件、反例、局限性与常见误区

1. **常见误区：所有看涨期权的价格都是股价的凸函数（Convex）** `[p.96]`：
   - 标准看涨期权对股价 $S$ 永远是凸的（正 Gamma）；但**向下敲出看涨期权（式 57）却是一个凹函数（Concave，负 Gamma）**！因为当股价接近敲出下界 $bE$ 时，归零的威胁让期权价值以极快的速度暴跌，曲率向下弯曲（$\frac{\partial^2 f}{\partial S^2} = -\gamma(\gamma+1)bE(S/bE)^{-\gamma} S^{-2} < 0$），尽管它依然保有大于 $1$ 的弹性杠杆！
2. **永续美式看跌临界股价 $C^* = \frac{2r}{2r+\sigma^2}E$ 的经济直觉** `[p.89]`：
   - 若利率 $r \to 0$，则 $C^* \to 0$（零利率下持有现金没有利息收益，绝不提前行权）；
   - 若波动率 $\sigma \to \infty$，则 $C^* \to 0$（高波动下期权继续持有的期权时间价值极大，宁愿等股价跌更深也不愿提前行权）；
   - 反之，利率越高、波动率越低，$C^*$ 越接近行权价 $E$，提前行权区域越大。
3. **向下敲出期权的连续监控假设边界**：
   - 式 (53a) 假设只要股价在**连续时间**内的任何一瞬间触及 $B[\tau]$ 就立即敲出。现实市场中如果是离散日收盘价监控，或者股价发生向下跳空越过 $B[\tau]$，敲出折价与对冲行为都将与连续模型不同（且在靠近障碍线处 Delta 与负 Gamma 极度陡峭，现实对冲极易因滑点爆仓）。
