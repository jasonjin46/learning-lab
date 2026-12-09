/**
 * Module 1: Money Creation in the Modern Economy vs. Limited-Reserves Textbook Multiplier
 *
 * Epistemic grounding:
 * - [会计/数学恒等式与央行硬机制] Double-entry bank T-account loan creation, reflux repayment,
 *   interbank reserve settlement, and non-bank QE asset swap:
 *   Bank of England QB 2014 Q1 (`[Doc01-BoE-Creation, p.1-12]`, `[Doc02-BoE-Intro, p.1-8]`).
 * - [会计/数学恒等式与央行硬机制] Limited-reserves textbook money multiplier `m = (1+c)/(rr+e+c)`:
 *   OpenStax Principles of Macroeconomics 3e (`[Doc03-OpenStax-Macro3e, p.361-366, 589-590]`),
 *   explicitly bounded against zero-reserve ample-reserves singularity (`[Doc04-Fed-Explained, p.39, 43]`).
 */

export interface BankBalanceSheet {
  /** Central bank reserves (asset; settlement balance at the central bank). */
  reserves: number;
  /** Customer loans & mortgages (asset). */
  loans: number;
  /** Government & other securities held by the bank (asset). */
  bonds: number;
  /** Customer deposits (liability; counts inside broad money). */
  deposits: number;
  /** Long-term debt, wholesale bonds, etc. (liability; outside broad money). */
  nonDepositLiab: number;
  /** Shareholders' equity / net worth (residual capital). */
  equity: number;
}

export interface InitialBankBalanceSheet {
  reserves: number;
  loans: number;
  bonds?: number;
  deposits: number;
  nonDepositLiab?: number;
  equity: number;
}

export interface BankLoanSimulationOptions {
  /**
   * When true, models BoE 2014 "collective expansion / risk illusion" (`[Doc01, p.6-7]`):
   * all banks expand lending in lockstep, so interbank reserve outflows are offset by
   * matching reserve inflows from peer banks, disabling the single-bank liquidity brake.
   */
  collectiveExpansion?: boolean;
  /**
   * Optional central bank QE bond purchase from the non-bank private sector (e.g. pension fund)
   * settled via this commercial bank (`[Doc01, p.10-12]`):
   * bank reserves += Q, deposits += Q, equity += 0, broad money += Q.
   */
  qeNonBankPurchase?: number;
}

export type BankStepId =
  | 'initial'
  | 'loan-origination'
  | 'reflux-repayment'
  | 'interbank-transfer'
  | 'qe-nonbank-purchase';

export interface BankStepSnapshot {
  id: BankStepId;
  label: string;
  balanceSheet: BankBalanceSheet;
  totalAssets: number;
  totalLiabilitiesAndEquity: number;
  isBalanced: boolean;
  /** Cumulative economy-wide broad money change up to this step. */
  broadMoneyDeltaCumulative: number;
  note: string;
}

export interface BankLoanSimulationResult {
  initial: BankBalanceSheet;
  final: BankBalanceSheet;
  steps: BankStepSnapshot[];
  totalAssets: number;
  totalLiabilitiesAndEquity: number;
  /** True iff Assets === Liabilities + Equity holds (within 1e-9) at every single step. */
  isBalanced: boolean;
  /** Net change in economy-wide broad money (L - reflux + QE; interbank transfer relocates but does not destroy broad money). */
  broadMoneyDelta: number;
  /** Net change in deposits on THIS bank's balance sheet. */
  bankDepositDelta: number;
  /** Net change in bank equity (strictly 0 across loan creation, reflux, transfer, and QE swap). */
  equityDelta: number;
  refluxDestroyed: number;
  interbankOutflow: number;
  interbankInflow: number;
  netReserveDrain: number;
  qeCreated: number;
  reserveRatioBefore: number;
  reserveRatioAfter: number;
  /** True when originating bank's reserves fall below zero after interbank settlement drain. */
  liquidityDrainWarning: boolean;
  /** Positive reserve deficit if reserves went negative; 0 otherwise. */
  reserveShortfall: number;
  liquidityStatus: 'healthy' | 'tight' | 'deficit';
  /** True when collective expansion neutralized an otherwise positive interbank outflow. */
  collectiveBrakeFailed: boolean;
}

