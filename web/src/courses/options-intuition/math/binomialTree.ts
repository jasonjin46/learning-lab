import { type BsmParams, type OptionType, priceBsmOption } from './blackScholes';

export interface BinomialParams extends BsmParams {
  steps: number; // N in [1, 500]
  style: 'european' | 'american';
}

export interface BinomialNode {
  step: number; // i in [0..N]
  upMoves: number; // j in [0..i]
  spot: number;
  optionValue: number;
  intrinsicValue: number;
  continuationValue: number;
  earlyExerciseOptimal: boolean;
  deltaHedge: number | null; // replicating shares at this node (null at terminal step)
  cashBond: number | null; // replicating risk-free bond value at this node (null at terminal step)
}

export interface BinomialResult {
  price: number;
  europeanPrice: number;
  americanPrice: number;
  earlyExercisePremium: number; // americanPrice - europeanPrice >= 0
  u: number;
  d: number;
  pRiskNeutral: number; // (exp((r-q)*dt) - d) / (u - d)
  dt: number;
  arbitrageFree: boolean; // d < exp((r-q)*dt) < u
  earlyExerciseCount: number;
  bsmReferencePrice: number;
  convergenceError: number; // |europeanPrice - bsmReferencePrice|
  /** Populated when steps <= 8 for interactive tree visualization */
  nodes?: BinomialNode[][];
}

function cleanZero(x: number): number {
  if (!Number.isFinite(x) || Number.isNaN(x)) return 0;
  return x === 0 ? 0 : x;
}

function intrinsicPayoff(type: OptionType, spot: number, strike: number): number {
  return type === 'call' ? Math.max(spot - strike, 0) : Math.max(strike - spot, 0);
}

