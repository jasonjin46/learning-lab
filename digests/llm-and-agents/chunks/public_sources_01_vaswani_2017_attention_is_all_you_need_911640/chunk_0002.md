# 精读笔记：Vaswani et al. (2017) *Attention Is All You Need* — Chunk 0002 (p.8-15)

## 一、本块核心论点与完整逻辑链
1. **正则化手段与代价权衡** `[p.8]`：
   - **Residual Dropout**：在每个子层输出相加并 LayerNorm 之前施加 dropout，同时作用于嵌入向量与位置编码之和；Base 模型 $P_{\text{drop}}=0.1$，EN-DE Big 模型设为 $0.3$，EN-FR Big 模型设为 $0.1$。
   - **Label Smoothing（$\epsilon_{ls}=0.1$）**：刻意软化 one-hot 目标分布。**反直觉现象**：虽然会**恶化（提高）困惑度 Perplexity**（模型更不确定），但显著提升了真实翻译**准确率与 BLEU 分数**。
2. **机器翻译主结果与消融实验逻辑** `[p.8-9]`：
   - **效率碾压**：不仅单模型超越过往 SOTA 与集成模型，而且训练浮点运算量（FLOPs）仅为其零头。
   - **消融验证（Table 3）**：在保持总计算量近似不变的前提下改变头数 $h$、单头维数 $d_k$、模型宽度/深度、dropout 与位置编码类型，验证了：(a) 多头优于单头，但头数过多（$h=32, d_k=16$）反因单头维度过窄而下降；(b) $d_k$ 过小会损害兼容性点积打分质量；(c) 模型规模增大稳定提升性能；(d) 正余弦 PE 与可学习位置嵌入几乎无差异。
3. **跨任务泛化能力** `[p.9-10]`：
   - 在输出存在强结构约束且显著长于输入的**英语成分句法分析（WSJ Penn Treebank）**上，未做任务定制调优的 4 层 Transformer 即使在仅 4 万句小数据集上也超越了此前绝大多数模型与 RNN Seq2Seq。
4. **自注意力头的可解释性可视化** `[p.13-15]`：
   - 第 5 层编码器自注意力中，不同头自发分化出不同句法/语义职责，如捕捉长距动词短语搭配（`making ... more difficult`，Figure 3）、指代消解（`its -> The Law`，Figure 4）和句子结构追踪（Figure 5）。

## 二、数学公式、符号与计算定义
- **训练 FLOPs 估算方法** `[p.8, 脚注 5]`：$\text{FLOPs} \approx \text{训练时长} \times \text{GPU数} \times \text{单卡持续 FP32 算力}$（P100 记为 $9.5\text{ TFLOPS}$，K80/K40/M40 分别为 $2.8/3.7/6.0\text{ TFLOPS}$）。
- **推理 Beam Search 参数** `[p.8, p.10]`：翻译任务 `beam_size = 4`，长度惩罚 $\alpha = 0.6$，最大输出长度 $\text{input\_len} + 50$（允许提前终止）；句法分析 `beam_size = 21`，$\alpha = 0.3$，最大长度 $\text{input\_len} + 300$。
- **Checkpoint Averaging** `[p.8]`：Base 平均最后 5 个间隔 10 分钟的检查点；Big 平均最后 20 个检查点。

## 三、关键实证数据（Table 2, Table 3, Table 4）
1. **WMT 2014 翻译对比（Table 2）** `[p.8]`：
   - **Transformer (base)**：EN-DE **27.3 BLEU**（$3.3\times 10^{18}$ FLOPs），EN-FR **38.1 BLEU**。
   - **Transformer (big)**：EN-DE **28.4 BLEU**（$2.3\times 10^{19}$ FLOPs），EN-FR **41.8 BLEU**（正文 6.1 写单模型 41.0 / 摘要与 Table 2 写 41.8；注意 EN-FR 训练成本低于前代单模型 $1/4$）。
   - 此前最优集成 ConvS2S Ensemble：EN-DE 26.36 BLEU（$7.7\times 10^{19}$ FLOPs），EN-FR 41.29 BLEU（$1.2\times 10^{21}$ FLOPs）。
2. **架构消融（Table 3，newstest2013 dev，per-wordpiece PPL）** `[p.9]`：
   - `base`（$N=6, d=512, d_{ff}=2048, h=8, d_k=d_v=64, 65\text{M params}$）：PPL **4.92**，BLEU **25.8**。
   - **(A) 改变头数 $h$（总维数 $h d_k = 512$ 恒定）**：
     - $h=1, d_k=512$：BLEU 降至 **24.9**（比最优少 0.9）；$h=4$：25.5；$h=16, d_k=32$：**25.8**；$h=32, d_k=16$：降至 **25.4**。
   - **(B) 缩减 $d_k$**：$d_k=16$（BLEU 25.1），$d_k=32$（25.4），均低于 base 的 $d_k=64$（25.8）。
   - **(C) 缩放模型尺寸**：$N=2$（23.7 BLEU, 36M）→ $N=4$（25.3, 50M）→ $N=8$（25.5, 80M）；$d_{\text{model}}=256$（24.5, 28M）→ $d_{\text{model}}=1024$（**26.0**, 168M）；$d_{ff}=1024$（25.4）→ $d_{ff}=4096$（**26.2**, 90M）。
   - **(D) Dropout 影响**：$P_{\text{drop}}=0.0$ 时 PPL 升至 5.77、BLEU 暴跌至 **24.6**；$\epsilon_{ls}=0.0$ 时 PPL 降至 4.67（更自信）但 BLEU 反降至 **25.3**。
   - **(E) 可学习 PE vs 正余弦 PE**：BLEU 分别为 **25.7** vs **25.8**，PPL 均为 **4.92**，几乎一致。
   - `big`（$N=6, d=1024, d_{ff}=4096, h=16, P_{\text{drop}}=0.3, 213\text{M params}$）：dev PPL **4.33**，BLEU **26.4**。
3. **WSJ 句法分析（Table 4）** `[p.10]`：
   - 仅 WSJ 40K 句：Transformer (4 layers) **91.3 F1**（超越 BerkeleyParser 90.4）；半监督 17M 句：**92.7 F1**（仅次于生成式 RNNG 93.3 与多任务 93.0）。

## 四、边界条件、局限性与常见误区
- **PPL 不可跨分词体系直接对比** `[p.9 Table 3 说明]`：Table 3 中的困惑度是基于 BPE wordpiece 计算的，绝对不可与 per-word 困惑度直接比较。
- **PPL 与下游质量并不完全正相关** `[p.8, p.9]`：Label Smoothing 实验（$\epsilon_{ls}=0$ 时 dev PPL=4.67 优于 $\epsilon_{ls}=0.1$ 的 4.92，但 BLEU 反低 0.5）明确说明最低交叉熵/困惑度并不自动等价于最佳生成质量。
- **文本数据规模与过拟合边界** `[p.9]`：在仅 65M 参数、450 万句对下，去掉 dropout（0.0）立即严重过拟合；而在 EN-FR（3,600 万句）大语料上，Big 模型反而将 dropout 从 0.3 降回 0.1。
- **作者自述待解难题** `[p.10]`：作者在结论中明确点出两大未来方向——大输入输出的局部受限注意力（解决 $O(n^2)$），以及**“让生成不再如此串行”（Making generation less sequential）**。
