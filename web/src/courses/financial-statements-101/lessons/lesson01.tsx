import type { LessonDefinition } from '../../../shell/types';
import { CalloutBox } from '../../../shell/ui/CalloutBox';
import { Fig01MilkTeaLedger } from '../components/Fig01MilkTeaLedger';

export const lesson01: LessonDefinition = {
  id: 'lesson-01-accounting-equation',
  number: 1,
  shortTitle: '会计恒等式与三表联动',
  title: '第 1 课：会计恒等式与三张表如何联动——从奶茶店账本读懂复式记账',
  tagline:
    '资产负债表、利润表与现金流量表并非各自孤立，每一笔业务分录都会沿复式记账接口同步推动三张表变动。',
  estimatedMinutes: 15,
  coreTakeaway:
    '资产 = 负债 + 所有者权益是复式记账的恒等基础；资产负债表记录时点存量，利润表与现金流量表记录期间流量，期末通过留存收益与现金余额完成闭环。',
  visualMode: 'diagram',
  renderBody: () => (
    <>
      <section className="lesson-section">
        <h2>1. 账面盈利与现金短缺为何会同时发生</h2>
        <p>
          假设你在大学城开了一家奶茶店，首月账面利润两万元，月底结账时银行卡却所剩无几，连下一批原料都付不起。
        </p>
        <p>
          账面盈利与银行现金背离，是因为购置设备流出真金白银却不计入当月全额费用，赊销确认了收入却尚未收回货款。要同时追踪盈亏、家底与现金，必须借助彼此咬合的财务报表体系，其共同底座正是会计恒等式：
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
          等式左侧列出企业控制的全部经济资源——现金、设备、原料与应收款；右侧说明这些资源的资金来源，要么来自债权人借款（负债），要么来自股东投入与历年留存利润（所有者权益）。
        </p>
      </section>

      <section className="lesson-section">
        <h2>2. 时点存量与期间流量：三张表的勾稽接口</h2>
        <p>
          读懂财报的关键，是区分“某一时点还剩多少”的<strong>存量</strong>与“一段时期发生了多少”的<strong>流量</strong>。三张主表加上衔接资本变动的股东权益变动表，按时间维度与跨表接口严格咬合：
        </p>

        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>核心报表</th>
                <th>时间维度</th>
                <th>回答的核心问题</th>
                <th>跨表闭环接口</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>① 资产负债表</strong></td>
                <td><strong>特定时点（Snapshot）</strong></td>
                <td>此刻拥有多少资产、承担多少债务？</td>
                <td>按变现流动性由高到低排列，余额跨年滚存</td>
              </tr>
              <tr>
                <td><strong>② 利润表</strong></td>
                <td><strong>一段时期（Period）</strong></td>
                <td>本期实现多少收入、耗费多少成本？</td>
                <td>期末结账清零，净利润汇入留存收益</td>
              </tr>
              <tr>
                <td><strong>③ 现金流量表</strong></td>
                <td><strong>一段时期（Period）</strong></td>
                <td>经营、投资、筹资现金如何流入流出？</td>
                <td>期初现金 + 净现金流 = 期末资产负债表现金</td>
              </tr>
              <tr>
                <td><strong>④ 股东权益变动表</strong></td>
                <td><strong>一段时期（Period）</strong></td>
                <td>股本增减、盈利留存与分红如何变化？</td>
                <td>衔接期初与期末实收资本、留存收益及库存股</td>
              </tr>
            </tbody>
          </table>
        </div>

        <CalloutBox kind="intuition" title="为什么期末利润表清零，而资产负债表不会？">
          <p>
            会计账户分为两类：资产、负债与权益属于跨期滚存的<strong>永久性账户</strong>；收入、费用与股利属于按期归零的<strong>临时性账户</strong>。
          </p>
          <p>
            奶茶店今年卖出的 50 万元营收，在次年 1 月 1 日必须归零重新累计；本年净利润扣除分红后的净增量，则通过结账分录滚入<strong>留存收益（Retained Earnings）</strong>，永久沉淀在资产负债表中。
          </p>
        </CalloutBox>
      </section>

      <section className="lesson-section">
        <h2>3. 图解三表联动与奶茶店双账本对照</h2>
        <p>
          购置设备与赊销分别如何影响利润与现金？对照下方勾稽地图与首月五笔交易曲线，看清盈利与现金为何背离。
        </p>

        <Fig01MilkTeaLedger />

        <div
          style={{
            padding: '0.6rem 0.85rem',
            borderRadius: 'var(--radius-sm)',
            background: 'var(--bg-subtle)',
            border: '1px solid var(--border-subtle)',
            fontSize: '0.8rem',
            color: 'var(--ink-secondary)',
            marginTop: '0.75rem',
            lineHeight: 1.55,
          }}
        >
          <strong>科目缩写说明：</strong>
          <code>AR</code> 应收账款；<code>AP</code> 应付账款；
          <code>COGS</code> 销货成本；<code>OpEx</code> 营业费用；
          <code>Net PP&amp;E</code> 固定资产净值；
          <code>CFO / CFI / CFF</code> 分别为经营、投资、筹资现金流。
        </div>
      </section>

      <section className="lesson-section">
        <h2>4. 权责发生制下的名义陷阱：预收账款为何属于负债</h2>
        <p>
          看到 <code>Unearned Revenue</code>（预收账款）带有“Revenue”字样，初学者常误以为它应直接计入利润表收入。按权责发生制的履约原则，只有交付商品或服务后才能确认收入，这一规则将在第 2 课系统展开。
        </p>

        <CalloutBox kind="case" title="真实案例：亚马逊 2016 Q4 账上的 48 亿美元预收账款">
          <p>
            消费者支付 <code>$99</code> 购买一年期亚马逊 Prime 会员时，亚马逊银行账户立刻增加 $99 现金，但不能在收款当天将这笔钱全额确认为收入——未来 12 个月的配送与流媒体服务尚未交付。
          </p>
          <p>
            因此收款当天，资产端增加 $99 现金的同时，负债端须同步记入<strong>流动负债（预收账款）</strong>；此后每月履行服务义务，再按 <code>1/12</code> 逐步转为利润表营业收入。
          </p>
          <p>
            截至 2016 年第四季度末，亚马逊资产负债表上挂账的预收账款高达 <strong>48 亿美元（$4.8B）</strong>。对订阅制商业模式而言，这类“负债”增长往往意味着强劲的现金预收能力。
          </p>
        </CalloutBox>

        <CalloutBox kind="pitfall" title="反例核查：赊销增加的是应收账款，不是现金">
          <p>
            OpenStax《Financial Accounting》第 144 页在解析一笔 <code>$1,200</code> 赊销业务时，文末误印了一句“Cash is increasing”。
          </p>
          <p>
            按三表联动规则可以直接勘误：赊销属于先交货后收款，当期没有现金流入，资产端增加的是<strong>应收账款（Accounts Receivable）</strong>，经营现金流（CFO）保持为零。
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
        '奶茶店成立时有 ¥30,000 现金与 ¥30,000 实收资本。若当天用 ¥24,000 现金全款购入一台萃茶机，购入瞬间“净利润”与“总资产”如何变化？',
      options: [
        '净利润减少 ¥24,000，总资产减少 ¥24,000',
        '净利润不变（¥0），总资产不变（仍为 ¥30,000）——现金置换为设备，投资现金流 CFI 流出 -¥24,000',
        '净利润不变，但总资产增至 ¥54,000',
        '净利润减少 ¥24,000，但总资产保持 ¥30,000 不变',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '购置长期设备属于资产形态转换，并非当期一次性费用；设备成本将在使用年限内通过折旧逐期进入利润表。',
        2: '现金减少 ¥24,000、固定资产增加 ¥24,000，资产内部一增一减，总资产保持不变。',
        3: '若总资产不变而净利润减少 ¥24,000，所有者权益会相应减少 ¥24,000，会计恒等式将不再平衡。',
      },
      intuitionExplanation:
        '购买固定资产仅把流动现金转换为长期设备，净资产与当期利润均未发生变化；受影响的是投资现金流（CFI -¥24,000）以及账面可用现金的下降。',
    },
    {
      id: 'q2-unearned-revenue-amazon',
      prompt:
        '电商平台（如 2016 Q4 的亚马逊）收到客户预付的 $99 一年期会员费，但尚未提供全年服务。这笔刚到账的 $99 当天应记在何处？',
      options: [
        '全额记入利润表的营业收入，当天确认赚取 $99',
        '资产端增加 $99 现金，负债端增加 $99 预收账款（流动负债），未来按月履约再分期转为营业收入',
        '记入资产端的应收账款',
        '直接记入股东权益中的实收资本',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '权责发生制要求履约后方可确认收入；服务未交付前，企业仍承担履约或退款义务。',
        2: '应收账款对应尚未收回的货款，此处现金已经到账。',
        3: '会员付费购买的是商品与服务，并非对公司的股权投资。',
      },
      intuitionExplanation:
        '未交付服务前收到的预付款代表企业尚未履行的交付义务，因此 Unearned Revenue 属于流动负债。亚马逊 2016 Q4 账上此类预收账款达 $48 亿。',
    },
    {
      id: 'q3-credit-sale-cash-impact',
      prompt:
        '某公司向客户赊销价值 ¥100,000 的货物（成本 ¥60,000），约定 90 天后收款。发货当天这笔业务对三张表的影响是什么？',
      options: [
        '利润表净利润增加，经营现金流 CFO 同步增加 +¥100,000',
        '利润表确认毛利 +¥40,000，资产负债表存货减少 ¥60,000、应收账款增加 ¥100,000，当天净现金变动为 ¥0',
        '既不确认收入也不动现金流，须等 90 天后收款才入账',
        '资产负债表左右两侧同时减少 ¥60,000',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '赊销当天并未收到现金（OpenStax 原版教材 p.144 也曾在此处误印），CFO 不会增加。',
        2: '那是收付实现制的做法；权责发生制要求履行交货义务时即确认收入并配比成本。',
        3: '存货减少 ¥60,000、应收账款增加 ¥100,000，总资产净增 ¥40,000，正好配平毛利带来的权益增加。',
      },
      intuitionExplanation:
        '赊销正是账面盈利与现金流分化的起点：利润表确认了 +¥40,000 毛利，资产由存货变为应收账款，而银行现金尚未变化。',
    },
    {
      id: 'q4-closing-process-accounts',
      prompt:
        '进入新年 1 月 1 日零点并完成年终结账（Closing Process）后，以下哪组账户必须清零重新累计？',
      options: [
        '现金、应收账款、长期借款',
        '营业收入、销货成本、管理费用、股利账户',
        '实收资本、留存收益、固定资产',
        '全部资产负债表科目',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '现金与借款属于跨期滚存的永久性账户，年末余额直接结转为次年期初余额。',
        2: '实收资本、留存收益与固定资产均属永久性账户。',
        3: '资产负债表记录时点存量，期末不会清零。',
      },
      intuitionExplanation:
        '利润表科目与股利属于衡量单期流量的临时性账户，年终结账归零后，净成果汇入永久性的留存收益账户。',
    },
  ],
};
