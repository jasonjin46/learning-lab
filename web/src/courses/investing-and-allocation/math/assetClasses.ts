/**
 * Lesson 01 Math Engine: Asset Class Map, Nominal vs Real Returns & Portfolio Blend.
 *
 * Grounded in:
 *  - Vanguard-Principles (p.4-5, p.14-15): Fisher inflation relation, DMS 1901-2022 global
 *    stock/bond/balanced return ladder, 2/10/30y savings vs compounding split.
 *  - AQR-2012 (p.2-4): 1926-2010 US equities, Treasuries, and T-bills volatility & Sharpe ratios.
 *  - Bridgewater-2012 (L42-L54): return = cash + beta + alpha decomposition.
 */

import type { ChallengeCheckItem } from '../../../shell/types';

export type AssetClassId =
  | 'equities'
  | 'treasuries'
  | 'gold'
  | 'cash'
  | 'reits'
  | 'crypto';

export interface AssetClassProfile {
  id: AssetClassId;
  name: string;
  englishName: string;
  /** Expected long-run nominal geometric/arithmetic baseline return (decimal, e.g. 0.081 = 8.1%) */
  nominalReturn: number;
  /** Annualized volatility (decimal) */
  volatility: number;
  /** Historical-style worst peak-to-trough drawdown (positive decimal, e.g. 0.50 = -50%) */
  historicalMaxDrawdown: number;
  /** Sensitivity to unexpected inflation shocks (positive = hedges inflation, negative = hurt) */
  inflationBeta: number;
  /** Primary economic engine / risk source */
  returnSource: string;
  /** Representative historical anchor note */
  historicalAnchor: string;
}

export const ASSET_CLASSES: Record<AssetClassId, AssetClassProfile> = {
  equities: {
    id: 'equities',
    name: '全球股票',
    englishName: 'Global Equities',
    nominalReturn: 0.081, // DMS 1901-2022 global equities 8.1% (Vanguard-Principles p.14)
    volatility: 0.175,
    historicalMaxDrawdown: 0.52,
    inflationBeta: 0.15, // Long-run partial pass-through, hurt by sudden inflation spikes
    returnSource: '企业盈利增长与股权风险溢价 (ERP)',
    historicalAnchor: '1901–2022 全球股票名义年化 8.1%，第5百分位单年回撤 -21.8%，危机最大腰斩超 50%',
  },
  treasuries: {
    id: 'treasuries',
    name: '中长期国债',
    englishName: 'Intermediate/Long Treasuries',
    nominalReturn: 0.047, // DMS 1901-2022 global bonds 4.7% (Vanguard-Principles p.14)
    volatility: 0.068,
    historicalMaxDrawdown: 0.18,
    inflationBeta: -0.65, // Hurt directly by rising inflation & discount rates (e.g., 2022)
    returnSource: '票息收益与通缩/衰退避险久期溢价',
    historicalAnchor: '1901–2022 全球债券名义年化 4.7%，通常缓冲股灾，但 2022 年高通胀加息下回撤逾 15%–20%',
  },
  gold: {
    id: 'gold',
    name: '黄金',
    englishName: 'Gold',
    nominalReturn: 0.048,
    volatility: 0.155,
    historicalMaxDrawdown: 0.44,
    inflationBeta: 0.72,
    returnSource: '法币购买力对冲与极端地缘避险（无内生现金流）',
    historicalAnchor: '不产生利息，1980–1999 年曾经历长达 20 年实际购买力阴跌，但对冲恶性通胀与信用危机',
  },
  cash: {
    id: 'cash',
    name: '现金 / 短期国库券',
    englishName: 'Cash / T-Bills',
    nominalReturn: 0.032, // Comparable to 1926-2010 T-bill 3.6% / modern cash baseline
    volatility: 0.012,
    historicalMaxDrawdown: 0.01,
    inflationBeta: -0.25, // Nominal stable, but loses real purchasing power if rate < inflation
    returnSource: '央行短期无风险利率 (Cash Rate)',
    historicalAnchor: '短期账面几乎零波动，但长期扣除通胀后实际回报接近零甚至为负',
  },
  reits: {
    id: 'reits',
    name: '房地产信托 (REITs)',
    englishName: 'REITs',
    nominalReturn: 0.074,
    volatility: 0.185,
    historicalMaxDrawdown: 0.58,
    inflationBeta: 0.35, // Rents adjust with inflation over time, though rate-sensitive short term
    returnSource: '商业地产租金现金流 + 房产升值（含杠杆）',
    historicalAnchor: '兼具股票高波动与高分红特征，2008 年金融危机期间最大回撤曾超 55%',
  },
  crypto: {
    id: 'crypto',
    name: '加密资产 (高波动投机)',
    englishName: 'Crypto Assets',
    nominalReturn: 0.115,
    volatility: 0.68,
    historicalMaxDrawdown: 0.78,
    inflationBeta: 0.05,
    returnSource: '网络采用率预期与全球流动性风险偏好（无现金流支撑）',
    historicalAnchor: '历史上多次单轮下跌 70%–85%，风险结构更接近高弹性流动性 Beta 而非稳健避险资产',
  },
};

