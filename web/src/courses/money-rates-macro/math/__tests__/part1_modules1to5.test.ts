import { describe, expect, it } from 'vitest';
import {
  computeTextbookMultiplier,
  simulateBankLoanCreation,
  simulateQeNonBankPurchase,
} from '../moneyCreation';
import {
  afterTaxRealRate,
  compareInflationRegimes,
  computeRosaliePensionBenchmark,
  exactCumulativeRealGrowth,
  fisherRealRate,
  purchasingPower,
  simulatePurchasingPowerSeries,
} from '../inflationFisher';
import {
  CANONICAL_CASH_FLOWS,
  compareAssetRateShock,
  computeMaxAffordableLoan,
  computeMonthlyMortgagePayment,
  generateAssetRateSweep,
  gordonPerpetuityValue,
  presentValueCashFlows,
  valueRealEstateDcf,
} from '../discountingGravity';
import {
  FED_BOX_35_BASELINE_2020_06_24,
  ampleReservesCorridor,
  applyFedBalanceSheetShock,
  fedBalanceSheetIdentity,
  simulateLaggedTransmission,
  taylorRuleBenchmark,
} from '../centralBankToolbox';
import {
  SVB_2022Q4_BASELINE,
  compareYieldShockApproximations,
  priceBondMetrics,
  simulateSvbStressTest,
} from '../bondDurationSvb';

