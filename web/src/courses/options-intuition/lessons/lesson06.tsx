import type { LessonDefinition } from '../../../shell/types';
import { CalloutBox } from '../../../shell/ui/CalloutBox';
import { Sim06ThetaVegaCrush } from '../components/Sim06ThetaVegaCrush';

export const lesson06: LessonDefinition = {
  id: 'lesson-06-theta-vega-ivcrush',
  number: 6,
  shortTitle: 'Theta、Vega 与 IV Crush',
  title: '第 6 课：Theta（时间腐烂）与 Vega（波动率赌注）——财报夜“方向猜对却亏钱”的真相',
  tagline: '期权价格里不仅装着股价涨跌的方向，还装着“每天必交的时间租金”和“对未来不确定性的恐慌溢价”。',
  estimatedMinutes: 15,
  coreTakeaway:
    '每份正 Gamma（爆发凸性）都要靠每日支付负 Theta（时间租金）来交换；而在财报等已知事件前买单腿期权，实质是在高价买进巨大的 Vega 波动率溢价——事后不确定性落地引发 IV Crush，就算股价涨 +4% 也能让期权暴跌 80%。',
  renderBody: () => (
    <>
      <section className="lesson-section">
        <h2>1. 为什么刚买完期权股价不动，账户却每天自己掉钱？</h2>
        <p>
          第 5 课里你见过 <strong>Gamma</strong> 有多迷人：一旦行情爆发，你的盈利速度会像踩了油门一样加速。
          但金融市场没有免费的午餐——为了拿到这份“向上加速的凸性”，买方必须每天向卖方交一笔“时间租金”。
        </p>
        <p>
          这个每天自动扣除的租金，就是 <strong>Theta（时间腐烂，通常按每自然日计算）</strong>。
          对期权买方而言，Theta 几乎总是负的（每天睡醒权利金缩水一点）；对卖方而言，Theta 则是正的（每天稳稳收租）。
        </p>

        <div className="compare-grid">
          <div className="compare-card">
            <strong>Theta：时间流逝的租金表</strong>
            <p style={{ marginTop: '0.45rem', marginBottom: 0 }}>
              平值期权的时间损耗速度大约正比于 <code>1 / √T</code>。距离到期还有 90 天时，每天流血极慢；
              一旦进入最后 30 天甚至最后 7 天，时间价值就像融化的冰棍一样<strong>加速俯冲</strong>。
            </p>
          </div>
          <div className="compare-card">
            <strong>Vega：市场恐慌的体温计</strong>
            <p style={{ marginTop: '0.45rem', marginBottom: '0.4rem' }}>
              Vega 衡量隐含波动率（IV）每上升 <code>+1%</code>，期权价格跟着涨多少钱。
            </p>
            <p style={{ margin: 0 }}>
              与 Gamma 正好相反：<strong>期限越长（∝ √T）、越贴近现价（平值），Vega 越大</strong>——哪怕股价不动，只要市场突然恐慌，期权也能凭空涨价。
            </p>
          </div>
        </div>

        <CalloutBox kind="intuition" title="Theta–Gamma 天平：买期权到底在跟市场签什么对赌？">
          <p>
            把 Black-Scholes 偏微分方程（取无风险利率 <code>r = 0</code>）搬到日常语言里，其实就是一张极简收支平衡表：
          </p>
          <p className="mono" style={{ fontWeight: 600, margin: '0.4rem 0 0.6rem' }}>
            每日时间租金 (-Theta) = ½ × 市场定价隐含方差 (IV²) × S² × Gamma
          </p>
          <p>
            白话翻译：你每天付出的 Theta 租金，正好买断了“市场预期股价每天震荡那么大”的波动率门票。
            只有当股价<strong>实际震荡幅度超过隐含波动率预期</strong>（或方向暴走 + IV 上升），Gamma 赚的钱才能盖过你交的租金！
          </p>
        </CalloutBox>
      </section>

      <section className="lesson-section">
        <h2>2. 财报夜奇案：为什么猜对 +4% 暴涨，期权反而腰斩？</h2>
        <p>
          新手交易美股期权时，最崩溃的瞬间莫过于“财报夜”：你熬夜研究财报，断定某家科技巨头业绩一定超预期，于是花{' '}
          <code>$0.79</code> 买了一张 3 天后到期、行权价 <code>$108</code> 的虚值 Call（现价 <code>$100</code>）。
        </p>
        <p>
          第二天早上开盘，你的判断完全正确！股价真的跳空大涨 <code>+4%</code> 冲到 <code>$104</code>。
          你兴冲冲打开账户准备数钱，却傻眼了——手里的 Call 竟然从 <code>$0.79</code> 跌到只剩 <code>$0.15</code>，<strong>暴亏 -81%</strong>！
        </p>
        <p>
          凶手只有一个词：<strong>IV Crush（隐含波动率坍缩）</strong>。在财报公布前，全市场都知道今晚非涨即跌、必定跳空，于是做市商早就把{' '}
          <strong>90%</strong> 的超高年化隐含波动率计进了权利金里（等价于预期一晚波动好几个百分点）。
        </p>
        <p>
          财报一落地，悬念消失，市场瞬间恢复平静，隐含波动率从 <code>90%</code> 断崖砸回 <code>40%</code>。
          虽然方向和凸性帮你赚了点钱，但 <strong>Vega 暴跌 -50 个百分点</strong>外加过夜 Theta 损耗直接把方向利润彻底碾碎！
        </p>

        <CalloutBox kind="case" title="真实市场机制案例：高波动科技股财报夜（如 2022–2024 年 NVDA 财报周期）">
          <p>
            在 2022–2024 年美股 AI 浪潮期间，像英伟达（NVDA）这类核心科技股在财报前夕，近月平值期权的年化隐含波动率（IV）屡屡飙升至{' '}
            <strong>85%–100%+</strong>；而财报发布后次日开盘，一旦实际跳空幅度落在期权链早已定价的“隐含预期振幅”（例如 ±8%–9%）之内，
            近月 IV 会立刻坍缩回 <strong>40%–50%</strong> 常态区间。
          </p>
          <p>
            这背后是一条硬数学约束（源自 Cboe VIX 方差可加性原理）：市场把一整晚事件跳空方差 <code>σ_event²</code> 硬塞进只剩几天的总方差{' '}
            <code>T·σ_IV²</code> 里；分母 <code>T</code> 越小，年化 IV 看起来越吓人；次日事件方差归零，IV 必然剧烈腰斩。
          </p>
        </CalloutBox>
      </section>

      <section className="lesson-section">
        <h2>3. 动手实验室：亲手拆解财报夜亏损，并用价差中和 Vega 毒丸</h2>
        <p>
          既然单腿买高 IV 期权这么容易被 Vega 砸死，怎么“拆弹”？答案是<strong>同时买入低行权价 Call、再卖出高行权价 Call</strong>——这就叫<strong>牛市看涨价差（Bull Call Spread）</strong>。
        </p>
        <p>
          卖出的那条腿帮你把多余的 Vega 恐慌溢价退还回来，哪怕建仓时整体仍需净掏钱（行话叫<strong>借方价差 Debit Spread</strong>），也能大幅抵御 IV Crush！
        </p>
        <p>
          在下面的实验室里，默认剧本就是刚刚那笔“现价 <code>$100</code> 买 <code>K=108</code> Call、股价涨 <code>+4%</code> 却亏{' '}
          <code>-$0.64</code>”的真实困局。请按以下 3 步做实验：
        </p>
        <ol>
          <li>
            <strong>第一步（看清凶手）：</strong>观察左侧柱状图，对比蓝色“Delta+Gamma 方向收益”和红色“Vega 暴击（-50% IV）”谁占了压倒性主导。
          </li>
          <li>
            <strong>第二步（换用价差拆弹）：</strong>点击顶部切换为「牛市看涨价差 Bull Call Spread」（例如预设的买入 <code>K1=100</code>、卖出{' '}
            <code>K2=104</code>），看净 Vega 如何几乎被对冲归零，原本亏 <code>-$0.64</code> 的单子如何逆转为净赚{' '}
            <code>+$1.35</code>（收益率 <code>+86%</code>）！
          </li>
          <li>
            <strong>第三步（极值检验）：</strong>试着把股价跳空拉到 <code>+12%</code>，体会“单腿裸买需要超预期暴涨才回本，价差牺牲上限却能把胜算拉回来”的权衡。
          </li>
        </ol>

        <Sim06ThetaVegaCrush />
      </section>

      <section className="lesson-section">
        <h2>4. 实战避坑边界：别掉进“价差绝对安全”或“卖高 IV 稳赚”的新陷阱</h2>
        <CalloutBox kind="boundary" title="两条实战红线：净 Vega ≠ 0 的错觉 &amp; 买高 IV 何时真能赚？">
          <p>
            <strong>边界一：卖方收高 IV 也不是免费印钞机。</strong>
            既然财报前买单腿容易撞上 IV Crush，那财报前无脑裸卖跨式赚 IV 坍缩行不行？绝对危险！只要遇到一次实际跳空远超隐含振幅（比如某季度直接跳空 ±20%），裸卖方一夜亏损的 Gamma 账单会十倍于平时赚的 Vega。
          </p>
          <p>
            <strong>边界二：垂直价差并非永远 Vega 中性。</strong>
            当你买入平值、卖出远虚值构建价差时，平值腿的 Vega 仍明显大于虚值腿；只有当两腿夹在当前股价两侧或非常靠近时，净 Vega 才接近 0。而且一旦股价反向暴跌，借方价差（建仓净掏钱的那笔成本）依然会全部亏光。
          </p>
        </CalloutBox>
      </section>
    </>
  ),
  rigorousBasis: [
    {
      title: 'BSM 解析 Vega、Theta 与 Theta-Gamma 偏微分恒等式',
      kind: '数学定理/算法定义',
      formula:
        'Vega_annual = ∂V/∂σ = S·e^(-qT)·n(d1)·√T  (Call 与 Put 严格相等)\nTheta_C = −(S·e^(-qT)·n(d1)·σ)/(2√T) − r·K·e^(-rT)·N(d2) + q·S·e^(-qT)·N(d1)\nBSM PDE (q=0):  Theta + ½·σ²·S²·Gamma + r·S·Delta = r·V',
      summary:
        '在 BSM 连续无套利框架下，Vega 对 Call 与 Put 完全一致，且在平值处随 √T 增大；Theta 则因包含 -S·n(d1)·σ/(2√T) 项而随时间临近加速衰减。BSM 偏微分方程本质上锁定了“时间租金 Theta”与“凸性收益 ½σ²S²Gamma”之间的无套利交换比率。',
      assumptions: '标的价格服从恒定波动率 σ 的连续几何布朗运动，无跳空、无交易成本、允许连续对冲。',
      boundaries:
        '对深度实值欧式 Put 且 r > 0、σ 极小时，利息贴现项 +r·K·e^(-rT)·N(-d2) 可压倒波动衰减项使 Theta_P > 0（时间流逝反而让欧式 Put 升值）；而在真实财报夜等非连续跳跃事件中，波动率并非恒定常数。',
      citations: ['[Doc02-Merton71, p.67, 69]', '[Doc09-VarSwap, p.11, 16-17]', '[Doc10-DiscreteHedge, p.4]'],
    },
    {
      title: '二阶泰勒展开与期权持仓过夜盈亏归因分解',
      kind: '数学定理/算法定义',
      formula:
        'ΔV ≈ Delta·ΔS + ½·Gamma·(ΔS)² + Theta·Δt + Vega_1%·ΔIV_% + 高阶交叉项(Vanna/Volga)',
      summary:
        '把期权价格 V(S, t, σ) 沿标的变动 ΔS、时间推进 Δt 与隐含波动率变动 ΔIV 做泰勒展开，可精确把隔夜净盈亏拆解为方向、凸性、时间租金与波动率重估四项。在财报夜 IV 骤降 40–50 个百分点时，负向 Vega 冲击往往压倒温和上涨的 Delta 与 Gamma 收益。',
      assumptions: '泰勒二阶截断适用于中小型价格与波动率变动；当股价大幅跳空且 IV 腰斩时，Vanna（∂²V/∂S∂σ）与 Volga（∂²V/∂σ²）等高阶交叉项会产生不可忽略的残差，故模拟器同时展示 BSM 精确差值。',
      boundaries:
        '不可把静态 BSM 公式计算的 Vega 直接当成全周期真实风险——一旦股价偏离行权价变为深度实值或虚值，Vega 本身会迅速萎缩（Volga 与 Vanna 效应）。',
      citations: ['[Doc09-VarSwap, p.17]', '[Doc10-DiscreteHedge, p.2-5]'],
    },
    {
      title: '事件方差叠加律与财报前近月 IV 畸高机制',
      kind: '实战经验法则',
      formula: 'T · σ_IV² = σ_diff² · T + σ_event²   ⇒   σ_IV = √(σ_diff² + σ_event² / T)',
      summary:
        'Cboe VIX 总方差时间插值公式揭示了“总方差 = 方差率 × 时间”的可加本质。当某晚存在确定性事件跳空方差 σ_event² 时，将其摊入剩余极短的到期时间 T 会使年化 IV 急剧放大；事件落地后 σ_event² 归零，引发必然的 IV Crush。',
      assumptions: '事件跳空方差与日常扩散方差统计独立，市场对已知事件日期提前充分定价。',
      boundaries:
        '若市场出现连续二次冲击（例如财报引发指引下调与连锁分析师降级），日常扩散波动率 σ_diff 本身也可能上移，此时 IV 不会立刻跌回事件前低位。',
      citations: ['[Doc04-VIX, p.7]'],
    },
  ],
  quizzes: [
    {
      id: 'q1-iv-crush-loss',
      prompt:
        '某公司今晚盘后发财报，现价 $100。小王以 $0.79 买入 3 天后到期的 K=108 Call（此时 IV 高达 90%）。次日股价如他所料大涨 +4% 至 $104，但 IV 回落至 40%，结果他的 Call 跌到 $0.15 大亏 -81%。最核心的原因是什么？',
      options: [
        '做市商故意在财报后修改了交易所行权价规则',
        '90% 的高 IV 早已把远大于 +4% 的跳空预期计入价格，事后 IV 坍缩导致的 Vega 亏损远超 +4% 涨幅带来的收益',
        '因为买入的是 Call 而不是 Put，Call 的 Theta 是 Put 的十倍',
        '股价涨到了 $104 却没超过 $108，所以期权到期前就已经作废变成 $0',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '价格下跌完全符合标准 BSM 定价与市场供需，并非交易所改规则。',
        2: '同期限同执行价的 Call 与 Put 的纯波动时间衰减与 Vega 几乎相同，并不是 Call 独有的 Theta 惩罚。',
        3: '还有 2 天才到期，期权并没有到期作废，跌到 $0.15 是因为波动率预期崩塌让剩余时间价值大幅缩水。',
      },
      intuitionExplanation:
        '买财报前的高 IV 期权，本质上是“用高价向市场买一个超大幅波动的彩票”。+4% 虽然涨得不错，但远低于市场之前按 90% IV 计价的预期波幅；次日悬念落地、IV 从 90% 砸回 40%，Vega 暴跌把看对方向的利润吞得一干二净。',
    },
    {
      id: 'q2-vega-term-structure',
      prompt:
        '在相同的标的价格（S=100）与波动率（IV=25%）下，以下哪一张期权对“隐含波动率上升 +1%”最敏感（即 Vega 最大）？',
      options: [
        '明天到期的平值 Call（K=100，T=1天）',
        '明天到期的深度虚值 Put（K=75，T=1天）',
        '180 天后到期的平值 Call（K=100，T=180天）',
        '180 天后到期的深度虚值 Call（K=160，T=180天）',
      ],
      correctIndex: 2,
      optionFeedback: {
        0: '1 天到期的平值期权 Gamma 极大，但公式里 Vega ∝ √T，时间太短导致 Vega 很小。',
        1: '时间极短且深度虚值，概率密度 n(d1) 接近 0，Vega 几乎为零。',
        3: '虽然期限长，但 K=160 过于虚值，n(d1) 极小，不如平值期权对波动率敏感。',
      },
      intuitionExplanation:
        '记住 Gamma 与 Vega 的期限分工：Gamma ∝ 1/√T（越短越炸裂），而 Vega ∝ √T（越长越敏感）。同时在任意期限下，平值附近的概率密度 n(d1) 最大，所以“长到期 + 平值”拥有最大的 Vega。',
    },
    {
      id: 'q3-spread-defense',
      prompt:
        '你强烈看好某股票明天财报后至少能温和上涨 +4%，但又担心直接单腿买 Call 会被财报夜的 IV Crush 砸亏。在“保留温和上涨盈利”的前提下，哪种做法最对症？',
      options: [
        '改买牛市看涨价差（买入 K=100 Call，同时卖出 K=104 Call）',
        '把原本买 1 份 K=108 Call 加倍买成 10 份 K=108 Call 摊低成本',
        '换成买入同一天到期的虚值 Put（K=92）来对冲',
        '改买期限只剩 1 天的极远虚值 Call（K=120）以减少权利金支出',
      ],
      correctIndex: 0,
      optionFeedback: {
        1: '加倍买同一张虚值 Call 只是把亏损放大十倍，不会改变单份收益率结构。',
        2: '如果股价如期温和涨 +4%，K=92 Put 在 IV Crush 下跌得比 Call 更惨，两头挨打。',
        3: '单价虽便宜，但 K=120 在温和涨 +4% 时几乎 100% 归零，胜率更惨。',
      },
      intuitionExplanation:
        '牛市看涨价差在买入 K=100 Call 的同时卖出 K=104 Call，用卖出腿的负 Vega 抵消买入腿的正 Vega（大幅免疫 IV Crush），同时收回一笔高 IV 权利金压低净成本，只要温和涨过 K1 就能稳定获利。',
    },
    {
      id: 'q4-theta-gamma-balance',
      prompt:
        '关于“Theta（时间腐烂）与 Gamma（凸性爆发）”的关系，下列哪句描述最符合 BSM 数学规律？',
      options: [
        '存在一种零风险标准欧式单腿期权，既有极高的正 Gamma，又有正的每日 Theta 收益',
        '在无风险利率为 0 的公平定价下，买方每日支付的负 Theta 恰好等于当前 IV 对应的预期每日 Gamma 震荡收益',
        '离到期日越远，平值期权的每日 Theta 绝对值越大（每天掉钱最快）',
        '只要波动率跌到 0，所有美式期权的时间价值依然大于内在价值',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: 'BSM 方程 Θ + ½σ²S²Γ = 0（r=0 时）明确禁止了免费正 Gamma；想拿正 Gamma 就必须付负 Theta 租金。',
        2: '反了！平值 Theta ∝ −1/√T，越临近到期（T 越小）每日时间腐烂越快，最后几周呈俯冲态势。',
        3: '波动率为 0 时不确定性消失，期权失去任何额外时间溢价，美式期权价值退化为纯粹的内在价值。',
      },
      intuitionExplanation:
        'Theta 与 Gamma 是同一枚硬币的正反两面：买方每天靠消耗负 Theta 换取股价剧烈波动时的正 Gamma 加速收益；卖方每天稳收正 Theta 租金，代价是一旦发生大跳空就要承担负 Gamma 的加速亏损。',
    },
  ],
};
