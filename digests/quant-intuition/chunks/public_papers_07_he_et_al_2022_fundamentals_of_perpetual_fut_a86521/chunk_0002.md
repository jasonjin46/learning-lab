# Chunk 0002 精读笔记：`Fundamentals of Perpetual Futures` (p.11–22)

> 来源：`public_papers/07_he_et_al_2022_fundamentals_of_perpetual_futures.pdf`（He, Manela, Ross, von Wachter，v7 稿 2026 年 9 月）
> 覆盖范围：Section 2 后半（洗盘剔除、资金费率跨所对比与市场分割）/ Section 3 Arbitrage in Perpetual Futures（核心定义、假设、无摩擦与带交易成本无套利定理、Binance 钳位定价特化、与前人理论对比）
> 页码锚点：`[PDF p.11-22 / 论文正文 p.10-21]`

---

## 1. 本块核心论点与完整推导逻辑链

### 1.1 资金费率机制本质、跨交易所共动与背离（Section 2 后半）
1. **刷量剔除依据**：引用 Cong et al. (2022c)（估计超过 70% 的加密交易量并非真实交易）与 Amiram, Lyandres & Rabetti (2021)，说明研究剔除已知虚报数据交易所的必要性 [p.11/L4-8]。
2. **资金费率的功能与“不可用 8 小时滚动期货复制”的根本区别**：
   - 资金费率通常每 8 小时结算一次，数值近似为过去 8 小时永续-现货价差的加权平均：永续高于现货时为正（多付空），激励做空永续使价格回归；反之亦然 [p.11-12/L18-31]。
   - **关键区分**：永续期货**无法通过每 8 小时展期一次的 8 小时到期期货来复制**——后者每 8 小时必然强收敛至现货价格，而永续期货无任何强制收敛时点 [p.12/L31-34]。
3. **跨交易所资金费率分化（Figure 2）的两大结构性成因**：
   - 正常时期跨所套利使各所资金费率高度趋同，但在极端流动性事件（2020 年 3 月 COVID 冲击、2022 年 11 月 FTX 破产）及局部时段出现显著分化 [p.12/L35-48]。
   - **成因一：跨所保证金割裂（Arbitrage Segmentation）**。各交易所之间不支持跨所统一保证金（cross-margining），套利者必须在两个交易所分别独立出资并缴纳保证金，大幅占用资金并限制响应价差的套利资本规模 [p.12/L49-53]。
   - **成因二：流动性差异（Liquidity Dispersion）**。各交易所交易量与有效买卖价差悬殊，在较薄的交易所上，相同订单流会引发更大的价格冲击与资金费率偏离 [p.12-13/L54-83]。

### 1.2 核心理论构建：随机到期无套利框架（Section 3）
1. **从“传统无风险套利”推广至“随机到期无套利”**：
   - 传统无风险套利（Definition 2，如 Cochrane, 2009）要求在**确定性未来时刻** $T < \infty$ 保证非负且以正概率严格为正的收益 [p.14/L107-112]。
   - 永续期货不存在必然收敛的确定性到期日，因此作者提出 **随机到期无套利（Random-Maturity Arbitrage，Definition 3）**：存在零（或非正）初始成本的交易策略与一个适应于信息流 $\{\mathcal{F}_t\}$ 的**有界停时（bounded stopping time）** $\tau \le \bar{T} < \infty$（平仓决策仅依赖截至 $t$ 的已知信息），使得 $X_\tau \ge 0$ a.s. 且 $\Pr(X_\tau > 0) > 0$ [p.14-15/L113-128]。传统无风险套利是 $\tau \equiv T$ 为常数时的特例 [p.15/L126-127]。
   - **核心隐含前提——交易所偿付能力（Exchange Solvency）**：全部无套利推导均以“交易所在停时平仓前不违约”为条件；若交易所可能破产（如 FTX），资金费、期货浮盈与保证金均可能无法全额收回，收敛策略将丧失非负收益保证 [p.15/L135-142]。
   - 本框架允许期货与现货价格均含**跳跃（jumps）** [p.15/L143]。
