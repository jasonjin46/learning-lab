# 精读笔记：Kaplan et al. (2020) *Scaling Laws for Neural Language Models* — Chunk 0002 (p.8-13)

## 一、本块核心论点与完整逻辑链
1. **模型形状不敏感性（Section 3.1）** `[p.8, Fig.5-6]`：
   - 保持非嵌入参数 $N$ 恒定，宽泛调节深度/宽度比 $d_{\text{model}}/n_{\text{layer}}$（跨度达 **40 倍**，从 $(6, 4288)$ 到 $(48, 1600)$）、FFN 比例 $d_{ff}/d_{\text{model}}$、单头维度 $d_{\text{model}}/n_{\text{head}}$，测试损失仅波动几个百分点（且多出 1% 损失仅需 22% 额外算力即可抹平）。
   - **关键对比（Figure 6）**：若把嵌入层算入总参数，不同层数模型曲线分散；剔除嵌入层仅看 $N$ 后，除了 $<2$ 层或极端深宽比外，所有模型塌缩到同一条幂律曲线 $L(N) = (N_c/N)^{\alpha_N}$。
2. **Transformer vs LSTM 长上下文优势（Section 3.2.1）** `[p.9, Fig.7]`：
   - 在序列靠前位置（$<100$ tokens），LSTM 表现接近甚至不逊于 Transformer；但在更长上下文中，LSTM 损失很快陷入平台期（plateau），而 Transformer 在整个 1024-token 上下文中持续下降，在渐近极限下显著胜出。
3. **跨分布泛化规律（Section 3.2.2）** `[p.10, Fig.8]`：
   - 仅在 WebText2 训练的模型，在 Books、Wikipedia、Common Crawl、Internet Books 上测试，损失同样随 $N$ 呈现几乎相同斜率的幂律下降，仅存在一个缓慢增大的恒定偏移。**跨分布泛化仅取决于分布内验证损失，与训练阶段或是否临近收敛无关**。
4. **有限数据与过拟合的普适定律（Section 4）** `[p.10-12, Fig.9]`：
   - 作者依据 3 条原则构造 $L(N,D)$：(1) 词表变化仅整体缩放 $N_c, D_c$；(2) $N\to\infty$ 退化为 $L(D)$，$D\to\infty$ 退化为 $L(N)$；(3) $L(N,D)$ 在 $D=\infty$ 处解析可展成 $1/D$ 整数幂级数（对应样本方差 $\propto 1/D$）。
   - 定义过拟合相对增量 $\delta L(N, D) \equiv L(N,D)/L(N,\infty) - 1$，它几乎完全由单比值 $(N/N_c)^{\alpha_N/\alpha_D} \cdot (D_c/D)$ 决定。
5. **临界批大小 $B_{\text{crit}}(L)$ 与步数/算力权衡（Section 5.1）** `[p.12-13, Fig.10]`：
   - 基于 McCandlish et al. [MKAT18]，训练达到给定损失 $L$ 所需的步数 $S$ 与样本量 $E = BS$ 满足双曲权衡 $(S/S_{\min}-1)(E/E_{\min}-1)=1$，定义 $B_{\text{crit}}(L) \equiv E_{\min}/S_{\min}$。
   - $B_{\text{crit}}(L)$ **直接不依赖于模型大小 $N$，只取决于目标损失 $L$**：$B \ll B_{\text{crit}}$ 最省算力，$B \gg B_{\text{crit}}$ 最省串行步数（时间），$B \approx B_{\text{crit}}$ 兼具两者（需 $2 S_{\min}$ 步和 $2 E_{\min}$ 样本）。

## 二、数学公式与拟合数值
1. **联合 $L(N, D)$ 拟合参数（Table 2）** `[p.11]`：
   $$\alpha_N = 0.076, \quad \alpha_D = 0.103, \quad N_c = 6.4 \times 10^{13}, \quad D_c = 1.8 \times 10^{13}$$
2. **避免过拟合的最小数据需求** `[p.12, Eq.(4.4)]`：
   - 以不同随机种子波动 $\approx 0.02$ 为阈值，避免过拟合需要：
     $$D \gtrsim (5 \times 10^3) N^{0.74}$$
   - 即模型扩大 8 倍，为防过拟合只需数据扩大约 $8^{0.74} \approx 5$ 倍 `[p.3, p.12]`。
3. **批大小折算公式（Section 5.1）** `[p.13, Eq.(5.1)-(5.5)]`：
   $$B_{\text{crit}}(L) \approx \frac{B_*}{L^{1/\alpha_B}} \quad (B_* \approx 2\times 10^8,\ \alpha_B \approx 0.21 \Rightarrow B_{\text{crit}} \propto L^{-4.8})$$
   - 损失每下降 13%，临界批大小大约翻倍 `[p.12 Fig.10]`；等效最小步数 $S_{\min}(S) = \frac{S}{1 + B_{\text{crit}}(L)/B}$，等效最小算力 $C_{\min}(C) = \frac{C}{1 + B/B_{\text{crit}}(L)}$。

## 三、关键实证数字
- 模型规模扫描：从 $(2, 128)$ 到 1.5B 非嵌入参数（最深达 207 层、`dmodel=768`，或最宽 `6层, dmodel=4288`）`[p.8]`。
- 固定数据集测试点：`21M, 43M, 86M, 172M, 344M, 688M, 1.4B, 22.0B` tokens `[p.11 Fig.9]`；$N < 10^9$ 模型在全量 22B WebText2 上几乎无过拟合，最大模型略有轻微过拟合 `[p.12]`。

## 四、边界条件与常见误区
- **极小数据集失效** `[p.11]`：当数据集缩减 1024 倍至约 $2\times 10^7$ tokens（每个 epoch 仅 40 步更新）时，$L(N,D)$ 拟合变差且极早期即发生过拟合。
- **“不发生过拟合”不等于“算力最优”** `[p.12]`：作者特别提醒，$D \gtrsim 5\times 10^3 N^{0.74}$ 是**防过拟合门槛**，但若目标是在给定算力 $C$ 下取得最低损失，Kaplan 框架认为应采用比这更少的数据（早停大容量模型）——这一结论在 Chinchilla (2022) 中成为被重审的核心争议点。
- **未调节正则化** `[p.12]`：所有实验均固定 10% dropout，未随 $N, D$ 优化正则化策略。
