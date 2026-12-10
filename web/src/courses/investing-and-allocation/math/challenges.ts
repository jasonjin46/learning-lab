/**
 * Pure-Math Guided Discovery Challenge Registry & Evaluators for `investing-and-allocation` (L01-L10).
 *
 * Bridges all 10 pure TypeScript math engines (`assetClasses.ts` .. `behavioralIps.ts`)
 * into uniform `{ isSolved, checklist, progressLabel }` challenge evaluators and provides
 * canonical metadata + fresh default-state factories for `<ChallengeCard />` (`onResetChallenge`).
 */

import type { ChallengeCheckItem } from '../../../shell/types';
import {
  DEFAULT_L01_DILEMMA,
  evaluateL01AssetClassChallenge,
  type L01AssetClassInput,
  type L01Evaluation,
} from './assetClasses';
import {
  DEFAULT_L02_DILEMMA,
  evaluateL02CompoundingChallenge,
  type L02CompoundingInput,
  type L02Evaluation,
} from './compoundingFees';
import {
  DEFAULT_L03_DILEMMA,
  evaluateL03ActiveVsIndexChallenge,
  type L03ActiveVsIndexInput,
  type L03Evaluation,
} from './activeVsIndex';
import {
  DEFAULT_L04_DILEMMA,
  evaluateL04DcaChallenge,
  type L04DcaChallengeInput,
  type L04Evaluation,
} from './dcaVsLumpSum';
import {
  DEFAULT_L05_DILEMMA,
  evaluateL05FrontierChallenge,
  type L05Evaluation,
  type L05FrontierInput,
} from './efficientFrontier';
import {
  DEFAULT_L06_DILEMMA,
  evaluateL06RebalancingChallenge,
  type L06Evaluation,
  type L06RebalancingInput,
} from './rebalancing';
import {
  DEFAULT_L07_DILEMMA,
  evaluateL07RiskParityChallenge,
  type L07Evaluation,
  type L07RiskParityInput,
} from './riskParity';
import {
  DEFAULT_L08_DILEMMA,
  evaluateL08FactorChallenge,
  type L08Evaluation,
  type L08FactorInput,
} from './factorInvesting';
import {
  DEFAULT_L09_DILEMMA,
  evaluateL09WithdrawalChallenge,
  type L09Evaluation,
  type L09WithdrawalInput,
} from './sequenceAndWithdrawal';
import {
  DEFAULT_L10_DILEMMA,
  evaluateL10IpsChallenge,
  type L10BehavioralIpsInput,
  type L10Evaluation,
} from './behavioralIps';

export interface ChallengeEvaluation {
  isSolved: boolean;
  checklist: ChallengeCheckItem[];
  progressLabel: string;
}

export const INVESTING_CHALLENGE_IDS = [
  'ch-01-asset-map-inflation-shield',
  'ch-02-compounding-fee-rescue',
  'ch-03-sharpe-arithmetic-index',
  'ch-04-dca-cash-drag-balance',
  'ch-05-markowitz-diversification',
  'ch-06-rebalance-drift-control',
  'ch-07-risk-parity-2022-shield',
  'ch-08-factor-winter-survival',
  'ch-09-sequence-risk-guardrails',
  'ch-10-personal-ips-fortress',
] as const;

export type InvestingChallengeId = (typeof INVESTING_CHALLENGE_IDS)[number];

export interface InvestingChallengeMeta {
  lessonNumber: number;
  lessonId: string;
  challengeId: InvestingChallengeId;
  title: string;
  goal: string;
  hint: string;
  insightSummary: string;
}

