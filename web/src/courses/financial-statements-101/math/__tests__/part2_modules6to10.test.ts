import { describe, expect, it } from 'vitest';

import {
  DAMODARAN_2020_INDUSTRY_ROE,
  decomposeDupontRoe,
  DUPONT_INDUSTRY_PRESETS,
  evaluateL06Challenge,
  evaluateOperatingDupontWithShock,
  L06_DEFAULT_CHALLENGE_INPUT,
  simulateLeverageReversalCurve,
} from '../dupontRoe';
import {
  applyDcfErpShock,
  buildDcfSensitivityMatrix,
  computeAnnuityPv,
  computeDcfValuation,
  computeEffectiveAnnualRate,
  computeExactFisherRealRate,
  computePresentValue,
  computeWacc,
  evaluateL07Challenge,
  L07_DEFAULT_CHALLENGE_INPUT,
} from '../tvmDcf';
import {
  analyzeCapexEbitdaTrap,
  analyzeCyclicalPeTrap,
  computeJustifiedMultiples,
  computeTwoStageJustifiedPeg,
  evaluateCapitalStructureMultiples,
  evaluateL08Challenge,
  L08_DEFAULT_CHALLENGE_INPUT,
  MULTIPLE_TRAP_CANDIDATES,
  RYDER_TRUCKING_BENCHMARK,
} from '../relativeMultiples';
import {
  evaluateDamodaranTerminalExample,
  evaluateL09Challenge,
  evaluateTwoStageRoicMoat,
  generateRoicGrowthCurve,
  L09_DEFAULT_CHALLENGE_INPUT,
} from '../roicMoat';
import {
  BENEISH_COEFFICIENTS,
  BENEISH_MODEL_METADATA,
  BENEISH_THRESHOLD_MANIPULATION,
  BENEISH_THRESHOLD_STRICT,
  computeBeneishMScore,
  computeMScoreFromIndices,
  evaluateL10Challenge,
  FORENSIC_COMPANY_PRESETS,
  HISTORICAL_FORENSIC_CASES,
  L10_DEFAULT_CHALLENGE_INPUT,
} from '../fraudMScore';

