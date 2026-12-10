/**
 * Lesson 05 Math Engine: Markowitz (1952) Mean-Variance Portfolio Theory & Efficient Frontier.
 *
 * Grounded in:
 *  - Markowitz-1952 (p.77-83): Portfolio expected return mu_p = w^T mu, variance V = w^T Sigma w,
 *    law of large numbers failure when covariances are positive, diversification curvature for rho < 1.
 *  - Markowitz-MVT-UW (p.1-12): Closed-form GMV w_min = Sigma^{-1} e / (e^T Sigma^{-1} e),
 *    Two-Fund Theorem, One-Fund Tangency Portfolio, Capital Market Line (CML).
 *  - Rubinstein-2002 (p.3-4): Estimation-error sensitivity ("error maximizer").
 */

import type { ChallengeCheckItem } from '../../../shell/types';

export interface TwoAssetParams {
  muA: number;
  sigmaA: number;
  muB: number;
  sigmaB: number;
  /** Correlation coefficient rho in [-1, 1] */
  rho: number;
  riskFreeRate: number;
}

export interface FrontierPoint {
  weightA: number;
  weightB: number;
  expectedReturn: number;
  volatility: number;
  sharpeRatio: number;
  isEfficient: boolean;
}

export interface TwoAssetFrontierResult {
  points: FrontierPoint[];
  gmvPoint: FrontierPoint;
  tangencyPoint: FrontierPoint;
  /** Diversification benefit at 50/50 mix: weighted avg vol - actual portfolio vol */
  fiftyFiftyVolReduction: number;
}

export interface ThreeAssetInput {
  /** Expected returns [A, B, C] */
  means: [number, number, number];
  /** Annual volatilities [A, B, C] */
  sigmas: [number, number, number];
  /** Pairwise correlations [rhoAB, rhoAC, rhoBC] */
  correlations: [number, number, number];
  /** Current portfolio weights [wA, wB, wC] (will be normalized if sum != 1) */
  weights: [number, number, number];
  riskFreeRate: number;
}

export interface ThreeAssetPortfolioResult {
  weights: [number, number, number];
  expectedReturn: number;
  volatility: number;
  variance: number;
  sharpeRatio: number;
  covarianceMatrix: [[number, number, number], [number, number, number], [number, number, number]];
  gmvWeights: [number, number, number];
  gmvReturn: number;
  gmvVolatility: number;
  tangencyWeights: [number, number, number];
  tangencyReturn: number;
  tangencyVolatility: number;
  tangencySharpe: number;
}

/**
 * Exact 2-asset mean-variance statistics.
 */
export function computeTwoAssetPoint(
  weightA: number,
  params: TwoAssetParams,
): Omit<FrontierPoint, 'isEfficient'> {
  const wA = Math.max(0, Math.min(1, weightA));
  const wB = 1 - wA;
  const rho = Math.max(-1, Math.min(1, params.rho));
  const sA = Math.max(0, params.sigmaA);
  const sB = Math.max(0, params.sigmaB);

  const expectedReturn = wA * params.muA + wB * params.muB;
  const variance =
    wA * wA * sA * sA +
    wB * wB * sB * sB +
    2 * wA * wB * rho * sA * sB;
  const volatility = Math.sqrt(Math.max(0, variance));
  const sharpeRatio =
    volatility > 1e-6 ? (expectedReturn - params.riskFreeRate) / volatility : 0;

  return { weightA: wA, weightB: wB, expectedReturn, volatility, sharpeRatio };
}

/**
 * Closed-form long-only 2-asset Global Minimum Variance weight for asset A:
 *  wA* = (sigmaB^2 - rho * sigmaA * sigmaB) / (sigmaA^2 + sigmaB^2 - 2 * rho * sigmaA * sigmaB)
 */
