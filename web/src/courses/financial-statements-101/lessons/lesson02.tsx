import type { LessonDefinition } from '../../../shell/types';
import { CalloutBox } from '../../../shell/ui/CalloutBox';
import { Sim02AccrualVsCash } from '../components/Sim02AccrualVsCash';

export const lesson02: LessonDefinition = {
  id: 'lesson-02-accrual-vs-cash',
  number: 2,
  shortTitle: '权责发生制 vs 现金流',
  title: '第 2 课：权责发生制 vs 现金流——为什么盈利扩张也会资金断链？',
  tagline:
    '利润表按权利与义务的转移记账，现金流量表按银行实际收付记账；两条时间轴错位时，高速盈利的公司同样可能耗尽现金。',
  estimatedMinutes: 16,
  coreTakeaway:
    '权责发生制将收入与相关成本匹配在同一会计期间，而快速扩张叠加较长的应收与存货周转天数会令净营运资本增量（ΔNWC）持续吞噬现金，形成“净利润为正、经营现金流为负”的剪刀差。',
  visualMode: 'interactive',
  renderBody: () => (
    <>
      <section className="lesson-section">
        <h2>1. 现代会计为何采用权责发生制，而非简单的收付记账</h2>
        <p>
          若只按银行实际收付款记账，跨期生产与赊销的经营表现会被严重扭曲。一家造船厂在 2024 年支付全部钢材与人工成本、2025 年交船收尾款，收付记账会显示其 2024 年巨亏、2025 年暴利，掩盖了真实的年度经营效率。
        </p>
        <p>
          因此现代会计准则确立了<strong>权责发生制（Accrual Basis）</strong>的两项基本原则：
        </p>
        <ul>
          <li>
            <strong>收入确认原则：</strong>商品交付或服务履约完成时即确认当期收入，无论货款是否到账。
          </li>
          <li>
            <strong>配比原则（Matching Principle）：</strong>为获取该笔收入消耗的原料、房租、折旧及预期坏账，必须同步计入同一期间的成本费用。
          </li>
        </ul>
      </section>

      <section className="lesson-section">
        <h2>2. 连接净利润与经营现金流的桥梁：营运资本与 CCC</h2>
        <p>
          净利润与经营现金流（CFO）走的是两套时间表，财务分析用一条恒等式将二者精确衔接：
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
          折旧摊销（<strong>D&amp;A</strong>）分摊的是历史设备支出，当期并未再度流出银行现金，因此需加回；符号 <strong>Δ</strong> 表示期末较期初的净变化量。
        </p>
        <p>
          净营运资本定义为 <code>NWC = 应收账款 + 存货 − 应付账款</code>，其变动方向直接决定营运环节占用还是释放现金：
        </p>
        <div className="compare-grid">
          <div className="compare-card">
            <h4 style={{ marginBottom: '0.4rem', color: 'var(--accent-danger)' }}>占用现金的营运资产（符号为负）</h4>
            <p style={{ fontSize: '0.88rem', marginBottom: 0 }}>
              <strong>应收账款</strong>与<strong>存货</strong>每增加 1 元，意味着对应现金被锁定在未收回货款或库存商品中，等额扣减 CFO。
            </p>
          </div>
          <div className="compare-card">
            <h4 style={{ marginBottom: '0.4rem', color: 'var(--accent-positive)' }}>提供资金的营运负债（符号为正）</h4>
            <p style={{ fontSize: '0.88rem', marginBottom: 0 }}>
              <strong>应付账款</strong>与<strong>预收账款</strong>每增加 1 元，意味着企业无息占用了上游供应商或下游客户的资金，等额增厚 CFO。
            </p>
          </div>
        </div>
        <p>
          将三项周转天数合并，即得衡量资金垫付周期的<strong>现金转化周期（CCC = DIO + DSO − DPO）</strong>——存货周转天数（DIO）加上应收周转天数（DSO），再减去应付周转天数（DPO）。此外，供应商早付条款常隐含极高融资成本：如 <code>2/10, net 30</code> 下放弃 2% 折扣以换取额外 20 天账期，按 360 天单利年化（APR 口径）高达 <strong>36.73%</strong>。
        </p>
      </section>

      <section className="lesson-section">
        <h2>3. 互动模拟：营运资本剪刀差与 2/10 net 30 账期测算</h2>
        <p>
          调节营收增速与收付款天数，观察盈利扩张如何消耗现金，并测算商业信用条款的隐含年化利率。
        </p>

        <Sim02AccrualVsCash />
      </section>

      <section className="lesson-section">
        <h2>4. 真实案例与坏账会计边界</h2>
        <p>
          教科书常用 <strong>Clear Lake 体育用品</strong>说明账期错配风险：该公司全年预计净利 <strong>$47,653</strong>，但因 90 天收款期与 30 天付款期错配，3 月单月即出现 <strong>-$13,000</strong> 现金缺口；销售额跌至 60% 时，受固定费用刚性拖累，净利跌幅逾 65% 至 <strong>$16,391</strong>。
        </p>

        <CalloutBox kind="case" title="真实案例：亚马逊的负现金转化周期与反转边界">
          <p>
            OpenStax 教材剖析的<strong>亚马逊（Amazon）</strong>呈现了完全相反的资金结构：尽管早期账面微利甚至亏损，但依靠极快的存货周转、即时收款与更长的供应商账期，其 <code>CCC</code> 长期为负。
          </p>
          <p>
            在营收持续扩张阶段，负 <code>CCC</code> 让每一次销售增长都自动带来净现金流入，相当于由上游供应商无息提供扩张资本。
          </p>
          <p>
            这一机制存在明确边界：一旦营收突然大幅萎缩，新订单停止而前期积累的巨额应付账款集中到期兑付，负营运资本会迅速反转为剧烈的现金流出。
          </p>
        </CalloutBox>

        <CalloutBox kind="boundary" title="坏账准备的准则冲突：GAAP 备抵法 vs IRS 直接核销法">
          <p>
            为贯彻配比原则，美国通用会计准则（<strong>US GAAP</strong>）要求当期预提<strong>坏账准备（备抵法）</strong>，禁止等客户违约后才确认损失。
          </p>
          <p>
            但预提比例包含主观估计：在教材 <code>Furniture Direct</code> 案例中，同一组数据采用三种合规估算法，分别得出 <strong>$67,500、$59,600、$58,250</strong> 三个坏账费用，也给管理层留下景气年多提、逆境年释放的盈余平滑空间。
          </p>
          <p>
            美国国税局（<strong>IRS</strong>）为防止企业高估坏账避税，报税口径恰恰强制使用<strong>直接核销法</strong>——必须确认账款实际作废才准予税前扣除。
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
        'CCC = DIO + DSO − DPO\n2/10 net 30 隐含单利年化利率 (APR) = [Discount% / (1 − Discount%)] × [360 / (CreditDays − DiscountDays)] = (2% / 98%) × (360 / 20) = 36.73%',
      summary:
        'CCC 刻画现金从掏出去买原料到卖货收回现金之间的垫资天数。当企业为贪图供应商额外 20 天免息账期而放弃 2% 早付折扣时，按 360 天单利年化（APR 口径）高达 36.73%，等价于借入极高息短期贷款。',
      assumptions:
        '采用 OpenStax 商业信用惯例的 360 天单利 APR 口径（若按 18 期复利折算有效年利率 EAR 则为 43.86%；若按 365 天单利计为 37.24%），且企业具备低于该利率的银行授信替代渠道。',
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
        '某消费品牌今年营收增长 40%，利润表净利润 +5,000 万元，但经营现金流（CFO）为 -3,000 万元。最可能的原因是什么？',
      options: [
        '会计核算有误，净利润为正时 CFO 不可能为负',
        '公司放宽经销商账期导致应收账款大增并大量备货囤积存货，净营运资本增量 ΔNWC 耗尽了经营现金',
        '公司购置办公大楼的支出记入了 CFO',
        '公司向股东发放 8,000 万元现金分红拉低了 CFO',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '权责发生制与现金流走的是不同时间轴，高增速企业常出现账面盈利而经营现金流为负的背离。',
        2: '购置办公大楼属于资本开支（CapEx），计入投资现金流 CFI，不影响 CFO。',
        3: '股东分红计入筹资现金流 CFF，同样不影响 CFO。',
      },
      intuitionExplanation:
        '依据 CFO = 净利润 + D&A − ΔNWC，若应收账款与存货的增量超过净利润与折旧之和，经营现金流就会转为负值。',
    },
    {
      id: 'q2-trade-credit-2-10-net-30',
      prompt:
        '供应商开出付款条件“2/10, net 30”（10 天内付款享 2% 折扣，最晚 30 天全额付款）。若银行短期贷款年化利率为 6%，在第 10 天借银行贷款吃下折扣划算，还是拖至第 30 天付全款划算？',
      options: [
        '拖到第 30 天划算，因为额外 20 天账期无需利息',
        '借入年化 6% 银行贷款在第 10 天付清更划算——放弃 2% 折扣换取 20 天账期的隐含年化利率高达 36.73%',
        '两者成本相同，因为 2% 乘以 3 等于 6%',
        '超过 10 天付款即构成债务违约',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '额外 20 天账期并非免费，放弃 2% 现金折扣即是隐含融资代价。',
        2: '按一年 360 天折算包含 18 个 20 天周期，(2% / 98%) × 18 ≈ 36.73%，远高于 6% 银行利率。',
        3: '第 30 天内全额付款属于合规履约，不构成违约，但财务成本极高。',
      },
      intuitionExplanation:
        '用 98 元提前 20 天结清节省的 2 元，相当于 20 天内获得 2.04% 回报；按 360 天折合 18 个周期，年化融资成本高达 36.73%。',
    },
    {
      id: 'q3-amazon-negative-ccc-risk',
      prompt:
        '拥有负现金转化周期（CCC < 0）的公司在扩张期越卖越产生现金。但如果其销售额突然腰斩（-50%），营运资本会发生什么变化？',
      options: [
        '现金流更加充裕，因为无需继续进货',
        '新订单停滞而前期积累的应付账款集中到期兑付，负营运资本会迅速反转为剧烈的现金流出',
        '由于应付账款无息，销售额腰斩后供应商会自动减免欠款',
        'CCC 为负意味着企业永远不会面临现金流风险',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '停止进货后，此前欠供应商的巨额应付账款依然会按期到期支付，而新收款同步骤降。',
        2: '应付账款属于刚性商业债务，到期无法偿还将触发违约风险。',
        3: '负 CCC 仅在营收稳定或扩张时释放现金；一旦规模收缩（ΔAP < 0），ΔNWC 立刻转正消耗现金。',
      },
      intuitionExplanation:
        '负营运资本高度依赖持续增长的销售流入来滚动覆盖到期应付账款；一旦营收急剧萎缩，前期占用的上游资金集中到期偿付，现金流会迅速承压。',
    },
    {
      id: 'q4-bad-debt-allowance-vs-irs',
      prompt:
        '为何上市公司财报（US GAAP）要求采用“备抵法”预提坏账准备，而向美国国税局（IRS）报税时却强制要求“直接核销法”？',
      options: [
        '财报侧重配比原则，需提前估计可能无法收回的账款；税务局防范企业高估坏账避税，要求确认实际无法收回后才准予税前扣除',
        '因为备抵法违背会计恒等式，会导致资产负债表失衡',
        '因为 IRS 规定上市公司不得发生任何坏账',
        '因为直接核销法能使各期净利润更加平滑',
      ],
      correctIndex: 0,
      optionFeedback: {
        1: '备抵法通过“坏账准备”备抵科目入账，严格保持会计恒等式平衡。',
        2: 'IRS 允许核销坏账，但不允许按主观预估比例提前抵扣税前利润。',
        3: '直接核销法在客户违约当期一次性确认大额损失，反而会导致利润波动加剧并违背配比原则。',
      },
      intuitionExplanation:
        '财务报告与税务申报目标不同：GAAP 防范高估利润，要求当期合理预提；IRS 防范人为压低应税所得，因此必须看到实际坏账证据才允许抵税。',
    },
  ],
};
