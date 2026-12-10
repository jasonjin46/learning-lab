/**
 * Pure-Math Guided Discovery Challenge Evaluators for `money-rates-macro` (L01-L10).
 *
 * Every evaluator takes explicit simulator parameters, delegates strictly to the course's
 * pure math engines, returns `{ isSolved, checklist, progressLabel }`, and satisfies:
 * 1) Default initial simulator state evaluates to `isSolved === false`.
 * 2) Realistic parameter combinations exist where `isSolved === true`.
 */

import type { ChallengeCheckItem } from '../../../shell/types';
import {
  evaluateSvbRescuePortfolio,
  type SvbRescuePortfolioParams,
  type SvbRescuePortfolioResult,
} from './bondDurationSvb';
import {
  ampleReservesCorridor,
  applyFedBalanceSheetShock,
  FED_BOX_35_BASELINE_2020_06_24,
  SEPT_2019_RESERVE_STRESS_THRESHOLD_B,
} from './centralBankToolbox';
import { simulateCreditCyclePath, type CreditCycleParams } from './creditCycle';
import {
  CANONICAL_CASH_FLOWS,
  compareAssetRateShock,
  gordonPerpetuityValue,
} from './discountingGravity';
import { simulateDebtToGdp } from './fiscalDebtDynamics';
import { emCurrencyMismatchStress, uipSpotRate } from './fxCapitalFlows';
import { afterTaxRealRate, simulatePurchasingPowerSeries } from './inflationFisher';
import {
  evaluateMacroPortfolio,
  simulateMacroQuadrantReturns,
  type MacroShockInput,
  type PortfolioWeights,
} from './macroQuadrants';
import {
  simulateBankLoanCreation,
  type InitialBankBalanceSheet,
} from './moneyCreation';
import { buildStylizedYieldCurve } from './yieldCurveProbit';

export interface ChallengeEvaluation {
  isSolved: boolean;
  checklist: ChallengeCheckItem[];
  progressLabel: string;
}

// ===== L01: Bank Loan Creation & Interbank Reserve Brake =====
export interface L01ChallengeInput {
  initialBalanceSheet: InitialBankBalanceSheet;
  loanAmount: number;
  interbankTransferRatio: number;
  refluxRatio: number;
  collectiveExpansion: boolean;
  qeAmount: number;
}

export function evaluateL01Challenge(input: L01ChallengeInput): ChallengeEvaluation {
  const sim = simulateBankLoanCreation(
    input.initialBalanceSheet,
    input.loanAmount,
    input.interbankTransferRatio,
    input.refluxRatio,
    {
      collectiveExpansion: input.collectiveExpansion,
      qeNonBankPurchase: input.qeAmount,
    },
  );

  const loanReached = input.loanAmount >= 30;
  const transferStressReached = input.interbankTransferRatio >= 0.3;
  const singleBankDiscipline = !input.collectiveExpansion;
  const reservesSafe = sim.final.reserves >= 5.0;
  const netMoneyCreated = sim.broadMoneyDelta >= 20.0;

  const isSolved =
    loanReached &&
    transferStressReached &&
    singleBankDiscipline &&
    reservesSafe &&
    netMoneyCreated;

  return {
    isSolved,
    checklist: [
      { label: '发放新贷款规模 L ≥ +30（当前放贷创币）', met: loanReached },
      { label: '承受跨行转账流出 ≥ 30% 且关闭“全体同步扩张”作弊开关', met: transferStressReached && singleBankDiscipline },
      { label: '全社会广义货币净增量 ≥ +20（控制回流还贷比例）', met: netMoneyCreated },
      { label: '本行央行准备金余额稳守安全线 ≥ 5.0（不跌穿负值红线）', met: reservesSafe },
    ],
    progressLabel: `准备金余额：${sim.final.reserves.toFixed(1)}（目标 ≥ 5.0） · 广义货币净增：${sim.broadMoneyDelta >= 0 ? '+' : ''}${sim.broadMoneyDelta.toFixed(1)}`,
  };
}

// ===== L02: Compound Inflation, Tax & Exact Fisher Real Purchasing Power =====
export interface L02ChallengeInput {
  initialAmount: number;
  annualInflation: number;
  nominalInterestRate: number;
  taxRate: number;
  years: number;
}

