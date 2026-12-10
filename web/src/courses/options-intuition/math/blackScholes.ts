import { normalCdf, normalPdf } from './normalDist';

export type OptionType = 'call' | 'put';
export type PositionSide = 'long' | 'short';

export interface BsmParams {
  spot: number; // S > 0
  strike: number; // K > 0
  timeYears: number; // T >= 0 (calendar days / 365)
  rate: number; // r (continuous risk-free rate, decimal e.g. 0.05)
  vol: number; // sigma >= 0 (annualized volatility, decimal e.g. 0.20)
  divYield?: number; // q >= 0 (continuous dividend yield, default 0)
}

export interface BsmResult {
  type: OptionType;
  price: number;
  intrinsicValue: number;
  timeValue: number;
  d1: number;
  d2: number;
  // Unit & sign conventions (for 1 long option contract multiplier = 1):
  delta: number; // dV/dS: Call in [0, e^{-qT}], Put in [-e^{-qT}, 0]
  gamma: number; // d^2V/dS^2: >= 0 for both Call & Put
  vegaAnnual: number; // dV/dsigma (per 1.00 vol change, >= 0)
  vega: number; // per +1% (+0.01) vol change = vegaAnnual * 0.01
  thetaAnnual: number; // dV/dt = -dV/dT (annualized)
  thetaPerDay: number; // per +1 calendar day = thetaAnnual / 365
  rhoAnnual: number; // dV/dr (per 1.00 rate change)
  rho: number; // per +1% (+0.01) rate change = rhoAnnual * 0.01
  vanna: number; // d^2V/(dS dsigma)
  volga: number; // d^2V/dsigma^2 (vomma)
  probItmRiskNeutral: number; // N(d2) for call, N(-d2) for put
}

function cleanZero(x: number): number {
  if (!Number.isFinite(x) || Number.isNaN(x)) return 0;
  return x === 0 ? 0 : x;
}

function sanitizeParams(params: BsmParams): {
  S: number;
  K: number;
  T: number;
  r: number;
  vol: number;
  q: number;
} {
  const S = Number.isFinite(params.spot) ? Math.max(0, params.spot) : 0;
  const K = Number.isFinite(params.strike) ? Math.max(0, params.strike) : 0;
  const T = Number.isFinite(params.timeYears) ? Math.max(0, params.timeYears) : 0;
  const r = Number.isFinite(params.rate) ? params.rate : 0;
  const vol = Number.isFinite(params.vol) ? Math.max(0, params.vol) : 0;
  const q = Number.isFinite(params.divYield) ? Math.max(0, params.divYield ?? 0) : 0;
  return { S, K, T, r, vol, q };
}

