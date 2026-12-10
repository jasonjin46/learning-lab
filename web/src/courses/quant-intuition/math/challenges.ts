/**
 * Pure TypeScript Guided-Discovery Challenge Evaluators for quant-intuition (L01–L10).
 * Zero React/DOM dependencies — 100% driven by the course's mathematical engines.
 */

import type { ChallengeCheckItem } from '../../../shell/types';
import { simulateExpectancyPaths, type ExpectancySimResult } from './expectancy';
import { simulateVolDragComparison, type VolDragComparisonResult } from './drawdown';
import { computeHyperliquidLiqPrice, computeBybitInverseLiqPrice, computeTieredMaintenanceMargin, type MaintenanceTier } from './perpetual';
import { simulateFrictionAnatomy, type FrictionAnatomyResult } from './friction';
import { generateBlindDiagnosticStrategies } from './diagnostics';
import { computeDsr, simulateNoiseOverfitting, effectiveTrials, type NoiseMemoryMode, type NoiseOverfittingResult } from './overfitting';
import { computeCscvPbo, generateSyntheticStrategyMatrix, simulateValidationComparison, type SyntheticMatrixMode } from './validation';
import { simulateKellySurvival } from './sizing';
import { analyticalSharpeMultiplier, simulateCorrelationPortfolio } from './strategies';
import { simulateRiskCockpit, type CockpitScenario } from './riskGuardrails';

export interface ChallengeEvaluation {
  challengeId: string;
  lessonId: string;
  isSolved: boolean;
  checklist: ChallengeCheckItem[];
  progressLabel: string;
}

// ============================================================================
// L01: Win Rate Illusion vs Expectancy & Safe Kelly Sizing
// ============================================================================
export interface Lesson01ChallengeInput {
  winRate: number;
  payoffRatio: number;
  betFraction: number;
  numTrades: number;
  sim?: ExpectancySimResult;
}

export function evaluateLesson01Challenge(input: Lesson01ChallengeInput): ChallengeEvaluation {
  const sim =
    input.sim ??
    simulateExpectancyPaths({
      winRate: input.winRate,
      payoffRatio: input.payoffRatio,
      betFraction: input.betFraction,
      numTrades: input.numTrades,
      numPaths: 100,
      seed: 42,
    });

  const { arithmeticEv, kellyFraction } = sim.theoretical;
  const evMet = arithmeticEv >= 0.05;
  const sizingMet = kellyFraction > 0 && input.betFraction <= kellyFraction + 1e-9;
  const growthMet = sim.medianTerminalEquity >= 1.25;
  const ruinMet = sim.ruinRate === 0;

  return {
    challengeId: 'ch-01-escape-high-winrate-trap',
    lessonId: 'lesson-01-winrate-payoff',
    isSolved: evMet && sizingMet && growthMet && ruinMet,
    checklist: [
      { label: '单笔期望 EV ≥ +0.05R（摆脱负期望陷阱）', met: evMet },
      { label: '单笔仓位 f 不超过满凯利 f*（不超配）', met: sizingMet },
      { label: '100 宇宙中位终值 ≥ 1.25x 且破产率为 0%', met: growthMet && ruinMet },
    ],
    progressLabel: `EV ${arithmeticEv >= 0 ? '+' : ''}${arithmeticEv.toFixed(3)}R · 仓位 ${(input.betFraction * 100).toFixed(0)}% (f*=${(kellyFraction * 100).toFixed(1)}%) · 中位 ${sim.medianTerminalEquity.toFixed(2)}x · 破产 ${(sim.ruinRate * 100).toFixed(0)}%`,
  };
}

// ============================================================================
// L02: Drawdown & Volatility Drag Taming
// ============================================================================
export interface Lesson02ChallengeInput {
  mu: number;
  sigmaLow: number;
  sigmaHigh: number;
  years: number;
  volSim?: VolDragComparisonResult;
}