export const INVESTING_CHALLENGES: readonly InvestingChallengeMeta[] = [
  {
    lessonNumber: 1,
    lessonId: 'lesson-01-asset-classes',
    challengeId: 'ch-01-asset-map-inflation-shield',
    title: '闯关任务：走出“90% 现金 + 10% 加密投机”的购买力陷阱',
    goal: '跨全球股票、中长期国债与黄金/REITs 配置多资产组合，使扣除 3.2% 通胀后的实际回报 ≥ 3.0%/年、预估最大回撤 ≤ 30.0%、抗通胀分 ≥ 65，且 Crypto ≤ 5%。',
    hint: '纯现金在通胀下慢性失血，纯押注高波动投机又会让回撤失控；试着把股票配到 45%–55%、国债配到 25%–35%、黄金/REITs 配 10%–20%，并把 Crypto 降到 0%–5%。',
    insightSummary:
      '投资组合的长期购买力只由扣除通胀后的实际复利决定：股票负责长期真实增长，国债提供危机防震，黄金与实物资产对冲意外通胀，而现金只适合留给 2 年内刚需。',
  },
  {
    lessonNumber: 2,
    lessonId: 'lesson-02-compounding-fees',
    challengeId: 'ch-02-compounding-fee-rescue',
    title: '闯关任务：拦截 30 年暗中吞噬一半财富的费率与税耗黑洞',
    goal: '将年化总费率压至 ≤ 0.25%、开启延税/低换手结构使费用+税耗总吞噬 ≤ 10.0%，让 30 年期末实际购买力 ≥ $520,000 且净实际复合增速 ≥ 3.4%/年。',
    hint: '把年化费率从 1.65% 调到 0.08%–0.15%（低费率宽基指数），并打开延税账户/低换手开关压低年度税耗。',
    insightSummary:
      '在 30 年指数复利里，1.5% 的年费率不是“少赚 1.5%”，而是通过幂次方连续抽血吞掉约 35%–43% 的终值；省下来的每一分费率都会为您自己复利再生。',
  },
  {
    lessonNumber: 3,
    lessonId: 'lesson-03-active-vs-index',
    challengeId: 'ch-03-sharpe-arithmetic-index',
    title: '闯关任务：逃离高费率集中选股陷阱，用夏普算术留住市场净回报',
    goal: '保持 ≥ 15 年长期视野，把费率降至 ≤ 15 bps、持仓集中度压至 ≤ 15（全市场分散避免漏掉少数超级赢家），留住 ≥ 97.5% 的指数复利终值。',
    hint: '把费率滑块降到 0.05%–0.12%（6–12 bps），并把集中度滑回 1–10 的宽基全市场分散区间。',
    insightSummary:
      '夏普（1991）证明税费前全体主动资金平均只能等于市场，扣费后必然严格输给低费指数；且股市收益极度右偏（仅约 17% 个股长期跑赢指数），过度集中反而大概率漏掉超级赢家。',
  },
  {
    lessonNumber: 4,
    lessonId: 'lesson-04-dca-vs-lump-sum',
    challengeId: 'ch-04-dca-cash-drag-balance',
    title: '闯关任务：破解“分批拖成 36 个月空仓”与“怕跌不敢买”的两难',
    goal: '在保持 ≥ 24 个月投资视野与 ≥ 2.0% 现金利息下，将建仓周期压缩至 3–6 个月，既留住 ≥ 95.0% 的牛市一次性投入终值，又在 V 型闪崩中降低回撤 ≥ 4.0 个百分点。',
    hint: '把过慢的 36 个月定投缩短到 3–6 个月（如 4 个月或 6 个月）：既消除了长达三年的现金拖累，又保留了防止刚入场即遇闪崩的心理缓冲垫。',
    insightSummary:
      '一次性投入（LS）在约 65%–68% 历史窗口赢过分批定投；分批定投（CA）不是收益率增强器，而是一份“有限期的心理保险”——一旦超过 3–12 个月，机会成本就会反客为主。',
  },
  {
    lessonNumber: 5,
    lessonId: 'lesson-05-efficient-frontier',
    challengeId: 'ch-05-markowitz-diversification',
    title: '闯关任务：用低相关性把单一股票的高波动拉回马科维茨有效前沿',
    goal: '纳入至少 2 类权重 ≥ 10% 的资产，在低/负相关环境（ρ ≤ 0.10）下检验组合效应，将组合年化波动率压至 ≤ 10.5% 同时维持夏普比率 ≥ 0.45。',
    hint: '不要把 100% 押在单只股票！试试把股债相关性 ρ 调到 -0.25 至 -0.05（例如 -0.15），并配置约 45% 股票 + 40% 国债 + 15% 黄金（或 50/50 股债在 ρ ≤ -0.15 下），观察曲线向左上方剧烈弯曲。',
    insightSummary:
      '只要资产间相关系数 ρ < 1，组合方差就不再是简单的线性加权，而是受协方差交叉项大幅压低——低相关性资产组合在一起，能在几乎不牺牲收益的前提下砍掉一半波动。',
  },
  {
    lessonNumber: 6,
    lessonId: 'lesson-06-rebalancing',
    challengeId: 'ch-06-rebalance-drift-control',
    title: '闯关任务：驯服“躺平 60/40 漂成 76/24”的隐形加仓风险',
    goal: '启用再平衡纪律，把股票权重最大偏离锁在 ≤ 9.6 个百分点内、危机期最大回撤比躺平组合降低 ≥ 2.5 个百分点，同时开启新增现金流补低配把总换手控在 ≤ 65%。',
    hint: '把策略从“never”改为“年度再平衡 (annual)”或“±5% 阈值 (band-5)”，并打开“优先用新增现金流买入低配资产”开关来避免频繁卖出缴税。',
    insightSummary:
      '再平衡的首要使命不是提高牛市涨幅，而是防止牛市悄悄把你的 60/40 变成 76/24 激进仓位；优先用每月新增现金流补低配资产，是最省税费的自动高抛低吸机器。',
  },
  {
    lessonNumber: 7,
    lessonId: 'lesson-07-risk-parity',
    challengeId: 'ch-07-risk-parity-2022-shield',
    title: '闯关任务：打破 60/40 的 90% 股票风险垄断，扛过 2022 股债双杀',
    goal: '重构四资产比例使常态单一资产风险占比 ≤ 38%、抗通胀资产（商品+TIPS）≥ 30%，温和杠杆 ≤ 1.8x 且常态夏普 ≥ 0.45，并在 2022 冲击中跑赢 60/40 至少 4 个百分点。',
    hint: '经典 60/40 有超过 90% 的风险都在赌股票！试着降低股票至 15%–20%、国债 38%–45%、商品/黄金 14%–20%、TIPS 22%–28%，搭配 1.0x–1.3x 温和杠杆（切忌在加息期用 2.0x+ 高杠杆被融资成本反噬）。',
    insightSummary:
      '资金权重不等于风险贡献——在 60/40 里股票垄断了 90% 风险；但风险平价也绝非稳赚圣杯，2022 年高通胀加息导致股债正相关双杀时，过度杠杆与高短端融资利差会瞬间反噬组合。',
  },
  {
    lessonNumber: 8,
    lessonId: 'lesson-08-factor-investing',
    challengeId: 'ch-08-factor-winter-survival',
    title: '闯关任务：设计一个能熬过“7 年因子寒冬”的多因子组合',
    goal: '保留有效因子溢价载荷（SMB+HML+Quality ≥ 0.35），把 Smart Beta 费率控在 ≤ 30 bps、年化跟踪误差 ≤ 6.5%，并守住纪律不割肉，在 12 年寒冬周期末跑赢大盘。',
    hint: '把过激的 1.0 小盘 + 1.0 价值载荷适度收敛到 0.25–0.45 并配一点 Quality（0.25–0.40）平抑周期，费率调到 0.15%–0.25%，把心理止损忍受阈值拉高到 ≥ 25%（不中途投降）。',
    insightSummary:
      '因子溢价本质上是漫长周期里的风险补偿，而非每年打卡领工资；跟踪误差过大会诱发投资者在连续 5 年跑输的寒冬底部割肉，彻底错过随后几年的均值回归大爆发。',
  },
  {
    lessonNumber: 9,
    lessonId: 'lesson-09-sequence-and-withdrawal',
    challengeId: 'ch-09-sequence-risk-guardrails',
    title: '闯关任务：拯救撞上“退休头三年大熊市”的 40 年早退资金池',
    goal: '在 40 年早退 + 早年暴跌 + 低起点回报压测下实现资金全程不归零，启用动态护栏（initialRate ≤ 4.5%）、配置 40%–65% 股票平衡仓，使预计成功率 ≥ 88% 且最低年消费 ≥ $30,000。',
    hint: '5.2% 刚性固定通胀提款配上 85% 激进股票会在早年暴跌后第 23 年破产；把规则切换为“动态护栏 (dynamic-guardrail)”，初始提取率调到 4.0%–4.3%，股票权重放到 45%–55% 即可通关。',
    insightSummary:
      '提款期里的复合增长不再满足乘法交换律——早年暴跌叠加刚性提款会永久摧毁本金基数；只需在熊市接受每年最高 -2.5% 的温和弹性节流护栏，就能把破产风险压近归零。',
  },
  {
    lessonNumber: 10,
    lessonId: 'lesson-10-behavioral-ips',
    challengeId: 'ch-10-personal-ips-fortress',
    title: '闯关任务：把脆弱账户重塑为反人性、抗崩盘的个人 IPS 堡垒',
    goal: '备足 ≥ 6 个月应急现金、清零高息负债，将股票仓位匹配个人 ≤ 25% 容忍回撤线，关闭机械止损且不错过任何高涨日，同时将储蓄率提至 ≥ 18% 并签署 IPS，使韧性评分 ≥ 90。',
    hint: '依次完成四步：应急金补足到 $30,000+（6个月支出）、高息负债清零为 $0、目标股票仓位下调到 40%–45% 让危机回撤不突破 25% 心理防线、关闭止损并把错过最好交易日归零、储蓄率拉到 ≥ 18% 并勾选书面 IPS。',
    insightSummary:
      '决定普通人投资终局的往往不是选到哪只牛股，而是“高储蓄率 + 应急现金垫 + 匹配回撤容忍度的平衡仓位 + 绝不在底部割肉踏空反弹”的书面 IPS 宪法。',
  },
] as const;

