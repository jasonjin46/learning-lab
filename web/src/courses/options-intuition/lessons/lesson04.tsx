import type { LessonDefinition } from '../../../shell/types';
import { CalloutBox } from '../../../shell/ui/CalloutBox';
import { Sim04BsmFiveKnobs } from '../components/Sim04BsmFiveKnobs';

export const lesson04: LessonDefinition = {
  id: 'lesson-04-bsm-five-knobs',
  number: 4,
  shortTitle: 'BSM 五大旋钮全景',
  title: '第 4 课：Black-Scholes 模型直觉全景——5 个旋钮如何同时撬动期权价格',
  tagline: '把 CRR 二叉树的步数切到无穷密，就得到了一台只有 5 个调节旋钮的连续定价机器；越临近到期，平滑的现价曲线越狠地砸向到期折线。',
  estimatedMinutes: 15,
  coreTakeaway:
    'Black-Scholes-Merton 公式不需要猜股价未来是涨是跌（真实漂移率 μ 彻底消失），只用现价 S、行权价 K、剩余时间 T、波动率 σ 和利率 r 五个旋钮定价；随着时间 T 归零，包含时间价值的平滑现价曲线一步步塌缩回带尖锐拐角的到期折线。',
  renderBody: () => (
    <>
      <section className="lesson-section">
        <h2>1. 从“梯子步数无穷多”到 Black-Scholes 连续曲线</h2>
        <p>
          上一课我们把时间切成了 5 步或 20 步二叉树。如果把每一步切成 1 秒、1 毫秒甚至连续不断的微尘（<code>N → ∞</code>），粗糙的阶梯就融化成了一条丝滑的连续曲线。
        </p>
        <p>
          这正是 1973 年 Fischer Black、Myron Scholes 与 Robert Merton 完成的历史性飞跃：他们推导出一条只依赖 <strong>5 个已知输入旋钮</strong>（含股息率则为 6 个）的闭合公式——最神奇的是，<strong>“股票一年到底能涨多少（真实期望收益 μ）”在公式里依然消失得无影无踪！</strong>
        </p>

        <CalloutBox kind="intuition" title="5 个旋钮各管什么？（一张大白话口诀表）">
          <p>
            与其死记偏微分公式里的复杂字母，不如记住每个旋钮背后的生活直觉：
          </p>
        </CalloutBox>

        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>输入旋钮</th>
                <th className="num">调大时 Call 价</th>
                <th className="num">调大时 Put 价</th>
                <th>大白话直觉（为什么？）</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>① 标的现价 S ↑</strong></td>
                <td className="num" style={{ color: 'var(--accent-positive)', fontWeight: 600 }}>上升 ↑</td>
                <td className="num" style={{ color: 'var(--accent-danger)', fontWeight: 600 }}>下降 ↓</td>
                <td>现价越高，Call 越接近实值、Put 越深陷虚值</td>
              </tr>
              <tr>
                <td><strong>② 行权价 K ↑</strong></td>
                <td className="num" style={{ color: 'var(--accent-danger)', fontWeight: 600 }}>下降 ↓</td>
                <td className="num" style={{ color: 'var(--accent-positive)', fontWeight: 600 }}>上升 ↑</td>
                <td>买房定金协议价抬高，买家吃亏、卖家看跌保险更值钱</td>
              </tr>
              <tr>
                <td><strong>③ 剩余时间 T ↑</strong></td>
                <td className="num" style={{ color: 'var(--accent-positive)', fontWeight: 600 }}>上升 ↑</td>
                <td className="num">通常上升（深实值高利率例外）</td>
                <td>时间越长，标的“翻盘跑出大奖”的机会窗越大</td>
              </tr>
              <tr>
                <td><strong>④ 波动率 σ ↑</strong></td>
                <td className="num" style={{ color: 'var(--accent-positive)', fontWeight: 600 }}>双双上升 ↑</td>
                <td className="num" style={{ color: 'var(--accent-positive)', fontWeight: 600 }}>双双上升 ↑</td>
                <td>因为买方亏封顶、赚爆发，行情越癫狂对 Call 和 Put 都是利好！</td>
              </tr>
              <tr>
                <td><strong>⑤ 无风险利率 r ↑（希腊字母 Rho）</strong></td>
                <td className="num" style={{ color: 'var(--accent-positive)', fontWeight: 600 }}>上升 ↑</td>
                <td className="num" style={{ color: 'var(--accent-danger)', fontWeight: 600 }}>下降 ↓</td>
                <td>Call 推迟掏出 K 现金赚利息；Put 被迫晚收到 K 现金亏利息</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className="lesson-section">
        <h2>2. 动手实验：按下「播放时间收敛」，亲眼看时间价值被一点点抽干</h2>
        <p>
          下面这个驾驶舱把 BSM 模型的 5 个旋钮全部交给你。最核心的实验是右上角的<strong>「播放时间收敛」</strong>按钮：
        </p>
        <p>
          初始状态处于 <strong>180 天远期</strong>（平滑的蓝色今日现价曲线——交易员常叫 <strong>T+0 曲线</strong>——高高浮在橙色到期折线之上，中间那段厚厚的垫子就是<strong>外在时间价值</strong>）。按下播放，观察剩余到期天数 <code>T</code> 一步步掉向 <strong>1 天</strong> 时，蓝线是如何以“先慢后快”的加速度狠狠砸回折线拐角上的！
        </p>

        <Sim04BsmFiveKnobs />
      </section>

      <section className="lesson-section">
        <h2>3. 拆解公式里的两个神秘概率：N(d1) 与 N(d2) 到底是什么？</h2>
        <p>
          看着 BSM 公式 <code>C = S·N(d1) − K·e^(−rT)·N(d2)</code>（其中 <code>N(·)</code> 表示取值在 <code>0</code> 到 <code>1</code> 之间的标准正态分布累积概率），初学者最容易被 <code>d1</code> 和 <code>d2</code> 吓退。其实拆开成两个购物清单，一秒钟就能看懂：
        </p>
        <ul>
          <li>
            <strong>N(d2) 是“到期真能行权的概率”：</strong>准确说，是在风险中性世界里到期时 <code>S_T &gt; K</code> 的概率。所以第二项 <code>K·e^(−rT)·N(d2)</code> 就是你“万一要行权买股，今天得准备多少折现后的行权款”。
          </li>
          <li>
            <strong>N(d1) 是“当下该持有的对冲股票数（Delta）”：</strong>因为当行权真的发生时，股价一般已经涨得比 K 高出不少，所以预期收回的股票条件现值不是按 <code>N(d2)</code> 算，而是略大一点的 <code>S·N(d1)</code>。它同时正好等于你在二叉树里算过的对冲股数 <strong>Δ</strong>！
          </li>
        </ul>

        <CalloutBox kind="case" title="真实历史一幕：1973 年芝加哥 CBOE 开业与“纸质期权速查表”">
          <p>
            <strong>理论落地改变华尔街（1973 年 4–5 月）：</strong>1973 年 4 月 26 日，芝加哥期权交易所（CBOE）正式开业，首次把期权合约标准化。几乎就在同一周，Black 与 Scholes 的正式论文发表。由于当时还没有便携电脑，Fischer Black 亲自打印了一本厚厚的<strong>纸质 BSM 定价速查表</strong>按月卖给场内做市商。
          </p>
          <p>
            短短几年内，CBOE 交易员口袋里几乎人手一本定价表——只要查出对应价格的隐含波动率，所有人就能站在同一把尺子上报价。现代每年数百万亿美元名义规模的全球衍生品市场，正是由这 5 个旋钮撬动起来的。
          </p>
        </CalloutBox>

        <CalloutBox kind="boundary" title="牢记这台机器的四道出厂封条（离开就会漏水）">
          <p>
            Merton 在 1971 年原稿第 53、75 页写得极克制：BSM 绝不是物理定律，它严格依赖<strong>四大理想前提</strong>——① 未来波动率 <code>σ</code> 是已知常数；② 交易员能零摩擦连续对冲；③ 股价连续变动绝不隔夜跳空；④ 借贷无限制无成本。后面第 7、9、10 课我们会亲手用极端行情把这四道封条一一撕开验证！
          </p>
        </CalloutBox>
      </section>
    </>
  ),
  rigorousBasis: [
    {
      title: 'Black-Scholes-Merton 偏微分方程与含股息欧式闭式解',
      kind: '数学定理/算法定义',
      formula:
        'PDE: ∂V/∂t + (1/2)σ²S²·(∂²V/∂S²) + (r − q)S·(∂V/∂S) − rV = 0\nC = S·e^(−qT)·N(d_1) − K·e^(−rT)·N(d_2)\nP = K·e^(−rT)·N(−d_2) − S·e^(−qT)·N(−d_1)\nd_1 = [ln(S/K) + (r − q + σ²/2)T] / (σ√T),   d_2 = d_1 − σ√T',
      summary:
        '若标的资产价格 S_t 服从连续几何布朗运动且可无摩擦连续动态复制，期权价格必须满足 BSM 偏微分方程。由此解得的闭式公式彻底消除了标的真实漂移率 α/μ，仅保留可观测参数与波动率 σ。',
      assumptions: '恒定无风险利率 r、恒定连续股息率 q、恒定已知波动率 σ、连续对数正态路径无跳跃、连续无成本自由再平衡。',
      boundaries:
        '仅精确适用于欧式香草期权；若标的波动率随时间/价格随机跳变，或存在隔夜跳空与宽买卖价差，单一常数 σ 的 BSM 价格与实际市价将产生系统性偏差（表现为波动率微笑与偏斜）。',
      citations: ['[Doc01-MIT-BS, p.10-12]', '[Doc02-Merton71, p.49-77]', '[Doc03-CRR79, p.23-26]'],
    },
    {
      title: '从 CRR 离散极限到 Girsanov 测度改写的数学桥梁',
      kind: '数学定理/算法定义',
      formula:
        'lim_(N→∞) E^(P_RN)[e^(−rT)·Payoff(S_T)] = V_BSM\n在风险中性测度下: ln(S_T/S_0) ~ Normal( (r − q − σ²/2)T,  σ²T )',
      summary:
        'Cox-Ross-Rubinstein (1979) 脚注 11 揭示了真实世界与风险中性世界的关键数学联系：当步长切分趋近无穷时，真实概率与风险中性概率下的对数收益率方差同为 σ²T，唯独均值漂移从 (μ − q − σ²/2)T 被替换为 (r − q − σ²/2)T。',
      assumptions: '中心极限定理成立的有限二阶矩连续扩散过程。',
      boundaries:
        '若真实资产价格受无穷方差稳定分布或泊松大跳跃主导（Merton 脚注 24），连续时间局部无风险对冲不再成立。',
      citations: ['[Doc03-CRR79, p.25-26]', '[Doc02-Merton71, p.111-113]'],
    },
  ],
  quizzes: [
    {
      id: 'q1-missing-mu',
      prompt:
        '在 Black-Scholes-Merton 定价公式里，输入参数包含了现价 S、行权价 K、剩余期限 T、波动率 σ 和无风险利率 r。为什么大家公认“某股票未来一年平均能涨 30%（高预期收益 μ）”，公式里却根本没有 μ 这个字母？',
      options: [
        '因为公式写漏了，实盘中必须人工把 r 改成 μ = 30% 再算一次',
        '因为 BSM 假设能用股票和债券动态对冲复制期权，任何股票自身的预期涨幅 μ 都已经被当前现价 S_0 吸收并在对冲中被完全抵消',
        '因为所有股票在真实世界里的平均收益率其实都恰好等于无风险利率',
        '因为股票涨跌 30% 只影响 Put 价格，不影响 Call 价格',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '绝对不能把公式里的 r 替换成 μ！否则直接破坏无套利复制条件，算出错误价格。',
        2: '股票在真实世界有股权风险溢价（通常高于 r），只是期权相对股票的“相对定价”把 μ 消除了。',
        3: 'μ 在 Call 和 Put 的定价公式里都被同时消掉了。',
      },
      intuitionExplanation:
        '就像如果一只大牛股真有高预期收益，它已经被包含在今天的股票现价 S_0 里了；复制组合只需要用现在的股票去对冲期权，股票涨跌方向本身由股票对冲盘扛走，期权定价只关心“波动有多剧烈（σ）”和“资金利息成本（r）”。',
    },
    {
      id: 'q2-vol-both-up',
      prompt:
        '市场突然宣布一家生物科技公司下周公布核心临床试验结果，虽然没人知道结果是好是坏，但市场一致认为“股价要么暴涨 40% 要么腰斩 40%”（波动率 σ 翻倍）。同一行权价的 Call 和 Put 价格会怎么变？',
      options: [
        'Call 涨价，Put 跌价，因为波动率上升利好看涨期权',
        'Call 和 Put 的价格会同时大幅上涨，因为双方买方都享受“亏损封顶 + 极值爆发”的凸性好处',
        'Call 和 Put 价格都不变，因为均值期望还是 0%',
        '只有处于实值的期权会涨价，虚值期权会跌价',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '方向不确定时，暴跌的概率和暴涨的概率同时放大，Put 一样极度值钱！',
        2: '股票均值不变不代表期权均值不变！由于向下亏损有 0 地板托底，对称拉宽分布必定抬高截断后的期望收益。',
        3: '恰恰相反，对极端大波动最敏感、涨幅百分比最夸张的往往是平值附近与轻度虚值期权。',
      },
      intuitionExplanation:
        '买股票怕波动大，是因为暴跌会等比例亏钱；但买 Call 和买 Put 都有“最坏只亏权利金”的保护伞！波动率 σ 越大，意味着撞中超级大单边的几率越大，不管方向向哪边走，买方权利的价值都会水涨船高。',
    },
    {
      id: 'q3-time-convergence',
      prompt:
        '你观察模拟器的“播放时间收敛”动画时，发现一只平值 Call（S = K = $100, σ = 25%, r = 5%）在剩余 180 天时卖 $8.20，到 60 天时还值 $4.45，可最后几天几乎是断崖式跌向 $0。决定期权时间价值衰减的数学速率大致服从什么规律？',
      options: [
        '每天按完全相等的固定金额（如每天固定跌 $0.04）匀速流逝',
        '大致与剩余时间的平方根 √T 成正比，导致最后 30 天（尤其是最后 7 天）平值时间价值加速俯冲归零',
        '越临近到期衰减越慢，最后一周几乎停止不动',
        '只有节假日和周末才衰减，工作日不衰减',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '这是线性误区！如果每天均匀掉 $0.04，180 天期权的纯时间价值就不会随 √T 缩放而是线性放大了。',
        2: '刚好反了！远期期权时间价值流失缓慢，临近到期的平值期权才是时间腐烂最凶猛的区段。',
        3: '时间价值反映的是真实不确定性的剩余时长，每个交易日（及事件窗口）都在消耗。',
      },
      intuitionExplanation:
        '随机游走走出的标准差（波幅宽度）正比于 √T，所以平值期权的时间价值大致也正比于 √T！以模拟器的 $8.20（180 天）降到 $4.45（60 天）为例，前 120 天只蒸发了不到一半，而最后从 10 天走到 0 天却要蒸发掉全部剩余时间价值，形成著名的最后冲刺俯冲曲线。',
    },
    {
      id: 'q4-rate-effect',
      prompt:
        '当央行突然加息，无风险利率 r 从 1% 升到 6%（其余参数与股价 S 不变）。仅从 BSM 现金流折现角度看，长期欧式 Call 和欧式 Put 的理论价格分别受什么方向的影响？',
      options: [
        'Call 价格上升（Rho > 0），Put 价格下降（Rho < 0）',
        'Call 和 Put 价格同时下降，因为加息压低所有资产现值',
        'Call 价格下降，Put 价格上升',
        '无风险利率只影响债券，对期权价格影响严格为 0',
      ],
      correctIndex: 0,
      optionFeedback: {
        1: '期权行权价 K 是你未来掏出（买 Call）或未来收回（买 Put）的钱！加息对“未来掏钱方”有利，对“未来收钱方”不利。',
        2: '弄反了收付款方向：买 Call 是未来按 K 付钱买股，推迟付款赚利息对 Call 是利好。',
        3: 'Put-Call Parity 公式 C − P = S − K·e^(-rT) 直接写着利率 r 的位置，对长期限期权影响尤为明显。',
      },
      intuitionExplanation:
        '换个生活视角秒懂：买 Call 相当于“先锁死价格 K，把本来买股票的 $K 现金留在银行吃高利息，到期再付”；加息让你留存现金赚的利息更多，所以 Call 更值钱（Rho > 0）。买 Put 则是“先签好卖价 K，但得等到到期才拿到 $K 现金”，加息让晚拿到的钱贬值，所以 Put 变便宜（Rho < 0）。',
    },
  ],
};