export function evaluateL02Challenge(input: L02ChallengeInput): ChallengeEvaluation {
  const series = simulatePurchasingPowerSeries({
    initialAmount: input.initialAmount,
    annualInflation: input.annualInflation,
    years: input.years,
    nominalInterestRate: input.nominalInterestRate,
    taxRate: input.taxRate,
  });
  const afterTax = afterTaxRealRate(
    input.nominalInterestRate,
    input.annualInflation,
    input.taxRate,
  );

  const realMultiple =
    input.initialAmount > 0 ? series.finalRealAfterTax / input.initialAmount : 0;

  const horizonMet = input.years >= 30;
  const positiveInflationEnv = input.annualInflation >= 0.02;
  const realRateMet = afterTax.exact >= 0.0235;
  const doubledPower = realMultiple >= 2.0;

  const isSolved = horizonMet && positiveInflationEnv && realRateMet && doubledPower;

  return {
    isSolved,
    checklist: [
      { label: '观察跨度 T ≥ 30 年且保留真实通胀摩擦（π ≥ 2.0%）', met: horizonMet && positiveInflationEnv },
      { label: '税后精确实际利率 r_after ≥ +2.35%', met: realRateMet },
      { label: '期末税后真实购买力 ≥ 初始本金 2.00 倍（净倍增）', met: doubledPower },
    ],
    progressLabel: `税后购买力倍数：${realMultiple.toFixed(2)}x（目标 ≥ 2.00x） · 税后实际利率：${(afterTax.exact * 100).toFixed(2)}%`,
  };
}

// ===== L03: Interest-Rate Gravity vs Numerator Earnings Hedge =====
export interface L03ChallengeInput {
  baseRf: number;
  shockedRf: number;
  cashFlowBoostPct: number;
  gordonG: number;
  gordonErp: number;
}

export function evaluateL03Challenge(input: L03ChallengeInput): ChallengeEvaluation {
  const shock = compareAssetRateShock(input.baseRf, input.shockedRf, {
    cashFlowBoostPct: input.cashFlowBoostPct,
  });
  const gordonBase = gordonPerpetuityValue(
    CANONICAL_CASH_FLOWS.gordon.cf1,
    input.baseRf,
    input.gordonErp,
    input.gordonG,
  );
  const gordonShock = gordonPerpetuityValue(
    CANONICAL_CASH_FLOWS.gordon.cf1 * (1 + input.cashFlowBoostPct),
    input.shockedRf,
    input.gordonErp,
    input.gordonG,
  );

  const level10y = shock.assets[1];
  const growth10y = shock.assets[2];

  const hikeMet = input.shockedRf - input.baseRf >= 0.03 - 1e-9 && input.shockedRf >= 0.05;
  const level10ySafe = (level10y?.pctChange ?? -1) >= 0;
  const growth10ySafe = (growth10y?.pctChange ?? -1) >= 0;
  const gordonValid = gordonBase.valid && gordonShock.valid;

  const isSolved = hikeMet && level10ySafe && growth10ySafe && gordonValid;

  return {
    isSolved,
    checklist: [
      { label: '保持大幅加息冲击（r_f ≥ 5.0% 且 Δr_f ≥ +300 bps）', met: hikeMet },
      { label: '10Y 均匀债与 10Y 后置成长股估值变动均 ≥ 0%（分子跑赢分母）', met: level10ySafe && growth10ySafe },
      { label: 'Gordon 永续模型未触碰 r ≤ g 奇异点（分母 > 0.50%）', met: gordonValid },
    ],
    progressLabel: `10Y 后置成长估值变动：${growth10y?.pctChange !== null && growth10y?.pctChange !== undefined ? `${(growth10y.pctChange * 100 >= 0 ? '+' : '')}${(growth10y.pctChange * 100).toFixed(1)}%` : '—'}（目标 ≥ 0%）`,
  };
}

// ===== L04: Ample-Reserves Neutral Corridor Control =====
export interface L04ChallengeInput {
  iorbPct: number;
  onRrpPct: number;
  discountPct: number;
  supplyRatio: number;
  qeDeltaB: number;
  tgaDeltaB: number;
  currencyDeltaB: number;
}

