// Deterministic Verification Lab: Five Hard No-Go Walls Into {3, 4, 3, 4} and Constructive Escapes.
// Standalone TypeScript verification suite (zero relative imports, zero PRNGs, zero wall-clock output,
// zero silent clamps, exact integer/rational/BigInt arithmetic with dual-method cross-checks and
// paired negative controls for every wall).

// ============================================================================
// 0. Single-Source Conventions, Exact Arithmetic Helpers & Guards
// ============================================================================

type Vec4 = readonly [number, number, number, number]
type Vec5 = readonly [number, number, number, number, number]
type Vec6Int = readonly [number, number, number, number, number, number]

// Single-source metric signatures:
//   R^{4,1}: <x, y>_{4,1} = x0 y0 + x1 y1 + x2 y2 + x3 y3 - x4 y4
//   R^{5,1}: <x, y>_{5,1} = x0 y0 + x1 y1 + x2 y2 + x3 y3 + x4 y4 - x5 y5
const METRIC_41_DIAG: readonly [number, number, number, number, number] = [1, 1, 1, 1, -1]
const METRIC_51_DIAG: readonly [number, number, number, number, number, number] = [1, 1, 1, 1, 1, -1]

// Floating-point comparison tolerance used ONLY for secondary dual-method numerical cross-checks
// (log-scale growth inequality, Jacobi eigensolver SVD cross-check, von Neumann entropy).
const FLOAT_CROSSCHECK_TOL = 1e-12
const JACOBI_SWEEP_LIMIT = 200
const JACOBI_OFFDIAG_TOL = 1e-15

function assert(condition: boolean, message: string): asserts condition {
  if (!condition) {
    throw new Error(`ASSERTION FAILED: ${message}`)
  }
}

function assertFinite(value: number, label: string): void {
  if (!Number.isFinite(value)) {
    throw new Error(`NON_FINITE: ${label} evaluated to ${String(value)}`)
  }
}

function at<T>(list: readonly T[], index: number, label: string): T {
  const value = list[index]
  if (value === undefined) {
    throw new Error(`OUT_OF_RANGE: ${label}[${index}] (length ${list.length})`)
  }
  return value
}

// Exact arbitrary-precision rational arithmetic over Q = BigInt / BigInt (d > 0, gcd(|n|, d) = 1).
interface Rational {
  readonly n: bigint
  readonly d: bigint
}

function bigintAbs(x: bigint): bigint {
  return x < 0n ? -x : x
}

function bigintGcd(a: bigint, b: bigint): bigint {
  let x = bigintAbs(a)
  let y = bigintAbs(b)
  while (y !== 0n) {
    const r = x % y
    x = y
    y = r
  }
  return x
}

function rat(numerator: bigint | number, denominator: bigint | number = 1n): Rational {
  const nRaw = typeof numerator === 'bigint' ? numerator : BigInt(numerator)
  const dRaw = typeof denominator === 'bigint' ? denominator : BigInt(denominator)
  assert(dRaw !== 0n, 'Rational denominator must be nonzero')
  if (nRaw === 0n) return { n: 0n, d: 1n }
  const sign = dRaw < 0n ? -1n : 1n
  const nSigned = nRaw * sign
  const dPos = dRaw * sign
  const g = bigintGcd(nSigned, dPos)
  return { n: nSigned / g, d: dPos / g }
}

const RAT_ZERO: Rational = { n: 0n, d: 1n }
const RAT_ONE: Rational = { n: 1n, d: 1n }

function ratAdd(a: Rational, b: Rational): Rational {
  return rat(a.n * b.d + b.n * a.d, a.d * b.d)
}

function ratSub(a: Rational, b: Rational): Rational {
  return rat(a.n * b.d - b.n * a.d, a.d * b.d)
}

function ratMul(a: Rational, b: Rational): Rational {
  return rat(a.n * b.n, a.d * b.d)
}

function ratEq(a: Rational, b: Rational): boolean {
  return a.n === b.n && a.d === b.d
}

function bigintPow(base: bigint, exponent: number): bigint {
  assert(Number.isInteger(exponent) && exponent >= 0, `bigintPow requires integer exponent >= 0, got ${exponent}`)
  let result = 1n
  let factor = base
  let remaining = exponent
  while (remaining > 0) {
    if ((remaining & 1) === 1) {
      result *= factor
    }
    remaining >>= 1
    if (remaining > 0) {
      factor *= factor
    }
  }
  return result
}

// Exact log(BigInt) without silent overflow clamps: uses binary bit-length + top 53-bit mantissa.
function logBigIntExact(value: bigint): number {
  assert(value > 0n, `logBigIntExact requires positive BigInt, got ${value.toString()}`)
  const binary = value.toString(2)
  const bitLength = binary.length
  if (bitLength <= 53) {
    const out = Math.log(Number(value))
    assertFinite(out, 'logBigIntExact(small)')
    return out
  }
  const shift = bitLength - 53
  const topBits = Number(value >> BigInt(shift))
  const out = Math.log(topBits) + shift * Math.LN2
  assertFinite(out, 'logBigIntExact(large)')
  return out
}

// Canonical 24 D4 root vectors in deterministic lexicographic order: all permutations of (+-1, +-1, 0, 0).
function buildD4Roots(): readonly Vec4[] {
  const roots: Vec4[] = []
  for (let i = 0; i < 4; i++) {
    for (let j = i + 1; j < 4; j++) {
      for (const si of [-1, 1] as const) {
        for (const sj of [-1, 1] as const) {
          const v: [number, number, number, number] = [0, 0, 0, 0]
          v[i] = si
          v[j] = sj
          roots.push(v)
        }
      }
    }
  }
  assert(roots.length === 24, `Expected 24 D4 roots, got ${roots.length}`)
  return roots
}

const D4_ROOTS: readonly Vec4[] = buildD4Roots()

function dot4(a: Vec4, b: Vec4): number {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]
}

function dot41(a: Vec5, b: Vec5): number {
  return (
    METRIC_41_DIAG[0] * a[0] * b[0] +
    METRIC_41_DIAG[1] * a[1] * b[1] +
    METRIC_41_DIAG[2] * a[2] * b[2] +
    METRIC_41_DIAG[3] * a[3] * b[3] +
    METRIC_41_DIAG[4] * a[4] * b[4]
  )
}

function dot51Int(a: Vec6Int, b: Vec6Int): number {
  return (
    METRIC_51_DIAG[0] * a[0] * b[0] +
    METRIC_51_DIAG[1] * a[1] * b[1] +
    METRIC_51_DIAG[2] * a[2] * b[2] +
    METRIC_51_DIAG[3] * a[3] * b[3] +
    METRIC_51_DIAG[4] * a[4] * b[4] +
    METRIC_51_DIAG[5] * a[5] * b[5]
  )
}

// Exact 5x5 integer reflection matrix R_a in O^+(4, 1; Z) for facet normal n_a = (r_a, 1) (<n_a, n_a> = +1).
function buildW24Matrix(a: number): number[][] {
  const r = at(D4_ROOTS, a, 'D4_ROOTS')
  const n: Vec5 = [r[0], r[1], r[2], r[3], 1]
  assert(dot41(n, n) === 1, `W24 facet normal ${a} must have Minkowski norm +1`)
  return Array.from({ length: 5 }, (_, row) =>
    Array.from({ length: 5 }, (_, col) => {
      const delta = row === col ? 1 : 0
      const nr = at(n, row, 'n')
      const nc = at(n, col, 'n')
      const mc = at(METRIC_41_DIAG, col, 'METRIC_41_DIAG')
      return delta - 2 * nr * nc * mc
    })
  )
}

const W24_MATRICES: readonly (readonly (readonly number[])[])[] = Array.from({ length: 24 }, (_, a) =>
  buildW24Matrix(a)
)

function matMulInt(a: readonly (readonly number[])[], b: readonly (readonly number[])[]): number[][] {
  const rows = a.length
  const mid = at(a, 0, 'matMulInt.a').length
  const cols = at(b, 0, 'matMulInt.b').length
  assert(b.length === mid, `Matrix dimension mismatch: ${rows}x${mid} vs ${b.length}x${cols}`)
  const out: number[][] = Array.from({ length: rows }, () => new Array<number>(cols).fill(0))
  for (let i = 0; i < rows; i++) {
    const aRow = at(a, i, 'aRow')
    const outRow = at(out, i, 'outRow')
    for (let k = 0; k < mid; k++) {
      const aik = at(aRow, k, 'aik')
      if (aik === 0) continue
      const bRow = at(b, k, 'bRow')
      for (let j = 0; j < cols; j++) {
        outRow[j] = at(outRow, j, 'outRow[j]') + aik * at(bRow, j, 'bRow[j]')
      }
    }
  }
  return out
}

function matEqInt(a: readonly (readonly number[])[], b: readonly (readonly number[])[]): boolean {
  if (a.length !== b.length) return false
  for (let i = 0; i < a.length; i++) {
    const ra = at(a, i, 'matEqInt.a')
    const rb = at(b, i, 'matEqInt.b')
    if (ra.length !== rb.length) return false
    for (let j = 0; j < ra.length; j++) {
      if (at(ra, j, 'ra') !== at(rb, j, 'rb')) return false
    }
  }
  return true
}

function matIdInt(dim: number): number[][] {
  return Array.from({ length: dim }, (_, i) => Array.from({ length: dim }, (_, j) => (i === j ? 1 : 0)))
}

function matTransposeInt(a: readonly (readonly number[])[]): number[][] {
  const rows = a.length
  const cols = at(a, 0, 'matTransposeInt').length
  return Array.from({ length: cols }, (_, j) => Array.from({ length: rows }, (_, i) => at(at(a, i, 'a'), j, 'a[i]')))
}

// ============================================================================
// WALL 1: Fixed-Point Trap & Exogenous Ternary Bifurcation ({0} -/-> {-1, 0, +1})
// ============================================================================

interface Wall1Summary {
  readonly orbitMaxLengthChecked: number
  readonly neutralPreservingCounts: readonly { readonly k: number; readonly mapCount: number; readonly maxOrbitSize: number }[]
  readonly involutionCensus: readonly {
    readonly k: number
    readonly totalMaps: number
    readonly involutionsFixingZero: number
    readonly involutionsWithContrast: number
    readonly involutionsFixingOnlyZero: number
  }[]
  readonly negativeControlBreakNeutralOnK2: number
  readonly negativeControlDropInvolutionOnK2: number
}

function enumerateAllFunctions(k: number): number[][] {
  const total = k ** k
  const out: number[][] = []
  for (let code = 0; code < total; code++) {
    let rem = code
    const fn: number[] = new Array<number>(k)
    for (let x = 0; x < k; x++) {
      fn[x] = rem % k
      rem = Math.floor(rem / k)
    }
    out.push(fn)
  }
  return out
}

function enumeratePermutations(elements: readonly number[]): number[][] {
  if (elements.length === 0) return [[]]
  const out: number[][] = []
  for (let i = 0; i < elements.length; i++) {
    const head = at(elements, i, 'perm.head')
    const rest = [...elements.slice(0, i), ...elements.slice(i + 1)]
    for (const tail of enumeratePermutations(rest)) {
      out.push([head, ...tail])
    }
  }
  return out
}

