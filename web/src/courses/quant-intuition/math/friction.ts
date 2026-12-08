/**
 * Lesson 4 Math Engine: Clamped Perpetual Funding Rate, He et al. No-Arbitrage Cost Bands,
 * Kinked Arbitrage Capacity Price Impact, Harvey Turnover Cost, and Strategy Cost-Anatomy Simulator.
 *
 * Primary references:
 * - [Doc07-PerpFund] He, Manela, Ross & von Wachter (2022/2026), Eqs. 8-23, 70-76, Tables 3, 12, B.1
 * - [Doc10-HL] Hyperliquid Official Funding & Fees Spec (L225-L295, L327-L391)
 * - [Doc11-Bybit] Bybit Official Funding Spec (L10-L109, L597-L620)
 * - [Doc06-VolTgt] Harvey et al. (2018), p. 8 fn. 16
 * - MASTER_KNOWLEDGE_BASE.md Module 4 & Section 11 (Sim 4)
 */

import { clamp, computeMaxDrawdown, computeSampleMoments, createNormalSampler } from './statsCore';

/** Standard 8-hour funding intervals per 365-day year: 3 * 365 = 1095. */
export const FUNDING_PERIODS_PER_YEAR_8H = 1095;

/** Standard 1-hour funding intervals per 365-day year: 24 * 365 = 8760. */
export const FUNDING_PERIODS_PER_YEAR_1H = 8760;

export type FundingVenue = 'binance' | 'hyperliquid' | 'bybit';

export interface ClampedFundingParams {
  /** Averaged 8h premium index P (decimal, e.g. 0.01 = 1%). */
  premiumIndex: number;
  /** Baseline 8h interest rate I (default 0.0001 = 0.01%/8h; set 0 for BNBUSDT). */
  interestRate8h?: number;
  /** Clamp deadband half-width gamma (default 0.0005 = 0.05%/8h). */
  clampBand8h?: number;
  /** Outer 8h cap/floor (default 0.03 for Binance/Bybit, 0.04 for Hyperliquid = 8 * 0.5%/h). */
  outerCap8h?: number;
  /** Hourly cap for Hyperliquid (default 0.005 = 0.5%/h). */
  hourlyCap?: number;
  /** Exchange venue governing interval and cap rules. */
  venue?: FundingVenue;
  /** Optional position notional value (USD) to calculate single-interval funding cashflow. */
  positionNotional?: number;
  /** +1 for Long, -1 for Short (default +1). Positive cashflowOut means trader PAYS funding. */
  positionSide?: 1 | -1;
}

export interface ClampedFundingResult {
  venue: FundingVenue;
  premiumIndex: number;
  interestRate8h: number;
  clampBand8h: number;
  /** True when P lies inside [I - gamma, I + gamma] where funding locks strictly at I. */
  inDeadband: boolean;
  /** Uncapped 8h clamped funding rate: P + clamp(I - P, -gamma, +gamma). */
  rawClampedRate8h: number;
  /** Effective 8h funding rate after outer cap. */
  rate8h: number;
  /** Hyperliquid hourly funding rate: clamp(F_8h / 8, -0.005, 0.005). */
  rate1h: number;
  /** Settlement interval in hours (1 for HL, 8 for Binance, 8 or dynamic 1 for Bybit when capped). */
  effectiveIntervalHours: number;
  /** Rate actually settled at each effectiveIntervalHours tick. */
  ratePerInterval: number;
  /** True when outer cap/floor was triggered (switches Bybit to 1h settlement -> 8x bleed!). */
  hitOuterCap: boolean;
  /** Annualized effective funding rate. */
  annualizedRate: number;
  /** Annualized linear counterfactual rate without Clamp (kappa * P). */
  linearCounterfactualAnnualized: number;
  /** Cashflow PAID by the position per settlement interval (positive = cost, negative = received). */
  payoutPerIntervalUsd: number;
}

/**
 * Compute instantaneous impact premium index P_t [Doc07 App. B; Doc10-HL L252]:
 *   P_t = [max(0, impactBid - spotIndex) - max(0, spotIndex - impactAsk)] / spotIndex
 */
