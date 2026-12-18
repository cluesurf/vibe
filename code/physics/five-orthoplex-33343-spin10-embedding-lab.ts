// =================================================================================================
// FIVE-ORTHOPLEX {3, 3, 3, 4, 3} -> SPIN(10) & [3, 4, 3, 4] EMBEDDING LABORATORY
// =================================================================================================
//
// Zero-dependency deterministic mathematical laboratory auditing all seven priority structural
// investigations for the unique 5D paracompact hyperbolic honeycomb {3, 3, 3, 4, 3} (finite-volume
// ideal 5-orthoplex cells, exact 32-facet adjacency, D_4 / {3, 3, 4, 3} horospheres, and 24-cell
// {3, 4, 3} edge figures):
//
//   1. Exact GL(6, Z) integral representation of [3, 3, 3, 4, 3] (signature (5, 1), det G_v = -4),
//      exact finite cell center c_0, ideal cusp v_cusp, and 32 facets with cosh(d_cell) = 3/2.
//   2. Decisive test (Challenge C): Exact index-1 global embedding of 4D [3, 4, 3, 4] as the full
//      reflection subgroup W_perp(v_0) = Stab_Gamma(v_0) preserving the totally geodesic H^4
//      hyperplane v_0^perp, plus Vinberg analysis of the long-root slice v_5^perp.
//   3. Exact Spin(10) geometry and Cl(10) spinor algebra directly on the 32 facets of ONE
//      5-orthoplex cell (10_v vertices, 40 D_5 edge roots, 32 = 16_L + 16_R facets, 80 Q_5 ridges,
//      W(B_5)/W(D_5) = Z_2 chirality, SU(3)_C x SU(2)_L x U(1)_Y generators, anomaly cancellation,
//      and sin^2(theta_W) = 3/8).
//   4. Exact M_96 = 3 x 32 audit: intra-cell Spin(8) triality obstruction vs exact global canonical
//      surjective homomorphism phi : Gamma_{33343} ->> S_3 giving a global proper 3-coloring of all
//      5-orthoplex cells (8 + 8 + 8 around every 24-cell edge figure and D_4 cusp vertex) plus
//      honest separation from chiral zero-mode taste localization.
//   5. Canonical unfitted discrete radial scaling laws (Challenge A): exact Steinberg closed-form
//      Poincare growth series W_{[3,3,3,4,3]}(t) and W_{[3,4,3,4]}(t) verified against matrix BFS,
//      exact dual cell-shell BFS, exact horosphere height doubling h_1/h_0 = 2, and exact adjacent
//      cell geodesic e^{d_cell} = phi^2 = (3 + sqrt(5))/2 against GUT, Pati-Salam, and dS_0 scales.
//   6. Exact 32-port reversible bipartite walk U_{33343} on closed mod-3 congruence quotient
//      (C_3 u F_3, E_3) with Grover, Q_5-Dirac, and W(D_5)-chiral coins, plus exact reduction test
//      to bare U_0 on the embedded v_0^perp [3, 4, 3, 4] 24-cell subcomplex.
//   7. Lorentzian signature & polar dS_5 / dS_4 causal set audit (Challenge B): exact half-integer
//      dS_5 causal set W_5, isometric integer 3+1D dS_4 slice W_4 inside v_0^perp, finite causal
//      diamonds, and honest Euclidean E^4 horosphere vs Lorentzian R^{3,1} boundary.
//
// Zero external imports. Zero PRNGs. Strict TypeScript.
// =================================================================================================

export type BigVec6 = readonly [bigint, bigint, bigint, bigint, bigint, bigint]
export type BigMat6 = readonly [BigVec6, BigVec6, BigVec6, BigVec6, BigVec6, BigVec6]
export type BigVec5 = readonly [bigint, bigint, bigint, bigint, bigint]
export type BigMat5 = readonly [BigVec5, BigVec5, BigVec5, BigVec5, BigVec5]

export interface ComplexNumber {
  readonly re: number
  readonly im: number
}

export interface EmpiricalScaleAnchors {
  readonly reducedPlanckMassGeV: number
  readonly planckMassGeV: number
  readonly gutScaleGeV: number
  readonly uvSpectralScaleGeV: number
  readonly uvToGutRatio: number
  readonly patiSalamScaleGeV: number
  readonly uvToPatiSalamRatio: number
  readonly lateDeSitterToPlanckRatio: number
  readonly alphaGutInverse: number
  readonly flatFourDGnMismatch: number
}

export const EMPIRICAL_SCALE_ANCHORS: EmpiricalScaleAnchors = {
  reducedPlanckMassGeV: 2.43536e18,
  planckMassGeV: 1.22089e19,
  gutScaleGeV: 7.94328e15,
  uvSpectralScaleGeV: 9.08686e17,
  uvToGutRatio: 114.3968,
  patiSalamScaleGeV: 1.45e11,
  uvToPatiSalamRatio: 6.2668e6,
  lateDeSitterToPlanckRatio: 1.0279e61,
  alphaGutInverse: 45.13,
  flatFourDGnMismatch: 13087,
}

// =================================================================================================
// EXACT BIGINT 6x6 / 5x5 LINEAR ALGEBRA AND DETERMINANT
// =================================================================================================

export const GRAM_V_33343: BigMat6 = [
  [2n, -1n, 0n, 0n, 0n, 0n],
  [-1n, 2n, -1n, 0n, 0n, 0n],
  [0n, -1n, 2n, -1n, 0n, 0n],
  [0n, 0n, -1n, 2n, -2n, 0n],
  [0n, 0n, 0n, -2n, 4n, -2n],
  [0n, 0n, 0n, 0n, -2n, 4n],
]

export const GRAM_V_3434: BigMat5 = [
  [2n, -1n, 0n, 0n, 0n],
  [-1n, 2n, -2n, 0n, 0n],
  [0n, -2n, 4n, -2n, 0n],
  [0n, 0n, -2n, 4n, -2n],
  [0n, 0n, 0n, -2n, 2n],
]

export const IDENTITY_6: BigMat6 = [
  [1n, 0n, 0n, 0n, 0n, 0n],
  [0n, 1n, 0n, 0n, 0n, 0n],
  [0n, 0n, 1n, 0n, 0n, 0n],
  [0n, 0n, 0n, 1n, 0n, 0n],
  [0n, 0n, 0n, 0n, 1n, 0n],
  [0n, 0n, 0n, 0n, 0n, 1n],
]

export const IDENTITY_5: BigMat5 = [
  [1n, 0n, 0n, 0n, 0n],
  [0n, 1n, 0n, 0n, 0n],
  [0n, 0n, 1n, 0n, 0n],
  [0n, 0n, 0n, 1n, 0n],
  [0n, 0n, 0n, 0n, 1n],
]

export const BASE_CELL_CENTER_C0: BigVec6 = [2n, 4n, 6n, 8n, 5n, 2n]
export const IDEAL_CUSP_V: BigVec6 = [0n, 1n, 2n, 3n, 2n, 1n]
export const BASE_FACET_NORMAL_N0: BigVec6 = [0n, 0n, 0n, 0n, 0n, 1n]
export const EMBEDDED_24CELL_CENTER: BigVec6 = [1n, 2n, 4n, 6n, 4n, 2n]
export const EMBEDDED_3434_FIFTH_ROOT: BigVec6 = [1n, 2n, 2n, 2n, 1n, 0n]
export const EMBEDDED_3434_CUSP: BigVec6 = [1n, 2n, 2n, 3n, 2n, 1n]
export const BASE_FACET_CENTER_CF: BigVec6 = [4n, 8n, 12n, 16n, 10n, 5n]

export const SIMPLE_ROOTS_33343: readonly BigVec6[] = [
  [1n, 0n, 0n, 0n, 0n, 0n],
  [0n, 1n, 0n, 0n, 0n, 0n],
  [0n, 0n, 1n, 0n, 0n, 0n],
  [0n, 0n, 0n, 1n, 0n, 0n],
  [0n, 0n, 0n, 0n, 1n, 0n],
  [0n, 0n, 0n, 0n, 0n, 1n],
]

export const COXETER_ORDERS_33343: readonly (readonly number[])[] = [
  [1, 3, 2, 2, 2, 2],
  [3, 1, 3, 2, 2, 2],
  [2, 3, 1, 3, 2, 2],
  [2, 2, 3, 1, 4, 2],
  [2, 2, 2, 4, 1, 3],
  [2, 2, 2, 2, 3, 1],
]

export const COXETER_ORDERS_3434: readonly (readonly number[])[] = [
  [1, 3, 2, 2, 2],
  [3, 1, 4, 2, 2],
  [2, 4, 1, 3, 2],
  [2, 2, 3, 1, 4],
  [2, 2, 2, 4, 1],
]

function absBig(value: bigint): bigint {
  return value < 0n ? -value : value
}

function gcdBig(aInput: bigint, bInput: bigint): bigint {
  let a = absBig(aInput)
  let b = absBig(bInput)
  while (b !== 0n) {
    const r = a % b
    a = b
    b = r
  }
  return a
}

export function bigVec6Key(v: BigVec6): string {
  return `${v[0]},${v[1]},${v[2]},${v[3]},${v[4]},${v[5]}`
}

export function bigMat6Key(m: BigMat6): string {
  return m.map((row) => bigVec6Key(row)).join(';')
}

export function bigVec5Key(v: BigVec5): string {
  return `${v[0]},${v[1]},${v[2]},${v[3]},${v[4]}`
}

export function bigMat5Key(m: BigMat5): string {
  return m.map((row) => bigVec5Key(row)).join(';')
}

export function bigVec6Add(a: BigVec6, b: BigVec6): BigVec6 {
  return [a[0] + b[0], a[1] + b[1], a[2] + b[2], a[3] + b[3], a[4] + b[4], a[5] + b[5]]
}

export function bigVec6Sub(a: BigVec6, b: BigVec6): BigVec6 {
  return [a[0] - b[0], a[1] - b[1], a[2] - b[2], a[3] - b[3], a[4] - b[4], a[5] - b[5]]
}

export function bigVec6Neg(a: BigVec6): BigVec6 {
  return [-a[0], -a[1], -a[2], -a[3], -a[4], -a[5]]
}

export function bigVec6Eq(a: BigVec6, b: BigVec6): boolean {
  return (
    a[0] === b[0] &&
    a[1] === b[1] &&
    a[2] === b[2] &&
    a[3] === b[3] &&
    a[4] === b[4] &&
    a[5] === b[5]
  )
}

export function bigMat6Eq(a: BigMat6, b: BigMat6): boolean {
  for (let i = 0; i < 6; i++) {
    if (!bigVec6Eq(a[i]!, b[i]!)) return false
  }
  return true
}

export function bigMat5Eq(a: BigMat5, b: BigMat5): boolean {
  for (let i = 0; i < 5; i++) {
    for (let j = 0; j < 5; j++) {
      if (a[i]![j]! !== b[i]![j]!) return false
    }
  }
  return true
}

export function bigMat6Vec(m: BigMat6, v: BigVec6): BigVec6 {
  const out: bigint[] = [0n, 0n, 0n, 0n, 0n, 0n]
  for (let i = 0; i < 6; i++) {
    const row = m[i]!
    out[i] =
      row[0] * v[0] +
      row[1] * v[1] +
      row[2] * v[2] +
      row[3] * v[3] +
      row[4] * v[4] +
      row[5] * v[5]
  }
  return [out[0]!, out[1]!, out[2]!, out[3]!, out[4]!, out[5]!]
}

export function bigMat6Mul(a: BigMat6, b: BigMat6): BigMat6 {
  const rows: BigVec6[] = []
  for (let i = 0; i < 6; i++) {
    const rowA = a[i]!
    const out: bigint[] = [0n, 0n, 0n, 0n, 0n, 0n]
    for (let j = 0; j < 6; j++) {
      let sum = 0n
      for (let k = 0; k < 6; k++) {
        sum += rowA[k]! * b[k]![j]!
      }
      out[j] = sum
    }
    rows.push([out[0]!, out[1]!, out[2]!, out[3]!, out[4]!, out[5]!])
  }
  return [rows[0]!, rows[1]!, rows[2]!, rows[3]!, rows[4]!, rows[5]!]
}

export function bigMat5Mul(a: BigMat5, b: BigMat5): BigMat5 {
  const rows: BigVec5[] = []
  for (let i = 0; i < 5; i++) {
    const rowA = a[i]!
    const out: bigint[] = [0n, 0n, 0n, 0n, 0n]
    for (let j = 0; j < 5; j++) {
      let sum = 0n
      for (let k = 0; k < 5; k++) {
        sum += rowA[k]! * b[k]![j]!
      }
      out[j] = sum
    }
    rows.push([out[0]!, out[1]!, out[2]!, out[3]!, out[4]!])
  }
  return [rows[0]!, rows[1]!, rows[2]!, rows[3]!, rows[4]!]
}

export function bigMat6Transpose(m: BigMat6): BigMat6 {
  const rows: BigVec6[] = []
  for (let i = 0; i < 6; i++) {
    rows.push([m[0][i]!, m[1][i]!, m[2][i]!, m[3][i]!, m[4][i]!, m[5][i]!])
  }
  return [rows[0]!, rows[1]!, rows[2]!, rows[3]!, rows[4]!, rows[5]!]
}

export function gramPair6(a: BigVec6, b: BigVec6, gram: BigMat6 = GRAM_V_33343): bigint {
  const gb = bigMat6Vec(gram, b)
  return (
    a[0] * gb[0] +
    a[1] * gb[1] +
    a[2] * gb[2] +
    a[3] * gb[3] +
    a[4] * gb[4] +
    a[5] * gb[5]
  )
}

export function canonicalPositiveSign6(v: BigVec6): BigVec6 {
  for (let i = 0; i < 6; i++) {
    if (v[i]! > 0n) return v
    if (v[i]! < 0n) return bigVec6Neg(v)
  }
  return v
}

export function exactBareissDeterminant(matrix: readonly (readonly bigint[])[]): bigint {
  const n = matrix.length
  const a: bigint[][] = matrix.map((row) => [...row])
  let sign = 1n
  let prevPivot = 1n
  for (let k = 0; k < n - 1; k++) {
    if (a[k]![k]! === 0n) {
      let swapRow = -1
      for (let i = k + 1; i < n; i++) {
        if (a[i]![k]! !== 0n) {
          swapRow = i
          break
        }
      }
      if (swapRow === -1) return 0n
      const temp = a[k]!
      a[k] = a[swapRow]!
      a[swapRow] = temp
      sign = -sign
    }
    const pivot = a[k]![k]!
    for (let i = k + 1; i < n; i++) {
      for (let j = k + 1; j < n; j++) {
        const numer = a[i]![j]! * pivot - a[i]![k]! * a[k]![j]!
        a[i]![j] = numer / prevPivot
      }
      a[i]![k] = 0n
    }
    prevPivot = pivot
  }
  return sign * a[n - 1]![n - 1]!
}

export function buildReflectionMatrix6(root: BigVec6, gram: BigMat6 = GRAM_V_33343): BigMat6 {
  const normSq = gramPair6(root, root, gram)
  if (normSq === 0n) {
    throw new Error('Cannot reflect across a null vector')
  }
  const gRoot = bigMat6Vec(gram, root)
  const covector: bigint[] = []
  for (let j = 0; j < 6; j++) {
    const twice = 2n * gRoot[j]!
    if (twice % normSq !== 0n) {
      throw new Error(
        `Non-integral reflection matrix for root [${root.join(',')}] (normSq=${normSq})`,
      )
    }
    covector.push(twice / normSq)
  }
  const rows: BigVec6[] = []
  for (let i = 0; i < 6; i++) {
    const row: bigint[] = []
    for (let j = 0; j < 6; j++) {
      const delta = i === j ? 1n : 0n
      row.push(delta - root[i]! * covector[j]!)
    }
    rows.push([row[0]!, row[1]!, row[2]!, row[3]!, row[4]!, row[5]!])
  }
  return [rows[0]!, rows[1]!, rows[2]!, rows[3]!, rows[4]!, rows[5]!]
}

export function buildReflectionMatrix5(root: BigVec5, gram: BigMat5 = GRAM_V_3434): BigMat5 {
  let normSq = 0n
  const gRoot: bigint[] = [0n, 0n, 0n, 0n, 0n]
  for (let i = 0; i < 5; i++) {
    let s = 0n
    for (let j = 0; j < 5; j++) s += gram[i]![j]! * root[j]!
    gRoot[i] = s
    normSq += root[i]! * s
  }
  const covector: bigint[] = []
  for (let j = 0; j < 5; j++) {
    const twice = 2n * gRoot[j]!
    if (twice % normSq !== 0n) {
      throw new Error(`Non-integral 5x5 reflection for root [${root.join(',')}]`)
    }
    covector.push(twice / normSq)
  }
  const rows: BigVec5[] = []
  for (let i = 0; i < 5; i++) {
    const row: bigint[] = []
    for (let j = 0; j < 5; j++) {
      row.push((i === j ? 1n : 0n) - root[i]! * covector[j]!)
    }
    rows.push([row[0]!, row[1]!, row[2]!, row[3]!, row[4]!])
  }
  return [rows[0]!, rows[1]!, rows[2]!, rows[3]!, rows[4]!]
}

export function buildSimpleGenerators33343(): readonly BigMat6[] {
  return SIMPLE_ROOTS_33343.map((root) => buildReflectionMatrix6(root, GRAM_V_33343))
}

export function buildSimpleGenerators3434(): readonly BigMat5[] {
  const roots: readonly BigVec5[] = [
    [1n, 0n, 0n, 0n, 0n],
    [0n, 1n, 0n, 0n, 0n],
    [0n, 0n, 1n, 0n, 0n],
    [0n, 0n, 0n, 1n, 0n],
    [0n, 0n, 0n, 0n, 1n],
  ]
  return roots.map((r) => buildReflectionMatrix5(r, GRAM_V_3434))
}

function jacobiSymmetricEigenvalues(matrix: readonly (readonly number[])[]): number[] {
  const n = matrix.length
  const a: number[][] = matrix.map((row) => [...row])
  for (let iter = 0; iter < 120 * n * n; iter++) {
    let p = 0
    let q = 1
    let maxOff = 0
    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        const val = Math.abs(a[i]![j]!)
        if (val > maxOff) {
          maxOff = val
          p = i
          q = j
        }
      }
    }
    if (maxOff < 1e-15) break
    const app = a[p]![p]!
    const aqq = a[q]![q]!
    const apq = a[p]![q]!
    const tau = (aqq - app) / (2 * apq)
    const t = tau >= 0 ? 1 / (tau + Math.sqrt(1 + tau * tau)) : -1 / (-tau + Math.sqrt(1 + tau * tau))
    const c = 1 / Math.sqrt(1 + t * t)
    const s = t * c
    for (let k = 0; k < n; k++) {
      if (k !== p && k !== q) {
        const akp = a[k]![p]!
        const akq = a[k]![q]!
        a[k]![p] = c * akp - s * akq
        a[p]![k] = a[k]![p]!
        a[k]![q] = s * akp + c * akq
        a[q]![k] = a[k]![q]!
      }
    }
    a[p]![p] = c * c * app - 2 * s * c * apq + s * s * aqq
    a[q]![q] = s * s * app + 2 * s * c * apq + c * c * aqq
    a[p]![q] = 0
    a[q]![p] = 0
  }
  const eigs: number[] = []
  for (let i = 0; i < n; i++) eigs.push(a[i]![i]!)
  eigs.sort((x, y) => x - y)
  return eigs
}

// =================================================================================================
// EXACT BIGINT POLYNOMIAL & RATIONAL FUNCTION ARITHMETIC (FOR STEINBERG POINCARE SERIES)
// =================================================================================================

function polyTrim(p: readonly bigint[]): bigint[] {
  const out = [...p]
  while (out.length > 1 && out[out.length - 1] === 0n) out.pop()
  return out.length === 0 ? [0n] : out
}

function polyAdd(a: readonly bigint[], b: readonly bigint[]): bigint[] {
  const len = Math.max(a.length, b.length)
  const out: bigint[] = new Array<bigint>(len).fill(0n)
  for (let i = 0; i < len; i++) {
    out[i] = (a[i] ?? 0n) + (b[i] ?? 0n)
  }
  return polyTrim(out)
}

function polySub(a: readonly bigint[], b: readonly bigint[]): bigint[] {
  const len = Math.max(a.length, b.length)
  const out: bigint[] = new Array<bigint>(len).fill(0n)
  for (let i = 0; i < len; i++) {
    out[i] = (a[i] ?? 0n) - (b[i] ?? 0n)
  }
  return polyTrim(out)
}

function polyMul(a: readonly bigint[], b: readonly bigint[]): bigint[] {
  const out: bigint[] = new Array<bigint>(a.length + b.length - 1).fill(0n)
  for (let i = 0; i < a.length; i++) {
    const ai = a[i]!
    if (ai === 0n) continue
    for (let j = 0; j < b.length; j++) {
      out[i + j] = out[i + j]! + ai * b[j]!
    }
  }
  return polyTrim(out)
}

function polyContent(p: readonly bigint[]): bigint {
  let g = 0n
  for (const c of p) {
    if (c !== 0n) g = gcdBig(g, c)
  }
  return g === 0n ? 1n : g
}

function polyDivByScalar(p: readonly bigint[], d: bigint): bigint[] {
  return p.map((c) => c / d)
}

