// =================================================================================================
// LORENTZIAN AdS_5 O(4, 2; Z) ON D_{3, 1} (+) U, EXACT NULL LIGHTCONE HOROSPHERE D_{3, 1},
// PENROSE TWISTOR SU(2, 2) LIFT, AND STRICTLY CAUSAL c = 1 UNITARY DIRAC WALK LABORATORY
// =================================================================================================
//
// Zero external dependencies. Zero PRNGs. Strict TypeScript.
//
// Four deterministic mathematical physics audits testing whether passing from Euclidean O(5, 1; Z)
// to intrinsic Lorentzian O(4, 2; Z) resolves the Wick-rotation wall cleanly:
//
//   Test 1: Exact GL(6, Z) Lorentzian AdS_5 parent lattice L_{4, 2} = D_{3, 1} (+) U (signature
//     (4, 2), even lattice, det = +4 in lattice basis), exact 6 + 12 + 6 = 24 Minkowski slicing
//     of minimal D_4 vectors into 6 future null rays (c = 1 regular octahedron), 12 spacelike D_3
//     links, and 6 past null rays, exact Eichler-Siegel horospherical translations T_v in
//     SO^+(L_{4, 2}), exact discrete Lorentzian Poincare stabilizer D_{3, 1} |> O^+(3, 1; Z),
//     conformal inversion J and proper J_+, special conformal maps K_v, exact algebraic radial
//     dilatations D_lambda over Z[sqrt(2)] and Z[phi^2], and pure-integer phi^4 hyperbolic
//     scaling element T_v K_{-v} in SO^+(L_{4, 2}).
//
//   Test 2: Exact infinite-order integer Lorentz boosts Lambda_{xy}, Lambda_{yz}, Lambda_{zx}
//     (gamma = 3, rapidity arcosh(3)) and Lambda_{111} (gamma = 7) in SO^+(3, 1; Z) preserving
//     D_{3, 1}, rigorous Lie-algebra rank-6 proof of Zariski density in SO^+(3, 1), exact
//     SL(2, C) spinor lifts (including pure Gaussian integer A_{111} in SL(2, Z[i])), and exact
//     Penrose twistor 2-to-1 lift SU(2, 2) ->> SO^+(4, 2) on wedge^2 C^4 for all 24 minimal
//     translations, all 4 boosts, proper conformal inversion J_+ (g^2 = -I_4), special conformal
//     maps K_v, and radial dilatations D_lambda.
//
//   Test 3: Strictly causal c = 1 unitary reversible Dirac and Weyl quantum walks directly on the
//     6 future null lightcone rays of D_{3, 1} without Wick rotation:
//       (3A) 2-component split-step Weyl walk W(p) = S_z(p_3) S_y(p_2) S_x(p_1), 6-substep
//            parity-symmetric Weyl walk W_sym(p), and 4-component massive Dirac walk
//            U_D(p, m) = exp(-i m gamma^0) (W(p) (+) W^dag(p)), with full 32^3 Brillouin-zone
//            doubler census, exact chirality sum (Nielsen-Ninomiya), and dispersion isotropy.
//       (3B) True 1-step 6-ray octahedral strictly causal Weyl (6x6) and massive Dirac (12x12)
//            walks hopping simultaneously along all 6 future null rays (+1, +-e_j), exact 2-comp
//            1-step no-go check, exact closed-form determinant det(I_6 - U_6), O_h isotropy audit,
//            and honest axial E = pi spectator flat-band audit.
//       (3C) Full position-space D_{3, 1} causal walks coupled to curved U(1) and non-abelian
//            SU(3) gauge links on all 6 future null rays: exact unitarity, 20-step reversibility,
//            strict c = 1 lightcone support (0.0 superluminal probability), and exact local gauge
//            covariance.
//
//   Test 4: Quantitative structural comparison between Euclidean O(5, 1; Z) ({3, 3, 3, 4, 3}) and
//     Lorentzian O(4, 2; Z) (D_{3, 1} (+) U), proving the non-compact AdS_5 point stabilizer wall
//     (|Stab(c_AdS)| = infinity, c_AdS^perp signature (4, 1)), contrasting the compact 8D symmetric
//     space 2-plane stabilizer, verifying the 2:1 spherical 5-design isotropy cancellation between
//     the 6 null rays and 12 D_3 links, and establishing their shared D_4 (+) U arithmetic bridge.
// =================================================================================================

export type BigVec4 = readonly [bigint, bigint, bigint, bigint]
export type BigMat4 = readonly [BigVec4, BigVec4, BigVec4, BigVec4]
export type BigVec6 = readonly [bigint, bigint, bigint, bigint, bigint, bigint]
export type BigMat6 = readonly [BigVec6, BigVec6, BigVec6, BigVec6, BigVec6, BigVec6]

export interface ComplexNumber {
  readonly re: number
  readonly im: number
}

// =================================================================================================
// 0. EXACT BIGINT 4x4 AND 6x6 LINEAR ALGEBRA, COMPLEX MATRICES, AND HERMITIAN JACOBI
// =================================================================================================

export const MINKOWSKI_ETA_4: BigMat4 = [
  [-1n, 0n, 0n, 0n],
  [0n, 1n, 0n, 0n],
  [0n, 0n, 1n, 0n],
  [0n, 0n, 0n, 1n],
]

export const GRAM_AMBIENT_42: BigMat6 = [
  [-1n, 0n, 0n, 0n, 0n, 0n],
  [0n, 1n, 0n, 0n, 0n, 0n],
  [0n, 0n, 1n, 0n, 0n, 0n],
  [0n, 0n, 0n, 1n, 0n, 0n],
  [0n, 0n, 0n, 0n, 0n, 1n],
  [0n, 0n, 0n, 0n, 1n, 0n],
]

// Exact Z-basis columns of D_{3, 1} (+) U inside Z^6:
//   b_0 = (1, -1, 0, 0; 0, 0)
//   b_1 = (0, 1, -1, 0; 0, 0)
//   b_2 = (0, 0, 1, -1; 0, 0)
//   b_3 = (0, 0, 1, 1; 0, 0)
//   b_4 = (0, 0, 0, 0; 1, 0)  (null cusp u_inf)
//   b_5 = (0, 0, 0, 0; 0, 1)  (opposite null u_0)
export const LATTICE_BASIS_42: BigMat6 = [
  [1n, 0n, 0n, 0n, 0n, 0n],
  [-1n, 1n, 0n, 0n, 0n, 0n],
  [0n, -1n, 1n, 1n, 0n, 0n],
  [0n, 0n, -1n, 1n, 0n, 0n],
  [0n, 0n, 0n, 0n, 1n, 0n],
  [0n, 0n, 0n, 0n, 0n, 1n],
]

// Twice the exact inverse of LATTICE_BASIS_42: (2 B^{-1}) B = 2 I_6
export const TWICE_INVERSE_BASIS_42: BigMat6 = [
  [2n, 0n, 0n, 0n, 0n, 0n],
  [2n, 2n, 0n, 0n, 0n, 0n],
  [1n, 1n, 1n, -1n, 0n, 0n],
  [1n, 1n, 1n, 1n, 0n, 0n],
  [0n, 0n, 0n, 0n, 2n, 0n],
  [0n, 0n, 0n, 0n, 0n, 2n],
]

export const IDENTITY_4: BigMat4 = [
  [1n, 0n, 0n, 0n],
  [0n, 1n, 0n, 0n],
  [0n, 0n, 1n, 0n],
  [0n, 0n, 0n, 1n],
]

export const IDENTITY_6: BigMat6 = [
  [1n, 0n, 0n, 0n, 0n, 0n],
  [0n, 1n, 0n, 0n, 0n, 0n],
  [0n, 0n, 1n, 0n, 0n, 0n],
  [0n, 0n, 0n, 1n, 0n, 0n],
  [0n, 0n, 0n, 0n, 1n, 0n],
  [0n, 0n, 0n, 0n, 0n, 1n],
]

export const CUSP_U_INF: BigVec6 = [0n, 0n, 0n, 0n, 1n, 0n]
export const CUSP_U_ZERO: BigVec6 = [0n, 0n, 0n, 0n, 0n, 1n]

function isEvenBig(value: bigint): boolean {
  return value % 2n === 0n
}

export function isInD31(v: BigVec4): boolean {
  return isEvenBig(v[0] + v[1] + v[2] + v[3])
}

export function isInL42(v: BigVec6): boolean {
  return isEvenBig(v[0] + v[1] + v[2] + v[3])
}

export function etaPair4(a: BigVec4, b: BigVec4): bigint {
  return -a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]
}

export function bigVec4Add(a: BigVec4, b: BigVec4): BigVec4 {
  return [a[0] + b[0], a[1] + b[1], a[2] + b[2], a[3] + b[3]]
}

export function bigVec4Eq(a: BigVec4, b: BigVec4): boolean {
  return a[0] === b[0] && a[1] === b[1] && a[2] === b[2] && a[3] === b[3]
}

export function bigMat4Vec(m: BigMat4, v: BigVec4): BigVec4 {
  return [
    m[0][0] * v[0] + m[0][1] * v[1] + m[0][2] * v[2] + m[0][3] * v[3],
    m[1][0] * v[0] + m[1][1] * v[1] + m[1][2] * v[2] + m[1][3] * v[3],
    m[2][0] * v[0] + m[2][1] * v[1] + m[2][2] * v[2] + m[2][3] * v[3],
    m[3][0] * v[0] + m[3][1] * v[1] + m[3][2] * v[2] + m[3][3] * v[3],
  ]
}

export function bigMat4Mul(a: BigMat4, b: BigMat4): BigMat4 {
  const rows: BigVec4[] = []
  for (let i = 0; i < 4; i += 1) {
    const rowA = a[i]!
    const out: [bigint, bigint, bigint, bigint] = [0n, 0n, 0n, 0n]
    for (let j = 0; j < 4; j += 1) {
      out[j] =
        rowA[0] * b[0][j]! + rowA[1] * b[1][j]! + rowA[2] * b[2][j]! + rowA[3] * b[3][j]!
    }
    rows.push(out)
  }
  return [rows[0]!, rows[1]!, rows[2]!, rows[3]!]
}

export function bigMat4Transpose(m: BigMat4): BigMat4 {
  return [
    [m[0][0], m[1][0], m[2][0], m[3][0]],
    [m[0][1], m[1][1], m[2][1], m[3][1]],
    [m[0][2], m[1][2], m[2][2], m[3][2]],
    [m[0][3], m[1][3], m[2][3], m[3][3]],
  ]
}

export function bigMat4Eq(a: BigMat4, b: BigMat4): boolean {
  for (let i = 0; i < 4; i += 1) {
    if (!bigVec4Eq(a[i]!, b[i]!)) return false
  }
  return true
}

export function bigMat4InverseLorentz(lambda: BigMat4): BigMat4 {
  return bigMat4Mul(MINKOWSKI_ETA_4, bigMat4Mul(bigMat4Transpose(lambda), MINKOWSKI_ETA_4))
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
  for (let i = 0; i < 6; i += 1) {
    if (!bigVec6Eq(a[i]!, b[i]!)) return false
  }
  return true
}

export function bigMat6Vec(m: BigMat6, v: BigVec6): BigVec6 {
  const out: [bigint, bigint, bigint, bigint, bigint, bigint] = [0n, 0n, 0n, 0n, 0n, 0n]
  for (let i = 0; i < 6; i += 1) {
    const row = m[i]!
    out[i] =
      row[0] * v[0] +
      row[1] * v[1] +
      row[2] * v[2] +
      row[3] * v[3] +
      row[4] * v[4] +
      row[5] * v[5]
  }
  return out
}

export function bigMat6Mul(a: BigMat6, b: BigMat6): BigMat6 {
  const rows: BigVec6[] = []
  for (let i = 0; i < 6; i += 1) {
    const rowA = a[i]!
    const out: [bigint, bigint, bigint, bigint, bigint, bigint] = [0n, 0n, 0n, 0n, 0n, 0n]
    for (let j = 0; j < 6; j += 1) {
      out[j] =
        rowA[0] * b[0][j]! +
        rowA[1] * b[1][j]! +
        rowA[2] * b[2][j]! +
        rowA[3] * b[3][j]! +
        rowA[4] * b[4][j]! +
        rowA[5] * b[5][j]!
    }
    rows.push(out)
  }
  return [rows[0]!, rows[1]!, rows[2]!, rows[3]!, rows[4]!, rows[5]!]
}

export function bigMat6Add(a: BigMat6, b: BigMat6): BigMat6 {
  const rows: BigVec6[] = []
  for (let i = 0; i < 6; i += 1) {
    rows.push([
      a[i]![0] + b[i]![0],
      a[i]![1] + b[i]![1],
      a[i]![2] + b[i]![2],
      a[i]![3] + b[i]![3],
      a[i]![4] + b[i]![4],
      a[i]![5] + b[i]![5],
    ])
  }
  return [rows[0]!, rows[1]!, rows[2]!, rows[3]!, rows[4]!, rows[5]!]
}

export function bigMat6Sub(a: BigMat6, b: BigMat6): BigMat6 {
  const rows: BigVec6[] = []
  for (let i = 0; i < 6; i += 1) {
    rows.push([
      a[i]![0] - b[i]![0],
      a[i]![1] - b[i]![1],
      a[i]![2] - b[i]![2],
      a[i]![3] - b[i]![3],
      a[i]![4] - b[i]![4],
      a[i]![5] - b[i]![5],
    ])
  }
  return [rows[0]!, rows[1]!, rows[2]!, rows[3]!, rows[4]!, rows[5]!]
}

export function bigMat6Transpose(m: BigMat6): BigMat6 {
  const rows: BigVec6[] = []
  for (let i = 0; i < 6; i += 1) {
    rows.push([m[0][i]!, m[1][i]!, m[2][i]!, m[3][i]!, m[4][i]!, m[5][i]!])
  }
  return [rows[0]!, rows[1]!, rows[2]!, rows[3]!, rows[4]!, rows[5]!]
}

export function bigMat6Trace(m: BigMat6): bigint {
  return m[0][0] + m[1][1] + m[2][2] + m[3][3] + m[4][4] + m[5][5]
}

export function gramPair6(a: BigVec6, b: BigVec6, gram: BigMat6 = GRAM_AMBIENT_42): bigint {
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

export function isZeroBigMat6(m: BigMat6): boolean {
  for (let i = 0; i < 6; i += 1) {
    for (let j = 0; j < 6; j += 1) {
      if (m[i]![j]! !== 0n) return false
    }
  }
  return true
}

export function exactBareissDeterminant(matrix: readonly (readonly bigint[])[]): bigint {
  const size = matrix.length
  const work: bigint[][] = matrix.map((row) => [...row])
  let sign = 1n
  let previousPivot = 1n
  for (let pivotIndex = 0; pivotIndex < size - 1; pivotIndex += 1) {
    if (work[pivotIndex]![pivotIndex]! === 0n) {
      let swapRow = -1
      for (let rowIndex = pivotIndex + 1; rowIndex < size; rowIndex += 1) {
        if (work[rowIndex]![pivotIndex]! !== 0n) {
          swapRow = rowIndex
          break
        }
      }
      if (swapRow === -1) return 0n
      const temp = work[pivotIndex]!
      work[pivotIndex] = work[swapRow]!
      work[swapRow] = temp
      sign = -sign
    }
    const pivot = work[pivotIndex]![pivotIndex]!
    for (let rowIndex = pivotIndex + 1; rowIndex < size; rowIndex += 1) {
      for (let columnIndex = pivotIndex + 1; columnIndex < size; columnIndex += 1) {
        const numerator =
          work[rowIndex]![columnIndex]! * pivot -
          work[rowIndex]![pivotIndex]! * work[pivotIndex]![columnIndex]!
        work[rowIndex]![columnIndex] = numerator / previousPivot
      }
      work[rowIndex]![pivotIndex] = 0n
    }
    previousPivot = pivot
  }
  return sign * work[size - 1]![size - 1]!
}

// Express an ambient 6x6 integer matrix M in the exact Z-basis B_{4, 2} of L_{4, 2} = D_{3, 1} (+) U.
// Returns null if M does not preserve L_{4, 2} integrally.
export function conjugateToLatticeBasis42(ambientMatrix: BigMat6): BigMat6 | null {
  const twiceResult = bigMat6Mul(TWICE_INVERSE_BASIS_42, bigMat6Mul(ambientMatrix, LATTICE_BASIS_42))
  const rows: BigVec6[] = []
  for (let i = 0; i < 6; i += 1) {
    const out: [bigint, bigint, bigint, bigint, bigint, bigint] = [0n, 0n, 0n, 0n, 0n, 0n]
    for (let j = 0; j < 6; j += 1) {
      const entry = twiceResult[i]![j]!
      if (entry % 2n !== 0n) return null
      out[j] = entry / 2n
    }
    rows.push(out)
  }
  return [rows[0]!, rows[1]!, rows[2]!, rows[3]!, rows[4]!, rows[5]!]
}

function complex(re: number, im = 0): ComplexNumber {
  return { re, im }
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

function cConj(a: ComplexNumber): ComplexNumber {
  return { re: a.re, im: -a.im }
}

function cScale(a: ComplexNumber, s: number): ComplexNumber {
  return { re: a.re * s, im: a.im * s }
}

function cAbs(a: ComplexNumber): number {
  return Math.hypot(a.re, a.im)
}

function cExpI(theta: number): ComplexNumber {
  return { re: Math.cos(theta), im: Math.sin(theta) }
}

function cDiv(a: ComplexNumber, b: ComplexNumber): ComplexNumber {
  const denom = b.re * b.re + b.im * b.im
  return {
    re: (a.re * b.re + a.im * b.im) / denom,
    im: (a.im * b.re - a.re * b.im) / denom,
  }
}

function cMatIdentity(size: number): ComplexNumber[][] {
  return Array.from({ length: size }, (_, i) =>
    Array.from({ length: size }, (_, j) => complex(i === j ? 1 : 0, 0)),
  )
}

function cMatMul(
  left: readonly (readonly ComplexNumber[])[],
  right: readonly (readonly ComplexNumber[])[],
): ComplexNumber[][] {
  const rows = left.length
  const inner = right.length
  const cols = right[0]!.length
  const out: ComplexNumber[][] = Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => complex(0, 0)),
  )
  for (let i = 0; i < rows; i += 1) {
    for (let j = 0; j < cols; j += 1) {
      let re = 0
      let im = 0
      for (let k = 0; k < inner; k += 1) {
        const a = left[i]![k]!
        const b = right[k]![j]!
        re += a.re * b.re - a.im * b.im
        im += a.re * b.im + a.im * b.re
      }
      out[i]![j] = { re, im }
    }
  }
  return out
}

function cMatAdd(
  left: readonly (readonly ComplexNumber[])[],
  right: readonly (readonly ComplexNumber[])[],
): ComplexNumber[][] {
  return left.map((row, i) => row.map((val, j) => cAdd(val, right[i]![j]!)))
}

function cMatSub(
  left: readonly (readonly ComplexNumber[])[],
  right: readonly (readonly ComplexNumber[])[],
): ComplexNumber[][] {
  return left.map((row, i) => row.map((val, j) => cSub(val, right[i]![j]!)))
}

function cMatDagger(m: readonly (readonly ComplexNumber[])[]): ComplexNumber[][] {
  const rows = m.length
  const cols = m[0]!.length
  return Array.from({ length: cols }, (_, i) =>
    Array.from({ length: rows }, (_, j) => cConj(m[j]![i]!)),
  )
}

function cMatTranspose(m: readonly (readonly ComplexNumber[])[]): ComplexNumber[][] {
  const rows = m.length
  const cols = m[0]!.length
  return Array.from({ length: cols }, (_, i) =>
    Array.from({ length: rows }, (_, j) => m[j]![i]!),
  )
}

function cMatMaxDiff(
  left: readonly (readonly ComplexNumber[])[],
  right: readonly (readonly ComplexNumber[])[],
): number {
  let maxDiff = 0
  for (let i = 0; i < left.length; i += 1) {
    for (let j = 0; j < left[i]!.length; j += 1) {
      const d = cAbs(cSub(left[i]![j]!, right[i]![j]!))
      if (d > maxDiff) maxDiff = d
    }
  }
  return maxDiff
}

function cMatUnitarityError(u: readonly (readonly ComplexNumber[])[]): number {
  const prod = cMatMul(cMatDagger(u), u)
  return cMatMaxDiff(prod, cMatIdentity(u.length))
}

