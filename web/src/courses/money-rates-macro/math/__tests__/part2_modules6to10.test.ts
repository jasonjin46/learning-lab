import { describe, expect, it } from 'vitest';
import {
  ESTRELLA_MISHKIN_TABLE,
  HISTORICAL_CURVE_PRESETS,
  buildProbitProbabilityCurve,
  buildStylizedYieldCurve,
  normalCdf,
  recessionProbability4Q,
} from '../yieldCurveProbit';
import {
  FED_STABILITY_VULNERABILITIES,
  computeDebtServiceRatio,
  simulateCreditCyclePath,
} from '../creditCycle';
import {
  estimateCrowdingOut,
  keynesianMultiplier,
  simulateDebtToGdp,
} from '../fiscalDebtDynamics';
import {
  buildUipRateSweep,
  checkSavingInvestmentIdentity,
  emCurrencyMismatchStress,
  solveInvestmentFromIdentity,
  uipSpotRate,
} from '../fxCapitalFlows';
import {
  MACRO_BASELINE,
  auditPersonalBalanceSheet,
  evaluateMacroPortfolio,
  simulateMacroQuadrantReturns,
} from '../macroQuadrants';

describe('Module 6: yieldCurveProbit (Estrella & Mishkin 1996 Probit)', () => {
  it('re-exports accurate standard normal CDF', () => {
    expect(normalCdf(0)).toBeCloseTo(0.5, 6);
    expect(normalCdf(1.959964)).toBeCloseTo(0.975, 5);
    expect(normalCdf(-1.959964)).toBeCloseTo(0.025, 5);
  });

  it('reproduces all 14 official [Doc06, p.2] Estrella & Mishkin Probit points within < 0.20 pp', () => {
    expect(ESTRELLA_MISHKIN_TABLE).toHaveLength(14);
    for (const row of ESTRELLA_MISHKIN_TABLE) {
      const predicted = recessionProbability4Q(row.spreadPp);
      const absErrPp = Math.abs(predicted * 100 - row.officialProbPct);
      expect(absErrPp, `spread ${row.spreadPp} pp (${row.label})`).toBeLessThan(0.2);
    }

    // Explicit Section 11.6 spot checks
    expect(recessionProbability4Q(2.74) * 100).toBeCloseTo(0.2, 2);
    expect(recessionProbability4Q(1.21) * 100).toBeCloseTo(5.03, 2);
    expect(recessionProbability4Q(0.76) * 100).toBeCloseTo(10.07, 2);
    expect(recessionProbability4Q(0.02) * 100).toBeCloseTo(24.89, 2);
    expect(recessionProbability4Q(0.0) * 100).toBeCloseTo(25.41, 2);
    expect(recessionProbability4Q(-0.82) * 100).toBeCloseTo(50.11, 2);
    expect(recessionProbability4Q(-2.18) * 100).toBeCloseTo(86.54, 2);
    expect(recessionProbability4Q(-2.4) * 100).toBeCloseTo(90.03, 2);
  });

  it('is strictly monotonically decreasing in spread and bounded in (0, 1)', () => {
    const spreads = [-4, -3, -2.4, -1.5, -0.5, 0, 0.5, 1.5, 2.74, 4, 8];
    for (let i = 0; i < spreads.length; i++) {
      const p = recessionProbability4Q(spreads[i]);
      expect(p).toBeGreaterThan(0);
      expect(p).toBeLessThan(1);
      if (i > 0) {
        expect(p).toBeLessThan(recessionProbability4Q(spreads[i - 1]));
      }
    }
    expect(() => recessionProbability4Q(Number.NaN)).toThrow(RangeError);
    expect(() => recessionProbability4Q(Number.POSITIVE_INFINITY)).toThrow(RangeError);
  });

  it('builds a 7-tenor stylized yield curve and matches all historical presets without fabricating 1966-67', () => {
    const curve = buildStylizedYieldCurve(5.0, -2.0, 0.8);
    expect(curve.points.map((pt) => pt.tenor)).toEqual(['3M', '6M', '1Y', '2Y', '5Y', '10Y', '30Y']);
    expect(curve.yield3mPp).toBeCloseTo(5.0, 8);
    expect(curve.yield10yPp).toBeCloseTo(3.8, 8);
    expect(curve.spread10y3m).toBeCloseTo(-1.2, 8);
    expect(curve.curveShape).toBe('inverted');
    expect(curve.signalLevel).toBe('high-alert');
    expect(curve.probabilityCurve[0].spreadPp).toBe(-3.0);
    expect(curve.probabilityCurve[curve.probabilityCurve.length - 1].spreadPp).toBe(3.5);

    // Shape classification checks
    expect(buildStylizedYieldCurve(4.0, 1.5, 1.24).curveShape).toBe('steep');
    expect(buildStylizedYieldCurve(4.0, 0.4, 0.6).curveShape).toBe('normal');
    expect(buildStylizedYieldCurve(4.0, -0.38, 0.4).curveShape).toBe('flat');

    // Preset verification & Iron Law 2 honesty check (no fabricated 1966-67 [Doc06] citation)
    expect(HISTORICAL_CURVE_PRESETS).toHaveLength(4);
    for (const preset of HISTORICAL_CURVE_PRESETS) {
      const res = buildStylizedYieldCurve(
        preset.shortRate3m,
        preset.expectedPathShift,
        preset.termPremium,
      );
      expect(res.spread10y3m).toBeCloseTo(preset.referenceSpreadPp, 4);
      const serialized = JSON.stringify(preset);
      expect(serialized).not.toContain('1966');
      expect(serialized).not.toContain('1967');
    }

    const probSweep = buildProbitProbabilityCurve(-3.0, 3.5, 0.5);
    expect(probSweep.length).toBeGreaterThan(10);
    for (let i = 1; i < probSweep.length; i++) {
      expect(probSweep[i].probability).toBeLessThan(probSweep[i - 1].probability);
    }
  });
});

