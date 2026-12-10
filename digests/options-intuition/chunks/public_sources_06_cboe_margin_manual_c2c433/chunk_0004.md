# 精读笔记：`06_cboe_margin_manual.pdf` — `chunk_0004` (`[p.34-45]`)

- **来源文件**：`sources/options-intuition/public_sources/06_cboe_margin_manual.pdf`
- **位置锚点**：`[p.34-45]`（PDF 页 34–45，对应手册内部页码 p.33–44：`Short Call` 续篇、`Spread Maximum Potential Loss Computation` 通用算法，以及 `Put Spread`、`Call Spread` 算例）

---

## 一、核心论点与逻辑链

本块的核心在于阐明 Cboe 在 **2012 年 8 月 29 日生效**的**“价差最大潜在亏损通用计算法（Spread Maximum Potential Loss Computation）”**及其跨期限、跨合约大小（如 SPX vs XSP）的边界规则 `[p.37-45]`：

1. **最大潜在亏损（Max Potential Loss）的离散节点算法 `[p.37]`**：
   - 由于多腿期权组合的到期损益函数是分段线性函数（piecewise linear），其极值（最大亏损）**必定出现在各条腿对应的行权价 $K_1, K_2, \dots, K_m$ 处**（对于无无限敞口风险的价差）。
   - 具体三步法 `[p.37]`：
     1. 列出组合中出现的所有行权价作为标的测试价格点 $S \in \{K_1, \dots, K_m\}$；
     2. 在每一个测试价格点，计算所有多头与空头期权的内在价值（多头为正，空头为负）；
     3. 对各点净内在价值求和，其中**负值最大的（greatest loss，若有）即为最大潜在亏损**；若所有点净内在价值均 $\ge 0$（如借方价差 debit spread 或对称蝶式），则最大潜在亏损为 $0$，保证金仅需**全额支付多头腿**（可用空头收入冲抵）`[p.37, p.40]`。
2. **多到期日复杂价差的“时点有效性与非永久性（Point-in-Time Analysis Only）”警告 `[p.37-39]`**：
   - 如果把到期日不同的两腿价差合并为一个复杂价差（如 6 月 Put Spread + 7 月 Call Spread），只要整个组合保持完整，按行权价测试计算的最大潜在亏损成立；
   - **一旦近月腿发生指派/行权/到期，原有对冲结构被破坏（disruption），剩余未到期部分将重新触发新的保证金要求**，因此绝不可抱有“设好就忘（set it and forget it）”的心态 `[p.37-39]`！
3. **短腿晚于长腿（Long Expires Before Short）的惩罚性拆腿规则 `[p.42-44]`**：
   - 任何价差若**多头到期日早于空头到期日**，均不符合价差定义：此时不仅多头必须全额付款，空头还必须按**完全裸卖空（uncovered short）**计提 20% 或 15% 保证金 `[p.42-44]`！
4. **标准合约与缩比合约的跨合约对冲（Standard vs. Reduced Value Contract，如 1 SPX = 10 XSP） `[p.42, p.45]`**：
   - 只要基于同一标的指数且总名义价值相等（aggregate underlying value，例如 1 张标准 SPX 对应 10 张 1/10 缩比 XSP），允许互相组成价差对冲（前提依然是长腿到期日 $\ge$ 短腿到期日）`[p.42, p.45]`。

---

## 二、全部算例与数学计算核验

