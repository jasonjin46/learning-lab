import type { LessonDefinition } from '../../../shell/types';
import { CalloutBox } from '../../../shell/ui/CalloutBox';
import { Fig10PrisonersDilemma } from '../components/Fig10PrisonersDilemma';

export const lesson10: LessonDefinition = {
  id: 'lesson-10-iterated-prisoners-dilemma',
  number: 10,
  shortTitle: '博弈论与重复囚徒困境',
  title: '第 10 课：博弈论与重复囚徒困境——合作如何在自私环境中演化稳定？',
  tagline:
    '单次博弈中背叛严格占优；但在延续概率足够高的重复博弈里，善良、可激怒且适度宽容的策略能够反向建立稳固的合作秩序。',
  estimatedMinutes: 18,
  coreTakeaway:
    '当重复博弈的延续概率达到 w ≥ 2/3 时，“以牙还牙（TFT）”成为演化稳定策略并形成合作棘轮。然而 Axelrod (1980/1981) 实证同样表明，零容错的 TFT 在噪声下极易陷入回声报复死锁，现实嘈杂环境须引入适度宽容（GTFT / TF2T）方能维系合作。',
  visualMode: 'diagram',
  renderBody: () => (
    <>
      <section className="lesson-section">
        <h2>1. 单次囚徒困境与重复博弈的未来阴影</h2>
        <p>
          两名博弈者每回合可选择<strong>合作（<code>C</code>）</strong>或<strong>背叛（<code>D</code>）</strong>。经典支付矩阵由四个分值界定（满足 <code>T &gt; R &gt; P &gt; S</code> 且 <code>2R &gt; T + S</code>）：
        </p>
        <ul>
          <li>
            <strong><code>T = 5</code>（背叛诱惑）：</strong>对方合作而己方背叛所得最高单局收益；
          </li>
          <li>
            <strong><code>R = 3</code>（合作双赢）：</strong>双方共同合作各自获得的稳健回报；
          </li>
          <li>
            <strong><code>P = 1</code>（互相背叛）：</strong>双方彼此防备背叛导致的两败俱伤；
          </li>
          <li>
            <strong><code>S = 0</code>（单方面受损）：</strong>己方合作却遭对方背叛的最低得分。
          </li>
        </ul>
        <p>
          在单次博弈中，无论对方选 <code>C</code> 还是 <code>D</code>，背叛均严格占优（<code>5 &gt; 3</code> 且 <code>1 &gt; 0</code>），理性个体最终双双锁定在 <code>(1, 1)</code>。但当博弈变为终止时点未知的重复相遇时，激励结构彻底改变。1980 年，政治学家 Robert Axelrod 征集计算机策略程序，举办了影响深远的循环锦标赛。
        </p>

        <CalloutBox kind="case" title="真实历史案例：1914–1917 一战西线战壕的非正式停火">
          <p>
            第一次世界大战西线堑壕对峙期间，在没有任何正式停战协定的情况下，敌对一线部队长期演化出了<strong>“自己活也让别人活（Live-and-Let-Live）”</strong>的克制默契：双方刻意避开进餐时段开火、炮兵定时将炮弹落点偏离掩体；若一方越界伤人，对方即迅速对等还击，随后再恢复克制。
          </p>
          <p>
            由于同一批守军将在对面战壕彼此面对数月——足够长的<strong>“未来阴影”</strong>使互惠克制成为更划算的生存策略。
          </p>
          <p style={{ fontSize: '0.8rem', color: 'var(--ink-muted)', marginBottom: 0 }}>
            注：该史实出自未入库的 Axelrod (1984) 专著第 4 章（已登记于 <code>MISSING_SOURCES.md</code>），而非已通读的 1981 <em>Science</em> 论文。
          </p>
        </CalloutBox>
      </section>

      <section className="lesson-section">
        <h2>2. 图解囚徒困境生态演进与未来阴影稳定边界</h2>
        <p>
          以下两张图解呈现经典收益矩阵与四策略 30 代演化生态，并刻画贴现因子 w 门槛与噪声下的宽容破局机制。
        </p>

        <Fig10PrisonersDilemma />
      </section>

      <section className="lesson-section">
        <h2>3. Axelrod 原论文的三项反直觉实证</h2>
        <p>
          大众科普常将锦标赛结论简化为“以牙还牙（TFT）绝对最优”。对照 1980 与 1981 原论文数据，三项核心实证尤为关键：
        </p>

        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>原论文实证发现</th>
                <th>竞赛数据与机制</th>
                <th>决策启示</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>1. 第一轮善良断层</strong></td>
                <td>15 条规则中绝不率先背叛的 8 条善良规则包揽前 8 名（<code>472.2–504.5</code> 分），主动试探背叛的 7 条全部垫底（最高 <code>400.7</code>）</td>
                <td>长期重复博弈中，试图抢占首轮便宜的剥削策略总分系统性落后</td>
              </tr>
              <tr>
                <td><strong>2. 零容错回声灾难</strong></td>
                <td>带 10% 试探背叛的 <code>JOSS</code> 对阵 <code>TFT</code>，单次偷袭引发交替报复，第 25 步后陷入<strong>约 175 轮 (D,D) 死锁</strong>（<code>236 vs 241</code>）</td>
                <td>在存在误判噪声的环境下，零容错的对等报复会无限放大摩擦成本</td>
              </tr>
              <tr>
                <td><strong>3. 事后反转与生态依赖</strong></td>
                <td>第一轮 <code>TFT</code> 以 <code>504.5</code> 分夺冠，但事后重放中 <code>TF2T</code> 得 <code>532</code> 分、<code>REVISED DOWNING</code> 得 <code>542</code> 分；然而第二轮 62 规则池中，专攻宽容漏洞的剥削者反手压制了 <code>TF2T</code></td>
                <td>不存在脱离对手池生态的绝对最优策略，宽容与威慑须随环境动态平衡</td>
              </tr>
            </tbody>
          </table>
        </div>

        <CalloutBox kind="intuition" title="四行代码 TIT FOR TAT 两度夺冠的四项特质">
          <p>
            Anatol Rapoport 提交的 <code>TIT FOR TAT</code> 仅四行逻辑，其稳健性源于四项属性：<strong>善良</strong>（绝不率先背叛）、<strong>可激怒</strong>（遇背叛立即对等还击）、<strong>宽容</strong>——对方恢复合作即刻既往不咎，不同于永久拉黑的 <code>GRIM</code>——以及<strong>清晰透明</strong>，能让自适应对手迅速识别合作最划算。
          </p>
        </CalloutBox>
      </section>

      <section className="lesson-section">
        <h2>4. 合作演化的两条数学边界</h2>
        <CalloutBox kind="boundary" title="Axelrod & Hamilton (1981) 严格门槛与全课总结">
          <p>
            <strong>延续概率门槛 w ≥ 2/3：</strong>当每轮后继续相遇的概率 <code>w &lt; 2/3</code>——例如合作关系临近解散，或宿主机体衰败导致共栖菌转为致病——<code>TFT</code> 失去<strong>演化稳定策略（ESS）</strong>地位，群体将塌缩回 <code>ALL D</code>。
          </p>
          <p>
            <strong>集群入侵与棘轮定理：</strong>在全员 <code>ALL D</code> 群体中，单只 <code>TFT</code> 因首轮受损无法独自存活，必须借助小集群优先互遇才能立足；一旦合作群体站稳脚跟，背叛者便难以逆向入侵。
          </p>
          <p>
            <strong>全课总结（Think Bayes 2e Preface）：</strong>贯穿十课的共同规律在于，最昂贵的失误极少来自小数点后的算术误差，而源于底层结构假设错误——错把独立事件当记忆、把肥尾分布当正态、或把单次博弈当长期信任。
          </p>
        </CalloutBox>
      </section>
    </>
  ),
  rigorousBasis: [
    {
      title: '重复囚徒困境支付公理与 TFT 演化稳定策略（ESS）充要条件',
      kind: '数学定理/算法定义',
      formula:
        '单次严格排序：T > R > P > S   且防轮流剥削：2R > T + S   [经典值 T=5, R=3, P=1, S=0]\nESS 充要阈值（Proposition 2）：w ≥ max((T−R)/(T−P), (T−R)/(R−S)) = max(1/2, 2/3) = 2/3',
      summary:
        'Axelrod & Hamilton (1981) 严格证明：当双边每步延续概率 w ≥ 2/3 时，任何入侵突变策略（如 ALL D 或交替背叛 DCDC）面对由 TFT 统治的群体都无法取得严格高于 TFT 互遇期望 R/(1−w) 的长期收益，合作从而达到演化稳定。',
      assumptions:
        '固定双方延续概率 w ∈ (0, 1)，无折扣外额外突变，支付满足 T > R > P > S 与 2R > T + S。',
      boundaries:
        '一旦关系预期寿命缩短（w < 2/3），或群体最初全由 ALL D 统治且缺乏空间/亲缘集群互遇（无最小集群比例 p），单个 TFT 无法独自入侵合作；另需勘误：1981 论文尾注 23 将 w=0.99654 对应的 200 步称为期望长度，精确几何期望实为 1/(1−w) ≈ 289 步，200 步实为中位数长度（0.99654^200 ≈ 0.50）。',
      citations: ['[Doc05-Axelrod1980, p.4-5]', '[Doc06-Axelrod1981, p.1391-1396, fn.23]'],
    },
    {
      title: '1980 & 1981 两轮计算机锦标赛实证发现：善良断层、回声灾难与事后反转',
      kind: '实证统计规律',
      formula:
        'Round 1 (15规则, 200步×5)：善良规则 [472.2, 504.5] vs 非善良 [≤ 400.7]\nTFT = 504.5 (冠军)；事后重放：REVISED DOWNING = 542, TF2T = 532, LOOK AHEAD = 520\nJOSS vs TFT：10% 偷袭触发约 175 轮 (D,D) 互锁（236 vs 241）',
      summary:
        '两轮计算机生态锦标赛（第二轮扩至 62 规则 + RANDOM，约 300 万次决策）证明“不率先背叛、可激怒、宽容、清晰”的 TFT 极具稳健性；但同时曝光了零容错机制在面对小概率背叛/噪声时的回声互撕脆弱性、造王者 DOWNING（均分 390.6，对善良 601 vs 对不善良 158）对名次格局的扭曲，以及事后环境已知后 TF2T 反而在第一轮胜出而在第二轮遭专项剥削的生态依赖性。',
      assumptions:
        '离散策略面对多异质对手池两两循环对战，适应度按累计总得分衡量（复制者动态演化）。',
      boundaries:
        '锦标赛排名高度依赖参赛对手池构成及通信噪声水平；在存在执行误判噪声 ε > 0 的真实系统中，纯 TFT 会因交替复仇崩溃，需靠 GTFT（以一定概率主动原谅）或 TF2T（容忍单次失误）恢复群体合作（但过分宽容在无噪声高剥削环境易被趁虚而入）。',
      citations: ['[Doc05-Axelrod1980, p.6-19]', '[Doc06-Axelrod1981, p.1391-1392]'],
    },
    {
      title: '跨物种生物学互惠实证：海鲈鱼轮流产卵、清洁鱼与微生物共生边界',
      kind: '实证统计规律',
      summary:
        'Axelrod & Hamilton (1981) 在论文实证部分指出，互惠合作无需高阶认知或中央契约：只要个体反复遭遇同一对手（高 w）且能识别前一次动作，低等生物同样演化出对等互惠——例如雌雄同体海鲈鱼（Black hamlet）轮流产卵防止白占便宜、珊瑚礁清洁鱼与宿主的相互克制，以及正常菌群与白色念珠菌（Candida albicans）的共生约束。',
      assumptions:
        '交互双方具有可识别的长期固定邻近对象与可观测的对等动作反馈。',
      boundaries:
        '当宿主免疫系统大幅衰退、预期寿命急剧缩短（即未来延续概率 w 跌破临界阈值）时，原本共生的微生物即会从合作滑向致病背叛；此外，一战西线战壕“Live-and-Let-Live”史实出自未入库的 Axelrod (1984) 专著（见 MISSING_SOURCES.md），不归功于 1981 原论文。',
      citations: ['[Doc06-Axelrod1981, p.1394-1396]'],
    },
  ],
  quizzes: [
    {
      id: 'q1-w-threshold-ess',
      prompt:
        '经典囚徒困境矩阵（T=5, R=3, P=1, S=0）下，一家原本长期合作的供应商传出半年后必然解散，未来每轮继续合作概率 w 从 0.90 骤降至 0.40。依据 Axelrod & Hamilton (1981)，合作关系最可能如何演变？',
      options: [
        '合作保持稳定，TFT 在任意 w 下均属演化稳定策略',
        'w = 0.40 跌破 ESS 门槛 w ≥ 2/3（≈ 0.667），未来威慑阴影不足，背叛诱惑超过长期合作收益，双方易退回永远背叛（ALL D）',
        '若将矩阵改为 2R < T + S，合作将自动恢复',
        '解散前最后一轮双方反而会主动选择永远合作（ALL C）',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: 'Proposition 2 严格要求 w ≥ 2/3；跌破门槛后背叛在演化上占优。',
        2: '若 2R ≤ T + S，双方合作收益将低于轮流互相背叛，合作失去数学基础。',
        3: '终局效应表明确定没有下一轮时，一次性背叛收益最高。',
      },
      intuitionExplanation:
        '长期合作的约束力来自未来重复相遇的惩罚威胁；当延续概率 w 低于 2/3，单次背叛的短期诱惑高于未来损失现值，合作随之瓦解。',
    },
    {
      id: 'q2-joss-echo-collapse',
      prompt:
        'Axelrod 第一轮锦标赛中，模仿 TFT 但在对方合作时以 10% 概率试探背叛的策略 JOSS 迎战 TFT，为何双方陷入连续约 175 轮双双背叛（236 vs 241）？',
      options: [
        'TFT 写死了冷酷触发规则，一次背叛即永久拉黑',
        'TFT 缺乏容错缓冲：JOSS 一次试探触发 TFT 立即还击，双方陷入交替错位报复，再次撞上偷袭后便永久锁死在 (D, D)',
        'JOSS 实质是永远合作（ALL C）策略',
        '竞赛随机数生成器中途出错',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '永久拉黑的是 GRIM 而非 TFT；只要对方恢复合作，TFT 本会原谅，但双方被锁入交替报复回声。',
        2: 'JOSS 是带 10% 试探背叛的非善良策略。',
        3: '这是零容错规则与 10% 噪声交互产生的真实回声效应（Echo Effect）。',
      },
      intuitionExplanation:
        '零容错对等报复在嘈杂环境中极易陷入持续报复死循环，唯有引入适度宽容才能打断回声锁死。',
    },
    {
      id: 'q3-tf2t-counterfactual',
      prompt:
        '“一报还两报（TF2T）”在第一轮事后重放中以 532 分超越冠军 TFT（504.5 分），为何在第二轮 62 规则锦标赛中反而受挫？',
      options: [
        '第二轮修改了囚徒困境支付矩阵',
        '第一轮无人针对 TF2T，其宽容有效化解了回声摩擦；第二轮参赛者读过前轮报告后，专门设计了利用“容忍单次背叛”漏洞反复剥削的程序，印证不存在脱离生态的最优策略',
        'TF2T 在第二轮代码失误变为纯随机策略',
        '第二轮步数变长导致宽容策略算力不足',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '两轮锦标赛采用完全相同的经典支付矩阵。',
        2: 'TF2T 规则未变，正是其确定性“容忍一次”的公开规律被对手针对利用。',
        3: '更长的重复周期原本利好合作，受挫源于可预测的宽容漏洞遭到新型剥削程序捕食。',
      },
      intuitionExplanation:
        '策略优劣高度依赖对手池生态：零容错在噪声中脆弱，而可预测的固定免责宽容又会被投机者利用；按概率适度宽容的 GTFT 在二者间取得更佳平衡。',
    },
    {
      id: 'q4-all-d-cluster-invasion',
      prompt:
        '在 99% 成员均为永远背叛（ALL D）的生态中，仅引入 1 名孤立的 TFT 策略者能否单靠自身扭转整个群体走向合作？',
      options: [
        '可以，持续合作能够感化全部 ALL D 成员',
        '不能：孤立 TFT 几乎每局都遭遇 ALL D，首轮吃 0 分亏后互拿 1 分，得分必低于本地 ALL D 而被淘汰；须先由能优先互遇的最小集群立足，方可触发合作棘轮',
        '可以，因为 ALL D 面对 TFT 时仅得 0 分',
        '不能，即使形成高互遇率的 TFT 集群在 ALL D 环境中也无法胜出',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '面对 ALL D 坚持合作只会每轮得 0 分（S=0）养肥对手，最快被淘汰。',
        2: 'ALL D 首轮对 TFT 拿下最高分 T=5（200 轮总分 204 对 199），占尽先手优势。',
        3: '集群内部互遇每轮稳得 R=3，远高于 ALL D 互相背叛的 P=1，只要互遇率跨过门槛即可扩散并锁定合作。',
      },
      intuitionExplanation:
        '孤立合作者无法承受首轮试探的净损失，但能够彼此识别并优先互遇的小规模守信集群能靠内部高回报（R=3 vs P=1）立足并反向主导生态。',
    },
  ],
};
