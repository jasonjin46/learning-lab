# `probability-bayesian` 缺失/未提供全本资料清单（来源诚实声明）

> 遵循 `AGENTS.md` **铁律 2（来源绝对诚实）**：以下书籍由于版权保护、尚未由用户放入 `sources/probability-bayesian/`，或出于专题聚焦原因未完整纳入本次拆块台账，**未被计入「已完整通读来源」**。课程底稿、网页文案与审稿流程严禁假装读过以下任何未落盘资料；若用户日后放入合法电子版或完整 PDF，再执行 `uv run scripts/ingest_source.py probability-bayesian` 并走 100% 全本通读门禁补充。

---

## 一、受版权保护的领域经典教材与专著（用户尚未投放全本）

1. **E. T. Jaynes (2003)** — *Probability Theory: The Logic of Science* (Cambridge University Press)
   - **推荐原因**：贝叶斯学派“概率即扩展逻辑（Extended Logic）”的集大成之作，从 Cox 定理严密推导出概率公理，并深入批判频率派置信区间、p 值与非信息先验中的常见逻辑谬误，是建立“科学推断直觉”的最高阶经典。
   - **当前替代锚点**：贝叶斯推断与计算思维由 **Allen B. Downey — *Think Bayes 2e*** 全本覆盖，基础概率论与公理推导由 **Grinstead & Snell — *Introduction to Probability*** 全本覆盖；涉及 Cox 定理等高阶哲学推导时不假装引用本书未读章节。
   - **建议关注章节（若日后放入）**：Ch. 1–4（Plausible Reasoning & Elementary Sampling Theory）、Ch. 15（Paradoxes of Probability Theory）、Ch. 17（Principles and Pathologies of Orthodox Statistics）。

2. **Richard McElreath (2020, 2nd Edition)** — *Statistical Rethinking: A Bayesian Course with Examples in R and Stan* (CRC Press)
   - **推荐原因**：公认最擅长培养现代贝叶斯直觉与因果推断思维的教材，尤其是“Fork / Pipe / Collider / Descendant”因果有向无环图（DAG）、多层级部分池化（Hierarchical Partial Pooling）、信息准则（WAIC / PSIS-LOO）与 MCMC 诊断（R-hat / 有效样本量）。
   - **当前替代锚点**：网格式贝叶斯更新、共轭先验、生存分析、逻辑回归与 MCMC 基础由 **Allen B. Downey — *Think Bayes 2e***（Ch. 1–20 全本）覆盖。
   - **建议关注章节（若日后放入）**：Ch. 3（Sampling the Imaginary）、Ch. 5–6（Causal DAGs & Collider Bias）、Ch. 9（Markov Chain Monte Carlo）、Ch. 13（Models with Memory / Multilevel Models）。

3. **Daniel Kahneman (2011)** — *Thinking, Fast and Slow* (Farrar, Straus and Giroux)
   - **推荐原因**：诺贝尔经济学奖得主将认知心理学与行为决策数十年研究写给大众的巅峰通俗作品，生动串联系统 1 / 系统 2、小数定律（Law of Small Numbers）、回归均值、规划谬误与体验效用 vs. 记忆效用。
   - **当前替代锚点**：本书核心学术原柱已在 `public_sources/` 完整收录最原始的一手科学论文：**Tversky & Kahneman (1974, *Science*)**《不确定性下的判断：启发式与偏差》全文，以及 **Kahneman & Tversky (1979, *Econometrica*)**《前景理论：风险下的决策分析》全文。凡属 2011 年通俗书独有的后期案例与故事，均不得假装引用。
   - **建议关注章节（若日后放入）**：Part II（Heuristics and Biases）、Part III（Overconfidence）、Part IV（Choices / Prospect Theory）。

