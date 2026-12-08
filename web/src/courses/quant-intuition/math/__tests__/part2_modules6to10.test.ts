import { describe, expect, it } from 'vitest';
import { binomialCoeff } from '../statsCore';
import {
  ar1HalfLife,
  computeDsr,
  computeMinBtlYears,
  diagnoseEffectiveTrials,
  effectiveTrials,
  expectedMaxSharpeNull,
  expectedMaxSharpeUpperBound,
  simulateNoiseOverfitting,
} from '../overfitting';
import {
  computeCscvPbo,
  generateCombinations,
  generateSyntheticStrategyMatrix,
  simulateValidationComparison,
} from '../validation';
import {
  applyVolTargeting,
  computeKellyEstimationError,
  computeKellyGrowth,
  computeTwoAssetKelly,
  computeTwoCoinKelly,
  simulateKellySurvival,
  simulateVolTargeting,
} from '../sizing';
import {
  DOC07_BASIS_HALF_LIVES,
  analyticalSharpeMultiplier,
  computeCfmTrendSignals,
  generalPortfolioSharpe,
  ouHalfLife,
  phiFromHalfLife,
  simulateBasisMeanReversion,
  simulateCorrelationPortfolio,
  simulateStrategyRegimes,
  trendExpectedReturn,
} from '../strategies';
import {
  DOC09_GEV_PRESETS,
  computeGevMargin,
  computeNormalMargin,
  impliedMinLeverage,
  simulateLiquidationCascade,
  simulateRiskCockpit,
} from '../riskGuardrails';

// ============================================================================
// Lesson 6: Multiple Testing, DSR, MinBTL & Memory Reversal (overfitting.ts)
// ============================================================================
describe('Lesson 6: overfitting.ts (DSR, MinBTL, Effective Trials & Noise Simulator)', () => {
  it('guards N <= 1 in expectedMaxSharpeNull and satisfies strict monotonicity & upper bound', () => {
    expect(expectedMaxSharpeNull(0)).toBe(0);
    expect(expectedMaxSharpeNull(1)).toBe(0);
    expect(expectedMaxSharpeNull(-10)).toBe(0);

    expect(expectedMaxSharpeNull(10)).toBeCloseTo(1.5746, 3);
    const ns = [2, 7, 10, 45, 100, 1000];
    let prev = 0;
    for (const n of ns) {
      const val = expectedMaxSharpeNull(n);
      const ub = expectedMaxSharpeUpperBound(n);
      expect(val).toBeGreaterThan(prev);
      expect(val).toBeLessThan(ub);
      prev = val;
    }
  });

  it('reproduces all Doc01 Treasury Auction DSR benchmarks exactly', () => {
    // Doc01 p.9-10: SR_ann=2.5, V_ann=0.5, freq=250, T=1250, skew=-3, rawKurt=10, N=100
    const res100 = computeDsr({
      srAnnualized: 2.5,
      srTrialsVarAnnualized: 0.5,
      periodsPerYear: 250,
      numObservations: 1250,
      skewness: -3,
      rawKurtosis: 10,
      numTrials: 100,
    });
    expect(res100.sr0PerPeriod).toBeCloseTo(0.1132, 3);
    expect(res100.sr0Annualized).toBeCloseTo(1.7894, 3);
    expect(res100.dsr).toBeCloseTo(0.9004, 3);
    expect(res100.pearsonBoundViolated).toBe(false);

    // Direct non-annualized input must yield identical result
    const resDirect = computeDsr({
      srPerPeriod: 2.5 / Math.sqrt(250),
      srTrialsVarPerPeriod: 0.5 / 250,
      periodsPerYear: 250,
      numObservations: 1250,
      skewness: -3,
      rawKurtosis: 10,
      numTrials: 100,
    });
    expect(resDirect.dsr).toBeCloseTo(res100.dsr, 10);

    // N = 46 crosses 95% threshold (DSR ≈ 0.9505)
    const res46 = computeDsr({
      srAnnualized: 2.5,
      srTrialsVarAnnualized: 0.5,
      periodsPerYear: 250,
      numObservations: 1250,
      skewness: -3,
      rawKurtosis: 10,
      numTrials: 46,
    });
    expect(res46.dsr).toBeCloseTo(0.9505, 3);

    // Normal returns (skew=0, rawKurt=3): N = 88 crosses 95% threshold (DSR ≈ 0.9505)
    const resNormal88 = computeDsr({
      srAnnualized: 2.5,
      srTrialsVarAnnualized: 0.5,
      periodsPerYear: 250,
      numObservations: 1250,
      skewness: 0,
      rawKurtosis: 3,
      numTrials: 88,
    });
    expect(resNormal88.dsr).toBeCloseTo(0.9505, 3);

    // N = 1 degenerates cleanly to PSR(0)
    const res1 = computeDsr({
      srAnnualized: 2.5,
      srTrialsVarAnnualized: 0.5,
      periodsPerYear: 250,
      numObservations: 1250,
      skewness: 0,
      rawKurtosis: 3,
      numTrials: 1,
    });
    expect(res1.sr0PerPeriod).toBe(0);
    expect(res1.dsr).toBeCloseTo(res1.psrZero, 10);

    // Pearson bound violation check: rawKurtosis < skewness^2 + 1
    const impossible = computeDsr({
      srAnnualized: 1.5,
      srTrialsVarAnnualized: 0.5,
      numObservations: 500,
      skewness: -3,
      rawKurtosis: 5, // < (-3)^2 + 1 = 10
      numTrials: 10,
    });
    expect(impossible.pearsonBoundViolated).toBe(true);
  });

  it('computes effectiveTrials cleanly with negative-correlation clamping and ill-conditioning check', () => {
    expect(effectiveTrials(100, 0)).toBeCloseTo(100, 10);
    expect(effectiveTrials(100, 1)).toBeCloseTo(1, 10);
    expect(effectiveTrials(100, 0.5)).toBeCloseTo(50.5, 10);
    // Pitfall #10: negative avgCorr clamped to 0 so N_eff never exceeds M
    expect(effectiveTrials(50, -0.2)).toBeCloseTo(50, 10);

    const diag = diagnoseEffectiveTrials(30, 0.25, 200);
    expect(diag.isCorrelationMatrixIllConditioned).toBe(true); // 200 < 30*29/2 = 435
    expect(diag.minRequiredObservations).toBe(435);
  });

  it('reproduces all Doc03 Theorem 3.1 MinBTL benchmarks and AR(1) half-life', () => {
    const b7 = computeMinBtlYears(7, 1.0);
    const b45 = computeMinBtlYears(45, 1.0);
    const b100 = computeMinBtlYears(100, 1.0);
    const b1000 = computeMinBtlYears(1000, 1.0);

    expect(b7.minBtlYears).toBeCloseTo(1.923, 2);
    expect(b45.minBtlYears).toBeCloseTo(4.998, 2);
    expect(b100.minBtlYears).toBeCloseTo(6.404, 2);
    expect(b1000.minBtlYears).toBeCloseTo(10.596, 2);

    for (const b of [b7, b45, b100, b1000]) {
      expect(b.minBtlYears).toBeLessThan(b.upperBoundYears);
    }

    // Doc03 Prop 6.2: phi = 0.995 -> half-life ≈ 138.28 (must be positive!)
    expect(ar1HalfLife(0.995)).toBeCloseTo(138.28, 1);
  });

  it('demonstrates noise overfitting collapse (random walk) vs negative OOS reversal (memory modes)', () => {
    const rw = simulateNoiseOverfitting({
      numTrials: 120,
      isLength: 250,
      oosLength: 250,
      memoryMode: 'random_walk',
      seed: 42,
    });
    expect(rw.winner.isSharpeAnn).toBeGreaterThan(1.5);
    expect(Math.abs(rw.winner.oosSharpeAnn)).toBeLessThan(rw.winner.isSharpeAnn);
    expect(rw.winner.dsr).toBeLessThan(0.95);
    expect(Math.abs(rw.regression.beta)).toBeLessThan(0.35);

    // Doc03 Eq. 6.1 global demeaned -> OOS systematically turns negative (slope ≈ -0.97)
    // Note: subtracting global mean over 50/50 split scales IS SR std by 1/sqrt(2)
    const dm = simulateNoiseOverfitting({
      numTrials: 120,
      isLength: 250,
      oosLength: 250,
      memoryMode: 'global_demeaned',
      seed: 42,
    });
    expect(dm.winner.isSharpeAnn).toBeGreaterThan(1.1);
    expect(dm.winner.oosSharpeAnn).toBeLessThan(-1.0);
    expect(dm.regression.beta).toBeLessThan(-0.85);
    expect(dm.regression.rSquared).toBeGreaterThan(0.8);

    // Doc03 Eq. 6.4 & Prop 6.3 AR(1) phi=0.995 -> conditional-expectation OOS reversal
    // (Pitfall #12: Prop 6.3 proves negative regression slope & negative top-decile expectation,
    // NOT a deterministic identity on every individual draw)
    const ar = simulateNoiseOverfitting({
      numTrials: 150,
      isLength: 500,
      oosLength: 500,
      memoryMode: 'ar1',
      ar1Phi: 0.995,
      seed: 123,
    });
    expect(ar.winner.isSharpeAnn).toBeGreaterThan(0.6);
    expect(ar.regression.beta).toBeLessThan(-0.55);
    expect(ar.topDecileOosNegativeRate).toBeGreaterThanOrEqual(0.70);
  });
});

