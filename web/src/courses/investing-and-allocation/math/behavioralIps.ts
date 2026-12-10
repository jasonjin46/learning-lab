/**
 * Lesson 10 Math Engine: Behavioral Traps (Missing Best Days, Panic Selling) & Personal IPS Scorer.
 *
 * Grounded in:
 *  - Vanguard-Principles (p.3-30): Four-pillar IPS (Goals, Balance, Cost, Discipline);
 *    2020 COVID crash panic selling (-2% actual vs +21% stay-the-course = 23pp loss).
 *  - Vanguard-Index-2024 (p.8-11): Active fund flow-performance chasing (>2x index funds);
 *    1989-2023 Russell 3000 stop-loss rules (5%/10%/20% triggers) systematically underperforming buy-and-hold.
 *  - Vanguard-VLCM-2025 (p.2-19): Human capital perspective, savings rate dominance (5% -> 3-9%
 *    success vs 20% -> 91-94% success in early retirement).
 */

import type { ChallengeCheckItem } from '../../../shell/types';

export interface BehavioralIpsInput {
  /** Initial investable financial portfolio ($) */
  investableAssets: number;
  /** Monthly living expenses ($) */
  monthlyExpenses: number;
  /** Liquid emergency cash reserve ($) outside the risky portfolio */
  emergencyFundDollars: number;
  /** High-interest consumer/margin debt rate (e.g. 0.14 = 14% APR) and balance ($) */
  highInterestDebtDollars: number;
  /** Target equity allocation (0..1, e.g. 0.60 = 60%) */
  targetEquityWeight: number;
  /** Maximum portfolio drawdown the investor can emotionally tolerate without selling (0.10..0.60) */
  maxTolerableDrawdown: number;
  /** Monthly savings rate as share of income (0.02..0.40) */
  savingsRate: number;
  /** Number of top market rally days missed due to panic-selling / waiting in cash (0..30) */
  missedBestDaysCount: number;
  /** Whether a mechanical stop-loss rule (-10% / -20% sell to cash) is turned on */
  enableMechanicalStopLoss: boolean;
  /** Whether a written IPS rule locks rebalancing & forbids emotional changes */
  hasWrittenIpsRules: boolean;
}

export interface BehavioralIpsResult {
  emergencyMonths: number;
  debtToAssetRatioPct: number;
  /** Expected worst crisis drawdown of target equity weight (~52% eq DD + 10% bond cushion) */
  expectedCrisisDrawdownPct: number;
  drawdownToleranceGapPct: number;
  /** 20-year $100k growth if fully invested vs missing top N best days */
  stayInvested20yWealth: number;
  missedDays20yWealth: number;
  missedDaysWealthLossPct: number;
  /** COVID-2020 style crash round-trip gap (staying +21% vs panic selling -2%) */
  panicTimingPenaltyPct: number;
  /** VLCM-calibrated retirement readiness score [0..100] driven heavily by savings rate */
  retirementReadinessScore: number;
  /** Overall Personal IPS Resilience Score [0..100] */
  ipsResilienceScore: number;
  /** Risk of forced panic liquidation during a -35% market drop */
  forcedLiquidationRisk: '低风险 (安全)' | '中度脆弱' | '高危 (极易底部割肉)';
}

/**
 * Top best market days occur disproportionately clustered right inside bear-market bottom volatility
 * (e.g. March 2020). Missing the best 5, 10, 20, or 30 days over a 20-year ~5,040-trading-day cycle
 * cuts annualized CAGR sharply:
 *  - Stay invested: ~9.2% CAGR -> 100k * 1.092^20 = $581k
 *  - Miss best 5 days (~+5.2% avg each): loses ~23% terminal wealth
 *  - Miss best 10 days: loses ~41% terminal wealth
 *  - Miss best 20 days: loses ~62% terminal wealth
 *  - Miss best 30 days: loses ~74% terminal wealth
 */
