import { type OptionType, type PositionSide, priceBsmOption } from './blackScholes';
import { normalCdf } from './normalDist';

export interface SingleLegPayoffInput {
  type: OptionType;
  side: PositionSide;
  strike: number;
  spot: number;
  premium: number;
  vol: number;
  timeYears: number;
  rate: number;
  divYield?: number;
  spotGridMin?: number;
  spotGridMax?: number;
  gridPoints?: number;
}

export interface SingleLegPayoffResult {
  spots: number[];
  pnl: number[];
  payoff: number[];
  breakeven: number;
  maxProfit: number | null;
  isUncappedProfit: boolean;
  maxLoss: number | null;
  isUncappedLoss: boolean;
  bsmFairPrice: number;
  probOfProfit: number;
  expectedPayoffVsPremium: number;
}

export type ParityArbitrageDirection =
  | 'sell-call-buy-put-buy-stock-borrow-pvK'
  | 'buy-call-sell-put-short-stock-lend-pvK'
  | 'no-arbitrage';

export interface ParitySyntheticLeg {
  instrument: string;
  action: 'buy' | 'sell' | 'borrow' | 'lend';
  quantity: number;
  cashFlowAtT0: number;
  payoffAtExpiryDescription: string;
}

export interface ParityArbitrageInput {
  spot: number;
  strike: number;
  timeYears: number;
  rate: number;
  divYield?: number;
  marketCallPrice: number;
  marketPutPrice: number;
  volForReference?: number;
  txCost?: number;
}

export interface ParityArbitrageResult {
  pvSpot: number;
  pvStrike: number;
  theoreticalDiff: number;
  marketDiff: number;
  parityGap: number;
  absGap: number;
  arbitrageDirection: ParityArbitrageDirection;
  lockedArbitrageProfit: number;
  netDeltaAtEntry: number;
  syntheticCallFromPut: number;
  syntheticPutFromCall: number;
  referenceCallPrice: number;
  referencePutPrice: number;
  syntheticLegs: ParitySyntheticLeg[];
}

function cleanZero(x: number): number {
  if (!Number.isFinite(x) || Number.isNaN(x)) return 0;
  return x === 0 ? 0 : x;
}

