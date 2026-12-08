# 精读笔记：Bailey, Borwein, López de Prado & Zhu (2015)《The Probability of Backtest Overfitting》— Chunk 0004（p.34）

- **本块范围**：p.34（全文最后一页，仅含参考文献列表收尾部分 `[28]`–`[36]`）。

---

## 1. 本块核心论点与完整推导逻辑链

本块为纯参考文献续页，无新增正文定理或算法推导，但集中收录了支撑全篇批判 Holdout 留出法、界定数据窥探与阐释科学可复现危机的 **9 篇关键里程碑文献**，按其在正文中的逻辑角色可归为五大谱系：

1. **大规模多重检验与假发现危机**`[p.34, Ref. 28, 32]`：
   - **Sala-i-Martin (1997)** *"I just ran two million regressions"*（*AER*）：计量经济学中暴力跑两百万次回归导致多重检验膨胀的经典案例（正文 p.4 援引）；
   - ***The Economist* (Oct. 2013)** *"Trouble at the lab"*：揭示现代实证科学发表体系中假阳性率飙升与不可复现危机（正文 p.3 援引）。
2. **留出法（Hold-out）的方法论缺陷依据**`[p.34, Ref. 29, 33, 34]`：
   - **Schorfheide & Wolpin (2012)**（*AER*）：论证留出样本用于模型选择时存在研究者事后知识渗透与隐性污染（正文 p.7）；
   - **Van Belle & Kerr (2012)**：健康科学实验设计专著，指出单一留出集估计误差方差极高、不同切分易给相反结论（正文 p.7）；
   - **Weiss & Kulikowski (1990)**：经典机器学习教材，提出样本量不足 $1{,}000$ 观测时不宜使用留出法（正文 p.7 折算周频至少需 20 年）。
3. **计量经济学数据窥探（Data Snooping）检验基石**`[p.34, Ref. 35]`：
   - **White (2000)** *"A Reality Check for Data Snooping"*（*Econometrica*）：开启计量经济学调整数据窥探 $p$ 值的先河，是正文 p.8 将参数化计量方法与非参数 CSCV 对比的核心参照系。
4. **反过拟合指标不得沦为优化目标的制度法则**`[p.34, Ref. 31]`：
   - **Strathern (1997)** *"Improving Ratings: Audit in the British University System"*（*European Review*）：提出著名论断“当一个度量标准变成目标时，它就不再是一个好标准”（正文 p.25 援引以严禁将 PBO 当作优化目标函数）。
5. **计算实验数学可复现规范与哲学题记**`[p.34, Ref. 30, 36]`：
   - **Stodden, Bailey, Borwein et al. (2013)** ICERM 报告：强调计算与实验数学默认应满足可复现性（呼应正文 p.21 CSCV 类似 Jackknife 的确定性可复现优势）；
   - **Wittgenstein (1953)** *Philosophical Investigations* §201：正文 p.3 卷首题记出处，以“规则遵循悖论”隐喻过拟合的哲学根源。

---

## 2. 数学公式、符号定义与成立前提

本块为纯参考文献页，**不包含任何数学公式或符号推导**。

---

## 3. 实证数据、图表结论与具体案例

本块为纯参考文献页，**不包含图表或新的实证数值**。唯一涉及的量化背景来自文献标题本身：Sala-i-Martin (1997) 论文标题中明确记载的“运行两百万次回归（two million regressions）”`[p.34, Ref. 28]`。

---

## 4. 边界条件、反例、局限性与常见误区

1. **参考文献与正文引用核校记录**：
   - **Ref. `[30]`（Stodden et al., 2013）** 出现在本页参考文献中，但在全篇正文中并未显式出现 `[30]` 的行内引用编号（与前块中 `[7], [8], [9], [12], [16], [18], [19], [21], [22], [24], [26]` 等扩展背景文献类似，属于作者列入的延伸参考书目）。
   - **排版拼写勘误**：`Ref. [30]` 副标题中 `Reproduciblity` 漏了字母 `i`（应为 `Reproducibility`）；`Ref. [32]` URL 在换行处被插入多余空格（`-scientists -think-science-self -correcting...`）。
2. **跨学科引用边界提醒**：
   - Weiss & Kulikowski (1990) 针对的是传统监督学习分类/预测任务，将“$<1{,}000$ 观测禁用留出法”迁移至金融时间序列时，由于金融收益序列信噪比远低于典型分类任务且存在自相关与体制漂移，实际对留出样本长度的门槛要求只会更严而非更松。

---

## 5. 原文位置锚点索引

- `[p.34, L4-L5]` Ref. `[28]` Sala-i-Martin (1997), *AER* 87(2)。
- `[p.34, L6-L7]` Ref. `[29]` Schorfheide & Wolpin (2012), *AER* 102, pp. 477–481。
- `[p.34, L8-L11]` Ref. `[30]` Stodden, Bailey, Borwein, LeVeque, Rider & Stein (2013), ICERM 可复现性报告。
- `[p.34, L12-L13]` Ref. `[31]` Strathern (1997), *European Review* 5, pp. 305–308（Strathern 定律）。
- `[p.34, L14-L27]` Ref. `[32]` *The Economist* (Oct. 2013), "Trouble at the lab"。
- `[p.34, L28-L29]` Ref. `[33]` Van Belle & Kerr (2012), *Design and Analysis of Experiments in the Health Sciences*。
- `[p.34, L30-L32]` Ref. `[34]` Weiss & Kulikowski (1990), *Computer Systems That Learn*。
- `[p.34, L33-L34]` Ref. `[35]` White (2000), "A Reality Check for Data Snooping", *Econometrica* 68, pp. 1097–1126。
- `[p.34, L35-L36]` Ref. `[36]` Wittgenstein (1953), *Philosophical Investigations*, Section 201。