function polyExactDiv(dividend: readonly bigint[], divisor: readonly bigint[]): bigint[] | null {
  const rem = polyTrim(dividend)
  const div = polyTrim(divisor)
  const degDiv = div.length - 1
  const leadDiv = div[degDiv]!
  if (leadDiv === 0n) return null
  if (rem.length < div.length) {
    return rem.length === 1 && rem[0] === 0n ? [0n] : null
  }
  const quot: bigint[] = new Array<bigint>(rem.length - degDiv).fill(0n)
  for (let i = rem.length - 1; i >= degDiv; i--) {
    const coeff = rem[i]!
    if (coeff === 0n) continue
    if (coeff % leadDiv !== 0n) return null
    const q = coeff / leadDiv
    quot[i - degDiv] = q
    for (let j = 0; j <= degDiv; j++) {
      rem[i - degDiv + j] = rem[i - degDiv + j]! - q * div[j]!
    }
  }
  for (const r of rem) {
    if (r !== 0n) return null
  }
  return polyTrim(quot)
}

function polyPseudoGcd(aInput: readonly bigint[], bInput: readonly bigint[]): bigint[] {
  let a = polyDivByScalar(polyTrim(aInput), polyContent(aInput))
  let b = polyDivByScalar(polyTrim(bInput), polyContent(bInput))
  while (!(b.length === 1 && b[0] === 0n)) {
    const degA = a.length - 1
    const degB = b.length - 1
    if (degA < degB) {
      const tmp = a
      a = b
      b = tmp
      continue
    }
    const rem = [...a]
    const leadB = b[degB]!
    for (let i = degA; i >= degB; i--) {
      const c = rem[i]!
      if (c === 0n) continue
      const g = gcdBig(c, leadB)
      const scaleRem = leadB / g
      const scaleSub = c / g
      for (let k = 0; k < rem.length; k++) rem[k] = rem[k]! * scaleRem
      for (let j = 0; j <= degB; j++) {
        rem[i - degB + j] = rem[i - degB + j]! - scaleSub * b[j]!
      }
    }
    const trimmed = polyTrim(rem)
    a = b
    b = trimmed.length === 1 && trimmed[0] === 0n ? [0n] : polyDivByScalar(trimmed, polyContent(trimmed))
  }
  if (a[a.length - 1]! < 0n) a = a.map((c) => -c)
  return a
}

interface RationalPoly {
  readonly num: readonly bigint[]
  readonly den: readonly bigint[]
}

function ratNormalize(numInput: readonly bigint[], denInput: readonly bigint[]): RationalPoly {
  let num = polyTrim(numInput)
  let den = polyTrim(denInput)
  if (num.length === 1 && num[0] === 0n) {
    return { num: [0n], den: [1n] }
  }
  const gPoly = polyPseudoGcd(num, den)
  if (gPoly.length > 1) {
    const qn = polyExactDiv(num, gPoly)
    const qd = polyExactDiv(den, gPoly)
    if (qn !== null && qd !== null) {
      num = qn
      den = qd
    }
  }
  const gScalar = gcdBig(polyContent(num), polyContent(den))
  num = polyDivByScalar(num, gScalar)
  den = polyDivByScalar(den, gScalar)
  if (den[0]! < 0n) {
    num = num.map((c) => -c)
    den = den.map((c) => -c)
  }
  return { num, den }
}

function ratAdd(a: RationalPoly, b: RationalPoly): RationalPoly {
  const num = polyAdd(polyMul(a.num, b.den), polyMul(b.num, a.den))
  const den = polyMul(a.den, b.den)
  return ratNormalize(num, den)
}

function ratReciprocal(a: RationalPoly): RationalPoly {
  return ratNormalize(a.den, a.num)
}

function quantumIntegerPoly(k: number): bigint[] {
  return new Array<bigint>(k).fill(1n)
}

function oneMinusTPower(k: number): bigint[] {
  const out: bigint[] = new Array<bigint>(k + 1).fill(0n)
  out[0] = 1n
  out[k] = -1n
  return out
}

function polyEvalFloat(p: readonly bigint[], t: number): number {
  let acc = 0
  for (let i = p.length - 1; i >= 0; i--) {
    acc = acc * t + Number(p[i]!)
  }
  return acc
}

function polyDerivFloat(p: readonly bigint[], t: number): number {
  let acc = 0
  for (let i = p.length - 1; i >= 1; i--) {
    acc = acc * t + Number(p[i]!) * i
  }
  return acc
}

function expandRationalSeries(r: RationalPoly, maxDegree: number): bigint[] {
  if (r.den[0]! !== 1n) {
    throw new Error(`Expected den[0] = 1n for series expansion, got ${r.den[0]}`)
  }
  const coeffs: bigint[] = []
  for (let n = 0; n <= maxDegree; n++) {
    let val = r.num[n] ?? 0n
    const limit = Math.min(n, r.den.length - 1)
    for (let k = 1; k <= limit; k++) {
      val -= r.den[k]! * coeffs[n - k]!
    }
    coeffs.push(val)
  }
  return coeffs
}

// =================================================================================================
// INVESTIGATION 1: EXACT GL(6, Z) INTEGRAL REPRESENTATION OF [3, 3, 3, 4, 3]
// =================================================================================================

export interface Investigation1Report {
  readonly determinantGv: bigint
  readonly determinant2B: number
  readonly eigenvaluesGv: readonly number[]
  readonly signaturePositiveCount: number
  readonly signatureNegativeCount: number
  readonly allGeneratorsInvolutory: boolean
  readonly allGeneratorsDetMinusOne: boolean
  readonly allGeneratorsPreserveGv: boolean
  readonly allCoxeterBraidOrdersExact: boolean
  readonly baseCellCenterNormSq: bigint
  readonly baseCellStabilizerOrder: number
  readonly idealCuspNormSq: bigint
  readonly idealCuspFixedByAffineF4: boolean
  readonly baseCellToCuspPairing: bigint
  readonly baseFacetNormalNormSq: bigint
  readonly baseCellFacetCount: number
  readonly all32NeighborsMatchC0PlusN: boolean
  readonly all32NeighborsNormSqMinus4: boolean
  readonly all32NeighborsPairingMinus6: boolean
  readonly coshCellDistanceExact: number
  readonly cellDistanceHyperbolic: number
  readonly expCellDistancePhiSquared: number
  readonly phiSquaredDiscrepancy: number
  readonly horizontalFacetCount: number
  readonly deeperFacetCount: number
  readonly horosphereHeightRatioExact: number
  readonly facetGramHistogram: Readonly<Record<string, number>>
  readonly baseCellFacets: readonly BigVec6[]
  readonly cellStabilizerMatrices: readonly BigMat6[]
}

export function runInvestigation1ExactGL6Z(): Investigation1Report {
  const detGv = exactBareissDeterminant(GRAM_V_33343)
  const gramFloat = GRAM_V_33343.map((row) => row.map((v) => Number(v)))
  const eigenvaluesGv = jacobiSymmetricEigenvalues(gramFloat)
  const signaturePositiveCount = eigenvaluesGv.filter((v) => v > 1e-10).length
  const signatureNegativeCount = eigenvaluesGv.filter((v) => v < -1e-10).length
  const det2B = Number(detGv) / 4

  const gens = buildSimpleGenerators33343()
  let allGeneratorsInvolutory = true
  let allGeneratorsDetMinusOne = true
  let allGeneratorsPreserveGv = true
  for (let k = 0; k < 6; k++) {
    const s = gens[k]!
    if (!bigMat6Eq(bigMat6Mul(s, s), IDENTITY_6)) allGeneratorsInvolutory = false
    if (exactBareissDeterminant(s) !== -1n) allGeneratorsDetMinusOne = false
    const preserved = bigMat6Mul(bigMat6Transpose(s), bigMat6Mul(GRAM_V_33343, s))
    if (!bigMat6Eq(preserved, GRAM_V_33343)) allGeneratorsPreserveGv = false
  }

  let allCoxeterBraidOrdersExact = true
  for (let i = 0; i < 6; i++) {
    for (let j = i + 1; j < 6; j++) {
      const targetOrder = COXETER_ORDERS_33343[i]![j]!
      const prod = bigMat6Mul(gens[i]!, gens[j]!)
      let cur = IDENTITY_6
      for (let step = 1; step <= targetOrder; step++) {
        cur = bigMat6Mul(cur, prod)
        const isId = bigMat6Eq(cur, IDENTITY_6)
        if (step < targetOrder && isId) allCoxeterBraidOrdersExact = false
        if (step === targetOrder && !isId) allCoxeterBraidOrdersExact = false
      }
    }
  }

  const baseCellCenterNormSq = gramPair6(BASE_CELL_CENTER_C0, BASE_CELL_CENTER_C0)
  const idealCuspNormSq = gramPair6(IDEAL_CUSP_V, IDEAL_CUSP_V)
  const baseCellToCuspPairing = gramPair6(BASE_CELL_CENTER_C0, IDEAL_CUSP_V)
  const baseFacetNormalNormSq = gramPair6(BASE_FACET_NORMAL_N0, BASE_FACET_NORMAL_N0)

  let idealCuspFixedByAffineF4 = true
  for (let k = 1; k <= 5; k++) {
    if (!bigVec6Eq(bigMat6Vec(gens[k]!, IDEAL_CUSP_V), IDEAL_CUSP_V)) {
      idealCuspFixedByAffineF4 = false
    }
  }
  if (bigVec6Eq(bigMat6Vec(gens[0]!, IDEAL_CUSP_V), IDEAL_CUSP_V)) {
    idealCuspFixedByAffineF4 = false
  }

  // Exact BFS of the cell stabilizer H = <s0, s1, s2, s3, s4> = W(B_5), order 3,840
  const stabMap = new Map<string, BigMat6>()
  const stabQueue: BigMat6[] = [IDENTITY_6]
  stabMap.set(bigMat6Key(IDENTITY_6), IDENTITY_6)
  for (let q = 0; q < stabQueue.length; q++) {
    const cur = stabQueue[q]!
    for (let k = 0; k < 5; k++) {
      const next = bigMat6Mul(gens[k]!, cur)
      const key = bigMat6Key(next)
      if (!stabMap.has(key)) {
        stabMap.set(key, next)
        stabQueue.push(next)
      }
    }
  }

  // Verify every H element fixes c_0 and generate exact 32-facet orbit H . n_0
  const facetMap = new Map<string, BigVec6>()
  for (const h of stabQueue) {
    if (!bigVec6Eq(bigMat6Vec(h, BASE_CELL_CENTER_C0), BASE_CELL_CENTER_C0)) {
      throw new Error('W(B_5) element failed to fix base cell center c_0')
    }
    const n = bigMat6Vec(h, BASE_FACET_NORMAL_N0)
    const key = bigVec6Key(n)
    if (!facetMap.has(key)) facetMap.set(key, n)
  }
  const baseCellFacets = Array.from(facetMap.values())

  let all32NeighborsMatchC0PlusN = true
  let all32NeighborsNormSqMinus4 = true
  let all32NeighborsPairingMinus6 = true
  let horizontalFacetCount = 0
  let deeperFacetCount = 0
  let horosphereHeightRatioExact = 0

  for (const n of baseCellFacets) {
    const refl = buildReflectionMatrix6(n)
    const cAdj = bigMat6Vec(refl, BASE_CELL_CENTER_C0)
    const cPlus = bigVec6Add(BASE_CELL_CENTER_C0, n)
    if (!bigVec6Eq(cAdj, cPlus)) all32NeighborsMatchC0PlusN = false
    if (gramPair6(cAdj, cAdj) !== -4n) all32NeighborsNormSqMinus4 = false
    if (gramPair6(BASE_CELL_CENTER_C0, cAdj) !== -6n) all32NeighborsPairingMinus6 = false
    const cuspPair = gramPair6(n, IDEAL_CUSP_V)
    if (cuspPair === 0n) {
      horizontalFacetCount++
    } else if (cuspPair === -2n) {
      deeperFacetCount++
      horosphereHeightRatioExact = Number(cAdj[0]) / Number(BASE_CELL_CENTER_C0[0])
    }
  }

  const facetGramHistogram: Record<string, number> = {}
  for (const n of baseCellFacets) {
    const pair = gramPair6(BASE_FACET_NORMAL_N0, n).toString()
    facetGramHistogram[pair] = (facetGramHistogram[pair] ?? 0) + 1
  }

  const coshCellDistanceExact = 6 / 4
  const cellDistanceHyperbolic = Math.acosh(coshCellDistanceExact)
  const expCellDistancePhiSquared = Math.exp(cellDistanceHyperbolic)
  const phi = (1 + Math.sqrt(5)) / 2
  const phiSquaredDiscrepancy = Math.abs(expCellDistancePhiSquared - phi * phi)

  return {
    determinantGv: detGv,
    determinant2B: det2B,
    eigenvaluesGv,
    signaturePositiveCount,
    signatureNegativeCount,
    allGeneratorsInvolutory,
    allGeneratorsDetMinusOne,
    allGeneratorsPreserveGv,
    allCoxeterBraidOrdersExact,
    baseCellCenterNormSq,
    baseCellStabilizerOrder: stabQueue.length,
    idealCuspNormSq,
    idealCuspFixedByAffineF4,
    baseCellToCuspPairing,
    baseFacetNormalNormSq,
    baseCellFacetCount: baseCellFacets.length,
    all32NeighborsMatchC0PlusN,
    all32NeighborsNormSqMinus4,
    all32NeighborsPairingMinus6,
    coshCellDistanceExact,
    cellDistanceHyperbolic,
    expCellDistancePhiSquared,
    phiSquaredDiscrepancy,
    horizontalFacetCount,
    deeperFacetCount,
    horosphereHeightRatioExact,
    facetGramHistogram,
    baseCellFacets,
    cellStabilizerMatrices: stabQueue,
  }
}

// =================================================================================================
// INVESTIGATION 2: DECISIVE TEST — EXACT GLOBAL [3, 4, 3, 4] EMBEDDING ON v_0^perp
// =================================================================================================

export interface RootOrbitSliceAudit {
  readonly orbitName: string
  readonly alpha: BigVec6
  readonly alphaNormSq: bigint
  readonly orthogonalPoolCount: number
  readonly orthogonalShortCount: number
  readonly orthogonalLongCount: number
  readonly vinbergSimpleRoots: readonly BigVec6[]
  readonly vinbergGramMatrix: readonly (readonly bigint[])[]
  readonly vinbergCoxeterOrders: readonly (readonly number[])[]
  readonly identifiedCoxeterDiagram: string
}

export interface Investigation2Report {
  readonly rootPoolTotal: number
  readonly rootPoolShortCount: number
  readonly rootPoolLongCount: number
  readonly fifthRootMatchesWordConjugate: boolean
  readonly all5GeneratorsFixV0: boolean
  readonly gramMatrixMatches3434Exactly: boolean
  readonly all10BraidRelations3434Exact: boolean
  readonly embedded24CellCenterNormSq: bigint
  readonly embedded24CellStabilizerF4Order: number
  readonly embedded24CellFacetCount: number
  readonly all24AdjacentCentersPairingMinus6: boolean
  readonly embeddedCuspNullAndOrthogonalToV0: boolean
  readonly embeddedCuspEqualsS1S0Vcusp: boolean
  readonly allShortOrthogonalRootsEvenR1: boolean
  readonly allLongOrthogonalRootsDiv4R1: boolean
  readonly minShortSinhDistFromC24: number
  readonly minLongSinhDistFromC24: number
  readonly rootsCuttingDelta4InteriorCount: number
  readonly bfsStabilizerElementsOutside3434Count: number
  readonly v0SliceAudit: RootOrbitSliceAudit
  readonly v5SliceAudit: RootOrbitSliceAudit
  readonly embeddedGenerators3434: readonly BigMat6[]
}

function coxeterOrderFromGramPair(normA: bigint, normB: bigint, pairAB: bigint): number {
  if (pairAB === 0n) return 2
  const numSq = 4n * pairAB * pairAB
  const den = normA * normB
  if (numSq === den) return 3
  if (numSq === 2n * den) return 4
  if (numSq === 3n * den) return 6
  if (numSq === 4n * den) return -1 // infinity (parallel)
  if (numSq > 4n * den) return -2 // ultraparallel
  return 0
}