export {
  DEFAULT_L01_DILEMMA,
  evaluateL01AssetClassChallenge as evaluateL01Challenge,
  type L01AssetClassInput as L01ChallengeInput,
  type L01Evaluation as L01ChallengeEvaluation,
};
export {
  DEFAULT_L02_DILEMMA,
  evaluateL02CompoundingChallenge as evaluateL02Challenge,
  type L02CompoundingInput as L02ChallengeInput,
  type L02Evaluation as L02ChallengeEvaluation,
};
export {
  DEFAULT_L03_DILEMMA,
  evaluateL03ActiveVsIndexChallenge as evaluateL03Challenge,
  type L03ActiveVsIndexInput as L03ChallengeInput,
  type L03Evaluation as L03ChallengeEvaluation,
};
export {
  DEFAULT_L04_DILEMMA,
  evaluateL04DcaChallenge as evaluateL04Challenge,
  type L04DcaChallengeInput as L04ChallengeInput,
  type L04Evaluation as L04ChallengeEvaluation,
};
export {
  DEFAULT_L05_DILEMMA,
  evaluateL05FrontierChallenge as evaluateL05Challenge,
  type L05FrontierInput as L05ChallengeInput,
  type L05Evaluation as L05ChallengeEvaluation,
};
export {
  DEFAULT_L06_DILEMMA,
  evaluateL06RebalancingChallenge as evaluateL06Challenge,
  type L06RebalancingInput as L06ChallengeInput,
  type L06Evaluation as L06ChallengeEvaluation,
};
export {
  DEFAULT_L07_DILEMMA,
  evaluateL07RiskParityChallenge as evaluateL07Challenge,
  type L07RiskParityInput as L07ChallengeInput,
  type L07Evaluation as L07ChallengeEvaluation,
};
export {
  DEFAULT_L08_DILEMMA,
  evaluateL08FactorChallenge as evaluateL08Challenge,
  type L08FactorInput as L08ChallengeInput,
  type L08Evaluation as L08ChallengeEvaluation,
};
export {
  DEFAULT_L09_DILEMMA,
  evaluateL09WithdrawalChallenge as evaluateL09Challenge,
  type L09WithdrawalInput as L09ChallengeInput,
  type L09Evaluation as L09ChallengeEvaluation,
};
export {
  DEFAULT_L10_DILEMMA,
  evaluateL10IpsChallenge as evaluateL10Challenge,
  type L10BehavioralIpsInput as L10ChallengeInput,
  type L10Evaluation as L10ChallengeEvaluation,
};