// ============================================================================
// Lesson 7: CSCV / PBO & Validation Comparison (validation.ts)
// ============================================================================
describe('Lesson 7: validation.ts (CSCV/PBO, Exact Combinatorics & Peek Contamination)', () => {
  it('computes exact binomial counts including C(16, 8) === 12870 (no 12780 typo)', () => {
    expect(binomialCoeff(4, 2)).toBe(6);
    expect(binomialCoeff(12, 6)).toBe(924);
    expect(binomialCoeff(16, 8)).toBe(12870);

    expect(generateCombinations(4, 2)).toHaveLength(6);
    expect(generateCombinations(12, 6)).toHaveLength(924);
    expect(generateCombinations(16, 8)).toHaveLength(12870);
  });

  it('satisfies exact IS/OOS symmetry, determinism, and detects noise vs dominant alpha vs all-good pool', () => {
    // 1) Pure noise matrices: single realization rejects (<0.05) with negative degradation slope,
    //    and ensemble mean PBO across independent realizations centers at 0.50 ± 0.15
    const noiseMat = generateSyntheticStrategyMatrix({
      numPeriods: 480,
      numStrategies: 20,
      mode: 'pure_noise',
      seed: 7,
    });
    const resNoise1 = computeCscvPbo({ returnsMatrix: noiseMat, numSubsets: 8 });
    const resNoise2 = computeCscvPbo({ returnsMatrix: noiseMat, numSubsets: 8 });
    expect(resNoise1.numCombinations).toBe(70);
    expect(resNoise1.symmetryCheckMaxDiff).toBeLessThan(1e-10);
    expect(resNoise1.pbo).toBe(resNoise2.pbo);
    expect(resNoise1.pbo).toBeGreaterThan(0.30);
    expect(resNoise1.degradationRegression.beta).toBeLessThan(0);

    let pboSum = 0;
    const numNoiseSeeds = 12;
    for (let s = 1; s <= numNoiseSeeds; s++) {
      const mat = generateSyntheticStrategyMatrix({
        numPeriods: 320,
        numStrategies: 20,
        mode: 'pure_noise',
        seed: 100 + s * 17,
      });
      pboSum += computeCscvPbo({ returnsMatrix: mat, numSubsets: 8 }).pbo;
    }
    const meanNoisePbo = pboSum / numNoiseSeeds;
    expect(meanNoisePbo).toBeGreaterThan(0.35);
    expect(meanNoisePbo).toBeLessThan(0.65);

    // 2) Dominant alpha matrix: PBO < 0.05, probOosLoss < 0.05, SD2 holds
    const alphaMat = generateSyntheticStrategyMatrix({
      numPeriods: 640,
      numStrategies: 20,
      mode: 'dominant_alpha',
      alphaSharpeAnn: 3.0,
      seed: 11,
    });
    const resAlpha = computeCscvPbo({ returnsMatrix: alphaMat, numSubsets: 8 });
    expect(resAlpha.pbo).toBeLessThan(0.05);
    expect(resAlpha.probOosLoss).toBeLessThan(0.05);
    expect(resAlpha.stochasticDominance.holdsSd2).toBe(true);
    expect(resAlpha.symmetryCheckMaxDiff).toBeLessThan(1e-10);

    // 3) Doc02 §5.2 "All-good pool" paradox: high PBO yet near-zero OOS loss!
    const allGoodMat = generateSyntheticStrategyMatrix({
      numPeriods: 480,
      numStrategies: 16,
      mode: 'all_good',
      alphaSharpeAnn: 2.5,
      seed: 19,
    });
    const resAllGood = computeCscvPbo({ returnsMatrix: allGoodMat, numSubsets: 8 });
    expect(resAllGood.pbo).toBeGreaterThan(0.25);
    expect(resAllGood.probOosLoss).toBeLessThan(0.05);

    // 4) Full S = 16 benchmark (12,870 combinations) runs cleanly and accurately
    const res16 = computeCscvPbo({ returnsMatrix: alphaMat, numSubsets: 16 });
    expect(res16.numCombinations).toBe(12870);
    expect(res16.pbo).toBeLessThan(0.05);
    expect(res16.symmetryCheckMaxDiff).toBeLessThan(1e-10);
  });

  it('exposes holdout peek contamination vs clean holdout and causal walk-forward', () => {
    const comp = simulateValidationComparison({
      peekAttempts: 80,
      trueEdgeSharpeAnn: 0,
      isLength: 280,
      testLength: 200,
      liveLength: 240,
      cscvSubsets: 8,
      seed: 2026,
    });

    // Peeking 80 times at the holdout set manufactures a fake high Test Sharpe that collapses Live
    expect(comp.contaminatedHoldout.testSharpeAnn).toBeGreaterThan(1.3);
    expect(comp.contaminatedHoldout.testSharpeAnn).toBeGreaterThan(
      comp.contaminatedHoldout.liveSharpeAnn + 0.8,
    );
    expect(comp.contaminatedHoldout.testSharpeAnn).toBeGreaterThan(
      comp.singleCleanHoldout.testSharpeAnn + 0.8,
    );

    // Walk-forward folds are strictly causal and chronological
    expect(comp.walkForward.windows.length).toBeGreaterThanOrEqual(3);
    for (let i = 0; i < comp.walkForward.windows.length; i++) {
      const w = comp.walkForward.windows[i];
      expect(w.trainStart).toBeLessThan(w.trainEnd);
      expect(w.trainEnd).toBe(w.testStart);
      expect(w.testStart).toBeLessThan(w.testEnd);
      if (i > 0) {
        expect(w.testStart).toBe(comp.walkForward.windows[i - 1].testEnd);
      }
    }

    // CSCV PBO flags the zero-edge selection process
    expect(comp.pboAudit.numCombinations).toBe(70);
    expect(comp.pboAudit.pbo).toBeGreaterThan(0.30);
  });

  it('aligns symmetric logit histogram bins cleanly at 0 and honors poolMode=all_good', () => {
    const mat = generateSyntheticStrategyMatrix({
      numPeriods: 600,
      numStrategies: 20,
      mode: 'pure_noise',
      seed: 102,
    });
    const res = computeCscvPbo({
      returnsMatrix: mat,
      numSubsets: 8,
      histogramBins: 14,
    });
    // Half of the 14 symmetric bins must end at exactly 0, and their total count matches PBO
    expect(res.logitHistogram[6].binEnd).toBeCloseTo(0, 12);
    expect(res.logitHistogram[7].binStart).toBeCloseTo(0, 12);
    const negBinCount = res.logitHistogram
      .filter((b) => b.binEnd <= 1e-12)
      .reduce((acc, b) => acc + b.count, 0);
    expect(negBinCount / res.numCombinations).toBeCloseTo(res.pbo, 10);

    // poolMode='all_good' grants every strategy real alpha so all paradigms achieve strong Live Sharpe
    const allGoodComp = simulateValidationComparison({
      peekAttempts: 20,
      trueEdgeSharpeAnn: 2.2,
      poolMode: 'all_good',
      isLength: 280,
      testLength: 200,
      liveLength: 240,
      wfTrainLength: 180,
      wfStepLength: 75,
      cscvSubsets: 8,
      seed: 2025,
    });
    expect(allGoodComp.singleCleanHoldout.liveSharpeAnn).toBeGreaterThan(1.0);
    expect(allGoodComp.walkForward.liveSharpeAnn).toBeGreaterThan(1.0);
  });
});

