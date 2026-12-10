import type { LessonDefinition } from '../../../shell/types';
import { CalloutBox } from '../../../shell/ui/CalloutBox';
import { Sim05CashFlowFcf } from '../components/Sim05CashFlowFcf';

export const lesson05: LessonDefinition = {
  id: 'lesson-05-cash-flow-fcf',
  number: 5,
  shortTitle: '现金流画像与 FCF',
  title: '第 5 课：现金流量表与自由现金流 FCF——企业生命周期 8 种画像与准则幻觉',
  tagline:
    '净利润可以靠会计估计修饰，现金流量表上的（CFO, CFI, CFF）三个正负号却把一家公司处于“青春期、印钞期还是濒死变卖家产期”暴露无遗。',
  estimatedMinutes: 17,
  coreTakeaway:
    '经营（CFO）、投资（CFI）、筹资（CFF）三段现金流的 8 种正负号组合精准刻画企业生命周期；企业自由现金流 FCFF 与股权自由现金流 FCFE 有着严格的代数等价桥梁，切忌把“砍掉维保投资”或 IFRS（IAS 7）重分类制造的假 FCF 当作真金白银。',
  renderBody: () => (
    <>
      <section className="lesson-section">
        <h2>1. 把企业当成一个人：三段现金流的正负号就是它的“体检 X 光片”</h2>
        <p>
          现金流量表把公司银行卡里一年进出的所有真金白银分成三大板块：<strong>经营活动（CFO）</strong>靠主业卖货赚的钱；<strong>投资活动（CFI）</strong>买厂房设备或变卖资产的钱；<strong>筹资活动（CFF）</strong>找银行借钱、发股票或还债分红的钱。
        </p>
        <p>
          每一段只有“净流入（+）”或“净流出（-）”两种可能，合起来一共 <code>2 × 2 × 2 = 8</code> 种组合——记住下面这 4 种最经典的生命周期画像，扫一眼就能给任何公司定性：
        </p>

        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>(CFO, CFI, CFF)</th>
                <th>企业生命周期画像</th>
                <th>大白话解读</th>
                <th>核心排雷重点</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="mono"><strong>(+, -, -)</strong></td>
                <td><strong>成熟现金牛（Cash Cow）</strong></td>
                <td>主业猛赚现金，投点钱维护产能，剩下的拿去还债、分红、回购</td>
                <td>查是否靠砍掉维护性 CapEx 伪装高 FCF</td>
              </tr>
              <tr>
                <td className="mono"><strong>(+, -, +)</strong></td>
                <td><strong>高速扩张成长期</strong></td>
                <td>主业已经赚钱，但建新厂并购胃口更大，还得外部借钱/募资补缺口</td>
                <td>盯紧 ROIC &gt; WACC，别越扩越亏</td>
              </tr>
              <tr>
                <td className="mono"><strong>(-, -, +)</strong></td>
                <td><strong>初创烧钱建设期</strong></td>
                <td>主业还没盈利、同时砸钱建基础设施，全靠融资输血续命</td>
                <td>一旦融资窗口关闭，现金还能烧几个月？</td>
              </tr>
              <tr>
                <td className="mono"><strong>(-, +, +) / (-, +, -)</strong></td>
                <td><strong>困境续命 / 清算缩表</strong></td>
                <td>主业持续失血，被迫贱卖资产或子公司（CFI&gt;0）来凑钱借新还旧或被债主划走还债</td>
                <td>极高危信号：资产卖光之日就是违约之时</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className="lesson-section">
        <h2>2. 自由现金流到底“自由”在哪？分清 FCFF 与 FCFE 两条精确公式</h2>
        <p>
          很多人听过“自由现金流 FCF = CFO − CapEx”，但一做正式估值模型就搞混：这算出来的到底属于<strong>全体资本提供者（债主 + 股东）</strong>，还是只属于<strong>股东自己</strong>？
        </p>
        <p>
          看清 US GAAP 下的关键细节：<strong>GAAP 已经提前把“税后现金利息”从 CFO 里扣掉了！</strong>因此两条严谨口径必须严格区分：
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
              只有当公司完全无债（<code>Interest = 0</code>）时，<code>CFO − CapEx</code> 才刚好等于 <code>FCFF</code>；估值时搭配企业综合融资成本 <strong>WACC</strong>（第 7 课详拆）。
            </p>
          </div>
          <div className="compare-card">
            <h4 style={{ marginBottom: '0.4rem', color: 'var(--accent-primary)' }}>
              ② 股权自由现金流 FCFE（归股东自己）
            </h4>
            <p className="mono" style={{ fontSize: '0.8rem', marginBottom: '0.4rem' }}>
              FCFE = FCFF − Interest(1 − t) + NetBorrowing
            </p>
            <p className="mono" style={{ fontSize: '0.8rem', marginBottom: '0.4rem' }}>
              &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;≡ CFO − CapEx + NetBorrowing
            </p>
            <p style={{ fontSize: '0.83rem', marginBottom: 0 }}>
              付完债主利息、买完必要设备、加上净借新还旧后真正能拿去分红回购的钱；估值时搭配股东要求回报率 <strong>kₑ</strong>（第 7 课详拆）。
            </p>
          </div>
        </div>
      </section>

      <section className="lesson-section">
        <h2>3. 动手实验室：8 种生命周期切换 + 抓出“砍维保借钱分红”的伪现金牛</h2>
        <p>
          在下面实验室里，点击顶部 8 张画像卡片可以一秒体会不同生命阶段企业的现金流结构；默认载入的是一家靠停掉设备维护、偷偷借债发高股息的“伪现金牛”：
        </p>
        <ol>
          <li>
            <strong>观察双路径 0 误差校验：</strong>在「8 种画像与 FCFF/FCFE 诊断」标签拖动任何滑块，底部都会同步展示从 <code>EBIT(1-t)</code> 和从 <code>CFO</code> 两条路算出的 FCFF，两者代数误差严格为 <code>0</code>。
          </li>
          <li>
            <strong>切换「GAAP vs IFRS (IAS 7) &amp; 雷曼案」标签：</strong>一键切换 US GAAP 与国际会计准则，亲眼看 <code>World-Wide Co.</code> 怎么仅靠挪动利息位置把表观 FCF 拉高 <code>+14%</code>！
          </li>
        </ol>

        <Sim05CashFlowFcf />
      </section>

      <section className="lesson-section">
        <h2>4. 真实案例与准则边界：雷曼的假稳健、思科的 38 倍再投资与 IAS 7 魔术</h2>

        <CalloutBox kind="case" title="2005–2007 雷曼兄弟：利润涨、现金多，为什么 2008 年还是破产？">
          <p>
            OpenStax《Financial Accounting》专门剖析了<strong>雷曼兄弟（Lehman Brothers）</strong>倒台前的财报：2005 至 2007 年雷曼净利润从 <strong>31 亿美元（$3.1B）稳健涨至 41 亿美元（$4.1B）</strong>，2007 年末账上现金看似高达 <strong>72 亿美元（$7.2B）</strong>。
          </p>
          <p>
            但翻开现金流量表却是触目惊心的警报：雷曼的<strong>经营现金流与自由现金流连续多年巨额为负</strong>！新增现金全靠拿债券抵押向市场借的短期回购融资（Repo，并非股票回购）撑着，2008 年融资窗口一关当场倒闭。
          </p>
          <p>
            同样要注意“广义再投资”盲区：<strong>思科（Cisco）</strong>现金流量表表面净 CapEx 只有 <strong>9,800 万美元（$98M）</strong>（$584M − $486M）。
          </p>
          <p>
            但 Damodaran 加上研发资本化净增量与换股/现金并购支出（+$2,516M）后，思科真实净再投资高达 <strong>37.23 亿美元（$3,723M，表面数字的 38 倍！）</strong>。
          </p>
        </CalloutBox>

        <CalloutBox kind="boundary" title="跨国必踩陷阱：国际准则 IAS 7 合法把 FCF 变胖 +14%">
          <p>
            对比美股与非美公司 FCF 时，务必检查附注里的利息分类！美国通用会计准则（<strong>US GAAP</strong>）死死把支付利息、收到利息与股息全锁在经营现金流 <code>CFO</code> 中。
          </p>
          <p>
            而国际会计准则第 7 号《现金流量表》准则（<strong>IFRS / IAS 7</strong>）允许公司把“支付利息”归入筹资 <code>CFF</code>、把“收到利息与股息”归入投资 <code>CFI</code>。
          </p>
          <p>
            在教材 <code>World-Wide Co.</code> 案例中，一分钱现金也没多赚，仅凭 IFRS 挪动科目位置，表观 FCF 就从 <strong>$1.50M 暴增 14% 至 $1.71M</strong>！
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
        '你打开一家传统制造上市公司的现金流量表，看到三行符号分别是：CFO = -3 亿元、CFI = +5 亿元（靠卖厂房和子公司）、CFF = -1.5 亿元（被银行划走还贷）。这家公司大概率处于什么状态？',
      options: [
        '健康成熟现金牛，正在大举分红回馈股东',
        '高速成长期独角兽，正在积极扩建产能',
        '极高危的“清算偿债缩表期”——主业持续失血，只能被迫贱卖核心资产给债主还债',
        '正在囤积战争现金储备准备发起跨国并购',
      ],
      correctIndex: 2,
      optionFeedback: {
        0: '成熟现金牛是 (+, -, -)：主业自己赚钱、适度投资扩产、有余力还债分红。这家公司主业在赔钱，CFI 正数全是卖祖产得来的！',
        1: '高速成长期是 (+, -, +) 或 (-, -, +)，投资现金流应该是负数（买地建厂），而不是靠卖厂凑钱。',
        3: '囤现备战期通常三项都是正号 (+, +, +)，且主业造血 CFO > 0。',
      },
      intuitionExplanation:
        '记住三段现金流口诀：CFI > 0 不是“投资赚钱了”，往往是“变卖固定资产或股权回血”！一旦主业 CFO < 0 又在靠卖资产还债（(-, +, -)），说明公司已经走进变卖家当度日的末期。',
    },
    {
      id: 'q2-fcff-vs-cfo-capex',
      prompt:
        '某美股公司（遵循 US GAAP）今年经营现金流 CFO = $1,000 万，资本开支 CapEx = $300 万，当期实际支付现金利息 $80 万（公司有效税率 25%）。请问该公司严格意义上的“企业自由现金流 FCFF”是多少？',
      options: [
        '$700 万，因为永远等于 CFO − CapEx',
        '$760 万——因为 US GAAP 的 CFO 已经提前扣掉了税后利息 $60 万 [80×(1-25%)]，计算归属全体股债投资人的 FCFF 必须加回这 $60 万',
        '$620 万，还要再扣一次 $80 万利息',
        '$1,000 万，计算 FCFF 不需要扣减 CapEx',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '只有在公司“零负债、零利息”时，CFO − CapEx 才刚好等于 FCFF！有债公司在 US GAAP 下把税后利息扣在 CFO 里了，而 FCFF 是付利息之前的全体资本现金流。',
        2: '再扣一次就等于把利息扣了两遍！',
        3: '自由现金流必须扣除维持和扩张业务所需的 CapEx，否则就混淆了 CFO 和 FCF。',
      },
      intuitionExplanation:
        '切勿把“CFO − CapEx”无条件当成万能公式！在 US GAAP 下，CFO − CapEx 其实是无新借债时的“股权现金流（已付完债主利息）”；要算出全公司共有的 FCFF 拿去配 WACC，必须把税后利息 $60 万加回来（$1,000 − $300 + $60 = $760 万）。',
    },
    {
      id: 'q3-ias7-ifrs-illusion',
      prompt:
        '你对比两家业务一模一样的高负债化工巨头：美国 A 公司按 US GAAP 编制报表，欧洲 B 公司按 IFRS（IAS 7）将全部巨额利息支出归入了筹资现金流 CFF。如果你直接用未经调整的“CFO − CapEx”比谁更赚钱，会发生什么偏差？',
      options: [
        '美国 A 公司的表面 FCF 会显得比欧洲 B 公司更高',
        '欧洲 B 公司的表面 CFO 和 FCF 会凭空比 A 公司高出一大截（如 World-Wide Co. 案例平白高出 +14%），哪怕两家公司实际赚的现金分毫未差',
        '两者完全不受影响，因为利息支出不涉及现金流动',
        '欧洲 B 公司的净利润也会跟着同步暴涨 14%',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '恰恰相反！美国 GAAP 强制把利息支出锁死在 CFO 里扣减，所以 A 公司的 CFO 看起来更小、更保守。',
        2: '现金利息是实打实的现金流出，只是在三段现金流之间“搬了家”。',
        3: 'IAS 7 只是现金流量表内部分类，不影响利润表上的净利润，也不改变总现金变动。',
      },
      intuitionExplanation:
        '这就是为什么专业分析师做跨国同业对比时，从不盲信软件直接拉出来的“FCF”榜单——IFRS 允许把利息支出搬进 CFF，一秒钟就能让经营现金流和表面 FCF 显得漂亮得多，却没多赚一分钱！',
    },
    {
      id: 'q4-fake-cash-cow-capex',
      prompt:
        '新任 CEO 上任后大砍工厂设备更新维护开支（把 CapEx 从每年必需的 8,000 万压到 2,000 万），同时借入 4,000 万新债，用来维持每年 1.1 亿的高额分红与回购，对外宣称自己是“高股息现金牛”。最贴切的排雷结论是？',
      options: [
        '确实是管理有方的真现金牛，帮股东省下了 6,000 万开支',
        '这是典型的“伪现金牛”陷阱：一边吃设备老化老本透支未来产能（CapEx < 维护底线），一边偷偷借债发分红，不可持续',
        '只要账上还有银行现金能把 1.1 亿分红发出去，就说明公司非常健康',
        '只要 CFF 是负数，就能证明分红全由主业盈利覆盖',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '省掉必需的机器保养费就像为了今年多存钱而十年不给汽车换机油，短期好看，后面等着引擎报废大修吧！',
        2: '借新债发分红短期确实能发出钱，但这等价于拿未来的债务买今天的虚假高股息率。',
        3: '判断分红是否可持续，必须比较“真实 FCFF（含足额维护 CapEx）”是否 ≥ “分红 + 回购总额”。',
      },
      intuitionExplanation:
        '遇到异常高股息或突然飙升的自由现金流，先问一句“CapEx 跌破折旧与历史维护水平了吗？净借款增加发分红了吗？”——这两问能帮你躲开绝大多数消费与传统工业股的高股息价值陷阱。',
    },
  ],
};
