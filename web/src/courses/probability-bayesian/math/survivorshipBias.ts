/**
 * Pure TypeScript mathematical engine for Lesson 04:
 * Survivorship Bias & Selection Bias (WWII Wald Bomber Armor + Fund/Startup Graveyard).
 *
 * Grounded in:
 * - [Doc02-GrinsteadSnell, Ch.4] Conditioning & selection-mechanism conditioning bias
 * - Secondary applied historical framing: Abraham Wald (1943) Columbia SRG bomber armor insight (noted in MISSING_SOURCES.md)
 */

import type { ChallengeCheckItem } from '../../../shell/types';

export interface ChallengeEvaluation {
  challengeId: string;
  lessonId: string;
  isSolved: boolean;
  checklist: ChallengeCheckItem[];
  progressLabel: string;
}

export type BomberZoneId = 'engine' | 'cockpit' | 'fuselage' | 'tailWings';

export interface ArmorAllocation {
  engine: number;
  cockpit: number;
  fuselage: number;
  tailWings: number;
}

export interface BomberZoneStats {
  zone: BomberZoneId;
  label: string;
  armorPlates: number;
  /** True area/hit share across all sorties */
  trueHitShare: number;
  /** True total hits (returning + crashed) */
  trueHits: number;
  /** Hits observed ONLY on returning planes (what naive engineers inspect!) */
  observedReturningHits: number;
  /** Observed hit share among returning holes */
  observedReturningHitShare: number;
  /** Base conditional fatality probability per hit before armor */
  baseKillProb: number;
  /** Effective conditional fatality probability per hit after armor */
  effectiveKillProb: number;
}

export interface BomberSimInput {
  armor: ArmorAllocation;
  numPlanes?: number;
  hitsPerPlane?: number;
  seed?: number;
}

export interface BomberSimResult {
  numPlanes: number;
  returningPlanes: number;
  lostPlanes: number;
  crashProbability: number;
  /** Exact analytical expected crash probability per sortie under current armor */
  theoreticalCrashProbability: number;
  totalArmorUsed: number;
  zones: BomberZoneStats[];
  /** True engine+cockpit share of all hits vs observed share on returning planes */
  trueVitalHitRate: number;
  observedReturningVitalHitRate: number;
}

export interface FundCohortInput {
  /** Number of funds/startups in initial cohort (e.g. 100) */
  numFunds: number;
  /** Investment horizon in years (e.g. 10) */
  years: number;
  /** True underlying mean annual log/arithmetic drift (e.g. 0.0 or -0.02) */
  trueAnnualAlpha: number;
  /** Annual return volatility (e.g. 0.25) */
  annualVol: number;
  /** Survival cumulative wealth cutoff (e.g. 0.65: funds dropping below 65% of initial capital liquidate) */
  survivalWealthCutoff: number;
  seed?: number;
}

export interface FundYearlySnapshot {
  year: number;
  survivorsRemaining: number;
  deadCumulative: number;
  cohortMeanAnnualReturn: number;
  survivorMeanAnnualReturn: number;
  survivorshipInflationGap: number;
}

export interface FundEntitySummary {
  id: number;
  survived: boolean;
  exitYear: number;
  terminalWealth: number;
  annualizedReturn: number;
}

export interface FundCohortResult {
  numFunds: number;
  years: number;
  survivorCount: number;
  deadCount: number;
  survivalRate: number;
  cohortMeanAnnualReturn: number;
  survivorMeanAnnualReturn: number;
  /** Strictly >= 0 whenever survival filter drops poor performers */
  survivorshipInflationGap: number;
  yearlyTrajectory: FundYearlySnapshot[];
  entities: FundEntitySummary[];
}

export const MAX_ARMOR_BUDGET = 4;

interface ZoneSpec {
  id: BomberZoneId;
  label: string;
  hitShare: number;
  baseKillProb: number;
  armorEffectivenessPerPlate: number;
}