export function computeImpactPremiumIndex(
  impactBid: number,
  impactAsk: number,
  spotIndex: number,
): number {
  if (spotIndex <= 0) return 0;
  return (Math.max(0, impactBid - spotIndex) - Math.max(0, spotIndex - impactAsk)) / spotIndex;
}

/**
 * Exact clamped perpetual funding rate across Binance, Hyperliquid, and Bybit.
 *
 * Core formula:
 *   F_8h = P + clamp(I - P, -gamma, +gamma)
 *
 * Venue specifics:
 * - Binance: settled every 8h, capped at +/- outerCap8h (default +/- 3% for <=25x).
 * - Hyperliquid: F_1h = clamp(F_8h / 8, -0.005, +0.005) settled every 1h [Doc10-HL, L245].
 * - Bybit: settled every 8h normally, but dynamically switches to 1h when hitting outer cap
 *   (amplifying daily bleed up to 8x) [Doc11-Bybit, L36].
 */
export function computeClampedFundingRate(params: ClampedFundingParams): ClampedFundingResult {
  const {
    premiumIndex,
    interestRate8h = 0.0001,
    clampBand8h = 0.0005,
    venue = 'binance',
    outerCap8h = venue === 'hyperliquid' ? 0.04 : 0.03,
    hourlyCap = 0.005,
    positionNotional = 0,
    positionSide = 1,
  } = params;

  const diff = interestRate8h - premiumIndex;
  const clampedDiff = clamp(diff, -clampBand8h, clampBand8h);
  const inDeadband = Math.abs(diff) <= clampBand8h + 1e-12;
  const rawClampedRate8h = premiumIndex + clampedDiff;

  let rate8h: number;
  let rate1h: number;
  let effectiveIntervalHours: number;
  let ratePerInterval: number;
  let hitOuterCap: boolean;
  let annualizedRate: number;

  if (venue === 'hyperliquid') {
    const uncapped1h = rawClampedRate8h / 8;
    hitOuterCap = Math.abs(uncapped1h) >= hourlyCap - 1e-12;
    rate1h = clamp(uncapped1h, -hourlyCap, hourlyCap);
    rate8h = rate1h * 8;
    effectiveIntervalHours = 1;
    ratePerInterval = rate1h;
    annualizedRate = rate1h * FUNDING_PERIODS_PER_YEAR_1H;
  } else if (venue === 'bybit') {
    hitOuterCap = Math.abs(rawClampedRate8h) >= outerCap8h - 1e-12;
    rate8h = clamp(rawClampedRate8h, -outerCap8h, outerCap8h);
    rate1h = rate8h / 8;
    // Bybit switches from 8h to 1h when hitting outer funding cap, charging the capped rate hourly.
    effectiveIntervalHours = hitOuterCap ? 1 : 8;
    ratePerInterval = rate8h;
    annualizedRate = ratePerInterval * (FUNDING_PERIODS_PER_YEAR_1H / effectiveIntervalHours);
  } else {
    hitOuterCap = Math.abs(rawClampedRate8h) >= outerCap8h - 1e-12;
    rate8h = clamp(rawClampedRate8h, -outerCap8h, outerCap8h);
    rate1h = rate8h / 8;
    effectiveIntervalHours = 8;
    ratePerInterval = rate8h;
    annualizedRate = rate8h * FUNDING_PERIODS_PER_YEAR_8H;
  }

  const payoutPerIntervalUsd = positionSide * positionNotional * ratePerInterval;

  return {
    venue,
    premiumIndex,
    interestRate8h,
    clampBand8h,
    inDeadband,
    rawClampedRate8h,
    rate8h,
    rate1h,
    effectiveIntervalHours,
    ratePerInterval,
    hitOuterCap,
    annualizedRate,
    linearCounterfactualAnnualized: premiumIndex * FUNDING_PERIODS_PER_YEAR_8H,
    payoutPerIntervalUsd,
  };
}

export interface BinanceVipCostTier {
  tier: 'no' | 'low' | 'medium' | 'high';
  label: string;
  spotMakerFee: number;
  perpMakerFee: number;
  /** Round-trip explicit Maker fee across both legs: 2 * (c_S + c_F). */
  roundTripCost: number;
}

