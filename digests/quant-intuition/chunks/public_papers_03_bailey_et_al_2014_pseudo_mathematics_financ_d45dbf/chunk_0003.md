# 精读笔记：Bailey, Borwein, López de Prado & Zhu (2014)《Pseudo-Mathematics and Financial Charlatanism》— Chunk 0003（p.23–33）

- **本块范围**：p.23–33（Proposition 6.3 陈述；Section 7 回测过拟合是否构成欺诈——$2^n x$ 邮件骗局与医药 AllTrials 类比；Section 8 机构季节性效应与 Example 8.1 / Figure 8；Section 9 结论——冯·诺伊曼大象、里昂惕夫《Science》批判、牛顿南海泡沫亏损；Section 10 完整数学附录 10.1–10.5 证明 Proposition 2.1, 6.1, 6.2, 6.3 及 Python 代码链接；References `[1]`–`[21]`）。

---

## 1. 本块核心论点与完整推导逻辑链

本块将前两块的量化结论推向伦理、制度与严格证明的高度，完整串联**“AR(1) 负向补偿命题 → 隐瞒试验次数的欺诈本质 → 日历季节性回测的事后编故事机制 → 经济学学术界结构性病灶批判 → 四大核心定理/命题的完整数学证明”**。

### 1.1 Proposition 6.3 与 Section 7：隐藏试验次数为何等同于欺诈 `[p.23-24]`
1. **Proposition 6.3（Eq. 6.6）**：在无需苛刻全局均值约束的前提下，仅凭平稳一阶自回归 AR(1) 过程即可推得与 Proposition 6.1 相同的样本内外逆转结论（样本内更优 $\iff$ 样本外更差）。
2. **$2^n x$ 邮件预测骗局（Random Screening Fraud，Harris [8, p. 473]）**`[p.23]`：
   - 骗子向 $2^n x$ 名潜在客户群发下月股市预测（一半看涨、一半看跌），每月剔除猜错名单并继续对剩余一半重复分半发送。连续 $n$ 个月后，幸存的 $x$ 名投资者亲眼见证了连续 $n$ 次“百发百中”的预测，却浑然不知自己背后隐藏着每名幸存者对应 $2^n$ 份失败试验的筛选漏斗。
   - **防御策略与局限**：投资者须评估制造成功样本的经济成本，要求足够大的连续期数 $n$ 使骗局无利可图；但作者提醒一个深刻漏洞——即使 $n$ 大到足以拦住**毫无技能**的骗子，对于**平庸管理人**（胜率略高于 50%）借助随机筛选夸大自身实力而言，$n$ 仍可能偏小。
3. **跨界伦理对照与“反向免责声明”宣言**`[p.23-24]`：
   - 不披露回测尝试次数 $N$ 与 $2^n x$ 骗局及药企只公布有效病例（催生 `alltrials.net` 及强生公司宣布公开全部临床数据 [14]）性质相同。
   - **震撼结语**：结合 Section 6 的记忆补偿效应，金融界司空见惯的免责声明“过往业绩不代表未来表现”实际上**过于乐观**——当投资顾问未控制回测过拟合时，**漂亮的回测业绩本身就是未来负收益的指示器**（`good backtest performance is an indicator of negative future results`）`[p.24]`。

### 1.2 Section 8：日历季节性异象与“由后验捏造先验” `[p.24-27]`
1. **机构周期性操作诱发“挖矿冲动”**：PIMCO 债券久期再平衡、高盛/AIG/摩根大通/大摩商品展期、富达/贝莱德月末资金申赎、美债定期拍卖、非农/FOMC/GDP 前去杠杆、年底与 4 月中旬税务效应、大选周期等真实机构规律，诱导对冲基金不断发问：“每个 [日/周/月/季/拍卖/非农/ECB/大选年] 中是否存在稳定赚钱的时间窗口？”
2. **权威文献批判与伪规律警醒**：Doyle & Chen [4] 发现“星期效应”会漂移游走（wander）；Hirsch [12]《星期一别卖股票》（《股市交易者年鉴》2012 年出到第 45 版）推广“圣诞老人行情”、“四年政治周期”、“11 月至次年 4 月最佳六个月”等，但任何纯随机数据中都能轻易挖出看似显著的“最优窗口”。实盘失效时，业界常托词“市场发现了季节性效应并套利抹平了”，实则该效应**从未存在过**。
3. **Example 8.1 & Figure 8**`[p.25-26]`：在 1,000 天（约 4 年）纯随机游走上穷举 4 参数 8,800 节点，筛出 `SR = 1.27`、`PSR-Stat = 2.83`（声称真实夏普 $<0$ 的概率 $<1\%$）的月度策略，随后研究者便可顺手编造事后经济解释——作者精准讽刺为 **“由后验催生先验（the posterior gives rise to a prior）”**`[p.27]`。