function runWall1(): Wall1Summary {
  const maxCompositionLength = 12
  const neutralPreservingCounts: { k: number; mapCount: number; maxOrbitSize: number }[] = []

  // Part 1A: Exact monoid reachability over ALL neutral-preserving maps f(0) = 0 on Fin k (k = 1..4)
  // up to finite composition length 12, proving that NO finite composition of neutral-preserving maps
  // can ever escape {0}.
  for (const k of [1, 2, 3, 4] as const) {
    const allMaps = enumerateAllFunctions(k)
    const neutralMaps = allMaps.filter((fn) => at(fn, 0, 'fn') === 0)
    assert(
      neutralMaps.length === k ** (k - 1),
      `Expected ${k ** (k - 1)} neutral-preserving maps on Fin ${k}, got ${neutralMaps.length}`
    )
    if (k === 1) {
      assert(neutralMaps.length === 1 && at(at(neutralMaps, 0, 'neutralMaps'), 0, 'fn') === 0, 'Unique map 0 -> 0 on {0}')
    }

    // Method 1 (Exact full-monoid image closure over all neutral-preserving maps at every step 1..12)
    let reachable = new Set<number>([0])
    let maxOrbitSize = reachable.size
    for (let step = 1; step <= maxCompositionLength; step++) {
      const nextReachable = new Set<number>()
      for (const state of reachable) {
        for (const fn of neutralMaps) {
          nextReachable.add(at(fn, state, 'fn[state]'))
        }
      }
      reachable = nextReachable
      assert(reachable.size === 1 && reachable.has(0), `Neutral-preserving step ${step} on Fin ${k} must stay in {0}`)
      if (reachable.size > maxOrbitSize) maxOrbitSize = reachable.size
    }

    // Method 2 (Direct explicit enumeration of ALL 2^12 = 4096 length-12 words for k = 2)
    if (k === 2) {
      assert(neutralMaps.length === 2, 'Fin 2 has exactly 2 neutral-preserving maps')
      const f0 = at(neutralMaps, 0, 'neutralMaps')
      const f1 = at(neutralMaps, 1, 'neutralMaps')
      for (let wordMask = 0; wordMask < (1 << maxCompositionLength); wordMask++) {
        let state = 0
        for (let bit = 0; bit < maxCompositionLength; bit++) {
          const fn = ((wordMask >> bit) & 1) === 0 ? f0 : f1
          state = at(fn, state, 'direct word composition')
        }
        assert(state === 0, `Direct length-12 word ${wordMask} on Fin 2 escaped 0`)
      }
    }

    neutralPreservingCounts.push({ k, mapCount: neutralMaps.length, maxOrbitSize })
  }

  // Part 1B: Exhaustive enumeration of ALL involutions r : Fin k -> Fin k fixing 0 for k = 1, 2, 3, 4,
  // dual-method cross-checked against permutation enumeration on S_{k-1}.
  const involutionCensus: {
    k: number
    totalMaps: number
    involutionsFixingZero: number
    involutionsWithContrast: number
    involutionsFixingOnlyZero: number
  }[] = []

  const expectedFixingZero: readonly [number, number, number, number] = [1, 1, 2, 4]
  const expectedWithContrast: readonly [number, number, number, number] = [0, 0, 1, 3]
  const expectedFixingOnlyZero: readonly [number, number, number, number] = [1, 0, 1, 0]

  for (let idx = 0; idx < 4; idx++) {
    const k = idx + 1
    const allMaps = enumerateAllFunctions(k)
    assert(allMaps.length === k ** k, `Expected ${k ** k} total maps on Fin ${k}`)

    // Method 1: filter all k^k functions
    let involutionsFixingZero = 0
    let involutionsWithContrast = 0
    let involutionsFixingOnlyZero = 0
    for (const fn of allMaps) {
      if (at(fn, 0, 'fn') !== 0) continue
      let isInvolution = true
      for (let x = 0; x < k; x++) {
        if (at(fn, at(fn, x, 'fn[x]'), 'fn[fn[x]]') !== x) {
          isInvolution = false
          break
        }
      }
      if (!isInvolution) continue
      involutionsFixingZero++
      let hasContrast = false
      let allNonZeroMoved = true
      for (let x = 1; x < k; x++) {
        if (at(fn, x, 'fn[x]') !== x) hasContrast = true
        else allNonZeroMoved = false
      }
      if (hasContrast) involutionsWithContrast++
      if (allNonZeroMoved) involutionsFixingOnlyZero++
    }

    // Method 2: enumerate permutations of {1, ..., k-1} and prepend 0 -> 0
    const nonZeroDomain = Array.from({ length: k - 1 }, (_, i) => i + 1)
    const perms = enumeratePermutations(nonZeroDomain)
    let permInvolutions = 0
    let permContrast = 0
    for (const p of perms) {
      const full = [0, ...p]
      let isInv = true
      let hasContrast = false
      for (let x = 1; x < k; x++) {
        if (at(full, at(full, x, 'full[x]'), 'full[full[x]]') !== x) isInv = false
        if (at(full, x, 'full[x]') !== x) hasContrast = true
      }
      if (isInv) {
        permInvolutions++
        if (hasContrast) permContrast++
      }
    }

    assert(
      involutionsFixingZero === permInvolutions && involutionsWithContrast === permContrast,
      `Wall 1 dual-method mismatch at k=${k}`
    )
    assert(
      involutionsFixingZero === at(expectedFixingZero, idx, 'expectedFixingZero'),
      `Wall 1 unexpected involution count at k=${k}: ${involutionsFixingZero}`
    )
    assert(
      involutionsWithContrast === at(expectedWithContrast, idx, 'expectedWithContrast'),
      `Wall 1 unexpected contrast-involution count at k=${k}: ${involutionsWithContrast}`
    )
    assert(
      involutionsFixingOnlyZero === at(expectedFixingOnlyZero, idx, 'expectedFixingOnlyZero'),
      `Wall 1 unexpected fixing-only-zero count at k=${k}: ${involutionsFixingOnlyZero}`
    )

    involutionCensus.push({
      k,
      totalMaps: allMaps.length,
      involutionsFixingZero,
      involutionsWithContrast,
      involutionsFixingOnlyZero,
    })
  }

  // Part 1C: Constructive escape — adjoining one exogenous contrast witness (a != 0, r(a) != a)
  // forces pairwise distinctness of {0, a, r(a)} (|A| >= 3), uniquely realized at minimum cardinality 3
  // on {-1, 0, +1} with r(x) = -x.
  const ternaryAlphabet: readonly number[] = [-1, 0, 1]
  const ternaryReversal = (x: number): number => -x
  const witnessA: number = 1
  const witnessRA = ternaryReversal(witnessA)
  assert(ternaryReversal(0) === 0, 'Ternary reversal fixes neutral 0')
  assert(witnessA !== 0 && witnessRA !== 0 && witnessA !== witnessRA, 'Exogenous witness forces 3 distinct states')
  assert(new Set([0, witnessA, witnessRA]).size === 3, 'Minimum cardinality |A| = 3 achieved')
  for (const x of ternaryAlphabet) {
    assert(ternaryAlphabet.includes(ternaryReversal(x)), 'Closure on {-1, 0, +1}')
    assert(ternaryReversal(ternaryReversal(x)) === x, 'Involution r^2 = id on {-1, 0, +1}')
  }

  // Part 1D: Paired negative controls on k = 2
  // Control 1: Drop neutral preservation (allow r(0) != 0) -> swap 0 <-> 1 exists on k = 2!
  const mapsK2 = enumerateAllFunctions(2)
  const negativeControlBreakNeutralOnK2 = mapsK2.filter((fn) => {
    const isInv = at(fn, at(fn, 0, 'fn'), 'fn2') === 0 && at(fn, at(fn, 1, 'fn'), 'fn2') === 1
    const movesNonZero = at(fn, 1, 'fn') !== 1
    return isInv && movesNonZero
  }).length
  assert(
    negativeControlBreakNeutralOnK2 === 1,
    `Paired control (drop r(0)=0 on k=2) must admit exact swap 0<->1, got ${negativeControlBreakNeutralOnK2}`
  )

  // Control 2: Keep f(0) = 0 but drop involutivity -> collapse f(1) = 0 exists on k = 2 (irreversible)!
  const negativeControlDropInvolutionOnK2 = mapsK2.filter((fn) => {
    return at(fn, 0, 'fn') === 0 && at(fn, 1, 'fn') !== 1
  }).length
  assert(
    negativeControlDropInvolutionOnK2 === 1,
    `Paired control (drop r^2=id on k=2) must admit exact irreversible collapse, got ${negativeControlDropInvolutionOnK2}`
  )

  return {
    orbitMaxLengthChecked: maxCompositionLength,
    neutralPreservingCounts,
    involutionCensus,
    negativeControlBreakNeutralOnK2,
    negativeControlDropInvolutionOnK2,
  }
}

// ============================================================================
// WALL 2: General (L, C) Quasi-Isometry Volume-Growth Obstruction
// ============================================================================

interface Wall2Summary {
  readonly bfsShells0To3: readonly number[]
  readonly steinbergShells0To20: readonly bigint[]
  readonly steinbergBalls0To20: readonly bigint[]
  readonly lambda3434: number
  readonly gridTupleCount: number
  readonly gridMaxRMin: number
  readonly smallWitnessTupleCount: number
  readonly smallWitnessMaxR: bigint
  readonly negativeControlRatioR1To15: readonly {
    readonly r: number
    readonly ballZ4: bigint
    readonly ballD4: bigint
    readonly ratioD4OverZ4: number
  }[]
  readonly negativeControlBiLipschitzPairsChecked: number
}

// Method A: Exact 5x5 integer matrix BFS in W_24 = O^+(4, 1; Z) acting on c_0 = (0, 0, 0, 0, 1).
function compute3434BfsShells(maxRadius: number): number[] {
  const reflectVec = (a: number, x: Vec5): Vec5 => {
    const r = at(D4_ROOTS, a, 'D4_ROOTS')
    const ip = r[0] * x[0] + r[1] * x[1] + r[2] * x[2] + r[3] * x[3] - x[4]
    return [x[0] - 2 * ip * r[0], x[1] - 2 * ip * r[1], x[2] - 2 * ip * r[2], x[3] - 2 * ip * r[3], x[4] - 2 * ip]
  }
  const keyOf = (v: Vec5): string => `${v[0]},${v[1]},${v[2]},${v[3]},${v[4]}`
  const visited = new Set<string>(['0,0,0,0,1'])
  let frontier: Vec5[] = [[0, 0, 0, 0, 1]]
  const shellCounts: number[] = [1]
  for (let r = 1; r <= maxRadius; r++) {
    const next: Vec5[] = []
    for (const v of frontier) {
      for (let a = 0; a < 24; a++) {
        const w = reflectVec(a, v)
        const k = keyOf(w)
        if (!visited.has(k)) {
          visited.add(k)
          next.push(w)
        }
      }
    }
    shellCounts.push(next.length)
    frontier = next
  }
  return shellCounts
}

// Method B: Derive exact clique f-vector of the 24-cell commuting graph Gamma_24 (r_a . r_b = 1)
// and evaluate the exact Steinberg growth series G(t) = (1 + t)^3 / (1 - 21 t + 51 t^2 - 23 t^3).
function computeSteinbergGrowthSeries(maxRadius: number): {
  readonly fVector: readonly [number, number, number, number, number]
  readonly shells: bigint[]
  readonly balls: bigint[]
} {
  // Compute clique counts directly from D4_ROOTS adjacency (r_a . r_b = 1)
  const adj: boolean[][] = Array.from({ length: 24 }, (_, a) =>
    Array.from({ length: 24 }, (_, b) => a !== b && dot4(at(D4_ROOTS, a, 'D4'), at(D4_ROOTS, b, 'D4')) === 1)
  )
  let f1 = 0
  let f2 = 0
  let f3 = 0
  for (let a = 0; a < 24; a++) {
    for (let b = a + 1; b < 24; b++) {
      if (!at(at(adj, a, 'adj'), b, 'adj[a]')) continue
      f1++
      for (let c = b + 1; c < 24; c++) {
        if (!at(at(adj, a, 'adj'), c, 'adj[a]') || !at(at(adj, b, 'adj'), c, 'adj[b]')) continue
        f2++
        for (let d = c + 1; d < 24; d++) {
          if (
            at(at(adj, a, 'adj'), d, 'adj[a]') &&
            at(at(adj, b, 'adj'), d, 'adj[b]') &&
            at(at(adj, c, 'adj'), d, 'adj[c]')
          ) {
            f3++
          }
        }
      }
    }
  }
  assert(f1 === 96 && f2 === 96 && f3 === 0, `Expected clique f-vector (1,24,96,96,0), got (1,24,${f1},${f2},${f3})`)

  // Expand denominator D(t) = (1+t)^3 - 24 t (1+t)^2 + 96 t^2 (1+t) - 96 t^3 = 1 - 21 t + 51 t^2 - 23 t^3
  // and numerator N(t) = (1+t)^3 = 1 + 3 t + 3 t^2 + t^3.
  const denomC1 = 3 - 24
  const denomC2 = 3 - 48 + f1
  const denomC3 = 1 - 24 + f1 - f2
  assert(denomC1 === -21 && denomC2 === 51 && denomC3 === -23, 'Steinberg denominator polynomial mismatch')

  const numCoeff: readonly bigint[] = [1n, 3n, 3n, 1n]
  const shells: bigint[] = []
  const balls: bigint[] = []
  let cum = 0n
  for (let r = 0; r <= maxRadius; r++) {
    let val = r < numCoeff.length ? at(numCoeff, r, 'numCoeff') : 0n
    if (r >= 1) val += 21n * at(shells, r - 1, 'shells')
    if (r >= 2) val -= 51n * at(shells, r - 2, 'shells')
    if (r >= 3) val += 23n * at(shells, r - 3, 'shells')
    shells.push(val)
    cum += val
    balls.push(cum)
  }
  return { fVector: [1, 24, f1, f2, f3], shells, balls }
}