export const ASSET_CLASS_ORDER: readonly AssetClassId[] = [
  'equities',
  'treasuries',
  'gold',
  'cash',
  'reits',
  'crypto',
] as const;

/**
 * Symmetric pairwise correlation matrix matching ASSET_CLASS_ORDER:
 * [equities, treasuries, gold, cash, reits, crypto]
 */
export const ASSET_CORRELATION_MATRIX: readonly (readonly number[])[] = [
  [1.00, -0.15, 0.05, 0.02, 0.68, 0.42], // equities
  [-0.15, 1.00, 0.18, 0.12, 0.08, -0.05], // treasuries
  [0.05, 0.18, 1.00, 0.05, 0.12, 0.15], // gold
  [0.02, 0.12, 0.05, 1.00, 0.03, 0.00], // cash
  [0.68, 0.08, 0.12, 0.03, 1.00, 0.32], // reits
  [0.42, -0.05, 0.15, 0.00, 0.32, 1.00], // crypto
];

export type AssetWeights = Record<AssetClassId, number>;

export interface AssetClassComputedRow {
  profile: AssetClassProfile;
  weightPct: number;
  realReturn: number;
  sharpeVsCash: number;
  inflationShockImpact: number;
  horizon10yRealMultiple: number;
  horizon30yRealMultiple: number;
}

export interface PortfolioBlendSummary {
  normalizedWeights: AssetWeights;
  totalRawWeight: number;
  nominalReturn: number;
  realReturn: number;
  inflationRate: number;
  annualVolatility: number;
  sharpeRatio: number;
  /** Weighted inflation protection score on [0, 100] */
  inflationProtectionScore: number;
  /** Estimated stressed max drawdown (positive decimal, e.g. 0.28 = -28%) */
  stressedMaxDrawdown: number;
  /** Return attribution following Bridgewater return = cash + beta */
  cashRateComponent: number;
  riskPremiumBetaComponent: number;
  /** Real terminal multiple over horizonYears */
  horizonYears: number;
  horizonRealMultiple: number;
  /** Share of terminal wealth from principal savings vs compounding at portfolio real return */
  savingsContributionShare: number;
  compoundingContributionShare: number;
  rows: AssetClassComputedRow[];
}

/**
 * Exact Fisher equation: (1 + r_nom) = (1 + r_real) * (1 + inflation)
 * => r_real = (1 + r_nom) / (1 + inflation) - 1
 */
export function computeRealReturn(nominalReturn: number, inflationRate: number): number {
  const denom = 1 + inflationRate;
  if (denom <= 0.01) return nominalReturn;
  return (1 + nominalReturn) / denom - 1;
}

export function normalizeAssetWeights(rawWeights: Partial<AssetWeights>): {
  weights: AssetWeights;
  totalRaw: number;
} {
  const safe: AssetWeights = {
    equities: Math.max(0, rawWeights.equities ?? 0),
    treasuries: Math.max(0, rawWeights.treasuries ?? 0),
    gold: Math.max(0, rawWeights.gold ?? 0),
    cash: Math.max(0, rawWeights.cash ?? 0),
    reits: Math.max(0, rawWeights.reits ?? 0),
    crypto: Math.max(0, rawWeights.crypto ?? 0),
  };
  const totalRaw = ASSET_CLASS_ORDER.reduce((acc, id) => acc + safe[id], 0);
  if (totalRaw <= 1e-9) {
    return {
      weights: { equities: 0, treasuries: 0, gold: 0, cash: 1, reits: 0, crypto: 0 },
      totalRaw: 0,
    };
  }
  const normalized = { ...safe };
  for (const id of ASSET_CLASS_ORDER) {
    normalized[id] = safe[id] / totalRaw;
  }
  return { weights: normalized, totalRaw };
}