2. **一般资金费率函数下的无摩擦定价推导逻辑（Proposition 1 & 2）**：
   - 猜想均衡价格满足线性关系 $F_t = \lambda S_t$。在表 1（Table 1）中构造两个零成本对冲组合：
     - 策略 1（当 $F_0 > \lambda S_0$）：借入现金 $\lambda S_0$、买入 $\lambda$ 单位现货、做空 1 单位永续；
     - 策略 2（当 $F_0 < \lambda S_0$）：做多 1 单位永续、卖空 $\lambda$ 单位现货、贷出现金 $\lambda S_0$ [p.16-17/L173-245]。
   - 若 $F_t = \lambda S_t$ 恒成立，则策略 1 的贴现总收益退化为 $\int_0^t e^{-rs}(\Phi(p_s) - r)F_s ds = 0$，由此钉住核心均衡条件 **$\Phi\left(\frac{F_t - S_t}{F_t}\right) = r$**，即**均衡时资金费率必须等于无风险利率** [p.16-17/L177-255]。
   - 当广义逆 $\Phi^{-1}(r)$ 为单点时，唯一钉住比例系数 $\lambda = (1 - \Phi^{-1}(r))^{-1}$（Proposition 1）；此时永续期货由现货与现金市场完全冗余复制，不引入任何随机到期套利 [p.16-17/L167-268]。
   - **反证法核心直觉（偏离为何必然产生随机到期套利）**：假设 $F_0 > \lambda S_0$，对表 1 策略 1 的贴现收益应用分部积分（将 $-\int_0^t e^{-rs} d(F_s - \lambda S_s)$ 展开后，其中的 $+r\lambda S_s$ 与现金利息项 $-r\lambda S_s$ 精确抵消），可得若该策略在所有时刻 $t$ 均不能盈利，则必须恒满足不等式 Eq.(5)：初始价差 $+$ 累计资金费超额收益贴现值 $\le$ 平仓时刻价差贴现值 [p.18/L269-297]。
   - **关键洞察**：传统固定到期期货在到期时右侧平仓价差必然归零；永续期货虽无固定到期日，但只要价差维持正值且更大，左侧的资金费率流也会随价差同步放大！只要永续-现货价格比有界（Assumption 2，价差不能发散至无穷大），必然存在某个有界停时 $t$，使得累计资金费收益压倒任何有限的平仓价差损失 [p.18/L298-309]。
   - **边界情形（Proposition 2）**：当 $\Phi^{-1}(r)$ 不是单点而是一个闭区间（例如 Binance 在 $r = \iota$ 时落入 clamp 平台区）时，无套利价格不再是单点，而是由区间端点决定的一个**无套利价格区间** [p.19/L325-344]。
3. **特化至 Binance 含钳位（Clamp）机制与带交易成本无套利区间（Corollary 2 & Proposition 3）**：
   - 将 Binance 真实资金费率函数 Eq.(7) 代入 Proposition 1 & 2，得到精确分段解析解（Corollary 2）：当 $r \neq \iota$ 时由 $\operatorname{sgn}(\iota - r)\cdot \gamma$ 决定唯一比例系数；当 $r = \iota$ 时自然出现无套利区间 [p.19-21/L345-401]。
   - 引入往返交易成本 $C$ 后（Proposition 3），套利者在偏离未超过 $C$ 时无利可图，均衡永续价格落入区间 $[\lambda_L S_t - C, \lambda_U S_t + C]$；一旦突破该带状区间，即触发随机到期套利入场信号 [p.21-22/L402-450]。
