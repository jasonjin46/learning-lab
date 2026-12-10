/**
 * Pure-Math Guided Discovery Challenge Registry & Evaluators for `financial-statements-101` (L01-L10).
 *
 * Bridges all 10 pure TypeScript math engines (`accountingEquation.ts` .. `fraudMScore.ts`)
 * into uniform `{ isSolved, checklist, progressLabel }` challenge evaluators and provides
 * canonical metadata + fresh default-state factories for `<ChallengeCard />` (`onResetChallenge`).
 */

import type { ChallengeCheckItem } from '../../../shell/types';
import {
  DEFAULT_MILK_TEA_CRUNCH_ACTIONS,
  evaluateL01MilkTeaChallenge,
  type L01ChallengeEvaluation,
  type MilkTeaInitialState,
  type MilkTeaTransactionInput,
} from './accountingEquation';
import {
  DEFAULT_L02_CHALLENGE_INPUT,
  evaluateL02CashDivergenceChallenge,
  type AccrualVsCashInput,
  type L02ChallengeEvaluation,
} from './accrualVsCash';
import {
  evaluateL03StripFluffChallenge,
  type L03ChallengeEvaluation,
  type L03ChallengeInput,
} from './incomeStatement';
import {
  DEFAULT_L04_STRESSED_COMPANY,
  evaluateL04LiquidityCrunchChallenge,
  MANDATORY_L04_SHOCK,
  type BalanceSheetHealthInput,
  type BalanceSheetRestructuringAction,
  type BalanceSheetStressShock,
  type L04ChallengeEvaluation,
} from './balanceSheetHealth';
import {
  DEFAULT_L05_FAKE_CASH_COW,
  evaluateL05FakeCashCowChallenge,
  type CashFlowFcfInput,
  type L05ChallengeEvaluation,
} from './cashFlowFcf';
import {
  evaluateL06Challenge,
  L06_DEFAULT_CHALLENGE_INPUT,
  type L06ChallengeEvaluation,
  type L06ChallengeInput,
} from './dupontRoe';
import {
  evaluateL07Challenge,
  L07_DEFAULT_CHALLENGE_INPUT,
  type L07ChallengeEvaluation,
  type L07ChallengeInput,
} from './tvmDcf';
import {
  evaluateL08Challenge,
  L08_DEFAULT_CHALLENGE_INPUT,
  type L08ChallengeEvaluation,
  type L08ChallengeInput,
} from './relativeMultiples';
import {
  evaluateL09Challenge,
  L09_DEFAULT_CHALLENGE_INPUT,
  type L09ChallengeEvaluation,
  type L09ChallengeInput,
} from './roicMoat';
import {
  evaluateL10Challenge,
  L10_DEFAULT_CHALLENGE_INPUT,
  type L10ChallengeEvaluation,
  type L10ChallengeInput,
} from './fraudMScore';

export interface ChallengeEvaluation {
  isSolved: boolean;
  checklist: ChallengeCheckItem[];
  progressLabel: string;
}

export const FS101_CHALLENGE_IDS = [
  'ch-01-milk-tea-survival',
  'ch-02-fix-cash-divergence',
  'ch-03-strip-one-time-fluff',
  'ch-04-survive-liquidity-crunch',
  'ch-05-spot-fake-cash-cow',
  'ch-06-healthy-roe-target',
  'ch-07-tame-terminal-value',
  'ch-08-avoid-cyclical-pe-trap',
  'ch-09-escape-growth-trap',
  'ch-10-audit-three-companies',
] as const;

export type Fs101ChallengeId = (typeof FS101_CHALLENGE_IDS)[number];

export interface Fs101ChallengeMeta {
  lessonNumber: number;
  lessonId: string;
  challengeId: Fs101ChallengeId;
  title: string;
  goal: string;
  hint: string;
  insightSummary: string;
}

