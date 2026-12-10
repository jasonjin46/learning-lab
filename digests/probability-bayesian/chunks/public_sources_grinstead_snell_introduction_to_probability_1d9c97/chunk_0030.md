# 精读笔记：chunk_0030（Grinstead & Snell《Introduction to Probability》[p.305-316]）

## 1. 本块核心论点与完整逻辑链
本块先收官第 7.2 节的卡方拟合优度实战、`n` 重连续卷积闭合公式与全套 21 道习题 [p.305-312]，随后正式开启第 8 章《大数定律》第 8.1 节，完成概率论第一基本极限定理——**弱大数定律（WLLN）**的严格证明 [p.313-316]：
1. **卡方 $\chi^2$ 检验验证与 $n$ 重卷积公式（Section 7.2 收尾）**：给出分类计数分布拟合检验自由度 $\nu-1$ 规则，以 60 次掷骰实测数据（Table 7.1）算出 $V = 13.6$（远大于 $5$ 自由度 $\chi^2$ 分布的 95% 阈值）从而拒绝骰子公平假设，并用 `DieTest` 1000 次模拟验证统计量分布贴合 $\chi^2_5$ 曲线 [p.305-306]。随后给出三种分布的 $n$ 重卷积解析式与可视化演化：$\text{Unif}[0,1]$ 的 Irwin–Hall 分段多项式（迅速变钟形）、$\mathcal{N}(0,1)$ 的 $\mathcal{N}(0,n)$（向两侧扩散）、$\text{Exp}(\lambda)$ 的 $n$ 阶 Erlang 密度（峰向右移并变对称）[p.307-309]。
2. **极值分布与乘积分布转换技巧（Exercises 7.2 第 1–21 题）**：证明 $n$ 个独立 $\text{Exp}(\mu)$ 变量之最小值仍为指数分布且均值缩为 $\mu/n$（Exercise 10，例如 100 只寿命 1000 小时灯泡首次烧坏平均仅需 10 小时；Galambos 提出保险公司用 50 人小组“首赔时间”快速估计平均 30 年才出一次险的参数 $\mu$）[p.311]；以及连续对数转换求均匀随机变量连乘积 $Z_n=\prod X_j$ 密度（Exercise 13）[p.311]。
3. **切比雪夫不等式（Chebyshev’s Inequality）与弱大数定律严格证明（Section 8.1, Theorems 8.1 & 8.2）**：
   - 先证明切比雪夫不等式 $P(|X-\mu|\ge \epsilon) \le V(X)/\epsilon^2$，并用等概率取 $\pm\epsilon$ 的两点分布证明该界在一般意义下**不可再改进（Tight）** [p.313-314]；
   - 再将 $V(S_n/n) = \sigma^2/n$ 代入切比雪夫不等式，短短几行即证出**弱大数定律**：对任意 $\epsilon > 0$，样本均值偏离总体均值超过 $\epsilon$ 的概率随 $n\to\infty$ 趋于 $0$（$P(|S_n/n - \mu| \ge \epsilon) \le \frac{\sigma^2}{n\epsilon^2} \to 0$），从而为本书第 1 章确立的“频率概率直觉”奠定数学合法性 [p.315-316]。

## 2. 涉及的全部数学公式、符号定义与成立前提/假设
- **离散拟合优度自由度（Example 7.8）**：$\nu$ 个类别总样本 $n$（各格期望 $n\cdot m(x)$），统计量 $V = \sum_x \frac{(o_x - n m(x))^2}{n m(x)}$ 近似服从自由度 $\nu - 1$ 的 $\chi^2$ 分布（中大 $n$ 成立）[p.305]。
- **$n$ 重连续卷积三大显式公式（Example 7.9）**：
  1. $U_i \stackrel{\text{i.i.d.}}{\sim} \text{Unif}[0,1]$（Irwin–Hall 分布）：
     $$f_{S_n}(x) = \frac{1}{(n-1)!}\sum_{0\le j\le x} (-1)^j \binom{n}{j}(x-j)^{n-1} \quad (0<x<n)$$
  2. $Z_i \stackrel{\text{i.i.d.}}{\sim} \mathcal{N}(0,1)$：$f_{S_n}(x) = \frac{1}{\sqrt{2\pi n}} e^{-x^2/(2n)}$；
  3. $T_i \stackrel{\text{i.i.d.}}{\sim} \text{Exp}(\lambda)$：$f_{S_n}(x) = \frac{\lambda(\lambda x)^{n-1}}{(n-1)!}e^{-\lambda x}\ (x>0)$ [p.307-308]。
