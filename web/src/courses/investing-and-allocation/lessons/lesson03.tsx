import type { LessonDefinition } from '../../../shell/types';
import { CalloutBox } from '../../../shell/ui/CalloutBox';
import { Fig03ActiveVsIndex } from '../components/Fig03ActiveVsIndex';

export const lesson03: LessonDefinition = {
  id: 'lesson-03-active-vs-index',
  number: 3,
  shortTitle: '主动 vs 指数：夏普零和算术',
  title: '第 3 课：主动选股 vs 宽基指数——夏普算术与个股右偏分布',
  tagline:
    '宽基指数战胜多数主动资金并不依赖“有效市场假说”，仅凭加权平均恒等式与个股极度右偏分布便已注定。',
  estimatedMinutes: 15,
  visualMode: 'diagram',
  coreTakeaway:
    '夏普（1991）证明扣费前全体主动资金的规模加权平均回报恒等于市场回报，扣费后必然严格落后于低成本指数；叠加个股收益右偏（仅 17% 跑赢指数），集中选股极易漏掉少数超级赢家。',
  renderBody: () => (
    <>
      <section className="lesson-section">
        <h2>1. 夏普（1991）算术恒等式：无需有效市场假说</h2>
        <p>
          支持主动选股者常认为，只要市场存在大量非理性交易，专业机构平均便能跑赢大盘。1991 年，诺贝尔经济学奖得主威廉·夏普仅凭加权平均恒等式推翻了这一前提：将全市场所有股票划分为按流通市值权重持有的<strong>被动资金</strong>，与其余全部高抛低吸的<strong>主动资金</strong>。
        </p>
        <p>
          既然被动加主动严格等于整个市场，且被动资金按定义拿走市场总回报，那么<strong>扣费之前</strong>，全体主动资金的规模加权平均回报在代数上必然严格等于市场总回报——这一结论完全不依赖有效市场假说。
        </p>
        <p>
          引入成本后格局即分高下：被动指数基金年费中位数约 <code>0.06%</code>，主动基金中位数超过 <code>0.65%</code>，且伴随更高交易冲击与换手税耗。扣除成本后，<strong>平均每一美元主动资金必然严格落后于每一美元被动资金</strong>。
        </p>
      </section>

      <section className="lesson-section">
        <h2>2. 宣传单上为何常见“主动基金平均跑赢”？三类统计偏差</h2>
        <div className="compare-grid">
          <div className="compare-card">
            <strong>偏差 ①：错配比较基准</strong>
            <p style={{ margin: '0.4rem 0 0', fontSize: '0.9rem' }}>
              以小盘成长风格基金对标大盘蓝筹 S&amp;P 500，风格顺风期即可呈现脱离选股能力的账面超额。
            </p>
          </div>
          <div className="compare-card">
            <strong>偏差 ②：幸存者偏差</strong>
            <p style={{ margin: '0.4rem 0 0', fontSize: '0.9rem' }}>
              仅统计存续至今的基金，将过去亏损清盘或合并的失败产品剔除出样本，人为抬高平均业绩。
            </p>
          </div>
          <div className="compare-card">
            <strong>偏差 ③：按只数等权而非规模加权</strong>
            <p style={{ margin: '0.4rem 0 0', fontSize: '0.9rem' }}>
              小型基金押中风口的高涨幅按只数平均掩盖了百亿旗舰基金的跑输，按真实资金加权依然落后。
            </p>
          </div>
        </div>
      </section>

      <section className="lesson-section">
        <h2>3. 算术与分布图解：夏普左移效应与个股极端右偏</h2>
        <p>
          以下两张图解先以分布平移呈现夏普算术中费率如何将多数主动资金推落至低费指数左侧，再以 Russell 3000 实证刻画个股收益右偏导致的集中选股陷阱。
        </p>
        <Fig03ActiveVsIndex />
      </section>

      <section className="lesson-section">
        <h2>4. 个股右偏实证、市场定价占比与冠军基金的痛苦期</h2>
        <CalloutBox kind="case" title="实证数据：Russell 3000 仅 17% 跑赢与指数基金省下 $5,700 亿">
          <p>
            Vanguard 统计 <strong>2014–2023 年 Russell 3000 指数</strong>：指数十年年化 <strong>+11.5%</strong>，但成分股算术均值仅 <strong>+1.8%</strong>、中位数仅 <strong>+3.2%</strong>——十年中只有 <strong>17%</strong> 的个股跑赢指数。极度右偏的收益分布意味着少数超级赢家贡献了绝大部分涨幅，集中选股极易将其漏掉。
          </p>
          <p>
            Vanguard 2024 报告统计 <strong>2014–2023 年</strong>美股基金规模加权中位费率，指数仅 <strong>6 bps</strong>，主动则达 <strong>65 bps</strong>；Vanguard 2026 报告进一步显示，截至 <strong>2025 年底</strong>美国指数与主动基金平均费率为 <strong>0.09% vs 0.56%</strong>，<strong>2000–2025 年</strong>间累计为全球投资者省费约 <strong>$570B</strong>。注：外部基准如标普 SPIVA 亦报告 15 年期逾 85% 主动权益基金跑输基准，因原始报告未落盘，本课严谨数值均锚定夏普 1991 与上述两份 Vanguard 研究。
          </p>
        </CalloutBox>

        <CalloutBox kind="intuition" title="指数基金是否已垄断市场定价？">
          <p>
            截至 <strong>2025 年底</strong>，指数基金仅占美国股市总市值的 <strong>23%</strong>——英国为 15%，欧洲为 13%，澳大利亚为 12%。因其换手率极低，全年仅贡献 <strong>$206T</strong> 美股总成交额的 <strong>0.3%–1.3%</strong>（主动管理占 2%–5%），日常价格发现仍由逾九成的主动与量化交易主导。
          </p>
        </CalloutBox>

        <CalloutBox kind="boundary" title="行为边界：冠军主动基金的连续跑输期（MaxCU）">
          <p>
            Vanguard 追踪了 10 年期最终战胜大盘的少数胜出主动基金：绝大多数途中经历过至少 <strong>3 个日历年</strong>跑输基准，约<strong>半数</strong>承受过超过 <strong>10%</strong> 的累计相对垫底。即便事前挑中冠军，多数投资者仍会在低谷期失去耐心赎回。
          </p>
        </CalloutBox>
      </section>
    </>
  ),
  rigorousBasis: [
    {
      title: '夏普主动管理算术恒等式（Arithmetic of Active Management）',
      kind: '数学定理/交易所硬规则',
      formula: 's_p · R_p + (1 − s_p) · R_a ≡ R_market  ⇒  R_p = R_market 意味着扣费前 R_a ≡ R_market，扣费后 E[R_a − c_a] < E[R_p − c_p]',
      summary:
        '只要被动资金按市值权重持有全市场证券，其扣费前收益恒等于市场总回报，从而以代数恒等式强制锁死“全体主动管理美元的规模加权平均毛回报 ≡ 市场回报”。该定理完全不依赖有效市场假说。',
      assumptions: '可投资市场被划分为按市值比例持有的被动组合与余下全部主动头寸。',
      boundaries:
        '该定理刻画的是“全部主动管理资金的美元加权平均”，并不否认极少数具备稀缺信息或纪律优势的个体在特定时期取得正超额（但事前无法以低成本可靠识别且难以容纳巨额资金）。',
      citations: ['[Sharpe-1991, L21-L98, L118-L210]'],
    },
    {
      title: '2014–2023 美股费率差与 Russell 3000 个股高度右偏分布',
      kind: '实证统计规律',
      summary:
        '2014–2023 年美国股票基金规模加权月度超额净收益主动 -5.9 bps vs 指数 -0.6 bps；规模加权费率中位数权益 65 bps vs 6 bps（债券 40 bps vs 4 bps）。Russell 3000 指数年化 +11.5%，但个股算术均仅 +1.8%、中位数 +3.2%，仅 17% 个股跑赢指数。',
      assumptions: '市值加权指数自动全额捕捉并长期持有极少数右尾超级赢家，而集中选股组合漏掉顶部 5%–10% 赢家的概率随集中度迅速升高。',
      boundaries:
        '在部分新兴市场或流动性极差的小盘股生态中，公开基准存在追踪摩擦或个别时期主动信息不对称，但高费率与右偏惩罚依然存在；外部 SPIVA 15 年 85%+ 跑输统计仅作未落盘行业背景参照。',
      citations: [
        '[Vanguard-Index-2024, p.4-7]',
        '[Vanguard-Active-2024, p.5-6]',
        '[Vanguard-Record-2026, p.3-4]',
      ],
    },
    {
      title: '指数化份额占比与市场价格发现边界（2025 年底）',
      kind: '实证统计规律',
      summary:
        '2025 年底指数基金占美股总市值仅 23%（英 15%、欧 13%、澳/加 12%），且全年仅贡献 $206T 市场总成交的 0.3%–1.3%，市值加权按同比例持有大小盘流通股，未扭曲价格发现或推高波动率。',
      assumptions: '指数资金主要采用低换手市值加权长期持有策略。',
      boundaries: '若未来某一极小细分板块或单一股票中被动权重占比逼近极端高位，需警惕指数调仓日流动性拥挤。',
      citations: ['[Vanguard-Record-2026, p.5, p.8-13]'],
    },
    {
      title: '胜出主动基金的“最大连续跑输痛苦期（MaxCU）”与投资者留存陷阱',
      kind: '实战经验法则',
      summary:
        '即便是 10 年周期最终战胜基准的优秀主动基金，绝大多数也在至少 3 个日历年跑输基准，半数经历 >10% 相对回撤；导致真实基民高买低卖的实际到手收益远低于基金净值账面收益。',
      assumptions: '投资者心理耐受度有限，面对连续 2–3 年落后热门基准极易丧失信念换仓。',
      boundaries: '只有真正理解策略逻辑并能忍受多年跟踪误差的投资者，才适合配置低费率主动或因子策略。',
      citations: ['[Vanguard-Active-2024, p.11-12]', '[Vanguard-Index-2024, p.7]'],
    },
  ],
  quizzes: [
    {
      id: 'q1-sharpe-arithmetic',
      prompt:
        '有人认为“新兴市场散户多、不够有效，因此全体主动基金经理加起来的平均净收益必然战胜全市场指数”。对照夏普（1991）推导，该论断错在哪里？',
      options: [
        '没有错误，市场越无效主动资金整体越能跑赢',
        '违背算术恒等式：无论市场是否有效，全体主动资金扣费前的规模加权平均恒等于市场总回报，扣掉更高费率与交易成本后平均净收益必然低于低费指数',
        '指数基金无法买入散户持有的股票',
        '只要主动基金费率降至 0.5%，全体平均就能跑赢 0.05% 的指数基金',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '主动参与者赚取的超额均来自另一方主动参与者的亏损，扣费前总和恒等于市场平均。',
        2: '市值加权全市场指数复制全部可投资标的，不依赖市场有效性假说。',
        3: '只要 0.5% > 0.05%，扣费后主动资金整体平均仍落后 0.45%。',
      },
      intuitionExplanation:
        '夏普算术仅凭会计加减法成立：主动池与被动池合并为整个市场，被动池拿走市场平均回报，余下主动池扣费前亦恒等于市场平均，扣费后注定平均落后。',
    },
    {
      id: 'q2-stock-skewness-russell',
      prompt:
        '即便免交基金管理费，普通人自己挑选 5 只个股长期重仓持有，十年后跑输全市场宽基指数的概率为何依然很高？',
      options: [
        '全市场指数会定期作弊剔除下跌股',
        '个股收益高度右偏：2014–2023 年 Russell 3000 指数年化 +11.5%，仅 17% 个股跑赢指数、中位数仅 +3.2%，集中持股极易漏掉极少数超级赢家',
        '持有 5 只个股的分红税率更高',
        '只要分散在 5 个行业就必然跑赢大盘',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '宽基指数按市值客观持有全部成分股，从而自动保留了极少数右尾大赢家。',
        2: '核心在于少数头部牛股拉高了算术均值，令多数平庸个股落后于指数。',
        3: '仅持 5 家公司漏掉前 5% 超级牛股的概率依然极高。',
      },
      intuitionExplanation:
        '股市收益极度右偏，少数超级赢家贡献了指数大部分涨幅；宽基指数确保不会漏掉这批核心赢家。',
    },
    {
      id: 'q3-survivorship-equal-weight',
      prompt:
        '某宣传材料宣称“过去 10 年市场上现存主动股票基金有 60% 跑赢大盘”。应首先警惕哪两项统计陷阱？',
      options: [
        '“现存”隐去了亏损清盘的失败基金（幸存者偏差），且“按只数等权”掩盖了资金规模加权的真实盈亏',
        '将债券基金混入了股票基金统计',
        '指数基金数量过少导致样本不足',
        '统计过于保守，实际应有 95% 跑赢',
      ],
      correctIndex: 0,
      optionFeedback: {
        1: '即便限于纯股票基金，幸存者偏差与只数等权依然能将资金加权亏损伪装成多数跑赢。',
        2: '夏普算术衡量每一美元的规模加权回报，与基金只数无关。',
        3: '剔除清盘基金并拉长周期后，跑输基准的主动资金占比往往攀升至绝大多数。',
      },
      intuitionExplanation:
        '评估主动业绩排名须追问两件事：已清盘基金是否纳入统计，以及是否按真实投入资金规模加权。',
    },
    {
      id: 'q4-maxcu-pain',
      prompt:
        '即便投资者事前选中了未来 10 年最终战胜基准的冠军主动基金，为何多数持有者仍未能拿满收益？',
      options: [
        '冠军基金第 5 年后会强制退款清盘',
        '最终胜出的主动基金途中仍常连续 3 年以上跑输基准且相对垫底超 10%（MaxCU），多数投资者在逆风低谷失去耐心赎回',
        '冠军基金规定前 5 年禁止赎回',
        '超额收益全部被汇率波动抵消',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '任何主动风格都会面临多年逆风周期，并非基金退款。',
        2: '正是因为可随时赎回，基民常在连续跑输两三年时赎回离场。',
        3: '此处讨论同币种、同基准下的净值与投资者实际体验落差。',
      },
      intuitionExplanation:
        '几乎没有主动策略能年年跑赢大盘，熬不住连续数年的相对垫底而在反转前夕赎回，是主动投资者常见的行为损耗。',
    },
  ],
};
