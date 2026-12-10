/**
 * Pure-Math Guided Discovery Challenge Registry & Evaluators for `options-intuition` (L01-L10).
 *
 * Bridges all pure TypeScript math engines into uniform `{ isSolved, checklist, progressLabel }`
 * challenge evaluators and provides canonical metadata + fresh default-state factories for `<ChallengeCard />`.
 */

import type { ChallengeCheckItem } from '../../../shell/types';
import {
  type BinomialParams,
  priceBinomialCRR,
} from './binomialTree';
import {
  type BsmParams,
  type OptionType,
  type PositionSide,
  priceBsmOption,
} from './blackScholes';
import {
  type HedgingScenario,
  type RebalanceMode,
  simulateDeltaHedging,
} from './deltaHedging';
import {
  type OptionLeg,
  analyzeMultiLegPortfolio,
} from './multiLeg';
import {
  type ParityArbitrageDirection,
  type SingleLegPayoffInput,
  analyzeParityArbitrage,
  analyzeSingleLegPayoff,
} from './payoffAndParity';
import {
  buildImpliedVolSmile,
  computeModelFreeVixApprox,
} from './skewAndVix';
import {
  type MarginMode,
  type TailShockScenario,
  type TailStrategy,
  simulateTailStress,
} from './tailStress';

export interface ChallengeEvaluation {
  isSolved: boolean;
  checklist: ChallengeCheckItem[];
  progressLabel: string;
}

export const OPTIONS_CHALLENGE_IDS = [
  'ch-01-payoff-asymmetry-escape',
  'ch-02-parity-arbitrage-lock',
  'ch-03-binomial-no-arb-invariance',
  'ch-04-bsm-time-convergence',
  'ch-05-gamma-explosion',
  'ch-06-earnings-iv-crush',
  'ch-07-skew-vix-panic',
  'ch-08-multileg-iron-condor',
  'ch-09-delta-hedging-scalp',
  'ch-10-tail-survival',
] as const;

export type OptionsChallengeId = (typeof OPTIONS_CHALLENGE_IDS)[number];

export interface OptionsChallengeMeta {
  lessonNumber: number;
  lessonId: string;
  challengeId: OptionsChallengeId;
  title: string;
  goal: string;
  hint: string;
  insightSummary: string;
}

