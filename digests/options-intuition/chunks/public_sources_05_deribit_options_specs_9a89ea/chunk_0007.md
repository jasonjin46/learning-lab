# 精读笔记：`05_deribit_options_specs.md` — chunk_0007 (7/15)

- **来源文件**：`public_sources/05_deribit_options_specs.md`
- **原文位置锚点**：`[L905-L1135]`（对应 `Standard Margin` 全节及 `Standard Margin Requirements by Instrument` 前半部分，含 Tier 1–6 参数、计算公式与 Linear Perpetuals 上半表）
- **核心主题**：Deribit 标准保证金（SM）账户下期货与永续合约的**连续非线性仓位梯度杠杆公式 $L(N)$**、Tier 1–6 分级阈值表、150 BTC 完整数值算例，以及 2026 年 9 月 24 日生效的各合约 `Max Amount` 与梯级杠杆/保证金率对照表。

---

## 一、核心论点与完整逻辑链

1. **标准保证金（SM）核心规则与连续递减杠杆公式** `[L907-L950]`
   - **逐仓加总原则**：在 S:SM（默认模式）与 X:SM 账户中，**每个持仓独立计算 IM 与 MM，然后简单相加**，完全不享有组合对冲减免（Capital efficiency 较低，但规则透明、小仓位期货/永续往往比 PM 更省保证金）。
   - **期货与永续合约的杠杆-仓位函数 $L(N)$**：
     $$L(N) = C_1 \cdot \left(\frac{C_1}{C_2}\right)^{-\left(\frac{\max\left(0,\; \frac{N}{N_{\max}} - C_3\right)}{1 - C_3}\right)^{C_4}}$$
     $$\text{IM}(N) = \frac{1}{L(N)}, \quad \text{MM}(N) = \frac{2}{3} \cdot \text{IM}(N)$$
     其中：
     - $C_1$：起始最大杠杆（Start leverage）；
     - $C_2$：满额仓位终点杠杆（End leverage，当 $N = N_{\max}$ 时指数底数次幂为 1，$L(N_{\max}) = C_2$）；
     - $C_3$：恒定最大杠杆区间比例（Constant maximum leverage range，即在仓位 $\le C_3 \cdot N_{\max}$ 内始终享受满额杠杆 $C_1$）；
     - $C_4$：杠杆衰减陡峭度因子（Steepness factor，$0 < C_4 < 1$ 意味着超过阈值 $C_3$ 初期杠杆断崖式下降，越往后越平缓）；
     - $N$：账户持仓规模（正向合约以标的数量计，反向合约以 USD 计）；$N_{\max}$：允许的最大仓位（`Max Amount`）。

2. **Tier 1–6 分级参数表与产品分类** `[L954-L983]`
   - **六大风险梯度（Tiers）精确参数**：
     - **Tier 1**（BTC, ETH, SOL, XRP 永续）：$C_1 = 50, C_2 = 4, C_3 = 5\%, C_4 = 0.40$；
       - 杠杆曲线：$\le 5\%$ 满 **50x**（IM 2.00% / MM 1.33%）$\to$ 10% 降至 22.97x $\to$ 25% 降至 12.91x $\to$ 50% 降至 7.68x $\to$ 75% 降至 5.35x $\to$ 100% 降至 **4.00x**（IM 25.00% / MM 16.67%）。
     - **Tier 2**（LTC, PAXG, HBAR, DOT, EURC 永续）：$C_1 = 50, C_2 = 4, C_3 = 4\%, C_4 = 0.40$（100% 终点 4.00x）。
     - **Tier 3**（AAVE, ADA, ENA, UNI, HYPE, LINK 等永续）：$C_1 = 50, C_2 = 2, C_3 = 4\%, C_4 = 0.40$（100% 终点 **2.00x**，IM 50.00% / MM 33.33%）。
     - **Tier 4**（TRX, NEAR, AVAX, DOGE, BNB, SUI 等永续；以及 BTC, ETH, SOL, XRP, HYPE **定期期货**）：$C_1 = 25, C_2 = 4, C_3 = 3\%, C_4 = 0.35$（最高 25.00x，100% 终点 4.00x）。
     - **Tier 5**（BCH, 1000SHIB, CRV, DYDX, OP, TAO, WIF, WLD 等永续）：$C_1 = 25, C_2 = 2, C_3 = 2\%, C_4 = 0.30$（最高 25.00x，100% 终点 2.00x）。
     - **Tier 6**（TRUMP, 1000BONK, PENDLE, PYTH, RUNE 等长尾永续；以及 TRX, AVAX, **BTCDVOL** 定期期货）：$C_1 = 10, C_2 = 2, C_3 = 2\%, C_4 = 0.25$（最高 **10.00x**，100% 终点 2.00x）。
   - **重要差异**：定期期货（Dated Futures）独立降档分级——例如 BTC/ETH/SOL/XRP 永续属于 Tier 1（最高 50x），但其定期期货属于 **Tier 4（最高仅 25x）**！`BTCDVOL` 波动率期货属于 Tier 6（最高 10x）。RWA 永续不套用此 6 级表。

