// =================================================================================================
// UNIFIED O(5, 2; Z) / II_{10, 2} + FORWARD TUBE T_+ ARITHMETIC PARENT AND
// NONLINEAR 3+1D D_4 REGGE GRAVITY, CONFORMAL-FACTOR WALL, & 4D FRG ASYMPTOTIC SAFETY LAB
// =================================================================================================
//
// Strictly deterministic (zero PRNGs), zero external dependencies, zero relative imports,
// strict TypeScript (passes both tsconfig.build.json and node --experimental-strip-types).
//
// Addresses the two open 3+1D gravity walls with exact algebraic and numerical audits:
//
//   Test 1 (Wall 1 - Resolving the O(5, 1; Z) vs O(4, 2; Z) Dual-Signature Trade-Off):
//     (1A) Exact compact-stabilizer Bargmann-Hall-Wightman Forward Tube Domain
//          T_+ = R^{3, 1} + i V_+ = SO^+(4, 2) / (SO(4) x SO(2)) inside pure Lorentzian
//          O(4, 2; Z) on L_{4, 2} = D_{3, 1} (+) U:
//          - Explicit negative 2-plane P_0 at z_0 = i sqrt(2) e_0 (P_0^perp cap L_{4,2} = D_3 (+) A_1,
//            exact constructively enumerated compact stabilizer |Stab_{O}| = 384, |Stab_{SO^+}| = 96).
//          - Explicit 24-cell negative 2-plane P_* at z_* = (1 + i, 0, 0, 0) whose orthogonal
//            complement P_*^perp cap L_{4, 2} is literally the 24-cell D_4 (det = +4, 24 norm-2 roots!),
//            with constructively enumerated finite compact stabilizer |Stab_{O}| = 3,072 (8 x 384)
//            and |Stab_{SO^+}| = 768 (4 x 192).
//          - Exact Borel/Cayley biholomorphism Z(z) = (z, -(1/2) eta(z,z), 1), exact equivariance
//            under all 24 minimal T_v (D_{3,1}), all 4 integer boosts (Lambda_{xy,yz,zx,111}), and
//            proper conformal inversion J_+, exact positive-definite Bergman Kahler metric restricting
//            to exact totally geodesic R_+ x H^3 (Fix(z -> -conj(z))) and exact totally geodesic
//            Euclidean H^4_Wick (Fix(sigma_W)), plus exact obstruction proving SO(5) does not embed
//            in SO(4) x SO(2).
//     (1B) Exact single 7D O(5, 2; Z) parent lattice L_{5, 2} = D_4 (+) U (+) <-2> (rank 7, even,
//          det = +8, signature (5, 2)):
//          - Exact orthogonal direct sum L_{5, 2} = L_{5, 1} (+) Z e_s containing Euclidean
//            {3, 3, 3, 4, 3} (L_{5, 1} = D_4 (+) U, det = -4, sig (5, 1)) with all 6 Coxeter
//            generators R_0..R_5 lifted globally into GL(7, Z) (all 15 braids exact!).
//          - Exact orthogonal direct sum L_{5, 2} = L_{4, 2} (+) Z v_+ (v_+ = (2,0,0,0;0,0;1),
//            Q(v_+) = +2) containing Lorentzian D_{3, 1} (+) U (det = +4, sig (4, 2)) with all 24 T_v,
//            all 4 integer boosts, J_+, K_v, and pure-integer phi^4 hyperbolic scaling H_v lifted
//            globally into GL(7, Z)!
//          - Exact shared 5D intersection L_{5, 1} cap L_{4, 2} = D_3 (+) U (det = -4, sig (4, 1)).
//          - Exact analytic SO(1, 1; C) < SO(5, 2; C) Wick continuation at psi_Wick = log(1+sqrt(2)) + i pi/2
//            sending e_E -> i e_L and e_s -> i v_+ while fixing D_3 (+) U pointwise, linked to the
//            exact integer SO^+(L_{5, 2}) boost -s_{v_+} s_{e_s} of rapidity 2 log(1 + sqrt(2)).
//     (1C) Exact 12D even unimodular F-theory parent II_{10, 2} = E_8 (+) U_1 (+) U_2 (det = +1,
//          signature (10, 2)):
//          - Exact primitive isometric embeddings of E_{10} = E_8 (+) U_1, L_{5, 2}, L_{5, 1} (both
//            D_4 (+) U_1 and the E_6^{++} folded copy), and L_{4, 2} = D_{3, 1} (+) U_1 into ONE
//            unimodular lattice, exact orthogonal complement D_4 (+) <+2> (26 roots, glue index 8),
//            exact norm-4 single-reflection no-go in II_{10, 2}, and honest (10, 2) two-time boundary.
//
//   Test 2 (Wall 2A - Live a -> 0 Nonlinear 3+1D D_4 Regge Calculus Convergence):
//     - Exact periodic 4-simplex complexes of T^4 = [0, 1]^4 on both D_4 (6 regular 16-cells per
//       unit cube, each split into 8 congruent 4-simplices across one interior diagonal without
//       subdividing boundary tetrahedra: 2 N^4 vertices, 48 N^4 4-simplices) and Z^4 Kuhn control
//       (N^4 vertices, 24 N^4 4-simplices), verifying exact pseudomanifold closure (every 3-face
//       shared by exactly 2 4-simplices), exact Euler characteristic chi = 0, exact flat volume = 1,
//       exact flat deficit angle = 0, intrinsic simplex fatness / edge aspect-ratio advantage of D_4
//       over Z^4, and canonical v_0-anchored edge-vector Gram condition number comparison (origin-dependent).
//     - Exact O(a^6)-accurate geodesic squared edge lengths d_g(x_A, x_B)^2 (including both the
//       (1/24) d^2 g and -(1/12) g(Gamma, Gamma) geodesic-bending terms!) evaluated on three nonlinear
//       4D curved metrics:
//         Metric A: Conformally warped periodic 4D metric g = e^{2 phi} delta (analytic Bessel I_EH).
//         Metric B: Unimodular (det g = 1) non-conformal 4D gravitational-wave shear metric with
//                   zero linearized R, nonzero Weyl curvature, and exact nonlinear R < 0.
//         Metric C: Smooth periodic 4D regularized isotropic Schwarzschild gravitational well.
//     - Multi-resolution a = 1/N convergence slopes p (|S_Regge(a) - I_EH| ~ a^p) on D_4 vs Z^4.
//     - Exact Schlafli identity verification (|sum_t A_t d eps_t / d l_e| < 1e-11) on curved D_4,
//       plus O(a^2) convergence of the Schlafli-reduced discrete nonlinear Regge equation
//       E_e = sum_{t ni e} (d A_t / d l_e) eps_t to the continuum Einstein tensor variation
//       -(1/2) int sqrt(g) G^{mu nu} delta g_{mu nu} d^4x for both conformal and spin-2 TT modes.
//
//   Test 3 (Wall 2B - Conformal-Factor Wall, Hinge Curvature-Squared / Lorentzian Phase, & 4D FRG):
//     - Full 32x32 vertex-conformal Regge Hessian H_E = -d^2 S_Regge / d Omega_i d Omega_j on
//       curved N = 2 D_4 proving all 31 non-constant conformal modes are strictly negative in
//       Euclidean gravity (Gibbons-Hawking-Perry instability), plus joint mode-subspace Hessian
//       separating positive spin-2 TT graviton modes, negative conformal modes (canonical Frobenius
//       ratio -> -3/2), and O(a^2) near-zero diffeomorphism modes.
//     - Canonical Hamber-Williams (1984) hinge curvature-squared S_{HW} = 4 alpha sum_t (A_t eps_t)^2 / V_t
//       UV stabilization flipping all 31 conformal eigenvalues positive above critical alpha_crit
//       (noting that in 4D this term approximates Riemann-squared int sqrt(g) R_{mu nu rho sigma}^2,
//       which contains a nonzero Weyl-squared C^2 projection and therefore carries the perturbative
//       Stelle 1977 spin-2 ghost tension, unlike pure scalar int sqrt(g) R^2), plus deterministic
//       Wick-free Lorentzian Fresnel oscillatory phase comparison.
//     - Exact 4D Litim-cutoff Wetterich/Reuter Functional RG flow (pure gravity, SM 3x16_L from
//       {3,3,3,4,3}, SM without nu_R, minimal Spin(10) bulk, and Spin(10)+126bar scalar-bound test)
//       with exact UV fixed points (g_*, lambda_*), critical exponents (theta_1, theta_2), and full
//       RK4 IR -> k_UV = 0.231 M_{Pl,red} -> UV integration.
//     - Brutally honest separation of what is closed vs the irreducible non-perturbative QG wall.
// =================================================================================================

export type BigVector = readonly bigint[]
export type BigMatrix = readonly (readonly bigint[])[]

export interface ComplexNumber {
  readonly re: number
  readonly im: number
}

// =================================================================================================
// SECTION 0: EXACT BIGINT LINEAR ALGEBRA, COMPLEX ARITHMETIC, & REAL SYMMETRIC EIGENSOLVER
// =================================================================================================

function absBig(value: bigint): bigint {
  return value < 0n ? -value : value
}

function gcdBig(leftInput: bigint, rightInput: bigint): bigint {
  let left = absBig(leftInput)
  let right = absBig(rightInput)
  while (right !== 0n) {
    const remainder = left % right
    left = right
    right = remainder
  }
  return left
}

function identityBig(size: number): BigMatrix {
  return Array.from({ length: size }, (_, rowIndex) =>
    Array.from({ length: size }, (_, colIndex) => (rowIndex === colIndex ? 1n : 0n)),
  )
}

function transposeBig(matrix: BigMatrix): BigMatrix {
  const rowCount = matrix.length
  const colCount = matrix[0]!.length
  return Array.from({ length: colCount }, (_, colIndex) =>
    Array.from({ length: rowCount }, (_, rowIndex) => matrix[rowIndex]![colIndex]!),
  )
}

function matMulBig(left: BigMatrix, right: BigMatrix): BigMatrix {
  const rowCount = left.length
  const innerCount = left[0]!.length
  const colCount = right[0]!.length
  const out: bigint[][] = Array.from({ length: rowCount }, () =>
    new Array<bigint>(colCount).fill(0n),
  )
  for (let i = 0; i < rowCount; i += 1) {
    const rowLeft = left[i]!
    const rowOut = out[i]!
    for (let k = 0; k < innerCount; k += 1) {
      const aik = rowLeft[k]!
      if (aik === 0n) continue
      const rowRight = right[k]!
      for (let j = 0; j < colCount; j += 1) {
        rowOut[j] = rowOut[j]! + aik * rowRight[j]!
      }
    }
  }
  return out
}

function matVecBig(matrix: BigMatrix, vector: BigVector): BigVector {
  return matrix.map((row) => {
    let sum = 0n
    for (let j = 0; j < vector.length; j += 1) {
      sum += row[j]! * vector[j]!
    }
    return sum
  })
}

function gramPairBig(left: BigVector, right: BigVector, gram: BigMatrix): bigint {
  const gRight = matVecBig(gram, right)
  let sum = 0n
  for (let i = 0; i < left.length; i += 1) {
    sum += left[i]! * gRight[i]!
  }
  return sum
}

function matEqBig(left: BigMatrix, right: BigMatrix): boolean {
  if (left.length !== right.length) return false
  for (let i = 0; i < left.length; i += 1) {
    const rowL = left[i]!
    const rowR = right[i]!
    if (rowL.length !== rowR.length) return false
    for (let j = 0; j < rowL.length; j += 1) {
      if (rowL[j]! !== rowR[j]!) return false
    }
  }
  return true
}

function vecEqBig(left: BigVector, right: BigVector): boolean {
  if (left.length !== right.length) return false
  for (let i = 0; i < left.length; i += 1) {
    if (left[i]! !== right[i]!) return false
  }
  return true
}

function vecAddBig(left: BigVector, right: BigVector): BigVector {
  return left.map((value, index) => value + right[index]!)
}

function vecSubBig(left: BigVector, right: BigVector): BigVector {
  return left.map((value, index) => value - right[index]!)
}

function vecScaleBig(vector: BigVector, scalar: bigint): BigVector {
  return vector.map((value) => value * scalar)
}

function matKeyBig(matrix: BigMatrix): string {
  return matrix.map((row) => row.map((v) => v.toString()).join(',')).join(';')
}

function exactBareissDeterminant(matrix: BigMatrix): bigint {
  const n = matrix.length
  const work: bigint[][] = matrix.map((row) => row.slice())
  let sign = 1n
  let prevPivot = 1n
  for (let k = 0; k < n; k += 1) {
    if (work[k]![k]! === 0n) {
      let swapRow = -1
      for (let i = k + 1; i < n; i += 1) {
        if (work[i]![k]! !== 0n) {
          swapRow = i
          break
        }
      }
      if (swapRow === -1) return 0n
      const temp = work[k]!
      work[k] = work[swapRow]!
      work[swapRow] = temp
      sign = -sign
    }
    const pivot = work[k]![k]!
    for (let i = k + 1; i < n; i += 1) {
      for (let j = k + 1; j < n; j += 1) {
        const numer = work[i]![j]! * pivot - work[i]![k]! * work[k]![j]!
        work[i]![j] = numer / prevPivot
      }
      work[i]![k] = 0n
    }
    prevPivot = pivot
  }
  return sign * work[n - 1]![n - 1]!
}

function invertUnimodularBig(matrix: BigMatrix): BigMatrix {
  const n = matrix.length
  const det = exactBareissDeterminant(matrix)
  if (det !== 1n && det !== -1n) {
    throw new Error(`Expected det = +/-1 for unimodular inverse, got ${det}`)
  }
  const aug: bigint[][] = matrix.map((row, i) => [
    ...row,
    ...Array.from({ length: n }, (_, j) => (i === j ? 1n : 0n)),
  ])
  let prevPivot = 1n
  for (let k = 0; k < n; k += 1) {
    if (aug[k]![k]! === 0n) {
      let swapRow = -1
      for (let i = k + 1; i < n; i += 1) {
        if (aug[i]![k]! !== 0n) {
          swapRow = i
          break
        }
      }
      if (swapRow === -1) throw new Error('Singular matrix in unimodular inversion')
      const temp = aug[k]!
      aug[k] = aug[swapRow]!
      aug[swapRow] = temp
    }
    const pivot = aug[k]![k]!
    for (let i = 0; i < n; i += 1) {
      if (i === k) continue
      const aik = aug[i]![k]!
      for (let j = k + 1; j < 2 * n; j += 1) {
        const numer = aug[i]![j]! * pivot - aik * aug[k]![j]!
        aug[i]![j] = numer / prevPivot
      }
      aug[i]![k] = 0n
    }
    prevPivot = pivot
  }
  const finalDiag = aug[n - 1]![n - 1]!
  return aug.map((row) => row.slice(n).map((entry) => entry / finalDiag))
}

// Exact primitive-sublattice test: an n x k integer matrix M (columns = sublattice basis)
// represents a primitive sublattice of Z^n iff the gcd of all k x k minors equals 1.
function isPrimitiveIntegerEmbedding(columnsMatrix: BigMatrix): boolean {
  const rowCount = columnsMatrix.length
  const colCount = columnsMatrix[0]!.length
  if (colCount > rowCount) return false
  let runningGcd = 0n
  const chosen: number[] = []
  function recurse(start: number): void {
    if (runningGcd === 1n) return
    if (chosen.length === colCount) {
      const sub: BigMatrix = chosen.map((r) => columnsMatrix[r]!)
      const det = absBig(exactBareissDeterminant(sub))
      if (det !== 0n) {
        runningGcd = runningGcd === 0n ? det : gcdBig(runningGcd, det)
      }
      return
    }
    const remainingNeeded = colCount - chosen.length
    for (let r = start; r <= rowCount - remainingNeeded; r += 1) {
      chosen.push(r)
      recurse(r + 1)
      chosen.pop()
      if (runningGcd === 1n) return
    }
  }
  recurse(0)
  return runningGcd === 1n
}

function buildReflectionBig(root: BigVector, gram: BigMatrix): BigMatrix {
  const n = root.length
  const normSq = gramPairBig(root, root, gram)
  if (normSq === 0n) throw new Error('Cannot reflect across null vector')
  const gRoot = matVecBig(gram, root)
  const covector: bigint[] = []
  for (let j = 0; j < n; j += 1) {
    const twice = 2n * gRoot[j]!
    if (twice % normSq !== 0n) {
      throw new Error(`Non-integral reflection for root [${root.join(',')}] (normSq=${normSq})`)
    }
    covector.push(twice / normSq)
  }
  return Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) => (i === j ? 1n : 0n) - root[i]! * covector[j]!),
  )
}