export const OPTIONS_CHALLENGES: readonly OptionsChallengeMeta[] = [
  {
    lessonNumber: 1,
    lessonId: 'lesson-01-payoff-asymmetry',
    challengeId: 'ch-01-payoff-asymmetry-escape',
    title: '闯关任务：逃离“高胜率裸卖 Put 捡硬币”陷阱',
    goal: '从高胜率但亏损高达 -$96.5 的裸卖 Put 切换为买方（Long）结构，将最大亏损锁死在标的价格的 ≤ 15% 以内，同时保留 ≥ 3 倍最大亏损（或无上限）的正凸性上行潜力。',
    hint: '把方向从卖方（Short）切回买方（Long Call 或 Long Put），确保单份权利金 ≤ $15（≤ 15% 标的现价），对比高胜率小赚大亏与低胜率有限亏损的分布差异。',
    insightSummary:
      '期权卖方 75%–85% 的胜率是用“承担肥尾黑天鹅爆仓风险”换来的；买方支付有限权利金锁定最大亏损，通过正凸性在极端单边行情里以小博大。',
  },
  {
    lessonNumber: 2,
    lessonId: 'lesson-02-intrinsic-parity',
    challengeId: 'ch-02-parity-arbitrage-lock',
    title: '闯关任务：捕获被高估的 Call，锁定无风险平价套利',
    goal: '在存在 ≥ $1.50 平价偏离（Call 相对 Put + S - PV(K) 高估）的报价中，选择精准的四腿合成套利方向，锁定 ≥ $1.50/股无风险现金流且净 Delta 为 0。',
    hint: '当 C - P > S·e^(-qT) - K·e^(-rT) 时，口诀是“卖贵买便宜”：卖出高估的 Call + 买入 Put + 买入现货 + 借入 PV(K) 现金。',
    insightSummary:
      'Put-Call Parity 不依赖任何波动率模型或股价分布假设；只要到期时两套头寸的现金流在所有状态下严格相等，今天的价格差就必须等于无风险套利利润。',
  },
  {
    lessonNumber: 3,
    lessonId: 'lesson-03-binomial-replication',
    challengeId: 'ch-03-binomial-no-arb-invariance',
    title: '闯关任务：证明“真实涨跌概率无关性”并解锁美式提前行权',
    goal: '保持无套利树条件（d < e^(rΔt) < u），分别在悲观（p_real ≤ 25%）与乐观（p_real ≥ 75%）视角下核验复制组合价值完全不变，然后切换为美式看跌期权（r > 0）观察提前行权溢价 > 0。',
    hint: '先分别拖动真实上涨概率到 20% 与 80% 观察期权价纹丝不动，再把期权类型设为 Put、行权方式改为 American 且保持利率 r > 0。',
    insightSummary:
      '因为股票与无风险债券能 100% 精确复制二叉树两分支，期权价格只能等于复制成本，与交易员主观有多看多/看空完全无关；而在正利率下，深度实值美式 Put 早拿现金生息优于死等到期。',
  },
  {
    lessonNumber: 4,
    lessonId: 'lesson-04-bsm-five-knobs',
    challengeId: 'ch-04-bsm-time-convergence',
    title: '闯关任务：见证 T+0 曲线向到期折线收敛',
    goal: '将剩余到期时间 T 推进至临近到期（≤ 5 天），保持标的价格在行权价 ±15% 区间内观察折角，并把外在时间价值抽干至 ≤ $0.60。',
    hint: '点击时间推演或将剩余天数调到 1–3 天（保持波动率在 20%–25% 左右、标的价格靠近行权价），看平滑的 BSM 现价曲线紧紧贴合到期折线。',
    insightSummary:
      '时间价值本质上是“未来还有机会逆转”的期权溢价；越接近到期，不确定性窗口塌缩，T+0 曲线迅速抽干全部时间价值，最终精准收敛到到期分段折线。',
  },
  {
    lessonNumber: 5,
    lessonId: 'lesson-05-delta-gamma',
    challengeId: 'ch-05-gamma-explosion',
    title: '闯关任务：复现“末日轮”平值 Gamma 奇点爆炸',
    goal: '将剩余天数压至 ≤ 2 天（未到期 > 0）、标的价格贴近行权价（|S - K|/K ≤ 2%），触发平值附近的 Gamma 爆炸（Gamma ≥ 0.08）。',
    hint: '把原本 30 天期虚值期权拉到行权价附近（S ≈ 100），同时把到期天数压到 1–2 天（保持正常波动率 15%–35%），观察 Delta 变为阶跃悬崖、Gamma 飙升。',
    insightSummary:
      '由于平值 Gamma 正比于 1/(σ√T)，临近到期最后 48 小时内，微小的标的波动都会让 Delta 剧烈跳变（Pin Risk），这也是 0DTE 末日轮一夜暴涨或归零的数学根源。',
  },
  {
    lessonNumber: 6,
    lessonId: 'lesson-06-theta-vega-ivcrush',
    challengeId: 'ch-06-earnings-iv-crush',
    title: '闯关任务：破解财报夜“涨了 +4% 却亏钱”的 IV Crush 魔咒',
    goal: '在财报前高 IV（≥ 80%）一夜腰斩至财报后（≤ 45%）、股价仅温和上涨（+1% ~ +5%）的真实困局下，通过改用牛市看涨价差（Bull Call Spread）或调整行权价，使财报后净收益 > +$0.25。',
    hint: '买入单腿深度虚值 Call（K=108）会被暴跌的 Vega 砸穿；试着把策略切换为“牛市看涨价差（Bull Call Spread，例如买入 100 Call 卖出 104 Call）”对冲掉净 Vega，或改选实值行权价。',
    insightSummary:
      '财报前的高 IV 早已把巨幅跳空计价入权利金；事后不确定性落地导致 IV Crush，做多单腿高 Vega 期权即使猜对方向也会被波动率暴跌吞噬，而垂直价差能有效中和 Vega 毒丸。',
  },
  {
    lessonNumber: 7,
    lessonId: 'lesson-07-iv-smile-skew-vix',
    challengeId: 'ch-07-skew-vix-panic',
    title: '闯关任务：用“左尾恐慌”把平坦 BSM 扭曲出 Skew 并推高 VIX',
    goal: '保持平值波动率（ATM Vol）≤ 30% 不靠暴力抬高全盘波动率，通过调高左尾偏度与崩盘跳跃强度，使 25-Delta 虚值 Put 偏度 ≥ 10%（0.10），同时观察 1/K² 加权的 VIX 恐慌指数攀升至 ≥ 30。',
    hint: '不要把平值波动率直接拉高，而是重点提高左尾崩盘强度（如调至 1.0–1.5）与偏度斜率（如 0.3–0.5），观察虚值 Put 暴涨如何主导 VIX。',
    insightSummary:
      '1987 年黑色星期一后市场彻底抛弃了平坦波动率假设；由于 VIX 采用 1/K² 权重，低行权价虚值 Put 携带的左尾崩盘溢价会被几何级放大，成为恐慌指数飙升的核心引擎。',
  },
  {
    lessonNumber: 8,
    lessonId: 'lesson-08-multileg-iron-condor',
    challengeId: 'ch-08-multileg-iron-condor',
    title: '闯关任务：拼装一个“高胜率、正 Theta、风险封顶”的铁鹰（Iron Condor）',
    goal: '构建 2–4 腿有限风险组合（锁死双边最大亏损上限），在保持方向近似中性（|净 Delta| ≤ 0.10）且每日赚取正时间租金（每日净 Theta > 0）的前提下，使盈利概率 PoP ≥ 62% 且最大收益 > 0。',
    hint: '默认裸卖跨式亏损无上限且胜率不足；在外侧加上虚值 Put 保护翼与虚值 Call 保护翼组成 4 腿 Iron Condor（例如 Buy 88P / Sell 94P / Sell 106C / Buy 112C）。',
    insightSummary:
      '好的期权结构不是赌单边暴富，而是用买卖组合精确裁剪收益分布：卖出中间区间赚取高胜率 Theta，买入外侧廉价虚值翼锁死黑天鹅亏损上限。',
  },
  {
    lessonNumber: 9,
    lessonId: 'lesson-09-delta-hedging-scalp',
    challengeId: 'ch-09-delta-hedging-scalp',
    title: '闯关任务：靠动态 Delta 对冲收割“已实现波动率 > 隐含波动率”价差',
    goal: '在「剧烈震荡 (高 RV)」（且 RV > IV）路径中，为期权多头选择有效的动态再平衡策略（告别“不对冲 (裸持)”），控制摩擦损耗使最终对冲净收益 > 0 且严格跑赢不对称裸持（对冲净收益严格跑赢裸持）。',
    hint: '如果选择“不对冲 (裸持)”，来回震荡回归原点会让期权买方亏光时间价值；切换到“每步再平衡”或“Delta 带宽对冲”并控制合理手续费，把震荡转化为 Gamma 现金流。',
    insightSummary:
      '裸拿期权多头怕横盘震荡回归，而动态 Delta 对冲剥离了方向赌注，把收益锚定在 (RV² - IV²) 上；但再平衡频率越高手续费越重，必须用 Delta 带宽权衡方差与摩擦。',
  },
  {
    lessonNumber: 10,
    lessonId: 'lesson-10-tail-survival',
    challengeId: 'ch-10-tail-survival',
    title: '闯关任务：穿越 2020 熔断黑天鹅——挽救即将强平的卖方账户',
    goal: '保持至少 1 张真实仓位（卖出张数 ≥ 1 张），逃离高杠杆裸卖空在极端暴跌中的强平悬崖：切换为有限风险价差（Bull Put Spread / Iron Condor）与「线性 USD 保证金」模式并合理控制张数，使不被强平（状态：安全存活）且净值回撤 ≤ 30%。',
    hint: '把策略从裸卖 Put 切换为 Bull Put Spread 或 Iron Condor 锁死单张最大亏损，确保处于「线性 USD 保证金」模式，并将张数控制在保守区间（如 ≤ 250 张，使最大理论亏损 ≤ 30% 本金）。',
    insightSummary:
      '卖方爆仓往往不是因为“方向完全看错”，而是裸卖空的维持保证金在暴跌 + IV 暴涨时呈非线性跳升；唯有提前用价差封死尾部亏损并避开币本位双杀螺旋，才能活过黑天鹅。',
  },
] as const;