### 1.3 Section 9：结语——大象、皇帝的新衣与牛顿的叹息 `[p.27-29]`
1. **冯·诺伊曼名言（由费米转述，Mayer et al. [20]）**`[p.27]`：“用四个参数我能拟合一头大象，用五个参数我能让他甩动鼻子。”回测过拟合比回归过拟合更隐蔽：任何执着的研究者无论样本多长，总能挖出满足目标夏普的回测；若有记忆效应，配置资金后结果显著为负。
2. **诺奖得主里昂惕夫（Wassily Leontief, 1982, *Science*）对学术界“皇帝的新衣”批判**`[p.28]`：痛批计量经济学家把各种形状的代数函数强行拟合到同一批数据上，却无助于理解真实经济系统，而终身教职与同行评议的既得利益结构维持了这一僵局。作者直指当代金融实证文献正重演同一幕。
3. **牛顿在 1720 年南海泡沫中的惨败（Reed [21]）**`[p.29]`：文具商兼慈善家 Thomas Guy 在 1720 年 4 月将 £54,000 南海股票在六周内抛售套现 £234,000；而极度理性的皇家铸币厂厂长牛顿爵士先在 4 月将 £7,000 翻倍获利了结，随后却在高点重返市场净亏 £20,000，留下名言：“我能计算天体的运行，却无法计算人类的疯狂。”

### 1.4 Section 10：四大核心命题的完整数学证明链 `[p.29-32]`
1. **附录 10.1（Proposition 2.1 证明，Eq. 10.1–10.3）**`[p.29-30]`：
   - 高斯分布属于 **Gumbel 最大值吸引域（Maximum Domain of Attraction）**（Embrechts et al. [5], Resnick [22]）。
   - 应用 **Fisher–Tippett–Gnedenko 极值定理**，标准化后的样本最大值 $(\max_N - \alpha)/\beta$ 依分布收敛于标准 Gumbel 分布 $G[x] = e^{-e^{-x}}$，其规范化常数为 $\alpha = Z^{-1}[1 - \frac{1}{N}]$、$\beta = Z^{-1}[1 - \frac{1}{N}e^{-1}] - \alpha$。
   - 再由 Resnick [22] Proposition 2.1(iii)，标准化极值的期望收敛于标准 Gumbel 均值即**欧拉-马歇罗尼常数 $\gamma$**；移项即得 $E[\max_N] \approx \alpha + \gamma\beta = (1-\gamma)Z^{-1}[1 - \frac{1}{N}] + \gamma Z^{-1}[1 - \frac{1}{N}e^{-1}]$（Eq. 10.3），完美揭示三部曲所有公式中欧拉常数 $\gamma$ 的本源！
2. **附录 10.2（Proposition 6.1 证明，Eq. 10.4）**`[p.30]`：将全局均值拆为 $\mu = \delta\mu_{IS} + (1-\delta)\mu_{OOS}$，代入 $\mu^A = \mu^B$ 得 $\mu_{IS}^A - \mu_{IS}^B = \frac{1-\delta}{\delta}(\mu_{OOS}^B - \mu_{OOS}^A)$，再除以公共标准差 $\sigma_{IS}^A > 0$ 即证严格反向等价（不依赖 i.i.d. 假设）。
3. **附录 10.3（Proposition 6.2 证明，Eq. 10.5–10.8）**`[p.31]`：由 AR(1) 递推期望 $E_0[m_\tau] = \mu(1 - \varphi^\tau) + \varphi^\tau m_0$（收敛充要条件 $\varphi \in (-1,1)$），令其等于中点 $(\mu + m_0)/2$ 得 $\varphi^\tau = 1/2$，反解得半衰期 $\tau = -\ln[2]/\ln[\varphi]$（要求 $\varphi \in (0,1)$）。
4. **附录 10.4（Proposition 6.3 证明，Eq. 10.9–10.10）**`[p.31]`：利用 AR(1) 从样本内终点 $m_{\delta T}$ 出发的条件期望增量 $E_{\delta T}[m_T] - m_{\delta T} = (1 - \varphi^{(1-\delta)T})(\mu - m_{\delta T})$（原文指数误印为 $T$），IS 表现更高的配置 $A$ 在切分点站得更高（$m_{\delta T}^A > m_{\delta T}^B$），导致其向均衡 $\mu$ 的期望回撤更深，从而期望 OOS 夏普更低。