// Compute exact asymptotic growth rate lambda_3434 (largest real root of x^3 - 21 x^2 + 51 x - 23 = 0)
// via deterministic bisection + Newton polish.
function solveLambda3434(): number {
  const poly = (x: number): number => ((x - 21) * x + 51) * x - 23
  const dpoly = (x: number): number => (3 * x - 42) * x + 51
  let lo = 18.0
  let hi = 19.0
  assert(poly(lo) < 0 && poly(hi) > 0, 'Root bracket [18, 19] for Steinberg cubic')
  for (let i = 0; i < 60; i++) {
    const mid = 0.5 * (lo + hi)
    if (poly(mid) < 0) lo = mid
    else hi = mid
  }
  let x = 0.5 * (lo + hi)
  for (let i = 0; i < 8; i++) {
    const dx = poly(x) / dpoly(x)
    x -= dx
  }
  assertFinite(x, 'lambda_3434')
  assert(Math.abs(poly(x)) < FLOAT_CROSSCHECK_TOL, `Steinberg cubic residual too large: ${Math.abs(poly(x))}`)
  return x
}

// Exact word metric on flat 4D D4 lattice generated by the 24 roots (+-1, +-1, 0, 0).
function d4WordMetricFormula(v: Vec4): number {
  const sum = v[0] + v[1] + v[2] + v[3]
  assert(((sum % 2) + 2) % 2 === 0, `Vector (${v.join(',')}) is not in D4`)
  const a0 = Math.abs(v[0])
  const a1 = Math.abs(v[1])
  const a2 = Math.abs(v[2])
  const a3 = Math.abs(v[3])
  const l1Half = (a0 + a1 + a2 + a3) / 2
  const lInf = Math.max(a0, a1, a2, a3)
  return Math.max(lInf, l1Half)
}

function l1Norm4(v: Vec4): number {
  return Math.abs(v[0]) + Math.abs(v[1]) + Math.abs(v[2]) + Math.abs(v[3])
}

// Exact DP ball counts for Z^4 (l1 metric) and D4 (word metric max(lInf, l1/2)) for r = 0..maxR.
function computeFlatZ4AndD4Balls(maxR: number): { readonly ballZ4: bigint[]; readonly ballD4: bigint[] } {
  const maxL1 = 2 * maxR
  // dp[step][l1Sum][maxCoord] = number of vectors in Z^step with given l1 sum and max(|x_i|)
  let prev: bigint[][] = Array.from({ length: maxL1 + 1 }, () => new Array<bigint>(maxR + 1).fill(0n))
  at(prev, 0, 'prev')[0] = 1n

  for (let coord = 0; coord < 4; coord++) {
    const next: bigint[][] = Array.from({ length: maxL1 + 1 }, () => new Array<bigint>(maxR + 1).fill(0n))
    for (let s = 0; s <= maxL1; s++) {
      const prevRow = at(prev, s, 'prevRow')
      for (let m = 0; m <= maxR; m++) {
        const ways = at(prevRow, m, 'ways')
        if (ways === 0n) continue
        // Add x = 0 (multiplicity 1)
        const row0 = at(next, s, 'next[s]')
        row0[m] = at(row0, m, 'row0[m]') + ways
        // Add x = +-a for a = 1..maxR (multiplicity 2 each)
        for (let a = 1; a <= maxR && s + a <= maxL1; a++) {
          const nm = a > m ? a : m
          const rowA = at(next, s + a, 'next[s+a]')
          rowA[nm] = at(rowA, nm, 'rowA[nm]') + 2n * ways
        }
      }
    }
    prev = next
  }

  const ballZ4: bigint[] = new Array<bigint>(maxR + 1).fill(0n)
  const ballD4: bigint[] = new Array<bigint>(maxR + 1).fill(0n)

  for (let r = 0; r <= maxR; r++) {
    let countZ4 = 0n
    let countD4 = 0n
    for (let s = 0; s <= 2 * r; s++) {
      const row = at(prev, s, 'finalDP')
      for (let m = 0; m <= r; m++) {
        const c = at(row, m, 'finalDP[s][m]')
        if (c === 0n) continue
        if (s <= r) {
          countZ4 += c
        }
        if (s % 2 === 0 && s <= 2 * r && m <= r) {
          countD4 += c
        }
      }
    }
    ballZ4[r] = countZ4
    ballD4[r] = countD4
  }

  // Independent cross-check via closed-form Z^4 l1-ball polynomial:
  // |B_{Z^4}(r)| = (2 r^4 + 4 r^3 + 10 r^2 + 8 r + 3) / 3 ... wait: check r=0 -> 1, r=1 -> 9, r=2 -> 41!
  // Let's verify exact Delannoy / Ehrhart polynomial for 4D cross-polytope:
  // sum_{k=0}^4 C(4,k) 2^k C(r, k) = 1 + 8 r + 24 r(r-1)/2 + 32 r(r-1)(r-2)/6 + 16 r(r-1)(r-2)(r-3)/24
  // = (2 r^4 + 4 r^3 + 10 r^2 + 8 r + 3) / 3? Check r=1: (2+4+10+8+3)/3 = 27/3 = 9!
  // Check r=2: (32+32+40+16+3)/3 = 123/3 = 41!
  // Check r=3: (162+108+90+24+3)/3 = 387/3 = 129!
  for (let r = 0; r <= maxR; r++) {
    const rb = BigInt(r)
    const polyNum = 2n * rb ** 4n + 4n * rb ** 3n + 10n * rb ** 2n + 8n * rb + 3n
    assert(polyNum % 3n === 0n, `Z^4 Ehrhart numerator divisible by 3 at r=${r}`)
    assert(at(ballZ4, r, 'ballZ4') === polyNum / 3n, `Z^4 DP vs Ehrhart mismatch at r=${r}`)
  }

  // Independent cross-check of D4 word metric and ball counts via direct BFS up to r = 4!
  const bfsMap = new Map<string, number>([['0,0,0,0', 0]])
  let frontier: Vec4[] = [[0, 0, 0, 0]]
  for (let dist = 1; dist <= 4; dist++) {
    const next: Vec4[] = []
    for (const v of frontier) {
      for (const root of D4_ROOTS) {
        const w: Vec4 = [v[0] + root[0], v[1] + root[1], v[2] + root[2], v[3] + root[3]]
        const key = `${w[0]},${w[1]},${w[2]},${w[3]}`
        if (!bfsMap.has(key)) {
          bfsMap.set(key, dist)
          assert(d4WordMetricFormula(w) === dist, `D4 formula vs BFS mismatch at (${key})`)
          next.push(w)
        }
      }
    }
    frontier = next
    assert(BigInt(bfsMap.size) === at(ballD4, dist, 'ballD4'), `D4 BFS ball count mismatch at r=${dist}`)
  }

  return { ballZ4, ballD4 }
}