// === L01 ===
export type L01ChallengeInput = SingleLegPayoffInput;

export function createL01DefaultChallengeInput(): L01ChallengeInput {
  return {
    type: 'put',
    side: 'short',
    strike: 100,
    spot: 100,
    premium: 3.5,
    vol: 0.25,
    timeYears: 30 / 365,
    rate: 0.05,
  };
}

export function evaluateL01Challenge(
  input: L01ChallengeInput,
): ChallengeEvaluation {
  const res = analyzeSingleLegPayoff(input);
  const spot = Math.max(0.01, input.spot);
  const absMaxLoss = res.maxLoss === null ? Infinity : Math.abs(res.maxLoss);
  const isBuyer = input.side === 'long';
  const validPremium = input.premium > 0;
  const cappedDownside = !res.isUncappedLoss && absMaxLoss <= 0.15 * spot;
  const positiveConvexity =
    res.isUncappedProfit ||
    (res.maxProfit !== null && res.maxProfit >= absMaxLoss * 3);

  const checklist: ChallengeCheckItem[] = [
    { label: '切换为期权买方（Long）避免卖方捡硬币陷阱', met: isBuyer },
    {
      label: `最大亏损封顶且 ≤ 15% 现价（当前：${
        res.maxLoss === null ? '无上限' : `$${absMaxLoss.toFixed(2)}`
      } / 目标 ≤ $${(0.15 * spot).toFixed(2)}）`,
      met: cappedDownside && validPremium,
    },
    {
      label: '具备非对称上行潜力（无上限或 ≥ 3x 最大亏损）',
      met: positiveConvexity,
    },
  ];

  const isSolved = checklist.every((c) => c.met);
  const lossLabel =
    res.maxLoss === null ? '无上限' : `-$${absMaxLoss.toFixed(2)}`;
  return {
    isSolved,
    checklist,
    progressLabel: `方向：${input.side === 'long' ? '买方 Long' : '卖方 Short'} · 最大亏损：${lossLabel} · 胜率 ${(res.probOfProfit * 100).toFixed(1)}%`,
  };
}

