import type { LessonDefinition } from '../../../shell/types';
import { CalloutBox } from '../../../shell/ui/CalloutBox';
import { Fig07IvSmileVix } from '../components/Fig07IvSmileVix';

export const lesson07: LessonDefinition = {
  id: 'lesson-07-iv-smile-skew-vix',
  number: 7,
  shortTitle: '隐含波动率、偏度与 VIX',
  title: '第 7 课：隐含波动率（IV）、微笑偏度与 VIX 恐慌指数',
  tagline: 'BSM 假设同到期期权共用常数波动率 σ，但 1987 年黑色星期一之后，真实市场长期呈现出显著的行权价偏斜。',
  estimatedMinutes: 16,
  coreTakeaway:
    '隐含波动率（IV）是将市场成交价代入 BSM 反解出的统一度量；现实市场因左尾暴跌（股指 Skew）或双侧跳跃（加密 Smile）打破常数 σ 假设，而 VIX 以 1/K² 反平方权重汇总整条期权链，使虚值 Put 主导指数飙升。',
  visualMode: 'diagram',
  renderBody: () => (
    <>
      <section className="lesson-section">
        <h2>1. 隐含波动率（IV）：倒推 BSM 的统一标价尺度</h2>
        <p>
          正向定价是输入预期波动率 <code>σ</code> 求解期权理论价；实际交易中盘口价格已知，交易员将<strong>真实市场成交价</strong>代回 BSM 公式，反解出市场共识的<strong>隐含波动率（Implied Volatility, IV）</strong>。
        </p>
        <p>
          由于 <code>Vega &gt; 0</code>，期权价格随波动率严格单调递增——只要报价落在无套利上下界之内，就对应唯一一个 IV。不同行权价与期限的合约由此获得统一的可比标尺。
        </p>

        <CalloutBox kind="intuition" title="越界报价的无套利检验">
          <p>
            若盘口出现低于内在价值的报价（如 <code>S=100, K=80</code> 的 Call 仅报 <code>$15</code>），这说明<strong>无套利边界已被击穿</strong>，而非市场预期波动率为零。
          </p>
          <p>
            严谨的工程求解器采用混合牛顿–二分法反解，遇到越界报价时必须明确返回「低于无套利下界」或「突破上界」，而非强行钳位输出虚假的 <code>0%</code>。
          </p>
        </CalloutBox>
      </section>

      <section className="lesson-section">
        <h2>2. 打破水平直线：恐慌偏度（Skew）与波动率微笑（Smile）</h2>
        <p>
          若标的对数收益率严格服从连续正态分布且无跳空，同一到期日各行权价反解出的 IV 应是一条<strong>水平直线</strong>。真实市场则主要演化出两种典型结构：
        </p>

        <div className="compare-grid">
          <div className="compare-card">
            <strong>美股与股指：左高右低的偏度（Skew）</strong>
            <p style={{ marginTop: '0.45rem', marginBottom: '0.4rem' }}>
              行权价越低的虚值 Put，IV 显著越贵；高行权价虚值 Call 的 IV 反而更低。
            </p>
            <p style={{ margin: 0 }}>
              下跌常伴随流动性踩踏，机构集中抢购左侧 Put 对冲尾部；而在温和上涨中，多头机构习惯卖出上方虚值 Call 增厚收益（<strong>备兑看涨 Covered Call</strong>），进一步压低右侧 IV。
            </p>
          </div>
          <div className="compare-card">
            <strong>加密与商品：两翼上翘的微笑（Smile）</strong>
            <p style={{ marginTop: '0.45rem', marginBottom: 0 }}>
              在 BTC、ETH 或部分大宗商品市场，暴跌会触发多头连环强平，暴涨同样会引发空头踩踏逼空。双侧肥尾跳跃共同推高两侧深度虚值期权，使 IV 曲线呈两头翘起的微笑形态。
            </p>
          </div>
        </div>

        <CalloutBox kind="case" title="历史分水岭：1987 年黑色星期一与 SPX 偏斜的形成">
          <p>
            高盛研究团队 Emanuel Derman 与 Iraj Kani（1994）记录了一次结构性转折：在 <strong>1987 年 10 月 19 日“黑色星期一”</strong>（道指单日暴跌 <strong>-22.6%</strong>）之前，标普期权 IV 曲线近乎平坦。
          </p>
          <p>
            这场极端崩盘令期权卖方永久重估左尾跳空概率。两人实测 <strong>1993 年 5 月 5 日</strong> 44 天期 SPX 期权，IV 从现价 <code>90%</code> 行权价处的约 <strong>17%</strong> 斜降至 <code>104%</code> 处的约 <strong>11%</strong>，1994 年 1 月同样由近 <strong>17%</strong> 滑落至近 <strong>10%</strong>。
          </p>
        </CalloutBox>
      </section>

      <section className="lesson-section">
        <h2>3. VIX 指数的 1/K² 权重机制</h2>
        <p>
          Cboe VIX® 并非平值期权的简单 IV，而是<strong>不依赖 BSM 模型的无模型方差指数</strong>——它汇总整条虚值 Put 与虚值 Call 挂单，测算标普 500 未来 30 天的年化预期波动率。
        </p>
        <p>
          关键设计在于方差积分赋予每个行权价 <code>1 / K²</code> 的反平方权重：<code>K=70</code> 虚值 Put 的权重约为 <code>K=130</code> 虚值 Call 的 <strong>3.4 倍</strong>。叠加恐慌期 Put 溢价飙升，虚值 Put 成为驱动 VIX 拉升的主引擎——2020 年 3 月熔断期间 VIX 盘中一度升至 <strong>85.47</strong>。
        </p>
      </section>

      <section className="lesson-section">
        <h2>4. 图解：波动率偏斜、厚左尾分布与 VIX 1/K² 条带权重</h2>
        <p>
          第一张图对比 BSM 平面波动率与 1987 后美股偏斜及其隐含厚左尾密度；第二张图拆解 Cboe VIX 按 1/K² 汇总整条期权链时虚值 Put 如何主导方差权重。
        </p>

        <Fig07IvSmileVix />
      </section>

      <section className="lesson-section">
        <h2>5. 两条常见认知边界</h2>
        <CalloutBox kind="boundary" title="VIX 不可直接买现货，偏斜也不会互相抵消">
          <p>
            <strong>边界一：现货 VIX 无法直接交易持有。</strong>
            VIX 仅是期权链算出的数学读数，追踪它的期货与 ETF 长期受<strong>期限升水（Contango）</strong>拖累——远月合约通常贵于近月，基金每月展期相当于持续高买低卖，长期持有往往严重损耗。
          </p>
          <p>
            <strong>边界二：左高右低的偏斜不会相互抵消。</strong>
            高盛 Demeterfi 等人（1999）证明，偏斜本身会系统性推高公平方差互换定价——例如 1 年期陡峭偏斜可将公平方差从 <code>30%²</code> 推升至 <code>34.06%²</code>，绝非“左右平均后不变”。
          </p>
        </CalloutBox>
      </section>
    </>
  ),
  rigorousBasis: [
    {
      title: 'Breeden-Litzenberger 风险中性概率密度与静态无套利红线',
      kind: '数学定理/算法定义',
      formula:
        'F_RN(K) = 1 + e^(rT)·∂C(K)/∂K\nf_RN(K) = e^(rT)·∂²C(K)/∂K² ≥ 0   (无蝶式套利充要条件)\n日历无套利：∂w(k, t)/∂t ≥ 0，其中 w(k, t) = σ_BS²(k, t)·t 为总隐含方差',
      summary:
        '同一到期日下不同行权价的期权价曲线 C(K) 的二阶导数，直接反演出市场隐含的终值概率密度。左尾 Put IV 越贵，意味着风险中性密度在左尾堆积了远超正态分布的肥尾概率；而 SSVI 参数化条件则确保整张隐含波动率曲面不出现负概率密度或跨期日历套利。',
      assumptions: '存在连续无摩擦的行权价期权链（或经无套利插值平滑），无静态蝶式与日历价差套利。',
      boundaries:
        'Gatheral & Jacquier (2013) 在 2011 年 9 月 15 日 SPX 全期限实盘拟合中发现，1 周至 2.26 年均完美穿过买卖价差，唯独隔夜次日到期合约（T = 0.0027）因隔夜跳空与宽价差失效。',
      citations: ['[Doc01-MIT-BS, p.12-13]', '[Doc08-DK94, p.3, 7, 19, 22, 25]', '[Doc11-SVI, p.3-5, 23-25]'],
    },
    {
      title: 'Cboe VIX® 无模型方差复制公式与 2025 v5.0 过滤硬规则',
      kind: '数学定理/交易所硬规则',
      formula:
        'σ² = (2/T)·Σ_i (ΔK_i / K_i²)·e^(RT)·Q(K_i) − (1/T)·(F/K_0 − 1)²\nVIX = 100 × √[ 30天线性插值总方差 T_i·σ_i² × (525,600 / 43,200) ]',
      summary:
        '基于对数合约静态复制原理，以 1/K² 对虚值 Put（K < K_0）和虚值 Call（K > K_0）的中间价 Q(K_i) 加权积分，可在不依赖任何股价分布模型的情况下复制 30 天年化期望方差。2025 年 VIX v5.0 明确剔除 Bid=0 或 Ask=0 报价（连续两档即截断），并采用不压制飙升的非对称指数级过滤。',
      assumptions: '假设标的在到期前连续扩散无剧烈跳跃；存在充足连续行权价覆盖极端尾部。',
      boundaries:
        'Demeterfi 等人证明在大幅跳空 S → S(1-J) 下，1/K² 复制组合存在 2J³/(3T) 三次方误差，且一旦行情跳出最远端可用行权价之外就会停止计入方差；此外现货 VIX 不可直接投资，加密市场类似指标 Deribit DVOL 则按 √365 ≈ 19.1 折算日波幅并在 5-Delta 处硬截断。',
      citations: ['[Doc04-VIX, p.3-19]', '[Doc05-Deribit, L1976-L2063]', '[Doc09-VarSwap, p.12-27, 30-37]'],
    },
    {
      title: '混合牛顿-二分法 IV 反解与无套利价格区间边界',
      kind: '数学定理/算法定义',
      formula:
        'Call 有效域：[ max(0, S·e^(-qT) − K·e^(-rT)),  S·e^(-qT) )\nPut  有效域：[ max(0, K·e^(-rT) − S·e^(-qT)),  K·e^(-rT) )',
      summary:
        '由于 Vega = ∂V/∂σ > 0，BSM 价格关于 σ 严格单调递增，在开区间 (0, ∞) 上与无套利价格区间一一对应。工程上将牛顿切线步限制在动态缩小的二分括号 [low, high] 内，当深度虚值/实值导致 Vega < 10^-8 时安全退回二分法，彻底杜绝发散或假收敛。',
      assumptions: '欧式行权且已知准确的无风险利率 r、连续股息率 q 与剩余时间 T > 0。',
      boundaries:
        '若市场挂单因美式提前行权溢价、流动性枯竭或错单而超出上述欧洲无套利边界，欧式 BSM 隐含波动率在数学上无解（不应被强行钳位输出假 IV）。',
      citations: ['[Doc01-MIT-BS, p.13]', '[Doc02-Merton71, p.15-17, 37-41]'],
    },
  ],
  quizzes: [
    {
      id: 'q1-why-put-skew',
      prompt:
        '1987 年黑色星期一之后，标普 500 等主流股指期权长期呈现显著的左尾偏度（Put Skew）——低行权价虚值 Put 的 IV 高于同距离虚值 Call。最核心的市场原因是什么？',
      options: [
        '股票只能跌不能涨，交易所强制给 Call 打折',
        '机构持仓怕暴跌踩踏抢购 Put 对冲左尾跳跃风险，而温和上涨中卖方愿卖出 Call 增厚收益并压低右侧 IV',
        'Put 的 BSM 公式少乘了一个 e^(-rT) 折现因子',
        '虚值 Put 的剩余期限总是比同日虚值 Call 更长',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '交易所从不强制给 Call 打折，偏斜完全来自供需结构与左尾肥尾定价。',
        2: 'BSM 对 Call 与 Put 采用对称无套利贴现，公式本身不会偏向任一侧。',
        3: '同一到期日的期权链中，Put 与 Call 剩余时间 T 完全一致。',
      },
      intuitionExplanation:
        '股市下跌常伴随流动性踩踏与跳空风险，保险买盘集中在左侧虚值 Put；温和涨势中多头常卖出上方 Call（Covered Call）赚取额外收益，共同形成左高右低的偏斜结构。',
    },
    {
      id: 'q2-vix-put-weight',
      prompt:
        '假设平值波动率保持 18% 不变，市场因左尾恐慌集中买入低行权价虚值 Put。为什么这会比虚值 Call 涨价更剧烈地推高 VIX 指数？',
      options: [
        'VIX 公式仅纳入 Put 报价，完全忽略 Call 报价',
        'VIX 方差积分赋予各行权价 1/K² 的反平方权重，行权价 K 越低权重越大，叠加 Put 偏斜形成双重放大',
        'VIX 会将所有 Put 价格直接乘以 100 倍相加',
        '股市下跌时 Cboe 会人工将 VIX 数值翻倍',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: 'VIX 同时纳入 K < K0 的虚值 Put 与 K > K0 的虚值 Call（K0 处取均值），并未忽略 Call。',
        2: '乘以 100 仅是将小数年化波动率转换为指数点数，并不单独加权 Put。',
        3: 'Cboe VIX 完全按公式客观计算，不存在人工翻倍；2025 年 v5.0 甚至明确不压制飙升。',
      },
      intuitionExplanation:
        '按 1/K² 权重计算，K=70 虚值 Put 每单位报价的权重约为 K=130 虚值 Call 的 (130/70)² ≈ 3.45 倍；左尾 Put 涨价叠加几何加权，往往贡献 VIX 总方差的 70% 以上。',
    },
    {
      id: 'q3-iv-bounds-reject',
      prompt:
        '现价 S=$100、无股息、半年期、利率 5%。若行权价 K=$80 的欧式 Call 屏幕报价为 $19.50（低于无套利下界 S − K·e^(-rT) ≈ $21.98），IV 反解程序应如何处理？',
      options: [
        '输出 IV = 0.00%，视作市场预期零波动',
        '强行输出负波动率（如 -12%）以凑平公式',
        '拒绝输出虚假 IV，明确标记“报价低于无套利下界（below_intrinsic）”，提示存在套利或脏数据',
        '自动将报价修改为 $25 后再反解 IV',
      ],
      correctIndex: 2,
      optionFeedback: {
        0: '即便 σ = 0，该欧式 Call 的贴现下界也是 $21.98；$19.50 已低于零波动率底价。',
        1: '波动率 σ 为标准差，数学上必须非负。',
        3: '篡改原始报价会掩盖真实套利信号或行情源故障。',
      },
      intuitionExplanation:
        'BSM 价格关于 σ 严格单调递增，σ 趋近 0 时落于无套利下界。报价跌穿下界说明存在套利机会或数据损坏，严谨求解器必须报告越界状态而非硬凑数字。',
    },
    {
      id: 'q4-vix-myths',
      prompt:
        '关于 VIX 与加密 DVOL 指数的交易属性与计算规范，以下哪项完全正确？',
      options: [
        '交易员可直接买入并长期持有现货 VIX，无需承担展期损耗',
        '合成 30 天标准 VIX 时，直接对近月 IV 与次月 IV 做线性平均',
        '现货 VIX 不可直接持有；30 天插值须对总方差 T·σ² 线性插值，加密 DVOL 折算日预期波幅须除以 √365',
        '仅美股存在波动率偏斜，比特币与以太坊期权 IV 始终为水平直线',
      ],
      correctIndex: 2,
      optionFeedback: {
        0: '现货 VIX 是无实体标的的数学指标，追踪工具须承担期货展期成本。',
        1: 'Cboe VIX 白皮书规定对总方差 T·σ² 做时间加权线性插值，而非直接对标准差 σ 插值。',
        3: '加密期权双向剧烈波动频繁，常呈现显著微笑与动态偏斜切换。',
      },
      intuitionExplanation:
        '只有方差满足时间可加性，因此 VIX 必须对 T·σ² 插值；加密市场全年 365 天连续交易，换算日均预期波幅除以 √365 ≈ 19.1，区别于美股交易日口径 √252 ≈ 15.87。',
    },
  ],
};