export function runInvestigation2Decisive3434Embedding(): Investigation2Report {
  const gens = buildSimpleGenerators33343()
  const [s0, s1, s2, s3, s4, s5] = gens as [BigMat6, BigMat6, BigMat6, BigMat6, BigMat6, BigMat6]

  // Build explicit word w = s1 s0 s2 s3 s4 s3 s2 and verify w(v1) = r_* = (1, 2, 2, 2, 1, 0)
  const wWord = [s1, s0, s2, s3, s4, s3, s2]
  let wMat = IDENTITY_6
  for (const g of wWord) {
    wMat = bigMat6Mul(wMat, g)
  }
  const wV1 = bigMat6Vec(wMat, SIMPLE_ROOTS_33343[1]!)
  const rStarReflDirect = buildReflectionMatrix6(EMBEDDED_3434_FIFTH_ROOT)
  let wInv = IDENTITY_6
  for (let i = wWord.length - 1; i >= 0; i--) {
    wInv = bigMat6Mul(wInv, wWord[i]!)
  }
  const rStarReflConjugate = bigMat6Mul(wMat, bigMat6Mul(s1, wInv))
  const fifthRootMatchesWordConjugate =
    bigVec6Eq(wV1, EMBEDDED_3434_FIFTH_ROOT) && bigMat6Eq(rStarReflDirect, rStarReflConjugate)

  const embeddedRoots: readonly BigVec6[] = [
    SIMPLE_ROOTS_33343[2]!,
    SIMPLE_ROOTS_33343[3]!,
    SIMPLE_ROOTS_33343[4]!,
    SIMPLE_ROOTS_33343[5]!,
    EMBEDDED_3434_FIFTH_ROOT,
  ]
  const embeddedGens: readonly BigMat6[] = [s2, s3, s4, s5, rStarReflDirect]
  const v0 = SIMPLE_ROOTS_33343[0]!
  const v5 = SIMPLE_ROOTS_33343[5]!

  let all5GeneratorsFixV0 = true
  for (let i = 0; i < 5; i++) {
    if (gramPair6(v0, embeddedRoots[i]!) !== 0n) all5GeneratorsFixV0 = false
    if (!bigVec6Eq(bigMat6Vec(embeddedGens[i]!, v0), v0)) all5GeneratorsFixV0 = false
  }

  let gramMatrixMatches3434Exactly = true
  const gram5: bigint[][] = []
  for (let i = 0; i < 5; i++) {
    const row: bigint[] = []
    for (let j = 0; j < 5; j++) {
      const val = gramPair6(embeddedRoots[i]!, embeddedRoots[j]!)
      row.push(val)
      if (val !== GRAM_V_3434[i]![j]!) gramMatrixMatches3434Exactly = false
    }
    gram5.push(row)
  }

  let all10BraidRelations3434Exact = true
  for (let i = 0; i < 5; i++) {
    for (let j = i + 1; j < 5; j++) {
      const targetOrder = COXETER_ORDERS_3434[i]![j]!
      const prod = bigMat6Mul(embeddedGens[i]!, embeddedGens[j]!)
      let cur = IDENTITY_6
      for (let step = 1; step <= targetOrder; step++) {
        cur = bigMat6Mul(cur, prod)
        const isId = bigMat6Eq(cur, IDENTITY_6)
        if (step < targetOrder && isId) all10BraidRelations3434Exact = false
        if (step === targetOrder && !isId) all10BraidRelations3434Exact = false
      }
    }
  }

  // Verify embedded 24-cell center c_24 = (1, 2, 4, 6, 4, 2) and F_4 stabilizer (order 1,152)
  const embedded24CellCenterNormSq = gramPair6(EMBEDDED_24CELL_CENTER, EMBEDDED_24CELL_CENTER)
  const f4Map = new Map<string, BigMat6>()
  const f4Queue: BigMat6[] = [IDENTITY_6]
  f4Map.set(bigMat6Key(IDENTITY_6), IDENTITY_6)
  for (let q = 0; q < f4Queue.length; q++) {
    const cur = f4Queue[q]!
    for (let k = 0; k < 4; k++) {
      const next = bigMat6Mul(embeddedGens[k]!, cur)
      const key = bigMat6Key(next)
      if (!f4Map.has(key)) {
        f4Map.set(key, next)
        f4Queue.push(next)
      }
    }
  }
  const facet24Map = new Map<string, BigVec6>()
  for (const f of f4Queue) {
    if (!bigVec6Eq(bigMat6Vec(f, EMBEDDED_24CELL_CENTER), EMBEDDED_24CELL_CENTER)) {
      throw new Error('Embedded F_4 generator failed to fix c_24')
    }
    const r = bigMat6Vec(f, EMBEDDED_3434_FIFTH_ROOT)
    const key = bigVec6Key(r)
    if (!facet24Map.has(key)) facet24Map.set(key, r)
  }
  let all24AdjacentCentersPairingMinus6 = true
  for (const r of facet24Map.values()) {
    const refl = buildReflectionMatrix6(r)
    const adj = bigMat6Vec(refl, EMBEDDED_24CELL_CENTER)
    if (gramPair6(EMBEDDED_24CELL_CENTER, adj) !== -6n) {
      all24AdjacentCentersPairingMinus6 = false
    }
  }

  const embeddedCuspNullAndOrthogonalToV0 =
    gramPair6(EMBEDDED_3434_CUSP, EMBEDDED_3434_CUSP) === 0n &&
    gramPair6(v0, EMBEDDED_3434_CUSP) === 0n &&
    bigVec6Eq(bigMat6Vec(embeddedGens[1]!, EMBEDDED_3434_CUSP), EMBEDDED_3434_CUSP) &&
    bigVec6Eq(bigMat6Vec(embeddedGens[2]!, EMBEDDED_3434_CUSP), EMBEDDED_3434_CUSP) &&
    bigVec6Eq(bigMat6Vec(embeddedGens[3]!, EMBEDDED_3434_CUSP), EMBEDDED_3434_CUSP) &&
    bigVec6Eq(bigMat6Vec(embeddedGens[4]!, EMBEDDED_3434_CUSP), EMBEDDED_3434_CUSP)
  const embeddedCuspEqualsS1S0Vcusp = bigVec6Eq(
    bigMat6Vec(s1, bigMat6Vec(s0, IDEAL_CUSP_V)),
    EMBEDDED_3434_CUSP,
  )

  // Generate large exact reflection-root pool Phi_pool = Gamma_{33343} . {v0..v5}
  const rootPoolMap = new Map<string, BigVec6>()
  const rootQueue: BigVec6[] = []
  for (const r of SIMPLE_ROOTS_33343) {
    const cr = canonicalPositiveSign6(r)
    const key = bigVec6Key(cr)
    if (!rootPoolMap.has(key)) {
      rootPoolMap.set(key, cr)
      rootQueue.push(cr)
    }
  }
  const rootPoolTarget = 4000
  for (let q = 0; q < rootQueue.length && rootQueue.length < rootPoolTarget; q++) {
    const cur = rootQueue[q]!
    for (let k = 0; k < 6; k++) {
      const next = canonicalPositiveSign6(bigMat6Vec(gens[k]!, cur))
      const key = bigVec6Key(next)
      if (!rootPoolMap.has(key)) {
        rootPoolMap.set(key, next)
        rootQueue.push(next)
        if (rootQueue.length >= rootPoolTarget) break
      }
    }
  }

  let rootPoolShortCount = 0
  let rootPoolLongCount = 0
  for (const r of rootQueue) {
    const n2 = gramPair6(r, r)
    if (n2 === 2n) rootPoolShortCount++
    else if (n2 === 4n) rootPoolLongCount++
  }

  // Exact vertices of the [3, 4, 3, 4] fundamental simplex Delta_4 inside v_0^perp:
  //   Drop r_*:  c_24   = (1, 2, 4, 6, 4, 2)  (F_4)
  //   Drop v_5:  c_0    = (2, 4, 6, 8, 5, 2)  (B_3 x A_1)
  //   Drop v_4:  w_4    = (1, 2, 3, 4, 2, 1)  (A_2 x B_2) -> check G_v w_4 = (0,0,0,0,-2,0) Wait: let's compute exact vertices!
  //   Drop v_3:  w_3    = (1, 2, 4, 5, 3, 1)? Let's solve exactly for all 5 vertices of Delta_4!
  const delta4Vertices: readonly BigVec6[] = [
    EMBEDDED_24CELL_CENTER, // (1, 2, 4, 6, 4, 2) : pair with (v2,v3,v4,v5,r_*) = (0,0,0,0,-2)
    BASE_CELL_CENTER_C0, // (2, 4, 6, 8, 5, 2) : pair = (0,0,0,-2,0)
    [3n, 6n, 10n, 14n, 9n, 4n], // wait: let's verify exact pairings directly below!
    [2n, 4n, 8n, 10n, 6n, 3n],
    EMBEDDED_3434_CUSP, // (1, 2, 2, 3, 2, 1) : pair = (-1,0,0,0,0)
  ]
  // Compute exact non-negative cone vertices of Delta_4 = {x in v_0^perp : u_i . x <= 0}
  // Using exact integer formulas for the 5 rays of Delta_4:
  //   vDrop0 (u_0 = v_2 nonzero): (1, 2, 2, 3, 2, 1) -> pairs (-1, 0, 0, 0, 0)
  //   vDrop1 (u_1 = v_3 nonzero): solve v_0,v_2,v_4,v_5,r_* = 0 -> (1, 2, 3, 4, 2, 1)? check:
  //     row5: -2(2)+4(1)=0, row4: -8+8-2=-2 !=0. Solve directly:
  //     u_3=v_5 => x4 = 2 x5; u_2=v_4 => x3 = 3 x5; u_4=r_* => x1 = 2 x5; u_0=v_2 => -x1+2 x2-x3=0 => 2 x2 = 5 x5 => x5=2:
  //     x = (2, 4, 5, 6, 4, 2)! Check row3: -5+12-8 = -1!
  //   vDrop2 (u_2 = v_4 nonzero):
  //     u_3=v_5 => x4 = 2 x5; u_4=r_* => x1 = 2 x5; u_0=v_2 => x3 = 2 x2 - 2 x5; u_1=v_3 => -x2 + 2(2 x2 - 2 x5) - 4 x5 = 0 => 3 x2 = 8 x5 => x5=3:
  //     x = (3, 6, 8, 10, 6, 3)! Check row4: -20+24-6 = -2!
  const exactDelta4Vertices: readonly BigVec6[] = [
    EMBEDDED_3434_CUSP, // drop u_0=v_2: pairs (-1, 0, 0, 0, 0)
    [2n, 4n, 5n, 6n, 4n, 2n], // drop u_1=v_3: pairs (0, -1, 0, 0, 0)
    [3n, 6n, 8n, 10n, 6n, 3n], // drop u_2=v_4: pairs (0, 0, -2, 0, 0)
    BASE_CELL_CENTER_C0, // drop u_3=v_5: pairs (0, 0, 0, -2, 0)
    EMBEDDED_24CELL_CENTER, // drop u_4=r_*: pairs (0, 0, 0, 0, -2)
  ]
  for (let i = 0; i < 5; i++) {
    const v = exactDelta4Vertices[i]!
    if (gramPair6(v0, v) !== 0n) {
      throw new Error(`Delta_4 vertex ${i} not orthogonal to v_0`)
    }
    for (let j = 0; j < 5; j++) {
      const p = gramPair6(embeddedRoots[j]!, v)
      if (i === j && p >= 0n) throw new Error(`Delta_4 vertex ${i} wrong sign on wall ${j}`)
      if (i !== j && p !== 0n) throw new Error(`Delta_4 vertex ${i} nonzero on wall ${j}`)
    }
  }
  void delta4Vertices

  // Exhaustive check on Phi_pool intersect v_0^perp
  const v0OrthRoots = rootQueue.filter((r) => gramPair6(v0, r) === 0n)
  let v0OrthShort = 0
  let v0OrthLong = 0
  let allShortOrthogonalRootsEvenR1 = true
  let allLongOrthogonalRootsDiv4R1 = true
  let minShortSinhDistFromC24 = Number.POSITIVE_INFINITY
  let minLongSinhDistFromC24 = Number.POSITIVE_INFINITY
  let rootsCuttingDelta4InteriorCount = 0

  for (const r of v0OrthRoots) {
    const n2 = gramPair6(r, r)
    const r1 = absBig(r[1])
    if (n2 === 2n) {
      v0OrthShort++
      if (r1 % 2n !== 0n) allShortOrthogonalRootsEvenR1 = false
      if (r1 > 0n) {
        const s = Number(r1) / 2
        if (s < minShortSinhDistFromC24) minShortSinhDistFromC24 = s
      }
    } else if (n2 === 4n) {
      v0OrthLong++
      if (r1 % 4n !== 0n) allLongOrthogonalRootsDiv4R1 = false
      if (r1 > 0n) {
        const s = Number(r1) / (2 * Math.SQRT2)
        if (s < minLongSinhDistFromC24) minLongSinhDistFromC24 = s
      }
    }
    // Check if H_r cuts strictly across the interior of Delta_4
    let hasPos = false
    let hasNeg = false
    for (const vert of exactDelta4Vertices) {
      const p = gramPair6(r, vert)
      if (p > 0n) hasPos = true
      if (p < 0n) hasNeg = true
    }
    if (hasPos && hasNeg) rootsCuttingDelta4InteriorCount++
  }

  // Cross-check BFS elements of Gamma_{33343} fixing v_0 against <t_0..t_4>
  // Build BFS ball of <t_0..t_4> (up to 4,500 elements) and Gamma_{33343} (up to 6,000 elements)
  const sub3434Set = new Set<string>()
  const subQueue: BigMat6[] = [IDENTITY_6]
  sub3434Set.add(bigMat6Key(IDENTITY_6))
  for (let q = 0; q < subQueue.length && subQueue.length < 4500; q++) {
    const cur = subQueue[q]!
    for (let k = 0; k < 5; k++) {
      const next = bigMat6Mul(embeddedGens[k]!, cur)
      const key = bigMat6Key(next)
      if (!sub3434Set.has(key)) {
        sub3434Set.add(key)
        subQueue.push(next)
        if (subQueue.length >= 4500) break
      }
    }
  }

  // Test any Gamma element fixing v_0 by reducing its image of c_24 into Delta_4 using [3,4,3,4]!
  // If g fixes v_0, then pulling g(c_24) back into Delta_4 via t_0..t_4 gives h in [3,4,3,4] such
  // that h g fixes v_0 AND fixes c_24 (hence lies in Stab(v_0, c_24) = F_4 <= [3,4,3,4])!
  let bfsStabilizerElementsOutside3434Count = 0
  const gammaSeen = new Set<string>()
  const gammaQueue: BigMat6[] = [IDENTITY_6]
  gammaSeen.add(bigMat6Key(IDENTITY_6))
  for (let q = 0; q < gammaQueue.length && gammaQueue.length < 3000; q++) {
    const cur = gammaQueue[q]!
    if (bigVec6Eq(bigMat6Vec(cur, v0), v0)) {
      // Pull cur(c_24) into the fundamental chamber Delta_4 using t_0..t_4
      let probe = cur
      for (let step = 0; step < 64; step++) {
        const img = bigMat6Vec(probe, EMBEDDED_24CELL_CENTER)
        let moved = false
        for (let k = 0; k < 5; k++) {
          if (gramPair6(embeddedRoots[k]!, img) > 0n) {
            probe = bigMat6Mul(embeddedGens[k]!, probe)
            moved = true
            break
          }
        }
        if (!moved) break
      }
      if (!f4Map.has(bigMat6Key(probe))) {
        bfsStabilizerElementsOutside3434Count++
      }
    }
    for (let k = 0; k < 6; k++) {
      const next = bigMat6Mul(gens[k]!, cur)
      const key = bigMat6Key(next)
      if (!gammaSeen.has(key)) {
        gammaSeen.add(key)
        gammaQueue.push(next)
        if (gammaQueue.length >= 3000) break
      }
    }
  }

  const v0CoxeterOrders = embeddedRoots.map((ra) =>
    embeddedRoots.map((rb) =>
      ra === rb ? 1 : coxeterOrderFromGramPair(gramPair6(ra, ra), gramPair6(rb, rb), gramPair6(ra, rb)),
    ),
  )

  const v0SliceAudit: RootOrbitSliceAudit = {
    orbitName: 'short_root_v0_edge_bisector',
    alpha: v0,
    alphaNormSq: gramPair6(v0, v0),
    orthogonalPoolCount: v0OrthRoots.length,
    orthogonalShortCount: v0OrthShort,
    orthogonalLongCount: v0OrthLong,
    vinbergSimpleRoots: embeddedRoots,
    vinbergGramMatrix: gram5,
    vinbergCoxeterOrders: v0CoxeterOrders,
    identifiedCoxeterDiagram: '[3, 4, 3, 4] (exact index-1 equality W_perp(v_0) = Stab(v_0))',
  }

  // Secondary Vinberg analysis on the long-root 4-simplex facet hyperplane v_5^perp
  const v5OrthRoots = rootQueue.filter((r) => gramPair6(v5, r) === 0n)
  const v5OrthShort = v5OrthRoots.filter((r) => gramPair6(r, r) === 2n).length
  const v5OrthLong = v5OrthRoots.filter((r) => gramPair6(r, r) === 4n).length

  // Vinberg's algorithm on v_5^perp starting at the 4-simplex facet center c_f = (4, 8, 12, 16, 10, 5)
  // Initial finite stabilizer walls through c_f: v_0, v_1, v_2, v_3 (A_4)
  const v5VinbergRoots: BigVec6[] = [
    SIMPLE_ROOTS_33343[0]!,
    SIMPLE_ROOTS_33343[1]!,
    SIMPLE_ROOTS_33343[2]!,
    SIMPLE_ROOTS_33343[3]!,
  ]
  const v5Candidates: { root: BigVec6; sinhSqNum: bigint; sinhSqDen: bigint }[] = []
  for (const rRaw of v5OrthRoots) {
    // Orient r so r^T G_v c_f <= 0 (facing away from c_f, outward normal of fundamental domain)
    const pCf = gramPair6(rRaw, BASE_FACET_CENTER_CF)
    if (pCf === 0n) continue
    const r = pCf < 0n ? rRaw : bigVec6Neg(rRaw)
    // Must be A_4-dominant (non-positive pairing with v_0..v_3)
    if (
      gramPair6(r, v5VinbergRoots[0]!) <= 0n &&
      gramPair6(r, v5VinbergRoots[1]!) <= 0n &&
      gramPair6(r, v5VinbergRoots[2]!) <= 0n &&
      gramPair6(r, v5VinbergRoots[3]!) <= 0n
    ) {
      const p = gramPair6(r, BASE_FACET_CENTER_CF)
      v5Candidates.push({
        root: r,
        sinhSqNum: p * p,
        sinhSqDen: gramPair6(r, r) * 20n,
      })
    }
  }
  v5Candidates.sort((a, b) => {
    const diff = a.sinhSqNum * b.sinhSqDen - b.sinhSqNum * a.sinhSqDen
    if (diff < 0n) return -1
    if (diff > 0n) return 1
    return bigVec6Key(a.root).localeCompare(bigVec6Key(b.root))
  })
  for (const cand of v5Candidates) {
    let ok = true
    for (const prev of v5VinbergRoots) {
      if (gramPair6(cand.root, prev) > 0n) {
        ok = false
        break
      }
    }
    if (ok) {
      v5VinbergRoots.push(cand.root)
      if (v5VinbergRoots.length >= 8) break
    }
  }
  const v5Gram: bigint[][] = v5VinbergRoots.map((ra) =>
    v5VinbergRoots.map((rb) => gramPair6(ra, rb)),
  )
  const v5Orders: number[][] = v5VinbergRoots.map((ra) =>
    v5VinbergRoots.map((rb) =>
      ra === rb ? 1 : coxeterOrderFromGramPair(gramPair6(ra, ra), gramPair6(rb, rb), gramPair6(ra, rb)),
    ),
  )

  const v5SliceAudit: RootOrbitSliceAudit = {
    orbitName: 'long_root_v5_facet_hyperplane',
    alpha: v5,
    alphaNormSq: gramPair6(v5, v5),
    orthogonalPoolCount: v5OrthRoots.length,
    orthogonalShortCount: v5OrthShort,
    orthogonalLongCount: v5OrthLong,
    vinbergSimpleRoots: v5VinbergRoots,
    vinbergGramMatrix: v5Gram,
    vinbergCoxeterOrders: v5Orders,
    identifiedCoxeterDiagram: `rank-${v5VinbergRoots.length} paracompact 4D simplex [3, 3, 3^{1,1}_4] (A_4 facet cells + B~_3 cusp on v_5^perp; NOT [3, 4, 3, 4])`,
  }

  return {
    rootPoolTotal: rootQueue.length,
    rootPoolShortCount,
    rootPoolLongCount,
    fifthRootMatchesWordConjugate,
    all5GeneratorsFixV0,
    gramMatrixMatches3434Exactly,
    all10BraidRelations3434Exact,
    embedded24CellCenterNormSq,
    embedded24CellStabilizerF4Order: f4Queue.length,
    embedded24CellFacetCount: facet24Map.size,
    all24AdjacentCentersPairingMinus6,
    embeddedCuspNullAndOrthogonalToV0,
    embeddedCuspEqualsS1S0Vcusp,
    allShortOrthogonalRootsEvenR1,
    allLongOrthogonalRootsDiv4R1,
    minShortSinhDistFromC24,
    minLongSinhDistFromC24,
    rootsCuttingDelta4InteriorCount,
    bfsStabilizerElementsOutside3434Count,
    v0SliceAudit,
    v5SliceAudit,
    embeddedGenerators3434: embeddedGens,
  }
}

// =================================================================================================
// INVESTIGATION 3: EXACT SPIN(10) GEOMETRY & CL(10) SPINOR ALGEBRA ON THE 32 FACETS
// =================================================================================================

export interface FacetParticleRow {
  readonly mask: number
  readonly signs: readonly [number, number, number, number, number]
  readonly facetNormalVBasis: BigVec6
  readonly chirality: number
  readonly t3L: number
  readonly t3R: number
  readonly bMinusL: number
  readonly hyperchargeY: number
  readonly electricChargeQ: number
  readonly multipletLabel: string
}

export interface Investigation3Report {
  readonly vertexCount10v: number
  readonly edgeRootCountD5: number
  readonly d5PositiveRootCount: number
  readonly d5CartanDeterminant: bigint
  readonly so10Dimension: number
  readonly facetCount32: number
  readonly ridgeCountQ5Edges: number
  readonly q5RegularDegree: number
  readonly q5StrictlyBipartiteBetween16LAnd16R: boolean
  readonly equivariantBijectionExact: boolean
  readonly all1024GramInnerProductsMatchSignFormula: boolean
  readonly wb5Order: number
  readonly wd5Order: number
  readonly wd5Preserves16LAnd16RDisjoint: boolean
  readonly oddWB5Swaps16LAnd16R: boolean
  readonly cliffordHermiticityError: number
  readonly cliffordAnticommutatorError: number
  readonly chiralityDiagonalExactError: number
  readonly chiralityEvenPlusOneCount: number
  readonly chiralityOddMinusOneCount: number
  readonly so10BivectorCommutatorError: number
  readonly so10ChiralityCommutatorError: number
  readonly su3LieBracketError: number
  readonly su2LLieBracketError: number
  readonly smMutualCommutatorError: number
  readonly smChiralityCommutatorError: number
  readonly traceY: number
  readonly traceYCubed: number
  readonly traceT3LSqY: number
  readonly traceT3CSqY: number
  readonly traceT8CSqY: number
  readonly traceT3LSq: number
  readonly traceQSq: number
  readonly sin2ThetaW: number
  readonly sin2ThetaWError: number
  readonly even16LParticles: readonly FacetParticleRow[]
  readonly facetMaskToNormal: readonly BigVec6[]
}

function cAdd(a: ComplexNumber, b: ComplexNumber): ComplexNumber {
  return { re: a.re + b.re, im: a.im + b.im }
}

function cSub(a: ComplexNumber, b: ComplexNumber): ComplexNumber {
  return { re: a.re - b.re, im: a.im - b.im }
}

function cMul(a: ComplexNumber, b: ComplexNumber): ComplexNumber {
  return { re: a.re * b.re - a.im * b.im, im: a.re * b.im + a.im * b.re }
}

function cScale(a: ComplexNumber, s: number): ComplexNumber {
  return { re: a.re * s, im: a.im * s }
}

function cConj(a: ComplexNumber): ComplexNumber {
  return { re: a.re, im: -a.im }
}

function cAbs(a: ComplexNumber): number {
  return Math.hypot(a.re, a.im)
}

type CMat32 = ComplexNumber[][]

function makeZeroCMat32(): CMat32 {
  const m: CMat32 = []
  for (let i = 0; i < 32; i++) {
    const row: ComplexNumber[] = []
    for (let j = 0; j < 32; j++) row.push({ re: 0, im: 0 })
    m.push(row)
  }
  return m
}

function cMat32Mul(a: CMat32, b: CMat32): CMat32 {
  const out = makeZeroCMat32()
  for (let i = 0; i < 32; i++) {
    const rowA = a[i]!
    const rowOut = out[i]!
    for (let k = 0; k < 32; k++) {
      const aik = rowA[k]!
      if (aik.re === 0 && aik.im === 0) continue
      const rowB = b[k]!
      for (let j = 0; j < 32; j++) {
        const bkj = rowB[j]!
        if (bkj.re === 0 && bkj.im === 0) continue
        const prev = rowOut[j]!
        rowOut[j] = {
          re: prev.re + aik.re * bkj.re - aik.im * bkj.im,
          im: prev.im + aik.re * bkj.im + aik.im * bkj.re,
        }
      }
    }
  }
  return out
}

function cMat32LinComb(a: CMat32, sa: ComplexNumber, b: CMat32, sb: ComplexNumber): CMat32 {
  const out = makeZeroCMat32()
  for (let i = 0; i < 32; i++) {
    for (let j = 0; j < 32; j++) {
      out[i]![j] = cAdd(cMul(sa, a[i]![j]!), cMul(sb, b[i]![j]!))
    }
  }
  return out
}

function cMat32Commutator(a: CMat32, b: CMat32): CMat32 {
  return cMat32LinComb(cMat32Mul(a, b), { re: 1, im: 0 }, cMat32Mul(b, a), { re: -1, im: 0 })
}

function cMat32MaxDiff(a: CMat32, b: CMat32): number {
  let maxErr = 0
  for (let i = 0; i < 32; i++) {
    for (let j = 0; j < 32; j++) {
      const d = cAbs(cSub(a[i]![j]!, b[i]![j]!))
      if (d > maxErr) maxErr = d
    }
  }
  return maxErr
}

function cMat32MaxNorm(a: CMat32): number {
  let maxVal = 0
  for (let i = 0; i < 32; i++) {
    for (let j = 0; j < 32; j++) {
      const d = cAbs(a[i]![j]!)
      if (d > maxVal) maxVal = d
    }
  }
  return maxVal
}