describe('Module 1: moneyCreation.ts (BoE Double-Entry & Limited-Reserves Multiplier)', () => {
  it('Case 1A: OpenStax Singleton Bank benchmark (D0=10, rr=0.10, e=0, c=0)', () => {
    const res = computeTextbookMultiplier(10, 0.1, 0, 0, 120);
    expect(res.regime).toBe('limited-reserves');
    expect(res.multiplier).toBeCloseTo(10.0, 4);
    expect(res.requiredReserve).toBeCloseTo(1.0, 6);
    expect(res.excessReserve).toBeCloseTo(9.0, 6);
    expect(res.newMoneyCreated).toBeCloseTo(90.0, 4);
    expect(res.totalM1).toBeCloseTo(100.0, 4);
    expect(res.rounds[0].newLoanIssued).toBeCloseTo(9.0, 6);
    expect(res.rounds[1].depositAdded).toBeCloseTo(9.0, 6);
    expect(res.rounds[res.rounds.length - 1].cumulativeM1).toBeCloseTo(100.0, 3);
    expect(res.convergedFraction).toBeGreaterThan(0.9999);
  });

  it('Case 1B: Leakage attenuation with excess reserves and currency drain', () => {
    const excessOnly = computeTextbookMultiplier(10, 0.1, 0.05, 0.0, 100);
    expect(excessOnly.multiplier).toBeCloseTo(6.6667, 4);
    expect(excessOnly.rounds[excessOnly.rounds.length - 1].cumulativeM1).toBeCloseTo(
      excessOnly.totalM1!,
      3,
    );

    const excessAndCash = computeTextbookMultiplier(10, 0.1, 0.05, 0.1, 100);
    expect(excessAndCash.multiplier).toBeCloseTo(4.4, 4);
    expect(excessAndCash.totalM1).toBeCloseTo(44.0, 4);
    expect(excessAndCash.newMoneyCreated).toBeCloseTo(34.0, 4);
    expect(excessAndCash.rounds[excessAndCash.rounds.length - 1].cumulativeM1).toBeCloseTo(
      44.0,
      3,
    );
    expect(excessAndCash.rounds[excessAndCash.rounds.length - 1].cumulativeNewLoans).toBeCloseTo(
      34.0,
      3,
    );
  });

  it('Zero-reserve singularity guard (US March 2020 rr=0, e=0, c=0 never emits Infinity/NaN)', () => {
    const res = computeTextbookMultiplier(10, 0, 0, 0, 20);
    expect(res.regime).toBe('ample-reserves-unbounded');
    expect(res.multiplier).toBeNull();
    expect(res.totalM1).toBeNull();
    expect(res.newMoneyCreated).toBeNull();
    expect(res.warning).toBeTruthy();
    expect(Number.isNaN(res.multiplier)).toBe(false);
  });

  it('Case 1C: BoE 2014 double-entry balance-sheet conservation across loan, transfer, reflux, and QE', () => {
    const init = { reserves: 20, loans: 80, deposits: 90, equity: 10 };

    // 1. Loan origination L = 10
    const loanOnly = simulateBankLoanCreation(init, 10, 0, 0);
    expect(loanOnly.isBalanced).toBe(true);
    expect(loanOnly.totalAssets).toBeCloseTo(110, 9);
    expect(loanOnly.totalLiabilitiesAndEquity).toBeCloseTo(110, 9);
    expect(loanOnly.final.loans).toBeCloseTo(90, 9);
    expect(loanOnly.final.deposits).toBeCloseTo(100, 9);
    expect(loanOnly.final.equity).toBeCloseTo(10, 9);
    expect(loanOnly.equityDelta).toBe(0);
    expect(loanOnly.broadMoneyDelta).toBeCloseTo(10, 9);

    // 2. 100% interbank transfer drains originating bank reserves & deposits, economy broad money unchanged
    const transferred = simulateBankLoanCreation(init, 10, 1.0, 0);
    expect(transferred.isBalanced).toBe(true);
    expect(transferred.final.reserves).toBeCloseTo(10, 9);
    expect(transferred.final.deposits).toBeCloseTo(90, 9);
    expect(transferred.totalAssets).toBeCloseTo(100, 9);
    expect(transferred.totalLiabilitiesAndEquity).toBeCloseTo(100, 9);
    expect(transferred.broadMoneyDelta).toBeCloseTo(10, 9);
    expect(transferred.liquidityDrainWarning).toBe(false);

    // 3. Large single-bank loan with 100% transfer drives reserves negative -> liquidity warning
    const drained = simulateBankLoanCreation(init, 30, 1.0, 0);
    expect(drained.isBalanced).toBe(true);
    expect(drained.final.reserves).toBeCloseTo(-10, 9);
    expect(drained.liquidityDrainWarning).toBe(true);
    expect(drained.reserveShortfall).toBeCloseTo(10, 9);
    expect(drained.liquidityStatus).toBe('deficit');

    // 4. Collective expansion ("risk illusion") neutralizes reserve drain brake
    const collective = simulateBankLoanCreation(init, 30, 1.0, 0, { collectiveExpansion: true });
    expect(collective.isBalanced).toBe(true);
    expect(collective.final.reserves).toBeCloseTo(20, 9);
    expect(collective.netReserveDrain).toBe(0);
    expect(collective.liquidityDrainWarning).toBe(false);
    expect(collective.collectiveBrakeFailed).toBe(true);

    // 5. Reflux repayment extinguishes loans & deposits (broad money destroyed)
    const reflux = simulateBankLoanCreation(init, 10, 0, 0.6);
    expect(reflux.isBalanced).toBe(true);
    expect(reflux.refluxDestroyed).toBeCloseTo(6, 9);
    expect(reflux.broadMoneyDelta).toBeCloseTo(4, 9);
    expect(reflux.final.loans).toBeCloseTo(84, 9);
    expect(reflux.final.deposits).toBeCloseTo(94, 9);

    // 6. QE non-bank bond purchase Q = 10 -> reserves=30, deposits=100, equity=10 (zero free profit)
    const qeViaSim = simulateBankLoanCreation(init, 0, 0, 0, { qeNonBankPurchase: 10 });
    expect(qeViaSim.isBalanced).toBe(true);
    expect(qeViaSim.final.reserves).toBeCloseTo(30, 9);
    expect(qeViaSim.final.deposits).toBeCloseTo(100, 9);
    expect(qeViaSim.final.equity).toBeCloseTo(10, 9);
    expect(qeViaSim.equityDelta).toBe(0);
    expect(qeViaSim.broadMoneyDelta).toBeCloseTo(10, 9);

    const qe3Sector = simulateQeNonBankPurchase(init, 10);
    expect(qe3Sector.isBalanced).toBe(true);
    expect(qe3Sector.bankAfter.reserves).toBe(30);
    expect(qe3Sector.bankAfter.deposits).toBe(100);
    expect(qe3Sector.bankDelta.equity).toBe(0);
    expect(qe3Sector.nonBankDelta.netWorth).toBe(0);
    expect(qe3Sector.broadMoneyDelta).toBe(10);
  });

  it('Regression FC-02: simultaneous reflux + interbank transfer never double-counts destroyed deposits', () => {
    const init = { reserves: 15, loans: 70, deposits: 75, equity: 10 };
    // L = 50, reflux = 80% -> 40 destroyed, surviving = 10; 80% interbank transfer drains 8 (not 40!)
    const both = simulateBankLoanCreation(init, 50, 0.8, 0.8);
    expect(both.isBalanced).toBe(true);
    expect(both.refluxDestroyed).toBeCloseTo(40, 9);
    expect(both.interbankOutflow).toBeCloseTo(8, 9);
    expect(both.refluxDestroyed + both.interbankOutflow).toBeLessThanOrEqual(50 + 1e-9);
    expect(both.final.reserves).toBeCloseTo(7, 9);
    expect(both.final.deposits).toBeCloseTo(77, 9);
    expect(both.broadMoneyDelta).toBeCloseTo(10, 9);
    expect(both.liquidityDrainWarning).toBe(false);

    // 100% reflux leaves 0 surviving deposits, so interbank outflow must be 0 even if ratio = 1.0
    const fullReflux = simulateBankLoanCreation(init, 50, 1.0, 1.0);
    expect(fullReflux.isBalanced).toBe(true);
    expect(fullReflux.interbankOutflow).toBeCloseTo(0, 9);
    expect(fullReflux.final.reserves).toBeCloseTo(init.reserves, 9);
    expect(fullReflux.final.deposits).toBeCloseTo(init.deposits, 9);
  });
});