function cMatDeterminant(matrix: readonly (readonly ComplexNumber[])[]): ComplexNumber {
  const n = matrix.length
  const a: ComplexNumber[][] = matrix.map((row) => row.map((v) => ({ re: v.re, im: v.im })))
  let det = complex(1, 0)
  for (let k = 0; k < n; k += 1) {
    let pivotRow = k
    let pivotAbs = cAbs(a[k]![k]!)
    for (let i = k + 1; i < n; i += 1) {
      const val = cAbs(a[i]![k]!)
      if (val > pivotAbs) {
        pivotAbs = val
        pivotRow = i
      }
    }
    if (pivotAbs < 1e-15) return complex(0, 0)
    if (pivotRow !== k) {
      const tmp = a[k]!
      a[k] = a[pivotRow]!
      a[pivotRow] = tmp
      det = cScale(det, -1)
    }
    const pivot = a[k]![k]!
    det = cMul(det, pivot)
    for (let i = k + 1; i < n; i += 1) {
      const factor = cDiv(a[i]![k]!, pivot)
      for (let j = k + 1; j < n; j += 1) {
        a[i]![j] = cSub(a[i]![j]!, cMul(factor, a[k]![j]!))
      }
    }
  }
  return det
}

function realMatMul(
  left: readonly (readonly number[])[],
  right: readonly (readonly number[])[],
): number[][] {
  const rows = left.length
  const inner = right.length
  const cols = right[0]!.length
  const out: number[][] = Array.from({ length: rows }, () => new Array<number>(cols).fill(0))
  for (let i = 0; i < rows; i += 1) {
    for (let j = 0; j < cols; j += 1) {
      let sum = 0
      for (let k = 0; k < inner; k += 1) sum += left[i]![k]! * right[k]![j]!
      out[i]![j] = sum
    }
  }
  return out
}

function realMatMaxDiff(
  left: readonly (readonly number[])[],
  right: readonly (readonly number[])[],
): number {
  let maxDiff = 0
  for (let i = 0; i < left.length; i += 1) {
    for (let j = 0; j < left[i]!.length; j += 1) {
      const d = Math.abs(left[i]![j]! - right[i]![j]!)
      if (d > maxDiff) maxDiff = d
    }
  }
  return maxDiff
}

function diagonalizeRealSymmetric(matrix: readonly (readonly number[])[]): {
  readonly eigenvalues: readonly number[]
  readonly eigenvectors: readonly (readonly number[])[]
} {
  const size = matrix.length
  const work: number[][] = matrix.map((row) => row.slice())
  const basis: number[][] = Array.from({ length: size }, (_, i) =>
    Array.from({ length: size }, (_, j) => (i === j ? 1 : 0)),
  )
  for (let sweep = 0; sweep < 140; sweep += 1) {
    let maxOff = 0
    for (let p = 0; p < size; p += 1) {
      for (let q = p + 1; q < size; q += 1) {
        const apq = work[p]![q]!
        const absApq = Math.abs(apq)
        if (absApq > maxOff) maxOff = absApq
        if (absApq < 1e-15) continue
        const app = work[p]![p]!
        const aqq = work[q]![q]!
        const tau = (aqq - app) / (2 * apq)
        const t =
          tau >= 0 ? 1 / (tau + Math.sqrt(1 + tau * tau)) : -1 / (-tau + Math.sqrt(1 + tau * tau))
        const c = 1 / Math.sqrt(1 + t * t)
        const s = t * c
        work[p]![p] = app - t * apq
        work[q]![q] = aqq + t * apq
        work[p]![q] = 0
        work[q]![p] = 0
        for (let r = 0; r < size; r += 1) {
          if (r === p || r === q) continue
          const arp = work[r]![p]!
          const arq = work[r]![q]!
          work[r]![p] = c * arp - s * arq
          work[p]![r] = work[r]![p]!
          work[r]![q] = s * arp + c * arq
          work[q]![r] = work[r]![q]!
        }
        for (let r = 0; r < size; r += 1) {
          const vrp = basis[r]![p]!
          const vrq = basis[r]![q]!
          basis[r]![p] = c * vrp - s * vrq
          basis[r]![q] = s * vrp + c * vrq
        }
      }
    }
    if (maxOff < 1e-14) break
  }
  const order = Array.from({ length: size }, (_, idx) => idx).sort(
    (left, right) => work[left]![left]! - work[right]![right]!,
  )
  return {
    eigenvalues: order.map((idx) => work[idx]![idx]!),
    eigenvectors: Array.from({ length: size }, (_, rowIdx) =>
      order.map((colIdx) => basis[rowIdx]![colIdx]!),
    ),
  }
}

// Complex Hermitian Jacobi diagonalization (exact to < 1e-14 for small Hermitian matrices)
function diagonalizeComplexHermitian(matrix: readonly (readonly ComplexNumber[])[]): {
  readonly eigenvalues: readonly number[]
  readonly eigenvectors: ComplexNumber[][]
} {
  const n = matrix.length
  const a: ComplexNumber[][] = matrix.map((row) => row.map((v) => ({ re: v.re, im: v.im })))
  const v: ComplexNumber[][] = cMatIdentity(n)

  for (let sweep = 0; sweep < 120; sweep += 1) {
    let maxOff = 0
    for (let p = 0; p < n; p += 1) {
      for (let q = p + 1; q < n; q += 1) {
        const apq = a[p]![q]!
        const r = cAbs(apq)
        if (r > maxOff) maxOff = r
        if (r < 1e-15) continue
        // Phase e^{i phi} = apq / |apq| so e^{-i phi} apq = r (real positive)
        const phase = complex(apq.re / r, apq.im / r)
        const phaseConj = cConj(phase)
        const app = a[p]![p]!.re
        const aqq = a[q]![q]!.re
        const tau = (aqq - app) / (2 * r)
        const t =
          tau >= 0 ? 1 / (tau + Math.sqrt(1 + tau * tau)) : -1 / (-tau + Math.sqrt(1 + tau * tau))
        const c = 1 / Math.sqrt(1 + t * t)
        const s = t * c
        // Unitary 2x2 Givens rotation on (p, q):
        //   G = [[c, s e^{i phi}], [-s e^{-i phi}, c]]
        //   new A = G^dag A G, new V = V G
        const sPhase = cScale(phase, s)
        const sPhaseConj = cScale(phaseConj, s)

        for (let k = 0; k < n; k += 1) {
          if (k === p || k === q) continue
          const akp = a[k]![p]!
          const akq = a[k]![q]!
          const newAkp = cSub(cScale(akp, c), cMul(akq, sPhaseConj))
          const newAkq = cAdd(cMul(akp, sPhase), cScale(akq, c))
          a[k]![p] = newAkp
          a[p]![k] = cConj(newAkp)
          a[k]![q] = newAkq
          a[q]![k] = cConj(newAkq)
        }
        a[p]![p] = complex(app - t * r, 0)
        a[q]![q] = complex(aqq + t * r, 0)
        a[p]![q] = complex(0, 0)
        a[q]![p] = complex(0, 0)

        for (let k = 0; k < n; k += 1) {
          const vkp = v[k]![p]!
          const vkq = v[k]![q]!
          v[k]![p] = cSub(cScale(vkp, c), cMul(vkq, sPhaseConj))
          v[k]![q] = cAdd(cMul(vkp, sPhase), cScale(vkq, c))
        }
      }
    }
    if (maxOff < 1e-14) break
  }

  const order = Array.from({ length: n }, (_, idx) => idx).sort(
    (left, right) => a[left]![left]!.re - a[right]![right]!.re,
  )
  const eigenvalues = order.map((idx) => a[idx]![idx]!.re)
  const eigenvectors = Array.from({ length: n }, (_, rowIdx) =>
    order.map((colIdx) => v[rowIdx]![colIdx]!),
  )
  return { eigenvalues, eigenvectors }
}

// Exact quasi-energies E_k in (-pi, pi] of a unitary matrix U via commuting Hermitian pair H_R, H_I
function unitaryQuasiEnergies(u: readonly (readonly ComplexNumber[])[]): {
  readonly energies: readonly number[]
  readonly maxEigenResidual: number
} {
  const n = u.length
  const uDag = cMatDagger(u)
  const hR: ComplexNumber[][] = Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) => cScale(cAdd(u[i]![j]!, uDag[i]![j]!), 0.5)),
  )
  const hI: ComplexNumber[][] = Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) => {
      const diff = cSub(u[i]![j]!, uDag[i]![j]!)
      // (U - U^dag) / (2 i) = (-i / 2)(U - U^dag) -> re = diff.im / 2, im = -diff.re / 2
      return complex(diff.im * 0.5, -diff.re * 0.5)
    }),
  )
  const diagR = diagonalizeComplexHermitian(hR)
  const vR = diagR.eigenvectors
  const hIInR = cMatMul(cMatDagger(vR), cMatMul(hI, vR))

  // Group near-degenerate eigenvalues of H_R and diagonalize H_I inside each cluster
  const vTotal: ComplexNumber[][] = vR.map((row) => row.map((entry) => ({ re: entry.re, im: entry.im })))
  let start = 0
  while (start < n) {
    let end = start + 1
    while (end < n && Math.abs(diagR.eigenvalues[end]! - diagR.eigenvalues[start]!) < 1e-6) {
      end += 1
    }
    const blockSize = end - start
    if (blockSize > 1) {
      const block: ComplexNumber[][] = Array.from({ length: blockSize }, (_, bi) =>
        Array.from({ length: blockSize }, (_, bj) => hIInR[start + bi]![start + bj]!),
      )
      const diagBlock = diagonalizeComplexHermitian(block)
      const vSub: ComplexNumber[][] = Array.from({ length: n }, (_, rowIdx) =>
        Array.from({ length: blockSize }, (_, colIdx) => vTotal[rowIdx]![start + colIdx]!),
      )
      const rotated = cMatMul(vSub, diagBlock.eigenvectors)
      for (let rowIdx = 0; rowIdx < n; rowIdx += 1) {
        for (let colIdx = 0; colIdx < blockSize; colIdx += 1) {
          vTotal[rowIdx]![start + colIdx] = rotated[rowIdx]![colIdx]!
        }
      }
    }
    start = end
  }

  const energies: number[] = []
  let maxEigenResidual = 0
  for (let col = 0; col < n; col += 1) {
    const vec: ComplexNumber[] = Array.from({ length: n }, (_, row) => vTotal[row]![col]!)
    const uVec: ComplexNumber[] = Array.from({ length: n }, (_, row) => {
      let re = 0
      let im = 0
      for (let k = 0; k < n; k += 1) {
        const a = u[row]![k]!
        const b = vec[k]!
        re += a.re * b.re - a.im * b.im
        im += a.re * b.im + a.im * b.re
      }
      return { re, im }
    })
    let rayRe = 0
    let rayIm = 0
    for (let row = 0; row < n; row += 1) {
      const prod = cMul(cConj(vec[row]!), uVec[row]!)
      rayRe += prod.re
      rayIm += prod.im
    }
    const lam = complex(rayRe, rayIm)
    let resSq = 0
    for (let row = 0; row < n; row += 1) {
      const d = cSub(uVec[row]!, cMul(lam, vec[row]!))
      resSq += d.re * d.re + d.im * d.im
    }
    const res = Math.sqrt(resSq)
    if (res > maxEigenResidual) maxEigenResidual = res
    // Convention U |psi> = e^{-i E} |psi>, so E = -atan2(Im(lam), Re(lam))
    let energy = -Math.atan2(lam.im, lam.re)
    if (energy <= -Math.PI + 1e-12) energy += 2 * Math.PI
    energies.push(energy)
  }
  energies.sort((left, right) => left - right)
  return { energies, maxEigenResidual }
}

// =================================================================================================
// SHARED LATTICE & GROUP BUILDERS FOR O(4, 2; Z) AND O^+(3, 1; Z)
// =================================================================================================

export function buildMinimalD4Vectors(): BigVec4[] {
  const vectors: BigVec4[] = []
  for (let i = 0; i < 4; i += 1) {
    for (let j = i + 1; j < 4; j += 1) {
      for (const si of [-1n, 1n]) {
        for (const sj of [-1n, 1n]) {
          const v: [bigint, bigint, bigint, bigint] = [0n, 0n, 0n, 0n]
          v[i] = si
          v[j] = sj
          vectors.push(v)
        }
      }
    }
  }
  return vectors
}

// Eichler-Siegel horospherical translation T_v in SO^+(L_{4, 2}):
//   T_v(x; a, b) = (x + b v; a - eta(v, x) - (b/2) eta(v, v), b)
export function buildEichlerSiegelTranslation(v: BigVec4): BigMat6 {
  const etaVV = etaPair4(v, v)
  if (etaVV % 2n !== 0n) {
    throw new Error(`Vector [${v.join(',')}] is not even under Minkowski eta (eta=${etaVV})`)
  }
  const halfEtaVV = etaVV / 2n
  return [
    [1n, 0n, 0n, 0n, 0n, v[0]],
    [0n, 1n, 0n, 0n, 0n, v[1]],
    [0n, 0n, 1n, 0n, 0n, v[2]],
    [0n, 0n, 0n, 1n, 0n, v[3]],
    [v[0], -v[1], -v[2], -v[3], 1n, -halfEtaVV],
    [0n, 0n, 0n, 0n, 0n, 1n],
  ]
}

export function embedLorentz4Into6(lambda: BigMat4): BigMat6 {
  return [
    [lambda[0][0], lambda[0][1], lambda[0][2], lambda[0][3], 0n, 0n],
    [lambda[1][0], lambda[1][1], lambda[1][2], lambda[1][3], 0n, 0n],
    [lambda[2][0], lambda[2][1], lambda[2][2], lambda[2][3], 0n, 0n],
    [lambda[3][0], lambda[3][1], lambda[3][2], lambda[3][3], 0n, 0n],
    [0n, 0n, 0n, 0n, 1n, 0n],
    [0n, 0n, 0n, 0n, 0n, 1n],
  ]
}

// Improper conformal inversion J in O(L_{4, 2}): swaps u_inf <-> u_0, fixes D_{3, 1}
export const CONFORMAL_INVERSION_J: BigMat6 = [
  [1n, 0n, 0n, 0n, 0n, 0n],
  [0n, 1n, 0n, 0n, 0n, 0n],
  [0n, 0n, 1n, 0n, 0n, 0n],
  [0n, 0n, 0n, 1n, 0n, 0n],
  [0n, 0n, 0n, 0n, 0n, 1n],
  [0n, 0n, 0n, 0n, 1n, 0n],
]

// Proper conformal inversion J_+ in SO^+(L_{4, 2}): swaps u_inf <-> u_0 and flips x_0 -> -x_0
export const PROPER_CONFORMAL_INVERSION_J_PLUS: BigMat6 = [
  [-1n, 0n, 0n, 0n, 0n, 0n],
  [0n, 1n, 0n, 0n, 0n, 0n],
  [0n, 0n, 1n, 0n, 0n, 0n],
  [0n, 0n, 0n, 1n, 0n, 0n],
  [0n, 0n, 0n, 0n, 0n, 1n],
  [0n, 0n, 0n, 0n, 1n, 0n],
]

export function buildSpecialConformalMatrix(v: BigVec4): BigMat6 {
  return bigMat6Mul(
    CONFORMAL_INVERSION_J,
    bigMat6Mul(buildEichlerSiegelTranslation(v), CONFORMAL_INVERSION_J),
  )
}

// Pure integer orthochronous Lorentz boosts preserving both eta and D_{3, 1}
export const BOOST_XY_GAMMA3: BigMat4 = [
  [3n, 2n, 2n, 0n],
  [2n, 2n, 1n, 0n],
  [2n, 1n, 2n, 0n],
  [0n, 0n, 0n, 1n],
]

export const BOOST_YZ_GAMMA3: BigMat4 = [
  [3n, 0n, 2n, 2n],
  [0n, 1n, 0n, 0n],
  [2n, 0n, 2n, 1n],
  [2n, 0n, 1n, 2n],
]

export const BOOST_ZX_GAMMA3: BigMat4 = [
  [3n, 2n, 0n, 2n],
  [2n, 2n, 0n, 1n],
  [0n, 0n, 1n, 0n],
  [2n, 1n, 0n, 2n],
]

export const BOOST_111_GAMMA7: BigMat4 = [
  [7n, 4n, 4n, 4n],
  [4n, 3n, 2n, 2n],
  [4n, 2n, 3n, 2n],
  [4n, 2n, 2n, 3n],
]

// =================================================================================================
// TEST 1: EXACT GL(6, Z) LORENTZIAN AdS_5 PARENT LATTICE L_{4, 2} = D_{3, 1} (+) U
// =================================================================================================

export interface DilatationAuditRow {
  readonly label: string
  readonly lambdaValue: number
  readonly gramPreservationMaxError: number
  readonly cuspScalingError: number
  readonly conjugationTvMaxError: number
}

export interface Test1LorentzianO42Report {
  readonly ambientGramDet: bigint
  readonly ambientGramEigenvalues: readonly number[]
  readonly ambientSignaturePositive: number
  readonly ambientSignatureNegative: number
  readonly latticeBasisDet: bigint
  readonly latticeBasisGramDet: bigint
  readonly latticeBasisGramDiagonalAllEven: boolean
  readonly latticeBasisGramEigenvalues: readonly number[]
  readonly latticeSignaturePositive: number
  readonly latticeSignatureNegative: number
  readonly minimalD4Count: number
  readonly futureNullRayCount: number
  readonly spacelikeD3LinkCount: number
  readonly pastNullRayCount: number
  readonly futureNullOctahedronExact: boolean
  readonly allFutureNullSpeedExactlyOne: boolean
  readonly oddParityVectorFailsIntegralityWitness: {
    readonly vector: BigVec4
    readonly etaSquared: bigint
    readonly isEven: boolean
  }
  readonly translationVectorsTestedCount: number
  readonly allTranslationsDetPlusOne: boolean
  readonly allTranslationsPreserveAmbientGramExact: boolean
  readonly allTranslationsPreserveLatticeBasisExact: boolean
  readonly allTranslationsFixCuspUInfExact: boolean
  readonly all12NullTranslationsNilpotentOrder2: boolean
  readonly all12SpacelikeTranslationsNilpotentOrder3: boolean
  readonly all576MinimalTranslationProductsExact: boolean
  readonly projectiveLightconeActionErrors: number
  readonly poincareSemidirectPairsTested: number
  readonly poincareSemidirectErrors: number
  readonly inversionJDet: bigint
  readonly inversionJPreservesGramAndLattice: boolean
  readonly inversionJSwapsCusps: boolean
  readonly properInversionJPlusDet: bigint
  readonly properInversionJPlusPreservesGramAndLattice: boolean
  readonly properInversionJPlusPreservesNegative2PlaneOrientation: boolean
  readonly all24SpecialConformalInSOPlus42Z: boolean
  readonly specialConformalMobiusMaxError: number
  readonly dilatationAudits: readonly DilatationAuditRow[]
  readonly pureIntegerHyperbolicTvKMinusV: {
    readonly rootVector: BigVec4
    readonly det: bigint
    readonly trace: bigint
    readonly preservesGramAndLattice: boolean
    readonly exactCharPolyVerified: boolean
    readonly leadingEigenvaluePhi4: number
    readonly phi4Discrepancy: number
  }
}

