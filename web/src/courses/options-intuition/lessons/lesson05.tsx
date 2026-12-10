import type { LessonDefinition } from '../../../shell/types';
import { CalloutBox } from '../../../shell/ui/CalloutBox';
import { Sim05DeltaGamma } from '../components/Sim05DeltaGamma';

export const lesson05: LessonDefinition = {
  id: 'lesson-05-delta-gamma',
  number: 5,
  shortTitle: 'Delta 与 Gamma 奇点',
  title: '第 5 课：Delta 与 Gamma——速度与加速度（以及末日轮为何一夜十倍或归零）',
  tagline: 'Delta 告诉你“股票涨 $1 你赚几毛”，Gamma 告诉你“你的速度自己飙升有多猛”；到了到期前最后 48 小时，平值行权价会变成一颗数学炸弹。',
  estimatedMinutes: 16,
  coreTakeaway:
    'Delta（∂V/∂S）是期权的瞬时股票等效持仓，Gamma（∂²V/∂S²）则是 Delta 随股价变化的加速度；由于平值 Gamma 反比于 σ√T，临近或当日到期的“末日轮”（0DTE，Zero Days to Expiration）在行权价附近爆发惊人 Gamma 尖峰，也是做市商“Gamma Squeeze 逼空”与“Pin Risk 钉子风险”的物理根源。',
  renderBody: () => (
    <>
      <section className="lesson-section">
        <h2>1. 开车的比喻：速度表（Delta）与油门加速度（Gamma）</h2>
        <p>
          拿到一张期权后，交易员最关心的问题永远是：<strong>“如果正股明天涨 $1，我手里的期权会涨多少？”</strong>
        </p>
        <p>
          如果把股价移动当成汽车行驶的距离，那么一阶和二阶希腊字母就是你的仪表盘：
        </p>
        <ul>
          <li>
            <strong>Delta（Δ，速度表）：</strong>股票涨 $1，期权价格瞬间跟着动多少。Call 的 Delta 在 <code>0 到 +1</code> 之间（比如 Δ = +0.50，意味着此时 1 张 Call 涨跌就像拿着 0.5 股正股）；Put 的 Delta 在 <code>-1 到 0</code> 之间。
          </li>
          <li>
            <strong>Gamma（Γ，加速度 / 方向盘灵敏度）：</strong>股票涨 $1，你的 <strong>Delta 自己会增加多少</strong>！所有标准期权买方（无论是买 Call 还是买 Put）的 Gamma 都<strong>严格大于 0</strong>——涨的时候越赚越快，跌的时候越亏越慢！
          </li>
        </ul>

        <CalloutBox kind="intuition" title="为什么买期权的“动态杠杆”比融资买股更温柔？">
          <p>
            假设你买了一手平值 Call（Δ = +0.50, Γ = +0.05）：股票上涨时，你的 Delta 会自动从 0.50 爬向 0.65、0.80，<strong>越顺风仓位自动越重</strong>；股票下跌时则缩向 0.35、0.15，<strong>越逆风仓位自动刹车</strong>！
          </p>
          <p>
            这段“加速多赚的奖金”在数学上约等于 <strong>½ × Gamma × (ΔS)²</strong>（比如股价涨 $3 期间，Delta 匀加速攀升多出来的那块弯月面积）。反过来，卖方（Short Gamma）则是逆风加速冲崖、顺风减速。
          </p>
        </CalloutBox>
      </section>

      <section className="lesson-section">
        <h2>2. 动手实验：亲手引爆“末日轮（0DTE，临近或当日到期）”平值 Gamma 奇点</h2>
        <p>
          在下方联动实验室里，左右两张图同步展示了同一期权的 <strong>Delta S 型曲线</strong>与 <strong>Gamma 钟形尖峰</strong>（灰色虚线是 30 天期温和对照）。
        </p>
        <p>
          默认状态是一个还有 30 天、股价远在 $85 的虚值 Call（几乎没有动能）。请你<strong>把股价拉回行权价 K = $100 附近，再点击右上角「1 天期」或「2 天期」</strong>——亲眼看蓝色 Delta 折成一道垂直悬崖，红色 Gamma 刺破天际！
        </p>

        <Sim05DeltaGamma />
      </section>

      <section className="lesson-section">
        <h2>3. 为什么“末日轮”能一夜十倍，也能几小时归零？</h2>
        <p>
          看看实验底下那张「突发单日标的跳动对比表」，数学真相一览无余：在距离到期还有 30 天时，股价涨 +3% 也许只让 Call 盈利 +40%；但在<strong>还剩 1 天到期、卡在行权价 $100 上</strong>的平值期权（权利金可能只剩 $1.00），只要正股跳涨 +3%（+$3），它立刻变成实值 $3.00，收益率直接飙升 <strong>+200% 甚至数倍</strong>！
        </p>
        <p>
          原因全藏在平值 Gamma 公式里：<code>Γ_ATM ≈ 0.3989 / (S·σ·√T)</code>（其中的 <code>0.3989</code> 就是标准正态钟形曲线最高点的高度 <code>1/√(2π)</code>）。当时间 <code>T</code> 从 30 天压缩到 1 天，平值 Gamma 放大 <code>√30 ≈ 5.48 倍</code>，Delta 会在 <code>0</code> 和 <code>1</code> 之间疯狂横跳！
        </p>

        <CalloutBox kind="case" title="真实历史与交易所硬机制：2021 年 GME Gamma Squeeze &amp; Deribit 到期防线">
          <ul>
            <li>
              <strong>散户买 Call 引爆做市商追涨（2021 年 1 月 GME）：</strong>股价数日内从 <strong>$20</strong> 飙升至 <strong>$483</strong>。卖给散户虚值 Call 的做市商处于剧烈<strong>负 Gamma</strong>——股价每涨一截，负 Delta 敞口就急剧扩大，迫使对冲系统在现货市场<strong>机械追买正股</strong>，反过来引爆逼空螺旋（Gamma Squeeze）。
            </li>
            <li>
              <strong>交易所加装“末日减震阀”（Deribit 规则）：</strong>交割前最后 30 分钟（<code>07:30–08:00 UTC</code>）平值 Gamma 飙至极限，极易引发 <strong>Pin Risk（钉子风险：价格卡在 K 附近让对冲盘来回打脸砍仓）</strong>。为此 Deribit 强制按 <code>(1 − t/30)</code> 线性衰减账面推送 Delta，防止踩踏盘口（<code>[Doc05-Deribit, L485-L538]</code>）。
            </li>
          </ul>
        </CalloutBox>

        <CalloutBox kind="boundary" title="千万别只看 Gamma 不看 Vanna 与手续费">
          <p>
            <strong>没有免费的 Gamma：</strong>第 6 课和第 9 课会揭晓，超高正 Gamma 的另一面是极度残酷的负 Theta（时间租金）——如果末日轮当天股价横盘卡在 $99.50 不动，哪怕方向没跌，时间价值也会在几小时内蒸发 100%。同时当波动率剧烈跳动时，交叉导数 <strong>Vanna（∂Δ/∂σ）</strong>会偷偷改变你的虚值 Delta，令单维度静态对冲失效。
          </p>
        </CalloutBox>
      </section>
    </>
  ),
  rigorousBasis: [
    {
      title: 'BSM 一阶 Delta、二阶 Gamma 及交叉希腊字母 Vanna / Volga 定义',
      kind: '数学定理/算法定义',
      formula:
        'Δ_C = ∂C/∂S = e^(−qT)·N(d_1),     Δ_P = e^(−qT)·(N(d_1) − 1)   (Δ_C − Δ_P = e^(−qT))\nΓ = ∂²V/∂S² = e^(−qT)·n(d_1) / (S·σ·√T) ≥ 0\nVanna = ∂Δ/∂σ = −e^(−qT)·n(d_1)·d_2 / σ\nVolga (Vomma) = ∂²V/∂σ² = ν_annual · (d_1·d_2) / σ',
      summary:
        '在同一行权价和到期日下，欧式 Call 与 Put 的 Gamma 严格相等且非负（体现价格关于标的 S 的凸性）。平值处 n(d_1) 达到峰值，Γ_ATM 近似反比于 S·σ·√T。',
      assumptions: 'BSM 连续扩散模型框架下二阶可微价格函数。',
      boundaries:
        '当 T → 0⁺ 时，平值 Gamma 趋于无穷大（狄拉克 δ 奇点），Delta 收敛为阶跃指示函数；此时任何二阶泰勒展开 ΔV ≈ Δ·ΔS + 0.5·Γ·(ΔS)² 在大跳空下均会失真。此外 Vanna 的符号取决于 d_2：对虚值 Call（K > S 通常 d_2 < 0），Vanna > 0，意味着 IV 暴涨会推高虚值 Call 的 Delta。',
      citations: ['[Doc01-MIT-BS, p.12]', '[Doc02-Merton71, p.61, 67]', '[Doc09-VarSwap, p.11-17]'],
    },
    {
      title: '到期前最后 30 分钟 Pin Risk 与交易所人工 Delta 衰减硬规则',
      kind: '数学定理/交易所硬规则',
      formula:
        '到期前 30 分钟 (07:30–08:00 UTC) 线性平滑因子: w(t) = 1 − t / 30\n交割前估值平滑切换为 30 分钟 TWAP 预估交割价 EDP',
      summary:
        '临近交割时，若标的价格在行权价 K 上下微小穿刺，真实理论 Delta 会在 0 与 ±1 间剧烈切换（Pin Risk），令做市商与自动对冲策略产生巨额无效滑点。交易所被迫在最后半小时逐步剥离到期腿的账面 Delta 权重。',
      assumptions: 'Deribit 欧式期权 08:00 UTC 交割引擎及强平/风险监控参数规范。',
      boundaries:
        '虽然 API 推送的账面 Delta 被人为平滑归零，但真实交割结算仍严格按到期瞬间 EDP 相对 K 的实虚值状态执行；量化脚本若过早解除对冲，在最后 15 分钟剧烈拉盘中仍会承受裸敞口波动。',
      citations: ['[Doc05-Deribit, L485-L538]'],
    },
  ],
  quizzes: [
    {
      id: 'q1-gamma-definition',
      prompt:
        '某交易员买入了一手平值 Call，此时 Delta = +0.50，Gamma = +0.06。突然正股单日大涨 +$3.00（假设隐含波动率和时间变化暂不计）。利用二阶泰勒近似，以下哪个描述最贴近真实发生的事情？',
      options: [
        '期权价格只涨 0.50 × 3 = $1.50，因为 Delta 固定不变',
        'Delta 本身跟着上涨了约 0.06 × 3 = +0.18（升至 ~0.68），期权价格实际涨幅约 0.50×3 + 0.5×0.06×9 = +$1.77，比线性估算多赚了凸性红利',
        '由于上涨，Delta 会降到 +0.32，涨得越来越慢',
        'Gamma 只有对 Put 才大于 0，对 Call 而言 Gamma 永远是负数',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '这是忽略了二阶导数 Gamma 的线性错觉！Delta 不是常数，它会随着股价上涨同步变大。',
        2: '那是“卖出 Call（负 Gamma）”的体验；买 Call 时上涨会让期权更接近实值，Delta 只会往 +1 爬升。',
        3: '无论买入 Call 还是买入 Put，只要是标准期权多头，Gamma 永远严格 ≥ 0，而且同 K 同 T 下 Call 与 Put 的 Gamma 完全相等！',
      },
      intuitionExplanation:
        'Delta 是当前速度（0.50），Gamma 是加速度（0.06）。股价连涨 $3 时，期权就像一路挂高挡踩油门：第一个 $1 赚约 $0.53，第三个 $1 已经按接近 $0.65 的速度在赚了，二阶项 0.5·Γ·(ΔS)² = +$0.27 就是正 Gamma 送给买方的非线性奖金！',
    },
    {
      id: 'q2-0dte-gamma-explosion',
      prompt:
        '为什么交易员把临近到期（0DTE / 最后 1–2 天）且现价贴近行权价的平值期权称为“疯狂末日轮”？从 BSM 数学结构看，最根本的原因是什么？',
      options: [
        '因为平值 Gamma 近似反比于 √T，最后 48 小时内平值 Gamma 呈数倍尖峰爆发，Delta 曲线塌缩成垂直悬崖，微小的现货波动就能引爆倍级盈亏',
        '因为最后 2 天交易所把所有期权合约乘数强制放大 10 倍',
        '因为最后 2 天无风险利率会突然飙升到 100%',
        '因为末日轮期权的 Vega（对波动率的敏感度）达到了全年最大值',
      ],
      correctIndex: 0,
      optionFeedback: {
        1: '合约乘数从挂牌第一天起就固定不变，变的是期权自身的曲率 Γ ∝ 1/√T。',
        2: '无风险利率和到期最后几天无关，而且短期限上利率项 K·T·r 几乎可以忽略。',
        3: '刚好相反！Vega 正比于 √T，临近到期时 Vega 趋近于 0，飙到极限的是 Gamma 而不是 Vega。',
      },
      intuitionExplanation:
        '如果把 30 天期的平值期权压到 1 天，剩余时间 T 缩小为 1/30，平值 Gamma 瞬间放大 √30 ≈ 5.48 倍！此时行情稍微偏向行权价另一侧 1%，期权命运就在“大赚”与“归零”之间瞬间翻转，所以极廉价的权利金配上极高的 Gamma 带来了极其剧烈的倍级回报或归零。',
    },
    {
      id: 'q3-gamma-squeeze',
      prompt:
        '2021 年 1 月 GME 逼空期间，市场常提到做市商遭遇了“Gamma Squeeze（伽马逼空）”。其底层机械反馈链条是怎样的？',
      options: [
        '散户大量卖出 Put，做市商为了对冲只能无限卖空股票',
        '散户大量买入近月虚值 Call，卖方做市商被迫处于负 Gamma 状态；股价上涨时做市商的负 Delta 急剧扩大，被迫在更高价位机械追买正股对冲，进一步推高股价',
        '做市商全部买入了 30 年期国债导致股票流动性枯竭',
        '因为监管机构强制把所有 Call 的行权价下调了 50%',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '若散户卖出 Put，做市商买入 Put 处于正 Gamma 状态，股价上涨时只需顺势减仓对冲，并不会被迫追涨制造逼空螺旋。',
        2: '国债交易和股票期权 Delta 对冲链条无关。',
        3: '行权价只会在除权除息或拆股时按比例调整，不会人为下调。',
      },
      intuitionExplanation:
        '做市商靠赚买卖价差吃饭，不愿赌方向，所以必须保持 Delta ≈ 0。当散户疯抢 Call 时，做市商只能做对手盘卖 Call（Short Gamma）；一旦股价猛涨，卖出 Call 的负 Delta 从 -0.15 狂飙到 -0.75，对冲系统别无选择，只能在市场上疯狂扫货买股回补，亲手给火箭添了一把燃料。',
    },
    {
      id: 'q4-pin-risk',
      prompt:
        '如果你在周五临近收盘前（还有 15 分钟到期），持有即将到期的平值期权组合（且目前标的价格就死死钉在行权价 $100.00 上下 $0.10 来回晃）。交易员管这种让人睡不着觉的处境叫什么？',
      options: [
        'Pin Risk（钉子风险）：此时理论 Delta 在 0 和 1 之间疯狂横跳，无法确定到底会不会被行权交割，强行追随对冲只会被反复打脸割肉',
        'Rho Risk（利率风险）：最后 15 分钟央行利率随时可能翻倍',
        'Vega Explosion（维加爆炸）：最后 15 分钟 Vega 变成无穷大',
        'Calendar Arbitrage（日历套利）：说明今天肯定白捡无风险利润',
      ],
      correctIndex: 0,
      optionFeedback: {
        1: '最后 15 分钟利率的影响趋近于 0（T ≈ 0.00003 年）。',
        2: '最后 15 分钟 Vega 几乎归零，爆炸的是 Gamma 不是 Vega。',
        3: 'Pin Risk 是到期交割与高频对冲的噩梦，绝不是白捡套利。',
      },
      intuitionExplanation:
        '这就是交易所与做市商最头疼的 Pin Risk（钉子风险）：股价钉在行权价 $100 上，哪怕只跳动一毛钱到 $100.05 还是 $99.95，就决定你明天账上是多出一手正股还是空手，导致理论 Delta 剧烈跳变、对冲指令来回买高卖低（甚至衍生出 Deribit 最后 30 分钟强制平滑衰减 Delta 的专门风控规则）。',
    },
  ],
};
