/**
 * Lesson 09 Math Engine: ReAct Loop, Tool-Calling ACI & Guarded Agent State Machine.
 *
 * Implements a deterministic step-by-step ReAct trajectory engine:
 *   Thought -> Action -> Observation -> Error/Retry -> Finish / CircuitBreak
 *
 * Models real failure modes documented in Yao et al. (2023) & Anthropic Building Effective Agents (2024):
 *  - Unguarded greedy loop on ambiguous observation ("Nothing happens." -> infinite repeat!)
 *  - Relative-path / JSON-escaping ACI failure causing tool schema errors
 *  - Unbounded maxSteps burning budget (Yao et al. Fn.3: <0.84% succeed after 7 steps on HotpotQA)
 *  - Bounded state machine recovery via: schema validator + absolute-path ACI + repeat breaker + maxSteps <= 7 + structured error feedback.
 */

import type { ChallengeCheckItem } from '../../../shell/types';

export type StepStatus = 'ok' | 'schema-error' | 'ambiguous-noop' | 'circuit-break' | 'finished';

export interface ReactTraceStep {
  step: number;
  thought: string;
  action: string;
  observation: string;
  status: StepStatus;
  tokensUsed: number;
}

export interface ReactMachineConfig {
  /** Maximum step budget before circuit breaker terminates execution */
  maxSteps: number;
  /** Whether tool arguments pass strict JSON/type schema validation before execution */
  enableSchemaValidator: boolean;
  /** Whether consecutive identical failed actions trigger a repeat-loop breaker & strategy shift */
  enableRepeatBreaker: boolean;
  /** Anthropic ACI Poka-yoke: enforce absolute file paths & clean error hints instead of ambiguous "Nothing happens." */
  usePokaYokeAci: boolean;
  /** Decoding mode: greedy (deterministic loop risk without breaker) vs adaptive */
  retryWithReflection: boolean;
}

export interface ReactSimulationResult {
  config: ReactMachineConfig;
  steps: ReactTraceStep[];
  totalSteps: number;
  totalTokens: number;
  outcome: 'success' | 'infinite-loop-timeout' | 'schema-crash' | 'fallback-abort';
  repeatedActionCount: number;
  schemaErrorCount: number;
  loopDetected: boolean;
  wastedBudgetPct: number;
}

export const YAO_2023_BENCHMARKS = {
  hotpotCotHallucinationSharePct: 56,
  hotpotReactHallucinationSharePct: 0,
  alfworldReactSuccessPct: 71,
  alfworldButlerSuccessPct: 37,
  hotpotSuccessAfter7StepsPct: 0.84,
  feverSuccessAfter5StepsPct: 1.33,
} as const;

/**
 * Deterministically executes the ReAct state machine on a representative task:
 *   "修复 /repo/src/billing/tax.ts 中的税率舍入 Bug 并通过单元测试"
 *
 * Without guardrails:
 *  - Step 1 calls `edit_file(path="tax.ts", diff="...")` -> relative path & unescaped diff fail!
 *  - Without Poka-Yoke ACI, tool returns `"Nothing happens."`
 *  - Without repeat breaker & reflection, the greedy agent loops forever repeating `edit_file(path="tax.ts")` until hard timeout!
 * With guardrails:
 *  - Schema validator + Poka-Yoke ACI catches relative path / bad diff immediately with actionable hint
 *  - Repeat breaker / reflection pivots to `read_file("/repo/src/billing/tax.ts")` -> `write_clean_patch` -> `run_tests` -> `Finish` in 4 steps!
 */
