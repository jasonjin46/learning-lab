/**
 * High-precision standard normal distribution utilities.
 * Zero DOM/React dependencies, deterministic, no NaN/Infinity/-0 leakage.
 */

const INV_SQRT_2PI = 1 / Math.sqrt(2 * Math.PI);
const INV_SQRT_2 = 1 / Math.sqrt(2);
const INV_SQRT_PI = 1 / Math.sqrt(Math.PI);

function cleanZero(x: number): number {
  return x === 0 ? 0 : x;
}

/**
 * Cody (1969) rational Chebyshev approximation for erfc(x) for x >= 0.
 * Achieves near full IEEE-754 double precision (~1e-15) across [0, +Infinity).
 */
function erfcPositive(x: number): number {
  if (x <= 0) return 1;
  if (x > 27) return 0; // Underflows cleanly below ~1e-318

  if (x <= 0.46875) {
    // Compute erf(x) = x * P(x^2) / Q(x^2), then 1 - erf(x)
    const a = [
      3.1611237438705656,
      1.1386415415105016e2,
      3.7748523768530202e2,
      3.2093775891384695e3,
      1.8577770618460315e-1,
    ];
    const b = [
      2.3601290952344121e1,
      2.4402463793444417e2,
      1.2826165260773723e3,
      2.8442368334391706e3,
    ];
    const ysq = x * x;
    let xnum = a[4] * ysq;
    let xden = ysq;
    for (let i = 0; i < 3; i += 1) {
      xnum = (xnum + a[i]) * ysq;
      xden = (xden + b[i]) * ysq;
    }
    const erfVal = (x * (xnum + a[3])) / (xden + b[3]);
    return 1 - erfVal;
  }

  if (x <= 4.0) {
    const c = [
      5.6418849698867009e-1,
      8.8831497943883760,
      6.6119190637141630e1,
      2.9863513819740013e2,
      8.8195222124176909e2,
      1.7120476126340706e3,
      2.0510783778260715e3,
      1.2303393547979973e3,
      2.1531153547440385e-8,
    ];
    const d = [
      1.5744926110709835e1,
      1.1769395089131250e2,
      5.3718110186200986e2,
      1.6213895745666902e3,
      3.2907992357334596e3,
      4.3626190901432472e3,
      3.4393676741437216e3,
      1.2303393548037494e3,
    ];
    let xnum = c[8] * x;
    let xden = x;
    for (let i = 0; i < 7; i += 1) {
      xnum = (xnum + c[i]) * x;
      xden = (xden + d[i]) * x;
    }
    const ratio = (xnum + c[7]) / (xden + d[7]);
    const ysq = Math.trunc(x * 16) / 16;
    const del = (x - ysq) * (x + ysq);
    return Math.exp(-ysq * ysq) * Math.exp(-del) * ratio;
  }

  const p = [
    3.0532663496123234e-1,
    3.6034489994980444e-1,
    1.2578172611122925e-1,
    1.6083785148742277e-2,
    6.5874916152983780e-4,
    1.6315387137302098e-2,
  ];
  const q = [
    2.5685201922898223,
    1.8729528499234604,
    5.2790510295142841e-1,
    6.0518341312441320e-2,
    2.3352049762686919e-3,
  ];
  const ysq = 1 / (x * x);
  let xnum = p[5] * ysq;
  let xden = ysq;
  for (let i = 0; i < 4; i += 1) {
    xnum = (xnum + p[i]) * ysq;
    xden = (xden + q[i]) * ysq;
  }
  const ratio = (ysq * (xnum + p[4])) / (xden + q[4]);
  const res = (INV_SQRT_PI - ratio) / x;
  const ysqTrunc = Math.trunc(x * 16) / 16;
  const del = (x - ysqTrunc) * (x + ysqTrunc);
  return Math.exp(-ysqTrunc * ysqTrunc) * Math.exp(-del) * res;
}

/**
 * Standard normal probability density function phi(x).
 */
export function normalPdf(x: number): number {
  if (Number.isNaN(x)) return 0;
  if (!Number.isFinite(x)) return 0;
  if (Math.abs(x) > 40) return 0;
  return cleanZero(INV_SQRT_2PI * Math.exp(-0.5 * x * x));
}

/**
 * Standard normal cumulative distribution function Phi(x).
 * Achieves < 1e-14 accuracy across the full double-precision range.
 */
export function normalCdf(x: number): number {
  if (Number.isNaN(x)) return 0.5;
  if (x === Infinity) return 1;
  if (x === -Infinity) return 0;
  if (x === 0) return 0.5;

  const absZ = Math.abs(x) * INV_SQRT_2;
  const tail = 0.5 * erfcPositive(absZ);
  return cleanZero(x < 0 ? tail : 1 - tail);
}

/**
 * Inverse standard normal CDF Phi^{-1}(p) using Acklam's rational approximation
 * followed by one Halley refinement step for near-machine-epsilon precision.
 */
export function normalInvCdf(p: number): number {
  if (Number.isNaN(p)) return 0;
  if (p === 0.5) return 0;

  // Clamp extreme endpoints safely so NaN/Infinity never leaks
  const prob = Math.min(1 - 1e-15, Math.max(1e-15, p));

  const a = [
    -3.969683028665376e1,
    2.209460984245205e2,
    -2.759285104469687e2,
    1.383577518672690e2,
    -3.066479806614716e1,
    2.506628277459239,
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
    -2.400758277161838,
    -2.549732539343734,
    4.374664141464968,
    2.938163982698783,
  ];
  const d = [
    7.784695709041462e-3,
    3.224671290700398e-1,
    2.445134137142996,
    3.754408661907416,
  ];

  const pLow = 0.02425;
  const pHigh = 1 - pLow;
  let x: number;

  if (prob < pLow) {
    const q = Math.sqrt(-2 * Math.log(prob));
    x =
      (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) /
      ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1);
  } else if (prob <= pHigh) {
    const q = prob - 0.5;
    const r = q * q;
    x =
      ((((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q) /
      (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1);
  } else {
    const q = Math.sqrt(-2 * Math.log(1 - prob));
    x =
      -(((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) /
      ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1);
  }

  // One Halley refinement step for < 1e-14 accuracy
  const err = normalCdf(x) - prob;
  const pdf = normalPdf(x);
  if (pdf > 1e-300) {
    const u = err / pdf;
    x = x - u / (1 + 0.5 * x * u);
  }

  return cleanZero(x);
}
