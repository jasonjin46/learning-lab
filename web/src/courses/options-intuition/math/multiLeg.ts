import {
  type OptionType,
  type PositionSide,
  priceBsmOption,
} from './blackScholes';
import { normalCdf } from './normalDist';

export interface OptionLeg {
  id: string;
  type: OptionType;
  side: PositionSide;
  strike: number;
  qty: number; // positive integer >= 1
  timeYears: number;
  vol: number;
}

export interface MultiLegPortfolioResult {
  spotGrid: number[];
  expirationPnl: number[];
  t0Pnl: number[];
  midLifePnl: number[];
  netEntryCost: number; // > 0 net debit paid, < 0 net credit received
  netDelta: number;
  netGamma: number;
  netVega: number; // per 1% vol
  netThetaPerDay: number;
  netRho: number; // per 1% rate
  breakevens: number[];
  maxProfit: number | null; // null when uncapped upside (never raw Infinity)
  isUncappedProfit: boolean;
  maxLoss: number | null; // signed non-positive PnL when loss is possible (<= 0); positive if guaranteed profit; null when uncapped downside
  isUncappedLoss: boolean;
  probOfProfit: number; // probability expiration payoff > 0 under BSM lognormal S_T
}

function cleanZero(x: number): number {
  if (!Number.isFinite(x) || Number.isNaN(x)) return 0;
  return x === 0 ? 0 : x;
}

interface SanitizedLeg {
  id: string;
  type: OptionType;
  side: PositionSide;
  sideSign: 1 | -1;
  strike: number;
  qty: number;
  timeYears: number;
  vol: number;
}

function sanitizeLegs(legs: OptionLeg[]): SanitizedLeg[] {
  return legs
    .filter((l) => Number.isFinite(l.strike) && l.strike > 0)
    .map((l) => {
      const sideSign: 1 | -1 = l.side === 'long' ? 1 : -1;
      const qty = Number.isFinite(l.qty) ? Math.max(1, Math.round(l.qty)) : 1;
      const timeYears = Number.isFinite(l.timeYears)
        ? Math.max(0, l.timeYears)
        : 0;
      const vol = Number.isFinite(l.vol) ? Math.max(0, l.vol) : 0;
      return {
        id: l.id,
        type: l.type,
        side: l.side,
        sideSign,
        strike: l.strike,
        qty,
        timeYears,
        vol,
      };
    });
}

function evalExpirationPnl(
  legs: SanitizedLeg[],
  spotT: number,
  netEntryCost: number,
): number {
  let payoff = 0;
  for (const leg of legs) {
    const intrinsic =
      leg.type === 'call'
        ? Math.max(spotT - leg.strike, 0)
        : Math.max(leg.strike - spotT, 0);
    payoff += leg.sideSign * leg.qty * intrinsic;
  }
  return cleanZero(payoff - netEntryCost);
}

function evalExpirationSlope(legs: SanitizedLeg[], spotT: number): number {
  // Right-hand slope of expiration PnL above spotT
  let slope = 0;
  for (const leg of legs) {
    if (leg.type === 'call' && spotT >= leg.strike) {
      slope += leg.sideSign * leg.qty;
    } else if (leg.type === 'put' && spotT < leg.strike) {
      slope -= leg.sideSign * leg.qty;
    }
  }
  return slope;
}

function probBetween(
  low: number,
  high: number,
  spot: number,
  rate: number,
  divYield: number,
  vol: number,
  timeYears: number,
): number {
  const cdfAt = (level: number): number => {
    if (level <= 0) return 0;
    if (!Number.isFinite(level)) return 1;
    if (timeYears <= 1e-9 || vol <= 1e-8 || spot <= 0) {
      const fwd = spot * Math.exp((rate - divYield) * timeYears);
      return fwd <= level ? 1 : 0;
    }
    const sqrtT = Math.sqrt(timeYears);
    const d2Level =
      (Math.log(spot / level) + (rate - divYield - 0.5 * vol * vol) * timeYears) /
      (vol * sqrtT);
    // P(S_T <= level) = 1 - P(S_T > level) = 1 - N(d2Level) = N(-d2Level)
    return normalCdf(-d2Level);
  };

  const pHigh = Number.isFinite(high) ? cdfAt(high) : 1;
  const pLow = low <= 0 ? 0 : cdfAt(low);
  return Math.max(0, Math.min(1, pHigh - pLow));
}

