# 精读笔记：University of Washington Notes — Markowitz Mean-Variance Portfolio Theory [chunk_0001 | p.1-12]

## 核心论点与完整逻辑链
1. **收益率定义与卖空（Short Selling）机制**：区分总回报 $R = x_1/x_0$ 与净收益率 $r = R - 1$，并严格推导卖空在权重上的含义：卖空股票相当于是以负股数计价的负债，把卖空获得的现金 $x_0$ 再投入其他多头资产，从而保证组合权重总和仍满足预算约束 $\sum_{i=1}^n w_i = 1$（允许 $w_i < 0$） `[p.1-2]`。
2. **Markowitz 二次规划（QP）的标准数学形式与 KKT 解法**：
   - 将资产收益率建模为随机向量 $z$，期望 $m$，正定对称协方差矩阵 $\Sigma$。求解在满足基线收益 $m^T w \ge \mu_b$ 和预算约束 $e^T w = 1$ 下最小化 $\frac{1}{2} w^T \Sigma w$ `[p.3]`。
   - **Proposition 2.1（解的存在性）**：只要可行域非空且 $\hat{Q}$ 半正定，二次规划必存在有限最优解 `[p.3-4]`。
   - **全局最小方差组合（GMVP）闭式解**：当 $\mu_b < m^T \bar{w}$ 时，收益约束不起作用（$\lambda = 0$），最优解就是最小方差组合：$$w_{\text{min-var}} = \frac{\Sigma^{-1} e}{e^T \Sigma^{-1} e}, \quad \mu_{\text{min-var}} = \frac{m^T \Sigma^{-1} e}{e^T \Sigma^{-1} e}$$ `[p.4]`。
   - **一般有效组合闭式解**：当约束激活（$\mu_b \ge \mu_{\text{min-var}}$），在 $m$ 与 $e$ 线性无关（即 $\delta = (m^T\Sigma^{-1}m)(e^T\Sigma^{-1}e) - (m^T\Sigma^{-1}e)^2 > 0$）时，任何有效组合均可写成 $w_{\text{min-var}}$ 与市场加权向量 $w_{\text{mk}} = \frac{\Sigma^{-1} m}{e^T \Sigma^{-1} m}$ 的线性组合 `[p.5-6]`。
3. **两基金分离定理（Theorem 3.1, Two-Fund Theorem）**：等价构建无约束风险厌恶参数版问题 $M_\lambda$（最小化 $\frac{1}{2} w^T\Sigma w - \lambda m^T w$，满足 $e^T w = 1$）。随着 $\lambda$ 从 $0$ 增至 $+\infty$，有效前沿在 $(\sigma, \mu)$ 平面上呈现双曲线上半支；且有效前沿上的**任意组合都可由任意两个互异的有效组合线性合成** `[p.7-9]`。
4. **引入无风险资产与一基金分离定理（Theorem 4.1, One-Fund Theorem）**：当加入方差为零、与所有资产协方差为零的无风险资产 $r_f$ 后，有效前沿退化为从 $(0, r_f)$ 出发的射线——**资本配置线 / 资本市场线（CML）**：
   $$\mu_r = r_f + \frac{\mu_M - r_f}{\sigma_M} \sigma_r$$
   任意有效组合都是无风险资产与唯一切线风险组合 $w_M \propto \Sigma^{-1}(m - r_f e)$ 的线性组合（$w_0 > 0$ 为借出无风险资产，$w_0 < 0$ 为以无风险利率加杠杆借款） `[p.9-11]`。
5. **从一基金分离定理导出 CAPM（Theorem 5.1）**：若全市场投资者都持有同一切线组合 $r_M$，则对任意单个资产 $i$，将其与 $r_M$ 混合形成的曲线在 $\alpha = 0$ 处必与 CML 相切。对 $\alpha$ 求导并令斜率相等，直接得出 CAPM 方程：
   $$\mu_i = r_f + \beta_i (\mu_M - r_f), \quad \beta_i = \frac{\sigma_{iM}}{\sigma_M^2}$$ `[p.11-12]`。

## 关键公式与假设汇总
- **两基金分解参数** `[p.5-8]`：$\delta = (m^T\Sigma^{-1}m)(e^T\Sigma^{-1}e) - (m^T\Sigma^{-1}e)^2 > 0$；$\mu_b(\lambda) = \mu_{\text{min-var}} + \lambda \frac{\delta}{e^T\Sigma^{-1}e}$。
- **含无风险资产的切线风险组合均值与方差** `[p.11]`：
  $$\mu_M = r_f + (m - r_f e)^T \Sigma^{-1} (m - r_f e), \quad \sigma_M^2 = (m - r_f e)^T \Sigma^{-1} (m - r_f e)$$
- **核心前提假设**：（1）允许无限制卖空（$w_i$ 可为负）；（2）$\Sigma$ 对称正定可逆；（3）存在单一无摩擦无风险借贷利率 $r_f$（与后来 AQR 指出“杠杆厌恶打破该前提”形成精准呼应） `[p.2, p.4, p.10]`。

## 边界条件与退化情形
- 若所有资产预期收益完全相等（$m = \tau e$，即 $\delta = 0$），且目标 $\mu_b > \tau$，则规划无解；若 $\mu_b \le \tau$，则唯一解是最小方差组合 `[p.5-6]`。
- 若存在非卖空约束（$w_i \ge 0$），则两基金解析线性组合不再全局成立，前沿变成如 Markowitz (1952) 所述的分段关键线 `[p.2, p.6]`。
