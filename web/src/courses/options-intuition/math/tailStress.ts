import { priceBsmOption } from './blackScholes';

export type TailStrategy =
  | 'naked-short-put'
  | 'naked-short-straddle'
  | 'bull-put-spread'
  | 'iron-condor';

export type TailShockScenario =
  | '1998-ltcm'
  | '2018-volmageddon'
  | '2020-covid-crash'
  | 'crypto-inverse-crash';

export type MarginMode = 'linear-usd' | 'inverse-coin';

export interface TailShockProfile {
  scenario: TailShockScenario;
  label: string;
  year: number;
  spotShockPct: number; // e.g. -0.34 for -34%
  ivMultiplier: number;
}

export const TAIL_SHOCK_PROFILES: Record<TailShockScenario, TailShockProfile> = {
  '1998-ltcm': {
    scenario: '1998-ltcm',
    label: '1998 LTCM 俄债违约冲击',
    year: 1998,
    spotShockPct: -0.22,
    ivMultiplier: 2.4,
  },
  '2018-volmageddon': {
    scenario: '2018-volmageddon',
    label: '2018 Volmageddon (VIX +115.6%)',
    year: 2018,
    spotShockPct: -0.12,
    ivMultiplier: 2.8,
  },
  '2020-covid-crash': {
    scenario: '2020-covid-crash',
    label: '2020 年 3 月熔断黑天鹅',
    year: 2020,
    spotShockPct: -0.34,
    ivMultiplier: 3.0,
  },
  'crypto-inverse-crash': {
    scenario: 'crypto-inverse-crash',
    label: '加密币本位 -50% 连环爆仓',
    year: 2020,
    spotShockPct: -0.5,
    ivMultiplier: 2.6,
  },
};

export interface TailStressSummary {
  strategy: TailStrategy;
  marginMode: MarginMode;
  spotPostShock: number;
  ivPostShock: number;
  entryCredit: number; // in account units (USD or Coin)
  shockBuybackCost: number; // in account units (USD or Coin)
  pnl: number; // in account units
  endingEquity: number; // in account units
  equityLossPct: number; // 0..100+ in account units
  peakDrawdownPct: number; // 0..100+ in account units
  usdEquivalentEndingEquity: number;
  usdEquivalentLossPct: number; // 0..100+
  marginRequirement: number; // in account units
  minMarginRatio: number; // endingEquity / marginRequirement (finite)
  liquidated: boolean;
  maxTheoreticalLoss: number | null; // in account units; null if uncapped in account units (e.g. naked straddle, or any inverse-coin put/spread as S -> 0)
  usdMaxTheoreticalLoss: number | null; // in USD; finite for USD-capped structures (naked put / defined-risk spreads) even under inverse-coin margin
}

export interface TailStressResult extends TailStressSummary {
  scenarioProfile: TailShockProfile;
  definedRiskComparison: TailStressSummary;
}

export interface TailStressInput {
  accountEquity: number;
  spot0: number;
  strike: number;
  timeYears: number;
  rate: number;
  iv0: number;
  strategy: TailStrategy;
  contracts: number;
  shockScenario: TailShockScenario;
  marginMode: MarginMode;
  spreadWidthPct?: number;
}

function cleanZero(x: number): number {
  if (!Number.isFinite(x) || Number.isNaN(x)) return 0;
  return x === 0 ? 0 : x;
}

function priceStrategyUsd(
  strategy: TailStrategy,
  spot: number,
  strike: number,
  timeYears: number,
  rate: number,
  vol: number,
  width: number,
): {
  netShortValueUsd: number;
  putMarkUsd: number;
  callMarkUsd: number;
} {
  if (strategy === 'naked-short-put') {
    const p = priceBsmOption('put', { spot, strike, timeYears, rate, vol }).price;
    return { netShortValueUsd: p, putMarkUsd: p, callMarkUsd: 0 };
  }

  if (strategy === 'naked-short-straddle') {
    const p = priceBsmOption('put', { spot, strike, timeYears, rate, vol }).price;
    const c = priceBsmOption('call', { spot, strike, timeYears, rate, vol }).price;
    return { netShortValueUsd: p + c, putMarkUsd: p, callMarkUsd: c };
  }

  if (strategy === 'bull-put-spread') {
    const kLong = Math.max(0.01, strike - width);
    const pShort = priceBsmOption('put', { spot, strike, timeYears, rate, vol }).price;
    const pLong = priceBsmOption('put', { spot, strike: kLong, timeYears, rate, vol }).price;
    return {
      netShortValueUsd: Math.max(0, pShort - pLong),
      putMarkUsd: Math.max(0, pShort - pLong),
      callMarkUsd: 0,
    };
  }

  // 'iron-condor'
  const kPutShort = strike;
  const kPutLong = Math.max(0.01, kPutShort - width);
  const kCallShort = Math.max(spot * 1.05, strike * 1.05);
  const kCallLong = kCallShort + width;
  const pShort = priceBsmOption('put', { spot, strike: kPutShort, timeYears, rate, vol }).price;
  const pLong = priceBsmOption('put', { spot, strike: kPutLong, timeYears, rate, vol }).price;
  const cShort = priceBsmOption('call', { spot, strike: kCallShort, timeYears, rate, vol }).price;
  const cLong = priceBsmOption('call', { spot, strike: kCallLong, timeYears, rate, vol }).price;

  const putSpread = Math.max(0, pShort - pLong);
  const callSpread = Math.max(0, cShort - cLong);
  return {
    netShortValueUsd: putSpread + callSpread,
    putMarkUsd: putSpread,
    callMarkUsd: callSpread,
  };
}

