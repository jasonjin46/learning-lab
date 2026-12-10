import {
  type OptionType,
  type PositionSide,
  priceBsmOption,
} from './blackScholes';

export type HedgingScenario =
  | 'calm-low-rv'
  | 'choppy-high-rv'
  | 'crash-gap'
  | 'steady-trend';

export type RebalanceMode =
  | 'every-step'
  | 'every-3-steps'
  | 'delta-band'
  | 'unhedged';

export interface DeltaHedgeStep {
  step: number;
  timeRemainingYears: number;
  spot: number;
  optionValue: number;
  delta: number;
  gamma: number;
  hedgeShares: number;
  rebalanced: boolean;
  gammaPnl: number;
  thetaDecay: number;
  feeCost: number;
  cumulativeHedgedPnl: number;
  cumulativeUnhedgedPnl: number;
  theoreticalVarPnl: number;
}

export interface DeltaHedgingResult {
  steps: DeltaHedgeStep[];
  initialOptionPrice: number;
  impliedVol: number;
  realizedVolInput: number;
  realizedVolActual: number;
  rebalanceCount: number;
  totalFees: number;
  hedgedPnl: number;
  unhedgedPnl: number;
  theoreticalVarPnl: number;
  totalGammaPnl: number;
  totalThetaDecay: number;
  dermanKamalStdErr: number;
}

function cleanZero(x: number): number {
  if (!Number.isFinite(x) || Number.isNaN(x)) return 0;
  return x === 0 ? 0 : x;
}

function buildScenarioLogReturns(
  scenario: HedgingScenario,
  steps: number,
  timeYears: number,
  realizedVol: number,
): number[] {
  const dt = timeYears / steps;
  const targetVarTotal = realizedVol * realizedVol * timeYears;

  if (scenario === 'calm-low-rv') {
    const raw: number[] = [];
    for (let k = 1; k <= steps; k += 1) {
      raw.push(Math.sin(k * 1.1) + 0.45 * Math.cos(k * 2.3));
    }
    const mean = raw.reduce((a, b) => a + b, 0) / raw.length;
    const centered = raw.map((v) => v - mean);
    const sumSq = centered.reduce((a, b) => a + b * b, 0) || 1;
    const scale = Math.sqrt(targetVarTotal / sumSq);
    return centered.map((v) => v * scale);
  }

  if (scenario === 'choppy-high-rv') {
    const raw: number[] = [];
    for (let k = 1; k <= steps; k += 1) {
      const alt = k % 2 === 1 ? 1 : -1;
      raw.push(alt * (0.75 + 0.45 * Math.abs(Math.sin(k * 1.35))) + 0.4 * Math.sin(k * 1.9));
    }
    const mean = raw.reduce((a, b) => a + b, 0) / raw.length;
    const centered = raw.map((v) => v - mean);
    const sumSq = centered.reduce((a, b) => a + b * b, 0) || 1;
    const scale = Math.sqrt(targetVarTotal / sumSq);
    return centered.map((v) => v * scale);
  }

  if (scenario === 'crash-gap') {
    const gapStep1 = Math.max(2, Math.floor(steps * 0.55));
    const gapStep2 = Math.min(steps - 1, gapStep1 + 1);
    const gapDropTotal = -Math.max(0.14, Math.min(0.32, 0.5 * realizedVol + 0.08));
    const returns: number[] = [];
    const baseNoiseVol = Math.max(0.05, realizedVol * 0.45);
    const rawNoise: number[] = [];
    for (let k = 1; k <= steps; k += 1) {
      rawNoise.push(Math.sin(k * 1.7) * 0.8 + (k % 2 === 0 ? 0.3 : -0.3));
    }
    const noiseMean = rawNoise.reduce((a, b) => a + b, 0) / rawNoise.length;
    const centered = rawNoise.map((v) => v - noiseMean);
    const sumSq = centered.reduce((a, b) => a + b * b, 0) || 1;
    const noiseScale = Math.sqrt((baseNoiseVol * baseNoiseVol * timeYears) / sumSq);

    for (let k = 1; k <= steps; k += 1) {
      if (k === gapStep1) {
        returns.push(0.65 * gapDropTotal);
      } else if (k === gapStep2) {
        returns.push(0.35 * gapDropTotal);
      } else {
        returns.push(centered[k - 1] * noiseScale);
      }
    }
    return returns;
  }

  // 'steady-trend'
  const trendDriftPerStep = (0.16 * Math.max(0.25, timeYears * 3)) / steps;
  const noiseRaw: number[] = [];
  for (let k = 1; k <= steps; k += 1) {
    noiseRaw.push(Math.sin(k * 1.4));
  }
  const nMean = noiseRaw.reduce((a, b) => a + b, 0) / noiseRaw.length;
  const centered = noiseRaw.map((v) => v - nMean);
  const sumSq = centered.reduce((a, b) => a + b * b, 0) || 1;
  const scale = Math.sqrt((realizedVol * realizedVol * dt * steps * 0.5) / sumSq);
  return centered.map((v) => trendDriftPerStep + v * scale);
}

