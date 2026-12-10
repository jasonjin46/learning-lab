import type { LessonDefinition } from '../../../shell/types';
import { CalloutBox } from '../../../shell/ui/CalloutBox';
import { Sim10BehavioralIps } from '../components/Sim10BehavioralIps';

export const lesson10: LessonDefinition = {
  id: 'lesson-10-behavioral-ips',
  number: 10,
  shortTitle: '行为陷阱与个人 IPS 宪法',
  title: '第 10 课：最大的敌人不是华尔街，而是镜子里的自己——锻造个人 IPS 宪法',
  tagline:
    '就算你精通前面九课的所有公式，只要在一次大熊市里情绪崩溃清仓、错过随后的十个反弹日，二十年的复利积累就会瞬间腰斩。',
  estimatedMinutes: 17,
  coreTakeaway:
    '市场最强反弹日极度集中于熊市底部剧烈波动期，机械止损与恐慌清仓极易令人踏空反弹（如 2020 年 3 月踏空 23 个百分点）；对于普通人，提高储蓄率、留足应急现金垫、使组合风险匹配真实回撤承受力，并用书面《个人投资政策说明书（IPS）》锁死规则，才是长期胜出的终极护城河。',
  renderBody: () => (
    <>
      <section className="lesson-section">
        <h2>1. 为什么最懂道理的人，实战还是经常亏钱？</h2>
        <p>
          想象一下这个情景：你在网上看了许多理财课，满怀信心选了 90% 股票组合，心里想着“长期持有十年”。
        </p>
        <p>
          结果第三年遇上金融危机，账户两个月暴跌 35%，新闻天天喊经济末日，偏偏家里刚好有笔急用钱，信用卡还有欠款要还——你终于在绝望最低点一键清仓。
        </p>
        <p>
          更残酷的数学真相是：股市 20 年五千多个交易日里，最猛烈的暴涨日往往就藏在最绝望暴跌的隔壁几天！一旦被踢出局，错过最好的 10 天就能蒸发掉约 40% 的二十年终值。
        </p>
        <ul>
          <li>
            <strong>追涨杀跌的证据：</strong>2003–2022 年数据显示，主动股票基金净资金流与过去近期收益的相关性是指数基金的 <strong>2 倍以上</strong>——越涨越往里冲，越跌越往外逃。
          </li>
          <li>
            <strong>机械止损的破产：</strong>Vanguard 对 1989–2023 年美股全市场执行“跌破 5%、10% 或 20% 就清仓换现金”的止损测试，结果无一例外全部大幅跑输坚定持有。
          </li>
        </ul>

        <div
          style={{
            padding: '0.62rem 0.88rem',
            borderRadius: 'var(--radius-sm)',
            background: 'var(--bg-subtle)',
            border: '1px solid var(--border-subtle)',
            fontSize: '0.82rem',
            color: 'var(--ink-secondary)',
            marginTop: '0.75rem',
            lineHeight: 1.65,
          }}
        >
          <strong>10 秒看懂本课术语：</strong>
          <code>IPS（个人投资政策说明书）</code> 是在头脑清醒时写给自己的书面行为宪法；
          <code>机械止损</code> 指跌破固定百分比就自动清仓卖出（宽基指数设止损极易卖在谷底）；
          <code>人力资本</code> 指你未来几十年继续工作赚工资的稳定现金流潜力；
          <code>VLCM</code> 是先锋生命周期投资模型（用来测算储蓄率与退休目标达成率）。
        </div>
      </section>

      <section className="lesson-section">
        <h2>2. 动手实验：给你的账户做一次“防崩溃 IPS 压力测试”</h2>
        <p>
          <strong>IPS（个人投资政策说明书）</strong> 就是你在头脑清醒的平静期写给自己的一部“投资宪法”。
        </p>
        <p>
          请在下面先看右边柱状图里「错过最好 N 天」有多致命，再逐一修复四大防线（或点「一键体验完整 IPS 堡垒」）让「IPS 综合韧性评分」达成 ≥ 90 通关！
        </p>

        <Sim10BehavioralIps />
      </section>

      <section className="lesson-section">
        <h2>3. 真实翻车现场与普通人的“个人 IPS 四步宪法”</h2>
        <CalloutBox kind="case" title="2020 年 3 月新冠股灾：一进一出踏空 23 个百分点">
          <p>
            <strong>2020 年 3 月</strong> 疫情冲击引发全球股市熔断暴跌。Vanguard 统计了当时两种截然不同的真实投资行为：
          </p>
          <p>
            谷底清仓换现金的投资者，到当年 <strong>7 月底</strong> 依然录得 <strong>-2% 亏损</strong>；而原地不动留在 60/40 组合里的投资者，同期不仅收复失地，还拿到了 <strong>+21% 正回报</strong>！
          </p>
          <p>
            短短四个月，恐慌退场一次就永久白丢了整整 <strong>23 个百分点</strong>。
          </p>
          <p>
            更长期的生命周期模型（VLCM）测算还显示：提前 55 岁退休若储蓄率只有 <strong>5%</strong>，成功率仅 <strong>3%–9%</strong>；把储蓄率拉到 <strong>20%</strong>，成功率直接飙升至 <strong>91%–94%</strong>！
          </p>
        </CalloutBox>

        <div className="compare-grid">
          <div className="compare-card">
            <h4 style={{ marginBottom: '0.4rem', color: 'var(--accent-primary)' }}>
              第 1 步：先筑生活防波堤（Goals）
            </h4>
            <p style={{ fontSize: '0.88rem', marginBottom: 0 }}>
              写死 6 个月以上应急现金垫、先还清高息消费贷，用工作早期的人力资本（未来打工赚工资的能力）和 18%–20%+ 储蓄率筑牢底盘。
            </p>
          </div>
          <div className="compare-card">
            <h4 style={{ marginBottom: '0.4rem', color: 'var(--accent-positive)' }}>
              第 2 步：诚实匹配仓位（Balance）
            </h4>
            <p style={{ fontSize: '0.88rem', marginBottom: 0 }}>
              如果账户跌超过 25% 就会整夜失眠，就老实配 40%–55% 股票平衡组合，绝不要在牛市里硬撑 95% 股票。
            </p>
          </div>
          <div className="compare-card">
            <h4 style={{ marginBottom: '0.4rem', color: 'var(--accent-warning)' }}>
              第 3 步：锁死低成本工具（Cost）
            </h4>
            <p style={{ fontSize: '0.88rem', marginBottom: 0 }}>
              全市场宽基低费指数为核心，省掉高费率、高换手与无效择时交易税。
            </p>
          </div>
          <div className="compare-card">
            <h4 style={{ marginBottom: '0.4rem', color: 'var(--accent-purple)' }}>
              第 4 步：白纸黑字立铁律（Discipline）
            </h4>
            <p style={{ fontSize: '0.88rem', marginBottom: 0 }}>
              写明“只在每年固定日期或偏离 ±5% 时再平衡”“退休开启 +5%/-2.5% 动态护栏”，禁止看一条财经弹窗就临阵改计划。
            </p>
          </div>
        </div>

        <CalloutBox kind="boundary" title="全课终极边界：任何配置模型都替代不了现金流与纪律">
          <p>
            走到第 10 课，你已经掌握了马科维茨有效前沿、夏普算术、风险平价、多因子与动态提款护栏。但请永远记住：<strong>所有数学模型都有失效前提，唯独低费率、分散配置、高储蓄率与守纪律跨周期有效。</strong>
          </p>
          <p>
            不要指望靠某一个“神奇配比”在低储蓄下暴富，也不要在狂热与恐慌中撕毁你亲手签下的 IPS 宪法——长期投资最浪漫的胜利，就是安稳睡好每一个晚上，让时间和复利为你工作。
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
      prompt: '在 2020 年 3–7 月新冠疫情股灾中，许多把 60/40 组合在低点清仓换成现金、准备“等局势明朗再买回”的投资者，最终结局如何？',
      options: [
        '成功躲过全部亏损并多赚了 30%',
        '到 7 月底依然亏损 -2%，而原地不动留在 60/40 组合里的投资者却拿到了 +21% 回报，一进一出踏空 23 个百分点',
        '因为全市场停牌了三年，谁也没买到',
        '现金利率一夜涨到了 25%',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '几乎没人能精准猜中市场哪天是绝对谷底，等“新闻变好”再买时大涨早就走完大半。',
        2: '市场迅速在几个月内完成了 V 型强力反弹，正因为速度太快才让观望者根本来不及上车。',
        3: '2020 年美联储反而把利率降到了接近 0%，现金几乎毫无利息收入。',
      },
      intuitionExplanation:
        '股市最好的几个单日大涨总是像惊雷一样在乌云最黑的熊市底部劈下来——你躲进现金防空洞里等太阳完全晒干地面再出来，早就错过了最肥沃的春雨。',
    },
    {
      id: 'q2-stop-loss-myth',
      prompt: '一位朋友说：“我买宽基指数基金也很稳，我设了跌 10% 就自动全部止损卖出，绝对安全！”基于 1989–2023 年美股实证，这套规则的真实结果是？',
      options: [
        '每年都能跑赢一直拿住不动的人 5% 以上',
        '5%、10%、20% 机械止损规则无一例外地系统性大幅跑输坚定持有，总是在反弹前夜把你踢出市场',
        '每次触发止损后都能保证以更低的价格瞬间买回来',
        '完全不会产生任何交易成本或税负',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '恰恰相反，实证中止损规则全部显著跑输持有不动（Buy-and-Hold）。',
        2: '市场经常在暴跌 10% 触发你的止损单后几天内暴力反弹，迫使你只能用更高的价格追回去或一直踏空。',
        3: '频繁在阈值附近触发清仓与回补只会白白增加手续费和税单。',
      },
      intuitionExplanation:
        '对个股设止损或许能防公司倒闭归零，但对整个国家或全球宽基指数设机械止损，等于给自己装了一个“专门在市场最便宜时强制清仓、等涨贵了再买”的反向自动机器。',
    },
    {
      id: 'q3-vlcm-savings-dominance',
      prompt: '根据 Vanguard 生命周期模型（VLCM）对 55 岁提前退休目标的测算，哪项行动最能决定普通人能不能顺利达成退休目标？',
      options: [
        '保持 5% 低储蓄率，把时间全花在研究哪个小众因子明年涨得最多',
        '把储蓄率从 5% 提高到 18%–20%（成功率从 3%–9% 飙升至 91%–94%），远胜在资产子类里斤斤计较',
        '每周根据新闻标题把 100% 仓位在股票和黄金之间来回满仓切换',
        '借高利贷 10 倍加杠杆冲刺一年',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '如果本金池子里几乎不存钱，再精妙的资产配置模型也只是巧妇难为无米之炊（成功率仅个位数）。',
        2: '高频择时轮动只会制造滑点、税耗与踏空损失。',
        3: '高利贷杠杆不仅利息远超投资期望，一次回撤就会直接爆仓清零。',
      },
      intuitionExplanation:
        '储蓄率是火箭燃料，资产配置是火箭气动外形：燃料只有 5% 时，外形捏得再流线型也飞不出大气层；把储蓄率加到 20%，稳稳妥妥就能冲进安全轨道。',
    },
    {
      id: 'q4-ips-purpose',
      prompt: '为什么在市场风平浪静的时候，要专门花时间写一份书面的《个人投资政策说明书（IPS）》？',
      options: [
        '为了应付证券交易所每天的强制考试',
        '因为人在暴涨贪婪和暴跌恐慌时智商会被肾上腺素接管，书面 IPS 相当于清醒时的自己为恐慌时的自己立下的“行为刹车宪法”',
        '写了 IPS 以后股市就绝对不会再跌了',
        'IPS 规定每当基金连跌三个月就必须立刻换掉重仓热门股',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '个人投资者写 IPS 完全是为了保护自己的血汗钱，并非监管强制要求。',
        2: '市场依然会有熊市和腰斩，IPS 不能控制市场，但能控制你在暴跌时不做出自杀式的清仓动作。',
        3: '恰恰相反，IPS 专门禁止因为短期业绩波动就临阵追涨杀跌！',
      },
      intuitionExplanation:
        '就像奥德修斯让水手提前把自己绑在桅杆上、免得听见海妖歌声跳海一样：IPS 就是你趁现在头脑冷静，提前把未来的自己绑在理性桅杆上的那根绳子。',
    },
  ],
};
