import type { LessonDefinition } from '../../../shell/types';
import { CalloutBox } from '../../../shell/ui/CalloutBox';
import { Fig03BinomialTree } from '../components/Fig03BinomialTree';

export const lesson03: LessonDefinition = {
  id: 'lesson-03-binomial-replication',
  number: 3,
  shortTitle: '二叉树与复制定价',
  title: '第 3 课：二叉树与复制定价——为什么主观涨跌概率不进入期权价格',
  tagline: '两位交易员一个看涨 80%、一个看涨 20%，为何在无套利市场中必须为同一张期权报出完全一致的价格？',
  estimatedMinutes: 16,
  coreTakeaway:
    '用 Δ 股标的与 B 元无风险借贷精确复制期权终值，使主观涨跌概率从定价中完全消元；多步向后归纳下，正利率令深实值美式看跌期权具备高于欧式的提前行权溢价。',
  visualMode: 'diagram',
  renderBody: () => (
    <>
      <section className="lesson-section">
        <h2>1. 为什么乐观者与悲观者必须报出同一个价格？</h2>
        <p>
          假设股票现价 <strong>$50</strong>，半年后只有两种结局：涨至 <strong>$100</strong> 或跌至 <strong>$25</strong>。半年期无风险利率为 <strong>25%</strong>——存入 $1 到期连本带息变为 <code>R = 1.25</code>。
        </p>
        <p>
          考虑一张行权价 <strong>$50</strong> 的看涨期权：涨至 $100 时赔付 <strong>$50</strong>，跌至 $25 时赔付 <strong>$0</strong>。如果两位交易员分别认为上涨概率是 <strong>80%</strong> 与 <strong>20%</strong>，两人的合理报价是否会相差数倍？
        </p>
        <p>
          Cox、Ross 与 Rubinstein（1979，简称 CRR）用初等代数给出了否定答案：<strong>在无套利市场中，无论主观上涨概率是多少，该期权的唯一公平价精确等于 $20.00。</strong>
        </p>

        <CalloutBox kind="intuition" title="复制组合推导：股票 + 借贷 = 合成期权">
          <p>
            不猜测概率，先解出能对齐涨跌价差的持股比例：股票在两种结局间相差 <code>$100 − $25 = $75</code>，Call 赔付相差 <code>$50 − $0 = $50</code>，故须买入 <strong><code>Δ = 50 / 75 = 2/3</code> 股</strong>（耗资 $33.33）。为使下跌时净终值归零，到期须还债 <code>(2/3) × $25 = $16.67</code>——按 25% 利息折现，今日借入 <strong><code>$13.33</code></strong>（<code>40/3</code> 美元），自有出资仅需 <strong><code>$20.00</code></strong>：
          </p>
          <ul>
            <li>
              <strong>若涨至 $100：</strong>股票市值 <code>(2/3) × $100 = $66.67</code>，偿还债务 <code>$16.67</code>，净得 <strong>$50.00</strong>，与 Call 终值一致。
            </li>
            <li>
              <strong>若跌至 $25：</strong>股票市值 <code>(2/3) × $25 = $16.67</code>，偿还债务 <code>$16.67</code>，净得 <strong>$0.00</strong>，同样与 Call 一致。
            </li>
          </ul>
          <p>
            既然 <strong>$20.00</strong> 即可精确合成该期权，市价一旦偏离 $20.00，套利者便可通过反向买卖期权与复制组合锁定无风险差价。
          </p>
          <p>
            将建造成本 <code>V_0 = Δ·S + B</code> 整理，可得 <code>(1/R) × [p*·V_u + (1−p*)·V_d]</code>，连续复利下 <code>1/R = e^(−rΔt)</code>，其中 <code>p* = (R − d)/(u − d)</code>——<code>u</code>、<code>d</code> 为涨跌倍数，<code>R</code> 为无风险本息倍数。本例中 <code>p* = (1.25 − 0.5)/(2 − 0.5) = 0.5</code>，直接算出 <code>($50 × 0.5) / 1.25 = $20.00</code>。这一权重 <code>p*</code> 称为<strong>风险中性概率</strong>，它只反映复制成本结构，而非现实世界的上涨概率。
          </p>
        </CalloutBox>
      </section>

      <section className="lesson-section">
        <h2>2. 图解：单步 CRR 复制树与主观概率无关性机制</h2>
        <p>
          第一张图完整还原 S₀=$50 单步二叉树的复制组合与无套利锁价逻辑；第二张图直观展示主观上涨概率变化时，风险中性概率 p* 与理论期权价如何保持纹丝不动。
        </p>

        <Fig03BinomialTree />
      </section>

      <section className="lesson-section">
        <h2>3. 向后归纳：无分红美式 Call 与美式 Put 的分化</h2>
        <p>
          将单步扩展为多步树后，从到期终值逐层倒推（Backward Induction），可在每个节点比较<strong>继续持有价值</strong>与<strong>立即行权内在价值</strong>的大小：
        </p>
        <ul>
          <li>
            <strong>无分红美式 Call 永不提前行权：</strong>提前支付 <code>$K</code> 会同时损失现金利息与下跌弃权保护，继续持有始终更优，因此美式与欧式 Call 价格相等。
          </li>
          <li>
            <strong>正利率下美式 Put 在深实值处提前行权：</strong>当股价大幅跌破 <code>K</code> 时，继续下跌的边际空间有限，尽早按 <code>$K</code> 收回现金生息优于持有到期。多步树向后归纳中，下方深实值分支提前行权即产生严格为正的提前行权溢价。
          </li>
        </ul>

        <CalloutBox kind="case" title="真实文献基准：1979 年 CRR 论文收敛表与调仓失误算例">
          <p>
            <strong>离散向连续的快速收敛（CRR 1979 Table 2）：</strong>在 <code>S=40, K=40, T=7/12, r=ln(1.05), σ=40%</code> 基准下，5 步二叉树给出 Call 价 <strong>$5.61</strong>（精确值 5.607），20 步报 <strong>$5.31</strong>，150–400 步即收敛至连续 Black-Scholes 极限 <strong>$5.37</strong>。
          </p>
          <p>
            <strong>期中调仓用错工具的反例（CRR 1979 p.17–18）：</strong>论文在 <code>S=80, K=80, n=3</code> 算例中展示，若套利者在期中修正 Δ 敞口时未交易股票与债券，而是按市场溢价直接买入被高估的同款期权，原本锁定的无风险利润会被完全吞噬，期末转为净亏 <strong>-$0.065</strong>。
          </p>
        </CalloutBox>

        <CalloutBox kind="boundary" title="市场完备性边界：三叉树与隔夜跳空">
          <p>
            CRR 第 7 节专门讨论了单步出现 <strong>3 种状态</strong>（大涨、横盘、大跌）的情形：若市场上仅有股票与无风险债券 <strong>2 种对冲工具</strong>，两个自由度无法匹配三个独立分支方程，复制组合不再存在。现实中的突发隔夜跳空，正是市场不完备导致静态复制失效的直接根源。
          </p>
        </CalloutBox>
      </section>
    </>
  ),
  rigorousBasis: [
    {
      title: 'CRR 单期无套利复制定理与风险中性概率测度',
      kind: '数学定理/交易所硬规则',
      formula:
        '无套利前提: d < R < u   (R = e^(r·Δt))\n复制组合: Δ = (V_u − V_d) / ((u − d)·S),   B = e^(−r·Δt)·(V_u − Δ·u·S)\n唯一无套利价: V_0 = Δ·S + B = e^(−r·Δt)·[p·V_u + (1 − p)·V_d],   p = (R − d)/(u − d)',
      summary:
        '在完备的两状态市场中，任何期权收益均可由 Δ 股标的与 B 元无风险债券线性唯一复制。因此期权现价严格等于复制组合建造成本，真实世界涨跌概率 q_real 完全不进入定价方程。',
      assumptions: '单步仅两状态（二叉树完备性）、允许无摩擦按连续无风险利率 r 借贷与分数股买卖、满足 d < e^(rΔt) < u。',
      boundaries:
        '当单步出现 ≥ 3 个状态（如随机跳跃或三叉树）而没有对应数量对冲工具时，市场不完备，唯一价格退化为依赖偏好的区间。此外，Risk-Neutral 概率 p 仅用于折现定价，并不代表期权真实持有预期收益率等于无风险利率 r（因复制组合实质为带杠杆的多/空股票头寸）。',
      citations: ['[Doc03-CRR79, p.3-13]', '[Doc01-MIT-BS, p.1-10]'],
    },
    {
      title: 'N 步 CRR 参数化、向后归纳与美式提前行权最优停止规则',
      kind: '数学定理/算法定义',
      formula:
        'u = e^(σ√Δt),   d = 1/u = e^(−σ√Δt),   p = (e^((r−q)Δt) − d)/(u − d)\n美式递推: V_(i,j) = max( Intrinsic(S_(i,j)),  e^(−rΔt)·[p·V_(i+1,j+1) + (1 − p)·V_(i+1,j)] )',
      summary:
        '通过设定 u = e^(σ√Δt) 匹配标的资产对数收益率瞬时方差 σ²Δt，当步数 N → ∞ 时，CRR 欧式期权价格以 O(1/N) 速率收敛至 Black-Scholes-Merton 连续解析解。对于美式 Put，正利率 r > 0 使得深度实值节点提前收取现金 K 生息严格优于继续持有。',
      assumptions: '恒定无风险利率 r、股息率 q 与局部对数波动率 σ，离散时间步长 Δt = T/N。',
      boundaries:
        '派发高股息时美式 Call 也可能在除息前夕提前行权；相反高股息会压低美式 Put 提前行权冲动（为了先拿到股票或等待除息下跌）。步数较少（如 N < 20）时 CRR 价格存在奇偶步数锯齿振荡。',
      citations: ['[Doc03-CRR79, p.21-33]'],
    },
  ],
  quizzes: [
    {
      id: 'q1-p-real-invariance',
      prompt:
        '某单期二叉树中，股票现价 $100，下一步只可能涨到 $120 或跌到 $80，无风险本息倍数 R = 1.05。交易员甲认为上涨概率 90%，交易员乙认为仅 10%。在认同相同参数且无套利的前提下，两人的期权理论价会如何？',
      options: [
        '交易员甲算出的 Call 价格比交易员乙高得多，因为预期涨幅大',
        '两人在数学上必须得出完全一致的价格，真实上涨概率不进入定价公式',
        '交易员乙算出的 Put 价格比交易员甲高出 80%',
        '无法计算，因为缺少投资者的风险厌恶参数',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '只要能用股票和债券一比一复制终值，期权价格就被锁死在复制建造成本上，与主观概率无关。',
        2: 'Put 同样可由股票与债券精确复制，主观涨跌概率一样被消元。',
        3: '市场风险偏好已体现在当前现货价 S_0 = $100 中，复制定价无需额外引入风险厌恶系数。',
      },
      intuitionExplanation:
        '无论主观上涨概率是 90% 还是 10%，用 Δ 股标的与债券 B 复制出完全相同终值的建造成本完全一致。若任何一方按主观乐观价高买，套利者即可构造复制组合卖出获利。',
    },
    {
      id: 'q2-expected-return-myth',
      prompt:
        'CRR 公式用“风险中性概率 p 折现”计算期权价格。这是否意味着现实世界里买入看涨期权的平均年化收益率一定等于无风险利率 r？',
      options: [
        '是的，风险中性定价意味着所有衍生品的真实回报率都等于无风险利率',
        '不是；复制 Call 的组合等价于借钱加杠杆买入正股（Δ > 0, B < 0），其真实世界预期收益率通常远高于股票本身与无风险利率',
        '只有期权卖方的期望收益率等于无风险利率',
        '仅在单步树下不成立，步数趋近无穷时收益率才等于 r',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '风险中性测度只是计算无套利成本的数学工具，不代表真实世界没有风险溢价。',
        2: '卖方等价于做空带杠杆的正股组合，真实预期回报通常低于无风险利率。',
        3: '无论步数 N 取多少，复制 Call 始终对应带正杠杆的多头股票敞口。',
      },
      intuitionExplanation:
        'CRR（1979, p.8）专门澄清了这一常见误解：风险中性期望仅用于定价折现；在真实世界中，只要股票存在正风险溢价，自带杠杆的 Call 复制组合预期收益率就会显著高于股票与无风险利率。',
    },
    {
      id: 'q3-american-put-early',
      prompt:
        '在无分红、无风险利率 r = 6% 的环境中，某行权价 $100、剩余 1 年的美式 Put 标的跌至 $20。为什么二叉树给出美式价格高于同参数欧式价格？',
      options: [
        '因为美式 Put 越跌越容易被卖方单方面取消合约',
        '因为跌至 $20 后继续下跌空间有限，立即提前行权收回 $100 现金获取 6% 利息优于持有到期',
        '因为美式 Put 可以行权两次，欧式只能行权一次',
        '因为美式 Put 到期采用双倍赔付公式',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '卖方无权取消合约，行权主动权始终属于买方。',
        2: '任何期权行权一次后合约即终止，差异仅在于能否提前执行。',
        3: '美式与欧式的到期赔付公式完全一致，区别仅在于行权窗口。',
      },
      intuitionExplanation:
        '股价最低跌至 $0，跌到 $20 后 Put 的额外下行空间至多剩 $20，但继续等待 1 年会损失 $100 行权现金约 $6 的无风险利息。因此正利率下深实值美式 Put 具有正的提前行权溢价。',
    },
    {
      id: 'q4-trinomial-incompleteness',
      prompt:
        '如果把二叉树改为单步出现大涨、横盘、大跌三种状态的三叉树，但市场仍只有股票和无风险债券两种交易工具，定价结果会怎样？',
      options: [
        '复制组合依然唯一存在，只需在公式中增加一项',
        '2 种工具无法唯一匹配 3 个独立状态方程，精确复制与纯无套利唯一定价失效',
        '三叉树会导致股票期望收益率变为负数',
        '提高无风险利率即可恢复精确复制',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '线性代数表明，2 个自由度（Δ 股与 B 元现金）不可能同时解出 3 个独立状态方程。',
        2: '状态数量与股票期望收益正负无关，症结在于对冲工具维度小于状态维度。',
        3: '改变利率并未增加独立的对冲资产，仍无法补足缺失的维度。',
      },
      intuitionExplanation:
        '这就是市场完备性（Market Completeness）的核心条件：依靠复制确定唯一无套利价格，要求独立对冲工具数不少于单步状态分支数。现实中的突发跳空与随机波动率正是市场不完备的根源。',
    },
  ],
};