// ============================================================================
// Lesson 8: Kelly Sizing & Strict t-2 Vol Targeting (sizing.ts)
// ============================================================================
describe('Lesson 8: sizing.ts (Kelly, Estimation Error, Survival & Strict t-2 Vol Targeting)', () => {
  it('reproduces Doc04 §7.3 estimation error (+0.25 / 0 / -0.75) and Ex 7.2 S&P 500 numbers', () => {
    // Doc04 §7.3 Fig. 5: true drift is half of estimated (alpha_m = 0.5)
    expect(computeKellyEstimationError(0.5, 0.5)).toBeCloseTo(0.25, 10);
    expect(computeKellyEstimationError(1.0, 0.5)).toBeCloseTo(0.0, 10);
    expect(computeKellyEstimationError(1.5, 0.5)).toBeCloseTo(-0.75, 10);

    // Doc04 Ex 7.2 S&P 500: m=0.11, s=0.15, r=0.06
    const spIdeal = computeKellyGrowth({
      driftMu: 0.11,
      volatilitySigma: 0.15,
      riskFreeRate: 0.06,
      fractionMultiplier: 1.0,
    });
    expect(spIdeal.fStarIdeal).toBeCloseTo(2.222222, 4);
    expect(spIdeal.logGrowthEstimated).toBeCloseTo(0.115556, 5);

    // Unlevered buy-and-hold f = 1.0
    const spUnlev = computeKellyGrowth({
      driftMu: 0.11,
      volatilitySigma: 0.15,
      riskFreeRate: 0.06,
      explicitLeverage: 1.0,
    });
    expect(spUnlev.logGrowthEstimated).toBeCloseTo(0.09875, 6);

    // With borrowing spread r_b = 0.08 -> f* = 1.3333, g = 0.1000
    const spBorrow = computeKellyGrowth({
      driftMu: 0.11,
      volatilitySigma: 0.15,
      riskFreeRate: 0.06,
      borrowingRate: 0.08,
      fractionMultiplier: 1.0,
    });
    expect(spBorrow.fStarWithBorrow).toBeCloseTo(1.333333, 4);
    expect(spBorrow.logGrowthEstimated).toBeCloseTo(0.10, 6);

    // Borrowing spread kink pins f* = 1.0 when r < m - s^2 <= r_b
    const spKink = computeKellyGrowth({
      driftMu: 0.11,
      volatilitySigma: 0.15,
      riskFreeRate: 0.06,
      borrowingRate: 0.09,
    });
    expect(spKink.fStarWithBorrow).toBe(1.0);
  });

  it('reproduces Doc04 §7.4 drawdown probabilities, Ex 7.1 wait times, Ex 6.1/6.2 coins, and 2-asset singularity', () => {
    // r = 0, g(f*) = 0.10 -> e.g. m = 0.20, s = sqrt(0.20) so f* = 1, g* = 0.5 * 0.20 = 0.10
    const sigma = Math.sqrt(0.20);
    const full = computeKellyGrowth({
      driftMu: 0.20,
      volatilitySigma: sigma,
      riskFreeRate: 0,
      fractionMultiplier: 1.0,
    });
    const half = computeKellyGrowth({
      driftMu: 0.20,
      volatilitySigma: sigma,
      riskFreeRate: 0,
      fractionMultiplier: 0.5,
    });

    expect(full.perpetualHalvingProb).toBeCloseTo(0.5, 6);
    expect(full.probDoubleBeforeHalve).toBeCloseTo(2 / 3, 6);
    expect(full.waitTime2SigmaFixedAssetYears).toBeCloseTo(80, 4);

    expect(half.excessGrowthRetention).toBeCloseTo(0.75, 6);
    expect(half.perpetualHalvingProb).toBeCloseTo(0.125, 6);
    expect(half.probDoubleBeforeHalve).toBeCloseTo(8 / 9, 6);
    expect(half.waitTime2SigmaFixedAssetYears).toBeCloseTo(320 / 9, 4); // 35.56 yrs (Pitfall #11)

    // Doc04 Ex 6.1/6.2 symmetric two coins
    expect(computeTwoCoinKelly(0.1, 0)).toBeCloseTo(0.1 / 1.01, 5);
    expect(computeTwoCoinKelly(0.1, 1)).toBeCloseTo(0.05, 5);

    // Doc04 §8 collinearity singularity guard (BRK.A & BRK.B)
    const singular = computeTwoAssetKelly({
      mu1: 0.15,
      mu2: 0.15,
      sigma1: 0.2,
      sigma2: 0.2,
      correlation: 1.0,
    });
    expect(singular.isSingular).toBe(true);

    const capped = computeTwoAssetKelly({
      mu1: 0.20,
      mu2: 0.18,
      sigma1: 0.15,
      sigma2: 0.25,
      correlation: -0.1581,
      riskFreeRate: 0.05,
      maxGrossLeverage: 2.0,
    });
    expect(capped.isSingular).toBe(false);
    expect(capped.grossLeverage).toBeCloseTo(2.0, 6);
  });

  it('shows Half-Kelly risk advantage and Over-Kelly median collapse in 500-round survival experiment', () => {
    const sim = simulateKellySurvival({
      estimatedWinProb: 0.55,
      trueWinProb: 0.55,
      numRounds: 500,
      numTrials: 250,
      multipliers: [0.25, 0.5, 1.0, 1.5, 2.2],
      seed: 2026,
    });
    expect(sim.outcomes).toHaveLength(5);
    const half = sim.outcomes[1];
    const full = sim.outcomes[2];
    const x15 = sim.outcomes[3];
    const over = sim.outcomes[4];

    expect(half.representativeCurve).toHaveLength(501);
    expect(half.medianMaxDrawdown).toBeLessThan(full.medianMaxDrawdown);
    expect(half.drawdownOver50Rate).toBeLessThan(full.drawdownOver50Rate);
    // 1.5x Kelly shares similar theoretical growth to 0.5x Kelly (~75% of peak) but suffers
    // catastrophic drawdowns (>90% peak-to-trough vs ~50% for Half-Kelly) and much higher halving rate
    expect(x15.medianMaxDrawdown).toBeGreaterThan(0.9);
    expect(x15.medianMaxDrawdown).toBeGreaterThan(half.medianMaxDrawdown + 0.3);
    expect(x15.halvingRate).toBeGreaterThan(half.halvingRate);
    // 2.2x Over-Kelly (> 2x critical f_c) collapses in median wealth despite positive edge
    expect(over.theoreticalLogGrowthPerRound).toBeLessThan(0);
    expect(over.medianFinalWealth).toBeLessThan(0.6);
    expect(over.ruinRate).toBeGreaterThan(half.ruinRate);
  });

  it('enforces STRICT t-2 zero-lookahead invariance in applyVolTargeting', () => {
    const baseReturns = Array.from({ length: 120 }, (_, i) => ((i % 7) - 3) * 0.004 + 0.0005);
    const baseline = applyVolTargeting(baseReturns, {
      targetAnnualVol: 0.10,
      ewmaHalfLife: 20,
      maxLeverage: 3.0,
    });

    const probeT = 60;
    const mutated = [...baseReturns];
    // Violently corrupt r_{t-1}, r_t, and all future returns k >= t
    mutated[probeT - 1] = -0.35;
    mutated[probeT] = +0.40;
    for (let k = probeT + 1; k < mutated.length; k++) {
      mutated[k] = k % 2 === 0 ? 0.25 : -0.25;
    }

    const afterMutation = applyVolTargeting(mutated, {
      targetAnnualVol: 0.10,
      ewmaHalfLife: 20,
      maxLeverage: 3.0,
    });

    // Every weight up to and including probeT MUST be bit-for-bit identical!
    for (let i = 0; i <= probeT; i++) {
      expect(afterMutation.weights[i]).toBe(baseline.weights[i]);
    }
    // And weight at probeT + 1 MUST respond to the shock at probeT - 1!
    expect(afterMutation.weights[probeT + 1]).not.toBe(baseline.weights[probeT + 1]);
  });

  it('contrasts Risk Asset vs Non-Risk Asset volatility targeting per Doc06', () => {
    const risk = simulateVolTargeting({
      assetRegime: 'risk_asset',
      targetAnnualVol: 0.10,
      ewmaHalfLife: 20,
      numDays: 1260,
      seed: 100,
    });
    expect(risk.leverageEffectCorr).toBeLessThan(0);
    expect(risk.implicitMomentumCorr).toBeGreaterThan(0);
    expect(risk.volTargeted.sharpeAnn).toBeGreaterThan(risk.unscaled.sharpeAnn);
    expect(risk.volTargeted.maxDrawdown).toBeLessThan(risk.unscaled.maxDrawdown);
    expect(risk.volTargeted.volOfVolAnn).toBeLessThan(risk.unscaled.volOfVolAnn);

    const nonRisk = simulateVolTargeting({
      assetRegime: 'non_risk_asset',
      targetAnnualVol: 0.10,
      ewmaHalfLife: 20,
      numDays: 1260,
      seed: 100,
    });
    // Non-risk asset still slashes Vol-of-Vol, without guaranteeing higher Sharpe
    expect(nonRisk.volTargeted.volOfVolAnn).toBeLessThan(nonRisk.unscaled.volOfVolAnn);
    expect(nonRisk.volTargeted.sharpeAnn).toBeLessThanOrEqual(nonRisk.unscaled.sharpeAnn);

    // Multi-seed statistical check confirming systematic Sharpe divergence between regimes
    const seeds = [1, 42, 100, 202, 2026];
    let riskSrDelta = 0;
    let nonRiskSrDelta = 0;
    for (const s of seeds) {
      const rSim = simulateVolTargeting({ assetRegime: 'risk_asset', seed: s });
      const nrSim = simulateVolTargeting({ assetRegime: 'non_risk_asset', seed: s });
      riskSrDelta += rSim.volTargeted.sharpeAnn - rSim.unscaled.sharpeAnn;
      nonRiskSrDelta += nrSim.volTargeted.sharpeAnn - nrSim.unscaled.sharpeAnn;
    }
    expect(riskSrDelta / seeds.length).toBeGreaterThan(0.2);
    expect(nonRiskSrDelta / seeds.length).toBeLessThan(0);
  });
});