export function evaluateLesson02Challenge(input: Lesson02ChallengeInput): ChallengeEvaluation {
  const volSim =
    input.volSim ??
    simulateVolDragComparison({
      arithmeticMean: input.mu,
      sigmaLow: input.sigmaLow,
      sigmaHigh: input.sigmaHigh,
      years: input.years,
      stepsPerYear: 52,
      numPaths: 100,
      seed: 101,
    });

  const gHigh = volSim.highVol.theoreticalLogGrowth;
  const medHigh = volSim.highVol.medianTerminal;
  const loseHigh = volSim.highVol.losingPathRate;

  const volTamedMet = input.sigmaHigh <= 0.35;
  const posGrowthMet = gHigh >= 0.05;
  const wealthMet = medHigh >= 1.4 && loseHigh <= 0.25;

  return {
    challengeId: 'ch-02-tame-volatility-drag',
    lessonId: 'lesson-02-drawdown-voldrag',
    isSolved: volTamedMet && posGrowthMet && wealthMet,
    checklist: [
      { label: '将高波策略波动率 σ_high 压低至 ≤ 35%', met: volTamedMet },
      { label: '真实几何复利 g_high 恢复至 ≥ +5.0%/年', met: posGrowthMet },
      { label: '中位终值 ≥ 1.40x 且亏损宇宙占比 ≤ 25%', met: wealthMet },
    ],
    progressLabel: `σ_high=${(input.sigmaHigh * 100).toFixed(0)}% · 真实复利 ${gHigh >= 0 ? '+' : ''}${(gHigh * 100).toFixed(1)}%/年 · 中位 ${medHigh.toFixed(2)}x · 亏损宇宙 ${(loseHigh * 100).toFixed(0)}%`,
  };
}

// ============================================================================
// L03: Perpetual Leverage & Flash-Crash Survival Cushion
// ============================================================================
export interface Lesson03ChallengeInput {
  contractType: 'linear' | 'inverse';
  marginMode: 'isolated' | 'cross';
  side: 1 | -1;
  nominalLeverage: number;
  walletBalance: number;
  notionalUsd: number;
  entryPrice: number;
  tiers: readonly MaintenanceTier[];
}

export function evaluateLesson03Challenge(input: Lesson03ChallengeInput): ChallengeEvaluation {
  const sizeCoin = input.notionalUsd / input.entryPrice;
  const tierInfo = computeTieredMaintenanceMargin(input.notionalUsd, input.tiers);
  const exceedsTierLeverage = input.nominalLeverage > tierInfo.maxLeverage;

  let alreadyLiquidated = false;
  let neverLiquidates = false;
  let distancePct = 0;
  let effectiveLeverage = input.nominalLeverage;

  if (input.contractType === 'linear') {
    const res = computeHyperliquidLiqPrice({
      side: input.side,
      size: sizeCoin,
      currentPrice: input.entryPrice,
      mode: input.marginMode,
      accountValue: input.walletBalance,
      nominalLeverage: input.nominalLeverage,
      tiers: input.tiers,
    });
    alreadyLiquidated = res.alreadyLiquidated;
    neverLiquidates = input.side === 1 && res.effectiveEquity >= input.notionalUsd;
    distancePct = res.distancePct;
    effectiveLeverage = res.effectiveEquity > 0 ? input.notionalUsd / res.effectiveEquity : Infinity;
  } else {
    const mdCoin = tierInfo.maintenanceDeduction / input.entryPrice;
    const mmCoin = tierInfo.maintenanceMargin / input.entryPrice;
    const requiredIM = input.notionalUsd / input.nominalLeverage;
    const effectiveEquity = input.marginMode === 'cross' ? input.walletBalance : requiredIM;
    effectiveLeverage = effectiveEquity > 0 ? input.notionalUsd / effectiveEquity : Infinity;
    alreadyLiquidated = effectiveEquity / input.entryPrice <= mmCoin;
    const invLiq = computeBybitInverseLiqPrice({
      side: input.side,
      quantityUsd: input.notionalUsd,
      entryPrice: input.entryPrice,
      leverage: effectiveLeverage,
      mmr: tierInfo.mmr,
      maintenanceDeductionCoin: mdCoin,
      takerFeeRate: 0.00055,
    });
    if (!Number.isFinite(invLiq)) {
      neverLiquidates = true;
      distancePct = Infinity;
    } else {
      distancePct = (invLiq - input.entryPrice) / input.entryPrice;
    }
  }

  const absCushion = Number.isFinite(distancePct) ? Math.abs(distancePct) : 1;
  const aliveMet = !alreadyLiquidated && (neverLiquidates || absCushion >= 0.22);
  const levMet = Number.isFinite(effectiveLeverage) && effectiveLeverage <= 4.0 + 1e-9;
  const tierMet = !exceedsTierLeverage;

  return {
    challengeId: 'ch-03-survive-flash-crash',
    lessonId: 'lesson-03-leverage-liquidation',
    isSolved: aliveMet && levMet && tierMet,
    checklist: [
      { label: '实际有效杠杆 ≤ 4.0x（全仓须调整仓位或余额）', met: levMet },
      { label: '距强平安全垫 ≥ 22%（抗住 20% 暴跌插针）', met: aliveMet },
      { label: '遵守当前档位风险限额（未超最高允许杠杆）', met: tierMet },
    ],
    progressLabel: `有效杠杆 ${Number.isFinite(effectiveLeverage) ? effectiveLeverage.toFixed(2) : '∞'}x · 安全垫 ${neverLiquidates ? '∞' : `${(absCushion * 100).toFixed(1)}%`} · 第 ${tierInfo.tierIndex + 1} 档`,
  };
}