4. **Nassim Nicholas Taleb (2001 / 2007)** — *Fooled by Randomness* & *The Black Swan* (Random House)
   - **推荐原因**：从金融交易员与厚尾分布视角犀利剖析幸存者偏差、非线性风险、肥尾（Fat Tails）与遍历性破缺（Non-ergodicity），帮助读者避免在“正态分布舒适区”里被极端小概率事件击穿。
   - **当前替代锚点**：大数定律、中心极限定理成立前提及随机游走由 **Grinstead & Snell** 全本覆盖；风险决策下的非线性权重与概率扭曲由 **Kahneman & Tversky (1979)** 覆盖；对于超越厚尾基础直觉的 Taleb 独有专著案例，不作未读引用。
   - **建议关注章节（若日后放入）**：*Fooled by Randomness* Ch. 1–3, Ch. 8；*The Black Swan* Part II–III（Mediocristan vs. Extremistan）。

5. **Robert Axelrod (1984 / 2006)** — *The Evolution of Cooperation* (Basic Books 完整专著版)
   - **推荐原因**：专著版在 1980/1981 论文基础上进一步展开了两次计算机锦标赛的更多策略细节、历史战壕停火（Live and Let Live）案例及对现实社会规范的推广。
   - **当前替代锚点**：本项目已完整下载并纳入 Axelrod 奠基该理论的两篇核心一手原始论文全文：**Axelrod (1980, *Journal of Conflict Resolution*)**《Effective Choice in the Prisoner's Dilemma》（完整 23 页）与 **Axelrod & Hamilton (1981, *Science*)**《The Evolution of Cooperation》（完整 8 页），完整涵盖第一次锦标赛、一报还一报（Tit for Tat）四条准则与进化稳定策略（ESS）数学证明。
   - **建议关注章节（若日后放入）**：Ch. 4（The Live-and-Let-Live System in Trench Warfare in World War I）、Ch. 6–7（How to Choose Effectively / How to Promote Cooperation）。

6. **Amos Tversky & Daniel Kahneman (1992)** — *Advances in Prospect Theory: Cumulative Representation of Uncertainty* (*Journal of Risk and Uncertainty*, 5(4), 297–323；期刊正式版受版权/付费墙保护，尚未纳入本次全本台账)
   - **推荐原因**：将 1979 年原始前景理论升级为累积前景理论（Cumulative Prospect Theory, CPT），解决了随机占优违反与多结果推广问题，并首次给出经典实验估计的参数化闭式函数：$v(x) = x^\alpha$（收益）与 $-\lambda(-x)^\beta$（损失），以及概率权重函数参数化（经典中位数估计 $\alpha = \beta = 0.88$、损失厌恶系数 $\lambda = 2.25$、概率权重曲率参数 $\gamma = 0.61$（收益）/ $\delta = 0.69$（损失））。
   - **重要边界说明**：本项目已完整通读 **Kahneman & Tversky (1979, *Econometrica*)** 原论文，该 1979 论文对价值函数 $v(x)$ 与决策权重 $\pi(p)$ 仅作公理化性质与图形定义，**并未给出** 1992 年论文中的闭式幂函数/曲率拟合参数；因 1992 年 CPT 原论文未落盘通读，课程涉及 1979 年原始框架与 1992 年常用参数化时必须明确区分出处与边界。
   - **建议关注章节（若日后放入）**：Section 2（Cumulative Prospect Theory）、Section 3（Empirical Estimation of Value and Weighting Functions）。

---

## 二、公开可得但本期未纳入全本台账的补充参考

1. **Richard S. Sutton & Andrew G. Barto (2018, 2nd Edition)** — *Reinforcement Learning: An Introduction* (MIT Press；作者主页 `incompleteideas.net` 提供免费全本 PDF `RLbook2020.pdf`，共约 550 页)
   - **未纳入原因**：该书仅第 2 章探讨多臂老虎机（Multi-armed Bandits），其余 15 章属于强化学习马尔可夫决策过程（MDP）、时序差分（TD）与函数逼近。为贯彻铁律 1“放入即须 100% 逐页通读，严禁挑章跳读”，本期未将该 550 页全书放入 `sources/probability-bayesian/`，而是改以 **Bubeck & Cesa-Bianchi (2012)** 130 页多臂老虎机专著（arXiv 完整公开 PDF）作为第 9 课（探索 vs. 利用：UCB、汤普森采样与后悔值下界）的完整数学一手底稿。
   - **当前状态**：未放入 `sources/probability-bayesian/`，未通读，不引用 Sutton & Barto 书内独有实验曲线与编号细节。

