import type { LessonDefinition } from '../../../shell/types';
import { CalloutBox } from '../../../shell/ui/CalloutBox';
import { Sim03IncomeAnatomy } from '../components/Sim03IncomeAnatomy';

export const lesson03: LessonDefinition = {
  id: 'lesson-03-income-statement',
  number: 3,
  shortTitle: '利润表解剖与排雷',
  title: '第 3 课：利润表解剖——SaaS、零售、制造的盈利密码与 Adjusted EBITDA 幻术',
  tagline:
    '只看最后一行净利润就像只看体检报告总评——不拆开毛利、研发、股权激励和一次性收益，你分不清暴利神股和卖大楼凑数的僵尸公司。',
  estimatedMinutes: 16,
  coreTakeaway:
    '不同商业模式在利润表漏斗的“胖瘦”截然不同（SaaS 高毛利高研发 vs 零售薄毛利低费用 vs 制造重折旧）；读利润表必须把一次性损益、违规资本化费用和管理层爱加回的 SBC（股权激励）剥干净，尤其警惕把 EBITDA 当成现金流。',
  renderBody: () => (
    <>
      <section className="lesson-section">
        <h2>1. 利润表漏斗：从“顶线营收”到“底线净利”的四道滤网</h2>
        <p>
          利润表像一个倒立的漏斗：最上面是客户一共花钱买单的<strong>营业收入（Top Line）</strong>，每往下走一层就被不同的费用刮掉一刀，最后滴进股东碗里的才是<strong>净利润（Bottom Line）</strong>。
        </p>

        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>利润层级</th>
                <th>扣除的成本项目</th>
                <th>告诉投资人的核心商业真相</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>① 毛利润（Gross Profit）</strong></td>
                <td>减去直接生产/采购成本（COGS）</td>
                <td>产品本身值不值钱？（反映定价权与产品壁垒）</td>
              </tr>
              <tr>
                <td><strong>② 营业利润（EBIT）</strong></td>
                <td>减去研发 R&amp;D、销售与管理费用（SG&amp;A）及折旧摊销 D&amp;A</td>
                <td>主营生意本身赚不赚钱？（剔除借债利息和税负干扰）</td>
              </tr>
              <tr>
                <td><strong>③ EBITDA</strong></td>
                <td>在 EBIT 基础上加回非现金折旧摊销（还没扣利息、税款与折旧摊销的利润）</td>
                <td>借贷与并购圈爱看的税息折旧摊销前利润（极易被滥用！）</td>
              </tr>
              <tr>
                <td><strong>④ 净利润（Net Income）</strong></td>
                <td>扣除利息、所得税，加减一次性营业外损益</td>
                <td>股东账面最终归属（但极易被卖厂、卖股等一次性收益污染）</td>
              </tr>
            </tbody>
          </table>
        </div>

        <p>
          拿 OpenStax 的 <strong>Clear Lake 体育用品公司</strong>做基准：总销售 <code>$126,000</code> 扣除退货折让 <code>$6,000</code> 得净销售 <code>$120,000</code>。
        </p>
        <p>
          再减 <code>$60,000</code> 销货成本得 <strong>50% 毛利率</strong>；接着扣 <code>$17,000</code> 营业费用得营业利润 <code>EBIT $43,000</code>，扣完税息最终落袋净利润 <code>$35,000</code>。
        </p>
      </section>

      <section className="lesson-section">
        <h2>2. 为什么不能拿沃尔玛的毛利率去要求软件公司？</h2>
        <p>
          刚学会看毛利率的人常犯一个错：“毛利率才 15%？肯定不如毛利率 80% 的软件公司！”其实商业模式不同，利润漏斗各层消耗完全不在同一维度：
        </p>
        <div className="compare-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))' }}>
          <div className="compare-card">
            <h4 style={{ marginBottom: '0.4rem', color: 'var(--accent-primary)' }}>云端 SaaS 软件</h4>
            <p style={{ fontSize: '0.85rem', marginBottom: 0 }}>
              多卖一份代码的边际服务器成本极低（毛利率 <strong>80%</strong>），但钱全花在下方<strong>研发（25%）+ 销售获客（26%）+ 股权激励（10%）</strong>上，核心营业利润率未必惊人。
            </p>
          </div>
          <div className="compare-card">
            <h4 style={{ marginBottom: '0.4rem', color: 'var(--accent-positive)' }}>仓储会员零售</h4>
            <p style={{ fontSize: '0.85rem', marginBottom: 0 }}>
              刻意把商品毛利率压到极致（如 <strong>15%</strong>）让利给会员，但几乎零研发、销管费率极低，靠极快周转照样赚出扎实利润。
            </p>
          </div>
          <div className="compare-card">
            <h4 style={{ marginBottom: '0.4rem', color: 'var(--accent-warning)' }}>精密设备制造</h4>
            <p style={{ fontSize: '0.85rem', marginBottom: 0 }}>
              毛利率居中（<strong>38%</strong>），最大隐患藏在<strong>巨额设备折旧（D&amp;A 8%）和更高的持续换新投入（资本开支 CapEx 9.5%，即买设备建厂房的硬支出）</strong>里——看 EBITDA 会严重高估赚钱能力。
            </p>
          </div>
        </div>
      </section>

      <section className="lesson-section">
        <h2>3. 动手实验室：三商业模式对照 + 拆穿 Adjusted EBITDA 的三层妆容</h2>
        <p>
          在下面实验室里，你可以自由切换 3 种经典商业模式，也能点进「三家财报挤水分排雷闯关」亲手给财报卸妆：
        </p>
        <ol>
          <li>
            <strong>观察 EBITDA vs 自由现金流剪刀差：</strong>在「SaaS vs 零售 vs 制造」标签切换「重资产制造」，调高维护性资本开支（CapEx），看柱状图里高高耸立的 Adj-EBITDA 如何把真正的税后现金流远远甩在身后。
          </li>
          <li>
            <strong>完成排雷闯关：</strong>点开右上角「三家财报挤水分排雷闯关」标签，打开 3 个挤水分开关，把甲公司和乙公司点「标为假盈利陷阱」，并把丙公司点「选为可持续冠军」！
          </li>
        </ol>

        <Sim03IncomeAnatomy />
      </section>

      <section className="lesson-section">
        <h2>4. 三大高频利润表幻术：WorldCom、SBC 与存货计价差异</h2>

        <CalloutBox kind="case" title="触目惊心的真案：WorldCom（2002）把日常房租/网费塞进固定资产">
          <p>
            怎么让营业利润在一夜之间暴涨？美国电信巨头 <strong>WorldCom（世通公司）</strong>给出了最赤裸的违法示范：电信公司每年要付天价网络线路租金（本应进利润表当期费用）。
          </p>
          <p>
            WorldCom 竟把高达数十亿美元的日常线路租用费擅自“资本化”成长期固定资产！利润表费用凭空消失、EBITDA 暴涨，直到 2002 年东窗事发引发当时美国史上最大破产案（一度威胁全美 <strong>1/3</strong> 互联网骨干带宽）。
          </p>
        </CalloutBox>

        <CalloutBox kind="pitfall" title="Damodaran 痛批 Adjusted EBITDA：用股票发工资不是“没花钱”！">
          <p>
            硅谷科技公司发财报时，最爱在法定通用会计准则（<strong>GAAP</strong>）利润表旁边挂一个公司自创的非准则调整指标（<strong>Non-GAAP</strong>），叫 <strong>Adjusted EBITDA</strong>——把发给员工的期权与限制性股票（<strong>SBC，股权激励费用</strong>）当成“非现金费用”加回利润。
          </p>
          <p>
            估值大师 Damodaran 一针见血反驳：<strong>SBC 不是没花钱，它只是用“印新股票稀释老股东”代替了“发现金工资”！</strong> 按这逻辑，公司把房租水电全改成发股票抵账，利润率岂不瞬间变成 100%？
          </p>
          <p>
            美国证监会 <strong>SEC Regulation G</strong> 强制要求：任何公司披露 Non-GAAP 指标，都必须把最可比的 GAAP 指标摆在同等显眼位置，并附带逐项数字对账表！
          </p>
        </CalloutBox>

        <CalloutBox kind="boundary" title="跨国对比盲区：同一批货，美企用 LIFO 比欧企用 FIFO 毛利更低">
          <p>
            在 OpenStax 教材 <code>Spy Who Loves You</code> 585 件商品算例中（总可售成本 $16,155），物价上涨期美企用<strong>后进先出法（LIFO）</strong>算出销货成本 <strong>$9,360</strong>，而采用<strong>先进先出法（FIFO）</strong>算出的成本只有 <strong>$7,200</strong>！
          </p>
          <p>
            <strong>国际准则（IFRS）完全禁止使用 LIFO</strong>，而美国税法规定只要报税用 LIFO 省税、财报就必须同用 LIFO。直接拿美股 LIFO 零售商和港股/欧股 FIFO 公司比毛利率，一定会系统性看低美企盈利！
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
        '某重卡运输公司高管在路演时自豪地说：“我们今年 EBITDA 高达 5 亿元，说明公司每年能自由支配 5 亿元现金！”但你翻开附注发现，公司每年光更新老化卡车就要花掉 3.5 亿元资本开支（CapEx），还要交 0.8 亿元税和利息。问题出在哪？',
      options: [
        'EBITDA 把折旧加回来了，却假装卡车永远不会开报废，也没有扣除税款与必须付出的换车 CapEx',
        'EBITDA 漏算了营业收入，真实能花的现金其实比 5 亿更多',
        '因为卡车折旧已经花了现金，不能再扣除 CapEx',
        '运输公司的利息费用记在股东权益里，不影响现金',
      ],
      correctIndex: 0,
      optionFeedback: {
        1: 'EBITDA 已经是加回折旧摊销后的税前息前数字，通常是利润表里最容易被“做大”的指标，不可能比实际自由现金流小。',
        2: '恰恰相反！折旧只是前几年买车摊到今年的账面数字，但“今年换新车”要实打实掏出 3.5 亿真金白银 CapEx！',
        3: '利息是必须用现金支付的刚性债务成本，怎么能不算？',
      },
      intuitionExplanation:
        '把 EBITDA 当现金流等于“假装司机不用换车也不用交税”。对重资产公司来说，折旧虽然是非现金费用，但换新车（CapEx）可是年年要掏的硬现金——忽略 CapEx 的 EBITDA 往往是一颗裹着糖衣的毒药。',
    },
    {
      id: 'q2-sbc-adjusted-ebitda',
      prompt:
        '某硅谷科技公司在新闻稿大标题写着“Non-GAAP Adjusted EBITDA 盈利 +2 亿元”，但你点进对账表一看，它把 2.5 亿元发给工程师的“股权激励费用（SBC）”全加回来了（GAAP 营业利润实际亏损 -1 亿）。按 Damodaran 的严谨估值原则，该如何看待这 2.5 亿 SBC？',
      options: [
        'SBC 确实没有掏出银行卡现金，所以根本不算公司成本，加回完全合理',
        'SBC 是公司用“增发新股”代替“现金”发给员工的真实工资成本——如果不算成本，老股东权益就会被白白稀释，绝不能当成利润加回',
        '只要 SEC 允许公布 Adjusted EBITDA，就说明这 2 亿元盈利得到了监管背书真实可靠',
        '应该把 SBC 再乘以 2 从营业收入里扣除',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '试想如果这家公司把房租、电费和 CEO 工资全改成发新股支付，难道这家公司成本就变成 0 了？显然荒谬！',
        2: 'SEC Regulation G 允许在做好定量对账的前提下披露 Non-GAAP，但这只代表“披露格式合规”，绝不代表这指标经济上合理！',
        3: '无需双倍扣除，老老实实把它留在营业费用里正常扣减即可。',
      },
      intuitionExplanation:
        '用现金发工资还是用新发股票发工资，本质上都是员工拿走了公司价值——前者减少账上现金，后者稀释老股东持股比例。把 SBC 加回利润，本质上是拿老股东的股权稀释来给管理层化妆。',
    },
    {
      id: 'q3-one-time-gain-illusion',
      prompt:
        '甲公司主营业务今年亏了 -6,000 万元，但因为年底咬牙把总部大楼卖掉赚了 +1.8 亿元一次性投资收益，最终 GAAP 净利润显示 +7,500 万元。如果你是信贷员或长线投资人，对甲公司盈利质量的判断应该是？',
      options: [
        '今年净利润转正了，说明公司已经成功走出困境实现反转',
        '这是典型的“卖产凑数伪盈利”：大楼明年不可能再卖第二次，剔除一次性利得后主业依然在严重流血',
        '只要是 GAAP 审计通过的正净利润，就说明主业赚钱能力达标',
        '卖大楼赚的钱应该算作经营现金流 CFO，证明主业造血很强',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '一次性的资产出售就像为了过年吃顿好的把锅卖了，明年拿什么做饭？不能外推到未来！',
        2: '审计师只负责核实“大楼确实卖了且按准则入账”，不负责替你判断主业能不能持续赚钱。',
        3: '出售固定资产收到的现金记在投资现金流（CFI），绝不算主业经营现金流（CFO）。',
      },
      intuitionExplanation:
        '买公司买的是它未来源源不断赚钱的机器，而不是它今年变卖祖产得来的横财。永远把“核心营业利润（剔除一次性资产处置与诉讼损益）”和 GAAP 净利润分开看，才不会被纸面扭亏迷惑。',
    },
    {
      id: 'q4-lifo-vs-fifo-comparison',
      prompt:
        '在原材料价格持续上涨的通胀期，你对比两家业务一模一样的零售公司：美国 A 公司按 US GAAP 采用后进先出法（LIFO），欧洲 B 公司按 IFRS 采用先进先出法（FIFO）。哪一项判断最准确？',
      options: [
        'A 公司的真实赚钱能力比 B 公司差，因为 A 公司账面毛利率更低',
        'B 公司的商业效率远超 A 公司，因为欧洲公司库存价值更高',
        '两者经营一模一样，仅仅是 LIFO 把最近的高价进货算进了当期成本（COGS），从而压低了 A 公司账面毛利并合法少交了所得税',
        '如果 A 公司愿意，明年也可以在 IFRS 准则下继续保留 LIFO 来省税',
      ],
      correctIndex: 2,
      optionFeedback: {
        0: '两家店卖的是同一批货，只是会计记账排队顺序不同！A 公司毛利率看起来低纯属 LIFO 的账面效应。',
        1: 'FIFO 下留到期末的是最近高价买的货，导致 B 公司存货账面金额显得更大，并非运营更好。',
        3: 'IFRS 明确禁止 LIFO！这正是跨美股与欧/港/A 股对比零售或制造公司时必须做 LIFO 储备调整的原因。',
      },
      intuitionExplanation:
        '物价上涨时，LIFO 假装“先卖掉最新买进来的贵货”，所以账面成本更高、利润更低、交税更少（现金反而可能更多）；而 FIFO 假装“先卖掉以前便宜的老货”，所以利润表显得更好看。跨准则对比不调平，极易看走眼！',
    },
  ],
};