// ============================================================================
// L04: Execution Friction & Funding Rate Rescue
// ============================================================================
export interface Lesson04ChallengeInput {
  enableFees: boolean;
  enableSlippage: boolean;
  enableFunding: boolean;
  roundTripsPerDay: number;
  feeRatePct: number;
  slippageBps: number;
  premiumPct8h: number;
  fundingSide: 1 | -1;
  isBnbZeroInterest: boolean;
  sim?: FrictionAnatomyResult;
}

export function evaluateLesson04Challenge(input: Lesson04ChallengeInput): ChallengeEvaluation {
  const interestRate8h = input.isBnbZeroInterest ? 0 : 0.0001;
  const sim =
    input.sim ??
    simulateFrictionAnatomy({
      grossAnnualReturn: 0.5,
      grossAnnualVol: 0.18,
      numDays: 365,
      roundTripsPerDay: input.roundTripsPerDay,
      avgExposure: 1.0,
      enableFees: input.enableFees,
      feeMode: 'taker',
      takerFeeBps: input.feeRatePct * 100,
      makerFeeBps: input.feeRatePct * 100,
      enableSlippage: input.enableSlippage,
      halfSpreadBps: input.slippageBps * 0.6,
      baseImpactBps: input.slippageBps * 0.4,
      highVolImpactMultiplier: 3.0,
      enableFunding: input.enableFunding,
      fundingSide: input.fundingSide,
      avgPremiumBps8h: input.premiumPct8h * 100,
      premiumVolBps8h: 4.0,
      useClampFunding: true,
      fundingInterestRate8h: interestRate8h,
      seed: 404,
    });

  const allSwitchesOn = input.enableFees && input.enableSlippage && input.enableFunding;
  const netReturnMet = sim.netTotalReturn >= 0.2;
  const netSharpeMet = sim.netSharpe >= 1.2;
  const underBreakeven =
    !Number.isFinite(sim.breakevenRoundTripsPerDay) ||
    input.roundTripsPerDay <= sim.breakevenRoundTripsPerDay;

  return {
    challengeId: 'ch-04-rescue-net-sharpe',
    lessonId: 'lesson-04-friction-funding',
    isSolved: allSwitchesOn && netReturnMet && netSharpeMet && underBreakeven,
    checklist: [
      { label: '保持三把隐形镰刀（手续费+滑点+资费）全部开启', met: allSwitchesOn },
      { label: '实盘净夏普恢复至 ≥ 1.20 且年净收益 ≥ +20%', met: netSharpeMet && netReturnMet },
      { label: '日均换手压在保本换手线以内', met: underBreakeven },
    ],
    progressLabel: `开启 ${Number(input.enableFees) + Number(input.enableSlippage) + Number(input.enableFunding)}/3 摩擦 · 净夏普 ${sim.netSharpe.toFixed(2)} · 净收益 ${(sim.netTotalReturn * 100).toFixed(1)}%`,
  };
}