describe('Module 2: inflationFisher.ts (Purchasing Power, Exact Fisher & Nominal Tax Distortion)', () => {
  it('Case 2A: OpenStax Rosalie fixed pension ($20,000 @ 6% for 16 years -> $7,872.93)', () => {
    expect(purchasingPower(20000, 0.06, 16)).toBeCloseTo(7872.93, 2);
    const rosalie = computeRosaliePensionBenchmark();
    expect(rosalie.finalRealPension).toBeCloseTo(7872.93, 2);
    expect(rosalie.series).toHaveLength(17);
  });

  it('Case 2B: 30-year compound purchasing power erosion & multi-regime helper', () => {
    expect(purchasingPower(100, 0.02, 30)).toBeCloseTo(55.21, 2);
    expect(purchasingPower(100, 0.03, 30)).toBeCloseTo(41.2, 2);
    expect(purchasingPower(100, 0.05, 30)).toBeCloseTo(23.14, 2);
    expect(purchasingPower(100, 0.08, 30)).toBeCloseTo(9.94, 2);

    const regimes = compareInflationRegimes(100, 30);
    expect(regimes).toHaveLength(5);
    // Strict monotonicity: higher inflation -> strictly lower purchasing power
    const sorted = [...regimes].sort((a, b) => a.annualInflation - b.annualInflation);
    for (let i = 1; i < sorted.length; i++) {
      expect(sorted[i].finalPurchasingPower).toBeLessThan(sorted[i - 1].finalPurchasingPower);
    }
    const deflation = regimes.find((r) => r.annualInflation < 0)!;
    expect(deflation.finalPurchasingPower).toBeGreaterThan(100);
    expect(deflation.halfLifeYears).toBeNull();
  });

  it('Case 2C: Exact vs. approximate Fisher equation (low, high inflation, and ZLB deflation)', () => {
    const low = fisherRealRate(0.05, 0.02);
    expect(low.exact).toBeCloseTo(0.029412, 6);
    expect(low.approx).toBeCloseTo(0.03, 6);

    const high = fisherRealRate(0.5, 0.4);
    expect(high.exact).toBeCloseTo(0.071429, 6);
    expect(high.approx).toBeCloseTo(0.1, 6);
    expect(high.approxError).toBeCloseTo(-0.028571, 6);

    const zlbDeflation = fisherRealRate(0.0, -0.05);
    expect(zlbDeflation.exact).toBeCloseTo(0.052632, 6);
    expect(zlbDeflation.approx).toBeCloseTo(0.05, 6);
  });

  it('Case 2D: Nominal-interest tax distortion (OpenStax p.248: i=5%, tau=20%)', () => {
    const pi0 = afterTaxRealRate(0.05, 0.0, 0.2);
    expect(pi0.exact).toBeCloseTo(0.04, 5);

    const pi5 = afterTaxRealRate(0.05, 0.05, 0.2);
    expect(pi5.preTaxRealExact).toBeCloseTo(0.0, 9);
    expect(pi5.exact).toBeCloseTo(-0.009524, 5);
    expect(pi5.taxInflationWedge).toBeLessThan(0);

    const pi10 = afterTaxRealRate(0.05, 0.1, 0.2);
    expect(pi10.exact).toBeCloseTo(-0.054545, 5);
  });

  it('Series simulation, cumulative real growth & boundary guards', () => {
    const series = simulatePurchasingPowerSeries({
      initialAmount: 10000,
      annualInflation: 0.05,
      years: 20,
      nominalInterestRate: 0.05,
      taxRate: 0.2,
    });
    expect(series.finalRealPreTax).toBeCloseTo(10000, 6);
    expect(series.finalRealAfterTax).toBeLessThan(series.finalRealPreTax);
    expect(series.finalRealCashPower).toBeLessThan(series.finalRealAfterTax);

    // 1960-2020 US GDP multiplicative decomposition (Doc03 p.160-165)
    const usGdp = exactCumulativeRealGrowth(37.52, 5.84);
    expect(usGdp.exactRealGrowth).toBeCloseTo(4.6316, 3);

    expect(() => purchasingPower(100, -1, 10)).toThrow();
    expect(() => fisherRealRate(0.05, -1)).toThrow();
    expect(() => afterTaxRealRate(0.05, 0.02, 1.5)).toThrow();
  });
});