describe('Module 6: DuPont ROE & Leverage Reversal (dupontRoe.ts)', () => {
  it('reproduces Clear Lake 26.4% ROE and exact 3-factor & 5-factor DuPont identities', () => {
    const clearLake = DUPONT_INDUSTRY_PRESETS.find((p) => p.id === 'clear-lake')!;
    const res = decomposeDupontRoe(clearLake.inputs);

    expect(res.valid).toBe(true);
    expect(res.roeDirect).toBeCloseTo(0.26415, 4);
    expect(res.roe3Factor!).toBeCloseTo(res.roeDirect!, 9);
    expect(res.roe5Factor!).toBeCloseTo(res.roe3Factor!, 9);
    expect(res.roeLeverageIdentity!).toBeCloseTo(res.roeDirect!, 9);
    expect(DAMODARAN_2020_INDUSTRY_ROE.length).toBeGreaterThanOrEqual(7);
  });

  it('enforces consistent tax-basis leverage direction: boosts ROE iff ROA_pretax > Kd_pretax', () => {
    // Accretive regime: ROA_pretax = 12% > Kd_pretax = 6%
    const accretiveCurve = simulateLeverageReversalCurve({
      totalAssets: 1000,
      roaPretax: 0.12,
      kdPretax: 0.06,
      taxRate: 0.25,
    });
    for (let i = 1; i < accretiveCurve.length; i++) {
      expect(accretiveCurve[i].leverageAccretive).toBe(true);
      expect(accretiveCurve[i].roe).toBeGreaterThan(accretiveCurve[i - 1].roe);
    }

    // Destructive regime: ROA_pretax = 4% < Kd_pretax = 7%
    const destructiveCurve = simulateLeverageReversalCurve({
      totalAssets: 1000,
      roaPretax: 0.04,
      kdPretax: 0.07,
      taxRate: 0.25,
    });
    for (let i = 1; i < destructiveCurve.length; i++) {
      expect(destructiveCurve[i].leverageAccretive).toBe(false);
      expect(destructiveCurve[i].roe).toBeLessThan(destructiveCurve[i - 1].roe);
    }
  });

  it('demonstrates Lehman 31x leverage equity wipeout under modest EBIT drop and guards zero equity', () => {
    const lehman = DUPONT_INDUSTRY_PRESETS.find((p) => p.id === 'lehman-leverage')!;
    const base = decomposeDupontRoe(lehman.inputs);
    expect(base.equityMultiplier).toBeCloseTo(31, 6);
    expect(base.roeDirect!).toBeGreaterThan(0.18);

    const shocked = evaluateOperatingDupontWithShock(
      {
        sales: 600,
        ebitMargin: 165 / 600,
        assetTurnover: 600 / 3100,
        debtToEquity: 30,
        kdPretax: 140 / 3000,
        taxRate: 0.25,
      },
      -0.6,
    );
    expect(shocked.stressed.roeDirect!).toBeLessThan(-0.3);

    const invalid = decomposeDupontRoe({ ...lehman.inputs, equity: 0 });
    expect(invalid.valid).toBe(false);
    expect(invalid.roe3Factor).toBeNull();

    // Zero-debt edge case: leverageAccretive must be null (not false / destructive)
    const zeroDebt = evaluateOperatingDupontWithShock({
      sales: 1000,
      ebitMargin: 0.2,
      assetTurnover: 1.5,
      debtToEquity: 0,
      kdPretax: 0.06,
      taxRate: 0.25,
    });
    expect(zeroDebt.baseline.leverageAccretive).toBeNull();
    expect(zeroDebt.stressed.leverageAccretive).toBeNull();
  });

  it('evaluates L06 challenge: default fails, operating excellence solves, debt juicing fails', () => {
    const def = evaluateL06Challenge(L06_DEFAULT_CHALLENGE_INPUT);
    expect(def.isSolved).toBe(false);

    // Pure debt-juicing cheat: high D/E (> 1.2 => EM > 2.2x) must fail
    const debtCheat = evaluateL06Challenge({
      ebitMargin: 0.14,
      assetTurnover: 1.5,
      debtToEquity: 2.0,
      kdPretax: 0.06,
      taxRate: 0.25,
    });
    expect(debtCheat.isSolved).toBe(false);

    // Genuine operational strength with disciplined leverage
    const solved = evaluateL06Challenge({
      ebitMargin: 0.16,
      assetTurnover: 1.35,
      debtToEquity: 0.8, // EM = 1.8x <= 2.2x
      kdPretax: 0.05,
      taxRate: 0.25,
    });
    expect(solved.isSolved).toBe(true);
    expect(solved.baselineRoe).toBeGreaterThanOrEqual(0.18);
    expect(solved.stressedRoe).toBeGreaterThanOrEqual(0.10);
  });
});

