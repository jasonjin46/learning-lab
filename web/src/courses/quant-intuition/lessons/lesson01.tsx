import type { LessonDefinition } from '../../../shell/types';
import { CalloutBox } from '../../../shell/ui/CalloutBox';
import { Sim01WinRatePayoff } from '../components/Sim01WinRatePayoff';

export const lesson01: LessonDefinition = {
  id: 'lesson-01-winrate-payoff',
  number: 1,
  shortTitle: '胜率 vs 盈亏比',
  title: '第 1 课：胜率、盈亏比与乘法复利——为什么 80% 胜率也能亏光？',
  tagline: '直觉把高胜率等同于稳赚，但复利账户由两道关卡决定：单笔期望是否为正，以及仓位是否越过破产临界线。',
  estimatedMinutes: 14,
  coreTakeaway:
    '单独考察胜率毫无意义；即便单笔期望 EV = p·b − (1 − p) > 0，固定比例复利下仓位一旦跨过临界线 f_c，中位数净值仍会趋近归零。',
  visualMode: 'interactive',
  renderBody: () => (
    <>
      <section className="lesson-section">
        <h2>1. 为什么高胜率不等于正收益？</h2>
        <p>
          把 80% 的胜率等同于稳赚，隐含前提是每次输赢金额相等。在市场中这一前提经常失效：设想每笔止损亏掉 <strong>-100 元</strong>，止盈却只落袋 <strong>+20 元</strong>，哪怕十次赢八次。
        </p>
        <p>
          运行 100 笔后，80 次盈利合计 <code>+1,600 元</code>，20 次亏损合计 <code>-2,000 元</code>，平均每笔净亏 4 元。量化研究用<strong>单笔数学期望（Expectancy, EV）</strong>统一衡量每一份风险的长期回报：
        </p>

        <CalloutBox kind="intuition" title="单笔期望公式与保本胜率下限">
          <p>
            记单笔止损为 <strong>1 份风险（1R）</strong>，平均盈利与平均亏损之比为<strong>盈亏比 b</strong>，则：
          </p>
          <p className="mono" style={{ fontWeight: 600, margin: '0.4rem 0 0.6rem' }}>
            EV = p × b − (1 − p) × 1
          </p>
          <p>
            令 <code>EV = 0</code>，即可解出任意赔率对应的<strong>保本胜率 = 1 / (1 + b)</strong>。胜率一旦低于这条红线，盈利次数再多，长期净值也必然下行。
          </p>
        </CalloutBox>

        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>策略原型</th>
                <th className="num">盈亏比 b（赚/亏）</th>
                <th className="num">保本胜率下限</th>
                <th>风险收益结构</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>小止盈、宽止损（网格 / 死扛）</td>
                <td className="num">0.20 : 1</td>
                <td className="num">83.3%</td>
                <td>80% 胜率仍处负期望，常态盈利无法覆盖单次深亏</td>
              </tr>
              <tr>
                <td>均势短线博弈</td>
                <td className="num">1.00 : 1</td>
                <td className="num">50.0%</td>
                <td>胜率超出 50% 即具备正优势</td>
              </tr>
              <tr>
                <td>中长线趋势跟踪</td>
                <td className="num">2.50 : 1</td>
                <td className="num">28.6%</td>
                <td>35% 胜率即可通过截断亏损、放大盈利实现正期望</td>
              </tr>
              <tr>
                <td>极端尾部危机对冲</td>
                <td className="num">4.00 : 1</td>
                <td className="num">20.0%</td>
                <td>常态持续小亏，依赖少数极端行情覆盖成本</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className="lesson-section">
        <h2>2. 互动模拟：在 100 条平行路径中检验胜率与仓位</h2>
        <p>
          高胜率策略为何一路下行？当单笔期望转正，仓位拉高到哪条线后，复利中位数反而由涨转跌？
        </p>

        <Sim01WinRatePayoff />
      </section>

      <section className="lesson-section">
        <h2>3. 为什么正期望（EV &gt; 0）也救不了重仓复利？</h2>
        <p>
          Edward Thorp 在经典论文开篇以一枚 <code>p = 53%</code> 胜率、<code>1:1</code> 赔率的偏置硬币揭示了复利仓位的反直觉边界。若只追求最大化单局算术期望，公式会鼓励每局全押；但连续全押 <code>n</code> 局不爆仓的概率仅为 <code>0.53^n</code>，20 局后几乎必然归零。
        </p>
        <p>
          改用固定资金比例 <code>f</code> 滚动再投资后，财富按乘法演化：赢一局乘以 <code>(1 + b·f)</code>，亏一局乘以 <code>(1 − f)</code>。乘法下盈亏极不对称——亏掉 50% 须上涨 100% 才能复原。取对数将连乘化为连加，长期对数增速 <code>g(f) = p·ln(1 + b·f) + (1 − p)·ln(1 − f)</code> 是一条开口向下的严格凹曲线，其唯一顶点即为约翰·凯利给出的最优仓位：
        </p>
        <ul>
          <li>
            <strong>最优顶点（满凯利 f*）：</strong>复利增速达到唯一峰值。对上述 <code>53%</code> 偏置硬币，<code>f* = 6.0%</code>，单步对数增速 <code>g(0.06) ≈ +0.18%</code>，平均约 <strong>385 局</strong>翻倍。
          </li>
          <li>
            <strong>超凯利右坡（f* &lt; f &lt; f_c）：</strong>波动剧增而复利增速反而下降。Thorp 测算 <code>51%</code> 胜率跑 1 万局时，<strong>1.5 倍凯利</strong>与 <strong>0.5 倍凯利</strong>增速几乎相等，但前者波动率为后者 <strong>3 倍</strong>，万局亏损概率从 <strong>6.7% 升至 30.9%</strong>。
          </li>
          <li>
            <strong>破产临界线（f_c ≈ 2f*）：</strong>上述硬币的临界线为 <strong>11.973%</strong>。若仓位拉至 15%，单步对数增速转为 <code>g(0.15) ≈ -0.23% &lt; 0</code>——单笔期望虽仍为正，拉长到数百局后绝大多数路径必然归零。即便恰好踩在 <code>f = f_c</code> 上，净值也不会稳定于 <code>1.0x</code>，而是在 <code>0</code> 与正无穷间剧烈震荡。
          </li>
        </ul>

        <CalloutBox kind="case" title="真实历史案例：E.L. Bruce 轧空事件与穿仓约束（a &gt; 1）">
          <p>
            简版凯利公式默认单笔最大亏损不超过下注本金（<code>a = 1</code>）。Thorp 引用华尔街著名的 <strong>E.L. Bruce 轧空事件</strong>（Thorp &amp; Kassouf, 1967）警示：在融券做空、杠杆期货或裸卖期权中，标的反向暴涨会令单笔亏损突破 100% 本金，即出现穿仓（<code>a &gt; 1</code>）。
          </p>
          <p>
            此时须采用双边不对称公式 <code>f* = p/a − q/b</code>，并严守防穿仓约束 <code>f &lt; 1/a</code>。即便不加显式杠杆，极端左尾同样构成类似风险：Bailey 与 López de Prado 构造出 98.5% 稳收 <code>+1.05</code>、却潜藏 1.5% 概率跌入均值 <code>-5</code>（标准差 <code>5</code>）崩溃区间的分布，一次左尾即可清空账户。
          </p>
        </CalloutBox>
      </section>

      <section className="lesson-section">
        <h2>4. 结构边界：低胜率的执行阻力与凯利准则的前提</h2>
        <CalloutBox kind="boundary" title="两条核心边界：连续止损的心理承受力与有限期限反例">
          <p>
            <strong>边界一：低胜率高赔率并非无痛替代方案。</strong>
            75% 胜率配 0.60:1 赔率与 30% 胜率配 3.00:1 赔率同享 <code>+0.20R</code> 单笔期望，但后者败率达 70%，150 笔内极易出现 <strong>8 至 12 笔连续止损</strong>。由 <code>f* = EV / b</code> 可知，赔率 <code>b</code> 越高、单笔方差越大，满凯利上限反而越低——此处仅 <strong>6.7%</strong>，远低于高胜率组的 <strong>33.3%</strong>。若在连亏中途停手，便会错过覆盖亏损的右尾行情。
          </p>
          <p>
            <strong>边界二：凯利准则仅在无限期复利与精确参数下绝对最优。</strong>
            Thorp 列举了三类反转边界，且现实中参数 <code>p</code> 与 <code>b</code> 均来自有限样本估计，高估优势会直接把全凯利推向破产右坡（第 8 课详拆）：
          </p>
          <ul>
            <li>
              <strong>硬性截止期限（Browne 1996）：</strong>要求 10 步内将 1 元变为 1,024 元时，任何 <code>f &lt; 1</code> 成功率均为 <strong>0</strong>。
            </li>
            <li>
              <strong>有限期末达标：</strong>51% 胜率下力争第 10,000 局翻倍时，<code>0.585×</code> 凯利的达标率 <strong>79.47%</strong> 高于全凯利的 <strong>74.33%</strong>。
            </li>
            <li>
              <strong>极小样本（n = 2）：</strong>除 <code>p ≈ 70.71%</code> 外，全凯利并非两局胜率最高的仓位。
            </li>
          </ul>
        </CalloutBox>
      </section>
    </>
  ),
  rigorousBasis: [
    {
      title: '单边与双边不对称赔率的数学期望及离散凯利最优比例',
      kind: '数学定理/交易所硬规则',
      formula:
        'EV = p·b − q·a    (q = 1 − p)\ng(f) = p·ln(1 + b·f) + q·ln(1 − a·f)\nf* = (p·b − q·a) / (a·b) = p/a − q/b    (约束：f < 1/a 防止单步穿仓)',
      summary:
        '当下注 1 单位以概率 p 赢 b、以概率 q 输 a 且期望 m = pb − qa > 0 时，严格凹的对数增长率 g(f) 在 f* = m/(ab) 处取得唯一极大值。特别当存在杠杆、期货或做空（如 E.L. Bruce 轧空事件）时，单笔亏损可超过初始投入（a > 1），必须采用双边形式并严守 1 − af > 0。',
      assumptions: '独立同分布二值试验、资本无限可分、单步损益 (a, b) 与概率 p 精确已知、无额外融资或摩擦成本。',
      boundaries:
        '若单笔最大可能亏损 a 无上界（例如无保护裸卖空股票或裸卖看涨期权），1/a 趋近于 0，离散防破产约束直接禁止任何无对冲仓位；若真实 p 低于估计值，按估计值代入会导致隐性过度下注。',
      citations: ['[Doc04-Kelly, p.4, 7]'],
    },
    {
      title: 'Thorp 定理 1：固定比例复利的破产临界线 f_c 与临界震荡定理',
      kind: '数学定理/交易所硬规则',
      formula:
        '0 < f < f_c  ⇒  g(f) > 0  ⇒  lim X_n = +∞  a.s.\nf > f_c      ⇒  g(f) < 0  ⇒  lim X_n = 0   a.s. (几乎必然破产)\nf = f_c      ⇒  g(f_c) = 0 ⇒  limsup X_n = +∞ 且 liminf X_n = 0 a.s.',
      summary:
        '算术期望最大化要求每局全押（Bold Criterion），但 n 局内破产概率 1 − p^n → 1。采用固定比例下注时，存在唯一零增长临界点 f_c ∈ (f*, 1/a)；超过 f_c 后即便单笔期望为正也会几乎必然归零。基准例 Example 2.1（p = 0.53, 1:1）下，f* = 6%、f_c = 11.973%、期望翻倍约需 385 次。',
      assumptions: '无限期重复独立博弈、固定比例连续再投资、资本可分（或最小注相对本金极小，Thorp & Walden 1966）。',
      boundaries:
        '破除“f = f_c 时资金收敛回初始本金 X_0”的常见误区：Theorem 1(iii) 严格证明临界点处财富在 0 与 +∞ 间无限震荡；且短期连胜会让 f > f_c 的过度下注者产生“赚得更快”的致命错觉。',
      citations: ['[Doc04-Kelly, p.4-7]'],
    },
    {
      title: '超凯利严格劣势与有限期限 / 小样本反例',
      kind: '数学定理/交易所硬规则',
      formula:
        '单步对数方差：s² = p·q·[ln((1 + b·f)/(1 − a·f))]²\nExample 3.4 (p=0.51, N=10,000)：Pr(G ≤ 0) = 6.7% (0.5f*) | 15.9% (1.0f*) | 30.9% (1.5f*)',
      summary:
        '在增长率-波动率空间中，任何超过 f* 的仓位都被左侧对称低配仓位严格占优（1.5x 凯利与 0.5x 凯利增长率几乎相同，波动率却是 3 倍、万局亏损概率高达 4.6 倍）。同时，针对“恰好在第 n 步期末达标 C”的 Hecht 目标，0.585x 凯利（79.47%）胜过全凯利（74.33%）。',
      assumptions: '中心极限定理与布朗运动连续近似要求试验次数 n 充分大；策略对比需在同一随机路径（Case 1）下进行，否则独立序列（Case 2）会使差值方差放大 5–13 倍。',
      boundaries:
        '在硬性截止期限下（如 n = 10 步必须把 1 变成 1,024，Browne 1996），所有 f < 1 策略成功率为 0；在极小样本 n = 2 下，除 p = 1/√2 ≈ 0.7071 外，全凯利总有超过一半时间输给某个更大或更小的仓位。',
      citations: ['[Doc04-Kelly, p.8-15]'],
    },
    {
      title: '“高胜率稳定小赢”背后隐藏灾难左尾的混合分布反例',
      kind: '数学定理/交易所硬规则',
      formula:
        '两高斯混合分布（同享 SR* = 1）：\n温和分布：(μ1=0.3237, μ2=1.8816, σ1=0.05, σ2=0.05, p=0.8706)\n灾难分布：(μ1=-5, μ2=1.05, σ1=5, σ2=0.05, p=0.015)',
      summary:
        'Bailey & López de Prado 在 160,000 组参数网格中构造出 96,551 组偏度横跨 -11 至 +28、峰度逾 1,000 却共享同一夏普比率 SR = 1 的分布。其中“灾难分布” 98.5% 的时间稳定输出极低波动的正收益 +1.05，却隐藏 1.5% 概率的灭顶崩盘机制，直观解释了高胜率负偏策略的致命迷惑性。',
      assumptions: '二元高斯混合收益生成过程，用于证明单靠胜率或点估计夏普比率均无法排除左尾崩盘风险。',
      boundaries:
        '在有限样本（哪怕 n = 1,000）中，若 1.5% 的极端左尾尚未被抽中，样本胜率、样本标准差乃至样本峰度都会系统性低估真实风险（“火鸡问题”），实盘风控不能仅依赖未经历过压力情景的短期实绩。',
      citations: ['[Doc05-PSR, p.6-7, 29-31]'],
    },
  ],
  quizzes: [
    {
      id: 'q1-high-winrate-trap',
      prompt:
        '某量化策略近期实盘胜率达 82%，每笔盈利落袋 +150 美元，触发止损亏损 -800 美元。不计手续费，该策略长期运行的结果是什么？',
      options: [
        '胜率超过 80% 非常稳健，放慢交易频率即可稳定复利',
        '单笔数学期望为负（约 -21 美元/笔），交易次数越多累计亏损越大',
        '将每笔仓位缩小到总资金的 2% 即可把负期望转为正期望',
        '取消止损即可将胜率提升至 100% 并消除亏损',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '高胜率不等于正期望：82% × 150 − 18% × 800 = +123 − 144 = -21 美元/笔。',
        2: '缩小仓位只会放缓亏损速率，无法将负数学期望变为正期望。',
        3: '取消止损会使单笔最大亏损无限扩大，最终在单次极端行情中清零。',
      },
      intuitionExplanation:
        '该策略盈亏比仅 150 / 800 = 0.1875:1，对应保本胜率高达 1 / 1.1875 = 84.2%。82% 胜率仍低于保本门槛，平均每笔净亏 21 美元。',
    },
    {
      id: 'q2-positive-ev-overbet',
      prompt:
        '你拿到一个 53% 胜率、1:1 赔率的正期望策略（Thorp 经典例，理论满凯利 f* = 6%，破产临界线 f_c ≈ 12%）。若每笔下注当前本金的 18%，几百笔后最可能发生什么？',
      options: [
        '增速为 6% 仓位的三倍，因为正期望下注越重赚越快',
        '资金长期稳定在初始本金 1.0x 附近横盘震荡',
        '尽管短期可能靠连胜盈利，但长期复利增速为负，绝大多数路径滑向破产归零',
        '只要单笔亏损封顶 18%，中位数终值必定高于 6% 仓位',
      ],
      correctIndex: 2,
      optionFeedback: {
        0: '算术期望与乘法复利不同：仓位跨过 f_c 后，亏损的复利损耗压过盈利，长期增速转负。',
        1: '即便踩在 f_c ≈ 12% 上也会剧烈震荡，18% 已远超临界线，对数增速严格为负。',
        3: '尽管单笔不会清零，负对数增速叠加连续亏损仍会使中位数净值指数级衰减趋近 0。',
      },
      intuitionExplanation:
        '正数学期望只是复利增长的必要条件。当 f = 18% 越过 f_c ≈ 12% 时，单步对数增速 g(0.18) = 0.53·ln(1.18) + 0.47·ln(0.82) ≈ -0.56% < 0，过度下注将正期望策略变成了负复利结构。',
    },
    {
      id: 'q3-same-ev-comparison',
      prompt:
        '策略 A（75% 胜率、赔率 0.60:1）与策略 B（30% 胜率、赔率 3.00:1）单笔期望同为 +0.20R。若两者均按每笔风险占总资金 8% 交易，哪项判断最准确？',
      options: [
        '策略 B 会经历更长的连续止损，且 8% 已超出其满凯利上限（6.7%），回撤显著更剧烈',
        '单笔期望一致，因此两者的波动、连亏长度与最优仓位完全一致',
        '策略 B 赔率更高，因此能承受更大的单笔风险仓位（更高的 f*）',
        '策略 A 胜率高达 75%，150 笔内不会出现亏损路径',
      ],
      correctIndex: 0,
      optionFeedback: {
        1: '相同单笔期望并不代表相同路径体验，赔率结构直接决定方差、连亏长度与凯利上限。',
        2: '由 f* = EV / b 可知，相同 EV 下赔率 b 越高，单笔风险仓位上限 f* 反而越低（6.7% vs 33.3%）。',
        3: '有限样本始终存在随机波动，高胜率仅降低亏损路径比例，不等于零亏损概率。',
      },
      intuitionExplanation:
        '在相同 +0.20R 期望下，30% 胜率策略败率达 70%（连亏 8–12 笔常见），且因 f* = EV / b，高赔率对应更大的单笔净值方差和更低的仓位容忍度。',
    },
    {
      id: 'q4-kelly-boundary',
      prompt:
        '有人断言：“只要胜率和赔率已知，按满凯利比例下注在任何场景与期限下都是数学最优的。”下面哪一项反例直接推翻这一绝对结论？',
      options: [
        '当赔率不是 1:1 而是 2:1 时，凯利公式没有解析解',
        '凯利公式要求采用固定金额下注，不能按比例复利',
        '胜率低于 50% 时，即便赔率达 3:1，凯利公式也会禁止下注',
        '若存在硬性截止期限（如 10 局内将 1 元翻成 1,024 元），或目标是恰好在第 N 局期末达标，满凯利都可能不是最优甚至成功率为 0',
      ],
      correctIndex: 3,
      optionFeedback: {
        0: '不对称赔率存在精确闭式解 f* = p/a − q/b。',
        1: '凯利准则正是按当前资本的固定比例 f 复利下注，而非固定金额。',
        2: '35% 胜率配 3:1 赔率的单笔期望为 +0.40R，满凯利 f* = 13.3%，完全为正。',
      },
      intuitionExplanation:
        '凯利最大化的是无硬期限的长期对数增长率。Thorp 给出的 Browne（1996）10 步翻 1,024 倍反例中，任何 f < 1 成功率为 0；在 51% 胜率第 1 万局达标反例中，0.585× 凯利（79.47%）亦胜过满凯利（74.33%）。',
    },
  ],
};
