/**
 * Lesson 9: Capital Allocation, ROIC vs WACC & Economic Moat (Two-Stage Value Driver Model)
 *
 * Epistemic grounding:
 * - [会计/数学恒等式与制度硬规则] Two-stage ROIC/growth value-driver model with finite Stage 1
 *   (`g1` permitted above `WACC` with zero denominator singularity) and endogenous reinvestment
 *   `Reinvestment_t = NOPAT_t * (g / ROIC)` (`[DCF1, p.161-190, p.205-210]`).
 * - [会计/数学恒等式与制度硬规则] Exact McKinsey/DCF EVA conservation identity:
 *     EV_0 = IC_0 + PV(Stage-1 EVA) + PV(Terminal EVA) === PV(Stage-1 FCF) + PV(Terminal Value)
 *   and zero-moat invariance (`ROIC === WACC => EV === IC_0` independent of growth `g`).
 * - [会计/数学恒等式与制度硬规则] Damodaran `[DCF1, p.209]` growth value-destruction example:
 *   at `NOPAT = $100, WACC = 10%, g = 3%`, `ROC = 10% => $1,000`, whereas `ROC = 6% => $714.29`.
 */

import type { ChallengeCheckItem } from '../../../shell/types';

export const ROIC_MIN_SPREAD = 0.0025;

export interface TwoStageRoicMoatInputs {
  /** Starting invested capital IC_0 (default 1,000). */
  initialInvestedCapital: number;
  /** Stage-1 Return on Invested Capital (NOPAT_t / IC_{t-1}). */
  roicStage1: number;
  /** Stage-1 annual capital/NOPAT growth rate g_1 (can safely exceed WACC). */
  growthStage1: number;
  /** Finite number of years in Stage 1 (default 5). */
  stage1Years: number;
  /** Mature Stage-2 steady-state ROIC. */
  roicTerminal: number;
  /** Mature Stage-2 perpetual growth rate g_terminal (< WACC). */
  growthTerminal: number;
  /** Weighted Average Cost of Capital. */
  wacc: number;
}

export interface RoicYearlyStep {
  year: number;
  beginningIc: number;
  nopat: number;
  reinvestmentRate: number;
  reinvestment: number;
  endingIc: number;
  fcf: number;
  eva: number;
  discountFactor: number;
  pvFcf: number;
  pvEva: number;
}

export interface TwoStageRoicMoatResult {
  valid: boolean;
  reason: string | null;
  initialInvestedCapital: number;
  wacc: number;
  roicStage1: number;
  growthStage1: number;
  roicTerminal: number;
  growthTerminal: number;
  stage1Years: number;
  steps: RoicYearlyStep[];
  endingStage1Ic: number;
  pvStage1Fcf: number;
  pvStage1Eva: number;
  terminalNopatNext: number;
  terminalReinvestmentNext: number;
  terminalFcfNext: number;
  terminalValue: number | null;
  pvTerminalValue: number | null;
  pvTerminalEva: number | null;
  enterpriseValue: number | null;
  /** Cross-check EV = IC_0 + PV(Stage1 EVA) + PV(Terminal EVA). */
  enterpriseValueFromEva: number | null;
  totalPvEva: number | null;
  /** Market-to-Invested-Capital multiple EV / IC_0 (> 1 iff value created). */
  evToIc: number | null;
  regime: 'value-creating' | 'value-neutral' | 'value-destroying' | 'invalid';
}

/**
 * Evaluates a two-stage ROIC & Growth value-driver model cleanly without single-stage
 * `g >= WACC` blow-up during finite Stage 1 compounding.
 */