export function createL01DefaultChallengeInput(): L01AssetClassInput {
  return { ...DEFAULT_L01_DILEMMA };
}
export function createL02DefaultChallengeInput(): L02CompoundingInput {
  return { ...DEFAULT_L02_DILEMMA };
}
export function createL03DefaultChallengeInput(): L03ActiveVsIndexInput {
  return { ...DEFAULT_L03_DILEMMA };
}
export function createL04DefaultChallengeInput(): L04DcaChallengeInput {
  return { ...DEFAULT_L04_DILEMMA };
}
export function createL05DefaultChallengeInput(): L05FrontierInput {
  return { ...DEFAULT_L05_DILEMMA };
}
export function createL06DefaultChallengeInput(): L06RebalancingInput {
  return { ...DEFAULT_L06_DILEMMA };
}
export function createL07DefaultChallengeInput(): L07RiskParityInput {
  return {
    ...DEFAULT_L07_DILEMMA,
    weightsPct: [...DEFAULT_L07_DILEMMA.weightsPct] as [number, number, number, number],
  };
}
export function createL08DefaultChallengeInput(): L08FactorInput {
  return { ...DEFAULT_L08_DILEMMA };
}
export function createL09DefaultChallengeInput(): L09WithdrawalInput {
  return { ...DEFAULT_L09_DILEMMA };
}
export function createL10DefaultChallengeInput(): L10BehavioralIpsInput {
  return { ...DEFAULT_L10_DILEMMA };
}