// ============================================================================
// L05: Strategy Diagnostics — Reject Fake Smooth Short-Vol Trap
// ============================================================================
export interface Lesson05ChallengeInput {
  selectedId: 'A' | 'B' | 'C' | null;
  revealed: boolean;
}

export function evaluateLesson05Challenge(input: Lesson05ChallengeInput): ChallengeEvaluation {
  const strategies = generateBlindDiagnosticStrategies({
    numPeriods: 36,
    periodsPerYear: 12,
    srRefAnnualized: 0.5,
    alpha: 0.05,
    seed: 505,
  });
  const picked = strategies.find((s) => s.id === input.selectedId);
  const revealedMet = input.revealed;
  const pickedValid = Boolean(picked);
  const rightArchetypeMet = Boolean(picked && picked.id === 'B' && picked.truePsr >= 0.95);

  return {
    challengeId: 'ch-05-xray-blind-test',
    lessonId: 'lesson-05-strategy-diagnostics',
    isSolved: revealedMet && pickedValid && rightArchetypeMet,
    checklist: [
      { label: '在 Panel A 选择一只策略卡片并点击「揭晓 X 光体检报告」', met: revealedMet && pickedValid },
      { label: '避开负偏崩盘陷阱（甲），锁定真实非正态 PSR ≥ 95% 的策略乙', met: revealedMet && rightArchetypeMet },
    ],
    progressLabel: !revealedMet
      ? '待揭晓 X 光报告（先盲选再揭晓）'
      : picked
        ? `当前选中：策略${picked.id === 'A' ? '甲' : picked.id === 'B' ? '乙' : '丙'} · 真实 PSR ${(picked.truePsr * 100).toFixed(1)}%`
        : '已揭晓，请选择通过 95% PSR 体检的策略乙',
  };
}

// ============================================================================
// L06: Overfitting & DSR — Manufacture Noise "Holy Grail" & Witness OOS Collapse
// ============================================================================
export interface Lesson06ChallengeInput {
  numTrials: number;
  backtestYears: number;
  avgCorr: number;
  memoryMode: NoiseMemoryMode;
  revealed: boolean;
  treasuryMode: boolean;
  seed?: number;
  sim?: NoiseOverfittingResult;
  dsrValue?: number;
}

export function evaluateLesson06Challenge(input: Lesson06ChallengeInput): ChallengeEvaluation {
  const nEff = effectiveTrials(input.numTrials, input.avgCorr);
  const effectiveSimTrials = Math.max(1, Math.round(nEff));
  const isLength = input.backtestYears * 52;
  const oosLength = input.backtestYears * 52;
  const ar1Phi = Math.pow(0.5, 1 / (0.55 * isLength));

  const sim =
    input.sim ??
    simulateNoiseOverfitting({
      numTrials: effectiveSimTrials,
      isLength,
      oosLength,
      periodsPerYear: 52,
      annualVolatility: 0.16,
      memoryMode: input.memoryMode,
      ar1Phi,
      seed: input.seed ?? 42,
      maxSampleCurves: 14,
    });

  const dsrRes =
    input.dsrValue !== undefined
      ? input.dsrValue
      : computeDsr({
          srPerPeriod: sim.winner.isSharpePerPeriod,
          srTrialsVarPerPeriod: sim.srTrialsVarPerPeriod,
          numTrials: nEff,
          numObservations: sim.isLength,
          periodsPerYear: sim.periodsPerYear,
          skewness: sim.winner.isSkewness,
          rawKurtosis: sim.winner.isRawKurtosis,
        }).dsr;

  const noiseModeMet = !input.treasuryMode;
  const highTrialMet = input.numTrials >= 200;
  const fakeGrailMet =
    sim.winner.isSharpeAnn >= (input.memoryMode === 'ar1' ? 1.05 : 1.8);
  const revealedMet = input.revealed;
  const oosCollapseMet = input.revealed && sim.winner.oosSharpeAnn < 0.5;
  const dsrRejectMet = dsrRes < 0.95;

  return {
    challengeId: 'ch-06-manufacture-noise-holy-grail',
    lessonId: 'lesson-06-overfitting-dsr',
    isSolved: noiseModeMet && highTrialMet && fakeGrailMet && revealedMet && oosCollapseMet && dsrRejectMet,
    checklist: [
      { label: '在纯噪声演武场中把试错次数 N 提高到 ≥ 200 次', met: noiseModeMet && highTrialMet },
      {
        label:
          input.memoryMode === 'ar1'
            ? '在弱均值回归噪声里炼出样本内 IS 夏普 ≥ 1.05 的“假圣杯”'
            : '在零真本事噪声里炼出样本内 IS 夏普 ≥ 1.80 的“假圣杯”',
        met: fakeGrailMet,
      },
      { label: '点击「② 揭晓未来样本外实盘真相」，目睹 OOS 夏普跌破 0.50', met: revealedMet && oosCollapseMet },
      { label: '去通胀夏普 DSR < 95% 亮红灯（事前成功挤干水分）', met: dsrRejectMet },
    ],
    progressLabel: `N=${input.numTrials} · IS夏普 ${sim.winner.isSharpeAnn.toFixed(2)} · OOS ${input.revealed ? sim.winner.oosSharpeAnn.toFixed(2) : '待揭晓'} · DSR ${(dsrRes * 100).toFixed(1)}%`,
  };
}

