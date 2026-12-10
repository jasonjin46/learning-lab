import type { LessonDefinition } from '../../../shell/types';
import { CalloutBox } from '../../../shell/ui/CalloutBox';
import { Sim01PayoffQuadrants } from '../components/Sim01PayoffQuadrants';

export const lesson01: LessonDefinition = {
  id: 'lesson-01-payoff-asymmetry',
  number: 1,
  shortTitle: '四象限与非对称收益',
  title: '第 1 课：非线性世界的大门——Call、Put 与“有限亏损 + 无限潜力”的代价',
  tagline: '买股票是直线，买期权是拐弯的折线：一方付小钱买爆赚的权利，另一方收租金却扛起全盘灾难。',
  estimatedMinutes: 14,
  coreTakeaway:
    '期权的本质是把对称的涨跌切成“买方权利”与“卖方义务”两半：买方用有限权利金锁死最大亏损并享受正凸性（越波动越值钱），而卖方高达 75%–85% 的高胜率是用承担罕见尾部巨亏换来的。',
  renderBody: () => (
    <>
      <section className="lesson-section">
        <h2>1. 从直线到折线：为什么期权是“有后悔药”的合约？</h2>
        <p>
          买卖股票或期货的世界是一条<strong>笔直的斜线</strong>：涨 10% 你赚 10%，跌 10% 你亏 10%，赚和亏完全对称。
        </p>
        <p>
          但现实生活里，我们每天都在交易另一种“不对称合约”。最接地气的例子就是<strong>买房定金</strong>与<strong>车险保单</strong>：
        </p>
        <ul>
          <li>
            <strong>看涨期权（Call）就像购房认购权：</strong>你先交 2 万元定金，约定半年后有权按 200 万元买下这套房。如果房价涨到 260 万，你按 200 万买下净赚 58 万；如果楼市腰斩跌到 120 万，你大不了撕掉合约，最多只亏 2 万元定金！
          </li>
          <li>
            <strong>看跌期权（Put）就像全额车险：</strong>你花 3,000 元买一年保单，约定出重大事故保险公司按 20 万赔付。平时不出事，保费打水漂；一旦发生极端追尾全损，保单立刻替你兜底绝大部分损失。
          </li>
        </ul>
        <p>
          在期权合同里，上面约定的“200 万元买房价 / 20 万赔付线”叫做<strong>行权价（Strike，简记为 <code>K</code>）</strong>；不持有现货也不买保护腿、赤手空拳直接当卖方则称为<strong>“裸卖（Naked Short）”</strong>。
        </p>

        <CalloutBox kind="intuition" title="大白话记住期权四象限：谁有“撕合同”的权利？">
          <p>
            每一张期权合约都有两个角色：<strong>买方（Long）交钱拿权利，卖方（Short）收钱扛义务</strong>。
          </p>
          <p>
            买方（买 Call 或买 Put）就像买了车险的车主——<strong>有利就兑现，不利就弃权</strong>，最坏结果在一开始交完权利金（Premium）那一刻就锁死了。
          </p>
          <p>
            卖方（卖 Call 或卖 Put）则是收保费的保险公司——<strong>平时十次九次稳稳收钱，但只要买方决定行权，卖方必须无条件履约兜底</strong>。
          </p>
        </CalloutBox>

        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>四象限角色</th>
                <th>核心立场</th>
                <th className="num">最大盈利</th>
                <th className="num">最大亏损</th>
                <th>生活比喻</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>买 Call（Long Call）</strong></td>
                <td>看大涨 / 买上行爆发力</td>
                <td className="num">无上限 (∞)</td>
                <td className="num">−权利金（封顶）</td>
                <td>交定金锁定购房低价</td>
              </tr>
              <tr>
                <td><strong>卖 Call（Short Call）</strong></td>
                <td>赌不涨 / 收看涨租金</td>
                <td className="num">+权利金（封顶）</td>
                <td className="num">无上限 (−∞)</td>
                <td>无底线担保别人买涨</td>
              </tr>
              <tr>
                <td><strong>买 Put（Long Put）</strong></td>
                <td>看大跌 / 给持仓买保险</td>
                <td className="num">K − 权利金</td>
                <td className="num">−权利金（封顶）</td>
                <td>花钱买灾难车险保单</td>
              </tr>
              <tr>
                <td><strong>卖 Put（Short Put）</strong></td>
                <td>赌不跌 / 高胜率收租金</td>
                <td className="num">+权利金（封顶）</td>
                <td className="num">权利金 − K（重伤）</td>
                <td>收保费替人兜底接盘</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className="lesson-section">
        <h2>2. 动手实验：亲自切换四象限，拆穿“高胜率捡硬币”幻觉</h2>
        <p>
          在下面这个由纯数学驱动的沙盒里，系统故意先把你放在了一个看似很香的默认位置：<strong>裸卖行权价 $100 的 Put，先收 $3.50 租金</strong>。
        </p>
        <p>
          请注意下方指标卡里的盈利概率（PoP）：<strong>约 70%（69.8%）的概率你都能把 $3.50 稳稳揣进兜里</strong>！但看看旁边的“最大潜在亏损”那一栏——一旦标的腰斩归零，你要赔出 <strong>-$96.50</strong>，亏损是盈利的 <strong>27 倍</strong>！
        </p>

        <Sim01PayoffQuadrants />
      </section>

      <section className="lesson-section">
        <h2>3. 为什么买方总是“小亏很多次”，卖方却像“在压路机前捡硬币”？</h2>
        <p>
          刚接触期权的新手，80% 都会迅速迷上做卖方（特别是裸卖虚值 Put）：连续两三个月每个周五稳稳收几百美元权利金，感觉就像在家里印钞。
        </p>
        <p>
          但数学大师 Merton 在 1971 年的奠基论文里证明了一条冷酷的几何性质：<strong>标准期权的价值关于股价是一条像滑板 U 型池一样向上弯曲的“正凸性曲线”（Convexity）</strong>。
        </p>
        <ul>
          <li>
            <strong>对买方而言，波动越大越占便宜：</strong>股价跌破行权价后亏损就踩了刹车（归零为止），而往有利方向跑得越远赚得越凶。用赔率算，哪怕胜率只有 25%–35%，只要一次极端行情就能覆盖十几次权利金损耗。
          </li>
          <li>
            <strong>对卖方而言，利润封顶却自带“加速失血”：</strong>市场平静时，你每天拿走微薄租金；可一旦黑天鹅把股价踹穿行权价，你的亏损就像没有刹车的下坡卡车。
          </li>
        </ul>

        <CalloutBox kind="case" title="真实历史教训：1995 年巴林银行倒闭 &amp; 2021 年 1 月 GME 逼空大战">
          <p>
            <strong>裸卖跨式拖垮百年银行（1995 年）：</strong>新加坡交易员尼克·里森隐瞒巨亏后，在日经 225 指数上大举裸卖看涨与看跌期权（Short Straddle），指望行情横盘收租金回本。不料 1995 年 1 月 17 日神户大地震引发日经指数暴跌逾 1,000 点，裸卖 Put 引发的非线性亏损雪球最终滚至 <strong>13 亿美元</strong>，直接让拥有 233 年历史的英国巴林银行宣布破产。
          </p>
          <p>
            <strong>买方凸性引爆散户逼空（2021 年 1 月）：</strong>美股 GameStop（GME）股价从 2021 年初约 <strong>$20</strong> 飙升至盘中最高 <strong>$483</strong>。花几百美元买虚值 Call 的散户以封顶权利金收获了数十倍非线性回报；而前期裸卖 Call 的部分机构因亏损无上限被迫惨烈平仓。
          </p>
        </CalloutBox>

        <CalloutBox kind="boundary" title="防洗脑红线：并不是所有“看涨期权”都有正凸性，也别无脑做买方">
          <p>
            <strong>边界一：敲出期权可以变成“凹函数”。</strong>Merton (1971) 特意警告：奇异期权里的<strong>向下敲出看涨期权（Down-and-Out Call）</strong>虽然也是看涨且杠杆极高，但一旦跌破障碍价立刻永久作废，在障碍线附近呈现<strong>负凸性（加速贬值）</strong>，千万别把“叫 Call”等同于“安全凸性”。
          </p>
          <p>
            <strong>边界二：做买方也不是免费印钞机。</strong>买方胜率通常低于 50%（虚值买方常只有 15%–30%）。如果买贵了隐含波动率，或者一直死拿着不涨的平值期权直到过期，时间价值照样会把本金一滴一滴熬干。
          </p>
        </CalloutBox>
      </section>
    </>
  ),
  rigorousBasis: [
    {
      title: '欧式期权四象限到期分段线性赔付及有限赔付定义',
      kind: '数学定理/交易所硬规则',
      formula:
        'Long Call:  PnL_T = max(S_T − K, 0) − V_0     (Breakeven = K + V_0)\nShort Call: PnL_T = V_0 − max(S_T − K, 0)     (Max Loss = −∞)\nLong Put:   PnL_T = max(K − S_T, 0) − V_0     (Breakeven = K − V_0)\nShort Put:  PnL_T = V_0 − max(K − S_T, 0)     (Max Loss = V_0 − K, 若线性USD计价)',
      summary:
        '期权赋予买方履约权利而非义务（Limited Liability），导致到期收益在行权价 K 处出现斜率由 0 跳变为 ±1 的折角。买方最大亏损严格封顶于期初支付权利金 V_0；卖方最大收益封顶于 +V_0，但裸卖 Call 上行亏损理论上无上界。',
      assumptions: '标准欧式单腿期权，合约乘数 M = 1，线性现金或现货交割，不考虑交易佣金。',
      boundaries:
        '若是加密货币交易所的“币本位反向期权（Inverse Put）”，到期赔付按 max(K − S_T, 0) / S_T 结算，当币价暴跌趋近 0 时卖 Put 的币本位亏损同样趋向无穷大（见第 10 课）。',
      citations: ['[Doc02-Merton71, p.11, 37]', '[Doc05-Deribit, L58-L86]'],
    },
    {
      title: 'Merton 无模型价格凸性与基本套利上下界',
      kind: '数学定理/交易所硬规则',
      formula:
        '0 ≤ C(S, τ; K) ≤ S,     0 ≤ P_euro(S, τ; K) ≤ K·e^(−rτ)\n凸性 (Theorem IV): λ·V(S_1) + (1 − λ)·V(S_2) ≥ V(λ·S_1 + (1 − λ)·S_2)   (∀λ ∈ [0,1])',
      summary:
        '完全不依赖股价分布具体形式，仅靠“资产有限赔付”与“无套利占优”即可证明：标准欧式和美式期权价格关于标的资产价格 S 是凸函数，且随行权价 K 递减（Call）/ 递增（Put）。',
      assumptions: '无摩擦无套利市场、同质可分标的资产。',
      boundaries:
        'Merton 第 95–96 页给出了著名反例：向下敲出看涨期权（Down-and-Out Call）虽有大于 1 的价格弹性（杠杆），但关于股价 S 是严格凹函数（贴近敲出线时加速归零）。',
      citations: ['[Doc02-Merton71, p.13-21, 95-96]'],
    },
    {
      title: '深度虚值卖方“高胜率但高保证金占比”的实证风险比',
      kind: '实战经验法则',
      formula:
        'Cboe 手册案例 (S=445.35, K=410 Put): 权利金收入 = $10 vs 最低维持保证金 = $4,100 (410x 冻结比)',
      summary:
        '虚值期权卖方胜率（PoP）常达 70%–85%，但交易所保证金规则仍按标的名义价值的 10%–20% 设防。一旦市场跳空跌穿缓冲带，单次穿仓亏损可抹去几十上百次的稳健小赢。',
      assumptions: '常规证券期权标准保证金（Strategy-Based Margin）体系。',
      boundaries:
        '胜率只是分布被截断位置的表象，绝不能代替数学期望和极端尾部情景压力测试。',
      citations: ['[Doc06-CboeMargin, p.31]'],
    },
  ],
  quizzes: [
    {
      id: 'q1-quadrant-asymmetry',
      prompt:
        '你在现价 $100 时花 $3.00 买了一张 30 天到期、行权价 $105 的看涨期权（Long Call）。半个月后公司突发负面消息，股价一口气暴跌到 $60。不考虑手续费，你最多会亏掉多少钱？',
      options: [
        '每股亏 $45.00，因为股价跌了 $40 且期权本来花了 $3.00',
        '每股最多只亏掉期初支付的 $3.00 权利金，绝不会因为暴跌而倒欠钱',
        '必须按 $105 的价格强行买入股票，实际亏损超过 $48.00',
        '亏损额取决于当时市场波动率涨了多少，没有上限',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '这是股票思维的错觉！期权买方只有权利、没有义务，股价跌到 $60 时你可以选择不行权作废。',
        2: '那是“卖出 Put（Short Put）”或融资买股的义务，不是买 Call 的义务。',
        3: '买方的最大亏损在付款买下期权的那一秒就已经被死死封顶在权利金 $3.00 了。',
      },
      intuitionExplanation:
        '买 Call 就像交了 $3 定金锁定 $105 的买价。既然现在市场只要 $60 就能买到股票，你绝不会傻到去按 $105 行权，直接放弃行权权即可——全部损失严格等于 $3.00 权利金。',
    },
    {
      id: 'q2-short-put-trap',
      prompt:
        '某交易员热衷“卖看跌期权收租”：股票现价 $100，他卖出 1 份行权价 $95 的 Put 稳收 $2.00 权利金，并炫耀这笔单子胜率高达 82%。以下关于这笔交易风险特征的说法，哪一项最准确？',
      options: [
        '只要胜率超过 80%，这笔交易在数学期望上就一定是稳赚不赔的印钞机',
        '最大收益被锁死在 +$2.00，但若遇到黑天鹅暴跌，每股最大潜在亏损高达 -$93.00',
        '卖出 Put 和买入 Call 一样，亏损封顶而盈利无限',
        '只要到期时股票跌到 $94，卖 Put 依然赚了 $1.00，所以行权价以下也有缓冲',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '高胜率不代表正期望，也不代表低风险！一次极端暴跌足以吐光几十次赚来的 $2.00。',
        2: '恰恰相反，卖出 Put 是收益封顶（+$2）、亏损重伤（跌至 $0 时亏 $95 - $2 = $93）。',
        3: '没错，$93 是保本点（95 - 2），所以在 $94 确实小赚 $1；但这句话忽略了跌穿 $93 后的巨大尾部深渊，而选项 B 准确点出了整个盈亏不对称全貌。',
      },
      intuitionExplanation:
        '卖 Put 就像替别人兜底车险：82% 的平静月份里你收走 $2.00 保费，但只要一次事故把股价砸到 $50，你必须掏出 $95 买下市价 $50 的股票，净亏 -$43；极端情况下最大亏 -$93.00，典型的“捡硬币遇到压路机”。',
    },
    {
      id: 'q3-short-call-vs-short-put',
      prompt:
        '在常规美股（线性美元结算）期权市场中，同样都是“期权卖方”，为什么老交易员常说“裸卖 Call 比裸卖 Put 更恐怖”？',
      options: [
        '因为股票价格最低只能跌到 $0（有限赔付），而理论上股价上涨没有天花板，裸卖 Call 亏损无上限',
        '因为交易所规定卖 Call 永远不能平仓，必须死扛到到期',
        '因为卖 Call 永远收不到权利金，只能倒贴钱',
        '因为卖 Call 的时间价值不会随时间流逝而衰减',
      ],
      correctIndex: 0,
      optionFeedback: {
        1: '市场上的标准期权随时可以买入平仓，真正可怕的是逼空行情里价格跳涨让你根本买不回来或瞬间穿仓。',
        2: '卖 Call 一样在开仓时收取买方支付的权利金。',
        3: '卖 Call 一样享受 Theta 时间价值衰减带来的租金收入。',
      },
      intuitionExplanation:
        '股票有有限责任保护，跌到底最多归零（$0），所以线性美元结算的 Short Put 最大亏损是封顶的（K − 权利金）；但股价上涨没有物理上限，2021 年 GME 从 $20 飙到 $483 就是活生生的教训，裸卖 Call 的亏损在理论上趋向无穷大。',
    },
    {
      id: 'q4-convexity-counterexample',
      prompt:
        '学完“标准期权具有正凸性（越波动对买方越有利）”后，有人得出结论：“只要买名叫看涨期权（Call）的合约，价格对股价就一定是凸函数，绝对安全。”下列哪一项直接指出了这个结论的边界？',
      options: [
        '没有任何例外，所有看涨期权在任何条件下都是严格凸函数',
        'Merton (1971) 证明，像“向下敲出看涨期权（Down-and-Out Call）”这类带障碍条款的合约，在靠近障碍价时会变成凹函数',
        '只有美式看涨期权才是凸函数，欧式看涨期权是凹函数',
        '只有当股票派发高额股息时，看涨期权才拥有正凸性',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '标准香草期权确实满足凸性，但带着敲出条款的奇异期权会破坏凸性。',
        2: '无论是标准欧式还是美式香草期权，价格关于标的 S 都是凸函数。',
        3: '无分红的标准欧式/美式期权天然就是凸函数，不靠股息创造凸性。',
      },
      intuitionExplanation:
        'Merton 在 1971 年论文第 95–96 页给出了这个经典反例：向下敲出期权（Down-and-Out Call）因为跌到障碍线就瞬间永久作废，靠近障碍线时价格向下弯曲（严格凹函数），提醒我们永远不要把标准期权的结论无条件套用到奇异合约上。',
    },
  ],
};