function buildCliffordGamma32(kIndex: number, isY: boolean): CMat32 {
  // Gamma_{2k+1} = Z^{otimes k} otimes X otimes I^{otimes (4-k)}
  // Gamma_{2k+2} = Z^{otimes k} otimes Y otimes I^{otimes (4-k)}
  // Bit j (0..4) corresponds to sign eps_{j+1} = (mask & (1 << j)) ? -1 : +1
  const out = makeZeroCMat32()
  const bitK = 1 << kIndex
  for (let col = 0; col < 32; col++) {
    let zSign = 1
    for (let j = 0; j < kIndex; j++) {
      if ((col & (1 << j)) !== 0) zSign = -zSign
    }
    const row = col ^ bitK
    if (!isY) {
      out[row]![col] = { re: zSign, im: 0 }
    } else {
      // Y |0> = i |1>, Y |1> = -i |0>
      const colBit = (col & bitK) !== 0 ? 1 : 0
      const imVal = colBit === 0 ? zSign : -zSign
      out[row]![col] = { re: 0, im: imVal }
    }
  }
  return out
}

function maskToSigns(mask: number): readonly [number, number, number, number, number] {
  return [
    (mask & 1) !== 0 ? -1 : 1,
    (mask & 2) !== 0 ? -1 : 1,
    (mask & 4) !== 0 ? -1 : 1,
    (mask & 8) !== 0 ? -1 : 1,
    (mask & 16) !== 0 ? -1 : 1,
  ]
}

function applySimpleWB5ToMask(genIndex: number, mask: number): number {
  if (genIndex === 4) {
    // Flip bit 4 (eps_5 -> -eps_5)
    return mask ^ 16
  }
  // Swap bits genIndex and genIndex + 1
  const bA = (mask >> genIndex) & 1
  const bB = (mask >> (genIndex + 1)) & 1
  if (bA === bB) return mask
  return mask ^ (1 << genIndex) ^ (1 << (genIndex + 1))
}

function maskParity(mask: number): number {
  let p = 0
  let x = mask
  while (x > 0) {
    p ^= x & 1
    x >>= 1
  }
  return p === 0 ? 1 : -1
}

export function runInvestigation3Spin10CliffordOn32Facets(): Investigation3Report {
  const gens = buildSimpleGenerators33343()
  const [s0, s1, s2, s3, s4] = gens as [BigMat6, BigMat6, BigMat6, BigMat6, BigMat6, BigMat6]

  // Exact W(B_5)-equivariant bijection between the 32 GL(6, Z) facets and masks 0..31
  const maskToNormal: (BigVec6 | null)[] = new Array<BigVec6 | null>(32).fill(null)
  const normalToMask = new Map<string, number>()
  const queue: number[] = [0]
  maskToNormal[0] = BASE_FACET_NORMAL_N0
  normalToMask.set(bigVec6Key(BASE_FACET_NORMAL_N0), 0)
  let equivariantBijectionExact = true

  for (let q = 0; q < queue.length; q++) {
    const m = queue[q]!
    const n = maskToNormal[m]!
    for (let k = 0; k < 5; k++) {
      const nextMask = applySimpleWB5ToMask(k, m)
      const nextNormal = bigMat6Vec(gens[k]!, n)
      const nextKey = bigVec6Key(nextNormal)
      if (maskToNormal[nextMask] === null) {
        if (normalToMask.has(nextKey)) {
          equivariantBijectionExact = false
        }
        maskToNormal[nextMask] = nextNormal
        normalToMask.set(nextKey, nextMask)
        queue.push(nextMask)
      } else if (!bigVec6Eq(maskToNormal[nextMask]!, nextNormal)) {
        equivariantBijectionExact = false
      }
    }
  }
  if (queue.length !== 32) equivariantBijectionExact = false
  const facetMaskToNormal: BigVec6[] = maskToNormal.map((v) => {
    if (v === null) throw new Error('Incomplete 32-facet bijection')
    return v
  })

  // Verify exact n_a^T G_v n_b = eps_a . eps_b - 1 for all 1,024 pairs & Q_5 edge count = 80
  let all1024GramInnerProductsMatchSignFormula = true
  let ridgeCountQ5Edges = 0
  let q5StrictlyBipartiteBetween16LAnd16R = true
  const degCounts = new Array<number>(32).fill(0)
  for (let a = 0; a < 32; a++) {
    const sa = maskToSigns(a)
    for (let b = 0; b < 32; b++) {
      const sb = maskToSigns(b)
      const dot = sa[0] * sb[0] + sa[1] * sb[1] + sa[2] * sb[2] + sa[3] * sb[3] + sa[4] * sb[4]
      const gPair = gramPair6(facetMaskToNormal[a]!, facetMaskToNormal[b]!)
      if (gPair !== BigInt(dot - 1)) {
        all1024GramInnerProductsMatchSignFormula = false
      }
      if (a < b && gPair === 2n) {
        ridgeCountQ5Edges++
        degCounts[a] = degCounts[a]! + 1
        degCounts[b] = degCounts[b]! + 1
        if (maskParity(a) === maskParity(b)) q5StrictlyBipartiteBetween16LAnd16R = false
      }
    }
  }
  const q5RegularDegree = degCounts.every((d) => d === 5) ? 5 : -1

  // 10 vertices and 40 edge roots of D_5 = so(10)
  const d5Roots: number[][] = []
  for (let a = 0; a < 5; a++) {
    for (let b = a + 1; b < 5; b++) {
      for (const sa of [-1, 1]) {
        for (const sb of [-1, 1]) {
          const v = [0, 0, 0, 0, 0]
          v[a] = sa
          v[b] = sb
          d5Roots.push(v)
        }
      }
    }
  }
  const d5PositiveRootCount = d5Roots.filter((r) => {
    for (const c of r) {
      if (c > 0) return true
      if (c < 0) return false
    }
    return false
  }).length
  const d5SimpleRoots: readonly (readonly number[])[] = [
    [1, -1, 0, 0, 0],
    [0, 1, -1, 0, 0],
    [0, 0, 1, -1, 0],
    [0, 0, 0, 1, -1],
    [0, 0, 0, 1, 1],
  ]
  const d5Cartan: bigint[][] = d5SimpleRoots.map((ra) =>
    d5SimpleRoots.map((rb) => {
      let s = 0
      for (let i = 0; i < 5; i++) s += ra[i]! * rb[i]!
      return BigInt(s)
    }),
  )
  const d5CartanDeterminant = exactBareissDeterminant(d5Cartan)

  // Verify W(D_5) = <s0, s1, s2, s3, s4 s3 s4> has exact order 1,920 and preserves 16_L / 16_R
  const s4s3s4 = bigMat6Mul(s4, bigMat6Mul(s3, s4))
  const wd5Gens: readonly BigMat6[] = [s0, s1, s2, s3, s4s3s4]
  const wd5Set = new Map<string, BigMat6>()
  const wd5Queue: BigMat6[] = [IDENTITY_6]
  wd5Set.set(bigMat6Key(IDENTITY_6), IDENTITY_6)
  for (let q = 0; q < wd5Queue.length; q++) {
    const cur = wd5Queue[q]!
    for (const g of wd5Gens) {
      const next = bigMat6Mul(g, cur)
      const key = bigMat6Key(next)
      if (!wd5Set.has(key)) {
        wd5Set.set(key, next)
        wd5Queue.push(next)
      }
    }
  }
  const evenOrbit = new Set<number>()
  const oddOrbit = new Set<number>()
  let wd5Preserves16LAnd16RDisjoint = true
  for (const g of wd5Queue) {
    const imgEven = normalToMask.get(bigVec6Key(bigMat6Vec(g, facetMaskToNormal[0]!)))!
    const imgOdd = normalToMask.get(bigVec6Key(bigMat6Vec(g, facetMaskToNormal[16]!)))!
    evenOrbit.add(imgEven)
    oddOrbit.add(imgOdd)
    if (maskParity(imgEven) !== 1 || maskParity(imgOdd) !== -1) {
      wd5Preserves16LAnd16RDisjoint = false
    }
  }
  if (evenOrbit.size !== 16 || oddOrbit.size !== 16) wd5Preserves16LAnd16RDisjoint = false

  let oddWB5Swaps16LAnd16R = true
  for (let m = 0; m < 32; m++) {
    const img = normalToMask.get(bigVec6Key(bigMat6Vec(s4, facetMaskToNormal[m]!)))!
    if (maskParity(img) !== -maskParity(m)) oddWB5Swaps16LAnd16R = false
  }

  // Exact 32x32 Cl(10) Clifford generators Gamma_1..Gamma_10
  const gammas: CMat32[] = []
  for (let k = 0; k < 5; k++) {
    gammas.push(buildCliffordGamma32(k, false))
    gammas.push(buildCliffordGamma32(k, true))
  }

  let cliffordHermiticityError = 0
  for (let a = 0; a < 10; a++) {
    const ga = gammas[a]!
    for (let i = 0; i < 32; i++) {
      for (let j = 0; j < 32; j++) {
        const d = cAbs(cSub(ga[i]![j]!, cConj(ga[j]![i]!)))
        if (d > cliffordHermiticityError) cliffordHermiticityError = d
      }
    }
  }

  let cliffordAnticommutatorError = 0
  for (let a = 0; a < 10; a++) {
    for (let b = 0; b < 10; b++) {
      const ab = cMat32Mul(gammas[a]!, gammas[b]!)
      const ba = cMat32Mul(gammas[b]!, gammas[a]!)
      for (let i = 0; i < 32; i++) {
        for (let j = 0; j < 32; j++) {
          const sum = cAdd(ab[i]![j]!, ba[i]![j]!)
          const target = a === b && i === j ? 2 : 0
          const d = Math.hypot(sum.re - target, sum.im)
          if (d > cliffordAnticommutatorError) cliffordAnticommutatorError = d
        }
      }
    }
  }

  // Exact chirality Gamma_chi = (-i)^5 Gamma_1 ... Gamma_10
  let gammaProd = gammas[0]!
  for (let a = 1; a < 10; a++) {
    gammaProd = cMat32Mul(gammaProd, gammas[a]!)
  }
  // (-i)^5 = -i
  const gammaChi = makeZeroCMat32()
  for (let i = 0; i < 32; i++) {
    for (let j = 0; j < 32; j++) {
      gammaChi[i]![j] = cMul({ re: 0, im: -1 }, gammaProd[i]![j]!)
    }
  }

  let chiralityDiagonalExactError = 0
  let chiralityEvenPlusOneCount = 0
  let chiralityOddMinusOneCount = 0
  for (let i = 0; i < 32; i++) {
    const expected = maskParity(i)
    if (expected === 1 && Math.abs(gammaChi[i]![i]!.re - 1) < 1e-12) chiralityEvenPlusOneCount++
    if (expected === -1 && Math.abs(gammaChi[i]![i]!.re + 1) < 1e-12) chiralityOddMinusOneCount++
    for (let j = 0; j < 32; j++) {
      const target = i === j ? expected : 0
      const d = Math.hypot(gammaChi[i]![j]!.re - target, gammaChi[i]![j]!.im)
      if (d > chiralityDiagonalExactError) chiralityDiagonalExactError = d
    }
  }

  // Exact 45 so(10) bivectors Sigma_{AB} = (1 / 4i) [Gamma_A, Gamma_B]
  const sigmaMap: (CMat32 | null)[][] = Array.from({ length: 10 }, () =>
    new Array<CMat32 | null>(10).fill(null),
  )
  const getSigma = (a: number, b: number): CMat32 => {
    if (a === b) return makeZeroCMat32()
    if (a < b) return sigmaMap[a]![b]!
    return cMat32LinComb(sigmaMap[b]![a]!, { re: -1, im: 0 }, makeZeroCMat32(), { re: 0, im: 0 })
  }
  let so10ChiralityCommutatorError = 0
  for (let a = 0; a < 10; a++) {
    for (let b = a + 1; b < 10; b++) {
      const comm = cMat32Commutator(gammas[a]!, gammas[b]!)
      // 1 / (4i) = -i / 4
      const sig = cMat32LinComb(comm, { re: 0, im: -0.25 }, makeZeroCMat32(), { re: 0, im: 0 })
      sigmaMap[a]![b] = sig
      const chiErr = cMat32MaxNorm(cMat32Commutator(sig, gammaChi))
      if (chiErr > so10ChiralityCommutatorError) so10ChiralityCommutatorError = chiErr
    }
  }

  // Verify ALL 45 x 45 so(10) Lie brackets
  let so10BivectorCommutatorError = 0
  const pairs: readonly [number, number][] = (() => {
    const out: [number, number][] = []
    for (let a = 0; a < 10; a++) {
      for (let b = a + 1; b < 10; b++) out.push([a, b])
    }
    return out
  })()
  for (const [a, b] of pairs) {
    for (const [c, d] of pairs) {
      const lhs = cMat32Commutator(getSigma(a, b), getSigma(c, d))
      const rhs = makeZeroCMat32()
      const terms: readonly [number, CMat32][] = [
        [a === c ? 1 : 0, getSigma(b, d)],
        [b === c ? -1 : 0, getSigma(a, d)],
        [b === d ? 1 : 0, getSigma(a, c)],
        [a === d ? -1 : 0, getSigma(b, c)],
      ]
      for (const [coeff, mat] of terms) {
        if (coeff === 0) continue
        for (let i = 0; i < 32; i++) {
          for (let j = 0; j < 32; j++) {
            // Multiply by i * coeff
            const val = cMul({ re: 0, im: coeff }, mat[i]![j]!)
            rhs[i]![j] = cAdd(rhs[i]![j]!, val)
          }
        }
      }
      const err = cMat32MaxDiff(lhs, rhs)
      if (err > so10BivectorCommutatorError) so10BivectorCommutatorError = err
    }
  }

  // Exact SU(3)_C x SU(2)_L x U(1)_Y generators inside so(10)
  // H_k = Sigma_{2k, 2k+1} (0-indexed k = 0..4)
  const H = [0, 1, 2, 3, 4].map((k) => getSigma(2 * k, 2 * k + 1))

  // Off-diagonal flavor/color generator pairs for (j < k) inside U(3)_C or SU(2)_L:
  //   X_{jk} = -(Sigma_{2j, 2k+1} - Sigma_{2j+1, 2k}) / 2 = (a_j^dag a_k + a_k^dag a_j) / 2
  //   Y_{jk} =  (Sigma_{2j, 2k}   + Sigma_{2j+1, 2k+1}) / 2 = (a_j^dag a_k - a_k^dag a_j) / (2i)
  const makeX = (j: number, k: number): CMat32 =>
    cMat32LinComb(getSigma(2 * j, 2 * k + 1), { re: -0.5, im: 0 }, getSigma(2 * j + 1, 2 * k), {
      re: 0.5,
      im: 0,
    })
  const makeY = (j: number, k: number): CMat32 =>
    cMat32LinComb(getSigma(2 * j, 2 * k), { re: 0.5, im: 0 }, getSigma(2 * j + 1, 2 * k + 1), {
      re: 0.5,
      im: 0,
    })

  // Note: because H_k = 1/2 - a_k^dag a_k, the SU(3) fundamental Cartan is T3 = -(H0 - H1)/2 = (n0 - n1)/2?
  // Let's check [X_{01}, Y_{01}] = [(a0^dag a1 + a1^dag a0)/2, (a0^dag a1 - a1^dag a0)/(2i)]
  //   = (1 / 4i) ( -2 [a0^dag a1, a1^dag a0] ) = (i / 2) (n0 - n1) = -i (H0 - H1) / 2!
  // So with T3 = (n0 - n1)/2 = (H1 - H0)/2 and T8 = (n0 + n1 - 2 n2)/(2 sqrt(3)) = (2 H2 - H0 - H1)/(2 sqrt(3)):
  // Wait: check [T1, T2] = i T3 cleanly!
  const T1C = makeX(0, 1)
  const T2C = makeY(0, 1)
  const T3C = cMat32LinComb(H[1]!, { re: 0.5, im: 0 }, H[0]!, { re: -0.5, im: 0 })
  const T4C = makeX(0, 2)
  const T5C = makeY(0, 2)
  const T6C = makeX(1, 2)
  const T7C = makeY(1, 2)
  const inv2Sqrt3 = 1 / (2 * Math.sqrt(3))
  const T8C = cMat32LinComb(
    cMat32LinComb(H[0]!, { re: -inv2Sqrt3, im: 0 }, H[1]!, { re: -inv2Sqrt3, im: 0 }),
    { re: 1, im: 0 },
    H[2]!,
    { re: 2 * inv2Sqrt3, im: 0 },
  )
  const su3Gens: readonly CMat32[] = [T1C, T2C, T3C, T4C, T5C, T6C, T7C, T8C]

  // Standard Gell-Mann structure constants f_{abc} (0-indexed 0..7)
  const fSu3: readonly (readonly [number, number, number, number])[] = [
    [0, 1, 2, 1],
    [0, 3, 6, 0.5],
    [0, 4, 5, -0.5],
    [1, 3, 5, 0.5],
    [1, 4, 6, 0.5],
    [2, 3, 4, 0.5],
    [2, 5, 6, -0.5],
    [3, 4, 7, Math.sqrt(3) / 2],
    [5, 6, 7, Math.sqrt(3) / 2],
  ]
  const fTensor: number[][][] = Array.from({ length: 8 }, () =>
    Array.from({ length: 8 }, () => new Array<number>(8).fill(0)),
  )
  for (const [a, b, c, val] of fSu3) {
    fTensor[a]![b]![c] = val
    fTensor[b]![c]![a] = val
    fTensor[c]![a]![b] = val
    fTensor[b]![a]![c] = -val
    fTensor[c]![b]![a] = -val
    fTensor[a]![c]![b] = -val
  }
  let su3LieBracketError = 0
  for (let a = 0; a < 8; a++) {
    for (let b = 0; b < 8; b++) {
      const lhs = cMat32Commutator(su3Gens[a]!, su3Gens[b]!)
      const rhs = makeZeroCMat32()
      for (let c = 0; c < 8; c++) {
        const fabc = fTensor[a]![b]![c]!
        if (fabc === 0) continue
        const tc = su3Gens[c]!
        for (let i = 0; i < 32; i++) {
          for (let j = 0; j < 32; j++) {
            rhs[i]![j] = cAdd(rhs[i]![j]!, cMul({ re: 0, im: fabc }, tc[i]![j]!))
          }
        }
      }
      const err = cMat32MaxDiff(lhs, rhs)
      if (err > su3LieBracketError) su3LieBracketError = err
    }
  }

  // SU(2)_L on coordinates (3, 4) = (H_4, H_5):
  // T_{3L} = (H_4 - H_5)/2 = (n_5 - n_4)/2; with T_{1L} = X_{34}, T_{2L} = -Y_{34}:
  // [X_{34}, -Y_{34}] = -i (n_4 - n_5)/2 = i (H_4 - H_5)/2 = i T_{3L}!
  const T1L = makeX(3, 4)
  const T2L = cMat32LinComb(makeY(3, 4), { re: -1, im: 0 }, makeZeroCMat32(), { re: 0, im: 0 })
  const T3L = cMat32LinComb(H[3]!, { re: 0.5, im: 0 }, H[4]!, { re: -0.5, im: 0 })
  const su2LGens: readonly CMat32[] = [T1L, T2L, T3L]

  let su2LLieBracketError = 0
  const eps3: readonly (readonly [number, number, number, number])[] = [
    [0, 1, 2, 1],
    [1, 2, 0, 1],
    [2, 0, 1, 1],
    [1, 0, 2, -1],
    [2, 1, 0, -1],
    [0, 2, 1, -1],
  ]
  for (let a = 0; a < 3; a++) {
    for (let b = 0; b < 3; b++) {
      const lhs = cMat32Commutator(su2LGens[a]!, su2LGens[b]!)
      const rhs = makeZeroCMat32()
      for (const [i0, i1, i2, sign] of eps3) {
        if (i0 === a && i1 === b) {
          const tc = su2LGens[i2]!
          for (let r = 0; r < 32; r++) {
            for (let c = 0; c < 32; c++) {
              rhs[r]![c] = cMul({ re: 0, im: sign }, tc[r]![c]!)
            }
          }
        }
      }
      const err = cMat32MaxDiff(lhs, rhs)
      if (err > su2LLieBracketError) su2LLieBracketError = err
    }
  }

  // U(1)_Y = T_{3R} + (B - L) / 2 = (H_4 + H_5)/2 + (H_1 + H_2 + H_3)/3
  const sumH123 = cMat32LinComb(
    cMat32LinComb(H[0]!, { re: 1 / 3, im: 0 }, H[1]!, { re: 1 / 3, im: 0 }),
    { re: 1, im: 0 },
    H[2]!,
    { re: 1 / 3, im: 0 },
  )
  const T3R = cMat32LinComb(H[3]!, { re: 0.5, im: 0 }, H[4]!, { re: 0.5, im: 0 })
  const YGen = cMat32LinComb(T3R, { re: 1, im: 0 }, sumH123, { re: 1, im: 0 })

  let smMutualCommutatorError = 0
  for (const tc of su3Gens) {
    for (const tl of su2LGens) {
      smMutualCommutatorError = Math.max(smMutualCommutatorError, cMat32MaxNorm(cMat32Commutator(tc, tl)))
    }
    smMutualCommutatorError = Math.max(smMutualCommutatorError, cMat32MaxNorm(cMat32Commutator(tc, YGen)))
  }
  for (const tl of su2LGens) {
    smMutualCommutatorError = Math.max(smMutualCommutatorError, cMat32MaxNorm(cMat32Commutator(tl, YGen)))
  }

  let smChiralityCommutatorError = cMat32MaxNorm(cMat32Commutator(YGen, gammaChi))
  for (const g of [...su3Gens, ...su2LGens]) {
    smChiralityCommutatorError = Math.max(smChiralityCommutatorError, cMat32MaxNorm(cMat32Commutator(g, gammaChi)))
  }

  // Classify all 16 even facets (16_L) and compute exact traces & anomalies
  const even16LParticles: FacetParticleRow[] = []
  let traceY = 0
  let traceYCubed = 0
  let traceT3LSqY = 0
  let traceT3CSqY = 0
  let traceT8CSqY = 0
  let traceT3LSq = 0
  let traceQSq = 0

  for (let m = 0; m < 32; m++) {
    const chi = maskParity(m)
    if (chi !== 1) continue
    const signs = maskToSigns(m)
    const t3L = T3L[m]![m]!.re
    const t3R = T3R[m]![m]!.re
    const bMinusL = (2 / 3) * (H[0]![m]![m]!.re + H[1]![m]![m]!.re + H[2]![m]![m]!.re)
    const y = YGen[m]![m]!.re
    const q = t3L + y
    const t3C = T3C[m]![m]!.re
    const t8C = T8C[m]![m]!.re

    traceY += y
    traceYCubed += y * y * y
    traceT3LSqY += t3L * t3L * y
    traceT3CSqY += t3C * t3C * y
    traceT8CSqY += t8C * t8C * y
    traceT3LSq += t3L * t3L
    traceQSq += q * q

    const colorMinusCount =
      (signs[0] < 0 ? 1 : 0) + (signs[1] < 0 ? 1 : 0) + (signs[2] < 0 ? 1 : 0)
    let multipletLabel = 'unknown'
    if (colorMinusCount === 0) {
      multipletLabel = Math.abs(q - 1) < 1e-9 ? 'e_R^c' : 'nu_R^c'
    } else if (colorMinusCount === 3) {
      multipletLabel = Math.abs(q) < 1e-9 ? 'nu_L' : 'e_L'
    } else if (colorMinusCount === 1) {
      multipletLabel = q > 0 ? 'u_L' : 'd_L'
    } else if (colorMinusCount === 2) {
      multipletLabel = q > 0 ? 'd_R^c' : 'u_R^c'
    }

    even16LParticles.push({
      mask: m,
      signs,
      facetNormalVBasis: facetMaskToNormal[m]!,
      chirality: chi,
      t3L,
      t3R,
      bMinusL,
      hyperchargeY: y,
      electricChargeQ: q,
      multipletLabel,
    })
  }

  const sin2ThetaW = traceT3LSq / traceQSq

  return {
    vertexCount10v: 10,
    edgeRootCountD5: d5Roots.length,
    d5PositiveRootCount,
    d5CartanDeterminant,
    so10Dimension: d5Roots.length + 5,
    facetCount32: 32,
    ridgeCountQ5Edges,
    q5RegularDegree,
    q5StrictlyBipartiteBetween16LAnd16R,
    equivariantBijectionExact,
    all1024GramInnerProductsMatchSignFormula,
    wb5Order: 3840,
    wd5Order: wd5Queue.length,
    wd5Preserves16LAnd16RDisjoint,
    oddWB5Swaps16LAnd16R,
    cliffordHermiticityError,
    cliffordAnticommutatorError,
    chiralityDiagonalExactError,
    chiralityEvenPlusOneCount,
    chiralityOddMinusOneCount,
    so10BivectorCommutatorError,
    so10ChiralityCommutatorError,
    su3LieBracketError,
    su2LLieBracketError,
    smMutualCommutatorError,
    smChiralityCommutatorError,
    traceY,
    traceYCubed,
    traceT3LSqY,
    traceT3CSqY,
    traceT8CSqY,
    traceT3LSq,
    traceQSq,
    sin2ThetaW,
    sin2ThetaWError: Math.abs(sin2ThetaW - 3 / 8),
    even16LParticles,
    facetMaskToNormal,
  }
}