describe('Module 3: discountingGravity.ts (Multi-Period PDV, Gordon Perpetuity & Real Estate DCF)', () => {
  it('Cases 3A, 3B, 3C: Canonical finite cash-flow valuations & rate-shock drops', () => {
    // Case 3A: 3Y Cash Cow [100, 100, 100]
    const cow2 = presentValueCashFlows(CANONICAL_CASH_FLOWS.cashCow3y, 0.02);
    const cow4 = presentValueCashFlows(CANONICAL_CASH_FLOWS.cashCow3y, 0.04);
    const cow5 = presentValueCashFlows(CANONICAL_CASH_FLOWS.cashCow3y, 0.05);
    expect(cow2.pv).toBeCloseTo(288.39, 2);
    expect(cow4.pv).toBeCloseTo(277.51, 2);
    expect((cow4.pv - cow2.pv) / cow2.pv).toBeCloseTo(-0.0377, 4);
    expect(cow5.pv).toBeCloseTo(272.32, 2);
    expect((cow5.pv - cow2.pv) / cow2.pv).toBeCloseTo(-0.0557, 4);

    // Case 3B: 10Y Level [100 x 10]
    const lvl2 = presentValueCashFlows(CANONICAL_CASH_FLOWS.level10y, 0.02);
    const lvl5 = presentValueCashFlows(CANONICAL_CASH_FLOWS.level10y, 0.05);
    expect(lvl2.pv).toBeCloseTo(898.26, 2);
    expect(lvl5.pv).toBeCloseTo(772.17, 2);
    expect((lvl5.pv - lvl2.pv) / lvl2.pv).toBeCloseTo(-0.1404, 4);

    // Case 3C: 10Y Back-Loaded Growth [0,0,0,0,0,20,40,80,120,180]
    const grw2 = presentValueCashFlows(CANONICAL_CASH_FLOWS.backloadedGrowth10y, 0.02);
    const grw4 = presentValueCashFlows(CANONICAL_CASH_FLOWS.backloadedGrowth10y, 0.04);
    const grw5 = presentValueCashFlows(CANONICAL_CASH_FLOWS.backloadedGrowth10y, 0.05);
    expect(grw2.pv).toBeCloseTo(368.93, 2);
    expect(grw4.pv).toBeCloseTo(310.57, 2);
    expect((grw4.pv - grw2.pv) / grw2.pv).toBeCloseTo(-0.1582, 4);
    expect(grw5.pv).toBeCloseTo(285.36, 2);
    expect((grw5.pv - grw2.pv) / grw2.pv).toBeCloseTo(-0.2265, 4);
  });

  it('Case 3D: Gordon perpetuity benchmark, singularity guard & strict duration monotonicity', () => {
    const g2 = gordonPerpetuityValue(100, 0.02, 0.04, 0.03);
    const g4 = gordonPerpetuityValue(100, 0.04, 0.04, 0.03);
    const g5 = gordonPerpetuityValue(100, 0.05, 0.04, 0.03);

    expect(g2.valid).toBe(true);
    expect(g2.pv).toBeCloseTo(3333.33, 2);
    expect(g2.rateElasticity).toBeCloseTo(-1 / 0.03, 6);

    expect(g4.pv).toBeCloseTo(2000.0, 2);
    expect((g4.pv! - g2.pv!) / g2.pv!).toBeCloseTo(-0.4, 4);

    expect(g5.pv).toBeCloseTo(1666.67, 2);
    expect((g5.pv! - g2.pv!) / g2.pv!).toBeCloseTo(-0.5, 4);

    // Strict singularity guard: r_f + RP - g <= 0.005 must return valid: false, pv: null
    const singularEqual = gordonPerpetuityValue(100, 0.01, 0.02, 0.03);
    expect(singularEqual.valid).toBe(false);
    expect(singularEqual.pv).toBeNull();
    expect(singularEqual.rateElasticity).toBeNull();

    const nearSingular = gordonPerpetuityValue(100, 0.01, 0.025, 0.03); // spread = 0.005
    expect(nearSingular.valid).toBe(false);
    expect(nearSingular.pv).toBeNull();

    const justAboveGuard = gordonPerpetuityValue(100, 0.01, 0.026, 0.03); // spread = 0.006
    expect(justAboveGuard.valid).toBe(true);
    expect(justAboveGuard.pv).toBeCloseTo(100 / 0.006, 2);

    // Monotonicity across 4 canonical assets: higher duration -> strictly larger % drop
    const comp = compareAssetRateShock(0.02, 0.05);
    expect(comp.deltaRfBps).toBe(300);
    const [a3y, a10y, aGrowth, aGordon] = comp.assets;
    expect(a3y.macaulayDuration!).toBeLessThan(a10y.macaulayDuration!);
    expect(a10y.macaulayDuration!).toBeLessThan(aGrowth.macaulayDuration!);
    expect(aGrowth.macaulayDuration!).toBeLessThan(aGordon.macaulayDuration!);

    expect(a3y.pctChange!).toBeGreaterThan(a10y.pctChange!);
    expect(a10y.pctChange!).toBeGreaterThan(aGrowth.pctChange!);
    expect(aGrowth.pctChange!).toBeGreaterThan(aGordon.pctChange!);

    // Numerator vs denominator counterexample: strong cash-flow growth offsets +300 bps hike
    const boosted = compareAssetRateShock(0.02, 0.05, { cashFlowBoostPct: 0.35 });
    expect(boosted.assets[2].pctChange!).toBeGreaterThan(0);

    // Rate sweep curve check
    const sweep = generateAssetRateSweep(0.01, 0.07, 13, 0.02);
    expect(sweep).toHaveLength(13);
    for (let i = 1; i < sweep.length; i++) {
      expect(sweep[i].level10yPv).toBeLessThan(sweep[i - 1].level10yPv);
    }
  });

  it('Real-estate cap-rate DCF and fixed-rate mortgage payment/affordability', () => {
    const lowRate = valueRealEstateDcf({
      annualNoi: 30000,
      riskFreeRate: 0.02,
      propertyRiskPremium: 0.04,
      rentGrowthRate: 0.02,
      mortgageRate: 0.035,
      monthlyPaymentBudget: 2500,
    });
    const highRate = valueRealEstateDcf({
      annualNoi: 30000,
      riskFreeRate: 0.05,
      propertyRiskPremium: 0.04,
      rentGrowthRate: 0.02,
      mortgageRate: 0.065,
      monthlyPaymentBudget: 2500,
    });

    expect(lowRate.valid).toBe(true);
    expect(lowRate.propertyValue).toBeCloseTo(750000, 2); // 30,000 / 0.04
    expect(highRate.propertyValue).toBeCloseTo(30000 / 0.07, 2);
    expect(highRate.propertyValue!).toBeLessThan(lowRate.propertyValue!);
    expect(highRate.maxAffordableLoan!).toBeLessThan(lowRate.maxAffordableLoan!);

    // Exact round-trip check between mortgage payment and max affordable loan
    const pmt = computeMonthlyMortgagePayment(500000, 0.06, 30);
    expect(computeMaxAffordableLoan(pmt, 0.06, 30)).toBeCloseTo(500000, 6);
  });
});