// ============================================================================
// L07: Walk-Forward Validation & Eliminating Holdout Peeking
// ============================================================================
export interface Lesson07ChallengeInput {
  regime: SyntheticMatrixMode;
  peekK: number;
  numStrategies: number;
  subsetsS: number;
  resampleCount?: number;
}

export function evaluateLesson07Challenge(input: Lesson07ChallengeInput): ChallengeEvaluation {
  const resampleCount = input.resampleCount ?? 0;
  const trueEdge = input.regime === 'pure_noise' ? 0 : input.regime === 'dominant_alpha' ? 2.0 : 2.2;

  const valComp = simulateValidationComparison({
    peekAttempts: Math.max(2, input.peekK),
    trueEdgeSharpeAnn: trueEdge,
    poolMode: input.regime,
    isLength: 280,
    testLength: 200,
    liveLength: 240,
    wfTrainLength: 180,
    wfStepLength: 75,
    cscvSubsets: input.subsetsS,
    periodsPerYear: 252,
    seed: 2025 + resampleCount * 37,
  });

  const baseSeed = input.regime === 'all_good' ? 19 : 102;
  const matrix = generateSyntheticStrategyMatrix({
    numPeriods: 600,
    numStrategies: input.numStrategies,
    mode: input.regime,
    periodsPerYear: 252,
    annualVol: 0.16,
    alphaSharpeAnn: input.regime === 'dominant_alpha' ? 3.0 : 2.5,
    seed: baseSeed + resampleCount * 41,
  });

  const cscv = computeCscvPbo({
    returnsMatrix: matrix,
    numSubsets: input.subsetsS,
    periodsPerYear: 252,
    metric: 'sharpe',
    histogramBins: 14,
  });

  const cleanPeekMet = input.peekK <= 3;
  const trueAlphaPoolMet = input.regime === 'dominant_alpha';
  const wfRobustMet =
    valComp.walkForward.stitchedOosSharpeAnn >= 1.0 && valComp.walkForward.liveSharpeAnn >= 1.0;
  const pboControlledMet = cscv.pbo <= 0.25 && cscv.probOosLoss <= 0.2;

  return {
    challengeId: 'ch-07-clean-validation-wf',
    lessonId: 'lesson-07-validation-walkforward',
    isSolved: cleanPeekMet && trueAlphaPoolMet && wfRobustMet && pboControlledMet,
    checklist: [
      { label: '杜绝反复偷看测试集：将偷看次数 K 降回 ≤ 3 次（推荐 K=1）', met: cleanPeekMet },
      { label: '切换到「含真信号策略池」，过滤纯噪声伪策略', met: trueAlphaPoolMet },
      { label: '滚动 Walk-Forward 拼接 OOS 与实盘 Live 夏普均 ≥ 1.00', met: wfRobustMet },
      { label: 'CSCV 过拟合概率 PBO ≤ 25% 且样本外亏钱率 ≤ 20%', met: pboControlledMet },
    ],
    progressLabel: `K=${input.peekK} · WF-OOS ${valComp.walkForward.stitchedOosSharpeAnn.toFixed(2)} · WF-Live ${valComp.walkForward.liveSharpeAnn.toFixed(2)} · PBO ${(cscv.pbo * 100).toFixed(1)}%`,
  };
}