// ============================================================================
// Lesson 9: Strategy Families & Low-Correlation Portfolios (strategies.ts)
// ============================================================================
describe('Lesson 9: strategies.ts (Trend Saturation, OU Half-Life, Regimes & Correlation)', () => {
  it('reproduces Doc08 Eq. 3 tanh saturation and Doc07 Table C.4 OU half-lives', () => {
    expect(trendExpectedReturn(0)).toBeCloseTo(0.02, 10);
    expect(trendExpectedReturn(100)).toBeCloseTo(0.02 + 0.075 * 0.89, 8);
    expect(trendExpectedReturn(-100)).toBeCloseTo(0.02 - 0.075 * 0.89, 8);

    // Numerical derivative at origin equals b = 0.075
    const eps = 1e-6;
    const slope0 = (trendExpectedReturn(eps) - trendExpectedReturn(-eps)) / (2 * eps);
    expect(slope0).toBeCloseTo(0.075, 5);

    // Doc07 Table C.4 empirical half-lives
    expect(ouHalfLife(phiFromHalfLife(1.68))).toBeCloseTo(1.68, 6);
    expect(ouHalfLife(phiFromHalfLife(9.53))).toBeCloseTo(9.53, 6);
    expect(DOC07_BASIS_HALF_LIVES.BTC.phiHourly).toBeCloseTo(0.6619, 3);
    expect(DOC07_BASIS_HALF_LIVES.DOGE.phiHourly).toBeCloseTo(0.9299, 3);
    expect(ouHalfLife(0.995)).toBeCloseTo(138.28, 1);

    const basisSim = simulateBasisMeanReversion({ halfLifeSteps: 1.68, initialDeviationBps: 40 });
    expect(basisSim.expectedPathBps[0]).toBeCloseTo(40, 6);
    expect(basisSim.expectedPathBps[2]).toBeLessThan(20); // decayed past half-life by step 2

    const cfmSigs = computeCfmTrendSignals([100, 102, 105, 108, 112, 117], 3);
    expect(cfmSigs[5]).toBeGreaterThan(0);
  });

  it('proves regime specialization: Trend wins trends & crashes, Mean Reversion wins chop', () => {
    const trending = simulateStrategyRegimes({ regime: 'trending', seed: 909 });
    expect(trending.trend.sharpeAnn).toBeGreaterThan(1.0);
    expect(trending.trend.sharpeAnn).toBeGreaterThan(trending.meanReversion.sharpeAnn + 1.0);

    const choppy = simulateStrategyRegimes({ regime: 'choppy_range', seed: 909 });
    expect(choppy.meanReversion.sharpeAnn).toBeGreaterThan(0.8);
    expect(choppy.meanReversion.sharpeAnn).toBeGreaterThan(choppy.trend.sharpeAnn + 0.8);

    const crash = simulateStrategyRegimes({ regime: 'crash_whipsaw', seed: 909 });
    expect(crash.trend.totalReturn).toBeGreaterThan(crash.buyAndHold.totalReturn);
    expect(crash.trend.maxDrawdown).toBeLessThan(crash.buyAndHold.maxDrawdown);
    expect(crash.trend.sharpeAnn).toBeGreaterThan(crash.meanReversion.sharpeAnn);

    const mixed = simulateStrategyRegimes({ regime: 'mixed_cycle', seed: 909 });
    expect(mixed.trendMrCorrelation).toBeLessThan(0.25);
    expect(mixed.combined.maxDrawdown).toBeLessThan(mixed.buyAndHold.maxDrawdown);
  });

  it('proves exact diversification Sharpe multiplier, asymptotic cap, negative rho Cholesky & MaxDD drop', () => {
    // K = 4, rho = 0, SR1 = 0.40 => SRp = 0.80
    expect(analyticalSharpeMultiplier(4, 0)).toBeCloseTo(2.0, 10);
    expect(0.4 * analyticalSharpeMultiplier(4, 0)).toBeCloseTo(0.8, 10);
    // rho = 1 => multiplier = 1.0 (no diversification benefit)
    expect(analyticalSharpeMultiplier(8, 1)).toBeCloseTo(1.0, 10);

    // Monotonic increase in K for rho = 0.25, bounded above by 1 / sqrt(0.25) = 2.0
    let prevM = 0;
    for (const k of [1, 2, 4, 8, 50, 500]) {
      const m = analyticalSharpeMultiplier(k, 0.25);
      expect(m).toBeGreaterThan(prevM);
      expect(m).toBeLessThan(2.0);
      prevM = m;
    }

    // General portfolio Sharpe formula check
    const genSr = generalPortfolioSharpe(
      [0.5, 0.5],
      [0.10, 0.10],
      [
        [0.04, 0],
        [0, 0.04],
      ],
    );
    expect(genSr).toBeCloseTo(0.5 * Math.SQRT2, 8);

    // Simulated uncorrelated 6-strategy portfolio cuts MaxDD significantly
    const port0 = simulateCorrelationPortfolio({
      numStrategies: 6,
      pairwiseCorr: 0,
      singleSharpeAnn: 0.6,
      numBars: 750,
      seed: 999,
    });
    expect(port0.analyticalMultiplier).toBeCloseTo(Math.sqrt(6), 8);
    expect(port0.portfolio.maxDrawdown).toBeLessThan(port0.avgSingleMaxDrawdown);
    expect(port0.maxDrawdownReductionPct).toBeGreaterThan(0.35);

    // Negative correlation (rho = -0.25 for K = 4) works cleanly via Cholesky
    const portNeg = simulateCorrelationPortfolio({
      numStrategies: 4,
      pairwiseCorr: -0.25,
      singleSharpeAnn: 0.6,
      seed: 999,
    });
    expect(portNeg.analyticalMultiplier).toBeCloseTo(4.0, 6);
    expect(Number.isFinite(portNeg.portfolio.sharpeAnn)).toBe(true);
    expect(portNeg.portfolio.maxDrawdown).toBeLessThan(port0.avgSingleMaxDrawdown);
  });
});

