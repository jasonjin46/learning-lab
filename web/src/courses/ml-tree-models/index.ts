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
  title: '机器学习与树模型直觉（LightGBM 专精）· 图解与互动课',
  subtitle: '零代码门槛、硬核原论文底稿：精选 4 个核心互动模拟 + 6 节多维度图解，从过拟合与决策树到 LightGBM、时间序列防泄露与 SHAP 归因',
  description:
    '专为零代码门槛、零高数基础但想真正搞懂底层直觉的学习者打造。全课建立在斯坦福 613 页经典教材 ISLP、Friedman/XGBoost/LightGBM/SHAP 四篇开创性原论文与微软 LightGBM 官方规范的 100% 全文精读之上——通过精选 4 个核心互动模拟 + 6 节多维度图解，配合真实算法引擎与清晰专栏拆解，看透：为什么模型会“死记硬背”、偏差与方差的正交权衡、决策树怎样切分空间、随机森林与梯度提升（GBDT）如何各司其职、LightGBM 为何又快又易过拟合、时间序列怎样防未来泄露、SHAP 怎样给预测公平分账，以及树模型在外推预测与概率风控里的实战雷区。',
  audience: '零代码门槛 · 金融/理工/产品与机器学习进阶学习者',
  accentTag: '树模型专精 · 6 图解 + 4 互动',
  level: '301 硬核进阶',
  category: '机器学习',
  prerequisites: ['quant-intuition'],
  recommendedOrder: 7,
  concepts: [
    {
      term: '过拟合与复杂度甜蜜点',
      summary: '模型背诵训练随机噪声导致训练误差低于 σ² 而测试误差按 U 型反弹；最佳复杂度落在可约误差与方差权衡的谷底。',
      lessonId: 'lesson-01-what-ml-learns',
      aliases: ['Overfitting', 'U型曲线', 'U-Curve', '泛化误差'],
    },
    {
      term: '不可约误差 (Irreducible Error)',
      summary: '由随机扰动 ε 与未观测变量构成的测试 MSE 物理下界 Var(ε)（分类中为贝叶斯错误率），任何模型均无法稳定击穿。',
      lessonId: 'lesson-01-what-ml-learns',
      aliases: ['Var(ε)', 'σ²', '贝叶斯错误率', 'Bayes Error'],
    },
    {
      term: 'Huber 混合损失',
      summary: '在残差门槛 δ 内采用平滑 L2、超出门槛切换线性 L1 截断，兼顾洁净正态效率与重尾输出离群点抗噪性。',
      lessonId: 'lesson-01-what-ml-learns',
      aliases: ['Huber Loss', 'M-损失', 'L1', 'L2', 'MAE', 'MSE'],
    },
    {
      term: '偏差-方差正交分解',
      summary: '期望测试 MSE 严格恒等于 Bias² + Variance + σ²；模型越灵活偏差越低而方差越高，是树集成调参的总纲。',
      lessonId: 'lesson-02-bias-variance',
      aliases: ['Bias-Variance', 'Bias²', '靶心图', 'Double Descent', '双下降'],
    },
    {
      term: '正则化缩减 (Regularization)',
      summary: '通过惩罚项（如 Ridge/L2、叶子约束、收缩率）主动引入微小偏差换取方差断崖式下降的“缰绳哲学”。',
      lessonId: 'lesson-02-bias-variance',
      aliases: ['Ridge', 'Lasso', 'L2正则', 'Shrinkage'],
    },
    {
      term: 'CART 基尼 / MSE 切分',
      summary: '决策树沿单一坐标轴贪心二分空间；分类生长必须使用严格凹的 Gini 或交叉熵，避免 0-1 错误率在同多数类提纯时失明。',
      lessonId: 'lesson-03-decision-tree-cart',
      aliases: ['Gini', 'Entropy', '交叉熵', 'RestECG', '轴对齐'],
    },
    {
      term: '成本复杂度剪枝 (ccpAlpha)',
      summary: '先长满大树 T₀ 再按 α|T| 叶子税自底向上剪去最弱链接，避免遇局部平坡就近视早停（如 XOR 与搭桥分裂）。',
      lessonId: 'lesson-03-decision-tree-cart',
      aliases: ['Cost-Complexity Pruning', 'Weakest-Link', 'ccp_alpha', '剪枝'],
    },
    {
      term: 'Bagging 与袋外 OOB',
      summary: '有放回自助抽样并行平均多棵深树以降方差，每棵树约留 36.8%（e⁻¹）样本在袋外形成免费留一法体检 OOB 误差。',
      lessonId: 'lesson-04-bagging-random-forest',
      aliases: ['Bootstrap', 'Out-of-Bag', 'OOB', '1/e'],
    },
    {
      term: '随机森林 mtry 去相关',
      summary: '每次节点分裂仅随机抽取 m < p 个候选特征，强制屏蔽强主导特征、拉低树间相关性 ρ 以击穿 ρ·σ² 方差地板。',
      lessonId: 'lesson-04-bagging-random-forest',
      aliases: ['Random Forest', 'max_features', 'mtry', 'ρ·σ²', 'Boston反例'],
    },
    {
      term: 'GBDT 残差梯度步进',
      summary: '函数空间里的梯度下降：每轮用浅回归树拟合当前损失的负梯度“伪残差”，再逐叶求解最优步长串行纠偏。',
      lessonId: 'lesson-05-gbdt-gradient-boosting',
      aliases: ['Gradient Boosting', 'Pseudo-Residual', '伪残差', 'Friedman'],
    },
    {
      term: '学习率收缩 (Shrinkage ν)',
      summary: '每步增量乘以小学习率 ν ≤ 0.1 可将测试误差削减约三分之一且重塑后续树路径；L2 下 ν ≥ 2 会触发指数级数学发散。',
      lessonId: 'lesson-05-gbdt-gradient-boosting',
      aliases: ['learning_rate', 'Shrinkage', 'ν', '早停', 'Early Stopping'],
    },
    {
      term: '二阶导数牛顿步',
      summary: 'XGBoost 用一阶梯度和 G 与二阶曲率海森和 H 及正则 (λ, γ) 给出闭式最优叶权 w* = −G/(H + λ) 与精确分裂增益。',
      lessonId: 'lesson-06-xgboost-lightgbm-core',
      aliases: ['XGBoost', 'Hessian', 'reg_lambda', 'gamma', 'Newton Step'],
    },
    {
      term: '直方图分桶与 GOSS',
      summary: 'LightGBM 将连续值离散至 255 桶（uint8）并用 H_大 = H_父 − H_小 零扫描作差；GOSS 保留大梯度并对小梯度抽样乘 (1−a)/b 无偏重加权。',
      lessonId: 'lesson-06-xgboost-lightgbm-core',
      aliases: ['Histogram', 'GOSS', 'EFB', '直方图作差', 'data_sample_strategy'],
    },
    {
      term: 'Leaf-wise vs Level-wise',
      summary: 'Leaf-wise 总是分裂全局增益最大叶子，同等叶数下训练降损更快，但小样本低信噪比下易长出针刺深枝过拟合，需严守 num_leaves < 2^max_depth。',
      lessonId: 'lesson-06-xgboost-lightgbm-core',
      aliases: ['Leaf-wise', 'Level-wise', 'num_leaves', 'max_depth'],
    },
    {
      term: 'LightGBM 静默陷阱 bagging_freq',
      summary: 'LightGBM 默认 bagging_freq=0；只设 bagging_fraction < 1 而忘了设 bagging_freq ≥ 1 会导致无放回行采样完全空转且零报错。',
      lessonId: 'lesson-07-lightgbm-regularization',
      aliases: ['bagging_freq', 'bagging_fraction', 'path_smooth', 'lambda_l2', 'feature_pre_filter'],
    },
    {
      term: 'Purged & Embargo CV',
      summary: '时序多期预测禁随机 K-Fold，须在训练与验证集间留出净化带 Purge（消重叠）和禁运带 Embargo（防自相关渗透）：max(train)+h+e ≤ min(val)。',
      lessonId: 'lesson-08-timeseries-cv-leakage',
      aliases: ['Purged CV', 'Embargo', 'Walk-Forward', '时序防泄露', '数据泄露'],
    },
    {
      term: '多重检验 FWER 雪崩',
      summary: '在纯噪声上尝试 m 组策略或超参时，至少撞出 1 个假阳性神模型的概率为 1−(1−α)^m（α=0.05, m=100 时高达 99.41%）。',
      lessonId: 'lesson-08-timeseries-cv-leakage',
      aliases: ['FWER', 'Multiple Testing', 'Bonferroni', '数据窥探'],
    },
    {
      term: 'Split Importance vs SHAP 归因',
      summary: 'Split 次数严重偏爱高基数噪声列，需用验证集 OOS 置换重要性排雷；SHAP 以局部准确、缺失归零、单调一致三大公理唯一公平分账（注意 predict_contrib 为 raw_score）。',
      lessonId: 'lesson-09-importance-and-shap',
      aliases: ['SHAP', 'Shapley', 'Kernel SHAP', 'OOS Permutation', 'predict_contrib'],
    },
    {
      term: '树模型水平外推失效',
      summary: '分段常数树的所有切分锁在训练支撑区间内，越界必出现斜率严格为 0 的“平顶截断”；linear_tree=true 虽可拟合局部斜率但会破坏 monotone_constraints。',
      lessonId: 'lesson-10-extrapolation-and-calibration',
      aliases: ['Extrapolation', '平顶截断', 'linear_tree', 'Covariate Shift'],
    },
    {
      term: '概率校准 Brier Score 与最优阈值',
      summary: 'ROC AUC 对单调平移免疫（scale_pos_weight 破坏校准却不掉 AUC）；应以 Log-Loss / Brier / ECE 保住上游校准，下游按 t* = c_FP/(c_FP + c_FN) 解耦决策。',
      lessonId: 'lesson-10-extrapolation-and-calibration',
      aliases: ['Brier Score', 'ECE', 'Log-Loss', 'scale_pos_weight', 't*'],
    },
  ],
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
