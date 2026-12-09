/**
 * Module 4: Central Bank Toolbox — Ample-Reserves Corridor, Fed Balance Sheet Identity,
 * Taylor Rule Benchmark & Lagged Monetary Transmission
 *
 * Epistemic grounding:
 * - [会计/数学恒等式与央行硬机制] Ample-reserves corridor `ON RRP <= EFFR <= Discount Rate`
 *   (explicitly avoiding OpenStax p.381 erratum!) and Fed Balance Sheet identity Box 3.5 (2020-06-24):
 *   `[Doc04-Fed-Explained, p.29, 39-47]`.
 * - [实证统计规律] Long and variable monetary policy lags (1–3 years / several quarters or more):
 *   `[Doc03-OpenStax-Macro3e, p.386-387]`, `[Doc04-Fed-Explained, p.30-31]`.
 * - [学派争议/经验法则] Taylor Rule policy benchmark (`taylorRuleBenchmark`): explicitly tagged as an
 *   external standard macroeconomic teaching benchmark (NOT printed in Doc01–Doc06; Section 0.3 & 4.4).
 */

export type ReserveRegime = 'scarce' | 'transitional' | 'ample';

export interface ReserveDemandPoint {
  /** Normalized reserve supply relative to ample-reserves threshold (1.0 = ample knee). */
  reserveSupplyRatio: number;
  effr: number;
  regime: ReserveRegime;
}

export interface AmpleReservesCorridorResult {
  iorb: number;
  onRrp: number;
  discountRate: number;
  reserveSupplyRatio: number;
  /** Effective Federal Funds Rate (strictly bounded: onRrp <= effr <= discountRate). */
  effr: number;
  regime: ReserveRegime;
  spreadToIorbBps: number;
  spreadToOnRrpBps: number;
  spreadToDiscountBps: number;
  /** Local derivative d(EFFR)/d(reserveSupplyRatio) (<= 0; steep when scarce, near 0 when ample). */
  slopeAtOperatingPoint: number;
  /** True iff ON RRP <= EFFR <= Discount Rate strictly holds. */
  isCorridorValid: boolean;
  /** Full downward-sloping reserve demand curve points for SVG visualization. */
  demandCurvePoints: ReserveDemandPoint[];
}

export interface FedAssets {
  treasuries: number;
  mbs: number;
  other: number;
}

export interface FedNonReserveLiabilities {
  currency: number;
  tga: number;
  other: number;
}

export interface FedBalanceSheetResult {
  assets: FedAssets;
  nonReserveLiab: FedNonReserveLiabilities;
  totalAssets: number;
  totalNonReserveLiab: number;
  /** Exact accounting residual: totalAssets - totalNonReserveLiab. */
  reserves: number;
  /** Residual check: totalAssets - (reserves + totalNonReserveLiab) === 0. */
  identityResidual: number;
  reservesShareOfAssets: number;
  /** True when reserves dip near/below the ~$1,500B Sept 2019 ample-reserves stress threshold (`[Doc04, p.44-46]`). */
  ampleReserveStressWarning: boolean;
}

export interface FedBalanceSheetShock {
  qeTreasuriesDelta?: number;
  qeMbsDelta?: number;
  otherAssetsDelta?: number;
  currencyDelta?: number;
  tgaDelta?: number;
  otherLiabDelta?: number;
}

export interface FedBalanceSheetScenarioResult {
  before: FedBalanceSheetResult;
  after: FedBalanceSheetResult;
  assetsDelta: number;
  nonReserveLiabDelta: number;
  reservesDelta: number;
}

export interface TaylorRuleResult {
  /** Source-honesty tag: external heuristic benchmark, not an accounting identity or Doc01-06 theorem. */
  epistemicTag: 'school-debate-heuristic';
  rawRate: number;
  clampedRate: number;
  isElbBinding: boolean;
  /** Implied ex-post real policy rate (clampedRate - inflation). */
  realPolicyRate: number;
  /** Slope d(i)/d(pi) = 1 + wPi. */
  inflationResponseSlope: number;
  /** Taylor Principle requires d(i)/d(pi) > 1 (i.e. wPi > 0) so higher inflation raises the real rate. */
  satisfiesTaylorPrinciple: boolean;
}

export interface LaggedTransmissionPoint {
  quarter: number;
  yearsElapsed: number;
  policyRateShockPp: number;
  effectiveImpulseWeight: number;
  outputGap: number;
  inflation: number;
  /** Stylized Okun's-law unemployment gap change (-0.5 * outputGap, heuristic). */
  unemploymentDeltaPp: number;
}