export function analyzeSingleLegPayoff(
  input: SingleLegPayoffInput,
): SingleLegPayoffResult {
  const S = Number.isFinite(input.spot) ? Math.max(0, input.spot) : 0;
  const K = Number.isFinite(input.strike) ? Math.max(0, input.strike) : 0;
  const premium = Number.isFinite(input.premium) ? Math.max(0, input.premium) : 0;
  const vol = Number.isFinite(input.vol) ? Math.max(0, input.vol) : 0;
  const T = Number.isFinite(input.timeYears) ? Math.max(0, input.timeYears) : 0;
  const r = Number.isFinite(input.rate) ? input.rate : 0;
  const q = Number.isFinite(input.divYield) ? Math.max(0, input.divYield ?? 0) : 0;

  const gridMin =
    input.spotGridMin !== undefined && Number.isFinite(input.spotGridMin)
      ? Math.max(0, input.spotGridMin)
      : Math.max(0, Math.min(S, K) * 0.5);
  const gridMax =
    input.spotGridMax !== undefined && Number.isFinite(input.spotGridMax)
      ? Math.max(gridMin + 1, input.spotGridMax)
      : Math.max(S, K, 1) * 1.5;
  const gridPoints = Math.max(
    2,
    Math.min(501, Math.round(input.gridPoints ?? 61)),
  );

  const sign = input.side === 'long' ? 1 : -1;
  const spots: number[] = [];
  const payoff: number[] = [];
  const pnl: number[] = [];

  for (let i = 0; i < gridPoints; i += 1) {
    const sT = gridMin + ((gridMax - gridMin) * i) / (gridPoints - 1);
    const intrinsic =
      input.type === 'call' ? Math.max(sT - K, 0) : Math.max(K - sT, 0);
    const legPayoff = sign * intrinsic;
    const legPnl = sign * (intrinsic - premium);
    spots.push(cleanZero(sT));
    payoff.push(cleanZero(legPayoff));
    pnl.push(cleanZero(legPnl));
  }

  const breakeven = cleanZero(
    input.type === 'call' ? K + premium : K - premium,
  );

  let maxProfit: number | null;
  let isUncappedProfit: boolean;
  let maxLoss: number | null;
  let isUncappedLoss: boolean;

  if (input.type === 'call' && input.side === 'long') {
    maxProfit = null;
    isUncappedProfit = true;
    maxLoss = cleanZero(-premium);
    isUncappedLoss = false;
  } else if (input.type === 'call' && input.side === 'short') {
    maxProfit = cleanZero(premium);
    isUncappedProfit = false;
    maxLoss = null;
    isUncappedLoss = true;
  } else if (input.type === 'put' && input.side === 'long') {
    maxProfit = cleanZero(K - premium);
    isUncappedProfit = false;
    maxLoss = cleanZero(-premium);
    isUncappedLoss = false;
  } else {
    // Short Put
    maxProfit = cleanZero(premium);
    isUncappedProfit = false;
    maxLoss = cleanZero(premium - K);
    isUncappedLoss = false;
  }

  // Risk-neutral lognormal probability of finishing with PnL > 0
  let probAboveBe: number;
  if (T > 1e-9 && vol > 1e-8 && S > 0) {
    if (breakeven <= 0) {
      probAboveBe = 1;
    } else {
      const sqrtT = Math.sqrt(T);
      const d2Be =
        (Math.log(S / breakeven) + (r - q - 0.5 * vol * vol) * T) / (vol * sqrtT);
      probAboveBe = normalCdf(d2Be);
    }
  } else {
    const fwdS = S * Math.exp((r - q) * T);
    probAboveBe = fwdS > breakeven ? 1 : fwdS < breakeven ? 0 : 0.5;
  }

  const profitNeedsAbove =
    (input.type === 'call' && input.side === 'long') ||
    (input.type === 'put' && input.side === 'short');
  const probOfProfit = cleanZero(
    profitNeedsAbove ? probAboveBe : 1 - probAboveBe,
  );

  const bsmFairPrice = priceBsmOption(input.type, {
    spot: S,
    strike: K,
    timeYears: T,
    rate: r,
    vol,
    divYield: q,
  }).price;

  const expectedPayoffVsPremium = cleanZero(
    input.side === 'long' ? bsmFairPrice - premium : premium - bsmFairPrice,
  );

  return {
    spots,
    pnl,
    payoff,
    breakeven,
    maxProfit,
    isUncappedProfit,
    maxLoss,
    isUncappedLoss,
    bsmFairPrice,
    probOfProfit,
    expectedPayoffVsPremium,
  };
}

