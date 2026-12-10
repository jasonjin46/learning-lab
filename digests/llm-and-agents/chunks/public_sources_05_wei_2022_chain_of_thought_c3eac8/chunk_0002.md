# 精读笔记：Wei et al. (2022) *Chain-of-Thought Prompting Elicits Reasoning in Large Language Models* — Chunk 0002 (p.6-10)

## 一、本块核心论点与完整逻辑链
1. **三大控制消融实验证明 CoT 的真正因果机制（Section 3.3, Fig.5）** `[p.6]`：
   - **Equation Only**：只在简单一两步题有效，在 GSM8K 上远不如自然语言 CoT。
   - **Variable Compute Only（用等长点号 `...` 替代推理文本）**：测试“CoT 有效是不是仅因为多消耗了推理计算步数？”。结果输出等长 `...` 的表现与 Standard 基线持平——证明**单纯增加前向计算 token 数无效，必须用有语义的自然语言表达中间状态**（外化工作记忆）。
   - **Reasoning After Answer（先给答案再写推理）**：测试“CoT 有效是不是仅因为提示触发了预训练知识？”。结果先答后解释与基线持平——证明**自回归模型必须在生成最终答案之前先产出推理链，才能把中间结论作为条件喂给后续 token**。
2. **提示稳健性与脆弱性并存（Section 3.4, Fig.6）** `[p.6-7]`：
   - 更换三位独立撰写者（Annotator A/B/C）、刻意精简风格、以及从 GSM8K 训练集随机抽三组示例，CoT 在 LaMDA 137B 上**全部大幅优于标准提示**，说明 CoT 不依赖某一种特定文风（但不同示例间仍有明显方差）。
3. **常识推理扩展（Section 4, Fig.7）** `[p.7]`：
   - 在 CSQA、StrategyQA、Date Understanding、Sports Understanding、SayCan（机器人规划）上，CoT 对 PaLM 540B 均带来提升，StrategyQA 达 **75.6%**（超越此前 SOTA 69.4%），Sports Understanding 达 **95.4%**（超越普通人类体育迷 84%）；但注意 **CSQA 上 CoT 增益极小**。
4. **符号推理与长度外推泛化（Section 5, Fig.8）** `[p.8]`：
   - 在 **Last Letter Concatenation**（取名字每词末字母拼接）与 **Coin Flip**（硬币翻转状态追踪）两个任务中：训练示例只有 **2 个词 / 2 次翻转**，测试集额外评估 **OOD 3 步与 4 步**。
   - **OOD 长度外推**：标准提示在 OOD（3/4 步）上彻底失败（末字母拼接几乎为 **0%**，翻硬币停在 ~50% 瞎猜）；而 100B+ 模型配合 CoT 即使只看过 2 步示例，也能显著泛化到 3 步和 4 步序列！
5. **作者对局限性的坦诚界定（Section 6）** `[p.9]`：
   - (1) CoT 模拟人类思维外显，**不代表模型真正具备人类意义上的“推理”**；(2) 若用于微调，人工标注 CoT 成本高；(3) **不保证推理路径一定正确**，错误推理也可能歪打正着，且事实性幻觉仍未解决；(4) 仅在百亿/千亿超大模型涌现，部署推理成本高昂。

## 二、关键实证发现汇总
- **Figure 5（p.6）**：LaMDA 137B 与 PaLM 540B 上，Standard、Equation Only、Variable Compute (`...`)、Reasoning After Answer 远低于 CoT Prompting。
- **Zhao et al. (2021) 背景对比** `[p.6]`：传统分类 few-shot 示例顺序变动可让 GPT-3 在 SST-2 上从 54.3% 剧烈震荡到 93.4%，相比之下算术 CoT 对注解者和顺序的稳定性显著更好（虽仍存在方差）。
- **SayCan 机器人规划** `[p.4, p.7]`：将自然语言指令拆成“Explanation + Plan (`find -> pick -> find -> put -> done`)”，PaLM 540B 上 CoT 显著提升动作序列成功率。

## 三、边界条件与注意事项
- **“先算后答”的因果铁律** `[p.6]`：受限于 Decoder-only 单向自回归因果掩码，推理过程必须写在最终答案**之前**，否则模型在预测答案 token 时根本“看不见”后面的推理（与人类“写完结论再补理由”截然不同）。
- **符号任务小模型彻底失能** `[p.8]`：即便示例里已经给出了完美的推理模板（只需照抄结构代入新符号），$<10\text{B}$ 模型依然学不会，直到 ~100B 才涌现。
- **CoT 对 CSQA 增益微弱** `[p.7]`：以事实/常识选择为主、不涉及多跳状态追踪的任务，CoT 提升有限（仅当模型本身缺知识时 CoT 变不出事实）。
