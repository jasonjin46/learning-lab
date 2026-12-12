import type { LessonDefinition } from '../../../shell/types';
import { CalloutBox } from '../../../shell/ui/CalloutBox';
import { Fig08MultiplesTrap } from '../components/Fig08MultiplesTrap';

export const lesson08: LessonDefinition = {
  id: 'lesson-08-relative-multiples',
  number: 8,
  shortTitle: '相对估值倍数陷阱',
  title: '第 8 课：相对估值倍数陷阱——为什么 5 倍市盈率依然可能买贵？',
  tagline:
    '表面倍数最低的股票未必最便宜：周期股在景气顶点市盈率往往最低，重资产企业的低 EV/EBITDA 也常掩盖巨额重置成本。',
  estimatedMinutes: 17,
  coreTakeaway:
    '每个估值倍数都是简化版 DCF，严格绑定一个核心伴生变量：P/E 对应风险与增长，P/B 对应 ROE，P/S 对应净利率，EV/EBITDA 对应税率与维护性资本开支。脱离伴生变量与求偿口径直接比高低，极易落入周期峰值、微利或重资产陷阱。',
  visualMode: 'diagram',
  renderBody: () => (
    <>
      <section className="lesson-section">
        <h2>1. 每个估值倍数都绑定一个伴生变量</h2>
        <p>
          市场日常高频使用四类估值倍数：<code>P/E</code>（市盈率）、<code>P/B</code>（市净率）、<code>P/S</code>（市销率）与 <code>EV/EBITDA</code>。其中企业总价值 <code>EV = 股权市值 + 总债务 − 现金</code>，对应收购整家企业的总对价。
        </p>
        <p>
          直接从 DCF 稳态公式变形可知，每个倍数背后都锁定着决定其合理高低的<strong>伴生变量（Companion Variable）</strong>：
        </p>
        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>估值倍数</th>
                <th>求偿口径</th>
                <th>核心伴生变量</th>
                <th>常见失真盲区</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>P/E（市盈率）</strong></td>
                <td>股权市值 ÷ 净利润</td>
                <td>派息率、增速 g、股权成本 Ke</td>
                <td>被周期顶点暴利与高债务杠杆扭曲</td>
              </tr>
              <tr>
                <td><strong>P/B（市净率）</strong></td>
                <td>股权市值 ÷ 账面净资产</td>
                <td><strong>ROE（净资产收益率）</strong></td>
                <td>低 P/B 往往源于 ROE 长期低于资本成本</td>
              </tr>
              <tr>
                <td><strong>P/S（市销率）</strong></td>
                <td>股权市值 ÷ 营收</td>
                <td><strong>净利率（Net Margin）</strong></td>
                <td>0.5% 微利公司 0.45x P/S 折算 PE 仍达 90x</td>
              </tr>
              <tr>
                <td><strong>EV/EBITDA</strong></td>
                <td>企业价值 ÷ 息税折旧摊销前利润</td>
                <td>税率、<strong>维护性 CapEx</strong>、WACC</td>
                <td>忽略卡车、飞机等重资产的持续重置支出</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          使用倍数须严守<strong>求偿权一致</strong>：分子与分母必须归属同一类资本提供者。以股权市值除以全资本口径的 EBITDA，或以 EV 除以归属股东的净利润，均属口径错配。
        </p>
      </section>

      <section className="lesson-section">
        <h2>2. 图解四大倍数伴生变量与强周期“低 PE 陷阱”</h2>
        <p>
          以下两张图解将四大估值倍数映射至对应伴生变量，并追踪强周期股盈利见顶与回落时市盈率的反向剧烈波动。
        </p>

        <Fig08MultiplesTrap />
      </section>

      <section className="lesson-section">
        <h2>3. 四类常见的相对估值陷阱</h2>
        <p>
          <strong>周期股低 P/E 错觉：</strong>在 2007 年航运与大宗商品景气顶点，许多周期股市盈率仅 <strong>4x–6x</strong>，源于分母单年盈利处于周期极值。2008 年运价回落、盈利萎缩逾 80% 后，低倍估值瞬间转为亏损或高倍数，周期行业必须改用中周期正常化盈利测算。
        </p>

        <CalloutBox kind="case" title="真实案例：Ryder 2.81x EV/EBITDA 的重资产重置成本">
          <p>
            在 Damodaran 统计的 44 家美国卡车运输公司样本中，行业平均 <code>EV/EBITDA</code> 为 <strong>5.61x</strong>，而老牌车队巨头 <strong>Ryder</strong> 表面仅 <strong>2.81x</strong>，看似折价一半。
          </p>
          <p>
            深入现金流结构后可以发现，重资产车队每年须将绝大部分 EBITDA 投入新卡车采购以替代报废车辆（维护性 CapEx），扣除资本消耗后股东可分配的自由现金流所剩无几。对于高租赁占比的航空与酒店业，则应改用加回租金 <code>R</code> 的 <code>EV/EBITDAR</code> 拉平租买口径。
          </p>
        </CalloutBox>

        <CalloutBox kind="pitfall" title="统计与规则陷阱：算术平均 P/E 右偏与“PEG < 1”教条">
          <p>
            <strong>算术平均 P/E 严重右偏：</strong>2026 年 1 月全美 5,994 家上市公司中，<strong>超过 50%</strong> 因亏损无 P/E 被排除统计；剩余公司里少数微利极端值将算术平均 P/E 推高至 <strong>72.19x</strong>，而真实中位数仅 <strong>18.65x</strong>。跨公司对标应采用中位数或总市值聚合比值。
          </p>
          <p>
            <strong>“PEG &lt; 1 即低估”并不成立：</strong>在低折现率（<code>Ke = 6.5%</code>）、前 5 年增速 15% 的标准两阶段模型中，理论合理无泡沫 P/E 为 <code>29.15</code>，对应 <strong>PEG = 29.15 ÷ 15 = 1.94</strong>。由于 PEG 公式仍隐含折现率与派息率，机械套用 PEG &lt; 1 往往筛选出高风险或低资本回报标的。
          </p>
        </CalloutBox>

        <CalloutBox kind="boundary" title="非分散估值边界：私有企业须使用 Total Beta">
          <p>
            公开市场用 <strong>Beta</strong> 衡量系统性风险，隐含假设是投资者已通过分散持仓消除了单家公司的特有波动。若企业主将绝大部分身家集中于一家私人企业，必须将无法分散的特有风险纳入折现率，改用 <code>Total Beta = Market Beta ÷ ρ</code>。
          </p>
          <p>
            在 Damodaran 的法国餐厅案例中，行业与大盘相关性 <code>0.50</code> 将 <code>Total Beta</code> 推高至 <code>2.36</code>，再计入主厨市场薪酬与 <strong>20% 关键人折价</strong>，合理估值由 <code>$400K</code> 下调至 <strong>$296K</strong>。
          </p>
        </CalloutBox>
      </section>
    </>
  ),
  rigorousBasis: [
    {
      title: '相对估值倍数的一手 DCF 导出方程与口径一致性',
      kind: '会计/数学恒等式与央行硬机制',
      formula:
        'Justified P/E = Payout × (1 + g) / (Ke − g)\nJustified P/S = NetMargin × Payout × (1 + g) / (Ke − g) ≡ NetMargin × Justified P/E\nJustified P/B = (ROE − g) / (Ke − g)\nJustified EV/EBITDA = [((1−t)(1 − DA/EBITDA) + DA/EBITDA − Reinv/EBITDA) × (1+g)] / (WACC − g)',
      summary:
        '任何主流估值倍数均由稳态或两阶段 DCF 恒等变形而来，从而严格锁定其基本面伴生变量。股权倍数（PE/PB/PS）的分子与分母均属股权口径，企业价值倍数（EV/EBITDA、EV/EBIT）则属全资本口径；在无税 MM 基线下改变财务杠杆会改变 P/E，却保持 EV/EBITDA 严格不变。',
      assumptions: '稳定增长模型满足折现率（Ke 或 WACC）严格高于增长率 g，且分子分母会计口径（如研发、租赁）已拉平一致。',
      boundaries:
        '当分母接近零（如刚扭亏公司 Yelp 的 EV/EBITDA 高达 2,412.50x）或负盈利时，倍数发生除零爆炸；跨国对比须调整 GAAP vs IFRS 存货与折旧差异。',
      citations: ['[REL2, p.7-55, p.78-84]', '[OPF, p.332-333]'],
    },
    {
      title: '全美 5,994 家股票 PE 右偏分布与两阶段 PEG = 1.94 反例',
      kind: '实证统计规律',
      formula:
        '2026-01 美股样本 (5,994 家)：>50% 无PE/亏损被剔除 | 算术平均 PE = 72.19 vs 中位数 Median = 18.65\n标准两阶段模型 (g1=15%, n=5, pay1=25%, g2=1.5%, pay2=92.5%, Ke=6.5%) ⇒ 合理 PE = 29.15, PEG = 1.94',
      summary:
        '大样本实证表明市盈率分布呈极端右偏，算术均值被极小分母公司严重拉高，行业估值基准必须采用中位数或总市值加权聚合比值；同时“PEG < 1”并非普适便宜标准，低利率高质量增长股的合理 PEG 完全可以接近 2.0。',
      assumptions: '基于 Damodaran 2026 年 1 月全美上市公司横截面统计及标准两阶段股利贴现参数设定。',
      boundaries:
        '在周期行业（如航运、化工、能源）使用当期盈利计算 PE 会制造“峰值低 PE 幻觉”，必须改用中周期正常化盈利（Normalized Earnings）或结合 ROIC 检验。',
      citations: ['[REL2, p.13-16, p.24, p.36-42]'],
    },
    {
      title: '非分散投资者 Total Beta 与重资产行业 CapEx/租赁调整',
      kind: '实战经验法则',
      formula:
        'Total Beta = Market Beta / ρ_{sector, market}\nRyder 案例：行业均值 EV/EBITDA = 5.61x vs Ryder 2.81x（高折旧重置压力）\n法国餐厅案例：$400K（错用公众 WACC）→ $296K（Total Beta=2.36 + 租赁资本化 + 主厨薪酬 + 20% 关键人折价）',
      summary:
        '评估未充分分散的私有企业主资产时须用 Total Beta 反映全部独立波动风险；而在卡车运输、航空与连锁零售等重资产/高租赁行业，仅看 EV/EBITDA 会掩盖维护性资本开支与经营租赁义务，需采用 EV/(EBITDA − MaintCapEx) 或 EV/EBITDAR 拉平可比性。',
      assumptions: '私有企业主几乎全部净资产集中于单一实业，且行业资产替换周期与租赁合约条款可从附注获取。',
      boundaries:
        '关键人折价与特定行业相关性系数依赖经验估计，不存在单一精确标准值，须做区间敏感性测试。',
      citations: ['[REL2, p.73-77, p.133-144]', '[OPF, p.332-333]', '[DCF1, p.343]'],
    },
  ],
  quizzes: [
    {
      id: 'q1-cyclical-low-pe',
      prompt:
        '2007 年某海运公司受益于航运景气顶点，当年 EPS 升至 $10、股价 $48（表面 P/E 为 4.8x），而过去十年中周期正常 EPS 仅为 $2.5。最合理的判断是哪一项？',
      options: [
        '4.8x 远低于全市场中位数 18.65x，属于显著低估',
        '属于周期股峰值低 P/E 陷阱：按中周期正常化 EPS $2.5 计算，其真实正常化 P/E 达 19.2x，景气退潮后盈利回落将暴露高估值',
        '市盈率只能按最近 12 个月净利润计算，不应做正常化调整',
        '只要更改行业标签，其合理 P/E 即可跃升至 50x',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '2007–2008 年航运与煤炭股在 4x–6x P/E 顶点后遭遇盈利暴跌逾 80%，单纯盯低 P/E 极易高位接盘。',
        2: '强周期企业单年盈利随商品价格剧烈波动，必须采用中周期正常化盈利校正分母。',
        3: '估值锚定于现金流与资本回报率，而非行业名称标签。',
      },
      intuitionExplanation:
        '强周期企业在盈利最高峰时分母膨胀，使表面 P/E 显得极低；一旦盈利回归常态，同一股价对应的正常化倍数往往偏高。',
    },
    {
      id: 'q2-ryder-ev-ebitda',
      prompt:
        '美国 44 家卡车运输公司平均 EV/EBITDA 为 5.61x，而重资产车队公司 Ryder 仅 2.81x。为何低 EV/EBITDA 的重资产公司往往并非真正便宜？',
      options: [
        '卡车运输公司免征所得税，导致 EBITDA 偏低',
        'EBITDA 加回了折旧却未扣除维护性资本开支（CapEx）；老化车队每年须将绝大部分 EBITDA 投入换车，真实自由现金流微薄',
        '分子 EV 未将公司现金计入计算',
        'EV/EBITDA 仅适用于软件行业，不适用于工业企业',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: 'EBITDA 尚未扣除税负与维护性资本开支，属于偏高而非偏低的粗略指标。',
        2: 'EV = 股权市值 + 总债务 − 现金，本身已扣除账面现金。',
        3: 'EV/EBITDA 在工业领域应用广泛，但必须同步核查维护性 CapEx 占比。',
      },
      intuitionExplanation:
        '重资产车队设备报废周期明确，换新支出属于年年必付的硬现金。忽略维护性 CapEx 仅对比 EV/EBITDA 会严重高估股东可分配现金。',
    },
    {
      id: 'q3-ps-and-peg-traps',
      prompt:
        '甲公司 P/S 为 0.45x 但净利率仅 0.5%；乙公司为高质量成长股，PEG 为 1.8。依据伴生变量与两阶段模型，哪项表述正确？',
      options: [
        'P/S < 1x 必然便宜，PEG > 1 必然高估',
        '合理 P/S 等于净利率乘以合理 P/E，0.5% 净利率下 0.45x P/S 等价于 90x P/E；而在低利率高成长下合理 PEG 可达 1.94，“PEG < 1 即低估”并不成立',
        'P/S 与净利率无关，只取决于营收规模',
        'PEG 除以增长率后已完全消除了折现率与风险差异',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '0.45 ÷ 0.005 = 90x P/E，脱离净利率看低 P/S 极易高价买入微利资产。',
        2: '由 Justified P/S = NetMargin × Justified P/E 可知，净利率是 P/S 最核心的伴生变量。',
        3: '两阶段 PEG 表达式仍保留折现率 r 与派息率，除以 g 无法消除风险差异。',
      },
      intuitionExplanation:
        '微利零售与高利润软件的营收含金量截然不同，P/S 必须结合净利率评估；PEG 同样受利率、派息率与 ROIC 影响，不存在普适的 1.0 界线。',
    },
    {
      id: 'q4-capital-structure-and-mean',
      prompt:
        '结合 2026 年 1 月全美 5,994 家公司 P/E 统计（算术平均 72.19x vs 中位数 18.65x）以及资本结构对倍数的影响，哪项判断完全正确？',
      options: [
        '行业基准应取算术平均 P/E，且举债会同时改变 P/E 与无税 EV/EBITDA',
        '行业基准须避开被极值拉高的算术平均 P/E（应取中位数 18.65x）；无税基准下举债会改变股权口径的 P/E，但保持全资本口径 EV/EBITDA 不变',
        '亏损公司拥有正 P/E，5,994 家公司全部计入了均值',
        '分子用股权市值除以分母 EBITDA 是最标准的跨公司口径',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '逾半数亏损公司被踢出样本，微利极值将算术均值推至 72.19x；无税 MM 基准下举债仅重分股债比例，不改变 EV/EBITDA。',
        2: '超过 50% 样本因负盈利无法计算 P/E 而被剔除，存在显著盈利幸存者偏差。',
        3: '股权市值仅归属股东，EBITDA 归属全体股债资本，二者直接相除违背求偿权一致原则。',
      },
      intuitionExplanation:
        '面对极端右偏分布应使用中位数或总和聚合；EV/EBITDA 衡量的是企业整体价值与息前税前利润之比，在无税基准下不受股债比例切分影响。',
    },
  ],
};
