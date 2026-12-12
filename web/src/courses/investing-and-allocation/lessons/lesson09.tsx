import type { LessonDefinition } from '../../../shell/types';
import { CalloutBox } from '../../../shell/ui/CalloutBox';
import { Sim09SequenceWithdrawal } from '../components/Sim09SequenceWithdrawal';

export const lesson09: LessonDefinition = {
  id: 'lesson-09-sequence-and-withdrawal',
  number: 9,
  shortTitle: '退休提取与回报顺序风险',
  title: '第 9 课：退休提取与回报顺序风险——4% 法则边界与动态护栏',
  tagline:
    '累积期涨跌顺序不影响最终乘积；一旦进入退休提款，乘法交换律失效，开局头几年的大熊市足以不可逆地击穿复利基数。',
  estimatedMinutes: 19,
  visualMode: 'interactive',
  coreTakeaway:
    '持续现金流抽出使资产演化变为 P_{t+1} = (P_t − W_t)(1 + r_t)，破坏乘法交换律；面对超长退休期或高估值低利率起点，刚性通胀提款风险显著上升，引入温和动态消费护栏（+5% / -2.5%）即可大幅提升生存率。',
  renderBody: () => (
    <>
      <section className="lesson-section">
        <h2>1. 提款期为何破坏乘法交换律？回报顺序风险</h2>
        <p>
          若 100 万元期间零存取，“先跌 50% 再涨 100%”与“先涨 100% 再跌 50%”终值完全一致，均回到 100 万元——累积期遵循乘法交换律，涨跌顺序本身不改变最终乘积。
        </p>
        <p>
          但一旦退休并按年抽出固定生活费 <code>W_t</code>，演化方程变为 <code>P_(t+1) = (P_t − W_t)(1 + r_t)</code>，交换律随即失效。举例而言，每年固定取出 5 万元：若首年暴跌 30% 缩至 70 万元再取走 5 万元，本金基数已永久折损至 65 万元；即便次年大涨翻倍也仅余 130 万元，远不及先涨后跌的轨道。
        </p>
        <p>
          这就是<strong>回报顺序风险（Sequence-of-Returns Risk）</strong>——决定退休资金池能否撑过 30–40 年的关键，往往不是全周期平均回报，而是退休头 1–5 年的行情走势。注：业界熟知的“4% 法则”源于 Bengen (1994) 与 Trinity Study (1998) 对 20 世纪美国 30 年退休期的测算，因该外部原论文受付费墙拦截未落盘精读（详见 <code>MISSING_SOURCES.md</code>），本课严谨数值与模拟器均锚定已通读的 Vanguard 2018/2020/2025 退休报告。
        </p>
      </section>

      <section className="lesson-section">
        <h2>2. 互动模拟：回报顺序逆转与动态护栏救援</h2>
        <p>
          对比涨跌顺序相反的两条路径及 1973/1974 历史分叉，调节初始提取率、股债比例与动态消费护栏。
        </p>

        <Sim09SequenceWithdrawal />
      </section>

      <section className="lesson-section">
        <h2>3. 1973 vs 1974 历史分叉与动态护栏边界</h2>
        <CalloutBox kind="case" title="历史分叉：相差一年退休，第 23 年破产 vs 留下 25% 遗产">
          <p>
            Vanguard 对比了两位同样持有 <strong>$500,000</strong>、50/50 股债配置、初始按通胀提取 5%（$25,000）的美国退休者：<strong>1973 年退休者</strong> 35 年实际年化回报 <strong>5.23%</strong>，略高于 <strong>1974 年退休者</strong>的 <strong>5.10%</strong>。
          </p>
          <p>
            但 1973 年退休者开局撞上 1973–1974 滞胀熊市，在 <strong>第 23 年资金归零</strong>；晚一年于低谷起步的 1974 年退休者，35 年后仍留存约 <strong>25% 遗产（约 $125,000 实际购买力）</strong>。
          </p>
        </CalloutBox>

        <div className="compare-grid">
          <div className="compare-card">
            <h4 style={{ marginBottom: '0.4rem', color: 'var(--accent-danger)' }}>
              刚性固定金额 + 通胀
            </h4>
            <p style={{ fontSize: '0.88rem', marginBottom: 0 }}>
              Vanguard 35 年 5% 提款模拟成功率仅 <strong>64%</strong>；在 1926 年以来六大衰退熊市起点上，破产率高达 <strong>81%</strong>。
            </p>
          </div>
          <div className="compare-card">
            <h4 style={{ marginBottom: '0.4rem', color: 'var(--accent-positive)' }}>
              动态消费护栏（+5% / -2.5%）
            </h4>
            <p style={{ fontSize: '0.88rem', marginBottom: 0 }}>
              熊市仅允许微调生活费 -2% 至 -2.5%、牛市封顶 +5%，35 年成功率跃升至 <strong>91%</strong>，历史熊市队列耗尽率降至 <strong>0%</strong>。
            </p>
          </div>
          <div className="compare-card">
            <h4 style={{ marginBottom: '0.4rem', color: 'var(--accent-warning)' }}>
              警惕“只吃息不卖本”误区
            </h4>
            <p style={{ fontSize: '0.88rem', marginBottom: 0 }}>
              重仓高股息个股造成行业集中，高收益垃圾债在危机中随股市同跌；应依托多元总回报组合定期提取。
            </p>
          </div>
        </div>

        <CalloutBox kind="boundary" title="4% 法则边界：提前退休周期与下行弹性杠杆">
          <p>
            “4% 法则”对应 20 世纪美国 30 年退休样本，并非普适常数。面对 45–55 岁提前退休（FIRE）的 <strong>40–50 年</strong>长周期，或低债息、高估值叠加早年通胀起点，刚性提款同样可能耗尽资金。Vanguard 敏感度分析显示，仅将下行消费弹性由 -1% 放宽至 -2%，退休成功率即可跃升 <strong>+12%</strong>。
          </p>
        </CalloutBox>
      </section>
    </>
  ),
  rigorousBasis: [
    {
      title: '提款期非交换现金流方程与回报顺序风险（Sequence Risk）',
      kind: '数学定理/交易所硬规则',
      formula: 'P_{t+1} = (P_t − W_t)(1 + r_t) | 同样集合 {r_1, …, r_T} 逆序排列后 P_T 截然不同',
      summary:
        '当每年抽离绝对生活费 W_t 时，早年负收益 r_1 < 0 与固定提款叠加会不可逆地缩减未来复利基数 P_t，破坏累积期的乘法交换律。',
      assumptions: '持续定期从投资组合中净提取现金流用于退休消费。',
      boundaries:
        '若退休者拥有足额覆盖基本生活开支的终身社保/年金或零弹性之外的兼职收入，刚性提款比例下降，顺序风险随之钝化。',
      citations: ['[Vanguard-BearRetire-2020, p.2-4]'],
    },
    {
      title: 'VCMM 前瞻成功率与 1926+ 历史熊市动态护栏实证',
      kind: '实证统计规律',
      formula:
        '35年 50/50 5% 初始提款：Dollar+Inflation 成功率 64% vs Dynamic (+5%/-2.5%) 成功率 91%\n1926+ 衰退熊市队列：固定 5% 耗尽率 81%（全覆盖）→ 动态护栏 (+5%/-2%) 耗尽率 0%',
      summary:
        'Vanguard (2018, 2020) 验证了动态上下限护栏能在几乎不减少终身总消费（35 年总消费 $586k vs $583k）的前提下把大熊市耗尽率压到 0%，且期末遗赠中位数从 9% ($44k) 提升至 38% ($191k)；在 85% 成功率下安全初始提款率可由 4.2% 提至 5.3%。',
      assumptions: '美股美债 50/50 多元总回报组合，投资者愿意在市场下跌年份接受最高 -2% 到 -2.5% 的实际消费微调。',
      boundaries:
        '[外部学界经典基准 — Bengen (1994)、Trinity Study (Cooley, Hubbard & Walz 1998) 及 Guyton & Klinger (2006) 原论文因官网 403/404/付费墙未落盘精读，详见 MISSING_SOURCES.md]；高估值低利率起点、40–50 年早退期及恶性滞胀会大幅压缩安全提款上限；勿用高股息个股或垃圾债替代国债防震垫。',
      citations: ['[Vanguard-Income-2018, p.5-16]', '[Vanguard-BearRetire-2020, p.2-12]', '[CONTROVERSIES_AND_BOUNDARIES, §1]'],
    },
  ],
  quizzes: [
    {
      id: 'q1-1973-vs-1974',
      prompt: 'Vanguard 对比的 1973 年与 1974 年退休者，35 年实际年化回报几乎相同（5.23% vs 5.10%），为何 1973 年退休者在第 23 年资金归零？',
      options: [
        '1973 年退休者将资金用于高风险投机',
        '1973 年退休者开局即遇 1973–1974 滞胀熊市，早年深跌叠加刚性提款永久削薄了复利基数（回报顺序风险）',
        '1974 年退休者全程持有零利率活期储蓄',
        '1973 年美国出现 -50% 通缩',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '两人采用相同的 50/50 组合与 5% 通胀提款规则，差异全源于开局回报顺序。',
        2: '全存零息活期无法战胜通胀；1974 年退休者胜出在于避开了首年暴跌、于低谷起步。',
        3: '1973–1974 年为高通胀滞胀期，通胀进一步抬升了刚性提款金额。',
      },
      intuitionExplanation:
        '提款期早期遭遇大跌叠加持续抽资，令组合在后续牛市中失去翻盘所需的本金基数。',
    },
    {
      id: 'q2-dynamic-guardrail',
      prompt: '对比刚性通胀提款与动态消费护栏（+5% / -2.5%），Vanguard 的测算得出了什么核心结论？',
      options: [
        '动态护栏令终身累计总消费暴跌 70%',
        '熊市仅微降 2%–2.5% 消费，即可将 35 年成功率由 64% 提至 91%，且终身累计总消费几乎不变',
        '股市每跌 10% 生活费必须腰斩',
        '动态护栏会推高资金耗尽概率',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '实证测算 35 年累计总消费仅由 $586k 微调至 $583k（差幅不足 1%）。',
        2: '生活费随净值剧烈波动的是纯固定比例法，动态护栏以 -2.5% 下限锁住了消费跌幅。',
        3: '熊市适度节流为本金保留回血基数，大幅压低破产概率。',
      },
      intuitionExplanation:
        '在熊市微幅削减非必需支出，几乎不损终身总消费，却能彻底改写资金池的长期生存概率。',
    },
    {
      id: 'q3-4pct-boundary',
      prompt: '某 40 岁提前退休者面临 50 年消费周期，起点恰逢低债息与高估值。以下哪项对待“4% 法则”的做法最危险？',
      options: [
        '将 4% 视作普适常数，无视 50 年周期与高估值起点，坚持每年 4%+ 刚性通胀提款绝不微调',
        '将初始提取率下调至 3.3%–3.8% 并预设动态消费护栏',
        '保持平衡股债配置，兼顾长期抗通胀与流动缓冲',
        '保留非必需支出弹性或少量灵活副业缓冲',
      ],
      correctIndex: 0,
      optionFeedback: {
        1: '下调初始提取率叠加动态护栏是应对 40–50 年超长退休期的稳健防线。',
        2: '平衡股债比纯现金更能抵御 50 年期的长尾通胀。',
        3: '少量支出弹性或副业收入即可显著削弱开局熊市的冲击。',
      },
      intuitionExplanation:
        '4% 基准对应 30 年退休周期；拉长至 50 年且起点估值偏高时，必须下调提取率并引入消费护栏留足余量。',
    },
    {
      id: 'q4-high-yield-trap',
      prompt: '部分退休者拒绝卖出基金份额，为“只靠利息生活”将全部资产换成高收益垃圾债与少数高股息股票。其最大隐患是？',
      options: [
        '高股息公司必然额外增发股份',
        '破坏总回报分散度：高股息股带来行业集中风险，高收益垃圾债在危机中随股市同步暴跌，失去主权国债防震垫',
        '主权国债票息永远高于高收益垃圾债',
        '分红现金无法用于日常消费',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '分红除息后股价等额下调，并非凭空多送财富。',
        2: '垃圾债高票息是对高违约风险的补偿，衰退期违约潮会造成重挫。',
        3: '隐患不在于能否消费，而在于高息偏好会扭曲风险结构并放大破产风险。',
      },
      intuitionExplanation:
        '在总回报账本上，领取分红与卖出等额基金份额并无本质区别；为追求高票息而牺牲资产分散与国债防震将显著推高尾部风险。',
    },
  ],
};
