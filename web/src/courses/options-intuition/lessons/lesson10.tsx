import type { LessonDefinition } from '../../../shell/types';
import { CalloutBox } from '../../../shell/ui/CalloutBox';
import { Sim10TailStress } from '../components/Sim10TailStress';

export const lesson10: LessonDefinition = {
  id: 'lesson-10-tail-survival',
  number: 10,
  shortTitle: '卖方红线与黑天鹅生存',
  title: '第 10 课：期权市场的生死红线——卖方“捡硬币遇到压路机”与极端黑天鹅复盘',
  tagline: '平时期权卖方每天稳稳收租、胜率高达八成，但当黑天鹅降临，保证金会像雪崩一样在账户还没亏完时就把你强平出局。',
  estimatedMinutes: 17,
  coreTakeaway:
    '期权卖方爆仓往往不是因为“慢慢看错方向”，而是暴跌与 IV 飙升同时引爆维持保证金的非线性膨胀（虚值额归零 + 市值 MV 暴涨）；唯有靠垂直价差/铁鹰锁死最大亏损，并警惕币本位反向期权的双重死亡螺旋、SPX 早盘跳空与 PM 组合保证金陷阱，才能活过黑天鹅。',
  renderBody: () => (
    <>
      <section className="lesson-section">
        <h2>1. 为什么“85% 胜率”的裸卖空会在一次暴跌里直接穿仓？</h2>
        <p>
          很多交易员做久了期权卖方会产生一种错觉：“大跌概率只有 5%，就算真的跌穿行权价，大不了我把标的接过来死扛等反弹。”
          但 Cboe 保证金手册用一组残酷的数字直接打破了这个幻想（<code>[Doc06-CboeMargin, p.31]</code>）：
        </p>
        <p>
          卖出一份深度虚值宽基指数 Put（<code>S=445.35, K=410</code>）看似白捡 <strong>$10</strong> 权利金，交易所却强制冻结{' '}
          <strong>$4,100</strong> 保证金——高达 <strong>410 倍的风险占用比</strong>。平时岁月静好时，虚值额抵扣让你只需按{' '}
          <code>10%</code> 地板缴保证金；可一旦黑天鹅暴跌，两个加速器会同时点燃：
        </p>
        <ul>
          <li>
            <strong>加速引擎①（虚值抵扣瞬间归零）：</strong>跌穿行权价后，减免保证金的虚值额消失，基础计提比例直接从 <code>10%</code> 跳到{' '}
            <code>15%–20%</code>。
          </li>
          <li>
            <strong>加速引擎②（市值 MV 乘数暴涨）：</strong>暴跌往往伴随恐慌 IV 翻 2–3 倍，你之前 <code>$1</code> 卖出的期权<strong>市值 MV（Mark Value，即按当前市价买回平仓的价格）</strong>瞬间涨成{' '}
            <code>$25</code>，维持保证金按最新市值全额追加——哪怕账户本金还没归零，只要低于新算出的维持保证金，交易所风控引擎就会立刻强制市价平仓！
          </li>
        </ul>

        <CalloutBox kind="case" title="真实金融史三大卖方黑天鹅警示录（公共历史事实复盘）">
          <p>
            <strong>1998 年 LTCM 长期资本管理公司危机：</strong>诺贝尔奖得主坐镇的明星对冲基金以 <strong>25 倍以上</strong> 高杠杆长期大举卖出股指期权隐含波动率；1998 年 8 月俄债违约引发全球流动性真空，单月亏损约{' '}
            <strong>$18.5 亿</strong>、累计亏超 <strong>$46 亿</strong>美元，险些拖垮华尔街金融体系。
          </p>
          <p>
            <strong>2018 年 2 月 5 日 Volmageddon：</strong>多年低波养肥了海量空波动率资金。当天 Cboe VIX 单日暴涨 <strong>+115.6%</strong>（从 17.31 飙至 37.32），反向做空波动率产品{' '}
            <strong>XIV</strong> 触发清盘条款暴跌超 <strong>-90%</strong> 一夜清零；而在 <strong>2020 年 3 月</strong> 美股连续熔断中，VIX 盘中更冲上 <strong>85.47</strong>，无数未设保护翼的裸卖方在跳空中惨遭强平。
          </p>
        </CalloutBox>
      </section>

      <section className="lesson-section">
        <h2>2. 加密市场与美股的三大隐蔽强平死角</h2>
        <p>
          除了“裸卖不设保护翼”，真实交易所规则里还藏着三个连老手都经常中招的制度性陷阱：
        </p>

        <div className="compare-grid">
          <div className="compare-card">
            <strong>死角一：币本位反向 Put 的双重死亡螺旋</strong>
            <p style={{ marginTop: '0.45rem', marginBottom: '0.4rem' }}>
              在 Deribit <strong>币本位反向期权</strong>中，保费和赔付都用 BTC/ETH 结算：美元亏 <code>(K − S_T)</code> 时，必须折算成 <code>(K − S_T) / S_T</code> 枚币赔出。
            </p>
            <p style={{ margin: 0 }}>
              币价腰斩跌破 <code>K/2</code> 后，单张 Put 突破 <strong>1 枚币</strong>并按 <code>1/S</code> 暴涨（维持保证金切至 <code>1.075 × Mark</code>）：赔出的币数飙升，抵押币本身美元价值也腰斩，形成双杀（<code>[Doc05-Deribit, L69-L105]</code>）。
            </p>
          </div>
          <div className="compare-card">
            <strong>死角二：SPX 周五早盘 SOQ（SET）跳空</strong>
            <p style={{ marginTop: '0.45rem', marginBottom: '0.4rem' }}>
              传统第三周五到期的 SPX 期权周四下午 4:15 停盘，周五早盘按 500 只成分股开盘竞价计算特别报价 <strong>SOQ (SET)</strong> 结算。
            </p>
            <p style={{ margin: 0 }}>
              Cboe 统计 2009–2024 年 61 个季度到期日中，约 <strong>30%</strong> 的日子里 SOQ 直接落在当天日内最高/最低价之外（<code>[Doc07-SPX-SOQ, p.2-4]</code>）！
            </p>
          </div>
        </div>

        <CalloutBox kind="pitfall" title="死角三：组合保证金（PM）下“纯买方也会被强平” &amp; 无宽限期强平">
          <p>
            很多加密交易员切进 Deribit <strong>Portfolio Margin (PM)</strong> 后以为更安全，其实藏着三颗雷（<code>[Doc05-Deribit, L810-L904, L1308-L1524]</code>）：
            第一，PM 把买入期权市值计入保证金余额并允许加杠杆，<strong>如果用买权浮盈继续开仓，行情横盘损耗触及维持保证金红线（0.80 × 初始保证金）一样触发强平</strong>（而在标准保证金 SM 下全款买权永不强平）；
          </p>
          <p>
            第二，在<strong>跨币种组合保证金（X:PM）</strong>下，用仅能抵扣保证金却不能直接赔付亏损的（Offset-Only）山寨币现货做备兑卖 Call，上涨浮亏直接吞噬核心 USDC 余额照样爆仓；
            第三，<strong>交易所没有传统邮件追保宽限期</strong>——强平邮件在持续强平 <strong>满 20 秒</strong>后才发出，且引擎会直接在账户里新开永续/期货仓位来硬凑 Delta 中性！
          </p>
        </CalloutBox>
      </section>

      <section className="lesson-section">
        <h2>3. 终极压测沙盒：挽救 2020 熔断前夕的濒危卖方账户</h2>
        <p>
          下面沙盒预设了一位在「2020 年 3 月熔断黑天鹅（-34%、IV ×3）」前夕拿着 <code>$10,000</code> 本金、却卖出{' '}
          <code>250 张裸 Put</code> 的卖方账户——点击进入就是<strong>已触发强平穿仓</strong>。请亲自动手完成 3 项压测：
        </p>
        <ol>
          <li>
            <strong>第一步（对比防火墙）：</strong>观察柱状图里绿色「价差对比回撤」与蓝色「价差保证金占本金」，看看加上一张便宜保护 Put 变成牛市看跌价差后，黑天鹅如何被彻底关进笼子。
          </li>
          <li>
            <strong>第二步（亲历币本位双杀）：</strong>点击预设「币本位双杀螺旋 (120张反向裸Put)」，注意对比“币本位亏损 %”和“折合 USD 购买力暴跌 %”的恐怖放大效应。
          </li>
          <li>
            <strong>第三步（完成毕业闯关）：</strong>把策略改为「牛市看跌价差」或「铁鹰」，确保使用「线性 USD 保证金」，并将合约张数调至保守范围，让账户在 -34% 暴跌中<strong>不被强平且回撤 ≤ 30%</strong>！
          </li>
        </ol>

        <Sim10TailStress />
      </section>

      <section className="lesson-section">
        <h2>4. 全课毕业总原则：活过黑天鹅的三条铁律</h2>
        <CalloutBox kind="boundary" title="写给每一位期权交易者的保命清单">
          <p>
            <strong>铁律一：永远知道自己的最大理论亏损数字。</strong>
            除了完全持有足额正股的备兑看涨（Covered Call）或足额现金担保（Cash-Secured，即账户里放足按行权价 K 接盘的全部现金）结构外，对普通账户而言，用 <code>Bull Put Spread</code> 或 <code>Iron Condor</code> 给每笔卖方仓位买上一条廉价保护翼，是把“黑天鹅无限风险”变为“可控有限生意”的唯一廉价防火墙。
          </p>
          <p>
            <strong>铁律二：按最坏压力情景（-35% + IV ×3）计算保证金，而不是按平时初始保证金满仓。</strong>
            平时占用 20% 保证金看起来很保守，但黑天鹅一来裸卖空保证金瞬间膨胀 5–10 倍，满仓收租的人永远活不到下一轮牛市。
          </p>
          <p>
            <strong>铁律三：把交易所基础设施规则写进你的交易计划。</strong>
            搞清楚手里的合约是欧式还是美式、早盘 A.M. 结算还是收盘 P.M. 结算、线性 USDC 还是反向币本位、标准保证金还是组合保证金——在衍生品市场里，规则盲区往往比看错方向更致命。
          </p>
        </CalloutBox>
      </section>
    </>
  ),
  rigorousBasis: [
    {
      title: 'Cboe 裸卖空 vs 有限风险价差保证金硬规则',
      kind: '数学定理/交易所硬规则',
      formula:
        '裸卖空维持保证金：Put 市值 MV + max(10%·K, 20%·S − OTM)  [窄基/个股/VIX]\n有限风险价差/铁鹰：max(Put翅宽, Call翅宽) × 乘数 − 建仓净权利金（100% 覆盖最坏情形）',
      summary:
        'Cboe 保证金手册揭示了裸卖空的非线性保证金悬崖：平时 10% 地板与 OTM 抵扣让保证金显得很低，一旦暴跌穿价，OTM 归零叠加 IV 暴涨推高 MV，导致维持保证金呈倍数跃升；而同到期日垂直价差与铁鹰在建仓瞬间即足额缴纳最大亏损差额，绝不会因过程波动被追保强平。',
      assumptions: '标准美股/指数合规账户，严格遵循同到期日且 T_long ≥ T_short 与同一结算时段要求。',
      boundaries:
        '跨到期日组合或混合 A.M./P.M. 结算在临近到期 2 个交易日内会被拆腿按裸卖计收保证金，破坏原本锁定的保证金封顶。',
      citations: ['[Doc06-CboeMargin, p.7-8, 22-23, 31, 38-44, 58]'],
    },
    {
      title: 'Deribit 币本位反向期权（Inverse）非线性赔付及维持保证金公式',
      kind: '数学定理/交易所硬规则',
      formula:
        '反向 Put 币本位赔付：Payoff_Coin = max(K − S_T, 0) / S_T\n卖方 Put 维持保证金：MM_SP = max(0.075, 0.075 × MarkPrice) + MarkPrice  (Mark > 1 时退化为 1.075 × MarkPrice)',
      summary:
        '与线性 USDC 期权最大亏损封顶于行权价 K 不同，反向币本位 Put 的币数赔付在 S → 0 时按 1/S 无上限爆炸。Deribit 专门对 Mark > 1 BTC 的深度实值空头 Put 启用 1.075 × MarkPrice 惩罚条款；在币价腰斩时，负债币数激增与抵押品美元贬值同时击穿账户。',
      assumptions: 'Deribit 币本位反向期权标准保证金（S:SM / X:SM）引擎规则。',
      boundaries:
        '线性 BTC_USDC/ETH_USDC 期权（2025 年 7 月起锚定 USD 指数）将亏损严格锁定为美元线性函数，避免了币本位担保品同步贬值的双杀效应。',
      citations: ['[Doc05-Deribit, L69-L105, L329]'],
    },
    {
      title: 'Deribit 组合保证金（PM）强平机制与 SPX A.M. SOQ 结算实证',
      kind: '数学定理/交易所硬规则',
      formula:
        'PM 强平触发线：MarginBalance < MM_PM = 0.80 × IM_PM  (无追保宽限期；持续 20 秒后才发邮件)',
      summary:
        'Deribit PM 虽提供高资金利用率，但允许纯买方期权市值计入担保品加杠杆（导致纯买方也可爆仓）、缓冲带仅 20%，且在缺乏期权流动性时引擎会自动新开期货仓位强行对冲 Delta。此外，Cboe 实证显示 2009–2024 年 61 个季度到期日中约 30% 的 SPX 早盘 SOQ (SET) 落在当日指数高低区间之外。',
      assumptions: 'Deribit PM/X:PM 实时风控引擎规则及 Cboe 2009–2024 年 SPX 标准 A.M. 结算统计数据。',
      boundaries:
        'Deribit 另设有 4 期限桶 Vega 集中度限额（48h 后 IM +20%、7 天后 MM 每日 +5%）及 8 重闪崩过滤机制；但任何交易所防御都无法替交易员兜底过度杠杆与裸卖空头寸。',
      citations: ['[Doc05-Deribit, L659-L904, L1288-L1524, L1696-L1852]', '[Doc07-SPX-SOQ, p.1-6]'],
    },
  ],
  quizzes: [
    {
      id: 'q1-margin-explosion',
      prompt:
        '一位期权卖方平时卖出深度虚值 Put，账面只占用了 10% 保证金。黑天鹅暴跌 -30% 来临时，他的标的还没跌破强平线太多，却已经被交易所强平了。核心原因是什么？',
      options: [
        '暴跌后虚值额减免归零、基础比例跳升，同时 IV 暴涨数倍推高期权市值 MV，导致维持保证金要求非线性翻倍击穿账户权益',
        '交易所为了惩罚卖方，在暴跌日把手续费临时调成了本金的 50%',
        '卖出 Put 的最大亏损在暴跌时变成了无穷大，与线性亏损无关',
        '期权到期时间自动缩短成了负数',
      ],
      correctIndex: 0,
      optionFeedback: {
        1: '强平不是手续费造成的，而是维持保证金（MM）计算公式随跌穿行权价和市值飙升剧烈放大。',
        2: '线性 USD 计价的 Put 在标的跌到 0 时亏损封顶于 K（并非无穷大），真正把人提前踢出局的是维持保证金骤增。',
        3: '到期时间不会缩短成负数。',
      },
      intuitionExplanation:
        '别拿“到期才算账”的思维做裸卖方！在到达终点之前，只要中途发生暴跌 + IV 暴涨，空头期权账面浮亏加上急剧膨胀的维持保证金（按最新市值 MV + 15%~20%×S 计提）会先把你踢出赌场，根本熬不到反弹那天。',
    },
    {
      id: 'q2-inverse-death-spiral',
      prompt:
        '对比“币本位反向 Put 裸卖空（Inverse Put）”与“USDC 线性 Put 裸卖空（Linear Put）”，当标的价格暴跌 -50%（跌穿 K/2）时，为什么前者爆仓速度恐怖得多？',
      options: [
        '因为币本位反向期权每天会多收 10 倍的 Theta',
        '因为反向 Put 赔付币数按 (K−S)/S 呈双曲线级数爆炸（Mark 突破 1 枚币），同时用来充当保证金的币本身美元购买力也暴跌 -50%',
        '因为反向期权绝对不允许买入平仓',
        '因为线性期权在暴跌时会自动反手变成买方',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '两者 Theta 定价逻辑一致，区别在于结算币种导致的凸性倒置。',
        2: '反向期权同样可以挂单平仓，但在流动性枯竭时单张所需币数与保证金暴增会瞬间耗尽抵押币。',
        3: '线性期权只是以美元结算，亏损严格封顶于 K，不会自动反转方向。',
      },
      intuitionExplanation:
        '币本位裸卖 Put 是经典的“双杀结构”：币价越跌，赔出去的币数呈 1/S 加速飙升（维持保证金切至 1.075×Mark），而你兜里压箱底作为保证金的币按美元算也在腰斩——分母分子一起往最坏方向走！',
    },
    {
      id: 'q3-pm-myth',
      prompt:
        '根据 Deribit 官方规则文档，在组合保证金（Portfolio Margin, PM）模式下，关于“纯买方期权组合”的强平风险，以下哪项描述最准确？',
      options: [
        '只要账户里只有买入的 Call 和 Put，无论怎么用浮盈加仓，在 PM 下都绝对不可能被强平',
        '在标准保证金（SM）下全款买权永不强平；但在 PM 下买权市值计入 MarginBalance 并允许杠杆开仓，若行情横盘损耗触发 MM = 0.80×IM 一样会被强平',
        'PM 模式下交易所会给客户 48 小时的邮件补款宽限期才开始强平',
        'PM 强平引擎绝对不会动用户的期货账户，只会平期权腿',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '这是最危险的误解！PM 把买权市值当作可借贷抵押物，若用它加仓做其他头寸，买权缩水就会连带引爆强平。',
        2: 'Deribit 明确无传统追保宽限期，强平通知邮件在强平持续满 20 秒后才发出。',
        3: '当期权盘口缺流动性时，PM 强平引擎会主动在账户中开出全新的期货/永续仓位对冲 Delta，并在强平停止后留在用户账户中。',
      },
      intuitionExplanation:
        '标准保证金（SM）像现金买保险——全款付清后保险单虽然不能拿去抵押借钱，但也永远不会被强平；组合保证金（PM）把保险单也变成信用额度，一旦加了杠杆，时间损耗或波动率下跌就会让你在 20% 的狭窄缓冲带里瞬间触发强平。',
    },
    {
      id: 'q4-spx-am-soq',
      prompt:
        '某交易员周四美东收盘看到 SPX 指数收在 5,020 点，便放心留着周五早盘到期的 5,000 点裸卖 Put 过夜，心想“还有 20 点安全垫”。根据 Cboe 官方 2009–2024 年 61 个季度到期日统计，他忽略了什么致命风险？',
      options: [
        '周五早上根本不开盘，期权自动顺延到下周一',
        '约 30% 的季度到期日中，周五早盘特别开盘报价 SOQ (SET) 会因成分股集合竞价失衡而落在当日现货高低区间之外，可能导致意外实值爆亏',
        '周四收盘后交易所会把所有虚值 Put 自动转化为 Call',
        'SPX 期权永远只按周五下午 4:00 收盘价交割，早盘波动无关紧要',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '第三周五正常开盘并按早盘开盘集合竞价计算 SOQ 结算，不会顺延。',
        2: '期权类型绝不会自动转换。',
        3: 'Weekly/End-of-Month 是 P.M. 结算，但标准第三周五月度/季度 SPX 合约实行 A.M. 早盘 SOQ 结算。',
      },
      intuitionExplanation:
        '标准第三周五 SPX 期权在周四 4:15 p.m. 就停盘了，交割价 SET 由周五早上 500 只成分股各自的第一笔开盘成交价凑出来，并不对应周五全天任何一个现货时刻——历史上有近三成的季度到期日 SET 跳出当天日内高低区间，留过夜裸空头寸极易遭遇“看似安全却在早盘集合竞价被打穿”的突袭。',
    },
  ],
};
