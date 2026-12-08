/**
 * Pure deterministic PRNG, high-precision Gaussian CDF/Quantile,
 * exact combinatorics, and unbiased/raw higher-moment statistics.
 *
 * Conventions (strictly aligned with Doc01-DSR & Doc05-PSR):
 * - Raw Kurtosis (gamma_4): Normal distribution = 3.0 (NOT excess kurtosis = 0).
 * - Skewness (gamma_3): Normal distribution = 0.0.
 */

export const EULER_MASCHERONI = 0.5772156649015329;

/** Mulberry32 deterministic PRNG returning U[0, 1). */
export function createRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Box-Muller standard normal sampler using deterministic PRNG. */
export function createNormalSampler(seed: number): () => number {
  const rng = createRng(seed);
  let spare: number | null = null;
  return () => {
    if (spare !== null) {
      const val = spare;
      spare = null;
      return val;
    }
    let u = 0;
    let v = 0;
    while (u <= 1e-12) u = rng();
    while (v <= 1e-12) v = rng();
    const mag = Math.sqrt(-2.0 * Math.log(u));
    const angle = 2.0 * Math.PI * v;
    spare = mag * Math.sin(angle);
    return mag * Math.cos(angle);
  };
}

/**
 * Error function erf(x) using Abramowitz & Stegun 7.1.26 (max error < 1.5e-7).
 */
export function erf(x: number): number {
  const sign = x < 0 ? -1 : 1;
  const ax = Math.abs(x);
  const t = 1.0 / (1.0 + 0.3275911 * ax);
  const poly =
    (((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) *
      t);
  return sign * (1.0 - poly * Math.exp(-ax * ax));
}

/** Standard Normal CDF Phi(z). */
export function normalCdf(z: number): number {
  if (!Number.isFinite(z)) return z > 0 ? 1 : 0;
  return 0.5 * (1.0 + erf(z / Math.SQRT2));
}

/**
 * Peter J. Acklam's rational approximation for inverse standard normal CDF Phi^{-1}(p).
 * Relative error < 1.15e-9 across (0, 1).
 */
export function normalInvCdf(p: number): number {
  if (p <= 0) return -Infinity;
  if (p >= 1) return Infinity;
  if (p === 0.5) return 0;

  const a = [
    -3.969683028665376e1,
    2.209460984245205e2,
    -2.759285104469687e2,
    1.383577518672690e2,
    -3.066479806614716e1,
    2.506628277459239e0,
  ];
  const b = [
    -5.447609879822406e1,
    1.615858368580409e2,
    -1.556989798598866e2,
    6.680131188771972e1,
    -1.328068155288572e1,
  ];
  const c = [
    -7.784894002430293e-3,
    -3.223964580411365e-1,
    -2.400758277161838e0,
    -2.549732539343734e0,
    4.374664141464968e0,
    2.938163982698783e0,
  ];
  const d = [
    7.784695709041462e-3,
    3.224671290700398e-1,
    2.445134137142996e0,
    3.754408661907416e0,
  ];

  const pLow = 0.02425;
  const pHigh = 1 - pLow;

  if (p < pLow) {
    const q = Math.sqrt(-2 * Math.log(p));
    return (
      (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) /
      ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1)
    );
  }
  if (p <= pHigh) {
    const q = p - 0.5;
    const r = q * q;
    return (
      ((((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q) /
      (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1)
    );
  }
  const q = Math.sqrt(-2 * Math.log(1 - p));
  return -(
    (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) /
    ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1)
  );
}

/** Exact integer binomial coefficient C(n, k) for moderate n. */
export function binomialCoeff(n: number, k: number): number {
  if (k < 0 || k > n) return 0;
  if (k === 0 || k === n) return 1;
  const kk = Math.min(k, n - k);
  let res = 1;
  for (let i = 1; i <= kk; i++) {
    res = (res * (n - kk + i)) / i;
  }
  return Math.round(res);
}

export interface SampleMoments {
  n: number;
  mean: number;
  varianceSample: number;
  stdSample: number;
  stdPop: number;
  /** Third standardized central moment (Normal = 0). */
  skewness: number;
  /** RAW fourth standardized central moment (Normal = 3, NOT excess kurtosis). */
  rawKurtosis: number;
  excessKurtosis: number;
  sharpePerPeriod: number;
}

/**
 * Compute sample moments of a return series.
 * Uses sample std (n-1) for Sharpe ratio and population central moments for skewness/raw kurtosis
 * matching Bailey & Lopez de Prado (2012/2014).
 */
export function computeSampleMoments(values: readonly number[], riskFreePerPeriod = 0): SampleMoments {
  const n = values.length;
  if (n === 0) {
    return {
      n: 0,
      mean: 0,
      varianceSample: 0,
      stdSample: 0,
      stdPop: 0,
      skewness: 0,
      rawKurtosis: 3,
      excessKurtosis: 0,
      sharpePerPeriod: 0,
    };
  }
  let sum = 0;
  for (let i = 0; i < n; i++) sum += values[i];
  const mean = sum / n;

  let m2 = 0;
  let m3 = 0;
  let m4 = 0;
  for (let i = 0; i < n; i++) {
    const d = values[i] - mean;
    const d2 = d * d;
    m2 += d2;
    m3 += d2 * d;
    m4 += d2 * d2;
  }

  const varPop = m2 / n;
  const stdPop = Math.sqrt(varPop);
  const varSample = n > 1 ? m2 / (n - 1) : 0;
  const stdSample = Math.sqrt(varSample);

  const skewness = stdPop > 1e-12 ? m3 / n / (stdPop * stdPop * stdPop) : 0;
  const rawKurtosis = stdPop > 1e-12 ? m4 / n / (varPop * varPop) : 3;
  const sharpePerPeriod = stdSample > 1e-12 ? (mean - riskFreePerPeriod) / stdSample : 0;

  return {
    n,
    mean,
    varianceSample: varSample,
    stdSample,
    stdPop,
    skewness,
    rawKurtosis,
    excessKurtosis: rawKurtosis - 3,
    sharpePerPeriod,
  };
}

export function median(values: readonly number[]): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 1 ? sorted[mid] : 0.5 * (sorted[mid - 1] + sorted[mid]);
}

export function quantile(values: readonly number[], q: number): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const clamped = Math.max(0, Math.min(1, q));
  const pos = clamped * (sorted.length - 1);
  const lo = Math.floor(pos);
  const hi = Math.ceil(pos);
  if (lo === hi) return sorted[lo];
  return sorted[lo] + (pos - lo) * (sorted[hi] - sorted[lo]);
}