export interface QeThreeSectorResult {
  qeAmount: number;
  bankBefore: BankBalanceSheet;
  bankAfter: BankBalanceSheet;
  centralBankDelta: {
    bonds: number;
    reservesIssued: number;
    equity: number;
  };
  nonBankDelta: {
    bonds: number;
    bankDeposits: number;
    netWorth: number;
  };
  bankDelta: {
    reserves: number;
    deposits: number;
    equity: number;
  };
  broadMoneyDelta: number;
  baseMoneyDelta: number;
  isBalanced: boolean;
}

export interface MultiplierRoundRow {
  round: number;
  depositAdded: number;
  currencyHeld: number;
  m1Added: number;
  requiredReserveHeld: number;
  voluntaryExcessReserveHeld: number;
  newLoanIssued: number;
  cumulativeDeposits: number;
  cumulativeCurrency: number;
  cumulativeM1: number;
  cumulativeNewLoans: number;
}

export interface TextbookMultiplierResult {
  regime: 'limited-reserves' | 'ample-reserves-unbounded';
  /** Money multiplier m = (1 + c) / (rr + e + c), or null when rr + e + c <= 0. */
  multiplier: number | null;
  /** Deposit-only multiplier 1 / (rr + e + c), or null when rr + e + c <= 0. */
  depositMultiplier: number | null;
  initialDeposit: number;
  requiredReserveRatio: number;
  excessReserveRatio: number;
  currencyDrainRatio: number;
  /** Required reserves set aside in Round 1. */
  requiredReserve: number;
  /** Lendable excess reserves (Round 1 new loan capacity when e = c = 0: D0 * (1 - rr)). */
  excessReserve: number;
  /** Analytical total new money created across infinite rounds: (m - 1) * initialDeposit. */
  newMoneyCreated: number | null;
  /** Analytical total M1 across infinite rounds: m * initialDeposit. */
  totalM1: number | null;
  /** Round-by-round cascading expansion table for visual bar charts. */
  rounds: MultiplierRoundRow[];
  /** Share of theoretical total M1 captured within the simulated number of rounds (0..1). */
  convergedFraction: number;
  warning: string | null;
}

const BALANCE_EPSILON = 1e-9;

function normalizeBalanceSheet(input: InitialBankBalanceSheet): BankBalanceSheet {
  const sheet: BankBalanceSheet = {
    reserves: input.reserves,
    loans: input.loans,
    bonds: input.bonds ?? 0,
    deposits: input.deposits,
    nonDepositLiab: input.nonDepositLiab ?? 0,
    equity: input.equity,
  };
  for (const [k, v] of Object.entries(sheet)) {
    if (!Number.isFinite(v)) {
      throw new Error(`Invalid balance sheet field "${k}": must be finite`);
    }
  }
  return sheet;
}

export function getBalanceSheetTotals(bs: BankBalanceSheet): {
  totalAssets: number;
  totalLiabilitiesAndEquity: number;
  isBalanced: boolean;
} {
  const totalAssets = bs.reserves + bs.loans + bs.bonds;
  const totalLiabilitiesAndEquity = bs.deposits + bs.nonDepositLiab + bs.equity;
  return {
    totalAssets,
    totalLiabilitiesAndEquity,
    isBalanced: Math.abs(totalAssets - totalLiabilitiesAndEquity) < BALANCE_EPSILON,
  };
}

function makeSnapshot(
  id: BankStepId,
  label: string,
  bs: BankBalanceSheet,
  broadMoneyDeltaCumulative: number,
  note: string,
): BankStepSnapshot {
  const copy: BankBalanceSheet = { ...bs };
  const totals = getBalanceSheetTotals(copy);
  return {
    id,
    label,
    balanceSheet: copy,
    totalAssets: totals.totalAssets,
    totalLiabilitiesAndEquity: totals.totalLiabilitiesAndEquity,
    isBalanced: totals.isBalanced,
    broadMoneyDeltaCumulative,
    note,
  };
}

/**
 * BoE 2014 double-entry T-account simulator for commercial bank money creation (`[Doc01, p.3-7, 10-12]`).
 *
 * Strictly enforces Assets === Liabilities + Equity at every step:
 * 1. Loan origination: loans += L, deposits += L, equity += 0, broad money += L.
 * 2. Reflux repayment: loans -= refluxRatio * L, deposits -= refluxRatio * L, broad money -= reflux.
 * 3. Interbank settlement: reserves -= drain, deposits -= drain (unless collectiveExpansion offsets outflows).
 * 4. Optional QE non-bank bond purchase: reserves += Q, deposits += Q, equity += 0, broad money += Q.
 */