export function computeTwoAssetGmvWeightA(params: TwoAssetParams): number {
  const rho = Math.max(-1, Math.min(1, params.rho));
  const sA = Math.max(0, params.sigmaA);
  const sB = Math.max(0, params.sigmaB);
  const varA = sA * sA;
  const varB = sB * sB;
  const covAB = rho * sA * sB;
  const denom = varA + varB - 2 * covAB;
  if (denom <= 1e-10) return 0.5;
  const raw = (varB - covAB) / denom;
  return Math.max(0, Math.min(1, raw));
}

export function buildTwoAssetFrontier(
  params: TwoAssetParams,
  steps = 40,
): TwoAssetFrontierResult {
  const count = Math.max(10, Math.round(steps));
  const gmvWeightA = computeTwoAssetGmvWeightA(params);
  const gmvBase = computeTwoAssetPoint(gmvWeightA, params);

  const rawPoints: FrontierPoint[] = [];
  for (let i = 0; i <= count; i += 1) {
    const wA = i / count;
    const pt = computeTwoAssetPoint(wA, params);
    rawPoints.push({
      ...pt,
      isEfficient: pt.expectedReturn >= gmvBase.expectedReturn - 1e-9,
    });
  }

  let tangencyPoint = rawPoints[0];
  for (const pt of rawPoints) {
    if (pt.sharpeRatio > tangencyPoint.sharpeRatio) {
      tangencyPoint = pt;
    }
  }

  // Refine tangency via fine grid around best
  const fineStep = 1 / 500;
  for (let w = 0; w <= 1 + 1e-9; w += fineStep) {
    const pt = computeTwoAssetPoint(Math.min(1, w), params);
    if (pt.sharpeRatio > tangencyPoint.sharpeRatio) {
      tangencyPoint = {
        ...pt,
        isEfficient: pt.expectedReturn >= gmvBase.expectedReturn - 1e-9,
      };
    }
  }

  const fiftyFifty = computeTwoAssetPoint(0.5, params);
  const weightedAvgVol = 0.5 * params.sigmaA + 0.5 * params.sigmaB;
  const fiftyFiftyVolReduction = Math.max(0, weightedAvgVol - fiftyFifty.volatility);

  return {
    points: rawPoints,
    gmvPoint: { ...gmvBase, isEfficient: true },
    tangencyPoint,
    fiftyFiftyVolReduction,
  };
}

/**
 * Solve 3x3 linear system A x = b with partial pivoting (pure helper).
 */
function solve3x3(
  A: [[number, number, number], [number, number, number], [number, number, number]],
  b: [number, number, number],
): [number, number, number] {
  const m = A.map((row, idx) => [...row, b[idx]]);
  for (let col = 0; col < 3; col += 1) {
    let pivotRow = col;
    for (let r = col + 1; r < 3; r += 1) {
      if (Math.abs(m[r][col]) > Math.abs(m[pivotRow][col])) {
        pivotRow = r;
      }
    }
    if (pivotRow !== col) {
      const tmp = m[col];
      m[col] = m[pivotRow];
      m[pivotRow] = tmp;
    }
    const diag = Math.abs(m[col][col]) < 1e-10 ? 1e-10 : m[col][col];
    for (let c = col; c < 4; c += 1) m[col][c] /= diag;
    for (let r = 0; r < 3; r += 1) {
      if (r === col) continue;
      const factor = m[r][col];
      for (let c = col; c < 4; c += 1) {
        m[r][c] -= factor * m[col][c];
      }
    }
  }
  return [m[0][3], m[1][3], m[2][3]];
}

/**
 * Ensures valid PSD 3x3 correlation matrix by shrinking off-diagonals if determinant <= 0.
 */
