import type { LessonDefinition } from '../../../shell/types';
import { CalloutBox } from '../../../shell/ui/CalloutBox';
import { Fig05SimpsonParadox } from '../components/Fig05SimpsonParadox';

export const lesson05: LessonDefinition = {
  id: 'lesson-05-simpson-paradox',
  number: 5,
  shortTitle: '辛普森悖论与因果分辨',
  title: '第 5 课：辛普森悖论与因果分辨——为何分组全胜，汇总却反败？',
  tagline:
    '同一组真实数据在每个细分亚组中均由方案 A 胜出，合并总榜后却变成方案 B 领先——背后的推手是混杂因子对样本权重的倾斜。',
  estimatedMinutes: 16,
  coreTakeaway:
    '总成功率是各亚组成功率的加权平均。当混杂变量同时影响分组分配权重与基准成功率时，直接合并数据会触发方向反转的辛普森悖论；须借助分层分析或随机对照试验（RCT）辨别真实因果。',
  visualMode: 'diagram',
  renderBody: () => (
    <>
      <section className="lesson-section">
        <h2>1. 1986 年肾结石统计：分组全胜为何汇总落败</h2>
        <p>
          1986 年《英国医学杂志》（BMJ）发表了 Charig 等人的肾结石治疗统计，对比<strong>方案 A（传统开放手术）</strong>与<strong>方案 B（微创经皮穿刺）</strong>。按全院汇总看，方案 B 成功率 <strong><code>83%</code></strong>（289/350），高于方案 A 的 <strong><code>78%</code></strong>（273/350）。但按结石大小拆开后，排序完全逆转：
        </p>

        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>病情亚组</th>
                <th>方案 A（开放手术）</th>
                <th>方案 B（微创穿刺）</th>
                <th>单组胜出方</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>轻症（小结石）</strong></td>
                <td className="num"><strong>93%</strong> (81 / 87)</td>
                <td className="num">87% (234 / 270)</td>
                <td><strong>方案 A（+6.4 个百分点）</strong></td>
              </tr>
              <tr>
                <td><strong>重症（大结石）</strong></td>
                <td className="num"><strong>73%</strong> (192 / 263)</td>
                <td className="num">69% (55 / 80)</td>
                <td><strong>方案 A（+4.3 个百分点）</strong></td>
              </tr>
              <tr>
                <td><strong>直接汇总总计</strong></td>
                <td className="num">78% (273 / 350)</td>
                <td className="num"><strong>83%</strong> (289 / 350)</td>
                <td style={{ color: 'var(--accent-danger)' }}><strong>总榜反转为方案 B 领先</strong></td>
              </tr>
            </tbody>
          </table>
        </div>

        <CalloutBox kind="intuition" title="权重倾斜机制：方案 A 接手了绝大多数重症病例">
          <p>
            对照表格分母即可厘清原因：治愈率更高的小结石病例大多被分诊至微创方案 B（<code>270</code> 人对 <code>87</code> 人），而高难度的重症大结石则主要交由开放手术 A 处理（<code>263</code> 人对 <code>80</code> 人）。
          </p>
          <p>
            代数上，总成功率等于各亚组的凸加权平均：<code>P(成功) = w · r_轻症 + (1 − w) · r_重症</code>。当两方案在组内的真实差距适中，而混杂因子（病情轻重）使权重 <code>w</code> 严重倒挂时，汇总结果必然反转，反映的不再是疗效优劣而是接诊难度差异。
          </p>
          <p>
            临床试验之所以依赖<strong>随机对照试验（RCT）</strong>，正是通过随机分组在期望上令两组的权重 <code>w</code> 强制相等，从而彻底切断混杂因子与处理分配的关联。
          </p>
        </CalloutBox>
      </section>

      <section className="lesson-section">
        <h2>2. 图解辛普森反转几何向量与因果 DAG 决策树</h2>
        <p>
          以下两张图解以向量斜率直示分组领先与汇总反转的几何机理，并用因果 DAG 区分混淆因子与中介因子。
        </p>

        <Fig05SimpsonParadox />
      </section>

      <section className="lesson-section">
        <h2>3. 同构案例与因果判断边界</h2>

        <div className="compare-grid">
          <div className="compare-card">
            <h4 style={{ marginBottom: '0.45rem', color: 'var(--accent-primary)' }}>
              1973 年 UC Berkeley 研究生录取统计
            </h4>
            <p style={{ fontSize: '0.88rem', marginBottom: 0 }}>
              当年全校总录取率为男生 <strong><code>44%</code></strong>、女生 <strong><code>35%</code></strong>。Bickel 等人（1975）逐系核查发现，多数院系女生录取率与男生持平甚至略高；汇总落差源于女性申请者高度集中于录取率极低的热门人文社科系。
            </p>
          </div>
          <div className="compare-card">
            <h4 style={{ marginBottom: '0.45rem', color: 'var(--accent-positive)' }}>
              Luxco 灯泡厂质检算例（G&amp;S 教材）
            </h4>
            <p style={{ fontSize: '0.88rem', marginBottom: 0 }}>
              A 厂常规款次品率 <strong><code>0.20%</code></strong>（优于 B 厂 <code>0.25%</code>），柔光款 <strong><code>0.55%</code></strong>（优于 B 厂 <code>0.60%</code>）。但因 A 厂生产了更多高次品率的柔光款（2,000 只 vs 1,000 只），汇总总次品率 <strong><code>0.43%</code> 反而高于 B 厂的 <code>0.37%</code></strong>。
            </p>
          </div>
        </div>

        <CalloutBox kind="boundary" title="关键边界：因果结构决定该看分组还是看汇总">
          <p>
            仅凭统计表格本身无法决定采用分表还是总表，必须依据变量间的<strong>因果方向</strong>判断：
          </p>
          <ul>
            <li>
              <strong>处理前混杂因子 → 必须看分组：</strong>结石大小在手术决策之前既影响医生分诊又影响治愈率，患者选疗法时须看分层成功率（选择方案 A）。
            </li>
            <li>
              <strong>处理后中介变量 → 必须看汇总：</strong>若降压药通过降低血压这一中间路径提升存活率，强行按服药后的血压分组会抵消药物的真实作用，此时应看整体汇总效果。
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
        'A 班男生平均分高于 B 班男生，A 班女生平均分也高于 B 班女生，但全班汇总平均分却是 B 班高于 A 班。最合理解释这一现象的原因是？',
      options: [
        '汇总加减法出现计算错误',
        'A 班内部基准分较低的那一性别组人数占比显著更高（权重倾斜），拉低了 A 班汇总均分',
        '男女成绩合并会产生非线性乘法误差',
        '只要样本量大于 100 人，辛普森悖论便会消失',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '各组统计均可完全精确，反转根源在于两班内部构成权重不同。',
        2: '汇总均分是严格的线性加权平均，不存在非线性误差。',
        3: '无论样本扩至多大，只要亚组权重分布悬殊，辛普森反转依然成立。',
      },
      intuitionExplanation:
        '若整体上女生均分显著高于男生，而 B 班女生占比远高于 A 班，即使 A 班男女单项皆胜，B 班仍可凭借高分亚组权重赢得汇总均分。',
    },
    {
      id: 'q2-berkeley-1973',
      prompt:
        '1973 年 UC Berkeley 研究生全校总录取率为男生 44%、女生 35%，但分系核查后多数院系女生录取率并不低于男生。背后的真实机制是什么？',
      options: [
        '女性申请者更集中报考了整体录取率极低的热门人文社科系',
        '各院系采用了不同口径计算录取百分比',
        '男生申请全部经过随机对照分配',
        '女生申请样本过少触发了幸存者偏差',
      ],
      correctIndex: 0,
      optionFeedback: {
        1: '各系录取率均采用统一的“录取人数 ÷ 申请人数”口径。',
        2: '申请志愿由学生自主填报，并非随机分配。',
        3: '全部申请结果均在册，无样本删失，偏差来自报考院系难度的权重差异。',
      },
      intuitionExplanation:
        '报考院系作为混杂因子，同时关联申请者性别分布与院系基准录取率，从而在汇总层面制造了方向反转。',
    },
    {
      id: 'q3-rct-cure',
      prompt:
        '新药上市前为何须执行随机对照试验（RCT），而非直接对比医院历史病历中主动服药与未服药患者的康复率？',
      options: [
        '医院历史病历容易遗失，须重新采集',
        '随机分组在期望上将年龄、病情轻重等已知及未知混杂因子的权重拉平，切断“重症倾向用新药”造成的辛普森反转',
        'RCT 能自动将药物真实疗效提升一倍',
        '双盲设计主要防止患者获知药品定价',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '即便历史病历完整无缺，非随机分诊仍会导致严重混杂偏差。',
        2: 'RCT 不改变药效本身，而是剥离混杂权重以还原真实因果效应。',
        3: '双盲控制心理与评估偏见，而随机化（R）才是拉平混杂因子权重的核心机制。',
      },
      intuitionExplanation:
        '观察性医疗数据中医生倾向把重症分配给新疗法；随机分组强行令两组病情构成一致，从而消除了权重倾斜。',
    },
    {
      id: 'q4-luxco-procurement',
      prompt:
        '类似 Luxco 灯泡厂算例：A 厂常规款与柔光款良品率均优于 B 厂，但合并总良品率却是 B 厂更高。若超市按自身固定的型号配比下单采购，应选哪家厂？',
      options: [
        '选 B 厂，以历史汇总良品率为准',
        '选 A 厂——采购比例由买方自行决定，A 厂在每个具体型号上质量皆优，B 厂汇总较高仅源于其历史产量偏向低故障常规款',
        '两厂表现一致，随机择一即可',
        '把两款灯泡混装在同一灯座复测',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: 'B 厂总良品率偏高仅因其自身历史产能配比偏向常规款；在买方任意固定采购篮子下，A 厂综合良品率均严格占优。',
        2: '只要每一子型号 A 厂均更优，按同一买方权重加权后 A 厂必然胜出。',
        3: '测试方式不改变各型号本身的制造良率。',
      },
      intuitionExplanation:
        '采购按具体型号加权下单而非随机抽取厂商库存；两款单项皆优的 A 厂，在买方固定配比下必然呈现更高综合良品率。',
    },
  ],
};
