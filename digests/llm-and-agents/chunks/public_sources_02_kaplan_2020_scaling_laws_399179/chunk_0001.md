# 精读笔记：Kaplan et al. (2020) *Scaling Laws for Neural Language Models* — Chunk 0001 (p.1-7)

## 一、本块核心论点与完整逻辑链
1. **核心发现总纲** `[p.1-3]`：
   - 语言模型的交叉熵测试损失 $L$ 与三个宏观尺度因子——**非嵌入参数量 $N$**、**数据集 Token 数 $D$**、**最优分配训练算力 $C_{\min}$**——在跨越 6~8 个数量级范围内呈现平滑的**幂律关系（Power-law）**（前提是另外两个因素未形成瓶颈）。
   - **形状弱相关性**：只要在合理范围内，模型宽度/深度（aspect ratio）、注意力头数、FFN 比例等架构细节对损失影响极弱；真正主导性能的是 $N, D, C$。
   - **大模型的超高样本效率（Sample Efficiency）** `[p.3-4]`：更大的模型只需更少的优化步数和更少的数据样本就能达到同等交叉熵损失。
   - **Kaplan 核心推论（后续将被 Chinchilla 修正）** `[p.1, p.3-5]`：在固定算力预算 $C$、不限模型大小与数据时，最省算力的做法是**训练极大模型、仅用相对温和的数据量并在远未收敛时提前停止**（$N \propto C^{0.73}$，而 $D \propto C^{0.27}$）。
2. **参数与计算量精确记账（Section 2.1）** `[p.6-7, Table 1]`：
   - **剔除嵌入参数的原因**：令 $N \approx 2 d_{\text{model}} n_{\text{layer}} (2 d_{\text{attn}} + d_{ff}) = 12 n_{\text{layer}} d_{\text{model}}^2$（标准配比 $d_{\text{attn}} = d_{ff}/4 = d_{\text{model}}$），剔除词表与位置嵌入参数 $(n_{\text{vocab}} + n_{\text{ctx}}) d_{\text{model}}$ 后，幂律曲线才会高度干净重合。
   - **单 Token 计算量估计**：前向 $C_{\text{forward}} \approx 2N + 2 n_{\text{layer}} n_{\text{ctx}} d_{\text{attn}}$（2 来自乘加运算 MAC）；只要 $d_{\text{model}} \gg n_{\text{ctx}}/12$，上下文长度相关的二次项占比很小，计入反向传播（约 2 倍前向）后，总训练计算量近似为 **$C \approx 6 N B S$**（即每训练 Token 约 $6N$ FLOPs）。

## 二、数学公式、符号定义与成立前提
1. **三大单因素幂律** `[p.4, Eq.(1.1)-(1.3)]`：
   - 无限数据、训练至收敛：$L(N) = (N_c / N)^{\alpha_N}$，其中 $\alpha_N \approx 0.076$，$N_c \approx 8.8 \times 10^{13}$。
   - 超大模型、有限数据早停：$L(D) = (D_c / D)^{\alpha_D}$，其中 $\alpha_D \approx 0.095$，$D_c \approx 5.4 \times 10^{13}$ tokens。
   - 最优模型大小且小 Batch ($B \ll B_{\text{crit}}$)：$L(C_{\min}) = (C_c^{\min} / C_{\min})^{\alpha_C^{\min}}$，其中 $\alpha_C^{\min} \approx 0.050$，$C_c^{\min} \approx 3.1 \times 10^8$ PF-days（$1\text{ PF-day} = 8.64 \times 10^{19}$ FLOPs）。
2. **联合过拟合方程与学习曲线方程** `[p.5, Eq.(1.5)-(1.6)]`：
   $$L(N, D) = \left[ \left(\frac{N_c}{N}\right)^{\alpha_N/\alpha_D} + \frac{D_c}{D} \right]^{\alpha_D}$$
   $$L(N, S) = \left(\frac{N_c}{N}\right)^{\alpha_N} + \left(\frac{S_c}{S_{\min}(S)}\right)^{\alpha_S} \quad (\alpha_S \approx 0.76, S_c \approx 2.1\times 10^3)$$
3. **临界批大小（Critical Batch Size）与算力最优分配指数** `[p.5, Eq.(1.4), (1.7)-(1.8)]`：
   - $B_{\text{crit}}(L) = B_* / L^{1/\alpha_B}$（$B_* \approx 2\times 10^8$ tokens，$\alpha_B \approx 0.21$）。
   - 算力最优分配指数（假设固定学习率调度/有效步数模型）：
     $$\alpha_C^{\min} = \frac{1}{1/\alpha_S + 1/\alpha_B + 1/\alpha_N} \approx 0.052 \text{ (拟合 0.050)}$$
     预测 $N \propto C_{\min}^{0.73}$，$B \propto C_{\min}^{0.24}$，$S \propto C_{\min}^{0.03}$，$D = B\cdot S \propto C_{\min}^{0.27}$。

## 三、关键实验设置与数字
- **实验覆盖范围** `[p.7]`：非嵌入参数 $N$ 从 **768 到 15 亿（1.5B）**；数据集 WebText2（2,030 万篇文档、96 GB 文本、22.9B BPE tokens，词表 $n_{\text{vocab}}=50257$，保留 6.6 亿 tokens 作测试），子集采样 22M 到 23B tokens；默认上下文 $n_{\text{ctx}}=1024$，批大小 $2^{19}=524,288$ tokens，训练 $2.5\times 10^5$ 步。
- **WebText2 分词统计（p.18 脚注预设 / p.7）**：每词约 1.4 tokens，每 token 约 4.3 字符；每参数量翻倍，损失乘以 $2^{-\alpha_N} = 0.95$ `[p.5]`。

## 四、边界条件、局限性与常见误区
- **嵌入参数与尺度常数的非本质性** `[p.5]`：$N_c, D_c, C_c^{\min}$ 的绝对数值取决于词表大小和分词器选择，不具备普适物理常数意义；只有幂律指数更具结构性。
- **$C \approx 6N$ 近似失效边界** `[p.7]`：仅在 $d_{\text{model}} \gg n_{\text{ctx}}/12$ 时成立；若进入现代超长上下文（如 $n_{\text{ctx}} \gtrsim 12 d_{\text{model}}$），$2 n_{\text{layer}} n_{\text{ctx}} d_{\text{attn}}$ 的注意力二次项不可忽略。
- **隐藏伏笔（被 Chinchilla 推翻之处）** `[p.6-7]`：Kaplan 实验统一固定训练 $2.5\times 10^5$ 步且对所有实验使用固定的余弦衰减长度，未针对较短 token 预算重新调优学习率退火终点，从而低估了数据量 $D$ 的边际回报。