describe('Module 7: creditCycle (DSR & Deleveraging Spiral)', () => {
  it('matches Section 11.7 Cases 7A, 7B, and 7C exactly', () => {
    // Case 7A start: D0=80, Y0=100, i=3%, amort=5%
    const start = computeDebtServiceRatio(80, 100, 0.03, 0.05);
    expect(start.debtToIncome).toBeCloseTo(0.8, 6);
    expect(start.dsr).toBeCloseTo(0.064, 6);
    expect(start.annualInterest).toBeCloseTo(2.4, 6);
    expect(start.annualAmort).toBeCloseTo(4.0, 6);
    expect(start.totalService).toBeCloseTo(6.4, 6);

    // Full cycle with default parameters reproduces Cases 7A, 7B, 7C
    const sim = simulateCreditCyclePath();

    // Case 7A year 5 boom (g_D=15%, g_Y=4%)
    const year5 = sim.boomPath[5];
    expect(year5.debt).toBeCloseTo(160.91, 2);
    expect(year5.income).toBeCloseTo(121.67, 2);
    expect(year5.debtToIncome * 100).toBeCloseTo(132.26, 2);
    expect(year5.dsr * 100).toBeCloseTo(10.58, 2);

    // Case 7B rate hike 3% -> 7%
    expect(sim.peakRateShock.afterRateHike.dsr * 100).toBeCloseTo(15.87, 2);
    expect(sim.peakRateShock.dsrJumpPp).toBeCloseTo(5.29, 2);

    // Case 7C Year 6 deflationary debt trap (-5% debt, -5% income => D/Y unchanged at 132.26%)
    const hardYear6 = sim.hardDeleveragingPath[6];
    expect(hardYear6.debt).toBeCloseTo(0.95 * year5.debt, 6);
    expect(hardYear6.income).toBeCloseTo(0.95 * year5.income, 6);
    expect(hardYear6.debtToIncome).toBeCloseTo(year5.debtToIncome, 10);
    expect(hardYear6.debtToIncome * 100).toBeCloseTo(132.26, 2);
    expect(hardYear6.broadMoneyDelta).toBeLessThan(0); // Repaying debt destroys broad money
    expect(sim.summary.isDeflationaryDebtTrap).toBe(true);
    expect(sim.summary.hardBroadMoneyDestroyed).toBeGreaterThan(0);

    // Soft deleveraging strictly lowers Debt/Income and DSR compared to hard deleveraging
    expect(sim.summary.softTerminalDti).toBeLessThan(sim.summary.peakDti);
    expect(sim.summary.softTerminalDti).toBeLessThan(sim.summary.hardTerminalDti);
    expect(sim.summary.softTerminalDsr).toBeLessThan(sim.summary.hardTerminalDsr);
    expect(FED_STABILITY_VULNERABILITIES).toHaveLength(4);
  });

  it('enforces domain guards and monotonicity', () => {
    const lowRate = computeDebtServiceRatio(120, 100, 0.03, 0.05);
    const highRate = computeDebtServiceRatio(120, 100, 0.08, 0.05);
    expect(highRate.dsr).toBeGreaterThan(lowRate.dsr);

    expect(() => computeDebtServiceRatio(-10, 100, 0.03)).toThrow(RangeError);
    expect(() => computeDebtServiceRatio(80, 0, 0.03)).toThrow(RangeError);
    expect(() => computeDebtServiceRatio(80, 100, -0.01)).toThrow(RangeError);
    expect(() => computeDebtServiceRatio(80, 100, 0.03, 1.5)).toThrow(RangeError);
  });
});

