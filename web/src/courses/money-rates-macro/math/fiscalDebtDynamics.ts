/**
 * Module 8 Math Engine: Keynesian Open-Economy Multiplier, Debt-to-GDP (r vs g) Dynamics & Crowding Out
 *
 * Primary-source anchoring:
 * - [Doc03-OpenStax-Macro3e, p.428-464, 567-585] Fiscal policy, Appendix B multiplier,
 *   crowding out (0.5-1.0 pp / 1% GDP deficit), Ricardian offset (~30%), ZLB crowding-out suspension
 *
 * Errata explicitly avoided (MASTER_KNOWLEDGE_BASE Section 0.4 E-09 & CONTROVERSIES Ch.8 #2):
 * - Multiplier is strictly k = 1 / (1 - b) = 1 / F (where F is total leakage rate, NOT 1 / (1 - F))
 * - Distinguishes OpenStax Appendix B pre-tax import base (Table B6: b = mpc*(1-t) - mpi)
 *   vs after-tax import base (Exercise B3: b = (mpc - mpi)*(1-t), exact k = 16/7 = 2.2857, not typo 2.2837)
 */

export type ImportBaseConvention = 'pre-tax' | 'after-tax';

export interface MultiplierRoundPoint {
  round: number;
  /** Marginal spending generated in this round per $1 initial autonomous spending (b^(round-1)) */
  marginalSpending: number;
  /** Cumulative multiplier sum through this round */
  cumulativeMultiplier: number;
}

export interface KeynesianMultiplierResult {
  importBase: ImportBaseConvention;
  /** Marginal domestic re-spending slope b */
  spendingSlope: number;
  /** Total leakage fraction F = 1 - b (taxes + saving + imports) */
  totalLeakageRate: number;
  /** Analytical spending multiplier k = 1 / (1 - b) = 1 / F */
  multiplier: number;
  /** Exact autonomous government spending required to close a given GDP gap */
  requiredDeltaG: (gdpGap: number) => number;
  /** Round-by-round geometric convergence trace */
  roundByRoundSeries: MultiplierRoundPoint[];
  /** Finite sum of roundByRoundSeries */
  seriesSum: number;
  /** Absolute difference between analytical multiplier and finite series sum */
  convergenceGap: number;
}

/**
 * Computes the open-economy Keynesian spending multiplier under both OpenStax Appendix B conventions:
 * - 'pre-tax' (Table B6):   b = mpc * (1 - t) - mpi
 * - 'after-tax' (Ex. B3):   b = (mpc - mpi) * (1 - t)
 *
 * Singularity guard: strictly enforces 1 - b > 0.05 (prevents divergence as b -> 1).
 * Epistemic tag: [会计/数学恒等式与央行硬机制] inside fixed-price Keynesian cross model;
 * real-world price/interest-rate damping is [学派争议/经验法则] [Doc03, p.577-582].
 */
export function keynesianMultiplier(
  mpc: number,
  taxRate: number,
  mpi: number,
  importBase: ImportBaseConvention = 'pre-tax',
  rounds = 30,
): KeynesianMultiplierResult {
  if (!Number.isFinite(mpc) || mpc < 0 || mpc > 1) {
    throw new RangeError('mpc must be in [0, 1]');
  }
  if (!Number.isFinite(taxRate) || taxRate < 0 || taxRate >= 1) {
    throw new RangeError('taxRate must be in [0, 1)');
  }
  if (!Number.isFinite(mpi) || mpi < 0 || mpi > 1) {
    throw new RangeError('mpi must be in [0, 1]');
  }
  if (!Number.isInteger(rounds) || rounds < 1) {
    throw new RangeError('rounds must be an integer >= 1');
  }

  const spendingSlope =
    importBase === 'pre-tax'
      ? mpc * (1 - taxRate) - mpi
      : (mpc - mpi) * (1 - taxRate);

  const totalLeakageRate = 1 - spendingSlope;
  if (totalLeakageRate <= 0.05 + 1e-12) {
    throw new RangeError(
      `Multiplier divergence guard triggered: 1 - b = ${totalLeakageRate.toFixed(4)} <= 0.05`,
    );
  }
  if (spendingSlope <= -0.95 + 1e-12) {
    throw new RangeError(
      `Oscillatory divergence guard triggered: b = ${spendingSlope.toFixed(4)} <= -0.95`,
    );
  }

  const multiplier = 1 / totalLeakageRate;

  const roundByRoundSeries: MultiplierRoundPoint[] = [];
  let term = 1;
  let seriesSum = 0;
  for (let r = 1; r <= rounds; r++) {
    seriesSum += term;
    roundByRoundSeries.push({
      round: r,
      marginalSpending: term,
      cumulativeMultiplier: seriesSum,
    });
    term *= spendingSlope;
  }

  return {
    importBase,
    spendingSlope,
    totalLeakageRate,
    multiplier,
    requiredDeltaG: (gdpGap: number) => {
      if (!Number.isFinite(gdpGap)) {
        throw new RangeError('gdpGap must be a finite number');
      }
      return gdpGap / multiplier;
    },
    roundByRoundSeries,
    seriesSum,
    convergenceGap: Math.abs(multiplier - seriesSum),
  };
}

