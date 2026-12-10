# 精读笔记：Bubeck & Cesa-Bianchi (2012)《Regret Analysis of Stochastic and Nonstochastic Multi-armed Bandit Problems》第 3.1–3.3 章（Exp3、Exp3.P 与对抗下界，[p.25-36]）

> 对应分块：`public_sources_bubeck_cesa_bianchi_2012_bandits_8783a6/chunk_0003`（PDF `p.25-36` / 原论文第 22–33 页）

## 1. 本块核心论点与完整逻辑链

本块是**对抗性（非随机）多臂老虎机（Adversarial Bandits）**的理论主干，完整建构了：**1) 确定性算法必惨败的反例与随机化 Exp3 算法；2) Exp3 的 $\tilde{O}(\sqrt{nK\ln K})$ 伪遗憾上界（含五步势函数对数配分证明）；3) 为克服重要度采样方差爆炸而引入偏置增益估计+均匀探索混合的 Exp3.P 高概率遗憾界；4) 对抗性/Minimax 不可逾越的 $\Omega(\sqrt{nK})$ 下界引理**。

1. **为什么对抗环境中必须随机化（[p.25]）**：
   - 任意确定性策略 $I_t$ 在 $K\ge 2$ 时都可被全知对手精准针对（若 $I_t=1$ 则令 $\ell_{2,t}=0$ 且 $\ell_{1,t}=1$，否则令 $\ell_{1,t}=0$），导致总遗憾 $R_n \ge n/2$（线性灾难）。唯有引入外部随机性才能“出其不意”。
2. **Exp3 核心机制与五步势函数证明（3.1 节，Theorem 3.1，[p.26-30]）**：
   - **逆概率加权无偏估计（Importance Weighting）**：在 bandit 反馈下虽只能看到所选臂 $I_t$ 的损失 $\ell_{I_t,t}$，但构造 $\tilde{\ell}_{i,t} = \frac{\ell_{i,t}}{p_{i,t}}\mathbf{1}_{I_t=i}$ 即可满足 $\mathbb{E}_{I_t\sim p_t}[\tilde{\ell}_{i,t}] = \ell_{i,t}$，且二阶矩满足 $\mathbb{E}_{I_t\sim p_t}[1/p_{I_t,t}] = K$。
   - **指数权重更新**：依估计累计损失 $\tilde{L}_{i,t}$ 按玻尔兹曼分布 $p_{i,t+1} \propto \exp(-\eta_t \tilde{L}_{i,t})$ 分配概率。
   - **五步证明逻辑**：把单步预期损失改写为对数累积量生成函数差值（Eq. 3.7），第一项用 $e^{-x}-1+x \le x^2/2$ 控制得 $\frac{\eta_t}{2p_{I_t,t}}$（取期望恰为 $\frac{K}{2}\eta_t$！），第二项写成势函数差 $\Phi_{t-1}(\eta_t)-\Phi_t(\eta_t)$，经 Abel 分部求和及证明 $\Phi_t'(\eta) = \frac{1}{\eta^2}\text{KL}(p_t^\eta, p_1) \ge 0$（对非增步长 $\eta_{t+1}\le\eta_t$ 自动 $\le 0$），最终收拢得通式 $\bar{R}_n \le \frac{K}{2}\sum_{t=1}^n \eta_t + \frac{\ln K}{\eta_n}$。
   - 取定长最优 $\eta=\sqrt{\frac{2\ln K}{nK}}$ 得 $\bar{R}_n \le \sqrt{2nK\ln K}$；取 anytime 时变步长 $\eta_t=\sqrt{\frac{\ln K}{tK}}$ 得 $\bar{R}_n \le 2\sqrt{nK\ln K}$。
3. **Exp3 的高方差缺陷与 Exp3.P 的乐观偏置补救（3.2 节，[p.30-36]）**：
   - 普通 Exp3 的 $\tilde{\ell}_{i,t}$ 方差高达 $1/p_{i,t}$，即使以 $\gamma \sim n^{-1/2}$ 混入均匀分布，累积估计方差仍达 $n^{3/2}$，无法保证高概率集中，且面对**非不知情（自适应）对手**时伪遗憾无法控住真实期望遗憾 $\mathbb{E}[R_n]$。
   - **Exp3.P（Auer et al. 2002b）**：改写为增益形式并人为加上乐观探索偏置 $\tilde{g}_{i,t} = \frac{g_{i,t}\mathbf{1}_{I_t=i} + \beta}{p_{i,t}}$，同时以概率 $\gamma$ 混合均匀探索（Figure 3.1）。Lemma 3.1 通过条件指数矩 $\mathbb{E}_t[\exp(\beta g_{i,t}-\beta\tilde{g}_{i,t})]\le 1$ 证得真累积收益以至少 $1-\delta$ 概率不超过 $\sum \tilde{g}_{i,t} + \frac{\ln(1/\delta)}{\beta}$。由此不仅证得高概率遗憾界 $O(\sqrt{nK\ln(K/\delta)})$（Theorem 3.2），还通过尾概率积分一举给出适用于**任意自适应对手**的期望遗憾界 $\mathbb{E}[R_n] \le 5.15\sqrt{nK\ln K} + \sqrt{nK/\ln K}$（Theorem 3.3）。
