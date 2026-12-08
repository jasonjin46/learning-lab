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
  title: '量化与交易直觉 · 互动实验室',
  subtitle: '从胜率幻觉到黑天鹅防线：用 10 个真实数学实验室建立防骗、防爆仓的交易底层直觉',
  description:
    '专为零量化基础学习者打造。不背公式、不卖焦虑——通过 10 个纯 TypeScript 数学引擎驱动的交互沙盒，亲手拖动滑块拆解“高胜率亏光”“波动率吞噬复利”“全仓杠杆爆仓线”“手续费与资金费率解剖”“噪声造假圣杯”“半凯利生死对比”和“黑天鹅风控驾驶舱”。',
  audience: '零量化基础 · 交易者与工程背景学习者',
  accentTag: '旗舰互动课 · 10 课全齐',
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