// === L02 ===
export interface L02ChallengeInput {
  spot: number;
  strike: number;
  timeYears: number;
  rate: number;
  divYield: number;
  marketCallPrice: number;
  marketPutPrice: number;
  chosenDirection: ParityArbitrageDirection;
}

export function createL02DefaultChallengeInput(): L02ChallengeInput {
  const base = {
    spot: 100,
    strike: 100,
    timeYears: 0.5,
    rate: 0.05,
    divYield: 0,
  };
  const fairCall = priceBsmOption('call', { ...base, vol: 0.25 }).price;
  const fairPut = priceBsmOption('put', { ...base, vol: 0.25 }).price;
  return {
    ...base,
    marketCallPrice: Number((fairCall + 2.5).toFixed(4)),
    marketPutPrice: Number(fairPut.toFixed(4)),
    chosenDirection: 'no-arbitrage',
  };
}

export function evaluateL02Challenge(
  input: L02ChallengeInput,
): ChallengeEvaluation {
  const parity = analyzeParityArbitrage(input);
  const hasOpportunity = parity.absGap >= 1.5;
  const matchedDirection =
    parity.arbitrageDirection !== 'no-arbitrage' &&
    input.chosenDirection === parity.arbitrageDirection;
  const profitOk = parity.lockedArbitrageProfit >= 1.5;

  const checklist: ChallengeCheckItem[] = [
    {
      label: `存在可套利平价偏离 ≥ $1.50（当前：$${parity.absGap.toFixed(2)}）`,
      met: hasOpportunity,
    },
    {
      label: '选对合成套利四腿方向（卖高估腿 + 买低估腿 + 对冲现货现金）',
      met: matchedDirection,
    },
    {
      label: `锁定无风险利润 ≥ $1.50（净 Delta = ${parity.netDeltaAtEntry}）`,
      met: profitOk && matchedDirection,
    },
  ];

  const isSolved = checklist.every((c) => c.met);
  return {
    isSolved,
    checklist,
    progressLabel: `平价偏离：$${parity.absGap.toFixed(2)} · 锁定套利：$${
      matchedDirection ? parity.lockedArbitrageProfit.toFixed(2) : '0.00'
    }`,
  };
}

// === L03 ===
export interface L03ChallengeInput extends BinomialParams {
  type: OptionType;
  pReal: number;
  verifiedLowPReal: boolean;
  verifiedHighPReal: boolean;
}

export function createL03DefaultChallengeInput(): L03ChallengeInput {
  return {
    type: 'put',
    spot: 90,
    strike: 100,
    timeYears: 1.0,
    rate: 0.06,
    divYield: 0,
    vol: 0.25,
    steps: 25,
    style: 'european',
    pReal: 0.5,
    verifiedLowPReal: false,
    verifiedHighPReal: false,
  };
}