export function analyzeParityArbitrage(
  input: ParityArbitrageInput,
): ParityArbitrageResult {
  const S = Number.isFinite(input.spot) ? Math.max(0, input.spot) : 0;
  const K = Number.isFinite(input.strike) ? Math.max(0, input.strike) : 0;
  const T = Number.isFinite(input.timeYears) ? Math.max(0, input.timeYears) : 0;
  const r = Number.isFinite(input.rate) ? input.rate : 0;
  const q = Number.isFinite(input.divYield) ? Math.max(0, input.divYield ?? 0) : 0;
  const mktCall = Number.isFinite(input.marketCallPrice) ? input.marketCallPrice : 0;
  const mktPut = Number.isFinite(input.marketPutPrice) ? input.marketPutPrice : 0;
  const refVol =
    input.volForReference !== undefined && Number.isFinite(input.volForReference)
      ? Math.max(0, input.volForReference)
      : 0.25;
  const txCost =
    input.txCost !== undefined && Number.isFinite(input.txCost)
      ? Math.max(0, input.txCost)
      : 0;

  const dfQ = Math.exp(-q * T);
  const dfR = Math.exp(-r * T);
  const pvSpot = cleanZero(S * dfQ);
  const pvStrike = cleanZero(K * dfR);
  const theoreticalDiff = cleanZero(pvSpot - pvStrike);
  const marketDiff = cleanZero(mktCall - mktPut);
  const parityGap = cleanZero(marketDiff - theoreticalDiff);
  const absGap = cleanZero(Math.abs(parityGap));

  const referenceCallPrice = priceBsmOption('call', {
    spot: S,
    strike: K,
    timeYears: T,
    rate: r,
    vol: refVol,
    divYield: q,
  }).price;
  const referencePutPrice = priceBsmOption('put', {
    spot: S,
    strike: K,
    timeYears: T,
    rate: r,
    vol: refVol,
    divYield: q,
  }).price;

  const syntheticCallFromPut = cleanZero(mktPut + theoreticalDiff);
  const syntheticPutFromCall = cleanZero(mktCall - theoreticalDiff);

  const threshold = Math.max(1e-6, txCost);
  let arbitrageDirection: ParityArbitrageDirection = 'no-arbitrage';
  let lockedArbitrageProfit = 0;
  const netDeltaAtEntry = 0;
  const syntheticLegs: ParitySyntheticLeg[] = [];

  if (absGap > threshold) {
    lockedArbitrageProfit = cleanZero(Math.max(0, absGap - txCost));
    if (parityGap > 0) {
      arbitrageDirection = 'sell-call-buy-put-buy-stock-borrow-pvK';
      syntheticLegs.push(
        {
          instrument: `Call (K=${K})`,
          action: 'sell',
          quantity: 1,
          cashFlowAtT0: cleanZero(mktCall),
          payoffAtExpiryDescription: '-max(S_T - K, 0)',
        },
        {
          instrument: `Put (K=${K})`,
          action: 'buy',
          quantity: 1,
          cashFlowAtT0: cleanZero(-mktPut),
          payoffAtExpiryDescription: '+max(K - S_T, 0)',
        },
        {
          instrument: 'Underlying Spot',
          action: 'buy',
          quantity: cleanZero(dfQ),
          cashFlowAtT0: cleanZero(-pvSpot),
          payoffAtExpiryDescription: '+S_T',
        },
        {
          instrument: 'Risk-Free Bond (PV of K)',
          action: 'borrow',
          quantity: 1,
          cashFlowAtT0: cleanZero(pvStrike),
          payoffAtExpiryDescription: '-K',
        },
      );
    } else {
      arbitrageDirection = 'buy-call-sell-put-short-stock-lend-pvK';
      syntheticLegs.push(
        {
          instrument: `Call (K=${K})`,
          action: 'buy',
          quantity: 1,
          cashFlowAtT0: cleanZero(-mktCall),
          payoffAtExpiryDescription: '+max(S_T - K, 0)',
        },
        {
          instrument: `Put (K=${K})`,
          action: 'sell',
          quantity: 1,
          cashFlowAtT0: cleanZero(mktPut),
          payoffAtExpiryDescription: '-max(K - S_T, 0)',
        },
        {
          instrument: 'Underlying Spot',
          action: 'sell',
          quantity: cleanZero(dfQ),
          cashFlowAtT0: cleanZero(pvSpot),
          payoffAtExpiryDescription: '-S_T',
        },
        {
          instrument: 'Risk-Free Bond (PV of K)',
          action: 'lend',
          quantity: 1,
          cashFlowAtT0: cleanZero(-pvStrike),
          payoffAtExpiryDescription: '+K',
        },
      );
    }
  }

  return {
    pvSpot,
    pvStrike,
    theoreticalDiff,
    marketDiff,
    parityGap,
    absGap,
    arbitrageDirection,
    lockedArbitrageProfit,
    netDeltaAtEntry,
    syntheticCallFromPut,
    syntheticPutFromCall,
    referenceCallPrice,
    referencePutPrice,
    syntheticLegs,
  };
}
