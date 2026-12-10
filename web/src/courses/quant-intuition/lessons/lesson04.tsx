import type { LessonDefinition } from '../../../shell/types';
import { CalloutBox } from '../../../shell/ui/CalloutBox';
import { Sim04FrictionAnatomy } from '../components/Sim04FrictionAnatomy';

export const lesson04: LessonDefinition = {
  id: 'lesson-04-friction-funding',
  number: 4,
  shortTitle: '隐形杀手：费用与资金费率',
  title: '第 4 课：隐形杀手——手续费、滑点与资金费率',
  tagline: '为什么回测里年化 50%、夏普 2.8 的“印钞机”，一上实盘就成了给交易所打工的捐款机？揭秘 3 倍危机滑点与 Binance Clamp 资金费率死区。',
  estimatedMinutes: 18,
  coreTakeaway:
    '手续费乘以高频换手、危机时刻跃升 3 倍的非恒定滑点，以及被“中心死区”（Clamp）基线制度性托起的永续资金费率，构成了决定策略生死的真实成本墙。',
  renderBody: () => (
    <>
      <section className="lesson-section">
        <h2>1. 从「回测印钞机」到「交易所捐款机」，只差三个开关</h2>
        <p>
          想象你发现城东和城西两个菜市场，白菜差价常年有 1 毛钱。你在纸上算了一笔账：每天开卡车来回倒腾 10 趟，
          一年就能发家致富——这就像新手写完一个<strong>零手续费、零滑点、零资金费</strong>的回测，看到一条笔直向上的 45 度圣杯曲线，恨不得立刻梭哈实盘。
        </p>
        <p>
          但一旦把车开上真马路，三笔账会瞬间把你打回原形：<strong>每趟必交的过路费（手续费）</strong>、
          <strong>早晚高峰堵车时的菜价跳变（买卖价差与价格冲击滑点）</strong>，以及<strong>每天过夜的冷库保管费（永续资金费率）</strong>。
          在加密量化里，无数夏普 2.5+ 的短线策略不是“信号失效了”，而是从第一天起就在给交易所和做市商白打工。
        </p>
      </section>

      <section className="lesson-section">
        <h2>2. 第一把镰刀：Maker vs Taker 的 2.75 倍剪刀差与“千倍成本放大”</h2>
        <p>
          交易所对两种下单方式收着天壤之别的费率：
        </p>
        <ul>
          <li>
            <strong>Maker（挂单做市）</strong>：把限价单挂在盘口上等别人来成交，给市场提供了流动性，收费便宜。
            例如 Bybit 非 VIP 永续 Maker 仅 <code>0.020%</code>，Hyperliquid Tier 0 仅 <code>0.015%</code>。
          </li>
          <li>
            <strong>Taker（市价吃单）</strong>：直接吃掉盘口现成的挂单，拿走了流动性，收费贵得多。
            Bybit 非 VIP Taker 高达 <strong>0.055%（是 Maker 的 2.75 倍！）</strong>，Hyperliquid Tier 0 为 <code>0.045%</code>（3 倍）。
          </li>
        </ul>
        <p>
          别小看这区区万分之几——<strong>一旦乘以高频换手，微薄费率会被成百上千倍地放大</strong>！
          按照 Harvey 公式：<code>年化费用 = 2 × 单边成本 × 平均持仓敞口 × 年换手次数</code>。
        </p>
        <p>
          如果你每天按 <code>0.055%</code> 的 Taker 费率来回开平 2 次（往返 <code>0.11%</code>），光显性手续费一年就吃掉{' '}
          <strong>0.11% × 2 × 365 = 80.3% 的本金</strong>！
        </p>
        <p>
          在永续套利中，这种放大更令人咋舌（先认识度量极小费率的单位<strong>基点 bp/bps</strong>：<code>1 bp = 万分之一 = 0.01%</code>）。因为资金费每 8 小时结算一次（一年 <code>κ = 1,095</code> 期）：
        </p>
        <p>
          He 等人的论文证明，哪怕是 Binance VIP 8 顶级机构（双腿往返 Maker 仅 <code>4.86 bps</code>），年化套利摩擦带也高达 <strong>±53.2%/年</strong>；普通散户 VIP 1（<code>16.38 bps</code>）面对的成本墙更是高达{' '}
          <strong>±179.4%/年</strong>！
        </p>

        <CalloutBox kind="pitfall" title="微观执行暗坑：下了限价单，为什么依然被收了 2.75 倍 Taker 费？">
          <p>
            很多新手以为“只要我选的是 Limit（限价单），就一定按 Maker 收费”。大错特错！
          </p>
          <p>
            Bybit 官方规则举例：若没勾 <strong>Post-Only</strong>，在卖一价 <code>$67,042</code> 挂 <code>$67,080</code> 买单，系统按 <code>$67,042</code> 立即吃单成交，照样按 <strong>0.055% Taker</strong> 收费（贵 2.75 倍）！
          </p>
        </CalloutBox>
      </section>

      <section className="lesson-section">
        <h2>3. 第二把镰刀：滑点绝不是常数——极端行情下价差涨 10 倍、冲击跃升 3 倍</h2>
        <p>
          有些回测稍微认真一点，会加一行固定参数：“假设每笔固定滑点 <code>1 bp</code>（0.01%）”。
          这相当于<strong>只在游泳池风平浪静时测试救生艇</strong>。
        </p>
        <p>
          真实盘口深度会随行情剧烈伸缩：在平静的常态市场，Binance BTC 永续的真实买卖价差（买一价与卖一价的鸿沟）中位数细如发丝，只有{' '}
          <strong>0.11 bps</strong>。
        </p>
        <p>
          跨所差异已经很悬殊（同期抽样中 Bybit 有效价差已是 Binance 的 <strong>2 倍到 10 倍</strong>）；可一旦行情暴走，两大灾难还会同时降临：
        </p>
        <ul>
          <li>
            <strong>有效价差瞬间断崖放大</strong>：2020-03-12 暴跌当日，BTC 永续有效价差暴涨逾 10 倍，飙升至 <strong>5.95 bps</strong>。
          </li>
          <li>
            <strong>套利容量触顶引发 3 倍价格冲击跃升</strong>：平时做市商和套利者有充足保证金吸收订单；一旦基差极度拉大、套利保证金占满（供给曲线撞上拐点）：
            <ul>
              <li>
                基于 22,129 个 8 小时周期的实证，主动订单流的价格冲击就会从常态 <strong>0.031 bp</strong> 骤升 <strong>3 倍</strong>至 <strong>0.094 bp</strong>——最想止损追单时滑点最贵！
              </li>
            </ul>
          </li>
        </ul>
      </section>

      <section className="lesson-section">
        <h2>4. 第三把镰刀：揭秘永续资金费率与 Binance 著名的 Clamp 死区</h2>
        <p>
          永续合约没有交割日，怎么防止合约价格像脱缰野马一样永远偏离现货？
          交易所发明了<strong>资金费率（Funding Rate）</strong>：如果永续比现货贵（正溢价），多头每隔几小时给空头付钱，逼迫价格靠拢现货；反之空头给多头付钱。
        </p>
        <p>
          但绝大多数交易者不知道一个<strong>颠覆认知的制度秘密</strong>——占据全网 BTC 永续持仓超 75% 的头部平台（以 Binance 及复用同公式的 Hyperliquid 为代表），
          都不是简单按“溢价多少收多少”，而是加了一把叫 <strong>Clamp（中心死区“平底夹板”）</strong> 的锁：
        </p>
        <p style={{ textAlign: 'center' }}>
          <code>8小时资金费率 F_8h = 平均溢价 P + clamp(基线 I − P, −0.05%, +0.05%)</code>（主流合约固定基线利率 <code>I = +0.01% / 8h</code>，折合年化 <strong>+10.95%</strong>）
        </p>
        <p>
          别被符号吓到，用大白话翻译就是：<strong>只要 8 小时平均溢价 P 落在 [-0.04%, +0.06%] 这条宽宽的“死区平台”里，资金费率就会纹丝不动地锁死在 +0.01%！</strong>
          只有当市场极端狂热或恐慌、溢价彻底冲破这条死区，费率才开始 1:1 跟着波动。
        </p>
        <p>
          这个看似不起眼的小公式，产生了震撼全行业的实证结果：
        </p>
        <ul>
          <li>
            五大主流币有高达 <strong>41.7%–50.4%</strong> 的 8 小时结算，<strong>精确等于常数 0.01%</strong>，一分不差！
          </li>
          <li>
            <strong>反事实检验推翻“散户永远狂热做多”错觉：</strong>
            BTC 真实年化资金费均值是 <strong>+15.3%</strong>，可剥离 Clamp 死区还原为纯线性溢价后，均值竟翻转为 <strong>-3.9%</strong>！
            <ul>
              <li>
                原来这每年十几个点的正资金费，很大程度是交易所制度性硬垫出来的 <code>+10.95%/年</code> 基线利率。
              </li>
            </ul>
          </li>
        </ul>
      </section>

      <section className="lesson-section">
        <h2>5. 动手实验：亲手解剖一条夏普 2.8 的「回测圣杯」</h2>
        <p>
          在下方解剖台里，我们准备了一条零成本回测极其诱人的 24/7 加密永续策略（全年 365 天、毛夏普约 <code>2.8</code>、年化算术毛收益约 <code>50%</code>，复利约 <code>+62%</code>）。
          试着完成这三个实验，体会真实成本的杀伤力：
        </p>
        <ol>
          <li>
            先点右上角<strong>「全部关闭（理想回测）」</strong>欣赏完美的圣杯曲线，再依次点亮 ① 手续费、② 3 倍滑点冲击、③ 资金费率，看曲线如何一步步翻绿转红、直插地心！
          </li>
          <li>
            盯着右侧指标卡里的<strong>「保本最大日换手次数」</strong>，试着把日均换手降到保本线以下、同时把费率从 <code>Hyperliquid / Bybit Taker（0.045% / 0.055%）</code> 切到 <code>Maker 0.02%</code>，看策略如何起死回生。
          </li>
          <li>
            勾选<strong>「模拟 BNBUSDT (I=0 无保底利率)」</strong>，观察右下角 Clamp 死区图里的紫色平台如何瞬间从 <code>+0.01%</code> 跌落到 <code>0.00%</code>！
          </li>
        </ol>

        <Sim04FrictionAnatomy />
      </section>

      <section className="lesson-section">
        <h2>6. 真实踩坑案例与「资金费率套利」的防洗脑边界</h2>

        <CalloutBox kind="pitfall" title="踩坑 1：BNBUSDT 的 I = 0 陷阱——静态吃资金费惨亏 -33.61%！">
          <p>
            很多科普文章把「现货买多 + 永续做空」（静态 Carry 吃资金费）吹成稳赚不赔的余额宝。但论文对五大主流币的实证揪出了一个血淋淋的反例：
          </p>
          <p>
            在 Binance 上，BTC/ETH/DOGE/ADA 的基线利率都是 <code>I = +0.01%/8h</code>，唯独 <strong>BNBUSDT 的基线利率设为 I = 0</strong>！
          </p>
          <p>
            少了每年 <code>+10.95%</code> 制度安全垫后，BNBUSDT 真实平均资金费跌为 <strong>-0.1%</strong>。
          </p>
          <p>
            无脑静态持有“多现货 + 空永续”在 BNBUSDT 上全样本录得<strong>年化 -5.14%、夏普 -0.66、最大回撤 -33.61%</strong>！不核查单个合约参数表，套模板就在一瞬间大亏。
          </p>
        </CalloutBox>

        <CalloutBox kind="pitfall" title="踩坑 2：Bybit 静默切换 1 小时结算——出血速度瞬间放大 8 倍！">
          <p>
            你算好每 8 小时付一次资金费，觉得扛两天没问题——结果一觉醒来保证金快被抽干了？
          </p>
          <p>
            Bybit 官方规则白纸黑字写着：<strong>一旦资金费率触及预设上下限，系统会自动把结算频率从 8 小时切为每 1 小时一次，且可不另行公告</strong>——出血速度瞬间放大 <strong>8 倍</strong>！
          </p>
          <p>
            此外，Bybit 结算前后 <strong>±5 秒</strong>属于系统不确定盲区（专门堵死想在 07:59:59 踩点进出偷资金费的脚本）。
          </p>
          <p>
            而在 <strong>Hyperliquid</strong> 上，资金费恒定每 1 小时按 8h 公式的 <code>1/8</code> 结算，单小时硬封顶高达 <code>0.5%/h</code>（折合日化 12%！），且计价基数是<strong>多所现货预言机价（Spot Oracle Price）</strong>而非 Bybit 的<strong>标记价格（Mark Price）</strong>——跨所对冲时两边连计费基数都不一样。
          </p>
        </CalloutBox>

        <CalloutBox kind="boundary" title="防洗脑边界：资金费率套利的真实利润构成与 30 天漫长煎熬">
          <p>
            哪怕你升级到“只在价差特别大时才进场、价差收敛就离场”的动态套利，也绝不可把它当成“躺收资金费的无风险提款机”：
          </p>
          <ul>
            <li>
              <strong>利润 72%–91% 其实来自价差收敛，而非资金费本身</strong>：实证收益分解显示，动态套利收益的{' '}
              <strong>71.6%（BTC）至 90.8%（DOGE）</strong>来自永续与现货基差的快速回归，资金费率仅占 <strong>9.2%–28.4%</strong>。
            </li>
            <li>
              <strong>散户高费率档面临长达 30 天的重尾等待煎熬</strong>：无费做市商中位持仓仅 2 小时，而散户 VIP 1 为等基差跑赢 <code>16.38 bps</code> 往返费率，BTC 平均持仓拉长至 <strong>102.35 小时</strong>。
              <ul>
                <li>
                  最倒霉的 1% 情况（p99）等待长达 <strong>726 小时（30 天！）</strong>，ETH 极值达 <strong>44 天</strong>；缺乏统一组合保证金时，单边期货腿极易在漫长震荡中提前强平！
                </li>
              </ul>
            </li>
            <li>
              <strong>套利红利剧烈衰减与交易所违约黑天鹅</strong>：2022 年后五大币年化偏离均值暴跌近 <strong>80%</strong>（逼得 Alameda 与 3AC 转向方向性赌博并破产）。
              <ul>
                <li>
                  而 <strong>2022-11 FTX 破产</strong>时，全网资金费转负、唯独 FTX 暴正（用户抢平逃命）——交易所违约时，一切无套利公式瞬间归零。
                </li>
              </ul>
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
        '你写了一个短线策略，零成本回测年化毛收益 50%、夏普 2.8，日均开平仓（往返）高达 3 次。实盘时你习惯用市价单（单边吃单 Taker 费 0.05%，外加单边 3 bps 即 0.03% 的价差与滑点）。请问最可能发生什么？',
      options: [
        '单边总共才 0.08%，微不足道，实盘夏普至少还能保持在 2.2 以上',
        '单次往返成本 0.16%，乘以每天 3 次、一年 365 天，年化仅费用与滑点就高达约 175%，策略瞬间从印钞机变成巨亏捐款机',
        '只要把杠杆从 1x 提到 5x，盈利放大 5 倍就能轻松覆盖掉这些小额手续费',
        '只要把市价单改成不勾 Post-Only 的高价限价单，手续费立刻自动降为 0',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '低估了“换手率乘数”！0.08% 单边 = 0.16% 往返，每天 3 次就是每天 0.48%，一年直接抽干超过 170%！',
        2: '致命误区！加 5 倍杠杆时，你的名义成交额和手续费滑点也会严格同步放大 5 倍，费用与收益同比例缩放，根本无法靠加杠杆摊薄成本。',
        3: '未勾 Post-Only 且穿越盘口的限价单会立即吃单成交，交易所照样按全额 Taker 收费，绝不会降为 0。',
      },
      intuitionExplanation:
        '交易成本和换手率是乘积关系：每天 3 次往返意味着一年交易 1,095 个来回，哪怕单边 8 bps 的摩擦也会滚成 175%/年的巨额损耗，远远超过 50% 的毛收益。高频策略若拿不到做市级低费/返佣或压低换手，必死无疑。',
    },
    {
      id: 'q4-2-clamp-btc-bnb',
      prompt:
        '为什么实证研究中 BTC 永续长期录得高达 +15.3%/年的正资金费率，而无脑“买现货 + 空永续”的静态吃资费（Carry）策略搬到 BNBUSDT 上却惨亏（最大回撤 -33.61%，夏普 -0.66）？',
      options: [
        '因为 BNB 价格长期下跌，所以做空永续一定会亏钱',
        '因为 BTC 市场永远疯狂看多，而 Binance 对 BNB 收取了额外 10 倍手续费',
        '因为 BTC 合约自带 Binance Clamp 基线利率 I = +0.01%/8h（+10.95%/年，去 Clamp 后反事实仅 -3.9%），而 BNBUSDT 是样本中唯一 I = 0 无基线托底的合约',
        '因为 BNBUSDT 每 1 小时结算一次而 BTC 每 8 小时结算一次',
      ],
      correctIndex: 2,
      optionFeedback: {
        0: '买现货 + 空永续是价格中性对冲，币价涨跌本身互相抵消，亏损不是因为币价单边涨跌。',
        1: '实证恰恰推翻了“BTC 永远狂热看多”的直觉——剥离 Clamp 死区后，BTC 纯线性溢价均值竟然是负的（-3.9%）！',
        3: 'BNBUSDT 在常规时段同样是 8 小时结算，真正致命的制度差异在于基线利率参数 I = 0。',
      },
      intuitionExplanation:
        'Binance 的 Clamp 死区把 [-0.04%, +0.06%] 内的温和溢价全锁死在基准利率 I = +0.01%/8h（占 41.7%–50.4% 的结算），相当于每年制度性送给 BTC 空头 +10.95% 的托底垫子。BNBUSDT 的 I = 0 抽掉了这块垫子，静态吃资费策略在永续比现货便宜的“贴水期”持续倒贴资金费导致深亏。',
    },
    {
      id: 'q4-3-state-dependent-slippage',
      prompt:
        '你观察到平时 BTC 永续买卖价差只有 0.11 bps，于是放心地在突破策略回测里把滑点写死为恒定的 0.5 bps。结合 He 等人的有限套利容量实证，这套回测在真实暴涨暴跌中会暴露什么问题？',
      options: [
        '没问题，极端行情成交量更大，所以盘口更厚、滑点反而比平时更小',
        '剧烈偏离时套利者保证金容量触顶，有效价差可放大逾 10 倍，且主动订单流价格冲击会陡升 3 倍（0.094 vs 0.031 bp），突破追单和止损会遭遇远超回测的严重滑点',
        '滑点只影响小市值山寨币，BTC 永远保持 0.11 bps 恒定价差',
        '只要改用限价单就永远不会遇到滑点或踏空成本',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '高成交量往往伴随做市商撤单与强平踩踏，流动性深度反而在危机瞬间蒸发。',
        2: '实证数据显示 2020-03-12 当日即便是流动性最好的 Binance BTC 永续，有效价差也暴增逾 10 倍至 5.95 bps！',
        3: '极端单边行情中限价单会大面积无法成交（行话叫“逆向选择”：行情朝不利方向砸穿你时全成交了，想顺势逃命或追涨时却根本挂不出去）。',
      },
      intuitionExplanation:
        '流动性具有强烈的状态依赖性：套利供给曲线在触及保证金上限后出现折线拐点，高偏离期价格冲击跃升 3 倍，危机日价差跃升 10 倍以上。把风平浪静时的平均价差外推到突破/止损时刻，是量化实盘最经典的幻灭根源之一。',
    },
    {
      id: 'q4-4-funding-arb-myth',
      prompt:
        '朋友向你推荐一款“稳赚无风险的永续资金费率套利策略”，号称利润全靠躺收 8 小时资金费，绝无风险。以下哪项反驳最精准地戳中了实证与交易所规则真相？',
      options: [
        '动态套利利润的 72%–91% 其实来自基差收敛而非资金费；散户高费率档最倒霉 1%（p99）的持仓等待长达 30 天易致单腿爆仓；极端时如 Bybit 还会不公告切为 1h 结算令逆风失血放大 8 倍',
        '永续资金费率是交易所单向抽水的，所以长期看多空双方必然双输',
        '因为永续合约每 8 小时强制按现货价格交割一次，所以基差不可能存在超过 8 小时',
        '只要资金费率为正，多头就会永远自动赚钱，不存在任何逆转可能',
      ],
      correctIndex: 0,
      optionFeedback: {
        1: '永续资金费是点对点在多空双方之间直接划转的，交易所并不从资金费中抽水（抽的是交易手续费）。',
        2: '永续合约没有交割日！论文明确证明永续无法由每 8 小时滚续的 8 小时交割期货复制，正因如此高费率档基差极端等待可长达 30–44 天。',
        3: '正资金费率意味着多头要持续向空头付钱，绝不是多头稳赚的信号。',
      },
      intuitionExplanation:
        '永续套利绝非“躺赚无风险”：一是收益大头（71.6%–90.8%）来自基差价格回归而非资金费；二是散户高费率下重尾等待长达 30–44 天，缺乏组合保证金时单腿随时可能先爆仓；三是还有 Bybit 触顶切 1h（8 倍失血）、跨所规则错配以及 FTX 式交易所违约黑天鹅。',
    },
  ],
};
