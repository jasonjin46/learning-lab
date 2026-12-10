import type { LessonDefinition } from '../../../shell/types';
import { CalloutBox } from '../../../shell/ui/CalloutBox';
import { Sim09MultiArmedBandit } from '../components/Sim09MultiArmedBandit';

export const lesson09: LessonDefinition = {
  id: 'lesson-09-multi-armed-bandit',
  number: 9,
  shortTitle: '探索 vs 利用 / 多臂老虎机',
  title: '第 9 课：多臂老虎机与“探索–利用”困境——为什么见好就收反而输得最惨？',
  tagline:
    '新餐厅吃一顿觉得还行就一辈子不再换馆子，还是留出预算大胆试错？用 UCB1 与汤普森采样，把人生试错成本压到最低。',
  estimatedMinutes: 16,
  coreTakeaway:
    '在边试错边赚钱的序贯决策中，“纯贪心”（只选目前看起来最好的臂）一旦早期碰巧在劣臂赢了一局就会永久锁死，蒙受随时间线性爆炸的 Θ(n) 遗憾。UCB1 给“拉得少的臂”发不确定性红利，Thompson Sampling 按后验最优概率随机抽样——两者都能把累积遗憾压缩到极其优雅的对数级 O(ln n)。',
  renderBody: () => (
    <>
      <section className="lesson-section">
        <h2>1. 从 1933 年临床试验到点外卖：人生无处不在的“探索 vs 利用”</h2>
        <p>
          1933 年，医学统计学家威廉·汤普森（William R. Thompson）面对一个揪心的伦理难题：两款实验新药同时给病人试用，你既想多搜集数据弄清哪种药真正更有效（<strong>探索 Exploration</strong>），又不忍心继续给大批病人用可能较差的药（<strong>利用 Exploitation</strong>）。
        </p>
        <p>
          这就是著名的<strong>多臂老虎机问题（Multi-Armed Bandit）</strong>：你站在 4 台不知道真实中奖率的老虎机前，每次拉动都会立刻看到“掉金币（+1）”或“空空如也（0）”，你的目标是在有限轮数内赚到最多金币。
        </p>

        <CalloutBox kind="pitfall" title="“Play-the-Best-Machine”纯贪心锁死陷阱（Grinstead & Snell 经典模拟）">
          <p>
            每轮没选到最赚钱那台机器而白白少赚的差额，就叫单轮<strong>遗憾（Regret）</strong>；一路攒下来的总少赚金额就是<strong>累积遗憾</strong>。
          </p>
          <p>
            新手最爱想一个看似聪明的策略：“每台先拉 1 次，哪个先中奖就死磕哪台！”（即 <code>ε = 0</code> 纯贪心）。
          </p>
          <p>
            结果悲剧发生了：哪怕 1 号劣质机器真实胜率只有 <strong>20%</strong>，只要它在第 1 轮碰巧吐了 1 枚金币，纯贪心就会以为它是真命天子，<strong>接下来 400 轮再也不去碰胜率高达 85% 的 4 号黄金机器</strong>！每轮白亏 0.65 枚金币，累积遗憾随轮数直线爆表。
          </p>
        </CalloutBox>
      </section>

      <section className="lesson-section">
        <h2>2. 动手实验：四臂老虎机摸底 + 三大算法累积遗憾赛跑</h2>
        <p>
          先自己在 A 区拉 20 次老虎机体会“未知胜率下的试错纠结”，再在顶部切换三套经典算法和纯贪心（红色虚线）同场竞速：
        </p>
        <ol>
          <li>
            <strong>手玩摸底（≥ 20 轮）：</strong>注意 A 臂第一下就会给你甜头，别轻易上当，试着自己找出哪条臂才是隐藏的 85% 金矿（或点「轮流试拉 5 轮」加速）！
          </li>
          <li>
            <strong>算法赛跑：</strong>切换顶部「UCB1 乐观派」或「Thompson Sampling」点击「跑满 400 轮」，对比它们与纯贪心红线之间惊人的鸿沟。
          </li>
        </ol>

        <Sim09MultiArmedBandit />
      </section>

      <section className="lesson-section">
        <h2>3. 三大破局武器：固定试错、乐观红利与贝叶斯采样</h2>
        <p>
          怎么既不错过真正的好机器，又不把太多钱浪费在烂机器上？统计学与机器学习交出了三份风格迥异的答卷：
        </p>

        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>算法策略</th>
                <th>白话核心口诀</th>
                <th>数学/直觉亮点</th>
                <th>核心短板与适用边界</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>ε-贪心（ε-Greedy）</strong></td>
                <td>94% 选当前老大，6% 闭眼随机抽一台试试</td>
                <td>极简好写，彻底打破 0% 探索锁死</td>
                <td>即使到第 10,000 轮仍盲目花 ε 预算乱试烂臂，遗憾像滚雪球一样直线往上涨（除非让 ε 随时间衰减）</td>
              </tr>
              <tr>
                <td><strong>UCB1（乐观置信上界）</strong></td>
                <td>按“目前均分 + 未探索不确定性红利”总分选老大</td>
                <td>越少被拉的臂红利越大；前期试错后迅速收手，往后几乎不再多亏钱（数学上叫“对数级”增长）</td>
                <td>确定性策略一旦碰上会窥探历史的黑客对手（非平稳对抗环境）会惨遭针对崩溃</td>
              </tr>
              <tr>
                <td><strong>Thompson Sampling</strong></td>
                <td>给每台机器建一个 Beta 后验分布，每轮从各分布各抽一签，谁签大拉谁</td>
                <td><strong>拉某条臂的概率 = 它是真老大的后验概率！</strong>架通贝叶斯与频率两大学派</td>
                <td>无需手动调置信宽度常数 <code>c</code>，实证表现常比 UCB1 更顺滑，但若环境会故意对抗仍需随机防御</td>
              </tr>
            </tbody>
          </table>
        </div>

        <CalloutBox kind="case" title="真实应用案例：从临床自适应试验到网页 A/B/n 实时分流">
          <p>
            <strong>现代互联网推荐与广告（Bubeck &amp; Cesa-Bianchi 2012）：</strong>传统网页 A/B 测试必须硬着头皮把 50% 流量一直分给明显更差的旧版按钮直到试验结束，白白浪费巨大转化率（高累积遗憾）。
          </p>
          <p>
            改用 <strong>Thompson Sampling 或 UCB</strong> 动态分配流量后，系统一边快速把 80%+ 流量倾斜给胜出方案止损赚钱，一边保留少量探索流量防止误判，在百万次展示规模下把遗憾压缩到对数级。
          </p>
        </CalloutBox>
      </section>

      <section className="lesson-section">
        <h2>4. 进阶反直觉边界：省钱（累积遗憾）vs 精准选冠（纯探索）不可兼得！</h2>
        <CalloutBox kind="boundary" title="三条必须牢记的算法冲突边界（Bubeck &amp; Cesa-Bianchi 2012）">
          <p>
            <strong>边界 1（过程省钱 vs 期末挑准冠军的硬冲突）：</strong>如果你一心追求“过程中总赚钱最多”（尽早砍掉二三名流量），反而会因为亚军臂样本不足，导致期末挑错唯一冠军的风险下不来！
          </p>
          <p>
            因此，若目标只是在预算耗尽后挑出真冠军（如新药最终审批），必须改用<strong>逐轮淘汰赛（Successive Rejects）</strong>把前期预算均匀留给前几名充分比拼。
          </p>
          <p>
            <strong>边界 2（肥尾与对抗环境）：</strong>如果奖赏不是非赢即输（0/1），而是带着肥尾暴击（方差无穷大，只保住平均数有限），普通 UCB1 会被单次极端值带偏，须改用抗极值的稳健版（<strong>Robust-UCB</strong>）。
          </p>
          <p>
            如果对手还会故意反制你的规律，确定性 UCB1 会遭遇直线级惨败，必须改用随机出招的对抗算法（如 <strong>Exp3 / INF</strong>）。
          </p>
          <p>
            <strong>文献诚实声明：</strong>强化学习教材 Sutton &amp; Barto (2018) 未入库（已登记于「课程未入库文献清单」）；本课全部分析均源自完整通读的 Bubeck &amp; Cesa-Bianchi (2012) 专论、<em>Think Bayes 2e</em> 与 Grinstead &amp; Snell 教材。
          </p>
        </CalloutBox>
      </section>
    </>
  ),
  rigorousBasis: [
    {
      title: '遗憾（Regret）vs 伪遗憾（Pseudo-Regret）与 Lai-Robbins 信息论下界',
      kind: '数学定理/算法定义',
      formula:
        '伪遗憾 R̄_n = max_i E[Σ_{t=1}^n (μ_i − μ_{I_t})] ≤ 真实遗憾 R_n\nLai–Robbins 下界：lim inf_{n→∞} R_n / ln(n) ≥ Σ_{i: Δ_i > 0} Δ_i / kl(μ_i, μ*)',
      summary:
        '任何一致良好的随机老虎机算法都逃不过信息论的最低试错学费：必须对每个次优间隙 Δ_i > 0 的劣臂投入至少与 ln(n) / kl(μ_i, μ*) 成正比的试探次数，因此渐近最优累积遗憾只能做到对数级 O(ln n)，不可能消除到 O(1)。',
      assumptions:
        '各臂收益独立同分布（i.i.d.），属于满足正则条件的参数分布族（如伯努利或指数族）且均值有限。',
      boundaries:
        '在非盲自适应对抗（non-oblivious adversary）下，伪遗憾不再等价于真实期望遗憾 R_n；此时确定性策略将退化至线性遗憾 Θ(n)。',
      citations: ['[Doc07-Bubeck2012, p.5-13]', '[Doc02-GrinsteadSnell, p.178-180]'],
    },
    {
      title: 'UCB1 乐观上置信界与 Thompson Sampling 贝叶斯–频率双栖最优性',
      kind: '数学定理/算法定义',
      formula:
        'UCB1：I_t = argmax_i [ μ̂_{i, T_i(t−1)} + c · √(ln(t) / T_i(t−1)) ]   ⇒  R̄_n ≤ O(Σ (ln n) / Δ_i)\nThompson Sampling：抽样 θ_i ~ Beta(α_0 + S_i, β_0 + F_i)，选 argmax_i θ_i',
      summary:
        'Auer et al. (2002) 的 UCB1 通过给探索不足的臂加上与 √(ln t / N_i) 成正比的乐观置信半径实现间隙相关的对数最优遗憾（MOSS 进一步将最坏情形压缩至 Θ(√(nK))）。Thompson Sampling 作为贝叶斯后验随机匹配策略，在 Think Bayes 中用于离散/Beta 序贯决策，并在 Bubeck & Cesa-Bianchi 中同样获证达到对数级频率遗憾界。',
      assumptions:
        '奖励有界于 [0,1]（或次高斯轻尾）且分布平稳不随时间对抗性漂移。',
      boundaries:
        'Bubeck & Cesa-Bianchi (§2.5) 特别警告：包括 UCB 在内的多项式探索策略在有限步下存在“多项式厚尾”风险（极小概率仍可能浪费大量次数在坏臂）；遇重尾分布（仅 1+ε 矩）须改用 Robust-UCB，遇自适应对手须改用 Exp3 / Exp3.P / INF。',
      citations: ['[Doc07-Bubeck2012, p.14-31, p.33-47]', '[Doc01-ThinkBayes2, Ch.10 L10000-L10400]'],
    },
    {
      title: '累积遗憾 vs 纯探索（Simple Regret）不可兼得冲突定理',
      kind: '数学定理/算法定义',
      formula:
        '若算法累积伪遗憾上界为 R̄_n，则推荐最佳臂的简单遗憾满足下界：r_n ≥ exp(−C · R̄_n)\n(若 R̄_n = O(ln n)，则 r_n 仅以多项式 O(n^{−c}) 慢速衰减；Successive Rejects 可达指数衰减)',
      summary:
        '最大化过程总收益（低累积遗憾）与在结束时以最高置信度识别唯一冠军臂（低简单遗憾，Best Arm Identification）是一对根本冲突的双目标：把大部分预算集中给领先臂会造成次优臂样本不足，反而拉高最终误判冠军的风险。',
      assumptions:
        '固定预算 n 轮有限臂随机探索设定，评估指标分别为 Σ(μ* − μ_{I_t}) 与终局推荐差距 μ* − μ_{J_n}。',
      boundaries:
        '在真实产品 A/B 测试中必须先拍板目标：线上实时变现选 UCB / Thompson Sampling，离线最终定版选型（如新药审批或长期 UI 架构定案）则必须切换为 Successive Rejects 等纯探索预算分配器。',
      citations: ['[Doc07-Bubeck2012, p.110-120]'],
    },
  ],
  quizzes: [
    {
      id: 'q1-pure-greedy-trap',
      prompt:
        '某团队上线了 4 个新广告文案做在线投放，决定采用“纯贪心策略（ε=0）”：每个文案先展示 1 次，之后永远只把全部流量给目前点击率最高的那 1 个。为什么这在实战中极其危险？',
      options: [
        '如果真正最差的文案第 1 次展示碰巧被手滑点了一次（100% 点击率），而真正最好的文案第 1 次恰好没被点（0%），系统就会永久锁死在最差文案上再也不探索其他选项',
        '因为纯贪心算法需要消耗无穷大的内存计算 Beta 分布积分',
        '因为只要多拉几次，最差文案的真实点击率会自动上升到和最好文案一样高',
        '因为纯贪心策略属于对抗环境算法，只能用于 100 万个臂以上',
      ],
      correctIndex: 0,
      optionFeedback: {
        1: '纯贪心连均值都只做最简单的除法，问题完全不在算力，而在于零探索导致“早期随机噪声锁死”！',
        2: '在静态随机老虎机里各臂真实胜率不会自动改善，错选了劣臂就会一直按劣臂的真实低均值白白亏钱。',
        3: '纯贪心恰恰是对非平稳/对抗环境也最脆弱的策略之一。',
      },
      intuitionExplanation:
        '小样本充满剧烈运气噪声：胜率 20% 的烂臂完全有五分之一的概率在第 1 轮就中奖。没有任何探索机制的纯贪心一旦被这第一次假象骗到，就会把另外三条臂判处“永久死刑”，蒙受随时间线性放大的 Θ(n) 遗憾！',
    },
    {
      id: 'q2-ucb-bonus-intuition',
      prompt:
        'UCB1 算法每次做选择时，用“历史平均分 + c · √(ln t / N_i)”来给每条臂打分。后面那项“√(ln t / N_i)”到底代表什么直觉含义？',
      options: [
        '对已经被拉了很多次的臂发一笔忠诚度奖金',
        '“不确定性乐观红利”：某条臂被探索得越少（N_i 越小），我们对它的不确定性就越大，给它一个乐观上界加分，逼算法偶尔回去查验“它会不会其实是个隐藏宝藏”',
        '纯属随机掷骰子的噪声，和拉臂次数 N_i 没有任何关系',
        '用来把已经确定很差的臂的分数强行抬高到和最优臂完全永久相等',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '恰恰相反！分母是 N_i，拉得越多的臂这项红利越缩水，拉得越少的臂红利越大。',
        2: 'UCB1 是完全确定性的算法，没有任何随机掷骰子，完全靠分母 N_i 缩水速度驱动探索。',
        3: '随着总轮数 t 增长，坏臂只要被偶尔抽查几次发现均值确实低，虽然 ln t 慢慢涨，但依然敌不过均值的巨大差距，只会被以对数频率抽查。',
      },
      intuitionExplanation:
        '这就是“面对不确定性保持乐观（Optimism in the Face of Uncertainty）”：你对老朋友知根知底（N_i 很大，红利很小），对几乎没试过的新面孔还摸不清上限（N_i 很小，红利巨大）。只要它没被彻底证伪，UCB1 就愿意再给它一次机会。',
    },
    {
      id: 'q3-thompson-sampling-bridge',
      prompt:
        '为什么说 Thompson Sampling（汤普森采样）是架通“贝叶斯派”和“频率派”的奇迹桥梁？它的核心动作是什么？',
      options: [
        '它完全丢掉历史数据，每轮闭眼均匀随机选一条臂',
        '它先在每轮把所有臂的后验均值算出来直接选最大的（完全不抽样）',
        '它为每条臂维护后验分布（如 Beta 分布），每轮从各臂当前后验随机抽一个样本并选最大者——这天然等价于按“该臂是真最优臂的后验概率”精准分配探索预算',
        '它要求必须知道对手下回合的所有秘密策略才能运行',
      ],
      correctIndex: 2,
      optionFeedback: {
        0: '均匀随机乱选（ε=1）无法收敛，白白浪费大量收益。',
        1: '不抽样直接选后验均值最大者就退化成了贪心法，同样可能陷入早期探索不足陷阱。',
        3: 'Thompson Sampling 完全无需预知未来或任何对手秘密，仅靠实时观测反馈更新 Beta 后验即可。',
      },
      intuitionExplanation:
        '如果某条臂目前胜率高但样本少，它的 Beta 分布就像一座又高又宽的山坡，随机抽样时经常能抽出 0.9 以上的超高值，自动获得探索机会；一旦某条劣臂被拉了 50 次确认胜率仅 20%，它的山峰变得又矮又窄，抽到全场的概率自动跌到接近 0！',
    },
    {
      id: 'q4-cumulative-vs-pure-exploration',
      prompt:
        '一家药企只有 1,000 名志愿者的有限临床预算，最终目标是在试验彻底结束后向药监局提交唯一一款“真实疗效最好”的药（错选冠军的代价极其惨重），而不太在乎这 1,000 人期间的累计试错波动。它应该直接套用追求低累积遗憾的 UCB1 吗？',
      options: [
        '应该，因为累积遗憾最小永远等价于最终选冠准确率最高',
        '不应该！Bubeck & Cesa-Bianchi 证明累积遗憾 R̄_n 与简单遗憾 r_n 存在指数级冲突下界 r_n ≥ exp(-C·R̄_n)；纯探索定冠场景应改用 Successive Rejects 等均匀淘汰策略给亚军臂留足验证样本',
        '应该改用 ε = 0 纯贪心，因为这样第一名最快锁定',
        '应该用只看 1 个样本的 One-point 反馈算法',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '这是最常见的实战误区！为了省过程中金币（低累积遗憾），UCB1 会极早把疑似亚军的臂打入冷宫，导致冠亚军之间的统计检验置信度不够高！',
        2: '纯贪心不仅过程中亏钱，选冠错判率更是灾难级！',
        3: 'One-point 梯度反馈适用于另一类连续调参问题，和离散纯探索定冠是完全不同的问题。',
      },
      intuitionExplanation:
        '边赚钱边试错（Online Regret）和闭关挑唯一武林盟主（Best Arm Identification）是两套截然不同的赛制！前者怕在二三名身上花钱，后者恰恰需要把第一名和第二名拉到擂台上多打几百回合才敢拍板谁是真冠军。',
    },
  ],
};
