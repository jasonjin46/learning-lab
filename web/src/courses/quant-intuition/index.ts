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

export const quantIntuitionCourse: CourseDefinition = {
  slug: 'quant-intuition',
  title: '量化与交易直觉 · 图解与互动课',
  subtitle: '从胜率幻觉到黑天鹅防线：精选 4 个核心互动模拟 + 6 节多维度图解，建立防骗、防爆仓的交易底层直觉',
  description:
    '专为零量化基础学习者打造。精选 4 个纯 TypeScript 数学引擎驱动的核心互动模拟（胜率与复利临界线、永续杠杆爆仓、过拟合与 DSR、半凯利与波动率目标），搭配 6 节多维度专栏图解（回撤与波动率税、交易摩擦与资金费率 Clamp、PSR 与肥尾诊断、Walk-Forward 与 CSCV 验证、趋势与组合夏普放大、生产级风控与极值理论），讲透量化底层逻辑。',
  audience: '零量化基础 · 交易者与工程背景学习者',
  accentTag: '量化与风控 · 6 图解 + 4 互动',
  level: '201 核心实战',
  category: '量化与风控',
  prerequisites: ['money-rates-macro'],
  recommendedOrder: 5,
  concepts: [
    {
      term: '胜率幻觉 (Win-Rate Illusion)',
      summary: '胜率高达 80% 仍可能稳定亏光，因为不计盈亏比与仓位的胜率毫无意义。',
      lessonId: 'lesson-01-winrate-payoff',
      aliases: ['高胜率陷阱', '捡钢镚'],
    },
    {
      term: '数学期望 (Expectancy / EV)',
      summary: 'EV = p·b − (1−p)·a，度量每冒 1 单位风险平均能拿回多少收益，决定长期盈亏底线。',
      lessonId: 'lesson-01-winrate-payoff',
      aliases: ['EV', '期望值', '盈亏比', '保本胜率'],
    },
    {
      term: '波动率拖累 (Volatility Drag)',
      summary: '复利乘法下 g ≈ μ − σ²/2，上下剧烈折腾会按波动率平方征收隐形“波动率税”。',
      lessonId: 'lesson-02-drawdown-voldrag',
      aliases: ['方差耗损', '几何复利', '波动率税'],
    },
    {
      term: '回撤修复非对称性',
      summary: '账面跌去 D 后回本需要涨 D/(1−D)：亏 50% 需翻倍 +100%，亏 80% 需暴涨 +400%。',
      lessonId: 'lesson-02-drawdown-voldrag',
      aliases: ['最大回撤', 'Max Drawdown', '水下时长'],
    },
    {
      term: '全仓强平价不变定理 (Cross Leverage Invariance)',
      summary: '全仓模式下调低界面杠杆滑块只改初始保证金展示，不改变总权益与仓位，强平价分毫不差。',
      lessonId: 'lesson-03-leverage-liquidation',
      aliases: ['全仓', '逐仓', '强平线', '维持保证金'],
    },
    {
      term: '币本位反向 1x 非对称性',
      summary: '1x 币本位做空永不爆仓（强平价=∞），但 1x 做多跌 49.75% 即因押金同步贬值爆仓归零。',
      lessonId: 'lesson-03-leverage-liquidation',
      aliases: ['反向永续', 'Inverse Perpetual', '阶梯维持保证金'],
    },
    {
      term: '标记价格 (Mark Price) 与插针保护',
      summary: '三元中位数过滤单所孤立插针，但全网真崩或现货源断连退化为本所成交价时保护失效。',
      lessonId: 'lesson-03-leverage-liquidation',
      aliases: ['LTP', '抗插针', 'ADL', '自动减仓'],
    },
    {
      term: '资金费率 Clamp 死区',
      summary: '主流平台通过 ±0.05% 夹板把温和溢价锁死在 +0.01%/8h（年化 +10.95%），BNBUSDT I=0 除外。',
      lessonId: 'lesson-04-friction-funding',
      aliases: ['资金费率', 'Funding Rate', 'Clamp', '套利成本带'],
    },
    {
      term: '交易摩擦与 3 倍危机冲击',
      summary: 'Maker/Taker 2.75 倍费差乘以高换手，加上套利容量触顶时滑点冲击骤升 3 倍，可瞬间吞噬毛利。',
      lessonId: 'lesson-04-friction-funding',
      aliases: ['Maker', 'Taker', 'Post-Only', '滑点', '换手成本'],
    },
    {
      term: '夏普比率 (Sharpe Ratio)',
      summary: '衡量单位总波动换取的超额收益，但对负偏崩盘、肥尾黑天鹅和杠杆规模完全失明。',
      lessonId: 'lesson-05-strategy-diagnostics',
      aliases: ['Sharpe', 'SR', '性价比'],
    },
    {
      term: '概率夏普比率 (PSR) 与 MinTRL',
      summary: '把样本长度、负偏度 γ₃ 与原始峰度 γ₄（正态=3）纳入误差棒，评估真实夏普超越门槛的概率与最短验证年限。',
      lessonId: 'lesson-05-strategy-diagnostics',
      aliases: ['PSR', 'MinTRL', '偏度', '原始峰度', '肥尾'],
    },
    {
      term: '去通胀夏普比率 (DSR)',
      summary: '用极值理论算出 N 次瞎蒙试错的虚假门槛 SR₀ 再计算 PSR(SR₀)，为多重检验后的回测挤干水分。',
      lessonId: 'lesson-06-overfitting-dsr',
      aliases: ['Deflated Sharpe Ratio', '多重检验', '选择偏差', '2^n骗局'],
    },
    {
      term: '最短回测年限定理 (MinBTL)',
      summary: '按日历年而非分钟 K 线计：5 年历史最多容忍 45 次独立试错，超载必撞出纯噪声假圣杯。',
      lessonId: 'lesson-06-overfitting-dsr',
      aliases: ['MinBTL', '过拟合', '未来函数', 'Look-Ahead Bias'],
    },
    {
      term: '盲考污染 (Holdout Contamination)',
      summary: '反复看同一块留出测试集调参超过约 20 次，测试集就已彻底沦为变相训练集。',
      lessonId: 'lesson-07-validation-walkforward',
      aliases: ['留出法', '样本外', 'OOS', '大脑记忆污染'],
    },
    {
      term: '滚动 Walk-Forward 与 CSCV/PBO',
      summary: 'Walk-Forward 按因果时间推进考试；CSCV 将历史对称组合评估过拟合概率 PBO（须联查 OOS 亏损率）。',
      lessonId: 'lesson-07-validation-walkforward',
      aliases: ['Walk-Forward', 'CSCV', 'PBO', 'Strathern定律'],
    },
    {
      term: '凯利公式与半凯利 (Half-Kelly)',
      summary: '半凯利只放弃 25% 理论增速却把方差砍到 1/4、腰斩率从 50% 降至 12.5%，并在高估一倍时恰中真峰值。',
      lessonId: 'lesson-08-kelly-voltarget',
      aliases: ['Kelly Criterion', '半凯利', '估计误差', '超凯利'],
    },
    {
      term: '严格 t−2 波动率目标化',
      summary: '仅用两天前已知波动率动态缩放仓位，在股票/信用债靠杠杆效应提夏普，在低波慢熊国债中则会反噬。',
      lessonId: 'lesson-08-kelly-voltarget',
      aliases: ['Volatility Targeting', 'Vol of Vol', '杠杆效应'],
    },
    {
      term: '趋势跟踪与均值回归',
      summary: '趋势跟踪自带暴跌危机红利（强信号按 tanh 饱和），震荡回归靠协整半衰期在横盘收割。',
      lessonId: 'lesson-09-strategies-portfolio',
      aliases: ['Trend Following', 'Mean Reversion', '协整', '危机红利'],
    },
    {
      term: '低相关性夏普放大公式',
      summary: 'M(K,ρ) = √(K/(1+(K−1)ρ))：4 个零相关策略使夏普翻倍，而高相关 ρ=0.8 假分散仅得 1.08x 且危机时相关性趋 1。',
      lessonId: 'lesson-09-strategies-portfolio',
      aliases: ['分散化', '相关性趋1', '假分散'],
    },
    {
      term: '四道风控护栏与 Reduce-Only',
      summary: '硬杠杆上限（GEV 极值锚定 ≤3x）+ 单日熔断 + 回撤阶梯降仓 + 托管在交易所侧防断网的只减仓止损。',
      lessonId: 'lesson-10-risk-guardrails',
      aliases: ['极值理论', 'GEV', 'Reduce-Only', '黑色星期四', '黑天鹅'],
    },
  ],
  sourceInfo: {
    totalSources: 11,
    totalChunks: 46,
    coveragePct: 100,
    totalSourceChars: 764131,
    summaryLabel: '已 100% 逐块无损通读的 11 份完整一手文献与交易所官方规则（46/46 分块）：',
    sourceList: [
      {
        code: '[Doc01-DSR]',
        title: 'Bailey & López de Prado (2014) — The Deflated Sharpe Ratio',
        detail: '22 页全本 PDF · 3 分块',
      },
      {
        code: '[Doc02-PBO]',
        title: 'Bailey, Borwein, López de Prado & Zhu (2015/2017) — The Probability of Backtest Overfitting',
        detail: '34 页全本 PDF · 4 分块',
      },
      {
        code: '[Doc03-Pseudo]',
        title: 'Bailey et al. (2014) — Pseudo-Mathematics and Financial Charlatanism',
        detail: '34 页全本 PDF · 4 分块',
      },
      {
        code: '[Doc04-Kelly]',
        title: 'Edward O. Thorp (2006) — The Kelly Criterion in Blackjack, Sports Betting, and the Stock Market',
        detail: '44 页全本 PDF · 5 分块',
      },
      {
        code: '[Doc05-PSR]',
        title: 'Bailey & López de Prado (2012) — The Sharpe Ratio Efficient Frontier',
        detail: '46 页全本 PDF · 5 分块',
      },
      {
        code: '[Doc06-VolTarget]',
        title: 'Campbell R. Harvey et al. (2018) — The Impact of Volatility Targeting',
        detail: '21 页全本 PDF · 4 分块',
      },
      {
        code: '[Doc07-PerpFund]',
        title: 'He, Manela, Ross & von Wachter (2022/2026 v7) — Fundamentals of Perpetual Futures',
        detail: '109 页全本 PDF（含 Binance 五步资金费率实盘规则）· 10 分块',
      },
      {
        code: '[Doc08-Trend200]',
        title: 'Lempérière, Deremble, Seager, Potters & Bouchaud (2014) — Two Centuries of Trend Following',
        detail: '17 页全本 PDF · 2 分块',
      },
      {
        code: '[Doc09-BTCLiq]',
        title: 'Cheng, Deng, Wang & Yu (2021) — Liquidation, Leverage and Optimal Margin in Bitcoin Futures Markets',
        detail: '21 页全本 PDF · 2 分块',
      },
      {
        code: '[Doc10-HL]',
        title: 'Hyperliquid 官方永续合约完整机制文档（保证金、分档、强平、资金费、标记价、ADL）',
        detail: '官方 Markdown 规范全文 · 4 分块',
      },
      {
        code: '[Doc11-Bybit]',
        title: 'Bybit 官方 USDT 永续合约完整规则文档（资金费、风险限额、UTA 强平、标记价、FAQ）',
        detail: '官方 Help Center 全文 · 3 分块',
      },
    ],
    missingNote:
      '版权教材（López de Prado《AFML》、Rob Carver《Systematic Trading》、Ernest Chan 等）尚未由用户投放全本，且 binance.com 在本地网络代理下返回 HTTP 503，均已诚实登记于 sources/quant-intuition/MISSING_SOURCES.md，本课绝不假装读过未落盘资料。',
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