export function simulateDeltaHedging(input: {
  spot0: number;
  strike: number;
  timeYears: number;
  rate: number;
  impliedVol: number;
  realizedVol: number;
  scenario: HedgingScenario;
  rebalanceMode: RebalanceMode;
  deltaBand?: number;
  feeBps: number;
  optionSide: PositionSide;
  optionType: OptionType;
  steps?: number;
}): DeltaHedgingResult {
  const spot0 = Number.isFinite(input.spot0) ? Math.max(0.01, input.spot0) : 100;
  const strike = Number.isFinite(input.strike) ? Math.max(0.01, input.strike) : 100;
  const timeYears = Number.isFinite(input.timeYears)
    ? Math.max(1 / 365, input.timeYears)
    : 30 / 365;
  const rate = Number.isFinite(input.rate) ? input.rate : 0.05;
  const impliedVol = Number.isFinite(input.impliedVol)
    ? Math.max(0.01, input.impliedVol)
    : 0.2;
  const realizedVol = Number.isFinite(input.realizedVol)
    ? Math.max(0.01, input.realizedVol)
    : 0.2;
  const feeBps = Number.isFinite(input.feeBps) ? Math.max(0, input.feeBps) : 0;
  const deltaBand =
    input.deltaBand !== undefined && Number.isFinite(input.deltaBand)
      ? Math.max(0.005, input.deltaBand)
      : 0.08;
  const stepsCount = Math.max(
    5,
    Math.min(252, Math.round(input.steps ?? 30)),
  );

  const sideSign: 1 | -1 = input.optionSide === 'long' ? 1 : -1;
  const dt = timeYears / stepsCount;
  const feeRate = feeBps / 10000;

  const logReturns = buildScenarioLogReturns(
    input.scenario,
    stepsCount,
    timeYears,
    realizedVol,
  );

  const bsm0 = priceBsmOption(input.optionType, {
    spot: spot0,
    strike,
    timeYears,
    rate,
    vol: impliedVol,
  });

  const initialOptionPrice = bsm0.price;
  let hedgeShares =
    input.rebalanceMode === 'unhedged' ? 0 : cleanZero(-sideSign * bsm0.delta);
  const initialFee =
    input.rebalanceMode === 'unhedged'
      ? 0
      : Math.abs(hedgeShares) * spot0 * feeRate;

  // Self-financing hedged cash account: starts with -sideSign*V0 - hedgeShares*S0 - initialFee
  let cash = -sideSign * initialOptionPrice - hedgeShares * spot0 - initialFee;
  let rebalanceCount = input.rebalanceMode === 'unhedged' ? 0 : 1;
  let totalFees = initialFee;
  let totalGammaPnl = 0;
  let totalThetaDecay = 0;
  let theoreticalVarPnl = 0;
  let sumRetSq = 0;

  const stepResults: DeltaHedgeStep[] = [
    {
      step: 0,
      timeRemainingYears: cleanZero(timeYears),
      spot: cleanZero(spot0),
      optionValue: cleanZero(bsm0.price),
      delta: cleanZero(bsm0.delta),
      gamma: cleanZero(bsm0.gamma),
      hedgeShares,
      rebalanced: input.rebalanceMode !== 'unhedged',
      gammaPnl: 0,
      thetaDecay: 0,
      feeCost: cleanZero(initialFee),
      cumulativeHedgedPnl: cleanZero(-initialFee),
      cumulativeUnhedgedPnl: 0,
      theoreticalVarPnl: 0,
    },
  ];

  let prevSpot = spot0;
  let prevBsm = bsm0;

  for (let k = 1; k <= stepsCount; k += 1) {
    const ret = logReturns[k - 1];
    sumRetSq += ret * ret;
    const spot = prevSpot * Math.exp(ret);
    const timeRemainingYears = Math.max(0, timeYears - k * dt);

    cash *= Math.exp(rate * dt);

    const bsm = priceBsmOption(input.optionType, {
      spot,
      strike,
      timeYears: timeRemainingYears,
      rate,
      vol: impliedVol,
    });

    const dS = spot - prevSpot;
    const stepGammaPnl = sideSign * 0.5 * prevBsm.gamma * dS * dS;
    const stepThetaDecay = sideSign * prevBsm.thetaAnnual * dt;
    const stepRvSq = (ret * ret) / dt;
    const stepTheoVar =
      sideSign *
      0.5 *
      prevBsm.gamma *
      prevSpot *
      prevSpot *
      (stepRvSq - impliedVol * impliedVol) *
      dt;

    totalGammaPnl += stepGammaPnl;
    totalThetaDecay += stepThetaDecay;
    theoreticalVarPnl += stepTheoVar;

    let rebalanced = false;
    let stepFee = 0;
    const targetHedge = -sideSign * bsm.delta;

    if (k < stepsCount && input.rebalanceMode !== 'unhedged') {
      const shouldRebalance =
        input.rebalanceMode === 'every-step' ||
        (input.rebalanceMode === 'every-3-steps' && k % 3 === 0) ||
        (input.rebalanceMode === 'delta-band' &&
          Math.abs(hedgeShares - targetHedge) >= deltaBand);

      if (shouldRebalance) {
        const tradeShares = targetHedge - hedgeShares;
        stepFee = Math.abs(tradeShares) * spot * feeRate;
        cash -= tradeShares * spot + stepFee;
        hedgeShares = cleanZero(targetHedge);
        rebalanced = true;
        rebalanceCount += 1;
        totalFees += stepFee;
      }
    }

    const cumulativeHedgedPnl = sideSign * bsm.price + hedgeShares * spot + cash;
    const cumulativeUnhedgedPnl =
      sideSign * (bsm.price - initialOptionPrice * Math.exp(rate * k * dt));

    stepResults.push({
      step: k,
      timeRemainingYears: cleanZero(timeRemainingYears),
      spot: cleanZero(spot),
      optionValue: cleanZero(bsm.price),
      delta: cleanZero(bsm.delta),
      gamma: cleanZero(bsm.gamma),
      hedgeShares,
      rebalanced,
      gammaPnl: cleanZero(stepGammaPnl),
      thetaDecay: cleanZero(stepThetaDecay),
      feeCost: cleanZero(stepFee),
      cumulativeHedgedPnl: cleanZero(cumulativeHedgedPnl),
      cumulativeUnhedgedPnl: cleanZero(cumulativeUnhedgedPnl),
      theoreticalVarPnl: cleanZero(theoreticalVarPnl),
    });

    prevSpot = spot;
    prevBsm = bsm;
  }

  const last = stepResults[stepResults.length - 1];
  const realizedVolActual = cleanZero(Math.sqrt(sumRetSq / timeYears));
  const dermanKamalStdErr =
    rebalanceCount > 0
      ? cleanZero(
          Math.sqrt(Math.PI / 4) *
            bsm0.vegaAnnual *
            (impliedVol / Math.sqrt(rebalanceCount)),
        )
      : 0;

  return {
    steps: stepResults,
    initialOptionPrice: cleanZero(initialOptionPrice),
    impliedVol: cleanZero(impliedVol),
    realizedVolInput: cleanZero(realizedVol),
    realizedVolActual,
    rebalanceCount,
    totalFees: cleanZero(totalFees),
    hedgedPnl: last.cumulativeHedgedPnl,
    unhedgedPnl: last.cumulativeUnhedgedPnl,
    theoreticalVarPnl: cleanZero(theoreticalVarPnl),
    totalGammaPnl: cleanZero(totalGammaPnl),
    totalThetaDecay: cleanZero(totalThetaDecay),
    dermanKamalStdErr,
  };
}