---

## 2. 数学公式、符号定义与成立前提

> 以下所有公式均经原 PDF p.23, 29–31 渲染图逐符号校验，并同步标出原文附录 10.3 与 10.4 中的两处实质笔误。

### 2.1 AR(1) 补偿逆转命题（Proposition 6.3, Equation 6.6）`[p.23]`
给定同一模型两组配置 $A, B$，若 $\sigma_{IS}^A = \sigma_{OOS}^A = \sigma_{IS}^B = \sigma_{OOS}^B$ 且绩效序列服从同一平稳 AR(1) 过程，原文写作：
$$SR_{IS}^A > SR_{IS}^B \iff SR_{OOS}^A < SR_{OOS}^B \tag{6.6}$$
（**严格数学修正说明**：见第 4 节红队审校——附录 10.4 实际证明的是**条件期望样本外夏普** $E_{\delta T}[SR_{OOS}^A] < E_{\delta T}[SR_{OOS}^B]$，且需隐含相同初值 $m_0^A = m_0^B$。）

### 2.2 附录 10.1：Fisher–Tippett–Gnedenko 极值证明（Equations 10.1–10.3）`[p.29-30]`
对 i.i.d. 标准正态样本 $z_n \sim Z$（$n=1,\dots,N$），记 $\max_N = \max\{z_n\}$：
$$\lim_{N\to\infty} \text{Prob}\left[\frac{\max_N - \alpha}{\beta} \le x\right] = G[x] = e^{-e^{-x}} \tag{10.1}$$
其中标准 Gumbel 规范化常数为：
$$\alpha = Z^{-1}\left[1 - \frac{1}{N}\right], \qquad \beta = Z^{-1}\left[1 - \frac{1}{N}e^{-1}\right] - \alpha$$
由 Gumbel 吸引域矩收敛定理（Resnick [22] Proposition 2.1(iii)）：
$$\lim_{N\to\infty} E\left[\frac{\max_N - \alpha}{\beta}\right] = \gamma \approx 0.5772156649\dots \tag{10.2}$$
由此对充分大的 $N > 1$ 得：
$$E\left[\max_N\right] \approx \alpha + \gamma\beta = (1 - \gamma)Z^{-1}\left[1 - \frac{1}{N}\right] + \gamma Z^{-1}\left[1 - \frac{1}{N}e^{-1}\right] \tag{10.3}$$
**成立前提**：$z_n$ 严格 i.i.d. 标准正态，$N > 1$ 且 $N$ 充分大。

### 2.3 附录 10.2：全局均值约束证明（Equation 10.4）`[p.30]`
令样本内占比为 $\delta \in (0, 1)$，由 $\mu^A = \delta\mu_{IS}^A + (1-\delta)\mu_{OOS}^A = \mu^B = \delta\mu_{IS}^B + (1-\delta)\mu_{OOS}^B$ 推得：
$$\mu_{IS}^A - \mu_{IS}^B = \frac{1 - \delta}{\delta}\left(\mu_{OOS}^B - \mu_{OOS}^A\right)$$
除以公共正标准差 $\sigma_{IS}^A = \sigma_{OOS}^A = \sigma_{IS}^B = \sigma_{OOS}^B > 0$ 得：
$$SR_{IS}^A > SR_{IS}^B \iff SR_{OOS}^A < SR_{OOS}^B \tag{10.4}$$
**成立前提**：不需要增量 $\Delta m_\tau$ 满足 i.i.d.；全局均值相等 $\mu^A = \mu^B$ 且四段波动率相等（作者注：去掉等波动率假设结论仍可证，只是篇幅更长）。

### 2.4 附录 10.3 & 10.4：AR(1) 半衰期与条件期望逆转（Equations 10.5–10.10）`[p.31]`
- AR(1) 过程（$\varepsilon_\tau \stackrel{\text{i.i.d.}}{\sim} N(0,1)$）：
  $$m_\tau = (1 - \varphi)\mu + \varphi m_{\tau-1} + \sigma\varepsilon_\tau \tag{10.5}$$
  平稳期望收敛 $\lim_{\tau\to\infty} E_0[m_\tau] = \mu \iff \varphi \in (-1, 1)$，第 $\tau$ 步期望（Bailey & López de Prado [3]）：
  $$E_0[m_\tau] = \mu(1 - \varphi^\tau) + \varphi^\tau m_0 \tag{10.6}$$