function buildCovarianceMatrix3(
  sigmas: [number, number, number],
  correlations: [number, number, number],
): [[number, number, number], [number, number, number], [number, number, number]] {
  let [r12, r13, r23] = correlations.map((c) => Math.max(-0.95, Math.min(0.95, c)));
  // Determinant of 3x3 correlation matrix = 1 + 2*r12*r13*r23 - r12^2 - r13^2 - r23^2
  let det = 1 + 2 * r12 * r13 * r23 - r12 * r12 - r13 * r13 - r23 * r23;
  let shrink = 0.95;
  while (det <= 0.02 && shrink > 0.05) {
    r12 *= shrink;
    r13 *= shrink;
    r23 *= shrink;
    det = 1 + 2 * r12 * r13 * r23 - r12 * r12 - r13 * r13 - r23 * r23;
    shrink *= 0.9;
  }
  const [s1, s2, s3] = sigmas.map((s) => Math.max(0.005, s));
  return [
    [s1 * s1, r12 * s1 * s2, r13 * s1 * s3],
    [r12 * s1 * s2, s2 * s2, r23 * s2 * s3],
    [r13 * s1 * s3, r23 * s2 * s3, s3 * s3],
  ];
}

function eval3Asset(
  w: [number, number, number],
  means: [number, number, number],
  cov: [[number, number, number], [number, number, number], [number, number, number]],
  rf: number,
): { expectedReturn: number; variance: number; volatility: number; sharpeRatio: number } {
  const expectedReturn = w[0] * means[0] + w[1] * means[1] + w[2] * means[2];
  let variance = 0;
  for (let i = 0; i < 3; i += 1) {
    for (let j = 0; j < 3; j += 1) {
      variance += w[i] * w[j] * cov[i][j];
    }
  }
  const volatility = Math.sqrt(Math.max(0, variance));
  const sharpeRatio = volatility > 1e-6 ? (expectedReturn - rf) / volatility : 0;
  return { expectedReturn, variance, volatility, sharpeRatio };
}

export function analyzeThreeAssetPortfolio(input: ThreeAssetInput): ThreeAssetPortfolioResult {
  const rawSum = input.weights.reduce((a, b) => a + Math.max(0, b), 0);
  const weights: [number, number, number] =
    rawSum > 1e-9
      ? [
          Math.max(0, input.weights[0]) / rawSum,
          Math.max(0, input.weights[1]) / rawSum,
          Math.max(0, input.weights[2]) / rawSum,
        ]
      : [1 / 3, 1 / 3, 1 / 3];

  const cov = buildCovarianceMatrix3(input.sigmas, input.correlations);
  const current = eval3Asset(weights, input.means, cov, input.riskFreeRate);

  // Unconstrained analytical GMV: Sigma^{-1} e / (e^T Sigma^{-1} e)
  const invE = solve3x3(cov, [1, 1, 1]);
  const invESum = invE[0] + invE[1] + invE[2];
  let gmvWeights: [number, number, number] = [
    invE[0] / invESum,
    invE[1] / invESum,
    invE[2] / invESum,
  ];
  // If unconstrained GMV requires shorting, solve long-only simplex GMV via fine grid
  if (gmvWeights.some((w) => w < 0)) {
    let bestVol = Number.MAX_VALUE;
    let bestW: [number, number, number] = [0, 1, 0];
    const N = 50;
    for (let i = 0; i <= N; i += 1) {
      for (let j = 0; j <= N - i; j += 1) {
        const k = N - i - j;
        const w: [number, number, number] = [i / N, j / N, k / N];
        const ev = eval3Asset(w, input.means, cov, input.riskFreeRate);
        if (ev.volatility < bestVol) {
          bestVol = ev.volatility;
          bestW = w;
        }
      }
    }
    gmvWeights = bestW;
  }
  const gmvStats = eval3Asset(gmvWeights, input.means, cov, input.riskFreeRate);

  // Long-only tangency portfolio via simplex search
  let bestSharpe = -1e9;
  let tangencyWeights: [number, number, number] = [0.4, 0.4, 0.2];
  const N = 50;
  for (let i = 0; i <= N; i += 1) {
    for (let j = 0; j <= N - i; j += 1) {
      const k = N - i - j;
      const w: [number, number, number] = [i / N, j / N, k / N];
      const ev = eval3Asset(w, input.means, cov, input.riskFreeRate);
      if (ev.sharpeRatio > bestSharpe) {
        bestSharpe = ev.sharpeRatio;
        tangencyWeights = w;
      }
    }
  }
  const tangStats = eval3Asset(tangencyWeights, input.means, cov, input.riskFreeRate);

  return {
    weights,
    expectedReturn: current.expectedReturn,
    volatility: current.volatility,
    variance: current.variance,
    sharpeRatio: current.sharpeRatio,
    covarianceMatrix: cov,
    gmvWeights,
    gmvReturn: gmvStats.expectedReturn,
    gmvVolatility: gmvStats.volatility,
    tangencyWeights,
    tangencyReturn: tangStats.expectedReturn,
    tangencyVolatility: tangStats.volatility,
    tangencySharpe: tangStats.sharpeRatio,
  };
}

