import type { LessonDefinition } from '../../../shell/types';
import { CalloutBox } from '../../../shell/ui/CalloutBox';
import { Sim02AccrualVsCash } from '../components/Sim02AccrualVsCash';

export const lesson02: LessonDefinition = {
  id: 'lesson-02-accrual-vs-cash',
  number: 2,
  shortTitle: '权责发生制 vs 现金流',
  title: '第 2 课：权责发生制 vs 现金流——为什么赚大钱的公司也会资金链断裂？',
  tagline:
    '净利润只是会计按“权利与责任”算出来的成绩单，真正决定企业今晚能不能活下去的，是卡里能用来发工资的真金白银。',
  estimatedMinutes: 16,
  coreTakeaway:
    '利润表遵循权责发生制（交货即认收入、成本配比扣减），而现金流按实际收付记账；快速扩张叠加高 DSO/DIO 会让 ΔNWC 吸干现金，造成“账面盈利、经营现金流为负”的致命剪刀差。',
  renderBody: () => (
    <>
      <section className="lesson-section">
        <h2>1. 为什么会计非要发明“权责发生制”，不用简单的“收付记账”？</h2>
        <p>
          你可能会想：“直接看银行卡收了多少钱、付了多少钱不就完了，干嘛搞什么权责发生制把人绕晕？”
        </p>
        <p>
          试想一家造船厂：2024 年签单造了一艘邮轮，工人工资全发了、钢板全买了，但船东约定 2025 年交船才付尾款。如果只按现金收付记账，造船厂 2024 年巨亏、2025 年暴赚，完全歪曲了真实经营成果。
        </p>
        <p>
          因此现代会计准则强制采用<strong>权责发生制（Accrual Basis）</strong>的两大铁柱：
        </p>
        <ul>
          <li>
            <strong>收入确认原则：</strong>只要你把货交给了客户、把服务做完了，哪怕一分钱没收到，当期也要确认收入。
          </li>
          <li>
            <strong>配比原则（Matching Principle）：</strong>为了赚这笔收入而耗费的原料、房租、折旧和预期坏账，必须记在同一期的成本费用里，不能等付钱或破产那天才算账。
          </li>
        </ul>
      </section>

      <section className="lesson-section">
        <h2>2. 把“纸面利润”还原成“真金白银”的桥梁：营运资本与 CCC</h2>
        <p>
          既然净利润和经营现金流（CFO）走的是两套时间表，财务分析最核心的一条桥梁公式，就是把它们严丝合缝地对齐：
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
          CFO = 净利润 + 非现金折旧摊销 (D&amp;A) − 净营运资本增量 (ΔNWC)
        </p>
        <p>
          公式里：<strong>D&amp;A（折旧与摊销）</strong>只是把前几年买机器花过的钱分摊到今年算成本，今年并未再掏现金，所以算现金流要加回来；符号 <strong>Δ</strong> 代表“今年比去年多了多少变化量”。
        </p>
        <p>
          其中净营运资本 <code>NWC = 应收账款 + 存货 − 应付账款</code>。记住一个绝对直觉：
        </p>
        <div className="compare-grid">
          <div className="compare-card">
            <h4 style={{ marginBottom: '0.4rem', color: 'var(--accent-danger)' }}>吸干现金的“海绵”（符号为负）</h4>
            <p style={{ fontSize: '0.88rem', marginBottom: 0 }}>
              <strong>应收账款</strong>和<strong>存货</strong>每多增加 1 块钱，就等于你的现金变成了一张没收回的白条或一堆压在仓库里的货——直接从 CFO 里扣掉！
            </p>
          </div>
          <div className="compare-card">
            <h4 style={{ marginBottom: '0.4rem', color: 'var(--accent-positive)' }}>免费借钱的“水龙头”（符号为正）</h4>
            <p style={{ fontSize: '0.88rem', marginBottom: 0 }}>
              <strong>应付账款</strong>和<strong>预收账款</strong>每多增加 1 块钱，就等于你占用了供应商或客户的无息资金——直接给你的 CFO 加上去！
            </p>
          </div>
        </div>
        <p>
          把三项周转天数加减起来，就得到衡量商业模式“垫钱还是吸金”的核心指标——<strong>现金转化周期（CCC = DIO + DSO − DPO）</strong>：
        </p>
        <p>
          即<strong>存货周转天数（DIO，货放仓库几天卖掉）</strong> + <strong>应收周转天数（DSO，卖完几天收回钱）</strong> − <strong>应付周转天数（DPO，拖欠供应商几天）</strong>。
        </p>
      </section>

      <section className="lesson-section">
        <h2>3. 动手实验室：亲眼看懂“越卖越缺钱”的剪刀差与 36.73% 账期陷阱</h2>
        <p>
          在下面实验室里，默认企业每年营收高速增长 30%、账面稳稳盈利，但因为给客户 135 天超长赊账（DSO）且仓库囤货 110 天（DIO），现金流一路大失血。试着这样探索：
        </p>
        <ol>
          <li>
            <strong>观察失血剪刀差：</strong>在默认状态看蓝线（净利润不断爬高）和绿线（CFO 却深深砸在零轴下方），感受“盈利增长型破产”的机制。
          </li>
          <li>
            <strong>对比亚马逊负 CCC 奇迹：</strong>点一下「亚马逊负营运资本（CCC = -32天）」，看扩张如何变成印钞机；再点「验证终局清零：∑CFO ≡ ∑NI + ∑D&amp;A」亲眼见证全生命周期总额严格相等。
          </li>
          <li>
            <strong>切换「2/10 net 30 与教材基准」标签：</strong>试算供应商早付折扣，看清放弃 2% 折扣多拖 20 天的真实年化利息居然高达 <code>36.73%</code>！
          </li>
        </ol>

        <Sim02AccrualVsCash />
      </section>

      <section className="lesson-section">
        <h2>4. 真实案例与坏账会计边界：从 Clear Lake 到亚马逊</h2>

        <CalloutBox kind="case" title="两个极端对照：Clear Lake 三月断流 vs 亚马逊负营运资本引擎">
          <p>
            OpenStax 财务教材展示了 <strong>Clear Lake 体育用品公司</strong>的月度预算悖论：全年预计净利润高达 <strong>$47,653</strong>，看似高枕无忧。
          </p>
          <p>
            但它卖货要等 <strong>90 天</strong> 才收钱，付供应商货款却只有 <strong>30 天</strong> 账期，结果 <strong>3 月单月现金赤字高达 -$13,000</strong>！若没提前备好银行额度，旺季前就会资金链断裂。
          </p>
          <p>
            而在同一教材的衰退压测中，当销售额跌至上年的 60% 时，因为房租等固定成本降不下来，Clear Lake 净利润瞬间暴跌超 65% 至 <strong>$16,391</strong>。
          </p>
          <p>
            相反，OpenStax 2018 年教材剖析的<strong>亚马逊（Amazon）</strong>案例虽当时账面微亏，却凭极快周转与超长供应商账期把 <code>CCC</code> 压成负数——卖得越多，无息占用上游现金就越多！
          </p>
        </CalloutBox>

        <CalloutBox kind="boundary" title="坏账准备“备抵法” vs 税务强制“直接核销法” + 逆向洗大澡">
          <p>
            为了遵守配比原则，美国通用会计准则（<strong>US GAAP</strong>）严禁等客户真跑路才认坏账（<strong>直接核销法</strong>），而强制要求当期预提<strong>坏账准备（备抵法）</strong>。
          </p>
          <p>
            但在 OpenStax <code>Furniture Direct</code> 案例中，同一批数据用三种合法估算法，竟分别算出 <strong>$67,500、$59,600、$58,250</strong> 三个不同费用！
          </p>
          <p>
            更反直觉的是两重边界：第一，美国国税局 <strong>IRS</strong> 防企业多提坏账避税，偏偏强制报税必须用直接核销法；第二，管理层有时会在好年景故意多提坏账“存余粮”，留到逆境时释放美化利润。
          </p>
        </CalloutBox>
      </section>
    </>
  ),
  rigorousBasis: [
    {
      title: '间接法经营现金流（CFO）与营运资本恒等式',
      kind: '会计/数学恒等式与央行硬机制',
      formula:
        'CFO = Net Income + D&A − ΔNWC\nNWC = (AR − Allowance + Inventory) − AP\n全周期清零守恒：当 ∑ΔNWC = 0 时，∑CFO ≡ ∑Net Income + ∑D&A',
      summary:
        '权责发生制与现金制在单期因收入确认、费用配比及商业信用存在时间错位；但只要企业步入终局清算（应收收回、存货清空、应付结清），全生命周期累计经营现金流必然严格等于累计净利润加非现金折旧摊销。',
      assumptions: '无未实现的资产重估入表及非现金并购对价，且非现金折旧为主要非现金费用。',
      boundaries: '在企业持续高速扩张期，营运资本永远不会自动清零，正 ΔNWC 会年复一年持续抽干现金。',
      citations: ['[OFA, p.872-887]', '[OPF, p.156-160]'],
    },
    {
      title: '现金转化周期（CCC）与商业信用隐含高利贷公式',
      kind: '会计/数学恒等式与央行硬机制',
      formula:
        'CCC = DIO + DSO − DPO\n2/10 net 30 隐含年化利率 = [Discount% / (1 − Discount%)] × [360 / (CreditDays − DiscountDays)] = (2% / 98%) × (360 / 20) = 36.73%',
      summary:
        'CCC 刻画现金从掏出去买原料到卖货收回现金之间的垫资天数。当企业为贪图供应商额外 20 天免息账期而放弃 2% 早付折扣时，等价于借入年化 36.73% 的极高息贷款。',
      assumptions: '按美国商业银行惯例 360 天/年（若按 365 天计为 37.24%），且企业具备低于该利率的银行授信替代渠道。',
      boundaries: '若企业已丧失银行融资能力、现金濒临枯竭，则不得不先保现金流；反之有银行低息额度时应果断吃下早付折扣。',
      citations: ['[OPF, p.573-580]'],
    },
    {
      title: '坏账估计三法差异、IRS 税务冲突与反向盈余管理',
      kind: '学派争议/经验法则',
      formula: 'Furniture Direct 同一基数三法结果：$67,500（销售额%） vs $59,600（应收余额%） vs $58,250（账龄分析）',
      summary:
        'GAAP 强制使用备抵法以符合配比原则，但坏账率依赖管理层主观估计，既造成不同方法结果差异，也催生景气年份多提坏账储备、衰退年份释放的反向盈余管理；同时 IRS 报税强制使用直接核销法。',
      assumptions: '应收账款存在历史可观测违约概率且金额具有重要性。',
      boundaries: '若公司突然大幅下调坏账计提比例或拉长账龄容忍度，往往是虚增当期利润的强烈危险信号。',
      citations: ['[OFA, p.545-578]'],
    },
    {
      title: 'Clear Lake 月度现金断流与亚马逊负营运资本对比基准',
      kind: '实战经验法则',
      formula: 'Clear Lake 全年净利 $47,653 vs 3 月现金缺口 -$13,000；衰退 60% 销售额净利跌至 $16,391 (-65.6%)',
      summary:
        '年度利润表会掩盖季节性及收付账期错配导致的月度现金赤字；而极端负 CCC（如亚马逊）则能在账面微利甚至亏损时实现强劲现金创造。',
      assumptions: 'Clear Lake 假定 90 天应收与 30 天应付结构及固定营业费用刚性。',
      boundaries: '负 CCC 高度依赖对上下游的强议价权与销售额持续增长；一旦营收大幅萎缩，负营运资本反而会在清偿应付账款时爆发剧烈现金抽血！',
      citations: ['[OPF, p.546-556]', '[OFA, p.886-887]'],
    },
  ],
  quizzes: [
    {
      id: 'q1-profit-negative-cfo',
      prompt:
        '某网红消费品牌今年营收暴涨 40%，利润表显示净利润 +5,000 万元，但现金流量表里的经营现金流（CFO）却是 -3,000 万元。最可能是什么原因导致的？',
      options: [
        '公司会计一定把加减法算错了，净利润为正时 CFO 绝不可能为负',
        '公司为了冲销量放宽了经销商账期（应收账款暴增）并大量备货囤在仓库（存货暴增），营运资本增加 ΔNWC 吸干了所有现金',
        '公司今年买了一栋办公大楼，记在了 CFO 里',
        '公司给股东发了 8,000 万现金分红，把 CFO 拉成了负数',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '权责发生制和现金流走的是不同时间轴！高速增长的消费品和制造业极常出现“纸面盈利、现金大失血”。',
        2: '买办公大楼属于资本开支（CapEx），记在投资现金流 CFI 里，不影响 CFO。',
        3: '给股东发分红记在筹资现金流 CFF 里，同样不影响 CFO。',
      },
      intuitionExplanation:
        '看清公式 CFO = 净利润 + D&A − ΔNWC：如果为了冲 40% 增速而大肆赊销囤货，只要应收账款和存货增量超过“净利润 + 折旧”，哪怕利润再高，经营现金流也会狠狠砸穿零轴！',
    },
    {
      id: 'q2-trade-credit-2-10-net-30',
      prompt:
        '供应商给你开出付款条件“2/10, net 30”（10 天内付款打 98 折，最晚 30 天内付全款）。如果你公司账上短期现金紧，去银行办年化 6% 的短期信用贷款在第 10 天吃下这个 2% 折扣划算，还是干脆拖到第 30 天付全款划算？',
      options: [
        '拖到第 30 天划算，因为供应商给的 20 天账期相当于免费白借',
        '向银行借 6% 贷款在第 10 天付清吃下 2% 折扣划算得多——因为放弃 2% 折扣拖 20 天的隐含年化利率高达约 36.73%',
        '两者成本完全一样，因为 2% 乘以 3 约等于 6%',
        '只要超过 10 天再付款，会计准则就会把这笔货款归入违约负债',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '千万别被“账期免费”骗了！你放弃了 2% 现金折扣才换来那 20 天，这 2% 就是高昂的隐形利息。',
        2: '不是乘以 3！一年 360 天里有 18 个 20 天，(2% / 98%) × 18 ≈ 36.73%，远高于银行 6% 利率！',
        3: '在 30 天内付全款属于正常履约，不构成违约，但财务上吃了一个年化 36.73% 的大亏。',
      },
      intuitionExplanation:
        'OpenStax 专门拆解了这个商业暗坑：用 98 块钱早 20 天买单，省下的 2 块钱相当于 20 天赚了 2.04% 收益率，滚成年化（×18 个周期）就是惊人的 36.73%！比信用卡和高利贷还狠。',
    },
    {
      id: 'q3-amazon-negative-ccc-risk',
      prompt:
        '像亚马逊这样拥有“负现金转化周期（CCC < 0）”的公司，平时营收越涨、现金越涌进账户。但如果有一天这种公司的销售额突然遭遇断崖式腰斩（-50%），它的营运资本反而会发生什么反转？',
      options: [
        '现金流会变得更加充裕，因为再也不用进货了',
        '当新订单停滞、而之前欠供应商的巨额应付账款到期必须偿还时，负营运资本会瞬间反转成猛烈抽血机',
        '因为应付账款是无息的，营收腰斩后供应商会自动免除所有欠款',
        'CCC 永远是负数，所以绝对不可能遭遇现金流风险',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '新进货停了，但过去 60~80 天囤货欠供应商的应付账款到期票据可不会停，客户预收款也不再涌入！',
        2: '商业社会里供应商可不会白送货，到期不还一样会申请破产清算。',
        3: '负 CCC 只有在“营收规模稳定或扩张”时才释放现金；一旦规模收缩，应付账款规模缩小（ΔAP < 0），ΔNWC 立刻转正抽血。',
      },
      intuitionExplanation:
        '这是负营运资本模式最容易被神化的边界：扩张期你借供应商的钱周转很爽；但就像骑自行车，一旦销售额急刹车停下来，之前欠供应商的巨额应付账款集中到期兑付，现金流反噬极其猛烈。',
    },
    {
      id: 'q4-bad-debt-allowance-vs-irs',
      prompt:
        '关于“坏账”的会计处理，为什么上市公司财务报表用“备抵法”提前预提坏账准备，而向美国国税局（IRS）报税时却不准用这一招？',
      options: [
        '因为财报追求成本与收入“配比原则”（提前预估可能收不回的钱），而税务局防着企业随便高估坏账来逃税，强制要等真正确认收不回才准抵税',
        '因为备抵法违背了会计恒等式，会导致资产负债表不平',
        '因为 IRS 规定上市公司根本不可能产生任何坏账',
        '因为直接核销法能帮上市公司把净利润调得更平滑稳定',
      ],
      correctIndex: 0,
      optionFeedback: {
        1: '备抵法通过“坏账准备”备抵账户完全保持资产负债表严格配平。',
        2: 'IRS 承认坏账存在，只是不允许凭“主观预测百分比”提前抵税，必须有真凭实据核销。',
        3: '恰恰相反，直接核销法会等几年后客户真破产那天突然砸出一大笔亏损，导致利润大起大落且违背配比原则。',
      },
      intuitionExplanation:
        '财报和税表目的完全不同：投资人怕你盲目乐观高估利润，所以 GAAP 逼你趁早估计坏账；税务局怕你故意装穷少交税，所以 IRS 必须看到欠条真的作废（直接核销）才肯给你减税。',
    },
  ],
};
