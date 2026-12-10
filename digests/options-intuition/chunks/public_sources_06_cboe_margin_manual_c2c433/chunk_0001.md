# 精读笔记：`06_cboe_margin_manual.pdf` — `chunk_0001` (`[p.1-9]`)

- **来源文件**：`sources/options-intuition/public_sources/06_cboe_margin_manual.pdf`
- **位置锚点**：`[p.1-9]`（PDF 页 1–9，对应手册内部页码 p.0–8：`Cover`、`Table of Contents`、`Introduction`、以及 `Initial and Maintenance Margin Requirements` 前半部分）
- **版本说明**：Cboe Margin Manual（November 30, 2021）

---

## 一、核心论点与规则逻辑链

本块确立了 Cboe **基于策略的保证金框架（strategy-based margin approach）** 的基本原则、账户门槛与单腿/跨式期权的基础保证金规则 `[p.4-9]`：

1. **规则性质与最低门槛 `[p.4]`**：
   - 手册规定的是**交易所与自律组织（SRO）层面的最低保证金要求**（brokerage firms 可设定更严格标准，Reg. T 初始保证金须在交易日后 **4 个工作日**内满足，维持保证金须在 **15 个工作日**内满足，但券商往往缩短期限）`[p.4-5]`。
   - 开立保证金交易新头寸须满足最低账户净值 **$2,000**（Cboe Rule `10.3(i)`）；对于裸卖空期权（uncovered short options），券商通常要求远高于 $2,000 的净值；惯常日内交易（pattern day trading）适用 Cboe Rule `10.3(j)` 与 FINRA Rule `4210(f)(8)`，最低账户净值要求 **$25,000** `[p.4]`。
2. **头寸可分拆优化原则 `[p.5]`**：
   - 账户持仓可按不同组合拆分计算，以取得**最低的合规保证金要求**；且卖出期权所得权利金（sale proceeds）可用于冲抵初始保证金要求（但不能在现金账户尚未足额抵押时提前释放）`[p.5, p.7]`。
3. **多头期权的期限分界线（9 个月法则） `[p.4-6]`**：
   - 剩余到期时间 **$\le 9$ 个月** 的多头看涨/看跌期权：无任何贷款价值（no loan value），在现金账户与保证金账户均必须 **100% 全额支付** `[p.4, p.6]`。
   - 剩余到期时间 **$> 9$ 个月** 的上市（listed）多头期权（仅限股票、股票型 ETF、股票指数及波动率指数期权）：允许融资买入，初始与维持保证金均为购买成本或市值的 **75%**（即最多 25% 贷款价值）；若是 OTC 期权，则要求为美式行权且由托管券商担保，初始保证金为 **75% 内在价值 + 100% 超出内在价值的时间价值**，维持保证金为 **75% 内在价值**；一旦剩余期限降至 **9 个月**，其保证金抵押价值立即归零 `[p.4, p.6]`。
4. **裸卖空单腿期权的“双公式取大”风控逻辑 `[p.4, p.7-8]`**：
   - 现金账户卖空期权不得“裸卖”，必须足额现金/等价物抵押（Put 抵押总行权价 $K \times \text{乘数}$）或提交合资格标的证券/银行托管协议（Escrow Agreement）`[p.7-8]`。
   - 保证金账户裸卖空期权采用**基准百分比公式**与**最低兜底公式**两者取大（`max(基本公式, 最低公式)`），防止深度虚值期权因减去虚值额后保证金趋近于零而暴露极端尾部跳空风险 `[p.7-8]`。
5. **宽跨/跨式（Short Put + Short Call）的对冲合并逻辑 `[p.9]`**：
   - 同标的（指数期权需同乘数）同时卖空 Put 与卖空 Call 时，标的只能向一个方向暴涨或暴跌，因此不需要两边都收风险准备金，只需对**风险更大的一侧收取完整空头保证金，另一侧只收取其权利金收入（初始）/ 市场价值（维持）** `[p.9]`。

---

## 二、全部数学公式、符号定义与成立前提