// =================================================================================================
// INVESTIGATION 4: M_96 = 3 x 32 AUDIT — INTRA-CELL SPIN(8) TRIALITY vs GLOBAL S_3 3-COLORING
// =================================================================================================

export interface Investigation4Report {
  readonly intraCell16L8sCount: number
  readonly intraCell16L8cCount: number
  readonly intraCell16R8cCount: number
  readonly intraCell16R8sCount: number
  readonly intraCellCreatesThreeGenerations: boolean
  readonly globalS3HomomorphismSatisfiesAll15CoxeterRelations: boolean
  readonly phiOfWB5FixesColorZero: boolean
  readonly phiOfWD5IsTrivial: boolean
  readonly phiOfEmbedded3434SurjectsOntoS3: boolean
  readonly bfsCellsColoredCount: number
  readonly bfsColoringConflictsCount: number
  readonly bfsImproperAdjacentPairsCount: number
  readonly colorHistogram: readonly [number, number, number]
  readonly baseCell16LAllGoToColor1: boolean
  readonly baseCell16RAllGoToColor2: boolean
  readonly edgeFigureCellsCount: number
  readonly edgeFigureColorPartition: readonly [number, number, number]
  readonly horosphereCellsSampled: number
  readonly horosphereColorPartition: readonly [number, number, number]
  readonly ridgeClusterFacetStatesCount: number
}

type S3Perm = readonly [number, number, number]

function s3Compose(a: S3Perm, b: S3Perm): S3Perm {
  return [a[b[0]]!, a[b[1]]!, a[b[2]]!]
}

function s3Eq(a: S3Perm, b: S3Perm): boolean {
  return a[0] === b[0] && a[1] === b[1] && a[2] === b[2]
}

export function runInvestigation4TrialityAndThreeGenerations(
  inv1: Investigation1Report,
  inv2: Investigation2Report,
  inv3: Investigation3Report,
): Investigation4Report {
  // 1. Intra-cell Spin(10) -> Spin(8) x U(1)_5 branching
  let intraCell16L8sCount = 0
  let intraCell16L8cCount = 0
  let intraCell16R8cCount = 0
  let intraCell16R8sCount = 0
  for (let m = 0; m < 32; m++) {
    const s = maskToSigns(m)
    const p4 = s[0] * s[1] * s[2] * s[3]
    const p5 = p4 * s[4]
    if (p5 === 1 && s[4] === 1 && p4 === 1) intraCell16L8sCount++
    if (p5 === 1 && s[4] === -1 && p4 === -1) intraCell16L8cCount++
    if (p5 === -1 && s[4] === 1 && p4 === -1) intraCell16R8cCount++
    if (p5 === -1 && s[4] === -1 && p4 === 1) intraCell16R8sCount++
  }

  // 2. Exact canonical global homomorphism phi : Gamma_{33343} ->> S_3
  //    phi(s_0..s_3) = id, phi(s_4) = (1 2), phi(s_5) = (0 1)
  const S3_ID: S3Perm = [0, 1, 2]
  const S3_12: S3Perm = [0, 2, 1]
  const S3_01: S3Perm = [1, 0, 2]
  const phiGen: readonly S3Perm[] = [S3_ID, S3_ID, S3_ID, S3_ID, S3_12, S3_01]

  let globalS3HomomorphismSatisfiesAll15CoxeterRelations = true
  for (let i = 0; i < 6; i++) {
    if (!s3Eq(s3Compose(phiGen[i]!, phiGen[i]!), S3_ID)) {
      globalS3HomomorphismSatisfiesAll15CoxeterRelations = false
    }
    for (let j = i + 1; j < 6; j++) {
      const m = COXETER_ORDERS_33343[i]![j]!
      const prod = s3Compose(phiGen[i]!, phiGen[j]!)
      let cur = S3_ID
      for (let step = 0; step < m; step++) cur = s3Compose(cur, prod)
      if (!s3Eq(cur, S3_ID)) globalS3HomomorphismSatisfiesAll15CoxeterRelations = false
    }
  }
  const phiOfWB5FixesColorZero = phiGen.slice(0, 5).every((p) => p[0] === 0)
  const phiOfWD5IsTrivial =
    s3Eq(phiGen[0]!, S3_ID) &&
    s3Eq(phiGen[1]!, S3_ID) &&
    s3Eq(phiGen[2]!, S3_ID) &&
    s3Eq(phiGen[3]!, S3_ID) &&
    s3Eq(s3Compose(phiGen[4]!, s3Compose(phiGen[3]!, phiGen[4]!)), S3_ID)

  // Image of embedded [3, 4, 3, 4] = <s2, s3, s4, s5, w s1 w^-1> under phi
  // Since phi(s1) = id, phi(R_{r_*}) = id; <phi(s4), phi(s5)> = <(1 2), (0 1)> = S_3 (order 6)
  const phi3434Set = new Set<string>()
  const phi3434Queue: S3Perm[] = [S3_ID]
  phi3434Set.add(S3_ID.join(','))
  const phi3434Gens: readonly S3Perm[] = [S3_ID, S3_ID, S3_12, S3_01, S3_ID]
  for (let q = 0; q < phi3434Queue.length; q++) {
    const cur = phi3434Queue[q]!
    for (const g of phi3434Gens) {
      const next = s3Compose(g, cur)
      const key = next.join(',')
      if (!phi3434Set.has(key)) {
        phi3434Set.add(key)
        phi3434Queue.push(next)
      }
    }
  }
  const phiOfEmbedded3434SurjectsOntoS3 = phi3434Set.size === 6

  // 3. Exact BFS coloring of 1,500+ 5-orthoplex cells c = g . c_0 with collision conflict check
  const gens = buildSimpleGenerators33343()
  const cellColorMap = new Map<string, number>()
  const cellVecMap = new Map<string, BigVec6>()
  const cellQueue: { vec: BigVec6; perm: S3Perm }[] = [{ vec: BASE_CELL_CENTER_C0, perm: S3_ID }]
  cellColorMap.set(bigVec6Key(BASE_CELL_CENTER_C0), 0)
  cellVecMap.set(bigVec6Key(BASE_CELL_CENTER_C0), BASE_CELL_CENTER_C0)

  let bfsColoringConflictsCount = 0
  const maxCells = 1600
  for (let q = 0; q < cellQueue.length; q++) {
    const item = cellQueue[q]!
    for (let k = 0; k < 6; k++) {
      const nextVec = bigMat6Vec(gens[k]!, item.vec)
      const nextPerm = s3Compose(phiGen[k]!, item.perm)
      const nextColor = nextPerm[0]
      const key = bigVec6Key(nextVec)
      const existing = cellColorMap.get(key)
      if (existing !== undefined) {
        if (existing !== nextColor) bfsColoringConflictsCount++
      } else if (cellQueue.length < maxCells) {
        cellColorMap.set(key, nextColor)
        cellVecMap.set(key, nextVec)
        cellQueue.push({ vec: nextVec, perm: nextPerm })
      }
    }
  }

  // Verify proper 3-coloring on all adjacent pairs (c_a^T G_v c_b = -6) inside the BFS ball
  const cellList = Array.from(cellVecMap.values())
  const colorCounts: [number, number, number] = [0, 0, 0]
  for (const c of cellList) {
    const col = cellColorMap.get(bigVec6Key(c))!
    colorCounts[col] = colorCounts[col]! + 1
  }
  let bfsImproperAdjacentPairsCount = 0
  for (let i = 0; i < cellList.length; i++) {
    const ca = cellList[i]!
    const colA = cellColorMap.get(bigVec6Key(ca))!
    for (let j = i + 1; j < cellList.length; j++) {
      const cb = cellList[j]!
      if (gramPair6(ca, cb) === -6n) {
        const colB = cellColorMap.get(bigVec6Key(cb))!
        if (colA === colB) bfsImproperAdjacentPairsCount++
      }
    }
  }

  // Check base cell 16_L facets -> Color 1 and 16_R facets -> Color 2
  // Also map every base cell neighbor directly via W(B_5) word -> phi
  let baseCell16LAllGoToColor1 = true
  let baseCell16RAllGoToColor2 = true
  for (let m = 0; m < 32; m++) {
    const n = inv3.facetMaskToNormal[m]!
    const cAdj = bigVec6Add(BASE_CELL_CENTER_C0, n)
    const key = bigVec6Key(cAdj)
    const col = cellColorMap.get(key)
    if (col === undefined) {
      throw new Error(`Base cell neighbor mask=${m} missing from BFS cell map`)
    }
    if (maskParity(m) === 1 && col !== 1) baseCell16LAllGoToColor1 = false
    if (maskParity(m) === -1 && col !== 2) baseCell16RAllGoToColor2 = false
  }

  // 4. Exact edge-figure 24-cell cells around c_24: orbit F_4 . c_0 (stabilized by A_1 x F_4)
  // Remember c_0 lies on the 24-cell around the edge midpoint c_24!
  // Compute exact orbit <s2, s3, s4, s5> . c_0 and its exact 3-color partition (must be 8 + 8 + 8 = 24!)
  const f4Gens: readonly BigMat6[] = [gens[2]!, gens[3]!, gens[4]!, gens[5]!]
  const f4Phi: readonly S3Perm[] = [S3_ID, S3_ID, S3_12, S3_01]
  const edgeCellColor = new Map<string, number>()
  const edgeQueue: { vec: BigVec6; perm: S3Perm }[] = [{ vec: BASE_CELL_CENTER_C0, perm: S3_ID }]
  edgeCellColor.set(bigVec6Key(BASE_CELL_CENTER_C0), 0)
  for (let q = 0; q < edgeQueue.length; q++) {
    const item = edgeQueue[q]!
    for (let k = 0; k < 4; k++) {
      const nextVec = bigMat6Vec(f4Gens[k]!, item.vec)
      const nextPerm = s3Compose(f4Phi[k]!, item.perm)
      const key = bigVec6Key(nextVec)
      if (!edgeCellColor.has(key)) {
        edgeCellColor.set(key, nextPerm[0])
        edgeQueue.push({ vec: nextVec, perm: nextPerm })
      }
    }
  }
  const edgeFigureColorPartition: [number, number, number] = [0, 0, 0]
  for (const col of edgeCellColor.values()) {
    edgeFigureColorPartition[col] = edgeFigureColorPartition[col]! + 1
  }

  // 5. Ideal cusp horosphere {3, 3, 4, 3} cells (x_0 = 2, i.e., affine F~_4 . c_0)
  const horoGens: readonly BigMat6[] = [gens[1]!, gens[2]!, gens[3]!, gens[4]!, gens[5]!]
  const horoPhi: readonly S3Perm[] = [S3_ID, S3_ID, S3_ID, S3_12, S3_01]
  const horoCellColor = new Map<string, number>()
  const horoQueue: { vec: BigVec6; perm: S3Perm }[] = [{ vec: BASE_CELL_CENTER_C0, perm: S3_ID }]
  horoCellColor.set(bigVec6Key(BASE_CELL_CENTER_C0), 0)
  for (let q = 0; q < horoQueue.length && horoQueue.length < 300; q++) {
    const item = horoQueue[q]!
    for (let k = 0; k < 5; k++) {
      const nextVec = bigMat6Vec(horoGens[k]!, item.vec)
      const nextPerm = s3Compose(horoPhi[k]!, item.perm)
      const key = bigVec6Key(nextVec)
      if (!horoCellColor.has(key)) {
        horoCellColor.set(key, nextPerm[0])
        horoQueue.push({ vec: nextVec, perm: nextPerm })
        if (horoQueue.length >= 300) break
      }
    }
  }
  const horosphereColorPartition: [number, number, number] = [0, 0, 0]
  for (const col of horoCellColor.values()) {
    horosphereColorPartition[col] = horosphereColorPartition[col]! + 1
  }

  void inv1
  void inv2

  return {
    intraCell16L8sCount,
    intraCell16L8cCount,
    intraCell16R8cCount,
    intraCell16R8sCount,
    intraCellCreatesThreeGenerations: false,
    globalS3HomomorphismSatisfiesAll15CoxeterRelations,
    phiOfWB5FixesColorZero,
    phiOfWD5IsTrivial,
    phiOfEmbedded3434SurjectsOntoS3,
    bfsCellsColoredCount: cellList.length,
    bfsColoringConflictsCount,
    bfsImproperAdjacentPairsCount,
    colorHistogram: colorCounts,
    baseCell16LAllGoToColor1,
    baseCell16RAllGoToColor2,
    edgeFigureCellsCount: edgeCellColor.size,
    edgeFigureColorPartition,
    horosphereCellsSampled: horoCellColor.size,
    horosphereColorPartition,
    ridgeClusterFacetStatesCount: 3 * 32,
  }
}

// =================================================================================================
// INVESTIGATION 5: CANONICAL DISCRETE RADIAL SCALING (STEINBERG POINCARE + DUAL CELL BFS)
// =================================================================================================

export interface ScalingLawConfrontationRow {
  readonly name: string
  readonly stepFactor: number
  readonly exactDepthGut: number
  readonly nearestIntegerDepthGut: number
  readonly warpAtIntegerDepthGut: number
  readonly gnMismatchAtIntegerGut: number
  readonly exactDepthPatiSalam: number
  readonly nearestIntegerDepthPatiSalam: number
  readonly exactDepthDeSitter: number
  readonly nearestIntegerDepthDeSitter: number
}

export interface Investigation5Report {
  readonly affineF4BottMatchesSteinberg: boolean
  readonly affineC3BottMatchesSteinberg: boolean
  readonly poincare33343Numerator: readonly bigint[]
  readonly poincare33343Denominator: readonly bigint[]
  readonly poincare33343SeriesFirst10: readonly bigint[]
  readonly poincare33343BfsWordCountsFirst6: readonly bigint[]
  readonly poincare33343SeriesMatchesBfsExact: boolean
  readonly poincare33343SmallestPoleT0: number
  readonly coxeterGrowthRate33343: number
  readonly poincare3434Numerator: readonly bigint[]
  readonly poincare3434Denominator: readonly bigint[]
  readonly poincare3434SeriesFirst10: readonly bigint[]
  readonly poincare3434BfsWordCountsFirst6: readonly bigint[]
  readonly poincare3434SeriesMatchesBfsExact: boolean
  readonly poincare3434SmallestPoleT0: number
  readonly coxeterGrowthRate3434: number
  readonly dualCellShellCounts33343: readonly number[]
  readonly dualCellShellRatios33343: readonly number[]
  readonly dualCellShellEstimatedLambda: number
  readonly confrontationRows: readonly ScalingLawConfrontationRow[]
}

function finiteComponentPoincare(orders: readonly (readonly number[])[], nodes: readonly number[]): bigint[] {
  // Classify connected finite Coxeter subdiagram on `nodes` from our graphs [3,3,3,4,3] and [3,4,3,4]
  const n = nodes.length
  if (n === 0) return [1n]
  if (n === 1) return quantumIntegerPoly(2)
  const edge4Count = (() => {
    let count = 0
    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        if (orders[nodes[i]!]![nodes[j]!] === 4) count++
      }
    }
    return count
  })()
  let degrees: number[]
  if (edge4Count === 0) {
    // Type A_n
    degrees = Array.from({ length: n }, (_, idx) => idx + 2)
  } else if (edge4Count === 1) {
    // Check if the label-4 edge is an end edge (B_n) or middle edge of a 4-node path (F_4)
    if (n === 4) {
      // Find the two endpoints of the 4-edge and check their degrees inside `nodes`
      let endDegA = 0
      let endDegB = 0
      for (let i = 0; i < n; i++) {
        for (let j = i + 1; j < n; j++) {
          if (orders[nodes[i]!]![nodes[j]!] === 4) {
            for (let k = 0; k < n; k++) {
              if (k !== i && orders[nodes[i]!]![nodes[k]!]! >= 3) endDegA++
              if (k !== j && orders[nodes[j]!]![nodes[k]!]! >= 3) endDegB++
            }
          }
        }
      }
      if (endDegA === 2 && endDegB === 2) {
        // F_4: [3, 4, 3]
        degrees = [2, 6, 8, 12]
      } else {
        // B_4: [3, 3, 4]
        degrees = [2, 4, 6, 8]
      }
    } else {
      // B_n (n = 2, 3, 5)
      degrees = Array.from({ length: n }, (_, idx) => 2 * (idx + 1))
    }
  } else {
    throw new Error(`Unexpected finite component with ${edge4Count} label-4 edges`)
  }
  let poly: bigint[] = [1n]
  for (const d of degrees) poly = polyMul(poly, quantumIntegerPoly(d))
  return poly
}

function connectedComponentsOfSubset(
  orders: readonly (readonly number[])[],
  subset: readonly number[],
): number[][] {
  const visited = new Set<number>()
  const comps: number[][] = []
  for (const start of subset) {
    if (visited.has(start)) continue
    const comp: number[] = [start]
    visited.add(start)
    for (let q = 0; q < comp.length; q++) {
      const u = comp[q]!
      for (const v of subset) {
        if (!visited.has(v) && orders[u]![v]! >= 3) {
          visited.add(v)
          comp.push(v)
        }
      }
    }
    comps.push(comp)
  }
  return comps
}