describe('Module 4: centralBankToolbox.ts (Ample-Reserves Corridor, Fed Box 3.5, Taylor & Lags)', () => {
  it('Case 4A: Fed Box 3.5 exact 2020-06-24 balance sheet identity & TGA reserve drain', () => {
    const baseline = fedBalanceSheetIdentity(
      FED_BOX_35_BASELINE_2020_06_24.assets,
      FED_BOX_35_BASELINE_2020_06_24.nonReserveLiab,
    );
    expect(baseline.totalAssets).toBe(7082);
    expect(baseline.totalNonReserveLiab).toBe(4144);
    expect(baseline.reserves).toBe(2938);
    expect(baseline.identityResidual).toBe(0);
    expect(baseline.ampleReserveStressWarning).toBe(false);

    // TGA surge +$300B with unchanged Fed assets drains reserves dollar-for-dollar to $2,638B
    const tgaSurge = applyFedBalanceSheetShock({ tgaDelta: 300 });
    expect(tgaSurge.after.totalAssets).toBe(7082);
    expect(tgaSurge.after.reserves).toBe(2638);
    expect(tgaSurge.reservesDelta).toBe(-300);

    // Deep QT pushing reserves below $1,500B triggers Sept 2019 ample-reserves stress warning
    const deepQt = applyFedBalanceSheetShock({ qeTreasuriesDelta: -1500 });
    expect(deepQt.after.reserves).toBe(1438);
    expect(deepQt.after.ampleReserveStressWarning).toBe(true);
  });

  it('Case 4B: Taylor Rule benchmark scenarios & ELB clamp', () => {
    const eq = taylorRuleBenchmark(2.0, 2.0, 2.0, 0.0);
    expect(eq.rawRate).toBeCloseTo(4.0, 6);
    expect(eq.clampedRate).toBeCloseTo(4.0, 6);
    expect(eq.isElbBinding).toBe(false);
    expect(eq.satisfiesTaylorPrinciple).toBe(true);
    expect(eq.epistemicTag).toBe('school-debate-heuristic');

    const highInf = taylorRuleBenchmark(2.0, 6.0, 2.0, 1.0);
    expect(highInf.rawRate).toBeCloseTo(10.5, 6);
    expect(highInf.clampedRate).toBeCloseTo(10.5, 6);

    const elbCase = taylorRuleBenchmark(1.0, 1.0, 2.0, -4.0);
    expect(elbCase.rawRate).toBeCloseTo(-0.5, 6);
    expect(elbCase.clampedRate).toBeCloseTo(0.0, 6);
    expect(elbCase.isElbBinding).toBe(true);

    const inflation2022 = taylorRuleBenchmark(0.5, 9.1, 2.0, 1.0);
    expect(inflation2022.rawRate).toBeCloseTo(13.65, 6);
    expect(inflation2022.clampedRate).toBeCloseTo(13.65, 6);
  });

  it('Ample-reserves corridor hard bounds (ON RRP <= EFFR <= Discount) & erratum protection', () => {
    const scarce = ampleReservesCorridor(0.054, 0.053, 0.055, 0.4);
    const ample = ampleReservesCorridor(0.054, 0.053, 0.055, 1.8);

    expect(scarce.isCorridorValid).toBe(true);
    expect(ample.isCorridorValid).toBe(true);
    expect(scarce.regime).toBe('scarce');
    expect(ample.regime).toBe('ample');

    // Strictly decreasing reserve demand curve, steep when scarce and flat when ample
    expect(scarce.effr).toBeGreaterThan(ample.effr);
    expect(Math.abs(scarce.slopeAtOperatingPoint)).toBeGreaterThan(
      Math.abs(ample.slopeAtOperatingPoint) * 5,
    );

    for (let i = 1; i < ample.demandCurvePoints.length; i++) {
      const prev = ample.demandCurvePoints[i - 1];
      const curr = ample.demandCurvePoints[i];
      expect(curr.effr).toBeLessThanOrEqual(prev.effr + 1e-12);
      expect(curr.effr).toBeGreaterThanOrEqual(0.053 - 1e-12);
      expect(curr.effr).toBeLessThanOrEqual(0.055 + 1e-12);
    }

    // Reject OpenStax p.381 Erratum #1 (Discount Rate below IORB)
    expect(() => ampleReservesCorridor(0.02, 0.019, 0.0175, 1.5)).toThrow();
    expect(() => ampleReservesCorridor(0.02, 0.025, 0.03, 1.5)).toThrow();
  });

  it('Lagged monetary transmission exhibits 1-3 year hump & overshoot under extreme tightening', () => {
    const moderate = simulateLaggedTransmission(6.0, 1.0, 300, 4, 16);
    expect(moderate.points).toHaveLength(17);
    // Inflation continues ticking up in Q1 due to lag before turning down
    expect(moderate.points[1].inflation).toBeGreaterThan(moderate.points[0].inflation);
    expect(moderate.peakOutputImpactQuarter).toBeGreaterThanOrEqual(4);
    expect(moderate.peakOutputImpactQuarter).toBeLessThanOrEqual(10);
    expect(moderate.finalInflation).toBeLessThan(moderate.initialInflation);

    const aggressive = simulateLaggedTransmission(6.0, 1.0, 600, 4, 16);
    expect(aggressive.finalInflation).toBeLessThan(moderate.finalInflation);
    expect(aggressive.peakOutputImpactGap).toBeLessThan(moderate.peakOutputImpactGap);
    expect(aggressive.overshootRisk).toBe(true);
  });

  it('Regression FC-14: Sim04 softLanding preset (+125 bps, 4q lag) settles cleanly without deflation overshoot', () => {
    const soft = simulateLaggedTransmission(3.2, 0.8, 125, 4, 16);
    expect(soft.overshootRisk).toBe(false);
    expect(soft.overshootReason).toBeNull();
    expect(soft.finalInflation).toBeGreaterThanOrEqual(1.2);
    expect(soft.finalInflation).toBeLessThanOrEqual(2.8);
    expect(soft.peakOutputImpactGap).toBeGreaterThan(-2.5);
  });
});