function runWall2(): Wall2Summary {
  // Part 2A: Exact {3,4,3,4} growth dual-method verification (5x5 BFS vs Steinberg rational function)
  const bfsShells = compute3434BfsShells(3)
  assert(
    at(bfsShells, 0, 'bfs') === 1 &&
      at(bfsShells, 1, 'bfs') === 24 &&
      at(bfsShells, 2, 'bfs') === 456 &&
      at(bfsShells, 3, 'bfs') === 8376,
    `Expected exact BFS shells [1, 24, 456, 8376], got [${bfsShells.join(', ')}]`
  )

  const steinberg = computeSteinbergGrowthSeries(20)
  for (let r = 0; r <= 3; r++) {
    assert(
      at(steinberg.shells, r, 'steinberg.shells') === BigInt(at(bfsShells, r, 'bfsShells')),
      `Dual-method mismatch at r=${r}: Steinberg vs 5x5 BFS`
    )
  }

  // Verify exact exponential lower bound |partial B_3434(r)| >= 18^r and |B_3434(r)| >= 18^r for r = 0..20
  for (let r = 0; r <= 20; r++) {
    const pow18 = bigintPow(18n, r)
    const shellR = at(steinberg.shells, r, 'shells')
    const ballR = at(steinberg.balls, r, 'balls')
    assert(shellR >= pow18, `Shell lower bound |dB_${r}| >= 18^${r} failed`)
    assert(ballR >= pow18, `Ball lower bound |B_${r}| >= 18^${r} failed`)
    if (r >= 1) {
      assert(ballR > pow18, `Strict ball lower bound |B_${r}| > 18^${r} failed`)
    }
  }

  // Verify step convergence of shell ratio s_r / s_{r-1} -> lambda_3434
  const lambda3434 = solveLambda3434()
  const ratio10 = Number(at(steinberg.shells, 10, 's') * 1_000_000_000n / at(steinberg.shells, 9, 's')) / 1e9
  const ratio20 = Number(at(steinberg.shells, 20, 's') * 1_000_000_000n / at(steinberg.shells, 19, 's')) / 1e9
  assert(Math.abs(ratio20 - lambda3434) < Math.abs(ratio10 - lambda3434), 'Shell ratio must converge to lambda_3434')
  assert(Math.abs(ratio20 - lambda3434) < 1e-8, `Shell ratio at r=20 must match lambda_3434 within 1e-8, got ${ratio20}`)

  // Part 2B: Full deterministic (L, C, K, M, d) quasi-isometry obstruction sweep
  const dims: readonly number[] = [1, 2, 3, 4, 5, 6]
  const lipschitzGrid: readonly number[] = [1, 2, 5, 10]
  const additiveGrid: readonly number[] = [0, 1, 5, 20]
  const fiberGrid: readonly number[] = [1, 10, 100]
  const volConstGrid: readonly number[] = [1, 4, 16]

  let gridTupleCount = 0
  let gridMaxRMin = 0

  for (const d of dims) {
    for (const L of lipschitzGrid) {
      for (const C of additiveGrid) {
        for (const K of fiberGrid) {
          for (const M of volConstGrid) {
            gridTupleCount++
            const mk = BigInt(M) * BigInt(K)
            const Lb = BigInt(L)
            const Cb = BigInt(C)

            // Method 1: Exact BigInt scan for minimal crossover radius r_min >= 1
            let rMin = -1
            let pow18 = 1n
            for (let r = 1; r <= 80; r++) {
              pow18 *= 18n
              const polyBound = mk * bigintPow(Lb * BigInt(r) + Cb + 1n, d)
              if (pow18 > polyBound) {
                rMin = r
                break
              }
            }
            assert(rMin >= 1, `No crossover found within r<=80 for (d=${d},L=${L},C=${C},K=${K},M=${M})`)
            if (rMin > gridMaxRMin) gridMaxRMin = rMin

            // Verify minimality at rMin - 1 (for rMin >= 2, 18^(rMin-1) <= polyBound)
            if (rMin >= 2) {
              const prevR = rMin - 1
              const lhsPrev = bigintPow(18n, prevR)
              const rhsPrev = mk * bigintPow(Lb * BigInt(prevR) + Cb + 1n, d)
              assert(lhsPrev <= rhsPrev, `rMin=${rMin} is not minimal for (d=${d},L=${L},C=${C},K=${K},M=${M})`)
            }

            // Method 2: Independent log-scale dual-method verification at rMin and analytic witness r_witness
            const lhsLog = rMin * Math.log(18)
            const rhsLog = Math.log(M * K) + d * Math.log(L * rMin + C + 1)
            assertFinite(lhsLog, 'lhsLog')
            assertFinite(rhsLog, 'rhsLog')
            assert(lhsLog > rhsLog, `Log-scale check failed at rMin=${rMin}`)

            // Analytic closed-form Lean witness:
            // r_witness = (d + 1) * (M * K * (L + C + 1)^d * (d + 1)^d + 1)
            const rWitness =
              BigInt(d + 1) * (mk * bigintPow(Lb + Cb + 1n, d) * bigintPow(BigInt(d + 1), d) + 1n)
            assert(rWitness >= BigInt(rMin), `Analytic witness must exceed minimal crossover rMin=${rMin}`)
            const witnessLhsLog = Number(rWitness) * Math.log(18)
            const witnessRhsLog = Math.log(M * K) + d * logBigIntExact(Lb * rWitness + Cb + 1n)
            if (Number.isSafeInteger(Number(rWitness))) {
              assert(witnessLhsLog > witnessRhsLog, `Log-scale analytic witness check failed`)
            } else {
              // Exact log-space comparison via logBigIntExact (zero silent overflow clamp!)
              const logLhs = logBigIntExact(rWitness) + Math.log(Math.log(18))
              const logRhs = Math.log(witnessRhsLog)
              assert(logLhs > logRhs, `Double-log analytic witness check failed`)
            }
          }
        }
      }
    }
  }
  assert(gridTupleCount === 864, `Expected 864 grid tuples, got ${gridTupleCount}`)

  // Part 2C: Direct exact BigInt evaluation of 18^(r_witness) > M*K*(L*r_witness + C + 1)^d on small tuples
  let smallWitnessTupleCount = 0
  let smallWitnessMaxR = 0n
  for (const d of [1, 2, 3] as const) {
    for (const L of [1, 2] as const) {
      for (const C of [0, 1] as const) {
        for (const K of [1, 2] as const) {
          for (const M of [1, 2] as const) {
            smallWitnessTupleCount++
            const mk = BigInt(M * K)
            const rWitness =
              BigInt(d + 1) * (mk * bigintPow(BigInt(L + C + 1), d) * bigintPow(BigInt(d + 1), d) + 1n)
            if (rWitness > smallWitnessMaxR) smallWitnessMaxR = rWitness
            // For d=3, L=2, C=1, K=2, M=2: rWitness = 65540 -> 18^65540 has ~82k digits (exact BigInt < 10 ms)
            const rNum = Number(rWitness)
            assert(Number.isSafeInteger(rNum), `Small witness rWitness=${rWitness.toString()} fits safe integer`)
            const lhs = bigintPow(18n, rNum)
            const rhs = mk * bigintPow(BigInt(L) * rWitness + BigInt(C) + 1n, d)
            assert(lhs > rhs, `Exact BigInt witness check failed for (d=${d},L=${L},C=${C},K=${K},M=${M})`)
          }
        }
      }
    }
  }
  assert(smallWitnessTupleCount === 48, `Expected 48 small witness tuples, got ${smallWitnessTupleCount}`)

  // Part 2D: Paired Negative Control — Flat Z^4 vs Flat D4 ARE (L=2, C=0) quasi-isometric!
  // Explicit bi-Lipschitz embedding iota(x) = 2x : Z^4 -> D4 (1*d_{Z4} <= d_{D4}(2x,2y) <= 2*d_{Z4})
  // and inclusion pi(v) = v : D4 -> Z^4 ((1/2)*d_{Z4} <= d_{D4} <= 1*d_{Z4}), with 2*Z^4 2-dense in D4.
  let negativeControlBiLipschitzPairsChecked = 0
  for (let x0 = -3; x0 <= 3; x0++) {
    for (let x1 = -3; x1 <= 3; x1++) {
      for (let x2 = -3; x2 <= 3; x2++) {
        for (let x3 = -3; x3 <= 3; x3++) {
          const u: Vec4 = [x0, x1, x2, x3]
          const dZ4 = l1Norm4(u)
          const dD4Double = d4WordMetricFormula([2 * x0, 2 * x1, 2 * x2, 2 * x3])
          assert(dZ4 <= dD4Double && dD4Double <= 2 * dZ4, `iota(x)=2x bi-Lipschitz failed at (${u.join(',')})`)
          if ((((x0 + x1 + x2 + x3) % 2) + 2) % 2 === 0) {
            const dD4 = d4WordMetricFormula(u)
            assert(dZ4 <= 2 * dD4 && dD4 <= dZ4, `pi(v)=v bi-Lipschitz failed at (${u.join(',')})`)
          }
          negativeControlBiLipschitzPairsChecked++
        }
      }
    }
  }
  assert(negativeControlBiLipschitzPairsChecked === 7 ** 4, `Expected 7^4=2401 lattice checks`)

  // Verify bounded volume ratio |B_{D4}(r)| / |B_{Z^4}(r)| across r = 1..15 (converging to exact 6.0)
  const { ballZ4, ballD4 } = computeFlatZ4AndD4Balls(15)
  const negativeControlRatioR1To15: { r: number; ballZ4: bigint; ballD4: bigint; ratioD4OverZ4: number }[] = []
  for (let r = 1; r <= 15; r++) {
    const bz = at(ballZ4, r, 'ballZ4')
    const bd = at(ballD4, r, 'ballD4')
    const ratio = Number(bd) / Number(bz)
    assertFinite(ratio, `ratioD4OverZ4(r=${r})`)
    assert(ratio >= 2.0 && ratio <= 6.5, `Flat D4/Z4 ball ratio out of bounded window at r=${r}: ${ratio}`)
    negativeControlRatioR1To15.push({ r, ballZ4: bz, ballD4: bd, ratioD4OverZ4: ratio })
  }
  const ratioR15 = at(negativeControlRatioR1To15, 14, 'r15').ratioD4OverZ4
  assert(Math.abs(ratioR15 - 6.0) < 0.35, `Expected |B_D4(15)|/|B_Z4(15)| near asymptotic 6.0, got ${ratioR15}`)

  return {
    bfsShells0To3: bfsShells,
    steinbergShells0To20: steinberg.shells,
    steinbergBalls0To20: steinberg.balls,
    lambda3434,
    gridTupleCount,
    gridMaxRMin,
    smallWitnessTupleCount,
    smallWitnessMaxR,
    negativeControlRatioR1To15,
    negativeControlBiLipschitzPairsChecked,
  }
}

// ============================================================================
// WALL 3: Acyclic Bethe-Tree Non-Isomorphism (C_2^{*24} -/-> W_{24})
// ============================================================================

interface Wall3Summary {
  readonly betheWalksLen2: number
  readonly betheWalksLen3: number
  readonly betheWalksLen4: number
  readonly betheCyclesLen2To4: readonly [number, number, number]
  readonly w24CyclesLen2To4: readonly [number, number, number]
  readonly w24UnorderedFourCycles: number
  readonly quotientCommutingKilledOrdered: number
  readonly quotientNonCommutingSurvivingOrdered: number
}

function stepFreeProduct(letter: number, word: readonly number[]): number[] {
  if (word.length > 0 && at(word, word.length - 1, 'word') === letter) {
    return word.slice(0, -1)
  }
  return [...word, letter]
}

function matrixKey5(m: readonly (readonly number[])[]): string {
  let out = ''
  for (let i = 0; i < 5; i++) {
    const row = at(m, i, 'm')
    for (let j = 0; j < 5; j++) {
      if (i > 0 || j > 0) out += ','
      out += String(at(row, j, 'row'))
    }
  }
  return out
}

function runWall3(): Wall3Summary {
  const I5 = matIdInt(5)
  const J41: number[][] = Array.from({ length: 5 }, (_, i) =>
    Array.from({ length: 5 }, (_, j) => (i === j ? at(METRIC_41_DIAG, i, 'J41') : 0))
  )

  // Verify every W_24 generator is an exact O^+(4, 1; Z) involution
  for (let a = 0; a < 24; a++) {
    const Ra = at(W24_MATRICES, a, 'W24')
    assert(matEqInt(matMulInt(Ra, Ra), I5), `R_${a}^2 = I_5 failed`)
    assert(matEqInt(matMulInt(matMulInt(matTransposeInt(Ra), J41), Ra), J41), `R_${a}^T J R_${a} = J failed`)
  }

  // Precompute all 24*23 = 552 distinct ordered products P[a][b] = R_b R_a (apply a first, then b)
  const pairProducts: (number[][] | undefined)[][] = Array.from({ length: 24 }, () =>
    new Array<number[][] | undefined>(24).fill(undefined)
  )
  const pairKeys: (string | undefined)[][] = Array.from({ length: 24 }, () =>
    new Array<string | undefined>(24).fill(undefined)
  )

  let betheWalksLen2 = 0
  let betheCyclesLen2 = 0
  let w24CyclesLen2 = 0
  for (let a = 0; a < 24; a++) {
    const Ra = at(W24_MATRICES, a, 'W24')
    const w1 = stepFreeProduct(a, [])
    for (let b = 0; b < 24; b++) {
      if (b === a) continue
      betheWalksLen2++
      const w2 = stepFreeProduct(b, w1)
      if (w2.length === 0) betheCyclesLen2++
      const Rb = at(W24_MATRICES, b, 'W24')
      const prod = matMulInt(Rb, Ra)
      at(pairProducts, a, 'pairProducts')[b] = prod
      at(pairKeys, a, 'pairKeys')[b] = matrixKey5(prod)
      if (matEqInt(prod, I5)) w24CyclesLen2++
    }
  }
  assert(betheWalksLen2 === 24 * 23, `Expected 552 length-2 walks, got ${betheWalksLen2}`)
  assert(betheCyclesLen2 === 0 && w24CyclesLen2 === 0, 'No non-backtracking 2-cycles in Bethe tree or W_24')

  // Exhaustive non-backtracking length-3 walks: 24 * 23 * 23 = 12,696
  let betheWalksLen3 = 0
  let betheCyclesLen3 = 0
  let w24CyclesLen3 = 0
  for (let a = 0; a < 24; a++) {
    const w1 = stepFreeProduct(a, [])
    for (let b = 0; b < 24; b++) {
      if (b === a) continue
      const w2 = stepFreeProduct(b, w1)
      const Pab = at(at(pairProducts, a, 'P'), b, 'P[a][b]')
      assert(Pab !== undefined, 'Pab defined')
      for (let c = 0; c < 24; c++) {
        if (c === b) continue
        betheWalksLen3++
        const w3 = stepFreeProduct(c, w2)
        if (w3.length === 0) betheCyclesLen3++
        // R_c R_b R_a = I_5 iff R_b R_a = R_c (since R_c^2 = I_5)
        if (matEqInt(Pab, at(W24_MATRICES, c, 'W24'))) w24CyclesLen3++
      }
    }
  }
  assert(betheWalksLen3 === 24 * 23 * 23, `Expected 12696 length-3 walks, got ${betheWalksLen3}`)
  assert(betheCyclesLen3 === 0 && w24CyclesLen3 === 0, 'No non-backtracking 3-cycles in Bethe tree or W_24')

  // Exhaustive non-backtracking length-4 walks: 24 * 23 * 23 * 23 = 292,008
  // Dual-method check for W_24:
  //   Method 1: Direct matrix check (R_d R_c)(R_b R_a) = I_5 via exact entry check
  //   Method 2: Inverse key equality key(R_d R_c) === key((R_b R_a)^{-1}) = key(R_a R_b)
  let betheWalksLen4 = 0
  let betheCyclesLen4 = 0
  let w24CyclesLen4Method1 = 0
  let w24CyclesLen4Method2 = 0
  const unorderedFourCycles = new Set<string>()

  for (let a = 0; a < 24; a++) {
    const w1 = stepFreeProduct(a, [])
    for (let b = 0; b < 24; b++) {
      if (b === a) continue
      const w2 = stepFreeProduct(b, w1)
      const Pab = at(at(pairProducts, a, 'P'), b, 'P[a][b]')
      const invKey = at(at(pairKeys, b, 'K'), a, 'K[b][a]')
      assert(Pab !== undefined && invKey !== undefined, 'Pab and invKey defined')
      for (let c = 0; c < 24; c++) {
        if (c === b) continue
        const w3 = stepFreeProduct(c, w2)
        for (let d = 0; d < 24; d++) {
          if (d === c) continue
          betheWalksLen4++
          const w4 = stepFreeProduct(d, w3)
          if (w4.length === 0) betheCyclesLen4++

          // Method 1: Check (Pcd * Pab) === I_5 directly (fast early exit on first mismatching entry)
          const Pcd = at(at(pairProducts, c, 'P'), d, 'P[c][d]')
          assert(Pcd !== undefined, 'Pcd defined')
          let isId = true
          for (let i = 0; i < 5 && isId; i++) {
            const rowC = at(Pcd, i, 'Pcd[i]')
            for (let j = 0; j < 5; j++) {
              let sum = 0
              for (let k = 0; k < 5; k++) {
                sum += at(rowC, k, 'rowC') * at(at(Pab, k, 'Pab'), j, 'Pab[k]')
              }
              if (sum !== (i === j ? 1 : 0)) {
                isId = false
                break
              }
            }
          }
          if (isId) {
            w24CyclesLen4Method1++
            // Every closed 4-cycle must satisfy d != a, a = c, b = d, r_a . r_b = 1
            assert(d !== a && a === c && b === d, `Unexpected 4-cycle word (${a},${b},${c},${d})`)
            assert(
              dot4(at(D4_ROOTS, a, 'D4'), at(D4_ROOTS, b, 'D4')) === 1,
              `4-cycle (${a},${b},${c},${d}) does not satisfy r_a . r_b = 1`
            )
            const lo = Math.min(a, b)
            const hi = Math.max(a, b)
            unorderedFourCycles.add(`${lo},${hi}`)
          }

          // Method 2: Check key(Pcd) === key(R_a R_b)
          const keyCd = at(at(pairKeys, c, 'K'), d, 'K[c][d]')
          if (keyCd === invKey) {
            w24CyclesLen4Method2++
          }
        }
      }
    }
  }

  assert(
    betheWalksLen4 === 24 * 23 * 23 * 23 && betheWalksLen4 === 292_008,
    `Expected 24*23^3 = 292008 non-backtracking length-4 walks, got ${betheWalksLen4}`
  )
  assert(betheCyclesLen4 === 0, `Bethe tree C_2^{*24} must have ZERO 4-cycles, got ${betheCyclesLen4}`)
  assert(
    w24CyclesLen4Method1 === 192 && w24CyclesLen4Method2 === 192,
    `W_24 must have exactly 192 ordered 4-cycles, got M1=${w24CyclesLen4Method1}, M2=${w24CyclesLen4Method2}`
  )
  assert(unorderedFourCycles.size === 96, `W_24 must have 96 unordered 4-cycles, got ${unorderedFourCycles.size}`)

  // Constructive Escape: Surjective homomorphism pi : C_2^{*24} ->> W_24
  // Verify exact commutator kernel (192 ordered / 96 unordered killed) vs non-commuting pairs (360 ordered surviving)
  let quotientCommutingKilledOrdered = 0
  let quotientNonCommutingSurvivingOrdered = 0
  for (let a = 0; a < 24; a++) {
    for (let b = 0; b < 24; b++) {
      if (a === b) continue
      // Paired negative control: in C_2^{*24}, word [a, b, a, b] is reduced of length 4 (non-identity)
      const betheComm = stepFreeProduct(b, stepFreeProduct(a, stepFreeProduct(b, stepFreeProduct(a, []))))
      assert(betheComm.length === 4, `Commutator (${a},${b})^2 must stay reduced of length 4 in Bethe tree`)

      const Pab = at(at(pairProducts, a, 'P'), b, 'P[a][b]')
      assert(Pab !== undefined, 'Pab defined')
      const commImg = matMulInt(Pab, Pab)
      const isAdj = dot4(at(D4_ROOTS, a, 'D4'), at(D4_ROOTS, b, 'D4')) === 1
      if (isAdj) {
        assert(matEqInt(commImg, I5), `pi((s_${a} s_${b})^2) must equal I_5 for adjacent pair`)
        quotientCommutingKilledOrdered++
      } else {
        assert(!matEqInt(commImg, I5), `pi((s_${a} s_${b})^2) must be non-trivial for non-adjacent pair`)
        quotientNonCommutingSurvivingOrdered++
      }
    }
  }
  assert(quotientCommutingKilledOrdered === 192, `Expected 192 ordered commuting pairs killed`)
  assert(quotientNonCommutingSurvivingOrdered === 360, `Expected 360 ordered non-commuting pairs surviving`)

  return {
    betheWalksLen2,
    betheWalksLen3,
    betheWalksLen4,
    betheCyclesLen2To4: [betheCyclesLen2, betheCyclesLen3, betheCyclesLen4],
    w24CyclesLen2To4: [w24CyclesLen2, w24CyclesLen3, w24CyclesLen4Method1],
    w24UnorderedFourCycles: unorderedFourCycles.size,
    quotientCommutingKilledOrdered,
    quotientNonCommutingSurvivingOrdered,
  }
}

