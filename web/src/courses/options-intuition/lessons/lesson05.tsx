import type { LessonDefinition } from '../../../shell/types';
import { CalloutBox } from '../../../shell/ui/CalloutBox';
import { Fig05DeltaGamma } from '../components/Fig05DeltaGamma';

export const lesson05: LessonDefinition = {
  id: 'lesson-05-delta-gamma',
  number: 5,
  shortTitle: 'Delta 与 Gamma 奇点',
  title: '第 5 课：Delta 与 Gamma——一阶敞口、二阶曲率与临期奇点',
  tagline: 'Delta 衡量期权对股价的一阶斜率，Gamma 衡量 Delta 自身的变化速率；临近到期时，平值行权价附近会出现剧烈的曲率尖峰。',
  estimatedMinutes: 16,
  coreTakeaway:
    'Delta（∂V/∂S）是期权的瞬时等效持股数，Gamma（∂²V/∂S²）是 Delta 随股价变化的加速度；由于平值 Gamma 反比于 σ√T，临近到期（0DTE）在行权价附近爆发极高曲率尖峰，引发做市商 Gamma 逼空与钉子风险。',
  visualMode: 'diagram',
  renderBody: () => (
    <>
      <section className="lesson-section">
        <h2>1. 一阶斜率与二阶曲率：Delta 和 Gamma 的几何意义</h2>
        <p>
          衡量期权价格对标的变动的敏感度，需要同时观察价格曲线在当前位置的<strong>切线斜率</strong>与<strong>弯曲程度</strong>：
        </p>
        <ul>
          <li>
            <strong>Delta（Δ = ∂V/∂S）：</strong>标的上涨 $1 时，期权价值的瞬时变化量。Call 的 Delta 位于 <code>0</code> 至 <code>+1</code>——例如 <code>Δ = +0.50</code> 等效于持有 0.5 股标的；Put 的 Delta 位于 <code>-1</code> 至 <code>0</code>。
          </li>
          <li>
            <strong>Gamma（Γ = ∂²V/∂S²）：</strong>标的上涨 $1 时，Delta 自身的增量。所有标准期权买方的 Gamma 均<strong>严格大于 0</strong>。
          </li>
        </ul>

        <CalloutBox kind="intuition" title="正 Gamma 的动态仓位效应">
          <p>
            以平值 Call（<code>Δ = +0.50, Γ = +0.05</code>）为例：标的上涨时，Delta 自动从 0.50 攀升至 0.65、0.80，<strong>顺势自动增仓</strong>；标的下跌时，Delta 收缩至 0.35、0.15，<strong>逆势自动减仓</strong>。
          </p>
          <p>
            按二阶泰勒展开，这段曲线弯曲带来的额外凸性增益约等于 <strong>½ × Gamma × (ΔS)²</strong>。卖方（Short Gamma）的方向完全相反：标的越朝不利方向运动，亏损敞口加速扩大。
          </p>
        </CalloutBox>
      </section>

      <section className="lesson-section">
        <h2>2. 图解：临期 Delta 陡化、Gamma 奇点与 GME 轧空闭环</h2>
        <p>
          第一张图对比 90 天、30 天与 3 天剩余期限下 BSM Delta 与 Gamma 的急剧演化；第二张图拆解 2021 年 GME 轧空中做市商负 Gamma 追买的正反馈闭环。
        </p>

        <Fig05DeltaGamma />
      </section>

      <section className="lesson-section">
        <h2>3. 临期奇点的数学机制：为什么 0DTE 盈亏高度两极化？</h2>
        <p>
          平值 Gamma 近似满足 <code>Γ_ATM ≈ 0.3989 / (S·σ·√T)</code>，其中 <code>0.3989</code> 为标准正态密度峰值 <code>1/√(2π)</code>。当剩余时间 <code>T</code> 从 30 天压缩至 1 天，平值 Gamma 放大 <code>√30 ≈ 5.48 倍</code>，Delta 曲线在行权价处塌缩为近乎垂直的阶跃。
        </p>
        <p>
          此时期权权利金可能仅剩 <code>$1.00</code>：只要标的跳涨 <code>+3%</code>（<code>+$3</code>），合约立即转为 <code>$3.00</code> 实值并收获数倍回报；反之若标的横盘或微跌，权利金则在数小时内归零。
        </p>

        <CalloutBox kind="case" title="真实历史案例：2021 年 1 月 GME 逼空中的 Gamma Squeeze">
          <p>
            2021 年 1 月，美股 GameStop（GME）股价在数个交易日内从约 <strong>$20</strong> 飙升至盘中最高 <strong>$483</strong>。
          </p>
          <p>
            大量散户集中买入近月虚值 Call，迫使充当对手盘的做市商持有剧烈的<strong>负 Gamma</strong> 敞口。股价每上涨一截，做市商的负 Delta 缺口便急剧扩大，风控系统不得不在现货市场<strong>机械追买正股</strong>以恢复中性，反过来推高股价并形成正反馈循环（Gamma Squeeze）。
          </p>
        </CalloutBox>

        <CalloutBox kind="boundary" title="临界边界：钉子风险（Pin Risk）、时间租金与 Vanna">
          <p>
            <strong>钉子风险与交易所平滑规则：</strong>交割前若标的价格钉在行权价 <code>K</code> 附近，理论 Delta 会在 <code>0</code> 与 <code>±1</code> 间反复横跳，令对冲盘不断高买低卖。为此，Deribit 在交割前最后 30 分钟（<code>07:30–08:00 UTC</code>）强制按 <code>(1 − t/30)</code> 线性衰减推送 Delta 以缓和盘口踩踏。
          </p>
          <p>
            <strong>成本与交叉导数：</strong>高正 Gamma 必然伴随高额负 Theta 时间租金，临期横盘会在数小时内耗尽本金。此外，波动率剧变时，交叉导数 <strong>Vanna（∂Δ/∂σ）</strong>会直接改变虚值期权的 Delta，令单变量对冲失效。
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
        '某交易员买入平值 Call，当前 Delta = +0.50，Gamma = +0.06。标的盘中上涨 +$3.00（暂不计 IV 与时间变化）。按二阶泰勒近似，以下哪项描述最准确？',
      options: [
        '期权价格只涨 0.50 × 3 = $1.50，因为 Delta 固定不变',
        'Delta 自身随上涨增加约 0.06 × 3 = +0.18（升至 ~0.68），期权涨幅约 0.50×3 + 0.5×0.06×9 = +$1.77，多出凸性增益',
        '由于上涨，Delta 会降至 +0.32，上涨速度变慢',
        'Gamma 仅对 Put 大于 0，对 Call 恒为负数',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '这是忽略二阶导数 Gamma 的线性近似误差；Delta 会随标的价格同步上移。',
        2: '那是卖出 Call（负 Gamma）的特征；买入 Call 在上涨时趋近实值，Delta 向 +1 靠拢。',
        3: '标准期权多头的 Gamma 恒为非负，且同 K、同 T 下欧式 Call 与 Put 的 Gamma 完全相等。',
      },
      intuitionExplanation:
        'Delta 为一阶斜率（0.50），Gamma 为斜率变化率（0.06）。股价上涨 $3 期间，斜率逐步攀升，二阶项 0.5·Γ·(ΔS)² = +$0.27 即为正 Gamma 带来的非线性凸性增益。',
    },
    {
      id: 'q2-0dte-gamma-explosion',
      prompt:
        '临近到期（0DTE 或最后 1–2 天）的平值期权盈亏极为剧烈。从 BSM 数学结构看，最核心的原因是什么？',
      options: [
        '平值 Gamma 近似反比于 √T，最后 48 小时 Gamma 呈数倍尖峰放大，Delta 塌缩成近乎垂直的阶跃，微小标的波动即可触发倍级盈亏',
        '最后 2 天交易所会把期权合约乘数放大 10 倍',
        '最后 2 天无风险利率会跃升至 100%',
        '临近到期时平值期权的 Vega 达到全年峰值',
      ],
      correctIndex: 0,
      optionFeedback: {
        1: '合约乘数在合约存续期内固定不变，发生剧变的是曲率 Γ ∝ 1/√T。',
        2: '无风险利率与单合约到期日无关，且极短期限下利率贴现项几乎可忽略。',
        3: '规律相反：Vega 正比于 √T，临近到期时 Vega 趋近于 0，爆发的是 Gamma。',
      },
      intuitionExplanation:
        '期限由 30 天压缩至 1 天时，平值 Gamma 放大 √30 ≈ 5.48 倍。标的仅偏离行权价 1% 就足以决定合约归零或倍增，廉价权利金叠加高曲率造就了极端的收益分化。',
    },
    {
      id: 'q3-gamma-squeeze',
      prompt:
        '2021 年 1 月 GME 逼空行情中，“Gamma Squeeze（伽马逼空）”的底层传导链条是什么？',
      options: [
        '散户大量卖出 Put，做市商被迫持续卖空正股',
        '散户大量买入近月虚值 Call，对手盘做市商处于负 Gamma 状态；股价上涨导致负 Delta 急剧扩大，迫使做市商在更高价位机械追买正股对冲，进一步推高股价',
        '做市商集中买入 30 年期国债导致股票流动性枯竭',
        '监管机构临时将所有 Call 的行权价下调了 50%',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '若散户卖 Put，做市商买入 Put 处于正 Gamma，股价上涨时只需顺势减仓，不会引发追涨循环。',
        2: '国债配置与股票期权的 Delta 动态对冲机制无直接关联。',
        3: '行权价仅在分红拆股等公司行动时按规则调整，不会人为下调。',
      },
      intuitionExplanation:
        '做市商维持 Delta ≈ 0 以剥离方向风险。向散户卖出大量 Call 后，做市商持有负 Gamma 头寸；股价急涨使负 Delta 从 -0.15 扩至 -0.75，对冲系统只能在现货市场持续买股回补，助推价格继续上行。',
    },
    {
      id: 'q4-pin-risk',
      prompt:
        '到期日收盘前最后 15 分钟，标的价格紧贴行权价 $100.00 上下 $0.10 反复波动，持有平值期权头寸的交易员面临何种特定风险？',
      options: [
        'Pin Risk（钉子风险）：理论 Delta 在 0 与 1 之间剧烈切换，是否行权交割高度不确定，频繁追随对冲只会造成反复滑点损耗',
        'Rho Risk（利率风险）：最后 15 分钟央行利率随时可能翻倍',
        'Vega Explosion（维加爆炸）：最后 15 分钟 Vega 趋向无穷大',
        'Calendar Arbitrage（日历套利）：说明存在确定的无风险价差',
      ],
      correctIndex: 0,
      optionFeedback: {
        1: '最后 15 分钟利率对定价的影响趋近于 0。',
        2: '临近到期时 Vega 趋近于 0，剧烈放大的是 Gamma。',
        3: 'Pin Risk 是到期交割与高频对冲的典型风险源，并非无风险套利。',
      },
      intuitionExplanation:
        '标的价格紧贴行权价时，收盘相差几美分便决定合约是否实值交割，理论 Delta 在 0 与 ±1 间剧烈跳动，强行跟踪对冲极易高买低卖——这也是 Deribit 在最后 30 分钟强制线性衰减推送 Delta 的原因。',
    },
  ],
};
