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

export const financialStatements101Course: CourseDefinition = {
  slug: 'financial-statements-101',
  title: '看懂财报与公司估值 101 · 互动实验室',
  subtitle: '从奶茶店三表联动到 DCF 估值与法务排雷：用 10 个纯数学实验室看穿“纸面盈利”背后的真金白银',
  description:
    '专为零财务基础学习者打造。基于 OpenStax 完整开源教材、NYU Stern Damodaran 完整估值讲义与 U.S. SEC 官方指南等 7 份一手权威文献（100% 逐块通读），通过 10 个纯 TypeScript 会计与估值引擎驱动的交互实验室，亲手推演复式记账与三表咬合、权责发生制 vs 现金流剪刀差、Adjusted EBITDA（管理层美化利润）与股权激励幻术、商誉减值与流动性压力测试、8 种现金流画像与 FCFF/FCFE（企业/股东自由现金流）、杜邦 ROE 与杠杆反转、10 年 DCF（现金流折现）与终值奇异点、PE/PEG/EV-EBITDA（常用估值倍数）陷阱、ROIC vs WACC（资本回报 vs 融资成本）护城河及 Beneish M-Score（8 因子造假雷达）财报排雷实战。',
  audience: '零财务基础 · 股票/股权研究入门者与理工/工程背景学习者',
  accentTag: '公司财报与估值 101 · 10 课全齐',
  level: '101 基础地基',
  category: '财务与估值',
  prerequisites: [],
  recommendedOrder: 3,
  concepts: [
    {
      term: '会计恒等式与三表联动 (Accounting Equation)',
      summary: '资产 = 负债 + 所有者权益；利润表与现金流量表按期间流动，期末通过留存收益与现金余额汇入资产负债表。',
      lessonId: 'lesson-01-accounting-equation',
      aliases: ['复式记账', 'Assets = Liabilities + Equity', '留存收益', '三张表'],
    },
    {
      term: '预收账款 / 递延收入 (Unearned Revenue)',
      summary: '尚未履约交付前收到的客户现金并非营业收入，而是资产负债表上的一项流动负债（如亚马逊 Prime 年费）。',
      lessonId: 'lesson-01-accounting-equation',
      aliases: ['Unearned Revenue', '合同负债', '收入确认'],
    },
    {
      term: '权责发生制 vs 现金流 (Accrual vs Cash Flow)',
      summary: '利润表按交货履约与费用配比记账，不等于银行卡收付；快速扩张叠加高应收和存货会让赚大钱的公司现金大失血。',
      lessonId: 'lesson-02-accrual-vs-cash',
      aliases: ['权责发生制', 'Accrual Basis', 'CFO', '坏账备抵法'],
    },
    {
      term: '现金转化周期 (Cash Conversion Cycle, CCC)',
      summary: 'CCC = DIO + DSO − DPO；刻画从买原料到卖货收现之间需要垫付资金的天数，负 CCC 模式可无息占用上游现金。',
      lessonId: 'lesson-02-accrual-vs-cash',
      aliases: ['CCC', '现金转换周期', 'DSO', 'DIO', 'DPO', '2/10 net 30'],
    },
    {
      term: 'Adjusted EBITDA 与股权激励幻觉 (SBC)',
      summary: 'EBITDA 未扣除税负与更新设备的维护性 CapEx；将股权激励（SBC）加回利润等于假装“用股票发工资不用花钱”。',
      lessonId: 'lesson-03-income-statement',
      aliases: ['EBITDA', 'Adjusted EBITDA', 'SBC', '股权激励', 'Non-GAAP', 'LIFO'],
    },
    {
      term: '核心营业利润 vs 一次性损益',
      summary: '剔除卖厂/卖资产等一次性利得与违规资本化日常费用后，才能看清主营业务真实可持续的赚钱能力。',
      lessonId: 'lesson-03-income-statement',
      aliases: ['EBIT', '营业利润率', '毛利率', '费用资本化'],
    },
    {
      term: '商誉减值 (Goodwill Impairment)',
      summary: '溢价并购记入的商誉一旦减值，虽不流出银行现金，却按 1:1 比例直接抹去股东权益，且 US GAAP/IFRS 均永不可转回。',
      lessonId: 'lesson-04-balance-sheet-health',
      aliases: ['Goodwill', '商誉', '并购溢价', '权益绞肉机'],
    },
    {
      term: '流动性比率、TIE 与债务契约红线',
      summary: '高流动比率可能被滞销存货虚胖；利息保障倍数（TIE = EBIT/Interest）跌破红线或 D/E 越界会触发技术性违约。',
      lessonId: 'lesson-04-balance-sheet-health',
      aliases: ['流动比率', '速动比率', 'TIE', 'Debt Covenant', '表外租赁'],
    },
    {
      term: '自由现金流 (FCF / FCFF / FCFE)',
      summary: 'FCFF = EBIT(1−t) + D&A − CapEx − ΔNWC 归全体股债投资人；FCFE 则为扣除税后利息与净举债后归股东支配的现金。',
      lessonId: 'lesson-05-cash-flow-fcf',
      aliases: ['FCF', 'FCFF', 'FCFE', '自由现金流', 'IAS 7'],
    },
    {
      term: '现金流生命周期 8 种画像',
      summary: '按 (CFO, CFI, CFF) 正负号组合定位企业阶段：成熟现金牛为 (+, −, −)，而 (−, +, −) 则是失血卖产还债的清算警报。',
      lessonId: 'lesson-05-cash-flow-fcf',
      aliases: ['CFO', 'CFI', 'CFF', '伪现金牛', '生命周期画像'],
    },
    {
      term: '杜邦分析与 ROE 拆解 (DuPont Analysis)',
      summary: 'ROE = 净利率 × 总资产周转率 × 权益乘数；同样 25% ROE 可能是茅台高净利、Costco 高周转或雷曼式危险高杠杆。',
      lessonId: 'lesson-06-dupont-roe',
      aliases: ['ROE', '杜邦分析', 'DuPont', '权益乘数', '净资产收益率'],
    },
    {
      term: '财务杠杆反转效应',
      summary: '只有当税前资产回报率高于借款利率（ROA_pretax > Kd）时杠杆才增厚 ROE；一旦衰退期跌破借款利率，杠杆将成倍绞杀权益。',
      lessonId: 'lesson-06-dupont-roe',
      aliases: ['杠杆反转', 'ROA vs Kd', '雷曼兄弟', 'Costco'],
    },
    {
      term: '加权平均资本成本 (WACC) 与费雪方程',
      summary: 'WACC 按市场价值权重加权股权成本 Ke 与税后债务成本 Kd(1−t)；不同币种现金流必须匹配对应货币无风险利率与实际利率。',
      lessonId: 'lesson-07-tvm-and-dcf',
      aliases: ['WACC', '资本成本', 'EAR', '精确费雪方程', '合成评级'],
    },
    {
      term: 'DCF 折现与终值奇异点 (Terminal Value)',
      summary: '企业内在价值等于未来 FCFF 按 WACC 折现现值之和；永续增速 g 必须严格小于 WACC 且不超长期名义无风险利率，并内生匹配再投资。',
      lessonId: 'lesson-07-tvm-and-dcf',
      aliases: ['DCF', '现金流折现', 'TV', 'Gordon Growth', '终值占比'],
    },
    {
      term: '周期股低 PE 陷阱与倍数伴生变量',
      summary: '周期股在景气顶点利润暴增导致 PE 看似仅 5 倍，实为周期反转前夜；所有合理倍数都绑定 ROIC、净利率或风险伴生变量。',
      lessonId: 'lesson-08-relative-multiples',
      aliases: ['PE', 'PB', 'PS', '市盈率', '伴生变量', '均值污染'],
    },
    {
      term: 'PEG 与 EV/EBITDA 口径陷阱',
      summary: 'PEG < 1 并非必然便宜（高风险低 ROIC 会压低合理 PEG）；重资产行业看 EV/EBITDA 忽略折旧重置 CapEx，且高债务会扭曲 P/E。',
      lessonId: 'lesson-08-relative-multiples',
      aliases: ['PEG', 'EV/EBITDA', 'Total Beta', '相对估值'],
    },
    {
      term: '投入资本回报率 (ROIC vs WACC)',
      summary: '唯一衡量护城河的标尺：当 ROIC > WACC 时增长创造价值；当 ROIC < WACC 时盲目加速扩张反而加速毁灭股东财富。',
      lessonId: 'lesson-09-roic-moat',
      aliases: ['ROIC', '护城河', 'EVA', '再投资率', 'ROC < WACC'],
    },
    {
      term: '内生增长恒等式 (g = Reinvestment × ROIC)',
      summary: '高增长不是免费的，必须靠再投资率（g / ROIC）真金白银买出来；ROIC 越高，维持同样增速所需的再投资越少、FCF 越丰沛。',
      lessonId: 'lesson-09-roic-moat',
      aliases: ['Reinvestment Rate', '内生增长', '价值毁灭增长'],
    },
    {
      term: 'Beneish M-Score 盈余操纵雷达',
      summary: '整合 DSRI、GMI、AQI、SGI、DEPI、SGAI、LVGI、TATA 八项财务比率异动，超过 −1.78 预警操纵线索（对现金全盘伪造存在盲区）。',
      lessonId: 'lesson-10-fraud-detection',
      aliases: ['M-Score', 'Beneish', 'DSRI', 'TATA', '财报造假', '瑞幸'],
    },
    {
      term: 'SEC Form 10-K 排雷工作流',
      summary: '先扫 Item 1B 未决监管问询与 Item 9 换审计师红旗，再读 Item 7 MD&A 与 Item 8 附注，最后校验三表勾稽与估值一致性。',
      lessonId: 'lesson-10-fraud-detection',
      aliases: ['10-K', 'SEC', 'MD&A', 'Footnotes', 'SOX 302'],
    },
  ],
  sourceInfo: {
    totalSources: 7,
    totalChunks: 248,
    coveragePct: 100,
    totalSourceChars: 4330519,
    summaryLabel: '已 100% 逐块无损通读的 7 份公共权威教材、学术讲义与监管官方文件（2,214+ 页 / 248/248 分块）：',
    sourceList: [
      {
        code: '[OFA]',
        title: 'OpenStax (Rice University, CC BY-NC-SA 4.0) — Principles of Accounting, Volume 1: Financial Accounting',
        detail: '973 页完整开源教材 PDF · 112 分块',
      },
      {
        code: '[OPF]',
        title: 'OpenStax (Rice University, CC BY 4.0) — Principles of Finance',
        detail: '629 页完整开源教材 PDF · 80 分块',
      },
      {
        code: '[DCF1]',
        title: 'Aswath Damodaran (NYU Stern, 2026) — Valuation Packet 1: Discounted Cashflow Valuation',
        detail: '351 页完整内在估值讲义 PDF · 30 分块',
      },
      {
        code: '[REL2]',
        title: 'Aswath Damodaran (NYU Stern, 2026) — Valuation Packet 2: Relative Valuation & Private Company Valuation',
        detail: '178 页完整相对估值与私有企业估值讲义 PDF · 15 分块',
      },
      {
        code: '[ERP]',
        title: 'Aswath Damodaran (NYU Stern) — Equity Risk Premiums (ERP): Determinants, Estimation and Implications',
        detail: '77 页完整股权风险溢价研究论文 PDF · 9 分块',
      },
      {
        code: '[SEC-BG]',
        title: "U.S. SEC — Beginners' Guide to Financial Statements",
        detail: '美国证监会官方财报入门指南完整 HTML · 1 分块',
      },
      {
        code: '[SEC-10K]',
        title: 'U.S. SEC — Investor Bulletin: How to Read a 10-K',
        detail: '6 页美国证监会官方 10-K 投资者教育公告 PDF · 1 分块',
      },
    ],
    missingNote:
      'Beneish (1999)《The Detection of Earnings Manipulation》因 Taylor & Francis 付费墙及 SSRN/ResearchGate HTTP 403 拦截未落盘原文，第 10 课已严格标注为“[外部学界通行排雷模型 — 原论文未落盘精读]”；另六部版权商业著作（Penman、McKinsey《Valuation》、Schilit《Financial Shenanigans》、Graham、Buffett 致股东信、Damodaran 出版图书）均未放入仓库，全部如实登记于 sources/financial-statements-101/MISSING_SOURCES.md，零伪造引用。',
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

export default financialStatements101Course;
