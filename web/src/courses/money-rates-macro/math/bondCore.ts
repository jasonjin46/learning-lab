/**
 * Shared foundational financial math primitives for `money-rates-macro`:
 * - Exact discrete fixed-coupon bond pricing, Macaulay/Modified duration & convexity
 * - High-precision standard normal CDF Phi(z) (Abramowitz & Stegun 7.1.26, error < 1.5e-7)
 */

export interface BondMetrics {
  price: number;
  macaulayDuration: number;
  modifiedDuration: number;
  convexity: number;
}

/**
 * Exact discrete fixed-rate bond valuation and risk sensitivities.
 * Standard financial mathematics identity (zero approximations).
 */
export function priceBondMetrics(
  face: number,
  couponRate: number,
  ytm: number,
  years: number,
  freq = 2,
): BondMetrics {
  if (!Number.isFinite(face) || face <= 0) {
    throw new Error('face must be positive');
  }
  if (!Number.isFinite(years) || years <= 0) {
    throw new Error('years must be positive');
  }
  if (!Number.isFinite(freq) || freq <= 0) {
    throw new Error('freq must be positive');
  }
  if (!Number.isFinite(ytm) || ytm <= -freq) {
    throw new Error('ytm must be strictly greater than -freq');
  }

  const periods = Math.max(1, Math.round(years * freq));
  const coupon = (face * couponRate) / freq;
  const r = ytm / freq;
  const onePlusR = 1 + r;

  let price = 0;
  let weightedTimeSum = 0;
  let convexitySum = 0;

  let discount = onePlusR;
  for (let t = 1; t <= periods; t++) {
    const cf = t === periods ? coupon + face : coupon;
    const pv = cf / discount;
    price += pv;
    weightedTimeSum += (t / freq) * pv;
    convexitySum += t * (t + 1) * pv;
    discount *= onePlusR;
  }

  if (price <= 0 || !Number.isFinite(price)) {
    return { price: 0, macaulayDuration: 0, modifiedDuration: 0, convexity: 0 };
  }

  const macaulayDuration = weightedTimeSum / price;
  const modifiedDuration = macaulayDuration / onePlusR;
  const convexity = convexitySum / (price * freq * freq * onePlusR * onePlusR);

  return {
    price,
    macaulayDuration,
    modifiedDuration,
    convexity,
  };
}

/**
 * Standard normal cumulative distribution function Phi(z)
 * using Abramowitz & Stegun 7.1.26 erf approximation (max abs error < 1.5e-7).
 */
export function normalCdf(z: number): number {
  if (!Number.isFinite(z)) return z > 0 ? 1 : 0;
  if (z < -10) return 0;
  if (z > 10) return 1;

  const sign = z < 0 ? -1 : 1;
  const x = Math.abs(z) / Math.SQRT2;
  const p = 0.3275911;
  const a1 = 0.254829592;
  const a2 = -0.284496736;
  const a3 = 1.421413741;
  const a4 = -1.453152027;
  const a5 = 1.061405429;

  const t = 1 / (1 + p * x);
  const poly = ((((a5 * t + a4) * t + a3) * t + a2) * t + a1) * t;
  const erfApprox = 1 - poly * Math.exp(-x * x);
  return 0.5 * (1 + sign * erfApprox);
}
