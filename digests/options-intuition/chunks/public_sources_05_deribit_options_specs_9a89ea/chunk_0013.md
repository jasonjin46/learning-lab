# 精读笔记：`05_deribit_options_specs.md` — chunk_0013 (13/15)

- **来源文件**：`public_sources/05_deribit_options_specs.md`
- **原文位置锚点**：`[L1896-L2021]`（对应 `Position Builder` 进阶模拟机制与 FAQ，以及 `DVOL: Deribit Implied Volatility Index Methodology Overview` 前半部分至 `Wide Spread` 规则）
- **核心主题**：Position Builder 中跨期策略的“已到期腿留存设计”与利率/基差偏移（Rate Shift vs Perpetual Carry）的精确计算式；以及 **Deribit 隐含波动率指数 DVOL** 的金融直觉（“恐惧与贪婪指数”）、30 天双期限筛选、深度加权价格（Depth Bid/Ask = 2 BTC 累计深度）及宽价差回退逻辑。

---

## 一、核心论点与完整逻辑链

1. **Position Builder（仓位模拟器）的三大隐蔽工程细节与公式** `[L1896-L1964]`
   - **细节 1：为什么模拟时间拨过到期日后，已到期的期权没有消失？** `[L1900]`
     - 这是刻意设计！如果在时间滑动后把到期期权直接删除，就无法正确评估**日历价差（Calendar Spreads）、展期（Rolls）或多期限组合**的总损益（因为前腿到期时的交割盈亏必须保留在总盈亏曲线中）。若只想看未到期活腿的风险，必须**手动取消勾选**已到期合约。
   - **细节 2：利率偏移（Annualised Rate Shift）按年化比例缩放远期价** `[L1909-L1910, L1942-L1958]`：
     - 对定期期货及其对应期权标的：设基准无风险/持有率为 $\text{domesticRate}$，模拟偏移为 $\text{domesticRateShift}$，则调整后年化利率 $r = \text{domesticRate} + \text{domesticRateShift}$，模拟到期退出价为：
       $$\text{exitPrice} = \text{simulatedIndex} \times e^{r \cdot T}$$
       反向定期期货的模拟盈亏为：$\text{pnl} = \frac{\text{position.amount}}{\text{entryPrice}} - \frac{\text{position.amount}}{\text{exitPrice}}$。
     - **直觉例**：$+10\%$ 的年化利率偏移对 1 年期合约远期价影响 $+10\%$，对 30 天合约仅缩放为 $+10\% \times (30/365) \approx +0.82\%$。
   - **细节 3：为什么永续合约不用 Rate Shift？** `[L1936-L1940]`
     - 永续合约没有到期时间 $T$，其资金费率（carry cost）隐含在 Mark Price 与 Index Price 的贴水/升水中，因此系统直接以 $(\text{mark\_price} - \text{index\_price}) / \text{index\_price}$ 作为其隐含利率分量。

2. **DVOL（Deribit 隐含波动率指数）的加密市场独特性与快速解读** `[L1968-L1990]`
   - **“Action Gauge / Fear & Greed Gauge”**：不同于传统标普 VIX 主要因暴跌恐慌飙升（单边负偏度），比特币期权在暴涨和暴跌两侧均常出现正偏度（positive skew），因此 DVOL 同时反映**向上 FOMO 与向下恐慌**的双向预期剧烈度（注：文中提及全球约 90% 的加密货币期权在 Deribit 交易）。
   - **日预期波动快速换算（Rule of 20 vs 精确解）** `[L1989]`：
     - DVOL 反映未来 **30 天年化预期波动率**。
     - 加密市场 **24/7 全年 365 天交易**（注意：**不是美股的 252 个交易日，也不是 $\sqrt{252}\approx 16$ 法则！**），精确日预期波幅需除以 $\sqrt{365} \approx 19.105$；实务速算直接**除以 20**（例如 $\text{DVOL} = 90 \implies 90 / 20 = 4.5\%$ 预期日波幅，精确值为 $90 / 19.105 = 4.71\%$）。

