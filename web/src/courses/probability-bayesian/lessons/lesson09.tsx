import type { LessonDefinition } from '../../../shell/types';
import { CalloutBox } from '../../../shell/ui/CalloutBox';
import { Sim09MultiArmedBandit } from '../components/Sim09MultiArmedBandit';

export const lesson09: LessonDefinition = {
  id: 'lesson-09-multi-armed-bandit',
  number: 9,
  shortTitle: '探索 vs 利用 / 多臂老虎机',
  title: '第 9 课：多臂老虎机与“探索–利用”困境——序贯决策如何压低试错遗憾？',
  tagline:
    '过早锁定当前最优选项会错过隐藏高回报，过度试错又会白白浪费预算；UCB1 与汤普森采样将试错代价压缩至对数级。',
  estimatedMinutes: 16,
  coreTakeaway:
    '在边探索边收获的序贯决策中，纯贪心策略易因早期随机中奖而永久锁死在劣臂上，产生线性增长的 Θ(n) 遗憾。UCB1 借助乐观置信上界、Thompson Sampling 借助后验抽样，均可将累积遗憾压低至信息论最优的对数级 O(ln n)。',
  visualMode: 'interactive',
  renderBody: () => (
    <>
      <section className="lesson-section">
        <h2>1. 从 1933 年临床试验到多臂老虎机：探索与利用的根本冲突</h2>
        <p>
          1933 年，统计学家威廉·汤普森（William R. Thompson）提出了一道经典的临床伦理难题：当两款疗效未知的新药同时试验时，医生既需要继续分配样本以辨明优劣（<strong>探索 Exploration</strong>），又希望尽快让更多患者用上当前表现更佳的方案（<strong>利用 Exploitation</strong>）。
        </p>
        <p>
          该结构抽象为<strong>多臂老虎机（Multi-Armed Bandit）</strong>：面对 4 台未知中奖率的机器，每次拉动返回奖励 <code>1</code> 或 <code>0</code>，目标是在有限轮数内最大化总收益。
        </p>

        <CalloutBox kind="pitfall" title="纯贪心（ε = 0）锁死陷阱与线性累积遗憾">
          <p>
            每轮未选到真实最优臂而损失的期望差额称为单轮<strong>遗憾（Regret）</strong>，多轮之和即<strong>累积遗憾</strong>。
          </p>
          <p>
            若采用纯贪心策略（各臂试一次后永远只拉目前均分最高者），一旦真实胜率仅 <strong>20%</strong> 的劣臂在首轮碰巧中奖，算法便会永久停止探索，在余下 400 轮中彻底错过胜率 <strong>85%</strong> 的最优臂，每轮固定损失 0.65，累积遗憾呈线性 <code>Θ(n)</code> 增长。
          </p>
        </CalloutBox>
      </section>

      <section className="lesson-section">
        <h2>2. 互动模拟：四臂摸底与三大序贯算法累积遗憾竞速</h2>
        <p>
          先手动试拉四条未知胜率的老虎机，再让 ε-贪心、UCB1 与汤普森采样同场运行 400 轮对比累积遗憾。
        </p>

        <Sim09MultiArmedBandit />
      </section>

      <section className="lesson-section">
        <h2>3. 三类经典算法对比与在线自适应分流</h2>
        <p>
          如何在避免错失最优臂与减少劣臂浪费之间取得平衡？统计与机器学习给出了三类代表性方案：
        </p>

        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>算法策略</th>
                <th>核心决策规则</th>
                <th>机制优势</th>
                <th>短板与适用边界</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>ε-贪心</strong></td>
                <td>以 <code>1−ε</code> 选当前均分最高臂，以 <code>ε</code> 随机探索</td>
                <td>实现简洁，打破纯贪心锁死</td>
                <td>固定 ε 在后期仍持续浪费预算在劣臂上，遗憾呈线性增长</td>
              </tr>
              <tr>
                <td><strong>UCB1</strong></td>
                <td>选 <code>μ̂_i + c·√(ln t / N_i)</code> 最大臂</td>
                <td>样本越少不确定性红利越大，实现信息论最优的对数级 <code>O(ln n)</code> 遗憾</td>
                <td>确定性规则在非平稳对抗环境下易被对手针对利用</td>
              </tr>
              <tr>
                <td><strong>Thompson Sampling</strong></td>
                <td>从各臂 Beta 后验各抽一样本，选最大者</td>
                <td>拉某臂的概率严格等于其为真最优臂的后验概率，免调常数 <code>c</code></td>
                <td>面对自适应对抗对手仍须切换专门对抗策略</td>
              </tr>
            </tbody>
          </table>
        </div>

        <CalloutBox kind="case" title="真实应用：在线 A/B/n 实验的动态流量分配">
          <p>
            传统互联网 A/B 测试须在全周期内固定将 50% 流量分配给表现落后的方案直至实验结束，造成显著转化损失。
          </p>
          <p>
            改用 <strong>Thompson Sampling</strong> 或 <strong>UCB</strong> 后，系统在持续收集数据的同时迅速将 80% 以上流量倾斜给领先版本，并保留动态探索比例防止误判，在百万级曝光下将遗憾压低至对数级。
          </p>
        </CalloutBox>
      </section>

      <section className="lesson-section">
        <h2>4. 算法边界：累积遗憾与纯探索定冠的不可兼得</h2>
        <CalloutBox kind="boundary" title="Bubeck & Cesa-Bianchi (2012) 算法边界与文献声明">
          <p>
            <strong>过程收益与期末选冠存在硬冲突：</strong>追求最低累积遗憾的算法会过早削减亚军臂的样本量，反而拉高期末挑错唯一冠军的简单遗憾（下界满足 <code>r_n ≥ exp(−C·R̄_n)</code>）。若目标仅是在预算用尽后选出唯一最优方案（如新药终审），须改用<strong>逐轮淘汰（Successive Rejects）</strong>算法。
          </p>
          <p>
            <strong>重尾与对抗环境切换：</strong>奖励仅具 <code>1+ε</code> 阶有限矩（方差发散）时须换用 <strong>Robust-UCB</strong>；面对会反制策略的自适应对手时，确定性 UCB1 会退化至线性遗憾，须改用随机化的 <strong>Exp3 / INF</strong> 算法。
          </p>
          <p>
            <strong>来源诚实声明：</strong>Sutton &amp; Barto (2018) 教材未入库（已登记于 <code>MISSING_SOURCES.md</code>）；本课全部定理均源自完整通读的 Bubeck &amp; Cesa-Bianchi (2012) 专论、<em>Think Bayes 2e</em> 与 Grinstead &amp; Snell 教材。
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
        '奖励有界于 [0,1]（或次高斯轻尾）且分布平稳不随时间对抗性漂移；[0,1] 有界奖励下渐近 O(ln n) 遗憾上界理论要求探索系数 c > 1（Auer et al. 2002 标准取 c = √2 ≈ 1.41；有限步内适度调小 c 属经验折中）。',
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
        '投放 4 个新广告文案时若采用纯贪心策略（ε = 0）——各展示 1 次后永远只投给当前点击率最高者，为何在实战中风险极高？',
      options: [
        '若最差文案首次展示碰巧被点击（100%），而最优文案首次恰好未中（0%），系统便会永久锁死在最差文案上并停止探索',
        '纯贪心算法需要消耗无穷内存计算 Beta 积分',
        '最差文案的真实点击率会随曝光增加自动追平最优文案',
        '纯贪心仅适用于百万臂以上的对抗场景',
      ],
      correctIndex: 0,
      optionFeedback: {
        1: '纯贪心算术开销极低，真正隐患在于零探索引发的早期噪声锁死。',
        2: '在平稳随机环境中各臂真实转化率不变，错锁劣臂会持续产生线性损失。',
        3: '纯贪心在非平稳与对抗环境下同样极为脆弱。',
      },
      intuitionExplanation:
        '小样本受随机波动主导：真实点击率较低的劣臂仍有不小概率首轮命中；缺乏探索机制的纯贪心会永久放弃其他臂，招致 Θ(n) 线性遗憾。',
    },
    {
      id: 'q2-ucb-bonus-intuition',
      prompt:
        'UCB1 算法按“历史均值 + c · √(ln t / N_i)”为各臂打分。附加项“√(ln t / N_i)”的直觉含义是什么？',
      options: [
        '给予高频调用臂的忠诚度加分',
        '不确定性置信红利：被探索越少（N_i 越小）的臂上限不确定性越大，因而获得更高加分，促使算法适时回访检验',
        '与拉臂次数 N_i 无关的纯随机噪声',
        '把已证实低效的臂的分数永久抬高至与最优臂相等',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '方向相反：分母为 N_i，拉动越多的臂置信半径越窄，红利越小。',
        2: 'UCB1 是确定性策略，完全依据分母 N_i 与总轮数 t 的对数驱动探索。',
        3: '劣臂被抽查确认低均值后，ln t 增长缓慢，难以长期抵消均值差距，仅以对数频率被偶发复检。',
      },
      intuitionExplanation:
        '“面对不确定性保持乐观”原则让样本稀疏的臂获得较高置信上界，直到充分验证其真实均值低于最优臂为止。',
    },
    {
      id: 'q3-thompson-sampling-bridge',
      prompt:
        'Thompson Sampling（汤普森采样）为何能同时兼顾贝叶斯推断与频率派最优遗憾界？其核心机制是什么？',
      options: [
        '舍弃历史记录，每轮均匀随机选臂',
        '每轮直接选择后验均值最高的臂，不引入随机抽样',
        '为各臂维护后验分布（如 Beta 分布），每轮独立抽样并选择样本最大者——天然按“各臂成为最优的后验概率”分配探索预算',
        '要求提前获知对手下回合策略才能运行',
      ],
      correctIndex: 2,
      optionFeedback: {
        0: '均匀随机（ε = 1）无法收拢至最优臂，造成持续线性遗憾。',
        1: '直接取后验均值最大者会退化为贪心策略，存在探索不足风险。',
        3: 'Thompson Sampling 无需预知未来，仅依赖实时观测更新后验参数。',
      },
      intuitionExplanation:
        '样本稀疏的臂后验分布较宽，随机抽样容易产生高值而自动获得探索机会；劣臂在大量失败观测后分布收窄下移，被抽中的概率随之趋近于零。',
    },
    {
      id: 'q4-cumulative-vs-pure-exploration',
      prompt:
        '某药企仅具 1,000 名志愿者预算，核心目标是在试验结束后以最高置信度选出唯一最佳新药（过程收益次要）。此时是否应直接套用最小化累积遗憾的 UCB1？',
      options: [
        '应该，最低累积遗憾等价于最高期末选冠准确率',
        '不应直接套用：累积遗憾 R̄_n 与期末简单遗憾 r_n 存在指数冲突下界 r_n ≥ exp(−C·R̄_n)，纯探索定冠应改用 Successive Rejects 为亚军臂留足验证样本',
        '应改用 ε = 0 纯贪心以最快锁定冠军',
        '应改用单点梯度反馈算法',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '为压低过程累积遗憾，UCB1 会过早削减次优臂流量，导致冠亚军间的统计把握度不足。',
        2: '纯贪心在过程收益与期末选冠准确率两项上均表现糟糕。',
        3: '单点反馈适用于连续优化问题，与离散最佳臂识别目标不同。',
      },
      intuitionExplanation:
        '线上边探索边变现与离线期末选冠属于两类互斥目标：后者需要把充分样本留给前几名候选方案以降低误判风险。',
    },
  ],
};
