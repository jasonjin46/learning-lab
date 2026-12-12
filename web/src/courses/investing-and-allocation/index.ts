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

export const investingAndAllocationCourse: CourseDefinition = {
  slug: 'investing-and-allocation',
  title: '普通人长期投资与资产配置 101 · 图解与互动课',
  subtitle:
    '精选 4 个核心互动模拟 + 6 节多维度图解：打通股债大类、费率指数算术、有效前沿、再平衡、风险平价、多因子、4% 提款护栏与个人 IPS 投资宪法',
  description:
    '专为想建立科学长期投资框架的零基础学习者打造。严格基于 Markowitz (1952)、Sharpe (1991)、Fama & French (1993)、Bridgewater All Weather、AQR 及 Vanguard 2018–2026 官方系列研究等 15 份一手完整文献（41/41 分块 100% 通读），以精选 4 个纯 TypeScript 金融数学互动模拟（30 年复利费率与税耗、马科维茨有效前沿、风险平价与 2022 股债双杀、退休回报顺序风险与动态护栏）配合 6 节多维度实证与结构图解（百年大类资产收敛漏斗、夏普算术与个股右偏、跨市场定投胜率象限、权重漂移与再平衡成本、多因子架构与十年寒冬、行为损耗瀑布与个人 IPS 四支柱），建立经得起周期检验的配置纪律。',
  audience: '零投资基础 · 希望用科学证据替代“听消息炒股”的普通长期配置者',
  accentTag: '资产配置 101 · 6 图解 + 4 互动',
  level: '101 基础地基',
  category: '投资与资产配置',
  prerequisites: ['money-rates-macro'],
  recommendedOrder: 2,
  concepts: [
    {
      term: '实际购买力与精确费雪分解 (Real Return)',
      summary: '扣除通胀与税收后的实际复利才决定购买力：(1+名义回报) = (1+实际回报)(1+通胀率)；长期靠承担市场风险（Beta）复利，短期目标成败 94% 靠储蓄。',
      lessonId: 'lesson-01-asset-classes',
      aliases: ['通胀侵蚀', '资产大类', 'Beta', 'Alpha', '实际回报'],
    },
    {
      term: '股债风险-收益阶梯 (Asset Class Quilt)',
      summary: '跨百年全球数据中股票长期名义年化约 8.1% 但单年随时暴跌超 20%，没有任何单一资产能连年稳居第一。',
      lessonId: 'lesson-01-asset-classes',
      aliases: ['Asset Quilt', '高收益债陷阱', '全球股票', '国债'],
    },
    {
      term: '费率复利幂次吞噬 (Fee Drag)',
      summary: '在 W_T = W_0(1+r−f)^T 中，看似不起眼的 1.5%–2.0% 年费率在 30 年后会通过指数复利吞噬 35%–43% 的期末财富。',
      lessonId: 'lesson-02-compounding-fees',
      aliases: ['费用率', '税耗', 'Tax Drag', 'Asset Location', '复利'],
    },
    {
      term: '资产税收位置 (Asset Location)',
      summary: '把高换手或产生普通利息税的资产放进延税/免税账户，可大幅保护 30 年长期复利的税后留存比例。',
      lessonId: 'lesson-02-compounding-fees',
      aliases: ['延税账户', '换手率税耗', 'After-Tax Retention'],
    },
    {
      term: '夏普主动管理算术 (Sharpe Arithmetic)',
      summary: '税费前全市场主动资金的规模加权平均收益严格等于市场被动收益；扣费后必然严格输给低费率宽基指数，与市场是否有效无关。',
      lessonId: 'lesson-03-active-vs-index',
      aliases: ['零和博弈', 'Sharpe 1991', '幸存者偏差', '偏态分布', '宽基指数'],
    },
    {
      term: '最大连续跑输痛苦期 (MaxCU)',
      summary: '即使最终 10 年跑赢基准的极少数主动基金或因子组合，半数也经历过连续 3 个以上日历年跑输及 >10% 相对回撤，极易诱发谷底割肉。',
      lessonId: 'lesson-03-active-vs-index',
      aliases: ['MaxCU', '跑输期', '集中度陷阱', '个股右偏'],
    },
    {
      term: '一次性投入 vs 分批定投 (LS vs DCA)',
      summary: '正期望市场中约 65%–68% 历史窗口一次性投入赢过分批定投；分批定投本质上是限期 3–12 个月的“心理保险”而非收益增强器。',
      lessonId: 'lesson-04-dca-vs-lump-sum',
      aliases: ['Lump Sum', 'DCA', 'Cost Averaging', '损失厌恶', '现金拖累'],
    },
    {
      term: '马科维茨有效前沿与相关系数 (Efficient Frontier)',
      summary: '组合整体波动由资产间“是否一起涨跌”的交叉协方差支配；只要相关系数 ρ < 1（不完全同步），组合波动率便严格低于单项加权平均，产生免费分散红利。',
      lessonId: 'lesson-05-efficient-frontier',
      aliases: ['Markowitz', 'MPT', 'GMVP', '最小方差组合', '资本市场线', 'CML'],
    },
    {
      term: '双基金分离与切点组合 (Tangency Portfolio)',
      summary: '引入无风险利率后，所有风险资产有效前沿收敛为一条直线 CML；投资者只需在无风险资产与最大夏普切点组合 M 之间分配权重。',
      lessonId: 'lesson-05-efficient-frontier',
      aliases: ['夏普比率', 'One-Fund Theorem', 'Two-Fund Theorem', 'CAPM'],
    },
    {
      term: '权重漂移与再平衡 (Rebalancing & Drift)',
      summary: '放任不管会让 60/40 在长牛中漂成 76/24 高危偏股仓位；年度或 ±5% 阈值再平衡优先用新增现金流补低配，可在低税耗下锁住风险。',
      lessonId: 'lesson-06-rebalancing',
      aliases: ['权重漂移', '再平衡红利', '趋势拖累', 'Cash-Flow Rebalancing'],
    },
    {
      term: '欧拉风险贡献 (Euler Risk Contribution)',
      summary: '按各资产权重乘以边际风险贡献拆解总波动（∑RC_i = 组合总波动）；在传统 60/40 组合中，因股票波动率远高于国债，超过 90% 的总风险实际被股票一方垄断。',
      lessonId: 'lesson-07-risk-parity',
      aliases: ['Risk Parity', '风险平价', 'ERC', '边际风险贡献', 'MRC'],
    },
    {
      term: '全天候四象限与杠杆厌恶 (All Weather)',
      summary: '按“增长惊喜 × 通胀惊喜”四象限等风险配比；大众厌恶借钱加杠杆而扎堆高波股票、压平风险收益斜线（SML），但 2022 证明高杠杆债券会遭股债正相关双杀。',
      lessonId: 'lesson-07-risk-parity',
      aliases: ['Bridgewater', 'AQR', 'Leverage Aversion', '2022 股债双杀', '融资利差'],
    },
    {
      term: 'Fama-French 多因子模型 (SMB / HML)',
      summary: '在市场 Beta 之外加入小盘（SMB）与便宜价值（HML）以及债券期限（TERM）/违约（DEF）因子解释收益差异；需严防“高估值小盘成长”负收益黑洞与个股噪声。',
      lessonId: 'lesson-08-factor-investing',
      aliases: ['Fama-French', 'SMB', 'HML', 'TERM', 'DEF', 'Smart Beta'],
    },
    {
      term: '因子寒冬与跟踪误差 (Tracking Error)',
      summary: '因子溢价伴随高波动，必然出现 3–10 年连续跑输大盘的“因子寒冬”；跟踪误差过大极易诱发投资者在黎明前夜清仓换回大盘。',
      lessonId: 'lesson-08-factor-investing',
      aliases: ['Factor Winter', '跟踪误差', '价值寒冬'],
    },
    {
      term: '回报顺序风险 (Sequence-of-Returns Risk)',
      summary: '退休提款方程 P_{t+1}=(P_t−W_t)(1+r_t) 打破了乘法交换律；相同平均收益下，退休头 1–5 年遇大熊市会不可逆摧毁本金（如 1973 vs 1974 退休者）。',
      lessonId: 'lesson-09-sequence-and-withdrawal',
      aliases: ['Sequence Risk', '1973 退休者', '早退风险', '4% 法则边界'],
    },
    {
      term: '动态消费护栏 (Dynamic Spending Guardrails)',
      summary: '在熊市允许生活费微调下限（如 +5% / -2.5% 上下限），可在几乎不减少终身总消费的前提下把 35 年退休成功率从 64% 拉升至 91%。',
      lessonId: 'lesson-09-sequence-and-withdrawal',
      aliases: ['Dynamic Spending', '提款护栏', 'VCMM', '总回报提款'],
    },
    {
      term: '错过最好交易日与机械止损陷阱',
      summary: '最猛烈的反弹日高度集中在熊市谷底附近；机械 -10%/-20% 止损与恐慌退场（如 2020 年 3 月踏空 23 pp）会永久斩断复利曲线。',
      lessonId: 'lesson-10-behavioral-ips',
      aliases: ['Missing Best Days', '机械止损', '追涨杀跌', '2020 股灾'],
    },
    {
      term: '个人投资政策说明书 (Personal IPS)',
      summary: '在冷静期用白纸黑字锁死 Goals（目标/储蓄率）、Balance（回撤匹配仓位）、Cost（低费指数）与 Discipline（再平衡/护栏铁律）四支柱宪法（VLCM 生命周期模型验证储蓄率最关键）。',
      lessonId: 'lesson-10-behavioral-ips',
      aliases: ['IPS', '储蓄率', '人力资本', '应急现金垫', 'VLCM'],
    },
  ],
  sourceInfo: {
    totalSources: 15,
    totalChunks: 41,
    coveragePct: 100,
    totalSourceChars: 697171,
    summaryLabel: '已 100% 逐块无损通读的 15 份一手权威金融论文、教学讲义与官方研究报告（41/41 分块）：',
    sourceList: [
      {
        code: '[Markowitz-1952]',
        title: 'Harry Markowitz (1952) — Portfolio Selection (Journal of Finance)',
        detail: '16 页完整论文 PDF（全页无损 OCR 还原交叉校对）· 2 分块',
      },
      {
        code: '[Markowitz-MVT-UW]',
        title: 'Univ. of Washington Lecture Notes — Markowitz Mean-Variance Theory',
        detail: '17 页现代均值-方差与双基金分离推导讲义 PDF · 2 分块',
      },
      {
        code: '[Rubinstein-2002]',
        title: 'Mark Rubinstein (2002) — Markowitz\'s "Portfolio Selection": A Fifty-Year Retrospective',
        detail: '5 页 50 周年学术回顾与局限性评述 PDF · 1 分块',
      },
      {
        code: '[Sharpe-1991]',
        title: 'William F. Sharpe (1991) — The Arithmetic of Active Management (FAJ)',
        detail: '247 行完整论文 HTML · 1 分块',
      },
      {
        code: '[Fama-French-1993]',
        title: 'Eugene F. Fama & Kenneth R. French (1993) — Common Risk Factors in the Returns on Stocks and Bonds',
        detail: '54 页五因子经典论文完整 PDF · 8 分块',
      },
      {
        code: '[Bridgewater-2012]',
        title: 'Bridgewater Associates (2012) — The All Weather Story',
        detail: '194 行桥水全天候宏观四象限白皮书完整 HTML · 2 分块',
      },
      {
        code: '[AQR-2012]',
        title: 'Asness, Frazzini & Pedersen (2012) — Leverage Aversion and Risk Parity (FAJ)',
        detail: '14 页杠杆厌恶与百年风险平价实证完整 PDF · 3 分块',
      },
      {
        code: '[Vanguard-Principles]',
        title: "Vanguard Research — Vanguard's Principles for Investing Success",
        detail: '32 页四大核心投资原则与再平衡/行为实证完整 PDF · 3 分块',
      },
      {
        code: '[Vanguard-Active-2024]',
        title: 'Vanguard Research (2024) — Considerations for Investing in an Active Fund',
        detail: '17 页主动基金税耗、偏态与 MaxCU 痛苦期完整 PDF · 3 分块',
      },
      {
        code: '[Vanguard-Index-2024]',
        title: 'Vanguard Research (2024) — Considerations for Investing in an Index Fund',
        detail: '14 页指数基金费率优势与机械止损失效完整 PDF · 2 分块',
      },
      {
        code: '[Vanguard-Record-2026]',
        title: 'Vanguard Research (2026) — Setting the Record Straight: The Truths About Index Investing',
        detail: '16 页指数化份额与市场定价机制实证完整 PDF · 3 分块',
      },
      {
        code: '[Vanguard-CA-2023]',
        title: 'Vanguard Research (2023) — Cost Averaging: Invest Now or Temporarily Hold Your Cash?',
        detail: '11 页全球 9 市场 LS vs DCA 与前景理论反转完整 PDF · 2 分块',
      },
      {
        code: '[Vanguard-VLCM-2025]',
        title: 'Vanguard Research (2025) — The Vanguard Life-Cycle Investing Model (VLCM)',
        detail: '22 页人力资本、储蓄率主导效应与目标配置完整 PDF · 3 分块',
      },
      {
        code: '[Vanguard-Income-2018]',
        title: 'Vanguard Research (2018) — From Assets to Income: A Goals-Based Approach to Retirement Spending',
        detail: '24 页退休动态消费护栏与 VCMM 蒙特卡洛模拟完整 PDF · 4 分块',
      },
      {
        code: '[Vanguard-BearRetire-2020]',
        title: 'Khang & Clarke (2020) — Safeguarding Retirement in a Bear Market (Vanguard)',
        detail: '15 页 1926+ 历史熊市队列与 1973 vs 1974 回报顺序风险完整 PDF · 2 分块',
      },
    ],
    missingNote:
      '外部经典文献 Bengen (1994)、Trinity Study (Cooley, Hubbard & Walz 1998)、Guyton & Klinger (2006) 与 S&P SPIVA 年度完整 PDF 因原发网站 HTTP 403/404 或期刊付费墙拦截未能合法落盘精读，第 3 课与第 9 课已严格标注为“[外部学界经典基准 — 原论文未落盘精读]”，全部定量计算均以已完整通读的 Sharpe (1991) 与 Vanguard 2018–2026 一手研究为准；另五部受版权保护的通俗投资经典著作（Malkiel、Bogle、Siegel、Bernstein、Graham）未放入目录，全部如实登记于 sources/investing-and-allocation/MISSING_SOURCES.md，零伪造引用。',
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

export default investingAndAllocationCourse;