describe('Module 7: TVM, WACC & 10-Year Endogenous DCF (tvmDcf.ts)', () => {
  it('computes exact EAR, Exact Fisher real rate, and WACC with bottom-up beta', () => {
    const ear = computeEffectiveAnnualRate(0.18, 12);
    expect(ear).toBeCloseTo(0.195618, 5);

    const fisher = computeExactFisherRealRate(0.1, 0.05);
    expect(fisher.exact).toBeCloseTo(1.1 / 1.05 - 1, 9);
    expect(fisher.naive).toBeCloseTo(0.05, 9);

    expect(computePresentValue(110, 0.1, 1)).toBeCloseTo(100, 9);
    expect(computeAnnuityPv(100, 0.1, 1, 'end')).toBeCloseTo(100 / 1.1, 9);
    expect(computeAnnuityPv(100, 0.1, 1, 'begin')).toBeCloseTo(100, 9);

    const wacc = computeWacc({
      riskFreeRate: 0.04,
      unleveredBeta: 1.0,
      matureMarketErp: 0.05,
      kdPretax: 0.06,
      taxRate: 0.25,
      marketValueEquity: 800,
      marketValueDebt: 200,
    });
    expect(wacc.leveredBeta).toBeCloseTo(1.1875, 6);
    expect(wacc.wacc).toBeGreaterThan(0.07);
    expect(wacc.wacc).toBeLessThan(0.10);
  });

  it('endogenizes terminal reinvestment g / ROC_terminal and guards WACC <= g singularity', () => {
    const base = computeDcfValuation({
      baseRevenue: 1000,
      explicitGrowthRate: 0.1,
      ebitMargin: 0.15,
      taxRate: 0.25,
      roicExplicit: 0.18,
      roicTerminal: 0.12,
      wacc: 0.09,
      terminalGrowth: 0.03,
      riskFreeRate: 0.04,
      netDebt: 100,
      sharesOutstanding: 100,
    });
    expect(base.valid).toBe(true);
    expect(base.terminalReinvestmentRate).toBeCloseTo(0.03 / 0.12, 9);
    expect(base.growthExceedsRiskFreeWarning).toBe(false);
    expect(base.tvShare!).toBeGreaterThan(0);
    expect(base.tvShare!).toBeLessThan(1);

    // Singularity guard: WACC <= g_terminal
    const singularEqual = computeDcfValuation({
      baseRevenue: 1000,
      explicitGrowthRate: 0.1,
      ebitMargin: 0.15,
      taxRate: 0.25,
      roicExplicit: 0.18,
      roicTerminal: 0.12,
      wacc: 0.05,
      terminalGrowth: 0.05,
    });
    expect(singularEqual.valid).toBe(false);
    expect(singularEqual.enterpriseValue).toBeNull();
    expect(singularEqual.tvShare).toBeNull();

    const singularNear = computeDcfValuation({
      baseRevenue: 1000,
      explicitGrowthRate: 0.1,
      ebitMargin: 0.15,
      taxRate: 0.25,
      roicExplicit: 0.18,
      roicTerminal: 0.12,
      wacc: 0.051,
      terminalGrowth: 0.05,
    });
    expect(singularNear.valid).toBe(false);
    expect(singularNear.enterpriseValue).toBeNull();
  });

  it('preserves strict monotonicity in 2D (WACC x g) sensitivity matrix and models ERP shocks', () => {
    const baseInputs = {
      baseRevenue: 1000,
      explicitGrowthRate: 0.08,
      ebitMargin: 0.18,
      taxRate: 0.25,
      roicExplicit: 0.2,
      roicTerminal: 0.16,
      wacc: 0.085,
      terminalGrowth: 0.025,
      riskFreeRate: 0.04,
      netDebt: 150,
      sharesOutstanding: 100,
    };

    const matrix = buildDcfSensitivityMatrix(
      baseInputs,
      [0.075, 0.085, 0.095, 0.105],
      [0.015, 0.025, 0.035],
    );

    // Decreasing in WACC down each column
    for (let col = 0; col < matrix.growthValues.length; col++) {
      for (let row = 1; row < matrix.waccValues.length; row++) {
        expect(matrix.cells[row][col].enterpriseValue!).toBeLessThan(
          matrix.cells[row - 1][col].enterpriseValue!,
        );
      }
    }
    // Increasing in terminalGrowth across each row (since roicTerminal 16% > WACC)
    for (let row = 0; row < matrix.waccValues.length; row++) {
      for (let col = 1; col < matrix.growthValues.length; col++) {
        expect(matrix.cells[row][col].enterpriseValue!).toBeGreaterThan(
          matrix.cells[row][col - 1].enterpriseValue!,
        );
      }
    }

    const shock = applyDcfErpShock(baseInputs, {
      baseErp: 0.042,
      shockedErp: 0.0639,
      beta: 1.15,
      equityWeight: 0.9,
    });
    expect(shock.evPctChange!).toBeLessThan(-0.2);
    expect(shock.sharePricePctChange!).toBeLessThan(-0.2);
  });

  it('evaluates L07 challenge: default story-stock fails, disciplined DCF solves', () => {
    const def = evaluateL07Challenge(L07_DEFAULT_CHALLENGE_INPUT);
    expect(def.isSolved).toBe(false);
    expect(def.dcf.tvShare!).toBeGreaterThan(0.75);

    const solved = evaluateL07Challenge({
      ...L07_DEFAULT_CHALLENGE_INPUT,
      explicitGrowthRate: 0.08,
      wacc: 0.1,
      terminalGrowth: 0.025,
    });
    expect(solved.isSolved).toBe(true);
    expect(solved.dcf.tvShare!).toBeLessThanOrEqual(0.65);
    expect(solved.shockedEvRatio!).toBeGreaterThanOrEqual(0.75);
  });
});

