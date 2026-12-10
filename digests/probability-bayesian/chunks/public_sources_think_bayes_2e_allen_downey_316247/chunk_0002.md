# 精读笔记：`think_bayes_2e_allen_downey.md` — `chunk_0002` (`L317-L917`)

> 原文位置：`[L317-L917]`，覆盖 **Chapter 1: Probability** 主体核心推导（GSS 数据计数、合取、条件概率、概率三大定理与全概率公式）。

## 一、本块核心论点与完整逻辑链

1. **利用布尔序列精确计算联合概率与条件概率** `[L320-L598]`
   - 通过 GSS 数据（共 $728 / 0.0147697 \approx 49,290$ 名受访者）演示边缘概率：$P(\text{banker}) = 728 / N \approx 0.01477$（1.5%），$P(\text{female}) \approx 0.53786$（53.8%），$P(\text{liberal}) \approx 0.27375$（27.4%），$P(\text{democrat}) \approx 0.36626$（36.6%）`[L341-L471]`。
   - **合取（Conjunction）**：对应逻辑与 `A & B`，$P(\text{banker} \land \text{democrat}) \approx 0.004687 < P(\text{banker})$，且满足**交换律** $P(A \land B) = P(B \land A)$ `[L473-L522]`。
   - **条件概率（Conditional Probability）**：`conditional(proposition, given)` 本质是在 `given` 为真的子集里计算 `proposition` 为真的比例：`prob(proposition[given])` `[L584-L587]`。
   - **关键非对称性（Non-commutativity）** `[L603-L632]`：$P(\text{female} \mid \text{banker}) \approx 0.7706$（银行从业者中约 77% 为女性），而 $P(\text{banker} \mid \text{female}) \approx 0.02116$（女性中仅约 2.1% 是银行从业者），二者天差地别，不可混淆。

2. **从数据计数自然推导出概率三大核心定理与全概率公式** `[L659-L917]`
   - **定理 1（条件概率定义式）**：在子集 `banker` 内求 `female` 比例，等价于总体中 `female & banker` 的比例除以总体中 `banker` 的比例：
     $$P(A \mid B) = \frac{P(A~\mathrm{and}~B)}{P(B)}$$
     代码验证 `female[banker].mean() == prob(female & banker) / prob(banker) == 0.770604...` `[L691-L730]`。
   - **定理 2（乘法公式）**：定理 1 两边同乘 $P(B)$：
     $$P(A~\mathrm{and}~B) = P(B)\,P(A \mid B)$$
     验证 `prob(liberal & democrat) == prob(democrat) * conditional(liberal, democrat) == 0.142524` `[L734-L760]`。
   - **定理 3（贝叶斯定理 Bayes's Theorem）**：利用合取交换律 $P(A \land B) = P(B \land A)$，对两侧分别应用定理 2 得 $P(B)P(A \mid B) = P(A)P(B \mid A)$，同除以 $P(B)$：
     $$P(A \mid B) = \frac{P(A)\,P(B \mid A)}{P(B)}$$
     验证 `conditional(liberal, given=banker) == prob(liberal) * conditional(banker, liberal) / prob(banker) == 0.223901` `[L762-L804]`。
   - **全概率公式（Law of Total Probability）**：将事件 $A$ 按完备划分 $B_i$ 拆解求和：
     $$P(A) = \sum_i P(B_i)\,P(A \mid B_i)$$
     用 `sex`（2 分组）与 `polviews`（1–7 共 7 级）分别在 GSS 数据上验证均精确还原 $P(\text{banker}) = 0.01476973$ `[L806-L917]`。

## 二、数学公式、符号与成立前提

- $P(A \mid B) = \frac{P(A \land B)}{P(B)}$：前提 $P(B) > 0$ `[L728]`。
- $P(A) = \sum_i P(B_i) P(A \mid B_i)$：核心前提是条件事件族 $\{B_i\}$ 必须满足 **MECE 原则** `[L814-L819, L853, L874]`：
  1. **互斥（Mutually Exclusive）**：任意时刻至多一个 $B_i$ 成立；
  2. **穷尽（Collectively Exhaustive）**：所有 $B_i$ 覆盖全集，必有一个成立。

## 三、实证数据、边界条件与常见误区

- **抽样框偏差警示** `[L408]`: GSS 数据中女性占 53.8% 高于美国成年人口真实比例，因为 GSS 不覆盖监狱、军营等机构居住人口（男性比例更高）。提示**样本分布 ≠ 总体分布**。
- **历史与编码定义依赖性** `[L558-L563]`：`conditional(democrat, given=liberal) = 0.5206` 看似偏低，原因有二：（1）编码中排除了“倾向民主党的独立选民（code 2）”；（2）数据回溯至 1974 年，早期美国意识形态与党派归属的绑定不如当代紧密。
- **常见误区（检察官谬误雏形）**：将 $P(A \mid B)$ 与 $P(B \mid A)$ 混为一谈（`female|banker = 77%` vs `banker|female = 2.1%`），这也是贝叶斯定理存在的核心价值——在已知逆向条件概率时纠正直觉倒置 `[L631]`。