export function evaluateTwoStageRoicMoat(
  inputs: TwoStageRoicMoatInputs,
): TwoStageRoicMoatResult {
  const {
    initialInvestedCapital,
    roicStage1,
    growthStage1,
    stage1Years,
    roicTerminal,
    growthTerminal,
    wacc,
  } = inputs;

  if (
    !Number.isFinite(initialInvestedCapital) ||
    !Number.isFinite(roicStage1) ||
    !Number.isFinite(growthStage1) ||
    !Number.isFinite(stage1Years) ||
    !Number.isFinite(roicTerminal) ||
    !Number.isFinite(growthTerminal) ||
    !Number.isFinite(wacc)
  ) {
    throw new Error('All ROIC moat inputs must be finite');
  }
  if (initialInvestedCapital <= 0) {
    throw new Error('initialInvestedCapital must be > 0');
  }
  if (wacc <= -1) {
    throw new Error('wacc must be > -1');
  }

  const years = Math.max(1, Math.min(20, Math.round(stage1Years)));
  const steps: RoicYearlyStep[] = [];
  let ic = initialInvestedCapital;
  let pvStage1Fcf = 0;
  let pvStage1Eva = 0;

  for (let year = 1; year <= years; year++) {
    const beginningIc = ic;
    const nopat = beginningIc * roicStage1;
    const reinvestment = beginningIc * growthStage1;
    const reinvestmentRate = Math.abs(roicStage1) > 1e-9 ? growthStage1 / roicStage1 : 0;
    const endingIc = beginningIc + reinvestment;
    const fcf = nopat - reinvestment;
    const eva = (roicStage1 - wacc) * beginningIc;
    const discountFactor = 1 / Math.pow(1 + wacc, year);
    const pvFcf = fcf * discountFactor;
    const pvEva = eva * discountFactor;

    pvStage1Fcf += pvFcf;
    pvStage1Eva += pvEva;

    steps.push({
      year,
      beginningIc,
      nopat,
      reinvestmentRate,
      reinvestment,
      endingIc,
      fcf,
      eva,
      discountFactor,
      pvFcf,
      pvEva,
    });

    ic = endingIc;
  }

  const endingStage1Ic = ic;
  const terminalNopatNext = endingStage1Ic * roicTerminal;
  const terminalReinvestmentNext = endingStage1Ic * growthTerminal;
  const terminalFcfNext = terminalNopatNext - terminalReinvestmentNext;

  const spread = wacc - growthTerminal;
  if (spread < ROIC_MIN_SPREAD - 1e-12 || roicTerminal <= 1e-6) {
    return {
      valid: false,
      reason:
        roicTerminal <= 1e-6
          ? '稳态 ROIC_terminal 必须大于 0。'
          : '稳态增长率 g_terminal 必须严格低于 WACC 至少 0.25%。',
      initialInvestedCapital,
      wacc,
      roicStage1,
      growthStage1,
      roicTerminal,
      growthTerminal,
      stage1Years: years,
      steps,
      endingStage1Ic,
      pvStage1Fcf,
      pvStage1Eva,
      terminalNopatNext,
      terminalReinvestmentNext,
      terminalFcfNext,
      terminalValue: null,
      pvTerminalValue: null,
      pvTerminalEva: null,
      enterpriseValue: null,
      enterpriseValueFromEva: null,
      totalPvEva: null,
      evToIc: null,
      regime: 'invalid',
    };
  }

  const stage1Discount = 1 / Math.pow(1 + wacc, years);
  const terminalValue = terminalFcfNext / spread;
  const pvTerminalValue = terminalValue * stage1Discount;

  const terminalEvaAnnual = (roicTerminal - wacc) * endingStage1Ic;
  const pvTerminalEva = (terminalEvaAnnual / spread) * stage1Discount;

  const enterpriseValue = pvStage1Fcf + pvTerminalValue;
  const totalPvEva = pvStage1Eva + pvTerminalEva;
  const enterpriseValueFromEva = initialInvestedCapital + totalPvEva;
  const evToIc = enterpriseValue / initialInvestedCapital;

  const regime =
    Math.abs(totalPvEva) < 1e-6
      ? 'value-neutral'
      : totalPvEva > 0
        ? 'value-creating'
        : 'value-destroying';

  return {
    valid: true,
    reason: null,
    initialInvestedCapital,
    wacc,
    roicStage1,
    growthStage1,
    roicTerminal,
    growthTerminal,
    stage1Years: years,
    steps,
    endingStage1Ic,
    pvStage1Fcf,
    pvStage1Eva,
    terminalNopatNext,
    terminalReinvestmentNext,
    terminalFcfNext,
    terminalValue,
    pvTerminalValue,
    pvTerminalEva,
    enterpriseValue,
    enterpriseValueFromEva,
    totalPvEva,
    evToIc,
    regime,
  };
}

export interface DamodaranTerminalCaseResult {
  nopat: number;
  wacc: number;
  growthRate: number;
  roc: number;
  reinvestmentRate: number;
  fcff: number;
  terminalValue: number;
}

/**
 * Reproduces Damodaran's exact `[DCF1, p.209]` single-stage perpetuity benchmark:
 * With `NOPAT = $100, WACC = 10%, g = 3%`:
 * - `ROC = 10% => $1,000` (identical to `g = 0%`)
 * - `ROC = 6%  => $714.29` (growth destroys -$285.71 of value!)
 * - `ROC = 20% => $1,214.29`
 */
export function evaluateDamodaranTerminalExample(
  nopat = 100,
  wacc = 0.1,
  growthRate = 0.03,
  roc = 0.06,
): DamodaranTerminalCaseResult {
  if (wacc <= growthRate) {
    throw new Error('wacc must strictly exceed growthRate');
  }
  if (roc <= 0) {
    throw new Error('roc must be > 0');
  }
  const reinvestmentRate = growthRate / roc;
  const fcff = nopat * (1 - reinvestmentRate);
  const terminalValue = fcff / (wacc - growthRate);
  return {
    nopat,
    wacc,
    growthRate,
    roc,
    reinvestmentRate,
    fcff,
    terminalValue,
  };
}