3. **标准数值算例校验（Linear BTC Perpetual, $N = 150\text{ BTC}$）** `[L996-L1032]`
   - Tier 1 参数：$C_1=50, C_2=4, C_3=0.05, C_4=0.40$，$N_{\max} = 1{,}769\text{ BTC}$（2026-09-24 09:00 UTC 起适用）。
   - 代入 $N = 150\text{ BTC}$（仅占最大仓位的 $8.48\%$）：
     $$L(150) = 50 \cdot \left(\frac{50}{4}\right)^{-\left(\frac{150/1769 - 0.05}{0.95}\right)^{0.40}} \approx 25.51\text{x}$$
   - $\text{IM} = 1 / 25.51 \approx 3.92\%$，所需初始保证金 $= 150 \times 3.92\% = \mathbf{5.8800\text{ BTC}}$；
   - $\text{MM} = \frac{2}{3} \times 5.8800 = \mathbf{3.9200\text{ BTC}}$（即维持保证金率 $2.61\%$）。
   - 从线性永续表 `[L1074-L1075]` 可见：
     - `BTC`（Tier 1）：$N_{\max}=1{,}769$ BTC，满额 50x 限额 **88.45 BTC**；
     - `ETH`（Tier 1）：$N_{\max}=54{,}916$ ETH，满额 50x 限额 **2,745 ETH**。

---

## 二、边界条件、反例、局限性与常见误区

1. **$C_4 < 1$ 导致的“起步悬崖效应”（非平滑线性下降）** `[L936, L1060]`：
   - 由于陡峭度系数 $C_4$ 仅在 $0.25 \sim 0.40$ 之间（幂函数指数 $<1$ 在 0 点导数为无穷大！），只要仓位刚跨过 $C_3$（比如 BTC 线性永续超过 88.45 BTC 一点点，到 10% 即 176.9 BTC），可用杠杆就会从 **50x 断崖式腰斩至 22.97x**（IM 从 2.00% 瞬间翻倍至 4.35%）。大单加仓前如果不重算 $L(N)$，极易因保证金率陡升而当场爆仓或无法开仓。
2. **定期期货 vs 永续合约的杠杆错觉** `[L969-L980]`：
   - 交易者做期现基差或对冲 BTC 期权时，如果用永续合约（Tier 1）是 50x 杠杆，但换成 **定期期货（Tier 4）最高只有 25x**（IM 翻倍为 4% 起步），且 `Max Amount` 仅为永续的一半（如 BTC_USDC 期货上限 885 BTC vs 永续 1,769 BTC）。
3. **反向合约与线性合约的单位混淆风险** `[L1053]`：
   - 反向合约的 $N$ 和 $N_{\max}$ 是以 **USD** 为单位（例如 BTC-PERPETUAL 上限 1.5 亿 USD），而线性合约是以 **标的数量（BTC/ETH/币数）** 为单位，不可混代公式。
4. **时效性边界** `[L987]`：
   - 表中所列 `Max Amount` 自 **2026 年 9 月 24 日 09:00 UTC** 起正式生效；若表格与对应合约说明书/标准保证金主页发生冲突，以标准保证金主页与合约说明书为准 `[L1042]`。
