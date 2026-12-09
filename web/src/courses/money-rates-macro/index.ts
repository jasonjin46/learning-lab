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
  title: '货币、利率与经济机器 · 互动实验室',
  subtitle: '从商业银行“放贷造钱”到国债利率暴跌与美元潮汐：用 10 个真实数学实验室打通金融宏观底层地基',
  description:
    '专为零金融基础学习者打造。基于英格兰银行、美联储与 OpenStax 完整官方一手文献，不靠口号与宏大叙事——通过 10 个纯 TypeScript 会计恒等式与金融数学引擎驱动的交互实验室，亲手推演银行记账造币、30 年复利通胀与名义税负吞噬、利率折现万有引力、美联储政策利率走廊、2023 硅谷银行国债暴亏崩盘、收益率曲线倒挂（Probit 概率）衰退预警、债务通缩陷阱、利率 vs 增速（r vs g）国债雪球、新兴市场外债汇率错配与家庭资产负债表抗震体检。',
  audience: '零金融基础 · 投资入门者与理工/工程背景学习者',
  accentTag: '金融地基旗舰课 · 10 课全齐',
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