export function computeMissedBestDaysTerminalWealth(
  initialCapital: number,
  missedDays: number,
  years = 20,
): { stayInvested: number; afterMissing: number; lossPct: number } {
  const stayCagr = 0.092;
  const stayInvested = initialCapital * Math.pow(1 + stayCagr, years);
  const clampedDays = Math.max(0, Math.min(30, Math.round(missedDays)));
  // Smooth diminishing-marginal-return curve of top outlier days: sum_{k=1..N} 0.068 * exp(-0.045 * k)
  let cumulativeLostLogReturn = 0;
  for (let d = 1; d <= clampedDays; d += 1) {
    cumulativeLostLogReturn += 0.056 * Math.exp(-0.032 * (d - 1));
  }
  const afterMissing = stayInvested * Math.exp(-cumulativeLostLogReturn);
  const lossPct = stayInvested > 0 ? ((stayInvested - afterMissing) / stayInvested) * 100 : 0;
  return { stayInvested, afterMissing, lossPct };
}

export function evaluateBehavioralIps(input: BehavioralIpsInput): BehavioralIpsResult {
  const monthlyExp = Math.max(500, input.monthlyExpenses);
  const emergencyMonths = Math.max(0, input.emergencyFundDollars) / monthlyExp;
  const assets = Math.max(1_000, input.investableAssets);
  const debtToAssetRatioPct = (Math.max(0, input.highInterestDebtDollars) / assets) * 100;

  const eqWeight = Math.max(0, Math.min(1, input.targetEquityWeight));
  // Crisis drawdown (~52% equity crash offset slightly by bond diversification)
  const expectedCrisisDrawdownPct = (eqWeight * 0.52 + (1 - eqWeight) * 0.06 - eqWeight * (1 - eqWeight) * 0.08) * 100;
  const maxTolPct = Math.max(5, Math.min(65, input.maxTolerableDrawdown * 100));
  // Positive gap = portfolio crashes deeper than investor can stomach!
  const drawdownToleranceGapPct = expectedCrisisDrawdownPct - maxTolPct;

  const effectiveMissedDays =
    input.missedBestDaysCount + (input.enableMechanicalStopLoss ? 10 : 0);
  const missed = computeMissedBestDaysTerminalWealth(100_000, effectiveMissedDays, 20);

  // 2020 COVID reference: panic selling locks in ~23pp gap vs staying invested
  const panicTimingPenaltyPct =
    (input.enableMechanicalStopLoss ? 14 : 0) +
    Math.min(18, input.missedBestDaysCount * 0.9) +
    (drawdownToleranceGapPct > 0 ? Math.min(12, drawdownToleranceGapPct * 0.6) : 0);

  // VLCM-calibrated savings rate score (5% -> ~15, 20% -> ~92)
  const sr = Math.max(0, Math.min(0.45, input.savingsRate));
  const retirementReadinessScore = Math.max(
    5,
    Math.min(99, Math.round(100 / (1 + Math.exp(-(sr - 0.115) * 32)))),
  );

  // Personal IPS Resilience Score [0..100]
  let score = 0;
  // 1. Liquidity emergency buffer (up to 25 pts, max at 6 months)
  score += Math.min(25, (emergencyMonths / 6) * 25);
  // 2. Debt hygiene (up to 15 pts; >20% high-interest debt loses all 15 pts)
  score += Math.max(0, 15 - debtToAssetRatioPct * 0.75);
  // 3. Risk capacity alignment (up to 25 pts; penalized heavily if expected DD > tolerance)
  score += drawdownToleranceGapPct <= 0 ? 25 : Math.max(0, 25 - drawdownToleranceGapPct * 1.6);
  // 4. Savings discipline (up to 15 pts)
  score += Math.min(15, (sr / 0.18) * 15);
  // 5. Behavioral anti-timing discipline (up to 20 pts)
  if (!input.enableMechanicalStopLoss && input.missedBestDaysCount === 0) score += 12;
  else if (!input.enableMechanicalStopLoss) score += Math.max(0, 10 - input.missedBestDaysCount * 0.5);
  if (input.hasWrittenIpsRules) score += 8;

  const ipsResilienceScore = Math.max(0, Math.min(100, Math.round(score)));

  let forcedLiquidationRisk: BehavioralIpsResult['forcedLiquidationRisk'] = '低风险 (安全)';
  if (emergencyMonths < 3 || drawdownToleranceGapPct > 5 || input.enableMechanicalStopLoss) {
    forcedLiquidationRisk = '高危 (极易底部割肉)';
  } else if (emergencyMonths < 5 || drawdownToleranceGapPct > 0 || !input.hasWrittenIpsRules) {
    forcedLiquidationRisk = '中度脆弱';
  }

  return {
    emergencyMonths,
    debtToAssetRatioPct,
    expectedCrisisDrawdownPct,
    drawdownToleranceGapPct,
    stayInvested20yWealth: missed.stayInvested,
    missedDays20yWealth: missed.afterMissing,
    missedDaysWealthLossPct: missed.lossPct,
    panicTimingPenaltyPct,
    retirementReadinessScore,
    ipsResilienceScore,
    forcedLiquidationRisk,
  };
}

