/**
 * Lesson 07 Math Engine: Risk Parity, Euler Risk Decomposition & Bridgewater All Weather Quadrants.
 *
 * Grounded in:
 *  - Bridgewater-2012 (L70-L152): Marginal & Total Risk Contribution showing 60/40 equity risk
 *    concentration; 4 economic quadrants (Growth Up/Down x Inflation Up/Down) equalized via leverage.
 *  - AQR-2012 (p.1-13): Leverage Aversion theory (flat SML), 1926-2010 unlevered RP (~15% eq / 85% bd,
 *    Sharpe 0.52) vs levered RP (vol 15.08%, Sharpe 0.53), 60/40 (Sharpe 0.40), financing spread drag
 *    (x-1)(r_f^PB - r_f), and left-tail risk (-0.79 skewness, 8.30 kurtosis).
 *  - CONTROVERSIES_AND_BOUNDARIES.md §3: 2022 inflation/rate-hike shock causing stock-bond positive
 *    correlation & simultaneous drawdown amplified by bond leverage + negative carry.
 */

import type { ChallengeCheckItem } from '../../../shell/types';

export type EconomicRegime4Q =
  | 'normal-goldilocks'
  | 'growth-up-infl-down'
  | 'growth-up-infl-up'
  | 'growth-down-infl-down'
  | 'growth-down-infl-up-2022';

export interface RiskParityInput {
  /** Capital weights (%) before leverage for [Equities, Treasuries, Commodities/Gold, TIPS] */
  weightsPct: [number, number, number, number];
  /** Portfolio gross leverage multiplier x (1.0 = unlevered, 2.5 = 2.5x levered) */
  leverageMultiplier: number;
  /** Short-term policy risk-free rate (decimal, e.g. 0.02) */
  riskFreeRate: number;
  /** Prime-broker financing spread above r_f (decimal, e.g. 0.005 = 50 bps) */
  financingSpread: number;
  /** Macro regime stress test */
  regime: EconomicRegime4Q;
}

export interface AssetRiskRow {
  id: 'equities' | 'treasuries' | 'commodities' | 'tips';
  name: string;
  capitalWeightPct: number;
  effectiveExposurePct: number;
  standaloneVolPct: number;
  marginalRiskContribPct: number;
  riskContribPct: number;
  /** Percentage of total portfolio volatility Sigma RC_i = 100% */
  riskSharePct: number;
  regimeReturnPct: number;
}

export interface RiskParityResult {
  rows: AssetRiskRow[];
  unleveredVolPct: number;
  leveredVolPct: number;
  unleveredExpectedReturnPct: number;
  /** Net expected return after leverage and financing cost (x-1)*(r_f + spread) */
  leveredNetReturnPct: number;
  financingCostDragPct: number;
  sharpeRatio: number;
  /** Single-asset maximum risk share (e.g. ~90% for 60/40!) */
  maxAssetRiskSharePct: number;
  /** Equity risk share specifically */
  equityRiskSharePct: number;
  /** Portfolio return under selected macro quadrant */
  regimePortfolioReturnPct: number;
  /** Comparison against classic 60/40 under the exact same macro regime */
  benchmark6040RegimeReturnPct: number;
  /** Equal Risk Contribution (ERC) optimal unlevered weights for current covariance matrix */
  ercOptimalWeightsPct: [number, number, number, number];
}

const RP_ASSET_META = [
  { id: 'equities' as const, name: '全球股票', expectedExcess: 0.052, vol: 0.18 },
  { id: 'treasuries' as const, name: '中长期国债', expectedExcess: 0.018, vol: 0.055 },
  { id: 'commodities' as const, name: '大宗商品/黄金', expectedExcess: 0.024, vol: 0.155 },
  { id: 'tips' as const, name: '通胀保值债 (TIPS)', expectedExcess: 0.019, vol: 0.068 },
];

/**
 * Correlation matrix depends on whether the economy is in normal disinflationary growth/recession
 * (stock-bond negative correlation) or 2022-style stagflation/rate-shock (stock-bond positive correlation +0.62!).
 */
function getRpCovarianceMatrix(regime: EconomicRegime4Q): number[][] {
  const isInflationShock = regime === 'growth-down-infl-up-2022';
  const eqBdCorr = isInflationShock ? 0.62 : -0.22;
  const eqTipsCorr = isInflationShock ? 0.45 : -0.10;
  const bdTipsCorr = isInflationShock ? 0.78 : 0.68;

  const corr = [
    [1.0, eqBdCorr, 0.12, eqTipsCorr],
    [eqBdCorr, 1.0, -0.05, bdTipsCorr],
    [0.12, -0.05, 1.0, 0.25],
    [eqTipsCorr, bdTipsCorr, 0.25, 1.0],
  ];

  const cov: number[][] = Array.from({ length: 4 }, () => [0, 0, 0, 0]);
  for (let i = 0; i < 4; i += 1) {
    for (let j = 0; j < 4; j += 1) {
      cov[i][j] = corr[i][j] * RP_ASSET_META[i].vol * RP_ASSET_META[j].vol;
    }
  }
  return cov;
}