export const FS101_CHALLENGES: readonly Fs101ChallengeMeta[] = [
  {
    lessonNumber: 1,
    lessonId: 'lesson-01-accounting-equation',
    challengeId: 'ch-01-milk-tea-survival',
    title: '闯关任务：让“纸面赚钱”的奶茶店活下来',
    goal: '调整筹资、设备投入与现款/赊销结构，使累计净利润 ≥ ¥20,000、期末现金 ≥ ¥10,000，且全程任何一步现金余额都不跌破 ¥0。',
    hint: '光靠赊销只能抬高利润表，现金却会先被设备和原料抽干。适当补充启动资金或提高现款收现比例、利用应付账款账期缓冲。',
    insightSummary:
      '利润表只记录“赚没赚到权利”，资产负债表和现金流量表才决定“今天死不死”。只有三张表同时咬合平衡且全程现金 ≥ 0，生意才能跑通。',
  },
  {
    lessonNumber: 2,
    lessonId: 'lesson-02-accrual-vs-cash',
    challengeId: 'ch-02-fix-cash-divergence',
    title: '闯关任务：止住“高增长失血”，把利润变成真现金',
    goal: '保持年营收增速 ≥ 5%（禁止躺平零增长），压缩应收天数 DSO 与存货天数 DIO，使累计净利润 > 0、末期 CFO > 0 且累计 CFO / 净利润 ≥ 0.85。',
    hint: '增长越快，超长账期（DSO=135 天）与积压库存（DIO=110 天）吞噬的营运资本增量 ΔNWC 就越多。试着收紧回款、加速存货周转或合理延长应付账期 DPO。',
    insightSummary:
      '高速成长股最致命的幻觉就是“账面盈利却现金大出血”。现金转化周期 CCC 每缩短一天，都是无息释放给公司的救命现金流。',
  },
  {
    lessonNumber: 3,
    lessonId: 'lesson-03-income-statement',
    challengeId: 'ch-03-strip-one-time-fluff',
    title: '闯关任务：挤干 Non-GAAP 水分，揪出两家“伪盈利”公司',
    goal: '开启三大挤水分透视开关（剔除一次性利得、还原 SBC 薪酬、还原资本化费用），准确标记甲与乙为财务陷阱，并选出核心营业利润率 ≥ 12% 的真盈利公司丙。',
    hint: '甲公司靠卖地一次性赚 +180 掩盖核心亏损；乙公司把 120 费用塞进资产负债表并加回 SBC 吹高 Adjusted EBITDA。开启三个开关后真相立现。',
    insightSummary:
      '卖掉祖产只能赚一次钱，用股票发工资（SBC）同样是在稀释股东财富。看利润表永远要看扣完真实现金与股权成本后的“可持续核心营业利润率”。',
  },
  {
    lessonNumber: 4,
    lessonId: 'lesson-04-balance-sheet-health',
    challengeId: 'ch-04-survive-liquidity-crunch',
    title: '闯关任务：拆弹资产负债表，扛过 -25% 盈利暴击 + 30% 商誉减值',
    goal: '在强制全额压测下（EBIT -25%、利率 +150 bps、商誉减值 30%），通过股权增资、短债展期长债与现金还债，守住 Quick ≥ 1.0x、TIE ≥ 2.0x、Debt/EBITDA ≤ 4.0x 且权益 > 0。',
    hint: '商誉减值会 1:1 直接击穿股东权益；光靠短债转长债能救速动比率但降不了总利息负担，需要搭配适量股权注资与清偿债务。',
    insightSummary:
      '并购留下的巨额商誉平时看着像资产，衰退一来就会 1:1 吞噬净资产；只有充足现金缓冲与克制的债务结构才能扛过盈利与利率双杀。',
  },
  {
    lessonNumber: 5,
    lessonId: 'lesson-05-cash-flow-fcf',
    challengeId: 'ch-05-spot-fake-cash-cow',
    title: '闯关任务：识破“砍维保扮现金牛”骗局，重建真自由现金流',
    goal: '把这家靠借债派息且缩减维护性资本开支的公司改造成真正健康的现金牛：画像为 (+, -, -)、CapEx ≥ 维护性资本开支、净举债 ≤ 0 且 FCFF ≥ 分红+回购。',
    hint: '先把 CapEx 恢复到不低于维护底线（80），停掉借新债来分红（Net Borrowing ≤ 0），再把分红与回购总额压进真实 FCFF 承受范围内。',
    insightSummary:
      '短期不换旧机器确实能让当年 FCF 显得很漂亮，但这只是透支未来产能；真正的现金牛必须在投足维护开支后，仍靠主业余粮覆盖全部股东回报。',
  },
  {
    lessonNumber: 6,
    lessonId: 'lesson-06-dupont-roe',
    challengeId: 'ch-06-healthy-roe-target',
    title: '闯关任务：戒掉“借债毒瘾”，用硬实力跑出 18% 高质量 ROE',
    goal: '将权益乘数控制在 ≤ 2.20x（D/E ≤ 1.20），通过提升 EBIT 利润率与资产周转率使基准 ROE ≥ 18.0%，并在 EBIT 骤降 -30% 压测下仍保持 ROE ≥ 10.0%。',
    hint: '当资产回报率高过借款利率时杠杆会放大快乐，可一旦衰退来临（ROA < Kd）高杠杆就会反噬。把 D/E 降到 1.20 以下，靠利润率与周转率冲关。',
    insightSummary:
      '杜邦三因子把“真本事（净利率 × 周转率）”和“胆子大（权益乘数）”彻底拆开：只有低杠杆下的高 ROE 才能穿越周期而不爆仓。',
  },
  {
    lessonNumber: 7,
    lessonId: 'lesson-07-tvm-and-dcf',
    challengeId: 'ch-07-tame-terminal-value',
    title: '闯关任务：驯服“永续终值怪兽”，筑牢估值安全边际',
    goal: '调整 WACC、永续增速 g 与稳态资本假设，使 WACC − g ≥ 3.5%、永续终值占比 PV(TV)/EV ≤ 65.0%，且 WACC 上升 +100 bps 后企业价值留存 ≥ 75.0%。',
    hint: '极低 WACC 配上虚高的永续增速 g 会让 85% 以上的价值飘在 10 年后的遥远幻梦里，利率稍微抬头就会崩塌。降低过度乐观的 g，恢复理性折现率。',
    insightSummary:
      '永远警惕终值占比超过 70%–80% 的 DCF 模型——那往往意味着前十年的确定现金流微不足道，你买的其实是一张对十年后永久神话的看涨期权。',
  },
  {
    lessonNumber: 8,
    lessonId: 'lesson-08-relative-multiples',
    challengeId: 'ch-08-avoid-cyclical-pe-trap',
    title: '闯关任务：穿透“低 PE / 低 PS”迷雾，避开三大倍数陷阱',
    goal: '同时开启「中周期正常化盈利」与「扣除维护性 CapEx」双透视镜，准确标记至少 2 家倍数陷阱公司（不误杀真价值股），并选中 ROIC > WACC 的稳健复利股。',
    hint: '4.8x PE 的海运股正处景气顶点，0.45x PS 的电商几乎零净利，2.9x EV/EBITDA 的重资产车队被维护 CapEx 吃光利润——打开双透视镜就能一眼看穿。',
    insightSummary:
      '估值倍数只是偷懒的快捷方式，背后永远站着利润率、资本密度（CapEx）、周期位置与 ROIC 四个幽灵；不看伴生变量的低倍数往往是最贵的陷阱。',
  },
  {
    lessonNumber: 9,
    lessonId: 'lesson-09-roic-moat',
    challengeId: 'ch-09-escape-growth-trap',
    title: '闯关任务：拯救“越扩张越亏钱”的烧钱帝国',
    goal: '拯救初始 ROIC=6% < WACC=10% 的价值毁灭机器：建立正护城河利差（一阶段 ROIC ≥ WACC + 3%、稳态 ROIC ≥ WACC + 2%），使累计 EVA 现值 > $0 且 EV / IC₀ ≥ 1.35x。',
    hint: '在 ROIC 低于 WACC 时，哪怕把增速砍到 0 也只能“少亏钱”，无法让 EV / IC₀ 突破 1.35x；必须先通过定价权或效率把 ROIC 拉过 WACC 门槛，再搭配增长！',
    insightSummary:
      '增长本身不是价值创造器，ROIC − WACC 的正利差才是。没有护城河的高速扩张，本质上只是拿股东的 $1 块钱去换回 $0.71 的市值。',
  },
  {
    lessonNumber: 10,
    lessonId: 'lesson-10-fraud-detection',
    challengeId: 'ch-10-audit-three-companies',
    title: '闯关任务：化身法务审计师，完成三家公司排雷定性',
    goal: '准确识别三家匿名公司类型（Alpha 应计造假 / Beta 资本化扭曲 / Gamma 稳健真成长），将预警红线校准至 [-2.22, -1.78]（捕获 Alpha 且不误杀 Gamma），并在 8 因子雷达中拉出操纵警报（M > -1.78）。',
    hint: 'Alpha 的应收与应计项目极高（DSRI、TATA 亮红灯）；Beta 的 M-Score 落在 -1.80 灰色警戒区但 AQI/DEPI 异常且 FCF 大幅为负；Gamma 现金含量极高（M = -2.52）。',
    insightSummary:
      'Beneish M-Score 能高效抓出应收膨胀与利润虚增，但遇到资本化挪移或瑞幸式“双边虚构现金”也有盲区——定量排雷必须配合现金流与附注核查。',
  },
] as const;

