# 精读笔记：Merton (1971)《Theory of Rational Option Pricing》chunk_0002 [p.13-24]

> 原文锚点：`public_sources/02_merton_1971_rational_option_pricing.pdf` [p.13-24]（原稿第 4–9 页，Section II 主体：Assumption I–II，Theorems I–IV，Figure 1）
> *注：偶数页 p.14, 16, 18, 20, 22, 24 为空白页；p.23 为 Figure 1 坐标图扫描页。*

---

## 一、本块核心论点与完整逻辑链

本块从极弱的“无占优（No Dominance）”公理出发，不依赖任何股票价格分布假设或投资者风险偏好，一口气证明了**理性期权定价的四条基本定理（Theorems I–IV）**，构成了期权理论中最坚固的“无模型约束（model-free bounds）”基石：

1. **Assumption I（无占优原则）与单调性边界（式 4–9）** `[p.13, p.15]`：
   - 在有交易摩擦或不完美市场中，存在占优证券未必意味着存在传统套利，但只要市场具备“对称市场理性（symmetric market rationality）”且偏好更多财富，理性价格就不应出现占优或被占优证券（Assumption I）。
   - 由此立得：美式期权对到期时间 $\tau$ 非减（$F(S, \tau_1; E) \ge F(S, \tau_2; E)$ 若 $\tau_1 > \tau_2$）；美式不低于欧式（$F \ge f$）；两类期权对行权价 $E$ 非增；将正股视为“永续零行权价美式看涨”立得 $S \ge F(S, \tau; E)$ 且 $F(0, \tau; E) = f(0, \tau; E) = 0$。
2. **Theorem I（欧式无分红看涨的强下界）** `[p.15, p.17]`：
   - 引入无违约纯贴现零息债券价格 $P(\tau)$（在正利率假设下随 $\tau$ 严格递减且 $P(0)=1$）。
   - 构造组合 $A$（买 1 份欧式权证 + 买 $E$ 份 $\tau$ 年期零息债券，总成本 $f(S,\tau;E)+EP(\tau)$）与组合 $B$（买 1 股正股，成本 $S$）。到期时无论 $S_\tau \le E$ 还是 $S_\tau > E$，组合 $A$ 价值为 $\max(E, S_\tau) \ge S_\tau$。为避免 $A$ 占优 $B$，必有 $f(S, \tau; E) \ge \max[0, S - E P(\tau)]$。
3. **Theorem II（无分红美式看涨永不提前行权）与 Theorem III（永续无分红权证价格等于股价）** `[p.17, p.19]`：
   - 当无分红且行权价固定时，由于 $P(\tau) < 1$（正利率），$F(S,\tau;E) \ge f(S,\tau;E) \ge \max[0, S-EP(\tau)] > \max[0, S-E]$（对于 $\tau > 0, S > E$）。即**“活着”永远比“死掉（立即行权）”更值钱**，美式看涨永不提前行权，故 $F = f$！
   - 令 $\tau \to \infty$，因 $P(\infty) = 0$，由 $S \ge F(S,\infty;E) \ge \max[0, S - E\cdot 0] = S$，夹逼出 $F(S, \infty; E) = S$。Merton 强调这一结论由 Samuelson 等在特定模型中得出过，但 Theorem III 证明它**完全独立于股价分布与风险偏好**。
4. **Assumption II（一阶齐次性）与 Theorem IV（对股价的凸性）** `[p.19, p.21]`：
   - 依据货币单位缩放不变性假设 $F(\lambda S, \tau; \lambda E) = \lambda F(S, \tau; E)\ (\forall \lambda > 0)$。
   - **Theorem IV**：结合 $F(0,\tau;E)=0$ 与齐次性，对任意 $0 < \lambda < 1$，有 $F(\lambda S, \tau; E) \le F(\lambda S, \tau; \lambda E) = \lambda F(S, \tau; E)$（注：由齐次性与对称性亦可推得一般凸组合不等式，此处原文给出了从原点出发的凸性/星形不等式证明；严格说完整凸性 $F(\lambda S_1+(1-\lambda)S_2) \le \lambda F(S_1)+(1-\lambda)F(S_2)$ 在脚注 7 或标准期权分析中需由投资组合复制凸性完成，Merton 原稿此处证法利用了 $F(0)=0$ 与一阶齐次性）。
   - 取 $\lambda = 1/E$ 或猜测 $1/(EP(\tau))$ 进行无量纲归一化，并绘出 Figure 1 展示理性权证价格关于 $S$ 和 $\tau$ 的基本形态 `[p.21, p.23]`。

---

## 二、涉及的全部数学公式、符号定义与成立前提

