import type { CourseDefinition } from '../../shell/types';
import { lesson01 } from './lessons/lesson01';
import { lesson02 } from './lessons/lesson02';
import { lesson03 } from './lessons/lesson03';
import { lesson04 } from './lessons/lesson04';
import { lesson05 } from './lessons/lesson05';
import { lesson06 } from './lessons/lesson06';
import { lesson07 } from './lessons/lesson07';
import { lesson08 } from './lessons/lesson08';
import { lesson09 } from './lessons/lesson09';
import { lesson10 } from './lessons/lesson10';

export const probabilityBayesianCourse: CourseDefinition = {
  slug: 'probability-bayesian',
  title: '概率、贝叶斯与反直觉决策 · 图解与互动课',
  subtitle:
    '从“99% 准的体检为何九成是误报”到三门问题、肥尾黑天鹅、前景理论、多臂老虎机与合作演化：精选 4 个核心互动模拟 + 6 节多维度图解',
  description:
    '专为零数理门槛学习者打造。采用精选 4 个核心数学互动模拟（基础率假阳性、蒙提霍尔三门协议、肥尾黑天鹅、多臂老虎机探索与利用）+ 6 节多维度图解，系统讲透贝叶斯赔率更新、二战战机与基金幸存者偏差、辛普森反转与因果 DAG、大数定律与均值回归、前景理论四重风险态度及重复囚徒困境的合作演化。',
  audience: '零数理门槛 · 工程/产品/投资与理性决策学习者',
  accentTag: '概率与决策 · 6 图解 + 4 互动',
  level: '101 基础地基',
  category: '概率与决策',
  prerequisites: [],
  recommendedOrder: 4,
  concepts: [
    {
      term: '基础率谬误 (Base-Rate Fallacy)',
      summary: '大脑过度看重具体特征或检测准确率，而忘记先看目标事件在人群中的底层比例（先验基数）。',
      lessonId: 'lesson-01-base-rate-fallacy',
      aliases: ['Base-Rate Neglect', '先验忽视', '代表性启发式', 'T&K 1974'],
    },
    {
      term: '假阳性 vs 阳性预测值 (PPV & 自然频率法)',
      summary: '把抽象百分比拆成“10,000 人里多少真病人、多少健康误报”，一眼算清阳性报告的真实可信度。',
      lessonId: 'lesson-01-base-rate-fallacy',
      aliases: ['假阳性', 'PPV', '阳性预测值', '自然频率法', '检察官谬误'],
    },
    {
      term: '贝叶斯因子与赔率更新 (Bayes Factor & Odds)',
      summary: '后验赔率 = 先验赔率 × 似然比 K；只有同时比较目标假设与对照假设下证据出现的比例，信念才能理性进化。',
      lessonId: 'lesson-02-bayesian-updating',
      aliases: ['贝叶斯因子', 'Bayes Factor', '似然比', '先验', '后验', 'Deciban'],
    },
    {
      term: '共轭先验 (Beta-Binomial Conjugate)',
      summary: '用 Beta(α, β) 把历史经验写成伪计数，新观测只需直接相加即可给出后验均值与 90% 置信区间。',
      lessonId: 'lesson-02-bayesian-updating',
      aliases: ['共轭先验', 'Beta-Binomial', '拉普拉斯继承律', '数据淹没先验'],
    },
    {
      term: '蒙提霍尔问题与条件信息协议 (Monty Hall)',
      summary: '经典三门换门胜率 2/3（N 门开 N−2 扇空门为 (N−1)/N）；若主持人健忘随机开门则退回 1/2。',
      lessonId: 'lesson-03-monty-hall',
      aliases: ['蒙提霍尔', '三门问题', 'Monty Hall', '条件概率', '信息生成机制'],
    },
    {
      term: '幸存者偏差与 Wald 逆向推理 (Survivorship Bias)',
      summary: '只看活着飞回来的战机或未清盘的基金，会因淘汰阈值掩盖致命弱点或系统性虚高平均收益。',
      lessonId: 'lesson-04-survivorship-bias',
      aliases: ['幸存者偏差', '选择偏差', 'Abraham Wald', '基金清盘', '前视偏差'],
    },
    {
      term: '辛普森悖论与混杂因子 (Simpson’s Paradox)',
      summary: '各亚组全胜却在总榜倒输，根源在于隐藏混杂变量篡改了加权人数；RCT 随机对照可消除分配偏倚。',
      lessonId: 'lesson-05-simpson-paradox',
      aliases: ['辛普森悖论', '混杂因子', 'Simpson', 'RCT', '因果推断'],
    },
    {
      term: '大数定律与 1/√N 收敛代价 (LLN)',
      summary: '大数定律压缩的是相对比例误差（按 1/√N 慢速衰减），而非把“正面−反面”的绝对领先差拉回零。',
      lessonId: 'lesson-06-lln-reversion-gambler',
      aliases: ['大数定律', 'LLN', '反正弦律', '随机游走', '切比雪夫不等式'],
    },
    {
      term: '赌徒谬误 (Gambler’s Fallacy)',
      summary: '误以为独立随机事件会自我找补平衡（如连开 26 次黑后下把必出红），实质上硬币与轮盘毫无记忆。',
      lessonId: 'lesson-06-lln-reversion-gambler',
      aliases: ['赌徒谬误', '小数定律', '蒙特卡洛 1913', '独立性'],
    },
    {
      term: '均值回归 (Regression to the Mean)',
      summary: '当绩效包含随机噪声时，极端高分或极差表现后的下一次测量会自动向均值回缩，与奖惩因果无关。',
      lessonId: 'lesson-06-lln-reversion-gambler',
      aliases: ['均值回归', '飞行教官错觉', '随机噪声'],
    },
    {
      term: '帕累托肥尾与高斯薄尾 (Fat Tails vs Gaussian)',
      summary: '正态尾部呈指数平方急速归零；帕累托幂律中尾部指数 α 越小尾巴越肥，当 α ≤ 2 时方差发散、α ≤ 1 时连均值都不存在，正态风控失效。',
      lessonId: 'lesson-07-normal-vs-fat-tail',
      aliases: ['肥尾分布', '帕累托', 'Pareto', '黑天鹅', 'LTCM 1998'],
    },
    {
      term: '柯西分布均值发散反例 (Cauchy Distribution)',
      summary: '无期望、无方差的病态厚尾分布：无论采样多少万次求算术平均，其分布依然与单次样本完全相同。',
      lessonId: 'lesson-07-normal-vs-fat-tail',
      aliases: ['柯西分布', 'Cauchy', '大数定律失效', '中心极限定理边界'],
    },
    {
      term: '前景理论与参考点依赖 (Prospect Theory)',
      summary: '人脑以相对参考点的盈亏变化而非终局总财富做决策，在收益区厌恶风险、在损失区反而赌命寻求风险。',
      lessonId: 'lesson-08-prospect-theory',
      aliases: ['前景理论', 'Prospect Theory', '反射效应', '确定性效应', 'Allais 悖论'],
    },
    {
      term: '损失厌恶与概率权重 (Loss Aversion & π(p))',
      summary: '亏钱痛苦约是等额赚钱快感的两倍以上（S 型价值曲线），且极小概率被高估导致同时买彩票和买保险。',
      lessonId: 'lesson-08-prospect-theory',
      aliases: ['损失厌恶', '概率权重', 'K&T 1979', '四重风险态度'],
    },
    {
      term: '探索 vs 利用困境与多臂老虎机 (Multi-Armed Bandit)',
      summary: '在边试错边获益的序列决策中，纯贪心容易被早期假甜头永久锁死在劣臂，产生线性增长的累积遗憾。',
      lessonId: 'lesson-09-multi-armed-bandit',
      aliases: ['多臂老虎机', '探索 vs 利用', 'Exploration-Exploitation', '累积遗憾'],
    },
    {
      term: 'UCB1 上置信界算法 (Upper Confidence Bound)',
      summary:
        '乐观面对不确定性：给拉动次数少的臂发放 √(2ln t / N_i) 探索红利（N_i 越小红利越高），实现随步数温和对数级增长的 O(ln n) 最优遗憾。',
      lessonId: 'lesson-09-multi-armed-bandit',
      aliases: ['UCB1', 'UCB', 'Lai-Robbins 下界', '纯粹探索冲突'],
    },
    {
      term: '汤普森采样 (Thompson Sampling)',
      summary: '按各臂真实回报率当前后验分布随机抽样并拉取最高样本，天然把贝叶斯更新与动态试错融为一体。',
      lessonId: 'lesson-09-multi-armed-bandit',
      aliases: ['Thompson Sampling', 'TS', '概率匹配', '后验采样'],
    },
    {
      term: '重复囚徒困境与未来阴影 (Iterated Prisoner’s Dilemma)',
      summary: '单次博弈背叛占优；一旦未来继续见面的概率 w 足够高，长期合作回报便能压倒一次性背叛诱惑。',
      lessonId: 'lesson-10-iterated-prisoners-dilemma',
      aliases: ['重复囚徒困境', 'IPD', '未来的阴影', 'Axelrod 1980'],
    },
    {
      term: '一报还一报与噪声宽容 (TFT vs GTFT / TF2T)',
      summary: 'TFT 凭善良、可激怒、宽容、清晰夺冠但对噪声零容错；现实误判下需靠慷慨宽容（GTFT/TF2T）防互撕死锁。',
      lessonId: 'lesson-10-iterated-prisoners-dilemma',
      aliases: ['一报还一报', 'TFT', 'Tit for Tat', '回声灾难', 'TF2T', 'GTFT'],
    },
    {
      term: '演化稳定策略与集群入侵 (ESS)',
      summary:
        '在“双方合作各拿 3 分、单方背叛拿 5 分”的经典支付 (5,3,1,0) 下，要求未来继续见面概率 w ≥ 2/3 时 TFT 成为演化稳定策略；冷酷世界里合作者须靠小集群抱团才能站稳脚跟。',
      lessonId: 'lesson-10-iterated-prisoners-dilemma',
      aliases: ['演化稳定策略', 'ESS', '棘轮定理', '集群入侵'],
    },
  ],
  sourceInfo: {
    totalSources: 7,
    totalChunks: 119,
    coveragePct: 100,
    totalSourceChars: 2119512,
    summaryLabel:
      '已 100% 逐块无损通读的 7 份完整开源教材与诺奖级一手原论文（21,769 行全本 + 718 页 PDF / 119/119 分块）：',
    sourceList: [
      {
        code: '[Doc01-ThinkBayes2]',
        title: 'Allen B. Downey — Think Bayes: Bayesian Statistics in Python (2e)',
        detail: '21,769 行全本 Markdown · 44 分块',
      },
      {
        code: '[Doc02-GrinsteadSnell]',
        title: 'Charles M. Grinstead & J. Laurie Snell — Introduction to Probability',
        detail: '518 页 Dartmouth / AMS 完整开源教材 PDF · 49 分块',
      },
      {
        code: '[Doc03-TK1974]',
        title: 'Amos Tversky & Daniel Kahneman (1974) — Judgment under Uncertainty: Heuristics and Biases',
        detail: '9 页 Science 全文 PDF · 4 分块',
      },
      {
        code: '[Doc04-KT1979]',
        title: 'Daniel Kahneman & Amos Tversky (1979) — Prospect Theory: An Analysis of Decision under Risk',
        detail: '30 页 Econometrica 全文 PDF · 5 分块',
      },
      {
        code: '[Doc05-Axelrod1980]',
        title: 'Robert Axelrod (1980) — Effective Choice in the Prisoner’s Dilemma',
        detail: '23 页 J. Conflict Resolution 全文 PDF · 3 分块',
      },
      {
        code: '[Doc06-Axelrod1981]',
        title: 'Robert Axelrod & W. D. Hamilton (1981) — The Evolution of Cooperation',
        detail: '8 页 Science 全文 PDF · 3 分块',
      },
      {
        code: '[Doc07-Bubeck2012]',
        title: 'Sébastien Bubeck & Nicolò Cesa-Bianchi (2012) — Regret Analysis of Multi-armed Bandit Problems',
        detail: '130 页 arXiv 完整专著 PDF · 11 分块',
      },
    ],
    missingNote:
      '受版权或专题边界限制未落盘的延伸经典（E. T. Jaynes 2003、Richard McElreath Statistical Rethinking 2e、Kahneman Thinking, Fast and Slow 2011、Taleb 2001/2007、Axelrod 1984 专著版、Sutton & Barto 2e，以及 Tversky & Kahneman 1992 累积前景理论 CPT 参数拟合原文）均已诚实登记于 sources/probability-bayesian/MISSING_SOURCES.md；第 8 课参数化图解演示（α=β=0.88, λ=2.25 等）已在「严谨依据」中显式标明其 1992 文献演进边界与 1979 原文定性区别。',
  },
  lessons: [
    lesson01,
    lesson02,
    lesson03,
    lesson04,
    lesson05,
    lesson06,
    lesson07,
    lesson08,
    lesson09,
    lesson10,
  ],
};

export default probabilityBayesianCourse;