// ===== L05 Guided Discovery Challenge =====

export interface L05FrontierInput {
  /** Weight in Global Equities (0..100%) */
  weightEquitiesPct: number;
  /** Weight in Treasuries (0..100%) */
  weightBondsPct: number;
  /** Weight in Gold (0..100%) */
  weightGoldPct: number;
  /** Equity-Bond correlation (-0.60 .. +0.80) */
  equityBondRho: number;
}

/**
 * Default dilemma: 100% concentrated in Equities while assuming high positive Equity-Bond correlation (+0.60),
 * leaving portfolio volatility elevated (~18%) and Sharpe sub-optimal.
 */
export const DEFAULT_L05_DILEMMA: L05FrontierInput = {
  weightEquitiesPct: 100,
  weightBondsPct: 0,
  weightGoldPct: 0,
  equityBondRho: 0.60,
};

export interface L05Evaluation {
  portfolio: ThreeAssetPortfolioResult;
  frontier2Asset: TwoAssetFrontierResult;
  isSolved: boolean;
  checklist: ChallengeCheckItem[];
  progressLabel: string;
}

export function evaluateL05FrontierChallenge(input: L05FrontierInput): L05Evaluation {
  const means: [number, number, number] = [0.085, 0.048, 0.052];
  const sigmas: [number, number, number] = [0.18, 0.065, 0.15];
  const rf = 0.025;

  const portfolio = analyzeThreeAssetPortfolio({
    means,
    sigmas,
    correlations: [input.equityBondRho, 0.05, 0.15],
    weights: [input.weightEquitiesPct, input.weightBondsPct, input.weightGoldPct],
    riskFreeRate: rf,
  });

  const frontier2Asset = buildTwoAssetFrontier({
    muA: means[0],
    sigmaA: sigmas[0],
    muB: means[1],
    sigmaB: sigmas[1],
    rho: input.equityBondRho,
    riskFreeRate: rf,
  });

  const volPct = portfolio.volatility * 100;
  const retPct = portfolio.expectedReturn * 100;
  const nonZeroAssets = portfolio.weights.filter((w) => w >= 0.1).length;

  const checklist: ChallengeCheckItem[] = [
    {
      label: `至少纳入 2 类以上低相关资产（每类权重 ≥ 10%，当前 ${nonZeroAssets} 类）`,
      met: nonZeroAssets >= 2,
    },
    {
      label: `在正常股债低/负相关环境（ρ ≤ 0.10）下检验分散红利（当前 ρ = ${input.equityBondRho.toFixed(2)}）`,
      met: input.equityBondRho <= 0.10,
    },
    {
      label: `将组合年化波动率降至 ≤ 10.5%（当前 ${volPct.toFixed(2)}%）`,
      met: volPct <= 10.5,
    },
    {
      label: `将组合夏普比率提升至 ≥ 0.45（当前 ${portfolio.sharpeRatio.toFixed(2)}，预期年化 ${retPct.toFixed(2)}%）`,
      met: portfolio.sharpeRatio >= 0.45,
    },
  ];

  const isSolved = checklist.every((c) => c.met);
  const progressLabel = `波动率：${volPct.toFixed(2)}% ｜ 夏普比：${portfolio.sharpeRatio.toFixed(2)} ｜ 预期回报：${retPct.toFixed(2)}%`;

  return {
    portfolio,
    frontier2Asset,
    isSolved,
    checklist,
    progressLabel,
  };
}