export function computeMaxDrawdown(equityCurve: readonly number[]): {
  maxDrawdown: number;
  peakIndex: number;
  troughIndex: number;
  longestUnderwaterBars: number;
} {
  if (equityCurve.length === 0) {
    return { maxDrawdown: 0, peakIndex: 0, troughIndex: 0, longestUnderwaterBars: 0 };
  }
  let peak = equityCurve[0];
  let peakIdx = 0;
  let maxDd = 0;
  let bestPeakIdx = 0;
  let bestTroughIdx = 0;
  let currentUnderwater = 0;
  let longestUnderwater = 0;

  for (let i = 1; i < equityCurve.length; i++) {
    const val = equityCurve[i];
    if (val >= peak) {
      peak = val;
      peakIdx = i;
      currentUnderwater = 0;
    } else {
      currentUnderwater += 1;
      if (currentUnderwater > longestUnderwater) longestUnderwater = currentUnderwater;
      const dd = peak > 0 ? (peak - val) / peak : 0;
      if (dd > maxDd) {
        maxDd = dd;
        bestPeakIdx = peakIdx;
        bestTroughIdx = i;
      }
    }
  }
  return {
    maxDrawdown: maxDd,
    peakIndex: bestPeakIdx,
    troughIndex: bestTroughIdx,
    longestUnderwaterBars: longestUnderwater,
  };
}

export function clamp(val: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, val));
}
