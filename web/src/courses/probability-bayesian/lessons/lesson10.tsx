import type { LessonDefinition } from '../../../shell/types';
import { CalloutBox } from '../../../shell/ui/CalloutBox';
import { Sim10PrisonersDilemma } from '../components/Sim10PrisonersDilemma';

export const lesson10: LessonDefinition = {
  id: 'lesson-10-iterated-prisoners-dilemma',
  number: 10,
  shortTitle: '博弈论与重复囚徒困境',
  title: '第 10 课：合作如何从自私世界里长出来？Axelrod 锦标赛与噪声复仇陷阱',
  tagline:
    '只玩一局时，背叛永远占便宜；但只要明天还会再见面，善良、可激怒又懂得适度宽容的策略就能反向统治世界。',
  estimatedMinutes: 18,
  coreTakeaway:
    '在单次囚徒困境中，“背叛”是绝对占优策略；一旦进入重复博弈且未来延续概率足够高（w ≥ 2/3），“以牙还牙（TFT）”即可成为演化稳定策略并形成不可逆的合作棘轮。但 1980–1981 锦标赛原论文也破除了“TFT 万能”的神话：零容错的 TFT 碰上哪怕 10% 的偷袭或通信误判就会跌入长达上百轮的互撕死锁，现实噪声下必须靠“适度宽容（GTFT / TF2T）”稳住信任。',
  renderBody: () => (
    <>
      <section className="lesson-section">
        <h2>1. 单次绝境 vs 未来阴影：一战战壕里的“自己活也让别人活”</h2>
        <p>
          想象两个互不信任的对手每一回合都可以选两种动作：<strong><code>C</code> = 合作（Cooperate）</strong>，或者 <strong><code>D</code> = 背叛（Defect）</strong>。经典囚徒困境用 4 个分数定下铁律：
        </p>
        <ul>
          <li>
            <strong><code>T = 5</code>（背叛诱惑）：</strong>对方老实合作、你却趁机偷袭背叛，独拿最高 5 分；
          </li>
          <li>
            <strong><code>R = 3</code>（合作双赢）：</strong>双方互信合作，各拿稳稳的 3 分；
          </li>
          <li>
            <strong><code>P = 1</code>（互撕惩罚）：</strong>双方同时背叛互相防备，双双只拿可怜的 1 分；
          </li>
          <li>
            <strong><code>S = 0</code>（老实人吃亏）：</strong>自己诚心合作却被对方坑了，惨拿 0 分。
          </li>
        </ul>
        <p>
          如果只做<strong>一锤子买卖</strong>（单次囚徒困境）：不管对方选 <code>C</code> 还是 <code>D</code>，你选背叛永远多拿分（<code>5&gt;3</code> 且 <code>1&gt;0</code>），结果双双陷入 <code>(1, 1)</code> 的两败俱伤。
        </p>
        <p>
          但一旦博弈变成<strong>不知道哪天结束的重复见面</strong>，结局彻底翻转！1980 年，政治学家罗伯特·阿克塞尔罗德（Robert Axelrod）向全球专家征集电脑程序，举办了一场震惊学界的循环锦标赛。
        </p>

        <CalloutBox kind="case" title="真实历史奇迹：1914–1917 第一次世界大战西线战壕的默契停火">
          <p>
            在冰冷泥泞的一战堑壕前线，没有任何正式停战协定，英法与德军一线部队却在长达数年的对峙中演化出了<strong>“自己活也让别人活（Live-and-Let-Live）”</strong>的非正式停火默契！
          </p>
          <p>
            炮兵刻意每天同一时间把炮弹打进后方空地、双方避免在饭点开枪；一旦某方越线开火伤人，对方立刻加倍还击（可激怒），随后又迅速恢复克制（宽容）。
          </p>
          <p>
            因为同一批士兵将在对面战壕里彼此盯住好几个月——<strong>“未来的阴影”足够长</strong>，让合作成了最划算的生存策略！
          </p>
          <p style={{ fontSize: '0.8rem', color: 'var(--ink-muted)', marginBottom: 0 }}>
            注：该一战历史案例出自未入库的 Axelrod (1984) 专著第 4 章（已登记于「课程未入库文献清单」），而非已通读的 1981 <em>Science</em> 论文。
          </p>
        </CalloutBox>
      </section>

      <section className="lesson-section">
        <h2>2. 动手实验：30 代演化生态锦标赛 &amp; 1v1 噪声死锁实验室</h2>
        <p>
          在下方互动模拟器里，亲手复现 Axelrod 锦标赛最震撼人心的两幕戏剧：
        </p>
        <ol>
          <li>
            <strong>第一步（10% 误判噪声击垮纯 TFT）：</strong>保持默认 10% 噪声，点「播放 30 代演化」跑满 30 代，亲眼目睹纯以牙还牙（<code>TFT</code>）如何因偶然误会陷入互抽、被永远背叛（<code>ALL D</code>）彻底击溃！
          </li>
          <li>
            <strong>第二步（宽容策略重建秩序）：</strong>点击开启「+ 引入宽容策略 (GTFT &amp; TF2T)」（或切换顶部「B. 单局回声死锁 &amp; ESS 门槛」对比 <code>JOSS vs TFT</code> 与 <code>JOSS vs TF2T</code>），见证适度原谅如何拆掉复仇炸弹！
          </li>
        </ol>

        <Sim10PrisonersDilemma />
      </section>

      <section className="lesson-section">
        <h2>3. 读过原论文才知道的三大真相：打破“TFT 无敌神话”</h2>
        <p>
          很多科普把 Axelrod 锦标赛简写成“一报还一报全宇宙最牛”。逐字核对 1980 与 1981 两篇原论文后，必须澄清三个反直觉真相：
        </p>

        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>原论文核心实证发现</th>
                <th>具体竞赛数字与机制</th>
                <th>给现实决策的启示</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>1. 第一轮善良断层（Niceness Cliff）</strong></td>
                <td>15 条规则中绝不率先背叛的 8 条善良规则包揽前 8 名（<code>472.2–504.5</code> 分），主动试探背叛的 7 条全部垫底（最高仅 <code>400.7</code>）</td>
                <td>长期重复博弈里，靠耍小聪明占第一下便宜的剥削者，总分系统性输给守信阵营</td>
              </tr>
              <tr>
                <td><strong>2. 零容错“回声灾难”（Echo Effect）</strong></td>
                <td><code>JOSS</code>（复制合作但 10% 偷背叛）迎战 <code>TFT</code>，一次偷袭引发往复交替报复，第 25 步后陷入<strong>连续 175 轮 (D,D) 互撕死锁</strong>（<code>236 vs 241</code> 双输）</td>
                <td>如果执行有误会且双方都不肯先低头一次，精准对等报复会变成灾难放大器</td>
              </tr>
              <tr>
                <td><strong>3. 事后反事实胜者与第二轮反转</strong></td>
                <td>第一轮 <code>TFT</code> 拿 <code>504.5</code> 分夺冠，但事后测试同一对手池中更宽容的 <code>TF2T</code> 拿 <code>532</code> 分、修正后的推断型策略 <code>REVISED DOWNING</code> 拿 <code>542</code> 分；但到了第二轮（62 规则），已知弱点的投机者又反手剥削了过度宽容的 <code>TF2T</code>！</td>
                <td><strong>没有脱离生态的绝对最优策略！</strong>宽容能抗噪声，但宽容过度就会招来贪婪寄生虫</td>
              </tr>
            </tbody>
          </table>
        </div>

        <CalloutBox kind="intuition" title="为什么只有 4 行代码的 TFT 能两度夺冠？四项黄金品质">
          <p>
            Anatol Rapoport 提交的 <code>TIT FOR TAT</code> 只有 4 行代码，凭四点封神：
          </p>
          <ul>
            <li><strong>善良（Nice）：</strong>绝不第一个背叛，遇上同类稳拿满分 <code>3.0</code>；</li>
            <li><strong>可激怒（Provocable）：</strong>对手一背叛下回合立刻还手，让剥削者占不到便宜；</li>
            <li><strong>宽容（Forgiving）：</strong>只要对手改回合作，立刻既往不咎，不记一辈子仇（对比冷酷到底的 <code>GRIM</code>）；</li>
            <li><strong>清晰易懂（Clear）：</strong>规律简单透明，让复杂自适应对手迅速看清“合作最划算”。</li>
          </ul>
        </CalloutBox>
      </section>

      <section className="lesson-section">
        <h2>4. 演化与合作失效的两大硬边界：未来阴影 w ≥ 2/3 与孤狼必死</h2>
        <CalloutBox kind="boundary" title="Axelrod &amp; Hamilton (1981) 严格数学门槛 + 全课收官总诀">
          <p>
            <strong>边界 1（未来延续概率生死线 w ≥ 2/3）：</strong>当每轮过后双方继续见面的概率 <code>w &lt; 2/3</code> 时（比如关系快散伙、或宿主机体衰败导致共栖细菌转为致病），合作再也守不住（失去<strong>演化稳定策略 ESS</strong> 地位），全员塌缩回 <code>ALL D</code>！
          </p>
          <p>
            <strong>边界 2（霍布斯世界里的集群入侵与棘轮定理）：</strong>如果市场已被 <code>ALL D</code> 骗子统治，单个孤零零的 <code>TFT</code> 必死无疑；必须靠小圈子集群优先抱团互遇才能立足（<strong>集群入侵</strong>）。
          </p>
          <p>
            一旦合作族群站稳脚跟，就会像单向齿轮一样把背叛者彻底锁死在门外、再也倒推不回去（<strong>棘轮定理</strong>）！
          </p>
          <p>
            <strong>全课收官总诀（Think Bayes 2e Preface）：</strong>十课走完，最昂贵的失误永远不是小数点后几位的算术误差，而是<strong>把世界结构假设错了</strong>——错把独立当记忆、把肥尾当正态、把单次博弈当重复信任！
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
        'Axelrod & Hamilton (1981) 严格证明：当双边每步延续概率 w ≥ 2/3 时，任何入侵突变策略（如 ALL D 或交替背叛 CDCD）面对由 TFT 统治的群体都无法取得严格高于 TFT 互遇期望 R/(1−w) 的长期收益，合作从而达到演化稳定。',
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
        '在经典囚徒困境支付矩阵（T=5, R=3, P=1, S=0）下，一家供应链老板原本打算长期和你合作；突然传出消息说这家公司半年后确定彻底倒闭解散，未来每轮继续合作概率 w 从 0.90 暴跌到 0.40。根据 Axelrod & Hamilton (1981) 定理，合作生态最可能发生什么变化？',
      options: [
        '合作依然绝对稳定，因为 TFT 在任何 w 下都是演化稳定策略',
        'w = 0.40 跌破了严格 ESS 门槛 w ≥ 2/3 (≈ 0.667)，未来惩罚阴影太短，背叛诱惑大于长期合作收益，双方极易同时滑向“永远背叛 (ALL D)”',
        '只要把支付矩阵改成 2R < T+S，合作反而会立刻恢复',
        '倒闭前最后一轮大家都会格外讲信用，主动选择永远合作 (ALL C)',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '大错特错！Proposition 2 证明 TFT 成为 ESS 严格依赖未来阴影 w ≥ 2/3；一旦关系快散伙（w < 2/3），背叛立刻在演化上占优。',
        2: '如果 2R ≤ T+S，那连“双方长期合作”都不如“轮流你骗我一次、我骗你一次”划算，合作基础直接没了！',
        3: '这正是所谓的“终局效应（End-game Effect）”：确定没有下一次时，一次性背叛占尽便宜。',
      },
      intuitionExplanation:
        '人为什么不敢在老熟人圈子里骗一把就跑？因为只要大概率（w ≥ 2/3）还会再见好多次，今天偷赚 2 分（T−R=2）就会换来以后每次少赚 2 分（R−P=2）甚至挨打。一旦得知对方明天就彻底消失，威慑归零，合作大厦随之崩塌。',
    },
    {
      id: 'q2-joss-echo-collapse',
      prompt:
        '在 Axelrod 第一轮锦标赛里，表面模仿 TFT、只是在对手合作时偷偷以 10% 概率背叛占便宜的策略 JOSS，为什么没能占到 TFT 的便宜，反而双方一起狂跌进连续 175 轮互相背叛（236 vs 241 双输）？',
      options: [
        '因为 TFT 内部写死了永远不原谅的冷酷触发逻辑，一次背叛就永久拉黑',
        '因为 TFT 没有容错缓冲（零容错）：JOSS 偷袭一次 → TFT 立刻还击 → 双方开始交替互相报复（C/D, D/C 乒乓球），直到随机又撞上一次 JOSS 偷袭，彻底锁死在双双背叛 (D,D) 泥潭',
        '因为 JOSS 的真实策略其实是永远合作 (ALL C)',
        '因为电脑随机种子在那一局突然报错崩溃了',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '永久拉黑的是 GRIM（冷酷触发），不是 TFT！如果 JOSS 肯老老实实合作一轮，TFT 本来是会原谅它的——偏偏两人陷入了错位交替报复循环。',
        2: 'JOSS 是带 10% 偷袭的不善良策略，不是永远合作。',
        3: '这完全是确定性规则与 10% 试探交互产生的真实“回声惩罚效应（Echo Effect）”，在现实噪声环境里每天都在重演。',
      },
      intuitionExplanation:
        '这就是“零容错一报还一报”在真实嘈杂世界里的死穴：我无意踩了你一脚，你严格还踩我一脚，结果我以为你先动手又还你一脚……谁也不肯多让半步，两个人双双从每轮拿 3 分掉进每轮拿 1 分的地狱。',
    },
    {
      id: 'q3-tf2t-counterfactual',
      prompt:
        '为什么“一报还两报（TF2T）”在第一轮事后重放中拿了 532 分击败冠军 TFT（504.5 分），但在第二轮 62 规则锦标赛里却没能夺冠反而被狠狠收割？',
      options: [
        '因为第二轮有人修改了囚徒困境支付矩阵，让背叛不给分',
        '第一轮大家不知道有 TF2T，它的宽容化解了 JOSS 类回声；到了第二轮，事前读过第一轮论文的参赛者针对性设计了专趁“容忍一次背叛”漏洞占便宜的剥削程序，证明没有脱离生态的绝对最强策略',
        '因为 TF2T 第二轮忘了写代码，变成了纯随机策略',
        '因为第二轮的步数太长（w=0.99654），宽容策略在长博弈里算力不足',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '两轮锦标赛使用了完全相同的经典支付矩阵 (T=5, R=3, P=1, S=0)。',
        2: 'TF2T 依然忠实执行“连续遭两次背叛才报复”，正因这一公开规律被专门针对了。',
        3: '长博弈本来更有利于合作，TF2T 吃亏纯粹是因为过度可预测的“免费一次白嫖漏洞”遭到了环境里新型投机策略的捕食！',
      },
      intuitionExplanation:
        '这是一条极其深刻的博弈论智慧：第一，不要神化任何单一策略（包括 TFT）；第二，纯零容错在噪声里自己撞墙，但“确定性免罪金牌”（比如永远白送一次背叛不惩罚）一旦暴露在聪明投机者面前就会被反复薅羊毛——而“以概率 p 适度宽容”的 GTFT 恰好在防噪声与防剥削之间走出了精妙平衡！',
    },
    {
      id: 'q4-all-d-cluster-invasion',
      prompt:
        '如果一个商业生态里 99% 的玩家都是只占便宜不吃亏的“永远背叛（ALL D）”，此时空降 1 个孤零零的“一报还一报（TFT）”好人，它能单枪匹马把整个生态扭转成合作吗？',
      options: [
        '可以，只要它坚持永远合作就能感动全生态的 ALL D 改邪归正',
        '不能！单只 TFT 每次随机撞见的几乎全是 ALL D（首轮吃 0 分亏、后续互拿 1 分），得分永远输给本地 ALL D 而被淘汰；只有形成能相互优先抱团互遇的“最小集群”，合作才能站稳并触发棘轮反向横扫 ALL D',
        '可以，因为 ALL D 遇到 TFT 时只能拿到 0 分',
        '不能，因为在全员 ALL D 世界里哪怕 50% 的 TFT 集群也绝对赚不到钱',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '面对 ALL D 坚持永远合作只会每轮拿 0 分（S=0）养肥对手（T=5），最快被自然选择淘汰出局。',
        2: 'ALL D 首轮对 TFT 拿的是最高诱惑分 T=5（200 轮拿 204 vs 199），占尽了首轮便宜！',
        3: '恰恰相反，只要集群之间存在足够高的互遇概率，TFT 内部互遇每轮稳定拿 R=3，远高于 ALL D 内部互撕的 P=1，立刻就能以正斜率扩张并反向锁定合作（棘轮定理）！',
      },
      intuitionExplanation:
        '好人单打独斗在黑森林里必死无疑，因为首轮试探的 0 分学费交不起；但只要一小群守信者彼此识别、抱团优先合作（集群入侵），内部互信创造的 3 分红利很快就会把互咬只能拿 1 分的背叛者碾压出局！',
    },
  ],
};
