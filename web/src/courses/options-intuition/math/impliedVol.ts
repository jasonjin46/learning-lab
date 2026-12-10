import {
  type BsmParams,
  type OptionType,
  getEuropeanPriceBounds,
  priceBsmOption,
} from './blackScholes';

export type IvSolverStatus =
  | 'converged'
  | 'below_intrinsic'
  | 'above_upper_bound'
  | 'above_max_vol'
  | 'not_converged'
  | 'expired'
  | 'invalid_input';

export interface IvSolveResult {
  status: IvSolverStatus;
  iv: number | null;
  iterations: number;
  residual: number;
  lowerBound: number;
  upperBound: number;
}

function cleanZero(x: number): number {
  if (!Number.isFinite(x) || Number.isNaN(x)) return 0;
  return x === 0 ? 0 : x;
}

export function solveImpliedVolatility(
  type: OptionType,
  marketPrice: number,
  params: Omit<BsmParams, 'vol'>,
  options?: { tol?: number; maxIter?: number; minVol?: number; maxVol?: number },
): IvSolveResult {
  const tol = options?.tol ?? 1e-8;
  const maxIter = options?.maxIter ?? 100;
  const minVol = options?.minVol ?? 1e-5;
  const maxVol = options?.maxVol ?? 20.0;
  const boundTol = 1e-10;

  const { spot, strike, timeYears, rate, divYield = 0 } = params;

  if (
    !Number.isFinite(marketPrice) ||
    !Number.isFinite(spot) ||
    spot <= 0 ||
    !Number.isFinite(strike) ||
    strike <= 0 ||
    !Number.isFinite(timeYears) ||
    timeYears < 0 ||
    !Number.isFinite(rate) ||
    !Number.isFinite(divYield) ||
    divYield < 0 ||
    !Number.isFinite(tol) ||
    tol <= 0 ||
    !Number.isFinite(maxIter) ||
    maxIter < 1 ||
    !Number.isFinite(minVol) ||
    minVol <= 0 ||
    !Number.isFinite(maxVol) ||
    maxVol <= minVol
  ) {
    return {
      status: 'invalid_input',
      iv: null,
      iterations: 0,
      residual: 0,
      lowerBound: 0,
      upperBound: 0,
    };
  }

  const { lower: lowerBound, upper: upperBound } = getEuropeanPriceBounds(type, params);

  if (timeYears <= 1e-9) {
    return {
      status: 'expired',
      iv: null,
      iterations: 0,
      residual: cleanZero(Math.abs(marketPrice - lowerBound)),
      lowerBound,
      upperBound,
    };
  }

  if (Math.abs(marketPrice - lowerBound) <= boundTol) {
    return {
      status: 'converged',
      iv: 0,
      iterations: 0,
      residual: cleanZero(Math.abs(marketPrice - lowerBound)),
      lowerBound,
      upperBound,
    };
  }

  if (marketPrice < lowerBound - boundTol) {
    return {
      status: 'below_intrinsic',
      iv: null,
      iterations: 0,
      residual: cleanZero(lowerBound - marketPrice),
      lowerBound,
      upperBound,
    };
  }

  if (marketPrice >= upperBound - boundTol) {
    return {
      status: 'above_upper_bound',
      iv: null,
      iterations: 0,
      residual: cleanZero(Math.abs(marketPrice - upperBound)),
      lowerBound,
      upperBound,
    };
  }

  const maxVolRes = priceBsmOption(type, { ...params, vol: maxVol });
  if (maxVolRes.price < marketPrice - tol) {
    return {
      status: 'above_max_vol',
      iv: null,
      iterations: 0,
      residual: cleanZero(Math.abs(marketPrice - maxVolRes.price)),
      lowerBound,
      upperBound,
    };
  }
  if (Math.abs(maxVolRes.price - marketPrice) <= tol) {
    return {
      status: 'converged',
      iv: cleanZero(maxVol),
      iterations: 0,
      residual: cleanZero(Math.abs(maxVolRes.price - marketPrice)),
      lowerBound,
      upperBound,
    };
  }

  // Establish shrinking bracket [low, high]
  let low = 1e-12;
  let high = maxVol;
  const minVolRes = priceBsmOption(type, { ...params, vol: minVol });
  if (Math.abs(minVolRes.price - marketPrice) <= tol) {
    return {
      status: 'converged',
      iv: cleanZero(minVol),
      iterations: 0,
      residual: cleanZero(Math.abs(minVolRes.price - marketPrice)),
      lowerBound,
      upperBound,
    };
  }
  if (minVolRes.price < marketPrice) {
    low = minVol;
  } else {
    high = minVol;
  }

  // Initial guess: Brenner-Subrahmanyam blended with Manaster-Koehler for OTM/ITM
  const fwd = spot * Math.exp((rate - divYield) * timeYears);
  const logMoneyness = Math.abs(Math.log(fwd / strike));
  const brenner = (Math.sqrt((2 * Math.PI) / timeYears) * marketPrice) / spot;
  const manasterKoehler = Math.sqrt((2 * logMoneyness) / timeYears);
  let sigma = Math.max(brenner, manasterKoehler, 0.2);
  if (!Number.isFinite(sigma) || sigma <= low || sigma >= high) {
    sigma = 0.5 * (low + high);
  }

  let lastResidual = Math.abs(marketPrice - lowerBound);

  for (let iter = 1; iter <= maxIter; iter += 1) {
    const res = priceBsmOption(type, { ...params, vol: sigma });
    const diff = res.price - marketPrice;
    const absDiff = Math.abs(diff);
    lastResidual = absDiff;

    if (
      absDiff <= tol &&
      (res.vegaAnnual < 1e-10 ||
        absDiff <= tol * res.vegaAnnual ||
        high - low <= 1e-12)
    ) {
      return {
        status: 'converged',
        iv: cleanZero(sigma),
        iterations: iter,
        residual: cleanZero(absDiff),
        lowerBound,
        upperBound,
      };
    }

    if (diff < 0) {
      low = Math.max(low, sigma);
    } else {
      high = Math.min(high, sigma);
    }

    let nextSigma = 0.5 * (low + high);
    if (res.vegaAnnual >= 1e-8) {
      const newton = sigma - diff / res.vegaAnnual;
      if (Number.isFinite(newton) && newton > low && newton < high) {
        nextSigma = newton;
      }
    }

    sigma = nextSigma;
  }

  return {
    status: 'not_converged',
    iv: null,
    iterations: maxIter,
    residual: cleanZero(lastResidual),
    lowerBound,
    upperBound,
  };
}