export interface RoicGrowthCurvePoint {
  growthStage1: number;
  evToIcDestroying: number | null;
  evToIcNeutral: number | null;
  evToIcCreating: number | null;
}

/**
 * Generates an EV/IC_0 vs Stage-1 Growth sweep across 3 ROIC regimes:
 * - Destroying (`ROIC = 6% < WACC 10%`): steeper downward slope as `g` rises
 * - Neutral (`ROIC = 10% = WACC 10%`): strictly flat horizontal line at `1.00x`
 * - Creating (`ROIC = 18% > WACC 10%`): upward compounding slope as `g` rises
 */
export function generateRoicGrowthCurve(
  wacc = 0.1,
  stage1Years = 5,
  growthTerminal = 0.025,
  growthRates: readonly number[] = [0, 0.03, 0.06, 0.09, 0.12, 0.15, 0.18],
): RoicGrowthCurvePoint[] {
  return growthRates.map((g1) => {
    const destroying = evaluateTwoStageRoicMoat({
      initialInvestedCapital: 1000,
      roicStage1: Math.max(0.02, wacc - 0.04),
      growthStage1: g1,
      stage1Years,
      roicTerminal: Math.max(0.02, wacc - 0.04),
      growthTerminal,
      wacc,
    });
    const neutral = evaluateTwoStageRoicMoat({
      initialInvestedCapital: 1000,
      roicStage1: wacc,
      growthStage1: g1,
      stage1Years,
      roicTerminal: wacc,
      growthTerminal,
      wacc,
    });
    const creating = evaluateTwoStageRoicMoat({
      initialInvestedCapital: 1000,
      roicStage1: wacc + 0.08,
      growthStage1: g1,
      stage1Years,
      roicTerminal: wacc + 0.06,
      growthTerminal,
      wacc,
    });

    return {
      growthStage1: g1,
      evToIcDestroying: destroying.evToIc,
      evToIcNeutral: neutral.evToIc,
      evToIcCreating: creating.evToIc,
    };
  });
}

// ===== L09 Challenge Evaluator =====

export type L09ChallengeInput = TwoStageRoicMoatInputs;

export interface L09ChallengeEvaluation {
  isSolved: boolean;
  checklist: ChallengeCheckItem[];
  progressLabel: string;
  model: TwoStageRoicMoatResult;
}

/**
 * Initial L09 dilemma: "growth-destroying empire" (`ROIC = 6% < WACC = 10%`,
 * Stage-1 growth = `12%`, destroying capital with `EV / IC_0 < 0.30x`).
 */
export const L09_DEFAULT_CHALLENGE_INPUT: L09ChallengeInput = {
  initialInvestedCapital: 1000,
  roicStage1: 0.06,
  growthStage1: 0.12,
  stage1Years: 5,
  roicTerminal: 0.06,
  growthTerminal: 0.025,
  wacc: 0.1,
};

export function evaluateL09Challenge(input: L09ChallengeInput): L09ChallengeEvaluation {
  const model = evaluateTwoStageRoicMoat(input);

  const validModel = model.valid;
  const positiveEva = validModel && (model.totalPvEva ?? -1) > 0;
  const moatSpreadMet =
    validModel &&
    model.roicStage1 >= model.wacc + 0.03 - 1e-9 &&
    model.roicTerminal >= model.wacc + 0.02 - 1e-9;
  const evToIcMet = validModel && (model.evToIc ?? 0) >= 1.35 - 1e-9;

  const isSolved = validModel && positiveEva && moatSpreadMet && evToIcMet;

  return {
    isSolved,
    model,
    checklist: [
      {
        label: '打造正护城河利差：一阶段 ROIC ≥ WACC + 3%（且稳态 ROIC ≥ WACC + 2%）',
        met: moatSpreadMet,
      },
      {
        label: '累计折现经济利润 EVA 总现值 > $0（告别“越扩张越亏钱”）',
        met: positiveEva,
      },
      {
        label: '企业价值倍数达到 EV / IC₀ ≥ 1.35x（每 $1 投入资本创造 ≥ $1.35 市值）',
        met: evToIcMet,
      },
    ],
    progressLabel: validModel
      ? `EV / IC₀：${(model.evToIc ?? 0).toFixed(2)}x（目标 ≥ 1.35x） · 总 EVA 现值：${(model.totalPvEva ?? 0) >= 0 ? '+' : ''}$${(model.totalPvEva ?? 0).toFixed(0)}`
      : `参数边界警告：${model.reason}`,
  };
}