---

## 三、课程案例中引用、但未在 `Doc01`–`Doc07` 原文内的外部历史与实证基准声明

为严格遵守铁律 2（来源绝对诚实），下列在本课程故事引入或背景对照中提及的**外部历史事件、法庭案例与独立实证论文数字**，并非出自已完整拆块通读的 `Doc01`–`Doc07` 文本之内，特此逐一登记并划清边界（所有底层数学定理均严格源自 `Doc01`–`Doc07`）：

1. **Abraham Wald (1943)** — *A Method of Estimating Plane Vulnerability Based on Damage of Survivors*（美国哥伦比亚大学统计研究组 SRG 战时技术备忘录，未落盘；课程引用标注 `[MISSING_SOURCES.md: Wald 1943 SRG]`）
   - **课程使用范围**：第 4 课（`lesson04.tsx`）与 `math/survivorshipBias.ts` 用作二战轰炸机返航弹孔幸存者偏差的经典工程应用框架（如返航机翼/机身约 `1.8` 处 vs 发动机约 `1.1` 处弹孔的科普示例分布）；条件概率与选择偏差底层数学推导严格源自已通读的 `[Doc02-GrinsteadSnell, Ch.4]`，未伪造原始军方备忘录中未核验的明细参数。
2. **Elton, Gruber & Blake (1996)** — *Survivorship Bias and Mutual Fund Performance*, *Review of Financial Studies*, 9(4), 1097–1120（期刊论文未落盘）
   - **课程使用范围**：第 4 课（`lesson04.tsx`）引用其 1977–1993 年美国共同基金幸存者样本年化回报平均虚高约 `+0.9%/年` 的经典实证结论，与 `math/survivorshipBias.ts` 中的蒙特卡洛基金墓园模拟器形成定性/量级对照。
3. **Charig et al. (1986, *BMJ*) 肾结石研究 & Bickel et al. (1975, *Science*) UC Berkeley 1973 研究生录取研究**（独立外部期刊论文未落盘）
   - **课程使用范围**：第 5 课（`lesson05.tsx`）与 `math/simpsonParadox.ts` 引入了 Charig 等（1986）两类结石手术统计（小石 `81/87=93.1%` vs `234/270=86.7%`，大石 `192/263=73.0%` vs `55/80=68.8%`，汇总 `273/350=78.0%` vs `289/350=82.6%`）及 Bickel 等（1975）加州大学伯克利分校院系录取分层实证；辛普森悖论的完整数学定理与一手入库基准案例严格以已通读的 `[Doc02-GrinsteadSnell, p.162]` Exercise 30 Luxco 灯泡厂为准。
4. **Alan Turing (1940–1943) Bletchley Park *Banburismus*（`deciban` 对数似然比）、1968 年 *USS Scorpion* 潜艇搜救、1999 年 Sally Clark 案，以及 1990 年 Marilyn vos Savant《Parade》读者来信事件**（公开历史文献/科学史背景，独立原始档案未落盘）
   - **课程使用范围**：第 1–3 课（`lesson01.tsx`–`lesson03.tsx`）用作贝叶斯序贯更新、检察官谬误与条件概率认知抗拒的历史引入；相关数学公式（Bayes 因子、对数几率加法、*People v. Collins* 乘法谬误与 Monty Hall 概率树）均严格源自 `[Doc01-ThinkBayes2]` 与 `[Doc02-GrinsteadSnell]`。
