# 精读笔记：Hoffmann et al. (2022, Chinchilla) *Training Compute-Optimal Large Language Models* — Chunk 0005 (p.29-36)

## 一、本块核心论点与实验细节
1. **Chinchilla vs Gopher 工程超参差异消融（Appendix G, Fig.A6–A7）** `[p.29]`：
   - 除了参数-数据配比（70B/1.4T vs 280B/300B）外，Chinchilla 还引入两项训练细节改进：**AdamW 替代 Adam**，以及在分布式分片优化器状态中**保留更高精度（FP32）权重副本**（前/反向用 bfloat16）。
   - 在 680M 模型上 4 种组合消融（Fig.A6）以及 417M/1.4B 模型对比（Fig.A7）显示：AdamW 无论在训练损失、C4 损失、WikiText-103 困惑度还是 LAMBADA 准确率上均稳定超越 Adam。有趣的是，**AdamW 直到训练至余弦周期约 80% 处才反超 Adam**（再次印证过早截断实验会误判优化器或缩放规律！）。
2. **完整评测分项明细（Appendix H & I, Table A5–A8）** `[p.29-35]`：
   - **The Pile 19 个子集 bpb 对比（Table A5）** `[p.30]`：Chinchilla 在全部 19 个子集上击败 Gopher（如 `github`: 0.337 vs 0.377，`arxiv`: 0.627 vs 0.662，`freelaw`: 0.476 vs 0.513）；仅在 `dm_mathematics`（1.111 vs 1.037）和 `ubuntu_irc`（1.026 vs 0.857）两项上落后 Jurassic-1 (170B)。
   - **MMLU 57 个学科逐项明细（Table A6）** `[p.31]`：Chinchilla 在高中文史政法表现极佳（`us_foreign_policy` 92.0%、`high_school_gov_and_politics` 91.2%、`sociology` 91.0%、`international_law` 90.9%），但在 `college_mathematics`（32.0% vs 37.0%）、`econometrics`（38.6% vs 43.0%）、`formal_logic`（33.3% vs 35.7%）、`moral_scenarios`（36.5% vs 40.2%）上仍弱于 Gopher 280B——说明纯参数容量在硬符号逻辑与高阶数学记忆上仍有一定独立作用。
   - **BIG-bench 62 项逐项明细（Table A7）** `[p.35]`：例如 `metaphor_boolean` 从 59.3% 跃升至 93.1%，`odd_one_out` 从 32.5% 跃升至 70.9%；仅 `crash_blossom`（47.6 vs 63.6）、`dark_humor_detection`（66.2 vs 83.1）、`mathematical_induction`（47.3 vs 57.6）、`logical_args`（56.2 vs 59.1）4 项低于 Gopher。
   - **Chinchilla Model Card（Table A8）** `[p.31-34]`：SentencePiece 32,000 词表（不做 NFKC 归一化）；仅训练英文为主语料，非洲裔美国人英语等方言性能不均；社会职业性别偏见依然映射训练语料（如 `dietician`/`receptionist` 更偏女性，`carpenter`/`sheriff` 更偏男性）。
3. **完整训练模型家族清单（Appendix J, Table A9）** `[p.36]`：
   - 详列全研究涉及的所有模型配置（从 44M 参数 `8层, d_model=512, 8头` 到 16,183M 参数 `47层, d_model=5120, 40头, kv_size=128`），保证实验可复现。

## 二、关键数据与配置细节
- **KV Head 维度规律（Table A9）** `[p.36]`：44M~306M 模型采用 `kv_size = 64`；425M~16.18B 模型均采用 `kv_size = 128`，且 `ffw_size = 4 × d_model`（如 16.18B 为 `d_model=5120, ffw_size=20480, n_heads=40, n_layers=47`）。
- **Winogender 评测协议（H.3）** `[p.30]`：测量不同性别代词句子补全到“指代谁”的概率差异。

## 三、边界条件与局限性
- **安全与隐私诚实披露** `[p.33-34]`：Model Card 明确声明未过滤毒性和个人隐私信息（因为机械过滤反而会损害特定群体的代表性，参考 Welbl et al. 2021），模型不得未经下游安全对齐直接用于高风险决策。
- **MMLU/BIG-bench 少数任务的反例意义** `[p.31, p.35]`：Chinchilla 虽总分大胜，但在 `college_mathematics`、`formal_logic`、`mathematical_induction` 上均略逊于 280B 参数的 Gopher——证明**对于抽象推理和稀缺硬知识，在相同算力下小模型有时也无法 100% 抹平参数容量劣势**，也为后续第 8 课引入 CoT（Test-Time Compute）做了最佳铺垫。