/** Exact Binance VIP Maker round-trip tiers from [Doc07-PerpFund, Table 3, pp. 26, 59-60]. */
export const BINANCE_VIP_COST_TIERS: Record<'no' | 'low' | 'medium' | 'high', BinanceVipCostTier> =
  {
    no: {
      tier: 'no',
      label: '做市商零费 (No)',
      spotMakerFee: 0,
      perpMakerFee: 0,
      roundTripCost: 0,
    },
    low: {
      tier: 'low',
      label: 'VIP 8 机构 (Low)',
      spotMakerFee: 0.000225,
      perpMakerFee: 0.000018,
      roundTripCost: 0.000486,
    },
    medium: {
      tier: 'medium',
      label: 'VIP 5 专业 (Medium)',
      spotMakerFee: 0.00045,
      perpMakerFee: 0.000072,
      roundTripCost: 0.001044,
    },
    high: {
      tier: 'high',
      label: 'VIP 1 散户 (High)',
      spotMakerFee: 0.000675,
      perpMakerFee: 0.000144,
      roundTripCost: 0.001638,
    },
  };

/**
 * Total round-trip arbitrage execution cost [Doc07-PerpFund, Eq. 19]:
 *   c = 2 * (c_S + s_S / 2) + 2 * (c_F + s_F / 2)
 */
export function computeRoundTripCost(
  spotFee: number,
  perpFee: number,
  spotSpread = 0,
  perpSpread = 0,
): number {
  return 2 * (spotFee + spotSpread / 2) + 2 * (perpFee + perpSpread / 2);
}

export interface NoArbitrageCostBandResult {
  roundTripCost: number;
  kappa: number;
  /** Leading-order annualized band half-width: kappa * c (matches Doc07 Table 3). */
  approxAnnualBand: number;
  /** Exact Corollary 2 annualized band half-width: (kappa + sgn(iota - r) * gamma - r) * c. */
  exactAnnualBand: number;
}

/**
 * He et al. annualized no-arbitrage cost band [Doc07-PerpFund, Eqs. 17-19, Table 3]:
 *   rho_band = +/- (kappa + sgn(iota - r) * gamma - r) * c  ~  +/- kappa * c
 * With kappa = 1095 (8h funding), even 4.86 bps round-trip cost explodes to +/- 53.2% annualized!
 */
export function computeNoArbitrageCostBand(
  roundTripCost: number,
  options?: {
    kappa?: number;
    annualInterestRateIota?: number;
    annualClampBandGamma?: number;
    riskFreeRate?: number;
  },
): NoArbitrageCostBandResult {
  const kappa = options?.kappa ?? FUNDING_PERIODS_PER_YEAR_8H;
  const iota = options?.annualInterestRateIota ?? 0.1095;
  const gamma = options?.annualClampBandGamma ?? 0.5475;
  const r = options?.riskFreeRate ?? 0.04;

  const sgn = iota > r ? 1 : iota < r ? -1 : 0;
  const approxAnnualBand = kappa * roundTripCost;
  const exactAnnualBand = (kappa + sgn * gamma - r) * roundTripCost;

  return {
    roundTripCost,
    kappa,
    approxAnnualBand,
    exactAnnualBand,
  };
}

/**
 * Harvey et al. (2018) annualized turnover transaction cost [Doc06-VolTgt, p. 8 fn. 16]:
 *   AnnualCost = 2 * oneWayCost * avgExposure * annualTurnover
 */
export function computeAnnualTurnoverCost(
  oneWayCost: number,
  avgExposure: number,
  annualTurnover: number,
): number {
  return 2 * oneWayCost * avgExposure * annualTurnover;
}

export interface KinkedImpactParams {
  /** Net end-user leverage demand shock theta. */
  demandTheta: number;
  /** End-user demand price elasticity eta > 0. */
  eta: number;
  /** Arbitrageur risk-bearing elasticity Lambda = 1 / (A * sigma^2 * h) > 0. */
  lambda: number;
  /** Arbitrage friction threshold k >= 0. */
  costK: number;
  /** Maximum arbitrageur balance-sheet capacity W / m > 0. */
  arbCapacity: number;
}