/**
 * Standalone asset excess returns in each Bridgewater 4-quadrant macro scenario.
 */
function getRegimeAssetReturns(regime: EconomicRegime4Q): [number, number, number, number] {
  switch (regime) {
    case 'growth-up-infl-down': // Disinflationary boom
      return [0.22, 0.06, -0.03, 0.04];
    case 'growth-up-infl-up': // Reflation / overheating boom
      return [0.14, -0.05, 0.24, 0.08];
    case 'growth-down-infl-down': // Deflationary recession (2008 / 2020-Mar)
      return [-0.32, 0.14, -0.18, 0.06];
    case 'growth-down-infl-up-2022': // Stagflation / violent rate hikes (2022 shock)
      return [-0.19, -0.14, 0.16, -0.08];
    case 'normal-goldilocks':
    default:
      return [0.085, 0.045, 0.05, 0.045];
  }
}

/**
 * Exact Euler Risk Decomposition for weight vector w and covariance matrix Sigma:
 *   sigma_p = sqrt(w^T Sigma w)
 *   MRC_i = (Sigma w)_i / sigma_p
 *   RC_i = w_i * MRC_i
 *   Sum(RC_i) === sigma_p identically.
 */
export function decomposePortfolioRisk(
  weights: number[],
  cov: number[][],
): {
  sigmaP: number;
  mrc: number[];
  rc: number[];
  riskShares: number[];
} {
  const n = weights.length;
  const sigmaW = new Array(n).fill(0);
  for (let i = 0; i < n; i += 1) {
    let s = 0;
    for (let j = 0; j < n; j += 1) {
      s += cov[i][j] * weights[j];
    }
    sigmaW[i] = s;
  }

  let variance = 0;
  for (let i = 0; i < n; i += 1) {
    variance += weights[i] * sigmaW[i];
  }
  const sigmaP = Math.sqrt(Math.max(1e-12, variance));
  const mrc = sigmaW.map((sw) => sw / sigmaP);
  const rc = weights.map((w, i) => w * mrc[i]);
  const rcSum = rc.reduce((a, b) => a + b, 0);
  const riskShares = rc.map((r) => (rcSum > 1e-12 ? r / rcSum : 1 / n));

  return { sigmaP, mrc, rc, riskShares };
}

/**
 * Iterative Equal Risk Contribution (ERC) solver using Maillard-Roncalli multiplicative update.
 */
export function solveEqualRiskContributionWeights(cov: number[][]): [number, number, number, number] {
  const n = 4;
  // Initialize with inverse volatility
  let w = RP_ASSET_META.map((m) => 1 / m.vol);
  let wSum = w.reduce((a, b) => a + b, 0);
  w = w.map((v) => v / wSum);

  for (let iter = 0; iter < 80; iter += 1) {
    const { rc, sigmaP } = decomposePortfolioRisk(w, cov);
    const targetRc = sigmaP / n;
    const nextW = w.map((wi, i) => {
      const ratio = rc[i] > 1e-9 ? targetRc / rc[i] : 1;
      return Math.max(0.01, wi * Math.pow(ratio, 0.5));
    });
    wSum = nextW.reduce((a, b) => a + b, 0);
    w = nextW.map((v) => v / wSum);
  }

  return [w[0], w[1], w[2], w[3]];
}

export function analyzeRiskParity(input: RiskParityInput): RiskParityResult {
  const raw = input.weightsPct.map((v) => Math.max(0, v));
  const sum = raw.reduce((a, b) => a + b, 0);
  const weights: [number, number, number, number] =
    sum > 1e-9
      ? [raw[0] / sum, raw[1] / sum, raw[2] / sum, raw[3] / sum]
      : [0.6, 0.4, 0, 0];

  const leverage = Math.max(1.0, Math.min(3.5, input.leverageMultiplier));
  const rf = Math.max(0, Math.min(0.10, input.riskFreeRate));
  const spread = Math.max(0, Math.min(0.05, input.financingSpread));

  const cov = getRpCovarianceMatrix(input.regime);
  const { sigmaP, mrc, rc, riskShares } = decomposePortfolioRisk(weights, cov);

  const unleveredExcess = RP_ASSET_META.reduce(
    (acc, m, idx) => acc + weights[idx] * m.expectedExcess,
    0,
  );
  const unleveredExpectedReturn = rf + unleveredExcess;

  // AQR Appendix B: Levered net return = r_f + x * excess - (x - 1) * spread
  const financingCostDrag = (leverage - 1) * spread;
  const leveredNetReturn = rf + leverage * unleveredExcess - financingCostDrag;
  const leveredVol = leverage * sigmaP;
  const sharpeRatio = leveredVol > 1e-6 ? (leveredNetReturn - rf) / leveredVol : 0;

  const regimeAssetRets = getRegimeAssetReturns(input.regime);
  const unleveredRegimeReturn = weights.reduce(
    (acc, w, idx) => acc + w * regimeAssetRets[idx],
    0,
  );
  // Under a macro shock, financing rate rf + spread is paid on borrowed (x - 1) portion
  const regimePortfolioReturn =
    leverage * unleveredRegimeReturn - (leverage - 1) * (rf + spread);

  const benchmark6040RegimeReturn =
    0.6 * regimeAssetRets[0] + 0.4 * regimeAssetRets[1];

  const rows: AssetRiskRow[] = RP_ASSET_META.map((meta, idx) => ({
    id: meta.id,
    name: meta.name,
    capitalWeightPct: weights[idx] * 100,
    effectiveExposurePct: weights[idx] * leverage * 100,
    standaloneVolPct: meta.vol * 100,
    marginalRiskContribPct: mrc[idx] * 100,
    riskContribPct: rc[idx] * 100,
    riskSharePct: riskShares[idx] * 100,
    regimeReturnPct: regimeAssetRets[idx] * 100,
  }));

  const ercWeights = solveEqualRiskContributionWeights(getRpCovarianceMatrix('normal-goldilocks'));

  return {
    rows,
    unleveredVolPct: sigmaP * 100,
    leveredVolPct: leveredVol * 100,
    unleveredExpectedReturnPct: unleveredExpectedReturn * 100,
    leveredNetReturnPct: leveredNetReturn * 100,
    financingCostDragPct: financingCostDrag * 100,
    sharpeRatio,
    maxAssetRiskSharePct: Math.max(...rows.map((r) => r.riskSharePct)),
    equityRiskSharePct: rows[0].riskSharePct,
    regimePortfolioReturnPct: regimePortfolioReturn * 100,
    benchmark6040RegimeReturnPct: benchmark6040RegimeReturn * 100,
    ercOptimalWeightsPct: [
      ercWeights[0] * 100,
      ercWeights[1] * 100,
      ercWeights[2] * 100,
      ercWeights[3] * 100,
    ],
  };
}