// ============================================================================
// L08: Half-Kelly Rescue from 2x Over-Betting Ruin Edge
// ============================================================================
export interface Lesson08ChallengeInput {
  selectedKellyMult: number;
  winProbPct: number;
  winPayoff: number;
  alphaM: number;
  kellySeedStep?: number;
}

export function evaluateLesson08Challenge(input: Lesson08ChallengeInput): ChallengeEvaluation {
  const pEst = input.winProbPct / 100;
  const estEdge = input.winPayoff * pEst - (1 - pEst);
  const pTrue =
    estEdge > 1e-6
      ? Math.min(0.99, Math.max(0.01, (1 + input.alphaM * estEdge) / (input.winPayoff + 1)))
      : pEst;

  const res = simulateKellySurvival({
    estimatedWinProb: pEst,
    trueWinProb: pTrue,
    winPayoff: input.winPayoff,
    lossPayoff: 1.0,
    numRounds: 500,
    numTrials: 200,
    multipliers: [input.selectedKellyMult],
    seed: 2026 + (input.kellySeedStep ?? 0) * 53,
  });

  const outcome = res.outcomes[0];
  const conservativeRangeMet = input.selectedKellyMult >= 0.25 && input.selectedKellyMult <= 0.6;
  const longTermGrowthMet =
    outcome.theoreticalLogGrowthPerRound > 0 && outcome.medianFinalWealth >= 2.5;
  const drawdownMet =
    outcome.medianMaxDrawdown <= 0.58 && outcome.halvingRate <= 0.15 && outcome.ruinRate === 0;

  return {
    challengeId: 'ch-08-half-kelly-rescue',
    lessonId: 'lesson-08-kelly-voltarget',
    isSolved: conservativeRangeMet && longTermGrowthMet && drawdownMet,
    checklist: [
      { label: '将实盘仓位从 2.0× 破产边缘调回半凯利/保守区 (0.25× ~ 0.60×)', met: conservativeRangeMet },
      { label: '500 局中位终端财富 ≥ 2.50×（守住长期复利高增长）', met: longTermGrowthMet },
      { label: '中位最大回撤 ≤ 58%、腰斩率 ≤ 15% 且濒临破产率 0%', met: drawdownMet },
    ],
    progressLabel: `当前 ${input.selectedKellyMult.toFixed(2)}× 凯利 · 中位财富 ${outcome.medianFinalWealth.toFixed(2)}× · 中位回撤 ${(outcome.medianMaxDrawdown * 100).toFixed(1)}% · 腰斩率 ${(outcome.halvingRate * 100).toFixed(1)}%`,
  };
}

// ============================================================================
// L09: Low-Correlation Multi-Strategy Portfolio Diversification
// ============================================================================
export interface Lesson09ChallengeInput {
  numStrategies: number;
  pairwiseCorr: number;
  singleSharpe: number;
  corrSeed?: number;
}

