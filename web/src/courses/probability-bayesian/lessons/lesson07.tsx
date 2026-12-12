import type { LessonDefinition } from '../../../shell/types';
import { CalloutBox } from '../../../shell/ui/CalloutBox';
import { Sim07FatTails } from '../components/Sim07FatTails';

export const lesson07: LessonDefinition = {
  id: 'lesson-07-normal-vs-fat-tail',
  number: 7,
  shortTitle: '正态薄尾 vs 肥尾黑天鹅',
  title: '第 7 课：正态薄尾 vs 肥尾分布——为何 6σ 罕见事件在金融市场频频发生？',
  tagline:
    '正态世界里 6σ 事件近乎不存在；一旦进入幂律肥尾与柯西分布，样本均值不再稳定收敛，常规薄尾风控模型随即失效。',
  estimatedMinutes: 16,
  coreTakeaway:
    '正态分布尾部按指数平方衰减，极端值概率趋近于零；帕累托幂律与柯西分布尾部按多项式缓慢下降。当帕累托指数 α ≤ 2 时方差发散，α ≤ 1 或柯西分布下连期望也不存在，样本均值永不收敛，必须改用中位数、截断均值等稳健统计量。',
  visualMode: 'interactive',
  renderBody: () => (
    <>
      <section className="lesson-section">
        <h2>1. 薄尾正态世界与幂律肥尾世界的分界</h2>
        <p>
          成年人身高近似服从对称钟形的<strong>正态分布（Gaussian）</strong>：你不会在人群中遇到身高 20 米、把全班平均身高直接拉升一倍的个体。但在财富分配、地震震级与金融市场崩盘中，单个极端样本足以改写全部历史总和。
        </p>

        <div className="compare-grid">
          <div className="compare-card">
            <h4>薄尾正态世界</h4>
            <p>
              由大量独立微弱因素相加驱动，用标准差 <code>σ</code> 刻画波动。偏离达 <strong>6σ</strong> 的极端事件单尾概率仅约十亿分之一。
            </p>
          </div>
          <div className="compare-card">
            <h4>幂律肥尾世界（帕累托 / 柯西）</h4>
            <p>
              由乘性正反馈与杠杆连锁平仓驱动。尾部衰减极慢，单次极端值便足以令累积样本均值剧烈跳变。
            </p>
          </div>
        </div>

        <CalloutBox kind="case" title="真实历史案例：1998 年 LTCM 破产与薄尾模型失灵">
          <p>
            1998 年，汇集多位诺奖得主与顶尖量化专家的<strong>长期资本管理公司（LTCM）</strong>高度依赖薄尾正态波动率与静态相关性模型放大杠杆。
          </p>
          <p>
            俄罗斯主权违约引发跨市场流动性踩踏后，被其正态模型判定为“宇宙寿命内难遇一次”的 <strong>10σ 级冲击</strong>接连爆发，LTCM 在短短 4 个月内巨亏 <strong>$46 亿</strong>并触发美联储协调救助。更早的 1987 年 10 月 19 日，道指单日暴跌 <strong>-22.6%</strong>，在正态标准差体系下已逾 <strong>20σ</strong>。
          </p>
        </CalloutBox>
      </section>

      <section className="lesson-section">
        <h2>2. 互动模拟：正态、帕累托与柯西样本均值收敛赛跑</h2>
        <p>
          调节帕累托尾部指数 α，对比正态、幂律与柯西分布在 600 次抽样中的样本均值收敛与发散行为。
        </p>

        <Sim07FatTails />
      </section>

      <section className="lesson-section">
        <h2>3. 柯西分布与帕累托矩条件分水岭</h2>
        <p>
          大数定律并非无条件成立，其最经典的反例是<strong>柯西分布（Cauchy）</strong>。在墙前 1 米处放置随机旋转镜面，激光在墙上的落点 <code>X = tan(φ)</code> 即服从标准柯西分布；两个独立标准正态变量之比 <code>X/Y</code> 亦服从同一分布。
        </p>
        <p>
          由于 <code>tan(φ)</code> 在 90° 附近趋于无穷，柯西分布的数学期望发散。更严格地说，<strong>任意 N 个独立柯西样本的算术平均，其分布与单个样本完全相同</strong>——抽样一百万次与抽样一次同样剧烈跳动，大数定律与中心极限定理同步失效（但样本中位数仍可稳健估计中心）。
        </p>
        <p>
          帕累托幂律以尾部指数 <strong><code>α</code></strong> 控制尾部厚度（<code>α</code> 越小尾部越肥），将分布严格划分为三个区间：
        </p>

        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>帕累托尾部指数 α</th>
                <th>理论均值</th>
                <th>理论方差</th>
                <th>统计与风控后果</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>α &gt; 2</strong>（较薄幂律）</td>
                <td>存在</td>
                <td>存在</td>
                <td>标准大数定律与中心极限定理成立，但极值仍远多于正态</td>
              </tr>
              <tr>
                <td><strong>1 &lt; α ≤ 2</strong>（重尾危险区）</td>
                <td>存在</td>
                <td><strong>发散 (∞)</strong></td>
                <td>方差无穷大；夏普比率、正态 VaR 与 6σ 失灵，须改用截断估计</td>
              </tr>
              <tr>
                <td><strong>α ≤ 1</strong>（或柯西分布）</td>
                <td><strong>不存在 / ∞</strong></td>
                <td><strong>发散 (∞)</strong></td>
                <td>大数定律失效；样本均值随时被新增极端值改写</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className="lesson-section">
        <h2>4. 重尾环境下的稳健方法与文献边界</h2>
        <CalloutBox kind="boundary" title="稳健统计武器与诚实文献声明">
          <p>
            <strong>重尾并非不可量化：</strong>即便方差发散、仅保留略高于一阶的有限矩（<code>1+ε</code> 阶矩），现代统计仍提供有效解。例如 Bubeck 等人的 <strong>Robust-UCB</strong> 通过<strong>截断均值</strong>或<strong>分组中位数均值（Median-of-Means）</strong>阻断单点极值污染，重新建立可靠决策界。
          </p>
          <p>
            <strong>来源诚实声明：</strong>“黑天鹅”概念由塔勒布推广，其著作未纳入本课程完整通读库（已登记于 <code>MISSING_SOURCES.md</code>）；本课全部数学定理均严格源自完整精读的 Grinstead &amp; Snell 教材与 Bubeck &amp; Cesa-Bianchi (2012) 专论。
          </p>
        </CalloutBox>
      </section>
    </>
  ),
  rigorousBasis: [
    {
      title: '高斯指数平方薄尾衰减与 3σ/5σ/6σ 精确超越概率',
      kind: '数学定理/算法定义',
      formula:
        'Φ(−k) = ½ · erfc(k / √2)\n双尾 P(|Z| > 3) ≈ 2.70×10⁻³,   P(|Z| > 5) ≈ 5.73×10⁻⁷,   P(|Z| > 6) ≈ 1.97×10⁻⁹',
      summary:
        '标准正态分布密度含 exp(−x²/2) 因子，导致尾部概率随偏离倍数 k 呈超指数级塌缩。6σ 双尾仅约五亿分之一，单尾不及十亿分之一——这正是“正态模型下黑天鹅几乎不可能发生”的数学根源。',
      assumptions:
        '观测冲击严格服从有限方差的正态分布，或由一致有界且独立微弱的同质因子线性叠加（满足 CLT/Lindeberg 条件）。',
      boundaries:
        '现实金融市场收益率、灾难损失与网络流量往往由传染性杠杆、正反馈与乘性过程驱动，非独立线性叠加，导致正态假设在 4σ 以上尾部严重低估真实风险达数百万至数亿倍。',
      citations: ['[Doc02-GrinsteadSnell, p.334-340, p.353]'],
    },
    {
      title: '柯西病态分布与大数定律/中心极限定理的彻底失效反例',
      kind: '数学定理/算法定义',
      formula:
        'f(x) = 1 / [π (1 + x²)],   x ∈ (−∞, +∞)\n∫ |x| f(x) dx = ∞   ⇒   E[X] 不存在,  V(X) = ∞\n若 X₁,…,Xₙ ~ i.i.d. Cauchy(0, 1)，则 (X₁ + … + Xₙ)/n ~ Cauchy(0, 1)',
      summary:
        'Grinstead & Snell 通过旋转镜面落点 tan(φ) 与两独立标准正态之比 X/Y 构造出柯西分布：由于绝对积分发散，柯西分布既无数学期望也无方差；任意 N 个独立同分布样本的算术平均依然精确服从同一个柯西分布，完全不随 N 增大而向中心收敛。',
      assumptions:
        'X 满足标准柯西密度（相当于尾部衰减指数 α=1 级的对称稳定分布）。',
      boundaries:
        '虽无均值与方差，但柯西分布的中位数与分位数依然良定且可通过样本中位数稳健估计；因此“样本均值失效”不代表中位数或分位数推断失效。',
      citations: ['[Doc02-GrinsteadSnell, p.226-227, p.331]'],
    },
    {
      title: '帕累托 I 型幂律矩条件与重尾决策稳健化（Robust-UCB）',
      kind: '数学定理/算法定义',
      formula:
        'P(X > x) = (x_m / x)^α (x ≥ x_m)\nE[X] = α·x_m/(α−1) 仅当 α > 1 有限；   Var(X) 仅当 α > 2 有限',
      summary:
        '帕累托幂律尾巴比正态高出数个数量级。当 α ≤ 2 时方差发散、经验均值易受极值跳变绑架；当 α ≤ 1 时均值本身发散。在多臂老虎机前沿文献中，面对仅存在 1+ε 阶有限矩（缺乏指数集中界）的重尾分布，Bubeck & Cesa-Bianchi 指出标准均值估计失效，须改用截断均值或中位数均值构造 Robust-UCB。',
      assumptions:
        '帕累托 I 型尾衰减指数 α > 0 且下界 x_m > 0；Robust-UCB 要求至少存在 1+ε (ε ∈ (0,1]) 阶有限矩。',
      boundaries:
        '诚实边界声明：Taleb (2001/2007) 畅销专著未纳入课程源码库（见 MISSING_SOURCES.md），本课仅使用已通读文献中的精确数学定理以及 1987/1998 公开市场实证对照。',
      citations: ['[Doc07-Bubeck2012, p.28-31]', '[Doc02-GrinsteadSnell, p.234, p.331]'],
    },
    {
      title: '1987 黑色星期一（-22.6%）与 1998 LTCM 破产（10σ 冲击与 $4.6B 亏损）',
      kind: '实证统计规律',
      summary:
        '历史金融危机反复证明正态风控模型的脆弱性：1987 年 10 月道指单日跌幅达 22.6%（正态标准差体系下逾 20σ）；1998 年 LTCM 在俄罗斯债务违约与流动性踩踏中遭遇多个连续高 σ 冲击，4 个月内亏损约 46 亿美元并触发美联储协调救助。',
      assumptions:
        '历史金融危机事件事实作为“高维杠杆与薄尾模型误设”的经典现实警示案例。',
      boundaries:
        '真实市场并非静态单一幂律分布，而是夹杂流动性枯竭、做市商集体撤单与强平正反馈的非平稳过程，单靠拟合静态 α 亦不可掉以轻心。',
      citations: [
        '[Doc02-GrinsteadSnell, p.331]',
        '[Doc07-Bubeck2012, p.28-31]',
        '[外部公开史实背景（1987 黑色星期一与 1998 LTCM），非 Doc01–Doc07 原文；已登记 MISSING_SOURCES.md]',
      ],
    },
  ],
  quizzes: [
    {
      id: 'q1-cauchy-lln-failure',
      prompt:
        '假设某种测量误差严格服从标准柯西分布（如旋转激光落点 tan φ）。将测量次数从 10 次增至 100,000 次再取算术平均，结果如何？',
      options: [
        '均值波动幅度缩小至 1/100 并精准收敛至 0',
        '大数定律依然成立，只是需要 1,000 万次才收敛',
        '算术平均的概率分布与单次测量完全相同，永不收敛；但改用样本中位数可稳定估计中心位置',
        '样本均值必然单调递增至正无穷',
      ],
      correctIndex: 2,
      optionFeedback: {
        0: '1/√N 收敛仅适用于有限方差分布；柯西分布的极端值足以随时颠覆前十万次平均。',
        1: '无论样本量多大，N 个独立柯西样本的算术平均依然精确服从标准柯西分布。',
        3: '标准柯西对称分布于零点两侧，均值会在正负方向反复剧烈跳动而非单向递增。',
      },
      intuitionExplanation:
        '在 100,000 次抽样中，只要混入一次千万级极值便足以抵消全部前期平稳样本；样本中位数对两端极值免疫，因此依然有效。',
    },
    {
      id: 'q2-pareto-moments-boundary',
      prompt:
        '某帕累托幂律分布的尾部指数 α = 1.50。关于其理论均值与方差，哪项判断完全正确？',
      options: [
        '理论均值有限，但理论方差无穷大——因此基于历史样本标准差估算 6σ 安全边界会严重失真',
        '由于 α > 1，均值与方差均有限，可直接套用正态 3σ 规则',
        '理论均值与方差均不存在',
        'α 越大尾部越肥，故 α = 3.0 比 α = 1.5 更易出现极端事件',
      ],
      correctIndex: 0,
      optionFeedback: {
        1: 'α > 1 仅保证期望有限，方差有限须满足 α > 2；α = 1.5 正处于方差发散区。',
        2: 'α = 1.5 > 1，理论期望有限（等于 α·x_m/(α−1) = 3·x_m），发散的是二阶矩方差。',
        3: '方向相反：P(X > x) = (x_m / x)^α，指数 α 越小，尾部衰减越慢、极端值越频繁。',
      },
      intuitionExplanation:
        '帕累托分布存在两道临界线：α = 1 决定均值是否有限，α = 2 决定方差是否有限；1 < α ≤ 2 区间内常规波动率指标已失效。',
    },
    {
      id: 'q3-ltcm-six-sigma-trap',
      prompt:
        '1998 年 LTCM 破产前，其模型将跨市场价差暴跌估作“10σ 级极罕见事件”，却在数月内接连爆发。这最深刻地暴露了什么缺陷？',
      options: [
        '计算机算术运算存在精度错误',
        '将薄尾正态分布与静态历史相关性套用于高杠杆、强平正反馈的金融市场，将高频尾部风险严重低估',
        '监管机构禁止基金使用量化风控模型',
        '基金未能买入足够多的对冲彩票',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '模型算术完全精确，失误在于底层的薄尾与静态相关性结构假设。',
        2: '危机后监管恰恰吸取了过度依赖正态 VaR 模型的教训。',
        3: '危机核心在于高杠杆叠加密集平仓触发的肥尾流动性踩踏。',
      },
      intuitionExplanation:
        '危机爆发时机构同步被迫砍仓，资产相关性瞬间趋近于 1，收益尾部显著肥化，薄尾正态模型下的“罕见冲击”随之高频发生。',
    },
    {
      id: 'q4-robust-heavy-tail-remedy',
      prompt:
        '面对存在重尾噪声的真实数据（单点极值随时拉偏算术均值），工程统计与算法决策应采取何种务实对策？',
      options: [
        '彻底放弃数据分析，完全凭主观直觉决策',
        '继续依赖普通算术平均与正态置信区间',
        '改用抗极值污染的稳健统计量（中位数、分位数、截断均值或 Median-of-Means / Robust-UCB）并严控杠杆敞口',
        '将超过 3σ 的真实历史灾难样本从数据库中剔除',
      ],
      correctIndex: 2,
      optionFeedback: {
        0: '常规均值失效并不意味着放弃量化，稳健估计量在重尾下依然有效。',
        1: '方差或均值发散时，普通算术平均对极端值毫无防御力。',
        3: '人为删去真实危机样本会系统性低估尾部风险，导致实盘暴露于致命回撤。',
      },
      intuitionExplanation:
        '采用中位数、分段中位数均值或截断均值（如 Robust-UCB）能够隔离单点极值冲击，同时控制杠杆可防范肥尾穿仓。',
    },
  ],
};