describe('Module 8: fiscalDebtDynamics (Multiplier, r vs g Debt & Crowding Out)', () => {
  it('matches Section 11.8 Case 8A under both OpenStax Appendix B conventions', () => {
    // Table B6 (pre-tax import base)
    const preTax = keynesianMultiplier(0.9, 0.3, 0.1, 'pre-tax', 30);
    expect(preTax.spendingSlope).toBeCloseTo(0.53, 6);
    expect(preTax.totalLeakageRate).toBeCloseTo(0.47, 6);
    expect(preTax.multiplier).toBeCloseTo(2.1277, 4);
    expect(preTax.requiredDeltaG(100)).toBeCloseTo(47.0, 2);
    expect(preTax.roundByRoundSeries).toHaveLength(30);
    expect(preTax.convergenceGap).toBeLessThan(1e-6);

    // Exercise B3 (after-tax import base: exact 16/7 = 2.2857, NOT typo 2.2837)
    const afterTax = keynesianMultiplier(0.85, 0.25, 0.1, 'after-tax', 30);
    expect(afterTax.spendingSlope).toBeCloseTo(0.5625, 6);
    expect(afterTax.multiplier).toBeCloseTo(16 / 7, 8);
    expect(afterTax.multiplier).toBeCloseTo(2.2857, 4);
    expect(afterTax.requiredDeltaG(300)).toBeCloseTo(131.25, 4);
    expect(afterTax.convergenceGap).toBeLessThan(1e-5);
  });

  it('guards against Keynesian multiplier divergence when 1 - b <= 0.05', () => {
    expect(() => keynesianMultiplier(0.96, 0.0, 0.0, 'pre-tax')).toThrow(RangeError);
    expect(() => keynesianMultiplier(1.0, 0.0, 0.0, 'pre-tax')).toThrow(RangeError);
    expect(() => keynesianMultiplier(0.95, 0.0, 0.0, 'pre-tax')).toThrow(RangeError);
  });

  it('matches Section 11.8 Case 8B across all four 10-year Debt-to-GDP regimes', () => {
    // 1. Post-war dividend (r=1%, g=4%, pb=+1% deficit) => d10 = 83.42%, pb* = +2.88%
    const postwar = simulateDebtToGdp(1.0, 0.01, 0.04, 0.01, 10);
    expect(postwar.terminalDebtToGdp * 100).toBeCloseTo(83.42, 2);
    expect(postwar.stabilizingPrimaryBalance * 100).toBeCloseTo(2.88, 2);
    expect(postwar.regime).toBe('converging');
    expect(postwar.isDebtRatioRising).toBe(false);
    expect(postwar.steadyStateDebtToGdp).not.toBeNull();
    expect(postwar.trajectory).toHaveLength(11);

    // 2. Knife-edge (r=3%, g=3%, pb=+3%) => d10 = 130.00%, pb* = 0.00%
    const knifeEdge = simulateDebtToGdp(1.0, 0.03, 0.03, 0.03, 10);
    expect(knifeEdge.terminalDebtToGdp * 100).toBeCloseTo(130.0, 2);
    expect(knifeEdge.stabilizingPrimaryBalance * 100).toBeCloseTo(0.0, 4);
    expect(knifeEdge.regime).toBe('knife-edge');
    expect(knifeEdge.steadyStateDebtToGdp).toBeNull();

    // 3. Snowball trap (r=5%, g=2%, pb=+3%) => d10 = 167.92%, pb* = -2.94%
    const snowball = simulateDebtToGdp(1.0, 0.05, 0.02, 0.03, 10);
    expect(snowball.terminalDebtToGdp * 100).toBeCloseTo(167.92, 2);
    expect(snowball.stabilizingPrimaryBalance * 100).toBeCloseTo(-2.94, 2);
    expect(snowball.regime).toBe('explosive');
    expect(snowball.rMinusG).toBeCloseTo(0.03, 8);

    // 4. Zero primary deficit snowball (r=5%, g=2%, pb=0%) => d10 = 133.63%
    const zeroPbSnowball = simulateDebtToGdp(1.0, 0.05, 0.02, 0.0, 10);
    expect(zeroPbSnowball.terminalDebtToGdp * 100).toBeCloseTo(133.63, 2);
    expect(zeroPbSnowball.isDebtRatioRising).toBe(true);

    // Singularity guard: 1 + g <= 0.1
    expect(() => simulateDebtToGdp(1.0, 0.03, -0.9, 0.02, 10)).toThrow(RangeError);
    expect(() => simulateDebtToGdp(1.0, 0.03, -0.95, 0.02, 10)).toThrow(RangeError);
  });

  it('estimates crowding out faithfully across full-employment, ZLB, and Ricardian extremes', () => {
    const fullEmp = estimateCrowdingOut(1.0, 'full-employment', 0.3);
    expect(fullEmp.privateSavingOffsetPctGdp).toBeCloseTo(0.3, 6);
    expect(fullEmp.netNationalSavingShockPctGdp).toBeCloseTo(-0.7, 6);
    expect(fullEmp.ratePressurePp.low).toBeCloseTo(0.5, 6);
    expect(fullEmp.ratePressurePp.mid).toBeCloseTo(0.75, 6);
    expect(fullEmp.ratePressurePp.high).toBeCloseTo(1.0, 6);

    const zlb = estimateCrowdingOut(1.0, 'recession-zlb', 0.3);
    expect(zlb.ratePressurePp.high).toBeLessThan(fullEmp.ratePressurePp.low);

    const pureRicardian = estimateCrowdingOut(3.0, 'full-employment', 1.0);
    expect(pureRicardian.netNationalSavingShockPctGdp).toBeCloseTo(0, 8);
    expect(pureRicardian.ratePressurePp.high).toBeCloseTo(0, 8);

    // Deficit reduction (consolidation) reverses pressure with ordered low <= mid <= high
    const consolidation = estimateCrowdingOut(-2.0, 'full-employment', 0.3);
    expect(consolidation.ratePressurePp.low).toBeLessThan(consolidation.ratePressurePp.high);
    expect(consolidation.ratePressurePp.high).toBeLessThan(0);
  });
});