4. **Minimax 信息论下界开启（3.3 节，Theorem 3.4，[p.36]）**：
   - 存在一组随机（Bernoulli）收益分布，使**任何**（包括随机化）策略的伪遗憾至少为 $\frac{1}{20}\sqrt{nK}$，证明 $\sqrt{nK}$ 量级在无分布隙依赖时无法突破。

## 2. 涉及的全部数学公式、符号定义与成立前提/假设

| 公式 / 定理名称 | 数学表达式 | 符号定义 | 成立前提 / 假设 | 来源锚点 |
| :--- | :--- | :--- | :--- | :--- |
| 重要度加权无偏估计（Exp3） | $\tilde{\ell}_{i,t} = \frac{\ell_{i,t}}{p_{i,t}}\mathbf{1}_{I_t=i},\quad \mathbb{E}_{I_t\sim p_t}[\tilde{\ell}_{i,t}]=\ell_{i,t},\quad \mathbb{E}_{I_t\sim p_t}\!\left[\frac{1}{p_{I_t,t}}\right]=K$ | $p_{i,t} > 0$ 为第 $t$ 轮选臂 $i$ 的概率 | 损失有界 $\ell_{i,t}\in[0,1]$，且探索分布全支撑 $p_{i,t}>0$ | `[p.26-27]` |
| Exp3 伪遗憾一般上界与两种步长（Theorem 3.1） | $\bar{R}_n \le \frac{K}{2}\sum_{t=1}^n \eta_t + \frac{\ln K}{\eta_n}$；定长 $\eta=\sqrt{\frac{2\ln K}{nK}} \implies \bar{R}_n\le\sqrt{2nK\ln K}$；Anytime $\eta_t=\sqrt{\frac{\ln K}{tK}} \implies \bar{R}_n\le 2\sqrt{nK\ln K}$ | $\eta_t>0$ 非增学习率，$K$ 为臂数，$n$ 为总轮数 | 收益/损失有界在 $[0,1]$；不需要分布平稳假设，但 $\bar{R}_n$ 的清晰语义需要不知情对手 | `[p.27]` |
| Exp3.P 偏置增益集中引理（Lemma 3.1） | $\tilde{g}_{i,t}=\frac{g_{i,t}\mathbf{1}_{I_t=i}+\beta}{p_{i,t}} \implies P\!\left(\sum_{t=1}^n g_{i,t} > \sum_{t=1}^n \tilde{g}_{i,t} + \frac{\ln(\delta^{-1})}{\beta}\right)\le \delta$ | $\beta\in(0,1]$ 为探索偏置参数，$\delta\in(0,1)$ | $g_{i,t}\in[0,1]$，$p_{i,t}>0$，基于条件鞅指数矩 $\exp(x)\le 1+x+x^2\ (x\le 1)$ | `[p.31]` |
| Exp3.P 高概率遗憾界（Theorem 3.2） | 当 $\gamma\le 1/2,\ (1+\beta)K\eta\le\gamma$ 时以 $\ge 1-\delta$ 概率：$(3.10)\ R_n\le 5.15\sqrt{nK\ln(K\delta^{-1})}$；或统一型 $(3.11)\ R_n\le\sqrt{\frac{nK}{\ln K}}\ln(\delta^{-1})+5.15\sqrt{nK\ln K}$ | 参数 $\beta=\sqrt{\frac{\ln(K\delta^{-1})}{nK}}$（或 $\sqrt{\frac{\ln K}{nK}}$），$\eta=0.95\sqrt{\frac{\ln K}{nK}},\ \gamma=1.05\sqrt{\frac{K\ln K}{n}}$ | 需已知 $n$，收益 $g_{i,t}\in[0,1]$，对**任意**（含自适应）对手成立 | `[p.32-33]` |
| Exp3.P 期望遗憾界（Theorem 3.3） | $\mathbb{E}[R_n] \le 5.15\sqrt{nK\ln K} + \sqrt{\frac{nK}{\ln K}}$ | 参数取与 $\delta$ 无关版本 | 对**任意自适应（non-oblivious）对手**均成立 | `[p.35-36]` |
| Minimax 遗憾下界（Theorem 3.4） | $\inf_{\text{forecaster}}\sup_{\nu} \left(\max_i \mathbb{E}\sum_{t=1}^n Y_{i,t} - \mathbb{E}\sum_{t=1}^n Y_{I_t,t}\right) \ge \frac{1}{20}\sqrt{nK}$ | $Y_{i,t}\in\{0,1\}$ | 即使限制在最简单的 i.i.d. Bernoulli 收益家族中，最坏情况仍至少 $\frac{1}{20}\sqrt{nK}$ | `[p.36]` |