4. **放松恒定利率假设的讨论**：
   - 若短期无风险利率随机变动，会影响表 1 的全部四个部分（期货逐日盯市盈亏、资金费支付、现货再投资、短期债务展期），呼应 Cox et al. (1981) 与 Grinblatt & Jegadeesh (1996) 关于期货与远期差异的经典文献 [p.18-19/L310-323]。
   - 作者预告 Appendix F 结论：随机利率仅在套利收益中引入**单一且很小的对冲比例再平衡现金流项**，且实证中要解释观测到的永续-现货偏离所需的利率波动比实际融资利率变动高出 1–2 个数量级，因此随机利率风险无法解释实证偏离 [p.18-19/L313-329]。
5. **与 Angeris et al. (2022) 及 Ackerer et al. (2023) 的理论对话**：
   - Angeris et al. (2022) 求解的是**逆问题（inverse problem / security design）**：先假设无套利且 $F = f(S)$，反推一致的资金费率；但现实中交易所资金费率公式是预先给定的，且因套利受限价格会偏离公允值 [p.22/L451-460]。
   - 本文 2022 年 12 月初稿（`arXiv:2212.06888v1`）讨论了线性资金费率情形，导出 Eq.(13)–(14)；Ackerer et al. (2023, `arXiv:2310.11771v1`) 于 2023 年 10 月采用不同假设与求解方法研究了另一类资金费率合约（下文 Chunk 3 续述）[p.22/L461-483]。

---

## 2. 数学公式、符号定义与成立前提

### 2.1 基础符号与核心假设
- **标的现货与永续价格**：$\{S_t\}_{t=0}^{\infty}$，$\{F_t\}_{t=0}^{\infty}$，定义于带信息流的概率空间 $(\Omega, \mathcal{F}, \{\mathcal{F}_t\}_{t \ge 0}, \mathbb{P})$，允许价格存在跳跃 [p.14/L92-95, L105-106; p.15/L143]。
- **溢价指数（Premium Index，Definition 1）**：
  $$p_s \equiv \frac{F_s - S_s}{F_s}$$
  （**特别注意**：分母为期货价格 $F_s$ 而非现货价格 $S_s$）[p.14/L96-97]。
- **连续时间资金费率现金流（Definition 1）**：每单位永续合约在时刻 $s \in (0, t)$ 交换的 $\mathcal{F}_s$-适应现金流为 $\Phi(p_s) F_s ds$，其中 $\Phi(\cdot): \mathbb{R} \to \mathbb{R}$ 为溢价指数的单变量函数（$\Phi > 0$ 多付空，$\Phi < 0$ 空付多）[p.14/L99-103]。
- **广义（集值）逆函数**：$f^{-1}(y) = \{x : f(x) = y\}$ [p.15/fn.5]。
- **三大核心假设**：
  - **Assumption 1**：现金市场无风险短期利率 $r$ 为常数（消除套利者的展期利率风险；Appendix F 放松之）[p.15/L146; p.16/L156-159]。
  - **Assumption 2**：永续与现货价格之比一致有界且远离零与无穷：
    $$0 < \underline{R} \le \frac{F_t(\omega)}{S_t(\omega)} \le \overline{R} < \infty, \quad \forall t, \omega$$
    （原文 PDF 抽出文本省略了上下划线，上下文明确指出“bounded away from zero and infinity”）[p.15/L147-149; p.16/L160-161]。
  - **Assumption 3**：资金费率函数 $\Phi(\cdot)$ 弱递增（weakly increasing），且其在无风险利率 $r$ 处的水平集 $\Phi^{-1}(r) = [x_-, x_+]$ 为非空紧区间，满足 $x_+ < 1$（确保存在均衡点且对应均衡期货价格严格为正）[p.16/L154-155, L161-166]。

### 2.2 完整核心方程一览