### 1. Short Call 续篇算例 `[p.34-36]`
- **$2\times$ 窄基杠杆 ETF（ITM）**：Short 1 Dec 810 Call @ 10.10 ($S=815.50$) $\Rightarrow 1010 + 40\%(81550) = \$33,630.00$，SMA Debit $\$32,620.00$。
- **$1.5\times$ 窄基杠杆 ETF（OTM）**：Short 1 Oct 1250 Call @ 2.00 ($S=1050.30$) $\Rightarrow$ 基本 $200 + 30\%(105030) - 19970 = \$11,739$；最低 $200 + 15\%(105030) = \$15,954.50$（最低胜出）。
- **宽基指数（ITM）**：Short 1 Nov 430 Call @ 8.70 ($S=433.35$) $\Rightarrow 870 + 15\%(43335) = \$7,370.25$，SMA Debit $\$6,500.25$。
- **缩比宽基指数（OTM, 18M）**：Short 1 Dec 45 Call @ 1.35 ($S=43.34$) $\Rightarrow$ 基本 $135 + 15\%(4334) - 166 = \$619.10$（胜出最低公式 $135 + 433.40 = \$568.40$），SMA Debit $\$484.10$。
- **缩比宽基指数（ITM, 2Y）**：Short 1 Dec 370 Call @ 12.85 ($S=378.50$) $\Rightarrow 1285 + 15\%(37850) = \$6,962.50$，SMA Debit $\$5,677.50$。
- **$1.5\times$ 宽基杠杆 ETF（OTM）**：Short 1 Oct 450 Call @ 3.00 ($S=410$) $\Rightarrow$ 基本 $300 + 22.5\%(41000) - 4000 = \$5,525$；最低 $300 + 15\%(41000) = \$6,450.00$（最低胜出）。

### 2. 最大潜在亏损演示与跨期陷阱 `[p.37-39]`
- **基础牛市 Call 价差**：Long 10 75 Call + Short 10 85 Call $\Rightarrow$ 测试点 $75, 85$ 净值分别为 $0, +\$10,000$，无亏损，只需全额付多头（用空头收入冲抵）`[p.37]`。
- **非对称 Call 蝶式（45/55/60）**：Long 10 45C + Short 20 55C + Long 10 60C $\Rightarrow$ 测试点 $45, 55, 60$ 净值分别为 $0, +\$10,000, +\$5,000$，无亏损，不收额外亏损保证金 `[p.37]`。
- **非对称 Iron Condor（60/70P - 85/90C，同到期 Jun）**：Long 5 60P + Short 5 70P + Short 10 85C + Long 10 90C $\Rightarrow$ 测试点 $60, 70, 85, 90$ 净值分别为 $(-\$5,000), 0, 0, (-\$5,000)$ $\Rightarrow$ 保证金要求 = **$\$5,000$（最大潜在亏损）+ 全额多头权利金**（空头收入可冲抵）`[p.37]`。
- **反例 1（6 月 Put Spread + 7 月 Call Spread） `[p.38]`**：初始最大潜在亏损虽为 $\$5,000$，但若 6 月到期时 Put Spread 发生最大亏损 $\$5,000$，原 $\$5,000$ 保证金被亏损耗尽，**7 月 Call Spread 仍暴露在上涨风险中，必须立即新追加 $\$5,000$ 保证金**！
- **反例 2（6 月 Put Spread + Short 6 月 85C + Long 7 月 90C） `[p.38]`**：6 月 Put Spread 亏光 $\$5,000$ 后，Short 6 月 85C 到期作废，仅剩 Long 7 月 90C，**不触发**额外保证金要求。
- **反例 3（4/3/5/6 月 Call 蝶式变体） `[p.39]`**：Long 10 Apr 45C + Short 10 Mar 55C + Short 10 May 55C + Long 10 Jun 60C $\Rightarrow$ 3 月到期若 Apr/Mar 价差被行权，赚取 $\$5,000$ 收益，同时剩余 Jun/May 价差触发 $\$5,000$ 保证金要求，恰好用该收益覆盖 `[p.39]`。