const ZONE_SPECS: ZoneSpec[] = [
  {
    id: 'engine',
    label: '发动机 (Engine)',
    hitShare: 0.18,
    baseKillProb: 0.80,
    armorEffectivenessPerPlate: 0.62,
  },
  {
    id: 'cockpit',
    label: '驾驶舱与油箱 (Cockpit/Fuel)',
    hitShare: 0.15,
    baseKillProb: 0.75,
    armorEffectivenessPerPlate: 0.62,
  },
  {
    id: 'fuselage',
    label: '机身蒙皮 (Fuselage)',
    hitShare: 0.40,
    baseKillProb: 0.05,
    armorEffectivenessPerPlate: 0.45,
  },
  {
    id: 'tailWings',
    label: '尾翼与外翼 (Tail & Wings)',
    hitShare: 0.27,
    baseKillProb: 0.06,
    armorEffectivenessPerPlate: 0.45,
  },
];

function createRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function sampleStandardNormal(rng: () => number): number {
  let u = 0;
  let v = 0;
  while (u <= 1e-12) u = rng();
  while (v <= 1e-12) v = rng();
  return Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
}

function effectiveZoneKillProb(spec: ZoneSpec, plates: number): number {
  const safePlates = Math.max(0, Math.min(4, Math.round(plates)));
  return spec.baseKillProb * Math.pow(1 - spec.armorEffectivenessPerPlate, safePlates);
}

/**
 * Simulates WWII bomber sorties with fatal vs non-fatal hit zones.
 * Returning planes exhibit artificially LOW bullet-hole counts on vital zones
 * precisely because vital hits prevent planes from returning!
 */
export function simulateBomberSurvivorship(input: BomberSimInput): BomberSimResult {
  const numPlanes = Math.max(50, Math.round(input.numPlanes ?? 400));
  const hitsPerPlane = Math.max(1, Math.round(input.hitsPerPlane ?? 2));
  const rng = createRng(input.seed ?? 1943);

  const armorMap: ArmorAllocation = {
    engine: Math.max(0, Math.round(input.armor.engine)),
    cockpit: Math.max(0, Math.round(input.armor.cockpit)),
    fuselage: Math.max(0, Math.round(input.armor.fuselage)),
    tailWings: Math.max(0, Math.round(input.armor.tailWings)),
  };
  const totalArmorUsed = armorMap.engine + armorMap.cockpit + armorMap.fuselage + armorMap.tailWings;

  // Analytical single-hit survival & multi-hit survival probability
  let singleHitSurvival = 0;
  const effKillByZone: Record<BomberZoneId, number> = {
    engine: effectiveZoneKillProb(ZONE_SPECS[0], armorMap.engine),
    cockpit: effectiveZoneKillProb(ZONE_SPECS[1], armorMap.cockpit),
    fuselage: effectiveZoneKillProb(ZONE_SPECS[2], armorMap.fuselage),
    tailWings: effectiveZoneKillProb(ZONE_SPECS[3], armorMap.tailWings),
  };
  for (const spec of ZONE_SPECS) {
    singleHitSurvival += spec.hitShare * (1 - effKillByZone[spec.id]);
  }
  const theoreticalCrashProbability = 1 - Math.pow(singleHitSurvival, hitsPerPlane);

  const trueHits: Record<BomberZoneId, number> = {
    engine: 0,
    cockpit: 0,
    fuselage: 0,
    tailWings: 0,
  };
  const observedHits: Record<BomberZoneId, number> = {
    engine: 0,
    cockpit: 0,
    fuselage: 0,
    tailWings: 0,
  };

  let returningPlanes = 0;
  let lostPlanes = 0;

  for (let p = 0; p < numPlanes; p++) {
    let survivedSortie = true;
    const planeHits: BomberZoneId[] = [];

    for (let h = 0; h < hitsPerPlane; h++) {
      const u = rng();
      let cum = 0;
      let hitZone: BomberZoneId = 'tailWings';
      for (const spec of ZONE_SPECS) {
        cum += spec.hitShare;
        if (u <= cum) {
          hitZone = spec.id;
          break;
        }
      }
      trueHits[hitZone] += 1;
      planeHits.push(hitZone);
      if (rng() < effKillByZone[hitZone]) {
        survivedSortie = false;
      }
    }

    if (survivedSortie) {
      returningPlanes += 1;
      for (const z of planeHits) {
        observedHits[z] += 1;
      }
    } else {
      lostPlanes += 1;
    }
  }

  const totalTrueHits = Object.values(trueHits).reduce((a, b) => a + b, 0);
  const totalObservedHits = Object.values(observedHits).reduce((a, b) => a + b, 0);

  const zones: BomberZoneStats[] = ZONE_SPECS.map((spec) => ({
    zone: spec.id,
    label: spec.label,
    armorPlates: armorMap[spec.id],
    trueHitShare: totalTrueHits > 0 ? trueHits[spec.id] / totalTrueHits : spec.hitShare,
    trueHits: trueHits[spec.id],
    observedReturningHits: observedHits[spec.id],
    observedReturningHitShare: totalObservedHits > 0 ? observedHits[spec.id] / totalObservedHits : 0,
    baseKillProb: spec.baseKillProb,
    effectiveKillProb: effKillByZone[spec.id],
  }));

  const trueVitalHitRate =
    totalTrueHits > 0 ? (trueHits.engine + trueHits.cockpit) / totalTrueHits : 0.33;
  const observedReturningVitalHitRate =
    totalObservedHits > 0 ? (observedHits.engine + observedHits.cockpit) / totalObservedHits : 0;

  return {
    numPlanes,
    returningPlanes,
    lostPlanes,
    crashProbability: lostPlanes / numPlanes,
    theoreticalCrashProbability,
    totalArmorUsed,
    zones,
    trueVitalHitRate,
    observedReturningVitalHitRate,
  };
}