1. **套利策略贴现净收益（Table 1 & Eq. 2）**：
   - 策略 1（$F_0 > \lambda S_0$：多 $\lambda$ 现货、空 1 永续、借现金 $\lambda S_0$）截至 $t$ 的贴现收益：
     $$X_t^{(1)} = -\int_0^t e^{-rs} d(F_s - \lambda S_s) + \int_0^t e^{-rs}\big(\Phi(p_s) F_s - r\lambda S_s\big) ds$$
     策略 2（$F_0 < \lambda S_0$：多 1 永续、空 $\lambda$ 现货、贷出现金 $\lambda S_0$）收益恰好为 $-X_t^{(1)}$ [p.16-17/L177-240]。
   - 当 $F_t = \lambda S_t$ 恒成立时，第一项为零，且 $r\lambda S_s = r F_s$，故化简为 Eq.(2)：
     $$\int_0^t e^{-rs}(\Phi(p_s) - r) F_s ds = 0 \tag{2}$$
     [p.16/L178-185]
2. **均衡资金费率与比例系数条件（Eq. 3–4 & Proposition 1 / Eq. 1）**：
   - 成立前提：Assumptions 1–3，交易所不违约，无交易成本，且 $\Phi^{-1}(r)$ 为单点 [p.15-16/L135-171]。
     $$\Phi\!\left(\frac{F_t - S_t}{F_t}\right) = r \tag{3}$$
     $$\lambda \equiv \lambda(r) = \big(1 - \Phi^{-1}(r)\big)^{-1} \tag{4}$$
     $$F_t = \big(1 - \Phi^{-1}(r)\big)^{-1} S_t \tag{1}$$
     [p.16-17/L167-171, L249-261]
3. **偏离时的无套利必要条件（分部积分形式，Eq. 5）**：
   - 对 $X_t^{(1)}$ 分部积分消去 $r\lambda S_s$ 后，策略 1 在所有时刻 $t$ 均不产生正收益的等价条件为：
     $$\underbrace{F_0 - \lambda S_0}_{\text{initial spread}} + \underbrace{\int_0^t e^{-rs}(\Phi(p_s) - r)F_s ds}_{\text{funding payments}} \le \underbrace{e^{-rt}(F_t - \lambda S_t)}_{\text{discounted spread at unwinding}} \tag{5}$$
     [p.18/L273-291]
4. **一般边界情形无套利区间（Proposition 2 / Eq. 6）**：
   - 成立前提：Assumptions 1–3，无交易成本，$\Phi^{-1}(r)$ 为区间 $[x_-, x_+]$。
     $$F_t \in \Big[\big(1 - \inf \Phi^{-1}(r)\big)^{-1} S_t,\; \big(1 - \sup \Phi^{-1}(r)\big)^{-1} S_t\Big] \tag{6}$$
     [p.19/L328-343]
5. **Binance 资金费率函数（Eq. 7）**：
   $$\Phi\!\left(\frac{F - S}{F}\right) = \kappa \frac{F - S}{F} + \operatorname{clamp}\!\left(\iota - \kappa \frac{F - S}{F},\; -\gamma,\; \gamma\right) \tag{7}$$
   - 其中 $\operatorname{clamp}(x, l, h) \equiv \min(\max(x, l), h)$，$\kappa$ 为缩放常数，$\iota$ 为资金费率固定利息成分，$\gamma$ 为钳位半宽。
   - **Binance 当前参数**：$\kappa = 1$，$\gamma = 0.05\%$，$\iota = 0.01\%$（注：均为单期 8 小时标准）[p.20/L352-372]。
6. **Binance 无摩擦无套利价格（Corollary 2 / Eq. 8–9）**：
   - 成立前提：Assumptions 1–2（Binance 的 $\Phi$ 自动满足 Assumption 3）、交易所不违约、无交易成本。
     $$F_t = \frac{\kappa}{\kappa + \operatorname{sgn}(\iota - r)\cdot \gamma - r} S_t, \quad \text{when } r \neq \iota \tag{8}$$
     $$F_t \in \left[\frac{\kappa}{\kappa + \gamma - r} S_t,\; \frac{\kappa}{\kappa - \gamma - r} S_t\right], \quad \text{when } r = \iota \tag{9}$$
     其中 $\operatorname{sgn}(u) = +1$（若 $u > 0$），$-1$（若 $u < 0$）[p.20-21/L377-398]。
