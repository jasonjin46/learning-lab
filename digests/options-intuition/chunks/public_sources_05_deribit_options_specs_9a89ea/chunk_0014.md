# 精读笔记：`05_deribit_options_specs.md` — chunk_0014 (14/15)

- **来源文件**：`public_sources/05_deribit_options_specs.md`
- **原文位置锚点**：`[L2022-L2212]`（对应 DVOL 白皮书后半部分：`Forward Price Calculation`、`Calculating Variance`、全部 14 个官方默认参数表，以及 `Deribit API Docs: Options Data Collection` 前半部分）
- **核心主题**：DVOL 合成远期价格 $F$ 确定与多平局均值策略、1 秒采样 + 240 点指数移动平均（EMA）平滑机制、DVOL 全部 14 项硬参数阈值表；以及 Deribit API 期权全链数据采集规范（生命周期订阅替代轮询、Order Book 单位陷阱、全链 Mark Price/IV 高效通道）。

---

## 一、核心论点与完整逻辑链

1. **DVOL 合成远期价格 $F$、Strike Cutoff 与 240 秒 EMA 平滑** `[L2024-L2063]`
   - **合成远期确定规则（至少 2 个双边均使用 Mid Depth Price 的完整行权价）** `[L2026-L2028]`：
     - 在满足“Call 和 Put 均采用 Mid Depth Price（未触发宽价差回退）”的行权价集合中：
       - 若该集合数量 $\ge \text{MinFullStrikesForMarketSyn} = \mathbf{2}$：选取 $|\text{Call Mid Depth} - \text{Put Mid Depth}|$ 最小的行权价 `StrikeMin` 反推合成远期；**注意与 VIX 的细微差别**：若多个行权价同时并列最小价差，VIX 规定取**最低行权价**，而 **DVOL 规定用这些并列行权价各自算出隐含远期后取平均值（take the average）**！
       - 若满足条件的完整行权价不足 2 个：直接回退取 **`[60秒前, 90秒前]`** 区间内最新的历史合成/期货 Mark Price（再无则用当前合成/期货价）。
   - **分界行权价（Strike Cutoff）与方差插值**：
     - 取等于或紧邻低于 $F$ 的行权价作为 `Strike Cutoff`，仅在该点同时保留 Call 与 Put（价格取二者均值），其余低于它只留 Put、高于它只留 Call；
     - 按方差互换离散公式计算近月与次月方差后做时间加权插值得到 **`DVOL.Raw`**（**每秒计算 1 次**）；
     - 最后对过去 **240 个点（`EMAPeriod = 240`，即约 4 分钟滚动窗口）** 计算指数移动平均（EMA），输出最终对外发布的 **DVOL 指数**（参数变更会提前 48 小时公告）。

2. **DVOL 14 项官方默认参数全表（精确数值基准）** `[L2047-L2063]`
   - `IgnoreNewInstrument` = **1 hour**（屏蔽新上线不足 1 小时的合约/到期日）
   - `DepthVolume` = **2 BTC / 15 ETH**（计算深度 VWAP 所需的累计挂单量）
   - `DepthLevels` = **5**（自第一档之后向后抓取的档位数）
   - `DeltaCutoff` = **0.05**（过滤 $|\Delta| < 5\%$ 的极深虚值期权）
   - `RemoveVolume` = **0**（从盘口第一档剔除的防小单干扰量，初始设 0）
   - `FallbackOptionDelay` = **60 sec**，`CaptureInterval` = **30 sec**（宽价差回退时，先查过去 60 秒成交 VWAP，否则查 `[60s, 90s]` 前历史 Mark Price）
   - `MinFullStrikesForMarketSyn` = **2**（使用实时隐含合成远期所需的最小双边深度有效行权价个数）
   - `FallbackSyntheticDelay` = **60 sec**（合成远期回退延迟）
   - `MinSpreadWidth` = **0.0025 BTC/ETH**，`MaxSpreadWidth` = **0.03 BTC/ETH**，`MaxSpreadBidRatio` = **12%**（共同构成宽价差上限：$\max(\min(12\% \times \text{DepthBid},\; 0.03),\; 0.0025)$）
   - `DataPointsForSmoothing` = **1**，`EMAPeriod` = **240**（每秒算出 `DVOL.Raw` 后做 240 点 EMA 平滑）