export function evaluateLesson09Challenge(input: Lesson09ChallengeInput): ChallengeEvaluation {
  const corrRes = simulateCorrelationPortfolio({
    numStrategies: input.numStrategies,
    pairwiseCorr: input.pairwiseCorr,
    singleSharpeAnn: input.singleSharpe,
    singleVolAnn: 0.16,
    numBars: 750,
    periodsPerYear: 250,
    seed: input.corrSeed ?? 999,
  });

  const mult = analyticalSharpeMultiplier(input.numStrategies, corrRes.effectivePairwiseCorr);
  const countMet = input.numStrategies >= 4;
  const lowCorrMet = corrRes.effectivePairwiseCorr <= 0.15;
  const sharpeMet = mult >= 1.75 && corrRes.analyticalPortfolioSharpe >= 1.25;
  const ddReductionMet = corrRes.maxDrawdownReductionPct >= 0.3;

  return {
    challengeId: 'ch-09-low-corr-diversification',
    lessonId: 'lesson-09-strategies-portfolio',
    isSolved: countMet && lowCorrMet && sharpeMet && ddReductionMet,
    checklist: [
      { label: '组合独立策略数 K ≥ 4（摆脱单腿依赖）', met: countMet },
      { label: '压低两两相关性 ρ ≤ 0.15（告别假分散）', met: lowCorrMet },
      { label: '夏普放大倍数 M(K,ρ) ≥ 1.75x 且组合理论夏普 ≥ 1.25', met: sharpeMet },
      { label: '组合最大回撤较单策略均值削减 ≥ 30%', met: ddReductionMet },
    ],
    progressLabel: `K=${input.numStrategies}, ρ=${corrRes.effectivePairwiseCorr.toFixed(2)} · 放大 ${mult.toFixed(2)}x · 组合夏普 ${corrRes.analyticalPortfolioSharpe.toFixed(2)} · 回撤削减 ${(corrRes.maxDrawdownReductionPct * 100).toFixed(0)}%`,
  };
}

// ============================================================================
// L10: Black Swan Guardrails Cockpit Survival
// ============================================================================
export interface Lesson10ChallengeInput {
  scenario: CockpitScenario;
  desiredLeverage: number;
  hardCapOn: boolean;
  dailyKillOn: boolean;
  ddLadderOn: boolean;
  exchangeStopOn: boolean;
  earlyDisconnect: boolean;
}

export function evaluateLesson10Challenge(input: Lesson10ChallengeInput): ChallengeEvaluation {
  const cockpit = simulateRiskCockpit({
    initialCapital: 100_000,
    desiredLeverage: input.desiredLeverage,
    scenario: input.scenario,
    disconnectWindow:
      input.earlyDisconnect && input.scenario === 'black_thursday_50'
        ? { startBar: 8, endBar: 19 }
        : undefined,
    mmr: 0.005,
    guardrails: {
      hardLeverageCap: { enabled: input.hardCapOn, maxLeverage: 3.0 },
      dailyLossKillSwitch: { enabled: input.dailyKillOn, maxDailyLossPct: 0.05 },
      drawdownDeriskLadder: {
        enabled: input.ddLadderOn,
        tier1Dd: 0.1,
        tier1Scale: 0.5,
        tier2Dd: 0.18,
        tier2Scale: 0.25,
      },
      exchangeReduceOnlyStop: { enabled: input.exchangeStopOn, stopLossMovePct: 0.08 },
    },
  });

  const stressMet = input.desiredLeverage >= 10;
  const aliveMet = !cockpit.protected.liquidated;
  const capitalMet = cockpit.protected.finalEquity >= 75_000;
  const adlSafeMet = !cockpit.protected.adlCascadeHazard;
  const guardrailsMet = input.hardCapOn && input.exchangeStopOn;

  return {
    challengeId: 'ch-10-survive-black-thursday',
    lessonId: 'lesson-10-risk-guardrails',
    isSolved: stressMet && aliveMet && capitalMet && adlSafeMet && guardrailsMet,
    checklist: [
      { label: '保持目标开仓杠杆 ≥ 10x（不靠调成 1x 躲避压力测试）', met: stressMet },
      { label: '开启①硬杠杆上限与④交易所原生 Reduce-Only 止损抗断网', met: guardrailsMet },
      { label: '躲过强平归零并守住 ≥ $75,000（75% 以上）本金底线', met: aliveMet && capitalMet },
      { label: '脱离强平瀑布与 ADL 对手方清算高危区', met: adlSafeMet },
    ],
    progressLabel: `护栏 ${Number(input.hardCapOn) + Number(input.dailyKillOn) + Number(input.ddLadderOn) + Number(input.exchangeStopOn)}/4 · 保护终值 $${Math.round(cockpit.protected.finalEquity).toLocaleString('en-US')} · ${cockpit.protected.liquidated ? '已爆仓' : cockpit.protected.adlCascadeHazard ? 'ADL高危' : '安全隔离'}`,
  };
}