7. **带往返交易成本 $C$ 的无套利边界（Proposition 3 / Eq. 10 及 Binance 特化 Eq. 11–12）**：
   - 记 $\Phi^{-1}(r) = [x_-, x_+]$，$\lambda_L \equiv (1 - x_-)^{-1}$，$\lambda_U \equiv (1 - x_+)^{-1}$，往返交易成本为 $C$（金额单位，与 $F_t, S_t$ 同量纲）：
     $$F_t \in \big[\lambda_L S_t - C,\; \lambda_U S_t + C\big] \tag{10}$$
   - Binance 特化形式：
     $$F_t \in \left[\frac{\kappa}{\kappa + \operatorname{sgn}(\iota - r)\cdot \gamma - r} S_t - C,\; \frac{\kappa}{\kappa + \operatorname{sgn}(\iota - r)\cdot \gamma - r} S_t + C\right], \quad r \neq \iota \tag{11}$$
     $$F_t \in \left[\frac{\kappa}{\kappa + \gamma - r} S_t - C,\; \frac{\kappa}{\kappa - \gamma - r} S_t + C\right], \quad r = \iota \tag{12}$$
     [p.21/L405-441]
8. **线性资金费率基准（2022 年 12 月初稿 v1，Eq. 13–14）**：
   $$\left|F_t - \left(1 + \frac{r}{\kappa}\right) S_t\right| \le C \tag{13}$$
   $$F_t = \left(1 + \frac{r}{\kappa}\right) S_t \tag{14}$$
   [p.22/L461-480]

---

## 3. 实证数据、图表结论与具体案例

| 图表 / 实证事实 | 具体数据与结论 | 原文出处 |
|---|---|---|
| **加密交易所洗盘比例** | Cong et al. (2022c) 估计**超过 70%** 的加密交易量并非真实成交（Amiram, Lyandres & Rabetti, 2021 以新数据与扩展方法证实）。 | `[p.11/L4-6]` |
| **Figure 2：各交易所 BTC 年化资金费率（2020.01–2022.12）** | Glassnode 7 日移动平均数据，覆盖五大交易所。正常时期跨所高度趋同；**2020 年 3 月 COVID 崩盘**流动性枯竭导致多数交易所资金费率深度转负；**2021 年初牛市**转为高度正值；**2022 年 11 月 FTX（当时第四大加密交易所）破产**期间出现强烈背离——**所有具备偿付能力的交易所资金费率大幅转负（永续贴水于现货），唯独破产中的 FTX 永续价格远高于现货、资金费率为正**（投资者恐慌平空撤离或被强平所致）；事件后资金费率波动性明显放大。 | `[p.11-12/L9-48]` |
| **五大所 BTC 永续成交量份额（2020–2022）** | Figure 2 涵盖的五家交易所中，**Binance 占约 49%** 的 BTC 永续成交量，而 **Bitfinex 仅占 0.2%**。 | `[p.12-13/L54-63]` |
| **Binance vs Bybit 流动性与资金费率对比** | 两所 BTC 资金费率相关系数高达 **0.74**，但在极端资金费时段仍显著背离；基于 7 天逐笔成交数据（spanning Figure 2 关键事件）应用 **Roll (1984) 有效价差估计量**，发现 **Bybit 的 BTC 永续有效价差在抽样的每一天都高于 Binance，倍数为 2 倍至 10 倍**。 | `[p.13/L64-75, fn.4]` |
| **Figure 3：Binance 资金费率函数 $\Phi$** | 绘制 $\Phi$ 随平均溢价指数 $(F-S)/F$ 变化的折线形态：中间存在以 $\iota=0.01\%$ 为高度、半宽 $\gamma=0.05\%$ 的水平平台（clamp 区间），平台两侧呈斜率为 $\kappa=1$ 的线性上升；虚线标示无 clamp 的纯线性基准。 | `[p.20/L371-376; p.22/L463]` |
| **随机利率与实证偏离量级对比** | 要用利率变化解释实证观测到的永续-现货偏离，所需的利率变动幅度比真实融资利率波动大 **1 至 2 个数量级**。 | `[p.19/L319-321]` |