// ============================================================================
// WALL 4: 5D Wall-Bisection Obstruction & Constructive e_5^perp Length-3 Lift
// ============================================================================

interface Wall4Summary {
  readonly orthoplexFacetCount: number
  readonly c1Center: Vec6Int
  readonly bisectedAdjacentWalls: number
  readonly cellStabilizerOrder: number
  readonly negativeControl4DBisectedWalls: number
  readonly liftedWallsVerified: number
  readonly liftedMatrixEntriesMatched: number
  readonly liftedCommutatorsOrdered: number
  readonly liftedNonCommutatorsOrdered: number
  readonly negativeControlSingle5DWallsBreakingSlice: number
}

function buildReflection51Rat(u: Vec6Int): Rational[][] {
  const normSq = dot51Int(u, u)
  assert(normSq !== 0, 'Reflection normal must be non-null')
  const denom = BigInt(normSq)
  return Array.from({ length: 6 }, (_, row) =>
    Array.from({ length: 6 }, (_, col) => {
      const delta = row === col ? RAT_ONE : RAT_ZERO
      const ur = BigInt(at(u, row, 'u'))
      const uc = BigInt(at(u, col, 'u'))
      const mc = BigInt(at(METRIC_51_DIAG, col, 'METRIC_51_DIAG'))
      const term = rat(2n * ur * uc * mc, denom)
      return ratSub(delta, term)
    })
  )
}

function matMulRat(a: readonly (readonly Rational[])[], b: readonly (readonly Rational[])[]): Rational[][] {
  const n = a.length
  const out: Rational[][] = Array.from({ length: n }, () => new Array<Rational>(n).fill(RAT_ZERO))
  for (let i = 0; i < n; i++) {
    const aRow = at(a, i, 'aRow')
    const outRow = at(out, i, 'outRow')
    for (let j = 0; j < n; j++) {
      let acc = RAT_ZERO
      for (let k = 0; k < n; k++) {
        const prod = ratMul(at(aRow, k, 'a'), at(at(b, k, 'b'), j, 'b[k]'))
        acc = ratAdd(acc, prod)
      }
      outRow[j] = acc
    }
  }
  return out
}

function matVecRat(m: readonly (readonly Rational[])[], v: readonly Rational[]): Rational[] {
  return m.map((row) => {
    let acc = RAT_ZERO
    for (let k = 0; k < v.length; k++) {
      acc = ratAdd(acc, ratMul(at(row, k, 'row'), at(v, k, 'v')))
    }
    return acc
  })
}

function matEqRat(a: readonly (readonly Rational[])[], b: readonly (readonly Rational[])[]): boolean {
  if (a.length !== b.length) return false
  for (let i = 0; i < a.length; i++) {
    const ra = at(a, i, 'ra')
    const rb = at(b, i, 'rb')
    if (ra.length !== rb.length) return false
    for (let j = 0; j < ra.length; j++) {
      if (!ratEq(at(ra, j, 'ra[j]'), at(rb, j, 'rb[j]'))) return false
    }
  }
  return true
}

function matIdRat(dim: number): Rational[][] {
  return Array.from({ length: dim }, (_, i) => Array.from({ length: dim }, (_, j) => (i === j ? RAT_ONE : RAT_ZERO)))
}

function matTransposeRat(a: readonly (readonly Rational[])[]): Rational[][] {
  const n = a.length
  return Array.from({ length: n }, (_, j) => Array.from({ length: n }, (_, i) => at(at(a, i, 'a'), j, 'a[i]')))
}

