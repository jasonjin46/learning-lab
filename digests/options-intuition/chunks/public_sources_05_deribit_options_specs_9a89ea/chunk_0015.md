# 精读笔记：`05_deribit_options_specs.md` — chunk_0015 (15/15)

- **来源文件**：`public_sources/05_deribit_options_specs.md`
- **原文位置锚点**：`[L2213-L2360]`（对应 `Deribit API Docs: Options Data Collection` 后半部分：`Trades`、`Multi-leg strategies (combos)`、`Settlement and expiration data`、`Starbase options feed` 与 `Pagination patterns at a glance`）
- **核心主题**：Deribit 成交回填的无缺口分页策略（`start_seq`/`end_seq` 优于时间戳分页、`count` 封顶 1000 条）、多腿组合（Combos）独立命名空间与私有成交频道、官方历史交割价与实时预估交割价接口，以及超低延迟 **Starbase 组播行情引擎**与经典 JSON-RPC/WS API 的核心架构差异。

---

## 一、核心论点与完整逻辑链

1. **成交流与历史数据无缺口回填架构** `[L2214-L2240, L2308-L2323]`
   - **实时成交流**：全链研究应优先订阅按品种+币种聚合的频道（如 `trades.option.BTC.raw`），避免随每日新行权价/新到期日上线不断重维护单合约订阅表。
   - **REST 历史回填硬上限与分页选择**：
     - 所有历史查询接口单次返回条数 **`count` 严格封顶 1000 条**（即使请求更大也最多返回 1000，必须循环翻页直至返回条数 $< \text{count}$ 或 `continuation` 游标为空）。
     - **四类分页模式防踩坑对照**：
       1. `offset` + `count`（用于 `public/get_delivery_prices` 等静态不变历史数据）；
       2. `start_seq` / `end_seq`（用于 `public/get_last_trades_by_instrument`）：**严密无缝回填首选**，因为同一毫秒/时间戳可能发生多笔成交，按时间戳翻页极易漏单或重复，序列号不会；
       3. `start_timestamp` / `end_timestamp`（用于 `get_last_trades_by_instrument_and_time`、`get_volatility_index_data`）；
       4. `continuation` 透明游标（用于订单历史与 Block RFQ 历史）。

2. **多腿策略（Combo Books）与交割结算数据接口** `[L2240-L2270]`
   - **Combo 独立命名空间**：多腿组合簿（如跨式、垂直价差等）**不会**出现在 `public/get_instruments(kind=option)` 返回列表中！必须通过专门的 Combo 接口 `public/get_combo_ids`、`public/get_combos`、`public/get_combo_details` 拉取各腿构成，并通过私有鉴权频道 `user.combo_trades.{kind}.{currency}.{interval}` 追踪用户自身 Combo 成交。
   - **到期交割定价数据源**：
     - 历史回测期权实际交割价：`public/get_delivery_prices`（返回官方 30 分钟 TWAP 结算价，**不可用单点现货收盘价替代回测**）；
     - 盘中临近到期监控：`estimated_expiration_price.{index_name}`（WS 实时推送下一次交割的滚动预估交割价 EDP）。

3. **Starbase 高性能期权行情架构（vs 经典 JSON-RPC/WS）的五大结构差异** `[L2271-L2306]`
   - **接入方式**：仅限 LD4 机房专线或 AWS Private Link 对特定客户开放的组播（Multicast）低延迟通道，按产品组划分（BTC Options & Combos、ETH Options & Combos、Tier 2 Options & Combos），自带 A/B 双路快照与增量流（无需按单个行权价订阅）。
   - **与经典 WS 的五大关键区别**：
     1. **仅提供 Level 3（逐笔订单 Market-by-Order）**：没有限深或按档聚合视图，必须为全链每个挂牌行权价预留全量 L3 订单簿解析带宽与内存；
     2. **Combo 不再是独立命名空间**：组合订单簿直接作为普通订单簿（由独立的 `order book ID` 标识）混在同一组播流中下发；
     3. **权威元数据与数量单位**：合约属性（Strike、Expiry、Put/Call、Tick Size、最小下单量）以 `InstrumentDefinition` 消息为准，**Starbase 下单数量采用 Deribit 原生 `amount` 而非 `contract count`**；
     4. **完全不推送 Greeks、IV 与 DVOL！** `[L2292-L2298]`：Starbase 上仅通过 `InstrumentInfo` 下发 Mark Price 与价格带宽（price bands），`IndexInfo` 下发指数，`InstrumentRef` 下发交割价与未平仓量（OI）；**完全没有** `delta/gamma/vega`、`mark_iv/bid_iv/ask_iv`、DVOL 与 24h 成交量。做市或风控系统必须在消费 Starbase 订单簿的同时，**并行保留经典 WS 的 `ticker` / `markprice.options` / DVOL 频道**用于估值与希腊字母核对。

---

## 二、边界条件、反例、局限性与常见误区

1. **常见误区 1：按时间戳分页回填高频期权成交导致“丢单或重复”** `[L2236-L2238, L2316]`：
   - 在大宗组合或做市商集中扫单瞬间，同一毫秒时间戳上会有十余笔不同成交；若用 `start_timestamp/end_timestamp` 并简单以最后一条的时间戳 $+1\text{ms}$ 或原时间戳翻页，必定导致跨页漏单或重复计数。高频完整回填必须使用基于 `trade_seq` 的 **`start_seq` / `end_seq`**。
2. **常见误区 2：以为 `get_instruments` 覆盖了所有可交易期权订单簿** `[L2256-L2258]`：
   - 经典 API 下，Combo 多腿簿位于完全独立的命名空间（`get_combos`），若仅监听单腿 `kind=option`，会错失大量机构做市商通过 Combo 簿成交的期权隐含流动性与价差定价信息；而在 Starbase 组播引擎下，Combo 又反过来和普通合约混在同一个订单簿 ID 体系内，系统切换时极易因“命名空间假设反转”而崩溃。
3. **常见误区 3：用交易日收盘现货价回测 Deribit 期权到期收益** `[L2262-L2265]`：
   - Deribit 期权是在 **08:00 UTC** 按 **07:30–08:00 UTC 的 30 分钟 TWAP** 结算，在行情剧烈波动的周五早晨 08:00 UTC 前后，TWAP 交割价往往与 08:00 UTC 整点瞬时价格有数百甚至上千美元偏差，严谨回测必须调取 `public/get_delivery_prices` 的真实官方交割价。
4. **单次 REST 1000 条静默截断陷阱** `[L2234, L2320]`：
   - 若请求某活跃合约一周成交却未检查返回长度并循环分页，单次最多只能拿到 1000 条，导致波动率/成交量统计严重失真。