export type DebtDynamicsRegime = 'converging' | 'knife-edge' | 'explosive';

export interface DebtTrajectoryPoint {
  year: number;
  /** Debt-to-GDP ratio as decimal (1.00 = 100% of GDP) */
  debtToGdp: number;
  /** Automatic snowball/dilution change ((r - g) / (1 + g)) * d_{t-1} */
  interestGrowthEffect: number;
  /** Primary deficit contribution pb (positive = deficit, negative = surplus) */
  primaryDeficitContribution: number;
  /** Net change d_t - d_{t-1} */
  deltaDebtToGdp: number;
}

export interface DebtDynamicsResult {
  initialDebtToGdp: number;
  realRate: number;
  realGrowth: number;
  primaryDeficitRatio: number;
  years: number;
  /** Spread r - g */
  rMinusG: number;
  /** Compounding multiplier (1 + r) / (1 + g) */
  compoundingFactor: number;
  /**
   * Stabilizing primary deficit ratio pb* = -((r - g) / (1 + g)) * d0.
   * Positive pb* => country can run a primary DEFICIT up to pb* without d rising.
   * Negative pb* => country must run a primary SURPLUS of |pb*| to hold d constant.
   */
  stabilizingPrimaryBalance: number;
  /** Terminal debt-to-GDP ratio d_T */
  terminalDebtToGdp: number;
  /** Finite steady-state debt ratio when r < g, null when r >= g */
  steadyStateDebtToGdp: number | null;
  /** Homogeneous stability regime based on sign of (r - g) */
  regime: DebtDynamicsRegime;
  /** Whether debt-to-GDP rises in year 1 given current primaryDeficitRatio */
  isDebtRatioRising: boolean;
  trajectory: DebtTrajectoryPoint[];
}

/**
 * Simulates exact discrete Debt-to-GDP ratio dynamics:
 *   d_t = ((1 + r) / (1 + g)) * d_{t-1} + pb
 *
 * Units: decimal ratios (e.g., d0 = 1.00 for 100% GDP, realRate = 0.05 for 5%,
 * primaryDeficitRatio = +0.03 for a 3% GDP primary deficit or -0.02 for a 2% primary surplus).
 *
 * Singularity guard: enforces 1 + realGrowth > 0.10.
 * Epistemic tag: [会计/数学恒等式与央行硬机制] (exact stock-flow accounting derivation
 * formalizing [Doc03-OpenStax-Macro3e, p.435, 447, 450, 460]).
 */
export function simulateDebtToGdp(
  d0: number,
  realRate: number,
  realGrowth: number,
  primaryDeficitRatio: number,
  years = 10,
): DebtDynamicsResult {
  if (!Number.isFinite(d0) || d0 < 0) {
    throw new RangeError('d0 must be a finite non-negative debt-to-GDP ratio');
  }
  if (!Number.isFinite(realRate) || realRate <= -0.95) {
    throw new RangeError('realRate must be finite and > -0.95');
  }
  if (!Number.isFinite(realGrowth) || 1 + realGrowth <= 0.1 + 1e-12) {
    throw new RangeError('realGrowth guard triggered: 1 + g must be > 0.1');
  }
  if (!Number.isFinite(primaryDeficitRatio)) {
    throw new RangeError('primaryDeficitRatio must be a finite number');
  }
  if (!Number.isInteger(years) || years < 1) {
    throw new RangeError('years must be an integer >= 1');
  }

  const rMinusG = realRate - realGrowth;
  const compoundingFactor = (1 + realRate) / (1 + realGrowth);
  const stabilizingPrimaryBalance = -(rMinusG / (1 + realGrowth)) * d0;

  let regime: DebtDynamicsRegime;
  if (Math.abs(rMinusG) < 1e-6) {
    regime = 'knife-edge';
  } else if (rMinusG < 0) {
    regime = 'converging';
  } else {
    regime = 'explosive';
  }

  const steadyStateDebtToGdp =
    regime === 'converging' ? (primaryDeficitRatio * (1 + realGrowth)) / (realGrowth - realRate) : null;

  const trajectory: DebtTrajectoryPoint[] = [
    {
      year: 0,
      debtToGdp: d0,
      interestGrowthEffect: 0,
      primaryDeficitContribution: 0,
      deltaDebtToGdp: 0,
    },
  ];

  let prev = d0;
  for (let t = 1; t <= years; t++) {
    const interestGrowthEffect = (rMinusG / (1 + realGrowth)) * prev;
    const next = compoundingFactor * prev + primaryDeficitRatio;
    trajectory.push({
      year: t,
      debtToGdp: next,
      interestGrowthEffect,
      primaryDeficitContribution: primaryDeficitRatio,
      deltaDebtToGdp: next - prev,
    });
    prev = next;
  }

  return {
    initialDebtToGdp: d0,
    realRate,
    realGrowth,
    primaryDeficitRatio,
    years,
    rMinusG,
    compoundingFactor,
    stabilizingPrimaryBalance,
    terminalDebtToGdp: trajectory[trajectory.length - 1].debtToGdp,
    steadyStateDebtToGdp,
    regime,
    isDebtRatioRising: trajectory[1].deltaDebtToGdp > 1e-12,
    trajectory,
  };
}

