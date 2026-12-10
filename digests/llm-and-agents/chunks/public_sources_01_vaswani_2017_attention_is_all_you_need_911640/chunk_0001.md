# 精读笔记：Vaswani et al. (2017) *Attention Is All You Need* — Chunk 0001 (p.1-7)

## 一、本块核心论点与完整逻辑链
1. **传统序列建模的根本瓶颈** `[p.2]`：
   - 长期占主导地位的 RNN / LSTM / GRU 必须沿序列位置 $t$ 顺序生成隐藏状态 $h_t = f(h_{t-1}, x_t)$。这种**内在串行性**阻断了单条训练样本内部的并行计算，且在长序列下受显存限制难以增大 batch size。
   - CNN 类序列模型（如 ByteNet、ConvS2S）虽能跨位置并行计算，但任意两个相距 $n$ 的位置之间建立信息联系所需的操作路径长度仍随距离增长（ConvS2S 为 $O(n/k)$ 线性，ByteNet 为 $O(\log_k(n))$ 对数），距离越远越难学习长程依赖。
2. **Transformer 的核心突破** `[p.2-6]`：
   - 彻底抛弃循环（Recurrence）与卷积（Convolution），仅靠**自注意力（Self-Attention）+ 逐位置前馈网络（FFN）+ 残差连接 + LayerNorm** 建立全局依赖，使任意两个位置间的最大路径长度与串行操作数双双降至 **$O(1)$**。
   - **架构主干** `[p.3]`：Encoder 与 Decoder 均由 $N=6$ 个相同层堆叠；所有子层及嵌入输出统一维度 $d_{\text{model}} = 512$；残差输出为 $\text{LayerNorm}(x + \text{Sublayer}(x))$。Decoder 额外包含 Cross-Attention 子层，并在自注意力中引入上三角 $-\infty$ 掩码以维持自回归因果性。
   - **为什么需要缩放（$\frac{1}{\sqrt{d_k}}$）** `[p.4]`：若无缩放，当维度 $d_k$ 较大时，点积 $q \cdot k$ 的方差膨胀为 $d_k$，绝对值变大从而把 Softmax 推入梯度极小的饱和区，导致训练停滞。
   - **为什么需要多头（Multi-Head）** `[p.4-5]`：单头注意力只做一次全局加权平均，会抑制模型同时关注不同位置、不同语义子空间的能力；将 $Q,K,V$ 线性投影到 $h=8$ 个并行子空间（每个 $d_k=d_v=64$），总计算量与单头全维相近，但表达力显著增强。

## 二、数学公式、符号定义与成立前提
1. **Scaled Dot-Product Attention** `[p.4, Eq.(1)]`：
   $$\text{Attention}(Q, K, V) = \text{softmax}\left(\frac{Q K^T}{\sqrt{d_k}}\right) V$$
   - 符号：$Q \in \mathbb{R}^{n \times d_k}, K \in \mathbb{R}^{m \times d_k}, V \in \mathbb{R}^{m \times d_v}$；自回归掩码在 `softmax` 前将非法未来位置设为 $-\infty$ `[p.5]`。
   - **缩放推导前提（脚注 4）** `[p.4]`：假设 $q, k$ 各分量独立同分布，均值为 $0$、方差为 $1$，则点积 $\sum_{i=1}^{d_k} q_i k_i$ 均值为 $0$、方差为 $d_k$；除以 $\sqrt{d_k}$ 可将方差拉回 $1$。
2. **Multi-Head Attention** `[p.5]`：
   $$\text{MultiHead}(Q, K, V) = \text{Concat}(\text{head}_1, \dots, \text{head}_h) W^O, \quad \text{head}_i = \text{Attention}(Q W_i^Q, K W_i^K, V W_i^V)$$
   - 投影矩阵：$W_i^Q, W_i^K \in \mathbb{R}^{d_{\text{model}}\times d_k}$，$W_i^V \in \mathbb{R}^{d_{\text{model}}\times d_v}$，$W^O \in \mathbb{R}^{h d_v \times d_{\text{model}}}$。Base 配置：$h=8, d_k=d_v=d_{\text{model}}/h = 64$。
