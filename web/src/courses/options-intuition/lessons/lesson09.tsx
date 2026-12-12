import type { LessonDefinition } from '../../../shell/types';
import { CalloutBox } from '../../../shell/ui/CalloutBox';
import { Sim09DeltaHedgingGame } from '../components/Sim09DeltaHedgingGame';

export const lesson09: LessonDefinition = {
  id: 'lesson-09-delta-hedging-scalp',
  number: 9,
  shortTitle: '动态 Delta 对冲与 Gamma 剥头皮',
  title: '第 9 课：动态 Delta 对冲与 Gamma Scalping——波动率差价的兑现机制',
  tagline: '通过实时对冲剥离方向敞口后，期权盈亏不再取决于标的最终涨跌，而锚定已实现波动率与隐含波动率的方差之差。',
  estimatedMinutes: 16,
  coreTakeaway:
    '动态 Delta 中性对冲剥离方向风险后，净盈亏由实际震荡方差（RV²）与成交隐含方差（IV²）之差决定；现实中只能离散再平衡，调仓次数 N 按 1/√N 压缩复制误差，却线性推高交易摩擦成本。',
  visualMode: 'interactive',
  renderBody: () => (
    <>
      <section className="lesson-section">
        <h2>1. 标的回到原点，为什么动态对冲仍能产生净盈利？</h2>
        <p>
          假设你在市场平静期按 <code>20% IV</code> 买入 1 张 30 天平值 Call（现价 <code>$100</code>，<code>K=$100</code>），并立即卖空 <code>0.50</code> 股正股令初始 Delta 归零。随后 30 天标的在 <code>$106</code> 与 <code>$94</code> 之间剧烈往返震荡，到期日却恰好收于 <code>$100</code> 原点。
        </p>
        <p>
          若裸持该 Call 不作处理，合约到期归零并亏光全部权利金。但执行 <strong>Gamma Scalping（动态高抛低吸）</strong> 的对冲账户却能将震荡转化为正现金流：
        </p>
        <ul>
          <li>
            <strong>标的升至 $106：</strong>Call 的 Delta 从 <code>0.50</code> 攀升至 <code>0.80</code>。为恢复 Delta 中性，系统在高位<strong>加空 0.30 股</strong>正股。
          </li>
          <li>
            <strong>标的跌回 $94：</strong>Call 的 Delta 回落至 <code>0.20</code>。系统在低位<strong>买回 0.60 股</strong>平仓。
          </li>
          <li>
            <strong>收于 $100 原点：</strong>每一轮大幅波动都在公式驱动下完成一次高抛低吸；只要累计对冲价差超过每日支付的 <code>Theta</code> 时间成本，总账本即实现净盈利。
          </li>
        </ul>

        <CalloutBox kind="intuition" title="Gamma Scalping 积分恒等式">
          <p>
            将全周期内每一步的 Gamma 对冲收益扣除 Theta 租金积分求和，连续扩散条件下可得核心恒等式：
          </p>
          <p className="mono" style={{ fontWeight: 600, margin: '0.4rem 0 0.6rem' }}>
            对冲总净盈亏 ≈ Σ ½ · Gamma · S² · (RV² − IV²) · Δt
          </p>
          <p>
            由此衍生出波动率交易的两类核心头寸：<strong>做多期权配动态对冲等于做多已实现波动率</strong>（<code>RV &gt; IV</code> 盈利）；<strong>做空期权配动态对冲则旨在收割 VRP（波动率风险溢价）</strong>——由于市场长期愿为防暴跌多付一层保费，常态下 <code>IV</code> 略高于 <code>RV</code>，行情平静时卖方获利。
          </p>
        </CalloutBox>
      </section>

      <section className="lesson-section">
        <h2>2. 互动模拟：单步追踪对冲盈亏与换手摩擦</h2>
        <p>
          默认剧本为 RV=40% 远超 IV=20% 的震荡行情。开启不同对冲策略并加入手续费，观察净盈亏如何反转。
        </p>

        <Sim09DeltaHedgingGame />
      </section>

      <section className="lesson-section">
        <h2>3. 离散对冲误差：即便预知波动率，复制也无法零风险</h2>
        <p>
          连续时间推导容易带来“动态对冲即可锁定无风险收益”的误解。高盛量化研究团队 Emanuel Derman 与 Michael Kamal（1998）用蒙特卡洛实验定量揭示了离散调仓的残差边界。
        </p>

        <CalloutBox kind="case" title="真实文献实证（1998）：完全预知未来波动率时的离散误差">
          <p>
            Derman 与 Kamal 对 1 个月平值欧式 Call（<code>S=K=100, r=5%, σ=20%, C0=$2.512</code>）运行 <strong>50,000 次蒙特卡洛模拟</strong>，且假设未来波动率恒为 <code>20%</code>、零跳空、零手续费。
          </p>
          <p>
            结果显示，每日对冲一次（全月 <strong>N = 21 次</strong>）的期末复制误差标准差仍高达 <strong>$0.41</strong>（理论值 <code>$0.443</code>），占权利金的 <strong>16.3%</strong>，2σ 区间宽达 <strong>±32.6%</strong>。因误差按 <code>1 / √N</code> 缩放，想将误差减半至 <strong>8.1%</strong>（<code>$0.20</code>），调仓频率必须翻 <strong>4 倍</strong>至每日 4 次（<code>N = 84</code>）。
          </p>
        </CalloutBox>
      </section>

      <section className="lesson-section">
        <h2>4. 两项对冲失效边界</h2>
        <CalloutBox kind="boundary" title="路径依赖陷阱与跳空摩擦约束">
          <p>
            <strong>边界一：全月 RV = IV 并不保证保本（路径依赖）。</strong>
            积分权重 <code>½ · Gamma · S²</code> 高度集中在行权价附近。若标的早早偏离行权价进入低 Gamma 区才剧烈震荡、在平值区反而横盘，即便全月统计 <code>RV = IV</code>，买方仍在高 Gamma 区白交 Theta，最终依然亏损。
          </p>
          <p>
            <strong>边界二：隔夜跳空与交易成本权衡。</strong>
            行情在两步间断层跳空时，市场不存在中间成交价供连续调仓，复制误差骤增。而在常态行情下，过度加密调仓又会被买卖价差与手续费反噬；实盘因此普遍采用 <strong>Delta 带宽（Delta-Band）</strong>，仅当净敞口偏离超阈值时才触发再平衡。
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
        '做市商以 20% IV 买入平值 Call 并实施动态 Delta 对冲。随后 30 天股价在 $92 至 $108 间剧烈震荡（RV 达 40%），到期日恰收于 $100 原点。为什么净账户仍大幅盈利？',
      options: [
        '收于原点时交易所自动退还全部手续费与权利金',
        '上涨时 Delta 放大迫使其高位加空标的，下跌时 Delta 缩小迫使其低位买回，全月高抛低吸赚取的 Gamma 收益远超 Theta 成本',
        '期权多头每日 Theta 为正，持续贡献时间收益',
        '动态对冲会自动把买入的 Call 转化为期货头寸',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '交易所不会退还权利金；期权本身在原点到期归零，盈利全部源于过程中的现货对冲差价。',
        2: '期权多头的 Theta 为负，须靠震荡赚取的 Gamma 收益盖过 Theta 才实现净盈利。',
        3: '动态对冲是通过反向现货头寸维持 Delta ≈ 0，而非改变合约属性。',
      },
      intuitionExplanation:
        '标准 Call 的凸性使 Delta 与股价同向变化。维持 -Delta 中性迫使系统在每次冲高后多卖现货、回落后买回现货，实质是将高于 IV 的实际波动率转化为高抛低吸现金流。',
    },
    {
      id: 'q2-derman-kamal-scaling',
      prompt:
        '根据 Derman & Kamal（1998）的离散对冲误差定律，每日对冲 1 次（全月 N=21）复制误差标准差占权利金的 16.3%。若要将该误差压缩至一半（约 8.1%），调仓频率需提升至多少？',
      options: [
        '提高 2 倍（每月 N=42 次）即可',
        '提高 4 倍（每月 N=84 次，即每日 4 次），因为复制误差按 1/√N 缩放',
        '无需提高频率，收紧止损线即可压缩误差',
        '提高 1.4 倍（每月 N=30 次）',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '1/√2 ≈ 0.707，频率翻倍仅将误差降至约 11.5%，无法减半。',
        2: '离散采样误差来自两次调仓间的未对冲波动，设置止损无法改变采样方差。',
        3: 'N=30 时相对误差仍在 13.6% 左右。',
      },
      intuitionExplanation:
        '离散对冲误差遵循统计学平方根律 1/√N。误差减半需要采样次数扩大至 2² = 4 倍（N 由 21 增至 84），这决定了单纯提高频率很快就会触及交易成本天花板。',
    },
    {
      id: 'q3-fee-vs-frequency',
      prompt:
        '当手续费与买卖滑点较高（例如单边 40 bps）时，做市商常以“Delta 带宽（Delta-Band）”替代固定定时对冲。其核心权衡逻辑是什么？',
      options: [
        '仅在净 Delta 偏离超过阈值时调仓，过滤微小噪音引发的无效换手，在复制误差与交易摩擦之间取最优平衡',
        'Delta 带宽可将交易手续费降至零',
        'Delta 带宽能完全消除暴跌跳空时的对冲残差',
        '交易所禁止按小时执行定时对冲',
      ],
      correctIndex: 0,
      optionFeedback: {
        1: '调仓仍需支付手续费，带宽策略是通过减少无效微调来降低总摩擦。',
        2: '遇到断层跳空时，任何离散对冲策略均无法避免跳空残差。',
        3: '限制高频机械调仓的是滑点与佣金成本，而非交易所禁令。',
      },
      intuitionExplanation:
        '小幅噪音震荡下频繁微调 0.01 股对冲几乎不产生 Gamma 收益，却每次支付真实滑点。设定容忍阈值（如 |Δ_net| ≥ 0.08 才调仓）能有效削减摩擦成本并改善净回报。',
    },
    {
      id: 'q4-path-dependence',
      prompt:
        '交易员按 25% IV 买入 1 个月平值 Call 并严格每日对冲。月末统计实际波动率 RV 恰好等于 25.0%，账户却录得净亏损。哪种路径最可能引发这一结果？',
      options: [
        '月初在平值 K 附近反复拉锯，随后平稳走高',
        '月初立即单边跌入深度虚值 K−30%，随后在远离行权价的低 Gamma 区剧烈震荡，而在平值附近几乎不动',
        '标的每日都在行权价 K 上下 ±2% 区间震荡',
        '市场无风险利率恰好等于 0%',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '平值区 Gamma 最大，剧烈拉锯有利于多头兑现高额 Gamma 收益。',
        2: '持续围绕平值 K 震荡是 Gamma Scalping 多头最理想的兑现路径。',
        3: 'r = 0% 使理论积分方程更简洁，本身不会额外制造亏损。',
      },
      intuitionExplanation:
        '期权动态对冲的方差权重 ½ΓS² 高度依赖标的位置：一旦标的远离行权价跌入深度虚值，Gamma 趋近于 0，后续再剧烈的震荡也无法转化为对冲现金流，这就是期权对冲的路径依赖边界。',
    },
  ],
};