// ============================================================================
// Lesson 10: Coles Frechet GEV Margins & Risk Guardrails Cockpit (riskGuardrails.ts)
// ============================================================================
describe('Lesson 10: riskGuardrails.ts (Coles Frechet GEV, Implied Leverage & Risk Cockpit)', () => {
  it('reproduces ALL Doc09 Tables 2 & 3 Coles Frechet GEV optimal margin benchmarks', () => {
    const longP = DOC09_GEV_PRESETS['1d_inverse_long'];
    expect(computeGevMargin({ ...longP, exceedanceProb: 0.1 }).marginPct).toBeCloseTo(12.98, 2);
    expect(computeGevMargin({ ...longP, exceedanceProb: 0.05 }).marginPct).toBeCloseTo(17.55, 2);
    expect(computeGevMargin({ ...longP, exceedanceProb: 0.01 }).marginPct).toBeCloseTo(32.56, 2);
    expect(computeGevMargin({ ...longP, exceedanceProb: 0.001 }).marginPct).toBeCloseTo(72.11, 2);

    const shortP = DOC09_GEV_PRESETS['1d_inverse_short'];
    expect(computeGevMargin({ ...shortP, exceedanceProb: 0.1 }).marginPct).toBeCloseTo(11.14, 2);
    expect(computeGevMargin({ ...shortP, exceedanceProb: 0.05 }).marginPct).toBeCloseTo(13.82, 2);
    expect(computeGevMargin({ ...shortP, exceedanceProb: 0.01 }).marginPct).toBeCloseTo(21.01, 2);
    expect(computeGevMargin({ ...shortP, exceedanceProb: 0.001 }).marginPct).toBeCloseTo(34.50, 2);

    const stdShort = DOC09_GEV_PRESETS['1d_standard_short'];
    expect(computeGevMargin({ ...stdShort, exceedanceProb: 0.01 }).marginPct).toBeCloseTo(26.29, 2);
    expect(computeGevMargin({ ...stdShort, exceedanceProb: 0.001 }).marginPct).toBeCloseTo(48.18, 2);

    const common = DOC09_GEV_PRESETS['1d_inverse_common'];
    expect(computeGevMargin({ ...common, exceedanceProb: 0.01 }).marginPct).toBeCloseTo(26.10, 2);
    expect(computeGevMargin({ ...common, exceedanceProb: 0.001 }).marginPct).toBeCloseTo(49.39, 2);

    // Smooth Gumbel limit at tau = 0
    const gumbel = computeGevMargin({ mu: 4.0, sigma: 2.5, tau: 0, exceedanceProb: 0.01 });
    const nearGumbel = computeGevMargin({ mu: 4.0, sigma: 2.5, tau: 1e-6, exceedanceProb: 0.01 });
    expect(gumbel.tailType).toBe('gumbel');
    expect(gumbel.marginPct).toBeCloseTo(nearGumbel.marginPct, 3);
  });

  it('proves Normal VaR underestimates crypto optimal margin by >50% even when block-aligned', () => {
    const longP = DOC09_GEV_PRESETS['1d_inverse_long'];
    const gev1Pct = computeGevMargin({ ...longP, exceedanceProb: 0.01 }).marginPct;

    // Single-period Normal (Doc09 Table 3 parentheses: 11.22%)
    const normSingle = computeNormalMargin({
      meanPct: longP.normalMeanPct,
      stdPct: longP.normalStdPct,
      exceedanceProb: 0.01,
      blockPeriods: 1,
      side: 'long',
    });
    expect(normSingle.marginPct).toBeCloseTo(11.22, 1);

    // 10-day block-aligned Normal (Pitfall #6: ~14.86%)
    const normAligned = computeNormalMargin({
      meanPct: longP.normalMeanPct,
      stdPct: longP.normalStdPct,
      exceedanceProb: 0.01,
      blockPeriods: 10,
      side: 'long',
    });
    expect(normAligned.marginPct).toBeCloseTo(14.86, 1);

    // Both strictly less than half of GEV 32.56% (>50% underestimation!)
    expect(normSingle.marginPct).toBeLessThan(gev1Pct * 0.5);
    expect(normAligned.marginPct).toBeLessThan(gev1Pct * 0.5);

    // Red-team regression: 1d_standard_short Normal VaR matches Doc09 Table 3 (p.20, Panel A Short):
    // 5.37% (p=0.1), 6.99% (p=0.05), 10.02% (p=0.01), 13.43% (p=0.001)
    const stdShort = DOC09_GEV_PRESETS['1d_standard_short'];
    const expectedTable3: Array<[number, number]> = [
      [0.1, 5.37],
      [0.05, 6.99],
      [0.01, 10.02],
      [0.001, 13.43],
    ];
    for (const [p, expectedPct] of expectedTable3) {
      const m = computeNormalMargin({
        meanPct: stdShort.normalMeanPct,
        stdPct: stdShort.normalStdPct,
        exceedanceProb: p,
        blockPeriods: 1,
        side: 'short',
      });
      expect(m.marginPct).toBeCloseTo(expectedPct, 1);
    }
  });

  it('reproduces Doc09 Eq. 4.3 implied minimal leverage and liquidation cascade amplification', () => {
    expect(impliedMinLeverage(-0.0164, 'long').rawLeverage).toBeCloseTo(59.98, 1);
    expect(impliedMinLeverage(-0.5, 'long').rawLeverage).toBeCloseTo(1.0, 6);
    expect(impliedMinLeverage(0.05, 'short').rawLeverage).toBeCloseTo(21.0, 6);

    const cascade = simulateLiquidationCascade({
      buckets: [
        { leverage: 50, notionalShare: 0.25 },
        { leverage: 20, notionalShare: 0.25 },
        { leverage: 10, notionalShare: 0.25 },
        { leverage: 3, notionalShare: 0.25 },
      ],
      initialShockPct: -0.04,
      impactCoeff: 0.45,
    });
    expect(cascade.rounds.length).toBeGreaterThanOrEqual(2);
    expect(cascade.finalPriceDropPct).toBeLessThan(-0.04); // secondary cascade deepens crash
    expect(cascade.totalLiquidatedOiRatio).toBeGreaterThan(0.5);
    expect(cascade.survivingLeverageMax).toBeLessThanOrEqual(3);
  });

  it('proves guardrail survival dominance in Black Thursday -50% crash & disconnect shock', () => {
    const cockpit = simulateRiskCockpit({
      initialCapital: 100_000,
      desiredLeverage: 15,
      scenario: 'black_thursday_50',
      guardrails: {
        hardLeverageCap: { enabled: true, maxLeverage: 3 },
        dailyLossKillSwitch: { enabled: true, maxDailyLossPct: 0.05 },
        drawdownDeriskLadder: { enabled: true, tier1Dd: 0.10, tier1Scale: 0.5, tier2Dd: 0.18, tier2Scale: 0.25 },
        exchangeReduceOnlyStop: { enabled: true, stopLossMovePct: 0.08 },
      },
    });

    // Naked 15x gets completely wiped out
    expect(cockpit.naked.liquidated).toBe(true);
    expect(cockpit.naked.finalEquity).toBe(0);
    expect(cockpit.naked.maxDrawdown).toBe(1.0);
    expect(cockpit.naked.adlCascadeHazard).toBe(true);

    // Guardrail-protected account survives intact with >85% capital preserved
    expect(cockpit.protected.liquidated).toBe(false);
    expect(cockpit.protected.finalEquity).toBeGreaterThan(85_000);
    expect(cockpit.protected.maxDrawdown).toBeLessThan(0.15);
    expect(cockpit.capitalSaved).toBeGreaterThan(85_000);
    expect(cockpit.triggeredEvents.length).toBeGreaterThanOrEqual(2);

    // Demonstrate API disconnect danger when exchange-side Reduce-Only stop is DISABLED
    const noExStop = simulateRiskCockpit({
      initialCapital: 100_000,
      desiredLeverage: 5,
      scenario: 'black_thursday_50',
      disconnectWindow: { startBar: 8, endBar: 19 },
      guardrails: {
        hardLeverageCap: { enabled: true, maxLeverage: 3 },
        dailyLossKillSwitch: { enabled: true, maxDailyLossPct: 0.05 },
        drawdownDeriskLadder: { enabled: true },
        exchangeReduceOnlyStop: { enabled: false },
      },
    });
    expect(noExStop.triggeredEvents.some((e) => e.guardrail === 'disconnect_blocked')).toBe(true);
    // Without exchange-side stop during an immediate disconnect, even 3x leverage gets crushed by -50% cascade!
    expect(noExStop.protected.liquidated).toBe(true);

    // Turning ON exchange-side Reduce-Only stop saves the exact same disconnect scenario!
    const withExStop = simulateRiskCockpit({
      initialCapital: 100_000,
      desiredLeverage: 5,
      scenario: 'black_thursday_50',
      disconnectWindow: { startBar: 8, endBar: 19 },
      guardrails: {
        hardLeverageCap: { enabled: true, maxLeverage: 3 },
        dailyLossKillSwitch: { enabled: true, maxDailyLossPct: 0.05 },
        drawdownDeriskLadder: { enabled: true },
        exchangeReduceOnlyStop: { enabled: true, stopLossMovePct: 0.08 },
      },
    });
    expect(withExStop.triggeredEvents.some((e) => e.guardrail === 'exchange_reduce_only')).toBe(true);
    expect(withExStop.protected.liquidated).toBe(false);
    expect(withExStop.protected.finalEquity).toBeGreaterThan(70_000);

    // Sim10 calibrated "仅本地风控 (看断网击穿)" preset (6x, no hard cap, no exchange stop, early disconnect 8h-19h)
    const sim10LocalOnly = simulateRiskCockpit({
      initialCapital: 100_000,
      desiredLeverage: 6,
      scenario: 'black_thursday_50',
      disconnectWindow: { startBar: 8, endBar: 19 },
      guardrails: {
        hardLeverageCap: { enabled: false, maxLeverage: 3 },
        dailyLossKillSwitch: { enabled: true, maxDailyLossPct: 0.05 },
        drawdownDeriskLadder: { enabled: true, tier1Dd: 0.1, tier1Scale: 0.5, tier2Dd: 0.18, tier2Scale: 0.25 },
        exchangeReduceOnlyStop: { enabled: false, stopLossMovePct: 0.08 },
      },
    });
    expect(sim10LocalOnly.triggeredEvents.some((e) => e.guardrail === 'disconnect_blocked')).toBe(true);
    expect(sim10LocalOnly.protected.liquidated).toBe(true);

    // Enabling only Exchange-Side Reduce-Only Stop on the exact same 6x early-disconnect scenario rescues survival
    const sim10ExRescued = simulateRiskCockpit({
      initialCapital: 100_000,
      desiredLeverage: 6,
      scenario: 'black_thursday_50',
      disconnectWindow: { startBar: 8, endBar: 19 },
      guardrails: {
        hardLeverageCap: { enabled: false, maxLeverage: 3 },
        dailyLossKillSwitch: { enabled: true, maxDailyLossPct: 0.05 },
        drawdownDeriskLadder: { enabled: true, tier1Dd: 0.1, tier1Scale: 0.5, tier2Dd: 0.18, tier2Scale: 0.25 },
        exchangeReduceOnlyStop: { enabled: true, stopLossMovePct: 0.08 },
      },
    });
    expect(sim10ExRescued.triggeredEvents.some((e) => e.guardrail === 'exchange_reduce_only')).toBe(true);
    expect(sim10ExRescued.protected.liquidated).toBe(false);
    expect(sim10ExRescued.protected.finalEquity).toBeGreaterThan(45_000);
  });
});
