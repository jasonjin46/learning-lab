import { priceBsmOption } from './blackScholes';

export interface SmileStrikePoint {
  strike: number;
  moneyness: number;
  logMoneyness: number;
  flatVol: number;
  marketVol: number;
  flatCallPrice: number;
  marketCallPrice: number;
  flatPutPrice: number;
  marketPutPrice: number;
  putPriceDiff: number;
  putDelta: number;
  callDelta: number;
}

export interface ImpliedVolSmileResult {
  spot: number;
  atmVol: number;
  points: SmileStrikePoint[];
  put25dStrike: number;
  put25dIv: number;
  call25dIv: number;
  putSkew25d: number; // put25dIv - atmVol
  otmPut90Iv: number;
  otmPutMinusAtm: number; // otmPut90Iv - atmVol
  riskReversal25d: number; // put25dIv - call25dIv
}

export interface VixStrikeContribution {
  strike: number;
  deltaK: number;
  qPrice: number;
  optionUsed: 'put' | 'call' | 'avg';
  invK2Weight: number;
  contribution: number;
  weightPct: number;
}

export interface ModelFreeVixResult {
  forward: number;
  k0: number;
  variance: number;
  vixIndex: number;
  totalPutWeightPct: number;
  totalCallWeightPct: number;
  contributions: VixStrikeContribution[];
}

function cleanZero(x: number): number {
  if (!Number.isFinite(x) || Number.isNaN(x)) return 0;
  return x === 0 ? 0 : x;
}

function evalSmileVol(
  strike: number,
  spot: number,
  atmVol: number,
  skewSlope: number,
  smileCurvature: number,
  crashTailIntensity: number,
): number {
  const m = Math.log(Math.max(1e-6, strike) / Math.max(1e-6, spot));
  const downside = Math.max(0, -m);
  const raw =
    atmVol -
    skewSlope * m +
    smileCurvature * m * m +
    crashTailIntensity * (1.4 * downside + 4.0 * downside * downside);
  return cleanZero(Math.min(5.0, Math.max(0.02, raw)));
}