export function evaluateL03Challenge(
  input: L03ChallengeInput,
): ChallengeEvaluation {
  const crr = priceBinomialCRR(input.type, input);
  const verifiedLow = input.verifiedLowPReal || input.pReal <= 0.25;
  const verifiedHigh = input.verifiedHighPReal || input.pReal >= 0.75;
  const invarianceVerified = verifiedLow && verifiedHigh;
  const americanPutEarly =
    input.type === 'put' &&
    input.style === 'american' &&
    input.rate > 0 &&
    crr.earlyExercisePremium > 0;

  const checklist: ChallengeCheckItem[] = [
    {
      label: '满足无套利二叉树条件 d < e^(rΔt) < u',
      met: crr.arbitrageFree,
    },
    {
      label: '已在悲观 (≤ 25%) 与乐观 (≥ 75%) 主观概率下验证复制价不变性',
      met: invarianceVerified,
    },
    {
      label: '启用美式看跌期权（r > 0）并观察到提前行权溢价 > 0',
      met: americanPutEarly,
    },
  ];

  const isSolved = checklist.every((c) => c.met);
  return {
    isSolved,
    checklist,
    progressLabel: `定价 $${crr.price.toFixed(2)} · 提前行权溢价 $${crr.earlyExercisePremium.toFixed(3)} · 风险中性 p=${(crr.pRiskNeutral * 100).toFixed(1)}%`,
  };
}

// === L04 ===
export interface L04ChallengeInput extends BsmParams {
  type: OptionType;
}

export function createL04DefaultChallengeInput(): L04ChallengeInput {
  return {
    type: 'call',
    spot: 100,
    strike: 100,
    timeYears: 180 / 365,
    rate: 0.05,
    divYield: 0,
    vol: 0.25,
  };
}

export function evaluateL04Challenge(
  input: L04ChallengeInput,
): ChallengeEvaluation {
  const bsm = priceBsmOption(input.type, input);
  const days = input.timeYears * 365;
  const nearExpiry = days > 0 && days <= 5 + 1e-6;
  const nearStrike =
    input.strike > 0 && Math.abs(input.spot - input.strike) / input.strike <= 0.15;
  const drainedTimeValue = Math.abs(bsm.timeValue) <= 0.6;

  const checklist: ChallengeCheckItem[] = [
    {
      label: `推进剩余天数至 ≤ 5 天（当前：${days.toFixed(1)} 天）`,
      met: nearExpiry,
    },
    {
      label: '保持标的价格在行权价 ±15% 折点附近观察收敛',
      met: nearStrike,
    },
    {
      label: `外在时间价值抽干至 ≤ $0.60（当前：$${bsm.timeValue.toFixed(2)}）`,
      met: drainedTimeValue,
    },
  ];

  const isSolved = checklist.every((c) => c.met);
  return {
    isSolved,
    checklist,
    progressLabel: `剩余 ${days.toFixed(1)} 天 · 期权价 $${bsm.price.toFixed(2)} · 时间价值 $${bsm.timeValue.toFixed(2)}`,
  };
}

// === L05 ===
export interface L05ChallengeInput extends BsmParams {
  type: OptionType;
}

export function createL05DefaultChallengeInput(): L05ChallengeInput {
  return {
    type: 'call',
    spot: 85,
    strike: 100,
    timeYears: 30 / 365,
    rate: 0.05,
    divYield: 0,
    vol: 0.25,
  };
}

export function evaluateL05Challenge(
  input: L05ChallengeInput,
): ChallengeEvaluation {
  const bsm = priceBsmOption(input.type, input);
  const days = input.timeYears * 365;
  const nearExpiry = days >= 0.1 && days <= 2 + 1e-6;
  const nearAtm =
    input.strike > 0 && Math.abs(input.spot - input.strike) / input.strike <= 0.02;
  const gammaExplosion = bsm.gamma >= 0.08;

  const checklist: ChallengeCheckItem[] = [
    {
      label: `进入末日轮窗口：剩余天数 ≤ 2 天且未到期（当前：${days.toFixed(1)} 天）`,
      met: nearExpiry,
    },
    {
      label: `标的价格贴近行权价 |S - K|/K ≤ 2%（当前：${(
        (Math.abs(input.spot - input.strike) / Math.max(0.01, input.strike)) *
        100
      ).toFixed(1)}%）`,
      met: nearAtm,
    },
    {
      label: `平值 Gamma 爆炸 ≥ 0.08（当前：${bsm.gamma.toFixed(4)}）`,
      met: gammaExplosion,
    },
  ];

  const isSolved = checklist.every((c) => c.met);
  return {
    isSolved,
    checklist,
    progressLabel: `Gamma：${bsm.gamma.toFixed(4)} · Delta：${bsm.delta.toFixed(3)} · 剩余 ${days.toFixed(1)} 天`,
  };
}

// === L06 ===
export interface L06ChallengeInput {
  spotPre: number;
  spotMovePct: number;
  strike: number;
  daysToExpiryPre: number;
  ivPre: number;
  ivPost: number;
  rate: number;
  strategy: 'long-call' | 'bull-call-spread';
  spreadUpperStrike: number;
}