设单份合约乘数为 $M$（股票通常 $M=100$），权利金收入/市值为 $P_{\text{opt}}$（每股/点），标的现价为 $S$，行权价为 $K$，虚值额（OTM amount）为：
- 对 Call：$\text{OTM}_{\text{call}} = \max(K - S, 0)$
- 对 Put：$\text{OTM}_{\text{put}} = \max(S - K, 0)$

### 1. 多头期权保证金（Long Put / Long Call） `[p.6]`
- **条件**：$T \le 9\text{ months}$
  $$\text{Margin}_{\text{init}} = 100\% \times \text{Cost}, \quad \text{Loan Value} = 0$$
- **条件**：$T > 9\text{ months}$ 且标的为股票或股票型 ETF / 指数 / 波动率指数
  - 上市期权（Listed）：$\text{Margin}_{\text{init}} = 75\% \times \text{Cost}$，$\text{Margin}_{\text{maint}} = 75\% \times \text{MV}$
  - 场外期权（OTC，须美式且由券商担保）：
    $$\text{Margin}_{\text{init}} = 75\% \times \text{IV} + 100\% \times (\text{Cost} - \text{IV}), \quad \text{Margin}_{\text{maint}} = 75\% \times \text{IV}$$
    其中 $\text{IV}$ 为内在价值（in-the-money amount），当剩余期限 $\le 9$ 个月时保证金价值归零。

### 2. 裸卖空期权（Uncovered Short Put / Call） `[p.7-8]`
令 $p_{\text{base}}$ 与 $p_{\text{min}}$ 分别为基础比例和最低比例，杠杆 ETF/ETN 杠杆倍数为 $L_{\text{lev}}$（普通标的 $L_{\text{lev}} = 1$）：
- **普通股票、窄基指数（Narrow-Based Index）、追踪窄基的 ETF/ETN、波动率指数（含宽基/窄基波动率指数如 VIX）** `[p.4, p.7]`：
  $$p_{\text{base}} = 20\%, \quad p_{\text{min}} = 10\%$$
- **宽基指数（Broad-Based Index）及追踪宽基的普通 ETF** `[p.4, p.8]`：
  $$p_{\text{base}} = 15\%, \quad p_{\text{min}} = 10\%$$
- **杠杆 ETF/ETN**（依 Cboe Regulatory Circular RG09-97）：将对应的 $p_{\text{base}}$ 与 $p_{\text{min}}$ 乘以杠杆倍数 $L_{\text{lev}}$（例：$1.5\times \Rightarrow 30\% / 15\%$ 或 $22.5\% / 15\%$；$2.0\times \Rightarrow 40\% / 20\%$ 或 $30\% / 20\%$）`[p.7-8]`。
  - **注意细节 `[p.7]`**：追踪宽基指数的**杠杆 ETN** 仍归入 $20\% / 10\%$ 乘以 $L_{\text{lev}}$ 一档，而追踪宽基指数的**杠杆 ETF** 归入 $15\% / 10\%$ 乘以 $L_{\text{lev}}$ 一档 `[p.7-8]`！

**初始保证金（Initial，使用权利金收入 Proceeds）**：
- **Short Call**：
  $$\text{Margin}_{\text{call, init}} = \text{Proceeds} + \max\Big( (p_{\text{base}} \cdot L_{\text{lev}}) S - \text{OTM}_{\text{call}},\; (p_{\text{min}} \cdot L_{\text{lev}}) S \Big)$$
- **Short Put**：
  $$\text{Margin}_{\text{put, init}} = \text{Proceeds} + \max\Big( (p_{\text{base}} \cdot L_{\text{lev}}) S - \text{OTM}_{\text{put}},\; (p_{\text{min}} \cdot L_{\text{lev}}) K \Big)$$
  > **关键不对称（1997-06-02 起生效） `[p.4, p.7]`**：Short Call 的最低 $10\%$ 乘在标的现价 $S$ 上，而 Short Put 的最低 $10\%$ 乘在**Put 行权价 $K$** 上！（因为标的价格上涨理论上无上限，而 Put 最大风险锁定在行权价 $K$；若 $S$ 远高于 $K$，$10\% \times S$ 会高估深度虚值 Put 风险）。

