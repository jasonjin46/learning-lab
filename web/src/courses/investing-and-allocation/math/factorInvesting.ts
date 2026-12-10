/**
 * Lesson 08 Math Engine: Fama-French (1993) Multi-Factor Attribution, Factor Winters & Abandonment.
 *
 * Grounded in:
 *  - Fama-French-1993 (p.3-12, p.20-40, p.49-53): 5-factor framework (RM-RF 0.43%/mo std 4.54%,
 *    SMB 0.27%/mo std 2.89%, HML 0.40%/mo std 2.54%, TERM 0.06%/mo std 3.02%, DEF 0.02%/mo std 1.60%),
 *    corr(SMB, HML) = -0.08, 25 size x BE/ME portfolios, warning against individual-stock factor noise.
 *  - Vanguard-Active-2024 (p.11-12) & CONTROVERSIES_AND_BOUNDARIES.md §4: Multi-year factor winters
 *    (5-10y underperformance), tracking-error regret, and MaxCU abandonment penalty.
 */

import type { ChallengeCheckItem } from '../../../shell/types';

export type FactorMacroScenario = 'long-run-equilibrium' | 'value-winter-10y' | 'value-rebound';

export interface FactorPortfolioInput {
  /** Market Beta (RMRF loading, e.g. 1.0) */
  betaMarket: number;
  /** Size loading s (SMB: 0 = large cap, +0.8 = strong small cap tilt) */
  betaSize: number;
  /** Value loading h (HML: 0 = blend, +0.9 = deep value tilt) */
  betaValue: number;
  /** Profitability / Quality factor tilt q (auxiliary modern factor extension, 0..0.6) */
  betaQuality: number;
  /** Term & Default bond factor tilts (m * TERM + d * DEF) */
  betaTerm: number;
  betaDefault: number;
  /** Annual fee drag of factor ETF (decimal, e.g. 0.0025) */
  annualFeeRate: number;
  /** Investor behavioral abandonment threshold: sell out to market cap if cumulative underperformance exceeds X% (e.g. 15% = 0.15; 1.0 = never abandon) */
  abandonmentPainThreshold: number;
  scenario: FactorMacroScenario;
}

export interface FactorAttributionBreakdown {
  marketExcessPct: number;
  sizePremiumPct: number;
  valuePremiumPct: number;
  qualityPremiumPct: number;
  bondFactorPct: number;
  feeDragPct: number;
  totalExpectedExcessPct: number;
}

export interface FactorYearPoint {
  year: number;
  marketWealth100k: number;
  disciplinedFactorWealth100k: number;
  behavioralAbandonWealth100k: number;
  cumulativeRelativeDrawdownPct: number;
  abandonedInThisYear: boolean;
}

export interface FactorSimulationResult {
  attribution: FactorAttributionBreakdown;
  trackingErrorAnnualPct: number;
  points: FactorYearPoint[];
  /** Probability of experiencing >= 3 consecutive years of underperformance over 10y */
  multiYearWinterProbPct: number;
  maxRelativeUnderperformancePct: number;
  didInvestorAbandon: boolean;
  abandonYear: number | null;
  disciplinedTerminalWealth: number;
  behavioralTerminalWealth: number;
  marketTerminalWealth: number;
  /** Wealth destroyed by selling at the factor winter trough and chasing back late */
  abandonmentPenaltyDollars: number;
}

/**
 * Calibrated annualized factor premia & volatilities grounded in Fama-French (1993) 1963-1991
 * monthly table (annualized: 12 * monthly mean, sqrt(12) * monthly std):
 *  - RM-RF: +5.16%/yr, std 15.7%
 *  - SMB: +3.24%/yr, std 10.0%
 *  - HML: +4.80%/yr, std 8.8%
 *  - Quality/RMW (aux): +2.60%/yr, std 6.5%
 *  - TERM: +0.72%/yr, std 10.5%
 *  - DEF: +0.24%/yr, std 5.5%
 */