function runWall4(): Wall4Summary {
  const I6 = matIdRat(6)
  const J51: Rational[][] = Array.from({ length: 6 }, (_, i) =>
    Array.from({ length: 6 }, (_, j) => (i === j ? rat(at(METRIC_51_DIAG, i, 'J51')) : RAT_ZERO))
  )

  // Part 4A: 5D {3,3,3,4,3} wall-bisection obstruction
  // Enumerate all 32 5-orthoplex facet normals u_eps = (eps_0..eps_4; 1), <u_eps, u_eps> = 4
  const facets5D: Vec6Int[] = []
  for (let mask = 0; mask < 32; mask++) {
    const u: Vec6Int = [
      ((mask >> 0) & 1) === 0 ? 1 : -1,
      ((mask >> 1) & 1) === 0 ? 1 : -1,
      ((mask >> 2) & 1) === 0 ? 1 : -1,
      ((mask >> 3) & 1) === 0 ? 1 : -1,
      ((mask >> 4) & 1) === 0 ? 1 : -1,
      1,
    ]
    assert(dot51Int(u, u) === 4, `5D orthoplex facet norm must equal 4`)
    facets5D.push(u)
  }
  assert(facets5D.length === 32, 'Expected 32 5-orthoplex facets')

  const c0: Vec6Int = [0, 0, 0, 0, 0, 2]
  const c0Rat: readonly Rational[] = c0.map((x) => rat(x))
  const u0: Vec6Int = [1, 1, 1, 1, 1, 1]
  const Ru0 = buildReflection51Rat(u0)
  assert(matEqRat(matMulRat(Ru0, Ru0), I6), 'R_{u0}^2 = I_6')

  const c1Rat = matVecRat(Ru0, c0Rat)
  const expectedC1: Vec6Int = [1, 1, 1, 1, 1, 3]
  for (let i = 0; i < 6; i++) {
    const val = at(c1Rat, i, 'c1Rat')
    assert(val.d === 1n && val.n === BigInt(at(expectedC1, i, 'expectedC1')), `c1 coordinate ${i} mismatch`)
  }

  let bisectedAdjacentWalls = 0
  const stabGenerators: Rational[][][] = []
  for (let k = 0; k < 5; k++) {
    const ukArr: [number, number, number, number, number, number] = [1, 1, 1, 1, 1, 1]
    ukArr[k] = -1
    const uk: Vec6Int = ukArr
    assert(dot51Int(u0, uk) === 2, `120 deg dihedral requires <u0, u_${k}> = +2`)
    assert(dot51Int(expectedC1, uk) === 0, `c1 must lie directly on adjacent wall u_${k}^perp`)
    bisectedAdjacentWalls++

    const Ruk = buildReflection51Rat(uk)
    const conj = matMulRat(Ru0, matMulRat(Ruk, Ru0))
    // Verify conj = diag(..., -1 at k, ...) fixing c0
    for (let i = 0; i < 6; i++) {
      for (let j = 0; j < 6; j++) {
        const expected = i !== j ? RAT_ZERO : i === k ? rat(-1) : RAT_ONE
        assert(ratEq(at(at(conj, i, 'conj'), j, 'conj[i]'), expected), `R_u0 R_uk R_u0 must flip axis ${k}`)
      }
    }
    const conjC0 = matVecRat(conj, c0Rat)
    for (let i = 0; i < 6; i++) {
      assert(ratEq(at(conjC0, i, 'conjC0'), at(c0Rat, i, 'c0Rat')), `Stabilizer generator ${k} must fix c0`)
    }
    stabGenerators.push(conj)
  }
  assert(bisectedAdjacentWalls === 5, 'All 5 adjacent walls bisected')

  // Generate full subgroup <S_0..S_4> = C_2^5 and verify exact order 32 stabilizing c0
  const stabElements = new Set<string>()
  for (let mask = 0; mask < 32; mask++) {
    let prod = I6
    for (let k = 0; k < 5; k++) {
      if (((mask >> k) & 1) === 1) {
        prod = matMulRat(prod, at(stabGenerators, k, 'stabGenerators'))
      }
    }
    const imgC0 = matVecRat(prod, c0Rat)
    for (let i = 0; i < 6; i++) {
      assert(ratEq(at(imgC0, i, 'imgC0'), at(c0Rat, i, 'c0Rat')), `C_2^5 element ${mask} must fix c0`)
    }
    const diagKey = Array.from({ length: 6 }, (_, i) => at(at(prod, i, 'p'), i, 'p[i]').n.toString()).join(',')
    stabElements.add(diagKey)
  }
  assert(stabElements.size === 32, `Expected C_2^5 cell stabilizer of order 32, got ${stabElements.size}`)

  // Paired Negative Control (4D {3,4,3,4} has ZERO wall bisection)
  const c0_4D: Vec5 = [0, 0, 0, 0, 1]
  const r0 = at(D4_ROOTS, 0, 'D4')
  const n0_4D: Vec5 = [r0[0], r0[1], r0[2], r0[3], 1]
  const ip0 = dot41(n0_4D, c0_4D)
  const c1_4D: Vec5 = [
    c0_4D[0] - 2 * ip0 * n0_4D[0],
    c0_4D[1] - 2 * ip0 * n0_4D[1],
    c0_4D[2] - 2 * ip0 * n0_4D[2],
    c0_4D[3] - 2 * ip0 * n0_4D[3],
    c0_4D[4] - 2 * ip0 * n0_4D[4],
  ]
  let negativeControl4DBisectedWalls = 0
  let adj4DCount = 0
  for (let b = 0; b < 24; b++) {
    if (dot4(r0, at(D4_ROOTS, b, 'D4')) !== 1) continue
    adj4DCount++
    const rb = at(D4_ROOTS, b, 'D4')
    const nb: Vec5 = [rb[0], rb[1], rb[2], rb[3], 1]
    const pairVal = dot41(c1_4D, nb)
    if (pairVal === 0) negativeControl4DBisectedWalls++
    assert(pairVal === -1, `4D {3,4,3,4} c1 must stay strictly inside neighbor (<c1, n_b> = -1), got ${pairVal}`)
  }
  assert(adj4DCount === 8 && negativeControl4DBisectedWalls === 0, '4D {3,4,3,4} has 8 adjacent walls and 0 bisections')

  // Part 4B: Constructive e_5^perp length-3 conjugate lift F_a = R_{u_+(a)} R_{u_-(a)} R_{u_+(a)} across ALL 24 walls
  const e4Rat: readonly Rational[] = [RAT_ZERO, RAT_ZERO, RAT_ZERO, RAT_ZERO, RAT_ONE, RAT_ZERO]
  const sliceIndices: readonly number[] = [0, 1, 2, 3, 5]
  const liftedIntMatrices: number[][][] = []
  let liftedMatrixEntriesMatched = 0
  let negativeControlSingle5DWallsBreakingSlice = 0

  for (let a = 0; a < 24; a++) {
    const r = at(D4_ROOTS, a, 'D4')
    const uPlusArr: [number, number, number, number, number, number] = [0, 0, 0, 0, 1, 1]
    const uMinusArr: [number, number, number, number, number, number] = [0, 0, 0, 0, -1, 1]
    for (let idx = 0; idx < 4; idx++) {
      const ri = at(r, idx, 'r')
      if (ri !== 0) {
        uPlusArr[idx] = ri
        uMinusArr[idx] = ri
      } else {
        uPlusArr[idx] = 1
        uMinusArr[idx] = -1
      }
    }
    const uPlus: Vec6Int = uPlusArr
    const uMinus: Vec6Int = uMinusArr

    // Check 1: norms = 4 and inner product = -2
    assert(dot51Int(uPlus, uPlus) === 4 && dot51Int(uMinus, uMinus) === 4, `u_+/u_- norm = 4 at wall ${a}`)
    assert(dot51Int(uPlus, uMinus) === -2, `<u_+, u_-> = -2 at wall ${a}`)

    // Check 2: u_+ + u_- = 2 (r_a, 0, 1)
    const expectedSum: Vec6Int = [2 * r[0], 2 * r[1], 2 * r[2], 2 * r[3], 0, 2]
    for (let i = 0; i < 6; i++) {
      assert(at(uPlus, i, 'u+') + at(uMinus, i, 'u-') === at(expectedSum, i, 'sum'), `u_+ + u_- mismatch at wall ${a}`)
    }

    // Check 3: Exact braid (R_{u_+} R_{u_-})^3 = I_6 and dual-method F_a = R_+ R_- R_+ = R_- R_+ R_-
    const Rplus = buildReflection51Rat(uPlus)
    const Rminus = buildReflection51Rat(uMinus)
    const prodPM = matMulRat(Rplus, Rminus)
    const braidCube = matMulRat(prodPM, matMulRat(prodPM, prodPM))
    assert(matEqRat(braidCube, I6), `Braid (R_+ R_-)^3 = I_6 failed at wall ${a}`)

    const Fa = matMulRat(Rplus, matMulRat(Rminus, Rplus))
    const FaDual = matMulRat(Rminus, matMulRat(Rplus, Rminus))
    assert(matEqRat(Fa, FaDual), `Dual-method braid equality R_+ R_- R_+ = R_- R_+ R_- failed at wall ${a}`)

    // Paired negative control: single 5D wall R_{u_+(a)} does NOT fix e_4 (leaves e_5^perp and is non-integral)
    const singleImgE4 = matVecRat(Rplus, e4Rat)
    const singleFixesE4 = singleImgE4.every((v, idx) => ratEq(v, at(e4Rat, idx, 'e4')))
    assert(!singleFixesE4, `Single 5D wall ${a} unexpectedly fixed e_4`)
    negativeControlSingle5DWallsBreakingSlice++

    // Check 4: F_a is strictly integral (GL(6, Z)) and O(5,1; Z)-orthogonal
    const FaInt: number[][] = Array.from({ length: 6 }, (_, i) =>
      Array.from({ length: 6 }, (_, j) => {
        const entry = at(at(Fa, i, 'Fa'), j, 'Fa[i]')
        assert(entry.d === 1n, `F_${a}[${i}][${j}] must be integral, got ${entry.n}/${entry.d}`)
        return Number(entry.n)
      })
    )
    assert(matEqRat(matMulRat(matMulRat(matTransposeRat(Fa), J51), Fa), J51), `F_${a} preserves J_{5,1}`)
    assert(matEqRat(matMulRat(Fa, Fa), I6), `F_${a}^2 = I_6`)

    // Check 5: F_a(e_4) = e_4 (preserves e_5^perp)
    const imgE4 = matVecRat(Fa, e4Rat)
    for (let i = 0; i < 6; i++) {
      assert(ratEq(at(imgE4, i, 'imgE4'), at(e4Rat, i, 'e4')), `F_${a}(e_4) = e_4 failed at coord ${i}`)
    }

    // Check 6: Restriction of F_a to indices {0, 1, 2, 3, 5} equals exact 5x5 W_24 reflection R_a entry-for-entry
    const Ra = at(W24_MATRICES, a, 'W24')
    for (let i = 0; i < 5; i++) {
      const si = at(sliceIndices, i, 'slice')
      for (let j = 0; j < 5; j++) {
        const sj = at(sliceIndices, j, 'slice')
        assert(
          at(at(FaInt, si, 'FaInt'), sj, 'FaInt[si]') === at(at(Ra, i, 'Ra'), j, 'Ra[i]'),
          `Slice restriction of F_${a} disagrees with R_${a} at (${i},${j})`
        )
        liftedMatrixEntriesMatched++
      }
    }

    liftedIntMatrices.push(FaInt)
  }

  // Check 7: All 192 ordered (96 unordered) 4D commutators hold in GL(6, Z) and all 360 non-commuting pairs fail
  let liftedCommutatorsOrdered = 0
  let liftedNonCommutatorsOrdered = 0
  for (let a = 0; a < 24; a++) {
    const Fa = at(liftedIntMatrices, a, 'lifted')
    for (let b = 0; b < 24; b++) {
      if (a === b) continue
      const Fb = at(liftedIntMatrices, b, 'lifted')
      const commutes = matEqInt(matMulInt(Fa, Fb), matMulInt(Fb, Fa))
      const isAdj = dot4(at(D4_ROOTS, a, 'D4'), at(D4_ROOTS, b, 'D4')) === 1
      assert(commutes === isAdj, `Lifted commutation mismatch for pair (${a}, ${b})`)
      if (commutes) liftedCommutatorsOrdered++
      else liftedNonCommutatorsOrdered++
    }
  }
  assert(liftedCommutatorsOrdered === 192 && liftedNonCommutatorsOrdered === 360, 'Lifted commutator census mismatch')

  return {
    orthoplexFacetCount: facets5D.length,
    c1Center: expectedC1,
    bisectedAdjacentWalls,
    cellStabilizerOrder: stabElements.size,
    negativeControl4DBisectedWalls,
    liftedWallsVerified: liftedIntMatrices.length,
    liftedMatrixEntriesMatched,
    liftedCommutatorsOrdered,
    liftedNonCommutatorsOrdered,
    negativeControlSingle5DWallsBreakingSlice,
  }
}

// ============================================================================
// WALL 5: Unitary Erasure Impossibility & Constructive Stinespring / Landauer Rescue
// ============================================================================

interface LossyCaseResult {
  readonly label: string
  readonly n: number
  readonly rank: number
  readonly sigmaMin: number
  readonly minUnitaryFrobSq: number
  readonly dilationUnitaryExact: boolean
  readonly reducedBathEntropyBits: number
  readonly avgCondBathEntropyBits: number
  readonly systemEntropyDropBits: number
}

interface Wall5Summary {
  readonly cases: readonly LossyCaseResult[]
  readonly bijectiveBaselineDistSq: number
  readonly negativeControlSmallBathChecks: readonly {
    readonly label: string
    readonly n: number
    readonly bathDim: number
    readonly maxFiber: number
    readonly totalCandidateMaps: number
    readonly validInjectiveMaps: number
  }[]
}

// Deterministic Jacobi eigensolver for real symmetric matrices (zero randomness, strict convergence guard).
function jacobiSymmetricEigen(matrix: readonly (readonly number[])[]): {
  readonly eigenvalues: number[]
  readonly eigenvectors: number[][] // columns are orthonormal eigenvectors
} {
  const n = matrix.length
  const A: number[][] = matrix.map((row) => [...row])
  const V: number[][] = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 1 : 0)))

  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      assert(
        Math.abs(at(at(A, i, 'A'), j, 'Aij') - at(at(A, j, 'A'), i, 'Aji')) < 1e-13,
        'Jacobi input must be symmetric'
      )
    }
  }

  let converged = false
  for (let sweep = 0; sweep < JACOBI_SWEEP_LIMIT; sweep++) {
    let maxOff = 0
    for (let p = 0; p < n; p++) {
      for (let q = p + 1; q < n; q++) {
        const apq = Math.abs(at(at(A, p, 'A'), q, 'Apq'))
        if (apq > maxOff) maxOff = apq
      }
    }
    if (maxOff <= JACOBI_OFFDIAG_TOL) {
      converged = true
      break
    }
    for (let p = 0; p < n; p++) {
      for (let q = p + 1; q < n; q++) {
        const apq = at(at(A, p, 'A'), q, 'Apq')
        if (Math.abs(apq) <= JACOBI_OFFDIAG_TOL) continue
        const app = at(at(A, p, 'A'), p, 'App')
        const aqq = at(at(A, q, 'A'), q, 'Aqq')
        const tau = (aqq - app) / (2 * apq)
        const t = tau >= 0 ? 1 / (tau + Math.sqrt(1 + tau * tau)) : -1 / (-tau + Math.sqrt(1 + tau * tau))
        const c = 1 / Math.sqrt(1 + t * t)
        const s = t * c
        assertFinite(c, 'jacobi c')
        assertFinite(s, 'jacobi s')

        for (let k = 0; k < n; k++) {
          if (k === p || k === q) continue
          const akp = at(at(A, k, 'A'), p, 'Akp')
          const akq = at(at(A, k, 'A'), q, 'Akq')
          const newP = c * akp - s * akq
          const newQ = s * akp + c * akq
          at(A, k, 'A')[p] = newP
          at(A, p, 'A')[k] = newP
          at(A, k, 'A')[q] = newQ
          at(A, q, 'A')[k] = newQ
        }
        at(A, p, 'A')[p] = app - t * apq
        at(A, q, 'A')[q] = aqq + t * apq
        at(A, p, 'A')[q] = 0
        at(A, q, 'A')[p] = 0

        for (let k = 0; k < n; k++) {
          const vkp = at(at(V, k, 'V'), p, 'Vkp')
          const vkq = at(at(V, k, 'V'), q, 'Vkq')
          at(V, k, 'V')[p] = c * vkp - s * vkq
          at(V, k, 'V')[q] = s * vkp + c * vkq
        }
      }
    }
  }
  assert(converged, 'Jacobi symmetric eigensolver failed to converge within sweep limit')

  const eigenvalues = Array.from({ length: n }, (_, i) => at(at(A, i, 'A'), i, 'Aii'))
  return { eigenvalues, eigenvectors: V }
}

function vonNeumannEntropyBits(density: readonly (readonly number[])[]): number {
  const { eigenvalues } = jacobiSymmetricEigen(density)
  let trace = 0
  let entropy = 0
  for (const lam of eigenvalues) {
    assert(lam > -1e-12, `Density matrix has negative eigenvalue: ${lam}`)
    trace += lam
    if (lam > 1e-13) {
      entropy -= lam * Math.log2(lam)
    }
  }
  assert(Math.abs(trace - 1) < FLOAT_CROSSCHECK_TOL, `Density matrix trace must equal 1, got ${trace}`)
  assertFinite(entropy, 'vonNeumannEntropyBits')
  return entropy
}

