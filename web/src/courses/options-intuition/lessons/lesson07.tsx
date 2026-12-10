import type { LessonDefinition } from '../../../shell/types';
import { CalloutBox } from '../../../shell/ui/CalloutBox';
import { Sim07IvSmileVix } from '../components/Sim07IvSmileVix';

export const lesson07: LessonDefinition = {
  id: 'lesson-07-iv-smile-skew-vix',
  number: 7,
  shortTitle: '隐含波动率、偏度与 VIX',
  title: '第 7 课：隐含波动率（IV）、波动率微笑（Smile）与恐慌偏度（Skew）',
  tagline: 'BSM 假设同一到期日所有期权共用同一个常数 σ，但 1987 年黑色星期一之后，真实市场用更贵的虚值 Put 给这个童话画上了句号。',
  estimatedMinutes: 16,
  coreTakeaway:
    '隐含波动率（IV）是把市场真实成交价“倒推”进 BSM 公式反解出的波动率温度计；现实市场存在左尾暴跌肥尾（股指呈向下倾斜的 Skew）或双侧跳跃（加密呈微笑 Smile），而 VIX 通过 1/K² 反平方权重把整条期权链打包成恐慌指数，让虚值 Put 成为暴涨主力。',
  renderBody: () => (
    <>
      <section className="lesson-section">
        <h2>1. 隐含波动率（IV）：倒着开的 BSM 机器</h2>
        <p>
          前面几课我们都是“正着算”：输入猜测的未来波动率 <code>σ</code>，用 BSM 公式算出期权该卖多少钱。
          但在真实交易所里，买一卖一报价早已挂在屏幕上——交易员根本不用猜模型价格，而是把<strong>真实市场成交价</strong>倒着塞回 BSM，反解出市场此刻公认的{' '}
          <strong>隐含波动率（Implied Volatility, IV）</strong>。
        </p>
        <p>
          因为期权价格对波动率严格单调递增（<code>Vega &gt; 0</code>），只要市场报价严格落在无套利上下界之内，就存在<strong>唯一一个</strong>对应的 IV。
          这让 IV 成了全球衍生品市场的通用“标价语言”：不管行权价是 $80 还是 $120，报出 “IV 25%” 就能一眼比出谁贵谁便宜。
        </p>

        <CalloutBox kind="intuition" title="为什么反解器碰到“越界脏报价”必须直接报错？">
          <p>
            哪怕你给市场挂一个“低于内在价值”的报价（例如 <code>S=100, K=80</code> 的 Call 只卖 <code>$15</code>），这已经不是高波动或低波动的问题，而是<strong>无套利边界被击穿</strong>。
          </p>
          <p>
            优秀的工程求解器（混合牛顿–二分法：切线法加夹逼搜索快速反解）遇到越界报价时绝不会强行输出一个 <code>0%</code> 的假数字，而是明确标记「低于无套利下界」或「突破上界」。
          </p>
        </CalloutBox>
      </section>

      <section className="lesson-section">
        <h2>2. 为什么现实里“不同行权价的 IV 根本不平”？</h2>
        <p>
          如果世界真像理想 BSM 那样完美（未来涨跌幅严格服从正态钟形曲线、从不跳空），同一天到期的期权，不管行权价是 70、100 还是 130，反解出的 IV 应该拉成一条<strong>水平直线</strong>。
        </p>
        <p>
          可现实市场冷酷地推翻了这条直线。把同到期日各行权价的 IV 串起来，你会看到两种经典形状：
        </p>

        <div className="compare-grid">
          <div className="compare-card">
            <strong>美股/股指：左高右低的「恐慌偏度 Skew」</strong>
            <p style={{ marginTop: '0.45rem', marginBottom: '0.4rem' }}>
              行权价越低（深度虚值 Put），IV 贵得离谱；行权价越高（虚值 Call），IV 反而越低。
            </p>
            <p style={{ margin: 0 }}>
              原因很朴素：<strong>暴跌时机构疯抢 Put 买保险</strong>；温和慢牛中，大量持仓机构顺手在上方卖出虚值 Call 赚外快（<strong>备兑看涨 Covered Call</strong>），一起压低右侧 IV。
            </p>
          </div>
          <div className="compare-card">
            <strong>加密/商品：两头翘起的「波动率微笑 Smile」</strong>
            <p style={{ marginTop: '0.45rem', marginBottom: 0 }}>
              在 BTC/ETH 或部分大宗商品市场，不仅暴跌时会连环爆仓踩踏，暴涨时同样有狂热 FOMO 逼空（空头强平踩踏向上）。
              于是左右两侧深度虚值期权同时变贵，IV 曲线像一张微笑的嘴角两边上翘。
            </p>
          </div>
        </div>

        <CalloutBox kind="case" title="历史分水岭：1987 年黑色星期一如何永久催生了 Volatility Skew">
          <p>
            高盛量化团队 Emanuel Derman 与 Iraj Kani（1994）在一手研究笔记中记录了一个载入金融史的体制切换：
            在 <strong>1987 年 10 月 19 日“黑色星期一”</strong>（道琼斯工业指数单日暴跌 <strong>-22.6%</strong>）之前，标普指数期权的隐含波动率曲线几乎是平坦的。
          </p>
          <p>
            这场单日 20 个标准差级别的崩盘彻底吓醒了期权卖方——左尾暴跌绝非对数正态分布算出的“几万年一遇”。股指市场从此形成永久性的左尾偏斜。
          </p>
          <p>
            Derman &amp; Kani 实测 <strong>1993 年 5 月 5 日</strong> 44 天期 SPX 期权，IV 从相当于现价 <code>90%</code> 的行权价处约 <strong>17%</strong> 一路斜降至 <code>104%</code> 处约 <strong>11%</strong>（1994 年 1 月同样从近 <strong>17%</strong> 降至近 <strong>10%</strong>）；而在 <strong>2020 年 3 月</strong> 美股连续熔断期间，Cboe VIX 盘中更一度冲上 <strong>85.47</strong>。
          </p>
        </CalloutBox>
      </section>

      <section className="lesson-section">
        <h2>3. VIX 恐慌指数到底怎么算的？为什么虚值 Put 一涨它就飙？</h2>
        <p>
          很多人以为 VIX 是“标普 500 平值期权的 IV”，其实不完全对。Cboe VIX® 是一个<strong>完全不需要 BSM 模型的无模型方差指数</strong>——它同时把一整排虚值 Put 和虚值 Call 挂单打包，算出未来 30 天的年化预期波动率。
        </p>
        <p>
          关键玄机藏在它的加权公式里：每个行权价 <code>K</code> 分配的权重正比于 <code>1 / K²</code>！
          因为行权价 <code>K</code> 在分母上平方了，<code>K=70</code> 的虚值 Put 获得的权重几乎是 <code>K=130</code> 虚值 Call 的{' '}
          <strong>3.4 倍</strong>。再加上市场恐慌时大家狂买 Put 推高价格，于是虚值 Put 成了点燃 VIX 飙升的绝对主引擎。
        </p>

        <p>
          下面实验室默认停在“1987 年前平坦 BSM 世界（全市场 IV 都是 18%）”。请按 3 步亲手把直线拉弯：
        </p>
        <ol>
          <li>
            <strong>第一步（检验反解器边界）：</strong>在顶部「IV 反解器」把“市场挂牌报价”拖到无套利下界之下，观察求解器如何拒接越界脏报价。
          </li>
          <li>
            <strong>第二步（拉出左尾恐慌偏度）：</strong>保持平值波动率 <code>≤ 30%</code>，依次调高「左尾偏斜斜率」与「崩盘跳空恐慌强度」，观察指标卡里的 <strong>25-Delta Put（即 Delta = −0.25 的轻度虚值看跌期权，柜台常用它当左尾恐慌的标尺）</strong> 偏度如何跃升至 <code>+10%</code> 以上。
          </li>
          <li>
            <strong>第三步（见证 VIX 飙升）：</strong>盯住右侧柱状图，看 <code>1/K²</code> 权重如何让虚值 Put 贡献超过 70% 的总方差，把 VIX 恐慌指数拉上 <code>30+</code>！
          </li>
        </ol>

        <Sim07IvSmileVix />
      </section>

      <section className="lesson-section">
        <h2>4. 两个必须纠正的常见误区</h2>
        <CalloutBox kind="boundary" title="VIX 买不了现货，偏斜也不是“一正一负抵消”">
          <p>
            <strong>误区一：“觉得 VIX 太低了，直接买 100 股 VIX 指数长期拿着等崩盘。”</strong>
            现货 VIX 本身只是一组期权报价算出来的数学读数，<strong>不存在可直接买卖持有的 VIX 现货</strong>。你买到的 VIX 期货/ETF 会受<strong>期限升水（Contango，即远月合约比近月贵，基金每月卖出快到期低价合约、买入下月高价合约，持续高买低卖流血）</strong>拖累，长期持有往往大亏。
          </p>
          <p>
            <strong>误区二：“左边 Put IV 高、右边 Call IV 低，正好平均抵消掉？”</strong>
            高盛 Demeterfi 等人（1999）严格证明：无论偏斜向哪边弯，偏斜本身都会显著抬高公平方差互换成本（例如 1 年期陡峭偏斜可把公平方差从 <code>30%²</code> 推高至 <code>34.06%²</code>），绝不会互相抵消。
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
        '1987 年黑色星期一之后，标普 500 等主流股指期权长期出现明显的“左尾偏度（Put Skew）”——低行权价虚值 Put 的 IV 显著高于同距离虚值 Call。最核心的市场原因是什么？',
      options: [
        '股票价格只能跌不能涨，交易所规定 Call 的价格必须打折',
        '机构持仓怕暴跌踩踏抢购 Put 对冲左尾跳跃风险，而温和慢牛中卖方愿卖出 Call 收租压低右侧 IV',
        '因为计算 Put 的 BSM 公式里少乘了一个 e^(-rT) 因子',
        '虚值 Put 的剩余到期时间总是比同一天的虚值 Call 更长',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '交易所从不强制给 Call 打折，Skew 完全来自市场供需与对左尾肥尾暴跌的定价。',
        2: 'BSM 对 Call 和 Put 使用完全对称的无套利贴现，公式本身不会偏心哪一边。',
        3: '对比同一到期日的期权链时，Put 和 Call 的剩余时间 T 完全相同。',
      },
      intuitionExplanation:
        '真实股市“慢涨急跌”：下跌常伴随着流动性踩踏与跳跃崩盘，保险需求集中在左侧虚值 Put；而多头持仓在涨势里常通过卖出上方 Call（Covered Call）增加收益，一买一卖共同压出了左高右低的恐慌偏度。',
    },
    {
      id: 'q2-vix-put-weight',
      prompt:
        '假设平值波动率不变（都是 18%），但市场突然对左尾崩盘极度恐慌，疯狂买入低行权价虚值 Put。为什么这会比虚值 Call 涨价更快地拉爆 VIX 恐慌指数？',
      options: [
        '因为 VIX 公式只统计 Put 的价格，完全不看 Call 的报价',
        '因为 VIX 方差积分对每个行权价赋予 1/K² 的反平方权重，越低的行权价 K 权重越大，叠加 Put 偏斜抬价产生双重放大',
        '因为 VIX 会把所有 Put 的价格直接乘以 100 倍再相加',
        '因为当股市下跌时，Cboe 会手动把 VIX 数值乘以 2',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: 'VIX 同时使用 K < K0 的虚值 Put 和 K > K0 的虚值 Call（在 K0 处取均值），并非忽略 Call。',
        2: '100 只是把年化标准差（小数 0.30）乘 100 写成指数点数（30.0）的展示倍率，不会单独优待 Put。',
        3: 'Cboe VIX 完全由公式客观计算，不存在人工翻倍；2025 年 v5.0 算法甚至明确规定永不压制飙升。',
      },
      intuitionExplanation:
        '在 VIX 的 1/K² 加权世界里，K=70 的虚值 Put 每单位报价权重比 K=130 的虚值 Call 高出 (130/70)² ≈ 3.45 倍！左尾 Put 的高 IV 遇上 1/K² 几何放大，让虚值 Put 往往占到 VIX 总方差贡献的 70% 以上。',
    },
    {
      id: 'q3-iv-bounds-reject',
      prompt:
        '现价 S=$100，无股息，还有半年到期，无风险利率 5%。如果屏幕上某只行权价 K=$80 的欧式 Call 报价竟然只有 $19.50（低于无套利下界 S − K·e^(-rT) ≈ $21.98），你的 IV 反解程序应该怎么做？',
      options: [
        '输出 IV = 0.00%，假装这只期权没有任何波动预期',
        '强行输出一个负数波动率（例如 -12%）来硬凑等式',
        '拒绝输出假 IV，明确提示“报价低于无套利下界（below_intrinsic）”，这意味着存在套利或脏数据',
        '自动把市场报价改成 $25 再去算 IV',
      ],
      correctIndex: 2,
      optionFeedback: {
        0: '即使波动率为 0，这只欧式 Call 的贴现内在价值也有 $21.98；$19.50 已经低于 0% 波动率的理论底价！',
        1: '波动率 σ 是标准差，在数学上必须非负，负波动率毫无物理意义。',
        3: '篡改市场报价等于掩耳盗铃，掩盖了真实存在的套利信号或行情源故障。',
      },
      intuitionExplanation:
        'BSM 价格随波动率单调递增，波动率降到 0 时价格落到无套利下界。若真实报价连下界都跌穿，说明市场上要么出现了无风险套利价差，要么是行情数据损坏，严谨的求解器必须诚实报告越界而不是硬凑数字。',
    },
    {
      id: 'q4-vix-myths',
      prompt:
        '关于 VIX 指数与加密 DVOL 指数的实际交易与计算规则，下列哪项说法是完全正确的？',
      options: [
        '交易员可以直接在交易所买入并长期持有“现货 VIX”，无需担心任何展期损耗',
        '把近月与次月期权插值合成 30 天标准 VIX 时，应当直接对近月 IV 和次月 IV 做线性平均',
        '现货 VIX 本身不可直接持有；插值 30 天期限时必须对“总方差 T·σ²”做线性插值，且加密 DVOL 日预期波幅需除以 √365',
        '只有美股存在波动率偏斜，比特币/以太坊期权永远是一条水平直线',
      ],
      correctIndex: 2,
      optionFeedback: {
        0: '现货 VIX 是无实体标的的数学指标，不能直接买入现货；跟踪它只能通过 VIX 期货或 ETF，会承担展期成本。',
        1: 'Cboe VIX 白皮书严格规定是对总方差 T·σ² 做时间加权线性插值，而非直接对标准差 σ 插值。',
        3: '加密期权因双向暴涨暴跌剧烈，常呈现显著的“波动率微笑（两翼上翘）”及动态正负偏斜切换。',
      },
      intuitionExplanation:
        '记住两条跨市场硬规则：方差才具备时间可加性（所以 VIX 对 T·σ² 插值），而加密市场全年 365 天 24 小时交易，换算日均预期波幅用的是 √365 ≈ 19.1（美股交易日口径常用 √252 ≈ 15.87）。',
    },
  ],
};
