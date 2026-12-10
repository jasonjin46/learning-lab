import type { LessonDefinition } from '../../../shell/types';
import { CalloutBox } from '../../../shell/ui/CalloutBox';
import { Sim08FactorInvesting } from '../components/Sim08FactorInvesting';

export const lesson08: LessonDefinition = {
  id: 'lesson-08-factor-investing',
  number: 8,
  shortTitle: 'Fama-French 多因子与因子寒冬',
  title: '第 8 课：为什么光靠 Beta 解释不了收益？——Fama-French 三因子与熬不住的十年寒冬',
  tagline:
    '小盘股和便宜的价值股长期看似多赚一块钱，可那不是免费午餐——只要熬不过连续五到十年的“因子寒冬”，绝大多数人都会死在黎明割肉那一刀。',
  estimatedMinutes: 17,
  coreTakeaway:
    'Fama & French (1993) 证明单一市场 Beta 无法解释股票截面收益差异，加入规模（SMB）与价值（HML）三因子后可解释绝大部分收益变化，且股票与债券共享期限（TERM）和违约（DEF）贴现因子；但因子溢价伴随剧烈周期波动与高跟踪误差，投资者若在多年跑输大盘时丧失纪律割肉，将永久锁死亏损。',
  renderBody: () => (
    <>
      <section className="lesson-section">
        <h2>1. 从单因子 CAPM 到 Fama-French 共同风险因子</h2>
        <p>
          传统金融教材常讲一个单因子公式（CAPM，资本资产定价模型）：决定一只股票长期回报高低的只有大盘涨跌敏感度 <code>Beta</code>。
        </p>
        <p>
          可 Fama 和 French 梳理了 1963–1991 年近三十年美股数据后发现：大盘 Beta 差不多高的两组股票，月均超额回报却能从 0.32% 差到 1.05%——单靠大盘 Beta 根本解释不了！
        </p>
        <p>
          他们像医生验血一样，找到了除大盘之外真正驱动资产长期回报的共同风险因子（<strong>因子载荷</strong>就是你在这条风险赛道上踩了多少油门）：
        </p>
        <ul>
          <li>
            <strong>市场因子（RM − RF）：</strong>承担股票相对无风险国库券的系统性风险报酬（1963–1991 月均 +0.43%）。
          </li>
          <li>
            <strong>规模因子（SMB，小盘减大盘）：</strong>市值更小的公司抗危机能力弱，长期需要额外风险补偿（月均 +0.27%）。
          </li>
          <li>
            <strong>价值因子（HML，高账面市值比减低账面市值比）：</strong>账面市值比 = 公司净资产 ÷ 总市值，越高的越便宜；俗称“买冷门便宜股、避开昂贵热门股”，长期溢价最厚实（月均 +0.40%）。
          </li>
          <li>
            <strong>跨市场联动的债市两因子（TERM &amp; DEF）：</strong>期限利差（长债减短债）与信用违约利差（公司债减国债），其实股票也偷偷暴露在约 0.8 左右的利率贴现率风险中。
          </li>
        </ul>

        <div
          style={{
            padding: '0.62rem 0.88rem',
            borderRadius: 'var(--radius-sm)',
            background: 'var(--bg-subtle)',
            border: '1px solid var(--border-subtle)',
            fontSize: '0.82rem',
            color: 'var(--ink-secondary)',
            marginTop: '0.75rem',
            lineHeight: 1.65,
          }}
        >
          <strong>10 秒看懂本课术语：</strong>
          <code>因子载荷 (s, h, q)</code> 就是你在小盘、价值或质量赛道上“踩了多少倍油门”；
          <code>Smart Beta</code> 指不按公司市值、改按特定因子规则选股的“聪明贝塔”策略指数基金；
          <code>年化跟踪误差 (TE)</code> 衡量你的组合每年跟大盘基准偏离晃动有多剧烈（越大越难熬）。
        </div>
      </section>

      <section className="lesson-section">
        <h2>2. 动手实验：设计一个能熬过“7 年因子寒冬”的多因子组合</h2>
        <p>
          很多人听完多因子理论就热血上头，一口气把小盘和价值载荷拉满。下面请你亲手在 12 年寒冬周期里试一次：
        </p>
        <ol>
          <li>
            <strong>看默认高危开局：</strong>「小盘因子载荷 (SMB, s)」与「价值因子载荷 (HML, h)」拉满到 <code>1.00</code> 看似预期收益很高，但<strong>年化跟踪误差</strong>飙到 12% 以上——结果前 7 年寒冬里<strong>第 3 年</strong>就触发止损割肉，错过后 5 年大反弹！
          </li>
          <li>
            <strong>温和收敛 + 质量缓冲：</strong>把小盘和价值调回 <code>0.25–0.45</code>，加上一些「盈利质量载荷 (Quality, q)」平抑寒冬，把「Smart Beta 基金年费率」压回 ≤ 30 bps。
          </li>
          <li>
            <strong>拉高心理止损底线：</strong>把「心理忍耐底线（相对大盘最大跑输阈值）」调高到 ≥ 25%，确认全程不投降拿下 12 年正超额。
          </li>
        </ol>

        <Sim08FactorInvesting />
      </section>

      <section className="lesson-section">
        <h2>3. 因子不是提款机：原论文的坦白与十年寒冬的残酷</h2>
        <CalloutBox kind="case" title="1963–1991 黄金样本的瑕疵，与 2010 年代长达十年的价值寒冬">
          <p>
            <strong>1963–1991 年（342 个月）：</strong>在按公司大小和便宜程度划分的 25 个美股组合里，Fama-French 三因子模型在 21 个组合中解释了 <strong>90% 以上（R² &gt; 0.90）</strong> 的收益差异。
          </p>
          <p>
            不仅如此，它还把市盈率、股息率等经典市场异象收入囊中。
          </p>
          <p>
            但就在这篇封神之作里，模型依然在严格统计检验中暴露了一个缺口：最小盘且最昂贵的“高估值小盘成长股”，竟录得每月 <strong>-0.34%</strong> 的显著负异常拖累（扣掉三因子后莫名其妙固定少赚）。
          </p>
          <p>
            同时，小盘与价值的历史超额收益高度集中在<strong>每年一月份</strong>（SMB +2.74%、HML +2.29%），其余十一个月波动剧烈。
          </p>
          <p>
            <strong>2010–2020 年真实煎熬：</strong>大盘科技成长股连续十年碾压传统小盘价值股，无数高喊“价值投资信仰”的散户与基金经理在第 6–8 年崩溃清仓，恰好倒在 2021–2022 年价值股暴力反弹的前夕。
          </p>
        </CalloutBox>

        <CalloutBox kind="boundary" title="反洗脑边界：原论文亲自画下的三道红线">
          <p>
            <strong>红线一：绝不能拿三因子去算单只个股的预期回报。</strong>Fama 与 French 在论文结语亲自警告：单只股票的回归系数抽样误差极大，模型只适用于一篮子分散组合。
          </p>
          <p>
            <strong>红线二：因子溢价来源至今存在分歧。</strong>它究竟是财务困境风险的合理补偿，还是人类追逐故事股造成的错误定价？如果是前者，熊市里价值股确实可能死得更惨。
          </p>
          <p>
            <strong>红线三：警惕高费率 Smart Beta 伪产品。</strong>如果因子基金每年收 0.8%–1.2% 管理费外加高换手冲击成本，因子毛溢价还没捂热就被管理费抽光了。
          </p>
        </CalloutBox>
      </section>
    </>
  ),
  rigorousBasis: [
    {
      title: 'Fama-French (1993) 五因子共同风险归因框架',
      kind: '实证统计规律',
      formula: 'R_i(t) − R_F(t) = a_i + b_i(RM − RF) + s_i·SMB + h_i·HML + m_i·TERM + d_i·DEF + e_i(t)',
      summary:
        '1963–1991 年 342 个月美国市场检验显示：RM-RF 月均 +0.43% (std 4.54%)，SMB +0.27% (std 2.89%)，HML +0.40% (std 2.54%，corr(SMB, HML) = -0.08)，TERM +0.06%，DEF +0.02%。三因子模型在 25 个规模×BE/ME 组合中有 21 个获得 R² > 0.90。',
      assumptions: '基于 1963–1991 年 NYSE/AMEX/NASDAQ 股票池与分散化的规模-价值分组投资组合。',
      boundaries:
        '三因子并非基于深层消费效用推导的理论均衡定律，而是经验构建的代理因子；最小盘最低 BE/ME（高估值小盘成长股）截距达 -0.34%/月 (t = -3.16)，且一月效应贡献了极高比例的历史溢价；严禁用于个股预期收益预测。',
      citations: ['[Fama-French-1993, p.3-12, p.20-40, p.49-53]'],
    },
    {
      title: '因子跟踪误差（Tracking Error）与最大连续跑输痛苦期（MaxCU）',
      kind: '实战经验法则',
      formula: 'TE_annual ≈ √[(b−1)²σ_M² + s²σ_SMB² + h²σ_HML² + 2sh·Cov(SMB,HML) + ...]',
      summary:
        '因子与市场基准之间的高月度波动（如 HML 年化波动 ~8.8%，SMB ~10.0%）决定了即使长期正期望存在，也必然出现连续 3–10 年跑输cap-weighted 基准的寒冬。实证显示即便最终 10 年胜出的主动/偏离策略，大多数也经历过 ≥3 个日历年跑输且半数相对回撤超 10%。',
      assumptions: '投资者面临与常见市场大盘指数（如 S&P 500）对比的相对业绩心理压力。',
      boundaries:
        '若 Smart Beta 费率偏高（如 >50 bps）或投资者跟踪误差容忍度极低，中途投降切换回宽基大盘的“行为损耗”将彻底毁灭因子溢价。',
      citations: ['[Fama-French-1993, p.11-12]', '[Vanguard-Active-2024, p.11-12]', '[CONTROVERSIES_AND_BOUNDARIES, §4]'],
    },
  ],
  quizzes: [
    {
      id: 'q1-ff-three-factors',
      prompt: '在 Fama & French (1993) 的经典框架中，为什么不能只用单一的“大盘 Beta”衡量股票组合预期回报？',
      options: [
        '因为 Beta 值超过 1.0 的股票永远不会跌',
        '因为在相同市场 Beta 下，小盘股（SMB）和便宜的高账面市值比价值股（HML）呈现系统性不同的收益与共同波动结构',
        '因为债券完全不受任何贴现率或宏观风险因子影响',
        '因为 Fama-French 证明历史走势完全由星座月份决定',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '高 Beta 只代表放大市场涨跌，熊市里跌得更猛，并不保证稳赢。',
        2: '恰恰相反，Fama-French (1993) 专门证明股票与债券共享期限因子 TERM 和违约因子 DEF 两大贴现率风险！',
        3: '虽然论文确实发现一月效应异常显著，但因子本质是规模、估值与利率风险的共同变动，并非占星术。',
      },
      intuitionExplanation:
        '只看“大盘 Beta”就像只用身高评价运动员——篮球场上还需要速度（规模因子）和抗撞击力（价值财务韧性），把这些独立维度合起来才能看清全貌。',
    },
    {
      id: 'q2-factor-winter-pain',
      prompt: '某投资者看好“小盘+价值”因子，但选了一只高费率、高集中度的产品。前五年大盘科技股猛涨，他的因子基金连续五年大幅跑输大盘，于是他在第 5 年底忍痛割肉全换回大盘指数。这种行为最大的致命伤是什么？',
      options: [
        '他换得还不够快，应该第 1 个月就天天换',
        '因子溢价靠长期承担冷门风险兑现，连续 3–10 年跑输是统计常态；他在寒冬谷底割肉不仅交了费用，还永久错过了随后的均值回归反弹',
        '因为大盘指数在第六年绝对不会下跌',
        '因为小盘价值股永远只跌不涨',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '高频追逐去年涨得最好的风格，是散户永远在山顶接盘、在谷底割肉的标准脚本。',
        2: '大盘指数同样面临估值回调与周期回撤。',
        3: '如果真只跌不涨就不会被称为风险溢价因子；正因为有周期起伏才会出现让人绝望的寒冬与反弹。',
      },
      intuitionExplanation:
        '因子投资最难的从来不是数学公式，而是心理耐力：当你看着邻居买热门大盘天天吃肉、自己蹲在冷门价值股里五年不涨时，能不能咬牙挺到冬天结束。',
    },
    {
      id: 'q3-ff-individual-stock',
      prompt: '小张学完 Fama-French 回归后，抓了一只刚上市一年的小盘个股，算出了它的 SMB 和 HML 系数，并以此精确预测它明年一定涨 18%。Fama 与 French 原论文对此的态度是？',
      options: [
        '完全支持，三因子就是为了精准预测每一只个股明天的股价',
        '明确警告严禁这样做：单只股票因子载荷回归存在巨大统计抽样误差，该模型仅适用于高度分散的投资组合',
        '建议小张再把杠杆放大 5 倍单吊这只股票',
        '认为只需看个股一月份的表现就能确定全年',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: 'Fama & French (1993) 在全文结论章节白纸黑字警告不要将此回归用于单只个股预期收益估计。',
        2: '单只小盘股的个股特有风险（如高管造假、技术失败）无法被三因子覆盖，加杠杆极易归零。',
        3: '一月效应是全市场分组统计现象，绝不能作为单只个股的择时依据。',
      },
      intuitionExplanation:
        '人口统计学能很准地预测全国人均寿命，却猜不出隔壁老王明年会不会生病；因子模型同理，它描述的是几百只分散股票的群体概率，拿去赌单只股票纯属误用。',
    },
    {
      id: 'q4-ff-growth-anomaly',
      prompt: '即使在 Fama-French (1993) 自己测试的 1963–1991 年黄金样本里，哪一类股票组合依然让三因子模型险些在统计上被拒绝？',
      options: [
        '最大盘、最稳健的公用事业蓝筹股',
        '最小盘且账面市值比最低的“高估值小盘成长股”组合（录得显著负截距 -0.34%/月）',
        '10 年期美国国债',
        '全市场等权指数',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '大盘价值与均衡组合的三因子拟合度极高，几乎没有异常截距。',
        2: '国债主要受 TERM 和 DEF 因子解释。',
        3: '全市场分散组合能够被市场因子很好吸收。',
      },
      intuitionExplanation:
        '又小、又贵、故事讲得飞起的小盘成长股，历史上平均来看往往是财富绞肉机——连 Fama-French 模型都要专门为这群彩票型股票留出一个解释不了的负号漏洞。',
    },
  ],
};