/**
 * Vanguard-Principles (p.5): For annual saving S over T years at real return r,
 * total principal saved = S * T; terminal wealth = S * sum_{k=1..T} (1+r)^k.
 * Note: Returns 100% savings share when real return <= 0.
 */
export function computeSavingsVsCompoundingSplit(
  realReturn: number,
  horizonYears: number,
): { savingsShare: number; compoundingShare: number } {
  const T = Math.max(1, Math.round(horizonYears));
  if (Math.abs(realReturn) < 1e-6) {
    return { savingsShare: 1, compoundingShare: 0 };
  }
  let terminalWealth = 0;
  for (let y = 1; y <= T; y += 1) {
    terminalWealth += Math.pow(1 + realReturn, y - 0.5);
  }
  const principal = T;
  if (terminalWealth <= 0) {
    return { savingsShare: 1, compoundingShare: 0 };
  }
  const savingsShare = Math.min(1, Math.max(0, principal / terminalWealth));
  return {
    savingsShare,
    compoundingShare: Math.max(0, 1 - savingsShare),
  };
}

export interface PortfolioBlendInput {
  weights: Partial<AssetWeights>;
  /** Annual inflation rate (decimal, e.g. 0.03 = 3%) */
  inflationRate: number;
  /** Planning horizon in years (1..40) */
  horizonYears: number;
}

export function analyzePortfolioBlend(input: PortfolioBlendInput): PortfolioBlendSummary {
  const inflationRate = Math.max(-0.02, Math.min(0.15, input.inflationRate));
  const horizonYears = Math.max(1, Math.min(50, Math.round(input.horizonYears)));
  const { weights, totalRaw } = normalizeAssetWeights(input.weights);

  const wVec = ASSET_CLASS_ORDER.map((id) => weights[id]);
  const profiles = ASSET_CLASS_ORDER.map((id) => ASSET_CLASSES[id]);

  // Weighted nominal return
  const nominalReturn = ASSET_CLASS_ORDER.reduce(
    (sum, id) => sum + weights[id] * ASSET_CLASSES[id].nominalReturn,
    0,
  );
  const realReturn = computeRealReturn(nominalReturn, inflationRate);

  // Portfolio variance w^T Sigma w
  let variance = 0;
  for (let i = 0; i < ASSET_CLASS_ORDER.length; i += 1) {
    for (let j = 0; j < ASSET_CLASS_ORDER.length; j += 1) {
      variance +=
        wVec[i] *
        wVec[j] *
        profiles[i].volatility *
        profiles[j].volatility *
        ASSET_CORRELATION_MATRIX[i][j];
    }
  }
  const annualVolatility = Math.sqrt(Math.max(0, variance));

  const cashRateComponent = ASSET_CLASSES.cash.nominalReturn;
  const riskPremiumBetaComponent = nominalReturn - cashRateComponent;
  const sharpeRatio =
    annualVolatility > 1e-6 ? riskPremiumBetaComponent / annualVolatility : 0;

  // Weighted inflation beta & real-growth hedge score
  const weightedInflationBeta = ASSET_CLASS_ORDER.reduce(
    (sum, id) => sum + weights[id] * ASSET_CLASSES[id].inflationBeta,
    0,
  );
  // Real return component helps long-run purchasing power; inflationBeta helps short-run shocks
  const inflationProtectionScore = Math.max(
    0,
    Math.min(
      100,
      Math.round(50 + weightedInflationBeta * 45 + Math.max(-0.04, Math.min(0.06, realReturn)) * 550),
    ),
  );

  // Stressed max drawdown combines diversification benefit + tail-risk correlation spike
  const weightedStandaloneDD = ASSET_CLASS_ORDER.reduce(
    (sum, id) => sum + weights[id] * ASSET_CLASSES[id].historicalMaxDrawdown,
    0,
  );
  // Diversification dampens standalone drawdowns toward volatility-scaled ~2.2x vol, blended with tail stress
  const volImpliedDD = Math.min(0.85, annualVolatility * 2.15);
  const stressedMaxDrawdown = Math.max(
    0.01,
    Math.min(0.85, 0.55 * volImpliedDD + 0.45 * weightedStandaloneDD),
  );

  const horizonRealMultiple = Math.pow(Math.max(0.1, 1 + realReturn), horizonYears);
  const { savingsShare, compoundingShare } = computeSavingsVsCompoundingSplit(
    realReturn,
    horizonYears,
  );

  const rows: AssetClassComputedRow[] = ASSET_CLASS_ORDER.map((id) => {
    const p = ASSET_CLASSES[id];
    const rReal = computeRealReturn(p.nominalReturn, inflationRate);
    const excess = p.nominalReturn - cashRateComponent;
    return {
      profile: p,
      weightPct: weights[id] * 100,
      realReturn: rReal,
      sharpeVsCash: p.volatility > 1e-6 ? excess / p.volatility : 0,
      // Impact of a +3% surprise inflation spike
      inflationShockImpact: p.inflationBeta * 0.03 - 0.015,
      horizon10yRealMultiple: Math.pow(Math.max(0.1, 1 + rReal), 10),
      horizon30yRealMultiple: Math.pow(Math.max(0.1, 1 + rReal), 30),
    };
  });

  return {
    normalizedWeights: weights,
    totalRawWeight: totalRaw,
    nominalReturn,
    realReturn,
    inflationRate,
    annualVolatility,
    sharpeRatio,
    inflationProtectionScore,
    stressedMaxDrawdown,
    cashRateComponent,
    riskPremiumBetaComponent,
    horizonYears,
    horizonRealMultiple,
    savingsContributionShare: savingsShare,
    compoundingContributionShare: compoundingShare,
    rows,
  };
}