- **独立指数变量最小值与双指数分布（Exercises 10, 13, 14）**：
  - $\min(X_1,\dots,X_n)$（其中 $X_i \stackrel{\text{i.i.d.}}{\sim} \text{Exp}$, 均值 $\mu$）服从均值 $\mu/n$ 的指数分布；
  - 均匀连乘积 $Z_n = \prod_{j=1}^n X_j$ 密度为 $\frac{(-\ln z)^{n-1}}{(n-1)!}$ ($0<z<1$)；
  - 两独立同参数指数变量之差 $X_1 - X_2$ 服从拉普拉斯/双指数密度 $\frac{1}{2}\lambda e^{-\lambda|z|}$ [p.311]。
- **切比雪夫不等式（Theorem 8.1）**：对任意具有有限期望 $\mu$ 和有限方差 $V(X)$ 的随机变量 $X$ 及任意 $\epsilon > 0$：
  $$P(|X - \mu| \ge \epsilon) \le \frac{V(X)}{\epsilon^2}, \qquad P(|X - \mu| \ge k\sigma) \le \frac{1}{k^2}$$ [p.313-314]
- **弱大数定律（Theorem 8.2, WLLN）**：设 $X_1,X_2,\dots$ 为独立同分布过程，期望 $\mu$ 有限且**方差 $\sigma^2$ 有限**，则对任意 $\epsilon > 0$：
  $$P\left(\left|\frac{S_n}{n} - \mu\right| \ge \epsilon\right) \le \frac{\sigma^2}{n\epsilon^2} \xrightarrow{n\to\infty} 0 \iff P\left(\left|\frac{S_n}{n} - \mu\right| < \epsilon\right) \xrightarrow{n\to\infty} 1$$ [p.315-316]

## 3. 关键图表、实证数据、经典案例与具体数字
- **Table 7.1 & Figures 7.4–7.5（Example 7.8 掷骰偏心 $\chi^2$ 检验）**：60 次掷骰实测频数 `15, 8, 7, 5, 7, 18`（各期望 `10`），算得卡方值 $V = (25+4+9+25+9+64)/10 = \mathbf{13.6}$，显著超过 $5$ 自由度 $95\%$ 拒绝阈值（约 $11.07$），拒绝公平假说；Figure 7.5 用 `DieTest` 模拟 1000 次公平掷骰（每次 60 下），直方图与 $\chi^2_5$ 密度完美重合 [p.305-306]。
- **Figures 7.6–7.8**：对比 $n$ 个均匀（$n=2\dots 10$）、正态（$n=5\dots 25$）、指数（$n=2\dots 10$）独立和密度的形状演变 [p.307-309]。
- **Exercise 11 & 12（指数最小值加速测量）**：100 只平均寿命 1000 小时的灯泡同时点亮，第一只烧坏的期望时间仅为 $1000/100 = \mathbf{10}$ 小时；同理，每户 30 年才出一次险的保险公司只需编成 50 户一组，观测每组首次理赔时间（均值仅 $30/50 = 0.6$ 年）即可快速反推 $\mu$ [p.311]。
- **Figure 8.1（抛硬币正面比例浓度演化）**：展示 $S_n/n$ 落在区间 $(.45, .55)$ 内的概率面积随 $n$ 增大迅速朝 $.5$ 收拢集中 [p.316]。

## 4. 边界条件、反例、局限性与常见误区
- **切比雪夫不等式的“极值紧性” vs “实际粗糙度”**：一方面，取分布 $P(X=\pm\epsilon)=1/2$ 可使切比雪夫不等式取严格等号（故针对“任意未知分布”不可再改进）；另一方面，对于正态或二项等常见分布，切比雪夫上界（如 $k=5$ 给 $4\%$）极其宽松保守，实际尾部概率小几个数量级 [p.314, p.316]。
- **弱大数定律（依概率收敛）与强大数定律（几乎必然收敛）之别**：Theorem 8.2 证明的是给定大 $n$ 时单次样本平均偏离 $\mu$ 的概率很小（WLLN），而关于单一无限样本路径是否以概率 $1$ 真正收敛到 $\mu$ 属于强大数定律（SLLN，留待 Exercise 15）[p.315]。
- **方差有限假设边界**：本节用切比雪夫证明 WLLN 时要求方差 $\sigma^2 < \infty$（其实只要一阶矩有限即可成立，而对于无限期望的柯西分布，大数定律彻底失效）[p.315]。

## 5. 精确原文位置锚点
- 卡方 $\chi^2$ 检验实例 Table 7.1、Figures 7.4–7.5 与 $n$ 重卷积 Example 7.9（Figures 7.6–7.8）：[p.305-309]
- Exercises 7.2 第 1–21 题（含指数最小值 Exercise 10–12、均匀连乘积 Exercise 13、拉普拉斯差 Exercise 14、支撑集叠加 Exercises 19–20）：[p.309-312]
- Chapter 8 & Section 8.1 切比雪夫不等式 Theorem 8.1、紧性反例与弱大数定律 Theorem 8.2（Figure 8.1, Example 8.2）：[p.313-316]