/**
 * Simulates N funds/startups over T years and tracks how liquidating/filtering
 * underperformers inflates the apparent average return of survivors.
 */
export function simulateFundCohort(input: FundCohortInput): FundCohortResult {
  const numFunds = Math.max(10, Math.round(input.numFunds));
  const years = Math.max(1, Math.round(input.years));
  const alpha = Number.isFinite(input.trueAnnualAlpha) ? input.trueAnnualAlpha : 0;
  const vol = Math.max(0.01, Number.isFinite(input.annualVol) ? input.annualVol : 0.25);
  const cutoff = Math.max(0, Number.isFinite(input.survivalWealthCutoff) ? input.survivalWealthCutoff : 0);
  const rng = createRng(input.seed ?? 1996);

  const wealth = new Array<number>(numFunds).fill(1.0);
  const alive = new Array<boolean>(numFunds).fill(true);
  const exitYear = new Array<number>(numFunds).fill(years);

  const yearlyTrajectory: FundYearlySnapshot[] = [];

  for (let y = 1; y <= years; y++) {
    for (let i = 0; i < numFunds; i++) {
      if (!alive[i]) continue;
      const z = sampleStandardNormal(rng);
      // Geometric return step so wealth stays strictly positive prior to survival truncation
      const stepReturn = Math.exp(alpha - 0.5 * vol * vol + vol * z);
      wealth[i] *= stepReturn;
      if (cutoff > 0 && wealth[i] < cutoff) {
        alive[i] = false;
        exitYear[i] = y;
      }
    }

    let cohortSum = 0;
    let survivorSum = 0;
    let survivorCount = 0;
    for (let i = 0; i < numFunds; i++) {
      const activeYears = alive[i] ? y : exitYear[i];
      const annRet = Math.pow(Math.max(1e-6, wealth[i]), 1 / activeYears) - 1;
      cohortSum += annRet;
      if (alive[i]) {
        survivorSum += annRet;
        survivorCount += 1;
      }
    }

    const cohortMean = cohortSum / numFunds;
    const survivorMean = survivorCount > 0 ? survivorSum / survivorCount : cohortMean;
    yearlyTrajectory.push({
      year: y,
      survivorsRemaining: survivorCount,
      deadCumulative: numFunds - survivorCount,
      cohortMeanAnnualReturn: cohortMean,
      survivorMeanAnnualReturn: survivorMean,
      survivorshipInflationGap: survivorMean - cohortMean,
    });
  }

  const entities: FundEntitySummary[] = [];
  let totalCohortRet = 0;
  let totalSurvivorRet = 0;
  let survivorCount = 0;

  for (let i = 0; i < numFunds; i++) {
    const annRet = Math.pow(Math.max(1e-6, wealth[i]), 1 / exitYear[i]) - 1;
    totalCohortRet += annRet;
    if (alive[i]) {
      totalSurvivorRet += annRet;
      survivorCount += 1;
    }
    entities.push({
      id: i + 1,
      survived: alive[i],
      exitYear: exitYear[i],
      terminalWealth: wealth[i],
      annualizedReturn: annRet,
    });
  }

  const cohortMeanAnnualReturn = totalCohortRet / numFunds;
  const survivorMeanAnnualReturn =
    survivorCount > 0 ? totalSurvivorRet / survivorCount : cohortMeanAnnualReturn;

  return {
    numFunds,
    years,
    survivorCount,
    deadCount: numFunds - survivorCount,
    survivalRate: survivorCount / numFunds,
    cohortMeanAnnualReturn,
    survivorMeanAnnualReturn,
    survivorshipInflationGap: survivorMeanAnnualReturn - cohortMeanAnnualReturn,
    yearlyTrajectory,
    entities,
  };
}

