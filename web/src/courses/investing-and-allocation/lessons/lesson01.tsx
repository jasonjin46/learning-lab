import type { LessonDefinition } from '../../../shell/types';
import { CalloutBox } from '../../../shell/ui/CalloutBox';
import { Fig01AssetClasses } from '../components/Fig01AssetClasses';

export const lesson01: LessonDefinition = {
  id: 'lesson-01-asset-classes',
  number: 1,
  shortTitle: '资产大类地图与回报之源',
  title: '第 1 课：资产大类地图——为何股票长期跑赢债券，却随时腰斩？',
  tagline:
    '资产配置的起点不是预测短期涨跌，而是辨明六大资产的收益来源与风险特征：谁驱动长期实际增长，谁承担危机防震。',
  estimatedMinutes: 14,
  visualMode: 'diagram',
  coreTakeaway:
    '长期购买力取决于扣除通胀后的实际复利；低息现金账面无损却持续缩水，股票长期回报最高但面临深度回撤，国债与黄金分别应对衰退与通胀冲击；投资期限决定储蓄与复利的主次。',
  renderBody: () => (
    <>
      <section className="lesson-section">
        <h2>1. 名义收益与实际收益：账面保本不等于购买力保值</h2>
        <p>
          若将 10 万元存入低息活期账户十年，账面余额虽分文未少，但若同期物价累计上涨，这笔钱能兑换的商品与服务已显著缩水。账面货币的增幅称为<strong>名义收益</strong>，扣除通胀后真正新增的购买力才是<strong>实际收益</strong>。
        </p>
        <p>
          长期跑输通胀的现金资产表面零波动，实质上在时间维度承受确定性的购买力损耗。投资组合的评估必须以扣除通胀、费用与税负后的实际复利为准绳。
        </p>
      </section>

      <section className="lesson-section">
        <h2>2. 回报的三段式来源：Cash + Beta + Alpha</h2>
        <p>
          桥水基金将任何投资组合的回报严格拆解为三项来源：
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
          组合总回报 = 无风险现金利率 (Cash) + 系统性风险溢价 (Beta) + 零和博弈超额 (Alpha)
        </p>
        <div className="compare-grid">
          <div className="compare-card">
            <strong>① 无风险现金基准 (Cash)</strong>
            <p style={{ margin: '0.4rem 0 0', fontSize: '0.9rem' }}>
              短期国库券或货币基金提供的基准利息，是所有风险资产定价的起跑线；唯有超出基准的部分才属于风险补偿。
            </p>
          </div>
          <div className="compare-card">
            <strong>② 市场系统性风险溢价 (Beta)</strong>
            <p style={{ margin: '0.4rem 0 0', fontSize: '0.9rem' }}>
              承担市场波动换取的长期报酬——例如股票相对国债的股权风险溢价（ERP），或商业地产信托基金（REITs）与债券的久期补偿。
            </p>
          </div>
        </div>
        <p>
          第三项 <strong>Alpha</strong> 代表试图通过选股或择时战胜市场平均的收益，在扣费前严格属于零和博弈——一方多赚的每一元必然对应另一方的同等落后。普通投资者积累财富的核心，是以低成本稳定获取正期望的 <strong>Cash + Beta</strong>，而非在零和牌桌中追逐 Alpha。
        </p>
      </section>

      <section className="lesson-section">
        <h2>3. 实证图解：百年实际回报与回撤阶梯、持有期限收敛漏斗</h2>
        <p>
          以下两张图解先对比大类资产扣除通胀后的长期实际回报与极端回撤，再刻画股票滚动年化回报如何随持有期限拉长从宽幅震荡逐步收敛。
        </p>
        <Fig01AssetClasses />
      </section>

      <section className="lesson-section">
        <h2>4. 百年收益阶梯、投资期限与防震边界</h2>
        <CalloutBox kind="case" title="历史基准：1901–2022 全球 23 国长跑与 1926–2010 美国波动特征">
          <p>
            Dimson-Marsh-Staunton（DMS）覆盖 <strong>1901–2022 年</strong>、全球 <strong>23 个国家</strong>的百年统计显示：100% 债券名义年化 <strong>4.7%</strong>；60/40 股债组合 <strong>7.1%</strong>（最差 5% 年份单年跌 -20.8%）；100% 股票 <strong>8.1%</strong>，但最差 5% 年份单年跌 <strong>-21.8%</strong>，且历史上多次遭遇逾 50% 回撤。在 <strong>2006–2022 年</strong>年度轮动中，没有任何单一资产持续领跑。
          </p>
          <p>
            美国 <strong>1926–2010 年</strong>数据同样揭示高收益伴随高波动的代价：股市年化算术回报 <strong>10.8%</strong>、年化波动率 <strong>18.9%</strong>；国债回报 <strong>5.2%</strong>、波动率仅 <strong>3.4%</strong>；短期国库券为 <strong>3.6%</strong>。
          </p>
        </CalloutBox>

        <CalloutBox kind="intuition" title="目标期限决定主角：短期靠储蓄，长期靠复利">
          <p>
            在年化 4% 实际回报假设下，Vanguard 测算了储蓄本金与投资复利在期末财富中的占比：<strong>2 年目标</strong> 94% 来自储蓄、仅 6% 来自复利；<strong>10 年目标</strong>为 80% vs 20%；直至 <strong>30 年退休目标</strong>，复利占比才升至 <strong>49%</strong>（储蓄 51%）。
          </p>
          <p>
            因此一两年内的买房首付须以安全现金工具承接；只有十年以上的长期资金，才能依托股债配置承受波动并兑现复利。
          </p>
        </CalloutBox>

        <CalloutBox kind="boundary" title="防震边界：高收益债与单一国债的失效场景">
          <p>
            切忌用高收益垃圾债或高股息个股替代主权国债充当防震垫——在 2008 年与 2020 年信用危机中，二者均随股市同步重挫。同时，2022 年高通胀加息周期表明，通胀失控时中长期国债会与股票同步下跌，此时需靠黄金或抗通胀资产补位。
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
      formula: 'W_T = Σ_{k=1..T} S · (1 + r_real)^k  vs  总储蓄本金 = S · T',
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
        '一款 1 年期保本理财提供 2.5% 名义年利率，同年物价上涨 3.5%。一年到期后，你的真实购买力如何变化？',
      options: [
        '净增 2.5%，因本金安全且获得利息',
        '损失约 1% 的真实购买力——名义利息未能跑赢通胀',
        '不赚不赔，因保本产品零风险',
        '净增 6.0%，因利息与通胀叠加',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '账面资金增加 2.5%，但物价上涨 3.5%，实际能购买的商品反而减少。',
        2: '账面保本不等于购买力保值，低息现金在持续通胀下存在确定性购买力缩水。',
        3: '通胀位于折算分母而非相加，精确实际回报为 (1+2.5%)/(1+3.5%) − 1 ≈ -0.97%。',
      },
      intuitionExplanation:
        '衡量真实财富增减必须扣除通胀。2.5% 的名义收益落后于 3.5% 的物价涨幅，相当于一年损失近 1% 的购买力。',
    },
    {
      id: 'q2-short-horizon-goal',
      prompt:
        '小周计划 18 个月后支付 30 万元购房首付，听说股票百年年化回报 8.1% 远胜现金，打算全仓买入股票基金。最合理的建议是？',
      options: [
        '支持全仓买入，8.1% 远高于现金，18 个月大概率多赚数万元',
        '2 年内目标 94% 依赖本金储蓄而非复利，股票短期随时可能腰斩，18 个月刚需不应配置高波动权益资产',
        '改买加密货币以更快翻倍凑齐首付',
        '改买高收益垃圾债替代现金，兼具保本与高息',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '8.1% 是百年跨度均值；1–2 年内股市可能暴跌 -21.8% 甚至 -50%，届时根本等不到反弹。',
        2: '加密资产历史回撤常达 70%–85%，与短期刚需完全错配。',
        3: '高收益垃圾债在经济衰退或信用危机时常随股市同步下跌，并非安全现金替代品。',
      },
      intuitionExplanation:
        '期限决定资产工具：2 年内刚需资金的成败取决于储蓄与本金安全，只有 10 年以上的长期资金才适合借股票承受波动、换取复利。',
    },
    {
      id: 'q3-cash-beta-alpha',
      prompt:
        '按桥水的 Return = Cash + Beta + Alpha 分解，普通上班族定期买入宽基股债指数基金，主要赚取哪两部分？',
      options: [
        '仅赚取 Cash，与活期存款无异',
        '主要是 Cash（无风险基准）与 Beta（市场系统性风险溢价），主动避开了零和博弈的 Alpha',
        '主要是 Alpha，买指数必然战胜对手',
        '既无 Beta 也无 Cash，纯粹靠运气',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '活期存款接近 Cash，而股债宽基指数额外包含长期正向的 Beta 风险溢价。',
        2: '指数基金获取全市场平均 Beta，不追逐零和 Alpha，但凭低成本往往跑赢多数主动追 Alpha 的基金。',
        3: '宽基指数锚定企业盈利增长与债券票息的系统性风险补偿，并非纯靠运气。',
      },
      intuitionExplanation:
        '将收益拆清后定位便十分明确：普通人无需在零和 Alpha 博弈中耗费成本，以低费率稳定获取 Cash + Beta 即可。',
    },
    {
      id: 'q4-inflation-hedge-assets',
      prompt:
        '若突然遭遇类似 1970 年代或 2022 年的超预期高通胀与央行快速加息，哪类资产最可能显著承压、需要黄金等抗通胀资产补位？',
      options: [
        '中长期固定利率国债（通胀飙升与加息直接压低长期债价）',
        '黄金（对法币购买力缩水较敏感的传统抗通胀资产）',
        '短期货币基金（利率随加息快速重定价上行）',
        '所有资产同步大幅上涨',
      ],
      correctIndex: 0,
      optionFeedback: {
        1: '黄金在通胀超预期与实际利率承压阶段常发挥对冲法币贬值的作用。',
        2: '短期国库券久期极短，收益率随加息迅速上调，不会遭受长期国债式的市值重挫。',
        3: '高通胀加息往往同时压制股票估值与长债价格，并非普涨格局。',
      },
      intuitionExplanation:
        '中长期国债擅长对冲通缩衰退，却在恶性通胀与急剧加息下承压；组合需纳入抗通胀维度以应对不同宏观冲击。',
    },
  ],
};
