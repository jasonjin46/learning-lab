import { describe, expect, it } from 'vitest';
import {
  evaluateL01Challenge,
  evaluateL02Challenge,
  evaluateL03Challenge,
  evaluateL04Challenge,
  evaluateL05Challenge,
  evaluateL06Challenge,
  evaluateL07Challenge,
  evaluateL08Challenge,
  evaluateL09Challenge,
  evaluateL10Challenge,
} from '../challenges';
import { evaluateSvbRescuePortfolio, SVB_2022Q4_BASELINE } from '../bondDurationSvb';
import { MACRO_QUADRANT_PRESETS } from '../macroQuadrants';

const SIM01_INITIAL_BS = {
  reserves: 15,
  loans: 75,
  bonds: 10,
  deposits: 85,
  nonDepositLiab: 5,
  equity: 10,
};

describe('money-rates-macro V2 Guided Challenges (L01-L10)', () => {
  it('L01: default Sim01 state is unsolved; prudent loan + interbank transfer solves it; collective cheat or reserve deficit fails', () => {
    const def = evaluateL01Challenge({
      initialBalanceSheet: SIM01_INITIAL_BS,
      loanAmount: 20,
      interbankTransferRatio: 0,
      refluxRatio: 0,
      collectiveExpansion: false,
      qeAmount: 0,
    });
    expect(def.isSolved).toBe(false);

    const solved = evaluateL01Challenge({
      initialBalanceSheet: SIM01_INITIAL_BS,
      loanAmount: 30,
      interbankTransferRatio: 0.3,
      refluxRatio: 0,
      collectiveExpansion: false,
      qeAmount: 0,
    });
    expect(solved.isSolved).toBe(true);

    // Boundary failure: turning on collectiveExpansion cheat fails
    const cheat = evaluateL01Challenge({
      initialBalanceSheet: SIM01_INITIAL_BS,
      loanAmount: 30,
      interbankTransferRatio: 0.3,
      refluxRatio: 0,
      collectiveExpansion: true,
      qeAmount: 0,
    });
    expect(cheat.isSolved).toBe(false);

    // Boundary failure: aggressive loan + 80% drain collapses reserves below 5.0
    const drainFail = evaluateL01Challenge({
      initialBalanceSheet: SIM01_INITIAL_BS,
      loanAmount: 30,
      interbankTransferRatio: 0.8,
      refluxRatio: 0,
      collectiveExpansion: false,
      qeAmount: 0,
    });
    expect(drainFail.isSolved).toBe(false);
  });

  it('L02: default Sim02 state is unsolved; 30Y compounding with after-tax real return >= 2.35% doubles purchasing power', () => {
    const def = evaluateL02Challenge({
      initialAmount: 100000,
      annualInflation: 0.03,
      nominalInterestRate: 0.035,
      taxRate: 0.2,
      years: 30,
    });
    expect(def.isSolved).toBe(false);

    const solved = evaluateL02Challenge({
      initialAmount: 100000,
      annualInflation: 0.02,
      nominalInterestRate: 0.06,
      taxRate: 0.2,
      years: 30,
    });
    expect(solved.isSolved).toBe(true);

    // Boundary failure: zero inflation tries to bypass friction
    const zeroInfl = evaluateL02Challenge({
      initialAmount: 100000,
      annualInflation: 0,
      nominalInterestRate: 0.06,
      taxRate: 0.2,
      years: 30,
    });
    expect(zeroInfl.isSolved).toBe(false);
  });

  it('L03: default Sim03 state is unsolved; +30% earnings boost offsets +300bps hike without Gordon singularity', () => {
    const def = evaluateL03Challenge({
      baseRf: 0.02,
      shockedRf: 0.05,
      cashFlowBoostPct: 0,
      gordonG: 0.03,
      gordonErp: 0.04,
    });
    expect(def.isSolved).toBe(false);

    const solved = evaluateL03Challenge({
      baseRf: 0.02,
      shockedRf: 0.05,
      cashFlowBoostPct: 0.3,
      gordonG: 0.03,
      gordonErp: 0.04,
    });
    expect(solved.isSolved).toBe(true);

    // Boundary failure: +25% boost leaves 10Y backloaded growth negative
    const insufficientBoost = evaluateL03Challenge({
      baseRf: 0.02,
      shockedRf: 0.05,
      cashFlowBoostPct: 0.25,
      gordonG: 0.03,
      gordonErp: 0.04,
    });
    expect(insufficientBoost.isSolved).toBe(false);

    // Boundary failure: Gordon singularity triggered
    const singularity = evaluateL03Challenge({
      baseRf: 0.02,
      shockedRf: 0.05,
      cashFlowBoostPct: 0.35,
      gordonG: 0.065,
      gordonErp: 0.04,
    });
    expect(singularity.isSolved).toBe(false);
  });

  it('L04: default Sim04 5.4% corridor is unsolved; tight neutral corridor [2.75%, 3.25%] in ample reserves solves it', () => {
    const def = evaluateL04Challenge({
      iorbPct: 5.4,
      onRrpPct: 5.3,
      discountPct: 5.5,
      supplyRatio: 1.7,
      qeDeltaB: 0,
      tgaDeltaB: 0,
      currencyDeltaB: 0,
    });
    expect(def.isSolved).toBe(false);

    const solved = evaluateL04Challenge({
      iorbPct: 3.05,
      onRrpPct: 2.95,
      discountPct: 3.25,
      supplyRatio: 1.7,
      qeDeltaB: 0,
      tgaDeltaB: 0,
      currencyDeltaB: 0,
    });
    expect(solved.isSolved).toBe(true);

    // Boundary failure: scarce reserves push EFFR above corridor floor and break ample regime
    const scarceFail = evaluateL04Challenge({
      iorbPct: 3.05,
      onRrpPct: 2.95,
      discountPct: 3.45,
      supplyRatio: 0.45,
      qeDeltaB: 0,
      tgaDeltaB: 0,
      currencyDeltaB: 0,
    });
    expect(scarceFail.isSolved).toBe(false);

    // Boundary failure: deep QT drains Box 3.5 reserves below $1,500B threshold
    const qtDrainFail = evaluateL04Challenge({
      iorbPct: 3.05,
      onRrpPct: 2.95,
      discountPct: 3.25,
      supplyRatio: 1.7,
      qeDeltaB: -1500,
      tgaDeltaB: 0,
      currencyDeltaB: 0,
    });
    expect(qtDrainFail.isSolved).toBe(false);
  });

  it('L05: default SVB baseline is unsolved; shortening duration & boosting cash buffer rescues SVB under +400bps + run', () => {
    const baselineBuffer =
      SVB_2022Q4_BASELINE.cashAndEquivalentsB + SVB_2022Q4_BASELINE.afsFairValueB;

    const def = evaluateL05Challenge({
      rateShockBps: 300,
      depositOutflowBillions: 0,
      portfolioDurationYears: SVB_2022Q4_BASELINE.htmDurationYears,
      liquidBufferBillions: baselineBuffer,
    });
    expect(def.isSolved).toBe(false);

    // Unhedged SVB under +400bps and $50B run collapses both CET1 and liquidity
    const unrescued = evaluateSvbRescuePortfolio({
      rateShockBps: 400,
      depositOutflowBillions: 50,
      portfolioDurationYears: 6.2,
      liquidBufferBillions: baselineBuffer,
    });
    expect(unrescued.liquiditySurvived).toBe(false);
    expect(unrescued.cet1AboveMinimum).toBe(false);
    expect(unrescued.postShockCet1Billions).toBeLessThan(0);

    // Rescued portfolio: shorten duration to 1.2Y and boost liquid buffer to $60B
    const solved = evaluateL05Challenge({
      rateShockBps: 400,
      depositOutflowBillions: 50,
      portfolioDurationYears: 1.2,
      liquidBufferBillions: 60,
    });
    expect(solved.isSolved).toBe(true);
    expect(solved.rescue.postShockCet1Ratio).toBeGreaterThanOrEqual(0.07);
    expect(solved.rescue.postRunLiquidSurplusBillions).toBeGreaterThanOrEqual(0);

    // Boundary failure: buffer covers $50B outflow, but 4.5Y duration still breaks CET1 < 7%
    const durationTooHigh = evaluateL05Challenge({
      rateShockBps: 400,
      depositOutflowBillions: 50,
      portfolioDurationYears: 4.5,
      liquidBufferBillions: 60,
    });
    expect(durationTooHigh.isSolved).toBe(false);
  });

  it('L06: default moderate -0.50% inversion is unsolved; deep inversion >= 60% Probit alert with compressed TP solves it', () => {
    const def = evaluateL06Challenge({
      shortRate3m: 5.0,
      expectedPathShift: -0.8,
      termPremium: 0.3,
    });
    expect(def.isSolved).toBe(false);

    const solved = evaluateL06Challenge({
      shortRate3m: 4.85,
      expectedPathShift: -1.45,
      termPremium: 0.15,
    });
    expect(solved.isSolved).toBe(true);

    // Boundary failure: -0.82% hits ~50% but below 60% strong alert threshold
    const borderline = evaluateL06Challenge({
      shortRate3m: 5.0,
      expectedPathShift: -0.82,
      termPremium: 0.0,
    });
    expect(borderline.isSolved).toBe(false);
  });

  it('L07: default deflationary debt trap is unsolved; positive nominal income + moderate debt reduction achieves beautiful deleveraging', () => {
    const def = evaluateL07Challenge({
      boomDebtGrowth: 0.15,
      boomIncomeGrowth: 0.04,
      shockedRate: 0.07,
      hardDebtGrowth: -0.05,
      hardIncomeGrowth: -0.05,
      softIncomeGrowth: 0.06,
    });
    expect(def.isSolved).toBe(false);

    const solved = evaluateL07Challenge({
      boomDebtGrowth: 0.15,
      boomIncomeGrowth: 0.04,
      shockedRate: 0.05,
      hardDebtGrowth: -0.03,
      hardIncomeGrowth: 0.03,
      softIncomeGrowth: 0.06,
    });
    expect(solved.isSolved).toBe(true);

    // Boundary failure: deflationary income contraction (-5%) keeps trap alive
    const trap = evaluateL07Challenge({
      boomDebtGrowth: 0.15,
      boomIncomeGrowth: 0.04,
      shockedRate: 0.05,
      hardDebtGrowth: -0.06,
      hardIncomeGrowth: -0.06,
      softIncomeGrowth: 0.06,
    });
    expect(trap.isSolved).toBe(false);
  });

  it('L08: default r>g snowball is unsolved; r < g convergence cutting d10 by >= 10pp solves it', () => {
    const def = evaluateL08Challenge({
      d0: 1.0,
      realRate: 0.05,
      realGrowth: 0.02,
      primaryDeficit: 0.0,
    });
    expect(def.isSolved).toBe(false);

    const solved = evaluateL08Challenge({
      d0: 1.0,
      realRate: 0.01,
      realGrowth: 0.04,
      primaryDeficit: 0.01,
    });
    expect(solved.isSolved).toBe(true);

    // Boundary failure: knife-edge r === g with pb = 0 leaves d10 unchanged
    const knifeEdge = evaluateL08Challenge({
      d0: 1.0,
      realRate: 0.03,
      realGrowth: 0.03,
      primaryDeficit: 0.0,
    });
    expect(knifeEdge.isSolved).toBe(false);
  });

  it('L09: default Fig 16.9 unhedged bank fails; cutting unhedged USD debt share <= 50% survives FX shock', () => {
    const def = evaluateL09Challenge({
      fedRate: 0.05,
      emRate: 0.08,
      expectedFx: 40,
      shockedFx: 50,
      defaultRate: 0,
      equityBuffer: 0.12,
      unhedgedUsdShare: 1.0,
    });
    expect(def.isSolved).toBe(false);

    const solved = evaluateL09Challenge({
      fedRate: 0.05,
      emRate: 0.08,
      expectedFx: 40,
      shockedFx: 50,
      defaultRate: 0,
      equityBuffer: 0.12,
      unhedgedUsdShare: 0.35,
    });
    expect(solved.isSolved).toBe(true);
    expect(solved.effectivePostShockEquityUsd).toBeGreaterThanOrEqual(0.04);

    // Boundary failure: 80% unhedged under 40->50 loses $0.16M > $0.12M equity
    const wiped = evaluateL09Challenge({
      fedRate: 0.05,
      emRate: 0.08,
      expectedFx: 40,
      shockedFx: 50,
      defaultRate: 0,
      equityBuffer: 0.12,
      unhedgedUsdShare: 0.8,
    });
    expect(wiped.isSolved).toBe(false);
  });

  it('L10: default Q1 60/40 is unsolved; T-bill liquidity + moderate inflation-hedge survives Q3 stagflation with >= +1% real return', () => {
    const def = evaluateL10Challenge({
      shock: 'Q1',
      weights: {
        equity: 60,
        bond10y: 40,
        tbill: 0,
        commodities: 0,
        cash: 0,
        cryptoIllustrative: 0,
      },
    });
    expect(def.isSolved).toBe(false);

    const solved = evaluateL10Challenge({
      shock: MACRO_QUADRANT_PRESETS.Q3,
      weights: {
        equity: 0,
        bond10y: 0,
        tbill: 65,
        commodities: 35,
        cash: 0,
        cryptoIllustrative: 0,
      },
    });
    expect(solved.isSolved).toBe(true);

    // Boundary failure: 100% commodities concentration fails diversification guardrail
    const concentrated = evaluateL10Challenge({
      shock: 'Q3',
      weights: {
        equity: 0,
        bond10y: 0,
        tbill: 0,
        commodities: 100,
        cash: 0,
        cryptoIllustrative: 0,
      },
    });
    expect(concentrated.isSolved).toBe(false);

    // Boundary failure: traditional 60/40 in Q3 suffers severe double-kill loss
    const doubleKill = evaluateL10Challenge({
      shock: 'Q3',
      weights: {
        equity: 60,
        bond10y: 40,
        tbill: 0,
        commodities: 0,
        cash: 0,
        cryptoIllustrative: 0,
      },
    });
    expect(doubleKill.isSolved).toBe(false);
  });
});