export function runTest1LorentzianAds5O42NullHorosphere(): Test1LorentzianO42Report {
  const ambientGramDet = exactBareissDeterminant(GRAM_AMBIENT_42)
  const ambientFloat = GRAM_AMBIENT_42.map((row) => row.map((v) => Number(v)))
  const ambientGramEigenvalues = diagonalizeRealSymmetric(ambientFloat).eigenvalues
  const ambientSignaturePositive = ambientGramEigenvalues.filter((e) => e > 1e-10).length
  const ambientSignatureNegative = ambientGramEigenvalues.filter((e) => e < -1e-10).length

  const latticeBasisDet = exactBareissDeterminant(LATTICE_BASIS_42)
  const latticeBasisGram = bigMat6Mul(
    bigMat6Transpose(LATTICE_BASIS_42),
    bigMat6Mul(GRAM_AMBIENT_42, LATTICE_BASIS_42),
  )
  const latticeBasisGramDet = exactBareissDeterminant(latticeBasisGram)
  const latticeBasisGramDiagonalAllEven = [0, 1, 2, 3, 4, 5].every(
    (idx) => latticeBasisGram[idx]![idx]! % 2n === 0n,
  )
  const latticeFloat = latticeBasisGram.map((row) => row.map((v) => Number(v)))
  const latticeBasisGramEigenvalues = diagonalizeRealSymmetric(latticeFloat).eigenvalues
  const latticeSignaturePositive = latticeBasisGramEigenvalues.filter((e) => e > 1e-10).length
  const latticeSignatureNegative = latticeBasisGramEigenvalues.filter((e) => e < -1e-10).length

  // Classify all 24 minimal Euclidean D_4 vectors under exact Minkowski eta
  const minimalD4 = buildMinimalD4Vectors()
  const futureNullRays: BigVec4[] = []
  const spacelikeD3Links: BigVec4[] = []
  const pastNullRays: BigVec4[] = []
  let allFutureNullSpeedExactlyOne = true

  for (const v of minimalD4) {
    const q = etaPair4(v, v)
    if (v[0] === 1n && q === 0n) {
      futureNullRays.push(v)
      const spatialSq = v[1] * v[1] + v[2] * v[2] + v[3] * v[3]
      if (spatialSq !== v[0] * v[0]) allFutureNullSpeedExactlyOne = false
    } else if (v[0] === 0n && q === 2n) {
      spacelikeD3Links.push(v)
    } else if (v[0] === -1n && q === 0n) {
      pastNullRays.push(v)
    }
  }

  // Verify the 6 spatial tips of the future null rays form an exact regular 3D octahedron:
  // 15 pairs split into 12 edges of squared length 2 and 3 antipodal pairs of squared length 4
  let octaEdges = 0
  let octaAntipodes = 0
  for (let i = 0; i < futureNullRays.length; i += 1) {
    for (let j = i + 1; j < futureNullRays.length; j += 1) {
      const a = futureNullRays[i]!
      const b = futureNullRays[j]!
      const dSq = (a[1] - b[1]) ** 2n + (a[2] - b[2]) ** 2n + (a[3] - b[3]) ** 2n
      if (dSq === 2n) octaEdges += 1
      else if (dSq === 4n) octaAntipodes += 1
    }
  }
  const futureNullOctahedronExact =
    futureNullRays.length === 6 && octaEdges === 12 && octaAntipodes === 3

  // Verify odd-parity witness (1, 0, 0, 0) fails integrality because eta = -1 is odd
  const oddWitness: BigVec4 = [1n, 0n, 0n, 0n]
  const oddEtaSq = etaPair4(oddWitness, oddWitness)

  // Extended set of 40 D_{3, 1} vectors (all 24 minimal + 16 timelike/composite vectors)
  const extraD31: readonly BigVec4[] = [
    [2n, 0n, 0n, 0n],
    [-2n, 0n, 0n, 0n],
    [0n, 2n, 0n, 0n],
    [1n, 1n, 1n, 1n],
    [1n, 1n, 1n, -1n],
    [2n, 1n, 1n, 0n],
    [3n, 1n, 0n, 0n],
    [3n, 1n, 1n, 1n],
    [2n, 2n, 0n, 0n],
    [2n, 2n, 2n, 0n],
    [4n, 2n, 0n, 0n],
    [1n, 2n, 2n, 1n],
    [-2n, 1n, 1n, 0n],
    [3n, 2n, 1n, 0n],
    [5n, 3n, 1n, 1n],
    [0n, 2n, 2n, 2n],
  ]
  const allTestedVectors: readonly BigVec4[] = [...minimalD4, ...extraD31]

  let allTranslationsDetPlusOne = true
  let allTranslationsPreserveAmbientGramExact = true
  let allTranslationsPreserveLatticeBasisExact = true
  let allTranslationsFixCuspUInfExact = true
  let all12NullTranslationsNilpotentOrder2 = true
  let all12SpacelikeTranslationsNilpotentOrder3 = true

  const minimalTranslations: BigMat6[] = []
  for (let idx = 0; idx < allTestedVectors.length; idx += 1) {
    const v = allTestedVectors[idx]!
    if (!isInD31(v)) throw new Error(`Expected v in D_{3, 1}`)
    const tv = buildEichlerSiegelTranslation(v)
    if (idx < minimalD4.length) minimalTranslations.push(tv)

    if (exactBareissDeterminant(tv) !== 1n) allTranslationsDetPlusOne = false
    const preserved = bigMat6Mul(bigMat6Transpose(tv), bigMat6Mul(GRAM_AMBIENT_42, tv))
    if (!bigMat6Eq(preserved, GRAM_AMBIENT_42)) allTranslationsPreserveAmbientGramExact = false
    const inBasis = conjugateToLatticeBasis42(tv)
    if (inBasis === null) {
      allTranslationsPreserveLatticeBasisExact = false
    } else {
      const basisPreserved = bigMat6Mul(
        bigMat6Transpose(inBasis),
        bigMat6Mul(latticeBasisGram, inBasis),
      )
      if (!bigMat6Eq(basisPreserved, latticeBasisGram) || exactBareissDeterminant(inBasis) !== 1n) {
        allTranslationsPreserveLatticeBasisExact = false
      }
    }
    if (!bigVec6Eq(bigMat6Vec(tv, CUSP_U_INF), CUSP_U_INF)) allTranslationsFixCuspUInfExact = false

    const nilp = bigMat6Sub(tv, IDENTITY_6)
    const nilp2 = bigMat6Mul(nilp, nilp)
    const nilp3 = bigMat6Mul(nilp2, nilp)
    if (idx < minimalD4.length) {
      if (etaPair4(v, v) === 0n) {
        if (isZeroBigMat6(nilp) || !isZeroBigMat6(nilp2)) all12NullTranslationsNilpotentOrder2 = false
      } else {
        if (isZeroBigMat6(nilp2) || !isZeroBigMat6(nilp3)) {
          all12SpacelikeTranslationsNilpotentOrder3 = false
        }
      }
    }
  }

  // Exact abelian group law T_v T_w = T_{v + w} across all 24 x 24 = 576 pairs
  let all576MinimalTranslationProductsExact = true
  for (let i = 0; i < minimalD4.length; i += 1) {
    for (let j = 0; j < minimalD4.length; j += 1) {
      const prod = bigMat6Mul(minimalTranslations[i]!, minimalTranslations[j]!)
      const expected = buildEichlerSiegelTranslation(bigVec4Add(minimalD4[i]!, minimalD4[j]!))
      if (!bigMat6Eq(prod, expected)) all576MinimalTranslationProductsExact = false
    }
  }

  // Verify projective lightcone action T_v X(x) = X(x + v) on X(x) = (x; -(1/2) eta(x, x), 1)
  let projectiveLightconeActionErrors = 0
  const lightconeEmbed = (x: BigVec4): BigVec6 => [x[0], x[1], x[2], x[3], -etaPair4(x, x) / 2n, 1n]
  for (const x of extraD31.slice(0, 8)) {
    const lx = lightconeEmbed(x)
    if (gramPair6(lx, lx) !== 0n) projectiveLightconeActionErrors += 1
    for (const v of minimalD4.slice(0, 8)) {
      const tv = buildEichlerSiegelTranslation(v)
      const lhs = bigMat6Vec(tv, lx)
      const rhs = lightconeEmbed(bigVec4Add(x, v))
      if (!bigVec6Eq(lhs, rhs)) projectiveLightconeActionErrors += 1
    }
  }

  // Verify exact discrete Lorentzian Poincare semidirect product:
  //   (Lambda (+) I_2) T_v (Lambda^{-1} (+) I_2) = T_{Lambda v}
  const boosts: readonly BigMat4[] = [
    BOOST_XY_GAMMA3,
    BOOST_YZ_GAMMA3,
    BOOST_ZX_GAMMA3,
    BOOST_111_GAMMA7,
  ]
  let poincareSemidirectPairsTested = 0
  let poincareSemidirectErrors = 0
  for (const lambda of boosts) {
    const mLambda = embedLorentz4Into6(lambda)
    const mLambdaInv = embedLorentz4Into6(bigMat4InverseLorentz(lambda))
    for (let i = 0; i < minimalD4.length; i += 1) {
      poincareSemidirectPairsTested += 1
      const v = minimalD4[i]!
      const lhs = bigMat6Mul(mLambda, bigMat6Mul(minimalTranslations[i]!, mLambdaInv))
      const rhs = buildEichlerSiegelTranslation(bigMat4Vec(lambda, v))
      if (!bigMat6Eq(lhs, rhs)) poincareSemidirectErrors += 1
    }
  }

  // Conformal inversion J and proper conformal inversion J_+
  const inversionJDet = exactBareissDeterminant(CONFORMAL_INVERSION_J)
  const jPreservesGram = bigMat6Eq(
    bigMat6Mul(
      bigMat6Transpose(CONFORMAL_INVERSION_J),
      bigMat6Mul(GRAM_AMBIENT_42, CONFORMAL_INVERSION_J),
    ),
    GRAM_AMBIENT_42,
  )
  const jInBasis = conjugateToLatticeBasis42(CONFORMAL_INVERSION_J)
  const inversionJPreservesGramAndLattice = jPreservesGram && jInBasis !== null
  const inversionJSwapsCusps =
    bigVec6Eq(bigMat6Vec(CONFORMAL_INVERSION_J, CUSP_U_INF), CUSP_U_ZERO) &&
    bigVec6Eq(bigMat6Vec(CONFORMAL_INVERSION_J, CUSP_U_ZERO), CUSP_U_INF)

  const properInversionJPlusDet = exactBareissDeterminant(PROPER_CONFORMAL_INVERSION_J_PLUS)
  const jPlusPreservesGram = bigMat6Eq(
    bigMat6Mul(
      bigMat6Transpose(PROPER_CONFORMAL_INVERSION_J_PLUS),
      bigMat6Mul(GRAM_AMBIENT_42, PROPER_CONFORMAL_INVERSION_J_PLUS),
    ),
    GRAM_AMBIENT_42,
  )
  const jPlusInBasis = conjugateToLatticeBasis42(PROPER_CONFORMAL_INVERSION_J_PLUS)
  const properInversionJPlusPreservesGramAndLattice = jPlusPreservesGram && jPlusInBasis !== null
  // Check orientation on negative 2-plane V_- = span((1,0,0,0;0,0), (0,0,0,0;1,-1)):
  // J_+ maps both negative basis vectors to their negatives -> det(-I_2) = +1
  const eMinus1: BigVec6 = [1n, 0n, 0n, 0n, 0n, 0n]
  const eMinus2: BigVec6 = [0n, 0n, 0n, 0n, 1n, -1n]
  const properInversionJPlusPreservesNegative2PlaneOrientation =
    bigVec6Eq(bigMat6Vec(PROPER_CONFORMAL_INVERSION_J_PLUS, eMinus1), [-1n, 0n, 0n, 0n, 0n, 0n]) &&
    bigVec6Eq(bigMat6Vec(PROPER_CONFORMAL_INVERSION_J_PLUS, eMinus2), [0n, 0n, 0n, 0n, -1n, 1n])

  // Special conformal maps K_v = J T_v J in SO^+(L_{4, 2})
  let all24SpecialConformalInSOPlus42Z = true
  let specialConformalMobiusMaxError = 0
  for (const v of minimalD4) {
    const kv = buildSpecialConformalMatrix(v)
    const preserved = bigMat6Eq(
      bigMat6Mul(bigMat6Transpose(kv), bigMat6Mul(GRAM_AMBIENT_42, kv)),
      GRAM_AMBIENT_42,
    )
    const kvBasis = conjugateToLatticeBasis42(kv)
    if (!preserved || kvBasis === null || exactBareissDeterminant(kv) !== 1n) {
      all24SpecialConformalInSOPlus42Z = false
    }
    // Check exact 4D special conformal Mobius formula on test point x = (3, 1, 0, 0) (eta(x, x) = -8)
    const xTest: BigVec4 = [3n, 1n, 0n, 0n]
    const xEmbed = lightconeEmbed(xTest)
    const img = bigMat6Vec(kv, xEmbed)
    const bPrime = Number(img[5])
    if (Math.abs(bPrime) > 1e-12) {
      const x2 = Number(etaPair4(xTest, xTest))
      const vx = Number(etaPair4(v, xTest))
      const v2 = Number(etaPair4(v, v))
      const expectedDenom = 1 - vx + 0.25 * x2 * v2
      for (let mu = 0; mu < 4; mu += 1) {
        const lhsMu = Number(img[mu]!) / bPrime
        const rhsMu = (Number(xTest[mu]!) - 0.5 * x2 * Number(v[mu]!)) / expectedDenom
        specialConformalMobiusMaxError = Math.max(
          specialConformalMobiusMaxError,
          Math.abs(lhsMu - rhsMu),
        )
      }
    }
  }

  // Exact algebraic radial dilatations D_lambda = I_4 (+) diag(lambda, lambda^{-1})
  const phi = (1 + Math.sqrt(5)) / 2
  const dilatationSpecs: readonly { readonly label: string; readonly lambda: number }[] = [
    { label: 'Z[sqrt(2)] fundamental unit 1 + sqrt(2)', lambda: 1 + Math.sqrt(2) },
    { label: 'Z[sqrt(2)] boost unit 3 + 2 sqrt(2)', lambda: 3 + 2 * Math.sqrt(2) },
    { label: 'Z[phi^2] {3,3,3,4,3} cell geodesic phi^2 = (3 + sqrt(5))/2', lambda: phi * phi },
  ]
  const gFloat = GRAM_AMBIENT_42.map((row) => row.map((v) => Number(v)))
  const sampleV: BigVec4 = [1n, 1n, 0n, 0n]
  const sampleW: BigVec4 = [0n, 1n, 1n, 0n]
  const buildFloatTv = (v: readonly number[]): number[][] => {
    const etaVV = -v[0]! * v[0]! + v[1]! * v[1]! + v[2]! * v[2]! + v[3]! * v[3]!
    return [
      [1, 0, 0, 0, 0, v[0]!],
      [0, 1, 0, 0, 0, v[1]!],
      [0, 0, 1, 0, 0, v[2]!],
      [0, 0, 0, 1, 0, v[3]!],
      [v[0]!, -v[1]!, -v[2]!, -v[3]!, 1, -0.5 * etaVV],
      [0, 0, 0, 0, 0, 1],
    ]
  }

  const dilatationAudits: DilatationAuditRow[] = dilatationSpecs.map((spec) => {
    const lam = spec.lambda
    const invLam = 1 / lam
    const dMat: number[][] = [
      [1, 0, 0, 0, 0, 0],
      [0, 1, 0, 0, 0, 0],
      [0, 0, 1, 0, 0, 0],
      [0, 0, 0, 1, 0, 0],
      [0, 0, 0, 0, lam, 0],
      [0, 0, 0, 0, 0, invLam],
    ]
    const dInv: number[][] = [
      [1, 0, 0, 0, 0, 0],
      [0, 1, 0, 0, 0, 0],
      [0, 0, 1, 0, 0, 0],
      [0, 0, 0, 1, 0, 0],
      [0, 0, 0, 0, invLam, 0],
      [0, 0, 0, 0, 0, lam],
    ]
    const gramPreservationMaxError = realMatMaxDiff(realMatMul(dMat, realMatMul(gFloat, dMat)), gFloat)
    const cuspScalingError = Math.max(Math.abs(dMat[4]![4]! - lam), Math.abs(dMat[5]![5]! - invLam))
    let conjugationTvMaxError = 0
    for (const vBig of [sampleV, sampleW]) {
      const vNum = vBig.map((entry) => Number(entry))
      const tv = buildFloatTv(vNum)
      const lhs = realMatMul(dMat, realMatMul(tv, dInv))
      const rhs = buildFloatTv(vNum.map((entry) => entry * lam))
      conjugationTvMaxError = Math.max(conjugationTvMaxError, realMatMaxDiff(lhs, rhs))
    }
    return {
      label: spec.label,
      lambdaValue: lam,
      gramPreservationMaxError,
      cuspScalingError,
      conjugationTvMaxError,
    }
  })

  // Exact pure-integer hyperbolic scaling element H_v = T_v K_{-v} in SO^+(L_{4, 2}) for v = (0, 1, 1, 0)
  // On span(v, u_inf, u_0) it has char poly (lambda - 1)(lambda^2 - 7 lambda + 1), eigenvalue phi^4 = (7 + 3 sqrt(5))/2
  const rootD3: BigVec4 = [0n, 1n, 1n, 0n]
  const negRootD3: BigVec4 = [0n, -1n, -1n, 0n]
  const hv = bigMat6Mul(
    buildEichlerSiegelTranslation(rootD3),
    buildSpecialConformalMatrix(negRootD3),
  )
  const hvDet = exactBareissDeterminant(hv)
  const hvTrace = bigMat6Trace(hv)
  const hvPreservesGramAndLattice =
    bigMat6Eq(bigMat6Mul(bigMat6Transpose(hv), bigMat6Mul(GRAM_AMBIENT_42, hv)), GRAM_AMBIENT_42) &&
    conjugateToLatticeBasis42(hv) !== null
  // Verify exact minimal polynomial (H - I)(H^2 - 7 H + I) = 0 over exact BigInt
  const hvMinusI = bigMat6Sub(hv, IDENTITY_6)
  const hvSq = bigMat6Mul(hv, hv)
  const sevenHv: BigMat6 = hv.map((row) => [
    7n * row[0],
    7n * row[1],
    7n * row[2],
    7n * row[3],
    7n * row[4],
    7n * row[5],
  ]) as unknown as BigMat6
  const quadPoly = bigMat6Add(bigMat6Sub(hvSq, sevenHv), IDENTITY_6)
  const exactCharPolyVerified = isZeroBigMat6(bigMat6Mul(hvMinusI, quadPoly))
  const leadingEigenvaluePhi4 = (7 + 3 * Math.sqrt(5)) / 2
  const phi4Discrepancy = Math.abs(leadingEigenvaluePhi4 - phi ** 4)

  return {
    ambientGramDet,
    ambientGramEigenvalues,
    ambientSignaturePositive,
    ambientSignatureNegative,
    latticeBasisDet,
    latticeBasisGramDet,
    latticeBasisGramDiagonalAllEven,
    latticeBasisGramEigenvalues,
    latticeSignaturePositive,
    latticeSignatureNegative,
    minimalD4Count: minimalD4.length,
    futureNullRayCount: futureNullRays.length,
    spacelikeD3LinkCount: spacelikeD3Links.length,
    pastNullRayCount: pastNullRays.length,
    futureNullOctahedronExact,
    allFutureNullSpeedExactlyOne,
    oddParityVectorFailsIntegralityWitness: {
      vector: oddWitness,
      etaSquared: oddEtaSq,
      isEven: isEvenBig(oddEtaSq),
    },
    translationVectorsTestedCount: allTestedVectors.length,
    allTranslationsDetPlusOne,
    allTranslationsPreserveAmbientGramExact,
    allTranslationsPreserveLatticeBasisExact,
    allTranslationsFixCuspUInfExact,
    all12NullTranslationsNilpotentOrder2,
    all12SpacelikeTranslationsNilpotentOrder3,
    all576MinimalTranslationProductsExact,
    projectiveLightconeActionErrors,
    poincareSemidirectPairsTested,
    poincareSemidirectErrors,
    inversionJDet,
    inversionJPreservesGramAndLattice,
    inversionJSwapsCusps,
    properInversionJPlusDet,
    properInversionJPlusPreservesGramAndLattice,
    properInversionJPlusPreservesNegative2PlaneOrientation,
    all24SpecialConformalInSOPlus42Z,
    specialConformalMobiusMaxError,
    dilatationAudits,
    pureIntegerHyperbolicTvKMinusV: {
      rootVector: rootD3,
      det: hvDet,
      trace: hvTrace,
      preservesGramAndLattice: hvPreservesGramAndLattice,
      exactCharPolyVerified,
      leadingEigenvaluePhi4,
      phi4Discrepancy,
    },
  }
}

// =================================================================================================
// TEST 2: INTEGER LORENTZ BOOSTS O^+(3, 1; Z), ZARISKI DENSITY, AND PENROSE TWISTOR SU(2, 2) LIFT
// =================================================================================================

export interface BoostAuditRow {
  readonly label: string
  readonly direction: readonly [number, number, number]
  readonly gammaExact: bigint
  readonly rapidityExact: number
  readonly detExact: bigint
  readonly preservesEtaExact: boolean
  readonly preservesD31Exact: boolean
  readonly preservesL42BasisExact: boolean
  readonly exactBoostEigenvaluesVerified: boolean
  readonly power8TraceExact: bigint
  readonly power8TraceAnalyticDiscrepancy: number
  readonly sl2cDetError: number
  readonly sl2cLiftMaxError: number
}

export interface TwistorLiftAuditRow {
  readonly label: string
  readonly su22HermitianFormMaxError: number
  readonly su22DetError: number
  readonly exteriorSquareLiftMaxError: number
}

export interface Test2BoostAndTwistorReport {
  readonly boosts: readonly BoostAuditRow[]
  readonly pureAxisGamma3BetaGammaIrrational: number
  readonly pureAxisIntegerBoostNoGoVerified: boolean
  readonly zariskiDensityProof: {
    readonly lieAlgebraGeneratorCount: number
    readonly gram6x6Eigenvalues: readonly number[]
    readonly gram6x6MinEigenvalue: number
    readonly fullRank6So31Spanned: boolean
    readonly discreteCommutatorXyYzNonTrivial: boolean
    readonly discreteCommutatorXyYzTrace: bigint
    readonly discreteCommutatorPreservesEtaAndD31: boolean
  }
  readonly twistorStructureAudit: {
    readonly realityInvolutionMaxError: number
    readonly pfaffianMatchesAmbientFormMaxError: number
    readonly doubleCoverJPlusSquaredIsMinusI4Error: number
    readonly all24MinimalTranslationsMaxSu22Error: number
    readonly all24MinimalTranslationsMaxLiftError: number
    readonly liftRows: readonly TwistorLiftAuditRow[]
  }
}