// ===== L01 Wrapper =====
export interface L01ChallengeInput {
  transactions: readonly MilkTeaTransactionInput[];
  initial?: MilkTeaInitialState;
}

export function createL01DefaultChallengeInput(): L01ChallengeInput {
  return {
    transactions: DEFAULT_MILK_TEA_CRUNCH_ACTIONS.map((tx) => ({ ...tx })),
    initial: {},
  };
}

export function evaluateL01Challenge(
  input: L01ChallengeInput | readonly MilkTeaTransactionInput[],
): L01ChallengeEvaluation {
  if (Array.isArray(input)) {
    return evaluateL01MilkTeaChallenge(input);
  }
  const structured = input as L01ChallengeInput;
  return evaluateL01MilkTeaChallenge(structured.transactions, structured.initial ?? {});
}

// ===== L02 Wrapper =====
export type L02ChallengeInput = AccrualVsCashInput;

export function createL02DefaultChallengeInput(): L02ChallengeInput {
  return { ...DEFAULT_L02_CHALLENGE_INPUT };
}

export function evaluateL02Challenge(input: L02ChallengeInput): L02ChallengeEvaluation {
  return evaluateL02CashDivergenceChallenge(input);
}

// ===== L03 Wrapper =====
export const L03_DEFAULT_CHALLENGE_INPUT: L03ChallengeInput = {
  selectedWinnerId: 'distorted-a',
  flaggedTrapIds: [],
  strippedOneTimeGain: false,
  strippedSbcAddBack: false,
  reversedCapitalizedOpex: false,
};