export function evaluateL04Challenge(input: L04ChallengeInput): ChallengeEvaluation {
  const corridor = ampleReservesCorridor(
    input.iorbPct / 100,
    input.onRrpPct / 100,
    input.discountPct / 100,
    input.supplyRatio,
  );
  const balance = applyFedBalanceSheetShock(
    {
      qeTreasuriesDelta: input.qeDeltaB,
      tgaDelta: input.tgaDeltaB,
      currencyDelta: input.currencyDeltaB,
    },
    FED_BOX_35_BASELINE_2020_06_24.assets,
    FED_BOX_35_BASELINE_2020_06_24.nonReserveLiab,
  );

  const effrInNeutralBand = corridor.effr >= 0.0275 - 1e-9 && corridor.effr <= 0.0325 + 1e-9;
  const corridorTight = corridor.discountRate - corridor.onRrp <= 0.005 + 1e-9;
  const ampleRegime = corridor.regime === 'ample' && input.supplyRatio >= 1.1;
  const reservesSafe = balance.after.reserves > SEPT_2019_RESERVE_STRESS_THRESHOLD_B;

  const isSolved =
    corridor.isCorridorValid &&
    effrInNeutralBand &&
    corridorTight &&
    ampleRegime &&
    reservesSafe;

  return {
    isSolved,
    checklist: [
      { label: '将市场利率 EFFR 稳控在中性目标区间 [2.75%, 3.25%]', met: effrInNeutralBand },
      { label: '走廊总宽度（贴现窗 − ON RRP）≤ 50 bps (0.50%)', met: corridorTight },
      { label: '准备金供给维持在充裕平坦地板区（≥ 1.10x）', met: ampleRegime },
      { label: 'Box 3.5 银行准备金高于 $1,500B 压力底线', met: reservesSafe },
    ],
    progressLabel: `EFFR：${(corridor.effr * 100).toFixed(2)}%（目标 2.75%–3.25%） · 走廊宽：${((corridor.discountRate - corridor.onRrp) * 10000).toFixed(0)} bps · 准备金：$${balance.after.reserves.toFixed(0)}B`,
  };
}

// ===== L05: SVB +400 bps Rate Shock + Deposit Run Rescue =====
export interface L05ChallengeResult extends ChallengeEvaluation {
  rescue: SvbRescuePortfolioResult;
}

export function evaluateL05Challenge(input: SvbRescuePortfolioParams): L05ChallengeResult {
  const rescue = evaluateSvbRescuePortfolio(input);

  const shockOn = input.rateShockBps >= 400;
  const runOn = input.depositOutflowBillions >= 42;
  const liquidityOk = rescue.liquiditySurvived;
  const cet1Ok = rescue.cet1AboveMinimum;

  return {
    isSolved: rescue.isRescueSolved,
    rescue,
    checklist: [
      { label: '开启压力考题：加息冲击 ≥ +400 bps 且 48h 存款外流 ≥ $42B', met: shockOn && runOn },
      { label: '提高现金/短债缓冲，守住流动性防线（缓冲 ≥ 存款外流）', met: liquidityOk },
      { label: '压低债券组合久期，使 +400 bps 重估后真实 CET1 ≥ 7.0%', met: cet1Ok },
    ],
    progressLabel: `真实 CET1：${(rescue.postShockCet1Ratio * 100).toFixed(1)}%（目标 ≥ 7.0%） · 缓冲盈余：${rescue.postRunLiquidSurplusBillions >= 0 ? '+' : '-'}$${Math.abs(rescue.postRunLiquidSurplusBillions).toFixed(1)}B`,
  };
}

// ===== L06: Yield Curve Inversion & Probit Recession Alert =====
export interface L06ChallengeInput {
  shortRate3m: number;
  expectedPathShift: number;
  termPremium: number;
}

export function evaluateL06Challenge(input: L06ChallengeInput): ChallengeEvaluation {
  const curve = buildStylizedYieldCurve(
    input.shortRate3m,
    input.expectedPathShift,
    input.termPremium,
  );

  const deepInversion = curve.spread10y3m <= -0.82;
  const probAlertMet = curve.recessionProb4QPct >= 60;
  const lowTermPremiumTested = input.termPremium <= 0.15 + 1e-9;

  const isSolved = deepInversion && probAlertMet && lowTermPremiumTested;

  return {
    isSolved,
    checklist: [
      { label: '10Y − 3M 利差跨过 -0.82%（50% 临界门槛）进入深度倒挂', met: deepInversion },
      { label: '压缩 10 年期期限溢价 ≤ +0.15%（观察低溢价对倒挂的放大）', met: lowTermPremiumTested },
      { label: '4 季度前瞻衰退概率突破强警戒线 ≥ 60.0%', met: probAlertMet },
    ],
    progressLabel: `10Y−3M 利差：${curve.spread10y3m >= 0 ? '+' : ''}${curve.spread10y3m.toFixed(2)}% · 4Q 衰退概率：${curve.recessionProb4QPct.toFixed(1)}%（目标 ≥ 60%）`,
  };
}