export function simulateBankLoanCreation(
  initialBalanceSheet: InitialBankBalanceSheet,
  loanAmount: number,
  interbankTransferRatio = 0,
  refluxRatio = 0,
  options: BankLoanSimulationOptions = {},
): BankLoanSimulationResult {
  if (!Number.isFinite(loanAmount) || loanAmount < 0) {
    throw new Error('loanAmount must be a finite number >= 0');
  }
  if (!Number.isFinite(interbankTransferRatio) || interbankTransferRatio < 0 || interbankTransferRatio > 1) {
    throw new Error('interbankTransferRatio must be within [0, 1]');
  }
  if (!Number.isFinite(refluxRatio) || refluxRatio < 0 || refluxRatio > 1) {
    throw new Error('refluxRatio must be within [0, 1]');
  }
  const qeAmount = options.qeNonBankPurchase ?? 0;
  if (!Number.isFinite(qeAmount) || qeAmount < 0) {
    throw new Error('qeNonBankPurchase must be a finite number >= 0');
  }
  const collectiveExpansion = options.collectiveExpansion ?? false;

  const initial = normalizeBalanceSheet(initialBalanceSheet);
  const current: BankBalanceSheet = { ...initial };
  let cumulativeBroadMoney = 0;

  const steps: BankStepSnapshot[] = [
    makeSnapshot('initial', 'Initial Balance Sheet', current, cumulativeBroadMoney, 'Starting T-account before credit or QE operations.'),
  ];

  // Step 1: Loan origination ("fountain pen money": lending creates deposits simultaneously)
  if (loanAmount > 0) {
    current.loans += loanAmount;
    current.deposits += loanAmount;
    cumulativeBroadMoney += loanAmount;
    steps.push(
      makeSnapshot(
        'loan-origination',
        'Loan Origination (Fountain Pen Money)',
        current,
        cumulativeBroadMoney,
        `Bank originates +${loanAmount.toFixed(2)} loan and credits +${loanAmount.toFixed(2)} new deposit simultaneously; equity unchanged.`,
      ),
    );
  }

  // Step 2: Reflux theory — recipients use deposits to repay existing bank loans (destroys broad money)
  const refluxDestroyed = loanAmount * refluxRatio;
  if (refluxDestroyed > 0) {
    current.loans -= refluxDestroyed;
    current.deposits -= refluxDestroyed;
    cumulativeBroadMoney -= refluxDestroyed;
    steps.push(
      makeSnapshot(
        'reflux-repayment',
        'Loan Repayment (Reflux Money Destruction)',
        current,
        cumulativeBroadMoney,
        `Recipients pay down ${refluxDestroyed.toFixed(2)} of existing loans, extinguishing equal loans and deposits.`,
      ),
    );
  }

  // Step 3: Interbank settlement transfer — drains reserves at originating bank unless all banks expand together.
  // Applied to surviving newly created deposits (loanAmount - refluxDestroyed) so destroyed deposits cannot be double-counted.
  const survivingNewDeposits = Math.max(0, loanAmount - refluxDestroyed);
  const interbankOutflow = survivingNewDeposits * interbankTransferRatio;
  const interbankInflow = collectiveExpansion ? interbankOutflow : 0;
  const netReserveDrain = interbankOutflow - interbankInflow;
  if (interbankOutflow > 0) {
    current.reserves -= netReserveDrain;
    current.deposits -= netReserveDrain;
    steps.push(
      makeSnapshot(
        'interbank-transfer',
        collectiveExpansion
          ? 'Interbank Settlement (Collective Expansion Offset)'
          : 'Interbank Settlement (Single-Bank Reserve Drain)',
        current,
        cumulativeBroadMoney,
        collectiveExpansion
          ? `Peer banks expand in lockstep: ${interbankOutflow.toFixed(2)} outflow is offset by ${interbankInflow.toFixed(2)} inflow (single-bank reserve brake fails).`
          : `Borrower spends to customers at other banks: ${netReserveDrain.toFixed(2)} reserves and deposits drain to peer banks; economy-wide broad money is unchanged.`,
      ),
    );
  }

  // Step 4: Optional QE purchase of government bonds from non-bank sector (pension fund)
  if (qeAmount > 0) {
    current.reserves += qeAmount;
    current.deposits += qeAmount;
    cumulativeBroadMoney += qeAmount;
    steps.push(
      makeSnapshot(
        'qe-nonbank-purchase',
        'QE Non-Bank Bond Purchase (Clearing Intermediary)',
        current,
        cumulativeBroadMoney,
        `Central bank buys ${qeAmount.toFixed(2)} bonds from non-banks: bank gains +${qeAmount.toFixed(2)} reserves AND +${qeAmount.toFixed(2)} deposit liability (zero free profit; equity unchanged).`,
      ),
    );
  }

  const finalTotals = getBalanceSheetTotals(current);
  const allStepsBalanced = steps.every((s) => s.isBalanced);
  const reserveRatioBefore = initial.deposits > 0 ? initial.reserves / initial.deposits : 0;
  const reserveRatioAfter = current.deposits > 0 ? current.reserves / current.deposits : 0;
  const liquidityDrainWarning = current.reserves < 0;
  const reserveShortfall = Math.max(0, -current.reserves);
  const liquidityStatus: 'healthy' | 'tight' | 'deficit' = liquidityDrainWarning
    ? 'deficit'
    : reserveRatioAfter < 0.05
      ? 'tight'
      : 'healthy';

  return {
    initial,
    final: { ...current },
    steps,
    totalAssets: finalTotals.totalAssets,
    totalLiabilitiesAndEquity: finalTotals.totalLiabilitiesAndEquity,
    isBalanced: allStepsBalanced,
    broadMoneyDelta: cumulativeBroadMoney,
    bankDepositDelta: current.deposits - initial.deposits,
    equityDelta: current.equity - initial.equity,
    refluxDestroyed,
    interbankOutflow,
    interbankInflow,
    netReserveDrain,
    qeCreated: qeAmount,
    reserveRatioBefore,
    reserveRatioAfter,
    liquidityDrainWarning,
    reserveShortfall,
    liquidityStatus,
    collectiveBrakeFailed: collectiveExpansion && interbankOutflow > 0,
  };
}