### 3. Put Spread / Call Spread 算例 `[p.40-45]`
- **Bear Put Spread（Debit）**：Long 1 Nov 250P @ 3, Short 1 Nov 240P @ 0.95 $\Rightarrow$ 最大潜在亏损 $0$，保证金 $\$300$，SMA Debit $\$205$ `[p.40]`。
- **Bull Put Spread（Credit）**：Long 1 Dec 425P @ 6.40, Short 1 Dec 430P @ 7.80 $\Rightarrow$ 最大潜在亏损 $\$500$，保证金 $\$500 + \$640 = \$1,140$，SMA Debit $\$1,140 - \$780 = \$360$ `[p.40]`。
- **缩比指数 Bull Put Spread（18 个月）**：Long 1 Dec 42.5P @ 2, Short 1 Dec 45P @ 2.90 $\Rightarrow$ 最大亏损 $\$250$，保证金 $\$450$，SMA Debit $\$160$ `[p.41]`。
- **标准 vs 缩比日历失败案例（Long 先到期）**：Long 1 5M 430P @ 7.90 + Short 10 18M 42.5P @ 2 ($S=433.40/43.34$) $\Rightarrow$ 因多头 5 个月到期早于空头 18 个月，**不构成价差**！保证金 = 多头 $\$790$ + 空头裸卖 $[2000 + 15\%(43340) - 840] = \$790 + \$7,661 = \$8,451.00$，SMA Debit $\$6,451.00$ `[p.42]`！
- **Bear Call Spread（Credit）**：Long 1 Nov 125C @ 3.80, Short 1 Nov 120C @ 8.40 $\Rightarrow$ 最大亏损 $\$500$，保证金 $\$880$，SMA Debit $\$40$ `[p.43]`。
- **普通股票/指数日历失败案例（Long 先到期）**：
  - Long 1 Mar 70C @ 5 + Short 1 Jun 70C @ 8 ($S=75$) $\Rightarrow$ 不算价差，保证金 $= 500 + (800 + 20\% \times 7500) = \$2,800.00$，SMA Debit $\$2,000.00$ `[p.43]`。
  - Long 1 Nov 425C @ 13.10 + Short 1 Dec 430C @ 12.20 ($S=433.35$) $\Rightarrow$ 不算价差，保证金 $= 1310 + (1220 + 15\% \times 43335) = \$9,030.25$，SMA Debit $\$7,810.25$ `[p.44]`。
- **缩比 vs 标准合规日历价差（Long 晚到期）**：Long 10 18M 45C @ 1.35 + Short 1 3M 450C @ 0.25 ($S=43.34/433.40$) $\Rightarrow$ 最大亏损 $0$，保证金 $\$1,350$，SMA Debit $\$1,325$ `[p.45]`。

---

## 三、边界条件、反例与常见误区

1. **忽略券商对多到期日复杂价差的“一刀切”限制 `[p.39]`**：
   - 虽然 Cboe 手册允许在多到期日下按“时点最大潜在亏损”计算，但手册明确提示：**FINRA 或各家券商完全可以拒绝承认多到期日组合价差**（例如要求所有腿必须同到期，或要求所有空头不得晚于最近到期日的多头）`[p.39]`。
2. **卖方日历价差（Long 近月 + Short 远月）的保证金灾难 `[p.42-44]`**：
   - 交易者常误以为买近卖远（reverse calendar spread）也是低风险价差，但在 Cboe 规则下，这等价于**“多头全额支付 + 空头裸卖空”**，保证金需求是正日历价差的数倍甚至十数倍 `[p.42-44]`。
3. **价差保证金净现金公式陷阱**：
   - 很多人以为 Credit Spread 只要冻结 `宽度 - 净权利金`。注意手册的标准记账法：保证金要求等于 **`MaxLoss + LongCost`**，然后允许用 **`ShortProceeds`** 冲抵；两者代数上完全等价：$(\text{Width} + \text{LongCost}) - \text{ShortProceeds} = \text{Width} - (\text{ShortProceeds} - \text{LongCost}) = \text{Width} - \text{NetCredit}$ `[p.40, p.43]`，但在计算 Reg. T 购买力（SMA）时切忌重复减去或漏算多头全款。