**维持保证金（Maintenance，使用当前市值 Market Value）**：将上述公式中的 $\text{Proceeds}$ 替换为期权当前市值 $\text{MV}$ `[p.7-8]`。

### 3. 双卖组合（Short Put and Short Call） `[p.9]`
**前提**：同标的证券（或同标的指数且同乘数）。
$$\text{Margin}_{\text{strangle, init}} = \max(\text{Margin}_{\text{put, init}},\; \text{Margin}_{\text{call, init}}) + \text{Proceeds}_{\text{other}}$$
$$\text{Margin}_{\text{strangle, maint}} = \max(\text{Margin}_{\text{put, maint}},\; \text{Margin}_{\text{call, maint}}) + \text{MV}_{\text{other}}$$

---

## 三、关键数据、生效日期与监管细节

| 类别 | 基础比例 | 最低比例 | 生效日期 | 关键注释 `[p.4, p.7-8]` |
| :--- | :---: | :---: | :---: | :--- |
| Long Listed ($>9$月) | 75% Cost/MV | — | 1999-08-23 | 仅限股票及股票型 ETF/Index/Vol Index |
| Short Equity | 20% | 10% | 1988-06-06 | Put 最低比例乘以 $K$（1997-06-02 生效） |
| Short Narrow-Based Index | 20% | 10% | 1988-06-06 | 含追踪窄基的 ETF/ETN |
| Short Broad-Based Index | 15% | 10% | 1988-06-06 | 含追踪宽基的普通 ETF |
| Short Volatility Index (Narrow) | 20% | 10% | 2006-02-24 | — |
| Short Volatility Index (Broad) | 20% | 10% | 2014-07-25 | 尽管 VIX 属宽基情绪指数，仍收 **20%** |

- **现金等价物定义（Reg. T 脚注 2） `[p.8]`**：美国政府及机构担保债券、可转让银行存单（CDs）、美国银行承兑汇票、货币市场共同基金（MMFs）。
- **银行托管协议（Escrow Agreement 脚注 3） `[p.8]`**：对实物交割与现金交割期权均定义了银行担保交付标的或结算金额的规则，使现金账户在银行担保下可卖出期权。

---

## 四、边界条件、反例与常见误区

1. **欧式日历价差（Calendar Spreads）的隐含爆仓风险 `[p.5]`**：
   - 手册明确警告：**当短腿被指派/到期时，欧式长腿无法提前行权**；长腿市场价格反映的是**长腿到期时的预期标的水平**，可能出现**长腿市价低于按当前现货计算的内在价值（trading at less than parity）**的情况，导致常规价差保证金不足以覆盖指派亏损。
   - **VIX 欧式日历价差的极端情况 `[p.5]`**：VIX 期权实际上按对应到期月份的 **VIX 期货（VIX futures）** 定价，而非现货 VIX 指数（cash index）。期限越远，现货 VIX 与远月 VIX 期货之间的偏离越大且波动率预期可能剧烈突变，因此券商通常对欧式日历价差（尤其是 VIX）加收额外保证金，甚至直接拒绝承认其价差属性、将短腿按**裸空（uncovered）**计提保证金！
2. **非股票类标的与杠杆产品误区 `[p.6-8]`**：
   - 非股票型标的（如商品/货币等非 equity-based ETF 或指数）的长腿期权即使 $>9$ 个月也**不可融资**，必须全额付款 `[p.6]`。
   - 宽基波动率指数（如 VIX）空头保证金基础比例是 **20%** 而非宽基股指的 **15%** `[p.4, p.7]`。
3. **日内交易与净值误区 `[p.4]`**：
   - 新手常以为账户有 $2,000 即可按公式卖空裸期权，但手册明言券商对裸卖空要求的最低账户净值远超 $2,000 `[p.4]`。