export interface KinkedImpactResult {
  rho: number;
  marginalImpact: number;
  kinkThresholdThetaStar: number;
  regime: 'slack' | 'binding';
  /** Ratio of binding-regime slope to slack-regime slope: (eta + lambda) / eta. */
  slopeJumpMultiple: number;
}

/**
 * Kinked arbitrageur supply & state-dependent nonlinear price impact [Doc07-PerpFund, Eqs. 73 & 76]:
 *   theta* = eta * k + (1 + eta / Lambda) * (W / m)
 *   rho(theta) = (theta + Lambda * k) / (eta + Lambda)   if theta <= theta* (slack)
 *              = (theta - W / m) / eta                   if theta >  theta* (binding)
 */
export function computeKinkedPriceImpact(params: KinkedImpactParams): KinkedImpactResult {
  const { demandTheta, eta, lambda, costK, arbCapacity } = params;
  const thetaStar = eta * costK + (1 + eta / lambda) * arbCapacity;
  const isBinding = demandTheta > thetaStar;
  const rho = isBinding
    ? (demandTheta - arbCapacity) / eta
    : (demandTheta + lambda * costK) / (eta + lambda);
  const marginalImpact = isBinding ? 1 / eta : 1 / (eta + lambda);

  return {
    rho,
    marginalImpact,
    kinkThresholdThetaStar: thetaStar,
    regime: isBinding ? 'binding' : 'slack',
    slopeJumpMultiple: (eta + lambda) / eta,
  };
}

export interface FrictionAnatomyParams {
  /** Target gross annual return of the backtest "Holy Grail" (default 0.48 = 48%/yr). */
  grossAnnualReturn?: number;
  /** Target gross annual volatility (default 0.18 = 18%/yr -> ~2.6 gross Sharpe). */
  grossAnnualVol?: number;
  /** Simulation horizon in calendar days (default 365). */
  numDays?: number;
  /** Average round-trip trades per day (default 1.0 RT/day). */
  roundTripsPerDay?: number;
  /** Notional exposure multiple (default 1.0 = 1x). */
  avgExposure?: number;
  /** Toggle 1: Explicit trading fees. */
  enableFees?: boolean;
  feeMode?: 'maker' | 'taker';
  /** Maker fee per side in bps (default 1.5 bps = Hyperliquid Tier 0). */
  makerFeeBps?: number;
  /** Taker fee per side in bps (default 4.5 bps = Hyperliquid Tier 0). */
  takerFeeBps?: number;
  /** Toggle 2: Half-spread + state-dependent price impact/slippage. */
  enableSlippage?: boolean;
  halfSpreadBps?: number;
  baseImpactBps?: number;
  /** Price impact jump multiplier in high-volatility / high-deviation states (default 3.0 per Doc07 Table 12). */
  highVolImpactMultiplier?: number;
  /** Toggle 3: Perpetual funding rate bleed. */
  enableFunding?: boolean;
  /** +1 for Long paying positive funding, -1 for Short receiving positive funding. */
  fundingSide?: 1 | -1;
  /** Mean 8h premium index in bps (default 0.5 bps, centered inside Clamp deadband). */
  avgPremiumBps8h?: number;
  /** Volatility of 8h premium index in bps (default 4.5 bps). */
  premiumVolBps8h?: number;
  /** Whether to apply Binance/HL Clamp mechanism (default true) vs linear counterfactual. */
  useClampFunding?: boolean;
  /** Baseline 8h interest rate (default 0.0001 = 1 bp/8h; set 0 for BNBUSDT). */
  fundingInterestRate8h?: number;
  seed?: number;
}

export interface FrictionCostBreakdown {
  /** Cumulative additive return drag from explicit fees (decimal, e.g. 0.32 = 32%). */
  feeDrag: number;
  /** Cumulative additive return drag from half-spread + state-dependent price impact. */
  slippageDrag: number;
  /** Cumulative additive return drag from funding payments (can be negative if receiving). */
  fundingDrag: number;
  /** Total cumulative additive friction drag. */
  totalDrag: number;
  /** Annualized fee drag rate. */
  annualizedFeeDrag: number;
  /** Annualized slippage/impact drag rate. */
  annualizedSlippageDrag: number;
  /** Annualized funding drag rate. */
  annualizedFundingDrag: number;
}