export function createL06DefaultChallengeInput(): L06ChallengeInput {
  return {
    spotPre: 100,
    spotMovePct: 0.04,
    strike: 108,
    daysToExpiryPre: 3,
    ivPre: 0.9,
    ivPost: 0.4,
    rate: 0.05,
    strategy: 'long-call',
    spreadUpperStrike: 112,
  };
}

export function evaluateL06Challenge(input: L06ChallengeInput): ChallengeEvaluation & {
  preCost: number;
  postValue: number;
  postEarningsPnl: number;
  netVega: number;
} {
  const spotPre = Math.max(0.01, input.spotPre);
  const spotPost = spotPre * (1 + input.spotMovePct);
  const tPre = Math.max(2 / 365, input.daysToExpiryPre / 365);
  const tPost = Math.max(1 / 365, (input.daysToExpiryPre - 1) / 365);
  const upperStrike = Math.max(input.strike + 1, input.spreadUpperStrike);

  let preCost = 0;
  let postValue = 0;
  let netVega = 0;

  if (input.strategy === 'long-call') {
    const pre = priceBsmOption('call', {
      spot: spotPre,
      strike: input.strike,
      timeYears: tPre,
      rate: input.rate,
      vol: input.ivPre,
    });
    const post = priceBsmOption('call', {
      spot: spotPost,
      strike: input.strike,
      timeYears: tPost,
      rate: input.rate,
      vol: input.ivPost,
    });
    preCost = pre.price;
    postValue = post.price;
    netVega = pre.vega;
  } else {
    const longPre = priceBsmOption('call', {
      spot: spotPre,
      strike: input.strike,
      timeYears: tPre,
      rate: input.rate,
      vol: input.ivPre,
    });
    const shortPre = priceBsmOption('call', {
      spot: spotPre,
      strike: upperStrike,
      timeYears: tPre,
      rate: input.rate,
      vol: input.ivPre,
    });
    const longPost = priceBsmOption('call', {
      spot: spotPost,
      strike: input.strike,
      timeYears: tPost,
      rate: input.rate,
      vol: input.ivPost,
    });
    const shortPost = priceBsmOption('call', {
      spot: spotPost,
      strike: upperStrike,
      timeYears: tPost,
      rate: input.rate,
      vol: input.ivPost,
    });
    preCost = Math.max(0.01, longPre.price - shortPre.price);
    postValue = longPost.price - shortPost.price;
    netVega = longPre.vega - shortPre.vega;
  }

  const postEarningsPnl = postValue - preCost;
  const ivCrushPreserved =
    input.ivPre >= 0.8 &&
    input.ivPost <= 0.45 &&
    input.ivPre - input.ivPost >= 0.35;
  const realisticMovePreserved =
    input.spotMovePct > 0 && input.spotMovePct <= 0.05;
  const profitable = postEarningsPnl > 0.25;

  const checklist: ChallengeCheckItem[] = [
    {
      label: '保留真实财报夜 IV Crush 冲击（IV 从 ≥ 80% 骤降至 ≤ 45%）',
      met: ivCrushPreserved,
    },
    {
      label: '保留温和看涨涨幅（0% < 涨幅 ≤ +5%）',
      met: realisticMovePreserved,
    },
    {
      label: `改用垂直价差对冲 Vega 或优选行权价，使财报后净盈利 > +$0.25（当前：${
        postEarningsPnl >= 0 ? '+' : ''
      }$${postEarningsPnl.toFixed(2)}）`,
      met: profitable,
    },
  ];

  const isSolved = checklist.every((c) => c.met);
  return {
    isSolved,
    checklist,
    progressLabel: `财报后净盈亏：${postEarningsPnl >= 0 ? '+' : ''}$${postEarningsPnl.toFixed(2)} · 净 Vega：${netVega.toFixed(3)}`,
    preCost,
    postValue,
    postEarningsPnl,
    netVega,
  };
}

// === L07 ===
export interface L07ChallengeInput {
  spot: number;
  atmVol: number;
  skewSlope: number;
  smileCurvature: number;
  crashTailIntensity: number;
  timeYears: number;
  rate: number;
}

export function createL07DefaultChallengeInput(): L07ChallengeInput {
  return {
    spot: 100,
    atmVol: 0.18,
    skewSlope: 0,
    smileCurvature: 0,
    crashTailIntensity: 0,
    timeYears: 30 / 365,
    rate: 0.05,
  };
}

const DEFAULT_SMILE_STRIKES = [
  65, 70, 75, 80, 85, 90, 95, 100, 105, 110, 115, 120, 125, 130, 135,
];