export function buildImpliedVolSmile(input: {
  spot: number;
  atmVol: number;
  skewSlope: number;
  smileCurvature: number;
  crashTailIntensity: number;
  strikes: number[];
  timeYears: number;
  rate: number;
  divYield?: number;
}): ImpliedVolSmileResult {
  const spot = Number.isFinite(input.spot) ? Math.max(0.01, input.spot) : 100;
  const atmVol = Number.isFinite(input.atmVol)
    ? Math.min(5.0, Math.max(0.01, input.atmVol))
    : 0.2;
  const skewSlope = Number.isFinite(input.skewSlope) ? input.skewSlope : 0;
  const smileCurvature = Number.isFinite(input.smileCurvature)
    ? Math.max(0, input.smileCurvature)
    : 0;
  const crashTailIntensity = Number.isFinite(input.crashTailIntensity)
    ? Math.max(0, input.crashTailIntensity)
    : 0;
  const timeYears = Number.isFinite(input.timeYears)
    ? Math.max(1 / 365, input.timeYears)
    : 30 / 365;
  const rate = Number.isFinite(input.rate) ? input.rate : 0;
  const divYield = Number.isFinite(input.divYield)
    ? Math.max(0, input.divYield ?? 0)
    : 0;

  const sortedStrikes = Array.from(
    new Set(input.strikes.filter((k) => Number.isFinite(k) && k > 0)),
  ).sort((a, b) => a - b);

  const points: SmileStrikePoint[] = sortedStrikes.map((strike) => {
    const logMoneyness = cleanZero(Math.log(strike / spot));
    const marketVol = evalSmileVol(
      strike,
      spot,
      atmVol,
      skewSlope,
      smileCurvature,
      crashTailIntensity,
    );

    const flatCall = priceBsmOption('call', {
      spot,
      strike,
      timeYears,
      rate,
      vol: atmVol,
      divYield,
    });
    const flatPut = priceBsmOption('put', {
      spot,
      strike,
      timeYears,
      rate,
      vol: atmVol,
      divYield,
    });
    const mktCall = priceBsmOption('call', {
      spot,
      strike,
      timeYears,
      rate,
      vol: marketVol,
      divYield,
    });
    const mktPut = priceBsmOption('put', {
      spot,
      strike,
      timeYears,
      rate,
      vol: marketVol,
      divYield,
    });

    return {
      strike: cleanZero(strike),
      moneyness: cleanZero(strike / spot),
      logMoneyness,
      flatVol: cleanZero(atmVol),
      marketVol,
      flatCallPrice: flatCall.price,
      marketCallPrice: mktCall.price,
      flatPutPrice: flatPut.price,
      marketPutPrice: mktPut.price,
      putPriceDiff: cleanZero(mktPut.price - flatPut.price),
      putDelta: mktPut.delta,
      callDelta: mktCall.delta,
    };
  });

  // Fine moneyness scan to locate 25-delta Put & 25-delta Call strikes cleanly
  const scanCount = 81;
  let put25dStrike = spot * 0.92;
  let put25dIv = evalSmileVol(
    put25dStrike,
    spot,
    atmVol,
    skewSlope,
    smileCurvature,
    crashTailIntensity,
  );
  let bestPutDist = Infinity;

  let call25dIv = atmVol;
  let bestCallDist = Infinity;

  for (let i = 0; i < scanCount; i += 1) {
    const k = spot * (0.6 + (0.8 * i) / (scanCount - 1));
    const iv = evalSmileVol(
      k,
      spot,
      atmVol,
      skewSlope,
      smileCurvature,
      crashTailIntensity,
    );
    const pDelta = priceBsmOption('put', {
      spot,
      strike: k,
      timeYears,
      rate,
      vol: iv,
      divYield,
    }).delta;
    const pDist = Math.abs(pDelta - -0.25);
    if (pDist < bestPutDist) {
      bestPutDist = pDist;
      put25dStrike = k;
      put25dIv = iv;
    }

    const cDelta = priceBsmOption('call', {
      spot,
      strike: k,
      timeYears,
      rate,
      vol: iv,
      divYield,
    }).delta;
    const cDist = Math.abs(cDelta - 0.25);
    if (cDist < bestCallDist) {
      bestCallDist = cDist;
      call25dIv = iv;
    }
  }

  const otmPut90Iv = evalSmileVol(
    spot * 0.9,
    spot,
    atmVol,
    skewSlope,
    smileCurvature,
    crashTailIntensity,
  );

  return {
    spot: cleanZero(spot),
    atmVol: cleanZero(atmVol),
    points,
    put25dStrike: cleanZero(put25dStrike),
    put25dIv: cleanZero(put25dIv),
    call25dIv: cleanZero(call25dIv),
    putSkew25d: cleanZero(put25dIv - atmVol),
    otmPut90Iv: cleanZero(otmPut90Iv),
    otmPutMinusAtm: cleanZero(otmPut90Iv - atmVol),
    riskReversal25d: cleanZero(put25dIv - call25dIv),
  };
}

