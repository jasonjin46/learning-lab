import type { LessonDefinition } from '../../../shell/types';
import { CalloutBox } from '../../../shell/ui/CalloutBox';
import { Sim03MontyHall } from '../components/Sim03MontyHall';

export const lesson03: LessonDefinition = {
  id: 'lesson-03-monty-hall',
  number: 3,
  shortTitle: '蒙提霍尔与条件概率',
  title: '第 3 课：条件概率与蒙提霍尔问题——信息如何产生决定后验概率',
  tagline:
    '同一幅剩余两扇门的舞台画面，胜率既可能是 2/3、也可能是 4/7 或 1/2——决定答案的不是门本身，而是主持人的开门协议。',
  estimatedMinutes: 15,
  coreTakeaway:
    '未写明信息生成协议的条件概率问题在数学上欠定。经典蒙提霍尔问题中，知情主持人刻意避开跑车，将另两扇门合计 2/3 的概率浓缩至余下的一扇门；若换成健忘随机开门，换门胜率随即回到 1/2。',
  visualMode: 'interactive',
  renderBody: () => (
    <>
      <section className="lesson-section">
        <h2>1. 1990 年《Parade》专栏争议与 N 门放大直觉</h2>
        <p>
          1990 年 9 月，专栏作家 Marilyn vos Savant 在《Parade》杂志回答了著名的三门游戏题：舞台上 3 扇门后藏着 1 辆跑车与 2 只山羊。你先选定 <code>1</code> 号门，<strong>知情的主持人</strong>随后打开 <code>3</code> 号门露出山羊，并询问你是否换到 <code>2</code> 号门。
        </p>
        <p>
          她给出明确结论：换门赢车概率为 <code>2/3</code>，坚持原门仅 <code>1/3</code>。答案刊出后，杂志社收到逾 <strong><code>10,000</code> 封反对来信</strong>，其中包括近 <strong><code>1,000</code> 位博士与高校学者</strong>——他们均认为仅剩两门时概率必然对等（<code>50/50</code>）。
        </p>

        <CalloutBox kind="intuition" title="扩大规模检验：把 3 扇门放大到 100 扇门">
          <p>
            三门容易触发“剩余两门视觉对称”的错觉。若舞台上共有 <strong><code>100</code> 扇门</strong>：你任选 <code>1</code> 号门猜中跑车的概率仅 <strong><code>1%</code></strong>，其余 <code>99</code> 扇门合计藏车概率高达 <strong><code>99%</code></strong>。
          </p>
          <p>
            随后知情主持人逐一打开其余 99 扇门中的 <strong><code>98</code> 扇山羊门</strong>，唯独绕开并留下 <code>73</code> 号门。由于主持人刻意避开了跑车，原本分散在 99 扇门里的 <strong><code>99%</code> 概率全部浓缩在了这 1 扇门背后</strong>。
          </p>
        </CalloutBox>
      </section>

      <section className="lesson-section">
        <h2>2. 互动模拟：N 门收敛验证与三种主持人协议对比</h2>
        <p>
          体验三门与 N 门大样本收敛，并切换全知、偏爱 3 号门与健忘随机三种协议，观察换门胜率如何变化。
        </p>

        <Sim03MontyHall />
      </section>

      <section className="lesson-section">
        <h2>3. 信息生成协议决定条件概率</h2>
        <p>
          Grinstead &amp; Snell 用概率树证明，仅看到“3 号门被打开且露出山羊”这一幕结果不足以确定概率，必须写明主持人<strong>依据何种规则</strong>做出这一动作：
        </p>

        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>主持人协议变体</th>
                <th>开门机制</th>
                <th>条件事件</th>
                <th>不换门胜率</th>
                <th>换门胜率</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>① 经典全知等概率</strong></td>
                <td>知情且避开车门；2、3 均为羊时各 1/2 开</td>
                <td>避开车打开 1 扇羊门</td>
                <td className="num">1/3 (33.3%)</td>
                <td className="num"><strong>2/3 (66.7%)</strong></td>
              </tr>
              <tr>
                <td><strong>② 偏爱开 3 号门</strong></td>
                <td>知情，但车在 1 时以 <code>3/4</code> 概率优先开 3 号</td>
                <td>选 1 且恰好开了 3 号门</td>
                <td className="num">3/7 (42.9%)</td>
                <td className="num"><strong>4/7 (57.1%)</strong></td>
              </tr>
              <tr>
                <td><strong>③ 健忘随机开门</strong></td>
                <td>忘记车的位置，在 2、3 号中随机盲开</td>
                <td>盲开恰好未露出跑车</td>
                <td className="num">1/2 (50.0%)</td>
                <td className="num"><strong>1/2 (50.0%)</strong></td>
              </tr>
            </tbody>
          </table>
        </div>

        <p>
          以偏爱开 3 号门协议为例，车在 2 号且主持人开 3 号的联合概率为 <code>(1/3)×1 = 4/12</code>，车在 1 号且开 3 号为 <code>(1/3)×(3/4) = 3/12</code>，因此观测到“开 3 号门”后，换门条件胜率由 <code>2/3</code> 降至 <code>4/7</code>。若遇到恶意主持人——仅在参赛者初选正确时才提议换门——换门胜率甚至会跌至 <code>0</code>。
        </p>

        <CalloutBox kind="pitfall" title="同源结构：两孩家庭悖论为何在 1/3 与 1/2 之间切换">
          <p>
            已知史密斯家有两个孩子，四种等概率性别组合为 <code>BB、BG、GB、GG</code>。情报的获取方式直接改变另一孩为男孩的概率：
          </p>
          <ul>
            <li>
              <strong>协议 A（全局筛选）：</strong>查户籍得知“至少有一名男孩”，仅排除 <code>GG</code>；余下三种组合里 <code>BB</code> 占 <strong><code>1/3</code></strong>。
            </li>
            <li>
              <strong>协议 B（随机偶遇）：</strong>街上偶遇他随机带出一孩且恰为男孩。因 <code>BG / GB</code> 家庭仅有一半概率带男孩出门，条件概率为 <code>(1/4) / (1/4 + 1/8 + 1/8) =</code> <strong><code>1/2</code></strong>。
            </li>
          </ul>
          <p>
            凡未说明信息来源与采样规则的条件概率题，在数学上均属欠定问题，不存在唯一答案。
          </p>
        </CalloutBox>
      </section>
    </>
  ),
  rigorousBasis: [
    {
      title: '蒙提霍尔标准版、N 门推广与三种信息协议条件概率公式',
      kind: '数学定理/算法定义',
      formula:
        '标准 N 门（开 k ≤ N-2 扇羊门）：P(赢 | Stay) = 1/N，  P(赢 | Switch) = (N-1) / [N·(N-1-k)]\n当 N=3, k=1 ⇒ Switch = 2/3；当 k = N-2 ⇒ Switch = (N-1)/N\n有偏开门（车在 1 时开 3 概率 b=3/4）：P(车在2 | 选1开3) = (1/3) / (1/3 + (1/3)·b) = 1/(1+b) = 4/7\n健忘 Monty（随机开 k 扇且碰巧没开车）：P(赢 | Stay) = P(赢 | Switch) = 1 / (N - k) = 1/2 (N=3,k=1)',
      summary:
        '蒙提霍尔问题的条件后验严格依赖主持人开门的转移概率模型（概率树测度）。经典版中若车在 2 则主持人以概率 1 开 3，若车在 1 则以概率 1/2 开 3，故似然比为 2:1；有偏开门中总体无条件换门胜率仍为 2/3，但已知开 3 的条件胜率降为 4/7；健忘主持人盲开未揭车时两门对等，无信息增益。',
      assumptions: '初始奖品在 N 扇门间均匀随机分布（各 1/N），参赛者初始选门与奖品位置独立。',
      boundaries:
        '若主持人仅在“玩家初选正确时才故意诱导换门，初选错误时直接结束”（恶意主持人），则换门胜率会暴跌为 0——现实博弈中必须先审视对手开门意图。',
      citations: ['[Doc02-GrinsteadSnell, p.145-147, p.169]', '[Doc01-ThinkBayes2, Ch.2 L910-L1020]'],
    },
    {
      title: '双孩悖论与 Bertrand 三抽屉的采样协议等价性',
      kind: '数学定理/算法定义',
      formula:
        '仅排除 GG 事件（全局命题“至少一男”）：P(BB | 至少一男) = 1/3\n随机抽见一孩且为男（抽样机制）：P(BB | 带出男孩) = (1/4·1) / (1/4·1 + 1/4·1/2 + 1/4·1/2) = 1/2',
      summary:
        'Grinstead & Snell 与 Think Bayes 均强调：不指明数据生成过程的条件概率题在数学上欠定。同理适用于 Bertrand 三抽屉（金金/银银/金银各抽一枚见金币，同盒另一枚也是金币概率 2/3）及 Whitehead 桥牌两张 A 问题。',
      assumptions: '样本空间等概率先验（男女性别独立各 1/2，抽屉随机等概率选取）。',
      boundaries: '现实人口性别比并非严格 50/50（约 105:100），且同卵双胞胎会破坏兄妹独立性假定。',
      citations: ['[Doc02-GrinsteadSnell, p.184-186, p.189-190]', '[Doc01-ThinkBayes2, Ch.2 L1050-L1110]'],
    },
    {
      title: '1990 年《Parade》杂志公众直觉抗拒实证',
      kind: '实证统计规律',
      formula: '10,000+ 封来信（含约 1,000 名博士）反对 2/3 结论，坚持直觉 1/2',
      summary:
        '人类直觉极易被“视觉对称性（只剩两扇关着的门）”迷惑，误以为两扇门必然各占 50%，忽略了“其中一扇门是经过知情筛选才侥幸留下的”这一历史路径信息。',
      assumptions: '直觉反应未展开概率树或放大 N 门进行极端直觉检验。',
      boundaries: '当把 N=3 放大至 N=10 或 N=100 时，绝大多数原本反对的人都能瞬间顿悟。',
      citations: ['[Doc02-GrinsteadSnell, p.145-146]'],
    },
  ],
  quizzes: [
    {
      id: 'q1-monty-100-doors',
      prompt:
        '在 100 扇门版蒙提霍尔游戏中（1 辆跑车、99 只山羊），选定 1 号门后，知情主持人打开了 98 扇山羊门，仅留 1 号与 57 号门。换至 57 号门的赢车概率是多少？',
      options: [
        '50%，因为舞台上只剩 2 扇门',
        '99%（99/100），因为其余 99 扇门合计 99% 的藏车概率全部浓缩至未被打开的 57 号门',
        '1%，换与不换没有差异',
        '100%，57 号门必然藏车',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '剩余两门在历史上并不对称：1 号门是随机初选（1%），57 号门则是主持人避开 98 扇羊门后唯一留下的。',
        2: '1% 是坚持原门 1 号的胜率，不随主持人开羊门而变化。',
        3: '仍有 1% 概率你最初恰好选中跑车，此时主持人随机留下一扇山羊门。',
      },
      intuitionExplanation:
        '只要初选未中（99% 情形），知情主持人唯一不能打开的便是跑车所在之门，故换门胜率精确等于初选未中概率 99%。',
    },
    {
      id: 'q2-forgetful-monty',
      prompt:
        '假设主持人忘记了跑车位置，你选 1 号门后他随机推开 3 号门，恰好露出山羊。此时换到 2 号门的胜率是多少？',
      options: [
        '依然是 2/3，只要开出山羊就应换门',
        '换与不换胜率均为 1/2（50%），因为随机盲开未传递关于跑车位置的不对称信息',
        '不换胜率反升至 2/3',
        '换门胜率降至 1/3',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '经典版 2/3 胜率依赖主持人知情避车；随机盲开不存在避车行为，无信息增益。',
        2: '对余下两门而言，随机盲开未偏袒任何一侧，不会抬高原门胜率。',
        3: '无论车在 1 号或 2 号门，随机抽中 3 号门开出山羊的条件概率均为 1/2（联合概率均为 1/6），故剩余两门胜率严格相等，均为 1/2。',
      },
      intuitionExplanation:
        '健忘主持人模式下，无论车在 1 号还是 2 号门，观测到“随机开出 3 号羊门”的似然相等（LR = 1），后验概率保持 50% 对 50%。',
    },
    {
      id: 'q3-biased-monty-4-7',
      prompt:
        '若知情主持人在车位于 1 号门（2、3 号均为羊）时有 75% 偏好优先开 3 号门。你选 1 号门后，他确实打开了 3 号门露出山羊，此刻换 2 号门的精确条件胜率是？',
      options: [
        '仍为 2/3（66.7%）',
        '降至 4/7（约 57.1%），虽仍占优，但“偏爱开 3 号”降低了该动作对 2 号门的指向强度',
        '降至 1/2（50%）',
        '升至 3/4（75%）',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '2/3 是事前平均胜率；观测到他打开偏爱的 3 号门，意味着车在 1 号的似然相对更高。',
        2: '仅当偏好达到 100% 时选 1 开 3 的换门胜率才降至 1/2；75% 偏好下为 1/(1+0.75) = 4/7。',
        3: '方向相反：只有在他反常打开极少开的 2 号门时，余门的胜率才会大幅上升。',
      },
      intuitionExplanation:
        '按贝叶斯比例核算：车在 2 号且开 3 号的概率为 (1/3)×1 = 4/12，车在 1 号且开 3 号为 (1/3)×(3/4) = 3/12，故换 2 号门胜率为 4/7。',
    },
    {
      id: 'q4-two-children-protocol',
      prompt:
        '已知老同学史密斯有两个孩子，下列哪种情报会令“另一孩亦为男孩”的条件概率等于 1/2（而非 1/3）？',
      options: [
        '人口数据库随机筛选“至少有一名男孩的家庭”，史密斯在名单之中',
        '街头偶遇史密斯随机带着其中一个孩子散步，该孩子恰为男孩',
        '史密斯发消息称：“我家两个孩子里至少有一个是男孩”',
        '上述三种情形概率完全相同，均为 1/3',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '“至少一男”仅排除了 GG，剩余 BB、BG、GB 三种中双男占 1/3。',
        2: '该陈述与数据库全局筛选等价，概率仍为 1/3。',
        3: '随机带出一孩的抽样机制下，BG 与 GB 家庭只有一半机会带出男孩，权重减半，概率升为 1/2。',
      },
      intuitionExplanation:
        '随机偶遇抽样下，BB 必然带出男孩（权重 1/4），BG 与 GB 各以 1/2 概率带出男孩（权重各 1/8），故条件概率为 (1/4) ÷ (1/4 + 1/8 + 1/8) = 1/2。',
    },
  ],
};