5. **1913 年 8 月 18 日蒙特卡洛赌场轮盘连黑 26 次事件**（公开历史轶事，未单独作为史料落盘）
   - **课程使用范围**：第 6 课（`lesson06.tsx`）用作赌徒谬误的历史引入；“小数定律”“均值回归”及大数定律/反正弦律数学推导严格源自 `[Doc03-TK1974, p.1125-1127]` 与 `[Doc02-GrinsteadSnell, p.12-16, p.268, p.355-359, p.500-505]`。
6. **1987 年黑色星期一（道指单日 `-22.6%`）与 1998 年 LTCM 破产（`10σ` 冲击与 `$46亿` 亏损）**（公开金融市场史实，未单独作为金融史文献落盘）
   - **课程使用范围**：第 7 课（`lesson07.tsx`）用作正态分布风控模型失效的现实警示；高斯尾部概率、柯西分布均方差发散及重尾老虎机 Robust-UCB 理论均严格源自 `[Doc02-GrinsteadSnell, p.226-227, p.331]` 与 `[Doc07-Bubeck2012, p.28-31]`。
7. **Robert Axelrod (1984) 专著 Ch. 4 — 一战西线堑壕“Live-and-Let-Live”非正式停火案例**（所属 1984 专著已在本清单第一节第 5 条登记为未落盘）
   - **课程使用范围**：第 10 课（`lesson10.tsx`）仅作社会演化机制定性引入，全部锦标赛数据、`TIT FOR TAT` 得分、`JOSS` 回声与 ESS 不等式 `w >= 2/3` 均严格源自完整通读的 `[Doc05-Axelrod1980]` 与 `[Doc06-Axelrod1981]`。

---

## 四、本期实际落盘且纳入 100% 通读台账的完整一手来源声明

仅以下落盘在 `sources/probability-bayesian/public_sources/` 中的 **7 份完整公开一手教材、专著与诺奖级原始论文**，经 `scripts/ingest_source.py` 无损拆块与 `scripts/verify_coverage.py` 核验 100% 通读后，方可列为本课程的「已完整通读来源」：

1. `think_bayes_2e_allen_downey.md` — Allen B. Downey, *Think Bayes: Bayesian Statistics in Python (2nd Edition)*（基于官方开源仓库 `AllenDowney/ThinkBayes2` 的 `jb/preface.md` 与 `soln/chap01`–`chap20` 完整无损汇编）
2. `grinstead_snell_introduction_to_probability.pdf` — Charles M. Grinstead & J. Laurie Snell, *Introduction to Probability*（Dartmouth College / AMS GNU FDL 官方免费完整版 PDF，518 页）
3. `tversky_kahneman_1974_heuristics_and_biases.pdf` — Amos Tversky & Daniel Kahneman (1974), *Judgment under Uncertainty: Heuristics and Biases*, *Science* Vol. 185, No. 4157, pp. 1124–1131（UCI 公开学术镜像完整 9 页 PDF）
4. `kahneman_tversky_1979_prospect_theory.pdf` — Daniel Kahneman & Amos Tversky (1979), *Prospect Theory: An Analysis of Decision under Risk*, *Econometrica* Vol. 47, No. 2, pp. 263–292（学术公开存档完整 30 页 PDF）
5. `axelrod_1980_effective_choice_prisoners_dilemma.pdf` — Robert Axelrod (1980), *Effective Choice in the Prisoner's Dilemma*, *Journal of Conflict Resolution* Vol. 24, No. 1, pp. 3–25（MIT 公开学术镜像完整 23 页 PDF）
6. `axelrod_hamilton_1981_evolution_of_cooperation.pdf` — Robert Axelrod & W. D. Hamilton (1981), *The Evolution of Cooperation*, *Science* Vol. 211, No. 4489, pp. 1390–1396（UChicago 公开学术镜像完整 8 页 PDF）
7. `bubeck_cesa_bianchi_2012_bandits.pdf` — Sébastien Bubeck & Nicolò Cesa-Bianchi (2012), *Regret Analysis of Stochastic and Nonstochastic Multi-armed Bandit Problems* (`arXiv:1204.5721v2` 完整 130 页专著 PDF)
