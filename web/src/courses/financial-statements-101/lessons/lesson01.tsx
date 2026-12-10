import type { LessonDefinition } from '../../../shell/types';
import { CalloutBox } from '../../../shell/ui/CalloutBox';
import { Sim01MilkTeaLedger } from '../components/Sim01MilkTeaLedger';

export const lesson01: LessonDefinition = {
  id: 'lesson-01-accounting-equation',
  number: 1,
  shortTitle: '会计恒等式与三表联动',
  title: '第 1 课：会计恒等式与三张表怎么咬合？——从奶茶店复式记账看懂商业全貌',
  tagline:
    '财报不是三张各自为战的表格，而是一台齿轮严丝合缝的复式记账机器——哪怕一分钱进出，都在同时推动三张表一起转动。',
  estimatedMinutes: 15,
  coreTakeaway:
    '资产 = 负债 + 所有者权益 是复式记账的绝对恒等式；资产负债表是时点“存量照片”，利润表和现金流量表则是期间“流量录像”，期末通过留存收益与现金余额实现三表闭环。',
  renderBody: () => (
    <>
      <section className="lesson-section">
        <h2>1. 先拆穿一个误区：做生意“利润很高” ≠ 公司“不会缺钱倒闭”</h2>
        <p>
          假设你在大学城盘了一家精品奶茶店，第一个月账面算下来净赚两万块，朋友圈都在祝贺你发财。结果月底房东来收租、供应商来催款，你打开银行卡一看居然只剩零头，连下一批鲜奶都买不起。
        </p>
        <p>
          为什么“账面大赚”的公司也会在一夜之间资金链断裂？因为商业世界里只看一张表根本不够，你必须把<strong>资产负债表、利润表、现金流量表</strong>三张底牌拼在一起看。
        </p>
        <p>
          所有财务语言都长在同一个根基上，那就是人类历史上最伟大的商业发明之一——<strong>复式记账与会计恒等式</strong>：
        </p>
        <p
          className="mono"
          style={{
            fontWeight: 700,
            background: 'var(--bg-code)',
            padding: '0.7rem 0.95rem',
            borderRadius: 'var(--radius-sm)',
            border: '1px solid var(--border-subtle)',
          }}
        >
          资产（Assets） = 负债（Liabilities） + 所有者权益（Stockholders&apos; Equity）
        </p>
        <p>
          拿大白话翻译：左边是你店里实打实掌握的全部东西（现金、设备、原材料、客户欠你的钱）；右边回答“买这些东西的钱是谁出的”——要么是借来的（负债），要么是股东自己掏的或赚来留下的（权益）。
        </p>
      </section>

      <section className="lesson-section">
        <h2>2. 三张表怎么像齿轮一样咬合？照片 vs 录像的比喻</h2>
        <p>
          新手读财报最容易糊涂的地方，是把“某个时刻还剩多少”和“这一年一共发生了多少”混为一谈。把三张表（加上权益变动表）想象成拍电影就瞬间通透了：
        </p>

        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>核心报表</th>
                <th>大白话比喻</th>
                <th>时间维度</th>
                <th>核心回答什么问题</th>
                <th>三表咬合接口</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>① 资产负债表</strong></td>
                <td>年底 24 点定格的高清照片</td>
                <td><strong>特定时点（Snapshot）</strong></td>
                <td>此刻手里有多少家底？欠外人多少债？</td>
                <td>按流动性（变现快慢）由高到低排列，永久性余额跨年滚存</td>
              </tr>
              <tr>
                <td><strong>② 利润表</strong></td>
                <td>这一年的经营漏斗录像</td>
                <td><strong>一段时期（Period）</strong></td>
                <td>卖了多少钱、花掉多少成本，最后赚还是赔？</td>
                <td>期末清零，净利润汇入「留存收益」</td>
              </tr>
              <tr>
                <td><strong>③ 现金流量表</strong></td>
                <td>银行卡真实流水的行车记录仪</td>
                <td><strong>一段时期（Period）</strong></td>
                <td>真金白银从哪进来（经营/投资/筹资）又去哪了？</td>
                <td>净现金流 + 期初现金 = 期末资产负债表现金</td>
              </tr>
              <tr>
                <td><strong>④ 股东权益变动表</strong></td>
                <td>老板本钱增减的流水账</td>
                <td><strong>一段时期（Period）</strong></td>
                <td>股东新投钱了吗？赚的钱分红了多少？</td>
                <td>连接期初与期末实收资本（股东投入本钱）、留存收益（攒下利润）及库存股（公司买回的自家股票）</td>
              </tr>
            </tbody>
          </table>
        </div>

        <CalloutBox kind="intuition" title="为什么结账时利润表要“清零”，而资产负债表却不会？">
          <p>
            OpenStax 会计教材把账户分成两类：<strong>永久性账户</strong>（资产、负债、权益）和<strong>临时性账户</strong>（收入、费用、股利）。
          </p>
          <p>
            你今年卖奶茶赚了 50 万，明年 1 月 1 日营收必须重新从 0 开始算（不能把去年的营收算成今年的），这就是临时账户期末“结账清零”。而去年底攒下的钱，通过净利润减去分红后滚进<strong>留存收益（Retained Earnings）</strong>，永久沉淀到资产负债表里。
          </p>
        </CalloutBox>
      </section>

      <section className="lesson-section">
        <h2>3. 动手实验室：亲手经营一家奶茶店，看一笔分录如何震动三张表</h2>
        <p>
          下面这个实验室完全由纯复式记账引擎驱动。试着按这 3 步玩转它：
        </p>
        <ol>
          <li>
            <strong>第一步（播放翻车剧本）：</strong>点击「逐笔播放分录」，盯紧第 2 步全款买 ¥24,000 设备后现金仅剩 ¥6,000，第 3 步现款进货直接跌穿零线至 -¥4,000；第 4 步团餐赊销 ¥36,000 让账面利润跃升，第 5 步付完房租工资后现金进一步跌至 -¥11,000！
          </li>
          <li>
            <strong>第二步（核对绝对恒等式）：</strong>不管每一笔业务怎么折腾，看右上角徽章：<code>资产总计 − (负债 + 权益)</code> 永远严格等于 <code>0.00</code>。
          </li>
          <li>
            <strong>第三步（闯关救援）：</strong>在下方追加「收回客户欠款」或「赊购原料（欠供应商）」，或把销售改用「现款卖奶茶（含成本）」，就能救活现金流并通关！
          </li>
        </ol>

        <div
          style={{
            padding: '0.6rem 0.85rem',
            borderRadius: 'var(--radius-sm)',
            background: 'var(--bg-subtle)',
            border: '1px solid var(--border-subtle)',
            fontSize: '0.8rem',
            color: 'var(--ink-secondary)',
            marginBottom: '0.75rem',
            lineHeight: 1.55,
          }}
        >
          <strong>10 秒看懂账本缩写：</strong>
          <code>借/贷</code> 是复式记账左右记账符号；
          <code>AR</code> 应收账款（客户欠你）；<code>AP</code> 应付账款（你欠供应商）；
          <code>COGS</code> 原料成本；<code>OpEx</code> 房租工资开销；
          <code>Net PP&amp;E</code> 设备原值减累计折旧后的净值；
          <code>CFO / CFI / CFF</code> 分别为经营 / 投资 / 筹资活动现金流。
        </div>

        <Sim01MilkTeaLedger />
      </section>

      <section className="lesson-section">
        <h2>4. 真实世界的“名义字面陷阱”：预收账款为什么居然是负债？</h2>
        <p>
          看懂三表联动后，你就能避开财报里最著名的一个文字陷阱。很多人看到 <code>Unearned Revenue</code>（预收账款 / 递延收入）带有“Revenue（收入）”两个字，就以为它是利润表里的好消息。
        </p>

        <CalloutBox kind="case" title="真实案例：亚马逊 2016 Q4 账上的 $48 亿“甜蜜负债” &amp; 苹果 2020 资产分类">
          <p>
            当你花 <code>$99</code> 买一张亚马逊一年期 Prime 会员卡时，亚马逊银行卡立刻多出 $99 现金，但它<strong>不能在收钱当天把 $99 全算成收入</strong>——因为未来 12 个月的快递和视频服务还没交付！
          </p>
          <p>
            按权责发生制履约规则（即“交货服务才算赚到”，第 2 课详拆），这笔钱必须先记作资产负债表上的<strong>流动负债（预收账款）</strong>，随后每月提供服务才转入收入 <code>1/12</code>。
          </p>
          <p>
            到了 2016 年第 4 季度末，亚马逊账上挂着高达 <strong>48 亿美元（$4.8 billion）</strong> 的预收账款！
          </p>
          <p>
            同样在 2020 年苹果（Apple）分类资产负债表上，总资产高达 <strong>3,238.88 亿美元</strong>（$323,888 million）。
          </p>
          <p>
            其中设备厂房购买原值 1,035.26 亿美元，扣掉历年折旧损耗后账面净额为 367.66 亿美元，全部严格按“一年内可变现流动资产 vs 长期非流动资产”降序排列。
          </p>
        </CalloutBox>

        <CalloutBox kind="pitfall" title="反例与教材勘误提醒：赊销增加的是应收账款，不是现金">
          <p>
            哪怕是一手经典教材也可能出现笔误：OpenStax《Financial Accounting》第 144 页讲到第 11 笔 <code>$1,200</code> 赊销业务时，文字末尾误印了一句“Cash is increasing”。
          </p>
          <p>
            拿你刚学过的三表联动逻辑一秒就能抓虫：赊销（先交货后收钱）根本没收到现金，真正增加的是资产端的<strong>应收账款（Accounts Receivable）</strong>，经营活动现金流（CFO）此时纹丝不动！
          </p>
        </CalloutBox>
      </section>
    </>
  ),
  rigorousBasis: [
    {
      title: '扩展会计恒等式与复式记账借贷守恒公理',
      kind: '会计/数学恒等式与央行硬机制',
      formula:
        'Assets = Liabilities + Common Stock + Beginning Retained Earnings + (Revenues − Expenses) − Dividends\n借贷守恒：∑ Debits ≡ ∑ Credits（资产/费用/股利借增贷减；负债/股本/留存收益/收入贷增借减）',
      summary:
        '任何合规经济业务都至少同时触及两个账户并保持总借方等于总贷方，从而在数学上强制保证每一时刻资产总额恒等于负债加所有者权益。',
      assumptions: '遵循复式簿记公理体系，以同一货币单位按历史成本或准则规定计量入账。',
      boundaries:
        '恒等式只保证账面“平账”，绝不保证现金不断流或企业盈利；账面平账的造假公司照样可能因资不抵债或流动性枯竭倒闭。',
      citations: ['[OFA, p.108-135]', '[OPF, p.146-148]'],
    },
    {
      title: '永久性账户 vs 临时性账户与结账闭环接口',
      kind: '会计/数学恒等式与央行硬机制',
      formula: 'Ending Retained Earnings = Beginning Retained Earnings + Net Income − Dividends',
      summary:
        '资产负债表科目属于跨期滚存的永久性账户；收入、费用与股利属于临时性账户，期末须通过结账分录全部清零并汇入留存收益，将流量表与存量表无缝焊接。',
      assumptions: '固定会计分期（月度、季度、年度），不考虑其他综合收益（OCI）或前期差错追溯重述时的核心接口。',
      boundaries: '若发生股票回购（Treasury Stock）或大额其他综合收益变动，股东权益表还须单列备抵项与 OCI 调整。',
      citations: ['[OFA, p.267-284]', '[SEC-BG, L25-120]'],
    },
    {
      title: '收入确认履约原则与预收账款的负债属性',
      kind: '会计/数学恒等式与央行硬机制',
      formula: '收到预付款时：借 Cash +X / 贷 Unearned Revenue (流动负债) +X；履约交付后：借 Unearned Revenue -X / 贷 Revenue +X',
      summary:
        'US GAAP 与 IFRS 均规定仅当商品或服务履约义务完成时才可确认营业收入；未履约前收到的现金必须挂在负债端。如亚马逊 2016 Q4 预收账款达 $4.8B（含 $99 Prime 年费按月摊销）。',
      assumptions: '企业持续经营且具备明确可识别的履约义务进度。',
      boundaries: '部分订阅制或预付费商业模式在高速扩张期现金流极佳但账面当期利润偏低，看利润表时须同步核对合同负债（预收账款）增长。',
      citations: ['[OFA, p.198-200, p.576, p.695-696]', '[OPF, p.148]'],
    },
    {
      title: 'Clear Lake 利润表漏斗与 Apple 2020 资产分类基准校验',
      kind: '实战经验法则',
      formula: 'Gross Sales ($126k) − Returns ($6k) = Net Sales ($120k) − COGS ($60k) = Gross Profit ($60k) − OpEx ($17k) = EBIT ($43k) → NI ($35k)',
      summary:
        'OpenStax 教材用 Clear Lake 演示利润表逐级扣除结构与 Common-Size 同型百分比诊断（两年毛利率均恒定在 50%），并用 Apple 2020 年分类资产负债表（总资产 $323,888M）示范流动性排序标准。',
      assumptions: '制造业/零售业多步式利润表（Multi-step Income Statement）标准列报结构。',
      boundaries: '注意剔除原版教材印刷勘误（如 OFA p.144 赊销误印 Cash is increasing；OPF p.124 苹果 PP&E 千位逗号误印为小数点）。',
      citations: ['[OPF, p.124, p.142-158]', '[OFA, p.144]'],
    },
  ],
  quizzes: [
    {
      id: 'q1-milk-tea-equipment',
      prompt:
        '你的奶茶店刚成立时有 ¥30,000 现金和 ¥30,000 实收资本。今天你花 ¥24,000 现金全款买了一台高级萃茶机。买完那一瞬间，你的“净利润”和“总资产”分别怎么变？',
      options: [
        '净利润减少 ¥24,000，总资产减少 ¥24,000',
        '净利润完全不变（¥0），总资产也完全不变（仍为 ¥30,000）——只是现金变成了设备，但现金流在 CFI 流出 -¥24,000',
        '净利润不变，但总资产暴增到 ¥54,000',
        '净利润减少 ¥24,000，但总资产保持 ¥30,000 不变',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '花钱买能用好几年的机器是“资产形态置换”，不是当期一次性耗光！设备要在未来几年通过折旧慢慢进利润表成本。',
        2: '你同时掏出了 ¥24,000 现金（资产减少）去换回 ¥24,000 设备（资产增加），一增一减总资产精确不变！',
        3: '如果资产不变、利润却少 ¥24,000，那么资产负债表的右边（权益）就会少 ¥24,000，左右两边就不平了！',
      },
      intuitionExplanation:
        '买固定资产只是把“口袋里的现金”换成了“店里的萃茶机”，总家底一分没少，也没有立刻亏钱（净利润不变）。真正发生变化的是投资现金流（CFI -¥24,000）以及口袋里随时能发工资的活钱变少了！',
    },
    {
      id: 'q2-unearned-revenue-amazon',
      prompt:
        '健身房或电商平台（比如 2016 年 Q4 的亚马逊）收到客户预付的 $99 一年期会员费，但还没提供一整年的服务。这笔刚到账的 $99 在当天应该记在财报的哪个位置？',
      options: [
        '直接全额记入利润表的“营业收入”，当天就算赚了 $99',
        '资产端增加 $99 现金，同时负债端增加 $99“预收账款（流动负债）”，等未来每月交付服务后再分期转成营业收入',
        '记入资产端的“应收账款”',
        '直接记入股东权益里的“实收资本”',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '权责发生制严禁“收钱就当赚到”！只要服务还没提供完，客户随时可能要求退款或你必须付出履约成本。',
        2: '应收账款是“客户还没给你钱”，这里你已经把现金收进银行卡了。',
        3: '客户买会员卡不是来入股当股东的，这是你欠客户的履约义务（负债）。',
      },
      intuitionExplanation:
        '只要你还没把货交出去、服务还没做到位，提前收来的钱本质上就是你“欠客户的一份服务债”，所以英文虽然叫 Unearned Revenue，却是正儿八经的流动负债。亚马逊 2016 Q4 账上就有高达 $48 亿这种预收账款！',
    },
    {
      id: 'q3-credit-sale-cash-impact',
      prompt:
        '某公司向大客户赊销了一批价值 ¥100,000 的货物（成本 ¥60,000），约定 90 天后才收款。发货当天这笔业务对三张表的影响是什么？',
      options: [
        '利润表净利润增加，经营现金流 CFO 也同步暴增 +¥100,000',
        '利润表确认毛利 +¥40,000，资产负债表存货少 ¥60,000、应收账款多 ¥100,000，但当天现金流量表净现金变动为 ¥0',
        '既不确认收入也不动现金流，必须等 90 天后收到钱才记账',
        '资产负债表左右两边同时减少 ¥60,000',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '这是经典误区（连原版教材 p.144 都曾经排版印错这句话）！赊销一分钱现金也没收到，CFO 当天不会增加。',
        2: '那是收付实现制的记法；现代上市公司遵循权责发生制，只要履行交货义务就必须在当期确认收入和匹配成本。',
        3: '存货少了 ¥60,000，但应收账款多了 ¥100,000，总资产反而是净增加 ¥40,000，正好配平净利润带来的留存收益增加！',
      },
      intuitionExplanation:
        '赊销正是“纸面富贵”与“现金断裂”分道扬镳的起点：利润表按交货确认了 +¥40,000 毛利，资产负债表左边由“存货 6 万”变成了“客户白条 10 万”，但银行卡里的现金一分钱都没多！',
    },
    {
      id: 'q4-closing-process-accounts',
      prompt:
        '跨入新年 1 月 1 日零点，财务人员做“年终结账（Closing Process）”。以下哪一组账户必须全部清零重计，不能把去年的累计数字直接带进今年？',
      options: [
        '现金、应收账款、长期借款',
        '营业收入、销货成本、管理费用、股利账户',
        '实收资本、留存收益、固定资产',
        '全部资产负债表科目都要清零',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '现金和借款是永久性账户！去年年底卡里剩 100 万，新年第一天当然还有 100 万，不可能归零。',
        2: '留存收益和固定资产恰恰是承接往年积累的永久性账户。',
        3: '如果资产负债表清零，公司家底和债务一夜之间全消失了，完全违背事实。',
      },
      intuitionExplanation:
        '记住“照片留存、录像重录”：利润表科目（收入、费用）和股利是统计“这一年干了多少”的临时性账户，年底结账清零后把净成果汇入永久性的“留存收益”，明年再从 0 开始跑新的经营漏斗。',
    },
  ],
};
