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

export const moneyRatesMacroCourse: CourseDefinition = {
  slug: 'money-rates-macro',
  title: '货币、利率与经济机器 · 图解与互动课',
  subtitle: '从商业银行“放贷造钱”到国债利率暴跌与美元潮汐：精选 4 个核心互动模拟 + 6 节多维度图解，打通金融宏观底层地基',
  description:
    '专为零金融基础学习者打造。基于英格兰银行、美联储与 OpenStax 完整官方一手文献，不靠口号与宏大叙事——以精选 4 个纯 TypeScript 金融数学互动模拟（通胀费雪与名义税负、利率折现万有引力、2023 硅谷银行久期凸性爆雷、收益率曲线 Probit 衰退预警）配合 6 节多维度结构与数据图解（放贷创币与 1/rr 奇点、充裕准备金走廊、信用去杠杆双闭环、r vs g 债务雪球、不可能三角与外债错配、宏观四象限与家庭三层防线），系统建立宏观与利率直觉。',
  audience: '零金融基础 · 投资入门者与理工/工程背景学习者',
  accentTag: '金融地基 · 6 图解 + 4 互动',
  level: '101 基础地基',
  category: '宏观与货币',
  prerequisites: [],
  recommendedOrder: 1,
  concepts: [
    {
      term: '银行放贷创币 / 内生货币 (Fountain Pen Money)',
      summary: '商业银行放贷时同步在资产端记贷款、负债端记存款，直接创造广义货币；还贷则等额销毁货币。',
      lessonId: 'lesson-01-money-creation',
      aliases: ['内生货币', '贷款创造存款', 'Fountain Pen Money', '广义货币'],
    },
    {
      term: '准备金乘数幻觉 (1/rr 边界)',
      summary: '传统 1/rr 货币乘数假定有限准备金；在 2020 年 0% 法定准备金率与充裕准备金框架下已失效。',
      lessonId: 'lesson-01-money-creation',
      aliases: ['货币乘数', '准备金率', '1/rr', '基础货币'],
    },
    {
      term: '回流销毁机制 (Reflux Theory)',
      summary: '收款人拿新存款去偿还银行旧贷款时，贷款与存款同步注销，广义货币随之收缩。',
      lessonId: 'lesson-01-money-creation',
      aliases: ['Reflux', '还贷毁币'],
    },
    {
      term: '风险错觉与合成谬误 (Risk Illusion)',
      summary: '繁荣期全体银行同步扩张，跨行准备金流出入相互抵消，令单行流动性刹车彻底失灵。',
      lessonId: 'lesson-01-money-creation',
      aliases: ['合成谬误', '全体同步扩张', '宏观审慎'],
    },
    {
      term: '精确费雪方程 (Exact Fisher Equation)',
      summary: '1+r = (1+i)/(1+π)，高通胀下简单用 i−π 相减会严重高估真实购买力回报。',
      lessonId: 'lesson-02-inflation-fisher',
      aliases: ['实际利率', '名义利率', 'Fisher', '购买力'],
    },
    {
      term: '名义利息税负陷阱',
      summary: '税法对未剔除通胀的名义利息征税，通胀期会把本就微薄的税后实际收益按进负值。',
      lessonId: 'lesson-02-inflation-fisher',
      aliases: ['利息税', '隐形倒扣本金', 'CPI', 'PCE'],
    },
    {
      term: '零利率下限通缩债务陷阱 (ZLB)',
      summary: '名义利率卡在 0% 下限时，持续通缩会推高真实偿债利率并引发抵押品缩水螺旋。',
      lessonId: 'lesson-02-inflation-fisher',
      aliases: ['ELB', 'ZLB', '通缩螺旋', '好通缩与坏通缩'],
    },
    {
      term: '折现万有引力与现金流久期 (PDV & Duration)',
      summary: '利率是时间的价格，现金流越靠后的长久期资产受分母 (1+r)^t 复利折现冲击越惨烈。',
      lessonId: 'lesson-03-discounting-gravity',
      aliases: ['贴现率', '折现率', '现金流久期', '基点 bps'],
    },
    {
      term: 'Gordon 永续成长模型与 r ≤ g 奇异点',
      summary: 'PV = CF1/(r−g) 严格要求折现率大于永续增速，接近或跌破时估值会发散爆炸。',
      lessonId: 'lesson-03-discounting-gravity',
      aliases: ['Gordon', 'ERP', '股票风险溢价', 'Cap Rate'],
    },
    {
      term: '充裕准备金利率走廊',
      summary: '现代美联储用 IORB + ON RRP 地板与贴现窗天花板直接焊死隔夜利率，不靠抽准备金微调。',
      lessonId: 'lesson-04-central-bank-toolbox',
      aliases: ['充裕准备金', 'EFFR', '贴现窗', '泰勒原则'],
    },
    {
      term: 'IORB 与 ON RRP 双底板',
      summary: 'IORB 锚定商业银行出借下限，ON RRP 兜住无权领 IORB 的货币基金与 FHLBs 等非银大金主。',
      lessonId: 'lesson-04-central-bank-toolbox',
      aliases: ['IORB', 'ON RRP', '隔夜逆回购', '货币基金'],
    },
    {
      term: '联储 Box 3.5 恒等式与 TGA 抽水',
      summary: '银行准备金 ≡ 联储总资产 − 现金 − TGA − 其他负债；财政部发债存进 TGA 会 1:1 抽干准备金。',
      lessonId: 'lesson-04-central-bank-toolbox',
      aliases: ['TGA', 'QE', 'QT', '量化宽松', '缩表'],
    },
    {
      term: '债券久期与正凸性保护垫',
      summary: '普通不含权国债价格曲线向上弯曲，大幅加息时少跌的那段保护垫叫正凸性；MBS 则呈负凸性。',
      lessonId: 'lesson-05-bond-duration-svb',
      aliases: ['修正久期', '麦考利久期', '凸性', 'MBS 展期风险'],
    },
    {
      term: 'AOCI 豁免与 HTM 会计污染 (Tainting)',
      summary: 'SVB 借 AOCI 豁免与 HTM 摊余成本隐藏巨额浮亏，直到 48h 挤兑被迫卖 HTM 触发全面盯市。',
      lessonId: 'lesson-05-bond-duration-svb',
      aliases: ['AOCI', 'HTM', 'AFS', 'SVB', '硅谷银行', 'CET1'],
    },
    {
      term: '收益率曲线倒挂与 Probit 衰退概率',
      summary: '10Y−3M 利差反映紧缩力度与降息预期，Probit 模型将其平滑映射为 4 季度后连续衰退概率。',
      lessonId: 'lesson-06-yield-curve-recession',
      aliases: ['收益率曲线倒挂', '10Y-3M', 'Estrella-Mishkin', '期限溢价'],
    },
    {
      term: '偿债负担率 (DSR)',
      summary: 'DSR = (i + α)×(D/Y)，高存量杠杆会把央行加息对现金流的挤压成倍放大。',
      lessonId: 'lesson-07-credit-cycle',
      aliases: ['DSR', 'Debt Service Ratio', '偿债率'],
    },
    {
      term: '名义增长软着陆（去杠杆均衡） vs 债务通缩死锁',
      summary: '全社会硬缩表还债销毁货币会压垮名义收入，令 D/Y 锁死；温和名义增长跑赢债务才是出路。',
      lessonId: 'lesson-07-credit-cycle',
      aliases: ['去杠杆', '债务通缩', '名义增长软着陆', '逆周期资本缓冲 CCyB'],
    },
    {
      term: 'r vs g 财政债务雪球',
      summary: 'd_t = ((1+r)/(1+g))d_{t-1} + pb：r < g 时适度赤字也能降债率，r > g 时零赤字照样滚雪球。',
      lessonId: 'lesson-08-fiscal-debt',
      aliases: ['r vs g', '基本赤字', '凯恩斯乘数', '挤出效应', '李嘉图等价'],
    },
    {
      term: '外债货币错配与利率平价 (UIP)',
      summary: '借美元外债、放本币贷款的银行，在本币急贬时即使国内 0% 坏账也会在汇兑算术下破产。',
      lessonId: 'lesson-09-fx-capital-flows',
      aliases: ['货币错配', 'UIP', '储蓄投资恒等式', '不可能三角', '美元潮汐'],
    },
    {
      term: '宏观四象限与股债双杀 (Q3 滞胀)',
      summary: '供给冲击引发高通胀+低增长时，央行被迫加息导致长债与股票相关性翻正、同步暴跌。',
      lessonId: 'lesson-10-macro-quadrants-playbook',
      aliases: ['宏观四象限', '股债双杀', '滞胀', 'SHED $400'],
    },
  ],
  sourceInfo: {
    totalSources: 6,
    totalChunks: 133,
    coveragePct: 100,
    totalSourceChars: 2627794,
    summaryLabel: '已 100% 逐块无损通读的 6 份官方一手全本教材与央行完整报告（918 页 / 133/133 分块）：',
    sourceList: [
      {
        code: '[Doc01-BoE-Creation]',
        title: 'Bank of England (McLeay, Radia & Thomas, 2014) — Money Creation in the Modern Economy',
        detail: '14 页全本官方 PDF · 4 分块',
      },
      {
        code: '[Doc02-BoE-Intro]',
        title: 'Bank of England (McLeay, Radia & Thomas, 2014) — Money in the Modern Economy: An Introduction',
        detail: '10 页全本官方 PDF · 3 分块',
      },
      {
        code: '[Doc03-OpenStax-Macro3e]',
        title: 'OpenStax (Rice University) — Principles of Macroeconomics 3e（完整大学开源教材）',
        detail: '635 页全本 PDF · 93 分块',
      },
      {
        code: '[Doc04-Fed-Explained]',
        title: 'Federal Reserve (11th Ed., 2021) — The Fed Explained: What the Central Bank Does',
        detail: '135 页全本官方手册 PDF（含充裕准备金/IORB/ON RRP）· 16 分块',
      },
      {
        code: '[Doc05-Fed-SVB2023]',
        title: 'Federal Reserve (April 2023) — Review of the Federal Reserve’s Supervision and Regulation of Silicon Valley Bank',
        detail: '118 页完整官方调查报告 PDF · 15 分块',
      },
      {
        code: '[Doc06-EstrellaMishkin]',
        title: 'Arturo Estrella & Frederic S. Mishkin (NY Fed, 1996) — The Yield Curve as a Predictor of U.S. Recessions',
        detail: '6 页完整 NY Fed 官方论文 PDF · 2 分块',
      },
    ],
    missingNote:
      '版权著作（Dalio、Mishkin 大学教材、Fabozzi、Bernanke、Howard Marks、Reinhart & Rogoff）尚未由用户投放全本，且 NY Fed Research Paper No. 9609 为零可提取字符扫描件未予纳入，均已诚实登记于 sources/money-rates-macro/MISSING_SOURCES.md；泰勒规则与宏观四象限框架已显式标注为外部教学启发基准（[学派争议/经验法则]），绝不假装读过未落盘文献。',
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