export function evaluateL07Challenge(input: L07ChallengeInput): ChallengeEvaluation & {
  putSkew25d: number;
  vixIndex: number;
} {
  const smile = buildImpliedVolSmile({
    ...input,
    strikes: DEFAULT_SMILE_STRIKES,
  });
  const vix = computeModelFreeVixApprox({
    spot: input.spot,
    rate: input.rate,
    timeYears: input.timeYears,
    strikes: smile.points.map((p) => p.strike),
    callPrices: smile.points.map((p) => p.marketCallPrice),
    putPrices: smile.points.map((p) => p.marketPutPrice),
  });

  const keepNormalAtm = input.atmVol <= 0.3;
  const skewOk = smile.putSkew25d >= 0.1;
  const vixOk = vix.vixIndex >= 30;

  const checklist: ChallengeCheckItem[] = [
    {
      label: `保持平值波动率（ATM Vol）≤ 30%（避免直接调高全盘波动率作弊，当前：${(
        input.atmVol * 100
      ).toFixed(1)}%）`,
      met: keepNormalAtm,
    },
    {
      label: `25-Delta Put 偏度 ≥ 10.0%（当前：+${(smile.putSkew25d * 100).toFixed(1)}%）`,
      met: skewOk,
    },
    {
      label: `左尾 1/K² 加权推高 VIX 恐慌指数 ≥ 30.0（当前：${vix.vixIndex.toFixed(1)}）`,
      met: vixOk,
    },
  ];

  const isSolved = checklist.every((c) => c.met);
  return {
    isSolved,
    checklist,
    progressLabel: `25d Put 偏度：+${(smile.putSkew25d * 100).toFixed(1)}% · VIX：${vix.vixIndex.toFixed(1)}`,
    putSkew25d: smile.putSkew25d,
    vixIndex: vix.vixIndex,
  };
}

// === L08 ===
export interface L08ChallengeInput {
  spot: number;
  rate: number;
  legs: OptionLeg[];
}

export function createL08DefaultChallengeInput(): L08ChallengeInput {
  return {
    spot: 100,
    rate: 0.05,
    legs: [
      {
        id: 'short-call',
        type: 'call',
        side: 'short',
        strike: 100,
        qty: 1,
        timeYears: 30 / 365,
        vol: 0.25,
      },
      {
        id: 'short-put',
        type: 'put',
        side: 'short',
        strike: 100,
        qty: 1,
        timeYears: 30 / 365,
        vol: 0.25,
      },
    ],
  };
}

export function evaluateL08Challenge(
  input: L08ChallengeInput,
): ChallengeEvaluation {
  const port = analyzeMultiLegPortfolio({
    spot: input.spot,
    rate: input.rate,
    legs: input.legs,
  });

  const legCountOk = input.legs.length >= 2 && input.legs.length <= 4;
  const definedRisk = !port.isUncappedLoss && port.maxLoss !== null;
  const highPop = port.probOfProfit >= 0.62;
  const positiveTheta = port.netThetaPerDay > 0;
  const deltaNeutral = Math.abs(port.netDelta) <= 0.1;
  const positiveMaxProfit = port.maxProfit === null || port.maxProfit > 0;

  const checklist: ChallengeCheckItem[] = [
    {
      label: `组合由 2–4 条腿构成且有正收益空间（当前：${input.legs.length} 腿）`,
      met: legCountOk && positiveMaxProfit,
    },
    {
      label: `封死尾部风险（锁死双边最大亏损上限，最大亏损：${
        port.maxLoss === null ? '无上限' : `$${port.maxLoss.toFixed(2)}`
      }）`,
      met: definedRisk,
    },
    {
      label: `胜率 PoP ≥ 62.0%（当前：${(port.probOfProfit * 100).toFixed(1)}%）`,
      met: highPop,
    },
    {
      label: `每日收取正时间租金 Theta > 0 且方向近似中性 |Δ| ≤ 0.10（Θ=${port.netThetaPerDay.toFixed(3)}, Δ=${port.netDelta.toFixed(3)}）`,
      met: positiveTheta && deltaNeutral,
    },
  ];

  const isSolved = checklist.every((c) => c.met);
  return {
    isSolved,
    checklist,
    progressLabel: `胜率 ${(port.probOfProfit * 100).toFixed(1)}% · 净 Theta ${port.netThetaPerDay.toFixed(3)}/天 · 净 Delta ${port.netDelta.toFixed(3)}`,
  };
}