/**
 * Three-sector QE balance sheet swap (`[Doc01-BoE-Creation, p.10-12 Fig. 3]`):
 * Central bank buys `qeAmount` of long-term bonds from non-bank institutions (e.g. pension funds),
 * settling through commercial banks. Demonstrates why QE creates broad money directly for non-banks
 * without handing commercial banks "free money" (`bankDelta.equity === 0`).
 */
export function simulateQeNonBankPurchase(
  initialBalanceSheet: InitialBankBalanceSheet,
  qeAmount: number,
): QeThreeSectorResult {
  if (!Number.isFinite(qeAmount) || qeAmount < 0) {
    throw new Error('qeAmount must be a finite number >= 0');
  }
  const bankBefore = normalizeBalanceSheet(initialBalanceSheet);
  const bankAfter: BankBalanceSheet = {
    ...bankBefore,
    reserves: bankBefore.reserves + qeAmount,
    deposits: bankBefore.deposits + qeAmount,
  };
  const beforeTotals = getBalanceSheetTotals(bankBefore);
  const afterTotals = getBalanceSheetTotals(bankAfter);

  return {
    qeAmount,
    bankBefore,
    bankAfter,
    centralBankDelta: {
      bonds: qeAmount,
      reservesIssued: qeAmount,
      equity: 0,
    },
    nonBankDelta: {
      bonds: -qeAmount,
      bankDeposits: qeAmount,
      netWorth: 0,
    },
    bankDelta: {
      reserves: qeAmount,
      deposits: qeAmount,
      equity: 0,
    },
    broadMoneyDelta: qeAmount,
    baseMoneyDelta: qeAmount,
    isBalanced: beforeTotals.isBalanced && afterTotals.isBalanced,
  };
}

/**
 * Limited-reserves textbook money multiplier (`[Doc03-OpenStax-Macro3e, p.363-366, 589-590]`):
 *   m = (1 + c) / (rr + e + c)
 *
 * Includes a strict zero-reserve singularity guard for modern ample-reserves regimes
 * (e.g. U.S. 0% reserve requirement since March 2020 `[Doc04, p.39]`): when `rr + e + c <= 0`,
 * returns `{ regime: 'ample-reserves-unbounded', multiplier: null }` and NEVER emits `Infinity`/`NaN`.
 */
