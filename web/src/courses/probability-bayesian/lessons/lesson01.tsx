import type { LessonDefinition } from '../../../shell/types';
import { CalloutBox } from '../../../shell/ui/CalloutBox';
import { Sim01BaseRateGrid } from '../components/Sim01BaseRateGrid';

export const lesson01: LessonDefinition = {
  id: 'lesson-01-base-rate-fallacy',
  number: 1,
  shortTitle: '基础率谬误与假阳性',
  title: '第 1 课：基础率谬误与体检假阳性——为什么 99% 准度不等于 99% 患病？',
  tagline:
    '面对罕见病筛查的阳性报告，直觉往往直接套用检测准确率；但忽略人群基础率后，绝大多数阳性结果实为健康人群的误报。',
  estimatedMinutes: 15,
  coreTakeaway:
    '人类直觉偏好依据“相似度”作判断（代表性启发式），却常遗漏先验基础率。将抽象百分比还原为 10,000 人的自然频率分布，能够直观厘清假阳性淹没机制与司法中的“检察官谬误”。',
  visualMode: 'interactive',
  renderBody: () => (
    <>
      <section className="lesson-section">
        <h2>1. 一道难倒逾半数医学生的体检概率题</h2>
        <p>
          假设你接受了一项罕见癌症筛查，结果呈<strong>阳性（Positive）</strong>。该疾病在普通人群中的真实患病率（基础率）仅为 <strong><code>0.1%</code></strong>。
        </p>
        <p>
          检测本身颇为精准：真患者测出阳性的灵敏度达 <strong><code>99%</code></strong>，健康人仅 <strong><code>5%</code></strong> 会被误报为阳性（特异度 <code>95%</code>）。
        </p>
        <p>
          拿到阳性报告后，你真正患病的概率是多少？实证调查显示，逾半数医学生与临床医生凭直觉回答“90% 以上”或“50% 以上”，而严格答案仅为 <strong><code>1.9%</code></strong>——约 50 个阳性里只有 1 个真患者。
        </p>

        <CalloutBox kind="intuition" title="自然频率法：把百分比还原成 10,000 个具体样本">
          <p>
            抽象百分比隐藏了分母体量差异。若直接考察 <strong><code>10,000</code> 名受检者</strong>，人数分布一目了然：
          </p>
          <ul>
            <li>
              <strong>真实患病者（<code>0.1%</code>）：</strong>共 <strong><code>10</code> 人</strong>；按 <code>99%</code> 灵敏度，约 <strong><code>10</code> 人</strong>测出阳性（真阳性 <code>TP</code>）。
            </li>
            <li>
              <strong>健康受检者（<code>99.9%</code>）：</strong>高达 <strong><code>9,990</code> 人</strong>；即便误报率仅 <code>5%</code>，仍有 <code>9,990 × 5% ≈ 500</code> 人被误报为阳性（假阳性 <code>FP</code>）。
            </li>
          </ul>
          <p>
            汇总全部阳性者共 <code>10 + 500 = 510</code> 人，其中真患者约占 <code>10 ÷ 510</code>、精确折算仅 <strong><code>1.94%</code></strong>，其余逾 <strong><code>98%</code></strong> 均为健康误报。
          </p>
        </CalloutBox>
        <p>
          统计学中，阳性报告对应的真实患病概率称为<strong>阳性预测值（PPV）</strong>，记作 <code>P(患病 | +)</code>；阴性报告对应的健康概率称为<strong>阴性预测值（NPV）</strong>。竖线 <code>|</code> 表示给定前提，检测灵敏度 <code>P(+ | 患病)</code> 与 <code>P(患病 | +)</code> 条件方向相反，绝不能互换。
        </p>
      </section>

      <section className="lesson-section">
        <h2>2. 互动模拟：在万人点阵图中观察假阳性淹没与复检效应</h2>
        <p>
          患病率升到多高，阳性报告才真正值得警惕？独立复检一次又能压低多少误报？调节下方参数观察万人点阵的逆转。
        </p>

        <Sim01BaseRateGrid />
      </section>

      <section className="lesson-section">
        <h2>3. 忽视基础率的心理机制：代表性启发式与合取谬误</h2>
        <p>
          1974 年，Kahneman 与 Tversky 在《Science》发表研究，揭示人类习惯依据个体与刻板印象的相似程度估算概率——即<strong>代表性启发式</strong>，从而系统性忽略群体基础率。
        </p>

        <div className="compare-grid">
          <div className="compare-card">
            <h4 style={{ marginBottom: '0.45rem', color: 'var(--accent-primary)' }}>
              工程师 vs 律师实验（T&amp;K, 1974）
            </h4>
            <p style={{ fontSize: '0.88rem', marginBottom: '0.4rem' }}>
              实验告知两组受试者群体比例分别为 <strong>70% 工程师 / 30% 律师</strong> 与 <code>30% / 70%</code>，随后给出一段毫无诊断力的中性素描。
            </p>
            <p style={{ fontSize: '0.88rem', marginBottom: 0 }}>
              两组受试者的判断中位数均落在 <strong><code>50%</code></strong>，完全无视先验比例；只有在不提供任何性格素描时，回答才与 <code>0.70</code>、<code>0.30</code> 对齐。
            </p>
          </div>
          <div className="compare-card">
            <h4 style={{ marginBottom: '0.45rem', color: 'var(--accent-danger)' }}>
              Linda 问题与合取谬误（~85% 错判）
            </h4>
            <p style={{ fontSize: '0.88rem', marginBottom: '0.4rem' }}>
              受试者读完“Linda 31 岁、哲学专业、热衷社会正义”的描述后，被问及“银行出纳员”与“银行出纳员<strong>且</strong>是女权主义者”何者概率更高。
            </p>
            <p style={{ fontSize: '0.88rem', marginBottom: 0 }}>
              约 <strong><code>85%</code></strong> 错选后者。美国综合社会调查（GSS）显示女性银行出纳员占 <strong><code>21.9%</code></strong>，同时满足两项仅 <strong><code>0.86%</code></strong>——交集概率永远不会超过单一事件。
            </p>
          </div>
        </div>
      </section>

      <section className="lesson-section">
        <h2>4. 司法中的条件概率倒置与参照群体边界</h2>
        <CalloutBox kind="case" title="真实历史案例：1968 年加州最高法院推翻 People v. Collins">
          <p>
            1964 年洛杉矶发生抢劫案，目击者描述了一对具有六项外观特征的男女。控方请数学教授将六项未经实证臆估的频率直接相乘，得出随机匹配概率为 <code>1 / 12,000,000</code>，并据此向陪审团宣称“被告无辜的概率仅为一千二百万分之一”。
          </p>
          <p>
            <strong>1968 年加州最高法院推翻该定罪</strong>，指出两项根本错误：其一，六项特征并非相互独立且缺乏实证数据支撑；其二，控方犯了<strong>检察官谬误</strong>——将“无辜者碰巧匹配特征的概率 <code>P(特征 | 无辜)</code>”倒置成了“匹配特征者无辜的概率 <code>P(无辜 | 特征)</code>”。
          </p>
        </CalloutBox>

        <CalloutBox kind="boundary" title="参照群体边界：无症状普查不同于高危专病门诊">
          <p>
            基础率并非固定不变，而取决于被测者所属的参照人群。无症状全人群普查的患病率可低至 <code>0.1%</code>，但出现明显临床症状走进专科门诊的患者，先验基础率往往已升至 <code>10%–30%</code>。
          </p>
          <p>
            当先验基础率升至 <code>10%</code> 时，同一套筛查试剂的 <code>PPV</code> 会随之跃升至 <code>68%</code> 以上——筛查工具本身没有失效，关键在于是否用对了参照人群。
          </p>
        </CalloutBox>
      </section>
    </>
  ),
  rigorousBasis: [
    {
      title: '贝叶斯阳性预测值（PPV）与自然频率分解恒等式',
      kind: '数学定理/算法定义',
      formula:
        'PPV = P(D | +) = [P(D)·P(+ | D)] / [P(D)·P(+ | D) + P(~D)·P(+ | ~D)]\nGrinstead & Snell 例 4.17：P(C)=0.001, Sens=0.99, Spec=0.95 ⇒ P(+)=0.05094, PPV = 0.00099/0.05094 ≈ 0.01943 (1.9%)',
      summary:
        '当基础率 P(D) 远小于假阳性率 P(+ | ~D) = 1 - Spec 时，健康人群体量 (1 - P(D)) 会制造出远超真阳性的假阳性数量，导致单一阳性结果的真实患病概率 PPV 极低。连续执行两次条件独立检测可将假阳性率降至 (1 - Spec1)(1 - Spec2)。',
      assumptions:
        '先验患病率准确代表被测者所属参照群体；复检情景要求两次检测在给定真实健康状态下条件独立（若两次错因相同则无法相乘缩减）。',
      boundaries:
        '当检测用于高症状风险人群（P(D) 显著升高）或采用串联独立确认检测时，PPV 会大幅提高；切忌忽视基础率或对非独立重复检测直接连乘假阳性率。',
      citations: ['[Doc02-GrinsteadSnell, p.155-156]', '[Doc01-ThinkBayes2, Ch.1-2 L280-L510]'],
    },
    {
      title: '代表性启发式导致的基础率忽视与合取谬误',
      kind: '实证统计规律',
      formula: '概率单调性硬约束：P(A ∩ B) ≤ min(P(A), P(B))',
      summary:
        'Tversky & Kahneman (1974) 实验证明，当给出哪怕毫无诊断力（LR=1）的人格素描时，受试者对工程师/律师占比的判断中位数均坍缩至 0.50，无视 70/30 vs 30/70 先验。Linda 实验中 ~85% 受试者违背交集单调性，美国 GSS 实测女性银行出纳员占比 0.219 vs 同时为女权主义者仅 0.0086。',
      assumptions: '人类在时间或信息有限下的直觉启发式判断范式。',
      boundaries:
        '当直接以自然频率表（如“10,000 人中有多少人”）而非抽象百分比呈现，或完全不给出误导性刻板印象描述时，人类判断偏差显著减轻。',
      citations: ['[Doc03-TK1974, p.1124-1126]', '[Doc01-ThinkBayes2, Ch.1 L390-L470]'],
    },
    {
      title: '独立性误用与司法“检察官谬误”（People v. Collins）',
      kind: '数学定理/算法定义',
      formula: 'P(E | H0) ≠ P(H0 | E)；相互独立要求所有非空子集均满足 P(∩_{i∈S} A_i) = ∏_{i∈S} P(A_i)',
      summary:
        '1968 年加州最高法院推翻抢劫案定罪，指出检方把多项高度相关的目击特征强行按独立事件连乘（得出 1/12,000,000），并把给定无辜时撞衫的条件概率 P(匹配|无辜) 偷换为给定匹配时无辜的后验概率 P(无辜|匹配)。此外任意素数大小（如 53 张牌）等概率空间中不存在任何一对独立非空真子集。',
      assumptions: '经典概率论条件概率与事件相互独立定义。',
      boundaries:
        '在任何刑事取证或风控模型中，必须使用真实人群先验规模（如百万人口大都市里哪怕百万分之一也有数个匹配者），并严查特征间的相关性。',
      citations: ['[Doc02-GrinsteadSnell, p.148-149, p.161-162, p.168]'],
    },
  ],
  quizzes: [
    {
      id: 'q1-screening-ppv',
      prompt:
        '某传染病在普通市民中的真实感染率仅为 0.2%。快筛试纸灵敏度 99%、特异度 98%（健康人误报率 2%）。随机参加普查测出阳性后，真实感染概率最接近哪一项？',
      options: [
        '大约 98%，因为试纸误报率只有 2%',
        '大约 9% 左右（10,000 人里约 20 个真病人 vs 约 200 个健康误报）',
        '大约 50%，阳性与阴性对半开',
        '正好 0.2%，检测结果不能改变概率',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '此处倒置了条件概率：2% 是健康人群中被误报的比例（分母为 9,980 名健康人），而非阳性者中健康人的比例。',
        2: '健康人基数比患者多近 500 倍，假阳性数量远超真阳性，PPV 远低于 50%。',
        3: '阳性结果具有约 50 倍的区分力度，已将感染概率从 0.2% 推高至约 9%，只是起点过低尚不足以达到 90%。',
      },
      intuitionExplanation:
        '在 10,000 人中，20 名真患者几乎全呈阳性，而 9,980 名健康人按 2% 误报产生约 200 名假阳性，因此 PPV 约为 20 ÷ 220 ≈ 9.1%。',
    },
    {
      id: 'q2-prosecutor-fallacy',
      prompt:
        '某 500 万人口城市发生案件，嫌疑人与现场罕见 DNA 特征吻合（随机匹配概率 P(匹配|无辜) = 1 / 1,000,000）。控方据此称“被告无辜的概率只有百万分之一”。该推论犯了什么错误？',
      options: [
        '没有错误，P(无辜|匹配) 与 P(匹配|无辜) 在数学上相等',
        '犯了检察官谬误：将 P(匹配|无辜) 倒置为 P(无辜|匹配)；在 500 万人口中平均有 5 名无辜者碰巧匹配，若无其他证据，无辜概率仍约 5/6',
        '犯了大数定律谬误，500 万人样本过小',
        '犯了幸存者偏差，因为死者无法提供样本',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '条件概率一般不可互换，P(A | B) 与 P(B | A) 分母完全不同。',
        2: '问题不在于样本过小，而在于忽略了 500 万城市人口基数（期望 5 名无辜匹配者与 1 名真凶）。',
        3: '此处不涉及删失样本筛选，核心错误是忽略先验基数并倒置条件概率。',
      },
      intuitionExplanation:
        '在 500 万人口中，百万分之一的罕见特征平均会自然匹配约 5 名无辜市民；若缺乏其他独立证据，匹配者中无辜占比约为 5/6（83.3%）。',
    },
    {
      id: 'q3-linda-conjunction',
      prompt:
        '某顾问声称“这只基金今年跑赢大盘的概率是 40%，而它今年既跑赢大盘、又重仓新能源夺冠的概率高达 65%”。仅凭概率公理即可识别哪项逻辑矛盾？',
      options: [
        '基金历史业绩不能预测未来',
        '任何交集事件的概率 P(A ∩ B) 均不可能大于单一事件 P(A)（40%）',
        '65% 与 40% 相加超过了 100%',
        '新能源行业波动率过大，不适用正态分布',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '金融经验之外，该说法直接违背最基本的集合单调性公理。',
        2: '两个事件并非互斥，其概率之和不必等于 100%。',
        3: 'P(A ∩ B) ≤ P(A) 对任意概率分布均成立，与分布形状无关。',
      },
      intuitionExplanation:
        '合取谬误违背集合包含关系：同时满足两项条件的结果必然是单一条件的子集，其概率永远不可能大于母集。',
    },
    {
      id: 'q4-confirmatory-test',
      prompt:
        '在 0.1% 极低患病率普查中，医院继续使用误报率 1% 的初筛试剂，但规定“凡初筛阳性者，换用原理完全独立的试剂再复检一次”。这一做法为何能大幅压低假阳性？',
      options: [
        '二次复检改变了全市人群的真实患病率',
        '第一轮先剔除 99% 健康人，第二轮对极少数初筛阳性做独立过滤，使联合假阳性率降至 1% × 1% = 0.01%',
        '复检会使真病人的灵敏度自动升至 100%',
        '重复测试主要是为了缓解受检者焦虑',
      ],
      correctIndex: 1,
      optionFeedback: {
        0: '复检不改变人群基础患病率，改变的是进入确诊名单的联合筛选门槛。',
        2: '串联检测会轻微降低综合灵敏度（Sens1 × Sens2），但只要单项灵敏度较高，总灵敏度依然稳健。',
        3: '关键前提在于两次检测原理相互独立，从而使假阳性率相乘缩减。',
      },
      intuitionExplanation:
        '两轮条件独立筛选将 9,990 名健康人中的误报由约 100 人进一步压缩至约 1 人，而真患者仍保留约 10 人，PPV 由此跃升至 90% 以上。',
    },
  ],
};