/** Default L04 challenge starting state: naive armor on bullet-ridden fuselage/tail & zero fund survival filter */
export const DEFAULT_L04_ARMOR: ArmorAllocation = {
  engine: 0,
  cockpit: 0,
  fuselage: 2,
  tailWings: 2,
};

export const DEFAULT_L04_FUND_INPUT: FundCohortInput = {
  numFunds: 100,
  years: 10,
  trueAnnualAlpha: 0.0,
  annualVol: 0.28,
  survivalWealthCutoff: 0.0,
  seed: 1996,
};

export interface Lesson04ChallengeInput {
  armor: ArmorAllocation;
  fundInput: FundCohortInput;
  bomberResult?: BomberSimResult;
  fundResult?: FundCohortResult;
}

/**
 * L04 Guided Discovery Challenge (`ch-04-wald-armor-and-cohort`):
 * 1) Allocate <= 4 armor plates to reduce bomber crash probability <= 18% (putting armor on engine/cockpit!);
 * 2) Adjust fund survival filter (on >= 50 funds, >= 5 years, non-positive alpha <= 0.02) to expose >= +8% survivorship inflation gap.
 */
export function evaluateLesson04Challenge(input: Lesson04ChallengeInput): ChallengeEvaluation {
  const bomber =
    input.bomberResult ??
    simulateBomberSurvivorship({
      armor: input.armor,
      numPlanes: 400,
      hitsPerPlane: 2,
      seed: 1943,
    });
  const fund = input.fundResult ?? simulateFundCohort(input.fundInput);

  const budgetValid = bomber.totalArmorUsed <= MAX_ARMOR_BUDGET;
  const crashTargetMet = bomber.crashProbability <= 0.18 + 1e-9;
  const cohortRealistic =
    fund.numFunds >= 50 &&
    fund.years >= 5 &&
    input.fundInput.trueAnnualAlpha <= 0.02 + 1e-9;
  const gapTargetMet = fund.survivorshipInflationGap >= 0.08 - 1e-9;

  return {
    challengeId: 'ch-04-wald-armor-and-cohort',
    lessonId: 'lesson-04-survivorship-bias',
    isSolved: budgetValid && crashTargetMet && cohortRealistic && gapTargetMet,
    checklist: [
      { label: `装甲总配额 ≤ ${MAX_ARMOR_BUDGET} 块，且把装甲放在中弹率最低的发动机/驾驶舱`, met: budgetValid },
      { label: '轰炸机坠毁率降至 ≤ 18%（反直觉保护关键部位）', met: budgetValid && crashTargetMet },
      { label: '基金淘汰机制暴露出 ≥ +8.0% 年化幸存者虚高偏差（≥50 支基金、≥5 年）', met: cohortRealistic && gapTargetMet },
    ],
    progressLabel: `坠毁率 ${(bomber.crashProbability * 100).toFixed(1)}%（目标 ≤ 18%）· 幸存者虚高偏差 +${(fund.survivorshipInflationGap * 100).toFixed(1)} pp（目标 ≥ +8.0 pp）`,
  };
}
