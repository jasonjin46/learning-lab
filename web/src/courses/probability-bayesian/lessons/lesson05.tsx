import type { LessonDefinition } from '../../../shell/types';
import { CalloutBox } from '../../../shell/ui/CalloutBox';
import { Sim05SimpsonParadox } from '../components/Sim05SimpsonParadox';

export const lesson05: LessonDefinition = {
  id: 'lesson-05-simpson-paradox',
  number: 5,
  shortTitle: '辛普森悖论与因果分辨',
  title: '第 5 课：辛普森悖论与相关性 ≠ 因果性——为什么分着看都赢，合起来反而输？',
  tagline:
    '两组完全真实的数据，在每个细分人群里都是 A 吊打 B，可一旦把表格合并成总榜，竟然变成 B 吊打 A！这不是算术魔法，而是“混杂因子”在背后篡改权重。',
  estimatedMinutes: 16,
  coreTakeaway:
    '汇总平均数本质上是各亚组的“加权平均”。当一个隐藏的第三变量（混杂因子，如病情轻重、申请院系难度、产品型号占比）同时影响了分组分配和最终结果时，盲目合并数据就会出现方向完全倒转的“辛普森悖论”。唯有分层对照或随机对照试验（RCT）才能剥开迷雾看到真因果。',
  renderBody: () => (
    <>
      <section className="lesson-section">
        <h2>1. 1986 年医学奇案：怎么可能“轻症赢、重症也赢，总计却输掉”？</h2>
        <p>
          1986 年《英国医学杂志》（BMJ）发表了一组震撼统计学界的真实肾结石治疗统计（Charig 等人）。医院对比两种手术方案：<strong>方案 A（传统开放手术）</strong> vs <strong>方案 B（微创经皮穿刺）</strong>。
        </p>
        <p>
          如果只看全院汇总总成绩单，结论似乎一目了然：方案 B 成功率 <strong><code>83%</code>（289/350）</strong>，明显碾压方案 A 的 <strong><code>78%</code>（273/350）</strong>。
        </p>
        <p>
          可当医生把病人按<strong>结石大小（轻症小结石 vs 重症大结石）</strong>拆开看时，惊悚的一幕出现了——
        </p>

        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>病情亚组</th>
                <th>方案 A（开放手术）成功率</th>
                <th>方案 B（微创穿刺）成功率</th>
                <th>单组胜出方</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>轻症（小结石）</strong></td>
                <td className="num"><strong>93%</strong> (81 / 87)</td>
                <td className="num">87% (234 / 270)</td>
                <td><strong>方案 A 胜出 (+6.4 个百分点)</strong></td>
              </tr>
              <tr>
                <td><strong>重症（大结石）</strong></td>
                <td className="num"><strong>73%</strong> (192 / 263)</td>
                <td className="num">69% (55 / 80)</td>
                <td><strong>方案 A 胜出 (+4.3 个百分点)</strong></td>
              </tr>
              <tr>
                <td><strong>盲目合并总计</strong></td>
                <td className="num">78% (273 / 350)</td>
                <td className="num"><strong>83%</strong> (289 / 350)</td>
                <td style={{ color: 'var(--accent-danger)' }}><strong>总榜竟然变成方案 B 胜出！</strong></td>
              </tr>
            </tbody>
          </table>
        </div>

        <CalloutBox kind="intuition" title="一秒拆穿魔术：到底是谁把方案 A 的总分拖垮了？">
          <p>
            瞪大眼睛看上面表格里的<strong>分母人数</strong>！面对简单好治的“小结石”，医生大多随手安排了微创方案 B（<code>270</code> 人 vs A 仅 <code>87</code> 人）；而遇到凶险难治的“大结石”，医生几乎全指派给了王牌方案 A（<code>263</code> 人 vs B 仅 <code>80</code> 人）！
          </p>
          <p>
            这就是真相：<strong>方案 A 几乎专啃 73% 难度的硬骨头，方案 B 专挑 87% 胜率的软柿子！</strong>总榜比的根本不是谁医术高，而是“谁分到的轻症病人多”！
          </p>
        </CalloutBox>
      </section>

      <section className="lesson-section">
        <h2>2. 动手实验室：亲手制造“辛普森反转”，再用 RCT 随机对照一键治愈它</h2>
        <p>
          怎么消除这种偏心分配？医学界靠的是<strong>随机对照试验（RCT）</strong>——像抛硬币一样把病人随机分进两组，强行把轻重症比例拉平到 <code>50% / 50%</code>。请在下方亲手操作两步：
        </p>
        <ol>
          <li>
            <strong>第一步（制造反转）：</strong>初始状态两组轻重症人数均等（100/100），总榜如实反映疗法 A 胜出。试着把「疗法 A · 轻症/常规组样本量」调低、「疗法 A · 重症/高难组样本量」调高，并把「疗法 B」反过来调（或点击「阶段 1 快捷：倾斜人数权重制造反转」），亲眼看总榜反转！
          </li>
          <li>
            <strong>第二步（RCT 手术刀）：</strong>在保持每个亚组真实疗效纹丝不动的前提下，点击「阶段 2：执行 RCT 50/50 随机均衡对照」，看把混杂权重拉齐后真相如何瞬间恢复。
          </li>
          <li>
            <strong>切换历史名案：</strong>也可以点击右上角「肾结石真实病例 (1986)」与「Luxco 灯泡厂 (G&amp;S)」直接查看真实统计数字。
          </li>
        </ol>

        <Sim05SimpsonParadox />
      </section>

      <section className="lesson-section">
        <h2>3. 真实世界两大翻车名案：UC Berkeley 招生案与 Luxco 灯泡厂</h2>

        <div className="compare-grid">
          <div className="compare-card">
            <h4 style={{ marginBottom: '0.45rem', color: 'var(--accent-primary)' }}>
              1973 年 UC Berkeley 研究生录取性别歧视案
            </h4>
            <p style={{ fontSize: '0.88rem', marginBottom: '0.4rem' }}>
              1973 年秋季加州大学伯克利分校研究生院总录取率显示：男生录取 <strong><code>44%</code></strong>，女生仅 <strong><code>35%</code></strong>，校方一度面临严重的性别歧视起诉。
            </p>
            <p style={{ fontSize: '0.88rem', marginBottom: 0 }}>
              Bickel 等人（1975）逐系核查后彻底傻眼：在绝大部分院系里，<strong>女生的录取率其实跟男生持平甚至略高</strong>！原因在于女性申请者扎堆报考了竞争极惨烈的低录取率人文社科系，而男生更集中报考了录取率宽松的理工系。
            </p>
          </div>
          <div className="compare-card">
            <h4 style={{ marginBottom: '0.45rem', color: 'var(--accent-positive)' }}>
              Luxco 灯泡厂质检悖论
            </h4>
            <p style={{ fontSize: '0.88rem', marginBottom: '0.4rem' }}>
              A 厂常规灯泡次品率 <strong><code>0.20%</code></strong>（优于 B 厂 <code>0.25%</code>），柔光灯泡次品率 <strong><code>0.55%</code></strong>（优于 B 厂 <code>0.60%</code>）——两项产品全赢。
            </p>
            <p style={{ fontSize: '0.88rem', marginBottom: 0 }}>
              但因 A 厂生产了 <code>2,000</code> 只高次品率的柔光灯泡而 B 厂只生产了 <code>1,000</code> 只，汇总 <code>3,000</code> 只后，A 厂总次品率 <strong><code>0.43%</code>（13/3000）反而高于 B 厂的 <code>0.37%</code>（11/3000）</strong>！
            </p>
          </div>
        </div>

        <CalloutBox kind="boundary" title="关键防线：到底什么时候看“分着的数据”，什么时候看“汇总的数据”？">
          <p>
            不要以为“永远只看分组数据”就是万能答案！辛普森悖论最烧脑的边界在于：<strong>统计学表格本身不会告诉你该用分表还是总表——只有“因果关系图”能告诉你答案：</strong>
          </p>
          <ul>
            <li>
              <strong>情况 A（混杂因子在因之前 → 必须看分组！）：</strong>“结石大小”决定了医生派哪个手术，同时影响治愈率。你自己是先知道结石大小、再选手术，所以<strong>必须看分层后的胜率</strong>（选开放手术 A）。
            </li>
            <li>
              <strong>情况 B（中介变量在因之后 → 必须看汇总！）：</strong>如果某降压药通过“降低血压”这个中间机制来救命，你把吃药后“血压正常组”和“血压偏高组”硬拆开，就会错误抹杀药物的真正降压功劳！此时反而应该看<strong>整体总效果</strong>。
            </li>
          </ul>
        </CalloutBox>
      </section>
    </>
  ),
  rigorousBasis: [
    {
      title: '辛普森反转的加权凸组合代数充要条件',
      kind: '数学定理/算法定义',
      formula:
        'P(Success | A) = w_A · P(S | A, Mild) + (1 - w_A) · P(S | A, Severe)\n其中 w_A = n_{A,Mild} / n_A。\n当 r_{A,Mild} > r_{B,Mild} 且 r_{A,Severe} > r_{B,Severe} 时，若组内差距适中而权重高度错配（w_A ≪ w_B 且 r_{Mild} > r_{Severe}），即严格出现 P(S | A) < P(S | B)。',
      summary:
        '汇总成功率为各亚组成功率的严格凸加权平均。当混杂变量（如病情严重度、院系竞争度、产品结构占比）同时强烈影响处理分配权重 (w_A vs w_B) 与基础结果水平时，总率排序可与全部亚组排序完全相反。',
      assumptions: '二元处理与二元/多元分层混杂因子构成的分层列联表模型。',
      boundaries:
        '执行严格随机对照试验（RCT）使两臂在各个混杂层级上的分配概率相等（w_A = w_B），即可在期望意义上彻底消除分配权重造成的辛普森反转。',
      citations: ['[Doc02-GrinsteadSnell, p.162 Exercise 30 Luxco]', '[Doc03-TK1974, p.1125-1127]'],
    },
    {
      title: '历史实证基准：UC Berkeley 1973 招生与 Charig 1986 肾结石研究',
      kind: '实证统计规律',
      formula:
        'Luxco (G&S p.162)：A_reg = 2/1000 (.20%) < B_reg = 5/2000 (.25%)；A_soft = 11/2000 (.55%) < B_soft = 6/1000 (.60%)；汇总 A = 13/3000 (.43%) > B = 11/3000 (.37%)\nKidney Stone (Charig 1986)：A_small = 81/87 (93.1%) > B_small = 234/270 (86.7%)；A_large = 192/263 (73.0%) > B_large = 55/80 (68.8%)；汇总 A = 273/350 (78.0%) < B = 289/350 (82.6%)',
      summary:
        '真实医疗、教育与工业质检数据中频繁出现因患者分诊偏好、申请人院系选择或产能配比导致的汇总反转现象，证明单看汇总相关性绝不能直接推出因果优劣。',
      assumptions: '非随机观测数据中的历史分配记录。',
      boundaries:
        '切忌机械套用“永远分层”：若分层变量是处理结果的下游中介变量或碰撞因子（Collider），错误分层反而会制造伪相关或掩盖真实因果效应。',
      citations: [
        '[Doc02-GrinsteadSnell, p.162]',
        '[外部公开实证/史实背景，非 Doc01–Doc07 原文：Charig et al. (1986) 肾结石与 Bickel et al. (1975) UC Berkeley 1973 案例；已登记 MISSING_SOURCES.md]',
      ],
    },
    {
      title: '因果推断 vs 纯粹相关性：控制混杂与参考组判断边界',
      kind: '学派争议/经验法则',
      formula: 'P(Y | do(X)) ≠ P(Y | X) （因果干预分布与被动观测条件分布本质不同）',
      summary:
        '仅靠联合概率分布 P(X, Y, Z) 无法唯一判定应该看 P(Y | X) 还是分层 P(Y | X, Z)，必须借助因果先验结构或 RCT 随机化干预（do 算子）来确认 Z 是否为处理前混杂因子。',
      assumptions: '存在未知或已知的因果有向无环图（DAG）结构先验。',
      boundaries:
        '观察性研究中即便控制了已观测混杂变量 Z，仍可能存在未观测的隐性混杂因子（如患者未记录在病历里的精神状态或社会经济地位）。',
      citations: ['[Doc02-GrinsteadSnell, p.162]', '[Doc03-TK1974, p.1126-1127]'],
    },
  ],
  quizzes: [
    {
      id: 'q1-simpson-essence',
      prompt:
        'A 班男生平均分高于 B 班男生，A 班女生平均分也高于 B 班女生，结果全班汇总平均分竟然是 B 班高于 A 班！最合理解释这一现象的原因是？',
      options: [
        '教务处把加减法算错了',
        'A 班内部基础相对较低的那一性别组人数占比极高（权重倾斜），把 A 班总平均分往下拉低了',
        '男生和女生合在一起会产生非线性相乘误差',
        '只要样本量大于 100 人，辛普森悖论就一定会消失',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '计算没有半点出错，两组数字完全真实，魔鬼藏在“各组人数权重不一样”里。',
        2: '合并平均分是严格线性的加权平均，不是非线性误差。',
        3: '样本量就算扩到 100 万人，只要两个学校/班级的男女生比例权重悬殊，辛普森悖论依然稳如泰山！',
      },
      intuitionExplanation:
        '假设整体上女生平均比男生考高 20 分：如果 B 班 90% 是女生、A 班 90% 是男生，哪怕 A 班的男生比 B 班男生厉害、A 班女生也比 B 班女生厉害，B 班凭借庞大的女生基数权重依然能把总分拉赢！',
    },
    {
      id: 'q2-berkeley-1973',
      prompt:
        '1973 年 UC Berkeley 研究生录取率统计显示全校男生录取 44%、女生仅 35%，但分系查看后大多数院系女生录取率并不低于男生。对女生来说，这一现象背后的真正机制是？',
      options: [
        '女生申请者更集中报考了本来录取名额就极为稀缺、男女录取率都很低的热门人文院系',
        '各个系的招生官在计算百分比时用了不同的公式',
        '男生全部参加了随机对照实验',
        '因为女生申请人数太少导致幸存者偏差',
      ],
      correctIndex: 0,
      optionFeedback: {
        1: '各系录取率都是标准的“录取人数 / 申请人数”，并没有换公式。',
        2: '大学申请是学生自由填报志愿，并非随机分配。',
        3: '所有申请者的结果都被完整记录下来了，这里没有被删掉的失败样本，问题出在“院系报考难度权重不同”。',
      },
      intuitionExplanation:
        '“报考院系”就是混杂因子：如果竞争最惨烈（整体只录 10%）的院系吸引了大量女生报考，而录取相对宽松（整体录 60%）的院系主要是男生报考，就会在汇总层面制造出“整体女生录取率低”的假象。',
    },
    {
      id: 'q3-rct-cure',
      prompt:
        '新药上市前，药企为什么要花巨资做“随机对照双盲试验（RCT）”，而不直接对比医院过去主动吃药的人和没吃药的人的康复率？',
      options: [
        '因为医院病历容易弄丢，重新收集一份更干净',
        '因为随机分组能在概率上把年龄、病情轻重、合并症等所有已知和未知混杂因子的权重拉齐（如 50/50 均衡），彻底斩断“病情越重越被派去吃新药”带来的辛普森反转',
        '因为 RCT 可以自动把药物有效率提高一倍',
        '因为双盲可以防止病人看到药品价格',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '就算电子病历一条不丢，非随机分配下病情轻重权重严重失衡，依然会得出完全相反的伪因果。',
        2: 'RCT 不能改变药效本身，它只是去掉混杂权重，让药效真实面目不被掩盖或夸大。',
        3: '双盲主要防止安慰剂心理效应和医生评估偏见，而“随机化（R）”才是消除混杂因子权重失衡的核心武器！',
      },
      intuitionExplanation:
        '真实世界里，医生总是把最险的重症塞给新疗法、把轻症留给老方案。随机抛硬币分配（RCT）强行让两组里的轻症、重症比例一模一样，等于把偏心权重归零！',
    },
    {
      id: 'q4-luxco-procurement',
      prompt:
        '你是某大型商超采购总监。数据团队汇报：“A 厂常规灯泡和柔光灯泡两个子型号的良品率都明显高于 B 厂，但两厂合并总良品率却是 B 厂更高（类似 Luxco 灯泡厂案例）！”假如你的超市按自己需要的常规/柔光比例下单采购，该选哪家厂？',
      options: [
        '选 B 厂，因为汇总总良品率更高才是硬道理',
        '选 A 厂！因为你的采购比例自己定，每个具体型号上都是 A 厂质量更好；B 厂总分高只是因为它自己过去生产了更多低故障率的常规型号而已',
        '两家厂一样好，随机抛硬币选一家',
        '把两个型号的灯拧在同一个灯座上再测一次',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '大坑！B 厂汇总高纯粹是“厂方自己生产配比不同”（多造了容易合格的常规款），当你向它采购高难度柔光款时，A 厂不良率 0.55% 照样稳胜 B 厂 0.60%！',
        2: '只要两个子型号 A 厂都占优，按你自己的固定采购篮子加权，A 厂综合良品率一定高于 B 厂！',
        3: '这无法改变各自单品的制造良率。',
      },
      intuitionExplanation:
        '问自己一句：“我真正采购的时候，是买具体的常规款和柔光款，还是买厂长自己库房里随机抓的一把？”只要两个分品类 A 都更优质，用你自己的采购权重一算，A 厂毫无悬念双料胜出！',
    },
  ],
};