- 半衰期条件（$m_0 \ne \mu$）：
  $$E_0[m_\tau] = \frac{\mu + m_0}{2} \implies \tau = -\frac{\ln[2]}{\ln[\varphi]}, \quad \varphi \in (0, 1) \tag{10.7 / 10.8 修正}$$
  （注：原文 Eq. 10.8 漏印负号写作 $\tau = \frac{\ln[2]}{\ln[\varphi]}$。）
- OOS 条件期望增量（从 $\delta T$ 到 $T$ 共 $(1-\delta)T$ 步）：
  - 原文 Eq. (10.9) 印作：$E_{\delta T}[m_T] - m_{\delta T} = (1 - \varphi^T)(\mu - m_{\delta T})$；
  - 精确指数式应为：$E_{\delta T}[m_T] - m_{\delta T} = \left(1 - \varphi^{(1-\delta)T}\right)(\mu - m_{\delta T})$；
  - 由此在 $m_0^A = m_0^B$ 且等波动率假设下得条件期望夏普反向等价（原文 Eq. 10.10 略去期望算子记作 $SR_{IS}^A > SR_{IS}^B \iff SR_{OOS}^A < SR_{OOS}^B$）。

---

## 3. 实证数据、图表结论与具体案例

1. **$2^n x$ 邮件筛选骗局数学结构**`[p.23]`：
   - 初始群发人数：$2^n x$；经过 $n$ 个月连续二元分半淘汰，最终留下 $x$ 名见证连续 $n$ 次全中预测的受骗者；每 1 名幸存者背后对应 $2^n - 1$ 名被静默丢弃的失败预测样本（原文约记 $2^n$）。
2. **Example 8.1 与 Figure 8（p.25–26）月度季节性过拟合实验**：
   - 样本：$T = 1{,}000$ 日频纯随机游走（约 4 年，2000-03 至 2004-09）；4 维网格 $8{,}800$ 节点；
   - 选出最优参数：`Entry_day = 11, Holding_period = 4, Stop_loss = -1, Side = 1`；
   - Figure 8 原图框内精确指标：`SR = 1.27`，`PSR = 2.83`（对应真实夏普 $<0$ 的单次检验概率 $<1\%$），`Freq = 57.7`；
   - Python 代码托管地址（Section 10.5, p.32）：`http://www.quantresearch.info/Software.htm` 与 `http://www.financial-math.org/software/`。
3. **1720 年南海泡沫历史金融数字（Reed [21]）**`[p.29]`：
   - Thomas Guy：1720 年 4 月持有价值 **£54,000** 南海股票，随后 6 周内分批抛出变现 **£234,000**（获利约 333%）；
   - Sir Isaac Newton：4 月卖出 **£7,000** 持股赚取 **100%** 利润后，高位重仓追进，最终净亏 **£20,000**。

---

## 4. 边界条件、反例、局限性与常见误区

1. **红队级核心审校：Proposition 6.3 与附录 10.4 的三处数学严密性缺陷**`[p.23, 31]`：
   - **缺陷一（期望 vs 实现值混淆）**：Proposition 6.1（全局约束）下，$SR_{IS}^A > SR_{IS}^B \iff SR_{OOS}^A < SR_{OOS}^B$ 是对**已实现样本路径**成立的确定性代数恒等式；但 Proposition 6.3（AR(1)）的证明式 Eq. (10.9) 仅作用于**条件期望 $E_{\delta T}[m_T] - m_{\delta T}$**，因此严格成立的只是**条件期望样本外夏普** $E_{\delta T}[SR_{OOS}^A] < E_{\delta T}[SR_{OOS}^B]$，绝非对任意单次实现路径必然 $SR_{OOS}^A < SR_{OOS}^B$（未来随机冲击 $\varepsilon_\tau$ 仍可令 $A$ 偶然跑赢 $B$）！教学与写作中必须严格区分“确定性反噬（全局约束）”与“期望意义上的均值回归反噬（AR(1)）”。
   - **缺陷二（遗漏共同初值假设 $m_0^A = m_0^B$）**：样本内累计收益是 $m_{\delta T} - m_0$ 而非 $m_{\delta T}$；要由 $SR_{IS}^A > SR_{IS}^B$ 推出 $m_{\delta T}^A > m_{\delta T}^B$，必须假定两路径起点相同（$m_0^A = m_0^B$）。
   - **缺陷三（OOS 步数指数误写）**：从 $\delta T$ 到 $T$ 经过 $(1-\delta)T$ 步而非 $T$ 步，Eq. (10.9) 中 $(1 - \varphi^T)$ 应修正为 $(1 - \varphi^{(1-\delta)T})$（当 $|\varphi| < 1$ 时同样严格为正，不改符号方向）。
