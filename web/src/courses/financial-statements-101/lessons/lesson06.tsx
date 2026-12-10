import type { LessonDefinition } from '../../../shell/types';
import { CalloutBox } from '../../../shell/ui/CalloutBox';
import { Sim06DupontRoe } from '../components/Sim06DupontRoe';

export const lesson06: LessonDefinition = {
  id: 'lesson-06-dupont-roe',
  number: 6,
  shortTitle: '杜邦分析与 ROE 拆解',
  title: '第 6 课：ROE 的三种基因——同样赚 26%，是真护城河还是在走钢丝？',
  tagline:
    '别被单一的净资产收益率（ROE）数字骗了：把 ROE 拆成“赚得多、卖得快、借得多”三根杠杆，一眼看穿谁是 Costco 式印钞机，谁是雷曼兄弟式纸牌屋。',
  estimatedMinutes: 15,
  coreTakeaway:
    '杜邦恒等式把 ROE 严格拆解为“净利率 × 总资产周转率 × 权益乘数”。高 ROE 既可以来自定价权或极速周转，也可以靠危险的借债注水撑起；只有当税前资产回报率（ROA_pretax）高于税前借款利率（Kd）时，加杠杆才会增厚 ROE，否则在衰退期杠杆会瞬间反噬并绞杀股东权益。',
  renderBody: () => (
    <>
      <section className="lesson-section">
        <h2>1. 一场开店实验：同样 25% 回报率，三种完全不同的生意</h2>
        <p>
          假设你在同一条商业街考察三家今年都能给股东赚回 <strong>25% 净资产收益率（ROE）</strong> 的公司。
        </p>
        <p>
          很多人看一眼榜单就下结论：“这三家公司赚钱能力差不多嘛！”但只要走进后台翻开账本，你会发现它们简直来自三个不同的星球：
        </p>
        <div className="compare-grid">
          <div className="compare-card">
            <h4 style={{ marginBottom: '0.4rem', color: 'var(--accent-primary)' }}>1. 奢侈品 / 软件型（靠暴利）</h4>
            <p style={{ fontSize: '0.88rem', marginBottom: 0 }}>
              每一百元收入净赚 <code>25 元</code>，一年慢悠悠只周转 <code>0.8 次</code>，几乎不借债——靠品牌护城河和超高毛利稳稳赚钱。
            </p>
          </div>
          <div className="compare-card">
            <h4 style={{ marginBottom: '0.4rem', color: 'var(--accent-positive)' }}>2. 仓储超市型（靠周转）</h4>
            <p style={{ fontSize: '0.88rem', marginBottom: 0 }}>
              每一百元收入只赚 <code>2.8 元</code> 薄利，但货架一年清空好几轮（<code>3.3x</code> 周转）——像 Costco 一样靠极速资金流转取胜。
            </p>
          </div>
          <div className="compare-card">
            <h4 style={{ marginBottom: '0.4rem', color: 'var(--accent-danger)' }}>3. 赌徒高杠杆型（靠借债）</h4>
            <p style={{ fontSize: '0.88rem', marginBottom: 0 }}>
              生意本身极平庸，一百元资产一年才赚 <code>1 元</code>，但它敢借 <code>24 倍</code> 的外债来硬凑出 25% 表面 ROE——一旦风吹草动就爆仓。
            </p>
          </div>
        </div>
        <p>
          一个世纪前，美国杜邦公司的财务团队发明了一个天才拆解法，把 ROE 精确写成三个乘数的积：
        </p>
        <ul>
          <li>
            <strong>净利率（Net Margin = 净利润 ÷ 营收）：</strong>衡量“卖一百块货能落袋多少钱”，代表<strong>定价权与成本护城河</strong>。
          </li>
          <li>
            <strong>总资产周转率（Asset Turnover = 营收 ÷ 总资产）：</strong>衡量“一元资产一年能转几圈生意”，代表<strong>运营与供应链效率</strong>。
          </li>
          <li>
            <strong>权益乘数（Equity Multiplier = 总资产 ÷ 股东权益 = 1 + D/E）：</strong>衡量“一元本钱撬动了几元资产”，代表<strong>财务杠杆倍数</strong>。
          </li>
        </ul>
      </section>

      <section className="lesson-section">
        <h2>2. 动手实验：杜邦三因子拆解 &amp; “杠杆反噬”压力沙盒</h2>
        <p>
          下面的实验室完全由纯 TypeScript 杜邦与杠杆恒等式引擎驱动。建议按这 3 步做一次压力实验：
        </p>
        <ol>
          <li>
            <strong>先看默认陷阱：</strong>初始公司靠 <code>3.50x</code> 权益乘数撑出表面不错的 ROE，但一旦拖到 <code>-30% EBIT</code> 冲击，ROE 直接暴跌。
          </li>
          <li>
            <strong>切换历史标本：</strong>点上方「Clear Lake (26.4%)」「Costco 高周转」「雷曼 31x 危局」，对比三类完全不同的净利率、周转率与乘数结构。
          </li>
          <li>
            <strong>挑战低杠杆通关：</strong>把 D/E 压低至 <code>≤ 1.2x</code>，改靠提高营业利润率与资产周转率，让正常 ROE ≥ 18% 且压测 ROE 仍 ≥ 10%。
          </li>
        </ol>

        <Sim06DupontRoe />
      </section>

      <section className="lesson-section">
        <h2>3. 为什么杠杆会“反噬”？五因子拆解与雷曼 31 倍危局</h2>
        <p>
          把三因子里的“净利率”再撕开一层，就得到华尔街最常用的<strong>五因子杜邦分解</strong>：
        </p>
        <p>
          <code>ROE = 税负因子(NI/EBT) × 利息负担(EBT/EBIT) × 营业利润率(EBIT/Sales) × 资产周转率 × 权益乘数</code>
          （其中 <strong>EBT</strong> 是税前利润，即营业利润扣掉银行利息后剩下的利润）。
        </p>
        <p>
          为什么要多拆这一刀？因为三因子会把“借债产生的沉重利息”藏在净利润里，而五因子能一眼抓出那些“经营利润不错，但大部分被债主利息抽干”的企业。
        </p>
        <p>
          从资金成本角度，杠杆究竟是天使还是魔鬼，全看一条死线：<strong>税前资产回报率（ROA_pretax = 税前营业利润 ÷ 总资产）是否大于借款利率（Kd）</strong>。
        </p>

        <CalloutBox kind="case" title="真实历史案例：雷曼兄弟 31x 杠杆幻觉 vs Clear Lake 精准对照">
          <p>
            <strong>2005–2007 年雷曼兄弟（Lehman Brothers）：</strong>表面净利润从 <code>$3.1B</code> 涨至 <code>$4.1B</code>，靠着高达约 <strong>31 倍</strong> 的权益乘数做出亮眼 ROE。
          </p>
          <p>
            可 31 倍杠杆意味着股东自有资金只占总资产的 <code>3.2%</code>。2008 年抵押资产只要下跌区区 <code>3.5%</code>，全部股东权益就被彻底清零，百年投行瞬间破产。
          </p>
          <p>
            <strong>基准对照陷阱（Clear Lake Sporting Goods）：</strong>OpenStax 教材里的 Clear Lake 靠 <code>29.2% × 0.53x × 1.70x</code> 录得 <strong>26.4% ROE</strong>。
          </p>
          <p>
            如果拿宽泛的“娱乐产品行业均值 <code>12.56%</code>”比较，它像是超级明星；但放在精准对标的“线上零售均值 <code>27.05%</code>”里，它其实刚够行业平均线。
          </p>
        </CalloutBox>

        <CalloutBox kind="boundary" title="反洗脑边界：ROE 永远不能脱离行业和会计陷阱单看">
          <ul>
            <li>
              <strong>巨额回购或巨亏会制造“虚假超高 ROE”：</strong>公司大举借债回购注销股票，会让分母“股东权益”大幅缩水甚至变成负数，从而让 ROE 虚假暴涨。
            </li>
            <li>
              <strong>行业基因差异巨大：</strong>2020 年 Damodaran 统计全美行业 ROE 均值仅 <code>8.25%</code>，但医疗机构高达 <code>70.64%</code>，航空业却惨跌至 <code>-47.03%</code>。
            </li>
            <li>
              <strong>商誉减值与轻资产扭曲：</strong>大量研发费用直接费用化（未计入资产）的软件公司，账面权益极小，也会天然拔高表面 ROE。
            </li>
          </ul>
        </CalloutBox>
      </section>
    </>
  ),
  rigorousBasis: [
    {
      title: '杜邦三因子与五因子代数恒等式',
      kind: '会计/数学恒等式与央行硬机制',
      formula:
        '3-Factor: ROE = (Net Income / Sales) × (Sales / Total Assets) × (Total Assets / Equity)\n5-Factor: ROE = (NI / EBT) × (EBT / EBIT) × (EBIT / Sales) × (Sales / Assets) × (Assets / Equity)',
      summary:
        '在总资产与股东权益严格为正的会计期间内，杜邦三因子与五因子分解属于严格代数恒等式（分母与分子依次约分后严格等于 Net Income / Equity），将股东资本回报拆解为经营盈利、资产周转、利息负担、有效税负与财务杠杆五个独立观测窗口。',
      assumptions: '期末（或期初期末平均）资产负债表与期间利润表口径一致，且 Sales > 0、Assets > 0、Equity > 0。',
      boundaries:
        '当公司经历多年巨额亏损或超额股份回购导致账面 Equity 接近零或为负时，ROE 与权益乘数失去经济解读意义；此外未区分经营性负债（如应付账款）与有息债务。',
      citations: ['[OPF, p.193-196]', '[OFA, Appendix A]'],
    },
    {
      title: '同税基财务杠杆增厚/反噬恒等式',
      kind: '会计/数学恒等式与央行硬机制',
      formula:
        'ROE = (1 - t) × [ROA_pretax + (D / E) × (ROA_pretax − Kd_pretax)]\n    = ROA_aftertax_unlevered + (D / E) × (ROA_aftertax_unlevered − Kd_aftertax)',
      summary:
        '在资本仅由有息债务 D 与权益 E 构成、线性税率 t 下，增加杠杆 D/E 能够提高 ROE 当且仅当税前资产回报率严格大于税前债务成本（ROA_pretax > Kd_pretax），或等价地在统一税后口径下无杠杆税后 ROA 大于税后债务成本。',
      assumptions: '线性所得税假设及非经营性无息负债与有息负债已恰当归类；未计入极端违约下的财务困境非线性成本。',
      boundaries:
        '切忌把“税后净资产收益率”直接与“税前借款利率”混比税基；当企业遭遇经营下行导致 EBIT 缩水使 ROA_pretax 跌破 Kd_pretax 时，高 D/E 会以倍数放大股东亏损。',
      citations: ['[OPF, p.193-196]', '[OFA, p.900-901]'],
    },
    {
      title: 'Damodaran 2020 全美分行业 ROE 实证分化规律',
      kind: '实证统计规律',
      formula:
        '全市场均值 8.25% | 医疗设施 70.64% | 杂货零售 30.63% | 系统软件 28.09% | 线上零售 27.05% | 银行 8.22% | 航空 -47.03%',
      summary:
        '2020 年美股横截面实证显示不同商业模式与周期位置下的 ROE 差距逾 110 个百分点。Clear Lake 26.4% 的 ROE 若误对标宽泛的 Recreational Products（12.56%）看似一骑绝尘，但对标精准细分行业 Online Retail（27.05%）则仅属平均水平。',
      assumptions: '基于 2020 年新冠冲击周期下的美国上市公司样本统计（受行业突发顺风/逆风影响）。',
      boundaries: '横截面历史均值随宏观周期剧烈漂移（如航空业在疫情年极端负值），跨期或跨商业模式直接排名 ROE 极易误判。',
      citations: ['[OPF, p.142-158, p.194-196]'],
    },
  ],
  quizzes: [
    {
      id: 'q1-dupont-drivers',
      prompt:
        '甲公司净利率 2.8%、资产周转率 3.3x、权益乘数 1.6x；乙公司净利率 20%、资产周转率 0.5x、权益乘数 1.5x。以下判断哪项最准确？',
      options: [
        '乙公司净利率是甲公司的 7 倍，所以乙公司的 ROE 一定远高于甲公司',
        '甲公司虽然薄利（2.8%），但靠 3.3x 极高周转做出约 14.8% ROE，与乙公司（15.0%）几乎持平，属于典型的“仓储零售高效周转模式”',
        '甲公司净利率太低，说明甲公司随时准备破产，完全没有护城河',
        '因为两家公司权益乘数接近，说明它们的资产周转率肯定也差不多',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '忘了乘上资产周转率！杜邦是三个因子的乘积：2.8% × 3.3 × 1.6 ≈ 14.78%，而 20% × 0.5 × 1.5 = 15.0%，两者几乎不相上下。',
        2: '薄利不等于没护城河！像 Costco 这类会员制仓储超市正是故意把加价率压到极低来换取超高周转和会员黏性。',
        3: '权益乘数只衡量资产和权益的比例，与一年能周转几次资产完全是两个独立维度。',
      },
      intuitionExplanation:
        '杜邦公式的核心启示是“条条大路通 ROE”：高净利率（奢侈品/软件）和高周转率（超市/零售）都是健康的经营引擎，只是赚取回报的物理节奏完全不同。',
    },
    {
      id: 'q2-leverage-reversal',
      prompt:
        '某制造企业资产回报率 ROA_pretax 为 10%，银行贷款利率 Kd_pretax 为 6%，管理层借入大量债务把权益乘数拉高到 4 倍（D/E = 3 倍），在 25% 税率下平时 ROE 可达 16.5%。如果突然遭遇行业寒冬，ROA_pretax 跌到 3%，此时它的高杠杆会怎样？',
      options: [
        '依然能帮股东放大 ROE，因为乘数还是 4 倍',
        '杠杆发生“逆向反噬”：3% 资产回报不够付 6% 利息，3 倍债务权益比（D/E=3）把倒挂缺口成倍放大，税后 ROE 急剧崩跌至 -4.5%',
        '只要债务利率不变，ROE 最多只会跌到 0%，不可能变成负数',
        '权益乘数会自动缩小到 1 倍，保护股东不受损失',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '乘数只负责“放大差距（ROA − Kd）”。当差距为正时放大盈利，当差距变负时直接成倍放大亏损！',
        2: '利息是刚性必须支付的！资产赚 3% 却要按 6% 给债主付息，倒贴的差额全由股东净资产买单，ROE 完全可以为负。',
        3: '债务合同不会因为你生意变差就自动免债，亏损反而吞噬权益分母，让权益乘数被动变得更高。',
      },
      intuitionExplanation:
        '记住杠杆公式里的核心括号 `(ROA_pretax − Kd_pretax)`：只要你用借来的钱赚到的回报高于利息，借越多越爽；一旦衰退来临资产回报跌破借款利率，每多借一块钱都在替债主打工并亏掉自己的本金。',
    },
    {
      id: 'q3-lehman-31x',
      prompt:
        '2007 年雷曼兄弟账面净利增长、ROE 表现亮眼，但权益乘数高达约 31 倍。从会计恒等式角度看，31 倍权益乘数意味着什么致命脆弱性？',
      options: [
        '意味着雷曼兄弟拥有 31 倍于同行的现金储备，安全垫极厚',
        '意味着股东自有权益只占总资产的约 3.2%（1 ÷ 31），总资产只要贬值区区 3.5%，全部股东净资产就会被瞬间抹光陷入资不抵债',
        '意味着雷曼兄弟的资产周转率高达 31 次/年',
        '只要公司把财报从 GAAP 换成 IFRS，权益乘数就能立刻降到 2 倍',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '刚好相反！乘数 = 总资产 ÷ 股东权益，31 倍意味着 96.8% 的资产都是靠借债撑起来的，抗亏缓冲垫薄如蝉翼。',
        2: '混淆了权益乘数（Assets/Equity）与资产周转率（Sales/Assets）。',
        3: '更换会计准则并不能凭空变出真金白银的股东本钱来抹平 30 倍的债务缺口。',
      },
      intuitionExplanation:
        '把总资产当成一栋大楼，股东权益就是最底下的承重垫片。31 倍乘数相当于 1 块钱本金顶着 31 块钱资产，只要楼价跌超过 3.2%，垫片就被直接压碎，剩下的全归债主承担损失。',
    },
    {
      id: 'q4-clear-lake-benchmark',
      prompt:
        'OpenStax 基准公司 Clear Lake 的 ROE 为 26.4%。在对比评估它是不是“行业顶尖印钞机”时，为什么必须看精确对标行业而非全市场平均（8.25%）？',
      options: [
        '因为全市场平均值里包含了银行和航空等特殊行业，如果误拿宽泛大类（如娱乐产品 12.56%）去比会错判优秀，而放在精准对标的线上零售（27.05%）中它其实只是行业平均水平',
        '因为全市场均值 8.25% 算错了，所有行业真正的 ROE 都在 25% 左右',
        '因为只有净利率超过 50% 的公司才能参与全市场 ROE 排名',
        '因为只要公司回购一点股票，就可以把 ROE 精准固定在 26.4%',
      ],
      correctIndex: 0,
      optionFeedback: {
        1: '2020 年全美分行业 ROE 差异极其巨大（从航空 -47% 到医疗 70%），8.25% 是真实的跨行业平均水平，并非算错。',
        2: '杂货零售净利率不到 3% 照样做到 30.63% 的高 ROE，没有“净利率 > 50%”的限制。',
        3: '回购确实会改变分母权益从而抬高 ROE，但无法把任何公司固定在 26.4%，这仍取决于具体经营盈利与资本结构。',
      },
      intuitionExplanation:
        '估值和比率分析永远怕“找错参照系”：拿短跑运动员跟全校同学比百米当然第一，但进了短跑队才发现只是及格线。看清商业模式与精准细分赛道，才不会被“伪冠军”滤镜蒙蔽。',
    },
  ],
};