## 3. 关键图表、实证/数值案例与具体数字

- **Figure 3.1（[p.32]）**：完整给出 `Exp3.P` 伪代码框，清晰对比普通 Exp3：概率更新采用 $(1-\gamma)\frac{\exp(\eta \tilde{G}_{i,t})}{\sum_k \exp(\eta \tilde{G}_{k,t})} + \frac{\gamma}{K}$，其中显式下界 $p_{i,t}\ge \gamma/K$ 确保分母不至过小引发方差失控。
- **确定性玩家 $\Omega(n)$ 反例（[p.25]）**：当 $K\ge 2$ 时，任意确定性策略总能被对手每轮构造“所选臂损失 $1$、其余某臂损失 $0$”，从而 $n$ 轮后 $R_n \ge n/2$（事实上当固定某臂不选时另一臂总得 $0$，若多臂切换则鸽巢原理必有一臂累计损失至多 $n/2$ 甚至 $n(1-1/K)$ 对比，原文简洁取两臂构造得 $n/2$）。
- **Exp3 已知 $n$ vs Anytime 常数对比（Theorem 3.1，[p.27]）**：已知总轮数 $n$ 的定长步长给出常数 $\sqrt{2}\approx 1.414$，未知 $n$ 的 anytime 步长 $\eta_t\propto 1/\sqrt{t}$ 仅付出常数 $2$ 的温和代价（比值 $\sqrt{2}$ 倍）。

## 4. 边界条件、反例、局限性与常见误区

1. **常见误区一：认为纯 Exp3（不加 $\beta$ 偏置与 $\gamma$ 混合）只求高概率界也能用（[p.30-31]）**：原始 Exp3 虽在伪遗憾期望上与混合版表现一致甚至更简洁（脚注提及 Stoltz 2005 证明计算伪遗憾时无需混入均匀分布），但**无偏估计 $\ell_{i,t}/p_{i,t}$ 的方差没有上界保障**！一旦某个臂连续几次表现不佳导致 $p_{i,t}\to 0$，它几乎永远不会被选中，即便选中一次梯度爆炸也足以破坏集中性——因此获取高概率遗憾界或抗自适应对手必须依赖 Exp3.P 中的 $\beta$ 偏置与 $\gamma$ 混合下界。
2. **常见误区二：把“对抗环境下 $\bar{R}_n$ 有界”等价于“适应自适应对手没问题”（[p.25, 35]）**：在自适应（non-oblivious）对手下，伪遗憾 $\bar{R}_n$ 与真实期望遗憾 $\mathbb{E}[R_n]$ 之间存在差距，且不能直接靠 $\bar{R}_n$ 推导 $\mathbb{E}[R_n]$。只有像 Theorem 3.3 那样通过**高概率上界积分**才能在自适应对手下直接控制 $\mathbb{E}[R_n]$。
3. **Exp3.P 参数的隐含边界约束（[p.33, 35]）**：Theorem 3.2 证明依赖 $(1+\beta)K\eta \le \gamma \le 1/2$（保证 $\eta \tilde{g}_{i,t}\le 1$ 从而可使用不等式 $e^x \le 1+x+x^2$），因此要求总轮数 $n$ 足够大（至少满足 $5.15\sqrt{nK\ln(K\delta^{-1})} > n$ 时结论本身平凡成立，否则自动蕴含 $\gamma\le 0.21, \beta\le 0.1$）。
4. **$\sqrt{\ln K}$ 间隙的存在（预告下一块）**：Exp3/Exp3.P 上界比 Theorem 3.4 的 $\Omega(\sqrt{nK})$ 下界多出 $\sqrt{\ln K}$ 因子——该间隙由后续 INF / Mirror Descent 消除。

## 5. 精确原文位置锚点

- `[p.25]`（原论文 p.22）：损失/收益等价转换、确定性策略 $R_n\ge n/2$ 反例与对抗伪遗憾 Eq. (3.1)。
- `[p.26-30]`（原论文 p.23-27）：Section 3.1 Exp3 算法框图、重要度加权无偏估计、Theorem 3.1（Eq. 3.2–3.4）五步势函数完整证明（Eq. 3.5–3.9）。
- `[p.30-36]`（原论文 p.27-33）：Section 3.2 Lemma 3.1（$\beta$ 偏置增益高概率控制）、Figure 3.1 `Exp3.P`、Theorem 3.2（Eq. 3.10–3.16）与 Theorem 3.3（积分法得自适应对手期望遗憾 Eq. 3.17）。
- `[p.36]`（原论文 p.33）：Section 3.3 Theorem 3.4（Minimax $\frac{1}{20}\sqrt{nK}$ 下界陈述）。