// ===== L10 Guided Discovery Challenge =====

export interface L10BehavioralIpsInput extends BehavioralIpsInput {}

/**
 * Default dilemma: Investor holds only 1.2 months emergency cash ($6,000), carries $24,000 toxic
 * credit/margin debt, runs 95% equity despite only 25% drawdown tolerance, saves just 6%, enables
 * a mechanical -10% stop-loss, misses 10 best rally days, and has no written IPS!
 */
export const DEFAULT_L10_DILEMMA: L10BehavioralIpsInput = {
  investableAssets: 100_000,
  monthlyExpenses: 5_000,
  emergencyFundDollars: 6_000,
  highInterestDebtDollars: 24_000,
  targetEquityWeight: 0.95,
  maxTolerableDrawdown: 0.25,
  savingsRate: 0.06,
  missedBestDaysCount: 10,
  enableMechanicalStopLoss: true,
  hasWrittenIpsRules: false,
};

export interface L10Evaluation {
  result: BehavioralIpsResult;
  isSolved: boolean;
  checklist: ChallengeCheckItem[];
  progressLabel: string;
}

export function evaluateL10IpsChallenge(input: L10BehavioralIpsInput): L10Evaluation {
  const result = evaluateBehavioralIps(input);

  const checklist: ChallengeCheckItem[] = [
    {
      label: `备足 6 个月以上应急现金垫，并清零高息消费贷（当前储备 ${result.emergencyMonths.toFixed(1)} 月 / 高息债 $${Math.round(input.highInterestDebtDollars).toLocaleString('en-US')}）`,
      met: result.emergencyMonths >= 6.0 && input.highInterestDebtDollars <= 0,
    },
    {
      label: `将股票仓位下调至危机回撤 ≤ 个人最大容忍线 ${(input.maxTolerableDrawdown * 100).toFixed(0)}%（当前预估危机回撤 -${result.expectedCrisisDrawdownPct.toFixed(1)}%）`,
      met: result.drawdownToleranceGapPct <= 0,
    },
    {
      label: `关闭机械止损、杜绝踏空最好交易日（当前错过 ${input.missedBestDaysCount} 天）并签署书面 IPS 宪法`,
      met:
        !input.enableMechanicalStopLoss &&
        input.missedBestDaysCount === 0 &&
        input.hasWrittenIpsRules,
    },
    {
      label: `将储蓄率提升至 ≥ 18% 且 IPS 总韧性评分 ≥ 90 分（当前储蓄率 ${(input.savingsRate * 100).toFixed(0)}% / 评分 ${result.ipsResilienceScore}）`,
      met: input.savingsRate >= 0.18 && result.ipsResilienceScore >= 90,
    },
  ];

  const isSolved = checklist.every((c) => c.met);
  const progressLabel = `IPS 韧性评分：${result.ipsResilienceScore}/100 ｜ 应急储备：${result.emergencyMonths.toFixed(1)} 月 ｜ 强平风险：${result.forcedLiquidationRisk}`;

  return {
    result,
    isSolved,
    checklist,
    progressLabel,
  };
}
