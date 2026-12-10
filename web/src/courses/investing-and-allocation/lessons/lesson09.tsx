import type { LessonDefinition } from '../../../shell/types';
import { CalloutBox } from '../../../shell/ui/CalloutBox';
import { Sim09SequenceWithdrawal } from '../components/Sim09SequenceWithdrawal';

export const lesson09: LessonDefinition = {
  id: 'lesson-09-sequence-and-withdrawal',
  number: 9,
  shortTitle: '退休提取与回报顺序风险',
  title: '第 9 课：同样的年均回报，换个顺序就破产？——拆解 4% 法则边界与动态护栏',
  tagline:
    '存钱期“先跌后涨”还是“先涨后跌”几乎没区别；但一旦进入退休按月领钱，头三年撞上大熊市就会永久榨干你的本金引擎。',
  estimatedMinutes: 19,
  coreTakeaway:
    '现金流抽出使资产演化变成 P_{t+1} = (P_t − W_t)(1 + r_t)，乘法可交换律彻底失效——早期暴跌叠加工资替代型刚性提款（回报顺序风险）会不可逆地摧毁复利基数。面对超长退休期、低利率起点或高通胀，刚性通胀提款存在明显失效边界，而仅引入温和的“动态消费护栏”（如 +5%/-2.5%）即可大幅提升生存率。',
  renderBody: () => (
    <>
      <section className="lesson-section">
        <h2>1. 为什么“存钱期无所谓顺序，花钱期顺序决定生死”？</h2>
        <p>
          如果你手头有 100 万，中间完全不取钱，那么“第一年跌 50% 第二年涨 100%”和“第一年涨 100% 第二年跌 50%”最后剩的钱一模一样，还是 100 万。
        </p>
        <p>
          数学老师管这叫<strong>乘法交换律</strong>。但只要你开始退休领生活费，这条定律就当场作废了！
        </p>
        <p>
          假设每年固定取出 5 万块花掉：第一年若暴跌 30% 剩 70 万再取走 5 万，只剩 65 万；就算后面迎来大牛市翻倍，你也只有 65 万基数去翻，永远爬不回最初的轨道。
        </p>
        <ul>
          <li>
            <strong>回报顺序风险（Sequence-of-Returns Risk）：</strong>决定退休钱够不够花的关键，往往不是 30 年平均收益率是多少，而是<strong>退休头 1–5 年</strong>市场给不给面子。
          </li>
          <li>
            <strong>外部经典基准说明：</strong>业界广为流传的“4% 法则”源于 Bengen (1994) 与 Trinity Study (Cooley, Hubbard &amp; Walz 1998) 对 20 世纪美国 30 年退休期的历史滚动测算。
          </li>
          <li>
            <strong>来源诚实标注：</strong><em>因该三篇外部基准论文受官网 403/404 与付费墙拦截未落盘精读（详见 <code>MISSING_SOURCES.md</code>）</em>，本课模拟器与数据严格基于已完整通读的 Vanguard 2018/2020/2025 退休研究报告。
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
          <code>刚性通胀提款</code> 指第一年定好生活费后，以后每年不管股市涨跌都死板按物价上调取钱；
          <code>动态消费护栏</code> 指熊市允许微降一点非必需消费（如 -2.5%）、牛市封顶涨一点（+5%）来保本金；
          <code>算术均值 vs 几何年化</code>：前者是各年涨跌直接求平均，后者才是钱真正利滚利的实际复合增速；
          <code>VCMM</code> 是先锋资本市场前瞻蒙特卡洛模拟模型；
          <code>FIRE</code> 指财务独立、提前退休人群。
        </div>
      </section>

      <section className="lesson-section">
        <h2>2. 动手实验：拯救撞上“头三年大熊市”的 40 年早退资金池</h2>
        <p>
          在这个退休提款沙盒里，蓝色实线与橙色虚线拥有<strong>完全一样的算术均值与几何年化收益</strong>，只是涨跌顺序刚好倒过来：
        </p>
        <ol>
          <li>
            <strong>先看默认破产悲剧：</strong>40 年早退期、5.2% 刚性通胀提款配 85% 股票，遇头三年暴跌后在<strong>第 23 年</strong>归零！也可点顶部「1973 滞胀退休者 (第23年破产)」与「1974 晚一年退休者 (剩遗产)」看真实历史分叉。
          </li>
          <li>
            <strong>开启「动态消费护栏（Vanguard 推荐）」：</strong>把「提款策略规则」切到动态护栏，把「初始年提取率」调到 4.0%–4.3%、「退休组合股票占比」调回 45%–55% 完成救援！
          </li>
        </ol>

        <Sim09SequenceWithdrawal />
      </section>

      <section className="lesson-section">
        <h2>3. 1973 vs 1974 真实分叉 &amp; 刚性提款的三大边界</h2>
        <CalloutBox kind="case" title="只隔一年退休，一个第 23 年破产，另一个留下 25% 遗产！">
          <p>
            Vanguard 对比了两位同样拿 <strong>$500,000</strong> 积蓄、配置 50/50 股债、初始每年按通胀提取 5%（$25,000）的真实美国退休者：
          </p>
          <p>
            <strong>1973 年退休者</strong> 35 年经历的实际市场年化回报是 <strong>5.23%</strong>；晚一年出场的 <strong>1974 年退休者</strong> 实际年化回报是 <strong>5.10%</strong>——从全周期平均来看，1973 年那位甚至“运气更好”。
          </p>
          <p>
            然而因为 1973 年刚退休就撞上 1973–1974 年滞胀大熊市，他在 <strong>第 23 年资金彻底归零破产</strong>。
          </p>
          <p>
            而躲过第一年暴跌、在低谷出场的 1974 年退休者，35 年后竟还剩下了约 <strong>25% 遗产（约 $125,000 真实购买力）</strong>！
          </p>
        </CalloutBox>

        <div className="compare-grid">
          <div className="compare-card">
            <h4 style={{ marginBottom: '0.4rem', color: 'var(--accent-danger)' }}>
              纯固定金额 + 通胀（刚性死磕）
            </h4>
            <p style={{ fontSize: '0.88rem', marginBottom: 0 }}>
              Vanguard 35 年 5% 提款模拟成功率仅 <strong>64%</strong>；在 1926 年以来六大衰退熊市起点上，全熊市队列破产率高达 <strong>81%</strong>。
            </p>
          </div>
          <div className="compare-card">
            <h4 style={{ marginBottom: '0.4rem', color: 'var(--accent-positive)' }}>
              动态消费护栏（+5% / -2.5%）
            </h4>
            <p style={{ fontSize: '0.88rem', marginBottom: 0 }}>
              仅靠熊市允许微降 2%–2.5% 生活费（如少一次远途旅游），35 年成功率跃至 <strong>91%</strong>，历史大熊市队列破产率直接归 <strong>0%</strong>！
            </p>
          </div>
          <div className="compare-card">
            <h4 style={{ marginBottom: '0.4rem', color: 'var(--accent-warning)' }}>
              警惕“只吃高息不卖本金”伪陷阱
            </h4>
            <p style={{ fontSize: '0.88rem', marginBottom: 0 }}>
              重仓高股息个股会造成行业集中风险，高收益垃圾债在股灾时同步崩盘；应靠多元总回报组合定期提取。
            </p>
          </div>
        </div>

        <CalloutBox kind="boundary" title="反洗脑边界：绝对不能承诺“4% 永远花不完”">
          <p>
            经典“4% 法则”建立在 <strong>20 世纪美国 30 年退休期</strong> 的特定超级周期之上，并不是宇宙物理常数。
          </p>
          <p>
            如果你打算 45–55 岁提前退休（面对 <strong>40–50 年</strong> 长周期），或恰逢<strong>低债息、高估值与早年高通胀</strong>共振，刚性 4%–5% 提款同样可能耗尽资金。
          </p>
          <p>
            Vanguard 敏感度分析证明：把下行消费弹性从 -1% 仅略微松动到 -2%，就能一口气增加 <strong>+12%</strong> 的退休成功率——保持一点生活费弹性与现金缓冲，远比迷信死数字更安全。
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
      prompt: '在 Vanguard 统计的 1973 年与 1974 年退休者对比案例中，两人在 35 年里经历的市场年化实际回报几乎相同（5.23% vs 5.10%），为什么 1973 年那位在第 23 年就破产了？',
      options: [
        '因为 1973 年退休者每天都在买彩票',
        '因为 1973 年退休者一出场就撞上 1973–1974 熊市，早年暴跌叠加刚性提款永久榨干了本金基数（回报顺序风险）',
        '因为 1974 年退休者把所有钱都存进了零利率活期储蓄',
        '因为 1973 年通货膨胀率是 -50%',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '两人采用的是完全相同的 50/50 组合和 5% 通胀提款纪律，差异纯由开局市场顺序决定。',
        2: '如果全存零利率活期反而无法战胜通胀；1974 年那位之所以胜出，只是因为完美避开了头一年的暴跌、在底部起步。',
        3: '1973–1974 年正是高通胀滞胀期，通胀推高了刚性生活费提取额，雪上加霜。',
      },
      intuitionExplanation:
        '退休就像在暴风雨里开油轮：同样是十级大风，在船满载燃料航行到一半时遇到只是晃一晃；可如果刚离港燃料还没怎么烧就撞上暗礁漏油，后面风平浪静也开不到终点了。',
    },
    {
      id: 'q2-dynamic-guardrail',
      prompt: '对比“纯固定金额 + 通胀”和“动态消费护栏（例如牛市最高涨 +5%、熊市最多降 -2.5%）”，Vanguard 的测算得出了什么惊人结论？',
      options: [
        '动态护栏会让终身总生活费暴跌 70%，过得非常凄惨',
        '仅允许熊市每年微调降消费 2%–2.5%，就能把 35 年成功率从 64% 拉升到 91%，且终身总消费几乎没少',
        '动态护栏要求每年股市跌 10% 生活费就必须砍半',
        '动态护栏只能提高破产概率',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '实证数据显示 35 年终身累计总消费只从 $586k 微降至 $583k（不到 1% 差别），几乎无损整体生活品质。',
        2: '生活费跟着净值大幅腰斩的是“纯固定比例法”，动态护栏特意用 -2.5% 下限锁住了生活费跌势！',
        3: '恰恰相反，熊市少花一点钱给本金留出了宝贵的回血空间，极大降低了破产概率。',
      },
      intuitionExplanation:
        '冬天冷的时候稍微收紧一点衣领、夏天暖和了再舒展手脚，比一年四季硬穿同一件短袖更能帮你活过暴风雪。',
    },
    {
      id: 'q3-4pct-boundary',
      prompt: '一位 40 岁的程序员攒了一笔钱宣布提前退休（预计需要花 50 年），此时市场无风险国债利率很低、股票估值处于历史高位。以下哪种对待“4% 法则”的态度最危险？',
      options: [
        '把“4% 法则”当成宇宙物理定理，不管自己 50 年超长周期和当前高估值起点，死咬每年 4%+ 刚性通胀提款绝不调整',
        '适当下调初始提款率至 3.3%–3.8% 区间，并写好动态消费护栏条款',
        '维持适度平衡的股债配置，保留一定的抗通胀与现金流缓冲',
        '在必要时保留少许灵活兼职收入或削减非必需旅行支出的弹性',
      ],
      correctIndex: 0,
      optionFeedback: {
        1: '下调初始提取率并预设动态护栏，正是应对 40–50 年超长退休期的稳健防线。',
        2: '平衡股债比纯现金更能对冲 50 年期的长尾通胀风险。',
        3: '哪怕极少量的支出弹性或副业缓冲，都能显著削弱头几年熊市的毁灭力。',
      },
      intuitionExplanation:
        '外部经典 4% 基准测的是 30 年退休期；40 岁退休要把钱拉长花 50 年，相当于一场全程马拉松变成超级越野赛，配速和补给策略必须重新留足余量！',
    },
    {
      id: 'q4-high-yield-trap',
      prompt: '很多退休老人拒绝卖出任何基金份额，为了“只靠利息生活”，把退休金全换成高收益垃圾债和几只高分红银行/公用事业股票。这样做隐藏的最大隐患是？',
      options: [
        '高股息公司一定会每年多送股票',
        '破坏了总回报分散度：高股息股相当于行业集中单押股票，高收益垃圾债在股灾时会与股票同步暴跌，危机时彻底失去国债防震垫',
        '因为国债利息永远比高收益垃圾债高',
        '因为分红收到的现金不能用来买菜',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '分红只是把公司左口袋的现金挪到股东右口袋（除息后股价等额下调），并不会凭空多送财富。',
        2: '垃圾债正是因为违约风险高才给高票息，经济衰退时违约潮爆发会惨烈下跌。',
        3: '分红虽然能花，但追求高分红率往往会把你逼进少数夕阳或周期行业，反而放大破产概率。',
      },
      intuitionExplanation:
        '分红和卖出 1% 基金份额，在总资产账本上其实都是从水池里舀出一瓢水——为了追求“水龙头自己滴水”而把池壁换成易碎玻璃，一旦地震（金融危机）来临就会全池崩塌。',
    },
  ],
};