| 定理 / 公式 | 数学表达 | 符号定义与成立前提 | 原文锚点 |
|---|---|---|---|
| **式 (4)–(9) 基础界限** | $F(S,\tau_1;E) \ge F(S,\tau_2;E)\ (\tau_1>\tau_2)$<br>$F(S,\tau;E) \ge f(S,\tau;E)$<br>$F(S,\tau;E_1) \le F(S,\tau;E_2)\ (E_1 > E_2)$<br>$S \ge F(S,\tau;E),\quad F(0,\tau;E)=f(0,\tau;E)=0$<br>$1=P(0)>P(\tau_1)>P(\tau_2)>\dots>P(\tau_n)$ | 假设 I（无占优）；$P(\tau)$ 为 $\tau$ 年后兑付 1 美元的无违约零息债券现价；假设当前及未来利率严格为正 | `[p.13, p.15]` |
| **Theorem I（欧式看涨下界）** | $f(S, \tau; E) \ge \max[0,\ S - E P(\tau)]$ | 前提：合约存续期内正股**无任何现金/股票派息**（或权证具备完全抗稀释保护），且行权价固定 | `[p.15]` |
| **Theorem II（不提前行权定理）** | $F(S, \tau; E) = f(S, \tau; E)$ 且永不提前行权 | 前提同 Theorem I，且利率为正（$P(\tau) < 1\ \text{for }\tau>0$） | `[p.17]` |
| **Theorem III（永续权证悖论定理）** | $F(S, \infty; E) = S$ | 前提同 Theorem I，且 $P(\infty) = 0$（长期折现归零）；不依赖任何收益分布或效用函数 | `[p.17, p.19]` |
| **Assumption II（一阶正齐次性）** | $F(\lambda S, \tau; \lambda E) = \lambda F(S, \tau; E),\quad \forall \lambda > 0$ | 忽略按股数非线性计费的交易成本、不可分性，以及拆股导致低价股回报分布变化的价格水平效应 | `[p.19]` |
| **Theorem IV（价格凸性）** | $F(\lambda S, \tau; E) \le \lambda F(S, \tau; E),\ 0 < \lambda < 1$（原文称 $F$ 为 $S$ 的凸函数） | 依赖 Assumption II（齐次性）与式 (6),(8)；可用 $\lambda = 1/E$ 消去 $E$ | `[p.19, p.21]` |

---

## 三、关键逻辑细节、图形与 OCR 说明

1. **Theorem I 证明中的 OCR 残缺核实** `[p.15]`：
   - p.15 第 316-346 行中，当 $S_\tau > E$ 时，权证到期值 $(S_\tau - E)$ 加上债券到期值 $E$ 等于 $S_\tau$，OCR 把上标星号 $S^*$ 识别成了换行的 `*` 与 `T- o*` 碎片，但其逻辑链条从上下文完全自洽（第 342-347 行 `(S - E) + E = S` 清楚无误）。
2. **关于 $P(\tau)$ 归一化猜测的先见之明** `[p.21]`：
   - Merton 在第 839-895 行提出一个关键猜想：若无风险债券回报分布独立于债券价格水平 $P(\tau)$，则 $P(\tau)$ 只会通过与行权价的乘积 $E P(\tau)$ 进入定价公式，从而可以取 $\lambda = 1/(EP(\tau))$ 消除随机利率带来的维度灾难。这一猜想将在 Section VI（chunk_0006）被 Ito 引理和 PDE 严格证明！
3. **Figure 1 扫描说明** `[p.23]`：
   - p.23 为 Figure 1 坐标图（OCR 仅提取出歪斜的 `WARRANT PRICE`、`STOCK PRICE`、`Figure 1.`），从正文语境可知其展示理性权证价格 $F(S,\tau;E)$ 位于上界 $S$ 与下界 $\max[0, S-E]$（或 $\max[0, S-EP(\tau)]$）之间、随 $S$ 单调递增且呈凸形的特征。

---

## 四、边界条件、反例、局限性与常见误区

1. **“永续无分红认股权证价格等于正股”的现实悖论** `[p.17, p.19]`（及后续脚注 6 `[p.107]`）：
   - 按 Theorem III，永续（$\tau=\infty$）认股权证无论行权价 $E$ 多高都应等于正股价 $S$；然而现实中少数流通的永续权证**并不以正股价格交易**。
   - 原因在于 Theorem III 的核心前提——**“股票终身不派息（或完全抗稀释保护）”在现实中几乎从不成立**！一旦正股持续派息而权证拿不到股息，永续权证就会大幅折价于正股。
2. **欧式看涨不等于美式看涨的唯一原因** `[p.17]`：
   - Theorem II 逆向说明：若市场出现 $F > f$（即存在正的提前行权概率），**只可能**源于两个原因之一：① 行权价向不利方向变动（如阶梯式上调）；② 缺乏对股票派息（股息）的保护。
3. **一阶齐次性（Assumption II）可能失效的场景** `[p.19]`：
   - ① 交易佣金按“每股”或“每笔最小股数（odd-lot）”非线性收取；② 股票拆股（stock split）把高价股变成低价股后，改变了市场参与者的交易行为从而改变了单位美元回报率分布（这在实证上确实可能导致微小的局部非齐次或局部凹性，见后续脚注 8）。