export const FF_FACTOR_PREMIA = {
  rmrf: { mean: 0.0516, std: 0.157 },
  smb: { mean: 0.0324, std: 0.100 },
  hml: { mean: 0.0480, std: 0.088 },
  quality: { mean: 0.0260, std: 0.065 },
  term: { mean: 0.0072, std: 0.105 },
  def: { mean: 0.0024, std: 0.055 },
  rf: 0.03,
};

/**
 * Deterministic 12-year factor cycle illustrating a painful 6-year "Factor Winter" (years 1-6:
 * large-cap growth outperforms small/value by ~3-5%/yr, mimicking 2014-2020) followed by
 * mean reversion in years 7-12.
 */
function build12YearFactorPath(scenario: FactorMacroScenario): Array<{
  rmrf: number;
  smb: number;
  hml: number;
  quality: number;
  term: number;
  def: number;
}> {
  const path = [];
  for (let y = 1; y <= 12; y += 1) {
    if (scenario === 'value-winter-10y') {
      // Years 1-7: factor winter (SMB & HML negative), Years 8-12: sharp mean-reversion rebound
      const inWinter = y <= 7;
      path.push({
        rmrf: 0.085 + Math.sin(y * 1.3) * 0.04,
        smb: inWinter ? -0.026 : 0.065,
        hml: inWinter ? -0.034 : 0.082,
        quality: 0.018,
        term: 0.005,
        def: 0.003,
      });
    } else if (scenario === 'value-rebound') {
      path.push({
        rmrf: 0.055 + Math.cos(y) * 0.05,
        smb: 0.045,
        hml: 0.062,
        quality: 0.028,
        term: 0.008,
        def: 0.004,
      });
    } else {
      // long-run-equilibrium with mild cyclical wobble
      path.push({
        rmrf: FF_FACTOR_PREMIA.rmrf.mean + Math.sin(y) * 0.04,
        smb: FF_FACTOR_PREMIA.smb.mean + Math.cos(y * 1.1) * 0.035,
        hml: FF_FACTOR_PREMIA.hml.mean + Math.sin(y * 0.9) * 0.045,
        quality: FF_FACTOR_PREMIA.quality.mean,
        term: FF_FACTOR_PREMIA.term.mean,
        def: FF_FACTOR_PREMIA.def.mean,
      });
    }
  }
  return path;
}

