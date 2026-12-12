import type { LessonDefinition } from '../../../shell/types';
import { CalloutBox } from '../../../shell/ui/CalloutBox';
import { Fig08FactorInvesting } from '../components/Fig08FactorInvesting';

export const lesson08: LessonDefinition = {
  id: 'lesson-08-factor-investing',
  number: 8,
  shortTitle: 'Fama-French 多因子与因子寒冬',
  title: '第 8 课：Fama-French 多因子与十年寒冬——超越 Beta 的风险溢价',
  tagline:
    '小盘与价值因子长期贡献正超额溢价，但伴随高跟踪误差与长达数年的持续跑输；熬不过因子寒冬，理论溢价便无从兑现。',
  estimatedMinutes: 17,
  visualMode: 'diagram',
  coreTakeaway:
    'Fama & French (1993) 证实单一市场 Beta 无法解释截面收益差异，加入规模（SMB）与价值（HML）可解释绝大多数变化，且股债共享期限（TERM）与违约（DEF）因子；但因子溢价伴随漫长寒冬，中途割肉将永久锁死亏损。',
  renderBody: () => (
    <>
      <section className="lesson-section">
        <h2>1. 从单因子 CAPM 到 Fama-French 共同风险因子</h2>
        <p>
          经典资本资产定价模型（CAPM）假设只有单一的大盘敏感度 <code>Beta</code> 决定股票长期回报。但 Fama 与 French 系统梳理 1963–1991 年美股截面数据后发现，市场 Beta 相近的股票组合，月均超额回报竟能由 0.32% 悬殊至 1.05%——单一市场因子存在显著解释盲区。
        </p>
        <p>
          他们在 1993 年确立了跨股债的共同风险因子框架，其中<strong>因子载荷</strong>衡量组合对各风险维度的暴露倍数，而组合偏离市值基准的波动幅度称为<strong>年化跟踪误差（TE）</strong>：
        </p>
        <ul>
          <li>
            <strong>市场因子（RM − RF）：</strong>承担股票相对无风险国库券的系统性风险补偿（1963–1991 月均 +0.43%）。
          </li>
          <li>
            <strong>规模因子（SMB，小盘减大盘）：</strong>小市值公司融资脆弱、抗冲击能力更弱，长期要求额外风险溢价（月均 +0.27%）。
          </li>
          <li>
            <strong>价值因子（HML，高减低账面市值比）：</strong>账面市值比即净资产除以总市值，越高越便宜；买入低估值冷门股、避开高估值热门股（月均 +0.40%）。
          </li>
          <li>
            <strong>债市两因子（TERM &amp; DEF）：</strong>期限利差（长债减短债）与信用违约利差（公司债减国债）；股票组合亦普遍隐含约 0.8 的利率贴现暴露。
          </li>
        </ul>
      </section>

      <section className="lesson-section">
        <h2>2. 架构与周期图解：多因子分解与十年寒冬回撤示意</h2>
        <p>
          以下两张图解先梳理 Fama-French 多因子模型的收益归因架构，再以 12 年因子寒冬周期揭示高跟踪误差与中途割肉如何成为因子溢价长期存活的行为壁垒。
        </p>

        <Fig08FactorInvesting />
      </section>

      <section className="lesson-section">
        <h2>3. 实证缺口、2010 年代价值寒冬与三条边界</h2>
        <CalloutBox kind="case" title="1963–1991 实证特征与 2010–2020 十年价值寒冬">
          <p>
            <strong>1963–1991 年（342 个月）：</strong>在按规模与估值划分的 25 个美股组合中，三因子模型在 21 个组合达到 <strong>R² &gt; 0.90</strong>，吸纳了市盈率与股息率等传统异象。但论文亦坦承两处特征：最小盘且最昂贵的“高估值小盘成长股”录得每月 <strong>-0.34%</strong> 显著负异常截距，且历史溢价高度集中于<strong>一月份</strong>（SMB +2.74%、HML +2.29%）。
          </p>
          <p>
            <strong>2010–2020 年价值寒冬：</strong>大盘科技成长股连续十年压制传统小盘价值股，大批投资者与机构在第 6–8 年因无法承受高跟踪误差而清仓，恰好倒在 2021–2022 年价值风格反转前夜。
          </p>
        </CalloutBox>

        <CalloutBox kind="boundary" title="原论文边界：严禁个股外推、警惕成本吞噬">
          <ul>
            <li>
              <strong>严禁用于单只个股预期收益预测：</strong>Fama 与 French 在论文结语明确警示，单只股票的回归系数抽样误差极大，多因子模型仅适用于涵盖数百只标的的高度分散组合。
            </li>
            <li>
              <strong>溢价成因存争议：</strong>若价值溢价本质是对企业财务困境风险的合理补偿，而非单纯市场错误定价，则深度衰退期价值股便可能承受比大盘更剧烈的回撤。
            </li>
            <li>
              <strong>警惕高费率 Smart Beta：</strong>非市值加权的策略指数基金（Smart Beta）若收取 0.8%–1.2% 管理费并叠加高换手冲击成本，理论上的毛因子溢价往往被费用抽干。
            </li>
          </ul>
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
      prompt: '在 Fama & French (1993) 框架中，为何单一市场 Beta 不足以解释股票组合的截面收益差异？',
      options: [
        'Beta 大于 1.0 的股票永不下跌',
        '在相同市场 Beta 下，小盘股（SMB）与高账面市值比价值股（HML）呈现系统性不同的收益与共同波动结构',
        '债券完全不受任何贴现率或宏观风险因子影响',
        '历史走势完全由占星月份决定',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '高 Beta 双向放大市场涨跌，熊市跌幅同样更深。',
        2: '论文专门证实股债共享期限因子 TERM 与违约因子 DEF 两大贴现率风险。',
        3: '尽管一月效应统计显著，因子本质是规模、估值与贴现率风险的共同波动。',
      },
      intuitionExplanation:
        '单看大盘 Beta 会遗漏规模与估值维度的共同风险暴露，三因子合用方能解释绝大多数截面收益差异。',
    },
    {
      id: 'q2-factor-winter-pain',
      prompt: '某投资者买入高费率、高集中度的小盘价值基金，连续五年跑输大盘科技股后于第 5 年底割肉换回大盘指数。核心问题在于？',
      options: [
        '切换速度太慢，应按月追逐热点风格',
        '因子溢价伴随连续 3–10 年跑输的统计常态，在寒冬谷底割肉既承担高费率损耗又永久错失后续均值回归反弹',
        '大盘指数第 6 年绝不会下跌',
        '小盘价值股长期只会单边下跌',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '高频追逐上期胜出风格往往导致高买低卖。',
        2: '大盘指数同样面临估值回调与周期回撤。',
        3: '因子溢价正因存在漫长逆风期才难以被套利抹平。',
      },
      intuitionExplanation:
        '因子投资最难的不是数学归因，而是承受多年高跟踪误差的纪律；在周期低谷放弃会将临时浮亏锁定为永久落后。',
    },
    {
      id: 'q3-ff-individual-stock',
      prompt: '某人测算了一只刚上市一年的小盘个股的 SMB 与 HML 系数，并据此精确预测其明年涨幅 18%。Fama & French 原论文对此态度是？',
      options: [
        '完全支持，三因子专为精确预测个股来年涨幅设计',
        '明确警示严禁如此使用：单只股票因子载荷回归存在巨大抽样误差，该模型仅适用于高度分散组合',
        '建议再叠加 5 倍杠杆重仓单只个股',
        '只需参考个股一月份走势即可锁定全年',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: 'Fama & French (1993) 在结语明确警告不可将三因子回归用于单只个股预期收益预测。',
        2: '单只小盘股特质风险极高，三因子无法覆盖，加杠杆极易归零。',
        3: '一月效应是全市场分组统计特征，不适用于个股择时。',
      },
      intuitionExplanation:
        '多因子模型刻画的是数百只分散股票的统计规律，个股层面噪声远超因子信号，不可外推至单只标的。',
    },
    {
      id: 'q4-ff-growth-anomaly',
      prompt: '在 Fama-French (1993) 1963–1991 年样本中，哪类股票组合仍录得显著负异常截距，令三因子模型面临统计缺口？',
      options: [
        '最大盘、最稳健的公用事业蓝筹股',
        '最小盘且账面市值比最低的“高估值小盘成长股”（月均异常截距 -0.34%）',
        '10 年期美国国债',
        '全市场等权指数',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '大盘价值与均衡组合的三因子拟合度极高。',
        2: '国债收益主要由 TERM 与 DEF 因子解释。',
        3: '分散宽基组合由市场因子高度吸收。',
      },
      intuitionExplanation:
        '最小盘且估值最昂贵的小盘成长股长期平均表现低迷，在三因子回归后仍留下每月 -0.34% 的显著负截距。',
    },
  ],
};