export function analyzeMultiLegPortfolio(input: {
  spot: number;
  rate: number;
  divYield?: number;
  legs: OptionLeg[];
  spotMin?: number;
  spotMax?: number;
  gridPoints?: number;
}): MultiLegPortfolioResult {
  const S = Number.isFinite(input.spot) ? Math.max(0.01, input.spot) : 100;
  const r = Number.isFinite(input.rate) ? input.rate : 0;
  const q = Number.isFinite(input.divYield)
    ? Math.max(0, input.divYield ?? 0)
    : 0;
  const legs = sanitizeLegs(input.legs);

  if (legs.length === 0) {
    const sMin =
      input.spotMin !== undefined && Number.isFinite(input.spotMin)
        ? Math.max(0, input.spotMin)
        : S * 0.6;
    const sMax =
      input.spotMax !== undefined && Number.isFinite(input.spotMax)
        ? Math.max(sMin + 1, input.spotMax)
        : S * 1.4;
    const pts = Math.max(
      2,
      Math.min(501, Math.round(input.gridPoints ?? 81)),
    );
    const spotGrid: number[] = [];
    const zeros: number[] = [];
    for (let i = 0; i < pts; i += 1) {
      spotGrid.push(cleanZero(sMin + ((sMax - sMin) * i) / (pts - 1)));
      zeros.push(0);
    }
    return {
      spotGrid,
      expirationPnl: [...zeros],
      t0Pnl: [...zeros],
      midLifePnl: [...zeros],
      netEntryCost: 0,
      netDelta: 0,
      netGamma: 0,
      netVega: 0,
      netThetaPerDay: 0,
      netRho: 0,
      breakevens: [],
      maxProfit: 0,
      isUncappedProfit: false,
      maxLoss: 0,
      isUncappedLoss: false,
      probOfProfit: 0,
    };
  }

  let netEntryCost = 0;
  let netDelta = 0;
  let netGamma = 0;
  let netVega = 0;
  let netThetaPerDay = 0;
  let netRho = 0;

  let minStrike = Infinity;
  let maxStrike = 0;
  let netCallQty = 0;
  let maxT = 0;
  let weightedVolSum = 0;
  let totalQty = 0;

  for (const leg of legs) {
    const res = priceBsmOption(leg.type, {
      spot: S,
      strike: leg.strike,
      timeYears: leg.timeYears,
      rate: r,
      vol: leg.vol,
      divYield: q,
    });
    const mult = leg.sideSign * leg.qty;
    netEntryCost += mult * res.price;
    netDelta += mult * res.delta;
    netGamma += mult * res.gamma;
    netVega += mult * res.vega;
    netThetaPerDay += mult * res.thetaPerDay;
    netRho += mult * res.rho;

    if (leg.strike < minStrike) minStrike = leg.strike;
    if (leg.strike > maxStrike) maxStrike = leg.strike;
    if (leg.type === 'call') {
      netCallQty += mult;
    }
    if (leg.timeYears > maxT) {
      maxT = leg.timeYears;
    }
    weightedVolSum += leg.qty * leg.vol;
    totalQty += leg.qty;
  }

  netEntryCost = cleanZero(netEntryCost);
  netDelta = cleanZero(netDelta);
  netGamma = cleanZero(netGamma);
  netVega = cleanZero(netVega);
  netThetaPerDay = cleanZero(netThetaPerDay);
  netRho = cleanZero(netRho);

  const spotMin =
    input.spotMin !== undefined && Number.isFinite(input.spotMin)
      ? Math.max(0, input.spotMin)
      : Math.max(0, Math.min(S, minStrike) * 0.65);
  const spotMax =
    input.spotMax !== undefined && Number.isFinite(input.spotMax)
      ? Math.max(spotMin + 1, input.spotMax)
      : Math.max(S, maxStrike, 1) * 1.35;
  const gridPoints = Math.max(
    2,
    Math.min(501, Math.round(input.gridPoints ?? 81)),
  );

  const spotGrid: number[] = [];
  const expirationPnl: number[] = [];
  const t0Pnl: number[] = [];
  const midLifePnl: number[] = [];

  for (let i = 0; i < gridPoints; i += 1) {
    const sGrid = spotMin + ((spotMax - spotMin) * i) / (gridPoints - 1);
    let expVal = 0;
    let t0Val = 0;
    let midVal = 0;

    for (const leg of legs) {
      const mult = leg.sideSign * leg.qty;
      const intrinsic =
        leg.type === 'call'
          ? Math.max(sGrid - leg.strike, 0)
          : Math.max(leg.strike - sGrid, 0);
      expVal += mult * intrinsic;

      t0Val +=
        mult *
        priceBsmOption(leg.type, {
          spot: sGrid,
          strike: leg.strike,
          timeYears: leg.timeYears,
          rate: r,
          vol: leg.vol,
          divYield: q,
        }).price;

      midVal +=
        mult *
        priceBsmOption(leg.type, {
          spot: sGrid,
          strike: leg.strike,
          timeYears: leg.timeYears * 0.5,
          rate: r,
          vol: leg.vol,
          divYield: q,
        }).price;
    }

    spotGrid.push(cleanZero(sGrid));
    expirationPnl.push(cleanZero(expVal - netEntryCost));
    t0Pnl.push(cleanZero(t0Val - netEntryCost));
    midLifePnl.push(cleanZero(midVal - netEntryCost));
  }

  // Analytical extrema over piecewise-linear vertices {0} U {K_i}
  const vertexSet = new Set<number>([0]);
  for (const leg of legs) {
    vertexSet.add(leg.strike);
  }
  const vertices = Array.from(vertexSet).sort((a, b) => a - b);
  const vertexPnls = vertices.map((v) => evalExpirationPnl(legs, v, netEntryCost));

  let minVertexPnl = Infinity;
  let maxVertexPnl = -Infinity;
  for (const p of vertexPnls) {
    if (p < minVertexPnl) minVertexPnl = p;
    if (p > maxVertexPnl) maxVertexPnl = p;
  }

  const isUncappedProfit = netCallQty > 0;
  const isUncappedLoss = netCallQty < 0;
  const maxProfit = isUncappedProfit ? null : cleanZero(maxVertexPnl);
  const maxLoss = isUncappedLoss ? null : cleanZero(minVertexPnl);

  // Analytical breakeven roots across piecewise-linear intervals
  const rawBreakevens: number[] = [];
  const eps = 1e-9;

  for (let i = 0; i < vertices.length - 1; i += 1) {
    const a = vertices[i];
    const b = vertices[i + 1];
    const fa = vertexPnls[i];
    const fb = vertexPnls[i + 1];

    if (Math.abs(fa) > eps && Math.abs(fb) > eps && fa * fb < 0) {
      const root = a + ((0 - fa) * (b - a)) / (fb - fa);
      rawBreakevens.push(root);
    } else if (Math.abs(fa) <= eps && Math.abs(fb) > eps && a > 0) {
      // Crossing at interior vertex a where segment transitions away from 0
      rawBreakevens.push(a);
    } else if (Math.abs(fb) <= eps && Math.abs(fa) > eps) {
      rawBreakevens.push(b);
    }
  }

  // Unbounded right ray [maxVertex, +Infinity)
  const lastV = vertices[vertices.length - 1];
  const lastF = vertexPnls[vertexPnls.length - 1];
  const tailSlope = netCallQty;
  if (tailSlope !== 0) {
    if (
      (lastF < -eps && tailSlope > 0) ||
      (lastF > eps && tailSlope < 0)
    ) {
      rawBreakevens.push(lastV - lastF / tailSlope);
    } else if (Math.abs(lastF) <= eps) {
      rawBreakevens.push(lastV);
    }
  }

  // Deduplicate breakevens within 1e-7
  rawBreakevens.sort((a, b) => a - b);
  const breakevens: number[] = [];
  for (const be of rawBreakevens) {
    if (be <= 0) continue;
    if (
      breakevens.length === 0 ||
      Math.abs(be - breakevens[breakevens.length - 1]) > 1e-7
    ) {
      breakevens.push(cleanZero(be));
    }
  }

  // Analytical lognormal probability of finishing with expirationPnl > 0
  const refVol = totalQty > 0 ? weightedVolSum / totalQty : 0;
  const breakPoints = Array.from(
    new Set<number>([...vertices, ...breakevens]),
  ).sort((a, b) => a - b);

  let probOfProfit = 0;
  for (let i = 0; i < breakPoints.length; i += 1) {
    const low = breakPoints[i];
    const high =
      i + 1 < breakPoints.length ? breakPoints[i + 1] : Number.POSITIVE_INFINITY;
    const testSpot = Number.isFinite(high)
      ? 0.5 * (low + high)
      : low + Math.max(1, S * 0.25);

    const midPnl = evalExpirationPnl(legs, testSpot, netEntryCost);
    const slope = evalExpirationSlope(legs, testSpot);
    const isProfitableInterval =
      midPnl > eps || (Math.abs(midPnl) <= eps && slope > 0);

    if (isProfitableInterval) {
      probOfProfit += probBetween(low, high, S, r, q, refVol, maxT);
    }
  }

  return {
    spotGrid,
    expirationPnl,
    t0Pnl,
    midLifePnl,
    netEntryCost,
    netDelta,
    netGamma,
    netVega,
    netThetaPerDay,
    netRho,
    breakevens,
    maxProfit,
    isUncappedProfit,
    maxLoss,
    isUncappedLoss,
    probOfProfit: cleanZero(Math.max(0, Math.min(1, probOfProfit))),
  };
}