function buildTransitionMatrix(n: number, f: (x: number) => number): number[][] {
  const M: number[][] = Array.from({ length: n }, () => new Array<number>(n).fill(0))
  for (let x = 0; x < n; x++) {
    const y = f(x)
    assert(Number.isInteger(y) && y >= 0 && y < n, `f(${x})=${y} out of Fin ${n}`)
    at(M, y, 'M')[x] = 1
  }
  return M
}

function countValidBathAssignments(n: number, bathDim: number, f: (x: number) => number): {
  readonly total: number
  readonly valid: number
} {
  const total = bathDim ** n
  let valid = 0
  for (let code = 0; code < total; code++) {
    let rem = code
    const seen = new Set<string>()
    let injective = true
    for (let x = 0; x < n; x++) {
      const gVal = rem % bathDim
      rem = Math.floor(rem / bathDim)
      const pairKey = `${f(x)},${gVal}`
      if (seen.has(pairKey)) {
        injective = false
        break
      }
      seen.add(pairKey)
    }
    if (injective) valid++
  }
  return { total, valid }
}

function runWall5(): Wall5Summary {
  const lossySpecs: readonly { readonly label: string; readonly n: number; readonly f: (x: number) => number }[] = [
    { label: 'n=2 total reset f(x)=0', n: 2, f: () => 0 },
    { label: 'n=3 total reset f(x)=0', n: 3, f: () => 0 },
    { label: 'n=3 partial collision [0,0,2]', n: 3, f: (x) => (x === 2 ? 2 : 0) },
    { label: 'n=4 total reset f(x)=0', n: 4, f: () => 0 },
    { label: 'n=4 2-to-1 parity f(x)=x mod 2', n: 4, f: (x) => x % 2 },
    { label: 'n=4 partial collision [0,0,1,2]', n: 4, f: (x) => (x <= 1 ? 0 : x - 1) },
    { label: 'n=6 total reset f(x)=0', n: 6, f: () => 0 },
    { label: 'n=6 3-to-1 parity f(x)=x mod 2', n: 6, f: (x) => x % 2 },
    { label: 'n=6 2-to-1 mod-3 f(x)=x mod 3', n: 6, f: (x) => x % 3 },
  ]

  const cases: LossyCaseResult[] = []

  for (const spec of lossySpecs) {
    const { label, n, f } = spec
    const M = buildTransitionMatrix(n, f)
    const MT = matTransposeInt(M)
    const G = matMulInt(MT, M)
    const In = matIdInt(n)

    // Exact fiber sizes k_y = |f^{-1}(y)|
    const fibers: number[][] = Array.from({ length: n }, () => [])
    for (let x = 0; x < n; x++) {
      at(fibers, f(x), 'fibers').push(x)
    }
    const fiberSizes = fibers.map((arr) => arr.length)
    const imageSize = fiberSizes.filter((k) => k > 0).length
    assert(imageSize < n, `Lossy spec "${label}" must be non-injective`)

    // Part 5A: No-go verification (exact matrix + dual-method analytic vs Jacobi SVD)
    assert(!matEqInt(G, In), `M_f^T M_f must differ from I_${n} for lossy "${label}"`)

    // Analytic singular values are exact sqrt(k_y) sorted ascending
    const analyticSigmas = fiberSizes.map((k) => Math.sqrt(k)).sort((a, b) => a - b)

    // Independent numerical singular values via Jacobi diagonalization of G = M_f^T M_f
    const { eigenvalues: gramEigs } = jacobiSymmetricEigen(G)
    const jacobiSigmas = gramEigs
      .map((lam) => {
        assert(lam > -1e-12, `Gram matrix M^T M cannot have negative eigenvalue: ${lam}`)
        return lam <= 1e-13 ? 0 : Math.sqrt(lam)
      })
      .sort((a, b) => a - b)

    let numericRank = 0
    for (let i = 0; i < n; i++) {
      const sA = at(analyticSigmas, i, 'analyticSigmas')
      const sJ = at(jacobiSigmas, i, 'jacobiSigmas')
      assert(Math.abs(sA - sJ) < FLOAT_CROSSCHECK_TOL, `SVD dual-method mismatch on "${label}": ${sA} vs ${sJ}`)
      if (sJ > 1e-10) numericRank++
    }
    assert(numericRank === imageSize && numericRank < n, `Rank mismatch on "${label}"`)
    const sigmaMin = at(analyticSigmas, 0, 'sigmaMin')
    assert(sigmaMin === 0, `Lossy map "${label}" must have sigma_min = 0`)

    // Minimum Frobenius distance squared to U(n): sum_i (sigma_i - 1)^2 = 2n - 2 sum_y sqrt(k_y) > 0
    const minUnitaryFrobSq = analyticSigmas.reduce((acc, s) => acc + (s - 1) * (s - 1), 0)
    const algebraicFrobSq = 2 * n - 2 * fiberSizes.reduce((acc, k) => acc + Math.sqrt(k), 0)
    assert(Math.abs(minUnitaryFrobSq - algebraicFrobSq) < FLOAT_CROSSCHECK_TOL, 'Unitary distance dual-method check')
    assert(minUnitaryFrobSq > 0, `Lossy map "${label}" must have strictly positive distance to U(${n})`)

    // Part 5B: Constructive Stinespring Dilation V |x, b> = |(f(x) + b) mod n, x> on Fin n x Fin n
    const dim = n * n
    const V: number[][] = Array.from({ length: dim }, () => new Array<number>(dim).fill(0))
    const phi = (x: number, b: number): readonly [number, number] => [(f(x) + b) % n, x]
    const phiInv = (u: number, v: number): readonly [number, number] => [v, (((u - f(v)) % n) + n) % n]

    // Dual-method unitarity check 1: exact two-sided bijection phiInv(phi(x,b))=(x,b) and phi(phiInv(u,v))=(u,v)
    for (let x = 0; x < n; x++) {
      for (let b = 0; b < n; b++) {
        const [u, v] = phi(x, b)
        const [xBack, bBack] = phiInv(u, v)
        assert(xBack === x && bBack === b, `phiInv(phi(${x},${b})) round-trip failed`)
        const [uBack, vBack] = phi(xBack, bBack)
        assert(uBack === u && vBack === v, `phi(phiInv(${u},${v})) round-trip failed`)
        at(V, u * n + v, 'V')[x * n + b] = 1
      }
    }

    // Dual-method unitarity check 2: exact integer matrix products V^T V = V V^T = I_{n^2}
    const VT = matTransposeInt(V)
    const Idim = matIdInt(dim)
    assert(matEqInt(matMulInt(VT, V), Idim), `V^T V = I_${dim} failed on "${label}"`)
    assert(matEqInt(matMulInt(V, VT), Idim), `V V^T = I_${dim} failed on "${label}"`)

    // Verify exact implementation on fresh zero bath: V |x, 0> = |f(x), x>
    for (let x = 0; x < n; x++) {
      const colIdx = x * n + 0
      const expectedRow = f(x) * n + x
      for (let row = 0; row < dim; row++) {
        assert(at(at(V, row, 'V'), colIdx, 'V[row][col]') === (row === expectedRow ? 1 : 0), `V|${x},0> check`)
      }
    }

    // Part 5C: Exact density-matrix Landauer entropy accounting
    // rho_in = (1/n) I_n (x) |0><0|; rho_out = V rho_in V^T
    const rhoOut: number[][] = Array.from({ length: dim }, () => new Array<number>(dim).fill(0))
    for (let x = 0; x < n; x++) {
      const outIdx = f(x) * n + x
      at(rhoOut, outIdx, 'rhoOut')[outIdx] = 1 / n
    }
    // Cross-check rhoOut directly against explicit matrix product V * rho_in * V^T
    for (let r = 0; r < dim; r++) {
      for (let c = 0; c < dim; c++) {
        let sum = 0
        for (let x = 0; x < n; x++) {
          const inIdx = x * n + 0
          sum += (at(at(V, r, 'V'), inIdx, 'Vr') * at(at(V, c, 'V'), inIdx, 'Vc')) / n
        }
        assert(Math.abs(sum - at(at(rhoOut, r, 'rhoOut'), c, 'rhoOut')) < FLOAT_CROSSCHECK_TOL, 'V rho_in V^T check')
      }
    }

    // Reduced bath state rho_bath = Tr_sys(rho_out)
    const rhoBath: number[][] = Array.from({ length: n }, (_, b1) =>
      Array.from({ length: n }, (_, b2) => {
        let s = 0
        for (let y = 0; y < n; y++) s += at(at(rhoOut, y * n + b1, 'rhoOut'), y * n + b2, 'rhoOut')
        return s
      })
    )
    const reducedBathEntropyBits = vonNeumannEntropyBits(rhoBath)
    assert(
      Math.abs(reducedBathEntropyBits - Math.log2(n)) < FLOAT_CROSSCHECK_TOL,
      `Reduced bath entropy must equal log2(${n})`
    )

    // Reduced output system state rho_sys = Tr_bath(rho_out)
    const rhoSys: number[][] = Array.from({ length: n }, (_, y1) =>
      Array.from({ length: n }, (_, y2) => {
        let s = 0
        for (let b = 0; b < n; b++) s += at(at(rhoOut, y1 * n + b, 'rhoOut'), y2 * n + b, 'rhoOut')
        return s
      })
    )
    const outSysEntropyBits = vonNeumannEntropyBits(rhoSys)
    const systemEntropyDropBits = Math.log2(n) - outSysEntropyBits

    // Conditioned on every output y in im(f), verify conditional bath rank = k_y and S(rho_{bath|y}) = log2(k_y)
    let avgCondBathEntropyBits = 0
    for (let y = 0; y < n; y++) {
      const ky = at(fiberSizes, y, 'fiberSizes')
      if (ky === 0) continue
      const py = ky / n
      const rhoCondBath: number[][] = Array.from({ length: n }, (_, b1) =>
        Array.from({ length: n }, (_, b2) => at(at(rhoOut, y * n + b1, 'rhoOut'), y * n + b2, 'rhoOut') / py)
      )
      const { eigenvalues: condEigs } = jacobiSymmetricEigen(rhoCondBath)
      const condRank = condEigs.filter((lam) => lam > 1e-10).length
      assert(condRank === ky, `Conditional bath rank at y=${y} must equal k_y=${ky}, got ${condRank}`)
      const condEntropy = vonNeumannEntropyBits(rhoCondBath)
      assert(
        Math.abs(condEntropy - Math.log2(ky)) < FLOAT_CROSSCHECK_TOL,
        `Conditional bath entropy at y=${y} must equal log2(${ky}), got ${condEntropy}`
      )
      avgCondBathEntropyBits += py * condEntropy
    }

    // Exact Landauer conservation identity: average conditional bath entropy === system entropy drop
    assert(
      Math.abs(avgCondBathEntropyBits - systemEntropyDropBits) < FLOAT_CROSSCHECK_TOL,
      `Landauer balance mismatch on "${label}": bath=${avgCondBathEntropyBits} vs drop=${systemEntropyDropBits}`
    )

    cases.push({
      label,
      n,
      rank: numericRank,
      sigmaMin,
      minUnitaryFrobSq,
      dilationUnitaryExact: true,
      reducedBathEntropyBits,
      avgCondBathEntropyBits,
      systemEntropyDropBits,
    })
  }

  // Positive/bijective baseline: cyclic shift f(x) = (x + 1) mod 4 is ALREADY unitary (0 distance, 0 bath cost)
  const shiftM = buildTransitionMatrix(4, (x) => (x + 1) % 4)
  assert(matEqInt(matMulInt(matTransposeInt(shiftM), shiftM), matIdInt(4)), 'Bijective baseline must be unitary')
  const { eigenvalues: shiftEigs } = jacobiSymmetricEigen(matMulInt(matTransposeInt(shiftM), shiftM))
  const bijectiveBaselineDistSq = shiftEigs.reduce((acc, lam) => acc + (Math.sqrt(lam) - 1) ** 2, 0)
  assert(bijectiveBaselineDistSq < FLOAT_CROSSCHECK_TOL, `Bijective baseline distance to U(4) must be 0`)

  // Part 5D: Paired Negative Controls — too-small bath m < max_y |f^{-1}(y)| fails by pigeonhole,
  // while exact threshold m = max_y |f^{-1}(y)| succeeds!
  const smallBathSpecs: readonly {
    readonly label: string
    readonly n: number
    readonly bathDim: number
    readonly maxFiber: number
    readonly f: (x: number) => number
    readonly expectValid: number
  }[] = [
    { label: 'n=4 reset f(x)=0, m=2 < 4 (FAIL)', n: 4, bathDim: 2, maxFiber: 4, f: () => 0, expectValid: 0 },
    { label: 'n=4 reset f(x)=0, m=3 < 4 (FAIL)', n: 4, bathDim: 3, maxFiber: 4, f: () => 0, expectValid: 0 },
    { label: 'n=4 parity f(x)=x%2, m=1 < 2 (FAIL)', n: 4, bathDim: 1, maxFiber: 2, f: (x) => x % 2, expectValid: 0 },
    { label: 'n=4 parity f(x)=x%2, m=2 = 2 (PASS)', n: 4, bathDim: 2, maxFiber: 2, f: (x) => x % 2, expectValid: 4 },
  ]

  const negativeControlSmallBathChecks: {
    label: string
    n: number
    bathDim: number
    maxFiber: number
    totalCandidateMaps: number
    validInjectiveMaps: number
  }[] = []

  for (const s of smallBathSpecs) {
    const res = countValidBathAssignments(s.n, s.bathDim, s.f)
    assert(
      res.valid === s.expectValid,
      `Small-bath control "${s.label}" expected ${s.expectValid} valid maps, got ${res.valid}`
    )
    negativeControlSmallBathChecks.push({
      label: s.label,
      n: s.n,
      bathDim: s.bathDim,
      maxFiber: s.maxFiber,
      totalCandidateMaps: res.total,
      validInjectiveMaps: res.valid,
    })
  }

  // Verify the tight-threshold m = 2 dilation on n = 4 parity f(x) = x % 2 lifts to an exact 8x8 unitary!
  const Vtight: number[][] = Array.from({ length: 8 }, () => new Array<number>(8).fill(0))
  for (let x = 0; x < 4; x++) {
    for (let b = 0; b < 2; b++) {
      // Invertible map on Fin 4 x Fin 2: (x, b) -> (y = (x % 2) + 2*((b + floor(x/2)) % 2)? )
      // Wait: to keep system output strictly f(x) = x % 2 at b = 0, map:
      //   outSys = ((x % 2) + 2 * b) % 4, outBath = Math.floor(x / 2)
      // Check b = 0: outSys = x % 2 = f(x), outBath = floor(x / 2)!
      // Check bijection: x = (outSys % 2) + 2 * outBath, b = Math.floor(outSys / 2)!
      const outSys = (x % 2) + 2 * b
      const outBath = Math.floor(x / 2)
      at(Vtight, outSys * 2 + outBath, 'Vtight')[x * 2 + b] = 1
    }
  }
  assert(
    matEqInt(matMulInt(matTransposeInt(Vtight), Vtight), matIdInt(8)),
    'Tight threshold m=2 Stinespring dilation on n=4 parity must be an exact 8x8 unitary'
  )

  return {
    cases,
    bijectiveBaselineDistSq,
    negativeControlSmallBathChecks,
  }
}