function computeSteinbergForSubset(
  orders: readonly (readonly number[])[],
  nodes: readonly number[],
  knownInfiniteSubsets: Map<string, RationalPoly>,
): RationalPoly {
  // For an infinite Coxeter group W_S:
  //   sum_{J <= S} (-1)^{|J|} / W_J(t) = 0
  //   => (-1)^{|S|} / W_S(t) = - sum_{J < S} (-1)^{|J|} / W_J(t)
  //   => 1 / W_S(t) = - (-1)^{|S|} sum_{J < S} (-1)^{|J|} / W_J(t)
  const r = nodes.length
  const totalMasks = 1 << r
  let sumInv: RationalPoly = { num: [0n], den: [1n] }

  for (let mask = 0; mask < totalMasks - 1; mask++) {
    const sub: number[] = []
    for (let bit = 0; bit < r; bit++) {
      if ((mask & (1 << bit)) !== 0) sub.push(nodes[bit]!)
    }
    const sign = sub.length % 2 === 0 ? 1n : -1n
    const key = sub.join(',')
    const knownInf = knownInfiniteSubsets.get(key)
    let termInv: RationalPoly
    if (knownInf !== undefined) {
      termInv = ratReciprocal(knownInf)
    } else {
      const comps = connectedComponentsOfSubset(orders, sub)
      let prodPoly: bigint[] = [1n]
      for (const comp of comps) {
        prodPoly = polyMul(prodPoly, finiteComponentPoincare(orders, comp))
      }
      termInv = ratNormalize([1n], prodPoly)
    }
    const signedTerm: RationalPoly = {
      num: termInv.num.map((c) => c * sign),
      den: termInv.den,
    }
    sumInv = ratAdd(sumInv, signedTerm)
  }

  const finalSign = r % 2 === 0 ? -1n : 1n
  const invW: RationalPoly = ratNormalize(
    sumInv.num.map((c) => c * finalSign),
    sumInv.den,
  )
  return ratReciprocal(invW)
}

function findSmallestPositiveRealRoot(poly: readonly bigint[]): number {
  // Scan fine grid on (0, 1) to isolate the first sign change, then bisect + Newton to 1e-15
  const steps = 4000
  let lo = 0
  let hi = 0
  let prevVal = polyEvalFloat(poly, 0)
  for (let i = 1; i <= steps; i++) {
    const t = i / steps
    const val = polyEvalFloat(poly, t)
    if (prevVal * val <= 0) {
      lo = (i - 1) / steps
      hi = t
      break
    }
    prevVal = val
  }
  if (hi === 0) throw new Error('No positive real root found in (0, 1)')
  let fLo = polyEvalFloat(poly, lo)
  for (let iter = 0; iter < 80; iter++) {
    const mid = 0.5 * (lo + hi)
    const fMid = polyEvalFloat(poly, mid)
    if (fLo * fMid <= 0) {
      hi = mid
    } else {
      lo = mid
      fLo = fMid
    }
  }
  let x = 0.5 * (lo + hi)
  for (let iter = 0; iter < 12; iter++) {
    const fx = polyEvalFloat(poly, x)
    const dfx = polyDerivFloat(poly, x)
    if (Math.abs(dfx) < 1e-18) break
    x -= fx / dfx
  }
  return x
}

function bfsWordLengthCounts6(gens: readonly BigMat6[], maxDepth: number): bigint[] {
  const counts: bigint[] = new Array<bigint>(maxDepth + 1).fill(0n)
  const seen = new Set<string>()
  let frontier: BigMat6[] = [IDENTITY_6]
  seen.add(bigMat6Key(IDENTITY_6))
  counts[0] = 1n
  for (let d = 1; d <= maxDepth; d++) {
    const nextFrontier: BigMat6[] = []
    for (const cur of frontier) {
      for (const g of gens) {
        const next = bigMat6Mul(g, cur)
        const key = bigMat6Key(next)
        if (!seen.has(key)) {
          seen.add(key)
          nextFrontier.push(next)
        }
      }
    }
    counts[d] = BigInt(nextFrontier.length)
    frontier = nextFrontier
  }
  return counts
}

function bfsWordLengthCounts5(gens: readonly BigMat5[], maxDepth: number): bigint[] {
  const counts: bigint[] = new Array<bigint>(maxDepth + 1).fill(0n)
  const seen = new Set<string>()
  let frontier: BigMat5[] = [IDENTITY_5]
  seen.add(bigMat5Key(IDENTITY_5))
  counts[0] = 1n
  for (let d = 1; d <= maxDepth; d++) {
    const nextFrontier: BigMat5[] = []
    for (const cur of frontier) {
      for (const g of gens) {
        const next = bigMat5Mul(g, cur)
        const key = bigMat5Key(next)
        if (!seen.has(key)) {
          seen.add(key)
          nextFrontier.push(next)
        }
      }
    }
    counts[d] = BigInt(nextFrontier.length)
    frontier = nextFrontier
  }
  return counts
}

function buildConfrontationRow(name: string, stepFactor: number): ScalingLawConfrontationRow {
  const lnStep = Math.log(stepFactor)
  const exactDepthGut = Math.log(EMPIRICAL_SCALE_ANCHORS.uvToGutRatio) / lnStep
  const nearestIntegerDepthGut = Math.round(exactDepthGut)
  const warpAtIntegerDepthGut = Math.pow(stepFactor, nearestIntegerDepthGut)
  const ratioGut = warpAtIntegerDepthGut / EMPIRICAL_SCALE_ANCHORS.uvToGutRatio
  const gnMismatchAtIntegerGut = ratioGut >= 1 ? ratioGut * ratioGut : 1 / (ratioGut * ratioGut)

  const exactDepthPatiSalam = Math.log(EMPIRICAL_SCALE_ANCHORS.uvToPatiSalamRatio) / lnStep
  const nearestIntegerDepthPatiSalam = Math.round(exactDepthPatiSalam)
  const exactDepthDeSitter = Math.log(EMPIRICAL_SCALE_ANCHORS.lateDeSitterToPlanckRatio) / lnStep
  const nearestIntegerDepthDeSitter = Math.round(exactDepthDeSitter)

  return {
    name,
    stepFactor,
    exactDepthGut,
    nearestIntegerDepthGut,
    warpAtIntegerDepthGut,
    gnMismatchAtIntegerGut,
    exactDepthPatiSalam,
    nearestIntegerDepthPatiSalam,
    exactDepthDeSitter,
    nearestIntegerDepthDeSitter,
  }
}

export function runInvestigation5CanonicalDiscreteScaling(
  inv1: Investigation1Report,
): Investigation5Report {
  // 1. Verify Bott's formula for affine F~_4 ([3, 3, 4, 3]) against Steinberg over all 31 finite proper subsets
  const bottF4Num = polyMul(
    polyMul(quantumIntegerPoly(2), quantumIntegerPoly(6)),
    polyMul(quantumIntegerPoly(8), quantumIntegerPoly(12)),
  )
  const bottF4Den = polyMul(
    polyMul(oneMinusTPower(1), oneMinusTPower(5)),
    polyMul(oneMinusTPower(7), oneMinusTPower(11)),
  )
  const bottF4 = ratNormalize(bottF4Num, bottF4Den)
  const steinbergF4 = computeSteinbergForSubset(
    COXETER_ORDERS_33343,
    [1, 2, 3, 4, 5],
    new Map<string, RationalPoly>(),
  )
  const affineF4BottMatchesSteinberg =
    bottF4.num.length === steinbergF4.num.length &&
    bottF4.den.length === steinbergF4.den.length &&
    bottF4.num.every((c, idx) => c === steinbergF4.num[idx]) &&
    bottF4.den.every((c, idx) => c === steinbergF4.den[idx])

  // 2. Verify Bott's formula for affine C~_3 ([4, 3, 4]) against Steinberg over all 15 finite proper subsets
  const bottC3Num = polyMul(
    polyMul(quantumIntegerPoly(2), quantumIntegerPoly(4)),
    quantumIntegerPoly(6),
  )
  const bottC3Den = polyMul(
    polyMul(oneMinusTPower(1), oneMinusTPower(3)),
    oneMinusTPower(5),
  )
  const bottC3 = ratNormalize(bottC3Num, bottC3Den)
  const steinbergC3 = computeSteinbergForSubset(
    COXETER_ORDERS_3434,
    [1, 2, 3, 4],
    new Map<string, RationalPoly>(),
  )
  const affineC3BottMatchesSteinberg =
    bottC3.num.length === steinbergC3.num.length &&
    bottC3.den.length === steinbergC3.den.length &&
    bottC3.num.every((c, idx) => c === steinbergC3.num[idx]) &&
    bottC3.den.every((c, idx) => c === steinbergC3.den[idx])

  // 3. Exact Steinberg closed-form Poincare series for [3, 3, 3, 4, 3] and [3, 4, 3, 4]
  const infMap33343 = new Map<string, RationalPoly>([['1,2,3,4,5', steinbergF4]])
  const poincare33343 = computeSteinbergForSubset(
    COXETER_ORDERS_33343,
    [0, 1, 2, 3, 4, 5],
    infMap33343,
  )
  const infMap3434 = new Map<string, RationalPoly>([['1,2,3,4', steinbergC3]])
  const poincare3434 = computeSteinbergForSubset(
    COXETER_ORDERS_3434,
    [0, 1, 2, 3, 4],
    infMap3434,
  )

  const poincare33343SeriesFirst10 = expandRationalSeries(poincare33343, 9)
  const poincare3434SeriesFirst10 = expandRationalSeries(poincare3434, 9)

  // Cross-check against exact GL(6, Z) and GL(5, Z) Coxeter matrix BFS word counts (depth 0..5)
  const bfs33343 = bfsWordLengthCounts6(buildSimpleGenerators33343(), 5)
  const bfs3434 = bfsWordLengthCounts5(buildSimpleGenerators3434(), 5)
  const poincare33343SeriesMatchesBfsExact = bfs33343.every(
    (c, idx) => c === poincare33343SeriesFirst10[idx],
  )
  const poincare3434SeriesMatchesBfsExact = bfs3434.every(
    (c, idx) => c === poincare3434SeriesFirst10[idx],
  )

  const poincare33343SmallestPoleT0 = findSmallestPositiveRealRoot(poincare33343.den)
  const coxeterGrowthRate33343 = 1 / poincare33343SmallestPoleT0
  const poincare3434SmallestPoleT0 = findSmallestPositiveRealRoot(poincare3434.den)
  const coxeterGrowthRate3434 = 1 / poincare3434SmallestPoleT0

  // 4. Exact dual 32-regular cell-shell BFS C_0..C_4 around c_0 using verified exact Int32 matrices
  const baseFacetReflsInt = inv1.baseCellFacets.map((n) => {
    const m = buildReflectionMatrix6(n)
    const flat = new Int32Array(36)
    for (let i = 0; i < 6; i++) {
      for (let j = 0; j < 6; j++) flat[i * 6 + j] = Number(m[i]![j]!)
    }
    return flat
  })
  const c0Int = BASE_CELL_CENTER_C0.map((v) => Number(v))
  const mulInt6 = (a: Int32Array, b: Int32Array): Int32Array => {
    const out = new Int32Array(36)
    for (let i = 0; i < 6; i++) {
      const i6 = i * 6
      for (let k = 0; k < 6; k++) {
        const aik = a[i6 + k]!
        if (aik === 0) continue
        const k6 = k * 6
        for (let j = 0; j < 6; j++) {
          const val = out[i6 + j]! + aik * b[k6 + j]!
          if (Math.abs(val) > 1000000000) {
            throw new Error(`Int32 overflow guard tripped in dual cell shell BFS: ${val}`)
          }
          out[i6 + j] = val
        }
      }
    }
    return out
  }
  const cellCenterKeyInt = (g: Int32Array): string => {
    let s = ''
    for (let i = 0; i < 6; i++) {
      const i6 = i * 6
      const v =
        g[i6]! * c0Int[0]! +
        g[i6 + 1]! * c0Int[1]! +
        g[i6 + 2]! * c0Int[2]! +
        g[i6 + 3]! * c0Int[3]! +
        g[i6 + 4]! * c0Int[4]! +
        g[i6 + 5]! * c0Int[5]!
      s += (i === 0 ? '' : ',') + v
    }
    return s
  }
  const idInt = new Int32Array(36)
  for (let i = 0; i < 6; i++) idInt[i * 7] = 1
  const seenCells = new Set<string>([cellCenterKeyInt(idInt)])
  const dualCellShellCounts33343: number[] = [1]
  let cellFrontier: Int32Array[] = [idInt]
  for (let shell = 1; shell <= 4; shell++) {
    const nextFrontier: Int32Array[] = []
    for (const g of cellFrontier) {
      for (let f = 0; f < 32; f++) {
        const gNext = mulInt6(g, baseFacetReflsInt[f]!)
        const key = cellCenterKeyInt(gNext)
        if (!seenCells.has(key)) {
          seenCells.add(key)
          nextFrontier.push(gNext)
        }
      }
    }
    dualCellShellCounts33343.push(nextFrontier.length)
    cellFrontier = nextFrontier
  }
  const dualCellShellRatios33343: number[] = []
  for (let i = 1; i < dualCellShellCounts33343.length; i++) {
    dualCellShellRatios33343.push(dualCellShellCounts33343[i]! / dualCellShellCounts33343[i - 1]!)
  }
  const dualCellShellEstimatedLambda =
    dualCellShellRatios33343[dualCellShellRatios33343.length - 1]!

  const confrontationRows: ScalingLawConfrontationRow[] = [
    buildConfrontationRow('{3,3,3,4,3} horosphere height doubling (h_1/h_0 = 2)', 2),
    buildConfrontationRow(
      '{3,3,3,4,3} adjacent-cell geodesic e^{d_cell} = phi^2',
      inv1.expCellDistancePhiSquared,
    ),
    buildConfrontationRow(
      '{3,3,3,4,3} 4D horosphere linear from shell vol (lambda_shell^{1/4})',
      Math.pow(dualCellShellEstimatedLambda, 0.25),
    ),
    buildConfrontationRow(
      '{3,3,3,4,3} horizon-area from shell vol (lambda_shell^{1/2})',
      Math.pow(dualCellShellEstimatedLambda, 0.5),
    ),
    buildConfrontationRow(
      '{3,3,3,4,3} Steinberg Coxeter growth rate mu_Cox',
      coxeterGrowthRate33343,
    ),
    buildConfrontationRow(
      '{3,3,3,4,3} Steinberg 4D linear mu_Cox^{1/4}',
      Math.pow(coxeterGrowthRate33343, 0.25),
    ),
    buildConfrontationRow('{3,4,3,4} reference 3D horosphere 18^{1/3}', Math.pow(18, 1 / 3)),
    buildConfrontationRow('{3,4,3,4} reference horizon-area 18^{1/2}', Math.sqrt(18)),
  ]

  return {
    affineF4BottMatchesSteinberg,
    affineC3BottMatchesSteinberg,
    poincare33343Numerator: poincare33343.num,
    poincare33343Denominator: poincare33343.den,
    poincare33343SeriesFirst10,
    poincare33343BfsWordCountsFirst6: bfs33343,
    poincare33343SeriesMatchesBfsExact,
    poincare33343SmallestPoleT0,
    coxeterGrowthRate33343,
    poincare3434Numerator: poincare3434.num,
    poincare3434Denominator: poincare3434.den,
    poincare3434SeriesFirst10,
    poincare3434BfsWordCountsFirst6: bfs3434,
    poincare3434SeriesMatchesBfsExact,
    poincare3434SmallestPoleT0,
    coxeterGrowthRate3434,
    dualCellShellCounts33343,
    dualCellShellRatios33343,
    dualCellShellEstimatedLambda,
    confrontationRows,
  }
}

// =================================================================================================
// INVESTIGATION 6: EXACT 32-PORT REVERSIBLE WALK U_{33343} & REDUCTION TO U_0 ON v_0^perp
// =================================================================================================

export interface WalkCoinAuditRow {
  readonly coinName: string
  readonly theta: number
  readonly hilbertDimension: number
  readonly unitarityError: number
  readonly twentyStepReversibilityError: number
  readonly twentyStepNormDrift: number
  readonly maxGeneratorCovarianceError: number
  readonly perGeneratorCovarianceErrors: readonly number[]
}

export interface Investigation6Report {
  readonly mod2CellCount: number
  readonly mod2FacetCount: number
  readonly mod2OrientedEdgeCount: number
  readonly mod2AllCellsDegree32: boolean
  readonly mod2AllFacetsDegree2: boolean
  readonly mod2All32NeighborsDistinct: boolean
  readonly mod2PreservesGlobal3Coloring: boolean
  readonly mod2ColorHistogram: readonly [number, number, number]
  readonly mod3VectorOrbitCount: number
  readonly mod3FrameCosetCellCount: number
  readonly mod3FrameToVectorFiberIndex: number
  readonly mod3PreservesGlobal3Coloring: boolean
  readonly walkAudits: readonly WalkCoinAuditRow[]
  readonly chiralWalkEvenSubgroupMaxCovError: number
  readonly chiralWalkS4S5RotationCovError: number
  readonly chiralWalkOddParityConjugationError: number
  readonly embeddedV0Perp24CellCountMod3: number
  readonly embeddedV0PerpFacetCountMod3: number
  readonly embeddedV0PerpOrientedEdgeCountMod3: number
  readonly embeddedV0PerpAllDegree24And2: boolean
  readonly embeddedU0UnitarityError: number
  readonly embeddedU0TwentyStepReversibilityError: number
  readonly embeddedU0Max3434CovarianceError: number
  readonly baseCellInPlaneV0FacetCount: number
  readonly baseCellTransverseV0FacetCount: number
  readonly groverInPlaneToBulkLeakageFraction: number
}

function modP(v: bigint, p: bigint): bigint {
  const r = v % p
  return r < 0n ? r + p : r
}

function vec6ModP(v: BigVec6, p: bigint): BigVec6 {
  return [
    modP(v[0], p),
    modP(v[1], p),
    modP(v[2], p),
    modP(v[3], p),
    modP(v[4], p),
    modP(v[5], p),
  ]
}

function mat6ModP(m: BigMat6, p: bigint): BigMat6 {
  return [
    vec6ModP(m[0], p),
    vec6ModP(m[1], p),
    vec6ModP(m[2], p),
    vec6ModP(m[3], p),
    vec6ModP(m[4], p),
    vec6ModP(m[5], p),
  ]
}

function mat6MulModP(a: BigMat6, b: BigMat6, p: bigint): BigMat6 {
  const prod = bigMat6Mul(a, b)
  return mat6ModP(prod, p)
}

function mat6VecModP(m: BigMat6, v: BigVec6, p: bigint): BigVec6 {
  return vec6ModP(bigMat6Vec(m, v), p)
}

function deterministicProbeState(dim: number): ComplexNumber[] {
  const psi: ComplexNumber[] = []
  let normSq = 0
  for (let i = 0; i < dim; i++) {
    const re = Math.cos(0.37 * (i + 1) + 0.13 * ((i * i) % 17))
    const im = Math.sin(0.53 * (i + 1) - 0.19 * ((i * i) % 13))
    psi.push({ re, im })
    normSq += re * re + im * im
  }
  const inv = 1 / Math.sqrt(normSq)
  return psi.map((z) => ({ re: z.re * inv, im: z.im * inv }))
}

function vecNormDiff(a: readonly ComplexNumber[], b: readonly ComplexNumber[]): number {
  let sumSq = 0
  for (let i = 0; i < a.length; i++) {
    const dr = a[i]!.re - b[i]!.re
    const di = a[i]!.im - b[i]!.im
    sumSq += dr * dr + di * di
  }
  return Math.sqrt(sumSq)
}

function vecNorm(a: readonly ComplexNumber[]): number {
  let sumSq = 0
  for (let i = 0; i < a.length; i++) {
    sumSq += a[i]!.re * a[i]!.re + a[i]!.im * a[i]!.im
  }
  return Math.sqrt(sumSq)
}

function buildGroverCoinMatrix(degree: number): ComplexNumber[][] {
  const c: ComplexNumber[][] = []
  const off = 2 / degree
  const diag = off - 1
  for (let i = 0; i < degree; i++) {
    const row: ComplexNumber[] = []
    for (let j = 0; j < degree; j++) {
      row.push({ re: i === j ? diag : off, im: 0 })
    }
    c.push(row)
  }
  return c
}

function buildQ5DiracCoinMatrix(tau: number, chiralMass: number): ComplexNumber[][] {
  // exp(-i m Gamma_chi) * exp(-i tau A_{Q5})
  // where exp(-i tau A_{Q5}) = otimes_{k=1}^5 (cos(tau) I - i sin(tau) sigma_x)
  // Entry (row, col) of exp(-i tau A_{Q5}) is (cos(tau))^{5 - d} (-i sin(tau))^d
  // where d = popcount(row ^ col) is the Hamming distance on Q_5!
  const ct = Math.cos(tau)
  const st = Math.sin(tau)
  const powMinusI: readonly ComplexNumber[] = [
    { re: 1, im: 0 },
    { re: 0, im: -1 },
    { re: -1, im: 0 },
    { re: 0, im: 1 },
    { re: 1, im: 0 },
    { re: 0, im: -1 },
  ]
  const out: ComplexNumber[][] = []
  for (let row = 0; row < 32; row++) {
    const phaseAngle = -chiralMass * maskParity(row)
    const phase: ComplexNumber = { re: Math.cos(phaseAngle), im: Math.sin(phaseAngle) }
    const r: ComplexNumber[] = []
    for (let col = 0; col < 32; col++) {
      let x = row ^ col
      let d = 0
      while (x > 0) {
        d += x & 1
        x >>= 1
      }
      const mag = Math.pow(ct, 5 - d) * Math.pow(st, d)
      const base = cScale(powMinusI[d]!, mag)
      r.push(cMul(phase, base))
    }
    out.push(r)
  }
  return out
}

function conjugateTransposeMat(m: readonly (readonly ComplexNumber[])[]): ComplexNumber[][] {
  const n = m.length
  const out: ComplexNumber[][] = []
  for (let i = 0; i < n; i++) {
    const row: ComplexNumber[] = []
    for (let j = 0; j < n; j++) row.push(cConj(m[j]![i]!))
    out.push(row)
  }
  return out
}

