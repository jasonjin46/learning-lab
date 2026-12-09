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

export const mlTreeModelsCourse: CourseDefinition = {
  slug: 'ml-tree-models',
  title: '机器学习与树模型直觉（LightGBM 专精）· 互动实验室',
  subtitle: '零代码门槛、硬核原论文底稿：从过拟合与决策树到 LightGBM、时间序列防泄露与 SHAP 归因',
  description:
    '专为零代码门槛、零高数基础但想真正搞懂底层直觉的学习者打造。全课建立在斯坦福 613 页经典教材 ISLP、Friedman/XGBoost/LightGBM/SHAP 四篇开创性原论文与微软 LightGBM 官方规范的 100% 全文精读之上——通过 10 个真实算法引擎驱动的互动实验室，让你亲手拖动滑块看透：为什么模型会“死记硬背”、射箭靶心里的偏差与方差、决策树怎样一刀刀切空间、随机森林与梯度提升（GBDT）如何组队打怪、LightGBM 为何又快又猛又容易过拟合、时间序列怎样防“偷看答案”、SHAP 怎样给预测算清功劳账，以及树模型在外推预测与概率风控里的实战雷区。',
  audience: '零代码门槛 · 金融/理工/产品与机器学习进阶学习者',
  accentTag: 'LightGBM 专精旗舰课 · 10 课全齐',
  sourceInfo: {
    totalSources: 8,
    totalChunks: 90,
    coveragePct: 100,
    totalSourceChars: 1828482,
    summaryLabel: '已 100% 逐块无损通读的 8 份一手全本经典教材、开创性原论文与官方规范（90/90 分块）：',
    sourceList: [
      {
        code: '[Doc01-ISLP]',
        title: 'James, Witten, Hastie, Tibshirani & Taylor (2023) — An Introduction to Statistical Learning with Applications in Python (ISLP)',
        detail: '613 页斯坦福官方免费完整教材 PDF · 71 分块',
      },
      {
        code: '[Doc02-Friedman2001]',
        title: 'Jerome H. Friedman (2001) — Greedy Function Approximation: A Gradient Boosting Machine',
        detail: '39 页 GBDT 开山原论文 PDF · 5 分块',
      },
      {
        code: '[Doc03-XGBoost]',
        title: 'Tianqi Chen & Carlos Guestrin (2016, KDD) — XGBoost: A Scalable Tree Boosting System',
        detail: '13 页完整原论文 PDF（含附录证明）· 4 分块',
      },
      {
        code: '[Doc04-LightGBM]',
        title: 'Guolin Ke et al. (2017, NeurIPS) — LightGBM: A Highly Efficient Gradient Boosting Decision Tree',
        detail: '9 页完整 NeurIPS 原论文 PDF · 2 分块',
      },
      {
        code: '[Doc05-SHAP]',
        title: 'Scott M. Lundberg & Su-In Lee (2017, NeurIPS) — A Unified Approach to Interpreting Model Predictions',
        detail: '10 页完整 NeurIPS 原论文 PDF · 2 分块',
      },
      {
        code: '[Doc06-LGBM-Feat]',
        title: 'Microsoft LightGBM Official Docs — Features.rst（commit 11f15cac）',
        detail: '316 行官方原版规范全文 · 1 分块',
      },
      {
        code: '[Doc07-LGBM-Params]',
        title: 'Microsoft LightGBM Official Docs — Parameters.rst（commit 11f15cac）',
        detail: '1,492 行官方原版参数全典 · 4 分块',
      },
      {
        code: '[Doc08-LGBM-Tuning]',
        title: 'Microsoft LightGBM Official Docs — Parameters-Tuning.rst（commit 11f15cac）',
        detail: '224 行官方调参指南全文 · 1 分块',
      },
    ],
    missingNote:
      '未落盘的版权或延伸著作（López de Prado《AFML》、Hastie 等《ESL》、Aurélien Géron、Christoph Molnar、Lundberg 2020 Nature Machine Intelligence TreeSHAP、CatBoost 2018）均已诚实登记于 sources/ml-tree-models/MISSING_SOURCES.md，本课绝不假装读过未落盘文献；时间序列 Purged/Embargo 隔离带实践已明确标注为[工程调参经验法则]。',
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