describe('Module 8: Relative Valuation Multiples & Traps (relativeMultiples.ts)', () => {
  it('verifies Justified P/S === NetMargin * Justified P/E and guards Ke <= g', () => {
    const res = computeJustifiedMultiples({
      netMargin: 0.15,
      roe: 0.2,
      growthRate: 0.03,
      costOfEquity: 0.09,
      taxRate: 0.25,
      daToEbitda: 0.2,
      reinvestmentToEbitda: 0.25,
      wacc: 0.08,
    });
    expect(res.valid).toBe(true);
    expect(res.effectivePayoutRatio).toBeCloseTo(1 - 0.03 / 0.2, 9);
    expect(res.justifiedPs!).toBeCloseTo(0.15 * res.justifiedPe!, 9);
    expect(res.justifiedPb!).toBeCloseTo((0.2 - 0.03) / (0.09 - 0.03), 9);

    const invalid = computeJustifiedMultiples({
      netMargin: 0.15,
      roe: 0.2,
      growthRate: 0.09,
      costOfEquity: 0.09,
      taxRate: 0.25,
      daToEbitda: 0.2,
      reinvestmentToEbitda: 0.25,
      wacc: 0.08,
    });
    expect(invalid.valid).toBe(false);
    expect(invalid.justifiedPs).toBeNull();
  });

  it('reproduces Damodaran 2-stage PEG = 1.94 counterexample and MM EV/EBITDA debt invariance', () => {
    const peg = computeTwoStageJustifiedPeg({
      highGrowthRate: 0.15,
      highGrowthYears: 5,
      highGrowthPayout: 0.25,
      stableGrowthRate: 0.015,
      stablePayout: 0.925,
      costOfEquity: 0.065,
    });
    expect(peg.valid).toBe(true);
    expect(peg.justifiedPe!).toBeCloseTo(29.15, 2);
    expect(peg.justifiedPeg!).toBeCloseTo(1.94, 2);

    const unlevered = evaluateCapitalStructureMultiples({
      enterpriseValue: 1000,
      ebitda: 200,
      depreciation: 50,
      debt: 0,
      cash: 0,
      interestRate: 0.06,
      taxRate: 0,
    });
    const levered = evaluateCapitalStructureMultiples({
      enterpriseValue: 1000,
      ebitda: 200,
      depreciation: 50,
      debt: 500,
      cash: 0,
      interestRate: 0.06,
      taxRate: 0,
    });
    expect(unlevered.evToEbitda).toBeCloseTo(levered.evToEbitda, 12);
    expect(unlevered.peRatio).not.toBeCloseTo(levered.peRatio!, 2);
  });

  it('exposes cyclical peak-PE trap and Ryder CapEx-heavy EV/EBITDA trap', () => {
    const cyc = analyzeCyclicalPeTrap(48, 10, 2.5, 0.8);
    expect(cyc.peakPe).toBeCloseTo(4.8, 6);
    expect(cyc.normalizedPe).toBeCloseTo(19.2, 6);
    expect(cyc.isLowPePeakTrap).toBe(true);

    expect(RYDER_TRUCKING_BENCHMARK.reportedEvToEbitda).toBeCloseTo(2.81, 2);
    const ryderTrap = analyzeCapexEbitdaTrap(5220, 1800, 1440, 1350);
    expect(ryderTrap.evToEbitda).toBeCloseTo(2.9, 2);
    expect(ryderTrap.evToEbitdaMinusCapex!).toBeCloseTo(11.6, 2);
  });

  it('evaluates L08 challenge: default fails, proper screening & pick solves', () => {
    expect(MULTIPLE_TRAP_CANDIDATES.length).toBe(4);
    const def = evaluateL08Challenge(L08_DEFAULT_CHALLENGE_INPUT);
    expect(def.isSolved).toBe(false);

    // Picking quality-compounder without turning on lenses must fail
    const noLens = evaluateL08Challenge({
      useNormalizedBasis: false,
      deductMaintCapex: true,
      selectedCandidateId: 'quality-compounder',
      flaggedTrapIds: ['cyclical-peak', 'marginless-ps'],
    });
    expect(noLens.isSolved).toBe(false);

    const solved = evaluateL08Challenge({
      useNormalizedBasis: true,
      deductMaintCapex: true,
      selectedCandidateId: 'quality-compounder',
      flaggedTrapIds: ['cyclical-peak', 'marginless-ps', 'capex-heavy-ryder'],
    });
    expect(solved.isSolved).toBe(true);
  });
});