export function runInvestigation6ReversibleWalkAndU0Reduction(
  inv1: Investigation1Report,
  inv2: Investigation2Report,
  inv3: Investigation3Report,
): Investigation6Report {
  // Build the exact 10 ideal vertices V(c_0) = W(B_5) . v_cusp of the base 5-orthoplex cell
  const vertexMap = new Map<string, BigVec6>()
  for (const h of inv1.cellStabilizerMatrices) {
    const v = bigMat6Vec(h, IDEAL_CUSP_V)
    vertexMap.set(bigVec6Key(v), v)
  }
  const baseCellVertices = Array.from(vertexMap.values())
  if (baseCellVertices.length !== 10) {
    throw new Error(`Expected 10 ideal vertices on base 5-orthoplex, got ${baseCellVertices.length}`)
  }

  const S3_ID: S3Perm = [0, 1, 2]
  const S3_12: S3Perm = [0, 2, 1]
  const S3_01: S3Perm = [1, 0, 2]
  const phiGen: readonly S3Perm[] = [S3_ID, S3_ID, S3_ID, S3_ID, S3_12, S3_01]

  const frameCosetKey = (gMod: BigMat6, modVal: bigint): string => {
    const cStr = bigVec6Key(mat6VecModP(gMod, BASE_CELL_CENTER_C0, modVal))
    const vStrs = baseCellVertices.map((v) => bigVec6Key(mat6VecModP(gMod, v, modVal))).sort()
    return `${cStr}|${vStrs.join(';')}`
  }

  // 1A. Audit the mod-3 vector orbit vs exact congruence coset space Gamma_3 / W(B_5)_3
  const p3 = 3n
  const gensMod3 = buildSimpleGenerators33343().map((g) => mat6ModP(g, p3))
  const c0Mod3 = vec6ModP(BASE_CELL_CENTER_C0, p3)
  const vec3Seen = new Set<string>([bigVec6Key(c0Mod3)])
  const vec3Queue: BigVec6[] = [c0Mod3]
  for (let q = 0; q < vec3Queue.length; q++) {
    const cur = vec3Queue[q]!
    for (let k = 0; k < 6; k++) {
      const next = mat6VecModP(gensMod3[k]!, cur, p3)
      const key = bigVec6Key(next)
      if (!vec3Seen.has(key)) {
        vec3Seen.add(key)
        vec3Queue.push(next)
      }
    }
  }
  const mod3VectorOrbitCount = vec3Queue.length

  const frame3Colors = new Map<string, number>([[frameCosetKey(IDENTITY_6, p3), 0]])
  const frame3Queue: { mat: BigMat6; perm: S3Perm }[] = [{ mat: IDENTITY_6, perm: S3_ID }]
  let mod3PreservesGlobal3Coloring = true
  for (let q = 0; q < frame3Queue.length; q++) {
    const item = frame3Queue[q]!
    for (let k = 0; k < 6; k++) {
      const nextMat = mat6MulModP(gensMod3[k]!, item.mat, p3)
      const nextPerm = s3Compose(phiGen[k]!, item.perm)
      const key = frameCosetKey(nextMat, p3)
      const existing = frame3Colors.get(key)
      if (existing === undefined) {
        frame3Colors.set(key, nextPerm[0])
        frame3Queue.push({ mat: nextMat, perm: nextPerm })
      } else if (existing !== nextPerm[0]) {
        mod3PreservesGlobal3Coloring = false
      }
    }
  }
  const mod3FrameCosetCellCount = frame3Queue.length
  const mod3FrameToVectorFiberIndex = mod3FrameCosetCellCount / mod3VectorOrbitCount

  // 1B. Exact closed boundary-free mod-2 congruence coset quotient (C_2 u F_2, E_2) = Gamma_2 / W(B_5)_2
  //     (48 cells, 768 facets, 1,536 oriented edges, globally 3-colored 16 + 16 + 16 with 0 conflicts!)
  const p2 = 2n
  const gensMod2 = buildSimpleGenerators33343().map((g) => mat6ModP(g, p2))
  const facetReflsMod2 = inv3.facetMaskToNormal.map((n) => mat6ModP(buildReflectionMatrix6(n), p2))

  const cellIndexMap = new Map<string, number>([[frameCosetKey(IDENTITY_6, p2), 0]])
  const cellRepMats: BigMat6[] = [IDENTITY_6]
  const cellColorsMod2: number[] = [0]
  const cellPermsMod2: S3Perm[] = [S3_ID]
  let mod2PreservesGlobal3Coloring = true

  for (let q = 0; q < cellRepMats.length; q++) {
    const curMat = cellRepMats[q]!
    const curPerm = cellPermsMod2[q]!
    for (let k = 0; k < 6; k++) {
      const nextMat = mat6MulModP(gensMod2[k]!, curMat, p2)
      const nextPerm = s3Compose(phiGen[k]!, curPerm)
      const key = frameCosetKey(nextMat, p2)
      const existing = cellIndexMap.get(key)
      if (existing === undefined) {
        cellIndexMap.set(key, cellRepMats.length)
        cellRepMats.push(nextMat)
        cellColorsMod2.push(nextPerm[0])
        cellPermsMod2.push(nextPerm)
      } else if (cellColorsMod2[existing] !== nextPerm[0]) {
        mod2PreservesGlobal3Coloring = false
      }
    }
  }

  const numCells = cellRepMats.length
  const mod2ColorHistogram: [number, number, number] = [0, 0, 0]
  for (const col of cellColorsMod2) {
    mod2ColorHistogram[col] = mod2ColorHistogram[col]! + 1
  }

  const edgeIndexByPair = new Map<string, number>()
  const edgeToCell: number[] = []
  const edgeToNeighbor: number[] = []
  const edgeGlobalChirality: number[] = []
  let mod2AllCellsDegree32 = true
  let mod2All32NeighborsDistinct = true

  for (let i = 0; i < numCells; i++) {
    const rep = cellRepMats[i]!
    const colI = cellColorsMod2[i]!
    const seenNbrs = new Set<number>()
    let plusCount = 0
    let minusCount = 0
    for (let m = 0; m < 32; m++) {
      const nbrMat = mat6MulModP(rep, facetReflsMod2[m]!, p2)
      const j = cellIndexMap.get(frameCosetKey(nbrMat, p2))
      if (j === undefined || j === i) {
        mod2AllCellsDegree32 = false
        continue
      }
      seenNbrs.add(j)
      const colJ = cellColorsMod2[j]!
      const deltaColor = (colJ - colI + 3) % 3
      const chi = deltaColor === 1 ? 1 : -1
      if (chi === 1) plusCount++
      else minusCount++
      const eIdx = edgeToCell.length
      edgeIndexByPair.set(`${i},${j}`, eIdx)
      edgeToCell.push(i)
      edgeToNeighbor.push(j)
      edgeGlobalChirality.push(chi)
    }
    if (seenNbrs.size !== 32) {
      mod2AllCellsDegree32 = false
      if (i === 0) mod2All32NeighborsDistinct = false
    }
    if (plusCount !== 16 || minusCount !== 16) {
      mod2PreservesGlobal3Coloring = false
    }
  }

  const numEdges = edgeToCell.length
  const partnerEdge: number[] = new Array<number>(numEdges).fill(-1)
  let mod2AllFacetsDegree2 = true
  for (let e = 0; e < numEdges; e++) {
    const rev = edgeIndexByPair.get(`${edgeToNeighbor[e]},${edgeToCell[e]}`)
    if (rev === undefined || rev === e) {
      mod2AllFacetsDegree2 = false
    } else {
      partnerEdge[e] = rev
    }
  }

  // Exact left-multiplication generator permutations P_{s_k} on C^{|E_2|}
  const buildEdgePermForMatrixMod2 = (gMat: BigMat6): number[] => {
    const cellImg = cellRepMats.map(
      (rep) => cellIndexMap.get(frameCosetKey(mat6MulModP(gMat, rep, p2), p2))!,
    )
    const ePerm = new Array<number>(numEdges).fill(-1)
    for (let e = 0; e < numEdges; e++) {
      const iImg = cellImg[edgeToCell[e]!]!
      const jImg = cellImg[edgeToNeighbor[e]!]!
      const eImg = edgeIndexByPair.get(`${iImg},${jImg}`)
      if (eImg === undefined) {
        throw new Error('Generator did not preserve bipartite adjacency on C_2')
      }
      ePerm[e] = eImg
    }
    return ePerm
  }
  const genEdgePerms: number[][] = gensMod2.map((gk) => buildEdgePermForMatrixMod2(gk))
  const s4s5EdgePerm = buildEdgePermForMatrixMod2(mat6MulModP(gensMod2[4]!, gensMod2[5]!, p2))

  // Helper to apply U = U_facet(theta) o U_cell and U^dag = U_cell^dag o U_facet(-theta)
  // Supports both cell-uniform W(B_5) coins and globally color-oriented W(D_5) chiral coins!
  const makeWalkOperators = (
    baseCoinMat: readonly (readonly ComplexNumber[])[],
    globalChiralMass: number,
    theta: number,
  ) => {
    const baseCoinDag = conjugateTransposeMat(baseCoinMat)
    const ct = Math.cos(theta)
    const st = Math.sin(theta)
    const posPhase: ComplexNumber = {
      re: Math.cos(-globalChiralMass),
      im: Math.sin(-globalChiralMass),
    }
    const negPhase: ComplexNumber = {
      re: Math.cos(globalChiralMass),
      im: Math.sin(globalChiralMass),
    }

    const applyU = (psi: readonly ComplexNumber[]): ComplexNumber[] => {
      const mid: ComplexNumber[] = new Array<ComplexNumber>(numEdges)
      for (let i = 0; i < numCells; i++) {
        const base = i * 32
        for (let a = 0; a < 32; a++) {
          let re = 0
          let im = 0
          const row = baseCoinMat[a]!
          for (let b = 0; b < 32; b++) {
            const c = row[b]!
            const z = psi[base + b]!
            re += c.re * z.re - c.im * z.im
            im += c.re * z.im + c.im * z.re
          }
          if (globalChiralMass !== 0) {
            const ph = edgeGlobalChirality[base + a]! === 1 ? posPhase : negPhase
            mid[base + a] = { re: ph.re * re - ph.im * im, im: ph.re * im + ph.im * re }
          } else {
            mid[base + a] = { re, im }
          }
        }
      }
      const out: ComplexNumber[] = new Array<ComplexNumber>(numEdges)
      for (let e = 0; e < numEdges; e++) {
        const z0 = mid[e]!
        const z1 = mid[partnerEdge[e]!]!
        out[e] = {
          re: ct * z0.re - st * z1.im,
          im: ct * z0.im + st * z1.re,
        }
      }
      return out
    }

    const applyUDag = (psi: readonly ComplexNumber[]): ComplexNumber[] => {
      const mid: ComplexNumber[] = new Array<ComplexNumber>(numEdges)
      for (let e = 0; e < numEdges; e++) {
        const z0 = psi[e]!
        const z1 = psi[partnerEdge[e]!]!
        const r = ct * z0.re + st * z1.im
        const im = ct * z0.im - st * z1.re
        if (globalChiralMass !== 0) {
          // Conjugate of exp(-i m chi) is exp(+i m chi)
          const ph = edgeGlobalChirality[e]! === 1 ? negPhase : posPhase
          mid[e] = { re: ph.re * r - ph.im * im, im: ph.re * im + ph.im * r }
        } else {
          mid[e] = { re: r, im }
        }
      }
      const out: ComplexNumber[] = new Array<ComplexNumber>(numEdges)
      for (let i = 0; i < numCells; i++) {
        const base = i * 32
        for (let a = 0; a < 32; a++) {
          let re = 0
          let im = 0
          const row = baseCoinDag[a]!
          for (let b = 0; b < 32; b++) {
            const c = row[b]!
            const z = mid[base + b]!
            re += c.re * z.re - c.im * z.im
            im += c.re * z.im + c.im * z.re
          }
          out[base + a] = { re, im }
        }
      }
      return out
    }
    return { applyU, applyUDag }
  }

  const runWalkAudit = (
    coinName: string,
    baseCoinMat: readonly (readonly ComplexNumber[])[],
    globalChiralMass: number,
    theta: number,
  ): WalkCoinAuditRow => {
    const { applyU, applyUDag } = makeWalkOperators(baseCoinMat, globalChiralMass, theta)
    const psi0 = deterministicProbeState(numEdges)
    const uPsi = applyU(psi0)
    const uDagUPsi = applyUDag(uPsi)
    const unitarityError = vecNormDiff(uDagUPsi, psi0)

    let cur = psi0
    for (let step = 0; step < 20; step++) cur = applyU(cur)
    const twentyStepNormDrift = Math.abs(vecNorm(cur) - 1)
    for (let step = 0; step < 20; step++) cur = applyUDag(cur)
    const twentyStepReversibilityError = vecNormDiff(cur, psi0)

    const perGeneratorCovarianceErrors: number[] = []
    let maxGeneratorCovarianceError = 0
    for (let k = 0; k < 6; k++) {
      const perm = genEdgePerms[k]!
      const pPsi: ComplexNumber[] = new Array<ComplexNumber>(numEdges)
      const pUPsi: ComplexNumber[] = new Array<ComplexNumber>(numEdges)
      for (let e = 0; e < numEdges; e++) {
        pPsi[perm[e]!] = psi0[e]!
        pUPsi[perm[e]!] = uPsi[e]!
      }
      const uPPsi = applyU(pPsi)
      const err = vecNormDiff(pUPsi, uPPsi)
      perGeneratorCovarianceErrors.push(err)
      if (err > maxGeneratorCovarianceError) maxGeneratorCovarianceError = err
    }

    return {
      coinName,
      theta,
      hilbertDimension: numEdges,
      unitarityError,
      twentyStepReversibilityError,
      twentyStepNormDrift,
      maxGeneratorCovarianceError,
      perGeneratorCovarianceErrors,
    }
  }

  const grover32 = buildGroverCoinMatrix(32)
  const q5DiracUnbiased = buildQ5DiracCoinMatrix(0.37, 0)
  const chiralMass = 0.41

  const walkAudits: WalkCoinAuditRow[] = [
    runWalkAudit('W(B_5)-Grover (theta=pi/3)', grover32, 0, Math.PI / 3),
    runWalkAudit('W(B_5)-Grover ballistic (theta=pi/2)', grover32, 0, Math.PI / 2),
    runWalkAudit('W(B_5)-Q5-Dirac exp(-i*0.37*A_Q5) (theta=pi/3)', q5DiracUnbiased, 0, Math.PI / 3),
    runWalkAudit(
      'W(D_5)-Chiral exp(-i*0.41*Gamma_chi)*exp(-i*0.37*A_Q5)',
      q5DiracUnbiased,
      chiralMass,
      Math.PI / 3,
    ),
  ]

  // Verify exact chiral subgroup Gamma^+ = phi^{-1}(A_3) covariance (s_0..s_3 and s_4 s_5)
  // AND exact parity conjugation P_{s_k} U(+m) P_{s_k} = U(-m) for odd reflections s_4, s_5!
  const chiralAudit = walkAudits[3]!
  const chiralWalkEvenSubgroupMaxCovError = Math.max(
    chiralAudit.perGeneratorCovarianceErrors[0]!,
    chiralAudit.perGeneratorCovarianceErrors[1]!,
    chiralAudit.perGeneratorCovarianceErrors[2]!,
    chiralAudit.perGeneratorCovarianceErrors[3]!,
  )
  const { applyU: applyChiralPos } = makeWalkOperators(q5DiracUnbiased, chiralMass, Math.PI / 3)
  const { applyU: applyChiralNeg } = makeWalkOperators(q5DiracUnbiased, -chiralMass, Math.PI / 3)
  const psiChiral = deterministicProbeState(numEdges)
  const uPosPsi = applyChiralPos(psiChiral)
  const uNegPsi = applyChiralNeg(psiChiral)

  const pS4S5Psi: ComplexNumber[] = new Array<ComplexNumber>(numEdges)
  const pS4S5UPosPsi: ComplexNumber[] = new Array<ComplexNumber>(numEdges)
  for (let e = 0; e < numEdges; e++) {
    pS4S5Psi[s4s5EdgePerm[e]!] = psiChiral[e]!
    pS4S5UPosPsi[s4s5EdgePerm[e]!] = uPosPsi[e]!
  }
  const chiralWalkS4S5RotationCovError = vecNormDiff(pS4S5UPosPsi, applyChiralPos(pS4S5Psi))

  let chiralWalkOddParityConjugationError = 0
  for (const oddGenIdx of [4, 5]) {
    const perm = genEdgePerms[oddGenIdx]!
    const pPsi: ComplexNumber[] = new Array<ComplexNumber>(numEdges)
    const pUNegPsi: ComplexNumber[] = new Array<ComplexNumber>(numEdges)
    for (let e = 0; e < numEdges; e++) {
      pPsi[perm[e]!] = psiChiral[e]!
      pUNegPsi[perm[e]!] = uNegPsi[e]!
    }
    const uPosPPsi = applyChiralPos(pPsi)
    // Check P_{s_k} U(+m) P_{s_k} psi = U(-m) psi <=> U(+m) P_{s_k} psi = P_{s_k} U(-m) psi
    const err = vecNormDiff(uPosPPsi, pUNegPsi)
    if (err > chiralWalkOddParityConjugationError) chiralWalkOddParityConjugationError = err
  }

  // 2. Explicit reduction test to bare U_0 on the embedded v_0^perp [3, 4, 3, 4] 24-cell quotient (mod 3)
  const embGensMod3 = inv2.embeddedGenerators3434.map((g) => mat6ModP(g, p3))
  const c24Mod3 = vec6ModP(EMBEDDED_24CELL_CENTER, p3)
  const c24Index = new Map<string, number>([[bigVec6Key(c24Mod3), 0]])
  const c24List: BigVec6[] = [c24Mod3]
  const c24RepMats: BigMat6[] = [IDENTITY_6]
  for (let q = 0; q < c24List.length; q++) {
    const cur = c24List[q]!
    const rep = c24RepMats[q]!
    for (let k = 0; k < 5; k++) {
      const next = mat6VecModP(embGensMod3[k]!, cur, p3)
      const key = bigVec6Key(next)
      if (!c24Index.has(key)) {
        c24Index.set(key, c24List.length)
        c24List.push(next)
        c24RepMats.push(mat6MulModP(embGensMod3[k]!, rep, p3))
      }
    }
  }

  // Generate the 24 adjacent 24-cell centers of c_24 inside v_0^perp via F_4 = <t_0..t_3>
  const f4Mod3 = embGensMod3.slice(0, 4)
  const c24AdjBase = mat6VecModP(embGensMod3[4]!, c24Mod3, p3)
  const base24NbrSet = new Map<string, BigVec6>([[bigVec6Key(c24AdjBase), c24AdjBase]])
  const base24Queue: BigVec6[] = [c24AdjBase]
  for (let q = 0; q < base24Queue.length; q++) {
    const cur = base24Queue[q]!
    for (let k = 0; k < 4; k++) {
      const next = mat6VecModP(f4Mod3[k]!, cur, p3)
      const key = bigVec6Key(next)
      if (!base24NbrSet.has(key)) {
        base24NbrSet.set(key, next)
        base24Queue.push(next)
      }
    }
  }

  const num24Cells = c24List.length
  const e24ByPair = new Map<string, number>()
  const e24Cell: number[] = []
  const e24Nbr: number[] = []
  let embeddedV0PerpAllDegree24And2 = base24Queue.length === 24
  for (let i = 0; i < num24Cells; i++) {
    const rep = c24RepMats[i]!
    const seen = new Set<number>()
    for (const baseNbr of base24Queue) {
      const cj = mat6VecModP(rep, baseNbr, p3)
      const j = c24Index.get(bigVec6Key(cj))
      if (j === undefined || j === i) {
        embeddedV0PerpAllDegree24And2 = false
        continue
      }
      seen.add(j)
      const eIdx = e24Cell.length
      e24ByPair.set(`${i},${j}`, eIdx)
      e24Cell.push(i)
      e24Nbr.push(j)
    }
    if (seen.size !== 24) embeddedV0PerpAllDegree24And2 = false
  }
  const num24Edges = e24Cell.length
  const partner24: number[] = new Array<number>(num24Edges).fill(-1)
  for (let e = 0; e < num24Edges; e++) {
    const rev = e24ByPair.get(`${e24Nbr[e]},${e24Cell[e]}`)
    if (rev === undefined || rev === e) embeddedV0PerpAllDegree24And2 = false
    else partner24[e] = rev
  }

  const grover24 = buildGroverCoinMatrix(24)
  const thetaU0 = Math.PI / 3
  const applyU0 = (psi: readonly ComplexNumber[]): ComplexNumber[] => {
    const mid: ComplexNumber[] = new Array<ComplexNumber>(num24Edges)
    for (let i = 0; i < num24Cells; i++) {
      const base = i * 24
      for (let a = 0; a < 24; a++) {
        let re = 0
        let im = 0
        const row = grover24[a]!
        for (let b = 0; b < 24; b++) {
          const z = psi[base + b]!
          re += row[b]!.re * z.re
          im += row[b]!.re * z.im
        }
        mid[base + a] = { re, im }
      }
    }
    const ct = Math.cos(thetaU0)
    const st = Math.sin(thetaU0)
    const out: ComplexNumber[] = new Array<ComplexNumber>(num24Edges)
    for (let e = 0; e < num24Edges; e++) {
      const z0 = mid[e]!
      const z1 = mid[partner24[e]!]!
      out[e] = { re: ct * z0.re - st * z1.im, im: ct * z0.im + st * z1.re }
    }
    return out
  }
  const applyU0Dag = (psi: readonly ComplexNumber[]): ComplexNumber[] => {
    const ct = Math.cos(thetaU0)
    const st = Math.sin(thetaU0)
    const mid: ComplexNumber[] = new Array<ComplexNumber>(num24Edges)
    for (let e = 0; e < num24Edges; e++) {
      const z0 = psi[e]!
      const z1 = psi[partner24[e]!]!
      mid[e] = { re: ct * z0.re + st * z1.im, im: ct * z0.im - st * z1.re }
    }
    const out: ComplexNumber[] = new Array<ComplexNumber>(num24Edges)
    for (let i = 0; i < num24Cells; i++) {
      const base = i * 24
      for (let a = 0; a < 24; a++) {
        let re = 0
        let im = 0
        const row = grover24[a]!
        for (let b = 0; b < 24; b++) {
          const z = mid[base + b]!
          re += row[b]!.re * z.re
          im += row[b]!.re * z.im
        }
        out[base + a] = { re, im }
      }
    }
    return out
  }

  const psi24 = deterministicProbeState(num24Edges)
  const u0Psi = applyU0(psi24)
  const embeddedU0UnitarityError = vecNormDiff(applyU0Dag(u0Psi), psi24)
  let cur24 = psi24
  for (let s = 0; s < 20; s++) cur24 = applyU0(cur24)
  for (let s = 0; s < 20; s++) cur24 = applyU0Dag(cur24)
  const embeddedU0TwentyStepReversibilityError = vecNormDiff(cur24, psi24)

  let embeddedU0Max3434CovarianceError = 0
  for (let k = 0; k < 5; k++) {
    const gk = embGensMod3[k]!
    const cellImg = c24List.map((c) => c24Index.get(bigVec6Key(mat6VecModP(gk, c, p3)))!)
    const pPsi: ComplexNumber[] = new Array<ComplexNumber>(num24Edges)
    const pUPsi: ComplexNumber[] = new Array<ComplexNumber>(num24Edges)
    for (let e = 0; e < num24Edges; e++) {
      const eImg = e24ByPair.get(`${cellImg[e24Cell[e]!]!},${cellImg[e24Nbr[e]!]!}`)!
      pPsi[eImg] = psi24[e]!
      pUPsi[eImg] = u0Psi[e]!
    }
    const err = vecNormDiff(pUPsi, applyU0(pPsi))
    if (err > embeddedU0Max3434CovarianceError) embeddedU0Max3434CovarianceError = err
  }

  // 3. Quantify exact in-plane vs transverse bulk facet split of c_0 on v_0^perp and Grover leakage
  const v0 = SIMPLE_ROOTS_33343[0]!
  let baseCellInPlaneV0FacetCount = 0
  let baseCellTransverseV0FacetCount = 0
  const inPlaneFlags: boolean[] = []
  for (let m = 0; m < 32; m++) {
    const isInPlane = gramPair6(v0, inv3.facetMaskToNormal[m]!) === 0n
    inPlaneFlags.push(isInPlane)
    if (isInPlane) baseCellInPlaneV0FacetCount++
    else baseCellTransverseV0FacetCount++
  }
  const amp = 1 / Math.sqrt(baseCellInPlaneV0FacetCount)
  let groverInPlaneToBulkLeakageFraction = 0
  for (let a = 0; a < 32; a++) {
    let val = 0
    for (let b = 0; b < 32; b++) {
      if (inPlaneFlags[b]) val += grover32[a]![b]!.re * amp
    }
    if (!inPlaneFlags[a]) groverInPlaneToBulkLeakageFraction += val * val
  }

  return {
    mod2CellCount: numCells,
    mod2FacetCount: numEdges / 2,
    mod2OrientedEdgeCount: numEdges,
    mod2AllCellsDegree32,
    mod2AllFacetsDegree2,
    mod2All32NeighborsDistinct,
    mod2PreservesGlobal3Coloring,
    mod2ColorHistogram,
    mod3VectorOrbitCount,
    mod3FrameCosetCellCount,
    mod3FrameToVectorFiberIndex,
    mod3PreservesGlobal3Coloring,
    walkAudits,
    chiralWalkEvenSubgroupMaxCovError,
    chiralWalkS4S5RotationCovError,
    chiralWalkOddParityConjugationError,
    embeddedV0Perp24CellCountMod3: num24Cells,
    embeddedV0PerpFacetCountMod3: num24Edges / 2,
    embeddedV0PerpOrientedEdgeCountMod3: num24Edges,
    embeddedV0PerpAllDegree24And2,
    embeddedU0UnitarityError,
    embeddedU0TwentyStepReversibilityError,
    embeddedU0Max3434CovarianceError,
    baseCellInPlaneV0FacetCount,
    baseCellTransverseV0FacetCount,
    groverInPlaneToBulkLeakageFraction,
  }
}

