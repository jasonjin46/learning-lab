# 精读笔记：University of Washington Notes — Markowitz Mean-Variance Portfolio Theory [chunk_0002 | p.13-17]

## 核心论点与完整逻辑链
1. **完成 CAPM 切线证明与定价公式转化**：通过令单资产与市场组合混合曲线在 $\alpha = 0$ 处的斜率 $\frac{d\mu_\alpha/d\alpha}{d\sigma_\alpha/d\alpha}$ 等于资本市场线斜率 $\frac{\mu_M - r_f}{\sigma_M}$，严密解出 CAPM 方程 $\mu_i = r_f + \beta_i (\mu_M - r_f)$，并明确指出 $\beta_i < 1$ 属于保守型资产，$\beta_i > 1$ 属于激进型高波动资产 `[p.13]`。
2. **从预期收益率定价转变为确定性等价定价（Certainty Equivalent Pricing）**：
   - 将未来随机卖出价 $Q$ 与今日买入价 $P$ 代入 CAPM，得基础折现公式：
     $$P = \frac{\mu_Q}{1 + r_f + \beta_r (\mu_M - r_f)}$$
   - 再利用 $\beta_r = \frac{\text{cov}(Q, r_M)}{P \sigma_M^2}$ 消去分母中的未知数 $P$，解出**确定性等价定价公式** `[p.14]`：
     $$P = \frac{1}{1 + r_f} \left( \mu_Q - \frac{\text{cov}(Q, r_M)(\mu_M - r_f)}{\sigma_M^2} \right)$$
   - 深刻经济含义：括号内的数值即随机未来现金流 $Q$ 的“确定性等价金额”，按**无风险利率 $r_f$** 折现即可得到资产现价 $P$；且**只减去与市场正相关的系统性风险惩罚项，不惩罚与市场无关的个体随机波动** `[p.14]`。
3. **经典习题中的核心扩展机制（Exercises 1–7）**：
   - **Exercise 1（$n$ 个不相关同均值资产的最小方差权重）**：最小方差权重反比于各自方差 $w_i = \frac{1/\sigma_i^2}{\sum_{j=1}^n (1/\sigma_j^2)}$，组合方差 $\sigma_{\min}^2 = \left(\sum_{j=1}^n \frac{1}{\sigma_j^2}\right)^{-1}$——这正是反方差/风险平价思想的数学原型 `[p.15]`。
   - **Exercise 2（雨天保险与完美对冲）**：用精算保费率与状态触发赔付说明对冲如何把方差压缩至零 `[p.15]`。
   - **Exercise 4（跟踪误差最小化 QP，Tracking-Efficient Frontier）**：实际中难以买齐市场全部证券，只能用 $n$ 只股票最小化 $\frac{1}{2}\text{var}(w^T x - r_M)$，并可推广至满足预期收益约束的“跟踪有效前沿”及对应的双基金分离定理 `[p.15-16]`。
   - **Exercise 6（最小方差组合与前沿组合的正交/零贝塔性质）**：全局最小方差组合 $w_m$ 与有效前沿上任意组合 $w_\tau$ 的协方差恒等于 $\sigma_m^2$（即 $A = 1$）；据此可构造相对于 $w_\tau$ 的**零贝塔组合（Zero-Beta Portfolio）** $w_z$，构成无无风险资产时 Black Zero-Beta CAPM 的数学基础 `[p.17]`。
   - **Exercise 7（油井钻探项目的 CAPM 估值对比）**：展示一个高总波动率（$\sigma = 0.4$）但较低市场贝塔（$\beta = 0.6$）的风险项目，按 CAPM 其合理贴现率仅由系统性 $\beta=0.6$ 决定，而非自身高达 40% 的总波动率 `[p.17]`。

## 关键数学公式
- **CAPM 定价式 (20)**：$P = \frac{\mu_Q}{1 + r_f + \beta_r(\mu_M - r_f)}$ `[p.13]`。
- **确定性等价式 (21)**：$P = \frac{1}{1 + r_f} \left( \mu_Q - \frac{\text{cov}(Q, r_M)(\mu_M - r_f)}{\sigma_M^2} \right)$ `[p.14]`。
- **跟踪误差目标函数**：$\min \frac{1}{2} (w^T \Sigma w - 2 w^T s + \sigma_M^2)$，受 $e^T w = 1$ 约束 `[p.16]`。

## 边界条件与常见误区
- **非系统性风险不被定价的前提**：确定性等价公式假设投资者已充分分散化（只关心与市场组合的协方差 $\text{cov}(Q, r_M)$）；对于无法分散化的创业者或集中持股者，个体方差 $\sigma=0.4$ 依然致命 `[p.14, p.17]`。
- **单期静态假设**：所有公式均在单期（$t=0$ 买入，$t=1$ 卖出）静态框架下推导 `[p.13-14]`。