// ===== L07 Guided Discovery Challenge =====

export interface L07RiskParityInput extends RiskParityInput {}

/**
 * Default dilemma: Classic 60/40 capital allocation (60% Equities, 40% Treasuries, 0% Commodities, 0% TIPS)
 * at 1.0x leverage during a high-rate inflation shock (4.5% rf, 1.0% spread, 2022 shock) —
 * equity risk share exceeds 90%, losing heavily!
 */
export const DEFAULT_L07_DILEMMA: L07RiskParityInput = {
  weightsPct: [60, 40, 0, 0],
  leverageMultiplier: 1.0,
  riskFreeRate: 0.045,
  financingSpread: 0.005,
  regime: 'growth-down-infl-up-2022',
};

export interface L07Evaluation {
  normalResult: RiskParityResult;
  shock2022Result: RiskParityResult;
  isSolved: boolean;
  checklist: ChallengeCheckItem[];
  progressLabel: string;
}

export function evaluateL07RiskParityChallenge(input: L07RiskParityInput): L07Evaluation {
  const normalResult = analyzeRiskParity({ ...input, regime: 'normal-goldilocks' });
  const shock2022Result = analyzeRiskParity({ ...input, regime: 'growth-down-infl-up-2022' });

  const checklist: ChallengeCheckItem[] = [
    {
      label: `消除单一股票风险垄断：常态下任何单一资产风险贡献 ≤ 38%（当前最高 ${normalResult.maxAssetRiskSharePct.toFixed(1)}%）`,
      met: normalResult.maxAssetRiskSharePct <= 38.0,
    },
    {
      label: `纳入抗通胀资产（商品/黄金 + TIPS 权重 ≥ 30%，当前 ${(input.weightsPct[2] + input.weightsPct[3]).toFixed(0)}%）`,
      met:
        input.weightsPct.reduce((a, b) => a + b, 0) > 0 &&
        ((input.weightsPct[2] + input.weightsPct[3]) /
          input.weightsPct.reduce((a, b) => a + b, 0)) *
          100 >=
          30,
    },
    {
      label: `温和杠杆控融资拖累：杠杆倍数 ≤ 1.8x 且常态夏普比 ≥ 0.45（当前 ${input.leverageMultiplier.toFixed(2)}x / 夏普 ${normalResult.sharpeRatio.toFixed(2)}）`,
      met: input.leverageMultiplier <= 1.8 && normalResult.sharpeRatio >= 0.45,
    },
    {
      label: `抗住 2022 式股债双杀冲击：2022 压力情景亏损优于 60/40 至少 4 个百分点（当前 ${shock2022Result.regimePortfolioReturnPct.toFixed(1)}% vs 60/40 ${shock2022Result.benchmark6040RegimeReturnPct.toFixed(1)}%）`,
      met:
        shock2022Result.regimePortfolioReturnPct >=
        shock2022Result.benchmark6040RegimeReturnPct + 4.0,
    },
  ];

  const isSolved = checklist.every((c) => c.met);
  const progressLabel = `最大风险占比：${normalResult.maxAssetRiskSharePct.toFixed(1)}% ｜ 2022抗压：${shock2022Result.regimePortfolioReturnPct.toFixed(1)}%`;

  return {
    normalResult,
    shock2022Result,
    isSolved,
    checklist,
    progressLabel,
  };
}