3. **Deribit API 期权数据采集最佳实践与架构约束** `[L2074-L2212]`
   - **合约发现与状态追踪**：启动时仅调用一次 `public/get_instruments(currency=BTC, kind=option)` 建立本地合约表（直接读取现成的 `expiration_timestamp`、`option_type`、`strike`，**不要自己解析字符串名字推导到期时间**），随后通过 WebSocket `instrument.creation.{kind}.{currency}` 与 `instrument.state.{kind}.{currency}` 增量追踪。**严禁定时轮询 `get_instruments`**（该接口限频极严）。
   - **订单簿（Order Book）两大陷阱**：
     1. **数量单位陷阱**：期权订单簿上的 `amount` 是以**基础加密货币数量（BTC/ETH 张数）**计量的，而期货/永续则是以 **USD** 计量的，数据入库时必须显式标准化！
     2. **频道粒度限制**：分组限深频道 `book.{instrument_name}.{group}.{depth}.{interval}`（深度可选 1/10/20 档）**不支持 `raw` 间隔**（仅支持 `100ms` 和 `agg2`）；只有全深度频道 `book.{instrument_name}.{interval}` 在鉴权连接下支持 `raw` 逐笔推送。
   - **行情、Greeks 与全链估值通道分层选择**：
     - 单合约完整 Greeks（`delta, gamma, theta, vega, rho`）+ `mark_iv` / `bid_iv` / `ask_iv`：用 `ticker.{instrument_name}.{interval}`，或全链监控用带宽更省的 `incremental_ticker.{instrument_name}`（仅推变更字段，**每秒最多推 1 次**）；
     - 仅需最优买卖价差：用极轻量的 `quote.{instrument_name}`；
     - **全链实时估值最优解**：`markprice.options.{index_name}`（一条订阅即可包揽该指数下全部期权的 `mark_price` 与 `mark_iv`）；
     - 静态对账快照：`public/get_book_summary_by_currency(kind=option)`；
     - 历史已实现波动率与 DVOL K 线：`public/get_historical_volatility`、`deribit_volatility_index.{index_name}`（WS）、`public/get_volatility_index_data`（REST）。

---

## 二、边界条件、反例、局限性与常见误区

1. **DVOL 在深度虚值“宽价差”界定的分段阈值特性** `[L2058-L2060]`：
   - 宽价差上限公式为 $\max(\min(0.12 \times \text{DepthBid},\; 0.03),\; 0.0025)$：
     - 当期权很便宜（$\text{DepthBid} \le 0.0208\text{ BTC}$）时，12% 低于下限，门槛被地板 **`0.0025 BTC`** 锁住（例如 0.0050 的期权允许价差到 0.0025 才算宽）；
     - 当期权很贵（$\text{DepthBid} \ge 0.25\text{ BTC}$）时，12% 超过上限，门槛被天花板 **`0.03 BTC`** 封顶。
2. **DVOL 240 秒 EMA 平滑 vs Cboe VIX 的响应速度差异** `[L2043, L2062]`：
   - Cboe VIX 实时按单点算（仅用非对称 Index 过滤与 15s 序列过滤），秒级毛刺敏感度更高；而 DVOL 每秒计算 `DVOL.Raw` 后还要经过 **240 点 EMA** 平滑，剧烈事件冲击下 DVOL 指数曲线显得更平顺，但会出现明显的移动平均滞后性（同时要小心不要把 `DVOL` 与内部未平滑的 `DVOL.Raw` 混用）。
3. **API `incremental_ticker` 的 1 秒限频边界** `[L2180]`：
   - 对高频做市或秒级套利策略，不要使用限制为 1 Hz 的 `incremental_ticker`，而应使用 `ticker.{instrument}.{interval}` 或直接订阅 `markprice.options.{index_name}` + `quote`。
4. **API `amount` 单位混用导致的千万级敞口事故**：
   - 在同一个数据管道里混接 `BTC-PERPETUAL`（`amount = 10000` 代表 1 万美元，约 0.1 BTC）和 `BTC-27JUL26-70000-C`（`amount = 10` 代表 10 个 BTC，价值 70 万美元）时，若未按 `kind` 区分单位，风控报警和资金计算会差出几个数量级。
