import type { LessonDefinition } from '../../../shell/types';
import { CalloutBox } from '../../../shell/ui/CalloutBox';
import { Sim06ThetaVegaCrush } from '../components/Sim06ThetaVegaCrush';

export const lesson06: LessonDefinition = {
  id: 'lesson-06-theta-vega-ivcrush',
  number: 6,
  shortTitle: 'Theta、Vega 与 IV Crush',
  title: '第 6 课：Theta、Vega 与财报夜的 IV Crush',
  tagline: '期权价格不仅反映标的方向，还包含每日扣除的时间成本与市场对未来波动率的预期定价。',
  estimatedMinutes: 15,
  coreTakeaway:
    '正 Gamma 的非线性凸性须由每日支付负 Theta 换取；在财报等已知事件前买入单腿期权，相当于高价买下 Vega 溢价，事件落地后隐含波动率骤降，即便标的上行 +4% 仍可能导致期权大亏。',
  visualMode: 'interactive',
  renderBody: () => (
    <>
      <section className="lesson-section">
        <h2>1. Theta 与 Vega：时间损耗和波动率敞口</h2>
        <p>
          第 5 课展示了正 Gamma 在大幅波动中的非线性优势，但金融市场不存在免费凸性——买方必须按日向卖方支付时间成本，即代表每日时间衰减的 <strong>Theta</strong>（通常按自然日计）。
        </p>
        <p>
          标准期权买方的 Theta 几乎恒为负，标的横盘时合约价值每日缩水；卖方的 Theta 为正，承担尾部风险以换取每日时间收益。
        </p>

        <div className="compare-grid">
          <div className="compare-card">
            <strong>Theta：非线性加速的时间成本</strong>
            <p style={{ marginTop: '0.45rem', marginBottom: 0 }}>
              平值期权的每日时间衰减近似正比于 <code>1 / √T</code>。距到期还有 90 天时流逝缓慢，进入最后 30 天与最后 7 天后衰减速率显著加快。
            </p>
          </div>
          <div className="compare-card">
            <strong>Vega：隐含波动率敏感度</strong>
            <p style={{ marginTop: '0.45rem', marginBottom: '0.4rem' }}>
              Vega 衡量隐含波动率（IV）每上升 <code>+1%</code> 时合约价格的变动额。
            </p>
            <p style={{ margin: 0 }}>
              与 Gamma 相反，<strong>期限越长（∝ √T）、越贴近平值，Vega 越大</strong>——即便标的原地不动，波动率预期跳升也会直接推高期权价格。
            </p>
          </div>
        </div>

        <CalloutBox kind="intuition" title="Theta–Gamma 对价平衡">
          <p>
            在无风险利率 <code>r = 0</code> 条件下，Black-Scholes 偏微分方程给出一条精确的盈亏平衡恒等式：
          </p>
          <p className="mono" style={{ fontWeight: 600, margin: '0.4rem 0 0.6rem' }}>
            每日时间成本 (-Theta_日) = ½ × 日隐含方差 (IV² / 365) × S² × Gamma
          </p>
          <p>
            买方每日付出的 Theta，正好对应当前隐含波动率所隐含的预期日震荡幅度。只有当标的<strong>实际波动超出 IV 预期</strong>，或叠加显著趋势与 IV 上行时，Gamma 收益才能覆盖时间成本。
          </p>
        </CalloutBox>
      </section>

      <section className="lesson-section">
        <h2>2. 财报夜机制：为什么方向看对 +4%，期权仍暴跌 81%？</h2>
        <p>
          设想一只现价 <code>$100</code> 的股票盘后发布财报。你在盘前花 <code>$0.79</code> 买入 3 天后到期、行权价 <code>$108</code> 的虚值 Call，此时年化隐含波动率高达 <strong>90%</strong>。
        </p>
        <p>
          次日开盘业绩超预期，股价如愿跳空上涨 <code>+4%</code> 至 <code>$104</code>，这张 Call 却从 <code>$0.79</code> 跌至 <code>$0.15</code>，净亏 <strong>-81%</strong>。
        </p>
        <p>
          抹去方向收益的正是 <strong>IV Crush</strong>——隐含波动率坍缩。财报前市场已把剧烈跳空预期打入权利金；消息落地后不确定性消除，IV 从 <code>90%</code> 骤降至 <code>40%</code>，<strong>-50 个百分点</strong>的 Vega 损失与隔夜 Theta 彻底碾压了温和上涨带来的方向盈利。
        </p>

        <CalloutBox kind="case" title="真实市场案例：2022–2024 年 NVDA 财报周期的方差坍缩">
          <p>
            2022–2024 年美股 AI 周期中，英伟达（NVDA）财报前夕近月平值 IV 屡次升至 <strong>85%–100%+</strong>；业绩公布后次日开盘，一旦实际跳空落在期权链隐含振幅（如 ±8%–9%）以内，近月 IV 即迅速回落至 <strong>40%–50%</strong> 常态区间。
          </p>
          <p>
            这一现象源于方差的时间可加律：单晚确定性跳空方差 <code>σ_event²</code> 被压缩进极短的剩余期限 <code>T</code>，急剧推高年化 IV；事件落地后 <code>σ_event²</code> 归零，IV 必然剧烈收缩。
          </p>
        </CalloutBox>

        <p>
          若想保留温和看涨敞口同时削弱 IV Crush，可用<strong>牛市看涨价差（Bull Call Spread）</strong>替代单腿买 Call——买入低行权价 Call 并同步卖出高行权价 Call，利用卖出腿的负 Vega 对冲波动率坍缩。这类建仓净支出的结构在业内称为<strong>借方价差（Debit Spread）</strong>。
        </p>
      </section>

      <section className="lesson-section">
        <h2>3. 互动模拟：拆解财报夜归因并用价差中和 Vega</h2>
        <p>
          财报次日涨 +4% 却暴亏 -81%，损失究竟由哪几项希腊字母造成？换成牛市看涨价差能否翻盘？
        </p>

        <Sim06ThetaVegaCrush />
      </section>

      <section className="lesson-section">
        <h2>4. 实战边界：卖高 IV 与价差对冲的局限</h2>
        <CalloutBox kind="boundary" title="两条实盘边界：裸卖高 IV 的尾部风险与价差非严格中性">
          <p>
            <strong>边界一：财报前裸卖期权收割 IV 坍缩风险极高。</strong>
            高 IV 并非免费溢价，而是市场对跳空风险的补偿；一旦财报引发超预期跳空（如单日 ±20%），单次负 Gamma 亏损即可吞噬多次收割 IV 坍缩积累的盈利。
          </p>
          <p>
            <strong>边界二：垂直价差并非恒定 Vega 中性。</strong>
            若买入平值、卖出远虚值，平值腿的 Vega 仍明显大于虚值腿；唯有两腿紧邻现价两侧时净 Vega 才接近 0。此外，若标的反向暴跌，借方价差建仓净支出的权利金仍会全部亏光。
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
        '某公司盘后发财报，现价 $100。交易员以 $0.79 买入 3 天后到期的 K=108 Call（IV 达 90%）。次日股价如期上涨 +4% 至 $104，但 IV 回落至 40%，合约跌至 $0.15 亏损 -81%。最核心的原因是什么？',
      options: [
        '做市商在财报后临时修改了交易所行权价规则',
        '90% 的高 IV 已将远大于 +4% 的跳空预期计入价格，事后 IV 坍缩造成的 Vega 亏损超过 +4% 上涨带来的方向盈利',
        '因为买入的是 Call 而非 Put，Call 的 Theta 是 Put 的十倍',
        '股价涨到 $104 仍低于 $108，合约因此提前作废归零',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '价格回落完全符合标准 BSM 定价与波动率重估机制，并非交易所修改规则。',
        2: '同期限、同行权价的 Call 与 Put 具有几乎相同的波动时间衰减与 Vega，并非 Call 独有惩罚。',
        3: '距离到期仍有 2 天，合约并未作废；跌至 $0.15 源于波动率预期坍缩压缩了剩余时间价值。',
      },
      intuitionExplanation:
        '财报前以 90% IV 买入单腿期权，相当于为极高预期波幅付费。实际涨幅 +4% 低于隐含预期，悬念落地后 IV 回落至 40%，Vega 暴跌抹去了方向收益。',
    },
    {
      id: 'q2-vega-term-structure',
      prompt:
        '在相同标的价格（S=100）与波动率（IV=25%）下，以下哪张期权对“隐含波动率上升 +1%”最敏感（即 Vega 最大）？',
      options: [
        '明天到期的平值 Call（K=100，T=1 天）',
        '明天到期的深度虚值 Put（K=75，T=1 天）',
        '180 天后到期的平值 Call（K=100，T=180 天）',
        '180 天后到期的深度虚值 Call（K=160，T=180 天）',
      ],
      correctIndex: 2,
      optionFeedback: {
        0: '1 天到期的平值期权 Gamma 极大，但 Vega ∝ √T，剩余时间过短导致 Vega 很小。',
        1: '时间极短且深度虚值，密度函数 n(d1) 接近 0，Vega 几乎为零。',
        3: '虽然期限长，但 K=160 过于虚值，n(d1) 极小，对波动率变化不敏感。',
      },
      intuitionExplanation:
        'Gamma ∝ 1/√T（越短越尖锐），Vega ∝ √T（越长越敏感），且任一期限下平值处概率密度 n(d1) 最大。因此“长期限 + 平值”拥有最大 Vega。',
    },
    {
      id: 'q3-spread-defense',
      prompt:
        '你预期某股票明天财报后至少温和上涨 +4%，但希望避免单腿买 Call 遭遇财报夜 IV Crush。在保留温和上涨收益的前提下，哪种结构最对症？',
      options: [
        '改买牛市看涨价差（买入 K=100 Call，同时卖出 K=104 Call）',
        '将原本买 1 份 K=108 Call 加倍买成 10 份以摊低成本',
        '同时买入同一天到期的虚值 Put（K=92）进行对冲',
        '改买剩余 1 天的极远虚值 Call（K=120）以减少权利金支出',
      ],
      correctIndex: 0,
      optionFeedback: {
        1: '加倍买入同一张虚值 Call 只会等比例放大亏损，不改变结构性 IV 暴露。',
        2: '若股价如期温和上涨 +4%，K=92 Put 在方向与 IV Crush 双重打击下亏损更重。',
        3: '单价虽低，但温和涨 +4% 时 K=120 几乎必然归零。',
      },
      intuitionExplanation:
        '牛市看涨价差用卖出 K=104 Call 的负 Vega 对冲买入 K=100 Call 的正 Vega，同时收回部分高 IV 权利金压低净成本，大幅削弱 IV Crush 冲击。',
    },
    {
      id: 'q4-theta-gamma-balance',
      prompt:
        '关于 Theta（时间衰减）与 Gamma（二阶凸性）的关系，下列哪项描述符合 BSM 数学规律？',
      options: [
        '存在一种标准欧式单腿期权，同时拥有极高正 Gamma 与正每日 Theta 收益',
        '在无风险利率为 0 的公平定价下，买方每日支付的负 Theta 恰好等于当前 IV 对应的预期每日 Gamma 震荡收益',
        '距离到期越远，平值期权的每日 Theta 绝对值越大',
        '当波动率降至 0 时，美式期权的时间价值仍大于内在价值',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: 'BSM 方程 Θ + ½σ²S²Γ = 0（r=0 时）排除免费正 Gamma，获取正 Gamma 必须支付负 Theta 成本。',
        2: '规律相反：平值 Theta ∝ −1/√T，越临近到期每日时间损耗越剧烈。',
        3: '波动率为 0 时不确定性消失，美式期权无额外时间溢价，价格等于内在价值。',
      },
      intuitionExplanation:
        'Theta 与 Gamma 由偏微分方程严格绑定：买方每日支付负 Theta 换取大幅波动时的正 Gamma 收益；卖方每日收取正 Theta，代价是承受大跳空下的负 Gamma 加速亏损。',
    },
  ],
};