// ===== L01 Guided Discovery Challenge =====

export interface L01AssetClassInput {
  /** Percentage weights (0..100) */
  equitiesPct: number;
  treasuriesPct: number;
  goldPct: number;
  cashPct: number;
  reitsPct: number;
  cryptoPct: number;
  inflationRate: number;
  horizonYears: number;
}

/**
 * Default dilemma: Investor keeps 90% in cash + 10% in crypto over 25 years with 3.2% inflation —
 * suffering near-zero real growth AND high crypto tail fragility, or pure cash losing purchasing power.
 */
export const DEFAULT_L01_DILEMMA: L01AssetClassInput = {
  equitiesPct: 0,
  treasuriesPct: 0,
  goldPct: 0,
  cashPct: 90,
  reitsPct: 0,
  cryptoPct: 10,
  inflationRate: 0.032,
  horizonYears: 25,
};

export interface L01Evaluation {
  summary: PortfolioBlendSummary;
  isSolved: boolean;
  checklist: ChallengeCheckItem[];
  progressLabel: string;
}

export function evaluateL01AssetClassChallenge(input: L01AssetClassInput): L01Evaluation {
  const summary = analyzePortfolioBlend({
    weights: {
      equities: input.equitiesPct,
      treasuries: input.treasuriesPct,
      gold: input.goldPct,
      cash: input.cashPct,
      reits: input.reitsPct,
      crypto: input.cryptoPct,
    },
    inflationRate: input.inflationRate,
    horizonYears: input.horizonYears,
  });

  const realPct = summary.realReturn * 100;
  const ddPct = summary.stressedMaxDrawdown * 100;
  const cryptoSharePct = summary.normalizedWeights.crypto * 100;
  const nonCashDiversifiers =
    (summary.normalizedWeights.equities >= 0.2 ? 1 : 0) +
    (summary.normalizedWeights.treasuries >= 0.15 ? 1 : 0) +
    (summary.normalizedWeights.gold + summary.normalizedWeights.reits >= 0.05 ? 1 : 0);

  const checklist: ChallengeCheckItem[] = [
    {
      label: `扣除通胀后实际年化回报 ≥ 3.0%（当前 ${realPct.toFixed(2)}%）`,
      met: realPct >= 3.0,
    },
    {
      label: `压力测试最大回撤 ≤ 30.0%（当前 -${ddPct.toFixed(1)}%）`,
      met: ddPct <= 30.0,
    },
    {
      label: `抗通胀与跨资产分散度达标（股/债/抗通胀至少配置均衡，当前抗通胀分 ${summary.inflationProtectionScore}/100，目标 ≥ 65）`,
      met: summary.inflationProtectionScore >= 65 && nonCashDiversifiers >= 2,
    },
    {
      label: `高波动投机仓位（Crypto）≤ 5%（当前 ${cryptoSharePct.toFixed(0)}%）`,
      met: cryptoSharePct <= 5.0,
    },
  ];

  const isSolved = checklist.every((c) => c.met);
  const progressLabel = `实际回报：${realPct.toFixed(2)}%/年 ｜ 预估最大回撤：-${ddPct.toFixed(1)}% ｜ 抗通胀评分：${summary.inflationProtectionScore}`;

  return {
    summary,
    isSolved,
    checklist,
    progressLabel,
  };
}
