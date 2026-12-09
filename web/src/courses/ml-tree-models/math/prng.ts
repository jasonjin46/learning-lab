/**
 * Deterministic PRNG, numerical stability helpers, and linear solver
 * for the `ml-tree-models` pure TypeScript math engine.
 */

export interface SeededRng {
  /** Uniform float in [0, 1) */
  next: () => number;
  /** Standard normal N(0, 1) via Box-Muller transform */
  normal: () => number;
  /** Uniform integer in [0, maxExclusive) */
  int: (maxExclusive: number) => number;
  /** Fisher-Yates shuffle returning a new array */
  shuffle: <T>(items: readonly T[]) => T[];
  /** Sample k distinct integers from [0, n) without replacement */
  sampleWithoutReplacement: (n: number, k: number) => number[];
}

export function createRng(seed: number): SeededRng {
  let state = seed >>> 0;
  let spareNormal: number | null = null;

  const next = (): number => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  const normal = (): number => {
    if (spareNormal !== null) {
      const val = spareNormal;
      spareNormal = null;
      return val;
    }
    const u1 = Math.max(next(), 1e-15);
    const u2 = next();
    const r = Math.sqrt(-2 * Math.log(u1));
    const theta = 2 * Math.PI * u2;
    spareNormal = r * Math.sin(theta);
    return r * Math.cos(theta);
  };

  const int = (maxExclusive: number): number => {
    if (maxExclusive <= 0) return 0;
    return Math.floor(next() * maxExclusive);
  };

  const shuffle = <T,>(items: readonly T[]): T[] => {
    const arr = items.slice();
    for (let i = arr.length - 1; i > 0; i--) {
      const j = int(i + 1);
      const tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  };

  const sampleWithoutReplacement = (n: number, k: number): number[] => {
    const count = Math.max(0, Math.min(n, Math.floor(k)));
    const pool = Array.from({ length: n }, (_, i) => i);
    for (let i = 0; i < count; i++) {
      const j = i + int(n - i);
      const tmp = pool[i];
      pool[i] = pool[j];
      pool[j] = tmp;
    }
    return pool.slice(0, count);
  };

  return { next, normal, int, shuffle, sampleWithoutReplacement };
}

/** Numerically stable logistic sigmoid avoiding exp overflow */
export function sigmoid(z: number): number {
  if (!Number.isFinite(z)) return z > 0 ? 1 : 0;
  if (z >= 0) {
    const ez = Math.exp(-z);
    return 1 / (1 + ez);
  }
  const ez = Math.exp(z);
  return ez / (1 + ez);
}

/** Clip probability strictly inside [eps, 1 - eps] before log */
export function clipProb(p: number, eps = 1e-15): number {
  if (!Number.isFinite(p)) return 0.5;
  return Math.max(eps, Math.min(1 - eps, p));
}

export function mean(values: readonly number[]): number {
  if (values.length === 0) return 0;
  let sum = 0;
  for (let i = 0; i < values.length; i++) sum += values[i];
  return sum / values.length;
}

export function variance(values: readonly number[], ddof = 0): number {
  if (values.length <= ddof) return 0;
  const m = mean(values);
  let sumSq = 0;
  for (let i = 0; i < values.length; i++) {
    const d = values[i] - m;
    sumSq += d * d;
  }
  return sumSq / (values.length - ddof);
}

export function quantile(values: readonly number[], q: number): number {
  if (values.length === 0) return 0;
  const sorted = values.slice().sort((a, b) => a - b);
  const clampedQ = Math.max(0, Math.min(1, q));
  const pos = clampedQ * (sorted.length - 1);
  const lo = Math.floor(pos);
  const hi = Math.ceil(pos);
  if (lo === hi) return sorted[lo];
  const frac = pos - lo;
  return sorted[lo] * (1 - frac) + sorted[hi] * frac;
}

export function median(values: readonly number[]): number {
  return quantile(values, 0.5);
}

/**
 * Solve linear system A * x = b using Gaussian elimination with partial pivoting.
 * Automatically adds micro-ridge stabilization if a pivot is near-singular.
 */
export function solveLinearSystem(
  A: readonly (readonly number[])[],
  b: readonly number[],
  ridgeFallback = 1e-10,
): number[] {
  const n = b.length;
  if (n === 0) return [];

  const attemptSolve = (diagBump: number): number[] | null => {
    const M: number[][] = Array.from({ length: n }, (_, i) => {
      const row = A[i].slice();
      row[i] += diagBump;
      row.push(b[i]);
      return row;
    });

    for (let col = 0; col < n; col++) {
      let pivotRow = col;
      let maxAbs = Math.abs(M[col][col]);
      for (let r = col + 1; r < n; r++) {
        const v = Math.abs(M[r][col]);
        if (v > maxAbs) {
          maxAbs = v;
          pivotRow = r;
        }
      }
      if (maxAbs < 1e-13 || !Number.isFinite(maxAbs)) {
        return null;
      }
      if (pivotRow !== col) {
        const tmp = M[col];
        M[col] = M[pivotRow];
        M[pivotRow] = tmp;
      }
      const pivot = M[col][col];
      for (let r = col + 1; r < n; r++) {
        const factor = M[r][col] / pivot;
        if (factor === 0) continue;
        M[r][col] = 0;
        for (let c = col + 1; c <= n; c++) {
          M[r][c] -= factor * M[col][c];
        }
      }
    }

    const x = new Array<number>(n).fill(0);
    for (let i = n - 1; i >= 0; i--) {
      let sum = M[i][n];
      for (let j = i + 1; j < n; j++) {
        sum -= M[i][j] * x[j];
      }
      const val = sum / M[i][i];
      if (!Number.isFinite(val)) return null;
      x[i] = val;
    }
    return x;
  };

  const exact = attemptSolve(0);
  if (exact) return exact;

  for (const bump of [ridgeFallback, 1e-8, 1e-6, 1e-4, 1e-2]) {
    const reg = attemptSolve(bump);
    if (reg) return reg;
  }
  return new Array<number>(n).fill(0);
}