describe('Module 9: fxCapitalFlows (Saving-Investment Identity, UIP & EM Mismatch)', () => {
  it('matches Section 11.9 Case 9A (OpenStax Ch.18 Q1 & Q2) with zero identity residual', () => {
    // OpenStax Ch.18 Q1: S=600, T-G=200, X-M=100 => I=700
    const q1 = solveInvestmentFromIdentity({
      privateSaving: 600,
      publicSurplus: 200,
      netExports: 100,
    });
    expect(q1.privateInvestment).toBeCloseTo(700, 8);
    expect(q1.foreignCapitalInflow).toBeCloseTo(-100, 8);
    expect(q1.identityResidual).toBeCloseTo(0, 12);
    expect(q1.tradeBalanceStatus).toBe('surplus');

    // OpenStax Ch.18 Q2: S=4000, I=5000, T-G=-1000 => M-X=2000 (NX=-2000)
    const q2 = checkSavingInvestmentIdentity({
      privateSaving: 4000,
      publicSurplus: -1000,
      privateInvestment: 5000,
    });
    expect(q2.netExports).toBeCloseTo(-2000, 8);
    expect(q2.tradeDeficit).toBeCloseTo(2000, 8);
    expect(q2.foreignCapitalInflow).toBeCloseTo(2000, 8);
    expect(q2.identityResidual).toBeCloseTo(0, 12);
    expect(q2.tradeBalanceStatus).toBe('deficit');
  });

  it('matches Section 11.9 Case 9B (UIP USD appreciation under Fed rate hikes)', () => {
    const r2 = uipSpotRate(20, 0.02, 0.08);
    const r5 = uipSpotRate(20, 0.05, 0.08);
    const r6 = uipSpotRate(20, 0.06, 0.08);

    expect(r2.spotRate).toBeCloseTo(18.8889, 4);
    expect(r5.spotRate).toBeCloseTo(19.4444, 4);
    expect(r6.spotRate).toBeCloseTo(19.6296, 4);
    // Explicitly verifies Erratum E-06 fix: Fed hike raises MXN/USD (USD appreciates)
    expect(r6.spotRate).toBeGreaterThan(r5.spotRate);
    expect(r5.spotRate).toBeGreaterThan(r2.spotRate);

    const sweep = buildUipRateSweep({
      expectedSpotForeignPerDom: 20,
      foreignRate: 0.08,
      minDomesticRate: 0.0,
      maxDomesticRate: 0.08,
      step: 0.01,
      baseDomesticRate: 0.02,
    });
    expect(sweep).toHaveLength(9);
    for (let i = 1; i < sweep.length; i++) {
      expect(sweep[i].spotRate).toBeGreaterThan(sweep[i - 1].spotRate);
    }

    expect(() => uipSpotRate(0, 0.05, 0.08)).toThrow(RangeError);
    expect(() => uipSpotRate(20, 0.05, -1.0)).toThrow(RangeError);
  });

  it('matches Section 11.9 Case 9C (OpenStax Fig. 16.9 Thai bank currency mismatch insolvency)', () => {
    // No depreciation, no default
    const base = emCurrencyMismatchStress(1.0, 40, 40, 0);
    expect(base.localLoans).toBeCloseTo(40, 6);
    expect(base.recoveredUsd).toBeCloseTo(1.0, 6);
    expect(base.netPnlUsd).toBeCloseTo(0.0, 6);
    expect(base.lossPct).toBeCloseTo(0.0, 6);
    expect(base.equityWipedOut).toBe(false);

    // 40 -> 50 THB/USD with 0% domestic credit default => -20% USD loss wipes out 12% equity
    const thai20 = emCurrencyMismatchStress(1.0, 40, 50, 0, 0.12);
    expect(thai20.recoveredUsd).toBeCloseTo(0.8, 6);
    expect(thai20.netPnlUsd).toBeCloseTo(-0.2, 6);
    expect(thai20.pnlPct).toBeCloseTo(-0.2, 6);
    expect(thai20.lossPct).toBeCloseTo(0.2, 6);
    expect(thai20.localDepreciationVsUsdPct).toBeCloseTo(0.2, 6);
    expect(thai20.usdAppreciationPct).toBeCloseTo(0.25, 6);
    expect(thai20.equityWipedOut).toBe(true);

    // Configurable larger equity buffer (25%) survives 20% FX loss
    const highEquity = emCurrencyMismatchStress(1.0, 40, 50, 0, 0.25);
    expect(highEquity.equityWipedOut).toBe(false);
    expect(highEquity.postShockEquityUsd).toBeCloseTo(0.05, 6);

    // 1997 extreme crisis: 40 -> 80 THB/USD (-50% Baht) + 12% default => recovered 0.44M, -56% loss
    const crisis97 = emCurrencyMismatchStress(1.0, 40, 80, 0.12);
    expect(crisis97.recoveredUsd).toBeCloseTo(0.44, 6);
    expect(crisis97.netPnlUsd).toBeCloseTo(-0.56, 6);
    expect(crisis97.lossPct).toBeCloseTo(0.56, 6);
    expect(crisis97.localDepreciationVsUsdPct).toBeCloseTo(0.5, 6);
    expect(crisis97.equityWipedOut).toBe(true);

    expect(() => emCurrencyMismatchStress(1.0, 40, 0, 0)).toThrow(RangeError);
    expect(() => emCurrencyMismatchStress(1.0, 40, 50, 1.2)).toThrow(RangeError);
  });
});