export function priceBsmOption(type: OptionType, params: BsmParams): BsmResult {
  const { S, K, T, r, vol, q } = sanitizeParams(params);
  const intrinsicValue = cleanZero(type === 'call' ? Math.max(S - K, 0) : Math.max(K - S, 0));

  // Branch 1: At or past expiration (T <= 1e-9)
  if (T <= 1e-9) {
    const delta =
      type === 'call'
        ? S > K
          ? 1
          : S < K
            ? 0
            : 0.5
        : S < K
          ? -1
          : S > K
            ? 0
            : -0.5;
    const probItmRiskNeutral =
      type === 'call'
        ? S > K
          ? 1
          : S < K
            ? 0
            : 0.5
        : S < K
          ? 1
          : S > K
            ? 0
            : 0.5;

    return {
      type,
      price: intrinsicValue,
      intrinsicValue,
      timeValue: 0,
      d1: 0,
      d2: 0,
      delta: cleanZero(delta),
      gamma: 0,
      vegaAnnual: 0,
      vega: 0,
      thetaAnnual: 0,
      thetaPerDay: 0,
      rhoAnnual: 0,
      rho: 0,
      vanna: 0,
      volga: 0,
      probItmRiskNeutral: cleanZero(probItmRiskNeutral),
    };
  }

  const dfQ = Math.exp(-q * T);
  const dfR = Math.exp(-r * T);

  // Branch 2: Zero or negligible volatility (vol <= 1e-8) or degenerate spot/strike
  if (vol <= 1e-8 || S <= 0 || K <= 0) {
    const fwdS = S * dfQ;
    const discK = K * dfR;
    const price = cleanZero(
      type === 'call' ? Math.max(fwdS - discK, 0) : Math.max(discK - fwdS, 0),
    );
    const timeValue = cleanZero(price - intrinsicValue);

    const delta =
      fwdS > discK
        ? type === 'call'
          ? dfQ
          : 0
        : fwdS < discK
          ? type === 'call'
            ? 0
            : -dfQ
          : type === 'call'
            ? 0.5 * dfQ
            : -0.5 * dfQ;

    const probItmRiskNeutral =
      type === 'call'
        ? fwdS > discK
          ? 1
          : fwdS < discK
            ? 0
            : 0.5
        : fwdS < discK
          ? 1
          : fwdS > discK
            ? 0
            : 0.5;

    let thetaAnnual = 0;
    let rhoAnnual = 0;
    if (type === 'call' && fwdS > discK) {
      thetaAnnual = q * fwdS - r * discK;
      rhoAnnual = K * T * dfR;
    } else if (type === 'put' && fwdS < discK) {
      thetaAnnual = r * discK - q * fwdS;
      rhoAnnual = -K * T * dfR;
    }

    return {
      type,
      price,
      intrinsicValue,
      timeValue,
      d1: 0,
      d2: 0,
      delta: cleanZero(delta),
      gamma: 0,
      vegaAnnual: 0,
      vega: 0,
      thetaAnnual: cleanZero(thetaAnnual),
      thetaPerDay: cleanZero(thetaAnnual / 365),
      rhoAnnual: cleanZero(rhoAnnual),
      rho: cleanZero(0.01 * rhoAnnual),
      vanna: 0,
      volga: 0,
      probItmRiskNeutral: cleanZero(probItmRiskNeutral),
    };
  }

  // Branch 3: Full Black-Scholes-Merton analytical evaluation
  const sqrtT = Math.sqrt(T);
  const volSqrtT = vol * sqrtT;
  const d1 = (Math.log(S / K) + (r - q + 0.5 * vol * vol) * T) / volSqrtT;
  const d2 = d1 - volSqrtT;

  const nd1 = normalCdf(d1);
  const nd2 = normalCdf(d2);
  const nNegD1 = normalCdf(-d1);
  const nNegD2 = normalCdf(-d2);
  const pdfD1 = normalPdf(d1);

  const fwdS = S * dfQ;
  const discK = K * dfR;

  const price = cleanZero(
    type === 'call' ? fwdS * nd1 - discK * nd2 : discK * nNegD2 - fwdS * nNegD1,
  );
  const timeValue = cleanZero(price - intrinsicValue);

  const delta = cleanZero(type === 'call' ? dfQ * nd1 : dfQ * (nd1 - 1));
  const gamma = cleanZero((dfQ * pdfD1) / (S * volSqrtT));
  const vegaAnnual = cleanZero(fwdS * pdfD1 * sqrtT);
  const vega = cleanZero(0.01 * vegaAnnual);

  const commonThetaTerm = -(fwdS * pdfD1 * vol) / (2 * sqrtT);
  const thetaAnnual = cleanZero(
    type === 'call'
      ? commonThetaTerm - r * discK * nd2 + q * fwdS * nd1
      : commonThetaTerm + r * discK * nNegD2 - q * fwdS * nNegD1,
  );
  const thetaPerDay = cleanZero(thetaAnnual / 365);

  const rhoAnnual = cleanZero(
    type === 'call' ? K * T * dfR * nd2 : -K * T * dfR * nNegD2,
  );
  const rho = cleanZero(0.01 * rhoAnnual);

  const vanna = cleanZero((-dfQ * pdfD1 * d2) / vol);
  const volga = cleanZero((vegaAnnual * d1 * d2) / vol);
  const probItmRiskNeutral = cleanZero(type === 'call' ? nd2 : nNegD2);

  return {
    type,
    price,
    intrinsicValue,
    timeValue,
    d1: cleanZero(d1),
    d2: cleanZero(d2),
    delta,
    gamma,
    vegaAnnual,
    vega,
    thetaAnnual,
    thetaPerDay,
    rhoAnnual,
    rho,
    vanna,
    volga,
    probItmRiskNeutral,
  };
}

export function computePutCallParity(params: BsmParams): {
  callPrice: number;
  putPrice: number;
  lhs: number; // C - P
  rhs: number; // S * exp(-qT) - K * exp(-rT)
  discrepancy: number; // |lhs - rhs|
} {
  const { S, K, T, r, q } = sanitizeParams(params);
  const callPrice = priceBsmOption('call', params).price;
  const putPrice = priceBsmOption('put', params).price;
  const lhs = cleanZero(callPrice - putPrice);
  const rhs = cleanZero(S * Math.exp(-q * T) - K * Math.exp(-r * T));
  const discrepancy = cleanZero(Math.abs(lhs - rhs));
  return { callPrice, putPrice, lhs, rhs, discrepancy };
}

export function getEuropeanPriceBounds(
  type: OptionType,
  params: Omit<BsmParams, 'vol'> | BsmParams,
): {
  lower: number;
  upper: number;
} {
  const S = Number.isFinite(params.spot) ? Math.max(0, params.spot) : 0;
  const K = Number.isFinite(params.strike) ? Math.max(0, params.strike) : 0;
  const T = Number.isFinite(params.timeYears) ? Math.max(0, params.timeYears) : 0;
  const r = Number.isFinite(params.rate) ? params.rate : 0;
  const q = Number.isFinite(params.divYield) ? Math.max(0, params.divYield ?? 0) : 0;

  const pvS = S * Math.exp(-q * T);
  const pvK = K * Math.exp(-r * T);

  if (type === 'call') {
    return {
      lower: cleanZero(Math.max(0, pvS - pvK)),
      upper: cleanZero(pvS),
    };
  }
  return {
    lower: cleanZero(Math.max(0, pvK - pvS)),
    upper: cleanZero(pvK),
  };
}