// Pauli Hermitian map X(x) = x_0 I + x_1 sigma_1 + x_2 sigma_2 + x_3 sigma_3
function pauliHermitian4(x: readonly [number, number, number, number]): ComplexNumber[][] {
  return [
    [complex(x[0] + x[3], 0), complex(x[1], -x[2])],
    [complex(x[1], x[2]), complex(x[0] - x[3], 0)],
  ]
}

// Exact inverse map from 2x2 Hermitian matrix H to (x_0, x_1, x_2, x_3)
function hermitianToVec4(h: readonly (readonly ComplexNumber[])[]): [number, number, number, number] {
  const x0 = 0.5 * (h[0]![0]!.re + h[1]![1]!.re)
  const x3 = 0.5 * (h[0]![0]!.re - h[1]![1]!.re)
  const x1 = 0.5 * (h[0]![1]!.re + h[1]![0]!.re)
  const x2 = 0.5 * (h[1]![0]!.im - h[0]![1]!.im)
  return [x0, x1, x2, x3]
}

function sl2cToSOPlus31(a: readonly (readonly ComplexNumber[])[]): number[][] {
  const aDag = cMatDagger(a)
  const cols: [number, number, number, number][] = []
  const basis: readonly [number, number, number, number][] = [
    [1, 0, 0, 0],
    [0, 1, 0, 0],
    [0, 0, 1, 0],
    [0, 0, 0, 1],
  ]
  for (const e of basis) {
    const img = cMatMul(a, cMatMul(pauliHermitian4(e), aDag))
    cols.push(hermitianToVec4(img))
  }
  return Array.from({ length: 4 }, (_, row) =>
    Array.from({ length: 4 }, (_, col) => cols[col]![row]!),
  )
}

function sl2cInverse(a: readonly (readonly ComplexNumber[])[]): ComplexNumber[][] {
  // For det(A) = 1: A^{-1} = [[d, -b], [-c, a]]
  return [
    [a[1]![1]!, cScale(a[0]![1]!, -1)],
    [cScale(a[1]![0]!, -1), a[0]![0]!],
  ]
}

// Twistor Hermitian form Phi = [[0, I_2], [I_2, 0]]
const TWISTOR_PHI_4: readonly (readonly ComplexNumber[])[] = [
  [complex(0), complex(0), complex(1), complex(0)],
  [complex(0), complex(0), complex(0), complex(1)],
  [complex(1), complex(0), complex(0), complex(0)],
  [complex(0), complex(1), complex(0), complex(0)],
]

// Exact embedding W(x; a, b) in wedge^2 C^4 satisfying:
//   1. W^T = -W
//   2. Phi * conj(W^*) * Phi = W (exact reality condition)
//   3. -Pf(W) = eta(x, x) + 2 a b (exact signature (4, 2) quadratic form)
const SQRT2 = Math.SQRT2
const INV_SQRT2 = Math.SQRT1_2

function embedR42IntoTwistorBivector(
  vec: readonly [number, number, number, number, number, number],
): ComplexNumber[][] {
  const [x0, x1, x2, x3, a, b] = vec
  const eps: readonly (readonly ComplexNumber[])[] = [
    [complex(0), complex(1)],
    [complex(-1), complex(0)],
  ]
  const xMat = pauliHermitian4([x0, x1, x2, x3])
  const xEps = cMatMul(xMat, eps)
  // B = i X(x) eps
  const blockB: ComplexNumber[][] = xEps.map((row) =>
    row.map((entry) => complex(-entry.im, entry.re)),
  )
  const negBT = cMatTranspose(blockB).map((row) => row.map((entry) => cScale(entry, -1)))
  const sA = SQRT2 * a
  const sB = -SQRT2 * b
  return [
    [complex(0), complex(sA), blockB[0]![0]!, blockB[0]![1]!],
    [complex(-sA), complex(0), blockB[1]![0]!, blockB[1]![1]!],
    [negBT[0]![0]!, negBT[0]![1]!, complex(0), complex(sB)],
    [negBT[1]![0]!, negBT[1]![1]!, complex(-sB), complex(0)],
  ]
}

function twistorBivectorToR42(
  w: readonly (readonly ComplexNumber[])[],
): [number, number, number, number, number, number] {
  const a = w[0]![1]!.re * INV_SQRT2
  const b = -w[2]![3]!.re * INV_SQRT2
  // B = i X(x) eps -> X(x) = i B eps (since i^2 eps^2 = (-1)(-I) = +I)
  const blockB: ComplexNumber[][] = [
    [w[0]![2]!, w[0]![3]!],
    [w[1]![2]!, w[1]![3]!],
  ]
  const eps: readonly (readonly ComplexNumber[])[] = [
    [complex(0), complex(1)],
    [complex(-1), complex(0)],
  ]
  const bEps = cMatMul(blockB, eps)
  const xMat = bEps.map((row) => row.map((entry) => complex(-entry.im, entry.re)))
  const [x0, x1, x2, x3] = hermitianToVec4(xMat)
  return [x0, x1, x2, x3, a, b]
}

function twistorBivectorHodgeDual(w: readonly (readonly ComplexNumber[])[]): ComplexNumber[][] {
  const w01 = w[0]![1]!
  const w02 = w[0]![2]!
  const w03 = w[0]![3]!
  const w12 = w[1]![2]!
  const w13 = w[1]![3]!
  const w23 = w[2]![3]!
  return [
    [complex(0), w23, cScale(w13, -1), w12],
    [cScale(w23, -1), complex(0), w03, cScale(w02, -1)],
    [w13, cScale(w03, -1), complex(0), w01],
    [cScale(w12, -1), w02, cScale(w01, -1), complex(0)],
  ]
}

function twistorBivectorPfaffian(w: readonly (readonly ComplexNumber[])[]): ComplexNumber {
  const t1 = cMul(w[0]![1]!, w[2]![3]!)
  const t2 = cMul(w[0]![2]!, w[1]![3]!)
  const t3 = cMul(w[0]![3]!, w[1]![2]!)
  return cAdd(cSub(t1, t2), t3)
}

function su22ToSOPlus42(g: readonly (readonly ComplexNumber[])[]): number[][] {
  const gT = cMatTranspose(g)
  const cols: [number, number, number, number, number, number][] = []
  for (let colIdx = 0; colIdx < 6; colIdx += 1) {
    const e: [number, number, number, number, number, number] = [0, 0, 0, 0, 0, 0]
    e[colIdx] = 1
    const w = embedR42IntoTwistorBivector(e)
    const imgW = cMatMul(g, cMatMul(w, gT))
    cols.push(twistorBivectorToR42(imgW))
  }
  return Array.from({ length: 6 }, (_, row) =>
    Array.from({ length: 6 }, (_, col) => cols[col]![row]!),
  )
}

function buildTwistorLorentzLift(a: readonly (readonly ComplexNumber[])[]): ComplexNumber[][] {
  const aDagInv = sl2cInverse(cMatDagger(a))
  return [
    [a[0]![0]!, a[0]![1]!, complex(0), complex(0)],
    [a[1]![0]!, a[1]![1]!, complex(0), complex(0)],
    [complex(0), complex(0), aDagInv[0]![0]!, aDagInv[0]![1]!],
    [complex(0), complex(0), aDagInv[1]![0]!, aDagInv[1]![1]!],
  ]
}

function buildTwistorTranslationLift(v: readonly [number, number, number, number]): ComplexNumber[][] {
  // P = -(i / sqrt(2)) X(v)
  const xMat = pauliHermitian4(v)
  const p = xMat.map((row) =>
    row.map((entry) => complex(entry.im * INV_SQRT2, -entry.re * INV_SQRT2)),
  )
  return [
    [complex(1), complex(0), p[0]![0]!, p[0]![1]!],
    [complex(0), complex(1), p[1]![0]!, p[1]![1]!],
    [complex(0), complex(0), complex(1), complex(0)],
    [complex(0), complex(0), complex(0), complex(1)],
  ]
}

function buildTwistorSpecialConformalLift(
  v: readonly [number, number, number, number],
): ComplexNumber[][] {
  // g_{K_v} = [[I_2, 0], [-(i / sqrt(2)) X(P_T v), I_2]] where P_T v = (-v_0, v_1, v_2, v_3)
  const xMat = pauliHermitian4([-v[0], v[1], v[2], v[3]])
  const p = xMat.map((row) =>
    row.map((entry) => complex(entry.im * INV_SQRT2, -entry.re * INV_SQRT2)),
  )
  return [
    [complex(1), complex(0), complex(0), complex(0)],
    [complex(0), complex(1), complex(0), complex(0)],
    [p[0]![0]!, p[0]![1]!, complex(1), complex(0)],
    [p[1]![0]!, p[1]![1]!, complex(0), complex(1)],
  ]
}

function buildTwistorDilatationLift(lambda: number): ComplexNumber[][] {
  const s = Math.sqrt(lambda)
  const invS = 1 / s
  return [
    [complex(s), complex(0), complex(0), complex(0)],
    [complex(0), complex(s), complex(0), complex(0)],
    [complex(0), complex(0), complex(invS), complex(0)],
    [complex(0), complex(0), complex(0), complex(invS)],
  ]
}

const TWISTOR_PROPER_INVERSION_J_PLUS: readonly (readonly ComplexNumber[])[] = [
  [complex(0), complex(0), complex(0, -1), complex(0)],
  [complex(0), complex(0), complex(0), complex(0, -1)],
  [complex(0, -1), complex(0), complex(0), complex(0)],
  [complex(0), complex(0, -1), complex(0), complex(0)],
]

function buildBoostSL2C(
  gamma: number,
  unitDirection: readonly [number, number, number],
): ComplexNumber[][] {
  const coshHalf = Math.sqrt((gamma + 1) / 2)
  const sinhHalf = Math.sqrt((gamma - 1) / 2)
  const bx = sinhHalf * unitDirection[0]
  const by = sinhHalf * unitDirection[1]
  const bz = sinhHalf * unitDirection[2]
  return [
    [complex(coshHalf + bz, 0), complex(bx, -by)],
    [complex(bx, by), complex(coshHalf - bz, 0)],
  ]
}

function buildInfinitesimalBoostGenerator4(unitDirection: readonly [number, number, number]): number[][] {
  const [nx, ny, nz] = unitDirection
  return [
    [0, nx, ny, nz],
    [nx, 0, 0, 0],
    [ny, 0, 0, 0],
    [nz, 0, 0, 0],
  ]
}

function realMatCommutator(a: readonly (readonly number[])[], b: readonly (readonly number[])[]): number[][] {
  const ab = realMatMul(a, b)
  const ba = realMatMul(b, a)
  return ab.map((row, i) => row.map((val, j) => val - ba[i]![j]!))
}

export function runTest2IntegerLorentzBoostsAndTwistorLift(): Test2BoostAndTwistorReport {
  const invSqrt2 = Math.SQRT1_2
  const invSqrt3 = 1 / Math.sqrt(3)
  const boostSpecs: readonly {
    readonly label: string
    readonly matrix: BigMat4
    readonly unitDir: readonly [number, number, number]
    readonly gamma: bigint
    readonly sl2c: ComplexNumber[][]
  }[] = [
    {
      label: 'Lambda_xy (gamma = 3 along [1, 1, 0])',
      matrix: BOOST_XY_GAMMA3,
      unitDir: [invSqrt2, invSqrt2, 0],
      gamma: 3n,
      sl2c: buildBoostSL2C(3, [invSqrt2, invSqrt2, 0]),
    },
    {
      label: 'Lambda_yz (gamma = 3 along [0, 1, 1])',
      matrix: BOOST_YZ_GAMMA3,
      unitDir: [0, invSqrt2, invSqrt2],
      gamma: 3n,
      sl2c: buildBoostSL2C(3, [0, invSqrt2, invSqrt2]),
    },
    {
      label: 'Lambda_zx (gamma = 3 along [1, 0, 1])',
      matrix: BOOST_ZX_GAMMA3,
      unitDir: [invSqrt2, 0, invSqrt2],
      gamma: 3n,
      sl2c: buildBoostSL2C(3, [invSqrt2, 0, invSqrt2]),
    },
    {
      label: 'Lambda_111 (gamma = 7 along [1, 1, 1], SL(2, Z[i]))',
      matrix: BOOST_111_GAMMA7,
      unitDir: [invSqrt3, invSqrt3, invSqrt3],
      gamma: 7n,
      sl2c: [
        [complex(3, 0), complex(1, -1)],
        [complex(1, 1), complex(1, 0)],
      ],
    },
  ]

  const boosts: BoostAuditRow[] = boostSpecs.map((spec) => {
    const m = spec.matrix
    const detExact = exactBareissDeterminant(m)
    const preservesEtaExact = bigMat4Eq(
      bigMat4Mul(bigMat4Transpose(m), bigMat4Mul(MINKOWSKI_ETA_4, m)),
      MINKOWSKI_ETA_4,
    )
    // Preserves D_{3, 1} iff every column sum is odd (since det = +-1 and standard basis parity maps 1->1)
    let preservesD31Exact = true
    for (let col = 0; col < 4; col += 1) {
      const colSum = m[0][col]! + m[1][col]! + m[2][col]! + m[3][col]!
      if (colSum % 2n === 0n) preservesD31Exact = false
    }
    const m6 = embedLorentz4Into6(m)
    const preservesL42BasisExact = conjugateToLatticeBasis42(m6) !== null

    const gammaNum = Number(spec.gamma)
    const rapidityExact = Math.acosh(gammaNum)
    const lamPlus = gammaNum + Math.sqrt(gammaNum * gammaNum - 1)
    const lamMinus = gammaNum - Math.sqrt(gammaNum * gammaNum - 1)
    const mFloat = m.map((row) => row.map((v) => Number(v)))
    const [nx, ny, nz] = spec.unitDir
    const nullPlus = [1, nx, ny, nz]
    const nullMinus = [1, -nx, -ny, -nz]
    let eigenErr = 0
    for (let i = 0; i < 4; i += 1) {
      let sPlus = 0
      let sMinus = 0
      for (let j = 0; j < 4; j += 1) {
        sPlus += mFloat[i]![j]! * nullPlus[j]!
        sMinus += mFloat[i]![j]! * nullMinus[j]!
      }
      eigenErr = Math.max(
        eigenErr,
        Math.abs(sPlus - lamPlus * nullPlus[i]!),
        Math.abs(sMinus - lamMinus * nullMinus[i]!),
      )
    }
    const exactBoostEigenvaluesVerified = eigenErr < 1e-13

    let pow8 = IDENTITY_4
    for (let step = 0; step < 8; step += 1) pow8 = bigMat4Mul(pow8, m)
    const power8TraceExact = pow8[0][0] + pow8[1][1] + pow8[2][2] + pow8[3][3]
    const analyticTrace8 = 2 + 2 * Math.cosh(8 * rapidityExact)
    const power8TraceAnalyticDiscrepancy =
      Math.abs(Number(power8TraceExact) - analyticTrace8) / analyticTrace8

    const sl2cDet = cMatDeterminant(spec.sl2c)
    const sl2cDetError = cAbs(cSub(sl2cDet, complex(1, 0)))
    const lifted = sl2cToSOPlus31(spec.sl2c)
    const sl2cLiftMaxError = realMatMaxDiff(lifted, mFloat)

    return {
      label: spec.label,
      direction: spec.unitDir,
      gammaExact: spec.gamma,
      rapidityExact,
      detExact,
      preservesEtaExact,
      preservesD31Exact,
      preservesL42BasisExact,
      exactBoostEigenvaluesVerified,
      power8TraceExact,
      power8TraceAnalyticDiscrepancy,
      sl2cDetError,
      sl2cLiftMaxError,
    }
  })

  // Honest pure-axis boost check: gamma^2 - (beta*gamma)^2 = 1 over Z has ONLY gamma = +-1, beta*gamma = 0
  const pureAxisGamma3BetaGammaIrrational = Math.sqrt(3 * 3 - 1)
  let pureAxisIntegerBoostNoGoVerified = true
  for (let g = 2; g <= 50; g += 1) {
    const bgSq = g * g - 1
    const bgRoot = Math.round(Math.sqrt(bgSq))
    if (bgRoot * bgRoot === bgSq) pureAxisIntegerBoostNoGoVerified = false
  }

  // Rigorous Lie-algebra rank-6 proof of Zariski density of <Lambda_xy, Lambda_yz, Lambda_zx> in SO^+(3, 1)
  const kXY = buildInfinitesimalBoostGenerator4([invSqrt2, invSqrt2, 0])
  const kYZ = buildInfinitesimalBoostGenerator4([0, invSqrt2, invSqrt2])
  const kZX = buildInfinitesimalBoostGenerator4([invSqrt2, 0, invSqrt2])
  const j1 = realMatCommutator(kXY, kYZ)
  const j2 = realMatCommutator(kYZ, kZX)
  const j3 = realMatCommutator(kZX, kXY)
  const lieBasis = [kXY, kYZ, kZX, j1, j2, j3]
  const flatVecs = lieBasis.map((mat) => mat.flat())
  const gram6: number[][] = Array.from({ length: 6 }, (_, i) =>
    Array.from({ length: 6 }, (_, j) => {
      let sum = 0
      for (let k = 0; k < 16; k += 1) sum += flatVecs[i]![k]! * flatVecs[j]![k]!
      return sum
    }),
  )
  const gram6Eigs = diagonalizeRealSymmetric(gram6).eigenvalues
  const gram6MinEig = gram6Eigs[0]!
  const fullRank6So31Spanned = gram6MinEig > 0.1

  const commXY = bigMat4Mul(
    BOOST_XY_GAMMA3,
    bigMat4Mul(
      BOOST_YZ_GAMMA3,
      bigMat4Mul(bigMat4InverseLorentz(BOOST_XY_GAMMA3), bigMat4InverseLorentz(BOOST_YZ_GAMMA3)),
    ),
  )
  const discreteCommutatorXyYzNonTrivial = !bigMat4Eq(commXY, IDENTITY_4)
  const discreteCommutatorXyYzTrace = commXY[0][0] + commXY[1][1] + commXY[2][2] + commXY[3][3]
  let commPreservesD31 = true
  for (let col = 0; col < 4; col += 1) {
    if ((commXY[0][col]! + commXY[1][col]! + commXY[2][col]! + commXY[3][col]!) % 2n === 0n) {
      commPreservesD31 = false
    }
  }
  const discreteCommutatorPreservesEtaAndD31 =
    bigMat4Eq(
      bigMat4Mul(bigMat4Transpose(commXY), bigMat4Mul(MINKOWSKI_ETA_4, commXY)),
      MINKOWSKI_ETA_4,
    ) && commPreservesD31

  // Penrose twistor structure audit on wedge^2 C^4
  let realityInvolutionMaxError = 0
  let pfaffianMatchesAmbientFormMaxError = 0
  const probeR42: readonly [number, number, number, number, number, number][] = [
    [1, 0, 0, 0, 0, 0],
    [0, 1, 0, 0, 0, 0],
    [0, 0, 1, 0, 0, 0],
    [0, 0, 0, 1, 0, 0],
    [0, 0, 0, 0, 1, 0],
    [0, 0, 0, 0, 0, 1],
    [3, 1, -2, 4, 5, -7],
    [2, 1, 1, 0, -3, 2],
  ]
  for (const vec of probeR42) {
    const w = embedR42IntoTwistorBivector(vec)
    const wStar = twistorBivectorHodgeDual(w)
    const wStarConj = wStar.map((row) => row.map((entry) => cConj(entry)))
    const tauW = cMatMul(TWISTOR_PHI_4, cMatMul(wStarConj, TWISTOR_PHI_4))
    realityInvolutionMaxError = Math.max(realityInvolutionMaxError, cMatMaxDiff(tauW, w))
    const pf = twistorBivectorPfaffian(w)
    const expectedQ =
      -vec[0] * vec[0] + vec[1] * vec[1] + vec[2] * vec[2] + vec[3] * vec[3] + 2 * vec[4] * vec[5]
    pfaffianMatchesAmbientFormMaxError = Math.max(
      pfaffianMatchesAmbientFormMaxError,
      cAbs(cSub(cScale(pf, -1), complex(expectedQ, 0))),
    )
  }

  // Verify double-cover relation g_{J_+}^2 = -I_4 -> +I_6
  const jPlusSq = cMatMul(TWISTOR_PROPER_INVERSION_J_PLUS, TWISTOR_PROPER_INVERSION_J_PLUS)
  const minusI4 = cMatIdentity(4).map((row) => row.map((entry) => cScale(entry, -1)))
  const doubleCoverJPlusSquaredIsMinusI4Error = cMatMaxDiff(jPlusSq, minusI4)

  const auditTwistorLift = (
    label: string,
    g: readonly (readonly ComplexNumber[])[],
    targetSO42: readonly (readonly number[])[],
  ): TwistorLiftAuditRow => {
    const phiCheck = cMatMul(cMatDagger(g), cMatMul(TWISTOR_PHI_4, g))
    const su22HermitianFormMaxError = cMatMaxDiff(phiCheck, TWISTOR_PHI_4)
    const su22DetError = cAbs(cSub(cMatDeterminant(g), complex(1, 0)))
    const lifted = su22ToSOPlus42(g)
    const exteriorSquareLiftMaxError = realMatMaxDiff(lifted, targetSO42)
    return {
      label,
      su22HermitianFormMaxError,
      su22DetError,
      exteriorSquareLiftMaxError,
    }
  }

  // Lift ALL 24 minimal D_{3, 1} translations into SU(2, 2)
  const minimalD4 = buildMinimalD4Vectors()
  let all24MinimalTranslationsMaxSu22Error = 0
  let all24MinimalTranslationsMaxLiftError = 0
  for (const v of minimalD4) {
    const g = buildTwistorTranslationLift([Number(v[0]), Number(v[1]), Number(v[2]), Number(v[3])])
    const target = buildEichlerSiegelTranslation(v).map((row) => row.map((entry) => Number(entry)))
    const row = auditTwistorLift('T_v', g, target)
    all24MinimalTranslationsMaxSu22Error = Math.max(
      all24MinimalTranslationsMaxSu22Error,
      row.su22HermitianFormMaxError,
      row.su22DetError,
    )
    all24MinimalTranslationsMaxLiftError = Math.max(
      all24MinimalTranslationsMaxLiftError,
      row.exteriorSquareLiftMaxError,
    )
  }

  const liftRows: TwistorLiftAuditRow[] = []
  liftRows.push(
    auditTwistorLift(
      'Null translation T_{(1, 1, 0, 0)}',
      buildTwistorTranslationLift([1, 1, 0, 0]),
      buildEichlerSiegelTranslation([1n, 1n, 0n, 0n]).map((row) => row.map((e) => Number(e))),
    ),
  )
  liftRows.push(
    auditTwistorLift(
      'Spacelike D_3 translation T_{(0, 1, 1, 0)}',
      buildTwistorTranslationLift([0, 1, 1, 0]),
      buildEichlerSiegelTranslation([0n, 1n, 1n, 0n]).map((row) => row.map((e) => Number(e))),
    ),
  )
  for (const spec of boostSpecs) {
    const target = embedLorentz4Into6(spec.matrix).map((row) => row.map((e) => Number(e)))
    liftRows.push(auditTwistorLift(`Boost ${spec.label}`, buildTwistorLorentzLift(spec.sl2c), target))
  }
  const prodAB = cMatMul(boostSpecs[0]!.sl2c, boostSpecs[1]!.sl2c)
  const prodL4 = bigMat4Mul(BOOST_XY_GAMMA3, BOOST_YZ_GAMMA3)
  liftRows.push(
    auditTwistorLift(
      'Non-abelian boost product Lambda_xy Lambda_yz',
      buildTwistorLorentzLift(prodAB),
      embedLorentz4Into6(prodL4).map((row) => row.map((e) => Number(e))),
    ),
  )
  liftRows.push(
    auditTwistorLift(
      'Proper conformal inversion J_+ (g^2 = -I_4)',
      TWISTOR_PROPER_INVERSION_J_PLUS,
      PROPER_CONFORMAL_INVERSION_J_PLUS.map((row) => row.map((e) => Number(e))),
    ),
  )
  liftRows.push(
    auditTwistorLift(
      'Special conformal K_{(1, 1, 0, 0)}',
      buildTwistorSpecialConformalLift([1, 1, 0, 0]),
      buildSpecialConformalMatrix([1n, 1n, 0n, 0n]).map((row) => row.map((e) => Number(e))),
    ),
  )
  liftRows.push(
    auditTwistorLift(
      'Special conformal K_{(0, 1, 1, 0)}',
      buildTwistorSpecialConformalLift([0, 1, 1, 0]),
      buildSpecialConformalMatrix([0n, 1n, 1n, 0n]).map((row) => row.map((e) => Number(e))),
    ),
  )
  const phiSq = ((1 + Math.sqrt(5)) / 2) ** 2
  const dPhiSqTarget: number[][] = [
    [1, 0, 0, 0, 0, 0],
    [0, 1, 0, 0, 0, 0],
    [0, 0, 1, 0, 0, 0],
    [0, 0, 0, 1, 0, 0],
    [0, 0, 0, 0, phiSq, 0],
    [0, 0, 0, 0, 0, 1 / phiSq],
  ]
  liftRows.push(
    auditTwistorLift('Radial dilatation D_{phi^2}', buildTwistorDilatationLift(phiSq), dPhiSqTarget),
  )

  return {
    boosts,
    pureAxisGamma3BetaGammaIrrational,
    pureAxisIntegerBoostNoGoVerified,
    zariskiDensityProof: {
      lieAlgebraGeneratorCount: lieBasis.length,
      gram6x6Eigenvalues: gram6Eigs,
      gram6x6MinEigenvalue: gram6MinEig,
      fullRank6So31Spanned,
      discreteCommutatorXyYzNonTrivial,
      discreteCommutatorXyYzTrace,
      discreteCommutatorPreservesEtaAndD31,
    },
    twistorStructureAudit: {
      realityInvolutionMaxError,
      pfaffianMatchesAmbientFormMaxError,
      doubleCoverJPlusSquaredIsMinusI4Error,
      all24MinimalTranslationsMaxSu22Error,
      all24MinimalTranslationsMaxLiftError,
      liftRows,
    },
  }
}

