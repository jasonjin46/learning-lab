import type { LessonDefinition } from '../../../shell/types';
import { CalloutBox } from '../../../shell/ui/CalloutBox';
import { Fig04FrictionAnatomy } from '../components/Fig04FrictionAnatomy';

export const lesson04: LessonDefinition = {
  id: 'lesson-04-friction-funding',
  number: 4,
  shortTitle: '隐形杀手：费用与资金费率',
  title: '第 4 课：真实交易成本——手续费、状态依赖滑点与资金费率',
  tagline: '零成本回测里年化 50%、夏普 2.8 的策略，往往在实盘被三层摩擦彻底反转：换手乘数、危机期 3 倍滑点与 Clamp 资金费率死区。',
  estimatedMinutes: 18,
  coreTakeaway:
    '高频换手放大的 Maker/Taker 费率差、流动性枯竭时跃升 3 倍的状态依赖滑点，以及由中心死区（Clamp）制度性托高的永续资金费率，共同构成决定策略生死的真实成本墙。',
  visualMode: 'diagram',
  renderBody: () => (
    <>
      <section className="lesson-section">
        <h2>1. Maker 与 Taker 剪刀差：高频换手如何放大微薄费率？</h2>
        <p>
          未计入交易摩擦的回测常常呈现平滑的 45 度上升曲线，但在真实盘口中，三类持续性损耗会系统性侵蚀收益：<strong>显性手续费</strong>、<strong>价差与价格冲击滑点</strong>，以及<strong>永续资金费率</strong>。
        </p>
        <p>
          交易所对流动性提供方与消耗方实行悬殊定价：<strong>Maker（挂单）</strong>费率较低，如 Bybit 非 VIP 为 <code>0.020%</code>、Hyperliquid Tier 0 为 <code>0.015%</code>；<strong>Taker（吃单）</strong>费率则高出数倍，Bybit 非 VIP 达 <strong>0.055%（2.75 倍）</strong>，Hyperliquid 达 <code>0.045%</code>（3 倍）。
        </p>
        <p>
          按 Harvey 换手损耗公式 <code>年化费用 = 2 × 单边成本 × 平均敞口 × 年换手次数</code>，每日按 <code>0.055%</code> 吃单往返 2 次，仅显性手续费一年就耗掉 <strong>0.11% × 2 × 365 = 80.3%</strong>。加杠杆无法摊薄这笔账——放大 5 倍杠杆时，名义成交额与手续费、滑点同步放大 5 倍，收益与费用严格等比例缩放。按基点（<code>1 bp = 0.01%</code>）折算至每年 <code>κ = 1,095</code> 个 8 小时资金费周期，He 等人测算即便是 Binance VIP 8（往返 Maker <code>4.86 bps</code>）仍面临 <strong>±53.2%/年</strong> 无套利摩擦带，普通 VIP 1（<code>16.38 bps</code>）更宽达 <strong>±179.4%/年</strong>。此外按单位波动率折算，低波债券需数倍杠杆才对齐目标风险，单位风险交易成本反而高于股票。
        </p>

        <CalloutBox kind="pitfall" title="执行暗坑：未勾 Post-Only 的限价单仍按 Taker 计费">
          <p>
            并非提交限价单（Limit）就自动享受 Maker 费率。按 Bybit 官方示例，若未勾选 <strong>Post-Only</strong> 而在卖一价 <code>$67,042</code> 上方提交 <code>$67,080</code> 买单，系统立即吃单成交，仍按 <strong>0.055% Taker</strong> 收费。
          </p>
        </CalloutBox>
      </section>

      <section className="lesson-section">
        <h2>2. 状态依赖滑点：极端行情下价差扩 10 倍、冲击跃升 3 倍</h2>
        <p>
          在回测中写死恒定 <code>1 bp</code> 滑点会系统性低估危机执行成本。常态下 Binance BTC 永续有效买卖价差中位数仅 <strong>0.11 bps</strong>，但跨所流动性差异悬殊——同期抽样中 Bybit 有效价差已达 Binance 的 <strong>2 倍至 10 倍</strong>——且极端波动会同时触发两项恶化：
        </p>
        <ul>
          <li>
            <strong>危机日价差骤扩：</strong>2020 年 3 月 12 日暴跌当日，BTC 永续有效价差飙升逾 10 倍至 <strong>5.95 bps</strong>。
          </li>
          <li>
            <strong>容量触顶引发 3 倍价格冲击：</strong>套利者保证金占满后供给曲线撞上拐点。基于 22,129 个 8 小时周期的实证显示，高偏离区主动订单流冲击由常态 <strong>0.031 bp</strong> 跃升 <strong>3 倍</strong>至 <strong>0.094 bp</strong>——最急需止损的时刻执行成本最贵。
          </li>
        </ul>
      </section>

      <section className="lesson-section">
        <h2>3. 永续资金费率与 Binance Clamp 中心死区</h2>
        <p>
          无到期日的永续合约依靠多空互付的<strong>资金费率（Funding Rate）</strong>锚定现货。占据全网 BTC 永续持仓逾 75% 的头部平台——以 Binance 及沿用同式的 Hyperliquid 为代表——并非按线性溢价结算，而是嵌入了宽度 <code>±0.05%</code> 的 <strong>Clamp 中心死区</strong>：
        </p>
        <p style={{ textAlign: 'center' }}>
          <code>F_8h = 平均溢价 P + clamp(基线 I − P, −0.05%, +0.05%)</code>
        </p>
        <p>
          主流合约默认基线利率 <code>I = +0.01% / 8h</code>，折合年化 <strong>+10.95%</strong>。交易所每 5 秒采样深度加权冲击买卖价，在 8 小时 5,760 个采样点上计算时间递增平均溢价 <code>P</code>：只要 <code>P</code> 落在 <code>[-0.04%, +0.06%]</code> 死区内，资金费率即精确锁死于 <strong>+0.01%</strong>；唯有溢价突破区间边界，费率才恢复 1:1 浮动。实证显示五大主流币有 <strong>41.7%–50.4%</strong> 的结算恰好落在该常数上；而在 93% 的样本小时中若套利模型忽视 Clamp 死区，收敛锚点将系统性偏离 <strong>+54.75 个百分点/年</strong>，导致 BTC 动态套利夏普由 <strong>11.65</strong> 直接腰斩至 <strong>6.06</strong>。
        </p>

        <CalloutBox kind="case" title="真实实证案例：BTC 反事实翻转与 BNBUSDT 的 I = 0 陷阱">
          <p>
            Binance 2020–2024 年实证揭示了制度设计的巨大影响：BTC 真实年化资金费均值为 <strong>+15.3%</strong>，但剥离 Clamp 死区还原为纯线性溢价后，均值竟翻转为 <strong>-3.9%</strong>——常态正资费很大程度上源于交易所垫入的 <code>+10.95%/年</code> 制度基线。
          </p>
          <p>
            全样本中唯独 <strong>BNBUSDT 将基线设为 I = 0</strong>，失去安全垫后其平均资金费跌至 <strong>-0.1%</strong>。机械照搬“买现货 + 空永续”静态吃资费策略在 BNBUSDT 上全样本录得<strong>年化 -5.14%、夏普 -0.66、最大回撤 -33.61%</strong>。
          </p>
        </CalloutBox>
      </section>

      <section className="lesson-section">
        <h2>4. 图解：交易摩擦容量墙与资金费率 Clamp 死区</h2>
        <p>
          下面两张图将三层真实摩擦拆解为直观结构：费率差与容量拐点如何抬升执行成本，以及 Clamp 中心死区如何改写长期资金费均值。
        </p>

        <Fig04FrictionAnatomy />
      </section>

      <section className="lesson-section">
        <h2>5. 跨平台规则暗门与资金费率套利边界</h2>
        <CalloutBox kind="boundary" title="四项必须核验的实盘与制度边界">
          <ul>
            <li>
              <strong>结算频率与计费基数分化：</strong>Bybit 常规 8 小时按 <strong>Mark Price</strong> 计费且存在 <strong>±5 秒</strong>模糊窗口，一旦费率触顶即未经公告自动切为 <strong>1 小时结算（失血提速 8 倍）</strong>；Hyperliquid 则恒定每 1 小时按 8h 公式的 <code>1/8</code>（单小时封顶 <code>0.5%</code>，日化 12%）并基于 <strong>Spot Oracle Price</strong> 结算。
            </li>
            <li>
              <strong>动态套利利润 72%–91% 来自基差收敛：</strong>实证收益分解表明，动态永续套利利润的 <strong>71.6%（BTC）至 90.8%（DOGE）</strong>来自价差回归，资金费仅占 <strong>9.2%–28.4%</strong>。
            </li>
            <li>
              <strong>散户高费率档的重尾等待风险：</strong>VIP 1 为覆盖 <code>16.38 bps</code> 往返摩擦，BTC 平均持仓拉长至 <strong>102.35 小时</strong>，p99 等待达 <strong>726 小时（30 天）</strong>，ETH 极值达 <strong>44 天</strong>；缺乏统一组合保证金时，单腿极易在漫长震荡中先行爆仓。
            </li>
            <li>
              <strong>红利衰减与交易所违约：</strong>2022 年后五大币年化偏离均值萎缩近 <strong>80%</strong>；同年 11 月 <strong>FTX 破产</strong>时，全网资费转负唯独 FTX 暴正，交易所丧失偿付能力会瞬间击穿一切无套利定价。
            </li>
          </ul>
        </CalloutBox>
      </section>
    </>
  ),
  rigorousBasis: [
    {
      title: 'Binance 五步 Clamp 资金费率公式与 BTC 反事实翻转实证',
      kind: '数学定理/交易所硬规则',
      formula:
        'P_t = [max(0, IBP_t − S_t) − max(0, S_t − IAP_t)] / S_t\nF_8h = P_bar + clamp(ι − P_bar, −γ, +γ),   γ = 0.05%/8h,   ι = 0.01%/8h (BNBUSDT 为 0)',
      summary:
        'Binance 每 5 秒采样深度加权冲击买/卖价（IMN = 200 / IMR_max），在 8 小时 5,760 个采样点上按线性递增权重计算平均溢价 P_bar，再施加宽度 ±0.05% 的中心 Clamp 死区（外层再套 ±3%/8h 封顶）。实证（Table B.1）表明，主流币种 41.7%–50.4% 的 8h 结算精确落在常数 ι 上；BTC 真实年化资金费均值 +15.3% 在去除 Clamp 的纯线性反事实下竟翻转为 −3.9%，而无基线托底的 BNBUSDT (ι=0) 静态 Carry 录得 SR −0.66、年化 −5.14%、MaxDD −33.61%。',
      assumptions:
        '样本覆盖 2020–2024 年 Binance 五大主流 USDT 永续合约（BTC, ETH, BNB, DOGE, ADA）；无套利定价需交易所持续具备偿付能力且价格比一致有界。',
      boundaries:
        '严禁把“中心死区 Clamp”与“外层极值封顶（Cap/Floor）”混为一谈。若套利模型忽视 Clamp（采用纯线性基准），在 93% 样本小时（r < ι）中收敛锚点会系统性错偏 +54.75 个百分点/年，导致 BTC 动态套利夏普直接腰斩（11.65 → 6.06）。',
      citations: ['[Doc07-PerpFund, p.20, 35–39, 63–66]'],
    },
    {
      title: '有限套利容量折线供给模型、3 倍价格冲击跃升与危机有效价差',
      kind: '实证统计规律',
      formula:
        's_hat = 2 · Cov(Δlog p_t, Δq_t) / Var(Δq_t)\n∂ρ_t / ∂θ_t = 1/(η + Λ_t) [资本松弛区]   →   1/η [资本紧绷区，冲击跃升]',
      summary:
        '基于改进 Roll 估计量，常态 Binance BTC 永续有效价差中位数仅 0.11 bps（ETH 0.18、BNB 0.44、DOGE 1.35、ADA 2.12 bps），但抽样中 Bybit 有效价差达 Binance 的 2×–10×；2020-03-12 暴跌日 BTC 有效价差暴涨逾 10 倍至 5.95 bps。Table 12（N = 22,129 个 8h 面板）确证：低/中偏离组主动订单流冲击仅 0.031 / 0.022 bp，进入高偏离容量触顶组（12.05 bp）后冲击陡升 3 倍至 0.094 bp（High−Low = 0.062***, SE = 0.023）。',
      assumptions:
        '改进 Roll 估计假设对数有效价为随机游走且新息与主动吃单方向变化 Δq_t 不相关；折线供给模型假设套利者面临硬保证金上限 m·X ≤ W_t。',
      boundaries:
        '在恒定低滑点假设下回测高频/突破策略，会严重低估极端波动日的执行损耗——恰恰在最需要止损或强平的时刻，套利容量枯竭使价格冲击成倍跃升。',
      citations: ['[Doc07-PerpFund, p.13, 41–43, 52–53, 106–109]'],
    },
    {
      title: '跨平台显性费率、κ = 1,095 成本带宽放大与 Harvey 换手损耗公式',
      kind: '数学定理/交易所硬规则',
      formula:
        '无套利成本带宽: ρ_threshold = (κ + sgn(ι − r)·γ − r) · c  ≈  ±κ · c   (κ = 1,095)\n年化换手成本:   AnnualCost = 2 · c_oneway · AvgExposure · AnnualTurnover',
      summary:
        'Bybit 非 VIP 基准 Taker 0.055% / Maker 0.020%（差 2.75 倍，且未勾 Post-Only 穿盘成交的限价单按 Taker 计费）；Hyperliquid 永续 Tier 0 为 Taker 0.045% / Maker 0.015%。因 8h 资金费年化频率 κ = 1,095，Binance VIP 8 往返 Maker 4.86 bps 放大为 ±53.2%/年无套利带宽，VIP 1（16.38 bps）放大为 ±179.4%/年。Harvey 等人同时指出：按单位波动率（风险）计价，低波动债券需数倍杠杆才能对齐 10% 目标波动，导致按单位风险计股票反而是交易成本最低的资产。',
      assumptions:
        '往返成本 c = 2(c_S + s_S/2) + 2(c_F + s_F/2) 假定双腿顺利挂单成交无单腿滑点（legging risk）。',
      boundaries:
        '高费率散户不仅面临巨大无套利带宽，动态套利中 BTC 持仓等待时长亦拉长至均值 102.35h、p99 = 726h（30 天），ETH 极值达 44 天，在无组合保证金环境下单边爆仓风险剧增；若改用市价吃单，成本进一步翻倍。',
      citations: [
        '[Doc07-PerpFund, p.25–29, 43–46, 59–60, 82]',
        '[Doc10-HL, L327–L391]',
        '[Doc11-Bybit, L597–L613, L717–L727]',
        '[Doc06-VolTarget, p.5 fn.12, p.8 fn.16]',
      ],
    },
    {
      title: 'Bybit 触顶自动切 1h 结算与 Hyperliquid 1/8 小时资金费规则差异',
      kind: '数学定理/交易所硬规则',
      formula:
        'Hyperliquid: F_1h = clamp(F_8h / 8, −0.5%/h, +0.5%/h),   Funding = Size · OraclePrice · F_1h\nBybit:       Funding = Size · MarkPrice · Rate  (触及上下限时自动由 8h 切为 1h 结算)',
      summary:
        'Hyperliquid 恒定每 1 小时按 8h 公式的 1/8 结算，硬上限 0.5%/h（日化 12%），以 Spot Oracle Price 为计价基数（注意官方文档数值示例 [L267–L293] 算至 8h 的 0.95% 止步，工程实现切忌漏除 8）。Bybit 常规 8h（00/08/16 UTC）按 Mark Price 计费，存在 ±5 秒不确定盲区，但一旦费率触及预设上下限即未经单独公告自动切换为 1h 结算（出血提速至 8 倍），且逐仓可用余额不足时直接扣初始保证金拉近强平价。',
      assumptions:
        '点对点多空互付零交易所抽水；持仓必须在结算快照时刻存在。',
      boundaries:
        '动态永续套利总利润的 71.6%–90.8% 源自基差收敛而非资金费；同时跨 Bybit（Mark Price 计费、动态 1h 切频）与 Hyperliquid（Oracle Price 计费、固定 1h）对冲时，在极端行情下存在计费基数与结算节奏双重错配风险，且 2022-11 FTX 破产证实交易所违约可直接击穿无套利机制。',
      citations: [
        '[Doc10-HL, L225–L295]',
        '[Doc11-Bybit, L10–L48, L57–L100]',
        '[Doc07-PerpFund, p.11–12, 38–41]',
      ],
    },
  ],
  quizzes: [
    {
      id: 'q4-1-turnover-killer',
      prompt:
        '某短线策略零成本回测年化毛收益 50%、夏普 2.8，日均开平往返 3 次。实盘采用市价吃单（单边 Taker 费 0.05%，加单边 3 bps 滑点）。最可能出现什么结果？',
      options: [
        '单边总成本仅 0.08%，实盘夏普仍可维持在 2.2 以上',
        '单次往返成本 0.16% 乘以每日 3 次与 365 天，年化摩擦高达约 175%，策略转为严重亏损',
        '将杠杆提至 5x 放大盈利即可覆盖这些小额手续费',
        '改用不勾 Post-Only 的高价限价单即可将手续费降为 0',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '低估了换手率乘数：0.16% 往返乘以每日 3 次，全年 1,095 次往返将抽走逾 170% 本金。',
        2: '杠杆同时放大名义成交额与手续费滑点，收益与费用同比例缩放，无法摊薄成本。',
        3: '未勾 Post-Only 且穿盘成交的限价单仍按全额 Taker 计费。',
      },
      intuitionExplanation:
        '交易成本与换手次数成乘积关系：每天 3 次往返等于全年 1,095 个来回，单边 8 bps 摩擦即可累积为约 175%/年的损耗，远超 50% 毛收益。',
    },
    {
      id: 'q4-2-clamp-btc-bnb',
      prompt:
        '实证中 BTC 永续年化资金费均值高达 +15.3%，但静态“买现货 + 空永续”策略搬到 BNBUSDT 上却录得最大回撤 -33.61%、夏普 -0.66。根本原因是什么？',
      options: [
        'BNB 价格长期下跌导致做空永续亏损',
        'BTC 市场长期看多，而 Binance 对 BNB 收取 10 倍手续费',
        'BTC 合约自带 Clamp 基线利率 I = +0.01%/8h（+10.95%/年，去 Clamp 后反事实仅 -3.9%），而 BNBUSDT 是样本中唯一 I = 0 的合约',
        'BNBUSDT 每 1 小时结算而 BTC 每 8 小时结算',
      ],
      correctIndex: 2,
      optionFeedback: {
        0: '现货多配永续空为价格中性对冲，币价单边涨跌相互抵消。',
        1: '剥离 Clamp 死区后 BTC 纯线性溢价均值反而为负（-3.9%）。',
        3: 'BNBUSDT 常态同样为 8 小时结算，差异在于基线参数 I = 0。',
      },
      intuitionExplanation:
        'Binance 的 Clamp 死区把 [-0.04%, +0.06%] 的温和溢价锁在 +0.01%/8h（占 41.7%–50.4% 结算），制度性提供 +10.95%/年托底；BNBUSDT 设为 I = 0 后，贴水期空头持续倒贴导致深亏。',
    },
    {
      id: 'q4-3-state-dependent-slippage',
      prompt:
        '观察到常态 BTC 永续价差仅 0.11 bps，便在突破回测中固定滑点为 0.5 bps。结合 He 等人有限套利容量实证，该回测在实盘剧烈行情中存在何种盲区？',
      options: [
        '极端行情成交量更大，盘口更厚，实盘滑点比常态更小',
        '大幅偏离时套利保证金触顶，有效价差可放大逾 10 倍，主动单冲击跃升 3 倍（0.094 vs 0.031 bp），突破追单与止损面临远超回测的滑点',
        '滑点仅影响小币种，BTC 永续恒定维持 0.11 bps',
        '改用限价单即可彻底消除滑点与踏空成本',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '高成交量常伴随做市商撤单与强平踩踏，流动性深度在危机瞬间大幅收缩。',
        2: '2020-03-12 当日 Binance BTC 永续有效价差亦飙升逾 10 倍至 5.95 bps。',
        3: '极端单边行情中限价单面临严重逆向选择：不利行情全额成交，顺势进出场却无法成交。',
      },
      intuitionExplanation:
        '套利容量受保证金硬上限约束，高偏离区供给曲线出现拐点，价格冲击跃升 3 倍、危机日价差扩逾 10 倍。用平静期平均价差估算突破与止损成本会系统性高估实盘表现。',
    },
    {
      id: 'q4-4-funding-arb-myth',
      prompt:
        '关于“永续资金费率套利全靠无风险躺收 8 小时资金费”的说法，以下哪项反驳最符合实证与交易所规则？',
      options: [
        '动态套利利润的 72%–91% 来自基差收敛而非资金费；散户高费率档 p99 等待长达 30 天易致单腿爆仓；且 Bybit 触顶会不公告切为 1h 结算令逆风失血放大 8 倍',
        '永续资金费由交易所单向抽水，多空长期双输',
        '永续合约每 8 小时按现货强行交割，基差不会存续超 8 小时',
        '资金费率为正意味着多头必然持续盈利',
      ],
      correctIndex: 0,
      optionFeedback: {
        1: '永续资金费在多空间点对点划转，交易所不从资金费中抽水。',
        2: '永续无交割日，无法由 8 小时交割期货复制，高费率档重尾收敛等待可达 30–44 天。',
        3: '正资金费率表示多头向空头付费。',
      },
      intuitionExplanation:
        '动态套利收益主体（71.6%–90.8%）源自基差回归；高费率散户面临 30–44 天重尾持仓与单腿强平风险，还需防范 Bybit 触顶切 1h（8 倍速率）及 FTX 式平台违约。',
    },
  ],
};