---

## 4. 边界条件、反例、局限性与常见误区

1. **交易所违约风险打破无套利（FTX 现实反例）**：
   - 理论 Proposition 1–3 **严格以交易所持续具备偿付能力（exchange solvency）为前提** [p.15/L135-142]。2022 年 11 月 FTX 崩盘即是活生生的反例：当破产风险上升时，FTX 上永续相对现货大幅溢价（正资金费率），但套利者因担心保证金和浮盈无法提现，不仅不敢入场做空套利，反而急于平掉空单离场，导致价差反向扩大 [p.11-12/L14-17, L42-48]。
2. **常见误区：“永续合约 = 每 8 小时自动展期的 8 小时交割期货”**
   - **明确证伪**：8 小时固定到期期货每 8 小时强制按现货价交割收敛，而永续合约无强制收敛节点，两者现金流与收敛风险结构完全不同，无法互相复制 [p.12/L31-34]。
3. **跨所资金费率套利的现实边界（资金割裂）**：
   - 即使两交易所资金费率相关性达 0.74，由于缺乏跨所统一保证金（cross-margining），套利者必须在两端分别沉淀资金与维持保证金，导致在 Bybit、Bitfinex 等流动性较薄或极端波动时段，跨所价差难以瞬间抹平 [p.12-13/L49-83]。
4. **Assumption 2（价格比有界）与停时有界性的数学边界**：
   - 随机到期套利的证明高度依赖 Assumption 2（$0 < \underline{R} \le F_t/S_t \le \overline{R} < \infty$）；若价差可以无限发散（$F_t/S_t \to \infty$），即使累计资金费上升，平仓价差贴现值也可能始终压制累计资金费，从而打破不等式 Eq.(5) 的反证逻辑 [p.15/L147-149; p.18/L302-309]。
5. **Clamp 区间内 $r = \iota$ 的非唯一性（Edge Case）与不连续跳变**：
   - 注意 Corollary 2 Eq.(8)–(9) 的关键结构特征：在 Binance 上，$\Phi(p)$ 在 $p \in [\iota-\gamma, \iota+\gamma] = [-0.04\%, +0.06\%]$ 上恒等于 $\iota = 0.01\%$。因此只要无风险利率 $r$ 跨越 $\iota = 0.01\%$（8 小时利率，约年化 $10.95\%$），理论无套利价格就会从下沿 $\frac{\kappa}{\kappa+\gamma-r}S_t$ 跃迁至上沿 $\frac{\kappa}{\kappa-\gamma-r}S_t$；而当 $r = \iota$ 时，区间内任意价格均无套利 [p.19-21/L325-395]。
6. **连续时间近似 vs 离散 8 小时结算的差异**：
   - Definition 1 采用连续时间资金费流 $\Phi(p_s) F_s ds$ 建模，而现实交易所每 8 小时按前 8 小时加权平均价差结算一次（具体细节在 Appendix B 展开）；同时 Definition 1 仅刻画了保证金维持要求，理论推导中暂未把爆仓强平约束写入停时退出前路径（该现实摩擦将在 Section 4 实证考察）[p.11/L21-23; p.14/L99-104]。