describe('Module 9: Two-Stage ROIC vs WACC Value Driver Model (roicMoat.ts)', () => {
  it('handles Stage-1 g > WACC cleanly, enforces EVA conservation, and keeps ROIC === WACC invariant to g', () => {
    const neutral0 = evaluateTwoStageRoicMoat({
      initialInvestedCapital: 1000,
      roicStage1: 0.1,
      growthStage1: 0.0,
      stage1Years: 5,
      roicTerminal: 0.1,
      growthTerminal: 0.025,
      wacc: 0.1,
    });
    const neutralFast = evaluateTwoStageRoicMoat({
      initialInvestedCapital: 1000,
      roicStage1: 0.1,
      growthStage1: 0.18, // strictly > WACC!
      stage1Years: 5,
      roicTerminal: 0.1,
      growthTerminal: 0.025,
      wacc: 0.1,
    });

    expect(neutral0.valid).toBe(true);
    expect(neutralFast.valid).toBe(true);
    expect(neutral0.enterpriseValue!).toBeCloseTo(1000, 9);
    expect(neutralFast.enterpriseValue!).toBeCloseTo(1000, 9);
    expect(neutralFast.enterpriseValueFromEva!).toBeCloseTo(neutralFast.enterpriseValue!, 9);
  });

  it('proves ROIC < WACC high growth destroys value ($1000 -> $714 benchmark & two-stage destruction)', () => {
    const benchmark10 = evaluateDamodaranTerminalExample(100, 0.1, 0.03, 0.1);
    const benchmark6 = evaluateDamodaranTerminalExample(100, 0.1, 0.03, 0.06);
    expect(benchmark10.terminalValue).toBeCloseTo(1000, 6);
    expect(benchmark6.terminalValue).toBeCloseTo(714.2857, 3);

    const lowRoicSlow = evaluateTwoStageRoicMoat({
      initialInvestedCapital: 1000,
      roicStage1: 0.06,
      growthStage1: 0.0,
      stage1Years: 5,
      roicTerminal: 0.06,
      growthTerminal: 0.025,
      wacc: 0.1,
    });
    const lowRoicFast = evaluateTwoStageRoicMoat({
      initialInvestedCapital: 1000,
      roicStage1: 0.06,
      growthStage1: 0.12, // g1 > WACC destroying value!
      stage1Years: 5,
      roicTerminal: 0.06,
      growthTerminal: 0.025,
      wacc: 0.1,
    });

    expect(lowRoicFast.valid).toBe(true);
    expect(lowRoicFast.evToIc!).toBeLessThan(1.0);
    expect(lowRoicFast.evToIc!).toBeLessThan(lowRoicSlow.evToIc!);
    expect(lowRoicFast.enterpriseValueFromEva!).toBeCloseTo(lowRoicFast.enterpriseValue!, 9);

    const curve = generateRoicGrowthCurve(0.1, 5, 0.025);
    expect(curve[curve.length - 1].evToIcDestroying!).toBeLessThan(curve[0].evToIcDestroying!);
    expect(curve[curve.length - 1].evToIcNeutral!).toBeCloseTo(1.0, 9);
    expect(curve[curve.length - 1].evToIcCreating!).toBeGreaterThan(curve[0].evToIcCreating!);
  });

  it('guards Stage-2 terminal singularity and evaluates L09 challenge', () => {
    const singular = evaluateTwoStageRoicMoat({
      ...L09_DEFAULT_CHALLENGE_INPUT,
      growthTerminal: 0.1,
    });
    expect(singular.valid).toBe(false);
    expect(singular.enterpriseValue).toBeNull();

    const def = evaluateL09Challenge(L09_DEFAULT_CHALLENGE_INPUT);
    expect(def.isSolved).toBe(false);
    expect(def.model.evToIc!).toBeLessThan(1.0);

    // Simply cutting growth without fixing ROIC < WACC still destroys value (< 1.35x)
    const cutGrowthOnly = evaluateL09Challenge({
      ...L09_DEFAULT_CHALLENGE_INPUT,
      growthStage1: 0,
    });
    expect(cutGrowthOnly.isSolved).toBe(false);

    // Raising ROIC above WACC + 3% builds positive EVA and EV/IC >= 1.35x
    const solved = evaluateL09Challenge({
      ...L09_DEFAULT_CHALLENGE_INPUT,
      roicStage1: 0.15,
      roicTerminal: 0.14,
      growthStage1: 0.1,
      growthTerminal: 0.03,
    });
    expect(solved.isSolved).toBe(true);
    expect(solved.model.evToIc!).toBeGreaterThanOrEqual(1.35);
    expect(solved.model.totalPvEva!).toBeGreaterThan(0);
  });
});