// ============================================================================
// MAIN EXECUTION & VERBATIM REPORT
// ============================================================================

const w1 = runWall1()
const w2 = runWall2()
const w3 = runWall3()
const w4 = runWall4()
const w5 = runWall5()

console.log('=== DETERMINISTIC LAB DISCLOSURE (pathways-no-go-walls.ts) ===')
console.log('PRNGs: NONE (0 random calls) | Timestamps: NONE | Silent Clamps: NONE (fail-closed assertions)')
console.log('Parameter Count Disclosure: k_continuous = 0, k_discrete = 0 (zero fitted parameters; exhaustive/grid verification)')
console.log(`Metric Signatures: R^{4,1} = diag(${METRIC_41_DIAG.join(',')}) | R^{5,1} = diag(${METRIC_51_DIAG.join(',')})`)
console.log(`Secondary Float Cross-Check Tolerance: ${FLOAT_CROSSCHECK_TOL.toExponential(0)} (all algebraic/group/BigInt checks exact)`)

console.log('\n=== WALL 1: FIXED-POINT TRAP & EXOGENOUS TERNARY BIFURCATION ({0} -/-> {-1, 0, +1}) ===')
console.log(
  `Neutral-preserving orbit lock (steps 0..${w1.orbitMaxLengthChecked}): ` +
    w1.neutralPreservingCounts.map((c) => `k=${c.k}: ${c.mapCount} maps -> |Orbit|=${c.maxOrbitSize}`).join(' | ')
)
console.log('k | k^k maps | inv(r(0)=0) | contrast(a!=0,r(a)!=a) | fix-only-0')
console.log('--+----------+-------------+------------------------+-----------')
for (const row of w1.involutionCensus) {
  console.log(
    `${String(row.k).padStart(1)} | ${String(row.totalMaps).padStart(8)} | ` +
      `${String(row.involutionsFixingZero).padStart(11)} | ${String(row.involutionsWithContrast).padStart(22)} | ` +
      `${String(row.involutionsFixingOnlyZero).padStart(10)}`
  )
}
console.log(
  `Constructive Escape: exogenous witness (a!=0, r(a)!=a) forces |A| >= 3, unique min cardinality 3 on {-1, 0, +1}`
)
console.log(
  `Paired Negative Controls (k=2): drop r(0)=0 -> ${w1.negativeControlBreakNeutralOnK2} swap involution | ` +
    `drop r^2=id -> ${w1.negativeControlDropInvolutionOnK2} irreversible collapse`
)

console.log('\n=== WALL 2: GENERAL (L, C) QUASI-ISOMETRY VOLUME-GROWTH OBSTRUCTION (FLAT Z^d / D4 -/-> {3,4,3,4}) ===')
console.log(`Exact {3,4,3,4} 5x5 BFS shells (r=0..3): [${w2.bfsShells0To3.join(', ')}] (matches Steinberg G(t) = (1+t)^3/(1-21t+51t^2-23t^3))`)
console.log(`Exact Steinberg |dB_3434(20)| = ${at(w2.steinbergShells0To20, 20, 's20').toString()} | |B_3434(20)| = ${at(w2.steinbergBalls0To20, 20, 'b20').toString()}`)
console.log(`Lower Bound Verified: |dB_3434(r)| >= 18^r and |B_3434(r)| >= 18^r for all r=0..20 | lambda_3434 = ${w2.lambda3434.toFixed(12)}`)
console.log(
  `No-Go Grid Sweep: ${w2.gridTupleCount} tuples (d in 1..6, L in {1,2,5,10}, C in {0,1,5,20}, K in {1,10,100}, M in {1,4,16}) -> ` +
    `ALL BLOCKED (max exact minimal crossover r_min = ${w2.gridMaxRMin})`
)
console.log(
  `Exact BigInt Lean Witness Formula: ${w2.smallWitnessTupleCount}/${w2.smallWitnessTupleCount} small tuples verified directly ` +
    `(max direct BigInt exponent r_witness = ${w2.smallWitnessMaxR.toString()})`
)
const r1 = at(w2.negativeControlRatioR1To15, 0, 'r1')
const r5 = at(w2.negativeControlRatioR1To15, 4, 'r5')
const r10 = at(w2.negativeControlRatioR1To15, 9, 'r10')
const r15 = at(w2.negativeControlRatioR1To15, 14, 'r15')
console.log(
  `Paired Negative Control (Flat Z^4 <-> Flat D4, (L=2,C=0) bi-Lipschitz): ${w2.negativeControlBiLipschitzPairsChecked} points verified | ` +
    `|B_D4(r)|/|B_Z4(r)|: r=1 -> ${r1.ratioD4OverZ4.toFixed(4)}, r=5 -> ${r5.ratioD4OverZ4.toFixed(4)}, ` +
    `r=10 -> ${r10.ratioD4OverZ4.toFixed(4)}, r=15 -> ${r15.ratioD4OverZ4.toFixed(4)} (asymptotic 6.0000)`
)

console.log('\n=== WALL 3: ACYCLIC BETHE-TREE NON-ISOMORPHISM (C_2^{*24} -/-> W_24) ===')
console.log(
  `Non-backtracking walks checked: len-2 = ${w3.betheWalksLen2}, len-3 = ${w3.betheWalksLen3}, len-4 = ${w3.betheWalksLen4}`
)
console.log(
  `Closed cycles (len 2, 3, 4): C_2^{*24} = [${w3.betheCyclesLen2To4.join(', ')}] (girth = inf) | ` +
    `W_24 = [${w3.w24CyclesLen2To4.join(', ')}] (${w3.w24UnorderedFourCycles} unordered 4-cycles, girth = 4)`
)
console.log(
  `Constructive Quotient Escape pi: C_2^{*24} ->> W_24: kills ${w3.quotientCommutingKilledOrdered} ordered (${w3.w24UnorderedFourCycles} unordered) ` +
    `adjacent commutators, preserves ${w3.quotientNonCommutingSurvivingOrdered} ordered non-commuting pairs as non-identity`
)

console.log('\n=== WALL 4: 5D WALL-BISECTION OBSTRUCTION & CONSTRUCTIVE e_5^perp LENGTH-3 LIFT ===')
console.log(
  `5D {3,3,3,4,3} Obstruction: ${w4.orthoplexFacetCount} facets (norm +4) | R_{u0}(c0) = (${w4.c1Center.join(',')}) | ` +
    `${w4.bisectedAdjacentWalls}/5 adjacent 120 deg walls bisected (<c1, u_k> = 0) | cell stabilizer C_2^5 order = ${w4.cellStabilizerOrder}`
)
console.log(
  `Paired Negative Control (4D {3,4,3,4}): ${w4.negativeControl4DBisectedWalls}/8 adjacent walls bisected (<c1, n_b> = -1)`
)
console.log(
  `Constructive e_5^perp Lift: ${w4.liftedWallsVerified}/24 walls F_a = R_{u_+} R_{u_-} R_{u_+} in GL(6, Z) | ` +
    `${w4.liftedMatrixEntriesMatched}/600 slice matrix entries match W_24 exactly | ` +
    `commutators = ${w4.liftedCommutatorsOrdered} ordered (${w4.liftedCommutatorsOrdered / 2} unordered), ` +
    `non-commuting = ${w4.liftedNonCommutatorsOrdered} ordered`
)
console.log(
  `Paired Negative Control (Single 5D Wall): ${w4.negativeControlSingle5DWallsBreakingSlice}/24 single reflections R_{u_+(a)} fail to preserve e_5^perp`
)

console.log('\n=== WALL 5: UNITARY ERASURE IMPOSSIBILITY & STINESPRING / LANDAUER BATH RESCUE ===')
console.log('Lossy Map                        | n | rnk | s_min | min||M-U||_F^2 | S(bath) | avg S(b|y) | dS_sys')
console.log('---------------------------------+---+-----+-------+----------------+---------+------------+--------')
for (const c of w5.cases) {
  console.log(
    `${c.label.padEnd(32)} | ${String(c.n).padStart(1)} | ${String(c.rank).padStart(3)} | ` +
      `${c.sigmaMin.toFixed(3)} | ${c.minUnitaryFrobSq.toFixed(6).padStart(14)} | ` +
      `${c.reducedBathEntropyBits.toFixed(4).padStart(7)} | ${c.avgCondBathEntropyBits.toFixed(4).padStart(10)} | ` +
      `${c.systemEntropyDropBits.toFixed(4).padStart(6)}`
  )
}
console.log(
  `Bijective Baseline (n=4 cyclic shift): min||M-U||_F^2 = ${w5.bijectiveBaselineDistSq.toFixed(12)} (already unitary)`
)
console.log('Paired Negative Controls (Bath Dimension Threshold m vs max_y |f^{-1}(y)|):')
for (const sc of w5.negativeControlSmallBathChecks) {
  console.log(
    `  ${sc.label.padEnd(40)} | m=${sc.bathDim}, max_fiber=${sc.maxFiber} | valid injective g: ${sc.validInjectiveMaps}/${sc.totalCandidateMaps}`
  )
}

console.log('\nPASS pathways-no-go-walls: ALL 5 NO-GO WALLS, CONSTRUCTIVE ESCAPES, DUAL-METHOD CHECKS & NEGATIVE CONTROLS PASSED')

export {}