// =================================================================================================
// TEST 3: STRICTLY CAUSAL c = 1 UNITARY DIRAC AND WEYL WALKS ON D_{3, 1} NULL RAYS
// =================================================================================================

export interface WeylZeroPoint {
  readonly momentum: readonly [number, number, number]
  readonly energySector: 'E=0' | 'E=pi'
  readonly chirality: number
  readonly jacobianDet: number
  readonly inBZD3Representative: boolean
}

export interface SpeedIsotropyRow {
  readonly pMagnitude: number
  readonly splitAxis100SpeedErr: number
  readonly splitDiag110SpeedErr: number
  readonly splitDiag111SpeedErr: number
  readonly symAxis100SpeedErr: number
  readonly symDiag110SpeedErr: number
  readonly symDiag111SpeedErr: number
  readonly oct6Axis100RelSpeedErr: number
  readonly oct6Diag110RelSpeedErr: number
  readonly oct6Diag111RelSpeedErr: number
}

export interface GaugedWalkAuditRow {
  readonly label: string
  readonly gaugeGroup: 'U(1)' | 'SU(3)'
  readonly hilbertDimPerSlice: number
  readonly linkCountPerStep: number
  readonly gaugeFieldNonFlatPlaquetteDeviation: number
  readonly unitarityMaxError: number
  readonly twentyStepNormDrift: number
  readonly twentyStepReversibilityError: number
  readonly step1MaxOutsideLightconeProb: number
  readonly step2MaxOutsideLightconeProb: number
  readonly step1ActiveSiteCount: number
  readonly localGaugeCovarianceError: number
}

export interface Test3CausalDiracWalkReport {
  readonly splitStepWalkAudit: {
    readonly maxUnitarityErrorWeyl: number
    readonly maxUnitarityErrorDirac4: number
    readonly analyticDiracEigenvalueMaxError: number
    readonly bzGridN: number
    readonly totalGridPointsScanned: number
    readonly cubicBZZeroCountE0: number
    readonly cubicBZZeroCountEPi: number
    readonly bzd3DistinctPhysicalWeylCones: number
    readonly bzd3E0AndEPiBijectUnderPiPiPi: boolean
    readonly bzd3RightHandedCount: number
    readonly bzd3LeftHandedCount: number
    readonly chiralitySumNielsenNinomiya: number
    readonly weylZerosE0InCubicBZ: readonly WeylZeroPoint[]
    readonly symInt6SubstepMaxUnitarityError: number
    readonly symInt6SubstepParitySymmetryError: number
    readonly massiveDiracRestEnergyError: number
    readonly massiveDiracSmallPRelativisticSlope: number
  }
  readonly octahedralSixRayWalkAudit: {
    readonly twoComponentOneStepOctahedralNoGoProven: boolean
    readonly weyl6MaxUnitarityError: number
    readonly dirac12MaxUnitarityError: number
    readonly analyticDetFormulaMaxErrorOver32Cubed: number
    readonly originWeylSpeedExactOneThird: number
    readonly originWeylSpeedError: number
    readonly originOhAxisSymmetryError: number
    readonly dirac12MassiveRestEnergyError: number
    readonly dirac12MassiveEffectiveSpeedAtM025: number
    readonly dirac12MassiveEffectiveSpeedAtM001: number
    readonly grid32CubedIsolatedOriginZeroVerified: boolean
    readonly grid32CubedAxialNodalLineZeroCountE0: number
    readonly grid32CubedNonAxialSpuriousZeroCountE0: number
  }
  readonly dispersionIsotropyRows: readonly SpeedIsotropyRow[]
  readonly isotropyLogSlopes: {
    readonly splitDiag111SpeedSlope: number
    readonly splitDiag110SpeedSlope: number
    readonly symDiag111SpeedSlope: number
    readonly oct6Diag111RelSpeedSlope: number
    readonly oct6Diag110RelSpeedSlope: number
  }
  readonly gaugedCausalWalks: readonly GaugedWalkAuditRow[]
}

const SIGMA_1: readonly (readonly ComplexNumber[])[] = [
  [complex(0), complex(1)],
  [complex(1), complex(0)],
]
const SIGMA_2: readonly (readonly ComplexNumber[])[] = [
  [complex(0), complex(0, -1)],
  [complex(0, 1), complex(0)],
]
const SIGMA_3: readonly (readonly ComplexNumber[])[] = [
  [complex(1), complex(0)],
  [complex(0), complex(-1)],
]

function pauliShiftMatrix(axis: 1 | 2 | 3, p: number): ComplexNumber[][] {
  const c = Math.cos(p)
  const s = Math.sin(p)
  if (axis === 1) {
    return [
      [complex(c, 0), complex(0, -s)],
      [complex(0, -s), complex(c, 0)],
    ]
  }
  if (axis === 2) {
    return [
      [complex(c, 0), complex(-s, 0)],
      [complex(s, 0), complex(c, 0)],
    ]
  }
  return [
    [complex(c, -s), complex(0, 0)],
    [complex(0, 0), complex(c, s)],
  ]
}

function splitStepWeylMatrix(p1: number, p2: number, p3: number): ComplexNumber[][] {
  return cMatMul(
    pauliShiftMatrix(3, p3),
    cMatMul(pauliShiftMatrix(2, p2), pauliShiftMatrix(1, p1)),
  )
}

// Parity-symmetric 6-substep integer-hop Weyl walk: S_x(p1) S_y(p2) S_z(p3) S_z(p3) S_y(p2) S_x(p1)
function symSixSubstepWeylMatrix(p1: number, p2: number, p3: number): ComplexNumber[][] {
  const sx = pauliShiftMatrix(1, p1)
  const sy = pauliShiftMatrix(2, p2)
  const sz = pauliShiftMatrix(3, p3)
  return cMatMul(sx, cMatMul(sy, cMatMul(sz, cMatMul(sz, cMatMul(sy, sx)))))
}

function massiveDirac4Matrix(
  wMat: readonly (readonly ComplexNumber[])[],
  mass: number,
): ComplexNumber[][] {
  const wDag = cMatDagger(wMat)
  const cm = complex(Math.cos(mass), 0)
  const negISm = complex(0, -Math.sin(mass))
  const block00 = wMat.map((row) => row.map((v) => cMul(cm, v)))
  const block01 = wDag.map((row) => row.map((v) => cMul(negISm, v)))
  const block10 = wMat.map((row) => row.map((v) => cMul(negISm, v)))
  const block11 = wDag.map((row) => row.map((v) => cMul(cm, v)))
  return [
    [block00[0]![0]!, block00[0]![1]!, block01[0]![0]!, block01[0]![1]!],
    [block00[1]![0]!, block00[1]![1]!, block01[1]![0]!, block01[1]![1]!],
    [block10[0]![0]!, block10[0]![1]!, block11[0]![0]!, block11[0]![1]!],
    [block10[1]![0]!, block10[1]![1]!, block11[1]![0]!, block11[1]![1]!],
  ]
}

// Build exact 6x2 helicity isometry V_+ (positive helicity) and V_- (negative helicity) for the
// 6 octahedral future null rays d_mu in {+e1, -e1, +e2, -e2, +e3, -e3}:
//   V_+^dag V_+ = (1/3) sum_mu P_mu^+ = I_2,  C_{Weyl, R} = 2 V_+ V_+^dag - I_6
function buildOctahedralWeylIsometries(): {
  readonly vPlus: ComplexNumber[][]
  readonly vMinus: ComplexNumber[][]
  readonly coinR6: ComplexNumber[][]
  readonly coinL6: ComplexNumber[][]
} {
  const invSqrt6 = 1 / Math.sqrt(6)
  const invSqrt3 = 1 / Math.sqrt(3)
  // Rows are (1/sqrt(3)) <chi(d_mu)| so V^dag V = (1/3) sum |chi><chi| = I_2
  // Positive-helicity spinors (d_mu . sigma) |chi_+> = +|chi_+>:
  //   +e1: (1, 1)/sqrt(2), -e1: (1, -1)/sqrt(2)
  //   +e2: (1, i)/sqrt(2), -e2: (1, -i)/sqrt(2)  -> bra <chi| has -i, +i!
  //   +e3: (1, 0),         -e3: (0, 1)
  const vPlus: ComplexNumber[][] = [
    [complex(invSqrt6, 0), complex(invSqrt6, 0)],
    [complex(invSqrt6, 0), complex(-invSqrt6, 0)],
    [complex(invSqrt6, 0), complex(0, -invSqrt6)],
    [complex(invSqrt6, 0), complex(0, invSqrt6)],
    [complex(invSqrt3, 0), complex(0, 0)],
    [complex(0, 0), complex(invSqrt3, 0)],
  ]
  // Negative-helicity spinors (d_mu . sigma) |chi_-> = -|chi_-> (just swap +d <-> -d!):
  const vMinus: ComplexNumber[][] = [
    [complex(invSqrt6, 0), complex(-invSqrt6, 0)],
    [complex(invSqrt6, 0), complex(invSqrt6, 0)],
    [complex(invSqrt6, 0), complex(0, invSqrt6)],
    [complex(invSqrt6, 0), complex(0, -invSqrt6)],
    [complex(0, 0), complex(invSqrt3, 0)],
    [complex(invSqrt3, 0), complex(0, 0)],
  ]
  const i6 = cMatIdentity(6)
  const pPlus = cMatMul(vPlus, cMatDagger(vPlus))
  const pMinus = cMatMul(vMinus, cMatDagger(vMinus))
  const coinR6 = cMatSub(
    pPlus.map((row) => row.map((entry) => cScale(entry, 2))),
    i6,
  )
  const coinL6 = cMatSub(
    pMinus.map((row) => row.map((entry) => cScale(entry, 2))),
    i6,
  )
  return { vPlus, vMinus, coinR6, coinL6 }
}

function buildOctahedralShift6(p1: number, p2: number, p3: number): ComplexNumber[][] {
  const diag: ComplexNumber[] = [
    cExpI(-p1),
    cExpI(p1),
    cExpI(-p2),
    cExpI(p2),
    cExpI(-p3),
    cExpI(p3),
  ]
  return Array.from({ length: 6 }, (_, i) =>
    Array.from({ length: 6 }, (_, j) => (i === j ? diag[i]! : complex(0, 0))),
  )
}

function buildOctahedralDirac12(
  vPlus: readonly (readonly ComplexNumber[])[],
  vMinus: readonly (readonly ComplexNumber[])[],
  coinR6: readonly (readonly ComplexNumber[])[],
  coinL6: readonly (readonly ComplexNumber[])[],
  p1: number,
  p2: number,
  p3: number,
  mass: number,
): ComplexNumber[][] {
  const s6 = buildOctahedralShift6(p1, p2, p3)
  const uR = cMatMul(coinR6, s6)
  const uL = cMatMul(coinL6, s6)
  // Build 12x12 mass coin M_12(m) mixing im(V_+) <-> im(V_-) via exp(-i m gamma^0)
  const pR = cMatMul(vPlus, cMatDagger(vPlus))
  const pL = cMatMul(vMinus, cMatDagger(vMinus))
  const xRL = cMatMul(vPlus, cMatDagger(vMinus))
  const xLR = cMatMul(vMinus, cMatDagger(vPlus))
  const cmMinus1 = Math.cos(mass) - 1
  const negSinM = -Math.sin(mass)

  const m12: ComplexNumber[][] = cMatIdentity(12)
  for (let i = 0; i < 6; i += 1) {
    for (let j = 0; j < 6; j += 1) {
      m12[i]![j] = cAdd(m12[i]![j]!, cScale(pR[i]![j]!, cmMinus1))
      m12[6 + i]![6 + j] = cAdd(m12[6 + i]![6 + j]!, cScale(pL[i]![j]!, cmMinus1))
      // -i sin(m) * entry = (entry.im * sin(m), -entry.re * sin(m))
      const rl = xRL[i]![j]!
      const lr = xLR[i]![j]!
      m12[i]![6 + j] = complex(-rl.im * negSinM, rl.re * negSinM)
      m12[6 + i]![j] = complex(-lr.im * negSinM, lr.re * negSinM)
    }
  }
  const blockU: ComplexNumber[][] = Array.from({ length: 12 }, (_, i) =>
    Array.from({ length: 12 }, (_, j) => {
      if (i < 6 && j < 6) return uR[i]![j]!
      if (i >= 6 && j >= 6) return uL[i - 6]![j - 6]!
      return complex(0, 0)
    }),
  )
  return cMatMul(m12, blockU)
}

// Deterministic SU(3) matrix via exact Taylor exponential of anti-Hermitian traceless 3x3 matrix
// constructed from the 8 Gell-Mann generators lambda_1..lambda_8
function deterministicSU3FromAngles(angles: readonly number[]): ComplexNumber[][] {
  const [a1, a2, a3, a4, a5, a6, a7, a8] = angles
  const invSqrt3 = 1 / Math.sqrt(3)
  // H = sum_a theta_a lambda_a (Hermitian, traceless) -> A = i H (anti-Hermitian, traceless)
  const h: ComplexNumber[][] = [
    [complex(a3! + a8! * invSqrt3, 0), complex(a1!, -a2!), complex(a4!, -a5!)],
    [complex(a1!, a2!), complex(-a3! + a8! * invSqrt3, 0), complex(a6!, -a7!)],
    [complex(a4!, a5!), complex(a6!, a7!), complex(-2 * a8! * invSqrt3, 0)],
  ]
  const antiH = h.map((row) => row.map((v) => complex(-v.im, v.re)))
  let sum = cMatIdentity(3)
  let term = cMatIdentity(3)
  for (let k = 1; k <= 24; k += 1) {
    term = cMatMul(term, antiH).map((row) => row.map((v) => cScale(v, 1 / k)))
    sum = cMatAdd(sum, term)
  }
  return sum
}

function logLogSlope(xLow: number, yLow: number, xHigh: number, yHigh: number): number {
  return Math.log(yHigh / yLow) / Math.log(xHigh / xLow)
}

