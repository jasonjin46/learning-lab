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

export const optionsIntuitionCourse: CourseDefinition = {
  slug: 'options-intuition',
  title: '期权与非线性收益 · 图解与互动课',
  subtitle:
    '精选 4 个核心互动模拟 + 6 节多维度图解：从非对称收益、Put-Call Parity 与 CRR 复制树，到 BSM、希腊字母、波动率偏斜、铁鹰组合、动态对冲与尾部生存防线',
  description:
    '基于 Merton (1971)、Cox-Ross-Rubinstein (1979)、Derman & Kani (1994)、Demeterfi et al. (1999) 方差互换、Gatheral & Jacquier (2013) SVI 及 Cboe / Deribit 官方保证金与交割规则等 11 份完整一手文献（100% 逐块通读），精选 4 个由纯 TypeScript 数学引擎驱动的核心互动模拟（BSM 五大旋钮与时间塌缩、Theta/Vega 与财报夜 IV Crush、多腿组合与铁鹰拼装器、动态 Delta 对冲博弈），搭配 6 节精良多维度图解（四象限损益、内在价值与平价天平、CRR 二叉树复制、Delta/Gamma 临期奇点与 GME 轧空、波动率偏斜与 VIX 1/K² 权重、卖方保证金悬崖与币本位/SOQ 死角）。',
  audience: '进阶交易者 · 量化与金融工程学习者（建议先修量化直觉）',
  accentTag: '期权进阶 · 6 图解 + 4 互动',
  level: '301 硬核进阶',
  category: '衍生品与波动率',
  prerequisites: ['quant-intuition'],
  recommendedOrder: 6,
  concepts: [
    {
      term: '非对称收益与凸性 (Call/Put & Convexity)',
      summary:
        '期权把对称涨跌切成买方权利与卖方义务：买方锁定最大亏损并享受正凸性，卖方靠高胜率收租却承担尾部巨亏风险。',
      lessonId: 'lesson-01-payoff-asymmetry',
      aliases: ['Call/Put', '看涨期权', '看跌期权', '权利金', '正凸性', 'GME 逼空'],
    },
    {
      term: '内在价值与时间价值 (Intrinsic vs Time Value)',
      summary:
        '期权现价等于即期内在价值与剩余想象空间（时间价值）之和；正利率下深度实值欧式 Put 可能出现负时间价值。',
      lessonId: 'lesson-02-intrinsic-parity',
      aliases: ['Intrinsic Value', 'Time Value', '负时间价值', 'ITM', 'OTM', 'ATM'],
    },
    {
      term: '看涨-看跌平价铁律 (Put-Call Parity)',
      summary:
        'C − P = S·e^(−qT) − K·e^(−rT)：完全不依赖波动率模型的无套利恒等式，偏离即产生合成套利（受美式行权与借券费边界约束）。',
      lessonId: 'lesson-02-intrinsic-parity',
      aliases: ['Put-Call Parity', '平价公式', '合成头寸', '借券费', '美式不等式'],
    },
    {
      term: 'CRR 二叉树与复制组合 (CRR Binomial Tree)',
      summary:
        '通过 Δ 股正股与 B 元无风险债券精确复制涨跌两态收益，把交易员主观涨跌预测彻底踢出定价公式。',
      lessonId: 'lesson-03-binomial-replication',
      aliases: ['CRR 二叉树', '复制组合', '风险中性概率', 'Backward Induction'],
    },
    {
      term: '美式提前行权溢价 (Early Exercise Premium)',
      summary:
        '无分红美式 Call 永不提前行权，但正利率下深度实值美式 Put 为早拿现金生息必须提前行权，价格严格高于欧式 Put。',
      lessonId: 'lesson-03-binomial-replication',
      aliases: ['美式期权', '欧式期权', '提前行权', 'American Put'],
    },
    {
      term: 'Black-Scholes-Merton 五大旋钮 (BSM)',
      summary:
        '当二叉树步数趋于无穷密时收敛为连续定价方程，仅靠 S、K、T、σ、r 决定理论公平价；T 归零时现价曲线塌缩至到期折线。',
      lessonId: 'lesson-04-bsm-five-knobs',
      aliases: ['Black-Scholes-Merton', 'BSM', 'd1', 'd2', 'CBOE 1973'],
    },
    {
      term: 'Delta 与动态等效仓位',
      summary:
        '衡量标的价格变动 $1 时衍生品价格的瞬时变动幅度（∂V/∂S），也是风险中性下期权到期实值概率的近似速度表。',
      lessonId: 'lesson-05-delta-gamma',
      aliases: ['Delta', '速度表', 'N(d1)', '等效持仓'],
    },
    {
      term: 'Gamma 奇点与末日轮 (0DTE & Pin Risk)',
      summary:
        '度量 Delta 随股价变动的加速度（∂²V/∂S²）；平值 Gamma 反比于 σ√T，临近到期会在行权价附近急剧飙升引发 Gamma Squeeze 与钉子风险。',
      lessonId: 'lesson-05-delta-gamma',
      aliases: ['Gamma', '0DTE', '末日轮', 'Gamma Squeeze', 'Pin Risk'],
    },
    {
      term: 'Theta 时间腐烂与 Gamma–Theta 天平',
      summary:
        '期权买方享有正 Gamma 加速度的代价是每天支付负 Theta 时间租金；平值期权临近到期时时间价值按 1/√T 加速损耗。',
      lessonId: 'lesson-06-theta-vega-ivcrush',
      aliases: ['Theta', '时间损耗', '时间租金', 'Theta-Gamma 天平'],
    },
    {
      term: 'Vega 与财报夜 IV Crush',
      summary:
        'Vega 度量隐含波动率每涨 +1% 的期权增值；财报等已知事件落地后 IV 断崖坍塌（IV Crush），会导致猜对方向仍大幅亏损。',
      lessonId: 'lesson-06-theta-vega-ivcrush',
      aliases: ['Vega', 'IV Crush', '波动率塌缩', '财报期权'],
    },
    {
      term: '隐含波动率反解与无套利边界 (IV)',
      summary:
        '把市场真实报价倒代入 BSM 反解出的波动率温度计；只有严格位于欧式无套利上下界内的报价才存在唯一 IV。',
      lessonId: 'lesson-07-iv-smile-skew-vix',
      aliases: ['隐含波动率 (IV)', 'Implied Volatility', 'IV', 'Newton-Bisection'],
    },
    {
      term: '波动率微笑与恐慌偏度 (Smile & Skew)',
      summary:
        '1987 年黑色星期一后股指虚值 Put IV 永久高于同距 Call（左尾 Skew），加密与商品则常呈现双侧跳空翘起的微笑曲线（Smile）。',
      lessonId: 'lesson-07-iv-smile-skew-vix',
      aliases: ['Volatility Smile', 'Volatility Skew', 'SVI', '1987 黑色星期一'],
    },
    {
      term: 'VIX 恐慌指数与 1/K² 方差权重',
      summary:
        'Cboe VIX 通过跨行权价 OTM 期权按 1/K² 加权静态复制 30 天方差互换，天然赋予低行权价虚值 Put 极高权重。',
      lessonId: 'lesson-07-iv-smile-skew-vix',
      aliases: ['VIX', 'VIX 恐慌指数', '方差互换', 'DVOL'],
    },
    {
      term: '垂直价差与跨式组合 (Spread & Straddle)',
      summary:
        '利用希腊字母与损益线性可加性，通过买卖不同行权价腿对冲掉多余的 Vega/Theta 敞口或封顶尾部风险。',
      lessonId: 'lesson-08-multileg-iron-condor',
      aliases: ['Bull Call Spread', 'Bull Put Spread', 'Straddle', '跨式组合', '垂直价差'],
    },
    {
      term: '铁鹰组合 (Iron Condor)',
      summary:
        '由卖出内侧虚值宽跨式 + 买入外侧保护翼构成的 4 腿结构，兼具高胜率、正 Theta、近中性 Delta 与双边封顶最大亏损。',
      lessonId: 'lesson-08-multileg-iron-condor',
      aliases: ['Iron Condor', '卖出铁鹰', 'Wing 保护翼', 'T+0 曲线'],
    },
    {
      term: '动态 Delta 对冲与 Gamma Scalping',
      summary:
        '做市商通过持续调整 −Δ 股对冲剥离方向风险，把净盈亏锁定为实际震荡方差与隐含方差之差：Σ ½·Γ·S²·(RV²−IV²)·Δt。',
      lessonId: 'lesson-09-delta-hedging-scalp',
      aliases: ['动态 Delta 对冲', 'Delta Hedging', 'Gamma Scalping', '做市商'],
    },
    {
      term: '已实现波动率 (RV) 与离散对冲摩擦',
      summary:
        'RV 衡量标的真实历史震荡幅度；离散调仓虽能按 1/√N 压低复制误差，但过密调仓会被买卖价差与手续费迅速反噬。',
      lessonId: 'lesson-09-delta-hedging-scalp',
      aliases: ['已实现波动率 (RV)', 'Realized Volatility', 'VRP', '离散对冲误差'],
    },
    {
      term: '卖方非线性保证金膨胀与尾部爆仓',
      summary:
        '暴跌时虚值抵扣归零叠加 IV 飙升推高空头市值（MV），维持保证金非线性暴涨，使裸卖方在账户归零前即遭强平（LTCM / Volmageddon）。',
      lessonId: 'lesson-10-tail-survival',
      aliases: ['Cboe Margin', '组合保证金', 'LTCM 1998', 'Volmageddon 2018', '2020 熔断'],
    },
    {
      term: '币本位反向期权 (Inverse Options)',
      summary:
        '以标的币种（如 BTC）计价与结算的期权，大跌时赔付 (K−S_T)/S_T 枚币与保证金自身美元贬值共振，极易触发双重强平死亡螺旋。',
      lessonId: 'lesson-10-tail-survival',
      aliases: ['反向期权', 'Inverse Options', 'Linear Options', 'Deribit 强平'],
    },
    {
      term: 'SPX 早盘 SOQ 跳空与到期风险',
      summary:
        '标准欧式 SPX 期权按周五美股开盘首笔成交价汇聚算出 SOQ 现金交割，隔夜跳空常导致 SOQ 落在日内高低点之外。',
      lessonId: 'lesson-10-tail-survival',
      aliases: ['SPX SOQ', '现金交割', '组合保证金 PM', '早盘跳空'],
    },
  ],
  sourceInfo: {
    totalSources: 11,
    totalChunks: 55,
    coveragePct: 100,
    totalSourceChars: 822838,
    summaryLabel:
      '已 100% 逐块无损通读的 11 份衍生品经典论文、高盛研究报告与官方交易所规范（55/55 分块）：',
    sourceList: [
      {
        code: '[Doc01-MIT-BS]',
        title: 'Scott Sheffield (MIT 18.600) — Martingales, Risk-Neutral Probability & Black-Scholes',
        detail: '14 页完整课程讲义 PDF · 2 分块',
      },
      {
        code: '[Doc02-Merton71]',
        title: 'Robert C. Merton (1971) — Theory of Rational Option Pricing (MIT Sloan WP 574-71)',
        detail: '128 扫描页（62 有效文本页）完整工作论文 PDF · 11 分块',
      },
      {
        code: '[Doc03-CRR79]',
        title: 'Cox, Ross & Rubinstein (1979) — Option Pricing: A Simplified Approach (JFE)',
        detail: '35 页二叉树原论文 PDF · 4 分块',
      },
      {
        code: '[Doc04-VIX]',
        title: 'Cboe Global Markets (2026 v5.0) — Cboe Volatility Index (VIX) Mathematics Methodology',
        detail: '21 页官方白皮书 PDF · 3 分块',
      },
      {
        code: '[Doc05-Deribit]',
        title: 'Deribit 官方期权完整规范（反向/线性合约、两步交割、组合保证金、强平、Greeks 与 DVOL）',
        detail: '2,360 行官方 Markdown 规范全文 · 15 分块',
      },
      {
        code: '[Doc06-CboeMargin]',
        title: 'Cboe Global Markets (2021) — Cboe Margin Manual',
        detail: '63 页官方期权保证金手册 PDF · 6 分块',
      },
      {
        code: '[Doc07-SPX-SOQ]',
        title: 'Cboe Global Markets (2024 v2) — Settlement of Standard, A.M.-Settled S&P 500 Index Options',
        detail: '6 页 SPX 早盘 SOQ 结算规则 PDF · 1 分块',
      },
      {
        code: '[Doc08-DK94]',
        title: 'Emanuel Derman & Iraj Kani (1994, Goldman Sachs) — The Volatility Smile and Its Implied Tree',
        detail: '26 页高盛研究报告 PDF · 3 分块',
      },
      {
        code: '[Doc09-VarSwap]',
        title: 'Demeterfi, Derman, Kamal & Zou (1999, Goldman Sachs) — More Than You Ever Wanted To Know About Volatility Swaps',
        detail: '57 页高盛方差互换研究报告 PDF · 6 分块',
      },
      {
        code: '[Doc10-DiscreteHedge]',
        title: 'Emanuel Derman & Michael Kamal (1998, Goldman Sachs) — When You Cannot Hedge Continuously: The Corrections to Black-Scholes',
        detail: '6 页离散对冲修正研究报告 PDF · 1 分块',
      },
      {
        code: '[Doc11-SVI]',
        title: 'Jim Gatheral & Antoine Jacquier (2013) — Arbitrage-free SVI Volatility Surfaces (arXiv:1204.0646)',
        detail: '27 页无套利 SVI 曲面论文 PDF · 3 分块',
      },
    ],
    missingNote:
      '受版权保护教材（Sheldon Natenberg《Option Volatility and Pricing》、John C. Hull《Options, Futures, and Other Derivatives》、Nassim Taleb《Dynamic Hedging》、Euan Sinclair《Volatility Trading》等）尚未由用户置入本地；Black & Scholes (1973, JPE) 官方期刊付费墙且 Princeton 归档正文第 2–19 页为无 OCR 扫描件（已剔除）、Merton (1973, Bell Journal) 期刊排版版受付费限制（改由 1971 年 MIT Sloan WP 574-71 完整原稿覆盖）、CME 与 OCC 官方文档触发 HTTP 403 / WAF 屏蔽（改由 Cboe 63 页保证金手册、SPX SOQ 规则及 Deribit 官方规范覆盖）。全部未入库文献均已诚实登记于 sources/options-intuition/MISSING_SOURCES.md。',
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

export default optionsIntuitionCourse;
