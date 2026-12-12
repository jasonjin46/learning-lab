import type { LessonDefinition } from '../../../shell/types';
import { CalloutBox } from '../../../shell/ui/CalloutBox';
import { Sim06DupontRoe } from '../components/Sim06DupontRoe';

export const lesson06: LessonDefinition = {
  id: 'lesson-06-dupont-roe',
  number: 6,
  shortTitle: '杜邦分析与 ROE 拆解',
  title: '第 6 课：杜邦分析与 ROE 拆解——高净资产收益率来自护城河还是高杠杆？',
  tagline:
    '同样 25% 的净资产收益率可能对应截然不同的商业基因；将 ROE 拆解为利润率、资产周转与财务杠杆，才能区分经营效率与债务脆弱性。',
  estimatedMinutes: 15,
  coreTakeaway:
    '杜邦恒等式将 ROE 拆解为“净利率 × 总资产周转率 × 权益乘数”。只有当税前资产回报率（ROA_pretax）高于税前借款利率（Kd）时，加杠杆才会增厚 ROE；一旦经营下行跌破该阈值，高杠杆会成倍放大股东亏损。',
  visualMode: 'interactive',
  renderBody: () => (
    <>
      <section className="lesson-section">
        <h2>1. 同为 25% ROE，背后的三种经营路径</h2>
        <p>
          对比三家净资产收益率（<strong>ROE</strong>）同为 <strong>25%</strong> 的公司。单一比率无法揭示风险结构，拆开账本后会发现三者的回报引擎截然不同：
        </p>
        <div className="compare-grid">
          <div className="compare-card">
            <h4 style={{ marginBottom: '0.4rem', color: 'var(--accent-primary)' }}>1. 高净利型（奢侈品 / 软件）</h4>
            <p style={{ fontSize: '0.88rem', marginBottom: 0 }}>
              净利率 <code>25%</code>、资产年周转 <code>0.8 次</code>、权益乘数仅 <code>1.25 倍</code>——依靠品牌定价权或高毛利获取回报。
            </p>
          </div>
          <div className="compare-card">
            <h4 style={{ marginBottom: '0.4rem', color: 'var(--accent-positive)' }}>2. 高周转型（仓储零售）</h4>
            <p style={{ fontSize: '0.88rem', marginBottom: 0 }}>
              净利率仅 <code>2.8%</code>，但总资产年周转 <code>3.3 次</code>、配合约 <code>2.7 倍</code>权益乘数——如 Costco 凭借高资产周转与经营性占款驱动回报。
            </p>
          </div>
          <div className="compare-card">
            <h4 style={{ marginBottom: '0.4rem', color: 'var(--accent-danger)' }}>3. 高杠杆型（债务撬动）</h4>
            <p style={{ fontSize: '0.88rem', marginBottom: 0 }}>
              百元资产一年仅赚 <code>1 元</code>，却借入 <code>24 倍</code>外债把权益乘数拉至 <code>25 倍</code>——经营稍有波动便面临清零风险。
            </p>
          </div>
        </div>
        <p>
          <strong>杜邦三因子恒等式</strong>通过分子分母约分，将 ROE 严格拆解为三个维度的乘积：
        </p>
        <p className="mono" style={{ fontSize: '0.86rem' }}>
          ROE = (净利润 / 营收) × (营收 / 总资产) × (总资产 / 股东权益)
        </p>
        <ul>
          <li>
            <strong>净利率：</strong>衡量定价权与成本控制能力。
          </li>
          <li>
            <strong>总资产周转率：</strong>衡量单位资产的营运与供应链效率。
          </li>
          <li>
            <strong>权益乘数：</strong>等于 <code>1 + D/E</code>，衡量每 1 元自有资本撬动的资产倍数。
          </li>
        </ul>
      </section>

      <section className="lesson-section">
        <h2>2. 互动模拟：杜邦拆解与财务杠杆压力测试</h2>
        <p>
          高杠杆究竟在什么临界点从“收益放大器”反转为“亏损加速器”？调动下方三因子与历史样本，亲手触发反转阈值。
        </p>

        <Sim06DupontRoe />
      </section>

      <section className="lesson-section">
        <h2>3. 五因子拆解与杠杆反噬阈值</h2>
        <p>
          将三因子中的“净利率”进一步拆分为营业利润率、利息负担与税负因子，即得华尔街常用的<strong>五因子杜邦分解</strong>：
        </p>
        <p className="mono" style={{ fontSize: '0.86rem' }}>
          ROE = (NI / EBT) × (EBT / EBIT) × (EBIT / Sales) × (Sales / Assets) × (Assets / Equity)
        </p>
        <p>
          其中 <code>NI</code> 为净利润，<code>EBIT</code> 为息税前营业利润，<code>EBT</code> 为扣减利息后的税前利润。这一拆分把债务利息单独剥离，便于识别主业盈利尚可、却被利息吞噬利润的企业。
        </p>
        <p>
          财务杠杆增厚还是侵蚀 ROE，取决于一条硬阈值：税前资产回报率 <code>ROA_pretax</code>——即 <code>EBIT ÷ 总资产</code>——是否高于税前借款利率 <code>Kd</code>。每借入 1 元资金赚回的回报若覆盖不了利息，缺口便由股东权益兜底；一旦跌破该阈值，债务权益比越大，股东亏损越重。
        </p>

        <CalloutBox kind="case" title="真实案例：雷曼兄弟 31 倍权益乘数的脆弱性">
          <p>
            2005 至 2007 年，<strong>雷曼兄弟（Lehman Brothers）</strong>净利润从 <code>$3.1B</code> 升至 <code>$4.1B</code>，依托高达约 <strong>31 倍</strong> 的权益乘数维持了亮眼 ROE。
          </p>
          <p>
            但 31 倍权益乘数意味着股东自有资本仅占总资产的 <code>3.2%</code>（<code>1 ÷ 31</code>）。2008 年抵押资产仅需贬值 <code>3.5%</code>，全部股东净资产即告清零，引发百年投行破产。
          </p>
        </CalloutBox>

        <CalloutBox kind="boundary" title="对比边界：参照系错配与账面权益扭曲">
          <ul>
            <li>
              <strong>细分赛道参照系：</strong>教材案例公司 <strong>Clear Lake</strong> 以 <code>29.2% × 0.53x × 1.70x</code> 录得 <strong>26.4% ROE</strong>；相对娱乐产品大类均值（<code>12.56%</code>）看似领先，但对标精准细分行业线上零售（<code>27.05%</code>）仅属行业中游。
            </li>
            <li>
              <strong>跨行业结构分化：</strong>Damodaran 2020 年全美样本显示全市场 ROE 均值仅 <code>8.25%</code>，医疗设施高达 <code>70.64%</code>，航空业则跌至 <code>-47.03%</code>。
            </li>
            <li>
              <strong>回购与研发费用化扭曲：</strong>举债大额回购会人为压薄甚至压负股东权益分母，制造虚高 ROE；研发直接费用化的轻资产软件公司亦天然具备较小的账面权益基数。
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
        '甲公司净利率 2.8%、资产周转率 3.3x、权益乘数 1.6x；乙公司净利率 20%、资产周转率 0.5x、权益乘数 1.5x。哪项判断最准确？',
      options: [
        '乙公司净利率是甲公司的 7 倍，因此乙公司 ROE 远高于甲公司',
        '甲公司虽净利率偏低（2.8%），但凭借 3.3x 高周转实现约 14.8% ROE，与乙公司（15.0%）基本持平，属于典型的高周转零售模式',
        '甲公司净利率过低，缺乏盈利护城河',
        '两家权益乘数接近，说明其资产周转率必然接近',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '杜邦模型是三因子乘积：甲公司 2.8% × 3.3 × 1.6 ≈ 14.78%，乙公司 20% × 0.5 × 1.5 = 15.0%，二者相近。',
        2: '低加价率配合高周转正是 Costco 等仓储会员店的核心壁垒，薄利不等于弱竞争优势。',
        3: '权益乘数衡量资本结构，资产周转率衡量运营效率，二者彼此独立。',
      },
      intuitionExplanation:
        '高净利率与高周转率是驱动健康 ROE 的两条独立经营路径，评估商业模式须结合三因子结构而非单看净利率。',
    },
    {
      id: 'q2-leverage-reversal',
      prompt:
        '某制造企业税前资产回报率 ROA_pretax 为 10%，借款利率 Kd_pretax 为 6%，权益乘数 4x（D/E = 3），25% 税率下常态 ROE 为 16.5%。若行业下行导致 ROA_pretax 跌至 3%，高杠杆会产生什么结果？',
      options: [
        '权益乘数仍为 4 倍，继续放大正收益',
        '杠杆发生逆向反噬：3% 资产回报不足以覆盖 6% 债务利率，3 倍 D/E 将倒挂缺口成倍放大，税后 ROE 跌至 -4.5%',
        '只要债务利率不变，ROE 最低只会降至 0%',
        '权益乘数会自动降至 1 倍以保护股东权益',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '财务杠杆放大的是 (ROA_pretax − Kd_pretax) 的利差；利差转负时，亏损同样被成倍放大。',
        2: '利息支出具有刚性，资产收益不足以覆盖利息的部分全额由股东权益承担，ROE 会转为负值。',
        3: '债务合同不随盈利下降自动减免；亏损反而压缩股东权益，使权益乘数被动升高。',
      },
      intuitionExplanation:
        '在恒等式 ROE = (1−t)[ROA_pretax + (D/E)(ROA_pretax − Kd_pretax)] 中，一旦资产回报跌破借款利率，杠杆便由收益放大器转为亏损放大器。',
    },
    {
      id: 'q3-lehman-31x',
      prompt:
        '2007 年雷曼兄弟账面盈利增长且 ROE 亮眼，但权益乘数高达约 31 倍。从会计恒等式来看，这蕴含何种脆弱性？',
      options: [
        '表明雷曼拥有 31 倍于同行的现金安全垫',
        '表明股东自有权益仅占总资产约 3.2%（1 ÷ 31），总资产只要贬值 3.5%，全部股东净资产就会归零并陷入资不抵债',
        '表明雷曼总资产年周转率达 31 次',
        '将财报由 GAAP 转为 IFRS 即可将权益乘数降至 2 倍',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '方向正好相反：权益乘数 = 总资产 ÷ 股东权益，31 倍意味着 96.8% 的资产依赖债务融资。',
        2: '此处混淆了权益乘数（Assets/Equity）与总资产周转率（Sales/Assets）。',
        3: '切换会计准则无法凭空增加股东资本来覆盖 30 倍债务敞口。',
      },
      intuitionExplanation:
        '31 倍权益乘数意味着 1 元自有资本承载 31 元资产，资产价格微跌逾 3.2% 便足以耗尽全部股东权益。',
    },
    {
      id: 'q4-clear-lake-benchmark',
      prompt:
        '教材公司 Clear Lake 的 ROE 为 26.4%。评估其盈利是否卓越时，为何必须对照精准细分行业而非全市场均值（8.25%）？',
      options: [
        '各行业资本结构与盈利基因差异极大；对照宽泛娱乐产品大类（12.56%）会误判领先，而放在精准对标的线上零售（27.05%）中它仅属平均水平',
        '全市场均值 8.25% 统计失真，所有行业真实 ROE 均在 25% 左右',
        '只有净利率超过 50% 的企业才纳入全市场 ROE 均值',
        '只要实施股份回购，任何公司都能将 ROE 锁定在 26.4%',
      ],
      correctIndex: 0,
      optionFeedback: {
        1: '2020 年美股横截面 ROE 跨度逾 110 个百分点（航空 -47% 至医疗 70%），8.25% 是真实的跨行业平均数。',
        2: '杂货零售净利率不足 3% 仍可实现 30.63% ROE，并不存在净利率门槛限制。',
        3: '回购虽缩减分母权益并推高 ROE，但具体数值仍取决于经营盈利与资本结构。',
      },
      intuitionExplanation:
        '财务比率分析高度依赖可比参照系；脱离精准细分赛道与商业模式谈高 ROE，容易把行业平均表现误判为超额护城河。',
    },
  ],
};