7. **公式细节注意（v7 vs v1 基准差异）**：
   - 本稿（v7）以 $p_s = (F_s - S_s)/F_s$ 定义溢价指数，得出 $\lambda = (1 - \Phi^{-1}(r))^{-1}$；而 2022 年初稿（v1）采用无 clamp 的线性基准，写出 $F_t = (1 + r/\kappa)S_t$（Eq. 14），在小利率下 $(1 - r/\kappa)^{-1} \approx 1 + r/\kappa$ 二阶等价，但严格代数形式不同 [p.16/L170; p.22/L461-480]。

---

## 5. 原文位置锚点索引

- `[PDF p.11 / 论文 p.10, L4-26]`：洗盘交易文献（Cong et al., 2022c 70% 非真实量；Amiram et al., 2021）；Figure 2 标题与说明；资金费率基本运行机制。
- `[PDF p.12 / 论文 p.11, L29-57]`：永续不可由 8 小时滚动期货复制；Figure 2 中 COVID（2020-03）、2021 牛市、FTX 崩盘（2022-11）资金费率分化；跨所无 cross-margining 割裂与流动性差异（脚注 3 指向 Binance FAQ 与 Appendix B）。
- `[PDF p.13 / 论文 p.12, L60-86]`：Binance 占 49% vs Bitfinex 占 0.2%；Binance 与 Bybit 资金费率相关性 0.74 及 Roll (1984) 有效价差 2x–10x 对比（脚注 4）；Section 3 引言。
- `[PDF p.14 / 论文 p.13, L89-118]`：Definition 1（永续合约形式化定义、溢价指数 $p_s = (F_s-S_s)/F_s$、连续资金流 $\Phi(p_s)F_s ds$）；Definition 2（Cochrane, 2009 传统无风险套利）。
- `[PDF p.15 / 论文 p.14, L121-151]`：Definition 3（Random-maturity arbitrage 与有界停时 $\tau \le \bar{T}$）；Corollary 1；交易所偿付能力假设；Assumption 1（常数短率 $r$）、Assumption 2（$F_t/S_t$ 上下有界）；脚注 5 广义逆定义。
- `[PDF p.16 / 论文 p.15, L154-186]`：Assumption 3（$\Phi$ 弱递增、$\Phi^{-1}(r)=[x_-, x_+]$ 且 $x_+<1$）；Proposition 1（一般无摩擦定价 Eq. 1）；策略 1 贴现收益化简 Eq.(2)。
- `[PDF p.17 / 论文 p.16, L189-265]`：Table 1（双向套利策略 0 时刻与 $t$ 时刻现金流拆解）；均衡条件 $\Phi((F_t-S_t)/F_t)=r$（Eq. 3）与 $\lambda = (1-\Phi^{-1}(r))^{-1}$（Eq. 4）。
- `[PDF p.18 / 论文 p.17, L268-310]`：偏离无套利不等式 Eq.(5) 及其三项经济含义（初始价差 + 累计资金费 $\le$ 平仓贴现价差）；随机利率影响的四个维度及与 Appendix F 衔接。
- `[PDF p.19 / 论文 p.18, L313-349]`：随机利率与 Cox et al. (1981)、Grinblatt & Jegadeesh (1996) 联系（实证需 1–2 个数量级更大波动）；Proposition 2（区间逆边界情形 Eq. 6）。
- `[PDF p.20 / 论文 p.19, L352-395]`：Binance 资金费率函数 Eq.(7)（$\kappa=1, \gamma=0.05\%, \iota=0.01\%$）；Figure 3；Corollary 2（Binance 无摩擦定价 Eq. 8–9）。
- `[PDF p.21 / 论文 p.20, L398-445]`：Proposition 3（带往返交易成本 $C$ 无套利边界 Eq. 10）；Binance 带摩擦无套利区间 Eq.(11)–(12)。
- `[PDF p.22 / 论文 p.21, L448-483]`：与 Angeris et al. (2022) 逆问题对比；与 2022-12 初稿线性基准 Eq.(13)–(14) 及 Ackerer et al. (2023) 对比开头。