describe('Module 10: macroQuadrants (4-Quadrant Engine & Personal Balance-Sheet Audit)', () => {
  it('matches all 20 benchmark asset returns across Q1, Q2, Q3, Q4 within < 0.05 pp', () => {
    const benchmarks = [
      {
        id: 'Q1' as const,
        y1Pct: 2.26,
        cash: -0.99,
        tbill: 1.88,
        bond10y: 12.67,
        equity: 34.15,
        commodities: -1.0,
        doubleKill: false,
      },
      {
        id: 'Q2' as const,
        y1Pct: 6.08,
        cash: -3.85,
        tbill: 0.77,
        bond10y: -17.26,
        equity: 1.93,
        commodities: 9.5,
        doubleKill: false,
      },
      {
        id: 'Q3' as const,
        y1Pct: 7.36,
        cash: -4.76,
        tbill: 0.43,
        bond10y: -25.11,
        equity: -31.12,
        commodities: 6.75,
        doubleKill: true,
      },
      {
        id: 'Q4' as const,
        y1Pct: 1.0,
        cash: -0.5,
        tbill: 1.76,
        bond10y: 24.61,
        equity: -18.74,
        commodities: -9.0,
        doubleKill: false,
      },
    ];

    for (const b of benchmarks) {
      const sim = simulateMacroQuadrantReturns(b.id);
      expect(Math.abs(sim.macroState.y1 * 100 - b.y1Pct)).toBeLessThan(0.05);
      expect(Math.abs(sim.returns.cash * 100 - b.cash)).toBeLessThan(0.05);
      expect(Math.abs(sim.returns.tbill * 100 - b.tbill)).toBeLessThan(0.05);
      expect(Math.abs(sim.returns.bond10y * 100 - b.bond10y)).toBeLessThan(0.05);
      expect(Math.abs(sim.returns.equity * 100 - b.equity)).toBeLessThan(0.05);
      expect(Math.abs(sim.returns.commodities * 100 - b.commodities)).toBeLessThan(0.05);
      expect(sim.stockBondDoubleKill).toBe(b.doubleKill);
      expect(sim.epistemicNotices.framework).toBe('[学派争议/经验法则]');
      expect(sim.epistemicNotices.cryptoIllustrative).toBe('[学派争议/经验法则]');
    }
  });

  it('satisfies zero-shock steady-state equilibrium, Gordon guard, and portfolio evaluation', () => {
    const eq = simulateMacroQuadrantReturns({ dg: 0, dpi: 0, dr: 0, derp: 0 });
    expect(eq.returns.tbill).toBeCloseTo(MACRO_BASELINE.r0, 6);
    expect(eq.returns.bond10y).toBeCloseTo(MACRO_BASELINE.r0, 6);
    expect(eq.returns.equity).toBeCloseTo(MACRO_BASELINE.r0 + MACRO_BASELINE.erp0, 6);
    expect(eq.returns.commodities).toBeCloseTo(0, 8);

    // Extreme negative dr + derp triggers Gordon cap without Infinity/NaN
    const guarded = simulateMacroQuadrantReturns({ dg: 0.08, dpi: -0.01, dr: -0.03, derp: -0.04 });
    expect(guarded.macroState.gordonCapApplied).toBe(true);
    expect(Number.isFinite(guarded.returns.equity)).toBe(true);

    // 60/40 portfolio in Q3 stagflation suffers stock-bond double kill warning
    const q3 = simulateMacroQuadrantReturns('Q3');
    const port6040 = evaluateMacroPortfolio(q3, {
      cash: 0,
      tbill: 0,
      bond10y: 0.4,
      equity: 0.6,
      commodities: 0,
    });
    expect(port6040.stockBondDoubleKill).toBe(true);
    expect(port6040.stockBondCorrelationWarning).toBe(true);
    expect(port6040.weightedRealReturn).toBeCloseTo(
      0.4 * q3.returns.bond10y + 0.6 * q3.returns.equity,
      8,
    );
    expect(port6040.weightedRealReturn).toBeLessThan(-0.25);

    expect(() =>
      simulateMacroQuadrantReturns({ dg: 0, dpi: -0.95, dr: 0, derp: 0 }),
    ).toThrow(RangeError);
  });

  it('triggers high-risk alerts in auditPersonalBalanceSheet when emergencyMonths < 3 or stressed DSR > 40%', () => {
    // Resilient household
    const resilient = auditPersonalBalanceSheet({
      monthlyExpense: 5000,
      liquidCash: 40000, // 8 months
      monthlyIncome: 12000,
      monthlyDebtPayment: 2000, // 16.7% DSR
      variableRateDebtRatio: 0.2,
      uninsuredDepositRatio: 0.0,
      jobAssetCorrelation: 0.2,
    });
    expect(resilient.overallSeverity).toBe('low');
    expect(resilient.hasHighRiskAlert).toBe(false);
    expect(resilient.warnings).toHaveLength(0);
    expect(resilient.metrics.emergencyMonths).toBeCloseTo(8, 6);
    expect(resilient.score).toBeGreaterThanOrEqual(80);

    // Trigger 1: Emergency cash < 3 months
    const lowCash = auditPersonalBalanceSheet({
      monthlyExpense: 5000,
      liquidCash: 10000, // 2 months (< 3)
      monthlyIncome: 12000,
      monthlyDebtPayment: 1500,
      variableRateDebtRatio: 0.0,
      uninsuredDepositRatio: 0.0,
      jobAssetCorrelation: 0.1,
    });
    expect(lowCash.metrics.emergencyMonths).toBeCloseTo(2.0, 6);
    expect(lowCash.hasHighRiskAlert).toBe(true);
    expect(lowCash.overallSeverity).toBe('high');
    expect(lowCash.warnings.some((w) => w.dimension === 'emergency' && w.severity === 'high')).toBe(
      true,
    );

    // Trigger 2: Current DSR <= 40%, but +300 bps on floating debt pushes rateStressedDsr > 40%
    const rateFragile = auditPersonalBalanceSheet({
      monthlyExpense: 4000,
      liquidCash: 30000, // 7.5 months
      monthlyIncome: 10000,
      monthlyDebtPayment: 3400, // 34% current DSR
      variableRateDebtRatio: 1.0, // 100% floating => +300 bps adds 30% => 44.2% DSR (> 40%)
      uninsuredDepositRatio: 0.0,
      jobAssetCorrelation: 0.1,
    });
    expect(rateFragile.metrics.currentDsr).toBeCloseTo(0.34, 6);
    expect(rateFragile.metrics.rateStressedDsr).toBeGreaterThan(0.4);
    expect(rateFragile.metrics.combinedStressedDsr).toBeGreaterThan(
      rateFragile.metrics.rateStressedDsr,
    );
    expect(rateFragile.hasHighRiskAlert).toBe(true);
    expect(
      rateFragile.warnings.some((w) => w.dimension === 'debt-stress' && w.severity === 'high'),
    ).toBe(true);

    // Trigger 3 & 4: High uninsured deposit concentration + procyclical job-asset correlation
    const concentrated = auditPersonalBalanceSheet({
      monthlyExpense: 5000,
      liquidCash: 35000,
      monthlyIncome: 15000,
      monthlyDebtPayment: 2000,
      variableRateDebtRatio: 0.1,
      uninsuredDepositRatio: 0.5,
      jobAssetCorrelation: 0.85,
    });
    expect(concentrated.hasHighRiskAlert).toBe(true);
    expect(
      concentrated.warnings.some(
        (w) => w.dimension === 'liquidity-concentration' && w.severity === 'high',
      ),
    ).toBe(true);
    expect(
      concentrated.warnings.some(
        (w) => w.dimension === 'job-asset-correlation' && w.severity === 'high',
      ),
    ).toBe(true);

    // Domain guards
    expect(() =>
      auditPersonalBalanceSheet({
        monthlyExpense: 0,
        liquidCash: 1000,
        monthlyIncome: 5000,
        monthlyDebtPayment: 1000,
        variableRateDebtRatio: 0.5,
        uninsuredDepositRatio: 0,
        jobAssetCorrelation: 0.2,
      }),
    ).toThrow(RangeError);
  });

  it('Regression FC-06/FC-07/FC-08: pre-tax negative-slope boundary, Baht appreciation sign, and balance-sheet 90+ score calibration', () => {
    // FC-06: pre-tax import leakage exceeding MPC*(1-t) yields b < 0, while after-tax stays b > 0
    const negSlope = keynesianMultiplier(0.4, 0.45, 0.3, 'pre-tax', 10);
    expect(negSlope.spendingSlope).toBeLessThan(0);
    expect(negSlope.multiplier).toBeLessThan(1);
    const afterTax = keynesianMultiplier(0.4, 0.45, 0.3, 'after-tax', 10);
    expect(afterTax.spendingSlope).toBeGreaterThan(0);
    expect(afterTax.multiplier).toBeGreaterThan(1);

    // FC-08: Local currency appreciation (shockedFx = 35 < 40) yields negative usdAppreciationPct & positive FX gain
    const bahtStrong = emCurrencyMismatchStress(1.0, 40, 35, 0, 0.12);
    expect(bahtStrong.usdAppreciationPct).toBeCloseTo(-0.125, 6);
    expect(bahtStrong.fxOnlyPnlUsd).toBeGreaterThan(0);
    expect(bahtStrong.equityWipedOut).toBe(false);

    // FC-07: balanced-family preset scores 85; lowering DSR + zero correlation/uninsured crosses 90+
    const balanced = auditPersonalBalanceSheet({
      monthlyExpense: 10000,
      liquidCash: 80000,
      monthlyIncome: 25000,
      monthlyDebtPayment: 5000,
      variableRateDebtRatio: 0.25,
      uninsuredDepositRatio: 0.0,
      jobAssetCorrelation: 0.2,
    });
    expect(balanced.score).toBe(85);
    expect(balanced.warnings).toHaveLength(0);

    const fortress = auditPersonalBalanceSheet({
      monthlyExpense: 10000,
      liquidCash: 80000,
      monthlyIncome: 25000,
      monthlyDebtPayment: 3000,
      variableRateDebtRatio: 0.0,
      uninsuredDepositRatio: 0.0,
      jobAssetCorrelation: 0.1,
    });
    expect(fortress.score).toBeGreaterThanOrEqual(90);
  });
});