describe('Module 10: Beneish 8-Variable M-Score & Forensic Dossiers (fraudMScore.ts)', () => {
  it('matches exact Beneish (1999) Probit coefficients and declares external source status honestly', () => {
    expect(BENEISH_THRESHOLD_STRICT).toBe(-2.22);
    expect(BENEISH_THRESHOLD_MANIPULATION).toBe(-1.78);
    expect(BENEISH_MODEL_METADATA.epistemicTag).toContain('原论文未落盘精读');

    const indices = {
      dsri: 1.5,
      gmi: 1.2,
      aqi: 1.3,
      sgi: 1.4,
      depi: 1.1,
      sgai: 0.9,
      lvgi: 1.1,
      tata: 0.1,
    };
    const manual =
      BENEISH_COEFFICIENTS.intercept +
      0.92 * 1.5 +
      0.528 * 1.2 +
      0.404 * 1.3 +
      0.892 * 1.4 +
      0.115 * 1.1 -
      0.172 * 0.9 +
      4.679 * 0.1 -
      0.327 * 1.1;
    const res = computeMScoreFromIndices(indices);
    expect(res.mScore).toBeCloseTo(manual, 10);
    expect(res.exceedsManipulationCutoff).toBe(true);
    expect(res.riskBand).toBe('high-manipulation-risk');
  });

  it('guards zero prior-year denominators safely without NaN/Infinity', () => {
    const res = computeBeneishMScore({
      salesCurr: 500,
      salesPrev: 0,
      receivablesCurr: 100,
      receivablesPrev: 0,
      cogsCurr: 300,
      cogsPrev: 0,
      currentAssetsCurr: 200,
      currentAssetsPrev: 0,
      ppeCurr: 200,
      ppePrev: 0,
      totalAssetsCurr: 400,
      totalAssetsPrev: 0,
      depreciationCurr: 20,
      depreciationPrev: 0,
      sgaCurr: 50,
      sgaPrev: 0,
      ltDebtCurr: 100,
      ltDebtPrev: 0,
      currentLiabilitiesCurr: 50,
      currentLiabilitiesPrev: 0,
      incomeFromContinuingOpsCurr: 40,
      cfoCurr: 30,
    });
    expect(Number.isFinite(res.mScore)).toBe(true);
    expect(res.guardWarnings.length).toBeGreaterThan(0);
  });

  it('separates Alpha (manipulator), Beta (CapEx-distorted), Gamma (clean), and Enron vs Luckin blind spot', () => {
    const alpha = FORENSIC_COMPANY_PRESETS.find((p) => p.id === 'company-alpha')!;
    const beta = FORENSIC_COMPANY_PRESETS.find((p) => p.id === 'company-beta')!;
    const gamma = FORENSIC_COMPANY_PRESETS.find((p) => p.id === 'company-gamma')!;

    expect(alpha.mScoreResult.mScore).toBeGreaterThan(-1.78);
    expect(alpha.mScoreResult.riskBand).toBe('high-manipulation-risk');

    expect(beta.mScoreResult.mScore).toBeGreaterThan(-2.22);
    expect(beta.fcfCurr).toBeLessThan(-200);

    expect(gamma.mScoreResult.mScore).toBeLessThan(-2.22);
    expect(gamma.mScoreResult.riskBand).toBe('low-risk');
    expect(gamma.fcfCurr).toBeGreaterThan(0);

    const enron = HISTORICAL_FORENSIC_CASES.find((c) => c.id === 'enron-2000')!;
    const luckin = HISTORICAL_FORENSIC_CASES.find((c) => c.id === 'luckin-2020-blindspot')!;
    expect(enron.mScoreWorkedExample.exceedsManipulationCutoff).toBe(true);
    expect(luckin.mScoreWorkedExample.exceedsStrictWatch).toBe(false);
  });

  it('evaluates L10 challenge: default fails, accurate audit + calibrated cutoff + triggered probe solves', () => {
    const def = evaluateL10Challenge(L10_DEFAULT_CHALLENGE_INPUT);
    expect(def.isSolved).toBe(false);

    // Out-of-band threshold (-2.60) that falsely flags Gamma fails
    const tooStrict = evaluateL10Challenge({
      classifications: {
        alpha: 'accrual-manipulator',
        beta: 'capex-distorted',
        gamma: 'clean-growth',
      },
      alertThreshold: -2.6,
      probeIndices: {
        dsri: 1.65,
        gmi: 1.2,
        aqi: 1.3,
        sgi: 1.28,
        depi: 1.1,
        sgai: 0.95,
        lvgi: 1.1,
        tata: 0.12,
      },
    });
    expect(tooStrict.isSolved).toBe(false);

    const solved = evaluateL10Challenge({
      classifications: {
        alpha: 'accrual-manipulator',
        beta: 'capex-distorted',
        gamma: 'clean-growth',
      },
      alertThreshold: -1.78,
      probeIndices: {
        dsri: 1.65,
        gmi: 1.2,
        aqi: 1.3,
        sgi: 1.28,
        depi: 1.1,
        sgai: 0.95,
        lvgi: 1.1,
        tata: 0.12,
      },
    });
    expect(solved.isSolved).toBe(true);
    expect(solved.alphaCaughtByThreshold).toBe(true);
    expect(solved.gammaZeroFalsePositive).toBe(true);
  });
});