export function runReactStateMachine(config: ReactMachineConfig): ReactSimulationResult {
  const maxSteps = Math.max(2, Math.min(20, Math.round(config.maxSteps)));
  const steps: ReactTraceStep[] = [];
  let totalTokens = 0;
  let repeatedActionCount = 0;
  let schemaErrorCount = 0;
  let loopDetected = false;
  let lastAction = '';
  let consecutiveRepeats = 0;

  let hasReadAbsoluteFile = false;
  let hasPatchedCleanly = false;
  let hasVerifiedTests = false;
  let outcome: ReactSimulationResult['outcome'] = 'fallback-abort';

  for (let s = 1; s <= maxSteps; s += 1) {
    let thought = '';
    let action = '';
    let observation = '';
    let status: StepStatus = 'ok';
    let stepTokens = 260;

    if (!hasReadAbsoluteFile) {
      if (s === 1 && !config.usePokaYokeAci) {
        // Initial naive attempt with relative path & fragile diff format
        thought = '我直接用相对路径和 diff 补丁修改 tax.ts 的第 42 行。';
        action = 'edit_file(path="tax.ts", diff="@@ -42 +42 @@")';
        if (config.enableSchemaValidator) {
          schemaErrorCount += 1;
          status = 'schema-error';
          observation =
            'SchemaError: path 必须是绝对路径 (/repo/...) 且禁止手算行号 diff。请先 read_file。';
        } else {
          status = 'ambiguous-noop';
          observation = 'Nothing happens.';
        }
      } else if (
        lastAction === 'edit_file(path="tax.ts", diff="@@ -42 +42 @@")' &&
        !config.retryWithReflection
      ) {
        // Without reflection, greedy policy attempts the same failing action again;
        // if repeatBreaker is enabled it will trip right after recording this repeat!
        thought = '刚才工具没生效，我再发一次完全相同的 edit_file 调用试试。';
        action = 'edit_file(path="tax.ts", diff="@@ -42 +42 @@")';
        status = 'ambiguous-noop';
        observation = 'Nothing happens.';
        loopDetected = true;
      } else {
        // Guarded or Poka-Yoke ACI path: read the exact file first
        thought = config.usePokaYokeAci
          ? '工具要求绝对路径，先读取 /repo/src/billing/tax.ts 确认上下文。'
          : '检测到上次调用失败/重复，停止盲改，改为先读取完整文件路径。';
        action = 'read_file(path="/repo/src/billing/tax.ts")';
        observation = '第 42 行发现 `Math.floor(tax * 100)` 截断误差，应为 `Math.round`。';
        hasReadAbsoluteFile = true;
        stepTokens = 310;
      }
    } else if (!hasPatchedCleanly) {
      thought = '已定位第 42 行精度截断问题，写入完整函数替换补丁。';
      action = 'replace_symbol(path="/repo/src/billing/tax.ts", symbol="calcTax")';
      if (!config.usePokaYokeAci && !config.enableSchemaValidator && s === 2) {
        schemaErrorCount += 1;
        status = 'schema-error';
        observation = 'JSONParseError: 转义双引号失败，工具调用中断。';
      } else {
        observation = '文件 /repo/src/billing/tax.ts 已更新，语法检查通过。';
        hasPatchedCleanly = true;
        stepTokens = 340;
      }
    } else if (!hasVerifiedTests) {
      thought = '补丁写入完成，运行单元测试验证税率计算与边界用例。';
      action = 'run_tests(target="/repo/src/billing/tax.test.ts")';
      observation = '14/14 tests passed (0 failed).';
      hasVerifiedTests = true;
      stepTokens = 280;
    } else {
      thought = '所有测试全部通过，任务完成，输出最终结论。';
      action = 'Finish(answer="已修复 tax.ts 四舍五入误差，14/14 测试通过")';
      observation = 'Execution completed cleanly.';
      status = 'finished';
      stepTokens = 190;
    }

    if (action === lastAction) {
      consecutiveRepeats += 1;
      repeatedActionCount += 1;
      if (consecutiveRepeats >= 2) {
        loopDetected = true;
      }
    } else {
      consecutiveRepeats = 0;
    }
    lastAction = action;
    totalTokens += stepTokens;

    steps.push({
      step: s,
      thought,
      action,
      observation,
      status,
      tokensUsed: stepTokens,
    });

    // If repeat breaker catches 2+ repeated failures and no reflection was allowed, gracefully circuit-break
    if (config.enableRepeatBreaker && consecutiveRepeats >= 1 && !config.retryWithReflection) {
      steps.push({
        step: s + 1,
        thought: '触发重复动作熔断器：同一无效调用重复发生，安全中止并移交人工检查。',
        action: 'CircuitBreak(reason="repeated_noop_action")',
        observation: 'Safe termination: prevented infinite token drain.',
        status: 'circuit-break',
        tokensUsed: 90,
      });
      totalTokens += 90;
      outcome = 'fallback-abort';
      break;
    }

    if (status === 'finished') {
      outcome = 'success';
      break;
    }

    if (s === maxSteps) {
      outcome = loopDetected
        ? 'infinite-loop-timeout'
        : schemaErrorCount > 0
          ? 'schema-crash'
          : 'fallback-abort';
    }
  }

  const wastedSteps = steps.filter(
    (st) => st.status === 'ambiguous-noop' || st.status === 'schema-error' || st.status === 'circuit-break',
  ).length;
  const wastedBudgetPct = steps.length > 0 ? (wastedSteps / steps.length) * 100 : 0;

  return {
    config: { ...config, maxSteps },
    steps,
    totalSteps: steps.length,
    totalTokens,
    outcome,
    repeatedActionCount,
    schemaErrorCount,
    loopDetected,
    wastedBudgetPct,
  };
}

