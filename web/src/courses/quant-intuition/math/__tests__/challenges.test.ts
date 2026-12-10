import { describe, expect, it } from 'vitest';
import { buildMaintenanceTiers } from '../perpetual';
import {
  evaluateLesson01Challenge,
  evaluateLesson02Challenge,
  evaluateLesson03Challenge,
  evaluateLesson04Challenge,
  evaluateLesson05Challenge,
  evaluateLesson06Challenge,
  evaluateLesson07Challenge,
  evaluateLesson08Challenge,
  evaluateLesson09Challenge,
  evaluateLesson10Challenge,
} from '../challenges';

const EDU_RISK_TIERS = buildMaintenanceTiers([
  { lowerBound: 0, maxLeverage: 50, mmr: 0.005 },
  { lowerBound: 50_000, maxLeverage: 25, mmr: 0.01 },
  { lowerBound: 150_000, maxLeverage: 15, mmr: 0.025 },
  { lowerBound: 300_000, maxLeverage: 10, mmr: 0.05 },
]);

describe('quant-intuition 10 guided challenges', () => {
  it('L01: default 80% win-rate trap fails; trend/safe-Kelly sizing solves; over-betting boundary fails', () => {
    const def = evaluateLesson01Challenge({
      winRate: 0.8,
      payoffRatio: 0.2,
      betFraction: 0.14,
      numTrades: 150,
    });
    expect(def.isSolved).toBe(false);

    const solvedTrendHalfKelly = evaluateLesson01Challenge({
      winRate: 0.35,
      payoffRatio: 2.5,
      betFraction: 0.04,
      numTrades: 150,
    });
    expect(solvedTrendHalfKelly.isSolved).toBe(true);

    const solvedThorp = evaluateLesson01Challenge({
      winRate: 0.53,
      payoffRatio: 1.0,
      betFraction: 0.06,
      numTrades: 200,
    });
    expect(solvedThorp.isSolved).toBe(true);

    // Near-full Kelly (0.08 vs f*=0.09) still hits 9% ruin rate -> fails; over-Kelly fails
    const nearFullRuin = evaluateLesson01Challenge({
      winRate: 0.35,
      payoffRatio: 2.5,
      betFraction: 0.08,
      numTrades: 150,
    });
    expect(nearFullRuin.isSolved).toBe(false);

    const overBet = evaluateLesson01Challenge({
      winRate: 0.35,
      payoffRatio: 2.5,
      betFraction: 0.3,
      numTrades: 150,
    });
    expect(overBet.isSolved).toBe(false);
  });

  it('L02: default 60% high-vol drag fails; lowering sigmaHigh solves; borderline high vol fails', () => {
    const def = evaluateLesson02Challenge({
      mu: 0.15,
      sigmaLow: 0.15,
      sigmaHigh: 0.6,
      years: 10,
    });
    expect(def.isSolved).toBe(false);

    const solved = evaluateLesson02Challenge({
      mu: 0.15,
      sigmaLow: 0.15,
      sigmaHigh: 0.28,
      years: 10,
    });
    expect(solved.isSolved).toBe(true);

    const boundaryFail = evaluateLesson02Challenge({
      mu: 0.15,
      sigmaLow: 0.15,
      sigmaHigh: 0.44,
      years: 10,
    });
    expect(boundaryFail.isSolved).toBe(false);
  });

  it('L03: default 10x isolated fails; 3x isolated or 1x inverse short solves; cross leverage illusion fails', () => {
    const def = evaluateLesson03Challenge({
      contractType: 'linear',
      marginMode: 'isolated',
      side: 1,
      nominalLeverage: 10,
      walletBalance: 10_000,
      notionalUsd: 30_000,
      entryPrice: 60_000,
      tiers: EDU_RISK_TIERS,
    });
    expect(def.isSolved).toBe(false);

    const solvedIsolated = evaluateLesson03Challenge({
      contractType: 'linear',
      marginMode: 'isolated',
      side: 1,
      nominalLeverage: 3,
      walletBalance: 10_000,
      notionalUsd: 30_000,
      entryPrice: 60_000,
      tiers: EDU_RISK_TIERS,
    });
    expect(solvedIsolated.isSolved).toBe(true);

    // Cross mode with 50k notional and 10k wallet -> effective leverage 5x even if nominalLeverage = 2x -> fails
    const crossTrapFail = evaluateLesson03Challenge({
      contractType: 'linear',
      marginMode: 'cross',
      side: 1,
      nominalLeverage: 2,
      walletBalance: 10_000,
      notionalUsd: 50_000,
      entryPrice: 60_000,
      tiers: EDU_RISK_TIERS,
    });
    expect(crossTrapFail.isSolved).toBe(false);
  });

  it('L04: default 2 RT/day Taker fails; low-turnover Maker with all 3 frictions ON solves; turning off fees fails', () => {
    const def = evaluateLesson04Challenge({
      enableFees: true,
      enableSlippage: true,
      enableFunding: true,
      roundTripsPerDay: 2.0,
      feeRatePct: 0.045,
      slippageBps: 3.0,
      premiumPct8h: 0.02,
      fundingSide: 1,
      isBnbZeroInterest: false,
    });
    expect(def.isSolved).toBe(false);

    const solved = evaluateLesson04Challenge({
      enableFees: true,
      enableSlippage: true,
      enableFunding: true,
      roundTripsPerDay: 0.4,
      feeRatePct: 0.02,
      slippageBps: 1.5,
      premiumPct8h: 0.02,
      fundingSide: 1,
      isBnbZeroInterest: false,
    });
    expect(solved.isSolved).toBe(true);

    // Cheating by disabling fees must fail
    const cheatFail = evaluateLesson04Challenge({
      enableFees: false,
      enableSlippage: true,
      enableFunding: true,
      roundTripsPerDay: 0.4,
      feeRatePct: 0.02,
      slippageBps: 1.5,
      premiumPct8h: 0.02,
      fundingSide: 1,
      isBnbZeroInterest: false,
    });
    expect(cheatFail.isSolved).toBe(false);
  });

  it('L05: default unrevealed blind test fails; picking Strategy B and revealing solves; picking short-vol A fails', () => {
    const def = evaluateLesson05Challenge({
      selectedId: null,
      revealed: false,
    });
    expect(def.isSolved).toBe(false);

    const pickedA = evaluateLesson05Challenge({
      selectedId: 'A',
      revealed: true,
    });
    expect(pickedA.isSolved).toBe(false);

    const solved = evaluateLesson05Challenge({
      selectedId: 'B',
      revealed: true,
    });
    expect(solved.isSolved).toBe(true);
  });

  it('L06: default N=100 unrevealed fails; raising N>=200 in pure noise & revealing OOS collapse + DSR<95% solves', () => {
    const def = evaluateLesson06Challenge({
      numTrials: 100,
      backtestYears: 2,
      avgCorr: 0.0,
      memoryMode: 'random_walk',
      revealed: false,
      treasuryMode: false,
    });
    expect(def.isSolved).toBe(false);

    const solvedRw = evaluateLesson06Challenge({
      numTrials: 250,
      backtestYears: 2,
      avgCorr: 0.0,
      memoryMode: 'random_walk',
      revealed: true,
      treasuryMode: false,
    });
    expect(solvedRw.isSolved).toBe(true);

    const solvedAr1 = evaluateLesson06Challenge({
      numTrials: 250,
      backtestYears: 2,
      avgCorr: 0.0,
      memoryMode: 'ar1',
      revealed: true,
      treasuryMode: false,
    });
    expect(solvedAr1.isSolved).toBe(true);

    // Low N = 10 unrevealed or revealed without manufacturing high-N trap fails
    const lowNFail = evaluateLesson06Challenge({
      numTrials: 10,
      backtestYears: 2,
      avgCorr: 0.0,
      memoryMode: 'random_walk',
      revealed: true,
      treasuryMode: false,
    });
    expect(lowNFail.isSolved).toBe(false);
  });

  it('L07: default pure_noise K=20 fails; clean peekK<=3 + dominant_alpha solves; all_good high-PBO fails', () => {
    const def = evaluateLesson07Challenge({
      regime: 'pure_noise',
      peekK: 20,
      numStrategies: 24,
      subsetsS: 8,
    });
    expect(def.isSolved).toBe(false);

    const solved = evaluateLesson07Challenge({
      regime: 'dominant_alpha',
      peekK: 1,
      numStrategies: 24,
      subsetsS: 8,
    });
    expect(solved.isSolved).toBe(true);

    const highPeekFail = evaluateLesson07Challenge({
      regime: 'dominant_alpha',
      peekK: 20,
      numStrategies: 24,
      subsetsS: 8,
    });
    expect(highPeekFail.isSolved).toBe(false);
  });

  it('L08: default 2.0x over-betting Kelly fails; Half-Kelly 0.5x solves; 1.0x Full Kelly drawdown/halving boundary fails', () => {
    const def = evaluateLesson08Challenge({
      selectedKellyMult: 2.0,
      winProbPct: 55,
      winPayoff: 1.0,
      alphaM: 1.0,
    });
    expect(def.isSolved).toBe(false);

    const solved = evaluateLesson08Challenge({
      selectedKellyMult: 0.5,
      winProbPct: 55,
      winPayoff: 1.0,
      alphaM: 1.0,
    });
    expect(solved.isSolved).toBe(true);

    const solvedQuarter = evaluateLesson08Challenge({
      selectedKellyMult: 0.25,
      winProbPct: 55,
      winPayoff: 1.0,
      alphaM: 1.0,
    });
    expect(solvedQuarter.isSolved).toBe(true);

    // Full Kelly 1.0x exceeds conservative range & drawdown/halving limit
    const fullKellyFail = evaluateLesson08Challenge({
      selectedKellyMult: 1.0,
      winProbPct: 55,
      winPayoff: 1.0,
      alphaM: 1.0,
    });
    expect(fullKellyFail.isSolved).toBe(false);
  });

  it('L09: default fake-diversification (K=2, rho=0.80) fails; K=4, rho=0 solves; K=4, rho=0.80 fails', () => {
    const def = evaluateLesson09Challenge({
      numStrategies: 2,
      pairwiseCorr: 0.8,
      singleSharpe: 0.7,
    });
    expect(def.isSolved).toBe(false);

    const solved = evaluateLesson09Challenge({
      numStrategies: 4,
      pairwiseCorr: 0.0,
      singleSharpe: 0.7,
    });
    expect(solved.isSolved).toBe(true);

    const fakeDivFail = evaluateLesson09Challenge({
      numStrategies: 4,
      pairwiseCorr: 0.8,
      singleSharpe: 0.7,
    });
    expect(fakeDivFail.isSolved).toBe(false);
  });

  it('L10: default naked + earlyDisconnect fails; enabling Hard Cap + Reduce-Only Stop solves; local-only fails', () => {
    const def = evaluateLesson10Challenge({
      scenario: 'black_thursday_50',
      desiredLeverage: 15,
      hardCapOn: false,
      dailyKillOn: false,
      ddLadderOn: false,
      exchangeStopOn: false,
      earlyDisconnect: true,
    });
    expect(def.isSolved).toBe(false);

    // Local-only guardrails without Hard Cap & Exchange Reduce-Only Stop fail during disconnect
    const localOnlyFail = evaluateLesson10Challenge({
      scenario: 'black_thursday_50',
      desiredLeverage: 15,
      hardCapOn: false,
      dailyKillOn: true,
      ddLadderOn: true,
      exchangeStopOn: false,
      earlyDisconnect: true,
    });
    expect(localOnlyFail.isSolved).toBe(false);

    // Hard Cap alone without Reduce-Only stop fails during -50.5% crash
    const hcOnlyFail = evaluateLesson10Challenge({
      scenario: 'black_thursday_50',
      desiredLeverage: 15,
      hardCapOn: true,
      dailyKillOn: false,
      ddLadderOn: false,
      exchangeStopOn: false,
      earlyDisconnect: true,
    });
    expect(hcOnlyFail.isSolved).toBe(false);

    const solved = evaluateLesson10Challenge({
      scenario: 'black_thursday_50',
      desiredLeverage: 15,
      hardCapOn: true,
      dailyKillOn: true,
      ddLadderOn: true,
      exchangeStopOn: true,
      earlyDisconnect: true,
    });
    expect(solved.isSolved).toBe(true);
  });
});