export function createL03DefaultChallengeInput(): L03ChallengeInput {
  return {
    ...L03_DEFAULT_CHALLENGE_INPUT,
    flaggedTrapIds: [...L03_DEFAULT_CHALLENGE_INPUT.flaggedTrapIds],
  };
}

export function evaluateL03Challenge(input: L03ChallengeInput): L03ChallengeEvaluation {
  return evaluateL03StripFluffChallenge(input);
}

// ===== L04 Wrapper =====
export interface L04ChallengeInput {
  action: BalanceSheetRestructuringAction;
  shock?: BalanceSheetStressShock;
  base?: BalanceSheetHealthInput;
}

export const L04_DEFAULT_CHALLENGE_INPUT: L04ChallengeInput = {
  action: {
    equityCashInjection: 0,
    refinanceShortToLong: 0,
    payDownDebtWithCash: 0,
  },
  shock: { ...MANDATORY_L04_SHOCK },
  base: { ...DEFAULT_L04_STRESSED_COMPANY },
};

export function createL04DefaultChallengeInput(): L04ChallengeInput {
  return {
    action: { ...L04_DEFAULT_CHALLENGE_INPUT.action },
    shock: { ...MANDATORY_L04_SHOCK },
    base: { ...DEFAULT_L04_STRESSED_COMPANY },
  };
}

export function evaluateL04Challenge(input: L04ChallengeInput): L04ChallengeEvaluation {
  return evaluateL04LiquidityCrunchChallenge(
    input.action,
    input.shock ?? MANDATORY_L04_SHOCK,
    input.base ?? DEFAULT_L04_STRESSED_COMPANY,
  );
}

// ===== L05 Wrapper =====
export type L05ChallengeInput = CashFlowFcfInput;

export function createL05DefaultChallengeInput(): L05ChallengeInput {
  return { ...DEFAULT_L05_FAKE_CASH_COW };
}

export function evaluateL05Challenge(input: L05ChallengeInput): L05ChallengeEvaluation {
  return evaluateL05FakeCashCowChallenge(input);
}

// ===== L06–L10 Clean Re-Exports + Reset Factories =====
export {
  evaluateL06Challenge,
  L06_DEFAULT_CHALLENGE_INPUT,
  type L06ChallengeEvaluation,
  type L06ChallengeInput,
};
export {
  evaluateL07Challenge,
  L07_DEFAULT_CHALLENGE_INPUT,
  type L07ChallengeEvaluation,
  type L07ChallengeInput,
};
export {
  evaluateL08Challenge,
  L08_DEFAULT_CHALLENGE_INPUT,
  type L08ChallengeEvaluation,
  type L08ChallengeInput,
};
export {
  evaluateL09Challenge,
  L09_DEFAULT_CHALLENGE_INPUT,
  type L09ChallengeEvaluation,
  type L09ChallengeInput,
};
export {
  evaluateL10Challenge,
  L10_DEFAULT_CHALLENGE_INPUT,
  type L10ChallengeEvaluation,
  type L10ChallengeInput,
};

export function createL06DefaultChallengeInput(): L06ChallengeInput {
  return { ...L06_DEFAULT_CHALLENGE_INPUT };
}

export function createL07DefaultChallengeInput(): L07ChallengeInput {
  return { ...L07_DEFAULT_CHALLENGE_INPUT };
}

export function createL08DefaultChallengeInput(): L08ChallengeInput {
  return {
    ...L08_DEFAULT_CHALLENGE_INPUT,
    flaggedTrapIds: [...L08_DEFAULT_CHALLENGE_INPUT.flaggedTrapIds],
  };
}

export function createL09DefaultChallengeInput(): L09ChallengeInput {
  return { ...L09_DEFAULT_CHALLENGE_INPUT };
}

export function createL10DefaultChallengeInput(): L10ChallengeInput {
  return {
    classifications: { ...L10_DEFAULT_CHALLENGE_INPUT.classifications },
    alertThreshold: L10_DEFAULT_CHALLENGE_INPUT.alertThreshold,
    probeIndices: { ...L10_DEFAULT_CHALLENGE_INPUT.probeIndices },
  };
}