// ===== L09 Guided Discovery Challenge =====

export type L09ReactInput = ReactMachineConfig;

/**
 * Default dilemma:
 *  - High maxSteps (15), NO schema validator, NO repeat breaker, NO Poka-yoke ACI, NO reflection
 *  - Agent gets stuck repeating `edit_file(path="tax.ts")` into `"Nothing happens."` 15 times -> infinite loop timeout!
 */
export const DEFAULT_L09_DILEMMA: L09ReactInput = {
  maxSteps: 15,
  enableSchemaValidator: false,
  enableRepeatBreaker: false,
  usePokaYokeAci: false,
  retryWithReflection: false,
};

export interface L09Evaluation {
  result: ReactSimulationResult;
  isSolved: boolean;
  checklist: ChallengeCheckItem[];
  progressLabel: string;
}

/**
 * L09 Challenge Goal:
 * Turn the runaway unguarded agent into a safe, fast, bounded ReAct state machine:
 *  1. Bound `maxSteps <= 7` (aligned with Yao et al. Fn.3 empirical 7-step cutoff)
 *  2. Enable Schema Validator + Repeat Breaker + Poka-Yoke ACI
 *  3. Succeed cleanly (`outcome === 'success'`) with 0 repeated loops and `totalSteps <= 5`
 */
export function evaluateL09ReactChallenge(input: L09ReactInput): L09Evaluation {
  const result = runReactStateMachine(input);

  const boundedSteps = input.maxSteps >= 4 && input.maxSteps <= 7;
  const allGuardrailsOn =
    input.enableSchemaValidator && input.enableRepeatBreaker && input.usePokaYokeAci;
  const cleanSuccess =
    result.outcome === 'success' && !result.loopDetected && result.repeatedActionCount === 0;
  const efficient = result.totalSteps <= 5 && result.schemaErrorCount === 0;

  const checklist: ChallengeCheckItem[] = [
    {
      label: `设置合理步数熔断上限 4 ≤ maxSteps ≤ 7（当前 ${input.maxSteps} 步）`,
      met: boundedSteps,
    },
    {
      label: '同时开启三大护栏：Schema 校验 + 重复动作熔断 + Poka-yoke 防呆工具接口',
      met: allGuardrailsOn,
    },
    {
      label: `零死循环成功通关（当前结果：${result.outcome}，重复错误 ${result.repeatedActionCount} 次）`,
      met: cleanSuccess,
    },
    {
      label: `一次通过无报错（总步数 ≤ 5 且 Schema 报错 = 0，当前 ${result.totalSteps} 步 / ${result.schemaErrorCount} 报错）`,
      met: efficient,
    },
  ];

  const isSolved = checklist.every((c) => c.met);
  const progressLabel = `结果：${result.outcome} ｜ ${result.totalSteps} 步 / ${result.totalTokens} tokens`;

  return {
    result,
    isSolved,
    checklist,
    progressLabel,
  };
}