export interface LaggedTransmissionResult {
  epistemicTag: 'empirical-stylized-model';
  initialInflation: number;
  initialGap: number;
  rateShockBps: number;
  lagQuarters: number;
  horizonQuarters: number;
  points: LaggedTransmissionPoint[];
  peakOutputImpactQuarter: number;
  peakOutputImpactGap: number;
  finalGap: number;
  finalInflation: number;
  inflationChangeAtHorizon: number;
  /** True when tightening drives deep contraction (gap < -2.5%) or inflation undershoots below 1.0%, or easing overheats (gap > 2.5%). */
  overshootRisk: boolean;
  overshootReason: string | null;
}

/**
 * Federal Reserve Box 3.5 official balance sheet baseline as of June 24, 2020 (in $ billions)
 * (`[Doc04-Fed-Explained, p.47]`):
 * Total Assets = $7,082B -> Reserves = $2,938B.
 */
export const FED_BOX_35_BASELINE_2020_06_24: {
  assets: FedAssets;
  nonReserveLiab: FedNonReserveLiabilities;
} = {
  assets: {
    treasuries: 4197,
    mbs: 1946,
    other: 939,
  },
  nonReserveLiab: {
    currency: 1915,
    tga: 1587,
    other: 642,
  },
};

/** Sept 2019 repo stress reserve threshold (~$1.5T / ~7% of GDP `[Doc04, p.44-46]`). */
export const SEPT_2019_RESERVE_STRESS_THRESHOLD_B = 1500;

function classifyReserveRegime(reserveSupplyRatio: number): ReserveRegime {
  if (reserveSupplyRatio < 0.85) return 'scarce';
  if (reserveSupplyRatio < 1.1) return 'transitional';
  return 'ample';
}

function evaluateReserveDemandEffr(
  iorb: number,
  onRrp: number,
  discountRate: number,
  x: number,
): number {
  // Smooth, strictly decreasing C^1 curve bounded strictly inside [onRrp, discountRate]:
  // - For x < 0.85 (scarce): steep scarcity premium rises toward discountRate ceiling.
  // - For x >= 1.10 (ample): flat floor hovering between onRrp and iorb.
  const floorShare = 1 / (1 + Math.exp(3.5 * (x - 1.15)));
  const scarcityShare = 1 / (1 + Math.exp(8.0 * (x - 0.55)));
  const raw =
    onRrp +
    (iorb - onRrp) * floorShare +
    (discountRate - iorb) * scarcityShare;
  return Math.min(discountRate, Math.max(onRrp, raw));
}

/**
 * Models the Fed's modern ample-reserves interest rate corridor (`[Doc04-Fed-Explained, p.29, 39-46]`):
 *   ON RRP <= EFFR <= Discount Window (Primary Credit) Rate
 *
 * Rejects inverted corridors (`discountRate < iorb` or `iorb < onRrp`), safeguarding against
 * OpenStax p.381 Erratum #1.
 */
export function ampleReservesCorridor(
  iorb: number,
  onRrp: number,
  discountRate: number,
  reserveSupplyRatio: number,
): AmpleReservesCorridorResult {
  if (
    !Number.isFinite(iorb) ||
    !Number.isFinite(onRrp) ||
    !Number.isFinite(discountRate) ||
    !Number.isFinite(reserveSupplyRatio)
  ) {
    throw new Error('All corridor parameters must be finite numbers');
  }
  if (onRrp > iorb + 1e-12) {
    throw new Error('Invalid corridor: ON RRP floor cannot exceed IORB');
  }
  if (iorb > discountRate + 1e-12) {
    throw new Error('Invalid corridor: Discount Window ceiling cannot be below IORB');
  }
  if (reserveSupplyRatio <= 0) {
    throw new Error('reserveSupplyRatio must be strictly positive');
  }

  const effr = evaluateReserveDemandEffr(iorb, onRrp, discountRate, reserveSupplyRatio);
  const h = 1e-4;
  const xLow = Math.max(1e-4, reserveSupplyRatio - h);
  const xHigh = reserveSupplyRatio + h;
  const slopeAtOperatingPoint =
    (evaluateReserveDemandEffr(iorb, onRrp, discountRate, xHigh) -
      evaluateReserveDemandEffr(iorb, onRrp, discountRate, xLow)) /
    (xHigh - xLow);

  const curvePoints: ReserveDemandPoint[] = [];
  const xMin = 0.05;
  const xMax = Math.max(2.4, reserveSupplyRatio + 0.3);
  const numPts = 48;
  for (let i = 0; i < numPts; i++) {
    const x = xMin + ((xMax - xMin) * i) / (numPts - 1);
    curvePoints.push({
      reserveSupplyRatio: x,
      effr: evaluateReserveDemandEffr(iorb, onRrp, discountRate, x),
      regime: classifyReserveRegime(x),
    });
  }

  const isCorridorValid = effr >= onRrp - 1e-12 && effr <= discountRate + 1e-12;

  return {
    iorb,
    onRrp,
    discountRate,
    reserveSupplyRatio,
    effr,
    regime: classifyReserveRegime(reserveSupplyRatio),
    spreadToIorbBps: (effr - iorb) * 10000,
    spreadToOnRrpBps: (effr - onRrp) * 10000,
    spreadToDiscountBps: (effr - discountRate) * 10000,
    slopeAtOperatingPoint,
    isCorridorValid,
    demandCurvePoints: curvePoints,
  };
}