function runTailStressCore(
  input: TailStressInput,
  strategyOverride?: TailStrategy,
): TailStressSummary {
  const strategy = strategyOverride ?? input.strategy;
  const accountEquity = Number.isFinite(input.accountEquity)
    ? Math.max(0.0001, input.accountEquity)
    : 100000;
  const spot0 = Number.isFinite(input.spot0) ? Math.max(0.01, input.spot0) : 100;
  const strike = Number.isFinite(input.strike) ? Math.max(0.01, input.strike) : spot0;
  const timeYears = Number.isFinite(input.timeYears)
    ? Math.max(1 / 365, input.timeYears)
    : 30 / 365;
  const rate = Number.isFinite(input.rate) ? input.rate : 0.05;
  const iv0 = Number.isFinite(input.iv0) ? Math.max(0.02, input.iv0) : 0.22;
  const contracts = Number.isFinite(input.contracts)
    ? Math.max(0, input.contracts)
    : 0;
  const spreadWidthPct =
    input.spreadWidthPct !== undefined && Number.isFinite(input.spreadWidthPct)
      ? Math.max(0.02, Math.min(0.4, input.spreadWidthPct))
      : 0.1;

  const profile = TAIL_SHOCK_PROFILES[input.shockScenario];
  const spotPostShock = spot0 * (1 + profile.spotShockPct);
  const ivPostShock = Math.min(3.5, iv0 * profile.ivMultiplier);
  const tPost = Math.max(1 / 365, timeYears * 0.85);
  const width = spot0 * spreadWidthPct;

  const t0Val = priceStrategyUsd(strategy, spot0, strike, timeYears, rate, iv0, width);
  const shockVal = priceStrategyUsd(
    strategy,
    spotPostShock,
    strike,
    tPost,
    rate,
    ivPostShock,
    width,
  );

  if (input.marginMode === 'linear-usd') {
    const entryCredit = cleanZero(contracts * t0Val.netShortValueUsd);
    const shockBuybackCost = cleanZero(contracts * shockVal.netShortValueUsd);
    const pnl = cleanZero(entryCredit - shockBuybackCost);
    const endingEquity = cleanZero(accountEquity + pnl);
    const equityLossPct = cleanZero(
      accountEquity > 0 ? Math.max(0, ((accountEquity - endingEquity) / accountEquity) * 100) : 0,
    );

    let marginPerContract = 0;
    let maxTheoreticalLoss: number | null = null;

    if (strategy === 'naked-short-put') {
      const otmPut = Math.max(0, spotPostShock - strike);
      marginPerContract =
        shockVal.putMarkUsd +
        Math.max(0.1 * strike, 0.2 * spotPostShock - otmPut);
      maxTheoreticalLoss = cleanZero(contracts * Math.max(0, strike - t0Val.netShortValueUsd));
    } else if (strategy === 'naked-short-straddle') {
      const otmPut = Math.max(0, spotPostShock - strike);
      const otmCall = Math.max(0, strike - spotPostShock);
      const putReq =
        shockVal.putMarkUsd +
        Math.max(0.1 * strike, 0.2 * spotPostShock - otmPut);
      const callReq =
        shockVal.callMarkUsd +
        Math.max(0.1 * spotPostShock, 0.2 * spotPostShock - otmCall);
      marginPerContract =
        putReq >= callReq
          ? putReq + shockVal.callMarkUsd
          : callReq + shockVal.putMarkUsd;
      maxTheoreticalLoss = null;
    } else {
      const cappedPerContract = Math.max(0, width - t0Val.netShortValueUsd);
      marginPerContract = cappedPerContract;
      maxTheoreticalLoss = cleanZero(contracts * cappedPerContract);
    }

    const marginRequirement = cleanZero(contracts * marginPerContract);
    const minMarginRatio =
      marginRequirement <= 0
        ? 100
        : cleanZero(Math.max(0, endingEquity / marginRequirement));
    const liquidated =
      contracts > 0 && (endingEquity <= 0 || endingEquity < marginRequirement);

    return {
      strategy,
      marginMode: 'linear-usd',
      spotPostShock: cleanZero(spotPostShock),
      ivPostShock: cleanZero(ivPostShock),
      entryCredit,
      shockBuybackCost,
      pnl,
      endingEquity,
      equityLossPct,
      peakDrawdownPct: equityLossPct,
      usdEquivalentEndingEquity: endingEquity,
      usdEquivalentLossPct: equityLossPct,
      marginRequirement,
      minMarginRatio,
      liquidated,
      maxTheoreticalLoss,
      usdMaxTheoreticalLoss: maxTheoreticalLoss,
    };
  }

  // 'inverse-coin' mode: coin-denominated equity, margin, and PnL
  const entryCreditCoinPerUnit = t0Val.netShortValueUsd / spot0;
  const shockPutCoin = shockVal.putMarkUsd / spotPostShock;
  const shockCallCoin = shockVal.callMarkUsd / spotPostShock;
  const shockBuybackCoinPerUnit = shockVal.netShortValueUsd / spotPostShock;

  const entryCredit = cleanZero(contracts * entryCreditCoinPerUnit);
  const shockBuybackCost = cleanZero(contracts * shockBuybackCoinPerUnit);
  const pnl = cleanZero(entryCredit - shockBuybackCost);
  const endingEquity = cleanZero(accountEquity + pnl);
  const equityLossPct = cleanZero(
    accountEquity > 0 ? Math.max(0, ((accountEquity - endingEquity) / accountEquity) * 100) : 0,
  );

  const initialUsd = accountEquity * spot0;
  const usdEquivalentEndingEquity = cleanZero(endingEquity * spotPostShock);
  const usdEquivalentLossPct = cleanZero(
    initialUsd > 0 ? Math.max(0, (1 - usdEquivalentEndingEquity / initialUsd) * 100) : 0,
  );

  let marginPerContractCoin = 0;
  let maxTheoreticalLoss: number | null = null;
  let usdMaxTheoreticalLoss: number | null = null;

  if (strategy === 'naked-short-put') {
    // Deribit real maintenance margin floor: max(0.075, 0.075 * Mark) + Mark
    marginPerContractCoin =
      Math.max(0.075, 0.075 * shockPutCoin) + shockPutCoin;
    maxTheoreticalLoss = null; // (K - S)/S -> unbounded in coin units as S -> 0
    usdMaxTheoreticalLoss = cleanZero(
      contracts * Math.max(0, strike - t0Val.netShortValueUsd),
    );
  } else if (strategy === 'naked-short-straddle') {
    const domMark = Math.max(shockPutCoin, shockCallCoin);
    marginPerContractCoin =
      Math.max(0.075, 0.075 * domMark) + shockPutCoin + shockCallCoin;
    maxTheoreticalLoss = null;
    usdMaxTheoreticalLoss = null;
  } else {
    // Inverse defined-risk spread: USD payoff is capped at width, but coin loss (width / S_T - credit) is unbounded as S_T -> 0.
    // Margin at scenario shock uses shock-level coin width.
    const shockSpreadCoin = Math.max(0, width / spotPostShock - entryCreditCoinPerUnit);
    marginPerContractCoin = shockSpreadCoin;
    maxTheoreticalLoss = null;
    usdMaxTheoreticalLoss = cleanZero(
      contracts * Math.max(0, width - t0Val.netShortValueUsd),
    );
  }

  const marginRequirement = cleanZero(contracts * marginPerContractCoin);
  const minMarginRatio =
    marginRequirement <= 0
      ? 100
      : cleanZero(Math.max(0, endingEquity / marginRequirement));
  const liquidated =
    contracts > 0 && (endingEquity <= 0 || endingEquity < marginRequirement);

  return {
    strategy,
    marginMode: 'inverse-coin',
    spotPostShock: cleanZero(spotPostShock),
    ivPostShock: cleanZero(ivPostShock),
    entryCredit,
    shockBuybackCost,
    pnl,
    endingEquity,
    equityLossPct,
    peakDrawdownPct: equityLossPct,
    usdEquivalentEndingEquity,
    usdEquivalentLossPct,
    marginRequirement,
    minMarginRatio,
    liquidated,
    maxTheoreticalLoss,
    usdMaxTheoreticalLoss,
  };
}

export function simulateTailStress(input: TailStressInput): TailStressResult {
  const main = runTailStressCore(input);
  const definedRiskComparison = runTailStressCore(input, 'bull-put-spread');
  return {
    ...main,
    scenarioProfile: TAIL_SHOCK_PROFILES[input.shockScenario],
    definedRiskComparison,
  };
}