export function priceBinomialCRR(type: OptionType, params: BinomialParams): BinomialResult {
  const S = Number.isFinite(params.spot) ? Math.max(0, params.spot) : 0;
  const K = Number.isFinite(params.strike) ? Math.max(0, params.strike) : 0;
  const T = Number.isFinite(params.timeYears) ? Math.max(0, params.timeYears) : 0;
  const r = Number.isFinite(params.rate) ? params.rate : 0;
  const vol = Number.isFinite(params.vol) ? Math.max(0, params.vol) : 0;
  const q = Number.isFinite(params.divYield) ? Math.max(0, params.divYield ?? 0) : 0;
  const stepsRaw = Number.isFinite(params.steps) ? Math.round(params.steps) : 1;
  const N = Math.max(1, Math.min(500, stepsRaw));
  const style = params.style;

  const bsmReferencePrice = priceBsmOption(type, {
    spot: S,
    strike: K,
    timeYears: T,
    rate: r,
    vol,
    divYield: q,
  }).price;

  // Degenerate expiration branch
  if (T <= 1e-9) {
    const val = cleanZero(intrinsicPayoff(type, S, K));
    const result: BinomialResult = {
      price: val,
      europeanPrice: val,
      americanPrice: val,
      earlyExercisePremium: 0,
      u: 1,
      d: 1,
      pRiskNeutral: 0.5,
      dt: 0,
      arbitrageFree: true,
      earlyExerciseCount: 0,
      bsmReferencePrice,
      convergenceError: cleanZero(Math.abs(val - bsmReferencePrice)),
    };
    if (N <= 8) {
      const nodes: BinomialNode[][] = [];
      for (let i = 0; i <= N; i += 1) {
        const level: BinomialNode[] = [];
        for (let j = 0; j <= i; j += 1) {
          level.push({
            step: i,
            upMoves: j,
            spot: S,
            optionValue: val,
            intrinsicValue: val,
            continuationValue: val,
            earlyExerciseOptimal: false,
            deltaHedge: i < N ? 0 : null,
            cashBond: i < N ? val : null,
          });
        }
        nodes.push(level);
      }
      result.nodes = nodes;
    }
    return result;
  }

  const dt = T / N;
  const discount = Math.exp(-r * dt);
  const growth = Math.exp((r - q) * dt);

  // Degenerate zero-volatility branch
  if (vol <= 1e-8) {
    const fwdS = S * Math.exp((r - q) * T);
    const euroVal = cleanZero(Math.exp(-r * T) * intrinsicPayoff(type, fwdS, K));
    const spotIntr = cleanZero(intrinsicPayoff(type, S, K));
    const amerVal = cleanZero(Math.max(euroVal, spotIntr));
    const price = style === 'american' ? amerVal : euroVal;
    const result: BinomialResult = {
      price,
      europeanPrice: euroVal,
      americanPrice: amerVal,
      earlyExercisePremium: cleanZero(Math.max(0, amerVal - euroVal)),
      u: 1,
      d: 1,
      pRiskNeutral: 0.5,
      dt: cleanZero(dt),
      arbitrageFree: Math.abs(growth - 1) < 1e-12,
      earlyExerciseCount: style === 'american' && amerVal > euroVal + 1e-12 ? 1 : 0,
      bsmReferencePrice,
      convergenceError: cleanZero(Math.abs(euroVal - bsmReferencePrice)),
    };
    if (N <= 8) {
      const nodes: BinomialNode[][] = [];
      for (let i = 0; i <= N; i += 1) {
        const level: BinomialNode[] = [];
        const remT = (N - i) * dt;
        const sNode = S * Math.exp((r - q) * i * dt);
        const cont = Math.exp(-r * remT) * intrinsicPayoff(type, S * Math.exp((r - q) * T), K);
        const intr = intrinsicPayoff(type, sNode, K);
        const opt = style === 'american' ? Math.max(cont, intr) : cont;
        for (let j = 0; j <= i; j += 1) {
          level.push({
            step: i,
            upMoves: j,
            spot: cleanZero(sNode),
            optionValue: cleanZero(opt),
            intrinsicValue: cleanZero(intr),
            continuationValue: cleanZero(cont),
            earlyExerciseOptimal: style === 'american' && i < N && intr > cont + 1e-12,
            deltaHedge: i < N ? 0 : null,
            cashBond: i < N ? cleanZero(cont) : null,
          });
        }
        nodes.push(level);
      }
      result.nodes = nodes;
    }
    return result;
  }

  const u = Math.exp(vol * Math.sqrt(dt));
  const d = 1 / u;
  const arbitrageFree = d < growth && growth < u;
  const rawP = (growth - d) / (u - d);
  const p = Math.min(1, Math.max(0, rawP));
  const oneMinusP = 1 - p;

  const euroVals = new Float64Array(N + 1);
  const amerVals = new Float64Array(N + 1);

  const buildNodes = N <= 8;
  const nodes: BinomialNode[][] | undefined = buildNodes
    ? Array.from({ length: N + 1 }, () => [])
    : undefined;

  // Terminal step i = N
  for (let j = 0; j <= N; j += 1) {
    const spot = S * Math.pow(u, j) * Math.pow(d, N - j);
    const payoff = intrinsicPayoff(type, spot, K);
    euroVals[j] = payoff;
    amerVals[j] = payoff;
    if (nodes) {
      nodes[N][j] = {
        step: N,
        upMoves: j,
        spot: cleanZero(spot),
        optionValue: cleanZero(payoff),
        intrinsicValue: cleanZero(payoff),
        continuationValue: cleanZero(payoff),
        earlyExerciseOptimal: false,
        deltaHedge: null,
        cashBond: null,
      };
    }
  }

  let americanEarlyExerciseCount = 0;

  // Backward induction from i = N - 1 down to 0
  for (let i = N - 1; i >= 0; i -= 1) {
    for (let j = 0; j <= i; j += 1) {
      const spot = S * Math.pow(u, j) * Math.pow(d, i - j);
      const intr = intrinsicPayoff(type, spot, K);

      const euroCont = discount * (p * euroVals[j + 1] + oneMinusP * euroVals[j]);
      euroVals[j] = euroCont;

      const amerCont = discount * (p * amerVals[j + 1] + oneMinusP * amerVals[j]);
      const earlyOpt = intr > amerCont + 1e-12;
      if (earlyOpt) {
        americanEarlyExerciseCount += 1;
      }
      const amerOpt = earlyOpt ? intr : amerCont;
      amerVals[j] = amerOpt;

      if (nodes) {
        const childUp = nodes[i + 1][j + 1];
        const childDown = nodes[i + 1][j];
        const vUp = childUp.optionValue;
        const vDown = childDown.optionValue;
        const sUp = childUp.spot;
        const sDown = childDown.spot;
        const deltaHedge = sUp !== sDown ? (vUp - vDown) / (sUp - sDown) : 0;
        const cashBond = discount * (vUp - deltaHedge * sUp);

        const selectedCont = style === 'american' ? amerCont : euroCont;
        const selectedVal = style === 'american' ? amerOpt : euroCont;
        const selectedEarly = style === 'american' ? earlyOpt : false;

        nodes[i][j] = {
          step: i,
          upMoves: j,
          spot: cleanZero(spot),
          optionValue: cleanZero(selectedVal),
          intrinsicValue: cleanZero(intr),
          continuationValue: cleanZero(selectedCont),
          earlyExerciseOptimal: selectedEarly,
          deltaHedge: cleanZero(deltaHedge),
          cashBond: cleanZero(cashBond),
        };
      }
    }
  }

  const europeanPrice = cleanZero(euroVals[0]);
  const americanPrice = cleanZero(Math.max(europeanPrice, amerVals[0]));
  const price = style === 'american' ? americanPrice : europeanPrice;
  const earlyExercisePremium = cleanZero(Math.max(0, americanPrice - europeanPrice));
  const earlyExerciseCount = style === 'american' ? americanEarlyExerciseCount : 0;

  return {
    price,
    europeanPrice,
    americanPrice,
    earlyExercisePremium,
    u: cleanZero(u),
    d: cleanZero(d),
    pRiskNeutral: cleanZero(rawP),
    dt: cleanZero(dt),
    arbitrageFree,
    earlyExerciseCount,
    bsmReferencePrice,
    convergenceError: cleanZero(Math.abs(europeanPrice - bsmReferencePrice)),
    ...(nodes ? { nodes } : {}),
  };
}
