import type { LessonDefinition } from '../../../shell/types';
import { CalloutBox } from '../../../shell/ui/CalloutBox';
import { Fig10BehavioralIps } from '../components/Fig10BehavioralIps';

export const lesson10: LessonDefinition = {
  id: 'lesson-10-behavioral-ips',
  number: 10,
  shortTitle: '行为陷阱与个人 IPS 宪法',
  title: '第 10 课：行为损耗与个人投资政策说明书（IPS）',
  tagline:
    '熊市底部情绪清仓往往直接错失随后的核心反弹日；留足现金垫、匹配回撤承受力并用书面 IPS 锁死纪律，方能跨越周期。',
  estimatedMinutes: 17,
  visualMode: 'diagram',
  coreTakeaway:
    '市场最强反弹日高度集中于熊市剧烈震荡期，机械止损与恐慌离场极易引发严重踏空（如 2020 年 3 月踏空 23 个百分点）；提高储蓄率、配齐应急现金并以书面 IPS 锁定规则，是普通人最稳固的长期防线。',
  renderBody: () => (
    <>
      <section className="lesson-section">
        <h2>1. 行为损耗的底层机理：为什么反弹日总在最恐慌的隔壁？</h2>
        <p>
          许多投资者在牛市配置 90% 股票，满怀信心宣称长期持有，却在危机爆发、账户两月深跌叠加生活急用钱与负债压力时于谷底清仓。
        </p>
        <p>
          资产收益分布的波动聚集特征放大了这一代价：股市二十年五千余交易日中，涨幅最猛烈的单日极度集中于熊市底部剧烈震荡期，往往紧挨着最深的暴跌日。一旦被恐慌或止损踢出局，仅仅错过最好的 10 个交易日，便可能蒸发约 40% 的二十年终值。
        </p>
        <ul>
          <li>
            <strong>追涨杀跌的实证：</strong>2003–2022 年数据显示，主动股票基金净资金流与近期历史收益的相关性是指数基金的 <strong>2 倍以上</strong>——越涨越申购，越跌越赎回。
          </li>
          <li>
            <strong>宽基机械止损失效：</strong>Vanguard 对 1989–2023 年美股全市场检验跌破 5%、10% 与 20% 即清仓换现金的机械止损规则，结果无一例外大幅跑输坚定持有。
          </li>
        </ul>
      </section>

      <section className="lesson-section">
        <h2>2. 损耗与契约图解：行为缺口瀑布与个人 IPS 四支柱架构</h2>
        <p>
          以下两张图解先量化错过最佳反弹日与 2020 年恐慌清仓造成的手头回报缺口，再系统展开个人投资政策说明书（IPS）的事前四支柱约束蓝图。
        </p>

        <Fig10BehavioralIps />
      </section>

      <section className="lesson-section">
        <h2>3. 2020 年踏空实证与个人 IPS 四支柱框架</h2>
        <CalloutBox kind="case" title="2020 年 3–7 月实证：恐慌清仓踏空 23 个百分点与储蓄率主导效应">
          <p>
            <strong>2020 年 3 月</strong>疫情熔断期，Vanguard 追踪了 60/40 投资者的行为分叉：谷底清仓换现金者至当年 <strong>7 月底</strong>仍录得 <strong>-2%</strong> 亏损，而留在场内者已收获 <strong>+21%</strong> 正回报——四个月内一次恐慌退场即造成 <strong>23 个百分点</strong>的永久损耗。
          </p>
          <p>
            Vanguard 生命周期模型（VLCM）进一步证实了储蓄率的主导权重：以 55 岁提前退休为目标，若储蓄率仅 <strong>5%</strong>，成功率只有 <strong>3%–9%</strong>；将储蓄率提至 <strong>20%</strong>，成功率则跃升至 <strong>91%–94%</strong>。
          </p>
        </CalloutBox>

        <div className="compare-grid">
          <div className="compare-card">
            <h4 style={{ marginBottom: '0.4rem', color: 'var(--accent-primary)' }}>
              支柱 1：生活防波堤（Goals）
            </h4>
            <p style={{ fontSize: '0.88rem', marginBottom: 0 }}>
              先备足 6 个月以上应急现金、清偿高息消费债，以工作早期的人力资本与 18%–20%+ 储蓄率筑牢底盘。
            </p>
          </div>
          <div className="compare-card">
            <h4 style={{ marginBottom: '0.4rem', color: 'var(--accent-positive)' }}>
              支柱 2：仓位匹配承受力（Balance）
            </h4>
            <p style={{ fontSize: '0.88rem', marginBottom: 0 }}>
              若回撤逾 25% 即影响睡眠，应老实配置 40%–55% 股票平衡组合，切勿在牛市高估自身承受力。
            </p>
          </div>
          <div className="compare-card">
            <h4 style={{ marginBottom: '0.4rem', color: 'var(--accent-warning)' }}>
              支柱 3：锁死低成本底座（Cost）
            </h4>
            <p style={{ fontSize: '0.88rem', marginBottom: 0 }}>
              以全市场低费率宽基指数为核心，系统性削减管理费、换手滑点与无效交易税负。
            </p>
          </div>
          <div className="compare-card">
            <h4 style={{ marginBottom: '0.4rem', color: 'var(--accent-purple)' }}>
              支柱 4：书面规则约束（Discipline）
            </h4>
            <p style={{ fontSize: '0.88rem', marginBottom: 0 }}>
              在个人投资政策说明书（IPS）中写明年度或 ±5% 再平衡与退休动态护栏，禁止因短期新闻临时毁约。
            </p>
          </div>
        </div>

        <CalloutBox kind="boundary" title="终极边界：任何配置模型都替代不了现金流与纪律">
          <p>
            有效前沿、夏普算术、风险平价、多因子与动态提款各自拥有严格的成立前提与失效边界；唯有低费率、跨资产分散、高储蓄率与书面纪律能够稳定穿越不同宏观周期。不要指望靠某个精巧配比在极低储蓄下跨越周期，也不要在狂热与恐慌中撕毁清醒时立下的 IPS 契约。
          </p>
        </CalloutBox>
      </section>
    </>
  ),
  rigorousBasis: [
    {
      title: '机械止损失效实证与 2020 恐慌退场踏空（Behavioral Timing Drag）',
      kind: '实证统计规律',
      formula: '2020年3月–7月 60/40：坚守 (+21%) vs 恐慌换现金 (−2%) = −23 pp 行为损耗',
      summary:
        'Vanguard 检验 1989–2023 年 Russell 3000 指数执行 5%、10%、20% 机械止损策略，发现所有止损规则均系统性跑输长期持有；且 2003–2022 年主动基金资金流的追涨杀跌相关性是指数基金的 2 倍以上。',
      assumptions: '美股指数与多元平衡组合在剧烈危机后的历史复苏路径，市场最强反弹日与高波动期高度重合。',
      boundaries:
        '禁止机械止损的前提是持有广泛分散的全市场宽基组合（无永久归零风险）；对于高杠杆投机或单一基本面恶化个股，止损属不同性质的信用风控。',
      citations: ['[Vanguard-Principles, p.29]', '[Vanguard-Index-2024, p.8-11]'],
    },
    {
      title: 'VLCM 人力资本视角、储蓄率主导效应与 IPS 四支柱',
      kind: '实战经验法则',
      formula: '55岁早退矩阵：储蓄率 5% → 成功率 3%–9% | 储蓄率 20% → 成功率 91%–94%',
      summary:
        '在引入退休缺口厌恶折角（Shortfall Aversion）与短视损失厌恶（Myopic Loss Aversion）的生命周期确定性等价模型中，提高储蓄率对退休保障的贡献远超微调资产子类；通过 Goals / Balance / Cost / Discipline 四支柱书面 IPS 可有效对冲情绪化交易。',
      assumptions: '持续获得劳动收入的工薪与家庭储蓄投资者，具备建立紧急备用金与压降高息消费负债的条件。',
      boundaries:
        '若投资者当前处于高息债务压顶或毫无流动现金垫的状态，任何长期权益配置都可能因生活突发事件触发被动强制割肉；在进入投资市场前须先完成债务清理与应急储备。',
      citations: ['[Vanguard-Principles, p.3-30]', '[Vanguard-VLCM-2025, p.2-19]'],
    },
  ],
  quizzes: [
    {
      id: 'q1-2020-panic-sell',
      prompt: '2020 年 3–7 月疫情股灾中，在低点将 60/40 组合清仓换现金的投资者，相较原地持仓者结果如何？',
      options: [
        '成功躲过下跌并多赚 30%',
        '截至 7 月底仍录得 -2% 亏损，而留在 60/40 组合中的投资者收获 +21% 正回报，一进一出踏空 23 个百分点',
        '市场停牌三年，双方收益相同',
        '现金利率一夜飙升至 25%',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '几乎没人能准确预判底部，等待局势明朗再入场往往已错失大半反弹。',
        2: '市场在数月内迅速 V 型反弹，令离场者难以及时回补。',
        3: '2020 年美联储将利率降至近零，现金收益微薄。',
      },
      intuitionExplanation:
        '最强单日反弹高度集中于熊市底部震荡期，恐慌离场往往精准错失修复行情。',
    },
    {
      id: 'q2-stop-loss-myth',
      prompt: '基于 1989–2023 年美股全市场实证，对宽基指数基金执行“跌破 10% 即自动全部清仓”的机械止损规则，结果如何？',
      options: [
        '每年稳定跑赢长期持有 5% 以上',
        '5%、10%、20% 机械止损规则无一例外系统性大幅跑输坚定持有，反复在反弹前夜将投资者震出市场',
        '每次止损后都能保证以更低价格买回',
        '不产生任何交易摩擦或税负',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '实证中所有机械止损阈值均显著跑输 Buy-and-Hold。',
        2: '市场常在触及止损线后数日内强劲反弹，迫使投资者高价追回或长期踏空。',
        3: '反复在阈值附近清仓回补会累积佣金、滑点与资本利得税。',
      },
      intuitionExplanation:
        '对个股止损用于防范永久归零，但对全市场宽基指数设机械止损只会把投资者固定在低点卖出、高点追回的劣势循环里。',
    },
    {
      id: 'q3-vlcm-savings-dominance',
      prompt: '根据 Vanguard 生命周期模型（VLCM）对 55 岁提前退休目标的测算，哪项行动对达成目标最具决定性？',
      options: [
        '维持 5% 储蓄率，把精力花在押注下一年的热门因子',
        '将储蓄率由 5% 提高至 18%–20%（成功率由 3%–9% 跃升至 91%–94%），远胜在资产子类间微调',
        '每周根据新闻在股票与黄金间全仓轮动',
        '借高息杠杆 10 倍冲刺一年',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '本金储蓄过低时，单靠微调配置难以扭转个位数成功率。',
        2: '高频择时轮动徒增滑点、税耗与踏空损失。',
        3: '高息杠杆不仅侵蚀期望收益，一次常规回撤即可触发爆仓。',
      },
      intuitionExplanation:
        '本金投入规模决定退休目标的成败底座，将储蓄率由 5% 提至 20% 带来的成功率跃升远超任何资产子类微调。',
    },
    {
      id: 'q4-ips-purpose',
      prompt: '为何要在市场平静期预先写好一份书面的《个人投资政策说明书（IPS）》？',
      options: [
        '满足证券交易所的日常监管考核',
        '市场剧烈涨跌时情绪极易主导决策，书面 IPS 是头脑冷静时为未来极端波动预设的行动契约',
        '签署 IPS 后股市便不再下跌',
        'IPS 规定每当基金连跌三月必须立刻切换热门品种',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '个人撰写 IPS 旨在约束自身行为，非监管强制要求。',
        2: 'IPS 无法消除市场熊市，但能防止在底部做出破坏性清仓。',
        3: 'IPS 恰恰用于禁止因短期净值波动而临阵追涨杀跌。',
      },
      intuitionExplanation:
        '事前白纸黑字写明目标仓位、再平衡阈值与提款护栏，能最大程度阻断暴涨贪婪与暴跌恐慌下的情绪化交易。',
    },
  ],
};