export function simulateFactorPortfolio(input: FactorPortfolioInput): FactorSimulationResult {
  const bm = Math.max(0.5, Math.min(1.4, input.betaMarket));
  const bs = Math.max(-0.4, Math.min(1.2, input.betaSize));
  const bh = Math.max(-0.4, Math.min(1.2, input.betaValue));
  const bq = Math.max(-0.2, Math.min(0.8, input.betaQuality));
  const bt = Math.max(0, Math.min(1.0, input.betaTerm));
  const bd = Math.max(0, Math.min(1.0, input.betaDefault));
  const fee = Math.max(0, Math.min(0.02, input.annualFeeRate));

  const marketExcessPct = bm * FF_FACTOR_PREMIA.rmrf.mean * 100;
  const sizePremiumPct = bs * FF_FACTOR_PREMIA.smb.mean * 100;
  const valuePremiumPct = bh * FF_FACTOR_PREMIA.hml.mean * 100;
  const qualityPremiumPct = bq * FF_FACTOR_PREMIA.quality.mean * 100;
  const bondFactorPct = (bt * FF_FACTOR_PREMIA.term.mean + bd * FF_FACTOR_PREMIA.def.mean) * 100;
  const feeDragPct = fee * 100;
  const totalExpectedExcessPct =
    marketExcessPct +
    sizePremiumPct +
    valuePremiumPct +
    qualityPremiumPct +
    bondFactorPct -
    feeDragPct;

  // Tracking error relative to 1.0 * RMRF market benchmark (using FF 1993 corr(SMB,HML) = -0.08)
  const dm = bm - 1.0;
  const teVariance =
    dm * dm * FF_FACTOR_PREMIA.rmrf.std * FF_FACTOR_PREMIA.rmrf.std +
    bs * bs * FF_FACTOR_PREMIA.smb.std * FF_FACTOR_PREMIA.smb.std +
    bh * bh * FF_FACTOR_PREMIA.hml.std * FF_FACTOR_PREMIA.hml.std +
    2 * bs * bh * (-0.08) * FF_FACTOR_PREMIA.smb.std * FF_FACTOR_PREMIA.hml.std +
    bq * bq * FF_FACTOR_PREMIA.quality.std * FF_FACTOR_PREMIA.quality.std +
    bt * bt * FF_FACTOR_PREMIA.term.std * FF_FACTOR_PREMIA.term.std +
    bd * bd * FF_FACTOR_PREMIA.def.std * FF_FACTOR_PREMIA.def.std;
  const trackingErrorAnnualPct = Math.sqrt(Math.max(0, teVariance)) * 100;

  // Probability of multi-year underperformance increases with tracking error
  const activeAlpha = (sizePremiumPct + valuePremiumPct + qualityPremiumPct - feeDragPct) / 100;
  const teDec = Math.max(0.005, trackingErrorAnnualPct / 100);
  const ratio = activeAlpha / teDec;
  const multiYearWinterProbPct =
    teDec <= 0.01 ? 5 : Math.max(8, Math.min(82, 58 - ratio * 22));

  const path = build12YearFactorPath(input.scenario);
  let mktW = 100_000;
  let facW = 100_000;
  let behW = 100_000;
  let abandoned = false;
  let abandonYear: number | null = null;
  let peakRatio = 1.0;
  let maxRelUnderperfPct = 0;

  const points: FactorYearPoint[] = [
    {
      year: 0,
      marketWealth100k: mktW,
      disciplinedFactorWealth100k: facW,
      behavioralAbandonWealth100k: behW,
      cumulativeRelativeDrawdownPct: 0,
      abandonedInThisYear: false,
    },
  ];

  for (let i = 0; i < path.length; i += 1) {
    const f = path[i];
    const mktRet = FF_FACTOR_PREMIA.rf + f.rmrf - 0.0005;
    const facRet =
      FF_FACTOR_PREMIA.rf +
      bm * f.rmrf +
      bs * f.smb +
      bh * f.hml +
      bq * f.quality +
      bt * f.term +
      bd * f.def -
      fee;

    mktW *= 1 + mktRet;
    facW *= 1 + facRet;

    const relRatio = facW / mktW;
    if (relRatio > peakRatio) peakRatio = relRatio;
    const relDrawdownPct = Math.max(0, (1 - relRatio / peakRatio) * 100);
    if (relDrawdownPct > maxRelUnderperfPct) maxRelUnderperfPct = relDrawdownPct;

    let abandonedNow = false;
    if (!abandoned && relDrawdownPct >= input.abandonmentPainThreshold * 100) {
      // Investor panics at the trough and switches into cap-weighted market (paying 0.5% friction)
      abandoned = true;
      abandonYear = i + 1;
      abandonedNow = true;
      behW = behW * (1 + facRet) * 0.995;
    } else if (abandoned) {
      // Locked into market return after selling low, missing the factor rebound
      behW *= 1 + mktRet;
    } else {
      behW *= 1 + facRet;
    }

    points.push({
      year: i + 1,
      marketWealth100k: mktW,
      disciplinedFactorWealth100k: facW,
      behavioralAbandonWealth100k: behW,
      cumulativeRelativeDrawdownPct: relDrawdownPct,
      abandonedInThisYear: abandonedNow,
    });
  }

  return {
    attribution: {
      marketExcessPct,
      sizePremiumPct,
      valuePremiumPct,
      qualityPremiumPct,
      bondFactorPct,
      feeDragPct,
      totalExpectedExcessPct,
    },
    trackingErrorAnnualPct,
    points,
    multiYearWinterProbPct,
    maxRelativeUnderperformancePct: maxRelUnderperfPct,
    didInvestorAbandon: abandoned,
    abandonYear,
    disciplinedTerminalWealth: facW,
    behavioralTerminalWealth: behW,
    marketTerminalWealth: mktW,
    abandonmentPenaltyDollars: Math.max(0, facW - behW),
  };
}

