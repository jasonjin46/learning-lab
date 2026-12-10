# 精读笔记：Bubeck & Cesa-Bianchi (2012)《Regret Analysis of Stochastic and Nonstochastic Multi-armed Bandit Problems》第 2.2–2.4 章（UCB、下界、Thompson Sampling 与重尾边界，[p.13-24]）

> 对应分块：`public_sources_bubeck_cesa_bianchi_2012_bandits_8783a6/chunk_0002`（PDF `p.13-24` / 原论文第 10–21 页）

## 1. 本块核心论点与完整逻辑链

本块是随机多臂老虎机理论的完全核心，严密建立了 **$(\alpha,\psi)$-UCB 算法与 $O(\ln n)$ 有限时间遗憾上界**、**Lai & Robbins (1985) 信息论 $\Omega(\ln n)$ 渐近下界（证明逻辑不可逾越）**，并系统梳理了 KL-UCB、minimax 最优 MOSS、高概率集中陷阱（anytime vs 已知 $n$）、$\varepsilon$-greedy、**Thompson Sampling** 以及**无限 MGF/有限方差重尾分布下的 Robust UCB**。

1. **一般 $(\alpha,\psi)$-UCB 上界证明（2.2 节，Theorem 2.1，[p.13-15]）**：
   - 假设奖励满足指数矩条件 $\ln \mathbb{E}[e^{\lambda(X-\mathbb{E}X)}] \le \psi(\lambda)$，由 Legendre-Fenchel 共轭变换 $\psi^*(\varepsilon)$ 与 Markov 不等式得集中界 $P(\mu_i-\hat{\mu}_{i,s}>\varepsilon)\le e^{-s\psi^*(\varepsilon)}$。
   - 乐观策略选择使“经验均值 + 置信半径 $(\psi^*)^{-1}(\frac{\alpha\ln t}{T_i(t-1)})$”最大的臂。
   - **三事件反证核心证明**：一旦在 $t$ 步误选次优臂 $i$，必至少触发以下三者之一：(1) 最优臂真实均值落在其 UCB 上界之外（Eq. 2.5）；(2) 次优臂经验均值高估真实均值超过置信半径（Eq. 2.6）；(3) 次优臂采样次数尚不足以使置信直径缩小到 $\Delta_i$ 以下（Eq. 2.7：$T_i(t-1) < \frac{\alpha\ln n}{\psi^*(\Delta_i/2)}$）。对前两项按历史采样次数 $s=1..t$ 做 union bound 得 $t\cdot t^{-\alpha} = t^{1-\alpha}$，当 $\alpha>2$ 时级数 $\sum t^{1-\alpha}$ 收敛于 $\frac{\alpha}{\alpha-2}$（常数量级），从而总伪遗憾为 $O(\frac{\ln n}{\Delta_i})$。