// ===== L07: Beautiful Deleveraging (Escape Deflationary Debt Trap) =====
export function evaluateL07Challenge(input: CreditCycleParams): ChallengeEvaluation {
  const sim = simulateCreditCyclePath(input);
  const { params, summary } = sim;

  const hadCreditBoom = summary.peakDti >= 1.15;
  const escapedDeflationTrap = !summary.isDeflationaryDebtTrap && params.hardIncomeGrowth >= 0.01;
  const dtiReducedSignificantly = summary.peakDti - summary.hardTerminalDti >= 0.2;
  const dsrContained = summary.hardTerminalDsr <= 0.14;

  const isSolved =
    hadCreditBoom &&
    escapedDeflationTrap &&
    dtiReducedSignificantly &&
    dsrContained;

  return {
    isSolved,
    checklist: [
      { label: '保持繁荣期高杠杆基线（第 5 年峰值 D/Y ≥ 115%）', met: hadCreditBoom },
      { label: '红线去杠杆保持名义收入正增长（≥ +1%）并脱离通缩死锁', met: escapedDeflationTrap },
      { label: '第 10 年红线 D/Y 较峰值实质下降 ≥ 20 个百分点', met: dtiReducedSignificantly },
      { label: '终点偿债负担率 DSR 缓释至 ≤ 14.0%', met: dsrContained },
    ],
    progressLabel: `红线 D/Y：${(summary.peakDti * 100).toFixed(1)}% → ${(summary.hardTerminalDti * 100).toFixed(1)}%（降 ${((summary.peakDti - summary.hardTerminalDti) * 100).toFixed(1)} pp） · 终点 DSR：${(summary.hardTerminalDsr * 100).toFixed(1)}%`,
  };
}

// ===== L08: Fiscal Snowball Taming (r < g Convergence) =====
export interface L08ChallengeInput {
  d0: number;
  realRate: number;
  realGrowth: number;
  primaryDeficit: number;
}

export function evaluateL08Challenge(input: L08ChallengeInput): ChallengeEvaluation {
  const sim = simulateDebtToGdp(
    input.d0,
    input.realRate,
    input.realGrowth,
    input.primaryDeficit,
    10,
  );

  const highInitialDebt = input.d0 >= 1.0 - 1e-9;
  const convergingRegime = sim.regime === 'converging';
  const debtRatioReduced = sim.terminalDebtToGdp <= input.d0 - 0.1 + 1e-9;
  const debtFalling = !sim.isDebtRatioRising;

  const isSolved = highInitialDebt && convergingRegime && debtRatioReduced && debtFalling;

  return {
    isSolved,
    checklist: [
      { label: '初始债务/GDP d₀ ≥ 100%（不靠把起点调小蒙混过关）', met: highInitialDebt },
      { label: '实现良性动力学区间 r < g（经济增长稀释利息滚雪球）', met: convergingRegime },
      { label: '基本赤字未超稳债上限，10 年后债务/GDP 净下降 ≥ 10 个百分点', met: debtRatioReduced && debtFalling },
    ],
    progressLabel: `r − g = ${(sim.rMinusG * 100).toFixed(1)}% · 10 年终点 d₁₀：${(sim.terminalDebtToGdp * 100).toFixed(1)}%（目标 ≤ ${((input.d0 - 0.1) * 100).toFixed(0)}%）`,
  };
}

// ===== L09: EM Currency Mismatch Defense Under Fed Tightening =====
export interface L09ChallengeInput {
  fedRate: number;
  emRate: number;
  expectedFx: number;
  shockedFx: number;
  defaultRate: number;
  equityBuffer: number;
  /** Share of $1.00M liabilities left as unhedged USD debt (0.20..1.00; baseline = 1.00). */
  unhedgedUsdShare: number;
}

export interface L09ChallengeResult extends ChallengeEvaluation {
  effectiveLossUsd: number;
  effectivePostShockEquityUsd: number;
  uipSpot: number;
}