export function computeTextbookMultiplier(
  initialDeposit: number,
  rr: number,
  excessReserveRatio = 0,
  currencyDrainRatio = 0,
  rounds = 20,
): TextbookMultiplierResult {
  if (!Number.isFinite(initialDeposit) || initialDeposit < 0) {
    throw new Error('initialDeposit must be a finite number >= 0');
  }
  if (!Number.isFinite(rr) || rr < 0 || rr > 1) {
    throw new Error('rr (required reserve ratio) must be within [0, 1]');
  }
  if (!Number.isFinite(excessReserveRatio) || excessReserveRatio < 0 || excessReserveRatio > 1) {
    throw new Error('excessReserveRatio must be within [0, 1]');
  }
  if (rr + excessReserveRatio > 1 + 1e-12) {
    throw new Error('rr + excessReserveRatio cannot exceed 1');
  }
  if (!Number.isFinite(currencyDrainRatio) || currencyDrainRatio < 0) {
    throw new Error('currencyDrainRatio must be a finite number >= 0');
  }
  const safeRounds = Math.max(1, Math.min(200, Math.floor(rounds)));

  const denom = rr + excessReserveRatio + currencyDrainRatio;
  if (denom <= 1e-12) {
    return {
      regime: 'ample-reserves-unbounded',
      multiplier: null,
      depositMultiplier: null,
      initialDeposit,
      requiredReserveRatio: rr,
      excessReserveRatio,
      currencyDrainRatio,
      requiredReserve: 0,
      excessReserve: initialDeposit,
      newMoneyCreated: null,
      totalM1: null,
      rounds: [],
      convergedFraction: 0,
      warning:
        'Denominator (rr + e + c) is zero: under modern zero-reserve ample-reserves regimes, the mechanical 1/rr multiplier is undefined and lending is instead constrained by profitability, capital/liquidity rules, reflux, and central bank policy rates.',
    };
  }

  const multiplier = (1 + currencyDrainRatio) / denom;
  const depositMultiplier = 1 / denom;
  const totalM1 = multiplier * initialDeposit;
  const newMoneyCreated = totalM1 - initialDeposit;

  const lendableShare = Math.max(0, 1 - rr - excessReserveRatio);
  const depositShare = 1 / (1 + currencyDrainRatio);
  const currencyShare = currencyDrainRatio / (1 + currencyDrainRatio);

  const roundRows: MultiplierRoundRow[] = [];
  let cumulativeDeposits = 0;
  let cumulativeCurrency = 0;
  let cumulativeM1 = 0;
  let cumulativeNewLoans = 0;
  let inflow = initialDeposit;

  for (let r = 1; r <= safeRounds; r++) {
    const depositAdded = inflow * depositShare;
    const currencyHeld = inflow * currencyShare;
    const m1Added = depositAdded + currencyHeld;
    const requiredReserveHeld = depositAdded * rr;
    const voluntaryExcessReserveHeld = depositAdded * excessReserveRatio;
    const newLoanIssued = depositAdded * lendableShare;

    cumulativeDeposits += depositAdded;
    cumulativeCurrency += currencyHeld;
    cumulativeM1 += m1Added;
    cumulativeNewLoans += newLoanIssued;

    roundRows.push({
      round: r,
      depositAdded,
      currencyHeld,
      m1Added,
      requiredReserveHeld,
      voluntaryExcessReserveHeld,
      newLoanIssued,
      cumulativeDeposits,
      cumulativeCurrency,
      cumulativeM1,
      cumulativeNewLoans,
    });

    inflow = newLoanIssued;
  }

  const firstRound = roundRows[0];
  const convergedFraction = totalM1 > 0 ? Math.min(1, cumulativeM1 / totalM1) : 1;

  return {
    regime: 'limited-reserves',
    multiplier,
    depositMultiplier,
    initialDeposit,
    requiredReserveRatio: rr,
    excessReserveRatio,
    currencyDrainRatio,
    requiredReserve: firstRound ? firstRound.requiredReserveHeld : 0,
    excessReserve: firstRound ? firstRound.newLoanIssued : 0,
    newMoneyCreated,
    totalM1,
    rounds: roundRows,
    convergedFraction,
    warning: null,
  };
}