2. **Lai-Robbins 信息论不可逾越下界（2.3 节，Theorem 2.2，[p.15-18]）**：
   - 任何一致好策略（对所有次优臂满足 $\mathbb{E}[T_i(n)]=o(n^a),\ \forall a>0$）在 Bernoulli 收益下必满足 $\liminf_{n\to\infty}\frac{\bar{R}_n}{\ln n} \ge \sum_{i:\Delta_i>0}\frac{\Delta_i}{\text{kl}(\mu_i,\mu^*)}$。
   - **测度变换三步精妙证明**：将次优臂 2 的均值从 $\mu_2$ 悄悄拔高至 $\mu_2' > \mu_1$ 使之成为最优臂，但要求 $\text{kl}(\mu_2,\mu_2') \le (1+\varepsilon)\text{kl}(\mu_2,\mu_1)$。若原问题中对臂 2 探索不足 $f_n = \frac{1-\varepsilon}{\text{kl}(\mu_2,\mu_2')}\ln n$ 次，则经验似然比 $\widehat{\text{kl}}_{T_2(n)}$ 难以超过 $(1-\varepsilon/2)\ln n$；利用似然比恒等式 $P'(A)=\mathbb{E}[\mathbf{1}_A e^{-\widehat{\text{kl}}_{T_2(n)}}]$ 配合修正问题中对臂 2 必须频繁拉取（$E'[n-T_2(n)]=o(n^{\varepsilon/2})$）及极大强大数定律，反推出原问题中采样少于 $f_n$ 次的概率趋于 $0$！
3. **前沿改进与算法谱系（2.4 节，[p.19-24]）**：
   - **常数与方差优化（2.4.1–2.4.2）**：用“剥皮法（peeling）”可将 $\alpha>2$ 放宽至 $\alpha>1$（常数降至 $\frac{\alpha}{2\Delta_i}\ln n$）；**UCB-V**（Bernstein 不等式纳入样本方差）与 **KL-UCB**（直接用 kl 球替换 $L_2$ 置信半径）使上界收敛至 $\sum \frac{\Delta_i}{\text{kl}(\mu_i,\mu^*)}\alpha\ln n$，严格碾压 $\alpha$-UCB 并达到 Lai-Robbins 渐近最优！
   - **非分布依赖（Minimax）界（2.4.3）**：当 $\Delta_i \to 0$ 时 $O(\frac{\ln n}{\Delta_i})$ 发散至无意义；截断可得 $\alpha$-UCB 具备 $\sqrt{\alpha n K\ln n}$ 最坏界，而 **MOSS** 消去 $\sqrt{\ln n}$ 因子达到 minimax 最优 $\Theta(\sqrt{nK})$。
   - **$\varepsilon$-greedy、Thompson Sampling 与重尾 Robust-UCB（2.4.5–2.4.7）**：随时间衰减的 $\varepsilon_t = K/(d^2 t)$ 需要精确预知最小间隔下界 $d<\Delta_{\min}$；**Thompson Sampling**（1933）虽出身贝叶斯后验采样，经 Agrawal & Goyal (2012) 与 Kaufmann et al. (2012b) 在频率学派下证得与 UCB 同阶甚至更优的 $O(\ln n)$ 遗憾；**重尾分布**（无指数矩甚至无限高阶矩，仅 $1+\varepsilon$ 阶矩 $\le 1$）下普通经验均值失效，必须改用截断均值或中位数估计器（Robust UCB, Bubeck et al. 2012b）才能恢复 $O(\ln n)$ 遗憾！

## 2. 涉及的全部数学公式、符号定义与成立前提/假设

| 公式 / 定理名称 | 数学表达式 | 符号定义 | 成立前提 / 假设 | 来源锚点 |
| :--- | :--- | :--- | :--- | :--- |
| 指数矩条件与集中界（Eq. 2.2–2.3） | $\ln\mathbb{E}[e^{\pm\lambda(X-\mathbb{E}X)}]\le \psi(\lambda) \implies P(\mu_i-\hat{\mu}_{i,s}>\varepsilon)\le e^{-s\psi^*(\varepsilon)}$ | $\psi^*(\varepsilon)=\sup_{\lambda\in\mathbb{R}}(\lambda\varepsilon-\psi(\lambda))$ | $X_t$ 独立同分布；对于 $[0,1]$ 有界变量，Hoeffding 引理给出 $\psi(\lambda)=\lambda^2/8 \implies \psi^*(\varepsilon)=2\varepsilon^2$ | `[p.13]` |
| $(\alpha,\psi)$-UCB 与 $\alpha$-UCB 策略及上界（Theorem 2.1 & Eq. 2.4） | $I_t\in\arg\max_i\left\{\hat{\mu}_{i,T_i(t-1)}+(\psi^*)^{-1}\!\left(\frac{\alpha\ln t}{T_i(t-1)}\right)\right\}$；有界情况 $\bar{R}_n \le \sum_{\Delta_i>0}\left(\frac{2\alpha}{\Delta_i}\ln n + \frac{\alpha}{\alpha-2}\Delta_i\right)$ | 通用形式为 $\sum_{\Delta_i>0}\left(\frac{\alpha\Delta_i}{\psi^*(\Delta_i/2)}\ln n + \frac{\alpha}{\alpha-2}\Delta_i\right)$（注：原文括号中写成 $\alpha\Delta_i/\psi^* + \alpha/(\alpha-2)$，但外层 $\Delta_i$ 仅在伪遗憾分解下与 $E[T_i(n)]$ 相乘） | i.i.d. 分布满足 (2.2) 指数矩（即 sub-Gaussian 或轻尾）；基础证明要求 $\alpha>2$（剥皮法可放宽至 $\alpha>1$） | `[p.13-14]` |
| Lai-Robbins 渐近下界（Theorem 2.2 & Eq. 2.8） | $\liminf_{n\to\infty}\frac{\bar{R}_n}{\ln n} \ge \sum_{\Delta_i>0}\frac{\Delta_i}{\text{kl}(\mu_i,\mu^*)}$；$2(p-q)^2 \le \text{kl}(p,q) \le \frac{(p-q)^2}{q(1-q)}$ | $\text{kl}(p,q)=p\ln\frac{p}{q}+(1-p)\ln\frac{1-p}{1-q}$ | 一致好策略（对所有 Bernoulli 分布和 $a>0$ 满足 $\mathbb{E}[T_i(n)]=o(n^a)$） | `[p.15-16]` |
| KL-UCB 与 MOSS 界（2.4.2–2.4.3） | KL-UCB：$\sum_{\Delta_i>0}\frac{\Delta_i}{\text{kl}(\mu_i,\mu^*)}\alpha\ln n + O(1)$；MOSS：$\lesssim \min\left(\sqrt{nK}, \frac{K}{\Delta}\ln\frac{n\Delta^2}{K}\right)$ | $\alpha>1$，$\Delta=\min_{i\neq i^*}\Delta_i$ | 有界 $[0,1]$ 奖励；MOSS 需要预先知道总轮数 $n$ | `[p.19-20]` |
| 重尾分布 Robust-UCB 界（2.4.7） | $\bar{R}_n \le \sum_{\Delta_i>0}\left(8\left(\frac{4}{\Delta_i}\right)^{1/\varepsilon}\ln n + 5\Delta_i\right)$ | $\mathbb{E}[\|X\|^{1+\varepsilon}]\le 1$（或有限方差对应 $\varepsilon=1$） | 仅需 $1+\varepsilon$ 阶矩有界（$\varepsilon\in(0,1]$），无需 MGF 存在，但需用稳健均值估计取代普通经验均值 | `[p.22-23]` |

## 3. 关键图表、实证/数值案例与具体数字

- **从 UCB 到 KL-UCB 的常数差距**：对极接近 $0$ 或 $1$ 的 Bernoulli 臂（如 $\mu^*=0.99, \mu_2=0.95,\ \Delta_2=0.04$），Hoeffding 界使用统一方差上界 $1/4$ 导致 $\frac{1}{2\Delta^2}$ 巨大常数，而实际的 $\text{kl}(\mu_2,\mu^*)$ 接近 $\frac{\Delta^2}{\mu^*(1-\mu^*)}$，分母多出 $1/(4\cdot 0.99\cdot 0.01)\approx 25$ 倍的紧致优势，KL-UCB 与 UCB-V 正是通过纳入方差/KL 形状消除这数十倍冗余探索。
- **$\varepsilon_t$-greedy 的敏感性脆弱点（2.4.5，[p.21-22]）**：设置衰减探索率 $\varepsilon_t = K/(d^2 t)$ 仅在人为参数 $0 < d < \min_{i\neq i^*}\Delta_i$ 成立时才能保持 $(K\ln n)/d^2$ 的对数遗憾；一旦真实最小间隔 $\Delta_{\min}$ 小于盲猜的 $d$，探索迅速枯竭并陷入线性遗憾。
- **Thompson Sampling（2.4.6，[p.22]）**：以均匀先验 $\text{Beta}(1,1)$ 起步，每轮维护后验 $\pi_{i,t}$ 并独立抽样 $\theta_{i,t}\sim\pi_{i,t}$ 选最大值，兼具简单实现与和 UCB 同等的 $O(\ln n)$ 频率学派保证。

## 4. 边界条件、反例、局限性与常见误区

1. **常见误区一：“伪遗憾只有 $\ln n$，所以几乎每次运行都不会超过 $O(\ln n)$”（2.4.4 高概率集中陷阱，[p.21]）**：Audibert et al. (2009) 与 Salomon & Audibert (2011) 揭示了一个极为隐蔽的现象：对于不知道总轮数 $n$ 的 **anytime UCB 策略**，随机伪遗憾 $\hat{R}_n = n\mu^* - \sum_{t=1}^n \mu_{I_t}$ **无法**做到围绕 $\ln n$ 呈指数集中——它总有**多项式级小概率（如 $O(n^{-c})$）发生“最优臂开局连黑而被长期搁置”，导致单次运行实际遗憾高达 $\Theta(n)$**！只有预先知道 $n$ 并据此校准探索衰减的策略才能实现指数集中。
2. **常见误区二：将标准 $\alpha$-UCB（$\sqrt{\ln t / T_i}$）直接用于重尾/无限方差分布（2.4.7，[p.22-23]）**：Hoeffding 引理高度依赖有界性 $[0,1]$（或至少 MGF 有限的亚高斯尾）。面对金融收益或互联网停留时长等**重尾分布**（无指数矩，仅 $1+\varepsilon$ 阶矩有限），样本均值自身集中极慢，标准 UCB 会因单次极端离群值把次优臂错误锁死或探索不足，必须替换均值估计器（截断均值 / 中位数均值）。
3. **常见误区三：误以为“无分布假设的 $O(\sqrt{nK})$ 界比 $O(\ln n)$ 差很多”**：当间隔 $\Delta \asymp \sqrt{K/n}$ 时，$O(\frac{K}{\Delta}\ln n)$ 实际上等于或劣于 $\Theta(\sqrt{nK})$！分布依赖对数界只在固定间隔 $\Delta_i$、轮数 $n \gg K/\Delta^2$ 时占优；当备选臂之间几乎一样好时，minimax 界 $\Theta(\sqrt{nK})$ 才是真正紧的刻画。

## 5. 精确原文位置锚点

- `[p.13-15]`（原论文 p.10-12）：Section 2.2 指数矩条件 Eq. (2.2)–(2.3)、$(\alpha,\psi)$-UCB 与 $\alpha$-UCB 定义、Theorem 2.1 三事件反证法完整证明。
- `[p.15-18]`（原论文 p.12-15）：Section 2.3 KL 散度与 Pinsker 不等式 Eq. (2.8)、Theorem 2.2（Lai & Robbins 下界）三步测度变换证明（Eq. 2.9–2.12）。
- `[p.19-23]`（原论文 p.16-20）：Section 2.4.1–2.4.7 精细改进专题（剥皮法常数、UCB-V 与 KL-UCB、MOSS 与 Improved UCB、anytime 高概率多项式尾部缺陷、$\varepsilon_t$-greedy、Thompson Sampling、重尾 Robust-UCB）。
- `[p.24]`（原论文 p.21）：Chapter 3 对抗性老虎机开篇（gain 与 loss 两种等价表述）。
