import type { LessonDefinition } from '../../../shell/types';
import { CalloutBox } from '../../../shell/ui/CalloutBox';
import { Sim09DeltaHedgingGame } from '../components/Sim09DeltaHedgingGame';

export const lesson09: LessonDefinition = {
  id: 'lesson-09-delta-hedging-scalp',
  number: 9,
  shortTitle: '动态 Delta 对冲与 Gamma 剥头皮',
  title: '第 9 课：动态 Delta 对冲小游戏——做市商是怎么赚取“已实现波动率 vs 隐含波动率”差价的？',
  tagline: '散户猜涨跌方向，做市商却在“根本不管最后涨跌”的情况下，靠一套高抛低吸机器把震荡变成现金流。',
  estimatedMinutes: 16,
  coreTakeaway:
    '对期权进行动态 Delta 中性对冲后，方向性风险被实时剥离，净盈亏不再取决于标的是涨是跌，而直接锚定“实际震荡方差 (RV²) 与成交隐含方差 (IV²) 之差”；但现实中只能离散调仓，频率越高虽能按 1/√N 压缩复制误差，却会推高手续费与滑点摩擦。',
  renderBody: () => (
    <>
      <section className="lesson-section">
        <h2>1. 惊人真相：为什么期权震荡一圈回到原点，对冲机器却净赚一笔？</h2>
        <p>
          假设你在市场平静时按 <code>20% IV</code> 买入一张 30 天平值 Call（现价 <code>$100</code>，<code>K=$100</code>），并立刻做空{' '}
          <code>0.50</code> 股正股把初始 Delta 归零。接下来的一个月，市场像疯了一样反复上下剧烈抽插——涨到 <code>$106</code> 又跌回{' '}
          <code>$94</code>，最后一天偏偏不偏不倚回到 <code>$100</code> 原点！
        </p>
        <p>
          如果你一直“裸拿”那张 Call 啥也不干，到期时 Call 价值归零，你白白亏光了全部权利金。
          但做市商的 <strong>Gamma Scalping（动态高抛低吸）</strong> 机器却能在这个“回到原点”的剧烈震荡里稳定赚到钱：
        </p>
        <ul>
          <li>
            <strong>股价冲高到 $106 时：</strong>Call 的 Delta 从 <code>0.50</code> 涨到 <code>0.80</code>。为了维持 Delta 为 0，机器人在高价{' '}
            <code>$106</code> <strong>自动多卖空了 0.30 股</strong>正股！
          </li>
          <li>
            <strong>股价摔回 $94 时：</strong>Call 的 Delta 跌回 <code>0.20</code>。机器人在低价 <code>$94</code> <strong>自动买回平仓 0.60 股</strong>！
          </li>
          <li>
            <strong>最后回到 $100 原点时：</strong>每次大波动都逼着对冲机器人自动完成一轮“高卖低买”，只要攒下来的高抛低吸价差盖过每天付出的{' '}
            <code>Theta</code> 时间租金，净账本就是正盈利！
          </li>
        </ul>

        <CalloutBox kind="intuition" title="做市商的终极密码：Gamma Scalping 积分方程">
          <p>
            把每一小步“Gamma 高抛低吸收益 − Theta 时间租金”全周期加起来，在连续扩散条件下得出一个极其优美的恒等式（<code>[Doc09-VarSwap, p.16]</code>）：
          </p>
          <p className="mono" style={{ fontWeight: 600, margin: '0.4rem 0 0.6rem' }}>
            对冲总净盈亏 ≈ Σ ½ · Gamma · S² · (RV² − IV²) · Δt
          </p>
          <p>
            看懂这个式子，你就看懂了半个华尔街波动率交易台：<strong>做多期权 + 动态对冲 = 做多实际波动率 RV</strong>（只要市场比你买单时更癫狂 <code>RV &gt; IV</code> 就赚）；
            <strong>做空期权 + 动态对冲 = 做空波动率收割 VRP（波动率风险溢价：因为市场习惯为防暴跌多付一层保费，平时 IV 长期略高于真实波动 RV）</strong>（只要市场比卖价更风平浪静 <code>RV &lt; IV</code> 就赚）。
          </p>
        </CalloutBox>
      </section>

      <section className="lesson-section">
        <h2>2. 动手小游戏：用单步推进亲眼见证“震荡生金”与“摩擦反噬”</h2>
        <p>
          下面游戏默认把你放在「剧烈震荡 (RV=40% vs IV=20%)」的黄金多头环境里，却故意开着<strong>“不对冲 (裸持)”</strong>——注意看红色曲线，哪怕市场天天上蹿下跳，裸拿 Call 最后照样亏光！
        </p>
        <ol>
          <li>
            <strong>第一步（激活对冲机器）：</strong>把对冲频率从「不对冲」切换到「Delta 带宽对冲」或「每步机械对冲」，点击「从头播放」或「单步推进」（若当前停在第 30 步终点，点「回到第 0 步」或「从头播放」即可逐格单步推进），盯着台账里每一步的「当步 Gamma」如何一点点攒钱盖过「当步 Theta」。
          </li>
          <li>
            <strong>第二步（体验摩擦毒打）：</strong>点击预设「过度换手摩擦反噬 (90 bps)」（<code>90 bps</code> 即千分之 9 手续费），你会发现哪怕 <code>RV = 40%</code> 远高于 <code>IV = 20%</code>，机械高频调仓产生的 <code>$6.23</code> 手续费也会把原本 <code>+$4.90</code> 的对冲利润反杀成净亏 <code>-$1.34</code>！
          </li>
          <li>
            <strong>第三步（角色互换当卖方）：</strong>点预设「卖方收租 (做空 IV=30% vs RV=14%)」，体会机构卖波动率基金是如何靠动态对冲稳定收割波动率风险溢价（VRP）的。
          </li>
        </ol>

        <Sim09DeltaHedgingGame />
      </section>

      <section className="lesson-section">
        <h2>3. 为什么现实永远达不到书本里的“零误差完美复制”？</h2>
        <p>
          教科书常常给你一个错觉：“只要做完动态 Delta 对冲，复制利润就是完全确定、零风险的。”
          高盛量化研究主管 Emanuel Derman 与 Michael Kamal（1998）写了一篇著名的纠偏报告，狠狠戳破了这个幻想。
        </p>

        <CalloutBox kind="case" title="高盛一手实证（1998）：即使提前 100% 知道未来波动率，误差依然惊人">
          <p>
            Derman &amp; Kamal（<code>[Doc10-DiscreteHedge, p.3-4]</code>）用 <strong>50,000 次蒙特卡洛模拟</strong>测试了一张完全理想化的 1 个月平值欧式 Call（<code>S=K=100, r=5%, σ=20%, 理论权利金 C0=$2.512</code>）——假设未来波动率 <code>20%</code> 彻底已知不变、零跳空、零手续费：
          </p>
          <p>
            结果令人震惊：如果每天对冲一次（全月 <strong>N = 21 次</strong>），期末复制误差的标准差依然高达 <strong>$0.41</strong>（理论公式 <code>$0.443</code>），占整张期权权利金的 <strong>16.3%</strong>（<code>2σ</code> 极端波动高达 <strong>±32.6%</strong>）！
            而因为误差遵循平方根定律 <code>1 / √N</code>，想把误差砍半到 <strong>8.1%</strong>（<code>$0.20</code>），你必须把对冲频率整整翻 <strong>4 倍</strong>（每天调仓 4 次，<code>N = 84</code>）！
          </p>
        </CalloutBox>
      </section>

      <section className="lesson-section">
        <h2>4. 两个必须警惕的对冲失效边界</h2>
        <CalloutBox kind="boundary" title="路径依赖陷阱 &amp; 离散跳空失血">
          <p>
            <strong>边界一：全月 RV = IV 也不一定保本（Dollar Gamma 路径依赖）。</strong>
            留意积分公式里的乘数 <code>½ · Gamma · S²</code>——只有发生在高 Gamma 区域的震荡，才能有效转化为对冲现金流。
          </p>
          <p>
            如果前半个月标的价格早早偏离行权价（Gamma 几乎归零）才剧烈震荡，后半个月却死死钉在平值不动：虽然全月统计 <code>RV = IV</code>，买方却在低 Gamma 区白白空转、在高 Gamma 区挨足了 Theta 租金，最终照样亏钱（<code>[Doc09-VarSwap, p.12-16]</code>）。
          </p>
          <p>
            <strong>边界二：隔夜跳空与流动性枯竭瞬间击穿对冲。</strong>
            在模拟器里切换「黑天鹅跳空暴跌 (Crash Gap)」可以看到：只要市场在两步之间直接断层跳空 -20%，期间没有任何成交机会让你逐步加减仓，对冲曲线瞬间偏离理论公式。
          </p>
          <p>
            同时换手太勤又会被交易滑点反噬，因此老练做市商都采用 <strong>Delta 带宽（Delta-Band）</strong>：只当净 Delta 偏离超过阈值时才动手调仓。
          </p>
        </CalloutBox>
      </section>
    </>
  ),
  rigorousBasis: [
    {
      title: '连续动态 Delta 对冲损益恒等式（Gamma Scalping 核心定理）',
      kind: '数学定理/算法定义',
      formula:
        'Total Hedged PnL = ∫_0^T e^(r(T-t)) · ½ · Γ_IV(S_t, t) · S_t² · (σ_RV²(t) − σ_IV²) dt',
      summary:
        '假设做市商以隐含波动率 σ_IV 买入欧式期权，并沿真实波动率 σ_RV(t) 路径连续维持 -Delta 现货头寸与无风险资金账户自融资平衡。运用 Itô 引理与 BSM PDE 消去全部一阶随机项后，期末净盈亏恰好是美元 Gamma（½ΓS²）对瞬时方差差 (σ_RV² − σ_IV²) 的路径加权积分。',
      assumptions: '价格路径连续（无有限幅度跳跃）、利率 r 与隐含波动率 σ_IV 已知、连续无摩擦无限可分再平衡。',
      boundaries:
        '该积分自带路径权重 ½Γ(S_t, t)S_t²，因此期权动态对冲并非纯路径无关的方差互换——若高波动发生于深度实值/虚值低 Gamma 区而平值区横盘，即便全期实现 RV = IV 仍会偏离零盈亏。',
      citations: ['[Doc09-VarSwap, p.6, 12-17]', '[Doc10-DiscreteHedge, p.2]'],
    },
    {
      title: 'Derman-Kamal 离散对冲复制误差 √N 缩放定律',
      kind: '数学定理/算法定义',
      formula:
        'σ_P&L ≈ √(π/4) · κ · σ / √N ≈ 0.886 · Vega_annual · σ / √N\nATM 相对误差比例：σ_P&L / C_0 ≈ √(π/4) / √N',
      summary:
        '在离散步长 Δt = T/N 下，每次再平衡等价于用 N 个采样点估算路径样本波动率，其抽样标准误为 σ/√(2N)。即便未来 σ 完全恒定已知且零手续费，离散对冲 P&L 虽均值无偏但方差恒正：N=21 次（日度对冲）对 1 个月平值 Call（$2.512）仍有 ±16.3% 权利金标准差，N=84 次才能缩减至 ±8.1%。',
      assumptions: '等间隔 N 次离散调仓、连续几何布朗运动标的路径、真实波动率与定价隐含波动率相等。',
      boundaries:
        '若叠加固定 bps 买卖价差与手续费，总摩擦成本随调仓次数 N 近似线性增长，而复制风险仅以 1/√N 缓慢下降；工程上须改用基于 Delta 偏离阈值（Delta-Band）的事件驱动再平衡。',
      citations: ['[Doc10-DiscreteHedge, p.3-5]'],
    },
    {
      title: '跳空断层下连续复制崩溃与市场非完备性边界',
      kind: '数学定理/交易所硬规则',
      formula:
        '跳空幅度 J 下单步残差：ΔPnL_jump = V(S(1−J)) − V(S) + Δ·S·J  (包含未对冲的三阶及以上高阶项)',
      summary:
        'Cox, Ross & Rubinstein (1979) 证明一旦单步价格跳跃超过两个离散状态（如突发跳空或跳扩散过程），仅靠“标的资产 + 无风险债券”两类工具无法构成完备复制市场，唯一无套利价格消失。',
      assumptions: '突发跳跃、流动性真空或隔夜停盘竞价场景。',
      boundaries:
        '若做市商依赖自动 API 对冲，还需警惕交割前最后 30 分钟 Deribit 强行将账面 Delta 按 (1 - t/30) 人为线性归零的机制（07:30–08:00 UTC），盲目跟踪衰减后 Delta 会导致 TWAP 期间裸露风险。',
      citations: ['[Doc03-CRR79, p.12-13, 34-35]', '[Doc05-Deribit, L485-L538]'],
    },
  ],
  quizzes: [
    {
      id: 'q1-gamma-scalping-origin',
      prompt:
        '做市商以 20% IV 买入一张平值 Call 并开启动态 Delta 对冲。接下来 30 天股价在 $92 到 $108 之间剧烈往返震荡（实际 RV 高达 40%），但最后一天正好收在 $100 原点。为什么他的净账户依然大幅盈利？',
      options: [
        '因为只要最后收在 $100，交易所会自动退还全部手续费和权利金',
        '每次股价冲高时 Call Delta 变大迫使他高价卖出更多股票，跌回时 Delta 变小迫使他低价买回股票，全月高抛低吸赚的 Gamma 收益远超 Theta 租金',
        '因为期权买入后 Theta 每天都是正的，躺着就能赚时间钱',
        '因为动态对冲会把买入的 Call 自动变成无上限收益的期货',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '交易所不会退还任何权利金，期权本身在原点到期确实一文不值，利润全部来自中间对冲正股的差价！',
        2: '期权多头的 Theta 是负的（每天付租金），全靠震荡赚的 Gamma 收益大于 Theta 才实现净盈利。',
        3: '动态对冲是靠反向交易现货保持 Delta ≈ 0，而不是把期权变成期货。',
      },
      intuitionExplanation:
        '这就是 Gamma Scalping 的精髓：由于 Call 是凸函数，Delta 随股价同向变化（涨时变高、跌时变低）。为了维持 -Delta 对冲中性，你被迫在每次上涨后多卖一点正股、每次下跌后买回一点正股，等于被数学公式强行执行“高抛低吸”，赚的就是 (RV² − IV²) 的差价。',
    },
    {
      id: 'q2-derman-kamal-scaling',
      prompt:
        '根据 Derman & Kamal (1998) 的离散对冲误差定律：如果你每天对冲 1 次（全月 N=21 次），复制误差标准差占权利金的 16.3%。现在老板要求你把这项离散误差压缩到一半（约 8.1%），你需要把对冲频率提高到多少？',
      options: [
        '提高 2 倍（每月 N=42 次）就够了',
        '提高 4 倍（每月 N=84 次，即每天对冲 4 次），因为复制误差按 1/√N 缩放',
        '不需要提高频率，只要把止损设紧一点就行',
        '提高 1.4 倍（每月 N=30 次）',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '1/√2 ≈ 0.707，频率翻倍只能把误差降到约 11.5%，远远无法砍半！',
        2: '离散采样方差源于两次调仓之间的价格波动未被连续对冲，设止损改变不了采样标准差。',
        3: 'N=30 只比 21 多一点，误差仍在 13.6% 左右。',
      },
      intuitionExplanation:
        '统计学平方根定律在这里再次显灵：误差正比于 1/√N。想让误差减半（÷2），调仓次数必须变成 2² = 4 倍（N 从 21 增至 84）；想降到 1/10，调仓次数得暴增 100 倍——这解释了为什么无限加密对冲很快就会撞上手续费天花板。',
    },
    {
      id: 'q3-fee-vs-frequency',
      prompt:
        '当市场手续费与买卖滑点较高（例如单边 40 bps）时，做市商往往放弃“每小时机械定时对冲”，改用“Delta 带宽（Delta-Band）再平衡”。这样做的核心逻辑是什么？',
      options: [
        '只有当 Delta 偏离超过阈值才动手调仓，避免股价微小毛刺来回打脸产生的无效摩擦手续费，在误差与成本间取最优平衡',
        'Delta 带宽策略可以永久把交易手续费降为 0',
        'Delta 带宽策略能让期权在暴跌跳空时也绝不产生亏损',
        '因为交易所禁止交易员每个小时都调整对冲仓位',
      ],
      correctIndex: 0,
      optionFeedback: {
        1: '只要调仓就还是会产生手续费，带宽的作用是大幅减少不必要的微调次数。',
        2: '遇到瞬间大跳空时，任何离散对冲策略都无法避免跳空瞬间的残差风险。',
        3: '交易所通常不禁止高频对冲，真正阻止你这么干的是盘口价差和手续费账单。',
      },
      intuitionExplanation:
        '小幅度的噪音震荡如果每次都去微调 0.01 股对冲，赚不到多少 Gamma 却每次都付真金白银的滑点。设置一个容忍带宽（比如 |Δ_net| ≥ 0.08 才调仓），相当于把小噪音过滤掉、只收割真正跨出带宽的大波动，显著提升净收益。',
    },
    {
      id: 'q4-path-dependence',
      prompt:
        '小李按 25% IV 买了一张 1 个月平值 Call 并严格每日对冲。一个月后统计整个月的已实现波动率 RV 刚好也等于 25.0%，可他却亏了钱。以下哪种路径最可能造成这种看似矛盾的结果？',
      options: [
        '前 3 天股价在平值 K 附近剧烈拉锯，随后平稳走高',
        '月初第一天就一路单边跌到深度虚值 K−30%，随后在远离行权价的低 Gamma 区域剧烈震荡，最后才微弱反弹（或平值区不动）',
        '股价每天都在行权价 K 上下 ±2% 来回震荡',
        '无风险利率刚好等于 0%',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '在平值附近 Gamma 最大，剧烈拉锯正好能帮多头赚足高额 Gamma 收益。',
        2: '天天在平值 K 附近震荡是 Gamma Scalping 多头最梦想的完美路径。',
        3: '利率为 0% 时理想连续方程更简化，不会凭空制造亏损。',
      },
      intuitionExplanation:
        '期权的“方差权重”极其偏心！只有在行权价 K 附近（高 Gamma 区）的震荡才能转换成现金流；一旦标的早早偏离 K 变成深度虚值或实值，Gamma 几乎跌成 0，后面再怎么上蹿下跳都“烫”不出现金来，这正是期权对冲的路径依赖死穴。',
    },
  ],
};