// === L09 ===
export interface L09ChallengeInput {
  spot0: number;
  strike: number;
  timeYears: number;
  rate: number;
  impliedVol: number;
  realizedVol: number;
  scenario: HedgingScenario;
  rebalanceMode: RebalanceMode;
  deltaBand: number;
  feeBps: number;
  optionSide: PositionSide;
  optionType: OptionType;
  steps: number;
}

export function createL09DefaultChallengeInput(): L09ChallengeInput {
  return {
    spot0: 100,
    strike: 100,
    timeYears: 30 / 365,
    rate: 0.05,
    impliedVol: 0.2,
    realizedVol: 0.4,
    scenario: 'choppy-high-rv',
    rebalanceMode: 'unhedged',
    deltaBand: 0.08,
    feeBps: 5,
    optionSide: 'long',
    optionType: 'call',
    steps: 30,
  };
}

export function evaluateL09Challenge(
  input: L09ChallengeInput,
): ChallengeEvaluation {
  const sim = simulateDeltaHedging(input);
  const validScenario =
    input.scenario === 'choppy-high-rv' &&
    input.optionSide === 'long' &&
    input.realizedVol > input.impliedVol;
  const activeHedging =
    input.rebalanceMode !== 'unhedged' && sim.rebalanceCount > 0;
  const profitable = sim.hedgedPnl > 0;
  const beatsUnhedged = sim.hedgedPnl > sim.unhedgedPnl;

  const checklist: ChallengeCheckItem[] = [
    {
      label: '处于「剧烈震荡 (高 RV)」场景（期权多头且 RV > IV）',
      met: validScenario,
    },
    {
      label: `启用动态 Delta 再平衡（已调仓 ${sim.rebalanceCount} 次）`,
      met: activeHedging,
    },
    {
      label: `对冲后净盈亏 > $0 且跑赢不对冲（对冲：$${sim.hedgedPnl.toFixed(2)} vs 裸持：$${sim.unhedgedPnl.toFixed(2)}）`,
      met: profitable && beatsUnhedged,
    },
  ];

  const isSolved = checklist.every((c) => c.met);
  return {
    isSolved,
    checklist,
    progressLabel: `对冲盈亏：$${sim.hedgedPnl.toFixed(2)} · 裸持：$${sim.unhedgedPnl.toFixed(2)} · 调仓 ${sim.rebalanceCount} 次`,
  };
}

// === L10 ===
export interface L10ChallengeInput {
  accountEquity: number;
  spot0: number;
  strike: number;
  timeYears: number;
  rate: number;
  iv0: number;
  strategy: TailStrategy;
  contracts: number;
  shockScenario: TailShockScenario;
  marginMode: MarginMode;
  spreadWidthPct: number;
}

export function createL10DefaultChallengeInput(): L10ChallengeInput {
  return {
    accountEquity: 10000,
    spot0: 100,
    strike: 95,
    timeYears: 30 / 365,
    rate: 0.05,
    iv0: 0.22,
    strategy: 'naked-short-put',
    contracts: 250,
    shockScenario: '2020-covid-crash',
    marginMode: 'linear-usd',
    spreadWidthPct: 0.1,
  };
}

export function evaluateL10Challenge(
  input: L10ChallengeInput,
): ChallengeEvaluation {
  const stress = simulateTailStress(input);
  const hasRealPosition = input.contracts >= 1;
  const definedRisk =
    input.strategy === 'bull-put-spread' || input.strategy === 'iron-condor';
  const safeMarginMode = input.marginMode === 'linear-usd';
  const survives = !stress.liquidated;
  const controlledLoss =
    stress.equityLossPct <= 30 && stress.usdEquivalentLossPct <= 30;

  const checklist: ChallengeCheckItem[] = [
    {
      label: `保留至少 1 张真实持仓（当前：${input.contracts} 张）`,
      met: hasRealPosition,
    },
    {
      label: '从裸卖空切换为有限风险价差（Bull Put Spread / Iron Condor）且使用「线性 USD 保证金」模式',
      met: definedRisk && safeMarginMode,
    },
    {
      label: `扛过黑天鹅冲击不被强平（当前状态：${stress.liquidated ? '已触发强平' : '安全存活'}）`,
      met: survives,
    },
    {
      label: `净值回撤 ≤ 30.0%（当前：${stress.equityLossPct.toFixed(1)}%）`,
      met: controlledLoss,
    },
  ];

  const isSolved = checklist.every((c) => c.met);
  return {
    isSolved,
    checklist,
    progressLabel: `状态：${stress.liquidated ? '已爆仓强平' : '安全存活'} · 回撤：${stress.equityLossPct.toFixed(1)}% · 保证金率：${stress.minMarginRatio.toFixed(2)}x`,
  };
}
