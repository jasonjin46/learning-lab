import type { LessonDefinition } from '../../../shell/types';
import { CalloutBox } from '../../../shell/ui/CalloutBox';
import { Fig03IncomeAnatomy } from '../components/Fig03IncomeAnatomy';

export const lesson03: LessonDefinition = {
  id: 'lesson-03-income-statement',
  number: 3,
  shortTitle: '利润表解剖与排雷',
  title: '第 3 课：利润表解剖——商业模式成本结构与 Adjusted EBITDA 失真',
  tagline:
    '只看期末净利润无法辨别盈利质量；逐层拆解毛利、营业费用、股权激励与一次性损益，才能看清主营业务的真实造血能力。',
  estimatedMinutes: 16,
  coreTakeaway:
    '不同商业模式在利润表各层级的成本结构迥异；评估可持续盈利须剔除一次性资产处置利得、还原违规资本化费用，并保留股权激励（SBC）作为真实人力成本，切忌将 EBITDA 等同于自由现金流。',
  visualMode: 'diagram',
  renderBody: () => (
    <>
      <section className="lesson-section">
        <h2>1. 利润表的四层盈利口径</h2>
        <p>
          多步式利润表从顶线的<strong>营业收入（Top Line）</strong>出发，逐级扣除不同性质的成本与费用，最终得到归属股东的<strong>净利润（Bottom Line）</strong>。
        </p>

        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>利润层级</th>
                <th>核算口径</th>
                <th>反映的经营信息</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>① 毛利润（Gross Profit）</strong></td>
                <td>净营业收入 − 直接生产/采购成本（COGS）</td>
                <td>产品本身的定价权与直接成本壁垒</td>
              </tr>
              <tr>
                <td><strong>② 营业利润（EBIT）</strong></td>
                <td>毛利润 − 研发 R&amp;D、销管费 SG&amp;A 与折旧摊销 D&amp;A</td>
                <td>剔除债务利息与税负后的主业盈利能力</td>
              </tr>
              <tr>
                <td><strong>③ EBITDA</strong></td>
                <td>EBIT + 非现金折旧摊销 D&amp;A</td>
                <td>税息折旧摊销前利润，但忽略税负与设备更新支出</td>
              </tr>
              <tr>
                <td><strong>④ 净利润（Net Income）</strong></td>
                <td>扣除利息与所得税，并计入营业外一次性损益</td>
                <td>归属股东的账面最终收益，易受资产处置利得污染</td>
              </tr>
            </tbody>
          </table>
        </div>

        <p>
          以教材基准 <strong>Clear Lake 体育用品</strong>为例：总销售 <code>$126,000</code> 扣退货折让 <code>$6,000</code> 得净销售 <code>$120,000</code>；减销货成本 <code>$60,000</code> 得 <strong>50% 毛利率</strong>；再扣营业费用 <code>$17,000</code> 得 <code>EBIT $43,000</code>，税息后净利润为 <code>$35,000</code>。
        </p>
      </section>

      <section className="lesson-section">
        <h2>2. 三类商业模式的成本结构差异</h2>
        <p>
          跨行业直接对比毛利率容易产生误判——不同商业模式将成本配置在利润表的不同层级：
        </p>
        <div className="compare-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))' }}>
          <div className="compare-card">
            <h4 style={{ marginBottom: '0.4rem', color: 'var(--accent-primary)' }}>云端 SaaS 软件</h4>
            <p style={{ fontSize: '0.85rem', marginBottom: 0 }}>
              边际交付成本极低，毛利率可达 <strong>80%</strong>，但下方承担高额<strong>研发（25%）、销售获客（26%）与股权激励（10%）</strong>，核心营业利润率并不必然领先。
            </p>
          </div>
          <div className="compare-card">
            <h4 style={{ marginBottom: '0.4rem', color: 'var(--accent-positive)' }}>仓储会员零售</h4>
            <p style={{ fontSize: '0.85rem', marginBottom: 0 }}>
              主动将商品毛利率压低至 <strong>15%</strong> 让利会员，但几乎无研发且销管费率极低，依靠极快周转实现稳健盈利。
            </p>
          </div>
          <div className="compare-card">
            <h4 style={{ marginBottom: '0.4rem', color: 'var(--accent-warning)' }}>精密设备制造</h4>
            <p style={{ fontSize: '0.85rem', marginBottom: 0 }}>
              毛利率约 <strong>38%</strong>，关键约束在于持续的设备折旧（<strong>D&amp;A 8%</strong>）与更高的产能更新投入——维护性资本开支 <strong>CapEx 9.5%</strong> 会让 EBITDA 严重高估现金创造力。
            </p>
          </div>
        </div>
      </section>

      <section className="lesson-section">
        <h2>3. 图解成本结构对比与 Adjusted EBITDA 失真拆解</h2>
        <p>
          以下两张图解横向对比三类商业模式的利润表分层，并逐级拆解违规资本化与股权激励加回如何放大表观利润。
        </p>

        <Fig03IncomeAnatomy />
      </section>

      <section className="lesson-section">
        <h2>4. 利润表失真的三类常见机制</h2>

        <CalloutBox kind="case" title="真实案例：WorldCom（2002）违规资本化日常线路租金">
          <p>
            电信运营商每年须支付高额网络线路租用费，这类支出属于维持当期运营的日常费用，应直接计入利润表扣减利润。
          </p>
          <p>
            美国电信巨头 <strong>WorldCom（世通）</strong>却将数十亿美元线路租金违规“资本化”为长期固定资产，使当期营业费用凭空消失、EBITDA 大幅虚增。2002 年东窗事发后，该公司触发当时美国史上最大破产案，一度波及全美约 <strong>1/3</strong> 互联网骨干带宽。
          </p>
        </CalloutBox>

        <CalloutBox kind="pitfall" title="Adjusted EBITDA 与 SBC：用股票发工资仍是真实成本">
          <p>
            许多科技公司在法定 <strong>GAAP</strong> 报表之外披露自创的 <strong>Non-GAAP Adjusted EBITDA</strong>，将发给员工的股权激励费用（<strong>SBC</strong>）视为“非现金项”加回利润。
          </p>
          <p>
            估值学者 Damodaran 指出，SBC 只是以增发新股稀释老股东的方式替代现金付薪——若把房租与工资全改为发股结算，成本绝不会因此归零。美国证监会 <strong>SEC Regulation G</strong> 明确规定，披露 Non-GAAP 指标须与最可比 GAAP 指标同等醒目列示，并附定量对账表。
          </p>
        </CalloutBox>

        <CalloutBox kind="boundary" title="跨准则盲区：通胀期 LIFO 与 FIFO 的毛利率偏差">
          <p>
            在教材 <code>Spy Who Loves You</code> 585 件商品算例中（总可售成本 $16,155），物价上涨期采用<strong>后进先出法（LIFO）</strong>计算的销货成本为 <strong>$9,360</strong>，而<strong>先进先出法（FIFO）</strong>仅为 <strong>$7,200</strong>。
          </p>
          <p>
            <strong>国际准则（IFRS）全面禁止 LIFO</strong>，而美国税法要求报税使用 LIFO 节税时财报必须同步采用。跨准则直接对比美股 LIFO 零售商与欧/港股 FIFO 同行，会系统性低估美企毛利。
          </p>
        </CalloutBox>
      </section>
    </>
  ),
  rigorousBasis: [
    {
      title: '多步式利润表与真实核心营业利润重构公式',
      kind: '会计/数学恒等式与央行硬机制',
      formula:
        'Gross Profit = Net Sales − COGS\nGAAP EBIT = Gross Profit − Reported OpEx\nEBITDA = EBIT + D&A\nTrue Core EBIT = Gross Profit − (R&D + SG&A + D&A + SBC + Improperly Capitalized OpEx)',
      summary:
        '多步式利润表区分经营性核心利润与非经常性项目；在评估可持续盈利能力时，必须剥离一次性资产处置损益、还原被错误资本化的日常经营费用，并将股权激励（SBC）作为真实人力成本保留。',
      assumptions: '持续经营实体；营业利润归属全体资本提供者，所得税与利息在其后单列。',
      boundaries:
        '合法合规的研发（如 IFRS 开发阶段）与真正延长寿命的设备改造可资本化；但日常营运费用资本化（如 WorldCom）属于严重财务欺诈。',
      citations: ['[OPF, p.142-146]', '[OFA, p.656-658]', '[DCF1, p.241-252]'],
    },
    {
      title: 'EBITDA ≠ 自由现金流（FCF）的结构性鸿沟',
      kind: '会计/数学恒等式与央行硬机制',
      formula: 'Unlevered FCF ≈ Core EBIT × (1 − t) + D&A − Maintenance CapEx − ΔNWC ≠ EBITDA',
      summary:
        'EBITDA 加回折旧与摊销却既未扣除所得税，更未扣除维持产能所需的资本开支（CapEx）与营运资本占用。在重资产制造、航空与卡车运输业，长期把 EBITDA 当作现金流会致命高估偿债与分红能力。',
      assumptions: '企业需要持续更新固定资产以维持营收规模；所得税率为正。',
      boundaries: '若企业处于轻资产低税收阶段且 CapEx 极小，EBITDA 与税前营业现金流差距缩小，但仍不可忽视 SBC 与税负。',
      citations: ['[OPF, p.145-146, p.332-333]', '[REL2, p.73-77]'],
    },
    {
      title: 'SEC Regulation G 对 Non-GAAP 指标的法定对账约束',
      kind: '数学定理/交易所硬规则',
      formula: 'Non-GAAP Adjusted EBITDA − GAAP Net Income = 利息 + 税项 + 折旧摊销 + SBC 加回 + 一次性调整项',
      summary:
        'SEC 投资者教育公告明确规定，上市公司公布任何 Non-GAAP 盈利指标（如 Adjusted EBITDA）不得误导投资者，必须与最直接可比的 GAAP 指标并列展示并提供定量对账调节表。',
      assumptions: '受美国证券法与 SEC Regulation G / Item 10(e) 监管的公众上市公司。',
      boundaries: '部分公司虽合规列示对账表，却年年发生“所谓一次性重组费”，需连续追踪 3–5 年历史对账表才能识破。',
      citations: ['[SEC-10K, p.4]', '[DCF1, p.241-252]'],
    },
    {
      title: 'US GAAP（LIFO）vs IFRS（禁止 LIFO）存货计价与勘误基准',
      kind: '学派争议/经验法则',
      formula: '通胀期 Spy Who Loves You 算例：FIFO COGS $7,200 / 期末存货 $8,955 vs LIFO COGS $9,360 / 期末存货 $6,795 vs 加权平均 $8,283 / $7,872',
      summary:
        '存货流转假设不改变任何一分真实税前现金流，但通胀环境下 LIFO 会压低账面毛利并合法延缓所得税（受美国 LIFO Conformity Rule 约束），而 IFRS 全面禁止 LIFO 并允许存货减值转回。',
      assumptions: '采购单价持续变动且年末留存部分未售出存货。',
      boundaries: '注意纠正 OFA p.615（定期 FIFO 调增应为 $5,805 非 $5,895）与 p.617（$8,283 为 COGS 非毛利）的原版印刷笔误。',
      citations: ['[OFA, p.608-617]'],
    },
  ],
  quizzes: [
    {
      id: 'q1-ebitda-trap-heavy-asset',
      prompt:
        '某重卡运输公司称今年 EBITDA 达 5 亿元，等同于可自由支配 5 亿元现金；但附注显示公司每年更新老化卡车需支出 3.5 亿元资本开支（CapEx），另须支付 0.8 亿元税费与利息。该说法的漏洞在哪？',
      options: [
        'EBITDA 加回了折旧，却忽略了税息支出以及维持车队运转必须支付的换车 CapEx',
        'EBITDA 漏计了营业收入，实际自由现金流大于 5 亿元',
        '卡车折旧已包含在费用中，无需再考虑 CapEx',
        '利息费用记在股东权益中，不影响现金流',
      ],
      correctIndex: 0,
      optionFeedback: {
        1: 'EBITDA 是税息折旧摊销前的粗略口径，在重资产行业通常远高于真实自由现金流。',
        2: '折旧分摊的是历史购车成本，但今年更新车队须实打实支付 3.5 亿元现金 CapEx。',
        3: '债务利息属于刚性现金流出，必须从可支配现金中扣除。',
      },
      intuitionExplanation:
        '对重资产行业而言，折旧虽属非现金费用，但资产报废后的更新支出（CapEx）年年消耗真实资金。忽略税负与维护性 CapEx 的 EBITDA 会大幅高估可分配现金。',
    },
    {
      id: 'q2-sbc-adjusted-ebitda',
      prompt:
        '某科技公司宣称“Non-GAAP Adjusted EBITDA 盈利 +2 亿元”，但对账表显示其加回了 2.5 亿元员工股权激励费用（SBC），GAAP 营业利润实际亏损 -1 亿元。按严谨估值口径应如何看待这 2.5 亿元 SBC？',
      options: [
        'SBC 未直接支付银行现金，不属于公司成本，加回合理',
        'SBC 是以增发股票替代现金支付的真实人力成本，直接稀释老股东权益，不应作为利润加回',
        '只要 SEC 允许披露 Adjusted EBITDA，即代表监管机构认可其经济合理性',
        '应将 SBC 双倍从营业收入中扣减',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '若将房租与薪资全改为发股支付，公司成本显然不会因此归零。',
        2: 'SEC Regulation G 仅规范披露格式与对账义务，并不背书 Non-GAAP 指标的经济含义。',
        3: '无需双倍扣减，按 GAAP 口径将其保留在营业费用中正常扣除即可。',
      },
      intuitionExplanation:
        '现金付薪减少账上现金，股权付薪稀释股东持股比例，二者均代表员工对公司价值的索取。将 SBC 加回利润本质上是将股权稀释代价排除在成本之外。',
    },
    {
      id: 'q3-one-time-gain-illusion',
      prompt:
        '甲公司主营业务亏损 -6,000 万元，但年底出售总部大楼获得 +1.8 亿元一次性收益，使 GAAP 净利润录得 +7,500 万元。如何评估其盈利质量？',
      options: [
        '净利润转正，说明公司经营基本面已经反转',
        '属于一次性资产处置撑起的表面盈利，大楼无法重复出售，剔除后主业仍在持续亏损',
        '经审计的 GAAP 净利润为正，即代表主营业务盈利达标',
        '出售大楼收到的现金应计入经营现金流 CFO',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '变卖固定资产所得属于一次性损益，无法外推至未来年度。',
        2: '审计仅核验交易真实性与准则合规性，不保证利润具备可持续性。',
        3: '处置固定资产的现金流入计入投资现金流（CFI），不属于经营现金流（CFO）。',
      },
      intuitionExplanation:
        '企业估值依赖可持续的主业造血能力。将核心营业利润与一次性资产处置、诉讼损益剥离，才能识别真实经营趋势。',
    },
    {
      id: 'q4-lifo-vs-fifo-comparison',
      prompt:
        '在采购价格持续上涨的通胀期，业务完全相同的美国 A 公司（US GAAP，采用 LIFO）与欧洲 B 公司（IFRS，采用 FIFO）相比，哪项判断最准确？',
      options: [
        'A 公司账面毛利率更低，说明其经营效率不如 B 公司',
        'B 公司期末存货账面金额更高，说明其库存管理更优',
        '两家经营实质相同，LIFO 将最新高价进货优先计入当期成本，压低了 A 公司账面毛利并合法减少所得税',
        'A 公司若切换至 IFRS，仍可继续采用 LIFO 节税',
      ],
      correctIndex: 2,
      optionFeedback: {
        0: '两者售出的是同批商品，毛利率差异仅源于存货成本结转顺序不同。',
        1: 'FIFO 将最近的高价采购留在期末存货，导致账面存货余额显得更高，并非经营优势。',
        3: 'IFRS 明确禁止 LIFO，跨准则对比零售或制造业毛利率前须做 LIFO 储备调整。',
      },
      intuitionExplanation:
        '通胀期 LIFO 将近期高价进货先计入成本，使账面毛利与税负同时下降；FIFO 则先结转早期低价库存，使账面利润显得更高。',
    },
  ],
};