export interface FrictionAnatomyResult {
  days: number[];
  grossEquity: number[];
  netEquity: number[];
  grossReturns: number[];
  netReturns: number[];
  grossTotalReturn: number;
  netTotalReturn: number;
  grossSharpe: number;
  netSharpe: number;
  grossMaxDrawdown: number;
  netMaxDrawdown: number;
  costs: FrictionCostBreakdown;
  /** Number of days entering high-volatility / capacity-binding regime (3x impact). */
  highVolDaysCount: number;
  /** Fraction of 8h funding ticks falling inside the Clamp deadband [-4bp, +6bp]. */
  clampDeadbandFraction: number;
  /** Max daily round trips before expected fee+slippage+funding wipes out gross return. */
  breakevenRoundTripsPerDay: number;
}

/**
 * Interactive Strategy Cost-Anatomy Simulator.
 * Starts from a glossy high-Sharpe "Gross Holy Grail" strategy and independently switches on:
 * 1) Maker/Taker fees,
 * 2) Half-spread + state-dependent 3x price impact (Doc07 Table 12),
 * 3) Perpetual funding bleed with Binance/HL Clamp baseline lift (Doc07 Table B.1).
 */
export function simulateFrictionAnatomy(
  params: FrictionAnatomyParams = {},
): FrictionAnatomyResult {
  const {
    grossAnnualReturn = 0.48,
    grossAnnualVol = 0.18,
    numDays = 365,
    roundTripsPerDay = 1.0,
    avgExposure = 1.0,
    enableFees = true,
    feeMode = 'taker',
    makerFeeBps = 1.5,
    takerFeeBps = 4.5,
    enableSlippage = true,
    halfSpreadBps = 1.5,
    baseImpactBps = 1.0,
    highVolImpactMultiplier = 3.0,
    enableFunding = true,
    fundingSide = 1,
    avgPremiumBps8h = 0.5,
    premiumVolBps8h = 4.5,
    useClampFunding = true,
    fundingInterestRate8h = 0.0001,
    seed = 404,
  } = params;

  const sampleNormal = createNormalSampler(seed);
  const dt = 1 / 365;
  const grossMeanDaily = grossAnnualReturn * dt;
  const grossVolDaily = grossAnnualVol * Math.sqrt(dt);

  const feeBpsPerSide = feeMode === 'maker' ? makerFeeBps : takerFeeBps;
  const days: number[] = [0];
  const grossEquity: number[] = [1];
  const netEquity: number[] = [1];
  const grossReturns: number[] = [];
  const netReturns: number[] = [];

  let gEq = 1;
  let nEq = 1;
  let feeDrag = 0;
  let slippageDrag = 0;
  let fundingDrag = 0;
  let highVolDaysCount = 0;
  let deadbandTicks = 0;
  const totalFundingTicks = numDays * 3;

  // Pre-generate and standardize daily gross return shocks so realized gross Sharpe
  // matches grossAnnualReturn / grossAnnualVol cleanly across all seeds.
  const rawZRet: number[] = new Array(numDays);
  const rawZStress: number[] = new Array(numDays);
  const rawZPrem: number[] = new Array(numDays * 3);
  for (let d = 0; d < numDays; d++) {
    rawZRet[d] = sampleNormal();
    rawZStress[d] = sampleNormal();
    rawZPrem[3 * d] = sampleNormal();
    rawZPrem[3 * d + 1] = sampleNormal();
    rawZPrem[3 * d + 2] = sampleNormal();
  }
  const zMoments = computeSampleMoments(rawZRet);
  const zScale = zMoments.stdSample > 1e-12 ? 1 / zMoments.stdSample : 1;

  // Mild AR(1) volatility-stress state to create realistic capacity-binding episodes
  let stressState = 0;

  for (let d = 1; d <= numDays; d++) {
    const zRet = (rawZRet[d - 1] - zMoments.mean) * zScale;
    const zStress = rawZStress[d - 1];
    stressState = 0.65 * stressState + Math.sqrt(1 - 0.65 * 0.65) * zStress;
    const isHighVol = Math.abs(zRet) > 1.35 || stressState > 1.15;
    if (isHighVol) highVolDaysCount += 1;

    const rGross = grossMeanDaily + grossVolDaily * zRet;

    const dailyFee = enableFees
      ? roundTripsPerDay * 2 * (feeBpsPerSide / 10_000) * avgExposure
      : 0;

    const impactBps = baseImpactBps * (isHighVol ? highVolImpactMultiplier : 1);
    const dailySlippage = enableSlippage
      ? roundTripsPerDay * 2 * ((halfSpreadBps + impactBps) / 10_000) * avgExposure
      : 0;

    // 3 funding settlements per day (every 8 hours)
    let dailyFundingRate = 0;
    for (let k = 0; k < 3; k++) {
      const zPrem = rawZPrem[3 * (d - 1) + k];
      // Slightly wider premium swings during high-vol episodes
      const premBps =
        avgPremiumBps8h + premiumVolBps8h * (isHighVol ? 1.6 : 1.0) * zPrem;
      const premDecimal = premBps / 10_000;
      const clamped = computeClampedFundingRate({
        premiumIndex: premDecimal,
        interestRate8h: fundingInterestRate8h,
        venue: 'binance',
      });
      if (clamped.inDeadband) deadbandTicks += 1;
      dailyFundingRate += useClampFunding ? clamped.rate8h : premDecimal;
    }

    const dailyFunding = enableFunding ? fundingSide * avgExposure * dailyFundingRate : 0;

    const rNet = rGross - dailyFee - dailySlippage - dailyFunding;

    feeDrag += dailyFee;
    slippageDrag += dailySlippage;
    fundingDrag += dailyFunding;

    gEq = Math.max(0, gEq * (1 + rGross));
    nEq = Math.max(0, nEq * (1 + rNet));

    days.push(d);
    grossReturns.push(rGross);
    netReturns.push(rNet);
    grossEquity.push(gEq);
    netEquity.push(nEq);
  }

  const grossMoments = computeSampleMoments(grossReturns);
  const netMoments = computeSampleMoments(netReturns);
  const sqrt365 = Math.sqrt(365);
  const years = numDays / 365;

  const highVolFraction = numDays > 0 ? highVolDaysCount / numDays : 0;
  const avgImpactBps = baseImpactBps * (1 + highVolFraction * (highVolImpactMultiplier - 1));
  const perRtCostRate =
    ((enableFees ? 2 * feeBpsPerSide : 0) +
      (enableSlippage ? 2 * (halfSpreadBps + avgImpactBps) : 0)) /
    10_000;
  const annualizedFundingDrag = years > 0 ? fundingDrag / years : 0;
  const availableGrossAfterFunding = grossMoments.mean * 365 - annualizedFundingDrag;

  let breakevenRoundTripsPerDay: number;
  if (perRtCostRate <= 0 || avgExposure <= 0) {
    breakevenRoundTripsPerDay = availableGrossAfterFunding >= 0 ? Infinity : 0;
  } else if (availableGrossAfterFunding <= 0) {
    breakevenRoundTripsPerDay = 0;
  } else {
    breakevenRoundTripsPerDay = availableGrossAfterFunding / (365 * perRtCostRate * avgExposure);
  }

  return {
    days,
    grossEquity,
    netEquity,
    grossReturns,
    netReturns,
    grossTotalReturn: gEq - 1,
    netTotalReturn: nEq - 1,
    grossSharpe: grossMoments.sharpePerPeriod * sqrt365,
    netSharpe: netMoments.sharpePerPeriod * sqrt365,
    grossMaxDrawdown: computeMaxDrawdown(grossEquity).maxDrawdown,
    netMaxDrawdown: computeMaxDrawdown(netEquity).maxDrawdown,
    costs: {
      feeDrag,
      slippageDrag,
      fundingDrag,
      totalDrag: feeDrag + slippageDrag + fundingDrag,
      annualizedFeeDrag: years > 0 ? feeDrag / years : 0,
      annualizedSlippageDrag: years > 0 ? slippageDrag / years : 0,
      annualizedFundingDrag,
    },
    highVolDaysCount,
    clampDeadbandFraction: totalFundingTicks > 0 ? deadbandTicks / totalFundingTicks : 0,
    breakevenRoundTripsPerDay,
  };
}