3. **DVOL 指数构建的前半程算法链（Step 1–4）** `[L1993-L2021]`
   - **1. 期限选取（30 天夹逼 + 1 小时新合约冷启动屏蔽）** `[L2000-L2002]`：
     - `Expiry1`：剩余到期时间 $\le 30$ 天中最远的一个到期日；
     - `Expiry2`：剩余到期时间 $> 30$ 天中最近的一个到期日；
     - **硬过滤条件（`IgnoreNewInstrument = 1 hour`）**：上市不足 **1 小时**的新到期日或新行权价合约**一律忽略**，防止新挂牌初期买卖价差过宽扭曲波动率。
   - **2. 深度加权买卖价（Depth Bid / Depth Ask）** `[L2006-L2015]`：
     - 全部使用 **BTC 计价期权价格**（非 USD）；
     - 为防止极小挂单操控盘口（预留 `RemoveVolume` 参数，当前默认为 `0.0`），从盘口买一/卖一起，在最多 **5 个价格档位（`DepthLevels = 5`，每档间隔 1 tick = 0.0005 BTC）** 内累计计算 **VWAP**，直至累计挂单量达到 **`DepthVolume = 2 BTC`**（ETH 为 15 ETH，见 chunk_0014）；
     - 若前 5 档累计不足 2 BTC，则人工在后一档（第 6 档）补齐剩余缺口数量至凑满 2 BTC。
     - **原文数值算例** `[L2013-L2015]`：
       $$\text{Depth Bid} = \frac{0.1\times 0.1505 + 0.0\times 0.1500 + 0.2\times 0.1495 + 0.0\times 0.1490 + 1.0\times 0.1485 + 0.7\times 0.1480}{2} = 0.148525$$
       （注：前 5 档之和 $0.1+0+0.2+0+1.0 = 1.3 < 2$ BTC，因此在第 6 档 $0.1480$ 补充 $0.7$ BTC 凑满 2 BTC！）若 $\text{Depth Ask} = 0.1604$，则 $\text{Instrument Price} = \text{Mid Depth Price} = (0.148525 + 0.1604)/2 = 0.1544625$。
   - **3. 宽价差判定与三级回退链（Wide Spread Fallback）** `[L2017-L2021]`：
     - 当 $\text{Depth Ask} - \text{Depth Bid} \ge \max\big(\min(\text{MaxSpreadBidRatio} \times \text{DepthBid},\; \text{MaxSpreadWidth}),\; \text{MinSpreadWidth}\big)$ 时，判为价差过宽；
     - **三级回退顺序**：① 改用过去 1 分钟内全部成交的 **VWAP 成交价** $\to$ ② 若过去 1 分钟无成交，改用 **[60 秒前，90 秒前]** 区间内最近一次有效的 **历史 Mark Price** $\to$ ③ 若该历史区间仍无记录，才回退使用当前 Mark Price。
   - **4. Delta 尾部截断（`DeltaCutoff = 5%`）** `[L1996, L2021]`：
     - 剔除所有实值期权（ITM），并丢弃所有 **$\text{Delta} < 5\%$（0.05）** 的极度虚值期权——理由是极低权利金期权相对其极小的 Vega 而言 tick size 过于粗糙，会产生严重的“离散网格量化噪音”扭曲波动率微笑积分。

---

## 二、边界条件、反例、局限性与常见误区

1. **常见误区 1：拿美股 VIX 的“除以 16 法则”去估算 BTC 的日波动** `[L1989]`：
   - 美股一年约 252 个交易日（$\sqrt{252} \approx 15.87 \approx 16$），所以 VIX=16 对应日波幅 1%；而加密市场 365 天无休交易，$\sqrt{365} \approx 19.1$，必须用 **除以 19.1（粗略除以 20）**，同样数值下 DVOL 对应的每日预期振幅比 VIX 低约 17%！
2. **DVOL 与 Cboe VIX 在尾部筛选逻辑上的本质分歧** `[L1996, L2021]`：
   - Cboe VIX 是按**连续两档报价 Bid/Ask=0 截断**（不管 Delta 多小，只要连续有双边报价就纳入 $1/K^2$ 求和）；而 DVOL 直接设立了 **`DeltaCutoff = 0.05`（5% Delta）** 的硬门槛砍掉极深虚值尾部，并且用 **2 BTC 深度 VWAP** 替代最优一档买卖价，抗微结构毛刺与做市商撤单能力显著更强，但也意味着 DVOL **系统性忽略了 5-Delta 以下极远尾部肥尾溢价**！
3. **Position Builder 的“IV Shift +10%”含义澄清** `[L1907-L1908]`：
   - 是**绝对百分点平移（parallel shift）**而非相对比例乘 1.1 倍——50% 的 IV 调 `+10%` 会变成 **60%**（而不是 55%）。
4. **DVOL 宽价差回退使用“60–90 秒前旧 Mark Price”的滞后边界** `[L2021]`：
   - 在极端行情全盘口价差骤扩且无成交的 1 分钟内，DVOL 会回退引用 60–90 秒前的历史 Mark Price（加之本身还有 240 秒 EMA 平滑），使瞬间飙升的恐慌波动率需要几十秒到数分钟才能完全反映在发布值上。