/**
 * Exact Federal Reserve balance sheet identity (`[Doc04-Fed-Explained, p.47 Box 3.5]`):
 *   Reserves === Total Assets - (Currency + TGA + Other Liabilities & Capital)
 */
export function fedBalanceSheetIdentity(
  assets: FedAssets,
  nonReserveLiab: FedNonReserveLiabilities,
): FedBalanceSheetResult {
  const vals = [
    assets.treasuries,
    assets.mbs,
    assets.other,
    nonReserveLiab.currency,
    nonReserveLiab.tga,
    nonReserveLiab.other,
  ];
  if (vals.some((v) => !Number.isFinite(v))) {
    throw new Error('All Federal Reserve balance sheet components must be finite numbers');
  }

  const totalAssets = assets.treasuries + assets.mbs + assets.other;
  const totalNonReserveLiab =
    nonReserveLiab.currency + nonReserveLiab.tga + nonReserveLiab.other;
  const reserves = totalAssets - totalNonReserveLiab;
  const identityResidual = totalAssets - (reserves + totalNonReserveLiab);

  return {
    assets: { ...assets },
    nonReserveLiab: { ...nonReserveLiab },
    totalAssets,
    totalNonReserveLiab,
    reserves,
    identityResidual,
    reservesShareOfAssets: totalAssets > 0 ? reserves / totalAssets : 0,
    ampleReserveStressWarning: reserves <= SEPT_2019_RESERVE_STRESS_THRESHOLD_B,
  };
}

/**
 * Applies a QE, QT, currency-growth, or Treasury TGA-drain shock to the Fed balance sheet
 * and computes the exact change in bank reserves.
 */
export function applyFedBalanceSheetShock(
  shock: FedBalanceSheetShock,
  baselineAssets: FedAssets = FED_BOX_35_BASELINE_2020_06_24.assets,
  baselineNonReserveLiab: FedNonReserveLiabilities = FED_BOX_35_BASELINE_2020_06_24.nonReserveLiab,
): FedBalanceSheetScenarioResult {
  const before = fedBalanceSheetIdentity(baselineAssets, baselineNonReserveLiab);
  const afterAssets: FedAssets = {
    treasuries: baselineAssets.treasuries + (shock.qeTreasuriesDelta ?? 0),
    mbs: baselineAssets.mbs + (shock.qeMbsDelta ?? 0),
    other: baselineAssets.other + (shock.otherAssetsDelta ?? 0),
  };
  const afterNonReserveLiab: FedNonReserveLiabilities = {
    currency: baselineNonReserveLiab.currency + (shock.currencyDelta ?? 0),
    tga: baselineNonReserveLiab.tga + (shock.tgaDelta ?? 0),
    other: baselineNonReserveLiab.other + (shock.otherLiabDelta ?? 0),
  };
  const after = fedBalanceSheetIdentity(afterAssets, afterNonReserveLiab);

  return {
    before,
    after,
    assetsDelta: after.totalAssets - before.totalAssets,
    nonReserveLiabDelta: after.totalNonReserveLiab - before.totalNonReserveLiab,
    reservesDelta: after.reserves - before.reserves,
  };
}

/**
 * Taylor Rule policy rate benchmark (`[学派争议/经验法则]`, external standard teaching reference):
 *   i_raw = r* + pi + w_pi * (pi - pi*) + w_y * (y - y*)
 *   i_clamped = max(elb, i_raw)
 *
 * Note: Linear and scale-homogeneous — pass all rate/gap arguments uniformly in percentage points
 * (e.g., `2.0` for 2%) OR uniformly in decimals (`0.02`); outputs match the input unit.
 */
export function taylorRuleBenchmark(
  rStar: number,
  inflation: number,
  targetInflation: number,
  outputGap: number,
  wPi = 0.5,
  wY = 0.5,
  elb = 0,
): TaylorRuleResult {
  const vals = [rStar, inflation, targetInflation, outputGap, wPi, wY, elb];
  if (vals.some((v) => !Number.isFinite(v))) {
    throw new Error('All Taylor Rule inputs must be finite numbers');
  }

  const rawRate =
    rStar + inflation + wPi * (inflation - targetInflation) + wY * outputGap;
  const clampedRate = Math.max(elb, rawRate);
  const isElbBinding = rawRate < elb;
  const realPolicyRate = clampedRate - inflation;
  const inflationResponseSlope = 1 + wPi;

  return {
    epistemicTag: 'school-debate-heuristic',
    rawRate,
    clampedRate,
    isElbBinding,
    realPolicyRate,
    inflationResponseSlope,
    satisfiesTaylorPrinciple: inflationResponseSlope > 1,
  };
}