export function evaluateL09Challenge(input: L09ChallengeInput): L09ChallengeResult {
  const totalLiabilityUsd = 1.0;
  const unhedgedShare = Math.min(1, Math.max(0, input.unhedgedUsdShare));
  const hedgedShare = 1 - unhedgedShare;

  const uip = uipSpotRate(input.expectedFx, input.fedRate, input.emRate);
  const unhedgedStress =
    unhedgedShare > 0
      ? emCurrencyMismatchStress(
          totalLiabilityUsd * unhedgedShare,
          40,
          input.shockedFx,
          input.defaultRate,
          input.equityBuffer,
        )
      : null;

  // Hedged/local-currency portion only suffers domestic loan defaults, zero FX mismatch loss
  const hedgedPnlUsd = -totalLiabilityUsd * hedgedShare * input.defaultRate;
  const unhedgedPnlUsd = unhedgedStress ? unhedgedStress.netPnlUsd : 0;
  const effectivePnlUsd = unhedgedPnlUsd + hedgedPnlUsd;
  const initialEquityUsd = totalLiabilityUsd * input.equityBuffer;
  const effectivePostShockEquityUsd = initialEquityUsd + effectivePnlUsd;

  const fedTightShock = input.fedRate >= 0.05 - 1e-9 && input.shockedFx >= 50 - 1e-9;
  const mismatchReduced = unhedgedShare <= 0.5 + 1e-9;
  const survivedEquity = effectivePostShockEquityUsd >= 0.04 - 1e-9;

  const isSolved = fedTightShock && mismatchReduced && survivedEquity;

  return {
    isSolved,
    effectiveLossUsd: Math.max(0, -effectivePnlUsd),
    effectivePostShockEquityUsd,
    uipSpot: uip.spotRate,
    checklist: [
      { label: '保持紧缩贬值考题（美联储利率 ≥ 5.0% 且汇率 E₁ ≥ 50）', met: fedTightShock },
      { label: '将未对冲美元外债占比压降至 ≤ 50%（本币融资或远期锁汇）', met: mismatchReduced },
      { label: '冲击后银行剩余股本守住 ≥ +$0.04M 安全缓冲（避免资不抵债）', met: survivedEquity },
    ],
    progressLabel: `未对冲外债占比：${(unhedgedShare * 100).toFixed(0)}% · 冲击后净股本：${effectivePostShockEquityUsd >= 0 ? '+' : '-'}$${Math.abs(effectivePostShockEquityUsd).toFixed(2)}M（目标 ≥ +$0.04M）`,
  };
}

// ===== L10: Stagflation Q3 All-Weather Portfolio Defense =====
export interface L10ChallengeInput {
  shock: MacroShockInput | 'Q1' | 'Q2' | 'Q3' | 'Q4';
  weights: PortfolioWeights;
}

export function evaluateL10Challenge(input: L10ChallengeInput): ChallengeEvaluation {
  const sim = simulateMacroQuadrantReturns(input.shock);
  const portfolio = evaluateMacroPortfolio(sim, input.weights);
  const nw = portfolio.normalizedWeights;

  const isQ3Stagflation =
    sim.inferredQuadrant === 'Q3' &&
    sim.shock.dpi >= 0.025 &&
    sim.shock.dg <= -0.01;
  const liquidityAnchored = nw.tbill >= 0.4 - 1e-9;
  const noSingleSpecConcentration =
    nw.commodities <= 0.4 + 1e-9 && nw.cryptoIllustrative <= 0.1 + 1e-9;
  const positiveRealReturn = portfolio.weightedRealReturn >= 0.01;

  const isSolved =
    isQ3Stagflation &&
    liquidityAnchored &&
    noSingleSpecConcentration &&
    positiveRealReturn;

  return {
    isSolved,
    checklist: [
      { label: '切换并直面「Q3 滞胀冲击」风暴（增长↓ · 通胀↑，股债双杀）', met: isQ3Stagflation },
      { label: '配置 ≥ 40% 短期国库券/货基作为高流动性短久期底仓', met: liquidityAnchored },
      { label: '保持分散克制（商品权重 ≤ 40%，加密示意 ≤ 10%）', met: noSingleSpecConcentration },
      { label: '在滞胀风暴下仍实现 ≥ +1.0% 真实正回报', met: positiveRealReturn },
    ],
    progressLabel: `当前象限：${sim.inferredQuadrant} · 组合 1 年真实回报：${portfolio.weightedRealReturn >= 0 ? '+' : ''}${(portfolio.weightedRealReturn * 100).toFixed(2)}%（目标 ≥ +1.0%）`,
  };
}