describe('Module 5: bondDurationSvb.ts (Exact Bond Duration/Convexity & 2023 SVB Stress Test)', () => {
  it('Case 5A: Par bond identity and exact Macaulay/Modified Duration & Convexity', () => {
    const b10s = priceBondMetrics(1000, 0.02, 0.02, 10, 2);
    expect(Math.abs(b10s.price - 1000)).toBeLessThan(1e-9);
    expect(b10s.macaulayDuration).toBeCloseTo(9.113, 4);
    expect(b10s.modifiedDuration).toBeCloseTo(9.0228, 4);
    expect(b10s.convexity).toBeCloseTo(90.8475, 4);

    const b30s = priceBondMetrics(1000, 0.02, 0.02, 30, 2);
    expect(Math.abs(b30s.price - 1000)).toBeLessThan(1e-9);
    expect(b30s.macaulayDuration).toBeCloseTo(22.7023, 4);
    expect(b30s.modifiedDuration).toBeCloseTo(22.4775, 4);
    expect(b30s.convexity).toBeCloseTo(612.7531, 4);

    const b2s = priceBondMetrics(1000, 0.02, 0.02, 2, 2);
    expect(Math.abs(b2s.price - 1000)).toBeLessThan(1e-9);
    expect(b2s.macaulayDuration).toBeCloseTo(1.9705, 4);
    expect(b2s.modifiedDuration).toBeCloseTo(1.951, 4);
    expect(b2s.convexity).toBeCloseTo(4.8051, 4);

    const b10a = priceBondMetrics(1000, 0.04, 0.04, 10, 1);
    expect(Math.abs(b10a.price - 1000)).toBeLessThan(1e-9);
    expect(b10a.macaulayDuration).toBeCloseTo(8.4353, 4);
    expect(b10a.modifiedDuration).toBeCloseTo(8.1109, 4);
    expect(b10a.convexity).toBeCloseTo(80.7543, 4);
  });

  it('Case 5B: +300 bps yield shock exact vs. 1st-order duration vs. 2nd-order convexity', () => {
    const shock10 = compareYieldShockApproximations(1000, 0.02, 0.02, 0.03, 10, 2);
    expect(shock10.exactPrice).toBeCloseTo(766.1626, 4);
    expect(shock10.exactPctChange).toBeCloseTo(-0.233837, 4);
    expect(shock10.firstOrderPct).toBeCloseTo(-0.270683, 4);
    expect(shock10.secondOrderPct).toBeCloseTo(-0.229802, 4);
    expect(Math.abs(shock10.secondOrderError)).toBeLessThan(0.005);
    expect(shock10.convexityCushion).toBeGreaterThan(0);

    const shock30 = compareYieldShockApproximations(1000, 0.02, 0.02, 0.03, 30, 2);
    expect(shock30.exactPrice).toBeCloseTo(536.3702, 4);
    expect(shock30.exactPctChange).toBeCloseTo(-0.46363, 4);
    expect(shock30.firstOrderPct).toBeCloseTo(-0.674326, 4);
    expect(shock30.secondOrderPct).toBeCloseTo(-0.398587, 4);
    expect(shock30.convexityCushion).toBeCloseTo(0.2107, 4);

    // Positive convexity: exact bond price strictly lies at or above linear tangent line across yields
    for (const pt of shock30.curvePoints) {
      expect(pt.exactPrice).toBeGreaterThanOrEqual(pt.tangentPrice - 1e-9);
    }
  });

  it('Case 5C: 2023 SVB official Table 14-15 AOCI counterfactual, HTM MTM insolvency & deposit run', () => {
    expect(SVB_2022Q4_BASELINE.afsFairValueB - SVB_2022Q4_BASELINE.afsAmortizedCostB).toBeCloseTo(
      -2.533,
      6,
    );

    // 1. Official Table 15 counterfactual: remove AOCI opt-out alone (no HTM tainting)
    const aociOnly = simulateSvbStressTest(0, 0, true, false);
    expect(aociOnly.reportedCet1Billions).toBeCloseTo(13.697, 4);
    expect(aociOnly.aociAdjustedCet1Billions).toBeCloseTo(11.817, 4);
    expect(aociOnly.aociAdjustedCet1Ratio).toBeCloseTo(0.104392, 4); // 10.44% (official Table 15: 10.4%)
    expect(aociOnly.effectiveCet1Billions).toBeCloseTo(11.817, 4);
    expect(aociOnly.solvencyStatus).toBe('solvent');

    // 2. +300 bps rate shock without tainting HTM: accounting illusion (12.1% / 10.44%) vs economic insolvency
    const illusion = simulateSvbStressTest(300, 0, true, false);
    expect(illusion.htmMtmLossBillions).toBeCloseTo(-16.9, 2); // -$16.90B exact first-order MTM loss
    expect(illusion.htmLossPctOfCet1).toBeCloseTo(1.2338, 3); // 123.4% of CET1 wiped out!
    expect(illusion.effectiveCet1Ratio).toBeCloseTo(0.1044, 4);
    expect(illusion.economicMtmEquityBillions).toBeLessThan(0);
    expect(illusion.solvencyStatus).toBe('accounting-illusion-insolvent');

    // 3. Tainting HTM tears off accounting veil -> regulatory insolvency
    const tainted = simulateSvbStressTest(300, 0, true, true);
    expect(tainted.effectiveCet1Billions).toBeLessThan(0);
    expect(tainted.solvencyStatus).toBe('insolvent');

    // 4. March 9 digital deposit run ($42B > $39.869B Cash + AFS buffer) involuntarily liquidates AFS & taints HTM
    const march9Run = simulateSvbStressTest(300, 42, false, false);
    expect(march9Run.autoTaintedByRun).toBe(true);
    expect(march9Run.isHtmTainted).toBe(true);
    expect(march9Run.liquidityStatus).toBe('run-failure');
    expect(march9Run.liquidityShortfallBillions).toBeCloseTo(42 - 39.869, 3);
    expect(march9Run.effectiveCet1Billions).toBeCloseTo(march9Run.economicMtmEquityBillions, 6);
    expect(march9Run.effectiveCet1Billions).toBeLessThan(-5.0);
    expect(march9Run.solvencyStatus).toBe('insolvent');
  });
});