2. **平庸管理人利用筛选机制的防御盲区**`[p.23]`：
   - 提高考核期数 $n$ 可以让纯瞎猜（胜率 50%）的骗子因 $2^n$ 成本破产，却挡不住胜率仅 55% 的平庸管理人借助多账户/多策略孵化（incubation）制造“明星基金”假象。
3. **原文排版与公式勘误清单**：
   - `[p.23 L44]` 拼写错误 `thuosands`（应为 `thousands`）；`[p.23 L47]` `Theorem 1` 实指 `Theorem 3.1`；`[p.24 L54]` `it will plans` 语法冗余；
   - `[p.25 Example 8.1]` 同样出现 `Stop_loss` 集合 `{0,...,10}`（11 项）与网格总数 `8,800`（需 10 项）的小矛盾；
   - `[p.31 Eq. (10.8)]` **符号丢失错误**：印作 $\tau = \frac{\ln[2]}{\ln[\varphi]}$（漏掉负号，对 $\varphi \in (0,1)$ 会算出负数！正文 Eq. 6.5 是正确的 $-\frac{\ln[2]}{\ln[\varphi]}$）；
   - `[p.31 §10.4]` L412 `generate to subsamples` 应为 `two`；L414 `T an integer multiple of \delta` 应为 $\delta T$ 为整数（即 $T$ 为 $1/\delta$ 的整数倍）；L423 裸露未转义 LaTeX 文本 `sigma^A_{IS}`；
   - `[p.32 §10.5]` 标题与正文误写 `SECTION 9`，实际对应 `Section 8`（Example 8.1）。

---

## 5. 原文位置锚点索引

- `[p.23]` **Proposition 6.3（Eq. 6.6）**；Section 7 `IS BACKTEST OVERFITTING A FRAUD?`：$2^n x$ 邮件随机筛选骗局（Harris [8, p. 473]）、经济成本防御与平庸管理人漏洞、药企临床选择偏差与 `alltrials.net`。
- `[p.24]` 强生公开临床试验 [14]、Stodden et al. [25]、“漂亮回测是未来负收益指示器”；Section 8 `A PRACTICAL APPLICATION`（机构日历操作清单、Doyle & Chen [4]、Hirsch [12]）。
- `[p.25-26]` 驳斥“市场套利抹平季节性”借口；**Example 8.1**（8,800 网格随机游走回测，脚注 5 解释 PSR）与 `Figure 8`（`SR=1.27, PSR=2.83, Freq=57.7`）。
- `[p.27]` “the posterior gives rise to a prior”讽刺；Section 9 `CONCLUSIONS`：费米转述冯·诺伊曼“四参数拟合大象、五参数甩鼻子”（Mayer et al. [20]）。
- `[p.28]` MinBTL 总结；援引诺奖得主 Wassily Leontief (1982, *Science*)“A dismal performance / 皇帝的新衣”长段原文。
- `[p.29]` 牛顿 1720 年南海泡沫亏损 £20,000 典故（Reed [21]）；**Appendix 10.1**（Proposition 2.1 证明开篇，Fisher–Tippett–Gnedenko 定理 **Eq. 10.1** 与标准 Gumbel 规范化常数 $\alpha, \beta$）。
- `[p.30]` Appendix 10.1 续（**Eq. 10.2–10.3** 欧拉常数 $\gamma$ 导出）；**Appendix 10.2**（Proposition 6.1 证明，**Eq. 10.4**）。
- `[p.31]` **Appendix 10.3**（Proposition 6.2 证明，**Eq. 10.5–10.8**，含 Eq. 10.8 漏负号勘误）；**Appendix 10.4**（Proposition 6.3 证明，**Eq. 10.9–10.10**，含指数 $T$ 与期望/实现区分勘误）。
- `[p.32]` **Appendix 10.5** Python 复现代码链接（标为 Section 9，实指 Section 8）。
- `[p.33]` `References [1]–[21]`（含 Bailey et al. 2013 PBO、Bailey & López de Prado 2012 PSR 与 2013 Triple Penance、Embrechts et al. 2003、Lo 2002 等）。