// ===== L08 Guided Discovery Challenge =====

export interface L08FactorInput extends FactorPortfolioInput {}

/**
 * Default dilemma: Investor piles into an extreme leveraged/concentrated small-value tilt (s=1.0, h=1.0)
 * with 0.85% smart-beta fee and a low 12% pain threshold during a 7-year value winter —
 * suffering huge tracking error, breaking at the trough, and losing to the index!
 */
export const DEFAULT_L08_DILEMMA: L08FactorInput = {
  betaMarket: 1.0,
  betaSize: 1.0,
  betaValue: 1.0,
  betaQuality: 0.0,
  betaTerm: 0,
  betaDefault: 0,
  annualFeeRate: 0.0085,
  abandonmentPainThreshold: 0.12,
  scenario: 'value-winter-10y',
};

export interface L08Evaluation {
  winterSim: FactorSimulationResult;
  equilibriumSim: FactorSimulationResult;
  isSolved: boolean;
  checklist: ChallengeCheckItem[];
  progressLabel: string;
}

export function evaluateL08FactorChallenge(input: L08FactorInput): L08Evaluation {
  const winterSim = simulateFactorPortfolio({ ...input, scenario: 'value-winter-10y' });
  const equilibriumSim = simulateFactorPortfolio({ ...input, scenario: 'long-run-equilibrium' });

  const hasFactorTilt = input.betaSize + input.betaValue + input.betaQuality >= 0.35;
  const tePct = winterSim.trackingErrorAnnualPct;
  const feeBps = input.annualFeeRate * 10_000;

  const checklist: ChallengeCheckItem[] = [
    {
      label: `保留真实因子溢价暴露（SMB+HML+Quality 载荷之和 ≥ 0.35 且平衡预期超额 > 市场，当前载荷 ${(input.betaSize + input.betaValue + input.betaQuality).toFixed(2)}）`,
      met:
        hasFactorTilt &&
        equilibriumSim.attribution.totalExpectedExcessPct >
          FF_FACTOR_PREMIA.rmrf.mean * 100 + 0.8,
    },
    {
      label: `把Smart Beta年费压至 ≤ 0.30% / 30 bps（当前 ${feeBps.toFixed(0)} bps）`,
      met: feeBps <= 30,
    },
    {
      label: `控制跟踪误差 ≤ 6.5%/年（当前 ${tePct.toFixed(2)}%/年，可叠加 Quality 缓冲周期）`,
      met: tePct <= 6.5,
    },
    {
      label: `熬过 7 年因子寒冬不割肉（行为止损阈值 ≥ 25% 且寒冬期末跑赢大盘，当前${winterSim.didInvestorAbandon ? `第${winterSim.abandonYear}年投降` : '全程坚守'}）`,
      met:
        input.abandonmentPainThreshold >= 0.25 &&
        !winterSim.didInvestorAbandon &&
        winterSim.behavioralTerminalWealth > winterSim.marketTerminalWealth,
    },
  ];

  const isSolved = checklist.every((c) => c.met);
  const progressLabel = `跟踪误差：${tePct.toFixed(2)}% ｜ 寒冬状态：${winterSim.didInvestorAbandon ? `第${winterSim.abandonYear}年投降` : '坚持到底'} ｜ 终值：$${Math.round(winterSim.behavioralTerminalWealth).toLocaleString('en-US')}`;

  return {
    winterSim,
    equilibriumSim,
    isSolved,
    checklist,
    progressLabel,
  };
}
