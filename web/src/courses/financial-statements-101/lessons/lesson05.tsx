import type { LessonDefinition } from '../../../shell/types';
import { CalloutBox } from '../../../shell/ui/CalloutBox';
import { Fig05CashFlowFcf } from '../components/Fig05CashFlowFcf';

export const lesson05: LessonDefinition = {
  id: 'lesson-05-cash-flow-fcf',
  number: 5,
  shortTitle: '现金流画像与 FCF',
  title: '第 5 课：现金流量表与自由现金流 FCF——企业生命周期画像与准则差异',
  tagline:
    '净利润受会计估计影响，而经营、投资、筹资三段现金流的正负组合直接刻画了企业所处的生命周期与资金来源。',
  estimatedMinutes: 17,
  coreTakeaway:
    '（CFO, CFI, CFF）的 8 种符号组合对应不同的企业成长与偿债阶段；企业自由现金流 FCFF 与股权自由现金流 FCFE 存在严格的代数转换桥梁，分析时须警惕削减维保开支与 IFRS（IAS 7）利息重分类制造的失真。',
  visualMode: 'diagram',
  renderBody: () => (
    <>
      <section className="lesson-section">
        <h2>1. 三段现金流的八种生命周期组合</h2>
        <p>
          现金流量表将全年现金收支划分为三大板块：<strong>经营活动（CFO）</strong>记录主业收现，<strong>投资活动（CFI）</strong>记录资本开支与资产处置，<strong>筹资活动（CFF）</strong>记录举债、发股、还债与分红。
        </p>
        <p>
          三段各有净流入（+）或净流出（-）两种状态，共构成 <code>2³ = 8</code> 种组合。以下四类画像覆盖了绝大多数上市公司的典型阶段：
        </p>

        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>(CFO, CFI, CFF)</th>
                <th>生命周期阶段</th>
                <th>资金流向特征</th>
                <th>核心核查点</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="mono"><strong>(+, -, -)</strong></td>
                <td><strong>成熟现金牛</strong></td>
                <td>主业稳定产现，适度投入维护产能，余款用于还债、分红或回购</td>
                <td>核查是否靠削减维护性 CapEx 虚增 FCF</td>
              </tr>
              <tr>
                <td className="mono"><strong>(+, -, +)</strong></td>
                <td><strong>扩张成长期</strong></td>
                <td>主业已正向造血，但扩产与并购需求更大，仍须外部融资补足</td>
                <td>核查新增资本回报 ROIC 是否高于 WACC</td>
              </tr>
              <tr>
                <td className="mono"><strong>(-, -, +)</strong></td>
                <td><strong>初创投入期</strong></td>
                <td>主业尚未盈利且持续资本开支，现金流依赖外部股权或债权输血</td>
                <td>测算融资窗口收紧时的现金跑道月数</td>
              </tr>
              <tr>
                <td className="mono"><strong>(-, +, +) / (-, +, -)</strong></td>
                <td><strong>困境续命 / 清算缩表</strong></td>
                <td>主业持续失血，被迫变卖资产或子公司（CFI &gt; 0）维持运转或还债</td>
                <td>高危信号：可售资产耗尽即面临违约</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className="lesson-section">
        <h2>2. 分清自由现金流的两个口径：FCFF 与 FCFE</h2>
        <p>
          实务中常把 <code>CFO − CapEx</code> 统称为自由现金流，但在正式估值时必须明确现金流归属全体资本提供者还是仅归属股东。关键在于 <strong>US GAAP 已将税后现金利息提前计入 CFO 扣减</strong>，因此两条公式严格区分：
        </p>
        <div className="compare-grid">
          <div className="compare-card">
            <h4 style={{ marginBottom: '0.4rem', color: 'var(--accent-positive)' }}>
              ① 企业自由现金流 FCFF（归债主 + 股东）
            </h4>
            <p className="mono" style={{ fontSize: '0.8rem', marginBottom: '0.4rem' }}>
              FCFF = EBIT(1 − t) + D&amp;A − CapEx − ΔNWC
            </p>
            <p className="mono" style={{ fontSize: '0.8rem', marginBottom: '0.4rem' }}>
              &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;≡ CFO + Interest(1 − t) − CapEx
            </p>
            <p style={{ fontSize: '0.83rem', marginBottom: 0 }}>
              仅当公司无有息负债（<code>Interest = 0</code>）时，<code>CFO − CapEx</code> 才等于 <code>FCFF</code>；估值时须匹配综合资本成本 <strong>WACC</strong>（第 7 课）。
            </p>
          </div>
          <div className="compare-card">
            <h4 style={{ marginBottom: '0.4rem', color: 'var(--accent-primary)' }}>
              ② 股权自由现金流 FCFE（归股东）
            </h4>
            <p className="mono" style={{ fontSize: '0.8rem', marginBottom: '0.4rem' }}>
              FCFE = FCFF − Interest(1 − t) + NetBorrowing
            </p>
            <p className="mono" style={{ fontSize: '0.8rem', marginBottom: '0.4rem' }}>
              &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;≡ CFO − CapEx + NetBorrowing
            </p>
            <p style={{ fontSize: '0.83rem', marginBottom: 0 }}>
              扣除债务利息与资本开支、加计净新增借款后可供分红与回购的现金；估值时须匹配股权成本 <strong>kₑ</strong>（第 7 课）。
            </p>
          </div>
        </div>
        <p>
          此外，对于依靠连续收购替代研发的企业，并购支出记在 CFI 而非传统 CapEx，直接套用 <code>CFO − CapEx</code> 会系统性高估真实自由现金流。
        </p>
      </section>

      <section className="lesson-section">
        <h2>3. 图解八种现金流画像与 FCF 跨准则口径桥接</h2>
        <p>
          以下两张图解完整呈现八类生命周期符号矩阵，并拆解 US GAAP 与 IFRS 利息重分类如何改变表观自由现金流。
        </p>

        <Fig05CashFlowFcf />
      </section>

      <section className="lesson-section">
        <h2>4. 真实案例与国际准则重分类边界</h2>

        <CalloutBox kind="case" title="真实案例：2005–2007 雷曼兄弟盈利增长背后的持续经营失血">
          <p>
            2005 至 2007 年，<strong>雷曼兄弟（Lehman Brothers）</strong>账面净利润从 <strong>31 亿美元</strong>稳步增至 <strong>41 亿美元</strong>，2007 年末账面现金余额看似高达 <strong>72 亿美元</strong>。
          </p>
          <p>
            但现金流量表早已发出明确警报：雷曼的<strong>经营现金流与自由现金流连续多年巨额为负</strong>。账面新增现金完全依靠以债券抵押的短期回购融资（Repo）滚动维系，2008 年市场融资窗口关闭后迅速破产。
          </p>
        </CalloutBox>

        <CalloutBox kind="boundary" title="跨准则边界：IFRS（IAS 7）利息重分类如何推高表观 FCF">
          <p>
            跨国对比自由现金流前须核对利息归类。<strong>US GAAP</strong> 强制将支付利息、收到利息与股息全部计入经营现金流 <code>CFO</code>。
          </p>
          <p>
            而国际准则 <strong>IFRS（IAS 7）</strong>允许企业将支付利息划入筹资现金流 <code>CFF</code>、将收到的利息与股息划入投资现金流 <code>CFI</code>。在教材 <code>World-Wide Co.</code> 算例中，企业实际现金流分文未变，仅靠重分类就让表观 FCF 从 <strong>$1.50M 上升 14% 至 $1.71M</strong>。
          </p>
        </CalloutBox>
      </section>
    </>
  ),
  rigorousBasis: [
    {
      title: 'FCFF 与 FCFE 的双路径代数等价恒等式',
      kind: '会计/数学恒等式与央行硬机制',
      formula:
        'FCFF = EBIT(1 − t) + D&A − CapEx − ΔNWC ≡ CFO_GAAP + Interest(1 − t) − CapEx\nFCFE = FCFF − Interest(1 − t) + NetBorrowing ≡ CFO_GAAP − CapEx + NetBorrowing\n三段总平衡：ΔCash ≡ CFO + CFI + CFF',
      summary:
        'US GAAP 下的 CFO 已在计算 Net Income 时扣除了税后利息费用，因此从 CFO 反推企业层面的无杠杆自由现金流（FCFF）必须加回税后利息；而在计算股权自由现金流（FCFE）时直接扣 CapEx 并加回净举债即可。',
      assumptions: 'CFO 采用 US GAAP 口径（现金利息计入经营现金流）；无优先股股利或其他非典型资本工具调整。',
      boundaries: '若标的公司采用 IFRS 并将支付利息归入 CFF，则其 CFO 已未扣利息，从 CFO 算 FCFF 时切勿重复加回利息！',
      citations: ['[DCF1, p.145-156]', '[OPF, p.156-160]'],
    },
    {
      title: '并购与研发还原后的广义再投资（Cisco 38 倍差异实证）',
      kind: '实证统计规律',
      formula: 'Cisco 传统净 CapEx = $584M − $486M = $98M；加回 R&D 资本化净增量及并购支出 $2,516M 后真实净再投资 = $3,723M (38x)',
      summary:
        '依赖连续收购小公司替代自主研发的科技巨头，会把成长成本记在 CFI“并购支付”甚至“股权换购”里而非传统 CapEx；直接套用 CFO - CapEx 会系统性高估其真实自由现金流。',
      assumptions: '企业以连续外延并购作为核心增长驱动模式。',
      boundaries: '偶发性大型战略并购不应直接机械年化外推，而应取多年移动平均并结合目标 ROIC 评估。',
      citations: ['[DCF1, p.145-147]'],
    },
    {
      title: '企业生命周期 8 种 (CFO, CFI, CFF) 现金流组合诊断法则',
      kind: '实战经验法则',
      formula: '2³ = 8 种符号画像：成熟现金牛 (+, -, -)、扩张成长 (+, -, +)、初创烧钱 (-, -, +)、困境续命 (-, +, +)、清算缩表 (-, +, -) 等',
      summary:
        '通过三段现金流符号的排列组合，可快速定位企业所处的生命周期阶段与资金依赖来源，防范高净利润背后的经营失血（如 Lehman 2005–2007）。',
      assumptions: '正常年度经营周期；单季或单年可能因大型一次性并购/退税造成符号短期跳变。',
      boundaries: '必须与维护性 CapEx 及净举债配合判断——通过削减维保开支制造的 (+, -, -) 属于短视“伪现金牛”。',
      citations: ['[OFA, p.900-901]', '[OPF, p.156-160]'],
    },
    {
      title: 'US GAAP vs IFRS (IAS 7) 现金流重分类对表观 FCF 的扭曲',
      kind: '学派争议/经验法则',
      formula: 'World-Wide Co. 案例：US GAAP FCF = $1.50M → IFRS (IAS 7) 重分类 $0.20M 付息等项目后 FCF = $1.71M (+14.0%)',
      summary:
        'IAS 7 允许企业在经营、投资与筹资活动间灵活归类利息支出、利息收入与股息收入，致使高负债 IFRS 公司的表面 CFO 与简易 FCF 系统性高于可比美企，跨准则对比前必须统一口径拉平。',
      assumptions: '跨国对比采用 US GAAP 与 IFRS 报告的可比公司。',
      boundaries: '企业真实创造的净现金流 ΔCash 在两种准则下完全一致，改变的仅仅是 CFO/CFI/CFF 内部划分。',
      citations: ['[OFA, p.902-903]'],
    },
  ],
  quizzes: [
    {
      id: 'q1-lifecycle-distress',
      prompt:
        '某制造公司现金流量表显示：CFO = -3 亿元、CFI = +5 亿元（出售厂房与子公司）、CFF = -1.5 亿元（偿还贷款）。该公司最可能处于什么阶段？',
      options: [
        '成熟现金牛阶段，正大举回馈股东',
        '高速成长期，正积极扩建产能',
        '高危的清算缩表期——主业持续失血，被迫变卖核心资产偿还债务',
        '现金储备积累期，准备发起跨国并购',
      ],
      correctIndex: 2,
      optionFeedback: {
        0: '成熟现金牛应呈现 (+, -, -)，主业稳定产现而非依赖出售资产。',
        1: '成长期通常表现为 (+, -, +) 或 (-, -, +)，投资现金流为负而非正。',
        3: '现金积累期通常主业造血 CFO > 0，并非主业持续流出。',
      },
      intuitionExplanation:
        'CFI > 0 往往来自处置固定资产或股权；当主业 CFO < 0 且依赖变卖资产偿债时，即呈现 (-, +, -) 的缩表末期特征。',
    },
    {
      id: 'q2-fcff-vs-cfo-capex',
      prompt:
        '某美股公司（遵循 US GAAP）经营现金流 CFO = $1,000 万，CapEx = $300 万，当期支付现金利息 $80 万（有效税率 25%）。严格口径下的企业自由现金流 FCFF 是多少？',
      options: [
        '$700 万，因为 FCFF 恒等于 CFO − CapEx',
        '$760 万——US GAAP 的 CFO 已扣除税后利息 $60 万 [80×(1-25%)]，计算全体资本共享的 FCFF 须加回这 $60 万',
        '$620 万，还需再扣一次 $80 万利息',
        '$1,000 万，FCFF 无需扣减 CapEx',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '仅当企业零负债、零利息时，CFO − CapEx 才等于 FCFF；有息债务下须加回税后利息。',
        2: '再扣一次会导致利息被重复扣减。',
        3: '自由现金流必须扣除维持和扩张所需的资本开支 CapEx。',
      },
      intuitionExplanation:
        'US GAAP 下的 CFO − CapEx 反映无新举债时的股权层面现金流；还原归属债主与股东共同的 FCFF 时，须加回税后利息 $60 万，得 $760 万。',
    },
    {
      id: 'q3-ias7-ifrs-illusion',
      prompt:
        '对比经营完全相同的两家高负债化工公司：美国 A 公司遵循 US GAAP，欧洲 B 公司按 IFRS（IAS 7）将全部利息支出归入筹资现金流 CFF。直接比较未经调整的“CFO − CapEx”会产生什么偏差？',
      options: [
        '美国 A 公司的表面 FCF 显得高于欧洲 B 公司',
        '欧洲 B 公司的表面 CFO 与 FCF 会显著高于 A 公司（如 World-Wide Co. 高出 14%），而两者实际创造的现金完全相同',
        '两者毫无差异，因为利息支出不涉及现金流动',
        '欧洲 B 公司的净利润同步上升 14%',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '方向相反：US GAAP 强制把利息支出锁在 CFO 中扣减，因此 A 公司表面 CFO 更低。',
        2: '现金利息属于真实资金流出，只是在三段现金流之间的归类不同。',
        3: 'IAS 7 仅改变现金流量表内部归类，不影响净利润与总现金变动。',
      },
      intuitionExplanation:
        '跨国对比自由现金流前须统一利息分类口径，否则 IFRS 下归入 CFF 的利息支出会让表观 CFO 与 FCF 系统性虚高。',
    },
    {
      id: 'q4-fake-cash-cow-capex',
      prompt:
        '某公司管理层将年度设备维护 CapEx 从必需的 8,000 万压低至 2,000 万，同时净增 4,000 万新债，以维持 1.1 亿元分红与回购。最恰当的诊断是什么？',
      options: [
        '高效的现金牛，为股东节约了 6,000 万开支',
        '不可持续的伪现金牛：既透支了设备维保底座（CapEx 低于维护底线），又依赖借债支撑分红',
        '只要账面现金足够发出 1.1 亿元分红，即证明财务稳健',
        '只要 CFF 为负，即证明分红完全来自主业造血',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '削减必需的维护性资本开支只是透支未来产能，后续将面临设备老化与更大规模的更新支出。',
        2: '举债维持高派息等于用未来偿债义务换取当期股息率，缺乏可持续性。',
        3: '判断派息可持续性须核查包含足额维护 CapEx 后的真实 FCFF 是否覆盖分红与回购总额。',
      },
      intuitionExplanation:
        '面对异常飙升的 FCF 或高股息率，须同步核对 CapEx 是否跌破折旧与历史维保水平，以及是否出现净举债派息。',
    },
  ],
};
