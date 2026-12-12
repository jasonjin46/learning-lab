import type { LessonDefinition } from '../../../shell/types';
import { CalloutBox } from '../../../shell/ui/CalloutBox';
import { Fig10TailStress } from '../components/Fig10TailStress';

export const lesson10: LessonDefinition = {
  id: 'lesson-10-tail-survival',
  number: 10,
  shortTitle: '卖方红线与黑天鹅生存',
  title: '第 10 课：尾部生存红线——保证金非线性膨胀与极端行情复盘',
  tagline: '卖方爆仓往往并非因为慢慢看错方向，而是在暴跌与 IV 飙升叠加时，维持保证金的非线性膨胀提前击穿了账户权益。',
  estimatedMinutes: 17,
  coreTakeaway:
    '暴跌与恐慌 IV 飙升会使裸卖空的虚值抵扣归零、合约市值倍增，引爆维持保证金悬崖；唯有靠垂直价差或铁鹰锁死最大亏损，并防范币本位反向双杀、SPX 早盘跳空与组合保证金盲区，才能跨越极端尾部行情。',
  visualMode: 'diagram',
  renderBody: () => (
    <>
      <section className="lesson-section">
        <h2>1. 保证金悬崖：为什么裸卖空会在到期前被强平？</h2>
        <p>
          Cboe 保证金手册记录了一组揭示卖方杠杆结构的基准数字：卖出一份深度虚值宽基指数 Put（<code>S=445.35, K=410</code>）仅收 <strong>$10</strong> 权利金，却需冻结 <strong>$4,100</strong> 保证金，风险占用比达 <strong>410 倍</strong>。
        </p>
        <p>
          平静行情中，虚值额抵扣令裸卖空维持在 <code>10%</code> 保证金地板附近；一旦遭遇黑天鹅暴跌，两项乘数会同时引爆：
        </p>
        <ul>
          <li>
            <strong>虚值抵扣归零：</strong>标的跌穿行权价后，减免额度彻底消失，基础计提比例直接由 <code>10%</code> 跳升至 <code>15%</code>（SPX 等宽基股指）或 <code>20%</code>（个股、窄基指数与 VIX）。
          </li>
          <li>
            <strong>市值 MV 倍增：</strong>暴跌伴随恐慌 IV 翻 2–3 倍，原价 <code>$1</code> 卖出的合约<strong>当前市值（MV）</strong>迅速膨大至 <code>$25</code>，维持保证金按最新市值全额追加。即便本金尚未归零，只要账户权益跌破新维持保证金线，风控引擎即刻强制市价平仓。
          </li>
        </ul>

        <CalloutBox kind="case" title="真实历史案例：2018 年 2 月 5 日 Volmageddon 波动率崩盘">
          <p>
            2017 年持续低波环境聚集了庞大做空波动率头寸。<strong>2018 年 2 月 5 日</strong>，美股急跌触发程序化回补，Cboe VIX 单日飙升 <strong>+115.6%</strong>（由 17.31 跃至 37.32）。
          </p>
          <p>
            反向做空波动率产品 <strong>XIV</strong> 盘后触发加速清盘条款，净值一夜暴跌逾 <strong>-90%</strong> 清零；大量未设保护翼的裸卖空账户因保证金数倍膨胀，在跳空与追保中被集中强平出局。
          </p>
        </CalloutBox>
      </section>

      <section className="lesson-section">
        <h2>2. 跨市场规则盲区：三类制度性强平死角</h2>
        <p>
          除裸卖空本身的负凸性外，跨市场合约与清算规则中还潜藏三类常被忽略的制度死角：
        </p>

        <div className="compare-grid">
          <div className="compare-card">
            <strong>币本位反向 Put 的双杀螺旋</strong>
            <p style={{ marginTop: '0.45rem', marginBottom: '0.4rem' }}>
              Deribit 反向期权以 BTC/ETH 结算，到期美元亏损 <code>(K − S_T)</code> 折合 <code>(K − S_T) / S_T</code> 枚币赔付。
            </p>
            <p style={{ margin: 0 }}>
              币价跌穿 <code>K/2</code> 后单张赔付超过 <strong>1 枚币</strong>并按 <code>1/S</code> 加速上升，维持保证金切至 <code>1.075 × Mark</code>；赔付币数激增叠加抵押币美元贬值，形成双重击穿。
            </p>
          </div>
          <div className="compare-card">
            <strong>SPX 周五早盘 SOQ（SET）跳空</strong>
            <p style={{ marginTop: '0.45rem', marginBottom: '0.4rem' }}>
              第三周五到期的传统 SPX 期权周四 4:15 停盘，周五早盘按 500 只成分股开盘集合竞价 <strong>SOQ（SET）</strong> 结算。
            </p>
            <p style={{ margin: 0 }}>
              Cboe 统计 2009–2024 年 61 个季度到期日中，约 <strong>30%</strong> 的 SOQ 落在当日指数日内高低区间之外。
            </p>
          </div>
        </div>

        <CalloutBox kind="pitfall" title="组合保证金（PM）下的买方强平与无宽限期机制">
          <p>
            Deribit <strong>Portfolio Margin（PM）</strong> 在提升资金效率的同时引入了三项硬约束：第一，PM 将买权市值计入担保品允许加杠杆，若用买权浮盈继续开仓，横盘损耗触及维持线（<code>0.80 × IM</code>）一样触发强平；而在标准保证金 SM 下，全款买权永不强平。
          </p>
          <p>
            第二，在跨币种 <strong>X:PM</strong> 中，以仅抵扣保证金（Offset-Only）的山寨币现货做备兑卖 Call 时，上涨浮亏仍直接耗尽核心 USDC 余额；第三，交易所不设传统追保宽限期——强平持续满 <strong>20 秒</strong>后才发邮件通知，且期权流动性不足时引擎会直接新开永续/期货仓位硬凑 Delta 中性。
          </p>
        </CalloutBox>
      </section>

      <section className="lesson-section">
        <h2>3. 图解：裸卖空保证金悬崖与跨市场制度性死角</h2>
        <p>
          第一张图对比裸卖空 Put 随暴跌与恐慌 IV 飙升触发的保证金悬崖及价差封顶线；第二张图并列拆解 Deribit 币本位反向 1/S 双杀曲线与 SPX 早盘 SOQ 跳空缺口。
        </p>

        <Fig10TailStress />
      </section>

      <section className="lesson-section">
        <h2>4. 全课收束：极端行情下的三项风控原则</h2>
        <CalloutBox kind="boundary" title="期权实盘的三项基本风控底线">
          <p>
            <strong>原则一：开仓前锁死最大理论亏损。</strong>
            除全额正股备兑或足额现金担保结构外，普通卖方应通过 <code>Bull Put Spread</code> 或 <code>Iron Condor</code> 外挂廉价保护翼，将敞口严格封顶。
          </p>
          <p>
            <strong>原则二：按压力情景而非平静期保证金定仓。</strong>
            按 <code>-35%</code> 跌幅叠加 <code>IV ×3</code> 核算维持保证金需求，避免在平静期满仓操作导致尾盘追保出局。
          </p>
          <p>
            <strong>原则三：将合约与清算细则纳入交易计划。</strong>
            建仓前须逐项确认欧式或美式、A.M. 或 P.M. 结算、线性 USDC 或反向币本位、以及 SM 与 PM 的强平触发条件——在衍生品市场中，规则盲区常比看错方向更致命。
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
        '裸卖空维持保证金（个股/窄基/VIX）：MV + max(10%·K, 20%·S − OTM)\n裸卖空维持保证金（宽基股指如 SPX）：MV + max(10%·K, 15%·S − OTM)\n有限风险价差/铁鹰：max(Put翅宽, Call翅宽) × 乘数 − 建仓净权利金（100% 覆盖最坏情形）',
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
        '某卖方平时卖出深度虚值 Put 仅占 10% 保证金。黑天鹅暴跌 -30% 时，账户尚未亏光全部本金却已触发交易所强平。核心原因是什么？',
      options: [
        '暴跌后虚值抵扣归零、基础计提比例跳升，同时 IV 暴涨推高合约市值 MV，使维持保证金非线性倍增击穿账户权益',
        '暴跌日交易所临时将手续费上调至本金的 50%',
        '线性 Put 的最大亏损在暴跌时变为无穷大',
        '期权到期时间自动缩短为负数',
      ],
      correctIndex: 0,
      optionFeedback: {
        1: '强平并非手续费所致，而是维持保证金（MM）公式随跌穿行权价与市值飙升剧烈膨胀。',
        2: '线性美元计价 Put 最大亏损封顶于 K，把账户提前踢出局的是维持保证金骤增。',
        3: '到期时间不会变为负数。',
      },
      intuitionExplanation:
        '裸卖空不能只看到期损益：中途暴跌叠加 IV 飙升会让空头市值与维持保证金（MV + 15%–20%×S）同时倍增，在账户等到反弹前就先被强制市价平仓。',
    },
    {
      id: 'q2-inverse-death-spiral',
      prompt:
        '对比“币本位反向 Put 裸卖空”与“USDC 线性 Put 裸卖空”，当标的价格暴跌 -50%（跌破 K/2）时，为何前者爆仓速度显著更快？',
      options: [
        '币本位反向期权每日收取 10 倍 Theta',
        '反向 Put 赔付币数按 (K−S)/S 呈双曲线加速上升（Mark 超过 1 枚币），同时充当保证金的抵押币美元价值也腰斩 -50%',
        '反向期权禁止盘中买入平仓',
        '线性期权在暴跌时自动转为买方头寸',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '两者 Theta 定价逻辑相同，差异源于结算币种造成的非对称放大。',
        2: '反向期权可以挂单平仓，但流动性枯竭时单张所需赔付币数与保证金暴增会瞬间耗尽抵押币。',
        3: '线性期权仅按美元线性结算，亏损封顶于 K，不会改变持仓方向。',
      },
      intuitionExplanation:
        '币本位裸卖 Put 构成双向挤兑：币价越跌，按 1/S 换算出的赔付币数激增（维持保证金切至 1.075×Mark），而作为抵押品的币本身按美元计也在大幅贬值。',
    },
    {
      id: 'q3-pm-myth',
      prompt:
        '根据 Deribit 官方规则，在组合保证金（Portfolio Margin, PM）模式下，关于纯买方期权组合的强平风险，哪项描述最准确？',
      options: [
        '只要账户仅持有买入的 Call 与 Put，无论如何利用浮盈加仓都不会被强平',
        '标准保证金（SM）下全款买权永不强平；但 PM 将买权市值计入 MarginBalance 允许加杠杆，横盘损耗触及 MM = 0.80×IM 同样会触发强平',
        'PM 模式下交易所提供 48 小时邮件补款宽限期',
        'PM 强平引擎仅平期权腿，绝不操作期货仓位',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: 'PM 允许将买权市值作为可借贷抵押物，若据此杠杆加仓，买权价值衰减会连带触发强平。',
        2: 'Deribit 无传统追保宽限期，通知邮件在强平持续满 20 秒后才发出。',
        3: '期权盘口缺流动性时，PM 强平引擎会直接在账户中新开期货或永续仓位对冲 Delta，并在强平结束后留在账户中。',
      },
      intuitionExplanation:
        '标准保证金下全款买权不提供杠杆信用额度，因此绝不强平；PM 将买权市值纳入信用池并把维持线收窄至 0.80×IM，杠杆开仓后时间损耗或波动率下跌均可触发强平。',
    },
    {
      id: 'q4-spx-am-soq',
      prompt:
        '周四美东收盘 SPX 报 5,020 点，某交易员留着周五早盘到期的 5,000 点裸卖 Put 过夜。根据 Cboe 2009–2024 年 61 个季度到期日统计，他忽略了哪项核心风险？',
      options: [
        '周五不开盘，期权自动顺延至下周一',
        '约 30% 的季度到期日中，周五早盘特别开盘报价 SOQ（SET）因成分股开盘集合竞价失衡而落在当日日内高低区间之外，可能导致意外实值爆亏',
        '周四收盘后交易所会将虚值 Put 转为 Call',
        'SPX 期权全部按周五收盘价交割，早盘波动无关紧要',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '第三周五正常按早盘集合竞价计算 SOQ 结算，不会顺延。',
        2: '合约类型不会自动转换。',
        3: '周度与月末合约采用 P.M. 结算，但传统第三周五月度/季度 SPX 合约实行 A.M. 早盘 SOQ 结算。',
      },
      intuitionExplanation:
        '传统第三周五 SPX 合约周四 4:15 p.m. 即停盘，最终结算价 SET 由周五早盘 500 只成分股各自首笔成交价合成，不对应全天任意现货瞬时价；近三成季度到期日 SET 跳出日内高低区间，裸空留过夜极易遭遇集合竞价穿仓。',
    },
  ],
};