export function computeModelFreeVixApprox(input: {
  spot: number;
  rate: number;
  timeYears: number;
  strikes: number[];
  callPrices: number[];
  putPrices: number[];
}): ModelFreeVixResult {
  const spot = Number.isFinite(input.spot) ? Math.max(0.01, input.spot) : 100;
  const r = Number.isFinite(input.rate) ? input.rate : 0;
  const T = Number.isFinite(input.timeYears)
    ? Math.max(1 / 525600, input.timeYears)
    : 30 / 365;

  const rows: Array<{ strike: number; call: number; put: number }> = [];
  const len = Math.min(
    input.strikes.length,
    input.callPrices.length,
    input.putPrices.length,
  );
  for (let i = 0; i < len; i += 1) {
    const strike = input.strikes[i];
    const call = input.callPrices[i];
    const put = input.putPrices[i];
    if (
      Number.isFinite(strike) &&
      strike > 0 &&
      Number.isFinite(call) &&
      call >= 0 &&
      Number.isFinite(put) &&
      put >= 0
    ) {
      rows.push({ strike, call, put });
    }
  }
  rows.sort((a, b) => a.strike - b.strike);

  if (rows.length < 2) {
    return {
      forward: cleanZero(spot),
      k0: cleanZero(rows[0]?.strike ?? spot),
      variance: 0,
      vixIndex: 0,
      totalPutWeightPct: 0,
      totalCallWeightPct: 0,
      contributions: [],
    };
  }

  // Find ATM strike minimizing |C(K) - P(K)|
  let atmIdx = 0;
  let minDiff = Infinity;
  for (let i = 0; i < rows.length; i += 1) {
    const diff = Math.abs(rows[i].call - rows[i].put);
    if (diff < minDiff) {
      minDiff = diff;
      atmIdx = i;
    }
  }

  const expRT = Math.exp(r * T);
  const kAtm = rows[atmIdx].strike;
  const forward = cleanZero(
    kAtm + expRT * (rows[atmIdx].call - rows[atmIdx].put),
  );

  // K0: highest strike <= forward (fallback to lowest strike)
  let k0 = rows[0].strike;
  for (let i = 0; i < rows.length; i += 1) {
    if (rows[i].strike <= forward) {
      k0 = rows[i].strike;
    } else {
      break;
    }
  }

  let rawSum = 0;
  const rawContribs: Array<{
    strike: number;
    deltaK: number;
    qPrice: number;
    optionUsed: 'put' | 'call' | 'avg';
    invK2Weight: number;
    contribution: number;
  }> = [];

  for (let i = 0; i < rows.length; i += 1) {
    const k = rows[i].strike;
    const deltaK =
      i === 0
        ? rows[1].strike - rows[0].strike
        : i === rows.length - 1
          ? rows[i].strike - rows[i - 1].strike
          : 0.5 * (rows[i + 1].strike - rows[i - 1].strike);

    let qPrice: number;
    let optionUsed: 'put' | 'call' | 'avg';
    if (k < k0) {
      qPrice = rows[i].put;
      optionUsed = 'put';
    } else if (k > k0) {
      qPrice = rows[i].call;
      optionUsed = 'call';
    } else {
      qPrice = 0.5 * (rows[i].call + rows[i].put);
      optionUsed = 'avg';
    }

    const invK2Weight = 1 / (k * k);
    const contribution = ((2 / T) * (deltaK * invK2Weight) * expRT * qPrice);
    rawSum += contribution;
    rawContribs.push({
      strike: cleanZero(k),
      deltaK: cleanZero(deltaK),
      qPrice: cleanZero(qPrice),
      optionUsed,
      invK2Weight: cleanZero(invK2Weight),
      contribution: cleanZero(contribution),
    });
  }

  const fwdAdj = (1 / T) * Math.pow(forward / k0 - 1, 2);
  const variance = cleanZero(Math.max(0, rawSum - fwdAdj));
  const vixIndex = cleanZero(100 * Math.sqrt(variance));

  let totalPutWeightPct = 0;
  let totalCallWeightPct = 0;

  const contributions: VixStrikeContribution[] = rawContribs.map((c) => {
    const weightPct = rawSum > 0 ? cleanZero((c.contribution / rawSum) * 100) : 0;
    if (c.optionUsed === 'put') totalPutWeightPct += weightPct;
    else if (c.optionUsed === 'call') totalCallWeightPct += weightPct;
    else {
      totalPutWeightPct += 0.5 * weightPct;
      totalCallWeightPct += 0.5 * weightPct;
    }
    return {
      ...c,
      weightPct,
    };
  });

  return {
    forward,
    k0: cleanZero(k0),
    variance,
    vixIndex,
    totalPutWeightPct: cleanZero(totalPutWeightPct),
    totalCallWeightPct: cleanZero(totalCallWeightPct),
    contributions,
  };
}
