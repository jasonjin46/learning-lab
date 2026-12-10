# 精读笔记：`think_bayes_2e_allen_downey.md` — `chunk_0003` (`L918-L1402`)

> 原文位置：`[L918-L1402]`，覆盖 **Chapter 1** 总结与练习（`[L918-L1107]`）以及 **Chapter 2: Bayes's Theorem** 前半部分（曲奇问题、历时贝叶斯、贝叶斯表、骰子问题 `[L1109-L1402]`）。

## 一、本块核心论点与完整逻辑链

1. **为什么需要贝叶斯定理？（数据完备 vs. 数据残缺）** `[L939-L944, L1113-L1120]`
   - 当手头拥有像 GSS 一样的**完整微观数据集**时，直接计数即可算出任何条件概率，贝叶斯定理并无计算优势；
   - 然而现实中往往只知道“正向生成机制”$P(D \mid H)$（例如给定罐子配方求抽到某种曲奇的概率），却要求“逆向推断”$P(H \mid D)$（看到曲奇反推来自哪个罐子），此时贝叶斯定理成为不可替代的工具 `[L1176-L1179]`。

2. **曲奇问题（The Cookie Problem）与历时贝叶斯（Diachronic Bayes）** `[L1121-L1228]`
   - **问题设定**：碗 1 有 30 香草 + 10 巧克力（$P(V \mid B_1) = 3/4$），碗 2 有 20 香草 + 20 巧克力（$P(V \mid B_2) = 1/2$）；随机选碗并抽出一块香草曲奇，求 $P(B_1 \mid V)$。
   - **推导链**：先验 $P(B_1)=P(B_2)=1/2$；用全概率公式算证据总概率 $P(V) = (1/2)(3/4) + (1/2)(1/2) = 5/8$；代入贝叶斯定理得 $P(B_1 \mid V) = (1/2 \times 3/4) / (5/8) = 3/5 = 0.6$。
   - **历时解释（Diachronic Interpretation）** `[L1181-L1228]`：将公式重写为假设 $H$ 与数据 $D$ 的动态更新形式：
     $$P(H \mid D) = \frac{P(H)\,P(D \mid H)}{P(D)}$$
     明确四大术语：先验 **prior** $P(H)$、后验 **posterior** $P(H \mid D)$、似然 **likelihood** $P(D \mid H)$、数据总概率/归一化常数 **normalizing constant** $P(D)$。

3. **贝叶斯表（Bayes Tables）与多假设骰子问题** `[L1230-L1402]`
   - 用 Pandas `DataFrame` 统一实现任意离散有限假设空间的更新流程 `update(table)`：
     1. 列出互斥且穷尽的假设行；
     2. 填入 `prior` 与 `likelihood`；
     3. 计算未归一化后验 `unnorm = prior * likelihood`；
     4. 求和得 `prob_data = unnorm.sum()`，再除以它得到 `posterior = unnorm / prob_data` `[L1375-L1381]`。
   - **骰子问题** `[L1338-L1402]`：盒子中有 6 面、8 面、12 面骰子各一，随机选一颗掷出 1，用 `Fraction` 避免浮点舍入误差，算得后验分布为 $P(6)=4/9, P(8)=1/3, P(12)=2/9$（6 面骰生成“1”的似然最高，故后验最大）。

## 二、数学公式、符号定义与成立前提

- **多假设贝叶斯更新与归一化常数**：
  $$P(H_i \mid D) = \frac{P(H_i)\,P(D \mid H_i)}{\sum_j P(H_j)\,P(D \mid H_j)}$$
  **成立前提**：假设集合 $\{H_i\}$ 必须**互斥（mutually exclusive）且穷尽（collectively exhaustive）**，否则分母 $\sum_j P(H_j)P(D \mid H_j) \neq P(D)$，归一化后的结果不构成合法概率分布 `[L1211-L1226]`。

## 三、关键数据、案例与常见误区

- **第 1 章练习验证数据** `[L947-L1100]`：
  - 琳达变体（GSS 女性子集）：$P(\text{banker} \mid \text{female}) \approx 0.02116$ vs $P(\text{banker} \land \text{liberal} \land \text{democrat} \mid \text{female}) \approx 0.00230$（后者小近 10 倍）。
  - 年龄与政治立场：$P(\text{young} \land \text{liberal}) \approx 0.0658$，$P(\text{liberal} \mid \text{young}) \approx 0.3385$，$P(\text{old} \mid \text{conservative}) \approx 0.1960$（提醒勿与 $P(\text{conservative} \mid \text{old})$ 搞反）。
- **常见误区（似然之和必须为 1 吗？）** `[L1280-L1281]`：贝叶斯表中各假设对应的**似然之和不需要等于 1**（如曲奇问题中 $0.75 + 0.50 = 1.25$，骰子问题中 $1/6+1/8+1/12 = 3/8$），因为每个似然是在**不同假设条件**下的概率，不是同一概率分布内的划分。
- **先验的主观性边界** `[L1203-L1205]`：当无均匀随机抽样信息时，先验可能是主观的，合理主体可能因背景信息或解读不同而给出不同先验。