export type CrowdingOutRegime = 'full-employment' | 'recession-zlb';

export interface CrowdingOutEstimate {
  deficitDeltaPctGdp: number;
  regime: CrowdingOutRegime;
  ricardianOffset: number;
  /** Private saving offset (in % of GDP) per Ricardian partial equivalence (~30% empirical [Doc03, p.461]) */
  privateSavingOffsetPctGdp: number;
  /** Net shock to national saving = -deficitDelta * (1 - ricardianOffset) (in % of GDP) */
  netNationalSavingShockPctGdp: number;
  /** Estimated long-term interest rate pressure range in percentage points (ordered low <= mid <= high) */
  ratePressurePp: {
    low: number;
    mid: number;
    high: number;
  };
  /** Unoffset borrowing as share of midpoint U.S. net new private investment (~8% GDP [Doc03, p.462]) */
  unoffsetDeficitShareOfNetInvestmentPct: number;
  epistemicTag: '[实证统计规律]';
  citation: string;
  mechanismSummary: string;
}

const EMPIRICAL_RICARDIAN_BASELINE = 0.3;
const US_NET_INVESTMENT_MIDPOINT_PCT_GDP = 8.0; // Half of 14-18% gross private investment [Doc03, p.462]

/**
 * Estimates interest-rate pressure and private saving offset from a fiscal deficit change (% of GDP).
 *
 * Anchored to [Doc03-OpenStax-Macro3e, p.443, 460-464]:
 * - Full-employment baseline (ricardianOffset = 0.30): +1% GDP deficit raises long-term rates by 0.5-1.0 pp.
 * - Pure Ricardian limit (ricardianOffset = 1.00): rate pressure vanishes smoothly to 0 pp.
 * - Recession / ZLB regime (e.g., 2009-2014): crowding out is heavily damped ("suspended") by accommodative policy.
 */
export function estimateCrowdingOut(
  deficitDeltaPctGdp: number,
  regime: CrowdingOutRegime,
  ricardianOffset = EMPIRICAL_RICARDIAN_BASELINE,
): CrowdingOutEstimate {
  if (!Number.isFinite(deficitDeltaPctGdp)) {
    throw new RangeError('deficitDeltaPctGdp must be a finite number');
  }
  if (!Number.isFinite(ricardianOffset) || ricardianOffset < 0 || ricardianOffset > 1) {
    throw new RangeError('ricardianOffset must be in [0, 1]');
  }

  const privateSavingOffsetPctGdp = deficitDeltaPctGdp * ricardianOffset;
  const unoffsetBorrowingPctGdp = deficitDeltaPctGdp * (1 - ricardianOffset);
  const netNationalSavingShockPctGdp = -unoffsetBorrowingPctGdp;

  // Scale relative to empirical default (1 - 0.30 = 0.70) so default full-employment matches 0.5-1.0 pp exact
  const ricardianScale = (1 - ricardianOffset) / (1 - EMPIRICAL_RICARDIAN_BASELINE);

  const [baseLowPerPct, baseHighPerPct] =
    regime === 'full-employment' ? [0.5, 1.0] : [0.05, 0.2];

  const rawA = deficitDeltaPctGdp * baseLowPerPct * ricardianScale;
  const rawB = deficitDeltaPctGdp * baseHighPerPct * ricardianScale;
  const low = Math.min(rawA, rawB);
  const high = Math.max(rawA, rawB);
  const mid = 0.5 * (low + high);

  const unoffsetDeficitShareOfNetInvestmentPct =
    (unoffsetBorrowingPctGdp / US_NET_INVESTMENT_MIDPOINT_PCT_GDP) * 100;

  const mechanismSummary =
    regime === 'full-employment'
      ? '经济接近潜在产出：政府新增发债与私人投资争抢有限储蓄，叠加央行防通胀加息共振，长端利率每增 1% GDP 赤字通常上行 0.5–1.0 pp。'
      : '经济远低于潜在产出且处于低利率/ZLB 环境（如 2009–2014）：闲置产能充裕叠加央行宽松配合，挤出效应被大幅阻尼乃至实质“暂停”，但储蓄—投资恒等式仍约束资金来源分配。';

  return {
    deficitDeltaPctGdp,
    regime,
    ricardianOffset,
    privateSavingOffsetPctGdp,
    netNationalSavingShockPctGdp,
    ratePressurePp: { low, mid, high },
    unoffsetDeficitShareOfNetInvestmentPct,
    epistemicTag: '[实证统计规律]',
    citation: '[Doc03-OpenStax-Macro3e, p.443, 460-464]',
    mechanismSummary,
  };
}