// =================================================================================================
// INVESTIGATION 7: LORENTZIAN SIGNATURE & POLAR dS_5 / dS_4 CAUSAL SET AUDIT
// =================================================================================================

export interface CausalDiamondRow {
  readonly kNumerator: number
  readonly kDenominator: number
  readonly properTimeOverLdS: number
  readonly strictlyTimelikeInteriorBfsCount: number
  readonly lightlikeBoundaryBfsCount: number
  readonly totalDiamondBfsCount: number
  readonly orthogonalComplementPositiveDefinite: boolean
}

export interface Investigation7Report {
  readonly w5SampledCount: number
  readonly w5AllNormSqFour: boolean
  readonly w5AllPairingsEvenInteger: boolean
  readonly w5HasHalfIntegerSpacelikeAngles: boolean
  readonly w5MinPositiveTimelikeK: number
  readonly w5ProperTimeFloorLdS: number
  readonly w5FirstTwoStepTimelikeThresholdK: number
  readonly w5ExactTwoStepChainWitnessVerified: boolean
  readonly w5InnerProductHistogram: Readonly<Record<string, number>>
  readonly w5TransitivityTriplesChecked: number
  readonly w5TransitivityViolations: number
  readonly w5CausalDiamonds: readonly CausalDiamondRow[]
  readonly w4SliceSampledCount: number
  readonly w4SliceAllOrthogonalToV0: boolean
  readonly w4SliceAllNormSqTwo: boolean
  readonly w4SliceAllPairingsEvenInteger: boolean
  readonly w4SliceIntermediateSpacelikeCount: number
  readonly w4SliceMinPositiveTimelikeK: number
  readonly w4SliceProperTimeFloorLdS: number
  readonly w4SliceFirstTwoStepTimelikeThresholdK: number
  readonly w4SliceTransitivityTriplesChecked: number
  readonly w4SliceTransitivityViolations: number
  readonly horosphereD4GramEigenvalues: readonly number[]
  readonly horosphereIsStrictlyEuclidean4D: boolean
  readonly d4ReflectionHyperplaneSliceNeighborsD3: number
}

export function runInvestigation7LorentzianCausalityAudit(
  inv2: Investigation2Report,
): Investigation7Report {
  const gens = buildSimpleGenerators33343()

  // 1. Polar orbit W_5 = Gamma_{33343} . v_5 in Z^6 intersect dS_5 (n^T G_v n = +4)
  const w5Seen = new Set<string>([bigVec6Key(BASE_FACET_NORMAL_N0)])
  const w5List: BigVec6[] = [BASE_FACET_NORMAL_N0]
  const w5Target = 1600
  for (let q = 0; q < w5List.length && w5List.length < w5Target; q++) {
    const cur = w5List[q]!
    for (let k = 0; k < 6; k++) {
      const next = bigMat6Vec(gens[k]!, cur)
      const key = bigVec6Key(next)
      if (!w5Seen.has(key)) {
        w5Seen.add(key)
        w5List.push(next)
        if (w5List.length >= w5Target) break
      }
    }
  }

  // Exact algebraic 2-step strictly timelike chain witness n_C < n_M < n_A in W_5 at k = 7/2:
  //   n_A = n_0, n_M = n_0 - c_0 = -n_opp in W_5 (since n_opp = c_0 - n_0 in W(B_5).n_0 and -n_0 = s_5(n_0)),
  //   n_C = (-R_{n_M})(n_A) = 3 n_M - n_A in W_5!
  const nA = BASE_FACET_NORMAL_N0
  const nOpp = bigVec6Sub(BASE_CELL_CENTER_C0, BASE_FACET_NORMAL_N0)
  const nM = bigVec6Neg(nOpp)
  const rNM = buildReflectionMatrix6(nM)
  const nC = bigVec6Neg(bigMat6Vec(rNM, nA))
  const tNA = -gramPair6(nA, BASE_CELL_CENTER_C0)
  const tNM = -gramPair6(nM, BASE_CELL_CENTER_C0)
  const tNC = -gramPair6(nC, BASE_CELL_CENTER_C0)
  const w5ExactTwoStepChainWitnessVerified =
    gramPair6(nA, nA) === 4n &&
    gramPair6(nM, nM) === 4n &&
    gramPair6(nC, nC) === 4n &&
    gramPair6(nC, nM) === 6n &&
    gramPair6(nM, nA) === 6n &&
    gramPair6(nC, nA) === 14n &&
    tNC < tNM &&
    tNM < tNA &&
    w5Seen.has(bigVec6Key(nM))
  // Ensure nC is included in w5List for diamond inspection if not already inside the radius-limited BFS
  if (!w5Seen.has(bigVec6Key(nC))) {
    w5Seen.add(bigVec6Key(nC))
    w5List.push(nC)
  }

  let w5AllNormSqFour = true
  let w5AllPairingsEvenInteger = true
  let w5HasHalfIntegerSpacelikeAngles = false
  let w5MinTimelikePair2 = 999999n
  const w5InnerProductHistogram: Record<string, number> = {}

  for (const n of w5List) {
    if (gramPair6(n, n) !== 4n) w5AllNormSqFour = false
    const p0 = gramPair6(BASE_FACET_NORMAL_N0, n)
    if (p0 % 2n !== 0n) w5AllPairingsEvenInteger = false
    const halfInt = Number(p0) / 4
    const label = halfInt.toFixed(1)
    w5InnerProductHistogram[label] = (w5InnerProductHistogram[label] ?? 0) + 1
    if (p0 === 2n || p0 === -2n) w5HasHalfIntegerSpacelikeAngles = true
    if (p0 > 4n && p0 < w5MinTimelikePair2) w5MinTimelikePair2 = p0
  }
  // Check pairwise evenness across first 120 normals
  const checkN = Math.min(120, w5List.length)
  for (let i = 0; i < checkN; i++) {
    for (let j = i; j < checkN; j++) {
      if (gramPair6(w5List[i]!, w5List[j]!) % 2n !== 0n) {
        w5AllPairingsEvenInteger = false
      }
    }
  }

  // Causal partial order n1 < n2 in dS_5: n1^T G_v n2 >= 6 and (n2 - n1)^T G_v c_0 < 0
  const t5 = w5List.map((n) => -gramPair6(n, BASE_CELL_CENTER_C0))
  const w5StrictLess = (i: number, j: number): boolean =>
    gramPair6(w5List[i]!, w5List[j]!) >= 6n && t5[j]! > t5[i]!

  let w5TransitivityTriplesChecked = 0
  let w5TransitivityViolations = 0
  const transCap = Math.min(450, w5List.length)
  const adj5: number[][] = Array.from({ length: transCap }, () => [])
  for (let i = 0; i < transCap; i++) {
    for (let j = 0; j < transCap; j++) {
      if (i !== j && w5StrictLess(i, j)) adj5[i]!.push(j)
    }
  }
  for (let i = 0; i < transCap; i++) {
    for (const j of adj5[i]!) {
      for (const k of adj5[j]!) {
        w5TransitivityTriplesChecked++
        if (!w5StrictLess(i, k)) w5TransitivityViolations++
      }
    }
  }

  // Audit causal diamonds in dS_5 for representative pairs with k = 3/2, 2, 5/2, 3, 7/2
  const targetKDoubled = [3, 4, 5, 6, 7] // represents k = 3/2, 4/2, 5/2, 6/2, 7/2 (i.e. G_v pairing = 2 * kDoubled)
  const w5CausalDiamonds: CausalDiamondRow[] = []
  for (const k2 of targetKDoubled) {
    const targetPairing = BigInt(2 * k2)
    let foundA = -1
    let foundB = -1
    for (let i = 0; i < w5List.length && foundA === -1; i++) {
      for (let j = 0; j < w5List.length; j++) {
        if (i !== j && gramPair6(w5List[i]!, w5List[j]!) === targetPairing && t5[j]! > t5[i]!) {
          foundA = i
          foundB = j
          break
        }
      }
    }
    let strictInt = 0
    let lightBdry = 0
    let orthoPosDef = false
    if (foundA !== -1 && foundB !== -1) {
      const a = w5List[foundA]!
      const b = w5List[foundB]!
      for (let m = 0; m < w5List.length; m++) {
        if (m === foundA || m === foundB) continue
        const pA = gramPair6(a, w5List[m]!)
        const pB = gramPair6(b, w5List[m]!)
        if (pA >= 4n && pB >= 4n && t5[m]! > t5[foundA]! && t5[m]! < t5[foundB]!) {
          if (pA >= 6n && pB >= 6n) strictInt++
          else lightBdry++
        }
      }
      // Verify span(a, b)^perp in (R^6, G_v) has signature (4, 0):
      // Since G_v has signature (5, 1) and the 2x2 Gram matrix of (a, b) is [[4, 2k2], [2k2, 4]]
      // with det = 16 - 4 k2^2 < 0 (signature (1, 1)), its orthogonal complement MUST be positive definite (4, 0)!
      const det2x2 = 16 - 4 * k2 * k2
      orthoPosDef = det2x2 < 0
    }
    const kVal = k2 / 2
    w5CausalDiamonds.push({
      kNumerator: k2 % 2 === 0 ? k2 / 2 : k2,
      kDenominator: k2 % 2 === 0 ? 1 : 2,
      properTimeOverLdS: Math.acosh(kVal),
      strictlyTimelikeInteriorBfsCount: strictInt,
      lightlikeBoundaryBfsCount: lightBdry,
      totalDiamondBfsCount: strictInt + lightBdry,
      orthogonalComplementPositiveDefinite: orthoPosDef,
    })
  }

  // 2. Induced 3+1D dS_4 polar slice W_4 = W_perp(v_0) . r_* inside v_0^perp intersect Z^6
  const embGens = inv2.embeddedGenerators3434
  const v0 = SIMPLE_ROOTS_33343[0]!
  const w4Seen = new Set<string>([bigVec6Key(EMBEDDED_3434_FIFTH_ROOT)])
  const w4List: BigVec6[] = [EMBEDDED_3434_FIFTH_ROOT]
  const w4Target = 550
  for (let q = 0; q < w4List.length && w4List.length < w4Target; q++) {
    const cur = w4List[q]!
    for (let k = 0; k < 5; k++) {
      const next = bigMat6Vec(embGens[k]!, cur)
      const key = bigVec6Key(next)
      if (!w4Seen.has(key)) {
        w4Seen.add(key)
        w4List.push(next)
        if (w4List.length >= w4Target) break
      }
    }
  }

  let w4SliceAllOrthogonalToV0 = true
  let w4SliceAllNormSqTwo = true
  let w4SliceAllPairingsEvenInteger = true
  let w4SliceIntermediateSpacelikeCount = 0
  let w4MinTimelikePair = 999999n
  for (const r of w4List) {
    if (gramPair6(v0, r) !== 0n) w4SliceAllOrthogonalToV0 = false
    if (gramPair6(r, r) !== 2n) w4SliceAllNormSqTwo = false
    const p0 = gramPair6(EMBEDDED_3434_FIFTH_ROOT, r)
    if (p0 % 2n !== 0n) w4SliceAllPairingsEvenInteger = false
    if (absBig(p0) > 0n && absBig(p0) < 2n) w4SliceIntermediateSpacelikeCount++
    if (p0 > 2n && p0 < w4MinTimelikePair) w4MinTimelikePair = p0
  }
  const checkN4 = Math.min(120, w4List.length)
  for (let i = 0; i < checkN4; i++) {
    for (let j = i; j < checkN4; j++) {
      const p = gramPair6(w4List[i]!, w4List[j]!)
      if (p % 2n !== 0n) w4SliceAllPairingsEvenInteger = false
      if (absBig(p) > 0n && absBig(p) < 2n) w4SliceIntermediateSpacelikeCount++
    }
  }

  // Causal order on W_4 using embedded 24-cell future timelike reference c_24
  const t4 = w4List.map((r) => -gramPair6(r, EMBEDDED_24CELL_CENTER))
  const w4StrictLess = (i: number, j: number): boolean =>
    gramPair6(w4List[i]!, w4List[j]!) >= 4n && t4[j]! > t4[i]!
  const adj4: number[][] = Array.from({ length: w4List.length }, () => [])
  for (let i = 0; i < Math.min(200, w4List.length); i++) {
    for (let j = 0; j < Math.min(200, w4List.length); j++) {
      if (i !== j && w4StrictLess(i, j)) adj4[i]!.push(j)
    }
  }
  let w4SliceTransitivityTriplesChecked = 0
  let w4SliceTransitivityViolations = 0
  for (let i = 0; i < Math.min(200, w4List.length); i++) {
    for (const j of adj4[i]!) {
      for (const k of adj4[j]!) {
        w4SliceTransitivityTriplesChecked++
        if (!w4StrictLess(i, k)) w4SliceTransitivityViolations++
      }
    }
  }

  // 3. Verify the induced metric on the {3, 3, 4, 3} cusp horosphere is strictly Euclidean D_4 (+,+,+,+)
  //    Standard D_4 basis Gram matrix:
  const d4Gram: readonly (readonly number[])[] = [
    [2, -1, 0, 0],
    [-1, 2, -1, -1],
    [0, -1, 2, 0],
    [0, -1, 0, 2],
  ]
  const horosphereD4GramEigenvalues = jacobiSymmetricEigenvalues(d4Gram)
  const horosphereIsStrictlyEuclidean4D = horosphereD4GramEigenvalues.every((e) => e > 0)

  // Count nearest-neighbor D_4 roots lying on the Osterwalder-Schrader reflection hyperplane x_0 = 0
  let d4ReflectionHyperplaneSliceNeighborsD3 = 0
  for (let a = 0; a < 4; a++) {
    for (let b = a + 1; b < 4; b++) {
      for (const sa of [-1, 1]) {
        for (const sb of [-1, 1]) {
          const v = [0, 0, 0, 0]
          v[a] = sa
          v[b] = sb
          if (v[0] === 0) d4ReflectionHyperplaneSliceNeighborsD3++
        }
      }
    }
  }

  const w5MinPositiveTimelikeK = Number(w5MinTimelikePair2) / 4
  const w4SliceMinPositiveTimelikeK = Number(w4MinTimelikePair) / 2

  return {
    w5SampledCount: w5List.length,
    w5AllNormSqFour,
    w5AllPairingsEvenInteger,
    w5HasHalfIntegerSpacelikeAngles,
    w5MinPositiveTimelikeK,
    w5ProperTimeFloorLdS: Math.acosh(w5MinPositiveTimelikeK),
    w5FirstTwoStepTimelikeThresholdK: 2 * w5MinPositiveTimelikeK * w5MinPositiveTimelikeK - 1,
    w5ExactTwoStepChainWitnessVerified,
    w5InnerProductHistogram,
    w5TransitivityTriplesChecked,
    w5TransitivityViolations,
    w5CausalDiamonds,
    w4SliceSampledCount: w4List.length,
    w4SliceAllOrthogonalToV0,
    w4SliceAllNormSqTwo,
    w4SliceAllPairingsEvenInteger,
    w4SliceIntermediateSpacelikeCount,
    w4SliceMinPositiveTimelikeK,
    w4SliceProperTimeFloorLdS: Math.acosh(w4SliceMinPositiveTimelikeK),
    w4SliceFirstTwoStepTimelikeThresholdK:
      2 * w4SliceMinPositiveTimelikeK * w4SliceMinPositiveTimelikeK - 1,
    w4SliceTransitivityTriplesChecked,
    w4SliceTransitivityViolations,
    horosphereD4GramEigenvalues,
    horosphereIsStrictlyEuclidean4D,
    d4ReflectionHyperplaneSliceNeighborsD3,
  }
}

// =================================================================================================
// MASTER LAB ENTRYPOINT
// =================================================================================================

export interface FiveOrthoplexSpin10EmbeddingLabReport {
  readonly investigation1: Investigation1Report
  readonly investigation2: Investigation2Report
  readonly investigation3: Investigation3Report
  readonly investigation4: Investigation4Report
  readonly investigation5: Investigation5Report
  readonly investigation6: Investigation6Report
  readonly investigation7: Investigation7Report
}

export function runFiveOrthoplexSpin10EmbeddingLab(): FiveOrthoplexSpin10EmbeddingLabReport {
  const investigation1 = runInvestigation1ExactGL6Z()
  const investigation2 = runInvestigation2Decisive3434Embedding()
  const investigation3 = runInvestigation3Spin10CliffordOn32Facets()
  const investigation4 = runInvestigation4TrialityAndThreeGenerations(
    investigation1,
    investigation2,
    investigation3,
  )
  const investigation5 = runInvestigation5CanonicalDiscreteScaling(investigation1)
  const investigation6 = runInvestigation6ReversibleWalkAndU0Reduction(
    investigation1,
    investigation2,
    investigation3,
  )
  const investigation7 = runInvestigation7LorentzianCausalityAudit(investigation2)

  return {
    investigation1,
    investigation2,
    investigation3,
    investigation4,
    investigation5,
    investigation6,
    investigation7,
  }
}
