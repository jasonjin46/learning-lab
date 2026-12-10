import type { LessonDefinition } from '../../../shell/types';
import { CalloutBox } from '../../../shell/ui/CalloutBox';
import { Sim08MultiplesTrap } from '../components/Sim08MultiplesTrap';

export const lesson08: LessonDefinition = {
  id: 'lesson-08-relative-multiples',
  number: 8,
  shortTitle: '相对估值倍数陷阱',
  title: '第 8 课：买在 5 倍市盈率，为什么还是亏掉 70%？——四大倍数陷阱拆解',
  tagline:
    '菜市场按斤比价很简单，股票市场按“市盈率（PE）比便宜”却处处是坑：周期股最便宜的时候往往就是利润最顶峰、即将腰斩的前夜。',
  estimatedMinutes: 17,
  coreTakeaway:
    '任何估值倍数都只是简化版 DCF 的缩写，背后都藏着一个决定生死的“伴生变量”：PE 对应风险与增长、PB 对应 ROE、PS 对应净利率、EV/EBITDA 对应税率与维护性资本开支。忽略伴生变量、只挑“倍数数字最小”的股票，往往踩中周期峰值、微利股或重资产重置三大陷阱。',
  renderBody: () => (
    <>
      <section className="lesson-section">
        <h2>1. 先认清一个铁律：每个倍数背后都藏着“影子伴侣”</h2>
        <p>
          大多数投资者日常不会去敲一张 10 年 DCF 表格，而是直接看四个常用倍数：<code>P/E</code>（市盈率）、<code>P/B</code>（市净率）、<code>P/S</code>（市销率）和 <code>EV/EBITDA</code>（其中 <strong>EV = 股权市值 + 总债务 − 现金</strong>，代表买下整家公司的总收购价）。
        </p>
        <p>
          问题是，如果直接用“同行谁倍数低就买谁”，踩坑率高达八成。因为由 DCF 公式反推可知，每个倍数都死死绑定了一个核心<strong>伴生变量（Companion Variable）</strong>：
        </p>
        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>估值倍数</th>
                <th>算的是谁的钱（求偿口径）</th>
                <th>核心伴生变量（决定合不合理）</th>
                <th>最常见致命盲区</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>P/E（市盈率）</strong></td>
                <td>股权市值 ÷ 净利润</td>
                <td>派息率、增长率 g、股权风险 Ke</td>
                <td>被<strong>周期股顶点暴利</strong>与<strong>高债务杠杆</strong>严重扭曲</td>
              </tr>
              <tr>
                <td><strong>P/B（市净率）</strong></td>
                <td>股权市值 ÷ 账面净资产</td>
                <td><strong>ROE（净资产收益率）</strong></td>
                <td>高 ROE 配高 PB 才正常；低 PB 常因 ROE 长期低于资本成本</td>
              </tr>
              <tr>
                <td><strong>P/S（市销率）</strong></td>
                <td>股权市值 ÷ 营收</td>
                <td><strong>Net Margin（净利率）</strong></td>
                <td>高增长低毛利零售/烧钱电商 0.4x P/S 依然贵得离谱</td>
              </tr>
              <tr>
                <td><strong>EV/EBITDA</strong></td>
                <td>企业总价值 ÷ 息税折旧摊销前利润</td>
                <td>税率、<strong>维护性 CapEx</strong>、WACC</td>
                <td><strong>假装卡车、飞机、晶圆厂永远不会折旧报废</strong></td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          记住一条一致性底线：<strong>分子和分母必须归属同一个钱包！</strong>用股权市值除以税前 EBITDA，或者用企业总价值 EV 除以净利润，都是致命的张冠李戴。
        </p>
      </section>

      <section className="lesson-section">
        <h2>2. 动手实验：四大候选公司倍数排雷诊所</h2>
        <p>
          下面的诊所摆着 4 家真实逻辑浓缩而成的上市公司：海运 A（表面 4.8x PE）、电商 B（0.45x PS）、卡车 C（2.9x EV/EBITDA）和仪器 D（14.5x PE）。
        </p>
        <p>
          先打开「1. 开启中周期正常化盈利」与「2. 扣除维护性 CapEx（修补 EBITDA）」两面透视镜，看前三家如何原形毕露；再切换到「伴生变量 · PEG · 资本结构」标签页，验证 <strong>PEG（市盈率 ÷ 预期盈利增速百分比）</strong> 的 <code>1.94</code> 反例与资本结构不变性。
        </p>

        <Sim08MultiplesTrap />
      </section>

      <section className="lesson-section">
        <h2>3. 四个最常让人亏钱的历史倍数陷阱</h2>

        <CalloutBox kind="case" title="陷阱一 & 二：2007–2008 周期股 5x 低 PE 陷阱 &amp; Ryder 2.81x 重资产假便宜">
          <p>
            <strong>周期股峰值“低 PE”陷阱（2007–2008 航运与大宗商品）：</strong>在 2007 年景气顶点，不少干散货航运与煤炭股市盈率跌到仅 <strong>4x–6x</strong>，看起来简直像白捡。
          </p>
          <p>
            但彼得·林奇和格雷厄姆早提醒过：周期股恰恰要在“高 PE（业绩谷底）买、低 PE（景气顶点）卖”。2008 年运价崩盘后盈利缩水 80%+，当年的 <code>5x</code> 瞬间变成亏损或 <code>30x</code>。
          </p>
          <p>
            <strong>卡车运输业 Ryder 案例（Damodaran 44 家货运样本）：</strong>行业平均 <code>EV/EBITDA = 5.61x</code>，而老牌巨头 Ryder 只有 <strong>2.81x</strong>，看似打对折！
          </p>
          <p>
            真相是重资产车队每年必须把绝大部分 EBITDA 拿去买新车替换老化卡车（维护性 CapEx），扣除真实资本消耗后根本没剩多少自由现金流。在航空与酒店业，还须改用加回租金 <code>R</code> 的 <code>EV/EBITDAR</code> 来拉平租买差异。
          </p>
        </CalloutBox>

        <CalloutBox kind="pitfall" title="陷阱三 & 四：行业“算术平均 PE”偏差 &amp; “PEG < 1 就便宜”伪教条">
          <p>
            <strong>1. 行业“算术平均 PE”完全不能用：</strong>2026 年 1 月全美 5,994 家上市公司中，<strong>超过 50%</strong> 因为亏损根本没有 PE 而被直接踢出统计。
          </p>
          <p>
            幸存下来的赚钱公司里，几家接近零利润的极端公司把算术平均 PE 拉爆到 <strong>72.19 倍</strong>，而真正代表中间水平的中位数只有 <strong>18.65 倍</strong>！用算术平均数当标杆必然买贵。
          </p>
          <p>
            <strong>2. 粉碎“PEG &lt; 1 就便宜”神话：</strong>市场常把 <code>PEG = 市盈率 P/E ÷ 预期盈利增速百分比</code> 小于 1 当成铁律。但在低利率（Ke=6.5%）、前五年增速 15% 的标准两阶段模型里，理论完全合理无泡沫的 PE 是 <code>29.15</code>，对应 <strong>PEG = 29.15 ÷ 15 = 1.94</strong>！
          </p>
          <p>
            市场上大量看起来 <code>PEG &lt; 1</code> 的股票，要么是高风险公司，要么是烧钱低 ROIC 的价值毁灭者，要么干脆是分析师拿“过去 PE 除以未来 5 年预期增速”偷换了口径。
          </p>
        </CalloutBox>

        <CalloutBox kind="boundary" title="反洗脑边界：给私人小企业/非分散老板估值，必须乘上 Total Beta">
          <p>
            华尔街用 <strong>Beta</strong>（股票随大盘波动的风险敏感度）算折现率，前提是假设股东买了几十只股票，分散掉了单家公司的特有风险。
          </p>
          <p>
            但如果你把全部身家押在一家私人餐馆上，没法靠买一篮子股票分散风险，就必须改用 <strong>Total Beta</strong>（把老板无法分散掉的个人集中风险也算进去）。
          </p>
          <p>
            在 Damodaran 的法国餐厅实战案例中，行业与大盘相关性 <code>0.50</code> 让 <code>Total Beta = 1.18 ÷ 0.50 = 2.36</code>，再扣掉主厨薪酬与 <strong>20% 关键人依赖折价</strong>，估值从 <code>$400K</code> 压低至 <strong>$296K</strong>！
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
        '2007 年某海运巨头因为全球航运超级景气，当年 EPS 飙升至 $10，股价 $48（表面市盈率 P/E 仅 4.8x），而过去十年它的正常中周期 EPS 只有 $2.5。以下判断最老练的是哪一项？',
      options: [
        '4.8x 市盈率比全市场中位数 18.65x 便宜太多了，闭眼全仓买入',
        '这是典型的“周期股峰值低 PE 陷阱”：按中周期正常化 EPS $2.5 计算，它的真实正常化 P/E 高达 19.2x；景气一退潮盈利大跌时，低 PE 反而最危险',
        '市盈率永远只看过去 12 个月净利润，绝不能做正常化调整',
        '只要把海运公司改名叫科技公司，它的合理 P/E 就能变成 50x',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '无数投资者在 2007–2008 年正是盯着 4x–6x 的航运/煤炭股抄底，随后在盈利暴跌 80% 中惨遭腰斩再腰斩！',
        2: '强周期行业单年盈利波动剧烈（如壳牌营收与油价拟合度高达 96.44%），不做中周期正常化就会在山顶上当接盘侠。',
        3: '估值看的是现金流和资本回报质量，改标签改不了重资产和强周期本质。',
      },
      intuitionExplanation:
        '周期股的估值像一面哈哈镜：行业最赚钱、景气最疯狂的那一年，分母 E 膨胀到历史最高，导致 P/E 看起来最小（4.8x）；一旦潮水退去利润回到常态，这个看似便宜的价格其实对应着接近 20 倍的高估值。',
    },
    {
      id: 'q2-ryder-ev-ebitda',
      prompt:
        '在 44 家美国卡车运输公司中，行业平均 EV/EBITDA 为 5.61x，而重资产车队公司 Ryder 表面 EV/EBITDA 只有 2.81x（看似半价）。为什么很多时候买这种“超低 EV/EBITDA”重资产公司反而赚不到钱？',
      options: [
        '因为卡车公司不需要交任何所得税，EBITDA 算少了',
        '因为 EBITDA 加回了折旧却完全没扣掉“维护性资本开支（CapEx）”；老旧重资产车队每年必须把绝大部分 EBITDA 拿去买新车替换报废卡车，股东实际能拿走的自由现金流寥寥无几',
        '因为 EV/EBITDA 的分子 EV 没有包含公司现金',
        '因为 EV/EBITDA 只能用来估值互联网软件公司，不能用于制造业',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '恰恰相反，EBITDA 还没扣税也没有扣 CapEx，是把“未扣真实支出的毛数”当成了现金流。',
        2: 'EV 定义为 股权市值 + 债务 − 现金，本身已经扣除现金了。',
        3: 'EV/EBITDA 在工业和重资产行业非常常用，但前提是必须同步核查维护性 CapEx 与折旧占比！',
      },
      intuitionExplanation:
        '把折旧费当成“假装不用花的钱”是投资大忌！对于卡车、航空和晶圆厂，机器和卡车跑几年真的会报废，必须真金白银花钱换新（CapEx）。不扣维护 CapEx 只比 EV/EBITDA，就像租车行只算收了多少租金却不管车子报废换新一样自欺欺人。',
    },
    {
      id: 'q3-ps-and-peg-traps',
      prompt:
        '甲公司 P/S 仅 0.45x 但净利率只有 0.5%；乙公司是优质成长股，PEG 为 1.8。根据 Damodaran 伴生变量与两阶段模型推导，以下哪种说法正确？',
      options: [
        'P/S < 1x 绝对低估，PEG > 1 绝对高估，所以买甲卖乙',
        '合理 P/S 严格等于“净利率 × 合理 P/E”，0.5% 净利率撑不起 0.45x P/S（等价于买在 90x PE！）；而低利率高成长下合理 PEG 完全可达 1.94 左右，“PEG < 1 就便宜”是流行谬论',
        'P/S 跟净利率毫无关系，只看营收规模大小',
        'PEG 把增长率除掉之后，已经完全消除了折现率 r 和风险的影响',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '彻底掉进了表面数字教条坑！0.45 ÷ 0.005 = 90x P/E，你以为买便宜了，其实是以 90 倍市盈率买入低毛利资产。',
        2: '由公式 Justified P/S = NetMargin × Justified P/E 可见，净利率是 P/S 最核心的伴生变量。',
        3: 'Damodaran 数学推导明确证明两阶段 PEG 表达式里依然保留着折现率 r 和派息率，除以 g 根本消不掉风险差异！',
      },
      intuitionExplanation:
        '100 元营收里只赚 5 毛钱的便利店，和 100 元营收里净赚 30 元的软件公司，怎么能只比“市销率 P/S”？同样地，PEG 也不是万能公式，如果不看 ROIC、派息率和折现率只背“PEG < 1”，很容易买进高风险高烧钱的陷阱。',
    },
    {
      id: 'q4-capital-structure-and-mean',
      prompt:
        '对比 2026 年 1 月全美 5,994 家公司 PE 统计（算术平均 72.19 vs 中位数 18.65），以及两家经营完全相同、仅债务比例不同的公司，以下哪项组合完全正确？',
      options: [
        '行业估值应看“算术平均 PE”；且借债会同时改变 P/E 和无税 EV/EBITDA',
        '行业估值绝不能用被极端高值污染的“算术平均 PE”（应看中位数 18.65）；且同一家公司换资本结构加债会改变 P/E，但不会改变经营总价值口径的 EV/EBITDA',
        '亏损公司也有正的 PE，所以 5,994 家公司全部参与了平均 PE 计算',
        '分子用总市值（Market Cap）除以分母 EBITDA 才是最标准的一级市场口径',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '超过一半亏损公司被踢出样本，剩下的微利极高 PE 股把均值拉爆到 72.19；而且在 MM 无税基准下，借债只切分股权与债权比例，不改变整个企业的 EV/EBITDA！',
        2: '超过 50% 的美股样本因为负盈利或缺失被排除在 PE 统计之外，这是严重的盈利幸存者偏差。',
        3: '总市值只是股权求偿权，EBITDA 是股权+债权共同的息前利润，两者直接相除违背求偿权一致铁律！',
      },
      intuitionExplanation:
        '算术平均就像“比尔·盖茨走进酒吧，全酒吧平均身家瞬间变成几十亿”——看行业倍数必须用中位数或总和聚合！至于 EV/EBITDA，它衡量的是“整栋楼的价格 ÷ 整栋楼交房贷前的总租金”，自然不受你首付比例（负债率）改变的影响。',
    },
  ],
};