/**
 * Stylized quarterly monetary transmission model demonstrating 1–3 year lags
 * (`[Doc03-OpenStax-Macro3e, p.387]`, `[Doc04-Fed-Explained, p.30-31]`),
 * the short-run Phillips curve tradeoff, and policy overshoot risk.
 *
 * Units: `initialInflation` and `initialGap` in percentage points (e.g. `6.0`, `1.0`);
 * `rateShockBps` in basis points (e.g. `+300` for a +3.00 pp tightening shock).
 */
export function simulateLaggedTransmission(
  initialInflation: number,
  initialGap: number,
  rateShockBps: number,
  lagQuarters = 4,
  horizonQuarters = 16,
): LaggedTransmissionResult {
  if (
    !Number.isFinite(initialInflation) ||
    !Number.isFinite(initialGap) ||
    !Number.isFinite(rateShockBps) ||
    !Number.isFinite(lagQuarters) ||
    !Number.isFinite(horizonQuarters)
  ) {
    throw new Error('All lagged transmission inputs must be finite numbers');
  }
  const safeLag = Math.max(1, Math.min(12, Math.round(lagQuarters)));
  const safeHorizon = Math.max(4, Math.min(40, Math.round(horizonQuarters)));

  const rateShockPp = rateShockBps / 100;
  const gapPersistence = 0.72;
  const isSensitivity = 0.28;
  const phillipsSlope = 0.18;

  const points: LaggedTransmissionPoint[] = [
    {
      quarter: 0,
      yearsElapsed: 0,
      policyRateShockPp: rateShockPp,
      effectiveImpulseWeight: 0,
      outputGap: initialGap,
      inflation: initialInflation,
      unemploymentDeltaPp: -0.5 * initialGap,
    },
  ];

  let prevGap = initialGap;
  let prevInflation = initialInflation;
  let peakOutputImpactQuarter = 0;
  let peakOutputImpactGap = initialGap;

  for (let q = 1; q <= safeHorizon; q++) {
    // Hump-shaped monetary impulse kernel peaking exactly at q = safeLag
    const u = q / safeLag;
    const weight = u * Math.exp(1 - u);

    const nextGap =
      gapPersistence * prevGap - isSensitivity * rateShockPp * weight;
    const nextInflation = prevInflation + phillipsSlope * prevGap;

    points.push({
      quarter: q,
      yearsElapsed: q / 4,
      policyRateShockPp: rateShockPp,
      effectiveImpulseWeight: weight,
      outputGap: nextGap,
      inflation: nextInflation,
      unemploymentDeltaPp: -0.5 * nextGap,
    });

    if (
      (rateShockPp >= 0 && nextGap < peakOutputImpactGap) ||
      (rateShockPp < 0 && nextGap > peakOutputImpactGap)
    ) {
      peakOutputImpactGap = nextGap;
      peakOutputImpactQuarter = q;
    }

    prevGap = nextGap;
    prevInflation = nextInflation;
  }

  const finalPoint = points[points.length - 1];
  let overshootRisk = false;
  let overshootReason: string | null = null;

  if (rateShockPp > 0 && (peakOutputImpactGap < -2.5 || finalPoint.inflation < 1.0)) {
    overshootRisk = true;
    overshootReason =
      finalPoint.inflation < 1.0
        ? 'Delayed tightening pushed inflation below 1.0% (disinflation/deflation overshoot).'
        : 'Delayed tightening drove output gap below -2.5% (recessionary hard-landing overshoot).';
  } else if (rateShockPp < 0 && (peakOutputImpactGap > 2.5 || finalPoint.inflation > 4.5)) {
    overshootRisk = true;
    overshootReason =
      'Delayed easing overheated the output gap and unanchored inflation upward.';
  }

  return {
    epistemicTag: 'empirical-stylized-model',
    initialInflation,
    initialGap,
    rateShockBps,
    lagQuarters: safeLag,
    horizonQuarters: safeHorizon,
    points,
    peakOutputImpactQuarter,
    peakOutputImpactGap,
    finalGap: finalPoint.outputGap,
    finalInflation: finalPoint.inflation,
    inflationChangeAtHorizon: finalPoint.inflation - initialInflation,
    overshootRisk,
    overshootReason,
  };
}