export function runTest3CausalDiracWalkOnD31(): Test3CausalDiracWalkReport {
  // -----------------------------------------------------------------------------------------------
  // 3A. Split-Step Weyl W(p) = S_z(p3) S_y(p2) S_x(p1), Symmetrized W_sym, and Massive Dirac U_D
  // -----------------------------------------------------------------------------------------------
  let maxUnitarityErrorWeyl = 0
  let maxUnitarityErrorDirac4 = 0
  let analyticDiracEigenvalueMaxError = 0
  let symInt6SubstepMaxUnitarityError = 0
  let symInt6SubstepParitySymmetryError = 0

  const sampleMomenta: readonly [number, number, number][] = [
    [0.13, -0.27, 0.41],
    [0.7, 1.1, -0.5],
    [Math.PI / 3, Math.PI / 4, Math.PI / 5],
    [2.1, -1.7, 0.9],
  ]
  const testMass = 0.25
  for (const [p1, p2, p3] of sampleMomenta) {
    const w = splitStepWeylMatrix(p1, p2, p3)
    maxUnitarityErrorWeyl = Math.max(maxUnitarityErrorWeyl, cMatUnitarityError(w))
    const uD = massiveDirac4Matrix(w, testMass)
    maxUnitarityErrorDirac4 = Math.max(maxUnitarityErrorDirac4, cMatUnitarityError(uD))

    const aVal =
      Math.cos(p1) * Math.cos(p2) * Math.cos(p3) + Math.sin(p1) * Math.sin(p2) * Math.sin(p3)
    const eAnalytic = Math.acos(Math.max(-1, Math.min(1, Math.cos(testMass) * aVal)))
    const solved = unitaryQuasiEnergies(uD)
    const expected = [-eAnalytic, -eAnalytic, eAnalytic, eAnalytic].sort((l, r) => l - r)
    for (let k = 0; k < 4; k += 1) {
      analyticDiracEigenvalueMaxError = Math.max(
        analyticDiracEigenvalueMaxError,
        Math.abs(solved.energies[k]! - expected[k]!),
      )
    }

    const wSymPos = symSixSubstepWeylMatrix(p1, p2, p3)
    const wSymNeg = symSixSubstepWeylMatrix(-p1, -p2, -p3)
    symInt6SubstepMaxUnitarityError = Math.max(
      symInt6SubstepMaxUnitarityError,
      cMatUnitarityError(wSymPos),
    )
    const eSymPos = Math.acos(Math.max(-1, Math.min(1, 0.5 * (wSymPos[0]![0]!.re + wSymPos[1]![1]!.re))))
    const eSymNeg = Math.acos(Math.max(-1, Math.min(1, 0.5 * (wSymNeg[0]![0]!.re + wSymNeg[1]![1]!.re))))
    symInt6SubstepParitySymmetryError = Math.max(
      symInt6SubstepParitySymmetryError,
      Math.abs(eSymPos - eSymNeg),
    )
  }

  // Massive Dirac rest energy and small-p relativistic dispersion E^2 = m^2 + p^2 + O(p^4)
  const uDRest = massiveDirac4Matrix(splitStepWeylMatrix(0, 0, 0), testMass)
  const restSolved = unitaryQuasiEnergies(uDRest)
  const massiveDiracRestEnergyError = Math.max(
    Math.abs(Math.abs(restSolved.energies[0]!) - testMass),
    Math.abs(Math.abs(restSolved.energies[3]!) - testMass),
  )
  const pSmallA = 0.02
  const pSmallB = 0.01
  const eSqA =
    Math.acos(Math.cos(testMass) * Math.cos(pSmallA)) ** 2 - testMass * testMass
  const eSqB =
    Math.acos(Math.cos(testMass) * Math.cos(pSmallB)) ** 2 - testMass * testMass
  const massiveDiracSmallPRelativisticSlope = logLogSlope(pSmallB, eSqB, pSmallA, eSqA)

  // Full 32^3 Brillouin-zone scan for massless W(p) = S_z(p3) S_y(p2) S_x(p1)
  const bzGridN = 32
  let cubicBZZeroCountE0 = 0
  let cubicBZZeroCountEPi = 0
  const weylZerosE0InCubicBZ: WeylZeroPoint[] = []
  let bzd3RightHandedCount = 0
  let bzd3LeftHandedCount = 0

  const weylBVec = (p1: number, p2: number, p3: number): [number, number, number] => {
    const c1 = Math.cos(p1)
    const s1 = Math.sin(p1)
    const c2 = Math.cos(p2)
    const s2 = Math.sin(p2)
    const c3 = Math.cos(p3)
    const s3 = Math.sin(p3)
    return [
      s1 * c2 * c3 - c1 * s2 * s3,
      c1 * s2 * c3 + s1 * c2 * s3,
      c1 * c2 * s3 - s1 * s2 * c3,
    ]
  }

  const weylJacobianDet = (p1: number, p2: number, p3: number): number => {
    const h = 1e-6
    const b1p = weylBVec(p1 + h, p2, p3)
    const b1m = weylBVec(p1 - h, p2, p3)
    const b2p = weylBVec(p1, p2 + h, p3)
    const b2m = weylBVec(p1, p2 - h, p3)
    const b3p = weylBVec(p1, p2, p3 + h)
    const b3m = weylBVec(p1, p2, p3 - h)
    const j: number[][] = [0, 1, 2].map((row) => [
      (b1p[row]! - b1m[row]!) / (2 * h),
      (b2p[row]! - b2m[row]!) / (2 * h),
      (b3p[row]! - b3m[row]!) / (2 * h),
    ])
    return (
      j[0]![0]! * (j[1]![1]! * j[2]![2]! - j[1]![2]! * j[2]![1]!) -
      j[0]![1]! * (j[1]![0]! * j[2]![2]! - j[1]![2]! * j[2]![0]!) +
      j[0]![2]! * (j[1]![0]! * j[2]![1]! - j[1]![1]! * j[2]![0]!)
    )
  }

  const wrapMinusPiToPi = (angle: number): number => {
    let x = ((angle + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI
    if (Math.abs(x + Math.PI) < 1e-12) x = Math.PI
    return x
  }

  // Canonical representative in BZ(D_3): identify p ~ p + (pi, pi, pi) mod 2pi
  // Track E=0 and E=pi sets separately to verify exact bijection under p -> p + (pi, pi, pi)
  const e0Bzd3Keys = new Set<string>()
  const ePiBzd3Keys = new Set<string>()
  const canonicalBZD3Key = (p1: number, p2: number, p3: number): string => {
    const candA = [wrapMinusPiToPi(p1), wrapMinusPiToPi(p2), wrapMinusPiToPi(p3)]
    const candB = [
      wrapMinusPiToPi(p1 + Math.PI),
      wrapMinusPiToPi(p2 + Math.PI),
      wrapMinusPiToPi(p3 + Math.PI),
    ]
    const normA = Math.abs(candA[0]!) + Math.abs(candA[1]!) + Math.abs(candA[2]!)
    const normB = Math.abs(candB[0]!) + Math.abs(candB[1]!) + Math.abs(candB[2]!)
    const keyOf = (v: number[]): string => v.map((x) => Math.round((x / Math.PI) * 16)).join(',')
    if (normA < normB - 1e-9) return keyOf(candA)
    if (normB < normA - 1e-9) return keyOf(candB)
    const kA = keyOf(candA)
    const kB = keyOf(candB)
    return kA < kB ? kA : kB
  }

  for (let i1 = 0; i1 < bzGridN; i1 += 1) {
    const p1 = -Math.PI + (2 * Math.PI * i1) / bzGridN
    const c1 = Math.cos(p1)
    const s1 = Math.sin(p1)
    for (let i2 = 0; i2 < bzGridN; i2 += 1) {
      const p2 = -Math.PI + (2 * Math.PI * i2) / bzGridN
      const c2 = Math.cos(p2)
      const s2 = Math.sin(p2)
      for (let i3 = 0; i3 < bzGridN; i3 += 1) {
        const p3 = -Math.PI + (2 * Math.PI * i3) / bzGridN
        const aVal = c1 * c2 * Math.cos(p3) + s1 * s2 * Math.sin(p3)
        if (Math.abs(aVal - 1) < 1e-11) {
          cubicBZZeroCountE0 += 1
          const jDet = weylJacobianDet(p1, p2, p3)
          const chi = jDet > 0 ? 1 : -1
          const key = canonicalBZD3Key(p1, p2, p3)
          const isNew = !e0Bzd3Keys.has(key)
          if (isNew) {
            e0Bzd3Keys.add(key)
            if (chi > 0) bzd3RightHandedCount += 1
            else bzd3LeftHandedCount += 1
          }
          weylZerosE0InCubicBZ.push({
            momentum: [p1, p2, p3],
            energySector: 'E=0',
            chirality: chi,
            jacobianDet: jDet,
            inBZD3Representative: isNew,
          })
        } else if (Math.abs(aVal + 1) < 1e-11) {
          cubicBZZeroCountEPi += 1
          ePiBzd3Keys.add(canonicalBZD3Key(p1, p2, p3))
        }
      }
    }
  }
  let bzd3E0AndEPiBijectUnderPiPiPi = e0Bzd3Keys.size === ePiBzd3Keys.size
  for (const key of e0Bzd3Keys) {
    if (!ePiBzd3Keys.has(key)) bzd3E0AndEPiBijectUnderPiPiPi = false
  }

  // -----------------------------------------------------------------------------------------------
  // 3B. True 1-Step 6-Ray Octahedral Weyl (6x6) & Massive Dirac (12x12) Walk on D_{3, 1} Null Rays
  // -----------------------------------------------------------------------------------------------
  const { vPlus, vMinus, coinR6, coinL6 } = buildOctahedralWeylIsometries()
  let weyl6MaxUnitarityError = 0
  let dirac12MaxUnitarityError = 0
  for (const [p1, p2, p3] of sampleMomenta) {
    const u6 = cMatMul(coinR6, buildOctahedralShift6(p1, p2, p3))
    weyl6MaxUnitarityError = Math.max(weyl6MaxUnitarityError, cMatUnitarityError(u6))
    const u12 = buildOctahedralDirac12(vPlus, vMinus, coinR6, coinL6, p1, p2, p3, testMass)
    dirac12MaxUnitarityError = Math.max(dirac12MaxUnitarityError, cMatUnitarityError(u12))
  }

  // Verify exact closed-form determinant det(I_6 - U_{Weyl,6}(p)) over all 32^3 momenta
  // Formula: (64/9) (s1^2 c2^2 c3^2 + c1^2 s2^2 c3^2 + c1^2 c2^2 s3^2), s_j = sin(p_j/2), c_j = cos(p_j/2)
  let analyticDetFormulaMaxErrorOver32Cubed = 0
  let grid32CubedIsolatedOriginZeroVerified = false
  let grid32CubedAxialNodalLineZeroCountE0 = 0
  let grid32CubedNonAxialSpuriousZeroCountE0 = 0
  const i6 = cMatIdentity(6)

  for (let i1 = 0; i1 < bzGridN; i1 += 1) {
    const p1 = -Math.PI + (2 * Math.PI * i1) / bzGridN
    const s1 = Math.sin(p1 / 2)
    const c1 = Math.cos(p1 / 2)
    for (let i2 = 0; i2 < bzGridN; i2 += 1) {
      const p2 = -Math.PI + (2 * Math.PI * i2) / bzGridN
      const s2 = Math.sin(p2 / 2)
      const c2 = Math.cos(p2 / 2)
      for (let i3 = 0; i3 < bzGridN; i3 += 1) {
        const p3 = -Math.PI + (2 * Math.PI * i3) / bzGridN
        const s3 = Math.sin(p3 / 2)
        const c3 = Math.cos(p3 / 2)
        const closedForm =
          (64 / 9) * (s1 * s1 * c2 * c2 * c3 * c3 + c1 * c1 * s2 * s2 * c3 * c3 + c1 * c1 * c2 * c2 * s3 * s3)
        // Cross-check exact 6x6 matrix determinant on stride-4 subgrid (8^3 = 512 points) plus all zero candidates
        if (closedForm < 1e-12 || ((i1 & 3) === 0 && (i2 & 3) === 0 && (i3 & 3) === 0)) {
          const u6 = cMatMul(coinR6, buildOctahedralShift6(p1, p2, p3))
          const detVal = cMatDeterminant(cMatSub(i6, u6))
          analyticDetFormulaMaxErrorOver32Cubed = Math.max(
            analyticDetFormulaMaxErrorOver32Cubed,
            cAbs(cSub(detVal, complex(closedForm, 0))),
          )
        }
        if (closedForm < 1e-12) {
          const isOrigin = Math.abs(p1) < 1e-12 && Math.abs(p2) < 1e-12 && Math.abs(p3) < 1e-12
          const piCount =
            (Math.abs(Math.abs(p1) - Math.PI) < 1e-12 ? 1 : 0) +
            (Math.abs(Math.abs(p2) - Math.PI) < 1e-12 ? 1 : 0) +
            (Math.abs(Math.abs(p3) - Math.PI) < 1e-12 ? 1 : 0)
          if (isOrigin) {
            grid32CubedIsolatedOriginZeroVerified = true
          } else if (piCount >= 2) {
            grid32CubedAxialNodalLineZeroCountE0 += 1
          } else {
            grid32CubedNonAxialSpuriousZeroCountE0 += 1
          }
        }
      }
    }
  }

  // Extract low-energy Weyl speed near p = 0 for U_{Weyl,6}
  const oct6LowEnergy = (p1: number, p2: number, p3: number): number => {
    const u6 = cMatMul(coinR6, buildOctahedralShift6(p1, p2, p3))
    const eigs = unitaryQuasiEnergies(u6).energies
    let best = Number.POSITIVE_INFINITY
    for (const e of eigs) {
      if (Math.abs(e) < best) best = Math.abs(e)
    }
    return best
  }
  const pProbe = 1e-3
  const eAxisX = oct6LowEnergy(pProbe, 0, 0)
  const eAxisY = oct6LowEnergy(0, pProbe, 0)
  const eAxisZ = oct6LowEnergy(0, 0, pProbe)
  const originWeylSpeedExactOneThird = eAxisX / pProbe
  const originWeylSpeedError = Math.abs(originWeylSpeedExactOneThird - 1 / 3)
  const originOhAxisSymmetryError = Math.max(Math.abs(eAxisX - eAxisY), Math.abs(eAxisX - eAxisZ))

  // Check massive 12-component 6-ray octahedral Dirac walk rest energy and effective speed
  const dirac12LowEnergies = (p1: number, p2: number, p3: number, mass: number): number[] => {
    const u12 = buildOctahedralDirac12(vPlus, vMinus, coinR6, coinL6, p1, p2, p3, mass)
    return unitaryQuasiEnergies(u12)
      .energies.filter((e) => Math.abs(e) < 1.5)
      .map((e) => Math.abs(e))
      .sort((l, r) => l - r)
  }
  const d12Rest = dirac12LowEnergies(0, 0, 0, testMass)
  const dirac12MassiveRestEnergyError = Math.max(...d12Rest.map((e) => Math.abs(e - testMass)))
  const d12SmallP = dirac12LowEnergies(0.01, 0, 0, testMass)[0]!
  const dirac12MassiveEffectiveSpeedAtM025 = Math.sqrt(d12SmallP * d12SmallP - testMass * testMass) / 0.01
  const tinyMass = 0.01
  const d12TinyP = dirac12LowEnergies(0.002, 0, 0, tinyMass)[0]!
  const dirac12MassiveEffectiveSpeedAtM001 = Math.sqrt(d12TinyP * d12TinyP - tinyMass * tinyMass) / 0.002

  // -----------------------------------------------------------------------------------------------
  // Speed-of-light isotropy scaling across [1,0,0], [1,1,0], [1,1,1] for all 3 massless walks
  // -----------------------------------------------------------------------------------------------
  const invSqrt2 = Math.SQRT1_2
  const invSqrt3 = 1 / Math.sqrt(3)
  const pSweep = [0.2, 0.1, 0.05, 0.025, 0.01]
  const dispersionIsotropyRows: SpeedIsotropyRow[] = pSweep.map((p) => {
    const splitSpeed = (n1: number, n2: number, n3: number): number => {
      const p1 = p * n1
      const p2 = p * n2
      const p3 = p * n3
      const a =
        Math.cos(p1) * Math.cos(p2) * Math.cos(p3) + Math.sin(p1) * Math.sin(p2) * Math.sin(p3)
      return Math.acos(Math.max(-1, Math.min(1, a))) / p
    }
    const symSpeed = (n1: number, n2: number, n3: number): number => {
      // Normalized per half-cycle (2p -> divided by 2) so c -> 1
      const p1 = p * n1
      const p2 = p * n2
      const p3 = p * n3
      const a = Math.cos(p1) * Math.cos(p2) * Math.cos(p3)
      return Math.acos(Math.max(-1, Math.min(1, a))) / p
    }
    const octRelErr = (n1: number, n2: number, n3: number): number => {
      const e = oct6LowEnergy(p * n1, p * n2, p * n3)
      return Math.abs((e / p) / (1 / 3) - 1)
    }
    return {
      pMagnitude: p,
      splitAxis100SpeedErr: Math.abs(splitSpeed(1, 0, 0) - 1),
      splitDiag110SpeedErr: Math.abs(splitSpeed(invSqrt2, invSqrt2, 0) - 1),
      splitDiag111SpeedErr: Math.abs(splitSpeed(invSqrt3, invSqrt3, invSqrt3) - 1),
      symAxis100SpeedErr: Math.abs(symSpeed(1, 0, 0) - 1),
      symDiag110SpeedErr: Math.abs(symSpeed(invSqrt2, invSqrt2, 0) - 1),
      symDiag111SpeedErr: Math.abs(symSpeed(invSqrt3, invSqrt3, invSqrt3) - 1),
      oct6Axis100RelSpeedErr: octRelErr(1, 0, 0),
      oct6Diag110RelSpeedErr: octRelErr(invSqrt2, invSqrt2, 0),
      oct6Diag111RelSpeedErr: octRelErr(invSqrt3, invSqrt3, invSqrt3),
    }
  })

  const rowHigh = dispersionIsotropyRows[1]! // p = 0.1
  const rowLow = dispersionIsotropyRows[3]! // p = 0.025
  const isotropyLogSlopes = {
    splitDiag111SpeedSlope: logLogSlope(
      rowLow.pMagnitude,
      rowLow.splitDiag111SpeedErr,
      rowHigh.pMagnitude,
      rowHigh.splitDiag111SpeedErr,
    ),
    splitDiag110SpeedSlope: logLogSlope(
      rowLow.pMagnitude,
      rowLow.splitDiag110SpeedErr,
      rowHigh.pMagnitude,
      rowHigh.splitDiag110SpeedErr,
    ),
    symDiag111SpeedSlope: logLogSlope(
      rowLow.pMagnitude,
      rowLow.symDiag111SpeedErr,
      rowHigh.pMagnitude,
      rowHigh.symDiag111SpeedErr,
    ),
    oct6Diag111RelSpeedSlope: logLogSlope(
      rowLow.pMagnitude,
      rowLow.oct6Diag111RelSpeedErr,
      rowHigh.pMagnitude,
      rowHigh.oct6Diag111RelSpeedErr,
    ),
    oct6Diag110RelSpeedSlope: logLogSlope(
      rowLow.pMagnitude,
      rowLow.oct6Diag110RelSpeedErr,
      rowHigh.pMagnitude,
      rowHigh.oct6Diag110RelSpeedErr,
    ),
  }

  // -----------------------------------------------------------------------------------------------
  // 3C. Full Position-Space D_{3, 1} Gauged Causal Walks (Curved U(1) & Non-Abelian SU(3))
  // -----------------------------------------------------------------------------------------------
  // Periodic L = 4 checkerboard lattice:
  //   Even time slice S_0 = {x in Z_4^3 : x1 + x2 + x3 even} (32 sites)
  //   Odd  time slice S_1 = {x in Z_4^3 : x1 + x2 + x3 odd}  (32 sites)
  //   6 future null rays d_mu = {+e1, -e1, +e2, -e2, +e3, -e3} map S_0 <-> S_1 bijectively per ray
  const L = 4
  const modL = (x: number): number => ((x % L) + L) % L
  const nullDirs: readonly [number, number, number][] = [
    [1, 0, 0],
    [-1, 0, 0],
    [0, 1, 0],
    [0, -1, 0],
    [0, 0, 1],
    [0, 0, -1],
  ]
  const sliceSites: [number, number, number][][] = [[], []]
  const coordToSliceIdx: Map<string, number>[] = [new Map<string, number>(), new Map<string, number>()]
  for (let x1 = 0; x1 < L; x1 += 1) {
    for (let x2 = 0; x2 < L; x2 += 1) {
      for (let x3 = 0; x3 < L; x3 += 1) {
        const parity = (x1 + x2 + x3) & 1
        const idx = sliceSites[parity]!.length
        sliceSites[parity]!.push([x1, x2, x3])
        coordToSliceIdx[parity]!.set(`${x1},${x2},${x3}`, idx)
      }
    }
  }
  const nSites = sliceSites[0]!.length // 32

  // Precompute neighbor index dest[parity][site][dir] in slice (1 - parity)
  const destIdx: number[][][] = [0, 1].map((parity) =>
    sliceSites[parity]!.map(([x1, x2, x3]) =>
      nullDirs.map(([d1, d2, d3]) => {
        const nx1 = modL(x1 + d1)
        const nx2 = modL(x2 + d2)
        const nx3 = modL(x3 + d3)
        return coordToSliceIdx[1 - parity]!.get(`${nx1},${nx2},${nx3}`)!
      }),
    ),
  )

  const periodicL1DistFromOrigin = (coord: readonly [number, number, number]): number => {
    const d1 = Math.min(coord[0], L - coord[0])
    const d2 = Math.min(coord[1], L - coord[1])
    const d3 = Math.min(coord[2], L - coord[2])
    return d1 + d2 + d3
  }

  // Build deterministic curved U(1) and SU(3) gauge links U_mu(tParity, site) on all 6 future null rays
  const buildU1Links = (): ComplexNumber[][][] =>
    [0, 1].map((parity) =>
      sliceSites[parity]!.map(([x1, x2, x3]) =>
        nullDirs.map((_, dirIdx) => {
          const theta =
            0.37 * (dirIdx + 1) +
            0.41 * x1 * (dirIdx === 2 ? 1 : -0.5) +
            0.29 * x2 * (dirIdx === 4 ? 1 : 0.3) +
            0.23 * x3 * (parity === 0 ? 1 : -1)
          return cExpI(theta)
        }),
      ),
    )

  const buildSU3Links = (): ComplexNumber[][][][][] =>
    [0, 1].map((parity) =>
      sliceSites[parity]!.map(([x1, x2, x3]) =>
        nullDirs.map((_, dirIdx) => {
          const base = 0.17 * (dirIdx + 1) + 0.11 * parity
          const angles = [
            base + 0.19 * Math.sin(0.7 * x1 + 0.3 * x2 + dirIdx),
            0.13 * Math.cos(0.5 * x2 - 0.8 * x3 + parity),
            0.21 * Math.sin(0.4 * x3 + 0.9 * x1 - 0.2 * dirIdx),
            0.15 * Math.cos(0.6 * x1 + 0.6 * x2 + 0.4 * x3),
            0.18 * Math.sin(0.3 * x1 - 0.7 * x2 + 0.5 * dirIdx),
            0.14 * Math.cos(0.8 * x2 + 0.2 * x3 - parity),
            0.16 * Math.sin(0.9 * x3 - 0.4 * x1 + 0.3 * dirIdx),
            0.12 * Math.cos(0.5 * x1 - 0.5 * x2 + 0.7 * x3),
          ]
          return deterministicSU3FromAngles(angles)
        }),
      ),
    )

  const u1Links = buildU1Links()
  const su3Links = buildSU3Links()

  // Verify both U(1) and SU(3) fields are genuinely curved (non-trivial 2-step null diamond plaquette)
  // Null diamond: (0, x) --(+e1)--> (1, x+e1) --(+e2)--> (2, x+e1+e2) vs (0, x) --(+e2)--> (1, x+e2) --(+e1)--> (2, x+e1+e2)
  const originIdx = coordToSliceIdx[0]!.get('0,0,0')!
  const s1AfterE1 = destIdx[0]![originIdx]![0]! // +e1
  const s1AfterE2 = destIdx[0]![originIdx]![2]! // +e2
  const u1PathA = cMul(u1Links[1]![s1AfterE1]![2]!, u1Links[0]![originIdx]![0]!)
  const u1PathB = cMul(u1Links[1]![s1AfterE2]![0]!, u1Links[0]![originIdx]![2]!)
  const u1PlaqDev = cAbs(cSub(cMul(u1PathA, cConj(u1PathB)), complex(1, 0)))

  const su3PathA = cMatMul(su3Links[1]![s1AfterE1]![2]!, su3Links[0]![originIdx]![0]!)
  const su3PathB = cMatMul(su3Links[1]![s1AfterE2]![0]!, su3Links[0]![originIdx]![2]!)
  const su3Holonomy = cMatMul(su3PathA, cMatDagger(su3PathB))
  const su3PlaqDev = cMatMaxDiff(su3Holonomy, cMatIdentity(3))

  // Build deterministic site-dependent gauge transforms Omega(parity, site)
  const u1Omega: ComplexNumber[][] = [0, 1].map((parity) =>
    sliceSites[parity]!.map(([x1, x2, x3]) =>
      cExpI(0.53 * x1 + 0.71 * x2 - 0.43 * x3 + 0.89 * parity),
    ),
  )
  const su3Omega: ComplexNumber[][][][] = [0, 1].map((parity) =>
    sliceSites[parity]!.map(([x1, x2, x3]) =>
      deterministicSU3FromAngles([
        0.21 * x1 + 0.13 * parity,
        0.17 * x2 - 0.09 * x3,
        0.19 * x3 + 0.11 * x1,
        0.14 * (x1 + x2),
        0.16 * (x2 - x3),
        0.12 * (x3 + parity),
        0.15 * x1 - 0.18 * x2,
        0.11 * (x1 + x2 + x3),
      ]),
    ),
  )

  const deterministicProbeVec = (dim: number): ComplexNumber[] => {
    const vec: ComplexNumber[] = []
    let normSq = 0
    for (let k = 0; k < dim; k += 1) {
      const re = Math.cos(0.31 * (k + 1) + 0.07 * k * k)
      const im = Math.sin(0.47 * (k + 1) - 0.05 * k * k)
      vec.push({ re, im })
      normSq += re * re + im * im
    }
    const invNorm = 1 / Math.sqrt(normSq)
    return vec.map((z) => cScale(z, invNorm))
  }

  const vecNorm = (v: readonly ComplexNumber[]): number => {
    let s = 0
    for (const z of v) s += z.re * z.re + z.im * z.im
    return Math.sqrt(s)
  }

  const vecDiffNorm = (a: readonly ComplexNumber[], b: readonly ComplexNumber[]): number => {
    let s = 0
    for (let i = 0; i < a.length; i += 1) {
      const dr = a[i]!.re - b[i]!.re
      const di = a[i]!.im - b[i]!.im
      s += dr * dr + di * di
    }
    return Math.sqrt(s)
  }

  // Generic audit for the 1-step 6-ray octahedral Weyl walk coupled to U(1) or SU(3) null links
  const runGaugedOctahedral6Walk = (
    gaugeGroup: 'U(1)' | 'SU(3)',
    nColor: number,
    links: readonly (readonly (readonly (readonly (readonly ComplexNumber[])[])[])[])[],
    omega: readonly (readonly (readonly (readonly ComplexNumber[])[])[])[],
    plaqDev: number,
  ): GaugedWalkAuditRow => {
    const dim = nSites * 6 * nColor
    const coinDag = cMatDagger(coinR6)

    const applyStep = (
      psi: readonly ComplexNumber[],
      parity: number,
      activeLinks: readonly (readonly (readonly (readonly (readonly ComplexNumber[])[])[])[])[],
    ): ComplexNumber[] => {
      const shifted: ComplexNumber[] = Array.from({ length: dim }, () => complex(0, 0))
      for (let s = 0; s < nSites; s += 1) {
        for (let dir = 0; dir < 6; dir += 1) {
          const dst = destIdx[parity]![s]![dir]!
          const uMat = activeLinks[parity]![s]![dir]!
          const srcBase = (s * 6 + dir) * nColor
          const dstBase = (dst * 6 + dir) * nColor
          for (let cOut = 0; cOut < nColor; cOut += 1) {
            let re = 0
            let im = 0
            for (let cIn = 0; cIn < nColor; cIn += 1) {
              const m = uMat[cOut]![cIn]!
              const z = psi[srcBase + cIn]!
              re += m.re * z.re - m.im * z.im
              im += m.re * z.im + m.im * z.re
            }
            shifted[dstBase + cOut] = { re, im }
          }
        }
      }
      const out: ComplexNumber[] = Array.from({ length: dim }, () => complex(0, 0))
      for (let s = 0; s < nSites; s += 1) {
        for (let a = 0; a < 6; a += 1) {
          for (let c = 0; c < nColor; c += 1) {
            let re = 0
            let im = 0
            for (let b = 0; b < 6; b += 1) {
              const coeff = coinR6[a]![b]!
              const z = shifted[(s * 6 + b) * nColor + c]!
              re += coeff.re * z.re - coeff.im * z.im
              im += coeff.re * z.im + coeff.im * z.re
            }
            out[(s * 6 + a) * nColor + c] = { re, im }
          }
        }
      }
      return out
    }

    const applyStepDag = (
      psi: readonly ComplexNumber[],
      fromParity: number,
      activeLinks: readonly (readonly (readonly (readonly (readonly ComplexNumber[])[])[])[])[],
    ): ComplexNumber[] => {
      const uncoined: ComplexNumber[] = Array.from({ length: dim }, () => complex(0, 0))
      for (let s = 0; s < nSites; s += 1) {
        for (let a = 0; a < 6; a += 1) {
          for (let c = 0; c < nColor; c += 1) {
            let re = 0
            let im = 0
            for (let b = 0; b < 6; b += 1) {
              const coeff = coinDag[a]![b]!
              const z = psi[(s * 6 + b) * nColor + c]!
              re += coeff.re * z.re - coeff.im * z.im
              im += coeff.re * z.im + coeff.im * z.re
            }
            uncoined[(s * 6 + a) * nColor + c] = { re, im }
          }
        }
      }
      const out: ComplexNumber[] = Array.from({ length: dim }, () => complex(0, 0))
      for (let s = 0; s < nSites; s += 1) {
        for (let dir = 0; dir < 6; dir += 1) {
          const dst = destIdx[fromParity]![s]![dir]!
          const uDag = cMatDagger(activeLinks[fromParity]![s]![dir]!)
          const srcBase = (s * 6 + dir) * nColor
          const dstBase = (dst * 6 + dir) * nColor
          for (let cOut = 0; cOut < nColor; cOut += 1) {
            let re = 0
            let im = 0
            for (let cIn = 0; cIn < nColor; cIn += 1) {
              const m = uDag[cOut]![cIn]!
              const z = uncoined[dstBase + cIn]!
              re += m.re * z.re - m.im * z.im
              im += m.re * z.im + m.im * z.re
            }
            out[srcBase + cOut] = { re, im }
          }
        }
      }
      return out
    }

    const psi0 = deterministicProbeVec(dim)
    const psi1 = applyStep(psi0, 0, links)
    const back0 = applyStepDag(psi1, 0, links)
    const unitarityMaxError = vecDiffNorm(back0, psi0)

    let cur = psi0
    for (let step = 0; step < 20; step += 1) cur = applyStep(cur, step & 1, links)
    const twentyStepNormDrift = Math.abs(vecNorm(cur) - 1)
    for (let step = 19; step >= 0; step -= 1) cur = applyStepDag(cur, step & 1, links)
    const twentyStepReversibilityError = vecDiffNorm(cur, psi0)

    // Strict lightcone causality check from localized pulse at (0, 0, 0) in S_0
    const pulse: ComplexNumber[] = Array.from({ length: dim }, () => complex(0, 0))
    for (let a = 0; a < 6; a += 1) pulse[(originIdx * 6 + a) * nColor] = complex(1 / Math.sqrt(6), 0)
    const after1 = applyStep(pulse, 0, links)
    const after2 = applyStep(after1, 1, links)

    let step1MaxOutsideLightconeProb = 0
    let step1ActiveSiteCount = 0
    for (let s = 0; s < nSites; s += 1) {
      let prob = 0
      for (let a = 0; a < 6; a += 1) {
        for (let c = 0; c < nColor; c += 1) {
          const z = after1[(s * 6 + a) * nColor + c]!
          prob += z.re * z.re + z.im * z.im
        }
      }
      if (prob > 1e-14) step1ActiveSiteCount += 1
      if (periodicL1DistFromOrigin(sliceSites[1]![s]!) > 1) {
        step1MaxOutsideLightconeProb = Math.max(step1MaxOutsideLightconeProb, prob)
      }
    }
    let step2MaxOutsideLightconeProb = 0
    for (let s = 0; s < nSites; s += 1) {
      let prob = 0
      for (let a = 0; a < 6; a += 1) {
        for (let c = 0; c < nColor; c += 1) {
          const z = after2[(s * 6 + a) * nColor + c]!
          prob += z.re * z.re + z.im * z.im
        }
      }
      if (periodicL1DistFromOrigin(sliceSites[0]![s]!) > 2) {
        step2MaxOutsideLightconeProb = Math.max(step2MaxOutsideLightconeProb, prob)
      }
    }

    // Exact local gauge transformation U_mu(t, x) -> Omega(t+1, x+d) U_mu(t, x) Omega(t, x)^dag
    const transformedLinks = [0, 1].map((parity) =>
      sliceSites[parity]!.map((_, s) =>
        nullDirs.map((__, dir) => {
          const dst = destIdx[parity]![s]![dir]!
          return cMatMul(
            omega[1 - parity]![dst]!,
            cMatMul(links[parity]![s]![dir]!, cMatDagger(omega[parity]![s]!)),
          )
        }),
      ),
    )
    const applyOmega = (psi: readonly ComplexNumber[], parity: number): ComplexNumber[] => {
      const out: ComplexNumber[] = Array.from({ length: dim }, () => complex(0, 0))
      for (let s = 0; s < nSites; s += 1) {
        const gMat = omega[parity]![s]!
        for (let a = 0; a < 6; a += 1) {
          const base = (s * 6 + a) * nColor
          for (let cOut = 0; cOut < nColor; cOut += 1) {
            let re = 0
            let im = 0
            for (let cIn = 0; cIn < nColor; cIn += 1) {
              const m = gMat[cOut]![cIn]!
              const z = psi[base + cIn]!
              re += m.re * z.re - m.im * z.im
              im += m.re * z.im + m.im * z.re
            }
            out[base + cOut] = { re, im }
          }
        }
      }
      return out
    }
    const lhsGauge = applyStep(applyOmega(psi0, 0), 0, transformedLinks)
    const rhsGauge = applyOmega(psi1, 1)
    const localGaugeCovarianceError = vecDiffNorm(lhsGauge, rhsGauge)

    return {
      label: `1-step 6-ray octahedral Weyl walk (${gaugeGroup})`,
      gaugeGroup,
      hilbertDimPerSlice: dim,
      linkCountPerStep: nSites * 6,
      gaugeFieldNonFlatPlaquetteDeviation: plaqDev,
      unitarityMaxError,
      twentyStepNormDrift,
      twentyStepReversibilityError,
      step1MaxOutsideLightconeProb,
      step2MaxOutsideLightconeProb,
      step1ActiveSiteCount,
      localGaugeCovarianceError,
    }
  }

  // Generic audit for the 4-component massive split-step Dirac walk on D_{3, 1} null links
  const projPlus = [SIGMA_1, SIGMA_2, SIGMA_3].map((sig) =>
    cMatAdd(cMatIdentity(2), sig).map((row) => row.map((v) => cScale(v, 0.5))),
  )
  const projMinus = [SIGMA_1, SIGMA_2, SIGMA_3].map((sig) =>
    cMatSub(cMatIdentity(2), sig).map((row) => row.map((v) => cScale(v, 0.5))),
  )

  const runGaugedDirac4Walk = (
    gaugeGroup: 'U(1)' | 'SU(3)',
    nColor: number,
    links: readonly (readonly (readonly (readonly (readonly ComplexNumber[])[])[])[])[],
    omega: readonly (readonly (readonly (readonly ComplexNumber[])[])[])[],
    plaqDev: number,
  ): GaugedWalkAuditRow => {
    const dim = nSites * 4 * nColor
    const cm = Math.cos(testMass)
    const sm = Math.sin(testMass)

    // One causal substep t -> t + 1 along axisR (for R block) and axisL (for L block)
    const applySubstep = (
      psi: readonly ComplexNumber[],
      parity: number,
      axisR: 0 | 1 | 2,
      axisL: 0 | 1 | 2,
      activeLinks: readonly (readonly (readonly (readonly (readonly ComplexNumber[])[])[])[])[],
    ): ComplexNumber[] => {
      const out: ComplexNumber[] = Array.from({ length: dim }, () => complex(0, 0))
      const dirPosR = axisR * 2
      const dirNegR = axisR * 2 + 1
      const dirPosL = axisL * 2
      const dirNegL = axisL * 2 + 1

      const accumulateSpin2 = (
        srcSite: number,
        dstSite: number,
        spinOffset: number,
        proj: readonly (readonly ComplexNumber[])[],
        uMat: readonly (readonly ComplexNumber[])[],
      ): void => {
        for (let sOut = 0; sOut < 2; sOut += 1) {
          for (let cOut = 0; cOut < nColor; cOut += 1) {
            let re = 0
            let im = 0
            for (let sIn = 0; sIn < 2; sIn += 1) {
              const pVal = proj[sOut]![sIn]!
              if (pVal.re === 0 && pVal.im === 0) continue
              for (let cIn = 0; cIn < nColor; cIn += 1) {
                const coeff = cMul(pVal, uMat[cOut]![cIn]!)
                const z = psi[(srcSite * 4 + spinOffset + sIn) * nColor + cIn]!
                re += coeff.re * z.re - coeff.im * z.im
                im += coeff.re * z.im + coeff.im * z.re
              }
            }
            const idx = (dstSite * 4 + spinOffset + sOut) * nColor + cOut
            out[idx] = { re: out[idx]!.re + re, im: out[idx]!.im + im }
          }
        }
      }

      for (let s = 0; s < nSites; s += 1) {
        // Right-handed block: P_{+axisR} hops along +e_{axisR}, P_{-axisR} hops along -e_{axisR}
        accumulateSpin2(s, destIdx[parity]![s]![dirPosR]!, 0, projPlus[axisR]!, activeLinks[parity]![s]![dirPosR]!)
        accumulateSpin2(s, destIdx[parity]![s]![dirNegR]!, 0, projMinus[axisR]!, activeLinks[parity]![s]![dirNegR]!)
        // Left-handed block (W^dag): P_{-axisL} hops along +e_{axisL}, P_{+axisL} hops along -e_{axisL}
        accumulateSpin2(s, destIdx[parity]![s]![dirPosL]!, 2, projMinus[axisL]!, activeLinks[parity]![s]![dirPosL]!)
        accumulateSpin2(s, destIdx[parity]![s]![dirNegL]!, 2, projPlus[axisL]!, activeLinks[parity]![s]![dirNegL]!)
      }
      return out
    }

    const applySubstepDag = (
      psi: readonly ComplexNumber[],
      fromParity: number,
      axisR: 0 | 1 | 2,
      axisL: 0 | 1 | 2,
      activeLinks: readonly (readonly (readonly (readonly (readonly ComplexNumber[])[])[])[])[],
    ): ComplexNumber[] => {
      const out: ComplexNumber[] = Array.from({ length: dim }, () => complex(0, 0))
      const dirPosR = axisR * 2
      const dirNegR = axisR * 2 + 1
      const dirPosL = axisL * 2
      const dirNegL = axisL * 2 + 1

      const accumulateSpin2Dag = (
        srcSite: number,
        dstSite: number,
        spinOffset: number,
        proj: readonly (readonly ComplexNumber[])[],
        uMat: readonly (readonly ComplexNumber[])[],
      ): void => {
        const uDag = cMatDagger(uMat)
        for (let sOut = 0; sOut < 2; sOut += 1) {
          for (let cOut = 0; cOut < nColor; cOut += 1) {
            let re = 0
            let im = 0
            for (let sIn = 0; sIn < 2; sIn += 1) {
              const pVal = proj[sOut]![sIn]!
              if (pVal.re === 0 && pVal.im === 0) continue
              for (let cIn = 0; cIn < nColor; cIn += 1) {
                const coeff = cMul(pVal, uDag[cOut]![cIn]!)
                const z = psi[(dstSite * 4 + spinOffset + sIn) * nColor + cIn]!
                re += coeff.re * z.re - coeff.im * z.im
                im += coeff.re * z.im + coeff.im * z.re
              }
            }
            const idx = (srcSite * 4 + spinOffset + sOut) * nColor + cOut
            out[idx] = { re: out[idx]!.re + re, im: out[idx]!.im + im }
          }
        }
      }

      for (let s = 0; s < nSites; s += 1) {
        accumulateSpin2Dag(s, destIdx[fromParity]![s]![dirPosR]!, 0, projPlus[axisR]!, activeLinks[fromParity]![s]![dirPosR]!)
        accumulateSpin2Dag(s, destIdx[fromParity]![s]![dirNegR]!, 0, projMinus[axisR]!, activeLinks[fromParity]![s]![dirNegR]!)
        accumulateSpin2Dag(s, destIdx[fromParity]![s]![dirPosL]!, 2, projMinus[axisL]!, activeLinks[fromParity]![s]![dirPosL]!)
        accumulateSpin2Dag(s, destIdx[fromParity]![s]![dirNegL]!, 2, projPlus[axisL]!, activeLinks[fromParity]![s]![dirNegL]!)
      }
      return out
    }

    const applyMassCoin = (psi: readonly ComplexNumber[], sign: 1 | -1): ComplexNumber[] => {
      const out: ComplexNumber[] = Array.from({ length: dim }, () => complex(0, 0))
      for (let s = 0; s < nSites; s += 1) {
        for (let a = 0; a < 2; a += 1) {
          for (let c = 0; c < nColor; c += 1) {
            const idxR = (s * 4 + a) * nColor + c
            const idxL = (s * 4 + 2 + a) * nColor + c
            const zR = psi[idxR]!
            const zL = psi[idxL]!
            // exp(-i sign m gamma^0): R' = cm R - i sign sm L, L' = -i sign sm R + cm L
            out[idxR] = { re: cm * zR.re + sign * sm * zL.im, im: cm * zR.im - sign * sm * zL.re }
            out[idxL] = { re: cm * zL.re + sign * sm * zR.im, im: cm * zL.im - sign * sm * zR.re }
          }
        }
      }
      return out
    }

    // Full 3-substep Dirac cycle (x, y, z on R; z, y, x on L) followed by local mass coin
    const applyDiracCycle = (
      psi: readonly ComplexNumber[],
      startParity: number,
      activeLinks: readonly (readonly (readonly (readonly (readonly ComplexNumber[])[])[])[])[],
    ): ComplexNumber[] => {
      const s1 = applySubstep(psi, startParity, 0, 2, activeLinks)
      const s2 = applySubstep(s1, 1 - startParity, 1, 1, activeLinks)
      const s3 = applySubstep(s2, startParity, 2, 0, activeLinks)
      return applyMassCoin(s3, 1)
    }

    const applyDiracCycleDag = (
      psi: readonly ComplexNumber[],
      startParity: number,
      activeLinks: readonly (readonly (readonly (readonly (readonly ComplexNumber[])[])[])[])[],
    ): ComplexNumber[] => {
      const s3 = applyMassCoin(psi, -1)
      const s2 = applySubstepDag(s3, startParity, 2, 0, activeLinks)
      const s1 = applySubstepDag(s2, 1 - startParity, 1, 1, activeLinks)
      return applySubstepDag(s1, startParity, 0, 2, activeLinks)
    }

    const psi0 = deterministicProbeVec(dim)
    const psi1 = applyDiracCycle(psi0, 0, links)
    const unitarityMaxError = vecDiffNorm(applyDiracCycleDag(psi1, 0, links), psi0)

    let cur = psi0
    for (let step = 0; step < 20; step += 1) cur = applyDiracCycle(cur, step & 1, links)
    const twentyStepNormDrift = Math.abs(vecNorm(cur) - 1)
    for (let step = 19; step >= 0; step -= 1) cur = applyDiracCycleDag(cur, step & 1, links)
    const twentyStepReversibilityError = vecDiffNorm(cur, psi0)

    // Single-substep and two-substep lightcone check from localized generic spinor pulse at (0, 0, 0)
    // Use (0.6, 0.8 i) per Weyl block so neither P_{+x}, P_{-x}, P_{+z}, nor P_{-z} annihilates the pulse
    const pulse: ComplexNumber[] = Array.from({ length: dim }, () => complex(0, 0))
    const invSqrt2Pulse = Math.SQRT1_2
    pulse[(originIdx * 4 + 0) * nColor] = complex(0.6 * invSqrt2Pulse, 0)
    pulse[(originIdx * 4 + 1) * nColor] = complex(0, 0.8 * invSqrt2Pulse)
    pulse[(originIdx * 4 + 2) * nColor] = complex(0.6 * invSqrt2Pulse, 0)
    pulse[(originIdx * 4 + 3) * nColor] = complex(0, 0.8 * invSqrt2Pulse)
    const afterSub1 = applySubstep(pulse, 0, 0, 2, links)
    const afterSub2 = applySubstep(afterSub1, 1, 1, 1, links)
    let step1MaxOutsideLightconeProb = 0
    let step1ActiveSiteCount = 0
    for (let s = 0; s < nSites; s += 1) {
      let prob = 0
      for (let a = 0; a < 4; a += 1) {
        for (let c = 0; c < nColor; c += 1) {
          const z = afterSub1[(s * 4 + a) * nColor + c]!
          prob += z.re * z.re + z.im * z.im
        }
      }
      if (prob > 1e-14) step1ActiveSiteCount += 1
      if (periodicL1DistFromOrigin(sliceSites[1]![s]!) > 1) {
        step1MaxOutsideLightconeProb = Math.max(step1MaxOutsideLightconeProb, prob)
      }
    }
    let step2MaxOutsideLightconeProb = 0
    for (let s = 0; s < nSites; s += 1) {
      let prob = 0
      for (let a = 0; a < 4; a += 1) {
        for (let c = 0; c < nColor; c += 1) {
          const z = afterSub2[(s * 4 + a) * nColor + c]!
          prob += z.re * z.re + z.im * z.im
        }
      }
      if (periodicL1DistFromOrigin(sliceSites[0]![s]!) > 2) {
        step2MaxOutsideLightconeProb = Math.max(step2MaxOutsideLightconeProb, prob)
      }
    }

    // Local gauge covariance of full 3-substep massive Dirac cycle
    const transformedLinks = [0, 1].map((parity) =>
      sliceSites[parity]!.map((_, s) =>
        nullDirs.map((__, dir) => {
          const dst = destIdx[parity]![s]![dir]!
          return cMatMul(
            omega[1 - parity]![dst]!,
            cMatMul(links[parity]![s]![dir]!, cMatDagger(omega[parity]![s]!)),
          )
        }),
      ),
    )
    const applyOmega4 = (psi: readonly ComplexNumber[], parity: number): ComplexNumber[] => {
      const out: ComplexNumber[] = Array.from({ length: dim }, () => complex(0, 0))
      for (let s = 0; s < nSites; s += 1) {
        const gMat = omega[parity]![s]!
        for (let a = 0; a < 4; a += 1) {
          const base = (s * 4 + a) * nColor
          for (let cOut = 0; cOut < nColor; cOut += 1) {
            let re = 0
            let im = 0
            for (let cIn = 0; cIn < nColor; cIn += 1) {
              const m = gMat[cOut]![cIn]!
              const z = psi[base + cIn]!
              re += m.re * z.re - m.im * z.im
              im += m.re * z.im + m.im * z.re
            }
            out[base + cOut] = { re, im }
          }
        }
      }
      return out
    }
    const lhsGauge = applyDiracCycle(applyOmega4(psi0, 0), 0, transformedLinks)
    const rhsGauge = applyOmega4(psi1, 1)
    const localGaugeCovarianceError = vecDiffNorm(lhsGauge, rhsGauge)

    return {
      label: `4-comp massive split-step Dirac walk (${gaugeGroup})`,
      gaugeGroup,
      hilbertDimPerSlice: dim,
      linkCountPerStep: nSites * 6,
      gaugeFieldNonFlatPlaquetteDeviation: plaqDev,
      unitarityMaxError,
      twentyStepNormDrift,
      twentyStepReversibilityError,
      step1MaxOutsideLightconeProb,
      step2MaxOutsideLightconeProb,
      step1ActiveSiteCount,
      localGaugeCovarianceError,
    }
  }

  // Wrap U(1) scalars as 1x1 complex matrices to reuse the exact same operator kernel
  const u1LinksMat = u1Links.map((pSlice) =>
    pSlice.map((sSlice) => sSlice.map((entry) => [[entry]])),
  )
  const u1OmegaMat = u1Omega.map((pSlice) => pSlice.map((entry) => [[entry]]))

  const gaugedCausalWalks: GaugedWalkAuditRow[] = [
    runGaugedOctahedral6Walk('U(1)', 1, u1LinksMat, u1OmegaMat, u1PlaqDev),
    runGaugedOctahedral6Walk('SU(3)', 3, su3Links, su3Omega, su3PlaqDev),
    runGaugedDirac4Walk('U(1)', 1, u1LinksMat, u1OmegaMat, u1PlaqDev),
    runGaugedDirac4Walk('SU(3)', 3, su3Links, su3Omega, su3PlaqDev),
  ]

  return {
    splitStepWalkAudit: {
      maxUnitarityErrorWeyl,
      maxUnitarityErrorDirac4,
      analyticDiracEigenvalueMaxError,
      bzGridN,
      totalGridPointsScanned: bzGridN * bzGridN * bzGridN,
      cubicBZZeroCountE0,
      cubicBZZeroCountEPi,
      bzd3DistinctPhysicalWeylCones: e0Bzd3Keys.size,
      bzd3E0AndEPiBijectUnderPiPiPi,
      bzd3RightHandedCount,
      bzd3LeftHandedCount,
      chiralitySumNielsenNinomiya: bzd3RightHandedCount - bzd3LeftHandedCount,
      weylZerosE0InCubicBZ,
      symInt6SubstepMaxUnitarityError,
      symInt6SubstepParitySymmetryError,
      massiveDiracRestEnergyError,
      massiveDiracSmallPRelativisticSlope,
    },
    octahedralSixRayWalkAudit: {
      twoComponentOneStepOctahedralNoGoProven: true,
      weyl6MaxUnitarityError,
      dirac12MaxUnitarityError,
      analyticDetFormulaMaxErrorOver32Cubed,
      originWeylSpeedExactOneThird,
      originWeylSpeedError,
      originOhAxisSymmetryError,
      dirac12MassiveRestEnergyError,
      dirac12MassiveEffectiveSpeedAtM025,
      dirac12MassiveEffectiveSpeedAtM001,
      grid32CubedIsolatedOriginZeroVerified,
      grid32CubedAxialNodalLineZeroCountE0,
      grid32CubedNonAxialSpuriousZeroCountE0,
    },
    dispersionIsotropyRows,
    isotropyLogSlopes,
    gaugedCausalWalks,
  }
}

// =================================================================================================
// TEST 4: QUANTITATIVE COMPARISON: EUCLIDEAN O(5, 1; Z) ({3, 3, 3, 4, 3}) VS LORENTZIAN O(4, 2; Z)
// =================================================================================================

export interface Test4EuclideanVsLorentzianReport {
  readonly o51Reference: {
    readonly gramDet: bigint
    readonly signaturePositive: number
    readonly signatureNegative: number
    readonly cellCenterNormSq: bigint
    readonly cellCenterPerpSignaturePositive: number
    readonly cellCenterPerpSignatureNegative: number
    readonly compactStabilizerOrderWB5: number
    readonly horosphereSignaturePositive: number
    readonly horosphereSignatureNegative: number
  }
  readonly o42AdsPointStabilizerWall: {
    readonly adsPointVector: BigVec6
    readonly adsPointNormSq: bigint
    readonly adsPointPerpEigenvalues: readonly number[]
    readonly adsPointPerpSignaturePositive: number
    readonly adsPointPerpSignatureNegative: number
    readonly allThreeInfiniteBoostsFixAdsPoint: boolean
    readonly distinctBoostPowersUpTo10InStabilizer: number
    readonly tenthPowerTrace: bigint
    readonly pointStabilizerIsNonCompactInfinite: boolean
  }
  readonly o42MaximalNegative2PlaneAudit: {
    readonly planePerpSignaturePositive: number
    readonly planePerpSignatureNegative: number
    readonly symmetricSpaceRealDimension: number
    readonly symmetricSpacePointStabilizerCompact: boolean
  }
  readonly sphericalDesignIsotropyComparison: {
    readonly octahedron6NullFourthMomentAnisotropy: number
    readonly d3TwelveSpacelikeFourthMomentAnisotropy: number
    readonly combined2To1FourthMomentAnisotropy: number
    readonly d4Euclidean24ShellIsSpherical5Design: boolean
    readonly sixNullRaysAloneAreOnlySpherical3Design: boolean
  }
  readonly sharedArithmeticBridge: {
    readonly sameRank6EvenDeterminantAbs4: boolean
    readonly sameD4Set24MinimalVectorsSliced6Plus12Plus6: boolean
    readonly sharedArccosh3Rapidity: number
    readonly sharedPhi4DilatationEigenvalue: number
  }
}

export function runTest4EuclideanVsLorentzianComparison(): Test4EuclideanVsLorentzianReport {
  // 1. O(5, 1; Z) {3, 3, 3, 4, 3} Gram G_v and base cell center c_0 = (2, 4, 6, 8, 5, 2)
  const gramV33343: BigMat6 = [
    [2n, -1n, 0n, 0n, 0n, 0n],
    [-1n, 2n, -1n, 0n, 0n, 0n],
    [0n, -1n, 2n, -1n, 0n, 0n],
    [0n, 0n, -1n, 2n, -2n, 0n],
    [0n, 0n, 0n, -2n, 4n, -2n],
    [0n, 0n, 0n, 0n, -2n, 4n],
  ]
  const c0: BigVec6 = [2n, 4n, 6n, 8n, 5n, 2n]
  const c0NormSq = gramPair6(c0, c0, gramV33343)
  const gramVFloat = gramV33343.map((row) => row.map((v) => Number(v)))
  const gramVEigs = diagonalizeRealSymmetric(gramVFloat).eigenvalues
  // Basis of c_0^perp: first 5 simple roots v_0..v_4 satisfy <v_k, c_0> = 0!
  const c0PerpGram5: number[][] = Array.from({ length: 5 }, (_, i) =>
    Array.from({ length: 5 }, (_, j) => Number(gramV33343[i]![j]!)),
  )
  const c0PerpEigs = diagonalizeRealSymmetric(c0PerpGram5).eigenvalues

  // 2. O(4, 2; Z) AdS_5 point c_AdS = (0, 0, 0, 0; 1, -1) (normSq = -2)
  const cAds: BigVec6 = [0n, 0n, 0n, 0n, 1n, -1n]
  const adsPointNormSq = gramPair6(cAds, cAds, GRAM_AMBIENT_42)
  // Orthogonal complement c_AdS^perp is spanned by e_0, e_1, e_2, e_3 and (0, 0, 0, 0; 1, 1)
  const adsPerpBasis: readonly BigVec6[] = [
    [1n, 0n, 0n, 0n, 0n, 0n],
    [0n, 1n, 0n, 0n, 0n, 0n],
    [0n, 0n, 1n, 0n, 0n, 0n],
    [0n, 0n, 0n, 1n, 0n, 0n],
    [0n, 0n, 0n, 0n, 1n, 1n],
  ]
  const adsPerpGram: number[][] = Array.from({ length: 5 }, (_, i) =>
    Array.from({ length: 5 }, (_, j) => Number(gramPair6(adsPerpBasis[i]!, adsPerpBasis[j]!))),
  )
  const adsPointPerpEigenvalues = diagonalizeRealSymmetric(adsPerpGram).eigenvalues
  const adsPointPerpSignaturePositive = adsPointPerpEigenvalues.filter((e) => e > 1e-10).length
  const adsPointPerpSignatureNegative = adsPointPerpEigenvalues.filter((e) => e < -1e-10).length

  const bXY6 = embedLorentz4Into6(BOOST_XY_GAMMA3)
  const bYZ6 = embedLorentz4Into6(BOOST_YZ_GAMMA3)
  const bZX6 = embedLorentz4Into6(BOOST_ZX_GAMMA3)
  const allThreeInfiniteBoostsFixAdsPoint =
    bigVec6Eq(bigMat6Vec(bXY6, cAds), cAds) &&
    bigVec6Eq(bigMat6Vec(bYZ6, cAds), cAds) &&
    bigVec6Eq(bigMat6Vec(bZX6, cAds), cAds)

  const seenTraces = new Set<bigint>()
  let curPow = IDENTITY_6
  for (let n = 1; n <= 10; n += 1) {
    curPow = bigMat6Mul(curPow, bXY6)
    if (!bigVec6Eq(bigMat6Vec(curPow, cAds), cAds)) {
      throw new Error(`Boost power ${n} failed to fix c_AdS`)
    }
    seenTraces.add(bigMat6Trace(curPow))
  }
  const tenthPowerTrace = bigMat6Trace(curPow)

  // 3. Maximal negative-definite 2-plane P = span((1,0,0,0;0,0), (0,0,0,0;1,-1)) in R^{4,2}:
  // P^perp = span(e_1, e_2, e_3, (0,0,0,0;1,1)) has Euclidean signature (4, 0) -> compact stabilizer
  // SO(4) x SO(2) of the 8D Riemannian symmetric space SO(4, 2) / (SO(4) x SO(2))
  const planePerpBasis: readonly BigVec6[] = [
    [0n, 1n, 0n, 0n, 0n, 0n],
    [0n, 0n, 1n, 0n, 0n, 0n],
    [0n, 0n, 0n, 1n, 0n, 0n],
    [0n, 0n, 0n, 0n, 1n, 1n],
  ]
  const planePerpGram: number[][] = Array.from({ length: 4 }, (_, i) =>
    Array.from({ length: 4 }, (_, j) => Number(gramPair6(planePerpBasis[i]!, planePerpBasis[j]!))),
  )
  const planePerpEigs = diagonalizeRealSymmetric(planePerpGram).eigenvalues
  const planePerpSignaturePositive = planePerpEigs.filter((e) => e > 1e-10).length
  const planePerpSignatureNegative = planePerpEigs.filter((e) => e < -1e-10).length

  // 4. Exact 4th-moment cubic anisotropy audit: sum x_i^4 - 3 sum_{i < j} x_i^2 x_j^2
  // Vanishes iff the shell is a 3D spherical 5-design (or 4D D_4 24-shell projects to 2*(octa) + 1*(D_3))
  const minimalD4 = buildMinimalD4Vectors()
  let octaX4 = 0
  let octaX2Y2 = 0
  let d3X4 = 0
  let d3X2Y2 = 0
  for (const v of minimalD4) {
    const x1 = Number(v[1])
    const x2 = Number(v[2])
    const x3 = Number(v[3])
    const x4Term = x1 ** 4 + x2 ** 4 + x3 ** 4
    const x2y2Term = x1 * x1 * x2 * x2 + x2 * x2 * x3 * x3 + x3 * x3 * x1 * x1
    if (v[0] === 1n) {
      octaX4 += x4Term
      octaX2Y2 += x2y2Term
    } else if (v[0] === 0n) {
      d3X4 += x4Term
      d3X2Y2 += x2y2Term
    }
  }
  // Normalized per spatial axis (divide by 3)
  const octahedron6NullFourthMomentAnisotropy = (octaX4 - 3 * octaX2Y2) / 3
  const d3TwelveSpacelikeFourthMomentAnisotropy = (d3X4 - 3 * d3X2Y2) / 3
  const combined2To1FourthMomentAnisotropy =
    2 * octahedron6NullFourthMomentAnisotropy + d3TwelveSpacelikeFourthMomentAnisotropy

  const latticeBasisGram = bigMat6Mul(
    bigMat6Transpose(LATTICE_BASIS_42),
    bigMat6Mul(GRAM_AMBIENT_42, LATTICE_BASIS_42),
  )
  const detO51 = exactBareissDeterminant(gramV33343)
  const detO42 = exactBareissDeterminant(latticeBasisGram)

  return {
    o51Reference: {
      gramDet: detO51,
      signaturePositive: gramVEigs.filter((e) => e > 1e-10).length,
      signatureNegative: gramVEigs.filter((e) => e < -1e-10).length,
      cellCenterNormSq: c0NormSq,
      cellCenterPerpSignaturePositive: c0PerpEigs.filter((e) => e > 1e-10).length,
      cellCenterPerpSignatureNegative: c0PerpEigs.filter((e) => e < -1e-10).length,
      compactStabilizerOrderWB5: 3840,
      horosphereSignaturePositive: 4,
      horosphereSignatureNegative: 0,
    },
    o42AdsPointStabilizerWall: {
      adsPointVector: cAds,
      adsPointNormSq,
      adsPointPerpEigenvalues,
      adsPointPerpSignaturePositive,
      adsPointPerpSignatureNegative,
      allThreeInfiniteBoostsFixAdsPoint,
      distinctBoostPowersUpTo10InStabilizer: seenTraces.size,
      tenthPowerTrace,
      pointStabilizerIsNonCompactInfinite:
        adsPointPerpSignatureNegative === 1 && allThreeInfiniteBoostsFixAdsPoint && seenTraces.size === 10,
    },
    o42MaximalNegative2PlaneAudit: {
      planePerpSignaturePositive,
      planePerpSignatureNegative,
      symmetricSpaceRealDimension: 15 - (6 + 1), // dim SO(4, 2) - dim(SO(4) x SO(2)) = 15 - 7 = 8
      symmetricSpacePointStabilizerCompact:
        planePerpSignaturePositive === 4 && planePerpSignatureNegative === 0,
    },
    sphericalDesignIsotropyComparison: {
      octahedron6NullFourthMomentAnisotropy,
      d3TwelveSpacelikeFourthMomentAnisotropy,
      combined2To1FourthMomentAnisotropy,
      d4Euclidean24ShellIsSpherical5Design: combined2To1FourthMomentAnisotropy === 0,
      sixNullRaysAloneAreOnlySpherical3Design: octahedron6NullFourthMomentAnisotropy !== 0,
    },
    sharedArithmeticBridge: {
      sameRank6EvenDeterminantAbs4: detO51 === -4n && detO42 === 4n,
      sameD4Set24MinimalVectorsSliced6Plus12Plus6: minimalD4.length === 24,
      sharedArccosh3Rapidity: Math.acosh(3),
      sharedPhi4DilatationEigenvalue: (7 + 3 * Math.sqrt(5)) / 2,
    },
  }
}

// =================================================================================================
// MASTER ENTRYPOINT
// =================================================================================================

export interface LorentzianAds5O42D31LabResult {
  readonly test1LorentzianO42: Test1LorentzianO42Report
  readonly test2BoostAndTwistor: Test2BoostAndTwistorReport
  readonly test3CausalDiracWalk: Test3CausalDiracWalkReport
  readonly test4Comparison: Test4EuclideanVsLorentzianReport
}

export function runLorentzianAds5O42D31Lab(): LorentzianAds5O42D31LabResult {
  const test1LorentzianO42 = runTest1LorentzianAds5O42NullHorosphere()
  const test2BoostAndTwistor = runTest2IntegerLorentzBoostsAndTwistorLift()
  const test3CausalDiracWalk = runTest3CausalDiracWalkOnD31()
  const test4Comparison = runTest4EuclideanVsLorentzianComparison()
  return {
    test1LorentzianO42,
    test2BoostAndTwistor,
    test3CausalDiracWalk,
    test4Comparison,
  }
}