3. **Position-wise FFN** `[p.5, Eq.(2)]`：
   $$\text{FFN}(x) = \max(0, x W_1 + b_1) W_2 + b_2$$
   - 维度：$d_{\text{model}} = 512$，内层 $d_{ff} = 2048$；等价于两个 $1\times 1$ 卷积核。
4. **Embedding 权重共享与缩放** `[p.5]`：输入/输出嵌入矩阵与 pre-softmax 线性层共享同一权重矩阵，嵌入层权重乘以 $\sqrt{d_{\text{model}}}$。
5. **正余弦位置编码（Sinusoidal PE）** `[p.6]`：
   $$PE_{(pos, 2i)} = \sin\left(\frac{pos}{10000^{2i/d_{\text{model}}}}\right), \quad PE_{(pos, 2i+1)} = \cos\left(\frac{pos}{10000^{2i/d_{\text{model}}}}\right)$$
   - 波长呈几何级数从 $2\pi$ 到 $10000\cdot 2\pi$；作者假设其对任意固定偏移 $k$ 存在线性变换关系 $PE_{pos+k} = M_k PE_{pos}$，且可能外推至超过训练长度的序列。
6. **Learning Rate Schedule（Noam 调度）** `[p.7, Eq.(3)]`：
   $$lrate = d_{\text{model}}^{-0.5} \cdot \min(\text{step\_num}^{-0.5},\ \text{step\_num}\cdot \text{warmup\_steps}^{-1.5})$$
   - Adam 参数：$\beta_1=0.9, \beta_2=0.98, \epsilon=10^{-9}$，$\text{warmup\_steps}=4000$。

## 三、关键数据、复杂度对比与实验设置
1. **层复杂度与路径长度对比（Table 1）** `[p.6]`：
   - **Self-Attention**：每层复杂度 $O(n^2 \cdot d)$，串行操作 $O(1)$，最大路径长度 $O(1)$。
   - **Recurrent**：每层复杂度 $O(n \cdot d^2)$，串行操作 $O(n)$，最大路径长度 $O(n)$。
   - **Convolutional**：每层复杂度 $O(k \cdot n \cdot d^2)$，串行操作 $O(1)$，最大路径长度 $O(\log_k(n))$（空洞卷积）。
   - **Restricted Self-Attention（邻域 $r$）**：复杂度 $O(r \cdot n \cdot d)$，串行 $O(1)$，最大路径 $O(n/r)$。
2. **摘要与训练指标** `[p.1, p.7]`：
   - WMT 2014 EN-DE（约 450 万句对，BPE 共享词表 ~37,000 tokens）：Big 模型达到 **28.4 BLEU**（超越当时所有集成模型 >2 BLEU）。
   - WMT 2014 EN-FR（3,600 万句对，WordPiece 32,000 tokens）：Big 模型在 8 块 P100 上训练 3.5 天（300,000 步，1.0s/step）达到 **41.8 BLEU**；Base 模型 100,000 步（12 小时，0.4s/step）。每批约 25,000 源 token + 25,000 目标 token。

## 四、边界条件、局限性与常见误区
- **平方复杂度瓶颈（$O(n^2 \cdot d)$）** `[p.6-7]`：自注意力仅在 $n < d$ 时每层计算量低于 RNN（$O(n d^2)$）。当上下文长度 $n$ 远超隐藏维 $d$（即现代长上下文场景）时，注意力的 $n^2$ 开销会急剧膨胀——这也是后续 KV-Cache 内存压力与长上下文退化的物理根源。
- **有效分辨率折衷** `[p.2, p.4]`：注意力的加权平均会降低单一位置分辨率（需靠 Multi-Head 补偿）。
- **位置编码外推只是假设** `[p.6]`：作者提出正余弦 PE “可能（may）”允许长度外推，但未在本论文做超长外推验证；现代 LLM 实践已证明绝对正余弦 PE 在长程外推上退化明显（需转向 RoPE/ALiBi 等相对位置编码）。
- **译码仍为自回归串行** `[p.3]`：Transformer 仅在**训练/编码阶段**并行，Decoder 在**推理生成阶段**仍需逐 token 串行输出（$y_1, \dots, y_m$）。
