import type { LessonDefinition } from '../../../shell/types';
import { CalloutBox } from '../../../shell/ui/CalloutBox';
import { Sim01AssetClasses } from '../components/Sim01AssetClasses';

export const lesson01: LessonDefinition = {
  id: 'lesson-01-asset-classes',
  number: 1,
  shortTitle: '资产大类地图与回报之源',
  title: '第 1 课：资产大类地图——为什么股票长期跑赢债券，却随时可能腰斩？',
  tagline:
    '投资不是猜明天哪只股票涨停，而是先看清六大资产各自的脾气：谁负责长期抗通胀增长，谁负责危机防震，谁只是心理安慰。',
  estimatedMinutes: 14,
  coreTakeaway:
    '长期购买力取决于扣除通胀后的实际复利；现金账面不亏钱却慢性失血，股票长期回报最高但随时腰斩，国债与黄金提供不同维度的防震；2 年内刚需靠攒钱，30 年退休才真正靠配置与复利。',
  renderBody: () => (
    <>
      <section className="lesson-section">
        <h2>1. 先破除一个错觉：账面数字没少 ≠ 你的钱没贬值</h2>
        <p>
          假设你把 10 万元锁进抽屉，十年后拿出来依然是一沓厚厚的 10 万元纸币，一分钱也没少。
        </p>
        <p>
          但如果你走进超市就会发现，当年 10 块钱一碗的牛肉面已经涨到了 18 块——你的真实购买力悄悄缩水了近一半。
        </p>
        <p>
          在投资世界里，我们把账面看到的涨幅叫<strong>名义收益</strong>，把扣除物价上涨（通胀）后真正多出来的购买力叫<strong>实际收益</strong>。
        </p>
        <p>
          如果一笔钱躺在低息活期里跑不赢通胀，它看似“零风险”，实则在时间里确定性地慢性失血。
        </p>

        <div
          style={{
            padding: '0.62rem 0.88rem',
            borderRadius: 'var(--radius-sm)',
            background: 'var(--bg-subtle)',
            border: '1px solid var(--border-subtle)',
            fontSize: '0.82rem',
            color: 'var(--ink-secondary)',
            marginBottom: '1rem',
            lineHeight: 1.65,
          }}
        >
          <strong>10 秒看懂本课术语：</strong>
          <code>Beta（风险溢价）</code> 是承担市场涨跌换来的长期报酬（其中股票的 <code>ERP</code> 指买股票相对国债多赚的补偿）；
          <code>久期</code> 衡量中长期债券对利率涨跌的敏感度；
          <code>年化波动率</code> 衡量价格上下晃动幅度；
          <code>最大回撤</code> 指从最高点跌到最低谷的最惨亏损；
          <code>夏普比率</code> 则是“每多扛 1 份波动能多换多少超额收益”的性价比分数；
          <code>REITs</code> 指把收租商业地产打包上市分红的房地产信托基金。
        </div>
      </section>

      <section className="lesson-section">
        <h2>2. 钱是怎么赚来的？桥水的三段式拆解</h2>
        <p>
          普通人看股票和基金总觉得玄乎，其实任何资产组合的回报都可以拆成极其朴素的三个零件：
        </p>
        <p
          className="mono"
          style={{
            fontWeight: 700,
            background: 'var(--bg-code)',
            padding: '0.68rem 0.95rem',
            borderRadius: 'var(--radius-sm)',
            border: '1px solid var(--border-subtle)',
          }}
        >
          组合总回报 = 无风险现金利率 (Cash) + 承担风险的报酬 (Beta) + 选股择时零和博弈 (Alpha)
        </p>
        <div className="compare-grid">
          <div className="compare-card">
            <strong>① 无风险现金基准 (Cash)</strong>
            <p style={{ margin: '0.4rem 0 0', fontSize: '0.9rem' }}>
              央行短期国库券或货币基金的利息。它是所有投资的起跑线——只有超过它的部分，才算你承担风险真正赚到的钱。
            </p>
          </div>
          <div className="compare-card">
            <strong>② 市场系统性风险溢价 (Beta)</strong>
            <p style={{ margin: '0.4rem 0 0', fontSize: '0.9rem' }}>
              企业利润增长、借钱给国家的利息补偿。股票之所以长跑赢国债，正是因为它要求投资者忍受动辄腰斩的剧烈颠簸。
            </p>
          </div>
        </div>
        <p>
          至于第三块 <strong>Alpha（战胜市场的超额本事）</strong>，它是一个零和游戏——你多赚的一块钱，必然是市场里另一个对手亏掉的。
        </p>
        <p>
          因此，普通人长期积累财富的核心，不是整天在零和赌场里抢 Alpha，而是老老实实收割稳定存在的 <strong>Cash + Beta</strong>。
        </p>
      </section>

      <section className="lesson-section">
        <h2>3. 动手实验室：亲手调配六大资产，拯救“现金+投机”困局</h2>
        <p>
          下面这个模拟器基于全球百年历史统计参数。初始状态是一位典型焦虑新人：<strong>90% 现金 + 10% 加密投机</strong>。
        </p>
        <p>
          看着 90% 现金很安全？扣掉 3.2% 通胀后它几乎毫无真实增长，而剩下 10% 投机仓位却在暴跌时把整体回撤拖入险境。
        </p>
        <Sim01AssetClasses />
      </section>

      <section className="lesson-section">
        <h2>4. 真实历史对照：百年长跑阶梯与“目标决定期限”</h2>
        <CalloutBox kind="case" title="真实历史数据：1901–2022 年 23 国股债长跑与 2006–2022 轮动">
          <p>
            根据 Dimson-Marsh-Staunton（DMS）横跨 <strong>1901–2022 年</strong>、覆盖全球 <strong>23 个国家</strong> 的百年统计：
          </p>
          <p>
            100% 债券组合名义年化回报 <strong>4.7%</strong>；经典 60/40 股债组合 <strong>7.1%</strong>（最坏 5% 年份单年跌 -20.8%）。
          </p>
          <p>
            100% 股票组合名义年化 <strong>8.1%</strong>，但最坏 5% 年份单年跌 <strong>-21.8%</strong>，历史上更屡次腰斩逾 50%！
          </p>
          <p>
            但在 <strong>2006–2022 年</strong> 的年度资产轮动表里，没有任何一类资产连续稳居榜首——前年领跑的资产，后年完全可能垫底。
          </p>
          <p>
            而在更长跨度的美国市场（<strong>1926–2010 年</strong>），股市年化算术回报 <strong>10.8%</strong> 但波动率高达 <strong>18.9%</strong>；国债回报 <strong>5.2%</strong> 而波动率仅 <strong>3.4%</strong>；短期国库券为 <strong>3.6%</strong>。
          </p>
        </CalloutBox>

        <CalloutBox kind="intuition" title="买房首付 vs 退休养老：期限不同，主角完全相反">
          <p>
            在年化 4% 实际回报的假设下，先锋（Vanguard）计算过“自己攒本金”和“投资复利”在期末总钱里的占比：
          </p>
          <p>
            <strong>2 年短期目标</strong>：94% 靠自己存钱，仅 6% 靠投资；<strong>10 年中期目标</strong>：80% 靠存钱，20% 靠复利；<strong>30 年退休目标</strong>：51% 靠存钱，<strong>49% 靠复利</strong>！
          </p>
          <p>
            所以明年要用的首付千万别拿去满仓赌股票，先攒够现金；只有 10 年以上的长钱，才需要靠股债平衡去撬动复利雪球。
          </p>
        </CalloutBox>

        <CalloutBox kind="boundary" title="反例与常见陷阱：别把高股息和高收益债当成“安全债券”">
          <p>
            很多新手为了追求利息，用“高收益垃圾债”或“高股息个股”替代国债当防震垫。一旦遇到 2008 年或 2020 年级别的危机，高收益债会跟着大盘一起暴跌。
          </p>
          <p>
            同时，2022 年欧美高通胀暴力加息也证明：中长期国债和股票在恶性通胀冲击下可能罕见同步下跌，这时才需要黄金或抗通胀实物资产补位。
          </p>
        </CalloutBox>
      </section>
    </>
  ),
  rigorousBasis: [
    {
      title: '费雪实际收益率恒等式与购买力复利',
      kind: '数学定理/交易所硬规则',
      formula: '1 + r_nominal = (1 + r_real) × (1 + π)  ⇒  r_real = (1 + r_nominal) / (1 + π) − 1',
      summary:
        '名义收益只是账面货币记账单位的增长；投资者跨期真实消费能力完全取决于扣除通胀 π（以及税负费用）后的实际几何复利。',
      assumptions: '消费篮子价格指数 π 准确反映个人实际生活成本通胀率。',
      boundaries:
        '在恶性通胀或个人大额刚需（教育、医疗、核心城市房价）通胀显著高于官方 CPI 时，常规通胀率会低估现金购买力缩水速度。',
      citations: ['[Vanguard-Principles, p.4-5, p.22]'],
    },
    {
      title: '桥水组合收益三分解框架（Return = Cash + Beta + Alpha）',
      kind: '数学定理/算法定义',
      formula: 'R_portfolio = R_cash + Σ w_i · (R_beta,i − R_cash) + Alpha_zero_sum',
      summary:
        '任何投资组合回报严格拆解为无风险现金利率、承担系统性风险获得的 Beta 溢价，以及零和博弈的 Alpha。长期资产配置的核心是高效获取 Beta 而非赌博 Alpha。',
      assumptions: '存在可投资的短期无风险基准利率与低成本宽基 Beta 工具。',
      boundaries: '在短周期（1–3 年）内，Beta 溢价随时可能被剧烈负波动淹没，不能按年均期望线性外推。',
      citations: ['[Bridgewater-2012, L42-L54]'],
    },
    {
      title: '跨百年全球 23 国股债收益阶梯与 1926–2010 美股/国债波动特征',
      kind: '实证统计规律',
      summary:
        'DMS 1901–2022 全球数据显示债券 4.7%、60/40 平衡 7.1%、股票 8.1%；AQR 1926–2010 美国数据显示股市算术回报 10.8%（波动率 18.9%，超额夏普 0.35）vs 国债 5.2%（波动率 3.4%，超额夏普 0.47）。',
      assumptions: '历史长达百年但依然是特定现代资本主义与主权信用体系下的事后样本。',
      boundaries:
        '历史上极少数国家股市曾因战争或国有化清零；且 2006–2022 资产轮动表明没有任何单一资产在短周期内稳居第一。',
      citations: ['[Vanguard-Principles, p.14-15]', '[AQR-2012, p.2-4]'],
    },
    {
      title: '不同期限下“储蓄本金 vs 投资复利”贡献规律',
      kind: '实战经验法则',
      formula: 'W_T = Σ_{k=1..T} S · (1 + r_real)^{k − 0.5}  vs  总储蓄本金 = S · T',
      summary:
        '在 4% 实际回报下，2 年期期末财富 94% 来自储蓄、6% 来自复利；10 年期为 80% vs 20%；30 年期才达到 51% vs 49%。',
      assumptions: '每年坚持规律储蓄并再投资于正实际回报资产组合。',
      boundaries: '若在 2 年内刚需资金上强行配置高波动股票，一次 -40% 熊市即可直接击穿购房或应急计划。',
      citations: ['[Vanguard-Principles, p.5, p.10-12]'],
    },
  ],
  quizzes: [
    {
      id: 'q1-real-vs-nominal',
      prompt:
        '银行给你一款 1 年期绝对保本的理财产品，名义年利率 2.5%；但今年物价实际涨了 3.5%。一年后你账面钱变多了，你的真实购买力其实是？',
      options: [
        '赚了 2.5%，因为账面本金安全且多了利息',
        '亏了约 1% 的真实购买力——名义利息完全没跑赢通胀',
        '不赚不赔，因为保本产品零风险',
        '赚了 6.0%，因为利息和通胀叠加',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '账面数字多出 2.5%，但超市物价涨了 3.5%，你手里的钱能买到的东西反而变少了！',
        2: '“账面不亏”不等于“购买力不亏”。在持续通胀下，低息现金恰恰存在确定性的购买力缩水风险。',
        3: '通胀是侵蚀购买力的分母，应该扣减而非相加！精确算法是 (1+2.5%)/(1+3.5%) − 1 ≈ -0.97%。',
      },
      intuitionExplanation:
        '衡量钱有没有真正变多，永远要用扣掉通胀后的“实际收益”。2.5% 利息追不上 3.5% 物价涨幅，就等于每年安静损失约 1% 的购买力。',
    },
    {
      id: 'q2-short-horizon-goal',
      prompt:
        '小周攒了 30 万准备 18 个月后付婚房首付，他听说“股票百年长跑年化 8.1% 远胜国债和现金”，于是想把 30 万全仓买股票基金搏高收益。你最该怎么劝他？',
      options: [
        '支持他！8.1% 远高于现金，18 个月大概率能多赚好几万',
        '告诉他 2 年内目标 94% 靠本金储蓄而非投资复利，股票随时可能腰斩 -50%，18 个月刚需绝对不能用高波动股市赌博',
        '建议他全仓买加密货币，因为高波动能更快翻倍凑首付',
        '建议他买高收益垃圾债替代现金，既保本又高息',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '8.1% 是百年跨度平均值，而在 1–2 年短期里股票最差年份可以暴跌 -21.8% 甚至 -50%，交首付那天万一腰斩根本等不起反弹！',
        2: '加密资产历史回撤动辄 70%–85%，拿一年半后的刚需首付去赌更是极高风险的本金毁灭。',
        3: '高收益垃圾债并不保本！在经济衰退或信用危机时，它常与股票同步暴跌，绝非安全现金替代品。',
      },
      intuitionExplanation:
        '期限决定资产配置：2 年内刚需的成败几乎全靠老实攒钱和把现金放进安全短期工具；只有在 10 年以上的长钱上，股票的长期高回报才来得及熬过中途腰斩。',
    },
    {
      id: 'q3-cash-beta-alpha',
      prompt:
        '桥水把投资收益拆成 Return = Cash + Beta + Alpha。如果一位普通上班族没时间研究财报和K线，只定期买宽基股债指数基金，他主要赚的是哪两部分？',
      options: [
        '只赚了 Cash，跟把钱存银行没区别',
        '主要是 Cash（无风险基准利息）+ Beta（承担市场波动的系统性风险溢价），而主动逃避了零和博弈的 Alpha 赌场',
        '主要是 Alpha，因为买指数就一定战胜了别人',
        '既没有 Beta 也没有 Cash，全靠运气',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '银行活期只有接近 Cash 的收益，而股票和长期国债指数包含显著的 Beta 风险溢价。',
        2: '按定义，指数基金拿的是全市场平均回报 Beta，本身不追求战胜市场平均的 Alpha（虽然扣费后净回报反而往往赢过大多数主动追 Alpha 的人）。',
        3: '只要持有正规市场指数，你就稳定站在了全球企业增长和债券票息的 Beta 顺风车上，绝非纯靠运气。',
      },
      intuitionExplanation:
        '把投资拆成“基准利息 + 风险溢价 + 零和博弈”后，普通人的定位就无比清晰：稳稳拿住低成本的 Cash + Beta，不和华尔街量化机构在零和 Alpha 桌上硬碰硬。',
    },
    {
      id: 'q4-inflation-hedge-assets',
      prompt:
        '假如未来突然爆发像 1970 年代或 2022 年那样“超预期高通胀 + 央行急剧加息”的冲击，下面哪类资产最可能遭受重挫，需要搭配黄金等抗通胀资产对冲？',
      options: [
        '中长期固定利率国债（在通胀飙升和加息下债券价格直接承压）',
        '黄金（对法币购买力缩水最敏感的传统避险资产）',
        '短期货币基金（利率随央行加息快速上调）',
        '全部资产都会按同样幅度暴涨',
      ],
      correctIndex: 0,
      optionFeedback: {
        1: '黄金在恶性通胀与实际利率承压时期往往扮演对冲法币贬值的盾牌，是本课模拟器里抗通胀 β 最高的资产之一。',
        2: '短期国库券期限极短，利率可以很快跟着加息重置，不会像长期国债那样遭受剧烈久期跌幅。',
        3: '高通胀加息往往同时打击股票估值与长期债券价格，绝不是普涨格局。',
      },
      intuitionExplanation:
        '中长期国债擅长对付“经济衰退与通缩”，却天克“恶性通胀与暴力加息”；只有认清每种资产的天敌，把黄金等抗通胀资产适当拼进组合，才不会在单一冲击下全面失守。',
    },
  ],
};
