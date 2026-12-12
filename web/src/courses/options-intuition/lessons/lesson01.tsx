import type { LessonDefinition } from '../../../shell/types';
import { CalloutBox } from '../../../shell/ui/CalloutBox';
import { Fig01PayoffQuadrants } from '../components/Fig01PayoffQuadrants';

export const lesson01: LessonDefinition = {
  id: 'lesson-01-payoff-asymmetry',
  number: 1,
  shortTitle: '四象限与非对称收益',
  title: '第 1 课：非线性收益结构——Call、Put 与期权四象限',
  tagline: '股票盈亏沿直线对称分布，期权则在行权价处折弯：买方支付权利金锁死下限，卖方收取权利金承接尾部敞口。',
  estimatedMinutes: 14,
  coreTakeaway:
    '期权把对称价格波动拆成买方权利与卖方义务：买方以有限权利金获得正凸性收益，卖方则用承受罕见极端亏损的风险换取 70%–85% 的常态胜率。',
  visualMode: 'diagram',
  renderBody: () => (
    <>
      <section className="lesson-section">
        <h2>1. 从直线到折线：权利与义务的非对称拆分</h2>
        <p>
          持有股票或期货的盈亏是一条<strong>笔直的斜线</strong>：标的涨 10% 则赚 10%，跌 10% 则亏 10%，上行与下行完全对称。
        </p>
        <p>
          期权在到期结构中引入了<strong>选择权</strong>，在约定价格处把这条直线折弯。其合约逻辑与金融保险一致——买方预先支付<strong>权利金（Premium）</strong>换取单向保护或看涨权，卖方收取权利金并在行权时无条件履约：
        </p>
        <ul>
          <li>
            <strong>看涨期权（Call）：</strong>买方获得在到期日按约定<strong>行权价（Strike，记为 <code>K</code>）</strong>买入标的的权利。标的涨超 <code>K</code> 时行权获利；跌破 <code>K</code> 时直接弃权，最大亏损锁定为权利金。
          </li>
          <li>
            <strong>看跌期权（Put）：</strong>买方获得按行权价 <code>K</code> 卖出标的的权利。标的暴跌时合约提供下行兜底；标的上涨时弃权，最大亏损同样锁定为权利金。
          </li>
        </ul>
        <p>
          每份合约由买卖双方构成四个基本头寸象限。其中不持有标的现货、也不配置保护腿的纯卖方，称为<strong>裸卖（Naked Short）</strong>。
        </p>

        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>四象限头寸</th>
                <th>核心立场</th>
                <th className="num">最大盈利</th>
                <th className="num">最大亏损</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>买 Call（Long Call）</strong></td>
                <td>看涨，锁定上行凸性</td>
                <td className="num">无上限 (∞)</td>
                <td className="num">−权利金（封顶）</td>
              </tr>
              <tr>
                <td><strong>卖 Call（Short Call）</strong></td>
                <td>看跌或看横盘，收取权利金</td>
                <td className="num">+权利金（封顶）</td>
                <td className="num">无上限 (−∞)</td>
              </tr>
              <tr>
                <td><strong>买 Put（Long Put）</strong></td>
                <td>看跌，为持仓配置下行保险</td>
                <td className="num">K − 权利金</td>
                <td className="num">−权利金（封顶）</td>
              </tr>
              <tr>
                <td><strong>卖 Put（Short Put）</strong></td>
                <td>看不跌，承担下跌接盘义务</td>
                <td className="num">+权利金（封顶）</td>
                <td className="num">权利金 − K</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className="lesson-section">
        <h2>2. 图解：四象限到期损益与凸性不对称结构</h2>
        <p>
          下面两张图分别给出四大基础头寸的到期损益四象限，以及线性现货与正凸性期权在下跌保护与上行弹性上的结构差异。
        </p>

        <Fig01PayoffQuadrants />
      </section>

      <section className="lesson-section">
        <h2>3. 正凸性的几何代价：为什么高胜率不等于低风险？</h2>
        <p>
          期权交易中最常见的认知偏差，是把卖方 70%–85% 的常态胜率误读为稳健收益。这种错觉源于忽略了收益曲线的弯曲方向。
        </p>
        <p>
          Merton（1971）在不依赖具体价格分布的前提下，仅凭无套利原则便证明了一项基本几何性质：<strong>标准期权的价值关于标的价格 S 是严格向上弯曲的凸函数（Convexity）</strong>。
        </p>
        <ul>
          <li>
            <strong>买方持有正凸性：</strong>不利方向的亏损在权利金处封顶，有利方向的盈利随标的走远线性扩大。波动越剧烈，买方期望收益越高；即便虚值买方胜率仅 15%–35%，单次极端趋势也可覆盖多次权利金支出。
          </li>
          <li>
            <strong>卖方承担负凸性：</strong>平稳行情下卖方持续收取有限权利金，一旦标的跳空击穿行权价，亏损即按标的跌幅一比一加速扩张，单次尾部事件即可吞噬数十次前期盈利。
          </li>
        </ul>

        <CalloutBox kind="case" title="真实历史案例：1995 年巴林银行裸卖跨式破产事件">
          <p>
            1995 年初，新加坡交易员尼克·里森为掩盖前期亏损，在日经 225 指数上大举裸卖看涨与看跌期权（Short Straddle），押注指数维持窄幅横盘以赚取权利金。
          </p>
          <p>
            1995 年 1 月 17 日神户大地震爆发，日经 225 指数随后暴跌逾 1,000 点。裸卖 Put 的负凸性亏损迅速失控，最终累计亏损达 <strong>13 亿美元</strong>，直接导致拥有 233 年历史的英国巴林银行倒闭。
          </p>
        </CalloutBox>

        <CalloutBox kind="boundary" title="两条结构边界：奇异期权反例与买方损耗">
          <p>
            <strong>边界一：并非所有看涨期权都具备正凸性。</strong>Merton（1971）给出过明确反例：<strong>向下敲出看涨期权（Down-and-Out Call）</strong>跌破障碍价即永久作废，在障碍线附近关于标的价格呈<strong>负凸性（凹函数）</strong>，不可将标准期权结论直接外推至奇异合约。
          </p>
          <p>
            <strong>边界二：正凸性需要支付持续成本。</strong>标准期权买方胜率普遍低于 50%（虚值买方常为 15%–30%）。若买入时隐含波动率偏高，或标的在到期前长期横盘，时间价值衰减同样会逐步耗尽本金。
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
        '你在现价 $100 时花 $3.00 买了一张 30 天到期、行权价 $105 的看涨期权（Long Call）。半个月后公司突发利空，股价跌至 $60。不考虑手续费，你最多会亏掉多少钱？',
      options: [
        '每股亏 $45.00，因为股价跌了 $40 且期权本来花了 $3.00',
        '每股最多只亏掉期初支付的 $3.00 权利金，不会因暴跌而产生额外债务',
        '必须按 $105 的价格强行买入股票，实际亏损超过 $48.00',
        '亏损额取决于当时市场波动率涨了多少，没有上限',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '这是股票的线性盈亏逻辑。期权买方只有权利、没有义务，股价跌到 $60 时可直接放弃行权。',
        2: '按行权价接盘是卖出 Put（Short Put）的义务，不是买入 Call 的义务。',
        3: '买方的最大亏损在支付 $3.00 权利金时已经严格封顶。',
      },
      intuitionExplanation:
        '买入 Call 赋予你按 $105 买股的权利而非义务。市价已跌至 $60 时放弃行权即可，全部损失严格等于期初支付的 $3.00 权利金。',
    },
    {
      id: 'q2-short-put-trap',
      prompt:
        '某交易员在股票现价 $100 时卖出 1 份行权价 $95 的 Put，收取 $2.00 权利金，并强调该笔交易胜率高达 82%。以下关于其风险特征的判断，哪一项最准确？',
      options: [
        '只要胜率超过 80%，该策略在数学期望上必然长期稳健盈利',
        '最大收益封顶于 +$2.00，但若遭遇极端暴跌，每股最大潜在亏损高达 -$93.00',
        '卖出 Put 和买入 Call 一样，亏损封顶而盈利无限',
        '只要到期时股票跌到 $94，卖 Put 依然赚了 $1.00，说明下行风险有限',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '高胜率既不代表正数学期望，也不代表低风险；单次极端暴跌足以吞噬数十次 $2.00 的盈利。',
        2: '方向相反：卖出 Put 盈利封顶（+$2.00），而标的归零时亏损可达 $95 − $2 = $93.00。',
        3: '盈亏平衡点确为 $93（$94 时小赚 $1），但该说法掩盖了跌穿 $93 后的巨大尾部敞口，选项 B 才完整刻画了非对称风险结构。',
      },
      intuitionExplanation:
        '卖出 Put 本质上是承保下行风险：82% 的平稳期收取 $2.00 保费，但若股价跌至 $50，卖方必须按 $95 买入股票而净亏 -$43；极端归零情形下亏损达 -$93.00，盈亏比严重不对称。',
    },
    {
      id: 'q3-short-call-vs-short-put',
      prompt:
        '在常规美股（线性美元结算）期权市场中，同样作为期权卖方，为什么裸卖 Call 的尾部风险在理论上比裸卖 Put 更大？',
      options: [
        '因为股票受有限责任保护最低只跌到 $0，而股价上涨没有理论上限，裸卖 Call 亏损无上限',
        '因为交易所规定卖 Call 永远不能平仓，必须持有到期',
        '因为卖 Call 收不到权利金，只能单向承担义务',
        '因为卖 Call 的时间价值不会随时间流逝而衰减',
      ],
      correctIndex: 0,
      optionFeedback: {
        1: '标准期权随时可以买入平仓，真正危险的是逼空行情中价格跳涨导致平仓成本飙升甚至穿仓。',
        2: '卖出 Call 同样在开仓时收取买方支付的权利金。',
        3: '卖出 Call 同样随时间流逝获得 Theta 衰减收益。',
      },
      intuitionExplanation:
        '股票最低跌至 $0，因此线性美元结算的 Short Put 最大亏损封顶于 K − 权利金；但股价上涨没有上界，2021 年 1 月 GME 从 $20 飙升至 $483 正是裸卖 Call 面临无上限亏损的现实写照。',
    },
    {
      id: 'q4-convexity-counterexample',
      prompt:
        '有人总结：“只要合约名称是看涨期权（Call），价格关于标的价格就一定是凸函数。”下列哪一项准确指出了这一结论的边界？',
      options: [
        '没有任何例外，所有看涨期权在任何条件下都是严格凸函数',
        'Merton（1971）证明，带障碍条款的向下敲出看涨期权（Down-and-Out Call）在靠近障碍价时会变成凹函数',
        '只有美式看涨期权是凸函数，欧式看涨期权是凹函数',
        '只有当股票派发高额股息时，看涨期权才拥有正凸性',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '标准香草期权满足凸性，但附加敲出条款的奇异期权会破坏这一几何性质。',
        2: '标准欧式与美式香草期权的价格关于标的 S 均为凸函数。',
        3: '无分红的标准期权天然具有正凸性，不依赖股息。',
      },
      intuitionExplanation:
        'Merton（1971, p.95–96）给出经典反例：向下敲出看涨期权跌触障碍线即永久作废，因此在障碍线附近价格向下弯曲呈严格凹函数，不可把标准期权的几何结论盲目外推到奇异合约。',
    },
  ],
};