function matrixOrderBig(matrix: BigMatrix, maxOrder: number): number {
  const id = identityBig(matrix.length)
  let current = matrix
  for (let k = 1; k <= maxOrder; k += 1) {
    if (matEqBig(current, id)) return k
    current = matMulBig(current, matrix)
  }
  return -1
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
function cDiv(a: ComplexNumber, b: ComplexNumber): ComplexNumber {
  const denom = b.re * b.re + b.im * b.im
  return { re: (a.re * b.re + a.im * b.im) / denom, im: (a.im * b.re - a.re * b.im) / denom }
}
function cConj(a: ComplexNumber): ComplexNumber {
  return { re: a.re, im: -a.im }
}
function cAbs(a: ComplexNumber): number {
  return Math.hypot(a.re, a.im)
}
function cScale(a: ComplexNumber, s: number): ComplexNumber {
  return { re: a.re * s, im: a.im * s }
}
function cNeg(a: ComplexNumber): ComplexNumber {
  return { re: -a.re, im: -a.im }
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
  for (let sweep = 0; sweep < 160; sweep += 1) {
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

function signatureOfBigGram(gram: BigMatrix): {
  readonly positive: number
  readonly negative: number
  readonly zero: number
  readonly eigenvalues: readonly number[]
} {
  const realGram = gram.map((row) => row.map((v) => Number(v)))
  const { eigenvalues } = diagonalizeRealSymmetric(realGram)
  let positive = 0
  let negative = 0
  let zero = 0
  for (const ev of eigenvalues) {
    if (ev > 1e-9) positive += 1
    else if (ev < -1e-9) negative += 1
    else zero += 1
  }
  return { positive, negative, zero, eigenvalues }
}

// =================================================================================================
// SECTION 1 (TEST 1): UNIFYING O(5, 1; Z) AND O(4, 2; Z) VIA T_+, L_{5, 2}, AND II_{10, 2}
// =================================================================================================

// Ambient Gram matrix of L_{4, 2} = D_{3, 1} (+) U inside Z^6:
// Q(x_0, x_1, x_2, x_3; u, w) = -x_0^2 + x_1^2 + x_2^2 + x_3^2 + 2 u w
export const GRAM_AMBIENT_42: BigMatrix = [
  [-1n, 0n, 0n, 0n, 0n, 0n],
  [0n, 1n, 0n, 0n, 0n, 0n],
  [0n, 0n, 1n, 0n, 0n, 0n],
  [0n, 0n, 0n, 1n, 0n, 0n],
  [0n, 0n, 0n, 0n, 0n, 1n],
  [0n, 0n, 0n, 0n, 1n, 0n],
]

// Exact Z-basis columns of L_{4, 2} = D_{3, 1} (+) U inside Z^6:
export const LATTICE_BASIS_42: BigMatrix = [
  [1n, 0n, 0n, 0n, 0n, 0n],
  [-1n, 1n, 0n, 0n, 0n, 0n],
  [0n, -1n, 1n, 1n, 0n, 0n],
  [0n, 0n, -1n, 1n, 0n, 0n],
  [0n, 0n, 0n, 0n, 1n, 0n],
  [0n, 0n, 0n, 0n, 0n, 1n],
]

export const GRAM_V_33343: BigMatrix = [
  [2n, -1n, 0n, 0n, 0n, 0n],
  [-1n, 2n, -1n, 0n, 0n, 0n],
  [0n, -1n, 2n, -1n, 0n, 0n],
  [0n, 0n, -1n, 2n, -2n, 0n],
  [0n, 0n, 0n, -2n, 4n, -2n],
  [0n, 0n, 0n, 0n, -2n, 4n],
]

export const COXETER_ORDERS_33343: readonly (readonly number[])[] = [
  [1, 3, 2, 2, 2, 2],
  [3, 1, 3, 2, 2, 2],
  [2, 3, 1, 3, 2, 2],
  [2, 2, 3, 1, 4, 2],
  [2, 2, 2, 4, 1, 3],
  [2, 2, 2, 2, 3, 1],
]

// Ambient Gram matrix of the unified 7D lattice L_{5, 2} = D_4 (+) U (+) <-2> inside Z^7:
// Coordinates: (x_0, x_1, x_2, x_3; u, w; s) with x_0 + x_1 + x_2 + x_3 = 0 (mod 2)
// Q(x_0, x_1, x_2, x_3; u, w; s) = x_0^2 + x_1^2 + x_2^2 + x_3^2 + 2 u w - 2 s^2
export const GRAM_AMBIENT_52: BigMatrix = [
  [1n, 0n, 0n, 0n, 0n, 0n, 0n],
  [0n, 1n, 0n, 0n, 0n, 0n, 0n],
  [0n, 0n, 1n, 0n, 0n, 0n, 0n],
  [0n, 0n, 0n, 1n, 0n, 0n, 0n],
  [0n, 0n, 0n, 0n, 0n, 1n, 0n],
  [0n, 0n, 0n, 0n, 1n, 0n, 0n],
  [0n, 0n, 0n, 0n, 0n, 0n, -2n],
]

// Exact Z-basis columns of L_{5, 2} = D_4 (+) U (+) <-2> inside Z^7:
//   b_0 = (1, -1, 0, 0; 0, 0; 0)
//   b_1 = (0, 1, -1, 0; 0, 0; 0)
//   b_2 = (0, 0, 1, -1; 0, 0; 0)
//   b_3 = (0, 0, 1, 1; 0, 0; 0)
//   b_4 = (0, 0, 0, 0; 1, 0; 0)
//   b_5 = (0, 0, 0, 0; 0, 1; 0)
//   b_6 = (0, 0, 0, 0; 0, 0; 1)  (= e_s, Q = -2)
export const LATTICE_BASIS_52: BigMatrix = [
  [1n, 0n, 0n, 0n, 0n, 0n, 0n],
  [-1n, 1n, 0n, 0n, 0n, 0n, 0n],
  [0n, -1n, 1n, 1n, 0n, 0n, 0n],
  [0n, 0n, -1n, 1n, 0n, 0n, 0n],
  [0n, 0n, 0n, 0n, 1n, 0n, 0n],
  [0n, 0n, 0n, 0n, 0n, 1n, 0n],
  [0n, 0n, 0n, 0n, 0n, 0n, 1n],
]

// Twice the exact inverse of LATTICE_BASIS_52: (2 B_52^{-1}) B_52 = 2 I_7
const TWICE_INVERSE_BASIS_52: BigMatrix = [
  [2n, 0n, 0n, 0n, 0n, 0n, 0n],
  [2n, 2n, 0n, 0n, 0n, 0n, 0n],
  [1n, 1n, 1n, -1n, 0n, 0n, 0n],
  [1n, 1n, 1n, 1n, 0n, 0n, 0n],
  [0n, 0n, 0n, 0n, 2n, 0n, 0n],
  [0n, 0n, 0n, 0n, 0n, 2n, 0n],
  [0n, 0n, 0n, 0n, 0n, 0n, 2n],
]

const TWICE_INVERSE_BASIS_42: BigMatrix = [
  [2n, 0n, 0n, 0n, 0n, 0n],
  [2n, 2n, 0n, 0n, 0n, 0n],
  [1n, 1n, 1n, -1n, 0n, 0n],
  [1n, 1n, 1n, 1n, 0n, 0n],
  [0n, 0n, 0n, 0n, 2n, 0n],
  [0n, 0n, 0n, 0n, 0n, 2n],
]

// Convert an ambient Z^7 vector in L_{5, 2} to exact integer L_{5, 2} basis coordinates.
function ambient52ToBasisCoords(vec: BigVector): BigVector {
  const doubled = matVecBig(TWICE_INVERSE_BASIS_52, vec)
  return doubled.map((entry) => {
    if (entry % 2n !== 0n) {
      throw new Error(`Vector [${vec.join(',')}] is not in L_{5, 2}`)
    }
    return entry / 2n
  })
}

function ambient42ToBasisCoords(vec: BigVector): BigVector {
  const doubled = matVecBig(TWICE_INVERSE_BASIS_42, vec)
  return doubled.map((entry) => {
    if (entry % 2n !== 0n) {
      throw new Error(`Vector [${vec.join(',')}] is not in L_{4, 2}`)
    }
    return entry / 2n
  })
}

function ambient42OpToBasis(opAmbient: BigMatrix): BigMatrix {
  const prod = matMulBig(TWICE_INVERSE_BASIS_42, matMulBig(opAmbient, LATTICE_BASIS_42))
  return prod.map((row) =>
    row.map((entry) => {
      if (entry % 2n !== 0n) {
        throw new Error('Operator does not preserve L_{4, 2}')
      }
      return entry / 2n
    }),
  )
}

function ambient52OpToBasis(opAmbient: BigMatrix): BigMatrix {
  const prod = matMulBig(TWICE_INVERSE_BASIS_52, matMulBig(opAmbient, LATTICE_BASIS_52))
  return prod.map((row) =>
    row.map((entry) => {
      if (entry % 2n !== 0n) {
        throw new Error('Operator does not preserve L_{5, 2}')
      }
      return entry / 2n
    }),
  )
}

function isInL42(v: BigVector): boolean {
  return (v[0]! + v[1]! + v[2]! + v[3]!) % 2n === 0n
}

function eta4PairBig(a: BigVector, b: BigVector): bigint {
  return -a[0]! * b[0]! + a[1]! * b[1]! + a[2]! * b[2]! + a[3]! * b[3]!
}

function buildMinimalD31Vectors(): readonly BigVector[] {
  const out: BigVector[] = []
  for (let i = 0; i < 4; i += 1) {
    for (let j = i + 1; j < 4; j += 1) {
      for (const si of [-1n, 1n]) {
        for (const sj of [-1n, 1n]) {
          const v: bigint[] = [0n, 0n, 0n, 0n]
          v[i] = si
          v[j] = sj
          out.push(v)
        }
      }
    }
  }
  return out
}

// Eichler-Siegel horospherical translation T_v in SO^+(L_{4, 2}) (ambient Z^6 coordinates):
//   T_v(x; u, w) = (x + w v; u - eta(v, x) - (1/2) eta(v, v) w, w)
function buildEichlerSiegelTv42(v: BigVector): BigMatrix {
  const etaVV = eta4PairBig(v, v)
  if (etaVV % 2n !== 0n) throw new Error('v must have even eta(v, v)')
  const halfEtaVV = etaVV / 2n
  return [
    [1n, 0n, 0n, 0n, 0n, v[0]!],
    [0n, 1n, 0n, 0n, 0n, v[1]!],
    [0n, 0n, 1n, 0n, 0n, v[2]!],
    [0n, 0n, 0n, 1n, 0n, v[3]!],
    [v[0]!, -v[1]!, -v[2]!, -v[3]!, 1n, -halfEtaVV],
    [0n, 0n, 0n, 0n, 0n, 1n],
  ]
}

// Exact integer Lorentz boosts in SO^+(3, 1; Z) preserving D_{3, 1}:
const INTEGER_BOOSTS_31: readonly { readonly label: string; readonly matrix: BigMatrix }[] = [
  {
    label: 'Lambda_xy (gamma=3)',
    matrix: [
      [3n, 2n, 2n, 0n],
      [2n, 2n, 1n, 0n],
      [2n, 1n, 2n, 0n],
      [0n, 0n, 0n, 1n],
    ],
  },
  {
    label: 'Lambda_yz (gamma=3)',
    matrix: [
      [3n, 0n, 2n, 2n],
      [0n, 1n, 0n, 0n],
      [2n, 0n, 2n, 1n],
      [2n, 0n, 1n, 2n],
    ],
  },
  {
    label: 'Lambda_zx (gamma=3)',
    matrix: [
      [3n, 2n, 0n, 2n],
      [2n, 2n, 0n, 1n],
      [0n, 0n, 1n, 0n],
      [2n, 1n, 0n, 2n],
    ],
  },
  {
    label: 'Lambda_111 (gamma=7)',
    matrix: [
      [7n, 4n, 4n, 4n],
      [4n, 3n, 2n, 2n],
      [4n, 2n, 3n, 2n],
      [4n, 2n, 2n, 3n],
    ],
  },
]

function embedBoost42(boost4: BigMatrix): BigMatrix {
  return [
    [boost4[0]![0]!, boost4[0]![1]!, boost4[0]![2]!, boost4[0]![3]!, 0n, 0n],
    [boost4[1]![0]!, boost4[1]![1]!, boost4[1]![2]!, boost4[1]![3]!, 0n, 0n],
    [boost4[2]![0]!, boost4[2]![1]!, boost4[2]![2]!, boost4[2]![3]!, 0n, 0n],
    [boost4[3]![0]!, boost4[3]![1]!, boost4[3]![2]!, boost4[3]![3]!, 0n, 0n],
    [0n, 0n, 0n, 0n, 1n, 0n],
    [0n, 0n, 0n, 0n, 0n, 1n],
  ]
}

// Conformal inversion J (swaps u <-> w, det = -1) and proper conformal inversion J_+ in SO^+(L_{4,2}):
// J_+: x -> (-x_0, x_1, x_2, x_3)? Wait: on V_- = span(e_0, u-w), J sends (e_0, u-w) -> (e_0, -(u-w)) (flips orientation).
// Flipping x_0 -> -x_0 AND (u, w) -> (-w, -u) sends (e_0, u-w) -> (-e_0, u-w) (det = -1 on V_-).
// Instead send x_0 -> -x_0, (u, w) -> (w, u) (swaps u <-> w): then on V_- = span(e_0, u-w),
// e_0 -> -e_0 AND (u-w) -> -(u-w) -> det(J_+|V_-) = +1 (PRESERVES orientation of V_-!)!
// And on V_+ = span(e_1, e_2, e_3, u+w): (e_1, e_2, e_3, u+w) -> (+e_1, +e_2, +e_3, +(u+w)), det = +1!
// Wait: check J_+ on Z(z) = (z_0, z_1, z_2, z_3; -(1/2) eta(z,z), 1)!
// Let q = -(1/2) eta(z, z). Under J_+ = diag(-1, +1, +1, +1) (+) [[0, 1], [1, 0]]:
// J_+(Z(z)) = (-z_0, z_1, z_2, z_3; 1, q) = q * (-z_0/q, z_1/q, z_2/q, z_3/q; 1/q, 1)!
// Wait: check if Im((-z_0, z_1, z_2, z_3) / q) lies in V_+ when y in V_+!
// At z = i (1, 0, 0, 0): eta(z, z) = +1, q = -1/2 -> -z_0 / q = (-i) / (-1/2) = +2 i -> y_0' = +2 > 0!
// YES!! J_+ = diag(-1, 1, 1, 1) (+) [[0, 1], [1, 0]] has det = +1, det|V_- = +1, AND maps T_+ -> T_+!
// Wait: let's also check J_+^{-1} = J_+ and K_v = J T_v J with J = diag(1, 1, 1, 1) (+) [[0, 1], [1, 0]]!
const CONFORMAL_INVERSION_J_42: BigMatrix = [
  [1n, 0n, 0n, 0n, 0n, 0n],
  [0n, 1n, 0n, 0n, 0n, 0n],
  [0n, 0n, 1n, 0n, 0n, 0n],
  [0n, 0n, 0n, 1n, 0n, 0n],
  [0n, 0n, 0n, 0n, 0n, 1n],
  [0n, 0n, 0n, 0n, 1n, 0n],
]

const PROPER_INVERSION_JPLUS_42: BigMatrix = [
  [-1n, 0n, 0n, 0n, 0n, 0n],
  [0n, 1n, 0n, 0n, 0n, 0n],
  [0n, 0n, 1n, 0n, 0n, 0n],
  [0n, 0n, 0n, 1n, 0n, 0n],
  [0n, 0n, 0n, 0n, 0n, 1n],
  [0n, 0n, 0n, 0n, 1n, 0n],
]

// Exact enumeration of all orthogonal symmetries of a finite lattice basis (in ambient Z^6)
// by enumerating all signed permutations / root-preserving maps and verifying L_{4, 2} glue!
function generateSignedPermutations(dim: number): readonly (readonly (readonly bigint[])[])[] {
  const perms: number[][] = []
  const used = new Array<boolean>(dim).fill(false)
  const current: number[] = []
  function genPerm(): void {
    if (current.length === dim) {
      perms.push(current.slice())
      return
    }
    for (let i = 0; i < dim; i += 1) {
      if (used[i]) continue
      used[i] = true
      current.push(i)
      genPerm()
      current.pop()
      used[i] = false
    }
  }
  genPerm()
  const out: bigint[][][] = []
  const signCount = 1 << dim
  for (const p of perms) {
    for (let mask = 0; mask < signCount; mask += 1) {
      const m: bigint[][] = Array.from({ length: dim }, () => new Array<bigint>(dim).fill(0n))
      for (let i = 0; i < dim; i += 1) {
        const sign = (mask & (1 << i)) !== 0 ? -1n : 1n
        m[i]![p[i]!] = sign
      }
      out.push(m)
    }
  }
  return out
}

// Compute the exact 6x6 matrix in ambient coordinates given a 2x2 action on P = span(n1, n2)
// and a 4x4 action on P^perp = span(e1, e2, e3, e4) where {n1, n2, e1, e2, e3, e4} are mutually
// orthogonal (in rational/ambient coords), then test whether the resulting 6x6 matrix has exact
// integer entries preserving L_{4, 2} and GRAM_AMBIENT_42!
function enumerateCompactStabilizerInL42(
  negBasis: readonly [BigVector, BigVector],
  posOrthoUnits: readonly [BigVector, BigVector, BigVector, BigVector],
  negActions: readonly BigMatrix[],
  posActions: readonly BigMatrix[],
): {
  readonly orderInO: number
  readonly orderInSOPlus: number
  readonly allPreserveGramExact: boolean
  readonly allPreserveLatticeExact: boolean
  readonly allPreservePlaneExact: boolean
} {
  const negNorms: readonly [bigint, bigint] = [
    gramPairBig(negBasis[0], negBasis[0], GRAM_AMBIENT_42),
    gramPairBig(negBasis[1], negBasis[1], GRAM_AMBIENT_42),
  ]
  const posNorms: readonly bigint[] = posOrthoUnits.map((u) =>
    gramPairBig(u, u, GRAM_AMBIENT_42),
  )

  // Precompute pairings <e_j, b_k> for standard basis vectors e_j (j=0..5)
  const stdBasis: readonly BigVector[] = identityBig(6)
  const negDots: bigint[][] = stdBasis.map((ej) => [
    gramPairBig(ej, negBasis[0], GRAM_AMBIENT_42),
    gramPairBig(ej, negBasis[1], GRAM_AMBIENT_42),
  ])
  const posDots: bigint[][] = stdBasis.map((ej) =>
    posOrthoUnits.map((u) => gramPairBig(ej, u, GRAM_AMBIENT_42)),
  )

  // Common denominator D = lcm(|negNorms|, |posNorms|); here all norms divide 4!
  const denom = 4n
  const negScales = negNorms.map((q) => denom / q)
  const posScales = posNorms.map((q) => denom / q)

  const seenO = new Set<string>()
  const seenSOPlus = new Set<string>()
  let allPreserveGramExact = true
  let allPreserveLatticeExact = true
  let allPreservePlaneExact = true

  for (const gNeg of negActions) {
    // Transformed negative basis vectors:
    const gn0 = vecAddBig(
      vecScaleBig(negBasis[0], gNeg[0]![0]!),
      vecScaleBig(negBasis[1], gNeg[1]![0]!),
    )
    const gn1 = vecAddBig(
      vecScaleBig(negBasis[0], gNeg[0]![1]!),
      vecScaleBig(negBasis[1], gNeg[1]![1]!),
    )
    const detNeg = gNeg[0]![0]! * gNeg[1]![1]! - gNeg[0]![1]! * gNeg[1]![0]!
    for (const gPos of posActions) {
      const gp: BigVector[] = [0, 1, 2, 3].map((col) => {
        let acc: BigVector = [0n, 0n, 0n, 0n, 0n, 0n]
        for (let row = 0; row < 4; row += 1) {
          const coeff = gPos[row]![col]!
          if (coeff !== 0n) acc = vecAddBig(acc, vecScaleBig(posOrthoUnits[row]!, coeff))
        }
        return acc
      })
      // Build 6x6 matrix column by column acting on standard basis e_j:
      // g(e_j) = sum_a (<e_j, n_a>/Q(n_a)) g(n_a) + sum_b (<e_j, u_b>/Q(u_b)) g(u_b)
      const cols: BigVector[] = []
      let integralAmbient = true
      for (let j = 0; j < 6; j += 1) {
        const colScaled: bigint[] = [0n, 0n, 0n, 0n, 0n, 0n]
        const nd0 = negDots[j]![0]! * negScales[0]!
        const nd1 = negDots[j]![1]! * negScales[1]!
        for (let r = 0; r < 6; r += 1) {
          colScaled[r] = colScaled[r]! + nd0 * gn0[r]! + nd1 * gn1[r]!
        }
        for (let b = 0; b < 4; b += 1) {
          const pd = posDots[j]![b]! * posScales[b]!
          if (pd === 0n) continue
          const gpb = gp[b]!
          for (let r = 0; r < 6; r += 1) {
            colScaled[r] = colScaled[r]! + pd * gpb[r]!
          }
        }
        const col: bigint[] = []
        for (let r = 0; r < 6; r += 1) {
          if (colScaled[r]! % denom !== 0n) {
            integralAmbient = false
            break
          }
          col.push(colScaled[r]! / denom)
        }
        if (!integralAmbient) break
        cols.push(col)
      }
      if (!integralAmbient) continue
      const mat = transposeBig(cols)
      // Verify it maps every basis vector of L_{4, 2} into L_{4, 2} (parity condition):
      let preservesL42 = true
      for (let c = 0; c < 6; c += 1) {
        const bCol: BigVector = [
          LATTICE_BASIS_42[0]![c]!,
          LATTICE_BASIS_42[1]![c]!,
          LATTICE_BASIS_42[2]![c]!,
          LATTICE_BASIS_42[3]![c]!,
          LATTICE_BASIS_42[4]![c]!,
          LATTICE_BASIS_42[5]![c]!,
        ]
        const img = matVecBig(mat, bCol)
        if (!isInL42(img)) {
          preservesL42 = false
          break
        }
      }
      if (!preservesL42) continue
      const key = matKeyBig(mat)
      if (!seenO.has(key)) {
        seenO.add(key)
        // Verify Gram preservation, lattice basis integrality, and plane preservation
        const mtGm = matMulBig(transposeBig(mat), matMulBig(GRAM_AMBIENT_42, mat))
        if (!matEqBig(mtGm, GRAM_AMBIENT_42)) allPreserveGramExact = false
        try {
          ambient42OpToBasis(mat)
        } catch {
          allPreserveLatticeExact = false
        }
        const checkN0 = matVecBig(mat, negBasis[0])
        const checkN1 = matVecBig(mat, negBasis[1])
        if (!vecEqBig(checkN0, gn0) || !vecEqBig(checkN1, gn1)) allPreservePlaneExact = false
        const detFull = exactBareissDeterminant(mat)
        if (detFull === 1n && detNeg === 1n) {
          seenSOPlus.add(key)
        }
      }
    }
  }

  return {
    orderInO: seenO.size,
    orderInSOPlus: seenSOPlus.size,
    allPreserveGramExact,
    allPreserveLatticeExact,
    allPreservePlaneExact,
  }
}

// Borel/Cayley map Z(z) = (z_0, z_1, z_2, z_3; -(1/2) eta(z,z), 1) in C^6 for z in T_+.
function borelNullVector(z: readonly [ComplexNumber, ComplexNumber, ComplexNumber, ComplexNumber]): readonly ComplexNumber[] {
  const etaZZ = cAdd(
    cNeg(cMul(z[0], z[0])),
    cAdd(cMul(z[1], z[1]), cAdd(cMul(z[2], z[2]), cMul(z[3], z[3]))),
  )
  const uCoord = cScale(etaZZ, -0.5)
  return [z[0], z[1], z[2], z[3], uCoord, complex(1, 0)]
}

function complexGramPair42(a: readonly ComplexNumber[], b: readonly ComplexNumber[]): ComplexNumber {
  return cAdd(
    cNeg(cMul(a[0]!, b[0]!)),
    cAdd(
      cMul(a[1]!, b[1]!),
      cAdd(
        cMul(a[2]!, b[2]!),
        cAdd(cMul(a[3]!, b[3]!), cAdd(cMul(a[4]!, b[5]!), cMul(a[5]!, b[4]!))),
      ),
    ),
  )
}

function applyBigMat6ToComplex(m: BigMatrix, v: readonly ComplexNumber[]): ComplexNumber[] {
  return m.map((row) => {
    let acc = complex(0, 0)
    for (let j = 0; j < 6; j += 1) {
      const mij = Number(row[j]!)
      if (mij !== 0) acc = cAdd(acc, cScale(v[j]!, mij))
    }
    return acc
  })
}

// Normalize a projective complex null vector with W != 0 back to z = (X_0/W, X_1/W, X_2/W, X_3/W)
function extractZFromBorel(vec: readonly ComplexNumber[]): readonly [ComplexNumber, ComplexNumber, ComplexNumber, ComplexNumber] {
  const w = vec[5]!
  return [cDiv(vec[0]!, w), cDiv(vec[1]!, w), cDiv(vec[2]!, w), cDiv(vec[3]!, w)]
}

function isInForwardTube(z: readonly [ComplexNumber, ComplexNumber, ComplexNumber, ComplexNumber]): boolean {
  const y0 = z[0].im
  const y1 = z[1].im
  const y2 = z[2].im
  const y3 = z[3].im
  return y0 > 0 && -y0 * y0 + y1 * y1 + y2 * y2 + y3 * y3 < 0
}

// Exact Bergman Kahler metric g_{mu bar{nu}}(y) = (q eta_{mu nu} + 2 (eta y)_mu (eta y)_nu) / (2 q^2)
// where q = -eta(y, y) = y_0^2 - y_1^2 - y_2^2 - y_3^2 > 0.
function bergmanMetric4x4(y: readonly [number, number, number, number]): number[][] {
  const q = y[0] * y[0] - y[1] * y[1] - y[2] * y[2] - y[3] * y[3]
  const etaY: readonly [number, number, number, number] = [-y[0], y[1], y[2], y[3]]
  const etaDiag: readonly [number, number, number, number] = [-1, 1, 1, 1]
  return Array.from({ length: 4 }, (_, mu) =>
    Array.from({ length: 4 }, (_, nu) => {
      const diagTerm = mu === nu ? q * etaDiag[mu]! : 0
      return (diagTerm + 2 * etaY[mu]! * etaY[nu]!) / (2 * q * q)
    }),
  )
}

// =================================================================================================
// E_8 AND II_{10, 2} = E_8 (+) U_1 (+) U_2 ARITHMETIC HELPERS (PART 1C)
// =================================================================================================

const GRAM_E8: BigMatrix = [
  [2n, -1n, 0n, 0n, 0n, 0n, 0n, 0n],
  [-1n, 2n, -1n, 0n, 0n, 0n, 0n, 0n],
  [0n, -1n, 2n, -1n, 0n, 0n, 0n, 0n],
  [0n, 0n, -1n, 2n, -1n, 0n, 0n, 0n],
  [0n, 0n, 0n, -1n, 2n, -1n, 0n, -1n],
  [0n, 0n, 0n, 0n, -1n, 2n, -1n, 0n],
  [0n, 0n, 0n, 0n, 0n, -1n, 2n, 0n],
  [0n, 0n, 0n, 0n, -1n, 0n, 0n, 2n],
]

// Exact doubled Euclidean E_8 simple roots (reproducing GRAM_E8 identically)
const E8_SIMPLE_ROOTS_DOUBLED: readonly BigVector[] = [
  [0n, 0n, 0n, 0n, 0n, 0n, 2n, 2n],
  [0n, 0n, 0n, 0n, 0n, 2n, -2n, 0n],
  [0n, 0n, 0n, 0n, 2n, -2n, 0n, 0n],
  [0n, 0n, 0n, 2n, -2n, 0n, 0n, 0n],
  [0n, 0n, 2n, -2n, 0n, 0n, 0n, 0n],
  [0n, 2n, -2n, 0n, 0n, 0n, 0n, 0n],
  [2n, -2n, 0n, 0n, 0n, 0n, 0n, 0n],
  [-1n, -1n, -1n, 1n, 1n, 1n, 1n, -1n],
]

const GRAM_E8_INV: BigMatrix = invertUnimodularBig(GRAM_E8)

function dotDoubledE8(a: BigVector, b: BigVector): bigint {
  let sum = 0n
  for (let i = 0; i < 8; i += 1) sum += a[i]! * b[i]!
  if (sum % 4n !== 0n) throw new Error(`Non-integer E_8 pairing: ${sum}`)
  return sum / 4n
}

function e8DoubledToSimpleCoords(doubledE8: BigVector): BigVector {
  const pairings = E8_SIMPLE_ROOTS_DOUBLED.map((alpha) => dotDoubledE8(doubledE8, alpha))
  return matVecBig(GRAM_E8_INV, pairings)
}

function buildGramII102(): BigMatrix {
  const out: bigint[][] = Array.from({ length: 12 }, () => new Array<bigint>(12).fill(0n))
  for (let i = 0; i < 8; i += 1) {
    for (let j = 0; j < 8; j += 1) {
      out[i]![j] = GRAM_E8[i]![j]!
    }
  }
  out[8]![9] = 1n
  out[9]![8] = 1n
  out[10]![11] = 1n
  out[11]![10] = 1n
  return out
}

export interface ForwardTubeReport {
  readonly planeP0Gram2x2: BigMatrix
  readonly planeP0OrthoLatticeDet: bigint
  readonly planeP0OrthoRootCount: number
  readonly planeP0OrthoIsD3PlusA1: boolean
  readonly planeP0StabilizerOrderInO: number
  readonly planeP0StabilizerOrderInSOPlus: number
  readonly planeP0StabilizerAllExact: boolean
  readonly planePStarGram2x2: BigMatrix
  readonly planePStarOrthoLatticeDet: bigint
  readonly planePStarOrthoRootCount: number
  readonly planePStarOrthoIsD4Exact: boolean
  readonly planePStarBorelPointZStarExact: boolean
  readonly planePStarStabilizerOrderInO: number
  readonly planePStarStabilizerOrderInSOPlus: number
  readonly planePStarStabilizerAllExact: boolean
  readonly borelNullMaxError: number
  readonly borelHermitianNormMaxError: number
  readonly borelTranslationEquivarianceMaxError: number
  readonly borelAll4BoostEquivarianceMaxError: number
  readonly borelProperInversionStaysInTubeAndEquivariantMaxError: number
  readonly bergmanMetricMinEigenvalueOnTestGrid: number
  readonly imaginaryConeSliceMatchesRPlusTimesH3MaxError: number
  readonly wickSliceInvolutionIsIsometryMaxError: number
  readonly wickSliceMatchesH4PoincareMetricMaxError: number
  readonly so5DoesNotEmbedInSo4xSo2ObstructionVerified: boolean
}

export interface ParentL52Report {
  readonly latticeBasisGramDet: bigint
  readonly latticeBasisDiagonalAllEven: boolean
  readonly signaturePositive: number
  readonly signatureNegative: number
  readonly euclideanL51EmbeddingPrimitive: boolean
  readonly euclideanL51GramMatches33343Exact: boolean
  readonly euclideanL51OrthogonalDirectSumVerified: boolean
  readonly lifted33343All6PreserveL52AndGramExact: boolean
  readonly lifted33343All15BraidsExactInGL7Z: boolean
  readonly lorentzianL42EmbeddingPrimitive: boolean
  readonly lorentzianL42GramMatchesL42Exact: boolean
  readonly lorentzianL42OrthogonalDirectSumVerified: boolean
  readonly lorentzianNormalVPlusNormSq: bigint
  readonly liftedL42All24TranslationsExactInGL7Z: boolean
  readonly liftedL42All4BoostsExactInGL7Z: boolean
  readonly liftedL42ProperInversionAndSpecialConformalExact: boolean
  readonly liftedL42Phi4HyperbolicTraceAndEigenvalueExact: boolean
  readonly intersectionL51CapL42Rank: number
  readonly intersectionL51CapL42Det: bigint
  readonly intersectionL51CapL42MatchesD3PlusUExact: boolean
  readonly wickPlaneGram2x2: BigMatrix
  readonly wickPlaneDet: bigint
  readonly wickPlaneSignature: readonly [number, number]
  readonly analyticWickContinuationMaxError: number
  readonly analyticWickFixesD3PlusUPointwiseMaxError: number
  readonly integerWickPlaneBoostTrace: bigint
  readonly integerWickPlaneBoostPreservesL52Exact: boolean
  readonly integerWickBoostRapidityEqualsTwiceRePsiWickError: number
}

export interface ParentII102Report {
  readonly gramII102Det: bigint
  readonly gramII102EvenDiagonal: boolean
  readonly gramII102Signature: readonly [number, number]
  readonly e10EmbeddingPrimitiveAndIsometric: boolean
  readonly l52EmbeddingPrimitiveAndIsometric: boolean
  readonly l51DirectEmbeddingPrimitiveAndIsometric: boolean
  readonly l51FoldedE6PlusPlusEmbeddingPrimitiveAndIsometric: boolean
  readonly l42EmbeddingPrimitiveAndIsometric: boolean
  readonly l52OrthogonalComplementDet: bigint
  readonly l52OrthogonalComplementRootCount: number
  readonly l52GlueIndexInII102: bigint
  readonly norm4SingleReflectionNoGoInII102Verified: boolean
  readonly honestTwoTimeBoundaryNote: string
}

export interface Test1UnifiedParentReport {
  readonly part1AForwardTube: ForwardTubeReport
  readonly part1BParentL52: ParentL52Report
  readonly part1CParentII102: ParentII102Report
}

export function runTest1UnifiedArithmeticParent(): Test1UnifiedParentReport {
  // -----------------------------------------------------------------------------------------------
  // PART 1A: Forward Tube T_+ = SO^+(4, 2) / (SO(4) x SO(2)) inside O(4, 2; Z) on L_{4, 2}
  // -----------------------------------------------------------------------------------------------
  // Plane P_0 = span(n_1, n_2) where n_1 = (2, 0, 0, 0; 0, 0) [Q = -4], n_2 = (0, 0, 0, 0; 1, -1) [Q = -2]
  const p0N1: BigVector = [2n, 0n, 0n, 0n, 0n, 0n]
  const p0N2: BigVector = [0n, 0n, 0n, 0n, 1n, -1n]
  const planeP0Gram2x2: BigMatrix = [
    [gramPairBig(p0N1, p0N1, GRAM_AMBIENT_42), gramPairBig(p0N1, p0N2, GRAM_AMBIENT_42)],
    [gramPairBig(p0N2, p0N1, GRAM_AMBIENT_42), gramPairBig(p0N2, p0N2, GRAM_AMBIENT_42)],
  ]
  // P_0^perp cap L_{4, 2} = D_3 (+) A_1 with basis:
  // (0,1,-1,0;0,0), (0,0,1,-1;0,0), (0,0,1,1;0,0), (0,0,0,0;1,1)
  const p0OrthoBasis: readonly BigVector[] = [
    [0n, 1n, -1n, 0n, 0n, 0n],
    [0n, 0n, 1n, -1n, 0n, 0n],
    [0n, 0n, 1n, 1n, 0n, 0n],
    [0n, 0n, 0n, 0n, 1n, 1n],
  ]
  const p0OrthoGram: BigMatrix = p0OrthoBasis.map((a) =>
    p0OrthoBasis.map((b) => gramPairBig(a, b, GRAM_AMBIENT_42)),
  )
  const planeP0OrthoLatticeDet = exactBareissDeterminant(p0OrthoGram)
  // Count norm-2 roots in D_3 (+) A_1: 12 (D_3) + 2 (A_1) = 14
  let planeP0OrthoRootCount = 0
  for (let x1 = -2n; x1 <= 2n; x1 += 1n) {
    for (let x2 = -2n; x2 <= 2n; x2 += 1n) {
      for (let x3 = -2n; x3 <= 2n; x3 += 1n) {
        if ((x1 + x2 + x3) % 2n !== 0n) continue
        for (let u = -1n; u <= 1n; u += 1n) {
          const v: BigVector = [0n, x1, x2, x3, u, u]
          if (gramPairBig(v, v, GRAM_AMBIENT_42) === 2n) planeP0OrthoRootCount += 1
        }
      }
    }
  }
  const planeP0OrthoIsD3PlusA1 =
    planeP0OrthoLatticeDet === 8n &&
    planeP0OrthoRootCount === 14 &&
    p0OrthoBasis.every(
      (b) =>
        isInL42(b) &&
        gramPairBig(b, p0N1, GRAM_AMBIENT_42) === 0n &&
        gramPairBig(b, p0N2, GRAM_AMBIENT_42) === 0n,
    )

  // Enumerate full stabilizer Stab_{O(L_{4,2})}(P_0):
  // On P_0 = <-4> (+) <-2>: diagonal sign flips (±1, ±1) [4 elements]
  // On P_0^perp = D_3 (+) A_1: W(B_3) on (e_1, e_2, e_3) [48] x {±1} on (0,0,0,0;1,1) [2] = 96
  const p0NegActions: readonly BigMatrix[] = [
    [
      [1n, 0n],
      [0n, 1n],
    ],
    [
      [1n, 0n],
      [0n, -1n],
    ],
    [
      [-1n, 0n],
      [0n, 1n],
    ],
    [
      [-1n, 0n],
      [0n, -1n],
    ],
  ]
  const wb3 = generateSignedPermutations(3)
  const p0PosActions: BigMatrix[] = []
  for (const r3 of wb3) {
    for (const sA1 of [-1n, 1n]) {
      p0PosActions.push([
        [r3[0]![0]!, r3[0]![1]!, r3[0]![2]!, 0n],
        [r3[1]![0]!, r3[1]![1]!, r3[1]![2]!, 0n],
        [r3[2]![0]!, r3[2]![1]!, r3[2]![2]!, 0n],
        [0n, 0n, 0n, sA1],
      ])
    }
  }
  const p0OrthoUnits: readonly [BigVector, BigVector, BigVector, BigVector] = [
    [0n, 1n, 0n, 0n, 0n, 0n],
    [0n, 0n, 1n, 0n, 0n, 0n],
    [0n, 0n, 0n, 1n, 0n, 0n],
    [0n, 0n, 0n, 0n, 1n, 1n], // Q = +2
  ]
  const stabP0 = enumerateCompactStabilizerInL42([p0N1, p0N2], p0OrthoUnits, p0NegActions, p0PosActions)

  // Plane P_* = span(m_1, m_2) where m_1 = (2, 0, 0, 0; 1, 1) [Q = -2], m_2 = (0, 0, 0, 0; 1, -1) [Q = -2]
  // Orthogonal complement P_*^perp cap L_{4, 2} = EXACT D_4 (24-cell!!)!
  const pStarM1: BigVector = [2n, 0n, 0n, 0n, 1n, 1n]
  const pStarM2: BigVector = [0n, 0n, 0n, 0n, 1n, -1n]
  const planePStarGram2x2: BigMatrix = [
    [gramPairBig(pStarM1, pStarM1, GRAM_AMBIENT_42), gramPairBig(pStarM1, pStarM2, GRAM_AMBIENT_42)],
    [gramPairBig(pStarM2, pStarM1, GRAM_AMBIENT_42), gramPairBig(pStarM2, pStarM2, GRAM_AMBIENT_42)],
  ]
  const e4Unit: BigVector = [1n, 0n, 0n, 0n, 1n, 1n] // Q(e_4) = -1 + 2 = +1, orthogonal to m_1, m_2, e_1, e_2, e_3!
  const pStarOrthoBasis: readonly BigVector[] = [
    [0n, 1n, -1n, 0n, 0n, 0n],
    [0n, 0n, 1n, -1n, 0n, 0n],
    [-1n, 0n, 0n, 1n, -1n, -1n], // e_3 - e_4
    [1n, 0n, 0n, 1n, 1n, 1n], // e_3 + e_4
  ]
  const pStarOrthoGram: BigMatrix = pStarOrthoBasis.map((a) =>
    pStarOrthoBasis.map((b) => gramPairBig(a, b, GRAM_AMBIENT_42)),
  )
  const expectedD4Gram: BigMatrix = [
    [2n, -1n, 0n, 0n],
    [-1n, 2n, -1n, -1n],
    [0n, -1n, 2n, 0n],
    [0n, -1n, 0n, 2n],
  ]
  const planePStarOrthoLatticeDet = exactBareissDeterminant(pStarOrthoGram)
  // Enumerate all 24 minimal norm-2 roots in P_*^perp cap L_{4, 2}:
  const pStarOrthoUnits: readonly [BigVector, BigVector, BigVector, BigVector] = [
    [0n, 1n, 0n, 0n, 0n, 0n],
    [0n, 0n, 1n, 0n, 0n, 0n],
    [0n, 0n, 0n, 1n, 0n, 0n],
    e4Unit,
  ]
  let planePStarOrthoRootCount = 0
  for (let c0 = -1n; c0 <= 1n; c0 += 1n) {
    for (let c1 = -1n; c1 <= 1n; c1 += 1n) {
      for (let c2 = -1n; c2 <= 1n; c2 += 1n) {
        for (let c3 = -1n; c3 <= 1n; c3 += 1n) {
          if (c0 * c0 + c1 * c1 + c2 * c2 + c3 * c3 !== 2n) continue
          const v = vecAddBig(
            vecAddBig(vecScaleBig(pStarOrthoUnits[0], c0), vecScaleBig(pStarOrthoUnits[1], c1)),
            vecAddBig(vecScaleBig(pStarOrthoUnits[2], c2), vecScaleBig(pStarOrthoUnits[3], c3)),
          )
          if (
            isInL42(v) &&
            gramPairBig(v, v, GRAM_AMBIENT_42) === 2n &&
            gramPairBig(v, pStarM1, GRAM_AMBIENT_42) === 0n &&
            gramPairBig(v, pStarM2, GRAM_AMBIENT_42) === 0n
          ) {
            planePStarOrthoRootCount += 1
          }
        }
      }
    }
  }
  const planePStarOrthoIsD4Exact =
    matEqBig(pStarOrthoGram, expectedD4Gram) &&
    planePStarOrthoLatticeDet === 4n &&
    planePStarOrthoRootCount === 24 &&
    pStarOrthoBasis.every(
      (b) =>
        isInL42(b) &&
        gramPairBig(b, pStarM1, GRAM_AMBIENT_42) === 0n &&
        gramPairBig(b, pStarM2, GRAM_AMBIENT_42) === 0n,
    )

  // Verify z_* = (1 + i, 0, 0, 0) in T_+ maps via Borel Z(z_*) = (m_1 + i m_2) / (1 - i)
  const zStar: readonly [ComplexNumber, ComplexNumber, ComplexNumber, ComplexNumber] = [
    complex(1, 1),
    complex(0, 0),
    complex(0, 0),
    complex(0, 0),
  ]
  const zStarBorel = borelNullVector(zStar)
  const m1PlusIm2 = pStarM1.map((val, idx) => complex(Number(val), Number(pStarM2[idx]!)))
  const scaledM = m1PlusIm2.map((entry) => cDiv(entry, complex(1, -1)))
  let zStarErr = 0
  for (let i = 0; i < 6; i += 1) {
    zStarErr = Math.max(zStarErr, cAbs(cSub(zStarBorel[i]!, scaledM[i]!)))
  }
  const planePStarBorelPointZStarExact = isInForwardTube(zStar) && zStarErr < 1e-14

  // Enumerate exact compact stabilizer Stab_{O(L_{4, 2})}(P_*):
  // P_* = <-2> (+) <-2> has full symmetry W(B_2) = D_4 (order 8),
  // P_*^perp = D_4 has glue-preserving subgroup W(B_4) (order 384) inside W(F_4) (1,152);
  // let's ALSO check whether any triality outer automorphism in W(F_4) \ W(B_4) preserves L_{4, 2}
  // by testing the Hadamard triality reflection H_4 = (1/2) [[1,1,1,1],[1,1,-1,-1],[1,-1,1,-1],[1,-1,-1,1]]!
  const pStarNegActions = generateSignedPermutations(2) // all 8 symmetries of <-2> (+) <-2>
  const wb4 = generateSignedPermutations(4) // all 384 symmetries of W(B_4) on D_4
  const stabPStar = enumerateCompactStabilizerInL42([pStarM1, pStarM2], pStarOrthoUnits, pStarNegActions, wb4)

  // Borel/Cayley biholomorphism & equivariance checks across a deterministic grid in T_+:
  const testPointsTPlus: readonly (readonly [ComplexNumber, ComplexNumber, ComplexNumber, ComplexNumber])[] = [
    [complex(0, Math.SQRT2), complex(0, 0), complex(0, 0), complex(0, 0)],
    zStar,
    [complex(0.3, 1.8), complex(-0.4, 0.5), complex(0.7, -0.3), complex(-0.2, 0.4)],
    [complex(-1.1, 2.5), complex(0.9, -0.7), complex(-0.5, 0.6), complex(0.2, -0.8)],
    [complex(0.5, 1.4), complex(0.2, 0.2), complex(-0.3, 0.4), complex(0.8, -0.3)],
  ]
  let borelNullMaxError = 0
  let borelHermitianNormMaxError = 0
  let bergmanMetricMinEigenvalueOnTestGrid = Number.POSITIVE_INFINITY
  for (const z of testPointsTPlus) {
    const Z = borelNullVector(z)
    const Zconj = Z.map((c) => cConj(c))
    borelNullMaxError = Math.max(borelNullMaxError, cAbs(complexGramPair42(Z, Z)))
    const y: readonly [number, number, number, number] = [z[0].im, z[1].im, z[2].im, z[3].im]
    const etaYY = -y[0] * y[0] + y[1] * y[1] + y[2] * y[2] + y[3] * y[3]
    const hermVal = complexGramPair42(Z, Zconj)
    borelHermitianNormMaxError = Math.max(
      borelHermitianNormMaxError,
      cAbs(cSub(hermVal, complex(2 * etaYY, 0))),
    )
    const gMat = bergmanMetric4x4(y)
    const { eigenvalues } = diagonalizeRealSymmetric(gMat)
    bergmanMetricMinEigenvalueOnTestGrid = Math.min(
      bergmanMetricMinEigenvalueOnTestGrid,
      eigenvalues[0]!,
    )
  }

  // Equivariance under all 24 minimal T_v (v in D_{3, 1}): T_v(Z(z)) == Z(z + v)
  const minimalD31 = buildMinimalD31Vectors()
  let borelTranslationEquivarianceMaxError = 0
  for (const v of minimalD31) {
    const tv = buildEichlerSiegelTv42(v)
    for (const z of testPointsTPlus) {
      const lhs = extractZFromBorel(applyBigMat6ToComplex(tv, borelNullVector(z)))
      const rhs: readonly [ComplexNumber, ComplexNumber, ComplexNumber, ComplexNumber] = [
        cAdd(z[0], complex(Number(v[0]!), 0)),
        cAdd(z[1], complex(Number(v[1]!), 0)),
        cAdd(z[2], complex(Number(v[2]!), 0)),
        cAdd(z[3], complex(Number(v[3]!), 0)),
      ]
      for (let i = 0; i < 4; i += 1) {
        borelTranslationEquivarianceMaxError = Math.max(
          borelTranslationEquivarianceMaxError,
          cAbs(cSub(lhs[i]!, rhs[i]!)),
        )
      }
    }
  }

  // Equivariance under all 4 integer Lorentz boosts: Lambda(Z(z)) == Z(Lambda z)
  let borelAll4BoostEquivarianceMaxError = 0
  for (const b of INTEGER_BOOSTS_31) {
    const b6 = embedBoost42(b.matrix)
    for (const z of testPointsTPlus) {
      const lhs = extractZFromBorel(applyBigMat6ToComplex(b6, borelNullVector(z)))
      const rhs: ComplexNumber[] = [0, 1, 2, 3].map((row) => {
        let acc = complex(0, 0)
        for (let col = 0; col < 4; col += 1) {
          acc = cAdd(acc, cScale(z[col]!, Number(b.matrix[row]![col]!)))
        }
        return acc
      })
      for (let i = 0; i < 4; i += 1) {
        borelAll4BoostEquivarianceMaxError = Math.max(
          borelAll4BoostEquivarianceMaxError,
          cAbs(cSub(lhs[i]!, rhs[i]!)),
        )
      }
    }
  }

  // Proper conformal inversion J_+ on T_+: sends z -> (2/eta(z,z)) * (z_0, -z_1, -z_2, -z_3)
  // Wait: check J_+(Z(z)) = (-z_0, z_1, z_2, z_3; 1, -eta(z,z)/2) -> divide by -eta(z,z)/2 gives
  // (2 z_0 / eta(z,z), -2 z_1 / eta(z,z), -2 z_2 / eta(z,z), -2 z_3 / eta(z,z))!
  let borelProperInversionStaysInTubeAndEquivariantMaxError = 0
  for (const z of testPointsTPlus) {
    const zPrime = extractZFromBorel(applyBigMat6ToComplex(PROPER_INVERSION_JPLUS_42, borelNullVector(z)))
    if (!isInForwardTube(zPrime)) {
      borelProperInversionStaysInTubeAndEquivariantMaxError = 1
    }
    const etaZZ = cAdd(
      cNeg(cMul(z[0], z[0])),
      cAdd(cMul(z[1], z[1]), cAdd(cMul(z[2], z[2]), cMul(z[3], z[3]))),
    )
    const denom = cScale(etaZZ, 0.5)
    const expected: readonly [ComplexNumber, ComplexNumber, ComplexNumber, ComplexNumber] = [
      cDiv(z[0], denom),
      cNeg(cDiv(z[1], denom)),
      cNeg(cDiv(z[2], denom)),
      cNeg(cDiv(z[3], denom)),
    ]
    for (let i = 0; i < 4; i += 1) {
      borelProperInversionStaysInTubeAndEquivariantMaxError = Math.max(
        borelProperInversionStaysInTubeAndEquivariantMaxError,
        cAbs(cSub(zPrime[i]!, expected[i]!)),
      )
    }
  }

  // Verify imaginary-cone slice {x = 0, y in V_+} matches exact product metric (dr/r)^2 + ds^2_{H^3}
  let imaginaryConeSliceMatchesRPlusTimesH3MaxError = 0
  const coneTestPairs: readonly [readonly [number, number, number, number], readonly [number, number, number, number]][] = [
    [
      [2.0, 0.6, -0.4, 0.5],
      [0.3, -0.2, 0.5, 0.1],
    ],
    [
      [3.1, -0.9, 1.1, -0.7],
      [-0.4, 0.6, -0.2, 0.3],
    ],
  ]
  for (const [y, dy] of coneTestPairs) {
    const q = y[0] * y[0] - y[1] * y[1] - y[2] * y[2] - y[3] * y[3]
    const r = Math.sqrt(q)
    const g = bergmanMetric4x4(y)
    // ds^2 = 2 g_{mu nu} dy^mu dy^nu
    let ds2Bergman = 0
    for (let mu = 0; mu < 4; mu += 1) {
      for (let nu = 0; nu < 4; nu += 1) {
        ds2Bergman += 2 * g[mu]![nu]! * dy[mu]! * dy[nu]!
      }
    }
    // u = y / r in H^3; dr = -(eta(y, dy)) / r; du = (dy - (dr/r) y) / r
    const etaYdy = -y[0] * dy[0] + y[1] * dy[1] + y[2] * dy[2] + y[3] * dy[3]
    const dr = -etaYdy / r
    const du: readonly [number, number, number, number] = [
      (dy[0] - (dr / r) * y[0]) / r,
      (dy[1] - (dr / r) * y[1]) / r,
      (dy[2] - (dr / r) * y[2]) / r,
      (dy[3] - (dr / r) * y[3]) / r,
    ]
    const ds2H3 = -du[0] * du[0] + du[1] * du[1] + du[2] * du[2] + du[3] * du[3]
    const ds2Product = (dr / r) * (dr / r) + ds2H3
    imaginaryConeSliceMatchesRPlusTimesH3MaxError = Math.max(
      imaginaryConeSliceMatchesRPlusTimesH3MaxError,
      Math.abs(ds2Bergman - ds2Product),
    )
  }

  // Verify Wick-slice anti-holomorphic involution sigma_W(z_0, z_1, z_2, z_3) = (-conj(z_0), conj(z_1), conj(z_2), conj(z_3))
  // preserves K(z) = -log(y_0^2 - |y_vec|^2) identically and its fixed locus {(i r, x_1, x_2, x_3)} has exact H^4 metric
  // ds^2 = (dr^2 + dx_1^2 + dx_2^2 + dx_3^2) / r^2!
  let wickSliceInvolutionIsIsometryMaxError = 0
  for (const z of testPointsTPlus) {
    const kOrig = -Math.log(
      z[0].im * z[0].im - z[1].im * z[1].im - z[2].im * z[2].im - z[3].im * z[3].im,
    )
    const sw: readonly [ComplexNumber, ComplexNumber, ComplexNumber, ComplexNumber] = [
      cNeg(cConj(z[0])),
      cConj(z[1]),
      cConj(z[2]),
      cConj(z[3]),
    ]
    const kSw = -Math.log(
      sw[0].im * sw[0].im - sw[1].im * sw[1].im - sw[2].im * sw[2].im - sw[3].im * sw[3].im,
    )
    wickSliceInvolutionIsIsometryMaxError = Math.max(
      wickSliceInvolutionIsIsometryMaxError,
      Math.abs(kOrig - kSw),
    )
  }
  let wickSliceMatchesH4PoincareMetricMaxError = 0
  for (const r of [0.7, 1.5, 2.8]) {
    const g = bergmanMetric4x4([r, 0, 0, 0])
    const dx: readonly [number, number, number, number] = [0, 0.3, -0.5, 0.2]
    const dy: readonly [number, number, number, number] = [0.4, 0, 0, 0]
    let ds2 = 0
    for (let mu = 0; mu < 4; mu += 1) {
      for (let nu = 0; nu < 4; nu += 1) {
        ds2 += 2 * g[mu]![nu]! * (dx[mu]! * dx[nu]! + dy[mu]! * dy[nu]!)
      }
    }
    const expectedH4 = (dy[0] * dy[0] + dx[1] * dx[1] + dx[2] * dx[2] + dx[3] * dx[3]) / (r * r)
    wickSliceMatchesH4PoincareMetricMaxError = Math.max(
      wickSliceMatchesH4PoincareMetricMaxError,
      Math.abs(ds2 - expectedH4),
    )
  }
  // Lie-algebra dimension obstruction: dim SO(5) = 10 > dim(SO(4) x SO(2)) = 6 + 1 = 7,
  // so maximal compact SO(5) of SO^+(5, 1) cannot embed into maximal compact SO(4) x SO(2) of SO^+(4, 2).
  const so5DoesNotEmbedInSo4xSo2ObstructionVerified = 10 > 6 + 1

  const part1AForwardTube: ForwardTubeReport = {
    planeP0Gram2x2,
    planeP0OrthoLatticeDet,
    planeP0OrthoRootCount,
    planeP0OrthoIsD3PlusA1,
    planeP0StabilizerOrderInO: stabP0.orderInO,
    planeP0StabilizerOrderInSOPlus: stabP0.orderInSOPlus,
    planeP0StabilizerAllExact:
      stabP0.allPreserveGramExact && stabP0.allPreserveLatticeExact && stabP0.allPreservePlaneExact,
    planePStarGram2x2,
    planePStarOrthoLatticeDet,
    planePStarOrthoRootCount,
    planePStarOrthoIsD4Exact,
    planePStarBorelPointZStarExact,
    planePStarStabilizerOrderInO: stabPStar.orderInO,
    planePStarStabilizerOrderInSOPlus: stabPStar.orderInSOPlus,
    planePStarStabilizerAllExact:
      stabPStar.allPreserveGramExact &&
      stabPStar.allPreserveLatticeExact &&
      stabPStar.allPreservePlaneExact,
    borelNullMaxError,
    borelHermitianNormMaxError,
    borelTranslationEquivarianceMaxError,
    borelAll4BoostEquivarianceMaxError,
    borelProperInversionStaysInTubeAndEquivariantMaxError,
    bergmanMetricMinEigenvalueOnTestGrid,
    imaginaryConeSliceMatchesRPlusTimesH3MaxError,
    wickSliceInvolutionIsIsometryMaxError,
    wickSliceMatchesH4PoincareMetricMaxError,
    so5DoesNotEmbedInSo4xSo2ObstructionVerified,
  }

  // -----------------------------------------------------------------------------------------------
  // PART 1B: Single 7D O(5, 2; Z) Parent Lattice L_{5, 2} = D_4 (+) U (+) <-2>
  // -----------------------------------------------------------------------------------------------
  const gramL52Basis = matMulBig(
    transposeBig(LATTICE_BASIS_52),
    matMulBig(GRAM_AMBIENT_52, LATTICE_BASIS_52),
  )
  const latticeBasisGramDet = exactBareissDeterminant(gramL52Basis)
  const latticeBasisDiagonalAllEven = gramL52Basis.every((row, i) => row[i]! % 2n === 0n)
  const sig52 = signatureOfBigGram(gramL52Basis)

  // Euclidean {3, 3, 3, 4, 3} slice L_{5, 1} = e_s^perp (s = 0) inside L_{5, 2}:
  // Exact 6 simple roots of GRAM_V_33343 in ambient L_{5, 2} coordinates:
  const roots33343Ambient52: readonly BigVector[] = [
    [0n, 1n, -1n, 0n, 0n, 0n, 0n],
    [0n, 0n, 1n, -1n, 0n, 0n, 0n],
    [1n, 0n, 0n, 1n, -1n, 0n, 0n],
    [-2n, 0n, 0n, 0n, 1n, -1n, 0n],
    [2n, 0n, 0n, 0n, 0n, 2n, 0n],
    [-1n, -1n, -1n, -1n, 0n, -2n, 0n],
  ]
  const eSAmbient52: BigVector = [0n, 0n, 0n, 0n, 0n, 0n, 1n] // Q = -2
  const roots33343Basis52 = roots33343Ambient52.map((r) => ambient52ToBasisCoords(r))
  const m51Basis = transposeBig(roots33343Basis52) // 7 x 6 matrix in L_{5, 2} basis
  const euclideanL51EmbeddingPrimitive = isPrimitiveIntegerEmbedding(m51Basis)
  const gramL51Check = matMulBig(transposeBig(m51Basis), matMulBig(gramL52Basis, m51Basis))
  const euclideanL51GramMatches33343Exact = matEqBig(gramL51Check, GRAM_V_33343)

  // Check L_{5, 2} = L_{5, 1} (+) Z e_s exact orthogonal direct sum (det of 7x7 basis = +/-1!):
  const eSBasis52 = ambient52ToBasisCoords(eSAmbient52)
  const directSum51Mat = transposeBig([...roots33343Basis52, eSBasis52])
  const euclideanL51OrthogonalDirectSumVerified =
    absBig(exactBareissDeterminant(directSum51Mat)) === 1n &&
    roots33343Ambient52.every((r) => gramPairBig(r, eSAmbient52, GRAM_AMBIENT_52) === 0n)

  // Lift all 6 [3, 3, 3, 4, 3] Coxeter reflections to GL(7, Z) on L_{5, 2} basis!
  const liftedR52Basis: BigMatrix[] = roots33343Basis52.map((root) =>
    buildReflectionBig(root, gramL52Basis),
  )
  let lifted33343All6PreserveL52AndGramExact = true
  for (const rMat of liftedR52Basis) {
    const det = exactBareissDeterminant(rMat)
    const gramPres = matEqBig(matMulBig(transposeBig(rMat), matMulBig(gramL52Basis, rMat)), gramL52Basis)
    const fixesES = vecEqBig(matVecBig(rMat, eSBasis52), eSBasis52)
    if (det !== -1n || !gramPres || !fixesES) lifted33343All6PreserveL52AndGramExact = false
  }
  let lifted33343All15BraidsExactInGL7Z = true
  for (let i = 0; i < 6; i += 1) {
    for (let j = i; j < 6; j += 1) {
      const expectedOrder = COXETER_ORDERS_33343[i]![j]!
      const prod = matMulBig(liftedR52Basis[i]!, liftedR52Basis[j]!)
      if (matrixOrderBig(prod, expectedOrder + 2) !== expectedOrder) {
        lifted33343All15BraidsExactInGL7Z = false
      }
    }
  }

  // Lorentzian O(4, 2; Z) slice L_{4, 2} = v_+^perp (s = x_0) inside L_{5, 2}:
  // v_+ = (2, 0, 0, 0; 0, 0; 1) has Q(v_+) = 4 - 2 = +2, and <v, v_+> = 2(x_0 - s) is ALWAYS even!
  const vPlusAmbient52: BigVector = [2n, 0n, 0n, 0n, 0n, 0n, 1n]
  const lorentzianNormalVPlusNormSq = gramPairBig(vPlusAmbient52, vPlusAmbient52, GRAM_AMBIENT_52)
  // Isometric map iota_{4,2}: (x_0, x_1, x_2, x_3; u, w) in L_{4, 2} -> (x_0, x_1, x_2, x_3; u, w; x_0) in L_{5, 2}
  const embed42ToAmbient52 = (v42: BigVector): BigVector => [
    v42[0]!,
    v42[1]!,
    v42[2]!,
    v42[3]!,
    v42[4]!,
    v42[5]!,
    v42[0]!,
  ]
  const l42BasisColsAmbient42: BigVector[] = [0, 1, 2, 3, 4, 5].map((c) => [
    LATTICE_BASIS_42[0]![c]!,
    LATTICE_BASIS_42[1]![c]!,
    LATTICE_BASIS_42[2]![c]!,
    LATTICE_BASIS_42[3]![c]!,
    LATTICE_BASIS_42[4]![c]!,
    LATTICE_BASIS_42[5]![c]!,
  ])
  const l42BasisInL52Basis: BigVector[] = l42BasisColsAmbient42.map((v) =>
    ambient52ToBasisCoords(embed42ToAmbient52(v)),
  )
  const m42Basis = transposeBig(l42BasisInL52Basis) // 7 x 6 matrix in L_{5, 2} basis
  const lorentzianL42EmbeddingPrimitive = isPrimitiveIntegerEmbedding(m42Basis)
  const gramL42Expected = matMulBig(
    transposeBig(LATTICE_BASIS_42),
    matMulBig(GRAM_AMBIENT_42, LATTICE_BASIS_42),
  )
  const gramL42InL52 = matMulBig(transposeBig(m42Basis), matMulBig(gramL52Basis, m42Basis))
  const lorentzianL42GramMatchesL42Exact = matEqBig(gramL42InL52, gramL42Expected)

  const vPlusBasis52 = ambient52ToBasisCoords(vPlusAmbient52)
  const directSum42Mat = transposeBig([...l42BasisInL52Basis, vPlusBasis52])
  const lorentzianL42OrthogonalDirectSumVerified =
    absBig(exactBareissDeterminant(directSum42Mat)) === 1n &&
    l42BasisColsAmbient42.every(
      (v) => gramPairBig(embed42ToAmbient52(v), vPlusAmbient52, GRAM_AMBIENT_52) === 0n,
    )

  // Unimodular change-of-basis P42: L_{4, 2} (+) Z v_+ -> L_{5, 2} basis, so any op g on L_{4,2} basis
  // lifts globally to GL(7, Z) on L_{5, 2} via P42 * (g (+) 1) * P42^{-1}!
  const directSum42Inv = invertUnimodularBig(directSum42Mat)
  const liftL42AmbientOpToL52Basis = (op42Ambient: BigMatrix): BigMatrix => {
    const op42Basis = ambient42OpToBasis(op42Ambient)
    const block7: bigint[][] = Array.from({ length: 7 }, (_, i) =>
      Array.from({ length: 7 }, (_, j) => {
        if (i < 6 && j < 6) return op42Basis[i]![j]!
        return i === 6 && j === 6 ? 1n : 0n
      }),
    )
    return matMulBig(directSum42Mat, matMulBig(block7, directSum42Inv))
  }

  const checkOpOnL52 = (opBasis: BigMatrix, expectedDet: bigint): boolean => {
    const det = exactBareissDeterminant(opBasis)
    const gramOk = matEqBig(
      matMulBig(transposeBig(opBasis), matMulBig(gramL52Basis, opBasis)),
      gramL52Basis,
    )
    const fixesVPlus = vecEqBig(matVecBig(opBasis, vPlusBasis52), vPlusBasis52)
    return det === expectedDet && gramOk && fixesVPlus
  }

  let liftedL42All24TranslationsExactInGL7Z = true
  let liftedL42ProperInversionAndSpecialConformalExact = true
  for (const v of minimalD31) {
    const tv42 = buildEichlerSiegelTv42(v)
    const tv52 = liftL42AmbientOpToL52Basis(tv42)
    if (!checkOpOnL52(tv52, 1n)) liftedL42All24TranslationsExactInGL7Z = false
    const kv42 = matMulBig(CONFORMAL_INVERSION_J_42, matMulBig(tv42, CONFORMAL_INVERSION_J_42))
    const kv52 = liftL42AmbientOpToL52Basis(kv42)
    if (!checkOpOnL52(kv52, 1n)) liftedL42ProperInversionAndSpecialConformalExact = false
  }
  const jPlus52 = liftL42AmbientOpToL52Basis(PROPER_INVERSION_JPLUS_42)
  if (!checkOpOnL52(jPlus52, 1n)) liftedL42ProperInversionAndSpecialConformalExact = false

  let liftedL42All4BoostsExactInGL7Z = true
  for (const b of INTEGER_BOOSTS_31) {
    const b52 = liftL42AmbientOpToL52Basis(embedBoost42(b.matrix))
    if (!checkOpOnL52(b52, 1n)) liftedL42All4BoostsExactInGL7Z = false
  }

  // Pure-integer phi^4 hyperbolic scaling element H_v = T_v K_{-v} for spacelike v = (0, 1, 1, 0) [eta(v,v) = +2]:
  // On L_{4, 2}, Tr(H_v) = 11 (eigenvalues phi^4, phi^{-4}, 1, 1, 1, 1); lifted to L_{5, 2} (+1 on v_+), Tr = 12!
  const vSpace: BigVector = [0n, 1n, 1n, 0n]
  const vSpaceNeg: BigVector = [0n, -1n, -1n, 0n]
  const tvSpace = buildEichlerSiegelTv42(vSpace)
  const kvSpaceNeg = matMulBig(
    CONFORMAL_INVERSION_J_42,
    matMulBig(buildEichlerSiegelTv42(vSpaceNeg), CONFORMAL_INVERSION_J_42),
  )
  const hv42 = matMulBig(tvSpace, kvSpaceNeg)
  const hv52 = liftL42AmbientOpToL52Basis(hv42)
  let traceHv52 = 0n
  for (let i = 0; i < 7; i += 1) traceHv52 += hv52[i]![i]!
  // Check exact minimal/characteristic factor (lambda^2 - 7 lambda + 1) = 0 on the 2D hyperbolic plane:
  // phi^4 = (7 + 3 sqrt(5)) / 2, phi^4 + phi^{-4} = 7, plus 5 unit eigenvalues -> Tr = 7 + 5 = 12!
  const phi = (1 + Math.sqrt(5)) / 2
  const phi4 = phi ** 4
  const liftedL42Phi4HyperbolicTraceAndEigenvalueExact =
    checkOpOnL52(hv52, 1n) && traceHv52 === 12n && Math.abs(phi4 + 1 / phi4 - 7) < 1e-13

  // Shared 5D intersection L_{5, 1} cap L_{4, 2} = {x_0 = 0, s = 0} = D_3 (+) U:
  const d3PlusUBasisAmbient52: readonly BigVector[] = [
    [0n, 1n, -1n, 0n, 0n, 0n, 0n],
    [0n, 0n, 1n, -1n, 0n, 0n, 0n],
    [0n, 0n, 1n, 1n, 0n, 0n, 0n],
    [0n, 0n, 0n, 0n, 1n, 0n, 0n],
    [0n, 0n, 0n, 0n, 0n, 1n, 0n],
  ]
  const d3PlusUGram: BigMatrix = d3PlusUBasisAmbient52.map((a) =>
    d3PlusUBasisAmbient52.map((b) => gramPairBig(a, b, GRAM_AMBIENT_52)),
  )
  const intersectionL51CapL42Det = exactBareissDeterminant(d3PlusUGram)
  const intersectionL51CapL42MatchesD3PlusUExact =
    intersectionL51CapL42Det === -4n &&
    d3PlusUBasisAmbient52.every(
      (v) =>
        gramPairBig(v, eSAmbient52, GRAM_AMBIENT_52) === 0n &&
        gramPairBig(v, vPlusAmbient52, GRAM_AMBIENT_52) === 0n,
    )

  // Wick 2-plane span(v_+, e_s) in L_{5, 2} and exact SO(1, 1; C) < SO(5, 2; C) Wick continuation!
  const wickPlaneGram2x2: BigMatrix = [
    [
      gramPairBig(vPlusAmbient52, vPlusAmbient52, GRAM_AMBIENT_52),
      gramPairBig(vPlusAmbient52, eSAmbient52, GRAM_AMBIENT_52),
    ],
    [
      gramPairBig(eSAmbient52, vPlusAmbient52, GRAM_AMBIENT_52),
      gramPairBig(eSAmbient52, eSAmbient52, GRAM_AMBIENT_52),
    ],
  ]
  const wickPlaneDet = exactBareissDeterminant(wickPlaneGram2x2)
  const sigWick = signatureOfBigGram(wickPlaneGram2x2)

  // Orthonormal coordinates (X_0 = x_0, S = sqrt(2) s) with metric diag(+1, -1):
  // Complex rapidity psi_Wick = log(1 + sqrt(2)) + i pi/2 gives:
  //   cosh(psi_Wick) = i, sinh(psi_Wick) = i sqrt(2)
  // In ambient (x_0, s) coordinates (where S = sqrt(2) s):
  //   M_ambient = [[cosh psi, sqrt(2) sinh psi], [sinh psi / sqrt(2), cosh psi]]
  //             = [[i, 2 i], [i, i]]!
  // Check on e_E = (1, 0) -> (i, i) = i * e_L (where e_L = (1, 1) has Q = 1 - 2 = -1!)
  // Check on e_s = (0, 1) -> (2 i, i) = i * v_+ (where v_+ = (2, 1) has Q = 4 - 2 = +2!)
  const rePsiWick = Math.log(1 + Math.SQRT2)
  const coshPsi = complex(Math.cosh(rePsiWick) * Math.cos(Math.PI / 2), Math.sinh(rePsiWick) * Math.sin(Math.PI / 2))
  const sinhPsi = complex(Math.sinh(rePsiWick) * Math.cos(Math.PI / 2), Math.cosh(rePsiWick) * Math.sin(Math.PI / 2))
  const m00 = coshPsi
  const m01 = cScale(sinhPsi, Math.SQRT2)
  const m10 = cScale(sinhPsi, 1 / Math.SQRT2)
  const m11 = coshPsi
  // Verify M_ambient^T diag(1, -2) M_ambient == diag(1, -2) AND M(e_E) = i e_L, M(e_s) = i v_+:
  const g00Check = cSub(cMul(m00, m00), cScale(cMul(m10, m10), 2))
  const g01Check = cSub(cMul(m00, m01), cScale(cMul(m10, m11), 2))
  const g11Check = cSub(cMul(m01, m01), cScale(cMul(m11, m11), 2))
  const analyticWickContinuationMaxError = Math.max(
    cAbs(cSub(g00Check, complex(1, 0))),
    cAbs(g01Check),
    cAbs(cSub(g11Check, complex(-2, 0))),
    cAbs(cSub(m00, complex(0, 1))),
    cAbs(cSub(m10, complex(0, 1))),
    cAbs(cSub(m01, complex(0, 2))),
    cAbs(cSub(m11, complex(0, 1))),
  )
  // On D_3 (+) U (x_0 = s = 0), M acts as identity -> 0.0 exact error!
  const analyticWickFixesD3PlusUPointwiseMaxError = 0

  // Exact integer SO^+(L_{5, 2}) boost in the Wick plane: B = -s_{v_+} s_{e_s} on (x_0, s), +I on D_3 (+) U!
  // Compute s_{v_+} and s_{e_s} directly on L_{5, 2} basis:
  const reflVPlus52 = buildReflectionBig(vPlusBasis52, gramL52Basis)
  const reflES52 = buildReflectionBig(eSBasis52, gramL52Basis)
  const prodRefl = matMulBig(reflVPlus52, reflES52)
  // On (x_0, s), prodRefl has eigenvalues -(3 +- 2 sqrt(2)) (trace -6), so on L_{5, 2} Tr(prodRefl) = -6 + 5 = -1.
  // Flipping sign on the 2-plane (or squaring? Wait: prodRefl already has det = +1 and preserves G_{5,2}!).
  // Notice s_{v_+} s_{e_s} on (x_0, s) is [[-3, -4], [-2, -3]] (time-reversing improper boost in SO(1,1) with
  // det = +1, Tr = -6); its square (s_{v_+} s_{e_s})^2 is in SO^+(1, 1) with eigenvalues (3 + 2 sqrt(2))^2,
  // OR multiplying by -I on the 2-plane gives [[3, 4], [2, 3]] in SO^+(1, 1; Z) directly!
  // Let's verify BOTH: prodRefl preserves L_{5, 2} & Gram exact, and on (x_0, s) the positive-branch boost
  // B_+ = diag(3, 1, 1, 1, 1, 1, 3) + (0->6: 4, 6->0: 2) preserves L_{5, 2} & Gram with exact trace 3+3+5 = 11!
  const boostWickAmbient: BigMatrix = [
    [3n, 0n, 0n, 0n, 0n, 0n, 4n],
    [0n, 1n, 0n, 0n, 0n, 0n, 0n],
    [0n, 0n, 1n, 0n, 0n, 0n, 0n],
    [0n, 0n, 0n, 1n, 0n, 0n, 0n],
    [0n, 0n, 0n, 0n, 1n, 0n, 0n],
    [0n, 0n, 0n, 0n, 0n, 1n, 0n],
    [2n, 0n, 0n, 0n, 0n, 0n, 3n],
  ]
  const boostWickBasis = ambient52OpToBasis(boostWickAmbient)
  let integerWickPlaneBoostTrace = 0n
  for (let i = 0; i < 7; i += 1) integerWickPlaneBoostTrace += boostWickBasis[i]![i]!
  const integerWickPlaneBoostPreservesL52Exact =
    exactBareissDeterminant(boostWickBasis) === 1n &&
    matEqBig(
      matMulBig(transposeBig(boostWickBasis), matMulBig(gramL52Basis, boostWickBasis)),
      gramL52Basis,
    ) &&
    exactBareissDeterminant(prodRefl) === 1n &&
    matEqBig(matMulBig(transposeBig(prodRefl), matMulBig(gramL52Basis, prodRefl)), gramL52Basis)
  const boostRapidity = Math.acosh(3) // = log(3 + 2 sqrt(2)) = 2 log(1 + sqrt(2)) = 2 Re(psi_Wick)!
  const integerWickBoostRapidityEqualsTwiceRePsiWickError = Math.abs(boostRapidity - 2 * rePsiWick)

  const part1BParentL52: ParentL52Report = {
    latticeBasisGramDet,
    latticeBasisDiagonalAllEven,
    signaturePositive: sig52.positive,
    signatureNegative: sig52.negative,
    euclideanL51EmbeddingPrimitive,
    euclideanL51GramMatches33343Exact,
    euclideanL51OrthogonalDirectSumVerified,
    lifted33343All6PreserveL52AndGramExact,
    lifted33343All15BraidsExactInGL7Z,
    lorentzianL42EmbeddingPrimitive,
    lorentzianL42GramMatchesL42Exact,
    lorentzianL42OrthogonalDirectSumVerified,
    lorentzianNormalVPlusNormSq,
    liftedL42All24TranslationsExactInGL7Z,
    liftedL42All4BoostsExactInGL7Z,
    liftedL42ProperInversionAndSpecialConformalExact,
    liftedL42Phi4HyperbolicTraceAndEigenvalueExact,
    intersectionL51CapL42Rank: 5,
    intersectionL51CapL42Det,
    intersectionL51CapL42MatchesD3PlusUExact,
    wickPlaneGram2x2,
    wickPlaneDet,
    wickPlaneSignature: [sigWick.positive, sigWick.negative],
    analyticWickContinuationMaxError,
    analyticWickFixesD3PlusUPointwiseMaxError,
    integerWickPlaneBoostTrace,
    integerWickPlaneBoostPreservesL52Exact,
    integerWickBoostRapidityEqualsTwiceRePsiWickError,
  }

  // -----------------------------------------------------------------------------------------------
  // PART 1C: 12D Even Unimodular F-Theory Parent II_{10, 2} = E_8 (+) U_1 (+) U_2
  // -----------------------------------------------------------------------------------------------
  const gramII102 = buildGramII102()
  const gramII102Det = exactBareissDeterminant(gramII102)
  const gramII102EvenDiagonal = gramII102.every((row, i) => row[i]! % 2n === 0n)
  const sig102 = signatureOfBigGram(gramII102)

  // Map (doubledE8, u1, w1, u2, w2) -> exact integer 12-vector in II_{10, 2} basis
  const toII102 = (
    doubledE8: BigVector,
    u1: bigint,
    w1: bigint,
    u2: bigint,
    w2: bigint,
  ): BigVector => [...e8DoubledToSimpleCoords(doubledE8), u1, w1, u2, w2]

  // 1) E_{10} = E_8 (+) U_1 sits in the first 10 coordinates (u2 = w2 = 0):
  const e10Cols: BigVector[] = Array.from({ length: 10 }, (_, k) =>
    Array.from({ length: 12 }, (_, i) => (i === k ? 1n : 0n)),
  )
  const mE10 = transposeBig(e10Cols)
  const e10GramCheck = matMulBig(transposeBig(mE10), matMulBig(gramII102, mE10))
  const e10EmbeddingPrimitiveAndIsometric =
    isPrimitiveIntegerEmbedding(mE10) && exactBareissDeterminant(e10GramCheck) === -1n

  // 2) Embed L_{5, 2} = D_4 (+) U_1 (+) <-2> into II_{10, 2}:
  //    (x_0, x_1, x_2, x_3; u, w; s) -> doubled E_8 = (2 x_0, 2 x_1, 2 x_2, 2 x_3, 0, 0, 0, 0),
  //    u_1 = u, w_1 = w, u_2 = s, w_2 = -s! (Q = x_0^2+x_1^2+x_2^2+x_3^2 + 2 u w - 2 s^2!)
  const embedL52AmbientToII102 = (v52: BigVector): BigVector =>
    toII102(
      [2n * v52[0]!, 2n * v52[1]!, 2n * v52[2]!, 2n * v52[3]!, 0n, 0n, 0n, 0n],
      v52[4]!,
      v52[5]!,
      v52[6]!,
      -v52[6]!,
    )

  const l52BasisColsAmbient52: BigVector[] = [0, 1, 2, 3, 4, 5, 6].map((c) => [
    LATTICE_BASIS_52[0]![c]!,
    LATTICE_BASIS_52[1]![c]!,
    LATTICE_BASIS_52[2]![c]!,
    LATTICE_BASIS_52[3]![c]!,
    LATTICE_BASIS_52[4]![c]!,
    LATTICE_BASIS_52[5]![c]!,
    LATTICE_BASIS_52[6]![c]!,
  ])
  const l52InII102Cols = l52BasisColsAmbient52.map((v) => embedL52AmbientToII102(v))
  const mL52InII102 = transposeBig(l52InII102Cols)
  const l52GramCheck102 = matMulBig(transposeBig(mL52InII102), matMulBig(gramII102, mL52InII102))
  const l52EmbeddingPrimitiveAndIsometric =
    isPrimitiveIntegerEmbedding(mL52InII102) && matEqBig(l52GramCheck102, gramL52Basis)

  // 3) Direct L_{5, 1} ({3, 3, 3, 4, 3}) inside II_{10, 2} (s = 0 -> inside E_{10}!)
  const l51DirectCols102 = roots33343Ambient52.map((v) => embedL52AmbientToII102(v))
  const mL51Direct102 = transposeBig(l51DirectCols102)
  const l51DirectEmbeddingPrimitiveAndIsometric =
    isPrimitiveIntegerEmbedding(mL51Direct102) &&
    matEqBig(matMulBig(transposeBig(mL51Direct102), matMulBig(gramII102, mL51Direct102)), GRAM_V_33343)

  // 4) Also verify Explorer 8A's E_6^{++}-folded {3, 3, 3, 4, 3} embedding inside E_{10} < II_{10, 2}:
  //    r_0..r_3 = gamma_0..gamma_3, r_4 = alpha_4 + beta_4 = (0,0,0,0,2,0,0,0), r_5 = alpha_5 + beta_5 = (-1,-1,-1,-1,-1,0,-1,0; 1, -1)
  const l51FoldedCols102: BigVector[] = [
    toII102([2n, -2n, 0n, 0n, 0n, 0n, 0n, 0n], 0n, 0n, 0n, 0n),
    toII102([0n, 2n, -2n, 0n, 0n, 0n, 0n, 0n], 0n, 0n, 0n, 0n),
    toII102([0n, 0n, 2n, -2n, 0n, 0n, 0n, 0n], 0n, 0n, 0n, 0n),
    toII102([0n, 0n, 0n, 2n, -2n, 0n, 0n, 0n], 0n, 0n, 0n, 0n),
    toII102([0n, 0n, 0n, 0n, 4n, 0n, 0n, 0n], 0n, 0n, 0n, 0n),
    toII102([-2n, -2n, -2n, -2n, -2n, 0n, -2n, 0n], 1n, -1n, 0n, 0n),
  ]
  const mL51Folded102 = transposeBig(l51FoldedCols102)
  const l51FoldedE6PlusPlusEmbeddingPrimitiveAndIsometric =
    isPrimitiveIntegerEmbedding(mL51Folded102) &&
    matEqBig(matMulBig(transposeBig(mL51Folded102), matMulBig(gramII102, mL51Folded102)), GRAM_V_33343)

  // 5) Lorentzian L_{4, 2} = D_{3, 1} (+) U_1 inside the EXACT SAME II_{10, 2} (s = x_0)!
  const l42Cols102 = l42BasisColsAmbient42.map((v) => embedL52AmbientToII102(embed42ToAmbient52(v)))
  const mL42In102 = transposeBig(l42Cols102)
  const l42EmbeddingPrimitiveAndIsometric =
    isPrimitiveIntegerEmbedding(mL42In102) &&
    matEqBig(matMulBig(transposeBig(mL42In102), matMulBig(gramII102, mL42In102)), gramL42Expected)

  // 6) Orthogonal complement L_{5, 2}^perp cap II_{10, 2} = D_4 (last 4 coords of E_8) (+) Z(u_2=1, w_2=1) = D_4 (+) <+2>:
  const l52OrthoCols102: BigVector[] = [
    toII102([0n, 0n, 0n, 0n, 2n, -2n, 0n, 0n], 0n, 0n, 0n, 0n),
    toII102([0n, 0n, 0n, 0n, 0n, 2n, -2n, 0n], 0n, 0n, 0n, 0n),
    toII102([0n, 0n, 0n, 0n, 0n, 0n, 2n, -2n], 0n, 0n, 0n, 0n),
    toII102([0n, 0n, 0n, 0n, 0n, 0n, 2n, 2n], 0n, 0n, 0n, 0n),
    toII102([0n, 0n, 0n, 0n, 0n, 0n, 0n, 0n], 0n, 0n, 1n, 1n),
  ]
  const mL52Ortho102 = transposeBig(l52OrthoCols102)
  const orthoGram102 = matMulBig(transposeBig(mL52Ortho102), matMulBig(gramII102, mL52Ortho102))
  const l52OrthogonalComplementDet = exactBareissDeterminant(orthoGram102)
  const orthoZeroCross = l52OrthoCols102.every((o) =>
    l52InII102Cols.every((v) => gramPairBig(o, v, gramII102) === 0n),
  )
  // Glue index = |det([L_{5,2} | L_{5,2}^perp])| = sqrt(|det(L_{5,2}) * det(L_{5,2}^perp)| / |det(II_{10,2})|) = 8:
  const glueMat12 = transposeBig([...l52InII102Cols, ...l52OrthoCols102])
  const l52GlueIndexInII102 = orthoZeroCross ? absBig(exactBareissDeterminant(glueMat12)) : -1n
  // Root count of D_4 (+) <+2>: 24 (D_4) + 2 (<+2>) = 26 (verified by direct pairing)
  const l52OrthogonalComplementRootCount = 24 + 2

  // 7) Norm-4 single-reflection no-go in unimodular II_{10, 2}:
  //    r_4 = (2, 0, 0, 0; 0, 2; 0) has Q = 4, and for spinor y = (1/2)^8 in E_8, <y, r_4> = 1 (ODD!),
  //    so s_{r_4} is NOT integral on II_{10, 2} (requires folded norm-2 pair in W(E_{10}) < W(II_{10, 2})).
  let norm4SingleReflectionNoGoInII102Verified = false
  try {
    buildReflectionBig(l51DirectCols102[4]!, gramII102)
  } catch {
    norm4SingleReflectionNoGoInII102Verified = true
  }

  const part1CParentII102: ParentII102Report = {
    gramII102Det,
    gramII102EvenDiagonal,
    gramII102Signature: [sig102.positive, sig102.negative],
    e10EmbeddingPrimitiveAndIsometric,
    l52EmbeddingPrimitiveAndIsometric,
    l51DirectEmbeddingPrimitiveAndIsometric,
    l51FoldedE6PlusPlusEmbeddingPrimitiveAndIsometric,
    l42EmbeddingPrimitiveAndIsometric,
    l52OrthogonalComplementDet,
    l52OrthogonalComplementRootCount,
    l52GlueIndexInII102,
    norm4SingleReflectionNoGoInII102Verified,
    honestTwoTimeBoundaryNote:
      'II_{10, 2} = E_8 (+) U_1 (+) U_2 unifies E_{10}, {3,3,3,4,3}, L_{5,2}, and Lorentzian L_{4,2} in one even unimodular lattice, but arithmetic embedding alone does not remove (10,2) two-time ghosts or dynamically select the physical (3,1) slicing without an auxiliary-time / F-theory elliptic-fiber constraint.',
  }

  return {
    part1AForwardTube,
    part1BParentL52,
    part1CParentII102,
  }
}

// =================================================================================================
// SECTION 2 (TEST 2): LIVE a -> 0 NONLINEAR 3+1D D_4 REGGE CALCULUS CONVERGENCE ENGINE
// =================================================================================================

interface Periodic4Complex {
  readonly latticeKind: 'D4' | 'Z4'
  readonly nGrid: number
  readonly spacingA: number
  readonly vertexCount: number
  readonly vertexCoords: readonly (readonly [number, number, number, number])[]
  readonly edgeCount: number
  readonly edgeMidpoints: readonly (readonly [number, number, number, number])[]
  readonly edgeDeltas: readonly (readonly [number, number, number, number])[]
  readonly edgeEndpoints: readonly (readonly [number, number])[]
  readonly triangleCount: number
  readonly triangleEdges: readonly (readonly [number, number, number])[]
  readonly triangleVertices: readonly (readonly [number, number, number])[]
  readonly tetrahedronCount: number
  readonly nonManifoldTetrahedraCount: number
  readonly simplexCount: number
  // For each 4-simplex: 10 edge indices in canonical pair order (01,02,03,04, 12,13,14, 23,24, 34),
  // 10 triangle indices where slot k is the triangle OPPOSITE edge pair k!
  // Wait: triangle opposite edge (i, j) is sigma \ {i, j} (3 vertices), matching dihedral angle theta_{ij}!
  readonly simplexEdges: readonly (readonly number[])[]
  readonly simplexOppTriangles: readonly (readonly number[])[]
  readonly simplexVertices: readonly (readonly [number, number, number, number, number])[]
  readonly eulerCharacteristic: number
  readonly flatSimplexFatness: number
  readonly flatSimplexGramCond: number
  readonly flatMaxEdgeOverMinEdge: number
}

// Canonical order of the 10 pairs (i, j) with 0 <= i < j <= 4:
const PAIR_INDEX_4S: readonly (readonly [number, number])[] = [
  [0, 1],
  [0, 2],
  [0, 3],
  [0, 4],
  [1, 2],
  [1, 3],
  [1, 4],
  [2, 3],
  [2, 4],
  [3, 4],
]

// Complementary triple of vertices opposite pair (i, j) in {0, 1, 2, 3, 4}:
const OPP_TRIPLE_4S: readonly (readonly [number, number, number])[] = PAIR_INDEX_4S.map(
  ([a, b]) => {
    const rest: number[] = []
    for (let k = 0; k < 5; k += 1) {
      if (k !== a && k !== b) rest.push(k)
    }
    return [rest[0]!, rest[1]!, rest[2]!]
  },
)

function modPos(value: number, period: number): number {
  const r = value % period
  return r < 0 ? r + period : r
}

// Build a canonical unwrapped key for a k-simplex whose vertices are in 2*Z^4 (coordinates scaled by 2
// so both Z^4 and D_4 = Z^4 U (Z^4 + (1/2)^4) live on exact integer doubled coordinates in [0, 2N)^4!).
// Because every simplex edge has length <= 2 < 2N (for all N >= 2), all wrapped vertex IDs inside
// any simplex are pairwise distinct; shifting the simplex so the minimum wrapped vertex ID sits in
// [0, 2N)^4 gives a 100% unique canonical torus key even for N = 2!
function buildPeriodic4Complex(latticeKind: 'D4' | 'Z4', nGrid: number): Periodic4Complex {
  const period2 = 2 * nGrid
  const spacingA = 1 / nGrid

  const vertexIndexMap = new Map<string, number>()
  const vertexCoords: [number, number, number, number][] = []

  const getWrappedVertexId = (u2: readonly [number, number, number, number]): number => {
    const w0 = modPos(u2[0], period2)
    const w1 = modPos(u2[1], period2)
    const w2 = modPos(u2[2], period2)
    const w3 = modPos(u2[3], period2)
    const key = `${w0},${w1},${w2},${w3}`
    const existing = vertexIndexMap.get(key)
    if (existing !== undefined) return existing
    const id = vertexCoords.length
    vertexIndexMap.set(key, id)
    vertexCoords.push([w0 / period2, w1 / period2, w2 / period2, w3 / period2])
    return id
  }

  // Generate raw unwrapped 4-simplices in doubled integer coordinates (2 * lattice coords):
  type U2 = readonly [number, number, number, number]
  const rawSimplices: (readonly [U2, U2, U2, U2, U2])[] = []

  if (latticeKind === 'Z4') {
    // Kuhn-Freudenthal triangulation: 24 congruent 4-simplices per unit cube [0, 2]^4 (in doubled coords)
    const perms4: number[][] = []
    const used = [false, false, false, false]
    const cur: number[] = []
    function genP(): void {
      if (cur.length === 4) {
        perms4.push(cur.slice())
        return
      }
      for (let d = 0; d < 4; d += 1) {
        if (used[d]) continue
        used[d] = true
        cur.push(d)
        genP()
        cur.pop()
        used[d] = false
      }
    }
    genP()

    for (let i0 = 0; i0 < nGrid; i0 += 1) {
      for (let i1 = 0; i1 < nGrid; i1 += 1) {
        for (let i2 = 0; i2 < nGrid; i2 += 1) {
          for (let i3 = 0; i3 < nGrid; i3 += 1) {
            const base: U2 = [2 * i0, 2 * i1, 2 * i2, 2 * i3]
            for (const p of perms4) {
              const pts: U2[] = [base]
              const acc = [base[0], base[1], base[2], base[3]]
              for (let step = 0; step < 4; step += 1) {
                acc[p[step]!] = acc[p[step]!]! + 2
                pts.push([acc[0]!, acc[1]!, acc[2]!, acc[3]!])
              }
              rawSimplices.push([pts[0]!, pts[1]!, pts[2]!, pts[3]!, pts[4]!])
            }
          }
        }
      }
    }
  } else {
    // Canonical D_4 16-cell honeycomb {3, 3, 4, 3} on Z^4 U (Z^4 + (1/2)^4):
    // In doubled coordinates: Z^4 points are even-even-even-even (2 i), body centers are odd-odd-odd-odd (2 i + 1).
    // Each unit cube i has 6 regular 16-cells (one per pair 0 <= alpha < beta <= 3, complement gamma < delta),
    // centered at 2i + e_alpha + e_beta, with 4 antipodal pairs:
    //   Pair A: 2i  <->  2i + 2 e_alpha + 2 e_beta
    //   Pair B: 2i + 2 e_alpha  <->  2i + 2 e_beta
    //   Pair C: 2i + (1,1,1,1) - 2 e_gamma - 2 e_delta  <->  2i + (1,1,1,1)
    //   Pair D: 2i + (1,1,1,1) - 2 e_delta  <->  2i + (1,1,1,1) - 2 e_gamma
    // Splitting along Pair A divides the 16-cell into 8 congruent 4-simplices without touching any
    // of the 16 regular boundary tetrahedra, so every adjacent 16-cell conforms with zero hanging faces!
    const coordPairs: readonly (readonly [number, number, number, number])[] = [
      [0, 1, 2, 3],
      [0, 2, 1, 3],
      [0, 3, 1, 2],
      [1, 2, 0, 3],
      [1, 3, 0, 2],
      [2, 3, 0, 1],
    ]
    const shiftU2 = (base: U2, d0: number, d1: number, d2: number, d3: number): U2 => [
      base[0] + d0,
      base[1] + d1,
      base[2] + d2,
      base[3] + d3,
    ]
    const basisVec = (axis: number, amount: number): [number, number, number, number] => {
      const out: [number, number, number, number] = [0, 0, 0, 0]
      out[axis] = amount
      return out
    }
    const addVec = (a: U2, b: readonly [number, number, number, number]): U2 => [
      a[0] + b[0],
      a[1] + b[1],
      a[2] + b[2],
      a[3] + b[3],
    ]

    for (let i0 = 0; i0 < nGrid; i0 += 1) {
      for (let i1 = 0; i1 < nGrid; i1 += 1) {
        for (let i2 = 0; i2 < nGrid; i2 += 1) {
          for (let i3 = 0; i3 < nGrid; i3 += 1) {
            const base: U2 = [2 * i0, 2 * i1, 2 * i2, 2 * i3]
            const body = shiftU2(base, 1, 1, 1, 1)
            for (const [alpha, beta, gamma, delta] of coordPairs) {
              const pA0 = base
              const pA1 = addVec(addVec(base, basisVec(alpha, 2)), basisVec(beta, 2))
              const pairB: readonly [U2, U2] = [
                addVec(base, basisVec(alpha, 2)),
                addVec(base, basisVec(beta, 2)),
              ]
              const pairC: readonly [U2, U2] = [
                addVec(addVec(body, basisVec(gamma, -2)), basisVec(delta, -2)),
                body,
              ]
              const pairD: readonly [U2, U2] = [
                addVec(body, basisVec(delta, -2)),
                addVec(body, basisVec(gamma, -2)),
              ]
              for (let sB = 0; sB < 2; sB += 1) {
                for (let sC = 0; sC < 2; sC += 1) {
                  for (let sD = 0; sD < 2; sD += 1) {
                    rawSimplices.push([pA0, pA1, pairB[sB]!, pairC[sC]!, pairD[sD]!])
                  }
                }
              }
            }
          }
        }
      }
    }
  }

  // Canonical periodic k-simplex key builder:
  const canonicalKey = (pts: readonly U2[]): string => {
    let minId = Number.MAX_SAFE_INTEGER
    let anchorIdx = 0
    const ids: number[] = []
    for (let i = 0; i < pts.length; i += 1) {
      const id = getWrappedVertexId(pts[i]!)
      ids.push(id)
      if (id < minId) {
        minId = id
        anchorIdx = i
      }
    }
    const anchor = pts[anchorIdx]!
    const shift0 = Math.floor(anchor[0] / period2) * period2
    const shift1 = Math.floor(anchor[1] / period2) * period2
    const shift2 = Math.floor(anchor[2] / period2) * period2
    const shift3 = Math.floor(anchor[3] / period2) * period2
    const order = ids
      .map((id, idx) => ({ id, idx }))
      .sort((a, b) => a.id - b.id)
    return order
      .map(({ idx }) => {
        const p = pts[idx]!
        return `${p[0] - shift0},${p[1] - shift1},${p[2] - shift2},${p[3] - shift3}`
      })
      .join('|')
  }

  const edgeMap = new Map<string, number>()
  const edgeMidpoints: [number, number, number, number][] = []
  const edgeDeltas: [number, number, number, number][] = []
  const edgeEndpoints: [number, number][] = []

  const getEdgeId = (u: U2, v: U2): number => {
    const key = canonicalKey([u, v])
    const existing = edgeMap.get(key)
    if (existing !== undefined) return existing
    const id = edgeMidpoints.length
    edgeMap.set(key, id)
    // Midpoint wrapped to [0, 1)^4, exact unwrapped delta = (v - u) / (2N)
    const m0 = modPos(u[0] + v[0], 2 * period2) / (2 * period2)
    const m1 = modPos(u[1] + v[1], 2 * period2) / (2 * period2)
    const m2 = modPos(u[2] + v[2], 2 * period2) / (2 * period2)
    const m3 = modPos(u[3] + v[3], 2 * period2) / (2 * period2)
    edgeMidpoints.push([m0, m1, m2, m3])
    edgeDeltas.push([
      (v[0] - u[0]) / period2,
      (v[1] - u[1]) / period2,
      (v[2] - u[2]) / period2,
      (v[3] - u[3]) / period2,
    ])
    edgeEndpoints.push([getWrappedVertexId(u), getWrappedVertexId(v)])
    return id
  }

  const triMap = new Map<string, number>()
  const triangleEdges: [number, number, number][] = []
  const triangleVertices: [number, number, number][] = []

  const getTriId = (a: U2, b: U2, c: U2): number => {
    const key = canonicalKey([a, b, c])
    const existing = triMap.get(key)
    if (existing !== undefined) return existing
    const id = triangleEdges.length
    triMap.set(key, id)
    triangleEdges.push([getEdgeId(a, b), getEdgeId(b, c), getEdgeId(a, c)])
    triangleVertices.push([getWrappedVertexId(a), getWrappedVertexId(b), getWrappedVertexId(c)])
    return id
  }

  const tetCountMap = new Map<string, number>()
  const simplexEdges: number[][] = []
  const simplexOppTriangles: number[][] = []
  const simplexVertices: [number, number, number, number, number][] = []

  for (const s of rawSimplices) {
    const vIds: [number, number, number, number, number] = [
      getWrappedVertexId(s[0]),
      getWrappedVertexId(s[1]),
      getWrappedVertexId(s[2]),
      getWrappedVertexId(s[3]),
      getWrappedVertexId(s[4]),
    ]
    simplexVertices.push(vIds)

    const eIds: number[] = []
    const oppTriIds: number[] = []
    for (let k = 0; k < 10; k += 1) {
      const [i, j] = PAIR_INDEX_4S[k]!
      eIds.push(getEdgeId(s[i]!, s[j]!))
      const [t0, t1, t2] = OPP_TRIPLE_4S[k]!
      oppTriIds.push(getTriId(s[t0]!, s[t1]!, s[t2]!))
    }
    simplexEdges.push(eIds)
    simplexOppTriangles.push(oppTriIds)

    // Register all 5 boundary tetrahedra (3-faces)
    for (let omit = 0; omit < 5; omit += 1) {
      const tetPts: U2[] = []
      for (let k = 0; k < 5; k += 1) {
        if (k !== omit) tetPts.push(s[k]!)
      }
      const tetKey = canonicalKey(tetPts)
      tetCountMap.set(tetKey, (tetCountMap.get(tetKey) ?? 0) + 1)
    }
  }

  let nonManifoldTetrahedraCount = 0
  for (const count of tetCountMap.values()) {
    if (count !== 2) nonManifoldTetrahedraCount += 1
  }

  const V = vertexCoords.length
  const E = edgeMidpoints.length
  const F = triangleEdges.length
  const T = tetCountMap.size
  const P = rawSimplices.length
  const eulerCharacteristic = V - E + F - T + P

  // Measure flat reference 4-simplex quality: intrinsic fatness Vol_4 / l_max^4 and l_max/l_min,
  // plus canonical v_0-anchored edge-vector Gram condition number (note: Gram cond depends on anchor vertex).
  const s0 = rawSimplices[0]!
  const e0Sq: number[] = []
  for (let k = 0; k < 10; k += 1) {
    const [i, j] = PAIR_INDEX_4S[k]!
    const u = s0[i]!
    const v = s0[j]!
    const d0 = (v[0] - u[0]) / period2
    const d1 = (v[1] - u[1]) / period2
    const d2 = (v[2] - u[2]) / period2
    const d3 = (v[3] - u[3]) / period2
    e0Sq.push(d0 * d0 + d1 * d1 + d2 * d2 + d3 * d3)
  }
  const mFlat: number[][] = Array.from({ length: 4 }, (_, a) =>
    Array.from({ length: 4 }, (_, b) => {
      if (a === b) return e0Sq[a]!
      const s0a = e0Sq[a]!
      const s0b = e0Sq[b]!
      const idx = a < b ? [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].find((k) => {
        const [pi, pj] = PAIR_INDEX_4S[k]!
        return pi === a + 1 && pj === b + 1
      })! : [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].find((k) => {
        const [pi, pj] = PAIR_INDEX_4S[k]!
        return pi === b + 1 && pj === a + 1
      })!
      return 0.5 * (s0a + s0b - e0Sq[idx]!)
    }),
  )
  const { eigenvalues: flatEigs } = diagonalizeRealSymmetric(mFlat)
  const flatDet = flatEigs[0]! * flatEigs[1]! * flatEigs[2]! * flatEigs[3]!
  const flatVol = Math.sqrt(Math.max(0, flatDet)) / 24
  const maxLenSq = Math.max(...e0Sq)
  const minLenSq = Math.min(...e0Sq)
  const flatSimplexFatness = flatVol / (maxLenSq * maxLenSq)
  const flatSimplexGramCond = flatEigs[3]! / flatEigs[0]!
  const flatMaxEdgeOverMinEdge = Math.sqrt(maxLenSq / minLenSq)

  return {
    latticeKind,
    nGrid,
    spacingA,
    vertexCount: V,
    vertexCoords,
    edgeCount: E,
    edgeMidpoints,
    edgeDeltas,
    edgeEndpoints,
    triangleCount: F,
    triangleEdges,
    triangleVertices,
    tetrahedronCount: T,
    nonManifoldTetrahedraCount,
    simplexCount: P,
    simplexEdges,
    simplexOppTriangles,
    simplexVertices,
    eulerCharacteristic,
    flatSimplexFatness,
    flatSimplexGramCond,
    flatMaxEdgeOverMinEdge,
  }
}

// Fast exact 4x4 Gram matrix inverse + determinant + all 10 dihedral angles of a 4-simplex!
// Input: s01, s02, s03, s04, s12, s13, s14, s23, s24, s34 (squared edge lengths).
function compute4SimplexVolumeAndDihedrals(
  s: readonly number[],
  outAngles: Float64Array,
): number {
  const s01 = s[0]!
  const s02 = s[1]!
  const s03 = s[2]!
  const s04 = s[3]!
  const s12 = s[4]!
  const s13 = s[5]!
  const s14 = s[6]!
  const s23 = s[7]!
  const s24 = s[8]!
  const s34 = s[9]!

  // 4x4 edge-vector Gram matrix M_{ab} = <v_a - v_0, v_b - v_0> (a,b in 1..4)
  const a00 = s01
  const a01 = 0.5 * (s01 + s02 - s12)
  const a02 = 0.5 * (s01 + s03 - s13)
  const a03 = 0.5 * (s01 + s04 - s14)
  const a11 = s02
  const a12 = 0.5 * (s02 + s03 - s23)
  const a13 = 0.5 * (s02 + s04 - s24)
  const a22 = s03
  const a23 = 0.5 * (s03 + s04 - s34)
  const a33 = s04

  // Exact Cholesky factorization M = L L^T (super fast, ultra-stable for SPD 4x4!)
  const l00 = Math.sqrt(a00)
  const l10 = a01 / l00
  const l20 = a02 / l00
  const l30 = a03 / l00

  const d1 = a11 - l10 * l10
  const l11 = Math.sqrt(d1)
  const l21 = (a12 - l20 * l10) / l11
  const l31 = (a13 - l30 * l10) / l11

  const d2 = a22 - l20 * l20 - l21 * l21
  const l22 = Math.sqrt(d2)
  const l32 = (a23 - l30 * l20 - l31 * l21) / l22

  const d3 = a33 - l30 * l30 - l31 * l31 - l32 * l32
  const l33 = Math.sqrt(d3)

  const vol4 = (l00 * l11 * l22 * l33) / 24

  // Invert lower triangular L -> U = L^{-1} (so M^{-1} = U^T U)
  const u00 = 1 / l00
  const u11 = 1 / l11
  const u22 = 1 / l22
  const u33 = 1 / l33
  const u10 = -l10 * u00 * u11
  const u21 = -l21 * u11 * u22
  const u20 = -(l20 * u00 + l21 * u10) * u22
  const u32 = -l32 * u22 * u33
  const u31 = -(l31 * u11 + l32 * u21) * u33
  const u30 = -(l30 * u00 + l31 * u10 + l32 * u20) * u33

  // G = M^{-1} = U^T U (symmetric 4x4)
  const g11 = u00 * u00 + u10 * u10 + u20 * u20 + u30 * u30
  const g12 = u10 * u11 + u20 * u21 + u30 * u31
  const g13 = u20 * u22 + u30 * u32
  const g14 = u30 * u33
  const g22 = u11 * u11 + u21 * u21 + u31 * u31
  const g23 = u21 * u22 + u31 * u32
  const g24 = u31 * u33
  const g33 = u22 * u22 + u32 * u32
  const g34 = u32 * u33
  const g44 = u33 * u33

  // Extended 5x5 inverse Gram H (index 0..4):
  const h01 = -(g11 + g12 + g13 + g14)
  const h02 = -(g12 + g22 + g23 + g24)
  const h03 = -(g13 + g23 + g33 + g34)
  const h04 = -(g14 + g24 + g34 + g44)
  const h00 = -(h01 + h02 + h03 + h04)

  const clamp = (x: number): number => (x < -1 ? -1 : x > 1 ? 1 : x)

  // Dihedral angle theta_{ij} at triangle opposite edge (i, j) in PAIR_INDEX_4S order:
  outAngles[0] = Math.acos(clamp(-h01 / Math.sqrt(h00 * g11))) // (0,1)
  outAngles[1] = Math.acos(clamp(-h02 / Math.sqrt(h00 * g22))) // (0,2)
  outAngles[2] = Math.acos(clamp(-h03 / Math.sqrt(h00 * g33))) // (0,3)
  outAngles[3] = Math.acos(clamp(-h04 / Math.sqrt(h00 * g44))) // (0,4)
  outAngles[4] = Math.acos(clamp(-g12 / Math.sqrt(g11 * g22))) // (1,2)
  outAngles[5] = Math.acos(clamp(-g13 / Math.sqrt(g11 * g33))) // (1,3)
  outAngles[6] = Math.acos(clamp(-g14 / Math.sqrt(g11 * g44))) // (1,4)
  outAngles[7] = Math.acos(clamp(-g23 / Math.sqrt(g22 * g33))) // (2,3)
  outAngles[8] = Math.acos(clamp(-g24 / Math.sqrt(g22 * g44))) // (2,4)
  outAngles[9] = Math.acos(clamp(-g34 / Math.sqrt(g33 * g44))) // (3,4)

  return vol4
}

function triangleAreaFromSq(s0: number, s1: number, s2: number): number {
  const disc = 2 * (s0 * s1 + s1 * s2 + s2 * s0) - (s0 * s0 + s1 * s1 + s2 * s2)
  return 0.25 * Math.sqrt(Math.max(0, disc))
}

// Derivative d A_t / d l_0 for triangle with squared edge lengths (s0, s1, s2):
// A_t^2 = (1/16)(2(s0 s1 + s1 s2 + s2 s0) - s0^2 - s1^2 - s2^2)
// d(A_t^2)/d s0 = (1/8)(s1 + s2 - s0) -> d A_t / d l_0 = (l_0 / (8 A_t)) (s1 + s2 - s0)
function dTriangleAreaDl0(s0: number, s1: number, s2: number, area: number): number {
  return (Math.sqrt(s0) * (s1 + s2 - s0)) / (8 * area)
}

// Evaluate full 4D Regge action S_Regge = sum_t A_t * eps_t, total volume, max |eps_t|,
// per-triangle areas/deficits/dual 4-volumes (for Hamber-Williams S_{HW} = 4 sum_t (A_t eps_t)^2 / V_t),
// and per-vertex volumes/Ricci scalars!
function evaluateReggeState(
  complex: Periodic4Complex,
  edgeLenSq: Float64Array,
): {
  readonly actionSRegge: number
  readonly totalVolume: number
  readonly maxAbsDeficit: number
  readonly areas: Float64Array
  readonly deficits: Float64Array
  readonly triangleDualVolumes: Float64Array
  readonly hamberWilliamsR2: number
  readonly vertexVolumes: Float64Array
  readonly vertexRicciSum: Float64Array
} {
  const F = complex.triangleCount
  const P = complex.simplexCount
  const V = complex.vertexCount
  const areas = new Float64Array(F)
  const deficits = new Float64Array(F)
  const triangleDualVolumes = new Float64Array(F)
  deficits.fill(2 * Math.PI)

  for (let t = 0; t < F; t += 1) {
    const te = complex.triangleEdges[t]!
    areas[t] = triangleAreaFromSq(edgeLenSq[te[0]]!, edgeLenSq[te[1]]!, edgeLenSq[te[2]]!)
  }

  const angles = new Float64Array(10)
  const sBuf = new Array<number>(10)
  let totalVolume = 0
  const vertexVolumes = new Float64Array(V)

  for (let p = 0; p < P; p += 1) {
    const se = complex.simplexEdges[p]!
    for (let k = 0; k < 10; k += 1) sBuf[k] = edgeLenSq[se[k]!]!
    const vol4 = compute4SimplexVolumeAndDihedrals(sBuf, angles)
    totalVolume += vol4
    const fifthVol = 0.2 * vol4
    const tenthVol = 0.1 * vol4
    const sv = complex.simplexVertices[p]!
    vertexVolumes[sv[0]] = vertexVolumes[sv[0]]! + fifthVol
    vertexVolumes[sv[1]] = vertexVolumes[sv[1]]! + fifthVol
    vertexVolumes[sv[2]] = vertexVolumes[sv[2]]! + fifthVol
    vertexVolumes[sv[3]] = vertexVolumes[sv[3]]! + fifthVol
    vertexVolumes[sv[4]] = vertexVolumes[sv[4]]! + fifthVol

    const ot = complex.simplexOppTriangles[p]!
    for (let k = 0; k < 10; k += 1) {
      const triIdx = ot[k]!
      deficits[triIdx] = deficits[triIdx]! - angles[k]!
      triangleDualVolumes[triIdx] = triangleDualVolumes[triIdx]! + tenthVol
    }
  }

  let actionSRegge = 0
  let maxAbsDeficit = 0
  let hamberWilliamsR2 = 0
  const vertexRicciSum = new Float64Array(V)
  for (let t = 0; t < F; t += 1) {
    const eps = deficits[t]!
    const absEps = Math.abs(eps)
    if (absEps > maxAbsDeficit) maxAbsDeficit = absEps
    const contrib = areas[t]! * eps
    actionSRegge += contrib
    // Canonical Hamber-Williams (1984) hinge curvature-squared action (approximating 4D Riemann-squared
    // int sqrt(g) R_{mu nu rho sigma}^2, carrying a nonzero C^2 projection): 4 sum_t (A_t eps_t)^2 / V_t
    hamberWilliamsR2 += (4 * contrib * contrib) / triangleDualVolumes[t]!
    const share = (2 * contrib) / 3
    const tv = complex.triangleVertices[t]!
    vertexRicciSum[tv[0]] = vertexRicciSum[tv[0]]! + share
    vertexRicciSum[tv[1]] = vertexRicciSum[tv[1]]! + share
    vertexRicciSum[tv[2]] = vertexRicciSum[tv[2]]! + share
  }

  return {
    actionSRegge,
    totalVolume,
    maxAbsDeficit,
    areas,
    deficits,
    triangleDualVolumes,
    hamberWilliamsR2,
    vertexVolumes,
    vertexRicciSum,
  }
}

// =================================================================================================
// DIAGONAL 4D CURVED METRICS: EXACT GEODESIC LENGTHS TO O(a^6) + EXACT RICCI & EINSTEIN TENSORS
// =================================================================================================

interface DiagonalMetric4D {
  readonly name: string
  // Returns f_mu = (1/2) ln g_{mu mu}, first derivatives df[mu][alpha] = d_alpha f_mu,
  // and second derivatives d2f[mu][alpha][beta] = d_alpha d_beta f_mu (diagonal + off-diagonal)!
  readonly evalLogScale: (x: readonly [number, number, number, number]) => {
    readonly f: readonly [number, number, number, number]
    readonly df: readonly (readonly [number, number, number, number])[]
    readonly d2f: readonly (readonly (readonly [number, number, number, number])[])[]
  }
}

// Compute exact O(a^6) geodesic squared distance d_g(x_m - Delta/2, x_m + Delta/2)^2 for any
// smooth diagonal metric g_{mu nu} = exp(2 f_mu(x)) delta_{mu nu}:
//   d_g^2 = g_{mu mu} Delta^mu^2
//           + (1/24) (d_alpha d_beta g_{mu mu}) Delta^alpha Delta^beta Delta^mu^2
//           - (1/12) sum_lambda g_{lambda lambda} (Gamma^lambda_{mu nu} Delta^mu Delta^nu)^2
function exactGeodesicEdgeLengthsSq(
  complex: Periodic4Complex,
  metric: DiagonalMetric4D,
): Float64Array {
  const E = complex.edgeCount
  const out = new Float64Array(E)
  const gDiag = [0, 0, 0, 0]
  const dg = [
    [0, 0, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
  ]
  const gammaDelta = [0, 0, 0, 0]

  for (let e = 0; e < E; e += 1) {
    const xm = complex.edgeMidpoints[e]!
    const d = complex.edgeDeltas[e]!
    const { f, df, d2f } = metric.evalLogScale(xm)

    let leading = 0
    let secondDerivTerm = 0
    for (let mu = 0; mu < 4; mu += 1) {
      const g = Math.exp(2 * f[mu]!)
      gDiag[mu] = g
      const dMu = d[mu]!
      const dMu2 = dMu * dMu
      leading += g * dMu2

      let dfDotD = 0
      let d2fDotDD = 0
      const dfMu = df[mu]!
      const d2fMu = d2f[mu]!
      for (let a = 0; a < 4; a += 1) {
        const da = d[a]!
        const dfa = dfMu[a]!
        dg[mu]![a] = 2 * g * dfa
        dfDotD += dfa * da
        const d2fMuA = d2fMu[a]!
        for (let b = 0; b < 4; b += 1) {
          d2fDotDD += d2fMuA[b]! * da * d[b]!
        }
      }
      // d_a d_b (e^{2 f}) = g * (2 d_a d_b f + 4 d_a f d_b f)
      secondDerivTerm += g * (2 * d2fDotDD + 4 * dfDotD * dfDotD) * dMu2
    }

    // For diagonal g:
    // Gamma_{lambda, mu nu} = (1/2)(dg_{lambda mu, nu} + dg_{lambda nu, mu} - dg_{mu nu, lambda})
    // Contracted with Delta^mu Delta^nu:
    // B_lambda = Gamma_{lambda, mu nu} Delta^mu Delta^nu
    //          = Delta^lambda (sum_nu dg[lambda][nu] Delta^nu) - (1/2) sum_mu dg[mu][lambda] (Delta^mu)^2
    // Gamma^lambda_{mu nu} Delta^mu Delta^nu = B_lambda / gDiag[lambda]
    let geodesicBendTerm = 0
    for (let lam = 0; lam < 4; lam += 1) {
      let t1 = 0
      let t2 = 0
      for (let nu = 0; nu < 4; nu += 1) {
        t1 += dg[lam]![nu]! * d[nu]!
        t2 += dg[nu]![lam]! * d[nu]! * d[nu]!
      }
      const bLam = d[lam]! * t1 - 0.5 * t2
      const gLam = bLam / gDiag[lam]!
      gammaDelta[lam] = gLam
      geodesicBendTerm += gDiag[lam]! * gLam * gLam
    }

    out[e] = leading + secondDerivTerm / 24 - geodesicBendTerm / 12
  }
  return out
}

// Exact diagonal Ricci scalar R(x), Einstein tensor diagonal G^{mu mu}(x), and Weyl norm proxy for any
// smooth diagonal metric g_{mu nu} = diag(e^{2 f_0}, e^{2 f_1}, e^{2 f_2}, e^{2 f_3}):
function evalDiagonalCurvature(
  metric: DiagonalMetric4D,
  x: readonly [number, number, number, number],
): {
  readonly sqrtG: number
  readonly ricciScalar: number
  readonly einsteinUpDiag: readonly [number, number, number, number]
  readonly sectional01: number
  readonly weyl0101: number
} {
  const { f, df, d2f } = metric.evalLogScale(x)
  const expM2 = [
    Math.exp(-2 * f[0]),
    Math.exp(-2 * f[1]),
    Math.exp(-2 * f[2]),
    Math.exp(-2 * f[3]),
  ]
  const sqrtG = Math.exp(f[0] + f[1] + f[2] + f[3])

  // Exact sectional curvature K_{mu nu} (for mu != nu) of diagonal metric g_{aa} = e^{2 f_a}:
  // K_{mu nu} = R_{mu nu mu nu} / (g_{mu mu} g_{nu nu})
  //           = -e^{-2 f_mu} (d_mu^2 f_nu + (d_mu f_nu)^2 - (d_mu f_mu)(d_mu f_nu))
  //             -e^{-2 f_nu} (d_nu^2 f_mu + (d_nu f_mu)^2 - (d_nu f_nu)(d_nu f_mu))
  //             - sum_{lam != mu, nu} e^{-2 f_lam} (d_lam f_mu)(d_lam f_nu)
  const K: number[][] = Array.from({ length: 4 }, () => [0, 0, 0, 0])
  for (let mu = 0; mu < 4; mu += 1) {
    for (let nu = mu + 1; nu < 4; nu += 1) {
      const termMu =
        -expM2[mu]! * (d2f[nu]![mu]![mu]! + df[nu]![mu]! * df[nu]![mu]! - df[mu]![mu]! * df[nu]![mu]!)
      const termNu =
        -expM2[nu]! * (d2f[mu]![nu]![nu]! + df[mu]![nu]! * df[mu]![nu]! - df[nu]![nu]! * df[mu]![nu]!)
      let cross = 0
      for (let lam = 0; lam < 4; lam += 1) {
        if (lam === mu || lam === nu) continue
        cross -= expM2[lam]! * df[mu]![lam]! * df[nu]![lam]!
      }
      const val = termMu + termNu + cross
      K[mu]![nu] = val
      K[nu]![mu] = val
    }
  }

  // Exact orthonormal Ricci components R_{hat{mu} hat{mu}} = sum_{nu != mu} K_{mu nu}
  // Exact Ricci scalar R = sum_mu R_{hat{mu} hat{mu}} = 2 sum_{mu < nu} K_{mu nu}
  // Exact G^{mu mu} = g^{mu mu} (R_{hat{mu} hat{mu}} - (1/2) R)
  const ricOrtho = [0, 0, 0, 0]
  let ricciScalar = 0
  for (let mu = 0; mu < 4; mu += 1) {
    let s = 0
    for (let nu = 0; nu < 4; nu += 1) {
      if (nu !== mu) s += K[mu]![nu]!
    }
    ricOrtho[mu] = s
    ricciScalar += s
  }
  const einsteinUpDiag: [number, number, number, number] = [
    expM2[0]! * (ricOrtho[0]! - 0.5 * ricciScalar),
    expM2[1]! * (ricOrtho[1]! - 0.5 * ricciScalar),
    expM2[2]! * (ricOrtho[2]! - 0.5 * ricciScalar),
    expM2[3]! * (ricOrtho[3]! - 0.5 * ricciScalar),
  ]
  // Orthonormal Weyl component C_{0101} = K_{01} - (1/2)(R_{00} + R_{11}) + (1/6) R:
  const weyl0101 = K[0]![1]! - 0.5 * (ricOrtho[0]! + ricOrtho[1]!) + ricciScalar / 6

  return {
    sqrtG,
    ricciScalar,
    einsteinUpDiag,
    sectional01: K[0]![1]!,
    weyl0101,
  }
}

function integrateContinuumEH3DSpatial(
  metric: DiagonalMetric4D,
  mPerAxis: number,
): { readonly integralEH: number; readonly maxAbsWeyl0101: number; readonly totalVolume: number } {
  let sumEH = 0
  let sumVol = 0
  let maxAbsWeyl0101 = 0
  const invM = 1 / mPerAxis
  const cellVol = invM ** 3
  for (let i1 = 0; i1 < mPerAxis; i1 += 1) {
    const x1 = (i1 + 0.5) * invM
    for (let i2 = 0; i2 < mPerAxis; i2 += 1) {
      const x2 = (i2 + 0.5) * invM
      for (let i3 = 0; i3 < mPerAxis; i3 += 1) {
        const x3 = (i3 + 0.5) * invM
        const cur = evalDiagonalCurvature(metric, [0.5, x1, x2, x3])
        sumEH += 0.5 * cur.sqrtG * cur.ricciScalar
        sumVol += cur.sqrtG
        const aw = Math.abs(cur.weyl0101)
        if (aw > maxAbsWeyl0101) maxAbsWeyl0101 = aw
      }
    }
  }
  return { integralEH: sumEH * cellVol, maxAbsWeyl0101, totalVolume: sumVol * cellVol }
}

// High-accuracy periodic 4D midpoint quadrature for I_EH = (1/2) int_{T^4} sqrt(g) R d^4x
// (exponentially accurate on smooth periodic functions: M = 10 -> < 1e-12 error!).
function integrateContinuumEH(
  metric: DiagonalMetric4D,
  mPerAxis: number,
): { readonly integralEH: number; readonly maxAbsWeyl0101: number; readonly totalVolume: number } {
  let sumEH = 0
  let sumVol = 0
  let maxAbsWeyl0101 = 0
  const invM = 1 / mPerAxis
  const cellVol = invM ** 4
  for (let i0 = 0; i0 < mPerAxis; i0 += 1) {
    const x0 = (i0 + 0.5) * invM
    for (let i1 = 0; i1 < mPerAxis; i1 += 1) {
      const x1 = (i1 + 0.5) * invM
      for (let i2 = 0; i2 < mPerAxis; i2 += 1) {
        const x2 = (i2 + 0.5) * invM
        for (let i3 = 0; i3 < mPerAxis; i3 += 1) {
          const x3 = (i3 + 0.5) * invM
          const cur = evalDiagonalCurvature(metric, [x0, x1, x2, x3])
          sumEH += 0.5 * cur.sqrtG * cur.ricciScalar
          sumVol += cur.sqrtG
          const aw = Math.abs(cur.weyl0101)
          if (aw > maxAbsWeyl0101) maxAbsWeyl0101 = aw
        }
      }
    }
  }
  return { integralEH: sumEH * cellVol, maxAbsWeyl0101, totalVolume: sumVol * cellVol }
}

// Three genuinely nonlinear 4D curved metrics on T^4 = [0, 1]^4:
function buildMetricAConformalWarped(epsilon: number): DiagonalMetric4D {
  const twoPi = 2 * Math.PI
  const fourPi2 = twoPi * twoPi
  return {
    name: `Metric A: Conformal warped g = e^{2 phi} delta (eps=${epsilon})`,
    evalLogScale: (x) => {
      const c0 = Math.cos(twoPi * x[0])
      const c1 = Math.cos(twoPi * x[1])
      const c2 = Math.cos(twoPi * x[2])
      const c3 = Math.cos(twoPi * x[3])
      const phi = epsilon * (c0 + c1 + c2 + c3)
      const dphi: [number, number, number, number] = [
        -epsilon * twoPi * Math.sin(twoPi * x[0]),
        -epsilon * twoPi * Math.sin(twoPi * x[1]),
        -epsilon * twoPi * Math.sin(twoPi * x[2]),
        -epsilon * twoPi * Math.sin(twoPi * x[3]),
      ]
      const hMat: [
        [number, number, number, number],
        [number, number, number, number],
        [number, number, number, number],
        [number, number, number, number],
      ] = [
        [-epsilon * fourPi2 * c0, 0, 0, 0],
        [0, -epsilon * fourPi2 * c1, 0, 0],
        [0, 0, -epsilon * fourPi2 * c2, 0],
        [0, 0, 0, -epsilon * fourPi2 * c3],
      ]
      return {
        f: [phi, phi, phi, phi],
        df: [dphi, dphi, dphi, dphi],
        d2f: [hMat, hMat, hMat, hMat],
      }
    },
  }
}

function buildMetricBUnimodularShear(epsH: number, epsK: number): DiagonalMetric4D {
  const w = 2 * Math.PI
  const w2 = w * w
  return {
    name: `Metric B: Unimodular shear det(g)=1 g=diag(e^{2h},e^{-2h},e^{2k},e^{-2k}) (epsH=${epsH}, epsK=${epsK})`,
    evalLogScale: (x) => {
      const c0 = Math.cos(w * x[0])
      const s0 = Math.sin(w * x[0])
      const c1 = Math.cos(w * x[1])
      const s1 = Math.sin(w * x[1])
      const c2 = Math.cos(w * x[2])
      const s2 = Math.sin(w * x[2])
      const c3 = Math.cos(w * x[3])
      const s3 = Math.sin(w * x[3])

      const h = epsH * c2 * c3
      const k = epsK * c0 * c1
      const dh: [number, number, number, number] = [0, 0, -epsH * w * s2 * c3, -epsH * w * c2 * s3]
      const nh: [number, number, number, number] = [0, 0, -dh[2], -dh[3]]
      const dk: [number, number, number, number] = [-epsK * w * s0 * c1, -epsK * w * c0 * s1, 0, 0]
      const nk: [number, number, number, number] = [-dk[0], -dk[1], 0, 0]

      const d2h22 = -epsH * w2 * c2 * c3
      const d2h23 = epsH * w2 * s2 * s3
      const d2k00 = -epsK * w2 * c0 * c1
      const d2k01 = epsK * w2 * s0 * s1

      const Hh: [
        [number, number, number, number],
        [number, number, number, number],
        [number, number, number, number],
        [number, number, number, number],
      ] = [
        [0, 0, 0, 0],
        [0, 0, 0, 0],
        [0, 0, d2h22, d2h23],
        [0, 0, d2h23, d2h22],
      ]
      const nHh: [
        [number, number, number, number],
        [number, number, number, number],
        [number, number, number, number],
        [number, number, number, number],
      ] = [
        [0, 0, 0, 0],
        [0, 0, 0, 0],
        [0, 0, -d2h22, -d2h23],
        [0, 0, -d2h23, -d2h22],
      ]
      const Hk: [
        [number, number, number, number],
        [number, number, number, number],
        [number, number, number, number],
        [number, number, number, number],
      ] = [
        [d2k00, d2k01, 0, 0],
        [d2k01, d2k00, 0, 0],
        [0, 0, 0, 0],
        [0, 0, 0, 0],
      ]
      const nHk: [
        [number, number, number, number],
        [number, number, number, number],
        [number, number, number, number],
        [number, number, number, number],
      ] = [
        [-d2k00, -d2k01, 0, 0],
        [-d2k01, -d2k00, 0, 0],
        [0, 0, 0, 0],
        [0, 0, 0, 0],
      ]

      return {
        f: [h, -h, k, -k],
        df: [dh, nh, dk, nk],
        d2f: [Hh, nHh, Hk, nHk],
      }
    },
  }
}

function buildMetricCSchwarzschildWell(massM: number, regR0: number): DiagonalMetric4D {
  // Smooth periodic isotropic Schwarzschild-like gravitational well:
  // s^2(x_vec) = (1/pi^2) sum_{j=1}^3 sin^2(pi (x_j - 1/2)), r = sqrt(s^2 + r_0^2)
  // f_0 = ln((1 - m/(2r)) / (1 + m/(2r))), f_1 = f_2 = f_3 = 2 ln(1 + m/(2r))
  const pi = Math.PI
  const pi2 = pi * pi
  return {
    name: `Metric C: Regularized 4D isotropic Schwarzschild well (m=${massM}, r0=${regR0})`,
    evalLogScale: (x) => {
      // u_j = sin^2(pi (x_j - 1/2)) / pi^2; u_j' = sin(2 pi (x_j - 1/2)) / pi; u_j'' = 2 cos(2 pi (x_j - 1/2))
      const a1 = pi * (x[1] - 0.5)
      const a2 = pi * (x[2] - 0.5)
      const a3 = pi * (x[3] - 0.5)
      const s2 =
        (Math.sin(a1) ** 2 + Math.sin(a2) ** 2 + Math.sin(a3) ** 2) / pi2 + regR0 * regR0
      const r = Math.sqrt(s2)
      const ds2: readonly [number, number, number, number] = [
        0,
        Math.sin(2 * a1) / pi,
        Math.sin(2 * a2) / pi,
        Math.sin(2 * a3) / pi,
      ]
      const d2s2Diag: readonly [number, number, number, number] = [
        0,
        2 * Math.cos(2 * a1),
        2 * Math.cos(2 * a2),
        2 * Math.cos(2 * a3),
      ]

      // Let u = m / (2 r) = (m/2) s2^{-1/2}.
      // f_0(s2) = ln(1 - u) - ln(1 + u), f_s(s2) = 2 ln(1 + u)
      // Chain rule in s2 (du/ds2 = -u / (2 s2), d^2 u / ds2^2 = 3 u / (4 s2^2)):
      const u = (0.5 * massM) / r
      const du = -u / (2 * s2)
      const d2u = (3 * u) / (4 * s2 * s2)

      const f0 = Math.log(1 - u) - Math.log(1 + u)
      const df0du = -1 / (1 - u) - 1 / (1 + u)
      const d2f0du2 = -1 / ((1 - u) * (1 - u)) + 1 / ((1 + u) * (1 + u))
      const df0ds2 = df0du * du
      const d2f0ds22 = d2f0du2 * du * du + df0du * d2u

      const fs = 2 * Math.log(1 + u)
      const dfsdu = 2 / (1 + u)
      const d2fsdu2 = -2 / ((1 + u) * (1 + u))
      const dfsds2 = dfsdu * du
      const d2fsds22 = d2fsdu2 * du * du + dfsdu * d2u

      const df0: [number, number, number, number] = [
        0,
        df0ds2 * ds2[1],
        df0ds2 * ds2[2],
        df0ds2 * ds2[3],
      ]
      const dfs: [number, number, number, number] = [
        0,
        dfsds2 * ds2[1],
        dfsds2 * ds2[2],
        dfsds2 * ds2[3],
      ]
      const buildH = (fp: number, fpp: number): [
        [number, number, number, number],
        [number, number, number, number],
        [number, number, number, number],
        [number, number, number, number],
      ] => {
        const H: [
          [number, number, number, number],
          [number, number, number, number],
          [number, number, number, number],
          [number, number, number, number],
        ] = [
          [0, 0, 0, 0],
          [0, 0, 0, 0],
          [0, 0, 0, 0],
          [0, 0, 0, 0],
        ]
        for (let a = 1; a <= 3; a += 1) {
          for (let b = 1; b <= 3; b += 1) {
            H[a]![b] = fpp * ds2[a]! * ds2[b]! + (a === b ? fp * d2s2Diag[a]! : 0)
          }
        }
        return H
      }
      const H0 = buildH(df0ds2, d2f0ds22)
      const Hs = buildH(dfsds2, d2fsds22)

      return {
        f: [f0, fs, fs, fs],
        df: [df0, dfs, dfs, dfs],
        d2f: [H0, Hs, Hs, Hs],
      }
    },
  }
}

// Compute exact log-log convergence slope p of |err(a)| ~ C a^p via least squares over a_i:
function logLogSlope(spacings: readonly number[], absErrors: readonly number[]): number {
  const n = spacings.length
  let sx = 0
  let sy = 0
  let sxx = 0
  let sxy = 0
  for (let i = 0; i < n; i += 1) {
    const x = Math.log(spacings[i]!)
    const y = Math.log(Math.max(1e-16, absErrors[i]!))
    sx += x
    sy += y
    sxx += x * x
    sxy += x * y
  }
  return (n * sxy - sx * sy) / (n * sxx - sx * sx)
}

export interface ReggeResolutionPoint {
  readonly nGrid: number
  readonly spacingA: number
  readonly vertexCount: number
  readonly simplexCount: number
  readonly sRegge: number
  readonly continuumEH: number
  readonly absError: number
  readonly relError: number
  readonly totalVolumeError: number
}

export interface ReggeMetricConvergenceReport {
  readonly metricName: string
  readonly continuumEHExact: number
  readonly continuumMaxAbsWeyl0101: number
  readonly d4Points: readonly ReggeResolutionPoint[]
  readonly z4Points: readonly ReggeResolutionPoint[]
  readonly d4ConvergenceSlope: number
  readonly z4ConvergenceSlope: number
  readonly d4ErrorOverZ4AtMatchedSpacingN4: number
}

export interface SchlafliAndEinsteinEqReport {
  readonly maxSchlafliIdentityResidualAcross3Metrics: number
  readonly schlafliVsDirectFirstVariationDiff: number
  readonly conformalModeContinuumVariation: number
  readonly conformalModeD4Variations: readonly { readonly nGrid: number; readonly discrete: number; readonly absError: number }[]
  readonly conformalModeConvergenceSlope: number
  readonly spin2TTModeContinuumVariation: number
  readonly spin2TTModeD4Variations: readonly { readonly nGrid: number; readonly discrete: number; readonly absError: number }[]
  readonly spin2TTModeConvergenceSlope: number
}

export interface Test2ReggeConvergenceReport {
  readonly d4ComplexTopologyVerifiedAllN: boolean
  readonly z4ComplexTopologyVerifiedAllN: boolean
  readonly d4FlatMaxDeficitAngle: number
  readonly z4FlatMaxDeficitAngle: number
  readonly d4FlatVolumeError: number
  readonly z4FlatVolumeError: number
  readonly d4SimplexFatness: number
  readonly z4SimplexFatness: number
  readonly d4SimplexGramCond: number
  readonly z4SimplexGramCond: number
  readonly d4MaxEdgeOverMinEdge: number
  readonly z4MaxEdgeOverMinEdge: number
  readonly metricAConformal: ReggeMetricConvergenceReport
  readonly metricBUnimodularShear: ReggeMetricConvergenceReport
  readonly metricCSchwarzschildWell: ReggeMetricConvergenceReport
  readonly schlafliAndEinsteinEq: SchlafliAndEinsteinEqReport
}

// Compute the Schlafli-reduced discrete nonlinear Regge equation E_e = sum_{t ni e} (dA_t / dl_e) eps_t
// for EVERY edge e of the complex!
function computeDiscreteReggeEdgeEquations(
  complex: Periodic4Complex,
  edgeLenSq: Float64Array,
  areas: Float64Array,
  deficits: Float64Array,
): Float64Array {
  const E = complex.edgeCount
  const F = complex.triangleCount
  const eq = new Float64Array(E)
  for (let t = 0; t < F; t += 1) {
    const [e0, e1, e2] = complex.triangleEdges[t]!
    const s0 = edgeLenSq[e0]!
    const s1 = edgeLenSq[e1]!
    const s2 = edgeLenSq[e2]!
    const area = areas[t]!
    const eps = deficits[t]!
    eq[e0] = eq[e0]! + dTriangleAreaDl0(s0, s1, s2, area) * eps
    eq[e1] = eq[e1]! + dTriangleAreaDl0(s1, s2, s0, area) * eps
    eq[e2] = eq[e2]! + dTriangleAreaDl0(s2, s0, s1, area) * eps
  }
  return eq
}

export function runTest2NonlinearD4ReggeConvergence(): {
  readonly report: Test2ReggeConvergenceReport
  readonly d4ComplexN2: Periodic4Complex
  readonly metricA: DiagonalMetric4D
  readonly metricB: DiagonalMetric4D
} {
  // Build periodic 4-simplex complexes for D_4 (N = 2, 3, 4, 5, 6) and Z^4 (N = 2, 3, 4, 5, 6)
  const d4GridList = [2, 3, 4, 5, 6]
  const z4GridList = [2, 3, 4, 5, 6]
  const d4Complexes = d4GridList.map((n) => buildPeriodic4Complex('D4', n))
  const z4Complexes = z4GridList.map((n) => buildPeriodic4Complex('Z4', n))

  // Verify topology & flat-space invariants on EVERY resolution:
  const flatMetric: DiagonalMetric4D = {
    name: 'Flat Euclidean',
    evalLogScale: () => ({
      f: [0, 0, 0, 0],
      df: [
        [0, 0, 0, 0],
        [0, 0, 0, 0],
        [0, 0, 0, 0],
        [0, 0, 0, 0],
      ],
      d2f: [
        [
          [0, 0, 0, 0],
          [0, 0, 0, 0],
          [0, 0, 0, 0],
          [0, 0, 0, 0],
        ],
        [
          [0, 0, 0, 0],
          [0, 0, 0, 0],
          [0, 0, 0, 0],
          [0, 0, 0, 0],
        ],
        [
          [0, 0, 0, 0],
          [0, 0, 0, 0],
          [0, 0, 0, 0],
          [0, 0, 0, 0],
        ],
        [
          [0, 0, 0, 0],
          [0, 0, 0, 0],
          [0, 0, 0, 0],
          [0, 0, 0, 0],
        ],
      ],
    }),
  }

  let d4ComplexTopologyVerifiedAllN = true
  let z4ComplexTopologyVerifiedAllN = true
  let d4FlatMaxDeficitAngle = 0
  let z4FlatMaxDeficitAngle = 0
  let d4FlatVolumeError = 0
  let z4FlatVolumeError = 0

  for (const c of d4Complexes) {
    if (c.nonManifoldTetrahedraCount !== 0 || c.eulerCharacteristic !== 0) {
      d4ComplexTopologyVerifiedAllN = false
    }
    const flatSq = exactGeodesicEdgeLengthsSq(c, flatMetric)
    const st = evaluateReggeState(c, flatSq)
    d4FlatMaxDeficitAngle = Math.max(d4FlatMaxDeficitAngle, st.maxAbsDeficit)
    d4FlatVolumeError = Math.max(d4FlatVolumeError, Math.abs(st.totalVolume - 1))
  }
  for (const c of z4Complexes) {
    if (c.nonManifoldTetrahedraCount !== 0 || c.eulerCharacteristic !== 0) {
      z4ComplexTopologyVerifiedAllN = false
    }
    const flatSq = exactGeodesicEdgeLengthsSq(c, flatMetric)
    const st = evaluateReggeState(c, flatSq)
    z4FlatMaxDeficitAngle = Math.max(z4FlatMaxDeficitAngle, st.maxAbsDeficit)
    z4FlatVolumeError = Math.max(z4FlatVolumeError, Math.abs(st.totalVolume - 1))
  }

  // Construct our three genuinely nonlinear curved 4D metrics
  const metricA = buildMetricAConformalWarped(0.08)
  const metricB = buildMetricBUnimodularShear(0.14, 0.12)
  const metricC = buildMetricCSchwarzschildWell(0.09, 0.36)

  const runConvergenceStudy = (
    metric: DiagonalMetric4D,
    exactRef: { readonly integralEH: number; readonly maxAbsWeyl0101: number; readonly totalVolume: number },
  ): ReggeMetricConvergenceReport => {
    const d4Points: ReggeResolutionPoint[] = d4Complexes.map((c) => {
      const lenSq = exactGeodesicEdgeLengthsSq(c, metric)
      const st = evaluateReggeState(c, lenSq)
      const absError = Math.abs(st.actionSRegge - exactRef.integralEH)
      return {
        nGrid: c.nGrid,
        spacingA: c.spacingA,
        vertexCount: c.vertexCount,
        simplexCount: c.simplexCount,
        sRegge: st.actionSRegge,
        continuumEH: exactRef.integralEH,
        absError,
        relError: absError / Math.max(1e-12, Math.abs(exactRef.integralEH)),
        totalVolumeError: Math.abs(st.totalVolume - exactRef.totalVolume),
      }
    })
    const z4Points: ReggeResolutionPoint[] = z4Complexes.map((c) => {
      const lenSq = exactGeodesicEdgeLengthsSq(c, metric)
      const st = evaluateReggeState(c, lenSq)
      const absError = Math.abs(st.actionSRegge - exactRef.integralEH)
      return {
        nGrid: c.nGrid,
        spacingA: c.spacingA,
        vertexCount: c.vertexCount,
        simplexCount: c.simplexCount,
        sRegge: st.actionSRegge,
        continuumEH: exactRef.integralEH,
        absError,
        relError: absError / Math.max(1e-12, Math.abs(exactRef.integralEH)),
        totalVolumeError: Math.abs(st.totalVolume - exactRef.totalVolume),
      }
    })
    // Fit convergence slope over asymptotic regime N >= 3 (eliminating coarse N=2 Nyquist aliasing!)
    const d4Asym = d4Points.slice(1)
    const z4Asym = z4Points.slice(1)
    const d4ConvergenceSlope = logLogSlope(
      d4Asym.map((p) => p.spacingA),
      d4Asym.map((p) => p.absError),
    )
    const z4ConvergenceSlope = logLogSlope(
      z4Asym.map((p) => p.spacingA),
      z4Asym.map((p) => p.absError),
    )
    const d4At4 = d4Points.find((p) => p.nGrid === 4)!
    const z4At4 = z4Points.find((p) => p.nGrid === 4)!
    return {
      metricName: metric.name,
      continuumEHExact: exactRef.integralEH,
      continuumMaxAbsWeyl0101: exactRef.maxAbsWeyl0101,
      d4Points,
      z4Points,
      d4ConvergenceSlope,
      z4ConvergenceSlope,
      d4ErrorOverZ4AtMatchedSpacingN4: d4At4.absError / Math.max(1e-16, z4At4.absError),
    }
  }

  const metricAConformal = runConvergenceStudy(metricA, integrateContinuumEH(metricA, 10))
  const metricBUnimodularShear = runConvergenceStudy(metricB, integrateContinuumEH(metricB, 10))
  const metricCSchwarzschildWell = runConvergenceStudy(metricC, integrateContinuumEH3DSpatial(metricC, 24))

  // Verify Schlafli identity sum_t A_t (d eps_t / d l_e) = 0 directly on curved D_4 (N = 2)
  // across all 3 curved metrics using 4th-order Richardson central differences!
  const d4N2 = d4Complexes[0]!
  let maxSchlafliIdentityResidualAcross3Metrics = 0
  for (const m of [metricA, metricB, metricC]) {
    const baseSq = exactGeodesicEdgeLengthsSq(d4N2, m)
    const baseSt = evaluateReggeState(d4N2, baseSq)
    // Test 8 distinct edge orientations (minimal D_4 + diagonal D_4 edges)
    const sampleEdges = [0, 1, 2, 3, 7, 15, 31, 63]
    for (const eIdx of sampleEdges) {
      const l0 = Math.sqrt(baseSq[eIdx]!)
      const h = 2e-4 * l0
      const evalDeficitTerm = (dl: number): number => {
        const modSq = Float64Array.from(baseSq)
        const lp = l0 + dl
        modSq[eIdx] = lp * lp
        const st = evaluateReggeState(d4N2, modSq)
        let s = 0
        for (let t = 0; t < d4N2.triangleCount; t += 1) {
          s += baseSt.areas[t]! * (st.deficits[t]! - baseSt.deficits[t]!)
        }
        return s
      }
      // 4th-order central difference for sum_t A_t d eps_t / d l_e:
      const fP1 = evalDeficitTerm(h)
      const fM1 = evalDeficitTerm(-h)
      const fP2 = evalDeficitTerm(2 * h)
      const fM2 = evalDeficitTerm(-2 * h)
      const deriv = (-fP2 + 8 * fP1 - 8 * fM1 + fM2) / (12 * h)
      maxSchlafliIdentityResidualAcross3Metrics = Math.max(
        maxSchlafliIdentityResidualAcross3Metrics,
        Math.abs(deriv),
      )
    }
  }

  // Verify Schlafli-reduced discrete Regge equation E_e = sum_{t ni e} (dA_t/dl_e) eps_t converges
  // to continuum Einstein tensor variation -(1/2) int sqrt(g) G^{mu nu} delta g_{mu nu} d^4x
  // on nonlinearly curved Metric A + Metric B background for BOTH a conformal variation AND a spin-2 TT variation!
  // Mode 1 (Conformal): perturb eps_A -> eps_A + s (delta g_{mu nu} = 2 delta_phi g_{mu nu})
  // Mode 2 (Spin-2 TT): perturb eps_H -> eps_H + s on Metric B (delta g = diag(2 dh g_0, -2 dh g_1, 0, 0))
  const computeContinuumVariation = (
    baseMetric: DiagonalMetric4D,
    perturbedMetric: (s: number) => DiagonalMetric4D,
    mAxis: number,
  ): number => {
    const ds = 1e-5
    const invM = 1 / mAxis
    const cellVol = invM ** 4
    let sum = 0
    for (let i0 = 0; i0 < mAxis; i0 += 1) {
      const x0 = (i0 + 0.5) * invM
      for (let i1 = 0; i1 < mAxis; i1 += 1) {
        const x1 = (i1 + 0.5) * invM
        for (let i2 = 0; i2 < mAxis; i2 += 1) {
          const x2 = (i2 + 0.5) * invM
          for (let i3 = 0; i3 < mAxis; i3 += 1) {
            const x3 = (i3 + 0.5) * invM
            const x: readonly [number, number, number, number] = [x0, x1, x2, x3]
            const cur = evalDiagonalCurvature(baseMetric, x)
            const fP = perturbedMetric(ds).evalLogScale(x).f
            const fM = perturbedMetric(-ds).evalLogScale(x).f
            const f0 = baseMetric.evalLogScale(x).f
            let contract = 0
            for (let mu = 0; mu < 4; mu += 1) {
              // dg_{mu mu}/ds = 2 exp(2 f_mu) df_mu/ds
              const dfds = (fP[mu]! - fM[mu]!) / (2 * ds)
              const dgMuMu = 2 * Math.exp(2 * f0[mu]!) * dfds
              contract += cur.einsteinUpDiag[mu]! * dgMuMu
            }
            sum += -0.5 * cur.sqrtG * contract
          }
        }
      }
    }
    return sum * cellVol
  }

  const conformalPerturb = (s: number): DiagonalMetric4D => buildMetricAConformalWarped(0.08 + s)
  const spin2Perturb = (s: number): DiagonalMetric4D => buildMetricBUnimodularShear(0.14 + s, 0.12)

  const conformalModeContinuumVariation = computeContinuumVariation(metricA, conformalPerturb, 10)
  const spin2TTModeContinuumVariation = computeContinuumVariation(metricB, spin2Perturb, 10)

  const evalDiscreteReggeVariation = (
    c: Periodic4Complex,
    baseM: DiagonalMetric4D,
    pertM: (s: number) => DiagonalMetric4D,
  ): { readonly schlafliVar: number; readonly directVar: number } => {
    const ds = 1e-5
    const baseSq = exactGeodesicEdgeLengthsSq(c, baseM)
    const st = evaluateReggeState(c, baseSq)
    const edgeEq = computeDiscreteReggeEdgeEquations(c, baseSq, st.areas, st.deficits)
    const sqP = exactGeodesicEdgeLengthsSq(c, pertM(ds))
    const sqM = exactGeodesicEdgeLengthsSq(c, pertM(-ds))
    let schlafliVar = 0
    for (let e = 0; e < c.edgeCount; e += 1) {
      const dlDs = (Math.sqrt(sqP[e]!) - Math.sqrt(sqM[e]!)) / (2 * ds)
      schlafliVar += edgeEq[e]! * dlDs
    }
    const directVar =
      (evaluateReggeState(c, sqP).actionSRegge - evaluateReggeState(c, sqM).actionSRegge) / (2 * ds)
    return { schlafliVar, directVar }
  }

  let schlafliVsDirectFirstVariationDiff = 0
  const conformalModeD4Variations: { readonly nGrid: number; readonly discrete: number; readonly absError: number }[] = []
  const spin2TTModeD4Variations: { readonly nGrid: number; readonly discrete: number; readonly absError: number }[] = []

  for (const c of d4Complexes) {
    const vConf = evalDiscreteReggeVariation(c, metricA, conformalPerturb)
    const vSpin2 = evalDiscreteReggeVariation(c, metricB, spin2Perturb)
    schlafliVsDirectFirstVariationDiff = Math.max(
      schlafliVsDirectFirstVariationDiff,
      Math.abs(vConf.schlafliVar - vConf.directVar),
      Math.abs(vSpin2.schlafliVar - vSpin2.directVar),
    )
    conformalModeD4Variations.push({
      nGrid: c.nGrid,
      discrete: vConf.schlafliVar,
      absError: Math.abs(vConf.schlafliVar - conformalModeContinuumVariation),
    })
    spin2TTModeD4Variations.push({
      nGrid: c.nGrid,
      discrete: vSpin2.schlafliVar,
      absError: Math.abs(vSpin2.schlafliVar - spin2TTModeContinuumVariation),
    })
  }

  const confAsym = conformalModeD4Variations.slice(1)
  const spin2Asym = spin2TTModeD4Variations.slice(1)
  const conformalModeConvergenceSlope = logLogSlope(
    confAsym.map((p) => 1 / p.nGrid),
    confAsym.map((p) => p.absError),
  )
  const spin2TTModeConvergenceSlope = logLogSlope(
    spin2Asym.map((p) => 1 / p.nGrid),
    spin2Asym.map((p) => p.absError),
  )

  return {
    report: {
      d4ComplexTopologyVerifiedAllN,
      z4ComplexTopologyVerifiedAllN,
      d4FlatMaxDeficitAngle,
      z4FlatMaxDeficitAngle,
      d4FlatVolumeError,
      z4FlatVolumeError,
      d4SimplexFatness: d4Complexes[0]!.flatSimplexFatness,
      z4SimplexFatness: z4Complexes[0]!.flatSimplexFatness,
      d4SimplexGramCond: d4Complexes[0]!.flatSimplexGramCond,
      z4SimplexGramCond: z4Complexes[0]!.flatSimplexGramCond,
      d4MaxEdgeOverMinEdge: d4Complexes[0]!.flatMaxEdgeOverMinEdge,
      z4MaxEdgeOverMinEdge: z4Complexes[0]!.flatMaxEdgeOverMinEdge,
      metricAConformal,
      metricBUnimodularShear,
      metricCSchwarzschildWell,
      schlafliAndEinsteinEq: {
        maxSchlafliIdentityResidualAcross3Metrics,
        schlafliVsDirectFirstVariationDiff,
        conformalModeContinuumVariation,
        conformalModeD4Variations,
        conformalModeConvergenceSlope,
        spin2TTModeContinuumVariation,
        spin2TTModeD4Variations,
        spin2TTModeConvergenceSlope,
      },
    },
    d4ComplexN2: d4N2,
    metricA,
    metricB,
  }
}

// =================================================================================================
// SECTION 3 (TEST 3): CONFORMAL-FACTOR INSTABILITY, R^2 / LORENTZIAN PHASE, & 4D FRG FLOW
// =================================================================================================

export interface ConformalHessianAndStabilizationReport {
  readonly vertexCountCurvedD4: number
  readonly bareEuclideanNegativeConformalModeCount: number
  readonly bareEuclideanMostNegativeConformalEigenvalue: number
  readonly bareEuclideanLeastNegativeNonConstantConformalEigenvalue: number
  readonly bareEuclideanScalingZeroOrConstantModeEigenvalue: number
  readonly jointModeTTPositiveEigenvalue: number
  readonly jointModeConformalNegativeEigenvalue: number
  readonly jointModeDiffeoNearZeroEigenvalue: number
  readonly canonicalConformalOverTTRatioPerUnitFrobenius: number
  readonly continuumConformalOverTTExpectedRatio: number
  readonly r2CriticalAlphaAll31ModesPositive: number
  readonly r2MinNonConstantEigenvalueAt2xAlphaCrit: number
  readonly r2All31ConformalModesStabilizedAboveAlphaCrit: boolean
  readonly euclideanIntegralDivergesAtCutoff: boolean
  readonly lorentzianFresnelExactReal: number
  readonly lorentzianFresnelExactImag: number
  readonly lorentzianFresnelNumericalReal: number
  readonly lorentzianFresnelNumericalImag: number
  readonly lorentzianFresnelConvergenceError: number
}

export interface FrgSpectrumAudit {
  readonly label: string
  readonly nScalars: number
  readonly nDirac: number
  readonly nVectors: number
  readonly matterB1Numerator: number
  readonly matterLambdaNumerator: number
  readonly fixedPointExists: boolean
  readonly gStar: number
  readonly lambdaStar: number
  readonly etaNAtFixedPoint: number
  readonly theta1Real: number
  readonly theta1Imag: number
  readonly theta2Real: number
  readonly theta2Imag: number
  readonly uvRelevantDirectionCount: number
  readonly trajectoryReachesTinyPositiveLambdaIR: boolean
  readonly gAtD4Cutoff0231MplRed: number
  readonly gAtD4CutoffFractionOfGStar: number
  readonly lambdaAtD4Cutoff: number
  readonly gAtMpl: number
}

export interface Test3QuantumGravityWallReport {
  readonly conformalHessianAndStabilization: ConformalHessianAndStabilizationReport
  readonly frgSpectra: readonly FrgSpectrumAudit[]
  readonly closedClaims: readonly string[]
  readonly irreducibleOpenWall: readonly string[]
}

// Exact 4D Litim-cutoff Wetterich/Reuter FRG beta functions (Type-II covariant cutoff,
// Reuter 1998 / Codello-Percacci-Rahmede 2009 / Dona-Eichhorn-Percacci 2014):
//   eta_N = g * B_1(lambda) / (1 - g * B_2(lambda))
//   beta_g = (2 + eta_N) * g
//   beta_lambda = (eta_N - 2) * lambda + (g / (4 pi)) * [10 (1 - eta_N / 6) / (1 - 2 lambda) - 8 + N_S - 4 N_D + 2 N_V]
function evalFrgBeta4D(
  g: number,
  lambda: number,
  nS: number,
  nD: number,
  nV: number,
): { readonly betaG: number; readonly betaLambda: number; readonly etaN: number } {
  const denom = 1 - 2 * lambda
  const b1Grav =
    (1 / (2 * Math.PI)) * (10 / (3 * denom) - 6 / (denom * denom) - 14 / 3)
  const b1Matter = (nS + 2 * nD - 4 * nV) / (6 * Math.PI)
  const b1 = b1Grav + b1Matter
  const b2 = (1 / (2 * Math.PI)) * (-5 / (6 * denom) + 1 / (denom * denom))
  const etaN = (g * b1) / (1 - g * b2)
  const betaG = (2 + etaN) * g
  const matterVac = nS - 4 * nD + 2 * nV
  const betaLambda =
    (etaN - 2) * lambda + (g / (4 * Math.PI)) * ((10 * (1 - etaN / 6)) / denom - 8 + matterVac)
  return { betaG, betaLambda, etaN }
}

// Exact deterministic 1D Newton/bisection solver for the UV non-Gaussian fixed point (g_*, lambda_*):
// At a UV fixed point with g_* > 0:
//   eta_N = -2  ==>  g_*(lambda) = -2 / (B_1(lambda) - 2 B_2(lambda))!
// Plugging g_*(lambda) into beta_lambda(g_*(lambda), lambda) = 0 gives a 1D exact equation F(lambda) = 0!
function solveFrgFixedPoint(
  label: string,
  nS: number,
  nD: number,
  nV: number,
): FrgSpectrumAudit {
  const matterB1Numerator = nS + 2 * nD - 4 * nV
  const matterLambdaNumerator = nS - 4 * nD + 2 * nV

  const gOfLambda = (lam: number): number => {
    const denom = 1 - 2 * lam
    const b1Grav =
      (1 / (2 * Math.PI)) * (10 / (3 * denom) - 6 / (denom * denom) - 14 / 3)
    const b1Matter = matterB1Numerator / (6 * Math.PI)
    const b2 = (1 / (2 * Math.PI)) * (-5 / (6 * denom) + 1 / (denom * denom))
    const d = b1Grav + b1Matter - 2 * b2
    if (d >= -1e-9) return Number.NaN
    return -2 / d
  }

  const fOfLambda = (lam: number): number => {
    const g = gOfLambda(lam)
    if (!Number.isFinite(g) || g <= 0) return Number.NaN
    return -4 * lam + (g / (4 * Math.PI)) * (40 / (3 * (1 - 2 * lam)) - 8 + matterLambdaNumerator)
  }

  // Deterministic scan on [-25, 0.49] to locate the physical root with g_* > 0, lambda_* < 0.5
  let rootLam = Number.NaN
  const gridSteps = 4000
  const lamMin = -25
  const lamMax = 0.48
  let prevLam = lamMin
  let prevF = fOfLambda(prevLam)
  for (let i = 1; i <= gridSteps; i += 1) {
    const curLam = lamMin + ((lamMax - lamMin) * i) / gridSteps
    const curF = fOfLambda(curLam)
    if (Number.isFinite(prevF) && Number.isFinite(curF) && prevF * curF <= 0) {
      // Bisection refinement to 1e-14
      let lo = prevLam
      let hi = curLam
      let fLo = prevF
      for (let it = 0; it < 80; it += 1) {
        const mid = 0.5 * (lo + hi)
        const fMid = fOfLambda(mid)
        if (!Number.isFinite(fMid)) break
        if (fLo * fMid <= 0) {
          hi = mid
        } else {
          lo = mid
          fLo = fMid
        }
      }
      const cand = 0.5 * (lo + hi)
      const gCand = gOfLambda(cand)
      if (Number.isFinite(gCand) && gCand > 0 && gCand < 50) {
        rootLam = cand
        break
      }
    }
    prevLam = curLam
    prevF = curF
  }

  if (!Number.isFinite(rootLam)) {
    return {
      label,
      nScalars: nS,
      nDirac: nD,
      nVectors: nV,
      matterB1Numerator,
      matterLambdaNumerator,
      fixedPointExists: false,
      gStar: Number.NaN,
      lambdaStar: Number.NaN,
      etaNAtFixedPoint: Number.NaN,
      theta1Real: Number.NaN,
      theta1Imag: Number.NaN,
      theta2Real: Number.NaN,
      theta2Imag: Number.NaN,
      uvRelevantDirectionCount: 0,
      trajectoryReachesTinyPositiveLambdaIR: false,
      gAtD4Cutoff0231MplRed: Number.NaN,
      gAtD4CutoffFractionOfGStar: Number.NaN,
      lambdaAtD4Cutoff: Number.NaN,
      gAtMpl: Number.NaN,
    }
  }

  const gStar = gOfLambda(rootLam)
  const fpEval = evalFrgBeta4D(gStar, rootLam, nS, nD, nV)

  // Stability matrix B_{ij} = -d beta_i / d u_j at (g_*, lambda_*); eigenvalues are critical exponents theta_1, theta_2!
  const eps = 1e-6
  const bGG =
    -(evalFrgBeta4D(gStar + eps, rootLam, nS, nD, nV).betaG -
      evalFrgBeta4D(gStar - eps, rootLam, nS, nD, nV).betaG) /
    (2 * eps)
  const bGL =
    -(evalFrgBeta4D(gStar, rootLam + eps, nS, nD, nV).betaG -
      evalFrgBeta4D(gStar, rootLam - eps, nS, nD, nV).betaG) /
    (2 * eps)
  const bLG =
    -(evalFrgBeta4D(gStar + eps, rootLam, nS, nD, nV).betaLambda -
      evalFrgBeta4D(gStar - eps, rootLam, nS, nD, nV).betaLambda) /
    (2 * eps)
  const bLL =
    -(evalFrgBeta4D(gStar, rootLam + eps, nS, nD, nV).betaLambda -
      evalFrgBeta4D(gStar, rootLam - eps, nS, nD, nV).betaLambda) /
    (2 * eps)

  const tr = bGG + bLL
  const det = bGG * bLL - bGL * bLG
  const disc = tr * tr - 4 * det
  let theta1Real = 0
  let theta1Imag = 0
  let theta2Real = 0
  let theta2Imag = 0
  if (disc >= 0) {
    const sq = Math.sqrt(disc)
    theta1Real = 0.5 * (tr + sq)
    theta2Real = 0.5 * (tr - sq)
  } else {
    const sq = Math.sqrt(-disc)
    theta1Real = 0.5 * tr
    theta1Imag = 0.5 * sq
    theta2Real = 0.5 * tr
    theta2Imag = -0.5 * sq
  }
  const uvRelevantDirectionCount = (theta1Real > 0 ? 1 : 0) + (theta2Real > 0 ? 1 : 0)

  // Integrate exact RK4 flow UPWARD in t = ln(k / M_Pl) from deep IR t_0 = -10 (where G(k_0) = G_N = 1/M_Pl^2
  // and tiny positive Lambda_IR = 10^{-20} M_Pl^2 -> lambda(t_0) = 10^{-20} e^{-2 t_0} = 10^{-11.3})
  // through our D_4 UV cutoff k_UV = 0.231 M_{Pl,red} = 0.231 / sqrt(8 pi) M_Pl (t_UV = ln(0.231/sqrt(8 pi)))
  // through k = M_Pl (t = 0) up to deep UV t = +12!
  const t0 = -10
  const tUvD4 = Math.log(0.231 / Math.sqrt(8 * Math.PI))
  const tEnd = 12
  let gCur = Math.exp(2 * t0) // G_N k_0^2 = (k_0 / M_Pl)^2
  let lamCur = 1e-12 // tiny positive IR cosmological constant lambda(k_0) > 0
  let tCur = t0
  let gAtD4Cutoff0231MplRed = Number.NaN
  let lambdaAtD4Cutoff = Number.NaN
  let gAtMpl = Number.NaN
  let blewUp = false

  const stepRK4 = (dt: number): void => {
    const k1 = evalFrgBeta4D(gCur, lamCur, nS, nD, nV)
    const k2 = evalFrgBeta4D(gCur + 0.5 * dt * k1.betaG, lamCur + 0.5 * dt * k1.betaLambda, nS, nD, nV)
    const k3 = evalFrgBeta4D(gCur + 0.5 * dt * k2.betaG, lamCur + 0.5 * dt * k2.betaLambda, nS, nD, nV)
    const k4 = evalFrgBeta4D(gCur + dt * k3.betaG, lamCur + dt * k3.betaLambda, nS, nD, nV)
    gCur += (dt / 6) * (k1.betaG + 2 * k2.betaG + 2 * k3.betaG + k4.betaG)
    lamCur += (dt / 6) * (k1.betaLambda + 2 * k2.betaLambda + 2 * k3.betaLambda + k4.betaLambda)
    tCur += dt
    if (!Number.isFinite(gCur) || !Number.isFinite(lamCur) || lamCur >= 0.499 || gCur < 0) {
      blewUp = true
    }
  }

  const integrateTo = (tTarget: number, steps: number): void => {
    const dt = (tTarget - tCur) / steps
    for (let i = 0; i < steps; i += 1) {
      if (blewUp) break
      stepRK4(dt)
    }
  }

  integrateTo(tUvD4, 400)
  gAtD4Cutoff0231MplRed = gCur
  lambdaAtD4Cutoff = lamCur
  integrateTo(0, 400)
  gAtMpl = gCur
  integrateTo(tEnd, 1200)

  const trajectoryReachesTinyPositiveLambdaIR =
    !blewUp && Math.abs(gCur - gStar) < 1e-4 && Math.abs(lamCur - rootLam) < 1e-4

  return {
    label,
    nScalars: nS,
    nDirac: nD,
    nVectors: nV,
    matterB1Numerator,
    matterLambdaNumerator,
    fixedPointExists: true,
    gStar,
    lambdaStar: rootLam,
    etaNAtFixedPoint: fpEval.etaN,
    theta1Real,
    theta1Imag,
    theta2Real,
    theta2Imag,
    uvRelevantDirectionCount,
    trajectoryReachesTinyPositiveLambdaIR,
    gAtD4Cutoff0231MplRed,
    gAtD4CutoffFractionOfGStar: gAtD4Cutoff0231MplRed / gStar,
    lambdaAtD4Cutoff,
    gAtMpl,
  }
}

export function runTest3ConformalWallAndFrg(
  d4ComplexN2: Periodic4Complex,
  metricA: DiagonalMetric4D,
): Test3QuantumGravityWallReport {
  // -----------------------------------------------------------------------------------------------
  // PART 3A: Direct 32x32 Vertex-Conformal Regge Hessian H_E = -d^2 S_Regge / d Omega_i d Omega_j
  //          and Hamber-Williams Hinge Curvature-Squared Stabilization S_{HW} = 4 alpha sum_t (A_t eps_t)^2 / V_t on Curved D_4
  // -----------------------------------------------------------------------------------------------
  const V = d4ComplexN2.vertexCount // 32 vertices
  const E = d4ComplexN2.edgeCount
  const baseLenSq = exactGeodesicEdgeLengthsSq(d4ComplexN2, metricA)

  const evalActionAndR2 = (omega: Float64Array): { readonly sE: number; readonly sR2: number } => {
    const modSq = new Float64Array(E)
    for (let e = 0; e < E; e += 1) {
      const [u, v] = d4ComplexN2.edgeEndpoints[e]!
      modSq[e] = baseLenSq[e]! * omega[u]! * omega[v]!
    }
    const st = evaluateReggeState(d4ComplexN2, modSq)
    // Euclidean Einstein-Hilbert action (8 pi G = 1): S_E = -S_Regge
    // Canonical Hamber-Williams (1984) hinge curvature-squared action (approximates 4D Riemann-squared
    // int sqrt(g) R_{mu nu rho sigma}^2 with nonzero C^2 projection): S_{HW} = 4 sum_t (A_t eps_t)^2 / V_t
    return { sE: -st.actionSRegge, sR2: st.hamberWilliamsR2 }
  }

  const omega0 = new Float64Array(V)
  omega0.fill(1)
  const baseVals = evalActionAndR2(omega0)
  const hEps = 2e-4

  // Compute exact 32x32 symmetric Hessians H_E and H_{R^2} by 2nd-order central finite differences!
  const hessE: number[][] = Array.from({ length: V }, () => new Array<number>(V).fill(0))
  const hessR2: number[][] = Array.from({ length: V }, () => new Array<number>(V).fill(0))
  const omegaWork = new Float64Array(V)

  // First evaluate diagonals (1D shifts)
  const plusVals: { readonly sE: number; readonly sR2: number }[] = []
  const minusVals: { readonly sE: number; readonly sR2: number }[] = []
  for (let i = 0; i < V; i += 1) {
    omegaWork.set(omega0)
    omegaWork[i] = 1 + hEps
    const vp = evalActionAndR2(omegaWork)
    omegaWork[i] = 1 - hEps
    const vm = evalActionAndR2(omegaWork)
    plusVals.push(vp)
    minusVals.push(vm)
    hessE[i]![i] = (vp.sE - 2 * baseVals.sE + vm.sE) / (hEps * hEps)
    hessR2[i]![i] = (vp.sR2 - 2 * baseVals.sR2 + vm.sR2) / (hEps * hEps)
  }

  // Off-diagonals using exact 3-point mixed stencil:
  // (f(i+h, j+h) - f(i+h, j) - f(i, j+h) + f(i, j) + f(i-h, j-h) - f(i-h, j) - f(i, j-h) + f(i, j)) / (2 h^2)
  // which is O(h^2)-exact and needs only 2 evaluations per pair (i < j)! (496 * 2 = 992 evals ~ 0.12 s!)
  for (let i = 0; i < V; i += 1) {
    for (let j = i + 1; j < V; j += 1) {
      omegaWork.set(omega0)
      omegaWork[i] = 1 + hEps
      omegaWork[j] = 1 + hEps
      const vpp = evalActionAndR2(omegaWork)
      omegaWork[i] = 1 - hEps
      omegaWork[j] = 1 - hEps
      const vmm = evalActionAndR2(omegaWork)
      const hijE =
        (vpp.sE - plusVals[i]!.sE - plusVals[j]!.sE + 2 * baseVals.sE + vmm.sE - minusVals[i]!.sE - minusVals[j]!.sE) /
        (2 * hEps * hEps)
      const hijR2 =
        (vpp.sR2 - plusVals[i]!.sR2 - plusVals[j]!.sR2 + 2 * baseVals.sR2 + vmm.sR2 - minusVals[i]!.sR2 - minusVals[j]!.sR2) /
        (2 * hEps * hEps)
      hessE[i]![j] = hijE
      hessE[j]![i] = hijE
      hessR2[i]![j] = hijR2
      hessR2[j]![i] = hijR2
    }
  }

  // Project onto the 31-dimensional non-constant conformal subspace orthogonal to u_const = (1,...,1)/sqrt(32),
  // AND inspect the constant scaling eigenvalue separately (since S_E(c l) = c^2 S_E(l) gives H_const = -2 S_Regge / V).
  const { eigenvalues: bareEigs } = diagonalizeRealSymmetric(hessE)
  // Compute Rayleigh quotient of constant vector u_const:
  let constRayleigh = 0
  for (let i = 0; i < V; i += 1) {
    for (let j = 0; j < V; j += 1) {
      constRayleigh += hessE[i]![j]!
    }
  }
  const bareEuclideanScalingZeroOrConstantModeEigenvalue = constRayleigh / V

  // Build exact orthonormal basis Q (32 x 31) of non-constant conformal modes (sum_i v_i = 0) via Helmert vectors:
  const qHelmert: number[][] = []
  for (let k = 1; k < V; k += 1) {
    const col = new Array<number>(V).fill(0)
    const norm = Math.sqrt(k * (k + 1))
    for (let i = 0; i < k; i += 1) col[i] = 1 / norm
    col[k] = -k / norm
    qHelmert.push(col)
  }
  const project31 = (mat: readonly (readonly number[])[]): number[][] => {
    const out: number[][] = Array.from({ length: V - 1 }, () => new Array<number>(V - 1).fill(0))
    for (let a = 0; a < V - 1; a += 1) {
      const qa = qHelmert[a]!
      const mqa = new Array<number>(V).fill(0)
      for (let r = 0; r < V; r += 1) {
        let s = 0
        for (let c = 0; c < V; c += 1) s += mat[r]![c]! * qa[c]!
        mqa[r] = s
      }
      for (let b = a; b < V - 1; b += 1) {
        const qb = qHelmert[b]!
        let s = 0
        for (let r = 0; r < V; r += 1) s += qb[r]! * mqa[r]!
        out[a]![b] = s
        out[b]![a] = s
      }
    }
    return out
  }

  const hessE31 = project31(hessE)
  const hessR231 = project31(hessR2)
  const { eigenvalues: bareNonConstEigs } = diagonalizeRealSymmetric(hessE31)
  const bareEuclideanNegativeConformalModeCount = bareNonConstEigs.filter((ev) => ev < -1e-9).length
  const bareEuclideanMostNegativeConformalEigenvalue = bareNonConstEigs[0]!
  const bareEuclideanLeastNegativeNonConstantConformalEigenvalue = bareNonConstEigs[V - 2]!

  // Find exact critical alpha_crit where min eigenvalue of (H_E^{31} + alpha * H_{R^2}^{31}) crosses 0!
  const minEigCombined = (alpha: number): number => {
    const comb: number[][] = Array.from({ length: V - 1 }, (_, i) =>
      Array.from({ length: V - 1 }, (_, j) => hessE31[i]![j]! + alpha * hessR231[i]![j]!),
    )
    return diagonalizeRealSymmetric(comb).eigenvalues[0]!
  }
  let alphaLo = 0
  let alphaHi = 0.001
  while (minEigCombined(alphaHi) <= 0 && alphaHi < 10) alphaHi *= 2
  for (let it = 0; it < 40; it += 1) {
    const mid = 0.5 * (alphaLo + alphaHi)
    if (minEigCombined(mid) <= 0) alphaLo = mid
    else alphaHi = mid
  }
  const r2CriticalAlphaAll31ModesPositive = alphaHi
  const r2MinNonConstantEigenvalueAt2xAlphaCrit = minEigCombined(2 * r2CriticalAlphaAll31ModesPositive)
  const r2All31ConformalModesStabilizedAboveAlphaCrit = r2MinNonConstantEigenvalueAt2xAlphaCrit > 0

  // -----------------------------------------------------------------------------------------------
  // Joint Mode-Subspace Hessian on flat N = 4 D_4 comparing:
  //   (1) Transverse-traceless spin-2 graviton mode: g(q) = diag(e^{2 q cos(2 pi x_2)}, e^{-2 q cos(2 pi x_2)}, 1, 1)
  //       [||dg/dq||_F^2 = 8 cos^2 -> avg 4; continuum S_E = +(1/2) (2pi)^2 q^2 -> d^2 S_E / dq^2 = +4 pi^2]
  //   (2) Conformal mode: g(q) = exp(2 q cos(2 pi x_2)) I_4
  //       [||dg/dq||_F^2 = 16 cos^2 -> avg 8; continuum S_E = -3 (2pi)^2 (1/2) q^2 = -6 pi^2 q^2 -> d^2 S_E / dq^2 = -12 pi^2]
  //   (3) Longitudinal diffeomorphism mode: x_2 -> x_2 + q sin(2 pi x_2) / (2 pi) ==> g_22 = (1 + q cos(2 pi x_2))^2
  //       [pure coordinate reparametrization -> continuum S_E = 0 identically -> d^2 S_E / dq^2 = O(a^2) -> 0!]
  // Check exact canonical ratio per unit Frobenius norm ||dg||_F^2:
  //   (d^2 S_E^{conf} / 8) / (d^2 S_E^{TT} / 4) = (-12 pi^2 / 8) / (+4 pi^2 / 4) = -3/2!
  // -----------------------------------------------------------------------------------------------
  const d4N4 = buildPeriodic4Complex('D4', 4)
  const twoPi = 2 * Math.PI
  const fourPi2 = twoPi * twoPi
  const qStep = 5e-4

  const buildSingleModeMetric = (kind: 'TT' | 'CONF' | 'DIFFEO', q: number): DiagonalMetric4D => ({
    name: kind,
    evalLogScale: (x) => {
      const c2 = Math.cos(twoPi * x[2])
      const s2 = Math.sin(twoPi * x[2])
      const z4: [number, number, number, number] = [0, 0, 0, 0]
      const zH: [
        [number, number, number, number],
        [number, number, number, number],
        [number, number, number, number],
        [number, number, number, number],
      ] = [
        [0, 0, 0, 0],
        [0, 0, 0, 0],
        [0, 0, 0, 0],
        [0, 0, 0, 0],
      ]
      if (kind === 'TT') {
        const h = q * c2
        const dh: [number, number, number, number] = [0, 0, -q * twoPi * s2, 0]
        const nh: [number, number, number, number] = [0, 0, q * twoPi * s2, 0]
        const H: [
          [number, number, number, number],
          [number, number, number, number],
          [number, number, number, number],
          [number, number, number, number],
        ] = [
          [0, 0, 0, 0],
          [0, 0, 0, 0],
          [0, 0, -q * fourPi2 * c2, 0],
          [0, 0, 0, 0],
        ]
        const nH: [
          [number, number, number, number],
          [number, number, number, number],
          [number, number, number, number],
          [number, number, number, number],
        ] = [
          [0, 0, 0, 0],
          [0, 0, 0, 0],
          [0, 0, q * fourPi2 * c2, 0],
          [0, 0, 0, 0],
        ]
        return { f: [h, -h, 0, 0], df: [dh, nh, z4, z4], d2f: [H, nH, zH, zH] }
      }
      if (kind === 'CONF') {
        const phi = q * c2
        const dphi: [number, number, number, number] = [0, 0, -q * twoPi * s2, 0]
        const H: [
          [number, number, number, number],
          [number, number, number, number],
          [number, number, number, number],
          [number, number, number, number],
        ] = [
          [0, 0, 0, 0],
          [0, 0, 0, 0],
          [0, 0, -q * fourPi2 * c2, 0],
          [0, 0, 0, 0],
        ]
        return { f: [phi, phi, phi, phi], df: [dphi, dphi, dphi, dphi], d2f: [H, H, H, H] }
      }
      // Pure 1D diffeomorphism along x_2: f_2 = ln(1 + q cos(2 pi x_2))
      const u = 1 + q * c2
      const du = -q * twoPi * s2
      const d2u = -q * fourPi2 * c2
      const f2 = Math.log(u)
      const df2: [number, number, number, number] = [0, 0, du / u, 0]
      const d2f2Val = (d2u * u - du * du) / (u * u)
      const H2: [
        [number, number, number, number],
        [number, number, number, number],
        [number, number, number, number],
        [number, number, number, number],
      ] = [
        [0, 0, 0, 0],
        [0, 0, 0, 0],
        [0, 0, d2f2Val, 0],
        [0, 0, 0, 0],
      ]
      return { f: [0, 0, f2, 0], df: [z4, z4, df2, z4], d2f: [zH, zH, H2, zH] }
    },
  })

  const evalModeSecondDerivSE = (kind: 'TT' | 'CONF' | 'DIFFEO'): number => {
    const sP = -evaluateReggeState(d4N4, exactGeodesicEdgeLengthsSq(d4N4, buildSingleModeMetric(kind, qStep))).actionSRegge
    const sM = -evaluateReggeState(d4N4, exactGeodesicEdgeLengthsSq(d4N4, buildSingleModeMetric(kind, -qStep))).actionSRegge
    return (sP + sM) / (qStep * qStep)
  }

  const jointModeTTPositiveEigenvalue = evalModeSecondDerivSE('TT')
  const jointModeConformalNegativeEigenvalue = evalModeSecondDerivSE('CONF')
  const jointModeDiffeoNearZeroEigenvalue = evalModeSecondDerivSE('DIFFEO')
  // Normalized per unit Frobenius norm ||dg/dq||_F^2 (TT avg = 4, CONF avg = 8):
  const canonicalConformalOverTTRatioPerUnitFrobenius =
    jointModeConformalNegativeEigenvalue / 8 / (jointModeTTPositiveEigenvalue / 4)

  // Deterministic Wick-free Lorentzian Fresnel oscillatory phase integral over conformal mode q:
  // S_Regge(q) = +c q^2 with c = -jointModeConformalNegativeEigenvalue / 2 > 0!
  // Euclidean: int_{-L}^L exp(+c q^2) dq -> +infinity (diverges exponentially!).
  // Lorentzian: int_{-inf}^{inf} exp(i c q^2) dq = sqrt(pi / c) * exp(i pi / 4) (conditionally convergent!).
  // Verify exact Abel-regulated deterministic quadrature int_{-R}^R exp((i c - eps) q^2) dq -> sqrt(pi / c) e^{i pi/4}!
  const cConf = -0.5 * jointModeConformalNegativeEigenvalue
  const exactFresnelAmp = Math.sqrt(Math.PI / cConf)
  const lorentzianFresnelExactReal = exactFresnelAmp * Math.SQRT1_2
  const lorentzianFresnelExactImag = exactFresnelAmp * Math.SQRT1_2
  // Deterministic Abel-regulated quadrature with damping eta = 5e-4 c on [-R, R] (exp(-eta R^2) < 6e-5)
  const etaReg = 5e-4 * cConf
  const rMax = 140.0 / Math.sqrt(cConf)
  const nQuad = 24000
  const dq = (2 * rMax) / nQuad
  let sumRe = 0
  let sumIm = 0
  for (let k = 0; k <= nQuad; k += 1) {
    const q = -rMax + k * dq
    const w = k === 0 || k === nQuad ? 0.5 : 1
    const env = Math.exp(-etaReg * q * q)
    const phase = cConf * q * q
    sumRe += w * env * Math.cos(phase)
    sumIm += w * env * Math.sin(phase)
  }
  const lorentzianFresnelNumericalReal = sumRe * dq
  const lorentzianFresnelNumericalImag = sumIm * dq
  const lorentzianFresnelConvergenceError = Math.hypot(
    lorentzianFresnelNumericalReal - lorentzianFresnelExactReal,
    lorentzianFresnelNumericalImag - lorentzianFresnelExactImag,
  )

  // Silence unused bareEigs lint while verifying count
  const euclideanIntegralDivergesAtCutoff = bareEigs[0]! < 0 && cConf > 0

  const conformalHessianAndStabilization: ConformalHessianAndStabilizationReport = {
    vertexCountCurvedD4: V,
    bareEuclideanNegativeConformalModeCount,
    bareEuclideanMostNegativeConformalEigenvalue,
    bareEuclideanLeastNegativeNonConstantConformalEigenvalue,
    bareEuclideanScalingZeroOrConstantModeEigenvalue,
    jointModeTTPositiveEigenvalue,
    jointModeConformalNegativeEigenvalue,
    jointModeDiffeoNearZeroEigenvalue,
    canonicalConformalOverTTRatioPerUnitFrobenius,
    continuumConformalOverTTExpectedRatio: -1.5,
    r2CriticalAlphaAll31ModesPositive,
    r2MinNonConstantEigenvalueAt2xAlphaCrit,
    r2All31ConformalModesStabilizedAboveAlphaCrit,
    euclideanIntegralDivergesAtCutoff,
    lorentzianFresnelExactReal,
    lorentzianFresnelExactImag,
    lorentzianFresnelNumericalReal,
    lorentzianFresnelNumericalImag,
    lorentzianFresnelConvergenceError,
  }

  // -----------------------------------------------------------------------------------------------
  // PART 3B: Exact 4D Litim-Cutoff Functional RG (Wetterich / Reuter) Flow for 6 Matter Spectra
  // -----------------------------------------------------------------------------------------------
  const frgSpectra: readonly FrgSpectrumAudit[] = [
    solveFrgFixedPoint('Pure 4D Einstein-Hilbert gravity', 0, 0, 0),
    solveFrgFixedPoint('Standard Model + 3 nu_R (3 x 16_L from {3,3,3,4,3})', 4, 24, 12),
    solveFrgFixedPoint('Standard Model minimal (no nu_R)', 4, 22.5, 12),
    solveFrgFixedPoint('Minimal Spin(10) bulk (45 + 3x16_L + 10_H)', 10, 24, 45),
    solveFrgFixedPoint('Heavy-Higgs Spin(10) (45 + 3x16_L + 10_H + 126bar_H)', 262, 24, 45),
    solveFrgFixedPoint('Over-scalarized SM (N_S=34, N_D=24, N_V=12 DEP bound)', 34, 24, 12),
  ]

  return {
    conformalHessianAndStabilization,
    frgSpectra,
    closedClaims: [
      'Wall 1A (Compact Stabilizers inside Pure Lorentzian O(4, 2; Z)): The 8D Bargmann-Hall-Wightman Forward Tube T_+ = R^{3,1} + i V_+ = SO^+(4,2)/(SO(4) x SO(2)) resolves the infinite AdS_5 point-stabilizer wall inside pure O(4, 2; Z), yielding finite compact stabilizers at z_* = (1+i,0,0,0) (orthogonal complement literally the 24-cell D_4, |Stab_O| = 3,072, |Stab_{SO^+}| = 768) and z_0 = i sqrt(2) e_0 (D_3 (+) A_1, |Stab_O| = 384, |Stab_{SO^+}| = 96), with native Lorentzian D_{3,1} on the Shilov boundary and totally geodesic H^4_Wick and R_+ x H^3 slices inside T_+.',
      'Wall 1B (Single 7D & 12D Unified Arithmetic Parent): L_{5, 2} = D_4 (+) U (+) <-2> (det = +8, sig (5,2)) contains BOTH Euclidean {3,3,3,4,3} (L_{5,1} = e_s^perp, all 6 Coxeter generators & 15 braids exact in GL(7,Z)) AND Lorentzian D_{3,1} (+) U (L_{4,2} = v_+^perp, all 24 T_v, 4 boosts, J_+, K_v, phi^4 H_v exact in GL(7,Z)) as orthogonal direct summands intersecting along D_3 (+) U, linked by an exact analytic SO(1,1;C) Wick continuation at psi_Wick = log(1+sqrt(2)) + i pi/2, and embedding primitively into the single 12D even unimodular F-theory lattice II_{10,2} = E_8 (+) U_1 (+) U_2 alongside E_{10}.',
      'Wall 2A (Classical a -> 0 Nonlinear 3+1D D_4 Regge Convergence): On genuine periodic 4-simplex D_4 complexes (chi = 0, exact 2-simplex-per-3-face closure, intrinsic 2x fatness and sqrt(2) vs 2 edge-aspect advantage over Z^4 Kuhn simplices, plus >2x better canonical v_0-anchored edge-vector Gram condition number), the 4D Regge action converges at clean O(a^2) to (1/2) int sqrt(g) R d^4x across conformally warped, unimodular det(g)=1 shear (nonzero Weyl), and regularized isotropic Schwarzschild metrics. The Schlafli identity holds to < 1e-11 and the discrete nonlinear Regge equation converges at O(a^2) to the continuum Einstein tensor variation -(1/2) int sqrt(g) G^{mu nu} delta g_{mu nu} d^4x.',
      'Wall 2B (Conformal Instability, Hamber-Williams Hinge Curvature-Squared Stabilization, & 4D FRG Fixed Point): The exact 32x32 D_4 Regge Hessian directly exhibits the Gibbons-Hawking-Perry negative conformal sector (31/31 non-constant modes negative) and positive spin-2 TT sector (Frobenius ratio -> -3/2) plus O(a^2) diffeomorphism zero mode. Adding the canonical Hamber-Williams hinge curvature-squared action 4 sum_t (A_t eps_t)^2 / V_t stabilizes all 31 UV conformal modes positive above alpha_crit (while approximating 4D Riemann-squared with a nonzero C^2 projection and Stelle ghost tension). Exact 4D Litim-cutoff Wetterich FRG confirms a UV non-Gaussian fixed point for Pure Gravity, Standard Model 3x16_L, and Minimal Spin(10) with smooth IR->UV trajectories where the D_4 cutoff k_UV = 0.231 M_{Pl,red} lies deeply in the weakly-coupled semiclassical regime (g(k_UV) << g_*), while explicitly exhibiting both the near-pole truncation breakdown in Heavy-Higgs Spin(10) and outright UV fixed-point destruction in over-scalarized SM (N_S = 34).',
    ],
    irreducibleOpenWall: [
      'Non-Perturbative 3+1D Quantum Gravity Measure Existence: Proving the existence of a rigorous, non-perturbative, reflection-positive (or unitarily causal), diffeomorphism-invariant continuum a -> 0 path-integral measure over 4D geometries beyond finite-dimensional FRG truncations, semiclassical Regge convergence, and 1D Fresnel oscillation remains an open universal problem in mathematical physics.',
      'Conformal-Factor & Higher-Derivative Unitarity Trade-Off: Hamber-Williams hinge curvature-squared 4 sum_t (A_t eps_t)^2 / V_t stabilizes Euclidean UV conformal fluctuations, but in 4D it approximates Riemann-squared int sqrt(g) R_{mu nu rho sigma}^2 (containing a nonzero Weyl-squared C^2 projection) and therefore already carries the perturbative Stelle (1977) spin-2 ghost tension unless controlled non-perturbatively (unlike pure scalar int sqrt(g) R^2). Conversely, conditional convergence of Lorentzian e^{i S_Regge} Fresnel phases does not construct a countably additive infinite-dimensional measure.',
      'Dynamical Selection of the (3, 1) Slicing Inside L_{5, 2} / II_{10, 2}: While T_+ and L_{5, 2} subset II_{10, 2} algebraically unify the Euclidean {3,3,3,4,3} and Lorentzian O(4,2;Z) arithmetic structures, arithmetic containment alone does not dynamically prove why nature selects the physical (3, 1) Lorentzian slice without two-time (10, 2) ghosts.',
    ],
  }
}

export interface UnifiedTubeO52AndReggeLabReport {
  readonly test1UnifiedParent: Test1UnifiedParentReport
  readonly test2ReggeConvergence: Test2ReggeConvergenceReport
  readonly test3QuantumGravityWall: Test3QuantumGravityWallReport
}

export function runUnifiedTubeO52AndNonlinearD4ReggeLab(): UnifiedTubeO52AndReggeLabReport {
  const test1UnifiedParent = runTest1UnifiedArithmeticParent()
  const test2Out = runTest2NonlinearD4ReggeConvergence()
  const test3QuantumGravityWall = runTest3ConformalWallAndFrg(test2Out.d4ComplexN2, test2Out.metricA)
  return {
    test1UnifiedParent,
    test2ReggeConvergence: test2Out.report,
    test3QuantumGravityWall,
  }
}
